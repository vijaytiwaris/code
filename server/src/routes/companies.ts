/**
 * Company Routes
 * 
 * API routes for company-wise question sets
 */

import { Router } from 'express';
import { companyController } from '@/controllers/companyController';
import { authenticate } from '@/middleware/auth';

const router = Router();

// GET /api/companies - Get all companies (public)
router.get('/', companyController.getAll);

// GET /api/companies/:id - Get company details (public)
router.get('/:id', companyController.getById);

// GET /api/companies/:id/problems - Get company problems (public)
router.get('/:id/problems', companyController.getProblems);

// Protected routes (require authentication)
router.use(authenticate);

// GET /api/companies/:id/stats - Get user company stats
router.get('/:id/stats', companyController.getStats);

// GET /api/companies/:id/progress - Get company progress
router.get('/:id/progress', companyController.getProgress);

export default router;

