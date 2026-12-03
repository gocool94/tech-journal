import type { Lesson } from '../../sharedPractices';

export const phase12to13Lessons: Lesson[] = [
  // ================= PHASE 12: Greedy Algorithms (Days 91-95) =================
  {
    id: 'dsa-day-91',
    number: 91,
    title: 'Greedy - Activity Selection',
    stage: 'Phase 12: Greedy Algorithms',
    duration: '30 min',
    summary: 'Sort intervals by earliest finish time (`x[1]`) to maximize non-overlapping intervals and minimize removals.',
    keyPoints: [
      'Greedy choice property: picking the interval that ends earliest leaves maximum room for remaining intervals',
      'Sorting by `end` time (`key=lambda x: x[1]`)',
      'Counting overlaps when `start < prev_end`',
      'O(n log n) time and O(1) extra space',
    ],
    codeSnippet: {
      label: 'Day 91 · Non-overlapping Intervals',
      code: `def erase_overlap_intervals(intervals):
    intervals.sort(key=lambda x: x[1])
    removals, prev_end = 0, float('-inf')
    for start, end in intervals:
        if start >= prev_end:
            prev_end = end
        else:
            removals += 1
    return removals`,
    },
    practice: {
      title: 'Non-overlapping Intervals',
      prompt: 'Given `intervals` `[start, end]`, return the minimum number of intervals you need to remove to make the rest non-overlapping.',
      example: 'erase_overlap_intervals([[1,2],[2,3],[3,4],[1,3]]) -> 1',
      fn: { py: 'erase_overlap_intervals', js: 'eraseOverlapIntervals' },
      starter: {
        py: 'def erase_overlap_intervals(intervals):\n    # sort by end time greedily\n    pass\n',
        js: 'function eraseOverlapIntervals(intervals) {\n  // sort by end time greedily\n}\n',
      },
      solution: {
        py: 'def erase_overlap_intervals(intervals):\n    if not intervals: return 0\n    arr = sorted(intervals, key=lambda x: x[1])\n    rem, end = 0, float("-inf")\n    for s, e in arr:\n        if s >= end: end = e\n        else: rem += 1\n    return rem\n',
        js: 'function eraseOverlapIntervals(intervals) {\n  const arr = [...intervals].sort((a, b) => a[1] - b[1]);\n  let rem = 0, end = -Infinity;\n  for (const [s, e] of arr) { if (s >= end) end = e; else rem++; }\n  return rem;\n}\n',
      },
      tests: [
        { input: [[[1, 2], [2, 3], [3, 4], [1, 3]]], expected: 1 },
        { input: [[[1, 2], [1, 2], [1, 2]]], expected: 2 },
        { input: [[[1, 2], [2, 3]]], expected: 0 },
      ],
    },
    homework: {
      title: 'Non-overlapping Intervals',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/non-overlapping-intervals/',
    },
    miniQuiz: [
      {
        id: 'dsa-d91-q1',
        question: 'Why does sorting by START time fail for Activity Selection, while sorting by END time is optimal?',
        options: [
          'A long interval starting earliest (e.g. `[1, 100]`) blocks many short intervals (`[2, 3], [4, 5], ...`), whereas finishing earliest never harms future capacity',
          'Sorting by start time takes O(n^2)',
          'End times are always unique',
          'Start times can be negative',
        ],
        correctIndex: 0,
        explanation: 'Choosing the interval with the smallest finish time strictly maximizes remaining timeline capacity.',
      },
      {
        id: 'dsa-d91-q2',
        question: 'Are `[1, 2]` and `[2, 3]` considered overlapping in Non-overlapping Intervals?',
        options: ['Yes', 'No (`start >= prev_end` allows touching endpoints)', 'Only if sorted', 'Only for negative numbers'],
        correctIndex: 1,
        explanation: 'Intervals sharing only a boundary point (`2 == 2`) do not overlap.',
      },
    ],
  },
  {
    id: 'dsa-day-92',
    number: 92,
    title: 'Greedy - Interval Scheduling',
    stage: 'Phase 12: Greedy Algorithms',
    duration: '30 min',
    summary: 'Sort intervals by start time to merge overlapping intervals and use two-pointer sweep line for Meeting Rooms II.',
    keyPoints: [
      'Sorting by start time (`key=lambda x: x[0]`) for Merge Intervals',
      'Merging condition: `current[0] <= merged[-1][1]` -> `max(end)`',
      'Sweep line with separate sorted `starts` and `ends` arrays for min rooms',
      'O(n log n) time complexity',
    ],
    codeSnippet: {
      label: 'Day 92 · Merge Intervals',
      code: `def merge(intervals):
    intervals.sort(key=lambda x: x[0])
    merged = [intervals[0][:]]
    for s, e in intervals[1:]:
        if s <= merged[-1][1]:
            merged[-1][1] = max(merged[-1][1], e)
        else:
            merged.append([s, e])
    return merged`,
    },
    practice: {
      title: 'Merge Intervals',
      prompt: 'Given a collection of `intervals`, merge all overlapping intervals and return an array of non-overlapping intervals sorted by start.',
      example: 'merge([[1,3],[2,6],[8,10],[15,18]]) -> [[1,6],[8,10],[15,18]]',
      fn: { py: 'merge', js: 'merge' },
      starter: {
        py: 'def merge(intervals):\n    # sort by start and merge overlaps\n    pass\n',
        js: 'function merge(intervals) {\n  // sort by start and merge overlaps\n}\n',
      },
      solution: {
        py: 'def merge(intervals):\n    if not intervals: return []\n    arr = sorted([x[:] for x in intervals], key=lambda x: x[0])\n    res = [arr[0]]\n    for s, e in arr[1:]:\n        if s <= res[-1][1]: res[-1][1] = max(res[-1][1], e)\n        else: res.append([s, e])\n    return res\n',
        js: 'function merge(intervals) {\n  if (!intervals.length) return [];\n  const arr = intervals.map((x) => [...x]).sort((a, b) => a[0] - b[0]);\n  const res = [arr[0]];\n  for (let i = 1; i < arr.length; i++) {\n    const [s, e] = arr[i], last = res[res.length - 1];\n    if (s <= last[1]) last[1] = Math.max(last[1], e);\n    else res.push([s, e]);\n  }\n  return res;\n}\n',
      },
      tests: [
        { input: [[[1, 3], [2, 6], [8, 10], [15, 18]]], expected: [[1, 6], [8, 10], [15, 18]] },
        { input: [[[1, 4], [4, 5]]], expected: [[1, 5]] },
        { input: [[[1, 4], [2, 3]]], expected: [[1, 4]] },
      ],
    },
    homework: {
      title: 'Merge Intervals',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/merge-intervals/',
    },
    miniQuiz: [
      {
        id: 'dsa-d92-q1',
        question: 'When merging `[1, 4]` and `[2, 3]`, why do we update `last[1] = max(last[1], current[1])` instead of `last[1] = current[1]`?',
        options: [
          'Because `[2, 3]` is completely contained inside `[1, 4]`—simply overwriting would wrongly shrink the end from `4` to `3`',
          'Because `current[1]` can be negative',
          'To sort intervals in reverse',
          'Because lists are immutable',
        ],
        correctIndex: 0,
        explanation: 'Taking `max(last[1], current[1])` preserves the outer envelope when one interval swallows another.',
      },
      {
        id: 'dsa-d92-q2',
        question: 'Which sort order does Merge Intervals use vs Activity Selection?',
        options: [
          'Merge Intervals sorts by START time; Activity Selection sorts by END time',
          'Both sort by END time',
          'Both sort by length',
          'Merge Intervals does not need sorting',
        ],
        correctIndex: 0,
        explanation: 'Sorting by start ensures any overlapping pair sits consecutively, whereas Activity Selection minimizes end time.',
      },
    ],
  },
  {
    id: 'dsa-day-93',
    number: 93,
    title: 'Greedy - Huffman Coding',
    stage: 'Phase 12: Greedy Algorithms',
    duration: '30 min',
    summary: 'Repeatedly merge the two smallest weights using a min-heap (Huffman Coding & Minimum Cost to Connect Sticks).',
    keyPoints: [
      'Prefix-free optimal variable-length encoding via Huffman tree',
      'Always combining the two lowest-frequency / smallest items minimizes weighted depth',
      '`heapq.heapify` + loop popping two items and pushing `first + second`',
      'O(n log n) time and O(n) space',
    ],
    codeSnippet: {
      label: 'Day 93 · Minimum Cost to Connect Sticks',
      code: `import heapq

def connect_sticks(sticks):
    if len(sticks) <= 1:
        return 0
    h = sticks[:]
    heapq.heapify(h)
    cost = 0
    while len(h) > 1:
        pair = heapq.heappop(h) + heapq.heappop(h)
        cost += pair
        heapq.heappush(h, pair)
    return cost`,
    },
    practice: {
      title: 'Minimum Cost to Connect Sticks',
      prompt: 'Given positive integer lengths `sticks`, you can connect any two sticks of lengths `x` and `y` at cost `x + y`. Return the minimum total cost to connect all sticks into one.',
      example: 'connect_sticks([2, 4, 3]) -> 14',
      fn: { py: 'connect_sticks', js: 'connectSticks' },
      starter: {
        py: 'def connect_sticks(sticks):\n    # greedy Huffman min-heap merge\n    pass\n',
        js: 'function connectSticks(sticks) {\n  // greedy Huffman min-heap merge\n}\n',
      },
      solution: {
        py: 'import heapq\n\ndef connect_sticks(sticks):\n    if len(sticks) <= 1: return 0\n    h = sticks[:]; heapq.heapify(h)\n    cost = 0\n    while len(h) > 1:\n        s = heapq.heappop(h) + heapq.heappop(h)\n        cost += s; heapq.heappush(h, s)\n    return cost\n',
        js: 'function connectSticks(sticks) {\n  if (sticks.length <= 1) return 0;\n  const a = [...sticks].sort((x, y) => x - y);\n  let cost = 0;\n  while (a.length > 1) {\n    const s = a.shift() + a.shift();\n    cost += s;\n    let idx = a.findIndex((v) => v >= s);\n    if (idx === -1) a.push(s); else a.splice(idx, 0, s);\n  }\n  return cost;\n}\n',
      },
      tests: [
        { input: [[2, 4, 3]], expected: 14 },
        { input: [[1, 8, 3, 5]], expected: 30 },
        { input: [[5]], expected: 0 },
      ],
    },
    homework: {
      title: 'Minimum Cost to Connect Sticks',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/minimum-cost-to-connect-sticks/',
    },
    miniQuiz: [
      {
        id: 'dsa-d93-q1',
        question: 'Why does combining the TWO SMALLEST sticks at each step minimize total cost?',
        options: [
          'Earlier merges get added repeatedly in subsequent merges, so placing smallest items deepest minimizes total weighted sum',
          'Because largest sticks cannot be added together',
          'It runs in O(n) time without a heap',
          'Because `len(sticks)` shrinks by 2 each step',
        ],
        correctIndex: 0,
        explanation: 'Every merge cost re-enters the pool; keeping the lightest weights at the bottom of the merge tree minimizes cumulative additions.',
      },
      {
        id: 'dsa-d93-q2',
        question: 'What property do Huffman codes guarantee so encoded bitstreams decode unambiguously without delimiters?',
        options: ['Prefix-free property (no codeword is a prefix of another)', 'Fixed 8-bit length', 'Palindromic codes', 'Even parity'],
        correctIndex: 0,
        explanation: 'All symbols sit strictly at leaves of the Huffman binary tree, so no code is ever a prefix of another.',
      },
    ],
  },
  {
    id: 'dsa-day-94',
    number: 94,
    title: 'Greedy - Fractional Knapsack',
    stage: 'Phase 12: Greedy Algorithms',
    duration: '30 min',
    summary: 'Maximize value per unit weight by sorting items descending by value/weight ratio (Maximum Units on a Truck).',
    keyPoints: [
      'Fractional knapsack allows splitting items -> Greedy by `value / weight` is optimal',
      '0/1 knapsack forbids splitting -> requires DP, greedy fails',
      'Sorting `box_types` descending by `units_per_box`',
      'O(n log n) time and O(1) space',
    ],
    codeSnippet: {
      label: 'Day 94 · Maximum Units on a Truck',
      code: `def maximum_units(box_types, truck_size):
    box_types.sort(key=lambda x: x[1], reverse=True)
    total = 0
    for boxes, units in box_types:
        if truck_size <= 0:
            break
        take = min(boxes, truck_size)
        total += take * units
        truck_size -= take
    return total`,
    },
    practice: {
      title: 'Maximum Units on a Truck',
      prompt: 'Given `box_types` (`[numberOfBoxes, unitsPerBox]`) and `truck_size`, return the maximum total units that can be loaded onto the truck.',
      example: 'maximum_units([[1,3],[2,2],[3,1]], 4) -> 8',
      fn: { py: 'maximum_units', js: 'maximumUnits' },
      starter: {
        py: 'def maximum_units(box_types, truck_size):\n    # sort by units_per_box descending\n    pass\n',
        js: 'function maximumUnits(boxTypes, truckSize) {\n  // sort by unitsPerBox descending\n}\n',
      },
      solution: {
        py: 'def maximum_units(box_types, truck_size):\n    total = 0\n    for b, u in sorted(box_types, key=lambda x: x[1], reverse=True):\n        take = min(b, truck_size)\n        total += take * u\n        truck_size -= take\n        if truck_size == 0: break\n    return total\n',
        js: 'function maximumUnits(boxTypes, truckSize) {\n  let total = 0, rem = truckSize;\n  for (const [b, u] of [...boxTypes].sort((a, b) => b[1] - a[1])) {\n    const take = Math.min(b, rem);\n    total += take * u; rem -= take;\n    if (rem === 0) break;\n  }\n  return total;\n}\n',
      },
      tests: [
        { input: [[[1, 3], [2, 2], [3, 1]], 4], expected: 8 },
        { input: [[[5, 10], [2, 5], [4, 7], [3, 9]], 10], expected: 91 },
        { input: [[[1, 5]], 0], expected: 0 },
      ],
    },
    homework: {
      title: 'Maximum Units on a Truck',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/maximum-units-on-a-truck/',
    },
    miniQuiz: [
      {
        id: 'dsa-d94-q1',
        question: 'Why does Greedy work on Maximum Units on a Truck even though each box is whole?',
        options: [
          'Every individual box occupies the exact same 1 slot of `truck_size`, so unit value equals value-to-weight ratio',
          'Because `truck_size` is always even',
          'Because box counts are sorted',
          'It actually fails and needs DP',
        ],
        correctIndex: 0,
        explanation: 'All boxes have unit weight `1`, so taking partial boxes of a box-type behaves identically to Fractional Knapsack.',
      },
      {
        id: 'dsa-d94-q2',
        question: 'Which problem CANNOT be solved optimally by sorting by `value / weight`?',
        options: ['Fractional Knapsack', 'Maximum Units on a Truck', '0/1 Knapsack with varying weights', 'Minimum Cost to Connect Sticks'],
        correctIndex: 2,
        explanation: 'When indivisible items have different weights, leaving small unused capacity gaps can make a lower-ratio combination better overall.',
      },
    ],
  },
  {
    id: 'dsa-day-95',
    number: 95,
    title: 'Greedy - Advanced Problems',
    stage: 'Phase 12: Greedy Algorithms',
    duration: '30 min',
    summary: 'Solve Jump Game II in O(n) time and O(1) space using greedy BFS-level boundary tracking (`current_end`, `farthest`).',
    keyPoints: [
      'Viewing each jump as expanding a BFS reachability layer `[prev_end + 1 .. current_end]`',
      'Updating `farthest = max(farthest, i + nums[i])` across the current layer',
      'Incrementing `jumps` and advancing `current_end = farthest` at layer end',
      'Looping to `len(nums) - 1` so we never trigger a surplus jump on the final index',
    ],
    codeSnippet: {
      label: 'Day 95 · Jump Game II',
      code: `def jump(nums):
    jumps = current_end = farthest = 0
    for i in range(len(nums) - 1):
        farthest = max(farthest, i + nums[i])
        if i == current_end:
            jumps += 1
            current_end = farthest
    return jumps`,
    },
    practice: {
      title: 'Jump Game II',
      prompt: 'Given non-negative integers `nums` where `nums[i]` is max jump length from index `i`, return the minimum number of jumps to reach `len(nums) - 1`.',
      example: 'jump([2, 3, 1, 1, 4]) -> 2',
      fn: { py: 'jump', js: 'jump' },
      starter: {
        py: 'def jump(nums):\n    # O(n) greedy BFS layers\n    pass\n',
        js: 'function jump(nums) {\n  // O(n) greedy BFS layers\n}\n',
      },
      solution: {
        py: 'def jump(nums):\n    jumps = cur_end = far = 0\n    for i in range(len(nums) - 1):\n        far = max(far, i + nums[i])\n        if i == cur_end:\n            jumps += 1; cur_end = far\n    return jumps\n',
        js: 'function jump(nums) {\n  let jumps = 0, curEnd = 0, far = 0;\n  for (let i = 0; i < nums.length - 1; i++) {\n    far = Math.max(far, i + nums[i]);\n    if (i === curEnd) { jumps++; curEnd = far; }\n  }\n  return jumps;\n}\n',
      },
      tests: [
        { input: [[2, 3, 1, 1, 4]], expected: 2 },
        { input: [[2, 3, 0, 1, 4]], expected: 2 },
        { input: [[0]], expected: 0 },
      ],
    },
    homework: {
      title: 'Jump Game II',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/jump-game-ii/',
    },
    phaseQuiz: {
      slug: 'dsa-phase-10-13',
      label: 'Phase 10–13 Checkpoint Quiz',
    },
    miniQuiz: [
      {
        id: 'dsa-d95-q1',
        question: 'In `jump(nums)`, why does the loop stop at `len(nums) - 1` (excluding the last index)?',
        options: [
          'Once you arrive at `len(nums) - 1`, you have already reached the goal—counting a jump on the last index would add 1 extra jump when `current_end == len(nums) - 1`',
          'Because `nums[-1]` is always 0',
          'To avoid IndexError',
          'Because Python `range` excludes 0',
        ],
        correctIndex: 0,
        explanation: 'The destination index does not launch another jump, so stopping at `len(nums) - 2` avoids overcounting.',
      },
      {
        id: 'dsa-d95-q2',
        question: 'What is the time and space complexity of the greedy `jump` algorithm compared to DP?',
        options: ['O(n) time, O(1) space vs O(n^2) DP', 'O(n^2) time, O(n) space', 'O(n log n) time, O(n) space', 'O(1) time, O(1) space'],
        correctIndex: 0,
        explanation: 'Scanning once tracking two integer boundaries runs in linear O(n) time and constant O(1) space.',
      },
    ],
  },

  // ================= PHASE 13: Advanced Topics (Days 96-105) =================
  {
    id: 'dsa-day-96',
    number: 96,
    title: 'Bit Manipulation Basics',
    stage: 'Phase 13: Advanced Topics',
    duration: '30 min',
    summary: 'Harness XOR properties (`a ^ a == 0`, `a ^ 0 == a`) to find unique elements in O(n) time and O(1) space.',
    keyPoints: [
      'Bitwise operators: `&`, `|`, `^`, `~`, `<<`, `>>`',
      'XOR is commutative and associative: pairs cancel to `0`',
      'Single Number I in O(n) time, O(1) space',
      'Single Number III: splitting on rightmost set bit `xor & -xor`',
    ],
    codeSnippet: {
      label: 'Day 96 · Single Number (XOR)',
      code: `def single_number(nums):
    result = 0
    for num in nums:
        result ^= num
    return result`,
    },
    practice: {
      title: 'Single Number',
      prompt: 'Given non-empty integer array `nums` where every element appears twice except for one, find that single element in O(n) time and O(1) space.',
      example: 'single_number([4, 1, 2, 1, 2]) -> 4',
      fn: { py: 'single_number', js: 'singleNumber' },
      starter: {
        py: 'def single_number(nums):\n    # XOR all elements\n    pass\n',
        js: 'function singleNumber(nums) {\n  // XOR all elements\n}\n',
      },
      solution: {
        py: 'def single_number(nums):\n    ans = 0\n    for x in nums: ans ^= x\n    return ans\n',
        js: 'function singleNumber(nums) {\n  let ans = 0;\n  for (const x of nums) ans ^= x;\n  return ans;\n}\n',
      },
      tests: [
        { input: [[4, 1, 2, 1, 2]], expected: 4 },
        { input: [[2, 2, 1]], expected: 1 },
        { input: [[1]], expected: 1 },
      ],
    },
    homework: {
      title: 'Single Number',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/single-number/',
    },
    miniQuiz: [
      {
        id: 'dsa-d96-q1',
        question: 'Which pair of XOR identities makes `single_number` cancel duplicates regardless of order?',
        options: [
          '`x ^ x == 0` and `x ^ 0 == x` (plus commutativity/associativity)',
          '`x & x == 0` and `x | 0 == 0`',
          '`x ^ 1 == x`',
          '`~x == x`',
        ],
        correctIndex: 0,
        explanation: 'Every duplicate pair XORs to `0`, and `0 ^ single == single`.',
      },
      {
        id: 'dsa-d96-q2',
        question: 'In Single Number III (two unique numbers `a` and `b`), why does partitioning on `xor & -xor` separate `a` and `b`?',
        options: [
          'Since `a != b`, `a ^ b` has at least one `1`-bit where `a` and `b` differ (`0` vs `1`), putting them in separate XOR buckets',
          'Because `a` is always even',
          'Because `b` is always negative',
          'It sorts `nums` first',
        ],
        correctIndex: 0,
        explanation: 'Any set bit in `a ^ b` indicates a bit position where `a` and `b` have opposite bits.',
      },
    ],
  },
  {
    id: 'dsa-day-97',
    number: 97,
    title: 'Bit Manipulation Tricks',
    stage: 'Phase 13: Advanced Topics',
    duration: '30 min',
    summary: 'Master Brian Kernighan’s `n & (n - 1)` bit-clearing trick, power-of-two checks, and O(n) DP for Counting Bits.',
    keyPoints: [
      '`n & (n - 1)` clears the rightmost `1`-bit in O(1)',
      'Power-of-two check: `n > 0 and (n & (n - 1)) == 0`',
      'Counting Bits DP: `dp[i] = dp[i >> 1] + (i & 1)`',
      'Alternative DP: `dp[i] = dp[i & (i - 1)] + 1`',
    ],
    codeSnippet: {
      label: 'Day 97 · Counting Bits',
      code: `def count_bits(n):
    result = [0] * (n + 1)
    for i in range(1, n + 1):
        result[i] = result[i >> 1] + (i & 1)
    return result`,
    },
    practice: {
      title: 'Counting Bits',
      prompt: 'Given non-negative integer `n`, return an array `ans` of length `n + 1` where `ans[i]` is the number of `1`s in the binary representation of `i`.',
      example: 'count_bits(5) -> [0, 1, 1, 2, 1, 2]',
      fn: { py: 'count_bits', js: 'countBits' },
      starter: {
        py: 'def count_bits(n):\n    # O(n) bit DP\n    pass\n',
        js: 'function countBits(n) {\n  // O(n) bit DP\n}\n',
      },
      solution: {
        py: 'def count_bits(n):\n    res = [0] * (n + 1)\n    for i in range(1, n + 1):\n        res[i] = res[i >> 1] + (i & 1)\n    return res\n',
        js: 'function countBits(n) {\n  const res = new Array(n + 1).fill(0);\n  for (let i = 1; i <= n; i++) res[i] = res[i >> 1] + (i & 1);\n  return res;\n}\n',
      },
      tests: [
        { input: [2], expected: [0, 1, 1] },
        { input: [5], expected: [0, 1, 1, 2, 1, 2] },
        { input: [0], expected: [0] },
      ],
    },
    homework: {
      title: 'Counting Bits',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/counting-bits/',
    },
    miniQuiz: [
      {
        id: 'dsa-d97-q1',
        question: 'What does the expression `n > 0 and (n & (n - 1)) == 0` test?',
        options: [
          'Whether `n` is an exact power of 2 (has exactly one `1`-bit)',
          'Whether `n` is prime',
          'Whether `n` is even',
          'Whether `n` is divisible by 3',
        ],
        correctIndex: 0,
        explanation: 'Clearing the single rightmost `1`-bit leaves `0` iff `n` had only one `1`-bit.',
      },
      {
        id: 'dsa-d97-q2',
        question: 'In `res[i] = res[i >> 1] + (i & 1)`, what does `(i & 1)` compute?',
        options: ['The highest bit', 'The least significant (rightmost) bit (`0` if even, `1` if odd)', 'Total bit length', 'Twos complement'],
        correctIndex: 1,
        explanation: 'Shifting right (`i >> 1`) drops the last bit, and `i & 1` adds `1` back if `i` was odd.',
      },
    ],
  },
  {
    id: 'dsa-day-98',
    number: 98,
    title: 'Sweep Line Algorithm',
    stage: 'Phase 13: Advanced Topics',
    duration: '30 min',
    summary: 'Process geometric start/end events sorted by x-coordinate using a lazy max-heap for The Skyline Problem.',
    keyPoints: [
      'Splitting each building `[L, R, H]` into start `(L, -H, R)` and end `(R, 0, 0)` events',
      'Negative height ensures taller buildings process first at shared left coordinates',
      'Lazy-evicting ended buildings (`while heap[0][1] <= x: heappop(heap)`)',
      'Recording a key point whenever current max height changes',
    ],
    codeSnippet: {
      label: 'Day 98 · The Skyline Problem',
      code: `events = []
for l, r, h in buildings:
    events.append((l, -h, r))
    events.append((r, 0, 0))
events.sort()
res, heap = [[0, 0]], [(0, float('inf'))]
for x, nh, r in events:
    while heap[0][1] <= x:
        heapq.heappop(heap)
    if nh != 0:
        heapq.heappush(heap, (nh, r))
    if -heap[0][0] != res[-1][1]:
        res.append([x, -heap[0][0]])`,
    },
    practice: {
      title: 'The Skyline Problem',
      prompt: 'Given `buildings` (`[left, right, height]`), return the skyline key points `[[x, y], ...]` using Sweep Line + max-heap.',
      example: 'get_skyline([[2,9,10],[3,7,15],[5,12,12],[15,20,10],[19,24,8]]) -> [[2,10],[3,15],[7,12],[12,0],[15,10],[20,8],[24,0]]',
      fn: { py: 'get_skyline', js: 'getSkyline' },
      starter: {
        py: 'def get_skyline(buildings):\n    # sweep line events + lazy max-heap\n    pass\n',
        js: 'function getSkyline(buildings) {\n  // sweep line events\n}\n',
      },
      solution: {
        py: 'import heapq\n\ndef get_skyline(buildings):\n    ev = []\n    for l, r, h in buildings:\n        ev.append((l, -h, r)); ev.append((r, 0, 0))\n    ev.sort()\n    res, hp = [[0, 0]], [(0, float("inf"))]\n    for x, nh, r in ev:\n        while hp[0][1] <= x: heapq.heappop(hp)\n        if nh != 0: heapq.heappush(hp, (nh, r))\n        cur = -hp[0][0]\n        if cur != res[-1][1]: res.append([x, cur])\n    return res[1:]\n',
        js: 'function getSkyline(buildings) {\n  const xs = Array.from(new Set(buildings.flatMap(([l, r]) => [l, r]))).sort((a, b) => a - b);\n  const res = [];\n  let prev = 0;\n  for (const x of xs) {\n    let h = 0;\n    for (const [l, r, bh] of buildings) if (l <= x && x < r && bh > h) h = bh;\n    if (h !== prev) { res.push([x, h]); prev = h; }\n  }\n  return res;\n}\n',
      },
      tests: [
        { input: [[[2, 9, 10], [3, 7, 15], [5, 12, 12], [15, 20, 10], [19, 24, 8]]], expected: [[2, 10], [3, 15], [7, 12], [12, 0], [15, 10], [20, 8], [24, 0]] },
        { input: [[[0, 2, 3], [2, 5, 3]]], expected: [[0, 3], [5, 0]] },
        { input: [[[1, 3, 5]]], expected: [[1, 5], [3, 0]] },
      ],
    },
    homework: {
      title: 'The Skyline Problem',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/the-skyline-problem/',
    },
    miniQuiz: [
      {
        id: 'dsa-d98-q1',
        question: 'Why are start events encoded with NEGATIVE height `(left, -height, right)` before sorting?',
        options: [
          'So at identical `x`, start events (`-h < 0`) precede end events (`0`) AND taller starts come first, preventing spurious vertical drops',
          'Because heaps cannot store positive numbers',
          'To skip narrow buildings',
          'To sort `right` descending',
        ],
        correctIndex: 0,
        explanation: 'Sorting `-height` ascending processes the tallest active start first at shared `x`, avoiding false intermediate key points.',
      },
      {
        id: 'dsa-d98-q2',
        question: 'Why does the skyline heap keep a sentinel `(0, inf)` ground entry?',
        options: [
          'So after all active buildings end, `-heap[0][0]` naturally drops back to ground height `0` without empty-heap checks',
          'Because coordinates start at infinity',
          'To double memory usage',
          'To prevent negative heights',
        ],
        correctIndex: 0,
        explanation: 'The permanent `0`-height ground sentinel lets the loop emit `[x, 0]` cleanly when the last building ends.',
      },
    ],
  },
  {
    id: 'dsa-day-99',
    number: 99,
    title: "Mo's Algorithm",
    stage: 'Phase 13: Advanced Topics',
    duration: '30 min',
    summary: 'Answer offline static range queries efficiently by sorting `(l, r)` queries into `sqrt(n)` blocks.',
    keyPoints: [
      'Offline query reordering by `(left // block_size, right)` with `block_size ≈ sqrt(n)`',
      'Amortized pointer movement across all `Q` queries is `O((N + Q) * sqrt(N))`',
      'Incremental `add(idx)` and `remove(idx)` window adjustments',
      'Ideal when updates do not occur between queries',
    ],
    codeSnippet: {
      label: 'Day 99 · Mo’s Algorithm (Offline Distinct Range Count)',
      code: `block = int(len(arr) ** 0.5) + 1
queries_sorted = sorted(enumerate(queries), key=lambda q: (q[1][0] // block, q[1][1]))
# Slide [curr_l, curr_r] incrementally using add() / remove()`,
    },
    practice: {
      title: 'Offline Range Distinct Count (Mo’s Algorithm)',
      prompt: 'Given integer array `arr` and 0-based inclusive `[left, right]` `queries`, answer each query with the count of distinct elements in `arr[left..right]` using Mo’s block-sorted window.',
      example: 'range_distinct([1, 1, 2, 1, 3, 4], [[0, 3], [1, 4], [2, 5]]) -> [2, 3, 4]',
      fn: { py: 'range_distinct', js: 'rangeDistinct' },
      starter: {
        py: 'def range_distinct(arr, queries):\n    # Mo algorithm offline distinct count\n    pass\n',
        js: 'function rangeDistinct(arr, queries) {\n  // Mo algorithm offline distinct count\n}\n',
      },
      solution: {
        py: 'import math\n\ndef range_distinct(arr, queries):\n    if not queries: return []\n    bs = max(1, int(math.sqrt(max(1, len(arr)))))\n    order = sorted(enumerate(queries), key=lambda x: (x[1][0] // bs, x[1][1]))\n    freq, distinct, ans = {}, 0, [0] * len(queries)\n    cl, cr = 0, -1\n    def add(v):\n        nonlocal distinct\n        c = freq.get(v, 0)\n        if c == 0: distinct += 1\n        freq[v] = c + 1\n    def rem(v):\n        nonlocal distinct\n        freq[v] -= 1\n        if freq[v] == 0: distinct -= 1\n    for idx, (l, r) in order:\n        while cr < r: cr += 1; add(arr[cr])\n        while cr > r: rem(arr[cr]); cr -= 1\n        while cl < l: rem(arr[cl]); cl += 1\n        while cl > l: cl -= 1; add(arr[cl])\n        ans[idx] = distinct\n    return ans\n',
        js: 'function rangeDistinct(arr, queries) {\n  if (!queries.length) return [];\n  const bs = Math.max(1, Math.floor(Math.sqrt(Math.max(1, arr.length))));\n  const order = queries.map((q, i) => [i, q[0], q[1]]).sort((a, b) => Math.floor(a[1] / bs) - Math.floor(b[1] / bs) || a[2] - b[2]);\n  const freq = new Map(), ans = new Array(queries.length).fill(0);\n  let distinct = 0, cl = 0, cr = -1;\n  const add = (v) => { const c = freq.get(v) || 0; if (c === 0) distinct++; freq.set(v, c + 1); };\n  const rem = (v) => { const c = freq.get(v) - 1; freq.set(v, c); if (c === 0) distinct--; };\n  for (const [idx, l, r] of order) {\n    while (cr < r) add(arr[++cr]);\n    while (cr > r) rem(arr[cr--]);\n    while (cl < l) rem(arr[cl++]);\n    while (cl > l) add(arr[--cl]);\n    ans[idx] = distinct;\n  }\n  return ans;\n}\n',
      },
      tests: [
        { input: [[1, 1, 2, 1, 3, 4], [[0, 3], [1, 4], [2, 5]]], expected: [2, 3, 4] },
        { input: [[5, 5, 5], [[0, 2], [1, 1]]], expected: [1, 1] },
        { input: [[1, 2, 3], [[0, 0], [0, 2]]], expected: [1, 3] },
      ],
    },
    homework: {
      title: 'Range Mode / Mo’s Algorithm',
      platform: 'GeeksforGeeks',
      url: 'https://practice.geeksforgeeks.org/problems/mos-algorithm/0',
    },
    miniQuiz: [
      {
        id: 'dsa-d99-q1',
        question: 'Why does Mo’s Algorithm require queries to be OFFLINE (all known in advance)?',
        options: [
          'Because it reorders queries by `(left // sqrt(n), right)` to bound total pointer movement to `O((N + Q) * sqrt(N))`',
          'Because it sorts the input array `arr`',
          'Because it uses recursion',
          'Because `left` must always be 0',
        ],
        correctIndex: 0,
        explanation: 'Reordering queries by left-block then right-endpoint minimizes window shifts across batches.',
      },
      {
        id: 'dsa-d99-q2',
        question: 'Why must you still save results back into `ans[original_query_idx]`?',
        options: [
          'Sorting queries changes execution order, so answers must be mapped back to each caller’s original query index',
          'To sort the answers ascending',
          'To remove duplicates',
          'Because Python dicts are unordered',
        ],
        correctIndex: 0,
        explanation: 'Tracking each query’s original index ensures the returned output aligns with the input query list.',
      },
    ],
  },
  {
    id: 'dsa-day-100',
    number: 100,
    title: 'Sqrt Decomposition',
    stage: 'Phase 13: Advanced Topics',
    duration: '30 min',
    summary: 'Partition an array into `sqrt(n)` precomputed blocks for O(1) point updates and O(sqrt(n)) range queries.',
    keyPoints: [
      'Block size `B = int(sqrt(n)) + 1` with `blocks[i // B] += arr[i]`',
      'Point update adjusts `blocks[idx // B]` in O(1)',
      'Range query sums left partial block + middle full `blocks[b]` + right partial block in O(sqrt(n))',
      'Simpler alternative to Segment Tree when `n <= 10^5`',
    ],
    codeSnippet: {
      label: 'Day 100 · Sqrt Decomposition',
      code: `class SqrtDecomposition:
    def __init__(self, arr):
        self.arr = arr[:]
        self.b = int(len(arr) ** 0.5) + 1
        self.blocks = [0] * (len(arr) // self.b + 1)
        for i, v in enumerate(arr):
            self.blocks[i // self.b] += v

    def update(self, idx, val):
        self.blocks[idx // self.b] += val - self.arr[idx]
        self.arr[idx] = val`,
    },
    practice: {
      title: 'Sqrt Decomposition Range Sum',
      prompt: 'Implement Sqrt Decomposition on `arr` supporting `["update", idx, val]` and `["query", left, right]` operations and return all `"query"` results.',
      example: 'sqrt_ops([1, 3, 5, 2, 7], [["query",1,4],["update",2,10],["query",1,4]]) -> [17, 22]',
      fn: { py: 'sqrt_ops', js: 'sqrtOps' },
      starter: {
        py: 'def sqrt_ops(arr, ops):\n    # sqrt decomposition update & query\n    pass\n',
        js: 'function sqrtOps(arr, ops) {\n  // sqrt decomposition update & query\n}\n',
      },
      solution: {
        py: 'import math\n\ndef sqrt_ops(arr, ops):\n    a = arr[:]\n    n = len(a)\n    bs = max(1, int(math.sqrt(max(1, n))))\n    blocks = [0] * ((n + bs - 1) // bs)\n    for i, v in enumerate(a): blocks[i // bs] += v\n    out = []\n    for op in ops:\n        if op[0] == "update":\n            idx, val = op[1], op[2]\n            blocks[idx // bs] += val - a[idx]; a[idx] = val\n        else:\n            l, r = op[1], op[2]\n            sb, eb = l // bs, r // bs\n            tot = 0\n            if sb == eb:\n                for i in range(l, r + 1): tot += a[i]\n            else:\n                for i in range(l, (sb + 1) * bs): tot += a[i]\n                for b in range(sb + 1, eb): tot += blocks[b]\n                for i in range(eb * bs, r + 1): tot += a[i]\n            out.append(tot)\n    return out\n',
        js: 'function sqrtOps(arr, ops) {\n  const a = [...arr], n = a.length, bs = Math.max(1, Math.floor(Math.sqrt(Math.max(1, n))));\n  const blocks = new Array(Math.ceil(n / bs)).fill(0);\n  for (let i = 0; i < n; i++) blocks[Math.floor(i / bs)] += a[i];\n  const out = [];\n  for (const op of ops) {\n    if (op[0] === "update") {\n      const [, idx, val] = op;\n      blocks[Math.floor(idx / bs)] += val - a[idx]; a[idx] = val;\n    } else {\n      const [, l, r] = op, sb = Math.floor(l / bs), eb = Math.floor(r / bs);\n      let tot = 0;\n      if (sb === eb) { for (let i = l; i <= r; i++) tot += a[i]; }\n      else {\n        for (let i = l; i < (sb + 1) * bs; i++) tot += a[i];\n        for (let b = sb + 1; b < eb; b++) tot += blocks[b];\n        for (let i = eb * bs; i <= r; i++) tot += a[i];\n      }\n      out.push(tot);\n    }\n  }\n  return out;\n}\n',
      },
      tests: [
        { input: [[1, 3, 5, 2, 7, 6, 3, 1, 4, 8], [['query', 1, 4], ['update', 2, 10], ['query', 1, 4]]], expected: [17, 22] },
        { input: [[2, 4, 6], [['query', 0, 2], ['update', 0, 5], ['query', 0, 1]]], expected: [12, 9] },
        { input: [[10], [['query', 0, 0]]], expected: [10] },
      ],
    },
    homework: {
      title: 'Range Sum Query - Mutable',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/range-sum-query-mutable/',
    },
    miniQuiz: [
      {
        id: 'dsa-d100-q1',
        question: 'What are the time complexities of `update` and `query` in Sqrt Decomposition?',
        options: ['O(1) update, O(sqrt(n)) query', 'O(n) update, O(1) query', 'O(log n) update, O(n) query', 'O(n^2) both'],
        correctIndex: 0,
        explanation: 'Updating one element adjusts a single block in O(1); querying touches at most `2*sqrt(n)` partial elements + `sqrt(n)` full blocks.',
      },
      {
        id: 'dsa-d100-q2',
        question: 'When handling `start_block == end_block` in `query(l, r)`, why must we iterate directly from `l` to `r`?',
        options: [
          'Running the separate left-partial + right-partial loops would double-count elements inside the same block',
          'Because `blocks[sb]` is zero',
          'To skip negative numbers',
          'Because `r < l`',
        ],
        correctIndex: 0,
        explanation: 'When both endpoints share one block, a single direct loop `[l..r]` avoids scanning overlapping indices twice.',
      },
    ],
  },
  {
    id: 'dsa-day-101',
    number: 101,
    title: 'Persistent Data Structures',
    stage: 'Phase 13: Advanced Topics',
    duration: '30 min',
    summary: 'Implement versioned Persistent Segment Trees using path copying so each update takes O(log n) new nodes while keeping all historical versions queryable.',
    keyPoints: [
      'Path copying: only the `O(log n)` nodes along the root-to-leaf update path are cloned',
      'Unchanged subtrees are shared structurally across versions',
      '`roots[version]` lets you query any historical snapshot in O(log n)',
      'Core building block for K-th smallest in a subarray (`MKTHNUM`)',
    ],
    codeSnippet: {
      label: 'Day 101 · Persistent Segment Tree (Path Copying)',
      code: `def _update(self, node, left, right, idx, val):
    if left == right:
        return Node(val)
    new_node = Node()
    mid = (left + right) // 2
    if idx <= mid:
        new_node.left = self._update(node.left, left, mid, idx, val)
        new_node.right = node.right
    else:
        new_node.left = node.left
        new_node.right = self._update(node.right, mid + 1, right, idx, val)
    new_node.val = new_node.left.val + new_node.right.val
    return new_node`,
    },
    practice: {
      title: 'Versioned Persistent Segment Tree',
      prompt: 'Given `arr` (version 0) and operations `["update", version, idx, val]` (creates next version `1, 2, ...`) and `["query", version, l, r]`, return results of all `"query"` operations.',
      example: 'pst_ops([1, 2, 3], [["update",0,1,10],["query",0,0,2],["query",1,0,2]]) -> [6, 14]',
      fn: { py: 'pst_ops', js: 'pstOps' },
      starter: {
        py: 'def pst_ops(arr, ops):\n    # persistent segment tree with version roots\n    pass\n',
        js: 'function pstOps(arr, ops) {\n  // persistent segment tree with version roots\n}\n',
      },
      solution: {
        py: 'def pst_ops(arr, ops):\n    class N:\n        def __init__(self, v=0, l=None, r=None): self.v, self.l, self.r = v, l, r\n    n = len(arr)\n    def build(l, r):\n        if l == r: return N(arr[l])\n        m = (l + r) // 2\n        lc, rc = build(l, m), build(m + 1, r)\n        return N(lc.v + rc.v, lc, rc)\n    def upd(node, l, r, idx, val):\n        if l == r: return N(val)\n        m = (l + r) // 2\n        if idx <= m:\n            lc, rc = upd(node.l, l, m, idx, val), node.r\n        else:\n            lc, rc = node.l, upd(node.r, m + 1, r, idx, val)\n        return N(lc.v + rc.v, lc, rc)\n    def qry(node, l, r, ql, qr):\n        if ql > r or qr < l: return 0\n        if ql <= l and r <= qr: return node.v\n        m = (l + r) // 2\n        return qry(node.l, l, m, ql, qr) + qry(node.r, m + 1, r, ql, qr)\n    roots = [build(0, n - 1)]\n    out = []\n    for op in ops:\n        if op[0] == "update": roots.append(upd(roots[op[1]], 0, n - 1, op[2], op[3]))\n        else: out.append(qry(roots[op[1]], 0, n - 1, op[2], op[3]))\n    return out\n',
        js: 'function pstOps(arr, ops) {\n  const n = arr.length;\n  function build(l, r) {\n    if (l === r) return { v: arr[l], l: null, r: null };\n    const m = (l + r) >> 1, lc = build(l, m), rc = build(m + 1, r);\n    return { v: lc.v + rc.v, l: lc, r: rc };\n  }\n  function upd(node, l, r, idx, val) {\n    if (l === r) return { v: val, l: null, r: null };\n    const m = (l + r) >> 1;\n    const lc = idx <= m ? upd(node.l, l, m, idx, val) : node.l;\n    const rc = idx <= m ? node.r : upd(node.r, m + 1, r, idx, val);\n    return { v: lc.v + rc.v, l: lc, r: rc };\n  }\n  function qry(node, l, r, ql, qr) {\n    if (ql > r || qr < l) return 0;\n    if (ql <= l && r <= qr) return node.v;\n    const m = (l + r) >> 1;\n    return qry(node.l, l, m, ql, qr) + qry(node.r, m + 1, r, ql, qr);\n  }\n  const roots = [build(0, n - 1)], out = [];\n  for (const op of ops) {\n    if (op[0] === "update") roots.push(upd(roots[op[1]], 0, n - 1, op[2], op[3]));\n    else out.push(qry(roots[op[1]], 0, n - 1, op[2], op[3]));\n  }\n  return out;\n}\n',
      },
      tests: [
        { input: [[1, 2, 3], [['update', 0, 1, 10], ['query', 0, 0, 2], ['query', 1, 0, 2]]], expected: [6, 14] },
        { input: [[5, 5, 5, 5], [['update', 0, 2, 1], ['update', 1, 0, 9], ['query', 0, 0, 3], ['query', 1, 0, 3], ['query', 2, 0, 3]]], expected: [20, 16, 20] },
        { input: [[4], [['query', 0, 0, 0]]], expected: [4] },
      ],
    },
    homework: {
      title: 'K-th Number in Subarray (Persistent Segment Tree)',
      platform: 'SPOJ',
      url: 'https://www.spoj.com/problems/MKTHNUM/',
    },
    miniQuiz: [
      {
        id: 'dsa-d101-q1',
        question: 'How many new nodes are allocated per point update in a Persistent Segment Tree over an array of length `n`?',
        options: ['O(n)', 'O(log n)', 'O(1)', 'O(n log n)'],
        correctIndex: 1,
        explanation: 'Path copying only clones one node at each level of the tree (height `O(log n)`), sharing all other subtrees.',
      },
      {
        id: 'dsa-d101-q2',
        question: 'Why are nodes in a Persistent Segment Tree treated as immutable once created?',
        options: [
          'Mutating an older node would corrupt every earlier version sharing that subtree pointer',
          'Because Python forbids object mutation',
          'To compress memory into O(1)',
          'Because segment trees only store booleans',
        ],
        correctIndex: 0,
        explanation: 'Structural sharing requires existing nodes never be modified in-place so historical roots remain intact.',
      },
    ],
  },
  {
    id: 'dsa-day-102',
    number: 102,
    title: 'Suffix Array & LCP',
    stage: 'Phase 13: Advanced Topics',
    duration: '30 min',
    summary: 'Construct Suffix Arrays via prefix-doubling and compute Longest Common Prefix (LCP) arrays in O(n) via Kasai’s algorithm.',
    keyPoints: [
      'Suffix array stores starting indices of all suffixes in lexicographical order',
      'Appending sentinel `"$"` ensures every suffix is uniquely ordered',
      'Prefix doubling sorts by `(rank[i], rank[(i + k) % n])` in O(n log^2 n) or O(n log n)',
      'Kasai’s O(n) LCP construction leverages `k >= prev_lcp - 1`',
    ],
    codeSnippet: {
      label: 'Day 102 · Suffix Array + LCP (Kasai)',
      code: `def build_lcp(s, sa):
    s = s + '$'
    n = len(s)
    rank = [0] * n
    for i, pos in enumerate(sa): rank[pos] = i
    lcp, k = [0] * (n - 1), 0
    for i in range(n - 1):
        if rank[i] == n - 1: k = 0; continue
        j = sa[rank[i] + 1]
        while i + k < n and j + k < n and s[i + k] == s[j + k]: k += 1
        lcp[rank[i]] = k
        if k: k -= 1
    return lcp`,
    },
    practice: {
      title: 'Longest Common Prefix & Distinct Substrings',
      prompt: 'Given string `s`, return the number of distinct non-empty substrings of `s` using Suffix Array + LCP (`n*(n+1)//2 - sum(lcp)`).',
      example: 'count_distinct_substrings("abab") -> 7',
      fn: { py: 'count_distinct_substrings', js: 'countDistinctSubstrings' },
      starter: {
        py: 'def count_distinct_substrings(s):\n    # suffix array + Kasai LCP\n    pass\n',
        js: 'function countDistinctSubstrings(s) {\n  // suffix array + Kasai LCP\n}\n',
      },
      solution: {
        py: 'def count_distinct_substrings(s):\n    if not s: return 0\n    t = s + "$"\n    n = len(t)\n    sa = sorted(range(n), key=lambda i: t[i:])\n    rank = [0] * n\n    for i, p in enumerate(sa): rank[p] = i\n    lcp_sum = k = 0\n    for i in range(n - 1):\n        if rank[i] == n - 1: k = 0; continue\n        j = sa[rank[i] + 1]\n        while i + k < n and j + k < n and t[i + k] == t[j + k]: k += 1\n        lcp_sum += k\n        if k: k -= 1\n    m = len(s)\n    return m * (m + 1) // 2 - lcp_sum\n',
        js: 'function countDistinctSubstrings(s) {\n  if (!s.length) return 0;\n  const t = s + "$", n = t.length;\n  const sa = Array.from({ length: n }, (_, i) => i).sort((a, b) => (t.slice(a) < t.slice(b) ? -1 : 1));\n  const rank = new Array(n).fill(0);\n  sa.forEach((p, i) => (rank[p] = i));\n  let lcpSum = 0, k = 0;\n  for (let i = 0; i < n - 1; i++) {\n    if (rank[i] === n - 1) { k = 0; continue; }\n    const j = sa[rank[i] + 1];\n    while (i + k < n && j + k < n && t[i + k] === t[j + k]) k++;\n    lcpSum += k;\n    if (k) k--;\n  }\n  const m = s.length;\n  return (m * (m + 1)) / 2 - lcpSum;\n}\n',
      },
      tests: [
        { input: ['abab'], expected: 7 },
        { input: ['banana'], expected: 15 },
        { input: ['aaa'], expected: 3 },
      ],
    },
    homework: {
      title: 'Longest Common Prefix',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/longest-common-prefix/',
    },
    miniQuiz: [
      {
        id: 'dsa-d102-q1',
        question: 'In Kasai’s LCP algorithm, why does `k` only decrease by `1` (`if k: k -= 1`) when advancing from suffix `i` to `i + 1`?',
        options: [
          'Dropping the first character from two adjacent suffixes with LCP `k` leaves a common prefix of at least `k - 1`',
          'Because strings are palindromic',
          'So `k` stays even',
          'To skip the sentinel `$`',
        ],
        correctIndex: 0,
        explanation: 'Since `k` decreases at most `n` times and never exceeds `n`, total character comparisons across the whole loop are O(n).',
      },
      {
        id: 'dsa-d102-q2',
        question: 'How does the LCP array compute the number of distinct non-empty substrings of a string of length `m`?',
        options: [
          '`m * (m + 1) // 2 - sum(lcp)`',
          '`sum(lcp)` directly',
          '`2^m - len(lcp)`',
          '`max(lcp) * m`',
        ],
        correctIndex: 0,
        explanation: 'Every adjacent pair in the sorted suffix array shares `lcp[i]` duplicate prefix substrings; subtracting their sum from total substrings gives the exact unique count.',
      },
    ],
  },
  {
    id: 'dsa-day-103',
    number: 103,
    title: 'Heavy Light Decomposition',
    stage: 'Phase 13: Advanced Topics',
    duration: '30 min',
    summary: 'Decompose any tree into heavy chains so every root-to-node or `u`-to-`v` path crosses at most `O(log n)` contiguous segments.',
    keyPoints: [
      'Heavy edge points to the child with the largest subtree size',
      'Decomposing heavy child FIRST makes every heavy chain contiguous in `pos[]`',
      'Any path `(a, b)` splits into `<= O(log n)` contiguous array segments queryable by a Segment Tree',
      'Supports path updates & queries in `O(log^2 n)`',
    ],
    codeSnippet: {
      label: 'Day 103 · Heavy-Light Decomposition Path Segments',
      code: `def query_path(self, a, b):
    segments = []
    while self.head[a] != self.head[b]:
        if self.depth[self.head[a]] > self.depth[self.head[b]]:
            a, b = b, a
        segments.append((self.pos[self.head[b]], self.pos[b]))
        b = self.parent[self.head[b]]
    if self.depth[a] > self.depth[b]:
        a, b = b, a
    segments.append((self.pos[a], self.pos[b]))
    return segments`,
    },
    practice: {
      title: 'HLD Path Sum Queries',
      prompt: 'Given `n` tree nodes (`0..n-1`) with initial node `values`, undirected `edges`, and queries `[u, v]`, return the sum of node values along the unique tree path from `u` to `v`.',
      example: 'tree_path_sums(4, [1, 2, 3, 4], [[0,1],[1,2],[1,3]], [[2, 3], [0, 3]]) -> [9, 7]',
      fn: { py: 'tree_path_sums', js: 'treePathSums' },
      starter: {
        py: 'def tree_path_sums(n, values, edges, queries):\n    # HLD decomposition + segment/prefix path sum\n    pass\n',
        js: 'function treePathSums(n, values, edges, queries) {\n  // HLD decomposition + path sum\n}\n',
      },
      solution: {
        py: 'def tree_path_sums(n, values, edges, queries):\n    adj = [[] for _ in range(n)]\n    for u, v in edges: adj[u].append(v); adj[v].append(u)\n    parent, depth, size, heavy = [-1]*n, [0]*n, [0]*n, [-1]*n\n    def dfs(u):\n        size[u], mx = 1, 0\n        for v in adj[u]:\n            if v != parent[u]:\n                parent[v] = u; depth[v] = depth[u] + 1; dfs(v)\n                size[u] += size[v]\n                if size[v] > mx: mx = size[v]; heavy[u] = v\n    head, pos, flat = [0]*n, [0]*n, [0]*n\n    cur = [0]\n    def decomp(u, h):\n        head[u] = h; pos[u] = cur[0]; flat[cur[0]] = values[u]; cur[0] += 1\n        if heavy[u] != -1: decomp(heavy[u], h)\n        for v in adj[u]:\n            if v != parent[u] and v != heavy[u]: decomp(v, v)\n    dfs(0); decomp(0, 0)\n    pref = [0] * (n + 1)\n    for i in range(n): pref[i + 1] = pref[i] + flat[i]\n    out = []\n    for a, b in queries:\n        s = 0\n        while head[a] != head[b]:\n            if depth[head[a]] > depth[head[b]]: a, b = b, a\n            s += pref[pos[b] + 1] - pref[pos[head[b]]]\n            b = parent[head[b]]\n        if depth[a] > depth[b]: a, b = b, a\n        s += pref[pos[b] + 1] - pref[pos[a]]\n        out.append(s)\n    return out\n',
        js: 'function treePathSums(n, values, edges, queries) {\n  const adj = Array.from({ length: n }, () => []);\n  for (const [u, v] of edges) { adj[u].push(v); adj[v].push(u); }\n  const parent = new Array(n).fill(-1), depth = new Array(n).fill(0), size = new Array(n).fill(0), heavy = new Array(n).fill(-1);\n  function dfs(u) {\n    size[u] = 1; let mx = 0;\n    for (const v of adj[u]) if (v !== parent[u]) {\n      parent[v] = u; depth[v] = depth[u] + 1; dfs(v); size[u] += size[v];\n      if (size[v] > mx) { mx = size[v]; heavy[u] = v; }\n    }\n  }\n  const head = new Array(n).fill(0), pos = new Array(n).fill(0), flat = new Array(n).fill(0);\n  let cur = 0;\n  function decomp(u, h) {\n    head[u] = h; pos[u] = cur; flat[cur++] = values[u];\n    if (heavy[u] !== -1) decomp(heavy[u], h);\n    for (const v of adj[u]) if (v !== parent[u] && v !== heavy[u]) decomp(v, v);\n  }\n  dfs(0); decomp(0, 0);\n  const pref = new Array(n + 1).fill(0);\n  for (let i = 0; i < n; i++) pref[i + 1] = pref[i] + flat[i];\n  return queries.map(([a0, b0]) => {\n    let a = a0, b = b0, s = 0;\n    while (head[a] !== head[b]) {\n      if (depth[head[a]] > depth[head[b]]) [a, b] = [b, a];\n      s += pref[pos[b] + 1] - pref[pos[head[b]]];\n      b = parent[head[b]];\n    }\n    if (depth[a] > depth[b]) [a, b] = [b, a];\n    return s + pref[pos[b] + 1] - pref[pos[a]];\n  });\n}\n',
      },
      tests: [
        { input: [4, [1, 2, 3, 4], [[0, 1], [1, 2], [1, 3]], [[2, 3], [0, 3]]], expected: [9, 7] },
        { input: [3, [5, 10, 15], [[0, 1], [1, 2]], [[0, 2], [1, 1]]], expected: [30, 10] },
        { input: [1, [42], [], [[0, 0]]], expected: [42] },
      ],
    },
    homework: {
      title: 'Path Queries on Trees (HLD)',
      platform: 'SPOJ',
      url: 'https://www.spoj.com/problems/QTREE/',
    },
    miniQuiz: [
      {
        id: 'dsa-d103-q1',
        question: 'Why does any path between two nodes in an `n`-node tree cross at most `O(log n)` light edges in HLD?',
        options: [
          'Every time you traverse a light edge upward, the subtree size at least doubles (`size >= 2 * child_size`), which can happen at most `log2(n)` times',
          'Because trees have height `log2(n)` always',
          'Because heavy chains have length 1',
          'Because Segment Trees balance the tree',
        ],
        correctIndex: 0,
        explanation: 'Stepping onto a non-heavy child guarantees the sibling heavy subtree was at least as large, doubling subtree size each light hop.',
      },
      {
        id: 'dsa-d103-q2',
        question: 'In `decompose(v, h)`, why MUST we recurse on `heavy[v]` BEFORE the light children?',
        options: [
          'So all vertices along each heavy chain receive consecutive `pos[]` indices in the flattened array',
          'Because light children have no edges',
          'To sort node values',
          'To skip the root',
        ],
        correctIndex: 0,
        explanation: 'Consecutive `pos[]` indices let a Segment Tree or BIT query an entire heavy chain in a single range call.',
      },
    ],
  },
  {
    id: 'dsa-day-104',
    number: 104,
    title: 'Centroid Decomposition',
    stage: 'Phase 13: Advanced Topics',
    duration: '30 min',
    summary: 'Recursively split trees at their Centroid (`max_child_subtree <= n // 2`) to build a balanced `O(log n)`-height centroid tree.',
    keyPoints: [
      'Centroid property: removing the centroid leaves every component with size `<= total_size // 2`',
      'Every tree has 1 or 2 centroids, found in O(size) DFS',
      'Centroid tree depth is guaranteed `<= O(log n)` even on skewed line graphs',
      'Enables O(n log n) divide-and-conquer for path-length / distance queries (Xenia and Tree)',
    ],
    codeSnippet: {
      label: 'Day 104 · Find & Decompose Centroids',
      code: `def find_centroid(v, p, total):
    for c in adj[v]:
        if c != p and not removed[c] and subtree_size[c] > total // 2:
            return find_centroid(c, v, total)
    return v`,
    },
    practice: {
      title: 'Tree Centroid Finder',
      prompt: 'Given an `n`-node tree (`0..n-1`) and `edges`, return a sorted list of its centroid node(s) (nodes whose removal leaves every remaining subtree of size `<= n // 2`).',
      example: 'tree_centroids(4, [[0,1],[1,2],[1,3]]) -> [1]',
      fn: { py: 'tree_centroids', js: 'treeCentroids' },
      starter: {
        py: 'def tree_centroids(n, edges):\n    # return sorted list of all centroids\n    pass\n',
        js: 'function treeCentroids(n, edges) {\n  // return sorted list of all centroids\n}\n',
      },
      solution: {
        py: 'def tree_centroids(n, edges):\n    adj = [[] for _ in range(n)]\n    for u, v in edges: adj[u].append(v); adj[v].append(u)\n    sz = [0] * n\n    cents = []\n    def dfs(u, p):\n        sz[u] = 1; ok = True\n        for v in adj[u]:\n            if v != p:\n                dfs(v, u); sz[u] += sz[v]\n                if sz[v] > n // 2: ok = False\n        if n - sz[u] > n // 2: ok = False\n        if ok: cents.append(u)\n    dfs(0, -1)\n    return sorted(cents)\n',
        js: 'function treeCentroids(n, edges) {\n  const adj = Array.from({ length: n }, () => []);\n  for (const [u, v] of edges) { adj[u].push(v); adj[v].push(u); }\n  const sz = new Array(n).fill(0), cents = [];\n  function dfs(u, p) {\n    sz[u] = 1; let ok = true;\n    for (const v of adj[u]) if (v !== p) {\n      dfs(v, u); sz[u] += sz[v];\n      if (sz[v] > Math.floor(n / 2)) ok = false;\n    }\n    if (n - sz[u] > Math.floor(n / 2)) ok = false;\n    if (ok) cents.push(u);\n  }\n  dfs(0, -1);\n  return cents.sort((a, b) => a - b);\n}\n',
      },
      tests: [
        { input: [4, [[0, 1], [1, 2], [1, 3]]], expected: [1] },
        { input: [2, [[0, 1]]], expected: [0, 1] },
        { input: [5, [[0, 1], [1, 2], [2, 3], [3, 4]]], expected: [2] },
      ],
    },
    homework: {
      title: 'Xenia and Tree (Centroid Decomposition)',
      platform: 'Codeforces',
      url: 'https://codeforces.com/problemset/problem/342/E',
    },
    miniQuiz: [
      {
        id: 'dsa-d104-q1',
        question: 'What is the maximum possible height of a Centroid Decomposition tree for ANY `n`-node input tree (even a straight line)?',
        options: ['`O(n)`', '`O(log n)`', '`O(sqrt(n))`', '`O(n^2)`'],
        correctIndex: 1,
        explanation: 'Every recursive centroid split cuts component sizes at least in half (`<= n / 2`), bounding decomposition depth to `log2(n)`.',
      },
      {
        id: 'dsa-d104-q2',
        question: 'How many centroids can a single tree have?',
        options: ['Always 1', 'Either 1 or 2 (when `n` is even and an edge splits the tree into two `n/2` halves)', 'Up to `n`', 'Up to `log n`'],
        correctIndex: 1,
        explanation: 'When `n` is even and an edge divides the tree into two equal `n/2` halves, both endpoints are centroids; otherwise there is a unique centroid.',
      },
    ],
  },
  {
    id: 'dsa-day-105',
    number: 105,
    title: 'Final Review & Contest Strategy',
    stage: 'Phase 13: Advanced Topics',
    duration: '30 min',
    summary: 'Consolidate all 14 core DSA patterns, practice pattern-recognition under contest constraints, and complete the 105-day mastery capstone.',
    keyPoints: [
      'Pattern-matching checklist: Two Pointers, Sliding Window, Binary Search, Heap, Union-Find, Topo Sort, Backtracking, DP, Greedy, Trie, BIT/SegTree',
      'Contest & interview workflow: constraints -> target Big O -> edge cases -> clean code',
      'Estimating max input size `N` from 10^8 ops/sec budget',
      'Reviewing mixed problem sets across all 13 phases',
    ],
    codeSnippet: {
      label: 'Day 105 · Pattern Recognition Guide',
      code: `PATTERNS = {
    'Two Pointers / Sliding Window': 'Sorted pairs, palindromes, contiguous subarrays -> O(n)',
    'Binary Search on Answer': 'Monotonic min/max feasibility -> O(n log R)',
    'Monotonic Stack / Deque': 'Next greater element, sliding max -> O(n)',
    'BFS / Topological Sort': 'Shortest unweighted path, DAG ordering -> O(V + E)',
    'Dijkstra / MST / Union-Find': 'Weighted shortest path, connectivity -> O(E log V)',
    'DP (1D/2D/Knapsack/Interval/Bitmask)': 'Overlapping optimal subproblems',
    'Trie / Segment Tree / BIT': 'Prefix search, dynamic range queries -> O(L) / O(log n)',
}`,
    },
    practice: {
      title: 'Capstone: Mixed Pattern Challenge (Subarray Sum Equals K)',
      prompt: 'Combine Prefix Sums + Hashing (from Phases 2 & 4): given integer array `nums` (may contain negatives) and integer `k`, return the total number of contiguous subarrays whose sum equals `k`.',
      example: 'subarray_sum([1, 1, 1], 2) -> 2',
      fn: { py: 'subarray_sum', js: 'subarraySum' },
      starter: {
        py: 'def subarray_sum(nums, k):\n    # prefix sum + frequency hash map in O(n)\n    pass\n',
        js: 'function subarraySum(nums, k) {\n  // prefix sum + frequency hash map in O(n)\n}\n',
      },
      solution: {
        py: 'def subarray_sum(nums, k):\n    seen = {0: 1}\n    pref = ans = 0\n    for x in nums:\n        pref += x\n        ans += seen.get(pref - k, 0)\n        seen[pref] = seen.get(pref, 0) + 1\n    return ans\n',
        js: 'function subarraySum(nums, k) {\n  const seen = new Map([[0, 1]]);\n  let pref = 0, ans = 0;\n  for (const x of nums) {\n    pref += x;\n    ans += seen.get(pref - k) || 0;\n    seen.set(pref, (seen.get(pref) || 0) + 1);\n  }\n  return ans;\n}\n',
      },
      tests: [
        { input: [[1, 1, 1], 2], expected: 2 },
        { input: [[1, 2, 3], 3], expected: 2 },
        { input: [[1, -1, 0], 0], expected: 3 },
      ],
    },
    homework: {
      title: 'Mixed Problem Set - Review Day',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problemset/all/',
    },
    phaseQuiz: {
      slug: 'python-dsa-105',
      label: 'Full 105-Day DSA Mastery Certification Exam',
    },
    miniQuiz: [
      {
        id: 'dsa-d105-q1',
        question: 'If a problem gives `N <= 10^5` constraints, which time complexities are typically fast enough to pass?',
        options: ['`O(N)` or `O(N log N)`', '`O(N^2)`', '`O(N^3)`', '`O(2^N)`'],
        correctIndex: 0,
        explanation: 'At `N = 10^5`, `N log N ≈ 1.7 * 10^6` passes easily, whereas `N^2 = 10^10` times out.',
      },
      {
        id: 'dsa-d105-q2',
        question: 'Why does Sliding Window fail on Subarray Sum Equals K when `nums` contains negative integers, requiring Prefix Sum + Hash Map instead?',
        options: [
          'Negative values break window monotonicity—shrinking or expanding the window no longer reliably decreases or increases the sum',
          'Because negative numbers cannot be hashed',
          'Sliding window only works on strings',
          'Hash maps run in O(n^2)',
        ],
        correctIndex: 0,
        explanation: 'Without non-negativity, shrinking from the left might actually INCREASE the window sum, breaking sliding window invariants.',
      },
    ],
  },
];
