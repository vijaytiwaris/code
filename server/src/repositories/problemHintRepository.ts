/**
 * Problem Hint Repository - Data Access Layer
 * 
 * Direct PostgreSQL queries for problems.problem_hints table
 */

import { query } from '@/config/database';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';
import {
  ProblemHintRow,
  ProblemHint,
  CreateHintData,
  UpdateHintData,
} from '@/types/problems';
import { mapHintRowToHint } from '@/models/Problem';

class ProblemHintRepository {
  /**
   * Get hints by problem ID
   */
  async getByProblemId(problemId: string): Promise<ProblemHint[]> {
    try {
      const result = await query(
        `SELECT * FROM problems.problem_hints 
         WHERE problem_id = $1
         ORDER BY hint_number ASC`,
        [problemId]
      );

      return result.rows.map((row) => mapHintRowToHint(row as ProblemHintRow));
    } catch (error: any) {
      logger.error('Get hints by problem ID error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch hints',
      };
    }
  }

  /**
   * Create hint
   */
  async create(data: CreateHintData): Promise<ProblemHint> {
    try {
      const result = await query(
        `INSERT INTO problems.problem_hints 
         (problem_id, hint_number, hint_text, is_premium)
         VALUES ($1, $2, $3, $4)
         RETURNING *`,
        [
          data.problemId,
          data.hintNumber,
          data.hintText,
          data.isPremium || false,
        ]
      );

      return mapHintRowToHint(result.rows[0] as ProblemHintRow);
    } catch (error: any) {
      logger.error('Create hint error:', error);
      if (error.code === '23505') {
        throw {
          statusCode: HttpStatus.CONFLICT,
          message: 'Hint number already exists for this problem',
        };
      }
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to create hint',
      };
    }
  }

  /**
   * Update hint
   */
  async update(id: string, data: UpdateHintData): Promise<ProblemHint> {
    try {
      const updates: string[] = [];
      const values: any[] = [];
      let paramIndex = 1;

      if (data.hintNumber !== undefined) {
        updates.push(`hint_number = $${paramIndex++}`);
        values.push(data.hintNumber);
      }
      if (data.hintText !== undefined) {
        updates.push(`hint_text = $${paramIndex++}`);
        values.push(data.hintText);
      }
      if (data.isPremium !== undefined) {
        updates.push(`is_premium = $${paramIndex++}`);
        values.push(data.isPremium);
      }

      if (updates.length === 0) {
        const result = await query(
          `SELECT * FROM problems.problem_hints WHERE id = $1`,
          [id]
        );
        if (result.rows.length === 0) {
          throw {
            statusCode: HttpStatus.NOT_FOUND,
            message: 'Hint not found',
          };
        }
        return mapHintRowToHint(result.rows[0] as ProblemHintRow);
      }

      updates.push(`updated_at = CURRENT_TIMESTAMP`);
      values.push(id);

      const result = await query(
        `UPDATE problems.problem_hints 
         SET ${updates.join(', ')}
         WHERE id = $${paramIndex}
         RETURNING *`,
        values
      );

      if (result.rows.length === 0) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Hint not found',
        };
      }

      return mapHintRowToHint(result.rows[0] as ProblemHintRow);
    } catch (error: any) {
      logger.error('Update hint error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to update hint',
      };
    }
  }

  /**
   * Delete hint
   */
  async delete(id: string): Promise<void> {
    try {
      const result = await query(
        `DELETE FROM problems.problem_hints WHERE id = $1`,
        [id]
      );

      if (result.rowCount === 0) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Hint not found',
        };
      }
    } catch (error: any) {
      logger.error('Delete hint error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to delete hint',
      };
    }
  }
}

export const problemHintRepository = new ProblemHintRepository();



