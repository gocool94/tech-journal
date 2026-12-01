"""Problems batch D: Two Pointers & Sliding Window (20), Stacks & Queues (20), Bit Manipulation (10)."""

TP = 'Two Pointers & Sliding Window'
SQ = 'Stacks & Queues'
BM = 'Bit Manipulation'

PROBLEMS = []


def P(id, title, diff, cat, topic, fn, params, desc, solution, tests):
    PROBLEMS.append({
        'id': id, 'title': title, 'difficulty': diff, 'category': cat, 'topic': topic,
        'description': desc, 'fn': fn, 'params': params, 'solution': solution, 'tests': tests,
    })


# ---------------------------------------------------------------- Two Pointers & Sliding Window
P('ptr-squares-of-sorted-array', 'Squares of a Sorted Array', 'Easy', TP, 'Two pointers (ends)',
  'sorted_squares', ['nums'],
  'Given a list of integers `nums` sorted in non-decreasing order (it may contain negatives), return a new list containing the square of every number, also sorted in non-decreasing order. An empty list returns `[]`.',
  '''def sorted_squares(nums):
    n = len(nums)
    res = [0] * n
    lo, hi = 0, n - 1
    for i in range(n - 1, -1, -1):
        if abs(nums[lo]) > abs(nums[hi]):
            res[i] = nums[lo] ** 2
            lo += 1
        else:
            res[i] = nums[hi] ** 2
            hi -= 1
    return res
''',
  [[[-4, -1, 0, 3, 10]], [[-7, -3, 2, 3, 11]], [[5]], [[-5]], [[1, 2, 3]], [[-3, -2, -1]], [[]]])

P('ptr-remove-element', 'Remove Element', 'Easy', TP, 'Read/write pointers',
  'remove_element', ['nums', 'val'],
  'Given a list of integers `nums` and an integer `val`, return a new list with every occurrence of `val` removed. The relative order of the remaining elements must be preserved. Return `[]` if nothing remains.',
  '''def remove_element(nums, val):
    w = 0
    out = list(nums)
    for r in range(len(out)):
        if out[r] != val:
            out[w] = out[r]
            w += 1
    return out[:w]
''',
  [[[3, 2, 2, 3], 3], [[0, 1, 2, 2, 3, 0, 4, 2], 2], [[], 1], [[5], 5], [[5], 4], [[-1, -1, 2, -1], -1], [[7, 7, 7], 7]])

P('ptr-two-sum-sorted', 'Two Sum in Sorted Array', 'Easy', TP, 'Two pointers (ends)',
  'two_sum_sorted', ['numbers', 'target'],
  'Given a list `numbers` of integers sorted in non-decreasing order and an integer `target`, find indices `i < j` (0-based) with `numbers[i] + numbers[j] == target`. If several pairs exist, return the one with the smallest `i`, and among those the smallest `j`. Return `[i, j]`, or `[-1, -1]` if no pair exists.',
  '''def two_sum_sorted(numbers, target):
    n = len(numbers)
    for i in range(n):
        for j in range(i + 1, n):
            if numbers[i] + numbers[j] == target:
                return [i, j]
    return [-1, -1]
''',
  [[[2, 7, 11, 15], 9], [[1, 2, 3, 4, 4, 9], 8], [[-3, -1, 0, 4], 1], [[1, 1, 1, 1], 2], [[5], 5], [[], 0], [[1, 2, 3], 10]])

P('ptr-merge-sorted-lists', 'Merge Two Sorted Lists', 'Easy', TP, 'Two pointers (two arrays)',
  'merge_sorted', ['a', 'b'],
  'Given two lists of integers `a` and `b`, each sorted in non-decreasing order, return a single list containing all elements of both, sorted in non-decreasing order. Either list may be empty.',
  '''def merge_sorted(a, b):
    i = j = 0
    out = []
    while i < len(a) and j < len(b):
        if a[i] <= b[j]:
            out.append(a[i])
            i += 1
        else:
            out.append(b[j])
            j += 1
    out.extend(a[i:])
    out.extend(b[j:])
    return out
''',
  [[[1, 3, 5], [2, 4, 6]], [[], [1, 2]], [[4], []], [[-5, -1, 3], [-4, -1, 10]], [[1, 1, 1], [1, 1]], [[1, 2, 3], [7, 8, 9]], [[10, 20], [1, 2, 3]]])

P('ptr-move-zeroes', 'Move Zeroes', 'Easy', TP, 'Read/write pointers',
  'move_zeroes', ['nums'],
  'Given a list of integers `nums`, return a new list in which all `0` values are moved to the end while the relative order of the non-zero elements is preserved.',
  '''def move_zeroes(nums):
    out = list(nums)
    w = 0
    for r in range(len(out)):
        if out[r] != 0:
            out[w], out[r] = out[r], out[w]
            w += 1
    return out
''',
  [[[0, 1, 0, 3, 12]], [[0]], [[1, 2, 3]], [[0, 0, 0]], [[]], [[-1, 0, -2, 0, 5]], [[4, 0, 0, 7]]])

P('ptr-is-subsequence', 'Is Subsequence', 'Easy', TP, 'Two pointers (two strings)',
  'is_subsequence', ['s', 't'],
  'Given two strings `s` and `t`, return `True` if `s` is a subsequence of `t` (it can be obtained by deleting zero or more characters from `t` without reordering the rest), otherwise `False`. The empty string is a subsequence of every string. Comparison is case-sensitive.',
  '''def is_subsequence(s, t):
    i = 0
    for ch in t:
        if i < len(s) and s[i] == ch:
            i += 1
    return i == len(s)
''',
  [['abc', 'ahbgdc'], ['axc', 'ahbgdc'], ['', 'abc'], ['a', ''], ['', ''], ['aaa', 'aabaa'], ['Ab', 'aAb']])

