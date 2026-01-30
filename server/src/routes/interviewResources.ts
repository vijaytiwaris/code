/**
 * Interview Resources Routes
 * 
 * API routes for interview resources
 */

import { Router } from 'express';
import { interviewResourceController } from '@/controllers/interviewResourceController';

const router = Router();

// GET /api/interview-resources/companies/:companyId/guides - Get company guides
router.get('/companies/:companyId/guides', interviewResourceController.getCompanyGuides);

// GET /api/interview-resources/technical-tips - Get technical tips
router.get('/technical-tips', interviewResourceController.getTechnicalTips);

// GET /api/interview-resources/system-design - Get system design basics
router.get('/system-design', interviewResourceController.getSystemDesignBasics);

// GET /api/interview-resources/behavioral - Get behavioral tips
router.get('/behavioral', interviewResourceController.getBehavioralTips);

// GET /api/interview-resources/practice-materials - Get practice materials
router.get('/practice-materials', interviewResourceController.getPracticeMaterials);

export default router;



