import { pythonProblems, type Category, type Problem } from './problems';
import type { Lesson } from './sharedPractices';

interface TopicRule {
  categories: Category[];
  keywords: RegExp;
  fallbackCategories: Category[];
}

const DIFF_ORDER: Record<Problem['difficulty'], number> = {
  Easy: 0,
  Medium: 1,
  Hard: 2,
};

function ruleForDay(lesson: Lesson): TopicRule {
  const num = lesson.number;
  const hay = `${lesson.stage ?? ''} ${lesson.title}`.toLowerCase();

  if (num <= 2 || /variables|control flow/.test(hay)) {
    return {
      categories: ['Python Basics', 'Math & Number Theory'],
      keywords: /\bsum\b|fizz|palindrome|digit|even|odd|reverse|average|count|temperature|max|min/,
      fallbackCategories: ['Lists & Arrays', 'Strings'],
    };
  }
  if (/functions & recursion basics/.test(hay)) {
    return {
      categories: ['Recursion & Backtracking', 'Python Basics', 'Math & Number Theory'],
      keywords: /factorial|fibonacci|power|climb|subset|gcd|reverse|digit/,
      fallbackCategories: ['Dynamic Programming', 'Lists & Arrays'],
    };
  }
  if (/trie/.test(hay)) {
    return {
      categories: ['Strings', 'Trees', 'Design'],
      keywords: /\btrie\b|prefix|word search|autocomplete|dictionary|replace words|lexicograph/,
      fallbackCategories: ['Hash Maps & Sets', 'Recursion & Backtracking'],
    };
  }
  if (/kmp|rabin-karp|rolling hash|string matching|suffix|anagram|strings & string/.test(hay)) {
    return {
      categories: ['Strings', 'Hash Maps & Sets'],
      keywords: /substring|palindrome|anagram|prefix|match|repeat|pattern|kmp|window|justify|string/,
      fallbackCategories: ['Two Pointers & Sliding Window', 'Lists & Arrays'],
    };
  }
  if (/two pointer/.test(hay)) {
    return {
      categories: ['Two Pointers & Sliding Window', 'Lists & Arrays'],
      keywords: /two sum|3sum|4sum|palindrome|container|water|move zeroes|sort colors|squares|sorted/,
      fallbackCategories: ['Strings', 'Sorting & Searching'],
    };
  }
  if (/sliding window/.test(hay)) {
    return {
      categories: ['Two Pointers & Sliding Window', 'Strings'],
      keywords: /window|substring|subarray|consecutive|repeat|k distinct|average|anagram|max consecutive/,
      fallbackCategories: ['Hash Maps & Sets', 'Lists & Arrays'],
    };
  }
  if (/prefix sum|difference array|big o|arrays - basics/.test(hay)) {
    return {
      categories: ['Lists & Arrays', 'Hash Maps & Sets'],
      keywords: /subarray|prefix|sum|product|duplicate|kadane|contiguous|pivot|range|two sum|stock/,
      fallbackCategories: ['Two Pointers & Sliding Window'],
    };
  }
  if (/matrix|2d array/.test(hay)) {
    return {
      categories: ['Matrix & Grids', 'Lists & Arrays'],
      keywords: /matrix|spiral|rotate|zeroes|grid|island|rectangle|2d|game of life|set matrix/,
      fallbackCategories: ['Sorting & Searching', 'Graphs'],
    };
  }
  if (/linked list|floyd's cycle/.test(hay)) {
    return {
      categories: ['Linked Lists'],
      keywords: /linked list|cycle|reverse.*list|merge.*list|remove nth|reorder list|add two numbers|middle of the linked/,
      fallbackCategories: ['Stacks & Queues', 'Design'],
    };
  }
  if (/heap|priority queue|median|merge k/.test(hay)) {
    return {
      categories: ['Heaps'],
      keywords: /\bheap\b|kth|top k|median|merge k|meeting rooms|task scheduler|sticks|reorganize|closest|last stone|k closest/,
      fallbackCategories: ['Sorting & Searching', 'Lists & Arrays'],
    };
  }
  if (/graph|bfs|dfs|topological|union|kruskal|prim|dijkstra|bellman|floyd|strongly connected|bridges|articulation/.test(hay)) {
    return {
      categories: ['Graphs', 'Matrix & Grids'],
      keywords: /\bgraph\b|island|course schedule|topolog|dijkstra|network delay|cheapest flight|pacific|word ladder|clone graph|redundant|valid tree|bipartite|shortest path|bus route|swim/,
      fallbackCategories: ['Recursion & Backtracking'],
    };
  }
  if (/binary search/.test(hay)) {
    return {
      categories: ['Sorting & Searching', 'Lists & Arrays'],
      keywords: /binary search|rotated|koko|split array|median|peak|sqrt|capacity|minimum in rotated|lower bound|first bad/,
      fallbackCategories: ['Two Pointers & Sliding Window'],
    };
  }
  if (/sort|comparator/.test(hay)) {
    return {
      categories: ['Sorting & Searching', 'Lists & Arrays'],
      keywords: /\bsort\b|merge intervals|interval|kth|quick|reorganize|meeting|color|squares of a sorted/,
      fallbackCategories: ['Heaps'],
    };
  }
  if (/hash|frequency counting/.test(hay)) {
    return {
      categories: ['Hash Maps & Sets', 'Lists & Arrays'],
      keywords: /anagram|group|top k|frequent|subarray|consecutive|two sum|isomorphic|contains duplicate/,
      fallbackCategories: ['Strings'],
    };
  }
  if (/lru cache/.test(hay)) {
    return {
      categories: ['Design', 'Stacks & Queues', 'Hash Maps & Sets'],
      keywords: /cache|\blru\b|\blfu\b|snapshot|time based|rate|design/,
      fallbackCategories: ['Linked Lists'],
    };
  }
  if (/monotonic stack/.test(hay)) {
    return {
      categories: ['Stacks & Queues'],
      keywords: /temperature|next greater|histogram|trapping rain|remove k digits|asteroid|car fleet|competitive/,
      fallbackCategories: ['Lists & Arrays'],
    };
  }
  if (/stack|queue|deque/.test(hay)) {
    return {
      categories: ['Stacks & Queues'],
      keywords: /\bstack\b|\bqueue\b|parenthes|rpn|calculator|decode string|simplify path|sliding window max|min stack/,
      fallbackCategories: ['Lists & Arrays', 'Design'],
    };
  }
  if (/segment tree|fenwick|mo's|sqrt decomposition|persistent|heavy light|centroid/.test(hay)) {
    return {
      categories: ['Trees', 'Design', 'Lists & Arrays'],
      keywords: /range sum|smaller|skyline|fenwick|segment|\btree\b|lca|subarray|count of/,
      fallbackCategories: ['Sorting & Searching', 'Graphs'],
    };
  }
  if (/tree|bst|lowest common ancestor|avl|serialization/.test(hay)) {
    return {
      categories: ['Trees'],
      keywords: /\btree\b|\bbst\b|inorder|preorder|level order|depth|diameter|balanced|ancestor|lca|serialize|path sum|validate/,
      fallbackCategories: ['Recursion & Backtracking'],
    };
  }
  if (/backtracking|recursion deep|n-queens|sudoku|subsets|permutations|combination|word search|palindrome partitioning|rat in a maze/.test(hay)) {
    return {
      categories: ['Recursion & Backtracking'],
      keywords: /subset|permut|combin|queen|sudoku|parenthes|word search|partition|phone|maze|backtrack/,
      fallbackCategories: ['Dynamic Programming', 'Strings'],
    };
  }
  if (/knapsack|coin change|subsequence|edit distance|matrix chain|climbing|house robber|word break|decode|unique path|minimum path|bitmask|dp/.test(hay)) {
    return {
      categories: ['Dynamic Programming'],
      keywords: /stair|robber|coin|knapsack|partition equal|subsequence|lis|edit distance|word break|decode|unique path|path sum|balloon|dungeon|stone|climbing|match/,
      fallbackCategories: ['Recursion & Backtracking', 'Lists & Arrays'],
    };
  }
  if (/greedy|activity selection|interval|huffman|jump game/.test(hay)) {
    return {
      categories: ['Lists & Arrays', 'Sorting & Searching', 'Heaps'],
      keywords: /interval|jump|meeting|non-overlapping|candy|gas station|partition label|sticks|assign|arrow/,
      fallbackCategories: ['Dynamic Programming'],
    };
  }
  if (/bit manipulation/.test(hay)) {
    return {
      categories: ['Bit Manipulation', 'Math & Number Theory'],
      keywords: /\bbit\b|single number|\bxor\b|power of|hamming|reverse bits|counting bits|missing number/,
      fallbackCategories: ['Lists & Arrays'],
    };
  }
  if (/sweep line/.test(hay)) {
    return {
      categories: ['Sorting & Searching', 'Heaps', 'Lists & Arrays'],
      keywords: /interval|skyline|meeting|calendar|rectangle|free time|merge intervals/,
      fallbackCategories: ['Graphs'],
    };
  }

  return {
    categories: ['Lists & Arrays', 'Hash Maps & Sets', 'Dynamic Programming', 'Graphs'],
    keywords: /two sum|lru|merge|subarray|interval|course|island|coin|binary search/,
    fallbackCategories: ['Trees', 'Stacks & Queues'],
  };
}

