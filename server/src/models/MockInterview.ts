/**
 * Mock Interview Model Layer
 * 
 * Transformation functions for interviews schema tables:
 * - mock_interviews
 * - mock_interview_problems
 * - user_mock_interviews
 * - mock_interview_submissions
 * - mock_interview_feedback
 * 
 * Converts: Database Row (snake_case) ↔ Application Type (camelCase)
 */

import {
  MockInterviewRow,
  MockInterview,
  MockInterviewProblemRow,
  MockInterviewProblem,
  UserMockInterviewRow,
  UserMockInterview,
  MockInterviewSubmissionRow,
  MockInterviewSubmission,
  MockInterviewFeedbackRow,
  MockInterviewFeedback,
  CreateMockInterviewData,
  UpdateMockInterviewData,
  CreateMockInterviewSubmissionData,
  CreateFeedbackData,
} from '@/types/interviews';

// ============================================================================
// Mock Interview Mappers
// ============================================================================

export const mapMockInterviewRowToMockInterview = (row: MockInterviewRow): MockInterview => {
  return {
    id: row.id,
    interviewName: row.interview_name,
    interviewType: row.interview_type as any,
    durationMinutes: row.duration_minutes,
    difficultyLevel: row.difficulty_level as any,
    companyId: row.company_id,
    interviewMode: row.interview_mode as any,
    isPremium: row.is_premium,
    description: row.description,
    isActive: row.is_active,
    createdBy: row.created_by,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
};

export const mapCreateMockInterviewDataToRow = (data: CreateMockInterviewData): Omit<MockInterviewRow, 'id' | 'created_at' | 'updated_at'> => {
  return {
    interview_name: data.interviewName,
    interview_type: data.interviewType,
    duration_minutes: data.durationMinutes,
    difficulty_level: data.difficultyLevel || null,
    company_id: data.companyId || null,
    interview_mode: data.interviewMode || 'timed',
    is_premium: data.isPremium || false,
    description: data.description || null,
    is_active: true,
    created_by: data.createdBy || null,
  };
};

export const mapUpdateMockInterviewDataToRow = (data: UpdateMockInterviewData): Partial<MockInterviewRow> => {
  const row: Partial<MockInterviewRow> = {};
  
  if (data.interviewName !== undefined) row.interview_name = data.interviewName;
  if (data.interviewType !== undefined) row.interview_type = data.interviewType;
  if (data.durationMinutes !== undefined) row.duration_minutes = data.durationMinutes;
  if (data.difficultyLevel !== undefined) row.difficulty_level = data.difficultyLevel;
  if (data.companyId !== undefined) row.company_id = data.companyId;
  if (data.interviewMode !== undefined) row.interview_mode = data.interviewMode;
  if (data.isPremium !== undefined) row.is_premium = data.isPremium;
  if (data.description !== undefined) row.description = data.description;
  if (data.isActive !== undefined) row.is_active = data.isActive;

  return row;
};

// ============================================================================
// Mock Interview Problem Mappers
// ============================================================================

export const mapMockInterviewProblemRowToMockInterviewProblem = (row: MockInterviewProblemRow): MockInterviewProblem => {
  return {
    id: row.id,
    interviewId: row.interview_id,
    problemId: row.problem_id,
    problemOrder: row.problem_order,
    timeLimitMinutes: row.time_limit_minutes,
    isRequired: row.is_required,
    createdAt: row.created_at,
  };
};

// ============================================================================
// User Mock Interview Mappers
// ============================================================================

export const mapUserMockInterviewRowToUserMockInterview = (row: UserMockInterviewRow): UserMockInterview => {
  return {
    id: row.id,
    userId: row.user_id,
    interviewId: row.interview_id,
    sessionStatus: row.session_status as any,
    startedAt: row.started_at,
    completedAt: row.completed_at,
    durationMinutes: row.duration_minutes,
    problemsSolved: row.problems_solved,
    totalProblems: row.total_problems,
    performanceRating: row.performance_rating ? parseFloat(row.performance_rating.toString()) : null,
    overallScore: row.overall_score ? parseFloat(row.overall_score.toString()) : null,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
};

// ============================================================================
// Mock Interview Submission Mappers
// ============================================================================

export const mapMockInterviewSubmissionRowToMockInterviewSubmission = (row: MockInterviewSubmissionRow): MockInterviewSubmission => {
  return {
    id: row.id,
    userInterviewId: row.user_interview_id,
    problemId: row.problem_id,
    submissionId: row.submission_id,
    problemOrder: row.problem_order,
    timeTakenMinutes: row.time_taken_minutes,
    isSolved: row.is_solved,
    codeQualityScore: row.code_quality_score ? parseFloat(row.code_quality_score.toString()) : null,
    createdAt: row.created_at,
  };
};

export const mapCreateMockInterviewSubmissionDataToRow = (data: CreateMockInterviewSubmissionData): Omit<MockInterviewSubmissionRow, 'id' | 'created_at'> => {
  return {
    user_interview_id: data.userInterviewId,
    problem_id: data.problemId,
    submission_id: data.submissionId,
    problem_order: data.problemOrder,
    time_taken_minutes: data.timeTakenMinutes || null,
    is_solved: data.isSolved || false,
    code_quality_score: data.codeQualityScore || null,
  };
};

// ============================================================================
// Mock Interview Feedback Mappers
// ============================================================================

export const mapMockInterviewFeedbackRowToMockInterviewFeedback = (row: MockInterviewFeedbackRow): MockInterviewFeedback => {
  return {
    id: row.id,
    userInterviewId: row.user_interview_id,
    performanceSummary: row.performance_summary,
    strengths: row.strengths,
    areasOfImprovement: row.areas_of_improvement,
    recommendedProblems: row.recommended_problems,
    recommendedTopics: row.recommended_topics,
    interviewReport: row.interview_report,
    feedbackGeneratedAt: row.feedback_generated_at,
    createdAt: row.created_at,
  };
};

export const mapCreateFeedbackDataToRow = (data: CreateFeedbackData): Omit<MockInterviewFeedbackRow, 'id' | 'feedback_generated_at' | 'created_at'> => {
  return {
    user_interview_id: data.userInterviewId,
    performance_summary: data.performanceSummary || null,
    strengths: data.strengths || null,
    areas_of_improvement: data.areasOfImprovement || null,
    recommended_problems: data.recommendedProblems || null,
    recommended_topics: data.recommendedTopics || null,
    interview_report: data.interviewReport || null,
  };
};



