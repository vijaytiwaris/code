/**
 * Code Visualization Controller - Request/Response Handler
 * 
 * Handles HTTP requests for code visualization endpoints
 */

import { Request, Response } from 'express';
import { codeVisualizationService } from '@/services/codeVisualizationService';
import { sendSuccess, sendError } from '@/utils/response';
import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';

class CodeVisualizationController {
  /**
   * POST /api/visualization/execution-trace - Generate execution trace
   */
  generateExecutionTrace = async (req: Request, res: Response): Promise<void> => {
    try {
      const { code, language, input } = req.body;

      if (!code || !language) {
        sendError(res, 'Missing required fields: code, language', HttpStatus.BAD_REQUEST);
        return;
      }

      const trace = await codeVisualizationService.generateExecutionTrace({
        code,
        language,
        input: input || '',
      });
      sendSuccess(res, trace, 'Execution trace generated successfully');
    } catch (error: any) {
      logger.error('Generate execution trace error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * POST /api/visualization/data-structure - Visualize data structure
   */
  visualizeDataStructure = async (req: Request, res: Response): Promise<void> => {
    try {
      const { code, language, step } = req.body;

      if (!code || !language || step === undefined) {
        sendError(res, 'Missing required fields: code, language, step', HttpStatus.BAD_REQUEST);
        return;
      }

      const state = await codeVisualizationService.visualizeDataStructure({
        code,
        language,
        step,
      });
      sendSuccess(res, state, 'Data structure visualization generated successfully');
    } catch (error: any) {
      logger.error('Visualize data structure error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * POST /api/visualization/flow-diagram - Generate flow diagram
   */
  generateFlowDiagram = async (req: Request, res: Response): Promise<void> => {
    try {
      const { code, language } = req.body;

      if (!code || !language) {
        sendError(res, 'Missing required fields: code, language', HttpStatus.BAD_REQUEST);
        return;
      }

      const diagram = await codeVisualizationService.generateFlowDiagram({
        code,
        language,
      });
      sendSuccess(res, diagram, 'Flow diagram generated successfully');
    } catch (error: any) {
      logger.error('Generate flow diagram error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * POST /api/visualization/variable-states - Track variable states
   */
  trackVariableStates = async (req: Request, res: Response): Promise<void> => {
    try {
      const { code, language, input } = req.body;

      if (!code || !language) {
        sendError(res, 'Missing required fields: code, language', HttpStatus.BAD_REQUEST);
        return;
      }

      const states = await codeVisualizationService.trackVariableStates({
        code,
        language,
        input: input || '',
      });
      sendSuccess(res, states, 'Variable states tracked successfully');
    } catch (error: any) {
      logger.error('Track variable states error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };

  /**
   * POST /api/visualization/memory-allocation - Visualize memory allocation
   */
  visualizeMemoryAllocation = async (req: Request, res: Response): Promise<void> => {
    try {
      const { code, language } = req.body;

      if (!code || !language) {
        sendError(res, 'Missing required fields: code, language', HttpStatus.BAD_REQUEST);
        return;
      }

      const allocation = await codeVisualizationService.visualizeMemoryAllocation({
        code,
        language,
      });
      sendSuccess(res, allocation, 'Memory allocation visualization generated successfully');
    } catch (error: any) {
      logger.error('Visualize memory allocation error:', error);
      sendError(res, error.message, error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR);
    }
  };
}

export const codeVisualizationController = new CodeVisualizationController();



