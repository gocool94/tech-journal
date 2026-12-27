import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { javascript } from '@codemirror/lang-javascript';
import { python } from '@codemirror/lang-python';
import { sql as sqlLang } from '@codemirror/lang-sql';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Circle,
  Code2,
  Cpu,
  Database,
  Download,
  Flame,
  GitBranch,
  Layers,
  Lightbulb,
  Loader2,
  Maximize2,
  MessageSquareQuote,
  Minimize2,
  PanelRightOpen,
  Play,
  PlayCircle,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Sprout,
  Terminal,
} from 'lucide-react';
import type {
  BehavioralPromptItem,
  CompanyBlueprint,
  CourseLessonRef,
  DsaDayRef,
  ExternalLeetCodeQuestion,
  HldModule,
  LldModule,
  MockCheckpoint,
  RolePrepPath,
} from '../data/companyPrep';
import type { Problem } from '../data/problems';
import { getQuizBySlug } from '../data/quizzes';
import type { LearnTopic, Lesson } from '../data/learning';
import {
  resolveCourseFallbackVideo,
  resolveHldVideoUrl,
  resolveLldVideoUrl,
  resolveProblemVideoUrl,
} from '../data/curatedVideos';
import { useCourses } from '../lib/videosCsv';
import { lessonKey, progress } from '../lib/progress';
import { runJava, runJavaScript, runPython, runRust, show, type RunOutput } from '../lib/runner';
import { runSqlProblem, type SqlRunOutput } from '../lib/sqlRunner';
import { rust } from '../lib/rustLang';
import { java } from '../lib/javaLang';
import { buildRustStarter } from '../lib/rustHarness';
import { buildJavaStarter } from '../lib/javaHarness';
import { analyzeCodeComplexity } from '../lib/complexityAnalyzer';
import ComplexityBadgeBar, { LoadingOptionToggle } from './ComplexityBadgeBar';
import { useStagedEvaluation } from '../lib/stagedRun';
import LanguageSelector from './LanguageSelector';
import HldInteractiveSandbox from './HldInteractiveSandbox';
import VideoPlayer from './VideoPlayer';
import { saveCloudWorkspaceSlice } from '../lib/workspaceSync';

type IdeLang = 'py' | 'js' | 'rs' | 'java';

type TopicBucketKey =
  | 'foundations'
  | 'math_bits'
  | 'arrays_strings'
  | 'search_matrix'
  | 'stacks_lists'
  | 'heaps_intervals'
  | 'trees_tries'
  | 'graphs'
  | 'backtracking_dp'
  | 'data_ai'
  | 'hld'
  | 'lld'
  | 'final_mocks';

export type CurriculumItem =
  | {
      id: string;
      altIds?: string[];
      sectionId: string;
      kind: 'foundation' | 'course';
      title: string;
      badge: string;
      ref: CourseLessonRef;
      lesson?: Lesson;
      topic?: LearnTopic;
    }
  | {
      id: string;
      altIds?: string[];
      sectionId: string;
      kind: 'dsa';
      title: string;
      badge: string;
      dsa: DsaDayRef;
      lesson?: Lesson;
      topic?: LearnTopic;
    }
  | {
      id: string;
      altIds?: string[];
      sectionId: string;
      kind: 'hld';
      title: string;
      badge: string;
      hld: HldModule;
      refLesson?: Lesson;
      refTopic?: LearnTopic;
    }
  | {
      id: string;
      altIds?: string[];
      sectionId: string;
      kind: 'lld';
      title: string;
      badge: string;
      lld: LldModule;
      refLesson?: Lesson;
      refTopic?: LearnTopic;
    }
  | {
      id: string;
      altIds?: string[];
      sectionId: string;
      kind: 'problem';
      title: string;
      badge: string;
      whyAsked: string;
      problem: Problem;
      lcMeta?: ExternalLeetCodeQuestion;
    }
  | {
      id: string;
      altIds?: string[];
      sectionId: string;
      kind: 'leetcode';
      title: string;
      badge: string;
      lc: ExternalLeetCodeQuestion;
    }
  | {
      id: string;
      altIds?: string[];
      sectionId: string;
      kind: 'behavioral';
      title: string;
      badge: string;
      behavioral: BehavioralPromptItem;
      behIdx: number;
    }
  | {
      id: string;
      altIds?: string[];
      sectionId: string;
      kind: 'mock';
      title: string;
      badge: string;
      mock: MockCheckpoint;
    };

export interface CurriculumSection {
  id: string;
  title: string;
  subtitle: string;
  items: CurriculumItem[];
}

interface CompanyUdemyPlayerProps {
  company: CompanyBlueprint;
  activeRole: RolePrepPath;
  problemsById: Map<string, Problem>;
  lessonSet: Set<string>;
  solvedSet: Set<string>;
  checkedDesigns: Set<string>;
  solvedLcSet: Set<string>;
  toggleDesignCheck: (id: string) => void;
  setDesignDone: (id: string, done: boolean) => void;
  toggleLcSolved: (q: ExternalLeetCodeQuestion) => void;
  setLcDone: (q: ExternalLeetCodeQuestion, done: boolean) => void;
  requestedItemId: string | null;
  onSelectItemId: (itemId: string) => void;
  readinessPct: number;
  completedCount: number;
  totalCount: number;
}

const NOTES_STORAGE_KEY = 'tj:company-notes:v1';

function loadNotes(): Record<string, string> {
  try {
    return JSON.parse(localStorage.getItem(NOTES_STORAGE_KEY) || '{}') as Record<string, string>;
  } catch {
    return {};
  }
}

function saveNote(key: string, val: string) {
  try {
    const all = loadNotes();
    all[key] = val;
    localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(all));
    saveCloudWorkspaceSlice('companyNotes', all);
  } catch {
    // ignore storage errors
  }
}

function stripDayPrefix(text: string): string {
  return text.replace(/^Day\s+\d+\s*[:·-]\s*/i, '').trim();
}

function extractParamNames(starterPy: string, argCount: number): string[] {
  const m = starterPy.match(/\(([^)]*)\)/);
  if (m && m[1].trim()) {
    return m[1]
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return Array.from({ length: argCount }, (_, i) => `arg${i + 1}`);
}

/** Build a working runnable sandbox starter for LLD classes or unmapped LeetCode drills */
function buildSandboxStarter(title: string, hint: string, lang: IdeLang, isLld: boolean): string {
  if (lang === 'js') {
    return isLld
      ? `// ${title}\n// Design Note: ${hint}\n\nclass Solution {\n  constructor() {\n    // initialize state & data structures\n  }\n}\n\nfunction verify() {\n  const app = new Solution();\n  console.log('Initialized:', Boolean(app));\n  return true;\n}\n`
      : `// ${title}\n// Hint: ${hint}\n\nfunction solve(input) {\n  // TODO: implement optimal solution\n  return input;\n}\n\nfunction verify() {\n  console.log('Sample output:', solve([1, 2, 3]));\n  return true;\n}\n`;
  }
  if (lang === 'rs') {
    return `// ${title}\n// ${hint}\n\npub fn verify() -> bool {\n    println!("Ready to test: ${title.replace(/"/g, "'")}");\n    true\n}\n`;
  }
  if (lang === 'java') {
    return `import java.util.*;\n\n// ${title}\n// Hint: ${hint}\n\npublic class Solution {\n    public static boolean verify() {\n        System.out.println("Ready to test: ${title.replace(/"/g, "'")}");\n        return true;\n    }\n}\n`;
  }
  return isLld
    ? `# ${title}\n# Design Focus: ${hint}\n\nclass DesignEngine:\n    def __init__(self):\n        # Initialize core data structures & synchronization locks\n        pass\n\ndef verify():\n    engine = DesignEngine()\n    print("Engine ready:", engine is not None)\n    return True\n`
    : `# ${title}\n# Pattern Hint: ${hint}\n\ndef solve(*args):\n    # Write your optimal solution here\n    pass\n\ndef verify():\n    # Add assertions to validate your approach right in-page\n    print("Running custom check for ${title.replace(/"/g, "'")}")\n    return True\n`;
}

function classifyTopicBucket(text: string): TopicBucketKey {
  const s = text.toLowerCase();
  if (/(variables|control flow|syntax basics|recursion warmup|big-o analysis|core containers)/.test(s)) {
    return 'foundations';
  }
  if (/(backtrack|dp|knapsack|coin change|subsequence|substring.*dp|palindrome.*dp|word break|balloon|dungeon|stone game|regex|edit distance|house robber|climbing stairs|huffman|subset|permutation|parentheses|combination|n-queens|sudoku|recursion deep)/.test(s)) {
    return 'backtracking_dp';
  }
  if (/(graph|topolog|dijkstra|bellman|floyd|mst|connect all points|union|disjoint|redundant|valid tree|island|pacific|alien|word ladder|network delay|evaluate division|clone graph|path quality|bridge|articulation|scc|bfs traversal|dfs traversal|course schedule)/.test(s)) {
    return 'graphs';
  }
  if (/(tree|trie|bst|lca|avl|segment tree|fenwick|autocomplete|suffix array|persistent|serializ)/.test(s)) {
    return 'trees_tries';
  }
  if (/(heap|priority queue|merge k|interval|calendar|meeting room|employee free|sweep line|median from data stream|top k|kth largest)/.test(s) && !/heap sort/.test(s)) {
    return 'heaps_intervals';
  }
  if (/(lru|lfu|stack|deque|queue|linked list|monotonic|decode string|trapping rain|rectangle|histogram|parentheses|daily temp|cycle detect)/.test(s)) {
    return 'stacks_lists';
  }
  if (/(binary search|rotated array|koko|split array|median of two|matrix|rotate image|spiral|set matrix zeroes|random pick with weight|sort|bubble|merge sort|quick sort|counting sort|comparator)/.test(s)) {
    return 'search_matrix';
  }
  if (/(array|two sum|two pointer|sliding window|prefix sum|hash|anagram|subarray|consecutive|first missing|next permutation|product of array|expressive|text justification|container|3sum|stock|longest unique|palindromic substring|rabin|rolling hash|string)/.test(s)) {
    return 'arrays_strings';
  }
  if (/(sql|bigquery|dataflow|pub\/sub|spark|kafka|dbt|iceberg|lakehouse|etl|cdc|sessioniz|cohort|ai|rag|llm|vector|bpe|cosine|mlops|vllm|feature store|data engineering|data modeling)/.test(s)) {
    return 'data_ai';
  }
  if (/(math|number theory|prime|gcd|lcm|factorial|fibonacci|modulo|bit manipulation|bitmask|xor|power of|digits)/.test(s)) {
    return 'math_bits';
  }
  if (/(system design|hld|sharding|caching|consistent hash|cap theorem|consensus|raft|multi-region|rate limit|analytics ingestion|estimation|napkin)/.test(s)) {
    return 'hld';
  }
  if (/(decode ways|unique paths|minimum path sum|greedy|activity selection)/.test(s)) {
    return 'backtracking_dp';
  }
  return 'foundations';
}

const TIER_RANK: Record<string, number> = { Basic: 0, Intermediate: 1, Advanced: 2 };
const DIFF_RANK: Record<string, number> = { Easy: 0, Medium: 1, Hard: 2 };

function lectureOrderScore(item: CurriculumItem): number {
  if (item.kind === 'foundation') return 0;
  if (item.kind === 'course') return 1;
  if (item.kind === 'dsa') return 10 + (TIER_RANK[item.dsa.tier] ?? 1) * 200 + item.dsa.dayNumber;
  return 500;
}

function taskDifficultyScore(item: CurriculumItem): number {
  if (item.kind === 'problem') return DIFF_RANK[item.problem.difficulty] ?? 1;
  if (item.kind === 'leetcode') return DIFF_RANK[item.lc.difficulty] ?? 1;
  return 1;
}

