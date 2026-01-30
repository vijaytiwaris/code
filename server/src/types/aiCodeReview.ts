/**
 * Types for AI Code Review
 */

export interface CodeSuggestion {
  type: 'quality' | 'performance' | 'readability' | 'best-practice' | 'security' | 'complexity';
  severity: 'low' | 'medium' | 'high';
  line?: number;
  message: string;
  suggestion: string;
  codeSnippet?: string;
}

export interface CodeExplanation {
  overallExplanation: string;
  lineByLine?: {
    line: number;
    explanation: string;
  }[];
  keyConcepts: string[];
  algorithmUsed?: string;
}

export interface ComplexityAnalysis {
  timeComplexity: string;
  spaceComplexity: string;
  analysis: string;
  optimizations?: string[];
}

export interface Hint {
  id: string;
  level: number; // 1, 2, 3 for progressive hints
  hint: string;
  category: 'approach' | 'algorithm' | 'data-structure' | 'edge-case' | 'optimization';
}

export interface CreateCodeReviewData {
  submissionId: string;
  codeQualityScore: number;
  performanceScore: number;
  readabilityScore: number;
  bestPracticesScore: number;
  suggestions: CodeSuggestion[];
  complexityAnalysis: string;
  timeComplexity: string;
  spaceComplexity: string;
}



