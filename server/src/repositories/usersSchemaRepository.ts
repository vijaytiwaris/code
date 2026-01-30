/**
 * Users Schema Repository - Raw SQL Queries
 * 
 * Direct PostgreSQL queries for users schema tables:
 * - users.users_credentials
 * - users.users_account_info
 * - users.users_logging_details
 */

import { query } from '@/config/database';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';
import {
  CreateCredentialsData,
  CreateAccountInfoData,
  UpdateAccountInfoData,
  CreateLoggingDetailsData,
  UserCredentialsRow,
  UserAccountInfoRow,
  UserLoggingDetailsRow,
} from '@/types/usersSchema';
import {
  mapCredentialsRowToCredentials,
  mapAccountInfoRowToAccountInfo,
  mapUpdateAccountInfoToRow,
  mapLoggingDetailsRowToLoggingDetails,
} from '@/models/usersSchema';

class UsersSchemaRepository {
  // ============================================================================
  // Credentials Operations
  // ============================================================================

  /**
   * Create user credentials (username, password, email)
   */
  async createCredentials(data: CreateCredentialsData & { passwordHash: string }): Promise<UserCredentialsRow> {
    try {
      const result = await query(
        `INSERT INTO users.users_credentials (username, password_hash, email)
         VALUES ($1, $2, $3)
         RETURNING *`,
        [data.username.toLowerCase(), data.passwordHash, data.email.toLowerCase()]
      );

      if (result.rows.length === 0) {
        throw {
          statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
          message: 'Failed to create credentials',
        };
      }

      return result.rows[0] as UserCredentialsRow;
    } catch (error: any) {
      logger.error('Create credentials error:', error);
      if (error.code === '23505') {
        // Unique violation
        if (error.constraint?.includes('username')) {
          throw {
            statusCode: HttpStatus.CONFLICT,
            message: 'Username already exists',
          };
        }
        if (error.constraint?.includes('email')) {
          throw {
            statusCode: HttpStatus.CONFLICT,
            message: 'Email already exists',
          };
        }
      }
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to create credentials',
      };
    }
  }

  /**
   * Find credentials by username or email
   */
  async findCredentialsByUsernameOrEmail(identifier: string): Promise<UserCredentialsRow | null> {
    try {
      const result = await query(
        `SELECT * FROM users.users_credentials 
         WHERE username = $1 OR email = $1
         LIMIT 1`,
        [identifier.toLowerCase()]
      );

      return result.rows.length > 0 ? (result.rows[0] as UserCredentialsRow) : null;
    } catch (error: any) {
      logger.error('Find credentials error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to find credentials',
      };
    }
  }

  /**
   * Find credentials by ID
   */
  async findCredentialsById(id: string): Promise<UserCredentialsRow | null> {
    try {
      const result = await query(
        `SELECT * FROM users.users_credentials WHERE id = $1`,
        [id]
      );

      return result.rows.length > 0 ? (result.rows[0] as UserCredentialsRow) : null;
    } catch (error: any) {
      logger.error('Find credentials by ID error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to find credentials',
      };
    }
  }

  /**
   * Update failed login attempts
   */
  async updateFailedLoginAttempts(userId: string, attempts: number, lockedUntil?: Date): Promise<void> {
    try {
      if (lockedUntil) {
        await query(
          `UPDATE users.users_credentials 
           SET failed_login_attempts = $1, account_locked_until = $2
           WHERE id = $3`,
          [attempts, lockedUntil, userId]
        );
      } else {
        await query(
          `UPDATE users.users_credentials 
           SET failed_login_attempts = $1, account_locked_until = NULL
           WHERE id = $2`,
          [attempts, userId]
        );
      }
    } catch (error: any) {
      logger.error('Update failed login attempts error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to update login attempts',
      };
    }
  }

  // ============================================================================
  // Account Info Operations
  // ============================================================================

  /**
   * Create user account info
   */
  async createAccountInfo(data: CreateAccountInfoData): Promise<UserAccountInfoRow> {
    try {
      const result = await query(
        `INSERT INTO users.users_account_info 
         (user_id, first_name, last_name, display_name, phone, date_of_birth, gender, country, city, address, account_type)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
         RETURNING *`,
        [
          data.userId,
          data.firstName,
          data.lastName,
          data.displayName || null,
          data.phone || null,
          data.dateOfBirth || null,
          data.gender || null,
          data.country || null,
          data.city || null,
          data.address || null,
          data.accountType || 'student',
        ]
      );

      if (result.rows.length === 0) {
        throw {
          statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
          message: 'Failed to create account info',
        };
      }

      return result.rows[0] as UserAccountInfoRow;
    } catch (error: any) {
      logger.error('Create account info error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to create account info',
      };
    }
  }

  /**
   * Find account info by user ID
   */
  async findAccountInfoByUserId(userId: string): Promise<UserAccountInfoRow | null> {
    try {
      const result = await query(
        `SELECT * FROM users.users_account_info WHERE user_id = $1 LIMIT 1`,
        [userId]
      );

      return result.rows.length > 0 ? (result.rows[0] as UserAccountInfoRow) : null;
    } catch (error: any) {
      logger.error('Find account info error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to find account info',
      };
    }
  }

  /**
   * Update account info
   */
  async updateAccountInfo(userId: string, data: UpdateAccountInfoData): Promise<UserAccountInfoRow> {
    try {
      const updates: string[] = [];
      const values: any[] = [];
      let paramIndex = 1;

      if (data.firstName !== undefined) {
        updates.push(`first_name = $${paramIndex++}`);
        values.push(data.firstName);
      }
      if (data.lastName !== undefined) {
        updates.push(`last_name = $${paramIndex++}`);
        values.push(data.lastName);
      }
      if (data.displayName !== undefined) {
        updates.push(`display_name = $${paramIndex++}`);
        values.push(data.displayName || null);
      }
      if (data.phone !== undefined) {
        updates.push(`phone = $${paramIndex++}`);
        values.push(data.phone || null);
      }
      if (data.dateOfBirth !== undefined) {
        updates.push(`date_of_birth = $${paramIndex++}`);
        values.push(data.dateOfBirth || null);
      }
      if (data.gender !== undefined) {
        updates.push(`gender = $${paramIndex++}`);
        values.push(data.gender || null);
      }
      if (data.country !== undefined) {
        updates.push(`country = $${paramIndex++}`);
        values.push(data.country || null);
      }
      if (data.city !== undefined) {
        updates.push(`city = $${paramIndex++}`);
        values.push(data.city || null);
      }
      if (data.address !== undefined) {
        updates.push(`address = $${paramIndex++}`);
        values.push(data.address || null);
      }
      if (data.bio !== undefined) {
        updates.push(`bio = $${paramIndex++}`);
        values.push(data.bio || null);
      }
      if (data.websiteUrl !== undefined) {
        updates.push(`website_url = $${paramIndex++}`);
        values.push(data.websiteUrl || null);
      }
      if (data.profileImageUrl !== undefined) {
        updates.push(`profile_image_url = $${paramIndex++}`);
        values.push(data.profileImageUrl || null);
      }

      if (updates.length === 0) {
        const existing = await this.findAccountInfoByUserId(userId);
        if (!existing) {
          throw {
            statusCode: HttpStatus.NOT_FOUND,
            message: 'Account info not found',
          };
        }
        return existing;
      }

      values.push(userId);
      const result = await query(
        `UPDATE users.users_account_info 
         SET ${updates.join(', ')} 
         WHERE user_id = $${paramIndex} 
         RETURNING *`,
        values
      );

      if (result.rows.length === 0) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Account info not found',
        };
      }

      return result.rows[0] as UserAccountInfoRow;
    } catch (error: any) {
      logger.error('Update account info error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to update account info',
      };
    }
  }

  /**
   * Update profile image URL only
   */
  async updateProfileImage(userId: string, imageUrl: string): Promise<UserAccountInfoRow> {
    try {
      const result = await query(
        `UPDATE users.users_account_info 
         SET profile_image_url = $1 
         WHERE user_id = $2 
         RETURNING *`,
        [imageUrl, userId]
      );

      if (result.rows.length === 0) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Account info not found',
        };
      }

      return result.rows[0] as UserAccountInfoRow;
    } catch (error: any) {
      logger.error('Update profile image error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to update profile image',
      };
    }
  }

  // ============================================================================
  // Logging Details Operations
  // ============================================================================

  /**
   * Create login session log
   */
  async createLoggingDetails(data: CreateLoggingDetailsData): Promise<UserLoggingDetailsRow> {
    try {
      const result = await query(
        `INSERT INTO users.users_logging_details 
         (user_id, ip_address, user_agent, device_type, browser, operating_system, 
          location_country, location_city, session_token, refresh_token, login_status, 
          failure_reason, login_method)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
         RETURNING *`,
        [
          data.userId,
          data.ipAddress || null,
          data.userAgent || null,
          data.deviceType || 'unknown',
          data.browser || null,
          data.operatingSystem || null,
          data.locationCountry || null,
          data.locationCity || null,
          data.sessionToken || null,
          data.refreshToken || null,
          data.loginStatus,
          data.failureReason || null,
          data.loginMethod || 'password',
        ]
      );

      return result.rows[0] as UserLoggingDetailsRow;
    } catch (error: any) {
      logger.error('Create logging details error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to create logging details',
      };
    }
  }

  /**
   * Get last login for user
   */
  async getLastLogin(userId: string): Promise<UserLoggingDetailsRow | null> {
    try {
      const result = await query(
        `SELECT * FROM users.users_logging_details 
         WHERE user_id = $1 AND login_status = 'success'
         ORDER BY login_at DESC 
         LIMIT 1`,
        [userId]
      );

      return result.rows.length > 0 ? (result.rows[0] as UserLoggingDetailsRow) : null;
    } catch (error: any) {
      logger.error('Get last login error:', error);
      return null;
    }
  }

  /**
   * Update logout time for session
   */
  async updateLogout(sessionId: string): Promise<void> {
    try {
      await query(
        `UPDATE users.users_logging_details 
         SET logout_at = CURRENT_TIMESTAMP 
         WHERE id = $1`,
        [sessionId]
      );
    } catch (error: any) {
      logger.error('Update logout error:', error);
      // Don't throw, just log - logout update is not critical
    }
  }
}

export const usersSchemaRepository = new UsersSchemaRepository();







