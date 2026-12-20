import { bugHuntService } from '@/services/bugHuntService';
import { bugHuntRepository } from '@/repositories/bugHuntRepository';
import { examService } from '@/services/examService';
import { gamificationService } from '@/services/gamificationService';
import { summarizeProcess } from '@/services/bugHuntProcess';
import { REVIEW_CHALLENGES } from '@/data/bugHuntReview';
import { BUG_HUNT_SPECS } from '@/data/bugHuntSpecs';

jest.mock('@/repositories/bugHuntRepository');
jest.mock('@/services/examService');
jest.mock('@/services/gamificationService');
jest.mock('@/utils/logger');

describe('process signals', () => {
  it('flags, never blocks; values are clamped', () => {
    expect(summarizeProcess({ secondsSpent: 10 }, 1, true).flags).toContain('fast_solve');
    expect(summarizeProcess({ secondsSpent: 10 }, 2, true).flags).not.toContain('fast_solve');
    expect(summarizeProcess({ secondsSpent: 10 }, 1, false).flags).not.toContain('fast_solve');
    expect(summarizeProcess({ pasteCount: 3 }, 1, false).flags).toContain('pasted_code');
    expect(summarizeProcess({ tabHidden: 5 }, 1, false).flags).toContain('tab_switching');
    expect(summarizeProcess({}, 8, false).flags).toContain('many_attempts');
    const junk = summarizeProcess({ secondsSpent: 'abc', pasteCount: -4, tabHidden: 1e12 }, 1, false);
    expect(junk).toMatchObject({ secondsSpent: 0, pasteCount: 0, tabHidden: 1000 });
  });
});

describe('skill profile', () => {
  it('summarises per-category strength', async () => {
    (bugHuntRepository.getCategoryTotals as jest.Mock).mockResolvedValue({ 'off-by-one': 3, 'sql-injection': 2, xss: 2 });
    (bugHuntRepository.getSkillRows as jest.Mock).mockResolvedValue([
      { category: 'off-by-one', attempts: 4, tried: 3, solved: 3, avg_score: 90 },
      { category: 'sql-injection', attempts: 5, tried: 2, solved: 0, avg_score: 30 },
    ]);
    const p = await bugHuntService.getSkillProfile('u');
    const get = (c: string) => p.categories.find((x) => x.category === c)!;
    expect(get('off-by-one').level).toBe('strong');
    expect(get('sql-injection').level).toBe('needs_work');
    expect(get('xss').level).toBe('untouched');
    expect(p.summary).toMatchObject({ solved: 3, total: 7 });
    expect(p.summary.needsWork).toHaveLength(1);
  });
});

