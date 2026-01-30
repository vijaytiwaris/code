/**
 * Types for topic-wise practice system
 */

import { ProblemCategory } from './problems';
import { Problem } from './problems';
import { ProblemFilters } from './problems';

// Topic is essentially a ProblemCategory
export type Topic = ProblemCategory;

export interface TopicStats {
  categoryId: string;
  categoryName: string;
  totalProblems: number;
  problemsSolved: number;
  problemsAttempted: number;
  problemsNotStarted: number;
  accuracy: number; // Percentage (0-100)
  averageTimePerProblem: number; // in minutes
  totalTimeSpent: number; // in minutes
  completionPercentage: number; // Percentage (0-100)
  weakAreas: string[]; // Problem tags or difficulty levels where user struggles
  strongAreas: string[]; // Problem tags or difficulty levels where user performs well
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
  streak: number; // Days of consecutive practice in this topic
  nextRecommendedProblems: Problem[]; // Problems to solve next
}



