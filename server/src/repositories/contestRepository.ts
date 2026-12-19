/**
 * Contest Repository - Data Access Layer
 * 
 * Direct PostgreSQL queries for contests.contests table
 */

import { query } from '@/config/database';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';
import {
  ContestRow,
  Contest,
  CreateContestData,
  UpdateContestData,
  ContestFilters,
} from '@/types/contests';
import {
  mapContestRowToContest,
  mapCreateContestDataToRow,
  mapUpdateContestDataToRow,
} from '@/models/Contest';

class ContestRepository {
  /**
   * Get all contests with optional filters
   */
  async getAll(filters?: ContestFilters): Promise<Contest[]> {
    try {
      // Company exams (company_id set) are private to the invited students: never in the public list
      let queryText = `SELECT * FROM contests.contests WHERE company_id IS NULL`;
      const values: any[] = [];
      let paramIndex = 1;

      if (filters?.status) {
        queryText += ` AND contest_status = $${paramIndex++}`;
        values.push(filters.status);
      }

      if (filters?.type) {
        queryText += ` AND contest_type = $${paramIndex++}`;
        values.push(filters.type);
      }

      if (filters?.accessType) {
        queryText += ` AND access_type = $${paramIndex++}`;
        values.push(filters.accessType);
      }

      if (filters?.isPublic !== undefined) {
        queryText += ` AND is_public = $${paramIndex++}`;
        values.push(filters.isPublic);
      }

      // Order by start_date DESC (upcoming/live first)
      queryText += ` ORDER BY start_date DESC`;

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
      return result.rows.map((row: ContestRow) => mapContestRowToContest(row));
    } catch (error: any) {
      logger.error('Error fetching contests:', error);
      throw new Error(`Failed to fetch contests: ${error.message}`);
    }
  }

  /**
   * Get contest by ID
   */
  async getById(id: string): Promise<Contest | null> {
    try {
      const result = await query(
        'SELECT * FROM contests.contests WHERE id = $1',
        [id]
      );

      if (result.rows.length === 0) {
        return null;
      }

      return mapContestRowToContest(result.rows[0] as ContestRow);
    } catch (error: any) {
      logger.error('Error fetching contest by ID:', error);
      throw new Error(`Failed to fetch contest: ${error.message}`);
    }
  }

  /**
   * Get contest by slug
   */
  async getBySlug(slug: string): Promise<Contest | null> {
    try {
      const result = await query(
        'SELECT * FROM contests.contests WHERE contest_slug = $1',
        [slug]
      );

      if (result.rows.length === 0) {
        return null;
      }

      return mapContestRowToContest(result.rows[0] as ContestRow);
    } catch (error: any) {
      logger.error('Error fetching contest by slug:', error);
      throw new Error(`Failed to fetch contest: ${error.message}`);
    }
  }

  /**
   * Get upcoming contests
   */
  async getUpcoming(): Promise<Contest[]> {
    try {
      const result = await query(
        `SELECT * FROM contests.contests 
         WHERE contest_status = 'upcoming' AND start_date > CURRENT_TIMESTAMP
         ORDER BY start_date ASC`,
        []
      );

      return result.rows.map((row: ContestRow) => mapContestRowToContest(row));
    } catch (error: any) {
      logger.error('Error fetching upcoming contests:', error);
      throw new Error(`Failed to fetch upcoming contests: ${error.message}`);
    }
  }

  /**
   * Get live contests
   */
  async getLive(): Promise<Contest[]> {
    try {
      const result = await query(
        `SELECT * FROM contests.contests 
         WHERE contest_status = 'live' 
           AND start_date <= CURRENT_TIMESTAMP 
           AND end_date >= CURRENT_TIMESTAMP
         ORDER BY start_date DESC`,
        []
      );

      return result.rows.map((row: ContestRow) => mapContestRowToContest(row));
    } catch (error: any) {
      logger.error('Error fetching live contests:', error);
      throw new Error(`Failed to fetch live contests: ${error.message}`);
    }
  }

  /**
   * Get past contests
   */
  async getPast(): Promise<Contest[]> {
    try {
      const result = await query(
        `SELECT * FROM contests.contests 
         WHERE contest_status = 'ended' OR end_date < CURRENT_TIMESTAMP
         ORDER BY end_date DESC`,
        []
      );

      return result.rows.map((row: ContestRow) => mapContestRowToContest(row));
    } catch (error: any) {
      logger.error('Error fetching past contests:', error);
      throw new Error(`Failed to fetch past contests: ${error.message}`);
    }
  }

  /**
   * Create new contest
   */
  async create(data: CreateContestData): Promise<Contest> {
    try {
      const row = mapCreateContestDataToRow(data);
      
      const result = await query(
        `INSERT INTO contests.contests (
          contest_name, contest_slug, contest_description,
          start_date, end_date, duration_minutes,
          contest_type, contest_status,
          registration_required, registration_deadline, max_participants,
          contest_rules, prizes_info,
          leaderboard_type, penalty_per_wrong_submission,
          is_public, access_type, created_by
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18)
        RETURNING *`,
        [
          row.contest_name,
          row.contest_slug,
          row.contest_description,
          row.start_date,
          row.end_date,
          row.duration_minutes,
          row.contest_type,
          row.contest_status,
          row.registration_required,
          row.registration_deadline,
          row.max_participants,
          row.contest_rules,
          row.prizes_info,
          row.leaderboard_type,
          row.penalty_per_wrong_submission,
          row.is_public,
          row.access_type,
          row.created_by,
        ]
      );

      return mapContestRowToContest(result.rows[0] as ContestRow);
    } catch (error: any) {
      logger.error('Error creating contest:', error);
      throw new Error(`Failed to create contest: ${error.message}`);
    }
  }

  /**
   * Update contest
   */
  async update(id: string, data: UpdateContestData): Promise<Contest> {
    try {
      const row = mapUpdateContestDataToRow(data);
      const fields: string[] = [];
      const values: any[] = [];
      let paramIndex = 1;

      Object.entries(row).forEach(([key, value]) => {
        fields.push(`${key} = $${paramIndex++}`);
        values.push(value);
      });

      if (fields.length === 0) {
        // No fields to update, return existing contest
        return await this.getById(id) as Contest;
      }

      // Always update updated_at
      fields.push(`updated_at = CURRENT_TIMESTAMP`);

      values.push(id);
      const queryText = `
        UPDATE contests.contests 
        SET ${fields.join(', ')}
        WHERE id = $${paramIndex}
        RETURNING *
      `;

      const result = await query(queryText, values);

      if (result.rows.length === 0) {
        throw new Error('Contest not found');
      }

      return mapContestRowToContest(result.rows[0] as ContestRow);
    } catch (error: any) {
      logger.error('Error updating contest:', error);
      throw new Error(`Failed to update contest: ${error.message}`);
    }
  }

  /**
   * Soft delete contest (update status to cancelled)
   */
  async softDelete(id: string): Promise<void> {
    try {
      await query(
        `UPDATE contests.contests 
         SET contest_status = 'cancelled', updated_at = CURRENT_TIMESTAMP
         WHERE id = $1`,
        [id]
      );
    } catch (error: any) {
      logger.error('Error soft deleting contest:', error);
      throw new Error(`Failed to delete contest: ${error.message}`);
    }
  }
}

export const contestRepository = new ContestRepository();



