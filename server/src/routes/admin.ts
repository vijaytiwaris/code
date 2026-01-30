/**
 * Admin Routes
 * 
 * API routes for admin panel
 */

import { Router } from 'express';
import { adminController } from '@/controllers/adminController';
import { authenticate } from '@/middleware/auth';
import { requireAdmin, requireAdminRole } from '@/middleware/adminAuth';

const router = Router();

// All routes require authentication and admin access
router.use(authenticate);
router.use(requireAdmin);

// Admin User Management (super_admin only)
router.get('/admins', requireAdminRole('super_admin'), adminController.getAllAdmins);
router.get('/admins/:id', requireAdminRole('super_admin'), adminController.getAdminById);
router.post('/admins', requireAdminRole('super_admin'), adminController.createAdmin);
router.put('/admins/:id/role', requireAdminRole('super_admin'), adminController.updateAdminRole);

// System Config Management
router.get('/config', adminController.getAllConfigs);
router.get('/config/:key', adminController.getConfigByKey);
router.put('/config/:key', adminController.updateConfig);

// Content Moderation
router.get('/reports', adminController.getReports);
router.get('/reports/:id', adminController.getReportById);
router.put('/reports/:id/status', adminController.updateReportStatus);
router.put('/reports/:id/assign', adminController.assignReport);

// User Management
router.get('/users/:userId/warnings', adminController.getUserWarnings);
router.post('/users/:userId/warn', adminController.createWarning);
router.post('/users/:userId/suspend', requireAdminRole('super_admin', 'admin'), adminController.suspendUser);
router.post('/users/:userId/ban', requireAdminRole('super_admin', 'admin'), adminController.banUser);

// Analytics & Monitoring
router.get('/dashboard/stats', adminController.getDashboardStats);

export default router;
