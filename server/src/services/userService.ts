// User service

import { userRepository } from '@/repositories';
import { query } from '@/config/database';
import { hashPassword, comparePassword } from '@/utils/encryption';
import { UpdateProfileData, UpdatePreferencesData } from '@/types/user';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';

class UserService {
  /**
   * Get user profile
   */
  async getProfile(userId: string): Promise<any> {
    try {
      const user = await userRepository.findById(userId);
      return user;
    } catch (error: any) {
      logger.error('Get profile error:', error);
      throw error;
    }
  }

  /**
   * Update user profile
   */
  async updateProfile(userId: string, data: UpdateProfileData): Promise<any> {
    try {
      const updateData: any = {
        firstName: data.firstName,
        lastName: data.lastName,
      };
      const user = await userRepository.updateById(userId, updateData);
      return user;
    } catch (error: any) {
      logger.error('Update profile error:', error);
      throw error;
    }
  }

  /**
   * Change password
   */
  async changePassword(userId: string, data: { currentPassword: string; newPassword: string }): Promise<void> {
    try {
      // Get user with password
      const userRow = await userRepository.findByEmailWithPassword((await userRepository.findById(userId)).email);
      
      // Verify current password
      const isCurrentPasswordValid = await comparePassword(data.currentPassword, userRow.password);
      if (!isCurrentPasswordValid) {
        throw {
          statusCode: HttpStatus.BAD_REQUEST,
          message: 'Current password is incorrect',
        };
      }

      // Hash new password and update
      const hashedNewPassword = await hashPassword(data.newPassword);
      await query('UPDATE users SET password = $1 WHERE id = $2', [hashedNewPassword, userId]);

      logger.info(`Password changed for user: ${userId}`);
    } catch (error: any) {
      logger.error('Change password error:', error);
      throw error;
    }
  }

  /**
   * Upload avatar
   */
  async uploadAvatar(userId: string, file: any): Promise<{ avatar: string }> {
    try {
      // Verify user exists
      await userRepository.findById(userId);

      // In a real application, you would:
      // 1. Upload file to cloud storage (AWS S3, Google Cloud, etc.)
      // 2. Generate a unique filename
      // 3. Resize/optimize the image
      // 4. Update user's avatar URL
      
      const avatarUrl = `/uploads/avatars/${file.filename}`;
      await query('UPDATE users SET avatar = $1 WHERE id = $2', [avatarUrl, userId]);

      return { avatar: avatarUrl };
    } catch (error: any) {
      logger.error('Upload avatar error:', error);
      throw error;
    }
  }

  /**
   * Get all users (Admin only)
   */
  async getUsers(queryParams: any): Promise<any> {
    try {
      const page = parseInt(queryParams.page) || 1;
      const limit = parseInt(queryParams.limit) || 10;
      const sort = { created_at: 'DESC' as const };

      const result = await userRepository.findMany({
        page,
        limit,
        sort,
        search: queryParams.search,
        role: queryParams.role,
      });

      return result;
    } catch (error: any) {
      logger.error('Get users error:', error);
      throw error;
    }
  }

  /**
   * Get user by ID (Admin only)
   */
  async getUserById(userId: string): Promise<any> {
    try {
      const user = await userRepository.findById(userId);
      return user;
    } catch (error: any) {
      logger.error('Get user by ID error:', error);
      throw error;
    }
  }

  /**
   * Update user (Admin only)
   */
  async updateUser(userId: string, data: any): Promise<any> {
    try {
      const user = await userRepository.updateById(userId, data);
      return user;
    } catch (error: any) {
      logger.error('Update user error:', error);
      throw error;
    }
  }

  /**
   * Delete user (Admin only)
   */
  async deleteUser(userId: string): Promise<void> {
    try {
      await userRepository.deleteById(userId);
      logger.info(`User deleted: ${userId}`);
    } catch (error: any) {
      logger.error('Delete user error:', error);
      throw error;
    }
  }
}

export const userService = new UserService();

