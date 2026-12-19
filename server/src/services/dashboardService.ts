/**
 * Dashboard Service - Business Logic Layer
 * 
 * Calculates dashboard statistics and fetches recent activity
 */

import { query } from '@/config/database';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';
import { DashboardStats, RecentActivity, UserStats, ProblemsSolvedByDifficulty, DailyProgress } from '@/types/dashboard';
import { submissionRepository } from '@/repositories/submissionRepository';
import { userRatingRepository } from '@/repositories/userRatingRepository';
import { userPathProgressRepository } from '@/repositories/userPathProgressRepository';
import { subscriptionService } from '@/services/subscriptionService';

class DashboardService {
  /**
   * Get dashboard statistics for user
   */
  async getDashboardStats(userId: string): Promise<DashboardStats> {
    try {
      // Get problems solved by difficulty
      const problemsByDifficulty = await this.getProblemsSolvedByDifficulty(userId);
      
      // Get total problems solved (accepted submissions)
      const totalProblemsSolved = await this.getTotalProblemsSolved(userId);
      
      // Get contests participated
      const totalContestsParticipated = await this.getTotalContestsParticipated(userId);
      
      // Get streak from gamification
      const streak = await this.getStreak(userId);
      
      // Get current rating
      const rating = await this.getCurrentRating(userId);
      
      // Get submission stats
      const submissionStats = await this.getSubmissionStats(userId);
      
      // Get learning path stats
      const learningPathStats = await this.getLearningPathStats(userId);

      return {
        totalProblemsSolved,
        problemsSolvedByDifficulty: problemsByDifficulty,
        totalContestsParticipated,
        currentStreak: streak.currentStreak,
        longestStreak: streak.longestStreak,
        currentRating: rating.rating,
        division: rating.division,
        totalSubmissions: submissionStats.total,
        acceptedSubmissions: submissionStats.accepted,
        learningPathsEnrolled: learningPathStats.enrolled,
        learningPathsCompleted: learningPathStats.completed,
      };
    } catch (error: any) {
      logger.error('Error fetching dashboard stats:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch dashboard statistics',
      };
    }
  }

  /**
   * Get recent activity for user
   */
  async getRecentActivity(userId: string, limit: number = 10): Promise<RecentActivity[]> {
    try {
      const activities: RecentActivity[] = [];

      // Get recent submissions
      const recentSubmissions = await query(
        `SELECT s.id, s.problem_id, s.submission_status, s.submitted_at, p.problem_title
        FROM submissions.submissions s
        LEFT JOIN problems.problems p ON s.problem_id = p.id
        WHERE s.user_id = $1
        ORDER BY s.submitted_at DESC
        LIMIT $2`,
        [userId, limit]
      );

      for (const row of recentSubmissions.rows) {
        activities.push({
          id: row.id,
          type: 'submission',
          title: row.submission_status === 'accepted' ? 'Problem Solved' : 'Submission Made',
          description: row.problem_title || 'Problem',
          timestamp: row.submitted_at,
          metadata: {
            submissionId: row.id,
            problemId: row.problem_id,
          },
        });
      }

      // Get recent contest participations
      const recentContests = await query(
        `SELECT cp.id, cp.contest_id, cp.registered_at, c.contest_name
        FROM contests.contest_participants cp
        LEFT JOIN contests.contests c ON cp.contest_id = c.id
        WHERE cp.user_id = $1
        ORDER BY cp.registered_at DESC
        LIMIT $2`,
        [userId, limit]
      );

      for (const row of recentContests.rows) {
        activities.push({
          id: row.id,
          type: 'contest',
          title: 'Contest Joined',
          description: row.contest_name || 'Contest',
          timestamp: row.registered_at,
          metadata: {
            contestId: row.contest_id,
          },
        });
      }

      // Get recent rating changes
      const recentRatingChanges = await query(
        `SELECT id, new_rating, rating_change, created_at
        FROM ratings.rating_history
        WHERE user_id = $1
        ORDER BY created_at DESC
        LIMIT $2`,
        [userId, limit]
      );

      for (const row of recentRatingChanges.rows) {
        activities.push({
          id: row.id,
          type: 'rating_change',
          title: 'Rating Updated',
          description: `Rating changed by ${row.rating_change > 0 ? '+' : ''}${row.rating_change}`,
          timestamp: row.created_at,
          metadata: {
            ratingChange: row.rating_change,
          },
        });
      }

      // Get learning path enrollments
      const recentPathEnrollments = await query(
        `SELECT upp.id, upp.path_id, upp.started_at, lp.path_name
        FROM learning.user_path_progress upp
        LEFT JOIN learning.learning_paths lp ON upp.path_id = lp.id
        WHERE upp.user_id = $1
        ORDER BY upp.started_at DESC
        LIMIT $2`,
        [userId, limit]
      );

      for (const row of recentPathEnrollments.rows) {
        activities.push({
          id: row.id,
          type: 'learning_path',
          title: 'Learning Path Enrolled',
          description: row.path_name || 'Learning Path',
          timestamp: row.started_at,
          metadata: {
            pathId: row.path_id,
          },
        });
      }

      // Sort by timestamp and limit
      activities.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
      return activities.slice(0, limit);
    } catch (error: any) {
      logger.error('Error fetching recent activity:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch recent activity',
      };
    }
  }

