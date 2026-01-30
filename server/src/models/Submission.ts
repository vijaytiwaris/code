/**
 * Submission Model Layer
 * 
 * Transformation functions for submissions schema tables:
 * - submissions
 * - submission_test_results
 * - user_problem_status
 * - code_reviews
 * 
 * Converts: Database Row (snake_case) ↔ Application Type (camelCase)
 */

import {
  SubmissionRow,
  Submission,
  SubmissionTestResultRow,
  SubmissionTestResult,
  UserProblemStatusRow,
  UserProblemStatus,
  CodeReviewRow,
  CodeReview,
  CreateSubmissionData,
  UpdateSubmissionData,
  CreateTestResultData,
  CreateUserProblemStatusData,
} from '@/types/submissions';

// ============================================================================
// Submission Mappers
// ============================================================================

export const mapSubmissionRowToSubmission = (row: SubmissionRow): Submission => {
  return {
    id: row.id,
    userId: row.user_id,
    problemId: row.problem_id,
    language: row.language as any,
    codeContent: row.code_content,
    submissionStatus: row.submission_status as any,
    executionTime: row.execution_time,
    memoryUsed: row.memory_used,
    testCasesPassed: row.test_cases_passed,
    totalTestCases: row.total_test_cases,
    isBestSubmission: row.is_best_submission,
    codeQualityScore: row.code_quality_score,
    errorMessage: row.error_message,
    submittedAt: row.submitted_at,
    createdAt: row.created_at,
  };
};

export const mapCreateSubmissionDataToRow = (data: CreateSubmissionData): Omit<SubmissionRow, 'id' | 'created_at' | 'submitted_at'> => {
  return {
    user_id: data.userId,
    problem_id: data.problemId,
    language: data.language,
    code_content: data.codeContent,
    submission_status: 'pending',
    execution_time: null,
    memory_used: null,
    test_cases_passed: 0,
    total_test_cases: 0,
    is_best_submission: false,
    code_quality_score: null,
    error_message: null,
  };
};

export const mapUpdateSubmissionDataToRow = (data: UpdateSubmissionData): Partial<SubmissionRow> => {
  const row: Partial<SubmissionRow> = {};
  
  if (data.submissionStatus !== undefined) {
    row.submission_status = data.submissionStatus;
  }
  if (data.executionTime !== undefined) {
    row.execution_time = data.executionTime;
  }
  if (data.memoryUsed !== undefined) {
    row.memory_used = data.memoryUsed;
  }
  if (data.testCasesPassed !== undefined) {
    row.test_cases_passed = data.testCasesPassed;
  }
  if (data.totalTestCases !== undefined) {
    row.total_test_cases = data.totalTestCases;
  }
  if (data.isBestSubmission !== undefined) {
    row.is_best_submission = data.isBestSubmission;
  }
  if (data.codeQualityScore !== undefined) {
    row.code_quality_score = data.codeQualityScore;
  }
  if (data.errorMessage !== undefined) {
    row.error_message = data.errorMessage;
  }
  
  return row;
};

// ============================================================================
// Submission Test Result Mappers
// ============================================================================

export const mapTestResultRowToTestResult = (row: SubmissionTestResultRow): SubmissionTestResult => {
  return {
    id: row.id,
    submissionId: row.submission_id,
    testCaseId: row.test_case_id,
    executionStatus: row.execution_status as any,
    executionTime: row.execution_time,
    memoryUsed: row.memory_used,
    actualOutput: row.actual_output,
    errorMessage: row.error_message,
    createdAt: row.created_at,
  };
};

export const mapCreateTestResultDataToRow = (data: CreateTestResultData): Omit<SubmissionTestResultRow, 'id' | 'created_at'> => {
  return {
    submission_id: data.submissionId,
    test_case_id: data.testCaseId,
    execution_status: data.executionStatus,
    execution_time: data.executionTime || null,
    memory_used: data.memoryUsed || null,
    actual_output: data.actualOutput || null,
    error_message: data.errorMessage || null,
  };
};

// ============================================================================
// User Problem Status Mappers
// ============================================================================

export const mapUserProblemStatusRowToUserProblemStatus = (row: UserProblemStatusRow): UserProblemStatus => {
  return {
    id: row.id,
    userId: row.user_id,
    problemId: row.problem_id,
    status: row.status as any,
    attemptCount: row.attempt_count,
    bestSubmissionId: row.best_submission_id,
    firstAttemptedAt: row.first_attempted_at,
    solvedAt: row.solved_at,
    lastAttemptedAt: row.last_attempted_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
};

export const mapCreateUserProblemStatusDataToRow = (data: CreateUserProblemStatusData): Partial<UserProblemStatusRow> => {
  const row: Partial<UserProblemStatusRow> = {
    user_id: data.userId,
    problem_id: data.problemId,
  };
  
  if (data.status !== undefined) {
    row.status = data.status;
  } else {
    row.status = 'not_started';
  }
  
  if (data.attemptCount !== undefined) {
    row.attempt_count = data.attemptCount;
  } else {
    row.attempt_count = 0;
  }
  
  if (data.bestSubmissionId !== undefined) {
    row.best_submission_id = data.bestSubmissionId;
  }
  
  if (data.firstAttemptedAt !== undefined) {
    row.first_attempted_at = data.firstAttemptedAt;
  }
  
  if (data.solvedAt !== undefined) {
    row.solved_at = data.solvedAt;
  }
  
  if (data.lastAttemptedAt !== undefined) {
    row.last_attempted_at = data.lastAttemptedAt;
  }
  
  return row;
};

// ============================================================================
// Code Review Mappers
// ============================================================================

export const mapCodeReviewRowToCodeReview = (row: CodeReviewRow): CodeReview => {
  return {
    id: row.id,
    submissionId: row.submission_id,
    codeQualityScore: row.code_quality_score,
    performanceScore: row.performance_score,
    readabilityScore: row.readability_score,
    bestPracticesScore: row.best_practices_score,
    suggestions: row.suggestions,
    complexityAnalysis: row.complexity_analysis,
    timeComplexity: row.time_complexity,
    spaceComplexity: row.space_complexity,
    reviewGeneratedAt: row.review_generated_at,
    createdAt: row.created_at,
  };
};



