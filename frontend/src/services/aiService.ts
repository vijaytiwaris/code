/**
 * AI Service - Frontend API Client
 * 
 * Communicates with backend /api/ai endpoints for Socratic Mentoring,
 * Code Review, Complexity Analysis, and Progressive Hinting.
 */

import { apiService } from './api';
import { API_ENDPOINTS } from '@/constants/api';
import { ApiResponse } from '@/types/api';

export type MentorMode = 'hint' | 'review' | 'explain' | 'complexity' | 'edge-cases' | 'chat';

export interface AskMentorRequest {
  prompt?: string;
  userCode?: string;
  language?: string;
  problemId?: string;
  problemTitle?: string;
  problemStatement?: string;
  mode?: MentorMode;
  attemptCount?: number;
}

export interface MentorResponse {
  mode: MentorMode;
  title: string;
  content: string;
  suggestions?: string[];
  complexity?: {
    time: string;
    space: string;
  };
  provider: 'gemini' | 'heuristic-engine';
}

class AIService {
  /**
   * Ask the Socratic AI Mentor for hints, code reviews, complexity checks, or advice
   */
  async askMentor(data: AskMentorRequest): Promise<ApiResponse<MentorResponse>> {
    return apiService.post<MentorResponse>(API_ENDPOINTS.AI.ASK_MENTOR, data);
  }

  /**
   * Review submitted code
   */
  async reviewCode(code: string, language: string, problemId: string, submissionId?: string): Promise<ApiResponse<any>> {
    return apiService.post(API_ENDPOINTS.AI.REVIEW_CODE, { code, language, problemId, submissionId });
  }

  /**
   * Generate progressive hints
   */
  async generateHints(problemId: string, userCode: string, attemptCount: number): Promise<ApiResponse<any>> {
    return apiService.post(API_ENDPOINTS.AI.GENERATE_HINTS, { problemId, userCode, attemptCount });
  }

  /**
   * Explain code logic step by step
   */
  async explainCode(code: string, language: string): Promise<ApiResponse<any>> {
    return apiService.post(API_ENDPOINTS.AI.EXPLAIN_CODE, { code, language });
  }

  /**
   * Analyze time and space complexity
   */
  async analyzeComplexity(code: string, language: string): Promise<ApiResponse<any>> {
    return apiService.post(API_ENDPOINTS.AI.ANALYZE_COMPLEXITY, { code, language });
  }
}

export const aiService = new AIService();
export default aiService;
