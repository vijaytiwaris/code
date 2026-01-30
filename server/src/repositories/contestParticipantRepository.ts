/**
 * Contest Participant Repository - Data Access Layer
 * 
 * Direct PostgreSQL queries for contests.contest_participants table
 */

import { query } from '@/config/database';
import logger from '@/utils/logger';
import {
  ContestParticipantRow,
  ContestParticipant,
  CreateContestParticipantData,
  UpdateParticipantScoreData,
} from '@/types/contests';
import {
  mapContestParticipantRowToContestParticipant,
  mapCreateContestParticipantDataToRow,
} from '@/models/Contest';

class ContestParticipantRepository {
  /**
   * Get participants by contest ID
   */
  async getByContestId(contestId: string): Promise<ContestParticipant[]> {
    try {
      const result = await query(
        `SELECT * FROM contests.contest_participants 
         WHERE contest_id = $1
         ORDER BY rank ASC NULLS LAST, total_score DESC, total_penalty ASC`,
        [contestId]
      );

      return result.rows.map((row: ContestParticipantRow) => mapContestParticipantRowToContestParticipant(row));
    } catch (error: any) {
      logger.error('Error fetching contest participants:', error);
      throw new Error(`Failed to fetch contest participants: ${error.message}`);
    }
  }

  /**
   * Get participants by user ID
   */
  async getByUserId(userId: string): Promise<ContestParticipant[]> {
    try {
      const result = await query(
        `SELECT * FROM contests.contest_participants 
         WHERE user_id = $1
         ORDER BY registered_at DESC`,
        [userId]
      );

      return result.rows.map((row: ContestParticipantRow) => mapContestParticipantRowToContestParticipant(row));
    } catch (error: any) {
      logger.error('Error fetching user participants:', error);
      throw new Error(`Failed to fetch user participants: ${error.message}`);
    }
  }

  /**
   * Get participant by contest and user
   */
  async getByContestAndUser(contestId: string, userId: string): Promise<ContestParticipant | null> {
    try {
      const result = await query(
        'SELECT * FROM contests.contest_participants WHERE contest_id = $1 AND user_id = $2',
        [contestId, userId]
      );

      if (result.rows.length === 0) {
        return null;
      }

      return mapContestParticipantRowToContestParticipant(result.rows[0] as ContestParticipantRow);
    } catch (error: any) {
      logger.error('Error fetching contest participant:', error);
      throw new Error(`Failed to fetch contest participant: ${error.message}`);
    }
  }

  /**
   * Register user for contest
   */
  async register(contestId: string, userId: string): Promise<ContestParticipant> {
    try {
      const data: CreateContestParticipantData = {
        contestId,
        userId,
        registrationStatus: 'registered',
      };

      const row = mapCreateContestParticipantDataToRow(data);
      
      const result = await query(
        `INSERT INTO contests.contest_participants (
          contest_id, user_id, registration_status,
          registered_at, total_score, total_penalty, problems_solved
        ) VALUES ($1, $2, $3, $4, $5, $6, $7)
        RETURNING *`,
        [
          row.contest_id,
          row.user_id,
          row.registration_status,
          row.registered_at,
          row.total_score,
          row.total_penalty,
          row.problems_solved,
        ]
      );

      return mapContestParticipantRowToContestParticipant(result.rows[0] as ContestParticipantRow);
    } catch (error: any) {
      logger.error('Error registering for contest:', error);
      throw new Error(`Failed to register for contest: ${error.message}`);
    }
  }

  /**
   * Update participant score
   */
  async updateScore(participantId: string, data: UpdateParticipantScoreData): Promise<ContestParticipant> {
    try {
      const fields: string[] = [];
      const values: any[] = [];
      let paramIndex = 1;

      if (data.totalScore !== undefined) {
        fields.push(`total_score = $${paramIndex++}`);
        values.push(data.totalScore);
      }

      if (data.totalPenalty !== undefined) {
        fields.push(`total_penalty = $${paramIndex++}`);
        values.push(data.totalPenalty);
      }

      if (data.problemsSolved !== undefined) {
        fields.push(`problems_solved = $${paramIndex++}`);
        values.push(data.problemsSolved);
      }

      if (data.rank !== undefined) {
        fields.push(`rank = $${paramIndex++}`);
        values.push(data.rank);
      }

      if (data.registrationStatus !== undefined) {
        fields.push(`registration_status = $${paramIndex++}`);
        values.push(data.registrationStatus);
      }

      if (data.startedAt !== undefined) {
        fields.push(`started_at = $${paramIndex++}`);
        values.push(data.startedAt);
      }

      if (data.completedAt !== undefined) {
        fields.push(`completed_at = $${paramIndex++}`);
        values.push(data.completedAt);
      }

      if (fields.length === 0) {
        // No fields to update
        const result = await query(
          'SELECT * FROM contests.contest_participants WHERE id = $1',
          [participantId]
        );
        return mapContestParticipantRowToContestParticipant(result.rows[0] as ContestParticipantRow);
      }

      // Always update updated_at
      fields.push(`updated_at = CURRENT_TIMESTAMP`);

      values.push(participantId);
      const queryText = `
        UPDATE contests.contest_participants 
        SET ${fields.join(', ')}
        WHERE id = $${paramIndex}
        RETURNING *
      `;

      const result = await query(queryText, values);

      if (result.rows.length === 0) {
        throw new Error('Participant not found');
      }

      return mapContestParticipantRowToContestParticipant(result.rows[0] as ContestParticipantRow);
    } catch (error: any) {
      logger.error('Error updating participant score:', error);
      throw new Error(`Failed to update participant score: ${error.message}`);
    }
  }
}

export const contestParticipantRepository = new ContestParticipantRepository();



