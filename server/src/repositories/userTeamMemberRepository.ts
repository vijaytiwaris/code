/**
 * User Team Member Repository - Data Access Layer
 * 
 * Handles data access for users.user_team_members table
 */

import { query } from '@/config/database';
import { UserTeamMember } from '@/types/social';
import { mapUserTeamMemberRowToUserTeamMember } from '@/models/Social';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';

class UserTeamMemberRepository {
  /**
   * Get members by team ID
   */
  async getByTeamId(teamId: string): Promise<UserTeamMember[]> {
    try {
      const result = await query(
        `SELECT * FROM users.user_team_members 
        WHERE team_id = $1 AND status = 'active'
        ORDER BY joined_at ASC`,
        [teamId]
      );

      return result.rows.map((row) => mapUserTeamMemberRowToUserTeamMember(row as any));
    } catch (error: any) {
      logger.error('Get members by team ID error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch team members',
      };
    }
  }

  /**
   * Get teams by user ID (teams where user is a member)
   */
  async getByUserId(userId: string): Promise<UserTeamMember[]> {
    try {
      const result = await query(
        `SELECT * FROM users.user_team_members 
        WHERE user_id = $1 AND status = 'active'
        ORDER BY joined_at DESC`,
        [userId]
      );

      return result.rows.map((row) => mapUserTeamMemberRowToUserTeamMember(row as any));
    } catch (error: any) {
      logger.error('Get teams by user ID error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch team memberships',
      };
    }
  }

  /**
   * Check if user is member of team
   */
  async isMember(teamId: string, userId: string): Promise<boolean> {
    try {
      const result = await query(
        `SELECT COUNT(*) as count FROM users.user_team_members 
        WHERE team_id = $1 AND user_id = $2 AND status = 'active'`,
        [teamId, userId]
      );

      return parseInt(result.rows[0].count) > 0;
    } catch (error: any) {
      logger.error('Check membership error:', error);
      return false;
    }
  }

  /**
   * Add member to team
   */
  async addMember(teamId: string, userId: string, role: string = 'member'): Promise<UserTeamMember> {
    try {
      // Check if already a member
      const existing = await this.isMember(teamId, userId);
      if (existing) {
        throw {
          statusCode: HttpStatus.BAD_REQUEST,
          message: 'User is already a member of this team',
        };
      }

      const result = await query(
        `INSERT INTO users.user_team_members 
        (team_id, user_id, role, status, joined_at)
        VALUES ($1, $2, $3, 'active', CURRENT_TIMESTAMP)
        RETURNING *`,
        [teamId, userId, role]
      );

      return mapUserTeamMemberRowToUserTeamMember(result.rows[0] as any);
    } catch (error: any) {
      logger.error('Add member error:', error);
      if (error.statusCode) {
        throw error;
      }
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to add member',
      };
    }
  }

  /**
   * Remove member from team
   */
  async removeMember(teamId: string, userId: string): Promise<void> {
    try {
      const result = await query(
        `UPDATE users.user_team_members
        SET status = 'removed',
            left_at = CURRENT_TIMESTAMP
        WHERE team_id = $1 AND user_id = $2 AND status = 'active'`,
        [teamId, userId]
      );

      if (result.rowCount === 0) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Team membership not found',
        };
      }
    } catch (error: any) {
      logger.error('Remove member error:', error);
      if (error.statusCode) {
        throw error;
      }
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to remove member',
      };
    }
  }

  /**
   * Update member role
   */
  async updateRole(teamId: string, userId: string, role: string): Promise<UserTeamMember> {
    try {
      const result = await query(
        `UPDATE users.user_team_members
        SET role = $1
        WHERE team_id = $2 AND user_id = $3 AND status = 'active'
        RETURNING *`,
        [role, teamId, userId]
      );

      if (result.rows.length === 0) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Team membership not found',
        };
      }

      return mapUserTeamMemberRowToUserTeamMember(result.rows[0] as any);
    } catch (error: any) {
      logger.error('Update role error:', error);
      if (error.statusCode) {
        throw error;
      }
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to update role',
      };
    }
  }

  /**
   * Leave team (user leaves voluntarily)
   */
  async leaveTeam(teamId: string, userId: string): Promise<void> {
    try {
      const result = await query(
        `UPDATE users.user_team_members
        SET status = 'left',
            left_at = CURRENT_TIMESTAMP
        WHERE team_id = $1 AND user_id = $2 AND status = 'active'`,
        [teamId, userId]
      );

      if (result.rowCount === 0) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Team membership not found',
        };
      }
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
}

export const userTeamMemberRepository = new UserTeamMemberRepository();



