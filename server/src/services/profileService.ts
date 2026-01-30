/**
 * Profile Service - Business Logic Layer
 * 
 * Handles user profile, preferences, and subscription management
 */

import { query } from '@/config/database';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';
import {
  UserProfile,
  UserPreferences,
  UserSubscription,
  UpdateProfileData,
  UpdatePreferencesData,
  CreateSubscriptionData,
} from '@/types/profile';
import { userPreferencesRepository } from '@/repositories/userPreferencesRepository';
import { userSubscriptionRepository } from '@/repositories/userSubscriptionRepository';
import multer from 'multer';
import path from 'path';
import fs from 'fs';

class ProfileService {
  /**
   * Get user profile (combines users_account_info + users_credentials)
   */
  async getProfile(userId: string): Promise<UserProfile> {
    try {
      const result = await query(
        `SELECT 
          ai.*,
          uc.email,
          uc.username
        FROM users.users_account_info ai
        INNER JOIN users.users_credentials uc ON ai.user_id = uc.id
        WHERE ai.user_id = $1`,
        [userId]
      );

      if (result.rows.length === 0) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'User profile not found',
        };
      }

      return this.mapRowToUserProfile(result.rows[0]);
    } catch (error: any) {
      logger.error('Get profile error:', error);
      if (error.statusCode) {
        throw error;
      }
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch profile',
      };
    }
  }

  /**
   * Update user profile
   */
  async updateProfile(userId: string, data: UpdateProfileData): Promise<UserProfile> {
    try {
      // Validate data
      if (data.firstName && (data.firstName.length < 1 || data.firstName.length > 100)) {
        throw {
          statusCode: HttpStatus.BAD_REQUEST,
          message: 'First name must be between 1 and 100 characters',
        };
      }

      if (data.lastName && (data.lastName.length < 1 || data.lastName.length > 100)) {
        throw {
          statusCode: HttpStatus.BAD_REQUEST,
          message: 'Last name must be between 1 and 100 characters',
        };
      }

      // Build update query
      const updateFields: string[] = [];
      const values: any[] = [];
      let paramIndex = 1;

      if (data.firstName !== undefined) {
        updateFields.push(`first_name = $${paramIndex}`);
        values.push(data.firstName);
        paramIndex++;
      }
      if (data.lastName !== undefined) {
        updateFields.push(`last_name = $${paramIndex}`);
        values.push(data.lastName);
        paramIndex++;
      }
      if (data.displayName !== undefined) {
        updateFields.push(`display_name = $${paramIndex}`);
        values.push(data.displayName);
        paramIndex++;
      }
      if (data.phone !== undefined) {
        updateFields.push(`phone = $${paramIndex}`);
        values.push(data.phone);
        paramIndex++;
      }
      if (data.dateOfBirth !== undefined) {
        updateFields.push(`date_of_birth = $${paramIndex}`);
        values.push(data.dateOfBirth);
        paramIndex++;
      }
      if (data.gender !== undefined) {
        updateFields.push(`gender = $${paramIndex}`);
        values.push(data.gender);
        paramIndex++;
      }
      if (data.country !== undefined) {
        updateFields.push(`country = $${paramIndex}`);
        values.push(data.country);
        paramIndex++;
      }
      if (data.city !== undefined) {
        updateFields.push(`city = $${paramIndex}`);
        values.push(data.city);
        paramIndex++;
      }
      if (data.address !== undefined) {
        updateFields.push(`address = $${paramIndex}`);
        values.push(data.address);
        paramIndex++;
      }
      if (data.bio !== undefined) {
        updateFields.push(`bio = $${paramIndex}`);
        values.push(data.bio);
        paramIndex++;
      }
      if (data.websiteUrl !== undefined) {
        updateFields.push(`website_url = $${paramIndex}`);
        values.push(data.websiteUrl);
        paramIndex++;
      }

      if (updateFields.length === 0) {
        // No fields to update, return current profile
        return await this.getProfile(userId);
      }

      updateFields.push(`updated_at = CURRENT_TIMESTAMP`);
      values.push(userId);

      const result = await query(
        `UPDATE users.users_account_info
        SET ${updateFields.join(', ')}
        WHERE user_id = $${paramIndex}
        RETURNING *`,
        values
      );

      // Fetch updated profile with credentials
      return await this.getProfile(userId);
    } catch (error: any) {
      logger.error('Update profile error:', error);
      if (error.statusCode) {
        throw error;
      }
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to update profile',
      };
    }
  }

  /**
   * Get user preferences
   */
  async getPreferences(userId: string): Promise<UserPreferences> {
    try {
      const preferences = await userPreferencesRepository.getByUserId(userId);

      if (!preferences) {
        // Create default preferences if they don't exist
        return await userPreferencesRepository.createOrUpdate(userId, {});
      }

      return preferences;
    } catch (error: any) {
      logger.error('Get preferences error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch preferences',
      };
    }
  }

  /**
   * Update user preferences
   */
  async updatePreferences(userId: string, data: UpdatePreferencesData): Promise<UserPreferences> {
    try {
      // Validate editor settings if provided
      if (data.editorSettings) {
        if (data.editorSettings.fontSize !== undefined) {
          if (data.editorSettings.fontSize < 10 || data.editorSettings.fontSize > 24) {
            throw {
              statusCode: HttpStatus.BAD_REQUEST,
              message: 'Editor font size must be between 10 and 24',
            };
          }
        }
        if (data.editorSettings.tabSize !== undefined) {
          if (data.editorSettings.tabSize < 2 || data.editorSettings.tabSize > 8) {
            throw {
              statusCode: HttpStatus.BAD_REQUEST,
              message: 'Editor tab size must be between 2 and 8',
            };
          }
        }
        if (data.editorSettings.autoSaveInterval !== undefined) {
          if (data.editorSettings.autoSaveInterval < 10 || data.editorSettings.autoSaveInterval > 300) {
            throw {
              statusCode: HttpStatus.BAD_REQUEST,
              message: 'Auto save interval must be between 10 and 300 seconds',
            };
          }
        }
      }

      return await userPreferencesRepository.createOrUpdate(userId, data);
    } catch (error: any) {
      logger.error('Update preferences error:', error);
      if (error.statusCode) {
        throw error;
      }
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to update preferences',
      };
    }
  }

  /**
   * Get user subscription
   */
  async getSubscription(userId: string): Promise<UserSubscription> {
    try {
      const subscription = await userSubscriptionRepository.getByUserId(userId);

      if (!subscription) {
        // Create default free subscription if doesn't exist
        return await userSubscriptionRepository.createOrUpdate(userId, {
          subscriptionType: 'free',
          subscriptionStatus: 'active',
        });
      }

      return subscription;
    } catch (error: any) {
      logger.error('Get subscription error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch subscription',
      };
    }
  }

  /**
   * Upload profile image
   */
  async uploadProfileImage(userId: string, file: Express.Multer.File): Promise<string> {
    try {
      // Create uploads directory if it doesn't exist
      const uploadsDir = path.join(process.cwd(), 'images', 'profiles');
      if (!fs.existsSync(uploadsDir)) {
        fs.mkdirSync(uploadsDir, { recursive: true });
      }

      // Generate unique filename
      const fileExt = path.extname(file.originalname);
      const fileName = `${userId}-${Date.now()}${fileExt}`;
      const filePath = path.join(uploadsDir, fileName);

      // Save file
      fs.writeFileSync(filePath, file.buffer);

      // Update profile image URL in database
      const imageUrl = `/images/profiles/${fileName}`;
      await query(
        `UPDATE users.users_account_info
        SET profile_image_url = $1, updated_at = CURRENT_TIMESTAMP
        WHERE user_id = $2`,
        [imageUrl, userId]
      );

      return imageUrl;
    } catch (error: any) {
      logger.error('Upload profile image error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to upload profile image',
      };
    }
  }

  // ============================================================================
  // Helper Methods
  // ============================================================================

  private mapRowToUserProfile(row: any): UserProfile {
    return {
      id: row.id,
      userId: row.user_id,
      email: row.email,
      username: row.username,
      firstName: row.first_name,
      lastName: row.last_name,
      displayName: row.display_name,
      phone: row.phone,
      dateOfBirth: row.date_of_birth,
      gender: row.gender,
      country: row.country,
      city: row.city,
      address: row.address,
      profileImageUrl: row.profile_image_url,
      bio: row.bio,
      websiteUrl: row.website_url,
      accountType: row.account_type,
      accountStatus: row.account_status,
      emailVerified: row.email_verified,
      phoneVerified: row.phone_verified,
      accountCreatedAt: row.account_created_at,
      accountActivatedAt: row.account_activated_at,
      accountDeactivatedAt: row.account_deactivated_at,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }
}

export const profileService = new ProfileService();



