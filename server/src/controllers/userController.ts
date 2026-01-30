// User controller

import { Request, Response } from 'express';
import { userService } from '@/services/userService';
import { sendSuccess, sendError } from '@/utils/response';
import { HttpStatus } from '@/types/common';
import { RequestWithUser } from '@/types/common';
import logger from '@/utils/logger';

class UserController {
  /**
   * Get user profile
   */
  getProfile = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const result = await userService.getProfile(req.user!.id);
      sendSuccess(res, result, 'Profile retrieved successfully');
    } catch (error: any) {
      logger.error('Get profile error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * Update user profile
   */
  updateProfile = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const result = await userService.updateProfile(req.user!.id, req.body);
      sendSuccess(res, result, 'Profile updated successfully');
    } catch (error: any) {
      logger.error('Update profile error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * Change password
   */
  changePassword = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      await userService.changePassword(req.user!.id, req.body);
      sendSuccess(res, null, 'Password changed successfully');
    } catch (error: any) {
      logger.error('Change password error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.BAD_REQUEST);
    }
  };

  /**
   * Upload avatar
   */
  uploadAvatar = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const result = await userService.uploadAvatar(req.user!.id, req.file);
      sendSuccess(res, result, 'Avatar uploaded successfully');
    } catch (error: any) {
      logger.error('Upload avatar error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * Get all users (Admin only)
   */
  getUsers = async (req: Request, res: Response): Promise<void> => {
    try {
      const result = await userService.getUsers(req.query);
      sendSuccess(res, result, 'Users retrieved successfully');
    } catch (error: any) {
      logger.error('Get users error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * Get user by ID (Admin only)
   */
  getUserById = async (req: Request, res: Response): Promise<void> => {
    try {
      const result = await userService.getUserById(req.params.id);
      sendSuccess(res, result, 'User retrieved successfully');
    } catch (error: any) {
      logger.error('Get user by ID error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.NOT_FOUND);
    }
  };

  /**
   * Update user (Admin only)
   */
  updateUser = async (req: Request, res: Response): Promise<void> => {
    try {
      const result = await userService.updateUser(req.params.id, req.body);
      sendSuccess(res, result, 'User updated successfully');
    } catch (error: any) {
      logger.error('Update user error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * Delete user (Admin only)
   */
  deleteUser = async (req: Request, res: Response): Promise<void> => {
    try {
      await userService.deleteUser(req.params.id);
      sendSuccess(res, null, 'User deleted successfully');
    } catch (error: any) {
      logger.error('Delete user error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };
}

export const userController = new UserController();

