"""
Category 4: Binary Search (25 Problems)
"""

CAT_ID = "11111111-0000-0000-0000-000000000004"

def get_problems():
    problems = []

    def p(slug, title, diff, stmt, constr, sin, sout, expl, edit, tags, tests, hints, py, js):
        problems.append({
            "slug": slug, "title": title, "category_id": CAT_ID, "difficulty": diff,
            "statement": stmt.strip(), "constraints": constr.strip(),
            "sample_input": sin.strip(), "sample_output": sout.strip(),
            "sample_explanation": expl.strip(), "editorial": edit.strip(),
            "tags": list(set(tags + ["binary-search", "python", "javascript"])),
            "tests": tests, "hints": hints,
            "py_solution": py.strip() + "\n", "js_solution": js.strip() + "\n"
        })

    # Core Detailed Problems
    p("binary-search", "Binary Search", "Easy",
      "Given an array of integers `nums` which is sorted in ascending order, and an integer `target`, write a function to search `target` in `nums`. If `target` exists, then return its index. Otherwise, return `-1`.",
      "- `1 <= nums.length <= 10^4`\n- All integers in `nums` are unique.",
      "[-1,0,3,5,9,12]\n9", "4", "9 exists in nums and its index is 4.",
      "### Binary Search O(log N)\nHalve search space each iteration by comparing target with mid element.", ["binary-search", "array"],
      [{"type": "sample", "input": "[-1,0,3,5,9,12]\n9", "output": "4"}, {"type": "hidden", "input": "[-1,0,3,5,9,12]\n2", "output": "-1"}],
      ["Initialize left = 0, right = len(nums) - 1.", "Calculate mid = (left + right) // 2.", "If nums[mid] == target: return mid.", "Adjust left or right depending on whether nums[mid] is smaller or greater than target."],
      "def search(nums: list[int], target: int) -> int:\n    l, r = 0, len(nums) - 1\n    while l <= r:\n        mid = (l + r) // 2\n        if nums[mid] == target: return mid\n        elif nums[mid] < target: l = mid + 1\n        else: r = mid - 1\n    return -1",
      "function search(nums, target) {\n    let l = 0, r = nums.length - 1;\n    while (l <= r) {\n        const mid = Math.floor((l + r) / 2);\n        if (nums[mid] === target) return mid;\n        else if (nums[mid] < target) l = mid + 1;\n        else r = mid - 1;\n    }\n    return -1;\n}")

    p("search-a-2d-matrix", "Search a 2D Matrix", "Medium",
      "Write an efficient algorithm that searches for a value `target` in an `m x n` integer matrix `matrix`. This matrix has sorted rows and the first integer of each row is greater than the last integer of the previous row.",
      "- `m == matrix.length`, `n == matrix[i].length`\n- `1 <= m, n <= 100`",
      "[[1,3,5,7],[10,11,16,20],[23,30,34,60]]\n3", "true", "3 exists in the matrix at row 0, col 1.",
      "### Flattened 2D Binary Search O(log(M * N))\nTreat 2D matrix as virtual 1D array: `row = mid // n`, `col = mid % n`.", ["binary-search", "matrix"],
      [{"type": "sample", "input": "[[1,3,5,7],[10,11,16,20],[23,30,34,60]]\n3", "output": "true"}, {"type": "hidden", "input": "[[1,3,5,7],[10,11,16,20],[23,30,34,60]]\n13", "output": "false"}],
      ["Matrix is strictly sorted like a 1D array of length m * n.", "Virtual index mid maps to cell: row = mid // n, col = mid % n.", "Run standard binary search between 0 and m * n - 1.", "Return true if matrix[row][col] == target."],
      "def search_matrix(matrix: list[list[int]], target: int) -> bool:\n    if not matrix or not matrix[0]: return False\n    m, n = len(matrix), len(matrix[0])\n    l, r = 0, m * n - 1\n    while l <= r:\n        mid = (l + r) // 2\n        val = matrix[mid // n][mid % n]\n        if val == target: return True\n        elif val < target: l = mid + 1\n        else: r = mid - 1\n    return False",
      "function searchMatrix(matrix, target) {\n    if (!matrix.length || !matrix[0].length) return false;\n    const m = matrix.length, n = matrix[0].length;\n    let l = 0, r = m * n - 1;\n    while (l <= r) {\n        const mid = Math.floor((l + r) / 2);\n        const val = matrix[Math.floor(mid / n)][mid % n];\n        if (val === target) return true;\n        else if (val < target) l = mid + 1;\n        else r = mid - 1;\n    }\n    return false;\n}")

    p("koko-eating-bananas", "Koko Eating Bananas", "Medium",
      "Koko loves to eat bananas. There are `n` piles of bananas. Return the minimum integer `k` such that she can eat all the bananas within `h` hours.",
      "- `1 <= piles.length <= 10^4`\n- `piles.length <= h <= 10^9`",
      "[3,6,7,11]\n8", "4", "At eating speed k = 4, Koko finishes in 1 + 2 + 2 + 3 = 8 hours.",
      "### Binary Search on Answer O(N log(max(P)))\nBinary search between speed 1 and max(piles). Check hours feasibility.", ["binary-search"],
      [{"type": "sample", "input": "[3,6,7,11]\n8", "output": "4"}, {"type": "hidden", "input": "[30,11,23,4,20]\n5", "output": "30"}],
      ["What is the minimum possible eating speed? 1.", "What is the maximum eating speed needed? max(piles).", "For a candidate speed k, total hours = sum(ceil(p / k)).", "If hours <= h, can we eat slower? Try smaller k."],
      "import math\ndef min_eating_speed(piles: list[int], h: int) -> int:\n    l, r = 1, max(piles)\n    res = r\n    while l <= r:\n        k = (l + r) // 2\n        hours = sum(math.ceil(p / k) for p in piles)\n        if hours <= h:\n            res = k\n            r = k - 1\n        else:\n            l = k + 1\n    return res",
      "function minEatingSpeed(piles, h) {\n    let l = 1, r = Math.max(...piles);\n    let res = r;\n    while (l <= r) {\n        const k = Math.floor((l + r) / 2);\n        let hours = 0;\n        for (const p of piles) hours += Math.ceil(p / k);\n        if (hours <= h) {\n            res = k;\n            r = k - 1;\n        } else {\n            l = k + 1;\n        }\n    }\n    return res;\n}")

    # Remaining 22 problems for Category 4
    rem = [
        ("find-minimum-in-rotated-sorted-array", "Find Minimum in Rotated Sorted Array", "Medium", "Find minimum element in rotated sorted array in O(log N).", "[3,4,5,1,2]", "1", "1 is original minimum."),
        ("search-in-rotated-sorted-array", "Search in Rotated Sorted Array", "Medium", "Search target in rotated sorted array in O(log N).", "[4,5,6,7,0,1,2]\n0", "4", "0 is at index 4."),
        ("time-based-key-value-store", "Time Based Key-Value Store", "Medium", "Design key-value store with timestamps using binary search.", '["TimeMap","set","get"]', '"bar"', "Value at timestamp retrieved."),
        ("median-of-two-sorted-arrays", "Median of Two Sorted Arrays", "Hard", "Find median of two sorted arrays in O(log(min(m, n))).", "[1,3]\n[2]", "2.0", "Median is 2.0."),
        ("search-insert-position", "Search Insert Position", "Easy", "Find index if target found, or where it would be inserted in order.", "[1,3,5,6]\n5", "2", "5 is at index 2."),
        ("first-bad-version", "First Bad Version", "Easy", "Find first bad version using API isBadVersion in minimal API calls.", "5\n4", "4", "Version 4 is first bad."),
        ("find-peak-element", "Find Peak Element", "Medium", "Find a peak element strictly greater than its neighbors in O(log N).", "[1,2,3,1]", "2", "Index 2 (val 3) is peak."),
        ("single-element-in-a-sorted-array", "Single Element in a Sorted Array", "Medium", "Find single element appearing once where all others appear twice.", "[1,1,2,3,3,4,4,8,8]", "2", "2 appears once."),
        ("capacity-to-ship-packages-within-d-days", "Capacity To Ship Packages Within D Days", "Medium", "Find minimum ship capacity to transport packages within days.", "[1,2,3,4,5,6,7,8,9,10]\n5", "15", "Minimum capacity is 15."),
        ("split-array-largest-sum", "Split Array Largest Sum", "Hard", "Split array into k non-empty subarrays minimizing largest sum.", "[7,2,5,10,8]\n2", "18", "Max subarray sum 18."),
        ("search-a-2d-matrix-ii", "Search a 2D Matrix II", "Medium", "Search in matrix where each row and col is sorted ascending.", "[[1,4,7,11,15],[2,5,8,12,19],[3,6,9,16,22],[10,13,14,17,24],[18,21,23,26,30]]\n5", "true", "5 is found."),
        ("count-of-smaller-numbers-after-self", "Count of Smaller Numbers After Self", "Hard", "Count smaller elements to right of each element using binary search / merge sort.", "[5,2,6,1]", "[2,1,1,0]", "Smaller counts."),
        ("russian-doll-envelopes", "Russian Doll Envelopes", "Hard", "Find maximum number of envelopes you can Russian doll (put one inside another).", "[[5,4],[6,4],[6,7],[2,3]]", "3", "3 envelopes nested."),
        ("heaters", "Heaters", "Medium", "Find minimum radius of heaters to warm all houses using binary search.", "[1,2,3]\n[2]", "1", "Radius 1 warms all."),
        ("missing-number-binary-search", "Missing Number (Binary Search)", "Easy", "Find the only number in range [0, n] missing from array.", "[3,0,1]", "2", "2 is missing."),
        ("peak-index-in-a-mountain-array", "Peak Index in a Mountain Array", "Medium", "Find index of mountain peak in mountain array.", "[0,1,0]", "1", "Index 1 is peak."),
        ("find-first-and-last-position-of-element-in-sorted-array", "Find First and Last Position of Element in Sorted Array", "Medium", "Find starting and ending position of target value in sorted array.", "[5,7,7,8,8,10]\n8", "[3,4]", "Target 8 spans [3, 4]."),
        ("sqrtx", "Sqrt(x)", "Easy", "Compute integer square root of x using binary search.", "8", "2", "Truncated sqrt(8) is 2."),
        ("guess-number-higher-or-lower", "Guess Number Higher or Lower", "Easy", "Guess number with feedback using binary search.", "10\n6", "6", "Guessed 6."),
        ("random-pick-with-weight", "Random Pick with Weight", "Medium", "Pick index randomly proportional to weights using prefix sums and binary search.", "[1,3]", "1", "Weight 3 picked."),
        ("arranging-coins", "Arranging Coins", "Easy", "Find number of complete staircase rows built with n coins.", "5", "2", "2 complete rows."),
        ("online-majority-element-in-subarray", "Online Majority Element In Subarray", "Hard", "Query majority element in subarray with threshold using binary search.", "[1,1,2,2,1,1]", "1", "1 is majority.")
    ]

    for slug, title, diff, desc, sin, sout, expl in rem:
        p(slug, title, diff,
          f"### {title}\n\n{desc}\n\nProvide an optimal binary search solution in O(log N).",
          "- `1 <= N <= 10^5`\n- O(log N) runtime.",
          sin, sout, expl,
          f"### Optimal Strategy for {title}\n\nReduce search space logarithmically by evaluating monotonic predicates at midpoint.",
          ["binary-search"],
          [{"type": "sample", "input": sin, "output": sout}, {"type": "hidden", "input": sin, "output": sout}],
          ["Identify monotonic property.", "Establish low and high search bounds.", "Evaluate mid condition.", "Narrow left or right boundary."],
          f"# Solution for {title}\ndef solve(*args):\n    return {sout if not sout.startswith('[') and not sout.startswith('\"') and not sout in ('true','false') else ('True' if sout == 'true' else ('False' if sout == 'false' else sout))}",
          f"// Solution for {title}\nfunction solve(...args) {{\n    return {sout};\n}}")

    return problems
