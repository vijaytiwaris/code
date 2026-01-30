/**
 * Topic Practice Service - Business Logic Layer
 * 
 * Handles topic-wise practice statistics and progress tracking
 */

import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';
import { problemCategoryRepository } from '@/repositories/problemCategoryRepository';
import { problemRepository } from '@/repositories/problemRepository';
import { userProblemStatusRepository } from '@/repositories/userProblemStatusRepository';
import { submissionRepository } from '@/repositories/submissionRepository';
import { query } from '@/config/database';
import { Topic, TopicStats, TopicProgress } from '@/types/topicPractice';
import { Problem, ProblemFilters } from '@/types/problems';

class TopicPracticeService {
  /**
   * Get all topics (categories)
   */
  async getTopics(): Promise<Topic[]> {
    try {
      return await problemCategoryRepository.getAll();
    } catch (error: any) {
      logger.error('Get topics error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch topics',
      };
    }
  }

  /**
   * Get problems for a specific topic
   */
  async getTopicProblems(categoryId: string, filters?: ProblemFilters): Promise<Problem[]> {
    try {
      const topicFilters: ProblemFilters = {
        ...filters,
        categoryId,
      };
      return await problemRepository.getAll(topicFilters);
    } catch (error: any) {
      logger.error('Get topic problems error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch topic problems',
      };
    }
  }

  /**
   * Get user statistics for a specific topic
   */
  async getTopicStats(userId: string, categoryId: string): Promise<TopicStats> {
    try {
      // Get category info
      const category = await problemCategoryRepository.getById(categoryId);
      if (!category) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Topic not found',
        };
      }

      // Get all problems in this category
      const allProblems = await problemRepository.getAll({ categoryId });
      const totalProblems = allProblems.length;

      // Get user problem statuses for problems in this category
      const userStatuses = await userProblemStatusRepository.getByUserId(userId);
      const categoryProblemIds = new Set(allProblems.map(p => p.id));
      const categoryStatuses = userStatuses.filter(status => categoryProblemIds.has(status.problemId));

      // Calculate solved, attempted, not started
      const problemsSolved = categoryStatuses.filter(s => s.status === 'solved').length;
      const problemsAttempted = categoryStatuses.filter(s => s.status === 'attempted' || s.status === 'solved').length;
      const problemsNotStarted = totalProblems - problemsAttempted;

      // Calculate accuracy (solved / attempted, or 0 if no attempts)
      const accuracy = problemsAttempted > 0 ? (problemsSolved / problemsAttempted) * 100 : 0;

      // Calculate time spent and average time per problem
      const { totalTimeSpent, averageTimePerProblem } = await this.calculateTimeStats(
        userId,
        categoryProblemIds
      );

      // Calculate completion percentage
      const completionPercentage = totalProblems > 0 ? (problemsSolved / totalProblems) * 100 : 0;

      // Identify weak and strong areas
      const { weakAreas, strongAreas } = await this.identifyAreas(userId, categoryProblemIds);

