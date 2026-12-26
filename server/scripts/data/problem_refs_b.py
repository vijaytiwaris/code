"""Reference solutions + extra inputs (part B: trees, linked lists, graphs, matrices).

Trees arrive as level-order arrays and linked lists as plain arrays, exactly as a student's function receives them.
"""
import heapq
from collections import Counter, deque

from problem_refs_a import add


class Node:
    def __init__(self, v):
        self.v, self.l, self.r = v, None, None


def build(a):
    if not a or a[0] is None:
        return None
    root = Node(a[0])
    q, i = deque([root]), 1
    while q and i < len(a):
        n = q.popleft()
        for side in ('l', 'r'):
            if i < len(a) and a[i] is not None:
                child = Node(a[i])
                setattr(n, side, child)
                q.append(child)
            i += 1
    return root


def inorder(n):
    return inorder(n.l) + [n.v] + inorder(n.r) if n else []


def preorder(n):
    return [n.v] + preorder(n.l) + preorder(n.r) if n else []


def postorder(n):
    return postorder(n.l) + postorder(n.r) + [n.v] if n else []


def levels(n):
    out, row = [], [n] if n else []
    while row:
        out.append([x.v for x in row])
        row = [c for x in row for c in (x.l, x.r) if c]
    return out


def height(n):
    return 1 + max(height(n.l), height(n.r)) if n else 0


T1 = [3, 9, 20, None, None, 15, 7]
T2 = [1, 2, 3, 4, 5, None, 6]
T3 = [1, 2, None, 3, None, 4, None]
BST = [8, 3, 10, 1, 6, None, 14, None, None, 4, 7, 13]

add('binary-tree-level-order-traversal', lambda a: levels(build(a)), ([1],), ([],), (T2,), (T3,))
add('binary-tree-inorder-traversal', lambda a: inorder(build(a)), ([],), ([1],), (T2,), (BST,))
add('binary-tree-preorder-traversal', lambda a: preorder(build(a)), ([],), ([1],), (T2,), (BST,))
add('binary-tree-postorder-traversal', lambda a: postorder(build(a)), ([],), ([1],), (T2,), (BST,))
add('binary-tree-right-side-view', lambda a: [r[-1] for r in levels(build(a))], ([1, None, 3],), ([],), (T3,), (T2,))
add('binary-tree-zigzag-level-order-traversal', lambda a: [r[::-1] if i % 2 else r for i, r in enumerate(levels(build(a)))],
    ([1],), ([],), (T2,), (BST,))
add('maximum-depth-of-binary-tree', lambda a: height(build(a)), ([],), ([1],), (T3,), (BST,))


def min_depth(n):
    if not n:
        return 0
    kids = [min_depth(c) for c in (n.l, n.r) if c]
    return 1 + min(kids, default=0)


add('minimum-depth-of-binary-tree', lambda a: min_depth(build(a)), ([2, None, 3, None, 4, None, 5, None, 6],), ([],), (T2,))


def balanced(n):
    return not n or (abs(height(n.l) - height(n.r)) <= 1 and balanced(n.l) and balanced(n.r))


add('balanced-binary-tree', lambda a: balanced(build(a)), ([1, 2, 2, 3, 3, None, None, 4, 4],), ([],), (T3,), (T2,))


def diameter(n):
    return max(height(n.l) + height(n.r), diameter(n.l), diameter(n.r)) if n else 0


add('diameter-of-binary-tree', lambda a: diameter(build(a)), ([1, 2],), ([1],), (T3,), (BST,))


def mirror(a, b):
    if not a or not b:
        return a is b
    return a.v == b.v and mirror(a.l, b.r) and mirror(a.r, b.l)


add('symmetric-tree', lambda a: mirror(build(a), build(a)), ([1, 2, 2, None, 3, None, 3],), ([1],), ([1, 2, 2, None, 3, 3],))


def shape(n):
    return (n.v, shape(n.l), shape(n.r)) if n else None


add('same-tree', lambda a, b: shape(build(a)) == shape(build(b)), ([1, 2], [1, None, 2]), ([1, 2, 1], [1, 1, 2]), ([], []), ([1], []))


def subtree(a, b):
    target = shape(build(b))

    def go(n):
        return shape(n) == target or bool(n) and (go(n.l) or go(n.r))

    return go(build(a))


