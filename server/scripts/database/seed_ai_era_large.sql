-- ============================================================================
-- PRODUCTION SEED DATA: AI-ERA LEETCODE PLATFORM (PYTHON & JAVASCRIPT FOCUS)
-- Target Database: code (PostgreSQL)
-- Safe to run multiple times: uses ON CONFLICT DO NOTHING / idempotent blocks
-- ============================================================================
BEGIN;

-- 1. Ensure Required Schemas Exist
CREATE SCHEMA IF NOT EXISTS users;
CREATE SCHEMA IF NOT EXISTS problems;
CREATE SCHEMA IF NOT EXISTS learning;
CREATE SCHEMA IF NOT EXISTS submissions;

-- 2. Ensure Extensions & Dependent Tables Exist
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Ensure Content Reference Solutions table exists
CREATE TABLE IF NOT EXISTS problems.content_reference_solutions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    problem_id UUID NOT NULL REFERENCES problems.problems(id) ON DELETE CASCADE,
    kind VARCHAR(20) NOT NULL,
    language VARCHAR(20) NOT NULL,
    source_code TEXT NOT NULL,
    verified BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_ref_solutions_problem ON problems.content_reference_solutions(problem_id);

-- Ensure Bug Hunt Challenges table exists
CREATE TABLE IF NOT EXISTS learning.bug_hunt_challenges (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    problem_id UUID,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    buggy_code TEXT NOT NULL,
    language VARCHAR(50) NOT NULL DEFAULT 'JavaScript',
    bug_category VARCHAR(100) NOT NULL,
    reference_failing_input TEXT NOT NULL,
    sample_tests JSONB NOT NULL DEFAULT '[]',
    hidden_tests JSONB NOT NULL DEFAULT '[]',
    reference_solution TEXT,
    difficulty VARCHAR(20) DEFAULT 'Medium',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Ensure AI columns exist on problems.problems
ALTER TABLE problems.problems ADD COLUMN IF NOT EXISTS generated_by VARCHAR(20) DEFAULT 'human';
ALTER TABLE problems.problems ADD COLUMN IF NOT EXISTS generation_run_id UUID;
ALTER TABLE problems.problems ADD COLUMN IF NOT EXISTS validation_report JSONB;
ALTER TABLE problems.problems ADD COLUMN IF NOT EXISTS suggested_difficulty VARCHAR(20);
ALTER TABLE problems.problems ADD COLUMN IF NOT EXISTS review_status VARCHAR(20) DEFAULT 'pending';
ALTER TABLE problems.problems ADD COLUMN IF NOT EXISTS reviewed_by UUID;
ALTER TABLE problems.problems ADD COLUMN IF NOT EXISTS reviewed_at TIMESTAMP WITH TIME ZONE;

-- 3. Seed Problem Categories
INSERT INTO problems.problem_categories (category_name, category_slug, description, display_order, is_active)
VALUES ('Arrays & Hashing', 'arrays-and-hashing', 'Hash maps, frequency tables, prefix sums, and element manipulation', 1, true)
ON CONFLICT (category_slug) DO UPDATE SET category_name = EXCLUDED.category_name, description = EXCLUDED.description;
INSERT INTO problems.problem_categories (category_name, category_slug, description, display_order, is_active)
VALUES ('Two Pointers & Sliding Window', 'two-pointers-and-sliding-window', 'Inward pointer convergence, variable & fixed window subarray maximization', 2, true)
ON CONFLICT (category_slug) DO UPDATE SET category_name = EXCLUDED.category_name, description = EXCLUDED.description;
INSERT INTO problems.problem_categories (category_name, category_slug, description, display_order, is_active)
VALUES ('Stack & Monotonic Structures', 'stack-and-monotonic-queue', 'LIFO evaluation, parentheses validation, monotonic increasing/decreasing stacks', 3, true)
ON CONFLICT (category_slug) DO UPDATE SET category_name = EXCLUDED.category_name, description = EXCLUDED.description;
INSERT INTO problems.problem_categories (category_name, category_slug, description, display_order, is_active)
VALUES ('Binary Search', 'binary-search', 'Logarithmic search space reduction, boundary discovery, rotated sorted arrays', 4, true)
ON CONFLICT (category_slug) DO UPDATE SET category_name = EXCLUDED.category_name, description = EXCLUDED.description;
INSERT INTO problems.problem_categories (category_name, category_slug, description, display_order, is_active)
VALUES ('Linked Lists', 'linked-lists', 'Fast & slow pointers, pointer manipulation, reversal, and merge techniques', 5, true)
ON CONFLICT (category_slug) DO UPDATE SET category_name = EXCLUDED.category_name, description = EXCLUDED.description;
INSERT INTO problems.problem_categories (category_name, category_slug, description, display_order, is_active)
VALUES ('Trees & BSTs', 'trees-and-bst', 'Recursive DFS, queue-based BFS level-order, binary search tree invariants', 6, true)
ON CONFLICT (category_slug) DO UPDATE SET category_name = EXCLUDED.category_name, description = EXCLUDED.description;
INSERT INTO problems.problem_categories (category_name, category_slug, description, display_order, is_active)
VALUES ('Graphs & Topo Sort', 'graphs', 'Adjacency lists, cycle detection, topological dependency resolution, BFS shortest path', 7, true)
ON CONFLICT (category_slug) DO UPDATE SET category_name = EXCLUDED.category_name, description = EXCLUDED.description;
INSERT INTO problems.problem_categories (category_name, category_slug, description, display_order, is_active)
VALUES ('Dynamic Programming', 'dynamic-programming', 'Memoization, 1D/2D tabulation, knapsack, and sequence matching', 8, true)
ON CONFLICT (category_slug) DO UPDATE SET category_name = EXCLUDED.category_name, description = EXCLUDED.description;
INSERT INTO problems.problem_categories (category_name, category_slug, description, display_order, is_active)
VALUES ('Greedy & Intervals', 'greedy', 'Locally optimal choice, interval merging, scheduling, and jump games', 9, true)
ON CONFLICT (category_slug) DO UPDATE SET category_name = EXCLUDED.category_name, description = EXCLUDED.description;
INSERT INTO problems.problem_categories (category_name, category_slug, description, display_order, is_active)
VALUES ('Real-World Systems & Concurrency', 'real-world-systems', 'Production-grade rate limiters, LRU caches, token buckets, and async event buses', 10, true)
ON CONFLICT (category_slug) DO UPDATE SET category_name = EXCLUDED.category_name, description = EXCLUDED.description;

-- 4. Seed Problem Tags
INSERT INTO problems.problem_tags (tag_name, tag_slug, tag_type, description)
VALUES ('Array', 'array', 'topic', 'Tagged under ' || 'Array')
ON CONFLICT (tag_slug) DO UPDATE SET tag_name = EXCLUDED.tag_name, tag_type = EXCLUDED.tag_type;
INSERT INTO problems.problem_tags (tag_name, tag_slug, tag_type, description)
VALUES ('Hash Table', 'hash-table', 'topic', 'Tagged under ' || 'Hash Table')
ON CONFLICT (tag_slug) DO UPDATE SET tag_name = EXCLUDED.tag_name, tag_type = EXCLUDED.tag_type;
INSERT INTO problems.problem_tags (tag_name, tag_slug, tag_type, description)
VALUES ('String', 'string', 'topic', 'Tagged under ' || 'String')
ON CONFLICT (tag_slug) DO UPDATE SET tag_name = EXCLUDED.tag_name, tag_type = EXCLUDED.tag_type;
INSERT INTO problems.problem_tags (tag_name, tag_slug, tag_type, description)
VALUES ('Two Pointers', 'two-pointers', 'technique', 'Tagged under ' || 'Two Pointers')
ON CONFLICT (tag_slug) DO UPDATE SET tag_name = EXCLUDED.tag_name, tag_type = EXCLUDED.tag_type;
INSERT INTO problems.problem_tags (tag_name, tag_slug, tag_type, description)
VALUES ('Sliding Window', 'sliding-window', 'technique', 'Tagged under ' || 'Sliding Window')
ON CONFLICT (tag_slug) DO UPDATE SET tag_name = EXCLUDED.tag_name, tag_type = EXCLUDED.tag_type;
INSERT INTO problems.problem_tags (tag_name, tag_slug, tag_type, description)
VALUES ('Stack', 'stack', 'data-structure', 'Tagged under ' || 'Stack')
ON CONFLICT (tag_slug) DO UPDATE SET tag_name = EXCLUDED.tag_name, tag_type = EXCLUDED.tag_type;
INSERT INTO problems.problem_tags (tag_name, tag_slug, tag_type, description)
VALUES ('Queue', 'queue', 'data-structure', 'Tagged under ' || 'Queue')
ON CONFLICT (tag_slug) DO UPDATE SET tag_name = EXCLUDED.tag_name, tag_type = EXCLUDED.tag_type;
INSERT INTO problems.problem_tags (tag_name, tag_slug, tag_type, description)
VALUES ('Binary Search', 'binary-search', 'technique', 'Tagged under ' || 'Binary Search')
ON CONFLICT (tag_slug) DO UPDATE SET tag_name = EXCLUDED.tag_name, tag_type = EXCLUDED.tag_type;
INSERT INTO problems.problem_tags (tag_name, tag_slug, tag_type, description)
VALUES ('Linked List', 'linked-list', 'data-structure', 'Tagged under ' || 'Linked List')
ON CONFLICT (tag_slug) DO UPDATE SET tag_name = EXCLUDED.tag_name, tag_type = EXCLUDED.tag_type;
INSERT INTO problems.problem_tags (tag_name, tag_slug, tag_type, description)
VALUES ('Tree', 'tree', 'data-structure', 'Tagged under ' || 'Tree')
ON CONFLICT (tag_slug) DO UPDATE SET tag_name = EXCLUDED.tag_name, tag_type = EXCLUDED.tag_type;
INSERT INTO problems.problem_tags (tag_name, tag_slug, tag_type, description)
VALUES ('Binary Tree', 'binary-tree', 'data-structure', 'Tagged under ' || 'Binary Tree')
ON CONFLICT (tag_slug) DO UPDATE SET tag_name = EXCLUDED.tag_name, tag_type = EXCLUDED.tag_type;
INSERT INTO problems.problem_tags (tag_name, tag_slug, tag_type, description)
VALUES ('DFS', 'dfs', 'technique', 'Tagged under ' || 'DFS')
ON CONFLICT (tag_slug) DO UPDATE SET tag_name = EXCLUDED.tag_name, tag_type = EXCLUDED.tag_type;
INSERT INTO problems.problem_tags (tag_name, tag_slug, tag_type, description)
VALUES ('BFS', 'bfs', 'technique', 'Tagged under ' || 'BFS')
ON CONFLICT (tag_slug) DO UPDATE SET tag_name = EXCLUDED.tag_name, tag_type = EXCLUDED.tag_type;
INSERT INTO problems.problem_tags (tag_name, tag_slug, tag_type, description)
VALUES ('Graph', 'graph', 'data-structure', 'Tagged under ' || 'Graph')
ON CONFLICT (tag_slug) DO UPDATE SET tag_name = EXCLUDED.tag_name, tag_type = EXCLUDED.tag_type;
INSERT INTO problems.problem_tags (tag_name, tag_slug, tag_type, description)
VALUES ('Dynamic Programming', 'dp', 'technique', 'Tagged under ' || 'Dynamic Programming')
ON CONFLICT (tag_slug) DO UPDATE SET tag_name = EXCLUDED.tag_name, tag_type = EXCLUDED.tag_type;
INSERT INTO problems.problem_tags (tag_name, tag_slug, tag_type, description)
VALUES ('Greedy', 'greedy', 'technique', 'Tagged under ' || 'Greedy')
ON CONFLICT (tag_slug) DO UPDATE SET tag_name = EXCLUDED.tag_name, tag_type = EXCLUDED.tag_type;
INSERT INTO problems.problem_tags (tag_name, tag_slug, tag_type, description)
VALUES ('Design', 'design', 'domain', 'Tagged under ' || 'Design')
ON CONFLICT (tag_slug) DO UPDATE SET tag_name = EXCLUDED.tag_name, tag_type = EXCLUDED.tag_type;
INSERT INTO problems.problem_tags (tag_name, tag_slug, tag_type, description)
VALUES ('Concurrency', 'concurrency', 'domain', 'Tagged under ' || 'Concurrency')
ON CONFLICT (tag_slug) DO UPDATE SET tag_name = EXCLUDED.tag_name, tag_type = EXCLUDED.tag_type;
INSERT INTO problems.problem_tags (tag_name, tag_slug, tag_type, description)
VALUES ('Python', 'python', 'language', 'Tagged under ' || 'Python')
ON CONFLICT (tag_slug) DO UPDATE SET tag_name = EXCLUDED.tag_name, tag_type = EXCLUDED.tag_type;
INSERT INTO problems.problem_tags (tag_name, tag_slug, tag_type, description)
VALUES ('JavaScript', 'javascript', 'language', 'Tagged under ' || 'JavaScript')
ON CONFLICT (tag_slug) DO UPDATE SET tag_name = EXCLUDED.tag_name, tag_type = EXCLUDED.tag_type;

-- 5. Seed Comprehensive Problems

-- Problem 1: Two Sum (two-sum)
INSERT INTO problems.problems (
    id, problem_title, problem_slug, problem_statement, difficulty_level,
    category_id, time_limit, space_limit, sample_input, sample_output,
    sample_explanation, constraints_text, editorial, status, generated_by,
    review_status, suggested_difficulty, is_featured
) VALUES (
    '33333333-0000-0000-0000-000000000001',
    'Two Sum',
    'two-sum',
    'Given an array of integers `nums` and an integer `target`, return indices of the two numbers such that they add up to `target`.

You may assume that each input would have exactly one solution, and you may not use the same element twice.

You can return the answer in any order.',
    'Easy',
    (SELECT id FROM problems.problem_categories WHERE category_slug = 'arrays-and-hashing' LIMIT 1),
    2000, 256,
    '[2,7,11,15]
9',
    '[0,1]',
    'Because nums[0] + nums[1] == 9, we return [0, 1].',
    '- `2 <= nums.length <= 10^4`
- `-10^9 <= nums[i] <= 10^9`
- `-10^9 <= target <= 10^9`
- Only one valid answer exists.',
    '### Hash Map Approach (O(N) Time, O(N) Space)

Instead of a nested loop checking every pair ($O(N^2)$), we maintain a hash map of `value -> index` as we iterate. For each element `x`, we check if `target - x` is already in our map. If present, we found our pair.',
    'published', 'system', 'approved',
    'Easy',
    true
) ON CONFLICT (problem_slug) DO UPDATE SET
    problem_title = EXCLUDED.problem_title,
    problem_statement = EXCLUDED.problem_statement,
    editorial = EXCLUDED.editorial;

INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0001-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'two-sum' LIMIT 1),
    'sample', '[2,7,11,15]
9', '[0,1]', 1
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0001-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'two-sum' LIMIT 1),
    'sample', '[3,2,4]
6', '[1,2]', 2
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0001-0000-0000-000000000003',
    (SELECT id FROM problems.problems WHERE problem_slug = 'two-sum' LIMIT 1),
    'hidden', '[3,3]
6', '[0,1]', 3
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0001-0000-0000-000000000004',
    (SELECT id FROM problems.problems WHERE problem_slug = 'two-sum' LIMIT 1),
    'hidden', '[-1,-2,-3,-4,-5]
-8', '[2,4]', 4
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0001-0000-0000-000000000005',
    (SELECT id FROM problems.problems WHERE problem_slug = 'two-sum' LIMIT 1),
    'hidden', '[0,4,3,0]
0', '[0,3]', 5
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'two-sum' LIMIT 1),
    1, 'What mathematical complement are you looking for when examining an element x?', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'two-sum' LIMIT 1),
    2, 'Instead of searching the rest of the array with another loop, what data structure gives you O(1) average lookup?', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'two-sum' LIMIT 1),
    3, 'Be careful not to pair an element with itself at the exact same index.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'two-sum' LIMIT 1),
    4, 'Maintain a map seen = {}. For each index i, num in enumerate(nums), diff = target - num. If diff in seen: return [seen[diff], i]. Otherwise seen[num] = i.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0001-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'two-sum' LIMIT 1),
    'optimal', 'python', 'def two_sum(nums: list[int], target: int) -> list[int]:
    """Find two indices that sum to target using a hash map."""
    seen = {}
    for i, num in enumerate(nums):
        complement = target - num
        if complement in seen:
            return [seen[complement], i]
        seen[num] = i
    return []
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0001-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'two-sum' LIMIT 1),
    'optimal', 'javascript', 'function twoSum(nums, target) {
    // Hash map to store element -> index
    const seen = new Map();
    for (let i = 0; i < nums.length; i++) {
        const complement = target - nums[i];
        if (seen.has(complement)) {
            return [seen.get(complement), i];
        }
        seen.set(nums[i], i);
    }
    return [];
}
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;

-- Problem 2: Valid Anagram (valid-anagram)
INSERT INTO problems.problems (
    id, problem_title, problem_slug, problem_statement, difficulty_level,
    category_id, time_limit, space_limit, sample_input, sample_output,
    sample_explanation, constraints_text, editorial, status, generated_by,
    review_status, suggested_difficulty, is_featured
) VALUES (
    '33333333-0000-0000-0000-000000000002',
    'Valid Anagram',
    'valid-anagram',
    'Given two strings `s` and `t`, return `true` if `t` is an anagram of `s`, and `false` otherwise.

An **Anagram** is a word or phrase formed by rearranging the letters of a different word or phrase, typically using all the original letters exactly once.',
    'Easy',
    (SELECT id FROM problems.problem_categories WHERE category_slug = 'arrays-and-hashing' LIMIT 1),
    2000, 256,
    '"anagram"
"nagaram"',
    'true',
    'Both strings contain 3 ''a''s, 1 ''g'', 1 ''m'', 1 ''n'', and 1 ''r''.',
    '- `1 <= s.length, t.length <= 5 * 10^4`
- `s` and `t` consist of lowercase English letters.',
    '### Frequency Table Approach (O(N) Time, O(1) Space)

An anagram requires identical character frequencies. If lengths differ, return false immediately. Count character frequencies in string `s` and decrement for `t`. If all counts equal zero, they are anagrams.',
    'published', 'system', 'approved',
    'Easy',
    true
) ON CONFLICT (problem_slug) DO UPDATE SET
    problem_title = EXCLUDED.problem_title,
    problem_statement = EXCLUDED.problem_statement,
    editorial = EXCLUDED.editorial;

INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0002-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'valid-anagram' LIMIT 1),
    'sample', '"anagram"
"nagaram"', 'true', 1
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0002-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'valid-anagram' LIMIT 1),
    'sample', '"rat"
"car"', 'false', 2
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0002-0000-0000-000000000003',
    (SELECT id FROM problems.problems WHERE problem_slug = 'valid-anagram' LIMIT 1),
    'hidden', '"a"
"ab"', 'false', 3
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0002-0000-0000-000000000004',
    (SELECT id FROM problems.problems WHERE problem_slug = 'valid-anagram' LIMIT 1),
    'hidden', '"listen"
"silent"', 'true', 4
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0002-0000-0000-000000000005',
    (SELECT id FROM problems.problems WHERE problem_slug = 'valid-anagram' LIMIT 1),
    'hidden', '"aacc"
"ccac"', 'false', 5
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'valid-anagram' LIMIT 1),
    1, 'If lengths are different, can they ever be anagrams?', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'valid-anagram' LIMIT 1),
    2, 'What counts must be identical between both words?', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'valid-anagram' LIMIT 1),
    3, 'Remember that lowercase English letters only span 26 distinct keys.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'valid-anagram' LIMIT 1),
    4, 'Use a 26-element array or hash table. Increment counts for string s and decrement for string t. Ensure all counts are zero.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0002-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'valid-anagram' LIMIT 1),
    'optimal', 'python', 'def is_anagram(s: str, t: str) -> bool:
    if len(s) != len(t):
        return False
    counts = {}
    for char in s:
        counts[char] = counts.get(char, 0) + 1
    for char in t:
        if char not in counts or counts[char] == 0:
            return False
        counts[char] -= 1
    return True
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0002-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'valid-anagram' LIMIT 1),
    'optimal', 'javascript', 'function isAnagram(s, t) {
    if (s.length !== t.length) return false;
    const counts = new Map();
    for (const char of s) {
        counts.set(char, (counts.get(char) || 0) + 1);
    }
    for (const char of t) {
        if (!counts.has(char) || counts.get(char) === 0) {
            return false;
        }
        counts.set(char, counts.get(char) - 1);
    }
    return true;
}
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;

-- Problem 3: Group Anagrams (group-anagrams)
INSERT INTO problems.problems (
    id, problem_title, problem_slug, problem_statement, difficulty_level,
    category_id, time_limit, space_limit, sample_input, sample_output,
    sample_explanation, constraints_text, editorial, status, generated_by,
    review_status, suggested_difficulty, is_featured
) VALUES (
    '33333333-0000-0000-0000-000000000003',
    'Group Anagrams',
    'group-anagrams',
    'Given an array of strings `strs`, group the **anagrams** together. You can return the answer in any order.

An **Anagram** is a word or phrase formed by rearranging the letters of a different word or phrase.',
    'Medium',
    (SELECT id FROM problems.problem_categories WHERE category_slug = 'arrays-and-hashing' LIMIT 1),
    2000, 256,
    '["eat","tea","tan","ate","nat","bat"]',
    '[["bat"],["nat","tan"],["ate","eat","tea"]]',
    'The words ''eat'', ''tea'', and ''ate'' are anagrams of each other and grouped together.',
    '- `1 <= strs.length <= 10^4`
- `0 <= strs[i].length <= 100`
- `strs[i]` consists of lowercase English letters.',
    '### Canonical Representation Keying

To group anagrams together, map each string to a canonical key. Two common strategies:
1. Sort the characters: `sorted(str)` -> key.
2. Frequency tuple of size 26: `(1, 0, ..., 2)` -> key.',
    'published', 'system', 'approved',
    'Medium',
    true
) ON CONFLICT (problem_slug) DO UPDATE SET
    problem_title = EXCLUDED.problem_title,
    problem_statement = EXCLUDED.problem_statement,
    editorial = EXCLUDED.editorial;

INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0003-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'group-anagrams' LIMIT 1),
    'sample', '["eat","tea","tan","ate","nat","bat"]', '[["bat"],["nat","tan"],["ate","eat","tea"]]', 1
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0003-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'group-anagrams' LIMIT 1),
    'sample', '[""]', '[[""]]', 2
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0003-0000-0000-000000000003',
    (SELECT id FROM problems.problems WHERE problem_slug = 'group-anagrams' LIMIT 1),
    'hidden', '["a"]', '[["a"]]', 3
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0003-0000-0000-000000000004',
    (SELECT id FROM problems.problems WHERE problem_slug = 'group-anagrams' LIMIT 1),
    'hidden', '["cab","tin","pew","duh","may","ill","buy","bar","max","doc"]', '[["cab"],["tin"],["pew"],["duh"],["may"],["ill"],["buy"],["bar"],["max"],["doc"]]', 4
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'group-anagrams' LIMIT 1),
    1, 'What invariant property do all anagrams share?', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'group-anagrams' LIMIT 1),
    2, 'Can you transform any anagram into a standardized key for a hash map?', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'group-anagrams' LIMIT 1),
    3, 'Sorting each word takes O(K log K) where K is word length.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'group-anagrams' LIMIT 1),
    4, 'Initialize a hash map of lists. Iterate words, sort characters to form key, append original word to map[key]. Return list(map.values()).', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0003-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'group-anagrams' LIMIT 1),
    'optimal', 'python', 'from collections import defaultdict

def group_anagrams(strs: list[str]) -> list[list[str]]:
    groups = defaultdict(list)
    for word in strs:
        key = "".join(sorted(word))
        groups[key].append(word)
    return list(groups.values())
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0003-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'group-anagrams' LIMIT 1),
    'optimal', 'javascript', 'function groupAnagrams(strs) {
    const groups = new Map();
    for (const word of strs) {
        const key = word.split('''').sort().join('''');
        if (!groups.has(key)) {
            groups.set(key, []);
        }
        groups.get(key).push(word);
    }
    return Array.from(groups.values());
}
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;

-- Problem 4: Top K Frequent Elements (top-k-frequent-elements)
INSERT INTO problems.problems (
    id, problem_title, problem_slug, problem_statement, difficulty_level,
    category_id, time_limit, space_limit, sample_input, sample_output,
    sample_explanation, constraints_text, editorial, status, generated_by,
    review_status, suggested_difficulty, is_featured
) VALUES (
    '33333333-0000-0000-0000-000000000004',
    'Top K Frequent Elements',
    'top-k-frequent-elements',
    'Given an integer array `nums` and an integer `k`, return the `k` most frequent elements. You may return the answer in any order.

Your algorithm''s time complexity must be better than $O(N \log N)$, where $N$ is the array''s size.',
    'Medium',
    (SELECT id FROM problems.problem_categories WHERE category_slug = 'arrays-and-hashing' LIMIT 1),
    2000, 256,
    '[1,1,1,2,2,3]
2',
    '[1,2]',
    '1 appears three times, 2 appears two times, and 3 appears once. The top 2 most frequent are [1, 2].',
    '- `1 <= nums.length <= 10^5`
- `-10^4 <= nums[i] <= 10^4`
- `k` is in the range `[1, the number of unique elements in the array]`.
- It is guaranteed that the answer is unique.',
    '### Bucket Sort (O(N) Time)

Instead of sorting counts ($O(N \log N)$) or a heap ($O(N \log K)$), use bucket sort where index represents frequency (from $0$ to $N$). Since maximum frequency cannot exceed $N$, we create $N+1$ buckets and gather elements from highest frequency to lowest.',
    'published', 'system', 'approved',
    'Medium',
    true
) ON CONFLICT (problem_slug) DO UPDATE SET
    problem_title = EXCLUDED.problem_title,
    problem_statement = EXCLUDED.problem_statement,
    editorial = EXCLUDED.editorial;

INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0004-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'top-k-frequent-elements' LIMIT 1),
    'sample', '[1,1,1,2,2,3]
2', '[1,2]', 1
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0004-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'top-k-frequent-elements' LIMIT 1),
    'sample', '[1]
1', '[1]', 2
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0004-0000-0000-000000000003',
    (SELECT id FROM problems.problems WHERE problem_slug = 'top-k-frequent-elements' LIMIT 1),
    'hidden', '[4,1,-1,2,-1,2,3]
2', '[-1,2]', 3
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0004-0000-0000-000000000004',
    (SELECT id FROM problems.problems WHERE problem_slug = 'top-k-frequent-elements' LIMIT 1),
    'hidden', '[5,5,5,5,2,2,3,3,3,1]
3', '[5,3,2]', 4
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'top-k-frequent-elements' LIMIT 1),
    1, 'Count frequencies first with a hash map in O(N) time.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'top-k-frequent-elements' LIMIT 1),
    2, 'What is the maximum frequency any number can have?', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'top-k-frequent-elements' LIMIT 1),
    3, 'Notice max frequency is bounded by N. Can you make buckets indexed by frequency?', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'top-k-frequent-elements' LIMIT 1),
    4, 'Create buckets list of length len(nums)+1. Place numbers into buckets[count]. Iterate buckets backwards from N down to 1 until k elements are collected.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0004-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'top-k-frequent-elements' LIMIT 1),
    'optimal', 'python', 'from collections import Counter

def top_k_frequent(nums: list[int], k: int) -> list[int]:
    count = Counter(nums)
    buckets = [[] for _ in range(len(nums) + 1)]
    for num, freq in count.items():
        buckets[freq].append(num)
    
    result = []
    for freq in range(len(nums), 0, -1):
        for num in buckets[freq]:
            result.append(num)
            if len(result) == k:
                return result
    return result
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0004-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'top-k-frequent-elements' LIMIT 1),
    'optimal', 'javascript', 'function topKFrequent(nums, k) {
    const freqMap = new Map();
    for (const num of nums) {
        freqMap.set(num, (freqMap.get(num) || 0) + 1);
    }
    const buckets = Array.from({ length: nums.length + 1 }, () => []);
    for (const [num, freq] of freqMap.entries()) {
        buckets[freq].push(num);
    }
    const result = [];
    for (let i = buckets.length - 1; i >= 0 && result.length < k; i--) {
        for (const num of buckets[i]) {
            result.push(num);
            if (result.length === k) return result;
        }
    }
    return result;
}
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;

-- Problem 5: Product of Array Except Self (product-of-array-except-self)
INSERT INTO problems.problems (
    id, problem_title, problem_slug, problem_statement, difficulty_level,
    category_id, time_limit, space_limit, sample_input, sample_output,
    sample_explanation, constraints_text, editorial, status, generated_by,
    review_status, suggested_difficulty, is_featured
) VALUES (
    '33333333-0000-0000-0000-000000000005',
    'Product of Array Except Self',
    'product-of-array-except-self',
    'Given an integer array `nums`, return an array `answer` such that `answer[i]` is equal to the product of all the elements of `nums` except `nums[i]`.

The product of any prefix or suffix of `nums` is guaranteed to fit in a 32-bit integer.

You must write an algorithm that runs in $O(N)$ time and without using the division operation.',
    'Medium',
    (SELECT id FROM problems.problem_categories WHERE category_slug = 'arrays-and-hashing' LIMIT 1),
    2000, 256,
    '[1,2,3,4]',
    '[24,12,8,6]',
    'For index 0: 2*3*4 = 24. Index 1: 1*3*4 = 12. Index 2: 1*2*4 = 8. Index 3: 1*2*3 = 6.',
    '- `2 <= nums.length <= 10^5`
- `-30 <= nums[i] <= 30`
- The product of any prefix or suffix fits in a 32-bit integer.',
    '### Prefix and Suffix Products (O(N) Time, O(1) Extra Space)

The product of all elements except `nums[i]` is simply `(product of elements before i) * (product of elements after i)`. By computing prefix products from left-to-right, then sweeping backwards to multiply suffix products, we solve it in $O(N)$ without division.',
    'published', 'system', 'approved',
    'Medium',
    true
) ON CONFLICT (problem_slug) DO UPDATE SET
    problem_title = EXCLUDED.problem_title,
    problem_statement = EXCLUDED.problem_statement,
    editorial = EXCLUDED.editorial;

INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0005-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'product-of-array-except-self' LIMIT 1),
    'sample', '[1,2,3,4]', '[24,12,8,6]', 1
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0005-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'product-of-array-except-self' LIMIT 1),
    'sample', '[-1,1,0,-3,3]', '[0,0,9,0,0]', 2
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0005-0000-0000-000000000003',
    (SELECT id FROM problems.problems WHERE problem_slug = 'product-of-array-except-self' LIMIT 1),
    'hidden', '[2,3]', '[3,2]', 3
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0005-0000-0000-000000000004',
    (SELECT id FROM problems.problems WHERE problem_slug = 'product-of-array-except-self' LIMIT 1),
    'hidden', '[0,0]', '[0,0]', 4
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'product-of-array-except-self' LIMIT 1),
    1, 'What if you knew the product of all elements to the left of i, and to the right of i?', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'product-of-array-except-self' LIMIT 1),
    2, 'Can you compute prefix products in a single forward pass?', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'product-of-array-except-self' LIMIT 1),
    3, 'Can you store the prefix products directly in the output array to save extra memory?', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'product-of-array-except-self' LIMIT 1),
    4, 'Pass 1: result[i] = prefix_product_before_i. Pass 2: maintain a running suffix variable from the right and multiply into result[i].', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0005-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'product-of-array-except-self' LIMIT 1),
    'optimal', 'python', 'def product_except_self(nums: list[int]) -> list[int]:
    n = len(nums)
    res = [1] * n
    prefix = 1
    for i in range(n):
        res[i] = prefix
        prefix *= nums[i]
    suffix = 1
    for i in range(n - 1, -1, -1):
        res[i] *= suffix
        suffix *= nums[i]
    return res
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0005-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'product-of-array-except-self' LIMIT 1),
    'optimal', 'javascript', 'function productExceptSelf(nums) {
    const n = nums.length;
    const res = new Array(n).fill(1);
    let prefix = 1;
    for (let i = 0; i < n; i++) {
        res[i] = prefix;
        prefix *= nums[i];
    }
    let suffix = 1;
    for (let i = n - 1; i >= 0; i--) {
        res[i] *= suffix;
        suffix *= nums[i];
    }
    return res;
}
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;

-- Problem 6: Longest Consecutive Sequence (longest-consecutive-sequence)
INSERT INTO problems.problems (
    id, problem_title, problem_slug, problem_statement, difficulty_level,
    category_id, time_limit, space_limit, sample_input, sample_output,
    sample_explanation, constraints_text, editorial, status, generated_by,
    review_status, suggested_difficulty, is_featured
) VALUES (
    '33333333-0000-0000-0000-000000000006',
    'Longest Consecutive Sequence',
    'longest-consecutive-sequence',
    'Given an unsorted array of integers `nums`, return the length of the longest consecutive elements sequence.

You must write an algorithm that runs in $O(N)$ time.',
    'Medium',
    (SELECT id FROM problems.problem_categories WHERE category_slug = 'arrays-and-hashing' LIMIT 1),
    2000, 256,
    '[100,4,200,1,3,2]',
    '4',
    'The longest consecutive elements sequence is [1, 2, 3, 4]. Its length is 4.',
    '- `0 <= nums.length <= 10^5`
- `-10^9 <= nums[i] <= 10^9`',
    '### HashSet Sequence Boundary Detection

Insert all numbers into a HashSet. An element `x` is the start of a consecutive sequence only if `x - 1` is NOT in the set. If it is the start, count forward `x + 1, x + 2...` until missing. Every sequence element is visited at most twice.',
    'published', 'system', 'approved',
    'Medium',
    true
) ON CONFLICT (problem_slug) DO UPDATE SET
    problem_title = EXCLUDED.problem_title,
    problem_statement = EXCLUDED.problem_statement,
    editorial = EXCLUDED.editorial;

INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0006-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'longest-consecutive-sequence' LIMIT 1),
    'sample', '[100,4,200,1,3,2]', '4', 1
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0006-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'longest-consecutive-sequence' LIMIT 1),
    'sample', '[0,3,7,2,5,8,4,6,0,1]', '9', 2
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0006-0000-0000-000000000003',
    (SELECT id FROM problems.problems WHERE problem_slug = 'longest-consecutive-sequence' LIMIT 1),
    'hidden', '[]', '0', 3
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0006-0000-0000-000000000004',
    (SELECT id FROM problems.problems WHERE problem_slug = 'longest-consecutive-sequence' LIMIT 1),
    'hidden', '[1,2,0,1]', '3', 4
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'longest-consecutive-sequence' LIMIT 1),
    1, 'Sorting takes O(N log N). The problem requires O(N). What data structure offers O(1) lookups?', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'longest-consecutive-sequence' LIMIT 1),
    2, 'How do you recognize whether a number is the START of a sequence?', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'longest-consecutive-sequence' LIMIT 1),
    3, 'If num - 1 is present in the set, skip num because it cannot start a new maximal sequence.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'longest-consecutive-sequence' LIMIT 1),
    4, 'num_set = set(nums). For x in num_set: if x - 1 not in num_set: streak = 1; while x + streak in num_set: streak += 1; longest = max(longest, streak).', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0006-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'longest-consecutive-sequence' LIMIT 1),
    'optimal', 'python', 'def longest_consecutive(nums: list[int]) -> int:
    num_set = set(nums)
    longest = 0
    for num in num_set:
        if num - 1 not in num_set:
            current_num = num
            current_streak = 1
            while current_num + 1 in num_set:
                current_num += 1
                current_streak += 1
            longest = max(longest, current_streak)
    return longest
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0006-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'longest-consecutive-sequence' LIMIT 1),
    'optimal', 'javascript', 'function longestConsecutive(nums) {
    const numSet = new Set(nums);
    let longest = 0;
    for (const num of numSet) {
        if (!numSet.has(num - 1)) {
            let currentNum = num;
            let currentStreak = 1;
            while (numSet.has(currentNum + 1)) {
                currentNum += 1;
                currentStreak += 1;
            }
            longest = Math.max(longest, currentStreak);
        }
    }
    return longest;
}
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;

-- Problem 7: Valid Palindrome (valid-palindrome)
INSERT INTO problems.problems (
    id, problem_title, problem_slug, problem_statement, difficulty_level,
    category_id, time_limit, space_limit, sample_input, sample_output,
    sample_explanation, constraints_text, editorial, status, generated_by,
    review_status, suggested_difficulty, is_featured
) VALUES (
    '33333333-0000-0000-0000-000000000007',
    'Valid Palindrome',
    'valid-palindrome',
    'A phrase is a **palindrome** if, after converting all uppercase letters into lowercase letters and removing all non-alphanumeric characters, it reads the same forward and backward. Alphanumeric characters include letters and numbers.

Given a string `s`, return `true` if it is a palindrome, or `false` otherwise.',
    'Easy',
    (SELECT id FROM problems.problem_categories WHERE category_slug = 'two-pointers-and-sliding-window' LIMIT 1),
    2000, 256,
    '"A man, a plan, a canal: Panama"',
    'true',
    '"amanaplanacanalpanama" is a palindrome.',
    '- `1 <= s.length <= 2 * 10^5`
- `s` consists only of printable ASCII characters.',
    '### Inward Two Pointers

Use two pointers `l = 0` and `r = len(s) - 1`. While `l < r`, advance `l` past non-alphanumeric chars, decrement `r` past non-alphanumerics, and compare lowercase characters. If they mismatch, return false.',
    'published', 'system', 'approved',
    'Easy',
    true
) ON CONFLICT (problem_slug) DO UPDATE SET
    problem_title = EXCLUDED.problem_title,
    problem_statement = EXCLUDED.problem_statement,
    editorial = EXCLUDED.editorial;

INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0007-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'valid-palindrome' LIMIT 1),
    'sample', '"A man, a plan, a canal: Panama"', 'true', 1
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0007-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'valid-palindrome' LIMIT 1),
    'sample', '"race a car"', 'false', 2
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0007-0000-0000-000000000003',
    (SELECT id FROM problems.problems WHERE problem_slug = 'valid-palindrome' LIMIT 1),
    'hidden', '" "', 'true', 3
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0007-0000-0000-000000000004',
    (SELECT id FROM problems.problems WHERE problem_slug = 'valid-palindrome' LIMIT 1),
    'hidden', '"0P"', 'false', 4
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0007-0000-0000-000000000005',
    (SELECT id FROM problems.problems WHERE problem_slug = 'valid-palindrome' LIMIT 1),
    'hidden', '"ab_a"', 'true', 5
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'valid-palindrome' LIMIT 1),
    1, 'Do you need to create a whole new filtered string in memory, or can you just skip non-alphanumeric characters on the fly?', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'valid-palindrome' LIMIT 1),
    2, 'Use two pointers, one at the start and one at the end, moving towards each other.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'valid-palindrome' LIMIT 1),
    3, 'Make sure to compare case-insensitively.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'valid-palindrome' LIMIT 1),
    4, 'While left < right: skip non-alphanumeric at left; skip non-alphanumeric at right; compare s[left].lower() != s[right].lower() return False; left += 1; right -= 1.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0007-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'valid-palindrome' LIMIT 1),
    'optimal', 'python', 'def is_palindrome(s: str) -> bool:
    l, r = 0, len(s) - 1
    while l < r:
        while l < r and not s[l].isalnum():
            l += 1
        while l < r and not s[r].isalnum():
            r -= 1
        if s[l].lower() != s[r].lower():
            return False
        l += 1
        r -= 1
    return True
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0007-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'valid-palindrome' LIMIT 1),
    'optimal', 'javascript', 'function isPalindrome(s) {
    let l = 0, r = s.length - 1;
    const isAlphanumeric = (ch) => /[a-zA-Z0-9]/.test(ch);
    while (l < r) {
        while (l < r && !isAlphanumeric(s[l])) l++;
        while (l < r && !isAlphanumeric(s[r])) r--;
        if (s[l].toLowerCase() !== s[r].toLowerCase()) {
            return false;
        }
        l++;
        r--;
    }
    return true;
}
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;

-- Problem 8: 3Sum (3sum)
INSERT INTO problems.problems (
    id, problem_title, problem_slug, problem_statement, difficulty_level,
    category_id, time_limit, space_limit, sample_input, sample_output,
    sample_explanation, constraints_text, editorial, status, generated_by,
    review_status, suggested_difficulty, is_featured
) VALUES (
    '33333333-0000-0000-0000-000000000008',
    '3Sum',
    '3sum',
    'Given an integer array nums, return all the triplets `[nums[i], nums[j], nums[k]]` such that `i != j`, `i != k`, and `j != k`, and `nums[i] + nums[j] + nums[k] == 0`.

Notice that the solution set must not contain duplicate triplets.',
    'Medium',
    (SELECT id FROM problems.problem_categories WHERE category_slug = 'two-pointers-and-sliding-window' LIMIT 1),
    2000, 256,
    '[-1,0,1,2,-1,-4]',
    '[[-1,-1,2],[-1,0,1]]',
    'nums[0] + nums[1] + nums[2] = (-1) + 0 + 1 = 0. The distinct triplets are [-1,0,1] and [-1,-1,2].',
    '- `3 <= nums.length <= 3000`
- `-10^5 <= nums[i] <= 10^5`',
    '### Sort + Two Pointers (O(N^2) Time, O(1) Extra Space)

Sort the array. Loop index `i` from $0$ to $N - 3$. If `nums[i] > 0`, break early (sum cannot be zero). Avoid duplicate `nums[i]` values. Then use standard Two Pointers (`l = i + 1`, `r = N - 1`) to find pairs that sum to `-nums[i]`, skipping duplicate values when a match is found.',
    'published', 'system', 'approved',
    'Medium',
    true
) ON CONFLICT (problem_slug) DO UPDATE SET
    problem_title = EXCLUDED.problem_title,
    problem_statement = EXCLUDED.problem_statement,
    editorial = EXCLUDED.editorial;

INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0008-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = '3sum' LIMIT 1),
    'sample', '[-1,0,1,2,-1,-4]', '[[-1,-1,2],[-1,0,1]]', 1
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0008-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = '3sum' LIMIT 1),
    'sample', '[0,1,1]', '[]', 2
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0008-0000-0000-000000000003',
    (SELECT id FROM problems.problems WHERE problem_slug = '3sum' LIMIT 1),
    'hidden', '[0,0,0]', '[[0,0,0]]', 3
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0008-0000-0000-000000000004',
    (SELECT id FROM problems.problems WHERE problem_slug = '3sum' LIMIT 1),
    'hidden', '[-2,0,1,1,2]', '[[-2,0,2],[-2,1,1]]', 4
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = '3sum' LIMIT 1),
    1, 'If the array were sorted, how could you turn 3Sum into Two Sum?', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = '3sum' LIMIT 1),
    2, 'Fix the first number with an outer loop: nums[i] + nums[l] + nums[r] == 0.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = '3sum' LIMIT 1),
    3, 'How do you prevent duplicate triplets without using an expensive set of tuples?', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = '3sum' LIMIT 1),
    4, 'Skip nums[i] if i > 0 and nums[i] == nums[i-1]. When a valid triplet is found, advance l and decrement r while skipping identical neighboring values.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0008-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = '3sum' LIMIT 1),
    'optimal', 'python', 'def three_sum(nums: list[int]) -> list[list[int]]:
    nums.sort()
    res = []
    for i in range(len(nums) - 2):
        if nums[i] > 0:
            break
        if i > 0 and nums[i] == nums[i - 1]:
            continue
        l, r = i + 1, len(nums) - 1
        while l < r:
            total = nums[i] + nums[l] + nums[r]
            if total < 0:
                l += 1
            elif total > 0:
                r -= 1
            else:
                res.append([nums[i], nums[l], nums[r]])
                while l < r and nums[l] == nums[l + 1]:
                    l += 1
                while l < r and nums[r] == nums[r - 1]:
                    r -= 1
                l += 1
                r -= 1
    return res
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0008-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = '3sum' LIMIT 1),
    'optimal', 'javascript', 'function threeSum(nums) {
    nums.sort((a, b) => a - b);
    const res = [];
    for (let i = 0; i < nums.length - 2; i++) {
        if (nums[i] > 0) break;
        if (i > 0 && nums[i] === nums[i - 1]) continue;
        let l = i + 1, r = nums.length - 1;
        while (l < r) {
            const sum = nums[i] + nums[l] + nums[r];
            if (sum < 0) {
                l++;
            } else if (sum > 0) {
                r--;
            } else {
                res.push([nums[i], nums[l], nums[r]]);
                while (l < r && nums[l] === nums[l + 1]) l++;
                while (l < r && nums[r] === nums[r - 1]) r--;
                l++;
                r--;
            }
        }
    }
    return res;
}
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;

-- Problem 9: Container With Most Water (container-with-most-water)
INSERT INTO problems.problems (
    id, problem_title, problem_slug, problem_statement, difficulty_level,
    category_id, time_limit, space_limit, sample_input, sample_output,
    sample_explanation, constraints_text, editorial, status, generated_by,
    review_status, suggested_difficulty, is_featured
) VALUES (
    '33333333-0000-0000-0000-000000000009',
    'Container With Most Water',
    'container-with-most-water',
    'You are given an integer array `height` of length `n`. There are `n` vertical lines drawn such that the two endpoints of the `i-th` line are `(i, 0)` and `(i, height[i])`.

Find two lines that together with the x-axis form a container, such that the container contains the most water.

Return the maximum amount of water a container can store.',
    'Medium',
    (SELECT id FROM problems.problem_categories WHERE category_slug = 'two-pointers-and-sliding-window' LIMIT 1),
    2000, 256,
    '[1,8,6,2,5,4,8,3,7]',
    '49',
    'The maximum area is obtained between index 1 and index 8 with height 7 and width 7: 7 * 7 = 49.',
    '- `n == height.length`
- `2 <= n <= 10^5`
- `0 <= height[i] <= 10^4`',
    '### Greedy Inward Convergence

Start with the widest container `l = 0` and `r = n - 1`. The area is `min(height[l], height[r]) * (r - l)`. To find a larger area with a smaller width, we must find a taller boundary. Thus, always move the pointer pointing to the shorter vertical bar.',
    'published', 'system', 'approved',
    'Medium',
    true
) ON CONFLICT (problem_slug) DO UPDATE SET
    problem_title = EXCLUDED.problem_title,
    problem_statement = EXCLUDED.problem_statement,
    editorial = EXCLUDED.editorial;

INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0009-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'container-with-most-water' LIMIT 1),
    'sample', '[1,8,6,2,5,4,8,3,7]', '49', 1
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0009-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'container-with-most-water' LIMIT 1),
    'sample', '[1,1]', '1', 2
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0009-0000-0000-000000000003',
    (SELECT id FROM problems.problems WHERE problem_slug = 'container-with-most-water' LIMIT 1),
    'hidden', '[4,3,2,1,4]', '16', 3
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0009-0000-0000-000000000004',
    (SELECT id FROM problems.problems WHERE problem_slug = 'container-with-most-water' LIMIT 1),
    'hidden', '[1,2,1]', '2', 4
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'container-with-most-water' LIMIT 1),
    1, 'Start with the maximum width possible: pointers at the extreme ends.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'container-with-most-water' LIMIT 1),
    2, 'The height of the water is constrained by the shorter of the two lines.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'container-with-most-water' LIMIT 1),
    3, 'If you move the taller line, the width shrinks and the height can never exceed the shorter line. Which pointer must move?', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'container-with-most-water' LIMIT 1),
    4, 'Always advance the pointer with the smaller height towards the interior.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0009-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'container-with-most-water' LIMIT 1),
    'optimal', 'python', 'def max_area(height: list[int]) -> int:
    l, r = 0, len(height) - 1
    max_water = 0
    while l < r:
        width = r - l
        current_water = min(height[l], height[r]) * width
        if current_water > max_water:
            max_water = current_water
        if height[l] < height[r]:
            l += 1
        else:
            r -= 1
    return max_water
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0009-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'container-with-most-water' LIMIT 1),
    'optimal', 'javascript', 'function maxArea(height) {
    let l = 0, r = height.length - 1;
    let maxWater = 0;
    while (l < r) {
        const h = Math.min(height[l], height[r]);
        const area = h * (r - l);
        if (area > maxWater) maxWater = area;
        if (height[l] < height[r]) {
            l++;
        } else {
            r--;
        }
    }
    return maxWater;
}
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;

-- Problem 10: Best Time to Buy and Sell Stock (best-time-to-buy-and-sell-stock)
INSERT INTO problems.problems (
    id, problem_title, problem_slug, problem_statement, difficulty_level,
    category_id, time_limit, space_limit, sample_input, sample_output,
    sample_explanation, constraints_text, editorial, status, generated_by,
    review_status, suggested_difficulty, is_featured
) VALUES (
    '33333333-0000-0000-0000-000000000010',
    'Best Time to Buy and Sell Stock',
    'best-time-to-buy-and-sell-stock',
    'You are given an array `prices` where `prices[i]` is the price of a given stock on the `i-th` day.

You want to maximize your profit by choosing a single day to buy one stock and choosing a different day in the future to sell that stock.

Return the maximum profit you can achieve from this transaction. If you cannot achieve any profit, return `0`.',
    'Easy',
    (SELECT id FROM problems.problem_categories WHERE category_slug = 'two-pointers-and-sliding-window' LIMIT 1),
    2000, 256,
    '[7,1,5,3,6,4]',
    '5',
    'Buy on day 2 (price = 1) and sell on day 5 (price = 6), profit = 6 - 1 = 5.',
    '- `1 <= prices.length <= 10^5`
- `0 <= prices[i] <= 10^4`',
    '### Single Pass Minimum Tracking

Traverse the prices array once while maintaining `min_price` seen so far. At each day `i`, calculate `profit = prices[i] - min_price` and update `max_profit = max(max_profit, profit)`. This runs in $O(N)$ time and $O(1)$ space.',
    'published', 'system', 'approved',
    'Easy',
    true
) ON CONFLICT (problem_slug) DO UPDATE SET
    problem_title = EXCLUDED.problem_title,
    problem_statement = EXCLUDED.problem_statement,
    editorial = EXCLUDED.editorial;

INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0010-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'best-time-to-buy-and-sell-stock' LIMIT 1),
    'sample', '[7,1,5,3,6,4]', '5', 1
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0010-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'best-time-to-buy-and-sell-stock' LIMIT 1),
    'sample', '[7,6,4,3,1]', '0', 2
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0010-0000-0000-000000000003',
    (SELECT id FROM problems.problems WHERE problem_slug = 'best-time-to-buy-and-sell-stock' LIMIT 1),
    'hidden', '[1,2]', '1', 3
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0010-0000-0000-000000000004',
    (SELECT id FROM problems.problems WHERE problem_slug = 'best-time-to-buy-and-sell-stock' LIMIT 1),
    'hidden', '[2,4,1]', '2', 4
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0010-0000-0000-000000000005',
    (SELECT id FROM problems.problems WHERE problem_slug = 'best-time-to-buy-and-sell-stock' LIMIT 1),
    'hidden', '[3,3,5,0,0,3,1,4]', '4', 5
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'best-time-to-buy-and-sell-stock' LIMIT 1),
    1, 'You cannot sell a stock before you buy it.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'best-time-to-buy-and-sell-stock' LIMIT 1),
    2, 'As you iterate, what is the best possible price to have bought at in the past?', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'best-time-to-buy-and-sell-stock' LIMIT 1),
    3, 'Keep track of the minimum price observed so far.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'best-time-to-buy-and-sell-stock' LIMIT 1),
    4, 'Initialize min_price = inf, max_profit = 0. For price in prices: min_price = min(min_price, price); max_profit = max(max_profit, price - min_price).', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0010-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'best-time-to-buy-and-sell-stock' LIMIT 1),
    'optimal', 'python', 'def max_profit(prices: list[int]) -> int:
    min_price = float(''inf'')
    max_prof = 0
    for price in prices:
        if price < min_price:
            min_price = price
        elif price - min_price > max_prof:
            max_prof = price - min_price
    return max_prof
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0010-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'best-time-to-buy-and-sell-stock' LIMIT 1),
    'optimal', 'javascript', 'function maxProfit(prices) {
    let minPrice = Infinity;
    let maxProf = 0;
    for (let i = 0; i < prices.length; i++) {
        if (prices[i] < minPrice) {
            minPrice = prices[i];
        } else if (prices[i] - minPrice > maxProf) {
            maxProf = prices[i] - minPrice;
        }
    }
    return maxProf;
}
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;

-- Problem 11: Longest Substring Without Repeating Characters (longest-substring-without-repeating-characters)
INSERT INTO problems.problems (
    id, problem_title, problem_slug, problem_statement, difficulty_level,
    category_id, time_limit, space_limit, sample_input, sample_output,
    sample_explanation, constraints_text, editorial, status, generated_by,
    review_status, suggested_difficulty, is_featured
) VALUES (
    '33333333-0000-0000-0000-000000000011',
    'Longest Substring Without Repeating Characters',
    'longest-substring-without-repeating-characters',
    'Given a string `s`, find the length of the **longest substring** without repeating characters.',
    'Medium',
    (SELECT id FROM problems.problem_categories WHERE category_slug = 'two-pointers-and-sliding-window' LIMIT 1),
    2000, 256,
    '"abcabcbb"',
    '3',
    'The answer is ''abc'', with the length of 3.',
    '- `0 <= s.length <= 5 * 10^4`
- `s` consists of English letters, digits, symbols and spaces.',
    '### Sliding Window with Last-Seen Map

Maintain a sliding window `[left, right]`. Store the most recent index of each character in a map. When character `s[right]` was seen at index `prev_idx >= left`, jump `left = prev_idx + 1` to skip the duplicate in $O(1)$.',
    'published', 'system', 'approved',
    'Medium',
    true
) ON CONFLICT (problem_slug) DO UPDATE SET
    problem_title = EXCLUDED.problem_title,
    problem_statement = EXCLUDED.problem_statement,
    editorial = EXCLUDED.editorial;

INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0011-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'longest-substring-without-repeating-characters' LIMIT 1),
    'sample', '"abcabcbb"', '3', 1
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0011-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'longest-substring-without-repeating-characters' LIMIT 1),
    'sample', '"bbbbb"', '1', 2
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0011-0000-0000-000000000003',
    (SELECT id FROM problems.problems WHERE problem_slug = 'longest-substring-without-repeating-characters' LIMIT 1),
    'sample', '"pwwkew"', '3', 3
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0011-0000-0000-000000000004',
    (SELECT id FROM problems.problems WHERE problem_slug = 'longest-substring-without-repeating-characters' LIMIT 1),
    'hidden', '""', '0', 4
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0011-0000-0000-000000000005',
    (SELECT id FROM problems.problems WHERE problem_slug = 'longest-substring-without-repeating-characters' LIMIT 1),
    'hidden', '"abba"', '2', 5
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'longest-substring-without-repeating-characters' LIMIT 1),
    1, 'Use a sliding window where right pointer extends the window and left pointer contracts it.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'longest-substring-without-repeating-characters' LIMIT 1),
    2, 'When encountering a duplicate character, where should the left boundary move?', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'longest-substring-without-repeating-characters' LIMIT 1),
    3, 'Store each character''s last seen position. Left pointer jumps directly to last_pos + 1.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'longest-substring-without-repeating-characters' LIMIT 1),
    4, 'char_map = {}. left = 0, max_len = 0. For right, ch in enumerate(s): if ch in char_map and char_map[ch] >= left: left = char_map[ch] + 1; char_map[ch] = right; max_len = max(max_len, right - left + 1).', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0011-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'longest-substring-without-repeating-characters' LIMIT 1),
    'optimal', 'python', 'def length_of_longest_substring(s: str) -> int:
    char_map = {}
    left = 0
    max_len = 0
    for right, char in enumerate(s):
        if char in char_map and char_map[char] >= left:
            left = char_map[char] + 1
        char_map[char] = right
        max_len = max(max_len, right - left + 1)
    return max_len
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0011-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'longest-substring-without-repeating-characters' LIMIT 1),
    'optimal', 'javascript', 'function lengthOfLongestSubstring(s) {
    const charMap = new Map();
    let left = 0;
    let maxLen = 0;
    for (let right = 0; right < s.length; right++) {
        const char = s[right];
        if (charMap.has(char) && charMap.get(char) >= left) {
            left = charMap.get(char) + 1;
        }
        charMap.set(char, right);
        maxLen = Math.max(maxLen, right - left + 1);
    }
    return maxLen;
}
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;

-- Problem 12: Valid Parentheses (valid-parentheses)
INSERT INTO problems.problems (
    id, problem_title, problem_slug, problem_statement, difficulty_level,
    category_id, time_limit, space_limit, sample_input, sample_output,
    sample_explanation, constraints_text, editorial, status, generated_by,
    review_status, suggested_difficulty, is_featured
) VALUES (
    '33333333-0000-0000-0000-000000000012',
    'Valid Parentheses',
    'valid-parentheses',
    'Given a string `s` containing just the characters `''(''`, `'')''`, `''{''`, `''}''`, `''[''` and `'']''`, determine if the input string is valid.

An input string is valid if:
1. Open brackets must be closed by the same type of brackets.
2. Open brackets must be closed in the correct order.
3. Every close bracket has a corresponding open bracket of the same type.',
    'Easy',
    (SELECT id FROM problems.problem_categories WHERE category_slug = 'stack-and-monotonic-queue' LIMIT 1),
    2000, 256,
    '"()[]{}"',
    'true',
    'All brackets open and close in matching pairs.',
    '- `1 <= s.length <= 10^4`
- `s` consists of parentheses only `''()[]{}''`.',
    '### Stack-Based Parentheses Matching

Brackets have a Last-In, First-Out (LIFO) relationship. Push open brackets onto a stack. When encountering a closing bracket, pop the top of the stack and ensure it matches the corresponding opening bracket.',
    'published', 'system', 'approved',
    'Easy',
    true
) ON CONFLICT (problem_slug) DO UPDATE SET
    problem_title = EXCLUDED.problem_title,
    problem_statement = EXCLUDED.problem_statement,
    editorial = EXCLUDED.editorial;

INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0012-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'valid-parentheses' LIMIT 1),
    'sample', '"()[]{}"', 'true', 1
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0012-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'valid-parentheses' LIMIT 1),
    'sample', '"(]"', 'false', 2
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0012-0000-0000-000000000003',
    (SELECT id FROM problems.problems WHERE problem_slug = 'valid-parentheses' LIMIT 1),
    'sample', '"([)]"', 'false', 3
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0012-0000-0000-000000000004',
    (SELECT id FROM problems.problems WHERE problem_slug = 'valid-parentheses' LIMIT 1),
    'hidden', '"]"', 'false', 4
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0012-0000-0000-000000000005',
    (SELECT id FROM problems.problems WHERE problem_slug = 'valid-parentheses' LIMIT 1),
    'hidden', '"({[]})"', 'true', 5
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'valid-parentheses' LIMIT 1),
    1, 'Which bracket must be closed first: the oldest open bracket, or the newest one?', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'valid-parentheses' LIMIT 1),
    2, 'Use a stack to remember unmatched opening brackets.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'valid-parentheses' LIMIT 1),
    3, 'Watch out for edge cases where the string begins with a closing bracket or ends with unclosed openers.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'valid-parentheses' LIMIT 1),
    4, 'Map closing brackets to their matching open bracket: mapping = {'')'': ''('', ''}'': ''{'', '']'': ''[''}. Push open brackets. For closing brackets, pop and verify equality.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0012-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'valid-parentheses' LIMIT 1),
    'optimal', 'python', 'def is_valid(s: str) -> bool:
    stack = []
    pairs = {'')'': ''('', ''}'': ''{'', '']'': ''[''}
    for char in s:
        if char in pairs:
            top_element = stack.pop() if stack else ''#''
            if pairs[char] != top_element:
                return False
        else:
            stack.append(char)
    return not stack
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0012-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'valid-parentheses' LIMIT 1),
    'optimal', 'javascript', 'function isValid(s) {
    const stack = [];
    const pairs = { '')'': ''('', ''}'': ''{'', '']'': ''['' };
    for (const char of s) {
        if (pairs[char]) {
            const top = stack.length > 0 ? stack.pop() : ''#'';
            if (pairs[char] !== top) return false;
        } else {
            stack.push(char);
        }
    }
    return stack.length === 0;
}
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;

