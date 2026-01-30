/**
 * Code Visualization Routes
 * 
 * API routes for code visualization features
 */

import { Router } from 'express';
import { codeVisualizationController } from '@/controllers/codeVisualizationController';

const router = Router();

// POST /api/visualization/execution-trace - Generate execution trace
router.post('/execution-trace', codeVisualizationController.generateExecutionTrace);

// POST /api/visualization/data-structure - Visualize data structure
router.post('/data-structure', codeVisualizationController.visualizeDataStructure);

// POST /api/visualization/flow-diagram - Generate flow diagram
router.post('/flow-diagram', codeVisualizationController.generateFlowDiagram);

// POST /api/visualization/variable-states - Track variable states
router.post('/variable-states', codeVisualizationController.trackVariableStates);

// POST /api/visualization/memory-allocation - Visualize memory allocation
router.post('/memory-allocation', codeVisualizationController.visualizeMemoryAllocation);

export default router;