P('ptr-max-sum-k-consecutive', 'Max Sum of K Consecutive Elements', 'Easy', TP, 'Fixed sliding window',
  'max_sum_k', ['nums', 'k'],
  'Given a list of integers `nums` (may contain negatives) and an integer `k` with `1 <= k <= len(nums)`, return the maximum sum of any `k` consecutive elements of `nums`.',
  '''def max_sum_k(nums, k):
    cur = sum(nums[:k])
    best = cur
    for i in range(k, len(nums)):
        cur += nums[i] - nums[i - k]
        best = max(best, cur)
    return best
''',
  [[[2, 1, 5, 1, 3, 2], 3], [[1, 4, 2, 10, 23, 3, 1, 0, 20], 4], [[5], 1], [[-1, -2, -3, -4], 2], [[-5, 10, -5], 3], [[3, 3, 3], 1], [[100000, 200000, -50000, 300000], 2]])

P('ptr-reverse-vowels', 'Reverse Vowels of a String', 'Easy', TP, 'Two pointers (ends)',
  'reverse_vowels', ['s'],
  'Given a string `s`, return a string in which only the vowels (`a, e, i, o, u` in either case) are reversed in position while every other character stays where it is. Letter case of each vowel is kept as is (the vowels move, they are not changed).',
  '''def reverse_vowels(s):
    chars = list(s)
    vowels = set('aeiouAEIOU')
    i, j = 0, len(chars) - 1
    while i < j:
        if chars[i] not in vowels:
            i += 1
        elif chars[j] not in vowels:
            j -= 1
        else:
            chars[i], chars[j] = chars[j], chars[i]
            i += 1
            j -= 1
    return ''.join(chars)
''',
  [['hello'], ['leetcode'], [''], ['xyz'], ['aA'], ['Euston saw I was not Sue'], ['a']])

P('ptr-count-pairs-less-than-target', 'Count Pairs Below Target', 'Easy', TP, 'Sort + two pointers',
  'count_pairs', ['nums', 'target'],
  'Given a list of integers `nums` (any order, may contain negatives and duplicates) and an integer `target`, return the number of index pairs `(i, j)` with `i < j` and `nums[i] + nums[j] < target`.',
  '''def count_pairs(nums, target):
    a = sorted(nums)
    lo, hi = 0, len(a) - 1
    count = 0
    while lo < hi:
        if a[lo] + a[hi] < target:
            count += hi - lo
            lo += 1
        else:
            hi -= 1
    return count
''',
  [[[-1, 1, 2, 3, 1], 2], [[-6, 2, 5, -2, -7, -1, 3], -2], [[], 5], [[4], 10], [[1, 1, 1, 1], 3], [[1, 1, 1, 1], 2], [[5, 5, 5], 11]])

P('ptr-container-with-most-water', 'Container With Most Water', 'Medium', TP, 'Two pointers (ends)',
  'max_water', ['heights'],
  'You are given a list of non-negative integers `heights`; the i-th value is a vertical line at x = `i` with height `heights[i]`. Choose two lines to form a container with the x-axis. Return the maximum amount of water a container can hold, i.e. the maximum of `min(heights[i], heights[j]) * (j - i)` over `i < j`. If there are fewer than two lines, return `0`.',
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
  [[[1, 8, 6, 2, 5, 4, 8, 3, 7]], [[1, 1]], [[]], [[5]], [[4, 3, 2, 1, 4]], [[0, 0, 0]], [[1, 2, 4, 3]]])

P('ptr-three-sum', 'Three Sum', 'Medium', TP, 'Sort + two pointers',
  'three_sum', ['nums'],
  'Given a list of integers `nums`, return all unique triplets `[a, b, c]` of values (taken from three different indices) such that `a + b + c == 0`. Each triplet must be sorted in non-decreasing order, no triplet may appear twice, and the outer list must be sorted in lexicographic order. Return `[]` if there is none.',
  '''def three_sum(nums):
    a = sorted(nums)
    n = len(a)
    res = []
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
                res.append([a[i], a[lo], a[hi]])
                lo += 1
                hi -= 1
                while lo < hi and a[lo] == a[lo - 1]:
                    lo += 1
                while lo < hi and a[hi] == a[hi + 1]:
                    hi -= 1
    return res
''',
  [[[-1, 0, 1, 2, -1, -4]], [[0, 0, 0, 0]], [[1, 2, 3]], [[]], [[0, 0]], [[-2, 0, 1, 1, 2]], [[-4, -2, -2, -2, 0, 1, 2, 2, 2, 3, 3, 4, 4, 6, 6]]])

P('ptr-longest-substring-without-repeats', 'Longest Substring Without Repeating Characters', 'Medium', TP, 'Variable sliding window',
  'length_of_longest_substring', ['s'],
  'Given a string `s`, return the length of the longest contiguous substring that contains no repeated character. Comparison is case-sensitive. The empty string gives `0`.',
  '''def length_of_longest_substring(s):
    last = {}
    start = 0
    best = 0
    for i, ch in enumerate(s):
        if ch in last and last[ch] >= start:
            start = last[ch] + 1
        last[ch] = i
        best = max(best, i - start + 1)
    return best
''',
  [['abcabcbb'], ['bbbbb'], ['pwwkew'], [''], ['a'], ['abba'], ['aAbBaA']])

P('ptr-minimum-size-subarray-sum', 'Minimum Size Subarray Sum', 'Medium', TP, 'Variable sliding window',
  'min_subarray_len', ['target', 'nums'],
  'Given a positive integer `target` and a list `nums` of positive integers, return the minimal length of a contiguous subarray whose sum is greater than or equal to `target`. If no such subarray exists, return `0`.',
  '''def min_subarray_len(target, nums):
    best = 0
    left = 0
    total = 0
    for right, x in enumerate(nums):
        total += x
        while total >= target:
            length = right - left + 1
            if best == 0 or length < best:
                best = length
            total -= nums[left]
            left += 1
    return best
''',
  [[7, [2, 3, 1, 2, 4, 3]], [4, [1, 4, 4]], [11, [1, 1, 1, 1, 1, 1, 1, 1]], [5, [5]], [6, [5]], [15, [1, 2, 3, 4, 5]], [3, []]])

