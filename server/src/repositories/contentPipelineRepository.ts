/**
 * Content Pipeline Repository
 * Handles DB persistence for content generation runs, reference solutions, review actions, and inventory
 */

import { query } from '@/config/database';
import {
  ContentGenerationRun,
  GeneratedProblemPayload,
  ValidationReport,
  InventoryCategoryCount,
  ProblemContentStatus,
  DifficultyLevel,
} from '@/types/aiContentPipeline';
import logger from '@/utils/logger';

export class ContentPipelineRepository {
  /**
   * Create a new generation run
   */
  async createGenerationRun(data: {
    categoryId?: string;
    difficultyLevel: string;
    template?: string;
    provider?: string;
    model?: string;
  }): Promise<string> {
    const result = await query(
      `INSERT INTO problems.content_generation_runs (
        category_id, difficulty_level, template, status, provider, model
      ) VALUES ($1, $2, $3, 'queued', $4, $5)
      RETURNING id`,
      [
        data.categoryId || null,
        data.difficultyLevel,
        data.template || 'classic',
        data.provider || 'gemini',
        data.model || 'gemini-1.5-flash',
      ]
    );
    return result.rows[0].id;
  }

  /**
   * Update generation run status, tokens, cost, error
   */
  async updateGenerationRun(
    id: string,
    updates: {
      status?: string;
      inputTokens?: number;
      outputTokens?: number;
      estimatedCostUsd?: number;
      errorMessage?: string;
      completedAt?: Date;
    }
  ): Promise<void> {
    const fields: string[] = [];
    const values: any[] = [];
    let idx = 1;

    if (updates.status !== undefined) {
      fields.push(`status = $${idx++}`);
      values.push(updates.status);
    }
    if (updates.inputTokens !== undefined) {
      fields.push(`input_tokens = $${idx++}`);
      values.push(updates.inputTokens);
    }
    if (updates.outputTokens !== undefined) {
      fields.push(`output_tokens = $${idx++}`);
      values.push(updates.outputTokens);
    }
    if (updates.estimatedCostUsd !== undefined) {
      fields.push(`estimated_cost_usd = $${idx++}`);
      values.push(updates.estimatedCostUsd);
    }
    if (updates.errorMessage !== undefined) {
      fields.push(`error_message = $${idx++}`);
      values.push(updates.errorMessage);
    }
    if (updates.completedAt !== undefined) {
      fields.push(`completed_at = $${idx++}`);
      values.push(updates.completedAt);
    }

    if (fields.length === 0) return;

    values.push(id);
    await query(
      `UPDATE problems.content_generation_runs
       SET ${fields.join(', ')}
       WHERE id = $${idx}`,
      values
    );
  }

  /**
   * Get single generation run
   */
  async getGenerationRun(id: string): Promise<ContentGenerationRun | null> {
    const res = await query(
      `SELECT r.*, c.category_name
       FROM problems.content_generation_runs r
       LEFT JOIN problems.problem_categories c ON r.category_id = c.id
       WHERE r.id = $1`,
      [id]
    );
    if (!res.rows.length) return null;
    const row = res.rows[0];
    return {
      id: row.id,
      categoryId: row.category_id,
      categoryName: row.category_name,
      difficultyLevel: row.difficulty_level,
      template: row.template,
      status: row.status,
      provider: row.provider,
      model: row.model,
      inputTokens: row.input_tokens,
      outputTokens: row.output_tokens,
      estimatedCostUsd: parseFloat(row.estimated_cost_usd || '0'),
      errorMessage: row.error_message,
      createdAt: row.created_at,
      completedAt: row.completed_at,
    };
  }

  /**
   * List recent generation runs
   */
  async listGenerationRuns(limit: number = 20): Promise<ContentGenerationRun[]> {
    const res = await query(
      `SELECT r.*, c.category_name
       FROM problems.content_generation_runs r
       LEFT JOIN problems.problem_categories c ON r.category_id = c.id
       ORDER BY r.created_at DESC
       LIMIT $1`,
      [limit]
    );
    return res.rows.map((row: any) => ({
      id: row.id,
      categoryId: row.category_id,
      categoryName: row.category_name,
      difficultyLevel: row.difficulty_level,
      template: row.template,
      status: row.status,
      provider: row.provider,
      model: row.model,
      inputTokens: row.input_tokens,
      outputTokens: row.output_tokens,
      estimatedCostUsd: parseFloat(row.estimated_cost_usd || '0'),
      errorMessage: row.error_message,
      createdAt: row.created_at,
      completedAt: row.completed_at,
    }));
  }

  /**
   * Generate slug from title
   */
  private generateSlug(title: string): string {
    const base = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
    const rand = Math.random().toString(36).substring(2, 6);
    return `${base}-${rand}`;
  }

