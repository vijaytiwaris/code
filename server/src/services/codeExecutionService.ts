/**
 * Code Execution Service
 * 
 * Handles code execution in isolated sandboxed environments:
 * 1. Dedicated Sandbox Microservice Container (`SANDBOX_URL`, e.g. http://sandbox:4017)
 * 2. Ephemeral Per-Run Docker Container (`EXECUTION_MODE=docker`)
 * 3. Local hardened child_process fallback (development only, stripped env)
 */

import { ExecutionResult, TestExecutionResult, TestCase, SupportedLanguage, ExecutionErrorType } from '@/types/submissions';
import logger from '@/utils/logger';
import { wrapWithDriver, outputsMatch } from './driverHarness';
import { spawn } from 'child_process';
import * as fs from 'fs/promises';
import * as path from 'path';
import * as os from 'os';

interface ExecutionConfig {
  timeLimit: number; // milliseconds
  memoryLimit: number; // KB
  cpuLimit?: number; // percentage
  /** Code was already decoded by the caller; do not decode HTML entities again */
  rawCode?: boolean;
}

interface RawExecutionResult {
  success: boolean;
  output?: string;
  error?: string;
  errorType?: ExecutionErrorType;
  executionTime?: number;
  memoryUsed?: number;
}

/**
 * Environment variables passed to the sandboxed child process.
 * Secrets (DB password, JWT secret, API keys...) are deliberately NOT included.
 * On Windows the interpreter needs a few system variables to locate its runtime;
 * without them `python` falls back to the Microsoft Store installer stub and hangs.
 */
const SAFE_ENV_KEYS = [
  'PATH',
  'SystemRoot',
  'SYSTEMROOT',
  'TEMP',
  'TMP',
  'TMPDIR',
  'USERPROFILE',
  'LOCALAPPDATA',
  'APPDATA',
  'PATHEXT',
  'COMSPEC',
  'HOMEDRIVE',
  'HOMEPATH',
];

function buildSandboxEnv(): NodeJS.ProcessEnv {
  const env: NodeJS.ProcessEnv = { PYTHONDONTWRITEBYTECODE: '1' };
  for (const key of SAFE_ENV_KEYS) {
    if (process.env[key]) env[key] = process.env[key];
  }
  if (!env.PATH) env.PATH = '/usr/local/bin:/usr/bin:/bin';
  return env;
}

/**
 * Classify a failed run into a judge verdict from the error text.
 * Used when the runner cannot tell us the cause structurally (docker / sandbox service).
 */
