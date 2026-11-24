/**
 * Unit & Acceptance Criteria Tests for AI-Era Feature Spec (F1–F9) & Content Pipeline
 */

import { aiCodeReviewService } from '@/services/aiCodeReviewService';
import { bugHuntService } from '@/services/bugHuntService';
import { contentPipelineService } from '@/services/contentPipelineService';
import { problemRepository } from '@/repositories/problemRepository';
import { submissionRepository } from '@/repositories/submissionRepository';
import { learningRepository } from '@/repositories/learningRepository';
import { bugHuntRepository } from '@/repositories/bugHuntRepository';
import { codeReviewRepository } from '@/repositories/codeReviewRepository';
import { contentPipelineRepository } from '@/repositories/contentPipelineRepository';
import { codeExecutionService } from '@/services/codeExecutionService';
import { pool } from '@/config/database';

jest.mock('@/repositories/problemRepository');
jest.mock('@/repositories/submissionRepository');
jest.mock('@/repositories/learningRepository');
jest.mock('@/repositories/bugHuntRepository');
jest.mock('@/repositories/codeReviewRepository');
jest.mock('@/repositories/contentPipelineRepository');
jest.mock('@/services/codeExecutionService');

describe('AI-Era Features (F1–F9) & Content Pipeline Acceptance Criteria', () => {
  const mockProblem = {
    id: 'prob-123',
    problemTitle: 'Token Bucket Rate Limiter',
    problemSlug: 'token-bucket-rate-limiter',
    problemStatement: 'Implement a token bucket rate limiter.',
    difficultyLevel: 'Medium' as const,
    timeLimit: 1000,
    spaceLimit: 128,
    acceptanceRate: 50,
    totalSubmissions: 10,
    totalAcceptances: 5,
    isPremium: false,
    discussionCount: 0,
    status: 'published' as const,
    isFeatured: false,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
    (problemRepository.getById as jest.Mock).mockResolvedValue(mockProblem);
  });

  afterAll(async () => {
    await pool.end().catch(() => {});
  });

  // -------------------------------------------------------------------------
  // F1: Socratic Hint Ladder
  // -------------------------------------------------------------------------
  describe('F1. Socratic Hint Ladder', () => {
    it('returns graduated levels 1..4 without leaking working syntax in Level 3', async () => {
      (learningRepository.logHintRequest as jest.Mock).mockResolvedValue(undefined);

      const hints = await aiCodeReviewService.generateHints('prob-123', '', 1, 'user-1', 3);

      expect(hints).toHaveLength(3);
      expect(hints.map((h) => h.level)).toEqual([1, 2, 3]);

      const level3 = hints[2].hint;
      expect(level3).toContain('Pseudocode Blueprint');
      // Acceptance criteria: Level 3 contains no language-specific syntax
      expect(level3).not.toMatch(/\bfunction\b|\bdef\b|=>|\{.*\}/);
      // Never contains a full solution
      hints.forEach((h) => {
        expect(h.hint).not.toMatch(/module\.exports|class Solution|console\.log/);
      });
      expect(learningRepository.logHintRequest).toHaveBeenCalledWith(
        expect.objectContaining({ userId: 'user-1', problemId: 'prob-123', level: 3 })
      );
    });
  });

  // -------------------------------------------------------------------------
  // F2: Explain Mode
  // -------------------------------------------------------------------------
  describe('F2. Explain Mode (Explain Before Code)', () => {
    it('passes detailed approach with DS + complexity + edge cases and persists attempt', async () => {
      (learningRepository.saveExplainAttempt as jest.Mock).mockResolvedValue({ id: 'exp-1' });

      const result = await aiCodeReviewService.explainApproach({
        problemId: 'prob-123',
        userId: 'user-1',
        dataStructure: 'Hash Map',
        estimatedTime: 'O(N)',
        estimatedSpace: 'O(N)',
        approachText:
          'We maintain a hash map from user IDs to last refill timestamps so lookups are O(1), handling empty inputs and clock overflow edge cases safely.',
      });

      expect(result.passed).toBe(true);
      expect(result.scores.overall).toBeGreaterThanOrEqual(3.5);
      expect(result.followUpQuestions.length).toBeGreaterThanOrEqual(2);
      expect(learningRepository.saveExplainAttempt).toHaveBeenCalledTimes(1);
    });
  });

  // -------------------------------------------------------------------------
  // F3: Post-Accept AI Code Review
  // -------------------------------------------------------------------------
  describe('F3. Post-Accept AI Code Review', () => {
    it('rejects review with 403 Forbidden when submission is not Accepted', async () => {
      (submissionRepository.getById as jest.Mock).mockResolvedValue({
        id: 'sub-bad',
        submissionStatus: 'wrong_answer',
      });

      await expect(
        aiCodeReviewService.reviewCode('const x = 1;', 'JavaScript', 'prob-123', 'sub-bad', 'user-1')
      ).rejects.toMatchObject({ statusCode: 403 });
    });

    it('rejects review when user has no accepted submission and submissionId is omitted', async () => {
      (submissionRepository.getByUserAndProblem as jest.Mock).mockResolvedValue([
        { id: 'sub-1', submissionStatus: 'time_limit_exceeded' },
      ]);

      await expect(
        aiCodeReviewService.reviewCode('const x = 1;', 'JavaScript', 'prob-123', undefined, 'user-1')
      ).rejects.toMatchObject({ statusCode: 403 });
    });

    it('returns question-formatted improvements (max 3) when submission is Accepted', async () => {
      (submissionRepository.getById as jest.Mock).mockResolvedValue({
        id: 'sub-ok',
        submissionStatus: 'accepted',
      });
      (codeReviewRepository.create as jest.Mock).mockImplementation(async (data) => ({
        id: 'rev-1',
        reviewGeneratedAt: new Date(),
        createdAt: new Date(),
        ...data,
      }));

      const review = await aiCodeReviewService.reviewCode(
        'function solve(arr) { return arr[0]; }',
        'JavaScript',
        'prob-123',
        'sub-ok',
        'user-1'
      );

      expect(review.suggestions.length).toBeGreaterThan(0);
      expect(review.suggestions.length).toBeLessThanOrEqual(3);
      review.suggestions.forEach((s: any) => {
        expect(s.suggestion.trim().endsWith('?')).toBe(true);
      });
    });
  });

  // -------------------------------------------------------------------------
  // F4: Bug Hunt Mode
  // -------------------------------------------------------------------------
  describe('F4. Bug Hunt Mode', () => {
    const sampleChallenge = {
      id: 'bh-1',
      title: 'Binary Search Off-By-One Bug',
      description: 'Fails on boundary',
      buggy_code: 'function binarySearch(arr, target) { while (left < right) {} }',
      language: 'JavaScript',
      bug_category: 'off-by-one',
      reference_failing_input: 'arr = [5], target = 5',
      sample_tests: [],
      hidden_tests: [{ input: 'secret', expected: '0' }],
      reference_solution: 'function binarySearch(arr, target) { /* secret */ }',
      difficulty: 'Easy',
      created_at: new Date(),
    };

    it('strips reference_solution and hidden_tests from student challenge view', async () => {
      (bugHuntRepository.getChallengeById as jest.Mock).mockResolvedValue(sampleChallenge);

      const safe = await bugHuntService.getChallengeById('bh-1');
      expect((safe as any).reference_solution).toBeUndefined();
      expect((safe as any).hidden_tests).toBeUndefined();
      expect(safe.title).toBe('Binary Search Off-By-One Bug');
    });

    it('awards 100/100 via real JS VM sandbox execution on valid fix + category + adversarial input', async () => {
      (bugHuntRepository.getChallengeById as jest.Mock).mockResolvedValue(sampleChallenge);
      (bugHuntRepository.recordAttempt as jest.Mock).mockResolvedValue({ id: 'att-1' });

      const fixedCode = `
        function binarySearch(arr, target) {
          let left = 0, right = arr.length - 1;
          while (left <= right) {
            let mid = Math.floor((left + right) / 2);
            if (arr[mid] === target) return mid;
            if (arr[mid] < target) left = mid + 1;
            else right = mid - 1;
          }
          return -1;
        }
      `;

      const res = await bugHuntService.submitAttempt({
        challengeId: 'bh-1',
        adversarialInput: 'arr = [5], target = 5',
        fixedCode,
        selectedCategory: 'off-by-one',
        explanation: 'Loop used < instead of <= causing single-element search to miss.',
        userId: 'user-1',
      });

      expect(res.bugFoundScore).toBe(40);
      expect(res.fixScore).toBe(40);
      expect(res.categoryScore).toBe(20);
      expect(res.score).toBe(100);
      expect(res.isSuccessful).toBe(true);
    });

    it('awards 0 fixScore when submitted fixedCode has a JavaScript syntax error', async () => {
      (bugHuntRepository.getChallengeById as jest.Mock).mockResolvedValue(sampleChallenge);
      (bugHuntRepository.recordAttempt as jest.Mock).mockResolvedValue({ id: 'att-2' });

      const brokenSyntax = `function binarySearch(arr { while (left <= right) `;
      const res = await bugHuntService.submitAttempt({
        challengeId: 'bh-1',
        adversarialInput: 'arr = [5], target = 5',
        fixedCode: brokenSyntax,
        selectedCategory: 'off-by-one',
        explanation: 'Broken syntax test',
        userId: 'user-1',
      });

      expect(res.fixScore).toBe(0);
    });
  });

  // -------------------------------------------------------------------------
  // F5 & F6 & F7: Adversarial Tests, Empirical Complexity, Interview Simulation
  // -------------------------------------------------------------------------
  describe('F5, F6, F7 Verification', () => {
    it('F5 rejects empty adversarial input with 400 and validates non-empty inputs', async () => {
      await expect(
        aiCodeReviewService.submitAdversarialTest({ problemId: 'prob-123', testInput: '   ' })
      ).rejects.toMatchObject({ statusCode: 400 });
    });

    it('F6 measures O(N log N) and O(N²) accurately across JS and Python and detects mismatch', async () => {
      const sortRes = await aiCodeReviewService.measureComplexity({
        code: 'nums.sort((a, b) => a - b);',
        language: 'JavaScript',
        statedClass: 'O(N log N)',
      });
      expect(sortRes.measuredClass).toBe('O(N log N)');
      expect(sortRes.verdict).toBe('matches');

      const pythonQuad = await aiCodeReviewService.measureComplexity({
        code: 'for i in range(n):\n    for j in range(n):\n        total += 1',
        language: 'Python',
        statedClass: 'O(N)',
      });
      expect(pythonQuad.measuredClass).toBe('O(N²)');
      expect(pythonQuad.verdict).toBe('worst-case-risk');
    });

    it('F7 Interview Simulation enforces strict mode without hints', async () => {
      const sim = await aiCodeReviewService.simulateInterview({
        problemId: 'prob-123',
        style: 'strict',
        approach: 'Bucket refill on demand',
        code: 'class Bucket {}',
      });
      expect(sim.style).toBe('strict');
      expect(sim.interviewerFeedback).toContain('No assistance provided');
      expect(sim.followUps.length).toBeGreaterThanOrEqual(2);
    });
  });

  // -------------------------------------------------------------------------
  // Content Pipeline Stages 1 & 4
  // -------------------------------------------------------------------------
  describe('AI Content Pipeline (Planner & Quality Checks)', () => {
    it('Planner pauses when daily generation cap is reached', async () => {
      (contentPipelineRepository.getDailyUsageStats as jest.Mock).mockResolvedValue({
        count: 20,
        cost: 1.5,
        tokens: 50000,
      });

      const jobs = await contentPipelineService.planGenerationJobs();
      expect(jobs).toEqual([]);
    });

    it('Quality Check flags known classic titles like "Two Sum" as unoriginal', async () => {
      (contentPipelineRepository.getAllProblemTitles as jest.Mock).mockResolvedValue([
        'Token Bucket Rate Limiter',
      ]);

      const quality = await contentPipelineService.checkQuality({
        title: 'Two Sum',
        statement_markdown: 'Find two numbers.',
        constraints_text: '1 <= N <= 10^5',
        sample_input: '2 7\n9',
        sample_output: '0 1',
        sample_explanation: '2 + 7 = 9',
        tags: ['Array'],
        difficulty_level: 'Easy',
        reference_solutions: { brute_force: {}, optimal: {} },
        test_inputs: ['2 7\n9'],
        editorial_markdown: 'Use map',
        hints: ['H1', 'H2', 'H3', 'H4'],
      });

      expect(quality.similarity_warning).toBe(true);
      expect(quality.passed).toBe(false);
    });
  });
});
