/**
 * Mock Interview Problem Repository - Data Access Layer
 * 
 * Direct PostgreSQL queries for interviews.mock_interview_problems table
 */

import { query } from '@/config/database';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';
import {
  MockInterviewProblemRow,
  MockInterviewProblem,
} from '@/types/interviews';
import { mapMockInterviewProblemRowToMockInterviewProblem } from '@/models/MockInterview';

class MockInterviewProblemRepository {
  /**
   * Get problems by interview ID
   */
  async getByInterviewId(interviewId: string): Promise<MockInterviewProblem[]> {
    try {
      const result = await query(
        'SELECT * FROM interviews.mock_interview_problems WHERE interview_id = $1 ORDER BY problem_order ASC',
        [interviewId]
      );

      return result.rows.map((row: MockInterviewProblemRow) => mapMockInterviewProblemRowToMockInterviewProblem(row));
    } catch (error: any) {
      logger.error('Error fetching interview problems:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch interview problems',
      };
    }
  }

  /**
   * Add problem to interview
   */
  async addProblemToInterview(interviewId: string, problemId: string, order: number): Promise<MockInterviewProblem> {
    try {
      const result = await query(
        `INSERT INTO interviews.mock_interview_problems (
          interview_id, problem_id, problem_order, time_limit_minutes, is_required
        )
        VALUES ($1, $2, $3, $4, $5)
        RETURNING *`,
        [interviewId, problemId, order, null, true]
      );

      return mapMockInterviewProblemRowToMockInterviewProblem(result.rows[0] as MockInterviewProblemRow);
    } catch (error: any) {
      logger.error('Error adding problem to interview:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to add problem to interview',
      };
    }
  }

  /**
   * Remove problem from interview
   */
  async removeProblemFromInterview(interviewId: string, problemId: string): Promise<void> {
    try {
      const result = await query(
        'DELETE FROM interviews.mock_interview_problems WHERE interview_id = $1 AND problem_id = $2',
        [interviewId, problemId]
      );

      if (result.rowCount === 0) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Problem not found in interview',
        };
      }
    } catch (error: any) {
      logger.error('Error removing problem from interview:', error);
      if (error.statusCode) {
        throw error;
      }
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to remove problem from interview',
      };
    }
  }
}

export const mockInterviewProblemRepository = new MockInterviewProblemRepository();



