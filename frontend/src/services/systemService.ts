/**
 * System Service
 * 
 * API calls for system features (video solutions, saved searches)
 */

import { apiService } from './api';
import { API_ENDPOINTS } from '@/constants/api';
import { VideoSolution, SavedSearch, CreateSavedSearchData, VideoProgress } from '@/types/system';
import { ApiResponse } from '@/types/api';

class SystemService {
  /**
   * Get video solutions by problem ID
   * GET /api/video-solutions/problem/:problemId
   */
  async getVideoSolutionsByProblem(problemId: string): Promise<ApiResponse<VideoSolution[]>> {
    return apiService.get(`${API_ENDPOINTS.VIDEO_SOLUTIONS.BY_PROBLEM}/${problemId}`);
  }

  /**
   * Get video solution by ID
   * GET /api/video-solutions/:id
   */
  async getVideoSolutionById(id: string): Promise<ApiResponse<VideoSolution>> {
    return apiService.get(`${API_ENDPOINTS.VIDEO_SOLUTIONS.BY_ID}/${id}`);
  }

  /**
   * Increment video views
   * POST /api/video-solutions/:id/view
   */
  async incrementVideoViews(id: string): Promise<ApiResponse<void>> {
    return apiService.post(`${API_ENDPOINTS.VIDEO_SOLUTIONS.BY_ID}/${id}/view`);
  }

  /**
   * Get saved searches
   * GET /api/saved-searches
   */
  async getSavedSearches(): Promise<ApiResponse<SavedSearch[]>> {
    return apiService.get(API_ENDPOINTS.SAVED_SEARCHES.LIST);
  }

  /**
   * Create saved search
   * POST /api/saved-searches
   */
  async createSavedSearch(data: CreateSavedSearchData): Promise<ApiResponse<SavedSearch>> {
    return apiService.post(API_ENDPOINTS.SAVED_SEARCHES.CREATE, data);
  }

  /**
   * Delete saved search
   * DELETE /api/saved-searches/:id
   */
  async deleteSavedSearch(id: string): Promise<ApiResponse<void>> {
    return apiService.delete(`${API_ENDPOINTS.SAVED_SEARCHES.DELETE}/${id}`);
  }

  /**
   * Get available video qualities
   * GET /api/video-solutions/:id/qualities
   */
  async getAvailableQualities(id: string): Promise<ApiResponse<string[]>> {
    return apiService.get(`${API_ENDPOINTS.VIDEO_SOLUTIONS.BY_ID}/${id}/qualities`);
  }

  /**
   * Get video progress
   * GET /api/video-solutions/:id/progress
   */
  async getVideoProgress(id: string): Promise<ApiResponse<VideoProgress>> {
    return apiService.get(`${API_ENDPOINTS.VIDEO_SOLUTIONS.BY_ID}/${id}/progress`);
  }

  /**
   * Update video progress
   * PUT /api/video-solutions/:id/progress
   */
  async updateVideoProgress(
    id: string,
    currentTime: number,
    watchedDuration: number
  ): Promise<ApiResponse<VideoProgress>> {
    return apiService.put(`${API_ENDPOINTS.VIDEO_SOLUTIONS.BY_ID}/${id}/progress`, {
      currentTime,
      watchedDuration,
    });
  }
}

export const systemService = new SystemService();

