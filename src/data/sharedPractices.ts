import type { SqlTestCase } from '../lib/sqlRunner';

export type Level = 'Beginner' | 'Intermediate' | 'Advanced';

export type TrackDomain =
  | 'Data Engineering'
  | 'Analytics & BI'
  | 'AI & LLMs'
  | 'Cloud & DevOps'
  | 'Backend & Career'
  | 'DSA & Algorithms';

export interface LessonHomework {
  title: string;
  platform: 'LeetCode' | 'GeeksforGeeks' | 'SPOJ' | 'Codeforces' | string;
  url: string;
}

export interface LessonMiniQuizQuestion {
  id: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
}

export interface LessonPractice {
  title: string;
  prompt: string;
  example: string;
  fn: { py: string; js: string; rs?: string };
  starter: { py: string; js: string; rs?: string };
  solution: { py: string; js: string; rs?: string };
  tests: { input: unknown[]; expected: unknown }[];
}

export interface LessonSqlPractice {
  title: string;
  prompt: string;
  hint?: string;
  dialectLabel?: string;
  orderMatters?: boolean;
  starterSql: string;
  solutionSql: string;
  tests: SqlTestCase[];
}

export interface ProjectTaskStep {
  id: string;
  title: string;
  detail: string;
}

export interface ProjectStarterFile {
  filename: string;
  language: string;
  code: string;
}

export interface LessonProjectSpec {
  projectNumber: number;
  tier: 'Beginner Project' | 'Intermediate Project' | 'Advanced Project' | 'Final Capstone';
  title: string;
  subtitle: string;
  problemStatement: string;
  architectureStack: string[];
  deliverables: ProjectTaskStep[];
  starterFiles: ProjectStarterFile[];
  extensionChallenges: string[];
}

export interface Lesson {
  id: string;
  number: number;
  title: string;
  stage?: string;
  duration: string;
  videoId?: string;
  videoUrl?: string;
  chapterIntro?: string;
  summary: string;
  keyPoints: string[];
  codeSnippet: {
    label: string;
    code: string;
  };
  practice: LessonPractice;
  sqlPractice?: LessonSqlPractice;
  project?: LessonProjectSpec;
  homework?: LessonHomework;
  miniQuiz?: LessonMiniQuizQuestion[];
  phaseQuiz?: {
    slug: string;
    label: string;
  };
}

export interface LearnTopic {
  slug: string;
  domain: TrackDomain;
  title: string;
  level: Level;
  isProjectCourse?: boolean;
  blurb: string;
  outcomes: string[];
  playlistId?: string;
  lessons: Lesson[];
}

export const sharedPractices: Record<
  'cleanRows' | 'dedupe' | 'batchSum' | 'topRank' | 'normalizeEmails' | 'movingWindow' | 'validatePort',
  LessonPractice
