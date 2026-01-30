/**
 * Recommendation Controller - Request/Response Handler
 * 
 * Handles HTTP requests for recommendation endpoints
 */

import { Request, Response } from 'express';
import { recommendationService } from '@/services/recommendationService';
import { studyPlanService } from '@/services/studyPlanService';
import { sendSuccess, sendError } from '@/utils/response';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';
import { RequestWithUser } from '@/types/common';

class RecommendationController {
  /**
   * GET /api/recommendations/problems - Get recommended problems
   */
  getRecommendedProblems = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 10;
      const problems = await recommendationService.getRecommendedProblems(userId, limit);
      sendSuccess(res, problems, 'Recommended problems fetched successfully');
    } catch (error: any) {
      logger.error('Get recommended problems error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * GET /api/recommendations/next - Get next problem suggestion
   */
  getNextProblem = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const currentProblemId = req.query.currentProblemId as string | undefined;
      const problem = await recommendationService.getNextProblem(userId, currentProblemId);
      
      if (!problem) {
        sendSuccess(res, null, 'No recommendations available');
        return;
      }

      sendSuccess(res, problem, 'Next problem suggestion fetched successfully');
    } catch (error: any) {
      logger.error('Get next problem error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * GET /api/recommendations/similar/:problemId - Get similar problems
   */
  getSimilarProblems = async (req: Request, res: Response): Promise<void> => {
    try {
      const { problemId } = req.params;
      const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 5;
      
      const problems = await recommendationService.getSimilarProblems(problemId, limit);
      sendSuccess(res, problems, 'Similar problems fetched successfully');
    } catch (error: any) {
      logger.error('Get similar problems error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * GET /api/recommendations/study-plan - Generate study plan
   */
  generateStudyPlan = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const studyPlan = await recommendationService.generateStudyPlan(userId);
      sendSuccess(res, studyPlan, 'Study plan generated successfully');
    } catch (error: any) {
      logger.error('Generate study plan error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * GET /api/recommendations/daily-plan - Get daily practice plan
   */
  getDailyPlan = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const dailyPlan = await studyPlanService.generateDailyPlan(userId);
      sendSuccess(res, dailyPlan, 'Daily plan fetched successfully');
    } catch (error: any) {
      logger.error('Get daily plan error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };
}

export const recommendationController = new RecommendationController();

