/**
 * Gamification Service
 * 
 * API calls for gamification-related operations
 */

import { apiService } from './api';
import { API_ENDPOINTS } from '@/constants/api';
import { UserGamification, UserBadge, UserLearningGoal, CreateLearningGoalData, UpdateLearningGoalData } from '@/types/gamification';
import { ApiResponse } from '@/types/api';

class GamificationService {
  /**
   * Get user gamification data
   * GET /api/gamification
   */
  async getGamificationData(): Promise<ApiResponse<UserGamification>> {
    return apiService.get<UserGamification>(API_ENDPOINTS.GAMIFICATION.GET);
  }

  /**
   * Get user badges
   * GET /api/gamification/badges
   */
  async getBadges(): Promise<ApiResponse<UserBadge[]>> {
    return apiService.get<UserBadge[]>(API_ENDPOINTS.GAMIFICATION.BADGES);
  }

  /**
   * Get user learning goals
   * GET /api/gamification/goals
   */
  async getLearningGoals(): Promise<ApiResponse<UserLearningGoal[]>> {
    return apiService.get<UserLearningGoal[]>(API_ENDPOINTS.GAMIFICATION.GOALS);
  }

  /**
   * Create learning goal
   * POST /api/gamification/goals
   */
  async createLearningGoal(data: CreateLearningGoalData): Promise<ApiResponse<UserLearningGoal>> {
    return apiService.post<UserLearningGoal>(API_ENDPOINTS.GAMIFICATION.GOAL_CREATE, data);
  }

  /**
   * Update learning goal
   * PUT /api/gamification/goals/:id
   */
  async updateLearningGoal(id: string, data: UpdateLearningGoalData): Promise<ApiResponse<UserLearningGoal>> {
    return apiService.put<UserLearningGoal>(`${API_ENDPOINTS.GAMIFICATION.GOAL_UPDATE}/${id}`, data);
  }

  /**
   * Delete learning goal
   * DELETE /api/gamification/goals/:id
   */
  async deleteLearningGoal(id: string): Promise<ApiResponse<void>> {
    return apiService.delete<void>(`${API_ENDPOINTS.GAMIFICATION.GOAL_DELETE}/${id}`);
  }
}

export const gamificationService = new GamificationService();



