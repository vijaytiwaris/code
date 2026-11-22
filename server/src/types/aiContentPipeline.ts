/**
 * AI Content Pipeline Types
 * Companion spec: docs/ai-content-pipeline.md
 */

export type GenerationStatus = 'queued' | 'generating' | 'validating' | 'completed' | 'failed';
export type ProblemContentStatus = 'draft' | 'published' | 'archived' | 'needs_review';
export type ReviewActionType = 'approve' | 'reject' | 'edit' | 'regenerate';
export type DifficultyLevel = 'Easy' | 'Medium' | 'Hard' | 'Expert';
export type GenerationTemplate = 'classic' | 'real-world' | 'bug-hunt';

export interface ContentGenerationJob {
  categoryId?: string;
  categoryName?: string;
  categorySlug?: string;
  difficultyLevel: DifficultyLevel;
  template?: GenerationTemplate;
  languageSet?: string[];
}

export interface GeneratedProblemPayload {
  title: string;
  statement_markdown: string;
  constraints_text: string;
  sample_input: string;
  sample_output: string;
  sample_explanation: string;
  tags: string[];
  difficulty_level: DifficultyLevel;
  reference_solutions: {
    brute_force: {
      python?: string;
      javascript?: string;
    };
    optimal: {
      python?: string;
      javascript?: string;
    };
  };
  test_inputs: string[];
  editorial_markdown: string;
  hints: [string, string, string, string]; // 4-level hint ladder
}

export interface ValidationCheckResult {
  check: string;
  passed: boolean;
  details?: string;
  expected?: string;
  actual?: string;
  durationMs?: number;
}

export interface ValidationReport {
  passed: boolean;
  timestamp: string;
  checks: ValidationCheckResult[];
  failing_checks: string[];
  runtime_ms: number;
}

export interface QualityReport {
  passed: boolean;
  duplicate_score: number;
  duplicate_candidate?: string;
  similarity_warning: boolean;
  critic_passed: boolean;
  critic_feedback: string;
  suggested_difficulty: DifficultyLevel;
}

export interface ContentGenerationRun {
  id: string;
  categoryId?: string;
  categoryName?: string;
  difficultyLevel: DifficultyLevel;
  template: GenerationTemplate;
  status: GenerationStatus;
  provider: string;
  model: string;
  inputTokens: number;
  outputTokens: number;
  estimatedCostUsd: number;
  errorMessage?: string;
  createdAt: Date;
  completedAt?: Date;
}

export interface InventoryCategoryCount {
  categoryId: string;
  categoryName: string;
  categorySlug: string;
  easy: number;
  medium: number;
  hard: number;
  total: number;
  deficits: {
    easy: number;
    medium: number;
    hard: number;
  };
}

export interface ContentHealthReport {
  status: 'healthy' | 'warning' | 'critical';
  inventorySummary: InventoryCategoryCount[];
  totalPublished: number;
  totalNeedsReview: number;
  dailyGeneratedCount: number;
  dailyCap: number;
  estimatedMonthlyCostUsd: number;
  monthlyBudgetCapUsd: number;
  budgetUtilizationPct: number;
  alerts: string[];
  checkedAt: string;
}