  /**
   * Get user statistics
   */
  async getUserStats(userId: string): Promise<UserStats> {
    try {
      const dashboardStats = await this.getDashboardStats(userId);
      
      // Get additional stats
      const submissionStats = await this.getDetailedSubmissionStats(userId);
      const gamificationStats = await this.getGamificationStats(userId);
      const ratingStats = await this.getRatingStats(userId);
      const languageStats = await this.getLanguageStats(userId);
      const averageTime = await this.getAverageTimePerProblem(userId);

      return {
        userId,
        totalProblemsSolved: dashboardStats.totalProblemsSolved,
        problemsSolvedByDifficulty: dashboardStats.problemsSolvedByDifficulty,
        totalSubmissions: dashboardStats.totalSubmissions,
        acceptedSubmissions: dashboardStats.acceptedSubmissions,
        acceptanceRate: dashboardStats.totalSubmissions > 0
          ? (dashboardStats.acceptedSubmissions / dashboardStats.totalSubmissions) * 100
          : 0,
        totalContestsParticipated: dashboardStats.totalContestsParticipated,
        contestsWon: gamificationStats.contestsWon,
        currentRating: dashboardStats.currentRating,
        peakRating: ratingStats.peakRating,
        currentStreak: dashboardStats.currentStreak,
        longestStreak: dashboardStats.longestStreak,
        totalPoints: gamificationStats.totalPoints,
        currentLevel: gamificationStats.currentLevel,
        levelName: gamificationStats.levelName,
        learningPathsEnrolled: dashboardStats.learningPathsEnrolled,
        learningPathsCompleted: dashboardStats.learningPathsCompleted,
        averageTimePerProblem: averageTime,
        mostUsedLanguage: languageStats.mostUsed,
        problemsSolvedByLanguage: languageStats.byLanguage,
      };
    } catch (error: any) {
      logger.error('Error fetching user stats:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch user statistics',
      };
    }
  }

  // ============================================================================
  // Helper Methods
  // ============================================================================

  private async getProblemsSolvedByDifficulty(userId: string): Promise<ProblemsSolvedByDifficulty> {
    try {
      const result = await query(
        `SELECT 
          p.difficulty_level,
          COUNT(DISTINCT s.problem_id) as solved_count
        FROM submissions.submissions s
        INNER JOIN problems.problems p ON s.problem_id = p.id
        WHERE s.user_id = $1 
          AND s.submission_status = 'accepted'
          AND s.is_best_submission = true
        GROUP BY p.difficulty_level`,
        [userId]
      );

      const stats: ProblemsSolvedByDifficulty = {
        easy: 0,
        medium: 0,
        hard: 0,
        expert: 0,
      };

      result.rows.forEach((row) => {
        const difficulty = row.difficulty_level?.toLowerCase();
        if (difficulty === 'easy') stats.easy = parseInt(row.solved_count, 10);
        else if (difficulty === 'medium') stats.medium = parseInt(row.solved_count, 10);
        else if (difficulty === 'hard') stats.hard = parseInt(row.solved_count, 10);
        else if (difficulty === 'expert') stats.expert = parseInt(row.solved_count, 10);
      });

      return stats;
    } catch (error: any) {
      logger.error('Error getting problems by difficulty:', error);
      return { easy: 0, medium: 0, hard: 0, expert: 0 };
    }
  }

