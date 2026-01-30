/**
 * Mock Interview Repository - Data Access Layer
 * 
 * Direct PostgreSQL queries for interviews.mock_interviews table
 */

import { query } from '@/config/database';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';
import {
  MockInterviewRow,
  MockInterview,
  CreateMockInterviewData,
  UpdateMockInterviewData,
  InterviewFilters,
} from '@/types/interviews';
import {
  mapMockInterviewRowToMockInterview,
  mapCreateMockInterviewDataToRow,
  mapUpdateMockInterviewDataToRow,
} from '@/models/MockInterview';

class MockInterviewRepository {
  /**
   * Get all interviews with optional filters
   */
  async getAll(filters?: InterviewFilters): Promise<MockInterview[]> {
    try {
      let queryText = `SELECT * FROM interviews.mock_interviews WHERE is_active = true`;
      const values: any[] = [];
      let paramIndex = 1;

      if (filters?.interviewType) {
        queryText += ` AND interview_type = $${paramIndex++}`;
        values.push(filters.interviewType);
      }

      if (filters?.difficultyLevel) {
        queryText += ` AND difficulty_level = $${paramIndex++}`;
        values.push(filters.difficultyLevel);
      }

      if (filters?.interviewMode) {
        queryText += ` AND interview_mode = $${paramIndex++}`;
        values.push(filters.interviewMode);
      }

      if (filters?.isPremium !== undefined) {
        queryText += ` AND is_premium = $${paramIndex++}`;
        values.push(filters.isPremium);
      }

      if (filters?.companyId) {
        queryText += ` AND company_id = $${paramIndex++}`;
        values.push(filters.companyId);
      }

      queryText += ` ORDER BY created_at DESC`;

      const result = await query(queryText, values);
      return result.rows.map((row: MockInterviewRow) => mapMockInterviewRowToMockInterview(row));
    } catch (error: any) {
      logger.error('Error fetching mock interviews:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch mock interviews',
      };
    }
  }

  /**
   * Get interview by ID
   */
  async getById(id: string): Promise<MockInterview | null> {
    try {
      const result = await query(
        'SELECT * FROM interviews.mock_interviews WHERE id = $1',
        [id]
      );

      if (result.rows.length === 0) {
        return null;
      }

      return mapMockInterviewRowToMockInterview(result.rows[0] as MockInterviewRow);
    } catch (error: any) {
      logger.error('Error fetching mock interview by ID:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch mock interview',
      };
    }
  }

  /**
   * Get interviews by type
   */
  async getByType(interviewType: string): Promise<MockInterview[]> {
    try {
      const result = await query(
        'SELECT * FROM interviews.mock_interviews WHERE interview_type = $1 AND is_active = true ORDER BY created_at DESC',
        [interviewType]
      );

      return result.rows.map((row: MockInterviewRow) => mapMockInterviewRowToMockInterview(row));
    } catch (error: any) {
      logger.error('Error fetching mock interviews by type:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch mock interviews',
      };
    }
  }

  /**
   * Create new interview
   */
  async create(data: CreateMockInterviewData): Promise<MockInterview> {
    try {
      const row = mapCreateMockInterviewDataToRow(data);
      const result = await query(
        `INSERT INTO interviews.mock_interviews (
          interview_name, interview_type, duration_minutes, difficulty_level,
          company_id, interview_mode, is_premium, description, is_active, created_by
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
        RETURNING *`,
        [
          row.interview_name,
          row.interview_type,
          row.duration_minutes,
          row.difficulty_level,
          row.company_id,
          row.interview_mode,
          row.is_premium,
          row.description,
          row.is_active,
          row.created_by,
        ]
      );

      return mapMockInterviewRowToMockInterview(result.rows[0] as MockInterviewRow);
    } catch (error: any) {
      logger.error('Error creating mock interview:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to create mock interview',
      };
    }
  }

  /**
   * Update interview
   */
  async update(id: string, data: UpdateMockInterviewData): Promise<MockInterview> {
    try {
      const updateRow = mapUpdateMockInterviewDataToRow(data);
      const setClause: string[] = [];
      const values: any[] = [];
      let paramIndex = 1;

      Object.entries(updateRow).forEach(([key, value]) => {
        if (value !== undefined) {
          setClause.push(`${key} = $${paramIndex++}`);
          values.push(value);
        }
      });

      if (setClause.length === 0) {
        const existing = await this.getById(id);
        if (!existing) {
          throw {
            statusCode: HttpStatus.NOT_FOUND,
            message: 'Mock interview not found',
          };
        }
        return existing;
      }

      setClause.push(`updated_at = CURRENT_TIMESTAMP`);
      values.push(id);

      const result = await query(
        `UPDATE interviews.mock_interviews
        SET ${setClause.join(', ')}
        WHERE id = $${paramIndex}
        RETURNING *`,
        values
      );

      if (result.rows.length === 0) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Mock interview not found',
        };
      }

      return mapMockInterviewRowToMockInterview(result.rows[0] as MockInterviewRow);
    } catch (error: any) {
      logger.error('Error updating mock interview:', error);
      if (error.statusCode) {
        throw error;
      }
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to update mock interview',
      };
    }
  }

  /**
   * Soft delete interview (set is_active = false)
   */
  async softDelete(id: string): Promise<void> {
    try {
      const result = await query(
        'UPDATE interviews.mock_interviews SET is_active = false, updated_at = CURRENT_TIMESTAMP WHERE id = $1',
        [id]
      );

      if (result.rowCount === 0) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Mock interview not found',
        };
      }
    } catch (error: any) {
      logger.error('Error soft deleting mock interview:', error);
      if (error.statusCode) {
        throw error;
      }
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to delete mock interview',
      };
    }
  }
}

export const mockInterviewRepository = new MockInterviewRepository();



