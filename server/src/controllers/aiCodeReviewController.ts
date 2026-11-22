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

      const review = await aiCodeReviewService.reviewCode(code, language, problemId, submissionId);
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

      const { problemId, userCode, attemptCount } = req.body;

      if (!problemId || !userCode) {
        sendError(res, 'Missing required fields: problemId, userCode', HttpStatus.BAD_REQUEST);
        return;
      }

      const hints = await aiCodeReviewService.generateHints(
        problemId,
        userCode,
        attemptCount || 1,
        userId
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
}

export const aiCodeReviewController = new AICodeReviewController();



