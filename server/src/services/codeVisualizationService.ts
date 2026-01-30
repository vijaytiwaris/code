/**
 * Code Visualization Service - Business Logic Layer
 * 
 * Handles code execution tracing, data structure visualization, flow diagrams, and memory allocation
 */

import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';
import {
  ExecutionTrace,
  ExecutionStep,
  VariableState,
  CallStackFrame,
  DataStructureState,
  DataStructure,
  FlowDiagram,
  FlowNode,
  FlowEdge,
  MemoryAllocation,
  MemoryBlock,
  GenerateExecutionTraceData,
  VisualizeDataStructureData,
  GenerateFlowDiagramData,
  TrackVariableStatesData,
  VisualizeMemoryAllocationData,
} from '@/types/codeVisualization';

class CodeVisualizationService {
  /**
   * Generate execution trace for code
   */
  async generateExecutionTrace(data: GenerateExecutionTraceData): Promise<ExecutionTrace> {
    try {
      const { code, language, input } = data;
      
      // Parse code and execute step-by-step
      const steps = await this.executeStepByStep(code, language, input);
      
      // Calculate execution metrics
      const executionTime = steps.reduce((sum, step) => sum + (step.timestamp || 0), 0);
      const memoryUsage = this.calculateMemoryUsage(steps);

      return {
        steps,
        totalSteps: steps.length,
        executionTime,
        memoryUsage,
      };
    } catch (error: any) {
      logger.error('Generate execution trace error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to generate execution trace',
      };
    }
  }

  /**
   * Visualize data structure at a specific step
   */
  async visualizeDataStructure(data: VisualizeDataStructureData): Promise<DataStructureState> {
    try {
      const { code, language, step } = data;
      
      // Analyze code to identify data structures
      const structure = await this.identifyDataStructure(code, language, step);
      const operations = this.extractOperations(code, language, step);

      return {
        step,
        structure,
        operations,
      };
    } catch (error: any) {
      logger.error('Visualize data structure error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to visualize data structure',
      };
    }
  }

  /**
   * Generate flow diagram from code
   */
  async generateFlowDiagram(data: GenerateFlowDiagramData): Promise<FlowDiagram> {
    try {
      const { code, language } = data;
      
      // Parse code to extract control flow
      const nodes = this.extractFlowNodes(code, language);
      const edges = this.extractFlowEdges(code, language, nodes);
      const entryPoint = nodes.find(n => n.type === 'start')?.id || nodes[0]?.id || '';
      const exitPoints = nodes.filter(n => n.type === 'end').map(n => n.id);

      return {
        nodes,
        edges,
        entryPoint,
        exitPoints,
      };
    } catch (error: any) {
      logger.error('Generate flow diagram error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to generate flow diagram',
      };
    }
  }

  /**
   * Track variable states throughout execution
   */
  async trackVariableStates(data: TrackVariableStatesData): Promise<VariableState[]> {
    try {
      const { code, language, input } = data;
      
      // Execute code and track variable changes
      const trace = await this.generateExecutionTrace({ code, language, input });
      
      // Extract all unique variable states
      const variableMap = new Map<string, VariableState>();
      
      trace.steps.forEach(step => {
        step.variables.forEach(variable => {
          const key = `${variable.name}_${variable.scope}_${variable.lineNumber}`;
          if (!variableMap.has(key) || step.stepNumber > (variableMap.get(key) as any).lastStep) {
            variableMap.set(key, variable);
            (variableMap.get(key) as any).lastStep = step.stepNumber;
          }
        });
      });

      return Array.from(variableMap.values());
    } catch (error: any) {
      logger.error('Track variable states error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to track variable states',
      };
    }
  }

