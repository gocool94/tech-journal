import type { LearnTopic } from '../../sharedPractices';
import { phase1to4Lessons } from './phase1to4';
import { phase5to7Lessons } from './phase5to7';
import { phase8to9Lessons } from './phase8to9';
import { phase10Lessons } from './phase10';
import { phase11Lessons } from './phase11';
import { phase12to13Lessons } from './phase12to13';

export const dsa105Track: LearnTopic = {
  slug: 'python-dsa-105',
  domain: 'DSA & Algorithms',
  title: '105 Days of Python DSA',
  level: 'Beginner',
  blurb:
    'Complete 105-day Python Data Structures & Algorithms pathway across 13 structured phases: daily 30-minute video lessons, worked blueprints, runnable in-browser coding checkpoints, inline mini-quizzes, and LeetCode/GFG/SPOJ/Codeforces practice.',
  outcomes: [
    'Build rock-solid foundations from Python basics, Big-O, Two Pointers, Sliding Window, and Sorting',
    'Master Linked Lists, Stacks, Queues, Trees, Heaps, Graphs, Backtracking, and Dynamic Programming',
    'Conquer Greedy & Advanced topics (Bitmask DP, Sweep Line, Mo’s, Sqrt Decomposition, HLD, Centroids) with 105 hands-on problems & checkpoints',
  ],
  lessons: [
    ...phase1to4Lessons,
    ...phase5to7Lessons,
    ...phase8to9Lessons,
    ...phase10Lessons,
    ...phase11Lessons,
    ...phase12to13Lessons,
  ],
};
