import type { AlgorithmWalkthrough } from './walkthroughTypes';

export const huffmanCodingWalkthrough: AlgorithmWalkthrough = {
  mode: 'algorithm',
  id: 'huffman-coding',
  title: 'Huffman Coding: Greedy Prefix Tree',
  subtitle: 'Build an optimal variable-length bit encoding by always merging the two smallest frequencies.',
  pseudocode: {
    title: 'Pseudocode',
    code: `huffman(frequencies):
    heap ← min-heap of leaf nodes (freq, char)
    while heap.size > 1:
        left  ← heap.pop_min()
        right ← heap.pop_min()
        parent ← Node(left.freq + right.freq, left, right)
        heap.push(parent)
    root ← heap.pop_min()
    assign_codes(root, prefix=""):
        if node is leaf: codes[node.char] = prefix
        else:
            assign_codes(node.left,  prefix + "0")
            assign_codes(node.right, prefix + "1")`,
  },
  factsTitle: 'The codes',
  steps: [
    {
      short: 'Fixed 2-bit',
      chapter: 'problem',
      title: 'Short codes for common letters',
      body: [
        'A 13-letter message uses only four letters: A appears 8 times, B 3 times, and C & D once each. Giving every letter a fixed 2-bit code takes 13 × 2 = 26 bits.',
        'We can compress it if frequent letters (like A) get a 1-bit code, at the cost of longer codes for rare letters. Huffman coding finds the optimal trade-off.',
      ],
      lines: [1, 2],
      facts: {
        rows: [
          { label: 'A', detail: 'appears 8×', value: '00' },
          { label: 'B', detail: 'appears 3×', value: '01' },
          { label: 'C', detail: 'appears 1×', value: '10' },
          { label: 'D', detail: 'appears 1×', value: '11' },
          { label: 'Bits for the message', value: '26 bits', active: true },
        ],
        note: 'Fixed-width: 2 bits per letter.',
      },
      scene: {
        pool: {
          label: 'Min-Heap Queue (sorted by frequency)',
          items: [
            { id: 'c', text: 'C : 1', active: false },
            { id: 'd', text: 'D : 1', active: false },
            { id: 'b', text: 'B : 3', active: false },
            { id: 'a', text: 'A : 8', active: false },
          ],
        },
        nodes: [
          { id: 'a', label: 'A', sub: '8', x: 100, y: 215, state: 'idle' },
          { id: 'b', label: 'B', sub: '3', x: 215, y: 215, state: 'idle' },
          { id: 'c', label: 'C', sub: '1', x: 330, y: 215, state: 'idle' },
          { id: 'd', label: 'D', sub: '1', x: 430, y: 215, state: 'idle' },
        ],
        edges: [],
      },
    },
    {
      short: 'Merge C + D',
      chapter: 'step',
      title: 'Join the two rarest',
      body: [
        'Pop the two smallest counts from the min-heap: C (1) and D (1). Hang them under a new internal node worth their sum, 2.',
        'From now on, that subtree is treated as a single node with frequency 2 in the min-heap.',
      ],
      lines: [4, 5, 6, 7],
      facts: {
        rows: [
          { label: 'A', detail: 'appears 8×', value: '–' },
          { label: 'B', detail: 'appears 3×', value: '–' },
          { label: 'C', detail: 'appears 1×', value: '–' },
          { label: 'D', detail: 'appears 1×', value: '–' },
          { label: 'Bits for the message', value: '–', active: true },
        ],
      },
      scene: {
        pool: {
          label: 'Min-Heap after 1st merge',
          items: [
            { id: 'two', text: '(C+D) : 2', active: true },
            { id: 'b', text: 'B : 3', active: false },
            { id: 'a', text: 'A : 8', active: false },
          ],
        },
        nodes: [
          { id: 'a', label: 'A', sub: '8', x: 100, y: 215, state: 'idle' },
          { id: 'b', label: 'B', sub: '3', x: 215, y: 215, state: 'idle' },
          { id: 'two', label: '2', x: 380, y: 150, state: 'found' },
          { id: 'c', label: 'C', sub: '1', x: 330, y: 230, state: 'lit' },
          { id: 'd', label: 'D', sub: '1', x: 430, y: 230, state: 'lit' },
        ],
        edges: [
          { from: 'two', to: 'c', state: 'lit' },
          { from: 'two', to: 'd', state: 'lit' },
        ],
        say: { nodeId: 'two', text: '1 + 1 = 2' },
      },
    },
    {
      short: 'Merge B + 2',
      chapter: 'step',
      title: 'And again',
      body: [
        'Three items remain in the heap: A (8), B (3), and the pair (2). The two smallest are B and the pair (2). Join them under a new node worth 5.',
        'Notice that C and D just sank one level deeper. Every merge adds one bit to everything inside that subtree—which is why we merge the rarest first.',
      ],
      lines: [3, 4, 5, 6, 7],
      facts: {
        rows: [
          { label: 'A', detail: 'appears 8×', value: '–' },
          { label: 'B', detail: 'appears 3×', value: '–' },
          { label: 'C', detail: 'appears 1×', value: '–' },
          { label: 'D', detail: 'appears 1×', value: '–' },
          { label: 'Bits for the message', value: '–', active: true },
        ],
      },
      scene: {
        pool: {
          label: 'Min-Heap after 2nd merge',
          items: [
            { id: 'five', text: '(B+2) : 5', active: true },
            { id: 'a', text: 'A : 8', active: false },
          ],
        },
        nodes: [
          { id: 'a', label: 'A', sub: '8', x: 105, y: 215, state: 'idle' },
          { id: 'five', label: '5', x: 320, y: 105, state: 'found' },
          { id: 'b', label: 'B', sub: '3', x: 245, y: 175, state: 'lit' },
          { id: 'two', label: '2', x: 390, y: 175, state: 'lit' },
          { id: 'c', label: 'C', sub: '1', x: 345, y: 245, state: 'idle' },
          { id: 'd', label: 'D', sub: '1', x: 435, y: 245, state: 'idle' },
        ],
        edges: [
          { from: 'five', to: 'b', state: 'lit' },
          { from: 'five', to: 'two', state: 'lit' },
          { from: 'two', to: 'c', state: 'idle' },
          { from: 'two', to: 'd', state: 'idle' },
        ],
        say: { nodeId: 'five', text: '3 + 2 = 5' },
      },
    },
    {
      short: 'Root (13)',
      chapter: 'step',
      title: 'Until one tree is left',
      body: [
        'Only two items remain: A at 8 and the subtree at 5. Join them into the root worth 13—the total length of the entire message.',
        'Because A was the heaviest, it stayed untouched until the very last merge and sits directly under the root at depth 1.',
      ],
      lines: [8],
      facts: {
        rows: [
          { label: 'A', detail: 'appears 8×', value: '–' },
          { label: 'B', detail: 'appears 3×', value: '–' },
          { label: 'C', detail: 'appears 1×', value: '–' },
          { label: 'D', detail: 'appears 1×', value: '–' },
          { label: 'Bits for the message', value: '–', active: true },
        ],
      },
      scene: {
        pool: {
          label: 'Min-Heap complete (1 root)',
          items: [{ id: 'all', text: 'Root : 13', active: true }],
        },
        nodes: [
          { id: 'all', label: '13', x: 235, y: 46, state: 'found' },
          { id: 'a', label: 'A', sub: '8', x: 130, y: 118, state: 'lit' },
          { id: 'five', label: '5', x: 330, y: 118, state: 'lit' },
          { id: 'b', label: 'B', sub: '3', x: 255, y: 185, state: 'idle' },
          { id: 'two', label: '2', x: 400, y: 185, state: 'idle' },
          { id: 'c', label: 'C', sub: '1', x: 355, y: 252, state: 'idle' },
          { id: 'd', label: 'D', sub: '1', x: 445, y: 252, state: 'idle' },
        ],
        edges: [
          { from: 'all', to: 'a', state: 'lit' },
          { from: 'all', to: 'five', state: 'lit' },
          { from: 'five', to: 'b', state: 'idle' },
          { from: 'five', to: 'two', state: 'idle' },
          { from: 'two', to: 'c', state: 'idle' },
          { from: 'two', to: 'd', state: 'idle' },
        ],
        say: { nodeId: 'all', text: '8 + 5 = 13' },
      },
    },
    {
      short: 'Read codes',
      chapter: 'result',
      title: 'Read the codes off the branches',
      body: [
        'Label every left branch 0 and every right branch 1. A letter’s code is simply the path from the root down to its leaf.',
        'A = 0 (1 bit), B = 10 (2 bits), C = 110 (3 bits), D = 111 (3 bits). Total: 8×1 + 3×2 + 1×3 + 1×3 = 20 bits—down from 26!',
      ],
      lines: [9, 10, 11, 12, 13],
      facts: {
        rows: [
          { label: 'A', detail: 'appears 8×', chips: [{ text: '0', tone: 'best' }] },
          { label: 'B', detail: 'appears 3×', chips: [{ text: '10', tone: 'accent' }] },
          { label: 'C', detail: 'appears 1×', chips: [{ text: '110', tone: 'neutral' }] },
          { label: 'D', detail: 'appears 1×', chips: [{ text: '111', tone: 'neutral' }] },
          { label: 'Bits for the message', value: '20 bits', active: true },
        ],
        note: '6 bits saved on 13 letters (~23% smaller).',
      },
      scene: {
        nodes: [
          { id: 'all', label: '13', x: 235, y: 46, state: 'idle' },
          { id: 'a', label: 'A', sub: '0', x: 130, y: 118, state: 'found' },
          { id: 'five', label: '5', x: 330, y: 118, state: 'idle' },
          { id: 'b', label: 'B', sub: '10', x: 255, y: 185, state: 'found' },
          { id: 'two', label: '2', x: 400, y: 185, state: 'idle' },
          { id: 'c', label: 'C', sub: '110', x: 355, y: 252, state: 'found' },
          { id: 'd', label: 'D', sub: '111', x: 445, y: 252, state: 'found' },
        ],
        edges: [
          { from: 'all', to: 'a', label: '0', state: 'lit' },
          { from: 'all', to: 'five', label: '1', state: 'lit' },
          { from: 'five', to: 'b', label: '0', state: 'lit' },
          { from: 'five', to: 'two', label: '1', state: 'lit' },
          { from: 'two', to: 'c', label: '0', state: 'lit' },
          { from: 'two', to: 'd', label: '1', state: 'lit' },
        ],
      },
    },
    {
      short: 'Decode',
      chapter: 'decoding',
      title: 'No commas needed (prefix-free)',
      body: [
        'Because letters sit strictly at leaves, no code is ever the prefix of another. To decode "110...", start at the root and follow 1 → 1 → 0 to land on C, then reset to the root.',
        'Always joining the two smallest weights is greedy—and for optimal prefix trees, greedy is provably optimal in O(n log n) time.',
      ],
      callout: {
        kind: 'insight',
        text: 'Cost: O(n log n) with a min-heap. Huffman coding powers the final compression stage of ZIP/DEFLATE, PNG, JPEG, and MP3.',
      },
      facts: {
        rows: [
          { label: 'Bitstream', chips: [{ text: '1', tone: 'accent' }, { text: '1', tone: 'accent' }, { text: '0', tone: 'best' }] },
          { label: 'Decoded leaf', value: 'C', active: true },
          { label: 'Time complexity', value: 'O(n log n)' },
        ],
        note: 'Connect Sticks (LeetCode 1167) uses the exact same merge-cost tree!',
      },
      scene: {
        nodes: [
          { id: 'all', label: '13', x: 235, y: 46, state: 'lit' },
          { id: 'a', label: 'A', sub: '0', x: 130, y: 118, state: 'dim' },
          { id: 'five', label: '5', x: 330, y: 118, state: 'lit' },
          { id: 'b', label: 'B', sub: '10', x: 255, y: 185, state: 'dim' },
          { id: 'two', label: '2', x: 400, y: 185, state: 'lit' },
          { id: 'c', label: 'C', sub: '110', x: 355, y: 252, state: 'found' },
          { id: 'd', label: 'D', sub: '111', x: 445, y: 252, state: 'dim' },
        ],
        edges: [
          { from: 'all', to: 'a', label: '0', state: 'dim' },
          { from: 'all', to: 'five', label: '1', state: 'walk' },
          { from: 'five', to: 'b', label: '0', state: 'dim' },
          { from: 'five', to: 'two', label: '1', state: 'walk' },
          { from: 'two', to: 'c', label: '0', state: 'walk' },
          { from: 'two', to: 'd', label: '1', state: 'dim' },
        ],
        say: { nodeId: 'c', text: '1 → 1 → 0 = C' },
      },
    },
  ],
};
