import rawPythonProblems from './pythonProblems.json';
import rawSqlProblems from './sqlProblems.json';
import type { SqlTable, SqlTestCase } from '../lib/sqlRunner';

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
  description: string;
  examples: string;
  fn: { js?: string; py: string };
  params?: string[];
  starter: { js?: string; py: string };
  tests: TestCase[];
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
  params?: string[];
  starter: string;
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

const generatedPython: Omit<Problem, 'number'>[] = (rawPythonProblems as RawPythonProblem[]).map((p) => ({
  id: p.id,
  kind: 'code',
  title: p.title,
  difficulty: p.difficulty,
  category: p.category,
  topic: p.topic,
  description: p.description,
  examples: p.examples,
  fn: { py: p.fn },
  params: p.params,
  starter: { py: p.starter },
  tests: p.tests,
}));

const generatedSql: Omit<Problem, 'number'>[] = (rawSqlProblems as RawSqlProblem[]).map((p) => ({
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

export const problems: Problem[] = [...classic, ...generatedPython, ...generatedSql].map((p, index) => ({
  ...p,
  number: index + 1,
}));

export const pythonProblems = problems.filter((p) => p.kind === 'code');
export const sqlProblems = problems.filter((p) => p.kind === 'sql');
