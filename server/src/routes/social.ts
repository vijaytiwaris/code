/**
 * Social Routes
 * 
 * API routes for social features
 */

import { Router } from 'express';
import { socialController } from '@/controllers/socialController';
import { authenticate } from '@/middleware/auth';

const router = Router();

// All routes require authentication
router.use(authenticate);

// Friends routes
router.get('/friends', socialController.getFriends);
router.get('/friends/requests', socialController.getFriendRequests);
router.post('/friends/:friendId/request', socialController.sendFriendRequest);
router.post('/friends/:requestId/accept', socialController.acceptFriendRequest);
router.delete('/friends/:friendId', socialController.removeFriend);

// Teams routes
router.get('/teams', socialController.getTeams);
router.post('/teams', socialController.createTeam);
router.get('/teams/:id', socialController.getTeamDetails);
router.post('/teams/:id/join', socialController.joinTeam);
router.post('/teams/join-by-code', socialController.joinTeamByCode);
router.delete('/teams/:id/leave', socialController.leaveTeam);
router.get('/teams/:id/members', socialController.getTeamMembers);

export default router;



