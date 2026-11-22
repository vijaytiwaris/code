/**
 * Learning Repository
 * 
 * Data access layer for AI-Era learning features:
 * - hint_requests
 * - explain_attempts
 * - adversarial_tests
 * - complexity_measurements
 */

import { pool } from '@/config/database';
import logger from '@/utils/logger';

export interface HintRequestRecord {
  id?: string;
  userId?: string;
  problemId: string;
  level: number;
  hintText: string;
  solvedAfter?: boolean;
}

export interface ExplainAttemptRecord {
  id?: string;
  userId?: string;
  problemId: string;
  approachText: string;
  dataStructure?: string;
  estimatedTime?: string;
  estimatedSpace?: string;
  scores: {
    clarity: number;
    dataStructure: number;
    complexity: number;
    edgeCases: number;
    overall: number;
  };
  feedback?: string;
  followUpQuestions?: string[];
  followUpAnswers?: string[];
  passed: boolean;
}

export interface AdversarialTestRecord {
  id?: string;
  userId?: string;
  problemId: string;
  testInput: string;
  failedReferences?: any[];
  passedCorrectSolution: boolean;
  isValuable: boolean;
}

export interface ComplexityMeasurementRecord {
  id?: string;
  submissionId?: string;
  userId?: string;
  problemId?: string;
  measuredClass: string;
  statedClass?: string;
  sampleSizes: Array<{ size: number; timeMs: number }>;
  verdict: 'matches' | 'suboptimal' | 'worst-case-risk';
  explanation?: string;
}

class LearningRepository {
  /**
   * Log a hint request (F1)
   */
  async logHintRequest(data: HintRequestRecord): Promise<void> {
    try {
      await pool.query(
        `INSERT INTO learning.hint_requests (user_id, problem_id, level, hint_text)
         VALUES ($1, $2, $3, $4)`,
        [data.userId || null, data.problemId, data.level, data.hintText]
      );
    } catch (err) {
      logger.error('Failed to log hint request:', err);
    }
  }

  /**
   * Save an Explain Mode attempt (F2)
   */
  async saveExplainAttempt(data: ExplainAttemptRecord): Promise<ExplainAttemptRecord> {
    try {
      const result = await pool.query(
        `INSERT INTO learning.explain_attempts 
         (user_id, problem_id, approach_text, data_structure, estimated_time, estimated_space, scores, feedback, follow_up_questions, passed)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
         RETURNING *`,
        [
          data.userId || null,
          data.problemId,
          data.approachText,
          data.dataStructure || null,
          data.estimatedTime || null,
          data.estimatedSpace || null,
          JSON.stringify(data.scores),
          data.feedback || '',
          JSON.stringify(data.followUpQuestions || []),
          data.passed,
        ]
      );
      return result.rows[0];
    } catch (err) {
      logger.error('Failed to save explain attempt:', err);
      throw err;
    }
  }

  /**
   * Save an adversarial test (F5)
   */
  async saveAdversarialTest(data: AdversarialTestRecord): Promise<any> {
    try {
      const result = await pool.query(
        `INSERT INTO learning.adversarial_tests
         (user_id, problem_id, test_input, failed_references, passed_correct_solution, is_valuable)
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING *`,
        [
          data.userId || null,
          data.problemId,
          data.testInput,
          JSON.stringify(data.failedReferences || []),
          data.passedCorrectSolution,
          data.isValuable,
        ]
      );
      return result.rows[0];
    } catch (err) {
      logger.error('Failed to save adversarial test:', err);
      throw err;
    }
  }

  /**
   * Save complexity measurement (F6)
   */
  async saveComplexityMeasurement(data: ComplexityMeasurementRecord): Promise<any> {
    try {
      const result = await pool.query(
        `INSERT INTO submissions.complexity_measurements
         (submission_id, user_id, problem_id, measured_class, stated_class, sample_sizes, verdict, explanation)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
         RETURNING *`,
        [
          data.submissionId || null,
          data.userId || null,
          data.problemId || null,
          data.measuredClass,
          data.statedClass || null,
          JSON.stringify(data.sampleSizes),
          data.verdict,
          data.explanation || '',
        ]
      );
      return result.rows[0];
    } catch (err) {
      logger.error('Failed to save complexity measurement:', err);
      throw err;
    }
  }

