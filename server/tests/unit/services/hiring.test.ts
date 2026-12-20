// Unit tests for the company portal: access rules, exam validation, time window, privacy.

import { hiringService } from '@/services/hiringService';
import { examService } from '@/services/examService';
import { hiringRepository } from '@/repositories/hiringRepository';
import { problemRepository } from '@/repositories/problemRepository';
import { bugHuntRepository } from '@/repositories/bugHuntRepository';
import { contestRepository } from '@/repositories/contestRepository';
import { contestProblemRepository } from '@/repositories/contestProblemRepository';
import { createAccountSchema } from '@/validators/usersSchemaValidators';
import { HttpStatus } from '@/types/common';
import { emailService } from '@/services/emailService';

jest.mock('@/repositories/hiringRepository');
jest.mock('@/repositories/bugHuntRepository');
jest.mock('@/repositories/problemRepository');
jest.mock('@/repositories/contestRepository');
jest.mock('@/repositories/contestProblemRepository');
jest.mock('@/repositories/contestSubmissionRepository');
jest.mock('@/repositories/contestParticipantRepository');
jest.mock('@/services/contestService');
jest.mock('@/services/gamificationService');
jest.mock('@/services/emailService');
jest.mock('@/utils/logger');

const repo = hiringRepository as jest.Mocked<typeof hiringRepository>;

const company = (over: any = {}) => ({ id: 'co-1', userId: 'u-co', companyName: 'Acme', verified: true, ...over }) as any;
const hours = (h: number) => new Date(Date.now() + h * 3600000);

describe('public registration (security)', () => {
  const base = { username: 'someone', email: 'a@example.com', password: 'Abcdef12', firstName: 'A', lastName: 'B' };

  it.each(['admin', 'enterprise', 'personal'])('rejects self-registering as %s', (accountType) => {
    const { error } = createAccountSchema.validate({ ...base, accountType, companyName: 'Evil Corp' });
    expect(error).toBeDefined();
  });

  it('allows student and business', () => {
    expect(createAccountSchema.validate({ ...base, accountType: 'student' }).error).toBeUndefined();
    expect(createAccountSchema.validate({ ...base, accountType: 'business', companyName: 'Acme' }).error).toBeUndefined();
  });

  it('requires a company name for business accounts', () => {
    expect(createAccountSchema.validate({ ...base, accountType: 'business' }).error).toBeDefined();
  });
});

