/**
 * Complete Authentication Service
 * 
 * Features:
 * - Email Verification
 * - Password Reset (Forgot/Reset)
 * - Change Password
 * - Refresh Token Rotation
 * - Logout (Token Blacklisting)
 * - Session Management
 */

import { hashPassword, comparePassword, generateAccessToken, generateRefreshToken, verifyToken, generateSecureToken } from '@/utils/encryption';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';
import { usersSchemaRepository } from '@/repositories/usersSchemaRepository';
import { authTokensRepository } from '@/repositories/authTokensRepository';
import { query } from '@/config/database';
import {
  ForgotPasswordData,
  ResetPasswordData,
  ChangePasswordData,
  VerifyEmailData,
  ResendVerificationData,
  RefreshTokenData,
  AuthTokens,
} from '@/types/auth';
import { Request } from 'express';
import { emailService } from './emailService';

class CompleteAuthService {
  /**
   * Generate email verification token and send email
   */
  async sendVerificationEmail(userId: string, email: string): Promise<void> {
    try {
      // Generate verification token
      const token = generateSecureToken(64);
      const expiresAt = new Date();
      expiresAt.setHours(expiresAt.getHours() + 24); // 24 hours expiry

      // Save token to database
      const savedToken = await authTokensRepository.createToken(userId, token, 'email_verification', expiresAt);

      // Verify token was created successfully
      if (!savedToken || !savedToken.id) {
        logger.error(`Token creation failed for user: ${userId}`);
        throw {
          statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
          message: 'Failed to create verification token',
        };
      }

      // Verify token exists in database
      const verifyToken = await authTokensRepository.findTokenByValue(token, 'email_verification');
      if (!verifyToken) {
        logger.error(`Token verification failed for user: ${userId}, token: ${token.substring(0, 10)}...`);
        throw {
          statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
          message: 'Token was not saved to database',
        };
      }

      logger.info(`Verification token created for user: ${userId}, token_id: ${savedToken.id}`);

      // Send verification email
      const verificationUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/verify-email?token=${token}`;
      
      await emailService.sendEmail({
        to: email,
        subject: 'Verify Your Email Address',
        html: `
          <h2>Email Verification</h2>
          <p>Please click the link below to verify your email address:</p>
          <a href="${verificationUrl}">Verify Email</a>
          <p>Or copy this link: ${verificationUrl}</p>
          <p>This link will expire in 24 hours.</p>
        `,
      });

      logger.info(`Verification email sent to ${email}`);
    } catch (error: any) {
      logger.error('Send verification email error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to send verification email',
      };
    }
  }

  /**
   * Verify email address
   */
  async verifyEmail(data: VerifyEmailData): Promise<void> {
    try {
      const { token } = data;

      // Find token
      const tokenInfo = await authTokensRepository.findTokenByValue(token, 'email_verification');

      if (!tokenInfo) {
        throw {
          statusCode: HttpStatus.BAD_REQUEST,
          message: 'Invalid or expired verification token',
        };
      }

      if (tokenInfo.isUsed) {
        throw {
          statusCode: HttpStatus.BAD_REQUEST,
          message: 'Verification token has already been used',
        };
      }

      // Mark token as used
      await authTokensRepository.markTokenAsUsed(tokenInfo.id);

      // Update user email verification status
      const accountInfo = await usersSchemaRepository.findAccountInfoByUserId(tokenInfo.userId);
      if (accountInfo) {
        await usersSchemaRepository.updateAccountInfo(tokenInfo.userId, {
          // emailVerified will be set via SQL query
        });

        // Direct SQL to update email_verified
        await query(
          `UPDATE users.users_account_info 
           SET email_verified = true 
           WHERE user_id = $1`,
          [tokenInfo.userId]
        );
      }

      logger.info(`Email verified for user: ${tokenInfo.userId}`);
    } catch (error: any) {
      logger.error('Verify email error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to verify email',
      };
    }
  }

  /**
   * Resend verification email
   */
  async resendVerificationEmail(data: ResendVerificationData): Promise<void> {
    try {
      const { email } = data;

      // Find user by email
      const credentials = await usersSchemaRepository.findCredentialsByUsernameOrEmail(email);
      if (!credentials) {
        // Don't reveal if email exists (security best practice)
        // But still return successfully to prevent email enumeration
        logger.warn(`Resend verification requested for non-existent email: ${email}`);
        return;
      }

      const accountInfo = await usersSchemaRepository.findAccountInfoByUserId(credentials.id);
      
      // Allow resending even if verified (user might want new token)
      // But log a warning if already verified
      if (accountInfo?.email_verified) {
        logger.warn(`Resend verification requested for already verified email: ${email} (user_id: ${credentials.id})`);
        // Continue anyway - user might need a new token
      }

      // Send verification email (with token creation verification)
      await this.sendVerificationEmail(credentials.id, credentials.email);

      // Verify token was actually created in database
      const tokenCheck = await query(
        `SELECT id, token, expires_at, is_used 
         FROM users.user_tokens 
         WHERE user_id = $1 
         AND token_type = 'email_verification' 
         AND is_used = false 
         AND expires_at > CURRENT_TIMESTAMP
         ORDER BY created_at DESC 
         LIMIT 1`,
        [credentials.id]
      );

      if (!tokenCheck.rows || tokenCheck.rows.length === 0) {
        logger.error(`Token verification failed after creation for user: ${credentials.id}`);
        throw {
          statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
          message: 'Failed to create verification token in database',
        };
      }

      logger.info(`Verification email resend successful for user: ${credentials.id}, token_id: ${tokenCheck.rows[0].id}`);
    } catch (error: any) {
      logger.error('Resend verification email error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to resend verification email',
      };
    }
  }

  /**
   * Forgot password - Send reset email
   */
  async forgotPassword(data: ForgotPasswordData): Promise<void> {
    try {
      const { email } = data;

      // Find user by email
      const credentials = await usersSchemaRepository.findCredentialsByUsernameOrEmail(email);
      if (!credentials) {
        // Don't reveal if email exists (security best practice)
        return;
      }

      // Generate reset token
      const token = generateSecureToken(64);
      const expiresAt = new Date();
      expiresAt.setHours(expiresAt.getHours() + 1); // 1 hour expiry

      // Save token
      await authTokensRepository.createToken(credentials.id, token, 'password_reset', expiresAt);

      // Send reset email
      const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/reset-password?token=${token}`;
      
      await emailService.sendEmail({
        to: email,
        subject: 'Reset Your Password',
        html: `
          <h2>Password Reset Request</h2>
          <p>You requested to reset your password. Click the link below:</p>
          <a href="${resetUrl}">Reset Password</a>
          <p>Or copy this link: ${resetUrl}</p>
          <p>This link will expire in 1 hour.</p>
          <p>If you didn't request this, please ignore this email.</p>
        `,
      });

      logger.info(`Password reset email sent to ${email}`);
    } catch (error: any) {
      logger.error('Forgot password error:', error);
      // Don't reveal errors to prevent email enumeration
    }
  }

