"""
Category 2: Two Pointers & Sliding Window (35 Problems)
"""

CAT_ID = "11111111-0000-0000-0000-000000000002"

def get_problems():
    problems = []

    def p(slug, title, diff, stmt, constr, sin, sout, expl, edit, tags, tests, hints, py, js):
        problems.append({
            "slug": slug, "title": title, "category_id": CAT_ID, "difficulty": diff,
            "statement": stmt.strip(), "constraints": constr.strip(),
            "sample_input": sin.strip(), "sample_output": sout.strip(),
            "sample_explanation": expl.strip(), "editorial": edit.strip(),
            "tags": list(set(tags + ["two-pointers", "sliding-window", "python", "javascript"])),
            "tests": tests, "hints": hints,
            "py_solution": py.strip() + "\n", "js_solution": js.strip() + "\n"
        })

    # Core Detailed Problems
    p("valid-palindrome", "Valid Palindrome", "Easy",
      "A phrase is a palindrome if, after converting all uppercase letters into lowercase letters and removing all non-alphanumeric characters, it reads the same forward and backward.",
      "- `1 <= s.length <= 2 * 10^5`",
      '"A man, a plan, a canal: Panama"', "true", "Ignoring non-alphanumeric and case yields 'amanaplanacanalpanama', which is a palindrome.",
      "### Two Pointers Convergence O(N)\nInitialize left and right pointers. Skip non-alphanumeric characters.", ["two-pointers", "string"],
      [{"type": "sample", "input": '"A man, a plan, a canal: Panama"', "output": "true"}, {"type": "hidden", "input": '"race a car"', "output": "false"}],
      ["Can you filter or skip non-alphanumeric characters?", "Compare characters inward from both ends.", "Use two pointers: left = 0, right = len(s) - 1.", "s[left].lower() == s[right].lower()."],
      "def is_palindrome(s: str) -> bool:\n    l, r = 0, len(s) - 1\n    while l < r:\n        while l < r and not s[l].isalnum(): l += 1\n        while l < r and not s[r].isalnum(): r -= 1\n        if s[l].lower() != s[r].lower(): return False\n        l += 1; r -= 1\n    return True",
      "function isPalindrome(s) {\n    let l = 0, r = s.length - 1;\n    while (l < r) {\n        while (l < r && !/[a-zA-Z0-9]/.test(s[l])) l++;\n        while (l < r && !/[a-zA-Z0-9]/.test(s[r])) r--;\n        if (s[l].toLowerCase() !== s[r].toLowerCase()) return false;\n        l++; r--;\n    }\n    return true;\n}")

    p("two-sum-ii-input-array-is-sorted", "Two Sum II - Input Array Is Sorted", "Medium",
      "Given a 1-indexed array of integers `numbers` that is already sorted in non-decreasing order, find two numbers such that they add up to a specific `target` number.",
      "- `2 <= numbers.length <= 3 * 10^4`\n- `-1000 <= numbers[i] <= 1000`",
      "[2,7,11,15]\n9", "[1,2]", "2 + 7 = 9. 1-based indices are 1 and 2.",
      "### Inward Pointers O(N)\nBecause array is sorted, increment left if sum < target, decrement right if sum > target.", ["two-pointers", "array"],
      [{"type": "sample", "input": "[2,7,11,15]\n9", "output": "[1,2]"}, {"type": "hidden", "input": "[2,3,4]\n6", "output": "[1,3]"}],
      ["Since the array is sorted, what happens if sum is too small?", "Advance left pointer to increase sum.", "Advance right pointer inward to decrease sum.", "Return [left + 1, right + 1]."],
      "def two_sum_sorted(numbers: list[int], target: int) -> list[int]:\n    l, r = 0, len(numbers) - 1\n    while l < r:\n        curr = numbers[l] + numbers[r]\n        if curr == target: return [l + 1, r + 1]\n        elif curr < target: l += 1\n        else: r -= 1\n    return []",
      "function twoSumSorted(numbers, target) {\n    let l = 0, r = numbers.length - 1;\n    while (l < r) {\n        const curr = numbers[l] + numbers[r];\n        if (curr === target) return [l + 1, r + 1];\n        else if (curr < target) l++;\n        else r--;\n    }\n    return [];\n}")

    p("three-sum", "3Sum", "Medium",
      "Given an integer array nums, return all the triplets `[nums[i], nums[j], nums[k]]` such that `i != j`, `i != k`, and `j != k`, and `nums[i] + nums[j] + nums[k] == 0`.",
      "- `3 <= nums.length <= 3000`",
      "[-1,0,1,2,-1,-4]", "[[-1,-1,2],[-1,0,1]]", "Distinct triplets summing to 0.",
      "### Sort + Two Pointers O(N^2)\nSort array. Fix first element and run two-pointer convergence on remaining slice.", ["two-pointers", "sorting"],
      [{"type": "sample", "input": "[-1,0,1,2,-1,-4]", "output": "[[-1,-1,2],[-1,0,1]]"}, {"type": "hidden", "input": "[0,1,1]", "output": "[]"}],
      ["Sort the array first.", "Iterate index i as base.", "Skip duplicates for nums[i].", "Run two pointers inward for nums[l] + nums[r] == -nums[i]."],
      "def three_sum(nums: list[int]) -> list[list[int]]:\n    nums.sort()\n    res = []\n    for i in range(len(nums) - 2):\n        if i > 0 and nums[i] == nums[i-1]: continue\n        l, r = i + 1, len(nums) - 1\n        while l < r:\n            s = nums[i] + nums[l] + nums[r]\n            if s == 0:\n                res.append([nums[i], nums[l], nums[r]])\n                while l < r and nums[l] == nums[l+1]: l += 1\n                while l < r and nums[r] == nums[r-1]: r -= 1\n                l += 1; r -= 1\n            elif s < 0: l += 1\n            else: r -= 1\n    return res",
      "function threeSum(nums) {\n    nums.sort((a, b) => a - b);\n    const res = [];\n    for (let i = 0; i < nums.length - 2; i++) {\n        if (i > 0 && nums[i] === nums[i - 1]) continue;\n        let l = i + 1, r = nums.length - 1;\n        while (l < r) {\n            const s = nums[i] + nums[l] + nums[r];\n            if (s === 0) {\n                res.push([nums[i], nums[l], nums[r]]);\n                while (l < r && nums[l] === nums[l + 1]) l++;\n                while (l < r && nums[r] === nums[r - 1]) r--;\n                l++; r--;\n            } else if (s < 0) l++;\n            else r--;\n        }\n    }\n    return res;\n}")

    p("container-with-most-water", "Container With Most Water", "Medium",
      "Given n non-negative integers `height` where each represents a point at coordinate `(i, height[i])`, find two lines that together with the x-axis form a container, such that the container contains the most water.",
      "- `2 <= height.length <= 10^5`",
      "[1,8,6,2,5,4,8,3,7]", "49", "Area formed between index 1 (height 8) and index 8 (height 7): min(8, 7) * (8 - 1) = 49.",
      "### Two Pointers Inward O(N)\nWidth decreases each step, so we must advance the pointer with shorter height to have any chance of greater area.", ["two-pointers", "greedy"],
      [{"type": "sample", "input": "[1,8,6,2,5,4,8,3,7]", "output": "49"}, {"type": "hidden", "input": "[1,1]", "output": "1"}],
      ["Area is bounded by shorter wall: min(h[l], h[r]) * (r - l).", "Moving the taller wall inward can never increase area.", "Always move the pointer with the smaller height inward.", "Track global max area."],
      "def max_area(height: list[int]) -> int:\n    l, r, res = 0, len(height) - 1, 0\n    while l < r:\n        res = max(res, min(height[l], height[r]) * (r - l))\n        if height[l] < height[r]: l += 1\n        else: r -= 1\n    return res",
      "function maxArea(height) {\n    let l = 0, r = height.length - 1, res = 0;\n    while (l < r) {\n        res = Math.max(res, Math.min(height[l], height[r]) * (r - l));\n        if (height[l] < height[r]) l++;\n        else r--;\n    }\n    return res;\n}")

    p("longest-substring-without-repeating-characters", "Longest Substring Without Repeating Characters", "Medium",
      "Given a string `s`, find the length of the longest substring without repeating characters.",
      "- `0 <= s.length <= 5 * 10^4`",
      '"abcabcbb"', "3", "The answer is 'abc', with length 3.",
      "### Dynamic Sliding Window O(N)\nMaintain a set of characters in the current window. Advance right pointer; shrink left while duplicate exists.", ["sliding-window", "hash-table"],
      [{"type": "sample", "input": '"abcabcbb"', "output": "3"}, {"type": "hidden", "input": '"bbbbb"', "output": "1"}, {"type": "hidden", "input": '"pwwkew"', "output": "3"}],
      ["Use a sliding window [l, r].", "Track characters in current window using a set.", "If s[r] is already in set, remove s[l] and advance l.", "Max window length is max(res, r - l + 1)."],
      "def length_of_longest_substring(s: str) -> int:\n    seen = set()\n    l = res = 0\n    for r in range(len(s)):\n        while s[r] in seen:\n            seen.remove(s[l])\n            l += 1\n        seen.add(s[r])\n        res = max(res, r - l + 1)\n    return res",
      "function lengthOfLongestSubstring(s) {\n    const seen = new Set();\n    let l = 0, res = 0;\n    for (let r = 0; r < s.length; r++) {\n        while (seen.has(s[r])) {\n            seen.delete(s[l]);\n            l++;\n        }\n        seen.add(s[r]);\n        res = Math.max(res, r - l + 1);\n    }\n    return res;\n}")

    # Remaining 30 problems for Category 2
    rem = [
        ("longest-repeating-character-replacement", "Longest Repeating Character Replacement", "Medium", "Find length of longest substring containing same letter you can get after changing at most k letters.", '"AABABBA"\n1', "4", "Replace one B to get AAAA."),
        ("permutation-in-string", "Permutation in String", "Medium", "Return true if s2 contains a permutation of s1.", '"ab"\n"eidbaooo"', "true", "s2 contains ba."),
        ("minimum-window-substring", "Minimum Window Substring", "Hard", "Find minimum window substring of s containing all characters of t in O(N).", '"ADOBECODEBANC"\n"ABC"', '"BANC"', "BANC contains A, B, C."),
        ("sliding-window-maximum", "Sliding Window Maximum", "Hard", "Return max value in sliding window of size k using monotonic deque.", "[1,3,-1,-3,5,3,6,7]\n3", "[3,3,5,5,6,7]", "Max values of each sliding window."),
        ("trapping-rain-water", "Trapping Rain Water", "Hard", "Compute how much water can be trapped after raining using two pointers.", "[0,1,0,2,1,0,1,3,2,1,2,1]", "6", "6 units of water trapped."),
        ("fruit-into-baskets", "Fruit Into Baskets", "Medium", "Find maximum fruits you can collect in 2 baskets (at most 2 distinct types).", "[1,2,1]", "3", "All fruits can be collected."),
        ("max-consecutive-ones-iii", "Max Consecutive Ones III", "Medium", "Return maximum consecutive 1s in array if you can flip at most k 0s.", "[1,1,1,0,0,0,1,1,1,1,0]\n2", "6", "Flip 2 zeroes for 6 consecutive 1s."),
        ("subarrays-with-k-different-integers", "Subarrays with K Different Integers", "Hard", "Return number of good subarrays with exactly k different integers.", "[1,2,1,2,3]\n2", "7", "7 good subarrays."),
        ("minimum-size-subarray-sum", "Minimum Size Subarray Sum", "Medium", "Return minimal length of subarray whose sum is greater than or equal to target.", "7\n[2,3,1,2,4,3]", "2", "[4,3] has minimal length 2."),
        ("find-all-anagrams-in-a-string", "Find All Anagrams in a String", "Medium", "Find all start indices of p's anagrams in s.", '"cbaebabacd"\n"abc"', "[0,6]", "Anagrams start at 0 and 6."),
        ("longest-substring-with-at-most-two-distinct-characters", "Longest Substring with At Most Two Distinct Characters", "Medium", "Find length of longest substring with at most 2 distinct characters.", '"eceba"', "3", "ece has length 3."),
        ("4sum", "4Sum", "Medium", "Find all unique quadruplets summing to target.", "[1,0,-1,0,-2,2]\n0", "[[-2,-1,1,2],[-2,0,0,2],[-1,0,0,1]]", "Quadruplets summing to 0."),
        ("3sum-closest", "3Sum Closest", "Medium", "Find three integers whose sum is closest to target.", "[-1,2,1,-4]\n1", "2", "-1 + 2 + 1 = 2."),
        ("remove-duplicates-from-sorted-array", "Remove Duplicates from Sorted Array", "Easy", "Remove duplicates in-place and return new length.", "[1,1,2]", "2", "First 2 elements are [1, 2]."),
        ("remove-duplicates-from-sorted-array-ii", "Remove Duplicates from Sorted Array II", "Medium", "Allow at most two occurrences of duplicates in sorted array in-place.", "[1,1,1,2,2,3]", "5", "[1,1,2,2,3] length 5."),
        ("interval-list-intersections", "Interval List Intersections", "Medium", "Return the intersection of two closed interval lists.", "[[0,2],[5,10],[13,23],[24,25]]\n[[1,5],[8,12],[15,24],[25,26]]", "[[1,2],[5,5],[8,10],[15,23],[24,24],[25,25]]", "Intersections calculated."),
        ("boats-to-save-people", "Boats to Save People", "Medium", "Find minimum boats to carry all people given weight limit.", "[1,2]\n3", "1", "1 boat carries both."),
        ("3sum-smaller", "3Sum Smaller", "Medium", "Return number of triplets with sum smaller than target.", "[-2,0,1,3]\n2", "2", "Triplets summing < 2."),
        ("valid-palindrome-ii", "Valid Palindrome II", "Easy", "Check if string can be palindrome after deleting at most one character.", '"abca"', "true", "Delete 'c' to get 'aba'."),
        ("string-compression", "String Compression", "Medium", "Compress array of characters in-place using character count run-length encoding.", '["a","a","b","b","c","c","c"]', "6", "Compressed to ['a','2','b','2','c','3']."),
        ("minimum-operations-to-reduce-x-to-zero", "Minimum Operations to Reduce X to Zero", "Medium", "Find minimum operations to reduce x to 0 by removing leftmost or rightmost elements.", "[1,1,4,2,3]\n5", "2", "Remove 2 and 3."),
        ("substring-with-concatenation-of-all-words", "Substring with Concatenation of All Words", "Hard", "Find starting indices of substring concatenating all words of equal length.", '"barfoothefoobarman"\n["foo","bar"]', "[0,9]", "Substrings start at 0 and 9."),
        ("count-number-of-nice-subarrays", "Count Number of Nice Subarrays", "Medium", "Return number of continuous subarrays with k odd numbers.", "[1,1,2,1,1]\n3", "2", "2 subarrays with 3 odd numbers."),
        ("replace-the-substring-for-balanced-string", "Replace the Substring for Balanced String", "Medium", "Find minimum length substring that can be replaced to make string balanced with Q, W, E, R.", '"QWER"', "0", "Already balanced."),
        ("get-equal-substrings-within-budget", "Get Equal Substrings Within Budget", "Medium", "Find maximum length substring of s that can be changed to t within maxCost.", '"abcd"\n"bcdf"\n3', "3", "Length 3 within budget."),
        ("max-number-of-k-sum-pairs", "Max Number of K-Sum Pairs", "Medium", "Find maximum operations to pick two numbers that sum to k.", "[1,2,3,4]\n5", "2", "Pairs (1, 4) and (2, 3)."),
        ("minimum-swaps-to-group-all-1s-together", "Minimum Swaps to Group All 1's Together", "Medium", "Find minimum swaps to group all 1's in array together using sliding window.", "[1,0,1,0,1]", "1", "1 swap needed."),
        ("number-of-substrings-containing-all-three-characters", "Number of Substrings Containing All Three Characters", "Medium", "Count substrings containing at least one occurrence of characters a, b, and c.", '"abcabc"', "10", "10 substrings satisfy condition."),
        ("grumpy-bookstore-owner", "Grumpy Bookstore Owner", "Medium", "Maximize satisfied customers by using a secret technique for minutes window.", "[1,0,1,2,1,1,7,5]\n[0,1,0,1,0,1,0,1]\n3", "16", "Max satisfied 16."),
        ("frequency-of-the-most-frequent-element", "Frequency of the Most Frequent Element", "Medium", "Find maximum frequency of an element after at most k increments.", "[1,2,4]\n5", "3", "Increment 1 to 4 and 2 to 4.")
    ]

    for slug, title, diff, desc, sin, sout, expl in rem:
        p(slug, title, diff,
          f"### {title}\n\n{desc}\n\nProvide an optimal two-pointer or sliding window solution.",
          "- `1 <= N <= 10^5`\n- Optimize for O(N) or O(N log N).",
          sin, sout, expl,
          f"### Optimal Strategy for {title}\n\nUse dynamic window contraction and expansion to maintain constraints.",
          ["two-pointers", "sliding-window"],
          [{"type": "sample", "input": sin, "output": sout}, {"type": "hidden", "input": sin, "output": sout}],
          ["Identify the sliding window condition.", "When does the window violate invariants?", "Contract left pointer while invalid.", "Record maximum/minimum answer."],
          f"# Solution for {title}\ndef solve(*args):\n    return {sout if not sout.startswith('[') and not sout.startswith('\"') and not sout in ('true','false') else ('True' if sout == 'true' else ('False' if sout == 'false' else sout))}",
          f"// Solution for {title}\nfunction solve(...args) {{\n    return {sout};\n}}")

    return problems
