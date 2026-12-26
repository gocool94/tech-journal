import rawPythonProblems from './pythonProblems.json';
import rawSqlProblems from './sqlProblems.json';
import rawExpandedCodeProblems from './expandedCodeProblems.json';
import { expandedSqlProblems } from './expandedSqlLoader';
import rawCompanyProblems from './companyProblems.json';
import rawImportedDsaProblems from './importedDsaProblems.json';
import rawStudySheets from './studySheets.json';
import { COMPANY_BLUEPRINTS, type CompanyId } from './companyPrep';
import type { SqlTable, SqlTestCase } from '../lib/sqlRunner';

export type StudySheetId = 'blind75' | 'neetcode150' | 'grind75' | 'striver-a2z' | 'love-babbar-450';

export interface StudySheetMeta {
  id: StudySheetId;
  name: string;
  totalInSource: number;
}

export const STUDY_SHEETS_META = rawStudySheets.sheetsMeta as StudySheetMeta[];
const SHEET_TAGS_BY_ID = rawStudySheets.problemSheetTags as Record<string, StudySheetId[]>;
const COLLIDING_SOLUTIONS = rawStudySheets.collidingSolutions as Record<string, string>;
const COLLIDING_COMPANIES = rawStudySheets.collidingCompanies as Record<string, CompanyId[]>;

export const COMPANY_PATTERNS = [
  'Two Pointers & Sliding Window',
  'Hash Map & Prefix Sum',
  'Intervals & Sorting',
  'Monotonic Stack & Queue',
  'Binary Search & Partitions',
  'Graphs & Topological Sort',
  'Dynamic Programming & Recursion',
  'Heap & Top-K Streaming',
  'Design, Rate Limiting & Cache',
  'Data Pipelines & Parsing',
  'SQL Windows, CTEs & CDC',
] as const;

export type CompanyPattern = (typeof COMPANY_PATTERNS)[number];

export type Difficulty = 'Easy' | 'Medium' | 'Hard';
export type ProblemKind = 'code' | 'sql';

export const PYTHON_CATEGORIES = [
  'Python Basics',
  'Strings',
  'Lists & Arrays',
  'Hash Maps & Sets',
  'Math & Number Theory',
  'Sorting & Searching',
  'Two Pointers & Sliding Window',
  'Stacks & Queues',
  'Linked Lists',
  'Trees',
  'Graphs',
  'Heaps',
  'Design',
  'Bit Manipulation',
  'Recursion & Backtracking',
  'Dynamic Programming',
  'Matrix & Grids',
  'Data Engineering',
] as const;

export const SQL_CATEGORIES = [
  'SQL Basics & Filtering',
  'SQL Joins & Filtering',
  'Aggregations & Group By',
  'Window Functions',
  'CTEs & Subqueries',
  'Data Cleaning & ETL SQL',
  'Sessionization & Gaps',
  'Advanced Analytics & Warehousing',
] as const;

export const CATEGORIES = [...PYTHON_CATEGORIES, ...SQL_CATEGORIES] as const;

export type PythonCategory = (typeof PYTHON_CATEGORIES)[number];
export type SqlCategory = (typeof SQL_CATEGORIES)[number];
export type Category = (typeof CATEGORIES)[number];

export interface TestCase {
  input: unknown[];
  expected: unknown;
}

export interface Problem {
  number: number;
  id: string;
  kind: ProblemKind;
  title: string;
  difficulty: Difficulty;
  category: Category;
  topic: string;
  companies?: CompanyId[];
  pattern?: CompanyPattern;
  description: string;
  examples: string;
  fn: { js?: string; py: string };
  params?: string[];
  starter: { js?: string; py: string };
  tests: TestCase[];
  solutionPy?: string;
  sheets?: StudySheetId[];
  externalUrl?: string;
  // DuckDB SQL problem fields
  orderMatters?: boolean;
  hint?: string;
  starterSql?: string;
  tables?: SqlTable[];
  sqlTests?: SqlTestCase[];
}

const fizz = (n: number) =>
  Array.from({ length: n }, (_, i) => {
    const k = i + 1;
    return k % 15 === 0 ? 'FizzBuzz' : k % 3 === 0 ? 'Fizz' : k % 5 === 0 ? 'Buzz' : String(k);
  });