> = {
  cleanRows: {
    title: 'Filter Valid Records',
    prompt:
      'In a data pipeline, raw records often contain null or negative values. Given a list of integers `records`, return a new list keeping only numbers greater than `0`.',
    example: 'filter_valid([10, -3, 0, 25, 8])  ->  [10, 25, 8]',
    fn: { py: 'filter_valid', js: 'filterValid', rs: 'filter_valid' },
    starter: {
      py: 'def filter_valid(records):\n    # return only numbers > 0\n    pass\n',
      js: 'function filterValid(records) {\n  // return only numbers > 0\n  \n}\n',
      rs: 'pub fn filter_valid(records: Vec<i64>) -> Vec<i64> {\n    // return only numbers > 0\n    todo!()\n}\n',
    },
    solution: {
      py: 'def filter_valid(records):\n    return [r for r in records if r > 0]\n',
      js: 'function filterValid(records) {\n  return records.filter((r) => r > 0);\n}\n',
      rs: 'pub fn filter_valid(records: Vec<i64>) -> Vec<i64> {\n    records.into_iter().filter(|&r| r > 0).collect()\n}\n',
    },
    tests: [
      { input: [[10, -3, 0, 25, 8]], expected: [10, 25, 8] },
      { input: [[-1, 0, -5]], expected: [] },
      { input: [[1, 2, 3]], expected: [1, 2, 3] },
    ],
  },
  dedupe: {
    title: 'Deduplicate Event IDs',
    prompt:
      'Streaming pipelines frequently receive duplicate events. Return a list of unique items from `items`, preserving the order in which each item first appeared.',
    example: 'dedupe(["e1", "e2", "e1", "e3"])  ->  ["e1", "e2", "e3"]',
    fn: { py: 'dedupe', js: 'dedupe', rs: 'dedupe' },
    starter: {
      py: 'def dedupe(items):\n    # remove duplicates while keeping order\n    pass\n',
      js: 'function dedupe(items) {\n  // remove duplicates while keeping order\n  \n}\n',
      rs: 'use std::collections::HashSet;\n\npub fn dedupe(items: Vec<serde_json::Value>) -> Vec<serde_json::Value> {\n    // remove duplicates while keeping order\n    todo!()\n}\n',
    },
    solution: {
      py: 'def dedupe(items):\n    seen = set()\n    out = []\n    for x in items:\n        if x not in seen:\n            seen.add(x)\n            out.append(x)\n    return out\n',
      js: 'function dedupe(items) {\n  return [...new Set(items)];\n}\n',
      rs: 'use std::collections::HashSet;\n\npub fn dedupe(items: Vec<serde_json::Value>) -> Vec<serde_json::Value> {\n    let mut seen = HashSet::new();\n    let mut out = Vec::new();\n    for x in items {\n        let key = x.to_string();\n        if seen.insert(key) {\n            out.push(x);\n        }\n    }\n    out\n}\n',
    },
    tests: [
      { input: [['e1', 'e2', 'e1', 'e3']], expected: ['e1', 'e2', 'e3'] },
      { input: [[1, 2, 2, 3, 1]], expected: [1, 2, 3] },
      { input: [[]], expected: [] },
    ],
  },
  batchSum: {
    title: 'Aggregate Daily Revenue',
    prompt:
      'Given a list of order amounts `amounts`, return the total sum of all orders. If the list is empty, return `0`.',
    example: 'total_revenue([120, 80, 50])  ->  250',
    fn: { py: 'total_revenue', js: 'totalRevenue', rs: 'total_revenue' },
    starter: {
      py: 'def total_revenue(amounts):\n    # return the total revenue\n    pass\n',
      js: 'function totalRevenue(amounts) {\n  // return the total revenue\n  \n}\n',
      rs: 'pub fn total_revenue(amounts: Vec<i64>) -> i64 {\n    // return the total revenue\n    todo!()\n}\n',
    },
    solution: {
      py: 'def total_revenue(amounts):\n    return sum(amounts)\n',
      js: 'function totalRevenue(amounts) {\n  return amounts.reduce((a, b) => a + b, 0);\n}\n',
      rs: 'pub fn total_revenue(amounts: Vec<i64>) -> i64 {\n    amounts.into_iter().sum()\n}\n',
    },
    tests: [
      { input: [[120, 80, 50]], expected: 250 },
      { input: [[]], expected: 0 },
      { input: [[10, 20, 30, 40]], expected: 100 },
    ],
  },
  topRank: {
    title: 'Top K Values (Ranking)',
    prompt: 'Return the top `k` largest integers from `nums`, sorted from highest to lowest.',
    example: 'top_k([10, 50, 20, 40], 2)  ->  [50, 40]',
    fn: { py: 'top_k', js: 'topK', rs: 'top_k' },
    starter: {
      py: 'def top_k(nums, k):\n    # return top k numbers descending\n    pass\n',
      js: 'function topK(nums, k) {\n  // return top k numbers descending\n  \n}\n',
      rs: 'pub fn top_k(nums: Vec<i64>, k: i64) -> Vec<i64> {\n    // return top k numbers descending\n    todo!()\n}\n',
    },
    solution: {
      py: 'def top_k(nums, k):\n    return sorted(nums, reverse=True)[:k]\n',
      js: 'function topK(nums, k) {\n  return [...nums].sort((a, b) => b - a).slice(0, k);\n}\n',
      rs: 'pub fn top_k(mut nums: Vec<i64>, k: i64) -> Vec<i64> {\n    nums.sort_by(|a, b| b.cmp(a));\n    nums.into_iter().take(k.max(0) as usize).collect()\n}\n',
    },
    tests: [
      { input: [[10, 50, 20, 40], 2], expected: [50, 40] },
      { input: [[3, 1, 2], 1], expected: [3] },
      { input: [[5, 5, 1], 2], expected: [5, 5] },
    ],
  },
  normalizeEmails: {
    title: 'Standardize Email Records',
    prompt:
      'Given a list of raw email strings `emails`, strip surrounding spaces, convert to lowercase, drop blanks, and return unique sorted emails.',
    example: 'clean_emails([" Ada@Mail.com ", "ada@mail.com", ""])  ->  ["ada@mail.com"]',
    fn: { py: 'clean_emails', js: 'cleanEmails', rs: 'clean_emails' },
    starter: {
      py: 'def clean_emails(emails):\n    # strip, lowercase, remove empty, sort unique\n    pass\n',
      js: 'function cleanEmails(emails) {\n  // strip, lowercase, remove empty, sort unique\n  \n}\n',
      rs: 'use std::collections::BTreeSet;\n\npub fn clean_emails(emails: Vec<String>) -> Vec<String> {\n    // strip, lowercase, remove empty, sort unique\n    todo!()\n}\n',
    },
    solution: {
      py: 'def clean_emails(emails):\n    return sorted({e.strip().lower() for e in emails if e and e.strip()})\n',
      js: 'function cleanEmails(emails) {\n  return [...new Set(emails.map((e) => (e || "").trim().toLowerCase()).filter(Boolean))].sort();\n}\n',
      rs: 'use std::collections::BTreeSet;\n\npub fn clean_emails(emails: Vec<String>) -> Vec<String> {\n    emails\n        .into_iter()\n        .map(|e| e.trim().to_lowercase())\n        .filter(|e| !e.is_empty())\n        .collect::<BTreeSet<String>>()\n        .into_iter()\n        .collect()\n}\n',
    },
    tests: [
      { input: [[' Ada@Mail.com ', 'ada@mail.com', '']], expected: ['ada@mail.com'] },
      { input: [['b@x.io', ' A@x.io ']], expected: ['a@x.io', 'b@x.io'] },
      { input: [[]], expected: [] },
    ],
  },
  movingWindow: {
    title: 'Windowed Sum of K Elements',
    prompt:
      'Given a list of integers `nums` and window size `k > 0`, return the list of sums for every contiguous window of length `k`.',
    example: 'window_sums([1, 2, 3, 4], 2)  ->  [3, 5, 7]',
    fn: { py: 'window_sums', js: 'windowSums', rs: 'window_sums' },
    starter: {
      py: 'def window_sums(nums, k):\n    # return sum of each window of size k\n    pass\n',
      js: 'function windowSums(nums, k) {\n  // return sum of each window of size k\n  \n}\n',
      rs: 'pub fn window_sums(nums: Vec<i64>, k: i64) -> Vec<i64> {\n    // return sum of each window of size k\n    todo!()\n}\n',
    },
    solution: {
      py: 'def window_sums(nums, k):\n    if k <= 0 or k > len(nums): return []\n    return [sum(nums[i:i+k]) for i in range(len(nums) - k + 1)]\n',
      js: 'function windowSums(nums, k) {\n  if (k <= 0 || k > nums.length) return [];\n  const out = [];\n  for (let i = 0; i <= nums.length - k; i++) out.push(nums.slice(i, i + k).reduce((a, b) => a + b, 0));\n  return out;\n}\n',
      rs: 'pub fn window_sums(nums: Vec<i64>, k: i64) -> Vec<i64> {\n    if k <= 0 || (k as usize) > nums.len() { return vec![]; }\n    nums.windows(k as usize).map(|w| w.iter().sum()).collect()\n}\n',
    },
    tests: [
      { input: [[1, 2, 3, 4], 2], expected: [3, 5, 7] },
      { input: [[10, 20, 30], 3], expected: [60] },
      { input: [[1, 2], 4], expected: [] },
    ],
  },
  validatePort: {
    title: 'Validate Service Health Status',
    prompt:
      'Given a list of `[service, latency_ms]` pairs, return a sorted list of service names whose `latency_ms` exceeds `200` ms.',
    example: 'slow_services([["api", 120], ["db", 350]])  ->  ["db"]',
    fn: { py: 'slow_services', js: 'slowServices', rs: 'slow_services' },
    starter: {
      py: 'def slow_services(checks):\n    # return sorted service names with latency > 200\n    pass\n',
      js: 'function slowServices(checks) {\n  // return sorted service names with latency > 200\n  \n}\n',
      rs: 'pub fn slow_services(checks: Vec<(String, i64)>) -> Vec<String> {\n    // return sorted service names with latency > 200\n    todo!()\n}\n',
    },
    solution: {
      py: 'def slow_services(checks):\n    return sorted([svc for svc, ms in checks if ms > 200])\n',
      js: 'function slowServices(checks) {\n  return checks.filter(([, ms]) => ms > 200).map(([s]) => s).sort();\n}\n',
      rs: 'pub fn slow_services(checks: Vec<(String, i64)>) -> Vec<String> {\n    let mut slow: Vec<String> = checks\n        .into_iter()\n        .filter(|(_, ms)| *ms > 200)\n        .map(|(svc, _)| svc)\n        .collect();\n    slow.sort();\n    slow\n}\n',
    },
    tests: [
      { input: [[['api', 120], ['db', 350]]], expected: ['db'] },
      { input: [[['worker', 250], ['auth', 300], ['cache', 15]]], expected: ['auth', 'worker'] },
      { input: [[['ok', 50]]], expected: [] },
    ],
  },
};

