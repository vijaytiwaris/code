/**
 * Rating Controller - Request/Response Handler
 * 
 * Handles HTTP requests for rating and leaderboard endpoints
 */

import { Request, Response } from 'express';
import { ratingService } from '@/services/ratingService';
import { leaderboardService } from '@/services/leaderboardService';
import { sendSuccess, sendError } from '@/utils/response';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';

class RatingController {
  /**
   * GET /api/ratings/user/:userId - Get user rating
   */
  getUserRating = async (req: Request, res: Response): Promise<void> => {
    try {
      const { userId } = req.params;
      const rating = await ratingService.getUserRating(userId);
      sendSuccess(res, rating, 'User rating fetched successfully');
    } catch (error: any) {
      logger.error('Get user rating error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * GET /api/ratings/user/:userId/history - Get rating history
   */
  getRatingHistory = async (req: Request, res: Response): Promise<void> => {
    try {
      const { userId } = req.params;
      const history = await ratingService.getRatingHistory(userId);
      sendSuccess(res, history, 'Rating history fetched successfully');
    } catch (error: any) {
      logger.error('Get rating history error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * GET /api/leaderboard/global - Get global leaderboard
   */
  getGlobalLeaderboard = async (req: Request, res: Response): Promise<void> => {
    try {
      const page = req.query.page ? parseInt(req.query.page as string, 10) : undefined;
      const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : undefined;
      
      const leaderboard = await leaderboardService.getGlobalLeaderboard(page, limit);
      sendSuccess(res, leaderboard, 'Global leaderboard fetched successfully');
    } catch (error: any) {
      logger.error('Get global leaderboard error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * GET /api/leaderboard/weekly - Get weekly leaderboard
   */
  getWeeklyLeaderboard = async (req: Request, res: Response): Promise<void> => {
    try {
      const weekStartDate = req.query.weekStartDate
        ? new Date(req.query.weekStartDate as string)
        : undefined;
      
      const leaderboard = await leaderboardService.getWeeklyLeaderboard(weekStartDate);
      sendSuccess(res, leaderboard, 'Weekly leaderboard fetched successfully');
    } catch (error: any) {
      logger.error('Get weekly leaderboard error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * GET /api/leaderboard/monthly - Get monthly leaderboard
   */
  getMonthlyLeaderboard = async (req: Request, res: Response): Promise<void> => {
    try {
      const month = req.query.month ? parseInt(req.query.month as string, 10) : undefined;
      const year = req.query.year ? parseInt(req.query.year as string, 10) : undefined;
      
      const leaderboard = await leaderboardService.getMonthlyLeaderboard(month, year);
      sendSuccess(res, leaderboard, 'Monthly leaderboard fetched successfully');
    } catch (error: any) {
      logger.error('Get monthly leaderboard error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * GET /api/leaderboard/topic/:categoryId - Get topic-wise leaderboard
   */
  getTopicWiseLeaderboard = async (req: Request, res: Response): Promise<void> => {
    try {
      const { categoryId } = req.params;
      const leaderboard = await leaderboardService.getTopicWiseLeaderboard(categoryId);
      sendSuccess(res, leaderboard, 'Topic-wise leaderboard fetched successfully');
    } catch (error: any) {
      logger.error('Get topic-wise leaderboard error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * GET /api/leaderboard/language/:language - Get language-wise leaderboard
   */
  getLanguageWiseLeaderboard = async (req: Request, res: Response): Promise<void> => {
    try {
      const { language } = req.params;
      const leaderboard = await leaderboardService.getLanguageWiseLeaderboard(language);
      sendSuccess(res, leaderboard, 'Language-wise leaderboard fetched successfully');
    } catch (error: any) {
      logger.error('Get language-wise leaderboard error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * GET /api/leaderboard/country/:country - Get country leaderboard
   */
  getCountryLeaderboard = async (req: Request, res: Response): Promise<void> => {
    try {
      const { country } = req.params;
      const leaderboard = await leaderboardService.getCountryLeaderboard(country);
      sendSuccess(res, leaderboard, 'Country leaderboard fetched successfully');
    } catch (error: any) {
      logger.error('Get country leaderboard error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * GET /api/leaderboard/user/:userId/rank - Get user rank in leaderboard
   */
  getUserRank = async (req: Request, res: Response): Promise<void> => {
    try {
      const { userId } = req.params;
      const leaderboardType = req.query.type as string || 'global';
      
      if (!['global', 'weekly', 'monthly'].includes(leaderboardType)) {
        sendError(res, 'Invalid leaderboard type', HttpStatus.BAD_REQUEST);
        return;
      }
      
      const rank = await leaderboardService.getUserRank(userId, leaderboardType);
      sendSuccess(res, { rank, leaderboardType }, 'User rank fetched successfully');
    } catch (error: any) {
      logger.error('Get user rank error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };
}

export const ratingController = new RatingController();



