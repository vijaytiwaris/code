/**
 * Complete Auth Controller
 * 
 * Endpoints:
 * - POST /api/auth/verify-email - Verify email
 * - POST /api/auth/resend-verification - Resend verification email
 * - POST /api/auth/forgot-password - Forgot password
 * - POST /api/auth/reset-password - Reset password
 * - POST /api/auth/change-password - Change password (protected)
 * - POST /api/auth/refresh-token - Refresh access token
 * - POST /api/auth/logout - Logout (protected)
 * - GET /api/auth/sessions - Get user sessions (protected)
 * - DELETE /api/auth/sessions/:sessionId - Revoke session (protected)
 */

import { Request, Response } from 'express';
import { completeAuthService } from '@/services/completeAuthService';
import { sendSuccess, sendError } from '@/utils/response';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';

class CompleteAuthController {
  /**
   * Verify email address
   * POST /api/auth/verify-email
   */
  verifyEmail = async (req: Request, res: Response): Promise<void> => {
    try {
      await completeAuthService.verifyEmail(req.body);
      sendSuccess(res, null, 'Email verified successfully');
    } catch (error: any) {
      logger.error('Verify email controller error:', error);
      sendError(res, error.message || 'Failed to verify email', error.statusCode || HttpStatus.BAD_REQUEST);
    }
  };

  /**
   * Resend verification email
   * POST /api/auth/resend-verification
   */
  resendVerification = async (req: Request, res: Response): Promise<void> => {
    try {
      await completeAuthService.resendVerificationEmail(req.body);
      sendSuccess(res, null, 'Verification email sent successfully');
    } catch (error: any) {
      logger.error('Resend verification controller error:', error);
      sendError(res, error.message || 'Failed to resend verification email', error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * Forgot password - Send reset email
   * POST /api/auth/forgot-password
   */
  forgotPassword = async (req: Request, res: Response): Promise<void> => {
    try {
      await completeAuthService.forgotPassword(req.body);
      // Always return success to prevent email enumeration
      sendSuccess(res, null, 'If the email exists, a password reset link has been sent');
    } catch (error: any) {
      // Don't reveal errors
      sendSuccess(res, null, 'If the email exists, a password reset link has been sent');
    }
  };

  /**
   * Reset password with token
   * POST /api/auth/reset-password
   */
  resetPassword = async (req: Request, res: Response): Promise<void> => {
    try {
      await completeAuthService.resetPassword(req.body);
      sendSuccess(res, null, 'Password reset successfully');
    } catch (error: any) {
      logger.error('Reset password controller error:', error);
      sendError(res, error.message || 'Failed to reset password', error.statusCode || HttpStatus.BAD_REQUEST);
    }
  };

  /**
   * Change password (protected)
   * POST /api/auth/change-password
   */
  changePassword = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = (req as any).user?.userId;

      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      await completeAuthService.changePassword(userId, req.body);
      sendSuccess(res, null, 'Password changed successfully');
    } catch (error: any) {
      logger.error('Change password controller error:', error);
      sendError(res, error.message || 'Failed to change password', error.statusCode || HttpStatus.BAD_REQUEST);
    }
  };

  /**
   * Refresh access token
   * POST /api/auth/refresh-token
   */
  refreshToken = async (req: Request, res: Response): Promise<void> => {
    try {
      const tokens = await completeAuthService.refreshToken(req.body, req);
      sendSuccess(res, {
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
        expiresIn: tokens.expiresIn,
      }, 'Token refreshed successfully');
    } catch (error: any) {
      logger.error('Refresh token controller error:', error);
      sendError(res, error.message || 'Failed to refresh token', error.statusCode || HttpStatus.UNAUTHORIZED);
    }
  };

  /**
   * Logout (protected)
   * POST /api/auth/logout
   */
  logout = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = (req as any).user?.userId;

      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      await completeAuthService.logout(userId, req.body.refreshToken);
      sendSuccess(res, null, 'Logged out successfully');
    } catch (error: any) {
      logger.error('Logout controller error:', error);
      sendError(res, error.message || 'Failed to logout', error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * Get user sessions (protected)
   * GET /api/auth/sessions
   */
  getSessions = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = (req as any).user?.userId;

      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const sessions = await completeAuthService.getUserSessions(userId);
      sendSuccess(res, { sessions }, 'Sessions retrieved successfully');
    } catch (error: any) {
      logger.error('Get sessions controller error:', error);
      sendError(res, error.message || 'Failed to get sessions', error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * Revoke session (protected)
   * DELETE /api/auth/sessions/:sessionId
   */
  revokeSession = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = (req as any).user?.userId;
      const sessionId = req.params.sessionId;

      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      if (!sessionId) {
        sendError(res, 'Session ID is required', HttpStatus.BAD_REQUEST);
        return;
      }

      await completeAuthService.revokeSession(userId, sessionId);
      sendSuccess(res, null, 'Session revoked successfully');
    } catch (error: any) {
      logger.error('Revoke session controller error:', error);
      sendError(res, error.message || 'Failed to revoke session', error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };
}

export const completeAuthController = new CompleteAuthController();





