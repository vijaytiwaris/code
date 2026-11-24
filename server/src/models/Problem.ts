/**
 * Problem Model Layer
 * 
 * Transformation functions for problems schema tables:
 * - problem_categories
 * - problem_tags
 * - companies
 * - problems
 * - test_cases
 * - problem_hints
 * - related_problems
 * 
 * Converts: Database Row (snake_case) ↔ Application Type (camelCase)
 */

import {
  ProblemCategoryRow,
  ProblemCategory,
  ProblemTagRow,
  ProblemTag,
  CompanyRow,
  Company,
  ProblemRow,
  Problem,
  TestCaseRow,
  TestCase,
  ProblemHintRow,
  ProblemHint,
  RelatedProblemRow,
  RelatedProblem,
  CreateCategoryData,
  UpdateCategoryData,
  CreateTagData,
  UpdateTagData,
  CreateCompanyData,
  UpdateCompanyData,
  CreateProblemData,
  UpdateProblemData,
  CreateTestCaseData,
  UpdateTestCaseData,
} from '@/types/problems';

// ============================================================================
// Problem Category Mappers
// ============================================================================

export const mapCategoryRowToCategory = (row: ProblemCategoryRow): ProblemCategory => {
  return {
    id: row.id,
    categoryName: row.category_name,
    categorySlug: row.category_slug,
    description: row.description || undefined,
    iconUrl: row.icon_url || undefined,
    displayOrder: row.display_order,
    isActive: row.is_active,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
};

export const mapCategoryToRow = (category: ProblemCategory): ProblemCategoryRow => {
  return {
    id: category.id,
    category_name: category.categoryName,
    category_slug: category.categorySlug,
    description: category.description || null,
    icon_url: category.iconUrl || null,
    display_order: category.displayOrder,
    is_active: category.isActive,
    created_at: category.createdAt,
    updated_at: category.updatedAt,
  };
};

// ============================================================================
// Problem Tag Mappers
// ============================================================================

export const mapTagRowToTag = (row: ProblemTagRow): ProblemTag => {
  return {
    id: row.id,
    tagName: row.tag_name,
    tagSlug: row.tag_slug,
    tagType: row.tag_type || undefined,
    description: row.description || undefined,
    usageCount: row.usage_count,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
};

export const mapTagToRow = (tag: ProblemTag): ProblemTagRow => {
  return {
    id: tag.id,
    tag_name: tag.tagName,
    tag_slug: tag.tagSlug,
    tag_type: tag.tagType || null,
    description: tag.description || null,
    usage_count: tag.usageCount,
    created_at: tag.createdAt,
    updated_at: tag.updatedAt,
  };
};

// ============================================================================
// Company Mappers
// ============================================================================

export const mapCompanyRowToCompany = (row: CompanyRow): Company => {
  return {
    id: row.id,
    companyName: row.company_name,
    companySlug: row.company_slug,
    companyLogoUrl: row.company_logo_url || undefined,
    companyDescription: row.company_description || undefined,
    companyType: (row.company_type as Company['companyType']) || undefined,
    websiteUrl: row.website_url || undefined,
    isActive: row.is_active,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
};

export const mapCompanyToRow = (company: Company): CompanyRow => {
  return {
    id: company.id,
    company_name: company.companyName,
    company_slug: company.companySlug,
    company_logo_url: company.companyLogoUrl || null,
    company_description: company.companyDescription || null,
    company_type: company.companyType || null,
    website_url: company.websiteUrl || null,
    is_active: company.isActive,
    created_at: company.createdAt,
    updated_at: company.updatedAt,
  };
};

// ============================================================================
// Problem Mappers
// ============================================================================

export const mapProblemRowToProblem = (row: ProblemRow): Problem => {
  return {
    id: row.id,
    problemTitle: row.problem_title,
    problemSlug: row.problem_slug,
    problemStatement: row.problem_statement,
    difficultyLevel: row.difficulty_level,
    categoryId: row.category_id || undefined,
    timeLimit: row.time_limit,
    spaceLimit: row.space_limit,
    sampleInput: row.sample_input || undefined,
    sampleOutput: row.sample_output || undefined,
    sampleExplanation: row.sample_explanation || undefined,
    constraintsText: row.constraints_text || undefined,
    editorial: row.editorial || undefined,
    videoSolutionUrl: row.video_solution_url || undefined,
    codeVisualizationUrl: row.code_visualization_url || undefined,
    acceptanceRate: Number(row.acceptance_rate),
    totalSubmissions: row.total_submissions,
    totalAcceptances: row.total_acceptances,
    averageTimeToSolve: row.average_time_to_solve || undefined,
    isPremium: row.is_premium,
    problemRating: row.problem_rating ? Number(row.problem_rating) : undefined,
    discussionCount: row.discussion_count,
    authorId: row.author_id || undefined,
    status: row.status,
    generatedBy: row.generated_by || undefined,
    generationRunId: row.generation_run_id || undefined,
    validationReport: row.validation_report || undefined,
    suggestedDifficulty: row.suggested_difficulty || undefined,
    reviewStatus: row.review_status || undefined,
    reviewedBy: row.reviewed_by || undefined,
    reviewedAt: row.reviewed_at || undefined,
    isFeatured: row.is_featured,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
};

export const mapProblemToRow = (problem: Problem): ProblemRow => {
  return {
    id: problem.id,
    problem_title: problem.problemTitle,
    problem_slug: problem.problemSlug,
    problem_statement: problem.problemStatement,
    difficulty_level: problem.difficultyLevel,
    category_id: problem.categoryId || null,
    time_limit: problem.timeLimit,
    space_limit: problem.spaceLimit,
    sample_input: problem.sampleInput || null,
    sample_output: problem.sampleOutput || null,
    sample_explanation: problem.sampleExplanation || null,
    constraints_text: problem.constraintsText || null,
    editorial: problem.editorial || null,
    video_solution_url: problem.videoSolutionUrl || null,
    code_visualization_url: problem.codeVisualizationUrl || null,
    acceptance_rate: problem.acceptanceRate,
    total_submissions: problem.totalSubmissions,
    total_acceptances: problem.totalAcceptances,
    average_time_to_solve: problem.averageTimeToSolve || null,
    is_premium: problem.isPremium,
    problem_rating: problem.problemRating || null,
    discussion_count: problem.discussionCount,
    author_id: problem.authorId || null,
    status: problem.status,
    generated_by: problem.generatedBy,
    generation_run_id: problem.generationRunId || null,
    validation_report: problem.validationReport,
    suggested_difficulty: problem.suggestedDifficulty || null,
    review_status: problem.reviewStatus || null,
    reviewed_by: problem.reviewedBy || null,
    reviewed_at: problem.reviewedAt || null,
    is_featured: problem.isFeatured,
    created_at: problem.createdAt,
    updated_at: problem.updatedAt,
  };
};

// ============================================================================
// Test Case Mappers
// ============================================================================

export const mapTestCaseRowToTestCase = (row: TestCaseRow): TestCase => {
  return {
    id: row.id,
    problemId: row.problem_id,
    testCaseType: row.test_case_type,
    inputData: row.input_data,
    expectedOutput: row.expected_output,
    executionTimeLimit: row.execution_time_limit || undefined,
    memoryLimit: row.memory_limit || undefined,
    testCaseWeight: row.test_case_weight,
    displayOrder: row.display_order,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
};

export const mapTestCaseToRow = (testCase: TestCase): TestCaseRow => {
  return {
    id: testCase.id,
    problem_id: testCase.problemId,
    test_case_type: testCase.testCaseType,
    input_data: testCase.inputData,
    expected_output: testCase.expectedOutput,
    execution_time_limit: testCase.executionTimeLimit || null,
    memory_limit: testCase.memoryLimit || null,
    test_case_weight: testCase.testCaseWeight,
    display_order: testCase.displayOrder,
    created_at: testCase.createdAt,
    updated_at: testCase.updatedAt,
  };
};

// ============================================================================
// Problem Hint Mappers
// ============================================================================

export const mapHintRowToHint = (row: ProblemHintRow): ProblemHint => {
  return {
    id: row.id,
    problemId: row.problem_id,
    hintNumber: row.hint_number,
    hintText: row.hint_text,
    isPremium: row.is_premium,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
};

export const mapHintToRow = (hint: ProblemHint): ProblemHintRow => {
  return {
    id: hint.id,
    problem_id: hint.problemId,
    hint_number: hint.hintNumber,
    hint_text: hint.hintText,
    is_premium: hint.isPremium,
    created_at: hint.createdAt,
    updated_at: hint.updatedAt,
  };
};

// ============================================================================
// Related Problem Mappers
// ============================================================================

export const mapRelatedProblemRowToRelatedProblem = (row: RelatedProblemRow): RelatedProblem => {
  return {
    id: row.id,
    problemId: row.problem_id,
    relatedProblemId: row.related_problem_id,
    relationType: (row.relation_type as RelatedProblem['relationType']) || undefined,
    similarityScore: row.similarity_score ? Number(row.similarity_score) : undefined,
    createdAt: row.created_at,
  };
};

// ============================================================================
// Helper Functions for Slug Generation
// ============================================================================

export const generateSlug = (text: string): string => {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '') // Remove special characters
    .replace(/[\s_-]+/g, '-') // Replace spaces and underscores with hyphens
    .replace(/^-+|-+$/g, ''); // Remove leading/trailing hyphens
};



