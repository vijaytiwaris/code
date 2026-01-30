/**
 * Types for company-wise question sets (frontend)
 */

import { Company, Problem } from './problems';

export interface CompanyStats {
  companyId: string;
  companyName: string;
  totalProblems: number;
  problemsSolved: number;
  problemsAttempted: number;
  problemsNotStarted: number;
  accuracy: number;
  difficultyDistribution: {
    Easy: number;
    Medium: number;
    Hard: number;
    Expert: number;
  };
  mostFrequentProblems: {
    problemId: string;
    problem: Problem;
    frequency: number;
  }[];
  completionPercentage: number;
}

export interface CompanyProgress {
  companyId: string;
  companyName: string;
  totalProblems: number;
  problemsSolved: number;
  problemsAttempted: number;
  problemsNotStarted: number;
  completionPercentage: number;
  lastActivityDate: Date | null;
  recentProblems: Problem[];
  recommendedProblems: Problem[];
}