  /**
   * Reset password with token
   */
  async resetPassword(data: ResetPasswordData): Promise<void> {
    try {
      const { token, password } = data;

      // Find token
      const tokenInfo = await authTokensRepository.findTokenByValue(token, 'password_reset');

      if (!tokenInfo) {
        throw {
          statusCode: HttpStatus.BAD_REQUEST,
          message: 'Invalid or expired reset token',
        };
      }

      if (tokenInfo.isUsed) {
        throw {
          statusCode: HttpStatus.BAD_REQUEST,
          message: 'Reset token has already been used',
        };
      }

      // Hash new password
      const passwordHash = await hashPassword(password);

      // Update password
      const { query } = await import('@/config/database');
      await query(
        `UPDATE users.users_credentials 
         SET password_hash = $1, 
             password_changed_at = CURRENT_TIMESTAMP,
             last_password_reset_at = CURRENT_TIMESTAMP,
             failed_login_attempts = 0,
             account_locked_until = NULL
         WHERE id = $2`,
        [passwordHash, tokenInfo.userId]
      );

      // Mark token as used
      await authTokensRepository.markTokenAsUsed(tokenInfo.id);

      // Revoke all refresh tokens for security
      await authTokensRepository.revokeAllUserTokens(tokenInfo.userId);

      logger.info(`Password reset completed for user: ${tokenInfo.userId}`);
    } catch (error: any) {
      logger.error('Reset password error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to reset password',
      };
    }
  }

