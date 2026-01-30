/**
 * Search Controller - Request/Response Handler
 * 
 * Handles HTTP requests for search and discovery endpoints
 */

import { Request, Response } from 'express';
import { searchService } from '@/services/searchService';
import { discoveryService } from '@/services/discoveryService';
import { sendSuccess, sendError } from '@/utils/response';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';
import { RequestWithUser } from '@/types/common';

class SearchController {
  /**
   * GET /api/search/problems - Search problems
   */
  searchProblems = async (req: Request, res: Response): Promise<void> => {
    try {
      const query = req.query.q as string || '';
      const filters = {
        difficulty: req.query.difficulty as 'Easy' | 'Medium' | 'Hard' | 'Expert' | undefined,
        categoryId: req.query.categoryId as string | undefined,
        tags: req.query.tags ? (req.query.tags as string).split(',') : undefined,
        companyId: req.query.companyId as string | undefined,
        isPremium: req.query.isPremium === 'true' ? true : req.query.isPremium === 'false' ? false : undefined,
        minAcceptanceRate: req.query.minAcceptanceRate ? parseFloat(req.query.minAcceptanceRate as string) : undefined,
        maxAcceptanceRate: req.query.maxAcceptanceRate ? parseFloat(req.query.maxAcceptanceRate as string) : undefined,
        sortBy: req.query.sortBy as 'relevance' | 'acceptance_rate' | 'difficulty' | 'recent' | 'popular' | undefined,
        limit: req.query.limit ? parseInt(req.query.limit as string, 10) : undefined,
        offset: req.query.offset ? parseInt(req.query.offset as string, 10) : undefined,
      };

      const result = await searchService.searchProblems(query, filters);
      sendSuccess(res, result, 'Problems searched successfully');
    } catch (error: any) {
      logger.error('Search problems error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * GET /api/search/users - Search users
   */
  searchUsers = async (req: Request, res: Response): Promise<void> => {
    try {
      const query = req.query.q as string || '';
      const users = await discoveryService.discoverUsers(query);
      sendSuccess(res, users, 'Users searched successfully');
    } catch (error: any) {
      logger.error('Search users error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * GET /api/discovery/trending - Get trending problems
   */
  getTrendingProblems = async (req: Request, res: Response): Promise<void> => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 10;
      const problems = await searchService.getTrendingProblems(limit);
      sendSuccess(res, problems, 'Trending problems fetched successfully');
    } catch (error: any) {
      logger.error('Get trending problems error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * GET /api/discovery/most-solved - Get most solved problems
   */
  getMostSolvedProblems = async (req: Request, res: Response): Promise<void> => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 10;
      const problems = await searchService.getMostSolvedProblems(limit);
      sendSuccess(res, problems, 'Most solved problems fetched successfully');
    } catch (error: any) {
      logger.error('Get most solved problems error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * GET /api/discovery/recent - Get recently added problems
   */
  getRecentlyAddedProblems = async (req: Request, res: Response): Promise<void> => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 10;
      const problems = await searchService.getRecentlyAddedProblems(limit);
      sendSuccess(res, problems, 'Recently added problems fetched successfully');
    } catch (error: any) {
      logger.error('Get recently added problems error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * GET /api/discovery/editors-picks - Get editor's picks
   */
  getEditorsPicks = async (req: Request, res: Response): Promise<void> => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 10;
      const problems = await searchService.getEditorsPicks(limit);
      sendSuccess(res, problems, 'Editor\'s picks fetched successfully');
    } catch (error: any) {
      logger.error('Get editor\'s picks error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * GET /api/discovery/similar/:problemId - Get similar problems
   */
  getSimilarProblems = async (req: Request, res: Response): Promise<void> => {
    try {
      const { problemId } = req.params;
      const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 10;

      if (!problemId) {
        sendError(res, 'Problem ID is required', HttpStatus.BAD_REQUEST);
        return;
      }

      const problems = await searchService.getSimilarProblems(problemId, limit);
      sendSuccess(res, problems, 'Similar problems fetched successfully');
    } catch (error: any) {
      logger.error('Get similar problems error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * GET /api/discovery/recommended - Get recommended problems for user
   */
  getRecommendedProblems = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 10;
      const problems = await searchService.getRecommendedForUser(userId, limit);
      sendSuccess(res, problems, 'Recommended problems fetched successfully');
    } catch (error: any) {
      logger.error('Get recommended problems error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * GET /api/discovery/top-performers - Get top performers
   */
  getTopPerformers = async (req: Request, res: Response): Promise<void> => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 10;
      const users = await discoveryService.getTopPerformers(limit);
      sendSuccess(res, users, 'Top performers fetched successfully');
    } catch (error: any) {
      logger.error('Get top performers error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * GET /api/discovery/most-active - Get most active users
   */
  getMostActiveUsers = async (req: Request, res: Response): Promise<void> => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 10;
      const users = await discoveryService.getMostActiveUsers(limit);
      sendSuccess(res, users, 'Most active users fetched successfully');
    } catch (error: any) {
      logger.error('Get most active users error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * GET /api/discovery/contributors - Get contributors
   */
  getContributors = async (req: Request, res: Response): Promise<void> => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 10;
      const users = await discoveryService.getContributors(limit);
      sendSuccess(res, users, 'Contributors fetched successfully');
    } catch (error: any) {
      logger.error('Get contributors error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * GET /api/discovery/follow-suggestions - Get follow suggestions
   */
  getFollowSuggestions = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const users = await discoveryService.getFollowSuggestions(userId);
      sendSuccess(res, users, 'Follow suggestions fetched successfully');
    } catch (error: any) {
      logger.error('Get follow suggestions error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };
}

export const searchController = new SearchController();



