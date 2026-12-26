/**
 * Submission Controller - Request/Response Handler
 * 
 * Handles HTTP requests for submission-related endpoints
 */

import { Request, Response } from 'express';
import { submissionService } from '@/services/submissionService';
import { submissionTestResultRepository } from '@/repositories/submissionTestResultRepository';
import { codeExecutionService } from '@/services/codeExecutionService';
import { examService } from '@/services/examService';
import { sendSuccess, sendError } from '@/utils/response';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';
import { RequestWithUser } from '@/types/common';
import { SupportedLanguage } from '@/types/submissions';

// Source code is private: only its author (or an admin) may read a submission
const canRead = (req: RequestWithUser, ownerId: string): boolean =>
  req.user?.role === 'admin' || req.user?.id === ownerId;

class SubmissionController {
  /**
   * POST /api/submissions - Submit solution
   */
  submit = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const { problemId, code, language, contestId } = req.body;

      if (!problemId || !code || !language) {
        sendError(res, 'Missing required fields: problemId, code, language', HttpStatus.BAD_REQUEST);
        return;
      }

      // Exam submission: enforce invite / time window / problem membership BEFORE running any code
      const examContext = contestId ? await examService.assertCanSubmit(userId, contestId, problemId) : null;

      const submission = await submissionService.submitSolution(userId, problemId, code, language);

      if (examContext) {
        await examService.recordSubmission(examContext, submission, submission.submissionStatus === 'accepted');
      }
      sendSuccess(res, submission, 'Solution submitted successfully', HttpStatus.CREATED);
    } catch (error: any) {
      logger.error('Submit solution error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * GET /api/submissions - Get all submissions (with filters)
   */
  getAll = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const filters = {
        userId:
          req.user?.role === 'admin' && req.query.userId ? (req.query.userId as string) : req.user!.id,
        problemId: req.query.problemId as string | undefined,
        language: req.query.language as any,
        submissionStatus: req.query.submissionStatus as any,
        isBestSubmission: req.query.isBestSubmission === 'true' ? true : req.query.isBestSubmission === 'false' ? false : undefined,
        page: req.query.page ? parseInt(req.query.page as string, 10) : undefined,
        limit: req.query.limit ? parseInt(req.query.limit as string, 10) : undefined,
      };

      const submissions = await submissionService.getUserSubmissions(filters.userId, filters);
      sendSuccess(res, submissions, 'Submissions fetched successfully');
    } catch (error: any) {
      logger.error('Get all submissions error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * GET /api/submissions/:id - Get submission by ID
   */
  getById = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const submission = await submissionService.getSubmissionById(id);
      if (!canRead(req, submission.userId)) {
        sendError(res, 'Submission not found', HttpStatus.NOT_FOUND);
        return;
      }
      sendSuccess(res, submission, 'Submission fetched successfully');
    } catch (error: any) {
      logger.error('Get submission by ID error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * GET /api/submissions/user/:userId - Get user submissions
   */
  getByUserId = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const { userId } = req.params;
      if (!canRead(req, userId)) {
        sendError(res, 'You can only view your own submissions', HttpStatus.FORBIDDEN);
        return;
      }
      const filters = {
        page: req.query.page ? parseInt(req.query.page as string, 10) : undefined,
        limit: req.query.limit ? parseInt(req.query.limit as string, 10) : undefined,
      };

      const submissions = await submissionService.getUserSubmissions(userId, filters);
      sendSuccess(res, submissions, 'User submissions fetched successfully');
    } catch (error: any) {
      logger.error('Get user submissions error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * GET /api/submissions/problem/:problemId - Get problem submissions
   */
  getByProblemId = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const { problemId } = req.params;
      const submissions = (await submissionService.getProblemSubmissions(problemId)).filter(
        (submission) => canRead(req, submission.userId)
      );
      sendSuccess(res, submissions, 'Problem submissions fetched successfully');
    } catch (error: any) {
      logger.error('Get problem submissions error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * GET /api/submissions/:id/test-results - Get test case results
   */
  getTestResults = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const submission = await submissionService.getSubmissionById(id);
      if (!canRead(req, submission.userId)) {
        sendError(res, 'Submission not found', HttpStatus.NOT_FOUND);
        return;
      }
      const testResults = await submissionTestResultRepository.getBySubmissionId(id);
      sendSuccess(res, testResults, 'Test results fetched successfully');
    } catch (error: any) {
      logger.error('Get test results error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * POST /api/submissions/execute - Execute code with custom input
   */
  executeCode = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const { code, language, input, timeLimit, memoryLimit } = req.body;

      if (!code || !language) {
        sendError(res, 'Missing required fields: code, language', HttpStatus.BAD_REQUEST);
        return;
      }

      // Validate language
      const validLanguages: SupportedLanguage[] = ['Python', 'Java', 'C++', 'JavaScript', 'Go', 'Rust', 'C#'];
      if (!validLanguages.includes(language)) {
        sendError(res, 'Invalid language', HttpStatus.BAD_REQUEST);
        return;
      }

      // Execute code
      const result = await codeExecutionService.executeCode(
        code,
        language,
        input || '',
        {
          timeLimit: timeLimit || 5000, // 5 seconds default
          memoryLimit: memoryLimit || 128 * 1024, // 128 MB default
        }
      );

      sendSuccess(res, result, 'Code executed successfully');
    } catch (error: any) {
      logger.error('Execute code error:', error);
      sendError(res, error.message || 'Failed to execute code', error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };
}

export const submissionController = new SubmissionController();