add('subtree-of-another-tree', subtree, ([3, 4, 5, 1, 2, None, None, None, None, 0], [4, 1, 2]), ([1, 1], [1]), ([1], [2]))


def valid_bst(a):
    v = inorder(build(a))
    return all(x < y for x, y in zip(v, v[1:]))


add('validate-binary-search-tree', valid_bst, ([5, 1, 4, None, None, 3, 6],), ([2, 2, 2],), ([5, 4, 6, None, None, 3, 7],), (BST,))
add('kth-smallest-element-in-a-bst', lambda a, k: inorder(build(a))[k - 1], ([5, 3, 6, 2, 4, None, None, 1], 3), (BST, 1), (BST, 9))


def max_path(a):
    best = -10 ** 9

    def go(n):
        nonlocal best
        if not n:
            return 0
        l, r = max(go(n.l), 0), max(go(n.r), 0)
        best = max(best, n.v + l + r)
        return n.v + max(l, r)

    go(build(a))
    return best


add('binary-tree-maximum-path-sum', max_path, ([1, 2, 3],), ([-3],), ([2, -1],), (BST,))


def good(a):
    def go(n, top):
        return (n.v >= top) + go(n.l, max(top, n.v)) + go(n.r, max(top, n.v)) if n else 0

    return go(build(a), -10 ** 9)


add('count-good-nodes-in-binary-tree', good, ([3, 3, None, 4, 2],), ([1],), ([-1, 5, -2, 4, 4, 2, -2],))


def root_paths(n, trail=()):
    if not n:
        return []
    trail = trail + (n.v,)
    if not n.l and not n.r:
        return [list(trail)]
    return root_paths(n.l, trail) + root_paths(n.r, trail)


add('path-sum', lambda a, t: any(sum(p) == t for p in root_paths(build(a))), ([1, 2, 3], 5), ([], 0), ([1, 2], 1), ([-2, None, -3], -5))
add('path-sum-ii', lambda a, t: [p for p in root_paths(build(a)) if sum(p) == t], ([1, 2, 3], 5), ([1, 2], 0), ([0, 1, 1], 1))


def path_sum3(a, t):
    def down(n, s):
        return (n.v == s) + down(n.l, s - n.v) + down(n.r, s - n.v) if n else 0

    def go(n):
        return down(n, t) + go(n.l) + go(n.r) if n else 0

    return go(build(a))


add('path-sum-iii', path_sum3, ([5, 4, 8, 11, None, 13, 4, 7, 2, None, None, 5, 1], 22), ([1], 0), ([0, 1, 1], 1))


def rob3(a):
    def go(n):
        if not n:
            return 0, 0
        l, r = go(n.l), go(n.r)
        return n.v + l[1] + r[1], max(l) + max(r)

    return max(go(build(a)))


add('house-robber-iii', rob3, ([3, 4, 5, 1, 3, None, 1],), ([1],), ([4, 1, None, 2, None, 3],))


def lca(a, p, q):
    def go(n):
        if not n or n.v in (p, q):
            return n
        l, r = go(n.l), go(n.r)
        return n if l and r else l or r

    return go(build(a)).v


add('lowest-common-ancestor-of-a-binary-tree', lca, ([3, 5, 1, 6, 2, 0, 8, None, None, 7, 4], 5, 4), ([1, 2], 1, 2),
    ([3, 5, 1, 6, 2, 0, 8, None, None, 7, 4], 7, 8))
add('lowest-common-ancestor-of-a-bst', lca, ([6, 2, 8, 0, 4, 7, 9, None, None, 3, 5], 2, 4), ([2, 1], 2, 1), ([6, 2, 8, 0, 4, 7, 9], 7, 9))

# ---- linked lists (arrays) ----
add('reverse-linked-list', lambda a: a[::-1], ([7],), ([1, 1, 2],), ([-1, 0, 1, 0],), (list(range(500)),))
add('merge-two-sorted-lists', lambda a, b: sorted(a + b), ([], [0]), ([5], [1, 2, 4]), ([-3, -1], [-2, -2]))
add('merge-k-sorted-lists', lambda ls: sorted(x for l in ls for x in l), ([],), ([[]],), ([[2], [1], [-1]],))
add('remove-nth-node-from-end-of-list', lambda a, n: a[:len(a) - n] + a[len(a) - n + 1:], ([1], 1), ([1, 2], 1), ([1, 2], 2))


