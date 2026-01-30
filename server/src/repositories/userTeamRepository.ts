/**
 * User Team Repository - Data Access Layer
 * 
 * Handles data access for users.user_teams table
 */

import { query } from '@/config/database';
import { UserTeam, CreateTeamData, UpdateTeamData } from '@/types/social';
import {
  mapUserTeamRowToUserTeam,
  mapCreateTeamDataToRow,
  mapUpdateTeamDataToRow,
} from '@/models/Social';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';
import crypto from 'crypto';

class UserTeamRepository {
  /**
   * Generate unique team code
   */
  private generateTeamCode(): string {
    return crypto.randomBytes(4).toString('hex').toUpperCase();
  }

  /**
   * Get all teams (active only)
   */
  async getAll(): Promise<UserTeam[]> {
    try {
      const result = await query(
        `SELECT * FROM users.user_teams 
        WHERE status = 'active'
        ORDER BY created_at DESC`,
        []
      );

      return result.rows.map((row) => mapUserTeamRowToUserTeam(row as any));
    } catch (error: any) {
      logger.error('Get all teams error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch teams',
      };
    }
  }

  /**
   * Get team by ID
   */
  async getById(id: string): Promise<UserTeam | null> {
    try {
      const result = await query(
        `SELECT * FROM users.user_teams WHERE id = $1`,
        [id]
      );

      if (result.rows.length === 0) {
        return null;
      }

      return mapUserTeamRowToUserTeam(result.rows[0] as any);
    } catch (error: any) {
      logger.error('Get team by ID error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch team',
      };
    }
  }

  /**
   * Get teams by user ID (teams where user is a member)
   */
  async getByUserId(userId: string): Promise<UserTeam[]> {
    try {
      const result = await query(
        `SELECT DISTINCT t.* FROM users.user_teams t
        INNER JOIN users.user_team_members tm ON t.id = tm.team_id
        WHERE tm.user_id = $1 AND tm.status = 'active' AND t.status = 'active'
        ORDER BY t.created_at DESC`,
        [userId]
      );

      return result.rows.map((row) => mapUserTeamRowToUserTeam(row as any));
    } catch (error: any) {
      logger.error('Get teams by user ID error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch teams',
      };
    }
  }

  /**
   * Get team by team code
   */
  async getByTeamCode(teamCode: string): Promise<UserTeam | null> {
    try {
      const result = await query(
        `SELECT * FROM users.user_teams 
        WHERE team_code = $1 AND status = 'active'`,
        [teamCode]
      );

      if (result.rows.length === 0) {
        return null;
      }

      return mapUserTeamRowToUserTeam(result.rows[0] as any);
    } catch (error: any) {
      logger.error('Get team by code error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch team',
      };
    }
  }

  /**
   * Create team
   */
  async create(data: CreateTeamData, createdBy: string): Promise<UserTeam> {
    try {
      const createRow = mapCreateTeamDataToRow(data, createdBy);
      
      // Generate team code if not provided
      if (!createRow.team_code) {
        let teamCode = this.generateTeamCode();
        // Ensure uniqueness
        let existing = await this.getByTeamCode(teamCode);
        while (existing) {
          teamCode = this.generateTeamCode();
          existing = await this.getByTeamCode(teamCode);
        }
        createRow.team_code = teamCode;
      }

      const columns = Object.keys(createRow);
      const placeholders = columns.map((_, index) => `$${index + 1}`);
      const values = Object.values(createRow);

      const result = await query(
        `INSERT INTO users.user_teams (${columns.join(', ')})
        VALUES (${placeholders.join(', ')})
        RETURNING *`,
        values
      );

      return mapUserTeamRowToUserTeam(result.rows[0] as any);
    } catch (error: any) {
      logger.error('Create team error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to create team',
      };
    }
  }

  /**
   * Update team
   */
  async update(id: string, data: UpdateTeamData): Promise<UserTeam> {
    try {
      const updateRow = mapUpdateTeamDataToRow(data);
      const setClause: string[] = [];
      const values: any[] = [];
      let paramIndex = 1;

      Object.entries(updateRow).forEach(([key, value]) => {
        if (value !== undefined) {
          setClause.push(`${key} = $${paramIndex}`);
          values.push(value);
          paramIndex++;
        }
      });

      if (setClause.length === 0) {
        const existing = await this.getById(id);
        if (!existing) {
          throw {
            statusCode: HttpStatus.NOT_FOUND,
            message: 'Team not found',
          };
        }
        return existing;
      }

      setClause.push(`updated_at = CURRENT_TIMESTAMP`);
      values.push(id);

      const result = await query(
        `UPDATE users.user_teams
        SET ${setClause.join(', ')}
        WHERE id = $${paramIndex}
        RETURNING *`,
        values
      );

      if (result.rows.length === 0) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Team not found',
        };
      }

      return mapUserTeamRowToUserTeam(result.rows[0] as any);
    } catch (error: any) {
      logger.error('Update team error:', error);
      if (error.statusCode) {
        throw error;
      }
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to update team',
      };
    }
  }

  /**
   * Delete team (soft delete - set status to deleted)
   */
  async delete(id: string): Promise<void> {
    try {
      const result = await query(
        `UPDATE users.user_teams
        SET status = 'deleted',
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $1`,
        [id]
      );

      if (result.rowCount === 0) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Team not found',
        };
      }
    } catch (error: any) {
      logger.error('Delete team error:', error);
      if (error.statusCode) {
        throw error;
      }
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to delete team',
      };
    }
  }

  /**
   * Update team member count
   */
  async updateMemberCount(teamId: string): Promise<void> {
    try {
      await query(
        `UPDATE users.user_teams
        SET current_members = (
          SELECT COUNT(*) FROM users.user_team_members
          WHERE team_id = $1 AND status = 'active'
        ),
        updated_at = CURRENT_TIMESTAMP
        WHERE id = $1`,
        [teamId]
      );
    } catch (error: any) {
      logger.error('Update member count error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to update member count',
      };
    }
  }
}

export const userTeamRepository = new UserTeamRepository();



