/**
 * Bug Hunt Repository
 * 
 * Data access layer for F4 Bug Hunt Challenges and Attempts
 */

import { pool } from '@/config/database';
import logger from '@/utils/logger';

export interface BugHuntChallenge {
  id: string;
  problem_id?: string;
  title: string;
  description: string;
  buggy_code: string;
  language: string;
  bug_category: string;
  reference_failing_input: string;
  sample_tests: any[];
  hidden_tests: any[];
  reference_solution?: string;
  test_spec?: any;
  review_spec?: any;
  kind?: 'code' | 'review';
  fn_name?: string;
  difficulty: string;
  created_at: Date;
}

export interface BugHuntAttempt {
  id?: string;
  user_id: string;
  challenge_id: string;
  adversarial_input: string;
  fixed_code: string;
  selected_category: string;
  explanation: string;
  score: number;
  is_successful: boolean;
  test_results?: any;
  contest_id?: string | null;
  submitted_at?: Date;
}

class BugHuntRepository {
  /**
   * List all Bug Hunt challenges (student safe: hides reference_solution and hidden_tests)
   */
  async getAllChallenges(): Promise<Partial<BugHuntChallenge>[]> {
    try {
      const result = await pool.query(
        `SELECT id, problem_id, title, description, buggy_code, language, sample_tests, difficulty, created_at,
                test_spec->>'fn' AS fn_name,
                CASE WHEN review_spec IS NOT NULL THEN 'review' ELSE 'code' END AS kind
         FROM learning.bug_hunt_challenges
         WHERE test_spec IS NOT NULL OR review_spec IS NOT NULL
         ORDER BY created_at ASC`
      );
      return result.rows;
    } catch (err) {
      logger.error('Failed to get Bug Hunt challenges:', err);
      return [];
    }
  }

  /**
   * Get challenge by ID (includes hidden_tests for execution engine)
   */
  async getChallengeById(id: string): Promise<BugHuntChallenge | null> {
    try {
      const result = await pool.query(
        `SELECT * FROM learning.bug_hunt_challenges WHERE id = $1`,
        [id]
      );
      return result.rows[0] || null;
    } catch (err) {
      logger.error(`Failed to get Bug Hunt challenge ${id}:`, err);
      return null;
    }
  }

  /**
   * Record a student's attempt
   */
  async recordAttempt(attempt: BugHuntAttempt): Promise<any> {
    try {
      const result = await pool.query(
        `INSERT INTO learning.bug_hunt_attempts
         (user_id, challenge_id, adversarial_input, fixed_code, selected_category, explanation, score, is_successful, test_results, contest_id)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
         RETURNING *`,
        [
          attempt.user_id,
          attempt.challenge_id,
          attempt.adversarial_input,
          attempt.fixed_code,
          attempt.selected_category,
          attempt.explanation,
          attempt.score,
          attempt.is_successful,
          JSON.stringify(attempt.test_results || {}),
          attempt.contest_id ?? null,
        ]
      );
      return result.rows[0];
    } catch (err) {
      logger.error('Failed to record Bug Hunt attempt:', err);
      throw err;
    }
  }

  /** Has this student ever solved this challenge (practice or exam)? */
  async hasSolved(userId: string, challengeId: string): Promise<boolean> {
    const r = await pool.query(
      `SELECT 1 FROM learning.bug_hunt_attempts WHERE user_id = $1 AND challenge_id = $2 AND is_successful = true LIMIT 1`,
      [userId, challengeId]
    );
    return r.rows.length > 0;
  }

  async countAttempts(userId: string, challengeId: string): Promise<number> {
    const r = await pool.query(
      `SELECT COUNT(*)::int AS n FROM learning.bug_hunt_attempts WHERE user_id = $1 AND challenge_id = $2`,
      [userId, challengeId]
    );
    return r.rows[0].n;
  }

  /** Per category: attempts, challenges tried/solved, average score, and how many exist. */
  async getSkillRows(userId: string): Promise<any[]> {
    const r = await pool.query(
      `SELECT c.bug_category AS category,
              COUNT(*)::int AS attempts,
              COUNT(DISTINCT a.challenge_id)::int AS tried,
              COUNT(DISTINCT a.challenge_id) FILTER (WHERE a.is_successful)::int AS solved,
              COALESCE(ROUND(AVG(a.score)), 0)::int AS avg_score
       FROM learning.bug_hunt_attempts a
       JOIN learning.bug_hunt_challenges c ON c.id = a.challenge_id
       WHERE a.user_id = $1
       GROUP BY c.bug_category`,
      [userId]
    );
    return r.rows;
  }

  async getCategoryTotals(): Promise<Record<string, number>> {
    const r = await pool.query(
      `SELECT bug_category AS category, COUNT(*)::int AS total
       FROM learning.bug_hunt_challenges
       WHERE test_spec IS NOT NULL OR review_spec IS NOT NULL
       GROUP BY bug_category`
    );
    return Object.fromEntries(r.rows.map((x: any) => [x.category, x.total]));
  }

  /**
   * Get user's attempts for a challenge
   */
  async getUserAttempts(userId: string, challengeId?: string): Promise<any[]> {
    try {
      let query = `SELECT a.*, c.title as challenge_title, c.bug_category as actual_category
                   FROM learning.bug_hunt_attempts a
                   JOIN learning.bug_hunt_challenges c ON a.challenge_id = c.id
                   WHERE a.user_id = $1`;
      const params: any[] = [userId];

      if (challengeId) {
        query += ` AND a.challenge_id = $2`;
        params.push(challengeId);
      }

      query += ` ORDER BY a.submitted_at DESC`;
      const result = await pool.query(query, params);
      return result.rows;
    } catch (err) {
      logger.error('Failed to get user bug hunt attempts:', err);
      return [];
    }
  }
}

export const bugHuntRepository = new BugHuntRepository();
export default bugHuntRepository;
