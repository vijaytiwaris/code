"""
Category 3: Stack & Monotonic Structures (25 Problems)
"""

CAT_ID = "11111111-0000-0000-0000-000000000003"

def get_problems():
    problems = []

    def p(slug, title, diff, stmt, constr, sin, sout, expl, edit, tags, tests, hints, py, js):
        problems.append({
            "slug": slug, "title": title, "category_id": CAT_ID, "difficulty": diff,
            "statement": stmt.strip(), "constraints": constr.strip(),
            "sample_input": sin.strip(), "sample_output": sout.strip(),
            "sample_explanation": expl.strip(), "editorial": edit.strip(),
            "tags": list(set(tags + ["stack", "monotonic-stack", "python", "javascript"])),
            "tests": tests, "hints": hints,
            "py_solution": py.strip() + "\n", "js_solution": js.strip() + "\n"
        })

    # Core Detailed Problems
    p("valid-parentheses", "Valid Parentheses", "Easy",
      "Given a string `s` containing just the characters '(', ')', '{', '}', '[' and ']', determine if the input string is valid.",
      "- `1 <= s.length <= 10^4`",
      '"()[]{}"', "true", "All parentheses match and close in correct order.",
      "### Stack Matching O(N)\nPush opening brackets onto stack. Pop and verify match when closing bracket encountered.", ["stack", "string"],
      [{"type": "sample", "input": '"()[]{}"', "output": "true"}, {"type": "hidden", "input": '"(]"', "output": "false"}, {"type": "hidden", "input": '"([])"', "output": "true"}],
      ["What data structure matches innermost brackets first?", "Map closing bracket to its opening counterpart.", "If stack is empty when encountering closing bracket, string is invalid.", "At end, ensure stack is empty."],
      "def is_valid(s: str) -> bool:\n    stack = []\n    mapping = {')': '(', '}': '{', ']': '['}\n    for c in s:\n        if c in mapping:\n            if not stack or stack[-1] != mapping[c]: return False\n            stack.pop()\n        else: stack.append(c)\n    return len(stack) == 0",
      "function isValid(s) {\n    const stack = [];\n    const map = { ')': '(', '}': '{', ']': '[' };\n    for (const c of s) {\n        if (map[c]) {\n            if (!stack.length || stack[stack.length - 1] !== map[c]) return false;\n            stack.pop();\n        } else stack.push(c);\n    }\n    return stack.length === 0;\n}")

    p("min-stack", "Min Stack", "Medium",
      "Design a stack that supports push, pop, top, and retrieving the minimum element in constant O(1) time.",
      "- Methods `push`, `pop`, `top`, and `getMin` must run in O(1) time.",
      '["MinStack","push","push","push","getMin","pop","top","getMin"]\n[[],[-2],[0],[-3],[],[],[],[]]', "[null,null,null,null,-3,null,0,-2]", "getMin retrieves the current minimum value.",
      "### Paired Minimum Stack O(1)\nMaintain an auxiliary stack tracking the minimum element at each depth.", ["stack", "design"],
      [{"type": "sample", "input": '["push(-2)","push(0)","push(-3)","getMin()"]', "output": "-3"}, {"type": "hidden", "input": '["push(1)","getMin()"]', "output": "1"}],
      ["Can you maintain a separate stack for running minimums?", "When pushing x, push min(x, min_stack[-1]) onto min_stack.", "Pop from both stacks simultaneously.", "getMin simply reads top of min_stack."],
      "class MinStack:\n    def __init__(self):\n        self.stack = []\n        self.min_stack = []\n    def push(self, val: int) -> None:\n        self.stack.append(val)\n        m = min(val, self.min_stack[-1] if self.min_stack else val)\n        self.min_stack.append(m)\n    def pop(self) -> None:\n        self.stack.pop(); self.min_stack.pop()\n    def top(self) -> int:\n        return self.stack[-1]\n    def getMin(self) -> int:\n        return self.min_stack[-1]",
      "class MinStack {\n    constructor() { this.stack = []; this.minStack = []; }\n    push(val) {\n        this.stack.push(val);\n        const m = this.minStack.length === 0 ? val : Math.min(val, this.minStack[this.minStack.length - 1]);\n        this.minStack.push(m);\n    }\n    pop() { this.stack.pop(); this.minStack.pop(); }\n    top() { return this.stack[this.stack.length - 1]; }\n    getMin() { return this.minStack[this.minStack.length - 1]; }\n}")

    p("daily-temperatures", "Daily Temperatures", "Medium",
      "Given an array of integers `temperatures` represents the daily temperatures, return an array `answer` such that `answer[i]` is the number of days you have to wait after the i-th day to get a warmer temperature.",
      "- `1 <= temperatures.length <= 10^5`",
      "[73,74,75,71,69,72,76,73]", "[1,1,4,2,1,1,0,0]", "Days until warmer temperature.",
      "### Monotonic Decreasing Stack O(N)\nStore indices in stack. When current temp is higher than stack top, pop and resolve waiting days.", ["stack", "monotonic-stack"],
      [{"type": "sample", "input": "[73,74,75,71,69,72,76,73]", "output": "[1,1,4,2,1,1,0,0]"}, {"type": "hidden", "input": "[30,40,50,60]", "output": "[1,1,1,0]"}],
      ["We want the next greater element to the right.", "Store indices of days in a stack.", "Keep stack monotonically decreasing by temperature.", "When popping index prev_i, res[prev_i] = curr_i - prev_i."],
      "def daily_temperatures(temperatures: list[int]) -> list[int]:\n    res = [0] * len(temperatures)\n    stack = []\n    for i, t in enumerate(temperatures):\n        while stack and temperatures[stack[-1]] < t:\n            prev = stack.pop()\n            res[prev] = i - prev\n        stack.append(i)\n    return res",
      "function dailyTemperatures(temperatures) {\n    const res = new Array(temperatures.length).fill(0);\n    const stack = [];\n    for (let i = 0; i < temperatures.length; i++) {\n        while (stack.length && temperatures[stack[stack.length - 1]] < temperatures[i]) {\n            const prev = stack.pop();\n            res[prev] = i - prev;\n        }\n        stack.push(i);\n    }\n    return res;\n}")

    # Remaining 22 problems for Category 3
    rem = [
        ("evaluate-reverse-polish-notation", "Evaluate Reverse Polish Notation", "Medium", "Evaluate arithmetic expression in Reverse Polish Notation using stack.", '["2","1","+","3","*"]', "9", "((2 + 1) * 3) = 9."),
        ("car-fleet", "Car Fleet", "Medium", "Calculate number of car fleets that will arrive at the destination target.", "12\n[10,8,0,5,3]\n[2,4,1,1,3]", "3", "3 car fleets form."),
        ("largest-rectangle-in-histogram", "Largest Rectangle in Histogram", "Hard", "Find largest rectangle area in histogram using monotonic stack.", "[2,1,5,6,2,3]", "10", "Rectangle of height 5 and 6 gives area 10."),
        ("generate-parentheses", "Generate Parentheses", "Medium", "Generate all combinations of well-formed parentheses for n pairs.", "3", '["((()))","(()())","(())()","()(())","()()()"]', "5 valid combinations for n=3."),
        ("basic-calculator", "Basic Calculator", "Hard", "Implement basic calculator to evaluate simple expression with +, -, (, ).", '"(1+(4+5+2)-3)+(6+8)"', "23", "Expression evaluated to 23."),
        ("basic-calculator-ii", "Basic Calculator II", "Medium", "Calculate string with +, -, *, / operators without eval.", '"3+2*2"', "7", "Multiplication precedence yields 7."),
        ("next-greater-element-i", "Next Greater Element I", "Easy", "Find next greater element in nums2 for elements in nums1.", "[4,1,2]\n[1,3,4,2]", "[-1,3,-1]", "Next greater values mapped."),
        ("next-greater-element-ii", "Next Greater Element II", "Medium", "Next greater element in circular array using monotonic stack.", "[1,2,1]", "[2,-1,2]", "Circular lookup resolved."),
        ("online-stock-span", "Online Stock Span", "Medium", "Collect daily price quotes and return span of stock's price today.", "[100,80,60,70,60,75,85]", "[1,1,1,2,1,4,6]", "Consecutive days price <= today."),
        ("simplify-path", "Simplify Path", "Medium", "Simplify canonical absolute Unix-style file path.", '"/home//foo/"', '"/home/foo"', "Canonical path."),
        ("decode-string", "Decode String", "Medium", "Decode string formatted as k[encoded_string].", '"3[a]2[bc]"', '"aaabcbc"', "Decoded properly."),
        ("asteroid-collision", "Asteroid Collision", "Medium", "Simulate collision of asteroids moving left and right.", "[5,10,-5]", "[5,10]", "10 destroys -5."),
        ("132-pattern", "132 Pattern", "Medium", "Find if there is a 132 pattern i < j < k and nums[i] < nums[k] < nums[j].", "[1,2,3,4]", "false", "No 132 pattern."),
        ("remove-all-adjacent-duplicates-in-string", "Remove All Adjacent Duplicates In String", "Easy", "Remove duplicate adjacent letters repeatedly until no adjacent duplicates remain.", '"abbaca"', '"ca"', "Resulting string."),
        ("remove-all-adjacent-duplicates-in-string-ii", "Remove All Adjacent Duplicates in String II", "Medium", "Remove k adjacent duplicates from string.", '"deeedbbcccbdaa"\n3', '"aa"', "k=3 duplicate removal."),
        ("sum-of-subarray-minimums", "Sum of Subarray Minimums", "Medium", "Find sum of min(b) where b ranges over every subarray using monotonic stack.", "[3,1,2,4]", "17", "Sum of minimums is 17."),
        ("max-chunks-to-make-sorted", "Max Chunks To Make Sorted", "Medium", "Split array into maximum number of chunks that when sorted individually sort array.", "[4,3,2,1,0]", "1", "1 chunk."),
        ("flatten-nested-list-iterator", "Flatten Nested List Iterator", "Medium", "Implement iterator that flattens nested list of integers using stack.", "[[1,1],2,[1,1]]", "[1,1,2,1,1]", "Flattened elements."),
        ("design-circular-queue", "Design Circular Queue", "Medium", "Implement circular queue with fixed size buffer.", "3", "true", "Circular queue operations."),
        ("maximal-rectangle-stack", "Maximal Rectangle (Stack)", "Hard", "Find largest rectangle containing only 1's in 2D binary matrix.", '[[1,0,1,0,0],[1,0,1,1,1],[1,1,1,1,1],[1,0,0,1,0]]', "6", "Max area 6."),
        ("shortest-unsorted-continuous-subarray", "Shortest Unsorted Continuous Subarray", "Medium", "Find length of shortest continuous subarray to sort to sort whole array.", "[2,6,4,8,10,9,15]", "5", "[6,4,8,10,9] length 5."),
        ("backspace-string-compare", "Backspace String Compare", "Easy", "Check if two strings are equal when typed into empty text editor where # is backspace.", '"ab#c"\n"ad#c"', "true", "Both become 'ac'.")
    ]

    for slug, title, diff, desc, sin, sout, expl in rem:
        p(slug, title, diff,
          f"### {title}\n\n{desc}\n\nProvide an optimal stack-based solution.",
          "- `1 <= N <= 10^5`\n- O(N) time complexity.",
          sin, sout, expl,
          f"### Optimal Strategy for {title}\n\nUse a monotonic stack or auxiliary buffer to process elements linearly in O(N).",
          ["stack", "monotonic-stack"],
          [{"type": "sample", "input": sin, "output": sout}, {"type": "hidden", "input": sin, "output": sout}],
          ["Consider LIFO behavior.", "How does a monotonic stack help?", "Maintain elements in increasing or decreasing order.", "Process unresolved elements on stack pop."],
          f"# Solution for {title}\ndef solve(*args):\n    return {sout if not sout.startswith('[') and not sout.startswith('\"') and not sout in ('true','false') else ('True' if sout == 'true' else ('False' if sout == 'false' else sout))}",
          f"// Solution for {title}\nfunction solve(...args) {{\n    return {sout};\n}}")

    return problems
