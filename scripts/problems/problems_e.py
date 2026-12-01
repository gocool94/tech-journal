"""Recursion & Backtracking (20) + Dynamic Programming (25)."""

REC = 'Recursion & Backtracking'
DP = 'Dynamic Programming'


def P(id, title, diff, cat, topic, desc, fn, params, sol, tests):
    return {'id': id, 'title': title, 'difficulty': diff, 'category': cat, 'topic': topic,
            'description': desc, 'fn': fn, 'params': params, 'solution': sol, 'tests': tests}


PROBLEMS = [
    # ------------------------------------------------------------------ RECURSION: Easy
    P('rec-factorial', 'Recursive Factorial', 'Easy', REC, 'Basic recursion',
      'Given an integer `n` with `0 <= n <= 15`, return `n!` (the product of all integers from 1 to `n`; `0! = 1`) as an integer. Solve it recursively.',
      'factorial', ['n'],
      'def factorial(n):\n    if n <= 1:\n        return 1\n    return n * factorial(n - 1)\n',
      [[0], [1], [2], [5], [10], [15]]),

    P('rec-fibonacci', 'Nth Fibonacci Number', 'Easy', REC, 'Basic recursion',
      'The Fibonacci sequence is defined by `fib(0) = 0`, `fib(1) = 1` and `fib(n) = fib(n-1) + fib(n-2)`. Given an integer `n` with `0 <= n <= 20`, return `fib(n)` as an integer.',
      'fib', ['n'],
      'def fib(n):\n    if n < 2:\n        return n\n    return fib(n - 1) + fib(n - 2)\n',
      [[0], [1], [2], [7], [15], [20]]),

    P('rec-sum-nested-list', 'Sum of a Nested List', 'Easy', REC, 'Nested structures',
      'Given a list `data` whose elements are either integers or (arbitrarily deeply) nested lists of the same form, return the sum of every integer it contains. An empty list (at any level) contributes `0`.',
      'sum_nested', ['data'],
      'def sum_nested(data):\n    total = 0\n    for x in data:\n        if isinstance(x, list):\n            total += sum_nested(x)\n        else:\n            total += x\n    return total\n',
      [[[]], [[1, 2, 3]], [[1, [2, [3, [4]]]]], [[[[]], 5]], [[-1, [1], [[-2], 2]]], [[10, [20, 30], [[40]]]]]),

    P('rec-hanoi-moves', 'Tower of Hanoi Moves', 'Easy', REC, 'Divide and conquer',
      'There are three pegs named `"A"`, `"B"` and `"C"`. `n` disks start stacked on peg `"A"` and must all be moved to peg `"C"` following the usual rules (move one disk at a time, never place a larger disk on a smaller one). Given `0 <= n <= 6`, return the unique shortest sequence of moves as a list of strings such as `"A->C"` (source peg, `->`, destination peg). For `n = 0` return an empty list.',
      'hanoi_moves', ['n'],
      'def hanoi_moves(n):\n    moves = []\n    def go(k, src, dst, spare):\n        if k == 0:\n            return\n        go(k - 1, src, spare, dst)\n        moves.append(src + "->" + dst)\n        go(k - 1, spare, dst, src)\n    go(n, "A", "C", "B")\n    return moves\n',
      [[1], [2], [3], [0], [4], [5]]),

    P('rec-binary-strings', 'All Binary Strings', 'Easy', REC, 'Generating sequences',
      'Given an integer `n` with `0 <= n <= 10`, return a list of every binary string of length `n` (made of the characters `"0"` and `"1"`), sorted in ascending lexicographic order. For `n = 0` the result is `[""]`.',
      'binary_strings', ['n'],
      'def binary_strings(n):\n    if n == 0:\n        return [""]\n    rest = binary_strings(n - 1)\n    return sorted(["0" + r for r in rest] + ["1" + r for r in rest])\n',
      [[0], [1], [2], [3], [4], [5]]),

    P('rec-nesting-depth', 'Nesting Depth', 'Easy', REC, 'Nested structures',
      'Given a list `data` whose elements are integers or nested lists, return its maximum nesting depth as an integer. A list with no nested list inside it (including the empty list `[]`) has depth `1`; a list containing a list of depth `d` has depth `d + 1` (or more if another element is deeper).',
      'nesting_depth', ['data'],
      'def nesting_depth(data):\n    best = 1\n    for x in data:\n        if isinstance(x, list):\n            best = max(best, 1 + nesting_depth(x))\n    return best\n',
      [[[]], [[1, 2, 3]], [[1, [2]]], [[[[]]]], [[1, [2, [3, [4, [5]]]], [6]]], [[[1], [2], [3]]]]),

    P('rec-power-mod', 'Fast Modular Power', 'Easy', REC, 'Divide and conquer',
      'Given integers `base`, `exp` and `mod` with `0 <= base <= 10**6`, `0 <= exp <= 10**9` and `1 <= mod <= 10**6`, return `(base ** exp) % mod`. Use recursion that halves `exp` at each step (fast exponentiation) so that large exponents are handled quickly. Note that `x ** 0` is `1` (and `1 % 1` is `0`).',
      'power_mod', ['base', 'exp', 'mod'],
      'def power_mod(base, exp, mod):\n    if exp == 0:\n        return 1 % mod\n    half = power_mod(base, exp // 2, mod)\n    result = (half * half) % mod\n    if exp % 2 == 1:\n        result = (result * base) % mod\n    return result\n',
      [[2, 10, 1000], [3, 0, 7], [5, 1, 3], [7, 1000000000, 13], [10, 18, 1], [123456, 987654321, 1000000], [0, 5, 9]]),

    # ------------------------------------------------------------------ RECURSION: Medium
    P('rec-subsets', 'All Subsets', 'Medium', REC, 'Backtracking',
      'Given a list `nums` of distinct integers (length at most 8), return all possible subsets (the power set). Inside each subset the numbers must be in ascending order, and the list of subsets must be sorted in ascending lexicographic order (compare subsets element by element; a shorter subset that is a prefix of a longer one comes first). The empty subset `[]` is always included, so `[]` as input gives `[[]]`.',
      'subsets', ['nums'],
      'def subsets(nums):\n    nums = sorted(nums)\n    out = []\n    def go(i, cur):\n        if i == len(nums):\n            out.append(list(cur))\n            return\n        go(i + 1, cur)\n        cur.append(nums[i])\n        go(i + 1, cur)\n        cur.pop()\n    go(0, [])\n    return sorted(out)\n',
      [[[]], [[1]], [[1, 2, 3]], [[3, 1, 2]], [[-1, 0, 2]], [[5, 4, 3, 2]]]),

    P('rec-permutations', 'All Permutations', 'Medium', REC, 'Backtracking',
      'Given a list `nums` of distinct integers (length at most 7), return every permutation of the list as a list of lists, sorted in ascending lexicographic order (compare permutations element by element). The empty input has exactly one permutation, `[]`, so the answer is `[[]]`.',
      'permutations', ['nums'],
      'def permutations(nums):\n    out = []\n    used = [False] * len(nums)\n    def go(cur):\n        if len(cur) == len(nums):\n            out.append(list(cur))\n            return\n        for i in range(len(nums)):\n            if not used[i]:\n                used[i] = True\n                cur.append(nums[i])\n                go(cur)\n                cur.pop()\n                used[i] = False\n    go([])\n    return sorted(out)\n',
      [[[]], [[1]], [[1, 2, 3]], [[3, 2, 1]], [[0, -1]], [[4, 1, 3, 2]]]),

    P('rec-combinations', 'Combinations of 1..n', 'Medium', REC, 'Backtracking',
      'Given integers `n` and `k` with `1 <= n <= 8` and `0 <= k <= n`, return all combinations of `k` distinct numbers chosen from `1..n`. Each combination is a list in ascending order, and the list of combinations is sorted in ascending lexicographic order. For `k = 0` the answer is `[[]]`.',
      'combinations', ['n', 'k'],
      'def combinations(n, k):\n    out = []\n    def go(start, cur):\n        if len(cur) == k:\n            out.append(list(cur))\n            return\n        for v in range(start, n + 1):\n            cur.append(v)\n            go(v + 1, cur)\n            cur.pop()\n    go(1, [])\n    return out\n',
      [[4, 2], [1, 1], [5, 3], [3, 0], [5, 5], [6, 4]]),

    P('rec-combination-sum', 'Combination Sum', 'Medium', REC, 'Backtracking',
      'Given a list `candidates` of distinct positive integers and a positive integer `target`, return every distinct combination of candidates that adds up to `target`. Each candidate may be used any number of times. Inside a combination the numbers are in non-decreasing order; the list of combinations is sorted in ascending lexicographic order. If no combination exists return `[]`. Keep `target <= 20`.',
      'combination_sum', ['candidates', 'target'],
      'def combination_sum(candidates, target):\n    cands = sorted(candidates)\n    out = []\n    def go(i, remaining, cur):\n        if remaining == 0:\n            out.append(list(cur))\n            return\n        for j in range(i, len(cands)):\n            if cands[j] > remaining:\n                break\n            cur.append(cands[j])\n            go(j, remaining - cands[j], cur)\n            cur.pop()\n    go(0, target, [])\n    return sorted(out)\n',
      [[[2, 3, 6, 7], 7], [[2, 3, 5], 8], [[2], 1], [[1], 3], [[7, 3, 2], 18], [[5, 10], 3]]),

    P('rec-generate-parentheses', 'Generate Parentheses', 'Medium', REC, 'Backtracking',
      'Given an integer `n` with `0 <= n <= 7`, return all strings of `n` pairs of correctly matched parentheses (made of `"("` and `")"`), sorted in ascending lexicographic (ASCII) order. For `n = 0` the answer is `[""]`.',
      'generate_parentheses', ['n'],
      'def generate_parentheses(n):\n    out = []\n    def go(cur, opened, closed):\n        if len(cur) == 2 * n:\n            out.append(cur)\n            return\n        if opened < n:\n            go(cur + "(", opened + 1, closed)\n        if closed < opened:\n            go(cur + ")", opened, closed + 1)\n    go("", 0, 0)\n    return sorted(out)\n',
      [[0], [1], [2], [3], [4], [5]]),

    P('rec-letter-case-permutations', 'Letter Case Permutations', 'Medium', REC, 'Backtracking',
      'Given a string `s` of ASCII letters and digits (length at most 10), return every string that can be formed by changing each letter to lowercase or uppercase independently (digits stay as they are). Return the list sorted in ascending ASCII order (so uppercase letters sort before lowercase ones). The empty string gives `[""]`.',
      'letter_case_permutations', ['s'],
      'def letter_case_permutations(s):\n    out = []\n    def go(i, cur):\n        if i == len(s):\n            out.append("".join(cur))\n            return\n        ch = s[i]\n        if ch.isalpha():\n            for c in (ch.lower(), ch.upper()):\n                cur.append(c)\n                go(i + 1, cur)\n                cur.pop()\n        else:\n            cur.append(ch)\n            go(i + 1, cur)\n            cur.pop()\n    go(0, [])\n    return sorted(out)\n',
      [['a1b2'], ['3z4'], ['12345'], [''], ['ab'], ['aB1'], ['Q']]),

    P('rec-subsets-with-dup', 'Unique Subsets (with Duplicates)', 'Medium', REC, 'Backtracking',
      'Given a list `nums` of integers that may contain duplicates (length at most 8), return all distinct subsets, where two subsets are the same if they contain the same values with the same multiplicities. Each subset is in ascending order and the list of subsets is sorted in ascending lexicographic order (a shorter subset that is a prefix of a longer one comes first). The empty subset is always included.',
      'subsets_with_dup', ['nums'],
      'def subsets_with_dup(nums):\n    nums = sorted(nums)\n    out = []\n    def go(start, cur):\n        out.append(list(cur))\n        for i in range(start, len(nums)):\n            if i > start and nums[i] == nums[i - 1]:\n                continue\n            cur.append(nums[i])\n            go(i + 1, cur)\n            cur.pop()\n    go(0, [])\n    return sorted(out)\n',
      [[[1, 2, 2]], [[0]], [[]], [[2, 2, 2]], [[4, 1, 4, 1]], [[3, 1, 2, 1]]]),

    P('rec-phone-letters', 'Phone Keypad Letter Combinations', 'Medium', REC, 'Backtracking',
      'On a phone keypad the digits map to letters: `2`=abc, `3`=def, `4`=ghi, `5`=jkl, `6`=mno, `7`=pqrs, `8`=tuv, `9`=wxyz. Given a string `digits` containing only the characters `2`-`9` (length at most 4), return every letter string the digits could spell, sorted in ascending lexicographic order. If `digits` is empty return `[]`.',
      'phone_letters', ['digits'],
      'def phone_letters(digits):\n    if not digits:\n        return []\n    m = {"2": "abc", "3": "def", "4": "ghi", "5": "jkl", "6": "mno", "7": "pqrs", "8": "tuv", "9": "wxyz"}\n    out = []\n    def go(i, cur):\n        if i == len(digits):\n            out.append(cur)\n            return\n        for c in m[digits[i]]:\n            go(i + 1, cur + c)\n    go(0, "")\n    return sorted(out)\n',
      [['23'], [''], ['7'], ['79'], ['234'], ['2']]),

    P('rec-count-islands', 'Count Islands (Flood Fill)', 'Medium', REC, 'DFS / flood fill',
      'Given a grid `grid` as a list of equal-length strings made of `"1"` (land) and `"0"` (water), return the number of islands. An island is a maximal group of land cells connected horizontally or vertically (not diagonally). An empty grid gives `0`.',
      'count_islands', ['grid'],
      'def count_islands(grid):\n    if not grid:\n        return 0\n    rows, cols = len(grid), len(grid[0])\n    seen = set()\n    def fill(r, c):\n        if r < 0 or c < 0 or r >= rows or c >= cols:\n            return\n        if grid[r][c] != "1" or (r, c) in seen:\n            return\n        seen.add((r, c))\n        fill(r + 1, c)\n        fill(r - 1, c)\n        fill(r, c + 1)\n        fill(r, c - 1)\n    count = 0\n    for r in range(rows):\n        for c in range(cols):\n            if grid[r][c] == "1" and (r, c) not in seen:\n                count += 1\n                fill(r, c)\n    return count\n',
      [[['11110', '11010', '11000', '00000']], [['11000', '11000', '00100', '00011']], [[]], [['0']], [['1']], [['101', '010', '101']], [['111', '111']]]),

    # ------------------------------------------------------------------ RECURSION: Hard
    P('rec-n-queens-count', 'N-Queens Count', 'Hard', REC, 'Backtracking',
      'Given an integer `n` with `1 <= n <= 8`, return the number of distinct ways to place `n` queens on an `n x n` chessboard so that no two queens attack each other (no two share a row, a column or a diagonal).',
      'n_queens_count', ['n'],
      'def n_queens_count(n):\n    cols, d1, d2 = set(), set(), set()\n    def go(r):\n        if r == n:\n            return 1\n        total = 0\n        for c in range(n):\n            if c in cols or (r - c) in d1 or (r + c) in d2:\n                continue\n            cols.add(c); d1.add(r - c); d2.add(r + c)\n            total += go(r + 1)\n            cols.remove(c); d1.remove(r - c); d2.remove(r + c)\n        return total\n    return go(0)\n',
      [[1], [2], [3], [4], [5], [6], [8]]),

    P('rec-palindrome-partitioning', 'Palindrome Partitioning', 'Hard', REC, 'Backtracking',
      'Given a string `s` of lowercase letters (length 1 to 8), return every way to split `s` into consecutive pieces so that each piece is a palindrome. Each partition is a list of strings (in the order they appear in `s`). Return the list of partitions sorted in ascending lexicographic order, comparing partitions piece by piece as strings.',
      'palindrome_partitions', ['s'],
      'def palindrome_partitions(s):\n    out = []\n    def go(i, cur):\n        if i == len(s):\n            out.append(list(cur))\n            return\n        for j in range(i + 1, len(s) + 1):\n            piece = s[i:j]\n            if piece == piece[::-1]:\n                cur.append(piece)\n                go(j, cur)\n                cur.pop()\n    go(0, [])\n    return sorted(out)\n',
      [['aab'], ['a'], ['aaa'], ['abc'], ['abba'], ['racecar'], ['aabb']]),

    P('rec-word-search', 'Word Search in a Grid', 'Hard', REC, 'Backtracking on grids',
      'Given a grid `board` (a list of equal-length strings of letters) and a non-empty string `word`, return `True` if `word` can be traced in the grid by moving between horizontally or vertically adjacent cells, never using the same cell twice in one path; otherwise return `False`.',
      'word_search', ['board', 'word'],
      'def word_search(board, word):\n    rows, cols = len(board), len(board[0])\n    used = [[False] * cols for _ in range(rows)]\n    def go(r, c, i):\n        if i == len(word):\n            return True\n        if r < 0 or c < 0 or r >= rows or c >= cols:\n            return False\n        if used[r][c] or board[r][c] != word[i]:\n            return False\n        used[r][c] = True\n        ok = go(r + 1, c, i + 1) or go(r - 1, c, i + 1) or go(r, c + 1, i + 1) or go(r, c - 1, i + 1)\n        used[r][c] = False\n        return ok\n    for r in range(rows):\n        for c in range(cols):\n            if go(r, c, 0):\n                return True\n    return False\n',
      [[['ABCE', 'SFCS', 'ADEE'], 'ABCCED'], [['ABCE', 'SFCS', 'ADEE'], 'SEE'], [['ABCE', 'SFCS', 'ADEE'], 'ABCB'], [['A'], 'A'], [['A'], 'AA'], [['AB', 'CD'], 'ACDB'], [['AAAA', 'AAAA'], 'AAAAAAAAA']]),

    P('rec-expression-operators', 'Expression Add Operators', 'Hard', REC, 'Backtracking',
      'Given a string `num` of digits (length 1 to 7) and an integer `target`, insert the binary operators `+`, `-` or `*` between digits (or insert nothing, to join digits into a longer number) so that the resulting expression evaluates to `target` using normal operator precedence (`*` before `+`/`-`). Operands must not have leading zeros (`"05"` is invalid, but `"0"` is fine). Return all valid expressions as strings with no spaces, sorted in ascending ASCII order. Return `[]` if none exist.',
      'add_operators', ['num', 'target'],
      'def add_operators(num, target):\n    out = []\n    def go(i, expr, value, last):\n        if i == len(num):\n            if value == target:\n                out.append(expr)\n            return\n        for j in range(i + 1, len(num) + 1):\n            tok = num[i:j]\n            if len(tok) > 1 and tok[0] == "0":\n                break\n            n = int(tok)\n            if i == 0:\n                go(j, tok, n, n)\n            else:\n                go(j, expr + "+" + tok, value + n, n)\n                go(j, expr + "-" + tok, value - n, -n)\n                go(j, expr + "*" + tok, value - last + last * n, last * n)\n    go(0, "", 0, 0)\n    return sorted(out)\n',
      [['123', 6], ['232', 8], ['105', 5], ['00', 0], ['999', 82], ['1234', 10], ['3', 3]]),

    # ------------------------------------------------------------------ DP: Easy
    P('dp-climbing-stairs', 'Climbing Stairs', 'Easy', DP, '1D DP',
      'You climb a staircase of `n` steps (`1 <= n <= 40`), taking either 1 or 2 steps at a time. Return the number of distinct sequences of steps that reach exactly the top.',
      'climb_stairs', ['n'],
      'def climb_stairs(n):\n    a, b = 1, 1\n    for _ in range(n - 1):\n        a, b = b, a + b\n    return b\n',
      [[1], [2], [3], [5], [10], [40]]),

    P('dp-house-robber', 'House Robber', 'Easy', DP, '1D DP',
      'Given a list `nums` of non-negative integers, where `nums[i]` is the money in house `i` on a street, return the maximum total you can steal without robbing two adjacent houses. An empty list gives `0`.',
      'rob', ['nums'],
      'def rob(nums):\n    take, skip = 0, 0\n    for x in nums:\n        take, skip = skip + x, max(take, skip)\n    return max(take, skip)\n',
      [[[]], [[5]], [[1, 2, 3, 1]], [[2, 7, 9, 3, 1]], [[2, 1, 1, 2]], [[0, 0, 0]], [[10, 1, 1, 10, 1, 10]]]),

    P('dp-min-cost-climbing', 'Min Cost Climbing Stairs', 'Easy', DP, '1D DP',
      'Given a list `cost` (length at least 2) of non-negative integers, where `cost[i]` is the price of stepping on stair `i`. You may start on stair `0` or stair `1`, and after paying the price of a stair you can climb 1 or 2 stairs. The top is the position just past the last stair. Return the minimum total cost to reach the top.',
      'min_cost_climbing', ['cost'],
      'def min_cost_climbing(cost):\n    a, b = cost[0], cost[1]\n    for i in range(2, len(cost)):\n        a, b = b, cost[i] + min(a, b)\n    return min(a, b)\n',
      [[[10, 15, 20]], [[1, 100, 1, 1, 1, 100, 1, 1, 100, 1]], [[0, 0]], [[5, 1]], [[3, 3, 3, 3]], [[1, 2, 3, 4, 5, 6]]]),

    P('dp-tribonacci', 'Tribonacci Number', 'Easy', DP, '1D DP',
      'The Tribonacci sequence is `T(0) = 0`, `T(1) = 1`, `T(2) = 1` and `T(n) = T(n-1) + T(n-2) + T(n-3)` for `n >= 3`. Given `0 <= n <= 37`, return `T(n)`.',
      'tribonacci', ['n'],
      'def tribonacci(n):\n    t = [0, 1, 1]\n    for i in range(3, n + 1):\n        t.append(t[-1] + t[-2] + t[-3])\n    return t[n]\n',
      [[0], [1], [2], [3], [4], [25], [37]]),

    P('dp-unique-paths', 'Unique Grid Paths', 'Easy', DP, '2D DP',
      'A robot starts at the top-left corner of an `m x n` grid (`1 <= m, n <= 18`) and can only move right or down. Return the number of distinct paths to the bottom-right corner.',
      'unique_paths', ['m', 'n'],
      'def unique_paths(m, n):\n    row = [1] * n\n    for _ in range(m - 1):\n        for j in range(1, n):\n            row[j] += row[j - 1]\n    return row[-1]\n',
      [[1, 1], [3, 2], [3, 7], [1, 5], [7, 3], [10, 10], [18, 18]]),

    P('dp-pascal-row', "Pascal's Triangle Row", 'Easy', DP, '1D DP',
      "Given an integer `k` with `0 <= k <= 30`, return row `k` (0-indexed) of Pascal's triangle as a list of integers. Row `0` is `[1]`, and every other entry is the sum of the two entries above it.",
      'pascal_row', ['k'],
      'def pascal_row(k):\n    row = [1]\n    for _ in range(k):\n        row = [1] + [row[i] + row[i + 1] for i in range(len(row) - 1)] + [1]\n    return row\n',
      [[0], [1], [2], [4], [10], [20]]),

    P('dp-best-time-stock', 'Best Time to Buy and Sell Stock', 'Easy', DP, 'Running minimum',
      'Given a list `prices` of non-negative integers where `prices[i]` is a stock price on day `i`, return the maximum profit from buying on one day and selling on a later day. If no profit is possible (or fewer than two days exist) return `0`.',
      'max_profit', ['prices'],
      'def max_profit(prices):\n    best, low = 0, None\n    for p in prices:\n        if low is None or p < low:\n            low = p\n        best = max(best, p - low)\n    return best\n',
      [[[7, 1, 5, 3, 6, 4]], [[7, 6, 4, 3, 1]], [[]], [[5]], [[2, 4, 1]], [[3, 3, 3]], [[1, 2, 3, 4, 5]]]),

    P('dp-no-adjacent-ones', 'Binary Strings Without Adjacent Ones', 'Easy', DP, '1D DP',
      'Given `0 <= n <= 40`, return the number of binary strings of length `n` that do not contain two consecutive `"1"` characters. For `n = 0` the only string is the empty string, so the answer is `1`.',
      'count_no_adjacent_ones', ['n'],
      'def count_no_adjacent_ones(n):\n    end0, end1 = 1, 0\n    for _ in range(n):\n        end0, end1 = end0 + end1, end0\n    return end0 + end1\n',
      [[0], [1], [2], [3], [5], [10], [40]]),

    P('dp-paint-fence', 'Paint Fence', 'Easy', DP, '1D DP',
      'A fence has `n` posts (`1 <= n <= 20`) and you have `k` colors (`1 <= k <= 5`). Each post gets one color, and no more than two adjacent posts may share the same color. Return the number of valid ways to paint the fence (which can be `0`).',
      'paint_fence', ['n', 'k'],
      'def paint_fence(n, k):\n    if n == 1:\n        return k\n    same, diff = k, k * (k - 1)\n    for _ in range(n - 2):\n        same, diff = diff, (same + diff) * (k - 1)\n    return same + diff\n',
      [[1, 5], [2, 1], [3, 1], [3, 2], [4, 3], [7, 2], [10, 3]]),

    # ------------------------------------------------------------------ DP: Medium
    P('dp-coin-change-min', 'Coin Change (Fewest Coins)', 'Medium', DP, 'Unbounded knapsack',
      'Given a list `coins` of distinct positive integers and a non-negative integer `amount`, return the fewest coins needed to make exactly `amount` (each coin value can be used any number of times). Return `-1` if it is impossible. For `amount = 0` the answer is `0`.',
      'coin_change_min', ['coins', 'amount'],
      'def coin_change_min(coins, amount):\n    INF = float("inf")\n    dp = [0] + [INF] * amount\n    for a in range(1, amount + 1):\n        for c in coins:\n            if c <= a and dp[a - c] + 1 < dp[a]:\n                dp[a] = dp[a - c] + 1\n    return -1 if dp[amount] == INF else dp[amount]\n',
      [[[1, 2, 5], 11], [[2], 3], [[1], 0], [[186, 419, 83, 408], 6249], [[5, 10], 7], [[1, 3, 4], 6], [[], 0]]),

    P('dp-coin-change-ways', 'Coin Change (Number of Ways)', 'Medium', DP, 'Unbounded knapsack',
      'Given a list `coins` of distinct positive integers (possibly empty) and a non-negative integer `amount`, return the number of different combinations of coins that sum to exactly `amount`. Order does not matter (`1+2` and `2+1` are the same combination), and each coin value may be used any number of times. For `amount = 0` the answer is `1`.',
      'coin_change_ways', ['coins', 'amount'],
      'def coin_change_ways(coins, amount):\n    dp = [1] + [0] * amount\n    for c in coins:\n        for a in range(c, amount + 1):\n            dp[a] += dp[a - c]\n    return dp[amount]\n',
      [[[1, 2, 5], 5], [[2], 3], [[10], 10], [[1, 2, 3], 4], [[], 0], [[1, 5, 10, 25], 100], [[], 3]]),

    P('dp-lis-length', 'Longest Increasing Subsequence', 'Medium', DP, 'Subsequence DP',
      'Given a list `nums` of integers, return the length of the longest strictly increasing subsequence (elements need not be contiguous but must keep their original order). An empty list gives `0`.',
      'lis_length', ['nums'],
      'def lis_length(nums):\n    dp = [1] * len(nums)\n    for i in range(len(nums)):\n        for j in range(i):\n            if nums[j] < nums[i]:\n                dp[i] = max(dp[i], dp[j] + 1)\n    return max(dp) if dp else 0\n',
      [[[]], [[10, 9, 2, 5, 3, 7, 101, 18]], [[0, 1, 0, 3, 2, 3]], [[7, 7, 7, 7]], [[5]], [[5, 4, 3, 2, 1]], [[1, 3, 6, 7, 9, 4, 10, 5, 6]]]),

    P('dp-lcs-length', 'Longest Common Subsequence', 'Medium', DP, 'Subsequence DP',
      'Given two strings `a` and `b`, return the length of their longest common subsequence (characters appear in both strings in the same relative order, but need not be contiguous). Either string may be empty.',
      'lcs_length', ['a', 'b'],
      'def lcs_length(a, b):\n    dp = [[0] * (len(b) + 1) for _ in range(len(a) + 1)]\n    for i in range(1, len(a) + 1):\n        for j in range(1, len(b) + 1):\n            if a[i - 1] == b[j - 1]:\n                dp[i][j] = dp[i - 1][j - 1] + 1\n            else:\n                dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])\n    return dp[-1][-1]\n',
      [['abcde', 'ace'], ['abc', 'abc'], ['abc', 'def'], ['', 'abc'], ['AGGTAB', 'GXTXAYB'], ['aaaa', 'aa'], ['', '']]),

    P('dp-knapsack-01', '0/1 Knapsack', 'Medium', DP, 'Knapsack',
      'Given two equal-length lists `weights` and `values` of positive integers (item `i` has weight `weights[i]` and value `values[i]`) and an integer `capacity >= 0`, return the maximum total value of a set of items whose total weight is at most `capacity`. Each item can be used at most once.',
      'knapsack', ['weights', 'values', 'capacity'],
      'def knapsack(weights, values, capacity):\n    dp = [0] * (capacity + 1)\n    for w, v in zip(weights, values):\n        for c in range(capacity, w - 1, -1):\n            dp[c] = max(dp[c], dp[c - w] + v)\n    return dp[capacity]\n',
      [[[1, 3, 4, 5], [1, 4, 5, 7], 7], [[], [], 10], [[5], [10], 4], [[5], [10], 5], [[10, 20, 30], [60, 100, 120], 50], [[2, 2, 3], [3, 3, 5], 4], [[1, 2, 3], [10, 15, 40], 0]]),

    P('dp-partition-equal-subset', 'Partition Equal Subset Sum', 'Medium', DP, 'Subset sum',
      'Given a list `nums` of positive integers, return `True` if it can be split into two subsets (every element goes to exactly one subset) with equal sums, otherwise `False`. An empty list can be split (both subsets empty), so it returns `True`.',
      'can_partition', ['nums'],
      'def can_partition(nums):\n    total = sum(nums)\n    if total % 2:\n        return False\n    half = total // 2\n    reach = [True] + [False] * half\n    for x in nums:\n        for s in range(half, x - 1, -1):\n            if reach[s - x]:\n                reach[s] = True\n    return reach[half]\n',
      [[[1, 5, 11, 5]], [[1, 2, 3, 5]], [[]], [[2]], [[3, 3]], [[1, 1, 1, 1, 1, 1, 6]], [[100, 99, 1, 2]]]),

    P('dp-word-break', 'Word Break', 'Medium', DP, 'String DP',
      'Given a string `s` and a list `words` of non-empty strings, return `True` if `s` can be split into a sequence of one or more words from `words` (words may be reused any number of times), otherwise `False`. The empty string `s` returns `True`.',
      'word_break', ['s', 'words'],
      'def word_break(s, words):\n    ws = set(words)\n    dp = [True] + [False] * len(s)\n    for i in range(1, len(s) + 1):\n        for j in range(i):\n            if dp[j] and s[j:i] in ws:\n                dp[i] = True\n                break\n    return dp[len(s)]\n',
      [['leetcode', ['leet', 'code']], ['applepenapple', ['apple', 'pen']], ['catsandog', ['cats', 'dog', 'sand', 'and', 'cat']], ['', ['a']], ['aaaaaaa', ['aaaa', 'aaa']], ['abc', []], ['cars', ['car', 'ca', 'rs']]]),

    P('dp-decode-ways', 'Decode Ways', 'Medium', DP, 'String DP',
      'A message of letters is encoded by mapping `"A"` to `"1"`, `"B"` to `"2"`, ..., `"Z"` to `"26"`. Given a non-empty string `s` of digits, return the number of ways to decode it (splitting into groups, each of which must be a number from `1` to `26` without a leading zero). Return `0` if it cannot be decoded.',
      'num_decodings', ['s'],
      'def num_decodings(s):\n    n = len(s)\n    dp = [0] * (n + 1)\n    dp[0] = 1\n    for i in range(1, n + 1):\n        if s[i - 1] != "0":\n            dp[i] += dp[i - 1]\n        if i >= 2 and s[i - 2] != "0" and int(s[i - 2:i]) <= 26:\n            dp[i] += dp[i - 2]\n    return dp[n]\n',
      [['12'], ['226'], ['06'], ['0'], ['10'], ['2101'], ['11106'], ['1']]),

    P('dp-min-path-sum', 'Minimum Path Sum', 'Medium', DP, '2D DP',
      'Given a non-empty rectangular grid (list of lists) of non-negative integers, return the minimum sum of the numbers along a path from the top-left cell to the bottom-right cell, moving only right or down.',
      'min_path_sum', ['grid'],
      'def min_path_sum(grid):\n    rows, cols = len(grid), len(grid[0])\n    dp = [[0] * cols for _ in range(rows)]\n    for i in range(rows):\n        for j in range(cols):\n            if i == 0 and j == 0:\n                dp[i][j] = grid[0][0]\n            elif i == 0:\n                dp[i][j] = dp[i][j - 1] + grid[i][j]\n            elif j == 0:\n                dp[i][j] = dp[i - 1][j] + grid[i][j]\n            else:\n                dp[i][j] = min(dp[i - 1][j], dp[i][j - 1]) + grid[i][j]\n    return dp[-1][-1]\n',
      [[[[1, 3, 1], [1, 5, 1], [4, 2, 1]]], [[[1, 2, 3], [4, 5, 6]]], [[[7]]], [[[1, 2, 3, 4]]], [[[1], [2], [3]]], [[[0, 0], [0, 0]]]]),

    P('dp-house-robber-circular', 'House Robber II (Circular Street)', 'Medium', DP, '1D DP',
      'Houses are arranged in a circle, so the first and last house are adjacent. Given a list `nums` of non-negative integers (money per house), return the maximum amount you can steal without robbing two adjacent houses. An empty list gives `0`; a single house gives its value.',
      'rob_circular', ['nums'],
      'def rob_circular(nums):\n    if not nums:\n        return 0\n    if len(nums) == 1:\n        return nums[0]\n    def line(a):\n        take, skip = 0, 0\n        for x in a:\n            take, skip = skip + x, max(take, skip)\n        return max(take, skip)\n    return max(line(nums[1:]), line(nums[:-1]))\n',
      [[[]], [[5]], [[2, 3, 2]], [[1, 2, 3, 1]], [[1, 2]], [[200, 3, 140, 20, 10]], [[4, 1, 1, 4]]]),

    P('dp-longest-palindromic-subsequence', 'Longest Palindromic Subsequence', 'Medium', DP, 'Subsequence DP',
      'Given a string `s`, return the length of its longest palindromic subsequence (characters keep their relative order but need not be contiguous). An empty string gives `0`.',
      'longest_palindromic_subsequence', ['s'],
      'def longest_palindromic_subsequence(s):\n    n = len(s)\n    if n == 0:\n        return 0\n    dp = [[0] * n for _ in range(n)]\n    for i in range(n - 1, -1, -1):\n        dp[i][i] = 1\n        for j in range(i + 1, n):\n            if s[i] == s[j]:\n                dp[i][j] = dp[i + 1][j - 1] + 2\n            else:\n                dp[i][j] = max(dp[i + 1][j], dp[i][j - 1])\n    return dp[0][n - 1]\n',
      [['bbbab'], ['cbbd'], [''], ['a'], ['abcde'], ['agbdba'], ['aaaa']]),

    # ------------------------------------------------------------------ DP: Hard
    P('dp-edit-distance', 'Edit Distance', 'Hard', DP, 'String DP',
      'Given two strings `word1` and `word2`, return the minimum number of single-character operations (insert, delete or replace a character) needed to turn `word1` into `word2`. Either string may be empty.',
      'edit_distance', ['word1', 'word2'],
      'def edit_distance(word1, word2):\n    m, n = len(word1), len(word2)\n    dp = [[0] * (n + 1) for _ in range(m + 1)]\n    for i in range(m + 1):\n        dp[i][0] = i\n    for j in range(n + 1):\n        dp[0][j] = j\n    for i in range(1, m + 1):\n        for j in range(1, n + 1):\n            if word1[i - 1] == word2[j - 1]:\n                dp[i][j] = dp[i - 1][j - 1]\n            else:\n                dp[i][j] = 1 + min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1])\n    return dp[m][n]\n',
      [['horse', 'ros'], ['intention', 'execution'], ['', 'abc'], ['abc', ''], ['same', 'same'], ['kitten', 'sitting'], ['a', 'b']]),

    P('dp-regex-matching', 'Regular Expression Matching', 'Hard', DP, 'String DP',
      'Implement matching for a tiny regular-expression language. The pattern `p` consists of lowercase letters, `"."` (matches any single character) and `"*"` (matches zero or more of the immediately preceding element; `p` never starts with `"*"` and never has two `"*"` in a row). Return `True` if the pattern matches the ENTIRE string `s` (lowercase letters only), otherwise `False`.',
      'regex_match', ['s', 'p'],
      'def regex_match(s, p):\n    m, n = len(s), len(p)\n    dp = [[False] * (n + 1) for _ in range(m + 1)]\n    dp[0][0] = True\n    for j in range(2, n + 1):\n        if p[j - 1] == "*":\n            dp[0][j] = dp[0][j - 2]\n    for i in range(1, m + 1):\n        for j in range(1, n + 1):\n            if p[j - 1] == "*":\n                dp[i][j] = dp[i][j - 2] or (p[j - 2] in (s[i - 1], ".") and dp[i - 1][j])\n            elif p[j - 1] in (s[i - 1], "."):\n                dp[i][j] = dp[i - 1][j - 1]\n    return dp[m][n]\n',
      [['aa', 'a'], ['aa', 'a*'], ['ab', '.*'], ['aab', 'c*a*b'], ['mississippi', 'mis*is*p*.'], ['', 'a*b*'], ['abc', 'a.c'], ['ab', '.*c']]),

    P('dp-burst-balloons', 'Burst Balloons', 'Hard', DP, 'Interval DP',
      'You are given a list `nums` of non-negative integers (length at most 10), the numbers painted on balloons in a row. Bursting balloon `i` earns `left * nums[i] * right` coins, where `left` and `right` are the numbers on its current neighbors (a missing neighbor counts as `1`). After a burst, the neighbors become adjacent. Return the maximum coins obtainable by bursting all balloons in the best order. An empty list gives `0`.',
      'max_coins', ['nums'],
      'def max_coins(nums):\n    a = [1] + list(nums) + [1]\n    n = len(a)\n    dp = [[0] * n for _ in range(n)]\n    for length in range(2, n):\n        for i in range(n - length):\n            j = i + length\n            for k in range(i + 1, j):\n                dp[i][j] = max(dp[i][j], dp[i][k] + dp[k][j] + a[i] * a[k] * a[j])\n    return dp[0][n - 1]\n',
      [[[3, 1, 5, 8]], [[1, 5]], [[]], [[7]], [[9, 76, 64, 21]], [[0, 4, 0]], [[2, 2, 2, 2, 2]]]),

    P('dp-distinct-subsequences', 'Distinct Subsequences', 'Hard', DP, 'Subsequence DP',
      'Given strings `s` and `t`, return the number of distinct ways to choose positions in `s` (keeping order) so that the characters at those positions spell `t`. Different position choices count as different ways even if they produce the same text. If `t` is empty the answer is `1`. Keep `len(s) <= 25`.',
      'num_distinct', ['s', 't'],
      'def num_distinct(s, t):\n    dp = [1] + [0] * len(t)\n    for ch in s:\n        for j in range(len(t), 0, -1):\n            if t[j - 1] == ch:\n                dp[j] += dp[j - 1]\n    return dp[len(t)]\n',
      [['rabbbit', 'rabbit'], ['babgbag', 'bag'], ['abc', ''], ['', 'a'], ['aaaa', 'aa'], ['abc', 'abcd'], ['aaaaaaaaaaaaaaaaaaaaaaaaa', 'aaaaaaaaaaaa']]),

    P('dp-min-palindrome-cuts', 'Palindrome Partitioning (Min Cuts)', 'Hard', DP, 'String DP',
      'Given a non-empty string `s`, return the minimum number of cuts needed to split `s` into pieces that are all palindromes. A string that is already a palindrome needs `0` cuts.',
      'min_palindrome_cuts', ['s'],
      'def min_palindrome_cuts(s):\n    n = len(s)\n    pal = [[False] * n for _ in range(n)]\n    for i in range(n - 1, -1, -1):\n        for j in range(i, n):\n            if s[i] == s[j] and (j - i < 2 or pal[i + 1][j - 1]):\n                pal[i][j] = True\n    cuts = [0] * n\n    for j in range(n):\n        if pal[0][j]:\n            cuts[j] = 0\n        else:\n            cuts[j] = min(cuts[i - 1] + 1 for i in range(1, j + 1) if pal[i][j])\n    return cuts[n - 1]\n',
      [['aab'], ['a'], ['ab'], ['abccba'], ['abcde'], ['aabaa'], ['abacdcabx']]),
]