  private async getTotalProblemsSolved(userId: string): Promise<number> {
    try {
      const result = await query(
        `SELECT COUNT(DISTINCT problem_id) as count
        FROM submissions.submissions
        WHERE user_id = $1 
          AND submission_status = 'accepted'
          AND is_best_submission = true`,
        [userId]
      );
      return parseInt(result.rows[0]?.count || '0', 10);
    } catch (error: any) {
      logger.error('Error getting total problems solved:', error);
      return 0;
    }
  }

  private async getTotalContestsParticipated(userId: string): Promise<number> {
    try {
      const result = await query(
        `SELECT COUNT(DISTINCT contest_id) as count
        FROM contests.contest_participants
        WHERE user_id = $1`,
        [userId]
      );
      return parseInt(result.rows[0]?.count || '0', 10);
    } catch (error: any) {
      logger.error('Error getting contests participated:', error);
      return 0;
    }
  }

  private async getStreak(userId: string): Promise<{ currentStreak: number; longestStreak: number }> {
    try {
      const result = await query(
        `SELECT current_streak, longest_streak
        FROM users.user_gamification
        WHERE user_id = $1`,
        [userId]
      );

      if (result.rows.length === 0) {
        return { currentStreak: 0, longestStreak: 0 };
      }

      return {
        currentStreak: result.rows[0].current_streak || 0,
        longestStreak: result.rows[0].longest_streak || 0,
      };
    } catch (error: any) {
      logger.error('Error getting streak:', error);
      return { currentStreak: 0, longestStreak: 0 };
    }
  }

  private async getCurrentRating(userId: string): Promise<{ rating: number | null; division: string | null }> {
    try {
      const rating = await userRatingRepository.getByUserId(userId);
      return {
        rating: rating?.currentRating || null,
        division: rating?.division || null,
      };
    } catch (error: any) {
      logger.error('Error getting rating:', error);
      return { rating: null, division: null };
    }
  }

  private async getSubmissionStats(userId: string): Promise<{ total: number; accepted: number }> {
    try {
      const result = await query(
        `SELECT 
          COUNT(*) as total,
          COUNT(*) FILTER (WHERE submission_status = 'accepted') as accepted
        FROM submissions.submissions
        WHERE user_id = $1`,
        [userId]
      );

      return {
        total: parseInt(result.rows[0]?.total || '0', 10),
        accepted: parseInt(result.rows[0]?.accepted || '0', 10),
      };
    } catch (error: any) {
      logger.error('Error getting submission stats:', error);
      return { total: 0, accepted: 0 };
    }
  }

  private async getLearningPathStats(userId: string): Promise<{ enrolled: number; completed: number }> {
    try {
      const progressList = await userPathProgressRepository.getByUserId(userId);
      const enrolled = progressList.length;
      const completed = progressList.filter((p) => p.completionPercentage >= 100).length;
      return { enrolled, completed };
    } catch (error: any) {
      logger.error('Error getting learning path stats:', error);
      return { enrolled: 0, completed: 0 };
    }
  }

  private async getDetailedSubmissionStats(userId: string): Promise<{ total: number; accepted: number }> {
    return this.getSubmissionStats(userId);
  }

  private async getGamificationStats(userId: string): Promise<{
    totalPoints: number;
    currentLevel: number;
    levelName: string;
    contestsWon: number;
  }> {
    try {
      const result = await query(
        `SELECT total_points, current_level, level_name, contests_won
        FROM users.user_gamification
        WHERE user_id = $1`,
        [userId]
      );

      if (result.rows.length === 0) {
        return {
          totalPoints: 0,
          currentLevel: 1,
          levelName: 'Bronze',
          contestsWon: 0,
        };
      }

      return {
        totalPoints: result.rows[0].total_points || 0,
        currentLevel: result.rows[0].current_level || 1,
        levelName: result.rows[0].level_name || 'Bronze',
        contestsWon: result.rows[0].contests_won || 0,
      };
    } catch (error: any) {
      logger.error('Error getting gamification stats:', error);
      return {
        totalPoints: 0,
        currentLevel: 1,
        levelName: 'Bronze',
        contestsWon: 0,
      };
    }
  }

