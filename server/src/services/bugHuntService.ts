/**
 * Bug Hunt Service
 *
 * Scoring is based on actually running code (see bugHuntRunner), never on keywords:
 *   - Bug found (40): the student's input makes the BUGGY code behave differently from the
 *     REFERENCE solution (different result, or one of them throws/hangs).
 *   - Fix (40): the student's fixed code passes the challenge's test cases (sample + hidden).
 *     Partial credit is proportional to the share of cases passed.
 *   - Category (20): the selected root-cause category is correct.
 * The explanation is stored but not scored yet.
 */

import { bugHuntRepository, BugHuntChallenge } from '@/repositories/bugHuntRepository';
import { HttpStatus } from '@/types/common';
import {
  BugHuntSpec,
  CaseOutcome,
  RunOutcome,
  runCases,
  caseMatches,
  caseFromInput,
  outcomesDiffer,
  validateAdversarialInput,
} from '@/services/bugHuntRunner';
import { staticCheck, blocksSolve, StaticFinding } from '@/services/bugHuntStaticChecks';
import { scoreExplanation, ExplanationScore } from '@/services/bugHuntExplanation';
import { tipFor } from '@/data/bugHuntTips';
import { BUG_CATEGORIES } from '@/data/bugHuntSpecs';
import logger from '@/utils/logger';

export interface SubmitBugHuntRequest {
  challengeId: string;
  adversarialInput: string;
  fixedCode: string;
  /** Review challenges: 1-based line numbers the student marked as faulty */
  selectedLines?: number[];
  selectedCategory: string;
  explanation: string;
  userId: string;
}

export interface BugHuntResult {
  score: number;
  bugFoundScore: number;
  fixScore: number;
  categoryScore: number;
  isSuccessful: boolean;
  actualCategory: string;
  feedback: string;
  bugFoundMessage: string;
  fix: {
    passed: number;
    total: number;
    /** Only sample cases are shown with details; hidden cases only count */
    failedSamples: { input: string; expected: string; actual: string }[];
    error?: string;
  };
  attemptId?: string;
  /** Safety findings on the submitted fix (code challenges) */
  staticFindings?: StaticFinding[];
  /** Advisory score for the written explanation; does not decide success */
  explanationResult?: ExplanationScore;
  /** How to spot this kind of bug next time */
  tip?: string;
  /** Review challenges only */
  review?: {
    linesFound: number;
    linesTotal: number;
    wrongLines: number;
    /** Answer key; only revealed once the challenge is solved */
    reasons?: Record<number, string>;
  };
}

const MAX_CODE_LENGTH = 20000;

const show = (v: unknown): string => {
  try {
    return typeof v === 'string' ? JSON.stringify(v) : JSON.stringify(v) ?? 'undefined';
  } catch {
    return String(v);
  }
};

