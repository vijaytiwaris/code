/**
 * Mock Interview Controller - Request/Response Handler
 * 
 * Handles HTTP requests for mock interview-related endpoints
 */

import { Request, Response } from 'express';
import { mockInterviewService } from '@/services/mockInterviewService';
import { mockInterviewProblemRepository } from '@/repositories/mockInterviewProblemRepository';
import { sendSuccess, sendError } from '@/utils/response';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';
import { RequestWithUser } from '@/types/common';

class MockInterviewController {
  /**
   * GET /api/interviews - Get all interviews (with filters)
   */
  getAll = async (req: Request, res: Response): Promise<void> => {
    try {
      const filters = {
        interviewType: req.query.interviewType as any,
        difficultyLevel: req.query.difficultyLevel as any,
        interviewMode: req.query.interviewMode as any,
        isPremium: req.query.isPremium === 'true' ? true : req.query.isPremium === 'false' ? false : undefined,
        companyId: req.query.companyId as string | undefined,
      };

      const interviews = await mockInterviewService.getAllInterviews(filters);
      sendSuccess(res, interviews, 'Interviews fetched successfully');
    } catch (error: any) {
      logger.error('Get all interviews error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * GET /api/interviews/:id - Get interview by ID
   */
  getById = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const interview = await mockInterviewService.getInterviewById(id);
      
      // Get problems for the interview
      const problems = await mockInterviewProblemRepository.getByInterviewId(id);
      
      sendSuccess(res, { ...interview, problems }, 'Interview fetched successfully');
    } catch (error: any) {
      logger.error('Get interview by ID error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * POST /api/interviews/:id/start - Start interview
   */
  startInterview = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const { id } = req.params;
      const userInterview = await mockInterviewService.startInterview(userId, id);
      sendSuccess(res, userInterview, 'Interview started successfully');
    } catch (error: any) {
      logger.error('Start interview error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * POST /api/interviews/:id/submit - Submit solution
   */
  submitSolution = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const { id } = req.params; // This is userInterviewId
      const { problemId, code, language } = req.body;

      if (!problemId || !code || !language) {
        sendError(res, 'Missing required fields: problemId, code, language', HttpStatus.BAD_REQUEST);
        return;
      }

      const submission = await mockInterviewService.submitSolution(id, problemId, code, language);
      sendSuccess(res, submission, 'Solution submitted successfully');
    } catch (error: any) {
      logger.error('Submit solution error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * POST /api/interviews/:id/complete - Complete interview
   */
  completeInterview = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const { id } = req.params; // This is userInterviewId
      const feedback = await mockInterviewService.completeInterview(id);
      sendSuccess(res, feedback, 'Interview completed successfully');
    } catch (error: any) {
      logger.error('Complete interview error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * GET /api/interviews/session/:id - Get user interview session
   */
  getSession = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const { id } = req.params; // This is userInterviewId
      const { userMockInterviewRepository } = await import('@/repositories/userMockInterviewRepository');
      const { mockInterviewRepository } = await import('@/repositories/mockInterviewRepository');
      const { mockInterviewProblemRepository } = await import('@/repositories/mockInterviewProblemRepository');
      
      const userInterview = await userMockInterviewRepository.getById(id);
      if (!userInterview) {
        sendError(res, 'Interview session not found', HttpStatus.NOT_FOUND);
        return;
      }

      // Verify ownership
      if (userInterview.userId !== userId) {
        sendError(res, 'Unauthorized', HttpStatus.FORBIDDEN);
        return;
      }

      // Get interview details and problems
      const interview = await mockInterviewRepository.getById(userInterview.interviewId);
      if (!interview) {
        sendError(res, 'Interview not found', HttpStatus.NOT_FOUND);
        return;
      }

      const problems = await mockInterviewProblemRepository.getByInterviewId(userInterview.interviewId);

      sendSuccess(res, { userInterview, interview, problems }, 'Session fetched successfully');
    } catch (error: any) {
      logger.error('Get session error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * GET /api/interviews/:id/feedback - Get interview feedback
   */
  getFeedback = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const { id } = req.params; // This is userInterviewId
      const { userMockInterviewRepository } = await import('@/repositories/userMockInterviewRepository');
      
      const userInterview = await userMockInterviewRepository.getById(id);
      if (!userInterview) {
        sendError(res, 'Interview session not found', HttpStatus.NOT_FOUND);
        return;
      }

      // Verify ownership
      if (userInterview.userId !== userId) {
        sendError(res, 'Unauthorized', HttpStatus.FORBIDDEN);
        return;
      }

      const feedback = await mockInterviewService.generateFeedback(id);
      sendSuccess(res, feedback, 'Feedback fetched successfully');
    } catch (error: any) {
      logger.error('Get feedback error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };
}

export const mockInterviewController = new MockInterviewController();

