/**
 * Contest Service - Business Logic Layer
 * 
 * Orchestrates contest-related operations
 */

import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';
import {
  Contest,
  ContestFilters,
  CreateContestData,
  UpdateContestData,
  ContestParticipant,
  ContestProblem,
} from '@/types/contests';
import { contestRepository } from '@/repositories/contestRepository';
import { contestProblemRepository } from '@/repositories/contestProblemRepository';
import { contestParticipantRepository } from '@/repositories/contestParticipantRepository';
import { contestSubmissionRepository } from '@/repositories/contestSubmissionRepository';
import { contestAnnouncementRepository } from '@/repositories/contestAnnouncementRepository';

class ContestService {
  /**
   * Get all contests with filters
   */
  async getAllContests(filters?: ContestFilters): Promise<Contest[]> {
    try {
      return await contestRepository.getAll(filters);
    } catch (error: any) {
      logger.error('Error fetching contests:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch contests',
      };
    }
  }

  /**
   * Get contest by ID
   */
  async getContestById(id: string): Promise<Contest> {
    try {
      const contest = await contestRepository.getById(id);

      if (!contest) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Contest not found',
        };
      }

      return contest;
    } catch (error: any) {
      if (error.statusCode) {
        throw error;
      }
      logger.error('Error fetching contest:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch contest',
      };
    }
  }

  /**
   * Create contest
   */
  async createContest(data: CreateContestData): Promise<Contest> {
    try {
      // Validate dates
      if (data.endDate <= data.startDate) {
        throw {
          statusCode: HttpStatus.BAD_REQUEST,
          message: 'End date must be after start date',
        };
      }

      // Validate duration
      const calculatedDuration = Math.floor(
        (data.endDate.getTime() - data.startDate.getTime()) / (1000 * 60)
      );
      if (data.durationMinutes !== calculatedDuration) {
        logger.warn(`Duration mismatch: provided ${data.durationMinutes}, calculated ${calculatedDuration}`);
      }

      return await contestRepository.create(data);
    } catch (error: any) {
      if (error.statusCode) {
        throw error;
      }
      logger.error('Error creating contest:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: error.message || 'Failed to create contest',
      };
    }
  }

  /**
   * Update contest
   */
  async updateContest(id: string, data: UpdateContestData): Promise<Contest> {
    try {
      const existingContest = await contestRepository.getById(id);
      if (!existingContest) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Contest not found',
        };
      }

      // Validate dates if provided
      const startDate = data.startDate || existingContest.startDate;
      const endDate = data.endDate || existingContest.endDate;
      if (endDate <= startDate) {
        throw {
          statusCode: HttpStatus.BAD_REQUEST,
          message: 'End date must be after start date',
        };
      }

      return await contestRepository.update(id, data);
    } catch (error: any) {
      if (error.statusCode) {
        throw error;
      }
      logger.error('Error updating contest:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to update contest',
      };
    }
  }

  /**
   * Register user for contest
   */
  async registerForContest(contestId: string, userId: string): Promise<ContestParticipant> {
    try {
      const contest = await contestRepository.getById(contestId);
      if (!contest) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Contest not found',
        };
      }

      // Check if registration is required
      if (contest.registrationRequired) {
        // Check registration deadline
        if (contest.registrationDeadline && new Date() > contest.registrationDeadline) {
          throw {
            statusCode: HttpStatus.BAD_REQUEST,
            message: 'Registration deadline has passed',
          };
        }
      }

      // Check if already registered
      const existing = await contestParticipantRepository.getByContestAndUser(contestId, userId);
      if (existing) {
        throw {
          statusCode: HttpStatus.CONFLICT,
          message: 'User is already registered for this contest',
        };
      }

      // Check capacity
      if (contest.maxParticipants) {
        const participants = await contestParticipantRepository.getByContestId(contestId);
        if (participants.length >= contest.maxParticipants) {
          throw {
            statusCode: HttpStatus.BAD_REQUEST,
            message: 'Contest is full',
          };
        }
      }

      return await contestParticipantRepository.register(contestId, userId);
    } catch (error: any) {
      if (error.statusCode) {
        throw error;
      }
      logger.error('Error registering for contest:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to register for contest',
      };
    }
  }

  /**
   * Calculate leaderboard for contest
   */
  async calculateLeaderboard(contestId: string): Promise<ContestParticipant[]> {
    try {
      const contest = await contestRepository.getById(contestId);
      if (!contest) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Contest not found',
        };
      }

      const participants = await contestParticipantRepository.getByContestId(contestId);
      const contestProblems = await contestProblemRepository.getByContestId(contestId);

      // Calculate scores for each participant
      for (const participant of participants) {
        const submissions = await contestSubmissionRepository.getByParticipantId(participant.id);
        
        let totalScore = 0;
        let totalPenalty = 0;
        let problemsSolved = 0;

        // Group submissions by problem
        const problemSubmissions: Record<string, any[]> = {};
        for (const submission of submissions) {
          if (!problemSubmissions[submission.problemId]) {
            problemSubmissions[submission.problemId] = [];
          }
          problemSubmissions[submission.problemId].push(submission);
        }

        // Calculate score for each problem
        for (const contestProblem of contestProblems) {
          const problemSubs = problemSubmissions[contestProblem.problemId] || [];
          
          // Find first accepted submission
          const acceptedSub = problemSubs.find(sub => sub.isAccepted);
          
          if (acceptedSub) {
            problemsSolved++;
            totalScore += contestProblem.problemPoints;
            
            // Calculate penalty
            const wrongSubmissions = problemSubs.filter(
              sub => !sub.isAccepted && sub.submissionTime < acceptedSub.submissionTime
            );
            const penaltyMinutes = wrongSubmissions.length * contest.penaltyPerWrongSubmission;
            totalPenalty += acceptedSub.minutesFromStart || 0;
            totalPenalty += penaltyMinutes;
          }
        }

        // Update participant scores
        await contestParticipantRepository.updateScore(participant.id, {
          totalScore,
          totalPenalty,
          problemsSolved,
        });
      }

      // Re-fetch participants with updated scores and calculate ranks
      const updatedParticipants = await contestParticipantRepository.getByContestId(contestId);
      
      // Sort by score (desc), then penalty (asc)
      updatedParticipants.sort((a, b) => {
        if (b.totalScore !== a.totalScore) {
          return b.totalScore - a.totalScore;
        }
        return a.totalPenalty - b.totalPenalty;
      });

      // Assign ranks
      for (let i = 0; i < updatedParticipants.length; i++) {
        const participant = updatedParticipants[i];
        await contestParticipantRepository.updateScore(participant.id, {
          rank: i + 1,
        });
      }

      // Return final leaderboard
      return await contestParticipantRepository.getByContestId(contestId);
    } catch (error: any) {
      if (error.statusCode) {
        throw error;
      }
      logger.error('Error calculating leaderboard:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to calculate leaderboard',
      };
    }
  }

  /**
   * Get contest problems
   */
  async getContestProblems(contestId: string): Promise<ContestProblem[]> {
    try {
      return await contestProblemRepository.getByContestId(contestId);
    } catch (error: any) {
      logger.error('Error fetching contest problems:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch contest problems',
      };
    }
  }

  /**
   * Get contest participants
   */
  async getContestParticipants(contestId: string): Promise<ContestParticipant[]> {
    try {
      return await contestParticipantRepository.getByContestId(contestId);
    } catch (error: any) {
      logger.error('Error fetching contest participants:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch contest participants',
      };
    }
  }
}

export const contestService = new ContestService();

