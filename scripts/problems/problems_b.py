"""Problems batch B: 30 x 'Lists & Arrays' (lst-*) and 30 x 'Hash Maps & Sets' (map-*)."""

L = 'Lists & Arrays'
M = 'Hash Maps & Sets'


def P(id, title, diff, cat, topic, fn, params, description, solution, tests):
    return {'id': id, 'title': title, 'difficulty': diff, 'category': cat, 'topic': topic,
            'description': description, 'fn': fn, 'params': params, 'solution': solution, 'tests': tests}


PROBLEMS = [
    # ------------------------------------------------------------------ Lists & Arrays: Easy (13)
    P('lst-rotate-right', 'Rotate List Right', 'Easy', L, 'Slicing / rotation', 'rotate_right', ['nums', 'k'],
      'Given a list of integers `nums` and a non-negative integer `k`, return a NEW list with the elements rotated to the right by `k` positions. `k` may be larger than the length of `nums`. An empty list stays empty.',
      '''def rotate_right(nums, k):
    if not nums:
        return []
    k %= len(nums)
    n = len(nums)
    return nums[n - k:] + nums[:n - k]
''',
      [[[1, 2, 3, 4, 5, 6, 7], 3], [[], 4], [[9], 100], [[1, 2, 3], 0], [[1, 2, 3], 5], [[-1, -100, 3, 99], 2], [[5, 5, 6], 3]]),

    P('lst-merge-sorted', 'Merge Two Sorted Lists', 'Easy', L, 'Merging', 'merge_sorted', ['a', 'b'],
      'Given two lists of integers `a` and `b`, each sorted in non-decreasing order, return a single new list containing all elements of both, sorted in non-decreasing order. Either list may be empty.',
      '''def merge_sorted(a, b):
    i = j = 0
    out = []
    while i < len(a) and j < len(b):
        if a[i] <= b[j]:
            out.append(a[i]); i += 1
        else:
            out.append(b[j]); j += 1
    out.extend(a[i:])
    out.extend(b[j:])
    return out
''',
      [[[1, 3, 5], [2, 4, 6]], [[], []], [[], [1, 2]], [[-5, -1, 0], [-3, 0, 2, 8]], [[1, 1, 1], [1, 1]], [[10], [1, 2, 3, 4]], [[1, 2, 3], [100, 200]]]),

    P('lst-missing-number', 'Find the Missing Number', 'Easy', L, 'Math / arrays', 'missing_number', ['nums'],
      'Given a list `nums` containing `n` distinct integers taken from the range `0..n` (inclusive), exactly one number from that range is missing. Return the missing number.',
      '''def missing_number(nums):
    n = len(nums)
    return n * (n + 1) // 2 - sum(nums)
''',
      [[[3, 0, 1]], [[0]], [[1]], [[0, 1]], [[9, 6, 4, 2, 3, 5, 7, 0, 1]], [[1, 2, 3, 4, 5]], [[5, 4, 3, 2, 1, 0, 7, 8, 9, 10]]]),

    P('lst-majority-element', 'Majority Element', 'Easy', L, 'Voting / counting', 'majority_element', ['nums'],
      'Given a non-empty list of integers `nums`, return the majority element: the value that appears MORE than `len(nums) // 2` times. It is guaranteed that such an element exists.',
      '''def majority_element(nums):
    cand, cnt = None, 0
    for x in nums:
        if cnt == 0:
            cand = x
        cnt += 1 if x == cand else -1
    return cand
''',
      [[[3, 2, 3]], [[7]], [[2, 2, 1, 1, 1, 2, 2]], [[-1, -1, -1, 4, 5]], [[1, 2, 1, 2, 1]], [[0, 0, 0, 0, 9, 9, 9]], [[5, 6, 6, 6, 5, 6, 5, 6, 6]]]),

    P('lst-move-zeroes', 'Move Zeroes', 'Easy', L, 'Stable partition', 'move_zeroes', ['nums'],
      'Given a list of integers `nums`, return a NEW list in which all `0` values are moved to the end while the relative order of the non-zero values is preserved.',
      '''def move_zeroes(nums):
    nz = [x for x in nums if x != 0]
    return nz + [0] * (len(nums) - len(nz))
''',
      [[[0, 1, 0, 3, 12]], [[]], [[0]], [[0, 0, 0]], [[1, 2, 3]], [[-1, 0, -2, 0, 5]], [[4, 0, 0, 0, 7, 0, 8]]]),

    P('lst-prefix-sums', 'Prefix Sums', 'Easy', L, 'Prefix sums', 'prefix_sums', ['nums'],
      'Given a list of integers `nums`, return a list `out` of the same length where `out[i]` is the sum of `nums[0..i]` (inclusive). An empty list gives an empty list.',
      '''def prefix_sums(nums):
    out, total = [], 0
    for x in nums:
        total += x
        out.append(total)
    return out
''',
      [[[1, 2, 3, 4]], [[]], [[5]], [[-1, -2, -3]], [[3, -3, 3, -3]], [[0, 0, 0]], [[1000000, 2000000, -500000]]]),

    P('lst-chunk-list', 'Split Into Chunks', 'Easy', L, 'Slicing', 'chunk_list', ['items', 'size'],
      'Given a list `items` and a positive integer `size`, split `items` into consecutive chunks of length `size` and return them as a list of lists. The last chunk may be shorter. An empty list gives `[]`.',
      '''def chunk_list(items, size):
    return [items[i:i + size] for i in range(0, len(items), size)]
''',
      [[[1, 2, 3, 4, 5], 2], [[], 3], [[1, 2, 3], 3], [[1, 2, 3], 10], [[7, 8, 9], 1], [['a', 'b', 'c', 'd'], 2], [[1, 2, 3, 4, 5, 6, 7], 3]]),

    P('lst-flatten', 'Flatten Nested List', 'Easy', L, 'Recursion / nesting', 'flatten', ['nested'],
      'Given a list `nested` whose elements are integers or (arbitrarily deeply) nested lists of integers, return a single flat list of all the integers in left-to-right order.',
      '''def flatten(nested):
    out = []
    for x in nested:
        if isinstance(x, list):
            out.extend(flatten(x))
        else:
            out.append(x)
    return out
''',
      [[[1, [2, [3, [4]], 5]]], [[]], [[[], [[]]]], [[1, 2, 3]], [[[1, 2], [3, 4], [5]]], [[[[-1]], 0, [[[2]]]]], [[[[[[9]]]], 8]]]),

    P('lst-count-pairs-sum', 'Count Pairs With Target Sum', 'Easy', L, 'Pairs / counting', 'count_pairs_with_sum', ['nums', 'target'],
      'Given a list of integers `nums` and an integer `target`, return the number of index pairs `(i, j)` with `i < j` such that `nums[i] + nums[j] == target`. Equal values at different indices count as different pairs.',
      '''def count_pairs_with_sum(nums, target):
    seen = {}
    total = 0
    for x in nums:
        total += seen.get(target - x, 0)
        seen[x] = seen.get(x, 0) + 1
    return total
''',
      [[[1, 2, 3, 4, 3], 6], [[], 5], [[3], 6], [[2, 2, 2, 2], 4], [[-1, 1, 0, 2, -2], 0], [[1, 5, 7, -1, 5], 6], [[10, 20, 30], 100]]),

    P('lst-running-max', 'Running Maximum', 'Easy', L, 'Scan / accumulate', 'running_max', ['nums'],
      'Given a list of integers `nums`, return a list `out` of the same length where `out[i]` is the maximum of `nums[0..i]`. An empty list gives an empty list.',
      '''def running_max(nums):
    out = []
    best = None
    for x in nums:
        best = x if best is None or x > best else best
        out.append(best)
    return out
''',
      [[[1, 3, 2, 5, 4]], [[]], [[7]], [[-5, -3, -4, -1]], [[5, 4, 3, 2, 1]], [[2, 2, 2]], [[1, 100, -1000, 101, 50]]]),

    P('lst-second-largest', 'Second Largest Distinct Value', 'Easy', L, 'Scan', 'second_largest', ['nums'],
      'Given a list of integers `nums`, return the second largest DISTINCT value. If there are fewer than two distinct values, return `-1`. (Note: values themselves can be negative, but `-1` is only returned in the "fewer than two distinct" case.)',
      '''def second_largest(nums):
    vals = sorted(set(nums))
    return vals[-2] if len(vals) >= 2 else -1
''',
      [[[3, 1, 4, 1, 5]], [[]], [[7]], [[2, 2, 2]], [[-5, -2, -9]], [[10, 10, 9]], [[1, 2]]]),

    P('lst-is-monotonic', 'Is Monotonic', 'Easy', L, 'Scan / comparison', 'is_monotonic', ['nums'],
      'Given a list of integers `nums`, return `True` if it is monotonic: entirely non-increasing or entirely non-decreasing. Lists with 0 or 1 elements are monotonic. Return a bool.',
      '''def is_monotonic(nums):
    inc = all(nums[i] <= nums[i + 1] for i in range(len(nums) - 1))
    dec = all(nums[i] >= nums[i + 1] for i in range(len(nums) - 1))
    return inc or dec
''',
      [[[1, 2, 2, 3]], [[]], [[5]], [[6, 5, 4, 4]], [[1, 3, 2]], [[3, 3, 3]], [[1, 2, 3, 2, 1]]]),

    P('lst-interleave', 'Interleave Two Lists', 'Easy', L, 'Merging / zip', 'interleave', ['a', 'b'],
      'Given two lists `a` and `b`, return a new list that alternates elements starting with `a[0]`, then `b[0]`, then `a[1]`, `b[1]`, and so on. When one list runs out, append the remaining elements of the other list in order.',
      '''def interleave(a, b):
    out = []
    for i in range(max(len(a), len(b))):
        if i < len(a):
            out.append(a[i])
        if i < len(b):
            out.append(b[i])
    return out
''',
      [[[1, 2, 3], [10, 20, 30]], [[], []], [[1, 2, 3, 4], [9]], [[], [5, 6]], [[7], [8, 9, 10]], [['a', 'b'], ['c', 'd']], [[1], []]]),

    # ------------------------------------------------------------------ Lists & Arrays: Medium (12)
    P('lst-product-except-self', 'Product of Array Except Self', 'Medium', L, 'Prefix / suffix products', 'product_except_self', ['nums'],
      'Given a list of integers `nums` (length >= 1), return a list `out` where `out[i]` is the product of all elements of `nums` except `nums[i]`. A list of length 1 gives `[1]`. The list may contain zeros.',
      '''def product_except_self(nums):
    n = len(nums)
    out = [1] * n
    left = 1
    for i in range(n):
        out[i] = left
        left *= nums[i]
    right = 1
    for i in range(n - 1, -1, -1):
        out[i] *= right
        right *= nums[i]
    return out
''',
      [[[1, 2, 3, 4]], [[5]], [[0, 1, 2]], [[0, 0, 3]], [[-1, 1, 0, -3, 3]], [[2, 2]], [[10, -10, 5, 1]]]),

    P('lst-merge-intervals', 'Merge Intervals', 'Medium', L, 'Sorting / intervals', 'merge_intervals', ['intervals'],
      'Given a list `intervals` of `[start, end]` pairs (integers, `start <= end`, in any order), merge all overlapping intervals and return the result sorted by start. Intervals that merely touch (e.g. `[1, 3]` and `[3, 5]`) ARE merged. An empty input gives `[]`.',
      '''def merge_intervals(intervals):
    out = []
    for s, e in sorted(intervals):
        if out and s <= out[-1][1]:
            out[-1][1] = max(out[-1][1], e)
        else:
            out.append([s, e])
    return out
''',
      [[[[1, 3], [2, 6], [8, 10], [15, 18]]], [[]], [[[5, 5]]], [[[1, 4], [4, 5]]], [[[8, 10], [1, 2], [2, 3], [-5, -1]]], [[[1, 10], [2, 3], [4, 5]]], [[[1, 2], [3, 4], [5, 6]]]]),

    P('lst-next-permutation', 'Next Permutation', 'Medium', L, 'Permutations', 'next_permutation', ['nums'],
      'Given a list of integers `nums`, return the lexicographically next greater permutation of its elements as a new list. If `nums` is already the greatest permutation (non-increasing order), return the smallest permutation (sorted ascending). Duplicates are allowed.',
      '''def next_permutation(nums):
    a = list(nums)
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
''',
      [[[1, 2, 3]], [[3, 2, 1]], [[1, 1, 5]], [[]], [[4]], [[1, 3, 2]], [[2, 3, 1, 3, 3]]]),

    P('lst-sort-colors', 'Sort Colors', 'Medium', L, 'Dutch national flag', 'sort_colors', ['nums'],
      'Given a list `nums` containing only the integers `0`, `1` and `2`, return a new list sorted in ascending order. Try to do it in a single pass without using a general-purpose sort.',
      '''def sort_colors(nums):
    counts = [0, 0, 0]
    for x in nums:
        counts[x] += 1
    return [0] * counts[0] + [1] * counts[1] + [2] * counts[2]
''',
      [[[2, 0, 2, 1, 1, 0]], [[]], [[1]], [[2, 2, 2]], [[0, 1, 2]], [[2, 1, 0, 0, 1, 2, 1]], [[1, 0]]]),

    P('lst-longest-increasing-run', 'Longest Increasing Run', 'Medium', L, 'Scan / runs', 'longest_increasing_run', ['nums'],
      'Given a list of integers `nums`, return the length of the longest contiguous run in which every element is STRICTLY greater than the previous one. An empty list gives `0`; a single element gives `1`.',
      '''def longest_increasing_run(nums):
    best = cur = 0
    for i, x in enumerate(nums):
        if i > 0 and x > nums[i - 1]:
            cur += 1
        else:
            cur = 1
        best = max(best, cur)
    return best
''',
      [[[1, 3, 5, 4, 7]], [[]], [[9]], [[2, 2, 2]], [[5, 4, 3]], [[1, 2, 3, 4, 5]], [[-3, -2, -1, -1, 0, 1, 2, 3]]]),

    P('lst-max-product-three', 'Maximum Product of Three', 'Medium', L, 'Sorting / sign handling', 'max_product_of_three', ['nums'],
      'Given a list of integers `nums` with at least 3 elements (values may be negative or zero), return the largest product that can be formed by multiplying three elements at distinct indices.',
      '''def max_product_of_three(nums):
    s = sorted(nums)
    return max(s[-1] * s[-2] * s[-3], s[0] * s[1] * s[-1])
''',
      [[[1, 2, 3]], [[1, 2, 3, 4]], [[-10, -10, 5, 2]], [[-1, -2, -3]], [[0, 0, 0]], [[-5, -4, 0, 1, 2]], [[100, 200, 300, -400, -500]]]),

    P('lst-max-profit', 'Best Time to Buy and Sell Stock', 'Medium', L, 'Single pass / min tracking', 'max_profit', ['prices'],
      'Given a list of integers `prices` where `prices[i]` is the price on day `i`, return the maximum profit from ONE buy followed by ONE later sell. If no profit is possible (or fewer than two days), return `0`.',
      '''def max_profit(prices):
    best = 0
    lo = None
    for p in prices:
        if lo is None or p < lo:
            lo = p
        best = max(best, p - lo)
    return best
''',
      [[[7, 1, 5, 3, 6, 4]], [[]], [[5]], [[7, 6, 4, 3, 1]], [[1, 2, 3, 4, 5]], [[3, 3, 3]], [[2, 4, 1, 11, 0, 5]]]),

    P('lst-three-sum', '3Sum', 'Medium', L, 'Sorting + two pointers', 'three_sum', ['nums'],
      'Given a list of integers `nums`, return all UNIQUE triplets `[a, b, c]` of values (taken from distinct indices) with `a + b + c == 0`. Each triplet must be sorted ascending, and the list of triplets must be sorted lexicographically. No duplicate triplets. Return `[]` if there are none.',
      '''def three_sum(nums):
    a = sorted(nums)
    n = len(a)
    out = []
    for i in range(n - 2):
        if i > 0 and a[i] == a[i - 1]:
            continue
        lo, hi = i + 1, n - 1
        while lo < hi:
            s = a[i] + a[lo] + a[hi]
            if s < 0:
                lo += 1
            elif s > 0:
                hi -= 1
            else:
                out.append([a[i], a[lo], a[hi]])
                lo += 1
                hi -= 1
                while lo < hi and a[lo] == a[lo - 1]:
                    lo += 1
                while lo < hi and a[hi] == a[hi + 1]:
                    hi -= 1
    return out
''',
      [[[-1, 0, 1, 2, -1, -4]], [[]], [[0, 0, 0]], [[0, 0, 0, 0]], [[1, 2, 3]], [[-2, 0, 1, 1, 2]], [[-4, -2, -2, -2, 0, 1, 2, 2, 2, 3, 3, 4, 4, 6, 6]]]),

    P('lst-container-water', 'Container With Most Water', 'Medium', L, 'Two pointers', 'max_water', ['heights'],
      'Given a list of non-negative integers `heights`, each is a vertical line at position `i`. Pick two lines; the container they form holds `min(h1, h2) * (distance between indices)`. Return the maximum amount any pair can hold. With fewer than 2 lines return `0`.',
      '''def max_water(heights):
    lo, hi = 0, len(heights) - 1
    best = 0
    while lo < hi:
        best = max(best, min(heights[lo], heights[hi]) * (hi - lo))
        if heights[lo] < heights[hi]:
            lo += 1
        else:
            hi -= 1
    return best
''',
      [[[1, 8, 6, 2, 5, 4, 8, 3, 7]], [[]], [[5]], [[1, 1]], [[0, 0, 0]], [[4, 3, 2, 1, 4]], [[1, 2, 1]]]),

    P('lst-can-jump', 'Jump Game', 'Medium', L, 'Greedy', 'can_jump', ['nums'],
      'You start at index 0 of a list of non-negative integers `nums`, where `nums[i]` is the maximum jump length from index `i`. Return `True` if you can reach the last index, otherwise `False`. A list of length 1 is always reachable. Input is non-empty.',
      '''def can_jump(nums):
    far = 0
    for i, x in enumerate(nums):
        if i > far:
            return False
        far = max(far, i + x)
    return True
''',
      [[[2, 3, 1, 1, 4]], [[3, 2, 1, 0, 4]], [[0]], [[0, 1]], [[1, 0, 1]], [[5, 0, 0, 0, 0, 0]], [[1, 1, 1, 1, 0]]]),

    P('lst-merge-k-sorted', 'Merge K Sorted Lists', 'Medium', L, 'Merging / heap', 'merge_k_sorted', ['lists'],
      'Given a list `lists` of lists of integers, each inner list sorted in non-decreasing order, return one list containing every element, sorted in non-decreasing order. Inner lists may be empty; `lists` itself may be empty.',
      '''import heapq

def merge_k_sorted(lists):
    return list(heapq.merge(*lists))
''',
      [[[[1, 4, 5], [1, 3, 4], [2, 6]]], [[]], [[[]]], [[[], [], [3]]], [[[-3, -1], [-2, 0], [5]]], [[[1, 1], [1, 1]]], [[[10], [9], [8], [7]]]]),

    P('lst-partition-around-pivot', 'Partition Around Pivot', 'Medium', L, 'Stable partition', 'partition_around', ['nums', 'pivot'],
      'Given a list of integers `nums` and an integer `pivot`, return a new list with all elements `< pivot` first, then all elements `== pivot`, then all elements `> pivot`. Within each of the three groups, keep the original relative order.',
      '''def partition_around(nums, pivot):
    return ([x for x in nums if x < pivot]
            + [x for x in nums if x == pivot]
            + [x for x in nums if x > pivot])
''',
      [[[9, 12, 5, 10, 14, 3, 10], 10], [[], 0], [[4], 4], [[1, 2, 3], 5], [[1, 2, 3], 0], [[-1, 6, -3, 6, 0], 0], [[5, 5, 5], 5]]),

    # ------------------------------------------------------------------ Lists & Arrays: Hard (5)
    P('lst-trapping-rain-water', 'Trapping Rain Water', 'Hard', L, 'Two pointers / prefix max', 'trap_water', ['heights'],
      'Given a list of non-negative integers `heights` representing an elevation map where each bar has width 1, return the total units of water trapped after raining. Water above index `i` is `min(max_left, max_right) - heights[i]` when positive.',
      '''def trap_water(heights):
    lo, hi = 0, len(heights) - 1
    lmax = rmax = 0
    total = 0
    while lo < hi:
        if heights[lo] < heights[hi]:
            lmax = max(lmax, heights[lo])
            total += lmax - heights[lo]
            lo += 1
        else:
            rmax = max(rmax, heights[hi])
            total += rmax - heights[hi]
            hi -= 1
    return total
''',
      [[[0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]], [[]], [[3]], [[4, 2, 0, 3, 2, 5]], [[1, 2, 3, 4]], [[5, 0, 0, 0, 5]], [[2, 0, 2]]]),

    P('lst-first-missing-positive', 'First Missing Positive', 'Hard', L, 'In-place hashing / index tricks', 'first_missing_positive', ['nums'],
      'Given an unsorted list of integers `nums` (may contain negatives, zeros and duplicates), return the smallest POSITIVE integer (`>= 1`) that does not appear in it.',
      '''def first_missing_positive(nums):
    a = list(nums)
    n = len(a)
    for i in range(n):
        while 1 <= a[i] <= n and a[a[i] - 1] != a[i]:
            j = a[i] - 1
            a[i], a[j] = a[j], a[i]
    for i in range(n):
        if a[i] != i + 1:
            return i + 1
    return n + 1
''',
      [[[1, 2, 0]], [[]], [[3, 4, -1, 1]], [[7, 8, 9, 11, 12]], [[1, 2, 3]], [[1, 1, 2, 2]], [[2, 2, 2, 1, 4, 3, 0, -5]]]),

    P('lst-min-jumps', 'Minimum Number of Jumps', 'Hard', L, 'Greedy / BFS levels', 'min_jumps', ['nums'],
      'You start at index 0 of a non-empty list of non-negative integers `nums`; `nums[i]` is the maximum jump length from index `i` (you may jump any shorter distance too). Return the MINIMUM number of jumps to reach the last index, or `-1` if it is unreachable. A list of length 1 needs `0` jumps.',
      '''def min_jumps(nums):
    n = len(nums)
    if n <= 1:
        return 0
    jumps = 0
    end = 0
    far = 0
    for i in range(n - 1):
        far = max(far, i + nums[i])
        if i == end:
            if far <= i:
                return -1
            jumps += 1
            end = far
            if end >= n - 1:
                return jumps
    return -1
''',
      [[[2, 3, 1, 1, 4]], [[0]], [[1, 0, 3]], [[2, 3, 0, 1, 4]], [[1, 1, 1, 1]], [[10, 0, 0, 0, 0]], [[3, 2, 1, 0, 4]]]),

    P('lst-max-product-subarray', 'Maximum Product Subarray', 'Hard', L, 'Kadane variant', 'max_product_subarray', ['nums'],
      'Given a non-empty list of integers `nums`, return the largest product of any non-empty CONTIGUOUS subarray. Negatives and zeros are possible.',
      '''def max_product_subarray(nums):
    best = hi = lo = nums[0]
    for x in nums[1:]:
        cands = (x, hi * x, lo * x)
        hi, lo = max(cands), min(cands)
        best = max(best, hi)
    return best
''',
      [[[2, 3, -2, 4]], [[-2]], [[-2, 0, -1]], [[-2, 3, -4]], [[0, 0]], [[-1, -2, -3, 0, 5, -1, 5]], [[3, -1, 4]]]),

    P('lst-sliding-window-max', 'Sliding Window Maximum', 'Hard', L, 'Monotonic deque', 'sliding_window_max', ['nums', 'k'],
      'Given a list of integers `nums` and an integer `k` with `1 <= k <= len(nums)` (or `nums` empty), return a list with the maximum of every contiguous window of size `k`, from left to right. The result has `len(nums) - k + 1` items. For an empty `nums` return `[]`.',
      '''from collections import deque

def sliding_window_max(nums, k):
    dq = deque()
    out = []
    for i, x in enumerate(nums):
        while dq and nums[dq[-1]] <= x:
            dq.pop()
        dq.append(i)
        if dq[0] <= i - k:
            dq.popleft()
        if i >= k - 1:
            out.append(nums[dq[0]])
    return out
''',
      [[[1, 3, -1, -3, 5, 3, 6, 7], 3], [[], 1], [[1], 1], [[9, 8, 7], 3], [[1, 2, 3, 4], 1], [[4, 2, 12, 3, 8, 1], 2], [[-7, -8, 7, 5, 7, 1, 6, 0], 4]]),

    # ------------------------------------------------------------------ Hash Maps & Sets: Easy (13)
    P('map-char-frequency', 'Character Frequency', 'Easy', M, 'Counter / frequency', 'char_frequency', ['s'],
      'Given a string `s`, return a dict mapping each distinct character of `s` to the number of times it occurs. The empty string gives `{}`. Case matters (`"A"` and `"a"` are different).',
      '''def char_frequency(s):
    out = {}
    for c in s:
        out[c] = out.get(c, 0) + 1
    return out
''',
      [['hello'], [''], ['a'], ['aaaa'], ['Aa'], ['banana'], ['a b  c']]),

    P('map-first-unique-char', 'First Unique Character', 'Easy', M, 'Counter / frequency', 'first_unique_char', ['s'],
      'Given a string `s`, return the INDEX of the first character that occurs exactly once in `s`, or `-1` if there is none.',
      '''def first_unique_char(s):
    counts = {}
    for c in s:
        counts[c] = counts.get(c, 0) + 1
    for i, c in enumerate(s):
        if counts[c] == 1:
            return i
    return -1
''',
      [['leetcode'], ['loveleetcode'], ['aabb'], [''], ['z'], ['abcabcd'], ['aA']]),

    P('map-intersection-unique', 'Intersection of Two Lists', 'Easy', M, 'Sets', 'intersection_unique', ['a', 'b'],
      'Given two lists of integers `a` and `b`, return a list of the DISTINCT values that appear in both lists, sorted in ascending order.',
      '''def intersection_unique(a, b):
    return sorted(set(a) & set(b))
''',
      [[[1, 2, 2, 1], [2, 2]], [[], [1]], [[4, 9, 5], [9, 4, 9, 8, 4]], [[1, 2, 3], [4, 5, 6]], [[-1, -2, 0], [0, -2, 7]], [[5], [5]], [[3, 3, 3], [3, 3]]]),

    P('map-valid-anagram', 'Valid Anagram', 'Easy', M, 'Counter / frequency', 'is_anagram', ['a', 'b'],
      'Given two strings `a` and `b`, return `True` if `b` is an anagram of `a` (same characters with the same counts, any order), otherwise `False`. Case-sensitive. Two empty strings are anagrams.',
      '''def is_anagram(a, b):
    if len(a) != len(b):
        return False
    counts = {}
    for c in a:
        counts[c] = counts.get(c, 0) + 1
    for c in b:
        if counts.get(c, 0) == 0:
            return False
        counts[c] -= 1
    return True
''',
      [['anagram', 'nagaram'], ['rat', 'car'], ['', ''], ['a', 'a'], ['ab', 'a'], ['Listen', 'Silent'], ['aabbcc', 'abcabc']]),

    P('map-duplicate-values', 'Find Duplicate Values', 'Easy', M, 'Counter / frequency', 'find_duplicates', ['nums'],
      'Given a list of integers `nums`, return a sorted (ascending) list of every value that appears at least twice. Each such value appears once in the result. Return `[]` if all values are unique.',
      '''def find_duplicates(nums):
    counts = {}
    for x in nums:
        counts[x] = counts.get(x, 0) + 1
    return sorted(k for k, v in counts.items() if v >= 2)
''',
      [[[4, 3, 2, 7, 8, 2, 3, 1]], [[]], [[1]], [[1, 2, 3]], [[5, 5, 5, 5]], [[-1, -1, 0, 0, 1]], [[10, 20, 10, 30, 20, 10]]]),

    P('map-merge-counts', 'Merge Count Dictionaries', 'Easy', M, 'Dict merging', 'merge_counts', ['a', 'b'],
      'Given two dicts `a` and `b` mapping string keys to integers, return a new dict containing every key from either dict. If a key is in both, its value is the SUM of the two values. Neither input should be modified.',
      '''def merge_counts(a, b):
    out = dict(a)
    for k, v in b.items():
        out[k] = out.get(k, 0) + v
    return out
''',
      [[{'x': 1, 'y': 2}, {'y': 3, 'z': 4}], [{}, {}], [{'a': 5}, {}], [{}, {'b': -2}], [{'a': 1}, {'a': -1}], [{'apple': 10, 'pear': 3}, {'pear': 7, 'fig': 1}], [{'k': 1000000}, {'k': 2000000}]]),

    P('map-word-count', 'Word Count', 'Easy', M, 'Counter / frequency', 'word_count', ['text'],
      'Given a string `text`, split it on whitespace (as `text.split()` does), convert each word to lowercase, and return a dict mapping each word to how many times it appears. No punctuation handling is needed. An empty/blank string gives `{}`.',
      '''def word_count(text):
    out = {}
    for w in text.lower().split():
        out[w] = out.get(w, 0) + 1
    return out
''',
      [['the cat and the hat'], [''], ['   '], ['Hello hello HELLO'], ['one'], ['a b a  c\tb a'], ['Go go GO gO Stop']]),

    P('map-intersect-with-counts', 'Intersection With Duplicates', 'Easy', M, 'Counter / multiset', 'intersect_with_counts', ['a', 'b'],
      'Given two lists of integers `a` and `b`, return a sorted (ascending) list of their multiset intersection: each value appears as many times as it appears in BOTH lists (the minimum of its two counts).',
      '''def intersect_with_counts(a, b):
    ca = {}
    for x in a:
        ca[x] = ca.get(x, 0) + 1
    out = []
    for x in b:
        if ca.get(x, 0) > 0:
            out.append(x)
            ca[x] -= 1
    return sorted(out)
''',
      [[[1, 2, 2, 1], [2, 2]], [[], []], [[4, 9, 5], [9, 4, 9, 8, 4]], [[1, 2, 3], [4, 5]], [[-1, -1, -1], [-1, -1]], [[7], [7]], [[3, 3, 3, 1], [3, 1, 1, 3]]]),

    P('map-ransom-note', 'Ransom Note', 'Easy', M, 'Counter / frequency', 'can_construct', ['note', 'magazine'],
      'Given two strings `note` and `magazine`, return `True` if `note` can be built using letters cut from `magazine`, where each letter in `magazine` may be used at most once. Case-sensitive. An empty `note` can always be built.',
      '''def can_construct(note, magazine):
    counts = {}
    for c in magazine:
        counts[c] = counts.get(c, 0) + 1
    for c in note:
        if counts.get(c, 0) == 0:
            return False
        counts[c] -= 1
    return True
''',
      [['a', 'b'], ['aa', 'ab'], ['aa', 'aab'], ['', 'abc'], ['', ''], ['abc', 'cba'], ['Aa', 'aa']]),

    P('map-isomorphic-strings', 'Isomorphic Strings', 'Easy', M, 'Bijective mapping', 'is_isomorphic', ['s', 't'],
      'Two strings `s` and `t` are isomorphic if the characters of `s` can be replaced one-to-one to get `t`: each character maps to exactly one character, order is preserved, and no two different characters map to the same one. Return a bool. If lengths differ, return `False`.',
      '''def is_isomorphic(s, t):
    if len(s) != len(t):
        return False
    st, ts = {}, {}
    for a, b in zip(s, t):
        if st.setdefault(a, b) != b or ts.setdefault(b, a) != a:
            return False
    return True
''',
      [['egg', 'add'], ['foo', 'bar'], ['paper', 'title'], ['ab', 'aa'], ['', ''], ['a', 'b'], ['abc', 'ab']]),

    P('map-word-pattern', 'Word Pattern', 'Easy', M, 'Bijective mapping', 'word_pattern', ['pattern', 's'],
      'Given a string `pattern` of lowercase letters and a string `s` of words separated by single spaces, return `True` if `s` follows `pattern`: there is a bijection between pattern letters and words (same letter = same word, different letters = different words). Return `False` if the counts differ.',
      '''def word_pattern(pattern, s):
    words = s.split()
    if len(words) != len(pattern):
        return False
    pw, wp = {}, {}
    for p, w in zip(pattern, words):
        if pw.setdefault(p, w) != w or wp.setdefault(w, p) != p:
            return False
    return True
''',
      [['abba', 'dog cat cat dog'], ['abba', 'dog cat cat fish'], ['aaaa', 'dog cat cat dog'], ['abba', 'dog dog dog dog'], ['a', 'x'], ['ab', 'x'], ['abc', 'one two three']]),

    P('map-invert-dict', 'Invert a Dictionary', 'Easy', M, 'Dict manipulation', 'invert_dict', ['d'],
      'Given a dict `d` with string keys and string values, return an inverted dict that maps each distinct VALUE of `d` to the list of keys that had that value, with each list sorted alphabetically. An empty dict gives `{}`.',
      '''def invert_dict(d):
    out = {}
    for k, v in d.items():
        out.setdefault(v, []).append(k)
    for v in out:
        out[v].sort()
    return out
''',
      [[{'a': 'x', 'b': 'y', 'c': 'x'}], [{}], [{'k': 'v'}], [{'a': 'z', 'b': 'z', 'c': 'z'}], [{'one': '1', 'uno': '1', 'two': '2', 'dos': '2'}], [{'b': 'q', 'a': 'q'}], [{'x': 'a', 'y': 'b', 'z': 'c'}]]),

    P('map-most-common-char', 'Most Common Character', 'Easy', M, 'Counter / tie-break', 'most_common_char', ['s'],
      'Given a NON-EMPTY string `s`, return the character that occurs most often. If several characters tie for the highest count, return the one that is smallest in normal string ordering (e.g. `"a" < "b"`, uppercase before lowercase).',
      '''def most_common_char(s):
    counts = {}
    for c in s:
        counts[c] = counts.get(c, 0) + 1
    return min(counts, key=lambda c: (-counts[c], c))
''',
      [['hello'], ['a'], ['abab'], ['zzzyyyxxx'], ['aAaA'], ['mississippi'], ['  a']]),

    # ------------------------------------------------------------------ Hash Maps & Sets: Medium (12)
    P('map-group-anagrams', 'Group Anagrams', 'Medium', M, 'Hashing / grouping', 'group_anagrams', ['words'],
      'Given a list of strings `words`, group the words that are anagrams of each other. Return a list of groups (each group a list of words). Words inside each group must be sorted alphabetically, and the groups themselves must be sorted lexicographically as lists (so the group with the smallest first word comes first). Duplicate words are kept. Empty input gives `[]`.',
      '''def group_anagrams(words):
    groups = {}
    for w in words:
        groups.setdefault(''.join(sorted(w)), []).append(w)
    out = [sorted(g) for g in groups.values()]
    out.sort()
    return out
''',
      [[['eat', 'tea', 'tan', 'ate', 'nat', 'bat']], [[]], [['']], [['a']], [['abc', 'bca', 'cab', 'abc']], [['listen', 'silent', 'enlist', 'google', 'gogole', 'cat']], [['', '', 'a', 'b', 'ab', 'ba']]]),

    P('map-subarray-sum-k', 'Subarray Sum Equals K', 'Medium', M, 'Prefix sums + hash map', 'subarray_sum_equals_k', ['nums', 'k'],
      'Given a list of integers `nums` (may include negatives and zeros) and an integer `k`, return the number of non-empty CONTIGUOUS subarrays whose sum equals `k`.',
      '''def subarray_sum_equals_k(nums, k):
    seen = {0: 1}
    total = 0
    count = 0
    for x in nums:
        total += x
        count += seen.get(total - k, 0)
        seen[total] = seen.get(total, 0) + 1
    return count
''',
      [[[1, 1, 1], 2], [[], 0], [[1, 2, 3], 3], [[0, 0, 0], 0], [[1, -1, 0], 0], [[3, 4, 7, 2, -3, 1, 4, 2], 7], [[-1, -1, 1], 0]]),

    P('map-longest-consecutive', 'Longest Consecutive Sequence', 'Medium', M, 'Sets', 'longest_consecutive', ['nums'],
      'Given an unsorted list of integers `nums`, return the length of the longest run of consecutive integers (values `x, x+1, x+2, ...`) that all appear in the list. Order and duplicates in the list do not matter. Empty list gives `0`.',
      '''def longest_consecutive(nums):
    s = set(nums)
    best = 0
    for x in s:
        if x - 1 not in s:
            y = x
            while y + 1 in s:
                y += 1
            best = max(best, y - x + 1)
    return best
''',
      [[[100, 4, 200, 1, 3, 2]], [[]], [[5]], [[0, 3, 7, 2, 5, 8, 4, 6, 0, 1]], [[1, 1, 1]], [[-2, -1, 0, 10, 11]], [[9, 1, 4, 7, 3, -1, 0, 5, 8, -1, 6]]]),

    P('map-top-k-frequent', 'Top K Frequent Words', 'Medium', M, 'Counter / sorting with tie-break', 'top_k_frequent', ['words', 'k'],
      'Given a list of strings `words` and an integer `k` (`1 <= k <=` number of distinct words, or `words` empty with any `k`), return the `k` most frequent words. Sort by frequency descending; words with equal frequency are ordered alphabetically (ascending). Return a list of strings.',
      '''def top_k_frequent(words, k):
    counts = {}
    for w in words:
        counts[w] = counts.get(w, 0) + 1
    return sorted(counts, key=lambda w: (-counts[w], w))[:k]
''',
      [[['i', 'love', 'leetcode', 'i', 'love', 'coding'], 2], [[], 3], [['a'], 1], [['the', 'day', 'is', 'sunny', 'the', 'the', 'the', 'sunny', 'is', 'is'], 4], [['b', 'a', 'c'], 2], [['x', 'y', 'x', 'y', 'z'], 3], [['dog', 'cat', 'dog', 'bird', 'cat', 'dog'], 1]]),

    P('map-pairs-with-difference', 'Count Pairs With Difference K', 'Medium', M, 'Counter / complement lookup', 'count_pairs_with_difference', ['nums', 'k'],
      'Given a list of integers `nums` and a positive integer `k`, return the number of index pairs `(i, j)` with `i < j` and `abs(nums[i] - nums[j]) == k`. Equal values at different indices count separately.',
      '''def count_pairs_with_difference(nums, k):
    seen = {}
    total = 0
    for x in nums:
        total += seen.get(x - k, 0) + seen.get(x + k, 0)
        seen[x] = seen.get(x, 0) + 1
    return total
''',
      [[[1, 2, 2, 1], 1], [[], 1], [[3], 2], [[3, 2, 1, 5, 4], 2], [[1, 3], 3], [[-1, -3, 1, 3], 2], [[5, 5, 5, 7, 7], 2]]),

    P('map-longest-unique-substring', 'Longest Substring Without Repeating Characters', 'Medium', M, 'Sliding window + dict', 'length_of_longest_unique_substring', ['s'],
      'Given a string `s`, return the length of the longest contiguous substring that contains no repeated character. Empty string gives `0`.',
      '''def length_of_longest_unique_substring(s):
    last = {}
    start = 0
    best = 0
    for i, c in enumerate(s):
        if c in last and last[c] >= start:
            start = last[c] + 1
        last[c] = i
        best = max(best, i - start + 1)
    return best
''',
      [['abcabcbb'], [''], ['a'], ['bbbbb'], ['pwwkew'], ['abba'], ['dvdf']]),

    P('map-four-sum-count', '4Sum Count', 'Medium', M, 'Pair-sum hashing', 'four_sum_count', ['a', 'b', 'c', 'd'],
      'Given four lists of integers `a`, `b`, `c`, `d` of equal length `n`, return the number of index tuples `(i, j, k, l)` (each index in `0..n-1`) such that `a[i] + b[j] + c[k] + d[l] == 0`.',
      '''def four_sum_count(a, b, c, d):
    ab = {}
    for x in a:
        for y in b:
            ab[x + y] = ab.get(x + y, 0) + 1
    total = 0
    for x in c:
        for y in d:
            total += ab.get(-(x + y), 0)
    return total
''',
      [[[1, 2], [-2, -1], [-1, 2], [0, 2]], [[], [], [], []], [[0], [0], [0], [0]], [[1], [1], [1], [1]], [[-1, -1], [-1, 1], [-1, 1], [1, -1]], [[1, 2, 3], [-1, -2, -3], [0, 0, 0], [0, 0, 0]], [[5, -5], [5, -5], [5, -5], [5, -5]]]),

    P('map-sort-by-frequency', 'Sort by Frequency', 'Medium', M, 'Counter / custom sort', 'sort_by_frequency', ['nums'],
      'Given a list of integers `nums`, return a new list where values are grouped together and ordered by frequency DESCENDING (most frequent first). Values with the same frequency are ordered by value ASCENDING. Every occurrence is kept.',
      '''def sort_by_frequency(nums):
    counts = {}
    for x in nums:
        counts[x] = counts.get(x, 0) + 1
    return sorted(nums, key=lambda x: (-counts[x], x))
''',
      [[[1, 1, 2, 2, 2, 3]], [[]], [[5]], [[2, 3, 1, 3, 2]], [[-1, -1, 4, 4, 0]], [[9, 8, 7, 9, 8, 9]], [[3, 1, 2]]]),

    P('map-find-anagram-indices', 'Find All Anagrams in a String', 'Medium', M, 'Sliding window + counts', 'find_anagram_indices', ['s', 'p'],
      'Given two strings `s` and `p` (`p` non-empty), return a sorted list of all start indices `i` such that the substring `s[i : i + len(p)]` is an anagram of `p`. Return `[]` if there are none (including when `p` is longer than `s`).',
      '''def find_anagram_indices(s, p):
    n, m = len(s), len(p)
    if m > n:
        return []
    need = {}
    for c in p:
        need[c] = need.get(c, 0) + 1
    have = {}
    out = []
    for i, c in enumerate(s):
        have[c] = have.get(c, 0) + 1
        if i >= m:
            o = s[i - m]
            have[o] -= 1
            if have[o] == 0:
                del have[o]
        if have == need:
            out.append(i - m + 1)
    return out
''',
      [['cbaebabacd', 'abc'], ['abab', 'ab'], ['a', 'ab'], ['', 'a'], ['aaaa', 'aa'], ['abcdef', 'xyz'], ['baa', 'aa']]),

    P('map-balanced-subarray', 'Longest Balanced Binary Subarray', 'Medium', M, 'Prefix balance + first index', 'longest_balanced_subarray', ['nums'],
      'Given a list `nums` containing only `0` and `1`, return the length of the longest contiguous subarray that has an EQUAL number of `0`s and `1`s. Return `0` if there is none (or the list is empty).',
      '''def longest_balanced_subarray(nums):
    first = {0: -1}
    bal = 0
    best = 0
    for i, x in enumerate(nums):
        bal += 1 if x == 1 else -1
        if bal in first:
            best = max(best, i - first[bal])
        else:
            first[bal] = i
    return best
''',
      [[[0, 1]], [[]], [[0]], [[0, 1, 0]], [[1, 1, 1, 0, 0, 0, 1]], [[1, 1, 1]], [[0, 0, 1, 0, 0, 0, 1, 1]]]),

    P('map-lru-cache', 'LRU Cache Simulation', 'Medium', M, 'Ordered dict / design', 'lru_cache_simulation', ['capacity', 'ops'],
      'Simulate an LRU (least recently used) cache with positive integer `capacity`. `ops` is a list of operations: `["put", key, value]` or `["get", key]` (integer keys and values). `get` returns the value or `-1` if absent, and marks the key most-recently used. `put` inserts/updates the key (marking it most-recently used); if the size then exceeds `capacity`, evict the least-recently used key. Return the list of results of the `get` operations, in order.',
      '''from collections import OrderedDict

def lru_cache_simulation(capacity, ops):
    cache = OrderedDict()
    out = []
    for op in ops:
        if op[0] == 'put':
            _, k, v = op
            if k in cache:
                cache.move_to_end(k)
            cache[k] = v
            if len(cache) > capacity:
                cache.popitem(last=False)
        else:
            k = op[1]
            if k in cache:
                cache.move_to_end(k)
                out.append(cache[k])
            else:
                out.append(-1)
    return out
''',
      [[2, [['put', 1, 1], ['put', 2, 2], ['get', 1], ['put', 3, 3], ['get', 2], ['put', 4, 4], ['get', 1], ['get', 3], ['get', 4]]], [1, []], [1, [['get', 5]]], [1, [['put', 1, 10], ['put', 2, 20], ['get', 1], ['get', 2]]], [2, [['put', 1, 1], ['put', 1, 5], ['get', 1]]], [3, [['put', 1, 1], ['put', 2, 2], ['put', 3, 3], ['get', 1], ['put', 4, 4], ['get', 2], ['get', 3], ['get', 1]]]]),

    P('map-subarrays-divisible-k', 'Subarray Sums Divisible by K', 'Medium', M, 'Prefix sums modulo', 'subarrays_divisible_by_k', ['nums', 'k'],
      'Given a list of integers `nums` (may be negative) and a positive integer `k`, return the number of non-empty contiguous subarrays whose sum is divisible by `k` (a sum of `0` is divisible).',
      '''def subarrays_divisible_by_k(nums, k):
    seen = {0: 1}
    total = 0
    count = 0
    for x in nums:
        total = (total + x) % k
        count += seen.get(total, 0)
        seen[total] = seen.get(total, 0) + 1
    return count
''',
      [[[4, 5, 0, -2, -3, 1], 5], [[], 3], [[5], 9], [[5], 5], [[0, 0, 0], 2], [[-1, 2, 9], 2], [[2, -2, 2, -4], 6]]),

    # ------------------------------------------------------------------ Hash Maps & Sets: Hard (5)
    P('map-minimum-window-substring', 'Minimum Window Substring', 'Hard', M, 'Sliding window + counts', 'min_window', ['s', 't'],
      'Given strings `s` and `t` (`t` non-empty), return the shortest contiguous substring of `s` that contains every character of `t` with at least the same multiplicity. If several windows have the same minimal length, return the LEFTMOST one. If no window exists return the empty string `""`.',
      '''def min_window(s, t):
    need = {}
    for c in t:
        need[c] = need.get(c, 0) + 1
    missing = len(t)
    best = (None, 0)
    left = 0
    for right, c in enumerate(s):
        if need.get(c, 0) > 0:
            missing -= 1
        need[c] = need.get(c, 0) - 1
        if missing == 0:
            while need[s[left]] < 0:
                need[s[left]] += 1
                left += 1
            length = right - left + 1
            if best[0] is None or length < best[0]:
                best = (length, left)
            need[s[left]] += 1
            missing += 1
            left += 1
    return '' if best[0] is None else s[best[1]:best[1] + best[0]]
''',
      [['ADOBECODEBANC', 'ABC'], ['a', 'a'], ['a', 'aa'], ['', 'a'], ['abc', 'cba'], ['aabdec', 'abc'], ['xyyzyzyx', 'xyz']]),

    P('map-substring-concat-words', 'Substring With Concatenation of All Words', 'Hard', M, 'Counting + sliding chunks', 'find_substring', ['s', 'words'],
      'Given a string `s` and a non-empty list `words` of non-empty strings that all have the SAME length, return a sorted list of all start indices in `s` where a substring is a concatenation of every word in `words` exactly once (each word as many times as it occurs in `words`), in any order, with no extra characters in between.',
      '''def find_substring(s, words):
    w = len(words[0])
    total = w * len(words)
    need = {}
    for x in words:
        need[x] = need.get(x, 0) + 1
    out = []
    for i in range(len(s) - total + 1):
        seen = {}
        ok = True
        for j in range(i, i + total, w):
            piece = s[j:j + w]
            if piece not in need:
                ok = False
                break
            seen[piece] = seen.get(piece, 0) + 1
            if seen[piece] > need[piece]:
                ok = False
                break
        if ok:
            out.append(i)
    return out
''',
      [['barfoothefoobarman', ['foo', 'bar']], ['wordgoodgoodgoodbestword', ['word', 'good', 'best', 'word']], ['wordgoodgoodgoodbestword', ['word', 'good', 'best', 'good']], ['', ['a']], ['aaaaaa', ['a', 'a']], ['abab', ['ab']], ['lingmindraboofooowingdingbarrwingmonkeypoundcake', ['fooo', 'barr', 'wing', 'ding', 'wing']]]),

    P('map-subarrays-k-distinct', 'Subarrays With Exactly K Distinct Integers', 'Hard', M, 'Sliding window (atMost trick)', 'subarrays_with_k_distinct', ['nums', 'k'],
      'Given a list of integers `nums` and an integer `k >= 1`, return the number of contiguous subarrays that contain EXACTLY `k` distinct values.',
      '''def subarrays_with_k_distinct(nums, k):
    def at_most(m):
        if m <= 0:
            return 0
        counts = {}
        left = 0
        total = 0
        for right, x in enumerate(nums):
            counts[x] = counts.get(x, 0) + 1
            while len(counts) > m:
                y = nums[left]
                counts[y] -= 1
                if counts[y] == 0:
                    del counts[y]
                left += 1
            total += right - left + 1
        return total
    return at_most(k) - at_most(k - 1)
''',
      [[[1, 2, 1, 2, 3], 2], [[], 1], [[1, 2, 1, 3, 4], 3], [[7], 1], [[7], 2], [[1, 1, 1], 1], [[2, 1, 1, 1, 2], 1]]),

    P('map-max-points-on-line', 'Max Points on a Line', 'Hard', M, 'Slope hashing', 'max_points_on_line', ['points'],
      'Given a list `points` of DISTINCT `[x, y]` integer points, return the maximum number of points that lie on one straight line. For 0, 1 or 2 points the answer is just the number of points. (Use exact integer arithmetic, e.g. reduced direction vectors via `math.gcd`, not floats.)',
      '''from math import gcd

def max_points_on_line(points):
    n = len(points)
    if n <= 2:
        return n
    best = 2
    for i in range(n):
        slopes = {}
        xi, yi = points[i]
        for j in range(i + 1, n):
            dx, dy = points[j][0] - xi, points[j][1] - yi
            g = gcd(abs(dx), abs(dy))
            dx //= g
            dy //= g
            if dx < 0 or (dx == 0 and dy < 0):
                dx, dy = -dx, -dy
            slopes[(dx, dy)] = slopes.get((dx, dy), 0) + 1
        best = max(best, max(slopes.values(), default=0) + 1)
    return best
''',
      [[[[1, 1], [2, 2], [3, 3]]], [[]], [[[0, 0]]], [[[0, 0], [5, 7]]], [[[1, 1], [3, 2], [5, 3], [4, 1], [2, 3], [1, 4]]], [[[0, 0], [0, 5], [0, -3], [1, 1]]], [[[-1, -1], [-2, -2], [3, 3], [1, 0], [2, 0]]]]),

    P('map-longest-arith-subseq', 'Longest Arithmetic Subsequence', 'Hard', M, 'DP with dict of differences', 'longest_arith_subseq', ['nums'],
      'Given a list of integers `nums`, return the length of the longest ARITHMETIC subsequence (not necessarily contiguous; elements keep their original order and consecutive elements differ by one constant, which may be negative or zero). Lists of length 0, 1, 2 return their own length.',
      '''def longest_arith_subseq(nums):
    n = len(nums)
    if n <= 2:
        return n
    dp = [dict() for _ in range(n)]
    best = 2
    for i in range(n):
        for j in range(i):
            d = nums[i] - nums[j]
            dp[i][d] = dp[j].get(d, 1) + 1
            best = max(best, dp[i][d])
    return best
''',
      [[[3, 6, 9, 12]], [[]], [[5]], [[1, 2]], [[9, 4, 7, 2, 10]], [[20, 1, 15, 3, 10, 5, 8]], [[7, 7, 7, 7]]]),
]
