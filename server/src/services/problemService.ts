/**
 * Problem Service - Business Logic Layer
 * 
 * Orchestrates problem-related operations using repositories
 */

import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';
import {
  Problem,
  ProblemFilters,
  CreateProblemData,
  UpdateProblemData,
  ProblemCategory,
  ProblemTag,
  Company,
  TestCase,
  ProblemHint,
} from '@/types/problems';
import { problemRepository } from '@/repositories/problemRepository';
import { problemCategoryRepository } from '@/repositories/problemCategoryRepository';
import { problemTagRepository } from '@/repositories/problemTagRepository';
import { companyRepository } from '@/repositories/companyRepository';
import { testCaseRepository } from '@/repositories/testCaseRepository';
import { problemHintRepository } from '@/repositories/problemHintRepository';
import { problemTagMappingRepository } from '@/repositories/problemTagMappingRepository';
import { companyProblemMappingRepository } from '@/repositories/companyProblemMappingRepository';
import { generateSlug, mapProblemRowToProblem } from '@/models/Problem';
import { query } from '@/config/database';
import { ProblemRow } from '@/types/problems';
import { subscriptionService } from '@/services/subscriptionService';

class ProblemService {
  /**
   * Get all problems with filters
   */
  async getAllProblems(filters?: ProblemFilters): Promise<Problem[]> {
    try {
      // If tags filter is provided, we need to filter by tags
      if (filters?.tags && filters.tags.length > 0) {
        // Get problems that have all specified tags
        const problems = await problemRepository.getAll({
          ...filters,
          tags: undefined, // Remove tags from filters as we'll handle it separately
        });

        // Filter by tags
        const filteredProblems: Problem[] = [];
        for (const problem of problems) {
          const problemTags = await problemTagMappingRepository.getTagsByProblemId(problem.id);
          const tagIds = problemTags.map((tag) => tag.id);
          const hasAllTags = filters.tags!.every((tagId) => tagIds.includes(tagId));
          if (hasAllTags) {
            filteredProblems.push(problem);
          }
        }
        return filteredProblems;
      }

      // If company filter is provided, get problems from company mapping
      if (filters?.companyId) {
        return await companyProblemMappingRepository.getProblemsByCompanyId(filters.companyId);
      }

      return await problemRepository.getAll(filters);
    } catch (error: any) {
      logger.error('Get all problems error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch problems',
      };
    }
  }

  /**
   * Get problem by ID
   */
  async getProblemById(id: string, userId?: string): Promise<Problem> {
    try {
      const problem = await problemRepository.getById(id);
      if (!problem) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Problem not found',
        };
      }

      // Check premium access
      if (problem.isPremium && userId) {
        const hasAccess = await subscriptionService.isPremiumFeatureAccessible(userId, 'premium_problems');
        if (!hasAccess) {
          throw {
            statusCode: HttpStatus.FORBIDDEN,
            message: 'Premium subscription required to access this problem',
          };
        }
      }

