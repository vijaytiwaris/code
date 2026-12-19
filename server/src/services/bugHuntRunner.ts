/**
 * Bug Hunt runner: really executes challenge code instead of pattern-matching it.
 *
 * A challenge has a `test_spec`: the entry-point function name and a list of cases.
 * Each case is a small snippet (an expression or a statement body that returns a value)
 * plus the JSON value it must produce. A snippet is language code, so stateful bugs
 * (shared defaults, caches, async ordering, generators) can be tested, not just pure calls.
 *
 * Programs are executed through codeExecutionService, i.e. the same sandbox the judge uses.
 */

import { randomBytes } from 'crypto';
import { codeExecutionService } from '@/services/codeExecutionService';

export interface BugHuntCase {
  /** Single expression evaluated with the code in scope, e.g. `binarySearch([5], 5)` */
  expr?: string;
  /** Statement body that must `return` a value (JS) or `return` inside a function (Python) */
  body?: string;
  /** JSON value the snippet must produce. `"__undefined__"` stands for undefined. */
  expected: unknown;
  /** Shown to the student as an example (all others stay hidden) */
  sample?: boolean;
  /** Performance case: fails when it takes longer than this many milliseconds */
  maxMs?: number;
}

export interface BugHuntSpec {
  /** Function the student's input must call */
  fn: string;
  /**
   * For security challenges, where the fix rejects or neutralises hostile input, a plain
   * "buggy differs from reference" check would reward harmless inputs. With `exploit`, an
   * input only counts if the BUGGY result (as JSON text) matches `pattern` (the attack got
   * through) while the reference result does not.
   */
  exploit?: { pattern: string; flags?: string; /** only look at this part of the result, e.g. `text` or `0` */ path?: string };
  cases: BugHuntCase[];
}

export interface CaseOutcome {
  ok: boolean; // false = the snippet threw
  value?: unknown;
  error?: string;
  ms?: number;
}

export interface RunOutcome {
  /** true when the program ran and produced results (even if some snippets threw) */
  ran: boolean;
  results: CaseOutcome[];
  /** Whole-program failure: syntax error, timeout, crash */
  failure?: { type: 'timeout' | 'error'; message: string };
}

const isPython = (language: string) => ['python', 'python3', 'py'].includes(language.trim().toLowerCase());

