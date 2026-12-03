import type { Lesson } from '../../sharedPractices';

export const phase10Lessons: Lesson[] = [
  // ================= PHASE 10: Recursion & Backtracking (Days 63-72) =================
  {
    id: 'dsa-day-63',
    number: 63,
    title: 'Recursion Deep Dive',
    stage: 'Phase 10: Recursion & Backtracking',
    duration: '30 min',
    summary: 'Visualize recursion call trees and prune invalid branches early to generate all well-formed parentheses.',
    keyPoints: [
      'Base case: valid sequence reaches length `2 * n`',
      'Choice 1: add `"("` while `open_count < n`',
      'Choice 2: add `")"` only when `close_count < open_count`',
      'Pruning invalid prefixes keeps search restricted to valid Catalan states',
    ],
    codeSnippet: {
      label: 'Day 63 · Generate Parentheses',
      code: `def generate_parenthesis(n):
    res = []
    def backtrack(cur, open_cnt, close_cnt):
        if len(cur) == 2 * n:
            res.append(cur); return
        if open_cnt < n:
            backtrack(cur + '(', open_cnt + 1, close_cnt)
        if close_cnt < open_cnt:
            backtrack(cur + ')', open_cnt, close_cnt + 1)
    backtrack('', 0, 0)
    return res`,
    },
    practice: {
      title: 'Generate Parentheses',
      prompt: 'Given `n` pairs of parentheses, return a sorted list of all combinations of well-formed parentheses.',
      example: 'generate_parenthesis(3) -> ["((()))", "(()())", "(())()", "()(())", "()()()"]',
      fn: { py: 'generate_parenthesis', js: 'generateParenthesis' },
      starter: {
        py: 'def generate_parenthesis(n):\n    # backtrack with open_cnt and close_cnt\n    pass\n',
        js: 'function generateParenthesis(n) {\n  // backtrack with openCnt and closeCnt\n}\n',
      },
      solution: {
        py: 'def generate_parenthesis(n):\n    res = []\n    def bt(cur, o, c):\n        if len(cur) == 2 * n:\n            res.append(cur); return\n        if o < n: bt(cur + "(", o + 1, c)\n        if c < o: bt(cur + ")", o, c + 1)\n    bt("", 0, 0)\n    return sorted(res)\n',
        js: 'function generateParenthesis(n) {\n  const res = [];\n  function bt(cur, o, c) {\n    if (cur.length === 2 * n) { res.push(cur); return; }\n    if (o < n) bt(cur + "(", o + 1, c);\n    if (c < o) bt(cur + ")", o, c + 1);\n  }\n  bt("", 0, 0);\n  return res.sort();\n}\n',
      },
      tests: [
        { input: [3], expected: ['((()))', '(()())', '(())()', '()(())', '()()()'] },
        { input: [1], expected: ['()'] },
        { input: [2], expected: ['(())', '()()'] },
      ],
    },
    homework: {
      title: 'Generate Parentheses',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/generate-parentheses/',
    },
    miniQuiz: [
      {
        id: 'dsa-d63-q1',
        question: 'Why does `if close_count < open_count:` guarantee every generated string is balanced without running a stack validator at the end?',
        options: [
          'It ensures we never close more brackets than have been opened at any prefix, and total opens equal `n`',
          'Because `(` is alphabetically smaller than `)`',
          'Because `2 * n` is even',
          'It generates strings in reverse',
        ],
        correctIndex: 0,
        explanation: 'Maintaining `0 <= close_count <= open_count <= n` at every step enforces balanced nesting by construction.',
      },
      {
        id: 'dsa-d63-q2',
        question: 'Which famous counting sequence equals the number of valid `n`-pair parenthesis combinations?',
        options: ['Fibonacci numbers', 'Catalan numbers', 'Prime numbers', 'Bell numbers'],
        correctIndex: 1,
        explanation: 'Valid balanced parenthesis strings of `n` pairs are counted by the `n`-th Catalan number `C_n`.',
      },
    ],
  },
  {
    id: 'dsa-day-64',
    number: 64,
    title: 'Backtracking - N-Queens',
    stage: 'Phase 10: Recursion & Backtracking',
    duration: '30 min',
    summary: 'Solve constraint satisfaction problems by placing one queen per row and pruning column and diagonal conflicts.',
    keyPoints: [
      'Choose -> Explore -> Unchoose (undo) backtracking template',
      'Diagonal invariants: `row - col` (main diagonal) and `row + col` (anti-diagonal)',
      'Placing exactly one queen per row eliminates row-conflict checks',
      'O(1) conflict checking using sets for cols, pos_diags, neg_diags',
    ],
    codeSnippet: {
      label: 'Day 64 · N-Queens',
      code: `def solve_n_queens(n):
    cols, pos_d, neg_d = set(), set(), set()
    board = [['.'] * n for _ in range(n)]
    res = []
    def backtrack(r):
        if r == n:
            res.append([''.join(row) for row in board]); return
        for c in range(n):
            if c in cols or (r + c) in pos_d or (r - c) in neg_d:
                continue
            cols.add(c); pos_d.add(r + c); neg_d.add(r - c)
            board[r][c] = 'Q'
            backtrack(r + 1)
            cols.remove(c); pos_d.remove(r + c); neg_d.remove(r - c)
            board[r][c] = '.'
    backtrack(0)
    return res`,
    },
    practice: {
      title: 'N-Queens Solution Count',
      prompt: 'Given integer `n`, return the total number of distinct valid `n`-queens board configurations.',
      example: 'total_n_queens(4) -> 2',
      fn: { py: 'total_n_queens', js: 'totalNQueens' },
      starter: {
        py: 'def total_n_queens(n):\n    # backtrack row by row tracking cols and diagonals\n    pass\n',
        js: 'function totalNQueens(n) {\n  // backtrack row by row tracking cols and diagonals\n}\n',
      },
      solution: {
        py: 'def total_n_queens(n):\n    cols, d1, d2 = set(), set(), set()\n    def bt(r):\n        if r == n: return 1\n        ans = 0\n        for c in range(n):\n            if c in cols or (r - c) in d1 or (r + c) in d2: continue\n            cols.add(c); d1.add(r - c); d2.add(r + c)\n            ans += bt(r + 1)\n            cols.remove(c); d1.remove(r - c); d2.remove(r + c)\n        return ans\n    return bt(0)\n',
        js: 'function totalNQueens(n) {\n  const cols = new Set(), d1 = new Set(), d2 = new Set();\n  function bt(r) {\n    if (r === n) return 1;\n    let ans = 0;\n    for (let c = 0; c < n; c++) {\n      if (cols.has(c) || d1.has(r - c) || d2.has(r + c)) continue;\n      cols.add(c); d1.add(r - c); d2.add(r + c);\n      ans += bt(r + 1);\n      cols.delete(c); d1.delete(r - c); d2.delete(r + c);\n    }\n    return ans;\n  }\n  return bt(0);\n}\n',
      },
      tests: [
        { input: [4], expected: 2 },
        { input: [1], expected: 1 },
        { input: [3], expected: 0 },
      ],
    },
    homework: {
      title: 'N-Queens',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/n-queens/',
    },
    miniQuiz: [
      {
        id: 'dsa-d64-q1',
        question: 'On a chessboard `(r, c)`, which two expressions remain constant along the two diagonals?',
        options: [
          '`r - c` and `r + c`',
          '`r * c` and `r / c`',
          '`r ^ c` and `r & c`',
          '`2*r` and `2*c`',
        ],
        correctIndex: 0,
        explanation: 'Moving down-right increments both `r` and `c` (`r - c` stays constant); moving down-left increments `r` and decrements `c` (`r + c` stays constant).',
      },
      {
        id: 'dsa-d64-q2',
        question: 'Why don’t we need a `rows` conflict set when recursing with `backtrack(row + 1)`?',
        options: [
          'Because we place at most one queen per row by design',
          'Because queens cannot attack horizontally',
          'Because `n` is always 8',
          'Because columns imply rows',
        ],
        correctIndex: 0,
        explanation: 'Advancing `row + 1` after placing a single queen guarantees each row has exactly one queen.',
      },
    ],
  },
  {
    id: 'dsa-day-65',
    number: 65,
    title: 'Backtracking - Sudoku Solver',
    stage: 'Phase 10: Recursion & Backtracking',
    duration: '30 min',
    summary: 'Solve 9x9 Sudoku boards via backtracking with row, column, and 3x3 sub-box constraint checks.',
    keyPoints: [
      '3x3 sub-box origin formula: `3 * (row // 3), 3 * (col // 3)`',
      'Trying digits `"1".."9"` in empty `"."` cells',
      'Returning `True` immediately upon solving vs resetting `"."` on dead ends',
      'Optimization: bitmasks or sets per row/col/box for O(1) validity checks',
    ],
    codeSnippet: {
      label: 'Day 65 · Sudoku Solver',
      code: `box_r, box_c = 3 * (row // 3), 3 * (col // 3)
for i in range(box_r, box_r + 3):
    for j in range(box_c, box_c + 3):
        if board[i][j] == num:
            return False`,
    },
    practice: {
      title: 'Valid Sudoku Checker',
      prompt: 'Given a partially filled 9x9 Sudoku `board` (strings `"1"-"9"` and `"."`), return `True` (`true`) if all currently filled rows, columns, and 3x3 sub-boxes contain no duplicates.',
      example: 'is_valid_sudoku(board) -> True',
      fn: { py: 'is_valid_sudoku', js: 'isValidSudoku' },
      starter: {
        py: 'def is_valid_sudoku(board):\n    # check rows, cols, and 3x3 boxes\n    pass\n',
        js: 'function isValidSudoku(board) {\n  // check rows, cols, and 3x3 boxes\n}\n',
      },
      solution: {
        py: 'def is_valid_sudoku(board):\n    rows = [set() for _ in range(9)]\n    cols = [set() for _ in range(9)]\n    boxes = [set() for _ in range(9)]\n    for r in range(9):\n        for c in range(9):\n            v = board[r][c]\n            if v == ".": continue\n            b = (r // 3) * 3 + (c // 3)\n            if v in rows[r] or v in cols[c] or v in boxes[b]:\n                return False\n            rows[r].add(v); cols[c].add(v); boxes[b].add(v)\n    return True\n',
        js: 'function isValidSudoku(board) {\n  const rows = Array.from({ length: 9 }, () => new Set());\n  const cols = Array.from({ length: 9 }, () => new Set());\n  const boxes = Array.from({ length: 9 }, () => new Set());\n  for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) {\n    const v = board[r][c];\n    if (v === ".") continue;\n    const b = Math.floor(r / 3) * 3 + Math.floor(c / 3);\n    if (rows[r].has(v) || cols[c].has(v) || boxes[b].has(v)) return false;\n    rows[r].add(v); cols[c].add(v); boxes[b].add(v);\n  }\n  return true;\n}\n',
      },
      tests: [
        {
          input: [[
            ['5', '3', '.', '.', '7', '.', '.', '.', '.'],
            ['6', '.', '.', '1', '9', '5', '.', '.', '.'],
            ['.', '9', '8', '.', '.', '.', '.', '6', '.'],
            ['8', '.', '.', '.', '6', '.', '.', '.', '3'],
            ['4', '.', '.', '8', '.', '3', '.', '.', '1'],
            ['7', '.', '.', '.', '2', '.', '.', '.', '6'],
            ['.', '6', '.', '.', '.', '.', '2', '8', '.'],
            ['.', '.', '.', '4', '1', '9', '.', '.', '5'],
            ['.', '.', '.', '.', '8', '.', '.', '7', '9'],
          ]],
          expected: true,
        },
        {
          input: [[
            ['8', '3', '.', '.', '7', '.', '.', '.', '.'],
            ['6', '.', '.', '1', '9', '5', '.', '.', '.'],
            ['.', '9', '8', '.', '.', '.', '.', '6', '.'],
            ['8', '.', '.', '.', '6', '.', '.', '.', '3'],
            ['4', '.', '.', '8', '.', '3', '.', '.', '1'],
            ['7', '.', '.', '.', '2', '.', '.', '.', '6'],
            ['.', '6', '.', '.', '.', '.', '2', '8', '.'],
            ['.', '.', '.', '4', '1', '9', '.', '.', '5'],
            ['.', '.', '.', '.', '8', '.', '.', '7', '9'],
          ]],
          expected: false,
        },
      ],
    },
    homework: {
      title: 'Sudoku Solver',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/sudoku-solver/',
    },
    miniQuiz: [
      {
        id: 'dsa-d65-q1',
        question: 'Which expression maps cell `(r, c)` on a 9x9 Sudoku board to its 3x3 box index `0..8`?',
        options: ['`(r // 3) * 3 + (c // 3)`', '`(r + c) % 9`', '`r * 3 + c`', '`(r % 3) * 3 + (c % 3)`'],
        correctIndex: 0,
        explanation: 'Integer dividing by 3 yields the coarse 3x3 row and column `(0..2, 0..2)`, flattened via `* 3 + col_box`.',
      },
      {
        id: 'dsa-d65-q2',
        question: 'Why must `board[i][j] = "."` execute when none of `"1".."9"` leads to a solution downstream?',
        options: [
          'To undo the tentative placement (backtrack) so earlier cells can try other candidates cleanly',
          'Because `"."` is lexicographically smaller',
          'To clear the entire row',
          'To avoid TypeError',
        ],
        correctIndex: 0,
        explanation: 'Restoring the empty marker ensures failed guesses do not corrupt sibling search branches.',
      },
    ],
  },
  {
    id: 'dsa-day-66',
    number: 66,
    title: 'Backtracking - Subsets',
    stage: 'Phase 10: Recursion & Backtracking',
    duration: '30 min',
    summary: 'Generate the power set of an array (`2^n` subsets) and deduplicate repeated elements cleanly via sorting.',
    keyPoints: [
      'Appending `current[:]` (a shallow copy!) at every recursion entry',
      'Advancing `start` index (`i + 1`) prevents reusing elements or creating order duplicates',
      'Deduplicating Subsets II: sort first, then `if i > start and nums[i] == nums[i - 1]: continue`',
      'O(n * 2^n) time complexity',
    ],
    codeSnippet: {
      label: 'Day 66 · Subsets',
      code: `def subsets(nums):
    result = []
    def backtrack(start, current):
        result.append(current[:])
        for i in range(start, len(nums)):
            current.append(nums[i])
            backtrack(i + 1, current)
            current.pop()
    backtrack(0, [])
    return result`,
    },
    practice: {
      title: 'Subsets',
      prompt: 'Given an integer array `nums` of unique elements, return all `2^n` possible subsets sorted lexicographically.',
      example: 'subsets([1, 2]) -> [[], [1], [1, 2], [2]]',
      fn: { py: 'subsets', js: 'subsets' },
      starter: {
        py: 'def subsets(nums):\n    # generate all subsets sorted\n    pass\n',
        js: 'function subsets(nums) {\n  // generate all subsets\n}\n',
      },
      solution: {
        py: 'def subsets(nums):\n    nums = sorted(nums)\n    res = []\n    def bt(start, cur):\n        res.append(cur[:])\n        for i in range(start, len(nums)):\n            cur.append(nums[i]); bt(i + 1, cur); cur.pop()\n    bt(0, [])\n    return res\n',
        js: 'function subsets(nums) {\n  const a = [...nums].sort((x, y) => x - y), res = [];\n  function bt(start, cur) {\n    res.push([...cur]);\n    for (let i = start; i < a.length; i++) {\n      cur.push(a[i]); bt(i + 1, cur); cur.pop();\n    }\n  }\n  bt(0, []);\n  return res;\n}\n',
      },
      tests: [
        { input: [[1, 2, 3]], expected: [[], [1], [1, 2], [1, 2, 3], [1, 3], [2], [2, 3], [3]] },
        { input: [[0]], expected: [[], [0]] },
        { input: [[]], expected: [[]] },
      ],
    },
    homework: {
      title: 'Subsets',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/subsets/',
    },
    miniQuiz: [
      {
        id: 'dsa-d66-q1',
        question: 'What bug happens if you write `result.append(current)` instead of `result.append(current[:])`?',
        options: [
          'Every element in `result` points to the same mutated `current` list, ending up empty `[[], [], ...]`',
          'Python raises a MemoryError',
          'The subsets become sorted in reverse',
          'Nothing changes',
        ],
        correctIndex: 0,
        explanation: 'Because `current` is mutated in place with `append`/`pop`, you must append a snapshot copy `current[:]`.',
      },
      {
        id: 'dsa-d66-q2',
        question: 'How many total subsets exist for a set of `n` distinct integers?',
        options: ['`n!`', '`2^n`', '`n^2`', '`n * (n + 1) / 2`'],
        correctIndex: 1,
        explanation: 'Each element can either be included or excluded (2 choices independently), giving `2^n` subsets.',
      },
    ],
  },
  {
    id: 'dsa-day-67',
    number: 67,
    title: 'Backtracking - Permutations',
    stage: 'Phase 10: Recursion & Backtracking',
    duration: '30 min',
    summary: 'Generate all `n!` permutations using a `used` boolean array or in-place index swapping.',
    keyPoints: [
      'Permutations care about order (`[1,2]` != `[2,1]`), unlike subsets',
      'Using a `used` boolean array picks unused elements at each slot',
      'Swap-based backtracking swaps `nums[start]` with `nums[i]` and swaps back',
      'O(n * n!) time complexity',
    ],
    codeSnippet: {
      label: 'Day 67 · Permutations',
      code: `def permute(nums):
    res, used = [], [False] * len(nums)
    def backtrack(cur):
        if len(cur) == len(nums):
            res.append(cur[:]); return
        for i in range(len(nums)):
            if not used[i]:
                used[i] = True
                cur.append(nums[i])
                backtrack(cur)
                cur.pop()
                used[i] = False
    backtrack([])
    return res`,
    },
    practice: {
      title: 'Permutations',
      prompt: 'Given an array `nums` of distinct integers, return all possible permutations sorted lexicographically.',
      example: 'permute([1, 2]) -> [[1, 2], [2, 1]]',
      fn: { py: 'permute', js: 'permute' },
      starter: {
        py: 'def permute(nums):\n    # return all n! permutations\n    pass\n',
        js: 'function permute(nums) {\n  // return all n! permutations\n}\n',
      },
      solution: {
        py: 'def permute(nums):\n    nums = sorted(nums)\n    res, used = [], [False] * len(nums)\n    def bt(cur):\n        if len(cur) == len(nums): res.append(cur[:]); return\n        for i in range(len(nums)):\n            if not used[i]:\n                used[i] = True; cur.append(nums[i]); bt(cur); cur.pop(); used[i] = False\n    bt([])\n    return res\n',
        js: 'function permute(nums) {\n  const a = [...nums].sort((x, y) => x - y), res = [], used = new Array(a.length).fill(false);\n  function bt(cur) {\n    if (cur.length === a.length) { res.push([...cur]); return; }\n    for (let i = 0; i < a.length; i++) if (!used[i]) {\n      used[i] = true; cur.push(a[i]); bt(cur); cur.pop(); used[i] = false;\n    }\n  }\n  bt([]);\n  return res;\n}\n',
      },
      tests: [
        { input: [[1, 2, 3]], expected: [[1, 2, 3], [1, 3, 2], [2, 1, 3], [2, 3, 1], [3, 1, 2], [3, 2, 1]] },
        { input: [[0, 1]], expected: [[0, 1], [1, 0]] },
        { input: [[1]], expected: [[1]] },
      ],
    },
    homework: {
      title: 'Permutations',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/permutations/',
    },
    miniQuiz: [
      {
        id: 'dsa-d67-q1',
        question: 'Why does `permute` loop from `0` to `len(nums)` with a `used` array instead of starting at `start` like `subsets`?',
        options: [
          'Permutations allow earlier numbers to appear after later numbers (order matters), whereas subsets ignore order',
          'Because `start` only works on strings',
          'To generate `2^n` outputs',
          'To skip negative integers',
        ],
        correctIndex: 0,
        explanation: 'Every position can choose any not-yet-used number from the full array, not just elements to the right.',
      },
      {
        id: 'dsa-d67-q2',
        question: 'How many permutations exist for 5 distinct numbers?',
        options: ['25', '32', '120', '720'],
        correctIndex: 2,
        explanation: '`5! = 5 * 4 * 3 * 2 * 1 = 120`.',
      },
    ],
  },
  {
    id: 'dsa-day-68',
    number: 68,
    title: 'Backtracking - Combination Sum',
    stage: 'Phase 10: Recursion & Backtracking',
    duration: '30 min',
    summary: 'Find unique combinations summing to `target` with unlimited reuse while pruning sorted candidates early.',
    keyPoints: [
      'Sorting `candidates` enables `if candidates[i] > remaining: break` pruning',
      'Passing `i` (not `i + 1`) allows unlimited reuse of the same candidate',
      'Passing `i` (not `0`) avoids permutation duplicates like `[2,3]` and `[3,2]`',
      'Base case: `remaining == 0`',
    ],
    codeSnippet: {
      label: 'Day 68 · Combination Sum',
      code: `def combination_sum(candidates, target):
    res = []
    candidates.sort()
    def backtrack(start, rem, cur):
        if rem == 0:
            res.append(cur[:]); return
        for i in range(start, len(candidates)):
            if candidates[i] > rem:
                break
            cur.append(candidates[i])
            backtrack(i, rem - candidates[i], cur)
            cur.pop()
    backtrack(0, target, [])
    return res`,
    },
    practice: {
      title: 'Combination Sum',
      prompt: 'Given distinct positive `candidates` and `target`, return all unique combinations of `candidates` that sum to `target` (candidates may be reused any number of times).',
      example: 'combination_sum([2, 3, 6, 7], 7) -> [[2, 2, 3], [7]]',
      fn: { py: 'combination_sum', js: 'combinationSum' },
      starter: {
        py: 'def combination_sum(candidates, target):\n    # sort + backtrack passing index i\n    pass\n',
        js: 'function combinationSum(candidates, target) {\n  // sort + backtrack passing index i\n}\n',
      },
      solution: {
        py: 'def combination_sum(candidates, target):\n    candidates = sorted(candidates)\n    res = []\n    def bt(start, rem, cur):\n        if rem == 0: res.append(cur[:]); return\n        for i in range(start, len(candidates)):\n            if candidates[i] > rem: break\n            cur.append(candidates[i]); bt(i, rem - candidates[i], cur); cur.pop()\n    bt(0, target, [])\n    return res\n',
        js: 'function combinationSum(candidates, target) {\n  const a = [...candidates].sort((x, y) => x - y), res = [];\n  function bt(start, rem, cur) {\n    if (rem === 0) { res.push([...cur]); return; }\n    for (let i = start; i < a.length; i++) {\n      if (a[i] > rem) break;\n      cur.push(a[i]); bt(i, rem - a[i], cur); cur.pop();\n    }\n  }\n  bt(0, target, []);\n  return res;\n}\n',
      },
      tests: [
        { input: [[2, 3, 6, 7], 7], expected: [[2, 2, 3], [7]] },
        { input: [[2, 3, 5], 8], expected: [[2, 2, 2, 2], [2, 3, 3], [3, 5]] },
        { input: [[2], 1], expected: [] },
      ],
    },
    homework: {
      title: 'Combination Sum',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/combination-sum/',
    },
    miniQuiz: [
      {
        id: 'dsa-d68-q1',
        question: 'In `combination_sum`, why do we call `backtrack(i, ...)` instead of `backtrack(0, ...)` or `backtrack(i + 1, ...)`?',
        options: [
          '`i` allows reusing `candidates[i]` while forbidding earlier indices so duplicate permutations like `[3,2]` aren’t generated',
          'Because `i + 1` causes infinite recursion',
          'Because `0` skips the first candidate',
          'To sort the array inside recursion',
        ],
        correctIndex: 0,
        explanation: 'Staying at `i` permits unlimited reuse of the current coin while enforcing non-decreasing index order.',
      },
      {
        id: 'dsa-d68-q2',
        question: 'Why does sorting `candidates` let us `break` (not just `continue`) when `candidates[i] > remaining`?',
        options: [
          'Every subsequent candidate at `j > i` is also `> remaining`, so none can fit',
          'Because negative numbers follow positive ones',
          'Sorting makes `rem` equal to 0',
          'It skips duplicates',
        ],
        correctIndex: 0,
        explanation: 'Sorted ascending order guarantees all remaining elements in the loop are also too large.',
      },
    ],
  },
  {
    id: 'dsa-day-69',
    number: 69,
    title: 'Backtracking - Word Search',
    stage: 'Phase 10: Recursion & Backtracking',
    duration: '30 min',
    summary: 'Search 2D character grids with DFS backtracking and temporary in-place cell masking.',
    keyPoints: [
      'Launching DFS from every cell matching `word[0]`',
      'Bounds, character match, and visited-cell guard at function entry',
      'Temporarily masking `board[r][c] = "#"` and restoring `temp` on backtrack',
      '4-directional exploration with short-circuit `or`',
    ],
    codeSnippet: {
      label: 'Day 69 · Word Search',
      code: `def exist(board, word):
    rows, cols = len(board), len(board[0])
    def dfs(r, c, idx):
        if idx == len(word): return True
        if r < 0 or r >= rows or c < 0 or c >= cols or board[r][c] != word[idx]:
            return False
        tmp, board[r][c] = board[r][c], '#'
        found = (dfs(r+1,c,idx+1) or dfs(r-1,c,idx+1) or
                 dfs(r,c+1,idx+1) or dfs(r,c-1,idx+1))
        board[r][c] = tmp
        return found
    return any(dfs(r, c, 0) for r in range(rows) for c in range(cols))`,
    },
    practice: {
      title: 'Word Search',
      prompt: 'Given an `m x n` grid of characters `board` and a string `word`, return `True` (`true`) if `word` can be traced sequentially through adjacent horizontal/vertical cells without reusing a cell.',
      example: 'exist([["A","B","C","E"],["S","F","C","S"],["A","D","E","E"]], "ABCCED") -> True',
      fn: { py: 'exist', js: 'exist' },
      starter: {
        py: 'def exist(board, word):\n    # grid DFS with in-place cell restore\n    pass\n',
        js: 'function exist(board, word) {\n  // grid DFS with in-place cell restore\n}\n',
      },
      solution: {
        py: 'def exist(board, word):\n    R, C = len(board), len(board[0])\n    g = [row[:] for row in board]\n    def dfs(r, c, i):\n        if i == len(word): return True\n        if r < 0 or r >= R or c < 0 or c >= C or g[r][c] != word[i]: return False\n        tmp, g[r][c] = g[r][c], "#"\n        ok = dfs(r+1,c,i+1) or dfs(r-1,c,i+1) or dfs(r,c+1,i+1) or dfs(r,c-1,i+1)\n        g[r][c] = tmp\n        return ok\n    return any(dfs(r, c, 0) for r in range(R) for c in range(C))\n',
        js: 'function exist(board, word) {\n  const R = board.length, C = board[0].length, g = board.map((r) => [...r]);\n  function dfs(r, c, i) {\n    if (i === word.length) return true;\n    if (r < 0 || r >= R || c < 0 || c >= C || g[r][c] !== word[i]) return false;\n    const tmp = g[r][c]; g[r][c] = "#";\n    const ok = dfs(r+1,c,i+1) || dfs(r-1,c,i+1) || dfs(r,c+1,i+1) || dfs(r,c-1,i+1);\n    g[r][c] = tmp;\n    return ok;\n  }\n  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) if (dfs(r, c, 0)) return true;\n  return false;\n}\n',
      },
      tests: [
        { input: [[['A', 'B', 'C', 'E'], ['S', 'F', 'C', 'S'], ['A', 'D', 'E', 'E']], 'ABCCED'], expected: true },
        { input: [[['A', 'B', 'C', 'E'], ['S', 'F', 'C', 'S'], ['A', 'D', 'E', 'E']], 'SEE'], expected: true },
        { input: [[['A', 'B', 'C', 'E'], ['S', 'F', 'C', 'S'], ['A', 'D', 'E', 'E']], 'ABCB'], expected: false },
      ],
    },
    homework: {
      title: 'Word Search',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/word-search/',
    },
    miniQuiz: [
      {
        id: 'dsa-d69-q1',
        question: 'In `exist`, why MUST `board[r][c] = tmp` restore the original letter on backtrack (unlike `num_islands`, which permanently marks `"0"`)?',
        options: [
          'A failed path through `(r, c)` might still allow a DIFFERENT path starting from another cell or direction to use `(r, c)` later',
          'Because strings are immutable',
          'To count total islands',
          'Because `"#"` breaks Python slicing',
        ],
        correctIndex: 0,
        explanation: 'Word Search explores paths (not static connected components), so failing one sequence must leave cells available for other paths.',
      },
      {
        id: 'dsa-d69-q2',
        question: 'What is the time complexity of Word Search on an `R x C` board for a word of length `L`?',
        options: ['O(R * C)', 'O(R * C * 3^L)', 'O(L log(R * C))', 'O(R + C + L)'],
        correctIndex: 1,
        explanation: 'From each of `R * C` starting cells, DFS branches into at most 3 unvisited neighbors for up to `L` steps.',
      },
    ],
  },
  {
    id: 'dsa-day-70',
    number: 70,
    title: 'Backtracking - Palindrome Partitioning',
    stage: 'Phase 10: Recursion & Backtracking',
    duration: '30 min',
    summary: 'Partition strings into all palindromic decompositions and precompute a 2D palindrome DP table for O(1) substring checks.',
    keyPoints: [
      'Slicing prefixes `s[start:end]` and recursing only when palindromic',
      'Precomputing `dp[i][j]` for O(1) palindrome queries',
      'Base case when `start == len(s)`',
      'Worst-case `O(n * 2^n)` partitions when all characters match (`"aaaa"`)',
    ],
    codeSnippet: {
      label: 'Day 70 · Palindrome Partitioning',
      code: `def partition(s):
    res = []
    def bt(start, cur):
        if start == len(s):
            res.append(cur[:]); return
        for end in range(start + 1, len(s) + 1):
            sub = s[start:end]
            if sub == sub[::-1]:
                cur.append(sub)
                bt(end, cur)
                cur.pop()
    bt(0, [])
    return res`,
    },
    practice: {
      title: 'Palindrome Partitioning',
      prompt: 'Given string `s`, return all possible partitions of `s` such that every substring in the partition is a palindrome.',
      example: 'partition("aab") -> [["a", "a", "b"], ["aa", "b"]]',
      fn: { py: 'partition', js: 'partition' },
      starter: {
        py: 'def partition(s):\n    # backtrack over palindromic prefixes\n    pass\n',
        js: 'function partition(s) {\n  // backtrack over palindromic prefixes\n}\n',
      },
      solution: {
        py: 'def partition(s):\n    res = []\n    def bt(st, cur):\n        if st == len(s): res.append(cur[:]); return\n        for en in range(st + 1, len(s) + 1):\n            sub = s[st:en]\n            if sub == sub[::-1]:\n                cur.append(sub); bt(en, cur); cur.pop()\n    bt(0, [])\n    return res\n',
        js: 'function partition(s) {\n  const res = [];\n  const isPal = (l, r) => { while (l < r) if (s[l++] !== s[r--]) return false; return true; };\n  function bt(st, cur) {\n    if (st === s.length) { res.push([...cur]); return; }\n    for (let en = st; en < s.length; en++) {\n      if (isPal(st, en)) { cur.push(s.slice(st, en + 1)); bt(en + 1, cur); cur.pop(); }\n    }\n  }\n  bt(0, []);\n  return res;\n}\n',
      },
      tests: [
        { input: ['aab'], expected: [['a', 'a', 'b'], ['aa', 'b']] },
        { input: ['a'], expected: [['a']] },
        { input: ['aba'], expected: [['a', 'b', 'a'], ['aba']] },
      ],
    },
    homework: {
      title: 'Palindrome Partitioning',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/palindrome-partitioning/',
    },
    miniQuiz: [
      {
        id: 'dsa-d70-q1',
        question: 'For a string of length `n` where all characters are identical (e.g., `"aaaa"`), how many palindrome partitions exist?',
        options: ['`n`', '`2^(n-1)`', '`n^2`', '`n!`'],
        correctIndex: 1,
        explanation: 'Every substring is a palindrome, so any of the `n - 1` cut boundaries can independently be cut or left uncut (`2^(n-1)`).',
      },
      {
        id: 'dsa-d70-q2',
        question: 'How does precomputing a 2D `dp[i][j]` boolean table speed up Palindrome Partitioning?',
        options: [
          'It turns each `s[start:end]` palindrome check from O(n) slicing into an O(1) lookup',
          'It eliminates backtracking altogether',
          'It reduces output size',
          'It sorts substrings alphabetically',
        ],
        correctIndex: 0,
        explanation: 'Checking `dp[start][end]` takes O(1) instead of scanning or slicing `s[start:end+1]` every time.',
      },
    ],
  },
  {
    id: 'dsa-day-71',
    number: 71,
    title: 'Backtracking - Rat in a Maze',
    stage: 'Phase 10: Recursion & Backtracking',
    duration: '30 min',
    summary: 'Enumerate all valid paths from `(0, 0)` to `(n-1, n-1)` in a binary maze in lexicographical direction order (`D, L, R, U`).',
    keyPoints: [
      'Sorting direction tuples `D, L, R, U` yields paths in lexicographical order automatically',
      'Checking `maze[0][0] == 1` before starting',
      'Marking visited cells `0` on entry and restoring `1` on backtrack',
      'Recording path characters via mutable list + `"".join(move)`',
    ],
    codeSnippet: {
      label: 'Day 71 · Rat in a Maze',
      code: `directions = [('D', 1, 0), ('L', 0, -1), ('R', 0, 1), ('U', -1, 0)]

def solve(r, c, move):
    if r == n - 1 and c == n - 1:
        result.append(''.join(move)); return
    maze[r][c] = 0
    for d, dr, dc in directions:
        nr, nc = r + dr, c + dc
        if 0 <= nr < n and 0 <= nc < n and maze[nr][nc] == 1:
            move.append(d); solve(nr, nc, move); move.pop()
    maze[r][c] = 1`,
    },
    practice: {
      title: 'Rat in a Maze Paths',
      prompt: 'Given an `n x n` binary grid `maze` (`1`=open, `0`=blocked), return a sorted list of all path strings (`D`, `L`, `R`, `U`) from `(0, 0)` to `(n-1, n-1)` without revisiting cells.',
      example: 'find_path([[1,0,0,0],[1,1,0,1],[1,1,0,0],[0,1,1,1]]) -> ["DDRDRR", "DRDDRR"]',
      fn: { py: 'find_path', js: 'findPath' },
      starter: {
        py: 'def find_path(maze):\n    # return sorted list of D/L/R/U path strings\n    pass\n',
        js: 'function findPath(maze) {\n  // return sorted list of D/L/R/U path strings\n}\n',
      },
      solution: {
        py: 'def find_path(maze):\n    n = len(maze)\n    if not n or maze[0][0] == 0 or maze[n-1][n-1] == 0: return []\n    g = [row[:] for row in maze]\n    res = []\n    dirs = [("D", 1, 0), ("L", 0, -1), ("R", 0, 1), ("U", -1, 0)]\n    def dfs(r, c, path):\n        if r == n - 1 and c == n - 1: res.append("".join(path)); return\n        g[r][c] = 0\n        for ch, dr, dc in dirs:\n            nr, nc = r + dr, c + dc\n            if 0 <= nr < n and 0 <= nc < n and g[nr][nc] == 1:\n                path.append(ch); dfs(nr, nc, path); path.pop()\n        g[r][c] = 1\n    dfs(0, 0, [])\n    return sorted(res)\n',
        js: 'function findPath(maze) {\n  const n = maze.length;\n  if (!n || maze[0][0] === 0 || maze[n-1][n-1] === 0) return [];\n  const g = maze.map((r) => [...r]), res = [];\n  const dirs = [["D", 1, 0], ["L", 0, -1], ["R", 0, 1], ["U", -1, 0]];\n  function dfs(r, c, path) {\n    if (r === n - 1 && c === n - 1) { res.push(path.join("")); return; }\n    g[r][c] = 0;\n    for (const [ch, dr, dc] of dirs) {\n      const nr = r + dr, nc = c + dc;\n      if (nr >= 0 && nr < n && nc >= 0 && nc < n && g[nr][nc] === 1) {\n        path.push(ch); dfs(nr, nc, path); path.pop();\n      }\n    }\n    g[r][c] = 1;\n  }\n  dfs(0, 0, []);\n  return res.sort();\n}\n',
      },
      tests: [
        { input: [[[1, 0, 0, 0], [1, 1, 0, 1], [1, 1, 0, 0], [0, 1, 1, 1]]], expected: ['DDRDRR', 'DRDDRR'] },
        { input: [[[1, 0], [1, 0]]], expected: [] },
        { input: [[[1, 1], [1, 1]]], expected: ['DR', 'RD'] },
      ],
    },
    homework: {
      title: 'Rat in a Maze Problem - I',
      platform: 'GeeksforGeeks',
      url: 'https://practice.geeksforgeeks.org/problems/rat-in-a-maze-problem/1',
    },
    miniQuiz: [
      {
        id: 'dsa-d71-q1',
        question: 'Why does iterating directions in the order `D, L, R, U` produce paths in alphabetical order directly?',
        options: [
          'Because `"D" < "L" < "R" < "U"` alphabetically',
          'Because Down always reaches the goal fastest',
          'Because Up is illegal in mazes',
          'Because Python sorts tuples automatically',
        ],
        correctIndex: 0,
        explanation: 'Exploring alphabetical direction choices first naturally outputs lexicographically sorted paths.',
      },
      {
        id: 'dsa-d71-q2',
        question: 'Why should you check `maze[0][0] == 1` before calling `solve(0, 0)`?',
        options: [
          'If the starting cell itself is blocked (`0`), no valid path exists',
          'To skip the destination cell',
          'Because `(0, 0)` is out of bounds',
          'To avoid checking `r == n - 1`',
        ],
        correctIndex: 0,
        explanation: 'A blocked origin immediately guarantees `[]` without starting recursion.',
      },
    ],
  },
  {
    id: 'dsa-day-72',
    number: 72,
    title: 'Backtracking - Advanced Patterns',
    stage: 'Phase 10: Recursion & Backtracking',
    duration: '30 min',
    summary: 'Combine digit-to-letter mappings with backtracking for Letter Combinations of a Phone Number and compare Backtracking vs DP.',
    keyPoints: [
      'Cartesian product backtracking over phone keypad mappings',
      'Handling empty input `""` -> `[]` cleanly',
      'When Backtracking (all solutions) vs DP (count/optimal value) applies',
      'O(4^n * n) worst-case time where digits 7 and 9 have 4 letters',
    ],
    codeSnippet: {
      label: 'Day 72 · Letter Combinations of a Phone Number',
      code: `def letter_combinations(digits):
    if not digits:
        return []
    phone = {'2':'abc','3':'def','4':'ghi','5':'jkl','6':'mno','7':'pqrs','8':'tuv','9':'wxyz'}
    res = []
    def bt(idx, cur):
        if idx == len(digits):
            res.append(''.join(cur)); return
        for ch in phone[digits[idx]]:
            cur.append(ch); bt(idx + 1, cur); cur.pop()
    bt(0, [])
    return res`,
    },
    practice: {
      title: 'Letter Combinations of a Phone Number',
      prompt: 'Given a string `digits` containing digits `2–9`, return all possible letter combinations in alphabetical order.',
      example: 'letter_combinations("23") -> ["ad", "ae", "af", "bd", "be", "bf", "cd", "ce", "cf"]',
      fn: { py: 'letter_combinations', js: 'letterCombinations' },
      starter: {
        py: 'def letter_combinations(digits):\n    # keypad backtracking\n    pass\n',
        js: 'function letterCombinations(digits) {\n  // keypad backtracking\n}\n',
      },
      solution: {
        py: 'def letter_combinations(digits):\n    if not digits: return []\n    ph = {"2":"abc","3":"def","4":"ghi","5":"jkl","6":"mno","7":"pqrs","8":"tuv","9":"wxyz"}\n    res = []\n    def bt(i, cur):\n        if i == len(digits): res.append("".join(cur)); return\n        for ch in ph[digits[i]]:\n            cur.append(ch); bt(i + 1, cur); cur.pop()\n    bt(0, [])\n    return res\n',
        js: 'function letterCombinations(digits) {\n  if (!digits) return [];\n  const ph = {2:"abc",3:"def",4:"ghi",5:"jkl",6:"mno",7:"pqrs",8:"tuv",9:"wxyz"}, res = [];\n  function bt(i, cur) {\n    if (i === digits.length) { res.push(cur.join("")); return; }\n    for (const ch of ph[digits[i]]) { cur.push(ch); bt(i + 1, cur); cur.pop(); }\n  }\n  bt(0, []);\n  return res;\n}\n',
      },
      tests: [
        { input: ['23'], expected: ['ad', 'ae', 'af', 'bd', 'be', 'bf', 'cd', 'ce', 'cf'] },
        { input: [''], expected: [] },
        { input: ['2'], expected: ['a', 'b', 'c'] },
      ],
    },
    homework: {
      title: 'Letter Combinations of a Phone Number',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/letter-combinations-of-a-phone-number/',
    },
    phaseQuiz: {
      slug: 'dsa-phase-10-13',
      label: 'Phase 10–13 Checkpoint Quiz',
    },
    miniQuiz: [
      {
        id: 'dsa-d72-q1',
        question: 'When should you switch from Backtracking to Dynamic Programming?',
        options: [
          'When you only need the optimal value or count (not every explicit combination) and subproblems overlap',
          'Whenever the input is a string',
          'Only when `n > 10^9`',
          'Whenever order matters',
        ],
        correctIndex: 0,
        explanation: 'Backtracking enumerates every valid structure, while DP collapses overlapping subproblems when computing counts or min/max values.',
      },
      {
        id: 'dsa-d72-q2',
        question: 'What is the maximum number of combinations for a 4-digit string of digits `2-9`?',
        options: ['`3^4 = 81`', '`4^4 = 256`', '`4! = 24`', '`9^4 = 6561`'],
        correctIndex: 1,
        explanation: 'Digits `7` and `9` map to 4 letters each, giving `4^4 = 256` combinations (e.g., `"7979"`).',
      },
    ],
  },
];
