/**
 * Types for mock interviews
 * Matching backend types
 */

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
  createdAt: string;
  updatedAt: string;
  problems?: MockInterviewProblem[];
}

export interface MockInterviewProblem {
  id: string;
  interviewId: string;
  problemId: string;
  problemOrder: number;
  timeLimitMinutes: number | null;
  isRequired: boolean;
  createdAt: string;
}

export interface UserMockInterview {
  id: string;
  userId: string;
  interviewId: string;
  sessionStatus: SessionStatus;
  startedAt: string | null;
  completedAt: string | null;
  durationMinutes: number | null;
  problemsSolved: number;
  totalProblems: number | null;
  performanceRating: number | null;
  overallScore: number | null;
  createdAt: string;
  updatedAt: string;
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
  createdAt: string;
}

export interface MockInterviewFeedback {
  id: string;
  userInterviewId: string;
  performanceSummary: string | null;
  strengths: string[] | null;
  areasOfImprovement: string[] | null;
  recommendedProblems: string[] | null;
  recommendedTopics: string[] | null;
  interviewReport: {
    problemsSolved: number;
    totalProblems: number;
    averageTimePerProblem: number | null;
    codeQualityScore: number | null;
    performanceRating: number | null;
    overallScore: number | null;
    submissions?: Array<{
      problemId: string;
      problemOrder: number;
      isSolved: boolean;
      timeTakenMinutes: number | null;
      codeQualityScore: number | null;
    }>;
  } | null;
  feedbackGeneratedAt: string;
  createdAt: string;
}

export interface InterviewFilters {
  interviewType?: InterviewType;
  difficultyLevel?: DifficultyLevel;
  interviewMode?: InterviewMode;
  isPremium?: boolean;
  companyId?: string;
}



