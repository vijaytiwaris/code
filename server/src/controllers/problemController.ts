/**
 * Problem Controller - Request/Response Handler
 * 
 * Handles HTTP requests for problem-related endpoints
 */

import { Request, Response } from 'express';
import { problemService } from '@/services/problemService';
import { sendSuccess, sendError } from '@/utils/response';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';
import { RequestWithUser } from '@/types/common';

class ProblemController {
  /**
   * GET /api/problems - Get all problems with filters
   */
  getAll = async (req: Request, res: Response): Promise<void> => {
    try {
      const filters = {
        difficulty: req.query.difficulty as 'Easy' | 'Medium' | 'Hard' | 'Expert' | undefined,
        categoryId: req.query.categoryId as string | undefined,
        tags: req.query.tags ? (req.query.tags as string).split(',') : undefined,
        companyId: req.query.companyId as string | undefined,
        search: req.query.search as string | undefined,
        isPremium: req.query.isPremium === 'true' ? true : req.query.isPremium === 'false' ? false : undefined,
        status: req.query.status as 'draft' | 'published' | 'archived' | 'needs_review' | undefined,
        page: req.query.page ? parseInt(req.query.page as string, 10) : undefined,
        limit: req.query.limit ? parseInt(req.query.limit as string, 10) : undefined,
      };

      const problems = await problemService.getAllProblems(filters);
      sendSuccess(res, problems, 'Problems fetched successfully');
    } catch (error: any) {
      logger.error('Get all problems error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * GET /api/problems/:id - Get problem by ID
   */
  getById = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const userId = req.user?.id;
      const problem = await problemService.getProblemById(id, userId);
      sendSuccess(res, problem, 'Problem fetched successfully');
    } catch (error: any) {
      logger.error('Get problem by ID error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * GET /api/problems/slug/:slug - Get problem by slug
   */
  getBySlug = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const { slug } = req.params;
      const userId = req.user?.id;
      const problem = await problemService.getProblemBySlug(slug, userId);
      sendSuccess(res, problem, 'Problem fetched successfully');
    } catch (error: any) {
      logger.error('Get problem by slug error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * POST /api/problems - Create problem (admin only)
   */
  create = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const problem = await problemService.createProblem(req.body);
      sendSuccess(res, problem, 'Problem created successfully', HttpStatus.CREATED);
    } catch (error: any) {
      logger.error('Create problem error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * POST /api/problems/batch - Create multiple problems in batch (admin only)
   */
  createBatch = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const { problems } = req.body;
      if (!Array.isArray(problems) || problems.length === 0) {
        sendError(res, 'Problems array is required and must not be empty', HttpStatus.BAD_REQUEST);
        return;
      }

      if (problems.length > 100) {
        sendError(res, 'Maximum 100 problems can be created in one batch', HttpStatus.BAD_REQUEST);
        return;
      }

      const result = await problemService.createProblemsBatch(problems);
      sendSuccess(
        res,
        {
          created: result.created,
          failed: result.failed,
          summary: {
            total: problems.length,
            success: result.created.length,
            failed: result.failed.length,
          },
        },
        `Batch creation completed: ${result.created.length} created, ${result.failed.length} failed`,
        HttpStatus.CREATED
      );
    } catch (error: any) {
      logger.error('Batch create problems error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * PUT /api/problems/:id - Update problem (admin only)
   */
  update = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const problem = await problemService.updateProblem(id, req.body);
      sendSuccess(res, problem, 'Problem updated successfully');
    } catch (error: any) {
      logger.error('Update problem error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * DELETE /api/problems/:id - Soft delete problem (admin only)
   */
  delete = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      await problemService.deleteProblem(id);
      sendSuccess(res, null, 'Problem deleted successfully');
    } catch (error: any) {
      logger.error('Delete problem error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * GET /api/problems/:id/test-cases - Get test cases (admin only for hidden cases)
   */
  getTestCases = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const includeHidden = req.user?.role === 'admin';
      const testCases = await problemService.getTestCases(id, includeHidden);
      sendSuccess(res, testCases, 'Test cases fetched successfully');
    } catch (error: any) {
      logger.error('Get test cases error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * GET /api/problems/:id/hints - Get hints
   */
  getHints = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const hints = await problemService.getHints(id);
      sendSuccess(res, hints, 'Hints fetched successfully');
    } catch (error: any) {
      logger.error('Get hints error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * GET /api/problems/:id/related - Get related problems
   */
  getRelated = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const problems = await problemService.getRelatedProblems(id);
      sendSuccess(res, problems, 'Related problems fetched successfully');
    } catch (error: any) {
      logger.error('Get related problems error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * GET /api/problems/categories - Get all problem categories
   */
  getCategories = async (req: Request, res: Response): Promise<void> => {
    try {
      const categories = await problemService.getAllCategories();
      sendSuccess(res, categories, 'Categories fetched successfully');
    } catch (error: any) {
      logger.error('Get categories error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * POST /api/problems/categories - Create category (admin only)
   */
  createCategory = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const category = await problemService.createCategory(req.body);
      sendSuccess(res, category, 'Category created successfully', HttpStatus.CREATED);
    } catch (error: any) {
      logger.error('Create category error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * PUT /api/problems/categories/:id - Update category (admin only)
   */
  updateCategory = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const category = await problemService.updateCategory(id, req.body);
      sendSuccess(res, category, 'Category updated successfully');
    } catch (error: any) {
      logger.error('Update category error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * DELETE /api/problems/categories/:id - Delete category (admin only)
   */
  deleteCategory = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      await problemService.deleteCategory(id);
      sendSuccess(res, null, 'Category deleted successfully');
    } catch (error: any) {
      logger.error('Delete category error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };
}

export const problemController = new ProblemController();

