/**
 * Recommendation Service - Frontend
 * 
 * Handles API calls for recommendations
 */

import { apiService } from './api';
import { API_ENDPOINTS } from '@/constants/api';
import { Problem } from '@/types/problems';
import { StudyPlan, DailyPlan } from '@/types/recommendations';
import { ApiResponse } from '@/types/common';

class RecommendationService {
  /**
   * Get recommended problems
   */
  async getRecommendedProblems(limit?: number): Promise<ApiResponse<Problem[]>> {
    const url = limit 
      ? `${API_ENDPOINTS.RECOMMENDATIONS.PROBLEMS}?limit=${limit}`
      : API_ENDPOINTS.RECOMMENDATIONS.PROBLEMS;
    return apiService.get(url);
  }

  /**
   * Get next problem suggestion
   */
  async getNextProblem(currentProblemId?: string): Promise<ApiResponse<Problem | null>> {
    const url = currentProblemId
      ? `${API_ENDPOINTS.RECOMMENDATIONS.NEXT}?currentProblemId=${currentProblemId}`
      : API_ENDPOINTS.RECOMMENDATIONS.NEXT;
    return apiService.get(url);
  }

  /**
   * Get similar problems
   */
  async getSimilarProblems(problemId: string, limit?: number): Promise<ApiResponse<Problem[]>> {
    const url = limit
      ? `${API_ENDPOINTS.RECOMMENDATIONS.SIMILAR(problemId)}?limit=${limit}`
      : API_ENDPOINTS.RECOMMENDATIONS.SIMILAR(problemId);
    return apiService.get(url);
  }

  /**
   * Generate study plan
   */
  async generateStudyPlan(): Promise<ApiResponse<StudyPlan>> {
    return apiService.get(API_ENDPOINTS.RECOMMENDATIONS.STUDY_PLAN);
  }

  /**
   * Get daily plan
   */
  async getDailyPlan(): Promise<ApiResponse<DailyPlan>> {
    return apiService.get(API_ENDPOINTS.RECOMMENDATIONS.DAILY_PLAN);
  }
}

export const recommendationService = new RecommendationService();

