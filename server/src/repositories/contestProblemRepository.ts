/**
 * Contest Problem Repository - Data Access Layer
 * 
 * Direct PostgreSQL queries for contests.contest_problems table
 */

import { query } from '@/config/database';
import logger from '@/utils/logger';
import {
  ContestProblemRow,
  ContestProblem,
  CreateContestProblemData,
} from '@/types/contests';
import {
  mapContestProblemRowToContestProblem,
  mapCreateContestProblemDataToRow,
} from '@/models/Contest';

class ContestProblemRepository {
  /**
   * Get problems by contest ID
   */
  async getByContestId(contestId: string): Promise<ContestProblem[]> {
    try {
      const result = await query(
        `SELECT * FROM contests.contest_problems 
         WHERE contest_id = $1
         ORDER BY problem_order ASC`,
        [contestId]
      );

      return result.rows.map((row: ContestProblemRow) => mapContestProblemRowToContestProblem(row));
    } catch (error: any) {
      logger.error('Error fetching contest problems:', error);
      throw new Error(`Failed to fetch contest problems: ${error.message}`);
    }
  }

  /**
   * Add problem to contest
   */
  async addProblemToContest(
    contestId: string,
    problemId: string,
    order: number,
    points: number = 100
  ): Promise<ContestProblem> {
    try {
      const data: CreateContestProblemData = {
        contestId,
        problemId,
        problemOrder: order,
        problemPoints: points,
      };

      const row = mapCreateContestProblemDataToRow(data);
      
      const result = await query(
        `INSERT INTO contests.contest_problems (
          contest_id, problem_id, problem_order, problem_points, is_visible
        ) VALUES ($1, $2, $3, $4, $5)
        RETURNING *`,
        [
          row.contest_id,
          row.problem_id,
          row.problem_order,
          row.problem_points,
          row.is_visible,
        ]
      );

      return mapContestProblemRowToContestProblem(result.rows[0] as ContestProblemRow);
    } catch (error: any) {
      logger.error('Error adding problem to contest:', error);
      throw new Error(`Failed to add problem to contest: ${error.message}`);
    }
  }

  /**
   * Remove problem from contest
   */
  async removeProblemFromContest(contestId: string, problemId: string): Promise<void> {
    try {
      await query(
        'DELETE FROM contests.contest_problems WHERE contest_id = $1 AND problem_id = $2',
        [contestId, problemId]
      );
    } catch (error: any) {
      logger.error('Error removing problem from contest:', error);
      throw new Error(`Failed to remove problem from contest: ${error.message}`);
    }
  }

  /**
   * Get problem by contest and order
   */
  async getByContestAndOrder(contestId: string, order: number): Promise<ContestProblem | null> {
    try {
      const result = await query(
        'SELECT * FROM contests.contest_problems WHERE contest_id = $1 AND problem_order = $2',
        [contestId, order]
      );

      if (result.rows.length === 0) {
        return null;
      }

      return mapContestProblemRowToContestProblem(result.rows[0] as ContestProblemRow);
    } catch (error: any) {
      logger.error('Error fetching contest problem:', error);
      throw new Error(`Failed to fetch contest problem: ${error.message}`);
    }
  }
}

export const contestProblemRepository = new ContestProblemRepository();