def reorder(a):
    d, out = deque(a), []
    while d:
        out.append(d.popleft())
        if d:
            out.append(d.pop())
    return out


add('reorder-list', reorder, ([1, 2, 3, 4, 5],), ([1],), ([1, 2],))
add('sort-list', sorted, ([-1, 5, 3, 4, 0],), ([],), ([1],), ([2, 2, 1],))
add('insertion-sort-list', sorted, ([-1, 5, 3, 4, 0],), ([1],), ([3, 2, 1],))
add('remove-linked-list-elements', lambda a, v: [x for x in a if x != v], ([], 1), ([7, 7, 7, 7], 7), ([1, 2], 3))
add('palindrome-linked-list', lambda a: a == a[::-1], ([1, 2],), ([1],), ([1, 2, 3, 2, 1],), ([1, 0, 0],))
add('odd-even-linked-list', lambda a: a[::2] + a[1::2], ([2, 1, 3, 5, 6, 4, 7],), ([],), ([1],), ([1, 2],))
add('swap-nodes-in-pairs', lambda a: [a[i ^ 1] if (i ^ 1) < len(a) else a[i] for i in range(len(a))], ([],), ([1],), ([1, 2, 3],))
add('partition-list', lambda a, x: [v for v in a if v < x] + [v for v in a if v >= x], ([2, 1], 2), ([], 0), ([5, 6, 1], 3))


def reverse_k(a, k):
    out = []
    for i in range(0, len(a), k):
        g = a[i:i + k]
        out += g[::-1] if len(g) == k else g
    return out


add('reverse-nodes-in-k-group', reverse_k, ([1, 2, 3, 4, 5], 3), ([1], 1), ([1, 2, 3, 4], 4))
add('rotate-list', lambda a, k: a[-(k % len(a)):] + a[:-(k % len(a))] if a and k % len(a) else a, ([0, 1, 2], 4), ([], 3), ([1], 99), ([1, 2], 2))


def add_numbers(a, b):
    n = int(''.join(map(str, a[::-1]))) + int(''.join(map(str, b[::-1])))
    return [int(c) for c in str(n)[::-1]]


add('add-two-numbers', add_numbers, ([0], [0]), ([9, 9, 9, 9, 9, 9, 9], [9, 9, 9, 9]), ([5], [5]))
add('plus-one-linked-list', lambda a: [int(c) for c in str(int(''.join(map(str, a))) + 1)], ([0],), ([9, 9, 9],), ([1, 9],))

# ---- graphs and grids ----


def can_finish(n, pre):
    return len(order(n, pre)) == n


def order(n, pre):
    g, deg = [[] for _ in range(n)], [0] * n
    for a, b in pre:
        g[b].append(a)
        deg[a] += 1
    q = [i for i in range(n) if not deg[i]]
    for x in q:
        for y in g[x]:
            deg[y] -= 1
            if not deg[y]:
                q.append(y)
    return q


add('course-schedule', can_finish, (1, []), (4, [[1, 0], [2, 1], [3, 2]]), (3, [[0, 1], [1, 2], [2, 0]]), (5, [[1, 4], [2, 4], [3, 1], [3, 2]]))

DIRS = ((1, 0), (-1, 0), (0, 1), (0, -1))


def islands(g):
    g = [list(r) for r in g]

    def sink(i, j):
        if 0 <= i < len(g) and 0 <= j < len(g[0]) and g[i][j] == '1':
            g[i][j] = '0'
            for a, b in DIRS:
                sink(i + a, j + b)
            return 1
        return 0

    return sum(sink(i, j) for i in range(len(g)) for j in range(len(g[0])))


add('number-of-islands', islands, ([['0']],), ([['1']],), ([['1', '0', '1'], ['0', '1', '0'], ['1', '0', '1']],))


