/**
 * Problem Repository - Data Access Layer
 * 
 * Direct PostgreSQL queries for problems.problems table
 */

import { query } from '@/config/database';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';
import {
  ProblemRow,
  Problem,
  CreateProblemData,
  UpdateProblemData,
  ProblemFilters,
} from '@/types/problems';
import { mapProblemRowToProblem, generateSlug } from '@/models/Problem';

class ProblemRepository {
  /**
   * Get all problems with optional filters
   */
  async getAll(filters?: ProblemFilters): Promise<Problem[]> {
    try {
      let queryText = `SELECT * FROM problems.problems WHERE 1=1`;
      const values: any[] = [];
      let paramIndex = 1;

      if (filters?.difficulty) {
        queryText += ` AND difficulty_level = $${paramIndex++}`;
        values.push(filters.difficulty);
      }

      if (filters?.categoryId) {
        queryText += ` AND category_id = $${paramIndex++}`;
        values.push(filters.categoryId);
      }

      if (filters?.isPremium !== undefined) {
        queryText += ` AND is_premium = $${paramIndex++}`;
        values.push(filters.isPremium);
      }

      if (filters?.status) {
        queryText += ` AND status = $${paramIndex++}`;
        values.push(filters.status);
      } else {
        // Default to published only
        queryText += ` AND status = 'published'`;
      }

      if (filters?.search) {
        queryText += ` AND (problem_title ILIKE $${paramIndex} OR problem_statement ILIKE $${paramIndex})`;
        values.push(`%${filters.search}%`);
        paramIndex++;
      }

      // Order by
      queryText += ` ORDER BY created_at DESC`;

      // Pagination
      if (filters?.limit) {
        queryText += ` LIMIT $${paramIndex++}`;
        values.push(filters.limit);
      }

      if (filters?.page && filters?.limit) {
        const offset = (filters.page - 1) * filters.limit;
        queryText += ` OFFSET $${paramIndex++}`;
        values.push(offset);
      }

      const result = await query(queryText, values);
      return result.rows.map((row) => mapProblemRowToProblem(row as ProblemRow));
    } catch (error: any) {
      logger.error('Get all problems error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch problems',
      };
    }
  }

  /**
   * Get problem by ID
   */
  async getById(id: string): Promise<Problem | null> {
    try {
      const result = await query(
        `SELECT * FROM problems.problems WHERE id = $1`,
        [id]
      );

      if (result.rows.length === 0) {
        return null;
      }

      return mapProblemRowToProblem(result.rows[0] as ProblemRow);
    } catch (error: any) {
      logger.error('Get problem by ID error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch problem',
      };
    }
  }

  /**
   * Get problem by slug
   */
  async getBySlug(slug: string): Promise<Problem | null> {
    try {
      const result = await query(
        `SELECT * FROM problems.problems WHERE problem_slug = $1`,
        [slug]
      );

      if (result.rows.length === 0) {
        return null;
      }

      return mapProblemRowToProblem(result.rows[0] as ProblemRow);
    } catch (error: any) {
      logger.error('Get problem by slug error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch problem',
      };
    }
  }

  /**
   * Get problems by category ID
   */
  async getByCategoryId(categoryId: string): Promise<Problem[]> {
    try {
      const result = await query(
        `SELECT * FROM problems.problems 
         WHERE category_id = $1 AND status = 'published'
         ORDER BY created_at DESC`,
        [categoryId]
      );

      return result.rows.map((row) => mapProblemRowToProblem(row as ProblemRow));
    } catch (error: any) {
      logger.error('Get problems by category error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch problems',
      };
    }
  }

  /**
   * Search problems
   */
  async search(queryText: string): Promise<Problem[]> {
    try {
      const result = await query(
        `SELECT * FROM problems.problems 
         WHERE (problem_title ILIKE $1 OR problem_statement ILIKE $1)
         AND status = 'published'
         ORDER BY 
           CASE 
             WHEN problem_title ILIKE $2 THEN 1
             WHEN problem_title ILIKE $3 THEN 2
             ELSE 3
           END,
           created_at DESC
         LIMIT 50`,
        [`%${queryText}%`, `${queryText}%`, `%${queryText}`]
      );

      return result.rows.map((row) => mapProblemRowToProblem(row as ProblemRow));
    } catch (error: any) {
      logger.error('Search problems error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to search problems',
      };
    }
  }