  /**
   * Visualize memory allocation
   */
  async visualizeMemoryAllocation(data: VisualizeMemoryAllocationData): Promise<MemoryAllocation> {
    try {
      const { code, language } = data;
      
      // Simulate memory allocation
      const trace = await this.generateExecutionTrace({ code, language, input: '' });
      
      const heap: MemoryBlock[] = [];
      const stack: CallStackFrame[] = [];
      let totalMemory = 0;
      let peakMemory = 0;

      trace.steps.forEach(step => {
        // Track heap allocations
        step.variables.forEach(variable => {
          const size = this.estimateMemorySize(variable.value, variable.type);
          heap.push({
            address: `0x${Math.random().toString(16).substr(2, 8)}`,
            size,
            type: variable.type,
            value: variable.value,
            allocated: true,
          });
          totalMemory += size;
        });

        // Track stack (call stack)
        if (step.callStack.length > 0) {
          stack.push(...step.callStack);
        }

        peakMemory = Math.max(peakMemory, totalMemory);
      });

      return {
        step: trace.steps.length,
        heap,
        stack,
        totalMemory,
        peakMemory,
      };
    } catch (error: any) {
      logger.error('Visualize memory allocation error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to visualize memory allocation',
      };
    }
  }

  /**
   * Execute code step-by-step (simplified implementation)
   */
  private async executeStepByStep(code: string, language: string, input: string): Promise<ExecutionStep[]> {
    const steps: ExecutionStep[] = [];
    const lines = code.split('\n');
    let variables: Map<string, VariableState> = new Map();
    let callStack: CallStackFrame[] = [];
    let stepNumber = 0;

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line || line.startsWith('//') || line.startsWith('#')) continue;

      stepNumber++;
      
      // Extract variables from line
      const lineVariables = this.extractVariablesFromLine(line, i + 1, language);
      lineVariables.forEach(v => {
        variables.set(v.name, v);
      });

      // Update call stack
      if (line.includes('function') || line.includes('def ') || line.includes('(')) {
        const functionName = this.extractFunctionName(line, language);
        if (functionName) {
          callStack.push({
            functionName,
            lineNumber: i + 1,
            variables: Array.from(variables.values()),
          });
        }
      }

      // Check for return statement
      if (line.includes('return')) {
        callStack.pop();
      }

