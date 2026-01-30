/**
 * Submission Service
 * 
 * API calls for submission-related operations
 */

import { apiService } from './api';
import { API_ENDPOINTS } from '@/constants/api';
import { Submission, SubmissionFilters, SubmitSolutionData, SubmissionTestResult, SupportedLanguage } from '@/types/submissions';
import { ApiResponse } from '@/types/api';

class SubmissionService {
  /**
   * Submit solution for a problem
   * POST /api/submissions
   */
  async submitSolution(data: SubmitSolutionData): Promise<ApiResponse<Submission>> {
    return apiService.post(API_ENDPOINTS.SUBMISSIONS.LIST, data);
  }

  /**
   * Get submission by ID
   * GET /api/submissions/:id
   */
  async getSubmissionById(id: string): Promise<ApiResponse<Submission>> {
    return apiService.get(`${API_ENDPOINTS.SUBMISSIONS.BY_ID}/${id}`);
  }

  /**
   * Get user submissions
   * GET /api/submissions/user/:userId
   */
  async getUserSubmissions(userId: string, filters?: SubmissionFilters): Promise<ApiResponse<Submission[]>> {
    const params: Record<string, any> = {};
    
    if (filters?.problemId) params.problemId = filters.problemId;
    if (filters?.language) params.language = filters.language;
    if (filters?.submissionStatus) params.submissionStatus = filters.submissionStatus;
    if (filters?.isBestSubmission !== undefined) params.isBestSubmission = filters.isBestSubmission;
    if (filters?.page) params.page = filters.page;
    if (filters?.limit) params.limit = filters.limit;

    return apiService.get(`${API_ENDPOINTS.SUBMISSIONS.BY_USER}/${userId}`, params);
  }

  /**
   * Get all submissions with filters
   * GET /api/submissions
   */
  async getAllSubmissions(filters?: SubmissionFilters): Promise<ApiResponse<Submission[]>> {
    const params: Record<string, any> = {};
    
    if (filters?.userId) params.userId = filters.userId;
    if (filters?.problemId) params.problemId = filters.problemId;
    if (filters?.language) params.language = filters.language;
    if (filters?.submissionStatus) params.submissionStatus = filters.submissionStatus;
    if (filters?.isBestSubmission !== undefined) params.isBestSubmission = filters.isBestSubmission;
    if (filters?.page) params.page = filters.page;
    if (filters?.limit) params.limit = filters.limit;

    return apiService.get(API_ENDPOINTS.SUBMISSIONS.LIST, params);
  }

  /**
   * Get problem submissions
   * GET /api/submissions/problem/:problemId
   */
  async getProblemSubmissions(problemId: string): Promise<ApiResponse<Submission[]>> {
    return apiService.get(`${API_ENDPOINTS.SUBMISSIONS.BY_PROBLEM}/${problemId}`);
  }

  /**
   * Get test results for a submission
   * GET /api/submissions/:id/test-results
   */
  async getTestResults(submissionId: string): Promise<ApiResponse<SubmissionTestResult[]>> {
    return apiService.get(`${API_ENDPOINTS.SUBMISSIONS.BY_ID}/${submissionId}/test-results`);
  }

  /**
   * Execute code with custom input
   * POST /api/submissions/execute
   */
  async executeCode(data: {
    code: string;
    language: SupportedLanguage;
    input?: string;
    timeLimit?: number;
    memoryLimit?: number;
  }): Promise<ApiResponse<{
    success: boolean;
    output?: string;
    error?: string;
    executionTime?: number;
    memoryUsed?: number;
    status: 'passed' | 'failed' | 'error' | 'timeout' | 'memory_exceeded';
  }>> {
    return apiService.post(API_ENDPOINTS.SUBMISSIONS.EXECUTE, data);
  }
}

export const submissionService = new SubmissionService();



