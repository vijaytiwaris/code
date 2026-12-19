/**
 * Types for submissions schema
 * Following code.sql schema exactly
 */

// ============================================================================
// Submission Status Types
// ============================================================================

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

export type ExecutionErrorType =
  | 'time_limit_exceeded'
  | 'memory_limit_exceeded'
  | 'compilation_error'
  | 'runtime_error';

export type ProblemStatus = 'not_started' | 'attempted' | 'solved';

export type SupportedLanguage = 'Python' | 'Java' | 'C++' | 'JavaScript' | 'Go' | 'Rust' | 'C#';

// ============================================================================
// Submission Types
// ============================================================================

export interface SubmissionRow {
  id: string;
  user_id: string;
  problem_id: string;
  language: string;
  code_content: string;
  submission_status: string;
  execution_time: number | null;
  memory_used: number | null;
  test_cases_passed: number;
  total_test_cases: number;
  is_best_submission: boolean;
  code_quality_score: number | null;
  error_message: string | null;
  submitted_at: Date;
  created_at: Date;
}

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

export interface CreateSubmissionData {
  userId: string;
  problemId: string;
  language: SupportedLanguage;
  codeContent: string;
}

export interface UpdateSubmissionData {
  submissionStatus?: SubmissionStatus;
  executionTime?: number;
  memoryUsed?: number;
  testCasesPassed?: number;
  totalTestCases?: number;
  isBestSubmission?: boolean;
  codeQualityScore?: number;
  errorMessage?: string;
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

// ============================================================================
// Submission Test Result Types
// ============================================================================

export interface SubmissionTestResultRow {
  id: string;
  submission_id: string;
  test_case_id: string;
  execution_status: string;
  execution_time: number | null;
  memory_used: number | null;
  actual_output: string | null;
  error_message: string | null;
  created_at: Date;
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

export interface CreateTestResultData {
  submissionId: string;
  testCaseId: string;
  executionStatus: ExecutionStatus;
  executionTime?: number;
  memoryUsed?: number;
  actualOutput?: string;
  errorMessage?: string;
}

// ============================================================================
// User Problem Status Types
// ============================================================================

export interface UserProblemStatusRow {
  id: string;
  user_id: string;
  problem_id: string;
  status: string;
  attempt_count: number;
  best_submission_id: string | null;
  first_attempted_at: Date | null;
  solved_at: Date | null;
  last_attempted_at: Date | null;
  created_at: Date;
  updated_at: Date;
}

export interface UserProblemStatus {
  id: string;
  userId: string;
  problemId: string;
  status: ProblemStatus;
  attemptCount: number;
  bestSubmissionId: string | null;
  firstAttemptedAt: Date | null;
  solvedAt: Date | null;
  lastAttemptedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateUserProblemStatusData {
  userId: string;
  problemId: string;
  status?: ProblemStatus;
  attemptCount?: number;
  bestSubmissionId?: string;
  firstAttemptedAt?: Date;
  solvedAt?: Date;
  lastAttemptedAt?: Date;
}

// ============================================================================
// Code Review Types
// ============================================================================

export interface CodeReviewRow {
  id: string;
  submission_id: string;
  code_quality_score: number | null;
  performance_score: number | null;
  readability_score: number | null;
  best_practices_score: number | null;
  suggestions: any; // JSONB
  complexity_analysis: string | null;
  time_complexity: string | null;
  space_complexity: string | null;
  review_generated_at: Date;
  created_at: Date;
}

export interface CodeReview {
  id: string;
  submissionId: string;
  codeQualityScore: number | null;
  performanceScore: number | null;
  readabilityScore: number | null;
  bestPracticesScore: number | null;
  suggestions: any; // Array of suggestions
  complexityAnalysis: string | null;
  timeComplexity: string | null;
  spaceComplexity: string | null;
  reviewGeneratedAt: Date;
  createdAt: Date;
}

// ============================================================================
// Code Execution Types
// ============================================================================

export interface ExecutionResult {
  success: boolean;
  output?: string;
  error?: string;
  executionTime?: number; // milliseconds
  memoryUsed?: number; // KB
  status: ExecutionStatus;
  errorType?: ExecutionErrorType;
}

export interface TestExecutionResult {
  testCaseId: string;
  passed: boolean;
  output?: string;
  expectedOutput?: string;
  error?: string;
  executionTime?: number;
  memoryUsed?: number;
  status: ExecutionStatus;
  errorType?: ExecutionErrorType;
}

export interface TestCase {
  id: string;
  problemId: string;
  testCaseType: 'sample' | 'hidden' | 'edge_case';
  inputData: string;
  expectedOutput: string;
  executionTimeLimit?: number;
  memoryLimit?: number;
  testCaseWeight: number;
  displayOrder: number;
}



