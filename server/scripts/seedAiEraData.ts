/**
 * Seed Script: AI-Era Real-World Problems and Bug Hunt Challenges
 */

import { Pool } from 'pg';
import * as dotenv from 'dotenv';
dotenv.config();

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432', 10),
  database: process.env.DB_NAME || 'code',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'ekta',
});

const REAL_WORLD_PROBLEMS = [
  {
    title: 'Token Bucket Rate Limiter',
    slug: 'token-bucket-rate-limiter',
    statement: `### System Problem: Token Bucket Rate Limiter

Implement a Token Bucket algorithm used by API gateways (e.g., Stripe, Cloudflare) to rate-limit client requests.

#### Specifications:
1. The bucket has a maximum capacity \`maxTokens\`.
2. Tokens refill continuously at a rate of \`refillRatePerSec\` tokens per second.
3. Each call to \`allowRequest(tokensRequired, timestampMs)\` checks if enough tokens are available:
   - If yes, deduct tokens and return \`true\`.
   - If no, return \`false\`.
4. The bucket never exceeds \`maxTokens\`.

#### Constraints:
- \`1 <= maxTokens <= 10^6\`
- \`0.1 <= refillRatePerSec <= 10^5\`
- \`timestampMs\` is strictly monotonically increasing.`,
    difficulty: 'Medium',
    sampleInput: 'Capacity: 10, Refill: 2/sec, Requests at t=[0, 1000, 2000]',
    sampleOutput: '[true, true, true]',
    editorial: `The token bucket calculates elapsed time: \`tokensToAdd = elapsedSec * refillRate\`. Update current tokens to \`min(maxTokens, currentTokens + tokensToAdd)\`. If \`currentTokens >= required\`, deduct and allow.`,
  },
  {
    title: 'LRU Cache with TTL Eviction',
    slug: 'lru-cache-ttl',
    statement: `### System Problem: LRU Cache with Time-To-Live (TTL)

Design a data structure that follows the Least Recently Used (LRU) caching eviction policy, extended with per-entry Time-To-Live (TTL) expiration.

#### Operations:
- \`get(key, currentTimeMs)\`: Returns the value if exists and not expired, and marks it as most recently used. Return -1 if not found or expired.
- \`put(key, value, ttlMs, currentTimeMs)\`: Adds or updates the key with value and expiration. If capacity is exceeded, evict the least recently used unexpired item.`,
    difficulty: 'Hard',
    sampleInput: 'Capacity: 2. put(1, 10, ttl=1000, t=0), get(1, t=500), get(1, t=1500)',
    sampleOutput: '10, -1',
    editorial: `Combine a Hash Map with a Doubly Linked List for $O(1)$ LRU operations, storing timestamp deadlines. Check expiration on lookup and prune expired entries during eviction.`,
  },
  {
    title: 'Package Dependency Resolution (Topological Sort)',
    slug: 'package-dependency-resolution',
    statement: `### System Problem: Package Dependency Resolver

Like npm or Maven, resolve the build/installation order for a set of packages with interdependencies.

#### Input:
- A list of packages and their dependency relations: \`[packageA, packageB]\` indicating \`packageB\` must be installed before \`packageA\`.

#### Output:
- An array representing a valid installation sequence. If a circular dependency exists (e.g. A depends on B and B depends on A), return an empty array \`[]\`.`,
    difficulty: 'Medium',
    sampleInput: 'Packages: ["A", "B", "C"], Dependencies: [["A", "B"], ["B", "C"]]',
    sampleOutput: '["C", "B", "A"]',
    editorial: `Model packages as directed graph vertices and dependencies as directed edges. Apply Kahn's Algorithm (in-degree array + BFS queue) to detect cycles and output topological order.`,
  },
  {
    title: 'Log Stream Sliding Window Aggregator',
    slug: 'log-stream-sliding-window',
    statement: `### System Problem: Sliding Window Metric Aggregator

In real-time observability pipelines (e.g., Datadog, Prometheus), aggregate incoming latency logs over a moving sliding window (e.g., last 60 seconds).

#### Methods:
- \`record(timestampSec, value)\`: Ingest a metric event.
- \`getAverage(currentTimeSec, windowDurationSec)\`: Return average metric value within the window.
- \`getP95(currentTimeSec, windowDurationSec)\`: Return the 95th percentile latency within the window.`,
    difficulty: 'Medium',
    sampleInput: 'record(1, 100), record(10, 200), getAverage(15, 60)',
    sampleOutput: '150.0',
    editorial: `Use a ring buffer or deque with monotonic buckets for rolling averages and histogram buckets for accurate percentile approximations.`,
  },
  {
    title: 'Autocomplete Engine with Prefix Trie',
    slug: 'autocomplete-prefix-trie',
    statement: `### System Problem: High-Throughput Autocomplete

Implement search query autocompletion with frequency ranking (like Google Search box).

Given search queries with historical popularity counts, return top-K suggestions for any user prefix query in $O(L)$ time where $L$ is prefix length.`,
    difficulty: 'Medium',
    sampleInput: 'Prefix: "algo", K: 3',
    sampleOutput: '["algorithm", "algorithmic trading", "algorithms 4th edition"]',
    editorial: `Augment Trie nodes by storing the top-K suggestions directly at each node, pre-sorted during dictionary insertion.`,
  },
  {
    title: 'Distributed Job Scheduler with Priority Queue',
    slug: 'job-scheduler-priority-queue',
    statement: `### System Problem: Priority Job Scheduler

Schedule and execute background async jobs with execution priority, dependencies, and retry backoff.`,
    difficulty: 'Hard',
    sampleInput: 'Job A (pri: 1), Job B (pri: 5)',
    sampleOutput: 'Job B executed before Job A',
    editorial: `Use a Binary Min/Max Heap ordered by priority and execution deadline.`,
  },
  {
    title: 'Debounced Event Processor',
    slug: 'debounced-event-processor',
    statement: `### System Problem: Event Stream Debouncer

Aggregate high-volume UI or sensor events so processing only fires after an idle gap \`waitMs\` has elapsed without new events.`,
    difficulty: 'Easy',
    sampleInput: 'Events at t=0, t=10, t=20, waitMs=50',
    sampleOutput: 'Event fired at t=70',
    editorial: `Maintain cancellation timer handle, resetting on each arrival and dispatching when timeout resolves.`,
  },
  {
    title: 'URL Shortener with Collision Handling',
    slug: 'url-shortener-collision',
    statement: `### System Problem: Distributed URL Shortener (Bitly style)

Generate a 7-character base62 slug for long URLs, supporting fast lookups and collision prevention across distributed shards.`,
    difficulty: 'Medium',
    sampleInput: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript',
    sampleOutput: 'http://sho.rt/xK9yQ2a',
    editorial: `Use distributed unique ID generator (Snowflake/MurmurHash) encoded in Base62. On collision, apply linear probing or salt.`,
  },
];