  private async getRatingStats(userId: string): Promise<{ peakRating: number | null }> {
    try {
      const rating = await userRatingRepository.getByUserId(userId);
      return {
        peakRating: rating?.peakRating || null,
      };
    } catch (error: any) {
      logger.error('Error getting rating stats:', error);
      return { peakRating: null };
    }
  }

  private async getLanguageStats(userId: string): Promise<{
    mostUsed: string | null;
    byLanguage: Record<string, number>;
  }> {
    try {
      const result = await query(
        `SELECT 
          language,
          COUNT(*) FILTER (WHERE submission_status = 'accepted') as solved_count
        FROM submissions.submissions
        WHERE user_id = $1
        GROUP BY language
        ORDER BY solved_count DESC`,
        [userId]
      );

      const byLanguage: Record<string, number> = {};
      let mostUsed: string | null = null;
      let maxCount = 0;

      result.rows.forEach((row) => {
        const count = parseInt(row.solved_count || '0', 10);
        byLanguage[row.language] = count;
        if (count > maxCount) {
          maxCount = count;
          mostUsed = row.language;
        }
      });

      return { mostUsed, byLanguage };
    } catch (error: any) {
      logger.error('Error getting language stats:', error);
      return { mostUsed: null, byLanguage: {} };
    }
  }

  private async getAverageTimePerProblem(userId: string): Promise<number | null> {
    try {
      const result = await query(
        `SELECT AVG(execution_time) as avg_time
        FROM submissions.submissions
        WHERE user_id = $1 
          AND submission_status = 'accepted'
          AND execution_time IS NOT NULL`,
        [userId]
      );

      const avgTime = result.rows[0]?.avg_time;
      if (!avgTime) return null;

      // Convert milliseconds to minutes
      return parseFloat(avgTime) / 60000;
    } catch (error: any) {
      logger.error('Error getting average time:', error);
      return null;
    }
  }

  /**
   * Day-by-day progress for the last N days (zero-filled so charts have no gaps)
   */
  async getDailyProgress(userId: string, days: number = 30): Promise<DailyProgress> {
    const rangeDays = Math.min(Math.max(Math.floor(days) || 30, 1), 365);

    try {
      const result = await query(
        `WITH days AS (
           SELECT generate_series(CURRENT_DATE - ($2::int - 1), CURRENT_DATE, interval '1 day')::date AS day
         ),
         subs AS (
           SELECT submitted_at::date AS day,
                  COUNT(*)::int AS submissions,
                  COUNT(*) FILTER (WHERE submission_status = 'accepted')::int AS accepted
           FROM submissions.submissions
           WHERE user_id = $1 AND submitted_at >= CURRENT_DATE - ($2::int - 1)
           GROUP BY 1
         ),
         solved AS (
           SELECT solved_at::date AS day, COUNT(*)::int AS problems_solved
           FROM submissions.user_problem_status
           WHERE user_id = $1 AND status = 'solved' AND solved_at >= CURRENT_DATE - ($2::int - 1)
           GROUP BY 1
         )
         SELECT to_char(d.day, 'YYYY-MM-DD') AS date,
                COALESCE(s.submissions, 0) AS submissions,
                COALESCE(s.accepted, 0) AS accepted,
                COALESCE(v.problems_solved, 0) AS problems_solved
         FROM days d
         LEFT JOIN subs s ON s.day = d.day
         LEFT JOIN solved v ON v.day = d.day
         ORDER BY d.day`,
        [userId, rangeDays]
      );

      const daysData = result.rows.map((r: any) => ({
        date: r.date as string,
        submissions: Number(r.submissions),
        accepted: Number(r.accepted),
        problemsSolved: Number(r.problems_solved),
      }));

      const streak = await this.getStreak(userId);
      const gamification = await this.getGamificationStats(userId);

      return {
        days: daysData,
        summary: {
          rangeDays,
          activeDays: daysData.filter((d: { submissions: number }) => d.submissions > 0).length,
          totalSubmissions: daysData.reduce((n: number, d: { submissions: number }) => n + d.submissions, 0),
          totalSolved: daysData.reduce((n: number, d: { problemsSolved: number }) => n + d.problemsSolved, 0),
          currentStreak: streak.currentStreak,
          longestStreak: streak.longestStreak,
          totalPoints: gamification.totalPoints,
        },
      };
    } catch (error: any) {
      logger.error('Error getting daily progress:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch daily progress',
      };
    }
  }
}

export const dashboardService = new DashboardService();