interface ScoredProblem {
  p: Problem;
  score: number;
}

function selectBalancedEasyMediumHard(scored: ScoredProblem[], dayNumber: number, target = 6): Problem[] {
  const sorted = [...scored].sort((a, b) => b.score - a.score);
  const byDiff: Record<Problem['difficulty'], ScoredProblem[]> = {
    Easy: [],
    Medium: [],
    Hard: [],
  };

  for (const item of sorted) {
    byDiff[item.p.difficulty].push(item);
  }

  const pick: Problem[] = [];
  const used = new Set<string>();

  const takeTop = (list: ScoredProblem[], count: number, shift: number) => {
    if (list.length === 0) return;
    // Rotate only within top-tier candidates so relevance never degrades
    const topBand = list.filter((x) => x.score >= Math.max(2, list[0].score - 1));
    const pool = topBand.length >= count ? topBand : list;
    const windowSize = Math.min(pool.length, Math.max(count + 4, 8));
    const start = windowSize > count ? shift % Math.min(windowSize, pool.length) : 0;
    for (let i = 0; i < windowSize && count > 0; i++) {
      const candidate = pool[(start + i) % windowSize].p;
      if (!used.has(candidate.id)) {
        used.add(candidate.id);
        pick.push(candidate);
        count--;
      }
    }
    for (let i = 0; i < list.length && count > 0; i++) {
      const candidate = list[i].p;
      if (!used.has(candidate.id)) {
        used.add(candidate.id);
        pick.push(candidate);
        count--;
      }
    }
  };

  takeTop(byDiff.Easy, 2, dayNumber);
  takeTop(byDiff.Medium, 2, dayNumber);
  takeTop(byDiff.Hard, 2, dayNumber);

  for (const item of sorted) {
    if (pick.length >= target) break;
    if (!used.has(item.p.id)) {
      used.add(item.p.id);
      pick.push(item.p);
    }
  }

  return pick.sort((a, b) => DIFF_ORDER[a.difficulty] - DIFF_ORDER[b.difficulty]);
}

