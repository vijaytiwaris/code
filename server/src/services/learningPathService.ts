/**
 * Learning Path Service - Business Logic Layer
 * 
 * Orchestrates learning path-related operations
 */

import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';
import {
  LearningPath,
  LearningPathProblem,
  UserPathProgress,
  CreateLearningPathData,
  UpdateLearningPathData,
} from '@/types/learning';
import { Problem } from '@/types/problems';
import { learningPathRepository } from '@/repositories/learningPathRepository';
import { learningPathProblemRepository } from '@/repositories/learningPathProblemRepository';
import { userPathProgressRepository } from '@/repositories/userPathProgressRepository';
import { problemRepository } from '@/repositories/problemRepository';
import { userProblemStatusRepository } from '@/repositories/userProblemStatusRepository';

class LearningPathService {
  /**
   * Get all learning paths
   */
  async getAllPaths(): Promise<LearningPath[]> {
    try {
      return await learningPathRepository.getAll();
    } catch (error: any) {
      logger.error('Error fetching learning paths:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch learning paths',
      };
    }
  }

  /**
   * Get learning path by ID
   */
  async getPathById(id: string): Promise<LearningPath> {
    try {
      const path = await learningPathRepository.getById(id);

      if (!path) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Learning path not found',
        };
      }

      return path;
    } catch (error: any) {
      if (error.statusCode) {
        throw error;
      }
      logger.error('Error fetching learning path:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch learning path',
      };
    }
  }

  /**
   * Create learning path
   */
  async createPath(data: CreateLearningPathData): Promise<LearningPath> {
    try {
      return await learningPathRepository.create(data);
    } catch (error: any) {
      logger.error('Error creating learning path:', error);
      throw {
        statusCode: error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR,
        message: error.message || 'Failed to create learning path',
      };
    }
  }

  /**
   * Update learning path
   */
  async updatePath(id: string, data: UpdateLearningPathData): Promise<LearningPath> {
    try {
      return await learningPathRepository.update(id, data);
    } catch (error: any) {
      logger.error('Error updating learning path:', error);
      throw {
        statusCode: error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR,
        message: error.message || 'Failed to update learning path',
      };
    }
  }

  /**
   * Delete learning path
   */
  async deletePath(id: string): Promise<void> {
    try {
      await learningPathRepository.softDelete(id);
    } catch (error: any) {
      logger.error('Error deleting learning path:', error);
      throw {
        statusCode: error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR,
        message: error.message || 'Failed to delete learning path',
      };
    }
  }

  /**
   * Enroll user in path
   */
  async enrollUserInPath(userId: string, pathId: string): Promise<UserPathProgress> {
    try {
      // Verify path exists
      const path = await learningPathRepository.getById(pathId);
      if (!path) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Learning path not found',
        };
      }

      // Get total problems in path
      const totalProblems = await learningPathProblemRepository.getTotalProblems(pathId);

      // Enroll user (or update last accessed if already enrolled)
      return await userPathProgressRepository.enrollUser(userId, pathId, totalProblems);
    } catch (error: any) {
      logger.error('Error enrolling user in path:', error);
      throw {
        statusCode: error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR,
        message: error.message || 'Failed to enroll user in path',
      };
    }
  }

  /**
   * Get path progress for user
   */
  async getPathProgress(userId: string, pathId: string): Promise<UserPathProgress> {
    try {
      const progress = await userPathProgressRepository.getByUserAndPath(userId, pathId);

      if (!progress) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'User not enrolled in this path',
        };
      }

      return progress;
    } catch (error: any) {
      if (error.statusCode) {
        throw error;
      }
      logger.error('Error fetching path progress:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch path progress',
      };
    }
  }

  /**
   * Update path progress when user solves a problem
   */
  async updatePathProgress(userId: string, pathId: string, problemId: string): Promise<UserPathProgress> {
    try {
      // Get current progress
      let progress = await userPathProgressRepository.getByUserAndPath(userId, pathId);
      
      if (!progress) {
        // Auto-enroll if not enrolled
        progress = await this.enrollUserInPath(userId, pathId);
      }

      // Get all problems in path (ordered)
      const pathProblems = await learningPathProblemRepository.getByPathId(pathId);
      
      if (pathProblems.length === 0) {
        throw {
          statusCode: HttpStatus.BAD_REQUEST,
          message: 'Path has no problems',
        };
      }

      // Find the problem in the path
      const problemIndex = pathProblems.findIndex((p) => p.problemId === problemId);
      if (problemIndex === -1) {
        throw {
          statusCode: HttpStatus.BAD_REQUEST,
          message: 'Problem not found in this path',
        };
      }

      // Check if user has solved this problem
      const userProblemStatus = await userProblemStatusRepository.getByUserAndProblem(userId, problemId);
      const isSolved = userProblemStatus?.status === 'solved';

      if (!isSolved) {
        // Problem not solved yet, return current progress
        return progress;
      }

      // Count solved problems up to and including current problem
      let solvedCount = 0;
      for (let i = 0; i <= problemIndex; i++) {
        const pathProblem = pathProblems[i];
        const status = await userProblemStatusRepository.getByUserAndProblem(userId, pathProblem.problemId);
        if (status?.status === 'solved') {
          solvedCount++;
        }
      }

      // Calculate completion percentage
      const totalProblems = pathProblems.length;
      const completionPercentage = (solvedCount / totalProblems) * 100;

      // Determine next problem order (current problem order + 1, or stay at current if not all previous are solved)
      let nextProblemOrder = progress.currentProblemOrder;
      if (solvedCount > progress.problemsCompleted) {
        // User has made progress, update to next unsolved problem
        for (let i = problemIndex + 1; i < pathProblems.length; i++) {
          const nextProblem = pathProblems[i];
          const nextStatus = await userProblemStatusRepository.getByUserAndProblem(userId, nextProblem.problemId);
          if (nextStatus?.status !== 'solved') {
            nextProblemOrder = nextProblem.problemOrder;
            break;
          }
        }
        // If all problems are solved, set to last problem order
        if (completionPercentage >= 100) {
          nextProblemOrder = pathProblems[pathProblems.length - 1].problemOrder;
        }
      }

      // Update progress
      return await userPathProgressRepository.updateProgress(
        userId,
        pathId,
        nextProblemOrder,
        completionPercentage,
        solvedCount,
        totalProblems
      );
    } catch (error: any) {
      logger.error('Error updating path progress:', error);
      throw {
        statusCode: error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR,
        message: error.message || 'Failed to update path progress',
      };
    }
  }

  /**
   * Get next problem for user in path
   */
  async getNextProblem(userId: string, pathId: string): Promise<Problem | null> {
    try {
      // Get progress
      const progress = await userPathProgressRepository.getByUserAndPath(userId, pathId);
      
      if (!progress) {
        // Auto-enroll if not enrolled
        await this.enrollUserInPath(userId, pathId);
        // Get first problem
        const pathProblems = await learningPathProblemRepository.getByPathId(pathId);
        if (pathProblems.length === 0) {
          return null;
        }
        const firstProblem = await problemRepository.getById(pathProblems[0].problemId);
        return firstProblem;
      }

      // Get all problems in path (ordered)
      const pathProblems = await learningPathProblemRepository.getByPathId(pathId);
      
      if (pathProblems.length === 0) {
        return null;
      }

      // Find next unsolved problem starting from current_problem_order
      for (const pathProblem of pathProblems) {
        if (pathProblem.problemOrder >= progress.currentProblemOrder) {
          const userStatus = await userProblemStatusRepository.getByUserAndProblem(userId, pathProblem.problemId);
          if (userStatus?.status !== 'solved') {
            const problem = await problemRepository.getById(pathProblem.problemId);
            return problem;
          }
        }
      }

      // All problems are solved
      return null;
    } catch (error: any) {
      logger.error('Error getting next problem:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to get next problem',
      };
    }
  }
}

export const learningPathService = new LearningPathService();



