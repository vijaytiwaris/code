/**
 * Test Case Repository - Data Access Layer
 * 
 * Direct PostgreSQL queries for problems.test_cases table
 */

import { query } from '@/config/database';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';
import {
  TestCaseRow,
  TestCase,
  CreateTestCaseData,
  UpdateTestCaseData,
} from '@/types/problems';
import { mapTestCaseRowToTestCase } from '@/models/Problem';

class TestCaseRepository {
  /**
   * Get test cases by problem ID
   */
  async getByProblemId(problemId: string): Promise<TestCase[]> {
    try {
      const result = await query(
        `SELECT * FROM problems.test_cases 
         WHERE problem_id = $1
         ORDER BY display_order ASC, created_at ASC`,
        [problemId]
      );

      return result.rows.map((row) => mapTestCaseRowToTestCase(row as TestCaseRow));
    } catch (error: any) {
      logger.error('Get test cases by problem ID error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch test cases',
      };
    }
  }

  /**
   * Get test case by ID
   */
  async getById(id: string): Promise<TestCase | null> {
    try {
      const result = await query(
        `SELECT * FROM problems.test_cases WHERE id = $1`,
        [id]
      );

      if (result.rows.length === 0) {
        return null;
      }

      return mapTestCaseRowToTestCase(result.rows[0] as TestCaseRow);
    } catch (error: any) {
      logger.error('Get test case by ID error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch test case',
      };
    }
  }

  /**
   * Create test case
   */
  async create(data: CreateTestCaseData): Promise<TestCase> {
    try {
      const result = await query(
        `INSERT INTO problems.test_cases 
         (problem_id, test_case_type, input_data, expected_output, 
          execution_time_limit, memory_limit, test_case_weight, display_order)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
         RETURNING *`,
        [
          data.problemId,
          data.testCaseType,
          data.inputData,
          data.expectedOutput,
          data.executionTimeLimit || null,
          data.memoryLimit || null,
          data.testCaseWeight || 1,
          data.displayOrder || 0,
        ]
      );

      return mapTestCaseRowToTestCase(result.rows[0] as TestCaseRow);
    } catch (error: any) {
      logger.error('Create test case error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to create test case',
      };
    }
  }

  /**
   * Update test case
   */
  async update(id: string, data: UpdateTestCaseData): Promise<TestCase> {
    try {
      const updates: string[] = [];
      const values: any[] = [];
      let paramIndex = 1;

      if (data.testCaseType !== undefined) {
        updates.push(`test_case_type = $${paramIndex++}`);
        values.push(data.testCaseType);
      }
      if (data.inputData !== undefined) {
        updates.push(`input_data = $${paramIndex++}`);
        values.push(data.inputData);
      }
      if (data.expectedOutput !== undefined) {
        updates.push(`expected_output = $${paramIndex++}`);
        values.push(data.expectedOutput);
      }
      if (data.executionTimeLimit !== undefined) {
        updates.push(`execution_time_limit = $${paramIndex++}`);
        values.push(data.executionTimeLimit || null);
      }
      if (data.memoryLimit !== undefined) {
        updates.push(`memory_limit = $${paramIndex++}`);
        values.push(data.memoryLimit || null);
      }
      if (data.testCaseWeight !== undefined) {
        updates.push(`test_case_weight = $${paramIndex++}`);
        values.push(data.testCaseWeight);
      }
      if (data.displayOrder !== undefined) {
        updates.push(`display_order = $${paramIndex++}`);
        values.push(data.displayOrder);
      }

      if (updates.length === 0) {
        const existing = await this.getById(id);
        if (!existing) {
          throw {
            statusCode: HttpStatus.NOT_FOUND,
            message: 'Test case not found',
          };
        }
        return existing;
      }

      updates.push(`updated_at = CURRENT_TIMESTAMP`);
      values.push(id);

      const result = await query(
        `UPDATE problems.test_cases 
         SET ${updates.join(', ')}
         WHERE id = $${paramIndex}
         RETURNING *`,
        values
      );

      if (result.rows.length === 0) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Test case not found',
        };
      }

      return mapTestCaseRowToTestCase(result.rows[0] as TestCaseRow);
    } catch (error: any) {
      logger.error('Update test case error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to update test case',
      };
    }
  }

  /**
   * Delete test case
   */
  async delete(id: string): Promise<void> {
    try {
      const result = await query(
        `DELETE FROM problems.test_cases WHERE id = $1`,
        [id]
      );

      if (result.rowCount === 0) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Test case not found',
        };
      }
    } catch (error: any) {
      logger.error('Delete test case error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to delete test case',
      };
    }
  }
}

export const testCaseRepository = new TestCaseRepository();