def area(g):
    seen, best = set(), 0
    for i in range(len(g)):
        for j in range(len(g[0])):
            if g[i][j] and (i, j) not in seen:
                stack, n = [(i, j)], 0
                seen.add((i, j))
                while stack:
                    x, y = stack.pop()
                    n += 1
                    for a, b in DIRS:
                        p, q = x + a, y + b
                        if 0 <= p < len(g) and 0 <= q < len(g[0]) and g[p][q] and (p, q) not in seen:
                            seen.add((p, q))
                            stack.append((p, q))
                best = max(best, n)
    return best


add('max-area-of-island', area, ([[0, 0, 0]],), ([[1]],), ([[1, 1], [1, 1]],), ([[1, 0], [0, 1]],))


def rotting(g):
    g = [r[:] for r in g]
    q = deque((i, j, 0) for i, r in enumerate(g) for j, v in enumerate(r) if v == 2)
    last = 0
    while q:
        i, j, t = q.popleft()
        last = t
        for a, b in DIRS:
            p, k = i + a, j + b
            if 0 <= p < len(g) and 0 <= k < len(g[0]) and g[p][k] == 1:
                g[p][k] = 2
                q.append((p, k, t + 1))
    return -1 if any(1 in r for r in g) else last


add('rotting-oranges', rotting, ([[2, 1, 1], [0, 1, 1], [1, 0, 1]],), ([[0, 2]],), ([[1]],), ([[0]],))


def far(g):
    n = len(g)
    q = deque((i, j, 0) for i in range(n) for j in range(n) if g[i][j])
    if not q or len(q) == n * n:
        return -1
    seen = {(i, j) for i, j, _ in q}
    d = 0
    while q:
        i, j, d = q.popleft()
        for a, b in DIRS:
            p, k = i + a, j + b
            if 0 <= p < n and 0 <= k < n and (p, k) not in seen:
                seen.add((p, k))
                q.append((p, k, d + 1))
    return d


add('as-far-from-land-as-possible', far, ([[1, 0, 0], [0, 0, 0], [0, 0, 0]],), ([[0]],), ([[1, 1], [1, 1]],))


def binary_path(g):
    n = len(g)
    if g[0][0] or g[-1][-1]:
        return -1
    q, seen = deque([(0, 0, 1)]), {(0, 0)}
    while q:
        i, j, d = q.popleft()
        if i == j == n - 1:
            return d
        for a in (-1, 0, 1):
            for b in (-1, 0, 1):
                p, k = i + a, j + b
                if 0 <= p < n and 0 <= k < n and not g[p][k] and (p, k) not in seen:
                    seen.add((p, k))
                    q.append((p, k, d + 1))
    return -1


add('shortest-path-in-binary-matrix', binary_path, ([[0, 0, 0], [1, 1, 0], [1, 1, 0]],), ([[1, 0, 0], [1, 1, 0], [1, 1, 0]],), ([[0]],))


def bipartite(g):
    color = {}
    for s in range(len(g)):
        if s not in color:
            color[s] = 0
            st = [s]
            while st:
                x = st.pop()
                for y in g[x]:
                    if y not in color:
                        color[y] = 1 - color[x]
                        st.append(y)
                    elif color[y] == color[x]:
                        return False
    return True


add('is-graph-bipartite', bipartite, ([[1, 3], [0, 2], [1, 3], [0, 2]],), ([[]],), ([[1], [0], [3], [2]],))


def dislike(n, d):
    g = [[] for _ in range(n)]
    for a, b in d:
        g[a - 1].append(b - 1)
        g[b - 1].append(a - 1)
    return bipartite(g)


add('possible-bipartition', dislike, (3, [[1, 2], [1, 3], [2, 3]]), (5, [[1, 2], [2, 3], [3, 4], [4, 5], [1, 5]]), (1, []))


def components(n, edges):
    p = list(range(n))

    def find(x):
        while p[x] != x:
            p[x] = p[p[x]]
            x = p[x]
        return x

    for a, b in edges:
        p[find(a)] = find(b)
    return len({find(i) for i in range(n)})


add('number-of-connected-components-in-an-undirected-graph', components, (5, [[0, 1], [1, 2], [2, 3], [3, 4]]), (4, []), (3, [[0, 1], [1, 2], [0, 2]]))
add('graph-valid-tree', lambda n, e: len(e) == n - 1 and components(n, e) == 1, (5, [[0, 1], [1, 2], [2, 3], [1, 3], [1, 4]]), (1, []), (4, [[0, 1], [2, 3]]))


