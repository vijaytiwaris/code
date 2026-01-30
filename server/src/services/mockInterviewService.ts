/**
 * Mock Interview Service - Business Logic Layer
 * 
 * Handles mock interview business logic
 */

import { query } from '@/config/database';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';
import {
  MockInterview,
  UserMockInterview,
  MockInterviewSubmission,
  MockInterviewFeedback,
  InterviewFilters,
  CreateMockInterviewSubmissionData,
  CreateFeedbackData,
} from '@/types/interviews';
import { mockInterviewRepository } from '@/repositories/mockInterviewRepository';
import { mockInterviewProblemRepository } from '@/repositories/mockInterviewProblemRepository';
import { userMockInterviewRepository } from '@/repositories/userMockInterviewRepository';
import { mockInterviewSubmissionRepository } from '@/repositories/mockInterviewSubmissionRepository';
import { mockInterviewFeedbackRepository } from '@/repositories/mockInterviewFeedbackRepository';
import { submissionService } from '@/services/submissionService';
import { problemRepository } from '@/repositories/problemRepository';
import { subscriptionService } from '@/services/subscriptionService';

class MockInterviewService {
  /**
   * Get all interviews with filters
   */
  async getAllInterviews(filters?: InterviewFilters): Promise<MockInterview[]> {
    try {
      return await mockInterviewRepository.getAll(filters);
    } catch (error: any) {
      logger.error('Error getting interviews:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch interviews',
      };
    }
  }

