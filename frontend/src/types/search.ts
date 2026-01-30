/**
 * Types for Search & Discovery (Frontend)
 */

export interface SearchFilters {
  difficulty?: 'Easy' | 'Medium' | 'Hard' | 'Expert';
  categoryId?: string;
  tags?: string[];
  companyId?: string;
  isPremium?: boolean;
  minAcceptanceRate?: number;
  maxAcceptanceRate?: number;
  sortBy?: 'relevance' | 'acceptance_rate' | 'difficulty' | 'recent' | 'popular';
  limit?: number;
  offset?: number;
}

export interface SearchResult<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
}

export interface ProblemSearchResult extends SearchResult<any> {
  items: any[]; // Problem[]
}

export interface UserSearchResult extends SearchResult<any> {
  items: any[]; // User[]
}

export interface TrendingProblem {
  problem: any; // Problem
  trendScore: number;
  viewsIncrease: number;
  submissionsIncrease: number;
  discussionsIncrease: number;
}

export interface SimilarProblem {
  problem: any; // Problem
  similarityScore: number;
  commonTags: string[];
  commonCompanies: string[];
}



