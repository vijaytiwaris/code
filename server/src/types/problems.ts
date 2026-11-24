/**
 * Types for problems schema
 * Following code.sql schema exactly
 */

// ============================================================================
// Problem Category Types
// ============================================================================

export interface ProblemCategoryRow {
  id: string;
  category_name: string;
  category_slug: string;
  description: string | null;
  icon_url: string | null;
  display_order: number;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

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

export interface CreateCategoryData {
  categoryName: string;
  categorySlug?: string;
  description?: string;
  iconUrl?: string;
  displayOrder?: number;
  isActive?: boolean;
}

export interface UpdateCategoryData {
  categoryName?: string;
  categorySlug?: string;
  description?: string;
  iconUrl?: string;
  displayOrder?: number;
  isActive?: boolean;
}

// ============================================================================
// Problem Tag Types
// ============================================================================

export interface ProblemTagRow {
  id: string;
  tag_name: string;
  tag_slug: string;
  tag_type: string | null;
  description: string | null;
  usage_count: number;
  created_at: Date;
  updated_at: Date;
}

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

export interface CreateTagData {
  tagName: string;
  tagSlug?: string;
  tagType?: string;
  description?: string;
}

export interface UpdateTagData {
  tagName?: string;
  tagSlug?: string;
  tagType?: string;
  description?: string;
}

// ============================================================================
// Company Types (from problems.companies)
// ============================================================================

export interface CompanyRow {
  id: string;
  company_name: string;
  company_slug: string;
  company_logo_url: string | null;
  company_description: string | null;
  company_type: string | null;
  website_url: string | null;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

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

export interface CreateCompanyData {
  companyName: string;
  companySlug?: string;
  companyLogoUrl?: string;
  companyDescription?: string;
  companyType?: 'FAANG' | 'Product-based' | 'Service-based' | 'Startup' | 'Other';
  websiteUrl?: string;
  isActive?: boolean;
}

export interface UpdateCompanyData {
  companyName?: string;
  companySlug?: string;
  companyLogoUrl?: string;
  companyDescription?: string;
  companyType?: 'FAANG' | 'Product-based' | 'Service-based' | 'Startup' | 'Other';
  websiteUrl?: string;
  isActive?: boolean;
}

// ============================================================================
// Problem Types
// ============================================================================

export interface ProblemRow {
  id: string;
  problem_title: string;
  problem_slug: string;
  problem_statement: string;
  difficulty_level: 'Easy' | 'Medium' | 'Hard' | 'Expert';
  category_id: string | null;
  time_limit: number;
  space_limit: number;
  sample_input: string | null;
  sample_output: string | null;
  sample_explanation: string | null;
  constraints_text: string | null;
  editorial: string | null;
  video_solution_url: string | null;
  code_visualization_url: string | null;
  acceptance_rate: number;
  total_submissions: number;
  total_acceptances: number;
  average_time_to_solve: number | null;
  is_premium: boolean;
  problem_rating: number | null;
  discussion_count: number;
  author_id: string | null;
  status: 'draft' | 'published' | 'archived' | 'needs_review';
  generated_by?: string;
  generation_run_id?: string | null;
  validation_report?: any;
  suggested_difficulty?: string | null;
  review_status?: string | null;
  reviewed_by?: string | null;
  reviewed_at?: Date | null;
  is_featured: boolean;
  created_at: Date;
  updated_at: Date;
}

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

export interface CreateProblemData {
  problemTitle: string;
  problemSlug?: string;
  problemStatement: string;
  difficultyLevel: 'Easy' | 'Medium' | 'Hard' | 'Expert';
  categoryId?: string;
  timeLimit?: number;
  spaceLimit?: number;
  sampleInput?: string;
  sampleOutput?: string;
  sampleExplanation?: string;
  constraintsText?: string;
  editorial?: string;
  videoSolutionUrl?: string;
  codeVisualizationUrl?: string;
  isPremium?: boolean;
  authorId?: string;
  status?: 'draft' | 'published' | 'archived' | 'needs_review';
  isFeatured?: boolean;
}

export interface UpdateProblemData {
  problemTitle?: string;
  problemSlug?: string;
  problemStatement?: string;
  difficultyLevel?: 'Easy' | 'Medium' | 'Hard' | 'Expert';
  categoryId?: string;
  timeLimit?: number;
  spaceLimit?: number;
  sampleInput?: string;
  sampleOutput?: string;
  sampleExplanation?: string;
  constraintsText?: string;
  editorial?: string;
  videoSolutionUrl?: string;
  codeVisualizationUrl?: string;
  isPremium?: boolean;
  status?: 'draft' | 'published' | 'archived' | 'needs_review';
  isFeatured?: boolean;
  totalSubmissions?: number;
  totalAcceptances?: number;
  acceptanceRate?: number;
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

// ============================================================================
// Test Case Types
// ============================================================================

export interface TestCaseRow {
  id: string;
  problem_id: string;
  test_case_type: 'sample' | 'hidden' | 'edge_case';
  input_data: string;
  expected_output: string;
  execution_time_limit: number | null;
  memory_limit: number | null;
  test_case_weight: number;
  display_order: number;
  created_at: Date;
  updated_at: Date;
}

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

export interface CreateTestCaseData {
  problemId: string;
  testCaseType: 'sample' | 'hidden' | 'edge_case';
  inputData: string;
  expectedOutput: string;
  executionTimeLimit?: number;
  memoryLimit?: number;
  testCaseWeight?: number;
  displayOrder?: number;
}

export interface UpdateTestCaseData {
  testCaseType?: 'sample' | 'hidden' | 'edge_case';
  inputData?: string;
  expectedOutput?: string;
  executionTimeLimit?: number;
  memoryLimit?: number;
  testCaseWeight?: number;
  displayOrder?: number;
}

// ============================================================================
// Problem Hint Types
// ============================================================================

export interface ProblemHintRow {
  id: string;
  problem_id: string;
  hint_number: number;
  hint_text: string;
  is_premium: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface ProblemHint {
  id: string;
  problemId: string;
  hintNumber: number;
  hintText: string;
  isPremium: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateHintData {
  problemId: string;
  hintNumber: number;
  hintText: string;
  isPremium?: boolean;
}

export interface UpdateHintData {
  hintNumber?: number;
  hintText?: string;
  isPremium?: boolean;
}

// ============================================================================
// Related Problem Types
// ============================================================================

export interface RelatedProblemRow {
  id: string;
  problem_id: string;
  related_problem_id: string;
  relation_type: string | null;
  similarity_score: number | null;
  created_at: Date;
}

export interface RelatedProblem {
  id: string;
  problemId: string;
  relatedProblemId: string;
  relationType?: 'similar_difficulty' | 'same_topic' | 'follow_up' | 'prerequisite';
  similarityScore?: number;
  createdAt: Date;
}

// ============================================================================
// Company Problem Mapping Types
// ============================================================================

export interface CompanyProblemMappingRow {
  id: string;
  company_id: string;
  problem_id: string;
  frequency_rank: number | null;
  is_recent: boolean;
  created_at: Date;
}

export interface CompanyProblemMapping {
  id: string;
  companyId: string;
  problemId: string;
  frequencyRank?: number;
  isRecent: boolean;
  createdAt: Date;
}

