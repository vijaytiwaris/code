/**
 * Types for topic-wise practice (frontend)
 */

import { ProblemCategory } from './problems';
import { Problem } from './problems';

export type Topic = ProblemCategory;

export interface TopicStats {
  categoryId: string;
  categoryName: string;
  totalProblems: number;
  problemsSolved: number;
  problemsAttempted: number;
  problemsNotStarted: number;
  accuracy: number;
  averageTimePerProblem: number;
  totalTimeSpent: number;
  completionPercentage: number;
  weakAreas: string[];
  strongAreas: string[];
}

export interface TopicProgress {
  categoryId: string;
  categoryName: string;
  totalProblems: number;
  problemsSolved: number;
  problemsAttempted: number;
  problemsNotStarted: number;
  completionPercentage: number;
  lastActivityDate: Date | null;
  streak: number;
  nextRecommendedProblems: Problem[];
}



