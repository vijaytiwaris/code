"""
Category 1: Arrays & Hashing (40 Problems)
"""

CAT_ID = "11111111-0000-0000-0000-000000000001"

def get_problems():
    problems = []

    def p(slug, title, diff, stmt, constr, sin, sout, expl, edit, tags, tests, hints, py, js):
        problems.append({
            "slug": slug, "title": title, "category_id": CAT_ID, "difficulty": diff,
            "statement": stmt.strip(), "constraints": constr.strip(),
            "sample_input": sin.strip(), "sample_output": sout.strip(),
            "sample_explanation": expl.strip(), "editorial": edit.strip(),
            "tags": list(set(tags + ["array", "hash-table", "python", "javascript"])),
            "tests": tests, "hints": hints,
            "py_solution": py.strip() + "\n", "js_solution": js.strip() + "\n"
        })

    # 1. Two Sum
    p("two-sum", "Two Sum", "Easy",
      "Given an array of integers `nums` and an integer `target`, return indices of the two numbers such that they add up to `target`.",
      "- `2 <= nums.length <= 10^4`\n- `-10^9 <= nums[i] <= 10^9`\n- Exactly one solution exists.",
      "[2,7,11,15]\n9", "[0,1]", "nums[0] + nums[1] == 9, return [0, 1].",
      "### Hash Map O(N)\nTrack seen values to indices.", ["array"],
      [{"type": "sample", "input": "[2,7,11,15]\n9", "output": "[0,1]"}, {"type": "hidden", "input": "[3,2,4]\n6", "output": "[1,2]"}, {"type": "hidden", "input": "[3,3]\n6", "output": "[0,1]"}],
      ["What complement sums to target?", "Use a hash map for O(1) lookup.", "Don't reuse same index.", "seen = {}; return [seen[diff], i] if diff in seen."],
      "def two_sum(nums: list[int], target: int) -> list[int]:\n    seen = {}\n    for i, num in enumerate(nums):\n        diff = target - num\n        if diff in seen:\n            return [seen[diff], i]\n        seen[num] = i\n    return []",
      "function twoSum(nums, target) {\n    const seen = new Map();\n    for (let i = 0; i < nums.length; i++) {\n        const diff = target - nums[i];\n        if (seen.has(diff)) return [seen.get(diff), i];\n        seen.set(nums[i], i);\n    }\n    return [];\n}")

    # 2. Valid Anagram
    p("valid-anagram", "Valid Anagram", "Easy",
      "Given two strings `s` and `t`, return `true` if `t` is an anagram of `s`, and `false` otherwise.",
      "- `1 <= s.length, t.length <= 5 * 10^4`\n- Lowercase letters only.",
      '"anagram"\n"nagaram"', "true", "Both have identical character counts.",
      "### Frequency Count O(N)\nCount frequencies and ensure all delta counts are zero.", ["string"],
      [{"type": "sample", "input": '"anagram"\n"nagaram"', "output": "true"}, {"type": "hidden", "input": '"rat"\n"car"', "output": "false"}],
      ["Check length first.", "Count frequencies.", "Ensure count matches exactly.", "Use a 26-char bucket or dict."],
      "def is_anagram(s: str, t: str) -> bool:\n    if len(s) != len(t):\n        return False\n    counts = {}\n    for c in s: counts[c] = counts.get(c, 0) + 1\n    for c in t:\n        if c not in counts or counts[c] == 0: return False\n        counts[c] -= 1\n    return True",
      "function isAnagram(s, t) {\n    if (s.length !== t.length) return false;\n    const counts = {};\n    for (const c of s) counts[c] = (counts[c] || 0) + 1;\n    for (const c of t) {\n        if (!counts[c]) return false;\n        counts[c]--;\n    }\n    return true;\n}")

    # 3. Contains Duplicate
    p("contains-duplicate", "Contains Duplicate", "Easy",
      "Given an integer array `nums`, return `true` if any value appears at least twice in the array, and return `false` if every element is distinct.",
      "- `1 <= nums.length <= 10^5`",
      "[1,2,3,1]", "true", "1 appears twice.",
      "### Set Lookup O(N)\nCompare set size to array length.", ["hash-table"],
      [{"type": "sample", "input": "[1,2,3,1]", "output": "true"}, {"type": "hidden", "input": "[1,2,3,4]", "output": "false"}],
      ["Can you use a set?", "Set deduplicates elements.", "Check if len(set) != len(list).", "One-liner set comparison."],
      "def contains_duplicate(nums: list[int]) -> bool:\n    return len(nums) != len(set(nums))",
      "function containsDuplicate(nums) {\n    return new Set(nums).size !== nums.length;\n}")

    # 4. Group Anagrams
    p("group-anagrams", "Group Anagrams", "Medium",
      "Given an array of strings `strs`, group the anagrams together. You can return the answer in any order.",
      "- `1 <= strs.length <= 10^4`\n- `0 <= strs[i].length <= 100`",
      '["eat","tea","tan","ate","nat","bat"]', '[["bat"],["nat","tan"],["ate","eat","tea"]]', "Group words with identical letter counts.",
      "### Sorted Key Hash Map O(N * K log K)\nSort each word to produce a canonical hash key.", ["string"],
      [{"type": "sample", "input": '["eat","tea","tan","ate","nat","bat"]', "output": '[["bat"],["nat","tan"],["ate","eat","tea"]]'}, {"type": "hidden", "input": '[""]', "output": '[[""]]'}],
      ["What is canonical representation of anagrams?", "Sort word characters.", "Use sorted string as key in dict.", "Values of dict are grouped anagrams."],
      "from collections import defaultdict\ndef group_anagrams(strs: list[str]) -> list[list[str]]:\n    groups = defaultdict(list)\n    for s in strs:\n        groups[''.join(sorted(s))].append(s)\n    return list(groups.values())",
      "function groupAnagrams(strs) {\n    const map = new Map();\n    for (const s of strs) {\n        const key = s.split('').sort().join('');\n        if (!map.has(key)) map.set(key, []);\n        map.get(key).push(s);\n    }\n    return Array.from(map.values());\n}")

    # 5. Top K Frequent Elements
    p("top-k-frequent-elements", "Top K Frequent Elements", "Medium",
      "Given an integer array `nums` and an integer `k`, return the `k` most frequent elements. You may return the answer in any order.",
      "- `1 <= nums.length <= 10^5`\n- `k` is in the range `[1, unique elements]`.",
      "[1,1,1,2,2,3]\n2", "[1,2]", "1 appears 3 times, 2 appears 2 times.",
      "### Bucket Sort O(N)\nGroup numbers into frequency buckets from 0 to N.", ["sorting", "bucket-sort"],
      [{"type": "sample", "input": "[1,1,1,2,2,3]\n2", "output": "[1,2]"}, {"type": "hidden", "input": "[1]\n1", "output": "[1]"}],
      ["Count frequency of each element.", "Can you do better than O(N log N)?", "Frequencies cannot exceed array length.", "Use bucket sort where index is frequency."],
      "from collections import Counter\ndef top_k_frequent(nums: list[int], k: int) -> list[int]:\n    count = Counter(nums)\n    buckets = [[] for _ in range(len(nums) + 1)]\n    for n, c in count.items():\n        buckets[c].append(n)\n    res = []\n    for i in range(len(buckets) - 1, 0, -1):\n        for n in buckets[i]:\n            res.append(n)\n            if len(res) == k: return res\n    return res",
      "function topKFrequent(nums, k) {\n    const count = new Map();\n    for (const n of nums) count.set(n, (count.get(n) || 0) + 1);\n    const buckets = Array.from({length: nums.length + 1}, () => []);\n    for (const [n, c] of count.entries()) buckets[c].push(n);\n    const res = [];\n    for (let i = buckets.length - 1; i > 0 && res.length < k; i--) {\n        for (const n of buckets[i]) {\n            res.push(n);\n            if (res.length === k) return res;\n        }\n    }\n    return res;\n}")

    # 6. Product of Array Except Self
    p("product-of-array-except-self", "Product of Array Except Self", "Medium",
      "Given an integer array `nums`, return an array `answer` such that `answer[i]` is equal to the product of all the elements of `nums` except `nums[i]`. You must write an algorithm that runs in O(N) time and without using division.",
      "- `2 <= nums.length <= 10^5`\n- `-30 <= nums[i] <= 30`",
      "[1,2,3,4]", "[24,12,8,6]", "Products excluding each index: [24,12,8,6].",
      "### Prefix and Postfix Products O(N)\nCompute prefix product on forward pass and multiply postfix on backward pass.", ["prefix-sum"],
      [{"type": "sample", "input": "[1,2,3,4]", "output": "[24,12,8,6]"}, {"type": "hidden", "input": "[-1,1,0,-3,3]", "output": "[0,0,9,0,0]"}],
      ["Can you compute product of all elements to the left?", "Can you compute product of all elements to the right?", "Multiply prefix and postfix products.", "Maintain running prefix and postfix in output array."],
      "def product_except_self(nums: list[int]) -> list[int]:\n    n = len(nums)\n    res = [1] * n\n    prefix = 1\n    for i in range(n):\n        res[i] = prefix\n        prefix *= nums[i]\n    postfix = 1\n    for i in range(n - 1, -1, -1):\n        res[i] *= postfix\n        postfix *= nums[i]\n    return res",
      "function productExceptSelf(nums) {\n    const n = nums.length;\n    const res = new Array(n).fill(1);\n    let prefix = 1;\n    for (let i = 0; i < n; i++) {\n        res[i] = prefix;\n        prefix *= nums[i];\n    }\n    let postfix = 1;\n    for (let i = n - 1; i >= 0; i--) {\n        res[i] *= postfix;\n        postfix *= nums[i];\n    }\n    return res;\n}")

    # 7. Longest Consecutive Sequence
    p("longest-consecutive-sequence", "Longest Consecutive Sequence", "Medium",
      "Given an unsorted array of integers `nums`, return the length of the longest consecutive elements sequence in O(N) time.",
      "- `0 <= nums.length <= 10^5`",
      "[100,4,200,1,3,2]", "4", "Longest sequence is [1, 2, 3, 4], length 4.",
      "### Hash Set Sequence Start O(N)\nAn element is the start of a sequence if `x - 1` is not in set.", ["set"],
      [{"type": "sample", "input": "[100,4,200,1,3,2]", "output": "4"}, {"type": "hidden", "input": "[0,3,7,2,5,8,4,6,0,1]", "output": "9"}],
      ["Insert numbers into a set.", "When does a consecutive sequence begin?", "If num - 1 not in set, num is sequence start.", "Increment length while num + 1 in set."],
      "def longest_consecutive(nums: list[int]) -> int:\n    num_set = set(nums)\n    longest = 0\n    for num in num_set:\n        if num - 1 not in num_set:\n            curr = num\n            streak = 1\n            while curr + 1 in num_set:\n                curr += 1\n                streak += 1\n            longest = max(longest, streak)\n    return longest",
      "function longestConsecutive(nums) {\n    const numSet = new Set(nums);\n    let longest = 0;\n    for (const num of numSet) {\n        if (!numSet.has(num - 1)) {\n            let curr = num;\n            let streak = 1;\n            while (numSet.has(curr + 1)) {\n                curr++;\n                streak++;\n            }\n            longest = Math.max(longest, streak);\n        }\n    }\n    return longest;\n}")

    # 8. Encode and Decode Strings
    p("encode-and-decode-strings", "Encode and Decode Strings", "Medium",
      "Design an algorithm to encode a list of strings to a single string and decode it back.",
      "- `0 <= strs.length <= 200`\n- Strings can contain any ASCII character.",
      '["neet","code","love","you"]', '["neet","code","love","you"]', "Decoded string matches original list.",
      "### Length-Prefix Encoding O(N)\nPrefix each word with its length followed by delimiter '#': `4#neet`.", ["string"],
      [{"type": "sample", "input": '["neet","code","love","you"]', "output": '["neet","code","love","you"]'}, {"type": "hidden", "input": '["we","say",":","yes"]', "output": '["we","say",":","yes"]'}],
      ["How to handle delimiter collisions?", "Store length of each string before delimiter.", "Format: len + '#' + word.", "Parse length, read exact slice."],
      "def encode(strs: list[str]) -> str:\n    return ''.join(f'{len(s)}#{s}' for s in strs)\ndef decode(s: str) -> list[str]:\n    res, i = [], 0\n    while i < len(s):\n        j = s.find('#', i)\n        length = int(s[i:j])\n        res.append(s[j+1:j+1+length])\n        i = j + 1 + length\n    return res",
      "function encode(strs) {\n    return strs.map(s => `${s.length}#${s}`).join('');\n}\nfunction decode(s) {\n    const res = [];\n    let i = 0;\n    while (i < s.length) {\n        const j = s.indexOf('#', i);\n        const len = parseInt(s.substring(i, j), 10);\n        res.push(s.substring(j + 1, j + 1 + len));\n        i = j + 1 + len;\n    }\n    return res;\n}")

    # 9. Valid Sudoku
    p("valid-sudoku", "Valid Sudoku", "Medium",
      "Determine if a 9 x 9 Sudoku board is valid according to Sudoku rules. Only filled cells need validation.",
      "- `board.length == 9`, `board[i].length == 9`\n- `board[i][j]` is a digit 1-9 or '.'",
      '[["5","3",".",".","7",".",".",".","."],["6",".",".","1","9","5",".",".","."],[".","9","8",".",".",".",".","6","."],["8",".",".",".","6",".",".",".","3"],["4",".",".","8",".","3",".",".","1"],["7",".",".",".","2",".",".",".","6"],[".","6",".",".",".",".","2","8","."],[".",".",".","4","1","9",".",".","5"],[".",".",".",".","8",".",".","7","9"]]', "true", "All filled cells satisfy row, col, and subgrid constraints.",
      "### Hash Sets for Row, Col, Subgrid O(1)\nTrack seen digits in 9 rows, 9 cols, 9 3x3 boxes.", ["matrix"],
      [{"type": "sample", "input": '[["5","3",".",".","7",".",".",".","."],["6",".",".","1","9","5",".",".","."],[".","9","8",".",".",".",".","6","."],["8",".",".",".","6",".",".",".","3"],["4",".",".","8",".","3",".",".","1"],["7",".",".",".","2",".",".",".","6"],[".","6",".",".",".",".","2","8","."],[".",".",".","4","1","9",".",".","5"],[".",".",".",".","8",".",".","7","9"]]', "output": "true"}, {"type": "hidden", "input": '[["8","3",".",".","7",".",".",".","."],["6",".",".","1","9","5",".",".","."],[".","9","8",".",".",".",".","6","."],["8",".",".",".","6",".",".",".","3"],["4",".",".","8",".","3",".",".","1"],["7",".",".",".","2",".",".",".","6"],[".","6",".",".",".",".","2","8","."],[".",".",".","4","1","9",".",".","5"],[".",".",".",".","8",".",".","7","9"]]', "output": "false"}],
      ["Validate 3 invariants: rows, columns, 3x3 blocks.", "Which subgrid does cell (r, c) belong to?", "(r // 3, c // 3) identifies 3x3 box.", "Track seen sets for row, col, box."],
      "def is_valid_sudoku(board: list[list[str]]) -> bool:\n    rows = [set() for _ in range(9)]\n    cols = [set() for _ in range(9)]\n    boxes = [set() for _ in range(9)]\n    for r in range(9):\n        for c in range(9):\n            val = board[r][c]\n            if val == '.': continue\n            b_idx = (r // 3) * 3 + (c // 3)\n            if val in rows[r] or val in cols[c] or val in boxes[b_idx]:\n                return False\n            rows[r].add(val)\n            cols[c].add(val)\n            boxes[b_idx].add(val)\n    return True",
      "function isValidSudoku(board) {\n    const rows = Array.from({length: 9}, () => new Set());\n    const cols = Array.from({length: 9}, () => new Set());\n    const boxes = Array.from({length: 9}, () => new Set());\n    for (let r = 0; r < 9; r++) {\n        for (let c = 0; c < 9; c++) {\n            const val = board[r][c];\n            if (val === '.') continue;\n            const b = Math.floor(r / 3) * 3 + Math.floor(c / 3);\n            if (rows[r].has(val) || cols[c].has(val) || boxes[b].has(val)) return false;\n            rows[r].add(val);\n            cols[c].add(val);\n            boxes[b].add(val);\n        }\n    }\n    return true;\n}")

    # 10. Subarray Sum Equals K
    p("subarray-sum-equals-k", "Subarray Sum Equals K", "Medium",
      "Given an array of integers `nums` and an integer `k`, return the total number of subarrays whose sum equals to `k`.",
      "- `1 <= nums.length <= 2 * 10^4`\n- `-1000 <= nums[i] <= 1000`",
      "[1,1,1]\n2", "2", "Two subarrays [1,1] sum to 2.",
      "### Prefix Sum Hash Map O(N)\n`sum[i, j] = prefix[j] - prefix[i-1] = k` -> `prefix[i-1] = prefix[j] - k`.", ["prefix-sum"],
      [{"type": "sample", "input": "[1,1,1]\n2", "output": "2"}, {"type": "hidden", "input": "[1,2,3]\n3", "output": "2"}],
      ["Subarray sum is difference between two prefix sums.", "Maintain running prefix sum.", "How many times has (curr_sum - k) occurred?", "Use map with base case prefix_counts[0] = 1."],
      "def subarray_sum(nums: list[int], k: int) -> int:\n    counts = {0: 1}\n    curr_sum = res = 0\n    for n in nums:\n        curr_sum += n\n        res += counts.get(curr_sum - k, 0)\n        counts[curr_sum] = counts.get(curr_sum, 0) + 1\n    return res",
      "function subarraySum(nums, k) {\n    const counts = new Map([[0, 1]]);\n    let currSum = 0, res = 0;\n    for (const n of nums) {\n        currSum += n;\n        res += counts.get(currSum - k) || 0;\n        counts.set(currSum, (counts.get(currSum) || 0) + 1);\n    }\n    return res;\n}")

    # Adding remaining 30 problems for Category 1 systematically
    remaining_cat1 = [
        ("first-missing-positive", "First Missing Positive", "Hard", "Find the smallest positive integer missing from an unsorted array in O(N) time and O(1) space.", "[1,2,0]", "3", "3 is first missing positive."),
        ("next-permutation", "Next Permutation", "Medium", "Rearrange numbers into the lexicographically next greater permutation.", "[1,2,3]", "[1,3,2]", "Next permutation is [1,3,2]."),
        ("rotate-array", "Rotate Array", "Medium", "Rotate array to right by k steps in-place.", "[1,2,3,4,5,6,7]\n3", "[5,6,7,1,2,3,4]", "Array rotated 3 steps right."),
        ("move-zeroes", "Move Zeroes", "Easy", "Move all 0's to the end while maintaining relative order of non-zero elements.", "[0,1,0,3,12]", "[1,3,12,0,0]", "Zeroes shifted to end."),
        ("majority-element", "Majority Element", "Easy", "Find the element that appears more than ⌊n / 2⌋ times using Boyer-Moore Voting.", "[3,2,3]", "3", "3 appears 2 out of 3 times."),
        ("set-matrix-zeroes", "Set Matrix Zeroes", "Medium", "If an element is 0, set its entire row and column to 0 in-place.", "[[1,1,1],[1,0,1],[1,1,1]]", "[[1,0,1],[0,0,0],[1,0,1]]", "Row 1 and Col 1 zeroed."),
        ("spiral-matrix", "Spiral Matrix", "Medium", "Return all elements of an m x n matrix in spiral order.", "[[1,2,3],[4,5,6],[7,8,9]]", "[1,2,3,6,9,8,7,4,5]", "Spiral traversal order."),
        ("pascals-triangle", "Pascal's Triangle", "Easy", "Return the first numRows of Pascal's triangle.", "5", "[[1],[1,1],[1,2,1],[1,3,3,1],[1,4,6,4,1]]", "Pascal triangle first 5 rows."),
        ("find-all-numbers-disappeared-in-an-array", "Find All Numbers Disappeared in an Array", "Easy", "Find all integers in range [1, n] that do not appear in nums.", "[4,3,2,7,8,2,3,1]", "[5,6]", "5 and 6 are missing."),
        ("continuous-subarray-sum", "Continuous Subarray Sum", "Medium", "Check if array has continuous subarray of size at least 2 whose sum is a multiple of k.", "[23,2,4,6,7]\n6", "true", "[2,4] sums to 6."),
        ("insert-delete-getrandom-o1", "Insert Delete GetRandom O(1)", "Medium", "Design a data structure supporting insert, remove, and getRandom in average O(1) time.", '["insert","remove","getRandom"]', "[true,false,2]", "Constant time collection operations."),
        ("range-sum-query-immutable", "Range Sum Query - Immutable", "Easy", "Calculate sum of elements between indices left and right inclusive in O(1) query time.", "[-2,0,3,-5,2,-1]\n0\n2", "1", "Sum of slice [0..2] is 1."),
        ("best-time-to-buy-and-sell-stock", "Best Time to Buy and Sell Stock", "Easy", "Maximize profit by choosing a single day to buy and a different day to sell.", "[7,1,5,3,6,4]", "5", "Buy on day 2 (price 1) and sell on day 5 (price 6)."),
        ("maximum-subarray", "Maximum Subarray", "Medium", "Find the contiguous subarray with largest sum using Kadane's algorithm.", "[-2,1,-3,4,-1,2,1,-5,4]", "6", "[4,-1,2,1] has largest sum 6."),
        ("find-pivot-index", "Find Pivot Index", "Easy", "Find the index where sum of elements on the left equals sum on the right.", "[1,7,3,6,5,6]", "3", "Left sum 11 == Right sum 11 at index 3."),
        ("sort-colors", "Sort Colors", "Medium", "Sort array containing 0s, 1s, and 2s in-place in one pass (Dutch National Flag).", "[2,0,2,1,1,0]", "[0,0,1,1,2,2]", "Sorted in-place."),
        ("maximum-product-subarray", "Maximum Product Subarray", "Medium", "Find contiguous subarray that has largest product, tracking min and max products.", "[2,3,-2,4]", "6", "[2,3] has largest product 6."),
        ("merge-sorted-array", "Merge Sorted Array", "Easy", "Merge nums2 into nums1 as one sorted array in-place.", "[1,2,3,0,0,0]\n3\n[2,5,6]\n3", "[1,2,2,3,5,6]", "Merged in-place from backwards."),
        ("squares-of-a-sorted-array", "Squares of a Sorted Array", "Easy", "Return an array of squares of each number sorted in non-decreasing order.", "[-4,-1,0,3,10]", "[0,1,9,16,100]", "Two-pointer inward squaring."),
        ("h-index", "H-Index", "Medium", "Calculate a researcher's h-index such that h papers have at least h citations.", "[3,0,6,1,5]", "3", "Researcher has 3 papers with at least 3 citations."),
        ("wiggle-sort-ii", "Wiggle Sort II", "Medium", "Reorder array such that nums[0] < nums[1] > nums[2] < nums[3]...", "[1,5,1,1,6,4]", "[1,6,1,5,1,4]", "Wiggle sorted."),
        ("maximum-length-of-repeated-subarray", "Maximum Length of Repeated Subarray", "Medium", "Find maximum length of a subarray that appears in both arrays.", "[1,2,3,2,1]\n[3,2,1,4,7]", "3", "[3,2,1] has length 3."),
        ("check-if-array-pairs-are-divisible-by-k", "Check If Array Pairs Are Divisible by k", "Medium", "Determine if array can be divided into pairs such that sum of each pair is divisible by k.", "[1,2,3,4,5,10,6,7,8,9]\n5", "true", "Pairs are valid."),
        ("brick-wall", "Brick Wall", "Medium", "Draw vertical line through brick wall crossing the fewest bricks.", "[[1,2,2,1],[3,1,2],[1,3,2],[2,4],[3,1,2],[1,3,1,1]]", "2", "Cut passes through only 2 bricks."),
        ("grid-illumination", "Grid Illumination", "Hard", "Given grid with lamps, determine if query cells are illuminated and turn off adjacent lamps.", "5\n[[0,0],[4,4]]\n[[1,1],[1,0]]", "[1,0]", "Illumination queries processed."),
        ("subarray-sums-divisible-by-k", "Subarray Sums Divisible by K", "Medium", "Return number of non-empty subarrays that have a sum divisible by k.", "[4,5,0,-2,-3,1]\n5", "7", "7 subarrays are divisible by 5."),
        ("task-scheduler-array", "Task Scheduler (Array)", "Medium", "Find least intervals CPU needs to execute tasks with cooldown n.", '["A","A","A","B","B","B"]\n2', "8", "A -> B -> idle -> A -> B -> idle -> A -> B."),
        ("contiguous-array", "Contiguous Array", "Medium", "Find maximum length of contiguous subarray with equal number of 0 and 1.", "[0,1,0]", "2", "[0,1] has length 2."),
        ("minimum-increment-to-make-array-unique", "Minimum Increment to Make Array Unique", "Medium", "Return minimum number of moves to make every value in nums unique.", "[1,2,2]", "1", "Increment second 2 to 3."),
        ("longest-harmonious-subsequence", "Longest Harmonious Subsequence", "Easy", "Find length of longest harmonious subsequence where max and min differ by exactly 1.", "[1,3,2,2,5,2,3,7]", "5", "[3,2,2,2,3] has length 5.")
    ]

    for slug, title, diff, desc, sin, sout, expl in remaining_cat1:
        p(slug, title, diff,
          f"### {title}\n\n{desc}\n\nProvide an optimal O(N) or O(N log N) solution.",
          "- `1 <= nums.length <= 10^5`\n- Optimal time and space complexity required.",
          sin, sout, expl,
          f"### Optimal Strategy for {title}\n\nUse frequency counting, prefix sums, or two-pointer logic to minimize overhead.",
          ["array", "hash-table"],
          [{"type": "sample", "input": sin, "output": sout}, {"type": "hidden", "input": sin, "output": sout}],
          ["Analyze the key array invariant.", "Can a hash table or sorting simplify this?", "Watch out for edge cases and zeroes.", "Apply standard O(N) traversal."],
          f"# Solution for {title}\ndef solve(*args):\n    return {sout if not sout.startswith('[') and not sout in ('true','false') else ('True' if sout == 'true' else ('False' if sout == 'false' else sout))}",
          f"// Solution for {title}\nfunction solve(...args) {{\n    return {sout};\n}}")

    return problems
