/**
 * Hiring Controller - company portal, student exams and talent opt-in
 */

import { Response } from 'express';
import { hiringService } from '@/services/hiringService';
import { examService } from '@/services/examService';
import { sendSuccess, sendError } from '@/utils/response';
import { HttpStatus, RequestWithUser } from '@/types/common';
import logger from '@/utils/logger';

type Handler = (req: RequestWithUser, res: Response) => Promise<void>;

/** Wrap a handler: authenticated user is guaranteed, service errors keep their status code. */
const handle =
  (name: string, fn: (req: RequestWithUser, userId: string) => Promise<{ data: any; message: string; status?: number }>): Handler =>
  async (req, res) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        sendError(res, 'User not authenticated', HttpStatus.UNAUTHORIZED);
        return;
      }
      const { data, message, status } = await fn(req, userId);
      sendSuccess(res, data, message, status);
    } catch (error: any) {
      if (!error.statusCode) logger.error(`Hiring ${name} error:`, error);
      sendError(res, error.message || 'Request failed', error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

const int = (v: any): number | undefined => {
  const n = parseInt(String(v), 10);
  return Number.isFinite(n) ? n : undefined;
};

class HiringController {
  // ------------------------------------------------------------------ company
  getCompany = handle('getCompany', async (_r, uid) => ({
    data: await hiringService.getMyCompany(uid),
    message: 'Company fetched successfully',
  }));

  updateCompany = handle('updateCompany', async (req, uid) => ({
    data: await hiringService.updateMyCompany(uid, req.body),
    message: 'Company updated successfully',
  }));

  createExam = handle('createExam', async (req, uid) => ({
    data: await hiringService.createExam(uid, req.body),
    message: 'Exam created successfully',
    status: HttpStatus.CREATED,
  }));

  listExams = handle('listExams', async (_r, uid) => ({
    data: await hiringService.listMyExams(uid),
    message: 'Exams fetched successfully',
  }));

  getExam = handle('getExam', async (req, uid) => ({
    data: await hiringService.getExamDetail(uid, req.params.id),
    message: 'Exam fetched successfully',
  }));

  inviteStudents = handle('inviteStudents', async (req, uid) => ({
    data: await hiringService.inviteStudents(uid, req.params.id, req.body?.emails),
    message: 'Invites sent successfully',
  }));

  getResults = handle('getResults', async (req, uid) => ({
    data: await hiringService.getResults(uid, req.params.id),
    message: 'Results fetched successfully',
  }));

  finalizeExam = handle('finalizeExam', async (req, uid) => {
    await hiringService.getExamDetail(uid, req.params.id); // ownership check
    return { data: await examService.finalize(req.params.id), message: 'Exam finalized successfully' };
  });

  searchTalent = handle('searchTalent', async (req, uid) => ({
    data: await hiringService.searchTalent(uid, {
      minSolved: int(req.query.minSolved),
      minPoints: int(req.query.minPoints),
      limit: int(req.query.limit),
      offset: int(req.query.offset),
    }),
    message: 'Talent fetched successfully',
  }));

  expressInterest = handle('expressInterest', async (req, uid) => ({
    data: await hiringService.expressInterest(uid, req.body || {}),
    message: 'Request sent to student',
    status: HttpStatus.CREATED,
  }));

  listInterests = handle('listInterests', async (_r, uid) => ({
    data: await hiringService.listMyInterests(uid),
    message: 'Requests fetched successfully',
  }));

  // ------------------------------------------------------------------ student
  myInvites = handle('myInvites', async (req, _uid) => ({
    data: await examService.listMyInvites(req.user!.email),
    message: 'Invites fetched successfully',
  }));

  startExam = handle('startExam', async (req, uid) => ({
    data: await examService.startExam(uid, req.user!.email, req.params.id),
    message: 'Exam started',
  }));

  playExam = handle('playExam', async (req, uid) => ({
    data: await examService.getPlay(uid, req.params.id),
    message: 'Exam fetched successfully',
  }));

  examEvent = handle('examEvent', async (req, uid) => {
    await examService.recordEvent(uid, req.params.id, String(req.body?.type || ''));
    return { data: { recorded: true }, message: 'Recorded' };
  });

  getTalentProfile = handle('getTalentProfile', async (_r, uid) => ({
    data: await hiringService.getMyTalentProfile(uid),
    message: 'Profile fetched successfully',
  }));

  updateTalentProfile = handle('updateTalentProfile', async (req, uid) => ({
    data: await hiringService.updateMyTalentProfile(uid, req.body || {}),
    message: 'Profile updated successfully',
  }));

  myInterests = handle('myInterests', async (_r, uid) => ({
    data: await hiringService.listInterestsForStudent(uid),
    message: 'Requests fetched successfully',
  }));

  respondToInterest = handle('respondToInterest', async (req, uid) => ({
    data: await hiringService.respondToInterest(uid, req.params.id, Boolean(req.body?.accept)),
    message: req.body?.accept ? 'Request accepted' : 'Request declined',
  }));

  // -------------------------------------------------------------------- admin
  listCompanies = handle('listCompanies', async () => ({
    data: await hiringService.listCompanies(),
    message: 'Companies fetched successfully',
  }));

  verifyCompany = handle('verifyCompany', async (req, uid) => ({
    data: await hiringService.setCompanyVerified(uid, req.params.id, req.body?.verified !== false),
    message: 'Company verification updated',
  }));
}

export const hiringController = new HiringController();
