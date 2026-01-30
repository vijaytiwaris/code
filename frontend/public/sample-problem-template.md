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