P('ptr-sort-colors', 'Sort Colors (Dutch Flag)', 'Medium', TP, 'Three pointers',
  'sort_colors', ['nums'],
  'Given a list `nums` containing only the integers `0`, `1` and `2`, return a new list with the same elements sorted in non-decreasing order. Try to do it in a single pass with three pointers instead of calling a sort function.',
  '''def sort_colors(nums):
    a = list(nums)
    lo, mid, hi = 0, 0, len(a) - 1
    while mid <= hi:
        if a[mid] == 0:
            a[lo], a[mid] = a[mid], a[lo]
            lo += 1
            mid += 1
        elif a[mid] == 1:
            mid += 1
        else:
            a[mid], a[hi] = a[hi], a[mid]
            hi -= 1
    return a
''',
  [[[2, 0, 2, 1, 1, 0]], [[2, 0, 1]], [[0]], [[]], [[1, 1, 1]], [[2, 2, 1, 1, 0, 0]], [[0, 2, 0, 2, 1, 0, 1]]])

P('ptr-max-consecutive-ones-iii', 'Longest Run of Ones with K Flips', 'Medium', TP, 'Variable sliding window',
  'longest_ones', ['nums', 'k'],
  'Given a binary list `nums` (only `0` and `1`) and a non-negative integer `k`, you may flip at most `k` zeros to ones. Return the length of the longest contiguous subarray consisting only of ones after at most `k` flips.',
  '''def longest_ones(nums, k):
    left = 0
    zeros = 0
    best = 0
    for right, x in enumerate(nums):
        if x == 0:
            zeros += 1
        while zeros > k:
            if nums[left] == 0:
                zeros -= 1
            left += 1
        best = max(best, right - left + 1)
    return best
''',
  [[[1, 1, 1, 0, 0, 0, 1, 1, 1, 1, 0], 2], [[0, 0, 1, 1, 0, 0, 1, 1, 1, 0, 1, 1, 0, 0, 0, 1, 1, 1, 1], 3], [[], 2], [[0, 0, 0], 0], [[0, 0, 0], 5], [[1, 1, 1], 0], [[1, 0, 1, 0, 1], 1]])

P('ptr-three-sum-closest', 'Three Sum Closest', 'Medium', TP, 'Sort + two pointers',
  'three_sum_closest', ['nums', 'target'],
  'Given a list `nums` of at least three integers and an integer `target`, pick three elements (at three different indices) whose sum is as close as possible to `target` and return that sum. If two different sums are equally close to `target`, return the smaller sum.',
  '''def three_sum_closest(nums, target):
    a = sorted(nums)
    best = None
    for i in range(len(a) - 2):
        lo, hi = i + 1, len(a) - 1
        while lo < hi:
            s = a[i] + a[lo] + a[hi]
            if best is None or (abs(s - target), s) < (abs(best - target), best):
                best = s
            if s < target:
                lo += 1
            elif s > target:
                hi -= 1
            else:
                return s
    return best
''',
  [[[-1, 2, 1, -4], 1], [[0, 0, 0], 1], [[1, 1, 1, 0], -100], [[1, 2, 5, 10, 11], 12], [[-5, -3, 4, 6], 0], [[0, 2, 1, -3], 1], [[3, 3, 3, 3], 10]])

P('ptr-valid-palindrome-ii', 'Valid Palindrome After One Deletion', 'Medium', TP, 'Two pointers (ends)',
  'valid_palindrome_ii', ['s'],
  'Given a string `s`, return `True` if `s` can become a palindrome after deleting at most one character, otherwise `False`. Comparison is case-sensitive and every character (including spaces) counts. A string that is already a palindrome returns `True`.',
  '''def valid_palindrome_ii(s):
    def is_pal(i, j):
        while i < j:
            if s[i] != s[j]:
                return False
            i += 1
            j -= 1
        return True
    i, j = 0, len(s) - 1
    while i < j:
        if s[i] != s[j]:
            return is_pal(i + 1, j) or is_pal(i, j - 1)
        i += 1
        j -= 1
    return True
''',
  [['aba'], ['abca'], ['abc'], [''], ['a'], ['deeee'], ['ebcbbececabbacecbbcbe']])

P('ptr-minimum-window-substring', 'Minimum Window Substring', 'Hard', TP, 'Sliding window + counts',
  'min_window', ['s', 't'],
  'Given non-empty strings `s` and `t`, return the shortest contiguous substring of `s` that contains every character of `t`, counting multiplicity (if `t` has two `a` characters the window needs at least two). If several windows share the minimum length, return the leftmost one. If no window exists, return the empty string `""`. Comparison is case-sensitive.',
  '''def min_window(s, t):
    need = {}
    for ch in t:
        need[ch] = need.get(ch, 0) + 1
    missing = len(t)
    best_l, best_len = 0, None
    left = 0
    for right, ch in enumerate(s):
        if need.get(ch, 0) > 0:
            missing -= 1
        need[ch] = need.get(ch, 0) - 1
        if missing == 0:
            while need[s[left]] < 0:
                need[s[left]] += 1
                left += 1
            length = right - left + 1
            if best_len is None or length < best_len:
                best_len = length
                best_l = left
            need[s[left]] += 1
            missing += 1
            left += 1
    return '' if best_len is None else s[best_l:best_l + best_len]
''',
  [['ADOBECODEBANC', 'ABC'], ['a', 'a'], ['a', 'aa'], ['abc', 'd'], ['aabdec', 'abc'], ['bba', 'ab'], ['xaAbBaA', 'aAB']])