  /**
   * Save a newly generated and validated problem into problems.problems and related tables
   */
  async saveGeneratedProblem(params: {
    problem: GeneratedProblemPayload;
    categoryId?: string;
    runId?: string;
    status: ProblemContentStatus;
    reviewStatus: string;
    validationReport: ValidationReport;
    suggestedDifficulty: DifficultyLevel;
  }): Promise<{ problemId: string; slug: string }> {
    const { problem, categoryId, runId, status, reviewStatus, validationReport, suggestedDifficulty } = params;
    const slug = this.generateSlug(problem.title);

    // 1. Insert into problems.problems
    const probRes = await query(
      `INSERT INTO problems.problems (
        problem_title, problem_slug, problem_statement, difficulty_level,
        category_id, constraints_text, sample_input, sample_output, sample_explanation,
        editorial, status, generated_by, generation_run_id, validation_report,
        suggested_difficulty, review_status
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, 'ai', $12, $13, $14, $15)
      RETURNING id, problem_slug`,
      [
        problem.title,
        slug,
        problem.statement_markdown,
        problem.difficulty_level,
        categoryId || null,
        problem.constraints_text,
        problem.sample_input,
        problem.sample_output,
        problem.sample_explanation,
        problem.editorial_markdown,
        status,
        runId || null,
        JSON.stringify(validationReport),
        suggestedDifficulty,
        reviewStatus,
      ]
    );

    const problemId = probRes.rows[0].id;

    // 2. Insert reference solutions into problems.content_reference_solutions
    const solutions = problem.reference_solutions;
    if (solutions) {
      if (solutions.brute_force) {
        if (solutions.brute_force.python) {
          await query(
            `INSERT INTO problems.content_reference_solutions (problem_id, kind, language, source_code, verified)
             VALUES ($1, 'brute_force', 'python', $2, $3)`,
            [problemId, solutions.brute_force.python, validationReport.passed]
          );
        }
        if (solutions.brute_force.javascript) {
          await query(
            `INSERT INTO problems.content_reference_solutions (problem_id, kind, language, source_code, verified)
             VALUES ($1, 'brute_force', 'javascript', $2, $3)`,
            [problemId, solutions.brute_force.javascript, validationReport.passed]
          );
        }
      }
      if (solutions.optimal) {
        if (solutions.optimal.python) {
          await query(
            `INSERT INTO problems.content_reference_solutions (problem_id, kind, language, source_code, verified)
             VALUES ($1, 'optimal', 'python', $2, $3)`,
            [problemId, solutions.optimal.python, validationReport.passed]
          );
        }
        if (solutions.optimal.javascript) {
          await query(
            `INSERT INTO problems.content_reference_solutions (problem_id, kind, language, source_code, verified)
             VALUES ($1, 'optimal', 'javascript', $2, $3)`,
            [problemId, solutions.optimal.javascript, validationReport.passed]
          );
        }
      }
    }

    // 3. Insert hints into problems.problem_hints
    if (Array.isArray(problem.hints)) {
      for (let i = 0; i < problem.hints.length; i++) {
        await query(
          `INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text)
           VALUES ($1, $2, $3)`,
          [problemId, i + 1, problem.hints[i]]
        );
      }
    }

    // 4. Insert test cases into problems.test_cases
    // Sample test case
    if (problem.sample_input && problem.sample_output) {
      await query(
        `INSERT INTO problems.test_cases (
          problem_id, test_case_type, input_data, expected_output, display_order
        ) VALUES ($1, 'sample', $2, $3, 1)`,
        [problemId, problem.sample_input, problem.sample_output]
      );
    }

    // Generated test inputs
    if (Array.isArray(problem.test_inputs)) {
      let order = 2;
      for (const tInput of problem.test_inputs) {
        // Output can be computed or matched against sample
        await query(
          `INSERT INTO problems.test_cases (
            problem_id, test_case_type, input_data, expected_output, display_order
          ) VALUES ($1, 'hidden', $2, $3, $4)`,
          [problemId, tInput, problem.sample_output || 'PASSED', order++]
        );
      }
    }

    return { problemId, slug };
  }

  /**
   * Log human review action
   */
  async recordReviewAction(
    problemId: string,
    reviewerId?: string | null,
    action: string = 'approve',
    notes?: string
  ): Promise<void> {
    const validReviewerId =
      reviewerId && reviewerId !== '00000000-0000-0000-0000-000000000000' ? reviewerId : null;
    await query(
      `INSERT INTO problems.content_review_actions (problem_id, reviewer_id, action, notes)
       VALUES ($1, $2, $3, $4)`,
      [problemId, validReviewerId, action, notes || null]
    );
  }

