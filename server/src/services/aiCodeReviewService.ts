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
import { CodeSuggestion, CodeExplanation, ComplexityAnalysis, Hint, CreateCodeReviewData, MentorRequest, MentorResponse, MentorMode } from '@/types/aiCodeReview';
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
  /**
   * Call Google Gemini API if configured
   */
  async callGemini(systemPrompt: string, userPrompt: string): Promise<string | null> {
    const apiKey = process.env.GEMINI_API_KEY || process.env.AI_API_KEY;
    if (!apiKey) {
      return null;
    }

    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            contents: [
              {
                role: 'user',
                parts: [
                  { text: `${systemPrompt}\n\n${userPrompt}` }
                ]
              }
            ],
            generationConfig: {
              temperature: 0.4,
              maxOutputTokens: 2048,
            }
          }),
        }
      );

      if (!response.ok) {
        const errorText = await response.text();
        logger.warn('Gemini API call failed:', errorText);
        return null;
      }

      const data: any = await response.json();
      const candidateText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      return candidateText || null;
    } catch (err) {
      logger.error('Gemini API request error:', err);
      return null;
    }
  }

  /**
   * Socratic AI Mentor Interface
   * Supports: hint, review, explain, complexity, edge-cases, chat
   */
  async askMentor(req: MentorRequest): Promise<MentorResponse> {
    const mode = req.mode || 'hint';
    let problemTitle = req.problemTitle || 'Coding Problem';
    let problemStatement = req.problemStatement || '';

    // If problemId is provided, get context from DB
    if (req.problemId) {
      try {
        const problem = await problemRepository.getById(req.problemId);
        if (problem) {
          problemTitle = problem.problemTitle || problemTitle;
          problemStatement = problem.problemStatement || problemStatement;
        }
      } catch (e) {
        // Continue with provided metadata
      }
    }

    const code = req.userCode || '';
    const lang = req.language || 'Code';

    const systemPrompt = `You are an elite Socratic AI Coding Mentor and Computer Science Professor for a competitive programming and coding interview platform.
Your pedagogical rules:
1. NEVER output the full final code solution when asked for hints or approaches. Instead, guide the student with leading questions, mathematical invariants, and intuitive analogies.
2. In 'review' mode, point out concrete edge cases, code smells, readability issues, and Big-O bottlenecks.
3. In 'complexity' mode, provide exact Big-O Time & Space analysis with formal mathematical reasoning.
4. In 'edge-cases' mode, give concrete adversarial inputs (e.g., negative numbers, empty arrays, duplicates, boundary overflows).
5. Format your output clearly in GitHub-flavored Markdown with bold headings, bullet points, and KaTeX math notation where appropriate. Keep explanations crisp, engaging, and instructive.`;

    let userPrompt = `Problem Title: "${problemTitle}"\n`;
    if (problemStatement) {
      userPrompt += `Problem Description:\n${problemStatement.substring(0, 800)}\n\n`;
    }
    if (code) {
      userPrompt += `Student's Current Solution (${lang}):\n\`\`\`${lang.toLowerCase()}\n${code}\n\`\`\`\n\n`;
    }

    switch (mode) {
      case 'hint':
        userPrompt += `Task: Give me a progressive Socratic hint. Guide me toward the optimal data structure and pattern without revealing the full implementation.`;
        break;
      case 'review':
        userPrompt += `Task: Perform a deep code review of my solution. Evaluate time complexity, space complexity, edge-case safety, and code readability. Suggest actionable improvements.`;
        break;
      case 'explain':
        userPrompt += `Task: Explain the core intuition and step-by-step logic behind solving this problem efficiently.`;
        break;
      case 'complexity':
        userPrompt += `Task: Analyze the exact Time Complexity and Space Complexity of my code. Is there an asymptotically faster approach?`;
        break;
      case 'edge-cases':
        userPrompt += `Task: What adversarial and boundary test cases could break this code or problem? Give 3-5 concrete examples.`;
        break;
      case 'chat':
      default:
        userPrompt += `User Question: ${req.prompt || 'How should I approach this problem?'}`;
        break;
    }

    // Attempt Gemini call
    const aiOutput = await this.callGemini(systemPrompt, userPrompt);
    if (aiOutput) {
      return {
        mode,
        title: this.getMentorTitle(mode, problemTitle),
        content: aiOutput,
        complexity: {
          time: this.estimateTimeComplexity(code),
          space: this.estimateSpaceComplexity(code),
        },
        provider: 'gemini',
      };
    }

    // Heuristic Engine Fallback (Zero-external dependency, guaranteed instant response)
    return this.generateHeuristicMentorResponse(mode, problemTitle, problemStatement, code, lang, req.attemptCount || 1);
  }

  private getMentorTitle(mode: MentorMode, problemTitle: string): string {
    switch (mode) {
      case 'hint':
        return `💡 Socratic Hint: ${problemTitle}`;
      case 'review':
        return `🔍 Code Review & Optimization: ${problemTitle}`;
      case 'explain':
        return `📖 Conceptual Guide: ${problemTitle}`;
      case 'complexity':
        return `⚡ Big-O Complexity Analysis: ${problemTitle}`;
      case 'edge-cases':
        return `🐞 Adversarial Edge Cases: ${problemTitle}`;
      default:
        return `🤖 AI Mentor Response: ${problemTitle}`;
    }
  }

  private generateHeuristicMentorResponse(
    mode: MentorMode,
    problemTitle: string,
    problemStatement: string,
    code: string,
    language: string,
    attemptCount: number
  ): MentorResponse {
    const timeComplexity = this.estimateTimeComplexity(code);
    const spaceComplexity = this.estimateSpaceComplexity(code);
    const optimizations = this.suggestOptimizations(code);

    let content = '';

    if (mode === 'hint') {
      content = `### 💡 Socratic Hint (Level ${Math.min(attemptCount, 3)})

**Think about the Core Invariant:**
- What information from previous elements do you need to remember as you iterate?
- If you are doing a nested search ($O(N^2)$), can you trade **$O(N)$ space** (using a Hash Map or Set) to achieve **$O(1)$ lookup time**?

**Probing Questions to Ask Yourself:**
1. *Is the input sorted?* If yes, can you apply **Two Pointers** or **Binary Search**?
2. *Are there duplicate values?* How does your current data structure handle collision?
3. *What is the bottleneck in your current code?* Look for repeated lookups or nested iterations.`;
    } else if (mode === 'review') {
      content = `### 🔍 AI Code Review & Feedback

**1. Algorithmic Complexity:**
- **Estimated Time Complexity:** \`${timeComplexity}\`
- **Estimated Space Complexity:** \`${spaceComplexity}\`

**2. Key Observations:**
- ${code.includes('for') || code.includes('while') ? '✅ Iterative control flow detected.' : '⚠️ No standard loops found; check recursion base cases.'}
- ${code.includes('//') || code.includes('#') ? '✅ Code contains explanatory comments.' : '💡 Tip: Add brief comments explaining key invariant decisions.'}
${optimizations.length > 0 ? `\n**3. Optimization Opportunities:**\n- ` + optimizations.join('\n- ') : ''}

**4. Production Recommendation:**
Ensure function parameter types and null checks are explicit before executing logic on collection indices.`;
    } else if (mode === 'complexity') {
      content = `### ⚡ Big-O Time & Space Analysis

- **Time Complexity:** \`${timeComplexity}\`
  - Analysis: ${this.performBasicComplexityAnalysis(code)}
- **Auxiliary Space Complexity:** \`${spaceComplexity}\`
  - Memory footprint depends on data structures allocated during runtime.

**Scaling Impact:**
- When $N = 10^3$: ~${timeComplexity.includes('n²') ? '1,000,000 ops (Borderline)' : '1,000 ops (Optimal)'}
- When $N = 10^5$: ${timeComplexity.includes('n²') ? '❌ Will exceed 1000ms time limit (TLE risk)!' : '✅ Well within standard 1000ms time limit.'}`;
    } else if (mode === 'edge-cases') {
      content = `### 🐞 Adversarial Edge Cases to Test

Before submitting, verify that your code handles these boundary conditions:
1. **Empty / Null Input:** Does your code throw an exception or return safely?
2. **Single Element:** Collections with exactly 1 element or string length 1.
3. **All Duplicates:** Inputs where every single element is identical (e.g. \`[5, 5, 5, 5]\`).
4. **Extreme Values:** Minimum possible value, maximum possible value, or negative numbers.
5. **No Solution Case:** When no valid pair/subsequence exists, does it return the required sentinel value (e.g., \`null\`, \`-1\`, or \`[]\`)?`;
    } else {
      content = `### 🤖 AI Mentor Guide: ${problemTitle}

**Problem Intuition:**
Break down the problem into three phases:
1. **Understand Input Bounds:** Check constraints ($N \\le 10^4$ vs $N \\le 10^9$) to determine if an $O(N)$ or $O(N \\log N)$ algorithm is required.
2. **Identify State Transitions:** What changes at each step of the algorithm?
3. **Verify Boundary Conditions:** Test your logic against empty inputs and single-element inputs.`;
    }

    return {
      mode,
      title: this.getMentorTitle(mode, problemTitle),
      content,
      suggestions: optimizations,
      complexity: {
        time: timeComplexity,
        space: spaceComplexity,
      },
      provider: 'heuristic-engine',
    };
  }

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



