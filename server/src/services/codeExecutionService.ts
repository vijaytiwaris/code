/**
 * Code Execution Service
 * 
 * Handles code execution in sandboxed environments
 * Uses Docker containers for isolation and security
 * 
 * NOTE: Full Docker integration requires Docker daemon running
 * For development, a simplified execution can be used
 */

import { ExecutionResult, TestExecutionResult, TestCase, SupportedLanguage } from '@/types/submissions';
import logger from '@/utils/logger';
import { exec } from 'child_process';
import { promisify } from 'util';
import * as fs from 'fs/promises';
import * as path from 'path';
import * as os from 'os';

const execAsync = promisify(exec);

interface ExecutionConfig {
  timeLimit: number; // milliseconds
  memoryLimit: number; // KB
  cpuLimit?: number; // percentage
}

class CodeExecutionService {
  private readonly DEFAULT_TIME_LIMIT = 5000; // 5 seconds
  private readonly DEFAULT_MEMORY_LIMIT = 128 * 1024; // 128 MB in KB
  private readonly TEMP_DIR = path.join(os.tmpdir(), 'code-execution');

  /**
   * Initialize execution service
   */
  async initialize(): Promise<void> {
    try {
      // Create temp directory if it doesn't exist
      await fs.mkdir(this.TEMP_DIR, { recursive: true });
      logger.info('Code execution service initialized');
    } catch (error: any) {
      logger.error('Failed to initialize code execution service:', error);
      throw new Error('Failed to initialize code execution service');
    }
  }

  /**
   * Decode HTML entities in code
   */
  private decodeHtmlEntities(text: string): string {
    if (!text) return text;
    
    // Use a more comprehensive approach
    // First, decode numeric entities (hex and decimal)
    let decoded = text.replace(/&#x([0-9a-fA-F]+);/g, (match, hex) => {
      return String.fromCharCode(parseInt(hex, 16));
    });
    
