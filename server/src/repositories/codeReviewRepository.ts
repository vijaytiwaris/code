/**
 * Code Review Repository - Data Access Layer
 * 
 * Direct PostgreSQL queries for submissions.code_reviews table
 */

import { query } from '@/config/database';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';
import { CodeReview, CodeReviewRow } from '@/types/submissions';
import { CreateCodeReviewData } from '@/types/aiCodeReview';
import { mapCodeReviewRowToCodeReview } from '@/models/Submission';

class CodeReviewRepository {
  /**
   * Get code review by submission ID
   */
  async getBySubmissionId(submissionId: string): Promise<CodeReview | null> {
    try {
      const result = await query(
        `SELECT * FROM submissions.code_reviews WHERE submission_id = $1`,
        [submissionId]
      );

      if (result.rows.length === 0) {
        return null;
      }

      return mapCodeReviewRowToCodeReview(result.rows[0] as CodeReviewRow);
    } catch (error: any) {
      logger.error('Get code review by submission ID error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch code review',
      };
    }
  }

  /**
   * Create code review
   */
  async create(data: CreateCodeReviewData): Promise<CodeReview> {
    try {
      const result = await query(
        `INSERT INTO submissions.code_reviews 
         (submission_id, code_quality_score, performance_score, readability_score, 
          best_practices_score, suggestions, complexity_analysis, time_complexity, space_complexity)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
         RETURNING *`,
        [
          data.submissionId,
          data.codeQualityScore,
          data.performanceScore,
          data.readabilityScore,
          data.bestPracticesScore,
          JSON.stringify(data.suggestions),
          data.complexityAnalysis,
          data.timeComplexity,
          data.spaceComplexity,
        ]
      );

      return mapCodeReviewRowToCodeReview(result.rows[0] as CodeReviewRow);
    } catch (error: any) {
      logger.error('Create code review error:', error);
      if (error.code === '23505') {
        // Unique constraint violation - update instead
        return this.update(data);
      }
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to create code review',
      };
    }
  }

  /**
   * Update code review
   */
  async update(data: CreateCodeReviewData): Promise<CodeReview> {
    try {
      const result = await query(
        `UPDATE submissions.code_reviews 
         SET code_quality_score = $2,
             performance_score = $3,
             readability_score = $4,
             best_practices_score = $5,
             suggestions = $6,
             complexity_analysis = $7,
             time_complexity = $8,
             space_complexity = $9,
             review_generated_at = CURRENT_TIMESTAMP
         WHERE submission_id = $1
         RETURNING *`,
        [
          data.submissionId,
          data.codeQualityScore,
          data.performanceScore,
          data.readabilityScore,
          data.bestPracticesScore,
          JSON.stringify(data.suggestions),
          data.complexityAnalysis,
          data.timeComplexity,
          data.spaceComplexity,
        ]
      );

      if (result.rows.length === 0) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Code review not found',
        };
      }

      return mapCodeReviewRowToCodeReview(result.rows[0] as CodeReviewRow);
    } catch (error: any) {
      logger.error('Update code review error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to update code review',
      };
    }
  }
}

export const codeReviewRepository = new CodeReviewRepository();

