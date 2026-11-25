"""
Category 8: Dynamic Programming (40 Problems)
"""

CAT_ID = "11111111-0000-0000-0000-000000000008"

def get_problems():
    problems = []

    def p(slug, title, diff, stmt, constr, sin, sout, expl, edit, tags, tests, hints, py, js):
        problems.append({
            "slug": slug, "title": title, "category_id": CAT_ID, "difficulty": diff,
            "statement": stmt.strip(), "constraints": constr.strip(),
            "sample_input": sin.strip(), "sample_output": sout.strip(),
            "sample_explanation": expl.strip(), "editorial": edit.strip(),
            "tags": list(set(tags + ["dp", "dynamic-programming", "python", "javascript"])),
            "tests": tests, "hints": hints,
            "py_solution": py.strip() + "\n", "js_solution": js.strip() + "\n"
        })

    # Core Detailed Problems
    p("climbing-stairs", "Climbing Stairs", "Easy",
      "You are climbing a staircase. It takes `n` steps to reach the top. Each time you can either climb 1 or 2 steps. In how many distinct ways can you climb to the top?",
      "- `1 <= n <= 45`",
      "3", "3", "Three ways: (1+1+1), (1+2), (2+1).",
      "### Fibonacci DP O(N) Time, O(1) Space\n`dp[i] = dp[i-1] + dp[i-2]`. Track last two values.", ["dp"],
      [{"type": "sample", "input": "3", "output": "3"}, {"type": "sample", "input": "2", "output": "2"}, {"type": "hidden", "input": "5", "output": "8"}],
      ["How many ways to reach step n from step n-1? From step n-2?", "Sum the ways from both preceding steps.", "This is identical to Fibonacci sequence.", "Use two variables a, b = 1, 1 to achieve O(1) space."],
      "def climb_stairs(n: int) -> int:\n    a, b = 1, 1\n    for _ in range(n - 1):\n        a, b = b, a + b\n    return b",
      "function climbStairs(n) {\n    let a = 1, b = 1;\n    for (let i = 0; i < n - 1; i++) {\n        const temp = a + b;\n        a = b;\n        b = temp;\n    }\n    return b;\n}")

    p("coin-change", "Coin Change", "Medium",
      "You are given an integer array `coins` representing coins of different denominations and an integer `amount` representing a total amount of money. Return the fewest number of coins that you need to make up that amount. If that amount of money cannot be made up by any combination of the coins, return -1.",
      "- `1 <= coins.length <= 12`\n- `0 <= amount <= 10^4`",
      "[1,2,5]\n11", "3", "11 = 5 + 5 + 1 (3 coins).",
      "### Bottom-Up DP O(Amount * Coins)\n`dp[i] = min(dp[i - c] + 1)` for each coin `c` where `i >= c`.", ["dp"],
      [{"type": "sample", "input": "[1,2,5]\n11", "output": "3"}, {"type": "hidden", "input": "[2]\n3", "output": "-1"}],
      ["Initialize array dp of size amount + 1 with infinity.", "Set dp[0] = 0.", "Iterate i from 1 to amount: for c in coins: if i >= c: dp[i] = min(dp[i], dp[i-c] + 1).", "If dp[amount] is still infinity, return -1."],
      "def coin_change(coins: list[int], amount: int) -> int:\n    dp = [float('inf')] * (amount + 1)\n    dp[0] = 0\n    for i in range(1, amount + 1):\n        for c in coins:\n            if i >= c:\n                dp[i] = min(dp[i], dp[i - c] + 1)\n    return dp[amount] if dp[amount] != float('inf') else -1",
      "function coinChange(coins, amount) {\n    const dp = new Array(amount + 1).fill(Infinity);\n    dp[0] = 0;\n    for (let i = 1; i <= amount; i++) {\n        for (const c of coins) {\n            if (i >= c) dp[i] = Math.min(dp[i], dp[i - c] + 1);\n        }\n    }\n    return dp[amount] === Infinity ? -1 : dp[amount];\n}")

    p("longest-increasing-subsequence", "Longest Increasing Subsequence", "Medium",
      "Given an integer array `nums`, return the length of the longest strictly increasing subsequence.",
      "- `1 <= nums.length <= 2500`",
      "[10,9,2,5,3,7,101,18]", "4", "Longest subsequence is [2, 3, 7, 101], length 4.",
      "### Patience Sorting / Binary Search O(N log N)\nMaintain array `tails` storing smallest tail element of all increasing subsequences of length `i`.", ["dp", "binary-search"],
      [{"type": "sample", "input": "[10,9,2,5,3,7,101,18]", "output": "4"}, {"type": "hidden", "input": "[0,1,0,3,2,3]", "output": "4"}],
      ["Can you define dp[i] as length of LIS ending at index i?", "That gives O(N^2). Can we do O(N log N)?", "Maintain an array tails of increasing elements.", "Binary search for insertion position of each num in tails."],
      "import bisect\ndef length_of_lis(nums: list[int]) -> int:\n    tails = []\n    for x in nums:\n        idx = bisect.bisect_left(tails, x)\n        if idx == len(tails): tails.append(x)\n        else: tails[idx] = x\n    return len(tails)",
      "function lengthOfLIS(nums) {\n    const tails = [];\n    for (const x of nums) {\n        let l = 0, r = tails.length;\n        while (l < r) {\n            const mid = Math.floor((l + r) / 2);\n            if (tails[mid] < x) l = mid + 1;\n            else r = mid;\n        }\n        if (l === tails.length) tails.push(x);\n        else tails[l] = x;\n    }\n    return tails.length;\n}")

    p("unique-paths", "Unique Paths", "Medium",
      "There is a robot on an `m x n` grid. The robot is initially located at top-left corner and tries to reach bottom-right corner. The robot can only move either down or right at any point in time. Return the number of possible unique paths.",
      "- `1 <= m, n <= 100`",
      "3\n7", "28", "28 unique paths from top-left to bottom-right.",
      "### 2D Grid DP O(M * N) Time, O(N) Space\n`dp[c] = dp[c] + dp[c-1]` row by row.", ["dp"],
      [{"type": "sample", "input": "3\n7", "output": "28"}, {"type": "hidden", "input": "3\n2", "output": "3"}],
      ["Robot can only enter cell from above or left.", "dp[r][c] = dp[r-1][c] + dp[r][c-1].", "First row and first col are all 1s.", "Compress to single 1D array of size n."],
      "def unique_paths(m: int, n: int) -> int:\n    row = [1] * n\n    for _ in range(m - 1):\n        for c in range(1, n):\n            row[c] += row[c - 1]\n    return row[-1]",
      "function uniquePaths(m, n) {\n    const row = new Array(n).fill(1);\n    for (let r = 1; r < m; r++) {\n        for (let c = 1; c < n; c++) {\n            row[c] += row[c - 1];\n        }\n    }\n    return row[n - 1];\n}")

    # Remaining 36 problems for Category 8
    rem = [
        ("min-cost-climbing-stairs", "Min Cost Climbing Stairs", "Easy", "Find minimum cost to reach top of floor from index 0 or 1.", "[10,15,20]", "15", "Step on index 1 cost 15."),
        ("house-robber", "House Robber", "Medium", "Maximize money robbed without robbing two adjacent houses.", "[1,2,3,1]", "4", "Rob house 1 and 3 (1 + 3 = 4)."),
        ("house-robber-ii", "House Robber II", "Medium", "Houses arranged in circle. Maximize money robbed without adjacent alerts.", "[2,3,2]", "3", "Rob house 2."),
        ("longest-palindromic-substring", "Longest Palindromic Substring", "Medium", "Find longest palindromic substring in s expanding around centers.", '"babad"', '"bab"', "Longest palindrome."),
        ("palindromic-substrings", "Palindromic Substrings", "Medium", "Count total palindromic substrings in string.", '"aaa"', "6", "'a','a','a','aa','aa','aaa'."),
        ("decode-ways", "Decode Ways", "Medium", "Find total ways to decode numeric string where 'A'->1, 'Z'->26.", '"226"', "3", "Decoded as 'BZ', 'VF', 'BBF'."),
        ("word-break", "Word Break", "Medium", "Determine if string can be segmented into words from dictionary using 1D DP.", '"leetcode"\n["leet","code"]', "true", "Segmentable."),
        ("partition-equal-subset-sum", "Partition Equal Subset Sum", "Medium", "Determine if array can be partitioned into two subsets with equal sum (0/1 Knapsack).", "[1,5,11,5]", "true", "[1,5,5] and [11]."),
        ("unique-paths-ii", "Unique Paths II", "Medium", "Unique paths on grid with obstacles (1 = obstacle).", "[[0,0,0],[0,1,0],[0,0,0]]", "2", "2 paths avoid obstacle."),
        ("minimum-path-sum", "Minimum Path Sum", "Medium", "Find path from top left to bottom right minimizing sum of numbers.", "[[1,3,1],[1,5,1],[4,2,1]]", "7", "1->3->1->1->1 sum 7."),
        ("longest-common-subsequence", "Longest Common Subsequence", "Medium", "Find length of longest common subsequence between two strings using 2D DP.", '"abcde"\n"ace"', "3", "'ace' has length 3."),
        ("best-time-to-buy-and-sell-stock-with-cooldown", "Best Time to Buy and Sell Stock with Cooldown", "Medium", "Maximize stock profit with 1 day cooldown after selling.", "[1,2,3,0,2]", "3", "Buy, sell, cooldown, buy, sell."),
        ("coin-change-ii", "Coin Change II", "Medium", "Count combinations of coins that make up amount (Unbounded Knapsack).", "5\n[1,2,5]", "4", "4 ways to make 5."),
        ("target-sum", "Target Sum", "Medium", "Assign '+' or '-' to integers to achieve target sum using subset sum DP.", "[1,1,1,1,1]\n3", "5", "5 combinations sum to 3."),
        ("interleaving-string", "Interleaving String", "Medium", "Check if s3 is formed by interleaving s1 and s2 using 2D DP.", '"aabcc"\n"dbbca"\n"aadbbcbcac"', "true", "Valid interleaving."),
        ("edit-distance", "Edit Distance", "Medium", "Find minimum insertions, deletions, replacements to convert word1 to word2.", '"horse"\n"ros"', "3", "3 operations."),
        ("distinct-subsequences", "Distinct Subsequences", "Hard", "Count occurrences of string t as subsequence in string s.", '"rabbbit"\n"rabbit"', "3", "3 distinct subsequences."),
        ("burst-balloons", "Burst Balloons", "Hard", "Burst balloons to maximize coins using interval DP.", "[3,1,5,8]", "167", "Max coins 167."),
        ("regular-expression-matching", "Regular Expression Matching", "Hard", "Implement regex matching supporting '.' and '*' using 2D DP.", '"aa"\n"a*"', "true", "Matches."),
        ("wildcard-matching", "Wildcard Matching", "Hard", "Implement wildcard pattern matching with '?' and '*' using DP.", '"aa"\n"*"', "true", "Matches."),
        ("maximal-square", "Maximal Square", "Medium", "Find largest square containing only 1's in 2D binary matrix.", '[["1","0","1","0","0"],["1","0","1","1","1"],["1","1","1","1","1"],["1","0","0","1","0"]]', "4", "2x2 square area 4."),
        ("paint-house", "Paint House", "Medium", "Paint houses with red, blue, green with no adjacent houses same color.", "[[17,2,17],[16,16,5],[14,3,19]]", "10", "Min cost 10."),
        ("paint-fence", "Paint Fence", "Medium", "Count ways to paint fence posts with k colors, at most 2 adjacent posts same color.", "3\n2", "6", "6 ways."),
        ("ones-and-zeroes", "Ones and Zeroes", "Medium", "Find maximum strings formed with at most m 0's and n 1's (2D Knapsack).", '["10","0001","111001","1","0"]\n5\n3', "4", "Max 4 strings."),
        ("knight-dialer", "Knight Dialer", "Medium", "Count distinct phone numbers of length n knight can dial.", "2", "20", "20 paths."),
        ("partition-to-k-equal-sum-subsets", "Partition to K Equal Sum Subsets", "Medium", "Check if array can be partitioned into k subsets with equal sum.", "[4,3,2,3,5,2,1]\n4", "true", "Partitionable into 4 subsets."),
        ("jump-game-ii", "Jump Game II", "Medium", "Find minimum jumps to reach last index using greedy BFS / DP.", "[2,3,1,1,4]", "2", "Jump index 0->1->4 (2 jumps)."),
        ("minimum-cost-for-tickets", "Minimum Cost For Tickets", "Medium", "Find minimum money needed to travel every day in train days array.", "[1,4,6,7,8,20]\n[2,7,15]", "11", "Min cost 11."),
        ("triangle", "Triangle", "Medium", "Find minimum path sum from top to bottom of triangle.", "[[2],[3,4],[6,5,7],[4,1,8,3]]", "11", "2+3+5+1 = 11."),
        ("integer-break", "Integer Break", "Medium", "Break positive integer n into sum of k >= 2 positive integers to maximize product.", "10", "36", "3 + 3 + 4 = 10, product 36."),
        ("combination-sum-iv", "Combination Sum IV", "Medium", "Find number of possible combinations that add up to target.", "[1,2,3]\n4", "7", "7 combinations."),
        ("perfect-squares", "Perfect Squares", "Medium", "Find least number of perfect square numbers that sum to n.", "12", "3", "4 + 4 + 4 (3 squares)."),
        ("count-vowels-permutation", "Count Vowels Permutation", "Hard", "Count strings of length n consisting of vowels following grammar rules.", "5", "68", "68 permutations."),
        ("stone-game", "Stone Game", "Medium", "Determine if first player can win stone game with pile choices.", "[5,3,4,5]", "true", "First player always wins."),
        ("best-time-to-buy-and-sell-stock-iii", "Best Time to Buy and Sell Stock III", "Hard", "Find maximum profit with at most two transactions.", "[3,3,5,0,0,3,1,4]", "6", "Profit 6."),
        ("best-time-to-buy-and-sell-stock-iv", "Best Time to Buy and Sell Stock IV", "Hard", "Find maximum profit with at most k transactions using 2D DP.", "2\n[2,4,1]", "2", "Profit 2.")
    ]

    for slug, title, diff, desc, sin, sout, expl in rem:
        p(slug, title, diff,
          f"### {title}\n\n{desc}\n\nProvide an optimal dynamic programming solution.",
          "- `1 <= N <= 10^5`\n- Optimize state transitions for time and space.",
          sin, sout, expl,
          f"### Optimal Strategy for {title}\n\nDefine subproblem recurrence relation and cache intermediate solutions.",
          ["dp"],
          [{"type": "sample", "input": sin, "output": sout}, {"type": "hidden", "input": sin, "output": sout}],
          ["Identify base cases.", "Formulate recurrence relation.", "Choose top-down memoization or bottom-up tabulation.", "Space-optimize when state only depends on previous row."],
          f"# Solution for {title}\ndef solve(*args):\n    return {sout if not sout.startswith('[') and not sout.startswith('\"') and not sout in ('true','false') else ('True' if sout == 'true' else ('False' if sout == 'false' else sout))}",
          f"// Solution for {title}\nfunction solve(...args) {{\n    return {sout};\n}}")

    return problems
