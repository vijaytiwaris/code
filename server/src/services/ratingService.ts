/**
 * Rating Service - Business Logic Layer
 * 
 * Handles rating calculations, ELO system, and division assignment
 */

import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';
import {
  UserRating,
  RatingHistory,
  CreateUserRatingData,
  UpdateUserRatingData,
  CreateRatingHistoryData,
  ContestPerformance,
  Division,
  RatingCategory,
  ChangeReason,
} from '@/types/ratings';
import { userRatingRepository } from '@/repositories/userRatingRepository';
import { ratingHistoryRepository } from '@/repositories/ratingHistoryRepository';

class RatingService {
  // ELO rating constants
  private readonly K_FACTOR = 32; // Standard K-factor for ELO
  private readonly INITIAL_RATING = 1500;

  // Division thresholds (LeetCode-style)
  private readonly DIVISION_THRESHOLDS: Record<Division, number> = {
    Bronze: 0,
    Silver: 1200,
    Gold: 1400,
    Platinum: 1600,
    Diamond: 1900,
    Master: 2400,
  };

  /**
   * Get user rating
   */
  async getUserRating(userId: string): Promise<UserRating> {
    try {
      let rating = await userRatingRepository.getByUserId(userId);

      if (!rating) {
        // Create initial rating if doesn't exist
        rating = await userRatingRepository.createOrUpdate({
          userId,
          currentRating: this.INITIAL_RATING,
          peakRating: this.INITIAL_RATING,
          division: 'Bronze',
        });
      }

      return rating;
    } catch (error: any) {
      logger.error('Error getting user rating:', error);
      throw {
        statusCode: error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR,
        message: error.message || 'Failed to get user rating',
      };
    }
  }

  /**
   * Calculate ELO rating change
   * 
   * @param oldRating - Current rating of the player
   * @param opponentRating - Average rating of opponents (or expected performance)
   * @param result - 'win', 'loss', or 'draw'
   * @returns New rating
   */
  calculateELORating(
    oldRating: number,
    opponentRating: number,
    result: 'win' | 'loss' | 'draw'
  ): number {
    // Expected score (probability of winning)
    const expectedScore = 1 / (1 + Math.pow(10, (opponentRating - oldRating) / 400));

    // Actual score based on result
    let actualScore: number;
    switch (result) {
      case 'win':
        actualScore = 1;
        break;
      case 'loss':
        actualScore = 0;
        break;
      case 'draw':
        actualScore = 0.5;
        break;
      default:
        actualScore = 0.5;
    }

    // Calculate new rating
    const ratingChange = Math.round(this.K_FACTOR * (actualScore - expectedScore));
    const newRating = oldRating + ratingChange;

    return Math.max(0, newRating); // Ensure rating doesn't go negative
  }

  /**
   * Calculate rating based on contest performance
   * Uses percentile-based rating system (similar to LeetCode)
   */
  calculateContestRating(
    oldRating: number,
    rank: number,
    totalParticipants: number
  ): number {
    // Percentile performance (lower rank = better performance)
    const percentile = (rank / totalParticipants) * 100;

    // Expected performance based on current rating
    // Higher rated users are expected to perform better
    const expectedPercentile = this.getExpectedPercentile(oldRating);

    // Calculate rating change based on performance vs expectation
    let ratingChange: number;
    if (percentile < expectedPercentile) {
      // Performed better than expected - gain rating
      const improvement = expectedPercentile - percentile;
      ratingChange = Math.round(improvement * 2); // Scale factor
    } else {
      // Performed worse than expected - lose rating
      const decline = percentile - expectedPercentile;
      ratingChange = -Math.round(decline * 1.5); // Slightly less penalty
    }

    // Cap rating changes for new users
    if (oldRating < 1600) {
      ratingChange = Math.max(-100, Math.min(100, ratingChange));
    }

    return Math.max(0, oldRating + ratingChange);
  }

  /**
   * Get expected percentile based on rating
   */
  private getExpectedPercentile(rating: number): number {
    if (rating < 1200) return 80; // Bronze users expected at 80th percentile
    if (rating < 1400) return 70; // Silver users expected at 70th percentile
    if (rating < 1600) return 60; // Gold users expected at 60th percentile
    if (rating < 1900) return 50; // Platinum users expected at 50th percentile
    if (rating < 2400) return 30; // Diamond users expected at 30th percentile
    return 10; // Master users expected at 10th percentile
  }