P('ptr-trapping-rain-water', 'Trapping Rain Water', 'Hard', TP, 'Two pointers (ends)',
  'trap_water', ['height'],
  'Given a list of non-negative integers `height` representing an elevation map where each bar has width 1, return how many units of water are trapped after raining. Water at a position is held up by the tallest bar on its left and the tallest bar on its right.',
  '''def trap_water(height):
    lo, hi = 0, len(height) - 1
    left_max = right_max = 0
    total = 0
    while lo < hi:
        if height[lo] < height[hi]:
            left_max = max(left_max, height[lo])
            total += left_max - height[lo]
            lo += 1
        else:
            right_max = max(right_max, height[hi])
            total += right_max - height[hi]
            hi -= 1
    return total
''',
  [[[0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]], [[4, 2, 0, 3, 2, 5]], [[]], [[3]], [[1, 2, 3, 4]], [[5, 0, 0, 0, 5]], [[2, 0, 2]]])

P('ptr-four-sum', 'Four Sum', 'Hard', TP, 'Sort + two pointers',
  'four_sum', ['nums', 'target'],
  'Given a list of integers `nums` and an integer `target`, return all unique quadruplets `[a, b, c, d]` of values (taken from four different indices) with `a + b + c + d == target`. Each quadruplet must be sorted in non-decreasing order, no quadruplet may repeat, and the outer list must be sorted in lexicographic order. Return `[]` if none exist.',
  '''def four_sum(nums, target):
    a = sorted(nums)
    n = len(a)
    res = []
    for i in range(n - 3):
        if i > 0 and a[i] == a[i - 1]:
            continue
        for j in range(i + 1, n - 2):
            if j > i + 1 and a[j] == a[j - 1]:
                continue
            lo, hi = j + 1, n - 1
            while lo < hi:
                s = a[i] + a[j] + a[lo] + a[hi]
                if s < target:
                    lo += 1
                elif s > target:
                    hi -= 1
                else:
                    res.append([a[i], a[j], a[lo], a[hi]])
                    lo += 1
                    hi -= 1
                    while lo < hi and a[lo] == a[lo - 1]:
                        lo += 1
                    while lo < hi and a[hi] == a[hi + 1]:
                        hi -= 1
    return res
''',
  [[[1, 0, -1, 0, -2, 2], 0], [[2, 2, 2, 2, 2], 8], [[], 0], [[1, 2, 3], 6], [[-3, -1, 0, 2, 4, 5], 2], [[0, 0, 0, 0, 0], 0], [[1000000000, 1000000000, 1000000000, 1000000000], 4000000000]])


# ---------------------------------------------------------------- Stacks & Queues
P('stk-valid-parentheses', 'Valid Parentheses', 'Easy', SQ, 'Stack matching',
  'is_valid', ['s'],
  'Given a string `s` made only of the characters `()[]{}`, return `True` if every opening bracket is closed by the same type of bracket in the correct order, otherwise `False`. The empty string is valid.',
  '''def is_valid(s):
    pairs = {')': '(', ']': '[', '}': '{'}
    stack = []
    for ch in s:
        if ch in pairs:
            if not stack or stack.pop() != pairs[ch]:
                return False
        else:
            stack.append(ch)
    return not stack
''',
  [['()'], ['()[]{}'], ['(]'], ['([)]'], ['{[]}'], [''], ['((']])

P('stk-remove-adjacent-duplicates', 'Remove All Adjacent Duplicates', 'Easy', SQ, 'Stack reduction',
  'remove_duplicates_adjacent', ['s'],
  'Given a string `s`, repeatedly remove a pair of two equal adjacent characters until no such pair is left, and return the final string. The result is unique regardless of removal order. Return `""` if nothing remains.',
  '''def remove_duplicates_adjacent(s):
    stack = []
    for ch in s:
        if stack and stack[-1] == ch:
            stack.pop()
        else:
            stack.append(ch)
    return ''.join(stack)
''',
  [['abbaca'], ['azxxzy'], [''], ['a'], ['aaaa'], ['aaa'], ['abccba']])

P('stk-baseball-game', 'Baseball Game', 'Easy', SQ, 'Stack simulation',
  'baseball_score', ['ops'],
  'You record the scores of a game using a list of strings `ops`. Each entry is one of: an integer string (a new score, may be negative), `"+"` (a new score equal to the sum of the previous two valid scores), `"D"` (a new score equal to double the previous valid score), or `"C"` (invalidate and remove the previous valid score). The input is always valid (enough previous scores exist). Return the sum of all valid scores at the end.',
  '''def baseball_score(ops):
    st = []
    for op in ops:
        if op == '+':
            st.append(st[-1] + st[-2])
        elif op == 'D':
            st.append(2 * st[-1])
        elif op == 'C':
            st.pop()
        else:
            st.append(int(op))
    return sum(st)
''',
  [[['5', '2', 'C', 'D', '+']], [['5', '-2', '4', 'C', 'D', '9', '+', '+']], [['1']], [[]], [['1', 'C']], [['-3', 'D', 'D']], [['10', '20', '+', '+', 'C']]])

P('stk-next-greater-element-i', 'Next Greater Element I', 'Easy', SQ, 'Monotonic stack',
  'next_greater_element', ['nums1', 'nums2'],
  'Both `nums1` and `nums2` contain distinct integers, and every value of `nums1` also appears in `nums2`. For each `x` in `nums1`, find its position in `nums2` and return the first value to its right in `nums2` that is strictly greater than `x`, or `-1` if there is none. Return the answers as a list in the order of `nums1`.',
  '''def next_greater_element(nums1, nums2):
    nxt = {}
    stack = []
    for x in nums2:
        while stack and stack[-1] < x:
            nxt[stack.pop()] = x
        stack.append(x)
    return [nxt.get(x, -1) for x in nums1]
''',
  [[[4, 1, 2], [1, 3, 4, 2]], [[2, 4], [1, 2, 3, 4]], [[], [1, 2]], [[5], [5]], [[-1, -3], [-3, -1, 0]], [[3, 2, 1], [3, 2, 1]], [[1, 6], [6, 1, 2, 7]]])

