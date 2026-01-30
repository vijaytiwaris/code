/**
 * Learning Path Controller - Request/Response Handler
 * 
 * Handles HTTP requests for learning path-related endpoints
 */

import { Request, Response } from 'express';
import { learningPathService } from '@/services/learningPathService';
import { learningPathProblemRepository } from '@/repositories/learningPathProblemRepository';
import { sendSuccess, sendError } from '@/utils/response';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';
import { RequestWithUser } from '@/types/common';

class LearningPathController {
  /**
   * GET /api/learning-paths - Get all learning paths
   */
  getAll = async (req: Request, res: Response): Promise<void> => {
    try {
      const paths = await learningPathService.getAllPaths();
      sendSuccess(res, paths, 'Learning paths fetched successfully');
    } catch (error: any) {
      logger.error('Get all learning paths error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * GET /api/learning-paths/:id - Get path by ID
   */
  getById = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const path = await learningPathService.getPathById(id);
      sendSuccess(res, path, 'Learning path fetched successfully');
    } catch (error: any) {
      logger.error('Get learning path by ID error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * GET /api/learning-paths/:id/problems - Get path problems
   */
  getProblems = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const problems = await learningPathProblemRepository.getByPathId(id);
      sendSuccess(res, problems, 'Path problems fetched successfully');
    } catch (error: any) {
      logger.error('Get path problems error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * POST /api/learning-paths - Create path (admin only)
   */
  create = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      // Check if user is admin (you may need to add this check based on your auth system)
      // For now, we'll allow any authenticated user to create paths
      // In production, add proper admin check

      const path = await learningPathService.createPath({
        ...req.body,
        createdBy: userId,
      });
      sendSuccess(res, path, 'Learning path created successfully', HttpStatus.CREATED);
    } catch (error: any) {
      logger.error('Create learning path error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * PUT /api/learning-paths/:id - Update path (admin only)
   */
  update = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      // Add admin check here if needed

      const updatedPath = await learningPathService.updatePath(id, req.body);
      sendSuccess(res, updatedPath, 'Learning path updated successfully');
    } catch (error: any) {
      logger.error('Update learning path error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * DELETE /api/learning-paths/:id - Delete path (admin only)
   */
  delete = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      // Add admin check here if needed

      await learningPathService.deletePath(id);
      sendSuccess(res, null, 'Learning path deleted successfully');
    } catch (error: any) {
      logger.error('Delete learning path error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * POST /api/learning-paths/:id/enroll - Enroll in path
   */
  enroll = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const userId = req.user?.id;
      
      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const progress = await learningPathService.enrollUserInPath(userId, id);
      sendSuccess(res, progress, 'Enrolled in learning path successfully', HttpStatus.CREATED);
    } catch (error: any) {
      logger.error('Enroll in path error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * GET /api/learning-paths/:id/progress - Get user progress
   */
  getProgress = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const userId = req.user?.id;
      
      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const progress = await learningPathService.getPathProgress(userId, id);
      sendSuccess(res, progress, 'Progress fetched successfully');
    } catch (error: any) {
      logger.error('Get progress error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * GET /api/learning-paths/:id/next-problem - Get next problem
   */
  getNextProblem = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const userId = req.user?.id;
      
      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const problem = await learningPathService.getNextProblem(userId, id);
      if (!problem) {
        sendSuccess(res, null, 'No next problem available (path completed or no problems)');
        return;
      }
      sendSuccess(res, problem, 'Next problem fetched successfully');
    } catch (error: any) {
      logger.error('Get next problem error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };
}

export const learningPathController = new LearningPathController();