describe('hiringService', () => {
  beforeEach(() => jest.resetAllMocks());

  describe('verification gate', () => {
    it('blocks talent search for unverified companies', async () => {
      repo.getCompanyByUserId.mockResolvedValue(company({ verified: false }));
      await expect(hiringService.searchTalent('u-co', {})).rejects.toMatchObject({ statusCode: HttpStatus.FORBIDDEN });
      expect(repo.searchTalent).not.toHaveBeenCalled();
    });

    it('blocks approaching students for unverified companies', async () => {
      repo.getCompanyByUserId.mockResolvedValue(company({ verified: false }));
      await expect(hiringService.expressInterest('u-co', { studentId: 's1' })).rejects.toMatchObject({
        statusCode: HttpStatus.FORBIDDEN,
      });
    });

    it('rejects users with no company profile', async () => {
      repo.getCompanyByUserId.mockResolvedValue(null);
      await expect(hiringService.listMyExams('u-x')).rejects.toMatchObject({ statusCode: HttpStatus.FORBIDDEN });
    });

    it('caps talent search page size', async () => {
      repo.getCompanyByUserId.mockResolvedValue(company());
      repo.searchTalent.mockResolvedValue([]);
      await hiringService.searchTalent('u-co', { limit: 5000 });
      expect(repo.searchTalent).toHaveBeenCalledWith(expect.objectContaining({ limit: 50 }));
    });
  });

  describe('student privacy', () => {
    it('refuses to approach a student who has not opted in', async () => {
      repo.getCompanyByUserId.mockResolvedValue(company());
      repo.isOpenToOpportunities.mockResolvedValue(false);
      await expect(hiringService.expressInterest('u-co', { studentId: 's1' })).rejects.toMatchObject({
        statusCode: HttpStatus.FORBIDDEN,
      });
      expect(repo.createInterest).not.toHaveBeenCalled();
    });

    it('reports a duplicate approach as a conflict', async () => {
      repo.getCompanyByUserId.mockResolvedValue(company());
      repo.isOpenToOpportunities.mockResolvedValue(true);
      repo.createInterest.mockResolvedValue(null);
      await expect(hiringService.expressInterest('u-co', { studentId: 's1' })).rejects.toMatchObject({
        statusCode: HttpStatus.CONFLICT,
      });
    });

    it("won't attach another company's exam to a request", async () => {
      repo.getCompanyByUserId.mockResolvedValue(company());
      repo.isOpenToOpportunities.mockResolvedValue(true);
      repo.getExam.mockResolvedValue({ id: 'e1', company_id: 'OTHER' });
      await expect(
        hiringService.expressInterest('u-co', { studentId: 's1', contestId: 'e1' })
      ).rejects.toMatchObject({ statusCode: HttpStatus.BAD_REQUEST });
    });
  });

  describe('exam ownership', () => {
    it("hides another company's exam (results, invites, detail)", async () => {
      repo.getCompanyByUserId.mockResolvedValue(company());
      repo.getExam.mockResolvedValue({ id: 'e1', company_id: 'OTHER', end_date: hours(1) });

      await expect(hiringService.getResults('u-co', 'e1')).rejects.toMatchObject({ statusCode: HttpStatus.NOT_FOUND });
      await expect(hiringService.getExamDetail('u-co', 'e1')).rejects.toMatchObject({ statusCode: HttpStatus.NOT_FOUND });
      await expect(hiringService.inviteStudents('u-co', 'e1', ['a@b.com'])).rejects.toMatchObject({
        statusCode: HttpStatus.NOT_FOUND,
      });
      expect(repo.getExamResults).not.toHaveBeenCalled();
      expect(repo.addInvites).not.toHaveBeenCalled();
    });
  });

  describe('createExam validation', () => {
    const valid = () => ({
      name: 'Backend screening',
      startDate: hours(1).toISOString(),
      endDate: hours(3).toISOString(),
      durationMinutes: 60,
      problems: [{ problemId: 'p1', points: 100 }],
      inviteEmails: ['A@b.com', 'a@b.com'],
    });

    beforeEach(() => {
      repo.getCompanyByUserId.mockResolvedValue(company());
      (problemRepository.getById as jest.Mock).mockResolvedValue({ id: 'p1' });
      (contestRepository.create as jest.Mock).mockResolvedValue({ id: 'c1' });
      repo.addInvites.mockResolvedValue(['a@b.com']);
    });

    it('creates an invite-only company exam and de-duplicates invites', async () => {
      const result = await hiringService.createExam('u-co', valid());

      expect(contestRepository.create).toHaveBeenCalledWith(
        expect.objectContaining({ accessType: 'invite_only', isPublic: false, createdBy: 'u-co' })
      );
      expect(repo.setContestCompany).toHaveBeenCalledWith('c1', 'co-1');
      expect(contestProblemRepository.addProblemToContest).toHaveBeenCalledWith('c1', 'p1', 1, 100);
      expect(repo.addInvites).toHaveBeenCalledWith('c1', ['a@b.com']);
      expect(result).toMatchObject({ id: 'c1', invited: 1 });
    });

    it.each([
      ['end before start', { startDate: hours(3).toISOString(), endDate: hours(1).toISOString() }],
      ['duration longer than window', { durationMinutes: 600 }],
      ['no problems', { problems: [] }],
      ['duplicate problems', { problems: [{ problemId: 'p1' }, { problemId: 'p1' }] }],
      ['short name', { name: 'ab' }],
      ['bad invite email', { inviteEmails: ['not-an-email'] }],
      ['bad points', { problems: [{ problemId: 'p1', points: -5 }] }],
    ])('rejects %s', async (_label, override) => {
      await expect(hiringService.createExam('u-co', { ...valid(), ...override } as any)).rejects.toMatchObject({
        statusCode: HttpStatus.BAD_REQUEST,
      });
      expect(contestRepository.create).not.toHaveBeenCalled();
    });

    it('an exam may consist only of Bug Hunt challenges, and stores them with their points', async () => {
      (bugHuntRepository.getChallengeById as jest.Mock).mockResolvedValue({ id: 'b1', test_spec: { fn: 'f' } });
      await hiringService.createExam('u-co', { ...valid(), problems: [], bugHunt: [{ challengeId: 'b1', points: 150 }] } as any);
      expect(repo.addExamBugHunt).toHaveBeenCalledWith('c1', 'b1', 1, 150);
      expect(contestProblemRepository.addProblemToContest).not.toHaveBeenCalled();
    });

    it.each([
      ['unknown challenge', null],
      ['unfinished challenge (no tests)', { id: 'b1' }],
    ])('rejects a Bug Hunt challenge that is %s', async (_l, found) => {
      (bugHuntRepository.getChallengeById as jest.Mock).mockResolvedValue(found);
      await expect(
        hiringService.createExam('u-co', { ...valid(), bugHunt: [{ challengeId: 'b1' }] } as any)
      ).rejects.toMatchObject({ statusCode: HttpStatus.BAD_REQUEST });
    });

    it('rejects duplicate Bug Hunt challenges and an exam with nothing in it', async () => {
      (bugHuntRepository.getChallengeById as jest.Mock).mockResolvedValue({ id: 'b1', test_spec: {} });
      await expect(
        hiringService.createExam('u-co', { ...valid(), bugHunt: [{ challengeId: 'b1' }, { challengeId: 'b1' }] } as any)
      ).rejects.toMatchObject({ statusCode: HttpStatus.BAD_REQUEST });
      await expect(hiringService.createExam('u-co', { ...valid(), problems: [], bugHunt: [] } as any)).rejects.toMatchObject({
        statusCode: HttpStatus.BAD_REQUEST,
      });
    });

    it('rejects an unknown problem', async () => {
      (problemRepository.getById as jest.Mock).mockResolvedValue(null);
      await expect(hiringService.createExam('u-co', valid())).rejects.toMatchObject({ statusCode: HttpStatus.BAD_REQUEST });
    });
  });
});

