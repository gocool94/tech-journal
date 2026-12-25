import { pythonProblems, sqlProblems, type Category, type Problem } from './problems';
import type { Lesson } from './sharedPractices';

interface TopicRule {
  categories: Category[];
  keywords: RegExp;
  fallbackCategories: Category[];
  useSqlPool?: boolean;
}

const DIFF_ORDER: Record<Problem['difficulty'], number> = {
  Easy: 0,
  Medium: 1,
  Hard: 2,
};

const SQL_COURSE_SLUGS = new Set([
  'sql',
  'snowflake',
  'data-modeling',
  'dbt',
  'iceberg-lakehouse',
  'duckdb-polars',
  'data-quality',
  'power-bi',
  'microsoft-fabric',
]);

function ruleForCourseLesson(topicSlug: string, lesson: Lesson): TopicRule {
  const hay = `${topicSlug} ${lesson.stage ?? ''} ${lesson.title}`.toLowerCase();

  // Pure SQL / Warehouse tracks + SQL-enabled lessons pull from 300 runnable DuckDB SQL problems
  if (lesson.sqlPractice || SQL_COURSE_SLUGS.has(topicSlug)) {
    if (/join|lookup|self join|as-of|asof/.test(hay)) {
      return {
        useSqlPool: true,
        categories: ['SQL Joins & Filtering', 'CTEs & Subqueries'],
        keywords: /join|unmatched|null|customer|order|referral|hierarchy|as-of|active/,
        fallbackCategories: ['SQL Basics & Filtering', 'Aggregations & Group By'],
      };
    }
    if (/window|rank|lag|lead|rolling|moving|frame|cumulative|percentile|cume_dist/.test(hay)) {
      return {
        useSqlPool: true,
        categories: ['Window Functions', 'Sessionization & Gaps'],
        keywords: /window|rank|lag|lead|rolling|streak|dedup|percentile|running|moving/,
        fallbackCategories: ['CTEs & Subqueries', 'Advanced Analytics & Warehousing'],
      };
    }
    if (/session|gap|island|streak|funnel|retention|cohort|churn/.test(hay)) {
      return {
        useSqlPool: true,
        categories: ['Sessionization & Gaps', 'Window Functions'],
        keywords: /session|gap|streak|cohort|retention|churn|concurrent|attribution|interval/,
        fallbackCategories: ['Advanced Analytics & Warehousing', 'CTEs & Subqueries'],
      };
    }
    if (/cte|recursive|subquery|hierarchy|upgrade/.test(hay)) {
      return {
        useSqlPool: true,
        categories: ['CTEs & Subqueries', 'Window Functions'],
        keywords: /cte|recursive|hierarchy|manager|tier|upgrade|subquery|multi/,
        fallbackCategories: ['SQL Joins & Filtering', 'Advanced Analytics & Warehousing'],
      };
    }
    if (/clean|etl|cdc|dedup|json|null|quality|scd|incremental|dbt|iceberg|compaction|warehouse|snowflake|lakehouse/.test(hay)) {
      return {
        useSqlPool: true,
        categories: ['Data Cleaning & ETL SQL', 'Advanced Analytics & Warehousing'],
        keywords: /cdc|dedup|forward|clean|parse|stockout|inventory|reconciliation|grouping|cube|rollup/,
        fallbackCategories: ['Window Functions', 'CTEs & Subqueries'],
      };
    }
    if (/aggregat|group|revenue|sales|kpi|bi|metric|model|star|schema/.test(hay)) {
      return {
        useSqlPool: true,
        categories: ['Aggregations & Group By', 'Advanced Analytics & Warehousing'],
        keywords: /revenue|cohort|ltv|grouping|count|sum|avg|top|spend|sales/,
        fallbackCategories: ['SQL Joins & Filtering', 'Window Functions'],
      };
    }
    return {
      useSqlPool: true,
      categories: ['SQL Basics & Filtering', 'SQL Joins & Filtering', 'Aggregations & Group By'],
      keywords: /select|filter|join|rank|cte|window|top|salary|order|active/,
      fallbackCategories: ['Window Functions', 'CTEs & Subqueries', 'Data Cleaning & ETL SQL'],
    };
  }

  // Non-DSA Engineering / Domain Courses
  if (topicSlug !== 'python-dsa-105') {
    if (topicSlug === 'system-design' || /rate limit|cache|consistent hash|shard|replication|consensus|proxy|gateway|queue|distributed|microservice/.test(hay)) {
      return {
        categories: ['Design', 'Stacks & Queues', 'Heaps'],
        keywords: /lru|lfu|cache|rate limit|consistent hash|snapshot|time based|queue|interval|meeting|load|bloom/,
        fallbackCategories: ['Hash Maps & Sets', 'Graphs'],
      };
    }
    if (topicSlug === 'fastapi-backend' || /api|http|auth|rest|server|router|parser|header|json/.test(hay)) {
      return {
        categories: ['Design', 'Strings', 'Hash Maps & Sets'],
        keywords: /lru|cache|rate limit|simplify path|valid|parse|decode|serialize|json|header|prefix/,
        fallbackCategories: ['Stacks & Queues', 'Lists & Arrays'],
      };
    }
    if (['data-engineering', 'kafka', 'pyspark', 'airflow', 'databricks', 'pandas-numpy'].includes(topicSlug)) {
      return {
        categories: ['Data Engineering', 'Hash Maps & Sets', 'Sorting & Searching'],
        keywords: /cdc|session|merge intervals|log|parse|stream|clean|sliding|moving|top k|merge k|dag|course|schedule/,
        fallbackCategories: ['Lists & Arrays', 'Graphs'],
      };
    }
    if (['ai-engineering', 'gen-ai', 'rag-systems', 'ai-agents', 'machine-learning', 'mlops', 'llms-local-finetuning'].includes(topicSlug)) {
      return {
        categories: ['Data Engineering', 'Hash Maps & Sets', 'Design'],
        keywords: /bpe|cosine|top k|token|lru|cache|sliding window|trie|prefix|dag|shortest|matrix|dp|score|chunk/,
        fallbackCategories: ['Strings', 'Dynamic Programming'],
      };
    }
    if (['linux', 'git-github', 'docker-containers', 'kubernetes', 'terraform-iac', 'cloud'].includes(topicSlug)) {
      return {
        categories: ['Graphs', 'Stacks & Queues', 'Design'],
        keywords: /path|simplify|course schedule|topolog|dag|lru|rate limit|queue|task scheduler|interval|tree|file system/,
        fallbackCategories: ['Lists & Arrays', 'Hash Maps & Sets'],
      };
    }
    if (topicSlug === 'python' || topicSlug === 'rust') {
      if (lesson.number <= 8 || /variable|type|input|operator|string|loop|if|else|match|ownership|borrow/.test(hay)) {
        return {
          categories: ['Python Basics', 'Strings'],
          keywords: /sum|fizz|palindrome|reverse|count|max|min|string|digit|even|odd|anagram/,
          fallbackCategories: ['Lists & Arrays', 'Math & Number Theory'],
        };
      }
      if (/list|tuple|set|dict|map|vec|hashmap|struct|enum|slice/.test(hay)) {
        return {
          categories: ['Lists & Arrays', 'Hash Maps & Sets'],
          keywords: /two sum|duplicate|anagram|subarray|frequency|merge|sort|group|product/,
          fallbackCategories: ['Strings', 'Two Pointers & Sliding Window'],
        };
      }
      if (/recursion|async|thread|concurrency|trait|generic|file|json|error|iterator/.test(hay)) {
        return {
          categories: ['Recursion & Backtracking', 'Design', 'Stacks & Queues'],
          keywords: /factorial|fibonacci|parenthes|subset|permut|iterator|cache|stack|queue|decode/,
          fallbackCategories: ['Trees', 'Graphs'],
        };
      }
    }
  }

  // 105 Days of DSA & dsa-python topic rules
  const num = lesson.number;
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

function selectBalancedEasyMediumHard(scored: ScoredProblem[], seedNumber: number, target = 6): Problem[] {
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

  takeTop(byDiff.Easy, 2, seedNumber);
  takeTop(byDiff.Medium, 2, seedNumber);
  takeTop(byDiff.Hard, 2, seedNumber);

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
 * Return at least 5 runnable topic-matched problems (Python/JS/Rust or DuckDB SQL)
 * ordered Basic (Easy) -> Medium -> Hard for any course lesson in Tech Journal.
 */
export function getProblemsForCourseLesson(topicSlug: string, lesson: Lesson, count = 6): Problem[] {
  const key = `${topicSlug}:${lesson.id}:${count}`;
  const hit = cache.get(key);
  if (hit) return hit;

  const rule = ruleForCourseLesson(topicSlug, lesson);
  const basePool = rule.useSqlPool ? sqlProblems : pythonProblems;
  const practiceTitle = (lesson.sqlPractice?.title ?? lesson.practice?.title ?? '').toLowerCase().trim();
  const primarySet = new Set(rule.categories);
  const fallbackSet = new Set(rule.fallbackCategories);

  const scored: ScoredProblem[] = basePool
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

  const poolToUse =
    scored.length >= Math.max(5, count)
      ? scored
      : basePool.slice(0, 60).map((p) => ({ p, score: 1 }));

  const selected = selectBalancedEasyMediumHard(poolToUse, lesson.number, Math.max(5, count));
  cache.set(key, selected);
  return selected;
}

export function getProblemsForDsaDay(lesson: Lesson, count = 6): Problem[] {
  return getProblemsForCourseLesson('python-dsa-105', lesson, count);
}
