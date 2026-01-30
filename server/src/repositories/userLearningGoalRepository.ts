/**
 * User Learning Goal Repository - Data Access Layer
 * 
 * Handles data access for users.user_learning_goals table
 */

import { query } from '@/config/database';
import {
  UserLearningGoal,
  CreateLearningGoalData,
  UpdateLearningGoalData,
} from '@/types/gamification';
import {
  mapUserLearningGoalRowToUserLearningGoal,
  mapCreateLearningGoalDataToRow,
  mapUpdateLearningGoalDataToRow,
} from '@/models/Gamification';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';

class UserLearningGoalRepository {
  /**
   * Get learning goals by user ID
   */
  async getByUserId(userId: string): Promise<UserLearningGoal[]> {
    try {
      const result = await query(
        `SELECT * FROM users.user_learning_goals 
        WHERE user_id = $1 
        ORDER BY created_at DESC`,
        [userId]
      );

      return result.rows.map((row) => mapUserLearningGoalRowToUserLearningGoal(row as any));
    } catch (error: any) {
      logger.error('Get learning goals by user ID error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch learning goals',
      };
    }
  }

  /**
   * Get learning goal by ID
   */
  async getById(id: string): Promise<UserLearningGoal | null> {
    try {
      const result = await query(
        `SELECT * FROM users.user_learning_goals WHERE id = $1`,
        [id]
      );

      if (result.rows.length === 0) {
        return null;
      }

      return mapUserLearningGoalRowToUserLearningGoal(result.rows[0] as any);
    } catch (error: any) {
      logger.error('Get learning goal by ID error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch learning goal',
      };
    }
  }

  /**
   * Create learning goal
   */
  async create(data: CreateLearningGoalData): Promise<UserLearningGoal> {
    try {
      const createRow = mapCreateLearningGoalDataToRow(data);
      const columns = Object.keys(createRow);
      const placeholders = columns.map((_, index) => `$${index + 1}`);
      const values = Object.values(createRow);

      const result = await query(
        `INSERT INTO users.user_learning_goals (${columns.join(', ')})
        VALUES (${placeholders.join(', ')})
        RETURNING *`,
        values
      );

      return mapUserLearningGoalRowToUserLearningGoal(result.rows[0] as any);
    } catch (error: any) {
      logger.error('Create learning goal error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to create learning goal',
      };
    }
  }

  /**
   * Update learning goal
   */
  async update(id: string, data: UpdateLearningGoalData): Promise<UserLearningGoal> {
    try {
      const updateRow = mapUpdateLearningGoalDataToRow(data);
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
            message: 'Learning goal not found',
          };
        }
        return existing;
      }

      setClause.push(`updated_at = CURRENT_TIMESTAMP`);
      values.push(id);

      const result = await query(
        `UPDATE users.user_learning_goals
        SET ${setClause.join(', ')}
        WHERE id = $${paramIndex}
        RETURNING *`,
        values
      );

      if (result.rows.length === 0) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Learning goal not found',
        };
      }

      return mapUserLearningGoalRowToUserLearningGoal(result.rows[0] as any);
    } catch (error: any) {
      logger.error('Update learning goal error:', error);
      if (error.statusCode) {
        throw error;
      }
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to update learning goal',
      };
    }
  }

  /**
   * Delete learning goal
   */
  async delete(id: string): Promise<void> {
    try {
      const result = await query(
        `DELETE FROM users.user_learning_goals WHERE id = $1`,
        [id]
      );

      if (result.rowCount === 0) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Learning goal not found',
        };
      }
    } catch (error: any) {
      logger.error('Delete learning goal error:', error);
      if (error.statusCode) {
        throw error;
      }
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to delete learning goal',
      };
    }
  }
}

export const userLearningGoalRepository = new UserLearningGoalRepository();