  /**
   * Get interview by ID
   */
  async getInterviewById(id: string): Promise<MockInterview> {
    try {
      const interview = await mockInterviewRepository.getById(id);
      if (!interview) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Interview not found',
        };
      }
      return interview;
    } catch (error: any) {
      logger.error('Error getting interview:', error);
      if (error.statusCode) {
        throw error;
      }
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch interview',
      };
    }
  }

  /**
   * Start interview
   */
  async startInterview(userId: string, interviewId: string): Promise<UserMockInterview> {
    try {
      // Verify interview exists
      const interview = await mockInterviewRepository.getById(interviewId);
      if (!interview) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Interview not found',
        };
      }

      if (!interview.isActive) {
        throw {
          statusCode: HttpStatus.BAD_REQUEST,
          message: 'Interview is not active',
        };
      }

      // Check premium access for premium interviews
      if (interview.isPremium) {
        const hasAccess = await subscriptionService.isPremiumFeatureAccessible(userId, 'premium_problems');
        if (!hasAccess) {
          throw {
            statusCode: HttpStatus.FORBIDDEN,
            message: 'Premium subscription required for premium mock interviews',
          };
        }
      }

      return await userMockInterviewRepository.startInterview(userId, interviewId);
    } catch (error: any) {
      logger.error('Error starting interview:', error);
      if (error.statusCode) {
        throw error;
      }
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to start interview',
      };
    }
  }

  /**
   * Submit solution
   */
  async submitSolution(
    userInterviewId: string,
    problemId: string,
    code: string,
    language: string
  ): Promise<MockInterviewSubmission> {
    try {
      // Get user interview session
      const userInterview = await userMockInterviewRepository.getById(userInterviewId);
      if (!userInterview) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Interview session not found',
        };
      }

      if (userInterview.sessionStatus !== 'in_progress') {
        throw {
          statusCode: HttpStatus.BAD_REQUEST,
          message: 'Interview is not in progress',
        };
      }

      // Get problem order
      const problems = await mockInterviewProblemRepository.getByInterviewId(userInterview.interviewId);
      const problem = problems.find((p) => p.problemId === problemId);
      if (!problem) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Problem not found in interview',
        };
      }

      // Submit solution using submission service
      const submission = await submissionService.submitSolution(
        userInterview.userId,
        problemId,
        code,
        language
      );

      // Calculate time taken (from interview start)
      let timeTakenMinutes: number | null = null;
      if (userInterview.startedAt) {
        const now = new Date();
        const timeMs = now.getTime() - userInterview.startedAt.getTime();
        timeTakenMinutes = Math.floor(timeMs / 60000);
      }

      // Check if solved (accepted)
      const isSolved = submission.submissionStatus === 'accepted';

      // Create interview submission record
      const interviewSubmission = await mockInterviewSubmissionRepository.create({
        userInterviewId,
        problemId,
        submissionId: submission.id,
        problemOrder: problem.problemOrder,
        timeTakenMinutes,
        isSolved,
        codeQualityScore: submission.codeQualityScore || null,
      });

      return interviewSubmission;
    } catch (error: any) {
      logger.error('Error submitting solution:', error);
      if (error.statusCode) {
        throw error;
      }
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to submit solution',
      };
    }
  }

  /**
   * Complete interview
   */
  async completeInterview(userInterviewId: string): Promise<MockInterviewFeedback> {
    try {
      const userInterview = await userMockInterviewRepository.getById(userInterviewId);
      if (!userInterview) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Interview session not found',
        };
      }

      if (userInterview.sessionStatus === 'completed') {
        // Already completed, return existing feedback
        const existingFeedback = await mockInterviewFeedbackRepository.getByInterviewId(userInterviewId);
        if (existingFeedback) {
          return existingFeedback;
        }
      }

      // Complete the interview
      const completedInterview = await userMockInterviewRepository.completeInterview(
        userInterviewId,
        new Date()
      );

      // Generate feedback
      return await this.generateFeedback(userInterviewId);
    } catch (error: any) {
      logger.error('Error completing interview:', error);
      if (error.statusCode) {
        throw error;
      }
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to complete interview',
      };
    }
  }

  /**
   * Generate feedback
   */
  async generateFeedback(userInterviewId: string): Promise<MockInterviewFeedback> {
    try {
      const userInterview = await userMockInterviewRepository.getById(userInterviewId);
      if (!userInterview) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Interview session not found',
        };
      }

      // Get all submissions
      const submissions = await mockInterviewSubmissionRepository.getByUserInterviewId(userInterviewId);

      // Calculate metrics
      const problemsSolved = submissions.filter((s) => s.isSolved).length;
      const totalProblems = userInterview.totalProblems || submissions.length;
      const solvedProblems = submissions.filter((s) => s.isSolved);

      // Calculate average time per problem
      let averageTimePerProblem: number | null = null;
      if (solvedProblems.length > 0) {
        const totalTime = solvedProblems.reduce((sum, s) => sum + (s.timeTakenMinutes || 0), 0);
        averageTimePerProblem = totalTime / solvedProblems.length;
      }

      // Calculate code quality score
      let codeQualityScore: number | null = null;
      if (solvedProblems.length > 0) {
        const qualityScores = solvedProblems
          .map((s) => s.codeQualityScore)
          .filter((s): s is number => s !== null);
        if (qualityScores.length > 0) {
          codeQualityScore = qualityScores.reduce((sum, s) => sum + s, 0) / qualityScores.length;
        }
      }

      // Calculate performance rating (1.0 to 5.0)
      let performanceRating: number | null = null;
      if (totalProblems > 0) {
        const solveRate = problemsSolved / totalProblems;
        const timeScore = averageTimePerProblem ? Math.max(0, 1 - (averageTimePerProblem / 60)) : 0.5;
        const qualityScore = codeQualityScore ? codeQualityScore / 100 : 0.5;
        performanceRating = Math.max(1.0, Math.min(5.0, (solveRate * 0.5 + timeScore * 0.25 + qualityScore * 0.25) * 5));
      }

      // Calculate overall score (0-100)
      let overallScore: number | null = null;
      if (totalProblems > 0) {
        const solveRate = (problemsSolved / totalProblems) * 100;
        const timeBonus = averageTimePerProblem ? Math.max(0, 20 - averageTimePerProblem / 3) : 0;
        const qualityBonus = codeQualityScore ? codeQualityScore * 0.2 : 0;
        overallScore = Math.min(100, solveRate + timeBonus + qualityBonus);
      }

      // Update user interview with scores
      await query(
        `UPDATE interviews.user_mock_interviews
        SET performance_rating = $1, overall_score = $2
        WHERE id = $3`,
        [performanceRating, overallScore, userInterviewId]
      );

      // Generate recommendations
      const strengths: string[] = [];
      const areasOfImprovement: string[] = [];
      const recommendedProblems: string[] = [];
      const recommendedTopics: string[] = [];

      if (problemsSolved === totalProblems) {
        strengths.push('Solved all problems successfully');
      } else if (problemsSolved > 0) {
        strengths.push(`Solved ${problemsSolved} out of ${totalProblems} problems`);
      }

      if (averageTimePerProblem && averageTimePerProblem < 30) {
        strengths.push('Fast problem-solving speed');
      } else if (averageTimePerProblem && averageTimePerProblem > 45) {
        areasOfImprovement.push('Time management - try to solve problems faster');
      }

      if (codeQualityScore && codeQualityScore >= 80) {
        strengths.push('High code quality');
      } else if (codeQualityScore && codeQualityScore < 60) {
        areasOfImprovement.push('Code quality - focus on clean code practices');
      }

      if (problemsSolved < totalProblems) {
        areasOfImprovement.push('Problem-solving accuracy - practice more problems');
        recommendedTopics.push('Problem-solving strategies');
      }

      // Get interview problems to recommend similar ones
      const interview = await mockInterviewRepository.getById(userInterview.interviewId);
      if (interview) {
        const interviewProblems = await mockInterviewProblemRepository.getByInterviewId(interview.id);
        for (const ip of interviewProblems) {
          const problem = await problemRepository.getById(ip.problemId);
          if (problem) {
            // Recommend problems with similar difficulty or tags
            const similarProblems = await problemRepository.getAll({
              difficulty: problem.difficultyLevel,
              limit: 3,
            });
            similarProblems.forEach((p) => {
              if (!recommendedProblems.includes(p.id)) {
                recommendedProblems.push(p.id);
              }
            });
          }
        }
      }

      // Create performance summary
      const performanceSummary = `Solved ${problemsSolved}/${totalProblems} problems. ${
        averageTimePerProblem ? `Average time: ${Math.round(averageTimePerProblem)} minutes. ` : ''
      }${
        codeQualityScore ? `Code quality score: ${Math.round(codeQualityScore)}/100. ` : ''
      }Overall performance: ${overallScore ? Math.round(overallScore) : 'N/A'}/100.`;

      // Create feedback
      const feedbackData: CreateFeedbackData = {
        userInterviewId,
        performanceSummary,
        strengths: strengths.length > 0 ? strengths : null,
        areasOfImprovement: areasOfImprovement.length > 0 ? areasOfImprovement : null,
        recommendedProblems: recommendedProblems.length > 0 ? recommendedProblems : null,
        recommendedTopics: recommendedTopics.length > 0 ? recommendedTopics : null,
        interviewReport: {
          problemsSolved,
          totalProblems,
          averageTimePerProblem,
          codeQualityScore,
          performanceRating,
          overallScore,
          submissions: submissions.map((s) => ({
            problemId: s.problemId,
            problemOrder: s.problemOrder,
            isSolved: s.isSolved,
            timeTakenMinutes: s.timeTakenMinutes,
            codeQualityScore: s.codeQualityScore,
          })),
        },
      };

      return await mockInterviewFeedbackRepository.create(feedbackData);
    } catch (error: any) {
      logger.error('Error generating feedback:', error);
      if (error.statusCode) {
        throw error;
      }
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to generate feedback',
      };
    }
  }
}

export const mockInterviewService = new MockInterviewService();