      return problem;
    } catch (error: any) {
      logger.error('Get problem by ID error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch problem',
      };
    }
  }

  /**
   * Get problem by slug
   */
  async getProblemBySlug(slug: string, userId?: string): Promise<Problem> {
    try {
      const problem = await problemRepository.getBySlug(slug);
      if (!problem) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Problem not found',
        };
      }

      // Check premium access
      if (problem.isPremium && userId) {
        const hasAccess = await subscriptionService.isPremiumFeatureAccessible(userId, 'premium_problems');
        if (!hasAccess) {
          throw {
            statusCode: HttpStatus.FORBIDDEN,
            message: 'Premium subscription required to access this problem',
          };
        }
      }

      return problem;
    } catch (error: any) {
      logger.error('Get problem by slug error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch problem',
      };
    }
  }

  /**
   * Search problems
   */
  async searchProblems(query: string): Promise<Problem[]> {
    try {
      return await problemRepository.search(query);
    } catch (error: any) {
      logger.error('Search problems error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to search problems',
      };
    }
  }

  /**
   * Create problem
   */
  async createProblem(data: CreateProblemData): Promise<Problem> {
    try {
      // Validate category_id exists if provided
      if (data.categoryId) {
        const category = await problemCategoryRepository.getById(data.categoryId);
        if (!category) {
          throw {
            statusCode: HttpStatus.BAD_REQUEST,
            message: 'Category not found',
          };
        }
      }

      // Auto-generate slug if not provided
      if (!data.problemSlug) {
        data.problemSlug = generateSlug(data.problemTitle);
      }

      // Check if slug already exists
      const existingProblem = await problemRepository.getBySlug(data.problemSlug);
      if (existingProblem) {
        // Append timestamp to make it unique
        data.problemSlug = `${data.problemSlug}-${Date.now()}`;
      }

      const problem = await problemRepository.create(data);
      return problem;
    } catch (error: any) {
      logger.error('Create problem error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to create problem',
      };
    }
  }

  /**
   * Create multiple problems in batch
   */
  async createProblemsBatch(dataArray: CreateProblemData[]): Promise<{ created: Problem[]; failed: Array<{ index: number; data: CreateProblemData; error: string }> }> {
    const created: Problem[] = [];
    const failed: Array<{ index: number; data: CreateProblemData; error: string }> = [];

    for (let i = 0; i < dataArray.length; i++) {
      const data = dataArray[i];
      try {
        // Validate category_id exists if provided
        if (data.categoryId) {
          const category = await problemCategoryRepository.getById(data.categoryId);
          if (!category) {
            throw {
              statusCode: HttpStatus.BAD_REQUEST,
              message: 'Category not found',
            };
          }
        }

        // Auto-generate slug if not provided
        if (!data.problemSlug) {
          data.problemSlug = generateSlug(data.problemTitle);
        }

        // Check if slug already exists
        const existingProblem = await problemRepository.getBySlug(data.problemSlug);
        if (existingProblem) {
          // Append timestamp to make it unique
          data.problemSlug = `${data.problemSlug}-${Date.now()}-${i}`;
        }

        const problem = await problemRepository.create(data);
        created.push(problem);
      } catch (error: any) {
        logger.error(`Batch create problem error at index ${i}:`, error);
        failed.push({
          index: i,
          data,
          error: error.message || 'Failed to create problem',
        });
      }
    }

    return { created, failed };
  }

  /**
   * Update problem
   */
  async updateProblem(id: string, data: UpdateProblemData): Promise<Problem> {
    try {
      // Validate category_id exists if provided
      if (data.categoryId) {
        const category = await problemCategoryRepository.getById(data.categoryId);
        if (!category) {
          throw {
            statusCode: HttpStatus.BAD_REQUEST,
            message: 'Category not found',
          };
        }
      }

      // If slug is being updated, check uniqueness
      if (data.problemSlug) {
        const existingProblem = await problemRepository.getBySlug(data.problemSlug);
        if (existingProblem && existingProblem.id !== id) {
          throw {
            statusCode: HttpStatus.CONFLICT,
            message: 'Problem slug already exists',
          };
        }
      }

      return await problemRepository.update(id, data);
    } catch (error: any) {
      logger.error('Update problem error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to update problem',
      };
    }
  }

  /**
   * Delete problem (soft delete - set status to archived)
   */
  async deleteProblem(id: string): Promise<void> {
    try {
      await problemRepository.softDelete(id);
    } catch (error: any) {
      logger.error('Delete problem error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to delete problem',
      };
    }
  }

  /**
   * Get test cases for a problem
   */
  async getTestCases(problemId: string, includeHidden: boolean = false): Promise<TestCase[]> {
    try {
      const testCases = await testCaseRepository.getByProblemId(problemId);
      
      // Filter out hidden test cases if not admin
      if (!includeHidden) {
        return testCases.filter((tc) => tc.testCaseType === 'sample');
      }
      
      return testCases;
    } catch (error: any) {
      logger.error('Get test cases error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch test cases',
      };
    }
  }

  /**
   * Get hints for a problem
   */
  async getHints(problemId: string): Promise<ProblemHint[]> {
    try {
      return await problemHintRepository.getByProblemId(problemId);
    } catch (error: any) {
      logger.error('Get hints error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch hints',
      };
    }
  }

  /**
   * Get all problem categories
   */
  async getAllCategories(): Promise<ProblemCategory[]> {
    try {
      return await problemCategoryRepository.getAll();
    } catch (error: any) {
      logger.error('Get all categories error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch categories',
      };
    }
  }

  /**
   * Get related problems
   */
  async getRelatedProblems(problemId: string): Promise<Problem[]> {
    try {
      const result = await query(
        `SELECT p.* FROM problems.problems p
         INNER JOIN problems.related_problems rp ON p.id = rp.related_problem_id
         WHERE rp.problem_id = $1 AND p.status = 'published'
         ORDER BY rp.similarity_score DESC NULLS LAST, p.problem_title ASC`,
        [problemId]
      );

      return result.rows.map((row) => mapProblemRowToProblem(row));
    } catch (error: any) {
      logger.error('Get related problems error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch related problems',
      };
    }
  }

  /**
   * Create category
   */
  async createCategory(data: any): Promise<ProblemCategory> {
    try {
      return await problemCategoryRepository.create(data);
    } catch (error: any) {
      logger.error('Create category error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to create category',
      };
    }
  }

  /**
   * Update category
   */
  async updateCategory(id: string, data: any): Promise<ProblemCategory> {
    try {
      return await problemCategoryRepository.update(id, data);
    } catch (error: any) {
      logger.error('Update category error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to update category',
      };
    }
  }

  /**
   * Delete category
   */
  async deleteCategory(id: string): Promise<void> {
    try {
      await problemCategoryRepository.softDelete(id);
    } catch (error: any) {
      logger.error('Delete category error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to delete category',
      };
    }
  }
}

export const problemService = new ProblemService();

