/**
 * Mock Interview Service
 * 
 * API calls for mock interview-related operations
 */

import { apiService } from './api';
import { API_ENDPOINTS } from '@/constants/api';
import { MockInterview, UserMockInterview, MockInterviewSubmission, MockInterviewFeedback, InterviewFilters } from '@/types/interviews';
import { ApiResponse } from '@/types/api';

class MockInterviewService {
  /**
   * Get all interviews with optional filters
   * GET /api/interviews
   */
  async getAllInterviews(filters?: InterviewFilters): Promise<ApiResponse<MockInterview[]>> {
    const params: Record<string, any> = {};
    
    if (filters?.interviewType) params.interviewType = filters.interviewType;
    if (filters?.difficultyLevel) params.difficultyLevel = filters.difficultyLevel;
    if (filters?.interviewMode) params.interviewMode = filters.interviewMode;
    if (filters?.isPremium !== undefined) params.isPremium = filters.isPremium;
    if (filters?.companyId) params.companyId = filters.companyId;

    return apiService.get<MockInterview[]>(API_ENDPOINTS.INTERVIEWS.LIST, params);
  }

  /**
   * Get interview by ID
   * GET /api/interviews/:id
   */
  async getInterviewById(id: string): Promise<ApiResponse<MockInterview>> {
    return apiService.get<MockInterview>(`${API_ENDPOINTS.INTERVIEWS.BY_ID}/${id}`);
  }

  /**
   * Start interview
   * POST /api/interviews/:id/start
   */
  async startInterview(interviewId: string): Promise<ApiResponse<UserMockInterview>> {
    return apiService.post<UserMockInterview>(`${API_ENDPOINTS.INTERVIEWS.START}/${interviewId}/start`);
  }

  /**
   * Submit solution
   * POST /api/interviews/:id/submit
   */
  async submitSolution(
    userInterviewId: string,
    problemId: string,
    code: string,
    language: string
  ): Promise<ApiResponse<MockInterviewSubmission>> {
    return apiService.post<MockInterviewSubmission>(`${API_ENDPOINTS.INTERVIEWS.SUBMIT}/${userInterviewId}/submit`, {
      problemId,
      code,
      language,
    });
  }

  /**
   * Complete interview
   * POST /api/interviews/:id/complete
   */
  async completeInterview(userInterviewId: string): Promise<ApiResponse<MockInterviewFeedback>> {
    return apiService.post<MockInterviewFeedback>(`${API_ENDPOINTS.INTERVIEWS.COMPLETE}/${userInterviewId}/complete`);
  }

  /**
   * Get interview session
   * GET /api/interviews/session/:id
   */
  async getSession(userInterviewId: string): Promise<ApiResponse<{
    userInterview: UserMockInterview;
    interview: MockInterview;
    problems: any[];
  }>> {
    return apiService.get(`${API_ENDPOINTS.INTERVIEWS.SESSION}/${userInterviewId}`);
  }

  /**
   * Get interview feedback
   * GET /api/interviews/:id/feedback
   */
  async getFeedback(userInterviewId: string): Promise<ApiResponse<MockInterviewFeedback>> {
    return apiService.get<MockInterviewFeedback>(`${API_ENDPOINTS.INTERVIEWS.FEEDBACK}/${userInterviewId}/feedback`);
  }
}

export const mockInterviewService = new MockInterviewService();

