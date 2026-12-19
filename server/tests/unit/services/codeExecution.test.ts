// Unit tests for the judge: verdict classification, JS driver detection, and real local runs.

import { classifyExecutionError, codeExecutionService } from '@/services/codeExecutionService';
import { needsDriverHarness } from '@/services/driverHarness';

jest.mock('@/utils/logger');

describe('classifyExecutionError', () => {
  it.each([
    ['Time limit exceeded', 'time_limit_exceeded'],
    ['SyntaxError: expected ":"', 'compilation_error'],
    ['IndentationError: unexpected indent', 'compilation_error'],
    ['Compilation Error: main.cpp:3: error', 'compilation_error'],
    ['MemoryError', 'memory_limit_exceeded'],
    ['FATAL ERROR: JavaScript heap out of memory', 'memory_limit_exceeded'],
    ['IndexError: list index out of range', 'runtime_error'],
    ['TypeError: x is not a function', 'runtime_error'],
    [undefined, 'runtime_error'],
  ])('%s -> %s', (text, expected) => {
    expect(classifyExecutionError(text as string | undefined)).toBe(expected);
  });
});

describe('needsDriverHarness (JavaScript)', () => {
  it('detects LeetCode-style `var f = function(...)`', () => {
    expect(needsDriverHarness('var twoSum = function(nums, target) { return []; };', 'JavaScript')).toBe(true);
  });
  it('detects arrow functions and function declarations', () => {
    expect(needsDriverHarness('const f = (a) => a;', 'JavaScript')).toBe(true);
    expect(needsDriverHarness('function f(a) { return a; }', 'JavaScript')).toBe(true);
  });
  it('leaves stdin/stdout programs alone', () => {
    expect(needsDriverHarness('console.log(1)', 'JavaScript')).toBe(false);
  });
});

describe('codeExecutionService.executeCode (local runner, JavaScript)', () => {
  it('runs a function-expression solution through the driver', async () => {
    const res = await codeExecutionService.executeCode(
      'var add = function(a, b) { return a + b; };',
      'JavaScript',
      '1\n2'
    );
    expect(res.success).toBe(true);
    expect(res.output).toBe('3');
  });

  it('reports runtime_error with the error text', async () => {
    const res = await codeExecutionService.executeCode('throw new Error("boom")', 'JavaScript');
    expect(res.success).toBe(false);
    expect(res.errorType).toBe('runtime_error');
    expect(res.error).toContain('boom');
  });

  it('reports compilation_error for a syntax error', async () => {
    const res = await codeExecutionService.executeCode('console.log(', 'JavaScript');
    expect(res.success).toBe(false);
    expect(res.errorType).toBe('compilation_error');
  });

  it('reports time_limit_exceeded for an infinite loop', async () => {
    const res = await codeExecutionService.executeCode('while(true){}', 'JavaScript', '', {
      timeLimit: 500,
      memoryLimit: 262144,
    });
    expect(res.success).toBe(false);
    expect(res.errorType).toBe('time_limit_exceeded');
  });

  it('does not leak server secrets into the sandbox environment', async () => {
    process.env.JWT_SECRET = 'super-secret-value';
    const res = await codeExecutionService.executeCode('console.log(process.env.JWT_SECRET || "none")', 'JavaScript');
    expect(res.output).toBe('none');
  });

  it('does not leak the temp directory path in errors', async () => {
    const res = await codeExecutionService.executeCode('null.x', 'JavaScript');
    expect(res.error).not.toContain('code-execution');
  });
});

describe('codeExecutionService.executeWithTestCases', () => {
  const tc = (id: string, input: string, expected: string): any => ({
    id,
    problemId: 'p',
    testCaseType: 'sample',
    inputData: input,
    expectedOutput: expected,
    testCaseWeight: 1,
    displayOrder: 1,
  });

  it('marks wrong output as failed (no errorType) and right output as passed', async () => {
    const code = 'var add = function(a, b) { return a + b; };';
    const results = await codeExecutionService.executeWithTestCases(code, 'JavaScript' as any, [
      tc('a', '1\n2', '3'),
      tc('b', '1\n2', '4'),
    ]);
    expect(results[0].passed).toBe(true);
    expect(results[1].passed).toBe(false);
    expect(results[1].errorType).toBeUndefined();
  });
});