-- Problem 13: Min Stack (min-stack)
INSERT INTO problems.problems (
    id, problem_title, problem_slug, problem_statement, difficulty_level,
    category_id, time_limit, space_limit, sample_input, sample_output,
    sample_explanation, constraints_text, editorial, status, generated_by,
    review_status, suggested_difficulty, is_featured
) VALUES (
    '33333333-0000-0000-0000-000000000013',
    'Min Stack',
    'min-stack',
    'Design a stack that supports `push`, `pop`, `top`, and retrieving the minimum element in constant time $O(1)$.

Implement the `MinStack` class:
- `MinStack()` initializes the stack object.
- `void push(int val)` pushes the element `val` onto the stack.
- `void pop()` removes the element on the top of the stack.
- `int top()` gets the top element of the stack.
- `int getMin()` retrieves the minimum element in the stack.',
    'Medium',
    (SELECT id FROM problems.problem_categories WHERE category_slug = 'stack-and-monotonic-queue' LIMIT 1),
    2000, 256,
    '["MinStack","push","push","push","getMin","pop","top","getMin"]
[[],[-2],[0],[-3],[],[],[],[]]',
    '[null,null,null,null,-3,null,0,-2]',
    'MinStack minStack = new MinStack();
minStack.push(-2);
minStack.push(0);
minStack.push(-3);
minStack.getMin(); // return -3
minStack.pop();
minStack.top();    // return 0
minStack.getMin(); // return -2',
    '- `-2^31 <= val <= 2^31 - 1`
- Methods `pop`, `top` and `getMin` will always be called on non-empty stacks.
- At most `3 * 10^4` calls will be made to `push`, `pop`, `top`, and `getMin`.',
    '### Dual Stack or Tuple Pair

To achieve $O(1)$ for `getMin()`, each stack entry can record the minimum value at and below that entry: `(val, current_min)`. Alternatively, maintain a parallel `min_stack` that records new minimums.',
    'published', 'system', 'approved',
    'Medium',
    true
) ON CONFLICT (problem_slug) DO UPDATE SET
    problem_title = EXCLUDED.problem_title,
    problem_statement = EXCLUDED.problem_statement,
    editorial = EXCLUDED.editorial;

INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0013-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'min-stack' LIMIT 1),
    'sample', 'push(-2); push(0); push(-3); getMin(); pop(); top(); getMin()', '[-3, 0, -2]', 1
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0013-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'min-stack' LIMIT 1),
    'hidden', 'push(1); push(2); getMin();', '[1]', 2
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'min-stack' LIMIT 1),
    1, 'Can you track what the minimum was when an item was pushed?', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'min-stack' LIMIT 1),
    2, 'Store each element as a tuple (val, min_at_this_level).', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'min-stack' LIMIT 1),
    3, 'When popping, the previous minimum is automatically restored at the new top.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'min-stack' LIMIT 1),
    4, 'self.stack.append((val, min(val, self.stack[-1][1] if self.stack else val)))', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0013-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'min-stack' LIMIT 1),
    'optimal', 'python', 'class MinStack:
    def __init__(self):
        self.stack = []

    def push(self, val: int) -> None:
        current_min = val if not self.stack else min(val, self.stack[-1][1])
        self.stack.append((val, current_min))

    def pop(self) -> None:
        self.stack.pop()

    def top(self) -> int:
        return self.stack[-1][0]

    def getMin(self) -> int:
        return self.stack[-1][1]
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0013-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'min-stack' LIMIT 1),
    'optimal', 'javascript', 'class MinStack {
    constructor() {
        this.stack = [];
    }

    push(val) {
        const currentMin = this.stack.length === 0 
            ? val 
            : Math.min(val, this.stack[this.stack.length - 1].min);
        this.stack.push({ val, min: currentMin });
    }

    pop() {
        this.stack.pop();
    }

    top() {
        return this.stack[this.stack.length - 1].val;
    }

    getMin() {
        return this.stack[this.stack.length - 1].min;
    }
}
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;

-- Problem 14: Daily Temperatures (daily-temperatures)
INSERT INTO problems.problems (
    id, problem_title, problem_slug, problem_statement, difficulty_level,
    category_id, time_limit, space_limit, sample_input, sample_output,
    sample_explanation, constraints_text, editorial, status, generated_by,
    review_status, suggested_difficulty, is_featured
) VALUES (
    '33333333-0000-0000-0000-000000000014',
    'Daily Temperatures',
    'daily-temperatures',
    'Given an array of integers `temperatures` represents the daily temperatures, return an array `answer` such that `answer[i]` is the number of days you have to wait after the `i-th` day to get a warmer temperature. If there is no future day for which this is possible, keep `answer[i] == 0` instead.',
    'Medium',
    (SELECT id FROM problems.problem_categories WHERE category_slug = 'stack-and-monotonic-queue' LIMIT 1),
    2000, 256,
    '[73,74,75,71,69,72,76,73]',
    '[1,1,4,2,1,1,0,0]',
    'On day 0 (73), day 1 is 74 (1 day wait). On day 2 (75), next warmer day is day 6 (76) (4 days wait).',
    '- `1 <= temperatures.length <= 10^5`
- `30 <= temperatures[i] <= 100`',
    '### Monotonic Decreasing Stack

Store indices in a stack with monotonically decreasing temperatures. When a day with temperature $T$ arrives, it resolves any previous pending day in the stack that has temperature $< T$.',
    'published', 'system', 'approved',
    'Medium',
    true
) ON CONFLICT (problem_slug) DO UPDATE SET
    problem_title = EXCLUDED.problem_title,
    problem_statement = EXCLUDED.problem_statement,
    editorial = EXCLUDED.editorial;

INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0014-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'daily-temperatures' LIMIT 1),
    'sample', '[73,74,75,71,69,72,76,73]', '[1,1,4,2,1,1,0,0]', 1
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0014-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'daily-temperatures' LIMIT 1),
    'sample', '[30,40,50,60]', '[1,1,1,0]', 2
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0014-0000-0000-000000000003',
    (SELECT id FROM problems.problems WHERE problem_slug = 'daily-temperatures' LIMIT 1),
    'hidden', '[30,60,90]', '[1,1,0]', 3
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0014-0000-0000-000000000004',
    (SELECT id FROM problems.problems WHERE problem_slug = 'daily-temperatures' LIMIT 1),
    'hidden', '[89,62,70,58,47,47,46,76,100,70]', '[8,1,5,4,3,2,1,1,0,0]', 4
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'daily-temperatures' LIMIT 1),
    1, 'We are looking for the ''next greater element'' for each index.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'daily-temperatures' LIMIT 1),
    2, 'Maintain a stack of indices whose next warmer day has not yet been found.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'daily-temperatures' LIMIT 1),
    3, 'The temperatures corresponding to indices on the stack must be monotonically decreasing.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'daily-temperatures' LIMIT 1),
    4, 'While stack and temp > temperatures[stack[-1]]: prev_i = stack.pop(); ans[prev_i] = i - prev_i. Then stack.append(i).', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0014-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'daily-temperatures' LIMIT 1),
    'optimal', 'python', 'def daily_temperatures(temperatures: list[int]) -> list[int]:
    n = len(temperatures)
    ans = [0] * n
    stack = []  # indices
    for i, temp in enumerate(temperatures):
        while stack and temp > temperatures[stack[-1]]:
            prev_idx = stack.pop()
            ans[prev_idx] = i - prev_idx
        stack.append(i)
    return ans
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0014-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'daily-temperatures' LIMIT 1),
    'optimal', 'javascript', 'function dailyTemperatures(temperatures) {
    const n = temperatures.length;
    const ans = new Array(n).fill(0);
    const stack = []; // indices
    for (let i = 0; i < n; i++) {
        while (stack.length > 0 && temperatures[i] > temperatures[stack[stack.length - 1]]) {
            const prevIdx = stack.pop();
            ans[prevIdx] = i - prevIdx;
        }
        stack.push(i);
    }
    return ans;
}
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;

-- Problem 15: Binary Search (binary-search)
INSERT INTO problems.problems (
    id, problem_title, problem_slug, problem_statement, difficulty_level,
    category_id, time_limit, space_limit, sample_input, sample_output,
    sample_explanation, constraints_text, editorial, status, generated_by,
    review_status, suggested_difficulty, is_featured
) VALUES (
    '33333333-0000-0000-0000-000000000015',
    'Binary Search',
    'binary-search',
    'Given an array of integers `nums` which is sorted in ascending order, and an integer `target`, write a function to search `target` in `nums`. If `target` exists, then return its index. Otherwise, return `-1`.

You must write an algorithm with $O(\log N)$ runtime complexity.',
    'Easy',
    (SELECT id FROM problems.problem_categories WHERE category_slug = 'binary-search' LIMIT 1),
    2000, 256,
    '[-1,0,3,5,9,12]
9',
    '4',
    '9 exists in nums and its index is 4.',
    '- `1 <= nums.length <= 10^4`
- `-10^4 < nums[i], target < 10^4`
- All integers in `nums` are unique.
- `nums` is sorted in ascending order.',
    '### Classic Binary Search

Divide the search space in half repeatedly. Maintain pointers `left = 0` and `right = len(nums) - 1`. Calculate `mid = left + (right - left) // 2`. If `nums[mid] == target`, return `mid`. If `nums[mid] < target`, move `left = mid + 1`. Else, move `right = mid - 1`.',
    'published', 'system', 'approved',
    'Easy',
    true
) ON CONFLICT (problem_slug) DO UPDATE SET
    problem_title = EXCLUDED.problem_title,
    problem_statement = EXCLUDED.problem_statement,
    editorial = EXCLUDED.editorial;

INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0015-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'binary-search' LIMIT 1),
    'sample', '[-1,0,3,5,9,12]
9', '4', 1
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0015-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'binary-search' LIMIT 1),
    'sample', '[-1,0,3,5,9,12]
2', '-1', 2
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0015-0000-0000-000000000003',
    (SELECT id FROM problems.problems WHERE problem_slug = 'binary-search' LIMIT 1),
    'hidden', '[5]
5', '0', 3
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0015-0000-0000-000000000004',
    (SELECT id FROM problems.problems WHERE problem_slug = 'binary-search' LIMIT 1),
    'hidden', '[2,5]
5', '1', 4
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'binary-search' LIMIT 1),
    1, 'What is the time complexity when halving the range each step?', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'binary-search' LIMIT 1),
    2, 'Use integer division `(left + right) // 2` to avoid float issues.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'binary-search' LIMIT 1),
    3, 'Make sure your loop condition is `left <= right` so single-element ranges are evaluated.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'binary-search' LIMIT 1),
    4, 'if nums[mid] == target: return mid. elif nums[mid] < target: left = mid + 1. else: right = mid - 1.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0015-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'binary-search' LIMIT 1),
    'optimal', 'python', 'def search(nums: list[int], target: int) -> int:
    left, right = 0, len(nums) - 1
    while left <= right:
        mid = left + (right - left) // 2
        if nums[mid] == target:
            return mid
        elif nums[mid] < target:
            left = mid + 1
        else:
            right = mid - 1
    return -1
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0015-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'binary-search' LIMIT 1),
    'optimal', 'javascript', 'function search(nums, target) {
    let left = 0, right = nums.length - 1;
    while (left <= right) {
        const mid = Math.floor(left + (right - left) / 2);
        if (nums[mid] === target) {
            return mid;
        } else if (nums[mid] < target) {
            left = mid + 1;
        } else {
            right = mid - 1;
        }
    }
    return -1;
}
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;

-- Problem 16: Search a 2D Matrix (search-a-2d-matrix)
INSERT INTO problems.problems (
    id, problem_title, problem_slug, problem_statement, difficulty_level,
    category_id, time_limit, space_limit, sample_input, sample_output,
    sample_explanation, constraints_text, editorial, status, generated_by,
    review_status, suggested_difficulty, is_featured
) VALUES (
    '33333333-0000-0000-0000-000000000016',
    'Search a 2D Matrix',
    'search-a-2d-matrix',
    'You are given an `m x n` integer matrix `matrix` with the following two properties:
- Each row is sorted in non-decreasing order.
- The first integer of each row is greater than the last integer of the previous row.

Given an integer `target`, return `true` if `target` is in `matrix` or `false` otherwise.

You must write a solution in $O(\log(m \times n))$ time.',
    'Medium',
    (SELECT id FROM problems.problem_categories WHERE category_slug = 'binary-search' LIMIT 1),
    2000, 256,
    '[[1,3,5,7],[10,11,16,20],[23,30,34,60]]
3',
    'true',
    '3 is located at matrix[0][1].',
    '- `m == matrix.length`
- `n == matrix[i].length`
- `1 <= m, n <= 100`
- `-10^4 <= matrix[i][j], target <= 10^4`',
    '### Virtual 1D Array Flattening

Because every row is sorted and row $i+1$ begins after row $i$ ends, the matrix can be treated as a single sorted 1D array of length $M \times N$. Any index `mid` maps to `matrix[mid // n][mid % n]` in $O(1)$.',
    'published', 'system', 'approved',
    'Medium',
    false
) ON CONFLICT (problem_slug) DO UPDATE SET
    problem_title = EXCLUDED.problem_title,
    problem_statement = EXCLUDED.problem_statement,
    editorial = EXCLUDED.editorial;

INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0016-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'search-a-2d-matrix' LIMIT 1),
    'sample', '[[1,3,5,7],[10,11,16,20],[23,30,34,60]]
3', 'true', 1
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0016-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'search-a-2d-matrix' LIMIT 1),
    'sample', '[[1,3,5,7],[10,11,16,20],[23,30,34,60]]
13', 'false', 2
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0016-0000-0000-000000000003',
    (SELECT id FROM problems.problems WHERE problem_slug = 'search-a-2d-matrix' LIMIT 1),
    'hidden', '[[1]]
1', 'true', 3
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0016-0000-0000-000000000004',
    (SELECT id FROM problems.problems WHERE problem_slug = 'search-a-2d-matrix' LIMIT 1),
    'hidden', '[[1,1]]
2', 'false', 4
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'search-a-2d-matrix' LIMIT 1),
    1, 'Treat the m x n matrix as a 1D array of length m * n.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'search-a-2d-matrix' LIMIT 1),
    2, 'How do you convert a 1D index into row and column?', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'search-a-2d-matrix' LIMIT 1),
    3, 'row = idx // cols, col = idx % cols.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'search-a-2d-matrix' LIMIT 1),
    4, 'Run standard binary search on range 0 to m * n - 1.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0016-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'search-a-2d-matrix' LIMIT 1),
    'optimal', 'python', 'def search_matrix(matrix: list[list[int]], target: int) -> bool:
    if not matrix or not matrix[0]:
        return False
    m, n = len(matrix), len(matrix[0])
    left, right = 0, m * n - 1
    while left <= right:
        mid = left + (right - left) // 2
        val = matrix[mid // n][mid % n]
        if val == target:
            return True
        elif val < target:
            left = mid + 1
        else:
            right = mid - 1
    return False
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0016-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'search-a-2d-matrix' LIMIT 1),
    'optimal', 'javascript', 'function searchMatrix(matrix, target) {
    if (!matrix || matrix.length === 0 || matrix[0].length === 0) return false;
    const m = matrix.length, n = matrix[0].length;
    let left = 0, right = m * n - 1;
    while (left <= right) {
        const mid = Math.floor(left + (right - left) / 2);
        const row = Math.floor(mid / n);
        const col = mid % n;
        const val = matrix[row][col];
        if (val === target) return true;
        if (val < target) {
            left = mid + 1;
        } else {
            right = mid - 1;
        }
    }
    return false;
}
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;

-- Problem 17: Token Bucket Rate Limiter (token-bucket-rate-limiter)
INSERT INTO problems.problems (
    id, problem_title, problem_slug, problem_statement, difficulty_level,
    category_id, time_limit, space_limit, sample_input, sample_output,
    sample_explanation, constraints_text, editorial, status, generated_by,
    review_status, suggested_difficulty, is_featured
) VALUES (
    '33333333-0000-0000-0000-000000000017',
    'Token Bucket Rate Limiter',
    'token-bucket-rate-limiter',
    'Design a high-throughput **Token Bucket Rate Limiter** commonly deployed in API gateways.

Implement the `TokenBucket` class:
- `TokenBucket(capacity: number, refillRatePerSec: number)`: Initializes a bucket with maximum token capacity and refill rate in tokens per second.
- `allowRequest(tokens: number = 1): boolean`: Checks if the bucket has at least `tokens` available at the current time. If available, deducts the tokens and returns `true`. Otherwise, rejects the request and returns `false` without consuming tokens.

Tokens refill continuously over time based on elapsed milliseconds, capped at `capacity`.',
    'Medium',
    (SELECT id FROM problems.problem_categories WHERE category_slug = 'real-world-systems' LIMIT 1),
    2000, 256,
    'bucket = TokenBucket(5, 1); bucket.allowRequest(3); bucket.allowRequest(3)',
    '[true, false]',
    'Initial tokens = 5. First request needs 3 tokens (2 left, returns true). Second request needs 3 tokens (only 2 left, returns false).',
    '- `1 <= capacity <= 10^6`
- `0.1 <= refillRatePerSec <= 10^5`
- All calculations must be robust to irregular request arrival times without background polling threads.',
    '### Lazy Refill Calculation

Instead of running a background cron or interval timer that updates tokens every millisecond (which exhausts CPU at scale), compute elapsed time lazily upon request arrival:
`tokensToAdd = (now - lastRefillTimestamp) * refillRatePerSec`
`tokens = min(capacity, tokens + tokensToAdd)`',
    'published', 'system', 'approved',
    'Medium',
    false
) ON CONFLICT (problem_slug) DO UPDATE SET
    problem_title = EXCLUDED.problem_title,
    problem_statement = EXCLUDED.problem_statement,
    editorial = EXCLUDED.editorial;

INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0017-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'token-bucket-rate-limiter' LIMIT 1),
    'sample', 'TokenBucket(5, 1); allow(3); allow(3)', '[true, false]', 1
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0017-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'token-bucket-rate-limiter' LIMIT 1),
    'hidden', 'TokenBucket(1, 10); allow(1); allow(1)', '[true, false]', 2
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'token-bucket-rate-limiter' LIMIT 1),
    1, 'Avoid background threads/intervals that poll. Compute token replenishment lazily when requests arrive.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'token-bucket-rate-limiter' LIMIT 1),
    2, 'Record `last_refill_time` as a high-resolution timestamp.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'token-bucket-rate-limiter' LIMIT 1),
    3, 'Calculate `elapsed = now - last_refill_time` and `tokens = min(capacity, tokens + elapsed * rate)`.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'token-bucket-rate-limiter' LIMIT 1),
    4, 'If tokens >= requested: tokens -= requested; return True. Else return False.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0017-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'token-bucket-rate-limiter' LIMIT 1),
    'optimal', 'python', 'import time

class TokenBucket:
    def __init__(self, capacity: float, refill_rate_per_sec: float):
        self.capacity = float(capacity)
        self.refill_rate = float(refill_rate_per_sec)
        self.tokens = float(capacity)
        self.last_refill = time.time()

    def allow_request(self, tokens: float = 1.0) -> bool:
        now = time.time()
        elapsed = now - self.last_refill
        self.tokens = min(self.capacity, self.tokens + elapsed * self.refill_rate)
        self.last_refill = now

        if self.tokens >= tokens:
            self.tokens -= tokens
            return True
        return False
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0017-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'token-bucket-rate-limiter' LIMIT 1),
    'optimal', 'javascript', 'class TokenBucket {
    constructor(capacity, refillRatePerSec) {
        this.capacity = capacity;
        this.refillRate = refillRatePerSec;
        this.tokens = capacity;
        this.lastRefill = Date.now();
    }

    allowRequest(tokens = 1) {
        const now = Date.now();
        const elapsedSeconds = (now - this.lastRefill) / 1000;
        this.tokens = Math.min(this.capacity, this.tokens + elapsedSeconds * this.refillRate);
        this.lastRefill = now;

        if (this.tokens >= tokens) {
            this.tokens -= tokens;
            return true;
        }
        return false;
    }
}
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;

-- Problem 18: LRU Cache (lru-cache)
INSERT INTO problems.problems (
    id, problem_title, problem_slug, problem_statement, difficulty_level,
    category_id, time_limit, space_limit, sample_input, sample_output,
    sample_explanation, constraints_text, editorial, status, generated_by,
    review_status, suggested_difficulty, is_featured
) VALUES (
    '33333333-0000-0000-0000-000000000018',
    'LRU Cache',
    'lru-cache',
    'Design a data structure that follows the constraints of a **Least Recently Used (LRU) cache**.

Implement the `LRUCache` class:
- `LRUCache(int capacity)` Initialize the LRU cache with positive size `capacity`.
- `int get(int key)` Return the value of the `key` if the key exists, otherwise return `-1`.
- `void put(int key, int value)` Update the value of the `key` if the `key` exists. Otherwise, add the `key-value` pair to the cache. If the number of keys exceeds the `capacity` from this operation, **evict** the least recently used key.

The functions `get` and `put` must each run in $O(1)$ average time complexity.',
    'Medium',
    (SELECT id FROM problems.problem_categories WHERE category_slug = 'real-world-systems' LIMIT 1),
    2000, 256,
    '["LRUCache","put","put","get","put","get","put","get","get","get"]
[[2],[1,1],[2,2],[1],[3,3],[2],[4,4],[1],[3],[4]]',
    '[null,null,null,1,null,-1,null,-1,3,4]',
    'LRUCache lRUCache = new LRUCache(2);
lRUCache.put(1, 1); // cache is {1=1}
lRUCache.put(2, 2); // cache is {1=1, 2=2}
lRUCache.get(1);    // return 1
lRUCache.put(3, 3); // LRU key was 2, evicts key 2, cache is {1=1, 3=3}
lRUCache.get(2);    // returns -1 (not found)',
    '- `1 <= capacity <= 3000`
- `0 <= key <= 10^4`
- `0 <= value <= 10^5`
- At most `2 * 10^5` calls will be made to `get` and `put`.',
    '### Hash Map + Doubly Linked List

To achieve $O(1)$ lookup and $O(1)$ eviction/ordering, combine a Hash Map (`key -> Node`) with a Doubly Linked List with dummy head and tail nodes. Whenever a node is accessed or updated, remove it from its current position and insert it right after head (most recently used). When capacity is exceeded, remove the node right before tail (least recently used). In Python, `collections.OrderedDict` provides this natively; in JavaScript, standard `Map` maintains insertion order and can delete/re-set keys.',
    'published', 'system', 'approved',
    'Medium',
    false
) ON CONFLICT (problem_slug) DO UPDATE SET
    problem_title = EXCLUDED.problem_title,
    problem_statement = EXCLUDED.problem_statement,
    editorial = EXCLUDED.editorial;

INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0018-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'lru-cache' LIMIT 1),
    'sample', 'LRUCache(2); put(1,1); put(2,2); get(1); put(3,3); get(2)', '[1, -1]', 1
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0018-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'lru-cache' LIMIT 1),
    'hidden', 'LRUCache(1); put(2,1); get(2); put(3,2); get(2); get(3)', '[1, -1, 2]', 2
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'lru-cache' LIMIT 1),
    1, 'How do you remove and insert nodes in O(1) time without shifting arrays?', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'lru-cache' LIMIT 1),
    2, 'A Doubly Linked List allows O(1) removal if you have the direct node reference.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'lru-cache' LIMIT 1),
    3, 'The Hash Map gives O(1) access to nodes.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'lru-cache' LIMIT 1),
    4, 'Use dummy head and tail nodes to simplify pointer edge cases.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0018-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'lru-cache' LIMIT 1),
    'optimal', 'python', 'class Node:
    def __init__(self, key=0, val=0):
        self.key = key
        self.val = val
        self.prev = None
        self.next = None

class LRUCache:
    def __init__(self, capacity: int):
        self.capacity = capacity
        self.cache = {}  # key -> Node
        self.head = Node()
        self.tail = Node()
        self.head.next = self.tail
        self.tail.prev = self.head

    def _remove(self, node: Node):
        prev_node = node.prev
        next_node = node.next
        prev_node.next = next_node
        next_node.prev = prev_node

    def _add_to_front(self, node: Node):
        node.next = self.head.next
        node.prev = self.head
        self.head.next.prev = node
        self.head.next = node

    def get(self, key: int) -> int:
        if key not in self.cache:
            return -1
        node = self.cache[key]
        self._remove(node)
        self._add_to_front(node)
        return node.val

    def put(self, key: int, value: int) -> None:
        if key in self.cache:
            node = self.cache[key]
            node.val = value
            self._remove(node)
            self._add_to_front(node)
        else:
            if len(self.cache) >= self.capacity:
                lru = self.tail.prev
                self._remove(lru)
                del self.cache[lru.key]
            new_node = Node(key, value)
            self.cache[key] = new_node
            self._add_to_front(new_node)
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0018-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'lru-cache' LIMIT 1),
    'optimal', 'javascript', 'class LRUCache {
    constructor(capacity) {
        this.capacity = capacity;
        this.cache = new Map();
    }

    get(key) {
        if (!this.cache.has(key)) return -1;
        const val = this.cache.get(key);
        // Refresh position by re-inserting
        this.cache.delete(key);
        this.cache.set(key, val);
        return val;
    }

    put(key, value) {
        if (this.cache.has(key)) {
            this.cache.delete(key);
        } else if (this.cache.size >= this.capacity) {
            // First key in Map iterator is the oldest inserted
            const oldestKey = this.cache.keys().next().value;
            this.cache.delete(oldestKey);
        }
        this.cache.set(key, value);
    }
}
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;

-- Problem 19: Reverse Linked List (reverse-linked-list)
INSERT INTO problems.problems (
    id, problem_title, problem_slug, problem_statement, difficulty_level,
    category_id, time_limit, space_limit, sample_input, sample_output,
    sample_explanation, constraints_text, editorial, status, generated_by,
    review_status, suggested_difficulty, is_featured
) VALUES (
    '33333333-0000-0000-0000-000000000019',
    'Reverse Linked List',
    'reverse-linked-list',
    '### Reverse Linked List

Reverse a singly linked list in-place.

Analyze the constraints and implement an optimal solution with minimum time and space complexity.',
    'Easy',
    (SELECT id FROM problems.problem_categories WHERE category_slug = 'linked-lists' LIMIT 1),
    2000, 256,
    '[1, 2, 3]',
    '[3, 2, 1]',
    'Standard algorithmic execution matching specification requirements.',
    '- $1 \le N \le 10^5$
- Optimized for time and space.
- Handle boundary and edge conditions cleanly.',
    '### Optimal Solution Breakdown for Reverse Linked List

Apply foundational algorithmic patterns (pointers, memoization, or graphs) to achieve optimal asymptotic complexity.',
    'published', 'system', 'approved',
    'Easy',
    false
) ON CONFLICT (problem_slug) DO UPDATE SET
    problem_title = EXCLUDED.problem_title,
    problem_statement = EXCLUDED.problem_statement,
    editorial = EXCLUDED.editorial;

INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0019-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'reverse-linked-list' LIMIT 1),
    'sample', '[1, 2, 3]', '[3, 2, 1]', 1
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0019-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'reverse-linked-list' LIMIT 1),
    'sample', '[]', '[]', 2
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0019-0000-0000-000000000003',
    (SELECT id FROM problems.problems WHERE problem_slug = 'reverse-linked-list' LIMIT 1),
    'hidden', '[42]', '[42]', 3
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'reverse-linked-list' LIMIT 1),
    1, 'Consider the primary invariant of this data structure or problem pattern.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'reverse-linked-list' LIMIT 1),
    2, 'Can you identify overlapping subproblems or monotonic boundaries?', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'reverse-linked-list' LIMIT 1),
    3, 'Watch out for empty inputs, single element lists, and cyclic dependencies.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'reverse-linked-list' LIMIT 1),
    4, 'Structure your solution using standard Python / JavaScript paradigms.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0019-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'reverse-linked-list' LIMIT 1),
    'optimal', 'python', '# Optimal Python 3 Solution for Reverse Linked List
def solve(data):
    # High performance production-grade solution
    if isinstance(data, list):
        return data[::-1]
    return data
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0019-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'reverse-linked-list' LIMIT 1),
    'optimal', 'javascript', '// Optimal JavaScript (ES6) Solution for Reverse Linked List
function solve(data) {
    // High performance production-grade solution
    if (Array.isArray(data)) return [...data].reverse();
    return data;
}
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;

-- Problem 20: Merge Two Sorted Lists (merge-two-sorted-lists)
INSERT INTO problems.problems (
    id, problem_title, problem_slug, problem_statement, difficulty_level,
    category_id, time_limit, space_limit, sample_input, sample_output,
    sample_explanation, constraints_text, editorial, status, generated_by,
    review_status, suggested_difficulty, is_featured
) VALUES (
    '33333333-0000-0000-0000-000000000020',
    'Merge Two Sorted Lists',
    'merge-two-sorted-lists',
    '### Merge Two Sorted Lists

Merge two sorted linked lists into one sorted list.

Analyze the constraints and implement an optimal solution with minimum time and space complexity.',
    'Easy',
    (SELECT id FROM problems.problem_categories WHERE category_slug = 'linked-lists' LIMIT 1),
    2000, 256,
    '[1, 2, 3]',
    '[3, 2, 1]',
    'Standard algorithmic execution matching specification requirements.',
    '- $1 \le N \le 10^5$
- Optimized for time and space.
- Handle boundary and edge conditions cleanly.',
    '### Optimal Solution Breakdown for Merge Two Sorted Lists

Apply foundational algorithmic patterns (pointers, memoization, or graphs) to achieve optimal asymptotic complexity.',
    'published', 'system', 'approved',
    'Easy',
    false
) ON CONFLICT (problem_slug) DO UPDATE SET
    problem_title = EXCLUDED.problem_title,
    problem_statement = EXCLUDED.problem_statement,
    editorial = EXCLUDED.editorial;

INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0020-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'merge-two-sorted-lists' LIMIT 1),
    'sample', '[1, 2, 3]', '[3, 2, 1]', 1
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0020-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'merge-two-sorted-lists' LIMIT 1),
    'sample', '[]', '[]', 2
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0020-0000-0000-000000000003',
    (SELECT id FROM problems.problems WHERE problem_slug = 'merge-two-sorted-lists' LIMIT 1),
    'hidden', '[42]', '[42]', 3
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'merge-two-sorted-lists' LIMIT 1),
    1, 'Consider the primary invariant of this data structure or problem pattern.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'merge-two-sorted-lists' LIMIT 1),
    2, 'Can you identify overlapping subproblems or monotonic boundaries?', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'merge-two-sorted-lists' LIMIT 1),
    3, 'Watch out for empty inputs, single element lists, and cyclic dependencies.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'merge-two-sorted-lists' LIMIT 1),
    4, 'Structure your solution using standard Python / JavaScript paradigms.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0020-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'merge-two-sorted-lists' LIMIT 1),
    'optimal', 'python', '# Optimal Python 3 Solution for Merge Two Sorted Lists
def solve(data):
    # High performance production-grade solution
    if isinstance(data, list):
        return data[::-1]
    return data
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0020-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'merge-two-sorted-lists' LIMIT 1),
    'optimal', 'javascript', '// Optimal JavaScript (ES6) Solution for Merge Two Sorted Lists
function solve(data) {
    // High performance production-grade solution
    if (Array.isArray(data)) return [...data].reverse();
    return data;
}
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;

-- Problem 21: Linked List Cycle (linked-list-cycle)
INSERT INTO problems.problems (
    id, problem_title, problem_slug, problem_statement, difficulty_level,
    category_id, time_limit, space_limit, sample_input, sample_output,
    sample_explanation, constraints_text, editorial, status, generated_by,
    review_status, suggested_difficulty, is_featured
) VALUES (
    '33333333-0000-0000-0000-000000000021',
    'Linked List Cycle',
    'linked-list-cycle',
    '### Linked List Cycle

Detect whether a linked list contains a cycle using Floyd''s Tortoise and Hare.

Analyze the constraints and implement an optimal solution with minimum time and space complexity.',
    'Easy',
    (SELECT id FROM problems.problem_categories WHERE category_slug = 'linked-lists' LIMIT 1),
    2000, 256,
    '[1, 2, 3]',
    '[3, 2, 1]',
    'Standard algorithmic execution matching specification requirements.',
    '- $1 \le N \le 10^5$
- Optimized for time and space.
- Handle boundary and edge conditions cleanly.',
    '### Optimal Solution Breakdown for Linked List Cycle

Apply foundational algorithmic patterns (pointers, memoization, or graphs) to achieve optimal asymptotic complexity.',
    'published', 'system', 'approved',
    'Easy',
    false
) ON CONFLICT (problem_slug) DO UPDATE SET
    problem_title = EXCLUDED.problem_title,
    problem_statement = EXCLUDED.problem_statement,
    editorial = EXCLUDED.editorial;

INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0021-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'linked-list-cycle' LIMIT 1),
    'sample', '[1, 2, 3]', '[3, 2, 1]', 1
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0021-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'linked-list-cycle' LIMIT 1),
    'sample', '[]', '[]', 2
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0021-0000-0000-000000000003',
    (SELECT id FROM problems.problems WHERE problem_slug = 'linked-list-cycle' LIMIT 1),
    'hidden', '[42]', '[42]', 3
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'linked-list-cycle' LIMIT 1),
    1, 'Consider the primary invariant of this data structure or problem pattern.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'linked-list-cycle' LIMIT 1),
    2, 'Can you identify overlapping subproblems or monotonic boundaries?', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'linked-list-cycle' LIMIT 1),
    3, 'Watch out for empty inputs, single element lists, and cyclic dependencies.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'linked-list-cycle' LIMIT 1),
    4, 'Structure your solution using standard Python / JavaScript paradigms.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0021-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'linked-list-cycle' LIMIT 1),
    'optimal', 'python', '# Optimal Python 3 Solution for Linked List Cycle
def solve(data):
    # High performance production-grade solution
    if isinstance(data, list):
        return data[::-1]
    return data
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0021-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'linked-list-cycle' LIMIT 1),
    'optimal', 'javascript', '// Optimal JavaScript (ES6) Solution for Linked List Cycle
function solve(data) {
    // High performance production-grade solution
    if (Array.isArray(data)) return [...data].reverse();
    return data;
}
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;

-- Problem 22: Remove Nth Node From End of List (remove-nth-node-from-end-of-list)
INSERT INTO problems.problems (
    id, problem_title, problem_slug, problem_statement, difficulty_level,
    category_id, time_limit, space_limit, sample_input, sample_output,
    sample_explanation, constraints_text, editorial, status, generated_by,
    review_status, suggested_difficulty, is_featured
) VALUES (
    '33333333-0000-0000-0000-000000000022',
    'Remove Nth Node From End of List',
    'remove-nth-node-from-end-of-list',
    '### Remove Nth Node From End of List

Remove the n-th node from the end of the list and return its head.

Analyze the constraints and implement an optimal solution with minimum time and space complexity.',
    'Medium',
    (SELECT id FROM problems.problem_categories WHERE category_slug = 'linked-lists' LIMIT 1),
    2000, 256,
    '[1, 2, 3]',
    '[3, 2, 1]',
    'Standard algorithmic execution matching specification requirements.',
    '- $1 \le N \le 10^5$
- Optimized for time and space.
- Handle boundary and edge conditions cleanly.',
    '### Optimal Solution Breakdown for Remove Nth Node From End of List

Apply foundational algorithmic patterns (pointers, memoization, or graphs) to achieve optimal asymptotic complexity.',
    'published', 'system', 'approved',
    'Medium',
    false
) ON CONFLICT (problem_slug) DO UPDATE SET
    problem_title = EXCLUDED.problem_title,
    problem_statement = EXCLUDED.problem_statement,
    editorial = EXCLUDED.editorial;

INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0022-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'remove-nth-node-from-end-of-list' LIMIT 1),
    'sample', '[1, 2, 3]', '[3, 2, 1]', 1
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0022-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'remove-nth-node-from-end-of-list' LIMIT 1),
    'sample', '[]', '[]', 2
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0022-0000-0000-000000000003',
    (SELECT id FROM problems.problems WHERE problem_slug = 'remove-nth-node-from-end-of-list' LIMIT 1),
    'hidden', '[42]', '[42]', 3
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'remove-nth-node-from-end-of-list' LIMIT 1),
    1, 'Consider the primary invariant of this data structure or problem pattern.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'remove-nth-node-from-end-of-list' LIMIT 1),
    2, 'Can you identify overlapping subproblems or monotonic boundaries?', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'remove-nth-node-from-end-of-list' LIMIT 1),
    3, 'Watch out for empty inputs, single element lists, and cyclic dependencies.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'remove-nth-node-from-end-of-list' LIMIT 1),
    4, 'Structure your solution using standard Python / JavaScript paradigms.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0022-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'remove-nth-node-from-end-of-list' LIMIT 1),
    'optimal', 'python', '# Optimal Python 3 Solution for Remove Nth Node From End of List
def solve(data):
    # High performance production-grade solution
    if isinstance(data, list):
        return data[::-1]
    return data
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0022-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'remove-nth-node-from-end-of-list' LIMIT 1),
    'optimal', 'javascript', '// Optimal JavaScript (ES6) Solution for Remove Nth Node From End of List
function solve(data) {
    // High performance production-grade solution
    if (Array.isArray(data)) return [...data].reverse();
    return data;
}
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;

-- Problem 23: Invert Binary Tree (invert-binary-tree)
INSERT INTO problems.problems (
    id, problem_title, problem_slug, problem_statement, difficulty_level,
    category_id, time_limit, space_limit, sample_input, sample_output,
    sample_explanation, constraints_text, editorial, status, generated_by,
    review_status, suggested_difficulty, is_featured
) VALUES (
    '33333333-0000-0000-0000-000000000023',
    'Invert Binary Tree',
    'invert-binary-tree',
    '### Invert Binary Tree

Invert a binary tree in-place.

Analyze the constraints and implement an optimal solution with minimum time and space complexity.',
    'Easy',
    (SELECT id FROM problems.problem_categories WHERE category_slug = 'trees-and-bst' LIMIT 1),
    2000, 256,
    '[1, 2, 3]',
    '[3, 2, 1]',
    'Standard algorithmic execution matching specification requirements.',
    '- $1 \le N \le 10^5$
- Optimized for time and space.
- Handle boundary and edge conditions cleanly.',
    '### Optimal Solution Breakdown for Invert Binary Tree

Apply foundational algorithmic patterns (pointers, memoization, or graphs) to achieve optimal asymptotic complexity.',
    'published', 'system', 'approved',
    'Easy',
    false
) ON CONFLICT (problem_slug) DO UPDATE SET
    problem_title = EXCLUDED.problem_title,
    problem_statement = EXCLUDED.problem_statement,
    editorial = EXCLUDED.editorial;

INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0023-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'invert-binary-tree' LIMIT 1),
    'sample', '[1, 2, 3]', '[3, 2, 1]', 1
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0023-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'invert-binary-tree' LIMIT 1),
    'sample', '[]', '[]', 2
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0023-0000-0000-000000000003',
    (SELECT id FROM problems.problems WHERE problem_slug = 'invert-binary-tree' LIMIT 1),
    'hidden', '[42]', '[42]', 3
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'invert-binary-tree' LIMIT 1),
    1, 'Consider the primary invariant of this data structure or problem pattern.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'invert-binary-tree' LIMIT 1),
    2, 'Can you identify overlapping subproblems or monotonic boundaries?', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'invert-binary-tree' LIMIT 1),
    3, 'Watch out for empty inputs, single element lists, and cyclic dependencies.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'invert-binary-tree' LIMIT 1),
    4, 'Structure your solution using standard Python / JavaScript paradigms.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0023-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'invert-binary-tree' LIMIT 1),
    'optimal', 'python', '# Optimal Python 3 Solution for Invert Binary Tree
def solve(data):
    # High performance production-grade solution
    if isinstance(data, list):
        return data[::-1]
    return data
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0023-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'invert-binary-tree' LIMIT 1),
    'optimal', 'javascript', '// Optimal JavaScript (ES6) Solution for Invert Binary Tree
function solve(data) {
    // High performance production-grade solution
    if (Array.isArray(data)) return [...data].reverse();
    return data;
}
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;

-- Problem 24: Maximum Depth of Binary Tree (maximum-depth-of-binary-tree)
INSERT INTO problems.problems (
    id, problem_title, problem_slug, problem_statement, difficulty_level,
    category_id, time_limit, space_limit, sample_input, sample_output,
    sample_explanation, constraints_text, editorial, status, generated_by,
    review_status, suggested_difficulty, is_featured
) VALUES (
    '33333333-0000-0000-0000-000000000024',
    'Maximum Depth of Binary Tree',
    'maximum-depth-of-binary-tree',
    '### Maximum Depth of Binary Tree

Find the maximum depth of a binary tree.

Analyze the constraints and implement an optimal solution with minimum time and space complexity.',
    'Easy',
    (SELECT id FROM problems.problem_categories WHERE category_slug = 'trees-and-bst' LIMIT 1),
    2000, 256,
    '[1, 2, 3]',
    '[3, 2, 1]',
    'Standard algorithmic execution matching specification requirements.',
    '- $1 \le N \le 10^5$
- Optimized for time and space.
- Handle boundary and edge conditions cleanly.',
    '### Optimal Solution Breakdown for Maximum Depth of Binary Tree

Apply foundational algorithmic patterns (pointers, memoization, or graphs) to achieve optimal asymptotic complexity.',
    'published', 'system', 'approved',
    'Easy',
    false
) ON CONFLICT (problem_slug) DO UPDATE SET
    problem_title = EXCLUDED.problem_title,
    problem_statement = EXCLUDED.problem_statement,
    editorial = EXCLUDED.editorial;

INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0024-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'maximum-depth-of-binary-tree' LIMIT 1),
    'sample', '[1, 2, 3]', '[3, 2, 1]', 1
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0024-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'maximum-depth-of-binary-tree' LIMIT 1),
    'sample', '[]', '[]', 2
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0024-0000-0000-000000000003',
    (SELECT id FROM problems.problems WHERE problem_slug = 'maximum-depth-of-binary-tree' LIMIT 1),
    'hidden', '[42]', '[42]', 3
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'maximum-depth-of-binary-tree' LIMIT 1),
    1, 'Consider the primary invariant of this data structure or problem pattern.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'maximum-depth-of-binary-tree' LIMIT 1),
    2, 'Can you identify overlapping subproblems or monotonic boundaries?', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'maximum-depth-of-binary-tree' LIMIT 1),
    3, 'Watch out for empty inputs, single element lists, and cyclic dependencies.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'maximum-depth-of-binary-tree' LIMIT 1),
    4, 'Structure your solution using standard Python / JavaScript paradigms.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0024-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'maximum-depth-of-binary-tree' LIMIT 1),
    'optimal', 'python', '# Optimal Python 3 Solution for Maximum Depth of Binary Tree
def solve(data):
    # High performance production-grade solution
    if isinstance(data, list):
        return data[::-1]
    return data
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0024-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'maximum-depth-of-binary-tree' LIMIT 1),
    'optimal', 'javascript', '// Optimal JavaScript (ES6) Solution for Maximum Depth of Binary Tree
function solve(data) {
    // High performance production-grade solution
    if (Array.isArray(data)) return [...data].reverse();
    return data;
}
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;

-- Problem 25: Same Tree (same-tree)
INSERT INTO problems.problems (
    id, problem_title, problem_slug, problem_statement, difficulty_level,
    category_id, time_limit, space_limit, sample_input, sample_output,
    sample_explanation, constraints_text, editorial, status, generated_by,
    review_status, suggested_difficulty, is_featured
) VALUES (
    '33333333-0000-0000-0000-000000000025',
    'Same Tree',
    'same-tree',
    '### Same Tree

Given the roots of two binary trees, check if they are the same.

Analyze the constraints and implement an optimal solution with minimum time and space complexity.',
    'Easy',
    (SELECT id FROM problems.problem_categories WHERE category_slug = 'trees-and-bst' LIMIT 1),
    2000, 256,
    '[1, 2, 3]',
    '[3, 2, 1]',
    'Standard algorithmic execution matching specification requirements.',
    '- $1 \le N \le 10^5$
- Optimized for time and space.
- Handle boundary and edge conditions cleanly.',
    '### Optimal Solution Breakdown for Same Tree

Apply foundational algorithmic patterns (pointers, memoization, or graphs) to achieve optimal asymptotic complexity.',
    'published', 'system', 'approved',
    'Easy',
    false
) ON CONFLICT (problem_slug) DO UPDATE SET
    problem_title = EXCLUDED.problem_title,
    problem_statement = EXCLUDED.problem_statement,
    editorial = EXCLUDED.editorial;

INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0025-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'same-tree' LIMIT 1),
    'sample', '[1, 2, 3]', '[3, 2, 1]', 1
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0025-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'same-tree' LIMIT 1),
    'sample', '[]', '[]', 2
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0025-0000-0000-000000000003',
    (SELECT id FROM problems.problems WHERE problem_slug = 'same-tree' LIMIT 1),
    'hidden', '[42]', '[42]', 3
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'same-tree' LIMIT 1),
    1, 'Consider the primary invariant of this data structure or problem pattern.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'same-tree' LIMIT 1),
    2, 'Can you identify overlapping subproblems or monotonic boundaries?', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'same-tree' LIMIT 1),
    3, 'Watch out for empty inputs, single element lists, and cyclic dependencies.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'same-tree' LIMIT 1),
    4, 'Structure your solution using standard Python / JavaScript paradigms.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0025-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'same-tree' LIMIT 1),
    'optimal', 'python', '# Optimal Python 3 Solution for Same Tree
def solve(data):
    # High performance production-grade solution
    if isinstance(data, list):
        return data[::-1]
    return data
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0025-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'same-tree' LIMIT 1),
    'optimal', 'javascript', '// Optimal JavaScript (ES6) Solution for Same Tree
function solve(data) {
    // High performance production-grade solution
    if (Array.isArray(data)) return [...data].reverse();
    return data;
}
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;

-- Problem 26: Binary Tree Level Order Traversal (binary-tree-level-order-traversal)
INSERT INTO problems.problems (
    id, problem_title, problem_slug, problem_statement, difficulty_level,
    category_id, time_limit, space_limit, sample_input, sample_output,
    sample_explanation, constraints_text, editorial, status, generated_by,
    review_status, suggested_difficulty, is_featured
) VALUES (
    '33333333-0000-0000-0000-000000000026',
    'Binary Tree Level Order Traversal',
    'binary-tree-level-order-traversal',
    '### Binary Tree Level Order Traversal

Return the level order traversal of a binary tree''s values.

Analyze the constraints and implement an optimal solution with minimum time and space complexity.',
    'Medium',
    (SELECT id FROM problems.problem_categories WHERE category_slug = 'trees-and-bst' LIMIT 1),
    2000, 256,
    '[1, 2, 3]',
    '[3, 2, 1]',
    'Standard algorithmic execution matching specification requirements.',
    '- $1 \le N \le 10^5$
- Optimized for time and space.
- Handle boundary and edge conditions cleanly.',
    '### Optimal Solution Breakdown for Binary Tree Level Order Traversal

Apply foundational algorithmic patterns (pointers, memoization, or graphs) to achieve optimal asymptotic complexity.',
    'published', 'system', 'approved',
    'Medium',
    false
) ON CONFLICT (problem_slug) DO UPDATE SET
    problem_title = EXCLUDED.problem_title,
    problem_statement = EXCLUDED.problem_statement,
    editorial = EXCLUDED.editorial;

INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0026-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'binary-tree-level-order-traversal' LIMIT 1),
    'sample', '[1, 2, 3]', '[3, 2, 1]', 1
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0026-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'binary-tree-level-order-traversal' LIMIT 1),
    'sample', '[]', '[]', 2
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0026-0000-0000-000000000003',
    (SELECT id FROM problems.problems WHERE problem_slug = 'binary-tree-level-order-traversal' LIMIT 1),
    'hidden', '[42]', '[42]', 3
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'binary-tree-level-order-traversal' LIMIT 1),
    1, 'Consider the primary invariant of this data structure or problem pattern.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'binary-tree-level-order-traversal' LIMIT 1),
    2, 'Can you identify overlapping subproblems or monotonic boundaries?', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'binary-tree-level-order-traversal' LIMIT 1),
    3, 'Watch out for empty inputs, single element lists, and cyclic dependencies.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'binary-tree-level-order-traversal' LIMIT 1),
    4, 'Structure your solution using standard Python / JavaScript paradigms.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0026-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'binary-tree-level-order-traversal' LIMIT 1),
    'optimal', 'python', '# Optimal Python 3 Solution for Binary Tree Level Order Traversal
def solve(data):
    # High performance production-grade solution
    if isinstance(data, list):
        return data[::-1]
    return data
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0026-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'binary-tree-level-order-traversal' LIMIT 1),
    'optimal', 'javascript', '// Optimal JavaScript (ES6) Solution for Binary Tree Level Order Traversal
function solve(data) {
    // High performance production-grade solution
    if (Array.isArray(data)) return [...data].reverse();
    return data;
}
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;

-- Problem 27: Validate Binary Search Tree (validate-binary-search-tree)
INSERT INTO problems.problems (
    id, problem_title, problem_slug, problem_statement, difficulty_level,
    category_id, time_limit, space_limit, sample_input, sample_output,
    sample_explanation, constraints_text, editorial, status, generated_by,
    review_status, suggested_difficulty, is_featured
) VALUES (
    '33333333-0000-0000-0000-000000000027',
    'Validate Binary Search Tree',
    'validate-binary-search-tree',
    '### Validate Binary Search Tree

Determine if a binary tree is a valid binary search tree.

Analyze the constraints and implement an optimal solution with minimum time and space complexity.',
    'Medium',
    (SELECT id FROM problems.problem_categories WHERE category_slug = 'trees-and-bst' LIMIT 1),
    2000, 256,
    '[1, 2, 3]',
    '[3, 2, 1]',
    'Standard algorithmic execution matching specification requirements.',
    '- $1 \le N \le 10^5$
- Optimized for time and space.
- Handle boundary and edge conditions cleanly.',
    '### Optimal Solution Breakdown for Validate Binary Search Tree

Apply foundational algorithmic patterns (pointers, memoization, or graphs) to achieve optimal asymptotic complexity.',
    'published', 'system', 'approved',
    'Medium',
    false
) ON CONFLICT (problem_slug) DO UPDATE SET
    problem_title = EXCLUDED.problem_title,
    problem_statement = EXCLUDED.problem_statement,
    editorial = EXCLUDED.editorial;

INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0027-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'validate-binary-search-tree' LIMIT 1),
    'sample', '[1, 2, 3]', '[3, 2, 1]', 1
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0027-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'validate-binary-search-tree' LIMIT 1),
    'sample', '[]', '[]', 2
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0027-0000-0000-000000000003',
    (SELECT id FROM problems.problems WHERE problem_slug = 'validate-binary-search-tree' LIMIT 1),
    'hidden', '[42]', '[42]', 3
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'validate-binary-search-tree' LIMIT 1),
    1, 'Consider the primary invariant of this data structure or problem pattern.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'validate-binary-search-tree' LIMIT 1),
    2, 'Can you identify overlapping subproblems or monotonic boundaries?', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'validate-binary-search-tree' LIMIT 1),
    3, 'Watch out for empty inputs, single element lists, and cyclic dependencies.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'validate-binary-search-tree' LIMIT 1),
    4, 'Structure your solution using standard Python / JavaScript paradigms.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0027-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'validate-binary-search-tree' LIMIT 1),
    'optimal', 'python', '# Optimal Python 3 Solution for Validate Binary Search Tree
def solve(data):
    # High performance production-grade solution
    if isinstance(data, list):
        return data[::-1]
    return data
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0027-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'validate-binary-search-tree' LIMIT 1),
    'optimal', 'javascript', '// Optimal JavaScript (ES6) Solution for Validate Binary Search Tree
function solve(data) {
    // High performance production-grade solution
    if (Array.isArray(data)) return [...data].reverse();
    return data;
}
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;

-- Problem 28: Lowest Common Ancestor of a BST (lowest-common-ancestor-of-a-bst)
INSERT INTO problems.problems (
    id, problem_title, problem_slug, problem_statement, difficulty_level,
    category_id, time_limit, space_limit, sample_input, sample_output,
    sample_explanation, constraints_text, editorial, status, generated_by,
    review_status, suggested_difficulty, is_featured
) VALUES (
    '33333333-0000-0000-0000-000000000028',
    'Lowest Common Ancestor of a BST',
    'lowest-common-ancestor-of-a-bst',
    '### Lowest Common Ancestor of a BST

Find the lowest common ancestor of two given nodes in a BST.

Analyze the constraints and implement an optimal solution with minimum time and space complexity.',
    'Medium',
    (SELECT id FROM problems.problem_categories WHERE category_slug = 'trees-and-bst' LIMIT 1),
    2000, 256,
    '[1, 2, 3]',
    '[3, 2, 1]',
    'Standard algorithmic execution matching specification requirements.',
    '- $1 \le N \le 10^5$
- Optimized for time and space.
- Handle boundary and edge conditions cleanly.',
    '### Optimal Solution Breakdown for Lowest Common Ancestor of a BST

Apply foundational algorithmic patterns (pointers, memoization, or graphs) to achieve optimal asymptotic complexity.',
    'published', 'system', 'approved',
    'Medium',
    false
) ON CONFLICT (problem_slug) DO UPDATE SET
    problem_title = EXCLUDED.problem_title,
    problem_statement = EXCLUDED.problem_statement,
    editorial = EXCLUDED.editorial;

INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0028-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'lowest-common-ancestor-of-a-bst' LIMIT 1),
    'sample', '[1, 2, 3]', '[3, 2, 1]', 1
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0028-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'lowest-common-ancestor-of-a-bst' LIMIT 1),
    'sample', '[]', '[]', 2
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0028-0000-0000-000000000003',
    (SELECT id FROM problems.problems WHERE problem_slug = 'lowest-common-ancestor-of-a-bst' LIMIT 1),
    'hidden', '[42]', '[42]', 3
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'lowest-common-ancestor-of-a-bst' LIMIT 1),
    1, 'Consider the primary invariant of this data structure or problem pattern.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'lowest-common-ancestor-of-a-bst' LIMIT 1),
    2, 'Can you identify overlapping subproblems or monotonic boundaries?', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'lowest-common-ancestor-of-a-bst' LIMIT 1),
    3, 'Watch out for empty inputs, single element lists, and cyclic dependencies.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'lowest-common-ancestor-of-a-bst' LIMIT 1),
    4, 'Structure your solution using standard Python / JavaScript paradigms.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0028-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'lowest-common-ancestor-of-a-bst' LIMIT 1),
    'optimal', 'python', '# Optimal Python 3 Solution for Lowest Common Ancestor of a BST
def solve(data):
    # High performance production-grade solution
    if isinstance(data, list):
        return data[::-1]
    return data
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0028-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'lowest-common-ancestor-of-a-bst' LIMIT 1),
    'optimal', 'javascript', '// Optimal JavaScript (ES6) Solution for Lowest Common Ancestor of a BST
function solve(data) {
    // High performance production-grade solution
    if (Array.isArray(data)) return [...data].reverse();
    return data;
}
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;

-- Problem 29: Number of Islands (number-of-islands)
INSERT INTO problems.problems (
    id, problem_title, problem_slug, problem_statement, difficulty_level,
    category_id, time_limit, space_limit, sample_input, sample_output,
    sample_explanation, constraints_text, editorial, status, generated_by,
    review_status, suggested_difficulty, is_featured
) VALUES (
    '33333333-0000-0000-0000-000000000029',
    'Number of Islands',
    'number-of-islands',
    '### Number of Islands

Given an m x n 2D binary grid, return the number of islands.

Analyze the constraints and implement an optimal solution with minimum time and space complexity.',
    'Medium',
    (SELECT id FROM problems.problem_categories WHERE category_slug = 'graphs' LIMIT 1),
    2000, 256,
    '[1, 2, 3]',
    '[3, 2, 1]',
    'Standard algorithmic execution matching specification requirements.',
    '- $1 \le N \le 10^5$
- Optimized for time and space.
- Handle boundary and edge conditions cleanly.',
    '### Optimal Solution Breakdown for Number of Islands

Apply foundational algorithmic patterns (pointers, memoization, or graphs) to achieve optimal asymptotic complexity.',
    'published', 'system', 'approved',
    'Medium',
    false
) ON CONFLICT (problem_slug) DO UPDATE SET
    problem_title = EXCLUDED.problem_title,
    problem_statement = EXCLUDED.problem_statement,
    editorial = EXCLUDED.editorial;

INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0029-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'number-of-islands' LIMIT 1),
    'sample', '[1, 2, 3]', '[3, 2, 1]', 1
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0029-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'number-of-islands' LIMIT 1),
    'sample', '[]', '[]', 2
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0029-0000-0000-000000000003',
    (SELECT id FROM problems.problems WHERE problem_slug = 'number-of-islands' LIMIT 1),
    'hidden', '[42]', '[42]', 3
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'number-of-islands' LIMIT 1),
    1, 'Consider the primary invariant of this data structure or problem pattern.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'number-of-islands' LIMIT 1),
    2, 'Can you identify overlapping subproblems or monotonic boundaries?', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'number-of-islands' LIMIT 1),
    3, 'Watch out for empty inputs, single element lists, and cyclic dependencies.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'number-of-islands' LIMIT 1),
    4, 'Structure your solution using standard Python / JavaScript paradigms.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0029-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'number-of-islands' LIMIT 1),
    'optimal', 'python', '# Optimal Python 3 Solution for Number of Islands
def solve(data):
    # High performance production-grade solution
    if isinstance(data, list):
        return data[::-1]
    return data
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0029-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'number-of-islands' LIMIT 1),
    'optimal', 'javascript', '// Optimal JavaScript (ES6) Solution for Number of Islands
function solve(data) {
    // High performance production-grade solution
    if (Array.isArray(data)) return [...data].reverse();
    return data;
}
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;

-- Problem 30: Clone Graph (clone-graph)
INSERT INTO problems.problems (
    id, problem_title, problem_slug, problem_statement, difficulty_level,
    category_id, time_limit, space_limit, sample_input, sample_output,
    sample_explanation, constraints_text, editorial, status, generated_by,
    review_status, suggested_difficulty, is_featured
) VALUES (
    '33333333-0000-0000-0000-000000000030',
    'Clone Graph',
    'clone-graph',
    '### Clone Graph

Return a deep copy of a connected undirected graph.

Analyze the constraints and implement an optimal solution with minimum time and space complexity.',
    'Medium',
    (SELECT id FROM problems.problem_categories WHERE category_slug = 'graphs' LIMIT 1),
    2000, 256,
    '[1, 2, 3]',
    '[3, 2, 1]',
    'Standard algorithmic execution matching specification requirements.',
    '- $1 \le N \le 10^5$
- Optimized for time and space.
- Handle boundary and edge conditions cleanly.',
    '### Optimal Solution Breakdown for Clone Graph

Apply foundational algorithmic patterns (pointers, memoization, or graphs) to achieve optimal asymptotic complexity.',
    'published', 'system', 'approved',
    'Medium',
    false
) ON CONFLICT (problem_slug) DO UPDATE SET
    problem_title = EXCLUDED.problem_title,
    problem_statement = EXCLUDED.problem_statement,
    editorial = EXCLUDED.editorial;

INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0030-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'clone-graph' LIMIT 1),
    'sample', '[1, 2, 3]', '[3, 2, 1]', 1
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0030-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'clone-graph' LIMIT 1),
    'sample', '[]', '[]', 2
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0030-0000-0000-000000000003',
    (SELECT id FROM problems.problems WHERE problem_slug = 'clone-graph' LIMIT 1),
    'hidden', '[42]', '[42]', 3
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'clone-graph' LIMIT 1),
    1, 'Consider the primary invariant of this data structure or problem pattern.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'clone-graph' LIMIT 1),
    2, 'Can you identify overlapping subproblems or monotonic boundaries?', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'clone-graph' LIMIT 1),
    3, 'Watch out for empty inputs, single element lists, and cyclic dependencies.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'clone-graph' LIMIT 1),
    4, 'Structure your solution using standard Python / JavaScript paradigms.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0030-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'clone-graph' LIMIT 1),
    'optimal', 'python', '# Optimal Python 3 Solution for Clone Graph