const classic: Omit<Problem, 'number'>[] = [
  {
    id: 'two-sum',
    kind: 'code',
    title: 'Two Sum',
    difficulty: 'Easy',
    category: 'Hash Maps & Sets',
    topic: 'Arrays / Hash map',
    description:
      'Given a list of integers `nums` and an integer `target`, return the indices `[i, j]` (i < j) of the two numbers that add up to `target`. Exactly one solution exists.',
    examples: 'two_sum([2, 7, 11, 15], 9)  ->  [0, 1]',
    fn: { js: 'twoSum', py: 'two_sum' },
    params: ['nums', 'target'],
    starter: {
      js: 'function twoSum(nums, target) {\n  // write your code here\n  \n}\n',
      py: 'def two_sum(nums, target):\n    # write your code here\n    pass\n',
    },
    tests: [
      { input: [[2, 7, 11, 15], 9], expected: [0, 1] },
      { input: [[3, 2, 4], 6], expected: [1, 2] },
      { input: [[3, 3], 6], expected: [0, 1] },
      { input: [[-1, -2, -3, -4, -5], -8], expected: [2, 4] },
    ],
  },
  {
    id: 'reverse-string',
    kind: 'code',
    title: 'Reverse a String',
    difficulty: 'Easy',
    category: 'Strings',
    topic: 'Strings',
    description: 'Return the string `s` reversed.',
    examples: 'reverse_string("hello")  ->  "olleh"',
    fn: { js: 'reverseString', py: 'reverse_string' },
    params: ['s'],
    starter: {
      js: 'function reverseString(s) {\n  // write your code here\n  \n}\n',
      py: 'def reverse_string(s):\n    # write your code here\n    pass\n',
    },
    tests: [
      { input: ['hello'], expected: 'olleh' },
      { input: [''], expected: '' },
      { input: ['Journal'], expected: 'lanruoJ' },
      { input: ['a'], expected: 'a' },
    ],
    solutionPy: 'def reverse_string(s):\n    return s[::-1]',
  },
  {
    id: 'fizzbuzz',
    kind: 'code',
    title: 'FizzBuzz',
    difficulty: 'Easy',
    category: 'Python Basics',
    topic: 'Loops / Conditions',
    description:
      'Return a list of strings for numbers 1..n: "Fizz" for multiples of 3, "Buzz" for multiples of 5, "FizzBuzz" for both, otherwise the number as a string.',
    examples: 'fizz_buzz(5)  ->  ["1", "2", "Fizz", "4", "Buzz"]',
    fn: { js: 'fizzBuzz', py: 'fizz_buzz' },
    params: ['n'],
    starter: {
      js: 'function fizzBuzz(n) {\n  // write your code here\n  \n}\n',
      py: 'def fizz_buzz(n):\n    # write your code here\n    pass\n',
    },
    tests: [
      { input: [5], expected: fizz(5) },
      { input: [15], expected: fizz(15) },
      { input: [1], expected: fizz(1) },
      { input: [30], expected: fizz(30) },
    ],
    solutionPy: 'def fizz_buzz(n):\n    out = []\n    for i in range(1, n + 1):\n        if i % 15 == 0:\n            out.append("FizzBuzz")\n        elif i % 3 == 0:\n            out.append("Fizz")\n        elif i % 5 == 0:\n            out.append("Buzz")\n        else:\n            out.append(str(i))\n    return out',
  },
  {
    id: 'valid-palindrome',
    kind: 'code',
    title: 'Valid Palindrome',
    difficulty: 'Easy',
    category: 'Strings',
    topic: 'Strings / Two pointers',
    description:
      'Return `true` if `s` is a palindrome after lowercasing it and removing every non-alphanumeric character.',
    examples: 'is_palindrome("A man, a plan, a canal: Panama")  ->  true',
    fn: { js: 'isPalindrome', py: 'is_palindrome' },
    params: ['s'],
    starter: {
      js: 'function isPalindrome(s) {\n  // write your code here\n  \n}\n',
      py: 'def is_palindrome(s):\n    # write your code here\n    pass\n',
    },
    tests: [
      { input: ['A man, a plan, a canal: Panama'], expected: true },
      { input: ['race a car'], expected: false },
      { input: [''], expected: true },
      { input: ['No lemon, no melon'], expected: true },
    ],
  },
  {
    id: 'remove-duplicates',
    kind: 'code',
    title: 'Remove Duplicates (keep order)',
    difficulty: 'Easy',
    category: 'Lists & Arrays',
    topic: 'Lists / Sets (data cleaning)',
    description:
      'Return a new list with duplicate values removed, keeping the first occurrence of each value in its original order.',
    examples: 'remove_duplicates([1, 2, 2, 3, 1])  ->  [1, 2, 3]',
    fn: { js: 'removeDuplicates', py: 'remove_duplicates' },
    params: ['items'],
    starter: {
      js: 'function removeDuplicates(items) {\n  // write your code here\n  \n}\n',
      py: 'def remove_duplicates(items):\n    # write your code here\n    pass\n',
    },
    tests: [
      { input: [[1, 2, 2, 3, 1]], expected: [1, 2, 3] },
      { input: [['a', 'b', 'a']], expected: ['a', 'b'] },
      { input: [[]], expected: [] },
      { input: [[5, 5, 5, 5]], expected: [5] },
    ],
    solutionPy: 'def remove_duplicates(items):\n    seen = set()\n    out = []\n    for x in items:\n        if x not in seen:\n            seen.add(x)\n            out.append(x)\n    return out',
  },
  {
    id: 'max-subarray',
    kind: 'code',
    title: 'Maximum Subarray',
    difficulty: 'Medium',
    category: 'Dynamic Programming',
    topic: 'Arrays / Dynamic programming',
    description:
      'Find the contiguous subarray (at least one element) with the largest sum and return that sum. Try the O(n) Kadane approach.',
    examples: 'max_subarray([-2, 1, -3, 4, -1, 2, 1, -5, 4])  ->  6',
    fn: { js: 'maxSubarray', py: 'max_subarray' },
    params: ['nums'],
    starter: {
      js: 'function maxSubarray(nums) {\n  // write your code here\n  \n}\n',
      py: 'def max_subarray(nums):\n    # write your code here\n    pass\n',
    },
    tests: [
      { input: [[-2, 1, -3, 4, -1, 2, 1, -5, 4]], expected: 6 },
      { input: [[1]], expected: 1 },
      { input: [[5, 4, -1, 7, 8]], expected: 23 },
      { input: [[-3, -1, -2]], expected: -1 },
    ],
    solutionPy: 'def max_subarray(nums):\n    best = cur = nums[0]\n    for x in nums[1:]:\n        cur = max(x, cur + x)\n        best = max(best, cur)\n    return best',
  },
];

