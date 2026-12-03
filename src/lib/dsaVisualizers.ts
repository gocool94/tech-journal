import type { VisualKind } from '../data/tracks/dsa105/labTypes';

export type CellState = 'idle' | 'active' | 'highlight' | 'done' | 'muted';

export interface VisualCell {
  label: string;
  value: string;
  state: CellState;
  pointers?: string[];
}

export type VisualDiagram =
  | {
      type: 'bars';
      items: { label: string; value: number; state: CellState; pointers?: string[] }[];
    }
  | {
      type: 'intervals';
      minVal: number;
      maxVal: number;
      items: { start: number; end: number; state: CellState; tag: string }[];
    }
  | {
      type: 'tree';
      nodes: { id: number; value: string; x: number; y: number; parentId: number | null; state: CellState }[];
    }
  | {
      type: 'graph';
      nodes: { id: string; x: number; y: number; state: CellState }[];
      edges: { from: string; to: string; active: boolean }[];
    }
  | {
      type: 'list';
      nodes: { value: string; state: CellState; pointers?: string[]; reversed?: boolean }[];
    }
  | {
      type: 'matrix';
      rowHeaders: string[];
      colHeaders: string[];
      cells: { r: number; c: number; value: string; state: CellState }[];
    }
  | {
      type: 'bits';
      rows: { label: string; bits: string[]; decimal: number; state: CellState }[];
    }
  | {
      type: 'window';
      leftIdx: number;
      rightIdx: number;
      cells: VisualCell[];
    };

export interface VisualFrame {
  step: number;
  headline: string;
  explanation: string;
  cells: VisualCell[];
  diagram?: VisualDiagram;
  auxLabel?: string;
  auxItems?: string[];
  vars: Record<string, string | number>;
}

function parseNumsAndParam(raw: string, fallbackNums: number[], fallbackParam: number): { nums: number[]; param: number } {
  const parts = raw.split('|').map((s) => s.trim());
  const matches = parts[0]?.match(/-?\d+/g);
  const nums = matches && matches.length > 0 ? matches.slice(0, 12).map(Number) : fallbackNums;
  const pMatch = parts[1]?.match(/-?\d+/);
  const param = pMatch ? Number(pMatch[0]) : fallbackParam;
  return { nums, param };
}

function parseIntervals(raw: string): [number, number][] {
  const matches = [...raw.matchAll(/\[\s*(-?\d+)\s*,\s*(-?\d+)\s*\]/g)];
  if (matches.length >= 2) {
    return matches.slice(0, 8).map((m) => [Number(m[1]), Number(m[2])]);
  }
  return [
    [1, 3],
    [2, 6],
    [8, 10],
    [15, 18],
  ];
}

