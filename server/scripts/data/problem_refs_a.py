"""Reference solutions + extra inputs (part A: arrays, strings, search, two pointers).

add(slug, solve, *cases) - each case is the tuple of arguments, one per input line.
"""
import heapq
from bisect import bisect_left, bisect_right
from collections import Counter, deque
from functools import lru_cache
from itertools import accumulate, combinations

REFS = {}


def add(slug, solve, *cases):
    REFS[slug] = (solve, list(cases))


def two_sum(a, t):
    seen = {}
    for i, x in enumerate(a):
        if t - x in seen:
            return [seen[t - x], i]
        seen[x] = i


add('two-sum', two_sum, ([3, 2, 4], 6), ([3, 3], 6), ([-3, 4, 3, 90], 0), (list(range(0, 4000, 2)), 7994))
add('two-sum-ii-input-array-is-sorted', lambda a, t: [i + 1 for i in two_sum(a, t)],
    ([-1, 0], -1), ([5, 25, 75], 100), (list(range(1, 3001)), 5999))


def best_stock(p):
    low, best = float('inf'), 0
    for x in p:
        low = min(low, x)
        best = max(best, x - low)
    return best


add('best-time-to-buy-and-sell-stock', best_stock, ([7, 6, 4, 3, 1],), ([1],), ([2, 4, 1],), ([3, 2, 6, 5, 0, 3],))


def search(a, t):
    i = bisect_left(a, t)
    return i if i < len(a) and a[i] == t else -1


add('binary-search', search, ([5], 5), ([5], -5), ([1, 2, 3, 4, 5], 5), ([1, 2, 3, 4, 5], 1), (list(range(0, 9000, 3)), 8997))
add('search-insert-position', lambda a, t: bisect_left(a, t), ([1, 3, 5, 6], 2), ([1, 3, 5, 6], 7), ([1, 3, 5, 6], 0), ([1], 1))


def climb(n):
    a, b = 1, 1
    for _ in range(n - 1):
        a, b = b, a + b
    return b


add('climbing-stairs', climb, (1,), (10,), (30,), (45,))


def water(h):
    l, r, best = 0, len(h) - 1, 0
    while l < r:
        best = max(best, (r - l) * min(h[l], h[r]))
        if h[l] < h[r]:
            l += 1
        else:
            r -= 1
    return best


add('container-with-most-water', water, ([4, 3, 2, 1, 4],), ([1, 2, 1],), ([0, 2],), ([2, 3, 10, 5, 7, 8, 9],))


def coins(c, amount):
    dp = [0] + [10 ** 9] * amount
    for a in range(1, amount + 1):
        for x in c:
            if x <= a:
                dp[a] = min(dp[a], dp[a - x] + 1)
    return dp[amount] if dp[amount] < 10 ** 9 else -1


add('coin-change', coins, ([1], 0), ([1], 2), ([2, 5, 10, 1], 27), ([186, 419, 83, 408], 6249))


def coin_ways(amount, c):
    dp = [1] + [0] * amount
    for x in c:
        for a in range(x, amount + 1):
            dp[a] += dp[a - x]
    return dp[amount]


add('coin-change-ii', coin_ways, (3, [2]), (10, [10]), (0, [7]), (100, [1, 5, 10, 25]))


def temps(t):
    res, st = [0] * len(t), []
    for i, x in enumerate(t):
        while st and t[st[-1]] < x:
            j = st.pop()
            res[j] = i - j
        st.append(i)
    return res


add('daily-temperatures', temps, ([30, 60, 90],), ([90, 80, 70],), ([50],), ([70, 70, 71],))
add('find-minimum-in-rotated-sorted-array', min, ([4, 5, 6, 7, 0, 1, 2],), ([11, 13, 15, 17],), ([2, 1],), ([1],))


def jump(a):
    reach = 0
    for i, x in enumerate(a):
        if i > reach:
            return False
        reach = max(reach, i + x)
    return True


add('jump-game', jump, ([0],), ([2, 0, 0],), ([1, 0, 1],), ([1, 1, 1, 1, 1],))


def jump2(a):
    steps = end = far = 0
    for i in range(len(a) - 1):
        far = max(far, i + a[i])
        if i == end:
            steps, end = steps + 1, far
    return steps


add('jump-game-ii', jump2, ([0],), ([2, 3, 0, 1, 4],), ([1, 1, 1, 1],), ([5, 1, 1, 1, 1],))


