export interface ComplexityEstimate {
  time: string;
  timeReason: string;
  space: string;
  spaceReason: string;
}

/**
 * Strip comments and string literals so static loop/allocation heuristics
 * only inspect executable code written by the learner.
 */
function stripCommentsAndStrings(raw: string, lang: 'py' | 'js' | 'rs' | 'java'): string {
  let out = raw;
  if (lang === 'py') {
    out = out.replace(/#.*$/gm, '');
  } else {
    out = out.replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '');
  }
  return out
    .replace(/"(?:\\.|[^"\\])*"/g, '""')
    .replace(/'(?:\\.|[^'\\])*'/g, "''");
}

function maxLoopNestingDepth(lines: string[]): number {
  const stack: number[] = [];
  let maxDepth = 0;

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (!trimmed) continue;

    // Brace languages (JS / Rust)
    if (trimmed.includes('{') || trimmed.includes('}')) {
      const isLoop = /\b(for|while)\b/.test(trimmed);
      if (isLoop) {
        stack.push(1);
        const cur = stack.reduce((a, b) => a + b, 0);
        if (cur > maxDepth) maxDepth = cur;
      } else if (trimmed.includes('{')) {
        stack.push(0);
      }
      const closeCount = (trimmed.match(/\}/g) ?? []).length;
      for (let i = 0; i < closeCount; i++) {
        stack.pop();
      }
    }
  }

  if (maxDepth > 0) return maxDepth;

  // Indentation-based Python loop nesting
  const pyLoops: number[] = [];
  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (!trimmed) continue;
    const indent = rawLine.length - rawLine.trimStart().length;
    while (pyLoops.length > 0 && indent <= pyLoops[pyLoops.length - 1]) {
      pyLoops.pop();
    }
    if (/^(for|while)\s+/.test(trimmed)) {
      pyLoops.push(indent);
      if (pyLoops.length > maxDepth) maxDepth = pyLoops.length;
    }
  }

  return maxDepth;
}