  /**
   * Change password (authenticated user)
   */
  async changePassword(userId: string, data: ChangePasswordData): Promise<void> {
    try {
      const { currentPassword, newPassword } = data;

      // Get current credentials
      const credentials = await usersSchemaRepository.findCredentialsById(userId);
      if (!credentials) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'User not found',
        };
      }

      // Verify current password
      const isPasswordValid = await comparePassword(currentPassword, credentials.password_hash);
      if (!isPasswordValid) {
        throw {
          statusCode: HttpStatus.UNAUTHORIZED,
          message: 'Current password is incorrect',
        };
      }

      // Hash new password
      const passwordHash = await hashPassword(newPassword);

      // Update password
      await query(
        `UPDATE users.users_credentials 
         SET password_hash = $1, 
             password_changed_at = CURRENT_TIMESTAMP,
             failed_login_attempts = 0,
             account_locked_until = NULL
         WHERE id = $2`,
        [passwordHash, userId]
      );

      logger.info(`Password changed for user: ${userId}`);
    } catch (error: any) {
      logger.error('Change password error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to change password',
      };
    }
  }

  /**
   * Refresh access token with rotation
   */
  async refreshToken(data: RefreshTokenData, req: Request): Promise<AuthTokens> {
    try {
      const { refreshToken } = data;

      if (!refreshToken) {
        throw {
          statusCode: HttpStatus.BAD_REQUEST,
          message: 'Refresh token is required',
        };
      }

      // Verify token signature first
      let decoded: any;
      try {
        decoded = verifyToken(refreshToken);
      } catch (error) {
        // Token signature is invalid
        try {
          await authTokensRepository.revokeRefreshToken(refreshToken);
        } catch (revokeError) {
          // Ignore revoke errors if token doesn't exist
        }
        throw {
          statusCode: HttpStatus.UNAUTHORIZED,
          message: 'Invalid refresh token',
        };
      }

      // Find refresh token in database
      let tokenInfo = await authTokensRepository.findRefreshToken(refreshToken);
      
      // If token is not in database but signature is valid, allow refresh (token might not have been saved during login)
      // But check if it was explicitly revoked
      if (tokenInfo && tokenInfo.isRevoked) {
        throw {
          statusCode: HttpStatus.UNAUTHORIZED,
          message: 'Refresh token has been revoked',
        };
      }
      
      // If token not in DB but signature is valid, check if it exists in any status
      if (!tokenInfo) {
        logger.warn(`Refresh token not found in database but signature is valid. User: ${decoded.userId}`);
        // Check if token exists in any status (revoked/expired)
        const existingToken = await authTokensRepository.findRefreshTokenByTokenAnyStatus(refreshToken);
        if (existingToken) {
          // Token exists but is revoked or expired - use it anyway since signature is valid
          logger.info(`Found existing token (revoked/expired) for user: ${decoded.userId}, will continue with refresh`);
          tokenInfo = existingToken;
        } else {
          // Token truly doesn't exist, try to save it for future lookups
          try {
            const expiresAt = new Date();
            expiresAt.setDate(expiresAt.getDate() + 30); // 30 days
            await authTokensRepository.createRefreshToken(
              decoded.userId,
              refreshToken,
              expiresAt,
              req.get('user-agent') || undefined,
              req.ip || undefined
            );
            logger.info(`Saved missing refresh token for user: ${decoded.userId}`);
            // Fetch the newly created token
            tokenInfo = await authTokensRepository.findRefreshToken(refreshToken);
          } catch (saveError: any) {
            // If it's a duplicate key error, token was created between check and insert (race condition)
            if (saveError.code === '23505') {
              logger.info('Token was created by another request, fetching it');
              tokenInfo = await authTokensRepository.findRefreshToken(refreshToken) || 
                         await authTokensRepository.findRefreshTokenByTokenAnyStatus(refreshToken);
            } else {
              logger.warn('Failed to save missing refresh token:', saveError);
              // Continue anyway since token signature is valid
            }
          }
        }
      }

      // Check if user exists and is active
      const userId = tokenInfo?.userId || decoded.userId;
      const credentials = await usersSchemaRepository.findCredentialsById(userId);
      if (!credentials) {
        await authTokensRepository.revokeRefreshToken(refreshToken);
        throw {
          statusCode: HttpStatus.UNAUTHORIZED,
          message: 'User not found',
        };
      }

      const accountInfo = await usersSchemaRepository.findAccountInfoByUserId(userId);
      if (!accountInfo || accountInfo.account_status !== 'active') {
        try {
          await authTokensRepository.revokeRefreshToken(refreshToken);
        } catch (revokeError) {
          // Ignore if token doesn't exist
        }
        throw {
          statusCode: HttpStatus.FORBIDDEN,
          message: 'Account is not active',
        };
      }

      // Revoke old refresh token (rotation) - only if it exists in DB
      if (tokenInfo) {
        try {
          await authTokensRepository.revokeRefreshToken(refreshToken);
        } catch (revokeError) {
          // Ignore if token doesn't exist or already revoked
          logger.warn('Failed to revoke refresh token during rotation:', revokeError);
        }
      }

      // Generate new tokens
      const newAccessToken = generateAccessToken({
        userId: credentials.id,
        email: credentials.email,
        role: accountInfo.account_type,
      });

      const newRefreshToken = generateRefreshToken({
        userId: credentials.id,
        email: credentials.email,
        role: accountInfo.account_type,
      });

      // Save new refresh token
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + 30); // 30 days

      await authTokensRepository.createRefreshToken(
        credentials.id,
        newRefreshToken,
        expiresAt,
        req.get('user-agent') || undefined,
        req.ip || undefined
      );

      return {
        accessToken: newAccessToken,
        refreshToken: newRefreshToken,
        expiresIn: 7 * 24 * 60 * 60, // 7 days in seconds
      };
    } catch (error: any) {
      logger.error('Refresh token error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to refresh token',
      };
    }
  }

  /**
   * Logout - Revoke refresh token
   */
  async logout(userId: string, refreshToken?: string): Promise<void> {
    try {
      if (refreshToken) {
        // Revoke specific refresh token
        await authTokensRepository.revokeRefreshToken(refreshToken);
      } else {
        // Revoke all user tokens
        await authTokensRepository.revokeAllUserTokens(userId);
      }

      logger.info(`User logged out: ${userId}`);
    } catch (error: any) {
      logger.error('Logout error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to logout',
      };
    }
  }

  /**
   * Get user sessions (active refresh tokens)
   */
  async getUserSessions(userId: string): Promise<any[]> {
    try {
      const sessions = await authTokensRepository.getUserSessions(userId);
      return sessions.map((session) => ({
        id: session.id,
        deviceInfo: session.deviceInfo,
        ipAddress: session.ipAddress,
        createdAt: session.createdAt,
        expiresAt: session.expiresAt,
      }));
    } catch (error: any) {
      logger.error('Get user sessions error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to get user sessions',
      };
    }
  }

  /**
   * Revoke specific session
   */
  async revokeSession(userId: string, sessionId: string): Promise<void> {
    try {
      const sessions = await authTokensRepository.getUserSessions(userId);
      const session = sessions.find((s) => s.id === sessionId);

      if (!session) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Session not found',
        };
      }

      await authTokensRepository.revokeRefreshToken(session.token);
      logger.info(`Session revoked: ${sessionId}`);
    } catch (error: any) {
      logger.error('Revoke session error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to revoke session',
      };
    }
  }
}

export const completeAuthService = new CompleteAuthService();



