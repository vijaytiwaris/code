/**
 * Topic Practice Controller - Request/Response Handler
 * 
 * Handles HTTP requests for topic-wise practice endpoints
 */

import { Request, Response } from 'express';
import { topicPracticeService } from '@/services/topicPracticeService';
import { sendSuccess, sendError } from '@/utils/response';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';
import { RequestWithUser } from '@/types/common';

class TopicPracticeController {
  /**
   * GET /api/topics - Get all topics
   */
  getTopics = async (req: Request, res: Response): Promise<void> => {
    try {
      const topics = await topicPracticeService.getTopics();
      sendSuccess(res, topics, 'Topics fetched successfully');
    } catch (error: any) {
      logger.error('Get topics error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * GET /api/topics/:categoryId/problems - Get topic problems
   */
  getTopicProblems = async (req: Request, res: Response): Promise<void> => {
    try {
      const { categoryId } = req.params;
      const filters = {
        difficulty: req.query.difficulty as 'Easy' | 'Medium' | 'Hard' | 'Expert' | undefined,
        tags: req.query.tags ? (req.query.tags as string).split(',') : undefined,
        search: req.query.search as string | undefined,
        isPremium: req.query.isPremium === 'true' ? true : req.query.isPremium === 'false' ? false : undefined,
        status: req.query.status as 'draft' | 'published' | 'archived' | undefined,
        page: req.query.page ? parseInt(req.query.page as string, 10) : undefined,
        limit: req.query.limit ? parseInt(req.query.limit as string, 10) : undefined,
      };

      const problems = await topicPracticeService.getTopicProblems(categoryId, filters);
      sendSuccess(res, problems, 'Topic problems fetched successfully');
    } catch (error: any) {
      logger.error('Get topic problems error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * GET /api/topics/:categoryId/stats - Get user topic stats
   */
  getTopicStats = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const { categoryId } = req.params;
      const userId = req.user?.id;

      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const stats = await topicPracticeService.getTopicStats(userId, categoryId);
      sendSuccess(res, stats, 'Topic stats fetched successfully');
    } catch (error: any) {
      logger.error('Get topic stats error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * GET /api/topics/:categoryId/progress - Get topic progress
   */
  getTopicProgress = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const { categoryId } = req.params;
      const userId = req.user?.id;

      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const progress = await topicPracticeService.getTopicProgress(userId, categoryId);
      sendSuccess(res, progress, 'Topic progress fetched successfully');
    } catch (error: any) {
      logger.error('Get topic progress error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };
}

export const topicPracticeController = new TopicPracticeController();



