/**
 * Bug Hunt grading. These tests execute code for real (local runner) and prove that the
 * old keyword / length exploits no longer score.
 */
import { bugHuntService } from '@/services/bugHuntService';
import { bugHuntRepository } from '@/repositories/bugHuntRepository';
import { BUG_HUNT_SPECS } from '@/data/bugHuntSpecs';
import { runCases, caseMatches } from '@/services/bugHuntRunner';

jest.mock('@/repositories/bugHuntRepository');
jest.mock('@/utils/logger');
jest.mock('@/services/gamificationService');
jest.mock('@/services/examService');

const spec = BUG_HUNT_SPECS.find((s) => s.match === 'binarySearch')!.spec;

const challenge = {
  id: 'bh-1',
  title: 'Binary Search Off-By-One Bug',
  description: 'Fails on boundary',
  buggy_code: `function binarySearch(arr, target) {
  let left = 0, right = arr.length - 1;
  while (left < right) {
    const mid = Math.floor((left + right) / 2);
    if (arr[mid] === target) return mid;
    if (arr[mid] < target) left = mid + 1; else right = mid - 1;
  }
  return -1;
}`,
  language: 'JavaScript',
  bug_category: 'off-by-one',
  test_spec: spec,
  reference_solution: `function binarySearch(arr, target) {
  let left = 0, right = arr.length - 1;
  while (left <= right) {
    const mid = Math.floor((left + right) / 2);
    if (arr[mid] === target) return mid;
    if (arr[mid] < target) left = mid + 1; else right = mid - 1;
  }
  return -1;
}`,
  hidden_tests: [],
  sample_tests: [],
  difficulty: 'Easy',
};

const submit = (over: Partial<{ adversarialInput: string; fixedCode: string; selectedCategory: string }>) =>
  bugHuntService.submitAttempt({
    challengeId: 'bh-1',
    adversarialInput: 'binarySearch([5], 5)',
    fixedCode: challenge.reference_solution,
    selectedCategory: 'off-by-one',
    explanation: 'x',
    userId: 'u1',
    ...over,
  });

describe('Bug Hunt grader', () => {
  beforeEach(() => {
    (bugHuntRepository.getChallengeById as jest.Mock).mockResolvedValue(challenge);
    (bugHuntRepository.recordAttempt as jest.Mock).mockResolvedValue({ id: 'att-1' });
  });

  it('hides solution, hidden tests, spec and category from students', async () => {
    const safe: any = await bugHuntService.getChallengeById('bh-1');
    expect(safe.reference_solution).toBeUndefined();
    expect(safe.hidden_tests).toBeUndefined();
    expect(safe.test_spec).toBeUndefined();
    expect(safe.bug_category).toBeUndefined();
    expect(safe.fn_name).toBe('binarySearch');
  });

  it('gives 100 for a real exposing input, a correct fix and the right category', async () => {
    const res = await submit({});
    expect(res).toMatchObject({ bugFoundScore: 40, fixScore: 40, categoryScore: 20, score: 100, isSuccessful: true });
  });

  it('gives no bug-found points for garbage input (old "length > 5" exploit)', async () => {
    const res = await submit({ adversarialInput: 'abcdefghijkl' });
    expect(res.bugFoundScore).toBe(0);
  });

  it('gives no bug-found points when buggy and correct code behave the same', async () => {
    const res = await submit({ adversarialInput: 'binarySearch([1, 2, 3, 4, 5], 3)' });
    expect(res.bugFoundScore).toBe(0);
  });

  it('gives no bug-found points when the input fails on the correct solution too', async () => {
    const res = await submit({ adversarialInput: 'binarySearch(null, 3)' });
    expect(res.bugFoundScore).toBe(0);
  });

  it('rejects inputs that try to read the source of the function', async () => {
    const res = await submit({ adversarialInput: 'binarySearch.toString().length' });
    expect(res.bugFoundScore).toBe(0);
  });

  it('gives no fix points for keyword stuffing (code containing "<=" but still broken)', async () => {
    const res = await submit({
      fixedCode: challenge.buggy_code + '\n// uses <= and left <= right\n',
    });
    expect(res.fixScore).toBeLessThan(40);
    expect(res.isSuccessful).toBe(false);
  });

  it('gives no fix points for unchanged code and for syntax errors', async () => {
    expect((await submit({ fixedCode: challenge.buggy_code })).fixScore).toBe(0);
    const broken = await submit({ fixedCode: 'function binarySearch(arr { while (' });
    expect(broken.fixScore).toBe(0);
    expect(broken.isSuccessful).toBe(false);
  });

  it('gives partial fix credit proportional to cases passed', async () => {
    const res = await submit({
      fixedCode: 'function binarySearch(arr, t) { const i = arr.indexOf(t); return i === 0 ? 0 : -1; }',
    });
    expect(res.fixScore).toBeGreaterThan(0);
    expect(res.fixScore).toBeLessThan(40);
    expect(res.isSuccessful).toBe(false);
  });

  it('does not solve the challenge from category alone', async () => {
    const res = await submit({ adversarialInput: 'zzz', fixedCode: 'x', selectedCategory: 'off-by-one' });
    expect(res.score).toBe(20);
    expect(res.isSuccessful).toBe(false);
  });

  it('wrong category loses the 20 category points', async () => {
    const res = await submit({ selectedCategory: 'overflow' });
    expect(res.categoryScore).toBe(0);
    expect(res.score).toBe(80);
  });
});

