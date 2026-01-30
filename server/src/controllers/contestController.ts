/**
 * Contest Controller - Request/Response Handler
 * 
 * Handles HTTP requests for contest-related endpoints
 */

import { Request, Response } from 'express';
import { contestService } from '@/services/contestService';
import { contestAnnouncementRepository } from '@/repositories/contestAnnouncementRepository';
import { sendSuccess, sendError } from '@/utils/response';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';
import { RequestWithUser } from '@/types/common';

class ContestController {
  /**
   * GET /api/contests - Get all contests (with filters)
   */
  getAll = async (req: Request, res: Response): Promise<void> => {
    try {
      const filters = {
        status: req.query.status as any,
        type: req.query.type as any,
        accessType: req.query.accessType as any,
        isPublic: req.query.isPublic === 'true' ? true : req.query.isPublic === 'false' ? false : undefined,
        page: req.query.page ? parseInt(req.query.page as string, 10) : undefined,
        limit: req.query.limit ? parseInt(req.query.limit as string, 10) : undefined,
      };

      const contests = await contestService.getAllContests(filters);
      sendSuccess(res, contests, 'Contests fetched successfully');
    } catch (error: any) {
      logger.error('Get all contests error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * GET /api/contests/:id - Get contest by ID
   */
  getById = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const contest = await contestService.getContestById(id);
      sendSuccess(res, contest, 'Contest fetched successfully');
    } catch (error: any) {
      logger.error('Get contest by ID error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * GET /api/contests/:id/problems - Get contest problems
   */
  getProblems = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const problems = await contestService.getContestProblems(id);
      sendSuccess(res, problems, 'Contest problems fetched successfully');
    } catch (error: any) {
      logger.error('Get contest problems error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * GET /api/contests/:id/leaderboard - Get contest leaderboard
   */
  getLeaderboard = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const leaderboard = await contestService.calculateLeaderboard(id);
      sendSuccess(res, leaderboard, 'Leaderboard fetched successfully');
    } catch (error: any) {
      logger.error('Get leaderboard error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * GET /api/contests/:id/participants - Get participants
   */
  getParticipants = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const participants = await contestService.getContestParticipants(id);
      sendSuccess(res, participants, 'Participants fetched successfully');
    } catch (error: any) {
      logger.error('Get participants error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * POST /api/contests - Create contest (admin only)
   */
  create = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const contest = await contestService.createContest({
        ...req.body,
        createdBy: req.user?.id,
      });
      sendSuccess(res, contest, 'Contest created successfully', HttpStatus.CREATED);
    } catch (error: any) {
      logger.error('Create contest error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * PUT /api/contests/:id - Update contest (admin only)
   */
  update = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const contest = await contestService.updateContest(id, req.body);
      sendSuccess(res, contest, 'Contest updated successfully');
    } catch (error: any) {
      logger.error('Update contest error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * POST /api/contests/:id/register - Register for contest
   */
  register = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const userId = req.user?.id;

      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const participant = await contestService.registerForContest(id, userId);
      sendSuccess(res, participant, 'Registered for contest successfully', HttpStatus.CREATED);
    } catch (error: any) {
      logger.error('Register for contest error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * GET /api/contests/:id/announcements - Get announcements
   */
  getAnnouncements = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const announcements = await contestAnnouncementRepository.getByContestId(id);
      sendSuccess(res, announcements, 'Announcements fetched successfully');
    } catch (error: any) {
      logger.error('Get announcements error:', error);
      sendError(res, error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };
}

export const contestController = new ContestController();