export function classifyExecutionError(error?: string): ExecutionErrorType {
  const text = (error || '').toLowerCase();
  if (/time limit exceeded|timed out|timeout/.test(text)) return 'time_limit_exceeded';
  if (/syntaxerror|indentationerror|taberror|compilation error|compile error|error: expected|cannot find symbol/.test(text)) {
    return 'compilation_error';
  }
  if (/memoryerror|out of memory|memory limit exceeded|cannot allocate memory/.test(text)) {
    return 'memory_limit_exceeded';
  }
  return 'runtime_error';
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
      await fs.mkdir(this.TEMP_DIR, { recursive: true });
      logger.info('Code execution service initialized', {
        executionMode: process.env.EXECUTION_MODE || (process.env.SANDBOX_URL ? 'sandbox' : 'local'),
        sandboxUrl: process.env.SANDBOX_URL || 'not-set',
      });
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

    let decoded = text.replace(/&#x([0-9a-fA-F]+);/g, (_match, hex) => {
      return String.fromCharCode(parseInt(hex, 16));
    });

    decoded = decoded.replace(/&#(\d+);/g, (_match, dec) => {
      return String.fromCharCode(parseInt(dec, 10));
    });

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
   * Execute code with input using the configured isolation mode
   */
  async executeCode(
    code: string,
    language: SupportedLanguage | string,
    input: string = '',
    config?: ExecutionConfig
  ): Promise<ExecutionResult> {
    const timeLimit = config?.timeLimit || this.DEFAULT_TIME_LIMIT;
    const memoryLimit = config?.memoryLimit || this.DEFAULT_MEMORY_LIMIT;

    try {
      const decodedCode = config?.rawCode ? code : this.decodeHtmlEntities(code);
      const runnableCode = wrapWithDriver(decodedCode, language);
      const decodedInput = this.decodeHtmlEntities(input);
      const mode = (process.env.EXECUTION_MODE || '').toLowerCase();
      const sandboxUrl = process.env.SANDBOX_URL;
      const judge0Url = process.env.JUDGE0_URL;

      let result: RawExecutionResult;

      if (mode === 'judge0' && judge0Url) {
        result = await this.executeCodeInJudge0(judge0Url, runnableCode, language, decodedInput, {
          timeLimit,
          memoryLimit,
        });
      } else if (mode === 'docker') {
        return await this.executeCodeInDocker(runnableCode, language as SupportedLanguage, decodedInput, {
          timeLimit,
          memoryLimit,
        });
      } else if (sandboxUrl && mode !== 'local') {
        result = await this.executeCodeInSandbox(sandboxUrl, runnableCode, language, decodedInput, timeLimit);
      } else {
        result = await this.executeCodeSimplified(runnableCode, language, decodedInput, timeLimit);
      }

      return {
        success: result.success,
        output: result.output,
        error: result.error,
        errorType: result.success ? undefined : (result.errorType ?? (result.error ? classifyExecutionError(result.error) : undefined)),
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

        const passed = result.success && outputsMatch(result.output, testCase.expectedOutput);

        results.push({
          testCaseId: testCase.id,
          passed,
          output: result.output,
          expectedOutput: testCase.expectedOutput,
          error: result.error,
          errorType: result.errorType,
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
   * Execute code inside the isolated `sandbox` microservice container
   */
  private async executeCodeInSandbox(
    sandboxUrl: string,
    code: string,
    language: string,
    input: string,
    timeLimit: number
  ): Promise<RawExecutionResult> {
    const controller = new AbortController();
    const requestTimeout = setTimeout(() => controller.abort(), Math.min(timeLimit + 5000, 15000));

    try {
      const endpoint = `${sandboxUrl.replace(/\/$/, '')}/execute`;
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, language, input, timeLimit }),
        signal: controller.signal,
      });

      const data = await response.json() as RawExecutionResult;
      return {
        success: Boolean(data.success),
        output: data.output,
        error: data.error,
        executionTime: data.executionTime || 0,
        memoryUsed: data.memoryUsed || 0,
      };
    } catch (error: any) {
      if (error.name === 'AbortError') {
        return { success: false, error: 'Time limit exceeded', executionTime: timeLimit };
      }
      logger.warn('Sandbox service unreachable, falling back to local execution:', error.message);
      return await this.executeCodeSimplified(code, language, input, timeLimit);
    } finally {
      clearTimeout(requestTimeout);
    }
  }

  /**
   * Run a command with stripped environment variables and strict timeout
   */
  private spawnSandboxed(
    command: string,
    args: string[],
    input: string,
    timeLimit: number,
    cwd: string
  ): Promise<RawExecutionResult> {
    return new Promise((resolve) => {
      const startTime = Date.now();
      let stdout = '';
      let stderr = '';
      let timedOut = false;
      let settled = false;
      const maxOutput = 1024 * 1024;

      const child = spawn(command, args, {
        cwd,
        env: buildSandboxEnv(),
        stdio: ['pipe', 'pipe', 'pipe'],
      });

      const timer = setTimeout(() => {
        timedOut = true;
        child.kill('SIGKILL');
      }, timeLimit);

      if (input) {
        child.stdin.write(input);
      }
      child.stdin.end();

      child.stdout.on('data', (chunk) => {
        if (stdout.length + chunk.length <= maxOutput) {
          stdout += chunk.toString('utf8');
        }
      });

      child.stderr.on('data', (chunk) => {
        if (stderr.length + chunk.length <= maxOutput) {
          stderr += chunk.toString('utf8');
        }
      });

      child.on('error', (err) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        resolve({
          success: false,
          error: err.message || 'Execution failed',
          executionTime: Date.now() - startTime,
        });
      });

      child.on('close', (exitCode) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        const executionTime = Date.now() - startTime;

        if (timedOut) {
          return resolve({
            success: false,
            output: stdout.trim(),
            error: 'Time limit exceeded',
            errorType: 'time_limit_exceeded',
            executionTime,
          });
        }

        if (exitCode !== 0) {
          // Do not leak the server's temp directory layout to students
          const errText = (stderr.trim() || `Process exited with code ${exitCode}`)
            .split(cwd).join('<sandbox>');
          return resolve({
            success: false,
            output: stdout.trim(),
            error: errText,
            errorType: classifyExecutionError(errText),
            executionTime,
          });
        }

        resolve({
          success: true,
          output: stdout.trim(),
          error: stderr.trim() || undefined,
          executionTime,
        });
      });
    });
  }

  /**
   * Local hardened execution (used for development or when Docker sandbox is not running)
   */
  private async executeCodeSimplified(
    code: string,
    language: string,
    input: string,
    timeLimit: number
  ): Promise<RawExecutionResult> {
    const runDir = path.join(this.TEMP_DIR, `exec_${Date.now()}_${Math.random().toString(36).substring(7)}`);
    await fs.mkdir(runDir, { recursive: true });

    try {
      const lang = language.trim().toLowerCase();

      if (lang === 'python' || lang === 'python3' || lang === 'py') {
        const filePath = path.join(runDir, 'main.py');
        await fs.writeFile(filePath, code, 'utf8');
        const pythonCmd = process.platform === 'win32' ? 'python' : 'python3';
        return await this.spawnSandboxed(pythonCmd, [filePath], input, timeLimit, runDir);
      }

      if (lang === 'javascript' || lang === 'js' || lang === 'node') {
        const filePath = path.join(runDir, 'main.js');
        await fs.writeFile(filePath, code, 'utf8');
        return await this.spawnSandboxed('node', ['--max-old-space-size=128', filePath], input, timeLimit, runDir);
      }

      if (lang === 'c++' || lang === 'cpp') {
        const srcPath = path.join(runDir, 'main.cpp');
        const binPath = path.join(runDir, process.platform === 'win32' ? 'main.exe' : 'main');
        await fs.writeFile(srcPath, code, 'utf8');
        const compileRes = await this.spawnSandboxed('g++', ['-O2', '-std=c++17', srcPath, '-o', binPath], '', 8000, runDir);
        if (!compileRes.success) {
          return {
            success: false,
            error: `Compilation Error: ${compileRes.error || 'Failed to compile C++'}`,
            errorType: 'compilation_error',
            executionTime: compileRes.executionTime,
          };
        }
        return await this.spawnSandboxed(binPath, [], input, timeLimit, runDir);
      }

      return {
        success: false,
        error: `Unsupported language: ${language}`,
        executionTime: 0,
      };
    } finally {
      await fs.rm(runDir, { recursive: true, force: true }).catch(() => {});
    }
  }

  /**
   * Execute code inside an ephemeral per-run Docker container (`EXECUTION_MODE=docker`)
   * Requires Docker CLI + `/var/run/docker.sock` mounted.
   */
  private async executeCodeInDocker(
    code: string,
    language: SupportedLanguage,
    input: string,
    config: ExecutionConfig
  ): Promise<ExecutionResult> {
    const lang = String(language).trim().toLowerCase();
    const memoryMb = Math.max(64, Math.floor((config.memoryLimit || this.DEFAULT_MEMORY_LIMIT) / 1024));
    const timeLimit = config.timeLimit || this.DEFAULT_TIME_LIMIT;

    let image: string;
    let cmd: string[];

    if (lang === 'python' || lang === 'python3' || lang === 'py') {
      image = 'python:3.11-alpine';
      cmd = ['python3', '-c', code];
    } else if (lang === 'javascript' || lang === 'js' || lang === 'node') {
      image = 'node:22-alpine';
      cmd = ['node', '-e', code];
    } else {
      return {
        success: false,
        error: `Docker ephemeral mode currently supports Python and JavaScript (got: ${language})`,
        status: 'error',
      };
    }

    const dockerArgs = [
      'run', '--rm', '-i',
      '--network', 'none',
      '--memory', `${memoryMb}m`,
      '--cpus', '0.5',
      '--pids-limit', '64',
      '--read-only',
      '--cap-drop', 'ALL',
      '--security-opt', 'no-new-privileges',
      image,
      ...cmd,
    ];

    const res = await this.spawnSandboxed('docker', dockerArgs, input, timeLimit + 2000, this.TEMP_DIR);
    return {
      success: res.success,
      output: res.output,
      error: res.error,
      errorType: res.success ? undefined : (res.errorType ?? classifyExecutionError(res.error)),
      executionTime: res.executionTime,
      memoryUsed: 0,
      status: res.success ? 'passed' : (res.error ? 'error' : 'failed'),
    };
  }

  /**
   * Execute code via self-hosted or managed Judge0 API (`EXECUTION_MODE=judge0`)
   */
  private async executeCodeInJudge0(
    judge0Url: string,
    code: string,
    language: string,
    input: string,
    config: ExecutionConfig
  ): Promise<RawExecutionResult> {
    const langMap: Record<string, number> = {
      python: 71,
      python3: 71,
      py: 71,
      javascript: 93,
      js: 93,
      node: 93,
      'c++': 54,
      cpp: 54,
      java: 62,
      go: 60,
      rust: 73,
      'c#': 51,
    };

    const languageId = langMap[language.trim().toLowerCase()];
    if (!languageId) {
      return { success: false, error: `Unsupported Judge0 language: ${language}`, executionTime: 0 };
    }

    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (process.env.JUDGE0_API_KEY) {
      headers['X-Auth-Token'] = process.env.JUDGE0_API_KEY;
    }

    const cpuTimeLimit = Math.min(Math.max((config.timeLimit || 5000) / 1000, 1), 15);
    const memoryLimitKb = Math.min(config.memoryLimit || this.DEFAULT_MEMORY_LIMIT, 512000);

    try {
      const endpoint = `${judge0Url.replace(/\/$/, '')}/submissions?base64_encoded=false&wait=true`;
      const response = await fetch(endpoint, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          source_code: code,
          language_id: languageId,
          stdin: input,
          cpu_time_limit: cpuTimeLimit,
          memory_limit: memoryLimitKb,
        }),
      });

      const data: any = await response.json();
      const statusId = data?.status?.id;
      const executionTime = data?.time ? Math.round(parseFloat(data.time) * 1000) : 0;
      const memoryUsed = data?.memory || 0;

      // Judge0 status 3 = Accepted
      if (statusId === 3) {
        return {
          success: true,
          output: (data.stdout || '').trim(),
          executionTime,
          memoryUsed,
        };
      }

      const errText =
        data.compile_output ||
        data.stderr ||
        data.message ||
        data?.status?.description ||
        'Judge0 execution failed';

      // Judge0 status ids: 5 = Time Limit Exceeded, 6 = Compilation Error, 7-12 = Runtime Error
      const errorType: ExecutionErrorType =
        statusId === 5 ? 'time_limit_exceeded'
        : statusId === 6 ? 'compilation_error'
        : classifyExecutionError(String(errText));

      return {
        success: false,
        output: (data.stdout || '').trim(),
        error: String(errText).trim(),
        errorType,
        executionTime,
        memoryUsed,
      };
    } catch (error: any) {
      logger.warn('Judge0 execution failed, falling back to local execution:', error.message);
      return await this.executeCodeSimplified(code, language, input, config.timeLimit || this.DEFAULT_TIME_LIMIT);
    }
  }
}

export const codeExecutionService = new CodeExecutionService();

// Initialize on module load
codeExecutionService.initialize().catch((error) => {
  logger.error('Failed to initialize code execution service:', error);
});
