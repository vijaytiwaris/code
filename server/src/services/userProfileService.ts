// User Profile Service

import { userProfileRepository } from '@/repositories/userProfileRepository';
import { query } from '@/config/database';
import { CreateUserProfileData, UpdateUserProfileData, UserProfile } from '@/types/usersProfile';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';

class UserProfileService {
  /**
   * Get user profile by user ID
   */
  async getProfile(userId: string): Promise<UserProfile> {
    try {
      const profile = await userProfileRepository.getByUserId(userId);
      
      if (!profile) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'User profile not found',
        };
      }

      return profile;
    } catch (error: any) {
      logger.error('Get user profile error:', error);
      throw error;
    }
  }

  /**
   * Create user profile
   */
  async createProfile(userId: string, data: CreateUserProfileData): Promise<UserProfile> {
    try {
      // Check if profile already exists
      const existing = await userProfileRepository.getByUserId(userId);
      if (existing) {
        throw {
          statusCode: HttpStatus.CONFLICT,
          message: 'User profile already exists',
        };
      }

      // Create profile with user ID
      const profileData: CreateUserProfileData = {
        ...data,
        userId,
      };

      const profile = await userProfileRepository.create(profileData);

      // Calculate and update profile strength
      const profileStrength = await this.calculateProfileStrength(userId);
      await userProfileRepository.update(userId, { profileStrength });

      return await this.getProfile(userId);
    } catch (error: any) {
      logger.error('Create user profile error:', error);
      throw error;
    }
  }

  /**
   * Update user profile
   */
  async updateProfile(userId: string, data: UpdateUserProfileData): Promise<UserProfile> {
    try {
      // Check if profile exists
      const existing = await userProfileRepository.getByUserId(userId);
      if (!existing) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'User profile not found. Please create profile first.',
        };
      }

      // Update profile
      const updatedProfile = await userProfileRepository.update(userId, data);

      // Recalculate profile strength if relevant fields were updated
      if (
        data.resumeUrl !== undefined ||
        data.linkedinUrl !== undefined ||
        data.portfolioUrl !== undefined ||
        data.githubUrl !== undefined ||
        data.currentLocation !== undefined ||
        data.expectedSalaryMin !== undefined ||
        data.expectedSalaryMax !== undefined
      ) {
        const profileStrength = await this.calculateProfileStrength(userId);
        return await userProfileRepository.update(userId, { profileStrength });
      }

      return updatedProfile;
    } catch (error: any) {
      logger.error('Update user profile error:', error);
      throw error;
    }
  }

  /**
   * Calculate profile strength (0-100)
   * Based on:
   * - Resume uploaded: +20
   * - Skills added: +15 (max 3 skills)
   * - Education added: +15 (at least 1)
   * - Experience added: +20 (at least 1)
   * - Expected salary set: +10
   * - Location set: +10
   * - LinkedIn/Portfolio/Github: +10 (any one)
   */
  async calculateProfileStrength(userId: string): Promise<number> {
    try {
      let strength = 0;

      // Get profile
      const profile = await userProfileRepository.getByUserId(userId);
      if (!profile) {
        return 0;
      }

      // Resume uploaded: +20
      if (profile.resumeUrl) {
        strength += 20;
      }

      // Skills added: +15 (max 3 skills)
      const skillsResult = await query(
        `SELECT COUNT(*) as count FROM seekers.seekers_skills 
         WHERE seeker_profile_id = (SELECT id FROM seekers.seekers_profile WHERE user_id = $1)`,
        [userId]
      );
      const skillsCount = parseInt(skillsResult.rows[0]?.count || '0', 10);
      if (skillsCount > 0) {
        strength += Math.min(skillsCount, 3) * 5; // 5 points per skill, max 15
      }

      // Education added: +15 (at least 1)
      const educationResult = await query(
        `SELECT COUNT(*) as count FROM seekers.seekers_education 
         WHERE seeker_profile_id = (SELECT id FROM seekers.seekers_profile WHERE user_id = $1)`,
        [userId]
      );
      const educationCount = parseInt(educationResult.rows[0]?.count || '0', 10);
      if (educationCount > 0) {
        strength += 15;
      }

      // Experience added: +20 (at least 1)
      const experienceResult = await query(
        `SELECT COUNT(*) as count FROM seekers.seekers_experience 
         WHERE seeker_profile_id = (SELECT id FROM seekers.seekers_profile WHERE user_id = $1)`,
        [userId]
      );
      const experienceCount = parseInt(experienceResult.rows[0]?.count || '0', 10);
      if (experienceCount > 0) {
        strength += 20;
      }

      // Expected salary set: +10
      if (profile.expectedSalaryMin || profile.expectedSalaryMax) {
        strength += 10;
      }

      // Location set: +10
      if (profile.currentLocation) {
        strength += 10;
      }

      // LinkedIn/Portfolio/Github: +10 (any one)
      if (profile.linkedinUrl || profile.portfolioUrl || profile.githubUrl) {
        strength += 10;
      }

      // Ensure strength is between 0 and 100
      return Math.min(Math.max(strength, 0), 100);
    } catch (error: any) {
      logger.error('Calculate profile strength error:', error);
      return 0;
    }
  }
}

export const userProfileService = new UserProfileService();




