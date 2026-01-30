/**
 * Social Service
 * 
 * API calls for social features (friends, teams)
 */

import { apiService } from './api';
import { API_ENDPOINTS } from '@/constants/api';
import { UserFriend, UserTeam, UserTeamMember, CreateTeamData } from '@/types/social';
import { ApiResponse } from '@/types/api';

class SocialService {
  /**
   * Get user friends
   * GET /api/friends
   */
  async getFriends(): Promise<ApiResponse<UserFriend[]>> {
    return apiService.get<UserFriend[]>(API_ENDPOINTS.SOCIAL.FRIENDS);
  }

  /**
   * Get friend requests
   * GET /api/friends/requests
   */
  async getFriendRequests(): Promise<ApiResponse<UserFriend[]>> {
    return apiService.get<UserFriend[]>(API_ENDPOINTS.SOCIAL.FRIEND_REQUESTS);
  }

  /**
   * Send friend request
   * POST /api/friends/:friendId/request
   */
  async sendFriendRequest(friendId: string): Promise<ApiResponse<UserFriend>> {
    return apiService.post<UserFriend>(`${API_ENDPOINTS.SOCIAL.FRIEND_REQUEST}/${friendId}/request`);
  }

  /**
   * Accept friend request
   * POST /api/friends/:requestId/accept
   */
  async acceptFriendRequest(requestId: string): Promise<ApiResponse<UserFriend>> {
    return apiService.post<UserFriend>(`${API_ENDPOINTS.SOCIAL.FRIEND_ACCEPT}/${requestId}/accept`);
  }

  /**
   * Remove friend
   * DELETE /api/friends/:friendId
   */
  async removeFriend(friendId: string): Promise<ApiResponse<void>> {
    return apiService.delete<void>(`${API_ENDPOINTS.SOCIAL.FRIEND_REMOVE}/${friendId}`);
  }

  /**
   * Get user teams
   * GET /api/teams
   */
  async getTeams(): Promise<ApiResponse<UserTeam[]>> {
    return apiService.get<UserTeam[]>(API_ENDPOINTS.SOCIAL.TEAMS);
  }

  /**
   * Create team
   * POST /api/teams
   */
  async createTeam(data: CreateTeamData): Promise<ApiResponse<UserTeam>> {
    return apiService.post<UserTeam>(API_ENDPOINTS.SOCIAL.TEAM_CREATE, data);
  }

  /**
   * Get team details
   * GET /api/teams/:id
   */
  async getTeamDetails(id: string): Promise<ApiResponse<UserTeam>> {
    return apiService.get<UserTeam>(`${API_ENDPOINTS.SOCIAL.TEAM_DETAIL}/${id}`);
  }

  /**
   * Join team
   * POST /api/teams/:id/join
   */
  async joinTeam(id: string): Promise<ApiResponse<UserTeamMember>> {
    return apiService.post<UserTeamMember>(`${API_ENDPOINTS.SOCIAL.TEAM_JOIN}/${id}/join`);
  }

  /**
   * Join team by code
   * POST /api/teams/join-by-code
   */
  async joinTeamByCode(teamCode: string): Promise<ApiResponse<UserTeamMember>> {
    return apiService.post<UserTeamMember>(API_ENDPOINTS.SOCIAL.TEAM_JOIN_BY_CODE, { teamCode });
  }

  /**
   * Leave team
   * DELETE /api/teams/:id/leave
   */
  async leaveTeam(id: string): Promise<ApiResponse<void>> {
    return apiService.delete<void>(`${API_ENDPOINTS.SOCIAL.TEAM_LEAVE}/${id}/leave`);
  }

  /**
   * Get team members
   * GET /api/teams/:id/members
   */
  async getTeamMembers(id: string): Promise<ApiResponse<UserTeamMember[]>> {
    return apiService.get<UserTeamMember[]>(`${API_ENDPOINTS.SOCIAL.TEAM_MEMBERS}/${id}/members`);
  }
}

export const socialService = new SocialService();



