/**
 * Learning Path Service
 * 
 * API calls for learning path-related operations
 */

import { apiService } from './api';
import { API_ENDPOINTS } from '@/constants/api';
import { LearningPath, LearningPathProblem, UserPathProgress } from '@/types/learning';
import { Problem } from '@/types/problems';
import { ApiResponse } from '@/types/api';

class LearningPathService {
  /**
   * Get all learning paths
   * GET /api/learning-paths
   */
  async getAllPaths(): Promise<ApiResponse<LearningPath[]>> {
    return apiService.get(API_ENDPOINTS.LEARNING_PATHS.LIST);
  }

  /**
   * Get learning path by ID
   * GET /api/learning-paths/:id
   */
  async getPathById(id: string): Promise<ApiResponse<LearningPath>> {
    return apiService.get(`${API_ENDPOINTS.LEARNING_PATHS.BY_ID}/${id}`);
  }

  /**
   * Get path problems
   * GET /api/learning-paths/:id/problems
   */
  async getPathProblems(pathId: string): Promise<ApiResponse<LearningPathProblem[]>> {
    return apiService.get(`${API_ENDPOINTS.LEARNING_PATHS.PROBLEMS}/${pathId}/problems`);
  }

  /**
   * Enroll in path
   * POST /api/learning-paths/:id/enroll
   */
  async enrollInPath(pathId: string): Promise<ApiResponse<UserPathProgress>> {
    return apiService.post(`${API_ENDPOINTS.LEARNING_PATHS.ENROLL}/${pathId}/enroll`, {});
  }

  /**
   * Get path progress
   * GET /api/learning-paths/:id/progress
   */
  async getPathProgress(pathId: string): Promise<ApiResponse<UserPathProgress>> {
    return apiService.get(`${API_ENDPOINTS.LEARNING_PATHS.PROGRESS}/${pathId}/progress`);
  }

  /**
   * Get next problem
   * GET /api/learning-paths/:id/next-problem
   */
  async getNextProblem(pathId: string): Promise<ApiResponse<Problem | null>> {
    return apiService.get(`${API_ENDPOINTS.LEARNING_PATHS.NEXT_PROBLEM}/${pathId}/next-problem`);
  }
}

export const learningPathService = new LearningPathService();

