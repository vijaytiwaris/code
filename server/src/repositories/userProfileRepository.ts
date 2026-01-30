/**
 * User Profile Repository - Data Access Layer
 * 
 * Architecture: PostgreSQL + Raw Queries + Model Layer
 * 
 * This layer:
 * - Executes raw SQL queries directly (full control, performance)
 * - Uses Model layer for transformations (snake_case ↔ camelCase)
 * - Handles database-specific errors and logging
 * 
 * Flow: Service → Repository (Raw SQL) → Model (Transform) → Service
 */

import { query } from '@/config/database';
import { CreateUserProfileData, UpdateUserProfileData, UserProfile } from '@/types/usersProfile';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';
import { mapRowToUserProfile, mapUserProfileToRow } from '@/models/UserProfile';

class UserProfileRepository {
  /**
   * Get user profile by user ID
   */
  async getByUserId(userId: string): Promise<UserProfile | null> {
    try {
      const result = await query(
        `SELECT * FROM seekers.seekers_profile WHERE user_id = $1`,
        [userId]
      );

      if (result.rows.length === 0) {
        return null;
      }

      return mapRowToUserProfile(result.rows[0]);
    } catch (error: any) {
      logger.error('User profile get by user ID error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to get user profile',
      };
    }
  }

  /**
   * Create a new user profile
   */
  async create(data: CreateUserProfileData): Promise<UserProfile> {
    try {
      const result = await query(
        `INSERT INTO seekers.seekers_profile (
          user_id, resume_url, resume_text, expected_salary_min, expected_salary_max,
          currency, current_location, preferred_locations, willing_to_relocate,
          remote_preference, notice_period_days, linkedin_url, portfolio_url,
          github_url, availability_status
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
        RETURNING *`,
        [
          data.userId,
          data.resumeUrl || null,
          data.resumeText || null,
          data.expectedSalaryMin || null,
          data.expectedSalaryMax || null,
          data.currency || 'INR',
          data.currentLocation || null,
          data.preferredLocations || [],
          data.willingToRelocate || false,
          data.remotePreference || 'no',
          data.noticePeriodDays || 0,
          data.linkedinUrl || null,
          data.portfolioUrl || null,
          data.githubUrl || null,
          data.availabilityStatus || 'available',
        ]
      );

      return mapRowToUserProfile(result.rows[0]);
    } catch (error: any) {
      logger.error('User profile creation error:', error);
      if (error.code === '23505') {
        // Unique violation (user_id already exists)
        throw {
          statusCode: HttpStatus.CONFLICT,
          message: 'User profile already exists for this user',
        };
      }
      if (error.code === '23503') {
        // Foreign key violation
        throw {
          statusCode: HttpStatus.BAD_REQUEST,
          message: 'Invalid user ID',
        };
      }
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to create user profile',
      };
    }
  }

  /**
   * Update user profile by user ID
   */
  async update(userId: string, data: UpdateUserProfileData): Promise<UserProfile> {
    try {
      const updates: string[] = [];
      const values: any[] = [];
      let paramIndex = 1;

      // Build dynamic update query
      if (data.resumeUrl !== undefined) {
        updates.push(`resume_url = $${paramIndex++}`);
        values.push(data.resumeUrl || null);
      }
      if (data.resumeText !== undefined) {
        updates.push(`resume_text = $${paramIndex++}`);
        values.push(data.resumeText || null);
      }
      if (data.expectedSalaryMin !== undefined) {
        updates.push(`expected_salary_min = $${paramIndex++}`);
        values.push(data.expectedSalaryMin || null);
      }
      if (data.expectedSalaryMax !== undefined) {
        updates.push(`expected_salary_max = $${paramIndex++}`);
        values.push(data.expectedSalaryMax || null);
      }
      if (data.currency !== undefined) {
        updates.push(`currency = $${paramIndex++}`);
        values.push(data.currency);
      }
      if (data.currentLocation !== undefined) {
        updates.push(`current_location = $${paramIndex++}`);
        values.push(data.currentLocation || null);
      }
      if (data.preferredLocations !== undefined) {
        updates.push(`preferred_locations = $${paramIndex++}`);
        values.push(data.preferredLocations || []);
      }
      if (data.willingToRelocate !== undefined) {
        updates.push(`willing_to_relocate = $${paramIndex++}`);
        values.push(data.willingToRelocate);
      }
      if (data.remotePreference !== undefined) {
        updates.push(`remote_preference = $${paramIndex++}`);
        values.push(data.remotePreference);
      }
      if (data.noticePeriodDays !== undefined) {
        updates.push(`notice_period_days = $${paramIndex++}`);
        values.push(data.noticePeriodDays);
      }
      if (data.profileStrength !== undefined) {
        updates.push(`profile_strength = $${paramIndex++}`);
        values.push(data.profileStrength);
      }
      if (data.linkedinUrl !== undefined) {
        updates.push(`linkedin_url = $${paramIndex++}`);
        values.push(data.linkedinUrl || null);
      }
      if (data.portfolioUrl !== undefined) {
        updates.push(`portfolio_url = $${paramIndex++}`);
        values.push(data.portfolioUrl || null);
      }
      if (data.githubUrl !== undefined) {
        updates.push(`github_url = $${paramIndex++}`);
        values.push(data.githubUrl || null);
      }
      if (data.availabilityStatus !== undefined) {
        updates.push(`availability_status = $${paramIndex++}`);
        values.push(data.availabilityStatus);
      }

      if (updates.length === 0) {
        // No updates, return existing profile
        const existing = await this.getByUserId(userId);
        if (!existing) {
          throw {
            statusCode: HttpStatus.NOT_FOUND,
            message: 'User profile not found',
          };
        }
        return existing;
      }

      // Add updated_at timestamp
      updates.push(`updated_at = CURRENT_TIMESTAMP`);

      // Add user_id for WHERE clause
      values.push(userId);

      const result = await query(
        `UPDATE seekers.seekers_profile 
         SET ${updates.join(', ')} 
         WHERE user_id = $${paramIndex} 
         RETURNING *`,
        values
      );

      if (result.rows.length === 0) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'User profile not found',
        };
      }

      return mapRowToUserProfile(result.rows[0]);
    } catch (error: any) {
      logger.error('User profile update error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to update user profile',
      };
    }
  }

  /**
   * Delete user profile by user ID
   */
  async deleteByUserId(userId: string): Promise<void> {
    try {
      const result = await query(
        `DELETE FROM seekers.seekers_profile WHERE user_id = $1`,
        [userId]
      );

      if (result.rowCount === 0) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'User profile not found',
        };
      }
    } catch (error: any) {
      logger.error('User profile delete error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to delete user profile',
      };
    }
  }
}

export const userProfileRepository = new UserProfileRepository();