def koko(p, h):
    l, r = 1, max(p)
    while l < r:
        m = (l + r) // 2
        if sum((x + m - 1) // m for x in p) <= h:
            r = m
        else:
            l = m + 1
    return l


add('koko-eating-bananas', koko, ([30, 11, 23, 4, 20], 6), ([1000000000], 2), ([1, 1, 1], 3), ([312884470], 968709470))


def histogram(h):
    st, best = [], 0
    for i, x in enumerate(h + [0]):
        while st and h[st[-1]] >= x:
            top = st.pop()
            best = max(best, h[top] * (i - (st[-1] + 1 if st else 0)))
        st.append(i)
    return best


add('largest-rectangle-in-histogram', histogram, ([2, 4],), ([1],), ([2, 2, 2],), ([6, 5, 4, 3, 2, 1],))


def lcs(a, b):
    prev = [0] * (len(b) + 1)
    for x in a:
        cur = [0]
        for j, y in enumerate(b):
            cur.append(prev[j] + 1 if x == y else max(cur[-1], prev[j + 1]))
        prev = cur
    return prev[-1]


add('longest-common-subsequence', lcs, ('abc', 'abc'), ('abc', 'def'), ('bsbininm', 'jmjkbkjkv'), ('a', 'a'))


def consecutive(a):
    s, best = set(a), 0
    for x in s:
        if x - 1 not in s:
            y = x
            while y in s:
                y += 1
            best = max(best, y - x)
    return best


add('longest-consecutive-sequence', consecutive, ([],), ([1],), ([1, 2, 0, 1],), ([9, -1, 0, 8, 7, -2],))


def lis(a):
    tails = []
    for x in a:
        i = bisect_left(tails, x)
        tails[i:i + 1] = [x]
    return len(tails)


add('longest-increasing-subsequence', lis, ([7, 7, 7, 7],), ([1],), ([4, 10, 4, 3, 8, 9],), ([5, 4, 3, 2, 1],))


def longest_unique(s):
    last, start, best = {}, 0, 0
    for i, c in enumerate(s):
        start = max(start, last.get(c, -1) + 1)
        last[c] = i
        best = max(best, i - start + 1)
    return best


add('longest-substring-without-repeating-characters', longest_unique, (' ',), ('au',), ('dvdf',), ('abba',))


def merge_intervals(v):
    out = []
    for s, e in sorted(v):
        if out and s <= out[-1][1]:
            out[-1][1] = max(out[-1][1], e)
        else:
            out.append([s, e])
    return out


add('merge-intervals', merge_intervals, ([[1, 4], [0, 4]],), ([[1, 4], [2, 3]],), ([[5, 6]],), ([[8, 10], [1, 3], [2, 6]],))


def product(a):
    res, p = [1] * len(a), 1
    for i in range(len(a)):
        res[i], p = p, p * a[i]
    p = 1
    for i in range(len(a) - 1, -1, -1):
        res[i], p = res[i] * p, p * a[i]
    return res


add('product-of-array-except-self', product, ([0, 0],), ([2, 3],), ([5, 0, 2],), ([-1, -1, -1, -1],))


def rotated(a, t):
    return a.index(t) if t in a else -1


add('search-in-rotated-sorted-array', rotated, ([4, 5, 6, 7, 0, 1, 2], 3), ([1], 0), ([3, 1], 1), ([5, 1, 3], 5))
add('search-a-2d-matrix', lambda m, t: any(t in r for r in m),
    ([[1]], 1), ([[1]], 2), ([[1, 3, 5, 7], [10, 11, 16, 20], [23, 30, 34, 60]], 60), ([[1, 3]], 0))
add('search-a-2d-matrix-ii', lambda m, t: any(t in r for r in m),
    ([[1, 4], [2, 5]], 3), ([[-5]], -5), ([[1, 4, 7], [2, 5, 8], [3, 6, 9]], 9))


def window_max(a, k):
    q, res = deque(), []
    for i, x in enumerate(a):
        while q and a[q[-1]] <= x:
            q.pop()
        q.append(i)
        if q[0] <= i - k:
            q.popleft()
        if i >= k - 1:
            res.append(a[q[0]])
    return res


add('sliding-window-maximum', window_max, ([1], 1), ([1, -1], 1), ([9, 8, 7, 6], 2), ([4, -2, 5, 5, 1], 5))


def trap(h):
    left = list(accumulate(h, max))
    right = list(accumulate(h[::-1], max))[::-1]
    return sum(min(a, b) - x for a, b, x in zip(left, right, h))


add('trapping-rain-water', trap, ([4, 2, 0, 3, 2, 5],), ([1],), ([3, 2, 1],), ([5, 0, 0, 5],))


@lru_cache(None)
def paths(m, n):
    return 1 if m == 1 or n == 1 else paths(m - 1, n) + paths(m, n - 1)


add('unique-paths', paths, (3, 2), (1, 1), (10, 10), (1, 50))
add('valid-anagram', lambda s, t: Counter(s) == Counter(t), ('rat', 'car'), ('a', 'ab'), ('aacc', 'ccac'), ('listen', 'silent'))


def palindrome(s):
    t = [c.lower() for c in s if c.isalnum()]
    return t == t[::-1]


add('valid-palindrome', palindrome, ('race a car',), (' ',), ('0P',), ('ab_a',))


def parens(s):
    st = []
    for c in s:
        if c in '([{':
            st.append(c)
        elif not st or st.pop() + c not in ('()', '[]', '{}'):
            return False
    return not st


add('valid-parentheses', parens, ('(]',), ('([)]',), ('{[]}',), ('(',), (']',))


def word_break(s, words):
    ok = [True] + [False] * len(s)
    for i in range(1, len(s) + 1):
        ok[i] = any(ok[i - len(w)] and s[i - len(w):i] == w for w in words if len(w) <= i)
    return ok[-1]


add('word-break', word_break, ('applepenapple', ['apple', 'pen']), ('catsandog', ['cats', 'dog', 'sand', 'and', 'cat']),
    ('a', ['b']), ('aaaaaaa', ['aaaa', 'aaa']))


def ladder(b, e, words):
    words, q, seen = set(words), deque([(b, 1)]), {b}
    while q:
        w, d = q.popleft()
        if w == e:
            return d
        for n in words - seen:
            if sum(x != y for x, y in zip(w, n)) == 1:
                seen.add(n)
                q.append((n, d + 1))
    return 0


add('word-ladder', ladder, ('hit', 'cog', ['hot', 'dot', 'dog', 'lot', 'log']), ('a', 'c', ['a', 'b', 'c']), ('hot', 'dog', ['hot', 'dog']))


def p132(a):
    st, k = [], float('-inf')
    for x in reversed(a):
        if x < k:
            return True
        while st and st[-1] < x:
            k = st.pop()
        st.append(x)
    return False


add('132-pattern', p132, ([3, 1, 4, 2],), ([-1, 3, 2, 0],), ([1],), ([1, 0, 1, -4, -3],))


def closest3(a, t):
    return min((sum(c) for c in combinations(a, 3)), key=lambda s: abs(s - t))


add('3sum-closest', closest3, ([0, 0, 0], 1), ([1, 1, 1, 1], 0), ([-100, -98, -2, -1], -101))
add('3sum-smaller', lambda a, t: sum(sum(c) < t for c in combinations(a, 3)), ([], 0), ([0], 0), ([3, 1, 0, -2], 4))
add('arranging-coins', lambda n: int(((8 * n + 1) ** 0.5 - 1) // 2), (8,), (1,), (6,), (2147483647,))


def cookies(g, s):
    g, i = sorted(g), 0
    for x in sorted(s):
        if i < len(g) and x >= g[i]:
            i += 1
    return i


add('assign-cookies', cookies, ([1, 2], [1, 2, 3]), ([1, 2], []), ([10, 9, 8, 7], [5, 6, 7, 8]))


def asteroids(a):
    st = []
    for x in a:
        while st and x < 0 < st[-1] and st[-1] < -x:
            st.pop()
        if st and x < 0 < st[-1]:
            if st[-1] == -x:
                st.pop()
        else:
            st.append(x)
    return st


add('asteroid-collision', asteroids, ([8, -8],), ([10, 2, -5],), ([-2, -1, 1, 2],), ([1, -2, -2, -2],))


def backspace(s):
    st = []
    for c in s:
        if c != '#':
            st.append(c)
        elif st:
            st.pop()
    return st


add('backspace-string-compare', lambda s, t: backspace(s) == backspace(t), ('ab##', 'c#d#'), ('a#c', 'b'), ('a##c', '#a#c'))


def stock_k(k, p):
    buy, sell = [float('-inf')] * (k + 1), [0] * (k + 1)
    for x in p:
        for i in range(1, k + 1):
            buy[i] = max(buy[i], sell[i - 1] - x)
            sell[i] = max(sell[i], buy[i] + x)
    return sell[k]


add('best-time-to-buy-and-sell-stock-iii', lambda p: stock_k(2, p), ([1, 2, 3, 4, 5],), ([7, 6, 4, 3, 1],), ([1],), ([1, 2, 4, 2, 5, 7, 2, 4, 9, 0],))
add('best-time-to-buy-and-sell-stock-iv', stock_k, (2, [3, 2, 6, 5, 0, 3]), (0, [1, 3]), (1, [1, 5, 2, 8]), (100, [1, 2, 4]))


def cooldown(p):
    hold, sold, rest = float('-inf'), 0, 0
    for x in p:
        hold, sold, rest = max(hold, rest - x), hold + x, max(rest, sold)
    return max(sold, rest)


add('best-time-to-buy-and-sell-stock-with-cooldown', cooldown, ([1],), ([2, 1],), ([1, 2, 4],), ([6, 1, 3, 2, 4, 7],))


def boats(p, limit):
    p = sorted(p)
    i, j, n = 0, len(p) - 1, 0
    while i <= j:
        if p[i] + p[j] <= limit:
            i += 1
        j -= 1
        n += 1
    return n


for name in ('boats-to-save-people', 'boats-to-save-people-greedy'):
    add(name, boats, ([3, 5, 3, 4], 5), ([5], 5), ([2, 2, 2, 2], 4))


def burst(a):
    v = [1] + a + [1]

    @lru_cache(None)
    def go(i, j):
        return max((go(i, k) + v[i] * v[k] * v[j] + go(k, j) for k in range(i + 1, j)), default=0)

    return go(0, len(v) - 1)


add('burst-balloons', burst, ([1, 5],), ([5],), ([9, 76, 64, 21, 97, 60],))


def candy(r):
    c = [1] * len(r)
    for i in range(1, len(r)):
        if r[i] > r[i - 1]:
            c[i] = c[i - 1] + 1
    for i in range(len(r) - 2, -1, -1):
        if r[i] > r[i + 1]:
            c[i] = max(c[i], c[i + 1] + 1)
    return sum(c)


add('candy', candy, ([1, 2, 2],), ([1],), ([5, 4, 3, 2, 1],), ([1, 3, 4, 5, 2],))


def ship(w, d):
    l, r = max(w), sum(w)
    while l < r:
        m = (l + r) // 2
        days, load = 1, 0
        for x in w:
            if load + x > m:
                days, load = days + 1, 0
            load += x
        if days <= d:
            r = m
        else:
            l = m + 1
    return l


add('capacity-to-ship-packages-within-d-days', ship, ([3, 2, 2, 4, 1, 4], 3), ([1, 2, 3, 1, 1], 4), ([10], 1))


def fleet(target, pos, speed):
    n, t = 0, 0
    for p, s in sorted(zip(pos, speed), reverse=True):
        cur = (target - p) / s
        if cur > t:
            n, t = n + 1, cur
    return n


add('car-fleet', fleet, (10, [3], [3]), (100, [0, 2, 4], [4, 2, 1]), (10, [6, 8], [3, 2]))


def pooling(trips, cap):
    ev = sorted([(s, n) for n, s, e in trips] + [(e, -n) for n, s, e in trips])
    return all(x <= cap for x in accumulate(d for _, d in ev))


add('car-pooling', pooling, ([[2, 1, 5], [3, 3, 7]], 5), ([[2, 1, 5], [3, 5, 7]], 3), ([[3, 2, 7], [3, 7, 9], [8, 3, 9]], 11))
add('check-if-array-pairs-are-divisible-by-k',
    lambda a, k: (lambda c: all((c[i] == c[k - i]) if i else c[0] % 2 == 0 for i in list(c)))(Counter(x % k for x in a)),
    ([1, 2, 3, 4, 5, 6], 7), ([1, 2, 3, 4, 5, 6], 10), ([-10, 10], 2), ([-1, 1, -2, 2, -3, 3], 3))


def comb4(a, t):
    dp = [1] + [0] * t
    for i in range(1, t + 1):
        dp[i] = sum(dp[i - x] for x in a if x <= i)
    return dp[t]


add('combination-sum-iv', comb4, ([9], 3), ([1, 2], 10), ([3], 3))
add('contains-duplicate', lambda a: len(set(a)) != len(a), ([1, 2, 3, 4],), ([1, 1, 1, 3, 3],), ([7],), (list(range(3000)) + [0],))


def contiguous(a):
    first, s, best = {0: -1}, 0, 0
    for i, x in enumerate(a):
        s += 1 if x else -1
        best = max(best, i - first.setdefault(s, i))
    return best


add('contiguous-array', contiguous, ([0, 1],), ([0, 0, 0],), ([0, 1, 1, 0, 1, 1, 1, 0],))
add('continuous-subarray-sum',
    lambda a, k: any(sum(a[i:j]) % k == 0 for i in range(len(a)) for j in range(i + 2, len(a) + 1)),
    ([23, 2, 6, 4, 7], 13), ([5, 0, 0, 0], 3), ([1], 1), ([23, 2, 4, 6, 6], 7))


def nice(a, k):
    seen, s, n = Counter({0: 1}), 0, 0
    for x in a:
        s += x % 2
        n += seen[s - k]
        seen[s] += 1
    return n


add('count-number-of-nice-subarrays', nice, ([2, 4, 6], 1), ([2, 2, 2, 1, 2, 2, 1, 2, 2, 2], 2), ([1], 1))
add('count-of-smaller-numbers-after-self', lambda a: [sum(y < x for y in a[i + 1:]) for i, x in enumerate(a)],
    ([-1],), ([-1, -1],), ([2, 0, 1],))


def vowels(n):
    a = e = i = o = u = 1
    for _ in range(n - 1):
        a, e, i, o, u = e + i + u, a + i, e + o, i, i + o
    return (a + e + i + o + u) % 1000000007


add('count-vowels-permutation', vowels, (1,), (2,), (144,))


def decode(s):
    st, cur, num = [], '', 0
    for c in s:
        if c.isdigit():
            num = num * 10 + int(c)
        elif c == '[':
            st.append((cur, num))
            cur, num = '', 0
        elif c == ']':
            prev, n = st.pop()
            cur = prev + cur * n
        else:
            cur += c
    return cur


add('decode-string', decode, ('3[a2[c]]',), ('2[abc]3[cd]ef',), ('10[z]',), ('abc',))


def decodings(s):
    @lru_cache(None)
    def go(i):
        if i == len(s):
            return 1
        if s[i] == '0':
            return 0
        return go(i + 1) + (go(i + 2) if i + 1 < len(s) and int(s[i:i + 2]) <= 26 else 0)

    return go(0)


add('decode-ways', decodings, ('12',), ('06',), ('10',), ('2101',), ('111111111111',))


def distinct(s, t):
    dp = [1] + [0] * len(t)
    for c in s:
        for j in range(len(t), 0, -1):
            if t[j - 1] == c:
                dp[j] += dp[j - 1]
    return dp[-1]


add('distinct-subsequences', distinct, ('babgbag', 'bag'), ('a', 'b'), ('aaaa', 'aa'))


def edit(a, b):
    prev = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        cur = [i]
        for j, y in enumerate(b, 1):
            cur.append(min(prev[j] + 1, cur[-1] + 1, prev[j - 1] + (x != y)))
        prev = cur
    return prev[-1]


add('edit-distance', edit, ('intention', 'execution'), ('', 'abc'), ('abc', 'abc'), ('a', ''))
add('find-all-anagrams-in-a-string', lambda s, p: [i for i in range(len(s) - len(p) + 1) if Counter(s[i:i + len(p)]) == Counter(p)],
    ('abab', 'ab'), ('a', 'aa'), ('aaaaa', 'aa'))
add('find-all-numbers-disappeared-in-an-array', lambda a: [i for i in range(1, len(a) + 1) if i not in set(a)],
    ([1, 1],), ([1],), ([2, 2, 2, 2],))
add('find-first-and-last-position-of-element-in-sorted-array',
    lambda a, t: [bisect_left(a, t), bisect_right(a, t) - 1] if t in a else [-1, -1],
    ([5, 7, 7, 8, 8, 10], 6), ([], 0), ([1], 1), ([2, 2, 2, 2], 2))


def pivot(a):
    total, left = sum(a), 0
    for i, x in enumerate(a):
        if left == total - left - x:
            return i
        left += x
    return -1


add('find-pivot-index', pivot, ([1, 2, 3],), ([2, 1, -1],), ([0],), ([-1, -1, 0, 1, 1, 0],))
add('find-the-duplicate-number-ll', lambda a: Counter(a).most_common(1)[0][0], ([3, 1, 3, 4, 2],), ([1, 1],), ([2, 2, 2, 2, 2],))


def town(n, trust):
    score = [0] * (n + 1)
    for a, b in trust:
        score[a] -= 1
        score[b] += 1
    return next((i for i in range(1, n + 1) if score[i] == n - 1), -1)


add('find-the-town-judge', town, (3, [[1, 3], [2, 3]]), (3, [[1, 3], [2, 3], [3, 1]]), (1, []))


def missing_positive(a):
    s, i = set(a), 1
    while i in s:
        i += 1
    return i


add('first-missing-positive', missing_positive, ([3, 4, -1, 1],), ([7, 8, 9, 11, 12],), ([1],), ([2, 1],))


def frequent(a, k):
    a, l, s, best = sorted(a), 0, 0, 0
    for r, x in enumerate(a):
        s += x
        while x * (r - l + 1) - s > k:
            s -= a[l]
            l += 1
        best = max(best, r - l + 1)
    return best


add('frequency-of-the-most-frequent-element', frequent, ([1, 4, 8, 13], 5), ([3, 9, 6], 2), ([5], 100))


def at_most(s, k):
    c, l, best = Counter(), 0, 0
    for r, x in enumerate(s):
        c[x] += 1
        while len(c) > k:
            c[s[l]] -= 1
            if not c[s[l]]:
                del c[s[l]]
            l += 1
        best = max(best, r - l + 1)
    return best


add('fruit-into-baskets', lambda a: at_most(a, 2), ([0, 1, 2, 2],), ([1, 2, 3, 2, 2],), ([1],))
add('longest-substring-with-at-most-two-distinct-characters', lambda s: at_most(s, 2), ('ccaabbb',), ('a',), ('abc',))


def gas(g, c):
    if sum(g) < sum(c):
        return -1
    start = tank = 0
    for i in range(len(g)):
        tank += g[i] - c[i]
        if tank < 0:
            start, tank = i + 1, 0
    return start


add('gas-station', gas, ([2, 3, 4], [3, 4, 3]), ([5], [4]), ([5, 1, 2, 3, 4], [4, 4, 1, 5, 1]))


def equal_budget(s, t, k):
    cost = [abs(ord(a) - ord(b)) for a, b in zip(s, t)]
    l = total = best = 0
    for r, x in enumerate(cost):
        total += x
        while total > k:
            total -= cost[l]
            l += 1
        best = max(best, r - l + 1)
    return best


add('get-equal-substrings-within-budget', equal_budget, ('abcd', 'cdef', 3), ('abcd', 'acde', 0), ('a', 'z', 25))


def grumpy(c, g, m):
    base = sum(x for x, y in zip(c, g) if not y)
    return base + max(sum(x for x, y in zip(c[i:i + m], g[i:i + m]) if y) for i in range(len(c) - m + 1))


add('grumpy-bookstore-owner', grumpy, ([1], [0], 1), ([4, 10, 10], [1, 1, 0], 2), ([2, 6, 6, 9], [0, 0, 1, 1], 1))


def h_index(c):
    return sum(x >= i for i, x in enumerate(sorted(c, reverse=True), 1))


add('h-index', h_index, ([1, 3, 1],), ([0],), ([100],), ([4, 4, 4, 4],))


def straights(a, k):
    c = Counter(a)
    for x in sorted(c):
        n = c[x]
        if n:
            for y in range(x, x + k):
                if c[y] < n:
                    return False
                c[y] -= n
    return True


add('hand-of-straights', straights, ([1, 2, 3, 4, 5], 4), ([1], 1), ([8, 10, 12], 3))
add('heaters', lambda h, w: max(min(abs(x - y) for y in w) for x in h),
    ([1, 2, 3, 4], [1, 4]), ([1, 5], [2]), ([282475249], [622650073]))


def rob(a):
    x = y = 0
    for v in a:
        x, y = y, max(y, x + v)
    return y


add('house-robber', rob, ([2, 7, 9, 3, 1],), ([5],), ([2, 1, 1, 2],), ([100, 1, 1, 100],))
add('house-robber-ii', lambda a: a[0] if len(a) == 1 else max(rob(a[1:]), rob(a[:-1])), ([1, 2, 3, 1],), ([1, 2, 3],), ([5],), ([200, 3, 140, 20, 10],))


def integer_break(n):
    dp = [0, 1]
    for i in range(2, n + 1):
        dp.append(max(max(j, dp[j]) * max(i - j, dp[i - j]) for j in range(1, i)))
    return dp[n]


add('integer-break', integer_break, (2,), (3,), (8,), (58,))


def interleave(a, b, c):
    if len(a) + len(b) != len(c):
        return False

    @lru_cache(None)
    def go(i, j):
        k = i + j
        if k == len(c):
            return True
        return (i < len(a) and a[i] == c[k] and go(i + 1, j)) or (j < len(b) and b[j] == c[k] and go(i, j + 1))

    return bool(go(0, 0))


add('interleaving-string', interleave, ('aabcc', 'dbbca', 'aadbbbaccc'), ('', '', ''), ('a', 'b', 'ab'), ('a', '', 'aa'))


def intersections(a, b):
    out = []
    for s, e in a:
        for x, y in b:
            if max(s, x) <= min(e, y):
                out.append([max(s, x), min(e, y)])
    return sorted(out)


add('interval-list-intersections', intersections, ([[1, 3], [5, 9]], []), ([[1, 7]], [[3, 10]]), ([], [[4, 8]]))


def dialer(n):
    moves = [[4, 6], [6, 8], [7, 9], [4, 8], [0, 3, 9], [], [0, 1, 7], [2, 6], [1, 3], [2, 4]]
    dp = [1] * 10
    for _ in range(n - 1):
        dp = [sum(dp[j] for j in moves[i]) % 1000000007 for i in range(10)]
    return sum(dp) % 1000000007


add('knight-dialer', dialer, (1,), (3,), (3131,))


def lemonade(bills):
    five = ten = 0
    for b in bills:
        if b == 5:
            five += 1
        elif b == 10:
            five, ten = five - 1, ten + 1
        elif ten:
            five, ten = five - 1, ten - 1
        else:
            five -= 3
        if five < 0:
            return False
    return True


add('lemonade-change', lemonade, ([5, 5, 10, 10, 20],), ([10],), ([5, 5, 5, 20],))
add('longest-harmonious-subsequence', lambda a: (lambda c: max((c[x] + c[x + 1] for x in c if x + 1 in c), default=0))(Counter(a)),
    ([1, 2, 3, 4],), ([1, 1, 1, 1],), ([-1, 0, -1, 0],))


def replace_longest(s, k):
    c, l, top, best = Counter(), 0, 0, 0
    for r, x in enumerate(s):
        c[x] += 1
        top = max(top, c[x])
        if r - l + 1 - top > k:
            c[s[l]] -= 1
            l += 1
        best = max(best, r - l + 1)
    return best


add('longest-repeating-character-replacement', replace_longest, ('ABAB', 2), ('A', 0), ('ABCDE', 1))
add('majority-element', lambda a: Counter(a).most_common(1)[0][0], ([2, 2, 1, 1, 1, 2, 2],), ([1],), ([-5, -5, 3],))
add('max-chunks-to-make-sorted', lambda a: sum(m == i for i, m in enumerate(accumulate(a, max))), ([1, 0, 2, 3, 4],), ([0],), ([0, 1, 2],), ([2, 0, 1, 3],))


def ones3(a, k):
    l = zeros = best = 0
    for r, x in enumerate(a):
        zeros += x == 0
        while zeros > k:
            zeros -= a[l] == 0
            l += 1
        best = max(best, r - l + 1)
    return best


add('max-consecutive-ones-iii', ones3, ([0, 0, 1, 1, 0, 0, 1, 1, 1, 0, 1, 1, 0, 0, 0, 1, 1, 1, 1], 3), ([0, 0, 0], 0), ([1, 1], 0))


def ksum(a, k):
    c, n = Counter(), 0
    for x in a:
        if c[k - x]:
            c[k - x] -= 1
            n += 1
        else:
            c[x] += 1
    return n


add('max-number-of-k-sum-pairs', ksum, ([3, 1, 3, 4, 3], 6), ([1], 2), ([2, 2, 2, 2], 4))
add('maximum-length-of-repeated-subarray',
    lambda a, b: max([0] + [n for i in range(len(a)) for n in range(1, len(a) - i + 1) if any(a[i:i + n] == b[j:j + n] for j in range(len(b) - n + 1))]),
    ([0, 0, 0, 0, 0], [0, 0, 0, 0, 0]), ([1], [2]), ([1, 2, 3], [3, 2, 1]))


def max_product(a):
    hi = lo = best = a[0]
    for x in a[1:]:
        hi, lo = max(x, hi * x, lo * x), min(x, hi * x, lo * x)
        best = max(best, hi)
    return best


add('maximum-product-subarray', max_product, ([-2, 0, -1],), ([-2],), ([-2, 3, -4],), ([0, 2],))


def max_sub(a):
    cur = best = a[0]
    for x in a[1:]:
        cur = max(x, cur + x)
        best = max(best, cur)
    return best


add('maximum-subarray', max_sub, ([1],), ([5, 4, -1, 7, 8],), ([-3, -2, -5],), ([-1],))


def truck(boxes, size):
    total = 0
    for n, u in sorted(boxes, key=lambda b: -b[1]):
        take = min(n, size)
        total, size = total + take * u, size - take
    return total


add('maximum-units-on-a-truck', truck, ([[5, 10], [2, 5], [4, 7], [3, 9]], 10), ([[1, 1]], 5), ([[10, 3]], 1))


def min_cost(c):
    a = b = 0
    for i in range(2, len(c) + 1):
        a, b = b, min(b + c[i - 1], a + c[i - 2])
    return b


add('min-cost-climbing-stairs', min_cost, ([1, 100, 1, 1, 1, 100, 1, 1, 100, 1],), ([0, 0],), ([5, 3],))


def tickets(days, costs):
    need, dp = set(days), [0] * (days[-1] + 1)
    for d in range(1, days[-1] + 1):
        dp[d] = dp[d - 1] if d not in need else min(dp[max(0, d - n)] + c for n, c in zip((1, 7, 30), costs))
    return dp[-1]


add('minimum-cost-for-tickets', tickets, ([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 30, 31], [2, 7, 15]), ([365], [2, 7, 15]), ([1, 4], [7, 2, 15]))
add('minimum-cost-to-move-chips', lambda p: min(sum(x % 2 for x in p), sum(1 - x % 2 for x in p)), ([2, 2, 2, 3, 3],), ([1, 1000000000],), ([7],))


def unique_increment(a):
    need = moves = 0
    for x in sorted(a):
        need = max(need, x)
        moves += need - x
        need += 1
    return moves


add('minimum-increment-to-make-array-unique', unique_increment, ([3, 2, 1, 2, 1, 7],), ([1],), ([0, 0, 0, 0],))


def arrows(v):
    n, end = 0, None
    for s, e in sorted(v, key=lambda p: p[1]):
        if end is None or s > end:
            n, end = n + 1, e
    return n


add('minimum-number-of-arrows-to-burst-balloons', arrows, ([[1, 2], [3, 4], [5, 6], [7, 8]],), ([[1, 2], [2, 3], [3, 4], [4, 5]],), ([[-2147483646, -2147483645], [2147483646, 2147483647]],))


def reduce_x(a, x):
    target, l, s, best = sum(a) - x, 0, 0, -1
    for r, v in enumerate(a):
        s += v
        while l <= r and s > target:
            s -= a[l]
            l += 1
        if s == target:
            best = max(best, r - l + 1)
    return -1 if best < 0 else len(a) - best


add('minimum-operations-to-reduce-x-to-zero', reduce_x, ([5, 6, 7, 8, 9], 4), ([3, 2, 20, 1, 1, 3], 10), ([1, 1], 2), ([1, 1], 3))


def min_len(t, a):
    l = s = 0
    best = len(a) + 1
    for r, x in enumerate(a):
        s += x
        while s >= t:
            best = min(best, r - l + 1)
            s -= a[l]
            l += 1
    return best if best <= len(a) else 0


add('minimum-size-subarray-sum', min_len, (4, [1, 4, 4]), (11, [1, 1, 1, 1, 1, 1, 1, 1]), (15, [1, 2, 3, 4, 5]))


add('missing-number-binary-search', lambda a: len(a) * (len(a) + 1) // 2 - sum(a), ([0, 1],), ([9, 6, 4, 2, 3, 5, 7, 0, 1],), ([0],), ([1],))
add('move-zeroes', lambda a: [x for x in a if x] + [x for x in a if not x], ([0],), ([1, 2],), ([0, 0, 1],), ([-1, 0, -2, 0],))
add('next-greater-element-i', lambda a, b: [next((y for y in b[b.index(x) + 1:] if y > x), -1) for x in a],
    ([2, 4], [1, 2, 3, 4]), ([1], [1]), ([3, 1], [1, 2, 3]))
add('next-greater-element-ii', lambda a: [next((y for y in a[i + 1:] + a[:i] if y > x), -1) for i, x in enumerate(a)],
    ([1, 2, 3, 4, 3],), ([5],), ([3, 3, 3],), ([5, 4, 3, 2, 1],))


def next_perm(a):
    a = a[:]
    i = len(a) - 2
    while i >= 0 and a[i] >= a[i + 1]:
        i -= 1
    if i >= 0:
        j = len(a) - 1
        while a[j] <= a[i]:
            j -= 1
        a[i], a[j] = a[j], a[i]
    a[i + 1:] = reversed(a[i + 1:])
    return a


add('next-permutation', next_perm, ([3, 2, 1],), ([1, 1, 5],), ([1],), ([1, 3, 2],))
add('number-of-substrings-containing-all-three-characters',
    lambda s: sum(len(set(s[i:j])) == 3 for i in range(len(s)) for j in range(i + 3, len(s) + 1)),
    ('aaacb',), ('abc',), ('aaaa',))


def zeroes(strs, m, n):
    dp = {(0, 0): 0}
    for s in strs:
        z, o = s.count('0'), s.count('1')
        for (a, b), v in list(dp.items()):
            if a + z <= m and b + o <= n:
                dp[(a + z, b + o)] = max(dp.get((a + z, b + o), 0), v + 1)
    return max(dp.values())


add('ones-and-zeroes', zeroes, (['10', '0', '1'], 1, 1), (['111'], 0, 0), (['0', '0', '0'], 2, 0))


def fence(n, k):
    same, diff = 0, k
    for _ in range(n - 1):
        same, diff = diff, (same + diff) * (k - 1)
    return same + diff


add('paint-fence', fence, (1, 1), (7, 2), (4, 3))


def paint(c):
    a = b = d = 0
    for x, y, z in c:
        a, b, d = x + min(b, d), y + min(a, d), z + min(a, b)
    return min(a, b, d)


add('paint-house', paint, ([[7, 6, 2]],), ([[1, 2, 3], [1, 2, 3]],), ([[3, 5, 3], [6, 17, 6], [7, 13, 18], [9, 10, 18]],))
add('palindromic-substrings', lambda s: sum(s[i:j] == s[i:j][::-1] for i in range(len(s)) for j in range(i + 1, len(s) + 1)),
    ('abc',), ('a',), ('abba',), ('racecar',))


def subset(a, t):
    reach = {0}
    for x in a:
        reach |= {s + x for s in reach}
    return t in reach


add('partition-equal-subset-sum', lambda a: sum(a) % 2 == 0 and subset(a, sum(a) // 2), ([1, 2, 3, 5],), ([1],), ([2, 2, 1, 1],), ([100, 99],))


def labels(s):
    last = {c: i for i, c in enumerate(s)}
    out, start, end = [], 0, 0
    for i, c in enumerate(s):
        end = max(end, last[c])
        if i == end:
            out.append(i - start + 1)
            start = i + 1
    return out


add('partition-labels', labels, ('eccbbbbdec',), ('a',), ('abc',))


def k_subsets(a, k):
    t, rem = divmod(sum(a), k)
    if rem:
        return False

    @lru_cache(None)
    def go(used, cur):
        if used == (1 << len(a)) - 1:
            return True
        return any(not used >> i & 1 and cur + x <= t and go(used | 1 << i, (cur + x) % t) for i, x in enumerate(a))

    return go(0, 0)


add('partition-to-k-equal-sum-subsets', k_subsets, ([1, 2, 3, 4], 3), ([2, 2, 2, 2], 4), ([1, 1, 1, 1, 2, 2, 2, 2], 2))


def pascal(n):
    rows = [[1]]
    while len(rows) < n:
        r = rows[-1]
        rows.append([a + b for a, b in zip([0] + r, r + [0])])
    return rows


add('pascals-triangle', pascal, (1,), (2,), (10,))


def squares(n):
    dp = [0]
    for i in range(1, n + 1):
        dp.append(1 + min(dp[i - j * j] for j in range(1, int(i ** .5) + 1)))
    return dp[n]


add('perfect-squares', squares, (13,), (1,), (4,), (7168,))


def permutation_in(p, s):
    return any(Counter(s[i:i + len(p)]) == Counter(p) for i in range(len(s) - len(p) + 1))


add('permutation-in-string', permutation_in, ('ab', 'eidboaoo'), ('a', 'a'), ('abc', 'bbbca'), ('hello', 'ooolleoooleh'))
add('range-sum-query-immutable', lambda a, l, r: sum(a[l:r + 1]), ([-2, 0, 3, -5, 2, -1], 2, 5), ([-2, 0, 3, -5, 2, -1], 0, 5), ([7], 0, 0))


def reduce_half(a):
    removed = n = 0
    for _, c in Counter(a).most_common():
        removed, n = removed + c, n + 1
        if removed * 2 >= len(a):
            return n


add('reduce-array-size-to-the-half', reduce_half, ([7, 7, 7, 7, 7, 7],), ([1, 2, 3, 4],), ([1, 1, 2, 2, 3, 3],))


def adjacent_k(s, k):
    st = []
    for c in s:
        if st and st[-1][0] == c:
            st[-1][1] += 1
        else:
            st.append([c, 1])
        if st[-1][1] == k:
            st.pop()
    return ''.join(c * n for c, n in st)


add('remove-all-adjacent-duplicates-in-string', lambda s: adjacent_k(s, 2), ('azxxzy',), ('aa',), ('abc',), ('aaaaaaaaa',))
add('remove-all-adjacent-duplicates-in-string-ii', adjacent_k, ('abcd', 2), ('pbbcggttciiippooaais', 2), ('aaa', 3))


def remove_letters(s):
    last = {c: i for i, c in enumerate(s)}
    st = []
    for i, c in enumerate(s):
        if c not in st:
            while st and st[-1] > c and last[st[-1]] > i:
                st.pop()
            st.append(c)
    return ''.join(st)


add('remove-duplicate-letters', remove_letters, ('cbacdcbc',), ('a',), ('bbaac',))
add('remove-duplicates-from-sorted-array', lambda a: len(set(a)), ([0, 0, 1, 1, 1, 2, 2, 3, 3, 4],), ([1],), ([1, 2, 3],))
add('remove-duplicates-from-sorted-array-ii', lambda a: sum(min(c, 2) for c in Counter(a).values()), ([0, 0, 1, 1, 1, 1, 2, 3, 3],), ([1],), ([2, 2, 2],))


def balanced_replace(s):
    n, q = len(s), len(s) // 4
    for size in range(n + 1):
        for i in range(n - size + 1):
            if all(v <= q for v in Counter(s[:i] + s[i + size:]).values()):
                return size


add('replace-the-substring-for-balanced-string', balanced_replace, ('QQWE',), ('QQQW',), ('QQQQ',))


def rotate(a, k):
    k %= len(a)
    return a[-k:] + a[:-k] if k else a


add('rotate-array', rotate, ([-1, -100, 3, 99], 2), ([1], 0), ([1, 2], 3), ([1, 2, 3], 3))


def doll(env):
    return lis([h for _, h in sorted(env, key=lambda e: (e[0], -e[1]))])


add('russian-doll-envelopes', doll, ([[1, 1], [1, 1], [1, 1]],), ([[4, 5], [4, 6], [6, 7], [2, 3], [1, 1]],), ([[1, 3]],))


def unsorted(a):
    bad = [i for i, (x, y) in enumerate(zip(a, sorted(a))) if x != y]
    return bad[-1] - bad[0] + 1 if bad else 0


add('shortest-unsorted-continuous-subarray', unsorted, ([1, 2, 3, 4],), ([1],), ([2, 1],), ([1, 3, 2, 2, 2],))


def simplify(p):
    st = []
    for part in p.split('/'):
        if part == '..':
            if st:
                st.pop()
        elif part not in ('', '.'):
            st.append(part)
    return '/' + '/'.join(st)


add('simplify-path', simplify, ('/../',), ('/a/./b/../../c/',), ('/...',), ('/a//b////c/d//././/..',))


def single(a):
    r = 0
    for x in a:
        r ^= x
    return r


add('single-element-in-a-sorted-array', single, ([3, 3, 7, 7, 10, 11, 11],), ([1],), ([1, 2, 2],), ([1, 1, 2],))
add('sort-colors', sorted, ([2, 0, 1],), ([0],), ([1, 1],), ([2, 2, 0, 0, 1],))
add('split-a-string-in-balanced-strings', lambda s: list(accumulate(1 if c == 'R' else -1 for c in s)).count(0), ('RLRRRLLRLL',), ('LLLLRRRR',), ('RL',))


def split_largest(a, k):
    return ship(a, k)


add('split-array-largest-sum', split_largest, ([1, 2, 3, 4, 5], 2), ([1, 4, 4], 3), ([10], 1))
add('sqrtx', lambda x: int(x ** 0.5), (4,), (0,), (1,), (2147395599,), (2147483647,))
add('squares-of-a-sorted-array', lambda a: sorted(x * x for x in a), ([-7, -3, 2, 3, 11],), ([-1],), ([-5, -4],))


def stone(p):
    return True


add('stone-game', stone, ([3, 7, 2, 3],))
add('subarray-sum-equals-k', lambda a, k: sum(sum(a[i:j]) == k for i in range(len(a)) for j in range(i + 1, len(a) + 1)),
    ([1, 2, 3], 3), ([1], 0), ([-1, -1, 1], 0), ([0, 0, 0], 0))
add('subarray-sums-divisible-by-k', lambda a, k: sum(sum(a[i:j]) % k == 0 for i in range(len(a)) for j in range(i + 1, len(a) + 1)),
    ([5], 9), ([-1, 2, 9], 2), ([0, 0], 3))
add('subarrays-with-k-different-integers', lambda a, k: sum(len(set(a[i:j])) == k for i in range(len(a)) for j in range(i + 1, len(a) + 1)),
    ([1, 2, 1, 3, 4], 3), ([1], 1), ([2, 2, 2], 1))


def concat(s, words):
    n, total = len(words[0]), len(words[0]) * len(words)
    need = Counter(words)
    return [i for i in range(len(s) - total + 1) if Counter(s[j:j + n] for j in range(i, i + total, n)) == need]


add('substring-with-concatenation-of-all-words', concat, ('wordgoodgoodgoodbestword', ['word', 'good', 'best', 'word']),
    ('barfoofoobarthefoobarman', ['bar', 'foo', 'the']), ('aaaa', ['aa', 'aa']))
add('sum-of-subarray-minimums', lambda a: sum(min(a[i:j]) for i in range(len(a)) for j in range(i + 1, len(a) + 1)) % 1000000007,
    ([11, 81, 94, 43, 3],), ([1],), ([2, 2, 2],))


def target_sum(a, t):
    c = Counter({0: 1})
    for x in a:
        n = Counter()
        for s, v in c.items():
            n[s + x] += v
            n[s - x] += v
        c = n
    return c[t]


add('target-sum', target_sum, ([1], 1), ([1], 2), ([0, 0, 0, 0, 1], 1))


def scheduler(t, n):
    c = Counter(t)
    top = max(c.values())
    return max(len(t), (top - 1) * (n + 1) + sum(v == top for v in c.values()))


for name in ('task-scheduler-array', 'task-scheduler-greedy'):
    add(name, scheduler, (['A', 'A', 'A', 'B', 'B', 'B'], 0), (['A'], 5), (['A', 'A', 'A', 'A', 'A', 'A', 'B', 'C', 'D', 'E', 'F', 'G'], 2))


def triangle(t):
    row = t[-1][:]
    for r in reversed(t[:-1]):
        row = [x + min(row[i], row[i + 1]) for i, x in enumerate(r)]
    return row[0]


add('triangle', triangle, ([[-10]],), ([[1], [2, 3]],), ([[-1], [2, 3], [1, -1, -3]],))


def valid_pal2(s):
    return any(t == t[::-1] for t in [s] + [s[:i] + s[i + 1:] for i in range(len(s))])


add('valid-palindrome-ii', valid_pal2, ('aba',), ('abc',), ('deeee',), ('ebcbbececabbacecbbcbe',))


def star_parens(s):
    lo = hi = 0
    for c in s:
        lo += 1 if c == '(' else -1
        hi += -1 if c == ')' else 1
        if hi < 0:
            return False
        lo = max(lo, 0)
    return lo == 0


add('valid-parenthesis-string', star_parens, ('()',), ('(*)',), (')(',), ('((*',), ('*',))


def regex(s, p):
    import re
    return re.fullmatch(p, s) is not None


add('regular-expression-matching', regex, ('aa', 'a'), ('ab', '.*'), ('aab', 'c*a*b'), ('mississippi', 'mis*is*p*.'))


def wildcard(s, p):
    import re
    return re.fullmatch(''.join('.*' if c == '*' else '.' if c == '?' else re.escape(c) for c in p), s) is not None


add('wildcard-matching', wildcard, ('aa', 'a'), ('cb', '?a'), ('adceb', '*a*b'), ('acdcb', 'a*c?b'))