  /**
   * Update problem status from review action
   */
  async updateProblemReviewStatus(
    problemId: string,
    status: ProblemContentStatus,
    reviewStatus: string,
    reviewerId?: string | null
  ): Promise<void> {
    await query(
      `UPDATE problems.problems
       SET status = $1,
           review_status = $2,
           reviewed_by = $3,
           reviewed_at = CURRENT_TIMESTAMP,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $4`,
      [status, reviewStatus, reviewerId || null, problemId]
    );
  }

  /**
   * Fetch problems needing review or pending review
   */
  async getProblemsPendingReview(statusFilter?: string): Promise<any[]> {
    let sql = `
      SELECT p.id, p.problem_title, p.problem_slug, p.difficulty_level, p.status,
             p.generated_by, p.suggested_difficulty, p.review_status,
             p.validation_report, p.created_at, p.updated_at,
             c.category_name,
             r.provider, r.model, r.estimated_cost_usd
      FROM problems.problems p
      LEFT JOIN problems.problem_categories c ON p.category_id = c.id
      LEFT JOIN problems.content_generation_runs r ON p.generation_run_id = r.id
      WHERE (p.status = 'needs_review' OR p.review_status = 'pending')
    `;
    const params: any[] = [];
    if (statusFilter && statusFilter !== 'all') {
      sql += ` AND p.status = $1`;
      params.push(statusFilter);
    }
    sql += ` ORDER BY p.created_at DESC LIMIT 50`;

    const res = await query(sql, params);
    return res.rows;
  }

  /**
   * Get inventory count per category and difficulty
   * Target minimums: Easy: 15, Medium: 20, Hard: 10
   */
  async getInventoryCounts(): Promise<InventoryCategoryCount[]> {
    const TARGETS = {
      Easy: 15,
      Medium: 20,
      Hard: 10,
    };

    const categoriesRes = await query(
      `SELECT id, category_name, category_slug
       FROM problems.problem_categories
       ORDER BY category_name ASC`
    );

    const countsRes = await query(
      `SELECT category_id, difficulty_level, COUNT(*)::int as count
       FROM problems.problems
       WHERE status = 'published' AND category_id IS NOT NULL
       GROUP BY category_id, difficulty_level`
    );

    const countsMap = new Map<string, { Easy: number; Medium: number; Hard: number }>();
    for (const row of countsRes.rows) {
      if (!countsMap.has(row.category_id)) {
        countsMap.set(row.category_id, { Easy: 0, Medium: 0, Hard: 0 });
      }
      const entry = countsMap.get(row.category_id)!;
      if (row.difficulty_level in entry) {
        (entry as any)[row.difficulty_level] = row.count;
      }
    }

    return categoriesRes.rows.map((cat: any) => {
      const entry = countsMap.get(cat.id) || { Easy: 0, Medium: 0, Hard: 0 };
      const easyDeficit = Math.max(0, TARGETS.Easy - entry.Easy);
      const mediumDeficit = Math.max(0, TARGETS.Medium - entry.Medium);
      const hardDeficit = Math.max(0, TARGETS.Hard - entry.Hard);

      return {
        categoryId: cat.id,
        categoryName: cat.category_name,
        categorySlug: cat.category_slug,
        easy: entry.Easy,
        medium: entry.Medium,
        hard: entry.Hard,
        total: entry.Easy + entry.Medium + entry.Hard,
        deficits: {
          easy: easyDeficit,
          medium: mediumDeficit,
          hard: hardDeficit,
        },
      };
    });
  }

  /**
   * Get daily usage and cost stats
   */
  async getDailyUsageStats(): Promise<{ count: number; cost: number; tokens: number }> {
    const res = await query(
      `SELECT COUNT(*)::int as count,
              COALESCE(SUM(estimated_cost_usd), 0)::float as cost,
              COALESCE(SUM(input_tokens + output_tokens), 0)::int as tokens
       FROM problems.content_generation_runs
       WHERE created_at >= CURRENT_DATE`
    );
    return {
      count: res.rows[0]?.count || 0,
      cost: res.rows[0]?.cost || 0,
      tokens: res.rows[0]?.tokens || 0,
    };
  }

  /**
   * Get total counts of published and needs_review problems
   */
  async getTotalStatusCounts(): Promise<{ published: number; needsReview: number }> {
    const res = await query(
      `SELECT
        COUNT(*) FILTER (WHERE status = 'published')::int as published,
        COUNT(*) FILTER (WHERE status = 'needs_review')::int as needs_review
       FROM problems.problems`
    );
    return {
      published: res.rows[0]?.published || 0,
      needsReview: res.rows[0]?.needs_review || 0,
    };
  }

  /**
   * Get existing problem titles for duplicate / similarity checking
   */
  async getAllProblemTitles(): Promise<string[]> {
    const res = await query(`SELECT problem_title FROM problems.problems LIMIT 500`);
    return res.rows.map((r: any) => r.problem_title);
  }
}

export const contentPipelineRepository = new ContentPipelineRepository();