describe('Bug Hunt answer keys', () => {
  it('reference passes and buggy code fails the spec (JS)', async () => {
    const ref = await runCases(challenge.reference_solution, 'JavaScript', spec.cases);
    expect(spec.cases.every((c, i) => caseMatches(c, ref.results[i]))).toBe(true);
    const bug = await runCases(challenge.buggy_code, 'JavaScript', spec.cases);
    expect(spec.cases.some((c, i) => !caseMatches(c, bug.results[i]))).toBe(true);
  });
});

import { PHASE2_CHALLENGES, NewChallenge } from '@/data/bugHuntPhase2';
import { caseFromInput } from '@/services/bugHuntRunner';

const asRow = (c: NewChallenge) => ({
  id: 'p2',
  title: c.title,
  description: c.description,
  buggy_code: c.buggy_code,
  language: c.language,
  bug_category: c.category,
  test_spec: c.spec,
  reference_solution: c.reference_solution,
  hidden_tests: [],
  sample_tests: [],
  difficulty: c.difficulty,
});
const byTitle = (t: string) => PHASE2_CHALLENGES.find((c) => c.title.startsWith(t))!;
const sanitize = (t: string) =>
  t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#x27;');
const attempt = (c: NewChallenge, over: any) =>
  bugHuntService.submitAttempt({
    challengeId: 'p2',
    selectedCategory: c.category,
    explanation: '',
    userId: 'u1',
    ...over,
    // what the request sanitizer does to bodies before the service sees them
    adversarialInput: sanitize(over.adversarialInput ?? c.reference_failing_input),
    fixedCode: sanitize(over.fixedCode ?? c.reference_solution),
  } as any);

describe('Bug Hunt phase 2 (security + hallucinated API)', () => {
  beforeEach(() => {
    (bugHuntRepository.recordAttempt as jest.Mock).mockResolvedValue({ id: 'a' });
  });

  it('caseFromInput ignores ; inside string literals', () => {
    expect(caseFromInput(`f("a'; DROP TABLE x; --")`).expr).toBeDefined();
    expect(caseFromInput(`const a = 1; return f(a)`).body).toBeDefined();
  });

  it('SQL injection: only a real attack scores, harmless input does not', async () => {
    const c = byTitle('AI-Written Login Query');
    (bugHuntRepository.getChallengeById as jest.Mock).mockResolvedValue(asRow(c));
    expect((await attempt(c, {})).bugFoundScore).toBe(40);
    expect((await attempt(c, { adversarialInput: `findUserByName('alice')` })).bugFoundScore).toBe(0);
    expect((await attempt(c, { adversarialInput: `findUserByName('')` })).bugFoundScore).toBe(0);
  });

  it('SQL injection fix: concatenation with a comment does not pass, parameterized does', async () => {
    const c = byTitle('AI-Written Login Query');
    (bugHuntRepository.getChallengeById as jest.Mock).mockResolvedValue(asRow(c));
    const fake = await attempt(c, { fixedCode: c.buggy_code + '\n// $1 values parameterized' });
    expect(fake.fix.passed).toBeLessThan(fake.fix.total);
    expect((await attempt(c, {})).isSuccessful).toBe(true);
  });

  it('secret challenge: exploit must surface the hardcoded key', async () => {
    const c = byTitle('Payment Key');
    (bugHuntRepository.getChallengeById as jest.Mock).mockResolvedValue(asRow(c));
    expect((await attempt(c, {})).bugFoundScore).toBe(40);
    expect((await attempt(c, { adversarialInput: `getApiKey({ PAYMENT_API_KEY: 'x' })` })).bugFoundScore).toBe(0);
  });

  it('XSS: a fix that writes entities literally is graded correctly (no double decoding)', async () => {
    const c = byTitle('Comment Renderer');
    (bugHuntRepository.getChallengeById as jest.Mock).mockResolvedValue(asRow(c));
    const res = await attempt(c, {});
    expect(res.fix.passed).toBe(res.fix.total);
    expect(res.score).toBe(100);
  });

  it('hallucinated API: a plain call exposes the missing method', async () => {
    const c = byTitle('Array.contains()');
    (bugHuntRepository.getChallengeById as jest.Mock).mockResolvedValue(asRow(c));
    expect((await attempt(c, {})).bugFoundScore).toBe(40);
  });

  it('every phase 2 challenge has a valid answer key (reference passes, buggy fails)', async () => {
    for (const c of PHASE2_CHALLENGES) {
      const ref = await runCases(c.reference_solution, c.language, c.spec.cases);
      expect(ref.ran).toBe(true);
      expect(c.spec.cases.every((k, i) => caseMatches(k, ref.results[i]))).toBe(true);
      const bug = await runCases(c.buggy_code, c.language, c.spec.cases);
      expect(!bug.ran || c.spec.cases.some((k, i) => !caseMatches(k, bug.results[i]))).toBe(true);
    }
  }, 180000);
});

