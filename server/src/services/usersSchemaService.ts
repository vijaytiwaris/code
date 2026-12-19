/**
 * Users Schema Service - Business Logic Layer
 * 
 * Handles:
 * - Account creation
 * - Login authentication
 * - Profile management
 * - Image upload
 */

import { hashPassword, comparePassword, generateAccessToken, generateRefreshToken, generateSecureToken } from '@/utils/encryption';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';
import { usersSchemaRepository } from '@/repositories/usersSchemaRepository';
import { authTokensRepository } from '@/repositories/authTokensRepository';
import {
  CreateAccountRequest,
  LoginResponse,
  CompleteUser,
  UpdateAccountInfoData,
} from '@/types/usersSchema';
import {
  mapCredentialsRowToCredentials,
  mapAccountInfoRowToAccountInfo,
  mapLoggingDetailsRowToLoggingDetails,
} from '@/models/usersSchema';
import { Request } from 'express';
import { emailService } from './emailService';

class UsersSchemaService {
  /**
   * Create new account (credentials + account info)
   */
  async createAccount(data: CreateAccountRequest): Promise<CompleteUser> {
    try {
      // Check if username or email already exists
      const existing = await usersSchemaRepository.findCredentialsByUsernameOrEmail(
        data.username
      );
      if (existing) {
        throw {
          statusCode: HttpStatus.CONFLICT,
          message: 'Username or email already exists',
        };
      }

      // Hash password
      const passwordHash = await hashPassword(data.password);

      // Create credentials
      const credentialsRow = await usersSchemaRepository.createCredentials({
        username: data.username,
        email: data.email,
        password: data.password,
        passwordHash,
      });

      // Create account info
      const accountInfoRow = await usersSchemaRepository.createAccountInfo({
        userId: credentialsRow.id,
        firstName: data.firstName,
        lastName: data.lastName,
        displayName: data.displayName,
        phone: data.phone,
        dateOfBirth: data.dateOfBirth ? new Date(data.dateOfBirth) : undefined,
        gender: data.gender,
        country: data.country,
        city: data.city,
        address: data.address,
        accountType: data.accountType || 'student',
      });

      // Create user profile or company based on account type
      const accountType = data.accountType || 'student';
      if (accountType === 'student') {
        try {
          const { userProfileRepository } = await import('@/repositories/userProfileRepository');
          await userProfileRepository.create({
            userId: credentialsRow.id,
          });
          logger.info(`User profile created for user: ${credentialsRow.id}`);
        } catch (error: any) {
          logger.error('Failed to create user profile:', error);
          // Don't throw - account is already created, profile can be created later
        }
      } else if (accountType === 'business') {
        try {
          const { hiringRepository } = await import('@/repositories/hiringRepository');
          // Use companyName from request, or fallback to displayName or first name + last name
          const companyName = data.companyName || data.displayName || `${data.firstName} ${data.lastName}`.trim() || 'My Company';
          await hiringRepository.createCompany({
            userId: credentialsRow.id,
            companyName,
          });
          logger.info(`Company profile created for user: ${credentialsRow.id} with company: ${companyName}`);
        } catch (error: any) {
          logger.error('Failed to create company profile:', error);
          // Don't throw - account is already created, company can be created later
        }
      }

      // Transform to application types
      const credentials = mapCredentialsRowToCredentials(credentialsRow);
      const accountInfo = mapAccountInfoRowToAccountInfo(accountInfoRow);

      // Send verification email (async - don't wait)
      try {
        const { completeAuthService } = await import('./completeAuthService');
        completeAuthService.sendVerificationEmail(credentials.id, credentials.email).catch((err) => {
          logger.warn('Failed to send verification email:', err);
        });
      } catch (error) {
        logger.warn('Verification email service not available');
      }

      return {
        credentials,
        accountInfo,
      };
    } catch (error: any) {
      logger.error('Create account error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to create account',
      };
    }
  }