/**
 * Interleave progressive lectures (Video + Exercise) with Basic->Hard coding tasks
 * so each concept lecture is immediately followed by matching problem solving.
 */
function interleaveLecturesAndTasks(
  bucketKey: TopicBucketKey,
  lectures: CurriculumItem[],
  tasks: CurriculumItem[],
): CurriculumItem[] {
  if (bucketKey === 'hld') {
    const out: CurriculumItem[] = [];
    const usedHlds = new Set<string>();
    const hldOnly = tasks.filter((t): t is Extract<CurriculumItem, { kind: 'hld' }> => t.kind === 'hld');
    const otherTasks = tasks.filter((t) => t.kind !== 'hld');

    for (const lec of lectures) {
      out.push(lec);
      const lecId =
        lec.kind === 'course' || lec.kind === 'foundation'
          ? lec.ref.lessonId
          : lec.kind === 'dsa'
            ? lec.dsa.lessonId
            : undefined;
      if (lecId) {
        for (const h of hldOnly) {
          if (!usedHlds.has(h.id) && h.hld.lessonRef?.lessonId === lecId) {
            out.push(h);
            usedHlds.add(h.id);
          }
        }
      }
    }
    for (const h of hldOnly) {
      if (!usedHlds.has(h.id)) out.push(h);
    }
    return [...out, ...otherTasks];
  }

  const sortedLectures = [...lectures].sort((a, b) => lectureOrderScore(a) - lectureOrderScore(b));
  const sortedTasks = [...tasks].sort((a, b) => taskDifficultyScore(a) - taskDifficultyScore(b));
  if (sortedLectures.length === 0) return sortedTasks;
  if (sortedTasks.length === 0) return sortedLectures;

  const out: CurriculumItem[] = [];
  let cursor = 0;
  for (let i = 0; i < sortedLectures.length; i++) {
    out.push(sortedLectures[i]);
    const remainingLectures = sortedLectures.length - i;
    const remainingTasks = sortedTasks.length - cursor;
    const sliceLen = Math.ceil(remainingTasks / remainingLectures);
    if (sliceLen > 0 && cursor < sortedTasks.length) {
      out.push(...sortedTasks.slice(cursor, cursor + sliceLen));
      cursor += sliceLen;
    }
  }
  if (cursor < sortedTasks.length) {
    out.push(...sortedTasks.slice(cursor));
  }
  return out;
}

const SECTION_META: Record<TopicBucketKey, { title: string; subtitle: string }> = {
  foundations: {
    title: 'Foundations · Language, Basics, OS, Networks & DBMS',
    subtitle: 'Syntax warmups, CS fundamentals, Linux concurrency, networking & SQL internals',
  },
  math_bits: {
    title: 'Math, Number Theory & Bit Manipulation',
    subtitle: 'Primes, modular arithmetic, bitmasks & fast bitwise tricks',
  },
  arrays_strings: {
    title: 'Arrays, Hashing, Two Pointers & Sliding Window',
    subtitle: 'Pattern lectures paired directly with coding tasks',
  },
  search_matrix: {
    title: 'Binary Search, Partitions & Matrix Traversal',
    subtitle: 'Monotonic answer spaces, 2D grids & in-place matrix drills',
  },
  stacks_lists: {
    title: 'Linked Lists, Monotonic Stacks & LRU Cache Design',
    subtitle: 'Pointer discipline, stack state machines & O(1) cache structures',
  },
  heaps_intervals: {
    title: 'Heaps, Intervals & Scheduling Systems',
    subtitle: 'Sweep lines, priority queues & multi-heap schedulers',
  },
  trees_tries: {
    title: 'Trees, Tries, Segment & Fenwick Trees',
    subtitle: 'Hierarchical recursion, prefix tries & range queries',
  },
  graphs: {
    title: 'Graphs, Topological Sort, Shortest Paths & Union-Find',
    subtitle: 'DAG ordering, Dijkstra, MST, connectivity & grid traversal',
  },
  backtracking_dp: {
    title: 'Backtracking, Greedy & Dynamic Programming',
    subtitle: 'State compression, 1D/2D alignment & interval/game-theory DP',
  },
  data_ai: {
    title: 'SQL Analytics, Data Pipelines & AI/ML Engineering',
    subtitle: 'Columnar tuning, streaming pipelines, RAG & vector scoring',
  },
  hld: {
    title: 'Distributed System Design (HLD)',
    subtitle: 'Core architecture principles & company-scale design studies',
  },
  lld: {
    title: 'Object-Oriented Machine Coding (LLD)',
    subtitle: 'Clean class design, SOLID patterns & concurrency coding studio',
  },
  final_mocks: {
    title: 'Behavioral STAR Loop & Timed Mock Exams',
    subtitle: 'Culture signals, complexity cheatsheet & proctored readiness tests',
  },
};

const BUCKET_ORDER: TopicBucketKey[] = [
  'foundations',
  'math_bits',
  'arrays_strings',
  'search_matrix',
  'stacks_lists',
  'heaps_intervals',
  'trees_tries',
  'graphs',
  'backtracking_dp',
  'data_ai',
  'hld',
  'lld',
  'final_mocks',
];

const DIFF_BADGE: Record<string, string> = {
  Easy: 'bg-[#e6f7f5] text-[#008c7a]',
  Medium: 'bg-[#fff4e0] text-[#b86e00]',
  Hard: 'bg-[#ffe8ed] text-[#d91b42]',
};

const OA_CHEATSHEET = [
  { n: 'N <= 12', complexity: 'O(N!)', algo: 'Backtracking / Permutations' },
  { n: 'N <= 20', complexity: 'O(2^N * N)', algo: 'Bitmask DP / Meet-in-the-Middle' },
  { n: 'N <= 2,000', complexity: 'O(N^2)', algo: '2D DP / Nested Two Pointers' },
  { n: 'N <= 10^5', complexity: 'O(N log N)', algo: 'Sort / Heap / Binary Search / Tree' },
  { n: 'N <= 10^7', complexity: 'O(N)', algo: 'HashMap / Sliding Window / Monotonic Stack' },
];

