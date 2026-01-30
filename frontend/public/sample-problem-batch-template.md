# Batch Problem Upload Template

This template allows you to upload multiple problems (up to 100) in a single markdown file.
Separate each problem with `===` (three or more equal signs) on its own line.

## Format:
```
# Problem Title: Problem 1
...
===
# Problem Title: Problem 2
...
===
# Problem Title: Problem 3
...
```

---

# Problem Title: Two Sum

## Category
Arrays

## Difficulty
Easy

## Problem Slug (Optional)
two-sum

## Problem Statement
Given an array of integers `nums` and an integer `target`, return indices of the two numbers such that they add up to `target`.

You may assume that each input would have exactly one solution, and you may not use the same element twice.

You can return the answer in any order.

## Constraints
- `2 <= nums.length <= 10^4`
- `-10^9 <= nums[i] <= 10^9`
- `-10^9 <= target <= 10^9`
- Only one valid answer exists.

## Sample Input
```
nums = [2,7,11,15], target = 9
```

## Sample Output
```
[0,1]
```

## Sample Explanation
Because nums[0] + nums[1] == 9, we return [0, 1].

## Time Limit (ms)
1000

## Space Limit (MB)
256

## Editorial
### Approach 1: Brute Force
We can iterate through each element and check if there's another element that adds up to the target.

**Time Complexity:** O(n²)
**Space Complexity:** O(1)

### Approach 2: Hash Map
We can use a hash map to store the complement of each number as we iterate.

**Time Complexity:** O(n)
**Space Complexity:** O(n)

## Is Premium
false

## Is Featured
false

## Status
draft

===

# Problem Title: Reverse Linked List

## Category
Linked List

## Difficulty
Easy

## Problem Slug (Optional)
reverse-linked-list

## Problem Statement
Given the head of a singly linked list, reverse the list, and return the reversed list.

## Constraints
- The number of nodes in the list is the range [0, 5000].
- `-5000 <= Node.val <= 5000`

## Sample Input
```
head = [1,2,3,4,5]
```

## Sample Output
```
[5,4,3,2,1]
```

## Sample Explanation
The original list is 1 -> 2 -> 3 -> 4 -> 5. After reversing, it becomes 5 -> 4 -> 3 -> 2 -> 1.

## Time Limit (ms)
1000

## Space Limit (MB)
256

## Editorial
We can reverse the linked list by iterating through the list and reversing the pointers.

**Time Complexity:** O(n)
**Space Complexity:** O(1)

## Is Premium
false

## Is Featured
false

## Status
draft

===

# Problem Title: Maximum Subarray

## Category
Dynamic Programming

## Difficulty
Medium

## Problem Slug (Optional)
maximum-subarray

## Problem Statement
Given an integer array `nums`, find the contiguous subarray (containing at least one number) which has the largest sum and return its sum.

A subarray is a contiguous part of an array.

## Constraints
- `1 <= nums.length <= 10^5`
- `-10^4 <= nums[i] <= 10^4`

## Sample Input
```
nums = [-2,1,-3,4,-1,2,1,-5,4]
```

## Sample Output
```
6
```

## Sample Explanation
The subarray [4,-1,2,1] has the largest sum 6.

## Time Limit (ms)
1000

## Space Limit (MB)
256

## Editorial
### Approach: Kadane's Algorithm
We can solve this using Kadane's algorithm which maintains the maximum sum ending at each position.

**Time Complexity:** O(n)
**Space Complexity:** O(1)

## Is Premium
false

## Is Featured
true

## Status
draft

