/**
 * Social Service - Business Logic Layer
 * 
 * Handles social features business logic: friends, teams
 */

import { userFriendRepository } from '@/repositories/userFriendRepository';
import { userTeamRepository } from '@/repositories/userTeamRepository';
import { userTeamMemberRepository } from '@/repositories/userTeamMemberRepository';
import {
  UserFriend,
  UserTeam,
  UserTeamMember,
  CreateTeamData,
} from '@/types/social';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';

class SocialService {
  /**
   * Get friends for user
   */
  async getFriends(userId: string): Promise<UserFriend[]> {
    try {
      return await userFriendRepository.getByUserId(userId);
    } catch (error: any) {
      logger.error('Get friends error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch friends',
      };
    }
  }

  /**
   * Send friend request
   */
  async sendFriendRequest(userId: string, friendId: string): Promise<UserFriend> {
    try {
      // Check if friendship already exists
      const existing = await userFriendRepository.getFriendship(userId, friendId);
      if (existing) {
        if (existing.status === 'accepted') {
          throw {
            statusCode: HttpStatus.BAD_REQUEST,
            message: 'Already friends',
          };
        }
        if (existing.status === 'pending') {
          throw {
            statusCode: HttpStatus.BAD_REQUEST,
            message: 'Friend request already sent',
          };
        }
      }

      return await userFriendRepository.addFriend(userId, friendId);
    } catch (error: any) {
      logger.error('Send friend request error:', error);
      if (error.statusCode) {
        throw error;
      }
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to send friend request',
      };
    }
  }

  /**
   * Accept friend request
   */
  async acceptFriendRequest(userId: string, requestId: string): Promise<UserFriend> {
    try {
      // Verify the request is for this user
      const requests = await userFriendRepository.getFriendRequests(userId);
      const request = requests.find((r) => r.id === requestId);
      
      if (!request) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Friend request not found',
        };
      }

      return await userFriendRepository.acceptFriendRequest(requestId);
    } catch (error: any) {
      logger.error('Accept friend request error:', error);
      if (error.statusCode) {
        throw error;
      }
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to accept friend request',
      };
    }
  }

  /**
   * Remove friend
   */
  async removeFriend(userId: string, friendId: string): Promise<void> {
    try {
      await userFriendRepository.removeFriend(userId, friendId);
    } catch (error: any) {
      logger.error('Remove friend error:', error);
      if (error.statusCode) {
        throw error;
      }
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to remove friend',
      };
    }
  }

  /**
   * Get friend requests
   */
  async getFriendRequests(userId: string): Promise<UserFriend[]> {
    try {
      return await userFriendRepository.getFriendRequests(userId);
    } catch (error: any) {
      logger.error('Get friend requests error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch friend requests',
      };
    }
  }

  /**
   * Get teams for user
   */
  async getTeams(userId: string): Promise<UserTeam[]> {
    try {
      return await userTeamRepository.getByUserId(userId);
    } catch (error: any) {
      logger.error('Get teams error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch teams',
      };
    }
  }

  /**
   * Create team
   */
  async createTeam(userId: string, data: CreateTeamData): Promise<UserTeam> {
    try {
      const team = await userTeamRepository.create(data, userId);
      
      // Add creator as owner
      await userTeamMemberRepository.addMember(team.id, userId, 'owner');
      
      // Update member count
      await userTeamRepository.updateMemberCount(team.id);
      
      return team;
    } catch (error: any) {
      logger.error('Create team error:', error);
      if (error.statusCode) {
        throw error;
      }
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to create team',
      };
    }
  }

  /**
   * Join team
   */
  async joinTeam(userId: string, teamId: string): Promise<UserTeamMember> {
    try {
      // Check if team exists
      const team = await userTeamRepository.getById(teamId);
      if (!team) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Team not found',
        };
      }

      if (team.status !== 'active') {
        throw {
          statusCode: HttpStatus.BAD_REQUEST,
          message: 'Team is not active',
        };
      }

      // Check if team is full
      if (team.currentMembers >= team.maxMembers) {
        throw {
          statusCode: HttpStatus.BAD_REQUEST,
          message: 'Team is full',
        };
      }

      // Add member
      const member = await userTeamMemberRepository.addMember(teamId, userId, 'member');
      
      // Update member count
      await userTeamRepository.updateMemberCount(teamId);
      
      return member;
    } catch (error: any) {
      logger.error('Join team error:', error);
      if (error.statusCode) {
        throw error;
      }
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to join team',
      };
    }
  }

  /**
   * Join team by code
   */
  async joinTeamByCode(userId: string, teamCode: string): Promise<UserTeamMember> {
    try {
      const team = await userTeamRepository.getByTeamCode(teamCode);
      if (!team) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Team not found',
        };
      }

      return await this.joinTeam(userId, team.id);
    } catch (error: any) {
      logger.error('Join team by code error:', error);
      if (error.statusCode) {
        throw error;
      }
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to join team',
      };
    }
  }

  /**
   * Leave team
   */
  async leaveTeam(userId: string, teamId: string): Promise<void> {
    try {
      // Check if user is owner
      const members = await userTeamMemberRepository.getByTeamId(teamId);
      const userMember = members.find((m) => m.userId === userId);
      
      if (!userMember) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Not a member of this team',
        };
      }

      if (userMember.role === 'owner') {
        // Check if there are other members
        if (members.length > 1) {
          throw {
            statusCode: HttpStatus.BAD_REQUEST,
            message: 'Owner cannot leave team. Transfer ownership or delete team.',
          };
        }
      }

      await userTeamMemberRepository.leaveTeam(teamId, userId);
      
      // Update member count
      await userTeamRepository.updateMemberCount(teamId);
    } catch (error: any) {
      logger.error('Leave team error:', error);
      if (error.statusCode) {
        throw error;
      }
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to leave team',
      };
    }
  }

  /**
   * Get team members
   */
  async getTeamMembers(teamId: string): Promise<UserTeamMember[]> {
    try {
      return await userTeamMemberRepository.getByTeamId(teamId);
    } catch (error: any) {
      logger.error('Get team members error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch team members',
      };
    }
  }

  /**
   * Get team details
   */
  async getTeamDetails(teamId: string): Promise<UserTeam> {
    try {
      const team = await userTeamRepository.getById(teamId);
      if (!team) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Team not found',
        };
      }
      return team;
    } catch (error: any) {
      logger.error('Get team details error:', error);
      if (error.statusCode) {
        throw error;
      }
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch team details',
      };
    }
  }
}

export const socialService = new SocialService();