export default function CompanyUdemyPlayer({
  company,
  activeRole,
  problemsById,
  lessonSet,
  solvedSet,
  checkedDesigns,
  solvedLcSet,
  setDesignDone,
  setLcDone,
  requestedItemId,
  onSelectItemId,
  readinessPct,
  completedCount,
  totalCount,
}: CompanyUdemyPlayerProps) {
  const { topics } = useCourses();
  const theaterTopRef = useRef<HTMLDivElement>(null);

  const topicMap = useMemo(() => {
    const m = new Map<string, LearnTopic>();
    for (const t of topics) m.set(t.slug, t);
    return m;
  }, [topics]);

  const findLesson = useCallback(
    (topicSlug: string, lessonId: string): { topic?: LearnTopic; lesson?: Lesson } => {
      const topic = topicMap.get(topicSlug);
      const lesson = topic?.lessons.find((l) => l.id === lessonId);
      return { topic, lesson };
    },
    [topicMap],
  );

  // Build true Topic-by-Topic Udemy Sections: Lecture + Pattern Lesson -> Coding Tasks right below it
  const sections = useMemo<CurriculumSection[]>(() => {
    const bucketLectures: Record<TopicBucketKey, CurriculumItem[]> = {
      foundations: [],
      math_bits: [],
      arrays_strings: [],
      search_matrix: [],
      stacks_lists: [],
      heaps_intervals: [],
      trees_tries: [],
      graphs: [],
      backtracking_dp: [],
      data_ai: [],
      hld: [],
      lld: [],
      final_mocks: [],
    };
    const bucketTasks: Record<TopicBucketKey, CurriculumItem[]> = {
      foundations: [],
      math_bits: [],
      arrays_strings: [],
      search_matrix: [],
      stacks_lists: [],
      heaps_intervals: [],
      trees_tries: [],
      graphs: [],
      backtracking_dp: [],
      data_ai: [],
      hld: [],
      lld: [],
      final_mocks: [],
    };

    const secIdFor = (b: TopicBucketKey) => `sec-${b}`;

    // Map externalQuestions by portalProblemId so we enrich unified tasks instead of duplicating them
    const lcByProblemId = new Map<string, ExternalLeetCodeQuestion>();
    for (const eq of activeRole.externalQuestions) {
      if (eq.portalProblemId && !lcByProblemId.has(eq.portalProblemId)) {
        lcByProblemId.set(eq.portalProblemId, eq);
      }
    }

    // 1. Foundation lessons -> always Section 1 Foundations
    activeRole.foundationLessons.forEach((f, i) => {
      const { topic, lesson } = findLesson(f.topicSlug, f.lessonId);
      const cleanTitle = stripDayPrefix(f.title);
      const cleanBadge = stripDayPrefix(f.focusTag);
      bucketLectures.foundations.push({
        id: `found-${i}-${f.topicSlug}-${f.lessonId}`,
        sectionId: secIdFor('foundations'),
        kind: 'foundation',
        title: cleanTitle,
        badge: `${f.courseLabel} · ${cleanBadge}${lesson?.duration ? ` · ${lesson.duration}` : ''}`,
        ref: f,
        topic,
        lesson,
      });
    });

    // 2. Role course lessons -> routed cleanly into their matching topic bucket
    activeRole.courseLessons.forEach((c, i) => {
      const { topic, lesson } = findLesson(c.topicSlug, c.lessonId);
      let bucket: TopicBucketKey = 'foundations';
      if (c.topicSlug === 'system-design') {
        bucket = 'hld';
      } else if (
        ['sql', 'data-engineering', 'kafka', 'pyspark', 'dbt', 'iceberg-lakehouse', 'data-modeling', 'ai-engineering', 'rag-systems', 'llms-local-finetuning', 'mlops'].includes(
          c.topicSlug,
        ) &&
        !/btree|b-tree|explain/i.test(c.title)
      ) {
        bucket = 'data_ai';
      } else if (c.topicSlug === 'dsa-python' && !/big-o|memory internals/i.test(c.title)) {
        bucket = classifyTopicBucket(`${c.title} ${c.focusTag}`);
      }

      bucketLectures[bucket].push({
        id: `course-${i}-${c.topicSlug}-${c.lessonId}`,
        sectionId: secIdFor(bucket),
        kind: 'course',
        title: stripDayPrefix(c.title),
        badge: `${c.courseLabel}${lesson?.duration ? ` · ${lesson.duration}` : ''}`,
        ref: c,
        topic,
        lesson,
      });
    });

    // 3. DSA Pattern lessons (NO "Day X:" prefix — pure topic name inside its topic section!)
    for (const d of activeRole.dsaDays) {
      const { topic, lesson } = findLesson('python-dsa-105', d.lessonId);
      const cleanTitle = stripDayPrefix(d.title);
      const targetBucket = classifyTopicBucket(`${cleanTitle} ${d.pattern}`);
      bucketLectures[targetBucket].push({
        id: `dsa-${d.lessonId}`,
        sectionId: secIdFor(targetBucket),
        kind: 'dsa',
        title: cleanTitle,
        badge: `Pattern · ${d.tier} · ${d.pattern}`,
        dsa: d,
        topic,
        lesson,
      });
    }

    // 4. Runnable IDE / SQL Problems -> placed right after lectures inside their matching topic section!
    for (const ref of activeRole.problems) {
      const problem = problemsById.get(ref.id);
      if (!problem) continue;
      const lcMeta = lcByProblemId.get(problem.id);
      let bucket: TopicBucketKey;
      if (problem.kind === 'sql' || /^(de-|co-compaction|co-bpe|co-top-k-cosine|co-token-bucket)/.test(problem.id)) {
        bucket = 'data_ai';
      } else if (/^co-lld-/.test(problem.id)) {
        bucket = 'lld';
      } else if (problem.category === 'Python Basics') {
        bucket = 'foundations';
      } else if (problem.category === 'Linked Lists' || problem.category === 'Design') {
        bucket = 'stacks_lists';
      } else if (problem.category === 'Heaps') {
        bucket = 'heaps_intervals';
      } else if (problem.category === 'Trees') {
        bucket = 'trees_tries';
      } else if (problem.category === 'Graphs') {
        bucket = 'graphs';
      } else {
        bucket = classifyTopicBucket(`${problem.title} ${problem.category} ${problem.pattern ?? ''}`);
        if (bucket === 'foundations' || bucket === 'hld') bucket = 'arrays_strings';
      }

      bucketTasks[bucket].push({
        id: `prob-${problem.id}`,
        altIds: lcMeta ? [`lc-${lcMeta.number}-${lcMeta.slug}`] : undefined,
        sectionId: secIdFor(bucket),
        kind: 'problem',
        title: `Task · ${problem.title}`,
        badge: `${problem.difficulty}${lcMeta ? ` · LC #${lcMeta.number}` : ''} · ${problem.kind === 'sql' ? 'SQL IDE' : 'Coding Task'}`,
        whyAsked: ref.whyAsked,
        problem,
        lcMeta,
      });
    }

    // 5. Remaining unmapped LeetCode questions (those without a portalProblemId) -> placed in matching topic section with Sandbox IDE!
    for (const q of activeRole.externalQuestions) {
      if (q.portalProblemId && problemsById.has(q.portalProblemId)) continue;
      let bucket = classifyTopicBucket(`${q.title} ${q.pattern}`);
      if (bucket === 'foundations' || bucket === 'hld') bucket = 'arrays_strings';
      bucketTasks[bucket].push({
        id: `lc-${q.number}-${q.slug}`,
        sectionId: secIdFor(bucket),
        kind: 'leetcode',
        title: `Task · ${q.title}`,
        badge: `${q.difficulty} · LC #${q.number} · ${q.pattern}`,
        lc: q,
      });
    }

    // 6. HLD Modules
    for (const h of activeRole.hldModules) {
      const linked = h.lessonRef ? findLesson(h.lessonRef.topicSlug, h.lessonRef.lessonId) : {};
      bucketTasks.hld.push({
        id: `hld-${h.id}`,
        sectionId: secIdFor('hld'),
        kind: 'hld',
        title: `HLD · ${h.title}`,
        badge: h.scaleTarget,
        hld: h,
        refTopic: linked.topic,
        refLesson: linked.lesson,
      });
    }

    // 7. LLD Modules
    for (const l of activeRole.lldModules) {
      const linked = l.lessonRef ? findLesson(l.lessonRef.topicSlug, l.lessonRef.lessonId) : {};
      bucketTasks.lld.push({
        id: `lld-${l.id}`,
        sectionId: secIdFor('lld'),
        kind: 'lld',
        title: `LLD · ${l.title}`,
        badge: `Machine Coding · ${l.patterns.slice(0, 2).join(' · ')}`,
        lld: l,
        refTopic: linked.topic,
        refLesson: linked.lesson,
      });
    }

    // 8. Behavioral + Mocks
    activeRole.behavioralPrompts.forEach((b, i) => {
      bucketTasks.final_mocks.push({
        id: `beh-${activeRole.roleKey}-${i}`,
        sectionId: secIdFor('final_mocks'),
        kind: 'behavioral',
        title: `STAR · ${b.signal}`,
        badge: 'Behavioral Story',
        behavioral: b,
        behIdx: i,
      });
    });
    for (const m of activeRole.mocks) {
      bucketTasks.final_mocks.push({
        id: `mock-${m.kind}-${m.slug}`,
        sectionId: secIdFor('final_mocks'),
        kind: 'mock',
        title: `Mock · ${m.label}`,
        badge: m.kind === 'cert' ? 'Cert Readiness' : 'In-Page Timed Mock',
        mock: m,
      });
    }

    const built: CurriculumSection[] = [];
    let secNum = 1;
    for (const key of BUCKET_ORDER) {
      const items = interleaveLecturesAndTasks(key, bucketLectures[key], bucketTasks[key]);
      if (items.length === 0) continue;
      const meta = SECTION_META[key];
      built.push({
        id: secIdFor(key),
        title: `Section ${secNum} · ${meta.title}`,
        subtitle: meta.subtitle,
        items,
      });
      secNum++;
    }
    return built;
  }, [activeRole, findLesson, problemsById]);

  const flatItems = useMemo(() => sections.flatMap((s) => s.items), [sections]);

  const isItemDone = useCallback(
    (item: CurriculumItem): boolean => {
      switch (item.kind) {
        case 'foundation':
        case 'course':
          return lessonSet.has(lessonKey(item.ref.topicSlug, item.ref.lessonId));
        case 'dsa':
          return lessonSet.has(lessonKey('python-dsa-105', item.dsa.lessonId));
        case 'hld':
          return checkedDesigns.has(item.hld.id);
        case 'lld':
          return checkedDesigns.has(item.lld.id);
        case 'problem':
          return (
            solvedSet.has(item.problem.id) ||
            Boolean(item.lcMeta && solvedLcSet.has(`${company.id}:${item.lcMeta.number}`))
          );
        case 'leetcode':
          return solvedLcSet.has(`${company.id}:${item.lc.number}`);
        case 'behavioral':
          return checkedDesigns.has(`${activeRole.roleKey}-beh-${item.behIdx}`);
        case 'mock':
          return checkedDesigns.has(`mock:${company.id}:${item.mock.slug}`);
      }
    },
    [activeRole.roleKey, checkedDesigns, company.id, lessonSet, solvedLcSet, solvedSet],
  );

  const setItemDone = useCallback(
    (item: CurriculumItem, done: boolean) => {
      switch (item.kind) {
        case 'foundation':
        case 'course': {
          const k = lessonKey(item.ref.topicSlug, item.ref.lessonId);
          if (done && !lessonSet.has(k)) progress.markLessonDone(k);
          else if (!done && lessonSet.has(k)) progress.toggleLesson(k);
          break;
        }
        case 'dsa': {
          const k = lessonKey('python-dsa-105', item.dsa.lessonId);
          if (done && !lessonSet.has(k)) progress.markLessonDone(k);
          else if (!done && lessonSet.has(k)) progress.toggleLesson(k);
          break;
        }
        case 'hld':
          setDesignDone(item.hld.id, done);
          break;
        case 'lld':
          setDesignDone(item.lld.id, done);
          break;
        case 'problem':
          if (done) progress.markSolved(item.problem.id);
          if (item.lcMeta) setLcDone(item.lcMeta, done);
          break;
        case 'leetcode':
          setLcDone(item.lc, done);
          break;
        case 'behavioral':
          setDesignDone(`${activeRole.roleKey}-beh-${item.behIdx}`, done);
          break;
        case 'mock':
          setDesignDone(`mock:${company.id}:${item.mock.slug}`, done);
          break;
      }
    },
    [activeRole.roleKey, company.id, lessonSet, setDesignDone, setLcDone],
  );

  const toggleItemDone = useCallback(
    (item: CurriculumItem) => {
      setItemDone(item, !isItemDone(item));
    },
    [isItemDone, setItemDone],
  );

  const activeIndex = useMemo(() => {
    if (requestedItemId) {
      const idx = flatItems.findIndex(
        (i) => i.id === requestedItemId || Boolean(i.altIds?.includes(requestedItemId)),
      );
      if (idx >= 0) return idx;
    }
    const firstUndone = flatItems.findIndex((i) => !isItemDone(i));
    return firstUndone >= 0 ? firstUndone : 0;
  }, [flatItems, isItemDone, requestedItemId]);

  const activeItem = flatItems[activeIndex] ?? flatItems[0];
  const prevItem = activeIndex > 0 ? flatItems[activeIndex - 1] : null;
  const nextItem = activeIndex < flatItems.length - 1 ? flatItems[activeIndex + 1] : null;

  const [openSections, setOpenSections] = useState<Set<string>>(() => new Set(['sec-foundations', 'sec-arrays_strings']));
  const [sidebarFilter, setSidebarFilter] = useState<
    'all' | 'todo' | 'videos' | 'tasks' | 'hld' | 'Easy' | 'Medium' | 'Hard'
  >('all');
  const [sidebarQuery, setSidebarQuery] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(true);

  useEffect(() => {
    if (activeItem?.sectionId) {
      setOpenSections((prev) => {
        if (prev.has(activeItem.sectionId)) return prev;
        const next = new Set(prev);
        next.add(activeItem.sectionId);
        return next;
      });
    }
  }, [activeItem?.sectionId]);

  // Inline Practice IDE State
  const [ideLang, setIdeLang] = useState<IdeLang>(() => (localStorage.getItem('tj:lang') as IdeLang) || 'py');
  const [code, setCode] = useState('');
  const [running, setRunning] = useState(false);
  const staged = useStagedEvaluation();
  const [codeOutput, setCodeOutput] = useState<RunOutput | null>(null);
  const [sqlOutput, setSqlOutput] = useState<SqlRunOutput | null>(null);
  const [showSolution, setShowSolution] = useState(false);
  const [showLcHint, setShowLcHint] = useState(false);
  const [showProblemVideo, setShowProblemVideo] = useState(false);
  const [showRefLesson, setShowRefLesson] = useState(false);
  const [miniQuizPick, setMiniQuizPick] = useState<Record<string, number>>({});
  const [mockAnswers, setMockAnswers] = useState<Record<string, number>>({});
  const [mockSubmitted, setMockSubmitted] = useState(false);
  const [noteText, setNoteText] = useState('');

  const activeProblem: Problem | undefined = useMemo(() => {
    if (!activeItem) return undefined;
    return activeItem.kind === 'problem' ? activeItem.problem : undefined;
  }, [activeItem]);

  const activeLesson: Lesson | undefined = useMemo(() => {
    if (!activeItem) return undefined;
    if (activeItem.kind === 'foundation' || activeItem.kind === 'course' || activeItem.kind === 'dsa') {
      return activeItem.lesson;
    }
    return undefined;
  }, [activeItem]);

  const isSandboxIde = Boolean(activeItem && (activeItem.kind === 'leetcode' || activeItem.kind === 'lld'));
  const hasPracticeIde = Boolean(activeProblem || activeLesson?.practice || isSandboxIde);
  const isSqlIde = Boolean(activeProblem?.kind === 'sql');
  const isSplitCodingStudio = Boolean(
    activeItem && (activeItem.kind === 'problem' || activeItem.kind === 'leetcode' || activeItem.kind === 'lld'),
  );

  const effectiveIdeLang: IdeLang =
    activeProblem && ideLang === 'js' && !(activeProblem.fn.js && activeProblem.starter.js) ? 'py' : ideLang;

  useEffect(() => {
    staged.cancel();
    setCodeOutput(null);
    setSqlOutput(null);
    setShowSolution(false);
    setShowLcHint(false);
    setShowProblemVideo(false);
    setShowRefLesson(false);
    setMiniQuizPick({});
    setMockAnswers({});
    setMockSubmitted(false);
    if (activeItem) {
      const notes = loadNotes();
      setNoteText(notes[activeItem.id] ?? '');
    }
  }, [activeItem?.id]);

  // Populate editor code cleanly inside the exact same page
  useEffect(() => {
    if (!activeItem) return;
    if (isSqlIde && activeProblem) {
      const key = `tj:sql:${activeProblem.id}`;
      setCode(localStorage.getItem(key) ?? activeProblem.starterSql ?? '');
      return;
    }
    if (activeProblem) {
      const pNames = activeProblem.params ?? extractParamNames(activeProblem.starter.py, activeProblem.tests[0]?.input.length ?? 0);
      const key = `tj:code:${activeProblem.id}:${effectiveIdeLang}`;
      const starter =
        effectiveIdeLang === 'js'
          ? (activeProblem.starter.js ?? activeProblem.starter.py)
          : effectiveIdeLang === 'rs'
            ? buildRustStarter(activeProblem.fn.py, pNames, activeProblem.tests)
            : effectiveIdeLang === 'java'
              ? buildJavaStarter(activeProblem.fn.py, pNames, activeProblem.tests)
              : activeProblem.starter.py;
      setCode(localStorage.getItem(key) ?? starter);
      return;
    }
    if (activeItem.kind === 'leetcode') {
      const key = `tj:lc-code:${activeItem.lc.slug}:${ideLang}`;
      setCode(localStorage.getItem(key) ?? buildSandboxStarter(activeItem.lc.title, activeItem.lc.hint, ideLang, false));
      return;
    }
    if (activeItem.kind === 'lld') {
      const key = `tj:lld-code:${activeItem.lld.id}:${ideLang}`;
      setCode(
        localStorage.getItem(key) ??
          buildSandboxStarter(activeItem.lld.title, activeItem.lld.coreClasses.join(', '), ideLang, true),
      );
      return;
    }
    if (activeLesson?.practice) {
      const pNames = extractParamNames(activeLesson.practice.starter.py, activeLesson.practice.tests[0]?.input.length ?? 0);
      const key = `tj:lesson-code:${activeLesson.id}:${ideLang}`;
      const starter =
        ideLang === 'rs'
          ? (activeLesson.practice.starter.rs ??
            buildRustStarter(activeLesson.practice.fn.rs ?? activeLesson.practice.fn.py, pNames, activeLesson.practice.tests))
          : ideLang === 'java'
            ? buildJavaStarter(activeLesson.practice.fn.py, pNames, activeLesson.practice.tests)
            : activeLesson.practice.starter[ideLang];
      setCode(localStorage.getItem(key) ?? starter);
    }
  }, [activeItem, activeProblem, activeLesson, ideLang, effectiveIdeLang, isSqlIde]);

  const handleCodeChange = (val: string) => {
    setCode(val);
    if (!activeItem) return;
    if (isSqlIde && activeProblem) {
      localStorage.setItem(`tj:sql:${activeProblem.id}`, val);
    } else if (activeProblem) {
      localStorage.setItem(`tj:code:${activeProblem.id}:${effectiveIdeLang}`, val);
    } else if (activeItem.kind === 'leetcode') {
      localStorage.setItem(`tj:lc-code:${activeItem.lc.slug}:${ideLang}`, val);
    } else if (activeItem.kind === 'lld') {
      localStorage.setItem(`tj:lld-code:${activeItem.lld.id}:${ideLang}`, val);
    } else if (activeLesson) {
      localStorage.setItem(`tj:lesson-code:${activeLesson.id}:${ideLang}`, val);
    }
  };

  const resetCurrentCode = () => {
    if (!activeItem) return;
    setCodeOutput(null);
    setSqlOutput(null);
    setShowSolution(false);
    if (isSqlIde && activeProblem) setCode(activeProblem.starterSql ?? '');
    else if (activeProblem) {
      const pNames = activeProblem.params ?? extractParamNames(activeProblem.starter.py, activeProblem.tests[0]?.input.length ?? 0);
      localStorage.removeItem(`tj:code:${activeProblem.id}:${effectiveIdeLang}`);
      setCode(
        effectiveIdeLang === 'js' && activeProblem.starter.js
          ? activeProblem.starter.js
          : effectiveIdeLang === 'rs'
            ? buildRustStarter(activeProblem.fn.py, pNames, activeProblem.tests)
            : effectiveIdeLang === 'java'
              ? buildJavaStarter(activeProblem.fn.py, pNames, activeProblem.tests)
              : activeProblem.starter.py,
      );
    } else if (activeItem.kind === 'leetcode') {
      setCode(buildSandboxStarter(activeItem.lc.title, activeItem.lc.hint, ideLang, false));
    } else if (activeItem.kind === 'lld') {
      setCode(buildSandboxStarter(activeItem.lld.title, activeItem.lld.coreClasses.join(', '), ideLang, true));
    } else if (activeLesson?.practice) {
      const pNames = extractParamNames(activeLesson.practice.starter.py, activeLesson.practice.tests[0]?.input.length ?? 0);
      setCode(
        ideLang === 'java'
          ? buildJavaStarter(activeLesson.practice.fn.py, pNames, activeLesson.practice.tests)
          : ideLang === 'rs'
            ? (activeLesson.practice.starter.rs ?? buildRustStarter(activeLesson.practice.fn.py, pNames, activeLesson.practice.tests))
            : (activeLesson.practice.starter[ideLang] ?? activeLesson.practice.starter.py),
      );
    }
  };

  const cmExtensions = useMemo(() => {
    if (isSqlIde) return [sqlLang()];
    if (effectiveIdeLang === 'js') return [javascript()];
    if (effectiveIdeLang === 'rs') return [rust()];
    if (effectiveIdeLang === 'java') return [java()];
    return [python()];
  }, [effectiveIdeLang, isSqlIde]);

  const runInlineTests = async (isSubmit: boolean) => {
    if (!activeItem) return;
    setRunning(true);
    setCodeOutput(null);
    setSqlOutput(null);

    if (isSqlIde && activeProblem) {
      const datasets = activeProblem.sqlTests ?? [];
      const cases = isSubmit ? datasets : datasets.slice(0, 1);
      const { result: out, cancelled } = await staged.runWithStaging(
        () => runSqlProblem(code, cases, activeProblem.orderMatters !== false),
        (r) => setSqlOutput(r),
      );
      if (cancelled) return;
      setRunning(false);
      if (isSubmit && !out.fatal && out.results.length > 0 && out.results.every((r) => r.pass)) {
        progress.recordAttempt(activeProblem.id, true);
        setItemDone(activeItem, true);
      }
      return;
    }

    if (activeProblem) {
      const pNames = activeProblem.params ?? extractParamNames(activeProblem.starter.py, activeProblem.tests[0]?.input.length ?? 0);
      const cases = isSubmit ? activeProblem.tests : activeProblem.tests.slice(0, 2);
      const fn = effectiveIdeLang === 'js' ? (activeProblem.fn.js ?? activeProblem.fn.py) : activeProblem.fn.py;
      const { result: out, cancelled } = await staged.runWithStaging(
        () =>
          effectiveIdeLang === 'js'
            ? runJavaScript(code, fn, cases)
            : effectiveIdeLang === 'rs'
              ? runRust(code, activeProblem.fn.py, pNames, cases)
              : effectiveIdeLang === 'java'
                ? runJava(code, activeProblem.fn.py, pNames, cases)
                : runPython(code, fn, cases),
        (r) => setCodeOutput(r),
      );
      if (cancelled) return;
      setRunning(false);
      if (isSubmit && !out.fatal && out.results.length > 0 && out.results.every((r) => r.pass)) {
        progress.recordAttempt(activeProblem.id, true);
        setItemDone(activeItem, true);
      }
      return;
    }

    if (isSandboxIde) {
      const sandboxCases = [{ input: [], expected: true }];
      const { result: out, cancelled } = await staged.runWithStaging(
        () =>
          ideLang === 'js'
            ? runJavaScript(code, 'verify', sandboxCases)
            : ideLang === 'rs'
              ? runRust(code, 'verify', [], sandboxCases)
              : ideLang === 'java'
                ? runJava(code, 'verify', [], sandboxCases)
                : runPython(code, 'verify', sandboxCases),
        (r) => setCodeOutput(r),
      );
      if (cancelled) return;
      setRunning(false);
      if (isSubmit && !out.fatal && out.results.every((r) => r.pass)) {
        setItemDone(activeItem, true);
      }
      return;
    }

    if (activeLesson?.practice) {
      const pr = activeLesson.practice;
      const pNames = extractParamNames(pr.starter.py, pr.tests[0]?.input.length ?? 0);
      const fn = ideLang === 'rs' ? (pr.fn.rs ?? pr.fn.py) : ideLang === 'java' ? pr.fn.py : pr.fn[ideLang];
      const { result: out, cancelled } = await staged.runWithStaging(
        () =>
          ideLang === 'js'
            ? runJavaScript(code, fn, pr.tests)
            : ideLang === 'rs'
              ? runRust(code, fn, pNames, pr.tests)
              : ideLang === 'java'
                ? runJava(code, fn, pNames, pr.tests)
                : runPython(code, fn, pr.tests),
        (r) => setCodeOutput(r),
      );
      if (cancelled) return;
      setRunning(false);
      if (!out.fatal && out.results.length > 0 && out.results.every((r) => r.pass)) {
        setItemDone(activeItem, true);
      }
      return;
    }

    setRunning(false);
  };

  const selectAndScroll = (itemId: string) => {
    onSelectItemId(itemId);
    theaterTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const completeAndNext = () => {
    if (!activeItem) return;
    setItemDone(activeItem, true);
    if (nextItem) {
      onSelectItemId(nextItem.id);
      theaterTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  if (!activeItem) return null;

  const activeDone = isItemDone(activeItem);

  const toggleSection = (secId: string) => {
    setOpenSections((prev) => {
      const next = new Set(prev);
      if (next.has(secId)) next.delete(secId);
      else next.add(secId);
      return next;
    });
  };

  const iconForKind = (kind: CurriculumItem['kind']) => {
    switch (kind) {
      case 'foundation':
        return <Sprout className="h-3.5 w-3.5 shrink-0 text-[#1d4ed8]" />;
      case 'course':
        return <PlayCircle className="h-3.5 w-3.5 shrink-0 text-[#0284c7]" />;
      case 'dsa':
        return <Cpu className="h-3.5 w-3.5 shrink-0 text-[#6d28d9]" />;
      case 'hld':
        return <Layers className="h-3.5 w-3.5 shrink-0 text-[#b45309]" />;
      case 'lld':
        return <GitBranch className="h-3.5 w-3.5 shrink-0 text-[#be123c]" />;
      case 'problem':
        return <Code2 className="h-3.5 w-3.5 shrink-0 text-[#047857]" />;
      case 'leetcode':
        return <Flame className="h-3.5 w-3.5 shrink-0 text-[#047857]" />;
      case 'behavioral':
        return <MessageSquareQuote className="h-3.5 w-3.5 shrink-0 text-[#0f766e]" />;
      case 'mock':
        return <Award className="h-3.5 w-3.5 shrink-0 text-[#c2410c]" />;
    }
  };

  /** Visual category badge & subtle accent tint so Video Courses, Patterns, Coding Tasks, HLDs, and LLDs read clearly at a glance */
  const itemVisualStyle = (item: CurriculumItem) => {
    switch (item.kind) {
      case 'foundation':
        return {
          tag: 'BASICS VIDEO',
          pillClass: 'bg-[#dbeafe] text-[#1d4ed8]',
          borderAccent: 'border-l-[#2563eb]',
          rowBg: 'bg-[#eff6ff]/35',
        };
      case 'course':
        return {
          tag: 'VIDEO COURSE',
          pillClass: 'bg-[#e0f2fe] text-[#0369a1]',
          borderAccent: 'border-l-[#0284c7]',
          rowBg: 'bg-[#f0f9ff]/40',
        };
      case 'dsa':
        return {
          tag: 'PATTERN VIDEO',
          pillClass: 'bg-[#f3e8ff] text-[#6d28d9]',
          borderAccent: 'border-l-[#7c3aed]',
          rowBg: 'bg-[#faf5ff]/40',
        };
      case 'problem':
        if (item.problem.kind === 'sql') {
          return {
            tag: 'SQL TASK',
            pillClass: 'bg-[#cffafe] text-[#0e7490]',
            borderAccent: 'border-l-[#0891b2]',
            rowBg: 'bg-[#ecfeff]/40',
          };
        }
        return {
          tag: 'CODING TASK',
          pillClass: 'bg-[#d1fae5] text-[#047857]',
          borderAccent: 'border-l-[#10b981]',
          rowBg: 'bg-[#ecfdf5]/35',
        };
      case 'leetcode':
        return {
          tag: 'CODING TASK',
          pillClass: 'bg-[#d1fae5] text-[#047857]',
          borderAccent: 'border-l-[#10b981]',
          rowBg: 'bg-[#ecfdf5]/35',
        };
      case 'hld':
        return {
          tag: 'HLD DESIGN',
          pillClass: 'bg-[#fef3c7] text-[#b45309]',
          borderAccent: 'border-l-[#f59e0b]',
          rowBg: 'bg-[#fffbeb]/45',
        };
      case 'lld':
        return {
          tag: 'LLD OOP',
          pillClass: 'bg-[#ffe4e6] text-[#be123c]',
          borderAccent: 'border-l-[#f43f5e]',
          rowBg: 'bg-[#fff1f2]/45',
        };
      case 'behavioral':
        return {
          tag: 'STAR STORY',
          pillClass: 'bg-[#ccfbf1] text-[#0f766e]',
          borderAccent: 'border-l-[#14b8a6]',
          rowBg: 'bg-[#f0fdfa]/45',
        };
      case 'mock':
        return {
          tag: 'MOCK EXAM',
          pillClass: 'bg-[#ffedd5] text-[#c2410c]',
          borderAccent: 'border-l-[#f97316]',
          rowBg: 'bg-[#fff7ed]/45',
        };
    }
  };

  // Shared In-Place CodeMirror Workbench rendered side-by-side in Practice Studio or below Lesson Video
  const renderIdeWorkbench = (editorHeight: string) => (
    <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-black/[0.08] bg-white shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/[0.06] bg-[#fafafa] px-4 py-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-apple-text">
            {isSqlIde ? (
              <Database className="h-3.5 w-3.5 text-[#008c7a]" />
            ) : (
              <Code2 className="h-3.5 w-3.5 text-apple-blue" />
            )}
            {isSqlIde
              ? 'DuckDB SQL IDE'
              : activeItem.kind === 'lld'
                ? 'OOP Coding Playground'
                : 'In-Place Practice IDE'}
          </span>

          <LanguageSelector
            compact
            value={isSqlIde ? 'sql' : effectiveIdeLang}
            options={
              isSqlIde
                ? ['sql']
                : activeProblem && !(activeProblem.fn.js && activeProblem.starter.js)
                  ? ['py', 'rs', 'java']
                  : ['py', 'js', 'rs', 'java']
            }
            onChange={(nextLang) => setIdeLang(nextLang)}
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <LoadingOptionToggle compact />
          {(activeLesson?.practice && (effectiveIdeLang === 'py' || effectiveIdeLang === 'js')) || (activeProblem?.solutionPy && !isSqlIde && effectiveIdeLang === 'py') ? (
            <button
              type="button"
              onClick={() => {
                setShowSolution(true);
                if (activeProblem?.solutionPy && effectiveIdeLang === 'py') {
                  setCode(activeProblem.solutionPy);
                } else if (activeLesson?.practice && (effectiveIdeLang === 'py' || effectiveIdeLang === 'js')) {
                  setCode(activeLesson.practice.solution[effectiveIdeLang]);
                }
              }}
              className="text-xs font-semibold text-apple-blue hover:underline"
            >
              {showSolution ? 'Solution Loaded' : 'Load Solution'}
            </button>
          ) : null}
          <button
            type="button"
            onClick={resetCurrentCode}
            className="inline-flex items-center gap-1 rounded-full bg-apple-bg px-2.5 py-1 text-xs font-medium text-apple-gray hover:text-apple-text"
          >
            <RotateCcw className="h-3 w-3" /> Reset
          </button>
          {(activeProblem || isSandboxIde) && (
            <button
              type="button"
              disabled={running}
              onClick={() => void runInlineTests(false)}
              className="inline-flex items-center gap-1 rounded-full border border-black/[0.08] bg-white px-3 py-1 text-xs font-semibold text-apple-text hover:bg-apple-bg disabled:opacity-50"
            >
              <Play className="h-3 w-3 text-apple-blue" /> Run
            </button>
          )}
          <button
            type="button"
            disabled={running}
            onClick={() => void runInlineTests(true)}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#2cbb5d] px-3.5 py-1 text-xs font-semibold text-white hover:bg-[#26a651] disabled:opacity-50"
          >
            {running ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />}
            {running ? 'Running...' : activeProblem ? 'Submit & Grade' : isSandboxIde ? 'Verify & Complete' : 'Run & Grade'}
          </button>
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-auto">
        <CodeMirror
          value={code}
          height={editorHeight}
          theme="light"
          extensions={cmExtensions}
          onChange={handleCodeChange}
          basicSetup={{ tabSize: 4 }}
        />
      </div>

      {(codeOutput || sqlOutput) && (
        <div className="max-h-52 overflow-y-auto border-t border-black/[0.06] bg-apple-bg/60 p-3.5 text-xs">
          {codeOutput?.fatal && (
            <pre className="overflow-x-auto rounded-xl bg-[#ffe8ed] p-3 font-mono text-[#d91b42]">
              {codeOutput.fatal}
            </pre>
          )}
          {sqlOutput?.fatal && (
            <pre className="overflow-x-auto rounded-xl bg-[#ffe8ed] p-3 font-mono text-[#d91b42]">
              {sqlOutput.fatal}
            </pre>
          )}
          {codeOutput && !codeOutput.fatal && (
            <div className="space-y-2.5">
              <ComplexityBadgeBar
                runtimeMs={codeOutput.runtimeMs}
                complexity={analyzeCodeComplexity(code, effectiveIdeLang)}
                staging={staged}
              />
              {!staged.active && (isSandboxIde ? (
                <p className="font-semibold text-[#16a34a]">
                  Sandbox executed cleanly ({codeOutput.results[0]?.pass ? 'Verified ✓' : 'Check output below'})
                </p>
              ) : (
                <p className="font-semibold text-apple-text">
                  Passed {codeOutput.results.filter((r) => r.pass).length} / {codeOutput.results.length} test cases
                  {codeOutput.results.every((r) => r.pass) ? ` · Saved to ${company.name} Readiness!` : ''}
                </p>
              ))}

              {codeOutput.logs.length > 0 && (
                <pre className="overflow-x-auto rounded-xl bg-[#141417] p-2.5 font-mono text-[11px] text-[#e5e5ea]">
                  {codeOutput.logs.join('\n')}
                </pre>
              )}

              {!isSandboxIde && (
                <div className="grid gap-1.5 sm:grid-cols-2">
                  {codeOutput.results.slice(0, staged.active ? staged.stage + 1 : codeOutput.results.length).map((r) => (
                    <div
                      key={r.index}
                      className={`rounded-xl border px-3 py-2 font-mono text-[11px] ${
                        r.pass
                          ? 'border-[#86efac] bg-[#f0fdf4] text-[#166534]'
                          : 'border-[#fda4af] bg-[#ffe8ed] text-[#d91b42]'
                      }`}
                    >
                      Case {r.index + 1}: {r.pass ? 'PASS ✓' : `FAIL — got ${show(r.got ?? r.error)}, expected ${show(r.expected)}`}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
          {sqlOutput && !sqlOutput.fatal && (
            <div className="space-y-2">
              <ComplexityBadgeBar
                runtimeMs={sqlOutput.runtimeMs}
                complexity={analyzeCodeComplexity(code, 'sql')}
                staging={staged}
              />
              {!staged.active && (
                <p className="font-semibold text-[#008c7a]">
                  Passed {sqlOutput.results.filter((r) => r.pass).length} / {sqlOutput.results.length} SQL datasets!
                </p>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );

  return (
    <div ref={theaterTopRef} className="grid items-start gap-5 lg:grid-cols-12">
      {/* LEFT MAIN PLAYER (8 COLS or 12 COLS IN FOCUS MODE) — Never leaves this page */}
      <div className={`min-w-0 space-y-4 ${sidebarOpen ? 'lg:col-span-8' : 'lg:col-span-12'}`}>
        {/* Top Lecture / Task Control Strip */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-black/[0.06] bg-white p-4 shadow-sm sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-apple-bg font-mono text-xs font-bold text-apple-text">
              {activeIndex + 1}
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className={`rounded-md px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider ${itemVisualStyle(activeItem).pillClass}`}>
                  {itemVisualStyle(activeItem).tag}
                </span>
                <p className="truncate text-[11px] font-semibold text-apple-gray">
                  {company.name} · {activeItem.badge}
                </p>
              </div>
              <h3 className="mt-0.5 truncate text-base font-semibold text-apple-text sm:text-lg">{activeItem.title}</h3>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSidebarOpen((v) => !v)}
              title={sidebarOpen ? 'Expand workspace width' : 'Show course curriculum sidebar'}
              className="hidden items-center gap-1 rounded-full border border-black/[0.08] bg-white px-3 py-2 text-xs font-semibold text-apple-gray transition hover:text-apple-text lg:inline-flex"
            >
              {sidebarOpen ? <Maximize2 className="h-3.5 w-3.5" /> : <Minimize2 className="h-3.5 w-3.5" />}
              {sidebarOpen ? 'Focus' : 'Curriculum'}
            </button>

            <button
              type="button"
              disabled={!prevItem}
              onClick={() => prevItem && selectAndScroll(prevItem.id)}
              className="inline-flex items-center gap-1 rounded-full border border-black/[0.08] bg-white px-3.5 py-2 text-xs font-semibold text-apple-text transition hover:bg-apple-bg disabled:opacity-40"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Prev
            </button>

            <button
              type="button"
              onClick={() => toggleItemDone(activeItem)}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition ${
                activeDone
                  ? 'bg-[#e6f7f5] text-[#008c7a] hover:bg-[#d3f0ec]'
                  : 'border border-black/[0.08] bg-apple-bg text-apple-text hover:bg-[#e5e5ea]'
              }`}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              {activeDone ? 'Completed ✓' : 'Mark Done'}
            </button>

            <button
              type="button"
              onClick={completeAndNext}
              className="inline-flex items-center gap-1.5 rounded-full bg-apple-blue px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-apple-bluehover"
            >
              {nextItem ? 'Complete & Next' : 'Finish'}
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* MAIN BODY — SPLIT PRACTICE STUDIO FOR PROBLEMS / LEETCODE / LLD; STRUCTURED STAGE FOR LESSONS / HLD / MOCKS */}
        {isSplitCodingStudio ? (
          <div className="grid gap-4 xl:grid-cols-12">
            {/* LEFT PANE: PROBLEM SPEC, EXAMPLES, HINTS, TESTS */}
            <div className="min-w-0 space-y-4 rounded-3xl border border-black/[0.06] bg-white p-5 shadow-sm xl:col-span-5">
              {activeItem.kind === 'problem' && (
                <>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${DIFF_BADGE[activeItem.problem.difficulty]}`}>
                      {activeItem.problem.difficulty}
                    </span>
                    <span className="rounded-full bg-apple-bg px-2.5 py-0.5 text-xs font-medium text-apple-text">
                      {activeItem.problem.category}
                    </span>
                    {activeItem.lcMeta && (
                      <span className="rounded-full bg-[#ffe8ed] px-2.5 py-0.5 text-xs font-semibold text-[#d91b42]">
                        LC #{activeItem.lcMeta.number} · {activeItem.lcMeta.frequency}
                      </span>
                    )}
                  </div>

                  <div className="rounded-2xl bg-[#f0f7ff] px-3.5 py-2.5 text-xs leading-relaxed text-apple-text">
                    <strong className="text-apple-blue">Why {company.name} asks this: </strong>
                    {activeItem.whyAsked}
                  </div>

                  <p className="text-sm leading-relaxed text-apple-text">{activeItem.problem.description}</p>

                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-apple-gray">Examples</p>
                    <pre className="mt-1.5 overflow-x-auto rounded-2xl bg-apple-bg p-3 font-mono text-xs text-apple-text">
                      {activeItem.problem.examples}
                    </pre>
                  </div>

                  {(() => {
                    const probVid = resolveProblemVideoUrl(
                      activeItem.problem.id,
                      activeItem.problem.title,
                      activeItem.problem.pattern ?? activeItem.problem.category,
                    );
                    return (
                      <div className="rounded-2xl border border-black/[0.07] bg-apple-bg/40 p-3.5">
                        <button
                          type="button"
                          onClick={() => setShowProblemVideo((v) => !v)}
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-apple-blue"
                        >
                          <PlayCircle className="h-4 w-4" />
                          {showProblemVideo ? 'Hide Pattern Video Walkthrough' : 'Watch Pattern Video Walkthrough'}
                        </button>
                        {showProblemVideo && (
                          <div className="mt-3">
                            <VideoPlayer url={probVid} title={`${activeItem.problem.title} Video Walkthrough`} />
                          </div>
                        )}
                      </div>
                    );
                  })()}

                  {activeItem.lcMeta?.hint && (
                    <div className="rounded-2xl border border-black/[0.07] bg-apple-bg/40 p-3.5">
                      <button
                        type="button"
                        onClick={() => setShowLcHint((v) => !v)}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#b45309]"
                      >
                        <Lightbulb className="h-3.5 w-3.5" />
                        {showLcHint ? 'Hide Optimal Hint' : 'Reveal Optimal Pattern Hint'}
                      </button>
                      {showLcHint && (
                        <p className="mt-2 rounded-xl bg-[#fffbeb] p-2.5 text-xs leading-relaxed text-[#92400e]">
                          {activeItem.lcMeta.hint}
                        </p>
                      )}
                    </div>
                  )}

                  {activeItem.problem.sqlTests && activeItem.problem.sqlTests.length > 0 && isSqlIde && (
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-apple-gray">
                        Sample Input Schema &amp; Expected Output ({activeItem.problem.sqlTests[0].name})
                      </p>
                      <pre className="mt-1.5 max-h-44 overflow-auto rounded-2xl bg-apple-bg/60 p-3 font-mono text-[11px] text-apple-text">
                        Input Tables:{' '}
                        {activeItem.problem.sqlTests[0].tables
                          .map((t) => `${t.name}(${t.columns.map((c) => c.name).join(', ')})`)
                          .join(' · ')}
                        {'\n'}Sample Input Rows ({activeItem.problem.sqlTests[0].tables[0]?.name}):{' '}
                        {show(activeItem.problem.sqlTests[0].tables[0]?.rows.slice(0, 3) ?? [])}
                        {'\n'}Expected Output ({activeItem.problem.sqlTests[0].expectedColumns.join(', ')}):{' '}
                        {show(activeItem.problem.sqlTests[0].expectedRows.slice(0, 3))}
                      </pre>
                    </div>
                  )}

                  {activeItem.problem.tests.length > 0 && !isSqlIde && (
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-apple-gray">
                        Sample Inputs &amp; Expected Outputs ({activeItem.problem.tests.length} cases)
                      </p>
                      <div className="mt-1.5 space-y-1.5">
                        {activeItem.problem.tests.slice(0, 3).map((tc, i) => (
                          <div key={i} className="rounded-xl bg-apple-bg/60 px-3 py-2 font-mono text-[11px] text-apple-text">
                            <div>
                              <span className="font-bold text-apple-gray">Input:</span> {show(tc.input)}
                            </div>
                            <div>
                              <span className="font-bold text-[#008c7a]">Expected Output:</span> <strong>{show(tc.expected)}</strong>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {activeItem.problem.solutionPy && (
                    <div className="rounded-2xl border border-black/[0.07] bg-apple-bg/40 p-3.5">
                      <button
                        type="button"
                        onClick={() => {
                          setShowSolution((v) => !v);
                          if (!showSolution && ideLang === 'py') {
                            setCode(activeItem.problem.solutionPy!);
                          }
                        }}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#15803d]"
                      >
                        <Code2 className="h-3.5 w-3.5" />
                        {showSolution ? 'Hide Reference Python Solution' : 'Reveal Reference Python Solution'}
                      </button>
                      {showSolution && (
                        <pre className="mt-2 max-h-60 overflow-auto rounded-xl bg-[#141417] p-3 font-mono text-[11px] leading-relaxed text-white/90">
                          {activeItem.problem.solutionPy}
                        </pre>
                      )}
                    </div>
                  )}
                </>
              )}

              {activeItem.kind === 'leetcode' && (
                <>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${DIFF_BADGE[activeItem.lc.difficulty]}`}>
                      {activeItem.lc.difficulty}
                    </span>
                    <span className="rounded-full bg-[#ffe8ed] px-2.5 py-0.5 text-xs font-semibold text-[#d91b42]">
                      LC #{activeItem.lc.number} · {activeItem.lc.frequency}
                    </span>
                    <span className="rounded-full bg-[#f3e8ff] px-2.5 py-0.5 text-xs font-semibold text-[#6d28d9]">
                      {activeItem.lc.pattern}
                    </span>
                  </div>

                  <p className="text-sm leading-relaxed text-apple-text">
                    Implement and test your solution for <strong>{activeItem.lc.title}</strong> directly in the coding workbench beside this panel. Use <code className="rounded bg-apple-bg px-1 py-0.5 font-mono text-xs">verify()</code> with sample assertions to run live test cases in-page.
                  </p>

                  <div className="rounded-2xl border border-black/[0.07] bg-apple-bg/40 p-3.5">
                    <button
                      type="button"
                      onClick={() => setShowProblemVideo((v) => !v)}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-apple-blue"
                    >
                      <PlayCircle className="h-4 w-4" />
                      {showProblemVideo ? 'Hide Pattern Video Walkthrough' : 'Watch Pattern Video Walkthrough'}
                    </button>
                    {showProblemVideo && (
                      <div className="mt-3">
                        <VideoPlayer
                          url={resolveProblemVideoUrl(activeItem.lc.slug, activeItem.lc.title, activeItem.lc.pattern)}
                          title={`${activeItem.lc.title} Video Walkthrough`}
                        />
                      </div>
                    )}
                  </div>

                  <div className="rounded-2xl border border-black/[0.07] bg-apple-bg/40 p-3.5">
                    <button
                      type="button"
                      onClick={() => setShowLcHint((v) => !v)}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-[#b45309]"
                    >
                      <Lightbulb className="h-4 w-4" />
                      {showLcHint ? 'Hide Pattern Hint' : 'Reveal Optimal Pattern Hint'}
                    </button>
                    {showLcHint && (
                      <p className="mt-2 rounded-xl bg-[#fffbeb] p-3 text-xs leading-relaxed text-[#92400e]">
                        {activeItem.lc.hint}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="text-[11px] font-bold uppercase tracking-wider text-apple-gray">
                      Time/Space Complexity Notes
                    </label>
                    <textarea
                      value={noteText}
                      onChange={(e) => {
                        setNoteText(e.target.value);
                        saveNote(activeItem.id, e.target.value);
                      }}
                      placeholder="Jot down your invariant, Big-O time/space, and edge cases..."
                      className="mt-1.5 h-24 w-full rounded-2xl border border-black/[0.08] bg-apple-bg/40 p-3 text-xs text-apple-text outline-none focus:border-apple-blue focus:bg-white"
                    />
                  </div>
                </>
              )}

              {activeItem.kind === 'lld' && (
                <>
                  <div className="flex flex-wrap gap-1.5">
                    {activeItem.lld.patterns.map((pat) => (
                      <span
                        key={pat}
                        className="rounded-full bg-[#f3e8ff] px-2.5 py-0.5 text-[11px] font-semibold text-[#6d28d9]"
                      >
                        {pat}
                      </span>
                    ))}
                  </div>

                  <p className="text-sm leading-relaxed text-apple-text">{activeItem.lld.prompt}</p>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-apple-gray">Classes:</span>
                    {activeItem.lld.coreClasses.map((cls) => (
                      <code
                        key={cls}
                        className="rounded-lg border border-black/[0.07] bg-apple-bg px-2 py-0.5 font-mono text-[11px] font-bold text-apple-text"
                      >
                        {cls}
                      </code>
                    ))}
                  </div>

                  <div className="rounded-2xl border border-[#ddd6fe] bg-[#f5f3ff] p-3.5 text-xs leading-relaxed text-apple-text">
                    <span className="font-bold text-[#6d28d9]">Concurrency &amp; Edge Cases: </span>
                    {activeItem.lld.edgeCases}
                  </div>

                  {activeItem.lld.runnableProblemId && (
                    <button
                      type="button"
                      onClick={() => onSelectItemId(`prob-${activeItem.lld.runnableProblemId}`)}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[#6d28d9] px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#5b21b6]"
                    >
                      <Code2 className="h-4 w-4" />
                      Open Live Interactive LLD Coding Problem ({activeItem.lld.runnableProblemId})
                    </button>
                  )}

                  <div className="rounded-2xl border border-black/[0.07] bg-apple-bg/40 p-3.5">
                    <button
                      type="button"
                      onClick={() => setShowProblemVideo((v) => !v)}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-[#6d28d9]"
                    >
                      <PlayCircle className="h-4 w-4" />
                      {showProblemVideo ? 'Hide LLD Video Walkthrough' : 'Watch LLD Design Video Walkthrough'}
                    </button>
                    {showProblemVideo && (
                      <div className="mt-3">
                        <VideoPlayer
                          url={resolveLldVideoUrl(activeItem.lld.id, activeItem.lld.title)}
                          title={activeItem.lld.title}
                        />
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="text-[11px] font-bold uppercase tracking-wider text-apple-gray">
                      UML / API Design Scratchpad
                    </label>
                    <textarea
                      value={noteText}
                      onChange={(e) => {
                        setNoteText(e.target.value);
                        saveNote(activeItem.id, e.target.value);
                      }}
                      placeholder="Sketch class fields, locking boundaries, and state transitions..."
                      className="mt-1.5 h-24 w-full rounded-2xl border border-black/[0.08] bg-apple-bg/40 p-3 font-mono text-xs text-apple-text outline-none focus:border-apple-blue focus:bg-white"
                    />
                  </div>
                </>
              )}
            </div>

            {/* RIGHT PANE: LIVE IN-PLACE CODE EDITOR + CONSOLE */}
            <div className="min-w-0 xl:col-span-7">{renderIdeWorkbench('410px')}</div>
          </div>
        ) : (
          <div className="space-y-5 rounded-3xl border border-black/[0.06] bg-white p-5 shadow-sm sm:p-7">
            {(activeItem.kind === 'foundation' || activeItem.kind === 'course' || activeItem.kind === 'dsa') && (
              <>
                {activeLesson ? (
                  <>
                    <VideoPlayer
                      url={
                        activeLesson.videoUrl ||
                        activeLesson.videoId ||
                        activeItem.topic?.playlistId ||
                        resolveCourseFallbackVideo(
                          activeItem.kind === 'dsa' ? 'python-dsa-105' : activeItem.ref.topicSlug,
                          activeLesson.id,
                          activeItem.title,
                        )
                      }
                      title={activeItem.title}
                    />

                    {activeLesson.chapterIntro && (
                      <div className="rounded-2xl border border-apple-blue/15 bg-[#f0f7ff]/70 p-4 text-xs leading-relaxed text-apple-text">
                        <span className="font-bold uppercase tracking-wider text-apple-blue">Why {company.name} Asks This: </span>
                        {activeLesson.chapterIntro}
                      </div>
                    )}

                    <p className="text-sm leading-relaxed text-apple-text">{activeLesson.summary}</p>

                    <div className="grid gap-4 lg:grid-cols-12">
                      <div className="rounded-2xl bg-apple-bg/60 p-4 lg:col-span-6">
                        <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-apple-gray">
                          <BookOpen className="h-3.5 w-3.5 text-apple-blue" /> Key Takeaways
                        </p>
                        <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-apple-text">
                          {activeLesson.keyPoints.map((kp, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-apple-blue" />
                              <span>{kp}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="min-w-0 rounded-2xl bg-[#141417] p-4 text-white lg:col-span-6">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-[#56ccf2]">
                          {activeLesson.codeSnippet.label}
                        </p>
                        <pre className="mt-2 max-h-60 overflow-auto font-mono text-xs leading-relaxed text-white/90">
                          {activeLesson.codeSnippet.code}
                        </pre>
                      </div>
                    </div>

                    {activeLesson.miniQuiz && activeLesson.miniQuiz.length > 0 && (
                      <div className="space-y-3 rounded-2xl border border-black/[0.06] bg-apple-bg/40 p-4">
                        <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-apple-blue">
                          <Sparkles className="h-3.5 w-3.5" /> Concept Check
                        </p>
                        {activeLesson.miniQuiz.map((q) => {
                          const chosen = miniQuizPick[q.id];
                          return (
                            <div key={q.id} className="space-y-2 rounded-xl bg-white p-3.5 text-xs">
                              <p className="font-semibold text-apple-text">{q.question}</p>
                              <div className="grid gap-1.5 sm:grid-cols-2">
                                {q.options.map((opt, oi) => {
                                  const picked = chosen === oi;
                                  const correct = oi === q.correctIndex;
                                  return (
                                    <button
                                      key={oi}
                                      type="button"
                                      onClick={() => setMiniQuizPick((prev) => ({ ...prev, [q.id]: oi }))}
                                      className={`rounded-xl border px-3 py-2 text-left transition ${
                                        picked
                                          ? correct
                                            ? 'border-[#16a34a] bg-[#f0fdf4] font-semibold text-[#166534]'
                                            : 'border-[#d91b42] bg-[#ffe8ed] font-semibold text-[#d91b42]'
                                          : 'border-black/[0.07] hover:bg-apple-bg'
                                      }`}
                                    >
                                      {opt}
                                    </button>
                                  );
                                })}
                              </div>
                              {chosen !== undefined && <p className="text-[11px] text-apple-gray">{q.explanation}</p>}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </>
                ) : (
                  <p className="text-sm text-apple-gray">Lesson syllabus ready — click Complete &amp; Next to advance.</p>
                )}

                {hasPracticeIde && activeLesson?.practice && (
                  <div className="grid gap-4 rounded-2xl border border-black/[0.08] bg-[#f8fbff] p-4 xl:grid-cols-12">
                    <div className="min-w-0 space-y-3 xl:col-span-5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-apple-blue">
                          <Code2 className="h-3.5 w-3.5" /> Hands-On Lesson Exercise
                        </span>
                        <code className="rounded-lg bg-white px-2 py-0.5 font-mono text-[11px] font-bold text-apple-text ring-1 ring-black/[0.06]">
                          fn: {ideLang === 'js' ? activeLesson.practice.fn.js : activeLesson.practice.fn.py}()
                        </code>
                      </div>

                      <h4 className="text-base font-semibold text-apple-text">{activeLesson.practice.title}</h4>

                      <p className="text-xs leading-relaxed text-apple-text">
                        {activeLesson.practice.prompt.split('`').map((part, i) =>
                          i % 2 ? (
                            <code
                              key={i}
                              className="rounded bg-white px-1.5 py-0.5 font-mono text-[11px] font-semibold text-apple-blue"
                            >
                              {part}
                            </code>
                          ) : (
                            <span key={i}>{part}</span>
                          ),
                        )}
                      </p>

                      {activeLesson.practice.example && (
                        <div>
                          <p className="text-[11px] font-bold uppercase tracking-wider text-apple-gray">Example</p>
                          <pre className="mt-1 overflow-x-auto rounded-xl bg-white p-3 font-mono text-[11px] text-apple-text ring-1 ring-black/[0.06]">
                            {activeLesson.practice.example}
                          </pre>
                        </div>
                      )}

                      {activeLesson.practice.tests.length > 0 && (
                        <div>
                          <p className="text-[11px] font-bold uppercase tracking-wider text-apple-gray">
                            Sample Inputs &amp; Expected Outputs ({activeLesson.practice.tests.length} cases)
                          </p>
                          <div className="mt-1.5 space-y-1.5">
                            {activeLesson.practice.tests.slice(0, 3).map((tc, i) => (
                              <div key={i} className="rounded-xl bg-white px-3 py-2 font-mono text-[11px] text-apple-text ring-1 ring-black/[0.05]">
                                <div>
                                  <span className="font-bold text-apple-gray">Input:</span> {show(tc.input)}
                                </div>
                                <div>
                                  <span className="font-bold text-[#008c7a]">Expected Output:</span>{' '}
                                  <strong>{show(tc.expected)}</strong>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 xl:col-span-7">{renderIdeWorkbench('300px')}</div>
                  </div>
                )}
              </>
            )}

            {activeItem.kind === 'hld' && (
              <div className="space-y-4">
                <VideoPlayer
                  url={resolveHldVideoUrl(activeItem.hld.id, activeItem.hld.title)}
                  title={activeItem.hld.title}
                />

                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[#e0f2fe] px-3 py-1 font-mono text-xs font-bold text-[#0369a1]">
                    Scale Target: {activeItem.hld.scaleTarget}
                  </span>
                  <span className="rounded-full bg-apple-bg px-3 py-1 text-xs font-semibold text-apple-text">
                    {company.name} High-Level System Design
                  </span>
                </div>
                <p className="text-base leading-relaxed text-apple-text">{activeItem.hld.prompt}</p>

                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-apple-gray">Core Building Blocks</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {activeItem.hld.keyComponents.map((comp) => (
                      <span
                        key={comp}
                        className="rounded-xl border border-black/[0.07] bg-apple-bg/60 px-3 py-1.5 text-xs font-semibold text-apple-text"
                      >
                        {comp}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl border border-[#bae6fd] bg-[#f0f9ff] p-4 text-xs leading-relaxed text-apple-text">
                  <span className="font-bold text-[#0369a1]">Key {company.name} Architectural Tradeoffs: </span>
                  {activeItem.hld.tradeoffs}
                </div>

                <HldInteractiveSandbox hld={activeItem.hld} />

                {activeItem.refLesson && (
                  <div className="rounded-2xl border border-black/[0.07] bg-apple-bg/40 p-4">
                    <button
                      type="button"
                      onClick={() => setShowRefLesson((v) => !v)}
                      className="flex w-full items-center justify-between text-xs font-bold text-apple-blue"
                    >
                      <span>
                        Inline Deep Dive: {activeItem.refLesson.title} ({activeItem.refLesson.duration})
                      </span>
                      <ChevronDown className={`h-4 w-4 transition ${showRefLesson ? 'rotate-180' : ''}`} />
                    </button>
                    {showRefLesson && (
                      <div className="mt-3 space-y-3 border-t border-black/[0.06] pt-3">
                        <p className="text-xs text-apple-text">{activeItem.refLesson.summary}</p>
                        <pre className="overflow-x-auto rounded-xl bg-[#141417] p-3 font-mono text-xs text-white/90">
                          {activeItem.refLesson.codeSnippet.code}
                        </pre>
                      </div>
                    )}
                  </div>
                )}

                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="text-xs font-bold uppercase tracking-wider text-apple-gray">
                      Architecture Whiteboard Scratchpad (Auto-Saved)
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        const md = `# ${company.name} · ${activeItem.hld.title}\n\n**Scale Target:** ${activeItem.hld.scaleTarget}\n\n## Prompt\n${activeItem.hld.prompt}\n\n## Key Components\n${activeItem.hld.keyComponents.map((k) => `- ${k}`).join('\n')}\n\n## Tradeoffs\n${activeItem.hld.tradeoffs}\n\n## Personal Notes\n${noteText || '_No scratchpad notes written yet._'}\n`;
                        const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = `${activeItem.hld.id}-design-notes.md`;
                        a.click();
                        URL.revokeObjectURL(url);
                      }}
                      className="inline-flex items-center gap-1 rounded-full bg-apple-bg px-3 py-1 text-[11px] font-semibold text-apple-text hover:bg-[#e5e5ea]"
                    >
                      <Download className="h-3 w-3 text-apple-blue" /> Export Design Sheet (.md)
                    </button>
                  </div>
                  <textarea
                    value={noteText}
                    onChange={(e) => {
                      setNoteText(e.target.value);
                      saveNote(activeItem.id, e.target.value);
                    }}
                    placeholder="Sketch capacity math (QPS, storage/yr), API endpoints, shard keys, and bottleneck mitigation..."
                    className="mt-2 h-32 w-full rounded-2xl border border-black/[0.08] bg-apple-bg/40 p-3.5 text-sm text-apple-text outline-none focus:border-apple-blue focus:bg-white"
                  />
                </div>
              </div>
            )}

            {activeItem.kind === 'behavioral' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[#e8f1fd] px-3 py-1 text-xs font-bold text-apple-blue">
                    Rubric Signal: {activeItem.behavioral.signal}
                  </span>
                  <span className="rounded-full bg-apple-bg px-3 py-1 text-xs font-semibold text-apple-text">
                    {company.cultureTitle}
                  </span>
                </div>
                <blockquote className="rounded-2xl border-l-4 border-apple-blue bg-apple-bg/50 p-4 text-base font-semibold leading-relaxed text-apple-text">
                  "{activeItem.behavioral.prompt}"
                </blockquote>
                <div className="rounded-2xl bg-[#f0f7ff] p-4 text-xs leading-relaxed text-apple-text">
                  <span className="font-bold text-apple-blue">How to structure your STAR response: </span>
                  {activeItem.behavioral.frameworkHint}
                </div>
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-apple-gray">
                    Draft Your STAR Story (Situation · Task · Action · Quantified Result)
                  </label>
                  <textarea
                    value={noteText}
                    onChange={(e) => {
                      setNoteText(e.target.value);
                      saveNote(activeItem.id, e.target.value);
                    }}
                    placeholder="S: Context & scale...\nT: Your exact ownership...\nA: Technical tradeoff & execution...\nR: Metric delta (% latency, $ saved, reliability)..."
                    className="mt-2 h-36 w-full rounded-2xl border border-black/[0.08] bg-apple-bg/40 p-3.5 text-sm text-apple-text outline-none focus:border-apple-blue focus:bg-white"
                  />
                </div>
              </div>
            )}

            {activeItem.kind === 'mock' && (
              <div className="space-y-5">
                <div className="rounded-2xl border border-black/[0.06] bg-apple-bg/50 p-4">
                  <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-apple-blue">
                    <Terminal className="h-3.5 w-3.5" /> {company.oaPlatform} Constraint Cheat Sheet
                  </p>
                  <div className="mt-3 grid gap-2 sm:grid-cols-2">
                    {OA_CHEATSHEET.map((row) => (
                      <div key={row.n} className="rounded-xl bg-white px-3 py-2 text-xs shadow-2xs">
                        <div className="flex items-center justify-between font-mono">
                          <strong className="text-apple-text">{row.n}</strong>
                          <span className="font-bold text-apple-blue">{row.complexity}</span>
                        </div>
                        <p className="mt-0.5 text-[11px] text-apple-gray">{row.algo}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {activeItem.mock.kind === 'quiz' ? (
                  (() => {
                    const bank = getQuizBySlug(activeItem.mock.slug);
                    if (!bank) {
                      return <p className="text-sm text-apple-gray">Mock readiness checkpoint ready.</p>;
                    }
                    const qs = bank.questions.slice(0, 6);
                    const score = qs.filter((q) => mockAnswers[q.id] === q.correctIndex).length;
                    const pct = Math.round((score / qs.length) * 100);
                    return (
                      <div className="space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <h4 className="text-base font-semibold text-apple-text">{bank.examTitle}</h4>
                            <p className="text-xs text-apple-gray">
                              In-page checkpoint ({qs.length} questions · pass {bank.passingScore}%)
                            </p>
                          </div>
                          {mockSubmitted && (
                            <span
                              className={`rounded-full px-3 py-1 font-mono text-xs font-bold ${
                                pct >= bank.passingScore
                                  ? 'bg-[#e6f7f5] text-[#008c7a]'
                                  : 'bg-[#ffe8ed] text-[#d91b42]'
                              }`}
                            >
                              Score: {score}/{qs.length} ({pct}%)
                            </span>
                          )}
                        </div>

                        <div className="space-y-3">
                          {qs.map((q, qi) => (
                            <div key={q.id} className="rounded-2xl border border-black/[0.07] bg-apple-bg/30 p-4 text-xs">
                              <p className="font-semibold text-apple-text">
                                {qi + 1}. {q.question}
                              </p>
                              {q.code && (
                                <pre className="mt-2 overflow-x-auto rounded-xl bg-[#141417] p-3 font-mono text-[11px] text-white/90">
                                  {q.code}
                                </pre>
                              )}
                              <div className="mt-2.5 grid gap-1.5 sm:grid-cols-2">
                                {q.options.map((opt, oi) => {
                                  const selected = mockAnswers[q.id] === oi;
                                  const isRight = oi === q.correctIndex;
                                  return (
                                    <button
                                      key={oi}
                                      type="button"
                                      disabled={mockSubmitted}
                                      onClick={() => setMockAnswers((p) => ({ ...p, [q.id]: oi }))}
                                      className={`rounded-xl border px-3 py-2 text-left transition ${
                                        mockSubmitted
                                          ? isRight
                                            ? 'border-[#16a34a] bg-[#f0fdf4] font-semibold text-[#166534]'
                                            : selected
                                              ? 'border-[#d91b42] bg-[#ffe8ed] text-[#d91b42]'
                                              : 'border-black/[0.06] bg-white opacity-70'
                                          : selected
                                            ? 'border-apple-blue bg-[#f0f7ff] font-semibold text-apple-blue'
                                            : 'border-black/[0.07] bg-white hover:bg-apple-bg'
                                      }`}
                                    >
                                      {opt}
                                    </button>
                                  );
                                })}
                              </div>
                              {mockSubmitted && <p className="mt-2 text-[11px] text-apple-gray">{q.explanation}</p>}
                            </div>
                          ))}
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5">
                          <button
                            type="button"
                            onClick={() => {
                              setMockSubmitted(true);
                              if (pct >= bank.passingScore) setItemDone(activeItem, true);
                            }}
                            className="inline-flex items-center gap-1.5 rounded-full bg-apple-blue px-4 py-2 text-xs font-semibold text-white hover:bg-apple-bluehover"
                          >
                            <ShieldCheck className="h-4 w-4" /> Grade Checkpoint
                          </button>
                          {mockSubmitted && (
                            <button
                              type="button"
                              onClick={() => {
                                setMockAnswers({});
                                setMockSubmitted(false);
                              }}
                              className="rounded-full bg-apple-bg px-4 py-2 text-xs font-semibold text-apple-text hover:bg-[#e5e5ea]"
                            >
                              Retry Quiz
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })()
                ) : (
                  <div className="rounded-2xl bg-[#141417] p-5 text-white">
                    <p className="text-xs font-bold uppercase tracking-wider text-[#56ccf2]">Certification Benchmark</p>
                    <h4 className="mt-1 text-lg font-semibold">{activeItem.mock.label}</h4>
                    <p className="mt-1.5 text-xs text-white/75">
                      Mark complete once you finish the full certification domain exam.
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* RIGHT SIDEBAR (4 COLS) — UDEMY-STYLE TOPIC-BY-TOPIC CURRICULUM */}
      {sidebarOpen ? (
        <aside className="min-w-0 lg:sticky lg:top-20 lg:col-span-4">
          <div className="overflow-hidden rounded-3xl border border-black/[0.07] bg-white shadow-sm">
            <div className="border-b border-black/[0.06] bg-[#141417] p-4 text-white">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-bold uppercase tracking-wider text-[#56ccf2]">
                  {company.name} Topic Curriculum
                </p>
                <span className="font-mono text-sm font-bold text-[#30d158]">{readinessPct}%</span>
              </div>
              <p className="mt-0.5 text-xs text-white/75">
                {completedCount} of {totalCount} steps mastered · In-page IDE
              </p>
              <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-white/15">
                <div className="h-full rounded-full bg-[#30d158] transition-all duration-500" style={{ width: `${readinessPct}%` }} />
              </div>

              <div className="mt-3 space-y-2">
                <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-bold">
                  <span className="rounded px-1.5 py-0.5 bg-[#0284c7]/30 text-[#bae6fd]">Video Course</span>
                  <span className="rounded px-1.5 py-0.5 bg-[#7c3aed]/35 text-[#ddd6fe]">Pattern Lab</span>
                  <span className="rounded px-1.5 py-0.5 bg-[#10b981]/30 text-[#a7f3d0]">Coding Task</span>
                  <span className="rounded px-1.5 py-0.5 bg-[#f59e0b]/30 text-[#fde68a]">HLD Design</span>
                  <span className="rounded px-1.5 py-0.5 bg-[#f43f5e]/30 text-[#fecdd3]">LLD OOP</span>
                </div>
                <input
                  type="text"
                  value={sidebarQuery}
                  onChange={(e) => setSidebarQuery(e.target.value)}
                  placeholder="Filter topics, tasks, HLDs..."
                  className="w-full rounded-full bg-white/10 px-3.5 py-1.5 text-xs text-white placeholder:text-white/50 outline-none ring-1 ring-white/15 focus:bg-white/15 focus:ring-[#56ccf2]"
                />
                <div className="no-scrollbar flex gap-1 overflow-x-auto pb-0.5">
                  {([
                    { id: 'all', label: `All (${flatItems.length})` },
                    { id: 'videos', label: 'Videos' },
                    { id: 'tasks', label: 'Tasks' },
                    { id: 'hld', label: 'HLD' },
                    { id: 'todo', label: 'Remaining' },
                    { id: 'Easy', label: 'Easy' },
                    { id: 'Medium', label: 'Medium' },
                    { id: 'Hard', label: 'Hard' },
                  ] as const).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setSidebarFilter(f.id)}
                      className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                        sidebarFilter === f.id ? 'bg-white text-[#141417]' : 'bg-white/10 text-white/80 hover:bg-white/20'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="max-h-[70vh] divide-y divide-black/[0.06] overflow-y-auto">
              {sections.map((sec) => {
                const secDone = sec.items.filter(isItemDone).length;
                const qLower = sidebarQuery.trim().toLowerCase();
                const isSearching = qLower.length > 0 || sidebarFilter !== 'all';
                const visibleItems = sec.items.filter((i) => {
                  if (sidebarFilter === 'todo' && isItemDone(i)) return false;
                  if (sidebarFilter === 'videos' && !(i.kind === 'foundation' || i.kind === 'course' || i.kind === 'dsa')) return false;
                  if (sidebarFilter === 'tasks' && !(i.kind === 'problem' || i.kind === 'leetcode' || i.kind === 'lld')) return false;
                  if (sidebarFilter === 'hld' && i.kind !== 'hld') return false;
                  if (sidebarFilter === 'Easy' || sidebarFilter === 'Medium' || sidebarFilter === 'Hard') {
                    const diffMatch =
                      (i.kind === 'problem' && i.problem.difficulty === sidebarFilter) ||
                      (i.kind === 'leetcode' && i.lc.difficulty === sidebarFilter);
                    if (!diffMatch) return false;
                  }
                  if (qLower && !`${i.title} ${i.badge}`.toLowerCase().includes(qLower)) return false;
                  return true;
                });
                if (isSearching && visibleItems.length === 0) return null;
                const isOpen = isSearching || openSections.has(sec.id);

                return (
                  <div key={sec.id}>
                    <button
                      type="button"
                      onClick={() => toggleSection(sec.id)}
                      className="flex w-full items-start justify-between gap-2 bg-apple-bg/50 px-4 py-3 text-left transition hover:bg-apple-bg"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-apple-text">{sec.title}</p>
                        <p className="mt-0.5 truncate text-[11px] text-apple-gray">
                          {secDone}/{sec.items.length} done · {sec.subtitle}
                        </p>
                      </div>
                      {isOpen ? (
                        <ChevronDown className="mt-0.5 h-4 w-4 shrink-0 text-apple-gray" />
                      ) : (
                        <ChevronRight className="mt-0.5 h-4 w-4 shrink-0 text-apple-gray" />
                      )}
                    </button>

                    {isOpen && (
                      <div className="divide-y divide-black/[0.04]">
                        {visibleItems.map((item) => {
                          const globalIdx = flatItems.findIndex((f) => f.id === item.id);
                          const done = isItemDone(item);
                          const active = item.id === activeItem.id;
                          const vis = itemVisualStyle(item);
                          const cleanTitle = item.title.replace(/^Task\s*·\s*/i, '');
                          return (
                            <div
                              key={item.id}
                              className={`flex items-start gap-2.5 border-l-4 px-3 py-2.5 transition ${vis.borderAccent} ${
                                active ? 'bg-[#e8f0fe] ring-1 ring-inset ring-apple-blue/20' : `${vis.rowBg} hover:bg-apple-bg/60`
                              }`}
                            >
                              <button
                                type="button"
                                onClick={() => toggleItemDone(item)}
                                aria-label={`Toggle completion for ${cleanTitle}`}
                                className="mt-0.5 shrink-0"
                              >
                                {done ? (
                                  <CheckCircle2 className="h-4 w-4 text-[#16a34a]" />
                                ) : (
                                  <Circle className="h-4 w-4 text-black/20 hover:text-apple-blue" />
                                )}
                              </button>

                              <button
                                type="button"
                                onClick={() => selectAndScroll(item.id)}
                                className="min-w-0 flex-1 text-left"
                              >
                                <div className="mb-1 flex flex-wrap items-center gap-1">
                                  <span className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[9.5px] font-extrabold tracking-wide ${vis.pillClass}`}>
                                    {iconForKind(item.kind)}
                                    {vis.tag}
                                  </span>
                                  {(item.kind === 'problem' || item.kind === 'leetcode') && (
                                    <span
                                      className={`rounded px-1.5 py-0.5 text-[9.5px] font-bold ${
                                        DIFF_BADGE[item.kind === 'problem' ? item.problem.difficulty : item.lc.difficulty]
                                      }`}
                                    >
                                      {item.kind === 'problem' ? item.problem.difficulty : item.lc.difficulty}
                                    </span>
                                  )}
                                </div>
                                <p
                                  className={`text-xs font-semibold leading-snug ${
                                    active ? 'text-apple-blue' : done ? 'text-apple-gray line-through' : 'text-apple-text'
                                  }`}
                                >
                                  {globalIdx + 1}. {cleanTitle}
                                </p>
                                <p className="mt-0.5 truncate text-[10.5px] text-apple-gray">{item.badge}</p>
                              </button>

                              {done && <Check className="mt-0.5 h-3 w-3 shrink-0 text-[#16a34a]" />}
                            </div>
                          );
                        })}
                        {visibleItems.length === 0 && (
                          <p className="px-4 py-3 text-[11px] text-[#16a34a]">All tasks in this section completed!</p>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </aside>
      ) : (
        <button
          type="button"
          onClick={() => setSidebarOpen(true)}
          className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full bg-[#141417] px-4 py-2.5 text-xs font-bold text-white shadow-lg transition hover:bg-apple-blue"
        >
          <PanelRightOpen className="h-4 w-4 text-[#56ccf2]" /> Open Curriculum ({readinessPct}%)
        </button>
      )}
    </div>
  );
}