const cache = new Map<string, Problem[]>();

/**
 * Return at least 5 runnable topic-matched coding problems ordered Basic (Easy) -> Medium -> Hard
 * for a given 105-Days-of-DSA lesson.
 */
export function getProblemsForDsaDay(lesson: Lesson, count = 6): Problem[] {
  const key = `${lesson.id}:${count}`;
  const hit = cache.get(key);
  if (hit) return hit;

  const rule = ruleForDay(lesson);
  const practiceTitle = lesson.practice?.title.toLowerCase().trim() ?? '';
  const primarySet = new Set(rule.categories);
  const fallbackSet = new Set(rule.fallbackCategories);

  const scored: ScoredProblem[] = pythonProblems
    .filter((p) => p.title.toLowerCase().trim() !== practiceTitle)
    .map((p) => {
      const text = `${p.title} ${p.topic} ${p.pattern ?? ''}`.toLowerCase();
      const kwHit = rule.keywords.test(text);
      const priHit = primarySet.has(p.category);
      const fbHit = fallbackSet.has(p.category);
      let score = 0;
      if (kwHit && priHit) score = 5;
      else if (kwHit && fbHit) score = 4;
      else if (priHit) score = 3;
      else if (kwHit) score = 2;
      else if (fbHit) score = 1;
      return { p, score };
    })
    .filter((x) => x.score > 0);

  const selected = selectBalancedEasyMediumHard(scored, lesson.number, Math.max(5, count));
  cache.set(key, selected);
  return selected;
}
