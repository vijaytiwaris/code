/**
 * Gamification Service - Business Logic Layer
 * 
 * Handles gamification business logic: points, streaks, levels, badges
 */

import { userGamificationRepository } from '@/repositories/userGamificationRepository';
import { userBadgeRepository } from '@/repositories/userBadgeRepository';
import { userLearningGoalRepository } from '@/repositories/userLearningGoalRepository';
import {
  UserGamification,
  UserBadge,
  UserLearningGoal,
  LevelName,
  BadgeType,
} from '@/types/gamification';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';

class GamificationService {
  // Level thresholds based on total points
  private readonly LEVEL_THRESHOLDS: Record<LevelName, { min: number; max: number }> = {
    Bronze: { min: 0, max: 1000 },
    Silver: { min: 1001, max: 5000 },
    Gold: { min: 5001, max: 15000 },
    Platinum: { min: 15001, max: 50000 },
    Diamond: { min: 50001, max: Infinity },
    Master: { min: 100000, max: Infinity },
  };

  // Points for different actions
  private readonly POINTS = {
    PROBLEM_EASY: 10,
    PROBLEM_MEDIUM: 20,
    PROBLEM_HARD: 30,
    PROBLEM_EXPERT: 40,
    CONTEST_PARTICIPATION: 50,
    STREAK_MAINTENANCE: 5,
  };

