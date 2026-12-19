/**
 * Hiring Routes
 *
 * /api/hiring/company/*   company portal (account type `business`)
 * /api/hiring/me/*        student: exam invites, talent opt-in, company requests
 * /api/hiring/admin/*     admin: company verification
 */

import { Router, Response, NextFunction } from 'express';
import { hiringController } from '@/controllers/hiringController';
import { authenticate } from '@/middleware/auth';
import { requireAdmin } from '@/middleware/adminAuth';
import { sendForbidden } from '@/utils/response';
import { RequestWithUser } from '@/types/common';

const router = Router();

router.use(authenticate);

const requireBusiness = (req: RequestWithUser, res: Response, next: NextFunction): void => {
  if (req.user?.role !== 'business') {
    sendForbidden(res, 'Company account required');
    return;
  }
  next();
};

// ---- company portal
router.get('/company/me', requireBusiness, hiringController.getCompany);
router.put('/company/me', requireBusiness, hiringController.updateCompany);
router.get('/company/exams', requireBusiness, hiringController.listExams);
router.post('/company/exams', requireBusiness, hiringController.createExam);
router.get('/company/exams/:id', requireBusiness, hiringController.getExam);
router.post('/company/exams/:id/invites', requireBusiness, hiringController.inviteStudents);
router.get('/company/exams/:id/results', requireBusiness, hiringController.getResults);
router.post('/company/exams/:id/finalize', requireBusiness, hiringController.finalizeExam);
router.get('/company/talent', requireBusiness, hiringController.searchTalent);
router.get('/company/interests', requireBusiness, hiringController.listInterests);
router.post('/company/interests', requireBusiness, hiringController.expressInterest);

// ---- student
router.get('/me/invites', hiringController.myInvites);
router.post('/me/exams/:id/start', hiringController.startExam);
router.get('/me/exams/:id', hiringController.playExam);
router.post('/me/exams/:id/events', hiringController.examEvent);
router.get('/me/talent-profile', hiringController.getTalentProfile);
router.put('/me/talent-profile', hiringController.updateTalentProfile);
router.get('/me/interests', hiringController.myInterests);
router.post('/me/interests/:id/respond', hiringController.respondToInterest);

// ---- admin
router.get('/admin/companies', requireAdmin, hiringController.listCompanies);
router.put('/admin/companies/:id/verify', requireAdmin, hiringController.verifyCompany);

export { router as hiringRoutes };