export interface LessonSeed {
  title: string;
  stage: '1. Foundations' | '2. Intermediate' | '3. Advanced & Production';
  duration: string;
  summary: string;
  keyPoints: string[];
  snippetLabel: string;
  code: string;
  practiceKey?: keyof typeof sharedPractices;
}

export function buildTrack(config: {
  slug: string;
  domain: TrackDomain;
  title: string;
  level: Level;
  blurb: string;
  outcomes: string[];
  playlistId?: string;
  episodes: LessonSeed[];
}): LearnTopic {
  const practiceKeys = Object.keys(sharedPractices) as Array<keyof typeof sharedPractices>;
  return {
    slug: config.slug,
    domain: config.domain,
    title: config.title,
    level: config.level,
    blurb: config.blurb,
    outcomes: config.outcomes,
    playlistId: config.playlistId ?? '',
    lessons: config.episodes.map((ep, idx) => ({
      id: `${config.slug}-lesson-${idx + 1}`,
      number: idx + 1,
      title: ep.title,
      stage: ep.stage,
      duration: ep.duration,
      summary: ep.summary,
      keyPoints: ep.keyPoints,
      codeSnippet: {
        label: ep.snippetLabel,
        code: ep.code,
      },
      practice: sharedPractices[ep.practiceKey ?? practiceKeys[idx % practiceKeys.length]],
    })),
  };
}