  /**
   * Get gamification data for user
   */
  async getGamificationData(userId: string): Promise<UserGamification> {
    try {
      let gamification = await userGamificationRepository.getByUserId(userId);

      if (!gamification) {
        // Create default gamification data
        gamification = await userGamificationRepository.createOrUpdate(userId, {
          totalPoints: 0,
          currentLevel: 1,
          levelName: 'Bronze',
          experiencePoints: 0,
          experiencePointsToNextLevel: 1000,
          currentStreak: 0,
          longestStreak: 0,
          problemsSolved: 0,
          contestsParticipated: 0,
          contestsWon: 0,
        });
      }

      return gamification;
    } catch (error: any) {
      logger.error('Get gamification data error:', error);
      if (error.statusCode) {
        throw error;
      }
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch gamification data',
      };
    }
  }

  /**
   * Award points to user
   */
  async awardPoints(userId: string, points: number, reason: string): Promise<void> {
    try {
      logger.info(`Awarding ${points} points to user ${userId} for: ${reason}`);
      
      await userGamificationRepository.addPoints(userId, points);
      
      // Check for level up
      await this.checkLevelUp(userId);
      
      // Check for badge eligibility
      await this.checkBadgeEligibility(userId);
    } catch (error: any) {
      logger.error('Award points error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to award points',
      };
    }
  }

  /**
   * Award points for problem solved
   */
  async awardPointsForProblem(userId: string, difficulty: 'Easy' | 'Medium' | 'Hard' | 'Expert'): Promise<number> {
    let points = 0;
    switch (difficulty) {
      case 'Easy':
        points = this.POINTS.PROBLEM_EASY;
        break;
      case 'Medium':
        points = this.POINTS.PROBLEM_MEDIUM;
        break;
      case 'Hard':
        points = this.POINTS.PROBLEM_HARD;
        break;
      case 'Expert':
        points = this.POINTS.PROBLEM_EXPERT;
        break;
    }

    // Update problems solved count
    const gamification = await this.getGamificationData(userId);
    await userGamificationRepository.createOrUpdate(userId, {
      problemsSolved: gamification.problemsSolved + 1,
    });

    await this.awardPoints(userId, points, `Problem solved (${difficulty})`);
    return points;
  }

  /**
   * Record that the user practiced today (accepted submission).
   * Updates the streak at most once per calendar day, so repeated accepted
   * submissions on the same day neither inflate the streak nor farm streak points.
   */
  async recordPracticeDay(userId: string): Promise<void> {
    const gamification = await this.getGamificationData(userId);
    if (gamification.lastPracticeDate) {
      const last = new Date(gamification.lastPracticeDate);
      const now = new Date();
      const sameDay =
        last.getFullYear() === now.getFullYear() &&
        last.getMonth() === now.getMonth() &&
        last.getDate() === now.getDate();
      if (sameDay) return;
    }
    await this.updateStreak(userId);
  }

  /**
   * Award points for contest participation
   */
  async awardPointsForContest(userId: string, rank?: number): Promise<void> {
    // Update contests participated count
    const gamification = await this.getGamificationData(userId);
    await userGamificationRepository.createOrUpdate(userId, {
      contestsParticipated: gamification.contestsParticipated + 1,
    });

    let points = this.POINTS.CONTEST_PARTICIPATION;
    
    // Bonus points for ranking
    if (rank !== undefined) {
      if (rank === 1) {
        points += 100; // First place
      } else if (rank <= 3) {
        points += 50; // Top 3
      } else if (rank <= 10) {
        points += 25; // Top 10
      }
    }

    await this.awardPoints(userId, points, 'Contest participation');
  }

  /**
   * Update streak
   */
  async updateStreak(userId: string): Promise<void> {
    try {
      await userGamificationRepository.updateStreak(userId);
      
      // Award streak maintenance points
      const gamification = await this.getGamificationData(userId);
      if (gamification.currentStreak > 0) {
        await this.awardPoints(
          userId,
          this.POINTS.STREAK_MAINTENANCE,
          `Streak maintenance (${gamification.currentStreak} days)`
        );
      }

      // Check for streak badges
      await this.checkBadgeEligibility(userId);
    } catch (error: any) {
      logger.error('Update streak error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to update streak',
      };
    }
  }

  /**
   * Check and update level
   */
  async checkLevelUp(userId: string): Promise<boolean> {
    try {
      const gamification = await this.getGamificationData(userId);
      const totalPoints = gamification.totalPoints;

      // Determine level based on total points
      let newLevelName: LevelName = 'Bronze';
      let newLevel = 1;
      let experiencePointsToNextLevel = 1000;

      for (const [levelName, threshold] of Object.entries(this.LEVEL_THRESHOLDS)) {
        if (totalPoints >= threshold.min && totalPoints <= threshold.max) {
          newLevelName = levelName as LevelName;
          
          // Calculate level number (1-6)
          const levelNames: LevelName[] = ['Bronze', 'Silver', 'Gold', 'Platinum', 'Diamond', 'Master'];
          newLevel = levelNames.indexOf(newLevelName) + 1;
          
          // Calculate experience points to next level
          if (threshold.max !== Infinity) {
            experiencePointsToNextLevel = threshold.max - totalPoints;
          } else {
            experiencePointsToNextLevel = 0;
          }
          break;
        }
      }

      // Check if level changed
      const levelChanged = gamification.levelName !== newLevelName || gamification.currentLevel !== newLevel;

      if (levelChanged) {
        await userGamificationRepository.updateLevel(userId, newLevel, newLevelName, experiencePointsToNextLevel);
        logger.info(`User ${userId} leveled up to ${newLevelName} (Level ${newLevel})`);
        
        // Check for level-up badges
        await this.checkBadgeEligibility(userId);
        
        return true;
      }

      // Update experience points to next level even if level didn't change
      await userGamificationRepository.createOrUpdate(userId, {
        experiencePoints: gamification.totalPoints,
        experiencePointsToNextLevel,
      });

      return false;
    } catch (error: any) {
      logger.error('Check level up error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to check level up',
      };
    }
  }

  /**
   * Check badge eligibility and award badges
   */
  async checkBadgeEligibility(userId: string): Promise<UserBadge[]> {
    try {
      const gamification = await this.getGamificationData(userId);
      const awardedBadges: UserBadge[] = [];

      // Problem solving badges
      if (gamification.problemsSolved >= 1 && !(await userBadgeRepository.hasBadge(userId, 'problem_solving', 'First Problem'))) {
        const badge = await this.awardBadge(userId, 'problem_solving', 'First Problem', 'Solved your first problem!');
        awardedBadges.push(badge);
      }

      if (gamification.problemsSolved >= 10 && !(await userBadgeRepository.hasBadge(userId, 'problem_solving', 'Problem Solver'))) {
        const badge = await this.awardBadge(userId, 'problem_solving', 'Problem Solver', 'Solved 10 problems!');
        awardedBadges.push(badge);
      }

      if (gamification.problemsSolved >= 50 && !(await userBadgeRepository.hasBadge(userId, 'problem_solving', 'Problem Master'))) {
        const badge = await this.awardBadge(userId, 'problem_solving', 'Problem Master', 'Solved 50 problems!');
        awardedBadges.push(badge);
      }

      if (gamification.problemsSolved >= 100 && !(await userBadgeRepository.hasBadge(userId, 'milestone', 'Centurion'))) {
        const badge = await this.awardBadge(userId, 'milestone', 'Centurion', 'Solved 100 problems!');
        awardedBadges.push(badge);
      }

      // Streak badges
      if (gamification.currentStreak >= 7 && !(await userBadgeRepository.hasBadge(userId, 'streak', 'Week Warrior'))) {
        const badge = await this.awardBadge(userId, 'streak', 'Week Warrior', 'Maintained a 7-day streak!');
        awardedBadges.push(badge);
      }

      if (gamification.currentStreak >= 30 && !(await userBadgeRepository.hasBadge(userId, 'streak', 'Monthly Champion'))) {
        const badge = await this.awardBadge(userId, 'streak', 'Monthly Champion', 'Maintained a 30-day streak!');
        awardedBadges.push(badge);
      }

      if (gamification.currentStreak >= 100 && !(await userBadgeRepository.hasBadge(userId, 'streak', 'Century Streak'))) {
        const badge = await this.awardBadge(userId, 'streak', 'Century Streak', 'Maintained a 100-day streak!');
        awardedBadges.push(badge);
      }

      // Contest badges
      if (gamification.contestsParticipated >= 1 && !(await userBadgeRepository.hasBadge(userId, 'contest', 'Contestant'))) {
        const badge = await this.awardBadge(userId, 'contest', 'Contestant', 'Participated in your first contest!');
        awardedBadges.push(badge);
      }

      if (gamification.contestsWon >= 1 && !(await userBadgeRepository.hasBadge(userId, 'contest', 'Winner'))) {
        const badge = await this.awardBadge(userId, 'contest', 'Winner', 'Won your first contest!');
        awardedBadges.push(badge);
      }

      // Level badges
      if (gamification.levelName === 'Silver' && !(await userBadgeRepository.hasBadge(userId, 'milestone', 'Silver Rank'))) {
        const badge = await this.awardBadge(userId, 'milestone', 'Silver Rank', 'Reached Silver level!');
        awardedBadges.push(badge);
      }

      if (gamification.levelName === 'Gold' && !(await userBadgeRepository.hasBadge(userId, 'milestone', 'Gold Rank'))) {
        const badge = await this.awardBadge(userId, 'milestone', 'Gold Rank', 'Reached Gold level!');
        awardedBadges.push(badge);
      }

      if (gamification.levelName === 'Platinum' && !(await userBadgeRepository.hasBadge(userId, 'milestone', 'Platinum Rank'))) {
        const badge = await this.awardBadge(userId, 'milestone', 'Platinum Rank', 'Reached Platinum level!');
        awardedBadges.push(badge);
      }

      if (gamification.levelName === 'Diamond' && !(await userBadgeRepository.hasBadge(userId, 'milestone', 'Diamond Rank'))) {
        const badge = await this.awardBadge(userId, 'milestone', 'Diamond Rank', 'Reached Diamond level!');
        awardedBadges.push(badge);
      }

      if (gamification.levelName === 'Master' && !(await userBadgeRepository.hasBadge(userId, 'milestone', 'Master Rank'))) {
        const badge = await this.awardBadge(userId, 'milestone', 'Master Rank', 'Reached Master level!');
        awardedBadges.push(badge);
      }

      return awardedBadges;
    } catch (error: any) {
      logger.error('Check badge eligibility error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to check badge eligibility',
      };
    }
  }

  /**
   * Award badge to user
   */
  async awardBadge(
    userId: string,
    badgeType: BadgeType,
    badgeName: string,
    badgeDescription?: string,
    badgeIconUrl?: string
  ): Promise<UserBadge> {
    try {
      return await userBadgeRepository.awardBadge(userId, badgeType, badgeName, badgeDescription, badgeIconUrl);
    } catch (error: any) {
      logger.error('Award badge error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to award badge',
      };
    }
  }

  /**
   * Get user badges
   */
  async getUserBadges(userId: string): Promise<UserBadge[]> {
    try {
      return await userBadgeRepository.getByUserId(userId);
    } catch (error: any) {
      logger.error('Get user badges error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch badges',
      };
    }
  }

  /**
   * Get user learning goals
   */
  async getUserLearningGoals(userId: string): Promise<UserLearningGoal[]> {
    try {
      return await userLearningGoalRepository.getByUserId(userId);
    } catch (error: any) {
      logger.error('Get user learning goals error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch learning goals',
      };
    }
  }

  /**
   * Create learning goal
   */
  async createLearningGoal(userId: string, data: {
    goalTitle: string;
    goalDescription?: string | null;
    goalType: 'daily' | 'weekly' | 'monthly' | 'custom';
    targetValue: number;
    unit: 'problems' | 'hours' | 'contests' | 'topics';
    startDate?: Date;
    endDate?: Date | null;
  }): Promise<UserLearningGoal> {
    try {
      return await userLearningGoalRepository.create({
        userId,
        ...data,
      });
    } catch (error: any) {
      logger.error('Create learning goal error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to create learning goal',
      };
    }
  }

  /**
   * Update learning goal
   */
  async updateLearningGoal(id: string, data: {
    goalTitle?: string;
    goalDescription?: string | null;
    goalType?: 'daily' | 'weekly' | 'monthly' | 'custom';
    targetValue?: number;
    currentValue?: number;
    unit?: 'problems' | 'hours' | 'contests' | 'topics';
    endDate?: Date | null;
    status?: 'active' | 'completed' | 'paused' | 'cancelled';
  }): Promise<UserLearningGoal> {
    try {
      return await userLearningGoalRepository.update(id, data);
    } catch (error: any) {
      logger.error('Update learning goal error:', error);
      if (error.statusCode) {
        throw error;
      }
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to update learning goal',
      };
    }
  }

  /**
   * Delete learning goal
   */
  async deleteLearningGoal(id: string): Promise<void> {
    try {
      await userLearningGoalRepository.delete(id);
    } catch (error: any) {
      logger.error('Delete learning goal error:', error);
      if (error.statusCode) {
        throw error;
      }
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to delete learning goal',
      };
    }
  }
}

export const gamificationService = new GamificationService();