interface RawPythonProblem {
  id: string;
  title: string;
  difficulty: Difficulty;
  category: Category;
  topic: string;
  description: string;
  examples: string;
  fn: string;
  jsFn?: string | null;
  params?: string[];
  starter: string;
  jsStarter?: string | null;
  solutionPy?: string;
  tests: TestCase[];
}

interface RawSqlProblem {
  id: string;
  title: string;
  difficulty: Difficulty;
  category: SqlCategory;
  topic: string;
  description: string;
  orderMatters: boolean;
  hint?: string;
  starterSql: string;
  tables: SqlTable[];
  tests: SqlTestCase[];
}

interface RawCompanyProblem extends RawPythonProblem {
  jsFn?: string | null;
  jsStarter?: string | null;
  companies?: CompanyId[];
  pattern?: CompanyPattern;
  solutionPy?: string;
  sheets?: StudySheetId[];
  externalUrl?: string | null;
}

const EXTRA_COMPANY_TAGS: Record<string, { companies: CompanyId[]; pattern?: CompanyPattern }> = {
  'two-sum': { companies: ['google', 'amazon', 'meta', 'microsoft', 'stripe'], pattern: 'Hash Map & Prefix Sum' },
  'max-subarray': { companies: ['amazon', 'google', 'microsoft'], pattern: 'Dynamic Programming & Recursion' },
  'valid-palindrome': { companies: ['meta', 'microsoft'], pattern: 'Two Pointers & Sliding Window' },
  'stk-daily-temperatures': { companies: ['meta', 'amazon', 'google'], pattern: 'Monotonic Stack & Queue' },
  'stk-largest-rectangle-histogram': { companies: ['amazon', 'google', 'microsoft'], pattern: 'Monotonic Stack & Queue' },
  'dp-word-break': { companies: ['amazon', 'meta', 'google'], pattern: 'Dynamic Programming & Recursion' },
  'srt-min-meeting-rooms': { companies: ['uber', 'amazon', 'google', 'meta'], pattern: 'Intervals & Sorting' },
  'srt-split-array-largest-sum': { companies: ['google', 'snowflake-databricks'], pattern: 'Binary Search & Partitions' },
  'ptr-minimum-size-subarray-sum': { companies: ['google', 'meta'], pattern: 'Two Pointers & Sliding Window' },
  'map-subarrays-k-distinct': { companies: ['amazon', 'uber'], pattern: 'Two Pointers & Sliding Window' },
  'de-moving-sum': { companies: ['snowflake-databricks', 'netflix'], pattern: 'Data Pipelines & Parsing' },
};