    decoded = decoded.replace(/&#(\d+);/g, (match, dec) => {
      return String.fromCharCode(parseInt(dec, 10));
    });
    
    // Then decode named entities
    const namedEntities: Record<string, string> = {
      '&quot;': '"',
      '&apos;': "'",
      '&lt;': '<',
      '&gt;': '>',
      '&amp;': '&',
      '&nbsp;': ' ',
    };
    
    for (const [entity, char] of Object.entries(namedEntities)) {
      decoded = decoded.replace(new RegExp(entity.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'), char);
    }
    
    return decoded;
  }

  /**
   * Execute code with input
   * 
   * @param code - Source code to execute
   * @param language - Programming language
   * @param input - Input data
   * @param config - Execution configuration
   */
  async executeCode(
    code: string,
    language: SupportedLanguage,
    input: string = '',
    config?: ExecutionConfig
  ): Promise<ExecutionResult> {
    const timeLimit = config?.timeLimit || this.DEFAULT_TIME_LIMIT;
    const memoryLimit = config?.memoryLimit || this.DEFAULT_MEMORY_LIMIT;

    try {
      // Decode HTML entities in code and input
      const decodedCode = this.decodeHtmlEntities(code);
      const decodedInput = this.decodeHtmlEntities(input);

      // For now, use simplified execution
      // In production, this should use Docker containers
      const result = await this.executeCodeSimplified(decodedCode, language, decodedInput, timeLimit);

      return {
        success: result.success,
        output: result.output,
        error: result.error,
        executionTime: result.executionTime,
        memoryUsed: result.memoryUsed || 0,
        status: result.success ? 'passed' : (result.error ? 'error' : 'failed'),
      };
    } catch (error: any) {
      logger.error('Code execution error:', error);
      return {
        success: false,
        error: error.message || 'Execution failed',
        status: 'error',
      };
    }
  }

  /**
   * Execute code with multiple test cases
   */
  async executeWithTestCases(
    code: string,
    language: SupportedLanguage,
    testCases: TestCase[],
    config?: ExecutionConfig
  ): Promise<TestExecutionResult[]> {
    const results: TestExecutionResult[] = [];

    for (const testCase of testCases) {
      try {
        const timeLimit = testCase.executionTimeLimit || config?.timeLimit || this.DEFAULT_TIME_LIMIT;
        const memoryLimit = testCase.memoryLimit || config?.memoryLimit || this.DEFAULT_MEMORY_LIMIT;

        const result = await this.executeCode(code, language, testCase.inputData, {
          timeLimit,
          memoryLimit,
        });

        const passed = result.success && 
          result.output?.trim() === testCase.expectedOutput.trim();

        results.push({
          testCaseId: testCase.id,
          passed,
          output: result.output,
          expectedOutput: testCase.expectedOutput,
          error: result.error,
          executionTime: result.executionTime,
          memoryUsed: result.memoryUsed,
          status: passed ? 'passed' : (result.error ? 'error' : 'failed'),
        });
      } catch (error: any) {
        results.push({
          testCaseId: testCase.id,
          passed: false,
          error: error.message || 'Test case execution failed',
          status: 'error',
        });
      }
    }

    return results;
  }

  /**
   * Simplified code execution (for development)
   * In production, this should use Docker containers
   */
  private async executeCodeSimplified(
    code: string,
    language: SupportedLanguage,
    input: string,
    timeLimit: number
  ): Promise<{
    success: boolean;
    output?: string;
    error?: string;
    executionTime?: number;
    memoryUsed?: number;
  }> {
    const startTime = Date.now();
    const tempFile = path.join(this.TEMP_DIR, `exec_${Date.now()}_${Math.random().toString(36).substring(7)}`);

    try {
      let command: string;
      let fileExtension: string;

      switch (language) {
        case 'Python':
          fileExtension = '.py';
          command = `python3 ${tempFile}${fileExtension}`;
          break;
        case 'JavaScript':
          fileExtension = '.js';
          command = `node ${tempFile}${fileExtension}`;
          break;
        case 'Java':
          fileExtension = '.java';
          // Java execution is more complex, would need compilation
          throw new Error('Java execution not yet implemented');
        case 'C++':
          fileExtension = '.cpp';
          // C++ execution requires compilation
          throw new Error('C++ execution not yet implemented');
        case 'Go':
          fileExtension = '.go';
          throw new Error('Go execution not yet implemented');
        case 'Rust':
          fileExtension = '.rs';
          throw new Error('Rust execution not yet implemented');
        case 'C#':
          fileExtension = '.cs';
          throw new Error('C# execution not yet implemented');
        default:
          throw new Error(`Unsupported language: ${language}`);
      }

      // Write code to temp file
      await fs.writeFile(`${tempFile}${fileExtension}`, code, 'utf8');

      // Write input to temp file
      const inputFile = `${tempFile}.input`;
      await fs.writeFile(inputFile, input, 'utf8');

      // Execute with timeout
      const { stdout, stderr } = await execAsync(
        `${command} < ${inputFile}`,
        {
          timeout: timeLimit,
          maxBuffer: 1024 * 1024, // 1MB
        }
      );

      const executionTime = Date.now() - startTime;

      // Clean up temp files
      await this.cleanupTempFiles(tempFile, fileExtension, inputFile);

      return {
        success: !stderr,
        output: stdout.trim(),
        error: stderr || undefined,
        executionTime,
        memoryUsed: 0, // Would need proper memory tracking
      };
    } catch (error: any) {
      // Clean up temp files
      await this.cleanupTempFiles(tempFile, '', '').catch(() => {});

      const executionTime = Date.now() - startTime;

      if (error.code === 'ETIMEDOUT' || error.signal === 'SIGTERM') {
        return {
          success: false,
          error: 'Time limit exceeded',
          executionTime,
        };
      }

      return {
        success: false,
        error: error.message || 'Execution failed',
        executionTime,
      };
    }
  }

  /**
   * Clean up temporary files
   */
  private async cleanupTempFiles(baseFile: string, extension: string, inputFile: string): Promise<void> {
    try {
      const files = [
        `${baseFile}${extension}`,
        inputFile,
        `${baseFile}.class`, // Java
        `${baseFile}.exe`, // Compiled executables
      ];

      for (const file of files) {
        try {
          await fs.unlink(file);
        } catch {
          // File might not exist, ignore
        }
      }
    } catch (error) {
      logger.warn('Failed to cleanup temp files:', error);
    }
  }

  /**
   * Execute code in Docker container (for production)
   * 
   * NOTE: This requires Docker daemon and proper setup
   */
  private async executeCodeInDocker(
    code: string,
    language: SupportedLanguage,
    input: string,
    config: ExecutionConfig
  ): Promise<ExecutionResult> {
    // TODO: Implement Docker-based execution
    // This would involve:
    // 1. Creating a Docker container with the language runtime
    // 2. Copying code into the container
    // 3. Executing with resource limits
    // 4. Capturing output and errors
    // 5. Cleaning up the container

    throw new Error('Docker execution not yet implemented');
  }
}

export const codeExecutionService = new CodeExecutionService();

// Initialize on module load
codeExecutionService.initialize().catch((error) => {
  logger.error('Failed to initialize code execution service:', error);
});



