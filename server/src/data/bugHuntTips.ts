/** "How to spot this kind of bug next time" - shown after every attempt. */

export const BUG_TIPS: Record<string, string> = {
  'off-by-one': 'Test the smallest inputs first: empty, one item, two items. For every loop bound ask "is the last element included?" and whether the index starts at 0 or 1.',
  overflow: 'Look for arithmetic on values that can be large: sums of two big numbers, bit shifts, factorials. Try inputs near 2^31 and 2^53.',
  'empty-input': 'Feed every function [], "", null and undefined. If it divides, indexes [0] or calls Math.max/min, it needs an explicit empty case.',
  'wrong-data-structure': 'Ask how the cost grows with 100,000 items. Array shift/unshift/includes inside a loop is O(n^2); a Set, Map or index pointer is O(1).',
  'stale-state': 'Search for variables declared outside the function (module level, default arguments, caches). Call the function twice in a row and see if the second answer changes.',
  'type-coercion': 'JavaScript sort() and + convert to strings. Try numbers like 10, 2, 100 and mixed types; always pass a comparator.',
  'scope-capture': 'Closures capture variables, not values. With var in a loop every callback sees the final value; use let or pass the value in.',
  'shallow-copy': 'Spread and slice copy one level only. Mutate the copy and check whether the original changed.',
  'float-precision': 'Never compare decimals with ===. Compare with a tolerance, or keep money in integer cents.',
  'iterator-invalidation': 'Do not remove from a list while looping over it. Build a new list or loop over a copy.',
  'async-concurrency': 'For every async call ask: is it awaited, and should these run one after another or together? forEach does not wait for async callbacks.',
  'generator-exhaustion': 'Generators and iterators can be read once. If code reads the stream twice (max then min) the second read is empty; materialise with list() first.',
  'sparse-array': 'delete leaves a hole and keeps the length. Use splice or filter to remove items.',
  'sql-injection': 'Whenever user text reaches a query, check it travels as a bound parameter, never inside the SQL string. Identifiers (column names) need an allow-list.',
  'path-traversal': 'Resolve the final path and check it still starts with the allowed folder. Try "../", absolute paths and sibling folders with the same prefix.',
  xss: 'Escape user data at the point you build HTML (& < > " \'). Try a value like <img src=x onerror=alert(1)> in every field.',
  'hardcoded-secret': 'Search the diff for keys, tokens and passwords, including "fallback" defaults. Secrets belong in environment variables, and missing ones should fail loudly.',
  'unsafe-default': 'Ask what happens for an unknown role, a missing value or an unexpected input. Security code should deny by default.',
  'command-injection': 'Never build a shell command from user text. Validate against a strict pattern and pass arguments as an array without a shell.',
  'mass-assignment': 'Copying a whole request body onto a record lets users set fields like role or id. Copy only an explicit allow-list of fields.',
  'open-redirect': 'Only accept relative paths that start with a single "/". Reject "//host", backslashes and absolute URLs.',
  'hallucinated-api': 'AI invents methods that sound right. If a call looks unfamiliar, look it up in the language docs before trusting it; run the code once.',
  'missing-await': 'Every call that returns a promise needs await (or a return that the caller awaits). try/catch only catches what is awaited inside it.',
  'race-condition': 'Look for read-then-write across an await. Re-read after the await, update atomically, or share the in-flight promise.',
  'happy-path-only': 'Write down the ugly inputs before reading the code: empty, blank, huge, negative, wrong type, trailing separators. Then check each one.',
  'rounding-error': 'Money and percentages hide rounding bugs. Use integer cents, distribute remainders explicitly, and test values like 1.005.',
  'wrong-formula': 'Check the formula on two numbers you can do in your head, plus the zero case (division by zero, leap-year style exceptions).',
  truthiness: '|| treats 0, "" and false as missing. Use ?? when only null/undefined mean "not provided".',
  'string-comparison': 'Strings compare character by character, so "10" < "9". Convert to numbers (or split version parts) before comparing.',
  'input-mutation': 'sort, reverse, splice and Object.assign change their input. Copy first ([...arr]) unless mutation is the point.',
};

export const GENERIC_TIP = 'Reproduce the bug with the smallest input you can, then explain in one sentence why the code takes the wrong path.';

export const tipFor = (category: string): string => BUG_TIPS[category] || GENERIC_TIP;