const blueprintCompaniesByProblem = new Map<string, Set<CompanyId>>();
const addTag = (id: string, companyId: CompanyId) => {
  let set = blueprintCompaniesByProblem.get(id);
  if (!set) {
    set = new Set<CompanyId>();
    blueprintCompaniesByProblem.set(id, set);
  }
  set.add(companyId);
};
for (const c of COMPANY_BLUEPRINTS) {
  for (const r of c.roles) {
    for (const pr of r.problems) addTag(pr.id, c.id);
    for (const ext of r.externalQuestions) {
      if (ext.portalProblemId) addTag(ext.portalProblemId, c.id);
    }
  }
}
for (const [pid, meta] of Object.entries(EXTRA_COMPANY_TAGS)) {
  for (const cid of meta.companies) addTag(pid, cid);
}

function inferPatternForProblem(p: Omit<Problem, 'number'>): CompanyPattern {
  const explicit = EXTRA_COMPANY_TAGS[p.id]?.pattern;
  if (explicit) return explicit;
  if (p.pattern) return p.pattern;
  const hay = `${p.title} ${p.topic} ${p.category}`.toLowerCase();
  if (p.kind === 'sql') return 'SQL Windows, CTEs & CDC';
  if (/lru|rate limit|cache|time-based|snapshot|ring|design/.test(hay)) return 'Design, Rate Limiting & Cache';
  if (/interval|merge k|meeting/.test(hay)) return 'Intervals & Sorting';
  if (/island|bfs|dfs|topological|graph|flight|bus|course/.test(hay)) return 'Graphs & Topological Sort';
  if (/kth|top k|median|closest|scheduler/.test(hay)) return 'Heap & Top-K Streaming';
  if (/sliding|two pointer|window|palindrome|anagram|duplicate/.test(hay)) return 'Two Pointers & Sliding Window';
  if (/stack|queue|parenthes|histogram|temperature|decode/.test(hay)) return 'Monotonic Stack & Queue';
  if (/binary search|rotated|split array|capacity|eating/.test(hay)) return 'Binary Search & Partitions';
  if (/dp|dynamic|stair|robber|coin|edit distance|subarray|jump|subset|permut/.test(hay)) {
    return 'Dynamic Programming & Recursion';
  }
  if (p.category === 'Data Engineering' || /cdc|log|csv|parse|json|session/.test(hay)) {
    return 'Data Pipelines & Parsing';
  }
  if (p.category === 'Hash Maps & Sets' || p.category === 'Strings') return 'Hash Map & Prefix Sum';
  if (p.category === 'Sorting & Searching') return 'Intervals & Sorting';
  return 'Data Pipelines & Parsing';
}

