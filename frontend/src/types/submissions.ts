/**
 * Submissions related types
 * Matching backend types from server/src/types/submissions.ts
 */

export type SubmissionStatus = 
  | 'pending' 
  | 'processing' 
  | 'accepted' 
  | 'wrong_answer' 
  | 'time_limit_exceeded' 
  | 'memory_limit_exceeded' 
  | 'runtime_error' 
  | 'compilation_error' 
  | 'internal_error';

export type ExecutionStatus = 
  | 'passed' 
  | 'failed' 
  | 'error' 
  | 'timeout' 
  | 'memory_exceeded';

export type SupportedLanguage = 'Python' | 'Java' | 'C++' | 'JavaScript' | 'Go' | 'Rust' | 'C#';

export interface Submission {
  id: string;
  userId: string;
  problemId: string;
  language: SupportedLanguage;
  codeContent: string;
  submissionStatus: SubmissionStatus;
  executionTime: number | null; // milliseconds
  memoryUsed: number | null; // KB
  testCasesPassed: number;
  totalTestCases: number;
  isBestSubmission: boolean;
  codeQualityScore: number | null;
  errorMessage: string | null;
  submittedAt: Date;
  createdAt: Date;
}

export interface SubmissionTestResult {
  id: string;
  submissionId: string;
  testCaseId: string;
  executionStatus: ExecutionStatus;
  executionTime: number | null; // milliseconds
  memoryUsed: number | null; // KB
  actualOutput: string | null;
  errorMessage: string | null;
  createdAt: Date;
}

export interface SubmissionFilters {
  userId?: string;
  problemId?: string;
  language?: SupportedLanguage;
  submissionStatus?: SubmissionStatus;
  isBestSubmission?: boolean;
  page?: number;
  limit?: number;
}

export interface SubmitSolutionData {
  problemId: string;
  code: string;
  language: SupportedLanguage;
  /** Set when submitting inside a company exam */
  contestId?: string;
}



