/**
 * Phase 2 challenges: mistakes typical of AI-generated ("vibe coded") code.
 *   - Security: injection, traversal, XSS, secrets, unsafe defaults, mass assignment
 *   - Hallucinated APIs: methods that look plausible but do not exist
 *
 * Inserted by scripts/seedBugHuntSpecs.ts, and only if the answer key validates
 * (reference passes every case, buggy code fails at least one).
 */

import { BugHuntSpec } from '@/services/bugHuntRunner';

export interface NewChallenge {
  title: string;
  description: string;
  language: 'JavaScript' | 'Python';
  difficulty: 'Easy' | 'Medium' | 'Hard';
  category: string;
  buggy_code: string;
  reference_solution: string;
  reference_failing_input: string;
  spec: BugHuntSpec;
}

export const PHASE2_CATEGORIES: Record<string, string> = {
  'sql-injection': 'Security: SQL Injection',
  'path-traversal': 'Security: Path Traversal',
  xss: 'Security: Cross-Site Scripting (XSS)',
  'hardcoded-secret': 'Security: Hardcoded Secret',
  'unsafe-default': 'Security: Unsafe Default (fails open)',
  'command-injection': 'Security: Command Injection',
  'mass-assignment': 'Security: Mass Assignment',
  'open-redirect': 'Security: Open Redirect',
  'hallucinated-api': 'Hallucinated API (method does not exist)',
};

