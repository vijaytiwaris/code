/**
 * Phase 2 (part 2): async/race bugs, happy-path-only code, silent wrong answers.
 * Validated at seed time like the other challenge sets.
 */

import { NewChallenge } from '@/data/bugHuntPhase2';

export const PHASE2B_CATEGORIES: Record<string, string> = {
  'race-condition': 'Race Condition / Lost Update',
  'missing-await': 'Missing await / Unhandled Rejection',
  'happy-path-only': 'Handles Only the Happy Path',
  'rounding-error': 'Rounding / Precision Error',
  'wrong-formula': 'Wrong Formula / Logic',
  truthiness: 'Falsy-Value Check (0, "", null)',
  'string-comparison': 'String vs Numeric Comparison',
  'input-mutation': "Mutating the Caller's Input",
};

export const PHASE2B_CHALLENGES: NewChallenge[] = [
  // ------------------------------------------------------------ async / races
  {
    title: 'map(async) Returns Promises, Not Users',
    description: 'loadAll(ids, fetchUser) should resolve to the array of loaded users in the same order as ids. The caller gets an array of pending promises instead.',
    language: 'JavaScript',
    difficulty: 'Easy',
    category: 'missing-await',
    buggy_code: `async function loadAll(ids, fetchUser) {
  return ids.map(async (id) => await fetchUser(id));
}`,
    reference_solution: `async function loadAll(ids, fetchUser) {
  return Promise.all(ids.map((id) => fetchUser(id)));
}`,
    reference_failing_input: 'loadAll([1, 2], async (id) => ({ id }))',
    spec: {
      fn: 'loadAll',
      cases: [
        { expr: 'loadAll([1, 2], async (id) => ({ id }))', expected: [{ id: 1 }, { id: 2 }], sample: true },
        { expr: 'loadAll([], async (id) => id)', expected: [] },
        { expr: 'loadAll([3, 1, 2], (id) => new Promise((r) => setTimeout(() => r(id * 10), id * 5)))', expected: [30, 10, 20] },
      ],
    },
  },
  {
    title: 'Sequential await in a Loop Makes Every Request Wait',
    description: 'fetchAll(urls, get) calls get(url) for each url and returns results in order. The requests are independent, so they should run concurrently: five 40 ms requests must finish well under 150 ms in total.',
    language: 'JavaScript',
    difficulty: 'Medium',
    category: 'async-concurrency',
    buggy_code: `async function fetchAll(urls, get) {
  const results = [];
  for (const url of urls) {
    results.push(await get(url));
  }
  return results;
}`,
    reference_solution: `async function fetchAll(urls, get) {
  return Promise.all(urls.map((url) => get(url)));
}`,
    reference_failing_input: 'fetchAll([1, 2, 3, 4, 5], (u) => new Promise((r) => setTimeout(() => r(u), 40)))',
    spec: {
      fn: 'fetchAll',
      cases: [
        { expr: 'fetchAll([1, 2], async (u) => u * 2)', expected: [2, 4], sample: true },
        { expr: 'fetchAll([], async (u) => u)', expected: [] },
        {
          body: `const t = Date.now();\nconst r = await fetchAll([1, 2, 3, 4, 5], (u) => new Promise((res) => setTimeout(() => res(u), 40)));\nreturn r.join(',') === '1,2,3,4,5' && Date.now() - t < 150;`,
          expected: true,
        },
      ],
    },
  },
  {
    title: 'Concurrent Counter Loses Updates',
    description: 'incrementAll(store, n) starts n increments at the same time and returns store.value. Each increment must add exactly 1, so after n increments the value must be n. Today concurrent increments overwrite each other.',
    language: 'JavaScript',
    difficulty: 'Hard',
    category: 'race-condition',
    buggy_code: `async function increment(store) {
  const current = store.value;
  await new Promise((resolve) => setTimeout(resolve, 5));
  store.value = current + 1;
}

async function incrementAll(store, n) {
  await Promise.all(Array.from({ length: n }, () => increment(store)));
  return store.value;
}`,
    reference_solution: `async function increment(store) {
  await new Promise((resolve) => setTimeout(resolve, 5));
  store.value += 1;
}

async function incrementAll(store, n) {
  await Promise.all(Array.from({ length: n }, () => increment(store)));
  return store.value;
}`,
    reference_failing_input: 'incrementAll({ value: 0 }, 3)',
    spec: {
      fn: 'incrementAll',
      cases: [
        { expr: 'incrementAll({ value: 0 }, 1)', expected: 1, sample: true },
        { expr: 'incrementAll({ value: 0 }, 5)', expected: 5 },
        { expr: 'incrementAll({ value: 10 }, 3)', expected: 13 },
        { expr: 'incrementAll({ value: 0 }, 0)', expected: 0 },
      ],
    },
  },
  {
    title: 'try/catch Around a Promise That Is Never Awaited',
    description: 'safeCall(fn) runs the async function fn and returns its result, or the string "fallback" if fn fails. Today a failing fn still rejects the caller.',
    language: 'JavaScript',
    difficulty: 'Easy',
    category: 'missing-await',
    buggy_code: `async function safeCall(fn) {
  try {
    return fn();
  } catch (err) {
    return 'fallback';
  }
}`,
    reference_solution: `async function safeCall(fn) {
  try {
    return await fn();
  } catch (err) {
    return 'fallback';
  }
}`,
    reference_failing_input: `safeCall(async () => { throw new Error('boom'); })`,
    spec: {
      fn: 'safeCall',
      cases: [
        { expr: `safeCall(async () => 'ok')`, expected: 'ok', sample: true },
        { expr: `safeCall(async () => { throw new Error('boom'); })`, expected: 'fallback' },
        { expr: `safeCall(() => Promise.reject(new Error('x')))`, expected: 'fallback' },
      ],
    },
  },
  {
    title: 'Promise.all Drops Every Result When One Task Fails',
    description: 'loadAvailable(tasks) runs async task functions and returns the results of the ones that succeed, in order. Failed tasks are skipped. One failure currently loses everything.',
    language: 'JavaScript',
    difficulty: 'Medium',
    category: 'async-concurrency',
    buggy_code: `async function loadAvailable(tasks) {
  return Promise.all(tasks.map((t) => t()));
}`,
    reference_solution: `async function loadAvailable(tasks) {
  const settled = await Promise.allSettled(tasks.map((t) => t()));
  return settled.filter((s) => s.status === 'fulfilled').map((s) => s.value);
}`,
    reference_failing_input: `loadAvailable([async () => 1, async () => { throw new Error('x'); }, async () => 3])`,
    spec: {
      fn: 'loadAvailable',
      cases: [
        { expr: 'loadAvailable([async () => 1, async () => 2])', expected: [1, 2], sample: true },
        { expr: `loadAvailable([async () => 1, async () => { throw new Error('x'); }, async () => 3])`, expected: [1, 3] },
        { expr: `loadAvailable([async () => { throw new Error('x'); }])`, expected: [] },
        { expr: 'loadAvailable([])', expected: [] },
      ],
    },
  },
  {
    title: 'Cache That Loads the Same Key Three Times at Once',
    description: 'getOnce(key, loader) returns the cached value for key, calling loader() only once per key even when many callers ask at the same moment (before the first load has finished).',
    language: 'JavaScript',
    difficulty: 'Hard',
    category: 'race-condition',
    buggy_code: `const cache = new Map();

async function getOnce(key, loader) {
  if (cache.has(key)) return cache.get(key);
  const value = await loader();
  cache.set(key, value);
  return value;
}`,
    reference_solution: `const cache = new Map();

async function getOnce(key, loader) {
  if (!cache.has(key)) cache.set(key, loader());
  return cache.get(key);
}`,
    reference_failing_input: `getOnce('k', async () => 1)`,
    spec: {
      fn: 'getOnce',
      cases: [
        { expr: `getOnce('solo', async () => 'v')`, expected: 'v', sample: true },
        {
          body: `let calls = 0;\nconst loader = async () => { calls++; await new Promise((r) => setTimeout(r, 10)); return 'v'; };\nawait Promise.all([getOnce('a', loader), getOnce('a', loader), getOnce('a', loader)]);\nreturn calls;`,
          expected: 1,
        },
        {
          body: `const loader = async () => { await new Promise((r) => setTimeout(r, 5)); return 'x'; };\nconst out = await Promise.all([getOnce('b', loader), getOnce('b', loader)]);\nreturn out.join(',');`,
          expected: 'x,x',
        },
      ],
    },
  },
  {
    title: 'Tasks Meant to Run One After Another Run All at Once',
    description: 'runInOrder(tasks) runs async task functions strictly one after another and returns their results in the original order. Tasks may take different times.',
    language: 'JavaScript',
    difficulty: 'Medium',
    category: 'race-condition',
    buggy_code: `async function runInOrder(tasks) {
  const out = [];
  await Promise.all(
    tasks.map(async (task) => {
      out.push(await task());
    })
  );
  return out;
}`,
    reference_solution: `async function runInOrder(tasks) {
  const out = [];
  for (const task of tasks) {
    out.push(await task());
  }
  return out;
}`,
    reference_failing_input: 'runInOrder([() => new Promise((r) => setTimeout(() => r(0), 30)), async () => 1])',
    spec: {
      fn: 'runInOrder',
      cases: [
        { expr: 'runInOrder([async () => 1, async () => 2])', expected: [1, 2], sample: true },
        { expr: 'runInOrder([])', expected: [] },
        {
          body: `const log = [];\nconst mk = (i, ms) => async () => { log.push('s' + i); await new Promise((r) => setTimeout(r, ms)); log.push('e' + i); return i; };\nconst r = await runInOrder([mk(0, 30), mk(1, 10), mk(2, 20)]);\nreturn r.join(',') + '|' + log.join(',');`,
          expected: '0,1,2|s0,e0,s1,e1,s2,e2',
        },
      ],
    },
  },

  // -------------------------------------------------------- happy path only
  {
    title: 'parseAge Trusts That the Input Is a Number',
    description: 'parseAge(input) returns the age as an integer for strings like "25" or " 42 " (surrounding spaces allowed). It must return null for empty strings, text, partial numbers like "12abc", negative numbers, and ages above 150.',
    language: 'JavaScript',
    difficulty: 'Easy',
    category: 'happy-path-only',
    buggy_code: `function parseAge(input) {
  return parseInt(input, 10);
}`,
    reference_solution: `function parseAge(input) {
  const s = String(input).trim();
  if (!/^\\d+$/.test(s)) return null;
  const n = parseInt(s, 10);
  return n >= 0 && n <= 150 ? n : null;
}`,
    reference_failing_input: `parseAge('12abc')`,
    spec: {
      fn: 'parseAge',
      cases: [
        { expr: `parseAge('25')`, expected: 25, sample: true },
        { expr: `parseAge(' 42 ')`, expected: 42 },
        { expr: `parseAge('abc')`, expected: null },
        { expr: `parseAge('')`, expected: null },
        { expr: `parseAge('-5')`, expected: null },
        { expr: `parseAge('200')`, expected: null },
        { expr: `parseAge('12abc')`, expected: null },
      ],
    },
  },
  {
    title: 'Initials Generator Breaks on Extra Spaces and Empty Names',
    description: 'getInitials(name) returns the uppercase first letters of each word: "john smith" -> "JS". Extra spaces between or around words are ignored; an empty or blank name gives "".',
    language: 'JavaScript',
    difficulty: 'Easy',
    category: 'happy-path-only',
    buggy_code: `function getInitials(name) {
  return name.split(' ').map((w) => w[0].toUpperCase()).join('');
}`,
    reference_solution: `function getInitials(name) {
  return name
    .trim()
    .split(/\\s+/)
    .filter(Boolean)
    .map((w) => w[0])
    .join('')
    .toUpperCase();
}`,
    reference_failing_input: `getInitials('  ada   lovelace ')`,
    spec: {
      fn: 'getInitials',
      cases: [
        { expr: `getInitials('john smith')`, expected: 'JS', sample: true },
        { expr: `getInitials('  ada   lovelace ')`, expected: 'AL' },
        { expr: `getInitials('')`, expected: '' },
        { expr: `getInitials('madonna')`, expected: 'M' },
        { expr: `getInitials('   ')`, expected: '' },
      ],
    },
  },
  {
    title: 'Percentage Helper Divides by Zero',
    description: 'percentage(part, total) returns part as a percentage of total, rounded to 1 decimal place. When total is 0 it returns 0.0.',
    language: 'Python',
    difficulty: 'Easy',
    category: 'happy-path-only',
    buggy_code: `def percentage(part, total):
    return round(part / total * 100, 1)`,
    reference_solution: `def percentage(part, total):
    if total == 0:
        return 0.0
    return round(part / total * 100, 1)`,
    reference_failing_input: 'percentage(1, 0)',
    spec: {
      fn: 'percentage',
      cases: [
        { expr: 'percentage(1, 4)', expected: 25, sample: true },
        { expr: 'percentage(1, 0)', expected: 0 },
        { expr: 'percentage(0, 5)', expected: 0 },
        { expr: 'percentage(1, 3)', expected: 33.3 },
      ],
    },
  },
  {
    title: 'Deep Property Lookup Crashes on Missing Keys',
    description: 'getNested(obj, path, fallback) reads a dotted path such as "user.address.city". If any part of the path is missing (or an intermediate value is null) it returns fallback instead of throwing.',
    language: 'JavaScript',
    difficulty: 'Medium',
    category: 'happy-path-only',
    buggy_code: `function getNested(obj, path, fallback) {
  return path.split('.').reduce((acc, key) => acc[key], obj);
}`,
    reference_solution: `function getNested(obj, path, fallback) {
  let cur = obj;
  for (const key of path.split('.')) {
    if (cur === null || cur === undefined || !(key in Object(cur))) return fallback;
    cur = cur[key];
  }
  return cur;
}`,
    reference_failing_input: `getNested({ user: {} }, 'user.address.city', 'n/a')`,
    spec: {
      fn: 'getNested',
      cases: [
        { expr: `getNested({ user: { address: { city: 'Pune' } } }, 'user.address.city', 'n/a')`, expected: 'Pune', sample: true },
        { expr: `getNested({ user: {} }, 'user.address.city', 'n/a')`, expected: 'n/a' },
        { expr: `getNested({ user: null }, 'user.name', 'n/a')`, expected: 'n/a' },
        { expr: `getNested({ a: 0 }, 'a', 5)`, expected: 0 },
        { expr: `getNested({}, 'a', 'x')`, expected: 'x' },
      ],
    },
  },
  {
    title: 'first_word Crashes on Empty Text',
    description: 'first_word(s) returns the first whitespace-separated word of s, or "" when s is empty or only whitespace.',
    language: 'Python',
    difficulty: 'Easy',
    category: 'happy-path-only',
    buggy_code: `def first_word(s):
    return s.split()[0]`,
    reference_solution: `def first_word(s):
    parts = s.split()
    return parts[0] if parts else ""`,
    reference_failing_input: `first_word('')`,
    spec: {
      fn: 'first_word',
      cases: [
        { expr: `first_word('hello world')`, expected: 'hello', sample: true },
        { expr: `first_word('')`, expected: '' },
        { expr: `first_word('   ')`, expected: '' },
        { expr: `first_word('  lead')`, expected: 'lead' },
      ],
    },
  },
  {
    title: 'Math.max(...nums) on Empty and Huge Arrays',
    description: 'maxOf(nums) returns the largest number, or null for an empty array. It must also work for arrays with hundreds of thousands of items.',
    language: 'JavaScript',
    difficulty: 'Medium',
    category: 'happy-path-only',
    buggy_code: `function maxOf(nums) {
  return Math.max(...nums);
}`,
    reference_solution: `function maxOf(nums) {
  if (nums.length === 0) return null;
  let best = nums[0];
  for (const n of nums) if (n > best) best = n;
  return best;
}`,
    reference_failing_input: 'maxOf([])',
    spec: {
      fn: 'maxOf',
      cases: [
        { expr: 'maxOf([3, 9, 2])', expected: 9, sample: true },
        { expr: 'maxOf([])', expected: null },
        { expr: 'maxOf([-1, -5])', expected: -1 },
        { expr: 'maxOf(Array.from({ length: 300000 }, (_, i) => i))', expected: 299999 },
      ],
    },
  },
  {
    title: 'Comma-Separated Parser Fails on Spaces and Trailing Commas',
    description: 'read_ints(text) turns "1, 2,3," into [1, 2, 3]. Spaces around numbers are ignored and empty pieces are skipped; empty text gives [].',
    language: 'Python',
    difficulty: 'Easy',
    category: 'happy-path-only',
    buggy_code: `def read_ints(text):
    return [int(x) for x in text.split(',')]`,
    reference_solution: `def read_ints(text):
    return [int(x.strip()) for x in text.split(',') if x.strip()]`,
    reference_failing_input: `read_ints('1, 2,3,')`,
    spec: {
      fn: 'read_ints',
      cases: [
        { expr: `read_ints('1,2,3')`, expected: [1, 2, 3], sample: true },
        { expr: `read_ints('1, 2,3,')`, expected: [1, 2, 3] },
        { expr: `read_ints('')`, expected: [] },
        { expr: `read_ints('5')`, expected: [5] },
      ],
    },
  },

  // ------------------------------------------------------ silent wrong answers
  {
    title: 'Money Rounding That Is Off by One Cent',
    description: 'roundMoney(x) rounds to 2 decimals, halves rounding up: 1.005 -> 1.01. The current version returns 1 for that input without any error.',
    language: 'JavaScript',
    difficulty: 'Medium',
    category: 'rounding-error',
    buggy_code: `function roundMoney(x) {
  return Math.round(x * 100) / 100;
}`,
    reference_solution: `function roundMoney(x) {
  return Math.round((x + Number.EPSILON) * 100) / 100;
}`,
    reference_failing_input: 'roundMoney(1.005)',
    spec: {
      fn: 'roundMoney',
      cases: [
        { expr: 'roundMoney(3.5)', expected: 3.5, sample: true },
        { expr: 'roundMoney(1.005)', expected: 1.01 },
        { expr: 'roundMoney(0.1)', expected: 0.1 },
        { expr: 'roundMoney(2)', expected: 2 },
      ],
    },
  },
  {
    title: 'topThree Reorders the Caller\'s Array',
    description: 'topThree(scores) returns the three highest scores, highest first. The array passed in must stay exactly as it was.',
    language: 'JavaScript',
    difficulty: 'Easy',
    category: 'input-mutation',
    buggy_code: `function topThree(scores) {
  return scores.sort((a, b) => b - a).slice(0, 3);
}`,
    reference_solution: `function topThree(scores) {
  return [...scores].sort((a, b) => b - a).slice(0, 3);
}`,
    reference_failing_input: 'const s = [3, 1, 2, 5]; topThree(s); return s;',
    spec: {
      fn: 'topThree',
      cases: [
        { expr: 'topThree([3, 1, 2, 5])', expected: [5, 3, 2], sample: true },
        { body: 'const s = [3, 1, 2, 5];\ntopThree(s);\nreturn s;', expected: [3, 1, 2, 5] },
        { expr: 'topThree([1])', expected: [1] },
      ],
    },
  },
  {
    title: 'Percent Change Divides by the Wrong Number',
    description: 'percentChange(oldValue, newValue) = (new - old) / old * 100. Going from 100 to 150 is +50. If oldValue is 0 return null.',
    language: 'JavaScript',
    difficulty: 'Easy',
    category: 'wrong-formula',
    buggy_code: `function percentChange(oldValue, newValue) {
  return ((newValue - oldValue) / newValue) * 100;
}`,
    reference_solution: `function percentChange(oldValue, newValue) {
  if (oldValue === 0) return null;
  return ((newValue - oldValue) / oldValue) * 100;
}`,
    reference_failing_input: 'percentChange(100, 150)',
    spec: {
      fn: 'percentChange',
      cases: [
        { expr: 'percentChange(100, 150)', expected: 50, sample: true },
        { expr: 'percentChange(200, 100)', expected: -50 },
        { expr: 'percentChange(0, 5)', expected: null },
        { expr: 'percentChange(50, 50)', expected: 0 },
      ],
    },
  },
  {
    title: 'Leap Year Rule Missing One Exception',
    description: 'isLeapYear(year): divisible by 4 is a leap year, except centuries, unless divisible by 400. 2000 and 2024 are leap years; 1900 and 2023 are not.',
    language: 'JavaScript',
    difficulty: 'Easy',
    category: 'wrong-formula',
    buggy_code: `function isLeapYear(year) {
  return year % 4 === 0 && year % 100 !== 0;
}`,
    reference_solution: `function isLeapYear(year) {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}`,
    reference_failing_input: 'isLeapYear(2000)',
    spec: {
      fn: 'isLeapYear',
      cases: [
        { expr: 'isLeapYear(2024)', expected: true, sample: true },
        { expr: 'isLeapYear(2023)', expected: false, sample: true },
        { expr: 'isLeapYear(2000)', expected: true },
        { expr: 'isLeapYear(1900)', expected: false },
      ],
    },
  },
  {
    title: 'Version Compare Uses String Order',
    description: 'compareVersions(a, b) compares dotted version strings numerically and returns 1, 0 or -1. "1.10.0" is newer than "1.9.0"; missing parts count as 0, so "1.0" equals "1.0.0".',
    language: 'JavaScript',
    difficulty: 'Medium',
    category: 'string-comparison',
    buggy_code: `function compareVersions(a, b) {
  return a > b ? 1 : a < b ? -1 : 0;
}`,
    reference_solution: `function compareVersions(a, b) {
  const pa = a.split('.').map(Number);
  const pb = b.split('.').map(Number);
  const len = Math.max(pa.length, pb.length);
  for (let i = 0; i < len; i++) {
    const x = pa[i] || 0;
    const y = pb[i] || 0;
    if (x > y) return 1;
    if (x < y) return -1;
  }
  return 0;
}`,
    reference_failing_input: `compareVersions('1.10.0', '1.9.0')`,
    spec: {
      fn: 'compareVersions',
      cases: [
        { expr: `compareVersions('1.2.0', '1.1.0')`, expected: 1, sample: true },
        { expr: `compareVersions('1.10.0', '1.9.0')`, expected: 1 },
        { expr: `compareVersions('2.0', '10.0')`, expected: -1 },
        { expr: `compareVersions('1.0', '1.0.0')`, expected: 0 },
      ],
    },
  },
  {
    title: 'Splitting a Bill Loses a Cent',
    description: 'split_bill(total_cents, people) returns a list of integer cent amounts, one per person, that add up to exactly total_cents. Any remainder is handed out one cent at a time to the first people.',
    language: 'Python',
    difficulty: 'Medium',
    category: 'rounding-error',
    buggy_code: `def split_bill(total_cents, people):
    return [total_cents // people] * people`,
    reference_solution: `def split_bill(total_cents, people):
    base, rem = divmod(total_cents, people)
    return [base + 1 if i < rem else base for i in range(people)]`,
    reference_failing_input: 'split_bill(100, 3)',
    spec: {
      fn: 'split_bill',
      cases: [
        { expr: 'split_bill(99, 3)', expected: [33, 33, 33], sample: true },
        { expr: 'split_bill(100, 3)', expected: [34, 33, 33] },
        { expr: 'split_bill(10, 4)', expected: [3, 3, 2, 2] },
        { body: 'return sum(split_bill(101, 7)) == 101', expected: true },
      ],
    },
  },
  {
    title: 'Word Counter Counts Spaces, Not Words',
    description: 'countWords(text) returns the number of words (runs of non-space characters). Repeated, leading or trailing spaces do not add words; empty text has 0.',
    language: 'JavaScript',
    difficulty: 'Easy',
    category: 'happy-path-only',
    buggy_code: `function countWords(text) {
  return text.split(' ').length;
}`,
    reference_solution: `function countWords(text) {
  const t = text.trim();
  return t === '' ? 0 : t.split(/\\s+/).length;
}`,
    reference_failing_input: `countWords('hello  world')`,
    spec: {
      fn: 'countWords',
      cases: [
        { expr: `countWords('hello world')`, expected: 2, sample: true },
        { expr: `countWords('hello  world')`, expected: 2 },
        { expr: `countWords('')`, expected: 0 },
        { expr: `countWords(' a b ')`, expected: 2 },
      ],
    },
  },
  {
    title: 'Volume Setting Treats 0 as Missing',
    description: 'setVolume(v) returns v, or the default 50 when v is undefined or null. Volume 0 (muted) is a valid value and must stay 0.',
    language: 'JavaScript',
    difficulty: 'Easy',
    category: 'truthiness',
    buggy_code: `function setVolume(v) {
  return v || 50;
}`,
    reference_solution: `function setVolume(v) {
  return v ?? 50;
}`,
    reference_failing_input: 'setVolume(0)',
    spec: {
      fn: 'setVolume',
      cases: [
        { expr: 'setVolume(30)', expected: 30, sample: true },
        { expr: 'setVolume(undefined)', expected: 50, sample: true },
        { expr: 'setVolume(0)', expected: 0 },
        { expr: 'setVolume(null)', expected: 50 },
      ],
    },
  },
];
