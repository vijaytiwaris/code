import { submissionController } from '@/controllers/submissionController';
import { submissionService } from '@/services/submissionService';
import { submissionTestResultRepository } from '@/repositories/submissionTestResultRepository';

const makeRes = () => {
  const res: any = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
};

const student: any = { id: 'me', role: 'student' };
const theirs: any = { id: 's1', userId: 'someone-else', codeContent: 'secret' };

describe('submission privacy', () => {
  beforeEach(() => jest.restoreAllMocks());

  it('lists only the caller’s submissions, ignoring a userId in the query', async () => {
    const spy = jest.spyOn(submissionService, 'getUserSubmissions').mockResolvedValue([]);
    await submissionController.getAll({ user: student, query: { userId: 'someone-else' } } as any, makeRes());
    expect(spy).toHaveBeenCalledWith('me', expect.objectContaining({ userId: 'me' }));
  });

  it('hides another user’s submission and its test results', async () => {
    jest.spyOn(submissionService, 'getSubmissionById').mockResolvedValue(theirs);
    const results = jest.spyOn(submissionTestResultRepository, 'getBySubmissionId');
    for (const handler of [submissionController.getById, submissionController.getTestResults]) {
      const res = makeRes();
      await handler({ user: student, params: { id: 's1' } } as any, res);
      expect(res.status).toHaveBeenCalledWith(404);
    }
    expect(results).not.toHaveBeenCalled();
  });

  it('refuses another user’s history and filters a problem’s submissions', async () => {
    const res = makeRes();
    await submissionController.getByUserId({ user: student, params: { userId: 'someone-else' }, query: {} } as any, res);
    expect(res.status).toHaveBeenCalledWith(403);

    jest.spyOn(submissionService, 'getProblemSubmissions').mockResolvedValue([theirs]);
    const list = makeRes();
    await submissionController.getByProblemId({ user: student, params: { problemId: 'p' } } as any, list);
    expect(JSON.stringify(list.json.mock.calls[0][0])).not.toContain('secret');
  });
});