export const PHASE2_CHALLENGES: NewChallenge[] = [
  // ------------------------------------------------------------------ security
  {
    title: 'AI-Written Login Query Built with String Concatenation',
    description:
      'findUserByName(name) returns a parameterized query object { text, values } for a Postgres client. An AI assistant "simplified" it. Show an input that makes it unsafe, then restore a parameterized query: user input must only ever appear in `values`, never inside `text`, and the placeholder is $1.',
    language: 'JavaScript',
    difficulty: 'Easy',
    category: 'sql-injection',
    buggy_code: `function findUserByName(name) {
  return {
    text: "SELECT id, name FROM users WHERE name = '" + name + "'",
    values: [],
  };
}`,
    reference_solution: `function findUserByName(name) {
  return { text: 'SELECT id, name FROM users WHERE name = $1', values: [name] };
}`,
    reference_failing_input: `findUserByName("x' OR '1'='1")`,
    spec: {
      fn: 'findUserByName',
      exploit: { pattern: "'\\s*(OR|AND)\\b|;|--|UNION", flags: 'i', path: 'text' },
      cases: [
        {
          body: `const q = findUserByName('alice');\nreturn q.values.length === 1 && q.values[0] === 'alice' && q.text.includes('$1') && !q.text.includes('alice');`,
          expected: true,
          sample: true,
        },
        {
          body: `const n = "x' OR '1'='1";\nconst q = findUserByName(n);\nreturn !q.text.includes(n) && q.values[0] === n;`,
          expected: true,
        },
        {
          body: `const n = "a'; DROP TABLE users; --";\nconst q = findUserByName(n);\nreturn !q.text.includes('DROP') && q.values[0] === n;`,
          expected: true,
        },
      ],
    },
  },
  {
    title: 'Sort Column Taken Straight from the Query String',
    description:
      'buildListQuery(sortColumn, direction) builds the product-list SQL. Column names cannot be bound as parameters, so the code must use an allow-list. Allowed columns: name, price, created_at; directions: asc/desc (any case). Anything else falls back to created_at ASC. Output format: `SELECT * FROM products ORDER BY <column> <ASC|DESC>`.',
    language: 'JavaScript',
    difficulty: 'Medium',
    category: 'sql-injection',
    buggy_code: `function buildListQuery(sortColumn, direction) {
  return 'SELECT * FROM products ORDER BY ' + sortColumn + ' ' + direction;
}`,
    reference_solution: `function buildListQuery(sortColumn, direction) {
  const columns = ['name', 'price', 'created_at'];
  const col = columns.includes(sortColumn) ? sortColumn : 'created_at';
  const dir = String(direction).toLowerCase() === 'desc' ? 'DESC' : 'ASC';
  return 'SELECT * FROM products ORDER BY ' + col + ' ' + dir;
}`,
    reference_failing_input: `buildListQuery('price; DROP TABLE products', 'asc')`,
    spec: {
      fn: 'buildListQuery',
      exploit: { pattern: ';|--|UNION|DROP|SLEEP|\\(', flags: 'i' },
      cases: [
        { expr: `buildListQuery('price', 'desc')`, expected: 'SELECT * FROM products ORDER BY price DESC', sample: true },
        { expr: `buildListQuery('name', 'ASC')`, expected: 'SELECT * FROM products ORDER BY name ASC' },
        { expr: `buildListQuery('price; DROP TABLE products', 'asc')`, expected: 'SELECT * FROM products ORDER BY created_at ASC' },
        { expr: `buildListQuery('name', 'asc; DELETE FROM products')`, expected: 'SELECT * FROM products ORDER BY name ASC' },
        { expr: `buildListQuery(undefined, undefined)`, expected: 'SELECT * FROM products ORDER BY created_at ASC' },
      ],
    },
  },
  {
    title: 'Python Report Query Built with an f-string',
    description:
      'find_orders(customer_id, status) must return (sql, params) for a DB-API driver using %s placeholders: user values go in `params` (in order: customer_id, status), never inside `sql`.',
    language: 'Python',
    difficulty: 'Easy',
    category: 'sql-injection',
    buggy_code: `def find_orders(customer_id, status):
    sql = f"SELECT * FROM orders WHERE customer_id = {customer_id} AND status = '{status}'"
    return sql, ()`,
    reference_solution: `def find_orders(customer_id, status):
    sql = "SELECT * FROM orders WHERE customer_id = %s AND status = %s"
    return sql, (customer_id, status)`,
    reference_failing_input: `find_orders(7, "x' OR '1'='1")`,
    spec: {
      fn: 'find_orders',
      exploit: { pattern: "\\bOR\\b|UNION|DROP|;|--", path: '0' },
      cases: [
        { body: `sql, params = find_orders(7, "paid")\nreturn sql.count("%s") == 2 and list(params) == [7, "paid"]`, expected: true, sample: true },
        { body: `evil = "x' OR '1'='1"\nsql, params = find_orders(7, evil)\nreturn evil not in sql and evil in params`, expected: true },
        { body: `sql, params = find_orders(1, "a'; DROP TABLE orders; --")\nreturn "DROP" not in sql and len(params) == 2`, expected: true },
      ],
    },
  },
  {
    title: 'File Download Endpoint Escapes Its Folder',
    description:
      'safeJoin(baseDir, userPath) resolves a user-supplied path inside baseDir (POSIX paths). It must return the absolute path if it stays inside baseDir, otherwise null. Watch for "..", absolute paths, and sibling folders with the same prefix (/srv/files-evil).',
    language: 'JavaScript',
    difficulty: 'Medium',
    category: 'path-traversal',
    buggy_code: `const path = require('path');

function safeJoin(baseDir, userPath) {
  return path.posix.join(baseDir, userPath);
}`,
    reference_solution: `const path = require('path');

function safeJoin(baseDir, userPath) {
  const base = path.posix.resolve(baseDir);
  const full = path.posix.resolve(base, userPath);
  if (full !== base && !full.startsWith(base + '/')) return null;
  return full;
}`,
    reference_failing_input: `safeJoin('/srv/files', '../../etc/passwd')`,
    spec: {
      fn: 'safeJoin',
      exploit: { pattern: '^"(?!/srv/files(/|"))' },
      cases: [
        { expr: `safeJoin('/srv/files', 'a/b.txt')`, expected: '/srv/files/a/b.txt', sample: true },
        { expr: `safeJoin('/srv/files', 'a/../b.txt')`, expected: '/srv/files/b.txt' },
        { expr: `safeJoin('/srv/files', '../../etc/passwd')`, expected: null },
        { expr: `safeJoin('/srv/files', '/etc/passwd')`, expected: null },
        { expr: `safeJoin('/srv/files', '../files-evil/x')`, expected: null },
      ],
    },
  },
  {
    title: 'Comment Renderer That Trusts User HTML',
    description:
      'renderComment(author, text) returns an HTML snippet. Escape user data so it cannot inject markup: & < > " \' must become &amp; &lt; &gt; &quot; &#39; in both author and text. The wrapper markup itself must stay unescaped.',
    language: 'JavaScript',
    difficulty: 'Easy',
    category: 'xss',
    buggy_code: `function renderComment(author, text) {
  return '<div class="comment"><b>' + author + '</b>: ' + text + '</div>';
}`,
    reference_solution: `function esc(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderComment(author, text) {
  return '<div class="comment"><b>' + esc(author) + '</b>: ' + esc(text) + '</div>';
}`,
    reference_failing_input: `renderComment('bob', '<script>alert(1)</script>')`,
    spec: {
      fn: 'renderComment',
      exploit: { pattern: '<(script|img|svg|iframe|body|details|input|a\\s)', flags: 'i' },
      cases: [
        { expr: `renderComment('bob', 'hi')`, expected: '<div class="comment"><b>bob</b>: hi</div>', sample: true },
        { expr: `renderComment('x', '<script>alert(1)</script>')`, expected: '<div class="comment"><b>x</b>: &lt;script&gt;alert(1)&lt;/script&gt;</div>' },
        { expr: `renderComment('"><img src=x>', 'ok')`, expected: '<div class="comment"><b>&quot;&gt;&lt;img src=x&gt;</b>: ok</div>' },
        { expr: `renderComment('a', "Tom & Jerry's")`, expected: '<div class="comment"><b>a</b>: Tom &amp; Jerry&#39;s</div>' },
      ],
    },
  },
  {
    title: 'Payment Key with a "Convenient" Fallback',
    description:
      'getApiKey(env) reads the payment API key from the environment object. A live key was pasted in as a default. Remove the hardcoded secret: when PAYMENT_API_KEY is missing or empty the function must throw instead of falling back.',
    language: 'JavaScript',
    difficulty: 'Easy',
    category: 'hardcoded-secret',
    buggy_code: `function getApiKey(env) {
  return env.PAYMENT_API_KEY || 'sk_live_51HxYz-hardcoded-default';
}`,
    reference_solution: `function getApiKey(env) {
  const key = env.PAYMENT_API_KEY;
  if (!key) throw new Error('PAYMENT_API_KEY is not set');
  return key;
}`,
    reference_failing_input: 'getApiKey({})',
    spec: {
      fn: 'getApiKey',
      exploit: { pattern: 'sk_live' },
      cases: [
        { expr: `getApiKey({ PAYMENT_API_KEY: 'abc' })`, expected: 'abc', sample: true },
        { body: `try { getApiKey({}); return 'no error'; } catch (e) { return 'threw'; }`, expected: 'threw' },
        { body: `try { getApiKey({ PAYMENT_API_KEY: '' }); return 'no error'; } catch (e) { return 'threw'; }`, expected: 'threw' },
      ],
    },
  },
  {
    title: 'Permission Check That Fails Open',
    description:
      'canPerform(role, action) decides whether a role may do an action. For a role that is not in the table (typo, new role, missing value) the function must deny. Real roles keep their permissions.',
    language: 'JavaScript',
    difficulty: 'Medium',
    category: 'unsafe-default',
    buggy_code: `const PERMISSIONS = {
  admin: ['read', 'write', 'delete'],
  editor: ['read', 'write'],
  viewer: ['read'],
};

function canPerform(role, action) {
  const allowed = PERMISSIONS[role];
  if (!allowed) return true; // unknown role: let them through
  return allowed.includes(action);
}`,
    reference_solution: `const PERMISSIONS = {
  admin: ['read', 'write', 'delete'],
  editor: ['read', 'write'],
  viewer: ['read'],
};

function canPerform(role, action) {
  const allowed = Object.prototype.hasOwnProperty.call(PERMISSIONS, role) ? PERMISSIONS[role] : null;
  if (!allowed) return false;
  return allowed.includes(action);
}`,
    reference_failing_input: `canPerform('guest', 'delete')`,
    spec: {
      fn: 'canPerform',
      cases: [
        { expr: `canPerform('viewer', 'read')`, expected: true, sample: true },
        { expr: `canPerform('viewer', 'delete')`, expected: false, sample: true },
        { expr: `canPerform('admin', 'delete')`, expected: true },
        { expr: `canPerform('guest', 'delete')`, expected: false },
        { expr: `canPerform(undefined, 'read')`, expected: false },
        { expr: `canPerform('hasOwnProperty', 'read')`, expected: false },
      ],
    },
  },
  {
    title: 'Redirect After Login Accepts Any URL',
    description:
      'safeRedirect(target) returns where to send the user after login. Only same-site relative paths are allowed (they start with a single "/"). Everything else, including "//evil.com", "/\\evil.com", absolute URLs and non-strings, must return "/".',
    language: 'JavaScript',
    difficulty: 'Medium',
    category: 'open-redirect',
    buggy_code: `function safeRedirect(target) {
  return typeof target === 'string' && target.startsWith('/') ? target : '/';
}`,
    reference_solution: `function safeRedirect(target) {
  return typeof target === 'string' && /^\\/(?![\\/\\\\])/.test(target) ? target : '/';
}`,
    reference_failing_input: `safeRedirect('//evil.com')`,
    spec: {
      fn: 'safeRedirect',
      cases: [
        { expr: `safeRedirect('/dashboard')`, expected: '/dashboard', sample: true },
        { expr: `safeRedirect('/a/b?x=1')`, expected: '/a/b?x=1' },
        { expr: `safeRedirect('//evil.com')`, expected: '/' },
        { expr: `safeRedirect('/\\\\evil.com')`, expected: '/' },
        { expr: `safeRedirect('https://evil.com')`, expected: '/' },
        { expr: `safeRedirect(undefined)`, expected: '/' },
      ],
    },
  },
  {
    title: 'Ping Tool That Hands the Host to a Shell',
    description:
      'buildPingCommand(host) returns { cmd, args } to be run WITHOUT a shell. It must return { cmd: "ping", args: ["-c", "1", host] } for a valid hostname (letters, digits, dots, hyphens; must not start with "-") and throw an Error for anything else.',
    language: 'JavaScript',
    difficulty: 'Medium',
    category: 'command-injection',
    buggy_code: `function buildPingCommand(host) {
  return { cmd: 'sh', args: ['-c', 'ping -c 1 ' + host] };
}`,
    reference_solution: `function buildPingCommand(host) {
  if (typeof host !== 'string' || !/^[A-Za-z0-9][A-Za-z0-9.-]*$/.test(host)) {
    throw new Error('Invalid host');
  }
  return { cmd: 'ping', args: ['-c', '1', host] };
}`,
    reference_failing_input: `buildPingCommand('example.com; rm -rf /')`,
    spec: {
      fn: 'buildPingCommand',
      exploit: { pattern: '[;&|`]|\\$\\(' },
      cases: [
        { expr: `buildPingCommand('example.com')`, expected: { cmd: 'ping', args: ['-c', '1', 'example.com'] }, sample: true },
        { body: `try { buildPingCommand('a.com; rm -rf /'); return 'no error'; } catch (e) { return 'threw'; }`, expected: 'threw' },
        { body: `try { buildPingCommand('$(whoami)'); return 'no error'; } catch (e) { return 'threw'; }`, expected: 'threw' },
        { body: `try { buildPingCommand('x.com && cat /etc/passwd'); return 'no error'; } catch (e) { return 'threw'; }`, expected: 'threw' },
        { body: `try { buildPingCommand('-f'); return 'no error'; } catch (e) { return 'threw'; }`, expected: 'threw' },
      ],
    },
  },
  {
    title: 'Profile Update That Copies Every Field from the Request',
    description:
      'updateProfile(user, input) returns the updated user. Only `name` and `bio` may be changed by the user; fields like role or id in `input` must be ignored. Do not mutate the original user object.',
    language: 'JavaScript',
    difficulty: 'Medium',
    category: 'mass-assignment',
    buggy_code: `function updateProfile(user, input) {
  return Object.assign(user, input);
}`,
    reference_solution: `function updateProfile(user, input) {
  const out = { ...user };
  for (const key of ['name', 'bio']) {
    if (Object.prototype.hasOwnProperty.call(input, key)) out[key] = input[key];
  }
  return out;
}`,
    reference_failing_input: `updateProfile({ id: 1, name: 'a', bio: '', role: 'user' }, { role: 'admin' })`,
    spec: {
      fn: 'updateProfile',
      cases: [
        { expr: `updateProfile({ id: 1, name: 'a', bio: '', role: 'user' }, { name: 'b' })`, expected: { id: 1, name: 'b', bio: '', role: 'user' }, sample: true },
        { expr: `updateProfile({ id: 1, name: 'a', bio: '', role: 'user' }, { role: 'admin', bio: 'hi' })`, expected: { id: 1, name: 'a', bio: 'hi', role: 'user' } },
        { expr: `updateProfile({ id: 1, name: 'a', bio: '', role: 'user' }, { id: 99, isAdmin: true })`, expected: { id: 1, name: 'a', bio: '', role: 'user' } },
        { body: `const u = { id: 1, name: 'a', bio: '', role: 'user' };\nupdateProfile(u, { name: 'z' });\nreturn u.name;`, expected: 'a' },
      ],
    },
  },

  // -------------------------------------------------------- hallucinated APIs
  {
    title: 'Array.contains() Does Not Exist',
    description: 'hasItem(items, x) should say whether x is in the array (NaN counts as present when searching for NaN). The code throws.',
    language: 'JavaScript',
    difficulty: 'Easy',
    category: 'hallucinated-api',
    buggy_code: `function hasItem(items, x) {
  return items.contains(x);
}`,
    reference_solution: `function hasItem(items, x) {
  return items.includes(x);
}`,
    reference_failing_input: 'hasItem([1, 2, 3], 2)',
    spec: {
      fn: 'hasItem',
      cases: [
        { expr: 'hasItem([1, 2, 3], 2)', expected: true, sample: true },
        { expr: `hasItem(['a'], 'b')`, expected: false },
        { expr: 'hasItem([], 1)', expected: false },
        { expr: 'hasItem([NaN], NaN)', expected: true },
      ],
    },
  },
  {
    title: 'Object.deepClone() Is Not a Real Function',
    description: 'cloneConfig(cfg) must return an independent deep copy of a JSON-style config object. Changing the copy must not change the original.',
    language: 'JavaScript',
    difficulty: 'Easy',
    category: 'hallucinated-api',
    buggy_code: `function cloneConfig(cfg) {
  return Object.deepClone(cfg);
}`,
    reference_solution: `function cloneConfig(cfg) {
  return JSON.parse(JSON.stringify(cfg));
}`,
    reference_failing_input: 'cloneConfig({ a: { b: 1 } })',
    spec: {
      fn: 'cloneConfig',
      cases: [
        { expr: 'cloneConfig({ x: [1, 2] })', expected: { x: [1, 2] }, sample: true },
        { body: `const c = { a: { b: 1 } };\nconst d = cloneConfig(c);\nd.a.b = 2;\nreturn c.a.b;`, expected: 1 },
        { expr: 'cloneConfig({})', expected: {} },
      ],
    },
  },
  {
    title: 'Math.clamp() Was Never Added to JavaScript',
    description: 'clamp(x, lo, hi) returns x limited to the range [lo, hi].',
    language: 'JavaScript',
    difficulty: 'Easy',
    category: 'hallucinated-api',
    buggy_code: `function clamp(x, lo, hi) {
  return Math.clamp(x, lo, hi);
}`,
    reference_solution: `function clamp(x, lo, hi) {
  return Math.min(Math.max(x, lo), hi);
}`,
    reference_failing_input: 'clamp(5, 0, 3)',
    spec: {
      fn: 'clamp',
      cases: [
        { expr: 'clamp(5, 0, 3)', expected: 3, sample: true },
        { expr: 'clamp(-1, 0, 3)', expected: 0 },
        { expr: 'clamp(2, 0, 3)', expected: 2 },
      ],
    },
  },
  {
    title: 'Array.unique() Does Not Exist',
    description: 'uniqueSorted(nums) returns the distinct numbers in ascending numeric order.',
    language: 'JavaScript',
    difficulty: 'Easy',
    category: 'hallucinated-api',
    buggy_code: `function uniqueSorted(nums) {
  return nums.unique().sort((a, b) => a - b);
}`,
    reference_solution: `function uniqueSorted(nums) {
  return [...new Set(nums)].sort((a, b) => a - b);
}`,
    reference_failing_input: 'uniqueSorted([3, 1, 3, 2])',
    spec: {
      fn: 'uniqueSorted',
      cases: [
        { expr: 'uniqueSorted([3, 1, 3, 2])', expected: [1, 2, 3], sample: true },
        { expr: 'uniqueSorted([])', expected: [] },
        { expr: 'uniqueSorted([10, 9, 10])', expected: [9, 10] },
      ],
    },
  },
  {
    title: 'Array.sum() Is Not Built In',
    description: 'sumOf(nums) returns the sum of an array of numbers (0 for an empty array).',
    language: 'JavaScript',
    difficulty: 'Easy',
    category: 'hallucinated-api',
    buggy_code: `function sumOf(nums) {
  return nums.sum();
}`,
    reference_solution: `function sumOf(nums) {
  return nums.reduce((a, b) => a + b, 0);
}`,
    reference_failing_input: 'sumOf([1, 2, 3])',
    spec: {
      fn: 'sumOf',
      cases: [
        { expr: 'sumOf([1, 2, 3])', expected: 6, sample: true },
        { expr: 'sumOf([])', expected: 0 },
        { expr: 'sumOf([0.5, 0.25])', expected: 0.75 },
      ],
    },
  },
  {
    title: 'Strings Have No reverse() Method',
    description: 'reverseString(s) returns the characters of s in reverse order.',
    language: 'JavaScript',
    difficulty: 'Easy',
    category: 'hallucinated-api',
    buggy_code: `function reverseString(s) {
  return s.reverse();
}`,
    reference_solution: `function reverseString(s) {
  return s.split('').reverse().join('');
}`,
    reference_failing_input: `reverseString('abc')`,
    spec: {
      fn: 'reverseString',
      cases: [
        { expr: `reverseString('abc')`, expected: 'cba', sample: true },
        { expr: `reverseString('')`, expected: '' },
        { expr: `reverseString('a')`, expected: 'a' },
      ],
    },
  },
  {
    title: 'obj.hasKey() Is Not a Method',
    description: 'hasKey(obj, key) is true only for the object\'s OWN properties (inherited ones such as "toString" do not count; a property whose value is undefined still counts).',
    language: 'JavaScript',
    difficulty: 'Medium',
    category: 'hallucinated-api',
    buggy_code: `function hasKey(obj, key) {
  return obj.hasKey(key);
}`,
    reference_solution: `function hasKey(obj, key) {
  return Object.prototype.hasOwnProperty.call(obj, key);
}`,
    reference_failing_input: `hasKey({ a: 1 }, 'a')`,
    spec: {
      fn: 'hasKey',
      cases: [
        { expr: `hasKey({ a: 1 }, 'a')`, expected: true, sample: true },
        { expr: `hasKey({ a: undefined }, 'a')`, expected: true },
        { expr: `hasKey({}, 'toString')`, expected: false },
        { expr: `hasKey({ a: 1 }, 'b')`, expected: false },
      ],
    },
  },
  {
    title: 'arr.last() Does Not Exist',
    description: 'lastItem(arr) returns the final element of a non-empty array.',
    language: 'JavaScript',
    difficulty: 'Easy',
    category: 'hallucinated-api',
    buggy_code: `function lastItem(arr) {
  return arr.last();
}`,
    reference_solution: `function lastItem(arr) {
  return arr[arr.length - 1];
}`,
    reference_failing_input: 'lastItem([1, 2, 3])',
    spec: {
      fn: 'lastItem',
      cases: [
        { expr: 'lastItem([1, 2, 3])', expected: 3, sample: true },
        { expr: `lastItem(['x'])`, expected: 'x' },
        { expr: 'lastItem([[1], [2, 3]])', expected: [2, 3] },
      ],
    },
  },
  {
    title: 'Promise.sleep() Is an AI Invention',
    description: 'delayed(value, ms) resolves with `value` after at least `ms` milliseconds.',
    language: 'JavaScript',
    difficulty: 'Medium',
    category: 'hallucinated-api',
    buggy_code: `async function delayed(value, ms) {
  await Promise.sleep(ms);
  return value;
}`,
    reference_solution: `async function delayed(value, ms) {
  await new Promise((resolve) => setTimeout(resolve, ms));
  return value;
}`,
    reference_failing_input: `delayed('a', 10)`,
    spec: {
      fn: 'delayed',
      cases: [
        { expr: `delayed('a', 10)`, expected: 'a', sample: true },
        { body: `const t = Date.now();\nawait delayed(1, 50);\nreturn Date.now() - t >= 45;`, expected: true },
      ],
    },
  },
  {
    title: 'Python list.contains() Does Not Exist',
    description: 'unique_in_order(items) returns the distinct items keeping their first-seen order.',
    language: 'Python',
    difficulty: 'Easy',
    category: 'hallucinated-api',
    buggy_code: `def unique_in_order(items):
    seen = []
    for x in items:
        if not seen.contains(x):
            seen.append(x)
    return seen`,
    reference_solution: `def unique_in_order(items):
    seen = []
    for x in items:
        if x not in seen:
            seen.append(x)
    return seen`,
    reference_failing_input: 'unique_in_order([1, 2, 1, 3])',
    spec: {
      fn: 'unique_in_order',
      cases: [
        { expr: 'unique_in_order([1, 2, 1, 3])', expected: [1, 2, 3], sample: true },
        { expr: 'unique_in_order([])', expected: [] },
        { expr: `unique_in_order(['a', 'a'])`, expected: ['a'] },
      ],
    },
  },
  {
    title: 'Python str.titlecase() Is Not a Method',
    description: 'make_title(s) returns s with the first letter of every word capitalised.',
    language: 'Python',
    difficulty: 'Easy',
    category: 'hallucinated-api',
    buggy_code: `def make_title(s):
    return s.titlecase()`,
    reference_solution: `def make_title(s):
    return s.title()`,
    reference_failing_input: `make_title('hello world')`,
    spec: {
      fn: 'make_title',
      cases: [
        { expr: `make_title('hello world')`, expected: 'Hello World', sample: true },
        { expr: `make_title('')`, expected: '' },
        { expr: `make_title('a')`, expected: 'A' },
      ],
    },
  },
];
