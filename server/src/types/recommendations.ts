/**
 * Types for recommendation engine
 */

import { Problem } from './problems';

export interface StudyPlan {
  id: string;
  userId: string;
  planName: string;
  planType: 'daily' | 'weekly' | 'custom';
  startDate: Date;
  endDate: Date;
  totalProblems: number;
  problemsCompleted: number;
  completionPercentage: number;
  problems: StudyPlanProblem[];
  createdAt: Date;
  updatedAt: Date;
}

export interface StudyPlanProblem {
  problemId: string;
  problem: Problem;
  order: number;
  scheduledDate: Date | null;
  completedAt: Date | null;
  difficulty: 'Easy' | 'Medium' | 'Hard' | 'Expert';
  topic: string;
}

export interface DailyPlan {
  date: Date;
  problems: StudyPlanProblem[];
  totalProblems: number;
  estimatedTime: number; // in minutes
  difficultyBreakdown: {
    Easy: number;
    Medium: number;
    Hard: number;
    Expert: number;
  };
  topics: string[];
}

export interface WeeklyPlan {
  weekStartDate: Date;
  weekEndDate: Date;
  dailyPlans: DailyPlan[];
  totalProblems: number;
  problemsCompleted: number;
  completionPercentage: number;
  goals: string[];
}

export interface RecommendationScore {
  problem: Problem;
  score: number;
  reasons: string[];
}