P('stk-backspace-string-compare', 'Backspace String Compare', 'Easy', SQ, 'Stack simulation',
  'backspace_compare', ['s', 't'],
  'Two strings `s` and `t` are typed into empty text editors, where the character `#` means a backspace (it deletes the previous character if any, and does nothing on empty text). Return `True` if both editors end with the same text, otherwise `False`.',
  '''def backspace_compare(s, t):
    def build(x):
        st = []
        for ch in x:
            if ch == '#':
                if st:
                    st.pop()
            else:
                st.append(ch)
        return st
    return build(s) == build(t)
''',
  [['ab#c', 'ad#c'], ['ab##', 'c#d#'], ['a#c', 'b'], ['', ''], ['#', ''], ['a##b', 'b'], ['abc', 'abd#c']])

P('stk-queue-via-two-stacks', 'Queue Using Two Stacks', 'Easy', SQ, 'Design / simulation',
  'queue_via_stacks', ['commands'],
  'Simulate a FIFO queue of integers implemented with two stacks. `commands` is a list of strings: `"push x"` (enqueue integer `x`, no output), `"pop"` (dequeue and output the front value, or `-1` if the queue is empty), `"peek"` (output the front value without removing it, or `-1` if empty), and `"empty"` (output `True` if the queue is empty, else `False`). Return the list of outputs in order.',
  '''def queue_via_stacks(commands):
    inbox, outbox = [], []
    out = []

    def shift():
        if not outbox:
            while inbox:
                outbox.append(inbox.pop())

    for cmd in commands:
        parts = cmd.split()
        if parts[0] == 'push':
            inbox.append(int(parts[1]))
        elif parts[0] == 'pop':
            shift()
            out.append(outbox.pop() if outbox else -1)
        elif parts[0] == 'peek':
            shift()
            out.append(outbox[-1] if outbox else -1)
        else:
            out.append(not inbox and not outbox)
    return out
''',
  [[['push 1', 'push 2', 'peek', 'pop', 'empty']], [['pop', 'peek', 'empty']], [['push 5', 'pop', 'empty', 'pop']], [['push -3', 'push 7', 'pop', 'push 9', 'pop', 'pop', 'pop']], [['empty']], [['push 1', 'push 2', 'push 3', 'pop', 'push 4', 'peek', 'pop', 'pop', 'pop', 'empty']], [[]]])

P('stk-final-prices-discount', 'Final Prices With a Special Discount', 'Easy', SQ, 'Monotonic stack',
  'final_prices', ['prices'],
  'Given a list of non-negative integers `prices`, the discount for item `i` is `prices[j]` where `j` is the smallest index with `j > i` and `prices[j] <= prices[i]`; if no such `j` exists the discount is `0`. Return a list where position `i` holds `prices[i]` minus its discount.',
  '''def final_prices(prices):
    res = list(prices)
    stack = []
    for i, p in enumerate(prices):
        while stack and prices[stack[-1]] >= p:
            res[stack.pop()] -= p
        stack.append(i)
    return res
''',
  [[[8, 4, 6, 2, 3]], [[1, 2, 3, 4, 5]], [[10, 1, 1, 6]], [[]], [[7]], [[5, 5, 5]], [[0, 3, 0, 9]]])

P('stk-make-string-great', 'Make The String Great', 'Easy', SQ, 'Stack reduction',
  'make_good', ['s'],
  'Given a string `s` of English letters, repeatedly delete two adjacent characters that are the same letter in different cases (for example `"aA"` or `"Bb"`) until no such pair remains, and return the result. The final string is unique. Return `""` if nothing is left.',
  '''def make_good(s):
    st = []
    for ch in s:
        if st and st[-1] != ch and st[-1].lower() == ch.lower():
            st.pop()
        else:
            st.append(ch)
    return ''.join(st)
''',
  [['leEeetcode'], ['abBAcC'], ['s'], [''], ['aa'], ['AaBbCc'], ['mMnNmMyx']])

P('stk-crawler-log-folder', 'Crawler Log Folder', 'Easy', SQ, 'Stack / counter simulation',
  'min_operations_logs', ['logs'],
  'A file system starts in the main folder. Each entry of `logs` is `"../"` (move to the parent folder; stay if already in the main folder), `"./"` (stay in the same folder) or `"name/"` (move into the child folder `name`, which always exists). Return the minimum number of `"../"` operations needed to get back to the main folder after performing all logs.',
  '''def min_operations_logs(logs):
    depth = 0
    for entry in logs:
        if entry == '../':
            depth = max(0, depth - 1)
        elif entry == './':
            continue
        else:
            depth += 1
    return depth
''',
  [[['d1/', 'd2/', '../', 'd21/', './']], [['d1/', 'd2/', './', 'd3/', '../', 'd31/']], [['d1/', '../', '../', '../']], [[]], [['./', './']], [['a/', 'b/', 'c/']], [['../', 'x/']]])

P('stk-daily-temperatures', 'Daily Temperatures', 'Medium', SQ, 'Monotonic stack',
  'daily_temperatures', ['temps'],
  'Given a list of integer temperatures `temps`, return a list `answer` where `answer[i]` is the number of days you have to wait after day `i` to get a strictly warmer temperature. If there is no future warmer day, `answer[i]` is `0`.',
  '''def daily_temperatures(temps):
    ans = [0] * len(temps)
    stack = []
    for i, t in enumerate(temps):
        while stack and temps[stack[-1]] < t:
            j = stack.pop()
            ans[j] = i - j
        stack.append(i)
    return ans
''',
  [[[73, 74, 75, 71, 69, 72, 76, 73]], [[30, 40, 50, 60]], [[30, 60, 90]], [[]], [[50]], [[60, 60, 60]], [[-5, -10, 0, -3, 4]]])

