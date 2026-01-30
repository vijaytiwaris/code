/**
 * Contest Service
 * 
 * API calls for contest-related operations
 */

import { apiService } from './api';
import { API_ENDPOINTS } from '@/constants/api';
import { Contest, ContestFilters, ContestParticipant, ContestProblem, ContestAnnouncement } from '@/types/contests';
import { ApiResponse } from '@/types/api';

class ContestService {
  /**
   * Get all contests with optional filters
   * GET /api/contests
   */
  async getAllContests(filters?: ContestFilters): Promise<ApiResponse<Contest[]>> {
    const params: Record<string, any> = {};
    
    if (filters?.status) params.status = filters.status;
    if (filters?.type) params.type = filters.type;
    if (filters?.accessType) params.accessType = filters.accessType;
    if (filters?.isPublic !== undefined) params.isPublic = filters.isPublic;
    if (filters?.page) params.page = filters.page;
    if (filters?.limit) params.limit = filters.limit;

    return apiService.get(API_ENDPOINTS.CONTESTS.LIST, params);
  }

  /**
   * Get contest by ID
   * GET /api/contests/:id
   */
  async getContestById(id: string): Promise<ApiResponse<Contest>> {
    return apiService.get(`${API_ENDPOINTS.CONTESTS.BY_ID}/${id}`);
  }

  /**
   * Register for contest
   * POST /api/contests/:id/register
   */
  async registerForContest(contestId: string): Promise<ApiResponse<ContestParticipant>> {
    return apiService.post(`${API_ENDPOINTS.CONTESTS.REGISTER}/${contestId}/register`, {});
  }

  /**
   * Get contest leaderboard
   * GET /api/contests/:id/leaderboard
   */
  async getContestLeaderboard(contestId: string): Promise<ApiResponse<ContestParticipant[]>> {
    return apiService.get(`${API_ENDPOINTS.CONTESTS.LEADERBOARD}/${contestId}/leaderboard`);
  }

  /**
   * Get contest problems
   * GET /api/contests/:id/problems
   */
  async getContestProblems(contestId: string): Promise<ApiResponse<ContestProblem[]>> {
    return apiService.get(`${API_ENDPOINTS.CONTESTS.PROBLEMS}/${contestId}/problems`);
  }

  /**
   * Get contest participants
   * GET /api/contests/:id/participants
   */
  async getContestParticipants(contestId: string): Promise<ApiResponse<ContestParticipant[]>> {
    return apiService.get(`${API_ENDPOINTS.CONTESTS.PARTICIPANTS}/${contestId}/participants`);
  }

  /**
   * Get contest announcements
   * GET /api/contests/:id/announcements
   */
  async getContestAnnouncements(contestId: string): Promise<ApiResponse<ContestAnnouncement[]>> {
    return apiService.get(`${API_ENDPOINTS.CONTESTS.ANNOUNCEMENTS}/${contestId}/announcements`);
  }
}

export const contestService = new ContestService();



