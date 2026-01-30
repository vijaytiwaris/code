/**
 * Mock Interview Feedback Repository - Data Access Layer
 * 
 * Direct PostgreSQL queries for interviews.mock_interview_feedback table
 */

import { query } from '@/config/database';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';
import {
  MockInterviewFeedbackRow,
  MockInterviewFeedback,
  CreateFeedbackData,
} from '@/types/interviews';
import {
  mapMockInterviewFeedbackRowToMockInterviewFeedback,
  mapCreateFeedbackDataToRow,
} from '@/models/MockInterview';

class MockInterviewFeedbackRepository {
  /**
   * Get feedback by interview ID (user_interview_id)
   */
  async getByInterviewId(userInterviewId: string): Promise<MockInterviewFeedback | null> {
    try {
      const result = await query(
        'SELECT * FROM interviews.mock_interview_feedback WHERE user_interview_id = $1',
        [userInterviewId]
      );

      if (result.rows.length === 0) {
        return null;
      }

      return mapMockInterviewFeedbackRowToMockInterviewFeedback(result.rows[0] as MockInterviewFeedbackRow);
    } catch (error: any) {
      logger.error('Error fetching interview feedback:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch interview feedback',
      };
    }
  }

  /**
   * Create feedback
   */
  async create(data: CreateFeedbackData): Promise<MockInterviewFeedback> {
    try {
      const row = mapCreateFeedbackDataToRow(data);
      const result = await query(
        `INSERT INTO interviews.mock_interview_feedback (
          user_interview_id, performance_summary, strengths, areas_of_improvement,
          recommended_problems, recommended_topics, interview_report
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7)
        RETURNING *`,
        [
          row.user_interview_id,
          row.performance_summary,
          row.strengths,
          row.areas_of_improvement,
          row.recommended_problems,
          row.recommended_topics,
          row.interview_report,
        ]
      );

      return mapMockInterviewFeedbackRowToMockInterviewFeedback(result.rows[0] as MockInterviewFeedbackRow);
    } catch (error: any) {
      logger.error('Error creating interview feedback:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to create interview feedback',
      };
    }
  }
}

export const mockInterviewFeedbackRepository = new MockInterviewFeedbackRepository();