def redundant(edges):
    for i, e in enumerate(edges):
        if components(len(edges) + 1, edges[:i + 1]) == len(edges) + 1 - i:
            return e


add('redundant-connection', redundant, ([[1, 2], [2, 3], [3, 4], [1, 4], [1, 5]],), ([[3, 4], [1, 2], [2, 4], [3, 5], [2, 5]],))


def rooms(r):
    seen, st = {0}, [0]
    while st:
        for k in r[st.pop()]:
            if k not in seen:
                seen.add(k)
                st.append(k)
    return len(seen) == len(r)


add('keys-and-rooms', rooms, ([[1, 3], [3, 0, 1], [2], [0]],), ([[]],), ([[], [0]],))


def dijkstra(edges, n, src):
    g = [[] for _ in range(n + 1)]
    for u, v, w in edges:
        g[u].append((v, w))
    dist, q = {}, [(0, src)]
    while q:
        d, x = heapq.heappop(q)
        if x not in dist:
            dist[x] = d
            for y, w in g[x]:
                heapq.heappush(q, (d + w, y))
    return dist


add('network-delay-time', lambda t, n, k: (lambda d: max(d.values()) if len(d) == n else -1)(dijkstra(t, n, k)),
    ([[1, 2, 1]], 2, 1), ([[1, 2, 1]], 2, 2), ([[1, 2, 1], [2, 3, 2], [1, 3, 4]], 3, 1))


def flights(n, f, src, dst, k):
    best = [float('inf')] * n
    best[src] = 0
    for _ in range(k + 1):
        nxt = best[:]
        for u, v, w in f:
            nxt[v] = min(nxt[v], best[u] + w)
        best = nxt
    return best[dst] if best[dst] < float('inf') else -1


add('cheapest-flights-within-k-stops', flights, (3, [[0, 1, 100], [1, 2, 100], [0, 2, 500]], 0, 2, 1),
    (3, [[0, 1, 100], [1, 2, 100], [0, 2, 500]], 0, 2, 0), (3, [[0, 1, 100]], 0, 2, 1))


def all_paths(g):
    out = []

    def go(x, trail):
        if x == len(g) - 1:
            out.append(trail)
        for y in g[x]:
            go(y, trail + [y])

    go(0, [0])
    return out


add('all-paths-from-source-to-target', all_paths, ([[4, 3, 1], [3, 2, 4], [3], [4], []],), ([[1], []],), ([[1, 2], [2], []],))


def manhattan_mst(p):
    n, total = len(p), 0
    d = {i: float('inf') for i in range(n)}
    d[0] = 0
    while d:
        i = min(d, key=d.get)
        total += d.pop(i)
        for j in d:
            d[j] = min(d[j], abs(p[i][0] - p[j][0]) + abs(p[i][1] - p[j][1]))
    return total


add('min-cost-to-connect-all-points', manhattan_mst, ([[3, 12], [-2, 5], [-4, 1]],), ([[0, 0]],), ([[0, 0], [1, 1], [1, 0], [-1, 1]],))


def min_path(g):
    row = [float('inf')] * len(g[0])
    row[0] = 0
    for r in g:
        for j, v in enumerate(r):
            row[j] = v + min(row[j], row[j - 1] if j else float('inf'))
    return row[-1]


add('minimum-path-sum', min_path, ([[1, 2, 3], [4, 5, 6]],), ([[5]],), ([[1, 2], [1, 1]],))


def obstacles(g):
    row = [0] * len(g[0])
    row[0] = 1
    for r in g:
        for j, v in enumerate(r):
            row[j] = 0 if v else row[j] + (row[j - 1] if j else 0)
    return row[-1]


add('unique-paths-ii', obstacles, ([[0, 1], [0, 0]],), ([[1]],), ([[0, 0], [0, 1]],), ([[0]],))


def square(g):
    best, prev = 0, [0] * (len(g[0]) + 1)
    for r in g:
        cur = [0]
        for j, v in enumerate(r):
            cur.append(1 + min(prev[j], prev[j + 1], cur[-1]) if str(v) == '1' else 0)
        best, prev = max(best, max(cur)), cur
    return best * best


add('maximal-square', square, ([['0', '1'], ['1', '0']],), ([['0']],), ([['1', '1'], ['1', '1']],))


