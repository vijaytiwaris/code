/**
 * Rating Service
 * 
 * API calls for rating and leaderboard-related operations
 */

import { apiService } from './api';
import { API_ENDPOINTS } from '@/constants/api';
import { UserRating, RatingHistory, LeaderboardEntry } from '@/types/ratings';
import { ApiResponse } from '@/types/api';

class RatingService {
  /**
   * Get user rating
   * GET /api/ratings/user/:userId
   */
  async getUserRating(userId: string): Promise<ApiResponse<UserRating>> {
    return apiService.get(`${API_ENDPOINTS.RATINGS.USER}/${userId}`);
  }

  /**
   * Get rating history
   * GET /api/ratings/user/:userId/history
   */
  async getRatingHistory(userId: string): Promise<ApiResponse<RatingHistory[]>> {
    return apiService.get(`${API_ENDPOINTS.RATINGS.HISTORY}/${userId}/history`);
  }

  /**
   * Get global leaderboard
   * GET /api/leaderboard/global
   */
  async getGlobalLeaderboard(page?: number, limit?: number): Promise<ApiResponse<LeaderboardEntry[]>> {
    const params: Record<string, any> = {};
    if (page) params.page = page;
    if (limit) params.limit = limit;

    return apiService.get(API_ENDPOINTS.LEADERBOARD.GLOBAL, params);
  }

  /**
   * Get weekly leaderboard
   * GET /api/leaderboard/weekly
   */
  async getWeeklyLeaderboard(weekStartDate?: Date): Promise<ApiResponse<LeaderboardEntry[]>> {
    const params: Record<string, any> = {};
    if (weekStartDate) params.weekStartDate = weekStartDate.toISOString();

    return apiService.get(API_ENDPOINTS.LEADERBOARD.WEEKLY, params);
  }

  /**
   * Get monthly leaderboard
   * GET /api/leaderboard/monthly
   */
  async getMonthlyLeaderboard(month?: number, year?: number): Promise<ApiResponse<LeaderboardEntry[]>> {
    const params: Record<string, any> = {};
    if (month) params.month = month;
    if (year) params.year = year;

    return apiService.get(API_ENDPOINTS.LEADERBOARD.MONTHLY, params);
  }

  /**
   * Get topic-wise leaderboard
   * GET /api/leaderboard/topic/:categoryId
   */
  async getTopicWiseLeaderboard(categoryId: string): Promise<ApiResponse<LeaderboardEntry[]>> {
    return apiService.get(`${API_ENDPOINTS.LEADERBOARD.TOPIC}/${categoryId}`);
  }

  /**
   * Get language-wise leaderboard
   * GET /api/leaderboard/language/:language
   */
  async getLanguageWiseLeaderboard(language: string): Promise<ApiResponse<LeaderboardEntry[]>> {
    return apiService.get(`${API_ENDPOINTS.LEADERBOARD.LANGUAGE}/${language}`);
  }

  /**
   * Get country leaderboard
   * GET /api/leaderboard/country/:country
   */
  async getCountryLeaderboard(country: string): Promise<ApiResponse<LeaderboardEntry[]>> {
    return apiService.get(`${API_ENDPOINTS.LEADERBOARD.COUNTRY}/${country}`);
  }

  /**
   * Get user rank in leaderboard
   * GET /api/leaderboard/user/:userId/rank
   */
  async getUserRank(userId: string, leaderboardType: string = 'global'): Promise<ApiResponse<{ rank: number; leaderboardType: string }>> {
    return apiService.get(`${API_ENDPOINTS.LEADERBOARD.USER_RANK}/${userId}/rank`, { type: leaderboardType });
  }
}

export const ratingService = new RatingService();



