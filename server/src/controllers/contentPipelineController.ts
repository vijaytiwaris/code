/**
 * Content Pipeline Controller
 * Handlers for content generation, validation, review queue, inventory and health
 */

import { Request, Response } from 'express';
import { contentPipelineService } from '@/services/contentPipelineService';
import { contentPipelineRepository } from '@/repositories/contentPipelineRepository';
import logger from '@/utils/logger';

export class ContentPipelineController {
  /**
   * POST /api/content-pipeline/generate
   * Trigger manual generation of a problem
   */
  async triggerGeneration(req: Request, res: Response): Promise<void> {
    try {
      const { categoryId, difficultyLevel = 'Medium', template = 'classic' } = req.body;

      const result = await contentPipelineService.executeJob({
        categoryId,
        difficultyLevel,
        template,
      });

      res.status(200).json({
        success: true,
        data: result,
        message: 'Problem generation pipeline completed',
      });
    } catch (error: any) {
      logger.error('Trigger generation error:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Content generation failed',
      });
    }
  }

  /**
   * GET /api/content-pipeline/runs
   * List recent generation runs
   */
  async getRuns(req: Request, res: Response): Promise<void> {
    try {
      const limit = parseInt(req.query.limit as string) || 20;
      const runs = await contentPipelineRepository.listGenerationRuns(limit);
      res.status(200).json({
        success: true,
        data: runs,
        message: 'Generation runs fetched successfully',
      });
    } catch (error: any) {
      logger.error('Get generation runs error:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to fetch generation runs',
      });
    }
  }

  /**
   * GET /api/content-pipeline/runs/:id
   * Get single run details
   */
  async getRunById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const run = await contentPipelineRepository.getGenerationRun(id);
      if (!run) {
        res.status(404).json({ success: false, message: 'Run not found' });
        return;
      }
      res.status(200).json({
        success: true,
        data: run,
      });
    } catch (error: any) {
      logger.error('Get run by ID error:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to fetch run',
      });
    }
  }

  /**
   * GET /api/content-pipeline/inventory
   * Get category inventory vs targets
   */
  async getInventory(req: Request, res: Response): Promise<void> {
    try {
      const inventory = await contentPipelineRepository.getInventoryCounts();
      res.status(200).json({
        success: true,
        data: inventory,
        message: 'Inventory counts fetched successfully',
      });
    } catch (error: any) {
      logger.error('Get inventory error:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to fetch inventory',
      });
    }
  }

  /**
   * GET /api/content-pipeline/health
   * Content health report & budget utilization
   */
  async getHealth(req: Request, res: Response): Promise<void> {
    try {
      const health = await contentPipelineService.getContentHealth();
      res.status(200).json({
        success: true,
        data: health,
        message: 'Content health status fetched successfully',
      });
    } catch (error: any) {
      logger.error('Get content health error:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to fetch content health',
      });
    }
  }

  /**
   * GET /api/content-pipeline/review-queue
   * Get problems in needs_review or draft status
   */
  async getReviewQueue(req: Request, res: Response): Promise<void> {
    try {
      const statusFilter = req.query.status as string;
      const problems = await contentPipelineRepository.getProblemsPendingReview(statusFilter);
      res.status(200).json({
        success: true,
        data: problems,
        message: 'Review queue fetched successfully',
      });
    } catch (error: any) {
      logger.error('Get review queue error:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to fetch review queue',
      });
    }
  }

  /**
   * POST /api/content-pipeline/review/:problemId
   * Admin approves, rejects, edits, or regenerates a problem
   */
  async submitReviewAction(req: Request, res: Response): Promise<void> {
    try {
      const { problemId } = req.params;
      const { action, notes } = req.body;
      const reviewerId = (req as any).user?.id || '00000000-0000-0000-0000-000000000000';

      if (!['approve', 'reject', 'edit', 'regenerate'].includes(action)) {
        res.status(400).json({
          success: false,
          message: 'Invalid review action. Must be approve, reject, edit, or regenerate',
        });
        return;
      }

      await contentPipelineService.reviewProblem(problemId, reviewerId, action, notes);

      res.status(200).json({
        success: true,
        message: `Problem review action '${action}' recorded successfully`,
      });
    } catch (error: any) {
      logger.error('Submit review action error:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to submit review action',
      });
    }
  }

  /**
   * POST /api/content-pipeline/plan
   * Trigger planner cycle (computes gaps, optionally dispatches jobs)
   */
  async triggerPlanner(req: Request, res: Response): Promise<void> {
    try {
      const execute = req.body.execute === true;
      const plannedJobs = await contentPipelineService.planGenerationJobs();

      let executedResults: any[] = [];
      if (execute && plannedJobs.length > 0) {
        for (const job of plannedJobs.slice(0, 3)) { // Batch small safe slice
          const res = await contentPipelineService.executeJob(job);
          executedResults.push(res);
        }
      }

      res.status(200).json({
        success: true,
        data: {
          plannedJobs,
          executedResults,
        },
        message: `Planner cycle executed: ${plannedJobs.length} gaps identified`,
      });
    } catch (error: any) {
      logger.error('Trigger planner error:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Planner cycle failed',
      });
    }
  }
}

export const contentPipelineController = new ContentPipelineController();
