/**
 * Content Pipeline Background Jobs & Scheduler
 * Section 8 of docs/ai-content-pipeline.md
 * 
 * Jobs:
 * - planner: Every 6 hours - evaluates inventory gaps and triggers generation
 * - content-health: Daily - inventory report and alert checks
 */

import { contentPipelineService } from '@/services/contentPipelineService';
import logger from '@/utils/logger';

let plannerTimer: NodeJS.Timeout | null = null;
let healthTimer: NodeJS.Timeout | null = null;

export const startContentPipelineScheduler = (): void => {
  logger.info('Initializing AI Content Pipeline scheduler...');

  // 1. Initial health and inventory check on startup
  contentPipelineService.getContentHealth().then((health) => {
    logger.info(`AI Content Pipeline Health: [${health.status.toUpperCase()}]. Total published: ${health.totalPublished}, Needs review: ${health.totalNeedsReview}`);
    if (health.alerts.length > 0) {
      logger.warn(`AI Content Pipeline Alerts: ${health.alerts.join(' | ')}`);
    }
  }).catch((err) => {
    logger.warn('Initial content pipeline health check error:', err);
  });

  // 2. Schedule Planner (Every 6 hours = 6 * 60 * 60 * 1000 ms)
  const SIX_HOURS_MS = 6 * 60 * 60 * 1000;
  plannerTimer = setInterval(async () => {
    try {
      logger.info('Running scheduled content pipeline planner...');
      const plannedJobs = await contentPipelineService.planGenerationJobs();
      if (plannedJobs.length > 0) {
        // Run first job from the gap batch safely
        const job = plannedJobs[0];
        logger.info(`Scheduled job dispatching: ${job.categoryName} (${job.difficultyLevel})`);
        await contentPipelineService.executeJob(job);
      }
    } catch (error) {
      logger.error('Error during scheduled planner job:', error);
    }
  }, SIX_HOURS_MS);

  // 3. Schedule Content Health (Every 24 hours = 24 * 60 * 60 * 1000 ms)
  const TWENTY_FOUR_HOURS_MS = 24 * 60 * 60 * 1000;
  healthTimer = setInterval(async () => {
    try {
      logger.info('Running daily content health inspection...');
      const health = await contentPipelineService.getContentHealth();
      if (health.status !== 'healthy') {
        logger.warn(`Daily Content Health Warning [${health.status}]: ${health.alerts.join('; ')}`);
      }
    } catch (error) {
      logger.error('Error during daily content health check:', error);
    }
  }, TWENTY_FOUR_HOURS_MS);

  logger.info('AI Content Pipeline scheduler running (Planner every 6h, Health daily).');
};

export const stopContentPipelineScheduler = (): void => {
  if (plannerTimer) clearInterval(plannerTimer);
  if (healthTimer) clearInterval(healthTimer);
  logger.info('AI Content Pipeline scheduler stopped.');
};