  /**
   * Create problem
   */
  async create(data: CreateProblemData): Promise<Problem> {
    try {
      const slug = data.problemSlug || generateSlug(data.problemTitle);

      const result = await query(
        `INSERT INTO problems.problems 
         (problem_title, problem_slug, problem_statement, difficulty_level, category_id,
          time_limit, space_limit, sample_input, sample_output, sample_explanation,
          constraints_text, editorial, video_solution_url, code_visualization_url,
          is_premium, author_id, status, is_featured)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18)
         RETURNING *`,
        [
          data.problemTitle,
          slug,
          data.problemStatement,
          data.difficultyLevel,
          data.categoryId || null,
          data.timeLimit || 1000,
          data.spaceLimit || 256,
          data.sampleInput || null,
          data.sampleOutput || null,
          data.sampleExplanation || null,
          data.constraintsText || null,
          data.editorial || null,
          data.videoSolutionUrl || null,
          data.codeVisualizationUrl || null,
          data.isPremium || false,
          data.authorId || null,
          data.status || 'draft',
          data.isFeatured || false,
        ]
      );

      return mapProblemRowToProblem(result.rows[0] as ProblemRow);
    } catch (error: any) {
      logger.error('Create problem error:', error);
      if (error.code === '23505') {
        throw {
          statusCode: HttpStatus.CONFLICT,
          message: 'Problem slug already exists',
        };
      }
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to create problem',
      };
    }
  }

  /**
   * Update problem
   */
  async update(id: string, data: UpdateProblemData): Promise<Problem> {
    try {
      const updates: string[] = [];
      const values: any[] = [];
      let paramIndex = 1;

      if (data.problemTitle !== undefined) {
        updates.push(`problem_title = $${paramIndex++}`);
        values.push(data.problemTitle);
      }
      if (data.problemSlug !== undefined) {
        updates.push(`problem_slug = $${paramIndex++}`);
        values.push(data.problemSlug);
      }
      if (data.problemStatement !== undefined) {
        updates.push(`problem_statement = $${paramIndex++}`);
        values.push(data.problemStatement);
      }
      if (data.difficultyLevel !== undefined) {
        updates.push(`difficulty_level = $${paramIndex++}`);
        values.push(data.difficultyLevel);
      }
      if (data.categoryId !== undefined) {
        updates.push(`category_id = $${paramIndex++}`);
        values.push(data.categoryId || null);
      }
      if (data.timeLimit !== undefined) {
        updates.push(`time_limit = $${paramIndex++}`);
        values.push(data.timeLimit);
      }
      if (data.spaceLimit !== undefined) {
        updates.push(`space_limit = $${paramIndex++}`);
        values.push(data.spaceLimit);
      }
      if (data.sampleInput !== undefined) {
        updates.push(`sample_input = $${paramIndex++}`);
        values.push(data.sampleInput || null);
      }
      if (data.sampleOutput !== undefined) {
        updates.push(`sample_output = $${paramIndex++}`);
        values.push(data.sampleOutput || null);
      }
      if (data.sampleExplanation !== undefined) {
        updates.push(`sample_explanation = $${paramIndex++}`);
        values.push(data.sampleExplanation || null);
      }
      if (data.constraintsText !== undefined) {
        updates.push(`constraints_text = $${paramIndex++}`);
        values.push(data.constraintsText || null);
      }
      if (data.editorial !== undefined) {
        updates.push(`editorial = $${paramIndex++}`);
        values.push(data.editorial || null);
      }
      if (data.videoSolutionUrl !== undefined) {
        updates.push(`video_solution_url = $${paramIndex++}`);
        values.push(data.videoSolutionUrl || null);
      }
      if (data.codeVisualizationUrl !== undefined) {
        updates.push(`code_visualization_url = $${paramIndex++}`);
        values.push(data.codeVisualizationUrl || null);
      }
      if (data.isPremium !== undefined) {
        updates.push(`is_premium = $${paramIndex++}`);
        values.push(data.isPremium);
      }
      if (data.status !== undefined) {
        updates.push(`status = $${paramIndex++}`);
        values.push(data.status);
      }
      if (data.isFeatured !== undefined) {
        updates.push(`is_featured = $${paramIndex++}`);
        values.push(data.isFeatured);
      }
      if (data.totalSubmissions !== undefined) {
        updates.push(`total_submissions = $${paramIndex++}`);
        values.push(data.totalSubmissions);
      }
      if (data.totalAcceptances !== undefined) {
        updates.push(`total_acceptances = $${paramIndex++}`);
        values.push(data.totalAcceptances);
      }
      if (data.acceptanceRate !== undefined) {
        updates.push(`acceptance_rate = $${paramIndex++}`);
        values.push(data.acceptanceRate);
      }

      if (updates.length === 0) {
        const existing = await this.getById(id);
        if (!existing) {
          throw {
            statusCode: HttpStatus.NOT_FOUND,
            message: 'Problem not found',
          };
        }
        return existing;
      }

      updates.push(`updated_at = CURRENT_TIMESTAMP`);
      values.push(id);

      const result = await query(
        `UPDATE problems.problems 
         SET ${updates.join(', ')}
         WHERE id = $${paramIndex}
         RETURNING *`,
        values
      );

      if (result.rows.length === 0) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Problem not found',
        };
      }

      return mapProblemRowToProblem(result.rows[0] as ProblemRow);
    } catch (error: any) {
      logger.error('Update problem error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to update problem',
      };
    }
  }

  /**
   * Soft delete problem (set status to archived)
   */
  async softDelete(id: string): Promise<void> {
    try {
      const result = await query(
        `UPDATE problems.problems 
         SET status = 'archived', updated_at = CURRENT_TIMESTAMP
         WHERE id = $1`,
        [id]
      );

      if (result.rowCount === 0) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Problem not found',
        };
      }
    } catch (error: any) {
      logger.error('Soft delete problem error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to delete problem',
      };
    }
  }
}

export const problemRepository = new ProblemRepository();



