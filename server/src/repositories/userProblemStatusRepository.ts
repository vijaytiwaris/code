/**
 * User Problem Status Repository - Data Access Layer
 * 
 * Direct PostgreSQL queries for submissions.user_problem_status table
 */

import { query } from '@/config/database';
import logger from '@/utils/logger';
import {
  UserProblemStatusRow,
  UserProblemStatus,
  CreateUserProblemStatusData,
} from '@/types/submissions';
import {
  mapUserProblemStatusRowToUserProblemStatus,
  mapCreateUserProblemStatusDataToRow,
} from '@/models/Submission';

class UserProblemStatusRepository {
  /**
   * Get user problem statuses by user ID
   */
  async getByUserId(userId: string): Promise<UserProblemStatus[]> {
    try {
      const result = await query(
        'SELECT * FROM submissions.user_problem_status WHERE user_id = $1 ORDER BY updated_at DESC',
        [userId]
      );

      return result.rows.map((row: UserProblemStatusRow) => mapUserProblemStatusRowToUserProblemStatus(row));
    } catch (error: any) {
      logger.error('Error fetching user problem statuses by user ID:', error);
      throw new Error(`Failed to fetch user problem statuses: ${error.message}`);
    }
  }

  /**
   * Get user problem statuses by problem ID
   */
  async getByProblemId(problemId: string): Promise<UserProblemStatus[]> {
    try {
      const result = await query(
        'SELECT * FROM submissions.user_problem_status WHERE problem_id = $1 ORDER BY updated_at DESC',
        [problemId]
      );

      return result.rows.map((row: UserProblemStatusRow) => mapUserProblemStatusRowToUserProblemStatus(row));
    } catch (error: any) {
      logger.error('Error fetching user problem statuses by problem ID:', error);
      throw new Error(`Failed to fetch user problem statuses: ${error.message}`);
    }
  }

  /**
   * Get user problem status by user and problem
   */
  async getByUserAndProblem(userId: string, problemId: string): Promise<UserProblemStatus | null> {
    try {
      const result = await query(
        'SELECT * FROM submissions.user_problem_status WHERE user_id = $1 AND problem_id = $2',
        [userId, problemId]
      );

      if (result.rows.length === 0) {
        return null;
      }

      return mapUserProblemStatusRowToUserProblemStatus(result.rows[0] as UserProblemStatusRow);
    } catch (error: any) {
      logger.error('Error fetching user problem status:', error);
      throw new Error(`Failed to fetch user problem status: ${error.message}`);
    }
  }

  /**
   * Create or update user problem status
   */
  async createOrUpdate(data: CreateUserProblemStatusData): Promise<UserProblemStatus> {
    try {
      // Check if status already exists
      const existing = await this.getByUserAndProblem(data.userId, data.problemId);

      if (existing) {
        // Update existing status
        const updateFields: string[] = [];
        const values: any[] = [];
        let paramIndex = 1;

        if (data.status !== undefined) {
          updateFields.push(`status = $${paramIndex++}`);
          values.push(data.status);
        }

        if (data.attemptCount !== undefined) {
          updateFields.push(`attempt_count = $${paramIndex++}`);
          values.push(data.attemptCount);
        } else if (data.status === 'attempted' || data.status === 'solved') {
          // Increment attempt count if status changed to attempted or solved
          updateFields.push(`attempt_count = attempt_count + 1`);
        }

        if (data.bestSubmissionId !== undefined) {
          updateFields.push(`best_submission_id = $${paramIndex++}`);
          values.push(data.bestSubmissionId);
        }

        if (data.firstAttemptedAt !== undefined) {
          updateFields.push(`first_attempted_at = $${paramIndex++}`);
          values.push(data.firstAttemptedAt);
        } else if (data.status === 'attempted' && !existing.firstAttemptedAt) {
          // Set first_attempted_at if not already set
          updateFields.push(`first_attempted_at = CURRENT_TIMESTAMP`);
        }

        if (data.solvedAt !== undefined) {
          updateFields.push(`solved_at = $${paramIndex++}`);
          values.push(data.solvedAt);
        } else if (data.status === 'solved' && !existing.solvedAt) {
          // Set solved_at if status changed to solved
          updateFields.push(`solved_at = CURRENT_TIMESTAMP`);
        }

        if (data.lastAttemptedAt !== undefined) {
          updateFields.push(`last_attempted_at = $${paramIndex++}`);
          values.push(data.lastAttemptedAt);
        } else if (data.status === 'attempted' || data.status === 'solved') {
          // Update last_attempted_at
          updateFields.push(`last_attempted_at = CURRENT_TIMESTAMP`);
        }

        // Always update updated_at
        updateFields.push(`updated_at = CURRENT_TIMESTAMP`);

        values.push(existing.id);

        const queryText = `
          UPDATE submissions.user_problem_status 
          SET ${updateFields.join(', ')}
          WHERE id = $${paramIndex}
          RETURNING *
        `;

        const result = await query(queryText, values);
        return mapUserProblemStatusRowToUserProblemStatus(result.rows[0] as UserProblemStatusRow);
      } else {
        // Create new status
        const row = mapCreateUserProblemStatusDataToRow(data);
        
        const result = await query(
          `INSERT INTO submissions.user_problem_status (
            user_id, problem_id, status, attempt_count,
            best_submission_id, first_attempted_at, solved_at, last_attempted_at
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
          RETURNING *`,
          [
            row.user_id,
            row.problem_id,
            row.status,
            row.attempt_count,
            row.best_submission_id || null,
            row.first_attempted_at || null,
            row.solved_at || null,
            row.last_attempted_at || null,
          ]
        );

        return mapUserProblemStatusRowToUserProblemStatus(result.rows[0] as UserProblemStatusRow);
      }
    } catch (error: any) {
      logger.error('Error creating/updating user problem status:', error);
      throw new Error(`Failed to create/update user problem status: ${error.message}`);
    }
  }
}

export const userProblemStatusRepository = new UserProblemStatusRepository();