  /**
   * Login user (verify credentials + create session log)
   */
  async login(
    identifier: string,
    password: string,
    req: Request
  ): Promise<LoginResponse> {
    try {
      // Find credentials
      const credentialsRow = await usersSchemaRepository.findCredentialsByUsernameOrEmail(
        identifier
      );

      if (!credentialsRow) {
        throw {
          statusCode: HttpStatus.UNAUTHORIZED,
          message: 'Invalid username or password',
        };
      }

      // Check if account is locked
      if (credentialsRow.account_locked_until) {
        const lockedUntil = new Date(credentialsRow.account_locked_until);
        if (lockedUntil > new Date()) {
          throw {
            statusCode: HttpStatus.FORBIDDEN,
            message: `Account is locked until ${lockedUntil.toISOString()}`,
          };
        }
      }

      // Verify password
      const isPasswordValid = await comparePassword(password, credentialsRow.password_hash);

      if (!isPasswordValid) {
        // Increment failed login attempts
        const newAttempts = credentialsRow.failed_login_attempts + 1;
        let lockedUntil: Date | undefined;

        // Lock account after 5 failed attempts for 30 minutes
        if (newAttempts >= 5) {
          lockedUntil = new Date(Date.now() + 30 * 60 * 1000); // 30 minutes
        }

        await usersSchemaRepository.updateFailedLoginAttempts(
          credentialsRow.id,
          newAttempts,
          lockedUntil
        );

        // Log failed login
        await usersSchemaRepository.createLoggingDetails({
          userId: credentialsRow.id,
          ipAddress: req.ip || req.socket.remoteAddress || undefined,
          userAgent: req.get('user-agent') || undefined,
          loginStatus: 'failed',
          failureReason: 'Invalid password',
          loginMethod: 'password',
        });

        throw {
          statusCode: HttpStatus.UNAUTHORIZED,
          message: 'Invalid username or password',
        };
      }

      // Reset failed login attempts on successful login
      if (credentialsRow.failed_login_attempts > 0) {
        await usersSchemaRepository.updateFailedLoginAttempts(credentialsRow.id, 0);
      }

      // Get account info
      const accountInfoRow = await usersSchemaRepository.findAccountInfoByUserId(
        credentialsRow.id
      );

      if (!accountInfoRow) {
        throw {
          statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
          message: 'Account info not found',
        };
      }

      // Check if email is verified
      if (!accountInfoRow.email_verified) {
        throw {
          statusCode: HttpStatus.FORBIDDEN,
          message: 'Please verify your email address before logging in. Check your inbox for the verification link.',
        };
      }

      // Generate tokens
      const accessToken = generateAccessToken({
        userId: credentialsRow.id,
        email: credentialsRow.email,
        role: accountInfoRow.account_type,
      });

      const refreshToken = generateRefreshToken({
        userId: credentialsRow.id,
        email: credentialsRow.email,
        role: accountInfoRow.account_type,
      });

      // Save refresh token to database for session management
      const refreshExpiresAt = new Date();
      refreshExpiresAt.setDate(refreshExpiresAt.getDate() + 30); // 30 days

      try {
        await authTokensRepository.createRefreshToken(
          credentialsRow.id,
          refreshToken,
          refreshExpiresAt,
          req.get('user-agent') || undefined,
          req.ip || undefined
        );
        logger.info(`Refresh token saved for user: ${credentialsRow.id}`);
      } catch (error: any) {
        logger.error('Failed to save refresh token:', error);
        // Log the full error for debugging
        if (error.code) {
          logger.error(`Database error code: ${error.code}, detail: ${error.detail}`);
        }
        // Don't fail login, but log the error for investigation
        // The token will still be returned, but refresh might fail later
      }

      // Create login log
      const loggingRow = await usersSchemaRepository.createLoggingDetails({
        userId: credentialsRow.id,
        ipAddress: req.ip || req.socket.remoteAddress || undefined,
        userAgent: req.get('user-agent') || undefined,
        loginStatus: 'success',
        sessionToken: accessToken,
        refreshToken: refreshToken,
        loginMethod: 'password',
      });

      // Transform to application types
      const credentials = mapCredentialsRowToCredentials(credentialsRow);
      const accountInfo = mapAccountInfoRowToAccountInfo(accountInfoRow);
      const lastLogin = mapLoggingDetailsRowToLoggingDetails(loggingRow);

      return {
        user: {
          credentials,
          accountInfo,
          lastLogin,
        },
        accessToken,
        refreshToken,
      };
    } catch (error: any) {
      logger.error('Login error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to login',
      };
    }
  }

  /**
   * Get complete user profile
   */
  async getUserProfile(userId: string): Promise<CompleteUser> {
    try {
      const credentialsRow = await usersSchemaRepository.findCredentialsById(userId);
      if (!credentialsRow) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'User not found',
        };
      }

      const accountInfoRow = await usersSchemaRepository.findAccountInfoByUserId(userId);
      if (!accountInfoRow) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Account info not found',
        };
      }

      const lastLoginRow = await usersSchemaRepository.getLastLogin(userId);

      const credentials = mapCredentialsRowToCredentials(credentialsRow);
      const accountInfo = mapAccountInfoRowToAccountInfo(accountInfoRow);
      const lastLogin = lastLoginRow
        ? mapLoggingDetailsRowToLoggingDetails(lastLoginRow)
        : undefined;

      return {
        credentials,
        accountInfo,
        lastLogin,
      };
    } catch (error: any) {
      logger.error('Get user profile error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to get user profile',
      };
    }
  }

  /**
   * Update profile information
   */
  async updateProfile(userId: string, data: UpdateAccountInfoData): Promise<CompleteUser> {
    try {
      // Verify user exists
      const credentialsRow = await usersSchemaRepository.findCredentialsById(userId);
      if (!credentialsRow) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'User not found',
        };
      }

      // Update account info
      const accountInfoRow = await usersSchemaRepository.updateAccountInfo(userId, data);

      // Get updated profile
      return await this.getUserProfile(userId);
    } catch (error: any) {
      logger.error('Update profile error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to update profile',
      };
    }
  }

  /**
   * Update profile image
   */
  async updateProfileImage(userId: string, imageUrl: string): Promise<CompleteUser> {
    try {
      // Verify user exists
      const credentialsRow = await usersSchemaRepository.findCredentialsById(userId);
      if (!credentialsRow) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'User not found',
        };
      }

      // Update profile image
      await usersSchemaRepository.updateProfileImage(userId, imageUrl);

      // Get updated profile
      return await this.getUserProfile(userId);
    } catch (error: any) {
      logger.error('Update profile image error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to update profile image',
      };
    }
  }
}

export const usersSchemaService = new UsersSchemaService();



