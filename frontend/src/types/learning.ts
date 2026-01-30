/**
 * Learning Path related types
 * Matching backend types from server/src/types/learning.ts
 */

export type DifficultyLevel = 'beginner' | 'intermediate' | 'advanced' | 'expert';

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

export interface LearningPathWithProblems extends LearningPath {
  problems?: LearningPathProblem[];
}

export interface UserPathProgressWithPath extends UserPathProgress {
  path?: LearningPath;
}