def spiral(m):
    out = []
    while m:
        out += m[0]
        m = [list(r) for r in zip(*m[1:])][::-1]
    return out


add('spiral-matrix', spiral, ([[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]],), ([[1]],), ([[1], [2], [3]],), ([[1, 2, 3]],))


def set_zeroes(m):
    rows = {i for i, r in enumerate(m) if 0 in r}
    cols = {j for r in m for j, v in enumerate(r) if v == 0}
    return [[0 if i in rows or j in cols else v for j, v in enumerate(r)] for i, r in enumerate(m)]


add('set-matrix-zeroes', set_zeroes, ([[0, 1, 2, 0], [3, 4, 5, 2], [1, 3, 1, 5]],), ([[1]],), ([[0]],))


def sudoku(b):
    seen = set()
    for i in range(9):
        for j in range(9):
            v = b[i][j]
            if v != '.':
                keys = {('r', i, v), ('c', j, v), ('b', i // 3, j // 3, v)}
                if keys & seen:
                    return False
                seen |= keys
    return True


EMPTY = [['.'] * 9 for _ in range(9)]
ROWDUP = [r[:] for r in EMPTY]
ROWDUP[0][0] = ROWDUP[0][8] = '5'
BOXDUP = [r[:] for r in EMPTY]
BOXDUP[0][0] = BOXDUP[2][2] = '7'
add('valid-sudoku', sudoku, (EMPTY,), (ROWDUP,), (BOXDUP,))


def top_k(a, k):
    return [x for x, _ in sorted(Counter(a).items(), key=lambda p: (-p[1], p[0]))[:k]]


# Inputs chosen so the answer order is unambiguous (distinct frequencies, more frequent value is smaller)
add('top-k-frequent-elements', top_k, ([1], 1), ([4, 4, 4, 5, 5, 6], 2), ([-1, -1, -1, 2, 2, 3], 1))


# ---- problems that had no test at all: (arguments, expected) pairs written by hand, first one is the sample ----
def vowel_count(s):
    return sum(c in 'aeiou' for c in s.lower())


def first_unique(s):
    return next((i for i, c in enumerate(s) if s.count(c) == 1), -1)


def fizzbuzz(n):
    return ['FizzBuzz' if i % 15 == 0 else 'Fizz' if i % 3 == 0 else 'Buzz' if i % 5 == 0 else str(i) for i in range(1, n + 1)]


def flatten(a):
    return [y for x in a for y in (flatten(x) if isinstance(x, list) else [x])]


def is_pal(s):
    t = [c.lower() for c in s if c.isalnum()]
    return t == t[::-1]


BOOTSTRAP = {
    'count-vowels-js': (vowel_count, [(['Hello World'], 3), (['AEIOU'], 5), (['rhythm'], 0), (['Programming in JavaScript'], 7)]),
    'first-non-repeating-char-js': (first_unique, [(['leetcode'], 0), (['loveleetcode'], 2), (['aabb'], -1), (['z'], 0)]),
    'fizzbuzz-js': (fizzbuzz, [([3], ['1', '2', 'Fizz']), ([5], ['1', '2', 'Fizz', '4', 'Buzz']), ([1], ['1']),
                               ([15], ['1', '2', 'Fizz', '4', 'Buzz', 'Fizz', '7', '8', 'Fizz', 'Buzz', '11', 'Fizz', '13', '14', 'FizzBuzz'])]),
    'flatten-array-js': (flatten, [([[1, [2, [3, 4], 5], 6, [7, 8]]], [1, 2, 3, 4, 5, 6, 7, 8]), ([[]], []),
                                   ([[[[1]]]], [1]), ([[0, [False, ['a']]]], [0, False, 'a'])]),
    'palindrome-string-js': (is_pal, [(['A man, a plan, a canal: Panama'], True), (['race a car'], False), ([' '], True), (['0P'], False)]),
    'reverse-string-js': (lambda s: s[::-1], [([['h', 'e', 'l', 'l', 'o']], ['o', 'l', 'l', 'e', 'h']),
                                              ([['H', 'a', 'n']], ['n', 'a', 'H']), ([['a']], ['a']), ([['a', 'b']], ['b', 'a'])]),
}
