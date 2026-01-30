/**
 * Learning Path Model Layer
 * 
 * Transformation functions for learning schema tables:
 * - learning_paths
 * - learning_path_problems
 * - user_path_progress
 * 
 * Converts: Database Row (snake_case) ↔ Application Type (camelCase)
 */

import {
  LearningPathRow,
  LearningPath,
  LearningPathProblemRow,
  LearningPathProblem,
  UserPathProgressRow,
  UserPathProgress,
  CreateLearningPathData,
  UpdateLearningPathData,
} from '@/types/learning';

// ============================================================================
// Learning Path Mappers
// ============================================================================

export const mapLearningPathRowToLearningPath = (row: LearningPathRow): LearningPath => {
  return {
    id: row.id,
    pathName: row.path_name,
    pathSlug: row.path_slug,
    pathDescription: row.path_description,
    difficultyLevel: row.difficulty_level as any,
    estimatedCompletionTime: row.estimated_completion_time,
    prerequisites: row.prerequisites,
    learningObjectives: row.learning_objectives,
    isPremium: row.is_premium,
    isActive: row.is_active,
    createdBy: row.created_by,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
};

export const generateSlug = (name: string): string => {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
};

export const mapCreateLearningPathDataToRow = (data: CreateLearningPathData): Omit<LearningPathRow, 'id' | 'created_at' | 'updated_at'> => {
  return {
    path_name: data.pathName,
    path_slug: data.pathSlug || generateSlug(data.pathName),
    path_description: data.pathDescription || null,
    difficulty_level: data.difficultyLevel || null,
    estimated_completion_time: data.estimatedCompletionTime || null,
    prerequisites: data.prerequisites || null,
    learning_objectives: data.learningObjectives || null,
    is_premium: data.isPremium || false,
    is_active: data.isActive !== undefined ? data.isActive : true,
    created_by: data.createdBy || null,
  };
};

export const mapUpdateLearningPathDataToRow = (data: UpdateLearningPathData): Partial<LearningPathRow> => {
  const row: Partial<LearningPathRow> = {};
  
  if (data.pathName !== undefined) row.path_name = data.pathName;
  if (data.pathSlug !== undefined) row.path_slug = data.pathSlug;
  if (data.pathDescription !== undefined) row.path_description = data.pathDescription;
  if (data.difficultyLevel !== undefined) row.difficulty_level = data.difficultyLevel;
  if (data.estimatedCompletionTime !== undefined) row.estimated_completion_time = data.estimatedCompletionTime;
  if (data.prerequisites !== undefined) row.prerequisites = data.prerequisites;
  if (data.learningObjectives !== undefined) row.learning_objectives = data.learningObjectives;
  if (data.isPremium !== undefined) row.is_premium = data.isPremium;
  if (data.isActive !== undefined) row.is_active = data.isActive;
  
  return row;
};

// ============================================================================
// Learning Path Problem Mappers
// ============================================================================

export const mapLearningPathProblemRowToLearningPathProblem = (row: LearningPathProblemRow): LearningPathProblem => {
  return {
    id: row.id,
    pathId: row.path_id,
    problemId: row.problem_id,
    problemOrder: row.problem_order,
    isRequired: row.is_required,
    createdAt: row.created_at,
  };
};

// ============================================================================
// User Path Progress Mappers
// ============================================================================

export const mapUserPathProgressRowToUserPathProgress = (row: UserPathProgressRow): UserPathProgress => {
  return {
    id: row.id,
    userId: row.user_id,
    pathId: row.path_id,
    currentProblemOrder: row.current_problem_order,
    completionPercentage: parseFloat(row.completion_percentage.toString()),
    problemsCompleted: row.problems_completed,
    totalProblems: row.total_problems,
    startedAt: row.started_at,
    completedAt: row.completed_at,
    lastAccessedAt: row.last_accessed_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
};



