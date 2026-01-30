/**
 * Code Visualization Service
 * 
 * API calls for code visualization features
 */

import { apiService } from './api';
import { API_ENDPOINTS } from '@/constants/api';
import {
  ExecutionTrace,
  DataStructureState,
  FlowDiagram,
  VariableState,
  MemoryAllocation,
} from '@/types/codeVisualization';
import { ApiResponse } from '@/types/api';

class CodeVisualizationService {
  /**
   * Generate execution trace
   * POST /api/visualization/execution-trace
   */
  async generateExecutionTrace(
    code: string,
    language: string,
    input: string = ''
  ): Promise<ApiResponse<ExecutionTrace>> {
    return apiService.post(API_ENDPOINTS.VISUALIZATION.EXECUTION_TRACE, {
      code,
      language,
      input,
    });
  }

  /**
   * Visualize data structure
   * POST /api/visualization/data-structure
   */
  async visualizeDataStructure(
    code: string,
    language: string,
    step: number
  ): Promise<ApiResponse<DataStructureState>> {
    return apiService.post(API_ENDPOINTS.VISUALIZATION.DATA_STRUCTURE, {
      code,
      language,
      step,
    });
  }

  /**
   * Generate flow diagram
   * POST /api/visualization/flow-diagram
   */
  async generateFlowDiagram(
    code: string,
    language: string
  ): Promise<ApiResponse<FlowDiagram>> {
    return apiService.post(API_ENDPOINTS.VISUALIZATION.FLOW_DIAGRAM, {
      code,
      language,
    });
  }

  /**
   * Track variable states
   * POST /api/visualization/variable-states
   */
  async trackVariableStates(
    code: string,
    language: string,
    input: string = ''
  ): Promise<ApiResponse<VariableState[]>> {
    return apiService.post(API_ENDPOINTS.VISUALIZATION.VARIABLE_STATES, {
      code,
      language,
      input,
    });
  }

  /**
   * Visualize memory allocation
   * POST /api/visualization/memory-allocation
   */
  async visualizeMemoryAllocation(
    code: string,
    language: string
  ): Promise<ApiResponse<MemoryAllocation>> {
    return apiService.post(API_ENDPOINTS.VISUALIZATION.MEMORY_ALLOCATION, {
      code,
      language,
    });
  }
}

export const codeVisualizationService = new CodeVisualizationService();



