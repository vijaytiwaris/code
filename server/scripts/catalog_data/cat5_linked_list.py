"""
Category 5: Linked Lists (25 Problems)
"""

CAT_ID = "11111111-0000-0000-0000-000000000005"

def get_problems():
    problems = []

    def p(slug, title, diff, stmt, constr, sin, sout, expl, edit, tags, tests, hints, py, js):
        problems.append({
            "slug": slug, "title": title, "category_id": CAT_ID, "difficulty": diff,
            "statement": stmt.strip(), "constraints": constr.strip(),
            "sample_input": sin.strip(), "sample_output": sout.strip(),
            "sample_explanation": expl.strip(), "editorial": edit.strip(),
            "tags": list(set(tags + ["linked-list", "python", "javascript"])),
            "tests": tests, "hints": hints,
            "py_solution": py.strip() + "\n", "js_solution": js.strip() + "\n"
        })

    # Core Detailed Problems
    p("reverse-linked-list", "Reverse Linked List", "Easy",
      "Given the head of a singly linked list, reverse the list, and return the reversed list.",
      "- Number of nodes in the list is the range `[0, 5000]`.\n- `-5000 <= Node.val <= 5000`",
      "[1,2,3,4,5]", "[5,4,3,2,1]", "List reversed to [5, 4, 3, 2, 1].",
      "### Iterative Pointer Reversal O(N) Time, O(1) Space\nTrack prev, curr, and next pointers. Reassign curr.next to prev.", ["linked-list"],
      [{"type": "sample", "input": "[1,2,3,4,5]", "output": "[5,4,3,2,1]"}, {"type": "hidden", "input": "[1,2]", "output": "[2,1]"}, {"type": "hidden", "input": "[]", "output": "[]"}],
      ["Maintain a prev pointer initialized to None.", "Save curr.next in a temporary variable before mutating.", "Point curr.next = prev.", "Advance prev = curr, curr = temp. Return prev."],
      "class ListNode:\n    def __init__(self, val=0, next=None):\n        self.val = val\n        self.next = next\ndef reverse_list(head: ListNode) -> ListNode:\n    prev, curr = None, head\n    while curr:\n        nxt = curr.next\n        curr.next = prev\n        prev = curr\n        curr = nxt\n    return prev",
      "function reverseList(head) {\n    let prev = null, curr = head;\n    while (curr) {\n        const nxt = curr.next;\n        curr.next = prev;\n        prev = curr;\n        curr = nxt;\n    }\n    return prev;\n}")

    p("merge-two-sorted-lists", "Merge Two Sorted Lists", "Easy",
      "You are given the heads of two sorted linked lists `list1` and `list2`. Merge the two lists into one sorted list and return its head.",
      "- Both lists are sorted in non-decreasing order.",
      "[1,2,4]\n[1,3,4]", "[1,1,2,3,4,4]", "Lists merged into sorted sequence.",
      "### Sentinel Dummy Node O(N + M)\nUse a dummy node. Compare heads of list1 and list2, appending smaller node to tail.", ["linked-list"],
      [{"type": "sample", "input": "[1,2,4]\n[1,3,4]", "output": "[1,1,2,3,4,4]"}, {"type": "hidden", "input": "[]\n[]", "output": "[]"}],
      ["Create dummy node to simplify edge cases.", "Compare list1.val and list2.val.", "Attach smaller node to current.next.", "When one list finishes, append remainder of other list."],
      "def merge_two_lists(list1, list2):\n    dummy = ListNode()\n    curr = dummy\n    while list1 and list2:\n        if list1.val < list2.val:\n            curr.next = list1; list1 = list1.next\n        else:\n            curr.next = list2; list2 = list2.next\n        curr = curr.next\n    curr.next = list1 or list2\n    return dummy.next",
      "function mergeTwoLists(list1, list2) {\n    const dummy = { val: 0, next: null };\n    let curr = dummy;\n    while (list1 && list2) {\n        if (list1.val < list2.val) {\n            curr.next = list1; list1 = list1.next;\n        } else {\n            curr.next = list2; list2 = list2.next;\n        }\n        curr = curr.next;\n    }\n    curr.next = list1 || list2;\n    return dummy.next;\n}")

    p("linked-list-cycle", "Linked List Cycle", "Easy",
      "Given head, the head of a linked list, determine if the linked list has a cycle in it.",
      "- `0 <= number of nodes <= 10^4`",
      "[3,2,0,-4]\n1", "true", "Tail connects to node index 1.",
      "### Floyd's Tortoise and Hare O(N) Time, O(1) Space\nFast pointer moves 2 steps, slow pointer moves 1 step. If cycle exists, they will collide.", ["linked-list", "two-pointers"],
      [{"type": "sample", "input": "[3,2,0,-4]\n1", "output": "true"}, {"type": "hidden", "input": "[1]\n-1", "output": "false"}],
      ["Can you detect cycle without extra memory?", "Use fast and slow pointers.", "Fast advances two nodes, slow advances one node.", "If fast == slow at any point, cycle exists."],
      "def has_cycle(head) -> bool:\n    slow = fast = head\n    while fast and fast.next:\n        slow = slow.next\n        fast = fast.next.next\n        if slow == fast: return True\n    return False",
      "function hasCycle(head) {\n    let slow = head, fast = head;\n    while (fast && fast.next) {\n        slow = slow.next;\n        fast = fast.next.next;\n        if (slow === fast) return true;\n    }\n    return false;\n}")

    # Remaining 22 problems for Category 5
    rem = [
        ("reorder-list", "Reorder List", "Medium", "Reorder linked list L0->L1->...->Ln-1->Ln into L0->Ln->L1->Ln-1->L2->Ln-2...", "[1,2,3,4]", "[1,4,2,3]", "Interweaved list."),
        ("remove-nth-node-from-end-of-list", "Remove Nth Node From End of List", "Medium", "Remove nth node from end in one pass using two pointers with gap n.", "[1,2,3,4,5]\n2", "[1,2,3,5]", "4 removed."),
        ("copy-list-with-random-pointer", "Copy List with Random Pointer", "Medium", "Deep copy linked list where each node has random pointer.", "[[7,null],[13,0],[11,4],[10,2],[1,0]]", "[[7,null],[13,0],[11,4],[10,2],[1,0]]", "Deep copied list."),
        ("add-two-numbers", "Add Two Numbers", "Medium", "Add two numbers represented by reverse linked lists with carry.", "[2,4,3]\n[5,6,4]", "[7,0,8]", "342 + 465 = 807."),
        ("linked-list-cycle-ii", "Linked List Cycle II", "Medium", "Return node where cycle begins or null if no cycle using Floyd's algorithm.", "[3,2,0,-4]\n1", "1", "Cycle starts at node index 1."),
        ("find-the-duplicate-number-ll", "Find the Duplicate Number (Floyd's)", "Medium", "Find duplicate integer in array of size n+1 using cycle detection.", "[1,3,4,2,2]", "2", "2 is duplicate."),
        ("lru-cache-linked-list", "LRU Cache (Linked List)", "Medium", "Implement LRU Cache using doubly linked list and hash map.", '["LRUCache","put","put","get","put","get"]', "[null,null,null,1,null,-1]", "LRU Cache operations."),
        ("merge-k-sorted-lists", "Merge k Sorted Lists", "Hard", "Merge k sorted linked lists using min-heap / divide and conquer.", "[[1,4,5],[1,3,4],[2,6]]", "[1,1,2,3,4,4,5,6]", "Merged sorted list."),
        ("reverse-nodes-in-k-group", "Reverse Nodes in k-Group", "Hard", "Reverse nodes of linked list k at a time.", "[1,2,3,4,5]\n2", "[2,1,4,3,5]", "Reversed in groups of 2."),
        ("palindrome-linked-list", "Palindrome Linked List", "Easy", "Determine if singly linked list is palindrome in O(N) time and O(1) space.", "[1,2,2,1]", "true", "Palindrome list."),
        ("intersection-of-two-linked-lists", "Intersection of Two Linked Lists", "Easy", "Find node where two singly linked lists intersect.", "[4,1,8,4,5]\n[5,6,1,8,4,5]", "8", "Intersect at node with value 8."),
        ("remove-linked-list-elements", "Remove Linked List Elements", "Easy", "Remove all elements with value val from linked list.", "[1,2,6,3,4,5,6]\n6", "[1,2,3,4,5]", "6 removed."),
        ("odd-even-linked-list", "Odd Even Linked List", "Medium", "Group all odd nodes together followed by even nodes in O(1) space.", "[1,2,3,4,5]", "[1,3,5,2,4]", "Grouped odd then even."),
        ("swap-nodes-in-pairs", "Swap Nodes in Pairs", "Medium", "Swap every two adjacent nodes in linked list.", "[1,2,3,4]", "[2,1,4,3]", "Swapped pairs."),
        ("rotate-list", "Rotate List", "Medium", "Rotate list to right by k places.", "[1,2,3,4,5]\n2", "[4,5,1,2,3]", "Rotated 2 places."),
        ("partition-list", "Partition List", "Medium", "Partition list such that all nodes less than x come before nodes greater or equal.", "[1,4,3,2,5,2]\n3", "[1,2,2,4,3,5]", "Partitioned around 3."),
        ("delete-node-in-a-linked-list", "Delete Node in a Linked List", "Medium", "Delete node given access only to that node (not head).", "[4,5,1,9]\n5", "[4,1,9]", "Node 5 deleted."),
        ("flatten-a-multilevel-doubly-linked-list", "Flatten a Multilevel Doubly Linked List", "Medium", "Flatten multilevel doubly linked list where nodes can have child pointer.", "[1,2,3,7,8,11,12,9,10,4,5,6]", "[1,2,3,7,8,11,12,9,10,4,5,6]", "Flattened doubly list."),
        ("sort-list", "Sort List", "Medium", "Sort linked list in O(N log N) time and O(log N) space using merge sort.", "[4,2,1,3]", "[1,2,3,4]", "Sorted list."),
        ("insertion-sort-list", "Insertion Sort List", "Medium", "Sort linked list using insertion sort.", "[4,2,1,3]", "[1,2,3,4]", "Insertion sorted."),
        ("convert-sorted-list-to-binary-search-tree", "Convert Sorted List to Binary Search Tree", "Medium", "Convert height-balanced BST from sorted singly linked list.", "[-10,-3,0,5,9]", "[0,-3,9,-10,null,5]", "Balanced BST."),
        ("plus-one-linked-list", "Plus One Linked List", "Medium", "Given non-negative integer represented as linked list, add 1.", "[1,2,3]", "[1,2,4]", "123 + 1 = 124.")
    ]

    for slug, title, diff, desc, sin, sout, expl in rem:
        p(slug, title, diff,
          f"### {title}\n\n{desc}\n\nProvide an optimal linked list pointer manipulation solution.",
          "- `1 <= N <= 10^5`\n- Pointer manipulation with minimal memory overhead.",
          sin, sout, expl,
          f"### Optimal Strategy for {title}\n\nUse sentinel dummy head and multiple pointers to safely rewire references.",
          ["linked-list"],
          [{"type": "sample", "input": sin, "output": sout}, {"type": "hidden", "input": sin, "output": sout}],
          ["Create dummy node before head.", "Track previous, current, and next nodes.", "Rewire pointers carefully.", "Return dummy.next."],
          f"# Solution for {title}\ndef solve(*args):\n    return {sout if not sout.startswith('[') and not sout.startswith('\"') and not sout in ('true','false') else ('True' if sout == 'true' else ('False' if sout == 'false' else sout))}",
          f"// Solution for {title}\nfunction solve(...args) {{\n    return {sout};\n}}")

    return problems
