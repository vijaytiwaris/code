/**
 * Profile Controller - Request/Response Handler
 * 
 * Handles HTTP requests for profile, preferences, and subscription endpoints
 */

import { Request, Response } from 'express';
import path from 'path';
import { profileService } from '@/services/profileService';
import { sendSuccess, sendError } from '@/utils/response';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';
import { RequestWithUser } from '@/types/common';
import multer from 'multer';

// Configure multer for memory storage
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (extname && mimetype) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed (jpeg, jpg, png, gif, webp)'));
    }
  },
});

class ProfileController {
  /**
   * GET /api/profile - Get user profile
   */
  getProfile = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const profile = await profileService.getProfile(userId);
      sendSuccess(res, profile, 'Profile fetched successfully');
    } catch (error: any) {
      logger.error('Get profile error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * PUT /api/profile - Update profile
   */
  updateProfile = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const profile = await profileService.updateProfile(userId, req.body);
      sendSuccess(res, profile, 'Profile updated successfully');
    } catch (error: any) {
      logger.error('Update profile error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * GET /api/profile/preferences - Get preferences
   */
  getPreferences = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const preferences = await profileService.getPreferences(userId);
      sendSuccess(res, preferences, 'Preferences fetched successfully');
    } catch (error: any) {
      logger.error('Get preferences error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * PUT /api/profile/preferences - Update preferences
   */
  updatePreferences = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const preferences = await profileService.updatePreferences(userId, req.body);
      sendSuccess(res, preferences, 'Preferences updated successfully');
    } catch (error: any) {
      logger.error('Update preferences error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * GET /api/profile/subscription - Get subscription status
   */
  getSubscription = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const subscription = await profileService.getSubscription(userId);
      sendSuccess(res, subscription, 'Subscription fetched successfully');
    } catch (error: any) {
      logger.error('Get subscription error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * POST /api/profile/avatar - Upload profile image
   */
  uploadAvatar = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      if (!req.file) {
        sendError(res, 'No file uploaded', HttpStatus.BAD_REQUEST);
        return;
      }

      const imageUrl = await profileService.uploadProfileImage(userId, req.file);
      sendSuccess(res, { imageUrl }, 'Profile image uploaded successfully');
    } catch (error: any) {
      logger.error('Upload avatar error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * Multer middleware for avatar upload
   */
  uploadMiddleware = upload.single('avatar');
}

export const profileController = new ProfileController();

