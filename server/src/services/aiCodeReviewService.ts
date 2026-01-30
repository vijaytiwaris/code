/**
 * AI Code Review Service - Business Logic Layer
 * 
 * Handles AI-powered code review, hints generation, code explanation, and complexity analysis
 */

import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';
import { codeReviewRepository } from '@/repositories/codeReviewRepository';
import { submissionRepository } from '@/repositories/submissionRepository';
import { problemRepository } from '@/repositories/problemRepository';
import { userProblemStatusRepository } from '@/repositories/userProblemStatusRepository';
import { CodeReview } from '@/types/submissions';
import { CodeSuggestion, CodeExplanation, ComplexityAnalysis, Hint, CreateCodeReviewData } from '@/types/aiCodeReview';
import { SupportedLanguage } from '@/types/submissions';

class AICodeReviewService {
  /**
   * Review submitted code using AI
   */
  async reviewCode(
    code: string,
    language: SupportedLanguage,
    problemId: string,
    submissionId?: string
  ): Promise<CodeReview> {
    try {
      // Get problem context
      const problem = await problemRepository.getById(problemId);
      if (!problem) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Problem not found',
        };
      }

      // Generate AI review
      const review = await this.generateAIReview(code, language, problem);

      // Store in database if submission ID provided
      if (submissionId) {
        const reviewData: CreateCodeReviewData = {
          submissionId,
          codeQualityScore: review.codeQualityScore || 0,
          performanceScore: review.performanceScore || 0,
          readabilityScore: review.readabilityScore || 0,
          bestPracticesScore: review.bestPracticesScore || 0,
          suggestions: review.suggestions || [],
          complexityAnalysis: review.complexityAnalysis || '',
          timeComplexity: review.timeComplexity || '',
          spaceComplexity: review.spaceComplexity || '',
        };

        return await codeReviewRepository.create(reviewData);
      }

