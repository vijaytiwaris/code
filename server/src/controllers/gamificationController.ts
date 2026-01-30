/**
 * Gamification Controller - Request/Response Handler
 * 
 * Handles HTTP requests for gamification-related endpoints
 */

import { Request, Response } from 'express';
import { gamificationService } from '@/services/gamificationService';
import { sendSuccess, sendError } from '@/utils/response';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';
import { RequestWithUser } from '@/types/common';

class GamificationController {
  /**
   * GET /api/gamification - Get user gamification data
   */
  getGamification = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const gamification = await gamificationService.getGamificationData(userId);
      sendSuccess(res, gamification, 'Gamification data fetched successfully');
    } catch (error: any) {
      logger.error('Get gamification error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * GET /api/gamification/badges - Get user badges
   */
  getBadges = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const badges = await gamificationService.getUserBadges(userId);
      sendSuccess(res, badges, 'Badges fetched successfully');
    } catch (error: any) {
      logger.error('Get badges error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * GET /api/gamification/goals - Get user learning goals
   */
  getGoals = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const goals = await gamificationService.getUserLearningGoals(userId);
      sendSuccess(res, goals, 'Learning goals fetched successfully');
    } catch (error: any) {
      logger.error('Get learning goals error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * POST /api/gamification/goals - Create learning goal
   */
  createGoal = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const {
        goalTitle,
        goalDescription,
        goalType,
        targetValue,
        unit,
        startDate,
        endDate,
      } = req.body;

      if (!goalTitle || !goalType || !targetValue || !unit) {
        sendError(res, 'Missing required fields: goalTitle, goalType, targetValue, unit', HttpStatus.BAD_REQUEST);
        return;
      }

      const goal = await gamificationService.createLearningGoal(userId, {
        goalTitle,
        goalDescription: goalDescription || null,
        goalType,
        targetValue: parseInt(targetValue, 10),
        unit,
        startDate: startDate ? new Date(startDate) : undefined,
        endDate: endDate ? new Date(endDate) : null,
      });

      sendSuccess(res, goal, 'Learning goal created successfully');
    } catch (error: any) {
      logger.error('Create learning goal error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * PUT /api/gamification/goals/:id - Update learning goal
   */
  updateGoal = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const { id } = req.params;
      const {
        goalTitle,
        goalDescription,
        goalType,
        targetValue,
        currentValue,
        unit,
        endDate,
        status,
      } = req.body;

      // Verify ownership
      const goals = await gamificationService.getUserLearningGoals(userId);
      const goal = goals.find((g) => g.id === id);
      if (!goal) {
        sendError(res, 'Learning goal not found or unauthorized', HttpStatus.NOT_FOUND);
        return;
      }

      const updatedGoal = await gamificationService.updateLearningGoal(id, {
        goalTitle,
        goalDescription: goalDescription !== undefined ? goalDescription : undefined,
        goalType,
        targetValue: targetValue ? parseInt(targetValue, 10) : undefined,
        currentValue: currentValue !== undefined ? parseInt(currentValue, 10) : undefined,
        unit,
        endDate: endDate ? new Date(endDate) : undefined,
        status,
      });

      sendSuccess(res, updatedGoal, 'Learning goal updated successfully');
    } catch (error: any) {
      logger.error('Update learning goal error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * DELETE /api/gamification/goals/:id - Delete learning goal
   */
  deleteGoal = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const { id } = req.params;

      // Verify ownership
      const goals = await gamificationService.getUserLearningGoals(userId);
      const goal = goals.find((g) => g.id === id);
      if (!goal) {
        sendError(res, 'Learning goal not found or unauthorized', HttpStatus.NOT_FOUND);
        return;
      }

      await gamificationService.deleteLearningGoal(id);
      sendSuccess(res, null, 'Learning goal deleted successfully');
    } catch (error: any) {
      logger.error('Delete learning goal error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };
}

export const gamificationController = new GamificationController();