class BugHuntService {
  /** Decode HTML entities introduced by request sanitization middleware */
  private decodeHtmlEntities(text: string): string {
    if (!text) return text;
    return text
      .replace(/&#x([0-9a-fA-F]+);/g, (_m, hex) => String.fromCharCode(parseInt(hex, 16)))
      .replace(/&#(\d+);/g, (_m, dec) => String.fromCharCode(parseInt(dec, 10)))
      .replace(/&quot;/g, '"')
      .replace(/&apos;/g, "'")
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&amp;/g, '&');
  }

  /** List gradable challenges (student-safe) */
  async getChallenges(): Promise<Partial<BugHuntChallenge>[]> {
    return bugHuntRepository.getAllChallenges();
  }

  /** Challenge for a student: no solution, no hidden tests, no spec, no giveaway hint */
  async getChallengeById(id: string): Promise<Partial<BugHuntChallenge>> {
    const challenge = await bugHuntRepository.getChallengeById(id);
    if (!challenge || (!challenge.test_spec && !challenge.review_spec)) {
      throw { statusCode: HttpStatus.NOT_FOUND, message: 'Bug Hunt challenge not found' };
    }
    const { reference_solution, hidden_tests, test_spec, review_spec, reference_failing_input, bug_category, ...safe } = challenge;
    if (review_spec) return { ...safe, kind: 'review' };
    return { ...safe, kind: 'code', fn_name: (test_spec as BugHuntSpec).fn };
  }

  /** Grade a "review an AI diff" attempt: which faulty lines did the student mark? */
  private async submitReview(
    challenge: BugHuntChallenge,
    req: SubmitBugHuntRequest
  ): Promise<BugHuntResult> {
    const faulty: number[] = challenge.review_spec.faulty;
    const lineCount = challenge.buggy_code.split('\n').length;
    const selected = Array.from(
      new Set((req.selectedLines || []).filter((n) => Number.isInteger(n) && n >= 1 && n <= lineCount))
    );
    const tp = selected.filter((n) => faulty.includes(n)).length;
    const fp = selected.length - tp;

    // 70 points for the lines: every missed line and every wrong line costs
    const lineScore = Math.max(0, Math.round((70 * (tp - 0.5 * fp)) / faulty.length));
    const categoryScore = (req.selectedCategory || '').trim().toLowerCase() === challenge.bug_category.toLowerCase() ? 30 : 0;
    const score = Math.min(100, lineScore + categoryScore);
    const isSuccessful = tp === faulty.length && fp <= 1 && score >= 70;

    const feedback = isSuccessful
      ? `Solved. You found all ${faulty.length} faulty line(s).`
      : selected.length === 0
      ? 'Select the lines you think are faulty.'
      : `You found ${tp} of ${faulty.length} faulty line(s) and marked ${fp} line(s) that are fine.`;

    const explanationResult = await this.explain(challenge, req.explanation, challenge.review_spec.reasons);

    const attempt = await bugHuntRepository.recordAttempt({
      user_id: req.userId,
      challenge_id: req.challengeId,
      adversarial_input: JSON.stringify(selected),
      fixed_code: '',
      selected_category: req.selectedCategory,
      explanation: req.explanation,
      score,
      is_successful: isSuccessful,
      test_results: { kind: 'review', lineScore, categoryScore, tp, fp, explanation: explanationResult },
    });

    return {
      score,
      bugFoundScore: lineScore,
      fixScore: 0,
      categoryScore,
      isSuccessful,
      actualCategory: challenge.bug_category,
      feedback,
      bugFoundMessage: '',
      fix: { passed: 0, total: 0, failedSamples: [] },
      attemptId: attempt.id,
      explanationResult,
      tip: tipFor(challenge.bug_category),
      review: {
        linesFound: tp,
        linesTotal: faulty.length,
        wrongLines: fp,
        reasons: isSuccessful ? challenge.review_spec.reasons : undefined,
      },
    };
  }

  private explain(challenge: BugHuntChallenge, explanation: string, reasons?: Record<string, string>) {
    return scoreExplanation(explanation, {
      category: challenge.bug_category,
      categoryLabel: BUG_CATEGORIES[challenge.bug_category] || challenge.bug_category,
      title: challenge.title,
      description: challenge.description,
      referenceFailingInput: challenge.reference_failing_input,
      referenceSolution: challenge.reference_solution,
      reasons,
    });
  }

  async submitAttempt(req: SubmitBugHuntRequest): Promise<BugHuntResult> {
    const challenge = await bugHuntRepository.getChallengeById(req.challengeId);
    if (challenge && challenge.review_spec) return this.submitReview(challenge, req);
    if (!challenge || !challenge.test_spec || !challenge.reference_solution) {
      throw { statusCode: HttpStatus.NOT_FOUND, message: 'Bug Hunt challenge not found' };
    }
    const spec = challenge.test_spec as BugHuntSpec;

    const adversarialInput = this.decodeHtmlEntities(req.adversarialInput || '').trim();
    const fixedCode = this.decodeHtmlEntities(req.fixedCode || '').trim();
    if (fixedCode.length > MAX_CODE_LENGTH) {
      throw { statusCode: HttpStatus.BAD_REQUEST, message: 'Fixed code is too long' };
    }
    const selectedCategory = (req.selectedCategory || '').trim().toLowerCase();
    const actualCategory = challenge.bug_category.toLowerCase();

    // 1. Bug found: does the input make buggy and reference behave differently?
    const { score: bugFoundScore, message: bugFoundMessage } = await this.scoreBugFound(
      challenge,
      spec,
      adversarialInput
    );

    // 2. Fix: run the student's code against every case
    const fix = await this.scoreFix(challenge, spec, fixedCode);

    // 3. Category
    const categoryScore = selectedCategory === actualCategory ? 20 : 0;

    const score = bugFoundScore + fix.score + categoryScore;

    // 4. Safety of the fix itself (tests passing is not enough for security bugs)
    const staticFindings = staticCheck(fixedCode, challenge.language);
    const unsafe = blocksSolve(staticFindings, challenge.bug_category);
    const explanationResult = await this.explain(challenge, req.explanation);

    const testsOk = fix.passed === fix.total && fix.total > 0;
    const isSuccessful = testsOk && score >= 70 && !unsafe;

    const feedback = isSuccessful
      ? `Solved. Your input exposed the ${challenge.bug_category} bug and your fix passes all ${fix.total} test cases.`
      : testsOk && unsafe
      ? 'Your fix passes the tests but contains an unsafe pattern (see the safety findings). Remove it to solve the challenge.'
      : testsOk
      ? 'Your fix passes every test case. To solve the challenge, also provide an input that makes the original code misbehave.'
      : `Your fix passes ${fix.passed} of ${fix.total} test cases. Fix the failing cases and try again.`;

    const attempt = await bugHuntRepository.recordAttempt({
      user_id: req.userId,
      challenge_id: req.challengeId,
      adversarial_input: adversarialInput,
      fixed_code: fixedCode,
      selected_category: req.selectedCategory,
      explanation: req.explanation,
      score,
      is_successful: isSuccessful,
      test_results: {
        bugFoundScore,
        fixScore: fix.score,
        categoryScore,
        passed: fix.passed,
        total: fix.total,
        staticFindings,
        explanation: explanationResult,
      },
    });

    return {
      score,
      bugFoundScore,
      fixScore: fix.score,
      categoryScore,
      isSuccessful,
      actualCategory: challenge.bug_category,
      feedback,
      bugFoundMessage,
      fix: { passed: fix.passed, total: fix.total, failedSamples: fix.failedSamples, error: fix.error },
      attemptId: attempt.id,
      staticFindings,
      explanationResult,
      tip: tipFor(challenge.bug_category),
    };
  }

  private async scoreBugFound(
    challenge: BugHuntChallenge,
    spec: BugHuntSpec,
    input: string
  ): Promise<{ score: number; message: string }> {
    const invalid = validateAdversarialInput(input, challenge.language, spec.fn);
    if (invalid) return { score: 0, message: invalid };

    const probe = [caseFromInput(input)];
    const [buggy, reference] = await Promise.all([
      runCases(challenge.buggy_code, challenge.language, probe, 6000),
      runCases(challenge.reference_solution as string, challenge.language, probe, 6000),
    ]);

    if (spec.exploit) return this.scoreExploit(spec, buggy, reference);

    if (!reference.ran) {
      return { score: 0, message: 'Your input could not be run (check the syntax of your call).' };
    }
    if (!reference.results[0].ok) {
      return {
        score: 0,
        message: `Your input is not valid for this function: the correct solution also fails on it (${reference.results[0].error}).`,
      };
    }
    // Buggy version crashed the whole program or hung while the reference is fine: it is broken by this input.
    if (!buggy.ran) {
      return { score: 40, message: 'Your input breaks the original code (it crashes or runs too long) while the correct solution handles it.' };
    }
    if (outcomesDiffer(buggy.results[0], reference.results[0])) {
      return { score: 40, message: 'Your input makes the original code behave differently from the correct solution.' };
    }
    return { score: 0, message: 'The original code and the correct solution behave the same on your input, so it does not expose the bug.' };
  }

  /** Security challenges: the attack must get through the buggy code and be stopped by the reference. */
  private scoreExploit(
    spec: BugHuntSpec,
    buggy: RunOutcome,
    reference: RunOutcome
  ): { score: number; message: string } {
    if (!buggy.ran || !buggy.results[0].ok) {
      return { score: 0, message: 'Your input did not run on the original code (check the syntax of your call).' };
    }
    const re = new RegExp(spec.exploit!.pattern, spec.exploit!.flags);
    const pick = (v: any): unknown =>
      (spec.exploit!.path ? spec.exploit!.path.split('.') : []).reduce((acc, k) => (acc == null ? acc : acc[k]), v);
    const hit = (o: CaseOutcome) => o.ok && re.test(JSON.stringify(pick(o.value)) ?? '');
    if (!hit(buggy.results[0])) {
      return { score: 0, message: 'Your input does not make the original code do anything unsafe. Try a hostile value.' };
    }
    if (reference.ran && hit(reference.results[0])) {
      return { score: 0, message: 'The correct solution is also affected by this input, so it is not the bug.' };
    }
    return { score: 40, message: 'Exploit confirmed: your input gets through the original code and is stopped by the correct solution.' };
  }

  private async scoreFix(
    challenge: BugHuntChallenge,
    spec: BugHuntSpec,
    code: string
  ): Promise<{ score: number; passed: number; total: number; failedSamples: { input: string; expected: string; actual: string }[]; error?: string }> {
    const total = spec.cases.length;
    if (!code) return { score: 0, passed: 0, total, failedSamples: [] };
    if (code === challenge.buggy_code.trim()) {
      return { score: 0, passed: 0, total, failedSamples: [], error: 'You have not changed the code.' };
    }

    const run = await runCases(code, challenge.language, spec.cases, 10000);
    if (!run.ran) {
      logger.info(`Bug Hunt fix did not run for challenge ${challenge.id}: ${run.failure?.message}`);
      return {
        score: 0,
        passed: 0,
        total,
        failedSamples: [],
        error:
          run.failure?.type === 'timeout'
            ? 'Your code took too long to run (time limit exceeded).'
            : run.failure?.message || 'Your code could not be run.',
      };
    }

    let passed = 0;
    const failedSamples: { input: string; expected: string; actual: string }[] = [];
    spec.cases.forEach((c, i) => {
      const o = run.results[i];
      if (caseMatches(c, o)) {
        passed++;
      } else if (c.sample) {
        failedSamples.push({
          input: (c.expr ?? c.body) as string,
          expected: show(c.expected),
          actual: o.ok ? show(o.value) : (o.error as string),
        });
      }
    });
    return { score: Math.round((40 * passed) / total), passed, total, failedSamples };
  }

  async getUserAttempts(userId: string, challengeId?: string) {
    return bugHuntRepository.getUserAttempts(userId, challengeId);
  }
}

export const bugHuntService = new BugHuntService();
export default bugHuntService;
