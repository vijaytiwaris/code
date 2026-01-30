/**
 * Types for mock interviews
 * Following code.sql schema exactly
 */

// ============================================================================
// Database Row Types (snake_case)
// ============================================================================

export interface MockInterviewRow {
  id: string;
  interview_name: string;
  interview_type: string;
  duration_minutes: number;
  difficulty_level: string | null;
  company_id: string | null;
  interview_mode: string;
  is_premium: boolean;
  description: string | null;
  is_active: boolean;
  created_by: string | null;
  created_at: Date;
  updated_at: Date;
}

export interface MockInterviewProblemRow {
  id: string;
  interview_id: string;
  problem_id: string;
  problem_order: number;
  time_limit_minutes: number | null;
  is_required: boolean;
  created_at: Date;
}

export interface UserMockInterviewRow {
  id: string;
  user_id: string;
  interview_id: string;
  session_status: string;
  started_at: Date | null;
  completed_at: Date | null;
  duration_minutes: number | null;
  problems_solved: number;
  total_problems: number | null;
  performance_rating: number | null;
  overall_score: number | null;
  created_at: Date;
  updated_at: Date;
}

export interface MockInterviewSubmissionRow {
  id: string;
  user_interview_id: string;
  problem_id: string;
  submission_id: string;
  problem_order: number;
  time_taken_minutes: number | null;
  is_solved: boolean;
  code_quality_score: number | null;
  created_at: Date;
}

export interface MockInterviewFeedbackRow {
  id: string;
  user_interview_id: string;
  performance_summary: string | null;
  strengths: string[] | null;
  areas_of_improvement: string[] | null;
  recommended_problems: string[] | null;
  recommended_topics: string[] | null;
  interview_report: any | null; // JSONB
  feedback_generated_at: Date;
  created_at: Date;
}

// ============================================================================
// Application Types (camelCase)
// ============================================================================

export type InterviewType = 'technical' | 'system_design' | 'behavioral' | 'mixed';
export type DifficultyLevel = 'Easy' | 'Medium' | 'Hard' | 'Expert';
export type InterviewMode = 'timed' | 'untimed' | 'practice';
export type SessionStatus = 'not_started' | 'in_progress' | 'completed' | 'abandoned';

export interface MockInterview {
  id: string;
  interviewName: string;
  interviewType: InterviewType;
  durationMinutes: number;
  difficultyLevel: DifficultyLevel | null;
  companyId: string | null;
  interviewMode: InterviewMode;
  isPremium: boolean;
  description: string | null;
  isActive: boolean;
  createdBy: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface MockInterviewProblem {
  id: string;
  interviewId: string;
  problemId: string;
  problemOrder: number;
  timeLimitMinutes: number | null;
  isRequired: boolean;
  createdAt: Date;
}

export interface UserMockInterview {
  id: string;
  userId: string;
  interviewId: string;
  sessionStatus: SessionStatus;
  startedAt: Date | null;
  completedAt: Date | null;
  durationMinutes: number | null;
  problemsSolved: number;
  totalProblems: number | null;
  performanceRating: number | null;
  overallScore: number | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface MockInterviewSubmission {
  id: string;
  userInterviewId: string;
  problemId: string;
  submissionId: string;
  problemOrder: number;
  timeTakenMinutes: number | null;
  isSolved: boolean;
  codeQualityScore: number | null;
  createdAt: Date;
}

export interface MockInterviewFeedback {
  id: string;
  userInterviewId: string;
  performanceSummary: string | null;
  strengths: string[] | null;
  areasOfImprovement: string[] | null;
  recommendedProblems: string[] | null;
  recommendedTopics: string[] | null;
  interviewReport: any | null; // JSONB
  feedbackGeneratedAt: Date;
  createdAt: Date;
}

// ============================================================================
// DTOs (Data Transfer Objects)
// ============================================================================

export interface InterviewFilters {
  interviewType?: InterviewType;
  difficultyLevel?: DifficultyLevel;
  interviewMode?: InterviewMode;
  isPremium?: boolean;
  companyId?: string;
}

export interface CreateMockInterviewData {
  interviewName: string;
  interviewType: InterviewType;
  durationMinutes: number;
  difficultyLevel?: DifficultyLevel | null;
  companyId?: string | null;
  interviewMode?: InterviewMode;
  isPremium?: boolean;
  description?: string | null;
  createdBy?: string | null;
}

export interface UpdateMockInterviewData {
  interviewName?: string;
  interviewType?: InterviewType;
  durationMinutes?: number;
  difficultyLevel?: DifficultyLevel | null;
  companyId?: string | null;
  interviewMode?: InterviewMode;
  isPremium?: boolean;
  description?: string | null;
  isActive?: boolean;
}

export interface CreateMockInterviewSubmissionData {
  userInterviewId: string;
  problemId: string;
  submissionId: string;
  problemOrder: number;
  timeTakenMinutes?: number | null;
  isSolved?: boolean;
  codeQualityScore?: number | null;
}

export interface CreateFeedbackData {
  userInterviewId: string;
  performanceSummary?: string | null;
  strengths?: string[] | null;
  areasOfImprovement?: string[] | null;
  recommendedProblems?: string[] | null;
  recommendedTopics?: string[] | null;
  interviewReport?: any | null;
}



