/**
 * Social Controller - Request/Response Handler
 * 
 * Handles HTTP requests for social features endpoints
 */

import { Request, Response } from 'express';
import { socialService } from '@/services/socialService';
import { sendSuccess, sendError } from '@/utils/response';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';
import { RequestWithUser } from '@/types/common';

class SocialController {
  /**
   * GET /api/friends - Get user friends
   */
  getFriends = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const friends = await socialService.getFriends(userId);
      sendSuccess(res, friends, 'Friends fetched successfully');
    } catch (error: any) {
      logger.error('Get friends error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * GET /api/friends/requests - Get friend requests
   */
  getFriendRequests = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const requests = await socialService.getFriendRequests(userId);
      sendSuccess(res, requests, 'Friend requests fetched successfully');
    } catch (error: any) {
      logger.error('Get friend requests error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * POST /api/friends/:friendId/request - Send friend request
   */
  sendFriendRequest = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const { friendId } = req.params;
      if (!friendId) {
        sendError(res, 'Friend ID is required', HttpStatus.BAD_REQUEST);
        return;
      }

      const friendship = await socialService.sendFriendRequest(userId, friendId);
      sendSuccess(res, friendship, 'Friend request sent successfully');
    } catch (error: any) {
      logger.error('Send friend request error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * POST /api/friends/:requestId/accept - Accept friend request
   */
  acceptFriendRequest = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const { requestId } = req.params;
      if (!requestId) {
        sendError(res, 'Request ID is required', HttpStatus.BAD_REQUEST);
        return;
      }

      const friendship = await socialService.acceptFriendRequest(userId, requestId);
      sendSuccess(res, friendship, 'Friend request accepted successfully');
    } catch (error: any) {
      logger.error('Accept friend request error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * DELETE /api/friends/:friendId - Remove friend
   */
  removeFriend = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const { friendId } = req.params;
      if (!friendId) {
        sendError(res, 'Friend ID is required', HttpStatus.BAD_REQUEST);
        return;
      }

      await socialService.removeFriend(userId, friendId);
      sendSuccess(res, null, 'Friend removed successfully');
    } catch (error: any) {
      logger.error('Remove friend error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * GET /api/teams - Get user teams
   */
  getTeams = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const teams = await socialService.getTeams(userId);
      sendSuccess(res, teams, 'Teams fetched successfully');
    } catch (error: any) {
      logger.error('Get teams error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * POST /api/teams - Create team
   */
  createTeam = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const { teamName, teamDescription, teamType, isPublic, maxMembers, teamCode } = req.body;

      if (!teamName) {
        sendError(res, 'Team name is required', HttpStatus.BAD_REQUEST);
        return;
      }

      const team = await socialService.createTeam(userId, {
        teamName,
        teamDescription: teamDescription || null,
        teamType: teamType || 'study_group',
        isPublic: isPublic !== undefined ? isPublic : false,
        maxMembers: maxMembers || 10,
        teamCode: teamCode || null,
      });

      sendSuccess(res, team, 'Team created successfully');
    } catch (error: any) {
      logger.error('Create team error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * GET /api/teams/:id - Get team details
   */
  getTeamDetails = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      if (!id) {
        sendError(res, 'Team ID is required', HttpStatus.BAD_REQUEST);
        return;
      }

      const team = await socialService.getTeamDetails(id);
      sendSuccess(res, team, 'Team details fetched successfully');
    } catch (error: any) {
      logger.error('Get team details error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * POST /api/teams/:id/join - Join team
   */
  joinTeam = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const { id } = req.params;
      if (!id) {
        sendError(res, 'Team ID is required', HttpStatus.BAD_REQUEST);
        return;
      }

      const member = await socialService.joinTeam(userId, id);
      sendSuccess(res, member, 'Joined team successfully');
    } catch (error: any) {
      logger.error('Join team error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * POST /api/teams/join-by-code - Join team by code
   */
  joinTeamByCode = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const { teamCode } = req.body;
      if (!teamCode) {
        sendError(res, 'Team code is required', HttpStatus.BAD_REQUEST);
        return;
      }

      const member = await socialService.joinTeamByCode(userId, teamCode);
      sendSuccess(res, member, 'Joined team successfully');
    } catch (error: any) {
      logger.error('Join team by code error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * DELETE /api/teams/:id/leave - Leave team
   */
  leaveTeam = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }

      const { id } = req.params;
      if (!id) {
        sendError(res, 'Team ID is required', HttpStatus.BAD_REQUEST);
        return;
      }

      await socialService.leaveTeam(userId, id);
      sendSuccess(res, null, 'Left team successfully');
    } catch (error: any) {
      logger.error('Leave team error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * GET /api/teams/:id/members - Get team members
   */
  getTeamMembers = async (req: RequestWithUser, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      if (!id) {
        sendError(res, 'Team ID is required', HttpStatus.BAD_REQUEST);
        return;
      }

      const members = await socialService.getTeamMembers(id);
      sendSuccess(res, members, 'Team members fetched successfully');
    } catch (error: any) {
      logger.error('Get team members error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };
}

export const socialController = new SocialController();



