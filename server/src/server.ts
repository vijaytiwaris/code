// Server entry point

import { connectDatabase, connectRedis } from '@/config';
import { appConfig } from '@/config/app';
import logger from '@/utils/logger';
import { cacheService } from '@/services/cacheService';

const startServer = async (): Promise<void> => {
  try {
    // Connect to database
    await connectDatabase();
    
    // Connect to Redis (optional - continue even if it fails)
    const redis = await connectRedis();
    if (!redis) {
      logger.warn('Redis is not available. Some features like rate limiting and caching may be limited.');
    }
    
    // Initialize cache service
    await cacheService.initialize();
    
    // Start server
    const app = await import('./app');
    const server = app.default.listen(appConfig.port, appConfig.host, () => {
      logger.info(`Server running on ${appConfig.host}:${appConfig.port}`);
      logger.info(`Environment: ${appConfig.nodeEnv}`);
      logger.info(`API Documentation: http://${appConfig.host}:${appConfig.port}/docs`);
    });

    // Start Content Pipeline Scheduler (Section 8 of docs/ai-content-pipeline.md)
    const { startContentPipelineScheduler, stopContentPipelineScheduler } = await import('./jobs');
    startContentPipelineScheduler();

    // Graceful shutdown
    const gracefulShutdown = (signal: string) => {
      logger.info(`Received ${signal}. Starting graceful shutdown...`);
      stopContentPipelineScheduler();
      
      server.close(() => {
        logger.info('HTTP server closed');
        process.exit(0);
      });
    };

    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));
    
  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();

