/**
 * Contest Submission Repository - Data Access Layer
 * 
 * Direct PostgreSQL queries for contests.contest_submissions table
 */

import { query } from '@/config/database';
import logger from '@/utils/logger';
import {
  ContestSubmissionRow,
  ContestSubmission,
  CreateContestSubmissionData,
} from '@/types/contests';
import {
  mapContestSubmissionRowToContestSubmission,
  mapCreateContestSubmissionDataToRow,
} from '@/models/Contest';

class ContestSubmissionRepository {
  /**
   * Get submissions by contest ID
   */
  async getByContestId(contestId: string): Promise<ContestSubmission[]> {
    try {
      const result = await query(
        `SELECT * FROM contests.contest_submissions 
         WHERE contest_id = $1
         ORDER BY submission_time ASC`,
        [contestId]
      );

      return result.rows.map((row: ContestSubmissionRow) => mapContestSubmissionRowToContestSubmission(row));
    } catch (error: any) {
      logger.error('Error fetching contest submissions:', error);
      throw new Error(`Failed to fetch contest submissions: ${error.message}`);
    }
  }

  /**
   * Get submissions by participant ID
   */
  async getByParticipantId(participantId: string): Promise<ContestSubmission[]> {
    try {
      const result = await query(
        `SELECT * FROM contests.contest_submissions 
         WHERE participant_id = $1
         ORDER BY submission_time ASC`,
        [participantId]
      );

      return result.rows.map((row: ContestSubmissionRow) => mapContestSubmissionRowToContestSubmission(row));
    } catch (error: any) {
      logger.error('Error fetching participant submissions:', error);
      throw new Error(`Failed to fetch participant submissions: ${error.message}`);
    }
  }

  /**
   * Create contest submission
   */
  async create(data: CreateContestSubmissionData): Promise<ContestSubmission> {
    try {
      const row = mapCreateContestSubmissionDataToRow(data);
      
      const result = await query(
        `INSERT INTO contests.contest_submissions (
          contest_id, participant_id, problem_id, submission_id,
          submission_time, minutes_from_start,
          is_accepted, penalty_minutes, points_earned
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        RETURNING *`,
        [
          row.contest_id,
          row.participant_id,
          row.problem_id,
          row.submission_id,
          row.submission_time,
          row.minutes_from_start,
          row.is_accepted,
          row.penalty_minutes,
          row.points_earned,
        ]
      );

      return mapContestSubmissionRowToContestSubmission(result.rows[0] as ContestSubmissionRow);
    } catch (error: any) {
      logger.error('Error creating contest submission:', error);
      throw new Error(`Failed to create contest submission: ${error.message}`);
    }
  }

  /**
   * Get submissions by contest and problem
   */
  async getByContestAndProblem(contestId: string, problemId: string): Promise<ContestSubmission[]> {
    try {
      const result = await query(
        `SELECT * FROM contests.contest_submissions 
         WHERE contest_id = $1 AND problem_id = $2
         ORDER BY submission_time ASC`,
        [contestId, problemId]
      );

      return result.rows.map((row: ContestSubmissionRow) => mapContestSubmissionRowToContestSubmission(row));
    } catch (error: any) {
      logger.error('Error fetching contest problem submissions:', error);
      throw new Error(`Failed to fetch contest problem submissions: ${error.message}`);
    }
  }
}

export const contestSubmissionRepository = new ContestSubmissionRepository();



