/**
 * Recommendation Service - Business Logic Layer
 * 
 * Handles problem recommendations based on various factors
 */

import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';
import { problemRepository } from '@/repositories/problemRepository';
import { userProblemStatusRepository } from '@/repositories/userProblemStatusRepository';
import { submissionRepository } from '@/repositories/submissionRepository';
import { contestRepository } from '@/repositories/contestRepository';
import { problemTagMappingRepository } from '@/repositories/problemTagMappingRepository';
import { query } from '@/config/database';
import { Problem } from '@/types/problems';
import { RecommendationScore } from '@/types/recommendations';
import { StudyPlan } from '@/types/recommendations';

class RecommendationService {
  /**
   * Get recommended problems for user
   */
  async getRecommendedProblems(userId: string, limit: number = 10): Promise<Problem[]> {
    try {
      // Get all problems with recommendation scores
      const scoredProblems = await this.calculateRecommendationScores(userId);
      
      // Sort by score (highest first) and return top N
      scoredProblems.sort((a, b) => b.score - a.score);
      
      return scoredProblems.slice(0, limit).map(sp => sp.problem);
    } catch (error: any) {
      logger.error('Get recommended problems error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch recommended problems',
      };
    }
  }

  /**
   * Get next problem suggestion
   */
  async getNextProblem(userId: string, currentProblemId?: string): Promise<Problem | null> {
    try {
      // Get recommended problems
      const recommendations = await this.getRecommendedProblems(userId, 5);
      
      if (recommendations.length === 0) {
        return null;
      }

      // If current problem is provided, exclude it
      if (currentProblemId) {
        const filtered = recommendations.filter(p => p.id !== currentProblemId);
        return filtered.length > 0 ? filtered[0] : recommendations[0];
      }

      return recommendations[0];
    } catch (error: any) {
      logger.error('Get next problem error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch next problem',
      };
    }
  }

  /**
   * Get similar problems to a given problem
   */
  async getSimilarProblems(problemId: string, limit: number = 5): Promise<Problem[]> {
    try {
      // Get the problem
      const problem = await problemRepository.getById(problemId);
      if (!problem) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Problem not found',
        };
      }

      // Get problems with same category
      const sameCategoryProblems = await problemRepository.getAll({
        categoryId: problem.categoryId,
        status: 'published',
      });

      // Get problems with same tags
      const problemTags = await problemTagMappingRepository.getTagsByProblemId(problemId);
      const tagIds = problemTags.map(t => t.id);

      const similarProblems: Problem[] = [];
      const seenIds = new Set([problemId]);

      // Add problems with same category and similar difficulty
      for (const p of sameCategoryProblems) {
        if (!seenIds.has(p.id) && p.difficultyLevel === problem.difficultyLevel) {
          similarProblems.push(p);
          seenIds.add(p.id);
        }
      }

      // Add problems with same tags
      for (const tagId of tagIds) {
        const problemsWithTagRows = await problemTagMappingRepository.getProblemsByTagId(tagId);
        for (const row of problemsWithTagRows) {
          const p = await problemRepository.getById(row.id);
          if (p && !seenIds.has(p.id) && p.status === 'published') {
            similarProblems.push(p);
            seenIds.add(p.id);
          }
        }
      }

      // Sort by acceptance rate and return top N
      similarProblems.sort((a, b) => b.acceptanceRate - a.acceptanceRate);
      
