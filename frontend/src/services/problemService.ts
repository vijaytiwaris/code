/**
 * Problem Service
 * 
 * API calls for problem-related operations
 */

import { apiService } from './api';
import { API_ENDPOINTS } from '@/constants/api';
import { Problem, ProblemFilters, ProblemCategory } from '@/types/problems';
import { ApiResponse } from '@/types/api';

// Import CreateProblemData from backend types (we'll add it to frontend types too)
interface CreateProblemData {
  problemTitle: string;
  problemSlug?: string;
  problemStatement: string;
  difficultyLevel: 'Easy' | 'Medium' | 'Hard' | 'Expert';
  categoryId?: string;
  timeLimit?: number;
  spaceLimit?: number;
  sampleInput?: string;
  sampleOutput?: string;
  sampleExplanation?: string;
  constraintsText?: string;
  editorial?: string;
  videoSolutionUrl?: string;
  codeVisualizationUrl?: string;
  isPremium?: boolean;
  authorId?: string;
  status?: 'draft' | 'published' | 'archived';
  isFeatured?: boolean;
}

class ProblemService {
  /**
   * Get all problems with optional filters
   * GET /api/problems
   */
  async getAllProblems(filters?: ProblemFilters): Promise<ApiResponse<Problem[]>> {
    const params: Record<string, any> = {};
    
    if (filters?.difficulty) params.difficulty = filters.difficulty;
    if (filters?.categoryId) params.categoryId = filters.categoryId;
    if (filters?.tags && filters.tags.length > 0) params.tags = filters.tags.join(',');
    if (filters?.companyId) params.companyId = filters.companyId;
    if (filters?.search) params.search = filters.search;
    if (filters?.isPremium !== undefined) params.isPremium = filters.isPremium;
    if (filters?.status) params.status = filters.status;
    if (filters?.page) params.page = filters.page;
    if (filters?.limit) params.limit = filters.limit;

    return apiService.get(API_ENDPOINTS.PROBLEMS.LIST, params);
  }

  /**
   * Get problem by ID
   * GET /api/problems/:id
   */
  async getProblemById(id: string): Promise<ApiResponse<Problem>> {
    return apiService.get(`${API_ENDPOINTS.PROBLEMS.BY_ID}/${id}`);
  }

  /**
   * Get problem by slug
   * GET /api/problems/slug/:slug
   */
  async getProblemBySlug(slug: string): Promise<ApiResponse<Problem>> {
    return apiService.get(`${API_ENDPOINTS.PROBLEMS.BY_SLUG}/${slug}`);
  }

  /**
   * Search problems
   * Uses GET /api/problems with search query
   */
  async searchProblems(query: string): Promise<ApiResponse<Problem[]>> {
    return apiService.get(API_ENDPOINTS.PROBLEMS.LIST, { search: query });
  }

  /**
   * Get test cases for a problem
   * GET /api/problems/:id/test-cases
   */
  async getTestCases(problemId: string): Promise<ApiResponse<any[]>> {
    return apiService.get(`${API_ENDPOINTS.PROBLEMS.BY_ID}/${problemId}/test-cases`);
  }

  /**
   * Get hints for a problem
   * GET /api/problems/:id/hints
   */
  async getHints(problemId: string): Promise<ApiResponse<any[]>> {
    return apiService.get(`${API_ENDPOINTS.PROBLEMS.BY_ID}/${problemId}/hints`);
  }

  /**
   * Get related problems
   * GET /api/problems/:id/related
   */
  async getRelatedProblems(problemId: string): Promise<ApiResponse<Problem[]>> {
    return apiService.get(`${API_ENDPOINTS.PROBLEMS.BY_ID}/${problemId}/related`);
  }

  /**
   * Get all problem categories
   * GET /api/problems/categories
   */
  async getAllCategories(): Promise<ApiResponse<ProblemCategory[]>> {
    return apiService.get(API_ENDPOINTS.PROBLEMS.CATEGORIES);
  }

  /**
   * Create multiple problems in batch
   * POST /api/problems/batch
   */
  async createProblemsBatch(problems: CreateProblemData[]): Promise<ApiResponse<{
    created: Problem[];
    failed: Array<{ index: number; data: CreateProblemData; error: string }>;
    summary: { total: number; success: number; failed: number };
  }>> {
    return apiService.post(API_ENDPOINTS.PROBLEMS.BATCH, { problems });
  }

  /**
   * Create a category (admin only)
   * POST /api/problems/categories
   */
  async createCategory(data: any): Promise<ApiResponse<ProblemCategory>> {
    return apiService.post(API_ENDPOINTS.PROBLEMS.CATEGORIES, data);
  }

  /**
   * Update a category (admin only)
   * PUT /api/problems/categories/:id
   */
  async updateCategory(id: string, data: any): Promise<ApiResponse<ProblemCategory>> {
    return apiService.put(`${API_ENDPOINTS.PROBLEMS.CATEGORIES}/${id}`, data);
  }

  /**
   * Delete a category (admin only)
   * DELETE /api/problems/categories/:id
   */
  async deleteCategory(id: string): Promise<ApiResponse<void>> {
    return apiService.delete(`${API_ENDPOINTS.PROBLEMS.CATEGORIES}/${id}`);
  }

  /**
   * Create a new problem (admin only)
   * POST /api/problems
   */
  async createProblem(data: CreateProblemData): Promise<ApiResponse<Problem>> {
    return apiService.post(API_ENDPOINTS.PROBLEMS.LIST, data);
  }

  /**
   * Update a problem (admin only)
   * PUT /api/problems/:id
   */
  async updateProblem(id: string, data: Partial<CreateProblemData>): Promise<ApiResponse<Problem>> {
    return apiService.put(`${API_ENDPOINTS.PROBLEMS.BY_ID}/${id}`, data);
  }

  /**
   * Delete a problem (admin only)
   * DELETE /api/problems/:id
   */
  async deleteProblem(id: string): Promise<ApiResponse<void>> {
    return apiService.delete(`${API_ENDPOINTS.PROBLEMS.BY_ID}/${id}`);
  }
}

export const problemService = new ProblemService();

