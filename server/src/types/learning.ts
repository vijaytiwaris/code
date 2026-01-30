/**
 * Types for learning schema
 * Following code.sql schema exactly
 */

// ============================================================================
// Difficulty Level Type
// ============================================================================

export type DifficultyLevel = 'beginner' | 'intermediate' | 'advanced' | 'expert';

// ============================================================================
// Database Row Types (snake_case)
// ============================================================================

export interface LearningPathRow {
  id: string;
  path_name: string;
  path_slug: string;
  path_description: string | null;
  difficulty_level: string | null;
  estimated_completion_time: number | null;
  prerequisites: string | null;
  learning_objectives: string | null;
  is_premium: boolean;
  is_active: boolean;
  created_by: string | null;
  created_at: Date;
  updated_at: Date;
}

export interface LearningPathProblemRow {
  id: string;
  path_id: string;
  problem_id: string;
  problem_order: number;
  is_required: boolean;
  created_at: Date;
}

export interface UserPathProgressRow {
  id: string;
  user_id: string;
  path_id: string;
  current_problem_order: number;
  completion_percentage: number;
  problems_completed: number;
  total_problems: number;
  started_at: Date;
  completed_at: Date | null;
  last_accessed_at: Date;
  created_at: Date;
  updated_at: Date;
}

// ============================================================================
// Application Types (camelCase)
// ============================================================================

export interface LearningPath {
  id: string;
  pathName: string;
  pathSlug: string;
  pathDescription: string | null;
  difficultyLevel: DifficultyLevel | null;
  estimatedCompletionTime: number | null;
  prerequisites: string | null;
  learningObjectives: string | null;
  isPremium: boolean;
  isActive: boolean;
  createdBy: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface LearningPathProblem {
  id: string;
  pathId: string;
  problemId: string;
  problemOrder: number;
  isRequired: boolean;
  createdAt: Date;
}

export interface UserPathProgress {
  id: string;
  userId: string;
  pathId: string;
  currentProblemOrder: number;
  completionPercentage: number;
  problemsCompleted: number;
  totalProblems: number;
  startedAt: Date;
  completedAt: Date | null;
  lastAccessedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

// ============================================================================
// DTOs (Data Transfer Objects)
// ============================================================================

export interface CreateLearningPathData {
  pathName: string;
  pathSlug?: string;
  pathDescription?: string | null;
  difficultyLevel?: DifficultyLevel | null;
  estimatedCompletionTime?: number | null;
  prerequisites?: string | null;
  learningObjectives?: string | null;
  isPremium?: boolean;
  isActive?: boolean;
  createdBy?: string | null;
}

export interface UpdateLearningPathData {
  pathName?: string;
  pathSlug?: string;
  pathDescription?: string | null;
  difficultyLevel?: DifficultyLevel | null;
  estimatedCompletionTime?: number | null;
  prerequisites?: string | null;
  learningObjectives?: string | null;
  isPremium?: boolean;
  isActive?: boolean;
}

export interface LearningPathWithProblems extends LearningPath {
  problems?: LearningPathProblem[];
}

export interface UserPathProgressWithPath extends UserPathProgress {
  path?: LearningPath;
}