P('stk-evaluate-rpn', 'Evaluate Reverse Polish Notation', 'Medium', SQ, 'Stack evaluation',
  'eval_rpn', ['tokens'],
  'Evaluate an arithmetic expression in Reverse Polish Notation. `tokens` is a non-empty list of strings, each either an integer (possibly negative) or one of the operators `"+"`, `"-"`, `"*"`, `"/"`. Division between two integers truncates toward zero (so `7 / -2 = -3`). The expression is always valid and never divides by zero. Return the integer result.',
  '''def eval_rpn(tokens):
    st = []
    for tok in tokens:
        if tok in ('+', '-', '*', '/'):
            b = st.pop()
            a = st.pop()
            if tok == '+':
                st.append(a + b)
            elif tok == '-':
                st.append(a - b)
            elif tok == '*':
                st.append(a * b)
            else:
                q = abs(a) // abs(b)
                st.append(q if (a < 0) == (b < 0) else -q)
        else:
            st.append(int(tok))
    return st[-1]
''',
  [[['2', '1', '+', '3', '*']], [['4', '13', '5', '/', '+']], [['10', '6', '9', '3', '+', '-11', '*', '/', '*', '17', '+', '5', '+']], [['7']], [['7', '-2', '/']], [['-7', '2', '/']], [['3', '4', '-']]])

P('stk-min-stack-operations', 'Min Stack Operations', 'Medium', SQ, 'Design / simulation',
  'min_stack_ops', ['commands'],
  'Simulate a stack of integers that can report its minimum in constant time. `commands` is a list of strings: `"push x"` (push integer `x`, no output), `"pop"` (remove the top element, no output; ignored if the stack is empty), `"top"` (output the top value, or `-1` if empty) and `"get_min"` (output the smallest value currently in the stack, or `-1` if empty). Return the list of outputs in order.',
  '''def min_stack_ops(commands):
    st = []
    out = []
    for cmd in commands:
        parts = cmd.split()
        if parts[0] == 'push':
            x = int(parts[1])
            st.append((x, x if not st else min(x, st[-1][1])))
        elif parts[0] == 'pop':
            if st:
                st.pop()
        elif parts[0] == 'top':
            out.append(st[-1][0] if st else -1)
        else:
            out.append(st[-1][1] if st else -1)
    return out
''',
  [[['push -2', 'push 0', 'push -3', 'get_min', 'pop', 'top', 'get_min']], [['top', 'get_min', 'pop']], [['push 5', 'push 5', 'pop', 'get_min']], [['push 3', 'push 1', 'push 2', 'get_min', 'pop', 'pop', 'get_min', 'pop', 'get_min']], [['push 1', 'push 2', 'push 3', 'get_min', 'top']], [['push -1']], [['push 10', 'push 20', 'pop', 'pop', 'pop', 'top']]])

P('stk-decode-string', 'Decode String', 'Medium', SQ, 'Stack + nesting',
  'decode_string', ['s'],
  'Decode an encoded string where `k[encoded]` means the substring `encoded` is repeated exactly `k` times. `k` is a positive integer (it can have several digits), encodings can be nested, and `s` only contains lowercase letters, digits and square brackets; digits only appear as repeat counts. Return the decoded string. The empty string decodes to `""`.',
  '''def decode_string(s):
    stack = []
    cur = ''
    num = 0
    for ch in s:
        if ch.isdigit():
            num = num * 10 + int(ch)
        elif ch == '[':
            stack.append((cur, num))
            cur, num = '', 0
        elif ch == ']':
            prev, k = stack.pop()
            cur = prev + cur * k
        else:
            cur += ch
    return cur
''',
  [['3[a]2[bc]'], ['3[a2[c]]'], ['2[abc]3[cd]ef'], ['abc'], [''], ['10[x]'], ['2[a2[b2[c]]]d']])

P('stk-simplify-path', 'Simplify Unix Path', 'Medium', SQ, 'Stack of path parts',
  'simplify_path', ['path'],
  'Given an absolute Unix-style path `path` (it starts with `/`), return its canonical form: components are separated by a single `/`, `.` means the current directory and is dropped, `..` goes up one level (it does nothing at the root), multiple consecutive slashes count as one, there is no trailing slash (except for the root `"/"` itself), and any other name (including names like `...`) is a normal directory name.',
  '''def simplify_path(path):
    st = []
    for part in path.split('/'):
        if part == '' or part == '.':
            continue
        if part == '..':
            if st:
                st.pop()
        else:
            st.append(part)
    return '/' + '/'.join(st)
''',
  [['/home/'], ['/../'], ['/home//foo/'], ['/a/./b/../../c/'], ['/'], ['/a/b/c/../../..'], ['/.../a/..//b/.']])

P('stk-next-greater-circular', 'Next Greater Element (Circular)', 'Medium', SQ, 'Monotonic stack',
  'next_greater_circular', ['nums'],
  'Given a circular list of integers `nums` (the element after the last one is the first one), return a list where position `i` holds the first strictly greater value you meet when scanning forward from index `i + 1`, wrapping around at most once through the whole list, or `-1` if no greater value exists.',
  '''def next_greater_circular(nums):
    n = len(nums)
    res = [-1] * n
    stack = []
    for i in range(2 * n):
        x = nums[i % n]
        while stack and nums[stack[-1]] < x:
            res[stack.pop()] = x
        if i < n:
            stack.append(i)
    return res
''',
  [[[1, 2, 1]], [[1, 2, 3, 4, 3]], [[]], [[5]], [[5, 5, 5]], [[-1, -2, -3, -4]], [[3, 8, 4, 1, 2]]])