  /**
   * Get practice analytics for a user (F9)
   */
  async getUserPracticeAnalytics(userId: string): Promise<any> {
    try {
      // 1. Hint dependency stats
      const hintStats = await pool.query(
        `SELECT COUNT(*) as total_hints, COALESCE(AVG(level), 0) as avg_level
         FROM learning.hint_requests
         WHERE user_id = $1`,
        [userId]
      );

      // 2. Explain Mode stats
      const explainStats = await pool.query(
        `SELECT COUNT(*) as total_explains,
                COALESCE(AVG((scores->>'overall')::numeric), 0) as avg_score,
                COUNT(*) FILTER (WHERE passed = true) as passed_count
         FROM learning.explain_attempts
         WHERE user_id = $1`,
        [userId]
      );

      // 3. Bug Hunt stats
      const bugHuntStats = await pool.query(
        `SELECT COUNT(*) as total_attempts,
                COALESCE(AVG(score), 0) as avg_score,
                COUNT(*) FILTER (WHERE is_successful = true) as solved_count,
                selected_category,
                COUNT(*) as count_by_category
         FROM learning.bug_hunt_attempts
         WHERE user_id = $1
         GROUP BY selected_category`,
        [userId]
      );

      // 4. Complexity accuracy stats
      const complexityStats = await pool.query(
        `SELECT COUNT(*) as total_measurements,
                COUNT(*) FILTER (WHERE verdict = 'matches') as matched_count
         FROM submissions.complexity_measurements
         WHERE user_id = $1`,
        [userId]
      );

      // 5. Problems solved in Learn vs Interview mode
      const solvedProblems = await pool.query(
        `SELECT COUNT(DISTINCT problem_id) as total_solved
         FROM submissions.submissions
         WHERE user_id = $1 AND submission_status = 'accepted'`,
        [userId]
      );

      return {
        hints: {
          totalRequested: parseInt(hintStats.rows[0]?.total_hints || '0', 10),
          averageLevel: parseFloat(hintStats.rows[0]?.avg_level || '0').toFixed(2),
        },
        explainMode: {
          totalAttempts: parseInt(explainStats.rows[0]?.total_explains || '0', 10),
          passedCount: parseInt(explainStats.rows[0]?.passed_count || '0', 10),
          averageScore: parseFloat(explainStats.rows[0]?.avg_score || '0').toFixed(1),
        },
        bugHunt: {
          totalAttempts: bugHuntStats.rows.reduce((sum, r) => sum + parseInt(r.total_attempts || '0', 10), 0),
          solvedCount: bugHuntStats.rows.reduce((sum, r) => sum + parseInt(r.solved_count || '0', 10), 0),
          breakdownByCategory: bugHuntStats.rows,
        },
        complexity: {
          totalMeasurements: parseInt(complexityStats.rows[0]?.total_measurements || '0', 10),
          matchedCount: parseInt(complexityStats.rows[0]?.matched_count || '0', 10),
          accuracyRate:
            parseInt(complexityStats.rows[0]?.total_measurements || '0', 10) > 0
              ? (
                  (parseInt(complexityStats.rows[0]?.matched_count || '0', 10) /
                    parseInt(complexityStats.rows[0]?.total_measurements || '0', 10)) *
                  100
                ).toFixed(1) + '%'
              : 'N/A',
        },
        problemsSolved: parseInt(solvedProblems.rows[0]?.total_solved || '0', 10),
      };
    } catch (err) {
      logger.error('Failed to get user practice analytics:', err);
      return {
        hints: { totalRequested: 0, averageLevel: '0' },
        explainMode: { totalAttempts: 0, passedCount: 0, averageScore: '0' },
        bugHunt: { totalAttempts: 0, solvedCount: 0, breakdownByCategory: [] },
        complexity: { totalMeasurements: 0, matchedCount: 0, accuracyRate: 'N/A' },
        problemsSolved: 0,
      };
    }
  }
}

export const learningRepository = new LearningRepository();
export default learningRepository;
