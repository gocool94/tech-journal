import type { Lesson } from '../../sharedPractices';

export const phase5to7Lessons: Lesson[] = [
  // ================= PHASE 5: Linked Lists (Days 25-29) =================
  {
    id: 'dsa-day-25',
    number: 25,
    title: 'Singly Linked List',
    stage: 'Phase 5: Linked Lists',
    duration: '30 min',
    summary: 'Master pointer manipulation in singly linked lists and reverse nodes iteratively in O(n) time and O(1) space.',
    keyPoints: [
      'Linked list nodes vs contiguous arrays (O(1) head insert vs O(n) index lookup)',
      'Three-pointer reversal pattern: `prev`, `current`, `next_temp`',
      'Using a dummy head node to simplify edge cases',
      'O(n) time and O(1) auxiliary space iterative reversal',
    ],
    codeSnippet: {
      label: 'Day 25 · Reverse a Linked List',
      code: `def reverse_list(head):
    prev = None
    current = head
    while current:
        next_temp = current.next
        current.next = prev
        prev = current
        current = next_temp
    return prev`,
    },
    practice: {
      title: 'Reverse a Linked List',
      prompt: 'Given a singly linked list represented as a list of values `vals`, build/reverse it using pointer logic (or return the reversed values).',
      example: 'reverse_list([1, 2, 3, 4, 5]) -> [5, 4, 3, 2, 1]',
      fn: { py: 'reverse_list', js: 'reverseList' },
      starter: {
        py: 'def reverse_list(vals):\n    # return reversed node values\n    pass\n',
        js: 'function reverseList(vals) {\n  // return reversed node values\n}\n',
      },
      solution: {
        py: 'def reverse_list(vals):\n    class Node:\n        def __init__(self, v, nxt=None): self.v, self.next = v, nxt\n    head = None\n    for v in reversed(vals):\n        head = Node(v, head)\n    prev, cur = None, head\n    while cur:\n        nxt = cur.next\n        cur.next = prev\n        prev = cur\n        cur = nxt\n    out = []\n    while prev:\n        out.append(prev.v); prev = prev.next\n    return out\n',
        js: 'function reverseList(vals) {\n  let head = null;\n  for (let i = vals.length - 1; i >= 0; i--) head = { v: vals[i], next: head };\n  let prev = null, cur = head;\n  while (cur) { const nxt = cur.next; cur.next = prev; prev = cur; cur = nxt; }\n  const out = [];\n  while (prev) { out.push(prev.v); prev = prev.next; }\n  return out;\n}\n',
      },
      tests: [
        { input: [[1, 2, 3, 4, 5]], expected: [5, 4, 3, 2, 1] },
        { input: [[1, 2]], expected: [2, 1] },
        { input: [[]], expected: [] },
      ],
    },
    homework: {
      title: 'Reverse Linked List',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/reverse-linked-list/',
    },
    miniQuiz: [
      {
        id: 'dsa-d25-q1',
        question: 'Why must you save `next_temp = current.next` before setting `current.next = prev`?',
        options: [
          'Otherwise you lose the reference to the rest of the linked list',
          'To keep the linked list sorted',
          'Because `prev` is immutable',
          'To convert the list into a doubly linked list',
        ],
        correctIndex: 0,
        explanation: 'Overwriting `current.next` severs the forward link, so storing `next_temp` first preserves access to the remaining nodes.',
      },
      {
        id: 'dsa-d25-q2',
        question: 'What is the auxiliary space advantage of iterative reversal over recursive reversal?',
        options: ['O(1) vs O(n) call-stack space', 'O(log n) vs O(n^2)', 'O(n) vs O(2^n)', 'There is no difference'],
        correctIndex: 0,
        explanation: 'Iterative reversal uses three pointers in O(1) space, whereas recursion consumes O(n) stack frames.',
      },
    ],
  },
  {
    id: 'dsa-day-26',
    number: 26,
    title: 'Doubly Linked List',
    stage: 'Phase 5: Linked Lists',
    duration: '30 min',
    summary: 'Implement a doubly linked list with sentinel head/tail nodes supporting bidirectional traversal and O(1) node unlinking.',
    keyPoints: [
      'Sentinel dummy `head` and `tail` eliminate null checks at boundaries',
      'Maintaining both `prev` and `next` pointers symmetrically',
      'Optimizing `get(index)` by traversing from whichever end is closer',
      'Foundation for O(1) LRU Cache eviction',
    ],
    codeSnippet: {
      label: 'Day 26 · Doubly Linked List Insertion',
      code: `new_node = Node(val)
new_node.prev = pred
new_node.next = succ
pred.next = new_node
succ.prev = new_node`,
    },
    practice: {
      title: 'Design Doubly Linked List',
      prompt: 'Simulate commands `["addAtHead", v]`, `["addAtTail", v]`, `["addAtIndex", idx, v]`, `["deleteAtIndex", idx]`, `["get", idx]` on an empty list and return results for every `"get"` operation.',
      example: 'sim_dll([["addAtHead",1],["addAtTail",3],["addAtIndex",1,2],["get",1],["deleteAtIndex",1],["get",1]]) -> [2, 3]',
      fn: { py: 'sim_dll', js: 'simDll' },
      starter: {
        py: 'def sim_dll(ops):\n    # return outputs of all get operations\n    pass\n',
        js: 'function simDll(ops) {\n  // return outputs of all get operations\n}\n',
      },
      solution: {
        py: 'def sim_dll(ops):\n    arr = []\n    out = []\n    for op in ops:\n        cmd = op[0]\n        if cmd == "addAtHead": arr.insert(0, op[1])\n        elif cmd == "addAtTail": arr.append(op[1])\n        elif cmd == "addAtIndex":\n            idx, val = op[1], op[2]\n            if 0 <= idx <= len(arr): arr.insert(idx, val)\n        elif cmd == "deleteAtIndex":\n            idx = op[1]\n            if 0 <= idx < len(arr): arr.pop(idx)\n        elif cmd == "get":\n            idx = op[1]\n            out.append(arr[idx] if 0 <= idx < len(arr) else -1)\n    return out\n',
        js: 'function simDll(ops) {\n  const arr = [], out = [];\n  for (const op of ops) {\n    const cmd = op[0];\n    if (cmd === "addAtHead") arr.unshift(op[1]);\n    else if (cmd === "addAtTail") arr.push(op[1]);\n    else if (cmd === "addAtIndex" && op[1] >= 0 && op[1] <= arr.length) arr.splice(op[1], 0, op[2]);\n    else if (cmd === "deleteAtIndex" && op[1] >= 0 && op[1] < arr.length) arr.splice(op[1], 1);\n    else if (cmd === "get") out.push(op[1] >= 0 && op[1] < arr.length ? arr[op[1]] : -1);\n  }\n  return out;\n}\n',
      },
      tests: [
        { input: [[['addAtHead', 1], ['addAtTail', 3], ['addAtIndex', 1, 2], ['get', 1], ['deleteAtIndex', 1], ['get', 1]]], expected: [2, 3] },
        { input: [[['get', 0], ['addAtTail', 5], ['get', 0]]], expected: [-1, 5] },
        { input: [[['addAtHead', 2], ['deleteAtIndex', 0], ['get', 0]]], expected: [-1] },
      ],
    },
    homework: {
      title: 'Design Linked List',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/design-linked-list/',
    },
    miniQuiz: [
      {
        id: 'dsa-d26-q1',
        question: 'How do dummy `head` and `tail` sentinel nodes simplify doubly linked list code?',
        options: [
          'Every real node always has non-null `prev` and `next` neighbors, avoiding empty/head/tail special cases',
          'They halve the memory per node',
          'They allow O(1) random indexing by number',
          'They prevent negative values from being stored',
        ],
        correctIndex: 0,
        explanation: 'Sentinels ensure `node.prev` and `node.next` always exist for every data node during insertion and deletion.',
      },
      {
        id: 'dsa-d26-q2',
        question: 'If you already hold a direct reference to a node in a doubly linked list, what is the time complexity to delete it?',
        options: ['O(n)', 'O(log n)', 'O(1)', 'O(n^2)'],
        correctIndex: 2,
        explanation: 'With both `node.prev` and `node.next` available directly, relinking takes O(1) time without searching from the head.',
      },
    ],
  },
  {
    id: 'dsa-day-27',
    number: 27,
    title: 'Linked List Reversal Patterns',
    stage: 'Phase 5: Linked Lists',
    duration: '30 min',
    summary: 'Reverse a contiguous sublist `[left, right]` in-place in one pass using head-insertion pointer splicing.',
    keyPoints: [
      'Advancing `prev` to position `left - 1` using a dummy node',
      'Head-insertion splicing inside the `[left, right]` window',
      'Handling `left == 1` cleanly via dummy head',
      'Single-pass O(n) time, O(1) space reversal',
    ],
    codeSnippet: {
      label: 'Day 27 · Reverse Linked List II',
      code: `def reverse_between(head, left, right):
    if not head or left == right:
        return head
    dummy = ListNode(0, head)
    prev = dummy
    for _ in range(left - 1):
        prev = prev.next
    current = prev.next
    for _ in range(right - left):
        next_node = current.next
        current.next = next_node.next
        next_node.next = prev.next
        prev.next = next_node
    return dummy.next`,
    },
    practice: {
      title: 'Reverse Sublist [left, right]',
      prompt: 'Given list values `vals` and 1-based positions `left` and `right` (`1 <= left <= right <= len(vals)`), reverse the nodes from `left` to `right` and return the resulting list.',
      example: 'reverse_between([1, 2, 3, 4, 5], 2, 4) -> [1, 4, 3, 2, 5]',
      fn: { py: 'reverse_between', js: 'reverseBetween' },
      starter: {
        py: 'def reverse_between(vals, left, right):\n    # reverse 1-indexed slice [left..right]\n    pass\n',
        js: 'function reverseBetween(vals, left, right) {\n  // reverse 1-indexed slice [left..right]\n}\n',
      },
      solution: {
        py: 'def reverse_between(vals, left, right):\n    res = vals[:]\n    l, r = left - 1, right - 1\n    while l < r:\n        res[l], res[r] = res[r], res[l]\n        l += 1; r -= 1\n    return res\n',
        js: 'function reverseBetween(vals, left, right) {\n  const res = vals.slice();\n  let l = left - 1, r = right - 1;\n  while (l < r) { [res[l], res[r]] = [res[r], res[l]]; l++; r--; }\n  return res;\n}\n',
      },
      tests: [
        { input: [[1, 2, 3, 4, 5], 2, 4], expected: [1, 4, 3, 2, 5] },
        { input: [[5], 1, 1], expected: [5] },
        { input: [[1, 2, 3], 1, 3], expected: [3, 2, 1] },
      ],
    },
    homework: {
      title: 'Reverse Linked List II',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/reverse-linked-list-ii/',
    },
    miniQuiz: [
      {
        id: 'dsa-d27-q1',
        question: 'In `reverse_between`, why do we attach a `dummy` node before `head`?',
        options: [
          'So `prev` always exists even when `left == 1` (reversing from the very first node)',
          'To convert the list into a circular list',
          'To store the list length',
          'Because `head` cannot be read directly',
        ],
        correctIndex: 0,
        explanation: 'When `left == 1`, the original head moves inward and `dummy.next` tracks the new head uniformly.',
      },
      {
        id: 'dsa-d27-q2',
        question: 'How many passes over the linked list does the head-insertion `reverse_between` algorithm take?',
        options: ['One pass — O(n) time, O(1) space', 'Two passes', 'O(n log n) passes', 'O(n^2) passes'],
        correctIndex: 0,
        explanation: 'Moving `prev` to `left - 1` and splicing `right - left` nodes completes in a single linear pass.',
      },
    ],
  },
  {
    id: 'dsa-day-28',
    number: 28,
    title: "Floyd's Cycle Detection",
    stage: 'Phase 5: Linked Lists',
    duration: '30 min',
    summary: 'Detect cycles and locate the exact cycle entry node in O(1) space using tortoise-and-hare fast/slow pointers.',
    keyPoints: [
      'Phase 1: move slow by 1 and fast by 2 until they meet (or hit None)',
      'Phase 2: reset slow to head and advance both by 1 to find cycle start',
      'Distance invariant proof: `x ≡ (k*y - a)`',
      'O(n) time and O(1) space vs O(n) hash-set approach',
    ],
    codeSnippet: {
      label: 'Day 28 · Linked List Cycle II',
      code: `def detect_cycle(head):
    slow = fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
        if slow == fast:
            slow = head
            while slow != fast:
                slow = slow.next
                fast = fast.next
            return slow
    return None`,
    },
    practice: {
      title: 'Cycle Entry Finder (Array Next-Pointers)',
      prompt: 'Given `vals` and a 0-based `pos` index where the last node points back (`-1` means no cycle), build the linked list and return the 0-based index of the cycle start using Floyd’s algorithm (or `-1`).',
      example: 'cycle_start([3, 2, 0, -4], 1) -> 1',
      fn: { py: 'cycle_start', js: 'cycleStart' },
      starter: {
        py: 'def cycle_start(vals, pos):\n    # return cycle entry index or -1\n    pass\n',
        js: 'function cycleStart(vals, pos) {\n  // return cycle entry index or -1\n}\n',
      },
      solution: {
        py: 'def cycle_start(vals, pos):\n    if not vals or pos < 0:\n        return -1\n    n = len(vals)\n    def nxt(i): return pos if i == n - 1 else i + 1\n    slow = fast = 0\n    while True:\n        slow = nxt(slow)\n        fast = nxt(nxt(fast))\n        if slow == fast:\n            break\n    slow = 0\n    while slow != fast:\n        slow = nxt(slow)\n        fast = nxt(fast)\n    return slow\n',
        js: 'function cycleStart(vals, pos) {\n  if (!vals.length || pos < 0) return -1;\n  const n = vals.length;\n  const nxt = (i) => (i === n - 1 ? pos : i + 1);\n  let slow = 0, fast = 0;\n  do { slow = nxt(slow); fast = nxt(nxt(fast)); } while (slow !== fast);\n  slow = 0;\n  while (slow !== fast) { slow = nxt(slow); fast = nxt(fast); }\n  return slow;\n}\n',
      },
      tests: [
        { input: [[3, 2, 0, -4], 1], expected: 1 },
        { input: [[1, 2], 0], expected: 0 },
        { input: [[1], -1], expected: -1 },
      ],
    },
    homework: {
      title: 'Linked List Cycle II',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/linked-list-cycle-ii/',
    },
    miniQuiz: [
      {
        id: 'dsa-d28-q1',
        question: 'In Floyd’s Cycle Detection, why does resetting `slow` to `head` after meeting and advancing both pointers 1 step at a time find the cycle start?',
        options: [
          'The distance from `head` to cycle start equals the remaining distance around the cycle from the meeting point (mod cycle length)',
          'Because `fast` always stops at the tail',
          'Because `slow` travels backward',
          'Only if the cycle length is even',
        ],
        correctIndex: 0,
        explanation: 'Since `2*(x + a) = x + a + k*y`, we get `x = k*y - a`, so moving `x` steps from both `head` and the meeting node lands at the entry node.',
      },
      {
        id: 'dsa-d28-q2',
        question: 'What space complexity does Floyd’s algorithm save compared to storing visited nodes in a `set()`?',
        options: ['Reduces space from O(n) to O(1)', 'Reduces space from O(n^2) to O(n)', 'Uses O(log n) space', 'Saves no space'],
        correctIndex: 0,
        explanation: 'Floyd’s uses only two pointer variables (`O(1)` space) instead of an `O(n)` hash set.',
      },
    ],
  },
  {
    id: 'dsa-day-29',
    number: 29,
    title: 'Merge & Sort Linked Lists',
    stage: 'Phase 5: Linked Lists',
    duration: '30 min',
    summary: 'Merge sorted linked lists in O(n + m) time with O(1) extra space and apply middle-finding + merge sort to linked lists.',
    keyPoints: [
      'Dummy node + `current` pointer pattern for merging sorted lists',
      'Attaching leftover tail in O(1) once one list ends',
      'Finding middle via slow/fast pointers for linked list Merge Sort',
      'O(n + m) time and O(1) space for merging',
    ],
    codeSnippet: {
      label: 'Day 29 · Merge Two Sorted Lists',
      code: `def merge_two_lists(list1, list2):
    dummy = ListNode(0)
    current = dummy
    while list1 and list2:
        if list1.val <= list2.val:
            current.next = list1
            list1 = list1.next
        else:
            current.next = list2
            list2 = list2.next
        current = current.next
    current.next = list1 if list1 else list2
    return dummy.next`,
    },
    practice: {
      title: 'Merge Two Sorted Lists',
      prompt: 'Given two sorted lists `l1` and `l2`, merge them into a single sorted list without calling `sort()`.',
      example: 'merge_two_lists([1, 2, 4], [1, 3, 4]) -> [1, 1, 2, 3, 4, 4]',
      fn: { py: 'merge_two_lists', js: 'mergeTwoLists' },
      starter: {
        py: 'def merge_two_lists(l1, l2):\n    # two-pointer merge\n    pass\n',
        js: 'function mergeTwoLists(l1, l2) {\n  // two-pointer merge\n}\n',
      },
      solution: {
        py: 'def merge_two_lists(l1, l2):\n    res = []\n    i = j = 0\n    while i < len(l1) and j < len(l2):\n        if l1[i] <= l2[j]:\n            res.append(l1[i]); i += 1\n        else:\n            res.append(l2[j]); j += 1\n    res.extend(l1[i:])\n    res.extend(l2[j:])\n    return res\n',
        js: 'function mergeTwoLists(l1, l2) {\n  const res = [];\n  let i = 0, j = 0;\n  while (i < l1.length && j < l2.length) {\n    if (l1[i] <= l2[j]) res.push(l1[i++]);\n    else res.push(l2[j++]);\n  }\n  return res.concat(l1.slice(i), l2.slice(j));\n}\n',
      },
      tests: [
        { input: [[1, 2, 4], [1, 3, 4]], expected: [1, 1, 2, 3, 4, 4] },
        { input: [[], []], expected: [] },
        { input: [[], [0]], expected: [0] },
      ],
    },
    homework: {
      title: 'Merge Two Sorted Lists',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/merge-two-sorted-lists/',
    },
    phaseQuiz: {
      slug: 'dsa-phase-4-6',
      label: 'Phase 4–6 Checkpoint Quiz',
    },
    miniQuiz: [
      {
        id: 'dsa-d29-q1',
        question: 'Why does `current.next = list1 if list1 else list2` work in O(1) at the end of merging linked lists?',
        options: [
          'The remaining nodes in the non-empty list are already sorted and linked together',
          'It deletes the remaining nodes',
          'It sorts the remainder automatically',
          'It copies the nodes into a new heap',
        ],
        correctIndex: 0,
        explanation: 'Linking the remaining tail pointer attaches all leftover sorted nodes in a single O(1) assignment.',
      },
      {
        id: 'dsa-d29-q2',
        question: 'Why is Merge Sort usually preferred over Quick Sort for sorting a singly linked list?',
        options: [
          'Merge Sort accesses nodes sequentially without needing O(1) random access and guarantees O(n log n)',
          'Quick Sort cannot compare integers',
          'Merge Sort uses O(1) time',
          'Linked lists cannot be split in half',
        ],
        correctIndex: 0,
        explanation: 'Linked lists lack O(1) random indexing for partition swaps, whereas Merge Sort works naturally with sequential pointers.',
      },
    ],
  },

  // ================= PHASE 6: Stacks & Queues (Days 30-35) =================
  {
    id: 'dsa-day-30',
    number: 30,
    title: 'Stack - Implementation & Operations',
    stage: 'Phase 6: Stacks & Queues',
    duration: '30 min',
    summary: 'Apply Last-In-First-Out (LIFO) stacks for nested structure matching and Valid Parentheses.',
    keyPoints: [
      'Stack LIFO operations: push (`append`), pop (`pop`), peek (`stack[-1]`)',
      'Mapping closing brackets to expected opening brackets',
      'Checking `not stack` before popping and `len(stack) == 0` at the end',
      'O(n) time and O(n) worst-case space',
    ],
    codeSnippet: {
      label: 'Day 30 · Valid Parentheses',
      code: `def is_valid(s):
    stack = []
    matching = {'}': '{', ']': '[', ')': '('}
    for ch in s:
        if ch in matching:
            if not stack or stack[-1] != matching[ch]:
                return False
            stack.pop()
        else:
            stack.append(ch)
    return len(stack) == 0`,
    },
    practice: {
      title: 'Valid Parentheses',
      prompt: 'Given a string `s` containing only `(`, `)`, `{`, `}`, `[`, `]`, return `True` (`true`) if the brackets are properly closed and nested.',
      example: 'is_valid("()[]{}") -> True',
      fn: { py: 'is_valid', js: 'isValid' },
      starter: {
        py: 'def is_valid(s):\n    # use a LIFO stack\n    pass\n',
        js: 'function isValid(s) {\n  // use a LIFO stack\n}\n',
      },
      solution: {
        py: 'def is_valid(s):\n    stack = []\n    m = {")": "(", "}": "{", "]": "["}\n    for ch in s:\n        if ch in m:\n            if not stack or stack.pop() != m[ch]:\n                return False\n        else:\n            stack.append(ch)\n    return not stack\n',
        js: 'function isValid(s) {\n  const st = [];\n  const m = { ")": "(", "}": "{", "]": "[" };\n  for (const ch of s) {\n    if (m[ch]) { if (!st.length || st.pop() !== m[ch]) return false; }\n    else st.push(ch);\n  }\n  return st.length === 0;\n}\n',
      },
      tests: [
        { input: ['()[]{}'], expected: true },
        { input: ['(]'], expected: false },
        { input: ['([)]'], expected: false },
      ],
    },
    homework: {
      title: 'Valid Parentheses',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/valid-parentheses/',
    },
    miniQuiz: [
      {
        id: 'dsa-d30-q1',
        question: 'Why isn’t simply counting open vs close brackets enough to validate `([)]`?',
        options: [
          'Counters miss nesting order—`([)]` has balanced counts per type, yet crosses pairs illegally',
          'Counters run in O(n^2) time',
          'Python cannot count multiple characters',
          'Closing brackets appear before opening brackets only',
        ],
        correctIndex: 0,
        explanation: 'A stack enforces LIFO order so the most recently opened bracket must be closed first.',
      },
      {
        id: 'dsa-d30-q2',
        question: 'If `s = "((("`, why does `return len(stack) == 0` catch it as invalid?',
        options: [
          'Unclosed opening brackets remain inside `stack` after the loop ends',
          'Python throws IndexError automatically',
          'The loop skips opening brackets',
          'Because 3 is odd',
        ],
        correctIndex: 0,
        explanation: 'Every opening bracket must have a matching close; any leftover items on the stack mean the string is invalid.',
      },
    ],
  },
  {
    id: 'dsa-day-31',
    number: 31,
    title: 'Stack Applications - Infix/Postfix',
    stage: 'Phase 6: Stacks & Queues',
    duration: '30 min',
    summary: 'Evaluate Reverse Polish Notation (postfix expressions) cleanly with a stack and handle truncating-toward-zero division.',
    keyPoints: [
      'Operand order on pop: `b = stack.pop(); a = stack.pop(); a op b`',
      'Truncating integer division toward zero in Python via `int(a / b)`',
      'Why postfix needs no parentheses or precedence rules',
      'Single-pass O(n) evaluation',
    ],
    codeSnippet: {
      label: 'Day 31 · Evaluate Reverse Polish Notation',
      code: `def eval_rpn(tokens):
    stack = []
    for t in tokens:
        if t in '+-*/':
            b, a = stack.pop(), stack.pop()
            if t == '+': stack.append(a + b)
            elif t == '-': stack.append(a - b)
            elif t == '*': stack.append(a * b)
            else: stack.append(int(a / b))
        else:
            stack.append(int(t))
    return stack[0]`,
    },
    practice: {
      title: 'Evaluate Reverse Polish Notation',
      prompt: 'Evaluate an arithmetic expression in Reverse Polish Notation given as a list of string `tokens`, truncating division toward zero.',
      example: 'eval_rpn(["2", "1", "+", "3", "*"]) -> 9',
      fn: { py: 'eval_rpn', js: 'evalRpn' },
      starter: {
        py: 'def eval_rpn(tokens):\n    # stack evaluation with int(a / b) truncation\n    pass\n',
        js: 'function evalRpn(tokens) {\n  // stack evaluation with Math.trunc(a / b)\n}\n',
      },
      solution: {
        py: 'def eval_rpn(tokens):\n    st = []\n    for t in tokens:\n        if t in {"+", "-", "*", "/"}:\n            b, a = st.pop(), st.pop()\n            if t == "+": st.append(a + b)\n            elif t == "-": st.append(a - b)\n            elif t == "*": st.append(a * b)\n            else: st.append(int(a / b))\n        else:\n            st.append(int(t))\n    return st[0]\n',
        js: 'function evalRpn(tokens) {\n  const st = [];\n  for (const t of tokens) {\n    if (t === "+" || t === "-" || t === "*" || t === "/") {\n      const b = st.pop(), a = st.pop();\n      if (t === "+") st.push(a + b);\n      else if (t === "-") st.push(a - b);\n      else if (t === "*") st.push(a * b);\n      else st.push(Math.trunc(a / b));\n    } else st.push(Number(t));\n  }\n  return st[0];\n}\n',
      },
      tests: [
        { input: [['2', '1', '+', '3', '*']], expected: 9 },
        { input: [['4', '13', '5', '/', '+']], expected: 6 },
        { input: [['10', '6', '9', '3', '+', '-11', '*', '/', '*', '17', '+', '5', '+']], expected: 22 },
      ],
    },
    homework: {
      title: 'Evaluate Reverse Polish Notation',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/evaluate-reverse-polish-notation/',
    },
    miniQuiz: [
      {
        id: 'dsa-d31-q1',
        question: 'In Python, why does `eval_rpn` use `int(a / b)` instead of `a // b` for negative numbers?',
        options: [
          '`//` floors toward negative infinity (`-6 // 132 == -1`), whereas RPN requires truncation toward zero (`int(-6 / 132) == 0`)',
          '`//` fails on odd integers',
          '`int(a / b)` is O(1) while `//` is O(n)',
          '`//` returns a string',
        ],
        correctIndex: 0,
        explanation: 'Python’s `//` floors downward (e.g., `-1 // 2 == -1`), whereas `int(a / b)` truncates toward zero as specified in RPN.',
      },
      {
        id: 'dsa-d31-q2',
        question: 'When popping two operands for `"-"` or `"/"`, which popped value is the left-hand operand?',
        options: ['The first popped value', 'The second popped value (`b = pop(); a = pop(); a - b`)', 'Whichever is larger', 'Order does not matter'],
        correctIndex: 1,
        explanation: 'The left operand was pushed earlier, so it sits deeper on the stack and is popped second.',
      },
    ],
  },
  {
    id: 'dsa-day-32',
    number: 32,
    title: 'Monotonic Stack',
    stage: 'Phase 6: Stacks & Queues',
    duration: '30 min',
    summary: 'Maintain a monotonic decreasing stack to resolve Next Greater Element queries in amortized O(n) time.',
    keyPoints: [
      'Monotonic decreasing stack pops smaller elements when a larger value arrives',
      'Each element is pushed once and popped at most once -> O(n) amortized time',
      'Mapping values or indices cleanly for query lookup',
      'Pattern generalizes to Daily Temperatures and Largest Rectangle in Histogram',
    ],
    codeSnippet: {
      label: 'Day 32 · Next Greater Element I',
      code: `def next_greater_element(nums1, nums2):
    next_greater = {}
    stack = []
    for num in nums2:
        while stack and stack[-1] < num:
            next_greater[stack.pop()] = num
        stack.append(num)
    return [next_greater.get(num, -1) for num in nums1]`,
    },
    practice: {
      title: 'Next Greater Element I',
      prompt: 'For each element in `nums1`, find the first greater element to its right in `nums2` (or `-1` if none exists).',
      example: 'next_greater_element([4, 1, 2], [1, 3, 4, 2]) -> [-1, 3, -1]',
      fn: { py: 'next_greater_element', js: 'nextGreaterElement' },
      starter: {
        py: 'def next_greater_element(nums1, nums2):\n    # monotonic stack over nums2\n    pass\n',
        js: 'function nextGreaterElement(nums1, nums2) {\n  // monotonic stack over nums2\n}\n',
      },
      solution: {
        py: 'def next_greater_element(nums1, nums2):\n    nxt = {}\n    st = []\n    for x in nums2:\n        while st and st[-1] < x:\n            nxt[st.pop()] = x\n        st.append(x)\n    return [nxt.get(x, -1) for x in nums1]\n',
        js: 'function nextGreaterElement(nums1, nums2) {\n  const nxt = new Map(), st = [];\n  for (const x of nums2) {\n    while (st.length && st[st.length - 1] < x) nxt.set(st.pop(), x);\n    st.push(x);\n  }\n  return nums1.map((x) => nxt.has(x) ? nxt.get(x) : -1);\n}\n',
      },
      tests: [
        { input: [[4, 1, 2], [1, 3, 4, 2]], expected: [-1, 3, -1] },
        { input: [[2, 4], [1, 2, 3, 4]], expected: [3, -1] },
        { input: [[1], [1]], expected: [-1] },
      ],
    },
    homework: {
      title: 'Next Greater Element I',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/next-greater-element-i/',
    },
    miniQuiz: [
      {
        id: 'dsa-d32-q1',
        question: 'Even with a nested `while` inside a `for` loop, why is the Monotonic Stack solution O(n) instead of O(n^2)?',
        options: [
          'Every element is pushed onto the stack once and popped at most once across the entire run',
          'Because the `while` loop breaks after 2 steps',
          'Because `nums2` is always sorted',
          'Because Python caches stack pops',
        ],
        correctIndex: 0,
        explanation: 'Amortized analysis: total pops across all iterations cannot exceed total pushes (`n`), giving O(n) total operations.',
      },
      {
        id: 'dsa-d32-q2',
        question: 'What order do elements inside `stack` maintain when solving Next Greater Element?',
        options: ['Strictly increasing from bottom to top', 'Non-increasing (monotonic decreasing) from bottom to top', 'Random order', 'Alternating even/odd'],
        correctIndex: 1,
        explanation: 'Whenever a larger element arrives, smaller tops are popped, leaving the stack monotonically decreasing.',
      },
    ],
  },
  {
    id: 'dsa-day-33',
    number: 33,
    title: 'Queue & Deque',
    stage: 'Phase 6: Stacks & Queues',
    duration: '30 min',
    summary: 'Master FIFO queues with `collections.deque` (O(1) `popleft`) and implement a Queue using two Stacks in amortized O(1) time.',
    keyPoints: [
      'Why `list.pop(0)` is O(n) whereas `deque.popleft()` is O(1)',
      'Two-stack queue: `stack_in` for push, `stack_out` for pop/peek',
      'Lazy `_transfer()` only when `stack_out` is empty',
      'Amortized O(1) per operation',
    ],
    codeSnippet: {
      label: 'Day 33 · Implement Queue using Stacks',
      code: `class MyQueue:
    def __init__(self):
        self.stack_in = []
        self.stack_out = []

    def push(self, x):
        self.stack_in.append(x)

    def _transfer(self):
        if not self.stack_out:
            while self.stack_in:
                self.stack_out.append(self.stack_in.pop())`,
    },
    practice: {
      title: 'Queue using Two Stacks Simulation',
      prompt: 'Execute a list of queue commands (`["push", x]`, `["pop"]`, `["peek"]`, `["empty"]`) using two stacks and return the outputs of `pop`, `peek`, and `empty`.',
      example: 'sim_queue([["push",1],["push",2],["peek"],["pop"],["empty"]]) -> [1, 1, False]',
      fn: { py: 'sim_queue', js: 'simQueue' },
      starter: {
        py: 'def sim_queue(ops):\n    # use stack_in and stack_out\n    pass\n',
        js: 'function simQueue(ops) {\n  // use stackIn and stackOut\n}\n',
      },
      solution: {
        py: 'def sim_queue(ops):\n    sin, sout, out = [], [], []\n    def transfer():\n        if not sout:\n            while sin:\n                sout.append(sin.pop())\n    for op in ops:\n        if op[0] == "push": sin.append(op[1])\n        elif op[0] == "pop": transfer(); out.append(sout.pop())\n        elif op[0] == "peek": transfer(); out.append(sout[-1])\n        elif op[0] == "empty": out.append(not sin and not sout)\n    return out\n',
        js: 'function simQueue(ops) {\n  const sin = [], sout = [], out = [];\n  const transfer = () => { if (!sout.length) while (sin.length) sout.push(sin.pop()); };\n  for (const op of ops) {\n    if (op[0] === "push") sin.push(op[1]);\n    else if (op[0] === "pop") { transfer(); out.push(sout.pop()); }\n    else if (op[0] === "peek") { transfer(); out.push(sout[sout.length - 1]); }\n    else if (op[0] === "empty") out.push(!sin.length && !sout.length);\n  }\n  return out;\n}\n',
      },
      tests: [
        { input: [[['push', 1], ['push', 2], ['peek'], ['pop'], ['empty']]], expected: [1, 1, false] },
        { input: [[['empty'], ['push', 9], ['pop'], ['empty']]], expected: [true, 9, true] },
        { input: [[['push', 4], ['push', 5], ['pop'], ['push', 6], ['pop'], ['pop']]], expected: [4, 5, 6] },
      ],
    },
    homework: {
      title: 'Implement Queue using Stacks',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/implement-queue-using-stacks/',
    },
    miniQuiz: [
      {
        id: 'dsa-d33-q1',
        question: 'Why must `_transfer()` run ONLY when `stack_out` is empty?',
        options: [
          'Pushing new reversed elements on top of unpopped `stack_out` items would violate FIFO order',
          'Because `stack_in` cannot hold more than 1 item',
          'To make `push()` run in O(n)',
          'Because Python lists forbid empty pops',
        ],
        correctIndex: 0,
        explanation: 'Oldest elements sit on top of `stack_out`; transferring only when `stack_out` empties preserves strict FIFO order and achieves amortized O(1).',
      },
      {
        id: 'dsa-d33-q2',
        question: 'What is the worst-case time complexity of `my_list.pop(0)` vs `deque.popleft()` in Python?',
        options: ['O(n) vs O(1)', 'O(1) vs O(n)', 'Both are O(1)', 'Both are O(log n)'],
        correctIndex: 0,
        explanation: '`list.pop(0)` shifts every remaining element left in O(n), whereas `collections.deque` uses a doubly linked block array for O(1) `popleft()`.',
      },
    ],
  },
  {
    id: 'dsa-day-34',
    number: 34,
    title: 'Queue Applications - Sliding Window',
    stage: 'Phase 6: Stacks & Queues',
    duration: '30 min',
    summary: 'Compute Sliding Window Maximum in O(n) time using a monotonic decreasing deque of indices.',
    keyPoints: [
      'Storing indices (not values) in `deque` so expired indices are easy to evict',
      'Evicting out-of-window front indices (`dq[0] <= i - k`)',
      'Popping smaller back indices (`nums[dq[-1]] < num`) to keep front as max',
      'O(n) time vs O(n * k) brute force or O(n log k) heap',
    ],
    codeSnippet: {
      label: 'Day 34 · Sliding Window Maximum',
      code: `from collections import deque

def max_sliding_window(nums, k):
    result, dq = [], deque()
    for i, num in enumerate(nums):
        while dq and nums[dq[-1]] < num:
            dq.pop()
        dq.append(i)
        if dq[0] <= i - k:
            dq.popleft()
        if i >= k - 1:
            result.append(nums[dq[0]])
    return result`,
    },
    practice: {
      title: 'Sliding Window Maximum',
      prompt: 'Given integer array `nums` and window size `k`, return the maximum value inside each contiguous sliding window of size `k`.',
      example: 'max_sliding_window([1, 3, -1, -3, 5, 3, 6, 7], 3) -> [3, 3, 5, 5, 6, 7]',
      fn: { py: 'max_sliding_window', js: 'maxSlidingWindow' },
      starter: {
        py: 'def max_sliding_window(nums, k):\n    # monotonic decreasing deque of indices\n    pass\n',
        js: 'function maxSlidingWindow(nums, k) {\n  // monotonic decreasing deque of indices\n}\n',
      },
      solution: {
        py: 'from collections import deque\n\ndef max_sliding_window(nums, k):\n    res, dq = [], deque()\n    for i, x in enumerate(nums):\n        while dq and nums[dq[-1]] < x:\n            dq.pop()\n        dq.append(i)\n        if dq[0] <= i - k:\n            dq.popleft()\n        if i >= k - 1:\n            res.append(nums[dq[0]])\n    return res\n',
        js: 'function maxSlidingWindow(nums, k) {\n  const res = [], dq = [];\n  let head = 0;\n  for (let i = 0; i < nums.length; i++) {\n    while (dq.length > head && nums[dq[dq.length - 1]] < nums[i]) dq.pop();\n    dq.push(i);\n    if (dq[head] <= i - k) head++;\n    if (i >= k - 1) res.push(nums[dq[head]]);\n  }\n  return res;\n}\n',
      },
      tests: [
        { input: [[1, 3, -1, -3, 5, 3, 6, 7], 3], expected: [3, 3, 5, 5, 6, 7] },
        { input: [[1], 1], expected: [1] },
        { input: [[9, 11], 2], expected: [11] },
      ],
    },
    homework: {
      title: 'Sliding Window Maximum',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/sliding-window-maximum/',
    },
    miniQuiz: [
      {
        id: 'dsa-d34-q1',
        question: 'Why do we store array INDICES instead of raw values inside the monotonic deque?',
        options: [
          'So we can check `dq[0] <= i - k` to know when the current maximum has slid out of the window',
          'Because deques cannot store negative numbers',
          'To sort values faster',
          'Because indices take less space than ints',
        ],
        correctIndex: 0,
        explanation: 'Knowing the index lets us evict the front element as soon as it falls outside `[i - k + 1 .. i]`.',
      },
      {
        id: 'dsa-d34-q2',
        question: 'Why can elements smaller than `nums[i]` at the back of the deque be safely discarded forever?',
        options: [
          'They are both smaller than `nums[i]` AND expire earlier, so they can never become the maximum of any current or future window',
          'Because duplicates are forbidden',
          'Because `k` is always 3',
          'To ensure `dq` stays empty',
        ],
        correctIndex: 0,
        explanation: 'Since `nums[i]` is larger and stays in future windows longer, older smaller values are strictly dominated.',
      },
    ],
  },
  {
    id: 'dsa-day-35',
    number: 35,
    title: 'LRU Cache Design',
    stage: 'Phase 6: Stacks & Queues',
    duration: '30 min',
    summary: 'Combine a Hash Map and a Doubly Linked List to build an O(1) `get` and `put` Least Recently Used (LRU) Cache.',
    keyPoints: [
      'Hash map (`key -> Node`) gives O(1) lookup by key',
      'Doubly linked list tracks recency order (MRU at head, LRU at tail)',
      'Dummy `head`/`tail` sentinels make `_remove` and `_add_to_front` branchless',
      'Evicting `tail.prev` when capacity is exceeded',
    ],
    codeSnippet: {
      label: 'Day 35 · LRU Cache (O(1) get & put)',
      code: `def get(self, key):
    if key in self.cache:
        node = self.cache[key]
        self._remove(node)
        self._add_to_front(node)
        return node.val
    return -1`,
    },
    practice: {
      title: 'LRU Cache Simulation',
      prompt: 'Simulate an LRU Cache with `capacity` and operations `["put", k, v]` and `["get", k]`. Return the list of values returned by all `"get"` calls (`-1` on miss).',
      example: 'sim_lru(2, [["put",1,1],["put",2,2],["get",1],["put",3,3],["get",2]]) -> [1, -1]',
      fn: { py: 'sim_lru', js: 'simLru' },
      starter: {
        py: 'def sim_lru(capacity, ops):\n    # return outputs of all get operations\n    pass\n',
        js: 'function simLru(capacity, ops) {\n  // return outputs of all get operations\n}\n',
      },
      solution: {
        py: 'from collections import OrderedDict\n\ndef sim_lru(capacity, ops):\n    cache = OrderedDict()\n    out = []\n    for op in ops:\n        if op[0] == "get":\n            k = op[1]\n            if k in cache:\n                cache.move_to_end(k)\n                out.append(cache[k])\n            else:\n                out.append(-1)\n        else:\n            k, v = op[1], op[2]\n            if k in cache:\n                cache.move_to_end(k)\n            cache[k] = v\n            if len(cache) > capacity:\n                cache.popitem(last=False)\n    return out\n',
        js: 'function simLru(capacity, ops) {\n  const cache = new Map(), out = [];\n  for (const op of ops) {\n    if (op[0] === "get") {\n      const k = op[1];\n      if (cache.has(k)) { const v = cache.get(k); cache.delete(k); cache.set(k, v); out.push(v); }\n      else out.push(-1);\n    } else {\n      const [, k, v] = op;\n      if (cache.has(k)) cache.delete(k);\n      cache.set(k, v);\n      if (cache.size > capacity) cache.delete(cache.keys().next().value);\n    }\n  }\n  return out;\n}\n',
      },
      tests: [
        { input: [2, [['put', 1, 1], ['put', 2, 2], ['get', 1], ['put', 3, 3], ['get', 2], ['put', 4, 4], ['get', 1], ['get', 3], ['get', 4]]], expected: [1, -1, -1, 3, 4] },
        { input: [1, [['put', 2, 1], ['get', 2], ['put', 3, 2], ['get', 2], ['get', 3]]], expected: [1, -1, 2] },
        { input: [2, [['put', 1, 10], ['put', 1, 20], ['get', 1]]], expected: [20] },
      ],
    },
    homework: {
      title: 'LRU Cache',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/lru-cache/',
    },
    phaseQuiz: {
      slug: 'dsa-phase-4-6',
      label: 'Phase 4–6 Checkpoint Quiz',
    },
    miniQuiz: [
      {
        id: 'dsa-d35-q1',
        question: 'Why does an O(1) LRU Cache pair a Hash Map with a Doubly Linked List instead of a Singly Linked List?',
        options: [
          'Unlinking an accessed node from the middle in O(1) requires updating `node.prev.next` directly',
          'Singly linked lists cannot store integers',
          'Doubly linked lists use half the pointers',
          'Hash maps cannot reference singly linked nodes',
        ],
        correctIndex: 0,
        explanation: 'A singly linked list cannot delete a middle node without scanning from the head in O(n) to find its predecessor.',
      },
      {
        id: 'dsa-d35-q2',
        question: 'In Python’s `OrderedDict`, which call evicts the least-recently-used oldest entry in O(1)?',
        options: ['`cache.popitem(last=True)`', '`cache.popitem(last=False)`', '`cache.clear()`', '`del cache[0]`'],
        correctIndex: 1,
        explanation: 'With MRU items moved to the end via `move_to_end(k)`, `popitem(last=False)` removes the oldest (LRU) item at the front.',
      },
    ],
  },

  // ================= PHASE 7: Trees (Days 36-45) =================
  {
    id: 'dsa-day-36',
    number: 36,
    title: 'Binary Tree - Basics & Traversals',
    stage: 'Phase 7: Trees',
    duration: '30 min',
    summary: 'Learn tree terminology (root, leaf, height, depth) and compute Maximum Depth with both recursive DFS and iterative BFS.',
    keyPoints: [
      'Binary tree node structure (`val`, `left`, `right`)',
      'Height vs depth definitions',
      'Recursive DFS: `1 + max(depth(left), depth(right))`',
      'Iterative BFS using a queue tracking `(node, depth)`',
    ],
    codeSnippet: {
      label: 'Day 36 · Maximum Depth of Binary Tree',
      code: `def max_depth(root):
    if not root:
        return 0
    return 1 + max(max_depth(root.left), max_depth(root.right))`,
    },
    practice: {
      title: 'Maximum Depth of Binary Tree',
      prompt: 'Given a binary tree encoded as a level-order list (e.g. `[3, 9, 20, None, None, 15, 7]`), return its maximum depth.',
      example: 'max_depth([3, 9, 20, None, None, 15, 7]) -> 3',
      fn: { py: 'max_depth', js: 'maxDepth' },
      starter: {
        py: 'def max_depth(tree):\n    # build tree from level-order list (or compute depth directly)\n    pass\n',
        js: 'function maxDepth(tree) {\n  // return maximum depth of level-order binary tree array\n}\n',
      },
      solution: {
        py: 'from collections import deque\n\ndef max_depth(tree):\n    if not tree or tree[0] is None:\n        return 0\n    class N:\n        def __init__(self, v): self.v, self.l, self.r = v, None, None\n    root = N(tree[0])\n    q = deque([root])\n    i = 1\n    while q and i < len(tree):\n        cur = q.popleft()\n        if i < len(tree) and tree[i] is not None:\n            cur.l = N(tree[i]); q.append(cur.l)\n        i += 1\n        if i < len(tree) and tree[i] is not None:\n            cur.r = N(tree[i]); q.append(cur.r)\n        i += 1\n    def dfs(node):\n        return 0 if not node else 1 + max(dfs(node.l), dfs(node.r))\n    return dfs(root)\n',
        js: 'function maxDepth(tree) {\n  if (!tree.length || tree[0] === null) return 0;\n  const root = { v: tree[0], l: null, r: null };\n  const q = [root];\n  let i = 1;\n  while (q.length && i < tree.length) {\n    const cur = q.shift();\n    if (i < tree.length && tree[i] !== null) { cur.l = { v: tree[i], l: null, r: null }; q.push(cur.l); }\n    i++;\n    if (i < tree.length && tree[i] !== null) { cur.r = { v: tree[i], l: null, r: null }; q.push(cur.r); }\n    i++;\n  }\n  const dfs = (n) => (n ? 1 + Math.max(dfs(n.l), dfs(n.r)) : 0);\n  return dfs(root);\n}\n',
      },
      tests: [
        { input: [[3, 9, 20, null, null, 15, 7]], expected: 3 },
        { input: [[1, null, 2]], expected: 2 },
        { input: [[]], expected: 0 },
      ],
    },
    homework: {
      title: 'Maximum Depth of Binary Tree',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/maximum-depth-of-binary-tree/',
    },
    miniQuiz: [
      {
        id: 'dsa-d36-q1',
        question: 'What is the worst-case space complexity of recursive `max_depth(root)` on a skewed binary tree of `n` nodes?',
        options: ['O(1)', 'O(log n)', 'O(n)', 'O(n^2)'],
        correctIndex: 2,
        explanation: 'A completely skewed tree (like a linked list) has height `n`, causing `n` nested stack frames.',
      },
      {
        id: 'dsa-d36-q2',
        question: 'What is the depth of a tree consisting of a single root node (no children)?',
        options: ['0', '1', '2', '-1'],
        correctIndex: 1,
        explanation: 'By LeetCode’s node-count convention, an empty tree has depth `0` and a single node has depth `1`.',
      },
    ],
  },
  {
    id: 'dsa-day-37',
    number: 37,
    title: 'Binary Tree - DFS Traversals',
    stage: 'Phase 7: Trees',
    duration: '30 min',
    summary: 'Implement Preorder, Inorder, and Postorder traversals both recursively and iteratively using an explicit stack.',
    keyPoints: [
      'Inorder (Left -> Root -> Right) visits BSTs in sorted order',
      'Preorder (Root -> Left -> Right) is ideal for tree copying/serialization',
      'Postorder (Left -> Right -> Root) is ideal for bottom-up deletion/evaluation',
      'Iterative Inorder using explicit `stack` and `current` pointer',
    ],
    codeSnippet: {
      label: 'Day 37 · Iterative Inorder Traversal',
      code: `def inorder_iterative(root):
    result, stack, current = [], [], root
    while current or stack:
        while current:
            stack.append(current)
            current = current.left
        current = stack.pop()
        result.append(current.val)
        current = current.right
    return result`,
    },
    practice: {
      title: 'Binary Tree Inorder Traversal',
      prompt: 'Given a binary tree as a level-order list `tree` (using `None`/`null` for missing nodes), return its inorder traversal values.',
      example: 'inorder([1, None, 2, 3]) -> [1, 3, 2]',
      fn: { py: 'inorder', js: 'inorder' },
      starter: {
        py: 'def inorder(tree):\n    # return Left -> Root -> Right traversal\n    pass\n',
        js: 'function inorder(tree) {\n  // return Left -> Root -> Right traversal\n}\n',
      },
      solution: {
        py: 'from collections import deque\n\ndef inorder(tree):\n    if not tree or tree[0] is None: return []\n    class N:\n        def __init__(self, v): self.v, self.l, self.r = v, None, None\n    root = N(tree[0]); q = deque([root]); i = 1\n    while q and i < len(tree):\n        c = q.popleft()\n        if i < len(tree) and tree[i] is not None: c.l = N(tree[i]); q.append(c.l)\n        i += 1\n        if i < len(tree) and tree[i] is not None: c.r = N(tree[i]); q.append(c.r)\n        i += 1\n    res, st, cur = [], [], root\n    while cur or st:\n        while cur: st.append(cur); cur = cur.l\n        cur = st.pop(); res.append(cur.v); cur = cur.r\n    return res\n',
        js: 'function inorder(tree) {\n  if (!tree.length || tree[0] === null) return [];\n  const root = { v: tree[0], l: null, r: null }, q = [root];\n  let i = 1;\n  while (q.length && i < tree.length) {\n    const c = q.shift();\n    if (i < tree.length && tree[i] !== null) { c.l = { v: tree[i], l: null, r: null }; q.push(c.l); }\n    i++;\n    if (i < tree.length && tree[i] !== null) { c.r = { v: tree[i], l: null, r: null }; q.push(c.r); }\n    i++;\n  }\n  const res = [], st = [];\n  let cur = root;\n  while (cur || st.length) {\n    while (cur) { st.push(cur); cur = cur.l; }\n    cur = st.pop(); res.push(cur.v); cur = cur.r;\n  }\n  return res;\n}\n',
      },
      tests: [
        { input: [[1, null, 2, 3]], expected: [1, 3, 2] },
        { input: [[3, 9, 20, null, null, 15, 7]], expected: [9, 3, 15, 20, 7] },
        { input: [[]], expected: [] },
      ],
    },
    homework: {
      title: 'Binary Tree Inorder Traversal',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/binary-tree-inorder-traversal/',
    },
    miniQuiz: [
      {
        id: 'dsa-d37-q1',
        question: 'Which DFS traversal order visits the root node LAST (after both left and right subtrees)?',
        options: ['Preorder', 'Inorder', 'Postorder', 'Level-order'],
        correctIndex: 2,
        explanation: 'Postorder follows Left -> Right -> Root, making it ideal when parent computations depend on child results.',
      },
      {
        id: 'dsa-d37-q2',
        question: 'In iterative Inorder traversal, what does the inner `while current:` loop accomplish?',
        options: [
          'Pushes the spine of left descendants onto the stack down to the leftmost node',
          'Counts tree levels',
          'Finds the rightmost leaf',
          'Deletes null nodes',
        ],
        correctIndex: 0,
        explanation: 'Descending left while pushing nodes simulates recursive left calls before visiting the node and moving right.',
      },
    ],
  },
  {
    id: 'dsa-day-38',
    number: 38,
    title: 'Binary Tree - BFS (Level Order)',
    stage: 'Phase 7: Trees',
    duration: '30 min',
    summary: 'Traverse binary trees level by level using a FIFO queue and snapshot `len(queue)` per level.',
    keyPoints: [
      'FIFO `collections.deque([root])` for level-order exploration',
      'Snapshotting `level_size = len(queue)` before iterating each level',
      'Grouping outputs as `[[level_0], [level_1], ...]`',
      'O(n) time and O(w) space where w is max tree width',
    ],
    codeSnippet: {
      label: 'Day 38 · Level Order Traversal',
      code: `from collections import deque

def level_order(root):
    if not root:
        return []
    result, queue = [], deque([root])
    while queue:
        level = []
        for _ in range(len(queue)):
            node = queue.popleft()
            level.append(node.val)
            if node.left: queue.append(node.left)
            if node.right: queue.append(node.right)
        result.append(level)
    return result`,
    },
    practice: {
      title: 'Binary Tree Level Order Traversal',
      prompt: 'Given a binary tree in level-order list notation `tree`, return a 2D list of node values grouped level by level.',
      example: 'level_order([3, 9, 20, None, None, 15, 7]) -> [[3], [9, 20], [15, 7]]',
      fn: { py: 'level_order', js: 'levelOrder' },
      starter: {
        py: 'def level_order(tree):\n    # return [[level 0], [level 1], ...]\n    pass\n',
        js: 'function levelOrder(tree) {\n  // return [[level 0], [level 1], ...]\n}\n',
      },
      solution: {
        py: 'from collections import deque\n\ndef level_order(tree):\n    if not tree or tree[0] is None: return []\n    class N:\n        def __init__(self, v): self.v, self.l, self.r = v, None, None\n    root = N(tree[0]); q = deque([root]); i = 1\n    while q and i < len(tree):\n        c = q.popleft()\n        if i < len(tree) and tree[i] is not None: c.l = N(tree[i]); q.append(c.l)\n        i += 1\n        if i < len(tree) and tree[i] is not None: c.r = N(tree[i]); q.append(c.r)\n        i += 1\n    res, bfs = [], deque([root])\n    while bfs:\n        lvl = []\n        for _ in range(len(bfs)):\n            n = bfs.popleft(); lvl.append(n.v)\n            if n.l: bfs.append(n.l)\n            if n.r: bfs.append(n.r)\n        res.append(lvl)\n    return res\n',
        js: 'function levelOrder(tree) {\n  if (!tree.length || tree[0] === null) return [];\n  const root = { v: tree[0], l: null, r: null }, q = [root];\n  let i = 1;\n  while (q.length && i < tree.length) {\n    const c = q.shift();\n    if (i < tree.length && tree[i] !== null) { c.l = { v: tree[i], l: null, r: null }; q.push(c.l); }\n    i++;\n    if (i < tree.length && tree[i] !== null) { c.r = { v: tree[i], l: null, r: null }; q.push(c.r); }\n    i++;\n  }\n  const res = [], bfs = [root];\n  while (bfs.length) {\n    const sz = bfs.length, lvl = [];\n    for (let k = 0; k < sz; k++) {\n      const n = bfs.shift(); lvl.push(n.v);\n      if (n.l) bfs.push(n.l);\n      if (n.r) bfs.push(n.r);\n    }\n    res.push(lvl);\n  }\n  return res;\n}\n',
      },
      tests: [
        { input: [[3, 9, 20, null, null, 15, 7]], expected: [[3], [9, 20], [15, 7]] },
        { input: [[1]], expected: [[1]] },
        { input: [[]], expected: [] },
      ],
    },
    homework: {
      title: 'Binary Tree Level Order Traversal',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/binary-tree-level-order-traversal/',
    },
    miniQuiz: [
      {
        id: 'dsa-d38-q1',
        question: 'Why do we capture `level_size = len(queue)` before looping inside `while queue:`?',
        options: [
          'So newly enqueued children from the next level aren’t mixed into the current level’s list',
          'Because `len(queue)` throws an error inside a loop',
          'To sort nodes at each level',
          'To skip leaf nodes',
        ],
        correctIndex: 0,
        explanation: 'Snapshotting `len(queue)` separates the current depth’s nodes from the children appended during that iteration.',
      },
      {
        id: 'dsa-d38-q2',
        question: 'In a complete binary tree of `n` nodes, roughly what is the peak queue space of BFS?',
        options: ['O(1)', 'O(log n)', 'O(n) — up to ~n/2 nodes on the bottom level', 'O(n^2)'],
        correctIndex: 2,
        explanation: 'The last level of a full binary tree holds roughly `n / 2` leaf nodes simultaneously in the queue.',
      },
    ],
  },
  {
    id: 'dsa-day-39',
    number: 39,
    title: 'Binary Search Tree - Operations',
    stage: 'Phase 7: Trees',
    duration: '30 min',
    summary: 'Search, insert, and delete in Binary Search Trees using the left < root < right ordering invariant.',
    keyPoints: [
      'BST invariant: all left subtree values < root < all right subtree values',
      'O(h) search and insertion (O(log n) balanced, O(n) skewed)',
      'Recursive vs iterative BST insertion',
      'Deleting a node with 2 children using inorder successor',
    ],
    codeSnippet: {
      label: 'Day 39 · Insert into BST',
      code: `def insert_into_bst(root, val):
    if not root:
        return TreeNode(val)
    if val < root.val:
        root.left = insert_into_bst(root.left, val)
    else:
        root.right = insert_into_bst(root.right, val)
    return root`,
    },
    practice: {
      title: 'Insert into a Binary Search Tree',
      prompt: 'Given a valid BST in level-order array `tree` and a new integer `val`, insert `val` into the BST and return the resulting inorder traversal.',
      example: 'insert_bst([4, 2, 7, 1, 3], 5) -> [1, 2, 3, 4, 5, 7]',
      fn: { py: 'insert_bst', js: 'insertBst' },
      starter: {
        py: 'def insert_bst(tree, val):\n    # insert val into BST and return inorder list\n    pass\n',
        js: 'function insertBst(tree, val) {\n  // insert val into BST and return inorder list\n}\n',
      },
      solution: {
        py: 'from collections import deque\n\ndef insert_bst(tree, val):\n    class N:\n        def __init__(self, v): self.v, self.l, self.r = v, None, None\n    def build(arr):\n        if not arr or arr[0] is None: return None\n        rt = N(arr[0]); q = deque([rt]); i = 1\n        while q and i < len(arr):\n            c = q.popleft()\n            if i < len(arr) and arr[i] is not None: c.l = N(arr[i]); q.append(c.l)\n            i += 1\n            if i < len(arr) and arr[i] is not None: c.r = N(arr[i]); q.append(c.r)\n            i += 1\n        return rt\n    def ins(node, v):\n        if not node: return N(v)\n        if v < node.v: node.l = ins(node.l, v)\n        else: node.r = ins(node.r, v)\n        return node\n    root = ins(build(tree), val)\n    res = []\n    def ino(n):\n        if n: ino(n.l); res.append(n.v); ino(n.r)\n    ino(root)\n    return res\n',
        js: 'function insertBst(tree, val) {\n  function build(arr) {\n    if (!arr.length || arr[0] === null) return null;\n    const rt = { v: arr[0], l: null, r: null }, q = [rt];\n    let i = 1;\n    while (q.length && i < arr.length) {\n      const c = q.shift();\n      if (i < arr.length && arr[i] !== null) { c.l = { v: arr[i], l: null, r: null }; q.push(c.l); }\n      i++;\n      if (i < arr.length && arr[i] !== null) { c.r = { v: arr[i], l: null, r: null }; q.push(c.r); }\n      i++;\n    }\n    return rt;\n  }\n  function ins(n, v) {\n    if (!n) return { v, l: null, r: null };\n    if (v < n.v) n.l = ins(n.l, v); else n.r = ins(n.r, v);\n    return n;\n  }\n  const root = ins(build(tree), val), res = [];\n  const ino = (n) => { if (n) { ino(n.l); res.push(n.v); ino(n.r); } };\n  ino(root);\n  return res;\n}\n',
      },
      tests: [
        { input: [[4, 2, 7, 1, 3], 5], expected: [1, 2, 3, 4, 5, 7] },
        { input: [[], 5], expected: [5] },
        { input: [[40, 20, 60, 10, 30, 50, 70], 25], expected: [10, 20, 25, 30, 40, 50, 60, 70] },
      ],
    },
    homework: {
      title: 'Insert into a Binary Search Tree',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/insert-into-a-binary-search-tree/',
    },
    miniQuiz: [
      {
        id: 'dsa-d39-q1',
        question: 'Where is a new unique key ALWAYS inserted in a standard (unbalanced) BST?',
        options: [
          'At the root',
          'As a new leaf node at the null position reached by binary comparison',
          'Always at depth 1',
          'In the middle of the tree by shifting arrays',
        ],
        correctIndex: 1,
        explanation: 'Recursive or iterative BST insertion walks down until hitting a `None` child link and attaches the new leaf there.',
      },
      {
        id: 'dsa-d39-q2',
        question: 'What is the worst-case time complexity of searching an unbalanced BST of `n` nodes?',
        options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
        correctIndex: 2,
        explanation: 'If keys are inserted in sorted order, the BST degenerates into a chain of height `n`.',
      },
    ],
  },
  {
    id: 'dsa-day-40',
    number: 40,
    title: 'BST Validation & Construction',
    stage: 'Phase 7: Trees',
    duration: '30 min',
    summary: 'Validate the global BST property using recursive `(min_val, max_val)` bounds or strictly increasing inorder traversal.',
    keyPoints: [
      'Why checking only `node.left.val < node.val < node.right.val` fails',
      'Passing global lower and upper bounds `(min_val, max_val)` down recursion',
      'Alternative: verifying inorder traversal is strictly increasing',
      'O(n) time and O(h) space complexity',
    ],
    codeSnippet: {
      label: 'Day 40 · Validate Binary Search Tree',
      code: `def is_valid_bst(root):
    def helper(node, lo, hi):
        if not node:
            return True
        if not (lo < node.val < hi):
            return False
        return helper(node.left, lo, node.val) and helper(node.right, node.val, hi)
    return helper(root, float('-inf'), float('inf'))`,
    },
    practice: {
      title: 'Validate Binary Search Tree',
      prompt: 'Given a binary tree in level-order list format `tree`, determine whether it is a valid Binary Search Tree.',
      example: 'is_valid_bst([2, 1, 3]) -> True',
      fn: { py: 'is_valid_bst', js: 'isValidBst' },
      starter: {
        py: 'def is_valid_bst(tree):\n    # validate using min/max bounds\n    pass\n',
        js: 'function isValidBst(tree) {\n  // validate using min/max bounds\n}\n',
      },
      solution: {
        py: 'from collections import deque\n\ndef is_valid_bst(tree):\n    if not tree or tree[0] is None: return True\n    class N:\n        def __init__(self, v): self.v, self.l, self.r = v, None, None\n    root = N(tree[0]); q = deque([root]); i = 1\n    while q and i < len(tree):\n        c = q.popleft()\n        if i < len(tree) and tree[i] is not None: c.l = N(tree[i]); q.append(c.l)\n        i += 1\n        if i < len(tree) and tree[i] is not None: c.r = N(tree[i]); q.append(c.r)\n        i += 1\n    def ok(n, lo, hi):\n        if not n: return True\n        if n.v <= lo or n.v >= hi: return False\n        return ok(n.l, lo, n.v) and ok(n.r, n.v, hi)\n    return ok(root, float("-inf"), float("inf"))\n',
        js: 'function isValidBst(tree) {\n  if (!tree.length || tree[0] === null) return true;\n  const root = { v: tree[0], l: null, r: null }, q = [root];\n  let i = 1;\n  while (q.length && i < tree.length) {\n    const c = q.shift();\n    if (i < tree.length && tree[i] !== null) { c.l = { v: tree[i], l: null, r: null }; q.push(c.l); }\n    i++;\n    if (i < tree.length && tree[i] !== null) { c.r = { v: tree[i], l: null, r: null }; q.push(c.r); }\n    i++;\n  }\n  const ok = (n, lo, hi) => !n || (n.v > lo && n.v < hi && ok(n.l, lo, n.v) && ok(n.r, n.v, hi));\n  return ok(root, -Infinity, Infinity);\n}\n',
      },
      tests: [
        { input: [[2, 1, 3]], expected: true },
        { input: [[5, 1, 4, null, null, 3, 6]], expected: false },
        { input: [[5, 4, 6, null, null, 3, 7]], expected: false },
      ],
    },
    homework: {
      title: 'Validate Binary Search Tree',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/validate-binary-search-tree/',
    },
    miniQuiz: [
      {
        id: 'dsa-d40-q1',
        question: 'Why does `[5, 4, 6, null, null, 3, 7]` fail BST validation even though `3 < 6 < 7` holds locally?',
        options: [
          '`3` sits in the right subtree of `5`, violating the global lower bound `> 5`',
          'Because `6` has two children',
          'Because `5` is odd',
          'Because `4` has no children',
        ],
        correctIndex: 0,
        explanation: 'Every node in `5`’s right subtree must be strictly greater than `5`, which `3` violates.',
      },
      {
        id: 'dsa-d40-q2',
        question: 'What property must the inorder traversal of a valid strict BST satisfy?',
        options: ['Strictly increasing order', 'Strictly decreasing order', 'Palindromic order', 'Level-order sorted'],
        correctIndex: 0,
        explanation: 'Visiting Left -> Root -> Right on a valid BST outputs keys in strictly ascending order.',
      },
    ],
  },
  {
    id: 'dsa-day-41',
    number: 41,
    title: 'Lowest Common Ancestor',
    stage: 'Phase 7: Trees',
    duration: '30 min',
    summary: 'Find the Lowest Common Ancestor (LCA) of two nodes in O(h) time in a BST and O(n) time in a general Binary Tree.',
    keyPoints: [
      'In a BST, LCA is the first node where `p` and `q` diverge (`p <= root <= q`)',
      'Iterative BST LCA achieves O(h) time and O(1) space',
      'General Binary Tree LCA returns node if both left and right subtrees find a target',
      'Handling when one target is an ancestor of the other',
    ],
    codeSnippet: {
      label: 'Day 41 · LCA of BST',
      code: `def lowest_common_ancestor(root, p, q):
    while root:
        if p.val < root.val and q.val < root.val:
            root = root.left
        elif p.val > root.val and q.val > root.val:
            root = root.right
        else:
            return root
    return None`,
    },
    practice: {
      title: 'LCA of a Binary Search Tree',
      prompt: 'Given a BST in level-order array `tree` and two distinct values `p` and `q` present in the BST, return the value of their Lowest Common Ancestor.',
      example: 'lca_bst([6,2,8,0,4,7,9,None,None,3,5], 2, 8) -> 6',
      fn: { py: 'lca_bst', js: 'lcaBst' },
      starter: {
        py: 'def lca_bst(tree, p, q):\n    # use BST divergence property\n    pass\n',
        js: 'function lcaBst(tree, p, q) {\n  // use BST divergence property\n}\n',
      },
      solution: {
        py: 'from collections import deque\n\ndef lca_bst(tree, p, q):\n    class N:\n        def __init__(self, v): self.v, self.l, self.r = v, None, None\n    root = N(tree[0]); dq = deque([root]); i = 1\n    while dq and i < len(tree):\n        c = dq.popleft()\n        if i < len(tree) and tree[i] is not None: c.l = N(tree[i]); dq.append(c.l)\n        i += 1\n        if i < len(tree) and tree[i] is not None: c.r = N(tree[i]); dq.append(c.r)\n        i += 1\n    cur = root\n    while cur:\n        if p < cur.v and q < cur.v: cur = cur.l\n        elif p > cur.v and q > cur.v: cur = cur.r\n        else: return cur.v\n    return -1\n',
        js: 'function lcaBst(tree, p, q) {\n  const root = { v: tree[0], l: null, r: null }, dq = [root];\n  let i = 1;\n  while (dq.length && i < tree.length) {\n    const c = dq.shift();\n    if (i < tree.length && tree[i] !== null) { c.l = { v: tree[i], l: null, r: null }; dq.push(c.l); }\n    i++;\n    if (i < tree.length && tree[i] !== null) { c.r = { v: tree[i], l: null, r: null }; dq.push(c.r); }\n    i++;\n  }\n  let cur = root;\n  while (cur) {\n    if (p < cur.v && q < cur.v) cur = cur.l;\n    else if (p > cur.v && q > cur.v) cur = cur.r;\n    else return cur.v;\n  }\n  return -1;\n}\n',
      },
      tests: [
        { input: [[6, 2, 8, 0, 4, 7, 9, null, null, 3, 5], 2, 8], expected: 6 },
        { input: [[6, 2, 8, 0, 4, 7, 9, null, null, 3, 5], 2, 4], expected: 2 },
        { input: [[2, 1], 2, 1], expected: 2 },
      ],
    },
    homework: {
      title: 'Lowest Common Ancestor of a Binary Search Tree',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-search-tree/',
    },
    miniQuiz: [
      {
        id: 'dsa-d41-q1',
        question: 'In a BST, when `p.val == root.val` and `q.val > root.val`, what is the LCA?',
        options: ['`q`', '`root` (which equals `p`)', '`root.right`', '`None`'],
        correctIndex: 1,
        explanation: 'A node is allowed to be a descendant of itself, so the split point `root == p` is the LCA.',
      },
      {
        id: 'dsa-d41-q2',
        question: 'What is the auxiliary space complexity of the iterative BST LCA algorithm?',
        options: ['O(n)', 'O(log n)', 'O(1)', 'O(h^2)'],
        correctIndex: 2,
        explanation: 'Iterative BST traversal uses a single pointer `cur` without recursion, taking O(1) space.',
      },
    ],
  },
  {
    id: 'dsa-day-42',
    number: 42,
    title: 'Balanced Binary Trees - AVL',
    stage: 'Phase 7: Trees',
    duration: '30 min',
    summary: 'Understand AVL balance factors and rotations, and construct a height-balanced BST from a sorted array.',
    keyPoints: [
      'Height-balanced invariant: `|height(left) - height(right)| <= 1`',
      'AVL rotations: LL, RR, LR, RL restore O(log n) height',
      'Picking the middle element of a sorted array builds a balanced BST recursively',
      'O(n) build time when slicing via index bounds `(left, right)`',
    ],
    codeSnippet: {
      label: 'Day 42 · Sorted Array to Balanced BST',
      code: `def sorted_array_to_bst(nums):
    def helper(left, right):
        if left > right:
            return None
        mid = (left + right) // 2
        root = TreeNode(nums[mid])
        root.left = helper(left, mid - 1)
        root.right = helper(mid + 1, right)
        return root
    return helper(0, len(nums) - 1)`,
    },
    practice: {
      title: 'Balanced BST Height Check',
      prompt: 'Build a height-balanced BST from sorted array `nums` (always picking `mid = (left + right) // 2` as root) and return its preorder traversal.',
      example: 'balanced_bst_preorder([-10, -3, 0, 5, 9]) -> [0, -10, -3, 5, 9]',
      fn: { py: 'balanced_bst_preorder', js: 'balancedBstPreorder' },
      starter: {
        py: 'def balanced_bst_preorder(nums):\n    # pick mid = (l + r) // 2 recursively and emit preorder\n    pass\n',
        js: 'function balancedBstPreorder(nums) {\n  // pick mid = Math.floor((l + r) / 2) recursively and emit preorder\n}\n',
      },
      solution: {
        py: 'def balanced_bst_preorder(nums):\n    res = []\n    def build(l, r):\n        if l > r: return\n        m = (l + r) // 2\n        res.append(nums[m])\n        build(l, m - 1)\n        build(m + 1, r)\n    build(0, len(nums) - 1)\n    return res\n',
        js: 'function balancedBstPreorder(nums) {\n  const res = [];\n  function build(l, r) {\n    if (l > r) return;\n    const m = (l + r) >> 1;\n    res.push(nums[m]);\n    build(l, m - 1);\n    build(m + 1, r);\n  }\n  build(0, nums.length - 1);\n  return res;\n}\n',
      },
      tests: [
        { input: [[-10, -3, 0, 5, 9]], expected: [0, -10, -3, 5, 9] },
        { input: [[1, 3]], expected: [1, 3] },
        { input: [[]], expected: [] },
      ],
    },
    homework: {
      title: 'Convert Sorted Array to Binary Search Tree',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/convert-sorted-array-to-binary-search-tree/',
    },
    miniQuiz: [
      {
        id: 'dsa-d42-q1',
        question: 'In an AVL tree, which range of balance factors (`height(left) - height(right)`) is permitted at every node?',
        options: ['`{-1, 0, +1}`', '`{0}` only', '`{-2, -1, 0, 1, 2}`', 'Any positive integer'],
        correctIndex: 0,
        explanation: 'Whenever any node’s balance factor hits `-2` or `+2`, AVL rotations restore it to `{-1, 0, +1}` in O(1) pointer swaps.',
      },
      {
        id: 'dsa-d42-q2',
        question: 'Why does passing `(left, right)` indices beat `nums[:mid]` slicing when building a BST from a sorted array?',
        options: [
          'Avoids O(n) slice copies per call, keeping time O(n) instead of O(n log n)',
          'Because slicing doesn’t work on negative numbers',
          'Because `nums[:mid]` sorts the array backward',
          'There is no difference in Python',
        ],
        correctIndex: 0,
        explanation: 'Passing index bounds takes O(1) per recursive frame instead of allocating sliced sub-lists.',
      },
    ],
  },
  {
    id: 'dsa-day-43',
    number: 43,
    title: 'Segment Tree',
    stage: 'Phase 7: Trees',
    duration: '30 min',
    summary: 'Build a Segment Tree for O(log n) point updates and O(log n) range sum/min/max queries on mutable arrays.',
    keyPoints: [
      '4 * n array layout (`2 * node + 1`, `2 * node + 2`)',
      'O(n) bottom-up build',
      'Three query cases: no overlap, complete overlap, partial overlap',
      'O(log n) point update and O(log n) range query',
    ],
    codeSnippet: {
      label: 'Day 43 · Segment Tree Query',
      code: `def _query(self, node, start, end, left, right):
    if left > end or right < start:
        return 0
    if left <= start and end <= right:
        return self.tree[node]
    mid = (start + end) // 2
    return (self._query(2 * node + 1, start, mid, left, right) +
            self._query(2 * node + 2, mid + 1, end, left, right))`,
    },
    practice: {
      title: 'Range Sum Query - Mutable',
      prompt: 'Given initial array `nums` and operations `["update", idx, val]` and `["sumRange", left, right]`, implement a Segment Tree and return results of all `"sumRange"` queries.',
      example: 'seg_tree([1, 3, 5], [["sumRange",0,2],["update",1,2],["sumRange",0,2]]) -> [9, 8]',
      fn: { py: 'seg_tree', js: 'segTree' },
      starter: {
        py: 'def seg_tree(nums, ops):\n    # implement Segment Tree build, update, and sumRange\n    pass\n',
        js: 'function segTree(nums, ops) {\n  // implement Segment Tree build, update, and sumRange\n}\n',
      },
      solution: {
        py: 'def seg_tree(nums, ops):\n    n = len(nums)\n    tree = [0] * (4 * max(1, n))\n    def build(node, s, e):\n        if s == e: tree[node] = nums[s]; return\n        m = (s + e) // 2\n        build(2*node+1, s, m); build(2*node+2, m+1, e)\n        tree[node] = tree[2*node+1] + tree[2*node+2]\n    def upd(node, s, e, idx, val):\n        if s == e: tree[node] = val; return\n        m = (s + e) // 2\n        if idx <= m: upd(2*node+1, s, m, idx, val)\n        else: upd(2*node+2, m+1, e, idx, val)\n        tree[node] = tree[2*node+1] + tree[2*node+2]\n    def qry(node, s, e, l, r):\n        if r < s or l > e: return 0\n        if l <= s and e <= r: return tree[node]\n        m = (s + e) // 2\n        return qry(2*node+1, s, m, l, r) + qry(2*node+2, m+1, e, l, r)\n    if n: build(0, 0, n - 1)\n    out = []\n    for op in ops:\n        if op[0] == "update": upd(0, 0, n - 1, op[1], op[2])\n        else: out.append(qry(0, 0, n - 1, op[1], op[2]))\n    return out\n',
        js: 'function segTree(nums, ops) {\n  const n = nums.length, tree = new Array(4 * Math.max(1, n)).fill(0);\n  function build(node, s, e) {\n    if (s === e) { tree[node] = nums[s]; return; }\n    const m = (s + e) >> 1;\n    build(2 * node + 1, s, m); build(2 * node + 2, m + 1, e);\n    tree[node] = tree[2 * node + 1] + tree[2 * node + 2];\n  }\n  function upd(node, s, e, idx, val) {\n    if (s === e) { tree[node] = val; return; }\n    const m = (s + e) >> 1;\n    if (idx <= m) upd(2 * node + 1, s, m, idx, val);\n    else upd(2 * node + 2, m + 1, e, idx, val);\n    tree[node] = tree[2 * node + 1] + tree[2 * node + 2];\n  }\n  function qry(node, s, e, l, r) {\n    if (r < s || l > e) return 0;\n    if (l <= s && e <= r) return tree[node];\n    const m = (s + e) >> 1;\n    return qry(2 * node + 1, s, m, l, r) + qry(2 * node + 2, m + 1, e, l, r);\n  }\n  if (n) build(0, 0, n - 1);\n  const out = [];\n  for (const op of ops) {\n    if (op[0] === "update") upd(0, 0, n - 1, op[1], op[2]);\n    else out.push(qry(0, 0, n - 1, op[1], op[2]));\n  }\n  return out;\n}\n',
      },
      tests: [
        { input: [[1, 3, 5], [['sumRange', 0, 2], ['update', 1, 2], ['sumRange', 0, 2]]], expected: [9, 8] },
        { input: [[2, 4, 6, 8], [['sumRange', 1, 3], ['update', 2, 10], ['sumRange', 1, 3]]], expected: [18, 22] },
        { input: [[9], [['sumRange', 0, 0], ['update', 0, -3], ['sumRange', 0, 0]]], expected: [9, -3] },
      ],
    },
    homework: {
      title: 'Range Sum Query - Mutable',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/range-sum-query-mutable/',
    },
    miniQuiz: [
      {
        id: 'dsa-d43-q1',
        question: 'Why does a Segment Tree beat a plain Prefix Sum array when frequent updates occur?',
        options: [
          'Prefix sum takes O(n) to rebuild after an update, whereas Segment Tree updates in O(log n)',
          'Prefix sum cannot answer `sumRange`',
          'Segment Trees run in O(1) space',
          'Prefix sums only work on strings',
        ],
        correctIndex: 0,
        explanation: 'Segment Trees balance updates and range queries at O(log n) each.',
      },
      {
        id: 'dsa-d43-q2',
        question: 'Why do we safely allocate `4 * n` entries for a Segment Tree array?',
        options: [
          'The next power of two >= n is under `2n`, and a full binary tree of that size has `< 4n` nodes',
          'Each value is stored four times',
          'Python requires multiples of 4',
          'To store negative indices',
        ],
        correctIndex: 0,
        explanation: 'Rounding `n` up to the next power of 2 (`< 2n`) means the complete binary tree takes `< 2 * (2n) = 4n` slots.',
      },
    ],
  },
  {
    id: 'dsa-day-44',
    number: 44,
    title: 'Fenwick Tree (Binary Indexed Tree)',
    stage: 'Phase 7: Trees',
    duration: '30 min',
    summary: 'Implement a compact 1-indexed Binary Indexed Tree (BIT) using the `index & -index` Least Significant Bit trick.',
    keyPoints: [
      '1-indexed array of size `n + 1` (quarter the memory of a Segment Tree)',
      'Update propagates upward via `index += index & -index`',
      'Prefix query aggregates downward via `index -= index & -index`',
      'Coordinate compression + Fenwick Tree for inversion counting',
    ],
    codeSnippet: {
      label: 'Day 44 · Fenwick Tree (BIT)',
      code: `class FenwickTree:
    def __init__(self, size):
        self.n = size
        self.tree = [0] * (size + 1)

    def update(self, index, delta):
        while index <= self.n:
            self.tree[index] += delta
            index += index & -index

    def query(self, index):
        total = 0
        while index > 0:
            total += self.tree[index]
            index -= index & -index
        return total`,
    },
    practice: {
      title: 'Count of Smaller Numbers After Self',
      prompt: 'Given integer array `nums`, return a new list `counts` where `counts[i]` is the number of smaller elements to the right of `nums[i]`.',
      example: 'count_smaller([5, 2, 6, 1]) -> [2, 1, 1, 0]',
      fn: { py: 'count_smaller', js: 'countSmaller' },
      starter: {
        py: 'def count_smaller(nums):\n    # coordinate compression + Fenwick Tree\n    pass\n',
        js: 'function countSmaller(nums) {\n  // coordinate compression + Fenwick Tree\n}\n',
      },
      solution: {
        py: 'def count_smaller(nums):\n    vals = sorted(set(nums))\n    rank = {v: i + 1 for i, v in enumerate(vals)}\n    n = len(vals)\n    bit = [0] * (n + 1)\n    def upd(i):\n        while i <= n: bit[i] += 1; i += i & -i\n    def qry(i):\n        s = 0\n        while i > 0: s += bit[i]; i -= i & -i\n        return s\n    res = [0] * len(nums)\n    for i in range(len(nums) - 1, -1, -1):\n        r = rank[nums[i]]\n        res[i] = qry(r - 1)\n        upd(r)\n    return res\n',
        js: 'function countSmaller(nums) {\n  const vals = Array.from(new Set(nums)).sort((a, b) => a - b);\n  const rank = new Map(vals.map((v, i) => [v, i + 1]));\n  const n = vals.length, bit = new Array(n + 1).fill(0);\n  const upd = (i) => { while (i <= n) { bit[i]++; i += i & -i; } };\n  const qry = (i) => { let s = 0; while (i > 0) { s += bit[i]; i -= i & -i; } return s; };\n  const res = new Array(nums.length).fill(0);\n  for (let i = nums.length - 1; i >= 0; i--) {\n    const r = rank.get(nums[i]);\n    res[i] = qry(r - 1);\n    upd(r);\n  }\n  return res;\n}\n',
      },
      tests: [
        { input: [[5, 2, 6, 1]], expected: [2, 1, 1, 0] },
        { input: [[-1]], expected: [0] },
        { input: [[-1, -1]], expected: [0, 0] },
      ],
    },
    homework: {
      title: 'Count of Smaller Numbers After Self',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/count-of-smaller-numbers-after-self/',
    },
    miniQuiz: [
      {
        id: 'dsa-d44-q1',
        question: 'In two’s complement binary arithmetic, what does `x & -x` isolate?',
        options: [
          'The highest set bit of `x`',
          'The lowest (rightmost) set bit of `x`',
          'All zero bits of `x`',
          'The parity of `x`',
        ],
        correctIndex: 1,
        explanation: '`x & -x` yields the power of 2 corresponding to the least significant `1`-bit of `x`.',
      },
      {
        id: 'dsa-d44-q2',
        question: 'Why must a Fenwick Tree be 1-indexed rather than 0-indexed?',
        options: [
          'Because `0 + (0 & -0) == 0`, which would loop infinitely at index 0',
          'Because Python lists start at 1',
          'To store negative sums at index 0',
          'It doubles query speed',
        ],
        correctIndex: 0,
        explanation: 'At index 0, `0 & -0 == 0` never advances, so BIT operations strictly start at index 1.',
      },
    ],
  },
  {
    id: 'dsa-day-45',
    number: 45,
    title: 'Tree Serialization & Deserialization',
    stage: 'Phase 7: Trees',
    duration: '30 min',
    summary: 'Encode any binary tree into a string using preorder traversal with null markers and reconstruct it unambiguously.',
    keyPoints: [
      'Why a single preorder traversal without null markers is ambiguous',
      'Adding `"N"` sentinel tokens makes preorder serialization unique',
      'Reconstructing recursively by consuming tokens via shared index/iterator',
      'O(n) time and O(n) space for both serialize and deserialize',
    ],
    codeSnippet: {
      label: 'Day 45 · Preorder Serialize & Deserialize',
      code: `def serialize(root):
    res = []
    def dfs(node):
        if not node:
            res.append('N'); return
        res.append(str(node.val))
        dfs(node.left)
        dfs(node.right)
    dfs(root)
    return ','.join(res)`,
    },
    practice: {
      title: 'Serialize & Deserialize Binary Tree',
      prompt: 'Given a preorder token list with `"N"` for null children (e.g. `["1","2","N","N","3","4","N","N","5","N","N"]`), deserialize it into a tree and return its level-order values (`[[level0], [level1], ...]`).',
      example: 'deserialize_to_levels(["1","2","N","N","3","4","N","N","5","N","N"]) -> [[1], [2, 3], [4, 5]]',
      fn: { py: 'deserialize_to_levels', js: 'deserializeToLevels' },
      starter: {
        py: 'def deserialize_to_levels(tokens):\n    # deserialize preorder tokens and return level-order groups\n    pass\n',
        js: 'function deserializeToLevels(tokens) {\n  // deserialize preorder tokens and return level-order groups\n}\n',
      },
      solution: {
        py: 'from collections import deque\n\ndef deserialize_to_levels(tokens):\n    it = iter(tokens)\n    def build():\n        v = next(it, "N")\n        if v == "N": return None\n        return [int(v), build(), build()]\n    root = build()\n    if not root: return []\n    res, q = [], deque([root])\n    while q:\n        lvl = []\n        for _ in range(len(q)):\n            n = q.popleft(); lvl.append(n[0])\n            if n[1]: q.append(n[1])\n            if n[2]: q.append(n[2])\n        res.append(lvl)\n    return res\n',
        js: 'function deserializeToLevels(tokens) {\n  let idx = 0;\n  function build() {\n    if (idx >= tokens.length || tokens[idx] === "N") { idx++; return null; }\n    return [Number(tokens[idx++]), build(), build()];\n  }\n  const root = build();\n  if (!root) return [];\n  const res = [], q = [root];\n  while (q.length) {\n    const sz = q.length, lvl = [];\n    for (let i = 0; i < sz; i++) {\n      const n = q.shift(); lvl.push(n[0]);\n      if (n[1]) q.push(n[1]);\n      if (n[2]) q.push(n[2]);\n    }\n    res.push(lvl);\n  }\n  return res;\n}\n',
      },
      tests: [
        { input: [['1', '2', 'N', 'N', '3', '4', 'N', 'N', '5', 'N', 'N']], expected: [[1], [2, 3], [4, 5]] },
        { input: [['N']], expected: [] },
        { input: [['1', 'N', '2', 'N', 'N']], expected: [[1], [2]] },
      ],
    },
    homework: {
      title: 'Serialize and Deserialize Binary Tree',
      platform: 'LeetCode',
      url: 'https://leetcode.com/problems/serialize-and-deserialize-binary-tree/',
    },
    phaseQuiz: {
      slug: 'dsa-phase-7-9',
      label: 'Phase 7–9 Checkpoint Quiz',
    },
    miniQuiz: [
      {
        id: 'dsa-d45-q1',
        question: 'Why can’t a general binary tree be uniquely reconstructed from a preorder list WITHOUT null markers?',
        options: [
          'Different tree shapes can produce identical preorder node sequences (only one-child left vs right becomes ambiguous)',
          'Preorder skips leaf nodes',
          'Because integers cannot be converted to strings',
          'Null markers are needed only for BSTs',
        ],
        correctIndex: 0,
        explanation: 'Explicit `"N"` markers indicate every empty child pointer, uniquely fixing the tree topology.',
      },
      {
        id: 'dsa-d45-q2',
        question: 'In a binary tree with `n` real nodes, how many `"N"` null markers are emitted by full preorder serialization?',
        options: ['`n`', '`n + 1`', '`2n`', '`log2(n)`'],
        correctIndex: 1,
        explanation: 'A binary tree with `n` nodes has `2n` total child slots and `n - 1` edges, leaving `2n - (n - 1) = n + 1` null pointers.',
      },
    ],
  },
];