  /**
   * Update rating after contest
   */
  async updateRatingAfterContest(
    userId: string,
    contestId: string,
    performance: ContestPerformance
  ): Promise<UserRating> {
    try {
      // Get current rating
      const currentRating = await this.getUserRating(userId);
      const oldRating = currentRating.currentRating;
      const oldDivision = currentRating.division;

      // Calculate new rating
      const newRating = this.calculateContestRating(
        oldRating,
        performance.rank,
        performance.totalParticipants
      );

      // Determine division
      const newDivision = this.getDivisionFromRating(newRating);

      // Update rating
      const updatedRating = await userRatingRepository.update(userId, {
        currentRating: newRating,
        peakRating: Math.max(currentRating.peakRating, newRating),
        division: newDivision,
        ratingChange: newRating - oldRating,
        lastRatingUpdate: new Date(),
        contestsParticipated: currentRating.contestsParticipated + 1,
        contestsWon: performance.rank === 1 ? currentRating.contestsWon + 1 : currentRating.contestsWon,
        bestRank: currentRating.bestRank
          ? Math.min(currentRating.bestRank, performance.rank)
          : performance.rank,
        averageRank: this.calculateAverageRank(
          currentRating.averageRank,
          currentRating.contestsParticipated,
          performance.rank
        ),
      });

      // Create rating history entry
      await ratingHistoryRepository.create({
        userId,
        contestId,
        oldRating,
        newRating,
        ratingChange: newRating - oldRating,
        ratingCategory: 'contest',
        changeReason: 'contest_participation',
        divisionBefore: oldDivision,
        divisionAfter: newDivision,
        rankBefore: null, // Could be fetched from previous leaderboard
        rankAfter: null, // Could be fetched from current leaderboard
      });

      logger.info(`Updated rating for user ${userId}: ${oldRating} -> ${newRating}`);

      return updatedRating;
    } catch (error: any) {
      logger.error('Error updating rating after contest:', error);
      throw {
        statusCode: error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR,
        message: error.message || 'Failed to update rating after contest',
      };
    }
  }

  /**
   * Calculate average rank
   */
  private calculateAverageRank(
    currentAverage: number | null,
    contestsParticipated: number,
    newRank: number
  ): number {
    if (!currentAverage) {
      return newRank;
    }
    return (currentAverage * contestsParticipated + newRank) / (contestsParticipated + 1);
  }

  /**
   * Get division from rating
   */
  getDivisionFromRating(rating: number): Division {
    if (rating >= this.DIVISION_THRESHOLDS.Master) return 'Master';
    if (rating >= this.DIVISION_THRESHOLDS.Diamond) return 'Diamond';
    if (rating >= this.DIVISION_THRESHOLDS.Platinum) return 'Platinum';
    if (rating >= this.DIVISION_THRESHOLDS.Gold) return 'Gold';
    if (rating >= this.DIVISION_THRESHOLDS.Silver) return 'Silver';
    return 'Bronze';
  }

  /**
   * Update division based on current rating
   */
  async updateDivision(userId: string): Promise<void> {
    try {
      const rating = await this.getUserRating(userId);
      const newDivision = this.getDivisionFromRating(rating.currentRating);

      if (newDivision !== rating.division) {
        await userRatingRepository.update(userId, {
          division: newDivision,
        });
        logger.info(`Updated division for user ${userId}: ${rating.division} -> ${newDivision}`);
      }
    } catch (error: any) {
      logger.error('Error updating division:', error);
      throw {
        statusCode: error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR,
        message: error.message || 'Failed to update division',
      };
    }
  }

  /**
   * Get rating history
   */
  async getRatingHistory(userId: string): Promise<RatingHistory[]> {
    try {
      return await ratingHistoryRepository.getByUserId(userId);
    } catch (error: any) {
      logger.error('Error getting rating history:', error);
      throw {
        statusCode: error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR,
        message: error.message || 'Failed to get rating history',
      };
    }
  }
}

export const ratingService = new RatingService();



