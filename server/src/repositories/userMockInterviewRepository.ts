/**
 * User Mock Interview Repository - Data Access Layer
 * 
 * Direct PostgreSQL queries for interviews.user_mock_interviews table
 */

import { query } from '@/config/database';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';
import {
  UserMockInterviewRow,
  UserMockInterview,
} from '@/types/interviews';
import { mapUserMockInterviewRowToUserMockInterview } from '@/models/MockInterview';

class UserMockInterviewRepository {
  /**
   * Get interviews by user ID
   */
  async getByUserId(userId: string): Promise<UserMockInterview[]> {
    try {
      const result = await query(
        'SELECT * FROM interviews.user_mock_interviews WHERE user_id = $1 ORDER BY created_at DESC',
        [userId]
      );

      return result.rows.map((row: UserMockInterviewRow) => mapUserMockInterviewRowToUserMockInterview(row));
    } catch (error: any) {
      logger.error('Error fetching user mock interviews:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch user mock interviews',
      };
    }
  }

  /**
   * Get interview by ID
   */
  async getById(id: string): Promise<UserMockInterview | null> {
    try {
      const result = await query(
        'SELECT * FROM interviews.user_mock_interviews WHERE id = $1',
        [id]
      );

      if (result.rows.length === 0) {
        return null;
      }

      return mapUserMockInterviewRowToUserMockInterview(result.rows[0] as UserMockInterviewRow);
    } catch (error: any) {
      logger.error('Error fetching user mock interview by ID:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch user mock interview',
      };
    }
  }

  /**
   * Start interview
   */
  async startInterview(userId: string, interviewId: string): Promise<UserMockInterview> {
    try {
      // Check if there's an existing in_progress interview
      const existingResult = await query(
        `SELECT * FROM interviews.user_mock_interviews 
        WHERE user_id = $1 AND interview_id = $2 AND session_status = 'in_progress'`,
        [userId, interviewId]
      );

      if (existingResult.rows.length > 0) {
        return mapUserMockInterviewRowToUserMockInterview(existingResult.rows[0] as UserMockInterviewRow);
      }

      // Get total problems count
      const problemsResult = await query(
        'SELECT COUNT(*) as count FROM interviews.mock_interview_problems WHERE interview_id = $1',
        [interviewId]
      );
      const totalProblems = parseInt(problemsResult.rows[0]?.count || '0', 10);

      // Create new interview session
      const result = await query(
        `INSERT INTO interviews.user_mock_interviews (
          user_id, interview_id, session_status, started_at, total_problems
        )
        VALUES ($1, $2, 'in_progress', CURRENT_TIMESTAMP, $3)
        RETURNING *`,
        [userId, interviewId, totalProblems]
      );

      return mapUserMockInterviewRowToUserMockInterview(result.rows[0] as UserMockInterviewRow);
    } catch (error: any) {
      logger.error('Error starting interview:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to start interview',
      };
    }
  }

  /**
   * Complete interview
   */
  async completeInterview(id: string, endTime: Date): Promise<UserMockInterview> {
    try {
      const interview = await this.getById(id);
      if (!interview) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Interview session not found',
        };
      }

      if (!interview.startedAt) {
        throw {
          statusCode: HttpStatus.BAD_REQUEST,
          message: 'Interview has not been started',
        };
      }

      // Calculate duration
      const durationMs = endTime.getTime() - interview.startedAt.getTime();
      const durationMinutes = Math.floor(durationMs / 60000);

      // Count solved problems
      const submissionsResult = await query(
        `SELECT COUNT(*) as count FROM interviews.mock_interview_submissions 
        WHERE user_interview_id = $1 AND is_solved = true`,
        [id]
      );
      const problemsSolved = parseInt(submissionsResult.rows[0]?.count || '0', 10);

      const result = await query(
        `UPDATE interviews.user_mock_interviews
        SET session_status = 'completed',
            completed_at = $1,
            duration_minutes = $2,
            problems_solved = $3,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $4
        RETURNING *`,
        [endTime, durationMinutes, problemsSolved, id]
      );

      return mapUserMockInterviewRowToUserMockInterview(result.rows[0] as UserMockInterviewRow);
    } catch (error: any) {
      logger.error('Error completing interview:', error);
      if (error.statusCode) {
        throw error;
      }
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to complete interview',
      };
    }
  }
}

export const userMockInterviewRepository = new UserMockInterviewRepository();



