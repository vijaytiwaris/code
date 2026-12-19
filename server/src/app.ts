// Express app configuration

import express from 'express';
import 'express-async-errors';
import cookieParser from 'cookie-parser';
import path from 'path';
import { appConfig } from '@/config/app';
import {
  corsMiddleware,
  helmetMiddleware,
  compressionMiddleware,
  loggingMiddleware,
  requestIdMiddleware,
  errorHandler,
  notFoundHandler,
  generalSanitize,
  csrfProtectionMiddleware,
  csrfErrorHandler,
  performanceMonitoringMiddleware,
} from '@/middleware';
import { userRoutes } from '@/routes/users';
import { healthRoutes } from '@/routes/health';
import usersSchemaRoutes from '@/routes/usersSchema';
import completeAuthRoutes from '@/routes/completeAuth';
import adminRoutes from '@/routes/admin';
import usersProfileRoutes from '@/routes/usersProfile';
import { problemRoutes } from '@/routes/problems';
import { submissionRoutes } from '@/routes/submissions';
import { contestRoutes } from '@/routes/contests';
import { ratingRoutes } from '@/routes/ratings';
import { leaderboardRoutes } from '@/routes/leaderboard';
import { discussionRoutes } from '@/routes/discussions';
import { learningPathRoutes } from '@/routes/learningPaths';
import { dashboardRoutes } from '@/routes/dashboard';
import { profileRoutes } from '@/routes/profile';
import { interviewRoutes } from '@/routes/interviews';
import gamificationRoutes from '@/routes/gamification';
import socialRoutes from '@/routes/social';
import notificationRoutes from '@/routes/notifications';
import systemRoutes from '@/routes/system';
import subscriptionRoutes from '@/routes/subscription';
import topicPracticeRoutes from '@/routes/topicPractice';
import recommendationRoutes from '@/routes/recommendations';
import companyRoutes from '@/routes/companies';
import interviewResourceRoutes from '@/routes/interviewResources';
import aiCodeReviewRoutes from '@/routes/aiCodeReview';
import bugHuntRoutes from '@/routes/bugHunt';
import contentPipelineRoutes from '@/routes/contentPipeline';
import codeVisualizationRoutes from '@/routes/codeVisualization';
import searchRoutes from '@/routes/search';
import { hiringRoutes } from '@/routes/hiring';

const app = express();

// Trust proxy
app.set('trust proxy', 1);

// Middleware
app.use(requestIdMiddleware);
app.use(helmetMiddleware);
app.use(corsMiddleware);
app.use(compressionMiddleware);
app.use(loggingMiddleware);
app.use(performanceMonitoringMiddleware); // Performance monitoring

// Cookie parser (required for CSRF)
app.use(cookieParser(process.env.COOKIE_SECRET || 'your-cookie-secret-key'));

// Body parsers
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Input sanitization (XSS Protection)
app.use(generalSanitize);

// CSRF Protection (optional - only for cookie-based auth or web forms)
// Note: JWT-based APIs don't need CSRF protection (tokens in headers, not cookies)
// Uncomment below if you have cookie-based authentication or web forms:
// app.use(csrfProtectionMiddleware);

// Serve static files (uploaded images) with CORS headers
app.use('/images', (req, res, next) => {
  // Set CORS headers for static files
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') {
    res.sendStatus(200);
    return;
  }
  next();
}, express.static(path.join(process.cwd(), 'images'), {
  setHeaders: (res, filePath) => {
    // Set cache headers for images
    if (filePath.endsWith('.jpg') || filePath.endsWith('.jpeg') || filePath.endsWith('.png') || filePath.endsWith('.gif') || filePath.endsWith('.webp')) {
      res.setHeader('Cache-Control', 'public, max-age=31536000');
    }
  },
}));

// Routes
// Legacy Mongo-era auth API: its tables no longer exist (it answered 500). Real auth is /api/users and /api/auth.
app.use('/api/v1/auth', (_req, res) => {
  res.status(410).json({ success: false, message: 'This endpoint was removed. Use /api/users/login and /api/users/register.' });
});
app.use('/api/v1/users', userRoutes);
app.use('/api/users', usersSchemaRoutes); // New users schema routes
app.use('/api/auth', completeAuthRoutes); // Complete auth routes
app.use('/api/admin', adminRoutes); // Admin routes
app.use('/api/users', usersProfileRoutes); // Users routes
app.use('/api/problems', problemRoutes); // Problems routes
app.use('/api/submissions', submissionRoutes); // Submissions routes
app.use('/api/contests', contestRoutes); // Contests routes
app.use('/api/ratings', ratingRoutes); // Ratings routes
app.use('/api/leaderboard', leaderboardRoutes); // Leaderboard routes
app.use('/api/discussions', discussionRoutes); // Discussions routes
app.use('/api/learning-paths', learningPathRoutes); // Learning paths routes
app.use('/api/dashboard', dashboardRoutes); // Dashboard routes
app.use('/api/profile', profileRoutes); // Profile routes
app.use('/api/interviews', interviewRoutes); // Mock interview routes
app.use('/api/gamification', gamificationRoutes); // Gamification routes
app.use('/api', socialRoutes); // Social routes (friends, teams)
app.use('/api/notifications', notificationRoutes); // Notifications routes
app.use('/api', systemRoutes); // System routes (video solutions, saved searches, API keys, audit logs)
app.use('/api/subscription', subscriptionRoutes); // Subscription routes
app.use('/api/topics', topicPracticeRoutes); // Topic practice routes
app.use('/api/recommendations', recommendationRoutes); // Recommendation routes
app.use('/api/companies', companyRoutes); // Company routes
app.use('/api/interview-resources', interviewResourceRoutes); // Interview resources routes
app.use('/api/ai', aiCodeReviewRoutes); // AI code review routes
app.use('/api/bug-hunt', bugHuntRoutes); // Bug hunt challenge routes
app.use('/api/content-pipeline', contentPipelineRoutes); // AI content pipeline routes
app.use('/api/visualization', codeVisualizationRoutes); // Code visualization routes
app.use('/api/search', searchRoutes); // Search routes
app.use('/api/hiring', hiringRoutes); // Company portal: exams, talent, requests
app.use('/api/discovery', searchRoutes); // Discovery routes (same controller)
app.use('/health', healthRoutes);

// API documentation
if (appConfig.features.swagger) {
  try {
    const swaggerUi = require('swagger-ui-express');
    const swaggerDocument = require('../docs/swagger.json');
    
    app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));
  } catch (error) {
    console.warn('Swagger documentation not found, skipping...');
  }
}

// Error handling
app.use(notFoundHandler);
app.use(errorHandler);

export default app;