      steps.push({
        stepNumber,
        lineNumber: i + 1,
        code: line,
        variables: Array.from(variables.values()),
        callStack: [...callStack],
        timestamp: stepNumber * 10, // Simulated timestamp
      });
    }

    return steps;
  }

  /**
   * Extract variables from a line of code
   */
  private extractVariablesFromLine(line: string, lineNumber: number, language: string): VariableState[] {
    const variables: VariableState[] = [];

    // Simple pattern matching for variable assignments
    const assignmentPatterns = [
      /(\w+)\s*=\s*([^;]+)/, // Python/JavaScript: x = value
      /(\w+)\s*=\s*([^;]+);/, // Java/C++: x = value;
      /let\s+(\w+)\s*=\s*([^;]+)/, // JavaScript: let x = value
      /const\s+(\w+)\s*=\s*([^;]+)/, // JavaScript: const x = value
      /var\s+(\w+)\s*=\s*([^;]+)/, // JavaScript: var x = value
    ];

    for (const pattern of assignmentPatterns) {
      const match = line.match(pattern);
      if (match) {
        const name = match[1];
        const valueStr = match[2].trim();
        const value = this.parseValue(valueStr);
        const type = this.inferType(value);

        variables.push({
          name,
          value,
          type,
          scope: 'local',
          lineNumber,
        });
      }
    }

    return variables;
  }

  /**
   * Parse a value string to actual value
   */
  private parseValue(valueStr: string): any {
    // Try to parse as number
    if (/^-?\d+$/.test(valueStr)) {
      return parseInt(valueStr, 10);
    }
    if (/^-?\d+\.\d+$/.test(valueStr)) {
      return parseFloat(valueStr);
    }
    // Try to parse as boolean
    if (valueStr === 'true' || valueStr === 'True') return true;
    if (valueStr === 'false' || valueStr === 'False') return false;
    // Try to parse as array
    if (valueStr.startsWith('[') && valueStr.endsWith(']')) {
      try {
        return JSON.parse(valueStr);
      } catch {
        return valueStr;
      }
    }
    // Try to parse as object
    if (valueStr.startsWith('{') && valueStr.endsWith('}')) {
      try {
        return JSON.parse(valueStr);
      } catch {
        return valueStr;
      }
    }
    // String (remove quotes)
    if ((valueStr.startsWith('"') && valueStr.endsWith('"')) ||
        (valueStr.startsWith("'") && valueStr.endsWith("'"))) {
      return valueStr.slice(1, -1);
    }
    return valueStr;
  }

  /**
   * Infer type from value
   */
  private inferType(value: any): string {
    if (Array.isArray(value)) return 'array';
    if (typeof value === 'object' && value !== null) return 'object';
    return typeof value;
  }

  /**
   * Extract function name from line
   */
  private extractFunctionName(line: string, language: string): string | null {
    const patterns = [
      /function\s+(\w+)\s*\(/,
      /def\s+(\w+)\s*\(/,
      /(\w+)\s*:\s*function/,
    ];

    for (const pattern of patterns) {
      const match = line.match(pattern);
      if (match) return match[1];
    }

    return null;
  }

  /**
   * Calculate memory usage from execution steps
   */
  private calculateMemoryUsage(steps: ExecutionStep[]): number {
    let totalMemory = 0;
    const variableSizes = new Map<string, number>();

    steps.forEach(step => {
      step.variables.forEach(variable => {
        const key = variable.name;
        const size = this.estimateMemorySize(variable.value, variable.type);
        if (!variableSizes.has(key) || size > (variableSizes.get(key) || 0)) {
          variableSizes.set(key, size);
        }
      });
    });

    variableSizes.forEach(size => {
      totalMemory += size;
    });

    return totalMemory;
  }

  /**
   * Estimate memory size of a value
   */
  private estimateMemorySize(value: any, type: string): number {
    if (type === 'number') return 8; // 8 bytes for number
    if (type === 'boolean') return 1; // 1 byte for boolean
    if (type === 'string') return (value as string).length * 2; // 2 bytes per character
    if (type === 'array') {
      return (value as any[]).reduce((sum, item) => sum + this.estimateMemorySize(item, typeof item), 0);
    }
    if (type === 'object') {
      return Object.keys(value).length * 16; // Rough estimate
    }
    return 8; // Default
  }

  /**
   * Identify data structure from code
   */
  private async identifyDataStructure(code: string, language: string, step: number): Promise<DataStructure> {
    // Analyze code to identify data structures
    const lines = code.split('\n');
    const relevantCode = lines.slice(0, Math.min(step, lines.length)).join('\n');

    // Check for array operations
    if (relevantCode.includes('[]') || relevantCode.includes('Array') || relevantCode.includes('list')) {
      const arrayData = this.extractArrayData(relevantCode);
      return {
        type: 'array',
        data: arrayData,
        metadata: { size: arrayData.length },
      };
    }

    // Check for tree operations
    if (relevantCode.includes('TreeNode') || relevantCode.includes('Node') || relevantCode.includes('tree')) {
      return {
        type: 'tree',
        data: {},
        metadata: { nodes: [], root: null },
      };
    }

    // Check for graph operations
    if (relevantCode.includes('Graph') || relevantCode.includes('graph')) {
      return {
        type: 'graph',
        data: {},
        metadata: { nodes: [], edges: [] },
      };
    }

    // Default to array
    return {
      type: 'array',
      data: [],
      metadata: { size: 0 },
    };
  }

  /**
   * Extract array data from code
   */
  private extractArrayData(code: string): any[] {
    // Try to find array literals
    const arrayPattern = /\[([^\]]*)\]/;
    const match = code.match(arrayPattern);
    if (match) {
      try {
        return JSON.parse(match[0]);
      } catch {
        return [];
      }
    }
    return [];
  }

  /**
   * Extract operations from code
   */
  private extractOperations(code: string, language: string, step: number): string[] {
    const lines = code.split('\n');
    const relevantCode = lines.slice(0, Math.min(step, lines.length));
    const operations: string[] = [];

    relevantCode.forEach(line => {
      if (line.includes('.append(') || line.includes('.push(')) operations.push('append');
      if (line.includes('.pop(') || line.includes('.remove(')) operations.push('remove');
      if (line.includes('.sort(')) operations.push('sort');
      if (line.includes('.reverse(')) operations.push('reverse');
      if (line.includes('.insert(')) operations.push('insert');
    });

    return operations;
  }

  /**
   * Extract flow nodes from code
   */
  private extractFlowNodes(code: string, language: string): FlowNode[] {
    const nodes: FlowNode[] = [];
    const lines = code.split('\n');
    let nodeId = 0;

    // Entry point
    nodes.push({
      id: `node_${nodeId++}`,
      type: 'start',
      label: 'Start',
      lineNumber: 1,
    });

    lines.forEach((line, index) => {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('//') || trimmed.startsWith('#')) return;

      if (trimmed.includes('if ') || trimmed.includes('if(')) {
        nodes.push({
          id: `node_${nodeId++}`,
          type: 'decision',
          label: this.extractCondition(trimmed),
          code: trimmed,
          lineNumber: index + 1,
        });
      } else if (trimmed.includes('for ') || trimmed.includes('while ') || trimmed.includes('for(') || trimmed.includes('while(')) {
        nodes.push({
          id: `node_${nodeId++}`,
          type: 'loop',
          label: this.extractLoopCondition(trimmed),
          code: trimmed,
          lineNumber: index + 1,
        });
      } else if (trimmed.includes('return')) {
        nodes.push({
          id: `node_${nodeId++}`,
          type: 'end',
          label: 'Return',
          code: trimmed,
          lineNumber: index + 1,
        });
      } else {
        nodes.push({
          id: `node_${nodeId++}`,
          type: 'process',
          label: trimmed.substring(0, 50),
          code: trimmed,
          lineNumber: index + 1,
        });
      }
    });

    // Exit point if no return found
    if (!nodes.some(n => n.type === 'end')) {
      nodes.push({
        id: `node_${nodeId++}`,
        type: 'end',
        label: 'End',
        lineNumber: lines.length,
      });
    }

    return nodes;
  }

  /**
   * Extract flow edges from code
   */
  private extractFlowEdges(code: string, language: string, nodes: FlowNode[]): FlowEdge[] {
    const edges: FlowEdge[] = [];
    
    for (let i = 0; i < nodes.length - 1; i++) {
      const currentNode = nodes[i];
      const nextNode = nodes[i + 1];

      if (currentNode.type === 'decision') {
        // Decision nodes have two edges: true and false
        edges.push({
          id: `edge_${i}_true`,
          source: currentNode.id,
          target: nextNode.id,
          label: 'True',
        });
        // Find else branch if exists
        const elseNode = nodes.find(n => n.lineNumber && n.lineNumber === (currentNode.lineNumber || 0) + 1);
        if (elseNode) {
          edges.push({
            id: `edge_${i}_false`,
            source: currentNode.id,
            target: elseNode.id,
            label: 'False',
          });
        }
      } else if (currentNode.type === 'loop') {
        // Loop nodes have back edge
        edges.push({
          id: `edge_${i}_next`,
          source: currentNode.id,
          target: nextNode.id,
          label: 'Continue',
        });
        // Find loop end
        const loopEnd = nodes.find(n => n.lineNumber && n.lineNumber! > (currentNode.lineNumber || 0));
        if (loopEnd) {
          edges.push({
            id: `edge_${i}_back`,
            source: loopEnd.id,
            target: currentNode.id,
            label: 'Loop',
          });
        }
      } else {
        edges.push({
          id: `edge_${i}`,
          source: currentNode.id,
          target: nextNode.id,
        });
      }
    }

    return edges;
  }

  /**
   * Extract condition from if statement
   */
  private extractCondition(line: string): string {
    const match = line.match(/if\s*\(?([^)]+)\)?/);
    return match ? match[1].trim() : 'Condition';
  }

  /**
   * Extract loop condition
   */
  private extractLoopCondition(line: string): string {
    const forMatch = line.match(/for\s*\(?([^)]+)\)?/);
    if (forMatch) return `For: ${forMatch[1].trim()}`;
    
    const whileMatch = line.match(/while\s*\(?([^)]+)\)?/);
    if (whileMatch) return `While: ${whileMatch[1].trim()}`;
    
    return 'Loop';
  }
}

export const codeVisualizationService = new CodeVisualizationService();