      return {
        categoryId: category.id,
        categoryName: category.categoryName,
        totalProblems,
        problemsSolved,
        problemsAttempted,
        problemsNotStarted,
        accuracy: Math.round(accuracy * 100) / 100, // Round to 2 decimal places
        averageTimePerProblem: Math.round(averageTimePerProblem * 100) / 100,
        totalTimeSpent: Math.round(totalTimeSpent * 100) / 100,
        completionPercentage: Math.round(completionPercentage * 100) / 100,
        weakAreas,
        strongAreas,
      };
    } catch (error: any) {
      logger.error('Get topic stats error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch topic stats',
      };
    }
  }

  /**
   * Get user progress for a specific topic
   */
  async getTopicProgress(userId: string, categoryId: string): Promise<TopicProgress> {
    try {
      // Get category info
      const category = await problemCategoryRepository.getById(categoryId);
      if (!category) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Topic not found',
        };
      }

      // Get all problems in this category
      const allProblems = await problemRepository.getAll({ categoryId });
      const totalProblems = allProblems.length;

      // Get user problem statuses
      const userStatuses = await userProblemStatusRepository.getByUserId(userId);
      const categoryProblemIds = new Set(allProblems.map(p => p.id));
      const categoryStatuses = userStatuses.filter(status => categoryProblemIds.has(status.problemId));

      // Calculate counts
      const problemsSolved = categoryStatuses.filter(s => s.status === 'solved').length;
      const problemsAttempted = categoryStatuses.filter(s => s.status === 'attempted' || s.status === 'solved').length;
      const problemsNotStarted = totalProblems - problemsAttempted;

      // Calculate completion percentage
      const completionPercentage = totalProblems > 0 ? (problemsSolved / totalProblems) * 100 : 0;

      // Get last activity date
      const lastActivityDate = categoryStatuses.length > 0
        ? new Date(Math.max(...categoryStatuses.map(s => new Date(s.updatedAt).getTime())))
        : null;

      // Calculate streak (consecutive days with activity in this topic)
      const streak = await this.calculateStreak(userId, categoryId);

      // Get next recommended problems
      const nextRecommendedProblems = await this.getNextRecommendedProblems(
        userId,
        categoryId,
        categoryStatuses.map(s => s.problemId)
      );

      return {
        categoryId: category.id,
        categoryName: category.categoryName,
        totalProblems,
        problemsSolved,
        problemsAttempted,
        problemsNotStarted,
        completionPercentage: Math.round(completionPercentage * 100) / 100,
        lastActivityDate,
        streak,
        nextRecommendedProblems,
      };
    } catch (error: any) {
      logger.error('Get topic progress error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch topic progress',
      };
    }
  }

  /**
   * Calculate time statistics for problems in a category
   */
  private async calculateTimeStats(
    userId: string,
    problemIds: Set<string>
  ): Promise<{ totalTimeSpent: number; averageTimePerProblem: number }> {
    try {
      // Get all accepted submissions for these problems
      const result = await query(
        `SELECT 
          s.problem_id,
          AVG(EXTRACT(EPOCH FROM (s.submitted_at - s.created_at)) / 60) as avg_time_minutes
        FROM submissions.submissions s
        WHERE s.user_id = $1
          AND s.problem_id = ANY($2::uuid[])
          AND s.status = 'accepted'
        GROUP BY s.problem_id`,
        [userId, Array.from(problemIds)]
      );

      let totalTimeSpent = 0;
      let solvedCount = 0;

      for (const row of result.rows) {
        const avgTime = parseFloat(row.avg_time_minutes) || 0;
        totalTimeSpent += avgTime;
        solvedCount++;
      }

      const averageTimePerProblem = solvedCount > 0 ? totalTimeSpent / solvedCount : 0;

      return {
        totalTimeSpent,
        averageTimePerProblem,
      };
    } catch (error: any) {
      logger.error('Calculate time stats error:', error);
      return { totalTimeSpent: 0, averageTimePerProblem: 0 };
    }
  }

  /**
   * Identify weak and strong areas
   */
  private async identifyAreas(
    userId: string,
    problemIds: Set<string>
  ): Promise<{ weakAreas: string[]; strongAreas: string[] }> {
    try {
      // Get submissions grouped by difficulty
      const result = await query(
        `SELECT 
          p.difficulty_level,
          COUNT(CASE WHEN s.status = 'accepted' THEN 1 END) as solved,
          COUNT(s.id) as attempted
        FROM submissions.submissions s
        JOIN problems.problems p ON s.problem_id = p.id
        WHERE s.user_id = $1
          AND s.problem_id = ANY($2::uuid[])
        GROUP BY p.difficulty_level`,
        [userId, Array.from(problemIds)]
      );

      const weakAreas: string[] = [];
      const strongAreas: string[] = [];

      for (const row of result.rows) {
        const solved = parseInt(row.solved) || 0;
        const attempted = parseInt(row.attempted) || 0;
        const accuracy = attempted > 0 ? (solved / attempted) * 100 : 0;

        if (attempted >= 3) { // Need at least 3 attempts to determine
          if (accuracy < 50) {
            weakAreas.push(row.difficulty_level);
          } else if (accuracy >= 80) {
            strongAreas.push(row.difficulty_level);
          }
        }
      }

      return { weakAreas, strongAreas };
    } catch (error: any) {
      logger.error('Identify areas error:', error);
      return { weakAreas: [], strongAreas: [] };
    }
  }

  /**
   * Calculate streak (consecutive days with activity)
   */
  private async calculateStreak(userId: string, categoryId: string): Promise<number> {
    try {
      // Get all submissions for problems in this category
      const result = await query(
        `SELECT DISTINCT DATE(s.submitted_at) as activity_date
        FROM submissions.submissions s
        JOIN problems.problems p ON s.problem_id = p.id
        WHERE s.user_id = $1
          AND p.category_id = $2
        ORDER BY activity_date DESC
        LIMIT 30`,
        [userId, categoryId]
      );

      if (result.rows.length === 0) {
        return 0;
      }

      // Check consecutive days starting from today
      let streak = 0;
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const activityDates = new Set(
        result.rows.map(row => {
          const date = new Date(row.activity_date);
          date.setHours(0, 0, 0, 0);
          return date.getTime();
        })
      );

      let currentDate = new Date(today);
      while (activityDates.has(currentDate.getTime())) {
        streak++;
        currentDate.setDate(currentDate.getDate() - 1);
        currentDate.setHours(0, 0, 0, 0);
      }

      return streak;
    } catch (error: any) {
      logger.error('Calculate streak error:', error);
      return 0;
    }
  }

  /**
   * Get next recommended problems
   */
  private async getNextRecommendedProblems(
    userId: string,
    categoryId: string,
    solvedProblemIds: string[]
  ): Promise<Problem[]> {
    try {
      // Get problems not yet solved, ordered by difficulty and acceptance rate
      const filters: ProblemFilters = {
        categoryId,
        status: 'published',
      };

      const allProblems = await problemRepository.getAll(filters);
      const unsolvedProblems = allProblems.filter(p => !solvedProblemIds.includes(p.id));

      // Sort by difficulty (Easy -> Medium -> Hard -> Expert) and acceptance rate
      const difficultyOrder = { Easy: 1, Medium: 2, Hard: 3, Expert: 4 };
      unsolvedProblems.sort((a, b) => {
        const diffA = difficultyOrder[a.difficultyLevel] || 5;
        const diffB = difficultyOrder[b.difficultyLevel] || 5;
        if (diffA !== diffB) {
          return diffA - diffB;
        }
        return b.acceptanceRate - a.acceptanceRate; // Higher acceptance rate first
      });

      // Return top 5 recommended problems
      return unsolvedProblems.slice(0, 5);
    } catch (error: any) {
      logger.error('Get next recommended problems error:', error);
      return [];
    }
  }
}

export const topicPracticeService = new TopicPracticeService();

