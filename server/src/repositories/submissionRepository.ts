/**
 * Submission Repository - Data Access Layer
 * 
 * Direct PostgreSQL queries for submissions.submissions table
 */

import { query } from '@/config/database';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';
import {
  SubmissionRow,
  Submission,
  CreateSubmissionData,
  UpdateSubmissionData,
  SubmissionFilters,
} from '@/types/submissions';
import {
  mapSubmissionRowToSubmission,
  mapCreateSubmissionDataToRow,
  mapUpdateSubmissionDataToRow,
} from '@/models/Submission';

class SubmissionRepository {
  /**
   * Get all submissions with optional filters
   */
  async getAll(filters?: SubmissionFilters): Promise<Submission[]> {
    try {
      let queryText = `SELECT * FROM submissions.submissions WHERE 1=1`;
      const values: any[] = [];
      let paramIndex = 1;

      if (filters?.userId) {
        queryText += ` AND user_id = $${paramIndex++}`;
        values.push(filters.userId);
      }

      if (filters?.problemId) {
        queryText += ` AND problem_id = $${paramIndex++}`;
        values.push(filters.problemId);
      }

      if (filters?.language) {
        queryText += ` AND language = $${paramIndex++}`;
        values.push(filters.language);
      }

      if (filters?.submissionStatus) {
        queryText += ` AND submission_status = $${paramIndex++}`;
        values.push(filters.submissionStatus);
      }

      if (filters?.isBestSubmission !== undefined) {
        queryText += ` AND is_best_submission = $${paramIndex++}`;
        values.push(filters.isBestSubmission);
      }

      // Order by submitted_at DESC (newest first)
      queryText += ` ORDER BY submitted_at DESC`;

      // Pagination
      if (filters?.limit) {
        queryText += ` LIMIT $${paramIndex++}`;
        values.push(filters.limit);
        
        if (filters?.page) {
          const offset = (filters.page - 1) * filters.limit;
          queryText += ` OFFSET $${paramIndex++}`;
          values.push(offset);
        }
      }

      const result = await query(queryText, values);
      return result.rows.map((row: SubmissionRow) => mapSubmissionRowToSubmission(row));
    } catch (error: any) {
      logger.error('Error fetching submissions:', error);
      throw new Error(`Failed to fetch submissions: ${error.message}`);
    }
  }

  /**
   * Get submission by ID
   */
  async getById(id: string): Promise<Submission | null> {
    try {
      const result = await query(
        'SELECT * FROM submissions.submissions WHERE id = $1',
        [id]
      );

      if (result.rows.length === 0) {
        return null;
      }

      return mapSubmissionRowToSubmission(result.rows[0] as SubmissionRow);
    } catch (error: any) {
      logger.error('Error fetching submission by ID:', error);
      throw new Error(`Failed to fetch submission: ${error.message}`);
    }
  }

  /**
   * Get submissions by user ID
   */
  async getByUserId(userId: string): Promise<Submission[]> {
    try {
      const result = await query(
        'SELECT * FROM submissions.submissions WHERE user_id = $1 ORDER BY submitted_at DESC',
        [userId]
      );

      return result.rows.map((row: SubmissionRow) => mapSubmissionRowToSubmission(row));
    } catch (error: any) {
      logger.error('Error fetching submissions by user ID:', error);
      throw new Error(`Failed to fetch user submissions: ${error.message}`);
    }
  }

  /**
   * Get submissions by problem ID
   */
  async getByProblemId(problemId: string): Promise<Submission[]> {
    try {
      const result = await query(
        'SELECT * FROM submissions.submissions WHERE problem_id = $1 ORDER BY submitted_at DESC',
        [problemId]
      );

      return result.rows.map((row: SubmissionRow) => mapSubmissionRowToSubmission(row));
    } catch (error: any) {
      logger.error('Error fetching submissions by problem ID:', error);
      throw new Error(`Failed to fetch problem submissions: ${error.message}`);
    }
  }

  /**
   * Get submissions by user and problem
   */
  async getByUserAndProblem(userId: string, problemId: string): Promise<Submission[]> {
    try {
      const result = await query(
        'SELECT * FROM submissions.submissions WHERE user_id = $1 AND problem_id = $2 ORDER BY submitted_at DESC',
        [userId, problemId]
      );

      return result.rows.map((row: SubmissionRow) => mapSubmissionRowToSubmission(row));
    } catch (error: any) {
      logger.error('Error fetching submissions by user and problem:', error);
      throw new Error(`Failed to fetch submissions: ${error.message}`);
    }
  }

  /**
   * Create new submission
   */
  async create(data: CreateSubmissionData): Promise<Submission> {
    try {
      const row = mapCreateSubmissionDataToRow(data);
      
      const result = await query(
        `INSERT INTO submissions.submissions (
          user_id, problem_id, language, code_content, submission_status,
          test_cases_passed, total_test_cases, is_best_submission
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        RETURNING *`,
        [
          row.user_id,
          row.problem_id,
          row.language,
          row.code_content,
          row.submission_status,
          row.test_cases_passed,
          row.total_test_cases,
          row.is_best_submission,
        ]
      );

      return mapSubmissionRowToSubmission(result.rows[0] as SubmissionRow);
    } catch (error: any) {
      logger.error('Error creating submission:', error);
      throw new Error(`Failed to create submission: ${error.message}`);
    }
  }

  /**
   * Update submission
   */
  async update(id: string, data: UpdateSubmissionData): Promise<Submission> {
    try {
      const row = mapUpdateSubmissionDataToRow(data);
      const fields: string[] = [];
      const values: any[] = [];
      let paramIndex = 1;

      Object.entries(row).forEach(([key, value]) => {
        fields.push(`${key} = $${paramIndex++}`);
        values.push(value);
      });

      if (fields.length === 0) {
        // No fields to update, return existing submission
        return await this.getById(id) as Submission;
      }

      values.push(id);
      const queryText = `
        UPDATE submissions.submissions 
        SET ${fields.join(', ')}
        WHERE id = $${paramIndex}
        RETURNING *
      `;

      const result = await query(queryText, values);

      if (result.rows.length === 0) {
        throw new Error('Submission not found');
      }

      return mapSubmissionRowToSubmission(result.rows[0] as SubmissionRow);
    } catch (error: any) {
      logger.error('Error updating submission:', error);
      throw new Error(`Failed to update submission: ${error.message}`);
    }
  }

  /**
   * Get best submission for user and problem
   */
  async getBestSubmission(userId: string, problemId: string): Promise<Submission | null> {
    try {
      const result = await query(
        `SELECT * FROM submissions.submissions 
         WHERE user_id = $1 AND problem_id = $2 AND is_best_submission = true
         ORDER BY submitted_at DESC
         LIMIT 1`,
        [userId, problemId]
      );

      if (result.rows.length === 0) {
        return null;
      }

      return mapSubmissionRowToSubmission(result.rows[0] as SubmissionRow);
    } catch (error: any) {
      logger.error('Error fetching best submission:', error);
      throw new Error(`Failed to fetch best submission: ${error.message}`);
    }
  }

  /**
   * Unmark all best submissions for a user and problem
   */
  async unmarkBestSubmissions(userId: string, problemId: string): Promise<void> {
    try {
      await query(
        `UPDATE submissions.submissions 
         SET is_best_submission = false
         WHERE user_id = $1 AND problem_id = $2 AND is_best_submission = true`,
        [userId, problemId]
      );
    } catch (error: any) {
      logger.error('Error unmarking best submissions:', error);
      throw new Error(`Failed to unmark best submissions: ${error.message}`);
    }
  }
}

export const submissionRepository = new SubmissionRepository();



