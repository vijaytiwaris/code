/**
 * Problems related types
 * Matching backend types from server/src/types/problems.ts
 */

// ============================================================================
// Problem Category Types
// ============================================================================

export interface ProblemCategory {
  id: string;
  categoryName: string;
  categorySlug: string;
  description?: string;
  iconUrl?: string;
  displayOrder: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// ============================================================================
// Problem Tag Types
// ============================================================================

export interface ProblemTag {
  id: string;
  tagName: string;
  tagSlug: string;
  tagType?: string;
  description?: string;
  usageCount: number;
  createdAt: Date;
  updatedAt: Date;
}

// ============================================================================
// Company Types
// ============================================================================

export interface Company {
  id: string;
  companyName: string;
  companySlug: string;
  companyLogoUrl?: string;
  companyDescription?: string;
  companyType?: 'FAANG' | 'Product-based' | 'Service-based' | 'Startup' | 'Other';
  websiteUrl?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// ============================================================================
// Problem Types
// ============================================================================

export interface Problem {
  id: string;
  problemTitle: string;
  problemSlug: string;
  problemStatement: string;
  difficultyLevel: 'Easy' | 'Medium' | 'Hard' | 'Expert';
  categoryId?: string;
  timeLimit: number;
  spaceLimit: number;
  sampleInput?: string;
  sampleOutput?: string;
  sampleExplanation?: string;
  constraintsText?: string;
  editorial?: string;
  videoSolutionUrl?: string;
  codeVisualizationUrl?: string;
  acceptanceRate: number;
  totalSubmissions: number;
  totalAcceptances: number;
  averageTimeToSolve?: number;
  isPremium: boolean;
  problemRating?: number;
  discussionCount: number;
  authorId?: string;
  status: 'draft' | 'published' | 'archived' | 'needs_review';
  generatedBy?: string;
  generationRunId?: string;
  validationReport?: any;
  suggestedDifficulty?: string;
  reviewStatus?: string;
  reviewedBy?: string;
  reviewedAt?: Date;
  isFeatured: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface ProblemFilters {
  difficulty?: 'Easy' | 'Medium' | 'Hard' | 'Expert';
  categoryId?: string;
  tags?: string[];
  companyId?: string;
  search?: string;
  isPremium?: boolean;
  status?: 'draft' | 'published' | 'archived' | 'needs_review';
  page?: number;
  limit?: number;
}

export type ProblemStatus = 'not_started' | 'attempted' | 'solved';

// ============================================================================
// Test Case Types
// ============================================================================

export interface TestCase {
  id: string;
  problemId: string;
  testCaseType: 'sample' | 'hidden' | 'edge_case';
  inputData: string;
  expectedOutput: string;
  executionTimeLimit?: number;
  memoryLimit?: number;
  testCaseWeight: number;
  displayOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

// ============================================================================
// Problem Hint Types
// ============================================================================

export interface ProblemHint {
  id: string;
  problemId: string;
  hintNumber: number;
  hintText: string;
  isPremium: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// ============================================================================
// Related Problem Types
// ============================================================================

export interface RelatedProblem {
  id: string;
  problemId: string;
  relatedProblemId: string;
  relationType?: 'similar_difficulty' | 'same_topic' | 'follow_up' | 'prerequisite';
  similarityScore?: number;
  createdAt: Date;
}



