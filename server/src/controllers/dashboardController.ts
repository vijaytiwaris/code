/**
 * Dashboard Controller - Request/Response Handler
 * 
 * Handles HTTP requests for dashboard-related endpoints
 */

import { Request, Response } from 'express';
import { dashboardService } from '@/services/dashboardService';
import { sendSuccess, sendError } from '@/utils/response';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';
import { RequestWithUser } from '@/types/common';

class DashboardController {
  /**
   * GET /api/dashboard/stats - Get dashboard statistics
   */
  getStats = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const stats = await dashboardService.getDashboardStats(userId);
      sendSuccess(res, stats, 'Dashboard statistics fetched successfully');
    } catch (error: any) {
      logger.error('Get dashboard stats error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * GET /api/dashboard/activity - Get recent activity
   */
  getActivity = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 10;
      const activity = await dashboardService.getRecentActivity(userId, limit);
      sendSuccess(res, activity, 'Recent activity fetched successfully');
    } catch (error: any) {
      logger.error('Get recent activity error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * GET /api/dashboard/daily-progress?days=30 - Day-by-day progress
   */
  getDailyProgress = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const days = req.query.days ? parseInt(req.query.days as string, 10) : 30;
      const progress = await dashboardService.getDailyProgress(userId, days);
      sendSuccess(res, progress, 'Daily progress fetched successfully');
    } catch (error: any) {
      logger.error('Get daily progress error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * GET /api/dashboard/user-stats - Get user statistics
   */
  getUserStats = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const stats = await dashboardService.getUserStats(userId);
      sendSuccess(res, stats, 'User statistics fetched successfully');
    } catch (error: any) {
      logger.error('Get user stats error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };
}

export const dashboardController = new DashboardController();



