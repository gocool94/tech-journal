import type { DsaDayLabMeta } from './labTypes';

export const labPart3: DsaDayLabMeta[] = [
  {
    day: 73,
    visualKind: 'dp-1d',
    defaultInput: '10',
    constraints: '0 <= n <= 45; F(0) = 0, F(1) = 1; target O(n) time, O(1) space',
    patternDetector: {
      question: 'Why does naive recursive fib(n) blow up to O(2^n) while DP runs in O(n)?',
      options: [
        'Naive recursion recomputes the exact same F(k) subtrees exponentially many times; caching or rolling state evaluates each k once',
        'Python forbids recursion deeper than 10 levels unless memoized',
        'Tabulation uses binary search internally to jump between states',
        'Memoization turns addition into bitwise shifts',
      ],
      correctIndex: 0,
      targetComplexity: 'O(n) time, O(1) space',
      invariant: 'Before iteration i, prev2 = F(i - 2) and prev1 = F(i - 1).',
    },
    bugHunt: {
      title: 'Simultaneous Rolling Update Trap',
      buggyCode: `def fib(n):
    if n <= 1:
        return n
    prev2, prev1 = 0, 1
    for _ in range(2, n + 1):
        prev2 = prev1
        prev1 = prev1 + prev2
    return prev1`,
      bugLine: 7,
      hint: 'Check what prev2 holds after line 6 overwrites it before line 7 runs.',
      fixSummary: 'Line 7 adds prev1 to the already-overwritten prev2 (which equals prev1), computing 2 * prev1; use tuple unpacking `prev2, prev1 = prev1, prev1 + prev2`.',
    },
    parsons: {
      prompt: 'Order the steps for space-optimized Fibonacci DP.',
      orderedLines: [
        'if n <= 1: return n',
        'prev2, prev1 = 0, 1',
        'for _ in range(2, n + 1):',
        '    prev2, prev1 = prev1, prev1 + prev2',
        'return prev1',
      ],
    },
    tradeoffs: {
      bruteForce: 'Plain recursion `fib(n-1) + fib(n-2)` takes O(2^n) time and O(n) call-stack space.',
      optimal: 'Rolling two-variable DP computes F(n) in O(n) time and O(1) auxiliary space (or O(log n) via matrix exponentiation).',
      edgeCases: ['n = 0 returning 0', 'n = 1 returning 1', 'Large n where recursion would hit stack depth without iteration'],
      interviewScript: 'I will start by noting overlapping subproblems in the call tree, then compress the 1D DP table down to two rolling variables for O(n) time and O(1) space.',
    },
    productionUseCase: {
      system: 'Exponential Backoff & Retry Schedulers',
      detail: 'Distributed job queues sometimes use Fibonacci backoff intervals instead of pure powers of two to spread retry storms smoothly using O(1) per-task state.',
    },
  },
  {
    day: 74,
    visualKind: 'dp-1d',
    defaultInput: '5',
    constraints: '1 <= n <= 45; steps allowed: 1 or 2',
    patternDetector: {
      question: 'Why do we sum `dp[i - 1] + dp[i - 2]` when counting ways to climb n stairs?',
      options: [
        'We need the shortest path, so adding sums step heights',
        'Every valid sequence ending at step i arrives via either a 1-step from i-1 or a 2-step from i-2, which are disjoint sets of paths',
        'Because step 2 is always taken last',
        'To avoid storing negative counts in the DP array',
      ],
      correctIndex: 1,
      targetComplexity: 'O(n) time, O(1) space',
      invariant: 'prev1 equals distinct ways to reach step i - 1 and prev2 equals ways to reach step i - 2.',
    },
    bugHunt: {
      title: 'Wrong Base Case for Step 2',
      buggyCode: `def climb_stairs(n):
    if n <= 2:
        return n
    prev2, prev1 = 0, 1
    for _ in range(3, n + 1):
        prev2, prev1 = prev1, prev1 + prev2
    return prev1`,
      bugLine: 4,
      hint: 'Trace n = 3: how many ways exist for step 1 and step 2?',
      fixSummary: 'Initializing `prev2, prev1 = 0, 1` gives F(2) = 1 instead of 2 ways for step 2; initialize `prev2, prev1 = 1, 2`.',
    },
    parsons: {
      prompt: 'Arrange the counting-ways DP for Climbing Stairs.',
      orderedLines: [
        'if n <= 2: return n',
        'a, b = 1, 2',
        'for _ in range(3, n + 1):',
        '    a, b = b, a + b',
        'return b',
      ],
    },
    tradeoffs: {
      bruteForce: 'DFS branching on +1 and +2 choices takes O(2^n) time.',
      optimal: 'Bottom-up rolling DP runs in O(n) time and O(1) space.',
      edgeCases: ['n = 1 (1 way)', 'n = 2 (2 ways: 1+1 or 2)', 'Generalizing to k step sizes shifts transition to sum of last k states'],
      interviewScript: 'Step i can only be entered from i-1 or i-2, so the count satisfies dp[i] = dp[i-1] + dp[i-2] with base cases dp[1]=1, dp[2]=2.',
    },
    productionUseCase: {
      system: 'Tokenization & Segmentation Counters',
      detail: 'Estimating the number of valid fixed-width packet or chunk partitions across a byte stream uses the exact same additive predecessor recurrence.',
    },
  },
  {
    day: 75,
    visualKind: 'dp-1d',
    defaultInput: '[2, 7, 9, 3, 1]',
    constraints: '1 <= len(nums) <= 100; 0 <= nums[i] <= 400; no two adjacent elements',
    patternDetector: {
      question: 'At house i in House Robber, what two choices define the optimal substructure?',
      options: [
        'Sort nums first or take every even index',
        'Always pick the larger of nums[i] and nums[i-1]',
        'Rob house i and add to best up to i-2 (`prev2 + nums[i]`), OR skip house i and keep best up to i-1 (`prev1`)',
        'Use a sliding window of size 2',
      ],
      correctIndex: 2,
      targetComplexity: 'O(n) time, O(1) space',
      invariant: 'After processing index i, prev1 is the max loot achievable from nums[0..i] without adjacent picks.',
    },
    bugHunt: {
      title: 'Missing Skip Transition',
      buggyCode: `def rob(nums):
    prev2, prev1 = 0, 0
    for num in nums:
        take = prev2 + num
        prev2 = prev1
        prev1 = take
    return prev1`,
      bugLine: 6,
      hint: 'What if robbing the current house yields less than skipping it (e.g., [2, 1, 1, 2])?',
      fixSummary: 'Line 6 unconditionally sets `prev1 = take` instead of `max(take, prev1)`, forcing alternating parity picks instead of allowing consecutive skips.',
    },
    parsons: {
      prompt: 'Order the include/exclude DP loop for House Robber.',
      orderedLines: [
        'prev2, prev1 = 0, 0',
        'for num in nums:',
        '    cur = max(prev2 + num, prev1)',
        '    prev2, prev1 = prev1, cur',
        'return prev1',
      ],
    },
    tradeoffs: {
      bruteForce: 'Backtracking rob/skip decisions explores O(2^n) subsets.',
      optimal: 'Single linear pass tracking `prev2` and `prev1` achieves O(n) time and O(1) space.',
      edgeCases: ['Empty array -> 0', 'Single house [5] -> 5', 'Two consecutive skips needed, e.g. [2, 1, 1, 2] -> 4'],
      interviewScript: 'Greedy parity (odd vs even indices) fails on [2, 1, 1, 2]. Instead, dp[i] = max(dp[i-2] + nums[i], dp[i-1]) captures both taking and skipping.',
    },
    productionUseCase: {
      system: 'Ad Slot Placement Under Cooldown Constraints',
      detail: 'Selecting non-adjacent high-revenue ad slots or feed promotions along a timeline without back-to-back fatigue directly models maximum-weight independent set on a path.',
    },
  },
  {
    day: 76,
    visualKind: 'dp-1d',
    defaultInput: '[1, 5, 11, 5]',
    constraints: '1 <= len(nums) <= 200; 1 <= nums[i] <= 100',
    patternDetector: {
      question: 'Why must the 1D inner capacity loop iterate BACKWARD in 0/1 Knapsack (`can_partition`)?',
      options: [
        'Backward iteration sorts the subset sums automatically',
        'Forward iteration skips odd sums',
        'Python lists mutate faster from the back',
        'Iterating backward ensures `dp[j - num]` still reflects the previous item row so each number is used at most once',
      ],
      correctIndex: 3,
      targetComplexity: 'O(n * target) time, O(target) space',
      invariant: 'Before updating capacity j for item num, dp[k] for k < j still reflects subsets using only prior items.',
    },
    bugHunt: {
      title: 'Forward Loop Turns 0/1 into Unbounded Knapsack',
      buggyCode: `def can_partition(nums):
    total = sum(nums)
    if total % 2 != 0: return False
    target = total // 2
    dp = [False] * (target + 1)
    dp[0] = True
    for num in nums:
        for j in range(num, target + 1):
            dp[j] = dp[j] or dp[j - num]
    return dp[target]`,
      bugLine: 8,
      hint: 'Trace nums = [1, 5] with target = 3: what happens if j goes forward?',
      fixSummary: 'Iterating `range(num, target + 1)` forward reuses `num` multiple times in the same pass; change line 8 to `range(target, num - 1, -1)`.',
    },
    parsons: {
      prompt: 'Order the 0/1 Knapsack steps for Partition Equal Subset Sum.',
      orderedLines: [
        'total = sum(nums)',
        'if total % 2 != 0: return False',
        'target = total // 2',
        'dp = [False] * (target + 1); dp[0] = True',
        'for num in nums: for j in range(target, num - 1, -1): dp[j] = dp[j] or dp[j - num]',
        'return dp[target]',
      ],
    },
    tradeoffs: {
      bruteForce: 'Enumerating all 2^n subsets to check if any sums to total/2 takes O(2^n) time.',
      optimal: '1D 0/1 Knapsack boolean DP runs in O(n * target) time and O(target) space (with early exit on odd total).',
      edgeCases: ['Odd total sum immediately False', 'Single element [4] -> False', 'Element larger than target (range is empty, safe)'],
      interviewScript: 'This reduces to 0/1 Subset Sum for target = sum(nums) // 2. I use a 1D boolean array and iterate capacity backward so each element is considered at most once.',
    },
    productionUseCase: {
      system: 'Two-Shard Load & Storage Balancing',
      detail: 'Checking whether discrete tenant workloads or disk partitions can be split evenly across two identical server racks maps directly to balanced 0/1 subset partitioning.',
    },
  },
  {
    day: 77,
    visualKind: 'dp-1d',
    defaultInput: 'amount=5, coins=[1, 2, 5]',
    constraints: '1 <= len(coins) <= 300; 0 <= amount <= 5000',
    patternDetector: {
      question: 'In Coin Change II, why is `for coin in coins:` placed as the OUTER loop instead of `for i in range(1, amount + 1):`?',
      options: [
        'Putting coins on the outside fixes coin ordering so combinations like 1+2 and 2+1 are counted once instead of as distinct permutations',
        'Putting coins on the outside makes the complexity O(amount)',
        'Because dp[0] must be reset for every coin',
        'Because inner coin loops cannot read dp[i - coin]',
      ],
      correctIndex: 0,
      targetComplexity: 'O(len(coins) * amount) time, O(amount) space',
      invariant: 'After outer iteration for coin c, dp[i] holds the number of unordered combinations summing to i using coins processed so far.',
    },
    bugHunt: {
      title: 'Missing Base Case dp[0] = 1',
      buggyCode: `def change(amount, coins):
    dp = [0] * (amount + 1)
    for coin in coins:
        for i in range(coin, amount + 1):
            dp[i] += dp[i - coin]
    return dp[amount]`,
      bugLine: 2,
      hint: 'When `i == coin`, what value does `dp[i - coin]` (`dp[0]`) contribute?',
      fixSummary: 'Without `dp[0] = 1` after line 2, every `dp[i]` remains 0 forever; initialize `dp[0] = 1` to represent the 1 empty way to form amount 0.',
    },
    parsons: {
      prompt: 'Order the Unbounded Knapsack combination-counting steps.',
      orderedLines: [
        'dp = [0] * (amount + 1)',
        'dp[0] = 1',
        'for coin in coins:',
        '    for i in range(coin, amount + 1):',
        '        dp[i] += dp[i - coin]',
        'return dp[amount]',
      ],
    },
    tradeoffs: {
      bruteForce: 'Recursive pick/skip with index takes exponential time without memoization.',
      optimal: 'Unbounded Knapsack with outer coin loop and forward inner amount loop runs in O(len(coins) * amount) time and O(amount) space.',
      edgeCases: ['amount = 0 returns 1 (empty combination)', 'coins = [2], amount = 3 returns 0', 'Large counts fit in 64-bit / Python arbitrary ints'],
      interviewScript: 'Because coin order does not matter, I iterate over coins in the outer loop and amounts forward in the inner loop—this enforces canonical coin order and allows unlimited reuse.',
    },
    productionUseCase: {
      system: 'Payment Denomination & Voucher Settlement',
      detail: 'Computing distinct ways to fulfill a billing amount using a fixed catalog of gift card or coupon denominations relies on unbounded combination DP.',
    },
  },
  {
    day: 78,
    visualKind: 'dp-1d',
    defaultInput: 'coins=[1, 2, 5], amount=11',
    constraints: '1 <= len(coins) <= 12; 0 <= amount <= 10^4',
    patternDetector: {
      question: 'Why does a Greedy strategy (always taking the largest coin <= remaining) fail on Coin Change?',
      options: [
        'Greedy takes O(amount^2) time',
        'On coins=[1, 3, 4] and amount=6, greedy picks 4+1+1 (3 coins) while optimal DP picks 3+3 (2 coins)',
        'Greedy cannot handle coin 1',
        'Greedy only works when coins are unsorted',
      ],
      correctIndex: 1,
      targetComplexity: 'O(amount * len(coins)) time, O(amount) space',
      invariant: 'dp[i] stores the minimum number of coins required to make exact sum i, or sentinel inf if unreachable.',
    },
    bugHunt: {
      title: 'Zero Initialization Breaks min() Transition',
      buggyCode: `def coin_change(coins, amount):
    dp = [0] * (amount + 1)
    for coin in coins:
        for i in range(coin, amount + 1):
            dp[i] = min(dp[i], dp[i - coin] + 1)
    return dp[amount]`,
      bugLine: 2,
      hint: 'What will `min(0, dp[i - coin] + 1)` always return if `dp` starts filled with `0`?',
      fixSummary: 'Initializing `dp` to 0 causes `min(dp[i], ...)` to stay 0 for all amounts; initialize `dp = [float("inf")] * (amount + 1)` with `dp[0] = 0`, and return `-1` if still inf.',
    },
    parsons: {
      prompt: 'Order the bottom-up Minimum Coin Change DP steps.',
      orderedLines: [
        'dp = [amount + 1] * (amount + 1)',
        'dp[0] = 0',
        'for coin in coins:',
        '    for i in range(coin, amount + 1):',
        '        dp[i] = min(dp[i], dp[i - coin] + 1)',
        'return dp[amount] if dp[amount] <= amount else -1',
      ],
    },
    tradeoffs: {
      bruteForce: 'DFS trying all coin branches at each remaining amount is exponential in amount/min_coin.',
      optimal: 'Bottom-up DP (or BFS from 0 to amount) finds minimum coins in O(amount * len(coins)) time and O(amount) space.',
      edgeCases: ['amount = 0 -> 0 coins', 'Impossible target e.g. coins=[2], amount=3 -> -1', 'Non-canonical coins like [1, 3, 4] for 6 -> 2'],
      interviewScript: 'Since greedy fails on non-canonical denominations like [1, 3, 4], I initialize dp[0]=0 and all other states to amount+1, then relax dp[i] = min(dp[i], dp[i-coin] + 1).',
    },
    productionUseCase: {
      system: 'ATM Cash Dispenser & Pack-Size Fulfillment',
      detail: 'Warehouse automated pickers and currency dispensers minimize physical bill/box count for an order total using minimum-coin DP.',
    },
  },
  {
    day: 79,
    visualKind: 'dp-2d',
    defaultInput: 'abcde | ace',
    constraints: '1 <= len(text1), len(text2) <= 1000; lowercase English letters',
    patternDetector: {
      question: 'In Longest Common Subsequence, what happens when `text1[i - 1] != text2[j - 1]`?',
      options: [
        'We reset dp[i][j] to 0 because subsequences must be contiguous',
        'We add 1 to dp[i - 1][j - 1]',
        'At least one trailing character cannot be part of the LCS, so we take `max(dp[i - 1][j], dp[i][j - 1])`',
        'We advance both pointers simultaneously',
      ],
      correctIndex: 2,
      targetComplexity: 'O(m * n) time, O(min(m, n)) space',
      invariant: 'dp[i][j] holds the LCS length of prefixes text1[:i] and text2[:j].',
    },
    bugHunt: {
      title: 'Off-by-One Character Indexing in 2D LCS',
      buggyCode: `def lcs(text1, text2):
    m, n = len(text1), len(text2)
    dp = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if text1[i] == text2[j]:
                dp[i][j] = dp[i - 1][j - 1] + 1
            else:
                dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])
    return dp[m][n]`,
      bugLine: 6,
      hint: 'Check the bounds of `i` and `j` (`1..m`, `1..n`) vs 0-indexed strings.',
      fixSummary: '`dp` is 1-indexed for prefix lengths, so `text1[i]` and `text2[j]` raise IndexError at `i == m` or `j == n`; compare `text1[i - 1] == text2[j - 1]`.',
    },
    parsons: {
      prompt: 'Order the 2D table DP steps for Longest Common Subsequence.',
      orderedLines: [
        'm, n = len(text1), len(text2)',
        'dp = [[0] * (n + 1) for _ in range(m + 1)]',
        'for i in range(1, m + 1):',
        '    for j in range(1, n + 1):',
        '        dp[i][j] = dp[i - 1][j - 1] + 1 if text1[i - 1] == text2[j - 1] else max(dp[i - 1][j], dp[i][j - 1])',
        'return dp[m][n]',
      ],
    },
    tradeoffs: {
      bruteForce: 'Generating all 2^m subsequences of text1 and checking each against text2 takes O(n * 2^m) time.',
      optimal: '2D prefix DP computes LCS in O(m * n) time; keeping two rolling rows reduces space to O(min(m, n)).',
      edgeCases: ['Disjoint alphabets -> 0', 'Identical strings -> len(text1)', 'Single-character strings'],
      interviewScript: 'I define dp[i][j] as the LCS of prefixes of lengths i and j. On a character match we extend the diagonal dp[i-1][j-1] + 1; on mismatch we take max(up, left).',
    },
    productionUseCase: {
      system: 'Git Diff & Code Review Line Alignment',
      detail: 'Version control diff engines (Myers / LCS) compute the longest common subsequence of file lines to highlight minimal insertions and deletions.',
    },
  },
  {
    day: 80,
    visualKind: 'binary-search',
    defaultInput: '[10, 9, 2, 5, 3, 7, 101, 18]',
    constraints: '1 <= len(nums) <= 2500; -10^4 <= nums[i] <= 10^4',
    patternDetector: {
      question: 'In O(n log n) Patience Sorting for strictly increasing LIS, why do we use `bisect_left` rather than `bisect_right`?',
      options: [
        'bisect_right only works on strings',
        'bisect_left returns the leftmost index >= num so equal values overwrite an existing tail instead of extending length',
        'bisect_left sorts the tails array in descending order',
        'Using bisect_left reduces time complexity to O(n)',
      ],
      correctIndex: 1,
      targetComplexity: 'O(n log n) time, O(n) space',
      invariant: 'tails[k] always holds the smallest possible ending value of any strictly increasing subsequence of length k + 1 seen so far.',
    },
    bugHunt: {
      title: 'bisect_right Breaks Strict Inequality on Duplicates',
      buggyCode: `import bisect
def length_of_lis(nums):
    tails = []
    for num in nums:
        idx = bisect.bisect_right(tails, num)
        if idx == len(tails):
            tails.append(num)
        else:
            tails[idx] = num
    return len(tails)`,
      bugLine: 5,
      hint: 'Trace input `[7, 7, 7]` with `bisect_right`: where does the second `7` get placed?',
      fixSummary: '`bisect_right` places duplicate `7` after existing `7`, turning `[7, 7, 7]` into length 3; use `bisect.bisect_left(tails, num)` for strictly increasing.',
    },
    parsons: {
      prompt: 'Arrange the O(n log n) Patience Sorting algorithm for LIS.',
      orderedLines: [
        'tails = []',
        'for num in nums:',
        '    idx = bisect.bisect_left(tails, num)',
        '    if idx == len(tails): tails.append(num)',
        '    else: tails[idx] = num',
        'return len(tails)',
      ],
    },
    tradeoffs: {
      bruteForce: 'Classic O(n^2) DP checks all j < i where nums[j] < nums[i] to update dp[i].',
      optimal: 'Maintaining sorted minimum `tails` per length with binary search achieves O(n log n) time and O(n) space.',
      edgeCases: ['All equal elements [7, 7, 7] -> 1', 'Strictly decreasing array -> 1', 'Negative integers'],
      interviewScript: 'We can improve the standard O(n^2) DP to O(n log n) by maintaining `tails[k]`, the minimum tail of an LIS of length k+1, which is strictly increasing and searchable via bisect_left.',
    },
    productionUseCase: {
      system: 'Packet Sequence & Version Stream Reconciliation',
      detail: 'Finding the largest in-order subset of out-of-order telemetry timestamps or frame IDs with minimal discards reduces directly to LIS.',
    },
  },
  {
    day: 81,
    visualKind: 'dp-2d',
    defaultInput: 'horse | ros',
    constraints: '0 <= len(word1), len(word2) <= 500',
    patternDetector: {
      question: 'In Edit Distance (`dp[i][j]`), what do the three recursive transitions `dp[i-1][j]`, `dp[i][j-1]`, and `dp[i-1][j-1]` correspond to when `word1[i-1] != word2[j-1]`?',
      options: [
        'Swap, reverse, and split',
        'Append, clear, and compare',
        'Delete from word1, insert into word1, and replace word1[i-1] with word2[j-1]',
        'Skip, duplicate, and shift',
      ],
      correctIndex: 2,
      targetComplexity: 'O(m * n) time, O(m * n) space (compressible to O(n))',
      invariant: 'dp[i][j] equals the minimum edit operations to transform word1[:i] into word2[:j].',
    },
    bugHunt: {
      title: 'Missing Empty-String Base Cases',
      buggyCode: `def min_distance(word1, word2):
    m, n = len(word1), len(word2)
    dp = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if word1[i - 1] == word2[j - 1]:
                dp[i][j] = dp[i - 1][j - 1]
            else:
                dp[i][j] = 1 + min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1])
    return dp[m][n]`,
      bugLine: 3,
      hint: 'What is `dp[i][0]` and `dp[0][j]` if you leave row 0 and col 0 as all zeros?',
      fixSummary: 'Leaving `dp[i][0] = 0` and `dp[0][j] = 0` claims converting any prefix to/from `""` is free; initialize `dp[i][0] = i` and `dp[0][j] = j` right after line 3.',
    },
    parsons: {
      prompt: 'Order the Levenshtein Edit Distance DP steps.',
      orderedLines: [
        'm, n = len(word1), len(word2)',
        'dp = [[0] * (n + 1) for _ in range(m + 1)]',
        'for i in range(m + 1): dp[i][0] = i; for j in range(n + 1): dp[0][j] = j',
        'for i in range(1, m + 1):',
        '    for j in range(1, n + 1): dp[i][j] = dp[i-1][j-1] if word1[i-1] == word2[j-1] else 1 + min(dp[i-1][j], dp[i][j-1], dp[i-1][j-1])',
        'return dp[m][n]',
      ],
    },
    tradeoffs: {
      bruteForce: 'Unmemoized 3-way branching recursion explores O(3^(m+n)) edit paths.',
      optimal: 'Bottom-up 2D DP solves Edit Distance in O(m * n) time and O(n) space with rolling rows.',
      edgeCases: ['One or both strings empty -> len(non_empty)', 'Identical strings -> 0', 'Complete mismatch -> max(m, n)'],
      interviewScript: 'I define dp[i][j] as min edits for prefixes word1[:i] -> word2[:j]. Matching characters copy dp[i-1][j-1] for free; mismatches add 1 to min(delete, insert, replace).',
    },
    productionUseCase: {
      system: 'Spell Checkers & Fuzzy Search Autocomplete',
      detail: 'Search engines and IDE autocomplete rank typo corrections by Levenshtein edit distance against indexed dictionary terms.',
    },
  },
  {
    day: 82,
    visualKind: 'dp-2d',
    defaultInput: '[3, 1, 5, 8]',
    constraints: '1 <= len(nums) <= 300; 0 <= nums[i] <= 100',
    patternDetector: {
      question: 'Why does Burst Balloons choose which balloon `i` to burst LAST in open interval `(left, right)`?',
      options: [
        'Bursting last gives fewer coins than bursting first',
        'It avoids padding the array with 1s',
        'It reduces the problem from O(n^3) to O(n^2)',
        'When `i` bursts last, its neighbors are guaranteed to be fixed as `b[left]` and `b[right]`, keeping `(left, i)` and `(i, right)` independent',
      ],
      correctIndex: 3,
      targetComplexity: 'O(n^3) time, O(n^2) space',
      invariant: 'dp[left][right] stores the maximum coins obtainable by bursting all balloons strictly inside `(left, right)` while leaving `left` and `right` intact.',
    },
    bugHunt: {
      title: 'Wrong Interval Loop Order (Top-Down Row Order)',
      buggyCode: `def max_coins(nums):
    b = [1] + nums + [1]
    n = len(b)
    dp = [[0] * n for _ in range(n)]
    for left in range(n):
        for right in range(left + 2, n):
            for i in range(left + 1, right):
                dp[left][right] = max(dp[left][right],
                    b[left] * b[i] * b[right] + dp[left][i] + dp[i][right])
    return dp[0][n - 1]`,
      bugLine: 5,
      hint: 'When `left = 0, right = 4, i = 2`, has `dp[2][4]` been computed yet if `left` increases from 0?',
      fixSummary: 'Iterating `left` ascending reads uncomputed larger-`left` subintervals `dp[i][right]`; iterate by increasing interval `length` (`range(2, n)`) or `left` descending.',
    },
    parsons: {
      prompt: 'Order the Interval DP steps for Burst Balloons.',
      orderedLines: [
        'b = [1] + nums + [1]; n = len(b)',
        'dp = [[0] * n for _ in range(n)]',
        'for length in range(2, n):',
        '    for left in range(n - length):',
        '        right = left + length; dp[left][right] = max(b[left]*b[i]*b[right] + dp[left][i] + dp[i][right] for i in range(left + 1, right))',
        'return dp[0][n - 1]',
      ],
    },
    tradeoffs: {
      bruteForce: 'Trying all n! bursting permutations takes exponential O(n!) time.',
      optimal: 'Interval DP over `(left, right)` padded with virtual 1s runs in O(n^3) time and O(n^2) space.',
      edgeCases: ['Single balloon [7] -> 7', 'Zeros inside nums (still valid boundary multipliers)', 'Empty array -> 0'],
      interviewScript: 'Think backwards: picking the first balloon creates dependent neighbors, but picking the LAST balloon i in (left, right) locks its neighbors to b[left] and b[right] so subintervals decouple.',
    },
    productionUseCase: {
      system: 'SQL Query Join-Order Optimization',
      detail: 'Relational database planners use Matrix-Chain-style Interval DP to parenthesize multi-table joins and minimize intermediate row-count costs.',
    },
  },
  {
    day: 83,
    visualKind: 'dp-2d',
    defaultInput: 'babad',
    constraints: '1 <= len(s) <= 1000; alphanumeric ASCII characters',
    patternDetector: {
      question: 'Why must expand-around-center check BOTH `(i, i)` and `(i, i + 1)` for every index `i`?',
      options: [
        'Odd-length palindromes center on one character `(i, i)` while even-length palindromes center between two characters `(i, i + 1)`',
        'To check uppercase and lowercase characters separately',
        'Because `s[0]` cannot be an odd center',
        'To reduce O(n^2) time down to O(n)',
      ],
      correctIndex: 0,
      targetComplexity: 'O(n^2) time, O(1) auxiliary space',
      invariant: 'Before expanding, s[l+1 : r] after the while loop is always the maximal palindrome centered at that seed.',
    },
    bugHunt: {
      title: 'Missing Even-Length Center Expansion',
      buggyCode: `def longest_palindrome(s):
    start = end = 0
    def expand(l, r):
        while l >= 0 and r < len(s) and s[l] == s[r]: l -= 1; r += 1
        return l + 1, r - 1
    for i in range(len(s)):
        l, r = expand(i, i)
        if r - l > end - start:
            start, end = l, r
    return s[start:end + 1]`,
      bugLine: 7,
      hint: 'Test this code on `"cbbd"`: why does it return `"c"` instead of `"bb"`?',
      fixSummary: 'Line 7 only expands odd centers `(i, i)` and ignores even-length palindromes; check both `expand(i, i)` and `expand(i, i + 1)`.',
    },
    parsons: {
      prompt: 'Order the expand-around-center solution for Longest Palindromic Substring.',
      orderedLines: [
        'start = end = 0',
        'def expand(l, r): while l >= 0 and r < len(s) and s[l] == s[r]: l -= 1; r += 1; return l + 1, r - 1',
        'for i in range(len(s)):',
        '    for l, r in (expand(i, i), expand(i, i + 1)):',
        '        if r - l > end - start: start, end = l, r',
        'return s[start:end + 1]',
      ],
    },
    tradeoffs: {
      bruteForce: 'Checking every substring `[i..j]` for palindrome property takes O(n^3) time.',
      optimal: '2D palindrome DP takes O(n^2) time and O(n^2) space; expand-around-center keeps O(n^2) time with O(1) extra space (Manacher achieves O(n)).',
      edgeCases: ['Single char "a" -> "a"', 'Even palindrome "cbbd" -> "bb"', 'All identical characters "aaaa"'],
      interviewScript: 'Instead of an O(n^2) boolean DP table, expanding outward from all 2n - 1 centers (odd and even) achieves the same O(n^2) runtime in O(1) auxiliary space.',
    },
    productionUseCase: {
      system: 'DNA / Bioinformatics Palindromic Motif Detection',
      detail: 'Genomic sequence scanners detect inverted-repeat palindromic binding sites (restriction enzyme targets) across base-pair streams using center expansion.',
    },
  },
  {
    day: 84,
    visualKind: 'dp-1d',
    defaultInput: "s='leetcode', dict=['leet','code']",
    constraints: '1 <= len(s) <= 300; 1 <= len(word_dict) <= 1000',
    patternDetector: {
      question: 'In Word Break, why is checking `dp[j] and s[j:i] in word_set` superior to greedy prefix matching?',
      options: [
        'Greedy matching runs in O(n^3)',
        'A shorter prefix match can fail later while a longer prefix succeeds (e.g. "catsanddog" with "cat"/"cats"), so DP tracks ALL valid prefix cut points',
        'Hash sets cannot store words of different lengths',
        'Greedy fails only when word_dict is empty',
      ],
      correctIndex: 1,
      targetComplexity: 'O(n^2 * L) or O(n * max_word_len^2) time, O(n + W) space',
      invariant: 'dp[i] is True iff prefix s[:i] can be partitioned completely into dictionary words.',
    },
    bugHunt: {
      title: 'Missing break / Wrong Base Case in Word Break',
      buggyCode: `def word_break(s, word_dict):
    words = set(word_dict)
    dp = [False] * (len(s) + 1)
    for i in range(1, len(s) + 1):
        for j in range(i):
            if dp[j] and s[j:i] in words:
                dp[i] = True
                break
    return dp[len(s)]`,
      bugLine: 3,
      hint: 'When `j = 0`, what must `dp[0]` be for `s[0:i]` to mark `dp[i] = True`?',
      fixSummary: 'Without `dp[0] = True` after line 3, `dp[0]` stays `False` and no prefix can ever become `True`; add `dp[0] = True` to represent the valid empty prefix.',
    },
    parsons: {
      prompt: 'Order the prefix DP steps for Word Break.',
      orderedLines: [
        'words = set(word_dict)',
        'dp = [False] * (len(s) + 1); dp[0] = True',
        'for i in range(1, len(s) + 1):',
        '    for j in range(i):',
        '        if dp[j] and s[j:i] in words: dp[i] = True; break',
        'return dp[len(s)]',
      ],
    },
    tradeoffs: {
      bruteForce: 'Unmemoized backtracking over split points takes O(2^n) on strings like "aaaa...ab".',
      optimal: 'Boolean prefix DP with `set(word_dict)` (optionally bounded by max word length) runs in O(n^2) substring checks and O(n) DP space.',
      edgeCases: ['Reusing a dictionary word multiple times ("applepenapple")', 'Overlapping prefixes ("catsandog") -> False', 'Word longer than len(s)'],
      interviewScript: 'Greedy fails when a valid word prefix traps the remainder. Using dp[i] for s[:i] and testing all valid prior breaks dp[j] with O(1) set membership solves it cleanly.',
    },
    productionUseCase: {
      system: 'CJK Word Segmentation & URL Slug Splitting',
      detail: 'Search indexers segment unspaced compound strings (like German compounds, domain names, or unspaced Asian text) into valid lexicon tokens via prefix DP.',
    },
  },
  {
    day: 85,
    visualKind: 'dp-1d',
    defaultInput: '"226"',
    constraints: '1 <= len(s) <= 100; s contains only digits "0"-"9"',
    patternDetector: {
      question: 'In Decode Ways, what are the exact validity conditions for 1-digit and 2-digit transitions at index i?',
      options: [
        '1-digit always adds prev1; 2-digit adds prev2 if <= 99',
        '1-digit valid if s[i] is even; 2-digit valid if > 10',
        '1-digit valid if `s[i] != "0"`; 2-digit valid if `10 <= int(s[i-1:i+1]) <= 26`',
        'Only 2-digit numbers >= 20 are valid',
      ],
      correctIndex: 2,
      targetComplexity: 'O(n) time, O(1) space',
      invariant: 'After index i, prev1 is the count of valid decodings of prefix s[:i+1].',
    },
    bugHunt: {
      title: 'Allowing "06" as a Valid Two-Digit Code',
      buggyCode: `def num_decodings(s):
    if not s or s[0] == '0':
        return 0
    prev2, prev1 = 1, 1
    for i in range(1, len(s)):
        cur = prev1 if s[i] != '0' else 0
        if 1 <= int(s[i - 1:i + 1]) <= 26:
            cur += prev2
        prev2, prev1 = prev1, cur
    return prev1`,
      bugLine: 7,
      hint: 'What happens on `"106"` when `s[i-1:i+1]` is `"06"`?',
      fixSummary: '`int("06") == 6` satisfies `1 <= 6 <= 26`, erroneously decoding `"06"` as `"F"`; require `10 <= int(s[i - 1:i + 1]) <= 26`.',
    },
    parsons: {
      prompt: 'Order the O(1)-space DP steps for Decode Ways.',
      orderedLines: [
        'if not s or s[0] == "0": return 0',
        'prev2, prev1 = 1, 1',
        'for i in range(1, len(s)):',
        '    cur = prev1 if s[i] != "0" else 0',
        '    if 10 <= int(s[i - 1:i + 1]) <= 26: cur += prev2',
        '    prev2, prev1 = prev1, cur',
      ],
    },
    tradeoffs: {
      bruteForce: 'Branching 1-char vs 2-char recursion takes O(2^n) time.',
      optimal: 'Rolling 1D DP handles zero rules in a single O(n) pass with O(1) space.',
      edgeCases: ['Leading zero "06" -> 0', 'Unrecoverable "0" like "30" or "00" -> 0', '"10" and "20" -> 1 way (only 2-digit valid)'],
      interviewScript: 'This is Climbing Stairs with conditional transitions: single-digit works only when the digit is non-zero, and two-digit works only for 10 through 26.',
    },
    productionUseCase: {
      system: 'Ambiguous Protocol / Morse Code Decoding',
      detail: 'Counting valid interpretations of unframed variable-length numeric or telegraph payloads checks prefix validity with the same 1-char/2-char DP.',
    },
  },
  {
    day: 86,
    visualKind: 'dp-2d',
    defaultInput: '[[0,0,0],[0,1,0],[0,0,0]]',
    constraints: '1 <= m, n <= 100; grid[r][c] in {0, 1}; moves: right or down only',
    patternDetector: {
      question: 'In the 1D space-optimized Unique Paths II loop, what does `dp[j]` hold right before `dp[j] += dp[j - 1]` runs?',
      options: [
        'Always 0 until the last row',
        'The number of paths from the bottom-right corner',
        'The number of paths reaching the cell in the current row from the left',
        'The number of paths reaching the cell directly ABOVE `(row - 1, j)` from the previous row pass',
      ],
      correctIndex: 3,
      targetComplexity: 'O(m * n) time, O(n) space',
      invariant: 'During row r, dp[0..j-1] hold row r counts and dp[j..n-1] still hold row r-1 counts.',
    },
    bugHunt: {
      title: 'Forgetting to Zero Out Blocked Cell in 1D DP',
      buggyCode: `def unique_paths_with_obstacles(grid):
    cols = len(grid[0])
    dp = [0] * cols
    dp[0] = 1
    for row in grid:
        for j in range(cols):
            if row[j] == 0 and j > 0:
                dp[j] += dp[j - 1]
    return dp[-1]`,
      bugLine: 7,
      hint: 'What stays in `dp[j]` when `row[j] == 1` (an obstacle)?',
      fixSummary: 'Because `dp[j]` retains the previous row’s path count, skipping `row[j] == 1` lets paths pass straight through obstacles; explicitly set `dp[j] = 0` when `row[j] == 1`.',
    },
    parsons: {
      prompt: 'Arrange the 1D space-optimized Unique Paths II algorithm.',
      orderedLines: [
        'dp = [0] * len(grid[0]); dp[0] = 1',
        'for row in grid:',
        '    for j in range(len(row)):',
        '        if row[j] == 1: dp[j] = 0',
        '        elif j > 0: dp[j] += dp[j - 1]',
        'return dp[-1]',
      ],
    },
    tradeoffs: {
      bruteForce: 'DFS exploring right and down without memoization takes O(2^(m+n)) time.',
      optimal: '1D rolling-row grid DP computes path counts in O(m * n) time and O(n) space.',
      edgeCases: ['Start cell blocked `grid[0][0] == 1` -> 0', 'Destination blocked -> 0', '1x1 open grid -> 1'],
      interviewScript: 'Since moves only go right or down, we process row-by-row in a 1D array of width cols: obstacles reset dp[j] to 0, while open cells add dp[j-1] (left) to existing dp[j] (above).',
    },
    productionUseCase: {
      system: 'DAG Workflow & Warehouse Robot Routing',
      detail: 'Counting valid monotonic grid routes around blocked aisles or disabled network switches models combinatorial DAG path counting.',
    },
  },
  {
    day: 87,
    visualKind: 'dp-2d',
    defaultInput: '[[1,3,1],[1,5,1],[4,2,1]]',
    constraints: '1 <= m, n <= 200; 0 <= grid[i][j] <= 200',
    patternDetector: {
      question: 'Why does simple row-by-row DP work for 2-direction (down/right) Minimum Path Sum, whereas 4-direction movement requires Dijkstra?',
      options: [
        'Down/right moves form a DAG with topological order (row, col), whereas 4-direction moves introduce cycles',
        'min() cannot compare 4 values in Python',
        '4-direction grids always have negative edge weights',
        'Row-by-row DP works for 4 directions too if initialized to infinity',
      ],
      correctIndex: 0,
      targetComplexity: 'O(m * n) time, O(n) space',
      invariant: 'After updating dp[j] in row i, dp[j] equals the minimum path sum from (0, 0) to (i, j).',
    },
    bugHunt: {
      title: 'First-Row Bug Reading Uninitialized Column 0',
      buggyCode: `def min_path_sum(grid):
    rows, cols = len(grid), len(grid[0])
    dp = [0] * cols
    for i in range(rows):
        for j in range(cols):
            if i == 0 and j == 0:
                dp[j] = grid[0][0]
            else:
                dp[j] = min(dp[j], dp[j - 1]) + grid[i][j]
    return dp[-1]`,
      bugLine: 9,
      hint: 'In row `i = 0`, `dp[j]` is still `0` before being set—what does `min(0, dp[j - 1])` pick?',
      fixSummary: 'On row `i == 0` (`dp[j]` uninitialized 0) or col `j == 0` (`dp[j - 1]` wraps to `dp[-1]`), `min(dp[j], dp[j-1])` reads wrong neighbors; handle `i == 0` and `j == 0` borders explicitly.',
    },
    parsons: {
      prompt: 'Order the 1D rolling-row DP for Minimum Path Sum.',
      orderedLines: [
        'rows, cols = len(grid), len(grid[0]); dp = [0] * cols',
        'for i in range(rows):',
        '    for j in range(cols):',
        '        if i == 0 and j == 0: dp[j] = grid[0][0]',
        '        elif i == 0 or j == 0: dp[j] = (dp[j - 1] if i == 0 else dp[j]) + grid[i][j]',
        '        else: dp[j] = min(dp[j], dp[j - 1]) + grid[i][j]',
      ],
    },
    tradeoffs: {
      bruteForce: 'Recursively trying down and right paths without caching takes O(2^(m+n)) time.',
      optimal: 'Rolling 1D grid DP runs in O(m * n) time and O(n) extra space without mutating the input matrix.',
      edgeCases: ['1x1 grid -> grid[0][0]', 'Single row or single column matrix', 'Zero-cost cells along borders'],
      interviewScript: 'The grid edges form a DAG from top-left to bottom-right. Separating the top row and left column boundary cases avoids wrap-around bugs and lets us use O(cols) space.',
    },
    productionUseCase: {
      system: 'Seam Carving for Content-Aware Image Resizing',
      detail: 'Image editors compute minimum-energy vertical/horizontal seams across pixel importance matrices using top-down min-path-sum DP.',
    },
  },
  {
    day: 88,
    visualKind: 'tree-dfs',
    defaultInput: '[3, 2, 3, null, 3, null, 1]',
    constraints: '1 <= nodes <= 10^4; 0 <= node.val <= 10^4',
    patternDetector: {
      question: 'In House Robber III, why is `without_root` computed as `max(left) + max(right)` rather than `left[0] + right[0]`?',
      options: [
        'Because `left[0]` is always negative',
        'Skipping the parent places no restriction on its children—each child independently chooses whether robbing or skipping itself is optimal',
        'Because binary trees cannot have two robbed children',
        'To ensure O(n log n) time complexity',
      ],
      correctIndex: 1,
      targetComplexity: 'O(n) time, O(h) recursion stack space',
      invariant: 'dfs(node) returns a pair `(with_node, without_node)` representing the exact max loot in `node`’s subtree under both root decisions.',
    },
    bugHunt: {
      title: 'Forcing Child Robbery When Parent Is Skipped',
      buggyCode: `def rob(root):
    def dfs(node):
        if not node:
            return (0, 0)
        left, right = dfs(node.left), dfs(node.right)
        with_root = node.val + left[1] + right[1]
        without_root = left[0] + right[0]
        return (with_root, without_root)
    return max(dfs(root))`,
      bugLine: 7,
      hint: 'Test `[4, 1, null, 2, null, 3]`: if root `4` is robbed and `1` is skipped, can `2` ALSO be skipped to rob `3`?',
      fixSummary: 'Line 7 forces `without_root` to rob both children (`left[0] + right[0]`), missing cases where skipping two levels in a row yields more (`4 + 3 = 7`); use `max(left) + max(right)`.',
    },
    parsons: {
      prompt: 'Order the postorder Tree DP solution for House Robber III.',
      orderedLines: [
        'def dfs(node):',
        '    if not node: return (0, 0)',
        '    left, right = dfs(node.left), dfs(node.right)',
        '    with_root = node.val + left[1] + right[1]',
        '    without_root = max(left) + max(right)',
        '    return (with_root, without_root)',
      ],
    },
    tradeoffs: {
      bruteForce: 'Top-down recursion recomputing grandchildren without memoization visits overlapping subtrees exponentially.',
      optimal: 'Postorder DFS returning `(with_root, without_root)` visits every node once in O(n) time and O(h) stack space.',
      edgeCases: ['Empty tree -> 0', 'Skewed chain skipping two consecutive nodes [4, 1, null, 2, null, 3]', 'All zero values'],
      interviewScript: 'To avoid duplicate grandchild calls, each node returns a 2-tuple (rob_this, skip_this) from postorder DFS. Robbing forces skipping children, while skipping lets each child take max(rob, skip).',
    },
    productionUseCase: {
      system: 'Hierarchical Org-Chart Bonus & Alert Suppression',
      detail: 'Selecting maximum-impact representatives or alert targets across a reporting tree where direct manager-report pairs cannot both be triggered uses postorder Tree DP.',
    },
  },
  {
    day: 89,
    visualKind: 'dp-2d',
    defaultInput: '[[9,9,4],[6,6,8],[2,1,1]]',
    constraints: '1 <= m, n <= 200; 0 <= matrix[r][c] <= 2^31 - 1',
    patternDetector: {
      question: 'Why does `longest_increasing_path` NOT need a backtracking `visited` set during DFS?',
      options: [
        'Because grids are always square',
        'Because DFS only moves down and right',
        'Because the strict inequality `matrix[nr][nc] > matrix[r][c]` guarantees edges form a cycle-free DAG',
        'Because memoization automatically breaks cycles',
      ],
      correctIndex: 2,
      targetComplexity: 'O(R * C) time, O(R * C) space',
      invariant: 'Once cached, memo[r][c] stores the exact length of the longest strictly increasing path starting at cell (r, c).',
    },
    bugHunt: {
      title: 'Non-Strict Inequality Allows Infinite Equal-Value Cycle',
      buggyCode: `def longest_increasing_path(matrix):
    R, C = len(matrix), len(matrix[0]); memo = {}
    def dfs(r, c):
        if (r, c) in memo: return memo[(r, c)]
        best = 1
        for dr, dc in [(-1,0),(1,0),(0,-1),(0,1)]:
            nr, nc = r + dr, c + dc
            if 0 <= nr < R and 0 <= nc < C and matrix[nr][nc] >= matrix[r][c]: best = max(best, 1 + dfs(nr, nc))
        memo[(r, c)] = best; return best
    return max(dfs(r, c) for r in range(R) for c in range(C))`,
      bugLine: 8,
      hint: 'What happens when two adjacent cells have equal values like `[6, 6]`?',
      fixSummary: 'Using `>=` instead of `>` allows bouncing back and forth between equal neighbors before `memo` is populated, causing infinite recursion; use strict `>`.',
    },
    parsons: {
      prompt: 'Order the memoized DAG DFS for Longest Increasing Path in a Matrix.',
      orderedLines: [
        'R, C = len(matrix), len(matrix[0]); memo = {}',
        'def dfs(r, c):',
        '    if (r, c) in memo: return memo[(r, c)]',
        '    best = 1',
        '    for dr, dc in ((-1,0),(1,0),(0,-1),(0,1)): if 0 <= r+dr < R and 0 <= c+dc < C and matrix[r+dr][c+dc] > matrix[r][c]: best = max(best, 1 + dfs(r+dr, c+dc))',
        '    memo[(r, c)] = best; return best',
      ],
    },
    tradeoffs: {
      bruteForce: 'Running plain DFS from every cell without memoization takes O(4^(R*C)) in worst case.',
      optimal: 'DFS + memoization (or Kahn’s topological peel from local minima) visits each cell/edge once in O(R * C) time and space.',
      edgeCases: ['1x1 matrix -> 1', 'All equal elements -> 1', 'Snake-like increasing path of length R * C'],
      interviewScript: 'Because paths must be strictly increasing, values never revisit an ancestor—this implicit graph is a DAG, so plain memoized DFS computes every cell in O(R * C) total time.',
    },
    productionUseCase: {
      system: 'Terrain Water-Flow & Critical Path Scheduling',
      detail: 'Finding longest strictly downhill runoff paths in elevation DEM grids or longest critical-path latency in DAG build pipelines uses DAG DP.',
    },
  },
  {
    day: 90,
    visualKind: 'bit-ops',
    defaultInput: '[[0,10,15,20],[10,0,35,25],[15,35,0,30],[20,25,30,0]]',
    constraints: '1 <= n <= 16; n x n non-negative distance matrix',
    patternDetector: {
      question: 'In Bitmask DP for TSP, why do we iterate `mask` from `0` to `(1 << n) - 1` sequentially?',
      options: [
        'Because `mask` is always sorted by city distance',
        'To limit recursion depth to O(log n)',
        'Because DP requires every city to have degree 2',
        'Adding an unvisited city sets a bit (`mask | (1 << v) > mask`), so all prerequisite smaller subsets are already finalized',
      ],
      correctIndex: 3,
      targetComplexity: 'O(n^2 * 2^n) time, O(n * 2^n) space',
      invariant: 'dp[mask][u] holds the minimum cost path starting at city 0, visiting the exact subset `mask`, and ending at city u.',
    },
    bugHunt: {
      title: 'Missing Return Edge to Start City 0',
      buggyCode: `def tsp(dist):
    n = len(dist)
    dp = [[float('inf')] * n for _ in range(1 << n)]
    dp[1][0] = 0
    for mask in range(1 << n):
        for u in range(n):
            if dp[mask][u] == float('inf'): continue
            for v in range(n):
                if not (mask & (1 << v)): dp[mask | (1 << v)][v] = min(dp[mask | (1 << v)][v], dp[mask][u] + dist[u][v])
    return min(dp[(1 << n) - 1][u] for u in range(n))`,
      bugLine: 10,
      hint: 'TSP requires returning to city `0` after visiting all cities—what does line 10 compute instead?',
      fixSummary: 'Line 10 computes the shortest Hamiltonian path instead of a closed tour back to city `0`; add `+ dist[u][0]` inside `min(dp[(1 << n) - 1][u] + dist[u][0] for u in range(n))`.',
    },
    parsons: {
      prompt: 'Order the Held-Karp Bitmask DP steps for TSP.',
      orderedLines: [
        'dp = [[float("inf")] * n for _ in range(1 << n)]',
        'dp[1][0] = 0',
        'for mask in range(1 << n):',
        '    for u in range(n):',
        '        for v in range(n): if not (mask & (1 << v)): dp[mask | (1 << v)][v] = min(dp[mask | (1 << v)][v], dp[mask][u] + dist[u][v])',
        'return min(dp[(1 << n) - 1][u] + dist[u][0] for u in range(n))',
      ],
    },
    tradeoffs: {
      bruteForce: 'Checking all (n - 1)! city permutations is intractable beyond n = 11.',
      optimal: 'Held-Karp Bitmask DP collapses permutations sharing the same visited set and endpoint into O(n^2 * 2^n) time, handling up to n ≈ 18–20.',
      edgeCases: ['n = 1 -> 0', 'Asymmetric distance matrix `dist[u][v] != dist[v][u]`', 'Checking `mask & (1 << v)` with parentheses around bitshift'],
      interviewScript: 'The order of earlier cities does not affect future transitions—only the visited subset `mask` and current city `u` matter, cutting O(n!) down to O(n^2 * 2^n).',
    },
    productionUseCase: {
      system: 'Last-Mile Delivery & PCB Drill Path Optimization',
      detail: 'Small-batch courier routing, drone waypoint sequencing, and CNC drill-head tours optimize exact multi-stop loop costs via Bitmask DP.',
    },
  },
  {
    day: 91,
    visualKind: 'greedy-intervals',
    defaultInput: '[[1,2],[2,3],[3,4],[1,3]]',
    constraints: '1 <= len(intervals) <= 10^5; start < end; touching endpoints [1,2],[2,3] do not overlap',
    patternDetector: {
      question: 'Why does Activity Selection (`erase_overlap_intervals`) sort by END time (`x[1]`) instead of START time (`x[0]`)?',
      options: [
        'Choosing the interval that finishes earliest leaves the maximum remaining timeline capacity for subsequent intervals',
        'Sorting by start time takes O(n^2) time',
        'End times are always strictly positive',
        'Intervals sorted by start time cannot overlap',
      ],
      correctIndex: 0,
      targetComplexity: 'O(n log n) time, O(1) extra space (excluding sort)',
      invariant: 'prev_end is the minimum possible finish time after keeping the maximum number of non-overlapping intervals seen so far.',
    },
    bugHunt: {
      title: 'Sorting by Start Time Instead of End Time',
      buggyCode: `def erase_overlap_intervals(intervals):
    intervals.sort(key=lambda x: x[0])
    removals, prev_end = 0, float('-inf')
    for start, end in intervals:
        if start >= prev_end:
            prev_end = end
        else:
            removals += 1
    return removals`,
      bugLine: 2,
      hint: 'Test `[[1, 100], [2, 3], [4, 5]]`: what happens if `[1, 100]` is kept first?',
      fixSummary: 'Sorting by `x[0]` keeps `[1, 100]` and forces 2 removals instead of 1; sort by finish time `key=lambda x: x[1]`.',
    },
    parsons: {
      prompt: 'Order the greedy Activity Selection steps for Non-overlapping Intervals.',
      orderedLines: [
        'intervals.sort(key=lambda x: x[1])',
        'removals, prev_end = 0, float("-inf")',
        'for start, end in intervals:',
        '    if start >= prev_end: prev_end = end',
        '    else: removals += 1',
        'return removals',
      ],
    },
    tradeoffs: {
      bruteForce: 'Sorting by start + DP / LIS over non-overlapping intervals takes O(n^2) time.',
      optimal: 'Sorting by earliest finish time greedily keeps max compatible intervals in O(n log n) time and O(1) auxiliary space.',
      edgeCases: ['Touching intervals [1,2] and [2,3] are valid (`>=`)', 'Negative interval coordinates (use `-inf`, not `0`)', 'All identical intervals [[1,2],[1,2]]'],
      interviewScript: 'Maximizing kept intervals is equivalent to minimizing removals. By sorting by end time, picking the earliest-ending compatible interval never blocks any valid future choice.',
    },
    productionUseCase: {
      system: 'Conference Room & GPU Batch Job Scheduling',
      detail: 'Booking the maximum number of non-conflicting meetings or fixed-window compute reservations on a single machine uses earliest-finish-time greedy selection.',
    },
  },
  {
    day: 92,
    visualKind: 'greedy-intervals',
    defaultInput: '[[1,3],[2,6],[8,10],[15,18]]',
    constraints: '1 <= len(intervals) <= 10^4; intervals[i] = [start, end] with start <= end',
    patternDetector: {
      question: 'When merging `[1, 4]` and `[2, 3]`, why do we update `merged[-1][1] = max(merged[-1][1], e)` rather than `merged[-1][1] = e`?',
      options: [
        'Because `e` might be negative while `merged[-1][1]` is 0',
        'Because `[2, 3]` is nested inside `[1, 4]`; overwriting with `e` would shrink the merged interval end from 4 down to 3',
        'To keep merged intervals sorted by end time',
        'Because Python tuples are immutable',
      ],
      correctIndex: 1,
      targetComplexity: 'O(n log n) time, O(n) output space',
      invariant: 'After sorting by start, every interval in `merged` is disjoint and sorted, and `merged[-1]` has the largest start among processed intervals.',
    },
    bugHunt: {
      title: 'Overwriting End Without max() on Nested Interval',
      buggyCode: `def merge(intervals):
    intervals.sort(key=lambda x: x[0])
    merged = [intervals[0][:]]
    for s, e in intervals[1:]:
        if s <= merged[-1][1]:
            merged[-1][1] = e
        else:
            merged.append([s, e])
    return merged`,
      bugLine: 6,
      hint: 'Trace `[[1, 4], [2, 3]]` on line 6.',
      fixSummary: 'Directly assigning `merged[-1][1] = e` shrinks `[1, 4]` to `[1, 3]` when `[2, 3]` is contained inside it; use `max(merged[-1][1], e)`.',
    },
    parsons: {
      prompt: 'Order the steps for Merge Intervals.',
      orderedLines: [
        'intervals.sort(key=lambda x: x[0])',
        'merged = [intervals[0][:]]',
        'for s, e in intervals[1:]:',
        '    if s <= merged[-1][1]: merged[-1][1] = max(merged[-1][1], e)',
        '    else: merged.append([s, e])',
        'return merged',
      ],
    },
    tradeoffs: {
      bruteForce: 'Building an overlap graph and finding connected components takes O(n^2) time.',
      optimal: 'Sorting by start time ensures overlapping intervals sit adjacently, merging in a single O(n) sweep for O(n log n) total time.',
      edgeCases: ['Nested interval [[1,4],[2,3]] -> [[1,4]]', 'Touching boundary [[1,4],[4,5]] -> [[1,5]]', 'Single interval'],
      interviewScript: 'Unlike Activity Selection (sort by end), Merge Intervals sorts by start so any overlapping intervals appear consecutively and can be extended via max(last_end, cur_end).',
    },
    productionUseCase: {
      system: 'Calendar Free/Busy Coalescing & Disk Extent Compaction',
      detail: 'Calendar APIs and storage allocators merge overlapping busy blocks or contiguous byte ranges into minimal disjoint spans before rendering or I/O.',
    },
  },
  {
    day: 93,
    visualKind: 'heap',
    defaultInput: '[2, 4, 3]',
    constraints: '1 <= len(sticks) <= 10^4; 1 <= sticks[i] <= 10^4',
    patternDetector: {
      question: 'Why does repeatedly merging the two SMALLEST sticks via a min-heap minimize total connection cost?',
      options: [
        'Because `heapq` only supports min-heaps in Python',
        'Because merging the largest sticks first would require O(n^2) operations',
        'Early merged sums are re-added in every subsequent ancestor merge, so keeping small weights deepest in the merge tree minimizes weighted cost',
        'It only works when stick lengths are distinct',
      ],
      correctIndex: 2,
      targetComplexity: 'O(n log n) time, O(n) space',
      invariant: 'At every iteration, the min-heap contains all active stick components, and the two popped elements are the globally lightest pair.',
    },
    bugHunt: {
      title: 'Forgetting to Accumulate Merge Cost in Loop',
      buggyCode: `import heapq

def connect_sticks(sticks):
    h = sticks[:]
    heapq.heapify(h)
    cost = 0
    while len(h) > 1:
        pair = heapq.heappop(h) + heapq.heappop(h)
        heapq.heappush(h, pair)
    return cost`,
      bugLine: 8,
      hint: 'Look at `cost`: is `pair` ever added to the running total?',
      fixSummary: '`cost` stays 0 because `cost += pair` was omitted inside the `while` loop; accumulate `cost += pair` on every merge.',
    },
    parsons: {
      prompt: 'Order the Huffman-style min-heap merge steps for Connect Sticks.',
      orderedLines: [
        'if len(sticks) <= 1: return 0',
        'h = sticks[:]; heapq.heapify(h); cost = 0',
        'while len(h) > 1:',
        '    pair = heapq.heappop(h) + heapq.heappop(h)',
        '    cost += pair; heapq.heappush(h, pair)',
        'return cost',
      ],
    },
    tradeoffs: {
      bruteForce: 'Re-sorting the array after every merge takes O(n^2 log n) time.',
      optimal: 'Heapifying in O(n) and performing n - 1 pairs of pop/push takes O(n log n) time and O(n) space.',
      edgeCases: ['Single stick [5] -> 0 cost (no merges needed)', 'Empty list -> 0', 'Duplicate stick lengths'],
      interviewScript: 'This is identical to building an optimal Huffman tree: every merge contributes its sum again in later merges, so a min-heap greedily combines the two lightest nodes each step.',
    },
    productionUseCase: {
      system: 'Optimal File Merge & Huffman Compression Trees',
      detail: 'External multi-way merge planners and entropy coders (DEFLATE/gzip) combine smallest runs or symbol frequencies first to minimize total disk passes and bit-length.',
    },
  },
  {
    day: 94,
    visualKind: 'greedy-intervals',
    defaultInput: 'boxes=[[1,3],[2,2],[3,1]], truck=4',
    constraints: '1 <= len(box_types) <= 1000; 1 <= truck_size <= 10^6',
    patternDetector: {
      question: 'Why does Greedy work for Maximum Units on a Truck even though Fractional Knapsack splits items and 0/1 Knapsack cannot?',
      options: [
        'Because truck_size is always a multiple of box count',
        'Because box_types are already sorted by box count',
        'Because DP would give the wrong answer on integers',
        'Every individual box occupies exactly 1 unit of truck capacity, so taking partial counts of a box type acts identically to Fractional Knapsack',
      ],
      correctIndex: 3,
      targetComplexity: 'O(n log n) time, O(1) space (or O(n + U) with bucket sort)',
      invariant: 'Processed box types always have `units_per_box >=` any unprocessed box type.',
    },
    bugHunt: {
      title: 'Sorting by Number of Boxes Instead of Units per Box',
      buggyCode: `def maximum_units(box_types, truck_size):
    box_types.sort(key=lambda x: x[0], reverse=True)
    total = 0
    for boxes, units in box_types:
        if truck_size <= 0:
            break
        take = min(boxes, truck_size)
        total += take * units
        truck_size -= take
    return total`,
      bugLine: 2,
      hint: 'Each item is `[numberOfBoxes, unitsPerBox]`: which field represents value-per-slot?',
      fixSummary: 'Sorting by `x[0]` prioritizes box count rather than value density; sort descending by `x[1]` (`units_per_box`).',
    },
    parsons: {
      prompt: 'Order the greedy Fractional-Knapsack steps for Maximum Units on a Truck.',
      orderedLines: [
        'box_types.sort(key=lambda x: x[1], reverse=True); total = 0',
        'for boxes, units in box_types:',
        '    if truck_size <= 0: break',
        '    take = min(boxes, truck_size)',
        '    total += take * units; truck_size -= take',
        'return total',
      ],
    },
    tradeoffs: {
      bruteForce: 'Treating each box as a 0/1 item in DP takes O(sum(boxes) * truck_size) time and TLEs.',
      optimal: 'Sorting descending by `units_per_box` takes O(n log n) time (or O(n + max_units) via counting buckets) and O(1) extra space.',
      edgeCases: ['truck_size = 0 -> 0', 'truck_size larger than total boxes available', 'Multiple box types with equal units_per_box'],
      interviewScript: 'Since every box consumes 1 slot of truck_size, value-to-weight ratio is just units_per_box. Greedily loading highest-unit boxes first is provably optimal.',
    },
    productionUseCase: {
      system: 'Bandwidth-Bounded Ad & Cache Eviction Packing',
      detail: 'Filling fixed-slot response payloads or CDN edge slots with highest value-per-byte objects uses the exact same ratio-descending greedy fill.',
    },
  },
  {
    day: 95,
    visualKind: 'greedy-intervals',
    defaultInput: '[2, 3, 1, 1, 4]',
    constraints: '1 <= len(nums) <= 10^4; 0 <= nums[i] <= 1000; destination is guaranteed reachable',
    patternDetector: {
      question: 'In Jump Game II, why does the `for` loop stop at `len(nums) - 1` (excluding the final index)?',
      options: [
        'Once you reach `len(nums) - 1`, you have arrived; evaluating the last index when `i == current_end` would count an extra unneeded jump',
        'Because `nums[-1]` is always zero',
        'Because `i + nums[i]` would throw IndexError',
        'To skip the starting index 0',
      ],
      correctIndex: 0,
      targetComplexity: 'O(n) time, O(1) space',
      invariant: '`current_end` is the farthest index reachable in `jumps` jumps, and `farthest` is the farthest reachable in `jumps + 1`.',
    },
    bugHunt: {
      title: 'Off-by-One Loop Bound Counts Extra Jump at Goal',
      buggyCode: `def jump(nums):
    jumps = current_end = farthest = 0
    for i in range(len(nums)):
        farthest = max(farthest, i + nums[i])
        if i == current_end:
            jumps += 1
            current_end = farthest
    return jumps`,
      bugLine: 3,
      hint: 'Trace `nums = [0]` or `[2, 3, 1, 1, 4]` when `i` reaches `len(nums) - 1`.',
      fixSummary: 'Looping over `range(len(nums))` triggers `if i == current_end` at the destination (e.g. returning 1 for `[0]`); loop only over `range(len(nums) - 1)`.',
    },
    parsons: {
      prompt: 'Order the O(n) greedy BFS-layer algorithm for Jump Game II.',
      orderedLines: [
        'jumps = current_end = farthest = 0',
        'for i in range(len(nums) - 1):',
        '    farthest = max(farthest, i + nums[i])',
        '    if i == current_end:',
        '        jumps += 1; current_end = farthest',
        'return jumps',
      ],
    },
    tradeoffs: {
      bruteForce: 'Bottom-up DP checking all reachable `i + k` destinations runs in O(n^2) time.',
      optimal: 'Implicit greedy BFS-level tracking (`current_end`, `farthest`) solves Jump Game II in O(n) time and O(1) space.',
      edgeCases: ['Single element [0] -> 0 jumps', 'Zero inside array before `current_end` (still bypassed by earlier jump)', 'First element reaches or exceeds end'],
      interviewScript: 'Think of each jump as expanding a BFS range [prev_end + 1 .. current_end]. While scanning the current range I track `farthest`, and only increment `jumps` when hitting `current_end`.',
    },
    productionUseCase: {
      system: 'Wireless Relay Hop Minimization',
      detail: 'Computing minimum packet hops across linear broadcast stations with known transmission radii maps directly to greedy farthest-reach intervals.',
    },
  },
  {
    day: 96,
    visualKind: 'bit-ops',
    defaultInput: '[4, 1, 2, 1, 2]',
    constraints: '1 <= len(nums) <= 3 * 10^4; every element appears twice except one; O(1) space required',
    patternDetector: {
      question: 'Which algebraic property of XOR allows `single_number` to cancel all pairs regardless of array order?',
      options: [
        '`x & x == 0` and `x | 0 == x`',
        'XOR is commutative and associative with `x ^ x == 0` and `x ^ 0 == x`',
        'XOR always sorts equal elements adjacent to each other',
        'XOR only works for positive integers',
      ],
      correctIndex: 1,
      targetComplexity: 'O(n) time, O(1) space',
      invariant: 'After reading prefix nums[:i], `result` holds the XOR of all elements with odd frequency in that prefix.',
    },
    bugHunt: {
      title: 'Wrong Identity Initialization Breaks XOR Cancellation',
      buggyCode: `def single_number(nums):
    if not nums:
        return 0
    result = 1
    for num in nums:
        result ^= num
    return result`,
      bugLine: 4,
      hint: 'What is `1 ^ single` when `single = 4`?',
      fixSummary: 'The identity element for XOR is `0`, not `1`; initializing `result = 1` flips the least-significant bit of the final answer. Set `result = 0`.',
    },
    parsons: {
      prompt: 'Order the O(1)-space XOR steps for Single Number.',
      orderedLines: [
        'result = 0',
        'for num in nums:',
        '    result ^= num',
        'return result',
      ],
    },
    tradeoffs: {
      bruteForce: 'Sorting takes O(n log n) time; a frequency hash set takes O(n) time and O(n) extra space.',
      optimal: 'Single-pass XOR accumulation achieves O(n) time with strict O(1) extra space.',
      edgeCases: ['Negative numbers (two’s complement bits still cancel identically)', 'Single-element array [1] -> 1', 'Single element is 0'],
      interviewScript: 'Because XOR is commutative, associative, and self-inverse (`x ^ x = 0`), every pair cancels out in any order, leaving the unique element in O(n) time and O(1) space.',
    },
    productionUseCase: {
      system: 'RAID-5 Parity Recovery & Missing Packet Detection',
      detail: 'Storage arrays XOR stripes across drives so any single lost disk or packet can be reconstructed identically in O(1) memory overhead.',
    },
  },
  {
    day: 97,
    visualKind: 'bit-ops',
    defaultInput: '5',
    constraints: '0 <= n <= 10^5; target O(n) single pass without popcount loop per i',
    patternDetector: {
      question: 'Why does `res[i] = res[i >> 1] + (i & 1)` compute the exact popcount of `i` in O(1)?',
      options: [
        '`i >> 1` always divides i by 2 with zero remainder',
        '`i & 1` clears all bits except the sign bit',
        'Shifting right by 1 drops the LSB (whose popcount is already cached at `i >> 1 < i`), and `(i & 1)` adds back 1 iff the dropped LSB was 1',
        'Because popcount equals log2(i) + 1',
      ],
      correctIndex: 2,
      targetComplexity: 'O(n) time, O(n) output space',
      invariant: 'For every k < i, res[k] already stores the exact count of 1-bits in binary k.',
    },
    bugHunt: {
      title: 'Operator Precedence Bug Without Parentheses on (i & 1)',
      buggyCode: `def count_bits(n):
    if n == 0:
        return [0]
    result = [0] * (n + 1)
    for i in range(1, n + 1):
        result[i] = result[i >> 1] + i & 1
    return result`,
      bugLine: 6,
      hint: 'In Python, does `+` bind tighter than `&`?',
      fixSummary: '`+` has higher precedence than `&`, evaluating `(result[i >> 1] + i) & 1` and clamping every count to 0 or 1; wrap `(i & 1)` in parentheses.',
    },
    parsons: {
      prompt: 'Order the O(n) Bit-DP steps for Counting Bits.',
      orderedLines: [
        'result = [0] * (n + 1)',
        'for i in range(1, n + 1):',
        '    result[i] = result[i >> 1] + (i & 1)',
        'return result',
      ],
    },
    tradeoffs: {
      bruteForce: 'Counting bits per integer with `i & (i - 1)` takes O(n log n) total bit operations.',
      optimal: 'Bit-DP via `result[i >> 1] + (i & 1)` (or `result[i & (i - 1)] + 1`) computes all 0..n counts in strict O(n) time.',
      edgeCases: ['n = 0 -> [0]', 'Powers of 2 always evaluate to 1', 'Operator precedence of `+` vs `&`'],
      interviewScript: 'Every integer i shares all bits except its rightmost bit with `i >> 1`, which is strictly smaller and already computed, giving an O(n) linear DP.',
    },
    productionUseCase: {
      system: 'Bloom Filter & Bitmap Index Cardinality Estimation',
      detail: 'Columnar databases precompute popcount lookup tables across byte/word ranges to answer bitmap AND/OR cardinality queries at hardware speed.',
    },
  },
  {
    day: 98,
    visualKind: 'heap',
    defaultInput: '[[2,9,10],[3,7,15],[5,12,12],[15,20,10],[19,24,8]]',
    constraints: '1 <= len(buildings) <= 10^4; 0 <= L < R <= 2^31 - 1; 1 <= H <= 2^31 - 1',
    patternDetector: {
      question: 'Why are start events encoded with NEGATIVE height `(left, -height, right)` in Sweep Line Skyline?',
      options: [
        'Heaps in Python only store negative integers',
        'To discard buildings of height 0 automatically',
        'To sort right coordinates in descending order',
        'At shared x-coordinates, starts (`-h < 0`) process before ends (`0`), and taller starts process first so no spurious intermediate key points are emitted',
      ],
      correctIndex: 3,
      targetComplexity: 'O(n log n) time, O(n) space',
      invariant: 'After lazily popping expired buildings (`right <= x`), `-heap[0][0]` is the exact tallest active building covering `[x, next_x)`.',
    },
    bugHunt: {
      title: 'Strict `<` Instead of `<=` Fails to Evict Building Ending at x',
      buggyCode: `import heapq
def get_skyline(buildings):
    events = sorted([(l, -h, r) for l, r, h in buildings] + [(r, 0, 0) for _, r, _ in buildings])
    res, heap = [[0, 0]], [(0, float('inf'))]
    for x, nh, r in events:
        while heap[0][1] < x:
            heapq.heappop(heap)
        if nh != 0: heapq.heappush(heap, (nh, r))
        if -heap[0][0] != res[-1][1]: res.append([x, -heap[0][0]])
    return res[1:]`,
      bugLine: 6,
      hint: 'Buildings cover half-open intervals `[L, R)`: at `x == R`, is the building still active?',
      fixSummary: '`while heap[0][1] < x:` keeps a building whose right edge equals `x` inside the heap, suppressing the drop at `x = R`; use `heap[0][1] <= x`.',
    },
    parsons: {
      prompt: 'Order the Sweep Line + Lazy Max-Heap steps for The Skyline Problem.',
      orderedLines: [
        'events = sorted([(l, -h, r) for l, r, h in buildings] + [(r, 0, 0) for _, r, _ in buildings])',
        'res, heap = [[0, 0]], [(0, float("inf"))]',
        'for x, nh, r in events:',
        '    while heap[0][1] <= x: heapq.heappop(heap)',
        '    if nh != 0: heapq.heappush(heap, (nh, r))',
        '    if -heap[0][0] != res[-1][1]: res.append([x, -heap[0][0]])',
      ],
    },
    tradeoffs: {
      bruteForce: 'Scanning all n buildings at each of up to 2n critical x-coordinates takes O(n^2) time.',
      optimal: 'Event sorting + lazy-deletion max-heap sweeps all buildings in O(n log n) time and O(n) space.',
      edgeCases: ['Adjacent buildings with identical height [[0,2,3],[2,5,3]] -> [[0,3],[5,0]]', 'Multiple starts at same x', 'Same-x end and start'],
      interviewScript: 'We convert each [L, R, H] into start/end events, encode start heights negatively so tallest starts go first at ties, and lazily pop expired buildings from a max-heap.',
    },
    productionUseCase: {
      system: 'CPU / Memory Peak Utilization Timeline Aggregators',
      detail: 'Observability dashboards compute upper-envelope concurrency or peak memory envelopes across overlapping job spans using sweep-line heaps.',
    },
  },
  {
    day: 99,
    visualKind: 'hash-map',
    defaultInput: 'arr=[1,1,2,1,3,4], q=[[0,3],[1,4],[2,5]]',
    constraints: '1 <= N, Q <= 10^5; offline static range queries (no point updates)',
    patternDetector: {
      question: 'What query ordering does Mo’s Algorithm use to bound total pointer movement to `O((N + Q) * sqrt(N))`?',
      options: [
        'Sort offline queries by `(left // block_size, right)` where `block_size ≈ sqrt(N)`',
        'Sort queries by query length `right - left`',
        'Sort the underlying array `arr` in ascending order',
        'Process queries strictly in reverse input order',
      ],
      correctIndex: 0,
      targetComplexity: 'O((N + Q) * sqrt(N)) time, O(N + Q) space',
      invariant: 'Window `[cl, cr]` holds exact frequencies and `distinct` count for `arr[cl..cr]` before answering each reordered query.',
    },
    bugHunt: {
      title: 'Overwriting ans[0] Instead of Original Query Index',
      buggyCode: `def range_distinct(arr, queries):
    bs = max(1, int(len(arr) ** 0.5))
    order = sorted(enumerate(queries), key=lambda q: (q[1][0] // bs, q[1][1]))
    freq, distinct, ans, cl, cr = {}, 0, [0] * len(queries), 0, -1
    for idx, (l, r) in order:
        while cr < r: cr += 1; freq[arr[cr]] = freq.get(arr[cr], 0) + 1; distinct += (freq[arr[cr]] == 1)
        while cl > l: cl -= 1; freq[arr[cl]] = freq.get(arr[cl], 0) + 1; distinct += (freq[arr[cl]] == 1)
        while cr > r: freq[arr[cr]] -= 1; distinct -= (freq[arr[cr]] == 0); cr -= 1
        ans[0] = distinct
    return ans`,
      bugLine: 9,
      hint: 'Check where each query answer is written after reordering queries by `(left // bs, right)`.',
      fixSummary: 'Line 9 writes to `ans[0]` instead of `ans[idx]` (and omits shrinking `cl < l`), overwriting index 0; advance `cl < l` too and write `ans[idx] = distinct`.',
    },
    parsons: {
      prompt: 'Order the Mo’s Algorithm query processing pipeline.',
      orderedLines: [
        'bs = max(1, int(len(arr) ** 0.5))',
        'order = sorted(enumerate(queries), key=lambda x: (x[1][0] // bs, x[1][1]))',
        'cl, cr, distinct, freq, ans = 0, -1, 0, {}, [0] * len(queries)',
        'for idx, (l, r) in order:',
        '    expand/shrink cl and cr to [l, r] updating freq and distinct',
        '    ans[idx] = distinct',
      ],
    },
    tradeoffs: {
      bruteForce: 'Scanning `set(arr[l:r+1])` per query takes O(N * Q) time.',
      optimal: 'Mo’s block-sorted offline window expands/shrinks pointers in O((N + Q) * sqrt(N)) time without complex persistent trees.',
      edgeCases: ['Empty queries list -> []', 'Single-element query [i, i]', 'Expanding before shrinking prevents invalid `cl > cr + 1` states'],
      interviewScript: 'When queries are offline and static, sorting by `(left // sqrt(N), right)` bounds right-pointer sweeps to O(N * sqrt(N)) and left-pointer steps to O(Q * sqrt(N)).',
    },
    productionUseCase: {
      system: 'Offline Log Window Unique-User Analytics',
      detail: 'Batch analytics jobs computing distinct visitors or quantiles across thousands of overlapping time-window slices use Mo’s query reordering to reuse sliding frequency tables.',
    },
  },
  {
    day: 100,
    visualKind: 'prefix-sum',
    defaultInput: "arr=[1,3,5,2,7], ops=[['query',1,4],['update',2,10]]",
    constraints: '1 <= len(arr) <= 10^5; point updates and range sum queries',
    patternDetector: {
      question: 'When `start_block == end_block` in a Sqrt Decomposition range query `[l, r]`, why must we scan `l..r` directly instead of running separate left/right loops?',
      options: [
        'Running both partial-block loops on the same block would scan `[l..r]` twice or cross bounds',
        'Because `blocks[sb]` is always zero',
        'Because updates only modify `arr` and not `blocks`',
        'To reduce query time from O(sqrt(n)) to O(1)',
      ],
      correctIndex: 0,
      targetComplexity: 'O(1) update, O(sqrt(n)) query, O(n) space',
      invariant: 'For every block b, `blocks[b]` always equals the exact sum of `arr[b*bs : (b+1)*bs]`.',
    },
    bugHunt: {
      title: 'Point Update Forgets Delta Adjustment on blocks[]',
      buggyCode: `class SqrtDecomposition:
    def __init__(self, arr):
        self.arr = arr[:]
        self.b = int(len(arr) ** 0.5) + 1
        self.blocks = [0] * (len(arr) // self.b + 1)
        for i, v in enumerate(arr): self.blocks[i // self.b] += v
    def update(self, idx, val):
        self.blocks[idx // self.b] += val
        self.arr[idx] = val`,
      bugLine: 8,
      hint: 'If `self.arr[idx]` previously held `5` and is updated to `10`, what should be added to `self.blocks[idx // self.b]`?',
      fixSummary: 'Line 8 adds `val` instead of `val - self.arr[idx]`, leaving the old value inside the block sum; update with `self.blocks[idx // self.b] += val - self.arr[idx]`.',
    },
    parsons: {
      prompt: 'Order the Sqrt Decomposition range query logic for `[l, r]`.',
      orderedLines: [
        'sb, eb = l // bs, r // bs',
        'if sb == eb: return sum(a[l:r + 1])',
        'tot = sum(a[l:(sb + 1) * bs])',
        'for b in range(sb + 1, eb): tot += blocks[b]',
        'tot += sum(a[eb * bs:r + 1])',
        'return tot',
      ],
    },
    tradeoffs: {
      bruteForce: 'Prefix sums give O(1) query but O(n) rebuild on updates; plain array gives O(1) update but O(n) query.',
      optimal: 'Sqrt Decomposition balances both to O(1) point update and O(sqrt(n)) range query in just ~15 lines (vs O(log n) for Segment Tree/BIT).',
      edgeCases: ['l and r inside the same block (`sb == eb`)', 'Single-element array `n = 1`', 'r at end of last partial block'],
      interviewScript: 'Splitting the array into blocks of size sqrt(n) lets point updates adjust one bucket in O(1), while queries sum at most two partial edge blocks plus full middle blocks in O(sqrt(n)).',
    },
    productionUseCase: {
      system: 'Time-Series Rollup Buckets & Telemetry Aggregation',
      detail: 'Metrics engines maintain pre-aggregated hourly/daily bucket totals alongside raw per-minute points so arbitrary date-range queries skip full raw scans.',
    },
  },
  {
    day: 101,
    visualKind: 'tree-dfs',
    defaultInput: "arr=[1,2,3], ops=[['update',0,1,10],['query',0,0,2]]",
    constraints: '1 <= len(arr) <= 10^5; versions 0..Q; target O(log n) time & new nodes per update',
    patternDetector: {
      question: 'Why must nodes in a Persistent Segment Tree never be mutated in-place after creation?',
      options: [
        'Python classes cannot modify attributes',
        'Mutating a shared node would silently alter every earlier version pointing to that subtree',
        'In-place mutation increases query complexity to O(n)',
        'Because leaves must stay sorted',
      ],
      correctIndex: 1,
      targetComplexity: 'O(log n) time & O(log n) space per update; O(log n) per query',
      invariant: 'Every historical `roots[v]` points to an immutable tree whose leaf values match version v.',
    },
    bugHunt: {
      title: 'Overwriting Existing Node Corrupts Historical Versions',
      buggyCode: `def update(node, left, right, idx, val):
    if left == right:
        node.val = val
        return node
    mid = (left + right) // 2
    if idx <= mid:
        lc, rc = update(node.left, left, mid, idx, val), node.right
    else:
        lc, rc = node.left, update(node.right, mid + 1, right, idx, val)
    return Node(lc.val + rc.val, lc, rc)`,
      bugLine: 3,
      hint: 'What happens to previous versions sharing the leaf at `idx` when line 3 executes?',
      fixSummary: 'Line 3 mutates `node.val` in-place on the leaf instead of returning a brand-new `Node(val)`, corrupting prior versions; return `Node(val)` directly.',
    },
    parsons: {
      prompt: 'Order the path-copying update steps for a Persistent Segment Tree.',
      orderedLines: [
        'if left == right: return Node(val)',
        'mid = (left + right) // 2',
        'if idx <= mid: lc, rc = update(node.left, left, mid, idx, val), node.right',
        'else: lc, rc = node.left, update(node.right, mid + 1, right, idx, val)',
        'return Node(lc.val + rc.val, lc, rc)',
      ],
    },
    tradeoffs: {
      bruteForce: 'Cloning the entire array or full segment tree on every update takes O(n) time and O(n) space per version.',
      optimal: 'Path copying allocates only the O(log n) nodes on the root-to-leaf path and shares all untouched subtrees.',
      edgeCases: ['Querying version 0 after later updates', 'Branching off an older version (`update(0, ...)`, then `update(0, ...)`)', 'Single-element array `n = 1`'],
      interviewScript: 'Instead of copying all 2n nodes per version, path copying clones only the O(log n) ancestors of the modified leaf and reuses the untouched sibling subtree pointers.',
    },
    productionUseCase: {
      system: 'Immutable Git Trees, Redux Time-Travel & Copy-on-Write DBs',
      detail: 'Git commit trees, functional collections (Clojure/Immutable.js), and MVCC database snapshots use structural path sharing to retain full version history cheaply.',
    },
  },
  {
    day: 102,
    visualKind: 'binary-search',
    defaultInput: 'abab',
    constraints: '1 <= len(s) <= 10^5; count distinct non-empty substrings',
    patternDetector: {
      question: 'In Kasai’s O(n) LCP construction, why does `k` only decrement by 1 (`if k: k -= 1`) when moving from suffix `i` to `i + 1`?',
      options: [
        'Suffixes are always sorted by length',
        'The sentinel `$` forces LCP to equal 1',
        'Dropping the first char from two suffixes sharing prefix length k leaves a common prefix of at least k - 1 with the next sorted suffix',
        'Because `k` is reset to 0 after every match',
      ],
      correctIndex: 2,
      targetComplexity: 'O(n log n) SA + O(n) Kasai LCP',
      invariant: 'At the start of suffix `i`, `k >= max(0, prev_lcp - 1)` is a guaranteed lower bound on LCP with `sa[rank[i] + 1]`.',
    },
    bugHunt: {
      title: 'Forgetting to Decrement k in Kasai’s Algorithm',
      buggyCode: `def build_lcp(s, sa):
    s = s + '$'; n = len(s); rank = [0] * n
    for i, pos in enumerate(sa): rank[pos] = i
    lcp, k = [0] * (n - 1), 0
    for i in range(n - 1):
        if rank[i] == n - 1: k = 0; continue
        j = sa[rank[i] + 1]
        while i + k < n and j + k < n and s[i + k] == s[j + k]: k += 1
        lcp[rank[i]] = k
    return lcp`,
      bugLine: 9,
      hint: 'Look at `k` after `lcp[rank[i]] = k`: does `k` shrink before moving to suffix `i + 1`?',
      fixSummary: 'Forgetting `if k: k -= 1` after line 9 keeps `k` artificially huge when advancing to suffix `i + 1`, skipping comparisons and giving wrong LCP values.',
    },
    parsons: {
      prompt: 'Order the Suffix Array + Kasai LCP distinct substring steps.',
      orderedLines: [
        't = s + "$"; n = len(t)',
        'sa = sorted(range(n), key=lambda i: t[i:])',
        'rank = [0] * n',
        'for i, p in enumerate(sa): rank[p] = i',
        'compute Kasai lcp_sum with `if k: k -= 1`',
        'return len(s) * (len(s) + 1) // 2 - lcp_sum',
      ],
    },
    tradeoffs: {
      bruteForce: 'Inserting all O(n^2) substrings into a hash set or Trie uses O(n^2) memory and time.',
      optimal: 'Suffix Array (prefix-doubling O(n log n) / O(n log^2 n)) + Kasai’s O(n) LCP counts distinct substrings in O(n) space via `n*(n+1)//2 - sum(lcp)`.',
      edgeCases: ['All identical characters "aaa" -> 3', 'All distinct characters "abc" -> 6', 'Empty string -> 0'],
      interviewScript: 'Every suffix contributes `n - sa[r]` substrings, of which `lcp[r-1]` duplicate prefixes of the previous suffix. Summing `n*(n+1)//2 - sum(lcp)` gives the exact distinct count.',
    },
    productionUseCase: {
      system: 'Full-Text Substring Indexing & Genome Read Alignment',
      detail: 'Bioinformatics aligners (BWA/FM-Index) and large-corpus regex engines index gigabyte texts using Suffix Arrays + LCP tables instead of memory-heavy suffix trees.',
    },
  },
  {
    day: 103,
    visualKind: 'tree-dfs',
    defaultInput: 'n=4, vals=[1,2,3,4], edges=[[0,1],[1,2],[1,3]]',
    constraints: '1 <= n <= 10^5; undirected tree rooted at 0; path sum queries [u, v]',
    patternDetector: {
      question: 'Why does any path `(a, b)` in an HLD-decomposed tree cross at most `O(log n)` light edges?',
      options: [
        'Every tree has height O(log n)',
        'Heavy chains contain at most 2 vertices',
        'Segment trees automatically rebalance the tree',
        'Crossing a light edge upward moves into a parent whose subtree is at least twice as large (`size >= 2 * child_size`), which can happen at most log2(n) times',
      ],
      correctIndex: 3,
      targetComplexity: 'O(n) build + O(log n) or O(log^2 n) per path query, O(n) space',
      invariant: 'In `decomp(u, h)`, visiting `heavy[u]` immediately after `u` assigns consecutive `pos[]` indices along every heavy chain.',
    },
    bugHunt: {
      title: 'Climbing the Shallower Chain Head Instead of Deeper One',
      buggyCode: `def query_path(head, depth, parent, pos, pref, a, b):
    s = 0
    while head[a] != head[b]:
        if depth[head[a]] < depth[head[b]]:
            a, b = b, a
        s += pref[pos[b] + 1] - pref[pos[head[b]]]
        b = parent[head[b]]
    if depth[a] > depth[b]: a, b = b, a
    return s + pref[pos[b] + 1] - pref[pos[a]]`,
      bugLine: 4,
      hint: 'Check which chain (`a` or `b`) is supposed to jump upward past the root or past the LCA.',
      fixSummary: 'Line 4 swaps so `head[b]` has the SMALLER depth, causing the shallower node to climb above the LCA; swap when `depth[head[a]] > depth[head[b]]` so `b` is always deeper.',
    },
    parsons: {
      prompt: 'Order the Heavy-Light Decomposition setup & path query steps.',
      orderedLines: [
        'Run DFS to compute parent[], depth[], subtree size[], and heavy[] child',
        'Decompose tree recursing on heavy[u] first to assign head[u] and contiguous pos[u]',
        'Build prefix sums or Segment Tree over flattened pos[] array',
        'while head[a] != head[b]:',
        '    ensure depth[head[b]] >= depth[head[a]], add chain [pos[head[b]]..pos[b]], jump b = parent[head[b]]',
        'Add final shared-chain segment [pos[a]..pos[b]] with depth[a] <= depth[b]',
      ],
    },
    tradeoffs: {
      bruteForce: 'Walking parent pointers from u and v per query takes O(n) on skewed trees.',
      optimal: 'HLD flattens heavy chains into contiguous segments, answering static/dynamic path queries in O(log n) / O(log^2 n) per query.',
      edgeCases: ['Single node tree `n = 1`', 'Query `(u, u)` where a == b', 'Line graph (becomes 1 single heavy chain)'],
      interviewScript: 'By recursing into the largest-subtree child first, every path splits into at most O(log n) contiguous array ranges, letting a prefix sum or segment tree answer path queries cleanly.',
    },
    productionUseCase: {
      system: 'Hierarchical Cost Rollups & Call-Tree Latency Queries',
      detail: 'Network routing analyzers and hierarchical budget aggregators query/update metrics along arbitrary node-to-node ancestor paths via HLD.',
    },
  },
  {
    day: 104,
    visualKind: 'tree-dfs',
    defaultInput: 'n=4, edges=[[0,1],[1,2],[1,3]]',
    constraints: '1 <= n <= 10^5; undirected tree; every component after centroid removal has size <= n // 2',
    patternDetector: {
      question: 'What is the maximum height of a Centroid Decomposition tree for ANY `n`-node tree (even a straight chain)?',
      options: [
        'O(log n), because each centroid removal shrinks every remaining component to size <= n // 2',
        'O(n) on a straight line',
        'O(sqrt(n)) on balanced binary trees',
        'O(n log n)',
      ],
      correctIndex: 0,
      targetComplexity: 'O(n) to find centroids (O(n log n) full decomposition), O(n) space',
      invariant: 'A node u is a centroid iff `max(sz[child] for child) <= n // 2` AND `n - sz[u] <= n // 2`.',
    },
    bugHunt: {
      title: 'Forgetting the Parent-Side Component Size Check',
      buggyCode: `def tree_centroids(n, edges):
    adj = [[] for _ in range(n)]; sz, cents = [0] * n, []
    for u, v in edges: adj[u].append(v); adj[v].append(u)
    def dfs(u, p):
        sz[u] = 1; ok = True
        for v in adj[u]:
            if v != p:
                dfs(v, u); sz[u] += sz[v]; ok &= (sz[v] <= n // 2)
        if ok: cents.append(u)
    dfs(0, -1); return sorted(cents)`,
      bugLine: 9,
      hint: 'What about the upward component `n - sz[u]` when `u` is near a leaf?',
      fixSummary: 'Line 9 skips checking `n - sz[u] <= n // 2`, falsely marking leaves and shallow nodes as centroids; check `if ok and n - sz[u] <= n // 2: cents.append(u)`.',
    },
    parsons: {
      prompt: 'Order the single-pass DFS steps to find all tree centroids.',
      orderedLines: [
        'sz[u] = 1; ok = True',
        'for v in adj[u]:',
        '    if v != p: dfs(v, u); sz[u] += sz[v]',
        '    if v != p and sz[v] > n // 2: ok = False',
        'if n - sz[u] > n // 2: ok = False',
        'if ok: cents.append(u)',
      ],
    },
    tradeoffs: {
      bruteForce: 'Recomputing connected component sizes after deleting each candidate node takes O(n^2) time.',
      optimal: 'One rooted DFS computes all subtree sizes and checks both downward children and upward `n - sz[u]` in O(n) time.',
      edgeCases: ['Even n with two centroids e.g. `n=2, [[0,1]] -> [0, 1]`', 'Single node `n = 1` -> [0]', 'Line graph of odd length'],
      interviewScript: 'Removing a centroid leaves every component with <= n // 2 nodes. One DFS tracks subtree sizes `sz[u]` and tests both child subtrees and the parent complement `n - sz[u]`.',
    },
    productionUseCase: {
      system: 'Tree-Structured Network Distance Oracles',
      detail: 'Hierarchical road-network and P2P overlay routers decompose graphs at centroids so any two nodes share a centroid ancestor within O(log n) hops for fast nearest-service queries.',
    },
  },
  {
    day: 105,
    visualKind: 'prefix-sum',
    defaultInput: 'nums=[1, 1, 1], k=2',
    constraints: '1 <= len(nums) <= 2 * 10^4; -1000 <= nums[i] <= 1000; -10^7 <= k <= 10^7',
    patternDetector: {
      question: 'Why does Sliding Window fail on Subarray Sum Equals K (`nums` may contain negatives), requiring Prefix Sum + Hash Map?',
      options: [
        'Sliding window takes O(n^2) time on sorted arrays',
        'Negative elements break window monotonicity—shrinking from the left can INCREASE the sum instead of decreasing it',
        'Hash maps cannot store prefix sums of positive numbers',
        'Sliding window only works when k == 0',
      ],
      correctIndex: 1,
      targetComplexity: 'O(n) time, O(n) space',
      invariant: '`seen[s]` stores how many earlier prefixes (including the empty prefix 0) had cumulative sum `s`.',
    },
    bugHunt: {
      title: 'Missing Empty Prefix {0: 1} & Wrong Update Order',
      buggyCode: `def subarray_sum(nums, k):
    seen = {}
    pref = ans = 0
    for x in nums:
        pref += x
        ans += seen.get(pref - k, 0)
        seen[pref] = seen.get(pref, 0) + 1
    return ans`,
      bugLine: 2,
      hint: 'Test `nums = [2], k = 2`: when `pref == k`, what is `pref - k`?',
      fixSummary: 'Initializing `seen = {}` omits the empty prefix sum `0` (`{0: 1}`), missing every valid subarray starting at index `0`; initialize `seen = {0: 1}`.',
    },
    parsons: {
      prompt: 'Order the O(n) Prefix Sum + Frequency Map solution for Subarray Sum Equals K.',
      orderedLines: [
        'seen = {0: 1}; pref = ans = 0',
        'for x in nums:',
        '    pref += x',
        '    ans += seen.get(pref - k, 0)',
        '    seen[pref] = seen.get(pref, 0) + 1',
        'return ans',
      ],
    },
    tradeoffs: {
      bruteForce: 'Checking all O(n^2) `(i, j)` subarray sums takes O(n^2) time.',
      optimal: 'Prefix Sum + Hash Map counts all `pref - k` matches in O(n) time and O(n) space even with negatives and zeros.',
      edgeCases: ['Subarray starting at index 0 (`{0: 1}`)', 'Zeroes & negatives `[1, -1, 0], k=0 -> 3`', 'Checking `seen[pref - k]` BEFORE inserting `seen[pref]` when `k == 0`'],
      interviewScript: 'Since negatives break sliding window monotonicity, I use `sum(i..j) = pref[j] - pref[i-1] = k` -> count prior occurrences of `pref - k` in a hash map seeded with `{0: 1}`.',
    },
    productionUseCase: {
      system: 'Financial Ledger & Anomaly Window Detection',
      detail: 'Fraud and reconciliation pipelines scan signed transaction streams (credits and debits) in O(n) time to flag contiguous stretches netting to exact target thresholds.',
    },
  },
];
