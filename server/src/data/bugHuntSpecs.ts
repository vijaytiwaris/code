/**
 * Executable specs for the Bug Hunt challenges.
 *
 * `match` is the entry-point function name found in the challenge's current buggy_code
 * (used by scripts/seedBugHuntSpecs.ts to link a spec to its row). `override` replaces
 * challenge content that could not be tested as written.
 *
 * Every spec is validated by scripts/validateBugHunt.ts:
 *   buggy code must FAIL at least one case, reference solution must pass ALL cases.
 */

import { BugHuntSpec } from '@/services/bugHuntRunner';
import { PHASE2_CATEGORIES } from '@/data/bugHuntPhase2';
import { PHASE2B_CATEGORIES } from '@/data/bugHuntPhase2b';

export interface BugHuntSpecEntry {
  match: string;
  category: string; // canonical slug, see BUG_CATEGORIES
  spec: BugHuntSpec;
  override?: {
    title?: string;
    description: string;
    buggy_code: string;
    reference_solution: string;
    reference_failing_input: string;
  };
}

/** Canonical categories shown in the UI dropdown. */
export const BUG_CATEGORIES: Record<string, string> = {
  'off-by-one': 'Off-by-One Boundary Condition',
  overflow: 'Integer / Precision Overflow',
  'empty-input': 'Empty / Null Input Crash',
  'wrong-data-structure': 'Wrong Data Structure (Quadratic TLE)',
  'stale-state': 'Stale State / Shared Mutable State',
  'type-coercion': 'Sorting / Type Coercion',
  'scope-capture': 'Closure / Variable Capture',
  'shallow-copy': 'Shallow vs Deep Copy',
  'float-precision': 'Floating Point Precision',
  'iterator-invalidation': 'Mutation During Iteration',
  'async-concurrency': 'Async / Concurrency',
  'generator-exhaustion': 'Generator / Iterator Exhaustion',
  'sparse-array': 'Sparse Array / delete',
  ...PHASE2_CATEGORIES,
  ...PHASE2B_CATEGORIES,
};