const BUG_HUNT_CHALLENGES = [
  {
    title: 'Binary Search Off-By-One Bug',
    description: 'This binary search code passes initial sample tests, but fails on target elements at the array boundaries.',
    buggy_code: `function binarySearch(arr, target) {
  let left = 0;
  let right = arr.length - 1;

  // BUG: uses '<' instead of '<='
  while (left < right) {
    let mid = Math.floor((left + right) / 2);
    if (arr[mid] === target) return mid;
    if (arr[mid] < target) {
      left = mid + 1;
    } else {
      right = mid - 1;
    }
  }
  return -1;
}`,
    language: 'JavaScript',
    bug_category: 'off-by-one',
    reference_failing_input: 'arr = [5], target = 5 (or target at the last index)',
    sample_tests: [
      { input: 'arr = [1, 2, 3, 4, 5], target = 3', expected: '2' },
      { input: 'arr = [1, 2, 3, 4, 5], target = 2', expected: '1' }
    ],
    hidden_tests: [
      { input: 'arr = [5], target = 5', expected: '0' },
      { input: 'arr = [1, 3, 5, 7], target = 7', expected: '3' }
    ],
    reference_solution: `function binarySearch(arr, target) {
  let left = 0;
  let right = arr.length - 1;

  while (left <= right) {
    let mid = Math.floor((left + right) / 2);
    if (arr[mid] === target) return mid;
    if (arr[mid] < target) {
      left = mid + 1;
    } else {
      right = mid - 1;
    }
  }
  return -1;
}`,
    difficulty: 'Easy',
  },
  {
    title: 'Integer Overflow in Midpoint Calculation',
    description: 'This implementation works fine with small test inputs, but causes overflow issues with large integers.',
    buggy_code: `function findPeakElement(nums) {
  let left = 0;
  let right = nums.length - 1;

  while (left < right) {
    // BUG: Potential 32-bit overflow when left + right exceeds 2^31 - 1
    let mid = (left + right) >> 1;
    if (nums[mid] > nums[mid + 1]) {
      right = mid;
    } else {
      left = mid + 1;
    }
  }
  return left;
}`,
    language: 'JavaScript',
    bug_category: 'overflow',
    reference_failing_input: 'left = 1.5e9, right = 1.8e9 (exceeds 32-bit signed integer)',
    sample_tests: [
      { input: 'nums = [1, 2, 3, 1]', expected: '2' }
    ],
    hidden_tests: [
      { input: 'nums with large indices where (left+right) overflows 32-bit int', expected: 'valid peak' }
    ],
    reference_solution: `function findPeakElement(nums) {
  let left = 0;
  let right = nums.length - 1;

  while (left < right) {
    let mid = left + Math.floor((right - left) / 2);
    if (nums[mid] > nums[mid + 1]) {
      right = mid;
    } else {
      left = mid + 1;
    }
  }
  return left;
}`,
    difficulty: 'Medium',
  },
  {
    title: 'Empty Input Crash in Statistics Aggregator',
    description: 'The function calculates the median of an array, but throws an unhandled exception when an empty array is provided.',
    buggy_code: `function calculateMedian(values) {
  // BUG: Missing check for empty array (values.length === 0)
  values.sort((a, b) => a - b);
  const mid = Math.floor(values.length / 2);

  if (values.length % 2 === 0) {
    return (values[mid - 1] + values[mid]) / 2;
  }
  return values[mid];
}`,
    language: 'JavaScript',
    bug_category: 'empty-input',
    reference_failing_input: 'values = [] (returns NaN or throws TypeError)',
    sample_tests: [
      { input: 'values = [1, 3, 2]', expected: '2' },
      { input: 'values = [1, 2, 3, 4]', expected: '2.5' }
    ],
    hidden_tests: [
      { input: 'values = []', expected: 'null' }
    ],
    reference_solution: `function calculateMedian(values) {
  if (!values || values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);

  if (sorted.length % 2 === 0) {
    return (sorted[mid - 1] + sorted[mid]) / 2;
  }
  return sorted[mid];
}`,
    difficulty: 'Easy',
  },
  {
    title: 'Wrong Data Structure Causing TLE in Two-Sum Duplicate Finder',
    description: 'Using an Array with indexOf for lookup leads to quadratic O(N^2) complexity instead of O(N).',
    buggy_code: `function containsDuplicate(nums) {
  // BUG: Using array with .includes() causes O(N^2) time complexity
  const seen = [];
  for (const num of nums) {
    if (seen.includes(num)) {
      return true;
    }
    seen.push(num);
  }
  return false;
}`,
    language: 'JavaScript',
    bug_category: 'wrong-data-structure',
    reference_failing_input: 'nums = array of 100,000 unique integers (times out in >2000ms)',
    sample_tests: [
      { input: 'nums = [1, 2, 3, 1]', expected: 'true' },
      { input: 'nums = [1, 2, 3, 4]', expected: 'false' }
    ],
    hidden_tests: [
      { input: 'nums = 100,000 elements', expected: 'Completes in < 25ms' }
    ],
    reference_solution: `function containsDuplicate(nums) {
  const seen = new Set();
  for (const num of nums) {
    if (seen.has(num)) return true;
    seen.add(num);
  }
  return false;
}`,
    difficulty: 'Easy',
  },
  {
    title: 'Stale State Mutation in Counter Map',
    description: 'Direct in-place object mutation without defensive cloning results in stale cumulative state across batch iterations.',
    buggy_code: `function tallyFrequencies(tokens, baseMap = {}) {
  // BUG: Mutating baseMap directly leaks state across calls
  for (const token of tokens) {
    baseMap[token] = (baseMap[token] || 0) + 1;
  }
  return baseMap;
}`,
    language: 'JavaScript',
    bug_category: 'stale-state',
    reference_failing_input: 'Successive calls with default baseMap: tallyFrequencies(["a"]); tallyFrequencies(["b"])',
    sample_tests: [
      { input: 'tokens = ["apple", "banana", "apple"]', expected: '{"apple": 2, "banana": 1}' }
    ],
    hidden_tests: [
      { input: 'two independent calls without baseMap', expected: 'independent maps' }
    ],
    reference_solution: `function tallyFrequencies(tokens, baseMap = {}) {
  const result = { ...baseMap };
  for (const token of tokens) {
    result[token] = (result[token] || 0) + 1;
  }
  return result;
}`,
    difficulty: 'Medium',
  },
  {
    title: 'Sliding Window Off-By-One Shrink Boundary',
    description: 'Calculates longest subarray with sum <= limit, but drops an element late due to strictly greater vs >= comparison.',
    buggy_code: `function maxWindowLength(nums, limit) {
  let left = 0, sum = 0, best = 0;
  for (let right = 0; right < nums.length; right++) {
    sum += nums[right];
    // BUG: Uses '>' on length check and skips exact equality edge
    while (sum > limit && left < right) {
      sum -= nums[left++];
    }
    if (sum <= limit) best = Math.max(best, right - left + 1);
  }
  return best;
}`,
    language: 'JavaScript',
    bug_category: 'off-by-one',
    reference_failing_input: 'nums = [10], limit = 5 (single element exceeds limit, left < right stops shrinking)',
    sample_tests: [{ input: 'nums = [1, 2, 3], limit = 3', expected: '2' }],
    hidden_tests: [{ input: 'nums = [10], limit = 5', expected: '0' }],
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
    difficulty: 'Medium',
  },
  {
    title: 'Queue Simulation Using Array.shift() Causing O(N^2) TLE',
    description: 'Breadth-first level processor uses Array.shift() in every iteration causing quadratic slowdown at scale.',
    buggy_code: `function processQueue(items) {
  const queue = [...items];
  let processed = 0;
  // BUG: Array.shift() re-indexes all remaining elements in O(N) time per pop
  while (queue.length > 0) {
    const cur = queue.shift();
    if (cur > 0) processed++;
  }
  return processed;
}`,
    language: 'JavaScript',
    bug_category: 'wrong-data-structure',
    reference_failing_input: 'items = array of 100,000 positive integers',
    sample_tests: [{ input: 'items = [1, -2, 3]', expected: '2' }],
    hidden_tests: [{ input: 'items of length 100,000', expected: 'Completes in O(N)' }],
    reference_solution: `function processQueue(items) {
  let head = 0, processed = 0;
  while (head < items.length) {
    if (items[head++] > 0) processed++;
  }
  return processed;
}`,
    difficulty: 'Easy',
  },
  {
    title: 'Prefix Sum Empty Array / Undefined Index Bug',
    description: 'Range query helper returns NaN when given empty range or zero-length input array.',
    buggy_code: `function rangeAverage(nums, start, end) {
  // BUG: Missing empty-input check and invalid range guard
  let total = 0;
  for (let i = start; i <= end; i++) {
    total += nums[i];
  }
  return total / (end - start + 1);
}`,
    language: 'JavaScript',
    bug_category: 'empty-input',
    reference_failing_input: 'nums = [], start = 0, end = 0 (produces NaN)',
    sample_tests: [{ input: 'nums = [2, 4, 6], start = 0, end = 2', expected: '4' }],
    hidden_tests: [{ input: 'nums = [], start = 0, end = 0', expected: 'null' }],
    reference_solution: `function rangeAverage(nums, start, end) {
  if (!nums || nums.length === 0 || start > end) return null;
  let total = 0;
  for (let i = Math.max(0, start); i <= Math.min(nums.length - 1, end); i++) {
    total += nums[i];
  }
  return total / (end - start + 1);
}`,
    difficulty: 'Easy',
  },
  {
    title: 'Factorial Accumulator 32-Bit / Precision Overflow',
    description: 'Computes modular factorial but multiplies first before taking modulo, causing precision loss.',
    buggy_code: `function modFactorial(n, mod = 1000000007) {
  let res = 1;
  for (let i = 2; i <= n; i++) {
    // BUG: Multiplies without intermediate modulo -> overflows safe integer precision
    res = res * i;
  }
  return res % mod;
}`,
    language: 'JavaScript',
    bug_category: 'overflow',
    reference_failing_input: 'n = 25 (25! exceeds Number.MAX_SAFE_INTEGER before modulo)',
    sample_tests: [{ input: 'n = 5', expected: '120' }],
    hidden_tests: [{ input: 'n = 25', expected: '528791446' }],
    reference_solution: `function modFactorial(n, mod = 1000000007) {
  let res = 1;
  for (let i = 2; i <= n; i++) {
    res = (res * i) % mod;
  }
  return res;
}`,
    difficulty: 'Medium',
  },
  {
    title: 'Shared Mutable Cache Leaking Across Calls',
    description: 'Memoized Fibonacci helper defines its cache outside reset scope with stale hits when modulus changes.',
    buggy_code: `const sharedCache = {};
function fibWithMod(n, mod) {
  // BUG: Shared cache keys only by n, ignoring mod changes across calls (stale state)
  if (n <= 1) return n;
  if (sharedCache[n] !== undefined) return sharedCache[n];
  sharedCache[n] = (fibWithMod(n - 1, mod) + fibWithMod(n - 2, mod)) % mod;
  return sharedCache[n];
}`,
    language: 'JavaScript',
    bug_category: 'stale-state',
    reference_failing_input: 'fibWithMod(10, 100) followed by fibWithMod(10, 7) returns stale 55 instead of 6',
    sample_tests: [{ input: 'n = 10, mod = 100', expected: '55' }],
    hidden_tests: [{ input: 'fibWithMod(10, 7) after mod 100', expected: '6' }],
    reference_solution: `function fibWithMod(n, mod, cache = {}) {
  const result = { ...cache };
  if (n <= 1) return n % mod;
  const key = n + ':' + mod;
  if (result[key] !== undefined) return result[key];
  result[key] = (fibWithMod(n - 1, mod, result) + fibWithMod(n - 2, mod, result)) % mod;
  return result[key];
}`,
    difficulty: 'Hard',
  }
];

