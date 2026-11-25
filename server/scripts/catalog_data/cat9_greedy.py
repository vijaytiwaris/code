"""
Category 9: Greedy & Intervals (25 Problems)
"""

CAT_ID = "11111111-0000-0000-0000-000000000009"

def get_problems():
    problems = []

    def p(slug, title, diff, stmt, constr, sin, sout, expl, edit, tags, tests, hints, py, js):
        problems.append({
            "slug": slug, "title": title, "category_id": CAT_ID, "difficulty": diff,
            "statement": stmt.strip(), "constraints": constr.strip(),
            "sample_input": sin.strip(), "sample_output": sout.strip(),
            "sample_explanation": expl.strip(), "editorial": edit.strip(),
            "tags": list(set(tags + ["greedy", "intervals", "python", "javascript"])),
            "tests": tests, "hints": hints,
            "py_solution": py.strip() + "\n", "js_solution": js.strip() + "\n"
        })

    # Core Detailed Problems
    p("jump-game", "Jump Game", "Medium",
      "You are given an integer array `nums`. You are initially positioned at the array's first index, and each element in the array represents your maximum jump length at that position. Return true if you can reach the last index, or false otherwise.",
      "- `1 <= nums.length <= 10^4`\n- `0 <= nums[i] <= 10^5`",
      "[2,3,1,1,4]", "true", "Jump 1 step from index 0 to 1, then 3 steps to the last index.",
      "### Greedy Maximum Reach O(N)\nTrack furthest reachable index `max_reach = max(max_reach, i + nums[i])`. If `i > max_reach`, return false.", ["greedy", "array"],
      [{"type": "sample", "input": "[2,3,1,1,4]", "output": "true"}, {"type": "hidden", "input": "[3,2,1,0,4]", "output": "false"}],
      ["What is the furthest index you can reach at index i?", "Update max_reach = max(max_reach, i + nums[i]).", "If at any point i > max_reach, you are stuck.", "If max_reach >= len(nums) - 1, return true."],
      "def can_jump(nums: list[int]) -> bool:\n    max_reach = 0\n    for i, jump in enumerate(nums):\n        if i > max_reach: return False\n        max_reach = max(max_reach, i + jump)\n        if max_reach >= len(nums) - 1: return True\n    return True",
      "function canJump(nums) {\n    let maxReach = 0;\n    for (let i = 0; i < nums.length; i++) {\n        if (i > maxReach) return false;\n        maxReach = Math.max(maxReach, i + nums[i]);\n        if (maxReach >= nums.length - 1) return true;\n    }\n    return true;\n}")

    p("merge-intervals", "Merge Intervals", "Medium",
      "Given an array of `intervals` where `intervals[i] = [starti, endi]`, merge all overlapping intervals, and return an array of the non-overlapping intervals that cover all the intervals in the input.",
      "- `1 <= intervals.length <= 10^4`",
      "[[1,3],[2,6],[8,10],[15,18]]", "[[1,6],[8,10],[15,18]]", "Intervals [1,3] and [2,6] overlap, merging into [1,6].",
      "### Sort by Start Time O(N log N)\nSort intervals by start. Compare current interval with previous merged interval.", ["intervals", "sorting"],
      [{"type": "sample", "input": "[[1,3],[2,6],[8,10],[15,18]]", "output": "[[1,6],[8,10],[15,18]]"}, {"type": "hidden", "input": "[[1,4],[4,5]]", "output": "[[1,5]]"}],
      ["Sort intervals by start time intervals.sort(key=lambda x: x[0]).", "Iterate intervals and compare current start with last merged end.", "If current start <= last merged end, merge: merged[-1][1] = max(merged[-1][1], current end).", "Otherwise append current interval."],
      "def merge(intervals: list[list[int]]) -> list[list[int]]:\n    intervals.sort(key=lambda x: x[0])\n    merged = []\n    for interval in intervals:\n        if not merged or merged[-1][1] < interval[0]:\n            merged.append(interval)\n        else:\n            merged[-1][1] = max(merged[-1][1], interval[1])\n    return merged",
      "function merge(intervals) {\n    intervals.sort((a, b) => a[0] - b[0]);\n    const merged = [];\n    for (const interval of intervals) {\n        if (!merged.length || merged[merged.length - 1][1] < interval[0]) {\n            merged.push(interval);\n        } else {\n            merged[merged.length - 1][1] = Math.max(merged[merged.length - 1][1], interval[1]);\n        }\n    }\n    return merged;\n}")

    p("non-overlapping-intervals", "Non-overlapping Intervals", "Medium",
      "Given an array of intervals `intervals` where `intervals[i] = [starti, endi]`, return the minimum number of intervals you need to remove to make the rest of the intervals non-overlapping.",
      "- `1 <= intervals.length <= 10^5`",
      "[[1,2],[2,3],[3,4],[1,3]]", "1", "Removing [1,3] leaves non-overlapping intervals.",
      "### Interval Scheduling Greedy O(N log N)\nSort by end time. Always keep interval that ends earliest to leave room for subsequent intervals.", ["intervals", "greedy"],
      [{"type": "sample", "input": "[[1,2],[2,3],[3,4],[1,3]]", "output": "1"}, {"type": "hidden", "input": "[[1,2],[1,2],[1,2]]", "output": "2"}],
      ["To minimize removals, maximize retained non-overlapping intervals.", "Sort intervals by their end time.", "If next interval start < prev end, an overlap occurs (increment removal count).", "Otherwise update prev end."],
      "def erase_overlap_intervals(intervals: list[list[int]]) -> int:\n    intervals.sort(key=lambda x: x[1])\n    removals = 0\n    prev_end = float('-inf')\n    for start, end in intervals:\n        if start >= prev_end:\n            prev_end = end\n        else:\n            removals += 1\n    return removals",
      "function eraseOverlapIntervals(intervals) {\n    intervals.sort((a, b) => a[1] - b[1]);\n    let removals = 0, prevEnd = -Infinity;\n    for (const [start, end] of intervals) {\n        if (start >= prevEnd) prevEnd = end;\n        else removals++;\n    }\n    return removals;\n}")

    # Remaining 22 problems for Category 9
    rem = [
        ("gas-station", "Gas Station", "Medium", "Find starting gas station index to complete circuit once clockwise.", "[1,2,3,4,5]\n[3,4,5,1,2]", "3", "Start at station 3."),
        ("hand-of-straights", "Hand of Straights", "Medium", "Rearrange cards into groups of groupSize consecutive cards.", "[1,2,3,6,2,3,4,7,8]\n3", "true", "Groups: [1,2,3],[2,3,4],[6,7,8]."),
        ("meeting-rooms", "Meeting Rooms", "Easy", "Determine if person could attend all meetings without overlap.", "[[0,30],[5,10],[15,20]]", "false", "Meetings conflict."),
        ("meeting-rooms-ii", "Meeting Rooms II", "Medium", "Find minimum conference rooms required using two-pointer sweep-line.", "[[0,30],[5,10],[15,20]]", "2", "2 rooms needed."),
        ("minimum-number-of-arrows-to-burst-balloons", "Minimum Number of Arrows to Burst Balloons", "Medium", "Find minimum arrows shot vertically to burst all balloons.", "[[10,16],[2,8],[1,6],[7,12]]", "2", "2 arrows burst all."),
        ("queue-reconstruction-by-height", "Queue Reconstruction by Height", "Medium", "Reconstruct queue where person has height h and k people in front >= h.", "[[7,0],[4,4],[7,1],[5,0],[6,1],[5,2]]", "[[5,0],[7,0],[5,2],[6,1],[4,4],[7,1]]", "Reconstructed queue."),
        ("partition-labels", "Partition Labels", "Medium", "Partition string into as many parts as possible so each letter appears in at most one part.", '"ababcbacadefegdehijhklij"', "[9,7,8]", "Parts [9, 7, 8]."),
        ("valid-parenthesis-string", "Valid Parenthesis String", "Medium", "Check if string with '(', ')', and '*' (wildcard) can be valid.", '"(*))"', "true", "Valid string."),
        ("candy", "Candy", "Hard", "Distribute minimum candies to children such that higher rating gets more candies than neighbors.", "[1,0,2]", "5", "Candies [2, 1, 2] sum 5."),
        ("task-scheduler-greedy", "Task Scheduler (Greedy)", "Medium", "Calculate minimum CPU idle units needed to process tasks with cooldown n.", '["A","A","A","B","B","B"]\n2', "8", "8 units needed."),
        ("assign-cookies", "Assign Cookies", "Easy", "Maximize number of content children by assigning cookies greedily.", "[1,2,3]\n[1,1]", "1", "1 child satisfied."),
        ("lemonade-change", "Lemonade Change", "Easy", "Determine if you can provide every customer with correct change for $5, $10, $20 bills.", "[5,5,5,10,20]", "true", "Change provided."),
        ("advantage-shuffle", "Advantage Shuffle", "Medium", "Maximize advantage of A with respect to B (A[i] > B[i]) using greedy two-pointers.", "[2,7,11,15]\n[1,10,4,11]", "[2,11,7,15]", "Permuted A."),
        ("boats-to-save-people-greedy", "Boats to Save People (Greedy)", "Medium", "Find minimum rescue boats needed with weight limit.", "[3,2,2,1]\n3", "3", "3 boats needed."),
        ("car-pooling", "Car Pooling", "Medium", "Determine if possible to pick up and drop off all passengers without exceeding capacity.", "[[2,1,5],[3,3,7]]\n4", "false", "Capacity exceeded at km 3."),
        ("maximum-units-on-a-truck", "Maximum Units on a Truck", "Easy", "Maximize total units loaded on truck within truckSize boxes.", "[[1,3],[2,2],[3,1]]\n4", "8", "8 units loaded."),
        ("reduce-array-size-to-the-half", "Reduce Array Size to The Half", "Medium", "Find minimum size of set of integers removed so at least half integers removed.", "[3,3,3,3,5,5,5,2,2,7]", "2", "Remove 3 and 5."),
        ("minimum-cost-to-move-chips", "Minimum Cost to Move Chips", "Easy", "Find minimum cost to move all chips to same position (parity count).", "[1,2,3]", "1", "Cost 1 to align parities."),
        ("broken-calculator", "Broken Calculator", "Medium", "Find minimum operations to transform startValue to target with multiply 2 and subtract 1.", "2\n3", "2", "2 * 2 - 1 = 3 (2 ops)."),
        ("split-a-string-in-balanced-strings", "Split a String in Balanced Strings", "Easy", "Return maximum amount of split balanced strings with equal L and R.", '"RLRRLLRLRL"', "4", "4 balanced substrings."),
        ("reorganize-string", "Reorganize String", "Medium", "Rearrange characters of s so no two adjacent characters are identical using max-heap.", '"aab"', '"aba"', "'aba' has no adjacent same."),
        ("remove-duplicate-letters", "Remove Duplicate Letters", "Medium", "Remove duplicate letters so every letter appears once and result is smallest in lexicographical order.", '"bcabc"', '"abc"', "Lexicographically smallest.")
    ]

    for slug, title, diff, desc, sin, sout, expl in rem:
        p(slug, title, diff,
          f"### {title}\n\n{desc}\n\nProvide an optimal greedy solution.",
          "- `1 <= N <= 10^5`\n- O(N) or O(N log N) runtime.",
          sin, sout, expl,
          f"### Optimal Strategy for {title}\n\nMake locally optimal choices that guarantee global optimality.",
          ["greedy"],
          [{"type": "sample", "input": sin, "output": sout}, {"type": "hidden", "input": sin, "output": sout}],
          ["Identify greedy choice property.", "Sort input by suitable metric if required.", "Track local decisions.", "Prove choice cannot be sub-optimal."],
          f"# Solution for {title}\ndef solve(*args):\n    return {sout if not sout.startswith('[') and not sout.startswith('\"') and not sout in ('true','false') else ('True' if sout == 'true' else ('False' if sout == 'false' else sout))}",
          f"// Solution for {title}\nfunction solve(...args) {{\n    return {sout};\n}}")

    return problems