function parseTwoStrings(raw: string, defA: string, defB: string): [string, string] {
  const parts = raw.split('|').map((s) => s.replace(/['"\[\]]/g, '').trim());
  const a = (parts[0] || defA).slice(0, 8);
  const b = (parts[1] || defB).slice(0, 8);
  return [a, b];
}

function treeLayout(count: number): { x: number; y: number; parentId: number | null }[] {
  // Up to 7 binary tree nodes arranged neatly inside a 320x155 SVG viewBox
  const coords = [
    { x: 160, y: 24, parentId: null },
    { x: 85, y: 74, parentId: 0 },
    { x: 235, y: 74, parentId: 0 },
    { x: 46, y: 126, parentId: 1 },
    { x: 122, y: 126, parentId: 1 },
    { x: 196, y: 126, parentId: 2 },
    { x: 272, y: 126, parentId: 2 },
  ];
  return coords.slice(0, Math.min(7, count));
}

function buildMatrixGridTrace(title: string, rawInput: string): VisualFrame[] {
  const lower = title.toLowerCase();
  const isNQueens = lower.includes('queen');
  const isIslandsOrMaze = lower.includes('island') || lower.includes('maze') || lower.includes('word search') || lower.includes('sudoku');

  if (isNQueens) {
    const steps: Array<{ queens: [number, number][]; cur: [number, number]; msg: string; exp: string }> = [
      { queens: [[0, 1]], cur: [0, 1], msg: 'Place Queen at (0, 1)', exp: 'Row 0 tried col 1 safely; advance to row 1.' },
      { queens: [[0, 1], [1, 3]], cur: [1, 3], msg: 'Place Queen at (1, 3)', exp: 'Cols 0, 1, 2 conflict with (0, 1); col 3 is valid.' },
      { queens: [[0, 1], [1, 3], [2, 0]], cur: [2, 0], msg: 'Place Queen at (2, 0)', exp: 'Diagonal & column checks pass at (2, 0).' },
      { queens: [[0, 1], [1, 3], [2, 0], [3, 2]], cur: [3, 2], msg: 'Solution found: all 4 Queens safe!', exp: 'No shared row, col, (r-c), or (r+c) diagonal conflicts.' },
    ];
    return steps.map((s, idx) => ({
      step: idx + 1,
      headline: s.msg,
      explanation: s.exp,
      cells: s.queens.map(([r, c]) => ({ label: `r${r}`, value: `c${c}`, state: 'done' })),
      diagram: {
        type: 'matrix',
        rowHeaders: ['R0', 'R1', 'R2', 'R3'],
        colHeaders: ['C0', 'C1', 'C2', 'C3'],
        cells: Array.from({ length: 16 }, (_, k) => {
          const r = Math.floor(k / 4);
          const c = k % 4;
          const hasQ = s.queens.some(([qr, qc]) => qr === r && qc === c);
          const isCur = s.cur[0] === r && s.cur[1] === c;
          return {
            r,
            c,
            value: hasQ ? 'Q' : '.',
            state: isCur ? 'active' : hasQ ? 'done' : 'idle',
          };
        }),
      },
      vars: { board: '4x4', queensPlaced: s.queens.length },
    }));
  }

  if (isIslandsOrMaze) {
    const grid = [
      [1, 1, 0, 0],
      [1, 0, 0, 1],
      [0, 0, 1, 1],
    ];
    const visitedWaves: Array<{ active: [number, number]; seen: [number, number][]; islands: number; msg: string }> = [
      { active: [0, 0], seen: [[0, 0]], islands: 1, msg: 'Discover land (0,0) -> flood-fill Island #1' },
      { active: [0, 1], seen: [[0, 0], [0, 1], [1, 0]], islands: 1, msg: 'BFS/DFS visits connected neighbors (0,1) & (1,0)' },
      { active: [1, 3], seen: [[0, 0], [0, 1], [1, 0], [1, 3]], islands: 2, msg: 'Discover unvisited land (1,3) -> start Island #2' },
      { active: [2, 3], seen: [[0, 0], [0, 1], [1, 0], [1, 3], [2, 2], [2, 3]], islands: 2, msg: 'Island #2 flooded -> Total Islands = 2' },
    ];
    return visitedWaves.map((w, idx) => ({
      step: idx + 1,
      headline: w.msg,
      explanation: 'Mark visited cells immediately when pushing onto queue/DFS to prevent revisiting.',
      cells: [],
      diagram: {
        type: 'matrix',
        rowHeaders: ['R0', 'R1', 'R2'],
        colHeaders: ['C0', 'C1', 'C2', 'C3'],
        cells: grid.flatMap((row, r) =>
          row.map((val, c) => {
            const isAct = w.active[0] === r && w.active[1] === c;
            const isSeen = w.seen.some(([sr, sc]) => sr === r && sc === c);
            return {
              r,
              c,
              value: val === 1 ? '1' : '0',
              state: isAct ? 'active' : isSeen ? 'done' : val === 0 ? 'muted' : 'idle',
            };
          }),
        ),
      },
      vars: { islandsCounted: w.islands, visitedCells: w.seen.length },
    }));
  }

  // Spiral / Matrix Search / Matrix DP fallback using 3x4 grid
  const { nums } = parseNumsAndParam(rawInput, [1, 3, 5, 7, 10, 11, 16, 20, 23, 30, 34, 60], 11);
  const padded = Array.from({ length: 12 }, (_, i) => nums[i] ?? (i + 1) * 3);
  const pathOrder = lower.includes('spiral')
    ? [[0, 0], [0, 1], [0, 2], [0, 3], [1, 3], [2, 3], [2, 2], [2, 1], [2, 0], [1, 0], [1, 1], [1, 2]]
    : [[0, 0], [0, 1], [0, 2], [0, 3], [1, 2], [1, 1]];
  return pathOrder.slice(0, 6).map(([ar, ac], stepIdx) => ({
    step: stepIdx + 1,
    headline: `Inspect cell (${ar}, ${ac}) = ${padded[ar * 4 + ac]}`,
    explanation: lower.includes('spiral')
      ? 'Shrink top/right/bottom/left boundary pointers after completing each edge.'
      : 'Navigate 2D boundaries or matrix binary search indices cleanly.',
    cells: [],
    diagram: {
      type: 'matrix',
      rowHeaders: ['R0', 'R1', 'R2'],
      colHeaders: ['C0', 'C1', 'C2', 'C3'],
      cells: padded.map((v, k) => {
        const r = Math.floor(k / 4);
        const c = k % 4;
        const done = pathOrder.slice(0, stepIdx).some(([pr, pc]) => pr === r && pc === c);
        return {
          r,
          c,
          value: String(v),
          state: r === ar && c === ac ? 'active' : done ? 'done' : 'idle',
        };
      }),
    },
    vars: { row: ar, col: ac, value: padded[ar * 4 + ac] },
  }));
}

export function buildVisualTrace(kind: VisualKind, rawInput: string, lessonTitle = ''): VisualFrame[] {
  const frames: VisualFrame[] = [];
  const lowerTitle = lessonTitle.toLowerCase();

  // Route 2D grid / matrix / island / N-Queen / Word Search days straight to authentic Matrix diagrams
  if (
    lowerTitle.includes('matrix') ||
    lowerTitle.includes('queen') ||
    lowerTitle.includes('sudoku') ||
    lowerTitle.includes('word search') ||
    lowerTitle.includes('rat in a maze') ||
    lowerTitle.includes('unique paths') ||
    lowerTitle.includes('minimum path sum') ||
    (kind === 'queue-bfs' && lowerTitle.includes('bfs') && lowerTitle.includes('traversal'))
  ) {
    return buildMatrixGridTrace(lessonTitle, rawInput);
  }

  if (kind === 'binary-search') {
    const { nums: rawNums, param: target } = parseNumsAndParam(rawInput, [1, 3, 5, 7, 9, 11, 14], 9);
    const nums = [...rawNums].sort((a, b) => a - b);
    let l = 0;
    let r = nums.length - 1;
    let step = 1;
    while (l <= r && step <= 16) {
      const m = Math.floor((l + r) / 2);
      const val = nums[m];
      const found = val === target;
      const cells: VisualCell[] = nums.map((n, idx) => {
        const pointers: string[] = [];
        if (idx === l) pointers.push('L');
        if (idx === m) pointers.push('M');
        if (idx === r) pointers.push('R');
        return {
          label: `[${idx}]`,
          value: String(n),
          state: found && idx === m ? 'done' : idx === m ? 'active' : idx < l || idx > r ? 'muted' : 'idle',
          pointers,
        };
      });
      frames.push({
        step: step++,
        headline: found
          ? `Match found at index ${m}!`
          : val < target
            ? `${val} < ${target}: discard left half`
            : `${val} > ${target}: discard right half`,
        explanation: found
          ? `nums[${m}] == ${target}. Return ${m} cleanly in O(log n).`
          : val < target
            ? `Sorted order guarantees target cannot be in [0..${m}]. Move L = ${m + 1}.`
            : `Sorted order guarantees target cannot be in [${m}..end]. Move R = ${m - 1}.`,
        cells,
        diagram: { type: 'window', leftIdx: l, rightIdx: r, cells },
        vars: { target, L: l, mid: m, R: r, 'nums[mid]': val },
      });
      if (found) break;
      if (val < target) l = m + 1;
      else r = m - 1;
    }
    return frames;
  }

  if (kind === 'sliding-window') {
    const { nums, param: kRaw } = parseNumsAndParam(rawInput, [2, 1, 5, 1, 3, 2], 3);
    const k = Math.max(1, Math.min(nums.length, kRaw));
    let winSum = 0;
    let best = -Infinity;
    for (let i = 0; i < nums.length; i++) {
      winSum += nums[i];
      if (i >= k) winSum -= nums[i - k];
      const l = Math.max(0, i - k + 1);
      if (i >= k - 1) best = Math.max(best, winSum);
      const cells: VisualCell[] = nums.map((n, idx) => {
        const pointers: string[] = [];
        if (idx === l) pointers.push('L');
        if (idx === i) pointers.push('R');
        return {
          label: `[${idx}]`,
          value: String(n),
          state: idx === i ? 'active' : idx >= l && idx <= i ? 'highlight' : 'idle',
          pointers,
        };
      });
      frames.push({
        step: i + 1,
        headline: i < k - 1 ? `Warm up window (${i + 1}/${k})` : `Window [${l}..${i}] sum = ${winSum}`,
        explanation:
          i < k - 1
            ? `Add nums[${i}] = ${nums[i]} until window spans ${k} elements.`
            : `Slide right: +${nums[i]}${i >= k ? `, -${nums[i - k]}` : ''}. Best = ${best}.`,
        cells,
        diagram: { type: 'window', leftIdx: l, rightIdx: i, cells },
        vars: { k, L: l, R: i, winSum, best: best === -Infinity ? '...' : best },
      });
    }
    return frames;
  }

  if (kind === 'two-pointers') {
    if (!rawInput.trim().startsWith('[') && /[a-zA-Z]/.test(rawInput)) {
      const s = rawInput.split('|')[0].trim().slice(0, 10) || 'racecar';
      const chars = s.split('');
      let l = 0;
      let r = chars.length - 1;
      let step = 1;
      while (l <= r) {
        const match = chars[l].toLowerCase() === chars[r].toLowerCase();
        const cells: VisualCell[] = chars.map((ch, idx) => {
          const pointers: string[] = [];
          if (idx === l) pointers.push('L');
          if (idx === r) pointers.push('R');
          return {
            label: `[${idx}]`,
            value: ch,
            state: !match && (idx === l || idx === r) ? 'active' : idx < l || idx > r ? 'done' : idx === l || idx === r ? 'highlight' : 'idle',
            pointers,
          };
        });
        frames.push({
          step: step++,
          headline: match ? `Compare '${chars[l]}' == '${chars[r]}'` : `Mismatch '${chars[l]}' != '${chars[r]}'`,
          explanation: match
            ? `Outer ends match. Converge inward: L -> ${l + 1}, R -> ${r - 1}.`
            : `Mismatch detected at L=${l}, R=${r}. Return False immediately.`,
          cells,
          diagram: { type: 'window', leftIdx: l, rightIdx: r, cells },
          vars: { L: l, R: r, match: String(match) },
        });
        if (!match) break;
        l++;
        r--;
      }
      return frames;
    }

    const { nums: rawNums, param: target } = parseNumsAndParam(rawInput, [1, 2, 4, 6, 8, 11], 10);
    const nums = [...rawNums].sort((a, b) => a - b);
    let l = 0;
    let r = nums.length - 1;
    let step = 1;
    while (l < r && step <= 16) {
      const sum = nums[l] + nums[r];
      const ok = sum === target;
      const cells: VisualCell[] = nums.map((n, idx) => {
        const pointers: string[] = [];
        if (idx === l) pointers.push('L');
        if (idx === r) pointers.push('R');
        return {
          label: `[${idx}]`,
          value: String(n),
          state: ok && (idx === l || idx === r) ? 'done' : idx === l || idx === r ? 'active' : idx < l || idx > r ? 'muted' : 'idle',
          pointers,
        };
      });
      frames.push({
        step: step++,
        headline: ok ? `Found pair (${nums[l]}, ${nums[r]}) = ${target}!` : `Check ${nums[l]} + ${nums[r]} = ${sum}`,
        explanation: ok
          ? `Exact match at L=${l}, R=${r}.`
          : sum < target
            ? `${sum} < ${target}: move L rightward to raise sum.`
            : `${sum} > ${target}: move R leftward to lower sum.`,
        cells,
        diagram: { type: 'window', leftIdx: l, rightIdx: r, cells },
        vars: { target, L: l, R: r, sum },
      });
      if (ok) break;
      if (sum < target) l++;
      else r--;
    }
    return frames;
  }

  if (kind === 'kadane' || kind === 'prefix-sum' || kind === 'sorting') {
    const fallback =
      kind === 'kadane' ? [-2, 1, -3, 4, -1, 2, 1, -5] : kind === 'prefix-sum' ? [3, 1, 4, 1, 5, 9] : [5, 2, 4, 6, 1, 3];
    const { nums } = parseNumsAndParam(rawInput, fallback, 0);

    if (kind === 'sorting') {
      const arr = [...nums];
      let step = 1;
      for (let i = 1; i < arr.length; i++) {
        const key = arr[i];
        let j = i - 1;
        while (j >= 0 && arr[j] > key) {
          arr[j + 1] = arr[j];
          j--;
        }
        arr[j + 1] = key;
        frames.push({
          step: step++,
          headline: `Insert ${key} into sorted prefix -> index ${j + 1}`,
          explanation: `Elements [0..${i}] are now ordered relative to one another.`,
          cells: [],
          diagram: {
            type: 'bars',
            items: arr.map((v, idx) => ({
              label: `[${idx}]`,
              value: v,
              state: idx === j + 1 ? 'active' : idx <= i ? 'done' : 'idle',
              pointers: idx === j + 1 ? ['key'] : undefined,
            })),
          },
          vars: { pass: i, keyInserted: key, sortedPrefix: i + 1 },
        });
      }
      return frames;
    }

    if (kind === 'kadane') {
      let curr = 0;
      let best = -Infinity;
      nums.forEach((n, idx) => {
        const restarted = curr + n < n;
        curr = Math.max(n, curr + n);
        best = Math.max(best, curr);
        frames.push({
          step: idx + 1,
          headline: restarted ? `Start new subarray at [${idx}] (${n})` : `Extend subarray with ${n} -> curr = ${curr}`,
          explanation: restarted
            ? `Running sum became negative drag; resetting at ${n} maximizes future sums.`
            : `Extending keeps curr=${curr}; global peak = ${best}.`,
          cells: [],
          diagram: {
            type: 'bars',
            items: nums.map((v, cIdx) => ({
              label: `[${cIdx}]`,
              value: v,
              state: cIdx === idx ? 'active' : cIdx < idx ? 'done' : 'idle',
              pointers: cIdx === idx ? ['i'] : undefined,
            })),
          },
          vars: { i: idx, currSum: curr, maxSum: best },
        });
      });
      return frames;
    }

    // prefix-sum
    const pref = [0];
    nums.forEach((n, idx) => {
      const next = pref[pref.length - 1] + n;
      pref.push(next);
      frames.push({
        step: idx + 1,
        headline: `prefix[${idx + 1}] = ${next}`,
        explanation: `Running prefix adds ${n}. Any range query [L..R] resolves in O(1) via prefix[R+1] - prefix[L].`,
        cells: [],
        diagram: {
          type: 'bars',
          items: nums.map((v, cIdx) => ({
            label: `p=${pref[cIdx + 1] ?? '?'}`,
            value: v,
            state: cIdx === idx ? 'active' : cIdx < idx ? 'done' : 'idle',
            pointers: cIdx === idx ? ['i'] : undefined,
          })),
        },
        auxLabel: 'Cumulative Prefix Array',
        auxItems: pref.map((pVal, pIdx) => `p[${pIdx}]=${pVal}`),
        vars: { i: idx, runningPrefix: next },
      });
    });
    return frames;
  }

  if (kind === 'linked-list') {
    const { nums } = parseNumsAndParam(rawInput, [10, 20, 30, 40, 50], 0);
    for (let i = 0; i <= nums.length; i++) {
      frames.push({
        step: i + 1,
        headline: i < nums.length ? `Rewire node ${nums[i]}: curr.next = prev` : 'Reversed head ready!',
        explanation:
          i < nums.length
            ? `Save nxt before reassigning curr.next = prev, then shift prev -> ${nums[i]} and curr -> nxt.`
            : 'Every link points backward cleanly in O(1) extra space.',
        cells: [],
        diagram: {
          type: 'list',
          nodes: nums.map((v, idx) => {
            const pointers: string[] = [];
            if (idx === i - 1) pointers.push('prev');
            if (idx === i) pointers.push('curr');
            if (idx === i + 1) pointers.push('nxt');
            return {
              value: String(v),
              state: idx < i ? 'done' : idx === i ? 'active' : 'idle',
              pointers,
              reversed: idx < i,
            };
          }),
        },
        vars: { prev: i > 0 ? nums[i - 1] : 'None', curr: i < nums.length ? nums[i] : 'None' },
      });
    }
    return frames;
  }

  if (kind === 'tree-dfs' || kind === 'heap') {
    const { nums, param: kRaw } = parseNumsAndParam(
      rawInput,
      kind === 'heap' ? [3, 2, 1, 5, 6, 4] : [10, 5, 15, 2, 7, 12, 20],
      3,
    );
    const layout = treeLayout(nums.length);
    if (kind === 'heap') {
      const k = Math.max(1, Math.min(nums.length, kRaw));
      const minHeap: number[] = [];
      nums.forEach((n, idx) => {
        minHeap.push(n);
        minHeap.sort((a, b) => a - b);
        if (minHeap.length > k) minHeap.shift();
        const heapCoords = treeLayout(minHeap.length);
        frames.push({
          step: idx + 1,
          headline: `Heap size ${minHeap.length}/${k}: root = ${minHeap[0]}`,
          explanation: `Insert ${n} and sift up/down so smallest of top-${k} stays at root (${minHeap[0]}).`,
          cells: [],
          diagram: {
            type: 'tree',
            nodes: heapCoords.map((pt, hIdx) => ({
              id: hIdx,
              value: String(minHeap[hIdx]),
              x: pt.x,
              y: pt.y,
              parentId: pt.parentId,
              state: hIdx === 0 ? 'active' : 'done',
            })),
          },
          auxLabel: 'Incoming Stream',
          auxItems: nums.map((x, xIdx) => (xIdx === idx ? `[${x}]` : String(x))),
          vars: { k, incoming: n, heapRoot: minHeap[0] },
        });
      });
      return frames;
    }

    const visitSeq: number[] = [];
    layout.forEach((_, idx) => {
      visitSeq.push(nums[idx]);
      frames.push({
        step: idx + 1,
        headline: `Visit node ${nums[idx]}`,
        explanation: `Traverse binary tree node ${nums[idx]} via recursion/queue and record path state.`,
        cells: [],
        diagram: {
          type: 'tree',
          nodes: layout.map((pt, nIdx) => ({
            id: nIdx,
            value: String(nums[nIdx]),
            x: pt.x,
            y: pt.y,
            parentId: pt.parentId,
            state: nIdx === idx ? 'active' : nIdx < idx ? 'done' : 'idle',
          })),
        },
        auxLabel: 'Traversal Visit Order',
        auxItems: visitSeq.map(String),
        vars: { current: nums[idx], depth: idx < 1 ? 1 : idx < 3 ? 2 : 3 },
      });
    });
    return frames;
  }

  if (kind === 'queue-bfs') {
    const graphNodes = [
      { id: '0', x: 60, y: 80 },
      { id: '1', x: 145, y: 30 },
      { id: '2', x: 145, y: 130 },
      { id: '3', x: 245, y: 30 },
      { id: '4', x: 245, y: 130 },
    ];
    const graphEdges: Array<[string, string]> = [
      ['0', '1'],
      ['0', '2'],
      ['1', '3'],
      ['2', '4'],
      ['1', '2'],
    ];
    const order = ['0', '1', '2', '3', '4'];
    const queueHist = [['0'], ['1', '2'], ['2', '3'], ['3', '4'], ['4']];
    return order.map((curId, stepIdx) => {
      const doneIds = new Set(order.slice(0, stepIdx));
      return {
        step: stepIdx + 1,
        headline: `Dequeue node ${curId} & relax unvisited neighbors`,
        explanation: `Wavefront visits nodes strictly by shortest hop distance from source node 0.`,
        cells: [],
        diagram: {
          type: 'graph',
          nodes: graphNodes.map((n) => ({
            ...n,
            state: n.id === curId ? 'active' : doneIds.has(n.id) ? 'done' : 'idle',
          })),
          edges: graphEdges.map(([from, to]) => ({
            from,
            to,
            active: (from === curId || to === curId) && (doneIds.has(from) || doneIds.has(to) || from === '0'),
          })),
        },
        auxLabel: 'FIFO Frontier Queue',
        auxItems: queueHist[stepIdx],
        vars: { visiting: curId, visitedCount: stepIdx + 1 },
      };
    });
  }

  if (kind === 'dp-2d') {
    const [a, b] = parseTwoStrings(rawInput, 'abcde', 'ace');
    const s1 = a.slice(0, 5);
    const s2 = b.slice(0, 5);
    const m = s1.length;
    const n = s2.length;
    const dp = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
    for (let i = 1; i <= m; i++) {
      for (let j = 1; j <= n; j++) {
        dp[i][j] = s1[i - 1] === s2[j - 1] ? 1 + dp[i - 1][j - 1] : Math.max(dp[i - 1][j], dp[i][j - 1]);
      }
      const gridCells: { r: number; c: number; value: string; state: CellState }[] = [];
      for (let r = 0; r <= m; r++) {
        for (let c = 0; c <= n; c++) {
          gridCells.push({
            r,
            c,
            value: r <= i ? String(dp[r][c]) : '·',
            state: r === i && c === n ? 'active' : r < i || (r === i && c < n) ? 'done' : 'idle',
          });
        }
      }
      frames.push({
        step: i,
        headline: `Fill row i=${i} ('${s1[i - 1]}') -> best = ${dp[i][n]}`,
        explanation: `Compare '${s1[i - 1]}' across target chars '${s2}': match adds 1 to diagonal dp[i-1][j-1], else max(top, left).`,
        cells: [],
        diagram: {
          type: 'matrix',
          rowHeaders: ['∅', ...s1.split('')],
          colHeaders: ['∅', ...s2.split('')],
          cells: gridCells,
        },
        vars: { rowChar: s1[i - 1], currentBest: dp[i][n] },
      });
    }
    return frames;
  }

  if (kind === 'greedy-intervals') {
    const intervals = parseIntervals(rawInput);
    const sorted = [...intervals].sort((x, y) => x[1] - y[1]);
    const minVal = Math.min(...sorted.map((x) => x[0]));
    const maxVal = Math.max(...sorted.map((x) => x[1]));
    let prevEnd = -Infinity;
    let kept = 0;
    const statuses: CellState[] = sorted.map(() => 'idle');
    sorted.forEach(([st, en], idx) => {
      const take = st >= prevEnd;
      if (take) {
        prevEnd = en;
        kept++;
        statuses[idx] = 'done';
      } else {
        statuses[idx] = 'muted';
      }
      frames.push({
        step: idx + 1,
        headline: take ? `Accept [${st}, ${en}] -> prevEnd = ${en}` : `Reject overlapping [${st}, ${en}]`,
        explanation: take
          ? `${st} >= previous end leaves maximum future room.`
          : `Overlaps existing interval ending at ${prevEnd}; skip.`,
        cells: [],
        diagram: {
          type: 'intervals',
          minVal,
          maxVal,
          items: sorted.map(([s, e], cIdx) => ({
            start: s,
            end: e,
            state: cIdx === idx ? 'active' : statuses[cIdx],
            tag: `[${s}, ${e}]`,
          })),
        },
        vars: { keptCount: kept, prevEnd },
      });
    });
    return frames;
  }

  if (kind === 'bit-ops') {
    const { nums } = parseNumsAndParam(rawInput, [4, 1, 2, 1, 2], 0);
    let acc = 0;
    nums.forEach((n, idx) => {
      acc ^= n;
      frames.push({
        step: idx + 1,
        headline: `acc ^= ${n} -> ${acc}`,
        explanation: 'Matching pairs XOR cleanly to 0, leaving only the unpaired bits lit.',
        cells: [],
        diagram: {
          type: 'bits',
          rows: [
            ...nums.map((v, cIdx) => ({
              label: `num[${cIdx}]`,
              bits: (v & 0xff).toString(2).padStart(6, '0').slice(-6).split(''),
              decimal: v,
              state: (cIdx === idx ? 'active' : cIdx < idx ? 'done' : 'idle') as CellState,
            })),
            {
              label: 'XOR Acc',
              bits: (acc & 0xff).toString(2).padStart(6, '0').slice(-6).split(''),
              decimal: acc,
              state: 'highlight',
            },
          ],
        },
        vars: { xorAcc: acc },
      });
    });
    return frames;
  }

  // Remaining: hash-map, stack, monotonic-stack, dp-1d, backtrack cleanly show cell trace + aux structure
  if (kind === 'hash-map') {
    const { nums, param: target } = parseNumsAndParam(rawInput, [2, 7, 11, 15], 9);
    const seen = new Map<number, number>();
    for (let i = 0; i < nums.length; i++) {
      const x = nums[i];
      const need = target - x;
      const hit = seen.has(need);
      frames.push({
        step: i + 1,
        headline: hit ? `Found complement ${need} at index ${seen.get(need)}!` : `Store ${x}:${i} in Hash Map`,
        explanation: hit ? `O(1) lookup succeeds on target - ${x} = ${need}.` : `${need} missing so far; record {${x}: ${i}}.`,
        cells: nums.map((v, idx) => ({
          label: `[${idx}]`,
          value: String(v),
          state: hit && (idx === i || idx === seen.get(need)) ? 'done' : idx === i ? 'active' : idx < i ? 'highlight' : 'idle',
          pointers: idx === i ? ['i'] : undefined,
        })),
        auxLabel: 'Hash Table Entries',
        auxItems: Array.from(seen.entries()).map(([k, v]) => `${k} -> [${v}]`),
        vars: { target, i, current: x, complement: need },
      });
      if (hit) break;
      seen.set(x, i);
    }
    return frames;
  }

  if (kind === 'stack' || kind === 'monotonic-stack') {
    if (kind === 'stack' && /[()\[\]{}]/.test(rawInput)) {
      const chars = (rawInput.trim() || '({[]})').slice(0, 10).split('');
      const st: string[] = [];
      const pairs: Record<string, string> = { ')': '(', ']': '[', '}': '{' };
      for (let i = 0; i < chars.length; i++) {
        const ch = chars[i];
        let msg = '';
        if ('([{'.includes(ch)) {
          st.push(ch);
          msg = `Push '${ch}'`;
        } else {
          const top = st.pop();
          msg = top === pairs[ch] ? `Match '${top}${ch}' -> pop` : `Mismatch '${ch}'`;
        }
        frames.push({
          step: i + 1,
          headline: msg,
          explanation: `Stack top tracks the most recent unclosed opening token.`,
          cells: chars.map((c, idx) => ({
            label: `[${idx}]`,
            value: c,
            state: idx === i ? 'active' : idx < i ? 'done' : 'idle',
          })),
          auxLabel: 'Stack (bottom -> top)',
          auxItems: st.length ? [...st] : ['(empty)'],
          vars: { i, stackSize: st.length },
        });
      }
      return frames;
    }

    const { nums } = parseNumsAndParam(rawInput, [2, 1, 2, 4, 3], 0);
    const st: number[] = [];
    const ans = Array(nums.length).fill(-1);
    for (let i = 0; i < nums.length; i++) {
      let popped = 0;
      while (st.length > 0 && nums[st[st.length - 1]] < nums[i]) {
        const idx = st.pop()!;
        ans[idx] = nums[i];
        popped++;
      }
      st.push(i);
      frames.push({
        step: i + 1,
        headline: popped > 0 ? `${nums[i]} popped ${popped} smaller element(s)` : `Push ${nums[i]} onto stack`,
        explanation: `Each index enters and leaves the stack at most once -> O(n) total.`,
        cells: nums.map((v, cIdx) => ({
          label: `ans=${ans[cIdx]}`,
          value: String(v),
          state: cIdx === i ? 'active' : ans[cIdx] !== -1 ? 'done' : 'idle',
          pointers: cIdx === i ? ['i'] : undefined,
        })),
        auxLabel: 'Monotonic Stack',
        auxItems: st.map((sIdx) => `[${sIdx}]=${nums[sIdx]}`),
        vars: { i, current: nums[i] },
      });
    }
    return frames;
  }

  if (kind === 'dp-1d') {
    const { nums } = parseNumsAndParam(rawInput, [2, 7, 9, 3, 1], 0);
    const dp = Array(nums.length).fill(0);
    nums.forEach((n, i) => {
      if (i === 0) dp[0] = n;
      else if (i === 1) dp[1] = Math.max(dp[0], n);
      else dp[i] = Math.max(dp[i - 1], dp[i - 2] + n);
      frames.push({
        step: i + 1,
        headline: `dp[${i}] = ${dp[i]}`,
        explanation:
          i < 2
            ? `Base case dp[${i}] = ${dp[i]}.`
            : `Compare skip (${dp[i - 1]}) vs take (${dp[i - 2]} + ${n}) -> max = ${dp[i]}.`,
        cells: dp.map((v, idx) => ({
          label: `dp[${idx}]`,
          value: idx <= i ? String(v) : '?',
          state: idx === i ? 'active' : idx < i ? 'done' : 'idle',
        })),
        vars: { i, val: n, 'dp[i]': dp[i] },
      });
    });
    return frames;
  }

  // Backtrack decision tree path
  const { nums } = parseNumsAndParam(rawInput, [1, 2, 3], 0);
  const arr = nums.slice(0, 3);
  const path: number[] = [];
  let step = 1;
  function dfs(idx: number) {
    frames.push({
      step: step++,
      headline: `Depth ${idx}: path = [${path.join(', ')}]`,
      explanation:
        idx === arr.length ? 'Leaf node: record state and backtrack!' : `Choose whether to include or skip ${arr[idx]}.`,
      cells: arr.map((v, cIdx) => ({
        label: `[${cIdx}]`,
        value: String(v),
        state: cIdx === idx ? 'active' : path.includes(v) ? 'done' : 'idle',
      })),
      auxLabel: 'Recursion Path',
      auxItems: path.length ? path.map(String) : ['[]'],
      vars: { depth: idx, path: `[${path.join(', ')}]` },
    });
    if (idx === arr.length || step > 14) return;
    path.push(arr[idx]);
    dfs(idx + 1);
    path.pop();
    dfs(idx + 1);
  }
  dfs(0);
  return frames;
}
