import type { Lesson } from '../../sharedPractices';

export const phase1to4Lessons: Lesson[] = [
  // ================= PHASE 1: Python Fundamentals for DSA (Days 1-5) =================
  {
    id: 'dsa-day-1',
    number: 1,
    title: 'Python Basics - Variables, Data Types & Operators',
    stage: 'Phase 1: Python Fundamentals for DSA',
    duration: '30 min',
    summary: 'Master Python variables, primitive types (int, float, str, bool), arithmetic/logical operators, and swapping values without temporary storage.',
    keyPoints: [
      'Variables and clean snake_case naming conventions',
      'Core data types: int, float, str, bool, and type() checks',
      'Arithmetic, comparison, and logical operators (//, %, **, and, or, not)',
      'Type casting and Pythonic tuple unpacking (a, b = b, a)',
    ],
    codeSnippet: {
      label: 'Day 1 · Swap Two Numbers (Python)',
      code: `def swap(a, b):
    a = a + b
    b = a - b
    a = a - b
    return a, b

def swap_pythonic(a, b):
    a, b = b, a
    return a, b`,
    },
    practice: {
      title: 'Swap Two Numbers',
      prompt: 'Given two integers `a` and `b`, return `[b, a]` without mutating an external array—practicing Pythonic value swapping.',
      example: 'swap_pair(5, 10) -> [10, 5]',
      fn: { py: 'swap_pair', js: 'swapPair' },
      starter: {
        py: 'def swap_pair(a, b):\n    # swap a and b and return [a, b]\n    pass\n',
        js: 'function swapPair(a, b) {\n  // swap a and b and return [a, b]\n}\n',
      },
      solution: {
        py: 'def swap_pair(a, b):\n    a, b = b, a\n    return [a, b]\n',
        js: 'function swapPair(a, b) {\n  [a, b] = [b, a];\n  return [a, b];\n}\n',
      },
      tests: [
        { input: [5, 10], expected: [10, 5] },
        { input: [-3, 7], expected: [7, -3] },
        { input: [0, 0], expected: [0, 0] },
      ],
    },
    homework: {
      title: 'Plus One',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/plus-one/',
    },
    miniQuiz: [
      {
        id: 'dsa-d1-q1',
        question: 'In Python, what does the `//` operator perform between two integers?',
        options: ['Exponentiation', 'Floor (integer) division', 'Modulo remainder', 'Bitwise XOR'],
        correctIndex: 1,
        explanation: '`//` performs floor division (e.g., `7 // 2 == 3`), whereas `/` always returns a float.',
      },
      {
        id: 'dsa-d1-q2',
        question: 'How does `a, b = b, a` work in Python without a visible temporary variable?',
        options: [
          'Python modifies values in-place on disk',
          'Python packs `(b, a)` into a tuple on the right and unpacks into `a, b`',
          'It only works for integers, never strings',
          'It triggers O(n) sorting internally',
        ],
        correctIndex: 1,
        explanation: 'Tuple packing evaluates the right-hand side `(b, a)` first, then unpacks the values cleanly into `a` and `b`.',
      },
    ],
  },
  {
    id: 'dsa-day-2',
    number: 2,
    title: 'Control Flow - If/Else & Loops',
    stage: 'Phase 1: Python Fundamentals for DSA',
    duration: '30 min',
    summary: 'Write conditional branches with if/elif/else and master for/while loops with break, continue, and range().',
    keyPoints: [
      'Conditional logic using if, elif, and else statements',
      'Iterating cleanly with for loops and range(start, stop, step)',
      'Condition-driven iteration with while loops',
      'Controlling loop flow using break, continue, and pass',
    ],
    codeSnippet: {
      label: 'Day 2 · FizzBuzz',
      code: `def fizz_buzz(n):
    result = []
    for i in range(1, n + 1):
        if i % 3 == 0 and i % 5 == 0:
            result.append('FizzBuzz')
        elif i % 3 == 0:
            result.append('Fizz')
        elif i % 5 == 0:
            result.append('Buzz')
        else:
            result.append(str(i))
    return result`,
    },
    practice: {
      title: 'FizzBuzz',
      prompt: 'Given integer `n`, return a list of strings from `1` to `n` where multiples of 3 are `"Fizz"`, multiples of 5 are `"Buzz"`, and multiples of both are `"FizzBuzz"`.',
      example: 'fizz_buzz(5) -> ["1", "2", "Fizz", "4", "Buzz"]',
      fn: { py: 'fizz_buzz', js: 'fizzBuzz' },
      starter: {
        py: 'def fizz_buzz(n):\n    # return list of FizzBuzz strings 1..n\n    pass\n',
        js: 'function fizzBuzz(n) {\n  // return list of FizzBuzz strings 1..n\n}\n',
      },
      solution: {
        py: 'def fizz_buzz(n):\n    res = []\n    for i in range(1, n + 1):\n        if i % 15 == 0:\n            res.append("FizzBuzz")\n        elif i % 3 == 0:\n            res.append("Fizz")\n        elif i % 5 == 0:\n            res.append("Buzz")\n        else:\n            res.append(str(i))\n    return res\n',
        js: 'function fizzBuzz(n) {\n  const res = [];\n  for (let i = 1; i <= n; i++) {\n    if (i % 15 === 0) res.push("FizzBuzz");\n    else if (i % 3 === 0) res.push("Fizz");\n    else if (i % 5 === 0) res.push("Buzz");\n    else res.push(String(i));\n  }\n  return res;\n}\n',
      },
      tests: [
        { input: [3], expected: ['1', '2', 'Fizz'] },
        { input: [5], expected: ['1', '2', 'Fizz', '4', 'Buzz'] },
        { input: [15], expected: ['1', '2', 'Fizz', '4', 'Buzz', 'Fizz', '7', '8', 'Fizz', 'Buzz', '11', 'Fizz', '13', '14', 'FizzBuzz'] },
      ],
    },
    homework: {
      title: 'Fizz Buzz',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/fizz-buzz/',
    },
    miniQuiz: [
      {
        id: 'dsa-d2-q1',
        question: 'In FizzBuzz, why must `i % 3 == 0 and i % 5 == 0` be checked BEFORE `i % 3 == 0`?',
        options: [
          'Because Python ignores elif blocks otherwise',
          'Because 15 is also divisible by 3, so checking `i % 3 == 0` first would skip `"FizzBuzz"`',
          'Because modulo requires descending order',
          'To reduce time complexity from O(n^2) to O(n)',
        ],
        correctIndex: 1,
        explanation: 'In an `if/elif` chain, only the first matching branch runs; checking the combined condition (`% 15`) first avoids shadowing it.',
      },
      {
        id: 'dsa-d2-q2',
        question: 'What does `continue` do inside a `for` loop?',
        options: [
          'Exits the entire loop immediately',
          'Skips the remainder of the current iteration and jumps to the next item',
          'Restarts the loop from index 0',
          'Raises StopIteration',
        ],
        correctIndex: 1,
        explanation: '`continue` skips the rest of the current loop body and advances to the next iteration, whereas `break` terminates the loop.',
      },
    ],
  },
  {
    id: 'dsa-day-3',
    number: 3,
    title: 'Functions & Recursion Basics',
    stage: 'Phase 1: Python Fundamentals for DSA',
    duration: '30 min',
    summary: 'Design modular functions with parameters and defaults, and write base-case + recursive-case functions.',
    keyPoints: [
      'Defining reusable functions with parameters and return values',
      'Default and keyword arguments in Python',
      'Anatomy of recursion: base case and recursive step',
      'Comparing recursive vs iterative call-stack tradeoffs',
    ],
    codeSnippet: {
      label: 'Day 3 · Factorial (Recursive & Iterative)',
      code: `def factorial(n):
    if n <= 1:
        return 1
    return n * factorial(n - 1)

def factorial_iterative(n):
    result = 1
    for i in range(2, n + 1):
        result *= i
    return result`,
    },
    practice: {
      title: 'Factorial using Recursion',
      prompt: 'Compute `n!` (`n` factorial) for a non-negative integer `n`. Recall `0! = 1` and `1! = 1`.',
      example: 'factorial(5) -> 120',
      fn: { py: 'factorial', js: 'factorial' },
      starter: {
        py: 'def factorial(n):\n    # return n! using recursion or iteration\n    pass\n',
        js: 'function factorial(n) {\n  // return n!\n}\n',
      },
      solution: {
        py: 'def factorial(n):\n    if n <= 1:\n        return 1\n    return n * factorial(n - 1)\n',
        js: 'function factorial(n) {\n  if (n <= 1) return 1;\n  return n * factorial(n - 1);\n}\n',
      },
      tests: [
        { input: [0], expected: 1 },
        { input: [5], expected: 120 },
        { input: [7], expected: 5040 },
      ],
    },
    homework: {
      title: 'Climbing Stairs',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/climbing-stairs/',
    },
    miniQuiz: [
      {
        id: 'dsa-d3-q1',
        question: 'What happens if a recursive function lacks a reachable base case?',
        options: [
          'Python converts it into an iterative loop automatically',
          'It hits maximum recursion depth and raises `RecursionError`',
          'It returns `None` after 10 calls',
          'It runs in O(1) memory',
        ],
        correctIndex: 1,
        explanation: 'Every recursive call pushes a frame onto the call stack; without a base case, Python stops at the recursion limit (`RecursionError`).',
      },
      {
        id: 'dsa-d3-q2',
        question: 'What is the auxiliary space complexity of recursive `factorial(n)`?',
        options: ['O(1)', 'O(log n)', 'O(n)', 'O(n^2)'],
        correctIndex: 2,
        explanation: 'Recursive `factorial(n)` holds `n` active stack frames simultaneously before unwinding, taking O(n) stack space.',
      },
    ],
  },
  {
    id: 'dsa-day-4',
    number: 4,
    title: 'Strings & String Manipulation',
    stage: 'Phase 1: Python Fundamentals for DSA',
    duration: '30 min',
    summary: 'Master immutable Python strings, slicing syntax, two-pointer reversal, common string methods, and f-strings.',
    keyPoints: [
      'String indexing, negative indices, and immutability',
      'String slicing `s[start:stop:step]` and reversing `s[::-1]`',
      'Common methods: split, join, strip, lower, isalnum',
      'Formatting cleanly with Python f-strings',
    ],
    codeSnippet: {
      label: 'Day 4 · Reverse a String',
      code: `def reverse_string(s):
    return s[::-1]

def reverse_string_two_pointer(s):
    chars = list(s)
    left, right = 0, len(chars) - 1
    while left < right:
        chars[left], chars[right] = chars[right], chars[left]
        left += 1
        right -= 1
    return ''.join(chars)`,
    },
    practice: {
      title: 'Reverse a String',
      prompt: 'Given a string `s`, return its reversed string.',
      example: 'reverse_string("Hello") -> "olleH"',
      fn: { py: 'reverse_string', js: 'reverseString' },
      starter: {
        py: 'def reverse_string(s):\n    # return reversed string\n    pass\n',
        js: 'function reverseString(s) {\n  // return reversed string\n}\n',
      },
      solution: {
        py: 'def reverse_string(s):\n    return s[::-1]\n',
        js: 'function reverseString(s) {\n  return s.split("").reverse().join("");\n}\n',
      },
      tests: [
        { input: ['Hello World'], expected: 'dlroW olleH' },
        { input: ['python'], expected: 'nohtyp' },
        { input: [''], expected: '' },
      ],
    },
    homework: {
      title: 'Reverse String',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/reverse-string/',
    },
    miniQuiz: [
      {
        id: 'dsa-d4-q1',
        question: 'Why does `s[0] = "A"` raise a `TypeError` on a Python `str`?',
        options: [
          'Strings are 1-indexed in Python',
          'Python strings are immutable sequences',
          'Only uppercase letters are allowed',
          'You must use `append()` instead',
        ],
        correctIndex: 1,
        explanation: 'Strings in Python are immutable, so in-place edits convert to a `list` of characters first and `"".join(chars)` afterward.',
      },
      {
        id: 'dsa-d4-q2',
        question: 'Why should you prefer `"".join(parts)` over `res += ch` inside a large loop?',
        options: [
          '`join` runs in O(n) total time, whereas repeated `+=` can degrade toward O(n^2) allocations',
          '`+=` fails for ASCII characters',
          '`join` reverses the string automatically',
          'There is no difference in memory or time',
        ],
        correctIndex: 0,
        explanation: 'Joining a list allocates the final string buffer once in O(n) time instead of copying growing strings repeatedly.',
      },
    ],
  },
  {
    id: 'dsa-day-5',
    number: 5,
    title: 'Lists, Tuples, Sets & Dictionaries',
    stage: 'Phase 1: Python Fundamentals for DSA',
    duration: '30 min',
    summary: 'Master Python built-in collections and solve Two Sum in O(n) time using a dictionary hash map.',
    keyPoints: [
      'List operations (append, pop, slicing, comprehensions)',
      'Tuples for immutable hashable sequences',
      'Sets for O(1) membership tests and deduplication',
      'Dictionaries for key-value lookups (Two Sum pattern)',
    ],
    codeSnippet: {
      label: 'Day 5 · Two Sum using Hash Map',
      code: `def two_sum(nums, target):
    seen = {}
    for i, num in enumerate(nums):
        complement = target - num
        if complement in seen:
            return [seen[complement], i]
        seen[num] = i
    return []`,
    },
    practice: {
      title: 'Two Sum',
      prompt: 'Given a list of integers `nums` and integer `target`, return the indices `[i, j]` of the two numbers that add up to `target`.',
      example: 'two_sum([2, 7, 11, 15], 9) -> [0, 1]',
      fn: { py: 'two_sum', js: 'twoSum' },
      starter: {
        py: 'def two_sum(nums, target):\n    # return [i, j] with nums[i] + nums[j] == target\n    pass\n',
        js: 'function twoSum(nums, target) {\n  // return [i, j]\n}\n',
      },
      solution: {
        py: 'def two_sum(nums, target):\n    seen = {}\n    for i, num in enumerate(nums):\n        comp = target - num\n        if comp in seen:\n            return [seen[comp], i]\n        seen[num] = i\n    return []\n',
        js: 'function twoSum(nums, target) {\n  const seen = new Map();\n  for (let i = 0; i < nums.length; i++) {\n    const comp = target - nums[i];\n    if (seen.has(comp)) return [seen.get(comp), i];\n    seen.set(nums[i], i);\n  }\n  return [];\n}\n',
      },
      tests: [
        { input: [[2, 7, 11, 15], 9], expected: [0, 1] },
        { input: [[3, 2, 4], 6], expected: [1, 2] },
        { input: [[3, 3], 6], expected: [0, 1] },
      ],
    },
    homework: {
      title: 'Two Sum',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/two-sum/',
    },
    phaseQuiz: {
      slug: 'dsa-phase-1-3',
      label: 'Phase 1–3 Checkpoint Quiz',
    },
    miniQuiz: [
      {
        id: 'dsa-d5-q1',
        question: 'What is the average time complexity of `x in my_set` vs `x in my_list` in Python?',
        options: ['Both are O(1)', 'Set is O(1), List is O(n)', 'Set is O(n), List is O(1)', 'Both are O(log n)'],
        correctIndex: 1,
        explanation: '`set` uses a hash table for O(1) average lookups, whereas `list` scans elements linearly in O(n).',
      },
      {
        id: 'dsa-d5-q2',
        question: 'Why does `two_sum` check `if complement in seen` BEFORE inserting `seen[num] = i`?',
        options: [
          'To avoid matching an element with itself when `target == 2 * num`',
          'Because Python dicts reject overwriting keys',
          'To keep the dictionary sorted',
          'To use O(1) space',
        ],
        correctIndex: 0,
        explanation: 'Checking before inserting guarantees we only pair with an earlier index and never reuse the current element twice.',
      },
    ],
  },

  // ================= PHASE 2: Complexity Analysis & Arrays (Days 6-10) =================
  {
    id: 'dsa-day-6',
    number: 6,
    title: 'Time & Space Complexity (Big O)',
    stage: 'Phase 2: Complexity Analysis & Arrays',
    duration: '30 min',
    summary: 'Analyze O(1), O(log n), O(n), O(n log n), and O(n^2) growth rates and trade space for time using sets or Floyd cycle detection.',
    keyPoints: [
      'Big O growth hierarchy: O(1) < O(log n) < O(n) < O(n log n) < O(n^2)',
      'Best, average, and worst-case asymptotic analysis',
      'Auxiliary space complexity vs input space',
      'Optimizing nested loops from O(n^2) to O(n) via hashing',
    ],
    codeSnippet: {
      label: 'Day 6 · Duplicate Detection Tradeoffs',
      code: `def find_duplicate_optimized(nums):
    seen = set()
    for num in nums:
        if num in seen:
            return num
        seen.add(num)
    return -1`,
    },
    practice: {
      title: 'Contains Duplicate',
      prompt: 'Given an integer array `nums`, return `True` (`true`) if any value appears at least twice, and `False` (`false`) if every element is distinct.',
      example: 'contains_duplicate([1, 2, 3, 1]) -> True',
      fn: { py: 'contains_duplicate', js: 'containsDuplicate' },
      starter: {
        py: 'def contains_duplicate(nums):\n    # return True if duplicate exists in O(n) time\n    pass\n',
        js: 'function containsDuplicate(nums) {\n  // return true if duplicate exists\n}\n',
      },
      solution: {
        py: 'def contains_duplicate(nums):\n    return len(set(nums)) < len(nums)\n',
        js: 'function containsDuplicate(nums) {\n  return new Set(nums).size < nums.length;\n}\n',
      },
      tests: [
        { input: [[1, 2, 3, 1]], expected: true },
        { input: [[1, 2, 3, 4]], expected: false },
        { input: [[1, 1, 1, 3, 3, 4, 3, 2, 4, 2]], expected: true },
      ],
    },
    homework: {
      title: 'Contains Duplicate',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/contains-duplicate/',
    },
    miniQuiz: [
      {
        id: 'dsa-d6-q1',
        question: 'What is the time complexity of comparing `for i in range(n): for j in range(i + 1, n):`?',
        options: ['O(n)', 'O(n log n)', 'O(n^2)', 'O(2^n)'],
        correctIndex: 2,
        explanation: 'The inner loop executes `n(n-1)/2` comparisons, which simplifies asymptotically to O(n^2).',
      },
      {
        id: 'dsa-d6-q2',
        question: 'Which complexity grows FASTEST as `n` approaches infinity?',
        options: ['O(n log n)', 'O(n^2)', 'O(2^n)', 'O(log n)'],
        correctIndex: 2,
        explanation: 'Exponential `O(2^n)` grows far faster than polynomial `O(n^2)` or linearithmic `O(n log n)`.',
      },
    ],
  },
  {
    id: 'dsa-day-7',
    number: 7,
    title: 'Arrays - Basics & Operations',
    stage: 'Phase 2: Complexity Analysis & Arrays',
    duration: '30 min',
    summary: 'Understand Python dynamic array internals and solve Maximum Subarray in O(n) time using Kadane’s Algorithm.',
    keyPoints: [
      'Contiguous array memory and amortized O(1) append in Python lists',
      'O(n) cost of insert/delete in the middle of a list',
      'Kadane’s Algorithm: extend current subarray or restart at current element',
      'Handling all-negative arrays cleanly by initializing with nums[0]',
    ],
    codeSnippet: {
      label: 'Day 7 · Kadane’s Algorithm',
      code: `def max_subarray(nums):
    max_sum = current_sum = nums[0]
    for num in nums[1:]:
        current_sum = max(num, current_sum + num)
        max_sum = max(max_sum, current_sum)
    return max_sum`,
    },
    practice: {
      title: 'Maximum Subarray (Kadane)',
      prompt: 'Given an integer array `nums`, find the contiguous subarray with the largest sum and return its sum.',
      example: 'max_subarray([-2, 1, -3, 4, -1, 2, 1, -5, 4]) -> 6',
      fn: { py: 'max_subarray', js: 'maxSubarray' },
      starter: {
        py: 'def max_subarray(nums):\n    # Kadane O(n) time, O(1) space\n    pass\n',
        js: 'function maxSubarray(nums) {\n  // Kadane O(n) time, O(1) space\n}\n',
      },
      solution: {
        py: 'def max_subarray(nums):\n    cur = best = nums[0]\n    for x in nums[1:]:\n        cur = max(x, cur + x)\n        best = max(best, cur)\n    return best\n',
        js: 'function maxSubarray(nums) {\n  let cur = nums[0], best = nums[0];\n  for (let i = 1; i < nums.length; i++) {\n    cur = Math.max(nums[i], cur + nums[i]);\n    best = Math.max(best, cur);\n  }\n  return best;\n}\n',
      },
      tests: [
        { input: [[-2, 1, -3, 4, -1, 2, 1, -5, 4]], expected: 6 },
        { input: [[1]], expected: 1 },
        { input: [[-5, -2, -9]], expected: -2 },
      ],
    },
    homework: {
      title: 'Maximum Subarray',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/maximum-subarray/',
    },
    miniQuiz: [
      {
        id: 'dsa-d7-q1',
        question: 'In Kadane’s Algorithm, why do we initialize `max_sum = nums[0]` instead of `0`?',
        options: [
          'To handle arrays where all numbers are negative',
          'Because Python lists forbid starting at 0',
          'To save 1 byte of memory',
          'It only works for sorted arrays',
        ],
        correctIndex: 0,
        explanation: 'If every element is negative (e.g., `[-5, -2]`), initializing to `0` would wrongly return `0` instead of `-2`.',
      },
      {
        id: 'dsa-d7-q2',
        question: 'What is the time and auxiliary space complexity of Kadane’s Algorithm?',
        options: ['O(n log n) time, O(n) space', 'O(n) time, O(1) space', 'O(n^2) time, O(1) space', 'O(n) time, O(n) space'],
        correctIndex: 1,
        explanation: 'Kadane’s scans the array once using only two scalar variables: O(n) time and O(1) space.',
      },
    ],
  },
  {
    id: 'dsa-day-8',
    number: 8,
    title: 'Two Pointers Technique',
    stage: 'Phase 2: Complexity Analysis & Arrays',
    duration: '30 min',
    summary: 'Apply converging left/right pointers and fast/slow pointers to solve palindrome and pair problems in O(1) space.',
    keyPoints: [
      'Opposite-direction two pointers (left = 0, right = n - 1)',
      'Same-direction fast/slow pointers for in-place filtering',
      'Skipping non-alphanumeric characters cleanly',
      'O(n) time with O(1) extra space',
    ],
    codeSnippet: {
      label: 'Day 8 · Valid Palindrome',
      code: `def is_palindrome(s):
    left, right = 0, len(s) - 1
    while left < right:
        while left < right and not s[left].isalnum():
            left += 1
        while left < right and not s[right].isalnum():
            right -= 1
        if s[left].lower() != s[right].lower():
            return False
        left += 1
        right -= 1
    return True`,
    },
    practice: {
      title: 'Valid Palindrome',
      prompt: 'Return `True` (`true`) if string `s` is a palindrome after converting uppercase letters to lowercase and ignoring non-alphanumeric characters.',
      example: 'is_palindrome("A man, a plan, a canal: Panama") -> True',
      fn: { py: 'is_palindrome', js: 'isPalindrome' },
      starter: {
        py: 'def is_palindrome(s):\n    # two pointers check\n    pass\n',
        js: 'function isPalindrome(s) {\n  // two pointers check\n}\n',
      },
      solution: {
        py: 'def is_palindrome(s):\n    l, r = 0, len(s) - 1\n    while l < r:\n        while l < r and not s[l].isalnum():\n            l += 1\n        while l < r and not s[r].isalnum():\n            r -= 1\n        if s[l].lower() != s[r].lower():\n            return False\n        l += 1\n        r -= 1\n    return True\n',
        js: 'function isPalindrome(s) {\n  const clean = s.toLowerCase().replace(/[^a-z0-9]/g, "");\n  let l = 0, r = clean.length - 1;\n  while (l < r) {\n    if (clean[l] !== clean[r]) return false;\n    l++; r--;\n  }\n  return true;\n}\n',
      },
      tests: [
        { input: ['A man, a plan, a canal: Panama'], expected: true },
        { input: ['race a car'], expected: false },
        { input: [' '], expected: true },
      ],
    },
    homework: {
      title: 'Valid Palindrome',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/valid-palindrome/',
    },
    miniQuiz: [
      {
        id: 'dsa-d8-q1',
        question: 'What is the main advantage of the Two Pointers method over creating a filtered reversed string copy?',
        options: [
          'It reduces auxiliary space from O(n) to O(1)',
          'It reduces time complexity to O(log n)',
          'It works without loops',
          'It converts strings to integers',
        ],
        correctIndex: 0,
        explanation: 'Two pointers scan in-place without allocating a cleaned copy or reversed string, keeping auxiliary space O(1).',
      },
      {
        id: 'dsa-d8-q2',
        question: 'Why must inner `while` loops also check `left < right` when skipping punctuation?',
        options: [
          'To prevent pointers from crossing out of bounds on strings with only punctuation',
          'Because Python requires nested conditions',
          'To skip lowercase characters',
          'To double pointer speed',
        ],
        correctIndex: 0,
        explanation: 'If the input has no alphanumeric characters, an unchecked inner loop would advance past the end/start of the string.',
      },
    ],
  },
  {
    id: 'dsa-day-9',
    number: 9,
    title: 'Sliding Window Technique',
    stage: 'Phase 2: Complexity Analysis & Arrays',
    duration: '30 min',
    summary: 'Maintain running window state for fixed-size and variable-size subarray problems in linear O(n) time.',
    keyPoints: [
      'Fixed-size sliding window: add incoming right, subtract outgoing left',
      'Variable-size window: expand right, shrink left when constraint breaks',
      'Eliminating redundant inner `sum(nums[i:i+k])` calls',
      'Achieving O(n) time instead of O(n * k)',
    ],
    codeSnippet: {
      label: 'Day 9 · Maximum Average Subarray I',
      code: `def find_max_average(nums, k):
    window_sum = sum(nums[:k])
    max_sum = window_sum
    for i in range(k, len(nums)):
        window_sum += nums[i] - nums[i - k]
        max_sum = max(max_sum, window_sum)
    return max_sum / k`,
    },
    practice: {
      title: 'Maximum Average Subarray I',
      prompt: 'Find a contiguous subarray of length `k` that has the maximum average value and return that maximum average.',
      example: 'find_max_average([1, 12, -5, -6, 50, 3], 4) -> 12.75',
      fn: { py: 'find_max_average', js: 'findMaxAverage' },
      starter: {
        py: 'def find_max_average(nums, k):\n    # fixed-size sliding window\n    pass\n',
        js: 'function findMaxAverage(nums, k) {\n  // fixed-size sliding window\n}\n',
      },
      solution: {
        py: 'def find_max_average(nums, k):\n    w = sum(nums[:k])\n    best = w\n    for i in range(k, len(nums)):\n        w += nums[i] - nums[i - k]\n        if w > best:\n            best = w\n    return best / k\n',
        js: 'function findMaxAverage(nums, k) {\n  let w = 0;\n  for (let i = 0; i < k; i++) w += nums[i];\n  let best = w;\n  for (let i = k; i < nums.length; i++) {\n    w += nums[i] - nums[i - k];\n    if (w > best) best = w;\n  }\n  return best / k;\n}\n',
      },
      tests: [
        { input: [[1, 12, -5, -6, 50, 3], 4], expected: 12.75 },
        { input: [[5], 1], expected: 5 },
        { input: [[0, 4, 0, 3, 2], 1], expected: 4 },
      ],
    },
    homework: {
      title: 'Maximum Average Subarray I',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/maximum-average-subarray-i/',
    },
    miniQuiz: [
      {
        id: 'dsa-d9-q1',
        question: 'Recomputing `sum(nums[i:i+k])` at every index takes O(nk) time. What is the time complexity using a sliding window?',
        options: ['O(1)', 'O(log n)', 'O(n)', 'O(k^2)'],
        correctIndex: 2,
        explanation: 'Each step performs O(1) arithmetic (`+ nums[i] - nums[i - k]`), yielding O(n) total time.',
      },
      {
        id: 'dsa-d9-q2',
        question: 'When sliding a window of size `k` and adding `nums[i]`, which index leaves the window?',
        options: ['`i - 1`', '`i - k`', '`i - k + 1`', '`k - i`'],
        correctIndex: 1,
        explanation: 'The new window covers `[i - k + 1 .. i]`, so the element that just fell out on the left is `i - k`.',
      },
    ],
  },
  {
    id: 'dsa-day-10',
    number: 10,
    title: 'Prefix Sum & Difference Array',
    stage: 'Phase 2: Complexity Analysis & Arrays',
    duration: '30 min',
    summary: 'Precompute cumulative sums for O(1) range queries and understand difference arrays for O(1) range updates.',
    keyPoints: [
      'Building a 1-indexed prefix sum array of length n + 1',
      'Answering sum_range(left, right) in O(1) via prefix[right+1] - prefix[left]',
      'Difference arrays for batch range increments',
      'Combining prefix sums with hash maps for subarray-sum problems',
    ],
    codeSnippet: {
      label: 'Day 10 · Range Sum Query',
      code: `class NumArray:
    def __init__(self, nums):
        self.prefix = [0] * (len(nums) + 1)
        for i in range(len(nums)):
            self.prefix[i + 1] = self.prefix[i] + nums[i]

    def sum_range(self, left, right):
        return self.prefix[right + 1] - self.prefix[left]`,
    },
    practice: {
      title: 'Range Sum Queries',
      prompt: 'Given an array `nums` and a list of `[left, right]` queries, return a list of sums for each inclusive range using prefix sums.',
      example: 'range_sums([-2, 0, 3, -5, 2, -1], [[0, 2], [2, 5]]) -> [1, -1]',
      fn: { py: 'range_sums', js: 'rangeSums' },
      starter: {
        py: 'def range_sums(nums, queries):\n    # build prefix array and answer each [l, r] in O(1)\n    pass\n',
        js: 'function rangeSums(nums, queries) {\n  // build prefix array and answer each [l, r] in O(1)\n}\n',
      },
      solution: {
        py: 'def range_sums(nums, queries):\n    pref = [0] * (len(nums) + 1)\n    for i, v in enumerate(nums):\n        pref[i + 1] = pref[i] + v\n    return [pref[r + 1] - pref[l] for l, r in queries]\n',
        js: 'function rangeSums(nums, queries) {\n  const pref = new Array(nums.length + 1).fill(0);\n  for (let i = 0; i < nums.length; i++) pref[i + 1] = pref[i] + nums[i];\n  return queries.map(([l, r]) => pref[r + 1] - pref[l]);\n}\n',
      },
      tests: [
        { input: [[-2, 0, 3, -5, 2, -1], [[0, 2], [2, 5], [0, 5]]], expected: [1, -1, -3] },
        { input: [[1, 2, 3, 4], [[1, 3]]], expected: [9] },
        { input: [[10], [[0, 0]]], expected: [10] },
      ],
    },
    homework: {
      title: 'Range Sum Query - Immutable',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/range-sum-query-immutable/',
    },
    miniQuiz: [
      {
        id: 'dsa-d10-q1',
        question: 'After O(n) preprocessing, what is the time complexity of each `sum_range(left, right)` query?',
        options: ['O(1)', 'O(log n)', 'O(n)', 'O(right - left)'],
        correctIndex: 0,
        explanation: 'Subtracting two prefix array lookups takes constant O(1) time regardless of range width.',
      },
      {
        id: 'dsa-d10-q2',
        question: 'Why do we allocate `len(nums) + 1` elements with `prefix[0] = 0`?',
        options: [
          'To avoid special-case `if left == 0` checks when computing `prefix[right + 1] - prefix[left]`',
          'Because Python arrays cannot start at index 0',
          'To store the average at index 0',
          'To allow negative indices to wrap around',
        ],
        correctIndex: 0,
        explanation: 'A leading sentinel `0` makes every range query uniform without branching on `left == 0`.',
      },
    ],
  },

  // ================= PHASE 3: Searching & Sorting (Days 11-18) =================
  {
    id: 'dsa-day-11',
    number: 11,
    title: 'Linear & Binary Search',
    stage: 'Phase 3: Searching & Sorting',
    duration: '30 min',
    summary: 'Contrast linear search with O(log n) binary search on sorted arrays using overflow-safe midpoint calculation.',
    keyPoints: [
      'Linear search O(n) vs Binary search O(log n)',
      'Loop invariant `while left <= right` with closed bounds `[left, right]`',
      'Overflow-safe midpoint `left + (right - left) // 2`',
      'Iterative O(1) space vs recursive O(log n) stack space',
    ],
    codeSnippet: {
      label: 'Day 11 · Binary Search',
      code: `def binary_search(nums, target):
    left, right = 0, len(nums) - 1
    while left <= right:
        mid = left + (right - left) // 2
        if nums[mid] == target:
            return mid
        elif nums[mid] < target:
            left = mid + 1
        else:
            right = mid - 1
    return -1`,
    },
    practice: {
      title: 'Binary Search',
      prompt: 'Given a sorted ascending integer array `nums` and an integer `target`, return the index of `target` if present, otherwise `-1`.',
      example: 'binary_search([-1, 0, 3, 5, 9, 12], 9) -> 4',
      fn: { py: 'binary_search', js: 'binarySearch' },
      starter: {
        py: 'def binary_search(nums, target):\n    # return index or -1 in O(log n)\n    pass\n',
        js: 'function binarySearch(nums, target) {\n  // return index or -1 in O(log n)\n}\n',
      },
      solution: {
        py: 'def binary_search(nums, target):\n    l, r = 0, len(nums) - 1\n    while l <= r:\n        m = l + (r - l) // 2\n        if nums[m] == target:\n            return m\n        if nums[m] < target:\n            l = m + 1\n        else:\n            r = m - 1\n    return -1\n',
        js: 'function binarySearch(nums, target) {\n  let l = 0, r = nums.length - 1;\n  while (l <= r) {\n    const m = l + ((r - l) >> 1);\n    if (nums[m] === target) return m;\n    if (nums[m] < target) l = m + 1;\n    else r = m - 1;\n  }\n  return -1;\n}\n',
      },
      tests: [
        { input: [[-1, 0, 3, 5, 9, 12], 9], expected: 4 },
        { input: [[-1, 0, 3, 5, 9, 12], 2], expected: -1 },
        { input: [[5], 5], expected: 0 },
      ],
    },
    homework: {
      title: 'Binary Search',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/binary-search/',
    },
    miniQuiz: [
      {
        id: 'dsa-d11-q1',
        question: 'Roughly how many comparisons does Binary Search need in the worst case on 1,000,000 sorted elements?',
        options: ['About 20', 'About 1,000', 'About 500,000', 'About 100'],
        correctIndex: 0,
        explanation: '`log2(1,000,000)` is ~19.93, so Binary Search needs at most ~20 comparisons.',
      },
      {
        id: 'dsa-d11-q2',
        question: 'What happens if you update `left = mid` instead of `left = mid + 1` inside `while left <= right`?',
        options: [
          'It runs twice as fast',
          'It can enter an infinite loop when `left == right == mid`',
          'It converts binary search into merge sort',
          'Nothing changes',
        ],
        correctIndex: 1,
        explanation: 'Excluding `mid` (`mid + 1` / `mid - 1`) guarantees the search space strictly shrinks each iteration.',
      },
    ],
  },
  {
    id: 'dsa-day-12',
    number: 12,
    title: 'Binary Search on Answer',
    stage: 'Phase 3: Searching & Sorting',
    duration: '30 min',
    summary: 'Apply monotonic feasibility predicates over an integer answer space when no explicit array exists.',
    keyPoints: [
      'Recognizing monotonic feasibility (False, False, ..., True, True)',
      'Defining search space bounds `[low, high]`',
      'Computing integer `floor(sqrt(x))` without built-in pow/sqrt',
      'Using `right` or storing last valid `ans` upon loop termination',
    ],
    codeSnippet: {
      label: 'Day 12 · Integer Sqrt(x)',
      code: `def my_sqrt(x):
    if x < 2:
        return x
    left, right = 1, x // 2
    while left <= right:
        mid = left + (right - left) // 2
        sq = mid * mid
        if sq == x:
            return mid
        elif sq < x:
            left = mid + 1
        else:
            right = mid - 1
    return right`,
    },
    practice: {
      title: 'Sqrt(x)',
      prompt: 'Given a non-negative integer `x`, return the integer square root of `x` rounded down to the nearest integer without using `sqrt`.',
      example: 'my_sqrt(8) -> 2',
      fn: { py: 'my_sqrt', js: 'mySqrt' },
      starter: {
        py: 'def my_sqrt(x):\n    # binary search on [1, x // 2]\n    pass\n',
        js: 'function mySqrt(x) {\n  // binary search on [1, Math.floor(x / 2)]\n}\n',
      },
      solution: {
        py: 'def my_sqrt(x):\n    if x < 2:\n        return x\n    l, r = 1, x // 2\n    while l <= r:\n        m = l + (r - l) // 2\n        sq = m * m\n        if sq == x:\n            return m\n        if sq < x:\n            l = m + 1\n        else:\n            r = m - 1\n    return r\n',
        js: 'function mySqrt(x) {\n  if (x < 2) return x;\n  let l = 1, r = Math.floor(x / 2);\n  while (l <= r) {\n    const m = l + ((r - l) >> 1);\n    const sq = m * m;\n    if (sq === x) return m;\n    if (sq < x) l = m + 1;\n    else r = m - 1;\n  }\n  return r;\n}\n',
      },
      tests: [
        { input: [4], expected: 2 },
        { input: [8], expected: 2 },
        { input: [0], expected: 0 },
      ],
    },
    homework: {
      title: 'Sqrt(x)',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/sqrtx/',
    },
    miniQuiz: [
      {
        id: 'dsa-d12-q1',
        question: 'When `my_sqrt(8)` finishes its `while left <= right` loop without hitting exact equality, why does `return right` give the floor?',
        options: [
          'Because at termination `right = left - 1`, and `right` is the largest integer whose square was `<= x`',
          'Because `right` is always equal to `x // 2`',
          'Because `left` is always 0',
          'Because `right` rounds up',
        ],
        correctIndex: 0,
        explanation: 'Every element above `right` had `m^2 > x`, and `right` sits at the boundary where `right^2 <= x`.',
      },
      {
        id: 'dsa-d12-q2',
        question: 'Which prerequisite is essential to apply Binary Search on Answer?',
        options: [
          'The feasibility condition must be monotonic across the candidate answer range',
          'Inputs must contain only primes',
          'The problem must use a linked list',
          'Array length must be a power of 2',
        ],
        correctIndex: 0,
        explanation: 'Monotonicity ensures that if `k` is feasible (or too small), every value on one side behaves consistently.',
      },
    ],
  },
  {
    id: 'dsa-day-13',
    number: 13,
    title: 'Bubble, Selection & Insertion Sort',
    stage: 'Phase 3: Searching & Sorting',
    duration: '30 min',
    summary: 'Implement quadratic comparison sorts, understand sorting stability, and see why Insertion Sort shines on nearly sorted data.',
    keyPoints: [
      'Bubble sort with early-exit swapped flag',
      'Selection sort (minimum swaps, not stable by default)',
      'Insertion sort: O(n) best case on nearly sorted arrays, stable & in-place',
      '3-way partitioning (Dutch National Flag) for 0/1/2 arrays',
    ],
    codeSnippet: {
      label: 'Day 13 · Insertion Sort',
      code: `def insertion_sort(arr):
    for i in range(1, len(arr)):
        key = arr[i]
        j = i - 1
        while j >= 0 and arr[j] > key:
            arr[j + 1] = arr[j]
            j -= 1
        arr[j + 1] = key
    return arr`,
    },
    practice: {
      title: 'Insertion Sort',
      prompt: 'Sort an integer list `arr` in ascending order using Insertion Sort and return the sorted list.',
      example: 'insertion_sort([64, 34, 25, 12]) -> [12, 25, 34, 64]',
      fn: { py: 'insertion_sort', js: 'insertionSort' },
      starter: {
        py: 'def insertion_sort(arr):\n    # sort arr in-place using insertion sort and return it\n    pass\n',
        js: 'function insertionSort(arr) {\n  // sort arr in-place using insertion sort and return it\n}\n',
      },
      solution: {
        py: 'def insertion_sort(arr):\n    for i in range(1, len(arr)):\n        key = arr[i]\n        j = i - 1\n        while j >= 0 and arr[j] > key:\n            arr[j + 1] = arr[j]\n            j -= 1\n        arr[j + 1] = key\n    return arr\n',
        js: 'function insertionSort(arr) {\n  for (let i = 1; i < arr.length; i++) {\n    const key = arr[i];\n    let j = i - 1;\n    while (j >= 0 && arr[j] > key) {\n      arr[j + 1] = arr[j];\n      j--;\n    }\n    arr[j + 1] = key;\n  }\n  return arr;\n}\n',
      },
      tests: [
        { input: [[64, 34, 25, 12, 22, 11, 90]], expected: [11, 12, 22, 25, 34, 64, 90] },
        { input: [[1, 2, 3]], expected: [1, 2, 3] },
        { input: [[5, -1, 0]], expected: [-1, 0, 5] },
      ],
    },
    homework: {
      title: 'Sort Colors (Dutch National Flag)',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/sort-colors/',
    },
    miniQuiz: [
      {
        id: 'dsa-d13-q1',
        question: 'What is the BEST-case time complexity of Insertion Sort on an already sorted array?',
        options: ['O(1)', 'O(n)', 'O(n log n)', 'O(n^2)'],
        correctIndex: 1,
        explanation: 'When the array is already sorted, the inner `while` loop never shifts elements, giving O(n) time.',
      },
      {
        id: 'dsa-d13-q2',
        question: 'What does it mean for a sorting algorithm to be "stable"?',
        options: [
          'It never crashes on negative numbers',
          'Equal elements preserve their original relative order after sorting',
          'It always uses O(1) space',
          'Its worst-case is O(n)',
        ],
        correctIndex: 1,
        explanation: 'A stable sort maintains the input order of ties—crucial when sorting multi-column records.',
      },
    ],
  },
  {
    id: 'dsa-day-14',
    number: 14,
    title: 'Merge Sort & Quick Sort',
    stage: 'Phase 3: Searching & Sorting',
    duration: '30 min',
    summary: 'Apply divide-and-conquer sorting with guaranteed O(n log n) Merge Sort and in-place Quick Sort.',
    keyPoints: [
      'Divide-and-conquer: split, sort recursively, merge two sorted halves',
      'Merge sort: guaranteed O(n log n) time, stable, O(n) extra space',
      'Quick sort: average O(n log n) in-place, O(n^2) worst case on bad pivots',
      'Randomized pivot selection to avoid worst-case inputs',
    ],
    codeSnippet: {
      label: 'Day 14 · Merge Sort',
      code: `def merge_sort(arr):
    if len(arr) <= 1:
        return arr
    mid = len(arr) // 2
    left = merge_sort(arr[:mid])
    right = merge_sort(arr[mid:])
    return merge(left, right)`,
    },
    practice: {
      title: 'Merge Sort',
      prompt: 'Implement Merge Sort to return a new sorted ascending list from `arr`.',
      example: 'merge_sort([38, 27, 43, 3, 9, 82, 10]) -> [3, 9, 10, 27, 38, 43, 82]',
      fn: { py: 'merge_sort', js: 'mergeSort' },
      starter: {
        py: 'def merge_sort(arr):\n    # divide and conquer merge sort\n    pass\n',
        js: 'function mergeSort(arr) {\n  // divide and conquer merge sort\n}\n',
      },
      solution: {
        py: 'def merge_sort(arr):\n    if len(arr) <= 1:\n        return arr\n    mid = len(arr) // 2\n    left = merge_sort(arr[:mid])\n    right = merge_sort(arr[mid:])\n    res = []\n    i = j = 0\n    while i < len(left) and j < len(right):\n        if left[i] <= right[j]:\n            res.append(left[i]); i += 1\n        else:\n            res.append(right[j]); j += 1\n    res.extend(left[i:])\n    res.extend(right[j:])\n    return res\n',
        js: 'function mergeSort(arr) {\n  if (arr.length <= 1) return arr;\n  const mid = arr.length >> 1;\n  const left = mergeSort(arr.slice(0, mid));\n  const right = mergeSort(arr.slice(mid));\n  const res = [];\n  let i = 0, j = 0;\n  while (i < left.length && j < right.length) {\n    if (left[i] <= right[j]) res.push(left[i++]);\n    else res.push(right[j++]);\n  }\n  return res.concat(left.slice(i), right.slice(j));\n}\n',
      },
      tests: [
        { input: [[38, 27, 43, 3, 9, 82, 10]], expected: [3, 9, 10, 27, 38, 43, 82] },
        { input: [[5, 2, 3, 1]], expected: [1, 2, 3, 5] },
        { input: [[]], expected: [] },
      ],
    },
    homework: {
      title: 'Sort an Array',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/sort-an-array/',
    },
    miniQuiz: [
      {
        id: 'dsa-d14-q1',
        question: 'Why does Python’s built-in `sorted()` (Timsort) combine Merge Sort and Insertion Sort rather than using pure Quick Sort?',
        options: [
          'Timsort guarantees O(n log n) worst-case time and stability while exploiting existing sorted runs',
          'Python forbids recursion',
          'Quick Sort cannot sort strings',
          'Timsort uses O(n^2) comparisons intentionally',
        ],
        correctIndex: 0,
        explanation: 'Stability and guaranteed O(n log n) worst-case performance on real-world partially ordered data make Timsort ideal.',
      },
      {
        id: 'dsa-d14-q2',
        question: 'In `merge(left, right)`, why do we write `if left[i] <= right[j]` instead of `<`?',
        options: [
          'To preserve sorting stability by taking from `left` first on ties',
          'To avoid division by zero',
          'To sort in descending order',
          'To reduce space complexity to O(1)',
        ],
        correctIndex: 0,
        explanation: 'Taking from the left half on equal values keeps originally earlier elements first, preserving stability.',
      },
    ],
  },
  {
    id: 'dsa-day-15',
    number: 15,
    title: 'Heap Sort & Counting Sort',
    stage: 'Phase 3: Searching & Sorting',
    duration: '30 min',
    summary: 'Sort arrays in O(n log n) with O(1) extra space using a Max-Heap and understand linear-time Counting Sort.',
    keyPoints: [
      'Building a max-heap in O(n) bottom-up via heapify',
      'Extracting the max element repeatedly in O(n log n)',
      'Counting Sort O(n + k) when integer key range k is small',
      'Radix Sort overview for fixed-digit integers/strings',
    ],
    codeSnippet: {
      label: 'Day 15 · Heap Sort',
      code: `def heap_sort(arr):
    n = len(arr)
    for i in range(n // 2 - 1, -1, -1):
        heapify(arr, n, i)
    for i in range(n - 1, 0, -1):
        arr[0], arr[i] = arr[i], arr[0]
        heapify(arr, i, 0)
    return arr`,
    },
    practice: {
      title: 'Heap Sort',
      prompt: 'Sort an integer list `arr` in ascending order using in-place Heap Sort (max-heap) and return it.',
      example: 'heap_sort([12, 11, 13, 5, 6, 7]) -> [5, 6, 7, 11, 12, 13]',
      fn: { py: 'heap_sort', js: 'heapSort' },
      starter: {
        py: 'def heap_sort(arr):\n    # build max heap and extract max repeatedly\n    pass\n',
        js: 'function heapSort(arr) {\n  // build max heap and extract max repeatedly\n}\n',
      },
      solution: {
        py: 'def heap_sort(arr):\n    n = len(arr)\n    def heapify(sz, i):\n        largest = i\n        l, r = 2 * i + 1, 2 * i + 2\n        if l < sz and arr[l] > arr[largest]: largest = l\n        if r < sz and arr[r] > arr[largest]: largest = r\n        if largest != i:\n            arr[i], arr[largest] = arr[largest], arr[i]\n            heapify(sz, largest)\n    for i in range(n // 2 - 1, -1, -1):\n        heapify(n, i)\n    for i in range(n - 1, 0, -1):\n        arr[0], arr[i] = arr[i], arr[0]\n        heapify(i, 0)\n    return arr\n',
        js: 'function heapSort(arr) {\n  const n = arr.length;\n  function heapify(sz, i) {\n    let largest = i, l = 2 * i + 1, r = 2 * i + 2;\n    if (l < sz && arr[l] > arr[largest]) largest = l;\n    if (r < sz && arr[r] > arr[largest]) largest = r;\n    if (largest !== i) {\n      [arr[i], arr[largest]] = [arr[largest], arr[i]];\n      heapify(sz, largest);\n    }\n  }\n  for (let i = Math.floor(n / 2) - 1; i >= 0; i--) heapify(n, i);\n  for (let i = n - 1; i > 0; i--) {\n    [arr[0], arr[i]] = [arr[i], arr[0]];\n    heapify(i, 0);\n  }\n  return arr;\n}\n',
      },
      tests: [
        { input: [[12, 11, 13, 5, 6, 7]], expected: [5, 6, 7, 11, 12, 13] },
        { input: [[3, 2, 1]], expected: [1, 2, 3] },
        { input: [[42]], expected: [42] },
      ],
    },
    homework: {
      title: 'Kth Largest Element in an Array',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/kth-largest-element-in-an-array/',
    },
    miniQuiz: [
      {
        id: 'dsa-d15-q1',
        question: 'In a 0-indexed binary heap array, what are the left and right child indices of node `i`?',
        options: ['`i + 1` and `i + 2`', '`2*i + 1` and `2*i + 2`', '`2*i` and `2*i + 1`', '`i // 2` and `i // 4`'],
        correctIndex: 1,
        explanation: 'For 0-based indexing, children are at `2*i + 1` and `2*i + 2`, and the parent is at `(i - 1) // 2`.',
      },
      {
        id: 'dsa-d15-q2',
        question: 'When does Counting Sort beat O(n log n) comparison sorts?',
        options: [
          'When sorting arbitrary floating-point values',
          'When keys are integers within a bounded small range `k` (O(n + k))',
          'When memory is strictly O(1)',
          'When elements are linked list nodes',
        ],
        correctIndex: 1,
        explanation: 'Counting Sort avoids comparisons and runs in O(n + k), which is linear when `k = O(n)`.',
      },
    ],
  },
  {
    id: 'dsa-day-16',
    number: 16,
    title: 'Sorting Custom Objects & Comparators',
    stage: 'Phase 3: Searching & Sorting',
    duration: '30 min',
    summary: 'Sort tuples, records, and strings by multi-key criteria using Python `key=` functions and lambdas.',
    keyPoints: [
      'Using `sorted(..., key=fn)` and `list.sort(key=fn)`',
      'Tuple keys for multi-level tie-breaking',
      'Preserving original order on equal keys via Timsort stability',
      'Using `functools.cmp_to_key` when pairwise comparison is needed',
    ],
    codeSnippet: {
      label: 'Day 16 · Reorder Data in Log Files',
      code: `def reorder_log_files(logs):
    def sort_key(log):
        identifier, content = log.split(' ', 1)
        if content[0].isdigit():
            return (1, '')
        return (0, content, identifier)
    return sorted(logs, key=sort_key)`,
    },
    practice: {
      title: 'Reorder Data in Log Files',
      prompt: 'Reorder `logs` so letter-logs come before digit-logs. Letter-logs sort lexicographically by content then identifier; digit-logs keep relative order.',
      example: 'reorder_log_files(["dig1 8 1", "let1 art can"]) -> ["let1 art can", "dig1 8 1"]',
      fn: { py: 'reorder_log_files', js: 'reorderLogFiles' },
      starter: {
        py: 'def reorder_log_files(logs):\n    # custom key sort\n    pass\n',
        js: 'function reorderLogFiles(logs) {\n  // custom comparator sort\n}\n',
      },
      solution: {
        py: 'def reorder_log_files(logs):\n    def key(log):\n        ident, rest = log.split(" ", 1)\n        if rest[0].isdigit():\n            return (1, "", "")\n        return (0, rest, ident)\n    return sorted(logs, key=key)\n',
        js: 'function reorderLogFiles(logs) {\n  const letters = [], digits = [];\n  for (const l of logs) {\n    const sp = l.indexOf(" ");\n    const rest = l.slice(sp + 1);\n    if (rest[0] >= "0" && rest[0] <= "9") digits.push(l);\n    else letters.push([l, l.slice(0, sp), rest]);\n  }\n  letters.sort((a, b) => a[2] < b[2] ? -1 : a[2] > b[2] ? 1 : a[1] < b[1] ? -1 : a[1] > b[1] ? 1 : 0);\n  return letters.map((x) => x[0]).concat(digits);\n}\n',
      },
      tests: [
        {
          input: [['dig1 8 1 5 1', 'let1 art can', 'dig2 3 6', 'let2 own kit dig', 'let3 art zero']],
          expected: ['let1 art can', 'let3 art zero', 'let2 own kit dig', 'dig1 8 1 5 1', 'dig2 3 6'],
        },
        {
          input: [['a1 9 2', 'g1 act car', 'zo4 4 7', 'ab1 off key dog', 'a8 act zoo']],
          expected: ['g1 act car', 'a8 act zoo', 'ab1 off key dog', 'a1 9 2', 'zo4 4 7'],
        },
        { input: [['d1 1 2']], expected: ['d1 1 2'] },
      ],
    },
    homework: {
      title: 'Reorder Data in Log Files',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/reorder-data-in-log-files/',
    },
    miniQuiz: [
      {
        id: 'dsa-d16-q1',
        question: 'Why does returning `(1, "", "")` for all digit-logs preserve their input order?',
        options: [
          'Python `sorted()` is stable, so items with equal keys stay in original relative order',
          'Because digit-logs are reversed twice',
          'Because `1` comes before `0`',
          'Because `isdigit()` sorts strings automatically',
        ],
        correctIndex: 0,
        explanation: 'Equal tuple keys leave relative order untouched thanks to Timsort’s stability.',
      },
      {
        id: 'dsa-d16-q2',
        question: 'Why do we pass `1` in `log.split(" ", 1)`?',
        options: [
          'To split only on the first space so the entire log content stays in one string',
          'To skip the first word completely',
          'To reverse the words',
          'To split into single characters',
        ],
        correctIndex: 0,
        explanation: '`maxsplit=1` separates just the identifier from the remainder of the log line.',
      },
    ],
  },
  {
    id: 'dsa-day-17',
    number: 17,
    title: 'Matrix / 2D Array Traversal',
    stage: 'Phase 3: Searching & Sorting',
    duration: '30 min',
    summary: 'Traverse 2D grids cleanly across rows, columns, diagonals, and shrinking spiral boundaries.',
    keyPoints: [
      '2D array indexing `matrix[row][col]` and bounds checks',
      'Four-boundary pointers: `top`, `bottom`, `left`, `right`',
      'Guarding inner reverse passes with `if top <= bottom` and `if left <= right`',
      'O(R * C) time traversal of every cell exactly once',
    ],
    codeSnippet: {
      label: 'Day 17 · Spiral Matrix',
      code: `def spiral_order(matrix):
    if not matrix:
        return []
    res = []
    top, bottom = 0, len(matrix) - 1
    left, right = 0, len(matrix[0]) - 1
    while top <= bottom and left <= right:
        for c in range(left, right + 1): res.append(matrix[top][c])
        top += 1
        for r in range(top, bottom + 1): res.append(matrix[r][right])
        right -= 1
        if top <= bottom:
            for c in range(right, left - 1, -1): res.append(matrix[bottom][c])
            bottom -= 1
        if left <= right:
            for r in range(bottom, top - 1, -1): res.append(matrix[r][left])
            left += 1
    return res`,
    },
    practice: {
      title: 'Spiral Matrix',
      prompt: 'Given an `m x n` matrix, return all elements of the matrix in clockwise spiral order.',
      example: 'spiral_order([[1,2,3],[4,5,6],[7,8,9]]) -> [1, 2, 3, 6, 9, 8, 7, 4, 5]',
      fn: { py: 'spiral_order', js: 'spiralOrder' },
      starter: {
        py: 'def spiral_order(matrix):\n    # track top, bottom, left, right boundaries\n    pass\n',
        js: 'function spiralOrder(matrix) {\n  // track top, bottom, left, right boundaries\n}\n',
      },
      solution: {
        py: 'def spiral_order(matrix):\n    if not matrix:\n        return []\n    res = []\n    top, bottom = 0, len(matrix) - 1\n    left, right = 0, len(matrix[0]) - 1\n    while top <= bottom and left <= right:\n        for c in range(left, right + 1):\n            res.append(matrix[top][c])\n        top += 1\n        for r in range(top, bottom + 1):\n            res.append(matrix[r][right])\n        right -= 1\n        if top <= bottom:\n            for c in range(right, left - 1, -1):\n                res.append(matrix[bottom][c])\n            bottom -= 1\n        if left <= right:\n            for r in range(bottom, top - 1, -1):\n                res.append(matrix[r][left])\n            left += 1\n    return res\n',
        js: 'function spiralOrder(matrix) {\n  if (!matrix.length) return [];\n  const res = [];\n  let top = 0, bottom = matrix.length - 1, left = 0, right = matrix[0].length - 1;\n  while (top <= bottom && left <= right) {\n    for (let c = left; c <= right; c++) res.push(matrix[top][c]);\n    top++;\n    for (let r = top; r <= bottom; r++) res.push(matrix[r][right]);\n    right--;\n    if (top <= bottom) { for (let c = right; c >= left; c--) res.push(matrix[bottom][c]); bottom--; }\n    if (left <= right) { for (let r = bottom; r >= top; r--) res.push(matrix[r][left]); left++; }\n  }\n  return res;\n}\n',
      },
      tests: [
        { input: [[[1, 2, 3], [4, 5, 6], [7, 8, 9]]], expected: [1, 2, 3, 6, 9, 8, 7, 4, 5] },
        { input: [[[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]]], expected: [1, 2, 3, 4, 8, 12, 11, 10, 9, 5, 6, 7] },
        { input: [[[7]]], expected: [7] },
      ],
    },
    homework: {
      title: 'Spiral Matrix',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/spiral-matrix/',
    },
    miniQuiz: [
      {
        id: 'dsa-d17-q1',
        question: 'Why does `spiral_order` need `if top <= bottom:` before traversing left along the bottom row?',
        options: [
          'To avoid double-counting a single remaining row in non-square matrices',
          'Because `range()` cannot decrement in Python',
          'To sort the bottom row',
          'To prevent integer overflow',
        ],
        correctIndex: 0,
        explanation: 'After `top += 1` on a 1-row-tall remaining strip, `top > bottom`, so skipping the reverse pass avoids revisiting that row.',
      },
      {
        id: 'dsa-d17-q2',
        question: 'What is the time complexity of `spiral_order` on an `m x n` matrix?',
        options: ['O(m + n)', 'O(m * n)', 'O((m * n) log(m * n))', 'O(min(m, n)^2)'],
        correctIndex: 1,
        explanation: 'Every cell is visited and appended to `res` exactly once, taking O(m * n) time.',
      },
    ],
  },
  {
    id: 'dsa-day-18',
    number: 18,
    title: 'Matrix Binary Search',
    stage: 'Phase 3: Searching & Sorting',
    duration: '30 min',
    summary: 'Search sorted 2D matrices efficiently using top-right staircase search in O(m + n) time.',
    keyPoints: [
      'Flattening fully sorted matrices into 1D binary search O(log(m*n))',
      'Staircase search from top-right corner for row- and col-sorted matrices',
      'Eliminating an entire row or column on each comparison',
      'Why starting from top-left or bottom-right is ambiguous',
    ],
    codeSnippet: {
      label: 'Day 18 · Search a 2D Matrix II',
      code: `def search_matrix(matrix, target):
    if not matrix or not matrix[0]:
        return False
    row, col = 0, len(matrix[0]) - 1
    while row < len(matrix) and col >= 0:
        if matrix[row][col] == target:
            return True
        elif matrix[row][col] > target:
            col -= 1
        else:
            row += 1
    return False`,
    },
    practice: {
      title: 'Search a 2D Matrix II',
      prompt: 'Given a matrix where every row and every column is sorted ascending, return `True` (`true`) if `target` exists in the matrix.',
      example: 'search_matrix([[1,4,7],[2,5,8],[3,6,9]], 5) -> True',
      fn: { py: 'search_matrix', js: 'searchMatrix' },
      starter: {
        py: 'def search_matrix(matrix, target):\n    # staircase search from top-right\n    pass\n',
        js: 'function searchMatrix(matrix, target) {\n  // staircase search from top-right\n}\n',
      },
      solution: {
        py: 'def search_matrix(matrix, target):\n    if not matrix or not matrix[0]:\n        return False\n    r, c = 0, len(matrix[0]) - 1\n    while r < len(matrix) and c >= 0:\n        if matrix[r][c] == target:\n            return True\n        if matrix[r][c] > target:\n            c -= 1\n        else:\n            r += 1\n    return False\n',
        js: 'function searchMatrix(matrix, target) {\n  if (!matrix.length || !matrix[0].length) return false;\n  let r = 0, c = matrix[0].length - 1;\n  while (r < matrix.length && c >= 0) {\n    if (matrix[r][c] === target) return true;\n    if (matrix[r][c] > target) c--;\n    else r++;\n  }\n  return false;\n}\n',
      },
      tests: [
        { input: [[[1, 4, 7, 11], [2, 5, 8, 12], [3, 6, 9, 16], [10, 13, 14, 17]], 5], expected: true },
        { input: [[[1, 4, 7, 11], [2, 5, 8, 12], [3, 6, 9, 16], [10, 13, 14, 17]], 20], expected: false },
        { input: [[[1]], 1], expected: true },
      ],
    },
    homework: {
      title: 'Search a 2D Matrix II',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/search-a-2d-matrix-ii/',
    },
    phaseQuiz: {
      slug: 'dsa-phase-1-3',
      label: 'Phase 1–3 Checkpoint Quiz',
    },
    miniQuiz: [
      {
        id: 'dsa-d18-q1',
        question: 'Why does staircase search start at the top-right (or bottom-left) corner instead of top-left?',
        options: [
          'At top-right, moving left strictly decreases values and moving down strictly increases values',
          'Top-left is always negative',
          'Python arrays only index top-right first',
          'It uses O(1) time',
        ],
        correctIndex: 0,
        explanation: 'At top-left, both right and down increase; at top-right, one direction decreases (`col -= 1`) and the other increases (`row += 1`), giving an unambiguous choice.',
      },
      {
        id: 'dsa-d18-q2',
        question: 'What is the worst-case time complexity of staircase search on an `m x n` matrix?',
        options: ['O(log m + log n)', 'O(m + n)', 'O(m * n)', 'O(1)'],
        correctIndex: 1,
        explanation: 'Each step increments `row` or decrements `col`, so at most `m + n` steps occur.',
      },
    ],
  },

  // ================= PHASE 4: Hashing & String Algorithms (Days 19-24) =================
  {
    id: 'dsa-day-19',
    number: 19,
    title: 'Hash Maps & Hash Sets',
    stage: 'Phase 4: Hashing & String Algorithms',
    duration: '30 min',
    summary: 'Design canonical hash keys (`sorted(s)` or 26-letter frequency tuples) to group anagrams cleanly.',
    keyPoints: [
      'Hash table collision resolution and load factor',
      'Using `collections.defaultdict(list)` for clean grouping',
      'Canonical keys: O(k log k) sorted string vs O(k) 26-count tuple',
      'Why tuples (not lists) are valid dictionary keys',
    ],
    codeSnippet: {
      label: 'Day 19 · Group Anagrams',
      code: `from collections import defaultdict

def group_anagrams(strs):
    groups = defaultdict(list)
    for s in strs:
        count = [0] * 26
        for c in s:
            count[ord(c) - ord('a')] += 1
        groups[tuple(count)].append(s)
    return list(groups.values())`,
    },
    practice: {
      title: 'Group Anagrams',
      prompt: 'Given a list of lowercase strings `strs`, group anagrams together and return groups sorted deterministically (each group sorted, and groups sorted by first element).',
      example: 'group_anagrams(["eat","tea","tan","ate","nat","bat"]) -> [["ate","eat","tea"],["bat"],["nat","tan"]]',
      fn: { py: 'group_anagrams', js: 'groupAnagrams' },
      starter: {
        py: 'def group_anagrams(strs):\n    # return sorted list of sorted anagram groups\n    pass\n',
        js: 'function groupAnagrams(strs) {\n  // return sorted list of sorted anagram groups\n}\n',
      },
      solution: {
        py: 'def group_anagrams(strs):\n    groups = {}\n    for s in strs:\n        k = "".join(sorted(s))\n        groups.setdefault(k, []).append(s)\n    return sorted([sorted(g) for g in groups.values()])\n',
        js: 'function groupAnagrams(strs) {\n  const map = new Map();\n  for (const s of strs) {\n    const k = s.split("").sort().join("");\n    if (!map.has(k)) map.set(k, []);\n    map.get(k).push(s);\n  }\n  return Array.from(map.values()).map((g) => g.sort()).sort((a, b) => a[0].localeCompare(b[0]));\n}\n',
      },
      tests: [
        { input: [['eat', 'tea', 'tan', 'ate', 'nat', 'bat']], expected: [['ate', 'eat', 'tea'], ['bat'], ['nat', 'tan']] },
        { input: [['']], expected: [['']] },
        { input: [['a']], expected: [['a']] },
      ],
    },
    homework: {
      title: 'Group Anagrams',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/group-anagrams/',
    },
    miniQuiz: [
      {
        id: 'dsa-d19-q1',
        question: 'Why does `tuple(count)` work as a dictionary key in Python while `count` (a `list`) raises `TypeError`?',
        options: [
          'Lists are mutable and unhashable; tuples of ints are immutable and hashable',
          'Dictionaries only accept 26-character strings',
          'Tuples sort automatically',
          'Lists cannot hold zeros',
        ],
        correctIndex: 0,
        explanation: 'Dictionary keys must be hashable (immutable); mutable `list` objects are unhashable.',
      },
      {
        id: 'dsa-d19-q2',
        question: 'What is the time complexity per string of length `k` using a 26-count tuple key vs `sorted(s)`?',
        options: ['O(k) vs O(k log k)', 'O(k^2) vs O(k)', 'O(1) vs O(k)', 'Both are O(k^2)'],
        correctIndex: 0,
        explanation: 'Counting 26 lowercase letters avoids sorting each word, reducing per-string hashing from O(k log k) to O(k).',
      },
    ],
  },
  {
    id: 'dsa-day-20',
    number: 20,
    title: 'Frequency Counting Pattern',
    stage: 'Phase 4: Hashing & String Algorithms',
    duration: '30 min',
    summary: 'Count frequencies with `collections.Counter` and extract top-k elements via heaps or O(n) bucket sort.',
    keyPoints: [
      'Counting occurrences with `collections.Counter`',
      'Top-K via `heapq.nlargest` in O(n log k)',
      'Bucket sort trick (index = frequency) for O(n) Top-K',
      'Handling ties and empty inputs',
    ],
    codeSnippet: {
      label: 'Day 20 · Top K Frequent Elements (Bucket Sort)',
      code: `from collections import Counter

def top_k_frequent(nums, k):
    count = Counter(nums)
    freq = [[] for _ in range(len(nums) + 1)]
    for num, cnt in count.items():
        freq[cnt].append(num)
    res = []
    for i in range(len(freq) - 1, 0, -1):
        res.extend(freq[i])
        if len(res) >= k:
            return res[:k]
    return res[:k]`,
    },
    practice: {
      title: 'Top K Frequent Elements',
      prompt: 'Given an integer array `nums` and integer `k`, return the `k` most frequent elements sorted in ascending order.',
      example: 'top_k_frequent([1, 1, 1, 2, 2, 3], 2) -> [1, 2]',
      fn: { py: 'top_k_frequent', js: 'topKFrequent' },
      starter: {
        py: 'def top_k_frequent(nums, k):\n    # return sorted list of k most frequent numbers\n    pass\n',
        js: 'function topKFrequent(nums, k) {\n  // return sorted list of k most frequent numbers\n}\n',
      },
      solution: {
        py: 'from collections import Counter\n\ndef top_k_frequent(nums, k):\n    cnt = Counter(nums)\n    return sorted([x for x, _ in cnt.most_common(k)])\n',
        js: 'function topKFrequent(nums, k) {\n  const map = new Map();\n  for (const n of nums) map.set(n, (map.get(n) || 0) + 1);\n  return Array.from(map.entries()).sort((a, b) => b[1] - a[1]).slice(0, k).map((x) => x[0]).sort((a, b) => a - b);\n}\n',
      },
      tests: [
        { input: [[1, 1, 1, 2, 2, 3], 2], expected: [1, 2] },
        { input: [[1], 1], expected: [1] },
        { input: [[4, 4, 4, 1, 1, 2], 2], expected: [1, 4] },
      ],
    },
    homework: {
      title: 'Top K Frequent Elements',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/top-k-frequent-elements/',
    },
    miniQuiz: [
      {
        id: 'dsa-d20-q1',
        question: 'In Bucket Sort for `top_k_frequent`, why is the bucket array sized `len(nums) + 1`?',
        options: [
          'Because a single element can appear at most `len(nums)` times',
          'Because Python arrays ignore index 0',
          'To store negative numbers',
          'To avoid hash collisions',
        ],
        correctIndex: 0,
        explanation: 'Frequencies range from `1` to `len(nums)`, so `len(nums) + 1` buckets cover every possible count in O(n) time.',
      },
      {
        id: 'dsa-d20-q2',
        question: 'What is the time complexity of the Bucket Sort approach for Top K Frequent Elements?',
        options: ['O(n^2)', 'O(n log n)', 'O(n)', 'O(k log n)'],
        correctIndex: 2,
        explanation: 'Counting frequencies, placing items in buckets, and scanning buckets backward all run in linear O(n) time.',
      },
    ],
  },
  {
    id: 'dsa-day-21',
    number: 21,
    title: 'String Matching - KMP Algorithm',
    stage: 'Phase 4: Hashing & String Algorithms',
    duration: '30 min',
    summary: 'Eliminate redundant character backtracking in substring search by precomputing the LPS failure array in O(m + n) time.',
    keyPoints: [
      'Why naive substring matching degrades to O(n * m)',
      'Longest Proper Prefix which is also Suffix (LPS) table',
      'Never moving the haystack pointer `i` backward',
      'O(n + m) time and O(m) space complexity',
    ],
    codeSnippet: {
      label: 'Day 21 · KMP String Matching',
      code: `def str_str(haystack, needle):
    if not needle:
        return 0
    lps = [0] * len(needle)
    prev, i = 0, 1
    while i < len(needle):
        if needle[i] == needle[prev]:
            prev += 1
            lps[i] = prev
            i += 1
        elif prev == 0:
            i += 1
        else:
            prev = lps[prev - 1]
    i = j = 0
    while i < len(haystack):
        if haystack[i] == needle[j]:
            i += 1; j += 1
            if j == len(needle): return i - j
        elif j == 0: i += 1
        else: j = lps[j - 1]
    return -1`,
    },
    practice: {
      title: 'Find First Occurrence (KMP)',
      prompt: 'Return the index of the first occurrence of `needle` in `haystack`, or `-1` if `needle` is not part of `haystack`.',
      example: 'str_str("sadbutsad", "sad") -> 0',
      fn: { py: 'str_str', js: 'strStr' },
      starter: {
        py: 'def str_str(haystack, needle):\n    # implement KMP or substring search\n    pass\n',
        js: 'function strStr(haystack, needle) {\n  // implement KMP or substring search\n}\n',
      },
      solution: {
        py: 'def str_str(haystack, needle):\n    if not needle:\n        return 0\n    lps = [0] * len(needle)\n    prev, i = 0, 1\n    while i < len(needle):\n        if needle[i] == needle[prev]:\n            prev += 1; lps[i] = prev; i += 1\n        elif prev == 0:\n            i += 1\n        else:\n            prev = lps[prev - 1]\n    i = j = 0\n    while i < len(haystack):\n        if haystack[i] == needle[j]:\n            i += 1; j += 1\n            if j == len(needle):\n                return i - j\n        elif j == 0:\n            i += 1\n        else:\n            j = lps[j - 1]\n    return -1\n',
        js: 'function strStr(haystack, needle) {\n  if (!needle) return 0;\n  const lps = new Array(needle.length).fill(0);\n  let prev = 0, i = 1;\n  while (i < needle.length) {\n    if (needle[i] === needle[prev]) lps[i++] = ++prev;\n    else if (prev === 0) i++;\n    else prev = lps[prev - 1];\n  }\n  i = 0; let j = 0;\n  while (i < haystack.length) {\n    if (haystack[i] === needle[j]) {\n      i++; j++;\n      if (j === needle.length) return i - j;\n    } else if (j === 0) i++;\n    else j = lps[j - 1];\n  }\n  return -1;\n}\n',
      },
      tests: [
        { input: ['sadbutsad', 'sad'], expected: 0 },
        { input: ['hello', 'll'], expected: 2 },
        { input: ['aaaaa', 'bba'], expected: -1 },
      ],
    },
    homework: {
      title: 'Find the Index of the First Occurrence in a String',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/find-the-index-of-the-first-occurrence-in-a-string/',
    },
    miniQuiz: [
      {
        id: 'dsa-d21-q1',
        question: 'What does `lps[k]` represent in the KMP algorithm?',
        options: [
          'Length of the longest proper prefix of `needle[0..k]` that is also a suffix',
          'Last position of character `k` in `haystack`',
          'Number of vowels in `needle`',
          'ASCII sum of `needle[0..k]`',
        ],
        correctIndex: 0,
        explanation: 'LPS stores how far the pattern pointer `j` can fall back on mismatch without rechecking already-matched characters.',
      },
      {
        id: 'dsa-d21-q2',
        question: 'What is the worst-case time complexity of KMP for text length `n` and pattern length `m`?',
        options: ['O(n * m)', 'O(n + m)', 'O(m log n)', 'O(n^2)'],
        correctIndex: 1,
        explanation: 'Building `lps` takes O(m) and scanning `haystack` takes O(n), totaling O(n + m).',
      },
    ],
  },
  {
    id: 'dsa-day-22',
    number: 22,
    title: 'Rabin-Karp (Rolling Hash)',
    stage: 'Phase 4: Hashing & String Algorithms',
    duration: '30 min',
    summary: 'Compute O(1) sliding string hashes via polynomial rolling hash and handle hash collisions cleanly.',
    keyPoints: [
      'Polynomial rolling hash over a base `B` and modulus `M`',
      'Updating window hash in O(1) as characters enter and leave',
      'Verifying exact character match on hash hit to handle collisions',
      'Bounding repetitions in Repeated String Match',
    ],
    codeSnippet: {
      label: 'Day 22 · Repeated String Match',
      code: `def repeated_string_match(a, b):
    if not b:
        return 0
    if not set(b).issubset(set(a)):
        return -1
    repeat = 1
    current = a
    max_repeat = len(b) // len(a) + 2
    while repeat <= max_repeat:
        if b in current:
            return repeat
        current += a
        repeat += 1
    return -1`,
    },
    practice: {
      title: 'Repeated String Match',
      prompt: 'Return the minimum number of times string `a` must be repeated so that `b` is a substring of it, or `-1` if impossible.',
      example: 'repeated_string_match("abcd", "cdabcdab") -> 3',
      fn: { py: 'repeated_string_match', js: 'repeatedStringMatch' },
      starter: {
        py: 'def repeated_string_match(a, b):\n    # check up to len(b)//len(a) + 2 repeats\n    pass\n',
        js: 'function repeatedStringMatch(a, b) {\n  // check up to Math.floor(b.length / a.length) + 2 repeats\n}\n',
      },
      solution: {
        py: 'def repeated_string_match(a, b):\n    if not b:\n        return 0\n    rep = (len(b) + len(a) - 1) // len(a)\n    if b in a * rep:\n        return rep\n    if b in a * (rep + 1):\n        return rep + 1\n    return -1\n',
        js: 'function repeatedStringMatch(a, b) {\n  if (!b) return 0;\n  const rep = Math.ceil(b.length / a.length);\n  if (a.repeat(rep).includes(b)) return rep;\n  if (a.repeat(rep + 1).includes(b)) return rep + 1;\n  return -1;\n}\n',
      },
      tests: [
        { input: ['abcd', 'cdabcdab'], expected: 3 },
        { input: ['a', 'aa'], expected: 2 },
        { input: ['abc', 'xyz'], expected: -1 },
      ],
    },
    homework: {
      title: 'Repeated String Match',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/repeated-string-match/',
    },
    miniQuiz: [
      {
        id: 'dsa-d22-q1',
        question: 'In Rabin-Karp, why must you still compare substrings character-by-character when two hashes match?',
        options: [
          'Different strings can collide to the same hash modulo `M` (spurious hits)',
          'Because rolling hash reverses the string',
          'Because Python ints overflow at 32 bits',
          'To increase complexity to O(n^2)',
        ],
        correctIndex: 0,
        explanation: 'A hash match is a necessary condition, not sufficient; verifying characters prevents false positives from collisions.',
      },
      {
        id: 'dsa-d22-q2',
        question: 'In Repeated String Match, if `ceil(len(b) / len(a))` is `k`, why do we only ever need to test `k` and `k + 1` repeats?',
        options: [
          '`k` copies cover `len(b)`, and at most 1 extra copy handles a partial prefix/suffix overlap across boundaries',
          'Because `a` can only repeat twice',
          'Because `b` is always shorter than `a`',
          'Because strings are immutable',
        ],
        correctIndex: 0,
        explanation: 'Once the repeated string is at least `len(b)` long, at most one extra copy covers any starting offset inside the first copy of `a`.',
      },
    ],
  },
  {
    id: 'dsa-day-23',
    number: 23,
    title: 'Trie Data Structure',
    stage: 'Phase 4: Hashing & String Algorithms',
    duration: '30 min',
    summary: 'Build a Prefix Tree (Trie) supporting O(L) word insertion, exact search, and prefix matching.',
    keyPoints: [
      'TrieNode with `children` dict and `is_end` boolean flag',
      'Shared prefixes save memory and enable fast autocomplete',
      'Differentiating `search(word)` vs `starts_with(prefix)`',
      'O(L) time per operation where L is word length',
    ],
    codeSnippet: {
      label: 'Day 23 · Implement Trie (Prefix Tree)',
      code: `class TrieNode:
    def __init__(self):
        self.children = {}
        self.is_end = False

class Trie:
    def __init__(self):
        self.root = TrieNode()

    def insert(self, word):
        node = self.root
        for ch in word:
            node = node.children.setdefault(ch, TrieNode())
        node.is_end = True

    def search(self, word):
        node = self._find(word)
        return node is not None and node.is_end`,
    },
    practice: {
      title: 'Trie Operations Simulation',
      prompt: 'Execute a list of `[op, word]` commands (`"insert"`, `"search"`, `"startsWith"`) on a fresh Trie and return the list of boolean results for `"search"` and `"startsWith"`.',
      example: 'run_trie([["insert","apple"],["search","apple"],["search","app"],["startsWith","app"]]) -> [True, False, True]',
      fn: { py: 'run_trie', js: 'runTrie' },
      starter: {
        py: 'def run_trie(ops):\n    # implement Trie and return booleans for search/startsWith\n    pass\n',
        js: 'function runTrie(ops) {\n  // implement Trie and return booleans for search/startsWith\n}\n',
      },
      solution: {
        py: 'def run_trie(ops):\n    root = {"children": {}, "end": False}\n    out = []\n    for op, word in ops:\n        if op == "insert":\n            node = root\n            for ch in word:\n                node = node["children"].setdefault(ch, {"children": {}, "end": False})\n            node["end"] = True\n        else:\n            node = root\n            ok = True\n            for ch in word:\n                if ch not in node["children"]:\n                    ok = False; break\n                node = node["children"][ch]\n            out.append(ok and (node["end"] if op == "search" else True))\n    return out\n',
        js: 'function runTrie(ops) {\n  const root = { children: {}, end: false };\n  const out = [];\n  for (const [op, word] of ops) {\n    if (op === "insert") {\n      let node = root;\n      for (const ch of word) {\n        if (!node.children[ch]) node.children[ch] = { children: {}, end: false };\n        node = node.children[ch];\n      }\n      node.end = true;\n    } else {\n      let node = root, ok = true;\n      for (const ch of word) {\n        if (!node.children[ch]) { ok = false; break; }\n        node = node.children[ch];\n      }\n      out.push(ok && (op === "search" ? node.end : true));\n    }\n  }\n  return out;\n}\n',
      },
      tests: [
        { input: [[['insert', 'apple'], ['search', 'apple'], ['search', 'app'], ['startsWith', 'app'], ['insert', 'app'], ['search', 'app']]], expected: [true, false, true, true] },
        { input: [[['search', 'hi'], ['startsWith', 'h']]], expected: [false, false] },
        { input: [[['insert', 'data'], ['startsWith', 'da'], ['search', 'dat']]], expected: [true, false] },
      ],
    },
    homework: {
      title: 'Implement Trie (Prefix Tree)',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/implement-trie-prefix-tree/',
    },
    miniQuiz: [
      {
        id: 'dsa-d23-q1',
        question: 'Why does a Trie store an `is_end` flag on each node?',
        options: [
          'To distinguish an inserted full word (like `"app"`) from merely a prefix of a longer word (`"apple"`)',
          'To sort keys alphabetically',
          'To store the word frequency only',
          'To balance the tree height',
        ],
        correctIndex: 0,
        explanation: 'If `"apple"` is inserted, the node for `"app"` exists in the path, so `is_end` tells `search("app")` that `"app"` itself wasn’t inserted.',
      },
      {
        id: 'dsa-d23-q2',
        question: 'What is the time complexity of `starts_with(prefix)` on a Trie for a prefix of length `L`?',
        options: ['O(N) over all stored words', 'O(L)', 'O(L^2)', 'O(log N)'],
        correctIndex: 1,
        explanation: 'Prefix lookup walks at most `L` edges down from the root regardless of how many words are stored.',
      },
    ],
  },
  {
    id: 'dsa-day-24',
    number: 24,
    title: 'String Permutations & Anagrams',
    stage: 'Phase 4: Hashing & String Algorithms',
    duration: '30 min',
    summary: 'Combine fixed-size sliding windows with character frequency arrays to detect substring permutations in O(n) time.',
    keyPoints: [
      'A permutation of `s1` is a substring of length `len(s1)` with identical character counts',
      'Sliding a `len(s1)` window across `s2` updating character counts in O(1)',
      'Using a 26-element array or Counter comparison',
      'O(n) time and O(1) alphabet space',
    ],
    codeSnippet: {
      label: 'Day 24 · Permutation in String',
      code: `from collections import Counter

def check_inclusion(s1, s2):
    if len(s1) > len(s2):
        return False
    s1_count = Counter(s1)
    win = Counter()
    left = 0
    for right in range(len(s2)):
        win[s2[right]] += 1
        if right - left + 1 > len(s1):
            win[s2[left]] -= 1
            if win[s2[left]] == 0:
                del win[s2[left]]
            left += 1
        if right - left + 1 == len(s1) and win == s1_count:
            return True
    return False`,
    },
    practice: {
      title: 'Permutation in String',
      prompt: 'Given two strings `s1` and `s2`, return `True` (`true`) if `s2` contains any permutation of `s1`.',
      example: 'check_inclusion("ab", "eidbaooo") -> True',
      fn: { py: 'check_inclusion', js: 'checkInclusion' },
      starter: {
        py: 'def check_inclusion(s1, s2):\n    # sliding window frequency match\n    pass\n',
        js: 'function checkInclusion(s1, s2) {\n  // sliding window frequency match\n}\n',
      },
      solution: {
        py: 'def check_inclusion(s1, s2):\n    if len(s1) > len(s2):\n        return False\n    c1 = [0] * 26\n    c2 = [0] * 26\n    for i in range(len(s1)):\n        c1[ord(s1[i]) - 97] += 1\n        c2[ord(s2[i]) - 97] += 1\n    if c1 == c2:\n        return True\n    for i in range(len(s1), len(s2)):\n        c2[ord(s2[i]) - 97] += 1\n        c2[ord(s2[i - len(s1)]) - 97] -= 1\n        if c1 == c2:\n            return True\n    return False\n',
        js: 'function checkInclusion(s1, s2) {\n  if (s1.length > s2.length) return false;\n  const c1 = new Array(26).fill(0), c2 = new Array(26).fill(0);\n  for (let i = 0; i < s1.length; i++) {\n    c1[s1.charCodeAt(i) - 97]++;\n    c2[s2.charCodeAt(i) - 97]++;\n  }\n  const eq = () => c1.every((v, idx) => v === c2[idx]);\n  if (eq()) return true;\n  for (let i = s1.length; i < s2.length; i++) {\n    c2[s2.charCodeAt(i) - 97]++;\n    c2[s2.charCodeAt(i - s1.length) - 97]--;\n    if (eq()) return true;\n  }\n  return false;\n}\n',
      },
      tests: [
        { input: ['ab', 'eidbaooo'], expected: true },
        { input: ['ab', 'eidboaoo'], expected: false },
        { input: ['adc', 'dcda'], expected: true },
      ],
    },
    homework: {
      title: 'Permutation in String',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/permutation-in-string/',
    },
    phaseQuiz: {
      slug: 'dsa-phase-4-6',
      label: 'Phase 4–6 Checkpoint Quiz',
    },
    miniQuiz: [
      {
        id: 'dsa-d24-q1',
        question: 'Why is checking permutations by generating all `len(s1)!` permutations impractical?',
        options: [
          'Factorial growth explodes rapidly (e.g., `20!` > 2.4e18), whereas a frequency window runs in O(n)',
          'Python cannot permute strings',
          'Sliding window requires O(n^3) space',
          'Permutations must be sorted alphabetically',
        ],
        correctIndex: 0,
        explanation: 'Two strings are permutations iff their character frequencies match, turning an exponential problem into O(n).',
      },
      {
        id: 'dsa-d24-q2',
        question: 'In `check_inclusion`, why do we delete keys whose count reaches `0` when using a `Counter`?',
        options: [
          'So `Counter("ab") == Counter({"a": 1, "b": 1, "c": 0})` doesn’t return False due to a zero-count key',
          'Because Counter forbids integer values',
          'To halve the runtime of `ord()`',
          'To keep keys sorted',
        ],
        correctIndex: 0,
        explanation: 'Python `Counter` equality checks stored keys, so zero-count leftover keys must be deleted (or use a fixed 26-int array).',
      },
    ],
  },
];
