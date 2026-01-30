/**
 * Submission Service - Business Logic Layer
 * 
 * Orchestrates submission-related operations
 */

import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';
import {
  Submission,
  SubmissionFilters,
  CreateSubmissionData,
  SubmissionStatus,
  ProblemStatus,
} from '@/types/submissions';
import { submissionRepository } from '@/repositories/submissionRepository';
import { submissionTestResultRepository } from '@/repositories/submissionTestResultRepository';
import { userProblemStatusRepository } from '@/repositories/userProblemStatusRepository';
import { testCaseRepository } from '@/repositories/testCaseRepository';
import { problemRepository } from '@/repositories/problemRepository';
import { codeExecutionService } from './codeExecutionService';

class SubmissionService {
  /**
   * Submit solution for a problem
   */
  async submitSolution(
    userId: string,
    problemId: string,
    code: string,
    language: string
  ): Promise<Submission> {
    try {
      // 1. Create submission record with status 'pending'
      const submissionData: CreateSubmissionData = {
        userId,
        problemId,
        language: language as any,
        codeContent: code,
      };

      let submission = await submissionRepository.create(submissionData);
      logger.info(`Created submission ${submission.id} for user ${userId}, problem ${problemId}`);

      // Note: Status remains 'pending' until final status is determined
      // Database constraint doesn't allow 'processing' status

      try {
        // 3. Get test cases for the problem
        const testCases = await testCaseRepository.getByProblemId(problemId);

        if (testCases.length === 0) {
          // If no test cases, save submission with a note but don't execute
          logger.warn(`No test cases found for problem ${problemId}, saving submission without execution`);
          submission = await submissionRepository.update(submission.id, {
            submissionStatus: 'internal_error',
            errorMessage: 'No test cases found for this problem. Submission saved but not evaluated.',
            totalTestCases: 0,
            testCasesPassed: 0,
          });
          
          // Still update problem statistics (count as submission)
          await this.updateProblemStatistics(problemId, false);
          
          return submission;
        }

        // 4. Execute code with all test cases
        const executionResults = await codeExecutionService.executeWithTestCases(
          code,
          language as any,
          testCases
        );

        // 5. Process results and create test result records
        let testCasesPassed = 0;
        let totalExecutionTime = 0;
        let maxMemoryUsed = 0;
        let hasError = false;
        let errorMessage: string | null = null;

        for (const result of executionResults) {
          // Create test result record
          await submissionTestResultRepository.create({
            submissionId: submission.id,
            testCaseId: result.testCaseId,
            executionStatus: result.status,
            executionTime: result.executionTime,
            memoryUsed: result.memoryUsed,
            actualOutput: result.output,
            errorMessage: result.error,
          });

          if (result.passed) {
            testCasesPassed++;
          } else {
            hasError = true;
            if (result.error && !errorMessage) {
              errorMessage = result.error;
            }
          }

          if (result.executionTime) {
            totalExecutionTime += result.executionTime;
          }

          if (result.memoryUsed && result.memoryUsed > maxMemoryUsed) {
            maxMemoryUsed = result.memoryUsed;
          }
        }

        // 6. Determine final submission status
        const allPassed = testCasesPassed === testCases.length;
        let finalStatus: SubmissionStatus;

        if (allPassed) {
          finalStatus = 'accepted';
        } else if (hasError) {
          // Check for specific error types
          if (errorMessage?.includes('Time limit exceeded') || errorMessage?.includes('timeout')) {
            finalStatus = 'time_limit_exceeded';
          } else if (errorMessage?.includes('Memory') || errorMessage?.includes('memory')) {
            finalStatus = 'memory_limit_exceeded';
          } else if (errorMessage?.includes('Syntax') || errorMessage?.includes('compile')) {
            finalStatus = 'compilation_error';
          } else {
            finalStatus = 'runtime_error';
          }
        } else {
          finalStatus = 'wrong_answer';
        }

        // 7. Update submission with results
        submission = await submissionRepository.update(submission.id, {
          submissionStatus: finalStatus,
          executionTime: totalExecutionTime,
          memoryUsed: maxMemoryUsed,
          testCasesPassed,
          totalTestCases: testCases.length,
          errorMessage: errorMessage || undefined,
        });

        // 8. Update user problem status
        await this.updateUserProblemStatus(userId, problemId, submission, allPassed);

        // 9. Mark as best submission if accepted and better than previous
        if (allPassed) {
          await this.updateBestSubmission(userId, problemId, submission);
        }

        // 10. Update problem statistics (total_submissions, total_acceptances, acceptance_rate)
        await this.updateProblemStatistics(problemId, allPassed);

        logger.info(
          `Submission ${submission.id} processed: ${testCasesPassed}/${testCases.length} test cases passed, status: ${finalStatus}`
        );

        return submission;
      } catch (error: any) {
        // Update submission with error status
        logger.error('Error processing submission:', error);
        submission = await submissionRepository.update(submission.id, {
          submissionStatus: 'internal_error',
          errorMessage: error.message || 'Internal error during execution',
        });
        throw error;
      }
    } catch (error: any) {
      logger.error('Error submitting solution:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: error.message || 'Failed to submit solution',
      };
    }
  }

  /**
   * Get submission by ID
   */
  async getSubmissionById(id: string): Promise<Submission & { problem?: { id: string; problemTitle: string; problemSlug: string; difficultyLevel: string } }> {
    try {
      const submission = await submissionRepository.getById(id);

      if (!submission) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Submission not found',
        };
      }

