/**
 * User Profile Controller
 * 
 * API endpoints:
 * - GET /api/users/profile - Get current user's profile
 * - POST /api/users/profile - Create user profile
 * - PUT /api/users/profile - Update user profile
 */

import { Request, Response } from 'express';
import { userProfileService } from '@/services/userProfileService';
import { sendSuccess, sendError, sendCreated, sendNotFound } from '@/utils/response';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';

class UserProfileController {
  /**
   * Get current user's profile
   * GET /api/users/profile
   */
  getProfile = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = (req as any).user?.userId || (req as any).user?.id;

      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const profile = await userProfileService.getProfile(userId);

      sendSuccess(res, profile, 'Profile retrieved successfully');
    } catch (error: any) {
      logger.error('Get user profile controller error:', error);
      if (error.statusCode === HttpStatus.NOT_FOUND) {
        sendNotFound(res, error.message || 'User profile not found');
      } else {
        sendError(res, error.message || 'Failed to get profile', error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  };

  /**
   * Create user profile
   * POST /api/users/profile
   */
  createProfile = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = (req as any).user?.userId || (req as any).user?.id;

      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const profile = await userProfileService.createProfile(userId, req.body);

      sendCreated(res, profile, 'User profile created successfully');
    } catch (error: any) {
      logger.error('Create user profile controller error:', error);
      if (error.statusCode === HttpStatus.CONFLICT) {
        sendError(res, error.message || 'Profile already exists', HttpStatus.CONFLICT);
      } else {
        sendError(res, error.message || 'Failed to create profile', error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  };

  /**
   * Update user profile
   * PUT /api/users/profile
   */
  updateProfile = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = (req as any).user?.userId || (req as any).user?.id;

      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const profile = await userProfileService.updateProfile(userId, req.body);

      sendSuccess(res, profile, 'Profile updated successfully');
    } catch (error: any) {
      logger.error('Update user profile controller error:', error);
      if (error.statusCode === HttpStatus.NOT_FOUND) {
        sendNotFound(res, error.message || 'User profile not found');
      } else {
        sendError(res, error.message || 'Failed to update profile', error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  };
}

export const userProfileController = new UserProfileController();




