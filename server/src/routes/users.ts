// User routes

import { Router } from 'express';
import { userController } from '@/controllers/userController';
import { authenticate, authorize } from '@/middleware/auth';
import { validateBody, validateParams } from '@/middleware/validation';
import { updateProfileSchema, objectIdSchema } from '@/validators/userValidators';

const router = Router();

// Apply authentication to all user routes
router.use(authenticate);

// GET /api/v1/users/profile
router.get('/profile', userController.getProfile);

// PUT /api/v1/users/profile
router.put('/profile', validateBody(updateProfileSchema), userController.updateProfile);

// POST /api/v1/users/change-password
router.post('/change-password', userController.changePassword);

// POST /api/v1/users/avatar
router.post('/avatar', userController.uploadAvatar);

// GET /api/v1/users (Admin only)
router.get('/', authorize('admin'), userController.getUsers);

// GET /api/v1/users/:id (Admin only)
router.get('/:id', authorize('admin'), validateParams(objectIdSchema), userController.getUserById);

// PUT /api/v1/users/:id (Admin only)
router.put('/:id', authorize('admin'), validateParams(objectIdSchema), userController.updateUser);

// DELETE /api/v1/users/:id (Admin only)
router.delete('/:id', authorize('admin'), validateParams(objectIdSchema), userController.deleteUser);

export { router as userRoutes };