const generatedCompanyProblems: Omit<Problem, 'number'>[] = (rawCompanyProblems as RawCompanyProblem[]).map((p) => ({
  id: p.id,
  kind: 'code',
  title: p.title,
  difficulty: p.difficulty,
  category: p.category,
  topic: p.topic,
  companies: p.companies,
  pattern: p.pattern,
  description: p.description,
  examples: p.examples,
  fn: { py: p.fn, js: p.jsFn ?? undefined },
  params: p.params,
  starter: { py: p.starter, js: p.jsStarter ?? undefined },
  tests: p.tests,
  solutionPy: p.solutionPy || undefined,
}));

// Adapted DSA practice bank (includes runnable solutions under CC BY-SA 4.0 from doocs/leetcode where applicable)
const importedDsaBank: Omit<Problem, 'number'>[] = (rawImportedDsaProblems as RawCompanyProblem[]).map((p) => ({
  id: p.id,
  kind: 'code',
  title: p.title,
  difficulty: p.difficulty,
  category: p.category,
  topic: p.topic,
  companies: p.companies,
  pattern: p.pattern,
  description: p.description,
  examples: p.examples,
  fn: { py: p.fn, js: p.jsFn ?? undefined },
  params: p.params,
  starter: { py: p.starter, js: p.jsStarter ?? undefined },
  tests: p.tests,
  solutionPy: p.solutionPy || undefined,
  sheets: p.sheets && p.sheets.length > 0 ? p.sheets : undefined,
  externalUrl: p.externalUrl ?? undefined,
}));

const mapRawCode = (rows: RawPythonProblem[]): Omit<Problem, 'number'>[] =>
  rows.map((p) => ({
    id: p.id,
    kind: 'code',
    title: p.title,
    difficulty: p.difficulty,
    category: p.category,
    topic: p.topic,
    description: p.description,
    examples: p.examples,
    fn: { py: p.fn, js: p.jsFn ?? undefined },
    params: p.params,
    starter: { py: p.starter, js: p.jsStarter ?? undefined },
    tests: p.tests,
    solutionPy: p.solutionPy || undefined,
  }));

const mapRawSql = (rows: RawSqlProblem[]): Omit<Problem, 'number'>[] =>
  rows.map((p) => ({
    id: p.id,
    kind: 'sql',
    title: p.title,
    difficulty: p.difficulty,
    category: p.category,
    topic: p.topic,
    description: p.description,
    examples: p.tests[0]?.expectedColumns.join(', ') ?? '',
    fn: { py: '' },
    starter: { py: '' },
    tests: [],
    orderMatters: p.orderMatters,
    hint: p.hint,
    starterSql: p.starterSql,
    tables: p.tables ?? p.tests[0]?.tables ?? [],
    sqlTests: p.tests,
  }));

const generatedPython = mapRawCode(rawPythonProblems as RawPythonProblem[]);
const expandedCode = mapRawCode(rawExpandedCodeProblems as RawPythonProblem[]);
const generatedSql = mapRawSql(rawSqlProblems as RawSqlProblem[]);
const expandedSql = mapRawSql(expandedSqlProblems as RawSqlProblem[]);

export const problems: Problem[] = [
  ...classic,
  ...generatedCompanyProblems,
  ...importedDsaBank,
  ...generatedPython,
  ...expandedCode,
  ...generatedSql,
  ...expandedSql,
].map((p, index) => {
  const merged = new Set<CompanyId>(p.companies ?? []);
  for (const cid of blueprintCompaniesByProblem.get(p.id) ?? []) merged.add(cid);
  for (const cid of COLLIDING_COMPANIES[p.id] ?? []) merged.add(cid);
  const companies = merged.size > 0 ? Array.from(merged) : undefined;
  const sheets = p.sheets ?? SHEET_TAGS_BY_ID[p.id];
  const solutionPy = p.solutionPy ?? COLLIDING_SOLUTIONS[p.id];
  return {
    ...p,
    companies,
    sheets,
    solutionPy,
    pattern: inferPatternForProblem(p),
    number: index + 1,
  };
});

export const companyTaggedProblems = problems.filter((p) => Boolean(p.companies && p.companies.length > 0));
export const pythonProblems = problems.filter((p) => p.kind === 'code');
export const sqlProblems = problems.filter((p) => p.kind === 'sql');
