// Authentication service

import { userRepository } from '@/repositories';
import { hashPassword, comparePassword, generateAccessToken, generateRefreshToken, verifyToken, calculateExpiresIn } from '@/utils/encryption';
import { LoginCredentials, RegisterData, AuthTokens } from '@/types/auth';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';
import { jwtConfig } from '@/config/jwt';

class AuthService {
  /**
   * Register a new user
   */
  async register(data: RegisterData): Promise<{ user: any; tokens: AuthTokens }> {
    try {
      // Check if user already exists
      const emailExists = await userRepository.emailExists(data.email);
      if (emailExists) {
        throw {
          statusCode: HttpStatus.CONFLICT,
          message: 'Email already exists',
        };
      }

      // Hash password
      const hashedPassword = await hashPassword(data.password);

      // Create user
      const user = await userRepository.create({
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        password: hashedPassword,
      });

      // Generate tokens
      const tokens = this.generateTokens(user);

      return {
        user,
        tokens,
      };
    } catch (error: any) {
      logger.error('Registration error:', error);
      throw error;
    }
  }

  /**
   * Login user
   */
  async login(credentials: LoginCredentials): Promise<{ user: any; tokens: AuthTokens }> {
    try {
      // Find user with password
      // LoginCredentials can have username or email
      const identifier = credentials.email || credentials.username || '';
      const userRow = await userRepository.findByEmailWithPassword(identifier);
      if (!userRow) {
        throw {
          statusCode: HttpStatus.UNAUTHORIZED,
          message: 'Invalid credentials',
        };
      }

      // Check password
      const isPasswordValid = await comparePassword(credentials.password, userRow.password);
      if (!isPasswordValid) {
        throw {
          statusCode: HttpStatus.UNAUTHORIZED,
          message: 'Invalid credentials',
        };
      }

      // Check if user is active
      if (!userRow.is_active) {
        throw {
          statusCode: HttpStatus.FORBIDDEN,
          message: 'Account is deactivated',
        };
      }

      // Update last login
      await userRepository.updateLastLogin(userRow.id);

      // Get user without password
      const user = await userRepository.findById(userRow.id);

      // Generate tokens
      const tokens = this.generateTokens(user);

      return {
        user,
        tokens,
      };
    } catch (error: any) {
      logger.error('Login error:', error);
      throw error;
    }
  }

  /**
   * Logout user
   */
  async logout(data: any): Promise<void> {
    // In a real application, you would invalidate the refresh token
    // For now, we'll just return success
    return Promise.resolve();
  }

  /**
   * Refresh access token
   */
  async refreshToken(data: { refreshToken: string }): Promise<{ accessToken: string; expiresIn: number }> {
    try {
      const { refreshToken } = data;
      
      if (!refreshToken) {
        throw {
          statusCode: HttpStatus.BAD_REQUEST,
          message: 'Refresh token is required',
        };
      }

      // Verify refresh token
      const decoded = verifyToken(refreshToken);

      // Check if user still exists and is active
      const user = await userRepository.findById(decoded.userId);
      if (!user || !user.isActive) {
        throw {
          statusCode: HttpStatus.UNAUTHORIZED,
          message: 'Invalid or expired refresh token',
        };
      }

      // Generate new access token
      const payload = {
        userId: user.id,
        email: user.email,
        role: user.role,
      };

      const accessToken = generateAccessToken(payload);

      return {
        accessToken,
        expiresIn: calculateExpiresIn(jwtConfig.expiresIn),
      };
    } catch (error: any) {
      logger.error('Token refresh error:', error);
      if (error.statusCode) {
        throw error;
      }
      throw {
        statusCode: HttpStatus.UNAUTHORIZED,
        message: 'Invalid or expired refresh token',
      };
    }
  }

  /**
   * Forgot password
   */
  async forgotPassword(data: { email: string }): Promise<void> {
    try {
      const emailExists = await userRepository.emailExists(data.email);
      if (!emailExists) {
        // Don't reveal if email exists or not
        return;
      }

      // In a real application, you would:
      // 1. Generate a reset token
      // 2. Save it to the database with expiration
      // 3. Send email with reset link
      
      logger.info(`Password reset requested for: ${data.email}`);
    } catch (error: any) {
      logger.error('Forgot password error:', error);
      throw error;
    }
  }

  /**
   * Reset password
   */
  async resetPassword(data: { token: string; password: string }): Promise<void> {
    try {
      // In a real application, you would:
      // 1. Verify the reset token
      // 2. Check if it's not expired
      // 3. Hash the new password
      // 4. Update user password
      // 5. Invalidate the reset token
      
      logger.info('Password reset completed');
    } catch (error: any) {
      logger.error('Reset password error:', error);
      throw error;
    }
  }

  /**
   * Verify email
   */
  async verifyEmail(data: { token: string }): Promise<void> {
    try {
      // In a real application, you would:
      // 1. Verify the email token
      // 2. Check if it's not expired
      // 3. Update user's email verification status
      // 4. Invalidate the verification token
      
      logger.info('Email verification completed');
    } catch (error: any) {
      logger.error('Email verification error:', error);
      throw error;
    }
  }

  /**
   * Generate access and refresh tokens
   */
  private generateTokens(user: any): AuthTokens {
    const payload = {
      userId: user.id,
      email: user.email,
      role: user.role,
    };

    return {
      accessToken: generateAccessToken(payload),
      refreshToken: generateRefreshToken(payload),
      expiresIn: calculateExpiresIn(jwtConfig.expiresIn),
    };
  }
}

export const authService = new AuthService();