      // Fetch problem information
      let problem: { id: string; problemTitle: string; problemSlug: string; difficultyLevel: string } | undefined = undefined;
      try {
        const problemData = await problemRepository.getById(submission.problemId);
        if (problemData) {
          problem = {
            id: problemData.id,
            problemTitle: problemData.problemTitle,
            problemSlug: problemData.problemSlug,
            difficultyLevel: problemData.difficultyLevel,
          };
        }
      } catch (err) {
        logger.warn(`Failed to fetch problem ${submission.problemId} for submission ${id}:`, err);
      }

      return { ...submission, problem };
    } catch (error: any) {
      if (error.statusCode) {
        throw error;
      }
      logger.error('Error fetching submission:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch submission',
      };
    }
  }

  /**
   * Get user submissions
   */
  async getUserSubmissions(userId: string, filters?: SubmissionFilters): Promise<Submission[]> {
    try {
      return await submissionRepository.getAll({
        ...filters,
        userId,
      });
    } catch (error: any) {
      logger.error('Error fetching user submissions:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch user submissions',
      };
    }
  }

  /**
   * Get problem submissions
   */
  async getProblemSubmissions(problemId: string): Promise<Submission[]> {
    try {
      return await submissionRepository.getByProblemId(problemId);
    } catch (error: any) {
      logger.error('Error fetching problem submissions:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch problem submissions',
      };
    }
  }

  /**
   * Update user problem status
   */
  private async updateUserProblemStatus(
    userId: string,
    problemId: string,
    submission: Submission,
    isAccepted: boolean
  ): Promise<void> {
    try {
      const existingStatus = await userProblemStatusRepository.getByUserAndProblem(userId, problemId);

      let newStatus: ProblemStatus;
      if (isAccepted) {
        newStatus = 'solved';
      } else {
        newStatus = 'attempted';
      }

      await userProblemStatusRepository.createOrUpdate({
        userId,
        problemId,
        status: newStatus,
        attemptCount: existingStatus ? existingStatus.attemptCount + 1 : 1,
        lastAttemptedAt: new Date(),
        bestSubmissionId: isAccepted ? submission.id : existingStatus?.bestSubmissionId || undefined,
        solvedAt: isAccepted ? new Date() : existingStatus?.solvedAt || undefined,
      });
    } catch (error: any) {
      logger.error('Error updating user problem status:', error);
      // Don't throw, as this is not critical for submission
    }
  }

  /**
   * Update best submission
   */
  private async updateBestSubmission(
    userId: string,
    problemId: string,
    submission: Submission
  ): Promise<void> {
    try {
      const currentBest = await submissionRepository.getBestSubmission(userId, problemId);

      // If no best submission exists, or this one is better
      if (!currentBest || this.isBetterSubmission(submission, currentBest)) {
        // Unmark all previous best submissions
        await submissionRepository.unmarkBestSubmissions(userId, problemId);

        // Mark this as best
        await submissionRepository.update(submission.id, {
          isBestSubmission: true,
        });

        // Update user problem status with best submission ID
        await userProblemStatusRepository.createOrUpdate({
          userId,
          problemId,
          bestSubmissionId: submission.id,
        });
      }
    } catch (error: any) {
      logger.error('Error updating best submission:', error);
      // Don't throw, as this is not critical for submission
    }
  }

  /**
   * Check if submission is better than current best
   */
  private isBetterSubmission(newSubmission: Submission, currentBest: Submission): boolean {
    // Better if:
    // 1. Faster execution time (if both accepted)
    // 2. Less memory used (if same execution time)
    if (newSubmission.executionTime && currentBest.executionTime) {
      if (newSubmission.executionTime < currentBest.executionTime) {
        return true;
      }
      if (newSubmission.executionTime === currentBest.executionTime) {
        if (newSubmission.memoryUsed && currentBest.memoryUsed) {
          return newSubmission.memoryUsed < currentBest.memoryUsed;
        }
      }
    }

    // If current best doesn't have execution time, new one is better
    if (!currentBest.executionTime && newSubmission.executionTime) {
      return true;
    }

    return false;
  }

  /**
   * Update problem statistics (total_submissions, total_acceptances, acceptance_rate)
   */
  private async updateProblemStatistics(problemId: string, isAccepted: boolean): Promise<void> {
    try {
      // Get current problem statistics
      const problem = await problemRepository.getById(problemId);
      if (!problem) {
        logger.warn(`Problem ${problemId} not found for statistics update`);
        return;
      }

      // Calculate new statistics
      const newTotalSubmissions = (problem.totalSubmissions || 0) + 1;
      const newTotalAcceptances = isAccepted 
        ? (problem.totalAcceptances || 0) + 1 
        : (problem.totalAcceptances || 0);
      
      // Calculate acceptance rate (percentage)
      const newAcceptanceRate = newTotalSubmissions > 0
        ? (newTotalAcceptances / newTotalSubmissions) * 100
        : 0;

      // Update problem statistics
      await problemRepository.update(problemId, {
        totalSubmissions: newTotalSubmissions,
        totalAcceptances: newTotalAcceptances,
        acceptanceRate: parseFloat(newAcceptanceRate.toFixed(2)), // Round to 2 decimal places
      });

      logger.info(
        `Updated problem ${problemId} statistics: ${newTotalAcceptances}/${newTotalSubmissions} accepted (${newAcceptanceRate.toFixed(2)}%)`
      );
    } catch (error: any) {
      logger.error('Error updating problem statistics:', error);
      // Don't throw, as this is not critical for submission
    }
  }
}

export const submissionService = new SubmissionService();

