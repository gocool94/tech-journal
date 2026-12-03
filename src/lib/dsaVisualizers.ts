import type { VisualKind } from '../data/tracks/dsa105/labTypes';

export interface VisualCell {
  label: string;
  value: string;
  state: 'idle' | 'active' | 'highlight' | 'done' | 'muted';
  pointers?: string[];
}

export interface VisualFrame {
  step: number;
  headline: string;
  explanation: string;
  cells: VisualCell[];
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
  const a = (parts[0] || defA).slice(0, 10);
  const b = (parts[1] || defB).slice(0, 10);
  return [a, b];
}

export function buildVisualTrace(kind: VisualKind, rawInput: string): VisualFrame[] {
  const frames: VisualFrame[] = [];

  if (kind === 'binary-search') {
    const { nums: rawNums, param: target } = parseNumsAndParam(rawInput, [1, 3, 5, 7, 9, 11, 14], 9);
    const nums = [...rawNums].sort((a, b) => a - b);
    let l = 0;
    let r = nums.length - 1;
    let step = 1;
    while (l <= r && step <= 18) {
      const m = Math.floor((l + r) / 2);
      const val = nums[m];
      const found = val === target;
      frames.push({
        step: step++,
        headline: found ? `Match found at index ${m}!` : val < target ? `${val} < ${target}: discard left half` : `${val} > ${target}: discard right half`,
        explanation: found
          ? `nums[${m}] == ${target}. Return ${m} cleanly in O(log n).`
          : val < target
            ? `Since array is sorted and nums[${m}] = ${val} < ${target}, move L = ${m + 1}.`
            : `Since nums[${m}] = ${val} > ${target}, shrink right bound R = ${m - 1}.`,
        cells: nums.map((n, idx) => {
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
        }),
        vars: { target, L: l, mid: m, R: r, 'nums[mid]': val },
      });
      if (found) break;
      if (val < target) l = m + 1;
      else r = m - 1;
    }
    if (frames.length === 0 || (!frames[frames.length - 1].headline.includes('Match found') && l > r)) {
      frames.push({
        step: step,
        headline: `Search space exhausted (L=${l} > R=${r})`,
        explanation: `${target} does not appear anywhere in the sorted range.`,
        cells: nums.map((n, idx) => ({ label: `[${idx}]`, value: String(n), state: 'muted' })),
        vars: { target, L: l, R: r, result: -1 },
      });
    }
    return frames;
  }

  if (kind === 'sliding-window') {
    const { nums, param: kRaw } = parseNumsAndParam(rawInput, [2, 1, 5, 1, 3, 2], 3);
    const k = Math.max(1, Math.min(nums.length, kRaw));
    let winSum = 0;
    let best = -Infinity;
    let step = 1;
    for (let i = 0; i < nums.length; i++) {
      winSum += nums[i];
      if (i >= k) winSum -= nums[i - k];
      const l = Math.max(0, i - k + 1);
      if (i >= k - 1) best = Math.max(best, winSum);
      frames.push({
        step: step++,
        headline: i < k - 1 ? `Expand window to size ${i + 1}/${k}` : `Slide window [${l}..${i}] -> sum = ${winSum}`,
        explanation:
          i < k - 1
            ? `Added nums[${i}] = ${nums[i]}. Window still warming up before reaching size ${k}.`
            : `Added nums[${i}] = ${nums[i]}${i >= k ? ` and subtracted outgoing nums[${i - k}] = ${nums[i - k]}` : ''}. Best = ${best}.`,
        cells: nums.map((n, idx) => {
          const pointers: string[] = [];
          if (idx === l) pointers.push('L');
          if (idx === i) pointers.push('R');
          return {
            label: `[${idx}]`,
            value: String(n),
            state: idx === i ? 'active' : idx >= l && idx <= i ? 'highlight' : 'idle',
            pointers,
          };
        }),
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
        frames.push({
          step: step++,
          headline: match ? `Compare '${chars[l]}' == '${chars[r]}'` : `Mismatch '${chars[l]}' != '${chars[r]}'`,
          explanation: match
            ? `Characters at L=${l} and R=${r} match. Move L -> ${l + 1}, R -> ${r - 1}.`
            : `Mismatch found at L=${l} and R=${r}. Stop early and return False.`,
          cells: chars.map((ch, idx) => {
            const pointers: string[] = [];
            if (idx === l) pointers.push('L');
            if (idx === r) pointers.push('R');
            return {
              label: `[${idx}]`,
              value: ch,
              state: !match && (idx === l || idx === r) ? 'active' : idx < l || idx > r ? 'done' : idx === l || idx === r ? 'highlight' : 'idle',
              pointers,
            };
          }),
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
      frames.push({
        step: step++,
        headline: ok ? `Found pair (${nums[l]}, ${nums[r]}) = ${target}!` : `Sum ${nums[l]} + ${nums[r]} = ${sum}`,
        explanation: ok
          ? `Sum matches target ${target} at indices L=${l}, R=${r}.`
          : sum < target
            ? `${sum} < ${target}: need a larger value -> increment L.`
            : `${sum} > ${target}: need a smaller value -> decrement R.`,
        cells: nums.map((n, idx) => {
          const pointers: string[] = [];
          if (idx === l) pointers.push('L');
          if (idx === r) pointers.push('R');
          return {
            label: `[${idx}]`,
            value: String(n),
            state: ok && (idx === l || idx === r) ? 'done' : idx === l || idx === r ? 'active' : idx < l || idx > r ? 'muted' : 'idle',
            pointers,
          };
        }),
        vars: { target, L: l, R: r, sum },
      });
      if (ok) break;
      if (sum < target) l++;
      else r--;
    }
    return frames;
  }

  if (kind === 'kadane') {
    const { nums } = parseNumsAndParam(rawInput, [-2, 1, -3, 4, -1, 2, 1, -5], 0);
    let curr = 0;
    let best = -Infinity;
    nums.forEach((n, idx) => {
      const restarted = curr + n < n;
      curr = Math.max(n, curr + n);
      best = Math.max(best, curr);
      frames.push({
        step: idx + 1,
        headline: restarted ? `Reset subarray at index ${idx} (${n})` : `Extend subarray by ${n} -> curr = ${curr}`,
        explanation: restarted
          ? `Previous sum dragged down ${n}. Starting fresh from index ${idx} gives curr=${curr}.`
          : `Extending keeps curr=${curr}. Global best = ${best}.`,
        cells: nums.map((v, cIdx) => ({
          label: `[${cIdx}]`,
          value: String(v),
          state: cIdx === idx ? 'active' : cIdx < idx ? 'done' : 'idle',
          pointers: cIdx === idx ? ['i'] : undefined,
        })),
        vars: { i: idx, 'nums[i]': n, currSum: curr, maxSum: best },
      });
    });
    return frames;
  }

  if (kind === 'prefix-sum') {
    const { nums } = parseNumsAndParam(rawInput, [3, 1, 4, 1, 5, 9], 0);
    const pref = [0];
    nums.forEach((n, idx) => {
      const next = pref[pref.length - 1] + n;
      pref.push(next);
      frames.push({
        step: idx + 1,
        headline: `prefix[${idx + 1}] = prefix[${idx}] + ${n} = ${next}`,
        explanation: `Accumulated prefix sum through index ${idx}. Any range [L..R] now answers in O(1): prefix[R+1] - prefix[L].`,
        cells: nums.map((v, cIdx) => ({
          label: `[${cIdx}]`,
          value: String(v),
          state: cIdx === idx ? 'active' : cIdx < idx ? 'done' : 'idle',
          pointers: cIdx === idx ? ['i'] : undefined,
        })),
        auxLabel: 'Prefix Array',
        auxItems: pref.map((pVal, pIdx) => `p[${pIdx}]=${pVal}`),
        vars: { i: idx, runningPrefix: next },
      });
    });
    return frames;
  }

  if (kind === 'hash-map') {
    const { nums, param: target } = parseNumsAndParam(rawInput, [2, 7, 11, 15], 9);
    const seen = new Map<number, number>();
    for (let i = 0; i < nums.length; i++) {
      const x = nums[i];
      const need = target - x;
      const hit = seen.has(need);
      frames.push({
        step: i + 1,
        headline: hit ? `Hit! ${need} already in map at idx ${seen.get(need)}` : `Check need=${need} (miss) -> store ${x}:${i}`,
        explanation: hit
          ? `Complement ${need} exists in O(1) hash lookup. Return [${seen.get(need)}, ${i}].`
          : `Complement ${need} not seen yet. Insert {${x}: ${i}} into dictionary.`,
        cells: nums.map((v, idx) => ({
          label: `[${idx}]`,
          value: String(v),
          state: hit && (idx === i || idx === seen.get(need)) ? 'done' : idx === i ? 'active' : idx < i ? 'highlight' : 'idle',
          pointers: idx === i ? ['i'] : undefined,
        })),
        auxLabel: 'Hash Map (value -> index)',
        auxItems: Array.from(seen.entries()).map(([k, v]) => `${k} -> ${v}`),
        vars: { target, i, current: x, complement: need },
      });
      if (hit) break;
      seen.set(x, i);
    }
    return frames;
  }

  if (kind === 'monotonic-stack' || kind === 'stack') {
    if (kind === 'stack' && /[()\[\]{}]/.test(rawInput)) {
      const chars = (rawInput.trim() || '({[]})').slice(0, 10).split('');
      const st: string[] = [];
      const pairs: Record<string, string> = { ')': '(', ']': '[', '}': '{' };
      for (let i = 0; i < chars.length; i++) {
        const ch = chars[i];
        let msg = '';
        if ('([{'.includes(ch)) {
          st.push(ch);
          msg = `Push opening '${ch}' onto stack`;
        } else {
          const top = st.pop();
          msg = top === pairs[ch] ? `Matched '${top}' with '${ch}' -> pop` : `Mismatch for '${ch}'!`;
        }
        frames.push({
          step: i + 1,
          headline: msg,
          explanation: `Stack holds unresolved opening brackets in LIFO order. Current stack height = ${st.length}.`,
          cells: chars.map((c, idx) => ({
            label: `[${idx}]`,
            value: c,
            state: idx === i ? 'active' : idx < i ? 'done' : 'idle',
          })),
          auxLabel: 'Stack (bottom -> top)',
          auxItems: st.length ? [...st] : ['(empty)'],
          vars: { i, char: ch, stackLen: st.length },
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
        headline: popped > 0 ? `${nums[i]} resolves ${popped} smaller element(s)` : `Push index ${i} (${nums[i]})`,
        explanation: `Maintain decreasing values in stack. Pops occur at most once per element -> O(n) amortized.`,
        cells: nums.map((v, cIdx) => ({
          label: `ans=${ans[cIdx]}`,
          value: String(v),
          state: cIdx === i ? 'active' : ans[cIdx] !== -1 ? 'done' : 'idle',
          pointers: cIdx === i ? ['i'] : undefined,
        })),
        auxLabel: 'Monotonic Stack (values)',
        auxItems: st.map((sIdx) => `[${sIdx}]=${nums[sIdx]}`),
        vars: { i, val: nums[i], poppedCount: popped },
      });
    }
    return frames;
  }

  if (kind === 'sorting') {
    const { nums } = parseNumsAndParam(rawInput, [5, 2, 4, 6, 1, 3], 0);
    const arr = [...nums];
    let step = 1;
    frames.push({
      step: step++,
      headline: 'Initial unsorted array',
      explanation: 'Step through insertion/comparison passes to see how sorted prefix grows.',
      cells: arr.map((v, idx) => ({ label: `[${idx}]`, value: String(v), state: idx === 0 ? 'done' : 'idle' })),
      vars: { sortedPrefix: 1 },
    });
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
        headline: `Placed ${key} at index ${j + 1}`,
        explanation: `Shifted larger elements right; prefix [0..${i}] is now in sorted order.`,
        cells: arr.map((v, idx) => ({
          label: `[${idx}]`,
          value: String(v),
          state: idx === j + 1 ? 'active' : idx <= i ? 'done' : 'idle',
          pointers: idx === j + 1 ? ['key'] : undefined,
        })),
        vars: { pass: i, keyInserted: key, sortedPrefix: i + 1 },
      });
    }
    return frames;
  }

  if (kind === 'linked-list') {
    const { nums } = parseNumsAndParam(rawInput, [10, 20, 30, 40, 50], 0);
    for (let i = 0; i <= nums.length; i++) {
      frames.push({
        step: i + 1,
        headline: i < nums.length ? `Reverse link at node ${nums[i]} (curr.next = prev)` : 'Head now points to reversed list!',
        explanation:
          i < nums.length
            ? `Save nxt = curr.next, flip pointer curr.next = prev, then advance prev -> ${nums[i]} and curr -> nxt.`
            : 'All next pointers reversed cleanly in O(1) extra space.',
        cells: nums.map((v, idx) => {
          const pointers: string[] = [];
          if (idx === i - 1) pointers.push('prev');
          if (idx === i) pointers.push('curr');
          if (idx === i + 1) pointers.push('nxt');
          return {
            label: idx < i ? '<-' : '->',
            value: String(v),
            state: idx < i ? 'done' : idx === i ? 'active' : 'idle',
            pointers,
          };
        }),
        vars: { prev: i > 0 ? nums[i - 1] : 'None', curr: i < nums.length ? nums[i] : 'None' },
      });
    }
    return frames;
  }

  if (kind === 'heap') {
    const { nums, param: kRaw } = parseNumsAndParam(rawInput, [3, 2, 1, 5, 6, 4], 3);
    const k = Math.max(1, Math.min(nums.length, kRaw));
    const minHeap: number[] = [];
    nums.forEach((n, idx) => {
      minHeap.push(n);
      minHeap.sort((a, b) => a - b);
      let evicted: number | null = null;
      if (minHeap.length > k) evicted = minHeap.shift()!;
      frames.push({
        step: idx + 1,
        headline: evicted !== null ? `Push ${n}, pop smallest ${evicted} (keep top ${k})` : `Push ${n} into size-${k} min-heap`,
        explanation: `Min-heap root (${minHeap[0]}) always holds the Kth largest seen so far in O(log k) per step.`,
        cells: nums.map((v, cIdx) => ({
          label: `[${cIdx}]`,
          value: String(v),
          state: cIdx === idx ? 'active' : minHeap.includes(v) && cIdx <= idx ? 'done' : cIdx < idx ? 'muted' : 'idle',
        })),
        auxLabel: `Min-Heap (top ${k})`,
        auxItems: minHeap.map(String),
        vars: { k, incoming: n, heapTop: minHeap[0] },
      });
    });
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
            ? `Base case dp[${i}] initialized to ${dp[i]}.`
            : `Choice at i=${i}: skip (${dp[i - 1]}) vs take ${n} + dp[${i - 2}] (${dp[i - 2] + n}) -> max = ${dp[i]}.`,
        cells: dp.map((v, idx) => ({
          label: `dp[${idx}]`,
          value: idx <= i ? String(v) : '?',
          state: idx === i ? 'active' : idx < i ? 'done' : 'idle',
        })),
        vars: { i, 'nums[i]': n, 'dp[i]': dp[i] },
      });
    });
    return frames;
  }

  if (kind === 'dp-2d') {
    const [a, b] = parseTwoStrings(rawInput, 'abcde', 'ace');
    const m = Math.min(5, a.length);
    const n = Math.min(5, b.length);
    const dp = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
    let step = 1;
    for (let i = 1; i <= m; i++) {
      for (let j = 1; j <= n; j++) {
        dp[i][j] = a[i - 1] === b[j - 1] ? 1 + dp[i - 1][j - 1] : Math.max(dp[i - 1][j], dp[i][j - 1]);
      }
      frames.push({
        step: step++,
        headline: `Completed DP row i=${i} ('${a[i - 1]}')`,
        explanation: `Each cell compares '${a[i - 1]}' against targets '${b.slice(0, n)}' using top, left, or diagonal dp[i-1][j-1].`,
        cells: dp[i].slice(1).map((val, colIdx) => ({
          label: `j=${colIdx + 1} (${b[colIdx]})`,
          value: String(val),
          state: colIdx + 1 === n ? 'active' : 'highlight',
        })),
        vars: { rowChar: a[i - 1], rowBest: dp[i][n] },
      });
    }
    return frames;
  }

  if (kind === 'greedy-intervals') {
    const intervals = parseIntervals(rawInput);
    const sorted = [...intervals].sort((x, y) => x[1] - y[1]);
    let prevEnd = -Infinity;
    let kept = 0;
    sorted.forEach(([st, en], idx) => {
      const take = st >= prevEnd;
      if (take) {
        prevEnd = en;
        kept++;
      }
      frames.push({
        step: idx + 1,
        headline: take ? `Keep [${st}, ${en}] (prevEnd updated to ${en})` : `Skip overlapping [${st}, ${en}]`,
        explanation: take
          ? `${st} >= previous end, so choosing earliest-ending interval maximizes remaining timeline space.`
          : `Start ${st} overlaps current end ${prevEnd}; greedily discard.`,
        cells: sorted.map(([s, e], cIdx) => ({
          label: `[${cIdx}]`,
          value: `[${s},${e}]`,
          state: cIdx === idx ? 'active' : cIdx < idx ? 'done' : 'idle',
        })),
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
        headline: `acc ^= ${n}  ->  ${acc} (binary ${acc.toString(2).padStart(4, '0')})`,
        explanation: `XOR cancels matching pairs (x ^ x = 0) regardless of order, leaving only the unique number.`,
        cells: nums.map((v, cIdx) => ({
          label: v.toString(2).padStart(4, '0'),
          value: String(v),
          state: cIdx === idx ? 'active' : cIdx < idx ? 'done' : 'idle',
        })),
        vars: { xorAcc: acc, binary: acc.toString(2).padStart(4, '0') },
      });
    });
    return frames;
  }

  if (kind === 'backtrack') {
    const { nums } = parseNumsAndParam(rawInput, [1, 2, 3], 0);
    const arr = nums.slice(0, 3);
    const path: number[] = [];
    let step = 1;
    function dfs(idx: number) {
      frames.push({
        step: step++,
        headline: `Node index=${idx}, current path = [${path.join(', ')}]`,
        explanation:
          idx === arr.length
            ? `Leaf reached! Record subset [${path.join(', ')}] and backtrack.`
            : `Branch on ${arr[idx]}: either include it in path or skip to index ${idx + 1}.`,
        cells: arr.map((v, cIdx) => ({
          label: `[${cIdx}]`,
          value: String(v),
          state: cIdx === idx ? 'active' : path.includes(v) ? 'done' : 'idle',
        })),
        auxLabel: 'Call Stack Path',
        auxItems: path.length ? path.map(String) : ['[]'],
        vars: { depth: idx, path: `[${path.join(', ')}]` },
      });
      if (idx === arr.length || step > 16) return;
      path.push(arr[idx]);
      dfs(idx + 1);
      path.pop();
      dfs(idx + 1);
    }
    dfs(0);
    return frames;
  }

  // Fallback for tree-dfs & queue-bfs cleanly showing level-by-level traversal
  const { nums } = parseNumsAndParam(rawInput, [3, 9, 20, 15, 7], 0);
  const visited: number[] = [];
  nums.forEach((node, idx) => {
    visited.push(node);
    frames.push({
      step: idx + 1,
      headline: `${kind === 'tree-dfs' ? 'Visit DFS' : 'Dequeue BFS'} node ${node}`,
      explanation: `${kind === 'tree-dfs' ? 'Process node and recurse onto children' : 'Dequeue front node and enqueue unvisited neighbors'}.`,
      cells: nums.map((v, cIdx) => ({
        label: `node ${cIdx}`,
        value: String(v),
        state: cIdx === idx ? 'active' : cIdx < idx ? 'done' : 'idle',
      })),
      auxLabel: 'Visit Order',
      auxItems: visited.map(String),
      vars: { currentNode: node, visitedCount: visited.length },
    });
  });
  return frames;
}