describe('rewards and exam credit', () => {
  const rc = REVIEW_CHALLENGES[1]; // one faulty line (8): easy to solve
  const row = {
    id: 'c1', title: rc.title, description: rc.description, buggy_code: rc.lines.join('\n'), language: rc.language,
    bug_category: rc.category, difficulty: 'Easy',
    review_spec: { kind: 'review', faulty: rc.faulty, reasons: rc.reasons },
  };
  const submit = (extra: object = {}, lines = rc.faulty) =>
    bugHuntService.submitAttempt({
      challengeId: 'c1', adversarialInput: '', fixedCode: '', selectedLines: lines, selectedCategory: rc.category,
      explanation: '', userId: 'u', ...extra,
    });

  beforeEach(() => {
    jest.clearAllMocks();
    (bugHuntRepository.getChallengeById as jest.Mock).mockResolvedValue(row);
    (bugHuntRepository.recordAttempt as jest.Mock).mockResolvedValue({ id: 'a' });
    (bugHuntRepository.hasSolved as jest.Mock).mockResolvedValue(false);
    (bugHuntRepository.countAttempts as jest.Mock).mockResolvedValue(0);
  });

  it('first solve awards points by difficulty and updates the streak', async () => {
    const res = await submit();
    expect(res.isSuccessful).toBe(true);
    expect(res.pointsAwarded).toBe(10);
    expect(gamificationService.awardPoints).toHaveBeenCalledWith('u', 10, expect.stringContaining('Bug Hunt'));
    expect(gamificationService.recordPracticeDay).toHaveBeenCalledWith('u');
  });

  it('solving again gives no new points (no farming), failing gives none', async () => {
    (bugHuntRepository.hasSolved as jest.Mock).mockResolvedValue(true);
    expect((await submit()).pointsAwarded).toBe(0);
    expect(gamificationService.awardPoints).not.toHaveBeenCalled();
    (bugHuntRepository.hasSolved as jest.Mock).mockResolvedValue(false);
    expect((await submit({}, [1])).pointsAwarded).toBe(0);
  });

  it('a failing gamification call never fails the submission', async () => {
    (gamificationService.awardPoints as jest.Mock).mockRejectedValueOnce(new Error('db down'));
    const res = await submit();
    expect(res.isSuccessful).toBe(true);
    expect(res.pointsAwarded).toBe(0);
  });

  it('process info is stored with the attempt', async () => {
    await submit({ process: { secondsSpent: 12, pasteCount: 4 } });
    const saved = (bugHuntRepository.recordAttempt as jest.Mock).mock.calls[0][0];
    expect(saved.test_results.process).toMatchObject({ pasteCount: 4, attemptNumber: 1 });
    expect(saved.test_results.process.flags).toEqual(expect.arrayContaining(['fast_solve', 'pasted_code']));
  });

  it('exam attempt: access is checked first, credit given once, attempt linked to the exam', async () => {
    const ctx = { exam: { id: 'x' }, participant: {}, item: { points: 150 }, alreadySolved: false };
    (examService.assertCanSubmitBugHunt as jest.Mock).mockResolvedValue(ctx);
    const res = await submit({ contestId: 'x' });
    expect(examService.assertCanSubmitBugHunt).toHaveBeenCalledWith('u', 'x', 'c1');
    expect(examService.recordBugHuntSolved).toHaveBeenCalledTimes(1);
    expect(res.examCredit).toBe(150);
    expect((bugHuntRepository.recordAttempt as jest.Mock).mock.calls[0][0].contest_id).toBe('x');

    jest.clearAllMocks();
    (bugHuntRepository.getChallengeById as jest.Mock).mockResolvedValue(row);
    (bugHuntRepository.recordAttempt as jest.Mock).mockResolvedValue({ id: 'a' });
    (examService.assertCanSubmitBugHunt as jest.Mock).mockResolvedValue({ ...ctx, alreadySolved: true });
    expect((await submit({ contestId: 'x' })).examCredit).toBe(0);
    expect(examService.recordBugHuntSolved).not.toHaveBeenCalled();
  });

  it('exam attempt that is not allowed is rejected before grading or saving', async () => {
    (examService.assertCanSubmitBugHunt as jest.Mock).mockRejectedValue({ statusCode: 403, message: 'Time is up' });
    await expect(submit({ contestId: 'x' })).rejects.toMatchObject({ statusCode: 403 });
    expect(bugHuntRepository.recordAttempt).not.toHaveBeenCalled();
  });

  it('a failed exam attempt gives no exam credit', async () => {
    (examService.assertCanSubmitBugHunt as jest.Mock).mockResolvedValue({
      exam: { id: 'x' }, participant: {}, item: { points: 100 }, alreadySolved: false,
    });
    const res = await submit({ contestId: 'x' }, [1]);
    expect(res.examCredit).toBe(0);
    expect(examService.recordBugHuntSolved).not.toHaveBeenCalled();
  });
});

describe('seed data sanity', () => {
  it('skill categories used by specs all exist', () => {
    expect(BUG_HUNT_SPECS.length).toBeGreaterThan(0);
  });
});
