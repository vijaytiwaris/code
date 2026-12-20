/**
 * AI Service - Frontend API Client
 * 
 * Communicates with backend /api/ai and /api/bug-hunt endpoints for:
 * - F1 Socratic Hint Ladder
 * - F2 Explain Mode (Explain Before Code)
 * - F3 Post-Accept AI Code Review
 * - F4 Bug Hunt Challenges
 * - F5 Adversarial Test Writing
 * - F6 Complexity Measurement
 * - F7 Interview Simulation
 * - F9 Practice Analytics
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

export interface ExplainApproachRequest {
  problemId: string;
  approachText: string;
  dataStructure?: string;
  estimatedTime?: string;
  estimatedSpace?: string;
}

export interface ExplainApproachResponse {
  scores: {
    clarity: number;
    dataStructure: number;
    complexity: number;
    edgeCases: number;
    overall: number;
  };
  passed: boolean;
  feedback: string;
  followUpQuestions: string[];
}

export interface MeasureComplexityRequest {
  problemId?: string;
  code: string;
  language: string;
  statedClass?: string;
  submissionId?: string;
}

export interface MeasureComplexityResponse {
  measuredClass: string;
  statedClass?: string;
  sampleSizes: Array<{ size: number; timeMs: number }>;
  verdict: 'matches' | 'suboptimal' | 'worst-case-risk';
  explanation: string;
}

export interface BugHuntChallenge {
  id: string;
  title: string;
  description: string;
  buggy_code: string;
  language: string;
  bug_category: string;
  sample_tests: any[];
  fn_name?: string;
  kind?: 'code' | 'review';
  difficulty: string;
}

export interface SubmitBugHuntRequest {
  adversarialInput: string;
  fixedCode: string;
  selectedLines?: number[];
  /** Set when the attempt is part of a company exam */
  contestId?: string;
  /** Advisory signals from the browser */
  process?: { secondsSpent: number; pasteCount: number; tabHidden: number };
  selectedCategory: string;
  explanation: string;
}

export interface BugHuntSkillProfile {
  categories: {
    category: string;
    label: string;
    total: number;
    tried: number;
    solved: number;
    attempts: number;
    avgScore: number;
    level: 'untouched' | 'needs_work' | 'growing' | 'strong';
  }[];
  summary: { solved: number; total: number; strongest: string[]; needsWork: string[] };
}

export interface BugHuntResult {
  score: number;
  bugFoundScore: number;
  fixScore: number;
  categoryScore: number;
  isSuccessful: boolean;
  actualCategory: string;
  feedback: string;
  bugFoundMessage?: string;
  fix?: {
    passed: number;
    total: number;
    failedSamples: { input: string; expected: string; actual: string }[];
    error?: string;
  };
  attemptId?: string;
  staticFindings?: { id: string; severity: 'high' | 'medium' | 'low'; line: number; message: string }[];
  explanationResult?: { score: number; feedback: string; source: 'ai' | 'rubric' | 'none' };
  tip?: string;
  pointsAwarded?: number;
  examCredit?: number;
  review?: {
    linesFound: number;
    linesTotal: number;
    wrongLines: number;
    reasons?: Record<string, string>;
  };
}

class AIService {
  /**
   * Socratic AI Mentor
   */
  async askMentor(data: AskMentorRequest): Promise<ApiResponse<MentorResponse>> {
    return apiService.post<MentorResponse>(API_ENDPOINTS.AI.ASK_MENTOR, data);
  }

  /**
   * F1: Socratic Hint Ladder (Levels 1 to 4)
   */
  async generateHints(problemId: string, userCode: string, attemptCount: number = 1, requestedLevel?: number): Promise<ApiResponse<any>> {
    return apiService.post(API_ENDPOINTS.AI.GENERATE_HINTS, { problemId, userCode, attemptCount, requestedLevel });
  }

  /**
   * F2: Explain Mode (Explain Before Code)
   */
  async explainApproach(data: ExplainApproachRequest): Promise<ApiResponse<ExplainApproachResponse>> {
    return apiService.post<ExplainApproachResponse>(API_ENDPOINTS.AI.EXPLAIN_APPROACH, data);
  }

  /**
   * F3: Post-Accept Code Review
   */
  async reviewCode(code: string, language: string, problemId: string, submissionId?: string): Promise<ApiResponse<any>> {
    return apiService.post(API_ENDPOINTS.AI.REVIEW_CODE, { code, language, problemId, submissionId });
  }

  /**
   * F6: Complexity Measurement
   */
  async measureComplexity(data: MeasureComplexityRequest): Promise<ApiResponse<MeasureComplexityResponse>> {
    return apiService.post<MeasureComplexityResponse>(API_ENDPOINTS.AI.MEASURE_COMPLEXITY, data);
  }

  /**
   * F5: Adversarial Test Writing
   */
  async submitAdversarialTest(problemId: string, testInput: string): Promise<ApiResponse<any>> {
    return apiService.post(`/api/problems/${problemId}/adversarial-tests`, { testInput });
  }

  /**
   * F7: Interview Simulation
   */
  async simulateInterview(problemId: string, data: { style: string; approach?: string; code?: string }): Promise<ApiResponse<any>> {
    return apiService.post(`/api/interviews/simulate/${problemId}`, data);
  }

  /**
   * F9: Process & Practice Analytics
   */
  async getPracticeAnalytics(): Promise<ApiResponse<any>> {
    return apiService.get(API_ENDPOINTS.PRACTICE_ANALYTICS);
  }

  /**
   * F4: Bug Hunt Challenges List
   */
  async getBugHuntSkills(): Promise<ApiResponse<BugHuntSkillProfile>> {
    return apiService.get<BugHuntSkillProfile>(API_ENDPOINTS.BUG_HUNT.SKILLS);
  }

  async getBugHuntCategories(): Promise<ApiResponse<{ value: string; label: string }[]>> {
    return apiService.get<{ value: string; label: string }[]>(API_ENDPOINTS.BUG_HUNT.CATEGORIES);
  }

  async getBugHuntChallenges(): Promise<ApiResponse<BugHuntChallenge[]>> {
    return apiService.get<BugHuntChallenge[]>(API_ENDPOINTS.BUG_HUNT.CHALLENGES);
  }

  /**
   * F4: Bug Hunt Challenge Details
   */
  async getBugHuntChallengeById(id: string): Promise<ApiResponse<BugHuntChallenge>> {
    return apiService.get<BugHuntChallenge>(API_ENDPOINTS.BUG_HUNT.BY_ID(id));
  }

  /**
   * F4: Submit Bug Hunt Attempt
   */
  async submitBugHuntAttempt(id: string, data: SubmitBugHuntRequest): Promise<ApiResponse<BugHuntResult>> {
    return apiService.post<BugHuntResult>(API_ENDPOINTS.BUG_HUNT.SUBMIT_ATTEMPT(id), data);
  }

  /**
   * F4: User Bug Hunt Attempts
   */
  async getUserBugHuntAttempts(challengeId?: string): Promise<ApiResponse<any[]>> {
    return apiService.get<any[]>(API_ENDPOINTS.BUG_HUNT.USER_ATTEMPTS, { challengeId });
  }
}

export const aiService = new AIService();
export default aiService;
