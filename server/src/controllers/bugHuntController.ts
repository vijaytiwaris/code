/**
 * Bug Hunt Controller
 * 
 * HTTP request handlers for F4 Bug Hunt Challenges and Attempts
 */

import { Response } from 'express';
import { RequestWithUser, HttpStatus } from '@/types/common';
import { bugHuntService } from '@/services/bugHuntService';
import { sendSuccess, sendError } from '@/utils/response';
import { BUG_CATEGORIES } from '@/data/bugHuntSpecs';
import logger from '@/utils/logger';

class BugHuntController {
  /**
   * GET /api/bug-hunt/skills - the signed-in student's skill profile
   */
  getSkills = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        sendError(res, 'User authentication required', HttpStatus.UNAUTHORIZED);
        return;
      }
      sendSuccess(res, await bugHuntService.getSkillProfile(userId), 'Skill profile fetched successfully');
    } catch (err: any) {
      logger.error('Get skill profile error:', err);
      sendError(res, err.message, err.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * GET /api/bug-hunt/categories
   */
  getCategories = async (_req: RequestWithUser, res: Response): Promise<void> => {
    sendSuccess(
      res,
      Object.entries(BUG_CATEGORIES).map(([value, label]) => ({ value, label })),
      'Bug Hunt categories fetched successfully'
    );
  };

  /**
   * GET /api/bug-hunt/challenges
   */
  getChallenges = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const challenges = await bugHuntService.getChallenges();
      sendSuccess(res, challenges, 'Bug Hunt challenges fetched successfully');
    } catch (err: any) {
      logger.error('Get challenges error:', err);
      sendError(res, err.message, err.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * GET /api/bug-hunt/challenges/:id
   */
  getChallengeById = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const challenge = await bugHuntService.getChallengeById(id);
      sendSuccess(res, challenge, 'Bug Hunt challenge fetched successfully');
    } catch (err: any) {
      logger.error('Get challenge by ID error:', err);
      sendError(res, err.message, err.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * POST /api/bug-hunt/challenges/:id/attempts
   */
  submitAttempt = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        sendError(res, 'User authentication required to submit Bug Hunt attempts', HttpStatus.UNAUTHORIZED);
        return;
      }

      const { id } = req.params;
      const { adversarialInput, fixedCode, selectedCategory, explanation, selectedLines, contestId, process: processInfo } =
        req.body;

      const isReview = Array.isArray(selectedLines);
      if (!selectedCategory || (!isReview && (!adversarialInput || !fixedCode))) {
        sendError(
          res,
          'Missing required fields: selectedCategory and either selectedLines (review) or adversarialInput + fixedCode',
          HttpStatus.BAD_REQUEST
        );
        return;
      }

      const result = await bugHuntService.submitAttempt({
        challengeId: id,
        adversarialInput: adversarialInput || '',
        fixedCode: fixedCode || '',
        selectedLines: isReview ? selectedLines : undefined,
        contestId: typeof contestId === 'string' && contestId ? contestId : undefined,
        process: processInfo && typeof processInfo === 'object' ? processInfo : undefined,
        selectedCategory,
        explanation: explanation || '',
        userId,
      });

      sendSuccess(res, result, 'Bug Hunt attempt submitted successfully');
    } catch (err: any) {
      logger.error('Submit Bug Hunt attempt error:', err);
      sendError(res, err.message, err.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * GET /api/bug-hunt/attempts
   */
  getUserAttempts = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        sendError(res, 'User authentication required', HttpStatus.UNAUTHORIZED);
        return;
      }

      const challengeId = req.query.challengeId as string | undefined;
      const attempts = await bugHuntService.getUserAttempts(userId, challengeId);
      sendSuccess(res, attempts, 'User Bug Hunt attempts fetched successfully');
    } catch (err: any) {
      logger.error('Get user attempts error:', err);
      sendError(res, err.message, err.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };
}

export const bugHuntController = new BugHuntController();
export default bugHuntController;
