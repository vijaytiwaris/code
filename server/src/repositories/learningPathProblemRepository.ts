/**
 * Learning Path Problem Repository - Data Access Layer
 * 
 * Handles data access for learning.learning_path_problems table
 */

import { query } from '@/config/database';
import { LearningPathProblem } from '@/types/learning';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';
import { mapLearningPathProblemRowToLearningPathProblem } from '@/models/LearningPath';

class LearningPathProblemRepository {
  /**
   * Get problems by path ID (ordered)
   */
  async getByPathId(pathId: string): Promise<LearningPathProblem[]> {
    try {
      const result = await query(
        `SELECT * FROM learning.learning_path_problems 
        WHERE path_id = $1
        ORDER BY problem_order ASC`,
        [pathId]
      );

      return result.rows.map((row) => mapLearningPathProblemRowToLearningPathProblem(row));
    } catch (error: any) {
      logger.error('Get problems by path ID error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch path problems',
      };
    }
  }

  /**
   * Add problem to path
   */
  async addProblemToPath(pathId: string, problemId: string, order: number, isRequired: boolean = true): Promise<LearningPathProblem> {
    try {
      const result = await query(
        `INSERT INTO learning.learning_path_problems (
          path_id, problem_id, problem_order, is_required
        )
        VALUES ($1, $2, $3, $4)
        RETURNING *`,
        [pathId, problemId, order, isRequired]
      );

      return mapLearningPathProblemRowToLearningPathProblem(result.rows[0]);
    } catch (error: any) {
      logger.error('Add problem to path error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to add problem to path',
      };
    }
  }

  /**
   * Remove problem from path
   */
  async removeProblemFromPath(pathId: string, problemId: string): Promise<void> {
    try {
      const result = await query(
        `DELETE FROM learning.learning_path_problems 
        WHERE path_id = $1 AND problem_id = $2`,
        [pathId, problemId]
      );

      if (result.rowCount === 0) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Problem not found in path',
        };
      }
    } catch (error: any) {
      logger.error('Remove problem from path error:', error);
      throw {
        statusCode: error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR,
        message: error.message || 'Failed to remove problem from path',
      };
    }
  }

  /**
   * Reorder problems in path
   */
  async reorderProblems(pathId: string, problemOrders: { problemId: string; order: number }[]): Promise<void> {
    try {
      // Use a transaction for atomic updates
      const { pool } = await import('@/config/database');
      const client = await pool.connect();
      
      try {
        await client.query('BEGIN');
        
        for (const { problemId, order } of problemOrders) {
          await client.query(
            `UPDATE learning.learning_path_problems
            SET problem_order = $1
            WHERE path_id = $2 AND problem_id = $3`,
            [order, pathId, problemId]
          );
        }

        await client.query('COMMIT');
      } catch (error) {
        await client.query('ROLLBACK');
        throw error;
      } finally {
        client.release();
      }
    } catch (error: any) {
      logger.error('Reorder problems error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to reorder problems',
      };
    }
  }

  /**
   * Get total problems count for a path
   */
  async getTotalProblems(pathId: string): Promise<number> {
    try {
      const result = await query(
        `SELECT COUNT(*) as count FROM learning.learning_path_problems 
        WHERE path_id = $1`,
        [pathId]
      );

      return parseInt(result.rows[0].count, 10);
    } catch (error: any) {
      logger.error('Get total problems count error:', error);
      return 0;
    }
  }
}

export const learningPathProblemRepository = new LearningPathProblemRepository();

