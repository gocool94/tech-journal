import type { DsaDayLabMeta } from './labTypes';

export const labPart2: DsaDayLabMeta[] = [
  // ================= PHASE 7: Trees (Days 36-45) =================
  {
    day: 36,
    visualKind: 'tree-dfs',
    defaultInput: '[3, 9, 20, null, null, 15, 7]',
    constraints: '0 <= nodes <= 10^4, -100 <= Node.val <= 100',
    patternDetector: {
      question: 'Which pattern computes the maximum depth of a binary tree cleanly from subtree results?',
      options: [
        'Bottom-up recursive DFS combining 1 + max(left_depth, right_depth)',
        'Greedy choice picking whichever child has a larger node value',
        'Sorting level-order array values and counting unique elements',
        'Two pointers scanning from the leftmost leaf to the rightmost leaf',
      ],
      correctIndex: 0,
      targetComplexity: 'O(n) time, O(h) recursion stack space',
      invariant: 'max_depth(node) equals 0 for null, else 1 + max(max_depth(left), max_depth(right)).',
    },
    bugHunt: {
      title: 'Missing +1 for Current Node in Max Depth',
      buggyCode: `def max_depth(root):
    if not root:
        return 0
    left_d = max_depth(root.left)
    right_d = max_depth(root.right)
    if left_d > right_d:
        return left_d
    return right_d`,
      bugLine: 7,
      hint: 'Each non-null node adds one level on top of its deeper subtree.',
      fixSummary: 'Return `1 + max(left_d, right_d)` so every node contributes 1 to the tree height.',
    },
    parsons: {
      prompt: 'Order the recursive DFS steps for `max_depth(root)`:',
      orderedLines: [
        'def max_depth(root):',
        '    if not root:',
        '        return 0',
        '    left_h = max_depth(root.left)',
        '    right_h = max_depth(root.right)',
        '    return 1 + max(left_h, right_h)',
      ],
    },
    tradeoffs: {
      bruteForce: 'Enumerating every root-to-leaf path explicitly with path arrays wastes O(n * h) space.',
      optimal: 'Recursive DFS (or iterative BFS) visits each node once in O(n) time and O(h) stack (or O(w) queue) space.',
      edgeCases: [
        'Empty tree (`root is None` or `[]`) -> depth 0',
        'Single-node tree -> depth 1',
        'Completely skewed linked-list tree -> O(n) recursion depth',
      ],
      interviewScript: 'By definition, an empty tree has depth 0, and any non-null node adds 1 to the maximum depth of its left and right subtrees, giving O(n) time and O(h) stack space.',
    },
    productionUseCase: {
      system: 'DOM & AST Nesting Limits',
      detail: 'Browser layout engines and compilers compute AST/DOM depth to enforce recursion and stack-overflow safety bounds.',
    },
  },
  {
    day: 37,
    visualKind: 'tree-dfs',
    defaultInput: '[3, 9, 20, null, null, 15, 7]',
    constraints: '0 <= nodes <= 100, -100 <= Node.val <= 100',
    patternDetector: {
      question: 'How do you simulate recursive Inorder (Left -> Root -> Right) traversal iteratively without modifying tree pointers?',
      options: [
        'Use a FIFO queue and push right child before left child',
        'Use an explicit stack: push the full left spine, pop to visit, then step to node.right',
        'Use two heaps to sort values as nodes are discovered',
        'Store parent pointers in a hash set and walk backward',
      ],
      correctIndex: 1,
      targetComplexity: 'O(n) time, O(h) stack space',
      invariant: 'Every node on the stack has had its left subtree queued/processed and waits to emit itself before exploring its right subtree.',
    },
    bugHunt: {
      title: 'Prematurely Overwriting Current Before Popping Stack',
      buggyCode: `def inorder_iterative(root):
    res, stack, cur = [], [], root
    while cur or stack:
        while cur:
            stack.append(cur)
            cur = cur.left
        cur = stack.pop()
        res.append(cur.val)
        cur = cur.left
    return res`,
      bugLine: 9,
      hint: 'After visiting the popped node, which subtree remains unvisited?',
      fixSummary: 'Advance `cur = cur.right` instead of `cur.left` after appending `cur.val` so the right subtree is explored next.',
    },
    parsons: {
      prompt: 'Arrange the iterative Inorder traversal steps:',
      orderedLines: [
        'while cur or stack:',
        '    while cur:',
        '        stack.append(cur)',
        '        cur = cur.left',
        '    cur = stack.pop()',
        '    res.append(cur.val); cur = cur.right',
      ],
    },
    tradeoffs: {
      bruteForce: 'Collecting all nodes and sorting breaks structural order for general non-BST binary trees.',
      optimal: 'Iterative stack (or Morris threaded traversal in O(1) space) visits each node in O(n) time.',
      edgeCases: [
        'Empty tree -> []',
        'Right-skewed chain -> stack never grows beyond 1',
        'Left-skewed chain -> stack reaches depth n',
      ],
      interviewScript: 'I push nodes onto a stack while walking left until hitting null, then pop one node, record its value, and pivot to its right child—mirroring the call stack in O(n) time and O(h) space.',
    },
    productionUseCase: {
      system: 'Expression Tree & SQL Plan Formatting',
      detail: 'Compilers emit infix arithmetic expressions and query optimizers serialize operator trees via inorder and postorder traversals.',
    },
  },
  {
    day: 38,
    visualKind: 'queue-bfs',
    defaultInput: '[3, 9, 20, null, null, 15, 7]',
    constraints: '0 <= nodes <= 2000, -1000 <= Node.val <= 1000',
    patternDetector: {
      question: 'In BFS level-order traversal, how do you group nodes cleanly into separate lists per depth level?',
      options: [
        'Sort the queue after every pop',
        'Use a LIFO stack instead of a queue',
        'Snapshot `level_size = len(queue)` at the start of each outer loop iteration',
        'Check if `node.val` increased compared to the previous node',
      ],
      correctIndex: 2,
      targetComplexity: 'O(n) time, O(w) queue space (w = max width)',
      invariant: 'At the top of the `while queue` loop, `queue` holds all nodes of exactly one depth level in left-to-right order.',
    },
    bugHunt: {
      title: 'Mixing Levels by Not Snapshotting Queue Length',
      buggyCode: `def level_order(root):
    res, q = [], deque([root]) if root else deque()
    while q:
        level = []
        while q:
            node = q.popleft(); level.append(node.val)
            if node.left: q.append(node.left)
            if node.right: q.append(node.right)
        res.append(level)
    return res`,
      bugLine: 5,
      hint: 'Draining `while q:` inside the outer loop mixes newly added children into the current level.',
      fixSummary: 'Replace the inner `while q:` with `for _ in range(len(q)):` so only the current level’s nodes are popped.',
    },
    parsons: {
      prompt: 'Order the BFS level-order grouping logic:',
      orderedLines: [
        'res, q = [], deque([root])',
        'while q:',
        '    level = []',
        '    for _ in range(len(q)):',
        '        node = q.popleft(); level.append(node.val)',
        '    res.append(level)',
      ],
    },
    tradeoffs: {
      bruteForce: 'DFS with a depth map works in O(n) time, though BFS directly models wave-by-wave expansion without recursion depth limits.',
      optimal: 'Deque-based BFS visits every node once in O(n) time and O(w) space.',
      edgeCases: [
        'Null root -> []',
        'Single root node -> [[val]]',
        'Unbalanced tree with sparse bottom levels',
      ],
      interviewScript: 'Using a FIFO deque, I snapshot `len(q)` at the start of each iteration to pop exactly one depth level before moving to the next, yielding O(n) time and O(n) worst-case width space.',
    },
    productionUseCase: {
      system: 'Org-Chart & Dependency Tier Rendering',
      detail: 'HR hierarchy viewers and UI component trees render nodes tier-by-tier from root to leaves using level-order traversal.',
    },
  },
  {
    day: 39,
    visualKind: 'tree-dfs',
    defaultInput: '[4, 2, 7, 1, 3] | 5',
    constraints: '0 <= nodes <= 10^4, unique values, -10^8 <= val <= 10^8',
    patternDetector: {
      question: 'Where does a new unique value attach when inserting into an unbalanced Binary Search Tree?',
      options: [
        'Always at the root after shifting existing nodes down',
        'In the middle of the tree to keep heights equal',
        'Inside a sorted array that replaces the tree',
        'As a new leaf at the null child pointer reached by binary comparisons',
      ],
      correctIndex: 3,
      targetComplexity: 'O(h) time (O(log n) balanced, O(n) skewed), O(h) or O(1) space',
      invariant: 'At every step, `val < node.val` routes left and `val > node.val` routes right, preserving the BST ordering invariant.',
    },
    bugHunt: {
      title: 'Discarding Newly Created Leaf Link on BST Insert',
      buggyCode: `def insert_bst(root, val):
    if not root:
        return TreeNode(val)
    if val < root.val:
        insert_bst(root.left, val)
    else:
        insert_bst(root.right, val)
    return root`,
      bugLine: 5,
      hint: 'When `root.left` is None, the recursive call returns the new `TreeNode(val)`—where is it saved?',
      fixSummary: 'Assign the returned child back: `root.left = insert_bst(root.left, val)` (and similarly `root.right = ...`).',
    },
    parsons: {
      prompt: 'Order the recursive BST insertion steps:',
      orderedLines: [
        'def insert_bst(root, val):',
        '    if not root: return TreeNode(val)',
        '    if val < root.val:',
        '        root.left = insert_bst(root.left, val)',
        '    else: root.right = insert_bst(root.right, val)',
        '    return root',
      ],
    },
    tradeoffs: {
      bruteForce: 'Collecting all keys into an array, appending `val`, and rebuilding takes O(n) time.',
      optimal: 'Walking a single root-to-leaf path inserts in O(h) time and O(1) iterative space.',
      edgeCases: [
        'Empty BST (`root is None`) -> new node becomes root',
        'Inserting smallest or largest key -> attaches at extreme left/right leaf',
        'Sorted input sequence -> degrades BST height to O(n)',
      ],
      interviewScript: 'I compare `val` against `root.val` to walk left or right until reaching a `None` slot, attach `TreeNode(val)`, and return `root` in O(h) time.',
    },
    productionUseCase: {
      system: 'In-Memory Ordered Symbol Tables',
      detail: 'Compiler symbol tables and range-indexed caches maintain ordered keys using binary search tree structures.',
    },
  },
  {
    day: 40,
    visualKind: 'tree-dfs',
    defaultInput: '[5, 1, 4, null, null, 3, 6]',
    constraints: '1 <= nodes <= 10^4, -2^31 <= Node.val <= 2^31 - 1',
    patternDetector: {
      question: 'Why is checking only `node.left.val < node.val < node.right.val` insufficient to validate a BST?',
      options: [
        'A node deep inside the right subtree could still be smaller than an ancestor above it',
        'It fails to handle single-node trees',
        'It runs in O(n^2) time',
        'Python cannot compare negative numbers inside recursion',
      ],
      correctIndex: 0,
      targetComplexity: 'O(n) time, O(h) space',
      invariant: 'Every node must satisfy strict bounds `lo < node.val < hi` inherited from all ancestors.',
    },
    bugHunt: {
      title: 'Non-Strict Bound Allowing Duplicate Keys in BST',
      buggyCode: `def is_valid_bst(root):
    def check(node, lo, hi):
        if not node:
            return True
        if node.val < lo or node.val > hi:
            return False
        return (check(node.left, lo, node.val) and
                check(node.right, node.val, hi))
    return check(root, float('-inf'), float('inf'))`,
      bugLine: 5,
      hint: 'In a strict BST, can a child equal its parent’s value (`node.val == lo` or `node.val == hi`)?',
      fixSummary: 'Use strict inequalities: `if not (lo < node.val < hi): return False` (i.e., `<= lo or >= hi`).',
    },
    parsons: {
      prompt: 'Order the bounded-range BST validator:',
      orderedLines: [
        'def check(node, lo, hi):',
        '    if not node: return True',
        '    if not (lo < node.val < hi):',
        '        return False',
        '    return check(node.left, lo, node.val) and check(node.right, node.val, hi)',
      ],
    },
    tradeoffs: {
      bruteForce: 'Checking min(right_subtree) and max(left_subtree) at each node costs O(n^2) on skewed trees.',
      optimal: 'Passing `(lo, hi)` bounds top-down (or verifying strictly increasing inorder values) validates in O(n) time and O(h) space.',
      edgeCases: [
        'Node value equal to `INT_MIN` or `INT_MAX` -> use `float("-inf")` / `float("inf")`',
        'Duplicate values (`[2, 2, 2]`) -> invalid strict BST',
        'Deep right-left violation (`[5, 4, 6, null, null, 3, 7]`)',
      ],
      interviewScript: 'Local parent-child comparisons miss ancestor constraints, so I pass global `(lo, hi)` bounds down recursion: going left tightens `hi = node.val` and going right tightens `lo = node.val`.',
    },
    productionUseCase: {
      system: 'Database B-Tree Integrity Checks',
      detail: 'Storage engines run range-bound invariant verifiers during fsck/recovery to confirm index pages obey global key ordering.',
    },
  },
  {
    day: 41,
    visualKind: 'tree-dfs',
    defaultInput: '[6, 2, 8, 0, 4, 7, 9, null, null, 3, 5]',
    constraints: '2 <= nodes <= 10^5, unique Node.val, p != q both exist in BST',
    patternDetector: {
      question: 'How does the BST ordering property locate the Lowest Common Ancestor of `p` and `q` in O(1) extra space?',
      options: [
        'Build root-to-p and root-to-q path lists and compare them',
        'Walk down from root: go left if both < root, right if both > root, otherwise root is the split point',
        'Run BFS and return the last visited node',
        'Sort all tree values and take the median',
      ],
      correctIndex: 1,
      targetComplexity: 'O(h) time, O(1) iterative space',
      invariant: 'The LCA is the first node from the root where `p` and `q` do not fall on the same side (including equality with `cur`).',
    },
    bugHunt: {
      title: 'Wrong Comparison Direction in BST LCA Walk',
      buggyCode: `def lca_bst(root, p, q):
    cur = root
    while cur:
        if p < cur.val and q < cur.val:
            cur = cur.right
        elif p > cur.val and q > cur.val:
            cur = cur.right
        else:
            return cur.val
    return -1`,
      bugLine: 5,
      hint: 'When both `p` and `q` are smaller than `cur.val`, which subtree contains them?',
      fixSummary: 'Move left when both targets are smaller: `cur = cur.left`.',
    },
    parsons: {
      prompt: 'Arrange the iterative BST LCA steps:',
      orderedLines: [
        'cur = root',
        'while cur:',
        '    if p < cur.val and q < cur.val: cur = cur.left',
        '    elif p > cur.val and q > cur.val: cur = cur.right',
        '    else: return cur.val',
      ],
    },
    tradeoffs: {
      bruteForce: 'Storing ancestor paths for `p` and `q` takes O(n) space and works even without BST ordering.',
      optimal: 'Exploiting BST split bounds finds LCA iteratively in O(h) time and O(1) space.',
      edgeCases: [
        'One target (`p`) is an ancestor of the other (`q`) -> returns `p`',
        'Skewed BST -> O(n) worst-case steps',
        'Targets in opposite order (`p > q` vs `p < q`) -> handled symmetrically',
      ],
      interviewScript: 'In a BST, as long as both `p` and `q` are strictly smaller or both strictly larger than `cur`, the LCA must lie in that subtree. The moment they split or one equals `cur`, `cur` is the LCA.',
    },
    productionUseCase: {
      system: 'Git Merge-Base & Permission Inheritance',
      detail: 'Hierarchical RBAC trees and version-control DAGs find common ancestors to compute effective permissions or merge bases.',
    },
  },
  {
    day: 42,
    visualKind: 'tree-dfs',
    defaultInput: '[-10, -3, 0, 5, 9]',
    constraints: '0 <= nums.length <= 10^4, nums sorted strictly ascending',
    patternDetector: {
      question: 'How do you construct a height-balanced BST from a sorted array in O(n) time?',
      options: [
        'Insert elements sequentially from index 0 to n - 1',
        'Always pick the first element as root and recurse on the remainder',
        'Pick `mid = (left + right) // 2` as root and recursively build left and right subtrees with index bounds',
        'Build a heap first and convert it to a BST',
      ],
      correctIndex: 2,
      targetComplexity: 'O(n) time, O(log n) recursion stack space',
      invariant: 'Choosing the midpoint splits remaining elements into halves differing in size by at most 1, guaranteeing height-balance.',
    },
    bugHunt: {
      title: 'Infinite Recursion from Non-Shrinking Midpoint Bounds',
      buggyCode: `def build_balanced(nums):
    def helper(l, r):
        if l > r:
            return None
        mid = (l + r) // 2
        node = TreeNode(nums[mid])
        node.left = helper(l, mid)
        node.right = helper(mid + 1, r)
        return node
    return helper(0, len(nums) - 1)`,
      bugLine: 7,
      hint: '`nums[mid]` is already placed in `node`, so what happens when `l == r == mid`?',
      fixSummary: 'Exclude `mid` from the left child call: `node.left = helper(l, mid - 1)`.',
    },
    parsons: {
      prompt: 'Order the O(n) sorted-array-to-BST builder:',
      orderedLines: [
        'def helper(l, r):',
        '    if l > r: return None',
        '    mid = (l + r) // 2',
        '    root = TreeNode(nums[mid])',
        '    root.left = helper(l, mid - 1)',
        '    root.right = helper(mid + 1, r)',
      ],
    },
    tradeoffs: {
      bruteForce: 'Passing array slices `nums[:mid]` allocates O(n log n) extra memory and time.',
      optimal: 'Passing `(l, r)` index bounds builds every node once in O(n) time and O(log n) stack space.',
      edgeCases: [
        'Empty array -> None / []',
        'Even-length array (e.g. `[1, 3]`) -> either middle-left or middle-right is height-balanced',
        'Single element -> single root node',
      ],
      interviewScript: 'Selecting `mid = (l + r) // 2` as root divides the sorted range evenly so every subtree satisfies `|h(L) - h(R)| <= 1`, running in O(n) time with index bounds.',
    },
    productionUseCase: {
      system: 'Static Lookup Index Compilers',
      detail: 'Read-heavy systems bulk-load sorted keys into balanced trees or Eytzinger layouts to guarantee worst-case O(log n) queries.',
    },
  },
  {
    day: 43,
    visualKind: 'tree-dfs',
    defaultInput: '[1, 3, 5, 7, 9]',
    constraints: '1 <= nums.length <= 3 * 10^4, up to 3 * 10^4 update/sumRange calls',
    patternDetector: {
      question: 'When an array receives interleaved point updates and range-sum queries, why choose a Segment Tree?',
      options: [
        'Prefix sums take O(1) updates and O(n) queries',
        'Binary search handles dynamic range sums without preprocessing',
        'It uses O(1) memory regardless of array length',
        'It supports both point updates and arbitrary range queries in O(log n) time',
      ],
      correctIndex: 3,
      targetComplexity: 'O(n) build, O(log n) update & query, O(4n) space',
      invariant: 'Each internal segment node `tree[node]` stores the associative aggregate over `[start, end]` equal to `left_child + right_child`.',
    },
    bugHunt: {
      title: 'Missing Parent Re-Aggregation After Segment Update',
      buggyCode: `def update(tree, node, s, e, idx, val):
    if s == e:
        tree[node] = val
        return
    mid = (s + e) // 2
    if idx <= mid:
        update(tree, 2 * node + 1, s, mid, idx, val)
    else:
        update(tree, 2 * node + 2, mid + 1, e, idx, val)
    return`,
      bugLine: 10,
      hint: 'Updating a leaf changes the sums of all ancestor segments above it.',
      fixSummary: 'Recompute `tree[node] = tree[2 * node + 1] + tree[2 * node + 2]` on the way back up the recursion.',
    },
    parsons: {
      prompt: 'Order the Segment Tree range query cases:',
      orderedLines: [
        'def query(node, s, e, l, r):',
        '    if r < s or l > e: return 0',
        '    if l <= s and e <= r: return tree[node]',
        '    m = (s + e) // 2',
        '    return query(2*node+1, s, m, l, r) + query(2*node+2, m+1, e, l, r)',
      ],
    },
    tradeoffs: {
      bruteForce: 'A plain array gives O(1) updates and O(n) range sums; a prefix sum array gives O(1) range sums and O(n) updates.',
      optimal: 'A Segment Tree balances both operations at O(log n) time using `4 * n` space.',
      edgeCases: [
        'Single-element array (`n == 1`)',
        'Query range covering a single index (`l == r`)',
        'Negative values in `nums` or updates',
      ],
      interviewScript: 'A Segment Tree partitions `[0..n-1]` recursively into dyadic intervals. Each point update walks one O(log n) path, and each range query visits at most 4 nodes per level in O(log n).',
    },
    productionUseCase: {
      system: 'Real-Time Analytics & Order-Book Aggregators',
      detail: 'Time-series dashboards and financial order books use segment trees to update tick prices and query min/max/sum intervals in microseconds.',
    },
  },
  {
    day: 44,
    visualKind: 'prefix-sum',
    defaultInput: '[5, 2, 6, 1]',
    constraints: '1 <= nums.length <= 10^5, -10^4 <= nums[i] <= 10^4',
    patternDetector: {
      question: 'How does a Fenwick Tree (BIT) count smaller elements to the right in O(n log n) time?',
      options: [
        'Coordinate-compress values to 1..m, traverse right-to-left, query prefix count(rank - 1), and update(rank, +1)',
        'Run two nested loops checking `nums[j] < nums[i]`',
        'Sort the whole array first and return indices',
        'Use a queue to maintain a sliding window of size 2',
      ],
      correctIndex: 0,
      targetComplexity: 'O(n log n) time, O(n) space',
      invariant: '`bit[i]` stores the sum of frequencies over the LSB range `[i - (i & -i) + 1 .. i]`, and scanning right-to-left ensures BIT only holds elements to the right.',
    },
    bugHunt: {
      title: 'Self-Counting Bug in `count_smaller` BIT Query',
      buggyCode: `def count_smaller(nums):
    vals = sorted(set(nums))
    rank = {v: i + 1 for i, v in enumerate(vals)}
    bit = [0] * (len(vals) + 1)
    res = [0] * len(nums)
    for i in range(len(nums) - 1, -1, -1):
        r = rank[nums[i]]
        res[i] = query(bit, r)
        update(bit, r, 1)
    return res`,
      bugLine: 8,
      hint: 'We want elements STRICTLY smaller than `nums[i]`, not equal to `nums[i]`.',
      fixSummary: 'Query `query(bit, r - 1)` before `update(bit, r, 1)` so equal values already seen to the right are excluded.',
    },
    parsons: {
      prompt: 'Order the Fenwick Tree (BIT) `update` and `query` operations:',
      orderedLines: [
        'def update(bit, i, delta):',
        '    while i < len(bit):',
        '        bit[i] += delta; i += i & -i',
        'def query(bit, i):',
        '    total = 0',
        '    while i > 0: total += bit[i]; i -= i & -i',
      ],
    },
    tradeoffs: {
      bruteForce: 'Comparing every pair `(i, j)` with `j > i` takes O(n^2) time and times out for `n = 10^5`.',
      optimal: 'Coordinate compression + Fenwick Tree (or Merge Sort inversion counting) solves all counts in O(n log n) time and O(n) space.',
      edgeCases: [
        'Duplicate values (`[-1, -1]`) -> strictly smaller must return `[0, 0]`',
        'Negative numbers -> coordinate compression maps them safely to `1..m`',
        'Single element -> `[0]`',
      ],
      interviewScript: 'I coordinate-compress unique values into 1-based ranks, then sweep right-to-left: querying `BIT.query(rank - 1)` counts strictly smaller elements seen to the right in O(log n), then `BIT.update(rank, +1)` registers the current element.',
    },
    productionUseCase: {
      system: 'Streaming Rank & Percentile Trackers',
      detail: 'Telemetry systems use Fenwick trees over bucketed latencies to compute dynamic counts and quantiles with a quarter of the memory of a Segment Tree.',
    },
  },
  {
    day: 45,
    visualKind: 'tree-dfs',
    defaultInput: '[1, 2, 3, 4, 5]',
    constraints: '0 <= nodes <= 10^4, -1000 <= Node.val <= 1000',
    patternDetector: {
      question: 'Why must preorder tree serialization include explicit null sentinel markers (e.g. `"N"`)?',
      options: [
        'Because Python strings cannot hold integers without `"N"`',
        'Without null markers, different tree shapes (e.g. left-child vs right-child) produce identical preorder sequences',
        'Null markers make the serialized string shorter',
        'They convert the tree into a balanced AVL tree',
      ],
      correctIndex: 1,
      targetComplexity: 'O(n) time, O(n) space for serialize & deserialize',
      invariant: 'Consuming tokens via a shared iterator in Root -> Left -> Right order reconstructs every node and null pointer uniquely.',
    },
    bugHunt: {
      title: 'Local Index Reset Bug in Preorder Deserialization',
      buggyCode: `def deserialize(tokens):
    def build(idx):
        if idx >= len(tokens) or tokens[idx] == 'N':
            return None
        node = TreeNode(int(tokens[idx]))
        node.left = build(idx + 1)
        node.right = build(idx + 2)
        return node
    return build(0)`,
      bugLine: 7,
      hint: '`node.left` can consume many tokens, not just 1—passing `idx + 2` ignores how big the left subtree was!',
      fixSummary: 'Advance a shared cursor/iterator (`it = iter(tokens)` and `next(it)`) so `node.right` reads immediately after the entire left subtree finishes.',
    },
    parsons: {
      prompt: 'Order the preorder deserialization steps using an iterator:',
      orderedLines: [
        'it = iter(tokens)',
        'def build():',
        '    val = next(it, "N")',
        '    if val == "N": return None',
        '    node = TreeNode(int(val))',
        '    node.left = build(); node.right = build()',
      ],
    },
    tradeoffs: {
      bruteForce: 'Saving both Preorder + Inorder requires 2n tokens and breaks when duplicate node values exist.',
      optimal: 'Preorder (or BFS) with explicit `"N"` null markers works with duplicates in O(n) time and `2n + 1` tokens.',
      edgeCases: [
        'Empty tree (`["N"]`) -> None / []',
        'Duplicate node values (e.g., two nodes with value `2`)',
        'Negative multi-digit integers (`"-12"`)',
      ],
      interviewScript: 'Adding explicit `"N"` markers for every null child removes structural ambiguity even with duplicate values, allowing a single shared iterator to serialize and deserialize in O(n) time.',
    },
    productionUseCase: {
      system: 'RPC / Disk Persistence of ASTs & Decision Trees',
      detail: 'ML model exporters and distributed query planners serialize tree structures into flat token streams for network transfer and disk storage.',
    },
  },

  // ================= PHASE 8: Heaps & Priority Queues (Days 46-49) =================
  {
    day: 46,
    visualKind: 'heap',
    defaultInput: '[3, 2, 1, 5, 6, 4] | 2',
    constraints: '1 <= k <= nums.length <= 10^5, -10^4 <= nums[i] <= 10^4',
    patternDetector: {
      question: 'Why does a fixed-size MIN-heap of size `k` find the Kth LARGEST element efficiently?',
      options: [
        'A min-heap sorts the entire array in O(n)',
        'A min-heap removes duplicates automatically',
        'Keeping the top `k` largest values puts the smallest of those `k` (the Kth largest) directly at `heap[0]`',
        'Because `heapq` only accepts positive numbers in a max-heap',
      ],
      correctIndex: 2,
      targetComplexity: 'O(n log k) time, O(k) space (or O(n) avg with Quickselect)',
      invariant: 'After processing prefix `nums[:i]`, the size-`k` min-heap holds the `k` largest elements seen so far, with the `k`-th largest at index 0.',
    },
    bugHunt: {
      title: 'Evicting When Smaller Instead of Larger in K-Min-Heap',
      buggyCode: `import heapq
def find_kth_largest(nums, k):
    h = nums[:k]
    heapq.heapify(h)
    for num in nums[k:]:
        if num < h[0]:
            heapq.heapreplace(h, num)
    return h[0]`,
      bugLine: 6,
      hint: 'We want to keep the `k` LARGEST numbers in `h`, evicting `h[0]` when a BIGGER number arrives.',
      fixSummary: 'Flip the comparison to `if num > h[0]:` so larger candidates replace the smallest top-k element.',
    },
    parsons: {
      prompt: 'Order the size-`k` min-heap algorithm for `find_kth_largest`:',
      orderedLines: [
        'min_heap = nums[:k]',
        'heapq.heapify(min_heap)',
        'for num in nums[k:]:',
        '    if num > min_heap[0]:',
        '        heapq.heapreplace(min_heap, num)',
        'return min_heap[0]',
      ],
    },
    tradeoffs: {
      bruteForce: 'Sorting the full array takes O(n log n) time and O(n) space.',
      optimal: 'A size-`k` min-heap runs in O(n log k) time and O(k) space (ideal for streams); Quickselect runs in O(n) average time.',
      edgeCases: [
        '`k == 1` (array maximum) or `k == len(nums)` (array minimum)',
        'Duplicate values (`[3, 2, 3, 1, 2, 4, 5, 5, 6]`, `k = 4` -> `4`)',
        'Single-element array `[x]`, `k = 1`',
      ],
      interviewScript: 'Rather than sorting all `n` elements in O(n log n), I maintain a min-heap of size `k`. Whenever an element exceeds `heap[0]`, I replace the root, finishing in O(n log k) time and O(k) space.',
    },
    productionUseCase: {
      system: 'Leaderboard & Top-K Latency Percentiles',
      detail: 'Monitoring agents track the top `k` slowest requests across millions of events in bounded O(k) memory.',
    },
  },
  {
    day: 47,
    visualKind: 'heap',
    defaultInput: '[4, 3, 2, 5, 1] | 2',
    constraints: '1 <= words.length <= 500, 1 <= k <= unique words',
    patternDetector: {
      question: 'How do you rank words by highest frequency first, breaking ties alphabetically ascending, using Python’s min-heap `heapq`?',
      options: [
        'Push `(freq, word)` and reverse the final array',
        'Sort words alphabetically first and pop from the end',
        'Push `(word, -freq)` so words compare before frequencies',
        'Push `(-freq, word)` so `heapify` orders by descending frequency and ascending lexicographical tie-break',
      ],
      correctIndex: 3,
      targetComplexity: 'O(n + k log n) time, O(n) space',
      invariant: 'In tuple `(-freq, word)`, min-heap pops smallest `-freq` (highest `freq`) first and smallest `word` on ties.',
    },
    bugHunt: {
      title: 'Ascending Frequency Instead of Max-Frequency Heap Key',
      buggyCode: `import heapq
from collections import Counter
def top_k_words(words, k):
    counts = Counter(words)
    heap = [(freq, word) for word, freq in counts.items()]
    heapq.heapify(heap)
    res = []
    for _ in range(k):
        res.append(heapq.heappop(heap)[1])
    return res`,
      bugLine: 5,
      hint: '`heapq` is a min-heap, so `(freq, word)` pops the LEAST frequent words first.',
      fixSummary: 'Negate frequency: `heap = [(-freq, word) for word, freq in counts.items()]` so highest frequencies pop first while keeping alphabetical tie-breaking.',
    },
    parsons: {
      prompt: 'Order the `top_k_words` heapify solution:',
      orderedLines: [
        'counts = Counter(words)',
        'heap = [(-freq, word) for word, freq in counts.items()]',
        'heapq.heapify(heap)',
        'return [heapq.heappop(heap)[1] for _ in range(k)]',
      ],
    },
    tradeoffs: {
      bruteForce: 'Sorting all unique words takes O(m log m) time.',
      optimal: 'Counting in O(n), calling `heapq.heapify` in O(m), and popping `k` items runs in O(n + k log m) time.',
      edgeCases: [
        'Tied frequencies must break lexicographically ascending (`"i"` before `"love"`)',
        'All words identical (`["a", "a"]`, `k = 1`)',
        '`k == len(unique_words)`',
      ],
      interviewScript: 'I count frequencies with `Counter`, build `(-freq, word)` tuples, and run `heapify` in linear time. Popping `k` times yields the top `k` words in O(n + k log m) time with natural alphabetical tie-breaking.',
    },
    productionUseCase: {
      system: 'Search Autocomplete & Trending Hashtags',
      detail: 'Search engines rank top-K query suggestions by frequency with deterministic alphabetical tie-breaking.',
    },
  },
  {
    day: 48,
    visualKind: 'heap',
    defaultInput: '[5, 15, 1, 3] | 2',
    constraints: '1 <= stream length <= 5 * 10^4, -10^5 <= num <= 10^5',
    patternDetector: {
      question: 'Which data structure pairing supports O(log n) stream insertion and O(1) running median queries?',
      options: [
        'A max-heap for the smaller half (`lower`) and a min-heap for the larger half (`higher`)',
        'A single sorted dynamic array shifted on each insert',
        'A stack for even elements and a queue for odd elements',
        'A hash map mapping values to insertion timestamps',
      ],
      correctIndex: 0,
      targetComplexity: 'O(log n) per addNum, O(1) per findMedian, O(n) space',
      invariant: 'Every element in `lower` <= every element in `higher`, and `|len(lower) - len(higher)| <= 1`.',
    },
    bugHunt: {
      title: 'Missing Cross-Heap Order Rebalance in MedianFinder',
      buggyCode: `import heapq
def add_num(lo, hi, num):
    heapq.heappush(lo, -num)
    if len(lo) > len(hi) + 1:
        heapq.heappush(hi, -heapq.heappop(lo))
    elif len(hi) > len(lo) + 1:
        heapq.heappush(lo, -heapq.heappop(hi))`,
      bugLine: 3,
      hint: 'What if `num` is larger than `hi[0]` and `len(lo) <= len(hi)`? Pushing it only into `lo` leaves `max(lo) > min(hi)`!',
      fixSummary: 'After pushing `-num` to `lo`, check `if hi and -lo[0] > hi[0]: heapq.heappush(hi, -heapq.heappop(lo))` before rebalancing sizes.',
    },
    parsons: {
      prompt: 'Order the two-heap `add_num` steps for `stream_medians`:',
      orderedLines: [
        'heapq.heappush(lo, -x)',
        'if hi and -lo[0] > hi[0]: heapq.heappush(hi, -heapq.heappop(lo))',
        'if len(lo) > len(hi) + 1:',
        '    heapq.heappush(hi, -heapq.heappop(lo))',
        'elif len(hi) > len(lo) + 1:',
        '    heapq.heappush(lo, -heapq.heappop(hi))',
      ],
    },
    tradeoffs: {
      bruteForce: 'Re-sorting on every arrival takes O(n^2 log n) total; insertion into a sorted list takes O(n^2) shifts.',
      optimal: 'Two balanced heaps process `n` stream items in O(n log n) total time with O(1) median reads.',
      edgeCases: [
        'Single element -> returns `float(nums[0])`',
        'Even count -> average of `(-lo[0] + hi[0]) / 2.0` (avoid integer truncation)',
        'Strictly decreasing or strictly increasing streams triggering frequent rebalances',
      ],
      interviewScript: 'I split the stream into a max-heap `lo` for the lower half and a min-heap `hi` for the upper half, preserving `max(lo) <= min(hi)` and size balance within 1 so the median is always at the roots in O(1).',
    },
    productionUseCase: {
      system: 'Real-Time Telemetry & P50 Latency Monitors',
      detail: 'Distributed metrics collectors compute exact streaming medians across incoming request latencies without retaining sorted buffers.',
    },
  },
  {
    day: 49,
    visualKind: 'heap',
    defaultInput: '[1, 4, 5, 1, 3, 4, 2, 6] | 3',
    constraints: '0 <= k <= 10^4, 0 <= total elements N <= 10^4',
    patternDetector: {
      question: 'How do you merge `k` sorted lists containing `N` total elements in O(N log k) time?',
      options: [
        'Concatenate all elements and run insertion sort',
        'Keep a min-heap of size at most `k` holding the current frontier element of each non-empty list',
        'Merge lists one by one linearly from left to right',
        'Use a max-heap of all `N` elements at once',
      ],
      correctIndex: 1,
      targetComplexity: 'O(N log k) time, O(k) heap space',
      invariant: 'The min-heap always contains the smallest unconsumed element from every non-empty list, so its root is the global next smallest.',
    },
    bugHunt: {
      title: 'Forgetting to Advance Frontier Index After Heap Pop',
      buggyCode: `def merge_k_arrays(lists):
    h, out = [], []
    for li, arr in enumerate(lists):
        if arr: heapq.heappush(h, (arr[0], li, 0))
    while h:
        val, li, idx = heapq.heappop(h)
        out.append(val)
        if idx < len(lists[li]):
            heapq.heappush(h, (lists[li][idx], li, idx))
    return out`,
      bugLine: 9,
      hint: 'Pushing `(lists[li][idx], li, idx)` again without incrementing `idx` causes an infinite loop!',
      fixSummary: 'Check `if idx + 1 < len(lists[li]):` and push `(lists[li][idx + 1], li, idx + 1)`.',
    },
    parsons: {
      prompt: 'Order the k-way min-heap merge steps:',
      orderedLines: [
        'for li, arr in enumerate(lists):',
        '    if arr: heapq.heappush(h, (arr[0], li, 0))',
        'while h:',
        '    val, li, idx = heapq.heappop(h)',
        '    out.append(val)',
        '    if idx + 1 < len(lists[li]): heapq.heappush(h, (lists[li][idx + 1], li, idx + 1))',
      ],
    },
    tradeoffs: {
      bruteForce: 'Sequential 2-way merging (`merge(ans, lists[i])`) takes O(N * k) time when `k` is large.',
      optimal: 'A k-way min-heap (or pairwise divide-and-conquer merge) runs in O(N log k) time.',
      edgeCases: [
        'Empty outer list `[]` or lists containing empty sublists `[[]]`',
        'Duplicate values across different lists (tie-break using list index `li`)',
        '`k == 1`',
      ],
      interviewScript: 'I seed a min-heap with `(arr[0], list_idx, 0)` from each non-empty list. Popping the global minimum and pushing the next item from that same list keeps heap size <= `k`, giving O(N log k) time.',
    },
    productionUseCase: {
      system: 'LSM-Tree Compaction & External Merge Sort',
      detail: 'Databases (RocksDB, Cassandra) and distributed map-reduce shuffles merge `k` sorted SSTable segments into one sorted run using a k-way min-heap.',
    },
  },

  // ================= PHASE 9: Graphs (Days 50-62) =================
  {
    day: 50,
    visualKind: 'queue-bfs',
    defaultInput: '[0, 1, 2, 3, 4, 5]',
    constraints: '1 <= n <= 2 * 10^5, 0 <= edges.length <= 2 * 10^5',
    patternDetector: {
      question: 'When checking reachability in a sparse graph (`n = 200,000`), which representation and traversal rule prevent memory blowup and infinite loops?',
      options: [
        'Adjacency Matrix of size `n x n` with DFS',
        'Sorting the edge list repeatedly during traversal',
        'Adjacency List `O(V + E)` with a `visited` set marked immediately upon enqueue',
        'Running Floyd-Warshall in O(V^3) time',
      ],
      correctIndex: 2,
      targetComplexity: 'O(V + E) time, O(V + E) space',
      invariant: 'Every vertex enters `visited` and `queue` at most once; if `destination` is reachable, BFS visits it before exhausting the component.',
    },
    bugHunt: {
      title: 'Inserting Only Directed Edge in Undirected Graph',
      buggyCode: `def valid_path(n, edges, src, dst):
    g = [[] for _ in range(n)]
    for u, v in edges: g[u].append(v)
    vis, q = {src}, deque([src])
    while q:
        cur = q.popleft()
        if cur == dst: return True
        for nxt in g[cur]:
            if nxt not in vis: vis.add(nxt); q.append(nxt)
    return False`,
      bugLine: 3,
      hint: 'In an undirected graph, `[u, v]` allows traversal from `u` to `v` AND from `v` to `u`.',
      fixSummary: 'Add the reverse edge `g[v].append(u)` when building the undirected adjacency list.',
    },
    parsons: {
      prompt: 'Order the undirected graph BFS reachability steps:',
      orderedLines: [
        'g = [[] for _ in range(n)]',
        'for u, v in edges: g[u].append(v); g[v].append(u)',
        'vis, q = {source}, deque([source])',
        'while q:',
        '    cur = q.popleft()',
        '    if cur == destination: return True',
      ],
    },
    tradeoffs: {
      bruteForce: 'An adjacency matrix requires `O(V^2)` memory (40 billion entries for `V = 2 * 10^5`), overflowing RAM.',
      optimal: 'Adjacency list + BFS/DFS or Union-Find runs in O(V + E) time and space.',
      edgeCases: [
        '`source == destination` with empty `edges` -> True',
        'Disconnected components -> False',
        'Cycles and self-loops -> prevented by `visited` check before enqueueing',
      ],
      interviewScript: 'I convert the undirected edge list into an O(V + E) adjacency list, seed a BFS queue with `{source}` marked visited upfront, and return True as soon as `destination` is popped.',
    },
    productionUseCase: {
      system: 'Social Network Connection & Network Routing Probes',
      detail: 'Graph databases and network diagnostics determine whether two entities share any connected path across sparse link graphs.',
    },
  },
  {
    day: 51,
    visualKind: 'queue-bfs',
    defaultInput: '[1, 1, 0, 1, 0, 1]',
    constraints: '1 <= R, C <= 300, grid[r][c] in {"0", "1"}',
    patternDetector: {
      question: 'In grid BFS (`num_islands`), why must you mark a neighbor `"0"` (or add to `visited`) when ENQUEUEING rather than when popping?',
      options: [
        'Python `deque` forbids duplicate tuples',
        'Marking on pop is O(R^2 * C^2)',
        'BFS cannot traverse 4-directional offsets otherwise',
        'Multiple neighbors can enqueue the same unvisited cell simultaneously, causing exponential queue blowup',
      ],
      correctIndex: 3,
      targetComplexity: 'O(R * C) time, O(min(R, C)) BFS queue space',
      invariant: 'Every cell enters the queue at most once because it is sunk (`"0"`) at the exact moment it is discovered.',
    },
    bugHunt: {
      title: 'Marking Visited on Pop Instead of Push in Grid BFS',
      buggyCode: `def sink_island(grid, r, c):
    R, C, q = len(grid), len(grid[0]), deque([(r, c)])
    while q:
        cr, cc = q.popleft()
        grid[cr][cc] = '0'
        for dr, dc in ((-1,0),(1,0),(0,-1),(0,1)):
            nr, nc = cr + dr, cc + dc
            if 0 <= nr < R and 0 <= nc < C and grid[nr][nc] == '1':
                q.append((nr, nc))`,
      bugLine: 5,
      hint: 'Before `(nr, nc)` is popped, two adjacent cells can both see `grid[nr][nc] == "1"` and push it repeatedly!',
      fixSummary: 'Mark `grid[r][c] = "0"` before the loop and set `grid[nr][nc] = "0"` immediately before `q.append((nr, nc))`.',
    },
    parsons: {
      prompt: 'Order the grid BFS flood-fill steps for `num_islands`:',
      orderedLines: [
        'if grid[r][c] == "1":',
        '    count += 1; grid[r][c] = "0"',
        '    q = deque([(r, c)])',
        '    while q:',
        '        cr, cc = q.popleft()',
        '        for nr, nc in neighbors(cr, cc): sink_and_enqueue(nr, nc)',
      ],
    },
    tradeoffs: {
      bruteForce: 'Recursive DFS is concise, but on a 1000x1000 snake island it can trigger Python `RecursionError`.',
      optimal: 'Iterative BFS (or iterative DFS) visits each cell O(1) times in O(R * C) time with bounded O(min(R, C)) queue space.',
      edgeCases: [
        'Empty grid or all `"0"` water -> 0 islands',
        'All `"1"` land -> 1 island',
        'Diagonal `"1"`s do NOT connect (only 4-directional adjacency)',
      ],
      interviewScript: 'Scanning the grid, every unvisited `"1"` increments the island count and launches a 4-directional BFS that marks cells `"0"` upon enqueueing, guaranteeing O(R * C) time without recursion overflow.',
    },
    productionUseCase: {
      system: 'Image Segmentation & Connected Region Labeling',
      detail: 'Computer vision flood-fill tools and GIS land-parcel analyzers group contiguous pixels into distinct connected components.',
    },
  },
  {
    day: 52,
    visualKind: 'tree-dfs',
    defaultInput: '[1, 2, 3, 4]',
    constraints: '0 <= V <= 100, connected undirected graph without self-loops',
    patternDetector: {
      question: 'When deep-cloning a cyclic graph with DFS, how do you prevent infinite recursion on cycles?',
      options: [
        'Register `clones[orig] = clone` in a hash map BEFORE recursing on `orig.neighbors`',
        'Sort neighbors by value and skip smaller neighbors',
        'Limit DFS recursion depth to `V`',
        'Delete edges from the original graph during traversal',
      ],
      correctIndex: 0,
      targetComplexity: 'O(V + E) time, O(V) space',
      invariant: 'Every created clone is stored in `clones` prior to neighbor expansion, so back-edges immediately return the existing clone.',
    },
    bugHunt: {
      title: 'Registering Clone After Neighbor Recursion Causes Cycle Loop',
      buggyCode: `def clone_graph(node, clones):
    if not node: return None
    if node in clones:
        return clones[node]
    copy = Node(node.val)
    for nb in node.neighbors:
        copy.neighbors.append(clone_graph(nb, clones))
    clones[node] = copy
    return copy`,
      bugLine: 8,
      hint: 'When `nb` points back to `node`, is `node` already in `clones` when the loop runs?',
      fixSummary: 'Move `clones[node] = copy` immediately after creating `copy` (before iterating over `node.neighbors`).',
    },
    parsons: {
      prompt: 'Order the cycle-safe DFS `clone_graph` helper:',
      orderedLines: [
        'def dfs(orig):',
        '    if orig in clones: return clones[orig]',
        '    copy = Node(orig.val)',
        '    clones[orig] = copy',
        '    for nb in orig.neighbors: copy.neighbors.append(dfs(nb))',
        '    return copy',
      ],
    },
    tradeoffs: {
      bruteForce: 'Two-pass cloning (create all nodes, then wire edges) requires discovering all nodes first.',
      optimal: 'Single-pass DFS or BFS with an `orig -> clone` dictionary clones every vertex and edge in O(V + E) time.',
      edgeCases: [
        'Empty graph (`node is None` / `[]`) -> None / []',
        'Single isolated node with empty neighbor list -> `[[]]`',
        '2-node cycle (`1 <-> 2`) -> must terminate immediately via `clones` hit',
      ],
      interviewScript: 'I keep an `orig -> clone` map. In DFS, I allocate the clone and store it in the map before recursing on neighbors, so any cycle hits the memoized clone in O(1) and finishes in O(V + E).',
    },
    productionUseCase: {
      system: 'Object Graph Serialization & VM Heap Snapshots',
      detail: 'Deep-copy utilities and garbage collectors use visited/forwarding maps to clone arbitrary cyclic object graphs safely.',
    },
  },
  {
    day: 53,
    visualKind: 'queue-bfs',
    defaultInput: '[0, 1, 2, 3]',
    constraints: '1 <= num_courses <= 2000, 0 <= prerequisites.length <= 5000',
    patternDetector: {
      question: 'In Kahn’s topological sort (`can_finish`), what condition proves the dependency graph has a cycle?',
      options: [
        'At least one course starts with `in_degree == 0`',
        'Fewer than `num_courses` vertices reach `in_degree == 0` and get popped from the queue',
        'The adjacency list contains a vertex with out-degree > 1',
        'The queue size exceeds 1 at initialization',
      ],
      correctIndex: 1,
      targetComplexity: 'O(V + E) time, O(V + E) space',
      invariant: 'A vertex enters the queue iff all of its prerequisites have already been processed (`in_degree[v] == 0`).',
    },
    bugHunt: {
      title: 'Reversed Directed Edge Direction in Kahn’s In-Degree Setup',
      buggyCode: `def can_finish(n, prereqs):
    g, ind = [[] for _ in range(n)], [0] * n
    for course, pre in prereqs: g[pre].append(course); ind[pre] += 1
    q = deque([i for i in range(n) if ind[i] == 0])
    done = 0
    while q:
        u = q.popleft(); done += 1
        for v in g[u]:
            ind[v] -= 1; (q.append(v) if ind[v] == 0 else None)
    return done == n`,
      bugLine: 3,
      hint: '`course` depends on `pre` (`pre -> course`), so which vertex has an incoming edge?',
      fixSummary: 'Increment `ind[course] += 1` (the dependent node), not `ind[pre]`.',
    },
    parsons: {
      prompt: 'Order Kahn’s BFS algorithm for `can_finish`:',
      orderedLines: [
        'for c, p in prerequisites: g[p].append(c); ind[c] += 1',
        'q = deque([i for i in range(num_courses) if ind[i] == 0])',
        'done = 0',
        'while q:',
        '    u = q.popleft(); done += 1',
        '    for v in g[u]: ind[v] -= 1; (q.append(v) if ind[v] == 0 else None)',
      ],
    },
    tradeoffs: {
      bruteForce: 'Launching an unmemoized DFS from every node to search for cycles can take O(V * (V + E)) time.',
      optimal: 'Kahn’s in-degree BFS (or 3-color DFS) detects cycles in a single O(V + E) pass.',
      edgeCases: [
        'Empty `prerequisites` -> True (all courses have in-degree 0)',
        'Self-loop `[0, 0]` -> in-degree 1 never clears -> False',
        '2-node cycle `[[1, 0], [0, 1]]` -> False',
      ],
      interviewScript: 'I model `[course, pre]` as directed edge `pre -> course`, initialize a queue with all zero-in-degree courses, and peel them layer by layer. If `done == num_courses`, the graph is a DAG with no cycles.',
    },
    productionUseCase: {
      system: 'Build Systems & Package Dependency Resolvers',
      detail: 'Tools like Bazel, npm, and Airflow validate DAGs with Kahn’s algorithm to reject circular imports before scheduling tasks.',
    },
  },
  {
    day: 54,
    visualKind: 'queue-bfs',
    defaultInput: '[0, 1, 2, 3]',
    constraints: '1 <= num_courses <= 2000, 0 <= prerequisites.length <= num_courses * (num_courses - 1)',
    patternDetector: {
      question: 'In 3-color DFS cycle detection on a directed graph, when is an edge `(u -> v)` guaranteed to be a cycle?',
      options: [
        'When `v` has already been completely finished (BLACK / state 2)',
        'When `u` has more than two outgoing edges',
        'When `v` is currently active on the recursion call stack (GRAY / state 1)',
        'Whenever `v < u`',
      ],
      correctIndex: 2,
      targetComplexity: 'O(V + E) time, O(V + E) space',
      invariant: 'Every course added to `order` in Kahn’s BFS appears strictly after all of its prerequisites.',
    },
    bugHunt: {
      title: 'Returning Partial Order Even When Directed Cycle Exists',
      buggyCode: `def find_order(n, prereqs):
    g, ind = [[] for _ in range(n)], [0] * n
    for c, p in prereqs: g[p].append(c); ind[c] += 1
    q = deque([i for i in range(n) if ind[i] == 0])
    order = []
    while q:
        u = q.popleft(); order.append(u)
        for v in g[u]:
            ind[v] -= 1; (q.append(v) if ind[v] == 0 else None)
    return order`,
      bugLine: 10,
      hint: 'If a cycle traps some courses at `ind[v] > 0`, `order` will be incomplete.',
      fixSummary: 'Check completeness: `return order if len(order) == n else []`.',
    },
    parsons: {
      prompt: 'Order the `find_order` topological ordering steps:',
      orderedLines: [
        'for c, p in prerequisites: g[p].append(c); ind[c] += 1',
        'q = deque([i for i in range(num_courses) if ind[i] == 0])',
        'order = []',
        'while q:',
        '    u = q.popleft(); order.append(u)',
        'return order if len(order) == num_courses else []',
      ],
    },
    tradeoffs: {
      bruteForce: 'Repeatedly scanning all nodes for an unused zero-in-degree vertex takes O(V^2 + E) time.',
      optimal: 'Kahn’s BFS with an in-degree queue (or post-order DFS reversed) builds the valid schedule in O(V + E) time.',
      edgeCases: [
        'Cycle present -> must return `[]`, not partial ordering',
        'Diamond DAG (`0 -> 1`, `0 -> 2`, `1 -> 3`, `2 -> 3`) -> valid DAG, not a cycle',
        'Disconnected courses with no prerequisites -> included in `order`',
      ],
      interviewScript: 'Extending Kahn’s BFS, I append each popped node to `order`. After the queue drains, if `len(order) == num_courses` we have a valid topological schedule; otherwise a cycle exists and I return `[]`.',
    },
    productionUseCase: {
      system: 'SQL Migration & Compiler Module Ordering',
      detail: 'Database schema migrators and C++/Rust module linkers emit topological execution plans so prerequisites always run first.',
    },
  },
  {
    day: 55,
    visualKind: 'tree-dfs',
    defaultInput: '[0, 1, 2, 3]',
    constraints: '1 <= n <= 200, n x n symmetric binary matrix is_connected',
    patternDetector: {
      question: 'Which pair of optimizations gives Union-Find its near-constant `O(α(n))` amortized time per operation?',
      options: [
        'Adjacency matrix lookup and BFS',
        'Sorting vertices and binary search',
        'Min-heap priority queues and lazy deletion',
        'Path compression during `find` and union by rank/size during `union`',
      ],
      correctIndex: 3,
      targetComplexity: 'O(n^2 * α(n)) on n x n matrix (O(E α(V)) on edges), O(n) space',
      invariant: '`count` starts at `n` and decrements by 1 whenever `union(i, j)` merges two previously distinct roots.',
    },
    bugHunt: {
      title: 'Decrementing Component Count Even When Already Connected',
      buggyCode: `def count_components(n, edges, find):
    parent = list(range(n))
    count = n
    for u, v in edges:
        pu, pv = find(parent, u), find(parent, v)
        parent[pv] = pu
        count -= 1
    return count`,
      bugLine: 7,
      hint: 'What happens if `u` and `v` already belong to the same component (`pu == pv`)?',
      fixSummary: 'Only merge and decrement `count` inside `if pu != pv:`, otherwise `count` can undercount or go negative.',
    },
    parsons: {
      prompt: 'Order the Union-Find `find` and `union` steps:',
      orderedLines: [
        'def find(x):',
        '    if parent[x] != x: parent[x] = find(parent[x])',
        '    return parent[x]',
        'px, py = find(i), find(j)',
        'if px != py:',
        '    parent[py] = px; count -= 1',
      ],
    },
    tradeoffs: {
      bruteForce: 'Running a fresh BFS from every pair of cities takes O(n^3) time.',
      optimal: 'Union-Find (or single-pass DFS/BFS over `0..n-1`) counts provinces in O(n^2) time and O(n) space.',
      edgeCases: [
        'All cities isolated (`identity matrix`) -> returns `n`',
        'All cities in one component -> returns `1`',
        'Triangle cycle (`0-1, 1-2, 0-2`) -> must not double-decrement `count`',
      ],
      interviewScript: 'I initialize `n` disjoint sets and scan the upper triangle `j > i` of `is_connected`. Whenever two cities have an edge and different roots, I union them and decrement `count` in O(α(n)) amortized time.',
    },
    productionUseCase: {
      system: 'Network Partition Detection & Image Connected Components',
      detail: 'Distributed cluster coordinators and percolation simulators maintain live connected components dynamically with Disjoint Set Union.',
    },
  },
  {
    day: 56,
    visualKind: 'sorting',
    defaultInput: '[4, 1, 7, 3, 9, 2]',
    constraints: '1 <= points.length <= 1000, -10^6 <= x, y <= 10^6',
    patternDetector: {
      question: 'How does Kruskal’s algorithm construct a Minimum Spanning Tree greedily without forming cycles?',
      options: [
        'Sort all edges ascending by weight and add each edge iff Union-Find confirms its endpoints are disconnected',
        'Pick the heaviest edge from each vertex first',
        'Run Dijkstra from node 0 and sum all shortest distances',
        'Use Floyd-Warshall to minimize all-pairs distances',
      ],
      correctIndex: 0,
      targetComplexity: 'O(E log E) time (E = n(n-1)/2 here), O(E) space',
      invariant: 'At each step, the chosen edges form a minimum-weight forest; adding the cheapest cross-component edge preserves the MST cut property.',
    },
    bugHunt: {
      title: 'Adding Cycle Edges Instead of Cross-Component Edges in Kruskal',
      buggyCode: `def kruskal(n, edges, find):
    edges.sort()
    parent = list(range(n))
    cost = used = 0
    for w, u, v in edges:
        pu, pv = find(parent, u), find(parent, v)
        if pu == pv:
            parent[pv] = pu; cost += w; used += 1
            if used == n - 1: break
    return cost`,
      bugLine: 7,
      hint: 'Look at the Union-Find check: should we add an edge when `pu == pv` or when `pu != pv`?',
      fixSummary: 'Change `if pu == pv:` to `if pu != pv:` so we only add edges connecting distinct components and avoid cycles.',
    },
    parsons: {
      prompt: 'Order Kruskal’s MST loop:',
      orderedLines: [
        'edges.sort()',
        'cost = used = 0',
        'for w, u, v in edges:',
        '    if union(u, v):',
        '        cost += w; used += 1',
        '        if used == n - 1: break',
      ],
    },
    tradeoffs: {
      bruteForce: 'Checking every subset of `n - 1` edges is exponential `O(C(E, n - 1))`.',
      optimal: 'Kruskal’s sorts `E` edges in O(E log E); on complete dense graphs (`min_cost_points`), Prim’s O(n^2) avoids storing all `n^2` edges.',
      edgeCases: [
        'Single point (`n == 1`) -> cost 0 (0 edges needed)',
        'Collinear or duplicate-distance edges -> any valid tie-break gives equal MST cost',
        'Negative coordinates -> use `abs(x1 - x2) + abs(y1 - y2)`',
      ],
      interviewScript: 'I compute pairwise Manhattan distances as weighted edges, sort them ascending, and greedily merge components with Union-Find until `n - 1` edges are chosen.',
    },
    productionUseCase: {
      system: 'Fiber-Optic Cable & VLSI Circuit Routing',
      detail: 'Telecom network planners minimize total trenching or wire length connecting hubs using Minimum Spanning Trees.',
    },
  },
  {
    day: 57,
    visualKind: 'heap',
    defaultInput: '[1, 2, 2, 1, 1] | 3',
    constraints: '1 <= n <= 10^4, 0 <= wells[i], cost <= 10^5',
    patternDetector: {
      question: 'How do you convert a problem with both vertex costs (digging wells) and edge costs (laying pipes) into a pure MST?',
      options: [
        'Run Dijkstra from every house and sum the answers',
        'Introduce a virtual super-node `0` connected to each house `i` with weight `wells[i - 1]`, then run Prim’s/Kruskal’s MST',
        'Always dig a well at the cheapest house and connect all others by pipes only',
        'Ignore well costs and build a spanning tree of pipes first',
      ],
      correctIndex: 1,
      targetComplexity: 'O((V + E) log V) time with heap Prim’s, O(V + E) space',
      invariant: 'Every node `1..n` must reach virtual node `0`, forcing at least one well edge per connected pipe island at minimum total cost.',
    },
    bugHunt: {
      title: 'Stopping Prim’s Loop Before Including Virtual Node `0`',
      buggyCode: `def min_water_cost(n, g):
    vis, h, total = set(), [(0, 0)], 0
    while len(vis) < n:
        c, u = heapq.heappop(h)
        if u in vis: continue
        vis.add(u); total += c
        for nc, v in g[u]:
            if v not in vis: heapq.heappush(h, (nc, v))
    return total`,
      bugLine: 3,
      hint: 'Counting virtual node `0` plus `n` houses, how many vertices are in the augmented graph?',
      fixSummary: 'Loop `while len(vis) < n + 1:` so the `n`-th house is also connected.',
    },
    parsons: {
      prompt: 'Order Prim’s MST loop with virtual source `0`:',
      orderedLines: [
        'for i, w in enumerate(wells, 1): g[0].append((w, i)); g[i].append((w, 0))',
        'vis, h, total = set(), [(0, 0)], 0',
        'while len(vis) < n + 1:',
        '    c, u = heapq.heappop(h)',
        '    if u in vis: continue',
        '    vis.add(u); total += c; push_unvisited_neighbors(u)',
      ],
    },
    tradeoffs: {
      bruteForce: 'Trying all `2^n - 1` subsets of houses that dig wells is exponential.',
      optimal: 'Virtual node `0` reduces the problem to a single `(n + 1)`-vertex MST in O((V + E) log V) time.',
      edgeCases: [
        'Cheaper to dig wells everywhere than lay expensive pipes',
        'No pipes (`pipes == []`) -> sum of all `wells`',
        'Duplicate parallel pipes between the same pair of houses -> Prim’s `if u in vis: continue` skips costlier ones',
      ],
      interviewScript: 'By adding a virtual node `0` with edge `(wells[i-1], i)` to each house, supplying water means spanning all `n + 1` nodes. Prim’s min-heap starting from `0` finds the exact optimal mix of wells and pipes.',
    },
    productionUseCase: {
      system: 'Cloud CDN Edge Placement & Power Grid Design',
      detail: 'Infrastructure planners balance local generator/cache deployment costs against interconnect link costs via virtual-root MSTs.',
    },
  },
  {
    day: 58,
    visualKind: 'heap',
    defaultInput: '[0, 1, 2, 4, 7] | 3',
    constraints: '1 <= k <= n <= 100, 0 <= w <= 100 (non-negative weights)',
    patternDetector: {
      question: 'In heap-based Dijkstra (`network_delay_time`), why do we check `if d > dist[u]: continue` right after popping `(d, u)`?',
      options: [
        'Because `heapq` only supports positive weights',
        'To stop early as soon as any single node is reached',
        'To skip stale priority-queue entries left behind when a shorter path to `u` was already processed',
        'Because disconnected nodes have distance 0',
      ],
      correctIndex: 2,
      targetComplexity: 'O((V + E) log V) time, O(V + E) space',
      invariant: 'When `(d, u)` is popped with `d == dist[u]`, `dist[u]` is permanently finalized because all remaining edge weights are >= 0.',
    },
    bugHunt: {
      title: 'Returning Infinity Instead of `-1` for Unreachable Nodes',
      buggyCode: `def network_delay_time(g, n, k):
    dist = [float('inf')] * (n + 1)
    dist[k], h = 0, [(0, k)]
    while h:
        d, u = heapq.heappop(h)
        if d > dist[u]: continue
        for v, w in g[u]:
            if d + w < dist[v]:
                dist[v] = d + w; heapq.heappush(h, (dist[v], v))
    return max(dist[1:])`,
      bugLine: 10,
      hint: 'What does `max(dist[1:])` return if one node cannot be reached from `k`?',
      fixSummary: 'Check `ans = max(dist[1:])` and return `-1 if ans == float("inf") else ans`.',
    },
    parsons: {
      prompt: 'Order Dijkstra’s min-heap relaxation loop:',
      orderedLines: [
        'dist[k] = 0; h = [(0, k)]',
        'while h:',
        '    d, u = heapq.heappop(h)',
        '    if d > dist[u]: continue',
        '    for v, w in g[u]:',
        '        if d + w < dist[v]: dist[v] = d + w; heapq.heappush(h, (dist[v], v))',
      ],
    },
    tradeoffs: {
      bruteForce: 'Bellman-Ford takes O(V * E) time even when all edge weights are non-negative.',
      optimal: 'Binary-heap Dijkstra solves single-source shortest paths in O((V + E) log V) time when weights >= 0.',
      edgeCases: [
        'Unreachable nodes -> must return `-1`, not `inf`',
        'Zero-weight edges (`w == 0`) -> valid for Dijkstra',
        '1-indexed vertices `1..n` -> allocate `dist` of size `n + 1` and slice `dist[1:]`',
      ],
      interviewScript: 'Since edge weights are non-negative, Dijkstra greedily pops the closest unsettled node, relaxes outgoing edges into a min-heap, and takes the max shortest distance across `1..n` (returning `-1` if any remains `inf`).',
    },
    productionUseCase: {
      system: 'OSPF Network Routing & GPS Navigation',
      detail: 'Link-state IP routers (OSPF) and map routing engines compute lowest-latency/shortest paths with Dijkstra variants.',
    },
  },
  {
    day: 59,
    visualKind: 'dp-1d',
    defaultInput: '[0, 100, 200, 700]',
    constraints: '1 <= n <= 100, 0 <= k < n, positive flight prices',
    patternDetector: {
      question: 'In Bellman-Ford for at most `k` stops (`find_cheapest_price`), why must you read from `dist` and write into a separate `nxt` copy each round?',
      options: [
        'Because Python lists cannot be indexed inside a `for` loop',
        'To sort flights by destination vertex',
        'So Dijkstra can run simultaneously',
        'To prevent a single round from chaining multiple edges and exceeding the round’s stop budget',
      ],
      correctIndex: 3,
      targetComplexity: 'O(k * E) time, O(V) space',
      invariant: 'After `r` iterations (`1 <= r <= k + 1`), `dist[v]` equals the minimum cost from `src` to `v` using at most `r` flight edges.',
    },
    bugHunt: {
      title: 'In-Place Relaxation Violating K-Stop Constraint',
      buggyCode: `def find_cheapest_price(n, flights, src, dst, k):
    dist = [float('inf')] * n
    dist[src] = 0
    for _ in range(k + 1):
        for u, v, price in flights:
            if dist[u] != float('inf') and dist[u] + price < dist[v]:
                dist[v] = dist[u] + price
    return -1 if dist[dst] == float('inf') else dist[dst]`,
      bugLine: 7,
      hint: 'Updating `dist[v]` directly lets later flights in the same iteration use `dist[v]` right away, sneaking in extra stops.',
      fixSummary: 'Copy `nxt = dist[:]` at the start of each round, update `nxt[v] = dist[u] + price`, and assign `dist = nxt` after the loop.',
    },
    parsons: {
      prompt: 'Order the stop-bounded Bellman-Ford steps:',
      orderedLines: [
        'dist = [float("inf")] * n; dist[src] = 0',
        'for _ in range(k + 1):',
        '    nxt = dist[:]',
        '    for u, v, p in flights:',
        '        if dist[u] + p < nxt[v]: nxt[v] = dist[u] + p',
        '    dist = nxt',
      ],
    },
    tradeoffs: {
      bruteForce: 'Plain DFS enumerating all paths up to depth `k + 1` can blow up exponentially on dense graphs.',
      optimal: 'K-round Bellman-Ford runs deterministically in O(k * E) time and O(V) space.',
      edgeCases: [
        '`k == 0` (direct flights only) -> `k + 1 == 1` relaxation pass',
        'Unreachable `dst` within `k` stops -> `-1`',
        'Cheaper path exists using `> k` stops -> must be ignored',
      ],
      interviewScript: 'At most `k` stops means at most `k + 1` edges. I run `k + 1` Bellman-Ford passes using a snapshot `nxt = dist[:]` per pass so each round strictly advances by at most one hop in O(k * E) time.',
    },
    productionUseCase: {
      system: 'Airline Fare Search & Hop-Limited Packet Routing',
      detail: 'Flight aggregators and SDN controllers compute lowest-cost routes subject to maximum layover or TTL hop limits.',
    },
  },
  {
    day: 60,
    visualKind: 'dp-2d',
    defaultInput: '0134 | 0141',
    constraints: '2 <= n <= 100, distance_threshold >= 0, positive edge weights',
    patternDetector: {
      question: 'In Floyd-Warshall All-Pairs Shortest Path, why MUST the intermediate node `k` loop be the outermost loop?',
      options: [
        'Stage `k` transitions combine `dist[i][k] + dist[k][j]` that must already allow intermediate nodes `{0..k-1}`',
        'Because `k` is always larger than `i` and `j`',
        'To reduce space complexity from O(V^2) to O(V)',
        'So directed edges behave like undirected edges',
      ],
      correctIndex: 0,
      targetComplexity: 'O(V^3) time, O(V^2) space',
      invariant: 'After outer iteration `k`, `dist[i][j]` holds the shortest path between `i` and `j` using only intermediate vertices in `{0..k}`.',
    },
    bugHunt: {
      title: 'Putting Intermediate Node `k` Inside `(i, j)` Loops',
      buggyCode: `def floyd_warshall(n, dist):
    for i in range(n):
        for j in range(n):
            for k in range(n):
                if dist[i][k] + dist[k][j] < dist[i][j]:
                    dist[i][j] = dist[i][k] + dist[k][j]
    return dist`,
      bugLine: 4,
      hint: 'Check the triple-loop nesting order: which variable represents the DP stage?',
      fixSummary: 'Move `for k in range(n):` to be the outermost loop (`k -> i -> j`) so multi-hop intermediate paths compose properly.',
    },
    parsons: {
      prompt: 'Order the Floyd-Warshall + threshold selection steps:',
      orderedLines: [
        'for i in range(n): dist[i][i] = 0',
        'for u, v, w in edges: dist[u][v] = dist[v][u] = w',
        'for k in range(n):',
        '    for i in range(n):',
        '        for j in range(n): dist[i][j] = min(dist[i][j], dist[i][k] + dist[k][j])',
        'pick city i with minimum reachable count (tie-break largest i)',
      ],
    },
    tradeoffs: {
      bruteForce: 'Running Bellman-Ford from every vertex takes O(V^2 * E), which hits O(V^4) on dense graphs.',
      optimal: 'Floyd-Warshall computes all-pairs shortest paths in O(V^3) with a tight 3-line loop for `n <= 400`.',
      edgeCases: [
        'Tie-breaking rule: `if cnt <= best_cnt:` picks the largest city ID on ties',
        'Self-distance `dist[i][i] = 0` (must exclude `i == j` when counting reachable neighbors)',
        'Thresholds smaller than every edge -> city `n - 1` wins with 0 neighbors',
      ],
      interviewScript: 'Since `n <= 100`, I use Floyd-Warshall with `k` as the outer loop to compute the full `n x n` shortest-distance matrix in O(V^3), then scan rows using `cnt <= best_cnt` to break ties by largest city ID.',
    },
    productionUseCase: {
      system: 'Logistics Hub Selection & All-Pairs Latency Matrices',
      detail: 'Supply-chain planners precompute all-pairs travel-time tables across regional depots to evaluate facility coverage thresholds.',
    },
  },
  {
    day: 61,
    visualKind: 'tree-dfs',
    defaultInput: '[0, 1, 2, 3]',
    constraints: '2 <= n <= 10^5, n - 1 <= connections.length <= 10^5, connected undirected graph',
    patternDetector: {
      question: 'In Tarjan’s bridge-finding DFS, what does `low[v] > disc[u]` prove about tree edge `(u, v)`?',
      options: [
        '`v` has more neighbors than `u`',
        'No vertex in `v`’s DFS subtree has a back-edge reaching `u` or an ancestor of `u`, making `(u, v)` a bridge',
        '`u` and `v` are part of a cycle',
        '`v` is an isolated node',
      ],
      correctIndex: 1,
      targetComplexity: 'O(V + E) time, O(V + E) space',
      invariant: '`low[u]` equals the minimum `disc` reachable from `u`’s subtree using at most one back-edge not going directly to `parent`.',
    },
    bugHunt: {
      title: 'Back-Edge Updating `low[u]` via Immediate Parent Edge',
      buggyCode: `def dfs(u, p, g, disc, low, vis, t, bridges):
    vis[u] = True; t[0] += 1
    disc[u] = low[u] = t[0]
    for v in g[u]:
        if not vis[v]:
            dfs(v, u, g, disc, low, vis, t, bridges)
            low[u] = min(low[u], low[v])
            if low[v] > disc[u]: bridges.append([u, v])
        else:
            low[u] = min(low[u], disc[v])`,
      bugLine: 9,
      hint: 'In an undirected graph, `g[u]` includes `p`! Walking back along the tree edge to `p` is NOT a cycle.',
      fixSummary: 'Replace `else:` with `elif v != p:` so the parent tree edge does not falsely lower `low[u]`.',
    },
    parsons: {
      prompt: 'Order Tarjan’s bridge-finding DFS logic:',
      orderedLines: [
        'vis[u] = True; timer += 1; disc[u] = low[u] = timer',
        'for v in g[u]:',
        '    if not vis[v]:',
        '        dfs(v, u); low[u] = min(low[u], low[v])',
        '        if low[v] > disc[u]: bridges.append([u, v])',
        '    elif v != p: low[u] = min(low[u], disc[v])',
      ],
    },
    tradeoffs: {
      bruteForce: 'Removing each edge one by one and running BFS/DFS takes O(E * (V + E)) time, which times out for `10^5` edges.',
      optimal: 'Tarjan’s discovery/low-link DFS finds every bridge in a single O(V + E) pass.',
      edgeCases: [
        'Single cycle (triangle) -> 0 bridges',
        'Tree graph -> every edge is a bridge',
        '2-node graph -> single edge is a bridge',
      ],
      interviewScript: 'I track DFS discovery times `disc` and earliest reachable ancestor `low`. Ignoring the immediate parent edge, any tree edge `(u, v)` with `low[v] > disc[u]` has no back-edge bypass and is a critical bridge in O(V + E).',
    },
    productionUseCase: {
      system: 'Network Single-Point-of-Failure Auditing',
      detail: 'Cloud backbone teams run bridge-detection algorithms on fiber topologies to identify links whose outage partitions a region.',
    },
  },
  {
    day: 62,
    visualKind: 'tree-dfs',
    defaultInput: '[0, 1, 2, 3, 4]',
    constraints: '1 <= n <= 10^5, 0 <= connections.length <= 10^5',
    patternDetector: {
      question: 'Why does Tarjan’s Articulation Point test use `>=` (`low[v] >= disc[u]`) for non-root vertices while Bridges use `>`?',
      options: [
        'Because articulation points only exist in directed graphs',
        'Because root nodes always have `disc[root] == 0`',
        'Even if `v` has a back-edge to `u` (`low[v] == disc[u]`), deleting vertex `u` itself still disconnects `v`',
        'Using `>=` makes DFS run in O(1) space',
      ],
      correctIndex: 2,
      targetComplexity: 'O(V + E) time, O(V + E) space',
      invariant: 'A non-root vertex `u` is a cut vertex iff some DFS child `v` cannot reach any strict ancestor of `u` (`low[v] >= disc[u]`).',
    },
    bugHunt: {
      title: 'Missing Root Multi-Child Special Case for Articulation Points',
      buggyCode: `def dfs(u, p, g, disc, low, vis, t, aps):
    vis[u] = True; t[0] += 1; disc[u] = low[u] = t[0]
    for v in g[u]:
        if not vis[v]:
            dfs(v, u, g, disc, low, vis, t, aps)
            low[u] = min(low[u], low[v])
            if low[v] >= disc[u]:
                aps.add(u)
        elif v != p:
            low[u] = min(low[u], disc[v])`,
      bugLine: 7,
      hint: 'For the DFS root (`p == -1`), every child trivially satisfies `low[v] >= disc[root] == 1` even if there is only 1 child!',
      fixSummary: 'Count DFS tree children: require `p == -1 and children > 1` for the root, and `p != -1 and low[v] >= disc[u]` for non-root vertices.',
    },
    parsons: {
      prompt: 'Order Tarjan’s Articulation Point conditions inside DFS:',
      orderedLines: [
        'if not vis[v]:',
        '    children += 1',
        '    dfs(v, u); low[u] = min(low[u], low[v])',
        '    if p == -1 and children > 1: aps.add(u)',
        '    if p != -1 and low[v] >= disc[u]: aps.add(u)',
        'elif v != p: low[u] = min(low[u], disc[v])',
      ],
    },
    tradeoffs: {
      bruteForce: 'Deleting each vertex `u` and counting connected components takes O(V * (V + E)) time.',
      optimal: 'Tarjan’s single-DFS cut-vertex algorithm identifies all articulation points in O(V + E) time.',
      edgeCases: [
        'DFS root with 1 tree child -> NOT an articulation point',
        'DFS root with >= 2 tree children -> IS an articulation point',
        'Disconnected graph -> start DFS loop over every unvisited `0..n-1`',
      ],
      interviewScript: 'Non-root node `u` is a cut vertex if any child `v` has `low[v] >= disc[u]`, while the root is a cut vertex iff it spawns more than one independent DFS child. Both check in one O(V + E) pass.',
    },
    productionUseCase: {
      system: 'Power Grid & Router Bottleneck Analysis',
      detail: 'Telecom and electrical grid operators locate cut-vertex substations whose failure splits a connected service region.',
    },
  },

  // ================= PHASE 10: Recursion & Backtracking (Days 63-72) =================
  {
    day: 63,
    visualKind: 'backtrack',
    defaultInput: '[1, 2, 3]',
    constraints: '1 <= n <= 8',
    patternDetector: {
      question: 'How does pruning in `generate_parenthesis(n)` guarantee every generated string is valid without post-validation?',
      options: [
        'Generate all `2^(2n)` strings and validate each with a stack',
        'Sort strings lexicographically before returning',
        'Use dynamic programming on the length of the string without recursion',
        'Only append `"("` when `open_cnt < n` and `")"` when `close_cnt < open_cnt`',
      ],
      correctIndex: 3,
      targetComplexity: 'O(4^n / sqrt(n)) Catalan output time, O(n) stack space',
      invariant: 'At every prefix, `0 <= close_cnt <= open_cnt <= n` holds, so no closing parenthesis can ever lack an earlier open match.',
    },
    bugHunt: {
      title: 'Allowing Unmatched Closing Parenthesis Branch',
      buggyCode: `def generate_parenthesis(n):
    res = []
    def bt(cur, o, c):
        if len(cur) == 2 * n:
            res.append(cur); return
        if o < n: bt(cur + '(', o + 1, c)
        if c < n:
            bt(cur + ')', o, c + 1)
    bt('', 0, 0)
    return res`,
      bugLine: 7,
      hint: '`c < n` lets `")"` be added even before enough `"("` exist, producing invalid strings like `")("`.',
      fixSummary: 'Guard closing brackets with `if c < o:` so close count never exceeds open count.',
    },
    parsons: {
      prompt: 'Order the pruned backtracking function `generate_parenthesis`:',
      orderedLines: [
        'def bt(cur, o, c):',
        '    if len(cur) == 2 * n:',
        '        res.append(cur); return',
        '    if o < n: bt(cur + "(", o + 1, c)',
        '    if c < o: bt(cur + ")", o, c + 1)',
      ],
    },
    tradeoffs: {
      bruteForce: 'Generating all `2^(2n)` bracket strings and filtering with a stack wastes exponential work on invalid prefixes.',
      optimal: 'Prefix-pruned backtracking explores only valid Catalan prefixes (`C_n ≈ 4^n / (n^(3/2))`).',
      edgeCases: [
        '`n == 1` -> `["()"]`',
        'Output order -> visiting `"("` before `")"` produces sorted order directly',
        'Base case check `len(cur) == 2 * n`',
      ],
      interviewScript: 'Instead of generating `2^(2n)` sequences and validating later, I prune invalid branches early by maintaining `open_cnt <= n` and `close_cnt <= open_cnt`, generating exactly the `C_n` Catalan strings.',
    },
    productionUseCase: {
      system: 'Property-Based Grammar & AST Fuzzing',
      detail: 'Parser test suites generate syntactically balanced bracket/expression corpora using pruned recursive generators.',
    },
  },
  {
    day: 64,
    visualKind: 'backtrack',
    defaultInput: '[1, 2, 3, 4]',
    constraints: '1 <= n <= 9',
    patternDetector: {
      question: 'In N-Queens backtracking, which O(1) invariant detects diagonal conflicts at cell `(r, c)`?',
      options: [
        'Maintain sets of occupied `c`, main diagonals `r - c`, and anti-diagonals `r + c`',
        'Scan the entire `n x n` board with nested loops before every placement',
        'Check only `(r - 1, c - 1)` and `(r - 1, c + 1)`',
        'Check `(r * c) % n`',
      ],
      correctIndex: 0,
      targetComplexity: 'O(n!) time, O(n) space',
      invariant: 'Row `r` holds at most one queen by recursion design, while `cols`, `r - c`, and `r + c` stay conflict-free across rows `0..r-1`.',
    },
    bugHunt: {
      title: 'Missing Undo Step After Recursive N-Queens Call',
      buggyCode: `def bt(r, n, cols, d1, d2):
    if r == n: return 1
    ans = 0
    for c in range(n):
        if c in cols or (r - c) in d1 or (r + c) in d2: continue
        cols.add(c); d1.add(r - c); d2.add(r + c)
        ans += bt(r + 1, n, cols, d1, d2)
    return ans`,
      bugLine: 7,
      hint: 'After exploring column `c` in row `r`, its column and diagonals stay blocked for column `c + 1`!',
      fixSummary: 'Remove `(c, r - c, r + c)` from `cols`, `d1`, and `d2` immediately after `ans += bt(r + 1)`.',
    },
    parsons: {
      prompt: 'Order the choose -> explore -> unchoose loop for `total_n_queens`:',
      orderedLines: [
        'for c in range(n):',
        '    if c in cols or (r - c) in d1 or (r + c) in d2: continue',
        '    cols.add(c); d1.add(r - c); d2.add(r + c)',
        '    ans += bt(r + 1)',
        '    cols.remove(c); d1.remove(r - c); d2.remove(r + c)',
      ],
    },
    tradeoffs: {
      bruteForce: 'Placing `n` queens on `n^2` cells and validating afterward checks `C(n^2, n)` states.',
      optimal: 'Row-by-row backtracking with `cols`, `r - c`, and `r + c` O(1) conflict sets prunes invalid branches immediately.',
      edgeCases: [
        '`n == 1` -> 1 solution',
        '`n == 2` and `n == 3` -> 0 solutions',
        '`n == 4` -> 2 solutions',
      ],
      interviewScript: 'Since each row needs one queen, I recurse row by row and track blocked columns (`c`), main diagonals (`r - c`), and anti-diagonals (`r + c`) in sets for O(1) conflict checks and clean backtracking.',
    },
    productionUseCase: {
      system: 'Constraint Satisfaction & Resource Scheduling',
      detail: 'Shift planners and SAT/CSP solvers combine state-space pruning with O(1) conflict bitsets to resolve non-overlapping assignments.',
    },
  },
  {
    day: 65,
    visualKind: 'backtrack',
    defaultInput: '[5, 3, 7]',
    constraints: 'board is 9 x 9, cells in {"1".."9", "."}',
    patternDetector: {
      question: 'On a 9x9 Sudoku board, which formula maps cell `(r, c)` to its 3x3 sub-box index `0..8`?',
      options: [
        '`(r + c) % 9`',
        '`(r // 3) * 3 + (c // 3)`',
        '`(r % 3) * 3 + (c % 3)`',
        '`r * 9 + c`',
      ],
      correctIndex: 1,
      targetComplexity: 'O(81) = O(1) for Valid Sudoku; O(9^m) backtracking for Solver',
      invariant: 'No digit `"1".."9"` may appear more than once in `rows[r]`, `cols[c]`, or `boxes[(r // 3) * 3 + (c // 3)]`.',
    },
    bugHunt: {
      title: 'Wrong 3x3 Sub-Box Index Formula in Valid Sudoku',
      buggyCode: `def is_valid_sudoku(board):
    rows, cols, boxes = [set() for _ in range(9)], [set() for _ in range(9)], [set() for _ in range(9)]
    for r in range(9):
        for c in range(9):
            v = board[r][c]
            if v == '.': continue
            b = (r % 3) * 3 + (c % 3)
            if v in rows[r] or v in cols[c] or v in boxes[b]: return False
            rows[r].add(v); cols[c].add(v); boxes[b].add(v)
    return True`,
      bugLine: 7,
      hint: '`r % 3` maps `(0,0)` and `(3,3)` to the SAME box even though they are in different 3x3 blocks!',
      fixSummary: 'Use integer division `b = (r // 3) * 3 + (c // 3)` to map coarse 3x3 block coordinates.',
    },
    parsons: {
      prompt: 'Order the `is_valid_sudoku` single-pass verification:',
      orderedLines: [
        'for r in range(9):',
        '    for c in range(9):',
        '        v = board[r][c]',
        '        if v == ".": continue',
        '        b = (r // 3) * 3 + (c // 3)',
        '        if v in rows[r] or v in cols[c] or v in boxes[b]: return False',
      ],
    },
    tradeoffs: {
      bruteForce: 'Scanning row, column, and 3x3 box separately for every cell repeats work unnecessarily.',
      optimal: 'Tracking 9 sets (or 9 integer bitmasks) per row, column, and box validates the board in one O(1) 81-cell pass.',
      edgeCases: [
        'Empty cells `"."` must be skipped rather than treated as duplicates',
        'Conflict only in a 3x3 box while rows and cols look valid',
        'Board with only `"."` -> True',
      ],
      interviewScript: 'I validate in a single 9x9 pass using row, column, and box sets (or 9-bit masks), mapping `(r, c)` to box `(r // 3) * 3 + (c // 3)` in O(1) per cell.',
    },
    productionUseCase: {
      system: 'Constraint Validation in Puzzle & Timetable Engines',
      detail: 'Exam-timetabling and puzzle-verification backends use row/col/block bitsets to reject invalid states before backtracking.',
    },
  },
  {
    day: 66,
    visualKind: 'backtrack',
    defaultInput: '[1, 2, 3]',
    constraints: '0 <= nums.length <= 10, unique elements, -10 <= nums[i] <= 10',
    patternDetector: {
      question: 'When generating all `2^n` subsets, why must you append `cur[:]` instead of `cur`?',
      options: [
        'Python lists cannot be nested inside another list',
        'Appending `cur` makes the algorithm O(2^n) instead of O(n)',
        '`cur` is mutated in-place by `append`/`pop`, so appending a reference makes every result entry end up `[]`',
        '`cur[:]` automatically sorts the subset',
      ],
      correctIndex: 2,
      targetComplexity: 'O(n * 2^n) time, O(n) auxiliary recursion space',
      invariant: 'Looping from `start` forward ensures indices in `cur` are strictly increasing, generating every subset exactly once.',
    },
    bugHunt: {
      title: 'Appending Mutable List Reference Instead of Shallow Copy',
      buggyCode: `def subsets(nums):
    res = []
    def bt(start, cur):
        res.append(cur)
        for i in range(start, len(nums)):
            cur.append(nums[i])
            bt(i + 1, cur)
            cur.pop()
    bt(0, [])
    return res`,
      bugLine: 4,
      hint: '`cur` gets emptied by `cur.pop()` before `bt` finishes—what will `res` contain at the end?',
      fixSummary: 'Append a snapshot copy `res.append(cur[:])` (or `list(cur)`) so later mutations do not wipe saved subsets.',
    },
    parsons: {
      prompt: 'Order the `subsets` backtracking loop:',
      orderedLines: [
        'def bt(start, cur):',
        '    res.append(cur[:])',
        '    for i in range(start, len(nums)):',
        '        cur.append(nums[i])',
        '        bt(i + 1, cur)',
        '        cur.pop()',
      ],
    },
    tradeoffs: {
      bruteForce: 'Bitmask iteration (`0 .. 2^n - 1`) also takes O(n * 2^n) time without recursion stack.',
      optimal: 'Backtracking with `start` generalizes cleanly to pruning constraints and duplicate-skipping (`Subsets II`).',
      edgeCases: [
        'Empty input `[]` -> `[[]]`',
        'Sorting `nums` upfront yields subsets in lexicographical order',
        'Single element `[0]` -> `[[], [0]]`',
      ],
      interviewScript: 'At each recursion step I snapshot `cur[:]` into `res`, then iterate `i` from `start` onward: append `nums[i]`, recurse at `i + 1`, and pop to restore `cur`, yielding all `2^n` subsets in O(n * 2^n).',
    },
    productionUseCase: {
      system: 'Feature Flag & A/B Combination Testing',
      detail: 'Test harnesses enumerate combinations of configuration flags or compiler passes using power-set generation.',
    },
  },
  {
    day: 67,
    visualKind: 'backtrack',
    defaultInput: '[1, 2, 3]',
    constraints: '1 <= nums.length <= 6, distinct integers',
    patternDetector: {
      question: 'Why does `permute` iterate `i` from `0` to `len(nums) - 1` with a `used` array instead of advancing a `start` index?',
      options: [
        'Because `start` cannot handle negative numbers',
        'To reduce time complexity from O(n!) to O(2^n)',
        'Because `used` sorts the output in descending order',
        'Order matters in permutations, so elements at earlier indices can still be chosen after later ones',
      ],
      correctIndex: 3,
      targetComplexity: 'O(n * n!) time, O(n) auxiliary space',
      invariant: '`used[i]` is True iff `nums[i]` is currently in `cur`, guaranteeing each permutation contains every element once.',
    },
    bugHunt: {
      title: 'Forgetting to Reset `used[i] = False` on Backtrack',
      buggyCode: `def permute(nums):
    res, used = [], [False] * len(nums)
    def bt(cur):
        if len(cur) == len(nums): res.append(cur[:]); return
        for i in range(len(nums)):
            if not used[i]:
                used[i] = True; cur.append(nums[i])
                bt(cur)
                cur.pop()
    bt([]); return res`,
      bugLine: 9,
      hint: '`cur.pop()` removes `nums[i]`, yet `used[i]` stays `True` forever!',
      fixSummary: 'Add `used[i] = False` right after `cur.pop()` so `nums[i]` is available for other positions.',
    },
    parsons: {
      prompt: 'Order the `permute` backtracking steps:',
      orderedLines: [
        'if len(cur) == len(nums): res.append(cur[:]); return',
        'for i in range(len(nums)):',
        '    if not used[i]:',
        '        used[i] = True; cur.append(nums[i])',
        '        bt(cur)',
        '        cur.pop(); used[i] = False',
      ],
    },
    tradeoffs: {
      bruteForce: 'Filtering all `n^n` length-`n` tuples wastes exponential effort on repeated-element branches.',
      optimal: 'Tracking `used[i]` (or swapping in place) explores only the `n!` valid permutations in O(n * n!) time.',
      edgeCases: [
        'Single element `[1]` -> `[[1]]`',
        'Two elements `[0, 1]` -> `[[0, 1], [1, 0]]`',
        'Sorting `nums` beforehand produces permutations in lexicographical order',
      ],
      interviewScript: 'Unlike subsets, permutations depend on order, so I loop over all indices `0..n-1` skipping `used[i]`, mark `used[i] = True`, recurse, and undo both `cur.pop()` and `used[i] = False`.',
    },
    productionUseCase: {
      system: 'Traveling Salesperson & Brute-Force Schedule Verification',
      detail: 'Small-scale route optimizers and compiler instruction-scheduling verifiers enumerate task orderings with permutation backtracking.',
    },
  },
  {
    day: 68,
    visualKind: 'backtrack',
    defaultInput: '[2, 3, 6, 7]',
    constraints: '1 <= candidates.length <= 30, distinct positives, 1 <= target <= 40',
    patternDetector: {
      question: 'In `combination_sum`, why do we recurse with `bt(i, rem - candidates[i], cur)` rather than `bt(0, ...)` or `bt(i + 1, ...)`?',
      options: [
        'Passing `i` allows reusing `candidates[i]` while forbidding earlier indices so permutation duplicates are avoided',
        'Passing `0` causes a syntax error in Python',
        'Passing `i + 1` allows unlimited reuse of `candidates[i]`',
        'Passing `i` makes the runtime polynomial O(n^2)',
      ],
      correctIndex: 0,
      targetComplexity: 'O(N^(T/M + 1)) worst-case time (T=target, M=min candidate), O(T/M) space',
      invariant: 'Candidate indices in `cur` are non-decreasing (`>= start`), and sorting lets us `break` whenever `candidates[i] > rem`.',
    },
    bugHunt: {
      title: 'Passing `i + 1` Instead of `i` Blocks Unlimited Candidate Reuse',
      buggyCode: `def combination_sum(candidates, target):
    candidates.sort(); res = []
    def bt(start, rem, cur):
        if rem == 0: res.append(cur[:]); return
        for i in range(start, len(candidates)):
            if candidates[i] > rem: break
            cur.append(candidates[i])
            bt(i + 1, rem - candidates[i], cur)
            cur.pop()
    bt(0, target, []); return res`,
      bugLine: 8,
      hint: 'Can `[2, 2, 3]` be formed for target 7 if the recursive call advances to `i + 1`?',
      fixSummary: 'Pass `i` instead of `i + 1` (`bt(i, rem - candidates[i], cur)`) so the same candidate can be chosen multiple times.',
    },
    parsons: {
      prompt: 'Order the sorted-pruned `combination_sum` backtracking steps:',
      orderedLines: [
        'candidates.sort()',
        'if rem == 0: res.append(cur[:]); return',
        'for i in range(start, len(candidates)):',
        '    if candidates[i] > rem: break',
        '    cur.append(candidates[i]); bt(i, rem - candidates[i], cur)',
        '    cur.pop()',
      ],
    },
    tradeoffs: {
      bruteForce: 'Without sorting and `break`, the search keeps exploring candidates larger than `rem`.',
      optimal: 'Sorting + `if candidates[i] > rem: break` prunes dead subtrees immediately.',
      edgeCases: [
        'No combination reaches `target` (`[2]`, `1`) -> `[]`',
        'Single candidate divides `target` (`[2]`, `6` -> `[[2, 2, 2]]`)',
        'Must copy `cur[:]` when `rem == 0`',
      ],
      interviewScript: 'I sort `candidates` upfront so `candidates[i] > rem` can `break` early. Recursing with index `i` permits unlimited reuse of `candidates[i]` while enforcing non-decreasing order to avoid duplicate permutations.',
    },
    productionUseCase: {
      system: 'Package Sizing & Change-Making Enumerators',
      detail: 'Warehouse packing and billing systems enumerate valid bundle combinations hitting an exact target weight or invoice amount.',
    },
  },
  {
    day: 69,
    visualKind: 'backtrack',
    defaultInput: '[1, 2, 3]',
    constraints: '1 <= m, n <= 6, 1 <= word.length <= 15',
    patternDetector: {
      question: 'In Word Search (`exist`), why must `board[r][c]` be restored from `"#"` back to its original character after DFS returns?',
      options: [
        'Otherwise Python throws an IndexError on the next row',
        'Because failing one path through `(r, c)` must not block a different path from using `(r, c)` later',
        'To convert the grid into a connected island count',
        'Because `"#"` only masks horizontal neighbors',
      ],
      correctIndex: 1,
      targetComplexity: 'O(R * C * 3^L) time (L = len(word)), O(L) recursion space',
      invariant: 'On entry to `dfs(r, c, idx)`, every cell marked `"#"` belongs strictly to the current active prefix `word[:idx]`.',
    },
    bugHunt: {
      title: 'Not Restoring Board Cell After Failed Path in Word Search',
      buggyCode: `def exist(board, word):
    R, C = len(board), len(board[0])
    def dfs(r, c, i):
        if i == len(word): return True
        if r < 0 or r >= R or c < 0 or c >= C or board[r][c] != word[i]:
            return False
        board[r][c] = '#'
        return (dfs(r+1,c,i+1) or dfs(r-1,c,i+1) or
                dfs(r,c+1,i+1) or dfs(r,c-1,i+1))
    return any(dfs(r, c, 0) for r in range(R) for c in range(C))`,
      bugLine: 8,
      hint: 'Once `board[r][c] = "#"` runs and the path returns `False`, the cell stays `"#"` forever!',
      fixSummary: 'Save `tmp = board[r][c]`, compute `found = ...`, restore `board[r][c] = tmp`, and then `return found`.',
    },
    parsons: {
      prompt: 'Order the grid DFS backtracking steps for `exist`:',
      orderedLines: [
        'if i == len(word): return True',
        'if r < 0 or r >= R or c < 0 or c >= C or board[r][c] != word[i]: return False',
        'tmp, board[r][c] = board[r][c], "#"',
        'found = dfs(r+1,c,i+1) or dfs(r-1,c,i+1) or dfs(r,c+1,i+1) or dfs(r,c-1,i+1)',
        'board[r][c] = tmp',
        'return found',
      ],
    },
    tradeoffs: {
      bruteForce: 'Allocating a fresh `visited` set copy per recursive call wastes O(R * C) memory at every branch.',
      optimal: 'In-place masking (`"#"`) + restore takes O(1) extra memory per frame and O(L) stack space total.',
      edgeCases: [
        '1x1 board matching 1-letter word -> True (`i == len(word)` checked BEFORE bounds)',
        'Word requires reusing a cell (`"ABCB"`) -> blocked by `"#"` -> False',
        'Early prune: reverse `word` if `word[-1]` is rarer on the board than `word[0]`',
      ],
      interviewScript: 'I launch DFS from every cell matching `word[0]`, check `i == len(word)` first, temporarily mask `board[r][c] = "#"` so a path cannot cross itself, explore 4 neighbors, and restore the letter on backtrack.',
    },
    productionUseCase: {
      system: 'Crossword / Boggle Solvers & Spatial Pattern Matching',
      detail: 'Word-puzzle engines and 2D sequence matchers search non-intersecting paths over character grids using restore-on-backtrack DFS.',
    },
  },
  {
    day: 70,
    visualKind: 'backtrack',
    defaultInput: '[1, 2, 3]',
    constraints: '1 <= s.length <= 16, lowercase English letters',
    patternDetector: {
      question: 'How do you decompose a string into all palindrome partitions via backtracking?',
      options: [
        'Sort characters of `s` and group duplicates',
        'Find only the longest palindrome substring greedily',
        'Try every prefix `s[start:end]`; when it is a palindrome, push it and recurse from `end` until `start == len(s)`',
        'Split `s` strictly into substrings of length 2',
      ],
      correctIndex: 2,
      targetComplexity: 'O(n * 2^n) time, O(n) stack space (or O(n^2) with palindrome DP table)',
      invariant: 'At `bt(start, cur)`, all segments already in `cur` are valid palindromes partitioning `s[:start]`.',
    },
    bugHunt: {
      title: 'Off-by-One End Slice Missing Last Character in Partition',
      buggyCode: `def partition(s):
    res = []
    def bt(st, cur):
        if st == len(s): res.append(cur[:]); return
        for en in range(st + 1, len(s)):
            sub = s[st:en]
            if sub == sub[::-1]:
                cur.append(sub); bt(en, cur); cur.pop()
    bt(0, [])
    return res`,
      bugLine: 5,
      hint: '`range(st + 1, len(s))` stops at `len(s) - 1`, so `s[st:len(s)]` is never tried!',
      fixSummary: 'Change upper bound to `len(s) + 1`: `for en in range(st + 1, len(s) + 1):` so the final character/suffix is included.',
    },
    parsons: {
      prompt: 'Order the `partition` backtracking steps:',
      orderedLines: [
        'def bt(st, cur):',
        '    if st == len(s): res.append(cur[:]); return',
        '    for en in range(st + 1, len(s) + 1):',
        '        sub = s[st:en]',
        '        if sub == sub[::-1]:',
        '            cur.append(sub); bt(en, cur); cur.pop()',
      ],
    },
    tradeoffs: {
      bruteForce: 'Generating all `2^(n-1)` cut combinations first and checking palindromes afterward skips early pruning.',
      optimal: 'Pruning non-palindromic prefixes during backtracking (optionally with an O(n^2) precomputed `is_pal[i][j]` table) avoids dead subtrees.',
      edgeCases: [
        'Single character `"a"` -> `[["a"]]`',
        'All identical `"aaa"` -> `2^(n-1) = 4` partitions',
        'All distinct `"abc"` -> only single-letter partition `[["a", "b", "c"]]`',
      ],
      interviewScript: 'I recurse from `st` over every ending index `st + 1 .. len(s)`. Whenever `s[st:en]` is a palindrome, I append it, recurse from `en`, and pop on backtrack, hitting `st == len(s)` to record a valid partition.',
    },
    productionUseCase: {
      system: 'NLP Word Segmentation & Tokenization Lattices',
      detail: 'Dictionary-based tokenizers enumerate all valid prefix decompositions of unspaced strings using identical prefix-pruned backtracking.',
    },
  },
  {
    day: 71,
    visualKind: 'backtrack',
    defaultInput: '[1, 2, 3]',
    constraints: '1 <= n <= 5, n x n grid of 0 (blocked) and 1 (open)',
    patternDetector: {
      question: 'Why does iterating directions in `D, L, R, U` order emit Rat in a Maze paths in sorted lexicographical order?',
      options: [
        'Because Down always gives the shortest path',
        'Because DFS automatically sorts output lists',
        'Because Up cannot reach the bottom-right corner',
        'Because `"D" < "L" < "R" < "U"` alphabetically, so DFS explores smaller prefixes first',
      ],
      correctIndex: 3,
      targetComplexity: 'O(3^(n^2)) worst-case path enumeration, O(n^2) recursion space',
      invariant: '`maze[r][c]` is `0` while `(r, c)` lies on the current active path and restored to `1` upon backtrack.',
    },
    bugHunt: {
      title: 'Missing Origin Blocked Check in Rat in a Maze',
      buggyCode: `def find_path(maze, n):
    res, dirs = [], [('D', 1, 0), ('L', 0, -1), ('R', 0, 1), ('U', -1, 0)]
    def dfs(r, c, path):
        if r == n - 1 and c == n - 1: res.append(''.join(path)); return
        maze[r][c] = 0
        for ch, dr, dc in dirs:
            nr, nc = r + dr, c + dc
            if 0 <= nr < n and 0 <= nc < n and maze[nr][nc] == 1: path.append(ch); dfs(nr, nc, path); path.pop()
        maze[r][c] = 1
    dfs(0, 0, []); return res`,
      bugLine: 10,
      hint: 'What happens if `maze[0][0] == 0`? `dfs(0, 0, [])` still runs and might return `[""]` if `n == 1` or explore from a wall!',
      fixSummary: 'Guard before starting: `if not n or maze[0][0] == 0 or maze[n - 1][n - 1] == 0: return []`.',
    },
    parsons: {
      prompt: 'Order the Rat in a Maze DFS backtracking steps:',
      orderedLines: [
        'if not n or maze[0][0] == 0 or maze[n-1][n-1] == 0: return []',
        'if r == n - 1 and c == n - 1: res.append("".join(path)); return',
        'g[r][c] = 0',
        'for ch, dr, dc in [("D",1,0), ("L",0,-1), ("R",0,1), ("U",-1,0)]:',
        '    if valid(nr, nc): path.append(ch); dfs(nr, nc, path); path.pop()',
        'g[r][c] = 1',
      ],
    },
    tradeoffs: {
      bruteForce: 'Enumerating all `4^(n^2)` move sequences without visited masking loops endlessly on cycles.',
      optimal: 'Temporarily setting `g[r][c] = 0` prevents cycles while restoring `1` allows other valid routes through `(r, c)`.',
      edgeCases: [
        'Start `(0, 0)` or goal `(n-1, n-1)` is `0` -> `[]`',
        '1x1 open maze `[[1]]` -> `[""]`',
        'No open path -> `[]`',
      ],
      interviewScript: 'After confirming `(0, 0)` and `(n-1, n-1)` are open, I run DFS trying `D, L, R, U` in alphabetical order, marking visited cells `0` on entry and restoring `1` on exit so all simple paths are found cleanly.',
    },
    productionUseCase: {
      system: 'Robotics Motion Planning & Maze Solvers',
      detail: 'Path-enumeration planners explore alternative obstacle-free trajectories on discrete occupancy grids using backtracking DFS.',
    },
  },
  {
    day: 72,
    visualKind: 'backtrack',
    defaultInput: '[2, 3]',
    constraints: '0 <= digits.length <= 4, digits[i] in "2".."9"',
    patternDetector: {
      question: 'When should a problem use Backtracking (`letter_combinations`) instead of Dynamic Programming?',
      options: [
        'When you must explicitly output every valid combination rather than only a count or optimal scalar value',
        'Whenever the input is a numeric string',
        'When `n` is up to `10^6`',
        'Only when digits have equal numbers of letters',
      ],
      correctIndex: 0,
      targetComplexity: 'O(4^n * n) time, O(n) recursion space',
      invariant: 'At depth `idx`, `cur` contains one mapped letter for each of `digits[0..idx-1]`.',
    },
    bugHunt: {
      title: 'Returning `[""]` Instead of `[]` on Empty Input Digits',
      buggyCode: `def letter_combinations(digits):
    phone = {'2':'abc','3':'def','4':'ghi','5':'jkl','6':'mno','7':'pqrs','8':'tuv','9':'wxyz'}
    res = []
    def bt(i, cur):
        if i == len(digits):
            res.append(''.join(cur)); return
        for ch in phone[digits[i]]:
            cur.append(ch); bt(i + 1, cur); cur.pop()
    bt(0, [])
    return res`,
      bugLine: 9,
      hint: 'When `digits == ""`, `bt(0, [])` hits `i == len("") == 0` immediately and appends `""`!',
      fixSummary: 'Add `if not digits: return []` at the top of `letter_combinations` before calling `bt(0, [])`.',
    },
    parsons: {
      prompt: 'Order the `letter_combinations` backtracking steps:',
      orderedLines: [
        'if not digits: return []',
        'def bt(i, cur):',
        '    if i == len(digits): res.append("".join(cur)); return',
        '    for ch in phone[digits[i]]:',
        '        cur.append(ch); bt(i + 1, cur); cur.pop()',
        'bt(0, []); return res',
      ],
    },
    tradeoffs: {
      bruteForce: 'Nested loops cannot handle variable-length `digits` strings dynamically.',
      optimal: 'Backtracking (or iterative BFS queue expansion) builds all Cartesian-product strings in O(4^n * n) time.',
      edgeCases: [
        'Empty string `""` -> `[]` (NOT `[""]`)',
        'Digits `"7"` and `"9"` map to 4 letters (`"pqrs"`, `"wxyz"`), not 3',
        'Single digit `"2"` -> `["a", "b", "c"]`',
      ],
      interviewScript: 'I return `[]` immediately for empty `digits`, then recurse by index `i`: for each letter mapped from `digits[i]`, append to a mutable list, recurse `i + 1`, and pop, joining at `i == len(digits)` in O(4^n * n) time.',
    },
    productionUseCase: {
      system: 'T9 Predictive Text & Mnemonic Vanity-Number Generators',
      detail: 'Telecom vanity-number tools and multi-tap input decoders expand numeric keypads into candidate letter strings.',
    },
  },
];
