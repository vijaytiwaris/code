/**
 * Users Schema Controller
 * 
 * API endpoints:
 * - POST /api/users/create-account - Create new account
 * - POST /api/users/login - User login
 * - GET /api/users/profile - Get user profile
 * - PUT /api/users/profile - Update profile
 * - PUT /api/users/profile/image - Update profile image
 */

import { Request, Response } from 'express';
import { usersSchemaService } from '@/services/usersSchemaService';
import { sendSuccess, sendError } from '@/utils/response';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';

class UsersSchemaController {
  /**
   * Create new account
   * POST /api/users/create-account
   */
  createAccount = async (req: Request, res: Response): Promise<void> => {
    try {
      const user = await usersSchemaService.createAccount(req.body);

      sendSuccess(res, {
        user: {
          id: user.credentials.id,
          username: user.credentials.username,
          email: user.credentials.email,
          firstName: user.accountInfo.firstName,
          lastName: user.accountInfo.lastName,
          displayName: user.accountInfo.displayName,
          accountType: user.accountInfo.accountType,
          accountStatus: user.accountInfo.accountStatus,
        },
      }, 'Account created successfully', HttpStatus.CREATED);
    } catch (error: any) {
      logger.error('Create account controller error:', error);
      sendError(res, error.message || 'Failed to create account', error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * User login
   * POST /api/users/login
   */
  login = async (req: Request, res: Response): Promise<void> => {
    try {
      // Accept username, email, or identifier field
      const identifier = req.body.identifier || req.body.username || req.body.email;
      const { password } = req.body;

      if (!identifier || !password) {
        sendError(res, 'Username/email and password are required', HttpStatus.BAD_REQUEST);
        return;
      }

      const result = await usersSchemaService.login(identifier, password, req);

      sendSuccess(res, {
        user: {
          id: result.user.credentials.id,
          username: result.user.credentials.username,
          email: result.user.credentials.email,
          firstName: result.user.accountInfo.firstName,
          lastName: result.user.accountInfo.lastName,
          displayName: result.user.accountInfo.displayName,
          profileImageUrl: result.user.accountInfo.profileImageUrl,
          accountType: result.user.accountInfo.accountType,
          accountStatus: result.user.accountInfo.accountStatus,
          emailVerified: result.user.accountInfo.emailVerified,
        },
        accessToken: result.accessToken,
        refreshToken: result.refreshToken,
      }, 'Login successful');
    } catch (error: any) {
      logger.error('Login controller error:', error);
      sendError(res, error.message || 'Login failed', error.statusCode || HttpStatus.UNAUTHORIZED);
    }
  };

  /**
   * Get user profile
   * GET /api/users/profile
   */
  getProfile = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = (req as any).user?.userId;

      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const user = await usersSchemaService.getUserProfile(userId);

      sendSuccess(res, {
        user: {
            id: user.credentials.id,
            username: user.credentials.username,
            email: user.credentials.email,
            firstName: user.accountInfo.firstName,
            lastName: user.accountInfo.lastName,
            displayName: user.accountInfo.displayName,
            phone: user.accountInfo.phone,
            dateOfBirth: user.accountInfo.dateOfBirth,
            gender: user.accountInfo.gender,
            country: user.accountInfo.country,
            city: user.accountInfo.city,
            address: user.accountInfo.address,
            profileImageUrl: user.accountInfo.profileImageUrl,
            bio: user.accountInfo.bio,
            websiteUrl: user.accountInfo.websiteUrl,
            accountType: user.accountInfo.accountType,
            accountStatus: user.accountInfo.accountStatus,
            emailVerified: user.accountInfo.emailVerified,
            phoneVerified: user.accountInfo.phoneVerified,
            accountCreatedAt: user.accountInfo.accountCreatedAt,
            lastLogin: user.lastLogin ? {
              loginAt: user.lastLogin.loginAt,
              ipAddress: user.lastLogin.ipAddress,
              deviceType: user.lastLogin.deviceType,
            } : null,
          },
      }, 'Profile retrieved successfully');
    } catch (error: any) {
      logger.error('Get profile controller error:', error);
      sendError(res, error.message || 'Failed to get profile', error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * Update profile
   * PUT /api/users/profile
   */
  updateProfile = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = (req as any).user?.userId;

      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const user = await usersSchemaService.updateProfile(userId, req.body);

      sendSuccess(res, {
        user: {
            id: user.credentials.id,
            username: user.credentials.username,
            email: user.credentials.email,
            firstName: user.accountInfo.firstName,
            lastName: user.accountInfo.lastName,
            displayName: user.accountInfo.displayName,
            phone: user.accountInfo.phone,
            dateOfBirth: user.accountInfo.dateOfBirth,
            gender: user.accountInfo.gender,
            country: user.accountInfo.country,
            city: user.accountInfo.city,
            address: user.accountInfo.address,
            profileImageUrl: user.accountInfo.profileImageUrl,
            bio: user.accountInfo.bio,
            websiteUrl: user.accountInfo.websiteUrl,
          },
      }, 'Profile updated successfully');
    } catch (error: any) {
      logger.error('Update profile controller error:', error);
      sendError(res, error.message || 'Failed to update profile', error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * Update profile image
   * PUT /api/users/profile/image
   * Accepts: file upload (multipart/form-data) OR imageUrl (application/json)
   */
  updateProfileImage = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = (req as any).user?.userId;

      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      // Check if file was uploaded (multer)
      const file = (req as any).file;
      const imageUrl = req.body.imageUrl;

      // Debug logging
      logger.info('Profile image update request:', {
        hasFile: !!file,
        fileField: file?.fieldname,
        fileName: file?.filename,
        fileSize: file?.size,
        imageUrl,
        contentType: req.get('content-type'),
      });

      // Either file upload OR imageUrl should be provided
      if (!file && !imageUrl) {
        sendError(res, 'Either image file or imageUrl is required. For file upload, use multipart/form-data with field name "profileImage". For URL, use application/json with "imageUrl" field.', HttpStatus.BAD_REQUEST);
        return;
      }

      // If file uploaded, generate URL from file path
      let finalImageUrl = imageUrl;
      if (file) {
        // Generate URL path: /images/profile/filename
        finalImageUrl = `/images/profile/${file.filename}`;
        logger.info('Profile image uploaded:', {
          originalName: file.originalname,
          filename: file.filename,
          path: finalImageUrl,
        });
      }

      const user = await usersSchemaService.updateProfileImage(userId, finalImageUrl);

      sendSuccess(res, {
        user: {
          id: user.credentials.id,
          profileImageUrl: user.accountInfo.profileImageUrl,
        },
      }, 'Profile image updated successfully');
    } catch (error: any) {
      logger.error('Update profile image controller error:', error);
      sendError(res, error.message || 'Failed to update profile image', error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };
}

export const usersSchemaController = new UsersSchemaController();


