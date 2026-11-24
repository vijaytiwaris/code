/**
 * AI Code Review Controller - Request/Response Handler
 * 
 * Handles HTTP requests for AI code review endpoints
 */

import { Request, Response } from 'express';
import { aiCodeReviewService } from '@/services/aiCodeReviewService';
import { sendSuccess, sendError } from '@/utils/response';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';
import { RequestWithUser } from '@/types/common';

class AICodeReviewController {
  /**
   * POST /api/ai/review-code - Review submitted code
   */
  reviewCode = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const { code, language, problemId, submissionId } = req.body;

      if (!code || !language || !problemId) {
        sendError(res, 'Missing required fields: code, language, problemId', HttpStatus.BAD_REQUEST);
        return;
      }

      const review = await aiCodeReviewService.reviewCode(code, language, problemId, submissionId, userId);
      sendSuccess(res, review, 'Code review generated successfully');
    } catch (error: any) {
      logger.error('Review code error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * POST /api/ai/generate-hints - Generate hints for problem
   */
  generateHints = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const { problemId, userCode, attemptCount, level } = req.body;

      if (!problemId) {
        sendError(res, 'Missing required field: problemId', HttpStatus.BAD_REQUEST);
        return;
      }

      const hints = await aiCodeReviewService.generateHints(
        problemId,
        userCode || '',
        attemptCount || 1,
        userId,
        level ? Number(level) : undefined
      );
      sendSuccess(res, hints, 'Hints generated successfully');
    } catch (error: any) {
      logger.error('Generate hints error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * POST /api/ai/explain-code - Explain code
   */
  explainCode = async (req: Request, res: Response): Promise<void> => {
    try {
      const { code, language } = req.body;

      if (!code || !language) {
        sendError(res, 'Missing required fields: code, language', HttpStatus.BAD_REQUEST);
        return;
      }

      const explanation = await aiCodeReviewService.explainCode(code, language);
      sendSuccess(res, explanation, 'Code explanation generated successfully');
    } catch (error: any) {
      logger.error('Explain code error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * POST /api/ai/analyze-complexity - Analyze time/space complexity
   */
  analyzeComplexity = async (req: Request, res: Response): Promise<void> => {
    try {
      const { code, language } = req.body;

      if (!code || !language) {
        sendError(res, 'Missing required fields: code, language', HttpStatus.BAD_REQUEST);
        return;
      }

      const analysis = await aiCodeReviewService.analyzeComplexity(code, language);
      sendSuccess(res, analysis, 'Complexity analysis generated successfully');
    } catch (error: any) {
      logger.error('Analyze complexity error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * POST /api/ai/ask-mentor - Socratic AI Mentor & Code Tutor
   */
  askMentor = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const {
        prompt,
        userCode,
        language,
        problemId,
        problemTitle,
        problemStatement,
        mode,
        attemptCount,
      } = req.body;

      const response = await aiCodeReviewService.askMentor({
        prompt,
        userCode,
        language,
        problemId,
        problemTitle,
        problemStatement,
        mode,
        attemptCount: attemptCount || 1,
        userId: req.user?.id,
      });

      sendSuccess(res, response, 'AI Mentor response generated successfully');
    } catch (error: any) {
      logger.error('Ask mentor error:', error);
      sendError(res, error.message || 'Failed to communicate with AI Mentor', error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * POST /api/ai/explain-approach - F2 Explain Mode
   */
  explainApproach = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const { problemId, approachText, dataStructure, estimatedTime, estimatedSpace } = req.body;
      if (!problemId || !approachText) {
        sendError(res, 'Missing required fields: problemId, approachText', HttpStatus.BAD_REQUEST);
        return;
      }

      const response = await aiCodeReviewService.explainApproach({
        problemId,
        approachText,
        dataStructure,
        estimatedTime,
        estimatedSpace,
        userId: req.user?.id,
      });

      sendSuccess(res, response, 'Approach evaluated successfully');
    } catch (error: any) {
      logger.error('Explain approach error:', error);
      sendError(res, error.message || 'Failed to evaluate approach', error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * POST /api/ai/measure-complexity - F6 Complexity Measurement
   */
  measureComplexity = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const { problemId, code, language, statedClass, submissionId } = req.body;
      if (!code || !language) {
        sendError(res, 'Missing required fields: code, language', HttpStatus.BAD_REQUEST);
        return;
      }

      const response = await aiCodeReviewService.measureComplexity({
        problemId,
        code,
        language,
        statedClass,
        submissionId,
        userId: req.user?.id,
      });

      sendSuccess(res, response, 'Complexity measurement completed');
    } catch (error: any) {
      logger.error('Measure complexity error:', error);
      sendError(res, error.message || 'Failed to measure complexity', error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * POST /api/problems/:id/adversarial-tests - F5 Adversarial Tests
   */
  submitAdversarialTest = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const problemId = req.params.id || req.body.problemId;
      const { testInput } = req.body;

      if (!problemId || !testInput) {
        sendError(res, 'Missing required fields: problemId, testInput', HttpStatus.BAD_REQUEST);
        return;
      }

      const response = await aiCodeReviewService.submitAdversarialTest({
        userId: req.user?.id,
        problemId,
        testInput,
      });

      sendSuccess(res, response, 'Adversarial test evaluated successfully');
    } catch (error: any) {
      logger.error('Adversarial test error:', error);
      sendError(res, error.message || 'Failed to submit adversarial test', error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * POST /api/interviews/simulate/:problemId - F7 Interview Simulation
   */
  simulateInterview = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const problemId = req.params.problemId || req.body.problemId;
      const { style, approach, code } = req.body;

      if (!problemId) {
        sendError(res, 'Missing required field: problemId', HttpStatus.BAD_REQUEST);
        return;
      }

      const response = await aiCodeReviewService.simulateInterview({
        userId: req.user?.id,
        problemId,
        style: style || 'friendly',
        approach,
        code,
      });

      sendSuccess(res, response, 'Interview simulation feedback generated');
    } catch (error: any) {
      logger.error('Interview simulation error:', error);
      sendError(res, error.message || 'Failed to simulate interview', error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * GET /api/users/me/practice-analytics - F9 Process Analytics
   */
  getPracticeAnalytics = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const analytics = await aiCodeReviewService.getPracticeAnalytics(userId);
      sendSuccess(res, analytics, 'Practice analytics fetched successfully');
    } catch (error: any) {
      logger.error('Practice analytics error:', error);
      sendError(res, error.message || 'Failed to fetch analytics', error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };
}

export const aiCodeReviewController = new AICodeReviewController();



