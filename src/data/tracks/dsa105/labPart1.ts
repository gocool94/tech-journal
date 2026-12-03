import type { DsaDayLabMeta } from './labTypes';

export const labPart1: DsaDayLabMeta[] = [
  // ================= PHASE 1: Python Fundamentals for DSA (Days 1-5) =================
  {
    day: 1,
    visualKind: 'two-pointers',
    defaultInput: '[5, 10]',
    constraints: 'a, b ∈ [-10^9, 10^9]; O(1) time and O(1) auxiliary space',
    patternDetector: {
      question: 'You need to exchange two variables `a` and `b` cleanly in Python without allocating a third array or corrupting values mid-assignment. Which mechanism solves this directly?',
      options: [
        'Tuple packing on the RHS and unpacking (`a, b = b, a`)',
        'Sorting `[a, b]` in descending order',
        'Binary search for `b` inside `[a]`',
        'Allocating a hash map of both keys',
      ],
      correctIndex: 0,
      targetComplexity: 'O(1) time, O(1) space',
      invariant: 'Python evaluates the right-hand tuple `(b, a)` completely before binding targets left-to-right.',
    },
    bugHunt: {
      title: 'Arithmetic Swap Sign Error',
      buggyCode: `def swap_pair(a, b):
    # Goal: return [b, a] via arithmetic
    a = a + b
    b = a - b
    a = b - a
    return [a, b]`,
      bugLine: 5,
      hint: 'Check the operand order when recovering the new value of `a` from the sum `a + b`.',
      fixSummary: 'Change line 5 to `a = a - b` (subtracting the new `b` from the combined sum instead of `b - a`).',
    },
    parsons: {
      prompt: 'Order the steps to swap `a` and `b` using arithmetic without a temporary variable.',
      orderedLines: [
        'def swap_pair(a, b):',
        '    a = a + b',
        '    b = a - b',
        '    a = a - b',
        '    return [a, b]',
      ],
    },
    tradeoffs: {
      bruteForce: 'Allocating an explicit temporary variable `tmp = a` works in O(1) but adds an extra named binding.',
      optimal: 'Python tuple unpacking `a, b = b, a` evaluates `(b, a)` first and swaps references in O(1) without overflow risks.',
      edgeCases: [
        'Equal values (`a == b`, e.g. `[0, 0]`) — XOR swap on the same memory location zeros out both if aliased.',
        'Negative integers (`[-3, 7]`) — arithmetic/tuple swap preserves signs cleanly.',
        'Very large integers (`10^18`) — Python arbitrary-precision ints avoid 32-bit overflow in `a + b`.',
      ],
      interviewScript: 'In Python, `a, b = b, a` packs the right-hand values into a temporary tuple on the stack and unpacks them into `a` and `b` in O(1) time and space. I prefer it over arithmetic or XOR swaps because it works for any data type and avoids integer overflow or self-aliasing bugs.',
    },
    productionUseCase: {
      system: 'In-Place Array Partitioning in Timsort / Quicksort',
      detail: 'Sorting runtimes swap two elements in place thousands of times per second via register/tuple swaps to keep memory overhead strictly O(1).',
    },
  },
  {
    day: 2,
    visualKind: 'hash-map',
    defaultInput: '15',
    constraints: '1 <= n <= 10^4; O(n) time, O(1) extra space beyond output list',
    patternDetector: {
      question: 'When mapping each integer `1..n` to `"Fizz"`, `"Buzz"`, `"FizzBuzz"`, or `str(i)` with an `if/elif` chain, what determines branch order?',
      options: [
        'Check the least common condition (`i % 3 == 0`) first',
        'Check the combined condition (`i % 15 == 0`) before individual divisors `3` and `5`',
        'Sort the output strings alphabetically before returning',
        'Use a `while` loop that resets `i` whenever `i % 5 == 0`',
      ],
      correctIndex: 1,
      targetComplexity: 'O(n) time, O(1) auxiliary space',
      invariant: 'In mutually exclusive `if/elif` branches, the intersection predicate (`% 3 == 0 and % 5 == 0`) must precede either subset predicate.',
    },
    bugHunt: {
      title: 'Shadowed Combined Divisibility Branch',
      buggyCode: `def fizz_buzz(n):
    res = []
    for i in range(1, n + 1):
        if i % 3 == 0: res.append("Fizz")
        elif i % 5 == 0: res.append("Buzz")
        elif i % 15 == 0: res.append("FizzBuzz")
        else: res.append(str(i))
    return res`,
      bugLine: 4,
      hint: 'Trace what happens when `i = 15`: which `if` branch matches first?',
      fixSummary: 'Check `i % 15 == 0` first so multiples of both 3 and 5 are not intercepted by `i % 3 == 0`.',
    },
    parsons: {
      prompt: 'Arrange the FizzBuzz loop in the correct evaluation order.',
      orderedLines: [
        'for i in range(1, n + 1):',
        '    if i % 15 == 0: res.append("FizzBuzz")',
        '    elif i % 3 == 0: res.append("Fizz")',
        '    elif i % 5 == 0: res.append("Buzz")',
        '    else: res.append(str(i))',
      ],
    },
    tradeoffs: {
      bruteForce: 'Nested loops or repeated string replacement passes over `1..n` waste redundant iterations.',
      optimal: 'A single `for i in range(1, n + 1)` pass with ordered divisibility checks (or string concatenation over a divisor map) runs in O(n) time.',
      edgeCases: [
        '`n = 1` — neither divisible by 3 nor 5, returns `["1"]`.',
        'Multiples of 15 (`15, 30`) — must output `"FizzBuzz"`, not `"Fizz"`.',
        'Extending rules (e.g., 7 -> `"Jazz"`) — string concatenation `s += word` scales cleanly without `2^k` `elif` branches.',
      ],
      interviewScript: 'We iterate `i` from `1` to `n` in a single O(n) pass. Checking `i % 15 == 0` before `3` or `5` prevents the subset branch from shadowing `"FizzBuzz"`, and if more divisors are added later we can switch to concatenating over a `(divisor, label)` list.',
    },
    productionUseCase: {
      system: 'Rule-Engine & HTTP Routing Precedence',
      detail: 'Firewall ACLs and URL routers evaluate more specific composite rules before general wildcard rules to prevent shadowing.',
    },
  },
  {
    day: 3,
    visualKind: 'tree-dfs',
    defaultInput: '5',
    constraints: '0 <= n <= 20; recursive O(n) time and O(n) call-stack space',
    patternDetector: {
      question: 'You are writing a recursive function `factorial(n)` for `n >= 0`. Which base case safely terminates every valid input?',
      options: [
        'Return `0` when `n == 0`',
        'Return `1` only when `n == 1`',
        'Return `1` when `n <= 1`',
        'Call `factorial(n + 1)` until `n == 100`',
      ],
      correctIndex: 2,
      targetComplexity: 'O(n) time, O(n) stack space',
      invariant: 'Every recursive step decrements `n` by 1 until reaching the base case `n <= 1`, where `0! = 1! = 1`.',
    },
    bugHunt: {
      title: 'Missing Zero Base Case in Recursion',
      buggyCode: `def factorial(n):
    if n == 1:
        return 1
    sub = factorial(n - 1)
    ans = n * sub
    return ans`,
      bugLine: 2,
      hint: 'What happens if the caller passes `factorial(0)`?',
      fixSummary: 'Use `if n <= 1:` instead of `if n == 1:` so `factorial(0)` returns `1` instead of recursing into negative numbers.',
    },
    parsons: {
      prompt: 'Order the recursive `factorial(n)` implementation from guard to return.',
      orderedLines: [
        'def factorial(n):',
        '    if n <= 1:',
        '        return 1',
        '    sub = factorial(n - 1)',
        '    return n * sub',
      ],
    },
    tradeoffs: {
      bruteForce: 'Recursive `factorial(n)` takes O(n) time and O(n) call-stack frames, hitting Python recursion limit around `n ≈ 1000`.',
      optimal: 'An iterative accumulator loop computes `n!` in O(n) time with O(1) auxiliary space and no stack overflow risk.',
      edgeCases: [
        '`n = 0` — mathematically `0! = 1`, must not recurse into `-1`.',
        '`n = 1` — base case returns `1`.',
        'Large `n` (`n > 1000`) — recursion raises `RecursionError` in Python; iteration avoids stack frames.',
      ],
      interviewScript: 'Recursive `factorial(n)` expresses the mathematical recurrence `n * (n - 1)!` directly with base case `n <= 1` returning `1`. It runs in O(n) time and O(n) stack space, which we can optimize to O(1) space using a simple iterative loop if `n` may exceed recursion depth.',
    },
    productionUseCase: {
      system: 'Combinatorics & Probability Engines',
      detail: 'Computing permutations, binomial coefficients, and Taylor series denominators using iterative/memoized factorials without blowing the call stack.',
    },
  },
  {
    day: 4,
    visualKind: 'two-pointers',
    defaultInput: '"Hello"',
    constraints: '0 <= len(s) <= 10^5; O(n) time, O(n) space in Python (strings are immutable)',
    patternDetector: {
      question: 'Because Python `str` objects are immutable, how do we reverse a string cleanly using the two-pointer pattern?',
      options: [
        'Mutate `s[left]` directly in a `while` loop',
        'Convert to `list(s)`, swap `left`/`right` inward while `left < right`, and `"".join()`',
        'Repeatedly prepend `res = ch + res` inside a loop for O(1) total allocations',
        'Sort characters by ASCII code descending',
      ],
      correctIndex: 1,
      targetComplexity: 'O(n) time, O(n) space',
      invariant: 'At each step, characters strictly outside `[left, right]` are already in their final reversed positions.',
    },
    bugHunt: {
      title: 'Right Pointer Moves Wrong Direction',
      buggyCode: `def reverse_string(s):
    chars = list(s)
    left, right = 0, len(chars) - 1
    while left < right:
        chars[left], chars[right] = chars[right], chars[left]
        left += 1
        right += 1
    return "".join(chars)`,
      bugLine: 7,
      hint: 'Both pointers must converge toward the center of `chars`.',
      fixSummary: 'Decrement `right -= 1` instead of incrementing `right += 1` so `right` stays in bounds and converges toward `left`.',
    },
    parsons: {
      prompt: 'Assemble the two-pointer string reversal steps in order.',
      orderedLines: [
        'chars = list(s)',
        'left, right = 0, len(chars) - 1',
        'while left < right:',
        '    chars[left], chars[right] = chars[right], chars[left]',
        '    left += 1; right -= 1',
        'return "".join(chars)',
      ],
    },
    tradeoffs: {
      bruteForce: 'Building `out = ch + out` in a loop allocates a new string every iteration, degrading toward O(n^2) total copy work.',
      optimal: 'Slicing `s[::-1]` (in C) or swapping a character list with two pointers and joining once runs in O(n) time and O(n) space.',
      edgeCases: [
        'Empty string `""` — `left = 0, right = -1`, loop skips and returns `""`.',
        'Single character `"a"` — `left == right`, returns `"a"` unchanged.',
        'Odd vs even lengths — `left < right` stops at middle char (odd) or once pointers cross (even).',
      ],
      interviewScript: 'Since Python strings are immutable, we convert `s` into a character list, converge `left` and `right` pointers inward swapping pairs in O(n) time, and join once at the end. In production Python, `s[::-1]` achieves the same O(n) time directly in C.',
    },
    productionUseCase: {
      system: 'Reverse-DNS & Log Suffix Indexing',
      detail: 'Reversing domain labels or URL path strings before inserting into prefix trees so suffix queries become fast prefix lookups.',
    },
  },
  {
    day: 5,
    visualKind: 'hash-map',
    defaultInput: '[2, 7, 11, 15] | 9',
    constraints: '2 <= len(nums) <= 10^4; exactly one valid solution; target O(n) time',
    patternDetector: {
      question: 'Given an unsorted array `nums`, you need indices `i != j` with `nums[i] + nums[j] == target` in a single pass. What structure gives O(1) complement lookups?',
      options: [
        'A monotonic stack tracking increasing values',
        'Two converging pointers on the unsorted array',
        'A hash map `{value: index}` checked before inserting the current element',
        'A min-heap storing all pairs',
      ],
      correctIndex: 2,
      targetComplexity: 'O(n) time, O(n) space',
      invariant: '`seen` holds every `nums[k]` for `k < i`, ensuring we only pair the current element with a distinct earlier index.',
    },
    bugHunt: {
      title: 'Self-Pairing Before Complement Lookup',
      buggyCode: `def two_sum(nums, target):
    seen = {}
    for i, num in enumerate(nums):
        seen[num] = i
        comp = target - num
        if comp in seen:
            return [seen[comp], i]
    return []`,
      bugLine: 4,
      hint: 'Trace `nums = [3, 2, 4], target = 6` on the very first iteration (`i = 0, num = 3`).',
      fixSummary: 'Move `seen[num] = i` after the `if comp in seen:` check so an element cannot match itself.',
    },
    parsons: {
      prompt: 'Order the single-pass hash map solution for Two Sum.',
      orderedLines: [
        'seen = {}',
        'for i, num in enumerate(nums):',
        '    comp = target - num',
        '    if comp in seen:',
        '        return [seen[comp], i]',
        '    seen[num] = i',
      ],
    },
    tradeoffs: {
      bruteForce: 'Nested loops checking every `(i, j)` pair take O(n^2) time and O(1) space.',
      optimal: 'A hash map trades O(n) extra space for O(n) single-pass lookup time by checking `target - num` in O(1) average time.',
      edgeCases: [
        'Duplicate values forming the target (`[3, 3], target = 6`) — checking before inserting yields `[0, 1]`.',
        'Negative numbers and zero (`[-3, 4, 3, 90], target = 0`).',
        'Half-target element appearing once (`[3, 2, 4], target = 6`) — must not return `[0, 0]`.',
      ],
      interviewScript: 'A brute-force nested loop checks all pairs in O(n^2) time. Instead, we scan once while storing `{value: index}` in a hash map; for each element we check whether `target - num` was seen earlier before inserting the current index, giving O(n) time and O(n) space.',
    },
    productionUseCase: {
      system: 'Payment Reconciliation & Ledger Matching',
      detail: 'Matching offsetting debit and credit transactions against a target settlement total in linear time during batch clearing.',
    },
  },

  // ================= PHASE 2: Complexity Analysis & Arrays (Days 6-10) =================
  {
    day: 6,
    visualKind: 'hash-map',
    defaultInput: '[1, 2, 3, 1]',
    constraints: '1 <= len(nums) <= 10^5; -10^9 <= nums[i] <= 10^9; target O(n) time',
    patternDetector: {
      question: 'You want to detect if any value appears at least twice in an unsorted array without sorting it first. What yields O(n) average time?',
      options: [
        'Check `num in seen` with a Python `list`',
        'Insert elements into a `set()` and return `True` as soon as `num in seen`',
        'Run binary search for each element in the unsorted array',
        'Use Kadane’s algorithm on `nums`',
      ],
      correctIndex: 1,
      targetComplexity: 'O(n) time, O(n) space',
      invariant: '`seen` contains all distinct values encountered in `nums[0..i-1]`, enabling O(1) average duplicate detection.',
    },
    bugHunt: {
      title: 'Premature Return Inside Loop',
      buggyCode: `def contains_duplicate(nums):
    seen = set()
    for num in nums:
        if num in seen:
            return True
        seen.add(num)
        return False`,
      bugLine: 7,
      hint: 'Check the indentation of `return False` when `nums` has more than 1 element.',
      fixSummary: 'Unindent `return False` so it runs only after the entire `for` loop finishes without finding a duplicate.',
    },
    parsons: {
      prompt: 'Order the early-exit hash-set duplicate detector.',
      orderedLines: [
        'seen = set()',
        'for num in nums:',
        '    if num in seen:',
        '        return True',
        '    seen.add(num)',
        'return False',
      ],
    },
    tradeoffs: {
      bruteForce: 'Comparing every pair takes O(n^2) time and O(1) space; sorting first takes O(n log n) time and O(1) extra space.',
      optimal: 'Using a `set` checks membership in O(1) average time, finishing in O(n) time and O(n) space with early exit on the first duplicate.',
      edgeCases: [
        'Empty or single-element array (`[]`, `[42]`) — returns `False`.',
        'Duplicate at the very end (`[1, 2, 3, 1]`) — must inspect all elements before returning `False`.',
        'All identical elements (`[5, 5, 5]`) — exits immediately on index 1.',
      ],
      interviewScript: 'We can trade O(n) space for O(n) time using a hash set: as we scan `nums`, if `num` is already in `seen` we return `True` immediately. If memory were strictly constrained to O(1) auxiliary space, we could sort first in O(n log n) time and compare adjacent elements.',
    },
    productionUseCase: {
      system: 'API Idempotency & Request Deduplication',
      detail: 'Gateway middleware tracks recent `request_id` tokens in a hash set / Redis set to reject duplicate retries in O(1) time.',
    },
  },
  {
    day: 7,
    visualKind: 'kadane',
    defaultInput: '[-2, 1, -3, 4, -1, 2, 1, -5, 4]',
    constraints: '1 <= len(nums) <= 10^5; -10^4 <= nums[i] <= 10^4; target O(n) time, O(1) space',
    patternDetector: {
      question: 'At index `i`, you know the maximum subarray sum ending at `i - 1`. How does Kadane’s Algorithm decide whether to extend or restart?',
      options: [
        '`cur = max(nums[i], cur + nums[i])`',
        '`cur = cur + nums[i]` unconditionally',
        'Sort `nums` first and sum positive elements',
        'Keep a sliding window of fixed size `k = 2`',
      ],
      correctIndex: 0,
      targetComplexity: 'O(n) time, O(1) space',
      invariant: '`cur` is always the largest sum of any non-empty contiguous subarray ending at the current element.',
    },
    bugHunt: {
      title: 'Zero Initialization Fails All-Negative Input',
      buggyCode: `def max_subarray(nums):
    cur = 0
    best = 0
    for x in nums:
        cur = max(x, cur + x)
        best = max(best, cur)
    return best`,
      bugLine: 3,
      hint: 'Test `nums = [-5, -2, -9]`: what should `max_subarray` return vs what does it return?',
      fixSummary: 'Initialize `cur = best = nums[0]` and iterate over `nums[1:]` so all-negative arrays return the largest single negative element.',
    },
    parsons: {
      prompt: 'Order Kadane’s Algorithm for Maximum Subarray.',
      orderedLines: [
        'cur = best = nums[0]',
        'for x in nums[1:]:',
        '    cur = max(x, cur + x)',
        '    best = max(best, cur)',
        'return best',
      ],
    },
    tradeoffs: {
      bruteForce: 'Enumerating all `(i, j)` subarrays takes O(n^2) time with prefix sums or O(n^3) naively.',
      optimal: 'Kadane’s dynamic programming recurrence keeps only two scalars (`cur`, `best`), achieving O(n) time and O(1) auxiliary space.',
      edgeCases: [
        'All-negative array (`[-5, -2, -9]`) — must return `-2`, never `0`.',
        'Single element (`[1]` or `[-7]`) — loop over `nums[1:]` is skipped and `nums[0]` is returned.',
        'Large dip followed by recovery (`[4, -10, 8]`) — restarts cleanly at `8` because `8 > 4 - 10 + 8`.',
      ],
      interviewScript: 'By Kadane’s recurrence, the best subarray ending at `x` either extends the previous best (`cur + x`) or starts fresh at `x`. Initializing both `cur` and `best` to `nums[0]` handles all-negative inputs cleanly in O(n) time and O(1) space.',
    },
    productionUseCase: {
      system: 'Quantitative Finance & Signal Burst Detection',
      detail: 'Identifying the contiguous time window with peak cumulative return or peak net packet/traffic surge across a telemetry stream.',
    },
  },
  {
    day: 8,
    visualKind: 'two-pointers',
    defaultInput: '"A man, a plan, a canal: Panama"',
    constraints: '1 <= len(s) <= 2 * 10^5; ASCII printable characters; target O(n) time, O(1) space',
    patternDetector: {
      question: 'You need to validate a palindrome ignoring case and non-alphanumeric characters without allocating a filtered copy of `s`. Which approach works?',
      options: [
        'Build `clean = "".join(...)` and compare `clean == clean[::-1]`',
        'Use converging `left`/`right` pointers, skipping non-alphanumeric chars with `left < right` guards',
        'Push all characters onto a monotonic stack',
        'Hash each character frequency into a 26-element array',
      ],
      correctIndex: 1,
      targetComplexity: 'O(n) time, O(1) space',
      invariant: 'Every alphanumeric character outside the open window `(left, right)` has already been matched symmetrically.',
    },
    bugHunt: {
      title: 'Unbounded Inner Skip Loop',
      buggyCode: `def is_palindrome(s):
    l, r = 0, len(s) - 1
    while l < r:
        while not s[l].isalnum():
            l += 1
        while l < r and not s[r].isalnum():
            r -= 1
        if s[l].lower() != s[r].lower(): return False
        l += 1; r -= 1
    return True`,
      bugLine: 4,
      hint: 'Trace `s = ",,,"` (only punctuation): what happens inside the first inner `while` loop?',
      fixSummary: 'Add `l < r and` to the first inner loop (`while l < r and not s[l].isalnum():`) so `l` never walks past `len(s) - 1`.',
    },
    parsons: {
      prompt: 'Order the O(1)-space two-pointer palindrome check.',
      orderedLines: [
        'l, r = 0, len(s) - 1',
        'while l < r:',
        '    while l < r and not s[l].isalnum(): l += 1',
        '    while l < r and not s[r].isalnum(): r -= 1',
        '    if s[l].lower() != s[r].lower(): return False',
        '    l += 1; r -= 1',
      ],
    },
    tradeoffs: {
      bruteForce: 'Filtering alphanumeric characters into a new string and reversing it takes O(n) time and O(n) extra memory.',
      optimal: 'Two converging pointers inspect characters in place, achieving O(n) time with O(1) extra space.',
      edgeCases: [
        'Whitespace/punctuation only (`" "` or `".,!"`) — inner loops converge and return `True`.',
        'Alphanumeric digits mixed with letters (`"0P"`) — `isalnum()` keeps digits so `"0P"` returns `False`.',
        'Mixed case (`"RaceCar"`) — `.lower()` normalizes case before comparison.',
      ],
      interviewScript: 'Instead of allocating a cleaned string copy in O(n) space, I place `l` and `r` at opposite ends and advance past non-alphanumeric characters using `l < r` bounds guards. Comparing `.lower()` characters pairwise gives O(n) time and O(1) auxiliary space.',
    },
    productionUseCase: {
      system: 'Input Normalization & Zero-Copy Parsers',
      detail: 'Streaming tokenizers and checksum validators skip delimiter bytes in place on raw byte buffers without heap allocations.',
    },
  },
  {
    day: 9,
    visualKind: 'sliding-window',
    defaultInput: '[1, 12, -5, -6, 50, 3] | 4',
    constraints: '1 <= k <= len(nums) <= 10^5; -10^4 <= nums[i] <= 10^4; target O(n) time',
    patternDetector: {
      question: 'You must find the maximum average across every contiguous subarray of fixed length `k`. How do you avoid O(n * k) recomputation?',
      options: [
        'Maintain a running `window_sum` by adding `nums[i]` and subtracting `nums[i - k]`',
        'Sort the array and average the last `k` elements',
        'Use binary search on the subarray sum',
        'Push all windows into a priority queue',
      ],
      correctIndex: 0,
      targetComplexity: 'O(n) time, O(1) space',
      invariant: 'At loop index `i >= k`, `w` equals the exact sum of the contiguous slice `nums[i - k + 1 .. i]`.',
    },
    bugHunt: {
      title: 'Off-by-One Outgoing Window Index',
      buggyCode: `def find_max_average(nums, k):
    w = sum(nums[:k])
    best = w
    for i in range(k, len(nums)):
        w += nums[i] - nums[i - k + 1]
        if w > best:
            best = w
    return best / k`,
      bugLine: 5,
      hint: 'When adding `nums[k]` to the initial window `nums[0..k-1]`, which index just slid out?',
      fixSummary: 'Subtract `nums[i - k]` instead of `nums[i - k + 1]` so index `0` is removed when index `k` enters.',
    },
    parsons: {
      prompt: 'Order the fixed-size sliding window steps for Maximum Average Subarray I.',
      orderedLines: [
        'w = sum(nums[:k])',
        'best = w',
        'for i in range(k, len(nums)):',
        '    w += nums[i] - nums[i - k]',
        '    best = max(best, w)',
        'return best / k',
      ],
    },
    tradeoffs: {
      bruteForce: 'Recomputing `sum(nums[i - k + 1 : i + 1])` at every position takes O(n * k) time.',
      optimal: 'A fixed sliding window updates the sum in O(1) per step (and divides by `k` once at the end), running in O(n) time and O(1) space.',
      edgeCases: [
        'All-negative values (`[-1, -2, -3], k = 2`) — initializing `best = w` (not `0`) handles negative averages.',
        '`k == len(nums)` (`[5], k = 1`) — loop does zero iterations and returns `w / k`.',
        'Floating-point precision — dividing by `k` once at return avoids accumulating rounding errors.',
      ],
      interviewScript: 'Because the window size `k` is fixed, sliding one step right only adds `nums[i]` and drops `nums[i - k]`. Tracking the integer `best` sum and dividing by `k` once at the end gives O(n) time and O(1) extra space.',
    },
    productionUseCase: {
      system: 'Streaming Moving-Average Telemetry & Rate Monitors',
      detail: 'Metrics pipelines compute rolling 60-second CPU/latency averages in O(1) per tick using a ring buffer and running sum.',
    },
  },
  {
    day: 10,
    visualKind: 'prefix-sum',
    defaultInput: '[-2, 0, 3, -5, 2, -1] | [[0, 2], [2, 5]]',
    constraints: '1 <= len(nums) <= 10^4; up to 10^4 queries; O(n) build, O(1) per query',
    patternDetector: {
      question: 'You have an immutable array `nums` and must answer 10,000 `[left, right]` range sum queries. What preprocessing unlocks O(1) per query?',
      options: [
        'Build a binary search tree of intervals',
        'Precompute a `(n + 1)`-length prefix sum array with `pref[0] = 0`',
        'Sort `nums` and use two pointers per query',
        'Recompute `sum(nums[l:r+1])` with caching only on `l == 0`',
      ],
      correctIndex: 1,
      targetComplexity: 'O(n + q) time, O(n) space',
      invariant: '`pref[k]` stores the sum of the first `k` elements (`nums[0..k-1]`), so any inclusive `[l, r]` equals `pref[r + 1] - pref[l]`.',
    },
    bugHunt: {
      title: 'Right Endpoint Excluded in Prefix Query',
      buggyCode: `def range_sums(nums, queries):
    pref = [0] * (len(nums) + 1)
    for i, v in enumerate(nums):
        pref[i + 1] = pref[i] + v
    ans = []
    for l, r in queries:
        ans.append(pref[r] - pref[l])
    return ans`,
      bugLine: 7,
      hint: 'Check what `pref[r] - pref[l]` returns for query `[0, 0]` on `[10]`.',
      fixSummary: 'Use `pref[r + 1] - pref[l]` because `pref[r]` only sums elements up to `r - 1`, excluding `nums[r]`.',
    },
    parsons: {
      prompt: 'Order the prefix-sum construction and range query evaluation.',
      orderedLines: [
        'pref = [0] * (len(nums) + 1)',
        'for i, v in enumerate(nums):',
        '    pref[i + 1] = pref[i] + v',
        'return [pref[r + 1] - pref[l] for l, r in queries]',
      ],
    },
    tradeoffs: {
      bruteForce: 'Summing `nums[l..r]` for each query takes O(n * q) total time.',
      optimal: 'Building a 1-indexed prefix array takes O(n) once and answers every query in O(1), totaling O(n + q) time and O(n) space.',
      edgeCases: [
        'Single-element query `l == r` (e.g., `[0, 0]`) — `pref[1] - pref[0] == nums[0]`.',
        'Full-array query `[0, n - 1]` — `pref[n] - pref[0]` without any `if l == 0` special case.',
        'Negative numbers cancelling out to `0` (`[2, -2]`).',
      ],
      interviewScript: 'We precompute a `len(nums) + 1` prefix sum array seeded with `0` at index `0` in O(n) time. Because `pref[k]` holds the sum before index `k`, every inclusive range `[l, r]` evaluates uniformly in O(1) via `pref[r + 1] - pref[l]` without branching on `l == 0`.',
    },
    productionUseCase: {
      system: 'Analytics Time-Series Rollups & Summed-Area Tables',
      detail: 'BI dashboards and computer vision integral images precompute prefix sums to aggregate arbitrary date or pixel rectangles in O(1).',
    },
  },

  // ================= PHASE 3: Searching & Sorting (Days 11-18) =================
  {
    day: 11,
    visualKind: 'binary-search',
    defaultInput: '[-1, 0, 3, 5, 9, 12] | 9',
    constraints: '1 <= len(nums) <= 10^4; strictly ascending unique integers; O(log n) time, O(1) space',
    patternDetector: {
      question: 'Given a sorted ascending array `nums` and `target`, why do we update `left = mid + 1` and `right = mid - 1` inside `while left <= right`?',
      options: [
        'Because `mid` might be negative',
        'To turn binary search into linear search on small inputs',
        'To keep `left` equal to `right` permanently',
        'Because `mid` was already checked and excluding it guarantees the closed interval `[left, right]` strictly shrinks',
      ],
      correctIndex: 3,
      targetComplexity: 'O(log n) time, O(1) space',
      invariant: 'If `target` exists in `nums`, its index lies inside the closed search range `[left, right]`.',
    },
    bugHunt: {
      title: 'Strict Inequality Skips Single-Element Range',
      buggyCode: `def binary_search(nums, target):
    l, r = 0, len(nums) - 1
    while l < r:
        m = l + (r - l) // 2
        if nums[m] == target: return m
        elif nums[m] < target: l = m + 1
        else: r = m - 1
    return -1`,
      bugLine: 3,
      hint: 'Trace `nums = [5], target = 5` or any search where `target` sits at the final narrowed index `l == r`.',
      fixSummary: 'Use `while l <= r:` so the closed interval `[l, r]` still checks the last remaining candidate when `l == r`.',
    },
    parsons: {
      prompt: 'Order the iterative binary search steps over closed bounds `[l, r]`.',
      orderedLines: [
        'l, r = 0, len(nums) - 1',
        'while l <= r:',
        '    m = l + (r - l) // 2',
        '    if nums[m] == target: return m',
        '    elif nums[m] < target: l = m + 1',
        '    else: r = m - 1',
      ],
    },
    tradeoffs: {
      bruteForce: 'Linear scanning checks elements one by one in O(n) time.',
      optimal: 'Iterative binary search halves `[l, r]` every step in O(log n) time and O(1) space (versus O(log n) stack space recursively).',
      edgeCases: [
        'Single-element array matching (`[5], 5`) or missing (`[5], 2`).',
        'Target smaller than `nums[0]` or larger than `nums[-1]`.',
        'Empty array `[]` — `l = 0, r = -1`, immediately returns `-1`.',
      ],
      interviewScript: 'Since `nums` is sorted, I maintain a closed search window `[l, r]` with `while l <= r`. Computing `m = l + (r - l) // 2` avoids overflow in fixed-width languages and excluding `m` (`m + 1` / `m - 1`) guarantees termination in O(log n) time and O(1) space.',
    },
    productionUseCase: {
      system: 'SSTable & B-Tree Index Block Lookup',
      detail: 'Storage engines like RocksDB binary-search sorted block index entries in memory to locate key offsets in logarithmic time.',
    },
  },
  {
    day: 12,
    visualKind: 'binary-search',
    defaultInput: '8',
    constraints: '0 <= x <= 2^31 - 1; no built-in sqrt/pow; target O(log x) time, O(1) space',
    patternDetector: {
      question: 'There is no input array in `Sqrt(x)`. Why does binary search still apply on `[1, x // 2]`?',
      options: [
        'Square roots are always even integers',
        'All integers up to `x` are stored in a hidden hash set',
        'The predicate `m * m <= x` is monotonic (`True, True, ..., False, False`), defining a sharp boundary',
        'Dividing by 2 always gives the exact square root',
      ],
      correctIndex: 2,
      targetComplexity: 'O(log x) time, O(1) space',
      invariant: 'Every candidate `< left` satisfies `k^2 <= x`, and every candidate `> right` satisfies `k^2 > x`.',
    },
    bugHunt: {
      title: 'Wrong Pointer Returned After Non-Exact Search',
      buggyCode: `def my_sqrt(x):
    if x < 2: return x
    l, r = 1, x // 2
    while l <= r:
        m = l + (r - l) // 2
        if m * m == x: return m
        elif m * m < x: l = m + 1
        else: r = m - 1
    return l`,
      bugLine: 9,
      hint: 'Trace `x = 8` when the loop terminates: `l` exceeds `r`. Which pointer satisfies `p * p <= 8`?',
      fixSummary: 'Return `r` instead of `l` because at termination `r = l - 1` is the largest integer whose square is `<= x`.',
    },
    parsons: {
      prompt: 'Arrange the binary-search-on-answer steps for integer `my_sqrt(x)`.',
      orderedLines: [
        'if x < 2: return x',
        'l, r = 1, x // 2',
        'while l <= r:',
        '    m = l + (r - l) // 2',
        '    if m * m <= x: l = m + 1',
        '    else: r = m - 1',
      ],
    },
    tradeoffs: {
      bruteForce: 'Testing `i = 1, 2, ...` until `i * i > x` takes O(sqrt(x)) time.',
      optimal: 'Binary search over `[1, x // 2]` finds `floor(sqrt(x))` in O(log x) time and O(1) space.',
      edgeCases: [
        '`x = 0` and `x = 1` — handled by `if x < 2: return x` since `x // 2` would be `0`.',
        'Non-perfect square (`x = 8`) — must round down to `2`, not `3`.',
        'Large `x` (`2^31 - 1`) — in 32-bit languages, compare `m <= x // m` to prevent `m * m` overflow.',
      ],
      interviewScript: 'Because `m^2` increases monotonically, we binary search the answer space `[1, x // 2]` for the largest `m` with `m^2 <= x`. When the closed loop exits without an exact match, `r` sits right at that floor boundary in O(log x) time.',
    },
    productionUseCase: {
      system: 'Capacity Planning & Threshold Auto-Tuning',
      detail: 'Binary search on monotonic feasibility predicates finds minimum server fleet sizes or batch limits meeting SLA latency targets.',
    },
  },
  {
    day: 13,
    visualKind: 'sorting',
    defaultInput: '[64, 34, 25, 12, 22, 11, 90]',
    constraints: '0 <= len(arr) <= 10^3; in-place stable sort; O(n) best case, O(n^2) worst case',
    patternDetector: {
      question: 'Which quadratic sorting algorithm shifts elements rightward to insert `key = arr[i]`, achieving O(n) best-case time on nearly sorted data and preserving stability?',
      options: [
        'Selection Sort',
        'Insertion Sort',
        'Heap Sort',
        'Quick Sort with last-element pivot',
      ],
      correctIndex: 1,
      targetComplexity: 'O(n^2) worst / O(n) best time, O(1) space',
      invariant: 'At the start of outer iteration `i`, the prefix `arr[0..i-1]` is already sorted in non-decreasing order.',
    },
    bugHunt: {
      title: 'Index 0 Excluded from Insertion Shift',
      buggyCode: `def insertion_sort(arr):
    for i in range(1, len(arr)):
        key = arr[i]
        j = i - 1
        while j > 0 and arr[j] > key:
            arr[j + 1] = arr[j]
            j -= 1
        arr[j + 1] = key
    return arr`,
      bugLine: 5,
      hint: 'Trace `arr = [5, 1]`: when `i = 1, key = 1`, `j = 0`. Does the `while` loop ever shift `5`?',
      fixSummary: 'Change `j > 0` to `j >= 0` so index `0` is also compared and shifted when `key < arr[0]`.',
    },
    parsons: {
      prompt: 'Order the inner insertion step inside Insertion Sort.',
      orderedLines: [
        'for i in range(1, len(arr)):',
        '    key, j = arr[i], i - 1',
        '    while j >= 0 and arr[j] > key:',
        '        arr[j + 1] = arr[j]; j -= 1',
        '    arr[j + 1] = key',
      ],
    },
    tradeoffs: {
      bruteForce: 'Bubble/Selection sort always perform O(n^2) comparisons even when the array is nearly sorted (and Selection Sort is unstable).',
      optimal: 'Insertion Sort is stable, in-place O(1) space, and runs in O(n) when nearly sorted—making it ideal as the base-case sorter inside hybrid Timsort/Introsort.',
      edgeCases: [
        'Empty or 1-element list (`[]`, `[42]`) — outer loop does 0 iterations.',
        'Strictly descending input (`[5, 4, 3, 2, 1]`) — worst-case `n(n-1)/2` shifts.',
        'Duplicate elements (`[2, 1, 2]`) — strict `arr[j] > key` (not `>=`) preserves stability.',
      ],
      interviewScript: 'Insertion Sort grows a sorted prefix `arr[0..i-1]` by shifting elements strictly greater than `key` right by one slot. Using `arr[j] > key` preserves stability, and its low constant factor plus O(n) nearly-sorted behavior is why production sorts use it on small subarrays.',
    },
    productionUseCase: {
      system: 'Timsort & LLVM std::sort Small-Run Base Case',
      detail: 'Python Timsort uses binary insertion sort to extend small natural runs up to `minrun` (~32–64 elements) before merging.',
    },
  },
  {
    day: 14,
    visualKind: 'sorting',
    defaultInput: '[38, 27, 43, 3, 9, 82, 10]',
    constraints: '0 <= len(arr) <= 5 * 10^4; guaranteed O(n log n) worst-case time, stable',
    patternDetector: {
      question: 'You need a comparison sort that guarantees O(n log n) worst-case runtime AND preserves the relative order of equal keys. Which algorithm fits?',
      options: [
        'Lomuto Quick Sort without randomization',
        'Selection Sort',
        'Insertion Sort',
        'Merge Sort with `left[i] <= right[j]` during merge',
      ],
      correctIndex: 3,
      targetComplexity: 'O(n log n) time, O(n) space',
      invariant: 'Each recursive call returns a stably sorted subarray, and the two-finger merge preserves ties from `left` before `right`.',
    },
    bugHunt: {
      title: 'Leftover Right Half Dropped After Merge',
      buggyCode: `def merge(left, right):
    res, i, j = [], 0, 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            res.append(left[i]); i += 1
        else:
            res.append(right[j]); j += 1
    return res + left[i:]`,
      bugLine: 8,
      hint: 'What happens if `left` finishes first while `right` still has elements remaining?',
      fixSummary: 'Append both tails (`return res + left[i:] + right[j:]`) so remaining elements from either half are never dropped.',
    },
    parsons: {
      prompt: 'Order the divide-and-conquer Merge Sort steps.',
      orderedLines: [
        'if len(arr) <= 1: return arr',
        'mid = len(arr) // 2',
        'left = merge_sort(arr[:mid])',
        'right = merge_sort(arr[mid:])',
        'return merge(left, right)',
      ],
    },
    tradeoffs: {
      bruteForce: 'In-place Quick Sort saves O(n) merge memory on average, but is unstable and can degrade to O(n^2) on adversarial pivots.',
      optimal: 'Merge Sort guarantees O(n log n) worst-case time and stability at the cost of O(n) auxiliary merge buffer.',
      edgeCases: [
        'Empty or single-element input (`[]`, `[1]`) — base case prevents infinite recursion.',
        'Already sorted or reverse sorted input — still splits evenly into `log n` levels.',
        'Duplicate values — `left[i] <= right[j]` guarantees stability.',
      ],
      interviewScript: 'Merge Sort splits the array in half recursively down to size 1 and merges two sorted halves linearly, guaranteeing O(n log n) worst-case time in O(n) extra space. Choosing `left[i] <= right[j]` ensures ties resolve from the left half first, keeping the sort stable.',
    },
    productionUseCase: {
      system: 'External Disk Sorting & Distributed MapReduce Shuffle',
      detail: 'Databases and Spark/MapReduce sort datasets larger than RAM by sorting chunks and performing k-way sequential merges.',
    },
  },
  {
    day: 15,
    visualKind: 'heap',
    defaultInput: '[12, 11, 13, 5, 6, 7]',
    constraints: '1 <= len(arr) <= 5 * 10^4; O(n log n) worst-case time, O(1) auxiliary space',
    patternDetector: {
      question: 'You want guaranteed O(n log n) worst-case sorting using strictly O(1) extra heap memory (no O(n) merge buffer). Which structure enables this in place?',
      options: [
        'A singly linked list merged recursively',
        'A hash map mapping values to counts across arbitrary floats',
        'A 0-indexed max-heap built bottom-up inside `arr` itself',
        'A monotonic queue of indices',
      ],
      correctIndex: 2,
      targetComplexity: 'O(n log n) time, O(1) space (iterative sift)',
      invariant: 'After `i` extractions, `arr[0..i-1]` forms a valid max-heap and `arr[i..n-1]` holds the largest `n - i` elements in sorted order.',
    },
    bugHunt: {
      title: 'Heapify Recurses on Unchanged Index',
      buggyCode: `def heapify(arr, n, i):
    largest = i
    l, r = 2 * i + 1, 2 * i + 2
    if l < n and arr[l] > arr[largest]: largest = l
    if r < n and arr[r] > arr[largest]: largest = r
    if largest != i:
        arr[i], arr[largest] = arr[largest], arr[i]
        heapify(arr, n, i)`,
      bugLine: 8,
      hint: 'After swapping `arr[i]` down into position `largest`, which subtree now needs to be re-heapified?',
      fixSummary: 'Recurse on `largest` (`heapify(arr, n, largest)`) instead of `i` so the sifted-down element settles into its subtree.',
    },
    parsons: {
      prompt: 'Order the two phases of in-place Heap Sort.',
      orderedLines: [
        'for i in range(n // 2 - 1, -1, -1):',
        '    heapify(arr, n, i)',
        'for i in range(n - 1, 0, -1):',
        '    arr[0], arr[i] = arr[i], arr[0]',
        '    heapify(arr, i, 0)',
      ],
    },
    tradeoffs: {
      bruteForce: 'Merge Sort gives O(n log n) worst-case time but needs O(n) extra array space; Quick Sort can hit O(n^2) worst case.',
      optimal: 'Heap Sort builds a max-heap in O(n) bottom-up and extracts `n - 1` maxima in O(n log n) total time with O(1) extra space (unstable).',
      edgeCases: [
        'Single element (`[42]`) — build and extraction loops perform 0 swaps.',
        'All equal elements (`[7, 7, 7]`) — `largest != i` never triggers, O(n) total work.',
        'Already sorted ascending array — still builds max-heap and extracts in O(n log n).',
      ],
      interviewScript: 'We first heapify bottom-up from `n // 2 - 1` down to `0` in O(n) time so the maximum sits at `arr[0]`. Repeatedly swapping `arr[0]` to the shrinking end `arr[i]` and sifting down over size `i` yields a guaranteed O(n log n) in-place sort.',
    },
    productionUseCase: {
      system: 'C++ std::sort (Introsort) Worst-Case Fallback',
      detail: 'Introsort runs Quicksort by default for cache locality and falls back to Heap Sort if recursion depth exceeds `2 * log2(n)` to guarantee O(n log n).',
    },
  },
  {
    day: 16,
    visualKind: 'sorting',
    defaultInput: '["dig1 8 1", "let1 art can", "dig2 3 6", "let2 own kit dig"]',
    constraints: '1 <= len(logs) <= 100; stable multi-key comparator; O(M * N log N) time',
    patternDetector: {
      question: 'You must place letter-logs before digit-logs, sort letter-logs by `(content, identifier)`, and keep digit-logs in original relative order. How do you express this in Python?',
      options: [
        'Return `(0, content, identifier)` for letter-logs and `(1, "", "")` for digit-logs so Timsort stability preserves digit-log order',
        'Sort strings raw alphabetically',
        'Reverse the list before calling `sorted()`',
        'Put all logs into a hash set and iterate',
      ],
      correctIndex: 0,
      targetComplexity: 'O(M * N log N) time, O(M * N) space',
      invariant: 'Using priority tag `0` vs `1` separates log classes cleanly while equal tuple keys `(1, "", "")` exploit Timsort stability.',
    },
    bugHunt: {
      title: 'Unbounded Split Fails on Multi-Word Content',
      buggyCode: `def reorder_log_files(logs):
    def sort_key(log):
        ident, rest = log.split(" ")
        if rest[0].isdigit():
            return (1, "", "")
        return (0, rest, ident)
    return sorted(logs, key=sort_key)`,
      bugLine: 3,
      hint: 'What happens when `log = "let1 art can"` has two spaces?',
      fixSummary: 'Pass `maxsplit=1` (`log.split(" ", 1)`) so only the first space separates identifier from the full content string.',
    },
    parsons: {
      prompt: 'Order the custom tuple sort-key logic for Reorder Log Files.',
      orderedLines: [
        'def sort_key(log):',
        '    ident, rest = log.split(" ", 1)',
        '    if rest[0].isdigit(): return (1, "", "")',
        '    return (0, rest, ident)',
        'return sorted(logs, key=sort_key)',
      ],
    },
    tradeoffs: {
      bruteForce: 'Manually partitioning into two lists, writing custom pairwise `cmp_to_key` comparators, and concatenating adds extra boilerplate.',
      optimal: 'A tuple key `(priority, content, ident)` lets Python’s stable Timsort sort in O(M * N log N) time with zero custom comparator code.',
      edgeCases: [
        'Letter-logs with identical content (`"a1 act zoo"`, `"a8 act zoo"`) — tie-breaks by `ident`.',
        'Only digit-logs (`["d1 1 2"]`) — original order stays intact.',
        'Multi-word log bodies — `split(" ", 1)` preserves spaces inside `content` during comparison.',
      ],
      interviewScript: 'We map each log to a tuple key via `log.split(" ", 1)`: letter-logs get `(0, content, ident)` while digit-logs all get `(1, "", "")`. Because Python’s `sorted()` is stable, all digit-logs retain their exact input order automatically.',
    },
    productionUseCase: {
      system: 'Multi-Tenant Log Aggregators & Leaderboard Ranking',
      detail: 'Observability backends and UI tables sort heterogeneous records by composite priority tuples while preserving ingestion timestamps on ties.',
    },
  },
  {
    day: 17,
    visualKind: 'two-pointers',
    defaultInput: '[[1,2,3],[4,5,6],[7,8,9]]',
    constraints: '1 <= m, n <= 10; visit every cell once; O(m * n) time, O(1) extra space',
    patternDetector: {
      question: 'When peeling layers clockwise using four boundaries (`top`, `bottom`, `left`, `right`), why must you re-check `top <= bottom` and `left <= right` before the bottom and left edges?',
      options: [
        'Because Python `range` skips negative steps without an `if`',
        'To sort the spiral diagonally',
        'To skip even-indexed columns',
        'On rectangular matrices, the top or right pass can consume the final remaining row or column, which would otherwise be revisited in reverse',
      ],
      correctIndex: 3,
      targetComplexity: 'O(m * n) time, O(1) auxiliary space',
      invariant: 'At the start of each `while` iteration, `[top..bottom] x [left..right]` is the exact unvisited inner submatrix.',
    },
    bugHunt: {
      title: 'Right Boundary Expands Instead of Shrinking',
      buggyCode: `def spiral_order(m):
    res, t, b, l, r = [], 0, len(m) - 1, 0, len(m[0]) - 1
    while t <= b and l <= r:
        for c in range(l, r + 1): res.append(m[t][c])
        for row in range(t + 1, b + 1): res.append(m[row][r])
        if t < b: res.extend(m[b][c] for c in range(r - 1, l - 1, -1))
        if l < r: res.extend(m[row][l] for row in range(b - 1, t, -1))
        t += 1; b -= 1; l += 1; r += 1
    return res`,
      bugLine: 8,
      hint: 'Check how the four boundary pointers shrink inward at the end of each rectangular ring.',
      fixSummary: 'Change `r += 1` to `r -= 1` on line 8 so the right boundary moves inward after each layer.',
    },
    parsons: {
      prompt: 'Order the four-edge spiral traversal inside `while top <= bottom and left <= right:`.',
      orderedLines: [
        'for c in range(left, right + 1): res.append(matrix[top][c])',
        'top += 1',
        'for r in range(top, bottom + 1): res.append(matrix[r][right])',
        'right -= 1',
        'if top <= bottom: [res.append(matrix[bottom][c]) for c in range(right, left - 1, -1)]; bottom -= 1',
        'if left <= right: [res.append(matrix[r][left]) for r in range(bottom, top - 1, -1)]; left += 1',
      ],
    },
    tradeoffs: {
      bruteForce: 'Using a `visited` boolean matrix with direction vectors takes O(m * n) extra space.',
      optimal: 'Shrinking `top, bottom, left, right` boundaries visits all `m * n` cells in O(m * n) time and O(1) auxiliary space.',
      edgeCases: [
        '`1 x n` single row or `m x 1` single column — inner guards prevent duplicate appends.',
        '`1 x 1` matrix (`[[7]]`) — appends `7` on top pass and exits cleanly.',
        'Empty matrix `[]` — guard at top returns `[]`.',
      ],
      interviewScript: 'By maintaining four shrinking boundaries (`top`, `bottom`, `left`, `right`), we peel off one rectangular layer per iteration in O(m * n) time and O(1) extra space. Guarding the bottom and left passes prevents double-counting when a non-square matrix collapses to a single row or column.',
    },
    productionUseCase: {
      system: 'Image Rasterization & Display Buffer Scanning',
      detail: 'Spiral and Hilbert-curve grid scans traverse 2D sensor/tile blocks sequentially without allocating auxiliary visited masks.',
    },
  },
  {
    day: 18,
    visualKind: 'binary-search',
    defaultInput: '[[1,4,7],[2,5,8],[3,6,9]] | 5',
    constraints: '1 <= m, n <= 300; each row & col sorted ascending; O(m + n) time, O(1) space',
    patternDetector: {
      question: 'In a matrix where every row and column is sorted ascending, why start staircase search from the top-right corner `(0, n - 1)`?',
      options: [
        'Top-right always contains the matrix median',
        'Top-left lets you eliminate a row and column simultaneously',
        'Moving left strictly decreases values and moving down strictly increases values, eliminating a whole row or column each step',
        'It visits all `m * n` cells in spiral order',
      ],
      correctIndex: 2,
      targetComplexity: 'O(m + n) time, O(1) space',
      invariant: 'Every cell above `row` or to the right of `col` has already been ruled out relative to `target`.',
    },
    bugHunt: {
      title: 'Column Zero Excluded by Strict Comparison',
      buggyCode: `def search_matrix(matrix, target):
    r, c = 0, len(matrix[0]) - 1
    while r < len(matrix) and c > 0:
        if matrix[r][c] == target:
            return True
        elif matrix[r][c] > target:
            c -= 1
        else:
            r += 1
    return False`,
      bugLine: 3,
      hint: 'What happens if `target` sits in the leftmost column (`c == 0`)?',
      fixSummary: 'Change `c > 0` to `c >= 0` so column `0` is searched before returning `False`.',
    },
    parsons: {
      prompt: 'Order the top-right staircase search loop.',
      orderedLines: [
        'r, c = 0, len(matrix[0]) - 1',
        'while r < len(matrix) and c >= 0:',
        '    if matrix[r][c] == target: return True',
        '    elif matrix[r][c] > target: c -= 1',
        '    else: r += 1',
        'return False',
      ],
    },
    tradeoffs: {
      bruteForce: 'Scanning every cell takes O(m * n) time; binary-searching every row takes O(m log n) time.',
      optimal: 'Top-right staircase search discards one row or column per comparison, finishing in O(m + n) time and O(1) space.',
      edgeCases: [
        'Target smaller than `matrix[0][0]` — `c` walks down to `-1` along row `0` and returns `False`.',
        'Target in column `0` or bottom row — requires `c >= 0` and `r < len(matrix)`.',
        '`1 x 1` matrix (`[[1]]`) — checks `(0, 0)` directly.',
      ],
      interviewScript: 'Starting at top-right gives a monotonic decision fork: if `matrix[r][c] > target`, every element below it in column `c` is even larger so we step left (`c -= 1`); if smaller, everything to its left in row `r` is smaller so we step down (`r += 1`). That bounds total steps to at most `m + n`.',
    },
    productionUseCase: {
      system: 'Columnar Analytics & Sorted Partition Pruning',
      detail: 'Query planners prune sorted 2D min/max zone maps from corner bounds in linear-in-dimensions time before scanning blocks.',
    },
  },

  // ================= PHASE 4: Hashing & String Algorithms (Days 19-24) =================
  {
    day: 19,
    visualKind: 'hash-map',
    defaultInput: '["eat","tea","tan","ate","nat","bat"]',
    constraints: '1 <= len(strs) <= 10^4; 0 <= len(s) <= 100 lowercase English letters; O(N * K) time',
    patternDetector: {
      question: 'You want to group anagrams in `O(N * K)` time (avoiding `O(K log K)` sorting per word) using a Python dictionary. What must the dictionary key be?',
      options: [
        'A mutable 26-element `list` of character counts',
        'An immutable `tuple(count)` of the 26 letter frequencies',
        'The length `len(s)` alone',
        'The sum of ASCII codes `sum(map(ord, s))`',
      ],
      correctIndex: 1,
      targetComplexity: 'O(N * K) time, O(N * K) space',
      invariant: 'Two strings are anagrams if and only if they map to the exact same 26-letter frequency tuple.',
    },
    bugHunt: {
      title: 'Unhashable List Used as Dictionary Key',
      buggyCode: `def group_anagrams(strs):
    groups = {}
    for s in strs:
        count = [0] * 26
        for c in s:
            count[ord(c) - ord("a")] += 1
        groups.setdefault(count, []).append(s)
    return list(groups.values())`,
      bugLine: 7,
      hint: 'In Python, can a mutable `list` be hashed into a `dict` key?',
      fixSummary: 'Convert `count` to `tuple(count)` before calling `groups.setdefault(tuple(count), [])`.',
    },
    parsons: {
      prompt: 'Order the O(N * K) anagram grouping algorithm.',
      orderedLines: [
        'groups = defaultdict(list)',
        'for s in strs:',
        '    count = [0] * 26',
        '    for c in s: count[ord(c) - ord("a")] += 1',
        '    groups[tuple(count)].append(s)',
        'return list(groups.values())',
      ],
    },
    tradeoffs: {
      bruteForce: 'Comparing every pair of strings takes O(N^2 * K); using `"".join(sorted(s))` as key takes O(N * K log K) time.',
      optimal: 'Building a 26-int frequency tuple key takes O(K) per word, achieving O(N * K) total time and O(N * K) space.',
      edgeCases: [
        'Empty string `[""]` — all-zero 26-tuple groups empty strings together.',
        'ASCII sums collide (`"ac"` and `"bb"` both sum to 196) — never use ASCII sum as key.',
        'Unicode/mixed alphabets — use `"".join(sorted(s))` when alphabet is unbounded.',
      ],
      interviewScript: 'Two words are anagrams iff their 26-letter frequency vectors match. Hashing `tuple(count)` into a `defaultdict(list)` avoids sorting each string, reducing runtime from O(N * K log K) to O(N * K).',
    },
    productionUseCase: {
      system: 'Search Query Canonicalization & Deduplication',
      detail: 'E-commerce search engines canonicalize unordered multi-word queries or bag-of-tokens keys to share cached result sets.',
    },
  },
  {
    day: 20,
    visualKind: 'heap',
    defaultInput: '[1, 1, 1, 2, 2, 3] | 2',
    constraints: '1 <= len(nums) <= 10^5; 1 <= k <= unique count; target O(n) or O(n log k) time',
    patternDetector: {
      question: 'After counting frequencies with `Counter(nums)`, how can you extract the `k` most frequent elements in linear `O(n)` time without sorting?',
      options: [
        'Run Insertion Sort on `nums` first',
        'Use Floyd’s cycle detection on the counts',
        'Binary search `nums` for `k`',
        'Create `len(nums) + 1` frequency buckets (`freq[cnt].append(num)`) and scan from high to low',
      ],
      correctIndex: 3,
      targetComplexity: 'O(n) time, O(n) space',
      invariant: 'Every distinct number has frequency `1 <= cnt <= len(nums)`, so scanning `freq` from `n` down to `1` yields items in strictly non-increasing frequency order.',
    },
    bugHunt: {
      title: 'Bucket Array Missing Slot for Count == len(nums)',
      buggyCode: `def top_k_frequent(nums, k):
    count = Counter(nums)
    freq = [[] for _ in range(len(nums))]
    for num, cnt in count.items():
        freq[cnt].append(num)
    res = []
    for i in range(len(freq) - 1, 0, -1):
        res.extend(freq[i])
        if len(res) >= k: return res[:k]
    return res`,
      bugLine: 3,
      hint: 'Test `nums = [1], k = 1`: what is `cnt` and what is the max valid index of `freq`?',
      fixSummary: 'Allocate `len(nums) + 1` buckets (`range(len(nums) + 1)`) so a frequency equal to `len(nums)` fits without `IndexError`.',
    },
    parsons: {
      prompt: 'Order the O(n) bucket-sort algorithm for Top K Frequent Elements.',
      orderedLines: [
        'count = Counter(nums)',
        'freq = [[] for _ in range(len(nums) + 1)]',
        'for num, cnt in count.items(): freq[cnt].append(num)',
        'res = []',
        'for i in range(len(freq) - 1, 0, -1):',
        '    res.extend(freq[i]); if len(res) >= k: return res[:k]',
      ],
    },
    tradeoffs: {
      bruteForce: 'Sorting all unique entries by frequency takes O(n log n) time; a size-`k` min-heap takes O(n log k) time and O(n) space.',
      optimal: 'Bucket sort indexed by frequency `1..n` runs in linear O(n) time and O(n) space.',
      edgeCases: [
        'Single unique value (`[1], k = 1` or `[5, 5, 5], k = 1`) — `cnt == len(nums)` requires `n + 1` buckets.',
        'Frequency ties when `len(res)` overshoots `k` — slicing `res[:k]` ensures exact length `k`.',
        'Negative integers in `nums` — dictionary keys handle negative numbers naturally.',
      ],
      interviewScript: 'We count occurrences in O(n) with `Counter`, then invert `{num: cnt}` into frequency buckets sized `len(nums) + 1` since no item can appear more than `n` times. Scanning buckets backward from `n` to `1` collects the top `k` elements in O(n) total time.',
    },
    productionUseCase: {
      system: 'Heavy-Hitter Telemetry & Trending Hashtag Pipelines',
      detail: 'Stream processors and CDN analytics rank top-K hot keys, IP addresses, or search queries over bounded time windows.',
    },
  },
  {
    day: 21,
    visualKind: 'two-pointers',
    defaultInput: '"sadbutsad" | "sad"',
    constraints: '1 <= len(haystack), len(needle) <= 10^4; worst-case O(n + m) time, O(m) space',
    patternDetector: {
      question: 'On a mismatch at `haystack[i] != needle[j]`, how does KMP avoid resetting `i` backward like naive O(n * m) search?',
      options: [
        'It consults `lps[j - 1]` to fall `j` back to the longest proper prefix that matches the already-scanned suffix',
        'It restarts both `i` and `j` from `0`',
        'It hashes every substring of length `m` into a set',
        'It skips `m` characters forward in `haystack` unconditionally',
      ],
      correctIndex: 0,
      targetComplexity: 'O(n + m) time, O(m) space',
      invariant: '`needle[0..j-1]` always equals the suffix `haystack[i-j..i-1]`, and `i` never moves backward.',
    },
    bugHunt: {
      title: 'Off-by-One LPS Fallback Index',
      buggyCode: `def build_lps(needle):
    lps = [0] * len(needle)
    prev, i = 0, 1
    while i < len(needle):
        if needle[i] == needle[prev]:
            prev += 1; lps[i] = prev; i += 1
        elif prev == 0:
            i += 1
        else:
            prev = lps[prev]`,
      bugLine: 10,
      hint: 'When `needle[i] != needle[prev]`, `prev` is the length of the matched prefix (`0..prev-1`). Which index holds its LPS?',
      fixSummary: 'Use `prev = lps[prev - 1]` instead of `lps[prev]` so `prev` strictly decreases (avoiding infinite loops) to the next shorter border.',
    },
    parsons: {
      prompt: 'Order the KMP matching loop once `lps` is built.',
      orderedLines: [
        'i = j = 0',
        'while i < len(haystack):',
        '    if haystack[i] == needle[j]: i += 1; j += 1',
        '    elif j == 0: i += 1',
        '    else: j = lps[j - 1]',
        '    if j == len(needle): return i - j',
      ],
    },
    tradeoffs: {
      bruteForce: 'Naive sliding comparison resets `i` on mismatch, degrading to O(n * m) on repetitive strings like `"aaaa...b"`.',
      optimal: 'KMP precomputes the `lps` failure table in O(m) and scans `haystack` without backtracking `i` in O(n), totaling O(n + m) time and O(m) space.',
      edgeCases: [
        'Empty `needle` (`""`) — return `0` immediately.',
        'Repeated prefix patterns (`needle = "ababac"`, `haystack = "abababac"`) — tests partial fallback via `lps[j - 1]`.',
        '`len(needle) > len(haystack)` — loop finishes and returns `-1`.',
      ],
      interviewScript: 'Naive substring matching degrades to O(n * m) when long partial prefixes keep failing at the last character. KMP precomputes the longest proper prefix-suffix (`lps`) array in O(m) time so on mismatch we only shift the pattern pointer `j = lps[j - 1]` while `i` moves strictly forward in O(n + m) total time.',
    },
    productionUseCase: {
      system: 'Intrusion Detection Systems & Grep Engines',
      detail: 'Network packet inspectors and log search tools avoid worst-case backtracking DoS on repetitive payloads using deterministic failure automata.',
    },
  },
  {
    day: 22,
    visualKind: 'sliding-window',
    defaultInput: '"abcd" | "cdabcdab"',
    constraints: '1 <= len(a), len(b) <= 10^4; O(len(a) + len(b)) time with rolling hash / KMP',
    patternDetector: {
      question: 'If `rep = ceil(len(b) / len(a))` is the minimum number of copies of `a` whose length is `>= len(b)`, why do we only ever need to check `rep` and `rep + 1`?',
      options: [
        'Because `b` can never be longer than `2 * len(a)`',
        'Because repeating more than `rep + 1` times resets the rolling hash',
        'At most one extra copy covers a match that begins mid-way inside the first copy of `a` and spills past copy `rep`',
        'Because `a` must be sorted alphabetically',
      ],
      correctIndex: 2,
      targetComplexity: 'O(len(a) + len(b)) time, O(len(b)) space',
      invariant: 'Any valid start offset `0 <= offset < len(a)` spans at most `offset + len(b) <= (rep + 1) * len(a)` characters.',
    },
    bugHunt: {
      title: 'Decrementing Instead of Incrementing Repeat Bound',
      buggyCode: `def repeated_string_match(a, b):
    if not b:
        return 0
    rep = (len(b) + len(a) - 1) // len(a)
    if b in a * rep:
        return rep
    if b in a * (rep - 1):
        return rep + 1
    return -1`,
      bugLine: 7,
      hint: 'Trace `a = "abcd", b = "cdabcdab"`: `rep` is `2` (`"abcdabcd"`), which is too short at the seam. What repeat count should the second check test?',
      fixSummary: 'Check `a * (rep + 1)` instead of `a * (rep - 1)` to cover matches crossing the `rep`-th boundary.',
    },
    parsons: {
      prompt: 'Order the bounded repeat check for Repeated String Match.',
      orderedLines: [
        'if not b: return 0',
        'rep = (len(b) + len(a) - 1) // len(a)',
        'if b in a * rep: return rep',
        'if b in a * (rep + 1): return rep + 1',
        'return -1',
      ],
    },
    tradeoffs: {
      bruteForce: 'Appending `a` indefinitely without an upper bound would loop forever when `b` cannot be formed.',
      optimal: 'Bounding repeats to `ceil(len(b) / len(a))` and `+ 1` (checked via rolling hash or KMP) runs in O(len(a) + len(b)) worst-case time.',
      edgeCases: [
        '`len(b) < len(a)` (`a = "abcd", b = "da"`) — `rep = 1`, `rep + 1 = 2` catches wraparound `"cdab..."`.',
        'Character in `b` absent from `a` — quick `set(b).issubset(set(a))` short-circuits `-1`.',
        'Exact multiple (`a = "a", b = "aa"`) — returns `rep = 2` on first check.',
      ],
      interviewScript: 'Once repeated `a` reaches at least `len(b)` (`rep = ceil(len(b) / len(a))`), any valid match starting inside the first copy of `a` can spill over by at most one extra copy (`rep + 1`). Checking `rep` then `rep + 1` with Rabin-Karp or KMP guarantees both correctness and an exact termination bound.',
    },
    productionUseCase: {
      system: 'Plagiarism Detection & Cyclic Frame Synchronization',
      detail: 'Rabin-Karp rolling hashes align repeating byte frames and detect shifted/chunked document overlaps in linear time.',
    },
  },
  {
    day: 23,
    visualKind: 'tree-dfs',
    defaultInput: '["insert:apple", "search:apple", "search:app", "startsWith:app"]',
    constraints: 'word/prefix length L <= 2000; up to 3 * 10^4 ops; O(L) time per operation',
    patternDetector: {
      question: 'After inserting `"apple"` into a Trie, `search("app")` must return `False` while `startsWith("app")` returns `True`. What distinguishes them?',
      options: [
        'Counting total characters stored in the Trie',
        'Storing `"app"` in a separate binary search tree',
        'Sorting children keys alphabetically',
        'A boolean `is_end` marker on each `TrieNode` indicating a complete inserted word ends at that node',
      ],
      correctIndex: 3,
      targetComplexity: 'O(L) time per op, O(total chars) space',
      invariant: 'Walking `ch` along `root` matches a prefix iff every edge exists, and matches a whole word iff the final node also has `is_end == True`.',
    },
    bugHunt: {
      title: 'Missing Word-End Flag Check in Trie Search',
      buggyCode: `def trie_search(root, word):
    node = root
    for ch in word:
        if ch not in node.children:
            return False
        node = node.children[ch]
    return True`,
      bugLine: 7,
      hint: 'If `"apple"` was inserted and you call `trie_search(root, "app")`, what does this function return?',
      fixSummary: 'Return `node.is_end` instead of `True` on line 7 so mere prefixes of longer words do not falsely report as exact matches.',
    },
    parsons: {
      prompt: 'Order the `insert(word)` steps in a Trie.',
      orderedLines: [
        'node = self.root',
        'for ch in word:',
        '    if ch not in node.children:',
        '        node.children[ch] = TrieNode()',
        '    node = node.children[ch]',
        'node.is_end = True',
      ],
    },
    tradeoffs: {
      bruteForce: 'Scanning a list of `N` words for `startsWith(prefix)` takes O(N * L) time; storing all prefixes in a hash set uses O(N * L^2) memory.',
      optimal: 'A Trie shares common prefixes across words and answers `insert`, `search`, and `startsWith` in O(L) time independent of dictionary size `N`.',
      edgeCases: [
        'Prefix of an inserted word (`"app"` after `"apple"`) — `startsWith` is `True`, `search` is `False`.',
        'Inserting `"app"` after `"apple"` — must set `is_end = True` without overwriting existing `children`.',
        'Querying an empty string or unseen first letter — exits on first missing child.',
      ],
      interviewScript: 'A Trie stores characters along tree edges so shared prefixes share memory and every operation depends only on word length `L` rather than total words `N`. Keeping an `is_end` flag on each node cleanly separates exact word membership (`search`) from prefix existence (`startsWith`).',
    },
    productionUseCase: {
      system: 'Search Autocomplete & IP Longest-Prefix Routing',
      detail: 'IDE autocomplete engines and network CIDR routing tables (radix/Patricia tries) resolve prefix matches in O(key length) time.',
    },
  },
  {
    day: 24,
    visualKind: 'sliding-window',
    defaultInput: '"ab" | "eidbaooo"',
    constraints: '1 <= len(s1), len(s2) <= 10^4; lowercase English letters; O(len(s2)) time, O(1) space',
    patternDetector: {
      question: 'When testing if any permutation of `s1` appears as a contiguous substring of `s2`, what fixed-window invariant makes it O(n)?',
      options: [
        'Generating all `len(s1)!` permutations and running KMP on each',
        'A substring of length `len(s1)` is a permutation of `s1` iff its 26-letter frequency vector equals `s1`’s frequency vector',
        'Sorting every `len(s1)` slice of `s2` with Merge Sort',
        'Checking if `set(s1) == set(s2)`',
      ],
      correctIndex: 1,
      targetComplexity: 'O(len(s2)) time, O(1) space (26 chars)',
      invariant: '`c2` always holds the exact 26-letter frequency counts of the current `len(s1)`-wide window in `s2`.',
    },
    bugHunt: {
      title: 'Wrong Outgoing Character Index in Window Slide',
      buggyCode: `def check_inclusion(s1, s2):
    if len(s1) > len(s2): return False
    c1, c2 = [0] * 26, [0] * 26
    for a, b in zip(s1, s2): c1[ord(a) - 97] += 1; c2[ord(b) - 97] += 1
    if c1 == c2: return True
    for i in range(len(s1), len(s2)):
        c2[ord(s2[i]) - 97] += 1
        c2[ord(s2[i - len(s1) + 1]) - 97] -= 1
        if c1 == c2: return True
    return False`,
      bugLine: 8,
      hint: 'When `s2[i]` enters the window of length `len(s1)`, which character just left the left edge?',
      fixSummary: 'Decrement index `i - len(s1)` instead of `i - len(s1) + 1` so the outgoing character is removed rather than one still inside the window.',
    },
    parsons: {
      prompt: 'Order the O(n) fixed-window permutation match over `s2`.',
      orderedLines: [
        'if len(s1) > len(s2): return False',
        'for a, b in zip(s1, s2): c1[ord(a) - 97] += 1; c2[ord(b) - 97] += 1',
        'if c1 == c2: return True',
        'for i in range(len(s1), len(s2)):',
        '    c2[ord(s2[i]) - 97] += 1; c2[ord(s2[i - len(s1)]) - 97] -= 1',
        '    if c1 == c2: return True',
      ],
    },
    tradeoffs: {
      bruteForce: 'Sorting every window of size `m = len(s1)` takes O(n * m log m) time; generating permutations is O(m!).',
      optimal: 'Sliding a `len(s1)` window across `s2` with 26-slot frequency arrays runs in O(n) time and O(1) space.',
      edgeCases: [
        '`len(s1) > len(s2)` — immediate `False` before indexing.',
        'Exact match at index `0` (`"ab", "ba"`) — must check `c1 == c2` before the slide loop.',
        'Repeated letters (`"adc", "dcda"`) — counts (`{a:1, c:1, d:1}`) distinguish duplicates from `set()` checks.',
      ],
      interviewScript: 'Two strings are permutations iff their character frequencies match. By maintaining two 26-element count arrays and sliding a window of length `len(s1)` across `s2` in O(1) per character, we check every candidate substring in O(n) time and O(1) space.',
    },
    productionUseCase: {
      system: 'Bioinformatics DNA Motif & Anagram Detection',
      detail: 'Genomic sequence scanners slide fixed k-mer composition windows across long DNA reads to locate nucleotide-composition motifs in linear time.',
    },
  },

  // ================= PHASE 5: Linked Lists (Days 25-29) =================
  {
    day: 25,
    visualKind: 'linked-list',
    defaultInput: '[1, 2, 3, 4, 5]',
    constraints: '0 <= nodes <= 5000; iterative in-place pointer reversal; O(n) time, O(1) space',
    patternDetector: {
      question: 'When reversing a singly linked list iteratively in O(1) space, what pointer sequence prevents losing the remaining tail nodes?',
      options: [
        'Set `curr.next = prev` first, then read `curr.next` to advance',
        'Reverse only the node `.val` fields without touching `.next`',
        'Save `nxt = curr.next`, point `curr.next = prev`, then advance `prev = curr` and `curr = nxt`',
        'Push all nodes onto a stack for O(1) space',
      ],
      correctIndex: 2,
      targetComplexity: 'O(n) time, O(1) space',
      invariant: '`prev` points to the already-reversed prefix head while `curr` points to the remaining unreversed suffix head.',
    },
    bugHunt: {
      title: 'Pointer Rewired Before Saving Next Node',
      buggyCode: `def reverse_list(head):
    prev = None
    curr = head
    while curr:
        curr.next = prev
        nxt = curr.next
        prev = curr
        curr = nxt
    return prev`,
      bugLine: 5,
      hint: 'Once `curr.next = prev` executes on line 5, what does `nxt = curr.next` read on line 6?',
      fixSummary: 'Save `nxt = curr.next` BEFORE mutating `curr.next = prev` so the link to the rest of the list is preserved.',
    },
    parsons: {
      prompt: 'Order the iterative three-pointer linked list reversal.',
      orderedLines: [
        'prev, curr = None, head',
        'while curr:',
        '    nxt = curr.next',
        '    curr.next = prev',
        '    prev = curr',
        '    curr = nxt',
      ],
    },
    tradeoffs: {
      bruteForce: 'Collecting values into an array or using recursion consumes O(n) auxiliary memory/call-stack space.',
      optimal: 'Three-pointer iterative reversal rewires `.next` links in a single pass using O(n) time and O(1) space.',
      edgeCases: [
        'Empty list (`head = None`) — `while curr` exits immediately and returns `None`.',
        'Single node (`[1]`) — `curr.next` becomes `None`, returns that node.',
        'Two nodes (`[1, 2]`) — verifies `head.next` is properly terminated with `None` (no 2-cycle).',
      ],
      interviewScript: 'We maintain `prev` (the reversed head so far) and `curr` (the next node to process). On each step we stash `nxt = curr.next` before reversing `curr.next = prev`, advancing both pointers to finish in O(n) time and O(1) auxiliary space.',
    },
    productionUseCase: {
      system: 'Undo History Chains & Lock-Free Stack Reversal',
      detail: 'Lock-free Treiber stacks and transactional journal chains batch-pop LIFO node lists and reverse links in O(1) extra memory to replay in FIFO order.',
    },
  },
  {
    day: 26,
    visualKind: 'linked-list',
    defaultInput: 'addAtHead(1) -> addAtTail(3) -> addAtIndex(1,2) -> get(1)',
    constraints: 'Up to 2000 operations; O(1) head/tail ops, O(min(k, n-k)) indexed lookup',
    patternDetector: {
      question: 'Why do industrial doubly linked list implementations wrap real nodes between dummy `head` and `tail` sentinel nodes?',
      options: [
        'Every real node always has non-null `prev` and `next` neighbors, eliminating empty/head/tail null-check branches',
        'Sentinels compress `int` payloads by 50%',
        'Sentinels make `get(index)` run in O(1) random access',
        'Python forbids `None` inside class attributes',
      ],
      correctIndex: 0,
      targetComplexity: 'O(1) head/tail ops, O(n) index ops',
      invariant: '`head.next` and `tail.prev` always bound all active data nodes, with `head.prev is None` and `tail.next is None`.',
    },
    bugHunt: {
      title: 'Corrupted Backward Link on Node Insertion',
      buggyCode: `def insert_between(pred, succ, val):
    node = Node(val)
    node.prev = pred
    node.next = succ
    pred.next = node
    succ.next = node
    return node`,
      bugLine: 6,
      hint: 'Check which pointer on `succ` should point backward to the newly inserted `node`.',
      fixSummary: 'Set `succ.prev = node` instead of `succ.next = node` so `succ` links back to `node` while keeping its forward neighbor intact.',
    },
    parsons: {
      prompt: 'Order the four pointer assignments when splicing `node` between `pred` and `succ`.',
      orderedLines: [
        'node = Node(val)',
        'node.prev = pred',
        'node.next = succ',
        'pred.next = node',
        'succ.prev = node',
      ],
    },
    tradeoffs: {
      bruteForce: 'A dynamic array (`list`) gives O(1) `get(index)` but O(n) `addAtHead`; a singly linked list gives O(1) `addAtHead` but O(n) `addAtTail` without a tail pointer and cannot delete a given node in O(1).',
      optimal: 'A sentinel doubly linked list delivers branchless O(1) head/tail insert/delete and O(1) node removal given a node reference, plus bidirectional `min(idx, size - idx)` traversal.',
      edgeCases: [
        '`get(idx)` or `deleteAtIndex(idx)` on empty list or `idx >= size` — return `-1` / no-op.',
        '`addAtIndex(size, val)` — valid append at tail; `idx > size` must be ignored.',
        'Deleting the only remaining node — sentinels ensure `head.next == tail` cleanly.',
      ],
      interviewScript: 'Using dummy `head` and `tail` sentinels guarantees every real node sits between two non-null neighbors, making insert and unlink completely branchless. Given a node pointer, removal takes O(1) time, and indexed access can walk from whichever end is closer in `O(min(k, n - k))`.',
    },
    productionUseCase: {
      system: 'Linux Kernel `list_head` & Browser Tab History',
      detail: 'OS kernels and text-editor buffer managers use circular/sentinel doubly linked lists for O(1) task queue insertion and removal.',
    },
  },
  {
    day: 27,
    visualKind: 'linked-list',
    defaultInput: '[1, 2, 3, 4, 5] | 2, 4',
    constraints: '1 <= left <= right <= n <= 500; single pass O(n) time, O(1) space',
    patternDetector: {
      question: 'In `reverse_between(head, left, right)`, how does head-insertion splicing reverse the sublist in a single pass?',
      options: [
        'Split the list into an array, reverse the slice, and allocate brand new nodes',
        'Advance `prev` inside the inner reversal loop',
        'Swap `head` and `tail` directly when `left == 1`',
        'Keep `prev` fixed at `left - 1` and `curr` at the original `left` node, repeatedly pulling `curr.next` immediately after `prev`',
      ],
      correctIndex: 3,
      targetComplexity: 'O(n) time, O(1) space',
      invariant: '`prev.next` always points to the front of the growing reversed sublist, while `curr` tracks its tail connected to `right + 1`.',
    },
    bugHunt: {
      title: 'Returning Stale Head When Left Equals 1',
      buggyCode: `def reverse_between(head, left, right):
    dummy = ListNode(0, head)
    prev = dummy
    for _ in range(left - 1):
        prev = prev.next
    curr = prev.next
    for _ in range(right - left):
        nxt = curr.next
        curr.next = nxt.next; nxt.next = prev.next; prev.next = nxt
    return head`,
      bugLine: 10,
      hint: 'Trace `[1, 2, 3], left = 1, right = 3`: which node does `head` still point to at the end?',
      fixSummary: 'Return `dummy.next` instead of `head` because when `left == 1`, the original `head` moves to the end of the reversed sublist.',
    },
    parsons: {
      prompt: 'Order one head-insertion splice step inside `for _ in range(right - left):`.',
      orderedLines: [
        'nxt = curr.next',
        'curr.next = nxt.next',
        'nxt.next = prev.next',
        'prev.next = nxt',
      ],
    },
    tradeoffs: {
      bruteForce: 'Two-pass reversal locates `left` and `right`, detaches the sublist, reverses it, and reconnects it—more edge cases when `left == 1`.',
      optimal: 'Dummy head + head-insertion splicing reverses `[left, right]` in one linear O(n) pass with O(1) extra space.',
      edgeCases: [
        '`left == right` (e.g., `[5], 1, 1`) — `range(0)` does zero splices and returns unchanged list.',
        '`left == 1` (`[1, 2, 3], 1, 3`) — `dummy.next` tracks the new head (`3`).',
        '`right == n` — `curr.next` cleanly becomes `None` on the final splice.',
      ],
      interviewScript: 'Attaching a `dummy` node before `head` lets us walk `prev` to `left - 1` uniformly even when `left == 1`. Then `right - left` times we detach `nxt = curr.next` and splice it right after `prev`, finishing in one pass with O(1) space and returning `dummy.next`.',
    },
    productionUseCase: {
      system: 'Batched Block Reordering in Packet Buffers',
      detail: 'Network/media editors reverse or reorder a bounded range of linked frames in-place without reallocating surrounding descriptor nodes.',
    },
  },
  {
    day: 28,
    visualKind: 'linked-list',
    defaultInput: '[3, 2, 0, -4] | pos=1',
    constraints: '0 <= nodes <= 10^4; O(n) time and strictly O(1) auxiliary space',
    patternDetector: {
      question: 'After `slow` (1 step) and `fast` (2 steps) collide inside a cycle, why does resetting `slow = head` and moving BOTH by 1 step find the cycle entry?',
      options: [
        'Because `fast` always stops at the node right before the cycle',
        'Because `slow` moves backward after resetting',
        'Since `2(x + a) = x + a + k*y`, distance `x` from `head` to entry equals `k*y - a` steps from the meeting point',
        'Only when the cycle has prime length',
      ],
      correctIndex: 2,
      targetComplexity: 'O(n) time, O(1) space',
      invariant: 'In phase 2, `slow` and `fast` are separated by an exact multiple of the cycle length `y`, so they first coincide at the cycle start.',
    },
    bugHunt: {
      title: 'Wrong Speed in Phase 2 Pointer Alignment',
      buggyCode: `def detect_cycle(head):
    slow = fast = head
    while fast and fast.next:
        slow = slow.next; fast = fast.next.next
        if slow == fast:
            slow = head
            while slow != fast:
                slow = slow.next; fast = fast.next.next
            return slow
    return None`,
      bugLine: 8,
      hint: 'In phase 2 (after `slow = head`), both pointers must travel equal distance `x` at the same speed.',
      fixSummary: 'Advance `fast = fast.next` (1 step, not 2) in the phase-2 loop so both pointers meet cleanly at the cycle entry.',
    },
    parsons: {
      prompt: 'Order the two phases of Floyd’s Cycle II algorithm.',
      orderedLines: [
        'slow = fast = head',
        'while fast and fast.next:',
        '    slow = slow.next; fast = fast.next.next',
        '    if slow == fast:',
        '        slow = head',
        '        while slow != fast: slow = slow.next; fast = fast.next',
      ],
    },
    tradeoffs: {
      bruteForce: 'Storing visited node references in a `set()` finds the first repeat in O(n) time but uses O(n) extra memory.',
      optimal: 'Floyd’s tortoise-and-hare algorithm detects the cycle and locates its exact start node in O(n) time and O(1) space.',
      edgeCases: [
        'No cycle (`pos = -1` or `[1]`) — `fast` hits `None` and returns `None` / `-1`.',
        'Cycle starts at `head` (`pos = 0`, `[1, 2]`) — phase 2 `while slow != fast` skips immediately and returns `head`.',
        'Self-loop on single node (`[1], pos = 0`) — collides after 1 step and returns index `0`.',
      ],
      interviewScript: 'A hash set solves cycle entry in O(n) space, whereas Floyd’s two-pointer algorithm achieves O(1) space. Once `slow` and `fast` meet inside the loop, `x = k*y - a` guarantees that resetting `slow` to `head` and walking both 1 step at a time brings them together at the cycle entry.',
    },
    productionUseCase: {
      system: 'PRNG Period Detection & Symbolic Reference Leak Checks',
      detail: 'Pseudorandom sequence analyzers and Pollard’s rho integer factorization use Floyd’s cycle detection to find repeats in O(1) memory.',
    },
  },
  {
    day: 29,
    visualKind: 'linked-list',
    defaultInput: '[1, 2, 4] | [1, 3, 4]',
    constraints: '0 <= len(l1), len(l2) <= 50; sorted non-decreasing; O(n + m) time, O(1) space',
    patternDetector: {
      question: 'When merging two sorted linked lists iteratively, what happens once either `l1` or `l2` reaches `None`?',
      options: [
        'Loop through the remaining list node by node allocating copies',
        'Attach the non-empty tail in O(1) via `cur.next = l1 if l1 else l2` because its remaining nodes are already sorted and linked',
        'Discard the remaining nodes',
        'Run Quick Sort on `dummy.next`',
      ],
      correctIndex: 1,
      targetComplexity: 'O(n + m) time, O(1) space',
      invariant: '`dummy.next .. cur` always forms a valid sorted chain containing the smallest elements seen so far.',
    },
    bugHunt: {
      title: 'Boolean `and` Drops Remaining List Tail',
      buggyCode: `def merge_two_lists(l1, l2):
    dummy = cur = ListNode(0)
    while l1 and l2:
        if l1.val <= l2.val:
            cur.next = l1; l1 = l1.next
        else:
            cur.next = l2; l2 = l2.next
        cur = cur.next
    cur.next = l1 and l2
    return dummy.next`,
      bugLine: 9,
      hint: 'When `while l1 and l2:` exits, at least one of `l1` or `l2` is `None`. What does `l1 and l2` evaluate to?',
      fixSummary: 'Use `cur.next = l1 or l2` (or `l1 if l1 else l2`) so the non-empty leftover list is attached instead of `None`.',
    },
    parsons: {
      prompt: 'Order the iterative merge of two sorted linked lists.',
      orderedLines: [
        'dummy = cur = ListNode(0)',
        'while l1 and l2:',
        '    if l1.val <= l2.val: cur.next = l1; l1 = l1.next',
        '    else: cur.next = l2; l2 = l2.next',
        '    cur = cur.next',
        'cur.next = l1 or l2; return dummy.next',
      ],
    },
    tradeoffs: {
      bruteForce: 'Collecting values, calling `sort()`, and building new nodes takes O((n + m) log(n + m)) time and O(n + m) space.',
      optimal: 'Two-pointer splicing with a dummy node merges existing nodes in O(n + m) time and O(1) extra space.',
      edgeCases: [
        'Both lists empty (`[], []`) — loop skipped, `dummy.next` is `None`.',
        'One list empty (`[], [0]`) — `cur.next = l1 or l2` attaches `[0]` directly.',
        'Equal values (`l1.val == l2.val`) — `<=` preserves stability by picking `l1` first.',
      ],
      interviewScript: 'Using a `dummy` sentinel avoids empty-head edge cases while a `cur` pointer splices whichever of `l1` or `l2` has the smaller value. Once either pointer hits `None`, `cur.next = l1 or l2` attaches the remaining sorted chain in O(1), yielding O(n + m) time and O(1) space.',
    },
    productionUseCase: {
      system: 'K-Way Sorted Log Merging & LSM Compaction',
      detail: 'Distributed log viewers and storage compactions merge pre-sorted event streams sequentially without re-sorting already ordered tails.',
    },
  },

  // ================= PHASE 6: Stacks & Queues (Days 30-35) =================
  {
    day: 30,
    visualKind: 'stack',
    defaultInput: '"([{}])"',
    constraints: '1 <= len(s) <= 10^4; characters from `()[]{}`; target O(n) time, O(n) space',
    patternDetector: {
      question: 'Why do simple counters for `(`, `[`, and `{` fail on `([)]`, whereas a LIFO stack succeeds?',
      options: [
        'Counts ignore nesting order—a stack ensures every closing bracket matches the most recently opened unclosed bracket',
        'Counters cannot count past 100',
        'A stack runs in O(1) worst-case space',
        'Counting takes O(n^2) time',
      ],
      correctIndex: 0,
      targetComplexity: 'O(n) time, O(n) space',
      invariant: '`stack` stores all currently unclosed opening brackets in exact nesting order from outermost (bottom) to innermost (top).',
    },
    bugHunt: {
      title: 'Popping Without Emptiness Guard',
      buggyCode: `def is_valid(s):
    stack = []
    match = {")": "(", "}": "{", "]": "["}
    for ch in s:
        if ch in match:
            if stack.pop() != match[ch]:
                return False
        else:
            stack.append(ch)
    return len(stack) == 0`,
      bugLine: 6,
      hint: 'What happens if the input starts with a closing bracket like `s = "]"`?',
      fixSummary: 'Check `if not stack or stack.pop() != match[ch]:` so an empty stack returns `False` instead of raising `IndexError`.',
    },
    parsons: {
      prompt: 'Order the LIFO bracket validation algorithm.',
      orderedLines: [
        'stack = []',
        'match = {")": "(", "}": "{", "]": "["}',
        'for ch in s:',
        '    if ch in match:',
        '        if not stack or stack.pop() != match[ch]: return False',
        '    else: stack.append(ch)',
      ],
    },
    tradeoffs: {
      bruteForce: 'Repeatedly replacing `"()"`, `"[]"`, `"{}"` substrings in a loop takes O(n^2) time.',
      optimal: 'A single pass with a LIFO stack validates proper nesting and balance in O(n) time and O(n) worst-case space.',
      edgeCases: [
        'Closing bracket on empty stack (`")"`) — must return `False` without crashing.',
        'Unclosed opening brackets (`"((("`) — `return not stack` catches leftover openings.',
        'Interleaved mismatch (`"([)]"`) — top of stack mismatches immediately.',
      ],
      interviewScript: 'We push opening brackets onto a stack and, on each closing bracket, verify the stack is non-empty and its top matches the corresponding opener. Checking `not stack` at the end catches unclosed openings in O(n) time and O(n) space.',
    },
    productionUseCase: {
      system: 'IDE Syntax Highlighters & JSON/HTML Token Parsers',
      detail: 'Lexers and linters maintain a delimiter stack to report unmatched braces, tags, and indentation scopes in a single pass.',
    },
  },
  {
    day: 31,
    visualKind: 'stack',
    defaultInput: '["2", "1", "+", "3", "*"]',
    constraints: '1 <= len(tokens) <= 10^4; division truncates toward zero; O(n) time, O(n) space',
    patternDetector: {
      question: 'When popping two operands for `"-"` or `"/"` in Reverse Polish Notation, which popped value is the left operand and how should Python divide?',
      options: [
        'Pop `a` first then `b` (`a - b`), and divide with `a // b`',
        'Evaluate operators from right to left using recursion',
        'Sort numbers before popping',
        'Pop `b` first then `a` (`a - b`), and divide with `int(a / b)` to truncate toward zero',
      ],
      correctIndex: 3,
      targetComplexity: 'O(n) time, O(n) space',
      invariant: '`stack` always holds the evaluated numeric results of all completed sub-expressions seen so far.',
    },
    bugHunt: {
      title: 'Floor Division Instead of Truncation Toward Zero',
      buggyCode: `def eval_rpn(tokens):
    st = []
    for t in tokens:
        if t in {"+", "-", "*", "/"}:
            b, a = st.pop(), st.pop()
            if t == "+": st.append(a + b)
            elif t == "-": st.append(a - b)
            else: st.append(a * b if t == "*" else a // b)
        else: st.append(int(t))
    return st[0]`,
      bugLine: 8,
      hint: 'Test `["6", "-132", "/"]` in Python: what is `6 // -132` vs `int(6 / -132)`?',
      fixSummary: 'Replace `a // b` with `int(a / b)` on line 8 because Python `//` floors toward `-inf` whereas RPN requires truncation toward `0`.',
    },
    parsons: {
      prompt: 'Order the RPN stack evaluator steps.',
      orderedLines: [
        'for t in tokens:',
        '    if t in {"+", "-", "*", "/"}:',
        '        b, a = st.pop(), st.pop()',
        '        st.append(apply_op(a, b, t))',
        '    else: st.append(int(t))',
        'return st[0]',
      ],
    },
    tradeoffs: {
      bruteForce: 'Converting postfix back to an infix AST before evaluating requires extra tree node allocations.',
      optimal: 'A single-pass value stack evaluates valid RPN expressions directly in O(n) time and O(n) space.',
      edgeCases: [
        'Negative division (`6 / -132`) — `6 // -132 == -1`, while `int(6 / -132) == 0`.',
        'Non-commutative subtraction/division (`["4", "13", "5", "/", "+"]`) — must compute `a op b` where `b` is popped first.',
        'Single integer token (`["42"]`) — loop pushes `42` and returns `st[0]`.',
      ],
      interviewScript: 'Postfix notation removes all precedence ambiguity: numbers push onto the stack, and operators pop `b` then `a` to push `a op b`. In Python, the key subtlety is using `int(a / b)` instead of `a // b` so negative division truncates toward zero in O(n) time.',
    },
    productionUseCase: {
      system: 'JVM / WebAssembly Stack Virtual Machines & Calculators',
      detail: 'Stack-based bytecode VMs execute arithmetic instructions by popping operands from an evaluation stack and pushing results.',
    },
  },
  {
    day: 32,
    visualKind: 'monotonic-stack',
    defaultInput: '[4, 1, 2] | [1, 3, 4, 2]',
    constraints: '1 <= len(nums1) <= len(nums2) <= 1000; all elements unique; O(n + m) time',
    patternDetector: {
      question: 'Why does a monotonic decreasing stack find the Next Greater Element for every item in `nums2` in O(n) amortized time despite having a nested `while` loop?',
      options: [
        'Because `nums2` is guaranteed sorted descending',
        'Because the `while` loop runs at most once per element',
        'Each element is pushed onto the stack once and popped at most once across the entire scan',
        'Because Python skips empty slices',
      ],
      correctIndex: 2,
      targetComplexity: 'O(len(nums1) + len(nums2)) time, O(len(nums2)) space',
      invariant: 'Elements waiting on `stack` are strictly decreasing from bottom to top and have not yet seen a greater element to their right.',
    },
    bugHunt: {
      title: 'Single `if` Leaves Smaller Elements Unresolved',
      buggyCode: `def next_greater_element(nums1, nums2):
    nxt, st = {}, []
    for x in nums2:
        if st and st[-1] < x:
            nxt[st.pop()] = x
        st.append(x)
    return [nxt.get(x, -1) for x in nums1]`,
      bugLine: 4,
      hint: 'Trace `nums2 = [3, 2, 1, 4]`: when `4` arrives, how many waiting elements on `st` should resolve to `4`?',
      fixSummary: 'Change `if st and st[-1] < x:` to `while st and st[-1] < x:` so every smaller element on the stack pops and records `x`.',
    },
    parsons: {
      prompt: 'Order the monotonic decreasing stack pass for Next Greater Element I.',
      orderedLines: [
        'nxt, st = {}, []',
        'for x in nums2:',
        '    while st and st[-1] < x:',
        '        nxt[st.pop()] = x',
        '    st.append(x)',
        'return [nxt.get(x, -1) for x in nums1]',
      ],
    },
    tradeoffs: {
      bruteForce: 'For each `x` in `nums1`, locating `x` in `nums2` and scanning right takes O(len(nums1) * len(nums2)) time.',
      optimal: 'Precomputing all next-greater mappings over `nums2` with a monotonic decreasing stack + hash map runs in O(len(nums1) + len(nums2)) time.',
      edgeCases: [
        'Strictly decreasing `nums2` (`[4, 3, 2, 1]`) — nothing ever pops, all queries default to `-1`.',
        'Strictly increasing `nums2` (`[1, 2, 3, 4]`) — every item pops immediately on the next step.',
        'Last element of `nums2` — always has no right neighbor (`-1`).',
      ],
      interviewScript: 'We sweep `nums2` once keeping unresolved values in a monotonic decreasing stack. Whenever `x` exceeds `st[-1]`, `x` is the first greater element to the right for every popped item, recording `nxt[popped] = x` in amortized O(n + m) time.',
    },
    productionUseCase: {
      system: 'Financial Stock Span & Visibility Horizon Engines',
      detail: 'Time-series analyzers compute days-until-breakout or next-higher-peak bars across price streams in single linear passes.',
    },
  },
  {
    day: 33,
    visualKind: 'queue-bfs',
    defaultInput: 'push(1) -> push(2) -> peek() -> pop() -> empty()',
    constraints: 'Up to 100 calls; amortized O(1) push/pop/peek; O(n) total space',
    patternDetector: {
      question: 'When implementing a FIFO queue using two LIFO stacks (`stack_in`, `stack_out`), when should elements transfer from `stack_in` to `stack_out`?',
      options: [
        'Only when `stack_out` is empty, moving all items from `stack_in` to `stack_out`',
        'On every single `push()` and `pop()` call',
        'Whenever `len(stack_in) == 1`',
        'Transferring from `stack_out` back to `stack_in` after every `peek()`',
      ],
      correctIndex: 0,
      targetComplexity: 'Amortized O(1) per op, O(n) space',
      invariant: '`stack_out` holds the oldest elements (FIFO front on top) while `stack_in` buffers newer arrivals (newest on top).',
    },
    bugHunt: {
      title: 'Unconditional Transfer Corrupts FIFO Order',
      buggyCode: `class MyQueue:
    def __init__(self):
        self.s_in, self.s_out = [], []
    def push(self, x):
        self.s_in.append(x)
    def pop(self):
        while self.s_in:
            self.s_out.append(self.s_in.pop())
        return self.s_out.pop()`,
      bugLine: 7,
      hint: 'Trace `push(1), push(2), pop(), push(3), pop()`: what happens if `3` moves onto `s_out` while `2` is still waiting in `s_out`?',
      fixSummary: 'Guard the transfer with `if not self.s_out:` so newer items in `s_in` never bury older elements still in `s_out`.',
    },
    parsons: {
      prompt: 'Order the lazy transfer and pop steps for a two-stack queue.',
      orderedLines: [
        'def _transfer(self):',
        '    if not self.s_out:',
        '        while self.s_in:',
        '            self.s_out.append(self.s_in.pop())',
        'def pop(self):',
        '    self._transfer(); return self.s_out.pop()',
      ],
    },
    tradeoffs: {
      bruteForce: 'Eagerly pouring `s_in <-> s_out` on every `push` makes `push` O(n) worst-case every single call.',
      optimal: 'Lazy transfer only when `s_out` is empty moves each element at most once from `s_in` to `s_out`, achieving amortized O(1) per operation.',
      edgeCases: [
        'Interleaved pushes and pops (`push(1), push(2), pop(), push(3), pop()`) — tests that `3` waits until `2` is popped.',
        '`empty()` check — must verify BOTH `not s_in and not s_out`.',
        '`peek()` before any transfer — must call `_transfer()` just like `pop()`.',
      ],
      interviewScript: 'We push onto `s_in` in O(1) and only pour `s_in` into `s_out` when `s_out` becomes empty. Because each item enters `s_in` once, transfers to `s_out` once, and pops once, every operation is amortized O(1) and strict FIFO order is preserved.',
    },
    productionUseCase: {
      system: 'Functional Language Queues & Lock-Batched Work Queues',
      detail: 'Immutable/functional runtimes (Okasaki queues) and producer-consumer ring buffers amortize batch reversals across consumer reads.',
    },
  },
  {
    day: 34,
    visualKind: 'monotonic-stack',
    defaultInput: '[1, 3, -1, -3, 5, 3, 6, 7] | 3',
    constraints: '1 <= k <= len(nums) <= 10^5; target O(n) time, O(k) space',
    patternDetector: {
      question: 'Why does Sliding Window Maximum store array INDICES (rather than values) inside a monotonic decreasing `deque`?',
      options: [
        'Because `collections.deque` cannot store negative values',
        'To sort the deque in O(k log k) time',
        'To compute the window sum simultaneously',
        'So `dq[0] <= i - k` detects in O(1) when the front maximum has slid outside the active window',
      ],
      correctIndex: 3,
      targetComplexity: 'O(n) time, O(k) space',
      invariant: '`dq` holds indices inside `[i - k + 1 .. i]` whose values are strictly non-increasing from front (`dq[0]`) to back (`dq[-1]`).',
    },
    bugHunt: {
      title: 'Off-by-One Window Expiration Check',
      buggyCode: `def max_sliding_window(nums, k):
    res, dq = [], deque()
    for i, x in enumerate(nums):
        while dq and nums[dq[-1]] < x:
            dq.pop()
        dq.append(i)
        if dq[0] < i - k:
            dq.popleft()
        if i >= k - 1: res.append(nums[dq[0]])
    return res`,
      bugLine: 7,
      hint: 'When `i = 3` and `k = 3`, the active window is `[1, 2, 3]`. Should index `0` (`i - k`) be evicted?',
      fixSummary: 'Change `dq[0] < i - k` to `dq[0] <= i - k` so the expired index `i - k` is popped immediately.',
    },
    parsons: {
      prompt: 'Order the O(n) monotonic deque steps inside `for i, x in enumerate(nums):`.',
      orderedLines: [
        'while dq and nums[dq[-1]] < x: dq.pop()',
        'dq.append(i)',
        'if dq[0] <= i - k: dq.popleft()',
        'if i >= k - 1: res.append(nums[dq[0]])',
      ],
    },
    tradeoffs: {
      bruteForce: 'Taking `max()` per window takes O(n * k) time; a lazy-deletion max-heap takes O(n log n) time.',
      optimal: 'A monotonic decreasing `deque` of indices pushes and pops each index at most once, running in O(n) time and O(k) space.',
      edgeCases: [
        '`k = 1` (`[1], k = 1`) — every index expires on the very next step and outputs `nums`.',
        'Strictly decreasing input (`[9, 7, 5, 3], k = 2`) — nothing pops from the back, so front eviction (`dq[0] <= i - k`) is critical.',
        'Duplicates (`[5, 5, 5], k = 2`) — popping `< x` (or `<= x`) keeps a valid maximum index.',
      ],
      interviewScript: 'Any older value smaller than `nums[i]` expires sooner AND is smaller, so it can never be the maximum of any current or future window. Maintaining a monotonic decreasing deque of indices lets us evict expired fronts via `dq[0] <= i - k` and read the window max at `nums[dq[0]]` in O(n) total time.',
    },
    productionUseCase: {
      system: 'Real-Time Network Peak Bandwidth & Anomaly Windows',
      detail: 'High-frequency metrics collectors track sliding-window peak CPU, latency spikes, or packet burst maxima in O(1) amortized per event.',
    },
  },
  {
    day: 35,
    visualKind: 'linked-list',
    defaultInput: 'cap=2 | put(1,1), put(2,2), get(1), put(3,3), get(2)',
    constraints: '1 <= capacity <= 3000; up to 2 * 10^5 ops; strict O(1) get and O(1) put',
    patternDetector: {
      question: 'Why must an O(1) LRU Cache pair a Hash Map with a Doubly Linked List instead of a Singly Linked List or Array?',
      options: [
        'The Hash Map locates any node in O(1), and the Doubly Linked List unlinks and moves that node to MRU in O(1) using `node.prev`/`node.next`',
        'A Doubly Linked List hashes keys faster than a dictionary',
        'A Singly Linked List cannot store key-value pairs',
        'Arrays automatically evict the oldest key on append',
      ],
      correctIndex: 0,
      targetComplexity: 'O(1) get and put, O(capacity) space',
      invariant: '`cache` maps every active key to its node, and the sentinel doubly linked list orders nodes from MRU (`head.next`) to LRU (`tail.prev`).',
    },
    bugHunt: {
      title: 'Evicting MRU Head Instead of LRU Tail',
      buggyCode: `def put(self, key, value):
    if key in self.cache:
        self._remove(self.cache[key])
    node = Node(key, value)
    self.cache[key] = node
    self._add_to_front(node)
    if len(self.cache) > self.cap:
        lru = self.head.next
        self._remove(lru)
        del self.cache[lru.key]`,
      bugLine: 8,
      hint: 'Freshly inserted/accessed nodes are added at `head.next` (MRU). Which end holds the Least Recently Used node?',
      fixSummary: 'Evict `lru = self.tail.prev` instead of `self.head.next` so the least recently used entry is removed on overflow.',
    },
    parsons: {
      prompt: 'Order the O(1) `get(key)` operation on an LRU Cache.',
      orderedLines: [
        'if key not in self.cache: return -1',
        'node = self.cache[key]',
        'self._remove(node)',
        'self._add_to_front(node)',
        'return node.val',
      ],
    },
    tradeoffs: {
      bruteForce: 'Using a single list/array makes recency promotion O(n); using a min-heap of timestamps makes `get`/`put` O(log C).',
      optimal: 'Combining a hash map (`key -> Node`) with a sentinel doubly linked list (MRU at `head.next`, LRU at `tail.prev`) achieves strict O(1) `get` and `put`.',
      edgeCases: [
        '`put` updating an existing key when cache is at capacity — must remove the old node first so capacity does not falsely trigger eviction.',
        '`capacity == 1` — new `put` evicts the single previous entry cleanly.',
        '`get` hit must promote the node to MRU even though capacity does not change.',
      ],
      interviewScript: 'A hash map gives O(1) key lookup while a sentinel doubly linked list gives O(1) arbitrary node removal and front insertion. Every `get` or `put` hit unlinks the node and moves it to `head.next`, and overflow evicts `tail.prev` and deletes its key from the map in strict O(1) time.',
    },
    productionUseCase: {
      system: 'Redis Eviction Policies & Database Buffer Pools',
      detail: 'In-memory caches (Memcached, Redis `allkeys-lru`, CPU/OS page caches) track hot keys via hash-indexed recency lists for O(1) eviction.',
    },
  },
];