export const BUG_HUNT_SPECS: BugHuntSpecEntry[] = [
  {
    match: 'binarySearch',
    category: 'off-by-one',
    spec: {
      fn: 'binarySearch',
      cases: [
        { expr: 'binarySearch([1, 2, 3, 4, 5], 3)', expected: 2, sample: true },
        { expr: 'binarySearch([1, 2, 3, 4, 5], 2)', expected: 1, sample: true },
        { expr: 'binarySearch([5], 5)', expected: 0 },
        { expr: 'binarySearch([1, 3, 5, 7], 7)', expected: 3 },
        { expr: 'binarySearch([1, 3, 5, 7], 4)', expected: -1 },
        { expr: 'binarySearch([], 1)', expected: -1 },
      ],
    },
  },
  {
    match: 'findPeakElement',
    category: 'overflow',
    spec: {
      fn: 'midpoint',
      cases: [
        { expr: 'midpoint(2, 6)', expected: 4, sample: true },
        { expr: 'midpoint(0, 0)', expected: 0, sample: true },
        { expr: 'midpoint(1500000000, 1800000000)', expected: 1650000000 },
        { expr: 'midpoint(2147483647, 2147483647)', expected: 2147483647 },
        { expr: 'midpoint(2000000000, 2100000000)', expected: 2050000000 },
      ],
    },
    override: {
      description:
        'A binary-search helper computes the midpoint of two indices. It works on small inputs but returns wrong values for large indices.',
      buggy_code: `function midpoint(left, right) {
  // BUG: the bit shift converts the sum to a 32-bit signed integer,
  // so left + right wraps around once it exceeds 2^31 - 1.
  return (left + right) >> 1;
}`,
      reference_solution: `function midpoint(left, right) {
  return left + Math.floor((right - left) / 2);
}`,
      reference_failing_input: 'midpoint(1500000000, 1800000000)',
    },
  },
  {
    match: 'calculateMedian',
    category: 'empty-input',
    spec: {
      fn: 'calculateMedian',
      cases: [
        { expr: 'calculateMedian([1, 3, 2])', expected: 2, sample: true },
        { expr: 'calculateMedian([1, 2, 3, 4])', expected: 2.5, sample: true },
        { expr: 'calculateMedian([])', expected: null },
        { expr: 'calculateMedian([7])', expected: 7 },
        { expr: 'calculateMedian([5, 1])', expected: 3 },
      ],
    },
  },
  {
    match: 'containsDuplicate',
    category: 'wrong-data-structure',
    spec: {
      fn: 'containsDuplicate',
      cases: [
        { expr: 'containsDuplicate([1, 2, 3, 1])', expected: true, sample: true },
        { expr: 'containsDuplicate([1, 2, 3, 4])', expected: false, sample: true },
        { expr: 'containsDuplicate([])', expected: false },
        { expr: 'containsDuplicate([1, 1])', expected: true },
        {
          expr: 'containsDuplicate(Array.from({ length: 100000 }, (_, i) => i))',
          expected: false,
          maxMs: 400,
        },
      ],
    },
  },
  {
    match: 'tallyFrequencies',
    category: 'stale-state',
    spec: {
      fn: 'tallyFrequencies',
      cases: [
        { expr: 'tallyFrequencies(["apple", "banana", "apple"])', expected: { apple: 2, banana: 1 }, sample: true },
        { body: "tallyFrequencies(['a']);\nreturn tallyFrequencies(['b']);", expected: { b: 1 } },
        { body: "const base = { x: 1 };\ntallyFrequencies(['x'], base);\nreturn base;", expected: { x: 1 } },
      ],
    },
  },
  {
    match: 'maxWindowLength',
    category: 'off-by-one',
    spec: {
      fn: 'maxWindowLength',
      cases: [
        { expr: 'maxWindowLength([1, 2, 3], 3)', expected: 2, sample: true },
        { expr: 'maxWindowLength([10], 5)', expected: 0 },
        { expr: 'maxWindowLength([], 5)', expected: 0 },
        { expr: 'maxWindowLength([2, 2, 2], 4)', expected: 2 },
        { expr: 'maxWindowLength([1], 5)', expected: 1 },
      ],
    },
    override: {
      description:
        'Returns the length of the longest contiguous subarray whose sum is at most `limit`, but the answer is always one too small.',
      buggy_code: `function maxWindowLength(nums, limit) {
  let left = 0, sum = 0, best = 0;
  for (let right = 0; right < nums.length; right++) {
    sum += nums[right];
    while (sum > limit && left <= right) {
      sum -= nums[left++];
    }
    // BUG: the window [left, right] holds right - left + 1 elements
    best = Math.max(best, right - left);
  }
  return best;
}`,
      reference_solution: `function maxWindowLength(nums, limit) {
  let left = 0, sum = 0, best = 0;
  for (let right = 0; right < nums.length; right++) {
    sum += nums[right];
    while (sum > limit && left <= right) {
      sum -= nums[left++];
    }
    best = Math.max(best, right - left + 1);
  }
  return best;
}`,
      reference_failing_input: 'maxWindowLength([1], 5) returns 0 instead of 1',
    },
  },
  {
    match: 'processQueue',
    category: 'wrong-data-structure',
    spec: {
      fn: 'reverseItems',
      cases: [
        { expr: 'reverseItems([1, 2, 3])', expected: [3, 2, 1], sample: true },
        { expr: 'reverseItems([])', expected: [] },
        { expr: "reverseItems(['a'])", expected: ['a'] },
        {
          expr: 'reverseItems(Array.from({ length: 100000 }, (_, i) => i)).slice(0, 3)',
          expected: [99999, 99998, 99997],
          maxMs: 300,
        },
      ],
    },
    override: {
      title: 'Building a Reversed List with unshift() Causing O(N^2) Slowdown',
      description:
        'Reverses a list by inserting every element at the front of a new array. It is correct, but becomes extremely slow on large inputs.',
      buggy_code: `function reverseItems(items) {
  const out = [];
  for (const x of items) {
    // BUG: unshift() shifts every existing element on each call -> O(N^2) overall
    out.unshift(x);
  }
  return out;
}`,
      reference_solution: `function reverseItems(items) {
  const out = [];
  for (let i = items.length - 1; i >= 0; i--) out.push(items[i]);
  return out;
}`,
      reference_failing_input: 'reverseItems(Array.from({ length: 100000 }, (_, i) => i)) is far too slow',
    },
  },
  {
    match: 'rangeAverage',
    category: 'empty-input',
    spec: {
      fn: 'rangeAverage',
      cases: [
        { expr: 'rangeAverage([2, 4, 6], 0, 2)', expected: 4, sample: true },
        { expr: 'rangeAverage([], 0, 0)', expected: null },
        { expr: 'rangeAverage([1, 2, 3], 2, 1)', expected: null },
        { expr: 'rangeAverage([5], 0, 0)', expected: 5 },
      ],
    },
  },
  {
    match: 'modFactorial',
    category: 'overflow',
    spec: {
      fn: 'modFactorial',
      cases: [
        { expr: 'modFactorial(5)', expected: 120, sample: true },
        { expr: 'modFactorial(1)', expected: 1 },
        { expr: 'modFactorial(20)', expected: 146326063 },
        { expr: 'modFactorial(25)', expected: 440732388 },
      ],
    },
  },
  {
    match: 'fibWithMod',
    category: 'stale-state',
    spec: {
      fn: 'fibWithMod',
      cases: [
        { expr: 'fibWithMod(10, 100)', expected: 55, sample: true },
        { body: 'fibWithMod(10, 100);\nreturn fibWithMod(10, 7);', expected: 6 },
        { body: 'fibWithMod(12, 1000);\nreturn fibWithMod(12, 13);', expected: 1 },
      ],
    },
  },
  {
    match: 'splitChunks',
    category: 'off-by-one',
    spec: {
      fn: 'splitChunks',
      cases: [
        { expr: 'splitChunks([1, 2, 3, 4], 2)', expected: [[1, 2], [3, 4]], sample: true },
        { expr: 'splitChunks([1, 2, 3, 4, 5], 2)', expected: [[1, 2], [3, 4], [5]], sample: true },
        { expr: 'splitChunks([10], 1)', expected: [[10]] },
        { expr: 'splitChunks([], 3)', expected: [] },
      ],
    },
  },
  {
    match: 'sortAscending',
    category: 'type-coercion',
    spec: {
      fn: 'sortAscending',
      cases: [
        { expr: 'sortAscending([10, 2, 5, 1])', expected: [1, 2, 5, 10], sample: true },
        { expr: 'sortAscending([100, 20, 3])', expected: [3, 20, 100] },
        { expr: 'sortAscending([5, -1, 0])', expected: [-1, 0, 5] },
      ],
    },
  },
  {
    match: 'append_to_list',
    category: 'stale-state',
    spec: {
      fn: 'append_to_list',
      cases: [
        { expr: "append_to_list('a')", expected: ['a'], sample: true },
        { body: 'append_to_list(1)\nreturn append_to_list(2)', expected: [2] },
        { expr: 'append_to_list(10, [1, 2])', expected: [1, 2, 10] },
      ],
    },
  },
  {
    match: 'createIndexLoggers',
    category: 'scope-capture',
    spec: {
      fn: 'createIndexLoggers',
      cases: [
        { expr: 'createIndexLoggers(3)', expected: [0, 1, 2], sample: true },
        { expr: 'createIndexLoggers(1)', expected: [0] },
        { expr: 'createIndexLoggers(5)', expected: [0, 1, 2, 3, 4] },
        { expr: 'createIndexLoggers(0)', expected: [] },
      ],
    },
  },
  {
    match: 'cloneAndModifyGrid',
    category: 'shallow-copy',
    spec: {
      fn: 'cloneAndModifyGrid',
      cases: [
        { expr: 'cloneAndModifyGrid([[1, 2], [3, 4]], 0, 0, 99)', expected: [[99, 2], [3, 4]], sample: true },
        { body: 'const g = [[0, 0], [0, 0]];\ncloneAndModifyGrid(g, 0, 1, 9);\nreturn g;', expected: [[0, 0], [0, 0]] },
        { expr: 'cloneAndModifyGrid([[0]], 0, 0, 1)', expected: [[1]] },
      ],
    },
  },
  {
    match: 'hasBalancedTotals',
    category: 'float-precision',
    spec: {
      fn: 'hasBalancedTotals',
      cases: [
        { expr: 'hasBalancedTotals(0.1 + 0.2, 0.3)', expected: true, sample: true },
        { expr: 'hasBalancedTotals(1.0, 1.0)', expected: true, sample: true },
        { expr: 'hasBalancedTotals(0.1 + 0.7, 0.8)', expected: true },
        { expr: 'hasBalancedTotals(1, 2)', expected: false },
      ],
    },
  },
  {
    match: 'remove_evens',
    category: 'iterator-invalidation',
    spec: {
      fn: 'remove_evens',
      cases: [
        { expr: 'remove_evens([1, 2, 3, 4])', expected: [1, 3], sample: true },
        { expr: 'remove_evens([2, 4, 6])', expected: [], sample: true },
        { expr: 'remove_evens([2, 2, 2])', expected: [] },
        { expr: 'remove_evens([1, 3])', expected: [1, 3] },
      ],
    },
  },
  {
    match: 'processSequentially',
    category: 'async-concurrency',
    spec: {
      fn: 'processSequentially',
      cases: [
        { expr: 'processSequentially([1, 2], async (x) => x * 2)', expected: [2, 4], sample: true },
        { expr: 'processSequentially([], async (x) => x)', expected: [] },
        {
          expr: 'processSequentially([30, 10, 20], (x) => new Promise((r) => setTimeout(() => r(x), x)))',
          expected: [30, 10, 20],
        },
      ],
    },
  },
  {
    match: 'get_stream_range',
    category: 'generator-exhaustion',
    spec: {
      fn: 'get_stream_range',
      cases: [
        { expr: 'get_stream_range(x for x in [1, 5, 10])', expected: 9, sample: true },
        { expr: 'get_stream_range(x for x in [42])', expected: 0 },
        { expr: 'get_stream_range(iter([3, 1, 2]))', expected: 2 },
      ],
    },
  },
  {
    match: 'removeIndex',
    category: 'sparse-array',
    spec: {
      fn: 'removeIndex',
      cases: [
        { expr: 'removeIndex([1, 2, 3], 1)', expected: [1, 3], sample: true },
        { expr: 'removeIndex([10], 0)', expected: [] },
        { expr: 'removeIndex([1, 2, 3], 2)', expected: [1, 2] },
      ],
    },
  },
];