      return review;
    } catch (error: any) {
      logger.error('Review code error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to review code',
      };
    }
  }

  /**
   * Generate hints for a problem (progressive hints based on attempt count)
   */
  async generateHints(
    problemId: string,
    userCode: string,
    attemptCount: number,
    userId: string
  ): Promise<Hint[]> {
    try {
      // Get problem
      const problem = await problemRepository.getById(problemId);
      if (!problem) {
        throw {
          statusCode: HttpStatus.NOT_FOUND,
          message: 'Problem not found',
        };
      }

      // Get user's problem status for context
      const userStatus = await userProblemStatusRepository.getByUserAndProblem(userId, problemId);

      // Determine hint level based on attempt count
      const hintLevel = Math.min(Math.floor(attemptCount / 2) + 1, 3); // Max 3 levels

      // Generate contextual hints
      const hints = await this.generateContextualHints(problem, userCode, hintLevel, attemptCount);

      return hints;
    } catch (error: any) {
      logger.error('Generate hints error:', error);
      if (error.statusCode) throw error;
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to generate hints',
      };
    }
  }

  /**
   * Explain code using AI
   */
  async explainCode(code: string, language: SupportedLanguage): Promise<CodeExplanation> {
    try {
      return await this.generateCodeExplanation(code, language);
    } catch (error: any) {
      logger.error('Explain code error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to explain code',
      };
    }
  }

  /**
   * Analyze time and space complexity
   */
  async analyzeComplexity(code: string, language: SupportedLanguage): Promise<ComplexityAnalysis> {
    try {
      return await this.generateComplexityAnalysis(code, language);
    } catch (error: any) {
      logger.error('Analyze complexity error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to analyze complexity',
      };
    }
  }

  /**
   * Generate AI review (placeholder - integrate with actual AI service)
   */
  private async generateAIReview(
    code: string,
    language: SupportedLanguage,
    problem: any
  ): Promise<CodeReview> {
    // TODO: Integrate with OpenAI, Anthropic, or custom AI service
    // For now, return a mock review with basic analysis

    const suggestions: CodeSuggestion[] = [];
    
    // Basic code quality checks
    const codeLines = code.split('\n');
    const hasComments = code.includes('//') || code.includes('#') || code.includes('/*');
    const hasLongLines = codeLines.some(line => line.length > 100);
    const hasMagicNumbers = /\b\d{2,}\b/.test(code.replace(/\d+\.\d+/g, ''));

    if (!hasComments) {
      suggestions.push({
        type: 'readability',
        severity: 'medium',
        message: 'Code lacks comments',
        suggestion: 'Add comments to explain complex logic',
      });
    }

    if (hasLongLines) {
      suggestions.push({
        type: 'readability',
        severity: 'low',
        message: 'Some lines exceed 100 characters',
        suggestion: 'Break long lines for better readability',
      });
    }

    if (hasMagicNumbers) {
      suggestions.push({
        type: 'best-practice',
        severity: 'medium',
        message: 'Magic numbers detected',
        suggestion: 'Use named constants instead of magic numbers',
      });
    }

    // Calculate scores (0-100)
    let codeQualityScore = 70;
    let performanceScore = 75;
    let readabilityScore = hasComments ? 80 : 60;
    let bestPracticesScore = hasMagicNumbers ? 70 : 85;

    // Adjust scores based on suggestions
    suggestions.forEach(s => {
      if (s.severity === 'high') {
        codeQualityScore -= 10;
      } else if (s.severity === 'medium') {
        codeQualityScore -= 5;
      }
    });

    // Basic complexity analysis
    const complexityAnalysis = this.performBasicComplexityAnalysis(code);

    return {
      id: '', // Will be set by repository
      submissionId: '',
      codeQualityScore: Math.max(0, Math.min(100, codeQualityScore)),
      performanceScore: Math.max(0, Math.min(100, performanceScore)),
      readabilityScore: Math.max(0, Math.min(100, readabilityScore)),
      bestPracticesScore: Math.max(0, Math.min(100, bestPracticesScore)),
      suggestions,
      complexityAnalysis,
      timeComplexity: this.estimateTimeComplexity(code),
      spaceComplexity: this.estimateSpaceComplexity(code),
      reviewGeneratedAt: new Date(),
      createdAt: new Date(),
    };
  }

  /**
   * Generate contextual hints
   */
  private async generateContextualHints(
    problem: any,
    userCode: string,
    hintLevel: number,
    attemptCount: number
  ): Promise<Hint[]> {
    const hints: Hint[] = [];

    // Level 1 hints (general approach)
    if (hintLevel >= 1) {
      hints.push({
        id: '1',
        level: 1,
        hint: `Think about the problem constraints. The time limit is ${problem.timeLimit}ms.`,
        category: 'approach',
      });
    }

    // Level 2 hints (algorithm/data structure)
    if (hintLevel >= 2) {
      const difficulty = problem.difficultyLevel;
      if (difficulty === 'Easy') {
        hints.push({
          id: '2',
          level: 2,
          hint: 'Consider using a simple loop or basic data structure like an array or hash map.',
          category: 'algorithm',
        });
      } else if (difficulty === 'Medium') {
        hints.push({
          id: '2',
          level: 2,
          hint: 'This problem might benefit from a two-pointer approach or sliding window technique.',
          category: 'algorithm',
        });
      } else {
        hints.push({
          id: '2',
          level: 2,
          hint: 'Consider dynamic programming, graph algorithms, or advanced data structures.',
          category: 'algorithm',
        });
      }
    }

    // Level 3 hints (specific guidance)
    if (hintLevel >= 3) {
      hints.push({
        id: '3',
        level: 3,
        hint: 'Check edge cases: empty input, single element, maximum values, and boundary conditions.',
        category: 'edge-case',
      });
    }

    return hints;
  }

  /**
   * Generate code explanation
   */
  private async generateCodeExplanation(
    code: string,
    language: SupportedLanguage
  ): Promise<CodeExplanation> {
    // TODO: Integrate with AI service for detailed explanation
    // For now, return basic explanation

    const lines = code.split('\n');
    const lineByLine = lines
      .map((line, index) => ({
        line: index + 1,
        explanation: this.explainLine(line, language),
      }))
      .filter(item => item.explanation.length > 0);

    return {
      overallExplanation: `This code implements a solution in ${language}. It processes the input and produces the expected output.`,
      lineByLine: lineByLine.slice(0, 20), // Limit to first 20 lines
      keyConcepts: this.extractKeyConcepts(code, language),
    };
  }

  /**
   * Generate complexity analysis
   */
  private async generateComplexityAnalysis(
    code: string,
    language: SupportedLanguage
  ): Promise<ComplexityAnalysis> {
    const timeComplexity = this.estimateTimeComplexity(code);
    const spaceComplexity = this.estimateSpaceComplexity(code);

    return {
      timeComplexity,
      spaceComplexity,
      analysis: this.performBasicComplexityAnalysis(code),
      optimizations: this.suggestOptimizations(code),
    };
  }

  /**
   * Perform basic complexity analysis
   */
  private performBasicComplexityAnalysis(code: string): string {
    const lines = code.split('\n').length;
    const hasNestedLoops = (code.match(/for\s*\(/g) || []).length > 1;
    const hasRecursion = /\b(function|def|fn)\s+\w+\s*\([^)]*\)\s*{/.test(code) && code.includes('return');

    if (hasNestedLoops) {
      return 'The code contains nested loops, which typically results in O(n²) or higher time complexity.';
    } else if (hasRecursion) {
      return 'The code uses recursion. Time complexity depends on the recursion depth and branching factor.';
    } else {
      return 'The code appears to have linear or near-linear time complexity.';
    }
  }

  /**
   * Estimate time complexity
   */
  private estimateTimeComplexity(code: string): string {
    const loopCount = (code.match(/for\s*\(/g) || []).length;
    const nestedLoops = code.match(/for\s*\([^)]*\)\s*{[^}]*for\s*\(/g);
    
    if (nestedLoops) {
      return 'O(n²)';
    } else if (loopCount > 0) {
      return 'O(n)';
    } else {
      return 'O(1)';
    }
  }

  /**
   * Estimate space complexity
   */
  private estimateSpaceComplexity(code: string): string {
    const hasArray = /\[\]|Array|vector|list/.test(code);
    const hasHashMap = /Map|HashMap|dict|object/.test(code);
    const hasRecursion = /function|def|fn/.test(code) && code.includes('return');

    if (hasRecursion) {
      return 'O(n)'; // Recursion stack
    } else if (hasArray || hasHashMap) {
      return 'O(n)';
    } else {
      return 'O(1)';
    }
  }

  /**
   * Suggest optimizations
   */
  private suggestOptimizations(code: string): string[] {
    const optimizations: string[] = [];

    if (code.includes('for') && code.includes('indexOf') || code.includes('includes')) {
      optimizations.push('Consider using a hash map to reduce lookup time from O(n) to O(1)');
    }

    if (code.match(/for\s*\([^)]*\)\s*{[^}]*for\s*\(/g)) {
      optimizations.push('Nested loops can often be optimized using two-pointer technique or sliding window');
    }

    return optimizations;
  }

  /**
   * Explain a single line of code
   */
  private explainLine(line: string, language: SupportedLanguage): string {
    const trimmed = line.trim();
    if (trimmed.length === 0 || trimmed.startsWith('//') || trimmed.startsWith('#')) {
      return '';
    }

    // Basic pattern matching for common constructs
    if (trimmed.includes('if (')) {
      return 'Conditional check';
    } else if (trimmed.includes('for (')) {
      return 'Loop iteration';
    } else if (trimmed.includes('return')) {
      return 'Return statement';
    } else if (trimmed.includes('=')) {
      return 'Variable assignment';
    }

    return '';
  }

  /**
   * Extract key concepts from code
   */
  private extractKeyConcepts(code: string, language: SupportedLanguage): string[] {
    const concepts: string[] = [];

    if (code.includes('for') || code.includes('while')) {
      concepts.push('Iteration');
    }
    if (code.includes('if') || code.includes('else')) {
      concepts.push('Conditional Logic');
    }
    if (code.includes('Map') || code.includes('HashMap') || code.includes('dict')) {
      concepts.push('Hash Map');
    }
    if (code.includes('Array') || code.includes('[]') || code.includes('vector')) {
      concepts.push('Array');
    }
    if (code.includes('function') || code.includes('def') || code.includes('fn')) {
      concepts.push('Functions');
    }

    return concepts;
  }
}

export const aiCodeReviewService = new AICodeReviewService();



