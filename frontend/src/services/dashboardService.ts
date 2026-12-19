/**
 * Dashboard Service
 * 
 * API calls for dashboard-related operations
 */

import { apiService } from './api';
import { API_ENDPOINTS } from '@/constants/api';
import { DashboardStats, RecentActivity, UserStats, DailyProgress } from '@/types/dashboard';
import { ApiResponse } from '@/types/api';

class DashboardService {
  /**
   * Get dashboard statistics
   * GET /api/dashboard/stats
   */
  async getDashboardStats(): Promise<ApiResponse<DashboardStats>> {
    return apiService.get<DashboardStats>(API_ENDPOINTS.DASHBOARD.STATS);
  }

  /**
   * Get recent activity
   * GET /api/dashboard/activity
   */
  async getRecentActivity(limit?: number): Promise<ApiResponse<RecentActivity[]>> {
    const params = limit ? { limit } : undefined;
    return apiService.get<RecentActivity[]>(API_ENDPOINTS.DASHBOARD.ACTIVITY, params);
  }

  /**
   * Get user statistics
   * GET /api/dashboard/user-stats
   */
  async getUserStats(): Promise<ApiResponse<UserStats>> {
    return apiService.get<UserStats>(API_ENDPOINTS.DASHBOARD.USER_STATS);
  }

  /**
   * Get day-by-day progress
   * GET /api/dashboard/daily-progress?days=30
   */
  async getDailyProgress(days: number = 30): Promise<ApiResponse<DailyProgress>> {
    return apiService.get<DailyProgress>(API_ENDPOINTS.DASHBOARD.DAILY_PROGRESS, { days });
  }
}

export const dashboardService = new DashboardService();



