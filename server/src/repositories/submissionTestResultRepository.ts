/**
 * Submission Test Result Repository - Data Access Layer
 * 
 * Direct PostgreSQL queries for submissions.submission_test_results table
 */

import { query } from '@/config/database';
import logger from '@/utils/logger';
import {
  SubmissionTestResultRow,
  SubmissionTestResult,
  CreateTestResultData,
} from '@/types/submissions';
import {
  mapTestResultRowToTestResult,
  mapCreateTestResultDataToRow,
} from '@/models/Submission';

class SubmissionTestResultRepository {
  /**
   * Get test results by submission ID
   */
  async getBySubmissionId(submissionId: string): Promise<SubmissionTestResult[]> {
    try {
      const result = await query(
        'SELECT * FROM submissions.submission_test_results WHERE submission_id = $1 ORDER BY created_at ASC',
        [submissionId]
      );

      return result.rows.map((row: SubmissionTestResultRow) => mapTestResultRowToTestResult(row));
    } catch (error: any) {
      logger.error('Error fetching test results by submission ID:', error);
      throw new Error(`Failed to fetch test results: ${error.message}`);
    }
  }

  /**
   * Create test result
   */
  async create(data: CreateTestResultData): Promise<SubmissionTestResult> {
    try {
      const row = mapCreateTestResultDataToRow(data);
      
      const result = await query(
        `INSERT INTO submissions.submission_test_results (
          submission_id, test_case_id, execution_status,
          execution_time, memory_used, actual_output, error_message
        ) VALUES ($1, $2, $3, $4, $5, $6, $7)
        RETURNING *`,
        [
          row.submission_id,
          row.test_case_id,
          row.execution_status,
          row.execution_time,
          row.memory_used,
          row.actual_output,
          row.error_message,
        ]
      );

      return mapTestResultRowToTestResult(result.rows[0] as SubmissionTestResultRow);
    } catch (error: any) {
      logger.error('Error creating test result:', error);
      throw new Error(`Failed to create test result: ${error.message}`);
    }
  }

  /**
   * Create multiple test results in a transaction
   */
  async createBatch(data: CreateTestResultData[]): Promise<SubmissionTestResult[]> {
    try {
      const results: SubmissionTestResult[] = [];
      
      for (const item of data) {
        const result = await this.create(item);
        results.push(result);
      }

      return results;
    } catch (error: any) {
      logger.error('Error creating batch test results:', error);
      throw new Error(`Failed to create batch test results: ${error.message}`);
    }
  }
}

export const submissionTestResultRepository = new SubmissionTestResultRepository();