async function seedAiEra() {
  const client = await pool.connect();
  try {
    console.log('🌱 Seeding AI-Era Real-World Problems and Bug Hunt Challenges...');

    // 1. Seed Real-World Problems into problems.problems
    for (const p of REAL_WORLD_PROBLEMS) {
      const existing = await client.query(
        'SELECT id FROM problems.problems WHERE problem_slug = $1',
        [p.slug]
      );

      if (existing.rows.length === 0) {
        await client.query(
          `INSERT INTO problems.problems 
           (problem_title, problem_slug, problem_statement, difficulty_level, sample_input, sample_output, editorial, status, is_featured)
           VALUES ($1, $2, $3, $4, $5, $6, $7, 'published', true)`,
          [p.title, p.slug, p.statement, p.difficulty, p.sampleInput, p.sampleOutput, p.editorial]
        );
        console.log(`✅ Seeded Problem: ${p.title}`);
      } else {
        console.log(`ℹ️ Problem already exists: ${p.title}`);
      }
    }

    // 2. Seed Bug Hunt Challenges into learning.bug_hunt_challenges
    for (const b of BUG_HUNT_CHALLENGES) {
      const existing = await client.query(
        'SELECT id FROM learning.bug_hunt_challenges WHERE title = $1',
        [b.title]
      );

      if (existing.rows.length === 0) {
        await client.query(
          `INSERT INTO learning.bug_hunt_challenges
           (title, description, buggy_code, language, bug_category, reference_failing_input, sample_tests, hidden_tests, reference_solution, difficulty)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
          [
            b.title,
            b.description,
            b.buggy_code,
            b.language,
            b.bug_category,
            b.reference_failing_input,
            JSON.stringify(b.sample_tests),
            JSON.stringify(b.hidden_tests),
            b.reference_solution,
            b.difficulty,
          ]
        );
        console.log(`✅ Seeded Bug Hunt Challenge: ${b.title}`);
      } else {
        console.log(`ℹ️ Bug Hunt challenge already exists: ${b.title}`);
      }
    }

    console.log('🎉 Seeding completed successfully!');
  } catch (err) {
    console.error('❌ Seeding error:', err);
  } finally {
    client.release();
    pool.end();
  }
}

seedAiEra();