P('stk-asteroid-collision', 'Asteroid Collision', 'Medium', SQ, 'Stack simulation',
  'asteroid_collision', ['asteroids'],
  'Each non-zero integer in `asteroids` is an asteroid in a row: its absolute value is its size and its sign is its direction (positive moves right, negative moves left). All move at the same speed. When two meet, the smaller one explodes; if they have equal size both explode; asteroids moving in the same direction never meet. Return the list of asteroids left after all collisions, in the original left-to-right order.',
  '''def asteroid_collision(asteroids):
    st = []
    for a in asteroids:
        alive = True
        while alive and a < 0 and st and st[-1] > 0:
            if st[-1] < -a:
                st.pop()
            elif st[-1] == -a:
                st.pop()
                alive = False
            else:
                alive = False
        if alive:
            st.append(a)
    return st
''',
  [[[5, 10, -5]], [[8, -8]], [[10, 2, -5]], [[-2, -1, 1, 2]], [[]], [[1, -2, -2, -2]], [[3, 5, -4, -6, 2, -2, 7]]])

P('stk-remove-k-digits', 'Remove K Digits', 'Medium', SQ, 'Greedy monotonic stack',
  'remove_k_digits', ['num', 'k'],
  'Given a string `num` of decimal digits and an integer `k` with `0 <= k <= len(num)`, remove exactly `k` digits so that the remaining number is as small as possible. Return it as a string without leading zeros; if no digits remain or all remaining digits are zeros, return `"0"`.',
  '''def remove_k_digits(num, k):
    st = []
    for d in num:
        while k and st and st[-1] > d:
            st.pop()
            k -= 1
        st.append(d)
    if k:
        st = st[:-k]
    res = ''.join(st).lstrip('0')
    return res or '0'
''',
  [['1432219', 3], ['10200', 1], ['10', 2], ['9', 1], ['112', 1], ['12345', 2], ['1234567890', 9]])

P('stk-sliding-window-maximum', 'Sliding Window Maximum', 'Hard', SQ, 'Monotonic deque',
  'max_sliding_window', ['nums', 'k'],
  'Given a list of integers `nums` and an integer `k` with `1 <= k <= len(nums)` (or `nums` empty, which returns `[]`), a window of size `k` slides from the far left to the far right one position at a time. Return a list with the maximum value of every window position, in order.',
  '''from collections import deque


def max_sliding_window(nums, k):
    dq = deque()
    res = []
    for i, x in enumerate(nums):
        while dq and nums[dq[-1]] <= x:
            dq.pop()
        dq.append(i)
        if dq[0] <= i - k:
            dq.popleft()
        if i >= k - 1:
            res.append(nums[dq[0]])
    return res
''',
  [[[1, 3, -1, -3, 5, 3, 6, 7], 3], [[1], 1], [[], 1], [[9, 11], 2], [[4, -2], 1], [[7, 7, 7, 7], 2], [[5, 4, 3, 2, 1], 3]])

P('stk-largest-rectangle-histogram', 'Largest Rectangle in Histogram', 'Hard', SQ, 'Monotonic stack',
  'largest_rectangle', ['heights'],
  'Given a list of non-negative integers `heights` describing bars of width 1 in a histogram, return the area of the largest rectangle that fits entirely inside the histogram (the rectangle must span consecutive bars). Return `0` for an empty list.',
  '''def largest_rectangle(heights):
    st = []
    best = 0
    hs = list(heights) + [0]
    for i, h in enumerate(hs):
        start = i
        while st and st[-1][1] >= h:
            idx, height = st.pop()
            best = max(best, height * (i - idx))
            start = idx
        st.append((start, h))
    return best
''',
  [[[2, 1, 5, 6, 2, 3]], [[2, 4]], [[]], [[7]], [[0, 0]], [[3, 3, 3, 3]], [[6, 2, 5, 4, 5, 1, 6]]])

P('stk-basic-calculator', 'Basic Calculator', 'Hard', SQ, 'Stack + sign handling',
  'calculate', ['s'],
  'Evaluate an arithmetic expression string `s` containing non-negative integers, the operators `+` and `-`, parentheses `(` `)` and spaces. A `-` may also act as a unary minus before a number or a parenthesis (for example `"-(2+3)"` or `"(-4)"`). Return the integer value. The expression is always valid and non-empty.',
  '''def calculate(s):
    result = 0
    sign = 1
    num = 0
    stack = []
    for ch in s:
        if ch.isdigit():
            num = num * 10 + int(ch)
        elif ch in '+-':
            result += sign * num
            num = 0
            sign = 1 if ch == '+' else -1
        elif ch == '(':
            stack.append((result, sign))
            result, sign = 0, 1
        elif ch == ')':
            result += sign * num
            num = 0
            prev, prev_sign = stack.pop()
            result = prev + prev_sign * result
    return result + sign * num
''',
  [['1 + 1'], [' 2-1 + 2 '], ['(1+(4+5+2)-3)+(6+8)'], ['-(2+3)'], ['(-4)'], ['10-(2-(3-4))'], ['0']])


# ---------------------------------------------------------------- Bit Manipulation
P('bit-single-number', 'Single Number', 'Easy', BM, 'XOR',
  'single_number', ['nums'],
  'Every element of the non-empty list `nums` appears exactly twice, except for one element that appears exactly once. Return that single element. Values may be negative.',
  '''def single_number(nums):
    r = 0
    for x in nums:
        r ^= x
    return r
''',
  [[[2, 2, 1]], [[4, 1, 2, 1, 2]], [[7]], [[-1, -1, -5]], [[0, 3, 3]], [[10, 20, 10, 30, 20]], [[1000000, 5, 1000000]]])

