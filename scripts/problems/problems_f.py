"""Matrix & Grids (15) + Data Engineering (25) practice problems."""

MAT = 'Matrix & Grids'
DE = 'Data Engineering'


def P(id, title, difficulty, category, topic, description, fn, params, solution, tests):
    return {
        'id': id, 'title': title, 'difficulty': difficulty, 'category': category,
        'topic': topic, 'description': description, 'fn': fn, 'params': params,
        'solution': solution, 'tests': tests,
    }


PROBLEMS = [
    # ------------------------------------------------------------------ Matrix & Grids
    P('mat-transpose', 'Transpose a Matrix', 'Easy', MAT, 'Matrix basics',
      'Given a matrix `matrix` (list of rows, each a list of ints; all rows have equal length), return its transpose: '
      'element `[r][c]` of the input becomes element `[c][r]` of the output. An empty matrix `[]` returns `[]`.',
      'transpose', ['matrix'],
      '''def transpose(matrix):
    if not matrix:
        return []
    return [[matrix[r][c] for r in range(len(matrix))] for c in range(len(matrix[0]))]
''',
      [[[[1, 2, 3], [4, 5, 6]]], [[[1]]], [[[1, 2, 3]]], [[[1], [2], [3]]], [[]], [[[1, 2], [3, 4]]], [[[0, -1], [5, 9], [7, 7]]]]),

    P('mat-diagonal-sums', 'Diagonal Sums', 'Easy', MAT, 'Matrix basics',
      'Given a square `n x n` matrix `matrix` of ints, return a list `[primary, secondary]` where `primary` is the sum of the '
      'main diagonal (top-left to bottom-right) and `secondary` is the sum of the anti-diagonal (top-right to bottom-left). '
      'For odd `n` the center element counts in both sums. An empty matrix returns `[0, 0]`.',
      'diagonal_sums', ['matrix'],
      '''def diagonal_sums(matrix):
    n = len(matrix)
    return [sum(matrix[i][i] for i in range(n)), sum(matrix[i][n - 1 - i] for i in range(n))]
''',
      [[[[5]]], [[[1, 2], [3, 4]]], [[[1, 2, 3], [4, 5, 6], [7, 8, 9]]], [[]], [[[0, 0], [0, 0]]], [[[-1, 2, 3], [4, -5, 6], [7, 8, -9]]]]),

    P('mat-pascals-triangle', "Pascal's Triangle", 'Easy', MAT, 'Generating grids',
      "Given an int `num_rows` (0 <= `num_rows` <= 20), return the first `num_rows` rows of Pascal's triangle as a list of lists "
      "of ints. Row `0` is `[1]`; each interior value is the sum of the two values above it. `num_rows = 0` returns `[]`.",
      'pascals_triangle', ['num_rows'],
      '''def pascals_triangle(num_rows):
    rows = []
    for i in range(num_rows):
        row = [1] * (i + 1)
        for j in range(1, i):
            row[j] = rows[i - 1][j - 1] + rows[i - 1][j]
        rows.append(row)
    return rows
''',
      [[0], [1], [2], [3], [5], [8]]),

    P('mat-valid-sudoku-lines', 'Valid Rows and Columns', 'Easy', MAT, 'Validation',
      'Given a square grid `board` of single-character strings, where `"."` means an empty cell and any other character is a '
      'digit, return `True` if no row and no column contains the same non-empty character twice, otherwise `False`. '
      'An empty board returns `True`. (Only rows and columns are checked - no boxes.)',
      'valid_rows_and_columns', ['board'],
      '''def valid_rows_and_columns(board):
    def ok(line):
        digits = [c for c in line if c != '.']
        return len(digits) == len(set(digits))
    return all(ok(row) for row in board) and all(ok(col) for col in zip(*board))
''',
      [[[['1', '2'], ['2', '1']]], [[['1', '1'], ['.', '.']]], [[['1', '.'], ['1', '.']]], [[]],
       [[['1', '.', '.', '4'], ['.', '2', '.', '.'], ['3', '.', '.', '.'], ['.', '.', '4', '1']]],
       [[['.', '.'], ['.', '.']]], [[['5', '3', '.'], ['6', '.', '5'], ['.', '9', '8']]]]),

    P('mat-reshape', 'Reshape Matrix', 'Easy', MAT, 'Matrix basics',
      'Given a matrix `matrix` (list of lists of ints) and target dimensions `rows` and `cols`, reshape it to `rows x cols` '
      'by reading the elements in row-major order. If the total number of elements does not equal `rows * cols`, return '
      'the original `matrix` unchanged.',
      'reshape_matrix', ['matrix', 'rows', 'cols'],
      '''def reshape_matrix(matrix, rows, cols):
    flat = [x for r in matrix for x in r]
    if len(flat) != rows * cols:
        return matrix
    return [flat[i * cols:(i + 1) * cols] for i in range(rows)]
''',
      [[[[1, 2], [3, 4]], 1, 4], [[[1, 2], [3, 4]], 2, 4], [[[1, 2, 3, 4, 5, 6]], 3, 2], [[[1], [2], [3]], 1, 3], [[[7]], 1, 1], [[[1, 2], [3, 4]], 4, 1]]),

    P('mat-lucky-numbers', 'Lucky Numbers', 'Easy', MAT, 'Row / column scans',
      'A cell of a non-empty int matrix `matrix` is "lucky" if its value is the minimum of its row AND the maximum of its '
      'column (ties count: it only has to be equal to that min/max). Return the values of all lucky cells as a list sorted '
      'ascending (a value appears once per lucky cell). An empty matrix returns `[]`.',
      'lucky_numbers', ['matrix'],
      '''def lucky_numbers(matrix):
    if not matrix:
        return []
    mins = [min(r) for r in matrix]
    maxs = [max(c) for c in zip(*matrix)]
    res = [matrix[i][j] for i in range(len(matrix)) for j in range(len(matrix[0]))
           if matrix[i][j] == mins[i] and matrix[i][j] == maxs[j]]
    return sorted(res)
''',
      [[[[3, 7, 8], [9, 11, 13], [15, 16, 17]]], [[[1, 10, 4, 2], [9, 3, 8, 7], [15, 16, 17, 12]]], [[[7, 8], [1, 2]]], [[[5]]], [[]], [[[2, 2], [2, 2]]]]),

    P('mat-rotate-clockwise', 'Rotate Matrix 90 Degrees', 'Medium', MAT, 'Rotation',
      'Given a matrix `matrix` of ints (not necessarily square), return a NEW matrix that is the input rotated 90 degrees '
      'clockwise. An `m x n` input gives an `n x m` output. An empty matrix returns `[]`.',
      'rotate_clockwise', ['matrix'],
      '''def rotate_clockwise(matrix):
    return [list(r) for r in zip(*matrix[::-1])]
''',
      [[[[1, 2], [3, 4]]], [[[1, 2, 3], [4, 5, 6], [7, 8, 9]]], [[[1, 2, 3], [4, 5, 6]]], [[[1], [2], [3]]], [[[9]]], [[]]]),

    P('mat-spiral-order', 'Spiral Order', 'Medium', MAT, 'Traversal',
      'Given a matrix `matrix` of ints with equal-length rows, return all its elements as a flat list in clockwise spiral '
      'order starting from the top-left corner (right along the top row, down the right column, left along the bottom row, '
      'up the left column, then inward). An empty matrix returns `[]`.',
      'spiral_order', ['matrix'],
      '''def spiral_order(matrix):
    res = []
    m = [r[:] for r in matrix]
    while m:
        res += m.pop(0)
        m = [list(r) for r in zip(*m)][::-1]
    return res
''',
      [[[[1, 2, 3], [4, 5, 6], [7, 8, 9]]], [[[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]]], [[[1, 2, 3]]], [[[1], [2], [3]]], [[[1, 2], [3, 4]]], [[]]]),

    P('mat-set-zeroes', 'Set Matrix Zeroes', 'Medium', MAT, 'In-place marking',
      'Given an int matrix `matrix`, return a new matrix in which every row and every column that contains a `0` in the '
      'input is entirely set to `0`. Other cells keep their value. An empty matrix returns `[]`.',
      'set_zeroes', ['matrix'],
      '''def set_zeroes(matrix):
    rows = {i for i, r in enumerate(matrix) if 0 in r}
    cols = {j for r in matrix for j, v in enumerate(r) if v == 0}
    return [[0 if i in rows or j in cols else v for j, v in enumerate(r)] for i, r in enumerate(matrix)]
''',
      [[[[1, 1, 1], [1, 0, 1], [1, 1, 1]]], [[[0, 1, 2, 0], [3, 4, 5, 2], [1, 3, 1, 5]]], [[[1, 2], [3, 4]]], [[[0]]], [[[1, 2, 0]]], [[]]]),

    P('mat-number-of-islands', 'Number of Islands', 'Medium', MAT, 'Grid DFS / BFS',
      'Given a grid `grid` of single-character strings `"1"` (land) and `"0"` (water), return the number of islands. An island '
      'is a maximal group of land cells connected horizontally or vertically (not diagonally). An empty grid returns `0`.',
      'count_islands', ['grid'],
      '''def count_islands(grid):
    if not grid:
        return 0
    R, C = len(grid), len(grid[0])
    seen = set()
    n = 0
    for i in range(R):
        for j in range(C):
            if grid[i][j] == '1' and (i, j) not in seen:
                n += 1
                seen.add((i, j))
                st = [(i, j)]
                while st:
                    x, y = st.pop()
                    for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                        a, b = x + dx, y + dy
                        if 0 <= a < R and 0 <= b < C and grid[a][b] == '1' and (a, b) not in seen:
                            seen.add((a, b))
                            st.append((a, b))
    return n
''',
      [[[['1', '1', '0'], ['1', '0', '0'], ['0', '0', '1']]], [[['1', '0', '1'], ['0', '1', '0'], ['1', '0', '1']]], [[['0', '0'], ['0', '0']]],
       [[['1', '1', '1'], ['1', '1', '1']]], [[['1']]], [[]], [[['1', '0', '1', '1', '0'], ['1', '0', '0', '0', '1'], ['0', '0', '1', '0', '1']]]]),

    P('mat-search-sorted-matrix', 'Search a Sorted Matrix', 'Medium', MAT, 'Staircase search',
      'Given an int matrix `matrix` where every row is sorted ascending left-to-right and every column is sorted ascending '
      'top-to-bottom, and an int `target`, return `True` if `target` is in the matrix, otherwise `False`. '
      'An empty matrix (or a matrix of empty rows) returns `False`.',
      'search_matrix', ['matrix', 'target'],
      '''def search_matrix(matrix, target):
    if not matrix or not matrix[0]:
        return False
    r, c = 0, len(matrix[0]) - 1
    while r < len(matrix) and c >= 0:
        v = matrix[r][c]
        if v == target:
            return True
        if v > target:
            c -= 1
        else:
            r += 1
    return False
''',
      [[[[1, 4, 7, 11], [2, 5, 8, 12], [3, 6, 9, 16], [10, 13, 14, 17]], 5], [[[1, 4, 7, 11], [2, 5, 8, 12], [3, 6, 9, 16], [10, 13, 14, 17]], 15],
       [[[1]], 1], [[[1]], 2], [[], 3], [[[]], 3], [[[1, 3, 5]], 3], [[[-5, -2], [-3, 0]], -3]]),

    P('mat-flood-fill', 'Flood Fill', 'Medium', MAT, 'Grid DFS / BFS',
      'Given an `image` (matrix of ints, each a colour), a start cell `sr`, `sc` and a new `color`, return a new image where '
      'the start cell and every cell connected to it horizontally/vertically through cells of the same original colour as '
      'the start cell are repainted with `color`. If the start cell already has `color`, return a copy of the image unchanged.',
      'flood_fill', ['image', 'sr', 'sc', 'color'],
      '''def flood_fill(image, sr, sc, color):
    old = image[sr][sc]
    res = [r[:] for r in image]
    if old == color:
        return res
    R, C = len(res), len(res[0])
    res[sr][sc] = color
    st = [(sr, sc)]
    while st:
        x, y = st.pop()
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            a, b = x + dx, y + dy
            if 0 <= a < R and 0 <= b < C and res[a][b] == old:
                res[a][b] = color
                st.append((a, b))
    return res
''',
      [[[[1, 1, 1], [1, 1, 0], [1, 0, 1]], 1, 1, 2], [[[0, 0, 0], [0, 0, 0]], 0, 0, 0], [[[0, 0, 0], [0, 0, 0]], 1, 2, 3], [[[5]], 0, 0, 9],
       [[[1, 2, 1], [2, 1, 2], [1, 2, 1]], 0, 0, 7], [[[1, 1, 2, 2], [1, 3, 3, 2]], 0, 3, 4]]),

    P('mat-game-of-life', 'Game of Life: Next State', 'Medium', MAT, 'Simulation',
      "Given a `board` of ints (`1` = live, `0` = dead), return the next generation under Conway's rules, using the 8 "
      'neighbours of each cell and treating cells outside the board as dead (no wrap-around): a live cell with 2 or 3 live '
      'neighbours stays alive; a dead cell with exactly 3 live neighbours becomes alive; every other cell is dead next. '
      'An empty board returns `[]`.',
      'game_of_life', ['board'],
      '''def game_of_life(board):
    R = len(board)
    if R == 0:
        return []
    C = len(board[0])
    out = []
    for i in range(R):
        row = []
        for j in range(C):
            n = sum(board[a][b] for a in range(max(0, i - 1), min(R, i + 2))
                    for b in range(max(0, j - 1), min(C, j + 2)) if (a, b) != (i, j))
            row.append(1 if n == 3 or (board[i][j] == 1 and n == 2) else 0)
        out.append(row)
    return out
''',
      [[[[0, 1, 0], [0, 1, 0], [0, 1, 0]]], [[[1, 1], [1, 1]]], [[[0, 1, 0], [0, 0, 1], [1, 1, 1], [0, 0, 0]]], [[[1]]], [[[1, 0, 1]]], [[]]]),

    P('mat-maximal-rectangle', 'Largest Rectangle of Ones', 'Hard', MAT, 'Histogram per row',
      'Given a binary matrix `matrix` of single-character strings `"0"` and `"1"`, return the area (an int) of the largest '
      'axis-aligned rectangle that contains only `"1"` cells. Return `0` if there are none or the matrix is empty.',
      'maximal_rectangle', ['matrix'],
      '''def maximal_rectangle(matrix):
    if not matrix:
        return 0
    C = len(matrix[0])
    h = [0] * C
    best = 0
    for row in matrix:
        for j, ch in enumerate(row):
            h[j] = h[j] + 1 if ch == '1' else 0
        st = []
        for j in range(C + 1):
            cur = h[j] if j < C else 0
            while st and h[st[-1]] >= cur:
                height = h[st.pop()]
                left = st[-1] if st else -1
                best = max(best, height * (j - left - 1))
            st.append(j)
    return best
''',
      [[[['1', '0', '1', '0', '0'], ['1', '0', '1', '1', '1'], ['1', '1', '1', '1', '1'], ['1', '0', '0', '1', '0']]], [[['0']]], [[['1']]], [[]],
       [[['1', '1'], ['1', '1']]], [[['0', '1', '1'], ['1', '1', '1'], ['1', '1', '0']]], [[['1', '0', '1', '1', '1']]]]),

    P('mat-longest-increasing-path', 'Longest Increasing Path', 'Hard', MAT, 'DP on grids',
      'Given an int matrix `matrix`, return the length (number of cells) of the longest path in which each step moves up, '
      'down, left or right to a cell with a strictly larger value. Cells may not be reused (strictly increasing makes that '
      'automatic). A non-empty matrix has answer at least `1`; an empty matrix returns `0`.',
      'longest_increasing_path', ['matrix'],
      '''def longest_increasing_path(matrix):
    if not matrix:
        return 0
    R, C = len(matrix), len(matrix[0])
    dp = [[1] * C for _ in range(R)]
    cells = sorted((matrix[i][j], i, j) for i in range(R) for j in range(C))
    for v, i, j in cells:
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            a, b = i + dx, j + dy
            if 0 <= a < R and 0 <= b < C and matrix[a][b] < v:
                dp[i][j] = max(dp[i][j], dp[a][b] + 1)
    return max(max(r) for r in dp)
''',
      [[[[9, 9, 4], [6, 6, 8], [2, 1, 1]]], [[[3, 4, 5], [3, 2, 6], [2, 2, 1]]], [[[1]]], [[]], [[[5, 5], [5, 5]]], [[[1, 2, 3, 4]]], [[[1], [2], [0], [3]]]]),

    # ------------------------------------------------------------------ Data Engineering
    P('de-group-sum', 'Group Records and Sum', 'Easy', DE, 'Group by / aggregate',
      'Given `records`, a list of dicts each with a string `"key"` and an int `"amount"`, return the total amount per key as '
      'a list of `[key, total]` pairs sorted by `key` ascending. An empty input returns `[]`.',
      'group_sum', ['records'],
      '''def group_sum(records):
    t = {}
    for r in records:
        t[r['key']] = t.get(r['key'], 0) + r['amount']
    return sorted([k, v] for k, v in t.items())
''',
      [[[{'key': 'a', 'amount': 5}, {'key': 'b', 'amount': 3}, {'key': 'a', 'amount': 7}]], [[]], [[{'key': 'x', 'amount': 0}]],
       [[{'key': 'z', 'amount': -4}, {'key': 'z', 'amount': 4}, {'key': 'y', 'amount': 1}]],
       [[{'key': 'b', 'amount': 1}, {'key': 'a', 'amount': 1}, {'key': 'c', 'amount': 1}]]]),

    P('de-log-level-counts', 'Count Log Levels', 'Easy', DE, 'Log parsing',
      'Each string in `lines` looks like `"2024-05-01T10:00:00 ERROR disk full"`: whitespace-separated tokens where the '
      'second token is the log level. Lines with fewer than 2 tokens (e.g. blank lines) are ignored. Return a list of '
      '`[level, count]` pairs sorted by count descending, ties broken by level ascending (alphabetical).',
      'log_level_counts', ['lines'],
      '''def log_level_counts(lines):
    c = {}
    for line in lines:
        parts = line.split()
        if len(parts) >= 2:
            c[parts[1]] = c.get(parts[1], 0) + 1
    return sorted([[k, v] for k, v in c.items()], key=lambda x: (-x[1], x[0]))
''',
      [[['2024-05-01T10:00:00 ERROR disk full', '2024-05-01T10:00:01 INFO started', '2024-05-01T10:00:02 ERROR timeout']],
       [[]], [['', '   ', 'onlyonetoken']], [['t1 WARN a', 't2 INFO b', 't3 WARN c', 't4 INFO d']],
       [['t1  DEBUG   spaced   out', 't2 DEBUG x']], [['t1 INFO a', 't2 ERROR b', 't3 WARN c']]]),

    P('de-clean-int-column', 'Clean an Integer Column', 'Easy', DE, 'Cleaning / casting',
      'Given `values`, a list whose items are strings or `None`, return a list of ints: skip `None` items and strings that are '
      'empty after trimming whitespace; convert every remaining string (after trimming) to an int. Every non-empty string is '
      'guaranteed to be a valid integer such as `" 42 "` or `"-7"`. Keep the original order.',
      'clean_int_column', ['values'],
      '''def clean_int_column(values):
    out = []
    for v in values:
        if v is None:
            continue
        s = v.strip()
        if s:
            out.append(int(s))
    return out
''',
      [[[' 42 ', None, '7', '', '  ', '-3']], [[]], [[None, None]], [['007', '10']], [['  5']], [['1', '1', '1']]]),

    P('de-forward-fill', 'Forward-Fill Nulls', 'Easy', DE, 'Missing data',
      'Given a list `values` of ints or `None`, return a new list where each `None` is replaced by the most recent non-`None` '
      'value before it. Leading `None` values (with nothing before them) stay `None`. An empty list returns `[]`.',
      'forward_fill', ['values'],
      '''def forward_fill(values):
    out = []
    last = None
    for v in values:
        if v is None:
            v = last
        else:
            last = v
        out.append(v)
    return out
''',
      [[[1, None, None, 4, None]], [[]], [[None, None, 3]], [[None, None]], [[5, 5, 5]], [[0, None, 0, None]]]),

    P('de-chunk-batches', 'Chunk Into Batches', 'Easy', DE, 'Batching',
      'Split the list `items` into consecutive batches of at most `size` items (`size >= 1`) and return the list of batches. '
      'Order is preserved and only the last batch may be shorter. An empty list returns `[]`.',
      'chunk_batches', ['items', 'size'],
      '''def chunk_batches(items, size):
    return [items[i:i + size] for i in range(0, len(items), size)]
''',
      [[[1, 2, 3, 4, 5], 2], [[], 3], [[1, 2, 3], 3], [[1, 2, 3], 10], [['a', 'b', 'c', 'd'], 1], [[1, 2, 3, 4, 5, 6], 3]]),

    P('de-status-runs', 'Run-Length of Status Codes', 'Easy', DE, 'Run-length encoding',
      'Given a list of int HTTP status codes `codes` in arrival order, compress consecutive identical codes into '
      '`[code, run_length]` pairs, keeping the original order. An empty list returns `[]`.',
      'status_runs', ['codes'],
      '''def status_runs(codes):
    out = []
    for c in codes:
        if out and out[-1][0] == c:
            out[-1][1] += 1
        else:
            out.append([c, 1])
    return out
''',
      [[[200, 200, 500, 200, 200, 200]], [[]], [[404]], [[200, 200, 200]], [[500, 503, 500, 503]], [[301, 301, 404, 404, 404, 200]]]),

    P('de-moving-sum', 'Sliding Window Moving Sum', 'Easy', DE, 'Sliding window',
      'Given a list of ints `nums` and a window size `k` (`k >= 1`), return the sum of every window of `k` consecutive '
      'elements, in order, as a list of ints (length `len(nums) - k + 1`). If `k` is larger than the list, return `[]`.',
      'moving_sum', ['nums', 'k'],
      '''def moving_sum(nums, k):
    if k > len(nums):
        return []
    s = sum(nums[:k])
    out = [s]
    for i in range(k, len(nums)):
        s += nums[i] - nums[i - k]
        out.append(s)
    return out
''',
      [[[1, 2, 3, 4, 5], 3], [[], 2], [[5], 1], [[5], 2], [[1, -1, 1, -1], 2], [[10, 20, 30], 3], [[4, 4, 4, 4], 1]]),

    P('de-distinct-users-per-day', 'Distinct Users Per Day', 'Easy', DE, 'Distinct counts',
      'Given `events`, a list of `[iso_timestamp, user_id]` pairs (e.g. `["2024-05-01T10:15:00", "u1"]`), count the distinct '
      'users per calendar day (the first 10 characters of the timestamp). Return `[date, distinct_count]` pairs sorted by date '
      'ascending. An empty input returns `[]`.',
      'distinct_users_per_day', ['events'],
      '''def distinct_users_per_day(events):
    d = {}
    for ts, u in events:
        d.setdefault(ts[:10], set()).add(u)
    return [[k, len(v)] for k, v in sorted(d.items())]
''',
      [[[['2024-05-01T10:15:00', 'u1'], ['2024-05-01T11:00:00', 'u2'], ['2024-05-01T23:59:59', 'u1'], ['2024-05-02T00:00:01', 'u1']]],
       [[]], [[['2024-01-01T00:00:00', 'a']]], [[['2024-03-02T01:00:00', 'a'], ['2024-03-01T01:00:00', 'a'], ['2024-03-01T05:00:00', 'b']]],
       [[['2024-05-01T10:00:00', 'u1'], ['2024-05-01T10:00:00', 'u1']]]]),

    P('de-flatten-dict', 'Flatten Nested Dict', 'Easy', DE, 'Nested data',
      'Given a nested dict `data` whose keys are strings without dots and whose values are ints, strings, bools, `None`, '
      'lists, or further dicts, flatten it into `[dotted_key, value]` pairs: nested keys are joined with `"."` '
      '(e.g. `{"a": {"b": 1}}` gives `["a.b", 1]`). Lists and empty dicts are treated as leaf values and kept as-is. '
      'Return the pairs sorted by `dotted_key` ascending. An empty dict returns `[]`.',
      'flatten_dict', ['data'],
      '''def flatten_dict(data):
    out = []

    def walk(prefix, d):
        for k, v in d.items():
            key = prefix + '.' + k if prefix else k
            if isinstance(v, dict) and v:
                walk(key, v)
            else:
                out.append([key, v])
    walk('', data)
    return sorted(out, key=lambda x: x[0])
''',
      [[{'a': {'b': 1, 'c': {'d': 2}}, 'e': 3}], [{}], [{'x': 1}], [{'a': {}, 'b': [1, 2]}], [{'u': {'name': 'Ann', 'tags': None}, 'ok': True}],
       [{'z': {'y': {'x': {'w': 'deep'}}}}]]),

    P('de-share-basis-points', 'Category Share in Basis Points', 'Easy', DE, 'Integer percentages',
      'Given `totals`, a list of `[category, amount]` pairs (unique string categories, non-negative int amounts), return '
      '`[category, bps]` pairs sorted by category ascending, where `bps = amount * 10000 // total` (integer floor division; '
      '1 basis point = 0.01%) and `total` is the sum of all amounts. If `total` is 0, every `bps` is `0`. Empty input returns `[]`.',
      'share_basis_points', ['totals'],
      '''def share_basis_points(totals):
    tot = sum(a for _, a in totals)
    return [[c, a * 10000 // tot if tot else 0] for c, a in sorted(totals)]
''',
      [[[['food', 50], ['rent', 150]]], [[]], [[['a', 0], ['b', 0]]], [[['x', 1], ['y', 1], ['z', 1]]], [[['only', 99]]], [[['b', 3], ['a', 1]]]]),

    P('de-dedupe-latest', 'Deduplicate Keeping Latest', 'Medium', DE, 'Deduplication',
      'Given `records`, a list of dicts with a string `"id"`, an int epoch-seconds `"ts"` and a string `"value"`, keep only the '
      'record with the largest `ts` for each `id` (if two records for an id have the same `ts`, the one appearing later in the '
      'input wins). Return `[id, ts, value]` triples sorted by `id` ascending. An empty input returns `[]`.',
      'dedupe_latest', ['records'],
      '''def dedupe_latest(records):
    best = {}
    for r in records:
        k = r['id']
        if k not in best or r['ts'] >= best[k]['ts']:
            best[k] = r
    return [[k, best[k]['ts'], best[k]['value']] for k in sorted(best)]
''',
      [[[{'id': 'a', 'ts': 100, 'value': 'old'}, {'id': 'a', 'ts': 200, 'value': 'new'}, {'id': 'b', 'ts': 50, 'value': 'x'}]],
       [[]], [[{'id': 'k', 'ts': 5, 'value': 'first'}, {'id': 'k', 'ts': 5, 'value': 'second'}]],
       [[{'id': 'a', 'ts': 300, 'value': 'late'}, {'id': 'a', 'ts': 100, 'value': 'early'}]],
       [[{'id': 'z', 'ts': 1, 'value': 'q'}, {'id': 'y', 'ts': 2, 'value': 'r'}]]]),

    P('de-merge-intervals', 'Merge Overlapping Time Intervals', 'Medium', DE, 'Intervals',
      'Given `intervals`, a list of `[start, end]` pairs of int epoch seconds (`start <= end`, in any order), merge all '
      'intervals that overlap or touch (`next.start <= current.end`) and return the merged list sorted by start ascending. '
      'An empty input returns `[]`.',
      'merge_intervals', ['intervals'],
      '''def merge_intervals(intervals):
    out = []
    for s, e in sorted(intervals):
        if out and s <= out[-1][1]:
            out[-1][1] = max(out[-1][1], e)
        else:
            out.append([s, e])
    return out
''',
      [[[[1, 3], [2, 6], [8, 10], [15, 18]]], [[]], [[[5, 5]]], [[[1, 4], [4, 5]]], [[[10, 20], [1, 30], [40, 50]]],
       [[[1700000300, 1700000400], [1700000000, 1700000100], [1700000050, 1700000120]]]]),

    P('de-pivot-rows', 'Pivot Rows Into a Table', 'Medium', DE, 'Pivot',
      'Given `rows`, a list of dicts with string `"row"`, string `"col"` and int `"value"`, build a pivot table. Duplicate '
      '(row, col) pairs are summed; missing cells are `0`. Return a list of lists: the first is the header '
      '`["row", <distinct cols sorted ascending>]`, followed by one list per distinct row (sorted ascending) of the form '
      '`[row, value_for_col1, value_for_col2, ...]`. An empty input returns `[["row"]]`.',
      'pivot_rows', ['rows'],
      '''def pivot_rows(rows):
    cols = sorted({r['col'] for r in rows})
    rks = sorted({r['row'] for r in rows})
    cell = {}
    for r in rows:
        key = (r['row'], r['col'])
        cell[key] = cell.get(key, 0) + r['value']
    return [['row'] + cols] + [[k] + [cell.get((k, c), 0) for c in cols] for k in rks]
''',
      [[[{'row': 'r1', 'col': 'jan', 'value': 5}, {'row': 'r1', 'col': 'feb', 'value': 3}, {'row': 'r2', 'col': 'jan', 'value': 7}]],
       [[]], [[{'row': 'a', 'col': 'x', 'value': 1}, {'row': 'a', 'col': 'x', 'value': 2}]],
       [[{'row': 'b', 'col': 'y', 'value': -1}, {'row': 'a', 'col': 'z', 'value': 4}]],
       [[{'row': 'only', 'col': 'c', 'value': 0}]]]),

    P('de-join-records', 'Join Two Record Lists', 'Medium', DE, 'Joins',
      'Given `left` (dicts with int `"id"` and string `"name"`), `right` (dicts with int `"id"` and string `"city"`, ids may '
      'repeat) and `how` (`"inner"` or `"left"`), join them on `id`. Output one `[id, name, city]` row per matching pair, '
      'iterating `left` in input order and, for each left record, its matches in `right` input order. With `how = "left"`, a '
      'left record with no match produces `[id, name, None]`; with `"inner"` it is dropped.',
      'join_records', ['left', 'right', 'how'],
      '''def join_records(left, right, how):
    idx = {}
    for r in right:
        idx.setdefault(r['id'], []).append(r)
    out = []
    for l in left:
        ms = idx.get(l['id'])
        if ms:
            for m in ms:
                out.append([l['id'], l['name'], m['city']])
        elif how == 'left':
            out.append([l['id'], l['name'], None])
    return out
''',
      [[[{'id': 1, 'name': 'Ann'}, {'id': 2, 'name': 'Bob'}], [{'id': 1, 'city': 'Oslo'}], 'inner'],
       [[{'id': 1, 'name': 'Ann'}, {'id': 2, 'name': 'Bob'}], [{'id': 1, 'city': 'Oslo'}], 'left'],
       [[{'id': 1, 'name': 'Ann'}], [{'id': 1, 'city': 'Oslo'}, {'id': 1, 'city': 'Rome'}], 'inner'],
       [[], [{'id': 1, 'city': 'Oslo'}], 'left'],
       [[{'id': 3, 'name': 'Cy'}], [], 'left'],
       [[{'id': 3, 'name': 'Cy'}], [], 'inner'],
       [[{'id': 5, 'name': 'Eve'}, {'id': 5, 'name': 'Eve2'}], [{'id': 5, 'city': 'Kyiv'}], 'inner']]),

    P('de-top-n-by-group', 'Top N Per Group', 'Medium', DE, 'Ranking',
      'Given `rows`, a list of `[group, name, score]` (strings and an int score), and an int `n >= 1`, return for each group the '
      'names of its top `n` rows ordered by score descending, ties broken by name ascending. Output a list of `[group, names]` '
      'sorted by group ascending, where `names` is a list of at most `n` strings. An empty input returns `[]`.',
      'top_n_by_group', ['rows', 'n'],
      '''def top_n_by_group(rows, n):
    g = {}
    for grp, name, score in rows:
        g.setdefault(grp, []).append((-score, name))
    return [[k, [nm for _, nm in sorted(v)[:n]]] for k, v in sorted(g.items())]
''',
      [[[['x', 'ann', 5], ['x', 'bob', 9], ['x', 'cy', 7], ['y', 'dee', 1]], 2], [[], 3], [[['g', 'b', 5], ['g', 'a', 5], ['g', 'c', 5]], 2],
       [[['g', 'a', 1]], 5], [[['b', 'p', 1], ['a', 'q', 2]], 1], [[['k', 'n1', -5], ['k', 'n2', -1]], 1]]),

    P('de-parse-csv-line', 'Parse a CSV Line', 'Medium', DE, 'Parsing',
      'Parse one CSV line `line` into a list of string fields. Fields are separated by commas; a field may be wrapped in double '
      'quotes, in which case commas inside are literal and a doubled quote `""` stands for one `"` character. The surrounding '
      'quotes are removed and no trimming is done. An empty line returns `[""]`. Input is always well-formed.',
      'parse_csv_line', ['line'],
      '''def parse_csv_line(line):
    fields = []
    cur = []
    inq = False
    i = 0
    while i < len(line):
        ch = line[i]
        if inq:
            if ch == '"':
                if i + 1 < len(line) and line[i + 1] == '"':
                    cur.append('"')
                    i += 1
                else:
                    inq = False
            else:
                cur.append(ch)
        else:
            if ch == '"':
                inq = True
            elif ch == ',':
                fields.append(''.join(cur))
                cur = []
            else:
                cur.append(ch)
        i += 1
    fields.append(''.join(cur))
    return fields
''',
      [['a,b,c'], [''], ['a,,c,'], ['"hello, world",42'], ['"she said ""hi""",x'], ['"",""'], [' a , b ']]),

    P('de-validate-schema', 'Validate Rows Against a Schema', 'Medium', DE, 'Validation',
      'Given `rows` (list of dicts) and `schema` (list of `[field, type_name]` pairs where `type_name` is `"int"`, `"str"` or '
      '`"bool"`), report every violation. For each row (by index) and each schema field in schema order: if the field is absent '
      'or its value is `None`, report `[row_index, field, "missing"]`; else if the value has the wrong type, report '
      '`[row_index, field, "type"]`. Note a bool is NOT a valid `"int"`. Return all violations ordered by row index, then schema order.',
      'validate_schema', ['rows', 'schema'],
      '''def validate_schema(rows, schema):
    out = []
    for i, row in enumerate(rows):
        for field, t in schema:
            v = row.get(field)
            if v is None:
                out.append([i, field, 'missing'])
                continue
            if t == 'bool':
                ok = isinstance(v, bool)
            elif t == 'int':
                ok = isinstance(v, int) and not isinstance(v, bool)
            else:
                ok = isinstance(v, str)
            if not ok:
                out.append([i, field, 'type'])
    return out
''',
      [[[{'id': 1, 'name': 'a'}, {'id': '2', 'name': None}], [['id', 'int'], ['name', 'str']]], [[], [['id', 'int']]],
       [[{'id': 1}], []], [[{'ok': True, 'n': True}], [['ok', 'bool'], ['n', 'int']]],
       [[{}, {'x': 'q'}], [['x', 'str'], ['y', 'int']]], [[{'a': 1, 'b': 'z'}], [['a', 'int'], ['b', 'str']]]]),

    P('de-sessionize', 'Sessionize Events by Gap', 'Medium', DE, 'Sessionization',
      'Given `events`, a list of `[user, ts]` pairs (string user, int epoch seconds, any order) and an int `gap`, group each '
      'user\'s events into sessions: sort the user\'s timestamps and start a new session whenever the difference to the previous '
      'timestamp is strictly greater than `gap`. Return `[user, start_ts, end_ts, event_count]` for every session, sorted by user '
      'ascending then start_ts ascending. An empty input returns `[]`.',
      'sessionize', ['events', 'gap'],
      '''def sessionize(events, gap):
    by = {}
    for u, t in events:
        by.setdefault(u, []).append(t)
    out = []
    for u in sorted(by):
        ts = sorted(by[u])
        start = prev = ts[0]
        n = 1
        for t in ts[1:]:
            if t - prev > gap:
                out.append([u, start, prev, n])
                start = t
                n = 0
            n += 1
            prev = t
        out.append([u, start, prev, n])
    return out
''',
      [[[['a', 100], ['a', 150], ['a', 1000], ['b', 10]], 300], [[], 60], [[['a', 5]], 10], [[['a', 0], ['a', 60], ['a', 121]], 60],
       [[['u', 30], ['u', 10], ['u', 20]], 5], [[['b', 1], ['a', 1], ['a', 100]], 50]]),

    P('de-unpivot-rows', 'Unpivot (Melt) a Table', 'Medium', DE, 'Reshaping',
      'Given `columns` (list of value-column names) and `rows` (each row is `[id, v1, v2, ...]` with one int-or-`None` value per '
      'column), convert the wide table to long form: for every row in input order and every column in `columns` order, emit '
      '`[id, column_name, value]`, skipping cells whose value is `None`. Empty `rows` returns `[]`.',
      'unpivot_rows', ['columns', 'rows'],
      '''def unpivot_rows(columns, rows):
    return [[r[0], c, v] for r in rows for c, v in zip(columns, r[1:]) if v is not None]
''',
      [[['q1', 'q2'], [['a', 1, 2], ['b', 3, 4]]], [['q1'], []], [['x', 'y', 'z'], [['r', None, 5, None]]], [[], [['only']]],
       [['m'], [['k1', 0], ['k2', None], ['k3', 9]]]]),

    P('de-running-balances', 'Running Balance Per Account', 'Medium', DE, 'Running totals',
      'Given `transactions`, a list of `[account, amount]` pairs (string account, int amount, negative = withdrawal) in time order, '
      'return a list with one `[account, balance_after]` entry per transaction, in the same order, where `balance_after` is that '
      'account\'s cumulative sum up to and including this transaction. An empty input returns `[]`.',
      'running_balances', ['transactions'],
      '''def running_balances(transactions):
    bal = {}
    out = []
    for a, amt in transactions:
        bal[a] = bal.get(a, 0) + amt
        out.append([a, bal[a]])
    return out
''',
      [[[['a', 100], ['b', 50], ['a', -30], ['b', -60]]], [[]], [[['x', 5]]], [[['x', 1], ['x', 1], ['x', 1]]], [[['p', 10], ['q', 10], ['r', 10]]]]),

    P('de-missing-days', 'Find Missing Days', 'Medium', DE, 'Date handling',
      'Given `dates`, a list of ISO date strings `"YYYY-MM-DD"` (unsorted, may contain duplicates), return every calendar date that is '
      'between the earliest and latest date (exclusive of neither - but those two are present by definition) and does NOT appear in '
      'the input, as an ascending list of ISO strings. Leap years apply. An empty input or a gap-free input returns `[]`.',
      'missing_days', ['dates'],
      '''from datetime import date, timedelta


def missing_days(dates):
    if not dates:
        return []
    have = {date.fromisoformat(d) for d in dates}
    lo, hi = min(have), max(have)
    out = []
    d = lo
    while d <= hi:
        if d not in have:
            out.append(d.isoformat())
        d += timedelta(days=1)
    return out
''',
      [[['2024-01-01', '2024-01-04']], [[]], [['2024-05-05']], [['2024-02-27', '2024-03-02']], [['2023-02-27', '2023-03-02']],
       [['2024-12-30', '2025-01-02', '2024-12-30']], [['2024-01-02', '2024-01-01', '2024-01-03']]]),

    P('de-pipeline-order', 'Pipeline Task Order', 'Hard', DE, 'DAG / topological sort',
      'Given `tasks`, a list of `[task_name, dependencies]` where `dependencies` is a list of task names that must run first '
      '(every dependency is also a listed task; names are unique strings), return a valid execution order as a list of names. '
      'Among all valid orders return the lexicographically smallest one (at each step run the alphabetically smallest ready task). '
      'If the dependencies contain a cycle, return `[]`. Empty input returns `[]`.',
      'pipeline_order', ['tasks'],
      '''import heapq


def pipeline_order(tasks):
    deps = {t: set(d) for t, d in tasks}
    indeg = {t: len(d) for t, d in deps.items()}
    children = {t: [] for t in deps}
    for t, d in deps.items():
        for x in d:
            children[x].append(t)
    heap = [t for t, n in indeg.items() if n == 0]
    heapq.heapify(heap)
    out = []
    while heap:
        t = heapq.heappop(heap)
        out.append(t)
        for c in children[t]:
            indeg[c] -= 1
            if indeg[c] == 0:
                heapq.heappush(heap, c)
    return out if len(out) == len(deps) else []
''',
      [[[['load', ['clean']], ['clean', ['extract']], ['extract', []]]], [[]], [[['a', []], ['b', []], ['c', ['a', 'b']]]],
       [[['a', ['b']], ['b', ['a']]]], [[['z', []], ['m', ['z']], ['a', ['z']], ['b', []]]], [[['solo', []]]],
       [[['x', []], ['y', ['x', 'x']], ['w', ['y']], ['v', []]]]]),

    P('de-resolve-entities', 'Entity Resolution by Shared Keys', 'Hard', DE, 'Union-find / dedup',
      'Given `records`, a list of `[id, email, phone]` (unique int `id`; `email` and `phone` are strings or `None`), two records belong to '
      'the same entity if they share a non-`None` email or phone, directly or through a chain of other records. Return the entities as '
      'lists of ids: each list sorted ascending, and the lists sorted by their smallest id. Records with no links form their own '
      'single-id group. An empty input returns `[]`.',
      'resolve_entities', ['records'],
      '''def resolve_entities(records):
    parent = {}

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    def union(a, b):
        parent.setdefault(a, a)
        parent.setdefault(b, b)
        ra, rb = find(a), find(b)
        if ra != rb:
            parent[rb] = ra

    for rid, email, phone in records:
        parent.setdefault(('i', rid), ('i', rid))
        if email is not None:
            union(('i', rid), ('e', email))
        if phone is not None:
            union(('i', rid), ('p', phone))
    groups = {}
    for rid, _, _ in records:
        groups.setdefault(find(('i', rid)), []).append(rid)
    return sorted(sorted(g) for g in groups.values())
''',
      [[[[1, 'a@x.com', '111'], [2, 'b@x.com', '111'], [3, 'b@x.com', '222'], [4, 'z@x.com', None]]], [[]], [[[7, None, None]]],
       [[[1, None, None], [2, None, None]]], [[[5, 'e', 'p1'], [3, 'f', 'p2'], [9, 'f', 'p1'], [1, 'g', 'p3']]],
       [[[2, 'same', None], [1, 'same', None]]]]),

    P('de-apply-cdc-log', 'Apply a Change-Data-Capture Log', 'Hard', DE, 'CDC / upserts',
      'Given `events`, a list of `[seq, op, key, value]` (int sequence number, `op` is `"upsert"` or `"delete"`, string key, and a string '
      'or int value that is `None` for deletes), rebuild the final table state. Events may arrive out of order: apply them in ascending '
      '`seq`. If several events share the same `seq`, only the first of them in the input is applied and the rest are ignored. An upsert '
      'sets `key` to `value`; a delete removes `key` (no-op if absent). Return `[key, value]` pairs sorted by key ascending. Empty input returns `[]`.',
      'apply_cdc_log', ['events'],
      '''def apply_cdc_log(events):
    seen = set()
    state = {}
    for seq, op, key, value in sorted(events, key=lambda e: e[0]):
        if seq in seen:
            continue
        seen.add(seq)
        if op == 'upsert':
            state[key] = value
        else:
            state.pop(key, None)
    return [[k, state[k]] for k in sorted(state)]
''',
      [[[[1, 'upsert', 'a', 10], [2, 'upsert', 'b', 20], [3, 'delete', 'a', None]]], [[]],
       [[[3, 'delete', 'a', None], [1, 'upsert', 'a', 'x'], [2, 'upsert', 'a', 'y']]],
       [[[1, 'upsert', 'k', 1], [1, 'upsert', 'k', 2]]], [[[1, 'delete', 'ghost', None]]],
       [[[5, 'upsert', 'z', 'last'], [4, 'upsert', 'z', 'first'], [6, 'upsert', 'y', 0]]]]),

    P('de-free-slots', 'Free Time Slots', 'Hard', DE, 'Intervals',
      'Given `work` and `busy`, lists of `[start, end]` int epoch-second intervals (`start < end`, any order, may overlap each other), compute '
      'the free time: the parts of the working hours not covered by any busy interval. First merge overlapping or touching intervals within '
      '`work` (and within `busy`); then return the remaining free `[start, end]` intervals in ascending order. Zero-length results are '
      'omitted. If nothing is free or `work` is empty, return `[]`.',
      'free_slots', ['work', 'busy'],
      '''def free_slots(work, busy):
    def merge(iv):
        out = []
        for s, e in sorted(iv):
            if out and s <= out[-1][1]:
                out[-1][1] = max(out[-1][1], e)
            else:
                out.append([s, e])
        return out

    w, b = merge(work), merge(busy)
    out = []
    for s, e in w:
        cur = s
        for bs, be in b:
            if be <= cur or bs >= e:
                continue
            if bs > cur:
                out.append([cur, bs])
            cur = max(cur, be)
            if cur >= e:
                break
        if cur < e:
            out.append([cur, e])
    return out
''',
      [[[[9, 17]], [[10, 11], [13, 14]]], [[], [[1, 2]]], [[[9, 17]], []], [[[9, 12], [11, 17]], [[8, 10], [16, 20]]],
       [[[0, 10]], [[0, 10]]], [[[0, 5], [10, 15]], [[3, 12]]], [[[1, 100]], [[50, 60], [55, 70], [10, 20]]]]),
]