describe('examService', () => {
  beforeEach(() => jest.resetAllMocks());

  const exam = (over: any = {}) => ({
    id: 'e1',
    company_id: 'co-1',
    status: 'upcoming',
    start_date: hours(-1),
    end_date: hours(2),
    duration_minutes: 30,
    ...over,
  });

  describe('startExam', () => {
    it('refuses students who were not invited', async () => {
      repo.getExam.mockResolvedValue(exam());
      repo.isInvited.mockResolvedValue(false);
      await expect(examService.startExam('s1', 's@x.com', 'e1')).rejects.toMatchObject({ statusCode: HttpStatus.FORBIDDEN });
      expect(repo.startParticipant).not.toHaveBeenCalled();
    });

    it('refuses before the exam opens and after it ends', async () => {
      repo.isInvited.mockResolvedValue(true);
      repo.getExam.mockResolvedValue(exam({ start_date: hours(1) }));
      await expect(examService.startExam('s1', 's@x.com', 'e1')).rejects.toMatchObject({ statusCode: HttpStatus.BAD_REQUEST });
      repo.getExam.mockResolvedValue(exam({ end_date: hours(-0.5) }));
      await expect(examService.startExam('s1', 's@x.com', 'e1')).rejects.toMatchObject({ statusCode: HttpStatus.BAD_REQUEST });
    });

    it('starts an invited student inside the window', async () => {
      repo.getExam.mockResolvedValue(exam());
      repo.isInvited.mockResolvedValue(true);
      repo.startParticipant.mockResolvedValue({ started_at: new Date() });
      repo.getExamBugHunt.mockResolvedValue([]);
      repo.getExamProblems.mockResolvedValue([
        { problem_id: 'p1', problem_order: 1, problem_points: 100, title: 'Two Sum', slug: 'two-sum', difficulty_level: 'Easy' },
      ]);

      const play = await examService.startExam('s1', 's@x.com', 'e1');

      expect(play.problems).toHaveLength(1);
      expect(play.secondsRemaining).toBeGreaterThan(29 * 60);
      expect(play.secondsRemaining).toBeLessThanOrEqual(30 * 60);
    });
  });

  describe('assertCanSubmit', () => {
    const started = (minutesAgo: number, over: any = {}) => ({
      id: 'part-1',
      started_at: new Date(Date.now() - minutesAgo * 60000),
      registration_status: 'started',
      ...over,
    });

    beforeEach(() => {
      repo.getExam.mockResolvedValue(exam());
      repo.getExamBugHunt.mockResolvedValue([]);
      repo.getExamProblems.mockResolvedValue([{ problem_id: 'p1', problem_points: 100 }]);
    });

    it('accepts a submission inside the personal time limit', async () => {
      repo.getParticipant.mockResolvedValue(started(10));
      await expect(examService.assertCanSubmit('s1', 'e1', 'p1')).resolves.toMatchObject({
        problem: { problem_id: 'p1' },
      });
    });

    it('rejects after the personal duration (30 min) even if the window is still open', async () => {
      repo.getParticipant.mockResolvedValue(started(31));
      await expect(examService.assertCanSubmit('s1', 'e1', 'p1')).rejects.toMatchObject({
        statusCode: HttpStatus.FORBIDDEN,
      });
    });

    it('rejects when the exam window has closed', async () => {
      repo.getExam.mockResolvedValue(exam({ end_date: hours(-0.1) }));
      repo.getParticipant.mockResolvedValue(started(5));
      await expect(examService.assertCanSubmit('s1', 'e1', 'p1')).rejects.toMatchObject({
        statusCode: HttpStatus.FORBIDDEN,
      });
    });

    it('rejects before starting, when disqualified, and for problems outside the exam', async () => {
      repo.getParticipant.mockResolvedValue(null);
      await expect(examService.assertCanSubmit('s1', 'e1', 'p1')).rejects.toMatchObject({ statusCode: HttpStatus.FORBIDDEN });

      repo.getParticipant.mockResolvedValue(started(5, { registration_status: 'disqualified' }));
      await expect(examService.assertCanSubmit('s1', 'e1', 'p1')).rejects.toMatchObject({ statusCode: HttpStatus.FORBIDDEN });

      repo.getParticipant.mockResolvedValue(started(5));
      await expect(examService.assertCanSubmit('s1', 'e1', 'OTHER')).rejects.toMatchObject({
        statusCode: HttpStatus.BAD_REQUEST,
      });
    });
  });

  describe('finalize', () => {
    it('refuses while the exam is still running', async () => {
      repo.getExam.mockResolvedValue(exam());
      await expect(examService.finalize('e1')).rejects.toMatchObject({ statusCode: HttpStatus.BAD_REQUEST });
      expect(repo.markExamFinalized).not.toHaveBeenCalled();
    });
  });
});