const JS_FORBIDDEN = /toString|constructor|\bFunction\b|\beval\b|\brequire\b|\bprocess\b|\bimport\b|globalThis|\bglobal\b|__|\bfs\b|child_process/;
const PY_FORBIDDEN = /__|\binspect\b|\bimport\b|\bopen\s*\(|\bexec\b|\beval\b|\bgetattr\b|\bglobals\b|\blocals\b|\bdir\s*\(|\bos\b|\bsys\b|\bsubprocess\b|\bcompile\b/;

/**
 * The adversarial input is code that runs next to the buggy and the reference version.
 * Block anything that could read the source of the function under test or the harness:
 * otherwise `fn.toString()` would "find a bug" without exposing a behaviour difference.
 */
export function validateAdversarialInput(input: string, language: string, fn: string): string | null {
  const text = input.trim();
  if (!text) return 'Write a call that exposes the bug, e.g. ' + fn + '(...)';
  if (text.length > 2000) return 'Input is too long (max 2000 characters)';
  if (!text.includes(fn)) return `Your input must call ${fn}(...)`;
  const forbidden = isPython(language) ? PY_FORBIDDEN : JS_FORBIDDEN;
  if (forbidden.test(text)) return 'This input uses something that is not allowed. Write a plain call to the function.';
  return null;
}

const indent = (code: string, spaces: number) =>
  code
    .split('\n')
    .map((l) => ' '.repeat(spaces) + l)
    .join('\n');

/** An input like `f(1, 2)` is an expression; anything with `;` or newlines is a body that must `return`. */
export function caseFromInput(input: string, expected: unknown = null): BugHuntCase {
  const t = input.trim().replace(/;+\s*$/, '');
  // Ignore `;` and newlines inside string literals (e.g. an SQL payload) when deciding.
  const withoutStrings = t.replace(/(["'`])(?:\\.|(?!\1)[^\\])*\1/g, '""');
  return /;|\n/.test(withoutStrings) ? { body: t, expected } : { expr: t, expected };
}

export function buildProgram(language: string, code: string, cases: BugHuntCase[], marker: string): string {
  if (isPython(language)) {
    const fns = cases
      .map((c, i) => {
        const body = c.body !== undefined ? c.body : `return (${c.expr})`;
        return `def __case_${i}():\n${indent(body, 4)}\n`;
      })
      .join('\n');
    return `${code}

# ---- bug hunt harness ----
import json as __json, math as __math, time as __time

def __ser(v):
    if isinstance(v, float) and (__math.isnan(v) or __math.isinf(v)):
        return str(v)
    if v is None or isinstance(v, (bool, int, float, str)):
        return v
    if isinstance(v, (list, tuple)):
        return [__ser(x) for x in v]
    if isinstance(v, dict):
        return {str(k): __ser(x) for k, x in v.items()}
    if isinstance(v, (set, frozenset)):
        return sorted(__ser(x) for x in v)
    return repr(v)

${fns}
__out = []
for __f in [${cases.map((_, i) => `__case_${i}`).join(', ')}]:
    __t = __time.time()
    try:
        __out.append({"ok": True, "value": __ser(__f()), "ms": (__time.time() - __t) * 1000})
    except BaseException as __e:
        __out.append({"ok": False, "error": type(__e).__name__ + ": " + str(__e), "ms": (__time.time() - __t) * 1000})
print(${JSON.stringify(marker)} + __json.dumps(__out))
`;
  }

  const fns = cases
    .map((c) => (c.body !== undefined ? `async () => {\n${c.body}\n}` : `async () => (\n${c.expr}\n)`))
    .join(',\n');
  return `${code}

// ---- bug hunt harness ----
;(async () => {
  const __ser = (v) => {
    try {
      return JSON.parse(JSON.stringify(v, (k, x) =>
        typeof x === 'number' && !Number.isFinite(x) ? String(x)
        : x === undefined ? '__undefined__'
        : typeof x === 'bigint' ? String(x) : x));
    } catch (e) { return '__unserializable__'; }
  };
  const __cases = [
${fns}
  ];
  const __out = [];
  for (const __c of __cases) {
    const __t = Date.now();
    try {
      const __v = await __c();
      __out.push({ ok: true, value: __ser(__v), ms: Date.now() - __t });
    } catch (__e) {
      __out.push({ ok: false, error: String(__e && __e.name || 'Error') + ': ' + String(__e && __e.message || __e), ms: Date.now() - __t });
    }
  }
  console.log(${JSON.stringify(marker)} + JSON.stringify(__out));
})();
`;
}

export function parseResults(output: string | undefined, marker: string, expectedCount: number): CaseOutcome[] | null {
  if (!output) return null;
  const line = output.split('\n').reverse().find((l) => l.startsWith(marker));
  if (!line) return null;
  try {
    const parsed = JSON.parse(line.slice(marker.length));
    return Array.isArray(parsed) && parsed.length === expectedCount ? parsed : null;
  } catch {
    return null;
  }
}

export function deepEqual(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (typeof a === 'number' && typeof b === 'number') return Number.isNaN(a) && Number.isNaN(b);
  if (a === null || b === null || typeof a !== 'object' || typeof b !== 'object') return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  if (Array.isArray(a) && Array.isArray(b)) {
    return a.length === b.length && a.every((x, i) => deepEqual(x, b[i]));
  }
  const ka = Object.keys(a as object);
  const kb = Object.keys(b as object);
  return ka.length === kb.length && ka.every((k) => deepEqual((a as any)[k], (b as any)[k]));
}

/** Run snippets against `code`. Never throws. */
export async function runCases(
  code: string,
  language: string,
  cases: BugHuntCase[],
  timeLimitMs = 8000
): Promise<RunOutcome> {
  const marker = `@@BH_${randomBytes(12).toString('hex')}@@`;
  const program = buildProgram(language, code, cases, marker);
  const res = await codeExecutionService.executeCode(program, language, '', { timeLimit: timeLimitMs, memoryLimit: 256000, rawCode: true });
  const results = res.success || res.output ? parseResults(res.output, marker, cases.length) : null;
  if (results) return { ran: true, results };
  const timedOut = res.errorType === 'time_limit_exceeded';
  return {
    ran: false,
    results: [],
    failure: {
      type: timedOut ? 'timeout' : 'error',
      message: (res.error || 'The program produced no results').slice(0, 500),
    },
  };
}

export function caseMatches(c: BugHuntCase, o: CaseOutcome): boolean {
  if (!o.ok) return false;
  if (c.maxMs !== undefined && (o.ms ?? 0) > c.maxMs) return false;
  return deepEqual(o.value, c.expected);
}

/** Two outcomes for the same snippet behave differently (different value, or one throws). */
export function outcomesDiffer(a: CaseOutcome, b: CaseOutcome): boolean {
  if (a.ok !== b.ok) return true;
  if (!a.ok) return a.error !== b.error;
  return !deepEqual(a.value, b.value);
}
