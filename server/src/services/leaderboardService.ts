/**
 * Leaderboard Service - Business Logic Layer
 * 
 * Orchestrates leaderboard operations and updates
 */

import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';
import {
  LeaderboardEntry,
  GlobalLeaderboard,
  WeeklyLeaderboard,
  MonthlyLeaderboard,
  TopicWiseLeaderboard,
  LanguageWiseLeaderboard,
  CountryLeaderboard,
} from '@/types/ratings';
import { leaderboardRepository } from '@/repositories/leaderboardRepository';
import { userRatingRepository } from '@/repositories/userRatingRepository';

class LeaderboardService {
  /**
   * Get global leaderboard
   */
  async getGlobalLeaderboard(page?: number, limit?: number): Promise<LeaderboardEntry[]> {
    try {
      const pageSize = limit || 50;
      const offset = page ? (page - 1) * pageSize : 0;

      const leaderboard = await leaderboardRepository.getGlobalLeaderboard(pageSize, offset);

      return leaderboard.map((entry) => ({
        userId: entry.userId,
        rank: entry.rank,
        rating: entry.rating,
        problemsSolved: entry.problemsSolved,
        contestsParticipated: entry.contestsParticipated,
        totalPoints: entry.totalPoints,
        division: entry.division,
      }));
    } catch (error: any) {
      logger.error('Error getting global leaderboard:', error);
      throw {
        statusCode: error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR,
        message: error.message || 'Failed to get global leaderboard',
      };
    }
  }

  /**
   * Get weekly leaderboard
   */
  async getWeeklyLeaderboard(weekStartDate?: Date): Promise<LeaderboardEntry[]> {
    try {
      // If no date provided, get current week (Monday)
      const targetDate = weekStartDate || this.getCurrentWeekStart();

      const leaderboard = await leaderboardRepository.getWeeklyLeaderboard(targetDate);

      return leaderboard.map((entry) => ({
        userId: entry.userId,
        rank: entry.rank,
        problemsSolved: entry.problemsSolved,
        contestsParticipated: entry.contestsParticipated,
        pointsEarned: entry.pointsEarned,
        ratingChange: entry.ratingChange,
        weekStartDate: entry.weekStartDate,
        weekEndDate: entry.weekEndDate,
      }));
    } catch (error: any) {
      logger.error('Error getting weekly leaderboard:', error);
      throw {
        statusCode: error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR,
        message: error.message || 'Failed to get weekly leaderboard',
      };
    }
  }

  /**
   * Get monthly leaderboard
   */
  async getMonthlyLeaderboard(month?: number, year?: number): Promise<LeaderboardEntry[]> {
    try {
      const now = new Date();
      const targetMonth = month || now.getMonth() + 1; // 1-12
      const targetYear = year || now.getFullYear();

      const leaderboard = await leaderboardRepository.getMonthlyLeaderboard(targetMonth, targetYear);

      return leaderboard.map((entry) => ({
        userId: entry.userId,
        rank: entry.rank,
        problemsSolved: entry.problemsSolved,
        contestsParticipated: entry.contestsParticipated,
        pointsEarned: entry.pointsEarned,
        ratingChange: entry.ratingChange,
        year: entry.year,
        month: entry.month,
      }));
    } catch (error: any) {
      logger.error('Error getting monthly leaderboard:', error);
      throw {
        statusCode: error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR,
        message: error.message || 'Failed to get monthly leaderboard',
      };
    }
  }

  /**
   * Get topic-wise leaderboard
   */
  async getTopicWiseLeaderboard(categoryId: string): Promise<LeaderboardEntry[]> {
    try {
      const leaderboard = await leaderboardRepository.getTopicWiseLeaderboard(categoryId);

      return leaderboard.map((entry) => ({
        userId: entry.userId,
        rank: entry.rank,
        problemsSolved: entry.problemsSolved,
        accuracy: entry.accuracy,
        averageTimeMinutes: entry.averageTimeMinutes,
        categoryId: entry.categoryId,
      }));
    } catch (error: any) {
      logger.error('Error getting topic-wise leaderboard:', error);
      throw {
        statusCode: error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR,
        message: error.message || 'Failed to get topic-wise leaderboard',
      };
    }
  }

  /**
   * Get language-wise leaderboard
   */
  async getLanguageWiseLeaderboard(language: string): Promise<LeaderboardEntry[]> {
    try {
      const leaderboard = await leaderboardRepository.getLanguageWiseLeaderboard(language);

      return leaderboard.map((entry) => ({
        userId: entry.userId,
        rank: entry.rank,
        problemsSolved: entry.problemsSolved,
        submissionsCount: entry.submissionsCount,
        acceptanceRate: entry.acceptanceRate,
        language: entry.language,
      }));
    } catch (error: any) {
      logger.error('Error getting language-wise leaderboard:', error);
      throw {
        statusCode: error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR,
        message: error.message || 'Failed to get language-wise leaderboard',
      };
    }
  }

  /**
   * Get country leaderboard
   */
  async getCountryLeaderboard(country: string): Promise<LeaderboardEntry[]> {
    try {
      const leaderboard = await leaderboardRepository.getCountryLeaderboard(country);

      return leaderboard.map((entry) => ({
        userId: entry.userId,
        rank: entry.rank,
        rating: entry.rating,
        problemsSolved: entry.problemsSolved,
        contestsParticipated: entry.contestsParticipated,
        country: entry.country,
      }));
    } catch (error: any) {
      logger.error('Error getting country leaderboard:', error);
      throw {
        statusCode: error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR,
        message: error.message || 'Failed to get country leaderboard',
      };
    }
  }

  /**
   * Get user rank in leaderboard
   */
  async getUserRank(userId: string, leaderboardType: string): Promise<number> {
    try {
      return await leaderboardRepository.getUserRank(userId, leaderboardType);
    } catch (error: any) {
      logger.error('Error getting user rank:', error);
      throw {
        statusCode: error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR,
        message: error.message || 'Failed to get user rank',
      };
    }
  }

  /**
   * Update global leaderboard
   * This should be called periodically or after rating updates
   */
  async updateGlobalLeaderboard(): Promise<void> {
    try {
      // This would typically be done via a database trigger or scheduled job
      // For now, we'll just log that it should be updated
      logger.info('Global leaderboard update should be triggered via database/materialized view');
      
      // In production, you might want to:
      // 1. Use a materialized view that refreshes periodically
      // 2. Use a database trigger
      // 3. Use a scheduled job (cron) to update the leaderboard
    } catch (error: any) {
      logger.error('Error updating global leaderboard:', error);
      throw {
        statusCode: error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR,
        message: error.message || 'Failed to update global leaderboard',
      };
    }
  }

  /**
   * Get current week start (Monday)
   */
  private getCurrentWeekStart(): Date {
    const now = new Date();
    const day = now.getDay();
    const diff = now.getDate() - day + (day === 0 ? -6 : 1); // Adjust when day is Sunday
    const monday = new Date(now.setDate(diff));
    monday.setHours(0, 0, 0, 0);
    return monday;
  }
}

export const leaderboardService = new LeaderboardService();