describe('invite emails', () => {
  const mail = emailService as jest.Mocked<typeof emailService>;
  beforeEach(() => {
    jest.resetAllMocks();
    repo.getCompanyByUserId.mockResolvedValue(company());
    repo.getExam.mockResolvedValue({
      id: 'e1', company_id: 'co-1', name: 'X', start_date: hours(1), end_date: hours(3), duration_minutes: 30,
    } as any);
  });

  it('emails only newly invited students', async () => {
    mail.isConfigured.mockReturnValue(true);
    mail.sendExamInviteEmail.mockResolvedValue(undefined);
    repo.addInvites.mockResolvedValue(['new@b.com']);
    const r = await hiringService.inviteStudents('u-co', 'e1', ['new@b.com', 'old@b.com']);
    expect(mail.sendExamInviteEmail).toHaveBeenCalledTimes(1);
    expect(mail.sendExamInviteEmail).toHaveBeenCalledWith('new@b.com', expect.objectContaining({ companyName: 'Acme' }));
    expect(r).toMatchObject({ added: 1, alreadyInvited: 1, emailsEnabled: true });
  });

  it('still invites (no email) when SMTP is not configured', async () => {
    mail.isConfigured.mockReturnValue(false);
    repo.addInvites.mockResolvedValue(['new@b.com']);
    const r = await hiringService.inviteStudents('u-co', 'e1', ['new@b.com']);
    expect(mail.sendExamInviteEmail).not.toHaveBeenCalled();
    expect(r).toMatchObject({ added: 1, emailsEnabled: false });
  });

  it('does not fail the invite when sending a mail fails', async () => {
    mail.isConfigured.mockReturnValue(true);
    mail.sendExamInviteEmail.mockRejectedValue(new Error('smtp down'));
    repo.addInvites.mockResolvedValue(['new@b.com']);
    await expect(hiringService.inviteStudents('u-co', 'e1', ['new@b.com'])).resolves.toMatchObject({ added: 1 });
  });
});

describe('exam integrity events', () => {
  beforeEach(() => jest.resetAllMocks());
  const ex = { id: 'e1', start_date: hours(-1), end_date: hours(2), duration_minutes: 30 } as any;

  it('rejects unknown event types', async () => {
    await expect(examService.recordEvent('s1', 'e1', 'hack')).rejects.toMatchObject({ statusCode: HttpStatus.BAD_REQUEST });
  });

  it('requires the exam to be started', async () => {
    repo.getExam.mockResolvedValue(ex);
    repo.getParticipant.mockResolvedValue(null as any);
    await expect(examService.recordEvent('s1', 'e1', 'paste')).rejects.toMatchObject({ statusCode: HttpStatus.FORBIDDEN });
  });

  it('records while the attempt is running, ignores after the deadline', async () => {
    repo.getExam.mockResolvedValue(ex);
    repo.getParticipant.mockResolvedValue({ started_at: new Date(Date.now() - 5 * 60000) } as any);
    await examService.recordEvent('s1', 'e1', 'tab_hidden');
    expect(repo.addExamEvent).toHaveBeenCalledWith('e1', 's1', 'tab_hidden');

    repo.addExamEvent.mockClear();
    repo.getParticipant.mockResolvedValue({ started_at: new Date(Date.now() - 90 * 60000) } as any);
    await examService.recordEvent('s1', 'e1', 'tab_hidden');
    expect(repo.addExamEvent).not.toHaveBeenCalled();
  });
});
