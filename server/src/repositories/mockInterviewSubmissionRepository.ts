/**
 * Mock Interview Submission Repository - Data Access Layer
 * 
 * Direct PostgreSQL queries for interviews.mock_interview_submissions table
 */

import { query } from '@/config/database';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';
import {
  MockInterviewSubmissionRow,
  MockInterviewSubmission,
  CreateMockInterviewSubmissionData,
} from '@/types/interviews';
import {
  mapMockInterviewSubmissionRowToMockInterviewSubmission,
  mapCreateMockInterviewSubmissionDataToRow,
} from '@/models/MockInterview';

class MockInterviewSubmissionRepository {
  /**
   * Get submissions by interview ID
   */
  async getByInterviewId(interviewId: string): Promise<MockInterviewSubmission[]> {
    try {
      const result = await query(
        `SELECT mis.* FROM interviews.mock_interview_submissions mis
        INNER JOIN interviews.user_mock_interviews umi ON mis.user_interview_id = umi.id
        WHERE umi.interview_id = $1
        ORDER BY mis.problem_order ASC, mis.created_at ASC`,
        [interviewId]
      );

      return result.rows.map((row: MockInterviewSubmissionRow) => mapMockInterviewSubmissionRowToMockInterviewSubmission(row));
    } catch (error: any) {
      logger.error('Error fetching interview submissions:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch interview submissions',
      };
    }
  }

  /**
   * Get submissions by user interview ID
   */
  async getByUserInterviewId(userInterviewId: string): Promise<MockInterviewSubmission[]> {
    try {
      const result = await query(
        'SELECT * FROM interviews.mock_interview_submissions WHERE user_interview_id = $1 ORDER BY problem_order ASC, created_at ASC',
        [userInterviewId]
      );

      return result.rows.map((row: MockInterviewSubmissionRow) => mapMockInterviewSubmissionRowToMockInterviewSubmission(row));
    } catch (error: any) {
      logger.error('Error fetching user interview submissions:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch user interview submissions',
      };
    }
  }

  /**
   * Create submission
   */
  async create(data: CreateMockInterviewSubmissionData): Promise<MockInterviewSubmission> {
    try {
      const row = mapCreateMockInterviewSubmissionDataToRow(data);
      const result = await query(
        `INSERT INTO interviews.mock_interview_submissions (
          user_interview_id, problem_id, submission_id, problem_order,
          time_taken_minutes, is_solved, code_quality_score
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7)
        RETURNING *`,
        [
          row.user_interview_id,
          row.problem_id,
          row.submission_id,
          row.problem_order,
          row.time_taken_minutes,
          row.is_solved,
          row.code_quality_score,
        ]
      );

      return mapMockInterviewSubmissionRowToMockInterviewSubmission(result.rows[0] as MockInterviewSubmissionRow);
    } catch (error: any) {
      logger.error('Error creating interview submission:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to create interview submission',
      };
    }
  }
}

export const mockInterviewSubmissionRepository = new MockInterviewSubmissionRepository();