P('bit-count-set-bits', 'Count Set Bits', 'Easy', BM, 'Popcount',
  'count_set_bits', ['n'],
  'Given a non-negative integer `n`, return the number of `1` bits in its binary representation.',
  '''def count_set_bits(n):
    c = 0
    while n:
        n &= n - 1
        c += 1
    return c
''',
  [[0], [1], [7], [8], [255], [1023], [4294967295]])

P('bit-power-of-two', 'Power of Two', 'Easy', BM, 'Bit tricks',
  'is_power_of_two', ['n'],
  'Given an integer `n` (it may be zero or negative), return `True` if `n` is a power of two (`1, 2, 4, 8, ...`), otherwise `False`. Zero and negative numbers are never powers of two.',
  '''def is_power_of_two(n):
    return n > 0 and (n & (n - 1)) == 0
''',
  [[1], [16], [18], [0], [-8], [1024], [9007199254740992]])

P('bit-hamming-distance', 'Hamming Distance', 'Easy', BM, 'XOR + popcount',
  'hamming_distance', ['x', 'y'],
  'Given two non-negative integers `x` and `y`, return the Hamming distance between them: the number of bit positions at which their binary representations differ.',
  '''def hamming_distance(x, y):
    return bin(x ^ y).count('1')
''',
  [[1, 4], [3, 1], [0, 0], [0, 255], [7, 7], [1023, 0], [123456, 654321]])

P('bit-missing-number', 'Missing Number', 'Easy', BM, 'XOR',
  'missing_number', ['nums'],
  'The list `nums` contains `n` distinct integers taken from the range `0..n` inclusive (so exactly one number of that range is missing). Return the missing number. The list is in arbitrary order; `[]` means `n = 0` and the answer is `0`.',
  '''def missing_number(nums):
    r = len(nums)
    for i, x in enumerate(nums):
        r ^= i ^ x
    return r
''',
  [[[3, 0, 1]], [[0, 1]], [[9, 6, 4, 2, 3, 5, 7, 0, 1]], [[]], [[0]], [[1]], [[1, 2, 3]]])

P('bit-reverse-bits-32', 'Reverse Bits (32-bit)', 'Medium', BM, 'Bit shifting',
  'reverse_bits', ['n'],
  'Treat `n` (`0 <= n < 2**32`) as an unsigned 32-bit integer. Reverse the order of its 32 bits (bit 0 becomes bit 31, bit 1 becomes bit 30, and so on) and return the result as an unsigned integer.',
  '''def reverse_bits(n):
    r = 0
    for _ in range(32):
        r = (r << 1) | (n & 1)
        n >>= 1
    return r
''',
  [[43261596], [4294967293], [0], [1], [4294967295], [2147483648], [170]])

P('bit-subsets-bitmask', 'Generate Subsets with Bitmasks', 'Medium', BM, 'Bitmask enumeration',
  'subsets_bitmask', ['nums'],
  'Given a list `nums` of distinct integers (at most 10), return all `2**n` subsets by iterating a bitmask `mask` from `0` to `2**n - 1`: subset number `mask` contains `nums[i]` whenever bit `i` of `mask` is set, with its elements listed in increasing index order. The result list is ordered by `mask`, so it starts with `[]`.',
  '''def subsets_bitmask(nums):
    n = len(nums)
    res = []
    for mask in range(1 << n):
        res.append([nums[i] for i in range(n) if mask >> i & 1])
    return res
''',
  [[[1, 2, 3]], [[]], [[5]], [[-1, 4]], [[7, 8, 9, 10]], [[3, 1]], [[0, 1, 2]]])

P('bit-swap-odd-even-bits', 'Swap Odd and Even Bits', 'Medium', BM, 'Masks and shifts',
  'swap_bits', ['n'],
  'Treat `n` (`0 <= n < 2**32`) as an unsigned 32-bit integer. Swap every pair of adjacent bits: bit 0 with bit 1, bit 2 with bit 3, and so on up to bits 30 and 31. Return the result as an unsigned integer.',
  '''def swap_bits(n):
    even = n & 0x55555555
    odd = n & 0xAAAAAAAA
    return (even << 1) | (odd >> 1)
''',
  [[23], [43], [0], [1], [2], [4294967295], [2863311530]])

P('bit-single-number-ii', 'Single Number II', 'Medium', BM, 'Bit counting',
  'single_number_ii', ['nums'],
  'Every element of the non-empty list `nums` appears exactly three times, except for one element that appears exactly once. Return that single element. Values may be negative.',
  '''def single_number_ii(nums):
    counts = {}
    for x in nums:
        counts[x] = counts.get(x, 0) + 1
    for x, c in counts.items():
        if c == 1:
            return x
''',
  [[[2, 2, 3, 2]], [[0, 1, 0, 1, 0, 1, 99]], [[5]], [[-2, -2, -2, 7]], [[-3, 4, 4, 4]], [[8, 8, 8, -9, 6, 6, 6]], [[1000000, 3, 3, 3]]])

P('bit-max-xor-pair', 'Maximum XOR of Two Numbers', 'Hard', BM, 'Prefix bits / XOR',
  'max_xor_pair', ['nums'],
  'Given a list `nums` of non-negative integers, return the maximum value of `nums[i] ^ nums[j]` over all index pairs `i < j`. If the list has fewer than two elements there are no pairs, so return `0`.',
  '''def max_xor_pair(nums):
    best = 0
    n = len(nums)
    for i in range(n):
        for j in range(i + 1, n):
            v = nums[i] ^ nums[j]
            if v > best:
                best = v
    return best
''',
  [[[3, 10, 5, 25, 2, 8]], [[0, 0]], [[]], [[7]], [[14, 70, 53, 83, 49, 91, 36, 80, 92, 51, 66, 70]], [[1, 2, 4, 8]], [[5, 5, 5]]])
