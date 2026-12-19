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
