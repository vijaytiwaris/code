/**
 * Study Plan Service - Business Logic Layer
 * 
 * Handles study plan generation and progress tracking
 */

import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';
import { recommendationService } from '@/services/recommendationService';
import { userProblemStatusRepository } from '@/repositories/userProblemStatusRepository';
import { query } from '@/config/database';
import { DailyPlan, WeeklyPlan, StudyPlan } from '@/types/recommendations';
import { Problem } from '@/types/problems';

class StudyPlanService {
  /**
   * Generate daily practice plan
   */
  async generateDailyPlan(userId: string): Promise<DailyPlan> {
    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      // Get recommended problems for today
      const recommendedProblems = await recommendationService.getRecommendedProblems(userId, 5);

      // Get user's solved problems
      const userStatuses = await userProblemStatusRepository.getByUserId(userId);
      const solvedProblemIds = new Set(
        userStatuses.filter(s => s.status === 'solved').map(s => s.problemId)
      );

      // Filter out solved problems
      const unsolvedProblems = recommendedProblems.filter(p => !solvedProblemIds.has(p.id));

      // Create daily plan with balanced difficulty
      const dailyProblems = this.createDailyProblemList(unsolvedProblems);

      // Calculate estimated time (average 30 minutes per problem)
      const estimatedTime = dailyProblems.length * 30;

      // Calculate difficulty breakdown
      const difficultyBreakdown = {
        Easy: dailyProblems.filter(p => p.difficulty === 'Easy').length,
        Medium: dailyProblems.filter(p => p.difficulty === 'Medium').length,
        Hard: dailyProblems.filter(p => p.difficulty === 'Hard').length,
        Expert: dailyProblems.filter(p => p.difficulty === 'Expert').length,
      };

      // Get unique topics
      const topics = Array.from(new Set(dailyProblems.map(p => p.topic).filter(Boolean)));

      return {
        date: today,
        problems: dailyProblems,
        totalProblems: dailyProblems.length,
        estimatedTime,
        difficultyBreakdown,
        topics,
      };
    } catch (error: any) {
      logger.error('Generate daily plan error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to generate daily plan',
      };
    }
  }

  /**
   * Generate weekly practice plan
   */
  async generateWeeklyPlan(userId: string): Promise<WeeklyPlan> {
    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const weekStartDate = new Date(today);
      // Get Monday of current week
      const dayOfWeek = today.getDay();
      const diff = today.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1);
      weekStartDate.setDate(diff);

      const weekEndDate = new Date(weekStartDate);
      weekEndDate.setDate(weekEndDate.getDate() + 6);

      // Generate daily plans for the week
      const dailyPlans: DailyPlan[] = [];
      for (let i = 0; i < 7; i++) {
        const planDate = new Date(weekStartDate);
        planDate.setDate(planDate.getDate() + i);
        
        // For now, use same daily plan generation
        // In production, you might want to vary problems per day
        const dailyPlan = await this.generateDailyPlan(userId);
        dailyPlan.date = planDate;
        dailyPlans.push(dailyPlan);
      }

      // Calculate totals
      const totalProblems = dailyPlans.reduce((sum, plan) => sum + plan.totalProblems, 0);
      const problemsCompleted = await this.getCompletedProblemsCount(userId, weekStartDate, weekEndDate);
      const completionPercentage = totalProblems > 0 ? (problemsCompleted / totalProblems) * 100 : 0;

      // Generate goals
      const goals = this.generateWeeklyGoals(userId);

      return {
        weekStartDate,
        weekEndDate,
        dailyPlans,
        totalProblems,
        problemsCompleted,
        completionPercentage: Math.round(completionPercentage * 100) / 100,
        goals,
      };
    } catch (error: any) {
      logger.error('Generate weekly plan error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to generate weekly plan',
      };
    }
  }

  /**
   * Update plan progress
   */
  async updatePlanProgress(userId: string, planId: string): Promise<void> {
    try {
      // In a real implementation, you would:
      // 1. Get the study plan from database
      // 2. Check which problems are completed
      // 3. Update completion percentage
      // 4. Adjust difficulty if needed (adaptive adjustment)
      
      // For now, this is a placeholder
      logger.info(`Updating plan progress for user ${userId}, plan ${planId}`);
    } catch (error: any) {
      logger.error('Update plan progress error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to update plan progress',
      };
    }
  }

  /**
   * Create daily problem list with balanced difficulty
   */
  private createDailyProblemList(problems: Problem[]): DailyPlan['problems'] {
    const dailyProblems: DailyPlan['problems'] = [];
    const difficultyCounts = { Easy: 0, Medium: 0, Hard: 0, Expert: 0 };
    const targetCounts = { Easy: 2, Medium: 2, Hard: 1, Expert: 0 };

    // Sort problems by difficulty
    const difficultyOrder = { Easy: 1, Medium: 2, Hard: 3, Expert: 4 };
    problems.sort((a, b) => {
      const diffA = difficultyOrder[a.difficultyLevel] || 5;
      const diffB = difficultyOrder[b.difficultyLevel] || 5;
      return diffA - diffB;
    });

    let order = 1;
    for (const problem of problems) {
      const difficulty = problem.difficultyLevel;
      if (difficultyCounts[difficulty] < targetCounts[difficulty]) {
        dailyProblems.push({
          problemId: problem.id,
          problem,
          order: order++,
          scheduledDate: new Date(),
          completedAt: null,
          difficulty,
          topic: problem.categoryId || 'General',
        });
        difficultyCounts[difficulty]++;
      }

      if (dailyProblems.length >= 5) break; // Max 5 problems per day
    }

    return dailyProblems;
  }

  /**
   * Get completed problems count in date range
   */
  private async getCompletedProblemsCount(
    userId: string,
    startDate: Date,
    endDate: Date
  ): Promise<number> {
    try {
      const result = await query(
        `SELECT COUNT(DISTINCT problem_id) as count
        FROM submissions.submissions
        WHERE user_id = $1
          AND status = 'accepted'
          AND submitted_at >= $2
          AND submitted_at <= $3`,
        [userId, startDate, endDate]
      );

      return parseInt(result.rows[0]?.count || '0');
    } catch (error: any) {
      logger.error('Get completed problems count error:', error);
      return 0;
    }
  }

  /**
   * Generate weekly goals
   */
  private generateWeeklyGoals(userId: string): string[] {
    // In a real implementation, generate personalized goals based on user's progress
    return [
      'Solve 5 problems this week',
      'Focus on improving weak areas',
      'Maintain daily practice streak',
      'Complete at least 2 medium difficulty problems',
    ];
  }

  /**
   * Adaptive difficulty adjustment
   */
  async adjustDifficulty(userId: string, currentDifficulty: string): Promise<string> {
    try {
      // Get user's recent performance
      const result = await query(
        `SELECT 
          COUNT(CASE WHEN s.status = 'accepted' THEN 1 END) as solved,
          COUNT(s.id) as attempted
        FROM submissions.submissions s
        JOIN problems.problems p ON s.problem_id = p.id
        WHERE s.user_id = $1
          AND p.difficulty_level = $2
          AND s.submitted_at >= NOW() - INTERVAL '7 days'`,
        [userId, currentDifficulty]
      );

      const solved = parseInt(result.rows[0]?.solved || '0');
      const attempted = parseInt(result.rows[0]?.attempted || '0');
      const accuracy = attempted > 0 ? (solved / attempted) * 100 : 0;

      const difficultyOrder = { Easy: 1, Medium: 2, Hard: 3, Expert: 4 };
      const currentLevel = difficultyOrder[currentDifficulty as keyof typeof difficultyOrder] || 1;

      // If accuracy is high (>80%), suggest harder problems
      if (accuracy >= 80 && attempted >= 5 && currentLevel < 4) {
        const nextLevel = Object.keys(difficultyOrder).find(
          key => difficultyOrder[key as keyof typeof difficultyOrder] === currentLevel + 1
        );
        return nextLevel || currentDifficulty;
      }

      // If accuracy is low (<50%), suggest easier problems
      if (accuracy < 50 && attempted >= 5 && currentLevel > 1) {
        const prevLevel = Object.keys(difficultyOrder).find(
          key => difficultyOrder[key as keyof typeof difficultyOrder] === currentLevel - 1
        );
        return prevLevel || currentDifficulty;
      }

      return currentDifficulty;
    } catch (error: any) {
      logger.error('Adjust difficulty error:', error);
      return currentDifficulty;
    }
  }
}

export const studyPlanService = new StudyPlanService();

