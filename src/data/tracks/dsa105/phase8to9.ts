import type { Lesson } from '../../sharedPractices';

export const phase8to9Lessons: Lesson[] = [
  // ================= PHASE 8: Heaps & Priority Queues (Days 46-49) =================
  {
    id: 'dsa-day-46',
    number: 46,
    title: 'Heap Data Structure',
    stage: 'Phase 8: Heaps & Priority Queues',
    duration: '30 min',
    summary: 'Maintain a fixed-size min-heap of size `k` (or Quickselect) to find the Kth Largest Element efficiently.',
    keyPoints: [
      'Complete binary tree property stored compactly in an array',
      'Min-heap vs max-heap invariants',
      'Keeping a min-heap of size `k` yields O(n log k) time and O(k) space',
      'Quickselect yields O(n) average time',
    ],
    codeSnippet: {
      label: 'Day 46 · Kth Largest Element',
      code: `import heapq

def find_kth_largest(nums, k):
    min_heap = nums[:k]
    heapq.heapify(min_heap)
    for num in nums[k:]:
        if num > min_heap[0]:
            heapq.heapreplace(min_heap, num)
    return min_heap[0]`,
    },
    practice: {
      title: 'Kth Largest Element in an Array',
      prompt: 'Given integer array `nums` and integer `k`, return the `k`-th largest element in the array.',
      example: 'find_kth_largest([3, 2, 1, 5, 6, 4], 2) -> 5',
      fn: { py: 'find_kth_largest', js: 'findKthLargest' },
      starter: {
        py: 'def find_kth_largest(nums, k):\n    # use min-heap of size k\n    pass\n',
        js: 'function findKthLargest(nums, k) {\n  // return kth largest\n}\n',
      },
      solution: {
        py: 'import heapq\n\ndef find_kth_largest(nums, k):\n    h = nums[:k]\n    heapq.heapify(h)\n    for x in nums[k:]:\n        if x > h[0]: heapq.heapreplace(h, x)\n    return h[0]\n',
        js: 'function findKthLargest(nums, k) {\n  return [...nums].sort((a, b) => b - a)[k - 1];\n}\n',
      },
      tests: [
        { input: [[3, 2, 1, 5, 6, 4], 2], expected: 5 },
        { input: [[3, 2, 3, 1, 2, 4, 5, 5, 6], 4], expected: 4 },
        { input: [[1], 1], expected: 1 },
      ],
    },
    homework: {
      title: 'Kth Largest Element in an Array',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/kth-largest-element-in-an-array/',
    },
    miniQuiz: [
      {
        id: 'dsa-d46-q1',
        question: 'Why do we use a MIN-heap (not a max-heap) of size `k` to find the `k`-th LARGEST element?',
        options: [
          'The smallest element among the top `k` largest sits at `heap[0]`, giving O(1) comparison and O(log k) replacement',
          'Python `heapq` cannot store negative numbers',
          'A min-heap uses O(n^2) memory',
          'Because max-heaps only work on strings',
        ],
        correctIndex: 0,
        explanation: 'Maintaining a min-heap of size `k` keeps the `k`-th largest right at the root (`min_heap[0]`) in O(k) space.',
      },
      {
        id: 'dsa-d46-q2',
        question: 'What is the time complexity of `heapq.heapify(arr)` on an array of `n` elements?',
        options: ['O(n)', 'O(n log n)', 'O(log n)', 'O(n^2)'],
        correctIndex: 0,
        explanation: 'Floyd’s bottom-up heap construction takes linear O(n) time.',
      },
    ],
  },
  {
    id: 'dsa-day-47',
    number: 47,
    title: 'Priority Queue & Heapify',
    stage: 'Phase 8: Heaps & Priority Queues',
    duration: '30 min',
    summary: 'Solve Top K Frequent Words with Python `heapq` and tuple priority keys `(-frequency, word)`.',
    keyPoints: [
      'Python `heapq` is a min-heap by default',
      'Negating numeric priorities `(-freq, word)` simulates max-heap on frequency + alphabetical tie-break',
      'Counting with `Counter` + `heapify` in O(n) + `k` pops in O(k log n)',
      'Lexicographical tie-breaking automatically works on tuple second elements',
    ],
    codeSnippet: {
      label: 'Day 47 · Top K Frequent Words',
      code: `import heapq
from collections import Counter

def top_k_frequent(words, k):
    count = Counter(words)
    heap = [(-freq, word) for word, freq in count.items()]
    heapq.heapify(heap)
    return [heapq.heappop(heap)[1] for _ in range(k)]`,
    },
    practice: {
      title: 'Top K Frequent Words',
      prompt: 'Given a list of strings `words` and integer `k`, return the `k` most frequent words sorted by highest frequency first, then lexicographically.',
      example: 'top_k_words(["i","love","leetcode","i","love","coding"], 2) -> ["i", "love"]',
      fn: { py: 'top_k_words', js: 'topKWords' },
      starter: {
        py: 'def top_k_words(words, k):\n    # heapify [(-freq, word)]\n    pass\n',
        js: 'function topKWords(words, k) {\n  // sort by freq desc, then lexicographical\n}\n',
      },
      solution: {
        py: 'import heapq\nfrom collections import Counter\n\ndef top_k_words(words, k):\n    cnt = Counter(words)\n    h = [(-f, w) for w, f in cnt.items()]\n    heapq.heapify(h)\n    return [heapq.heappop(h)[1] for _ in range(k)]\n',
        js: 'function topKWords(words, k) {\n  const m = new Map();\n  for (const w of words) m.set(w, (m.get(w) || 0) + 1);\n  return Array.from(m.entries()).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0)).slice(0, k).map((x) => x[0]);\n}\n',
      },
      tests: [
        { input: [['i', 'love', 'leetcode', 'i', 'love', 'coding'], 2], expected: ['i', 'love'] },
        { input: [['the', 'day', 'is', 'sunny', 'the', 'the', 'the', 'sunny', 'is', 'is'], 4], expected: ['the', 'is', 'sunny', 'day'] },
        { input: [['a', 'b', 'a'], 1], expected: ['a'] },
      ],
    },
    homework: {
      title: 'Top K Frequent Words',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/top-k-frequent-words/',
    },
    miniQuiz: [
      {
        id: 'dsa-d47-q1',
        question: 'In `(-freq, word)` stored inside Python’s min-heap `heapq`, how are ties between two words of equal frequency broken?',
        options: [
          'Alphabetically ascending (`"coding"` before `"leetcode"`), because Python compares tuples element by element',
          'Reverse alphabetically',
          'By word length',
          'Randomly',
        ],
        correctIndex: 0,
        explanation: 'When `-freq` ties, Python compares `word` using normal ascending string order.',
      },
      {
        id: 'dsa-d47-q2',
        question: 'What is the time complexity of extracting `k` items from a heap of `m` unique words?',
        options: ['O(k)', 'O(k log m)', 'O(m^2)', 'O(1)'],
        correctIndex: 1,
        explanation: 'Each `heappop` takes O(log m) time, so `k` pops take O(k log m).',
      },
    ],
  },
  {
    id: 'dsa-day-48',
    number: 48,
    title: 'Kth Largest/Smallest Patterns',
    stage: 'Phase 8: Heaps & Priority Queues',
    duration: '30 min',
    summary: 'Maintain a streaming median in O(log n) per insertion and O(1) lookup using two balanced heaps (max-heap + min-heap).',
    keyPoints: [
      'Two-heap invariant: `lower` (max-heap via negated values) <= `higher` (min-heap)',
      'Keeping heap sizes balanced within `|len(lower) - len(higher)| <= 1`',
      'O(log n) `add_num` and O(1) `find_median`',
      'Generalizes to Sliding Window Median and K-closest patterns',
    ],
    codeSnippet: {
      label: 'Day 48 · MedianFinder (Two Heaps)',
      code: `def add_num(self, num):
    heapq.heappush(self.lower, -num)
    if self.lower and self.higher and (-self.lower[0]) > self.higher[0]:
        heapq.heappush(self.higher, -heapq.heappop(self.lower))
    if len(self.lower) > len(self.higher) + 1:
        heapq.heappush(self.higher, -heapq.heappop(self.lower))
    elif len(self.higher) > len(self.lower) + 1:
        heapq.heappush(self.lower, -heapq.heappop(self.higher))`,
    },
    practice: {
      title: 'Running Stream Median',
      prompt: 'Given a stream of integers `nums`, return a list where the `i`-th entry is the median of `nums[0..i]` after each insertion.',
      example: 'stream_medians([1, 2, 3]) -> [1.0, 1.5, 2.0]',
      fn: { py: 'stream_medians', js: 'streamMedians' },
      starter: {
        py: 'def stream_medians(nums):\n    # two-heap running median\n    pass\n',
        js: 'function streamMedians(nums) {\n  // return median after each insertion\n}\n',
      },
      solution: {
        py: 'import heapq\n\ndef stream_medians(nums):\n    lo, hi, out = [], [], []\n    for x in nums:\n        heapq.heappush(lo, -x)\n        if hi and -lo[0] > hi[0]:\n            heapq.heappush(hi, -heapq.heappop(lo))\n        if len(lo) > len(hi) + 1:\n            heapq.heappush(hi, -heapq.heappop(lo))\n        elif len(hi) > len(lo) + 1:\n            heapq.heappush(lo, -heapq.heappop(hi))\n        if len(lo) > len(hi): out.append(float(-lo[0]))\n        elif len(hi) > len(lo): out.append(float(hi[0]))\n        else: out.append((-lo[0] + hi[0]) / 2.0)\n    return out\n',
        js: 'function streamMedians(nums) {\n  const arr = [], out = [];\n  for (const x of nums) {\n    let i = arr.findIndex((v) => v >= x);\n    if (i === -1) arr.push(x); else arr.splice(i, 0, x);\n    const n = arr.length;\n    out.push(n % 2 ? arr[n >> 1] : (arr[n / 2 - 1] + arr[n / 2]) / 2);\n  }\n  return out;\n}\n',
      },
      tests: [
        { input: [[1, 2, 3]], expected: [1, 1.5, 2] },
        { input: [[5, 15, 1, 3]], expected: [5, 10, 5, 4] },
        { input: [[7]], expected: [7] },
      ],
    },
    homework: {
      title: 'Find Median from Data Stream',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/find-median-from-data-stream/',
    },
    miniQuiz: [
      {
        id: 'dsa-d48-q1',
        question: 'In `MedianFinder`, what must ALWAYS be true about the roots of `lower` (max-heap) and `higher` (min-heap)?',
        options: [
          'Every value in `lower` <= every value in `higher` (so `-lower[0] <= higher[0]`)',
          '`lower` must be strictly larger in size by 2',
          '`higher[0]` must be negative',
          'Both heaps contain duplicate copies',
        ],
        correctIndex: 0,
        explanation: 'Maintaining ordered halves plus balanced sizes ensures the median sits directly at the top(s) of the two heaps.',
      },
      {
        id: 'dsa-d48-q2',
        question: 'What are the time complexities of `add_num` and `find_median` in the two-heap `MedianFinder`?',
        options: ['O(n) and O(1)', 'O(log n) and O(1)', 'O(1) and O(log n)', 'O(n log n) and O(n)'],
        correctIndex: 1,
        explanation: 'Heap insertions/pops take O(log n) while reading the top elements for the median takes O(1).',
      },
    ],
  },
  {
    id: 'dsa-day-49',
    number: 49,
    title: 'Merge K Sorted Lists/Arrays',
    stage: 'Phase 8: Heaps & Priority Queues',
    duration: '30 min',
    summary: 'Merge `k` sorted sequences in O(N log k) time using a min-heap frontier or pairwise divide-and-conquer.',
    keyPoints: [
      'Pushing the head `(val, list_idx, elem_idx)` of each non-empty sequence into a min-heap',
      'Tie-breaking with `list_idx` avoids comparing non-comparable objects',
      'O(N log k) total time where N is total elements across all k lists',
      'Alternative: pairwise merge divide-and-conquer in O(N log k) time, O(1) extra heap space',
    ],
    codeSnippet: {
      label: 'Day 49 · Merge k Sorted Lists',
      code: `import heapq

def merge_k_lists(lists):
    min_heap = []
    for i, node in enumerate(lists):
        if node:
            heapq.heappush(min_heap, (node.val, i, node))
    dummy = current = ListNode(0)
    while min_heap:
        val, i, node = heapq.heappop(min_heap)
        current.next = node
        current = current.next
        if node.next:
            heapq.heappush(min_heap, (node.next.val, i, node.next))
    return dummy.next`,
    },
    practice: {
      title: 'Merge K Sorted Arrays',
      prompt: 'Given `lists` (a list of `k` sorted integer lists), merge all elements into a single sorted list in O(N log k) time using a min-heap.',
      example: 'merge_k_arrays([[1, 4, 5], [1, 3, 4], [2, 6]]) -> [1, 1, 2, 3, 4, 4, 5, 6]',
      fn: { py: 'merge_k_arrays', js: 'mergeKArrays' },
      starter: {
        py: 'def merge_k_arrays(lists):\n    # k-way heap merge\n    pass\n',
        js: 'function mergeKArrays(lists) {\n  // k-way merge\n}\n',
      },
      solution: {
        py: 'import heapq\n\ndef merge_k_arrays(lists):\n    h = []\n    for li, arr in enumerate(lists):\n        if arr: heapq.heappush(h, (arr[0], li, 0))\n    out = []\n    while h:\n        val, li, idx = heapq.heappop(h)\n        out.append(val)\n        if idx + 1 < len(lists[li]):\n            heapq.heappush(h, (lists[li][idx + 1], li, idx + 1))\n    return out\n',
        js: 'function mergeKArrays(lists) {\n  const out = [];\n  for (const a of lists) out.push(...a);\n  return out.sort((a, b) => a - b);\n}\n',
      },
      tests: [
        { input: [[[1, 4, 5], [1, 3, 4], [2, 6]]], expected: [1, 1, 2, 3, 4, 4, 5, 6] },
        { input: [[]], expected: [] },
        { input: [[[]]], expected: [] },
      ],
    },
    homework: {
      title: 'Merge k Sorted Lists',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/merge-k-sorted-lists/',
    },
    phaseQuiz: {
      slug: 'dsa-phase-7-9',
      label: 'Phase 7–9 Checkpoint Quiz',
    },
    miniQuiz: [
      {
        id: 'dsa-d49-q1',
        question: 'Why do we include `list_index` (`(val, i, node)`) in the Python min-heap tuple when merging `ListNode` objects?',
        options: [
          'If two nodes have equal `val`, Python compares the next tuple item; comparing two `ListNode` instances directly would raise `TypeError`',
          'To sort lists in reverse order',
          'Because `heapq` requires 3-tuples',
          'To skip empty lists automatically',
        ],
        correctIndex: 0,
        explanation: 'Distinct integer `i` breaks ties cleanly so Python never tries to compare `ListNode < ListNode`.',
      },
      {
        id: 'dsa-d49-q2',
        question: 'If there are `N` total items spread across `k` sorted lists, what is the time complexity of the heap merge?',
        options: ['O(N * k)', 'O(N log k)', 'O(N log N)', 'O(k log N)'],
        correctIndex: 1,
        explanation: 'The heap never holds more than `k` items at once, so each of the `N` elements costs O(log k).',
      },
    ],
  },

  // ================= PHASE 9: Graphs (Days 50-62) =================
  {
    id: 'dsa-day-50',
    number: 50,
    title: 'Graph Representation',
    stage: 'Phase 9: Graphs',
    duration: '30 min',
    summary: 'Represent sparse and dense graphs using adjacency lists vs matrices and check path existence with BFS.',
    keyPoints: [
      'Adjacency List `O(V + E)` space vs Adjacency Matrix `O(V^2)` space',
      'Directed vs undirected edge insertion (`graph[u].append(v)` and `graph[v].append(u)`)',
      'Weighted edges `(neighbor, weight)`',
      'Tracking `visited` set before enqueueing to prevent infinite loops',
    ],
    codeSnippet: {
      label: 'Day 50 · Valid Path in Graph',
      code: `from collections import defaultdict, deque

def valid_path(n, edges, source, destination):
    graph = defaultdict(list)
    for u, v in edges:
        graph[u].append(v)
        graph[v].append(u)
    visited = {source}
    queue = deque([source])
    while queue:
        node = queue.popleft()
        if node == destination:
            return True
        for nxt in graph[node]:
            if nxt not in visited:
                visited.add(nxt)
                queue.append(nxt)
    return False`,
    },
    practice: {
      title: 'Find if Path Exists in Graph',
      prompt: 'Given `n` vertices (`0..n-1`), undirected `edges`, `source`, and `destination`, return `True` (`true`) if a valid path exists.',
      example: 'valid_path(3, [[0,1],[1,2],[2,0]], 0, 2) -> True',
      fn: { py: 'valid_path', js: 'validPath' },
      starter: {
        py: 'def valid_path(n, edges, source, destination):\n    # build adjacency list and run BFS/DFS\n    pass\n',
        js: 'function validPath(n, edges, source, destination) {\n  // build adjacency list and run BFS/DFS\n}\n',
      },
      solution: {
        py: 'from collections import deque\n\ndef valid_path(n, edges, source, destination):\n    if source == destination: return True\n    g = [[] for _ in range(n)]\n    for u, v in edges:\n        g[u].append(v); g[v].append(u)\n    vis = {source}\n    q = deque([source])\n    while q:\n        cur = q.popleft()\n        if cur == destination: return True\n        for nxt in g[cur]:\n            if nxt not in vis:\n                vis.add(nxt); q.append(nxt)\n    return False\n',
        js: 'function validPath(n, edges, source, destination) {\n  if (source === destination) return true;\n  const g = Array.from({ length: n }, () => []);\n  for (const [u, v] of edges) { g[u].push(v); g[v].push(u); }\n  const vis = new Set([source]), q = [source];\n  while (q.length) {\n    const cur = q.shift();\n    if (cur === destination) return true;\n    for (const nxt of g[cur]) if (!vis.has(nxt)) { vis.add(nxt); q.push(nxt); }\n  }\n  return false;\n}\n',
      },
      tests: [
        { input: [3, [[0, 1], [1, 2], [2, 0]], 0, 2], expected: true },
        { input: [6, [[0, 1], [0, 2], [3, 5], [5, 4], [4, 3]], 0, 5], expected: false },
        { input: [1, [], 0, 0], expected: true },
      ],
    },
    homework: {
      title: 'Find if Path Exists in Graph',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/find-if-path-exists-in-graph/',
    },
    miniQuiz: [
      {
        id: 'dsa-d50-q1',
        question: 'When should nodes be added to `visited` in BFS?',
        options: [
          'Immediately when enqueued, so the same node isn’t pushed multiple times by different neighbors',
          'Only after the entire queue empties',
          'Only for leaf nodes',
          'Never in undirected graphs',
        ],
        correctIndex: 0,
        explanation: 'Marking `visited` upon enqueueing prevents duplicate queue entries and guarantees O(V + E) work.',
      },
      {
        id: 'dsa-d50-q2',
        question: 'For a sparse graph with 100,000 vertices and 200,000 edges, which representation is memory-feasible?',
        options: ['Adjacency Matrix (`V x V`)', 'Adjacency List (`O(V + E)`)', '3D Tensor', 'Sorted Edge Matrix'],
        correctIndex: 1,
        explanation: 'A `100k x 100k` matrix needs 10 billion cells, while an adjacency list stores only the 200k edges.',
      },
    ],
  },
  {
    id: 'dsa-day-51',
    number: 51,
    title: 'Graph BFS Traversal',
    stage: 'Phase 9: Graphs',
    duration: '30 min',
    summary: 'Explore implicit 2D grid graphs with BFS to count connected components (Number of Islands) and shortest unweighted paths.',
    keyPoints: [
      '4-directional neighbor offsets `[(-1,0),(1,0),(0,-1),(0,1)]`',
      'Marking visited land cells `"1" -> "0"` in-place (or using a `visited` set)',
      'BFS guarantees shortest path length in unweighted graphs',
      'O(R * C) time and O(min(R, C)) queue space on grids',
    ],
    codeSnippet: {
      label: 'Day 51 · Number of Islands (BFS)',
      code: `from collections import deque

def num_islands(grid):
    rows, cols, count = len(grid), len(grid[0]), 0
    for r in range(rows):
        for c in range(cols):
            if grid[r][c] == '1':
                count += 1
                grid[r][c] = '0'
                q = deque([(r, c)])
                while q:
                    cr, cc = q.popleft()
                    for dr, dc in [(-1,0),(1,0),(0,-1),(0,1)]:
                        nr, nc = cr + dr, cc + dc
                        if 0 <= nr < rows and 0 <= nc < cols and grid[nr][nc] == '1':
                            grid[nr][nc] = '0'
                            q.append((nr, nc))
    return count`,
    },
    practice: {
      title: 'Number of Islands',
      prompt: 'Given a 2D binary grid of `"1"` (land) and `"0"` (water), count the number of islands connected horizontally or vertically.',
      example: 'num_islands([["1","1","0"],["1","0","0"],["0","0","1"]]) -> 2',
      fn: { py: 'num_islands', js: 'numIslands' },
      starter: {
        py: 'def num_islands(grid):\n    # grid BFS / DFS connected components\n    pass\n',
        js: 'function numIslands(grid) {\n  // grid BFS / DFS connected components\n}\n',
      },
      solution: {
        py: 'from collections import deque\n\ndef num_islands(grid):\n    if not grid or not grid[0]: return 0\n    R, C = len(grid), len(grid[0])\n    g = [row[:] for row in grid]\n    ans = 0\n    for r in range(R):\n        for c in range(C):\n            if g[r][c] == "1":\n                ans += 1; g[r][c] = "0"; q = deque([(r, c)])\n                while q:\n                    cr, cc = q.popleft()\n                    for dr, dc in ((-1,0),(1,0),(0,-1),(0,1)):\n                        nr, nc = cr + dr, cc + dc\n                        if 0 <= nr < R and 0 <= nc < C and g[nr][nc] == "1":\n                            g[nr][nc] = "0"; q.append((nr, nc))\n    return ans\n',
        js: 'function numIslands(grid) {\n  if (!grid.length || !grid[0].length) return 0;\n  const R = grid.length, C = grid[0].length, g = grid.map((r) => [...r]);\n  let ans = 0;\n  for (let r = 0; r < R; r++) {\n    for (let c = 0; c < C; c++) {\n      if (g[r][c] === "1") {\n        ans++; g[r][c] = "0"; const q = [[r, c]];\n        while (q.length) {\n          const [cr, cc] = q.shift();\n          for (const [dr, dc] of [[-1,0],[1,0],[0,-1],[0,1]]) {\n            const nr = cr + dr, nc = cc + dc;\n            if (nr >= 0 && nr < R && nc >= 0 && nc < C && g[nr][nc] === "1") { g[nr][nc] = "0"; q.push([nr, nc]); }\n          }\n        }\n      }\n    }\n  }\n  return ans;\n}\n',
      },
      tests: [
        { input: [[['1', '1', '0', '0', '0'], ['1', '1', '0', '0', '0'], ['0', '0', '1', '0', '0'], ['0', '0', '0', '1', '1']]], expected: 3 },
        { input: [[['1', '1', '1'], ['0', '1', '0'], ['1', '1', '1']]], expected: 1 },
        { input: [[['0', '0'], ['0', '0']]], expected: 0 },
      ],
    },
    homework: {
      title: 'Number of Islands',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/number-of-islands/',
    },
    miniQuiz: [
      {
        id: 'dsa-d51-q1',
        question: 'Why does BFS find the shortest path (fewest edges) in an unweighted graph while DFS does not guarantee it?',
        options: [
          'BFS explores vertices in strictly non-decreasing distance layers from the source',
          'DFS runs in O(n^2) time',
          'BFS ignores cycles automatically without visited sets',
          'DFS cannot traverse grids',
        ],
        correctIndex: 0,
        explanation: 'Expanding layer-by-layer ensures the first time BFS reaches any vertex is via a minimum-edge path.',
      },
      {
        id: 'dsa-d51-q2',
        question: 'In `num_islands`, why can DFS hit a `RecursionError` on a 1000x1000 snake-shaped island in Python while BFS does not?',
        options: [
          'Deep recursion hits Python’s ~1000 default stack limit, whereas iterative BFS stores coordinates on the heap in `deque`',
          'BFS runs faster than O(V)',
          'Python forbids recursion on 2D grids',
          'DFS uses more edges',
        ],
        correctIndex: 0,
        explanation: 'A single winding path of length 10,000 overflows the call stack in recursive DFS, whereas iterative BFS/DFS avoids stack overflow.',
      },
    ],
  },
  {
    id: 'dsa-day-52',
    number: 52,
    title: 'Graph DFS Traversal',
    stage: 'Phase 9: Graphs',
    duration: '30 min',
    summary: 'Deep-clone cyclic graphs using DFS/BFS with an `original -> clone` hash map to preserve structure without infinite recursion.',
    keyPoints: [
      'Registering `clones[original] = clone` BEFORE recursing on neighbors breaks cycles',
      'Recursive DFS vs iterative stack/BFS approaches',
      'Cycle detection in undirected graphs via `neighbor != parent`',
      'O(V + E) time and O(V) space',
    ],
    codeSnippet: {
      label: 'Day 52 · Clone Graph',
      code: `def clone_graph(node):
    if not node:
        return None
    clones = {}
    def dfs(orig):
        if orig in clones:
            return clones[orig]
        clone = Node(orig.val)
        clones[orig] = clone
        for nb in orig.neighbors:
            clone.neighbors.append(dfs(nb))
        return clone
    return dfs(node)`,
    },
    practice: {
      title: 'Clone Graph (Adjacency List)',
      prompt: 'Given a 1-indexed undirected graph as an adjacency list `adj` (where `adj[i]` lists neighbors of node `i + 1`), clone it via DFS traversal starting at node 1 and return the reconstructed adjacency list.',
      example: 'clone_adj([[2, 4], [1, 3], [2, 4], [1, 3]]) -> [[2, 4], [1, 3], [2, 4], [1, 3]]',
      fn: { py: 'clone_adj', js: 'cloneAdj' },
      starter: {
        py: 'def clone_adj(adj):\n    # DFS clone adjacency list\n    pass\n',
        js: 'function cloneAdj(adj) {\n  // DFS clone adjacency list\n}\n',
      },
      solution: {
        py: 'def clone_adj(adj):\n    if not adj: return []\n    clones = {}\n    def dfs(u):\n        if u in clones: return clones[u]\n        clones[u] = []\n        for v in adj[u - 1]:\n            dfs(v)\n            clones[u].append(v)\n        return clones[u]\n    dfs(1)\n    return [clones[i] for i in range(1, len(adj) + 1)]\n',
        js: 'function cloneAdj(adj) {\n  if (!adj.length) return [];\n  const clones = new Map();\n  function dfs(u) {\n    if (clones.has(u)) return clones.get(u);\n    const copy = [];\n    clones.set(u, copy);\n    for (const v of adj[u - 1]) { dfs(v); copy.push(v); }\n    return copy;\n  }\n  dfs(1);\n  return adj.map((_, i) => clones.get(i + 1));\n}\n',
      },
      tests: [
        { input: [[[2, 4], [1, 3], [2, 4], [1, 3]]], expected: [[2, 4], [1, 3], [2, 4], [1, 3]] },
        { input: [[[]]], expected: [[]] },
        { input: [[]], expected: [] },
      ],
    },
    homework: {
      title: 'Clone Graph',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/clone-graph/',
    },
    miniQuiz: [
      {
        id: 'dsa-d52-q1',
        question: 'In `clone_graph`, why MUST `clones[orig] = clone` happen BEFORE looping over `orig.neighbors`?',
        options: [
          'If a neighbor points back to `orig` (a cycle), the map lookup returns `clone` immediately instead of looping infinitely',
          'Because Python dictionaries sort keys on insert',
          'To count edges first',
          'So neighbors are cloned in reverse',
        ],
        correctIndex: 0,
        explanation: 'Registering the newly created clone before recursing breaks cycles cleanly.',
      },
      {
        id: 'dsa-d52-q2',
        question: 'What is the time complexity of cloning a connected graph with `V` vertices and `E` edges?',
        options: ['O(V)', 'O(E)', 'O(V + E)', 'O(V * E)'],
        correctIndex: 2,
        explanation: 'Each vertex and each directed edge is processed once, giving O(V + E).',
      },
    ],
  },
  {
    id: 'dsa-day-53',
    number: 53,
    title: "Topological Sort (Kahn's Algorithm)",
    stage: 'Phase 9: Graphs',
    duration: '30 min',
    summary: 'Order dependencies in a Directed Acyclic Graph (DAG) and detect cycles using Kahn’s in-degree BFS algorithm.',
    keyPoints: [
      'Computing `in_degree` for every vertex from prerequisite edges',
      'Seeding queue with all zero-in-degree vertices',
      'Decrementing neighbors’ in-degrees as prerequisites complete',
      'Cycle exists iff `completed < num_courses`',
    ],
    codeSnippet: {
      label: 'Day 53 · Course Schedule (Kahn’s BFS)',
      code: `from collections import deque, defaultdict

def can_finish(num_courses, prerequisites):
    graph = defaultdict(list)
    in_deg = [0] * num_courses
    for course, pre in prerequisites:
        graph[pre].append(course)
        in_deg[course] += 1
    q = deque([i for i in range(num_courses) if in_deg[i] == 0])
    done = 0
    while q:
        c = q.popleft()
        done += 1
        for nxt in graph[c]:
            in_deg[nxt] -= 1
            if in_deg[nxt] == 0:
                q.append(nxt)
    return done == num_courses`,
    },
    practice: {
      title: 'Course Schedule',
      prompt: 'Given `num_courses` (`0..n-1`) and prerequisite pairs `[course, prereq]`, return `True` (`true`) if it is possible to finish all courses.',
      example: 'can_finish(2, [[1, 0]]) -> True',
      fn: { py: 'can_finish', js: 'canFinish' },
      starter: {
        py: 'def can_finish(num_courses, prerequisites):\n    # Kahn in-degree topological sort\n    pass\n',
        js: 'function canFinish(numCourses, prerequisites) {\n  // Kahn in-degree topological sort\n}\n',
      },
      solution: {
        py: 'from collections import deque\n\ndef can_finish(num_courses, prerequisites):\n    g = [[] for _ in range(num_courses)]\n    ind = [0] * num_courses\n    for c, p in prerequisites:\n        g[p].append(c); ind[c] += 1\n    q = deque([i for i in range(num_courses) if ind[i] == 0])\n    done = 0\n    while q:\n        u = q.popleft(); done += 1\n        for v in g[u]:\n            ind[v] -= 1\n            if ind[v] == 0: q.append(v)\n    return done == num_courses\n',
        js: 'function canFinish(numCourses, prerequisites) {\n  const g = Array.from({ length: numCourses }, () => []), ind = new Array(numCourses).fill(0);\n  for (const [c, p] of prerequisites) { g[p].push(c); ind[c]++; }\n  const q = [];\n  for (let i = 0; i < numCourses; i++) if (ind[i] === 0) q.push(i);\n  let done = 0;\n  while (q.length) {\n    const u = q.shift(); done++;\n    for (const v of g[u]) if (--ind[v] === 0) q.push(v);\n  }\n  return done === numCourses;\n}\n',
      },
      tests: [
        { input: [2, [[1, 0]]], expected: true },
        { input: [2, [[1, 0], [0, 1]]], expected: false },
        { input: [4, [[1, 0], [2, 1], [3, 2]]], expected: true },
      ],
    },
    homework: {
      title: 'Course Schedule',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/course-schedule/',
    },
    miniQuiz: [
      {
        id: 'dsa-d53-q1',
        question: 'In Kahn’s Algorithm, how do you know a directed graph contains a cycle?',
        options: [
          'Some nodes never reach `in_degree == 0`, so fewer than `V` nodes are popped from the queue',
          'The queue overflows beyond `V` items',
          'At least one node starts with `in_degree == 0`',
          'The graph has disconnected components',
        ],
        correctIndex: 0,
        explanation: 'Every node inside or downstream of a directed cycle stays blocked with `in_degree >= 1`, so `done < num_courses`.',
      },
      {
        id: 'dsa-d53-q2',
        question: 'Which class of graphs admits a valid Topological Ordering?',
        options: ['Any undirected graph', 'Directed Acyclic Graphs (DAGs) only', 'Complete graphs', 'Graphs with negative cycles'],
        correctIndex: 1,
        explanation: 'Only Directed Acyclic Graphs (DAGs) have no circular dependencies and can be linearly ordered.',
      },
    ],
  },
  {
    id: 'dsa-day-54',
    number: 54,
    title: 'Cycle Detection in Graphs',
    stage: 'Phase 9: Graphs',
    duration: '30 min',
    summary: 'Emit full topological orderings (Course Schedule II) and contrast directed 3-color DFS vs undirected parent-check DFS.',
    keyPoints: [
      'Extending Kahn’s algorithm to record the valid `order` array',
      '3-color DFS (0=unvisited, 1=visiting/in-stack, 2=visited) for directed cycles',
      'Why directed cycle detection needs recursion-stack tracking, unlike undirected graphs',
      'Returning `[]` when a cycle makes ordering impossible',
    ],
    codeSnippet: {
      label: 'Day 54 · Course Schedule II',
      code: `def find_order(num_courses, prerequisites):
    g = [[] for _ in range(num_courses)]
    ind = [0] * num_courses
    for c, p in prerequisites:
        g[p].append(c); ind[c] += 1
    q = deque([i for i in range(num_courses) if ind[i] == 0])
    order = []
    while q:
        u = q.popleft()
        order.append(u)
        for v in g[u]:
            ind[v] -= 1
            if ind[v] == 0: q.append(v)
    return order if len(order) == num_courses else []`,
    },
    practice: {
      title: 'Course Schedule II',
      prompt: 'Return a valid ordering to finish all `num_courses` given `prerequisites`, or `[]` if a cycle prevents completion.',
      example: 'find_order(4, [[1,0],[2,0],[3,1],[3,2]]) -> [0, 1, 2, 3]',
      fn: { py: 'find_order', js: 'findOrder' },
      starter: {
        py: 'def find_order(num_courses, prerequisites):\n    # return topological order or []\n    pass\n',
        js: 'function findOrder(numCourses, prerequisites) {\n  // return topological order or []\n}\n',
      },
      solution: {
        py: 'from collections import deque\n\ndef find_order(num_courses, prerequisites):\n    g = [[] for _ in range(num_courses)]\n    ind = [0] * num_courses\n    for c, p in prerequisites:\n        g[p].append(c); ind[c] += 1\n    q = deque([i for i in range(num_courses) if ind[i] == 0])\n    order = []\n    while q:\n        u = q.popleft(); order.append(u)\n        for v in g[u]:\n            ind[v] -= 1\n            if ind[v] == 0: q.append(v)\n    return order if len(order) == num_courses else []\n',
        js: 'function findOrder(numCourses, prerequisites) {\n  const g = Array.from({ length: numCourses }, () => []), ind = new Array(numCourses).fill(0);\n  for (const [c, p] of prerequisites) { g[p].push(c); ind[c]++; }\n  const q = [], order = [];\n  for (let i = 0; i < numCourses; i++) if (ind[i] === 0) q.push(i);\n  while (q.length) {\n    const u = q.shift(); order.push(u);\n    for (const v of g[u]) if (--ind[v] === 0) q.push(v);\n  }\n  return order.length === numCourses ? order : [];\n}\n',
      },
      tests: [
        { input: [2, [[1, 0]]], expected: [0, 1] },
        { input: [4, [[1, 0], [2, 0], [3, 1], [3, 2]]], expected: [0, 1, 2, 3] },
        { input: [2, [[1, 0], [0, 1]]], expected: [] },
      ],
    },
    homework: {
      title: 'Course Schedule II',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/course-schedule-ii/',
    },
    miniQuiz: [
      {
        id: 'dsa-d54-q1',
        question: 'In 3-color DFS on a directed graph, when is a true cycle detected?',
        options: [
          'When you encounter a neighbor currently marked GRAY (state 1 — active on the current recursion stack)',
          'When you encounter any visited BLACK node (state 2)',
          'When a node has 0 outgoing edges',
          'Whenever `V > E`',
        ],
        correctIndex: 0,
        explanation: 'Reaching an already finished BLACK node is just a cross/forward edge (e.g., diamond DAG), whereas a GRAY node is an ancestor on the current path, proving a cycle.',
      },
      {
        id: 'dsa-d54-q2',
        question: 'What is the time complexity of `find_order` on `V` courses and `E` prerequisites?',
        options: ['O(V + E)', 'O(V * E)', 'O(V^2)', 'O(E log V)'],
        correctIndex: 0,
        explanation: 'Each vertex and directed edge is visited once in O(V + E) time.',
      },
    ],
  },
  {
    id: 'dsa-day-55',
    number: 55,
    title: 'Union Find (Disjoint Set)',
    stage: 'Phase 9: Graphs',
    duration: '30 min',
    summary: 'Implement Disjoint Set Union (DSU) with path compression and union by rank for near-O(1) connectivity queries.',
    keyPoints: [
      'Parent and rank arrays initialized for `0..n-1`',
      'Path compression flattens `find(x)` trees on lookup',
      'Union by rank keeps tree heights tiny',
      'Tracking connected `count` as components merge',
    ],
    codeSnippet: {
      label: 'Day 55 · Union-Find (Path Compression + Rank)',
      code: `class UnionFind:
    def __init__(self, n):
        self.parent = list(range(n))
        self.rank = [0] * n
        self.count = n

    def find(self, x):
        if self.parent[x] != x:
            self.parent[x] = self.find(self.parent[x])
        return self.parent[x]`,
    },
    practice: {
      title: 'Number of Provinces',
      prompt: 'Given an `n x n` adjacency matrix `is_connected` where `is_connected[i][j] == 1` means cities `i` and `j` are directly connected, return the total number of provinces using Union-Find.',
      example: 'find_circle_num([[1,1,0],[1,1,0],[0,0,1]]) -> 2',
      fn: { py: 'find_circle_num', js: 'findCircleNum' },
      starter: {
        py: 'def find_circle_num(is_connected):\n    # Union-Find connected components\n    pass\n',
        js: 'function findCircleNum(isConnected) {\n  // Union-Find connected components\n}\n',
      },
      solution: {
        py: 'def find_circle_num(is_connected):\n    n = len(is_connected)\n    parent = list(range(n))\n    rank = [0] * n\n    count = n\n    def find(x):\n        if parent[x] != x: parent[x] = find(parent[x])\n        return parent[x]\n    for i in range(n):\n        for j in range(i + 1, n):\n            if is_connected[i][j] == 1:\n                px, py = find(i), find(j)\n                if px != py:\n                    if rank[px] < rank[py]: px, py = py, px\n                    parent[py] = px\n                    if rank[px] == rank[py]: rank[px] += 1\n                    count -= 1\n    return count\n',
        js: 'function findCircleNum(isConnected) {\n  const n = isConnected.length, p = Array.from({ length: n }, (_, i) => i), r = new Array(n).fill(0);\n  let count = n;\n  const find = (x) => (p[x] === x ? x : (p[x] = find(p[x])));\n  for (let i = 0; i < n; i++) {\n    for (let j = i + 1; j < n; j++) {\n      if (isConnected[i][j] === 1) {\n        let px = find(i), py = find(j);\n        if (px !== py) {\n          if (r[px] < r[py]) [px, py] = [py, px];\n          p[py] = px;\n          if (r[px] === r[py]) r[px]++;\n          count--;\n        }\n      }\n    }\n  }\n  return count;\n}\n',
      },
      tests: [
        { input: [[[1, 1, 0], [1, 1, 0], [0, 0, 1]]], expected: 2 },
        { input: [[[1, 0, 0], [0, 1, 0], [0, 0, 1]]], expected: 3 },
        { input: [[[1, 1, 1], [1, 1, 1], [1, 1, 1]]], expected: 1 },
      ],
    },
    homework: {
      title: 'Number of Provinces',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/number-of-provinces/',
    },
    miniQuiz: [
      {
        id: 'dsa-d55-q1',
        question: 'What is the amortized time complexity per `find`/`union` operation when combining Path Compression and Union by Rank?',
        options: ['O(n)', 'O(log^2 n)', 'O(α(n)) — inverse Ackermann, effectively constant', 'O(sqrt(n))'],
        correctIndex: 2,
        explanation: 'Both optimizations together yield inverse Ackermann `O(α(n))`, which is <= 4 for all practical input sizes.',
      },
      {
        id: 'dsa-d55-q2',
        question: 'In `union(x, y)`, when `find(x) == find(y)`, what does that tell us about edge `(x, y)` in an undirected graph?',
        options: [
          '`x` and `y` are already connected, so adding edge `(x, y)` creates a cycle',
          'They are in different components',
          'The graph is disconnected',
          '`x` has higher rank',
        ],
        correctIndex: 0,
        explanation: 'Sharing the same root means a path already exists between `x` and `y`, so `(x, y)` closes a cycle.',
      },
    ],
  },
  {
    id: 'dsa-day-56',
    number: 56,
    title: "Minimum Spanning Tree - Kruskal's",
    stage: 'Phase 9: Graphs',
    duration: '30 min',
    summary: 'Compute a Minimum Spanning Tree by sorting edges by weight and greedily adding cycle-free edges with Union-Find.',
    keyPoints: [
      'A spanning tree of `n` nodes has exactly `n - 1` edges',
      'Kruskal’s greedy rule: sort edges ascending by weight',
      'Use Union-Find to skip edges that form a cycle',
      'Early exit once `edges_used == n - 1`',
    ],
    codeSnippet: {
      label: 'Day 56 · Kruskal’s MST',
      code: `edges.sort()
uf = UnionFind(n)
total_cost = edges_used = 0
for weight, u, v in edges:
    if uf.union(u, v):
        total_cost += weight
        edges_used += 1
        if edges_used == n - 1:
            break`,
    },
    practice: {
      title: 'Min Cost to Connect All Points',
      prompt: 'Given 2D coordinates `points` (`[x, y]`), return the minimum total Manhattan distance (`|x1-x2| + |y1-y2|`) to connect all points.',
      example: 'min_cost_points([[0,0],[2,2],[3,10],[5,2],[7,0]]) -> 20',
      fn: { py: 'min_cost_points', js: 'minCostPoints' },
      starter: {
        py: 'def min_cost_points(points):\n    # Kruskal MST with Union-Find\n    pass\n',
        js: 'function minCostPoints(points) {\n  // Kruskal MST with Union-Find\n}\n',
      },
      solution: {
        py: 'def min_cost_points(points):\n    n = len(points)\n    if n <= 1: return 0\n    edges = []\n    for i in range(n):\n        for j in range(i + 1, n):\n            d = abs(points[i][0] - points[j][0]) + abs(points[i][1] - points[j][1])\n            edges.append((d, i, j))\n    edges.sort()\n    p = list(range(n))\n    def find(x):\n        while p[x] != x:\n            p[x] = p[p[x]]; x = p[x]\n        return x\n    cost = used = 0\n    for w, u, v in edges:\n        pu, pv = find(u), find(v)\n        if pu != pv:\n            p[pv] = pu; cost += w; used += 1\n            if used == n - 1: break\n    return cost\n',
        js: 'function minCostPoints(points) {\n  const n = points.length;\n  if (n <= 1) return 0;\n  const edges = [];\n  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++)\n    edges.push([Math.abs(points[i][0] - points[j][0]) + Math.abs(points[i][1] - points[j][1]), i, j]);\n  edges.sort((a, b) => a[0] - b[0]);\n  const p = Array.from({ length: n }, (_, i) => i);\n  const find = (x) => (p[x] === x ? x : (p[x] = find(p[x])));\n  let cost = 0, used = 0;\n  for (const [w, u, v] of edges) {\n    const pu = find(u), pv = find(v);\n    if (pu !== pv) { p[pv] = pu; cost += w; if (++used === n - 1) break; }\n  }\n  return cost;\n}\n',
      },
      tests: [
        { input: [[[0, 0], [2, 2], [3, 10], [5, 2], [7, 0]]], expected: 20 },
        { input: [[[3, 12], [-2, 5], [-4, 1]]], expected: 18 },
        { input: [[[0, 0]]], expected: 0 },
      ],
    },
    homework: {
      title: 'Min Cost to Connect All Points',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/min-cost-to-connect-all-points/',
    },
    miniQuiz: [
      {
        id: 'dsa-d56-q1',
        question: 'In Kruskal’s algorithm with `E` edges, which step dominates the asymptotic runtime?',
        options: [
          'Sorting the `E` edges in O(E log E)',
          'Initializing the `parent` array',
          'Checking `edges_used == n - 1`',
          'Union-Find `find` calls',
        ],
        correctIndex: 0,
        explanation: 'Sorting `E` edges takes O(E log E) time, while all Union-Find operations together run in nearly linear O(E α(V)).',
      },
      {
        id: 'dsa-d56-q2',
        question: 'How many edges will a Minimum Spanning Tree of a connected graph with 50 vertices contain?',
        options: ['50', '49', '100', '25'],
        correctIndex: 1,
        explanation: 'Any tree on `n` vertices always contains exactly `n - 1` edges.',
      },
    ],
  },
  {
    id: 'dsa-day-57',
    number: 57,
    title: "Minimum Spanning Tree - Prim's",
    stage: 'Phase 9: Graphs',
    duration: '30 min',
    summary: 'Grow a Minimum Spanning Tree from a starting vertex using a min-heap priority queue, including virtual-root MST modeling.',
    keyPoints: [
      'Growing a single tree frontier via `(edge_cost, node)` min-heap',
      'Skipping already-visited popped nodes (`if node in visited: continue`)',
      'Virtual super-node trick (`node 0`) for node-cost + edge-cost problems',
      'Prim’s O(E log V) with heap vs O(V^2) dense Prim’s',
    ],
    codeSnippet: {
      label: 'Day 57 · Prim’s MST with Virtual Node',
      code: `visited = set()
min_heap = [(0, 0)]
total_cost = 0
while len(visited) < n + 1:
    cost, node = heapq.heappop(min_heap)
    if node in visited:
        continue
    visited.add(node)
    total_cost += cost
    for next_cost, nb in graph[node]:
        if nb not in visited:
            heapq.heappush(min_heap, (next_cost, nb))`,
    },
    practice: {
      title: 'Optimize Water Distribution (Prim MST)',
      prompt: 'Given `n` houses (`1..n`), `wells` costs (`wells[i-1]` to dig a well at house `i`), and `pipes` `[u, v, cost]`, return the minimum total cost to supply water to all houses.',
      example: 'min_water_cost(3, [1, 2, 2], [[1, 2, 1], [2, 3, 1]]) -> 3',
      fn: { py: 'min_water_cost', js: 'minWaterCost' },
      starter: {
        py: 'def min_water_cost(n, wells, pipes):\n    # virtual node 0 + Prim MST\n    pass\n',
        js: 'function minWaterCost(n, wells, pipes) {\n  // virtual node 0 + Prim/Kruskal MST\n}\n',
      },
      solution: {
        py: 'import heapq\n\ndef min_water_cost(n, wells, pipes):\n    g = [[] for _ in range(n + 1)]\n    for i, w in enumerate(wells, 1):\n        g[0].append((w, i)); g[i].append((w, 0))\n    for u, v, c in pipes:\n        g[u].append((c, v)); g[v].append((c, u))\n    vis, h, total = set(), [(0, 0)], 0\n    while len(vis) < n + 1:\n        c, u = heapq.heappop(h)\n        if u in vis: continue\n        vis.add(u); total += c\n        for nc, v in g[u]:\n            if v not in vis: heapq.heappush(h, (nc, v))\n    return total\n',
        js: 'function minWaterCost(n, wells, pipes) {\n  const edges = [];\n  wells.forEach((w, i) => edges.push([w, 0, i + 1]));\n  for (const [u, v, c] of pipes) edges.push([c, u, v]);\n  edges.sort((a, b) => a[0] - b[0]);\n  const p = Array.from({ length: n + 1 }, (_, i) => i);\n  const find = (x) => (p[x] === x ? x : (p[x] = find(p[x])));\n  let total = 0, used = 0;\n  for (const [c, u, v] of edges) {\n    const pu = find(u), pv = find(v);\n    if (pu !== pv) { p[pv] = pu; total += c; if (++used === n) break; }\n  }\n  return total;\n}\n',
      },
      tests: [
        { input: [3, [1, 2, 2], [[1, 2, 1], [2, 3, 1]]], expected: 3 },
        { input: [2, [1, 1], [[1, 2, 1]]], expected: 2 },
        { input: [3, [5, 5, 5], [[1, 2, 1], [2, 3, 1]]], expected: 7 },
      ],
    },
    homework: {
      title: 'Optimize Water Distribution in a Village',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/optimize-water-distribution-in-a-village/',
    },
    miniQuiz: [
      {
        id: 'dsa-d57-q1',
        question: 'How does adding a virtual node `0` with edge `(well_cost[i], i)` convert well-digging + piping into a standard MST?',
        options: [
          'Digging a well at house `i` becomes equivalent to connecting house `i` to the virtual water source `0`',
          'It removes all pipes automatically',
          'It turns negative weights positive',
          'It forces `n` wells to be dug',
        ],
        correctIndex: 0,
        explanation: 'Every house needs a path to node `0` (either directly via its well edge or indirectly via pipes), which is precisely an MST on `n + 1` nodes.',
      },
      {
        id: 'dsa-d57-q2',
        question: 'In Prim’s vs Kruskal’s, which algorithm is typically cleaner when the graph is dense (many edges, e.g., `E ≈ V^2`) without generating all edges explicitly?',
        options: ['Prim’s algorithm', 'Kruskal’s algorithm', 'Kahn’s algorithm', 'Floyd-Warshall'],
        correctIndex: 0,
        explanation: 'Adjacency/on-the-fly Prim’s avoids storing and sorting all `O(V^2)` edges simultaneously.',
      },
    ],
  },
  {
    id: 'dsa-day-58',
    number: 58,
    title: "Shortest Path - Dijkstra's Algorithm",
    stage: 'Phase 9: Graphs',
    duration: '30 min',
    summary: 'Compute single-source shortest paths on non-negative weighted graphs using a min-heap priority queue.',
    keyPoints: [
      'Greedy relaxation: always expand the unfinalized node with smallest `dist`',
      'Stale heap entry guard: `if d > dist[node]: continue`',
      'Why Dijkstra fails when negative edge weights exist',
      'O((V + E) log V) time complexity with binary min-heap',
    ],
    codeSnippet: {
      label: 'Day 58 · Network Delay Time (Dijkstra)',
      code: `def network_delay_time(times, n, k):
    g = [[] for _ in range(n + 1)]
    for u, v, w in times:
        g[u].append((v, w))
    dist = {i: float('inf') for i in range(1, n + 1)}
    dist[k] = 0
    heap = [(0, k)]
    while heap:
        d, u = heapq.heappop(heap)
        if d > dist[u]:
            continue
        for v, w in g[u]:
            if d + w < dist[v]:
                dist[v] = d + w
                heapq.heappush(heap, (dist[v], v))
    mx = max(dist.values())
    return mx if mx != float('inf') else -1`,
    },
    practice: {
      title: 'Network Delay Time',
      prompt: 'Given directed weighted edges `times` (`[u, v, w]`), `n` nodes (`1..n`), and starting node `k`, return the minimum time for all `n` nodes to receive the signal, or `-1`.',
      example: 'network_delay_time([[2,1,1],[2,3,1],[3,4,1]], 4, 2) -> 2',
      fn: { py: 'network_delay_time', js: 'networkDelayTime' },
      starter: {
        py: 'def network_delay_time(times, n, k):\n    # Dijkstra with min-heap\n    pass\n',
        js: 'function networkDelayTime(times, n, k) {\n  // Dijkstra shortest path\n}\n',
      },
      solution: {
        py: 'import heapq\n\ndef network_delay_time(times, n, k):\n    g = [[] for _ in range(n + 1)]\n    for u, v, w in times: g[u].append((v, w))\n    dist = [float("inf")] * (n + 1)\n    dist[k] = 0\n    h = [(0, k)]\n    while h:\n        d, u = heapq.heappop(h)\n        if d > dist[u]: continue\n        for v, w in g[u]:\n            if d + w < dist[v]:\n                dist[v] = d + w\n                heapq.heappush(h, (dist[v], v))\n    ans = max(dist[1:])\n    return -1 if ans == float("inf") else ans\n',
        js: 'function networkDelayTime(times, n, k) {\n  const g = Array.from({ length: n + 1 }, () => []);\n  for (const [u, v, w] of times) g[u].push([v, w]);\n  const dist = new Array(n + 1).fill(Infinity);\n  dist[k] = 0;\n  const vis = new Array(n + 1).fill(false);\n  for (let step = 0; step < n; step++) {\n    let u = -1;\n    for (let i = 1; i <= n; i++) if (!vis[i] && (u === -1 || dist[i] < dist[u])) u = i;\n    if (u === -1 || dist[u] === Infinity) break;\n    vis[u] = true;\n    for (const [v, w] of g[u]) if (dist[u] + w < dist[v]) dist[v] = dist[u] + w;\n  }\n  const ans = Math.max(...dist.slice(1));\n  return ans === Infinity ? -1 : ans;\n}\n',
      },
      tests: [
        { input: [[[2, 1, 1], [2, 3, 1], [3, 4, 1]], 4, 2], expected: 2 },
        { input: [[[1, 2, 1]], 2, 1], expected: 1 },
        { input: [[[1, 2, 1]], 2, 2], expected: -1 },
      ],
    },
    homework: {
      title: 'Network Delay Time',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/network-delay-time/',
    },
    miniQuiz: [
      {
        id: 'dsa-d58-q1',
        question: 'Why does Dijkstra’s algorithm fail if the graph contains negative-weight edges?',
        options: [
          'Once a vertex is popped and finalized as "shortest", a later negative edge could offer an even shorter path',
          'Heaps cannot store negative numbers',
          'Adjacency lists forbid negative weights',
          'Because `dist[k]` becomes negative',
        ],
        correctIndex: 0,
        explanation: 'Dijkstra assumes path lengths never shrink when extending edges; negative weights break that monotonicity.',
      },
      {
        id: 'dsa-d58-q2',
        question: 'What does `if d > dist[u]: continue` do when popping `(d, u)` from the heap?',
        options: [
          'Skips outdated heap entries for `u` after a shorter path to `u` was already processed',
          'Skips disconnected vertices',
          'Stops the entire algorithm early',
          'Resets `dist[u]` to infinity',
        ],
        correctIndex: 0,
        explanation: 'Since lazy deletion leaves older larger-distance tuples in `heapq`, ignoring stale tuples keeps runtime O(E log V).',
      },
    ],
  },
  {
    id: 'dsa-day-59',
    number: 59,
    title: 'Shortest Path - Bellman-Ford',
    stage: 'Phase 9: Graphs',
    duration: '30 min',
    summary: 'Relax edges iteratively with Bellman-Ford to support negative weights, detect negative cycles, and cap path length at K stops.',
    keyPoints: [
      'Relaxing all `E` edges up to `V - 1` times in O(V * E)',
      'Using a snapshot copy `new_dist = dist[:]` per round when bounding edges to `k + 1` stops',
      'Running an extra `V`-th pass detects negative-weight cycles',
      'Tradeoff vs Dijkstra: handles negative edges and hop-limited shortest paths',
    ],
    codeSnippet: {
      label: 'Day 59 · Cheapest Flights Within K Stops',
      code: `def find_cheapest_price(n, flights, src, dst, k):
    dist = [float('inf')] * n
    dist[src] = 0
    for _ in range(k + 1):
        new_dist = dist[:]
        for u, v, price in flights:
            if dist[u] != float('inf') and dist[u] + price < new_dist[v]:
                new_dist[v] = dist[u] + price
        dist = new_dist
    return dist[dst] if dist[dst] != float('inf') else -1`,
    },
    practice: {
      title: 'Cheapest Flights Within K Stops',
      prompt: 'Given `n` cities, `flights` (`[from, to, price]`), `src`, `dst`, and max stops `k`, return the cheapest price with at most `k` stops (or `-1`).',
      example: 'find_cheapest_price(4, [[0,1,100],[1,2,100],[2,0,100],[1,3,600],[2,3,200]], 0, 3, 1) -> 700',
      fn: { py: 'find_cheapest_price', js: 'findCheapestPrice' },
      starter: {
        py: 'def find_cheapest_price(n, flights, src, dst, k):\n    # Bellman-Ford limited to k + 1 relaxations\n    pass\n',
        js: 'function findCheapestPrice(n, flights, src, dst, k) {\n  // Bellman-Ford limited to k + 1 relaxations\n}\n',
      },
      solution: {
        py: 'def find_cheapest_price(n, flights, src, dst, k):\n    dist = [float("inf")] * n\n    dist[src] = 0\n    for _ in range(k + 1):\n        nxt = dist[:]\n        for u, v, p in flights:\n            if dist[u] + p < nxt[v]:\n                nxt[v] = dist[u] + p\n        dist = nxt\n    return -1 if dist[dst] == float("inf") else dist[dst]\n',
        js: 'function findCheapestPrice(n, flights, src, dst, k) {\n  let dist = new Array(n).fill(Infinity);\n  dist[src] = 0;\n  for (let i = 0; i <= k; i++) {\n    const nxt = dist.slice();\n    for (const [u, v, p] of flights) {\n      if (dist[u] !== Infinity && dist[u] + p < nxt[v]) nxt[v] = dist[u] + p;\n    }\n    dist = nxt;\n  }\n  return dist[dst] === Infinity ? -1 : dist[dst];\n}\n',
      },
      tests: [
        { input: [4, [[0, 1, 100], [1, 2, 100], [2, 0, 100], [1, 3, 600], [2, 3, 200]], 0, 3, 1], expected: 700 },
        { input: [3, [[0, 1, 100], [1, 2, 100], [0, 2, 500]], 0, 2, 1], expected: 200 },
        { input: [3, [[0, 1, 100], [1, 2, 100], [0, 2, 500]], 0, 2, 0], expected: 500 },
      ],
    },
    homework: {
      title: 'Cheapest Flights Within K Stops',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/cheapest-flights-within-k-stops/',
    },
    miniQuiz: [
      {
        id: 'dsa-d59-q1',
        question: 'In `find_cheapest_price`, why MUST we read from `dist[u]` and write to `new_dist[v]` during each iteration?',
        options: [
          'So edges relaxed earlier in the same loop don’t cascade multiple hops within a single stop budget step',
          'To sort `flights` by price',
          'Because `dist` is immutable',
          'To skip `src`',
        ],
        correctIndex: 0,
        explanation: 'Writing to a separate array `new_dist` ensures round `i` strictly considers paths of length <= `i` edges.',
      },
      {
        id: 'dsa-d59-q2',
        question: 'With at most `k` intermediate stops between `src` and `dst`, how many edges can the flight path contain?',
        options: ['`k`', '`k + 1`', '`k - 1`', '`2k`'],
        correctIndex: 1,
        explanation: '`k` intermediate cities require `k + 1` flight segments (edges).',
      },
    ],
  },
  {
    id: 'dsa-day-60',
    number: 60,
    title: 'Shortest Path - Floyd-Warshall',
    stage: 'Phase 9: Graphs',
    duration: '30 min',
    summary: 'Compute All-Pairs Shortest Paths across small dense graphs in O(V^3) time using intermediate-vertex DP.',
    keyPoints: [
      'DP state: shortest path between `i` and `j` using intermediate nodes `{0..k}`',
      'Loop order invariant: `k` MUST be the outermost loop',
      'Diagonal `dist[i][i] < 0` detects negative cycles',
      'O(V^3) time and O(V^2) space',
    ],
    codeSnippet: {
      label: 'Day 60 · Floyd-Warshall All-Pairs Shortest Path',
      code: `for k in range(n):
    for i in range(n):
        for j in range(n):
            dist[i][j] = min(dist[i][j], dist[i][k] + dist[k][j])`,
    },
    practice: {
      title: 'Find the City Within Threshold Distance',
      prompt: 'Given `n` cities, undirected weighted `edges` (`[u, v, w]`), and `distance_threshold`, return the city with the fewest reachable cities within `distance_threshold` (breaking ties by largest city ID).',
      example: 'find_the_city(4, [[0,1,3],[1,2,1],[1,3,4],[2,3,1]], 4) -> 3',
      fn: { py: 'find_the_city', js: 'findTheCity' },
      starter: {
        py: 'def find_the_city(n, edges, distance_threshold):\n    # Floyd-Warshall all-pairs shortest path\n    pass\n',
        js: 'function findTheCity(n, edges, distanceThreshold) {\n  // Floyd-Warshall all-pairs shortest path\n}\n',
      },
      solution: {
        py: 'def find_the_city(n, edges, distance_threshold):\n    dist = [[float("inf")] * n for _ in range(n)]\n    for i in range(n): dist[i][i] = 0\n    for u, v, w in edges: dist[u][v] = dist[v][u] = w\n    for k in range(n):\n        for i in range(n):\n            for j in range(n):\n                if dist[i][k] + dist[k][j] < dist[i][j]:\n                    dist[i][j] = dist[i][k] + dist[k][j]\n    best_cnt, ans = n + 1, -1\n    for i in range(n):\n        cnt = sum(1 for j in range(n) if i != j and dist[i][j] <= distance_threshold)\n        if cnt <= best_cnt:\n            best_cnt, ans = cnt, i\n    return ans\n',
        js: 'function findTheCity(n, edges, distanceThreshold) {\n  const dist = Array.from({ length: n }, () => new Array(n).fill(Infinity));\n  for (let i = 0; i < n; i++) dist[i][i] = 0;\n  for (const [u, v, w] of edges) { dist[u][v] = w; dist[v][u] = w; }\n  for (let k = 0; k < n; k++) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++)\n    if (dist[i][k] + dist[k][j] < dist[i][j]) dist[i][j] = dist[i][k] + dist[k][j];\n  let best = n + 1, ans = -1;\n  for (let i = 0; i < n; i++) {\n    let cnt = 0;\n    for (let j = 0; j < n; j++) if (i !== j && dist[i][j] <= distanceThreshold) cnt++;\n    if (cnt <= best) { best = cnt; ans = i; }\n  }\n  return ans;\n}\n',
      },
      tests: [
        { input: [4, [[0, 1, 3], [1, 2, 1], [1, 3, 4], [2, 3, 1]], 4], expected: 3 },
        { input: [5, [[0, 1, 2], [0, 4, 8], [1, 2, 3], [1, 4, 2], [2, 3, 1], [3, 4, 1]], 2], expected: 0 },
        { input: [2, [[0, 1, 10]], 5], expected: 1 },
      ],
    },
    homework: {
      title: 'Find the City With the Smallest Number of Neighbors at a Threshold Distance',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/find-the-city-with-the-smallest-number-of-neighbors-at-a-threshold-distance/',
    },
    miniQuiz: [
      {
        id: 'dsa-d60-q1',
        question: 'In Floyd-Warshall, why MUST the intermediate node `k` loop be the outermost of the three loops?',
        options: [
          'Because stage `k` transitions depend on `dist[i][k]` and `dist[k][j]` already having considered intermediate nodes `{0..k-1}`',
          'Because `i` and `j` must be prime',
          'To save memory from O(V^3) to O(V)',
          'Because Python only optimizes outer `k` loops',
        ],
        correctIndex: 0,
        explanation: 'Floyd-Warshall builds shortest paths inductively over allowed intermediate sets `{0..k}`; putting `k` inside breaks the DP invariant.',
      },
      {
        id: 'dsa-d60-q2',
        question: 'What is the maximum `n` typically practical for an O(n^3) Floyd-Warshall solution under a 1-second limit?',
        options: ['`n <= 10^6`', '`n <= 400–500`', '`n <= 50,000`', '`n <= 10^9`'],
        correctIndex: 1,
        explanation: '`500^3 = 1.25 * 10^8` simple operations, which sits near the practical ceiling for O(V^3).',
      },
    ],
  },
  {
    id: 'dsa-day-61',
    number: 61,
    title: 'Strongly Connected Components',
    stage: 'Phase 9: Graphs',
    duration: '30 min',
    summary: 'Understand Strongly Connected Components (Kosaraju & Tarjan) and apply Tarjan’s discovery/low-link DFS to find Bridges.',
    keyPoints: [
      'SCC definition: every vertex is mutually reachable inside the component',
      'Kosaraju’s two-DFS algorithm (finish order + transposed graph)',
      'Tarjan’s `disc[u]` (discovery time) and `low[u]` (earliest reachable ancestor)',
      'Bridge condition: `low[neighbor] > disc[node]`',
    ],
    codeSnippet: {
      label: 'Day 61 · Tarjan’s Bridge Finding',
      code: `if not visited[nb]:
    dfs(nb, node)
    low[node] = min(low[node], low[nb])
    if low[nb] > disc[node]:
        bridges.append([node, nb])
elif nb != parent:
    low[node] = min(low[node], disc[nb])`,
    },
    practice: {
      title: 'Critical Connections in a Network',
      prompt: 'Given `n` servers and undirected `connections`, find all critical edges (bridges) whose removal disconnects the network. Return sorted `[min(u,v), max(u,v)]` pairs.',
      example: 'critical_connections(4, [[0,1],[1,2],[2,0],[1,3]]) -> [[1, 3]]',
      fn: { py: 'critical_connections', js: 'criticalConnections' },
      starter: {
        py: 'def critical_connections(n, connections):\n    # Tarjan bridge-finding DFS\n    pass\n',
        js: 'function criticalConnections(n, connections) {\n  // Tarjan bridge-finding DFS\n}\n',
      },
      solution: {
        py: 'def critical_connections(n, connections):\n    g = [[] for _ in range(n)]\n    for u, v in connections:\n        g[u].append(v); g[v].append(u)\n    disc, low, vis = [0] * n, [0] * n, [False] * n\n    t = [0]\n    bridges = []\n    def dfs(u, p):\n        vis[u] = True; t[0] += 1\n        disc[u] = low[u] = t[0]\n        for v in g[u]:\n            if not vis[v]:\n                dfs(v, u)\n                low[u] = min(low[u], low[v])\n                if low[v] > disc[u]:\n                    bridges.append(sorted([u, v]))\n            elif v != p:\n                low[u] = min(low[u], disc[v])\n    dfs(0, -1)\n    return sorted(bridges)\n',
        js: 'function criticalConnections(n, connections) {\n  const g = Array.from({ length: n }, () => []);\n  for (const [u, v] of connections) { g[u].push(v); g[v].push(u); }\n  const disc = new Array(n).fill(0), low = new Array(n).fill(0), vis = new Array(n).fill(false), bridges = [];\n  let timer = 0;\n  function dfs(u, p) {\n    vis[u] = true; disc[u] = low[u] = ++timer;\n    for (const v of g[u]) {\n      if (!vis[v]) {\n        dfs(v, u); low[u] = Math.min(low[u], low[v]);\n        if (low[v] > disc[u]) bridges.push(u < v ? [u, v] : [v, u]);\n      } else if (v !== p) low[u] = Math.min(low[u], disc[v]);\n    }\n  }\n  dfs(0, -1);\n  return bridges.sort((a, b) => a[0] - b[0] || a[1] - b[1]);\n}\n',
      },
      tests: [
        { input: [4, [[0, 1], [1, 2], [2, 0], [1, 3]]], expected: [[1, 3]] },
        { input: [2, [[0, 1]]], expected: [[0, 1]] },
        { input: [3, [[0, 1], [1, 2], [2, 0]]], expected: [] },
      ],
    },
    homework: {
      title: 'Critical Connections in a Network',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/critical-connections-in-a-network/',
    },
    miniQuiz: [
      {
        id: 'dsa-d61-q1',
        question: 'In Tarjan’s bridge algorithm, what does `low[v] > disc[u]` prove about edge `(u, v)`?',
        options: [
          'No node in `v`’s DFS subtree has a back-edge reaching `u` or an ancestor of `u`, so `(u, v)` is a bridge',
          '`u` and `v` belong to a triangle',
          '`v` is the root of the graph',
          'The graph is disconnected already',
        ],
        correctIndex: 0,
        explanation: 'Because `v`’s subtree cannot climb back above edge `(u, v)`, removing `(u, v)` splits the component.',
      },
      {
        id: 'dsa-d61-q2',
        question: 'Why does `elif v != p:` update `low[u] = min(low[u], disc[v])` instead of `min(low[u], low[v])`?',
        options: [
          'Using `disc[v]` accurately bounds back-edge reachability (crucial especially for articulation points)',
          'Because `low[v]` is always 0',
          'To avoid dividing by zero',
          'Because `p` is negative',
        ],
        correctIndex: 0,
        explanation: 'Using `disc[v]` across a single back-edge avoids falsely propagating ancestor shortcuts past an articulation vertex.',
      },
    ],
  },
  {
    id: 'dsa-day-62',
    number: 62,
    title: 'Bridges & Articulation Points',
    stage: 'Phase 9: Graphs',
    duration: '30 min',
    summary: 'Identify Articulation Points (cut vertices) in undirected graphs using Tarjan’s root-children and `low[v] >= disc[u]` rules.',
    keyPoints: [
      'Root vertex condition: `parent == -1 and children > 1`',
      'Non-root vertex condition: `parent != -1 and low[neighbor] >= disc[node]`',
      'Difference between bridge (`>`) and articulation point (`>=`)',
      'O(V + E) single-DFS execution',
    ],
    codeSnippet: {
      label: 'Day 62 · Articulation Points',
      code: `if parent == -1 and children > 1:
    articulation_points.add(node)
if parent != -1 and low[neighbor] >= disc[node]:
    articulation_points.add(node)`,
    },
    practice: {
      title: 'Articulation Points in a Graph',
      prompt: 'Given `n` vertices (`0..n-1`) and undirected `connections`, return a sorted list of all articulation points (cut vertices).',
      example: 'articulation_points(5, [[0,1],[1,2],[2,0],[1,3],[3,4]]) -> [1, 3]',
      fn: { py: 'articulation_points', js: 'articulationPoints' },
      starter: {
        py: 'def articulation_points(n, connections):\n    # Tarjan cut-vertex DFS\n    pass\n',
        js: 'function articulationPoints(n, connections) {\n  // Tarjan cut-vertex DFS\n}\n',
      },
      solution: {
        py: 'def articulation_points(n, connections):\n    g = [[] for _ in range(n)]\n    for u, v in connections:\n        g[u].append(v); g[v].append(u)\n    disc, low, vis = [0] * n, [0] * n, [False] * n\n    aps, t = set(), [0]\n    def dfs(u, p):\n        vis[u] = True; t[0] += 1\n        disc[u] = low[u] = t[0]\n        children = 0\n        for v in g[u]:\n            if not vis[v]:\n                children += 1\n                dfs(v, u)\n                low[u] = min(low[u], low[v])\n                if p == -1 and children > 1: aps.add(u)\n                if p != -1 and low[v] >= disc[u]: aps.add(u)\n            elif v != p:\n                low[u] = min(low[u], disc[v])\n    for i in range(n):\n        if not vis[i]: dfs(i, -1)\n    return sorted(aps)\n',
        js: 'function articulationPoints(n, connections) {\n  const g = Array.from({ length: n }, () => []);\n  for (const [u, v] of connections) { g[u].push(v); g[v].push(u); }\n  const disc = new Array(n).fill(0), low = new Array(n).fill(0), vis = new Array(n).fill(false), aps = new Set();\n  let timer = 0;\n  function dfs(u, p) {\n    vis[u] = true; disc[u] = low[u] = ++timer;\n    let children = 0;\n    for (const v of g[u]) {\n      if (!vis[v]) {\n        children++; dfs(v, u); low[u] = Math.min(low[u], low[v]);\n        if (p === -1 && children > 1) aps.add(u);\n        if (p !== -1 && low[v] >= disc[u]) aps.add(u);\n      } else if (v !== p) low[u] = Math.min(low[u], disc[v]);\n    }\n  }\n  for (let i = 0; i < n; i++) if (!vis[i]) dfs(i, -1);\n  return Array.from(aps).sort((a, b) => a - b);\n}\n',
      },
      tests: [
        { input: [5, [[0, 1], [1, 2], [2, 0], [1, 3], [3, 4]]], expected: [1, 3] },
        { input: [6, [[0, 1], [1, 2], [2, 0], [1, 3], [3, 4], [4, 5], [5, 3]]], expected: [1, 3] },
        { input: [3, [[0, 1], [1, 2], [2, 0]]], expected: [] },
      ],
    },
    homework: {
      title: 'Articulation Points in a Graph',
      platform: 'GeeksforGeeks',
      url: 'https://practice.geeksforgeeks.org/problems/articulation-point-1/1',
    },
    phaseQuiz: {
      slug: 'dsa-phase-7-9',
      label: 'Phase 7–9 Checkpoint Quiz',
    },
    miniQuiz: [
      {
        id: 'dsa-d62-q1',
        question: 'Why does the DFS root (`parent == -1`) require `children > 1` (not `low[v] >= disc[root]`) to be an articulation point?',
        options: [
          'Every child `v` has `low[v] >= disc[root] == 1` trivially; the root only disconnects the graph if it has 2+ independent DFS subtrees',
          'Because the root has `disc == 0`',
          'Because root nodes have no edges',
          'To skip isolated nodes',
        ],
        correctIndex: 0,
        explanation: 'Nothing precedes the root in DFS, so `low[v] >= disc[root]` is always true—multiple DFS tree children prove removing the root separates subtrees.',
      },
      {
        id: 'dsa-d62-q2',
        question: 'Why does articulation point use `>=` (`low[v] >= disc[u]`) whereas bridge uses `>` (`low[v] > disc[u]`)?',
        options: [
          'If `v` can only climb back up to `u` itself, removing vertex `u` still disconnects `v`, whereas removing edge `(u, v)` alone wouldn’t if `v` had another path to `u`',
          'They are identical conditions',
          '`>` only works for directed graphs',
          'To avoid counting leaf nodes',
        ],
        correctIndex: 0,
        explanation: 'Reaching `u` via a back-edge doesn’t save `v` when `u` itself is deleted, so `low[v] == disc[u]` makes `u` an articulation point.',
      },
    ],
  },
];