import { PHASE2B_CHALLENGES } from '@/data/bugHuntPhase2b';
import { REVIEW_CHALLENGES } from '@/data/bugHuntReview';

describe('Bug Hunt phase 2b (async, happy path, silent wrong answers)', () => {
  it('every challenge has a valid answer key (reference passes, buggy fails)', async () => {
    for (const c of PHASE2B_CHALLENGES) {
      const ref = await runCases(c.reference_solution, c.language, c.spec.cases);
      expect(ref.ran).toBe(true);
      expect(c.spec.cases.every((k, i) => caseMatches(k, ref.results[i]))).toBe(true);
      const bug = await runCases(c.buggy_code, c.language, c.spec.cases);
      expect(!bug.ran || c.spec.cases.some((k, i) => !caseMatches(k, bug.results[i]))).toBe(true);
    }
  }, 240000);

  it('reference failing inputs expose the bug (differential)', async () => {
    const c = PHASE2B_CHALLENGES.find((x) => x.title.startsWith('Volume Setting'))!;
    (bugHuntRepository.getChallengeById as jest.Mock).mockResolvedValue({
      id: 'p', title: c.title, description: '', buggy_code: c.buggy_code, language: c.language,
      bug_category: c.category, test_spec: c.spec, reference_solution: c.reference_solution,
    });
    (bugHuntRepository.recordAttempt as jest.Mock).mockResolvedValue({ id: 'a' });
    const base = { challengeId: 'p', fixedCode: c.reference_solution, selectedCategory: c.category, explanation: '', userId: 'u' };
    expect((await bugHuntService.submitAttempt({ ...base, adversarialInput: 'setVolume(0)' })).bugFoundScore).toBe(40);
    expect((await bugHuntService.submitAttempt({ ...base, adversarialInput: 'setVolume(30)' })).bugFoundScore).toBe(0);
  });
});

describe('Bug Hunt review-an-AI-diff', () => {
  const rc = REVIEW_CHALLENGES[0]; // faulty 3, 5, 8
  const row = {
    id: 'r1', title: rc.title, description: rc.description, buggy_code: rc.lines.join('\n'), language: rc.language,
    bug_category: rc.category, review_spec: { kind: 'review', faulty: rc.faulty, reasons: rc.reasons },
  };
  const review = (selectedLines: number[], selectedCategory = rc.category) =>
    bugHuntService.submitAttempt({
      challengeId: 'r1', adversarialInput: '', fixedCode: '', selectedLines, selectedCategory, explanation: '', userId: 'u',
    });

  beforeEach(() => {
    (bugHuntRepository.getChallengeById as jest.Mock).mockResolvedValue(row);
    (bugHuntRepository.recordAttempt as jest.Mock).mockResolvedValue({ id: 'a' });
  });

  it('answer keys point at real, non-blank lines with a reason', () => {
    for (const r of REVIEW_CHALLENGES) {
      expect(r.faulty.length).toBeGreaterThan(0);
      for (const n of r.faulty) {
        expect(r.lines[n - 1]?.trim()).toBeTruthy();
        expect(r.reasons[n]).toBeTruthy();
      }
    }
  });

  it('all faulty lines + right category = 100, and reasons are revealed', async () => {
    const res = await review([3, 5, 8]);
    expect(res).toMatchObject({ score: 100, isSuccessful: true });
    expect(res.review?.reasons?.[3]).toBeTruthy();
  });

  it('marking every line does not win (wrong lines are penalised)', async () => {
    const res = await review(rc.lines.map((_, i) => i + 1));
    expect(res.isSuccessful).toBe(false);
    expect(res.bugFoundScore).toBeLessThan(70);
    expect(res.review?.reasons).toBeUndefined();
  });

  it('partial finds score partially and never reveal the answers', async () => {
    const res = await review([3]);
    expect(res.review).toMatchObject({ linesFound: 1, linesTotal: 3 });
    expect(res.isSuccessful).toBe(false);
    expect(res.review?.reasons).toBeUndefined();
  });

  it('ignores out-of-range / duplicate / junk line numbers; empty selection scores 0 lines', async () => {
    expect((await review([99, -1, 3.5 as any, 3, 3])).review?.linesFound).toBe(1);
    expect((await review([])).bugFoundScore).toBe(0);
  });

  it('student view hides the answer key', async () => {
    const safe: any = await bugHuntService.getChallengeById('r1');
    expect(safe.review_spec).toBeUndefined();
    expect(safe.bug_category).toBeUndefined();
    expect(safe.kind).toBe('review');
  });
});