      return similarProblems.slice(0, limit);
    } catch (error: any) {
      logger.error('Get similar problems error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch similar problems',
      };
    }
  }

  /**
   * Generate study plan for user
   */
  async generateStudyPlan(userId: string): Promise<StudyPlan> {
    try {
      // Get user's solved problems
      const userStatuses = await userProblemStatusRepository.getByUserId(userId);
      const solvedProblemIds = new Set(
        userStatuses.filter(s => s.status === 'solved').map(s => s.problemId)
      );

      // Get user's weak areas
      const weakAreas = await this.identifyWeakAreas(userId);

      // Get recommended problems
      const recommendedProblems = await this.getRecommendedProblems(userId, 30);

      // Filter out solved problems
      const unsolvedProblems = recommendedProblems.filter(p => !solvedProblemIds.has(p.id));

      // Create study plan with balanced difficulty and topics
      const studyPlanProblems = this.createBalancedPlan(unsolvedProblems, weakAreas);

      const now = new Date();
      const endDate = new Date(now);
      endDate.setDate(endDate.getDate() + 30); // 30-day plan

      return {
        id: `plan_${userId}_${Date.now()}`,
        userId,
        planName: 'Personalized Study Plan',
        planType: 'custom',
        startDate: now,
        endDate,
        totalProblems: studyPlanProblems.length,
        problemsCompleted: 0,
        completionPercentage: 0,
        problems: studyPlanProblems,
        createdAt: now,
        updatedAt: now,
      };
    } catch (error: any) {
      logger.error('Generate study plan error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to generate study plan',
      };
    }
  }

  /**
   * Calculate recommendation scores for all problems
   */
  private async calculateRecommendationScores(userId: string): Promise<RecommendationScore[]> {
    try {
      // Get user's solved and attempted problems
      const userStatuses = await userProblemStatusRepository.getByUserId(userId);
      const solvedProblemIds = new Set(
        userStatuses.filter(s => s.status === 'solved').map(s => s.problemId)
      );
      const attemptedProblemIds = new Set(
        userStatuses.filter(s => s.status === 'attempted' || s.status === 'solved').map(s => s.problemId)
      );

      // Get all published problems
      const allProblems = await problemRepository.getAll({ status: 'published' });
      const unsolvedProblems = allProblems.filter(p => !solvedProblemIds.has(p.id));

      // Get user's weak areas
      const weakAreas = await this.identifyWeakAreas(userId);

      // Get trending problems
      const trendingProblems = await this.getTrendingProblems();

      // Get upcoming contest problems
      const upcomingContestProblems = await this.getUpcomingContestProblems();

      // Calculate scores for each problem
      const scoredProblems: RecommendationScore[] = [];

      for (const problem of unsolvedProblems) {
        let score = 0;
        const reasons: string[] = [];

        // 1. Difficulty progression (prefer problems slightly harder than solved)
        const userDifficulty = await this.getUserAverageDifficulty(userId);
        const difficultyScore = this.calculateDifficultyScore(problem.difficultyLevel, userDifficulty);
        score += difficultyScore * 0.3;
        if (difficultyScore > 0) reasons.push('Matches your skill level');

        // 2. Weak areas (prioritize problems in weak areas)
        if (weakAreas.includes(problem.categoryId || '')) {
          score += 20;
          reasons.push('Targets your weak areas');
        }

        // 3. Topic coverage (balance topics)
        const topicCoverage = await this.getTopicCoverage(userId);
        if (problem.categoryId && !topicCoverage.has(problem.categoryId)) {
          score += 15;
          reasons.push('Expands topic coverage');
        }

        // 4. Trending problems
        if (trendingProblems.has(problem.id)) {
          score += 10;
          reasons.push('Trending problem');
        }

        // 5. Upcoming contest problems
        if (upcomingContestProblems.has(problem.id)) {
          score += 15;
          reasons.push('Featured in upcoming contest');
        }

        // 6. Similar users' progress (collaborative filtering)
        const similarUsersScore = await this.getSimilarUsersScore(userId, problem.id);
        score += similarUsersScore * 0.2;
        if (similarUsersScore > 0) reasons.push('Popular among similar users');

        // 7. Acceptance rate (prefer higher acceptance rate)
        score += problem.acceptanceRate * 0.1;

        // 8. Penalize if already attempted but not solved
        if (attemptedProblemIds.has(problem.id)) {
          score -= 5;
        }

        scoredProblems.push({
          problem,
          score: Math.max(0, score), // Ensure non-negative
          reasons: reasons.length > 0 ? reasons : ['Recommended for you'],
        });
      }

      return scoredProblems;
    } catch (error: any) {
      logger.error('Calculate recommendation scores error:', error);
      return [];
    }
  }

  /**
   * Identify user's weak areas
   */
  private async identifyWeakAreas(userId: string): Promise<string[]> {
    try {
      const result = await query(
        `SELECT 
          p.category_id,
          COUNT(CASE WHEN s.status = 'accepted' THEN 1 END) as solved,
          COUNT(s.id) as attempted
        FROM submissions.submissions s
        JOIN problems.problems p ON s.problem_id = p.id
        WHERE s.user_id = $1
        GROUP BY p.category_id
        HAVING COUNT(s.id) >= 3`,
        [userId]
      );

      const weakAreas: string[] = [];
      for (const row of result.rows) {
        const solved = parseInt(row.solved) || 0;
        const attempted = parseInt(row.attempted) || 0;
        const accuracy = attempted > 0 ? (solved / attempted) * 100 : 0;

        if (accuracy < 50 && row.category_id) {
          weakAreas.push(row.category_id);
        }
      }

      return weakAreas;
    } catch (error: any) {
      logger.error('Identify weak areas error:', error);
      return [];
    }
  }

  /**
   * Get trending problems (recently popular)
   */
  private async getTrendingProblems(): Promise<Set<string>> {
    try {
      const result = await query(
        `SELECT problem_id, COUNT(*) as submission_count
        FROM submissions.submissions
        WHERE submitted_at >= NOW() - INTERVAL '7 days'
        GROUP BY problem_id
        ORDER BY submission_count DESC
        LIMIT 20`,
        []
      );

      return new Set(result.rows.map(row => row.problem_id));
    } catch (error: any) {
      logger.error('Get trending problems error:', error);
      return new Set();
    }
  }

  /**
   * Get upcoming contest problems
   */
  private async getUpcomingContestProblems(): Promise<Set<string>> {
    try {
      const upcomingContests = await contestRepository.getUpcoming();
      const problemIds = new Set<string>();

      for (const contest of upcomingContests) {
        const contestProblems = await query(
          `SELECT problem_id FROM contests.contest_problems WHERE contest_id = $1`,
          [contest.id]
        );
        contestProblems.rows.forEach(row => problemIds.add(row.problem_id));
      }

      return problemIds;
    } catch (error: any) {
      logger.error('Get upcoming contest problems error:', error);
      return new Set();
    }
  }

  /**
   * Get user's average difficulty level
   */
  private async getUserAverageDifficulty(userId: string): Promise<string> {
    try {
      const result = await query(
        `SELECT p.difficulty_level, COUNT(*) as count
        FROM submissions.submissions s
        JOIN problems.problems p ON s.problem_id = p.id
        WHERE s.user_id = $1 AND s.status = 'accepted'
        GROUP BY p.difficulty_level
        ORDER BY count DESC
        LIMIT 1`,
        [userId]
      );

      if (result.rows.length > 0) {
        return result.rows[0].difficulty_level;
      }

      return 'Easy'; // Default
    } catch (error: any) {
      logger.error('Get user average difficulty error:', error);
      return 'Easy';
    }
  }

  /**
   * Calculate difficulty score for progression
   */
  private calculateDifficultyScore(
    problemDifficulty: string,
    userDifficulty: string
  ): number {
    const difficultyOrder = { Easy: 1, Medium: 2, Hard: 3, Expert: 4 };
    const problemLevel = difficultyOrder[problemDifficulty as keyof typeof difficultyOrder] || 1;
    const userLevel = difficultyOrder[userDifficulty as keyof typeof difficultyOrder] || 1;

    // Prefer problems 1 level above user's current level
    if (problemLevel === userLevel + 1) {
      return 30; // Perfect progression
    } else if (problemLevel === userLevel) {
      return 20; // Same level
    } else if (problemLevel === userLevel - 1) {
      return 10; // Easier (for review)
    } else if (problemLevel > userLevel + 1) {
      return 5; // Too hard
    } else {
      return 15; // Much easier
    }
  }

  /**
   * Get topic coverage (topics user has solved problems in)
   */
  private async getTopicCoverage(userId: string): Promise<Set<string>> {
    try {
      const result = await query(
        `SELECT DISTINCT p.category_id
        FROM submissions.submissions s
        JOIN problems.problems p ON s.problem_id = p.id
        WHERE s.user_id = $1 AND s.status = 'accepted' AND p.category_id IS NOT NULL`,
        [userId]
      );

      return new Set(result.rows.map(row => row.category_id).filter(Boolean));
    } catch (error: any) {
      logger.error('Get topic coverage error:', error);
      return new Set();
    }
  }

  /**
   * Get similar users score (collaborative filtering)
   */
  private async getSimilarUsersScore(userId: string, problemId: string): Promise<number> {
    try {
      // Find users who solved similar problems
      const result = await query(
        `SELECT COUNT(DISTINCT s2.user_id) as similar_users
        FROM submissions.submissions s1
        JOIN submissions.submissions s2 ON s1.problem_id = s2.problem_id
        WHERE s1.user_id = $1
          AND s1.status = 'accepted'
          AND s2.user_id != $1
          AND s2.problem_id = $2
          AND s2.status = 'accepted'`,
        [userId, problemId]
      );

      const similarUsers = parseInt(result.rows[0]?.similar_users || '0');
      // Score based on how many similar users solved this problem
      return Math.min(similarUsers * 2, 20); // Cap at 20
    } catch (error: any) {
      logger.error('Get similar users score error:', error);
      return 0;
    }
  }

  /**
   * Create balanced study plan
   */
  private createBalancedPlan(
    problems: Problem[],
    weakAreas: string[]
  ): StudyPlan['problems'] {
    const planProblems: StudyPlan['problems'] = [];
    const difficultyCounts = { Easy: 0, Medium: 0, Hard: 0, Expert: 0 };
    const targetCounts = { Easy: 10, Medium: 15, Hard: 5, Expert: 0 };

    // Prioritize weak areas
    const weakAreaProblems = problems.filter(p => weakAreas.includes(p.categoryId || ''));
    const otherProblems = problems.filter(p => !weakAreas.includes(p.categoryId || ''));

    // Mix weak area problems with others
    const mixedProblems = [...weakAreaProblems.slice(0, 15), ...otherProblems];

    let order = 1;
    for (const problem of mixedProblems) {
      const difficulty = problem.difficultyLevel;
      if (difficultyCounts[difficulty] < targetCounts[difficulty]) {
        planProblems.push({
          problemId: problem.id,
          problem,
          order: order++,
          scheduledDate: null,
          completedAt: null,
          difficulty,
          topic: problem.categoryId || 'General',
        });
        difficultyCounts[difficulty]++;
      }

      if (planProblems.length >= 30) break;
    }

    return planProblems;
  }
}

export const recommendationService = new RecommendationService();

