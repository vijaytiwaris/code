// Authentication controller

import { Request, Response } from 'express';
import { authService } from '@/services/authService';
import { sendSuccess, sendError } from '@/utils/response';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';

class AuthController {
  /**
   * Register a new user
   */
  register = async (req: Request, res: Response): Promise<void> => {
    try {
      const result = await authService.register(req.body);
      sendSuccess(res, result, 'Registration successful', HttpStatus.CREATED);
    } catch (error: any) {
      logger.error('Registration error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * Login user
   */
  login = async (req: Request, res: Response): Promise<void> => {
    try {
      const result = await authService.login(req.body);
      sendSuccess(res, result, 'Login successful');
    } catch (error: any) {
      logger.error('Login error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.UNAUTHORIZED);
    }
  };

  /**
   * Logout user
   */
  logout = async (req: Request, res: Response): Promise<void> => {
    try {
      await authService.logout(req.body);
      sendSuccess(res, null, 'Logout successful');
    } catch (error: any) {
      logger.error('Logout error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * Refresh access token
   */
  refreshToken = async (req: Request, res: Response): Promise<void> => {
    try {
      const result = await authService.refreshToken(req.body);
      sendSuccess(res, result, 'Token refreshed successfully');
    } catch (error: any) {
      logger.error('Token refresh error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.UNAUTHORIZED);
    }
  };

  /**
   * Forgot password
   */
  forgotPassword = async (req: Request, res: Response): Promise<void> => {
    try {
      await authService.forgotPassword(req.body);
      sendSuccess(res, null, 'Password reset email sent');
    } catch (error: any) {
      logger.error('Forgot password error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * Reset password
   */
  resetPassword = async (req: Request, res: Response): Promise<void> => {
    try {
      await authService.resetPassword(req.body);
      sendSuccess(res, null, 'Password reset successfully');
    } catch (error: any) {
      logger.error('Reset password error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.BAD_REQUEST);
    }
  };

  /**
   * Verify email
   */
  verifyEmail = async (req: Request, res: Response): Promise<void> => {
    try {
      await authService.verifyEmail(req.body);
      sendSuccess(res, null, 'Email verified successfully');
    } catch (error: any) {
      logger.error('Email verification error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.BAD_REQUEST);
    }
  };
}

export const authController = new AuthController();

