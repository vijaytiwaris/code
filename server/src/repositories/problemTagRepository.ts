/**
 * Problem Tag Repository - Data Access Layer
 * 
 * Direct PostgreSQL queries for problems.problem_tags table
 */

import { query } from '@/config/database';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';
import {
  ProblemTagRow,
  ProblemTag,
  CreateTagData,
  UpdateTagData,
} from '@/types/problems';
import { mapTagRowToTag, generateSlug } from '@/models/Problem';

class ProblemTagRepository {
  /**
   * Get all tags
   */
  async getAll(): Promise<ProblemTag[]> {
    try {
      const result = await query(
        `SELECT * FROM problems.problem_tags 
         ORDER BY usage_count DESC, tag_name ASC`,
        []
      );

      return result.rows.map((row) => mapTagRowToTag(row as ProblemTagRow));
    } catch (error: any) {
      logger.error('Get all tags error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch tags',
      };
    }
  }

  /**
   * Get tag by ID
   */
  async getById(id: string): Promise<ProblemTag | null> {
    try {
      const result = await query(
        `SELECT * FROM problems.problem_tags WHERE id = $1`,
        [id]
      );

      if (result.rows.length === 0) {
        return null;
      }

      return mapTagRowToTag(result.rows[0] as ProblemTagRow);
    } catch (error: any) {
      logger.error('Get tag by ID error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch tag',
      };
    }
  }

  /**
   * Create tag
   */
  async create(data: CreateTagData): Promise<ProblemTag> {
    try {
      const slug = data.tagSlug || generateSlug(data.tagName);

      const result = await query(
        `INSERT INTO problems.problem_tags 
         (tag_name, tag_slug, tag_type, description)
         VALUES ($1, $2, $3, $4)
         RETURNING *`,
        [
          data.tagName,
          slug,
          data.tagType || null,
          data.description || null,
        ]
      );

      return mapTagRowToTag(result.rows[0] as ProblemTagRow);
    } catch (error: any) {
      logger.error('Create tag error:', error);
      if (error.code === '23505') {
        throw {
          statusCode: HttpStatus.CONFLICT,
          message: 'Tag name or slug already exists',
        };
      }
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to create tag',
      };
    }
  }

  /**
   * Update tag
   */
  async update(id: string, data: UpdateTagData): Promise<ProblemTag> {
    try {
      const updates: string[] = [];
      const values: any[] = [];
      let paramIndex = 1;

      if (data.tagName !== undefined) {
        updates.push(`tag_name = $${paramIndex++}`);
        values.push(data.tagName);
      }
      if (data.tagSlug !== undefined) {
        updates.push(`tag_slug = $${paramIndex++}`);
        values.push(data.tagSlug);
      }
      if (data.tagType !== undefined) {
        updates.push(`tag_type = $${paramIndex++}`);
        values.push(data.tagType || null);
      }
      if (data.description !== undefined) {
        updates.push(`description = $${paramIndex++}`);
        values.push(data.description || null);
      }

      if (updates.length === 0) {
        const existing = await this.getById(id);
        if (!existing) {
          throw {
            statusCode: HttpStatus.NOT_FOUND,
            message: 'Tag not found',
          };
        }
        return existing;
      }

      updates.push(`updated_at = CURRENT_TIMESTAMP`);
      values.push(id);

      const result = await query(
        `UPDATE problems.problem_tags 
         SET ${updates.join(', ')}
         WHERE id = $${paramIndex}
         RETURNING *`,
        values
      );

      if (result.rows.length === 0) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Tag not found',
        };
      }

      return mapTagRowToTag(result.rows[0] as ProblemTagRow);
    } catch (error: any) {
      logger.error('Update tag error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to update tag',
      };
    }
  }

  /**
   * Soft delete tag (not really used, but for consistency)
   */
  async softDelete(id: string): Promise<void> {
    try {
      // Tags don't have is_active, so we'll just delete the tag
      // But first check if it's used in any problems
      const usageResult = await query(
        `SELECT COUNT(*) as count FROM problems.problem_tag_mapping WHERE tag_id = $1`,
        [id]
      );

      if (parseInt(usageResult.rows[0].count) > 0) {
        throw {
          statusCode: HttpStatus.CONFLICT,
          message: 'Cannot delete tag that is in use',
        };
      }

      await query(
        `DELETE FROM problems.problem_tags WHERE id = $1`,
        [id]
      );
    } catch (error: any) {
      logger.error('Delete tag error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to delete tag',
      };
    }
  }

  /**
   * Increment usage count
   */
  async incrementUsageCount(tagId: string): Promise<void> {
    try {
      await query(
        `UPDATE problems.problem_tags 
         SET usage_count = usage_count + 1, updated_at = CURRENT_TIMESTAMP
         WHERE id = $1`,
        [tagId]
      );
    } catch (error: any) {
      logger.error('Increment usage count error:', error);
    }
  }
}

export const problemTagRepository = new ProblemTagRepository();



