/**
 * User Path Progress Repository - Data Access Layer
 * 
 * Handles data access for learning.user_path_progress table
 */

import { query } from '@/config/database';
import { UserPathProgress } from '@/types/learning';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';
import { mapUserPathProgressRowToUserPathProgress } from '@/models/LearningPath';

class UserPathProgressRepository {
  /**
   * Get progress by user ID
   */
  async getByUserId(userId: string): Promise<UserPathProgress[]> {
    try {
      const result = await query(
        `SELECT * FROM learning.user_path_progress 
        WHERE user_id = $1
        ORDER BY last_accessed_at DESC`,
        [userId]
      );

      return result.rows.map((row) => mapUserPathProgressRowToUserPathProgress(row));
    } catch (error: any) {
      logger.error('Get progress by user ID error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch user progress',
      };
    }
  }

  /**
   * Get progress by path ID
   */
  async getByPathId(pathId: string): Promise<UserPathProgress[]> {
    try {
      const result = await query(
        `SELECT * FROM learning.user_path_progress 
        WHERE path_id = $1
        ORDER BY completion_percentage DESC, last_accessed_at DESC`,
        [pathId]
      );

      return result.rows.map((row) => mapUserPathProgressRowToUserPathProgress(row));
    } catch (error: any) {
      logger.error('Get progress by path ID error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch path progress',
      };
    }
  }

  /**
   * Get progress by user and path
   */
  async getByUserAndPath(userId: string, pathId: string): Promise<UserPathProgress | null> {
    try {
      const result = await query(
        `SELECT * FROM learning.user_path_progress 
        WHERE user_id = $1 AND path_id = $2`,
        [userId, pathId]
      );

      if (result.rows.length === 0) {
        return null;
      }

      return mapUserPathProgressRowToUserPathProgress(result.rows[0]);
    } catch (error: any) {
      logger.error('Get progress by user and path error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch progress',
      };
    }
  }

  /**
   * Enroll user in path
   */
  async enrollUser(userId: string, pathId: string, totalProblems: number): Promise<UserPathProgress> {
    try {
      const result = await query(
        `INSERT INTO learning.user_path_progress (
          user_id, path_id, current_problem_order, completion_percentage,
          problems_completed, total_problems, started_at, last_accessed_at
        )
        VALUES ($1, $2, 0, 0.00, 0, $3, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
        ON CONFLICT (user_id, path_id) DO UPDATE SET
          last_accessed_at = CURRENT_TIMESTAMP,
          updated_at = CURRENT_TIMESTAMP
        RETURNING *`,
        [userId, pathId, totalProblems]
      );

      return mapUserPathProgressRowToUserPathProgress(result.rows[0]);
    } catch (error: any) {
      logger.error('Enroll user in path error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to enroll user in path',
      };
    }
  }

  /**
   * Update progress
   */
  async updateProgress(
    userId: string,
    pathId: string,
    currentProblemOrder: number,
    completionPercentage: number,
    problemsCompleted: number,
    totalProblems: number
  ): Promise<UserPathProgress> {
    try {
      const isCompleted = completionPercentage >= 100;

      const result = await query(
        `UPDATE learning.user_path_progress
        SET current_problem_order = $1,
            completion_percentage = $2,
            problems_completed = $3,
            total_problems = $4,
            completed_at = ${isCompleted ? 'CURRENT_TIMESTAMP' : 'NULL'},
            last_accessed_at = CURRENT_TIMESTAMP,
            updated_at = CURRENT_TIMESTAMP
        WHERE user_id = $5 AND path_id = $6
        RETURNING *`,
        [currentProblemOrder, completionPercentage, problemsCompleted, totalProblems, userId, pathId]
      );

      if (result.rows.length === 0) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Progress not found',
        };
      }

      return mapUserPathProgressRowToUserPathProgress(result.rows[0]);
    } catch (error: any) {
      logger.error('Update progress error:', error);
      throw {
        statusCode: error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR,
        message: error.message || 'Failed to update progress',
      };
    }
  }
}

export const userPathProgressRepository = new UserPathProgressRepository();



