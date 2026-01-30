/**
 * Learning Path Repository - Data Access Layer
 * 
 * Handles data access for learning.learning_paths table
 */

import { query } from '@/config/database';
import { LearningPath, CreateLearningPathData, UpdateLearningPathData, DifficultyLevel } from '@/types/learning';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';
import {
  mapLearningPathRowToLearningPath,
  mapCreateLearningPathDataToRow,
  mapUpdateLearningPathDataToRow,
} from '@/models/LearningPath';

class LearningPathRepository {
  /**
   * Get all learning paths
   */
  async getAll(): Promise<LearningPath[]> {
    try {
      const result = await query(
        `SELECT * FROM learning.learning_paths 
        WHERE is_active = true
        ORDER BY created_at DESC`
      );

      return result.rows.map((row) => mapLearningPathRowToLearningPath(row));
    } catch (error: any) {
      logger.error('Get all learning paths error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch learning paths',
      };
    }
  }

  /**
   * Get learning path by ID
   */
  async getById(id: string): Promise<LearningPath | null> {
    try {
      const result = await query(
        `SELECT * FROM learning.learning_paths WHERE id = $1`,
        [id]
      );

      if (result.rows.length === 0) {
        return null;
      }

      return mapLearningPathRowToLearningPath(result.rows[0]);
    } catch (error: any) {
      logger.error('Get learning path by ID error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch learning path',
      };
    }
  }

  /**
   * Get learning path by slug
   */
  async getBySlug(slug: string): Promise<LearningPath | null> {
    try {
      const result = await query(
        `SELECT * FROM learning.learning_paths WHERE path_slug = $1`,
        [slug]
      );

      if (result.rows.length === 0) {
        return null;
      }

      return mapLearningPathRowToLearningPath(result.rows[0]);
    } catch (error: any) {
      logger.error('Get learning path by slug error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch learning path',
      };
    }
  }

  /**
   * Get learning paths by difficulty
   */
  async getByDifficulty(difficulty: DifficultyLevel): Promise<LearningPath[]> {
    try {
      const result = await query(
        `SELECT * FROM learning.learning_paths 
        WHERE difficulty_level = $1 AND is_active = true
        ORDER BY created_at DESC`,
        [difficulty]
      );

      return result.rows.map((row) => mapLearningPathRowToLearningPath(row));
    } catch (error: any) {
      logger.error('Get learning paths by difficulty error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch learning paths',
      };
    }
  }

  /**
   * Create learning path
   */
  async create(data: CreateLearningPathData): Promise<LearningPath> {
    try {
      const row = mapCreateLearningPathDataToRow(data);
      
      const result = await query(
        `INSERT INTO learning.learning_paths (
          path_name, path_slug, path_description, difficulty_level,
          estimated_completion_time, prerequisites, learning_objectives,
          is_premium, is_active, created_by
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
        RETURNING *`,
        [
          row.path_name,
          row.path_slug,
          row.path_description,
          row.difficulty_level,
          row.estimated_completion_time,
          row.prerequisites,
          row.learning_objectives,
          row.is_premium,
          row.is_active,
          row.created_by,
        ]
      );

      return mapLearningPathRowToLearningPath(result.rows[0]);
    } catch (error: any) {
      logger.error('Create learning path error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to create learning path',
      };
    }
  }

  /**
   * Update learning path
   */
  async update(id: string, data: UpdateLearningPathData): Promise<LearningPath> {
    try {
      const updateRow = mapUpdateLearningPathDataToRow(data);
      const setClause: string[] = [];
      const values: any[] = [];
      let paramIndex = 1;

      Object.entries(updateRow).forEach(([key, value]) => {
        setClause.push(`${key} = $${paramIndex}`);
        values.push(value);
        paramIndex++;
      });

      if (setClause.length === 0) {
        return await this.getById(id) as LearningPath;
      }

      setClause.push(`updated_at = CURRENT_TIMESTAMP`);
      values.push(id);

      const result = await query(
        `UPDATE learning.learning_paths
        SET ${setClause.join(', ')}
        WHERE id = $${paramIndex}
        RETURNING *`,
        values
      );

      if (result.rows.length === 0) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Learning path not found',
        };
      }

      return mapLearningPathRowToLearningPath(result.rows[0]);
    } catch (error: any) {
      logger.error('Update learning path error:', error);
      throw {
        statusCode: error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR,
        message: error.message || 'Failed to update learning path',
      };
    }
  }

  /**
   * Soft delete learning path (set is_active = false)
   */
  async softDelete(id: string): Promise<void> {
    try {
      const result = await query(
        `UPDATE learning.learning_paths
        SET is_active = false, updated_at = CURRENT_TIMESTAMP
        WHERE id = $1`,
        [id]
      );

      if (result.rowCount === 0) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Learning path not found',
        };
      }
    } catch (error: any) {
      logger.error('Soft delete learning path error:', error);
      throw {
        statusCode: error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR,
        message: error.message || 'Failed to delete learning path',
      };
    }
  }
}

export const learningPathRepository = new LearningPathRepository();