function analyzeSqlComplexity(code: string): ComplexityEstimate {
  const s = code.toLowerCase();
  const hasRecursive = /\brecursive\b/.test(s);
  const hasWindow = /\bover\s*\(/.test(s);
  const joinCount = (s.match(/\bjoin\b/g) ?? []).length;
  const hasSort = /\border\s+by\b/.test(s);
  const hasGroup = /\bgroup\s+by\b|\bdistinct\b/.test(s);

  let time = 'O(N)';
  let timeReason = 'Linear table scan & projection';

  if (hasRecursive) {
    time = 'O(V + E)';
    timeReason = 'Recursive CTE graph / hierarchy traversal';
  } else if (hasWindow || hasSort) {
    time = 'O(N log N)';
    timeReason = hasWindow ? 'Partitioned window sort / ranking step' : 'Result sorting (ORDER BY)';
  } else if (joinCount >= 2) {
    time = 'O(N log N)';
    timeReason = `${joinCount} relational joins with hash/merge build`;
  } else if (joinCount === 1 || hasGroup) {
    time = 'O(N + M)';
    timeReason = joinCount === 1 ? 'Hash join across two relations' : 'Hash aggregation (GROUP BY)';
  }

  let space = 'O(1)';
  let spaceReason = 'Streaming row pipeline';
  if (hasWindow || hasSort || hasGroup || joinCount > 0 || hasRecursive) {
    space = 'O(N)';
    spaceReason = 'Hash table / sort buffer proportional to active rows';
  }

  return { time, timeReason, space, spaceReason };
}

/**
 * Analyze user code in Python, JavaScript, Rust, or SQL to estimate Time & Space Complexity
 * right inside the output window.
 */
export function analyzeCodeComplexity(
  rawCode: string,
  lang: 'py' | 'js' | 'rs' | 'java' | 'sql',
): ComplexityEstimate {
  if (!rawCode.trim()) {
    return { time: 'O(1)', timeReason: 'No active code', space: 'O(1)', spaceReason: 'Constant memory' };
  }

  if (lang === 'sql') {
    return analyzeSqlComplexity(rawCode);
  }

  const code = stripCommentsAndStrings(rawCode, lang);
  const lines = code.split('\n');
  const loopDepth = maxLoopNestingDepth(lines);

  const hasSort = /\.sort\s*\(|sorted\s*\(|\.sort_unstable|Arrays\.sort|Collections\.sort/.test(code);
  const hasHeap = /\b(heapq|heappush|heappop|BinaryHeap|PriorityQueue|MinPriorityQueue)\b/.test(code);
  const hasBinarySearchSplit =
    /\b(bisect_left|bisect_right|binary_search|binarySearch)\b/.test(code) ||
    (/while\b/.test(code) && /(\/\/\s*2|>>\s*1|Math\.floor\([^)]*\/\s*2)/.test(code));

  // Recursion check: count self calls matching defined function name
  const fnMatch = code.match(/(?:def|function|pub\s+fn|fn|public\s+static\s+[A-Za-z0-9_<>\[\]]+)\s+([A-Za-z_]\w*)/);
  const fnName = fnMatch?.[1];
  let selfCallCount = 0;
  if (fnName) {
    const calls = code.match(new RegExp(`\\b${fnName}\\s*\\(`, 'g')) ?? [];
    selfCallCount = Math.max(0, calls.length - 1);
  }
  const hasMemo = /\b(lru_cache|cache|memo|dp|visited|seen)\b/.test(code);

  // Space allocations
  const has2DTable =
    /\[\s*\[[^\]]*\]\s*for\s+/.test(code) ||
    /Array\.from\s*\([^)]*=>\s*Array/.test(code) ||
    /vec!\[\s*vec!\[/.test(code) ||
    /new\s+(?:int|long|boolean|double)\s*\[\s*[^\]]+\s*\]\s*\[\s*[^\]]+\s*\]/.test(code);
  const hasCollectionAlloc =
    /\b(defaultdict|Counter|dict|set|deque|OrderedDict|HashMap|HashSet|BTreeMap|TreeMap|ArrayList|ArrayDeque|LinkedList|StringBuilder|VecDeque|Vec::|vec!|new Map|new Set|new Array|new int\[|new long\[|new String\[)\b/.test(
      code,
    ) ||
    /(?:^|[=\s])\{\s*\}/.test(code) ||
    /=\s*\[\s*[^\]]*\]/.test(code);

  let time = 'O(1)';
  let timeReason = 'Constant-time arithmetic / direct indexing';

  if (selfCallCount >= 2 && !hasMemo) {
    time = 'O(2^N)';
    timeReason = `Branching recursion (${selfCallCount} recursive calls without memoization)`;
  } else if (selfCallCount >= 2 && has2DTable) {
    time = 'O(N * M)';
    timeReason = '2D memoized recursion / grid DP table';
  } else if (loopDepth >= 3) {
    time = 'O(N^3)';
    timeReason = `${loopDepth} nested loop levels detected`;
  } else if (loopDepth === 2 && hasBinarySearchSplit) {
    time = 'O(N log N)';
    timeReason = 'Outer loop with logarithmic divide step';
  } else if (loopDepth === 2 && !/while\b[^\n]*\n[\s\S]{0,120}while\b/.test(code)) {
    time = 'O(N^2)';
    timeReason = '2 nested loop levels detected';
  } else if (loopDepth === 2 && /while\b/.test(code)) {
    time = 'O(N)';
    timeReason = 'Sliding window / amortized two-pointer loop';
  } else if (hasSort && loopDepth <= 1) {
    time = 'O(N log N)';
    timeReason = 'Comparison-based sorting step';
  } else if (hasHeap && loopDepth >= 1) {
    time = 'O(N log N)';
    timeReason = 'Priority queue / heap operations inside loop';
  } else if (hasBinarySearchSplit && loopDepth === 1 && selfCallCount === 0) {
    time = 'O(log N)';
    timeReason = 'Halving search space via midpoint split';
  } else if (loopDepth === 1 || selfCallCount === 1) {
    time = hasMemo || has2DTable ? 'O(N)' : loopDepth === 1 ? 'O(N)' : 'O(N)';
    timeReason = loopDepth === 1 ? 'Single traversal loop over input' : 'Linear recursion / single branch';
  } else if (hasSort) {
    time = 'O(N log N)';
    timeReason = 'In-place / built-in sorting';
  }

  let space = 'O(1)';
  let spaceReason = 'Constant auxiliary variables only';
  if (has2DTable) {
    space = 'O(N * M)';
    spaceReason = '2D matrix / DP grid allocation';
  } else if (hasCollectionAlloc) {
    space = 'O(N)';
    spaceReason = 'Auxiliary hash map, set, stack, or array buffer';
  } else if (selfCallCount >= 1) {
    space = hasBinarySearchSplit ? 'O(log N)' : 'O(N)';
    spaceReason = hasBinarySearchSplit ? 'Logarithmic recursion stack' : 'Recursion call stack frames';
  }

  return { time, timeReason, space, spaceReason };
}