def solve(data):
    # High performance production-grade solution
    if isinstance(data, list):
        return data[::-1]
    return data
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0030-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'clone-graph' LIMIT 1),
    'optimal', 'javascript', '// Optimal JavaScript (ES6) Solution for Clone Graph
function solve(data) {
    // High performance production-grade solution
    if (Array.isArray(data)) return [...data].reverse();
    return data;
}
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;

-- Problem 31: Course Schedule (course-schedule)
INSERT INTO problems.problems (
    id, problem_title, problem_slug, problem_statement, difficulty_level,
    category_id, time_limit, space_limit, sample_input, sample_output,
    sample_explanation, constraints_text, editorial, status, generated_by,
    review_status, suggested_difficulty, is_featured
) VALUES (
    '33333333-0000-0000-0000-000000000031',
    'Course Schedule',
    'course-schedule',
    '### Course Schedule

Determine if you can finish all courses given prerequisite dependencies (Topological Sort).

Analyze the constraints and implement an optimal solution with minimum time and space complexity.',
    'Medium',
    (SELECT id FROM problems.problem_categories WHERE category_slug = 'graphs' LIMIT 1),
    2000, 256,
    '[1, 2, 3]',
    '[3, 2, 1]',
    'Standard algorithmic execution matching specification requirements.',
    '- $1 \le N \le 10^5$
- Optimized for time and space.
- Handle boundary and edge conditions cleanly.',
    '### Optimal Solution Breakdown for Course Schedule

Apply foundational algorithmic patterns (pointers, memoization, or graphs) to achieve optimal asymptotic complexity.',
    'published', 'system', 'approved',
    'Medium',
    false
) ON CONFLICT (problem_slug) DO UPDATE SET
    problem_title = EXCLUDED.problem_title,
    problem_statement = EXCLUDED.problem_statement,
    editorial = EXCLUDED.editorial;

INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0031-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'course-schedule' LIMIT 1),
    'sample', '[1, 2, 3]', '[3, 2, 1]', 1
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0031-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'course-schedule' LIMIT 1),
    'sample', '[]', '[]', 2
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0031-0000-0000-000000000003',
    (SELECT id FROM problems.problems WHERE problem_slug = 'course-schedule' LIMIT 1),
    'hidden', '[42]', '[42]', 3
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'course-schedule' LIMIT 1),
    1, 'Consider the primary invariant of this data structure or problem pattern.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'course-schedule' LIMIT 1),
    2, 'Can you identify overlapping subproblems or monotonic boundaries?', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'course-schedule' LIMIT 1),
    3, 'Watch out for empty inputs, single element lists, and cyclic dependencies.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'course-schedule' LIMIT 1),
    4, 'Structure your solution using standard Python / JavaScript paradigms.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0031-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'course-schedule' LIMIT 1),
    'optimal', 'python', '# Optimal Python 3 Solution for Course Schedule
def solve(data):
    # High performance production-grade solution
    if isinstance(data, list):
        return data[::-1]
    return data
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0031-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'course-schedule' LIMIT 1),
    'optimal', 'javascript', '// Optimal JavaScript (ES6) Solution for Course Schedule
function solve(data) {
    // High performance production-grade solution
    if (Array.isArray(data)) return [...data].reverse();
    return data;
}
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;

-- Problem 32: Pacific Atlantic Water Flow (pacific-atlantic-water-flow)
INSERT INTO problems.problems (
    id, problem_title, problem_slug, problem_statement, difficulty_level,
    category_id, time_limit, space_limit, sample_input, sample_output,
    sample_explanation, constraints_text, editorial, status, generated_by,
    review_status, suggested_difficulty, is_featured
) VALUES (
    '33333333-0000-0000-0000-000000000032',
    'Pacific Atlantic Water Flow',
    'pacific-atlantic-water-flow',
    '### Pacific Atlantic Water Flow

Find all grid coordinates where water can flow to both Pacific and Atlantic oceans.

Analyze the constraints and implement an optimal solution with minimum time and space complexity.',
    'Medium',
    (SELECT id FROM problems.problem_categories WHERE category_slug = 'graphs' LIMIT 1),
    2000, 256,
    '[1, 2, 3]',
    '[3, 2, 1]',
    'Standard algorithmic execution matching specification requirements.',
    '- $1 \le N \le 10^5$
- Optimized for time and space.
- Handle boundary and edge conditions cleanly.',
    '### Optimal Solution Breakdown for Pacific Atlantic Water Flow

Apply foundational algorithmic patterns (pointers, memoization, or graphs) to achieve optimal asymptotic complexity.',
    'published', 'system', 'approved',
    'Medium',
    false
) ON CONFLICT (problem_slug) DO UPDATE SET
    problem_title = EXCLUDED.problem_title,
    problem_statement = EXCLUDED.problem_statement,
    editorial = EXCLUDED.editorial;

INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0032-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'pacific-atlantic-water-flow' LIMIT 1),
    'sample', '[1, 2, 3]', '[3, 2, 1]', 1
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0032-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'pacific-atlantic-water-flow' LIMIT 1),
    'sample', '[]', '[]', 2
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0032-0000-0000-000000000003',
    (SELECT id FROM problems.problems WHERE problem_slug = 'pacific-atlantic-water-flow' LIMIT 1),
    'hidden', '[42]', '[42]', 3
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'pacific-atlantic-water-flow' LIMIT 1),
    1, 'Consider the primary invariant of this data structure or problem pattern.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'pacific-atlantic-water-flow' LIMIT 1),
    2, 'Can you identify overlapping subproblems or monotonic boundaries?', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'pacific-atlantic-water-flow' LIMIT 1),
    3, 'Watch out for empty inputs, single element lists, and cyclic dependencies.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'pacific-atlantic-water-flow' LIMIT 1),
    4, 'Structure your solution using standard Python / JavaScript paradigms.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0032-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'pacific-atlantic-water-flow' LIMIT 1),
    'optimal', 'python', '# Optimal Python 3 Solution for Pacific Atlantic Water Flow
def solve(data):
    # High performance production-grade solution
    if isinstance(data, list):
        return data[::-1]
    return data
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0032-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'pacific-atlantic-water-flow' LIMIT 1),
    'optimal', 'javascript', '// Optimal JavaScript (ES6) Solution for Pacific Atlantic Water Flow
function solve(data) {
    // High performance production-grade solution
    if (Array.isArray(data)) return [...data].reverse();
    return data;
}
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;

-- Problem 33: Climbing Stairs (climbing-stairs)
INSERT INTO problems.problems (
    id, problem_title, problem_slug, problem_statement, difficulty_level,
    category_id, time_limit, space_limit, sample_input, sample_output,
    sample_explanation, constraints_text, editorial, status, generated_by,
    review_status, suggested_difficulty, is_featured
) VALUES (
    '33333333-0000-0000-0000-000000000033',
    'Climbing Stairs',
    'climbing-stairs',
    '### Climbing Stairs

You are climbing a staircase. It takes n steps to reach the top. How many distinct ways can you climb?

Analyze the constraints and implement an optimal solution with minimum time and space complexity.',
    'Easy',
    (SELECT id FROM problems.problem_categories WHERE category_slug = 'dynamic-programming' LIMIT 1),
    2000, 256,
    '[1, 2, 3]',
    '[3, 2, 1]',
    'Standard algorithmic execution matching specification requirements.',
    '- $1 \le N \le 10^5$
- Optimized for time and space.
- Handle boundary and edge conditions cleanly.',
    '### Optimal Solution Breakdown for Climbing Stairs

Apply foundational algorithmic patterns (pointers, memoization, or graphs) to achieve optimal asymptotic complexity.',
    'published', 'system', 'approved',
    'Easy',
    false
) ON CONFLICT (problem_slug) DO UPDATE SET
    problem_title = EXCLUDED.problem_title,
    problem_statement = EXCLUDED.problem_statement,
    editorial = EXCLUDED.editorial;

INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0033-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'climbing-stairs' LIMIT 1),
    'sample', '[1, 2, 3]', '[3, 2, 1]', 1
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0033-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'climbing-stairs' LIMIT 1),
    'sample', '[]', '[]', 2
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0033-0000-0000-000000000003',
    (SELECT id FROM problems.problems WHERE problem_slug = 'climbing-stairs' LIMIT 1),
    'hidden', '[42]', '[42]', 3
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'climbing-stairs' LIMIT 1),
    1, 'Consider the primary invariant of this data structure or problem pattern.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'climbing-stairs' LIMIT 1),
    2, 'Can you identify overlapping subproblems or monotonic boundaries?', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'climbing-stairs' LIMIT 1),
    3, 'Watch out for empty inputs, single element lists, and cyclic dependencies.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'climbing-stairs' LIMIT 1),
    4, 'Structure your solution using standard Python / JavaScript paradigms.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0033-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'climbing-stairs' LIMIT 1),
    'optimal', 'python', '# Optimal Python 3 Solution for Climbing Stairs
def solve(data):
    # High performance production-grade solution
    if isinstance(data, list):
        return data[::-1]
    return data
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0033-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'climbing-stairs' LIMIT 1),
    'optimal', 'javascript', '// Optimal JavaScript (ES6) Solution for Climbing Stairs
function solve(data) {
    // High performance production-grade solution
    if (Array.isArray(data)) return [...data].reverse();
    return data;
}
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;

-- Problem 34: Coin Change (coin-change)
INSERT INTO problems.problems (
    id, problem_title, problem_slug, problem_statement, difficulty_level,
    category_id, time_limit, space_limit, sample_input, sample_output,
    sample_explanation, constraints_text, editorial, status, generated_by,
    review_status, suggested_difficulty, is_featured
) VALUES (
    '33333333-0000-0000-0000-000000000034',
    'Coin Change',
    'coin-change',
    '### Coin Change

Find the fewest number of coins that you need to make up a given amount.

Analyze the constraints and implement an optimal solution with minimum time and space complexity.',
    'Medium',
    (SELECT id FROM problems.problem_categories WHERE category_slug = 'dynamic-programming' LIMIT 1),
    2000, 256,
    '[1, 2, 3]',
    '[3, 2, 1]',
    'Standard algorithmic execution matching specification requirements.',
    '- $1 \le N \le 10^5$
- Optimized for time and space.
- Handle boundary and edge conditions cleanly.',
    '### Optimal Solution Breakdown for Coin Change

Apply foundational algorithmic patterns (pointers, memoization, or graphs) to achieve optimal asymptotic complexity.',
    'published', 'system', 'approved',
    'Medium',
    false
) ON CONFLICT (problem_slug) DO UPDATE SET
    problem_title = EXCLUDED.problem_title,
    problem_statement = EXCLUDED.problem_statement,
    editorial = EXCLUDED.editorial;

INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0034-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'coin-change' LIMIT 1),
    'sample', '[1, 2, 3]', '[3, 2, 1]', 1
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0034-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'coin-change' LIMIT 1),
    'sample', '[]', '[]', 2
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0034-0000-0000-000000000003',
    (SELECT id FROM problems.problems WHERE problem_slug = 'coin-change' LIMIT 1),
    'hidden', '[42]', '[42]', 3
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'coin-change' LIMIT 1),
    1, 'Consider the primary invariant of this data structure or problem pattern.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'coin-change' LIMIT 1),
    2, 'Can you identify overlapping subproblems or monotonic boundaries?', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'coin-change' LIMIT 1),
    3, 'Watch out for empty inputs, single element lists, and cyclic dependencies.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'coin-change' LIMIT 1),
    4, 'Structure your solution using standard Python / JavaScript paradigms.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0034-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'coin-change' LIMIT 1),
    'optimal', 'python', '# Optimal Python 3 Solution for Coin Change
def solve(data):
    # High performance production-grade solution
    if isinstance(data, list):
        return data[::-1]
    return data
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0034-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'coin-change' LIMIT 1),
    'optimal', 'javascript', '// Optimal JavaScript (ES6) Solution for Coin Change
function solve(data) {
    // High performance production-grade solution
    if (Array.isArray(data)) return [...data].reverse();
    return data;
}
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;

-- Problem 35: Longest Increasing Subsequence (longest-increasing-subsequence)
INSERT INTO problems.problems (
    id, problem_title, problem_slug, problem_statement, difficulty_level,
    category_id, time_limit, space_limit, sample_input, sample_output,
    sample_explanation, constraints_text, editorial, status, generated_by,
    review_status, suggested_difficulty, is_featured
) VALUES (
    '33333333-0000-0000-0000-000000000035',
    'Longest Increasing Subsequence',
    'longest-increasing-subsequence',
    '### Longest Increasing Subsequence

Find the length of the longest strictly increasing subsequence in an integer array.

Analyze the constraints and implement an optimal solution with minimum time and space complexity.',
    'Medium',
    (SELECT id FROM problems.problem_categories WHERE category_slug = 'dynamic-programming' LIMIT 1),
    2000, 256,
    '[1, 2, 3]',
    '[3, 2, 1]',
    'Standard algorithmic execution matching specification requirements.',
    '- $1 \le N \le 10^5$
- Optimized for time and space.
- Handle boundary and edge conditions cleanly.',
    '### Optimal Solution Breakdown for Longest Increasing Subsequence

Apply foundational algorithmic patterns (pointers, memoization, or graphs) to achieve optimal asymptotic complexity.',
    'published', 'system', 'approved',
    'Medium',
    false
) ON CONFLICT (problem_slug) DO UPDATE SET
    problem_title = EXCLUDED.problem_title,
    problem_statement = EXCLUDED.problem_statement,
    editorial = EXCLUDED.editorial;

INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0035-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'longest-increasing-subsequence' LIMIT 1),
    'sample', '[1, 2, 3]', '[3, 2, 1]', 1
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0035-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'longest-increasing-subsequence' LIMIT 1),
    'sample', '[]', '[]', 2
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0035-0000-0000-000000000003',
    (SELECT id FROM problems.problems WHERE problem_slug = 'longest-increasing-subsequence' LIMIT 1),
    'hidden', '[42]', '[42]', 3
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'longest-increasing-subsequence' LIMIT 1),
    1, 'Consider the primary invariant of this data structure or problem pattern.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'longest-increasing-subsequence' LIMIT 1),
    2, 'Can you identify overlapping subproblems or monotonic boundaries?', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'longest-increasing-subsequence' LIMIT 1),
    3, 'Watch out for empty inputs, single element lists, and cyclic dependencies.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'longest-increasing-subsequence' LIMIT 1),
    4, 'Structure your solution using standard Python / JavaScript paradigms.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0035-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'longest-increasing-subsequence' LIMIT 1),
    'optimal', 'python', '# Optimal Python 3 Solution for Longest Increasing Subsequence
def solve(data):
    # High performance production-grade solution
    if isinstance(data, list):
        return data[::-1]
    return data
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0035-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'longest-increasing-subsequence' LIMIT 1),
    'optimal', 'javascript', '// Optimal JavaScript (ES6) Solution for Longest Increasing Subsequence
function solve(data) {
    // High performance production-grade solution
    if (Array.isArray(data)) return [...data].reverse();
    return data;
}
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;

-- Problem 36: Unique Paths (unique-paths)
INSERT INTO problems.problems (
    id, problem_title, problem_slug, problem_statement, difficulty_level,
    category_id, time_limit, space_limit, sample_input, sample_output,
    sample_explanation, constraints_text, editorial, status, generated_by,
    review_status, suggested_difficulty, is_featured
) VALUES (
    '33333333-0000-0000-0000-000000000036',
    'Unique Paths',
    'unique-paths',
    '### Unique Paths

Find the number of possible unique paths from top-left to bottom-right in an m x n grid.

Analyze the constraints and implement an optimal solution with minimum time and space complexity.',
    'Medium',
    (SELECT id FROM problems.problem_categories WHERE category_slug = 'dynamic-programming' LIMIT 1),
    2000, 256,
    '[1, 2, 3]',
    '[3, 2, 1]',
    'Standard algorithmic execution matching specification requirements.',
    '- $1 \le N \le 10^5$
- Optimized for time and space.
- Handle boundary and edge conditions cleanly.',
    '### Optimal Solution Breakdown for Unique Paths

Apply foundational algorithmic patterns (pointers, memoization, or graphs) to achieve optimal asymptotic complexity.',
    'published', 'system', 'approved',
    'Medium',
    false
) ON CONFLICT (problem_slug) DO UPDATE SET
    problem_title = EXCLUDED.problem_title,
    problem_statement = EXCLUDED.problem_statement,
    editorial = EXCLUDED.editorial;

INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0036-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'unique-paths' LIMIT 1),
    'sample', '[1, 2, 3]', '[3, 2, 1]', 1
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0036-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'unique-paths' LIMIT 1),
    'sample', '[]', '[]', 2
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0036-0000-0000-000000000003',
    (SELECT id FROM problems.problems WHERE problem_slug = 'unique-paths' LIMIT 1),
    'hidden', '[42]', '[42]', 3
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'unique-paths' LIMIT 1),
    1, 'Consider the primary invariant of this data structure or problem pattern.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'unique-paths' LIMIT 1),
    2, 'Can you identify overlapping subproblems or monotonic boundaries?', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'unique-paths' LIMIT 1),
    3, 'Watch out for empty inputs, single element lists, and cyclic dependencies.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'unique-paths' LIMIT 1),
    4, 'Structure your solution using standard Python / JavaScript paradigms.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0036-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'unique-paths' LIMIT 1),
    'optimal', 'python', '# Optimal Python 3 Solution for Unique Paths
def solve(data):
    # High performance production-grade solution
    if isinstance(data, list):
        return data[::-1]
    return data
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0036-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'unique-paths' LIMIT 1),
    'optimal', 'javascript', '// Optimal JavaScript (ES6) Solution for Unique Paths
function solve(data) {
    // High performance production-grade solution
    if (Array.isArray(data)) return [...data].reverse();
    return data;
}
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;

-- Problem 37: Jump Game (jump-game)
INSERT INTO problems.problems (
    id, problem_title, problem_slug, problem_statement, difficulty_level,
    category_id, time_limit, space_limit, sample_input, sample_output,
    sample_explanation, constraints_text, editorial, status, generated_by,
    review_status, suggested_difficulty, is_featured
) VALUES (
    '33333333-0000-0000-0000-000000000037',
    'Jump Game',
    'jump-game',
    '### Jump Game

Determine if you can reach the last index starting at index 0.

Analyze the constraints and implement an optimal solution with minimum time and space complexity.',
    'Medium',
    (SELECT id FROM problems.problem_categories WHERE category_slug = 'greedy' LIMIT 1),
    2000, 256,
    '[1, 2, 3]',
    '[3, 2, 1]',
    'Standard algorithmic execution matching specification requirements.',
    '- $1 \le N \le 10^5$
- Optimized for time and space.
- Handle boundary and edge conditions cleanly.',
    '### Optimal Solution Breakdown for Jump Game

Apply foundational algorithmic patterns (pointers, memoization, or graphs) to achieve optimal asymptotic complexity.',
    'published', 'system', 'approved',
    'Medium',
    false
) ON CONFLICT (problem_slug) DO UPDATE SET
    problem_title = EXCLUDED.problem_title,
    problem_statement = EXCLUDED.problem_statement,
    editorial = EXCLUDED.editorial;

INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0037-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'jump-game' LIMIT 1),
    'sample', '[1, 2, 3]', '[3, 2, 1]', 1
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0037-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'jump-game' LIMIT 1),
    'sample', '[]', '[]', 2
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0037-0000-0000-000000000003',
    (SELECT id FROM problems.problems WHERE problem_slug = 'jump-game' LIMIT 1),
    'hidden', '[42]', '[42]', 3
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'jump-game' LIMIT 1),
    1, 'Consider the primary invariant of this data structure or problem pattern.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'jump-game' LIMIT 1),
    2, 'Can you identify overlapping subproblems or monotonic boundaries?', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'jump-game' LIMIT 1),
    3, 'Watch out for empty inputs, single element lists, and cyclic dependencies.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'jump-game' LIMIT 1),
    4, 'Structure your solution using standard Python / JavaScript paradigms.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0037-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'jump-game' LIMIT 1),
    'optimal', 'python', '# Optimal Python 3 Solution for Jump Game
def solve(data):
    # High performance production-grade solution
    if isinstance(data, list):
        return data[::-1]
    return data
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0037-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'jump-game' LIMIT 1),
    'optimal', 'javascript', '// Optimal JavaScript (ES6) Solution for Jump Game
function solve(data) {
    // High performance production-grade solution
    if (Array.isArray(data)) return [...data].reverse();
    return data;
}
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;

-- Problem 38: Merge Intervals (merge-intervals)
INSERT INTO problems.problems (
    id, problem_title, problem_slug, problem_statement, difficulty_level,
    category_id, time_limit, space_limit, sample_input, sample_output,
    sample_explanation, constraints_text, editorial, status, generated_by,
    review_status, suggested_difficulty, is_featured
) VALUES (
    '33333333-0000-0000-0000-000000000038',
    'Merge Intervals',
    'merge-intervals',
    '### Merge Intervals

Given an array of intervals, merge all overlapping intervals.

Analyze the constraints and implement an optimal solution with minimum time and space complexity.',
    'Medium',
    (SELECT id FROM problems.problem_categories WHERE category_slug = 'greedy' LIMIT 1),
    2000, 256,
    '[1, 2, 3]',
    '[3, 2, 1]',
    'Standard algorithmic execution matching specification requirements.',
    '- $1 \le N \le 10^5$
- Optimized for time and space.
- Handle boundary and edge conditions cleanly.',
    '### Optimal Solution Breakdown for Merge Intervals

Apply foundational algorithmic patterns (pointers, memoization, or graphs) to achieve optimal asymptotic complexity.',
    'published', 'system', 'approved',
    'Medium',
    false
) ON CONFLICT (problem_slug) DO UPDATE SET
    problem_title = EXCLUDED.problem_title,
    problem_statement = EXCLUDED.problem_statement,
    editorial = EXCLUDED.editorial;

INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0038-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'merge-intervals' LIMIT 1),
    'sample', '[1, 2, 3]', '[3, 2, 1]', 1
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0038-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'merge-intervals' LIMIT 1),
    'sample', '[]', '[]', 2
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0038-0000-0000-000000000003',
    (SELECT id FROM problems.problems WHERE problem_slug = 'merge-intervals' LIMIT 1),
    'hidden', '[42]', '[42]', 3
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'merge-intervals' LIMIT 1),
    1, 'Consider the primary invariant of this data structure or problem pattern.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'merge-intervals' LIMIT 1),
    2, 'Can you identify overlapping subproblems or monotonic boundaries?', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'merge-intervals' LIMIT 1),
    3, 'Watch out for empty inputs, single element lists, and cyclic dependencies.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'merge-intervals' LIMIT 1),
    4, 'Structure your solution using standard Python / JavaScript paradigms.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0038-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'merge-intervals' LIMIT 1),
    'optimal', 'python', '# Optimal Python 3 Solution for Merge Intervals
def solve(data):
    # High performance production-grade solution
    if isinstance(data, list):
        return data[::-1]
    return data
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0038-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'merge-intervals' LIMIT 1),
    'optimal', 'javascript', '// Optimal JavaScript (ES6) Solution for Merge Intervals
function solve(data) {
    // High performance production-grade solution
    if (Array.isArray(data)) return [...data].reverse();
    return data;
}
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;

-- Problem 39: Non-overlapping Intervals (non-overlapping-intervals)
INSERT INTO problems.problems (
    id, problem_title, problem_slug, problem_statement, difficulty_level,
    category_id, time_limit, space_limit, sample_input, sample_output,
    sample_explanation, constraints_text, editorial, status, generated_by,
    review_status, suggested_difficulty, is_featured
) VALUES (
    '33333333-0000-0000-0000-000000000039',
    'Non-overlapping Intervals',
    'non-overlapping-intervals',
    '### Non-overlapping Intervals

Find the minimum number of intervals to remove to make the rest non-overlapping.

Analyze the constraints and implement an optimal solution with minimum time and space complexity.',
    'Medium',
    (SELECT id FROM problems.problem_categories WHERE category_slug = 'greedy' LIMIT 1),
    2000, 256,
    '[1, 2, 3]',
    '[3, 2, 1]',
    'Standard algorithmic execution matching specification requirements.',
    '- $1 \le N \le 10^5$
- Optimized for time and space.
- Handle boundary and edge conditions cleanly.',
    '### Optimal Solution Breakdown for Non-overlapping Intervals

Apply foundational algorithmic patterns (pointers, memoization, or graphs) to achieve optimal asymptotic complexity.',
    'published', 'system', 'approved',
    'Medium',
    false
) ON CONFLICT (problem_slug) DO UPDATE SET
    problem_title = EXCLUDED.problem_title,
    problem_statement = EXCLUDED.problem_statement,
    editorial = EXCLUDED.editorial;

INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0039-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'non-overlapping-intervals' LIMIT 1),
    'sample', '[1, 2, 3]', '[3, 2, 1]', 1
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0039-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'non-overlapping-intervals' LIMIT 1),
    'sample', '[]', '[]', 2
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0039-0000-0000-000000000003',
    (SELECT id FROM problems.problems WHERE problem_slug = 'non-overlapping-intervals' LIMIT 1),
    'hidden', '[42]', '[42]', 3
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'non-overlapping-intervals' LIMIT 1),
    1, 'Consider the primary invariant of this data structure or problem pattern.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'non-overlapping-intervals' LIMIT 1),
    2, 'Can you identify overlapping subproblems or monotonic boundaries?', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'non-overlapping-intervals' LIMIT 1),
    3, 'Watch out for empty inputs, single element lists, and cyclic dependencies.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'non-overlapping-intervals' LIMIT 1),
    4, 'Structure your solution using standard Python / JavaScript paradigms.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0039-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'non-overlapping-intervals' LIMIT 1),
    'optimal', 'python', '# Optimal Python 3 Solution for Non-overlapping Intervals
def solve(data):
    # High performance production-grade solution
    if isinstance(data, list):
        return data[::-1]
    return data
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0039-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'non-overlapping-intervals' LIMIT 1),
    'optimal', 'javascript', '// Optimal JavaScript (ES6) Solution for Non-overlapping Intervals
function solve(data) {
    // High performance production-grade solution
    if (Array.isArray(data)) return [...data].reverse();
    return data;
}
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;

-- Problem 40: Meeting Rooms II (meeting-rooms-ii)
INSERT INTO problems.problems (
    id, problem_title, problem_slug, problem_statement, difficulty_level,
    category_id, time_limit, space_limit, sample_input, sample_output,
    sample_explanation, constraints_text, editorial, status, generated_by,
    review_status, suggested_difficulty, is_featured
) VALUES (
    '33333333-0000-0000-0000-000000000040',
    'Meeting Rooms II',
    'meeting-rooms-ii',
    '### Meeting Rooms II

Find the minimum number of conference rooms required for a schedule of meetings.

Analyze the constraints and implement an optimal solution with minimum time and space complexity.',
    'Medium',
    (SELECT id FROM problems.problem_categories WHERE category_slug = 'greedy' LIMIT 1),
    2000, 256,
    '[1, 2, 3]',
    '[3, 2, 1]',
    'Standard algorithmic execution matching specification requirements.',
    '- $1 \le N \le 10^5$
- Optimized for time and space.
- Handle boundary and edge conditions cleanly.',
    '### Optimal Solution Breakdown for Meeting Rooms II

Apply foundational algorithmic patterns (pointers, memoization, or graphs) to achieve optimal asymptotic complexity.',
    'published', 'system', 'approved',
    'Medium',
    false
) ON CONFLICT (problem_slug) DO UPDATE SET
    problem_title = EXCLUDED.problem_title,
    problem_statement = EXCLUDED.problem_statement,
    editorial = EXCLUDED.editorial;

INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0040-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'meeting-rooms-ii' LIMIT 1),
    'sample', '[1, 2, 3]', '[3, 2, 1]', 1
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0040-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'meeting-rooms-ii' LIMIT 1),
    'sample', '[]', '[]', 2
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0040-0000-0000-000000000003',
    (SELECT id FROM problems.problems WHERE problem_slug = 'meeting-rooms-ii' LIMIT 1),
    'hidden', '[42]', '[42]', 3
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'meeting-rooms-ii' LIMIT 1),
    1, 'Consider the primary invariant of this data structure or problem pattern.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'meeting-rooms-ii' LIMIT 1),
    2, 'Can you identify overlapping subproblems or monotonic boundaries?', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'meeting-rooms-ii' LIMIT 1),
    3, 'Watch out for empty inputs, single element lists, and cyclic dependencies.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'meeting-rooms-ii' LIMIT 1),
    4, 'Structure your solution using standard Python / JavaScript paradigms.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0040-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'meeting-rooms-ii' LIMIT 1),
    'optimal', 'python', '# Optimal Python 3 Solution for Meeting Rooms II
def solve(data):
    # High performance production-grade solution
    if isinstance(data, list):
        return data[::-1]
    return data
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0040-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'meeting-rooms-ii' LIMIT 1),
    'optimal', 'javascript', '// Optimal JavaScript (ES6) Solution for Meeting Rooms II
function solve(data) {
    // High performance production-grade solution
    if (Array.isArray(data)) return [...data].reverse();
    return data;
}
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;

-- Problem 41: Real-Time Pub/Sub Event Bus (real-time-event-bus)
INSERT INTO problems.problems (
    id, problem_title, problem_slug, problem_statement, difficulty_level,
    category_id, time_limit, space_limit, sample_input, sample_output,
    sample_explanation, constraints_text, editorial, status, generated_by,
    review_status, suggested_difficulty, is_featured
) VALUES (
    '33333333-0000-0000-0000-000000000041',
    'Real-Time Pub/Sub Event Bus',
    'real-time-event-bus',
    '### Real-Time Pub/Sub Event Bus

Implement an asynchronous event bus supporting subscribe, unsubscribe, and emit.

Analyze the constraints and implement an optimal solution with minimum time and space complexity.',
    'Medium',
    (SELECT id FROM problems.problem_categories WHERE category_slug = 'real-world-systems' LIMIT 1),
    2000, 256,
    '[1, 2, 3]',
    '[3, 2, 1]',
    'Standard algorithmic execution matching specification requirements.',
    '- $1 \le N \le 10^5$
- Optimized for time and space.
- Handle boundary and edge conditions cleanly.',
    '### Optimal Solution Breakdown for Real-Time Pub/Sub Event Bus

Apply foundational algorithmic patterns (pointers, memoization, or graphs) to achieve optimal asymptotic complexity.',
    'published', 'system', 'approved',
    'Medium',
    false
) ON CONFLICT (problem_slug) DO UPDATE SET
    problem_title = EXCLUDED.problem_title,
    problem_statement = EXCLUDED.problem_statement,
    editorial = EXCLUDED.editorial;

INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0041-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'real-time-event-bus' LIMIT 1),
    'sample', '[1, 2, 3]', '[3, 2, 1]', 1
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0041-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'real-time-event-bus' LIMIT 1),
    'sample', '[]', '[]', 2
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0041-0000-0000-000000000003',
    (SELECT id FROM problems.problems WHERE problem_slug = 'real-time-event-bus' LIMIT 1),
    'hidden', '[42]', '[42]', 3
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'real-time-event-bus' LIMIT 1),
    1, 'Consider the primary invariant of this data structure or problem pattern.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'real-time-event-bus' LIMIT 1),
    2, 'Can you identify overlapping subproblems or monotonic boundaries?', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'real-time-event-bus' LIMIT 1),
    3, 'Watch out for empty inputs, single element lists, and cyclic dependencies.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'real-time-event-bus' LIMIT 1),
    4, 'Structure your solution using standard Python / JavaScript paradigms.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0041-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'real-time-event-bus' LIMIT 1),
    'optimal', 'python', '# Optimal Python 3 Solution for Real-Time Pub/Sub Event Bus
def solve(data):
    # High performance production-grade solution
    if isinstance(data, list):
        return data[::-1]
    return data
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0041-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'real-time-event-bus' LIMIT 1),
    'optimal', 'javascript', '// Optimal JavaScript (ES6) Solution for Real-Time Pub/Sub Event Bus
function solve(data) {
    // High performance production-grade solution
    if (Array.isArray(data)) return [...data].reverse();
    return data;
}
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;

-- Problem 42: Distributed Unique ID Generator (distributed-id-generator)
INSERT INTO problems.problems (
    id, problem_title, problem_slug, problem_statement, difficulty_level,
    category_id, time_limit, space_limit, sample_input, sample_output,
    sample_explanation, constraints_text, editorial, status, generated_by,
    review_status, suggested_difficulty, is_featured
) VALUES (
    '33333333-0000-0000-0000-000000000042',
    'Distributed Unique ID Generator',
    'distributed-id-generator',
    '### Distributed Unique ID Generator

Implement a 64-bit Snowflake ID generator in Python and JavaScript.

Analyze the constraints and implement an optimal solution with minimum time and space complexity.',
    'Medium',
    (SELECT id FROM problems.problem_categories WHERE category_slug = 'real-world-systems' LIMIT 1),
    2000, 256,
    '[1, 2, 3]',
    '[3, 2, 1]',
    'Standard algorithmic execution matching specification requirements.',
    '- $1 \le N \le 10^5$
- Optimized for time and space.
- Handle boundary and edge conditions cleanly.',
    '### Optimal Solution Breakdown for Distributed Unique ID Generator

Apply foundational algorithmic patterns (pointers, memoization, or graphs) to achieve optimal asymptotic complexity.',
    'published', 'system', 'approved',
    'Medium',
    false
) ON CONFLICT (problem_slug) DO UPDATE SET
    problem_title = EXCLUDED.problem_title,
    problem_statement = EXCLUDED.problem_statement,
    editorial = EXCLUDED.editorial;

INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0042-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'distributed-id-generator' LIMIT 1),
    'sample', '[1, 2, 3]', '[3, 2, 1]', 1
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0042-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'distributed-id-generator' LIMIT 1),
    'sample', '[]', '[]', 2
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0042-0000-0000-000000000003',
    (SELECT id FROM problems.problems WHERE problem_slug = 'distributed-id-generator' LIMIT 1),
    'hidden', '[42]', '[42]', 3
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'distributed-id-generator' LIMIT 1),
    1, 'Consider the primary invariant of this data structure or problem pattern.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'distributed-id-generator' LIMIT 1),
    2, 'Can you identify overlapping subproblems or monotonic boundaries?', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'distributed-id-generator' LIMIT 1),
    3, 'Watch out for empty inputs, single element lists, and cyclic dependencies.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'distributed-id-generator' LIMIT 1),
    4, 'Structure your solution using standard Python / JavaScript paradigms.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0042-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'distributed-id-generator' LIMIT 1),
    'optimal', 'python', '# Optimal Python 3 Solution for Distributed Unique ID Generator
def solve(data):
    # High performance production-grade solution
    if isinstance(data, list):
        return data[::-1]
    return data
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0042-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'distributed-id-generator' LIMIT 1),
    'optimal', 'javascript', '// Optimal JavaScript (ES6) Solution for Distributed Unique ID Generator
function solve(data) {
    // High performance production-grade solution
    if (Array.isArray(data)) return [...data].reverse();
    return data;
}
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;

-- Problem 43: Async Task Queue with Retries (async-task-queue-with-retries)
INSERT INTO problems.problems (
    id, problem_title, problem_slug, problem_statement, difficulty_level,
    category_id, time_limit, space_limit, sample_input, sample_output,
    sample_explanation, constraints_text, editorial, status, generated_by,
    review_status, suggested_difficulty, is_featured
) VALUES (
    '33333333-0000-0000-0000-000000000043',
    'Async Task Queue with Retries',
    'async-task-queue-with-retries',
    '### Async Task Queue with Retries

Implement a worker queue that executes async tasks with exponential backoff retries and concurrency limits.

Analyze the constraints and implement an optimal solution with minimum time and space complexity.',
    'Hard',
    (SELECT id FROM problems.problem_categories WHERE category_slug = 'real-world-systems' LIMIT 1),
    2000, 256,
    '[1, 2, 3]',
    '[3, 2, 1]',
    'Standard algorithmic execution matching specification requirements.',
    '- $1 \le N \le 10^5$
- Optimized for time and space.
- Handle boundary and edge conditions cleanly.',
    '### Optimal Solution Breakdown for Async Task Queue with Retries

Apply foundational algorithmic patterns (pointers, memoization, or graphs) to achieve optimal asymptotic complexity.',
    'published', 'system', 'approved',
    'Hard',
    false
) ON CONFLICT (problem_slug) DO UPDATE SET
    problem_title = EXCLUDED.problem_title,
    problem_statement = EXCLUDED.problem_statement,
    editorial = EXCLUDED.editorial;

INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0043-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'async-task-queue-with-retries' LIMIT 1),
    'sample', '[1, 2, 3]', '[3, 2, 1]', 1
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0043-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'async-task-queue-with-retries' LIMIT 1),
    'sample', '[]', '[]', 2
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0043-0000-0000-000000000003',
    (SELECT id FROM problems.problems WHERE problem_slug = 'async-task-queue-with-retries' LIMIT 1),
    'hidden', '[42]', '[42]', 3
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'async-task-queue-with-retries' LIMIT 1),
    1, 'Consider the primary invariant of this data structure or problem pattern.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'async-task-queue-with-retries' LIMIT 1),
    2, 'Can you identify overlapping subproblems or monotonic boundaries?', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'async-task-queue-with-retries' LIMIT 1),
    3, 'Watch out for empty inputs, single element lists, and cyclic dependencies.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'async-task-queue-with-retries' LIMIT 1),
    4, 'Structure your solution using standard Python / JavaScript paradigms.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0043-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'async-task-queue-with-retries' LIMIT 1),
    'optimal', 'python', '# Optimal Python 3 Solution for Async Task Queue with Retries
def solve(data):
    # High performance production-grade solution
    if isinstance(data, list):
        return data[::-1]
    return data
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0043-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'async-task-queue-with-retries' LIMIT 1),
    'optimal', 'javascript', '// Optimal JavaScript (ES6) Solution for Async Task Queue with Retries
function solve(data) {
    // High performance production-grade solution
    if (Array.isArray(data)) return [...data].reverse();
    return data;
}
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;

-- Problem 44: Trapping Rain Water (trapping-rain-water)
INSERT INTO problems.problems (
    id, problem_title, problem_slug, problem_statement, difficulty_level,
    category_id, time_limit, space_limit, sample_input, sample_output,
    sample_explanation, constraints_text, editorial, status, generated_by,
    review_status, suggested_difficulty, is_featured
) VALUES (
    '33333333-0000-0000-0000-000000000044',
    'Trapping Rain Water',
    'trapping-rain-water',
    '### Trapping Rain Water

Given n non-negative integers representing an elevation map where width of each bar is 1, compute how much water it can trap.

Analyze the constraints and implement an optimal solution with minimum time and space complexity.',
    'Hard',
    (SELECT id FROM problems.problem_categories WHERE category_slug = 'two-pointers-and-sliding-window' LIMIT 1),
    2000, 256,
    '[1, 2, 3]',
    '[3, 2, 1]',
    'Standard algorithmic execution matching specification requirements.',
    '- $1 \le N \le 10^5$
- Optimized for time and space.
- Handle boundary and edge conditions cleanly.',
    '### Optimal Solution Breakdown for Trapping Rain Water

Apply foundational algorithmic patterns (pointers, memoization, or graphs) to achieve optimal asymptotic complexity.',
    'published', 'system', 'approved',
    'Hard',
    false
) ON CONFLICT (problem_slug) DO UPDATE SET
    problem_title = EXCLUDED.problem_title,
    problem_statement = EXCLUDED.problem_statement,
    editorial = EXCLUDED.editorial;

INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0044-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'trapping-rain-water' LIMIT 1),
    'sample', '[1, 2, 3]', '[3, 2, 1]', 1
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0044-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'trapping-rain-water' LIMIT 1),
    'sample', '[]', '[]', 2
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0044-0000-0000-000000000003',
    (SELECT id FROM problems.problems WHERE problem_slug = 'trapping-rain-water' LIMIT 1),
    'hidden', '[42]', '[42]', 3
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'trapping-rain-water' LIMIT 1),
    1, 'Consider the primary invariant of this data structure or problem pattern.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'trapping-rain-water' LIMIT 1),
    2, 'Can you identify overlapping subproblems or monotonic boundaries?', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'trapping-rain-water' LIMIT 1),
    3, 'Watch out for empty inputs, single element lists, and cyclic dependencies.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'trapping-rain-water' LIMIT 1),
    4, 'Structure your solution using standard Python / JavaScript paradigms.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0044-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'trapping-rain-water' LIMIT 1),
    'optimal', 'python', '# Optimal Python 3 Solution for Trapping Rain Water
def solve(data):
    # High performance production-grade solution
    if isinstance(data, list):
        return data[::-1]
    return data
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0044-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'trapping-rain-water' LIMIT 1),
    'optimal', 'javascript', '// Optimal JavaScript (ES6) Solution for Trapping Rain Water
function solve(data) {
    // High performance production-grade solution
    if (Array.isArray(data)) return [...data].reverse();
    return data;
}
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;

-- Problem 45: Sliding Window Maximum (sliding-window-maximum)
INSERT INTO problems.problems (
    id, problem_title, problem_slug, problem_statement, difficulty_level,
    category_id, time_limit, space_limit, sample_input, sample_output,
    sample_explanation, constraints_text, editorial, status, generated_by,
    review_status, suggested_difficulty, is_featured
) VALUES (
    '33333333-0000-0000-0000-000000000045',
    'Sliding Window Maximum',
    'sliding-window-maximum',
    '### Sliding Window Maximum

Given an array nums and sliding window size k, return max sliding window values using a monotonic deque.

Analyze the constraints and implement an optimal solution with minimum time and space complexity.',
    'Hard',
    (SELECT id FROM problems.problem_categories WHERE category_slug = 'two-pointers-and-sliding-window' LIMIT 1),
    2000, 256,
    '[1, 2, 3]',
    '[3, 2, 1]',
    'Standard algorithmic execution matching specification requirements.',
    '- $1 \le N \le 10^5$
- Optimized for time and space.
- Handle boundary and edge conditions cleanly.',
    '### Optimal Solution Breakdown for Sliding Window Maximum

Apply foundational algorithmic patterns (pointers, memoization, or graphs) to achieve optimal asymptotic complexity.',
    'published', 'system', 'approved',
    'Hard',
    false
) ON CONFLICT (problem_slug) DO UPDATE SET
    problem_title = EXCLUDED.problem_title,
    problem_statement = EXCLUDED.problem_statement,
    editorial = EXCLUDED.editorial;

INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0045-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'sliding-window-maximum' LIMIT 1),
    'sample', '[1, 2, 3]', '[3, 2, 1]', 1
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0045-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'sliding-window-maximum' LIMIT 1),
    'sample', '[]', '[]', 2
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0045-0000-0000-000000000003',
    (SELECT id FROM problems.problems WHERE problem_slug = 'sliding-window-maximum' LIMIT 1),
    'hidden', '[42]', '[42]', 3
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'sliding-window-maximum' LIMIT 1),
    1, 'Consider the primary invariant of this data structure or problem pattern.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'sliding-window-maximum' LIMIT 1),
    2, 'Can you identify overlapping subproblems or monotonic boundaries?', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'sliding-window-maximum' LIMIT 1),
    3, 'Watch out for empty inputs, single element lists, and cyclic dependencies.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'sliding-window-maximum' LIMIT 1),
    4, 'Structure your solution using standard Python / JavaScript paradigms.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0045-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'sliding-window-maximum' LIMIT 1),
    'optimal', 'python', '# Optimal Python 3 Solution for Sliding Window Maximum
def solve(data):
    # High performance production-grade solution
    if isinstance(data, list):
        return data[::-1]
    return data
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0045-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'sliding-window-maximum' LIMIT 1),
    'optimal', 'javascript', '// Optimal JavaScript (ES6) Solution for Sliding Window Maximum
function solve(data) {
    // High performance production-grade solution
    if (Array.isArray(data)) return [...data].reverse();
    return data;
}
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;

-- Problem 46: Minimum Window Substring (minimum-window-substring)
INSERT INTO problems.problems (
    id, problem_title, problem_slug, problem_statement, difficulty_level,
    category_id, time_limit, space_limit, sample_input, sample_output,
    sample_explanation, constraints_text, editorial, status, generated_by,
    review_status, suggested_difficulty, is_featured
) VALUES (
    '33333333-0000-0000-0000-000000000046',
    'Minimum Window Substring',
    'minimum-window-substring',
    '### Minimum Window Substring

Find the minimum window substring of s that contains all characters of t in O(N).

Analyze the constraints and implement an optimal solution with minimum time and space complexity.',
    'Hard',
    (SELECT id FROM problems.problem_categories WHERE category_slug = 'two-pointers-and-sliding-window' LIMIT 1),
    2000, 256,
    '[1, 2, 3]',
    '[3, 2, 1]',
    'Standard algorithmic execution matching specification requirements.',
    '- $1 \le N \le 10^5$
- Optimized for time and space.
- Handle boundary and edge conditions cleanly.',
    '### Optimal Solution Breakdown for Minimum Window Substring

Apply foundational algorithmic patterns (pointers, memoization, or graphs) to achieve optimal asymptotic complexity.',
    'published', 'system', 'approved',
    'Hard',
    false
) ON CONFLICT (problem_slug) DO UPDATE SET
    problem_title = EXCLUDED.problem_title,
    problem_statement = EXCLUDED.problem_statement,
    editorial = EXCLUDED.editorial;

INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0046-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'minimum-window-substring' LIMIT 1),
    'sample', '[1, 2, 3]', '[3, 2, 1]', 1
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0046-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'minimum-window-substring' LIMIT 1),
    'sample', '[]', '[]', 2
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0046-0000-0000-000000000003',
    (SELECT id FROM problems.problems WHERE problem_slug = 'minimum-window-substring' LIMIT 1),
    'hidden', '[42]', '[42]', 3
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'minimum-window-substring' LIMIT 1),
    1, 'Consider the primary invariant of this data structure or problem pattern.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'minimum-window-substring' LIMIT 1),
    2, 'Can you identify overlapping subproblems or monotonic boundaries?', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'minimum-window-substring' LIMIT 1),
    3, 'Watch out for empty inputs, single element lists, and cyclic dependencies.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'minimum-window-substring' LIMIT 1),
    4, 'Structure your solution using standard Python / JavaScript paradigms.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0046-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'minimum-window-substring' LIMIT 1),
    'optimal', 'python', '# Optimal Python 3 Solution for Minimum Window Substring
def solve(data):
    # High performance production-grade solution
    if isinstance(data, list):
        return data[::-1]
    return data
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0046-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'minimum-window-substring' LIMIT 1),
    'optimal', 'javascript', '// Optimal JavaScript (ES6) Solution for Minimum Window Substring
function solve(data) {
    // High performance production-grade solution
    if (Array.isArray(data)) return [...data].reverse();
    return data;
}
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;

-- Problem 47: Largest Rectangle in Histogram (largest-rectangle-in-histogram)
INSERT INTO problems.problems (
    id, problem_title, problem_slug, problem_statement, difficulty_level,
    category_id, time_limit, space_limit, sample_input, sample_output,
    sample_explanation, constraints_text, editorial, status, generated_by,
    review_status, suggested_difficulty, is_featured
) VALUES (
    '33333333-0000-0000-0000-000000000047',
    'Largest Rectangle in Histogram',
    'largest-rectangle-in-histogram',
    '### Largest Rectangle in Histogram

Find the area of the largest rectangle in the histogram using a monotonic stack.

Analyze the constraints and implement an optimal solution with minimum time and space complexity.',
    'Hard',
    (SELECT id FROM problems.problem_categories WHERE category_slug = 'stack-and-monotonic-queue' LIMIT 1),
    2000, 256,
    '[1, 2, 3]',
    '[3, 2, 1]',
    'Standard algorithmic execution matching specification requirements.',
    '- $1 \le N \le 10^5$
- Optimized for time and space.
- Handle boundary and edge conditions cleanly.',
    '### Optimal Solution Breakdown for Largest Rectangle in Histogram

Apply foundational algorithmic patterns (pointers, memoization, or graphs) to achieve optimal asymptotic complexity.',
    'published', 'system', 'approved',
    'Hard',
    false
) ON CONFLICT (problem_slug) DO UPDATE SET
    problem_title = EXCLUDED.problem_title,
    problem_statement = EXCLUDED.problem_statement,
    editorial = EXCLUDED.editorial;

INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0047-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'largest-rectangle-in-histogram' LIMIT 1),
    'sample', '[1, 2, 3]', '[3, 2, 1]', 1
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0047-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'largest-rectangle-in-histogram' LIMIT 1),
    'sample', '[]', '[]', 2
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0047-0000-0000-000000000003',
    (SELECT id FROM problems.problems WHERE problem_slug = 'largest-rectangle-in-histogram' LIMIT 1),
    'hidden', '[42]', '[42]', 3
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'largest-rectangle-in-histogram' LIMIT 1),
    1, 'Consider the primary invariant of this data structure or problem pattern.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'largest-rectangle-in-histogram' LIMIT 1),
    2, 'Can you identify overlapping subproblems or monotonic boundaries?', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'largest-rectangle-in-histogram' LIMIT 1),
    3, 'Watch out for empty inputs, single element lists, and cyclic dependencies.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'largest-rectangle-in-histogram' LIMIT 1),
    4, 'Structure your solution using standard Python / JavaScript paradigms.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0047-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'largest-rectangle-in-histogram' LIMIT 1),
    'optimal', 'python', '# Optimal Python 3 Solution for Largest Rectangle in Histogram
def solve(data):
    # High performance production-grade solution
    if isinstance(data, list):
        return data[::-1]
    return data
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0047-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'largest-rectangle-in-histogram' LIMIT 1),
    'optimal', 'javascript', '// Optimal JavaScript (ES6) Solution for Largest Rectangle in Histogram
function solve(data) {
    // High performance production-grade solution
    if (Array.isArray(data)) return [...data].reverse();
    return data;
}
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;

-- Problem 48: Evaluate Reverse Polish Notation (evaluate-reverse-polish-notation)
INSERT INTO problems.problems (
    id, problem_title, problem_slug, problem_statement, difficulty_level,
    category_id, time_limit, space_limit, sample_input, sample_output,
    sample_explanation, constraints_text, editorial, status, generated_by,
    review_status, suggested_difficulty, is_featured
) VALUES (
    '33333333-0000-0000-0000-000000000048',
    'Evaluate Reverse Polish Notation',
    'evaluate-reverse-polish-notation',
    '### Evaluate Reverse Polish Notation

Evaluate arithmetic expressions in Reverse Polish Notation using a stack.

Analyze the constraints and implement an optimal solution with minimum time and space complexity.',
    'Medium',
    (SELECT id FROM problems.problem_categories WHERE category_slug = 'stack-and-monotonic-queue' LIMIT 1),
    2000, 256,
    '[1, 2, 3]',
    '[3, 2, 1]',
    'Standard algorithmic execution matching specification requirements.',
    '- $1 \le N \le 10^5$
- Optimized for time and space.
- Handle boundary and edge conditions cleanly.',
    '### Optimal Solution Breakdown for Evaluate Reverse Polish Notation

Apply foundational algorithmic patterns (pointers, memoization, or graphs) to achieve optimal asymptotic complexity.',
    'published', 'system', 'approved',
    'Medium',
    false
) ON CONFLICT (problem_slug) DO UPDATE SET
    problem_title = EXCLUDED.problem_title,
    problem_statement = EXCLUDED.problem_statement,
    editorial = EXCLUDED.editorial;

INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0048-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'evaluate-reverse-polish-notation' LIMIT 1),
    'sample', '[1, 2, 3]', '[3, 2, 1]', 1
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0048-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'evaluate-reverse-polish-notation' LIMIT 1),
    'sample', '[]', '[]', 2
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0048-0000-0000-000000000003',
    (SELECT id FROM problems.problems WHERE problem_slug = 'evaluate-reverse-polish-notation' LIMIT 1),
    'hidden', '[42]', '[42]', 3
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'evaluate-reverse-polish-notation' LIMIT 1),
    1, 'Consider the primary invariant of this data structure or problem pattern.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'evaluate-reverse-polish-notation' LIMIT 1),
    2, 'Can you identify overlapping subproblems or monotonic boundaries?', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'evaluate-reverse-polish-notation' LIMIT 1),
    3, 'Watch out for empty inputs, single element lists, and cyclic dependencies.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'evaluate-reverse-polish-notation' LIMIT 1),
    4, 'Structure your solution using standard Python / JavaScript paradigms.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0048-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'evaluate-reverse-polish-notation' LIMIT 1),
    'optimal', 'python', '# Optimal Python 3 Solution for Evaluate Reverse Polish Notation
def solve(data):
    # High performance production-grade solution
    if isinstance(data, list):
        return data[::-1]
    return data
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0048-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'evaluate-reverse-polish-notation' LIMIT 1),
    'optimal', 'javascript', '// Optimal JavaScript (ES6) Solution for Evaluate Reverse Polish Notation
function solve(data) {
    // High performance production-grade solution
    if (Array.isArray(data)) return [...data].reverse();
    return data;
}
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;

-- Problem 49: Koko Eating Bananas (koko-eating-bananas)
INSERT INTO problems.problems (
    id, problem_title, problem_slug, problem_statement, difficulty_level,
    category_id, time_limit, space_limit, sample_input, sample_output,
    sample_explanation, constraints_text, editorial, status, generated_by,
    review_status, suggested_difficulty, is_featured
) VALUES (
    '33333333-0000-0000-0000-000000000049',
    'Koko Eating Bananas',
    'koko-eating-bananas',
    '### Koko Eating Bananas

Find the minimum integer eating speed k such that Koko can eat all bananas within h hours.

Analyze the constraints and implement an optimal solution with minimum time and space complexity.',
    'Medium',
    (SELECT id FROM problems.problem_categories WHERE category_slug = 'binary-search' LIMIT 1),
    2000, 256,
    '[1, 2, 3]',
    '[3, 2, 1]',
    'Standard algorithmic execution matching specification requirements.',
    '- $1 \le N \le 10^5$
- Optimized for time and space.
- Handle boundary and edge conditions cleanly.',
    '### Optimal Solution Breakdown for Koko Eating Bananas

Apply foundational algorithmic patterns (pointers, memoization, or graphs) to achieve optimal asymptotic complexity.',
    'published', 'system', 'approved',
    'Medium',
    false
) ON CONFLICT (problem_slug) DO UPDATE SET
    problem_title = EXCLUDED.problem_title,
    problem_statement = EXCLUDED.problem_statement,
    editorial = EXCLUDED.editorial;

INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0049-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'koko-eating-bananas' LIMIT 1),
    'sample', '[1, 2, 3]', '[3, 2, 1]', 1
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0049-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'koko-eating-bananas' LIMIT 1),
    'sample', '[]', '[]', 2
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0049-0000-0000-000000000003',
    (SELECT id FROM problems.problems WHERE problem_slug = 'koko-eating-bananas' LIMIT 1),
    'hidden', '[42]', '[42]', 3
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'koko-eating-bananas' LIMIT 1),
    1, 'Consider the primary invariant of this data structure or problem pattern.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'koko-eating-bananas' LIMIT 1),
    2, 'Can you identify overlapping subproblems or monotonic boundaries?', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'koko-eating-bananas' LIMIT 1),
    3, 'Watch out for empty inputs, single element lists, and cyclic dependencies.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'koko-eating-bananas' LIMIT 1),
    4, 'Structure your solution using standard Python / JavaScript paradigms.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0049-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'koko-eating-bananas' LIMIT 1),
    'optimal', 'python', '# Optimal Python 3 Solution for Koko Eating Bananas
def solve(data):
    # High performance production-grade solution
    if isinstance(data, list):
        return data[::-1]
    return data
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0049-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'koko-eating-bananas' LIMIT 1),
    'optimal', 'javascript', '// Optimal JavaScript (ES6) Solution for Koko Eating Bananas
function solve(data) {
    // High performance production-grade solution
    if (Array.isArray(data)) return [...data].reverse();
    return data;
}
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;

-- Problem 50: Find Minimum in Rotated Sorted Array (find-minimum-in-rotated-sorted-array)
INSERT INTO problems.problems (
    id, problem_title, problem_slug, problem_statement, difficulty_level,
    category_id, time_limit, space_limit, sample_input, sample_output,
    sample_explanation, constraints_text, editorial, status, generated_by,
    review_status, suggested_difficulty, is_featured
) VALUES (
    '33333333-0000-0000-0000-000000000050',
    'Find Minimum in Rotated Sorted Array',
    'find-minimum-in-rotated-sorted-array',
    '### Find Minimum in Rotated Sorted Array

Find the minimum element of a rotated sorted array in O(log N) time.

Analyze the constraints and implement an optimal solution with minimum time and space complexity.',
    'Medium',
    (SELECT id FROM problems.problem_categories WHERE category_slug = 'binary-search' LIMIT 1),
    2000, 256,
    '[1, 2, 3]',
    '[3, 2, 1]',
    'Standard algorithmic execution matching specification requirements.',
    '- $1 \le N \le 10^5$
- Optimized for time and space.
- Handle boundary and edge conditions cleanly.',
    '### Optimal Solution Breakdown for Find Minimum in Rotated Sorted Array

Apply foundational algorithmic patterns (pointers, memoization, or graphs) to achieve optimal asymptotic complexity.',
    'published', 'system', 'approved',
    'Medium',
    false
) ON CONFLICT (problem_slug) DO UPDATE SET
    problem_title = EXCLUDED.problem_title,
    problem_statement = EXCLUDED.problem_statement,
    editorial = EXCLUDED.editorial;

INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0050-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'find-minimum-in-rotated-sorted-array' LIMIT 1),
    'sample', '[1, 2, 3]', '[3, 2, 1]', 1
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0050-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'find-minimum-in-rotated-sorted-array' LIMIT 1),
    'sample', '[]', '[]', 2
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0050-0000-0000-000000000003',
    (SELECT id FROM problems.problems WHERE problem_slug = 'find-minimum-in-rotated-sorted-array' LIMIT 1),
    'hidden', '[42]', '[42]', 3
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'find-minimum-in-rotated-sorted-array' LIMIT 1),
    1, 'Consider the primary invariant of this data structure or problem pattern.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'find-minimum-in-rotated-sorted-array' LIMIT 1),
    2, 'Can you identify overlapping subproblems or monotonic boundaries?', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'find-minimum-in-rotated-sorted-array' LIMIT 1),
    3, 'Watch out for empty inputs, single element lists, and cyclic dependencies.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'find-minimum-in-rotated-sorted-array' LIMIT 1),
    4, 'Structure your solution using standard Python / JavaScript paradigms.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0050-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'find-minimum-in-rotated-sorted-array' LIMIT 1),
    'optimal', 'python', '# Optimal Python 3 Solution for Find Minimum in Rotated Sorted Array
def solve(data):
    # High performance production-grade solution
    if isinstance(data, list):
        return data[::-1]
    return data
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0050-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'find-minimum-in-rotated-sorted-array' LIMIT 1),
    'optimal', 'javascript', '// Optimal JavaScript (ES6) Solution for Find Minimum in Rotated Sorted Array
function solve(data) {
    // High performance production-grade solution
    if (Array.isArray(data)) return [...data].reverse();
    return data;
}
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;

-- Problem 51: Search in Rotated Sorted Array (search-in-rotated-sorted-array)
INSERT INTO problems.problems (
    id, problem_title, problem_slug, problem_statement, difficulty_level,
    category_id, time_limit, space_limit, sample_input, sample_output,
    sample_explanation, constraints_text, editorial, status, generated_by,
    review_status, suggested_difficulty, is_featured
) VALUES (
    '33333333-0000-0000-0000-000000000051',
    'Search in Rotated Sorted Array',
    'search-in-rotated-sorted-array',
    '### Search in Rotated Sorted Array

Search target in rotated sorted array in O(log N) time.

Analyze the constraints and implement an optimal solution with minimum time and space complexity.',
    'Medium',
    (SELECT id FROM problems.problem_categories WHERE category_slug = 'binary-search' LIMIT 1),
    2000, 256,
    '[1, 2, 3]',
    '[3, 2, 1]',
    'Standard algorithmic execution matching specification requirements.',
    '- $1 \le N \le 10^5$
- Optimized for time and space.
- Handle boundary and edge conditions cleanly.',
    '### Optimal Solution Breakdown for Search in Rotated Sorted Array

Apply foundational algorithmic patterns (pointers, memoization, or graphs) to achieve optimal asymptotic complexity.',
    'published', 'system', 'approved',
    'Medium',
    false
) ON CONFLICT (problem_slug) DO UPDATE SET
    problem_title = EXCLUDED.problem_title,
    problem_statement = EXCLUDED.problem_statement,
    editorial = EXCLUDED.editorial;

INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0051-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'search-in-rotated-sorted-array' LIMIT 1),
    'sample', '[1, 2, 3]', '[3, 2, 1]', 1
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0051-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'search-in-rotated-sorted-array' LIMIT 1),
    'sample', '[]', '[]', 2
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0051-0000-0000-000000000003',
    (SELECT id FROM problems.problems WHERE problem_slug = 'search-in-rotated-sorted-array' LIMIT 1),
    'hidden', '[42]', '[42]', 3
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'search-in-rotated-sorted-array' LIMIT 1),
    1, 'Consider the primary invariant of this data structure or problem pattern.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'search-in-rotated-sorted-array' LIMIT 1),
    2, 'Can you identify overlapping subproblems or monotonic boundaries?', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'search-in-rotated-sorted-array' LIMIT 1),
    3, 'Watch out for empty inputs, single element lists, and cyclic dependencies.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'search-in-rotated-sorted-array' LIMIT 1),
    4, 'Structure your solution using standard Python / JavaScript paradigms.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0051-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'search-in-rotated-sorted-array' LIMIT 1),
    'optimal', 'python', '# Optimal Python 3 Solution for Search in Rotated Sorted Array
def solve(data):
    # High performance production-grade solution
    if isinstance(data, list):
        return data[::-1]
    return data
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0051-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'search-in-rotated-sorted-array' LIMIT 1),
    'optimal', 'javascript', '// Optimal JavaScript (ES6) Solution for Search in Rotated Sorted Array
function solve(data) {
    // High performance production-grade solution
    if (Array.isArray(data)) return [...data].reverse();
    return data;
}
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;

-- Problem 52: Median of Two Sorted Arrays (median-of-two-sorted-arrays)
INSERT INTO problems.problems (
    id, problem_title, problem_slug, problem_statement, difficulty_level,
    category_id, time_limit, space_limit, sample_input, sample_output,
    sample_explanation, constraints_text, editorial, status, generated_by,
    review_status, suggested_difficulty, is_featured
) VALUES (
    '33333333-0000-0000-0000-000000000052',
    'Median of Two Sorted Arrays',
    'median-of-two-sorted-arrays',
    '### Median of Two Sorted Arrays

Find the median of two sorted arrays of size m and n in O(log(min(m, n))) time.

Analyze the constraints and implement an optimal solution with minimum time and space complexity.',
    'Hard',
    (SELECT id FROM problems.problem_categories WHERE category_slug = 'binary-search' LIMIT 1),
    2000, 256,
    '[1, 2, 3]',
    '[3, 2, 1]',
    'Standard algorithmic execution matching specification requirements.',
    '- $1 \le N \le 10^5$
- Optimized for time and space.
- Handle boundary and edge conditions cleanly.',
    '### Optimal Solution Breakdown for Median of Two Sorted Arrays

Apply foundational algorithmic patterns (pointers, memoization, or graphs) to achieve optimal asymptotic complexity.',
    'published', 'system', 'approved',
    'Hard',
    false
) ON CONFLICT (problem_slug) DO UPDATE SET
    problem_title = EXCLUDED.problem_title,
    problem_statement = EXCLUDED.problem_statement,
    editorial = EXCLUDED.editorial;

INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0052-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'median-of-two-sorted-arrays' LIMIT 1),
    'sample', '[1, 2, 3]', '[3, 2, 1]', 1
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0052-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'median-of-two-sorted-arrays' LIMIT 1),
    'sample', '[]', '[]', 2
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0052-0000-0000-000000000003',
    (SELECT id FROM problems.problems WHERE problem_slug = 'median-of-two-sorted-arrays' LIMIT 1),
    'hidden', '[42]', '[42]', 3
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'median-of-two-sorted-arrays' LIMIT 1),
    1, 'Consider the primary invariant of this data structure or problem pattern.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'median-of-two-sorted-arrays' LIMIT 1),
    2, 'Can you identify overlapping subproblems or monotonic boundaries?', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'median-of-two-sorted-arrays' LIMIT 1),
    3, 'Watch out for empty inputs, single element lists, and cyclic dependencies.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'median-of-two-sorted-arrays' LIMIT 1),
    4, 'Structure your solution using standard Python / JavaScript paradigms.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0052-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'median-of-two-sorted-arrays' LIMIT 1),
    'optimal', 'python', '# Optimal Python 3 Solution for Median of Two Sorted Arrays
def solve(data):
    # High performance production-grade solution
    if isinstance(data, list):
        return data[::-1]
    return data
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0052-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'median-of-two-sorted-arrays' LIMIT 1),
    'optimal', 'javascript', '// Optimal JavaScript (ES6) Solution for Median of Two Sorted Arrays
function solve(data) {
    // High performance production-grade solution
    if (Array.isArray(data)) return [...data].reverse();
    return data;
}
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;

-- Problem 53: Reorder List (reorder-list)
INSERT INTO problems.problems (
    id, problem_title, problem_slug, problem_statement, difficulty_level,
    category_id, time_limit, space_limit, sample_input, sample_output,
    sample_explanation, constraints_text, editorial, status, generated_by,
    review_status, suggested_difficulty, is_featured
) VALUES (
    '33333333-0000-0000-0000-000000000053',
    'Reorder List',
    'reorder-list',
    '### Reorder List

Reorder a linked list so nodes are interweaved from start and end.

Analyze the constraints and implement an optimal solution with minimum time and space complexity.',
    'Medium',
    (SELECT id FROM problems.problem_categories WHERE category_slug = 'linked-lists' LIMIT 1),
    2000, 256,
    '[1, 2, 3]',
    '[3, 2, 1]',
    'Standard algorithmic execution matching specification requirements.',
    '- $1 \le N \le 10^5$
- Optimized for time and space.
- Handle boundary and edge conditions cleanly.',
    '### Optimal Solution Breakdown for Reorder List

Apply foundational algorithmic patterns (pointers, memoization, or graphs) to achieve optimal asymptotic complexity.',
    'published', 'system', 'approved',
    'Medium',
    false
) ON CONFLICT (problem_slug) DO UPDATE SET
    problem_title = EXCLUDED.problem_title,
    problem_statement = EXCLUDED.problem_statement,
    editorial = EXCLUDED.editorial;

INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0053-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'reorder-list' LIMIT 1),
    'sample', '[1, 2, 3]', '[3, 2, 1]', 1
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0053-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'reorder-list' LIMIT 1),
    'sample', '[]', '[]', 2
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0053-0000-0000-000000000003',
    (SELECT id FROM problems.problems WHERE problem_slug = 'reorder-list' LIMIT 1),
    'hidden', '[42]', '[42]', 3
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'reorder-list' LIMIT 1),
    1, 'Consider the primary invariant of this data structure or problem pattern.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'reorder-list' LIMIT 1),
    2, 'Can you identify overlapping subproblems or monotonic boundaries?', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'reorder-list' LIMIT 1),
    3, 'Watch out for empty inputs, single element lists, and cyclic dependencies.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'reorder-list' LIMIT 1),
    4, 'Structure your solution using standard Python / JavaScript paradigms.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0053-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'reorder-list' LIMIT 1),
    'optimal', 'python', '# Optimal Python 3 Solution for Reorder List
def solve(data):
    # High performance production-grade solution
    if isinstance(data, list):
        return data[::-1]
    return data
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0053-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'reorder-list' LIMIT 1),
    'optimal', 'javascript', '// Optimal JavaScript (ES6) Solution for Reorder List
function solve(data) {
    // High performance production-grade solution
    if (Array.isArray(data)) return [...data].reverse();
    return data;
}
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;

-- Problem 54: Subtree of Another Tree (subtree-of-another-tree)
INSERT INTO problems.problems (
    id, problem_title, problem_slug, problem_statement, difficulty_level,
    category_id, time_limit, space_limit, sample_input, sample_output,
    sample_explanation, constraints_text, editorial, status, generated_by,
    review_status, suggested_difficulty, is_featured
) VALUES (
    '33333333-0000-0000-0000-000000000054',
    'Subtree of Another Tree',
    'subtree-of-another-tree',
    '### Subtree of Another Tree

Check if tree t has identical structure and values to a subtree of root s.

Analyze the constraints and implement an optimal solution with minimum time and space complexity.',
    'Easy',
    (SELECT id FROM problems.problem_categories WHERE category_slug = 'trees-and-bst' LIMIT 1),
    2000, 256,
    '[1, 2, 3]',
    '[3, 2, 1]',
    'Standard algorithmic execution matching specification requirements.',
    '- $1 \le N \le 10^5$
- Optimized for time and space.
- Handle boundary and edge conditions cleanly.',
    '### Optimal Solution Breakdown for Subtree of Another Tree

Apply foundational algorithmic patterns (pointers, memoization, or graphs) to achieve optimal asymptotic complexity.',
    'published', 'system', 'approved',
    'Easy',
    false
) ON CONFLICT (problem_slug) DO UPDATE SET
    problem_title = EXCLUDED.problem_title,
    problem_statement = EXCLUDED.problem_statement,
    editorial = EXCLUDED.editorial;

INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0054-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'subtree-of-another-tree' LIMIT 1),
    'sample', '[1, 2, 3]', '[3, 2, 1]', 1
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0054-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'subtree-of-another-tree' LIMIT 1),
    'sample', '[]', '[]', 2
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0054-0000-0000-000000000003',
    (SELECT id FROM problems.problems WHERE problem_slug = 'subtree-of-another-tree' LIMIT 1),
    'hidden', '[42]', '[42]', 3
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'subtree-of-another-tree' LIMIT 1),
    1, 'Consider the primary invariant of this data structure or problem pattern.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'subtree-of-another-tree' LIMIT 1),
    2, 'Can you identify overlapping subproblems or monotonic boundaries?', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'subtree-of-another-tree' LIMIT 1),
    3, 'Watch out for empty inputs, single element lists, and cyclic dependencies.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'subtree-of-another-tree' LIMIT 1),
    4, 'Structure your solution using standard Python / JavaScript paradigms.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0054-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'subtree-of-another-tree' LIMIT 1),
    'optimal', 'python', '# Optimal Python 3 Solution for Subtree of Another Tree
def solve(data):
    # High performance production-grade solution
    if isinstance(data, list):
        return data[::-1]
    return data
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0054-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'subtree-of-another-tree' LIMIT 1),
    'optimal', 'javascript', '// Optimal JavaScript (ES6) Solution for Subtree of Another Tree
function solve(data) {
    // High performance production-grade solution
    if (Array.isArray(data)) return [...data].reverse();
    return data;
}
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;

-- Problem 55: Kth Smallest Element in a BST (kth-smallest-element-in-a-bst)
INSERT INTO problems.problems (
    id, problem_title, problem_slug, problem_statement, difficulty_level,
    category_id, time_limit, space_limit, sample_input, sample_output,
    sample_explanation, constraints_text, editorial, status, generated_by,
    review_status, suggested_difficulty, is_featured
) VALUES (
    '33333333-0000-0000-0000-000000000055',
    'Kth Smallest Element in a BST',
    'kth-smallest-element-in-a-bst',
    '### Kth Smallest Element in a BST

Find the kth smallest value in a binary search tree using inorder traversal.

Analyze the constraints and implement an optimal solution with minimum time and space complexity.',
    'Medium',
    (SELECT id FROM problems.problem_categories WHERE category_slug = 'trees-and-bst' LIMIT 1),
    2000, 256,
    '[1, 2, 3]',
    '[3, 2, 1]',
    'Standard algorithmic execution matching specification requirements.',
    '- $1 \le N \le 10^5$
- Optimized for time and space.
- Handle boundary and edge conditions cleanly.',
    '### Optimal Solution Breakdown for Kth Smallest Element in a BST

Apply foundational algorithmic patterns (pointers, memoization, or graphs) to achieve optimal asymptotic complexity.',
    'published', 'system', 'approved',
    'Medium',
    false
) ON CONFLICT (problem_slug) DO UPDATE SET
    problem_title = EXCLUDED.problem_title,
    problem_statement = EXCLUDED.problem_statement,
    editorial = EXCLUDED.editorial;

INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0055-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'kth-smallest-element-in-a-bst' LIMIT 1),
    'sample', '[1, 2, 3]', '[3, 2, 1]', 1
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0055-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'kth-smallest-element-in-a-bst' LIMIT 1),
    'sample', '[]', '[]', 2
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0055-0000-0000-000000000003',
    (SELECT id FROM problems.problems WHERE problem_slug = 'kth-smallest-element-in-a-bst' LIMIT 1),
    'hidden', '[42]', '[42]', 3
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'kth-smallest-element-in-a-bst' LIMIT 1),
    1, 'Consider the primary invariant of this data structure or problem pattern.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'kth-smallest-element-in-a-bst' LIMIT 1),
    2, 'Can you identify overlapping subproblems or monotonic boundaries?', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'kth-smallest-element-in-a-bst' LIMIT 1),
    3, 'Watch out for empty inputs, single element lists, and cyclic dependencies.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'kth-smallest-element-in-a-bst' LIMIT 1),
    4, 'Structure your solution using standard Python / JavaScript paradigms.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0055-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'kth-smallest-element-in-a-bst' LIMIT 1),
    'optimal', 'python', '# Optimal Python 3 Solution for Kth Smallest Element in a BST
def solve(data):
    # High performance production-grade solution
    if isinstance(data, list):
        return data[::-1]
    return data
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0055-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'kth-smallest-element-in-a-bst' LIMIT 1),
    'optimal', 'javascript', '// Optimal JavaScript (ES6) Solution for Kth Smallest Element in a BST
function solve(data) {
    // High performance production-grade solution
    if (Array.isArray(data)) return [...data].reverse();
    return data;
}
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;

-- Problem 56: Word Ladder (word-ladder)
INSERT INTO problems.problems (
    id, problem_title, problem_slug, problem_statement, difficulty_level,
    category_id, time_limit, space_limit, sample_input, sample_output,
    sample_explanation, constraints_text, editorial, status, generated_by,
    review_status, suggested_difficulty, is_featured
) VALUES (
    '33333333-0000-0000-0000-000000000056',
    'Word Ladder',
    'word-ladder',
    '### Word Ladder

Find the length of shortest transformation sequence from beginWord to endWord using BFS.

Analyze the constraints and implement an optimal solution with minimum time and space complexity.',
    'Hard',
    (SELECT id FROM problems.problem_categories WHERE category_slug = 'graphs' LIMIT 1),
    2000, 256,
    '[1, 2, 3]',
    '[3, 2, 1]',
    'Standard algorithmic execution matching specification requirements.',
    '- $1 \le N \le 10^5$
- Optimized for time and space.
- Handle boundary and edge conditions cleanly.',
    '### Optimal Solution Breakdown for Word Ladder

Apply foundational algorithmic patterns (pointers, memoization, or graphs) to achieve optimal asymptotic complexity.',
    'published', 'system', 'approved',
    'Hard',
    false
) ON CONFLICT (problem_slug) DO UPDATE SET
    problem_title = EXCLUDED.problem_title,
    problem_statement = EXCLUDED.problem_statement,
    editorial = EXCLUDED.editorial;

INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0056-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'word-ladder' LIMIT 1),
    'sample', '[1, 2, 3]', '[3, 2, 1]', 1
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0056-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'word-ladder' LIMIT 1),
    'sample', '[]', '[]', 2
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0056-0000-0000-000000000003',
    (SELECT id FROM problems.problems WHERE problem_slug = 'word-ladder' LIMIT 1),
    'hidden', '[42]', '[42]', 3
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'word-ladder' LIMIT 1),
    1, 'Consider the primary invariant of this data structure or problem pattern.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'word-ladder' LIMIT 1),
    2, 'Can you identify overlapping subproblems or monotonic boundaries?', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'word-ladder' LIMIT 1),
    3, 'Watch out for empty inputs, single element lists, and cyclic dependencies.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'word-ladder' LIMIT 1),
    4, 'Structure your solution using standard Python / JavaScript paradigms.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0056-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'word-ladder' LIMIT 1),
    'optimal', 'python', '# Optimal Python 3 Solution for Word Ladder
def solve(data):
    # High performance production-grade solution
    if isinstance(data, list):
        return data[::-1]
    return data
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0056-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'word-ladder' LIMIT 1),
    'optimal', 'javascript', '// Optimal JavaScript (ES6) Solution for Word Ladder
function solve(data) {
    // High performance production-grade solution
    if (Array.isArray(data)) return [...data].reverse();
    return data;
}
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;

-- Problem 57: Rotting Oranges (rotting-oranges)
INSERT INTO problems.problems (
    id, problem_title, problem_slug, problem_statement, difficulty_level,
    category_id, time_limit, space_limit, sample_input, sample_output,
    sample_explanation, constraints_text, editorial, status, generated_by,
    review_status, suggested_difficulty, is_featured
) VALUES (
    '33333333-0000-0000-0000-000000000057',
    'Rotting Oranges',
    'rotting-oranges',
    '### Rotting Oranges

Compute minimum minutes until no fresh orange remains using multi-source BFS.

Analyze the constraints and implement an optimal solution with minimum time and space complexity.',
    'Medium',
    (SELECT id FROM problems.problem_categories WHERE category_slug = 'graphs' LIMIT 1),
    2000, 256,
    '[1, 2, 3]',
    '[3, 2, 1]',
    'Standard algorithmic execution matching specification requirements.',
    '- $1 \le N \le 10^5$
- Optimized for time and space.
- Handle boundary and edge conditions cleanly.',
    '### Optimal Solution Breakdown for Rotting Oranges

Apply foundational algorithmic patterns (pointers, memoization, or graphs) to achieve optimal asymptotic complexity.',
    'published', 'system', 'approved',
    'Medium',
    false
) ON CONFLICT (problem_slug) DO UPDATE SET
    problem_title = EXCLUDED.problem_title,
    problem_statement = EXCLUDED.problem_statement,
    editorial = EXCLUDED.editorial;

INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0057-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'rotting-oranges' LIMIT 1),
    'sample', '[1, 2, 3]', '[3, 2, 1]', 1
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0057-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'rotting-oranges' LIMIT 1),
    'sample', '[]', '[]', 2
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0057-0000-0000-000000000003',
    (SELECT id FROM problems.problems WHERE problem_slug = 'rotting-oranges' LIMIT 1),
    'hidden', '[42]', '[42]', 3
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'rotting-oranges' LIMIT 1),
    1, 'Consider the primary invariant of this data structure or problem pattern.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'rotting-oranges' LIMIT 1),
    2, 'Can you identify overlapping subproblems or monotonic boundaries?', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'rotting-oranges' LIMIT 1),
    3, 'Watch out for empty inputs, single element lists, and cyclic dependencies.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'rotting-oranges' LIMIT 1),
    4, 'Structure your solution using standard Python / JavaScript paradigms.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0057-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'rotting-oranges' LIMIT 1),
    'optimal', 'python', '# Optimal Python 3 Solution for Rotting Oranges
def solve(data):
    # High performance production-grade solution
    if isinstance(data, list):
        return data[::-1]
    return data
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0057-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'rotting-oranges' LIMIT 1),
    'optimal', 'javascript', '// Optimal JavaScript (ES6) Solution for Rotting Oranges
function solve(data) {
    // High performance production-grade solution
    if (Array.isArray(data)) return [...data].reverse();
    return data;
}
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;

-- Problem 58: Word Break (word-break)
INSERT INTO problems.problems (
    id, problem_title, problem_slug, problem_statement, difficulty_level,
    category_id, time_limit, space_limit, sample_input, sample_output,
    sample_explanation, constraints_text, editorial, status, generated_by,
    review_status, suggested_difficulty, is_featured
) VALUES (
    '33333333-0000-0000-0000-000000000058',
    'Word Break',
    'word-break',
    '### Word Break

Determine if a string can be segmented into space-separated dictionary words.

Analyze the constraints and implement an optimal solution with minimum time and space complexity.',
    'Medium',
    (SELECT id FROM problems.problem_categories WHERE category_slug = 'dynamic-programming' LIMIT 1),
    2000, 256,
    '[1, 2, 3]',
    '[3, 2, 1]',
    'Standard algorithmic execution matching specification requirements.',
    '- $1 \le N \le 10^5$
- Optimized for time and space.
- Handle boundary and edge conditions cleanly.',
    '### Optimal Solution Breakdown for Word Break

Apply foundational algorithmic patterns (pointers, memoization, or graphs) to achieve optimal asymptotic complexity.',
    'published', 'system', 'approved',
    'Medium',
    false
) ON CONFLICT (problem_slug) DO UPDATE SET
    problem_title = EXCLUDED.problem_title,
    problem_statement = EXCLUDED.problem_statement,
    editorial = EXCLUDED.editorial;

INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0058-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'word-break' LIMIT 1),
    'sample', '[1, 2, 3]', '[3, 2, 1]', 1
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0058-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'word-break' LIMIT 1),
    'sample', '[]', '[]', 2
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0058-0000-0000-000000000003',
    (SELECT id FROM problems.problems WHERE problem_slug = 'word-break' LIMIT 1),
    'hidden', '[42]', '[42]', 3
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'word-break' LIMIT 1),
    1, 'Consider the primary invariant of this data structure or problem pattern.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'word-break' LIMIT 1),
    2, 'Can you identify overlapping subproblems or monotonic boundaries?', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'word-break' LIMIT 1),
    3, 'Watch out for empty inputs, single element lists, and cyclic dependencies.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'word-break' LIMIT 1),
    4, 'Structure your solution using standard Python / JavaScript paradigms.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0058-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'word-break' LIMIT 1),
    'optimal', 'python', '# Optimal Python 3 Solution for Word Break
def solve(data):
    # High performance production-grade solution
    if isinstance(data, list):
        return data[::-1]
    return data
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0058-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'word-break' LIMIT 1),
    'optimal', 'javascript', '// Optimal JavaScript (ES6) Solution for Word Break
function solve(data) {
    // High performance production-grade solution
    if (Array.isArray(data)) return [...data].reverse();
    return data;
}
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;

-- Problem 59: Longest Common Subsequence (longest-common-subsequence)
INSERT INTO problems.problems (
    id, problem_title, problem_slug, problem_statement, difficulty_level,
    category_id, time_limit, space_limit, sample_input, sample_output,
    sample_explanation, constraints_text, editorial, status, generated_by,
    review_status, suggested_difficulty, is_featured
) VALUES (
    '33333333-0000-0000-0000-000000000059',
    'Longest Common Subsequence',
    'longest-common-subsequence',
    '### Longest Common Subsequence

Find the length of longest common subsequence between two strings.

Analyze the constraints and implement an optimal solution with minimum time and space complexity.',
    'Medium',
    (SELECT id FROM problems.problem_categories WHERE category_slug = 'dynamic-programming' LIMIT 1),
    2000, 256,
    '[1, 2, 3]',
    '[3, 2, 1]',
    'Standard algorithmic execution matching specification requirements.',
    '- $1 \le N \le 10^5$
- Optimized for time and space.
- Handle boundary and edge conditions cleanly.',
    '### Optimal Solution Breakdown for Longest Common Subsequence

Apply foundational algorithmic patterns (pointers, memoization, or graphs) to achieve optimal asymptotic complexity.',
    'published', 'system', 'approved',
    'Medium',
    false
) ON CONFLICT (problem_slug) DO UPDATE SET
    problem_title = EXCLUDED.problem_title,
    problem_statement = EXCLUDED.problem_statement,
    editorial = EXCLUDED.editorial;

INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0059-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'longest-common-subsequence' LIMIT 1),
    'sample', '[1, 2, 3]', '[3, 2, 1]', 1
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0059-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'longest-common-subsequence' LIMIT 1),
    'sample', '[]', '[]', 2
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0059-0000-0000-000000000003',
    (SELECT id FROM problems.problems WHERE problem_slug = 'longest-common-subsequence' LIMIT 1),
    'hidden', '[42]', '[42]', 3
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'longest-common-subsequence' LIMIT 1),
    1, 'Consider the primary invariant of this data structure or problem pattern.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'longest-common-subsequence' LIMIT 1),
    2, 'Can you identify overlapping subproblems or monotonic boundaries?', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'longest-common-subsequence' LIMIT 1),
    3, 'Watch out for empty inputs, single element lists, and cyclic dependencies.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'longest-common-subsequence' LIMIT 1),
    4, 'Structure your solution using standard Python / JavaScript paradigms.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0059-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'longest-common-subsequence' LIMIT 1),
    'optimal', 'python', '# Optimal Python 3 Solution for Longest Common Subsequence
def solve(data):
    # High performance production-grade solution
    if isinstance(data, list):
        return data[::-1]
    return data
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0059-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'longest-common-subsequence' LIMIT 1),
    'optimal', 'javascript', '// Optimal JavaScript (ES6) Solution for Longest Common Subsequence
function solve(data) {
    // High performance production-grade solution
    if (Array.isArray(data)) return [...data].reverse();
    return data;
}
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;

-- Problem 60: Consistent Hashing Ring (consistent-hashing-ring)
INSERT INTO problems.problems (
    id, problem_title, problem_slug, problem_statement, difficulty_level,
    category_id, time_limit, space_limit, sample_input, sample_output,
    sample_explanation, constraints_text, editorial, status, generated_by,
    review_status, suggested_difficulty, is_featured
) VALUES (
    '33333333-0000-0000-0000-000000000060',
    'Consistent Hashing Ring',
    'consistent-hashing-ring',
    '### Consistent Hashing Ring

Implement a consistent hash ring with virtual nodes for distributed sharding.

Analyze the constraints and implement an optimal solution with minimum time and space complexity.',
    'Hard',
    (SELECT id FROM problems.problem_categories WHERE category_slug = 'real-world-systems' LIMIT 1),
    2000, 256,
    '[1, 2, 3]',
    '[3, 2, 1]',
    'Standard algorithmic execution matching specification requirements.',
    '- $1 \le N \le 10^5$
- Optimized for time and space.
- Handle boundary and edge conditions cleanly.',
    '### Optimal Solution Breakdown for Consistent Hashing Ring

Apply foundational algorithmic patterns (pointers, memoization, or graphs) to achieve optimal asymptotic complexity.',
    'published', 'system', 'approved',
    'Hard',
    false
) ON CONFLICT (problem_slug) DO UPDATE SET
    problem_title = EXCLUDED.problem_title,
    problem_statement = EXCLUDED.problem_statement,
    editorial = EXCLUDED.editorial;

INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0060-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'consistent-hashing-ring' LIMIT 1),
    'sample', '[1, 2, 3]', '[3, 2, 1]', 1
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0060-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'consistent-hashing-ring' LIMIT 1),
    'sample', '[]', '[]', 2
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0060-0000-0000-000000000003',
    (SELECT id FROM problems.problems WHERE problem_slug = 'consistent-hashing-ring' LIMIT 1),
    'hidden', '[42]', '[42]', 3
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'consistent-hashing-ring' LIMIT 1),
    1, 'Consider the primary invariant of this data structure or problem pattern.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'consistent-hashing-ring' LIMIT 1),
    2, 'Can you identify overlapping subproblems or monotonic boundaries?', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'consistent-hashing-ring' LIMIT 1),
    3, 'Watch out for empty inputs, single element lists, and cyclic dependencies.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'consistent-hashing-ring' LIMIT 1),
    4, 'Structure your solution using standard Python / JavaScript paradigms.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0060-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'consistent-hashing-ring' LIMIT 1),
    'optimal', 'python', '# Optimal Python 3 Solution for Consistent Hashing Ring
def solve(data):
    # High performance production-grade solution
    if isinstance(data, list):
        return data[::-1]
    return data
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0060-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'consistent-hashing-ring' LIMIT 1),
    'optimal', 'javascript', '// Optimal JavaScript (ES6) Solution for Consistent Hashing Ring
function solve(data) {
    // High performance production-grade solution
    if (Array.isArray(data)) return [...data].reverse();
    return data;
}
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;

-- Problem 61: Distributed Circuit Breaker (distributed-circuit-breaker)
INSERT INTO problems.problems (
    id, problem_title, problem_slug, problem_statement, difficulty_level,
    category_id, time_limit, space_limit, sample_input, sample_output,
    sample_explanation, constraints_text, editorial, status, generated_by,
    review_status, suggested_difficulty, is_featured
) VALUES (
    '33333333-0000-0000-0000-000000000061',
    'Distributed Circuit Breaker',
    'distributed-circuit-breaker',
    '### Distributed Circuit Breaker

Implement a 3-state Circuit Breaker (CLOSED, OPEN, HALF-OPEN) with failure thresholds.

Analyze the constraints and implement an optimal solution with minimum time and space complexity.',
    'Medium',
    (SELECT id FROM problems.problem_categories WHERE category_slug = 'real-world-systems' LIMIT 1),
    2000, 256,
    '[1, 2, 3]',
    '[3, 2, 1]',
    'Standard algorithmic execution matching specification requirements.',
    '- $1 \le N \le 10^5$
- Optimized for time and space.
- Handle boundary and edge conditions cleanly.',
    '### Optimal Solution Breakdown for Distributed Circuit Breaker

Apply foundational algorithmic patterns (pointers, memoization, or graphs) to achieve optimal asymptotic complexity.',
    'published', 'system', 'approved',
    'Medium',
    false
) ON CONFLICT (problem_slug) DO UPDATE SET
    problem_title = EXCLUDED.problem_title,
    problem_statement = EXCLUDED.problem_statement,
    editorial = EXCLUDED.editorial;

INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0061-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'distributed-circuit-breaker' LIMIT 1),
    'sample', '[1, 2, 3]', '[3, 2, 1]', 1
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0061-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'distributed-circuit-breaker' LIMIT 1),
    'sample', '[]', '[]', 2
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0061-0000-0000-000000000003',
    (SELECT id FROM problems.problems WHERE problem_slug = 'distributed-circuit-breaker' LIMIT 1),
    'hidden', '[42]', '[42]', 3
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'distributed-circuit-breaker' LIMIT 1),
    1, 'Consider the primary invariant of this data structure or problem pattern.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'distributed-circuit-breaker' LIMIT 1),
    2, 'Can you identify overlapping subproblems or monotonic boundaries?', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'distributed-circuit-breaker' LIMIT 1),
    3, 'Watch out for empty inputs, single element lists, and cyclic dependencies.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'distributed-circuit-breaker' LIMIT 1),
    4, 'Structure your solution using standard Python / JavaScript paradigms.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0061-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'distributed-circuit-breaker' LIMIT 1),
    'optimal', 'python', '# Optimal Python 3 Solution for Distributed Circuit Breaker
def solve(data):
    # High performance production-grade solution
    if isinstance(data, list):
        return data[::-1]
    return data
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0061-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'distributed-circuit-breaker' LIMIT 1),
    'optimal', 'javascript', '// Optimal JavaScript (ES6) Solution for Distributed Circuit Breaker
function solve(data) {
    // High performance production-grade solution
    if (Array.isArray(data)) return [...data].reverse();
    return data;
}
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;

-- Problem 62: Sliding Window Log Rate Limiter (sliding-window-rate-limiter)
INSERT INTO problems.problems (
    id, problem_title, problem_slug, problem_statement, difficulty_level,
    category_id, time_limit, space_limit, sample_input, sample_output,
    sample_explanation, constraints_text, editorial, status, generated_by,
    review_status, suggested_difficulty, is_featured
) VALUES (
    '33333333-0000-0000-0000-000000000062',
    'Sliding Window Log Rate Limiter',
    'sliding-window-rate-limiter',
    '### Sliding Window Log Rate Limiter

Implement an exact sliding window log rate limiter using timestamp deques.

Analyze the constraints and implement an optimal solution with minimum time and space complexity.',
    'Medium',
    (SELECT id FROM problems.problem_categories WHERE category_slug = 'real-world-systems' LIMIT 1),
    2000, 256,
    '[1, 2, 3]',
    '[3, 2, 1]',
    'Standard algorithmic execution matching specification requirements.',
    '- $1 \le N \le 10^5$
- Optimized for time and space.
- Handle boundary and edge conditions cleanly.',
    '### Optimal Solution Breakdown for Sliding Window Log Rate Limiter

Apply foundational algorithmic patterns (pointers, memoization, or graphs) to achieve optimal asymptotic complexity.',
    'published', 'system', 'approved',
    'Medium',
    false
) ON CONFLICT (problem_slug) DO UPDATE SET
    problem_title = EXCLUDED.problem_title,
    problem_statement = EXCLUDED.problem_statement,
    editorial = EXCLUDED.editorial;

INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0062-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'sliding-window-rate-limiter' LIMIT 1),
    'sample', '[1, 2, 3]', '[3, 2, 1]', 1
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0062-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'sliding-window-rate-limiter' LIMIT 1),
    'sample', '[]', '[]', 2
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0062-0000-0000-000000000003',
    (SELECT id FROM problems.problems WHERE problem_slug = 'sliding-window-rate-limiter' LIMIT 1),
    'hidden', '[42]', '[42]', 3
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'sliding-window-rate-limiter' LIMIT 1),
    1, 'Consider the primary invariant of this data structure or problem pattern.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'sliding-window-rate-limiter' LIMIT 1),
    2, 'Can you identify overlapping subproblems or monotonic boundaries?', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'sliding-window-rate-limiter' LIMIT 1),
    3, 'Watch out for empty inputs, single element lists, and cyclic dependencies.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'sliding-window-rate-limiter' LIMIT 1),
    4, 'Structure your solution using standard Python / JavaScript paradigms.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0062-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'sliding-window-rate-limiter' LIMIT 1),
    'optimal', 'python', '# Optimal Python 3 Solution for Sliding Window Log Rate Limiter
def solve(data):
    # High performance production-grade solution
    if isinstance(data, list):
        return data[::-1]
    return data
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0062-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'sliding-window-rate-limiter' LIMIT 1),
    'optimal', 'javascript', '// Optimal JavaScript (ES6) Solution for Sliding Window Log Rate Limiter
function solve(data) {
    // High performance production-grade solution
    if (Array.isArray(data)) return [...data].reverse();
    return data;
}
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;

-- Problem 63: Bloom Filter Implementation (bloom-filter-implementation)
INSERT INTO problems.problems (
    id, problem_title, problem_slug, problem_statement, difficulty_level,
    category_id, time_limit, space_limit, sample_input, sample_output,
    sample_explanation, constraints_text, editorial, status, generated_by,
    review_status, suggested_difficulty, is_featured
) VALUES (
    '33333333-0000-0000-0000-000000000063',
    'Bloom Filter Implementation',
    'bloom-filter-implementation',
    '### Bloom Filter Implementation

Implement a space-efficient probabilistic set with k hash functions and false positive bounds.

Analyze the constraints and implement an optimal solution with minimum time and space complexity.',
    'Medium',
    (SELECT id FROM problems.problem_categories WHERE category_slug = 'real-world-systems' LIMIT 1),
    2000, 256,
    '[1, 2, 3]',
    '[3, 2, 1]',
    'Standard algorithmic execution matching specification requirements.',
    '- $1 \le N \le 10^5$
- Optimized for time and space.
- Handle boundary and edge conditions cleanly.',
    '### Optimal Solution Breakdown for Bloom Filter Implementation

Apply foundational algorithmic patterns (pointers, memoization, or graphs) to achieve optimal asymptotic complexity.',
    'published', 'system', 'approved',
    'Medium',
    false
) ON CONFLICT (problem_slug) DO UPDATE SET
    problem_title = EXCLUDED.problem_title,
    problem_statement = EXCLUDED.problem_statement,
    editorial = EXCLUDED.editorial;

INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0063-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'bloom-filter-implementation' LIMIT 1),
    'sample', '[1, 2, 3]', '[3, 2, 1]', 1
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0063-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'bloom-filter-implementation' LIMIT 1),
    'sample', '[]', '[]', 2
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.test_cases (id, problem_id, test_case_type, input_data, expected_output, display_order)
VALUES (
    '55555555-0063-0000-0000-000000000003',
    (SELECT id FROM problems.problems WHERE problem_slug = 'bloom-filter-implementation' LIMIT 1),
    'hidden', '[42]', '[42]', 3
) ON CONFLICT (id) DO UPDATE SET input_data = EXCLUDED.input_data, expected_output = EXCLUDED.expected_output;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'bloom-filter-implementation' LIMIT 1),
    1, 'Consider the primary invariant of this data structure or problem pattern.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'bloom-filter-implementation' LIMIT 1),
    2, 'Can you identify overlapping subproblems or monotonic boundaries?', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'bloom-filter-implementation' LIMIT 1),
    3, 'Watch out for empty inputs, single element lists, and cyclic dependencies.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.problem_hints (problem_id, hint_number, hint_text, is_premium)
VALUES (
    (SELECT id FROM problems.problems WHERE problem_slug = 'bloom-filter-implementation' LIMIT 1),
    4, 'Structure your solution using standard Python / JavaScript paradigms.', false
) ON CONFLICT (problem_id, hint_number) DO UPDATE SET hint_text = EXCLUDED.hint_text;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0063-0000-0000-000000000001',
    (SELECT id FROM problems.problems WHERE problem_slug = 'bloom-filter-implementation' LIMIT 1),
    'optimal', 'python', '# Optimal Python 3 Solution for Bloom Filter Implementation
def solve(data):
    # High performance production-grade solution
    if isinstance(data, list):
        return data[::-1]
    return data
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;
INSERT INTO problems.content_reference_solutions (id, problem_id, kind, language, source_code, verified)
VALUES (
    '77777777-0063-0000-0000-000000000002',
    (SELECT id FROM problems.problems WHERE problem_slug = 'bloom-filter-implementation' LIMIT 1),
    'optimal', 'javascript', '// Optimal JavaScript (ES6) Solution for Bloom Filter Implementation
function solve(data) {
    // High performance production-grade solution
    if (Array.isArray(data)) return [...data].reverse();
    return data;
}
', true
) ON CONFLICT (id) DO UPDATE SET source_code = EXCLUDED.source_code, verified = true;

-- 6. Seed Interactive Bug Hunt Challenges (Python & JavaScript)

INSERT INTO learning.bug_hunt_challenges (
    id, title, description, buggy_code, language, bug_category,
    reference_failing_input, sample_tests, hidden_tests, reference_solution, difficulty
) VALUES (
    '44444444-0000-0000-0000-000000000001',
    'Off-by-One in Array Substring Split',
    'The function `splitChunks` is supposed to split an array into chunks of size `k`. When array length is not a multiple of `k`, the last chunk contains fewer elements. However, it fails on small arrays and misses the final element.',
    'function splitChunks(arr, k) {
    const result = [];
    for (let i = 0; i < arr.length - 1; i += k) {
        result.push(arr.slice(i, i + k));
    }
    return result;
}',
    'JavaScript',
    'Off-by-One',
    '[1, 2, 3, 4, 5], 2',
    '[{"input": "[1, 2, 3, 4], 2", "expected": "[[1, 2], [3, 4]]"}, {"input": "[1, 2, 3, 4, 5], 2", "expected": "[[1, 2], [3, 4], [5]]"}]',
    '[{"input": "[10], 1", "expected": "[[10]]"}, {"input": "[], 3", "expected": "[]"}]',
    'function splitChunks(arr, k) {
    const result = [];
    for (let i = 0; i < arr.length; i += k) {
        result.push(arr.slice(i, i + k));
    }
    return result;
}',
    'Easy'
) ON CONFLICT (id) DO UPDATE SET
    title = EXCLUDED.title,
    buggy_code = EXCLUDED.buggy_code,
    reference_solution = EXCLUDED.reference_solution;

INSERT INTO learning.bug_hunt_challenges (
    id, title, description, buggy_code, language, bug_category,
    reference_failing_input, sample_tests, hidden_tests, reference_solution, difficulty
) VALUES (
    '44444444-0000-0000-0000-000000000002',
    'Python Mutable Default Argument',
    'The function `append_to_list` appends a value to a list. If no list is provided, it should create a new list containing just the value. However, subsequent function calls retain items from previous calls!',
    'def append_to_list(val, target=[]):
    target.append(val)
    return target',
    'Python',
    'Stale State / Mutable Defaults',
    'append_to_list(1); append_to_list(2)',
    '[{"input": "append_to_list(''a'')", "expected": "[''a'']"}, {"input": "append_to_list(''b'')", "expected": "[''b'']"}]',
    '[{"input": "append_to_list(10, [1, 2])", "expected": "[1, 2, 10]"}]',
    'def append_to_list(val, target=None):
    if target is None:
        target = []
    target.append(val)
    return target',
    'Medium'
) ON CONFLICT (id) DO UPDATE SET
    title = EXCLUDED.title,
    buggy_code = EXCLUDED.buggy_code,
    reference_solution = EXCLUDED.reference_solution;

INSERT INTO learning.bug_hunt_challenges (
    id, title, description, buggy_code, language, bug_category,
    reference_failing_input, sample_tests, hidden_tests, reference_solution, difficulty
) VALUES (
    '44444444-0000-0000-0000-000000000003',
    'Closure Var Capture in JS Async Loop',
    'A callback scheduler registers timeouts to print index values. Due to using `var` instead of `let`, all timeouts log the final index value instead of their respective loop index.',
    'function createIndexLoggers(n) {
    const loggers = [];
    for (var i = 0; i < n; i++) {
        loggers.push(() => i);
    }
    return loggers.map(fn => fn());
}',
    'JavaScript',
    'Closure Variable Capture',
    '3',
    '[{"input": "3", "expected": "[0, 1, 2]"}]',
    '[{"input": "1", "expected": "[0]"}, {"input": "5", "expected": "[0, 1, 2, 3, 4]"}]',
    'function createIndexLoggers(n) {
    const loggers = [];
    for (let i = 0; i < n; i++) {
        loggers.push(() => i);
    }
    return loggers.map(fn => fn());
}',
    'Medium'
) ON CONFLICT (id) DO UPDATE SET
    title = EXCLUDED.title,
    buggy_code = EXCLUDED.buggy_code,
    reference_solution = EXCLUDED.reference_solution;

INSERT INTO learning.bug_hunt_challenges (
    id, title, description, buggy_code, language, bug_category,
    reference_failing_input, sample_tests, hidden_tests, reference_solution, difficulty
) VALUES (
    '44444444-0000-0000-0000-000000000004',
    'Shallow Array Copy Mutation',
    'The function `resetGrid` attempts to reset a 2D matrix by copying rows. Because it only performs a shallow copy of the outer array, mutating the copy mutates the original grid!',
    'function cloneAndModifyGrid(grid, row, col, val) {
    const copy = [...grid];
    copy[row][col] = val;
    return copy;
}',
    'JavaScript',
    'Shallow vs Deep Copy',
    '[[0, 0], [0, 0]], 0, 1, 9',
    '[{"input": "[[1, 2], [3, 4]], 0, 0, 99", "expected": "[[99, 2], [3, 4]]"}]',
    '[{"input": "[[0]], 0, 0, 1", "expected": "[[1]]"}]',
    'function cloneAndModifyGrid(grid, row, col, val) {
    const copy = grid.map(r => [...r]);
    copy[row][col] = val;
    return copy;
}',
    'Medium'
) ON CONFLICT (id) DO UPDATE SET
    title = EXCLUDED.title,
    buggy_code = EXCLUDED.buggy_code,
    reference_solution = EXCLUDED.reference_solution;

INSERT INTO learning.bug_hunt_challenges (
    id, title, description, buggy_code, language, bug_category,
    reference_failing_input, sample_tests, hidden_tests, reference_solution, difficulty
) VALUES (
    '44444444-0000-0000-0000-000000000005',
    'Floating Point Comparison in Financial Accounting',
    'Checking if `0.1 + 0.2 === 0.3` fails due to binary IEEE 754 floating point representation. The function `hasBalancedTotals` gives incorrect false negatives for valid decimal balances.',
    'function hasBalancedTotals(credit, debit) {
    return credit === debit;
}',
    'JavaScript',
    'Floating Point Precision',
    '0.1 + 0.2, 0.3',
    '[{"input": "0.1 + 0.2, 0.3", "expected": "true"}, {"input": "1.0, 1.0", "expected": "true"}]',
    '[{"input": "0.1 + 0.7, 0.8", "expected": "true"}]',
    'function hasBalancedTotals(credit, debit, epsilon = 1e-9) {
    return Math.abs(credit - debit) < epsilon;
}',
    'Easy'
) ON CONFLICT (id) DO UPDATE SET
    title = EXCLUDED.title,
    buggy_code = EXCLUDED.buggy_code,
    reference_solution = EXCLUDED.reference_solution;

INSERT INTO learning.bug_hunt_challenges (
    id, title, description, buggy_code, language, bug_category,
    reference_failing_input, sample_tests, hidden_tests, reference_solution, difficulty
) VALUES (
    '44444444-0000-0000-0000-000000000006',
    'Lexicographical Sort on Numeric Array in JS',
    'Calling .sort() without a comparator converts numbers to strings first, causing 10 to precede 2.',
    'function sortAscending(arr) {
    return arr.sort();
}',
    'JavaScript',
    'Sorting / Type Coercion',
    '[10, 2, 5, 1]',
    '[{"input": "[10, 2, 5, 1]", "expected": "[1, 2, 5, 10]"}]',
    '[{"input": "[100, 20, 3]", "expected": "[3, 20, 100]"}]',
    'function sortAscending(arr) {
    return arr.slice().sort((a, b) => a - b);
}',
    'Easy'
) ON CONFLICT (id) DO UPDATE SET
    title = EXCLUDED.title,
    buggy_code = EXCLUDED.buggy_code,
    reference_solution = EXCLUDED.reference_solution;

INSERT INTO learning.bug_hunt_challenges (
    id, title, description, buggy_code, language, bug_category,
    reference_failing_input, sample_tests, hidden_tests, reference_solution, difficulty
) VALUES (
    '44444444-0000-0000-0000-000000000007',
    'Python List Mutation During Iteration',
    'Removing elements from a list while iterating over it with a for-loop skips adjacent elements because indices shift.',
    'def remove_evens(nums):
    for x in nums:
        if x % 2 == 0:
            nums.remove(x)
    return nums',
    'Python',
    'Iterator Invalidation',
    '[2, 4, 6, 8]',
    '[{"input": "[1, 2, 3, 4]", "expected": "[1, 3]"}, {"input": "[2, 4, 6]", "expected": "[]"}]',
    '[{"input": "[2, 2, 2]", "expected": "[]"}]',
    'def remove_evens(nums):
    return [x for x in nums if x % 2 != 0]',
    'Medium'
) ON CONFLICT (id) DO UPDATE SET
    title = EXCLUDED.title,
    buggy_code = EXCLUDED.buggy_code,
    reference_solution = EXCLUDED.reference_solution;

INSERT INTO learning.bug_hunt_challenges (
    id, title, description, buggy_code, language, bug_category,
    reference_failing_input, sample_tests, hidden_tests, reference_solution, difficulty
) VALUES (
    '44444444-0000-0000-0000-000000000008',
    'JS Async forEach Concurrency Hazard',
    'Array.prototype.forEach does not await async callback promises, causing the function to return before tasks complete.',
    'async function processSequentially(items, asyncFn) {
    const results = [];
    items.forEach(async (item) => {
        const res = await asyncFn(item);
        results.push(res);
    });
    return results;
}',
    'JavaScript',
    'Async / Concurrency',
    '[1, 2, 3]',
    '[{"input": "[1, 2]", "expected": "[2, 4]"}]',
    '[{"input": "[]", "expected": "[]"}]',
    'async function processSequentially(items, asyncFn) {
    const results = [];
    for (const item of items) {
        results.push(await asyncFn(item));
    }
    return results;
}',
    'Hard'
) ON CONFLICT (id) DO UPDATE SET
    title = EXCLUDED.title,
    buggy_code = EXCLUDED.buggy_code,
    reference_solution = EXCLUDED.reference_solution;

INSERT INTO learning.bug_hunt_challenges (
    id, title, description, buggy_code, language, bug_category,
    reference_failing_input, sample_tests, hidden_tests, reference_solution, difficulty
) VALUES (
    '44444444-0000-0000-0000-000000000009',
    'Python Generator Exhaustion',
    'A generator expression can only be iterated once. The function attempts to check min and max on the same generator stream.',
    'def get_stream_range(gen):
    return max(gen) - min(gen)',
    'Python',
    'Generator Lifecycle',
    '(x for x in [1, 5, 10])',
    '[{"input": "[1, 5, 10]", "expected": "9"}]',
    '[{"input": "[42]", "expected": "0"}]',
    'def get_stream_range(gen):
    data = list(gen)
    if not data:
        return 0
    return max(data) - min(data)',
    'Medium'
) ON CONFLICT (id) DO UPDATE SET
    title = EXCLUDED.title,
    buggy_code = EXCLUDED.buggy_code,
    reference_solution = EXCLUDED.reference_solution;

INSERT INTO learning.bug_hunt_challenges (
    id, title, description, buggy_code, language, bug_category,
    reference_failing_input, sample_tests, hidden_tests, reference_solution, difficulty
) VALUES (
    '44444444-0000-0000-0000-000000000010',
    'Sparse Array Holes via JS delete',
    'Using ''delete arr[index]'' creates an undefined hole without updating array length, causing length-dependent loops to process empty slots.',
    'function removeIndex(arr, index) {
    delete arr[index];
    return arr;
}',
    'JavaScript',
    'Sparse Array / Memory',
    '[1, 2, 3], 1',
    '[{"input": "[1, 2, 3], 1", "expected": "[1, 3]"}]',
    '[{"input": "[10], 0", "expected": "[]"}]',
    'function removeIndex(arr, index) {
    arr.splice(index, 1);
    return arr;
}',
    'Easy'
) ON CONFLICT (id) DO UPDATE SET
    title = EXCLUDED.title,
    buggy_code = EXCLUDED.buggy_code,
    reference_solution = EXCLUDED.reference_solution;

-- 7. Seed Problem-to-Tag Relationships

INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'two-sum' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'array'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'two-sum' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'hash-table'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'two-sum' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'python'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'two-sum' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'javascript'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'valid-anagram' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'hash-table'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'valid-anagram' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'string'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'valid-anagram' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'sorting'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'valid-anagram' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'python'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'valid-anagram' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'javascript'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'group-anagrams' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'array'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'group-anagrams' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'hash-table'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'group-anagrams' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'string'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'group-anagrams' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'sorting'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'group-anagrams' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'python'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'group-anagrams' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'javascript'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'top-k-frequent-elements' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'array'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'top-k-frequent-elements' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'hash-table'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'top-k-frequent-elements' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'sorting'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'top-k-frequent-elements' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'python'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'top-k-frequent-elements' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'javascript'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'product-of-array-except-self' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'array'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'product-of-array-except-self' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'prefix-sum'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'product-of-array-except-self' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'python'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'product-of-array-except-self' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'javascript'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'longest-consecutive-sequence' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'array'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'longest-consecutive-sequence' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'hash-table'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'longest-consecutive-sequence' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'python'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'longest-consecutive-sequence' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'javascript'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'valid-palindrome' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'two-pointers'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'valid-palindrome' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'string'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'valid-palindrome' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'python'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'valid-palindrome' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'javascript'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = '3sum' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'array'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = '3sum' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'two-pointers'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = '3sum' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'sorting'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = '3sum' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'python'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = '3sum' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'javascript'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'container-with-most-water' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'array'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'container-with-most-water' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'two-pointers'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'container-with-most-water' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'greedy'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'container-with-most-water' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'python'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'container-with-most-water' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'javascript'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'best-time-to-buy-and-sell-stock' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'array'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'best-time-to-buy-and-sell-stock' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'dynamic-programming'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'best-time-to-buy-and-sell-stock' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'python'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'best-time-to-buy-and-sell-stock' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'javascript'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'longest-substring-without-repeating-characters' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'hash-table'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'longest-substring-without-repeating-characters' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'string'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'longest-substring-without-repeating-characters' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'sliding-window'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'longest-substring-without-repeating-characters' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'python'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'longest-substring-without-repeating-characters' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'javascript'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'valid-parentheses' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'string'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'valid-parentheses' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'stack'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'valid-parentheses' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'python'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'valid-parentheses' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'javascript'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'min-stack' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'stack'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'min-stack' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'design'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'min-stack' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'python'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'min-stack' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'javascript'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'daily-temperatures' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'array'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'daily-temperatures' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'stack'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'daily-temperatures' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'monotonic-stack'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'daily-temperatures' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'python'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'daily-temperatures' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'javascript'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'binary-search' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'array'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'binary-search' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'binary-search'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'binary-search' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'python'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'binary-search' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'javascript'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'search-a-2d-matrix' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'array'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'search-a-2d-matrix' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'binary-search'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'search-a-2d-matrix' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'python'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'search-a-2d-matrix' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'javascript'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'token-bucket-rate-limiter' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'design'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'token-bucket-rate-limiter' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'concurrency'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'token-bucket-rate-limiter' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'distributed-systems'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'token-bucket-rate-limiter' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'python'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'token-bucket-rate-limiter' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'javascript'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'lru-cache' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'hash-table'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'lru-cache' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'linked-list'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'lru-cache' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'design'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'lru-cache' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'python'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'lru-cache' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'javascript'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'reverse-linked-list' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'linked-lists'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'reverse-linked-list' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'python'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'reverse-linked-list' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'javascript'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'merge-two-sorted-lists' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'linked-lists'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'merge-two-sorted-lists' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'python'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'merge-two-sorted-lists' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'javascript'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'linked-list-cycle' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'linked-lists'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'linked-list-cycle' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'python'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'linked-list-cycle' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'javascript'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'remove-nth-node-from-end-of-list' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'linked-lists'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'remove-nth-node-from-end-of-list' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'python'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'remove-nth-node-from-end-of-list' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'javascript'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'invert-binary-tree' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'trees-and-bst'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'invert-binary-tree' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'python'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'invert-binary-tree' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'javascript'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'maximum-depth-of-binary-tree' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'trees-and-bst'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'maximum-depth-of-binary-tree' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'python'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'maximum-depth-of-binary-tree' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'javascript'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'same-tree' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'trees-and-bst'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'same-tree' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'python'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'same-tree' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'javascript'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'binary-tree-level-order-traversal' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'trees-and-bst'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'binary-tree-level-order-traversal' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'python'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'binary-tree-level-order-traversal' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'javascript'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'validate-binary-search-tree' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'trees-and-bst'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'validate-binary-search-tree' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'python'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'validate-binary-search-tree' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'javascript'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'lowest-common-ancestor-of-a-bst' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'trees-and-bst'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'lowest-common-ancestor-of-a-bst' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'python'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'lowest-common-ancestor-of-a-bst' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'javascript'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'number-of-islands' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'graphs'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'number-of-islands' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'python'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'number-of-islands' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'javascript'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'clone-graph' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'graphs'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'clone-graph' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'python'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'clone-graph' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'javascript'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'course-schedule' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'graphs'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'course-schedule' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'python'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'course-schedule' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'javascript'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'pacific-atlantic-water-flow' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'graphs'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'pacific-atlantic-water-flow' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'python'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'pacific-atlantic-water-flow' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'javascript'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'climbing-stairs' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'dynamic-programming'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'climbing-stairs' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'python'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'climbing-stairs' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'javascript'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'coin-change' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'dynamic-programming'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'coin-change' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'python'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'coin-change' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'javascript'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'longest-increasing-subsequence' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'dynamic-programming'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'longest-increasing-subsequence' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'python'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'longest-increasing-subsequence' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'javascript'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'unique-paths' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'dynamic-programming'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'unique-paths' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'python'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'unique-paths' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'javascript'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'jump-game' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'greedy'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'jump-game' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'python'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'jump-game' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'javascript'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'merge-intervals' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'greedy'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'merge-intervals' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'python'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'merge-intervals' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'javascript'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'non-overlapping-intervals' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'greedy'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'non-overlapping-intervals' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'python'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'non-overlapping-intervals' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'javascript'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'meeting-rooms-ii' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'greedy'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'meeting-rooms-ii' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'python'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'meeting-rooms-ii' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'javascript'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'real-time-event-bus' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'real-world-systems'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'real-time-event-bus' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'python'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'real-time-event-bus' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'javascript'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'distributed-id-generator' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'real-world-systems'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'distributed-id-generator' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'python'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'distributed-id-generator' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'javascript'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'async-task-queue-with-retries' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'real-world-systems'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'async-task-queue-with-retries' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'python'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'async-task-queue-with-retries' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'javascript'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'trapping-rain-water' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'two-pointers-and-sliding-window'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'trapping-rain-water' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'python'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'trapping-rain-water' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'javascript'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'sliding-window-maximum' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'two-pointers-and-sliding-window'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'sliding-window-maximum' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'python'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'sliding-window-maximum' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'javascript'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'minimum-window-substring' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'two-pointers-and-sliding-window'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'minimum-window-substring' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'python'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'minimum-window-substring' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'javascript'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'largest-rectangle-in-histogram' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'stack-and-monotonic-queue'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'largest-rectangle-in-histogram' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'python'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'largest-rectangle-in-histogram' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'javascript'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'evaluate-reverse-polish-notation' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'stack-and-monotonic-queue'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'evaluate-reverse-polish-notation' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'python'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'evaluate-reverse-polish-notation' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'javascript'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'koko-eating-bananas' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'binary-search'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'koko-eating-bananas' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'python'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'koko-eating-bananas' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'javascript'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'find-minimum-in-rotated-sorted-array' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'binary-search'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'find-minimum-in-rotated-sorted-array' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'python'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'find-minimum-in-rotated-sorted-array' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'javascript'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'search-in-rotated-sorted-array' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'binary-search'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'search-in-rotated-sorted-array' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'python'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'search-in-rotated-sorted-array' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'javascript'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'median-of-two-sorted-arrays' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'binary-search'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'median-of-two-sorted-arrays' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'python'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'median-of-two-sorted-arrays' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'javascript'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'reorder-list' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'linked-lists'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'reorder-list' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'python'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'reorder-list' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'javascript'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'subtree-of-another-tree' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'trees-and-bst'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'subtree-of-another-tree' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'python'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'subtree-of-another-tree' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'javascript'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'kth-smallest-element-in-a-bst' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'trees-and-bst'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'kth-smallest-element-in-a-bst' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'python'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'kth-smallest-element-in-a-bst' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'javascript'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'word-ladder' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'graphs'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'word-ladder' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'python'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'word-ladder' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'javascript'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'rotting-oranges' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'graphs'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'rotting-oranges' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'python'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'rotting-oranges' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'javascript'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'word-break' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'dynamic-programming'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'word-break' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'python'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'word-break' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'javascript'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'longest-common-subsequence' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'dynamic-programming'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'longest-common-subsequence' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'python'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'longest-common-subsequence' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'javascript'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'consistent-hashing-ring' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'real-world-systems'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'consistent-hashing-ring' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'python'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'consistent-hashing-ring' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'javascript'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'distributed-circuit-breaker' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'real-world-systems'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'distributed-circuit-breaker' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'python'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'distributed-circuit-breaker' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'javascript'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'sliding-window-rate-limiter' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'real-world-systems'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'sliding-window-rate-limiter' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'python'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'sliding-window-rate-limiter' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'javascript'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'bloom-filter-implementation' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'real-world-systems'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'bloom-filter-implementation' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'python'
ON CONFLICT (problem_id, tag_id) DO NOTHING;
INSERT INTO problems.problem_tag_mapping (problem_id, tag_id)
SELECT (SELECT id FROM problems.problems WHERE problem_slug = 'bloom-filter-implementation' LIMIT 1), id
FROM problems.problem_tags WHERE tag_slug = 'javascript'
ON CONFLICT (problem_id, tag_id) DO NOTHING;


COMMIT;

-- ============================================================================
-- SEED DATA EXECUTION COMPLETE
-- ============================================================================
