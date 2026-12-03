import type { Lesson } from '../../sharedPractices';

export const phase11Lessons: Lesson[] = [
  // ================= PHASE 11: Dynamic Programming (Days 73-90) =================
  {
    id: 'dsa-day-73',
    number: 73,
    title: 'DP Introduction - Memoization vs Tabulation',
    stage: 'Phase 11: Dynamic Programming',
    duration: '30 min',
    summary: 'Identify overlapping subproblems and optimal substructure, progressing from O(2^n) recursion to O(n) memoization, tabulation, and O(1) space.',
    keyPoints: [
      'Two DP hallmarks: overlapping subproblems & optimal substructure',
      'Top-down memoization (`memo` dict / `@lru_cache`)',
      'Bottom-up tabulation (`dp` table loop)',
      'Rolling state compression to O(1) space',
    ],
    codeSnippet: {
      label: 'Day 73 · Fibonacci (Space-Optimized DP)',
      code: `def fib(n):
    if n <= 1:
        return n
    prev2, prev1 = 0, 1
    for _ in range(2, n + 1):
        prev2, prev1 = prev1, prev1 + prev2
    return prev1`,
    },
    practice: {
      title: 'Fibonacci Number',
      prompt: 'Compute `F(n)` where `F(0)=0, F(1)=1` and `F(n) = F(n-1) + F(n-2)` in O(n) time and O(1) space.',
      example: 'fib(10) -> 55',
      fn: { py: 'fib', js: 'fib' },
      starter: {
        py: 'def fib(n):\n    # space-optimized DP\n    pass\n',
        js: 'function fib(n) {\n  // space-optimized DP\n}\n',
      },
      solution: {
        py: 'def fib(n):\n    if n <= 1: return n\n    a, b = 0, 1\n    for _ in range(2, n + 1):\n        a, b = b, a + b\n    return b\n',
        js: 'function fib(n) {\n  if (n <= 1) return n;\n  let a = 0, b = 1;\n  for (let i = 2; i <= n; i++) [a, b] = [b, a + b];\n  return b;\n}\n',
      },
      tests: [
        { input: [0], expected: 0 },
        { input: [10], expected: 55 },
        { input: [20], expected: 6765 },
      ],
    },
    homework: {
      title: 'Fibonacci Number',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/fibonacci-number/',
    },
    miniQuiz: [
      {
        id: 'dsa-d73-q1',
        question: 'What reduces `fib(n)` from O(2^n) naive recursion down to O(n) with memoization?',
        options: [
          'Each state `0..n` is computed once and cached, eliminating duplicate subtrees',
          'Python compiles recursion into C',
          'Modulo arithmetic',
          'Sorting the cache',
        ],
        correctIndex: 0,
        explanation: 'Caching results turns the exponential call tree into `n + 1` distinct subproblem evaluations.',
      },
      {
        id: 'dsa-d73-q2',
        question: 'When `dp[i]` depends only on `dp[i-1]` and `dp[i-2]`, what is the minimum extra space required?',
        options: ['O(n)', 'O(log n)', 'O(1)', 'O(n^2)'],
        correctIndex: 2,
        explanation: 'Only two rolling variables (`prev2`, `prev1`) are needed at any step.',
      },
    ],
  },
  {
    id: 'dsa-day-74',
    number: 74,
    title: 'DP - Climbing Stairs',
    stage: 'Phase 11: Dynamic Programming',
    duration: '30 min',
    summary: 'Model counting-ways DP problems by identifying base cases and summing predecessor transitions.',
    keyPoints: [
      'State definition: `dp[i]` = distinct ways to reach step `i`',
      'Recurrence: `dp[i] = dp[i - 1] + dp[i - 2]`',
      'Base cases: `dp[1] = 1`, `dp[2] = 2`',
      'O(n) time and O(1) rolling-variable space',
    ],
    codeSnippet: {
      label: 'Day 74 · Climbing Stairs',
      code: `def climb_stairs(n):
    if n <= 2:
        return n
    prev2, prev1 = 1, 2
    for _ in range(3, n + 1):
        prev2, prev1 = prev1, prev1 + prev2
    return prev1`,
    },
    practice: {
      title: 'Climbing Stairs',
      prompt: 'You can climb `1` or `2` steps at a time. Return the number of distinct ways to reach step `n`.',
      example: 'climb_stairs(5) -> 8',
      fn: { py: 'climb_stairs', js: 'climbStairs' },
      starter: {
        py: 'def climb_stairs(n):\n    # return number of distinct ways\n    pass\n',
        js: 'function climbStairs(n) {\n  // return number of distinct ways\n}\n',
      },
      solution: {
        py: 'def climb_stairs(n):\n    if n <= 2: return n\n    a, b = 1, 2\n    for _ in range(3, n + 1):\n        a, b = b, a + b\n    return b\n',
        js: 'function climbStairs(n) {\n  if (n <= 2) return n;\n  let a = 1, b = 2;\n  for (let i = 3; i <= n; i++) [a, b] = [b, a + b];\n  return b;\n}\n',
      },
      tests: [
        { input: [2], expected: 2 },
        { input: [4], expected: 5 },
        { input: [5], expected: 8 },
      ],
    },
    homework: {
      title: 'Climbing Stairs',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/climbing-stairs/',
    },
    miniQuiz: [
      {
        id: 'dsa-d74-q1',
        question: 'In `climb_stairs`, why do we ADD `dp[i - 1] + dp[i - 2]` rather than taking `min` or `max`?',
        options: [
          'Because we are counting total distinct ways across two disjoint last-step choices (1-step vs 2-step)',
          'Because step 2 is always taller',
          'To prevent integer overflow',
          'Only if `n` is odd',
        ],
        correctIndex: 0,
        explanation: 'Every valid path to `i` ends with either a 1-step from `i-1` or a 2-step from `i-2`, so their counts sum.',
      },
      {
        id: 'dsa-d74-q2',
        question: 'How would the recurrence change if you could also take `3` steps at a time?',
        options: [
          '`dp[i] = dp[i-1] + dp[i-2] + dp[i-3]`',
          '`dp[i] = max(dp[i-1], dp[i-3])`',
          '`dp[i] = 3 * dp[i-1]`',
          'It stays unchanged',
        ],
        correctIndex: 0,
        explanation: 'Adding a 3-step transition adds the `dp[i - 3]` ways ending in a 3-step jump.',
      },
    ],
  },
  {
    id: 'dsa-day-75',
    number: 75,
    title: 'DP - House Robber',
    stage: 'Phase 11: Dynamic Programming',
    duration: '30 min',
    summary: 'Apply the include/exclude DP decision pattern (`max(prev2 + num, prev1)`) to maximize non-adjacent sums.',
    keyPoints: [
      'Include current house (`prev2 + nums[i]`) vs skip current house (`prev1`)',
      'Handling arrays of length 0, 1, or 2 cleanly',
      'O(n) time and O(1) space optimization',
      'Foundation for House Robber II (circular) and III (trees)',
    ],
    codeSnippet: {
      label: 'Day 75 · House Robber',
      code: `def rob(nums):
    prev2, prev1 = 0, 0
    for num in nums:
        prev2, prev1 = prev1, max(prev2 + num, prev1)
    return prev1`,
    },
    practice: {
      title: 'House Robber',
      prompt: 'Given non-negative integers `nums` representing cash in each house along a street, return the maximum amount you can rob without robbing two adjacent houses.',
      example: 'rob([2, 7, 9, 3, 1]) -> 12',
      fn: { py: 'rob', js: 'rob' },
      starter: {
        py: 'def rob(nums):\n    # include/exclude DP\n    pass\n',
        js: 'function rob(nums) {\n  // include/exclude DP\n}\n',
      },
      solution: {
        py: 'def rob(nums):\n    p2 = p1 = 0\n    for x in nums:\n        p2, p1 = p1, max(p2 + x, p1)\n    return p1\n',
        js: 'function rob(nums) {\n  let p2 = 0, p1 = 0;\n  for (const x of nums) { const cur = Math.max(p2 + x, p1); p2 = p1; p1 = cur; }\n  return p1;\n}\n',
      },
      tests: [
        { input: [[1, 2, 3, 1]], expected: 4 },
        { input: [[2, 7, 9, 3, 1]], expected: 12 },
        { input: [[5]], expected: 5 },
      ],
    },
    homework: {
      title: 'House Robber',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/house-robber/',
    },
    miniQuiz: [
      {
        id: 'dsa-d75-q1',
        question: 'In `rob([2, 7, 9, 3, 1])`, why does `prev1` represent the best sum up to the previous house even if the previous house wasn’t robbed?',
        options: [
          '`dp[i-1]` already captures the optimal choice (`rob` OR `skip`) over `nums[0..i-1]`',
          'Because the previous house is always robbed',
          'Because values are sorted',
          'To ignore index 0',
        ],
        correctIndex: 0,
        explanation: 'Since `dp[i-1]` stores the maximum achievable profit up to `i-1`, skipping `i` inherits `dp[i-1]` cleanly.',
      },
      {
        id: 'dsa-d75-q2',
        question: 'How do you adapt House Robber when the first and last houses are arranged in a circle (House Robber II)?',
        options: [
          'Run linear `rob` twice—once on `nums[:-1]` and once on `nums[1:]`—and take the maximum',
          'Simply return `rob(nums) - min(nums)`',
          'Sort `nums` first',
          'Use BFS',
        ],
        correctIndex: 0,
        explanation: 'Because house `0` and house `n-1` cannot both be robbed, splitting into excluding last vs excluding first breaks the cycle.',
      },
    ],
  },
  {
    id: 'dsa-day-76',
    number: 76,
    title: 'DP - 0/1 Knapsack',
    stage: 'Phase 11: Dynamic Programming',
    duration: '30 min',
    summary: 'Master 0/1 Knapsack subset-sum DP and understand why the 1D inner capacity loop iterates BACKWARD.',
    keyPoints: [
      'Early exit if `sum(nums)` is odd',
      'Reducing Partition Equal Subset Sum to Subset Sum for `target = total // 2`',
      '1D space optimization iterating `j` backward from `target` down to `num`',
      'O(n * target) time and O(target) space',
    ],
    codeSnippet: {
      label: 'Day 76 · Partition Equal Subset Sum (0/1 Knapsack)',
      code: `def can_partition(nums):
    total = sum(nums)
    if total % 2 != 0:
        return False
    target = total // 2
    dp = [False] * (target + 1)
    dp[0] = True
    for num in nums:
        for j in range(target, num - 1, -1):
            dp[j] = dp[j] or dp[j - num]
    return dp[target]`,
    },
    practice: {
      title: 'Partition Equal Subset Sum',
      prompt: 'Given positive integer array `nums`, return `True` (`true`) if `nums` can be partitioned into two subsets with equal sum.',
      example: 'can_partition([1, 5, 11, 5]) -> True',
      fn: { py: 'can_partition', js: 'canPartition' },
      starter: {
        py: 'def can_partition(nums):\n    # 0/1 knapsack backward loop\n    pass\n',
        js: 'function canPartition(nums) {\n  // 0/1 knapsack backward loop\n}\n',
      },
      solution: {
        py: 'def can_partition(nums):\n    tot = sum(nums)\n    if tot % 2: return False\n    t = tot // 2\n    dp = [False] * (t + 1); dp[0] = True\n    for x in nums:\n        for j in range(t, x - 1, -1):\n            if dp[j - x]: dp[j] = True\n    return dp[t]\n',
        js: 'function canPartition(nums) {\n  const tot = nums.reduce((a, b) => a + b, 0);\n  if (tot % 2) return false;\n  const t = tot / 2, dp = new Array(t + 1).fill(false);\n  dp[0] = true;\n  for (const x of nums) for (let j = t; j >= x; j--) if (dp[j - x]) dp[j] = true;\n  return dp[t];\n}\n',
      },
      tests: [
        { input: [[1, 5, 11, 5]], expected: true },
        { input: [[1, 2, 3, 5]], expected: false },
        { input: [[2, 2, 1, 1]], expected: true },
      ],
    },
    homework: {
      title: 'Partition Equal Subset Sum',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/partition-equal-subset-sum/',
    },
    miniQuiz: [
      {
        id: 'dsa-d76-q1',
        question: 'In 1D 0/1 Knapsack, why MUST `j` iterate BACKWARD (`range(target, num - 1, -1)`) instead of forward?',
        options: [
          'Going backward reads `dp[j - num]` from the PREVIOUS item’s row so the same element isn’t used multiple times',
          'Because Python ranges are faster in reverse',
          'To skip `dp[0]`',
          'Going forward throws IndexError',
        ],
        correctIndex: 0,
        explanation: 'A forward loop would overwrite `dp[j - num]` earlier in the same item pass, turning 0/1 Knapsack into Unbounded Knapsack!',
      },
      {
        id: 'dsa-d76-q2',
        question: 'Why does `total % 2 != 0` immediately return `False`?',
        options: [
          'Two equal integer subsets must sum to an even integer `2 * target`',
          'Because odd arrays cannot be sorted',
          'Because `dp[0]` becomes False',
          'It only applies when `len(nums)` is odd',
        ],
        correctIndex: 0,
        explanation: 'An odd total sum cannot be split into two equal integer sums.',
      },
    ],
  },
  {
    id: 'dsa-day-77',
    number: 77,
    title: 'DP - Unbounded Knapsack',
    stage: 'Phase 11: Dynamic Programming',
    duration: '30 min',
    summary: 'Count unique coin combinations in Unbounded Knapsack and understand why `coin` outer loop avoids permutation overcounting.',
    keyPoints: [
      'Unbounded items: forward loop `range(coin, amount + 1)` allows unlimited reuse',
      'Outer loop over `coins` counts **combinations** (`1+2` == `2+1`)',
      'Outer loop over `amount` counts **permutations** (`1+2` != `2+1`)',
      'Base case `dp[0] = 1`',
    ],
    codeSnippet: {
      label: 'Day 77 · Coin Change II (Combinations)',
      code: `def change(amount, coins):
    dp = [0] * (amount + 1)
    dp[0] = 1
    for coin in coins:
        for i in range(coin, amount + 1):
            dp[i] += dp[i - coin]
    return dp[amount]`,
    },
    practice: {
      title: 'Coin Change II',
      prompt: 'Given integer `amount` and list of distinct `coins`, return the number of combinations that make up `amount` (infinite supply of each coin).',
      example: 'change(5, [1, 2, 5]) -> 4',
      fn: { py: 'change', js: 'change' },
      starter: {
        py: 'def change(amount, coins):\n    # unbounded knapsack combinations\n    pass\n',
        js: 'function change(amount, coins) {\n  // unbounded knapsack combinations\n}\n',
      },
      solution: {
        py: 'def change(amount, coins):\n    dp = [0] * (amount + 1); dp[0] = 1\n    for c in coins:\n        for i in range(c, amount + 1):\n            dp[i] += dp[i - c]\n    return dp[amount]\n',
        js: 'function change(amount, coins) {\n  const dp = new Array(amount + 1).fill(0); dp[0] = 1;\n  for (const c of coins) for (let i = c; i <= amount; i++) dp[i] += dp[i - c];\n  return dp[amount];\n}\n',
      },
      tests: [
        { input: [5, [1, 2, 5]], expected: 4 },
        { input: [3, [2]], expected: 0 },
        { input: [10, [10]], expected: 1 },
      ],
    },
    homework: {
      title: 'Coin Change II',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/coin-change-ii/',
    },
    miniQuiz: [
      {
        id: 'dsa-d77-q1',
        question: 'What happens in Coin Change II if you put `for i in range(1, amount + 1):` on the OUTSIDE and `for coin in coins:` on the INSIDE?',
        options: [
          'It counts ordered permutations (e.g., `1+2` and `2+1` counted twice) instead of combinations',
          'It counts fewer combinations',
          'It solves 0/1 Knapsack',
          'Nothing changes',
        ],
        correctIndex: 0,
        explanation: 'Processing coins one-by-one in the outer loop enforces a fixed coin order so `{1, 2}` is counted once, not as both `1+2` and `2+1`.',
      },
      {
        id: 'dsa-d77-q2',
        question: 'Why do we iterate `i` FORWARD (`range(coin, amount + 1)`) in Unbounded Knapsack?',
        options: [
          'Because reading updated `dp[i - coin]` from the current pass lets the same coin be reused multiple times',
          'To reduce time to O(1)',
          'Because `coins` is unsorted',
          'To skip `dp[0]`',
        ],
        correctIndex: 0,
        explanation: 'Forward updates accumulate multiple copies of the same coin within a single coin’s outer iteration.',
      },
    ],
  },
  {
    id: 'dsa-day-78',
    number: 78,
    title: 'DP - Coin Change (Minimum Coins)',
    stage: 'Phase 11: Dynamic Programming',
    duration: '30 min',
    summary: 'Compute the fewest coins needed to form `amount` by initializing unreachable states to infinity.',
    keyPoints: [
      'Initializing `dp = [inf] * (amount + 1)` with `dp[0] = 0`',
      'Transition: `dp[i] = min(dp[i], dp[i - coin] + 1)`',
      'Returning `-1` when `dp[amount] == inf`',
      'O(amount * len(coins)) time and O(amount) space',
    ],
    codeSnippet: {
      label: 'Day 78 · Coin Change (Minimum Coins)',
      code: `def coin_change(coins, amount):
    dp = [float('inf')] * (amount + 1)
    dp[0] = 0
    for coin in coins:
        for i in range(coin, amount + 1):
            dp[i] = min(dp[i], dp[i - coin] + 1)
    return dp[amount] if dp[amount] != float('inf') else -1`,
    },
    practice: {
      title: 'Coin Change',
      prompt: 'Given coin denominations `coins` and integer `amount`, return the fewest number of coins needed to make `amount`, or `-1` if impossible.',
      example: 'coin_change([1, 2, 5], 11) -> 3',
      fn: { py: 'coin_change', js: 'coinChange' },
      starter: {
        py: 'def coin_change(coins, amount):\n    # bottom-up min coins DP\n    pass\n',
        js: 'function coinChange(coins, amount) {\n  // bottom-up min coins DP\n}\n',
      },
      solution: {
        py: 'def coin_change(coins, amount):\n    dp = [amount + 1] * (amount + 1)\n    dp[0] = 0\n    for c in coins:\n        for i in range(c, amount + 1):\n            if dp[i - c] + 1 < dp[i]: dp[i] = dp[i - c] + 1\n    return -1 if dp[amount] > amount else dp[amount]\n',
        js: 'function coinChange(coins, amount) {\n  const dp = new Array(amount + 1).fill(amount + 1); dp[0] = 0;\n  for (const c of coins) for (let i = c; i <= amount; i++) dp[i] = Math.min(dp[i], dp[i - c] + 1);\n  return dp[amount] > amount ? -1 : dp[amount];\n}\n',
      },
      tests: [
        { input: [[1, 2, 5], 11], expected: 3 },
        { input: [[2], 3], expected: -1 },
        { input: [[1], 0], expected: 0 },
      ],
    },
    homework: {
      title: 'Coin Change',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/coin-change/',
    },
    miniQuiz: [
      {
        id: 'dsa-d78-q1',
        question: 'Why does a Greedy algorithm (always picking the largest coin <= remaining) FAIL for Coin Change on general coin sets?',
        options: [
          'For `coins = [1, 3, 4]` and `amount = 6`, greedy picks `4 + 1 + 1` (3 coins), whereas optimal DP picks `3 + 3` (2 coins)',
          'Greedy runs slower than O(n)',
          'Greedy cannot use coin `1`',
          'DP only works on US coins',
        ],
        correctIndex: 0,
        explanation: 'Non-canonical coin systems violate greedy-choice optimality, requiring DP to evaluate all sub-amounts.',
      },
      {
        id: 'dsa-d78-q2',
        question: 'Why is `amount + 1` a safe sentinel infinity value for `dp` initialization?',
        options: [
          'Even using all `1`-value coins takes at most `amount` coins, so `amount + 1` is strictly greater than any valid answer',
          'Because `amount` is always even',
          'Because Python cannot compare floats',
          'It saves O(n) space',
        ],
        correctIndex: 0,
        explanation: 'Since positive integer coins have value >= 1, any valid solution uses at most `amount` coins.',
      },
    ],
  },
  {
    id: 'dsa-day-79',
    number: 79,
    title: 'DP - Longest Common Subsequence',
    stage: 'Phase 11: Dynamic Programming',
    duration: '30 min',
    summary: 'Solve classic 2D string DP for Longest Common Subsequence (LCS) and compress space from O(m * n) to O(min(m, n)).',
    keyPoints: [
      'Subsequence preserves relative order (need not be contiguous)',
      'Match case (`text1[i-1] == text2[j-1]`): `1 + dp[i-1][j-1]`',
      'Mismatch case: `max(dp[i-1][j], dp[i][j-1])`',
      'Rolling 1D row optimization to O(min(m, n)) space',
    ],
    codeSnippet: {
      label: 'Day 79 · Longest Common Subsequence',
      code: `def longest_common_subsequence(text1, text2):
    m, n = len(text1), len(text2)
    dp = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if text1[i - 1] == text2[j - 1]:
                dp[i][j] = dp[i - 1][j - 1] + 1
            else:
                dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])
    return dp[m][n]`,
    },
    practice: {
      title: 'Longest Common Subsequence',
      prompt: 'Given two strings `text1` and `text2`, return the length of their longest common subsequence.',
      example: 'lcs("abcde", "ace") -> 3',
      fn: { py: 'lcs', js: 'lcs' },
      starter: {
        py: 'def lcs(text1, text2):\n    # 2D or space-optimized LCS DP\n    pass\n',
        js: 'function lcs(text1, text2) {\n  // 2D or space-optimized LCS DP\n}\n',
      },
      solution: {
        py: 'def lcs(text1, text2):\n    if len(text1) < len(text2): text1, text2 = text2, text1\n    prev = [0] * (len(text2) + 1)\n    for ch1 in text1:\n        cur = [0] * (len(text2) + 1)\n        for j, ch2 in enumerate(text2, 1):\n            cur[j] = prev[j - 1] + 1 if ch1 == ch2 else max(prev[j], cur[j - 1])\n        prev = cur\n    return prev[-1]\n',
        js: 'function lcs(text1, text2) {\n  const m = text1.length, n = text2.length;\n  let prev = new Array(n + 1).fill(0);\n  for (let i = 1; i <= m; i++) {\n    const cur = new Array(n + 1).fill(0);\n    for (let j = 1; j <= n; j++) {\n      cur[j] = text1[i - 1] === text2[j - 1] ? prev[j - 1] + 1 : Math.max(prev[j], cur[j - 1]);\n    }\n    prev = cur;\n  }\n  return prev[n];\n}\n',
      },
      tests: [
        { input: ['abcde', 'ace'], expected: 3 },
        { input: ['abc', 'abc'], expected: 3 },
        { input: ['abc', 'def'], expected: 0 },
      ],
    },
    homework: {
      title: 'Longest Common Subsequence',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/longest-common-subsequence/',
    },
    miniQuiz: [
      {
        id: 'dsa-d79-q1',
        question: 'In LCS, when `text1[i-1] != text2[j-1]`, why is the transition `max(dp[i-1][j], dp[i][j-1])`?',
        options: [
          'The two mismatched characters cannot both be in the LCS, so we drop one from either string and keep the longer result',
          'We add 1 anyway',
          'We reset LCS length to 0',
          'We sort both strings',
        ],
        correctIndex: 0,
        explanation: 'At least one of the two trailing characters must be skipped, giving two subproblems whose max we take.',
      },
      {
        id: 'dsa-d79-q2',
        question: 'What is the time complexity of LCS on strings of length `m` and `n`?',
        options: ['O(m + n)', 'O(m * n)', 'O(2^(m+n))', 'O(m log n)'],
        correctIndex: 1,
        explanation: 'Filling the `(m + 1) x (n + 1)` grid performs O(1) work per cell, totaling O(m * n).',
      },
    ],
  },
  {
    id: 'dsa-day-80',
    number: 80,
    title: 'DP - Longest Increasing Subsequence',
    stage: 'Phase 11: Dynamic Programming',
    duration: '30 min',
    summary: 'Compute Longest Increasing Subsequence (LIS) in O(n^2) DP and optimize to O(n log n) with Patience Sorting + Binary Search.',
    keyPoints: [
      'O(n^2) DP: `dp[i]` = length of LIS ending specifically at index `i`',
      'O(n log n) Patience Sorting: `tails[len - 1]` = smallest possible tail for length `len`',
      'Binary search (`bisect_left`) finds the leftmost `tails[idx] >= num` for strictly increasing',
      'Remember `tails` stores optimal tail bounds, not necessarily the actual LIS elements',
    ],
    codeSnippet: {
      label: 'Day 80 · LIS (O(n log n) Binary Search)',
      code: `import bisect

def length_of_lis(nums):
    tails = []
    for num in nums:
        idx = bisect.bisect_left(tails, num)
        if idx == len(tails):
            tails.append(num)
        else:
            tails[idx] = num
    return len(tails)`,
    },
    practice: {
      title: 'Longest Increasing Subsequence',
      prompt: 'Given integer array `nums`, return the length of the longest strictly increasing subsequence.',
      example: 'length_of_lis([10, 9, 2, 5, 3, 7, 101, 18]) -> 4',
      fn: { py: 'length_of_lis', js: 'lengthOfLis' },
      starter: {
        py: 'def length_of_lis(nums):\n    # O(n log n) patience sorting or O(n^2) DP\n    pass\n',
        js: 'function lengthOfLis(nums) {\n  // O(n log n) patience sorting or O(n^2) DP\n}\n',
      },
      solution: {
        py: 'import bisect\n\ndef length_of_lis(nums):\n    tails = []\n    for x in nums:\n        i = bisect.bisect_left(tails, x)\n        if i == len(tails): tails.append(x)\n        else: tails[i] = x\n    return len(tails)\n',
        js: 'function lengthOfLis(nums) {\n  const tails = [];\n  for (const x of nums) {\n    let l = 0, r = tails.length;\n    while (l < r) { const m = (l + r) >> 1; if (tails[m] < x) l = m + 1; else r = m; }\n    tails[l] = x;\n  }\n  return tails.length;\n}\n',
      },
      tests: [
        { input: [[10, 9, 2, 5, 3, 7, 101, 18]], expected: 4 },
        { input: [[0, 1, 0, 3, 2, 3]], expected: 4 },
        { input: [[7, 7, 7, 7]], expected: 1 },
      ],
    },
    homework: {
      title: 'Longest Increasing Subsequence',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/longest-increasing-subsequence/',
    },
    miniQuiz: [
      {
        id: 'dsa-d80-q1',
        question: 'For strictly increasing LIS, why do we use `bisect_left` (lower_bound) instead of `bisect_right`?',
        options: [
          'So duplicate values like `[7, 7]` overwrite `tails[0]` rather than extending the subsequence to length 2',
          'Because `bisect_right` sorts descending',
          'Because `tails` is unsorted',
          'To handle negative numbers',
        ],
        correctIndex: 0,
        explanation: 'A strictly increasing sequence cannot append `7` after `7`; `bisect_left` replaces the equal element instead.',
      },
      {
        id: 'dsa-d80-q2',
        question: 'Does the final `tails` array always represent an actual valid subsequence from `nums`?',
        options: [
          'Yes, always',
          'No—overwriting earlier slots can place a later smaller element before a larger tail, though `len(tails)` is always the exact LIS length',
          'Only when `nums` is sorted',
          'Only for even lengths',
        ],
        correctIndex: 1,
        explanation: '`tails` tracks the minimum ending value for each length; its length is exact even if elements inside were overwritten.',
      },
    ],
  },
  {
    id: 'dsa-day-81',
    number: 81,
    title: 'DP - Edit Distance',
    stage: 'Phase 11: Dynamic Programming',
    duration: '30 min',
    summary: 'Compute Levenshtein Edit Distance between two strings across insert, delete, and replace operations.',
    keyPoints: [
      'Base cases: converting empty prefix requires `i` deletes or `j` inserts',
      'Equal characters: `dp[i][j] = dp[i-1][j-1]` (0 extra cost)',
      'Mismatch: `1 + min(dp[i-1][j], dp[i][j-1], dp[i-1][j-1])` (delete, insert, replace)',
      'O(m * n) time complexity',
    ],
    codeSnippet: {
      label: 'Day 81 · Edit Distance (Levenshtein)',
      code: `def min_distance(word1, word2):
    m, n = len(word1), len(word2)
    dp = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(m + 1): dp[i][0] = i
    for j in range(n + 1): dp[0][j] = j
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if word1[i - 1] == word2[j - 1]:
                dp[i][j] = dp[i - 1][j - 1]
            else:
                dp[i][j] = 1 + min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1])
    return dp[m][n]`,
    },
    practice: {
      title: 'Edit Distance',
      prompt: 'Given strings `word1` and `word2`, return the minimum number of insertions, deletions, or character replacements required to convert `word1` into `word2`.',
      example: 'min_distance("horse", "ros") -> 3',
      fn: { py: 'min_distance', js: 'minDistance' },
      starter: {
        py: 'def min_distance(word1, word2):\n    # 2D Levenshtein DP\n    pass\n',
        js: 'function minDistance(word1, word2) {\n  // 2D Levenshtein DP\n}\n',
      },
      solution: {
        py: 'def min_distance(word1, word2):\n    m, n = len(word1), len(word2)\n    dp = [[0]*(n+1) for _ in range(m+1)]\n    for i in range(m+1): dp[i][0] = i\n    for j in range(n+1): dp[0][j] = j\n    for i in range(1, m+1):\n        for j in range(1, n+1):\n            if word1[i-1] == word2[j-1]: dp[i][j] = dp[i-1][j-1]\n            else: dp[i][j] = 1 + min(dp[i-1][j], dp[i][j-1], dp[i-1][j-1])\n    return dp[m][n]\n',
        js: 'function minDistance(word1, word2) {\n  const m = word1.length, n = word2.length;\n  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));\n  for (let i = 0; i <= m; i++) dp[i][0] = i;\n  for (let j = 0; j <= n; j++) dp[0][j] = j;\n  for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) {\n    dp[i][j] = word1[i-1] === word2[j-1] ? dp[i-1][j-1] : 1 + Math.min(dp[i-1][j], dp[i][j-1], dp[i-1][j-1]);\n  }\n  return dp[m][n];\n}\n',
      },
      tests: [
        { input: ['horse', 'ros'], expected: 3 },
        { input: ['intention', 'execution'], expected: 5 },
        { input: ['', 'abc'], expected: 3 },
      ],
    },
    homework: {
      title: 'Edit Distance',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/edit-distance/',
    },
    miniQuiz: [
      {
        id: 'dsa-d81-q1',
        question: 'In Edit Distance, what operation does transitioning from `dp[i-1][j]` to `dp[i][j]` represent?',
        options: ['Deleting `word1[i-1]`', 'Inserting `word2[j-1]`', 'Replacing `word1[i-1]`', 'Matching two equal chars'],
        correctIndex: 0,
        explanation: 'Moving from `(i-1, j)` to `(i, j)` consumes one character from `word1` without matching `word2`, i.e., deletion.',
      },
      {
        id: 'dsa-d81-q2',
        question: 'Why must `dp[i][0] = i` and `dp[0][j] = j` be initialized before filling the inner table?',
        options: [
          'Converting an `i`-char prefix to an empty string takes `i` deletes (and empty to `j`-char takes `j` inserts)',
          'Because strings are 1-indexed',
          'To avoid negative numbers',
          'So `min()` ignores index 0',
        ],
        correctIndex: 0,
        explanation: 'The base rows/columns correspond to transforming to or from the empty string `""`.',
      },
    ],
  },
  {
    id: 'dsa-day-82',
    number: 82,
    title: 'DP - Matrix Chain Multiplication',
    stage: 'Phase 11: Dynamic Programming',
    duration: '30 min',
    summary: 'Solve Interval DP problems (Matrix Chain Multiplication & Burst Balloons) by iterating over interval length and choosing the LAST split/burst.',
    keyPoints: [
      'Interval DP iterates by increasing subarray length (`length = 2..n`)',
      'Burst Balloons trick: pick which balloon `i` bursts LAST in `(left, right)` so left and right subintervals stay independent',
      'Padding virtual `1` balloons at both ends `[1] + nums + [1]`',
      'O(n^3) time and O(n^2) space',
    ],
    codeSnippet: {
      label: 'Day 82 · Burst Balloons (Interval DP)',
      code: `def max_coins(nums):
    b = [1] + nums + [1]
    n = len(b)
    dp = [[0] * n for _ in range(n)]
    for length in range(2, n):
        for left in range(n - length):
            right = left + length
            for i in range(left + 1, right):
                dp[left][right] = max(
                    dp[left][right],
                    b[left] * b[i] * b[right] + dp[left][i] + dp[i][right]
                )
    return dp[0][n - 1]`,
    },
    practice: {
      title: 'Burst Balloons',
      prompt: 'Given balloon values `nums`, return the maximum coins you can collect by bursting all balloons wisely (adjacent boundaries default to `1`).',
      example: 'max_coins([3, 1, 5, 8]) -> 167',
      fn: { py: 'max_coins', js: 'maxCoins' },
      starter: {
        py: 'def max_coins(nums):\n    # interval DP choosing last balloon i in (left, right)\n    pass\n',
        js: 'function maxCoins(nums) {\n  // interval DP choosing last balloon i in (left, right)\n}\n',
      },
      solution: {
        py: 'def max_coins(nums):\n    b = [1] + nums + [1]\n    n = len(b)\n    dp = [[0] * n for _ in range(n)]\n    for ln in range(2, n):\n        for l in range(n - ln):\n            r = l + ln\n            for i in range(l + 1, r):\n                v = b[l] * b[i] * b[r] + dp[l][i] + dp[i][r]\n                if v > dp[l][r]: dp[l][r] = v\n    return dp[0][n - 1]\n',
        js: 'function maxCoins(nums) {\n  const b = [1, ...nums, 1], n = b.length;\n  const dp = Array.from({ length: n }, () => new Array(n).fill(0));\n  for (let ln = 2; ln < n; ln++) {\n    for (let l = 0; l < n - ln; l++) {\n      const r = l + ln;\n      for (let i = l + 1; i < r; i++) {\n        dp[l][r] = Math.max(dp[l][r], b[l] * b[i] * b[r] + dp[l][i] + dp[i][r]);\n      }\n    }\n  }\n  return dp[0][n - 1];\n}\n',
      },
      tests: [
        { input: [[3, 1, 5, 8]], expected: 167 },
        { input: [[1, 5]], expected: 10 },
        { input: [[7]], expected: 7 },
      ],
    },
    homework: {
      title: 'Burst Balloons',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/burst-balloons/',
    },
    miniQuiz: [
      {
        id: 'dsa-d82-q1',
        question: 'Why does Burst Balloons choose which balloon `i` bursts LAST inside `(left, right)` rather than FIRST?',
        options: [
          'If `i` bursts first, its neighbors in the left and right halves merge and become interdependent; bursting `i` LAST leaves its final neighbors fixed as `b[left]` and `b[right]`',
          'Because bursting last costs fewer multiplications',
          'Because `nums` is sorted',
          'To make complexity O(n^2)',
        ],
        correctIndex: 0,
        explanation: 'Fixing the last balloon `i` decouples `(left, i)` and `(i, right)` into independent subproblems.',
      },
      {
        id: 'dsa-d82-q2',
        question: 'What is the time complexity of standard Interval DP (`length`, `left`, `split k`) on an array of `n` elements?',
        options: ['O(n^2)', 'O(n^3)', 'O(2^n)', 'O(n log n)'],
        correctIndex: 1,
        explanation: 'O(n^2) intervals each try O(n) split points, giving O(n^3) total time.',
      },
    ],
  },
  {
    id: 'dsa-day-83',
    number: 83,
    title: 'DP - Palindrome Substrings',
    stage: 'Phase 11: Dynamic Programming',
    duration: '30 min',
    summary: 'Find the Longest Palindromic Substring in O(n^2) time and O(1) space using expand-around-center for odd and even centers.',
    keyPoints: [
      'Odd-length palindromes expand from `(i, i)`, even-length from `(i, i + 1)`',
      'Total `2n - 1` centers checked in O(n^2) time and O(1) extra space',
      'Counting total palindromic substrings with the exact same helper',
      'Manacher’s algorithm overview for O(n) linear time',
    ],
    codeSnippet: {
      label: 'Day 83 · Longest Palindromic Substring',
      code: `def longest_palindrome(s):
    start = end = 0
    def expand(l, r):
        while l >= 0 and r < len(s) and s[l] == s[r]:
            l -= 1; r += 1
        return l + 1, r - 1
    for i in range(len(s)):
        for l, r in (expand(i, i), expand(i, i + 1)):
            if r - l > end - start:
                start, end = l, r
    return s[start:end + 1]`,
    },
    practice: {
      title: 'Longest Palindromic Substring',
      prompt: 'Given string `s`, return the longest palindromic substring (if ties exist, return the first/earliest longest one).',
      example: 'longest_palindrome("babad") -> "bab"',
      fn: { py: 'longest_palindrome', js: 'longestPalindrome' },
      starter: {
        py: 'def longest_palindrome(s):\n    # expand around odd and even centers\n    pass\n',
        js: 'function longestPalindrome(s) {\n  // expand around odd and even centers\n}\n',
      },
      solution: {
        py: 'def longest_palindrome(s):\n    if not s: return ""\n    st = en = 0\n    def exp(l, r):\n        while l >= 0 and r < len(s) and s[l] == s[r]: l -= 1; r += 1\n        return l + 1, r - 1\n    for i in range(len(s)):\n        for l, r in (exp(i, i), exp(i, i + 1)):\n            if r - l > en - st: st, en = l, r\n    return s[st:en + 1]\n',
        js: 'function longestPalindrome(s) {\n  if (!s) return "";\n  let st = 0, en = 0;\n  const exp = (l, r) => { while (l >= 0 && r < s.length && s[l] === s[r]) { l--; r++; } return [l + 1, r - 1]; };\n  for (let i = 0; i < s.length; i++) {\n    for (const [l, r] of [exp(i, i), exp(i, i + 1)]) if (r - l > en - st) { st = l; en = r; }\n  }\n  return s.slice(st, en + 1);\n}\n',
      },
      tests: [
        { input: ['babad'], expected: 'bab' },
        { input: ['cbbd'], expected: 'bb' },
        { input: ['a'], expected: 'a' },
      ],
    },
    homework: {
      title: 'Longest Palindromic Substring',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/longest-palindromic-substring/',
    },
    miniQuiz: [
      {
        id: 'dsa-d83-q1',
        question: 'Why must expand-around-center test BOTH `(i, i)` and `(i, i + 1)` at each index `i`?',
        options: [
          'Odd-length palindromes (`"aba"`) center on a single char, while even-length ones (`"abba"`) center between two chars',
          'To test uppercase and lowercase separately',
          'Because `len(s)` might be negative',
          'To avoid checking `s[0]`',
        ],
        correctIndex: 0,
        explanation: 'A string of length `n` has `n` single-character centers and `n - 1` two-character gap centers.',
      },
      {
        id: 'dsa-d83-q2',
        question: 'What space advantage does expand-around-center have over the 2D `dp[i][j]` palindrome table?',
        options: ['O(1) extra space vs O(n^2) space', 'O(n) vs O(n^3)', 'Both use O(n^2)', 'O(log n) vs O(n)'],
        correctIndex: 0,
        explanation: 'Expanding two indices uses constant O(1) auxiliary memory instead of an `n x n` boolean grid.',
      },
    ],
  },
  {
    id: 'dsa-day-84',
    number: 84,
    title: 'DP - Word Break',
    stage: 'Phase 11: Dynamic Programming',
    duration: '30 min',
    summary: 'Segment strings into dictionary words via boolean prefix DP `dp[i] = any(dp[j] and s[j:i] in word_set)`.',
    keyPoints: [
      'State `dp[i]` = whether prefix `s[:i]` can be validly segmented',
      'Base case `dp[0] = True` (empty prefix)',
      'Transition checks `dp[j] and s[j:i] in word_set` for `0 <= j < i`',
      'Optimizing inner loop to check only distinct dictionary word lengths',
    ],
    codeSnippet: {
      label: 'Day 84 · Word Break',
      code: `def word_break(s, word_dict):
    words = set(word_dict)
    dp = [False] * (len(s) + 1)
    dp[0] = True
    for i in range(1, len(s) + 1):
        for j in range(i):
            if dp[j] and s[j:i] in words:
                dp[i] = True
                break
    return dp[len(s)]`,
    },
    practice: {
      title: 'Word Break',
      prompt: 'Given string `s` and list `word_dict`, return `True` (`true`) if `s` can be segmented into a space-separated sequence of one or more dictionary words.',
      example: 'word_break("leetcode", ["leet", "code"]) -> True',
      fn: { py: 'word_break', js: 'wordBreak' },
      starter: {
        py: 'def word_break(s, word_dict):\n    # boolean prefix DP\n    pass\n',
        js: 'function wordBreak(s, wordDict) {\n  // boolean prefix DP\n}\n',
      },
      solution: {
        py: 'def word_break(s, word_dict):\n    ws = set(word_dict)\n    dp = [False] * (len(s) + 1); dp[0] = True\n    for i in range(1, len(s) + 1):\n        for j in range(i):\n            if dp[j] and s[j:i] in ws:\n                dp[i] = True; break\n    return dp[-1]\n',
        js: 'function wordBreak(s, wordDict) {\n  const ws = new Set(wordDict), dp = new Array(s.length + 1).fill(false);\n  dp[0] = true;\n  for (let i = 1; i <= s.length; i++) for (let j = 0; j < i; j++) {\n    if (dp[j] && ws.has(s.slice(j, i))) { dp[i] = true; break; }\n  }\n  return dp[s.length];\n}\n',
      },
      tests: [
        { input: ['leetcode', ['leet', 'code']], expected: true },
        { input: ['applepenapple', ['apple', 'pen']], expected: true },
        { input: ['catsandog', ['cats', 'dog', 'sand', 'and', 'cat']], expected: false },
      ],
    },
    homework: {
      title: 'Word Break',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/word-break/',
    },
    miniQuiz: [
      {
        id: 'dsa-d84-q1',
        question: 'Why do we convert `word_dict` (a list) into a `set` before running `word_break`?',
        options: [
          'So `s[j:i] in word_set` runs in O(L) average hash lookup instead of scanning every word in the list',
          'Because lists cannot hold strings in Python',
          'To sort dictionary words alphabetically',
          'To prevent recursion overflow',
        ],
        correctIndex: 0,
        explanation: 'A `set` gives O(1) hash-bucket lookup (times substring length) instead of O(len(word_dict)) linear scans.',
      },
      {
        id: 'dsa-d84-q2',
        question: 'Why does `dp` have length `len(s) + 1` with `dp[0] = True`?',
        options: [
          '`dp[0]` represents the empty prefix before index 0 so full-prefix words `s[0:i]` can transition from `dp[0]`',
          'Because strings are 1-indexed',
          'To store the word count at index 0',
          'To pad trailing spaces',
        ],
        correctIndex: 0,
        explanation: 'When `j == 0`, `dp[0] and s[0:i] in word_set` cleanly handles matching a dictionary word starting at index 0.',
      },
    ],
  },
  {
    id: 'dsa-day-85',
    number: 85,
    title: 'DP - Decode Ways',
    stage: 'Phase 11: Dynamic Programming',
    duration: '30 min',
    summary: 'Count valid A=1..Z=26 decodings of a digit string while carefully handling invalid `"0"` digits.',
    keyPoints: [
      'Leading `"0"` immediately yields `0` ways',
      'Single-digit transition (`dp[i-1]`): valid only when `s[i-1] != "0"`',
      'Two-digit transition (`dp[i-2]`): valid only when `10 <= int(s[i-2:i]) <= 26`',
      'O(n) time and O(1) rolling-variable space',
    ],
    codeSnippet: {
      label: 'Day 85 · Decode Ways',
      code: `def num_decodings(s):
    if not s or s[0] == '0':
        return 0
    prev2, prev1 = 1, 1
    for i in range(1, len(s)):
        cur = 0
        if s[i] != '0':
            cur += prev1
        if 10 <= int(s[i - 1:i + 1]) <= 26:
            cur += prev2
        prev2, prev1 = prev1, cur
    return prev1`,
    },
    practice: {
      title: 'Decode Ways',
      prompt: 'Given digit string `s`, return the total number of ways to decode it using `1->A .. 26->Z`.',
      example: 'num_decodings("226") -> 3',
      fn: { py: 'num_decodings', js: 'numDecodings' },
      starter: {
        py: 'def num_decodings(s):\n    # handle 1-digit (!= "0") and 2-digit (10..26) transitions\n    pass\n',
        js: 'function numDecodings(s) {\n  // handle 1-digit (!== "0") and 2-digit (10..26) transitions\n}\n',
      },
      solution: {
        py: 'def num_decodings(s):\n    if not s or s[0] == "0": return 0\n    p2, p1 = 1, 1\n    for i in range(1, len(s)):\n        cur = p1 if s[i] != "0" else 0\n        if 10 <= int(s[i-1:i+1]) <= 26: cur += p2\n        p2, p1 = p1, cur\n    return p1\n',
        js: 'function numDecodings(s) {\n  if (!s || s[0] === "0") return 0;\n  let p2 = 1, p1 = 1;\n  for (let i = 1; i < s.length; i++) {\n    let cur = s[i] !== "0" ? p1 : 0;\n    const two = Number(s.slice(i - 1, i + 1));\n    if (two >= 10 && two <= 26) cur += p2;\n    p2 = p1; p1 = cur;\n  }\n  return p1;\n}\n',
      },
      tests: [
        { input: ['12'], expected: 2 },
        { input: ['226'], expected: 3 },
        { input: ['06'], expected: 0 },
      ],
    },
    homework: {
      title: 'Decode Ways',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/decode-ways/',
    },
    miniQuiz: [
      {
        id: 'dsa-d85-q1',
        question: 'Why does `"06"` decode to `0` ways instead of `1` (`"F"`)?',
        options: [
          'Leading zeros are invalid because `"06"` is not mapped in `1..26` (`"6"` != `"06"`)',
          'Because `0` is even',
          'Because `6` has no letter',
          'Because string length is 2',
        ],
        correctIndex: 0,
        explanation: 'Every valid code is `"1".."26"` with no leading zeros (`"0"` alone is invalid and `"06"` is invalid).',
      },
      {
        id: 'dsa-d85-q2',
        question: 'What happens in `num_decodings` if `"30"` appears inside the string?',
        options: [
          'Both single-digit (`"0"`) and two-digit (`30 > 26`) checks fail, so `cur` becomes `0` and the total becomes `0`',
          'It decodes as `"C"` + `"0"`',
          'It skips `"30"`',
          'It throws ValueError',
        ],
        correctIndex: 0,
        explanation: 'Neither `"0"` nor `"30"` is valid, cleanly zeroing out `cur` and propagating `0` ways.',
      },
    ],
  },
  {
    id: 'dsa-day-86',
    number: 86,
    title: 'DP - Unique Paths',
    stage: 'Phase 11: Dynamic Programming',
    duration: '30 min',
    summary: 'Count top-left to bottom-right grid paths around obstacles using 2D and space-optimized 1D grid DP.',
    keyPoints: [
      'Recurrence: `dp[r][c] = dp[r-1][c] + dp[r][c-1]` when unblocked',
      'Obstacle cell `grid[r][c] == 1` resets `dp[j] = 0`',
      '1D row compression: `dp[j] += dp[j - 1]` processes top-down left-to-right',
      'O(R * C) time and O(C) space',
    ],
    codeSnippet: {
      label: 'Day 86 · Unique Paths II (1D Space-Optimized)',
      code: `def unique_paths_with_obstacles(grid):
    cols = len(grid[0])
    dp = [0] * cols
    dp[0] = 1
    for row in grid:
        for j in range(cols):
            if row[j] == 1:
                dp[j] = 0
            elif j > 0:
                dp[j] += dp[j - 1]
    return dp[-1]`,
    },
    practice: {
      title: 'Unique Paths II',
      prompt: 'Given an `m x n` grid where `1` marks an obstacle and `0` marks open space, return the number of unique paths (moving only right or down) from top-left to bottom-right.',
      example: 'unique_paths_obstacles([[0,0,0],[0,1,0],[0,0,0]]) -> 2',
      fn: { py: 'unique_paths_obstacles', js: 'uniquePathsObstacles' },
      starter: {
        py: 'def unique_paths_obstacles(grid):\n    # 1D rolling grid DP\n    pass\n',
        js: 'function uniquePathsObstacles(grid) {\n  // 1D rolling grid DP\n}\n',
      },
      solution: {
        py: 'def unique_paths_obstacles(grid):\n    cols = len(grid[0])\n    dp = [0] * cols; dp[0] = 1\n    for row in grid:\n        for j in range(cols):\n            if row[j] == 1: dp[j] = 0\n            elif j > 0: dp[j] += dp[j - 1]\n    return dp[-1]\n',
        js: 'function uniquePathsObstacles(grid) {\n  const cols = grid[0].length, dp = new Array(cols).fill(0); dp[0] = 1;\n  for (const row of grid) for (let j = 0; j < cols; j++) {\n    if (row[j] === 1) dp[j] = 0;\n    else if (j > 0) dp[j] += dp[j - 1];\n  }\n  return dp[cols - 1];\n}\n',
      },
      tests: [
        { input: [[[0, 0, 0], [0, 1, 0], [0, 0, 0]]], expected: 2 },
        { input: [[[0, 1], [0, 0]]], expected: 1 },
        { input: [[[1, 0]]], expected: 0 },
      ],
    },
    homework: {
      title: 'Unique Paths II',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/unique-paths-ii/',
    },
    miniQuiz: [
      {
        id: 'dsa-d86-q1',
        question: 'In the 1D optimized `dp` loop, what does `dp[j]` hold BEFORE `dp[j] += dp[j - 1]` executes?',
        options: [
          'The path count from the cell directly ABOVE (`row - 1, j`)',
          'The path count from the bottom row',
          'Always 0',
          'The obstacle count',
        ],
        correctIndex: 0,
        explanation: '`dp[j]` hasn’t been overwritten for the current row yet, so it holds the cell above, while `dp[j - 1]` holds the updated cell to the left.',
      },
      {
        id: 'dsa-d86-q2',
        question: 'If `grid[0][0] == 1` (the starting cell is blocked), what does the 1D loop return?',
        options: ['1', '`0`, because `dp[0]` is immediately reset to `0` on `row 0, col 0`', '-1', 'Throws an error'],
        correctIndex: 1,
        explanation: 'Resetting `dp[0] = 0` when `grid[0][0] == 1` cascades zeros across the whole grid cleanly.',
      },
    ],
  },
  {
    id: 'dsa-day-87',
    number: 87,
    title: 'DP - Minimum Path Sum',
    stage: 'Phase 11: Dynamic Programming',
    duration: '30 min',
    summary: 'Minimize total grid path cost moving right or down using top-down/bottom-up grid DP.',
    keyPoints: [
      'First row can only come from the left; first column only from above',
      'Inner cell transition: `grid[i][j] + min(dp[i-1][j], dp[i][j-1])`',
      'In-place vs O(C) rolling row space optimization',
      'O(R * C) time complexity',
    ],
    codeSnippet: {
      label: 'Day 87 · Minimum Path Sum',
      code: `def min_path_sum(grid):
    rows, cols = len(grid), len(grid[0])
    dp = [0] * cols
    for i in range(rows):
        for j in range(cols):
            if i == 0 and j == 0: dp[j] = grid[0][0]
            elif i == 0: dp[j] = dp[j - 1] + grid[i][j]
            elif j == 0: dp[j] = dp[j] + grid[i][j]
            else: dp[j] = min(dp[j], dp[j - 1]) + grid[i][j]
    return dp[-1]`,
    },
    practice: {
      title: 'Minimum Path Sum',
      prompt: 'Given an `m x n` grid of non-negative numbers, find a path from top-left to bottom-right (moving only down or right) that minimizes the sum of numbers along its path.',
      example: 'min_path_sum([[1,3,1],[1,5,1],[4,2,1]]) -> 7',
      fn: { py: 'min_path_sum', js: 'minPathSum' },
      starter: {
        py: 'def min_path_sum(grid):\n    # grid minimization DP\n    pass\n',
        js: 'function minPathSum(grid) {\n  // grid minimization DP\n}\n',
      },
      solution: {
        py: 'def min_path_sum(grid):\n    R, C = len(grid), len(grid[0])\n    dp = [0] * C\n    for i in range(R):\n        for j in range(C):\n            if i == 0 and j == 0: dp[j] = grid[0][0]\n            elif i == 0: dp[j] = dp[j - 1] + grid[i][j]\n            elif j == 0: dp[j] += grid[i][j]\n            else: dp[j] = min(dp[j], dp[j - 1]) + grid[i][j]\n    return dp[-1]\n',
        js: 'function minPathSum(grid) {\n  const R = grid.length, C = grid[0].length, dp = new Array(C).fill(0);\n  for (let i = 0; i < R; i++) for (let j = 0; j < C; j++) {\n    if (i === 0 && j === 0) dp[j] = grid[0][0];\n    else if (i === 0) dp[j] = dp[j - 1] + grid[i][j];\n    else if (j === 0) dp[j] += grid[i][j];\n    else dp[j] = Math.min(dp[j], dp[j - 1]) + grid[i][j];\n  }\n  return dp[C - 1];\n}\n',
      },
      tests: [
        { input: [[[1, 3, 1], [1, 5, 1], [4, 2, 1]]], expected: 7 },
        { input: [[[1, 2, 3], [4, 5, 6]]], expected: 12 },
        { input: [[[5]]], expected: 5 },
      ],
    },
    homework: {
      title: 'Minimum Path Sum',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/minimum-path-sum/',
    },
    miniQuiz: [
      {
        id: 'dsa-d87-q1',
        question: 'If movement in all 4 directions (up, down, left, right) were allowed instead of only down/right, why would simple row-by-row DP fail?',
        options: [
          'Cycles and upward/leftward paths break topological order, requiring Dijkstra’s algorithm instead',
          'Because `min()` cannot handle 4 numbers',
          'Because grids must be square',
          'Row-by-row DP still works identically',
        ],
        correctIndex: 0,
        explanation: 'DP requires a DAG of dependencies; 4-directional weighted grids have cycles and are solved by Dijkstra.',
      },
      {
        id: 'dsa-d87-q2',
        question: 'What is the auxiliary space complexity of the 1D rolling-row `min_path_sum`?',
        options: ['O(1)', 'O(cols)', 'O(rows * cols)', 'O(rows + cols)'],
        correctIndex: 1,
        explanation: 'Storing only the current row requires `O(cols)` extra space without mutating the input `grid`.',
      },
    ],
  },
  {
    id: 'dsa-day-88',
    number: 88,
    title: 'DP - DP on Trees',
    stage: 'Phase 11: Dynamic Programming',
    duration: '30 min',
    summary: 'Solve postorder Tree DP (House Robber III) by returning `[with_root, without_root]` tuples from every subtree.',
    keyPoints: [
      'Postorder DFS aggregates child DP states up to the parent',
      'Returning `[with_root, without_root]` from each node in O(n) single pass',
      'If robbing `node`: `node.val + left[1] + right[1]` (must skip children)',
      'If skipping `node`: `max(left) + max(right)` (children may be robbed OR skipped)',
    ],
    codeSnippet: {
      label: 'Day 88 · House Robber III (Tree DP)',
      code: `def rob(root):
    def dfs(node):
        if not node:
            return (0, 0)
        left, right = dfs(node.left), dfs(node.right)
        with_root = node.val + left[1] + right[1]
        without_root = max(left) + max(right)
        return (with_root, without_root)
    return max(dfs(root))`,
    },
    practice: {
      title: 'House Robber III',
      prompt: 'Given a binary tree of house values in level-order array notation `tree`, return the maximum sum without robbing any two directly linked parent-child nodes.',
      example: 'rob_tree([3, 2, 3, None, 3, None, 1]) -> 7',
      fn: { py: 'rob_tree', js: 'robTree' },
      starter: {
        py: 'def rob_tree(tree):\n    # postorder Tree DP returning (with_node, without_node)\n    pass\n',
        js: 'function robTree(tree) {\n  // postorder Tree DP returning [withNode, withoutNode]\n}\n',
      },
      solution: {
        py: 'from collections import deque\n\ndef rob_tree(tree):\n    if not tree or tree[0] is None: return 0\n    class N:\n        def __init__(self, v): self.v, self.l, self.r = v, None, None\n    root = N(tree[0]); q = deque([root]); i = 1\n    while q and i < len(tree):\n        c = q.popleft()\n        if i < len(tree) and tree[i] is not None: c.l = N(tree[i]); q.append(c.l)\n        i += 1\n        if i < len(tree) and tree[i] is not None: c.r = N(tree[i]); q.append(c.r)\n        i += 1\n    def dfs(n):\n        if not n: return (0, 0)\n        l, r = dfs(n.l), dfs(n.r)\n        return (n.v + l[1] + r[1], max(l) + max(r))\n    return max(dfs(root))\n',
        js: 'function robTree(tree) {\n  if (!tree.length || tree[0] === null) return 0;\n  const root = { v: tree[0], l: null, r: null }, q = [root];\n  let i = 1;\n  while (q.length && i < tree.length) {\n    const c = q.shift();\n    if (i < tree.length && tree[i] !== null) { c.l = { v: tree[i], l: null, r: null }; q.push(c.l); }\n    i++;\n    if (i < tree.length && tree[i] !== null) { c.r = { v: tree[i], l: null, r: null }; q.push(c.r); }\n    i++;\n  }\n  const dfs = (n) => {\n    if (!n) return [0, 0];\n    const l = dfs(n.l), r = dfs(n.r);\n    return [n.v + l[1] + r[1], Math.max(...l) + Math.max(...r)];\n  };\n  return Math.max(...dfs(root));\n}\n',
      },
      tests: [
        { input: [[3, 2, 3, null, 3, null, 1]], expected: 7 },
        { input: [[3, 4, 5, 1, 3, null, 1]], expected: 9 },
        { input: [[4, 1, null, 2, null, 3]], expected: 7 },
      ],
    },
    homework: {
      title: 'House Robber III',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/house-robber-iii/',
    },
    miniQuiz: [
      {
        id: 'dsa-d88-q1',
        question: 'When `node` is NOT robbed in House Robber III, why is `without_root = max(left) + max(right)` rather than `left[0] + right[0]`?',
        options: [
          'Skipping `node` permits robbing a child OR skipping that child as well if skipping yields a higher sum (e.g., `[4, 1, null, 2, null, 3]`)',
          'Because `left[0]` is always 0',
          'To skip grandchildren',
          'Because trees have negative edges',
        ],
        correctIndex: 0,
        explanation: 'Not robbing the parent places zero restriction on its children—each child independently picks its optimal state `max(with, without)`.',
      },
      {
        id: 'dsa-d88-q2',
        question: 'What is the time complexity of the `(with_root, without_root)` Tree DP?',
        options: ['O(n)', 'O(n log n)', 'O(n^2)', 'O(2^n)'],
        correctIndex: 0,
        explanation: 'Every node is visited once in postorder with O(1) work per node.',
      },
    ],
  },
  {
    id: 'dsa-day-89',
    number: 89,
    title: 'DP - DP on Graphs',
    stage: 'Phase 11: Dynamic Programming',
    duration: '30 min',
    summary: 'Solve Longest Path in an implicit DAG (Longest Increasing Path in a Matrix) using DFS + memoization.',
    keyPoints: [
      'Strictly increasing edge rule (`matrix[nr][nc] > matrix[r][c]`) guarantees NO cycles (a DAG!)',
      'Because there are no cycles, memoized DFS never needs a separate `visiting` cycle guard',
      'Each cell `(r, c)` is computed once -> O(R * C) total time',
      'Generalizes to Longest Path in any DAG',
    ],
    codeSnippet: {
      label: 'Day 89 · Longest Increasing Path in a Matrix',
      code: `def longest_increasing_path(matrix):
    rows, cols = len(matrix), len(matrix[0])
    memo = {}
    def dfs(r, c):
        if (r, c) in memo: return memo[(r, c)]
        best = 1
        for dr, dc in [(-1,0),(1,0),(0,-1),(0,1)]:
            nr, nc = r + dr, c + dc
            if 0 <= nr < rows and 0 <= nc < cols and matrix[nr][nc] > matrix[r][c]:
                best = max(best, 1 + dfs(nr, nc))
        memo[(r, c)] = best
        return best
    return max(dfs(r, c) for r in range(rows) for c in range(cols))`,
    },
    practice: {
      title: 'Longest Increasing Path in a Matrix',
      prompt: 'Given an `m x n` integer `matrix`, return the length of the longest strictly increasing path moving in 4 cardinal directions.',
      example: 'longest_increasing_path([[9,9,4],[6,6,8],[2,1,1]]) -> 4',
      fn: { py: 'longest_increasing_path', js: 'longestIncreasingPath' },
      starter: {
        py: 'def longest_increasing_path(matrix):\n    # memoized DAG DFS\n    pass\n',
        js: 'function longestIncreasingPath(matrix) {\n  // memoized DAG DFS\n}\n',
      },
      solution: {
        py: 'def longest_increasing_path(matrix):\n    if not matrix or not matrix[0]: return 0\n    R, C = len(matrix), len(matrix[0])\n    memo = [[0] * C for _ in range(R)]\n    def dfs(r, c):\n        if memo[r][c]: return memo[r][c]\n        best = 1\n        for dr, dc in ((-1,0),(1,0),(0,-1),(0,1)):\n            nr, nc = r + dr, c + dc\n            if 0 <= nr < R and 0 <= nc < C and matrix[nr][nc] > matrix[r][c]:\n                best = max(best, 1 + dfs(nr, nc))\n        memo[r][c] = best\n        return best\n    return max(dfs(r, c) for r in range(R) for c in range(C))\n',
        js: 'function longestIncreasingPath(matrix) {\n  if (!matrix.length || !matrix[0].length) return 0;\n  const R = matrix.length, C = matrix[0].length;\n  const memo = Array.from({ length: R }, () => new Array(C).fill(0));\n  const dfs = (r, c) => {\n    if (memo[r][c]) return memo[r][c];\n    let best = 1;\n    for (const [dr, dc] of [[-1,0],[1,0],[0,-1],[0,1]]) {\n      const nr = r + dr, nc = c + dc;\n      if (nr >= 0 && nr < R && nc >= 0 && nc < C && matrix[nr][nc] > matrix[r][c]) {\n        best = Math.max(best, 1 + dfs(nr, nc));\n      }\n    }\n    return (memo[r][c] = best);\n  };\n  let ans = 0;\n  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) ans = Math.max(ans, dfs(r, c));\n  return ans;\n}\n',
      },
      tests: [
        { input: [[[9, 9, 4], [6, 6, 8], [2, 1, 1]]], expected: 4 },
        { input: [[[3, 4, 5], [3, 2, 6], [2, 2, 1]]], expected: 4 },
        { input: [[[1]]], expected: 1 },
      ],
    },
    homework: {
      title: 'Longest Increasing Path in a Matrix',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/longest-increasing-path-in-a-matrix/',
    },
    miniQuiz: [
      {
        id: 'dsa-d89-q1',
        question: 'Why don’t we need a `visited` path set during DFS in `longest_increasing_path`?',
        options: [
          'The strict inequality `next_val > curr_val` guarantees paths can never revisit an earlier cell (it forms a DAG)',
          'Because matrices are 2D',
          'Because `memo` handles cycles even when values decrease',
          'Because only right/down moves are allowed',
        ],
        correctIndex: 0,
        explanation: 'Strictly increasing transitions preclude cycles, making plain memoization safe and exact.',
      },
      {
        id: 'dsa-d89-q2',
        question: 'What is the time complexity of `longest_increasing_path` on an `R x C` matrix?',
        options: ['O(R * C)', 'O((R * C)^2)', 'O(2^(R+C))', 'O(R * C log(R * C))'],
        correctIndex: 0,
        explanation: 'Each cell’s DFS value is computed once and cached, checking 4 neighbors in O(1) per cell.',
      },
    ],
  },
  {
    id: 'dsa-day-90',
    number: 90,
    title: 'DP - Bitmask DP',
    stage: 'Phase 11: Dynamic Programming',
    duration: '30 min',
    summary: 'Compress subset state into an integer bitmask `(1 << n)` to solve Traveling Salesman / Hamiltonian path optimization.',
    keyPoints: [
      'Bitmask `mask` encodes visited vertex subset (`(mask >> i) & 1`)',
      'State `dp[mask][last]` = min cost to visit subset `mask` ending at `last`',
      'Transition: `new_mask = mask | (1 << nxt)` for unvisited `nxt`',
      'Reduces O(n!) brute force to O(n^2 * 2^n) for `n <= 20`',
    ],
    codeSnippet: {
      label: 'Day 90 · Bitmask DP (TSP)',
      code: `def tsp(dist):
    n = len(dist)
    dp = [[float('inf')] * n for _ in range(1 << n)]
    dp[1][0] = 0
    for mask in range(1 << n):
        for u in range(n):
            if dp[mask][u] == float('inf'): continue
            for v in range(n):
                if not (mask & (1 << v)):
                    nm = mask | (1 << v)
                    dp[nm][v] = min(dp[nm][v], dp[mask][u] + dist[u][v])
    full = (1 << n) - 1
    return min(dp[full][u] + dist[u][0] for u in range(n))`,
    },
    practice: {
      title: 'Traveling Salesman Minimum Tour (Bitmask DP)',
      prompt: 'Given an `n x n` distance matrix `dist` (`dist[i][j]` is cost from `i` to `j`), return the minimum cost to start at city `0`, visit every city once, and return to city `0`.',
      example: 'tsp([[0,10,15,20],[10,0,35,25],[15,35,0,30],[20,25,30,0]]) -> 80',
      fn: { py: 'tsp', js: 'tsp' },
      starter: {
        py: 'def tsp(dist):\n    # Bitmask DP over (mask, last_city)\n    pass\n',
        js: 'function tsp(dist) {\n  // Bitmask DP over (mask, lastCity)\n}\n',
      },
      solution: {
        py: 'def tsp(dist):\n    n = len(dist)\n    if n <= 1: return 0\n    INF = 10**15\n    dp = [[INF] * n for _ in range(1 << n)]\n    dp[1][0] = 0\n    for mask in range(1 << n):\n        for u in range(n):\n            if dp[mask][u] == INF: continue\n            for v in range(n):\n                if not (mask & (1 << v)):\n                    nm = mask | (1 << v)\n                    if dp[mask][u] + dist[u][v] < dp[nm][v]:\n                        dp[nm][v] = dp[mask][u] + dist[u][v]\n    full = (1 << n) - 1\n    return min(dp[full][u] + dist[u][0] for u in range(n))\n',
        js: 'function tsp(dist) {\n  const n = dist.length;\n  if (n <= 1) return 0;\n  const dp = Array.from({ length: 1 << n }, () => new Array(n).fill(Infinity));\n  dp[1][0] = 0;\n  for (let mask = 0; mask < (1 << n); mask++) {\n    for (let u = 0; u < n; u++) {\n      if (dp[mask][u] === Infinity) continue;\n      for (let v = 0; v < n; v++) if (!(mask & (1 << v))) {\n        const nm = mask | (1 << v);\n        if (dp[mask][u] + dist[u][v] < dp[nm][v]) dp[nm][v] = dp[mask][u] + dist[u][v];\n      }\n    }\n  }\n  const full = (1 << n) - 1;\n  let ans = Infinity;\n  for (let u = 0; u < n; u++) ans = Math.min(ans, dp[full][u] + dist[u][0]);\n  return ans;\n}\n',
      },
      tests: [
        { input: [[[0, 10, 15, 20], [10, 0, 35, 25], [15, 35, 0, 30], [20, 25, 30, 0]]], expected: 80 },
        { input: [[[0, 1, 10], [1, 0, 2], [10, 2, 0]]], expected: 13 },
        { input: [[[0]]], expected: 0 },
      ],
    },
    homework: {
      title: 'Travelling Salesman Problem',
      platform: 'GeeksforGeeks',
      url: 'https://practice.geeksforgeeks.org/problems/travelling-salesman-problem/0',
    },
    phaseQuiz: {
      slug: 'dsa-phase-10-13',
      label: 'Phase 10–13 Checkpoint Quiz',
    },
    miniQuiz: [
      {
        id: 'dsa-d90-q1',
        question: 'Why is Bitmask DP (`O(n^2 * 2^n)`) generally limited to `n <= 20`?',
        options: [
          '`2^20 = 1,048,576` masks is feasible in RAM/time, whereas `2^30` exceeds a billion states',
          'Python integers only have 20 bits',
          'Bitwise operators fail above 20',
          'Graphs cannot have > 20 nodes',
        ],
        correctIndex: 0,
        explanation: 'The `2^n` subset dimension grows exponentially, keeping `n` small (`<= 20`) in practice.',
      },
      {
        id: 'dsa-d90-q2',
        question: 'Which bitwise expression checks whether city `v` is ALREADY included in `mask`?',
        options: ['`mask | (1 << v)`', '`mask & (1 << v)`', '`mask ^ (1 << v)`', '`mask >> v`'],
        correctIndex: 1,
        explanation: '`mask & (1 << v)` is non-zero iff the `v`-th bit of `mask` is `1`.',
      },
    ],
  },
];
