/**
 * Problem Tag Mapping Repository - Data Access Layer
 * 
 * Direct PostgreSQL queries for problems.problem_tag_mapping table
 */

import { query } from '@/config/database';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';
import { ProblemTag } from '@/types/problems';
import { mapTagRowToTag } from '@/models/Problem';

class ProblemTagMappingRepository {
  /**
   * Get tags by problem ID
   */
  async getTagsByProblemId(problemId: string): Promise<ProblemTag[]> {
    try {
      const result = await query(
        `SELECT pt.* FROM problems.problem_tags pt
         INNER JOIN problems.problem_tag_mapping ptm ON pt.id = ptm.tag_id
         WHERE ptm.problem_id = $1
         ORDER BY pt.tag_name ASC`,
        [problemId]
      );

      return result.rows.map((row) => mapTagRowToTag(row));
    } catch (error: any) {
      logger.error('Get tags by problem ID error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch tags',
      };
    }
  }

  /**
   * Add tag to problem
   */
  async addTagToProblem(problemId: string, tagId: string): Promise<void> {
    try {
      await query(
        `INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
         VALUES ($1, $2)
         ON CONFLICT (problem_id, tag_id) DO NOTHING`,
        [problemId, tagId]
      );

      // Increment tag usage count
      await query(
        `UPDATE problems.problem_tags 
         SET usage_count = usage_count + 1, updated_at = CURRENT_TIMESTAMP
         WHERE id = $1`,
        [tagId]
      );
    } catch (error: any) {
      logger.error('Add tag to problem error:', error);
      if (error.code === '23505') {
        // Already exists, that's fine
        return;
      }
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to add tag to problem',
      };
    }
  }

  /**
   * Get problems by tag ID
   */
  async getProblemsByTagId(tagId: string): Promise<any[]> {
    try {
      const result = await query(
        `SELECT p.* FROM problems.problems p
         INNER JOIN problems.problem_tag_mapping ptm ON p.id = ptm.problem_id
         WHERE ptm.tag_id = $1 AND p.status = 'published'
         ORDER BY p.problem_title ASC`,
        [tagId]
      );

      return result.rows;
    } catch (error: any) {
      logger.error('Get problems by tag ID error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch problems by tag',
      };
    }
  }

  /**
   * Remove tag from problem
   */
  async removeTagFromProblem(problemId: string, tagId: string): Promise<void> {
    try {
      const result = await query(
        `DELETE FROM problems.problem_tag_mapping 
         WHERE problem_id = $1 AND tag_id = $2`,
        [problemId, tagId]
      );

      if (result.rowCount && result.rowCount > 0) {
        // Decrement tag usage count
        await query(
          `UPDATE problems.problem_tags 
           SET usage_count = GREATEST(usage_count - 1, 0), updated_at = CURRENT_TIMESTAMP
           WHERE id = $1`,
          [tagId]
        );
      }
    } catch (error: any) {
      logger.error('Remove tag from problem error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to remove tag from problem',
      };
    }
  }
}

export const problemTagMappingRepository = new ProblemTagMappingRepository();

