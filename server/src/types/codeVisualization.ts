/**
 * Types for Code Visualization
 */

export interface ExecutionTrace {
  steps: ExecutionStep[];
  totalSteps: number;
  executionTime: number;
  memoryUsage: number;
}

export interface ExecutionStep {
  stepNumber: number;
  lineNumber: number;
  code: string;
  variables: VariableState[];
  callStack: CallStackFrame[];
  output?: string;
  error?: string;
  timestamp: number;
}

export interface VariableState {
  name: string;
  value: any;
  type: string;
  scope: string;
  lineNumber: number;
}

export interface CallStackFrame {
  functionName: string;
  lineNumber: number;
  variables: VariableState[];
}

export interface DataStructureState {
  step: number;
  structure: DataStructure;
  operations: string[];
}

export interface DataStructure {
  type: 'array' | 'tree' | 'graph' | 'hashmap' | 'stack' | 'queue' | 'linkedlist';
  data: any;
  metadata?: {
    nodes?: any[];
    edges?: any[];
    root?: any;
    size?: number;
  };
}

export interface FlowDiagram {
  nodes: FlowNode[];
  edges: FlowEdge[];
  entryPoint: string;
  exitPoints: string[];
}

export interface FlowNode {
  id: string;
  type: 'start' | 'process' | 'decision' | 'loop' | 'end';
  label: string;
  code?: string;
  lineNumber?: number;
}

export interface FlowEdge {
  id: string;
  source: string;
  target: string;
  label?: string;
  condition?: string;
}

export interface MemoryAllocation {
  step: number;
  heap: MemoryBlock[];
  stack: CallStackFrame[];
  totalMemory: number;
  peakMemory: number;
}

export interface MemoryBlock {
  address: string;
  size: number;
  type: string;
  value: any;
  allocated: boolean;
}

export interface GenerateExecutionTraceData {
  code: string;
  language: string;
  input: string;
}

export interface VisualizeDataStructureData {
  code: string;
  language: string;
  step: number;
}

export interface GenerateFlowDiagramData {
  code: string;
  language: string;
}

export interface TrackVariableStatesData {
  code: string;
  language: string;
  input: string;
}

export interface VisualizeMemoryAllocationData {
  code: string;
  language: string;
}



