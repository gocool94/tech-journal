export type CompanyId =
  | 'google'
  | 'amazon'
  | 'meta'
  | 'microsoft'
  | 'uber'
  | 'stripe'
  | 'netflix'
  | 'snowflake-databricks'
  | 'ai-labs';

export type RoleCategory =
  | 'Software Engineer'
  | 'Data Engineer'
  | 'AI / ML Engineer'
  | 'Backend & Distributed';

export interface PayScaleBand {
  level: string;
  titleExample: string;
  indiaComp: string;
  usComp: string;
  breakdown: string;
}

export interface CourseLessonRef {
  topicSlug: string;
  lessonId: string;
  title: string;
  courseLabel: string;
  focusTag: string;
}

export interface DsaDayRef {
  lessonId: string;
  dayNumber: number;
  title: string;
  pattern: string;
  tier: 'Basic' | 'Intermediate' | 'Advanced';
}

export interface HldModule {
  id: string;
  title: string;
  scaleTarget: string;
  prompt: string;
  keyComponents: string[];
  tradeoffs: string;
  lessonRef?: { topicSlug: string; lessonId: string; label: string };
}

export interface LldModule {
  id: string;
  title: string;
  prompt: string;
  patterns: string[];
  coreClasses: string[];
  edgeCases: string;
  lessonRef?: { topicSlug: string; lessonId: string; label: string };
}

export interface ProblemRef {
  id: string;
  whyAsked: string;
}

export interface ExternalLeetCodeQuestion {
  number: number;
  title: string;
  slug: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  pattern: string;
  frequency: 'Very High' | 'High' | 'Medium';
  hint: string;
  portalProblemId?: string;
}

export interface BehavioralPromptItem {
  prompt: string;
  signal: string;
  frameworkHint: string;
}

export interface MockCheckpoint {
  kind: 'quiz' | 'cert';
  slug: string;
  label: string;
  mode?: 'practice' | 'proctored';
}

export interface RolePrepPath {
  roleKey: string;
  roleCategory: RoleCategory;
  roleTitle: string;
  targetLevel: string;
  estimatedWeeks: number;
  summary: string;
  interviewFormat: string[];
  foundationLessons: CourseLessonRef[];
  courseLessons: CourseLessonRef[];
  dsaDays: DsaDayRef[];
  hldModules: HldModule[];
  lldModules: LldModule[];
  problems: ProblemRef[];
  externalQuestions: ExternalLeetCodeQuestion[];
  mocks: MockCheckpoint[];
  behavioralPrompts: BehavioralPromptItem[];
}

export interface CompanyBlueprint {
  id: CompanyId;
  name: string;
  shortTag: string;
  headquarters: string;
  oaPlatform: string;
  gradient: string;
  description: string;
  barSummary: string;
  campusTips: string[];
  payScales: PayScaleBand[];
  signalWeights: { label: string; pct: number }[];
  rounds: { name: string; duration: string; focus: string }[];
  cultureTitle: string;
  culturePrinciples: string[];
  roles: RolePrepPath[];
}

export const ROLE_CATEGORIES: readonly ('All Roles' | RoleCategory)[] = [
  'All Roles',
  'Software Engineer',
  'Data Engineer',
  'AI / ML Engineer',
  'Backend & Distributed',
];

const CORE_SWE_FOUNDATIONS: CourseLessonRef[] = [
  { topicSlug: 'python-dsa-105', lessonId: 'dsa-day-1', title: 'Day 1 · Python Variables, Types & Operators', courseLabel: 'DSA Basics', focusTag: 'Step 0 · Start Here' },
  { topicSlug: 'python-dsa-105', lessonId: 'dsa-day-2', title: 'Day 2 · Control Flow, Loops & Conditionals', courseLabel: 'DSA Basics', focusTag: 'Syntax' },
  { topicSlug: 'python-dsa-105', lessonId: 'dsa-day-3', title: 'Day 3 · Functions & Recursion Foundations', courseLabel: 'DSA Basics', focusTag: 'Recursion' },
  { topicSlug: 'python-dsa-105', lessonId: 'dsa-day-4', title: 'Day 4 · Strings & String Manipulation', courseLabel: 'DSA Basics', focusTag: 'Strings' },
  { topicSlug: 'python-dsa-105', lessonId: 'dsa-day-5', title: 'Day 5 · Lists, Tuples, Sets & Dictionaries', courseLabel: 'DSA Basics', focusTag: 'Containers' },
  { topicSlug: 'python-dsa-105', lessonId: 'dsa-day-6', title: 'Day 6 · Time & Space Complexity (Big-O)', courseLabel: 'DSA Basics', focusTag: 'Complexity' },
  { topicSlug: 'git-github', lessonId: 'git-github-lesson-1', title: 'Git & GitHub Version Control Workflow', courseLabel: 'Git & GitHub', focusTag: 'Dev Tooling' },
  { topicSlug: 'linux', lessonId: 'linux-lesson-1', title: 'Linux Shell, Processes & Permissions', courseLabel: 'Linux', focusTag: 'CS Core' },
  { topicSlug: 'sql', lessonId: 'sql-lesson-1', title: 'SQL Fundamentals & Relational Queries', courseLabel: 'SQL Mastery', focusTag: 'Databases' },
];

const CORE_DATA_FOUNDATIONS: CourseLessonRef[] = [
  { topicSlug: 'python-dsa-105', lessonId: 'dsa-day-1', title: 'Day 1 · Python Basics & Data Types', courseLabel: 'Python Basics', focusTag: 'Step 0' },
  { topicSlug: 'python-dsa-105', lessonId: 'dsa-day-5', title: 'Day 5 · Lists, Sets & Dictionaries in Python', courseLabel: 'Python Basics', focusTag: 'Collections' },
  { topicSlug: 'python-dsa-105', lessonId: 'dsa-day-6', title: 'Day 6 · Time & Space Complexity (Big-O)', courseLabel: 'DSA Basics', focusTag: 'Complexity' },
  { topicSlug: 'sql', lessonId: 'sql-lesson-1', title: 'SQL Query & Engine Foundations', courseLabel: 'SQL Mastery', focusTag: 'Core SQL' },
  { topicSlug: 'data-modeling', lessonId: 'data-modeling-lesson-1', title: 'Dimensional & Star Schema Foundations', courseLabel: 'Data Modeling', focusTag: 'Schemas' },
  { topicSlug: 'git-github', lessonId: 'git-github-lesson-1', title: 'Git Branching & PR Workflows', courseLabel: 'Git & GitHub', focusTag: 'Dev Tooling' },
];

export const COMPANY_BLUEPRINTS: CompanyBlueprint[] = [
  {
    id: 'google',
    name: 'Google',
    shortTag: 'FAANG · Algorithms, Scale & Googleyness',
    headquarters: 'Mountain View, CA · Bengaluru / Hyderabad',
    oaPlatform: 'Google Online Challenge / Proprietary IDE (no autocomplete)',
    gradient: 'from-[#0f172a] via-[#1a2942] to-[#174ea6]',
    description:
      'Google evaluates engineers on first-principles algorithmic depth, clean modular code written without heavy IDE assistance, distributed scalability (Search, YouTube, Spanner, MapReduce), and collaborative "Googleyness". For college students, strong graph/DP fluency and crisp verbal complexity analysis are the primary differentiators.',
    barSummary:
      'Expect 1–2 phone/OA screens followed by 4–5 onsite rounds: 3 DSA coding rounds (Trees, Graphs, DP, Sliding Window, Tries), 1 System Design round (L4+ or New Grad architecture discussion), and 1 Googleyness & Leadership round.',
    campusTips: [
      'Apply early via STEP Internship (2nd year), SWE Intern (3rd year), or University Grad L3 (4th year) with a 1-page impact-quantified resume.',
      'Google interviews often run inside a barebones text doc—practice coding cleanly without relying on autocomplete or debugger.',
      'Always state brute-force first, optimize Big-O step-by-step, and trace a non-trivial edge case line-by-line.',
    ],
    payScales: [
      { level: 'Intern (College)', titleExample: 'SWE Intern', indiaComp: '₹1.1L – ₹1.4L / mo', usComp: '$8,500 – $10,500 / mo', breakdown: 'Monthly stipend + relocation/housing bonus' },
      { level: 'New Grad / Entry', titleExample: 'L3 (SWE I)', indiaComp: '₹40 – ₹52 LPA', usComp: '$180K – $215K', breakdown: 'Base + 15% target bonus + 4-yr GSU equity' },
      { level: 'Mid-Level', titleExample: 'L4 (SWE II)', indiaComp: '₹65 – ₹95 LPA', usComp: '$265K – $345K', breakdown: 'Higher GSU refreshers + annual bonus' },
      { level: 'Senior', titleExample: 'L5 (Senior SWE)', indiaComp: '₹1.1 Cr – ₹1.6 Cr', usComp: '$380K – $490K', breakdown: 'Heavy equity component + leadership scope' },
    ],
    signalWeights: [
      { label: 'DSA & Optimal Complexity', pct: 45 },
      { label: 'HLD & Distributed Scale', pct: 25 },
      { label: 'LLD & Clean Modular Code', pct: 15 },
      { label: 'Googleyness & Leadership', pct: 15 },
    ],
    rounds: [
      { name: 'Online Assessment / Phone Screen', duration: '45–60 min', focus: '2 OA problems or 1–2 live Graph/Tree/String problems with follow-up constraints.' },
      { name: 'Onsite Coding Loop (×3)', duration: '45 min ea', focus: 'Medium-to-Hard DSA: BFS/DFS, Dijkstra, Union-Find, DP, Tries, Intervals.' },
      { name: 'System Design (L4+ / Architecture)', duration: '45 min', focus: 'Search Autocomplete, YouTube Streaming, Distributed Lock / Rate Limiter.' },
      { name: 'Googleyness & Leadership', duration: '45 min', focus: 'Ambiguity navigation, ethical judgment, inclusive teamwork, ownership.' },
    ],
    cultureTitle: 'Googleyness & Engineering Signals',
    culturePrinciples: [
      'Clarify ambiguous constraints upfront (input size, duplicates, negative values, UTF-8 vs ASCII).',
      'Think out loud continuously—interviewers grade your thought process, not silent typing.',
      'Accept hints gracefully and incorporate edge-case feedback without defensiveness.',
    ],
    roles: [
      {
        roleKey: 'google-swe',
        roleCategory: 'Software Engineer',
        roleTitle: 'Software Engineer (New Grad L3 – L5)',
        targetLevel: 'Intern / L3 / L4 / L5',
        estimatedWeeks: 12,
        summary: 'Zero-to-offer roadmap for college students and SWEs: Python & Big-O basics → complete DSA patterns → HLD/LLD → 25+ Google-tagged LeetCode & IDE problems.',
        interviewFormat: ['OA / Phone Screen', '3× DSA Coding', 'System Design (HLD/LLD)', 'Googleyness'],
        foundationLessons: CORE_SWE_FOUNDATIONS,
        courseLessons: [
          { topicSlug: 'dsa-python', lessonId: 'dsa-python-lesson-1', title: 'Big-O Complexity & Python Memory Internals', courseLabel: 'DSA Python', focusTag: 'Complexity' },
          { topicSlug: 'dsa-python', lessonId: 'dsa-python-lesson-5', title: 'Stacks & Monotonic Deques for Sliding Windows', courseLabel: 'DSA Python', focusTag: 'Monotonic Stack' },
          { topicSlug: 'dsa-python', lessonId: 'dsa-python-lesson-6', title: 'Binary Search on Monotonic Answer Spaces', courseLabel: 'DSA Python', focusTag: 'Binary Search' },
          { topicSlug: 'dsa-python', lessonId: 'dsa-python-lesson-9', title: 'Priority Queues, Heaps & K-Way Merging', courseLabel: 'DSA Python', focusTag: 'Heaps' },
          { topicSlug: 'dsa-python', lessonId: 'dsa-python-lesson-10', title: 'Graphs: Topological Sort, Dijkstra & Union-Find', courseLabel: 'DSA Python', focusTag: 'Graphs' },
          { topicSlug: 'dsa-python', lessonId: 'dsa-python-lesson-11', title: 'Backtracking & Constraint Search Pruning', courseLabel: 'DSA Python', focusTag: 'Backtracking' },
          { topicSlug: 'dsa-python', lessonId: 'dsa-python-lesson-12', title: 'Dynamic Programming State Transitions', courseLabel: 'DSA Python', focusTag: 'DP Mastery' },
          { topicSlug: 'linux', lessonId: 'linux-lesson-6', title: 'OS Process Management, Signals & Concurrency Primitives', courseLabel: 'Linux & OS', focusTag: 'OS Internals' },
          { topicSlug: 'linux', lessonId: 'linux-lesson-9', title: 'Computer Networks: TCP/IP, DNS, HTTP & Socket Debug', courseLabel: 'Networking', focusTag: 'Networks' },
          { topicSlug: 'linux', lessonId: 'linux-lesson-10', title: 'Virtual Memory, Page Faults & Disk I/O Profiling', courseLabel: 'Linux & OS', focusTag: 'Memory / I/O' },
          { topicSlug: 'sql', lessonId: 'sql-lesson-10', title: 'DBMS Internals: B-Tree Indexes & EXPLAIN ANALYZE', courseLabel: 'DBMS / SQL', focusTag: 'DB Internals' },
          { topicSlug: 'docker-containers', lessonId: 'docker-containers-lesson-1', title: 'Containers vs VMs: Linux Namespaces & Cgroups', courseLabel: 'Containers', focusTag: 'Borg / Runtime' },
          { topicSlug: 'kubernetes', lessonId: 'kubernetes-lesson-1', title: 'Kubernetes Control Plane & Cluster Scheduling', courseLabel: 'Kubernetes', focusTag: 'Orchestration' },
          { topicSlug: 'system-design', lessonId: 'system-design-lesson-1', title: 'Napkin Math: QPS, Storage & Bandwidth (Interactive)', courseLabel: 'System Design', focusTag: 'Estimation' },
          { topicSlug: 'system-design', lessonId: 'system-design-lesson-2', title: 'Load Balancers & Consistent Hashing (Interactive)', courseLabel: 'System Design', focusTag: 'Routing' },
          { topicSlug: 'system-design', lessonId: 'system-design-lesson-3', title: 'CAP Theorem, PACELC & Strong Consistency', courseLabel: 'System Design', focusTag: 'Distributed DB' },
          { topicSlug: 'system-design', lessonId: 'system-design-lesson-4', title: 'Replication, Sharding & Partition Keys', courseLabel: 'System Design', focusTag: 'Sharding' },
          { topicSlug: 'system-design', lessonId: 'system-design-lesson-5', title: 'Horizontal Sharding & Celebrity Hotspot Mitigation', courseLabel: 'System Design', focusTag: 'Hotspots' },
          { topicSlug: 'system-design', lessonId: 'system-design-lesson-6', title: 'Caching Strategies & Stampede Protection', courseLabel: 'System Design', focusTag: 'Caching' },
          { topicSlug: 'system-design', lessonId: 'system-design-lesson-7', title: 'Message Queues, Backpressure & Pub/Sub', courseLabel: 'System Design', focusTag: 'Messaging' },
          { topicSlug: 'system-design', lessonId: 'system-design-lesson-8', title: 'Token Bucket & Sliding Window Rate Limiters', courseLabel: 'System Design', focusTag: 'Rate Limiting' },
          { topicSlug: 'system-design', lessonId: 'system-design-lesson-9', title: 'Real-Time Analytics & Event Ingestion Pipelines', courseLabel: 'System Design', focusTag: 'Streaming' },
          { topicSlug: 'system-design', lessonId: 'system-design-lesson-10', title: 'Distributed Consensus, Raft & Fencing Tokens', courseLabel: 'System Design', focusTag: 'Consensus' },
          { topicSlug: 'system-design', lessonId: 'system-design-lesson-11', title: 'Observability, P99 Latency & Distributed Tracing', courseLabel: 'System Design', focusTag: 'SLO / Tracing' },
          { topicSlug: 'system-design', lessonId: 'system-design-lesson-12', title: 'Multi-Region Active-Active & Disaster Recovery', courseLabel: 'System Design', focusTag: 'Global HA' },
          { topicSlug: 'cloud', lessonId: 'cloud-lesson-1', title: 'Global Cloud Regions, IAM & VPC Topology', courseLabel: 'Cloud Core', focusTag: 'GCP / Cloud' },
          { topicSlug: 'cloud', lessonId: 'cloud-lesson-4', title: 'VPCs, Subnets, NAT & Private Service Connect', courseLabel: 'Cloud Core', focusTag: 'Cloud Net' },
          { topicSlug: 'cloud', lessonId: 'cloud-lesson-10', title: 'OpenTelemetry, Structured Logs & SLI Alerts', courseLabel: 'Cloud Core', focusTag: 'SRE / Obs' },
          { topicSlug: 'git-github', lessonId: 'git-github-lesson-1', title: 'Monorepo Code Reviews & Clean Diffs', courseLabel: 'Git & Reviews', focusTag: 'Engineering Hygiene' },
          { topicSlug: 'interview', lessonId: 'interview-lesson-3', title: 'Python Coding Rounds: Edge Cases & Dry Runs', courseLabel: 'Interview Prep', focusTag: 'Coding Bar' },
          { topicSlug: 'interview', lessonId: 'interview-lesson-1', title: 'Resume Architecture & STAR Storytelling', courseLabel: 'Interview Prep', focusTag: 'Resume + HR' },
        ],
        dsaDays: [
          { lessonId: 'dsa-day-7', dayNumber: 7, title: 'Arrays - Basics & Operations', pattern: 'Arrays', tier: 'Basic' },
          { lessonId: 'dsa-day-8', dayNumber: 8, title: 'Two Pointers Technique', pattern: 'Two Pointers', tier: 'Basic' },
          { lessonId: 'dsa-day-9', dayNumber: 9, title: 'Sliding Window Technique', pattern: 'Sliding Window', tier: 'Basic' },
          { lessonId: 'dsa-day-10', dayNumber: 10, title: 'Prefix Sum & Difference Array', pattern: 'Prefix Sums', tier: 'Basic' },
          { lessonId: 'dsa-day-11', dayNumber: 11, title: 'Linear & Binary Search', pattern: 'Binary Search', tier: 'Basic' },
          { lessonId: 'dsa-day-12', dayNumber: 12, title: 'Binary Search on Answer', pattern: 'Monotonic Search', tier: 'Intermediate' },
          { lessonId: 'dsa-day-15', dayNumber: 15, title: 'Strings & Anagrams', pattern: 'Strings', tier: 'Basic' },
          { lessonId: 'dsa-day-17', dayNumber: 17, title: 'Matrix / 2D Array Traversal', pattern: 'Matrices', tier: 'Basic' },
          { lessonId: 'dsa-day-18', dayNumber: 18, title: 'Matrix Binary Search', pattern: '2D Search', tier: 'Intermediate' },
          { lessonId: 'dsa-day-19', dayNumber: 19, title: 'Hash Maps & Hash Sets', pattern: 'O(1) Lookup', tier: 'Basic' },
          { lessonId: 'dsa-day-20', dayNumber: 20, title: 'Two Sum & Complementary Hashing', pattern: 'Hashing', tier: 'Basic' },
          { lessonId: 'dsa-day-23', dayNumber: 23, title: 'Trie Data Structure', pattern: 'Prefix Tree', tier: 'Intermediate' },
          { lessonId: 'dsa-day-24', dayNumber: 24, title: 'Rabin-Karp & Rolling Hash', pattern: 'String Hashing', tier: 'Intermediate' },
          { lessonId: 'dsa-day-27', dayNumber: 27, title: 'Linked List Reversal Patterns', pattern: 'Pointers', tier: 'Intermediate' },
          { lessonId: 'dsa-day-28', dayNumber: 28, title: 'Cycle Detection (Fast & Slow Pointers)', pattern: 'Linked List', tier: 'Intermediate' },
          { lessonId: 'dsa-day-31', dayNumber: 31, title: 'Stack Applications - Infix/Postfix', pattern: 'Expression Parsing', tier: 'Intermediate' },
          { lessonId: 'dsa-day-32', dayNumber: 32, title: 'Monotonic Stack', pattern: 'Nearest Greater', tier: 'Intermediate' },
          { lessonId: 'dsa-day-34', dayNumber: 34, title: 'Queue Applications - Sliding Window', pattern: 'Monotonic Deque', tier: 'Intermediate' },
          { lessonId: 'dsa-day-35', dayNumber: 35, title: 'LRU Cache Design', pattern: 'Hash + DLL', tier: 'Intermediate' },
          { lessonId: 'dsa-day-38', dayNumber: 38, title: 'Binary Tree - BFS Level Order', pattern: 'Tree BFS', tier: 'Intermediate' },
          { lessonId: 'dsa-day-39', dayNumber: 39, title: 'Binary Search Tree - Operations', pattern: 'BST Invariant', tier: 'Intermediate' },
          { lessonId: 'dsa-day-41', dayNumber: 41, title: 'Lowest Common Ancestor', pattern: 'Tree Recursion', tier: 'Intermediate' },
          { lessonId: 'dsa-day-42', dayNumber: 42, title: 'Balanced Binary Trees & AVL Rotations', pattern: 'Tree Balance', tier: 'Intermediate' },
          { lessonId: 'dsa-day-43', dayNumber: 43, title: 'Segment Tree', pattern: 'Range Queries', tier: 'Advanced' },
          { lessonId: 'dsa-day-44', dayNumber: 44, title: 'Fenwick Tree (Binary Indexed Tree)', pattern: 'Dynamic Prefix Sum', tier: 'Advanced' },
          { lessonId: 'dsa-day-45', dayNumber: 45, title: 'Tree Serialization & Deserialization', pattern: 'Codec', tier: 'Advanced' },
          { lessonId: 'dsa-day-47', dayNumber: 47, title: 'Priority Queue & Heapify', pattern: 'Heap Core', tier: 'Intermediate' },
          { lessonId: 'dsa-day-48', dayNumber: 48, title: 'Kth Largest & Top-K Streaming Patterns', pattern: 'Top-K Heap', tier: 'Intermediate' },
          { lessonId: 'dsa-day-49', dayNumber: 49, title: 'Merge K Sorted Lists/Arrays', pattern: 'Min-Heap', tier: 'Intermediate' },
          { lessonId: 'dsa-day-51', dayNumber: 51, title: 'Graph BFS Traversal', pattern: 'Shortest Unweighted', tier: 'Intermediate' },
          { lessonId: 'dsa-day-52', dayNumber: 52, title: 'Graph DFS Traversal', pattern: 'Connected Components', tier: 'Intermediate' },
          { lessonId: 'dsa-day-53', dayNumber: 53, title: "Topological Sort (Kahn's)", pattern: 'DAG Ordering', tier: 'Advanced' },
          { lessonId: 'dsa-day-54', dayNumber: 54, title: 'Cycle Detection in Graphs', pattern: '3-Color DFS / DSU', tier: 'Advanced' },
          { lessonId: 'dsa-day-55', dayNumber: 55, title: 'Union Find (Disjoint Set)', pattern: 'Connectivity', tier: 'Advanced' },
          { lessonId: 'dsa-day-58', dayNumber: 58, title: "Shortest Path - Dijkstra's", pattern: 'Weighted Graph', tier: 'Advanced' },
          { lessonId: 'dsa-day-59', dayNumber: 59, title: 'Bellman-Ford & Negative Weight Cycles', pattern: 'Shortest Path', tier: 'Advanced' },
          { lessonId: 'dsa-day-60', dayNumber: 60, title: 'Floyd-Warshall All-Pairs Shortest Path', pattern: 'APSP Matrix DP', tier: 'Advanced' },
          { lessonId: 'dsa-day-61', dayNumber: 61, title: 'Strongly Connected Components (Kosaraju/Tarjan)', pattern: 'SCC Graphs', tier: 'Advanced' },
          { lessonId: 'dsa-day-62', dayNumber: 62, title: 'Bridges & Articulation Points', pattern: 'Network Vulnerability', tier: 'Advanced' },
          { lessonId: 'dsa-day-64', dayNumber: 64, title: 'Backtracking - N-Queens & Search', pattern: 'Constraint Search', tier: 'Advanced' },
          { lessonId: 'dsa-day-65', dayNumber: 65, title: 'Backtracking - Sudoku Solver', pattern: 'Bitmask Backtrack', tier: 'Advanced' },
          { lessonId: 'dsa-day-67', dayNumber: 67, title: 'Permutations & Subsets Decision Trees', pattern: 'Combinatorics', tier: 'Intermediate' },
          { lessonId: 'dsa-day-68', dayNumber: 68, title: 'Backtracking - Combination Sum', pattern: 'State Pruning', tier: 'Intermediate' },
          { lessonId: 'dsa-day-69', dayNumber: 69, title: 'Backtracking - Word Search', pattern: 'Grid DFS Backtrack', tier: 'Intermediate' },
          { lessonId: 'dsa-day-73', dayNumber: 73, title: 'DP Intro: Memoization vs Tabulation', pattern: 'DP Foundations', tier: 'Intermediate' },
          { lessonId: 'dsa-day-76', dayNumber: 76, title: 'DP - 0/1 Knapsack', pattern: 'Dynamic Programming', tier: 'Advanced' },
          { lessonId: 'dsa-day-77', dayNumber: 77, title: 'DP - Unbounded Knapsack & Partitioning', pattern: 'Knapsack DP', tier: 'Advanced' },
          { lessonId: 'dsa-day-78', dayNumber: 78, title: 'DP - Coin Change (Minimum Coins)', pattern: 'Unbounded DP', tier: 'Intermediate' },
          { lessonId: 'dsa-day-79', dayNumber: 79, title: 'DP - Longest Common Subsequence', pattern: '2D Alignment DP', tier: 'Intermediate' },
          { lessonId: 'dsa-day-80', dayNumber: 80, title: 'DP - Longest Increasing Subsequence', pattern: 'Patience Binary Search', tier: 'Advanced' },
          { lessonId: 'dsa-day-81', dayNumber: 81, title: 'DP - Edit Distance', pattern: '2D String DP', tier: 'Advanced' },
          { lessonId: 'dsa-day-83', dayNumber: 83, title: 'DP - Palindromic Substrings & Expansions', pattern: 'Palindrome DP', tier: 'Intermediate' },
          { lessonId: 'dsa-day-84', dayNumber: 84, title: 'DP - Word Break', pattern: 'Segmentation DP', tier: 'Intermediate' },
          { lessonId: 'dsa-day-88', dayNumber: 88, title: 'DP - DP on Trees', pattern: 'Tree DP', tier: 'Advanced' },
          { lessonId: 'dsa-day-89', dayNumber: 89, title: 'DP - DP on Graphs', pattern: 'DAG / Path DP', tier: 'Advanced' },
          { lessonId: 'dsa-day-90', dayNumber: 90, title: 'Bitmask DP & Traveling Salesman', pattern: 'State Compression', tier: 'Advanced' },
          { lessonId: 'dsa-day-92', dayNumber: 92, title: 'Greedy - Interval Scheduling', pattern: 'Intervals', tier: 'Intermediate' },
          { lessonId: 'dsa-day-93', dayNumber: 93, title: 'Greedy - Huffman Coding (Interactive)', pattern: 'Heap Greedy', tier: 'Advanced' },
          { lessonId: 'dsa-day-98', dayNumber: 98, title: 'Sweep Line Algorithm & Skyline Events', pattern: 'Geometry / Intervals', tier: 'Advanced' },
          { lessonId: 'dsa-day-101', dayNumber: 101, title: 'Persistent Segment Trees & Versioned State', pattern: 'Immutability', tier: 'Advanced' },
          { lessonId: 'dsa-day-102', dayNumber: 102, title: 'Suffix Array & LCP String Indexing', pattern: 'String Search', tier: 'Advanced' },
        ],
        hldModules: [
          {
            id: 'g-hld-search',
            title: 'Design Google Search Autocomplete (Typeahead)',
            scaleTarget: '100K+ QPS · <50ms p99',
            prompt: 'Serve top-5 prefix suggestions globally with real-time trending queries, typo tolerance, and personalization.',
            keyComponents: ['Sharded Trie Nodes', 'Redis Hot Prefix Cache', 'Streaming Frequency Aggregator', 'Edge CDN'],
            tradeoffs: 'Store top-K precomputed strings inside each Trie node (trades memory for O(L) read speed) vs traversing subtree on every keystroke.',
            lessonRef: { topicSlug: 'system-design', lessonId: 'system-design-lesson-6', label: 'Caching & Stampede Protection' },
          },
          {
            id: 'g-hld-youtube',
            title: 'Design YouTube Video Streaming & Transcoding',
            scaleTarget: '1B+ daily views · Multi-PB storage',
            prompt: 'Ingest raw 4K video uploads, transcode into adaptive ABR segments (HLS/DASH), and stream with minimal rebuffering.',
            keyComponents: ['Presigned Chunked Upload', 'DAG Transcode Pipeline', 'Object Store + Global CDN', 'Write-Back View Counter'],
            tradeoffs: 'Pre-transcode popular resolutions eagerly while lazy-transcoding obscure codecs/resolutions for long-tail videos; batch view counters for viral videos vs exact advertiser billing ledger.',
            lessonRef: { topicSlug: 'system-design', lessonId: 'system-design-lesson-1', label: 'Napkin Math Interactive Lab' },
          },
          {
            id: 'g-hld-maps',
            title: 'Design Google Maps Spatial Index & Live Traffic ETA',
            scaleTarget: '10M+ telemetry pings/sec · Global routing',
            prompt: 'Index billions of road segments globally, compute sub-second multi-stop shortest routes, and continuously adjust ETAs from live vehicle GPS pings.',
            keyComponents: ['S2 Geometry / Geohash Cells', 'Contraction Hierarchies', 'Map-Matching Stream', 'Dynamic Edge Weight Cache'],
            tradeoffs: 'Precompute static road graph hierarchies ahead of time while folding live traffic speed deltas dynamically per segment at query time.',
            lessonRef: { topicSlug: 'system-design', lessonId: 'system-design-lesson-2', label: 'Consistent Hashing & Spatial Sharding' },
          },
          {
            id: 'g-hld-spanner',
            title: 'Design Google Cloud Spanner (TrueTime Global RDBMS)',
            scaleTarget: 'Multi-continent ACID · External Consistency',
            prompt: 'Provide horizontally sharded SQL transactions with strict serializability across datacenters without centralized lock bottlenecks.',
            keyComponents: ['Paxos Consensus Groups', 'Two-Phase Commit', 'TrueTime GPS + Atomic Clocks (epsilon)', 'MVCC Timestamps'],
            tradeoffs: 'Under CAP, Spanner picks CP and enforces a tiny commit-wait (2 * epsilon) to guarantee lock-free snapshot reads globally.',
            lessonRef: { topicSlug: 'system-design', lessonId: 'system-design-lesson-3', label: 'CAP, PACELC & Strong Consistency' },
          },
          {
            id: 'g-hld-gdocs',
            title: 'Design Google Docs Real-Time Collaboration',
            scaleTarget: '10M+ concurrent editors · Conflict-free sync',
            prompt: 'Allow multiple users to edit the same document concurrently with sub-100ms cursor sync, offline replay, and full revision history.',
            keyComponents: ['CRDT / OT Engine', 'Sticky WebSocket Servers', 'Append-Only Operation Log', 'Periodic Object Snapshots'],
            tradeoffs: 'Operational Transform requires central server sequencing; CRDTs support peer/offline merges at higher metadata cost.',
            lessonRef: { topicSlug: 'system-design', lessonId: 'system-design-lesson-10', label: 'Consensus & Ordering' },
          },
          {
            id: 'g-hld-crawler',
            title: 'Design a Planetary Web Crawler (Googlebot)',
            scaleTarget: '10B+ pages/month · Politeness & Dedupe',
            prompt: 'Crawl the web respectfully without DDoSing hosts, avoid infinite crawler traps, and deduplicate near-identical HTML into an Inverted Index.',
            keyComponents: ['Priority Frontier Queue', 'Per-Host Politeness Queues', 'Bloom Filter / SimHash Dedupe', 'Distributed DNS Cache'],
            tradeoffs: 'Separate front-queue (priority) from back-queue (one host per queue) to prevent one slow domain from stalling others.',
            lessonRef: { topicSlug: 'system-design', lessonId: 'system-design-lesson-7', label: 'Queues & Backpressure' },
          },
          {
            id: 'g-hld-drive',
            title: 'Design Google Drive / Photos Block Sync Engine',
            scaleTarget: 'Billions of files · Delta byte sync',
            prompt: 'Sync multi-GB files across desktop/mobile cleanly by uploading only mutated 4 MB blocks with instant share link metadata consistency.',
            keyComponents: ['Content-Defined Chunking', 'SHA-256 Dedupe Store', 'Delta Sync Notification Bus', 'Metadata RDBMS'],
            tradeoffs: 'Separating block blob upload/download traffic from small metadata RPCs keeps sync state responsive on mobile networks.',
            lessonRef: { topicSlug: 'system-design', lessonId: 'system-design-lesson-4', label: 'Replication & Partitioning' },
          },
          {
            id: 'g-hld-photos',
            title: 'Design Google Photos Media Indexing & Face Clustering',
            scaleTarget: '4T+ photos/videos · Instant visual search',
            prompt: 'Upload RAW/HEIC media over flaky mobile links, generate perceptual thumbnails, run async ML face/object embeddings, and support shared albums.',
            keyComponents: ['Perceptual Hash Dedupe', 'Async ML Embedding DAG', 'Vector + Metadata Index', 'Tiered Cold Storage'],
            tradeoffs: 'Generate low-res progressive WebP thumbnails synchronously on upload while running heavy CLIP/face clustering asynchronously.',
            lessonRef: { topicSlug: 'system-design', lessonId: 'system-design-lesson-5', label: 'Sharding & Hotspot Avoidance' },
          },
          {
            id: 'g-hld-pubsub',
            title: 'Design Google Cloud Pub/Sub (Global Ordered Fan-Out)',
            scaleTarget: '10M+ msg/sec · At-least-once global delivery',
            prompt: 'Decouple publishers and multi-region subscribers with ordering keys, seek/replay retention, ack deadline leases, and dead-letter topics.',
            keyComponents: ['Regional Forwarder Routers', 'Replicated Log Brokers', 'Ack-Deadline Lease Manager', 'Dead-Letter Sink'],
            tradeoffs: 'Strict global ordering hurts tail availability during zone failovers; shard ordering keys independently so one slow key never stalls peers.',
            lessonRef: { topicSlug: 'system-design', lessonId: 'system-design-lesson-9', label: 'Analytics Ingestion & Messaging' },
          },
          {
            id: 'g-hld-ratelimiter',
            title: 'Design Global Distributed API Rate Limiter',
            scaleTarget: '5M+ checks/sec · <2ms overhead',
            prompt: 'Protect Google Cloud APIs from abusive traffic spikes across dozens of edge POPs without making every request wait on a cross-region Redis roundtrip.',
            keyComponents: ['Edge Local Token Bucket', 'Asynchronous Quota Sync Gossip', 'Sliding Window Redis Lua', 'Consistent Hash Ring'],
            tradeoffs: 'Local batch quota leases give <1ms check latency with slight brief over-admission during splits vs strict synchronous Redis coordination.',
            lessonRef: { topicSlug: 'system-design', lessonId: 'system-design-lesson-8', label: 'Token Bucket & Rate Limiters' },
          },
        ],
        lldModules: [
          {
            id: 'g-lld-ratelimiter',
            title: 'Design a Thread-Safe Rate Limiter Library',
            prompt: 'Implement Token Bucket and Sliding Window Log behind a clean RateLimiter interface supporting per-user quotas.',
            patterns: ['Strategy Pattern', 'Factory', 'Atomic / Lock-Free Guard'],
            coreClasses: ['RateLimiter', 'TokenBucketStrategy', 'SlidingWindowStrategy', 'QuotaConfig'],
            edgeCases: 'Clock skew, burst allowance vs steady refill, thread safety under concurrent allow() calls.',
            lessonRef: { topicSlug: 'system-design', lessonId: 'system-design-lesson-8', label: 'Token Bucket & Rate Limiters' },
          },
          {
            id: 'g-lld-lru',
            title: 'Design an O(1) Generic LRU / LFU Cache with TTL',
            prompt: 'Support get(key), put(key, val, ttl), and deterministic eviction under capacity constraints.',
            patterns: ['Doubly Linked List + HashMap', 'Strategy (EvictionPolicy)', 'ReadWriteLock'],
            coreClasses: ['Cache<K,V>', 'Node<K,V>', 'EvictionPolicy', 'ClockProvider'],
            edgeCases: 'Capacity = 0, updating existing key refreshes recency, lazy vs active TTL expiration without blocking concurrent readers.',
            lessonRef: { topicSlug: 'python-dsa-105', lessonId: 'dsa-day-35', label: 'Day 35 · LRU Cache Design' },
          },
          {
            id: 'g-lld-autocomplete',
            title: 'Design Search Autocomplete System (In-Memory OOP)',
            prompt: 'Record user query sentences with frequencies and return top-3 historical matches sorted by frequency & ASCII.',
            patterns: ['Trie + Min-Heap', 'Comparator'],
            coreClasses: ['AutocompleteSystem', 'TrieNode', 'HotSentenceHeap'],
            edgeCases: 'Empty prefix, tie-breaking lexicographically, incremental character input (# resets sentence), thread-safe trie snapshots.',
            lessonRef: { topicSlug: 'python-dsa-105', lessonId: 'dsa-day-23', label: 'Day 23 · Trie Data Structure' },
          },
          {
            id: 'g-lld-splitwise',
            title: 'Design Splitwise Expense Sharing & Min Cash Flow Engine',
            prompt: 'Split group expenses (`EQUAL`, `EXACT`, `PERCENT`) and compute minimal transactions to settle group balances.',
            patterns: ['Strategy (SplitStrategy)', 'Graph Net-Balance Simplification'],
            coreClasses: ['ExpenseManager', 'SplitStrategy', 'UserBalanceSheet', 'SettlementSolver'],
            edgeCases: 'Penny rounding remainders on uneven splits, negative net balance validation, cycle simplification.',
            lessonRef: { topicSlug: 'interview', lessonId: 'interview-lesson-8', label: 'Clean OOP Interfaces & Entities' },
          },
          {
            id: 'g-lld-elevator',
            title: 'Design a Multi-Car Smart Elevator Dispatch Controller',
            prompt: 'Assign hall/cabin button requests across N elevator shafts minimizing average passenger wait and energy cost.',
            patterns: ['State Pattern', 'Strategy (SCAN/LOOK)', 'Observer'],
            coreClasses: ['ElevatorController', 'ElevatorCar', 'DispatchStrategy', 'DoorState'],
            edgeCases: 'Emergency stop override, overloaded car skipping hall requests, direction reversal at highest requested floor.',
          },
          {
            id: 'g-lld-booking',
            title: 'Design Ticket Booking & Timed Seat Hold Engine',
            prompt: 'Handle concurrent seat selection with temporary reservation TTL locks so two users never double-book the same seat.',
            patterns: ['Optimistic Concurrency / Seat Lock', 'State Pattern'],
            coreClasses: ['BookingService', 'SeatLockManager', 'ShowInventory', 'PaymentWebhook'],
            edgeCases: 'Hold expiry racing with payment confirmation webhook, idempotent retry tokens, deadlock avoidance via sorted seat ID locking.',
          },
          {
            id: 'g-lld-scheduler',
            title: 'Design a Thread-Safe Delayed Task & Cron Scheduler',
            prompt: 'Schedule one-shot delayed runnables and fixed-delay recurring jobs on a bounded worker pool without busy-waiting.',
            patterns: ['Priority Blocking Queue', 'Condition Variable', 'Worker Pool'],
            coreClasses: ['TaskScheduler', 'ScheduledTask', 'WorkerPool', 'RetryBackoffPolicy'],
            edgeCases: 'Graceful shutdown draining queued jobs, earlier task waking sleeping dispatcher thread, handling long-running callbacks.',
            lessonRef: { topicSlug: 'linux', lessonId: 'linux-lesson-6', label: 'Process & Concurrency Primitives' },
          },
          {
            id: 'g-lld-logger',
            title: 'Design an Async Structured Logging & Sink Pipeline',
            prompt: 'Route INFO/WARN/ERROR events concurrently across Console, File Rotation, and Remote HTTP sinks without blocking caller threads.',
            patterns: ['Singleton / Registry', 'Chain of Responsibility', 'Ring Buffer'],
            coreClasses: ['Logger', 'LogAppender', 'SizeRollingFileSink', 'LogFormatter'],
            edgeCases: 'Log drop vs backpressure policy when buffer fills during outage, thread-safe log file rotation, PII field masking.',
          },
          {
            id: 'g-lld-vending',
            title: 'Design a State-Driven Vending Machine & Change Optimizer',
            prompt: 'Handle coin/card insertion, inventory selection, exact-change dispensing via coin inventory DP/greedy, and mid-flow refunds.',
            patterns: ['State Pattern (Idle/HasMoney/Dispense)', 'Chain / Greedy Change'],
            coreClasses: ['VendingMachine', 'MachineState', 'InventoryRack', 'CoinDispenser'],
            edgeCases: 'Insufficient change forcing transaction abort, item jammed mid-dispense recovery, concurrent hardware triggers.',
          },
        ],
        problems: [
          { id: 'two-sum', whyAsked: 'Hash-map O(N) baseline & duplicate handling' },
          { id: 'dp-best-time-stock', whyAsked: 'Single-pass running minimum greedy warmup' },
          { id: 'lst-three-sum', whyAsked: 'Sorted two-pointer duplicate-skipping pattern' },
          { id: 'lst-container-water', whyAsked: 'Greedy two-pointer area proof' },
          { id: 'map-longest-unique-substring', whyAsked: 'Sliding window duplicate char jump (LC #3)' },
          { id: 'str-longest-palindromic-substring', whyAsked: 'Expand-around-center O(N^2) palindrome (LC #5)' },
          { id: 'lst-product-except-self', whyAsked: 'Prefix/suffix product O(1) extra space (LC #238)' },
          { id: 'lst-next-permutation', whyAsked: 'Lexicographic pivot swap & suffix reverse (LC #31)' },
          { id: 'map-group-anagrams', whyAsked: 'Canonical tuple / frequency-key hashing (LC #49)' },
          { id: 'map-longest-consecutive', whyAsked: 'O(N) sequence-start hashset scan (LC #128)' },
          { id: 'lst-max-product-subarray', whyAsked: 'Sign-flipping min/max DP (LC #152)' },
          { id: 'lst-first-missing-positive', whyAsked: 'In-place cyclic sort O(1) space hard (LC #41)' },
          { id: 'stk-valid-parentheses', whyAsked: 'Stack matching warmup' },
          { id: 'stk-daily-temperatures', whyAsked: 'Monotonic decreasing stack temperature/span classic' },
          { id: 'stk-decode-string', whyAsked: 'Nested parser stack/recursion Google favorite' },
          { id: 'str-justify-text', whyAsked: 'Google Docs style edge-heavy text justification (LC #68)' },
          { id: 'co-google-expressive-words', whyAsked: 'Run-length two-pointer string matching (LC #809)' },
          { id: 'mat-rotate-clockwise', whyAsked: 'In-place transpose + row reverse matrix manipulation (LC #48)' },
          { id: 'mat-spiral-order', whyAsked: '4-boundary pointer shrinking matrix traversal (LC #54)' },
          { id: 'mat-set-zeroes', whyAsked: 'O(1) space sentinel markers in matrix (LC #73)' },
          { id: 'mat-number-of-islands', whyAsked: 'Grid DFS/BFS connected components staple' },
          { id: 'co-google-max-area-island', whyAsked: 'Island area accumulation + visited mutation' },
          { id: 'co-google-pacific-atlantic', whyAsked: 'Multi-source reverse ocean boundary BFS/DFS (LC #417)' },
          { id: 'co-google-longest-increasing-path', whyAsked: 'Grid DAG memoized DFS / Kahn topological sort (LC #329)' },
          { id: 'co-course-schedule', whyAsked: 'DAG cycle detection / dependency build order (LC #207)' },
          { id: 'co-dag-execution-order', whyAsked: 'Lexicographic Kahn topological sort (LC #210)' },
          { id: 'co-google-redundant-connection', whyAsked: 'Union-Find cycle detection edge in tree (LC #684)' },
          { id: 'co-google-graph-valid-tree', whyAsked: 'Connectivity & acyclic property check via DSU (LC #261)' },
          { id: 'co-word-ladder-length', whyAsked: 'Shortest transformation state-space BFS (LC #127)' },
          { id: 'co-google-network-delay-time', whyAsked: 'Weighted graph Dijkstra shortest paths (LC #743)' },
          { id: 'co-google-min-cost-connect-points', whyAsked: 'Manhattan distance Minimum Spanning Tree (LC #1584)' },
          { id: 'co-google-alien-dictionary', whyAsked: 'Custom lexicographical graph + topological sort (LC #269)' },
          { id: 'co-google-max-path-quality', whyAsked: 'Budgeted graph backtracking on unique nodes (LC #2065)' },
          { id: 'lst-merge-intervals', whyAsked: 'Calendar & meeting room interval coalescing (LC #56)' },
          { id: 'co-google-insert-interval', whyAsked: 'Sorted interval insertion + boundary merge (LC #57)' },
          { id: 'co-google-non-overlapping-intervals', whyAsked: 'Greedy activity scheduling minimum erasures (LC #435)' },
          { id: 'co-google-interval-intersections', whyAsked: 'Two-pointer interval overlap sweep (LC #986)' },
          { id: 'co-google-my-calendar-ii', whyAsked: 'Google Calendar double vs triple overlap tracking (LC #731)' },
          { id: 'co-google-employee-free-time', whyAsked: 'Merged calendar sweep gaps (LC #759)' },
          { id: 'srt-min-meeting-rooms', whyAsked: 'Min-heap / chronological sweep concurrent rooms (LC #253)' },
          { id: 'co-google-min-meeting-rooms-iii', whyAsked: 'Dual-heap delayed room reservation scheduling (LC #2402)' },
          { id: 'map-lru-cache', whyAsked: 'O(1) data structure design classic (LC #146)' },
          { id: 'srt-search-rotated-array', whyAsked: 'Modified binary search pivot half check (LC #33)' },
          { id: 'co-koko-bananas', whyAsked: 'Binary search on monotonic answer space (LC #875)' },
          { id: 'srt-split-array-largest-sum', whyAsked: 'Google Hard binary search partition capacity (LC #410)' },
          { id: 'str-minimum-window-substring', whyAsked: 'Variable sliding window hard favorite (LC #76)' },
          { id: 'lst-sliding-window-max', whyAsked: 'Monotonic deque O(N) sliding max (LC #239)' },
          { id: 'lst-merge-k-sorted', whyAsked: 'Min-heap K-way merge for distributed logs (LC #23)' },
          { id: 'lst-trapping-rain-water', whyAsked: 'Monotonic stack / two-pointer O(1) space (LC #42)' },
          { id: 'stk-largest-rectangle-histogram', whyAsked: 'Monotonic increasing stack histogram hard (LC #84)' },
          { id: 'rec-subsets', whyAsked: 'Combinatorial power-set decision tree (LC #78)' },
          { id: 'rec-permutations', whyAsked: 'Visited/swap backtracking permutations (LC #46)' },
          { id: 'rec-generate-parentheses', whyAsked: 'Valid bracket state pruning backtracking (LC #22)' },
          { id: 'dp-climbing-stairs', whyAsked: 'O(1)-space Fibonacci DP warmup (LC #70)' },
          { id: 'dp-house-robber', whyAsked: 'Non-adjacent linear recurrence DP (LC #198)' },
          { id: 'dp-decode-ways', whyAsked: '1-digit & 2-digit branching string DP (LC #91)' },
          { id: 'dp-word-break', whyAsked: 'String segmentation DP (LC #139)' },
          { id: 'dp-edit-distance', whyAsked: '2D DP for diff & spell-check engines (LC #72)' },
          { id: 'dp-coin-change-min', whyAsked: 'Unbounded DP state transitions (LC #322)' },
          { id: 'co-google-partition-equal-subset', whyAsked: '0/1 Knapsack boolean subset sum (LC #416)' },
          { id: 'co-google-lcs', whyAsked: '2D string alignment DP (LC #1143)' },
          { id: 'co-google-longest-increasing-subseq', whyAsked: 'O(N log N) patience binary search LIS (LC #300)' },
          { id: 'co-google-burst-balloons', whyAsked: 'Google Hard interval DP classic (LC #312)' },
          { id: 'co-google-distinct-subseq', whyAsked: '2D subsequence counting DP (LC #115)' },
          { id: 'co-google-regex-match', whyAsked: '2D wildcard regex pattern DP hard (LC #10)' },
          { id: 'co-google-dungeon-game', whyAsked: 'Bottom-up reverse grid health DP (LC #174)' },
          { id: 'co-google-stone-game', whyAsked: 'Optimal minimax game-theory interval DP (LC #877)' },
          { id: 'srt-twice-median-two-sorted', whyAsked: 'Binary search partition hard classic (LC #4)' },
        ],
        externalQuestions: [
          { number: 1, title: 'Two Sum', slug: 'two-sum', difficulty: 'Easy', pattern: 'Hash Map', frequency: 'Very High', hint: 'Store num -> index as you scan once.', portalProblemId: 'two-sum' },
          { number: 121, title: 'Best Time to Buy and Sell Stock', slug: 'best-time-to-buy-and-sell-stock', difficulty: 'Easy', pattern: 'Greedy / Kadane', frequency: 'High', hint: 'Track running min_price and max(price - min_price).', portalProblemId: 'dp-best-time-stock' },
          { number: 20, title: 'Valid Parentheses', slug: 'valid-parentheses', difficulty: 'Easy', pattern: 'Stack', frequency: 'High', hint: 'Push closing brackets or match top of stack.', portalProblemId: 'stk-valid-parentheses' },
          { number: 70, title: 'Climbing Stairs', slug: 'climbing-stairs', difficulty: 'Easy', pattern: '1D DP', frequency: 'High', hint: 'Maintain two rolling variables a, b = b, a + b.', portalProblemId: 'dp-climbing-stairs' },
          { number: 3, title: 'Longest Substring Without Repeating Characters', slug: 'longest-substring-without-repeating-characters', difficulty: 'Medium', pattern: 'Sliding Window', frequency: 'Very High', hint: 'Advance left pointer to last_seen[ch] + 1 when repeated.', portalProblemId: 'map-longest-unique-substring' },
          { number: 5, title: 'Longest Palindromic Substring', slug: 'longest-palindromic-substring', difficulty: 'Medium', pattern: 'Expand Around Center', frequency: 'High', hint: 'Expand odd and even centers across every index.', portalProblemId: 'str-longest-palindromic-substring' },
          { number: 15, title: '3Sum', slug: '3sum', difficulty: 'Medium', pattern: 'Two Pointers', frequency: 'High', hint: 'Sort array, fix i, skip duplicate nums[i], run two pointers.', portalProblemId: 'lst-three-sum' },
          { number: 22, title: 'Generate Parentheses', slug: 'generate-parentheses', difficulty: 'Medium', pattern: 'Backtracking', frequency: 'High', hint: 'Add "(" if open < n; add ")" only if close < open.', portalProblemId: 'rec-generate-parentheses' },
          { number: 31, title: 'Next Permutation', slug: 'next-permutation', difficulty: 'Medium', pattern: 'Greedy Permutation', frequency: 'Very High', hint: 'Find rightmost i with nums[i] < nums[i+1], swap with smallest larger right, reverse suffix.', portalProblemId: 'lst-next-permutation' },
          { number: 33, title: 'Search in Rotated Sorted Array', slug: 'search-in-rotated-sorted-array', difficulty: 'Medium', pattern: 'Binary Search', frequency: 'Very High', hint: 'Identify which half [l..mid] or [mid..r] is sorted before narrowing.', portalProblemId: 'srt-search-rotated-array' },
          { number: 46, title: 'Permutations', slug: 'permutations', difficulty: 'Medium', pattern: 'Backtracking', frequency: 'High', hint: 'Swap index i with j >= i or maintain boolean used[].', portalProblemId: 'rec-permutations' },
          { number: 48, title: 'Rotate Image', slug: 'rotate-image', difficulty: 'Medium', pattern: 'Matrix In-Place', frequency: 'High', hint: 'Transpose across main diagonal then reverse every row.', portalProblemId: 'mat-rotate-clockwise' },
          { number: 49, title: 'Group Anagrams', slug: 'group-anagrams', difficulty: 'Medium', pattern: 'Hashing', frequency: 'High', hint: 'Group by 26-char count tuple or sorted word.', portalProblemId: 'map-group-anagrams' },
          { number: 53, title: 'Maximum Subarray', slug: 'maximum-subarray', difficulty: 'Medium', pattern: 'Kadane / DP', frequency: 'High', hint: 'Reset current sum to x whenever cur + x < x.', portalProblemId: 'max-subarray' },
          { number: 54, title: 'Spiral Matrix', slug: 'spiral-matrix', difficulty: 'Medium', pattern: 'Matrix Boundaries', frequency: 'High', hint: 'Walk top, right, bottom, left walls while shrinking bounds.', portalProblemId: 'mat-spiral-order' },
          { number: 56, title: 'Merge Intervals', slug: 'merge-intervals', difficulty: 'Medium', pattern: 'Intervals', frequency: 'Very High', hint: 'Sort by start time and merge if next.start <= last.end.', portalProblemId: 'lst-merge-intervals' },
          { number: 57, title: 'Insert Interval', slug: 'insert-interval', difficulty: 'Medium', pattern: 'Intervals', frequency: 'Very High', hint: 'Emit intervals ending before newStart, merge overlapping, then emit rest.', portalProblemId: 'co-google-insert-interval' },
          { number: 73, title: 'Set Matrix Zeroes', slug: 'set-matrix-zeroes', difficulty: 'Medium', pattern: 'Matrix O(1) Space', frequency: 'High', hint: 'Use row 0 and col 0 as in-place zero flags.', portalProblemId: 'mat-set-zeroes' },
          { number: 78, title: 'Subsets', slug: 'subsets', difficulty: 'Medium', pattern: 'Backtracking', frequency: 'High', hint: 'Include/exclude recursion or bitmask iteration.', portalProblemId: 'rec-subsets' },
          { number: 91, title: 'Decode Ways', slug: 'decode-ways', difficulty: 'Medium', pattern: '1D String DP', frequency: 'High', hint: 'Check single digit != "0" and 2-digit in 10..26.', portalProblemId: 'dp-decode-ways' },
          { number: 128, title: 'Longest Consecutive Sequence', slug: 'longest-consecutive-sequence', difficulty: 'Medium', pattern: 'HashSet O(N)', frequency: 'Very High', hint: 'Only expand sequence upward from x when (x - 1) is not in set.', portalProblemId: 'map-longest-consecutive' },
          { number: 133, title: 'Clone Graph', slug: 'clone-graph', difficulty: 'Medium', pattern: 'Graph DFS + Map', frequency: 'High', hint: 'Map original node -> cloned copy before recursing on neighbors.' },
          { number: 139, title: 'Word Break', slug: 'word-break', difficulty: 'Medium', pattern: 'String Segmentation DP', frequency: 'High', hint: 'dp[i] = any(dp[j] and s[j:i] in wordSet).', portalProblemId: 'dp-word-break' },
          { number: 146, title: 'LRU Cache', slug: 'lru-cache', difficulty: 'Medium', pattern: 'Design (Hash + DLL)', frequency: 'Very High', hint: 'HashMap key -> Node + Doubly Linked List head/tail.', portalProblemId: 'map-lru-cache' },
          { number: 152, title: 'Maximum Product Subarray', slug: 'maximum-product-subarray', difficulty: 'Medium', pattern: 'Min/Max DP', frequency: 'High', hint: 'Track both max_prod and min_prod because negatives invert sign.', portalProblemId: 'lst-max-product-subarray' },
          { number: 198, title: 'House Robber', slug: 'house-robber', difficulty: 'Medium', pattern: '1D DP', frequency: 'High', hint: 'dp[i] = max(dp[i-1], dp[i-2] + nums[i]).', portalProblemId: 'dp-house-robber' },
          { number: 200, title: 'Number of Islands', slug: 'number-of-islands', difficulty: 'Medium', pattern: 'Graph BFS/DFS', frequency: 'Very High', hint: 'Sink visited land cells ("0") during BFS/DFS flood fill.', portalProblemId: 'mat-number-of-islands' },
          { number: 207, title: 'Course Schedule', slug: 'course-schedule', difficulty: 'Medium', pattern: 'Topological Sort', frequency: 'Very High', hint: 'Kahn’s algorithm with indegree == 0 queue; check visited == n.', portalProblemId: 'co-course-schedule' },
          { number: 210, title: 'Course Schedule II', slug: 'course-schedule-ii', difficulty: 'Medium', pattern: 'Topological Sort', frequency: 'High', hint: 'Return topological order array if no cycle exists.', portalProblemId: 'co-dag-execution-order' },
          { number: 238, title: 'Product of Array Except Self', slug: 'product-of-array-except-self', difficulty: 'Medium', pattern: 'Prefix / Suffix', frequency: 'Very High', hint: 'Two passes accumulating left product then right product.', portalProblemId: 'lst-product-except-self' },
          { number: 253, title: 'Meeting Rooms II', slug: 'meeting-rooms-ii', difficulty: 'Medium', pattern: 'Heap / Sweep Line', frequency: 'Very High', hint: 'Sort by start, min-heap of end times tracks active rooms.', portalProblemId: 'srt-min-meeting-rooms' },
          { number: 261, title: 'Graph Valid Tree', slug: 'graph-valid-tree', difficulty: 'Medium', pattern: 'Union-Find', frequency: 'High', hint: 'Valid iff len(edges) == n - 1 and Union-Find finds no cycle.', portalProblemId: 'co-google-graph-valid-tree' },
          { number: 300, title: 'Longest Increasing Subsequence', slug: 'longest-increasing-subsequence', difficulty: 'Medium', pattern: 'DP / Binary Search', frequency: 'Very High', hint: 'Patience sorting tails[] with bisect_left gives O(N log N).', portalProblemId: 'co-google-longest-increasing-subseq' },
          { number: 322, title: 'Coin Change', slug: 'coin-change', difficulty: 'Medium', pattern: 'Unbounded Knapsack DP', frequency: 'High', hint: 'dp[a] = min(dp[a], dp[a - c] + 1).', portalProblemId: 'dp-coin-change-min' },
          { number: 337, title: 'House Robber III', slug: 'house-robber-iii', difficulty: 'Medium', pattern: 'Tree DP', frequency: 'High', hint: 'Post-order returns (rob_node, skip_node) pair per subtree.' },
          { number: 347, title: 'Top K Frequent Elements', slug: 'top-k-frequent-elements', difficulty: 'Medium', pattern: 'Bucket Sort / Heap', frequency: 'High', hint: 'Bucket sort by frequency achieves true O(N) time.', portalProblemId: 'map-top-k-frequent' },
          { number: 394, title: 'Decode String', slug: 'decode-string', difficulty: 'Medium', pattern: 'Stack / Recursion', frequency: 'Very High', hint: 'Push (prev_str, k) onto stack on "[" and pop on "]".', portalProblemId: 'stk-decode-string' },
          { number: 399, title: 'Evaluate Division', slug: 'evaluate-division', difficulty: 'Medium', pattern: 'Weighted Graph / DSU', frequency: 'Very High', hint: 'Build directed weighted edges a->b (val) and b->a (1/val), run BFS.' },
          { number: 416, title: 'Partition Equal Subset Sum', slug: 'partition-equal-subset-sum', difficulty: 'Medium', pattern: '0/1 Knapsack DP', frequency: 'High', hint: 'Boolean DP for target = total_sum // 2 iterating sums backwards.', portalProblemId: 'co-google-partition-equal-subset' },
          { number: 417, title: 'Pacific Atlantic Water Flow', slug: 'pacific-atlantic-water-flow', difficulty: 'Medium', pattern: 'Multi-Source Ocean BFS', frequency: 'Very High', hint: 'Reverse flow uphill from Pacific and Atlantic edges; intersect sets.', portalProblemId: 'co-google-pacific-atlantic' },
          { number: 435, title: 'Non-overlapping Intervals', slug: 'non-overlapping-intervals', difficulty: 'Medium', pattern: 'Greedy Intervals', frequency: 'Very High', hint: 'Sort by end time ascending and greedily keep compatible meetings.', portalProblemId: 'co-google-non-overlapping-intervals' },
          { number: 528, title: 'Random Pick with Weight', slug: 'random-pick-with-weight', difficulty: 'Medium', pattern: 'Prefix Sum + Binary Search', frequency: 'Very High', hint: 'Build prefix weights and bisect_left a random target.', portalProblemId: 'co-prefix-weight-lookup' },
          { number: 684, title: 'Redundant Connection', slug: 'redundant-connection', difficulty: 'Medium', pattern: 'Union-Find', frequency: 'High', hint: 'Return the first edge whose endpoints already share a DSU root.', portalProblemId: 'co-google-redundant-connection' },
          { number: 695, title: 'Max Area of Island', slug: 'max-area-of-island', difficulty: 'Medium', pattern: 'Graph DFS', frequency: 'High', hint: 'Flood-fill each island and return max component size.', portalProblemId: 'co-google-max-area-island' },
          { number: 731, title: 'My Calendar II', slug: 'my-calendar-ii', difficulty: 'Medium', pattern: 'Calendar Sweep Line', frequency: 'Very High', hint: 'Keep double-bookings list separate from single-bookings to forbid triple overlaps.', portalProblemId: 'co-google-my-calendar-ii' },
          { number: 743, title: 'Network Delay Time', slug: 'network-delay-time', difficulty: 'Medium', pattern: 'Dijkstra Shortest Path', frequency: 'Very High', hint: 'Min-heap (dist, node) relaxation from source k.', portalProblemId: 'co-google-network-delay-time' },
          { number: 809, title: 'Expressive Words', slug: 'expressive-words', difficulty: 'Medium', pattern: 'Run-Length Two Pointers', frequency: 'High', hint: 'Compare char run counts (c1 >= 3 or c1 == c2) group by group.', portalProblemId: 'co-google-expressive-words' },
          { number: 875, title: 'Koko Eating Bananas', slug: 'koko-eating-bananas', difficulty: 'Medium', pattern: 'Binary Search on Answer', frequency: 'High', hint: 'Monotonic feasibility check over eating speed k in [1..max(piles)].', portalProblemId: 'co-koko-bananas' },
          { number: 877, title: 'Stone Game', slug: 'stone-game', difficulty: 'Medium', pattern: 'Minimax Interval DP', frequency: 'High', hint: 'Interval DP dp[i][j] = max(piles[i]-dp[i+1][j], piles[j]-dp[i][j-1]).', portalProblemId: 'co-google-stone-game' },
          { number: 986, title: 'Interval List Intersections', slug: 'interval-list-intersections', difficulty: 'Medium', pattern: 'Two Pointers Intervals', frequency: 'High', hint: 'Overlap is [max(s1,s2), min(e1,e2)]; advance smaller end pointer.', portalProblemId: 'co-google-interval-intersections' },
          { number: 1143, title: 'Longest Common Subsequence', slug: 'longest-common-subsequence', difficulty: 'Medium', pattern: '2D Grid DP', frequency: 'High', hint: 'Match diagonal dp[i-1][j-1]+1 else max(top, left).', portalProblemId: 'co-google-lcs' },
          { number: 1584, title: 'Min Cost to Connect All Points', slug: 'min-cost-to-connect-all-points', difficulty: 'Medium', pattern: 'MST (Prim / Kruskal)', frequency: 'High', hint: 'Prim’s dense MST updates closest unvisited distance in O(N^2).', portalProblemId: 'co-google-min-cost-connect-points' },
          { number: 4, title: 'Median of Two Sorted Arrays', slug: 'median-of-two-sorted-arrays', difficulty: 'Hard', pattern: 'Binary Search Partition', frequency: 'High', hint: 'Binary search partition index in the smaller array.', portalProblemId: 'srt-twice-median-two-sorted' },
          { number: 10, title: 'Regular Expression Matching', slug: 'regular-expression-matching', difficulty: 'Hard', pattern: '2D Wildcard DP', frequency: 'High', hint: 'Match zero occurrences dp[i][j-2] or >=1 occurrence when preceding matches.', portalProblemId: 'co-google-regex-match' },
          { number: 23, title: 'Merge k Sorted Lists', slug: 'merge-k-sorted-lists', difficulty: 'Hard', pattern: 'Min-Heap', frequency: 'Very High', hint: 'Keep a heap of size K with (node.val, idx, node).', portalProblemId: 'lst-merge-k-sorted' },
          { number: 41, title: 'First Missing Positive', slug: 'first-missing-positive', difficulty: 'Hard', pattern: 'Cyclic Index Sort', frequency: 'Very High', hint: 'Place each value x in 1..n at index x-1 via swaps, then scan mismatch.', portalProblemId: 'lst-first-missing-positive' },
          { number: 42, title: 'Trapping Rain Water', slug: 'trapping-rain-water', difficulty: 'Hard', pattern: 'Two Pointers', frequency: 'Very High', hint: 'Advance whichever side has smaller left_max / right_max.', portalProblemId: 'lst-trapping-rain-water' },
          { number: 68, title: 'Text Justification', slug: 'text-justification', difficulty: 'Hard', pattern: 'Greedy Line Formatting', frequency: 'Very High', hint: 'Distribute spaces evenly across gaps; left-justify the final line.', portalProblemId: 'str-justify-text' },
          { number: 72, title: 'Edit Distance', slug: 'edit-distance', difficulty: 'Hard', pattern: '2D String DP', frequency: 'High', hint: 'min(insert, delete, replace) + 1 when chars differ.', portalProblemId: 'dp-edit-distance' },
          { number: 76, title: 'Minimum Window Substring', slug: 'minimum-window-substring', difficulty: 'Hard', pattern: 'Sliding Window', frequency: 'Very High', hint: 'Expand right until all char counts met, then shrink left.', portalProblemId: 'str-minimum-window-substring' },
          { number: 115, title: 'Distinct Subsequences', slug: 'distinct-subsequences', difficulty: 'Hard', pattern: '2D Counting DP', frequency: 'High', hint: 'Reverse-loop 1D dp[j] += dp[j-1] when s[i] == t[j-1].', portalProblemId: 'co-google-distinct-subseq' },
          { number: 127, title: 'Word Ladder', slug: 'word-ladder', difficulty: 'Hard', pattern: 'Shortest Path BFS', frequency: 'Very High', hint: 'Wildcard patterns h*t -> [hot, hit] speed up BFS transitions.', portalProblemId: 'co-word-ladder-length' },
          { number: 174, title: 'Dungeon Game', slug: 'dungeon-game', difficulty: 'Hard', pattern: 'Reverse Grid DP', frequency: 'High', hint: 'Walk backwards from bottom-right clamping need >= 1.', portalProblemId: 'co-google-dungeon-game' },
          { number: 269, title: 'Alien Dictionary', slug: 'alien-dictionary', difficulty: 'Hard', pattern: 'Topological Sort', frequency: 'Very High', hint: 'Compare adjacent words’ first differing char; catch invalid prefix.', portalProblemId: 'co-google-alien-dictionary' },
          { number: 295, title: 'Find Median from Data Stream', slug: 'find-median-from-data-stream', difficulty: 'Hard', pattern: 'Two Heaps', frequency: 'High', hint: 'Max-heap for lower half, min-heap for upper half; keep sizes ±1.' },
          { number: 312, title: 'Burst Balloons', slug: 'burst-balloons', difficulty: 'Hard', pattern: 'Interval DP', frequency: 'Very High', hint: 'Think backwards: choose the LAST balloon k popped in interval (l, r).', portalProblemId: 'co-google-burst-balloons' },
          { number: 329, title: 'Longest Increasing Path in a Matrix', slug: 'longest-increasing-path-in-a-matrix', difficulty: 'Hard', pattern: 'Grid DAG DFS + Memo', frequency: 'Very High', hint: 'Strictly increasing neighbors form a DAG; cache best length per cell.', portalProblemId: 'co-google-longest-increasing-path' },
          { number: 410, title: 'Split Array Largest Sum', slug: 'split-array-largest-sum', difficulty: 'Hard', pattern: 'Binary Search on Answer', frequency: 'Very High', hint: 'Binary search max subarray cap in [max(nums), sum(nums)].', portalProblemId: 'srt-split-array-largest-sum' },
          { number: 642, title: 'Design Search Autocomplete System', slug: 'design-search-autocomplete-system', difficulty: 'Hard', pattern: 'Trie + Top-3', frequency: 'High', hint: 'Cache top sentences or DFS node subtree on each typed char.' },
          { number: 759, title: 'Employee Free Time', slug: 'employee-free-time', difficulty: 'Hard', pattern: 'Interval Gap Sweep', frequency: 'Very High', hint: 'Merge all busy employee spans and emit gaps between consecutive merged intervals.', portalProblemId: 'co-google-employee-free-time' },
          { number: 2065, title: 'Maximum Path Quality of a Graph', slug: 'maximum-path-quality-of-a-graph', difficulty: 'Hard', pattern: 'Budgeted Graph Backtracking', frequency: 'High', hint: 'Track visit counts per node and prune any branch exceeding maxTime.', portalProblemId: 'co-google-max-path-quality' },
          { number: 2402, title: 'Meeting Rooms III', slug: 'meeting-rooms-iii', difficulty: 'Hard', pattern: 'Two Heaps Scheduling', frequency: 'Very High', hint: 'Track free_rooms min-heap + busy_rooms (end_time, room) min-heap.', portalProblemId: 'co-google-min-meeting-rooms-iii' },
        ],
        mocks: [
          { kind: 'quiz', slug: 'python-dsa-105', label: 'DSA 105 Proctored Checkpoint', mode: 'proctored' },
          { kind: 'quiz', slug: 'system-design', label: 'System Design Proctored Exam', mode: 'proctored' },
          { kind: 'quiz', slug: 'linux', label: 'OS & Linux Internals Quiz', mode: 'practice' },
          { kind: 'quiz', slug: 'sql', label: 'SQL & DB Indexing Quiz', mode: 'practice' },
          { kind: 'quiz', slug: 'cloud', label: 'GCP / Cloud Networking Quiz', mode: 'practice' },
          { kind: 'quiz', slug: 'dsa-phase-4-6', label: 'Trees, Stacks & Heaps Quiz', mode: 'practice' },
          { kind: 'quiz', slug: 'dsa-phase-7-9', label: 'Graphs, Topo Sort & Dijkstra Quiz', mode: 'practice' },
          { kind: 'quiz', slug: 'dsa-phase-10-13', label: 'DP, Backtracking & Greedy Quiz', mode: 'practice' },
        ],
        behavioralPrompts: [
          { prompt: 'Tell me about a time you solved an ambiguous problem where requirements kept shifting.', signal: 'Comfort with Ambiguity', frameworkHint: 'Show how you interviewed stakeholders, narrowed scope into an MVP, and shipped safely.' },
          { prompt: 'Describe a technical disagreement with a peer or senior engineer. How did you resolve it?', signal: 'Collaborative Dissent', frameworkHint: 'Focus on data, prototypes/benchmarks, and disagreeing respectfully without ego.' },
          { prompt: 'Tell me about a time you noticed a gap or broken process nobody owned and fixed it.', signal: 'Proactive Ownership', frameworkHint: 'Quantify the before/after impact (latency, bugs prevented, hours saved).' },
          { prompt: 'Describe a hard concurrency, race condition, or memory bug you tracked down in production.', signal: 'Systems Deep-Dive', frameworkHint: 'Walk through hypothesis testing, profiling tools (flamegraphs/locks), and permanent guardrails.' },
          { prompt: 'Tell me about an architectural migration across teams that required trade-offs and incremental rollout.', signal: 'Cross-Team Architecture', frameworkHint: 'Cover dual-write/shadow reads, backward compatibility, rollback safety, and partner alignment.' },
          { prompt: 'Share a time a production outage happened under your watch and how you led the postmortem.', signal: 'Blameless SRE Culture', frameworkHint: 'Focus on root-cause systemic fixes (slos, circuit breakers, canary checks), never blaming individuals.' },
        ],
      },
      {
        roleKey: 'google-de',
        roleCategory: 'Data Engineer',
        roleTitle: 'Data Engineer / Analytics Eng',
        targetLevel: 'New Grad L3 – L5',
        estimatedWeeks: 9,
        summary: 'Zero-to-offer Data Engineering path: SQL & Python basics → analytical window functions → petabyte BigQuery/PubSub pipelines → Data Modeling + SQL/Python IDE drills.',
        interviewFormat: ['SQL & Python Screen', '2× Data Modeling & Pipeline Rounds', 'Distributed Data HLD', 'Googleyness'],
        foundationLessons: CORE_DATA_FOUNDATIONS,
        courseLessons: [
          { topicSlug: 'sql', lessonId: 'sql-lesson-2', title: 'SQL Joins, Aggregations & Window Functions', courseLabel: 'SQL Mastery', focusTag: 'Analytics' },
          { topicSlug: 'sql', lessonId: 'sql-lesson-5', title: 'Recursive CTEs & Hierarchy Traversals', courseLabel: 'SQL Mastery', focusTag: 'Recursive SQL' },
          { topicSlug: 'sql', lessonId: 'sql-lesson-6', title: 'Window Functions I: ROW_NUMBER, RANK, LAG & LEAD', courseLabel: 'SQL Mastery', focusTag: 'Ranking' },
          { topicSlug: 'sql', lessonId: 'sql-lesson-7', title: 'Window Functions II: Moving Frames & Cohorts', courseLabel: 'SQL Mastery', focusTag: 'Cohorts' },
          { topicSlug: 'sql', lessonId: 'sql-lesson-10', title: 'EXPLAIN ANALYZE & B-Tree Indexing Internals', courseLabel: 'SQL Mastery', focusTag: 'Query Tuning' },
          { topicSlug: 'sql', lessonId: 'sql-lesson-11', title: 'Partition Pruning & Columnar Clustering', courseLabel: 'SQL Mastery', focusTag: 'Scan Reduction' },
          { topicSlug: 'sql', lessonId: 'sql-lesson-12', title: 'Deduplication & Gaps-and-Islands Mastery', courseLabel: 'SQL Mastery', focusTag: 'Google SQL' },
          { topicSlug: 'cloud', lessonId: 'cloud-lesson-6', title: 'BigQuery Serverless Warehousing & Clustering', courseLabel: 'Cloud Core', focusTag: 'BigQuery' },
          { topicSlug: 'cloud', lessonId: 'cloud-lesson-7', title: 'Cloud Pub/Sub & Streaming Event Pipelines', courseLabel: 'Cloud Core', focusTag: 'Pub/Sub' },
          { topicSlug: 'data-engineering', lessonId: 'data-engineering-lesson-1', title: 'Bronze-Silver-Gold Medallion Architecture', courseLabel: 'Data Engineering', focusTag: 'Pipelines' },
          { topicSlug: 'kafka', lessonId: 'kafka-lesson-1', title: 'Event Streaming & Partitioning', courseLabel: 'Apache Kafka', focusTag: 'Streaming' },
          { topicSlug: 'pyspark', lessonId: 'pyspark-lesson-1', title: 'Distributed Spark Transformations & Skew', courseLabel: 'PySpark', focusTag: 'Big Data' },
          { topicSlug: 'dbt', lessonId: 'dbt-lesson-1', title: 'Incremental SQL Models & Testing Contracts', courseLabel: 'dbt Core', focusTag: 'Lineage' },
          { topicSlug: 'iceberg-lakehouse', lessonId: 'iceberg-lakehouse-lesson-1', title: 'Open Table Formats, ACID Snapshots & Time Travel', courseLabel: 'Iceberg', focusTag: 'Columnar Storage' },
          { topicSlug: 'data-modeling', lessonId: 'data-modeling-lesson-1', title: 'Star Schema, Nested STRUCTs & Partitioning', courseLabel: 'Data Modeling', focusTag: 'BigQuery Design' },
          { topicSlug: 'interview', lessonId: 'interview-lesson-2', title: 'SQL Interview Patterns: Windows, Gaps & Retention', courseLabel: 'Interview Prep', focusTag: 'SQL Rounds' },
          { topicSlug: 'interview', lessonId: 'interview-lesson-5', title: 'Debugging Slow SQL & Skewed Joins', courseLabel: 'Interview Prep', focusTag: 'Tuning' },
        ],
        dsaDays: [
          { lessonId: 'dsa-day-10', dayNumber: 10, title: 'Prefix Sum & Difference Array', pattern: 'Rolling Aggregates', tier: 'Basic' },
          { lessonId: 'dsa-day-17', dayNumber: 17, title: 'Matrix / 2D Array Traversal', pattern: 'Tabular Grids', tier: 'Basic' },
          { lessonId: 'dsa-day-19', dayNumber: 19, title: 'Hash Maps & Hash Sets', pattern: 'Joins & Deduplication', tier: 'Basic' },
          { lessonId: 'dsa-day-32', dayNumber: 32, title: 'Monotonic Stack', pattern: 'Histogram & Spans', tier: 'Intermediate' },
          { lessonId: 'dsa-day-38', dayNumber: 38, title: 'Binary Tree - BFS Level Order', pattern: 'Hierarchy Level Scan', tier: 'Intermediate' },
          { lessonId: 'dsa-day-43', dayNumber: 43, title: 'Segment Tree', pattern: 'Range Rollups', tier: 'Advanced' },
          { lessonId: 'dsa-day-49', dayNumber: 49, title: 'Merge K Sorted Lists/Arrays', pattern: 'External Merge Sort', tier: 'Intermediate' },
          { lessonId: 'dsa-day-53', dayNumber: 53, title: "Topological Sort (Kahn's)", pattern: 'DAG Task Scheduling', tier: 'Advanced' },
          { lessonId: 'dsa-day-55', dayNumber: 55, title: 'Union Find (Disjoint Set)', pattern: 'Identity Resolution', tier: 'Advanced' },
          { lessonId: 'dsa-day-69', dayNumber: 69, title: 'Backtracking - Word Search', pattern: 'Search Pruning', tier: 'Intermediate' },
          { lessonId: 'dsa-day-78', dayNumber: 78, title: 'DP - Coin Change (Minimum Coins)', pattern: 'Optimization DP', tier: 'Intermediate' },
        ],
        hldModules: [
          {
            id: 'g-de-bigquery',
            title: 'Design BigQuery Serverless Engine (Dremel + Colossus/Capacitor)',
            scaleTarget: 'Petabyte SQL Scans · Seconds latency',
            prompt: 'Separate compute and columnar storage cleanly, prune partitions/clusters, and serve interactive UNNEST analytics without provisioning clusters.',
            keyComponents: ['Colossus Distributed FS', 'Capacitor Columnar Store', 'Dremel Execution Tree Slots', 'Date Partition + 4-Col Clustering'],
            tradeoffs: 'Partitioning bounds bytes scanned by time range cleanly while clustering physically co-locates repeated filter keys inside partitions; avoid over-partitioning tiny files.',
            lessonRef: { topicSlug: 'system-design', lessonId: 'system-design-lesson-4', label: 'Partitioning & Storage Layout' },
          },
          {
            id: 'g-de-telemetry',
            title: 'Design Planetary Clickstream & Dataflow Pipeline',
            scaleTarget: '500K–1M events/sec · Watermarks & Lateness',
            prompt: 'Ingest Pub/Sub events through Cloud Dataflow with event-time watermarks, allowed lateness panes, and dead-letter sinks into Bigtable + BigQuery.',
            keyComponents: ['Cloud Pub/Sub', 'Dataflow / Beam Watermarks', 'Cloud Bigtable Hot Counters', 'BigQuery Cold + Feature Path'],
            tradeoffs: 'Event-time watermarks balance result completeness vs tail emission latency; retracting/accumulating panes keep downstream sinks accurate on late arrivals.',
            lessonRef: { topicSlug: 'system-design', lessonId: 'system-design-lesson-9', label: 'Real-Time Analytics Ingestion' },
          },
          {
            id: 'g-de-scd',
            title: 'Design Enterprise Warehouse Dimensional Layer (SCD2)',
            scaleTarget: 'TB/day Incremental Backfills',
            prompt: 'Model Slowly Changing Dimensions, handle GDPR deletes, and guarantee idempotent partition reruns.',
            keyComponents: ['Write-Audit-Publish (WAP)', 'SCD Type 2 MERGE', 'Partition Pruning', 'Data Contracts'],
            tradeoffs: 'Normalized Star Schema eliminates update anomalies vs nested REPEATED structs / OBT reducing runtime shuffles.',
            lessonRef: { topicSlug: 'interview', lessonId: 'interview-lesson-4', label: 'Star Schema vs OBT & SCD2' },
          },
          {
            id: 'g-de-lakehouse',
            title: 'Design Open Apache Iceberg / BigLake Governance Layer',
            scaleTarget: 'Petabyte Parquet · Multi-Engine ACID',
            prompt: 'Share open columnar tables across BigQuery, Spark, and Trino with snapshot isolation, zero-copy branching, and small-file compaction.',
            keyComponents: ['Iceberg Manifest Lists', 'Snapshot Commit Catalog', 'Async Z-Order Compaction', 'Row/Column Governance Policies'],
            tradeoffs: 'Copy-on-Write maximizes read speed for analytical scans while Merge-on-Read eliminates write amplification on high-churn CDC tables.',
            lessonRef: { topicSlug: 'iceberg-lakehouse', lessonId: 'iceberg-lakehouse-lesson-1', label: 'Iceberg ACID & Time Travel' },
          },
        ],
        lldModules: [
          {
            id: 'g-de-lld-cdc',
            title: 'Design an Idempotent CDC Compaction & Dedupe Engine',
            prompt: 'Process out-of-order INSERT/UPDATE/DELETE log events into clean latest-state snapshots.',
            patterns: ['State Machine', 'Command / Event Envelope'],
            coreClasses: ['CdcEvent', 'WatermarkTracker', 'Compactor', 'DeadLetterSink'],
            edgeCases: 'Delete tombstone arriving before insert, duplicate sequence numbers, schema evolution.',
            lessonRef: { topicSlug: 'interview', lessonId: 'interview-lesson-9', label: 'Event Envelope & Dedupe' },
          },
          {
            id: 'g-de-lld-watermark',
            title: 'Design a Streaming Tumbling/Session Window Aggregator',
            prompt: 'Maintain per-key session windows, emit panes as event-time watermarks advance, and re-trigger updates within allowed lateness.',
            patterns: ['Observer / Trigger', 'Strategy (WindowAssigner)'],
            coreClasses: ['WindowAssigner', 'WatermarkClock', 'LateDataRouter', 'SessionAccumulator'],
            edgeCases: 'Events past allowed lateness dropped to DLQ, clock skew across partitions, merging out-of-order session bridges.',
          },
        ],
        problems: [
          { id: 'sql-win-dedup-cdc-stream', whyAsked: 'Latest-record CDC deduplication + tombstone filtering' },
          { id: 'sql-ses-peak-concurrent-sessions', whyAsked: 'Sweep-line / event concurrency SQL favorite' },
          { id: 'sql-win-consecutive-streak', whyAsked: 'Islands & gaps retention pattern' },
          { id: 'sql-win-rolling-7d-active-spend', whyAsked: 'Calendar-based rolling window aggregation' },
          { id: 'sql-cte-manager-hierarchy', whyAsked: 'Recursive CTE org hierarchy depth' },
          { id: 'sql-exchange-rate-asof-join', whyAsked: 'Point-in-time AS-OF join avoiding future data leakage' },
          { id: 'sql-ag4-cohort-7day-activation', whyAsked: 'Cohort activation & funnel metrics' },
          { id: 'sql-ses-session-attribution', whyAsked: 'First-touch session attribution analytics' },
          { id: 'sql-wn3-percentile-cume-dist', whyAsked: 'Analytical percentile & CUME_DIST SQL' },
          { id: 'sql-ses-merge-overlapping-intervals', whyAsked: 'SQL Gaps & Islands session merging' },
          { id: 'sql-jn3-19-three-hop-referral-chain', whyAsked: 'Multi-hop graph join attribution in SQL' },
          { id: 'sql-ag4-monthly-cohort-ltv-retention', whyAsked: 'Longitudinal cohort LTV & retention matrix' },
          { id: 'sql-ag4-grouping-sets-sub-cube', whyAsked: 'Multi-dimensional GROUPING SETS & ROLLUP metrics' },
          { id: 'sql-etl-forward-fill-metrics', whyAsked: 'Sparse telemetry forward-fill with IGNORE NULLS' },
          { id: 'sql-mutual-follows-recommendation', whyAsked: 'Friend-of-friend collaborative graph recommendation SQL' },
          { id: 'de-sessionize', whyAsked: 'Python 30-min inactivity sessionization' },
          { id: 'de-apply-cdc-log', whyAsked: 'Ordered event-log state replay in Python' },
          { id: 'de-merge-intervals', whyAsked: 'Python time-window merging' },
          { id: 'co-dag-execution-order', whyAsked: 'DAG pipeline scheduling order (LC #210)' },
          { id: 'co-compaction-tiers', whyAsked: 'Micro-partition storage compaction sizing' },
        ],
        externalQuestions: [
          { number: 176, title: 'Second Highest Salary', slug: 'second-highest-salary', difficulty: 'Medium', pattern: 'SQL Ranking / Null Handling', frequency: 'High', hint: 'Wrap subquery or DENSE_RANK() so empty returns NULL.' },
          { number: 185, title: 'Department Top Three Salaries', slug: 'department-top-three-salaries', difficulty: 'Hard', pattern: 'SQL DENSE_RANK', frequency: 'Very High', hint: 'PARTITION BY departmentId ORDER BY salary DESC with DENSE_RANK <= 3.', portalProblemId: 'sql-bas-top-three-salaries' },
          { number: 262, title: 'Trips and Users', slug: 'trips-and-users', difficulty: 'Hard', pattern: 'SQL Joins & Conditional Agg', frequency: 'High', hint: 'Filter both client and driver banned = "No" before grouping.' },
          { number: 550, title: 'Game Play Analysis IV', slug: 'game-play-analysis-iv', difficulty: 'Medium', pattern: 'SQL Retention / First Login', frequency: 'High', hint: 'Find MIN(event_date) per player and check +1 day existence.' },
          { number: 601, title: 'Human Traffic of Stadium', slug: 'human-traffic-of-stadium', difficulty: 'Hard', pattern: 'SQL Islands & Gaps', frequency: 'High', hint: 'Subtract ROW_NUMBER() from id for rows with people >= 100.' },
          { number: 1164, title: 'Product Price at a Given Date', slug: 'product-price-at-a-given-date', difficulty: 'Medium', pattern: 'SQL As-Of / Latest Row', frequency: 'High', hint: 'ROW_NUMBER() on <= target date + UNION default 10 for never-changed.', portalProblemId: 'sql-exchange-rate-asof-join' },
          { number: 56, title: 'Merge Intervals', slug: 'merge-intervals', difficulty: 'Medium', pattern: 'Python ETL Intervals', frequency: 'Very High', hint: 'Sort by start time and coalesce overlapping windows.', portalProblemId: 'de-merge-intervals' },
          { number: 347, title: 'Top K Frequent Elements', slug: 'top-k-frequent-elements', difficulty: 'Medium', pattern: 'Python Aggregations', frequency: 'High', hint: 'Counter + heap / bucket sort.', portalProblemId: 'map-top-k-frequent' },
        ],
        mocks: [
          { kind: 'quiz', slug: 'data-engineering', label: 'Data Engineering Proctored Exam', mode: 'proctored' },
          { kind: 'quiz', slug: 'sql', label: 'SQL Mastery Proctored Quiz', mode: 'proctored' },
          { kind: 'quiz', slug: 'cloud', label: 'Cloud & BigQuery Exam', mode: 'practice' },
          { kind: 'quiz', slug: 'dsa-python', label: 'DSA Python Patterns Quiz', mode: 'practice' },
          { kind: 'quiz', slug: 'interview', label: 'Tech & DE Interview Exam', mode: 'proctored' },
        ],
        behavioralPrompts: [
          { prompt: 'Tell me about a silent data corruption bug you caught and how you prevented it permanently.', signal: 'Data Quality Ownership', frameworkHint: 'Describe adding Write-Audit-Publish checks, schema contracts, and alerts.' },
          { prompt: 'How do you choose between batch vs streaming when stakeholders always ask for "real-time"?', signal: 'Pragmatic Engineering', frameworkHint: 'Compare SLA latency requirements against cost, complexity, and backfill pain.' },
        ],
      },
      {
        roleKey: 'google-ai',
        roleCategory: 'AI / ML Engineer',
        roleTitle: 'AI / ML Systems Engineer',
        targetLevel: 'New Grad L3 – L5',
        estimatedWeeks: 10,
        summary: 'Combine Python & DSA fundamentals with Hybrid RAG, LLM evaluation pipelines, MCP tool-using agents, and serving latency.',
        interviewFormat: ['Python/DSA Screen', '2× AI/ML Coding & Evals', 'ML/AI System HLD', 'Googleyness'],
        foundationLessons: CORE_SWE_FOUNDATIONS,
        courseLessons: [
          { topicSlug: 'ai-engineering', lessonId: 'ai-engineering-lesson-1', title: 'LLM Foundations & Structured JSON Outputs', courseLabel: 'AI Engineering', focusTag: 'Project 1' },
          { topicSlug: 'ai-engineering', lessonId: 'ai-engineering-lesson-6', title: 'Hybrid RAG: BM25 + Vector + RRF Fusion', courseLabel: 'AI Engineering', focusTag: 'Project 2' },
          { topicSlug: 'ai-engineering', lessonId: 'ai-engineering-lesson-12', title: 'MCP Servers & Tool-Calling Agents', courseLabel: 'AI Engineering', focusTag: 'Project 3' },
          { topicSlug: 'ai-engineering', lessonId: 'ai-engineering-lesson-20', title: 'Automated Evals & LLM-as-a-Judge CI Gates', courseLabel: 'AI Engineering', focusTag: 'Evals' },
          { topicSlug: 'rag-systems', lessonId: 'rag-systems-lesson-1', title: 'Vector Indexing, HNSW & Hybrid Chunking', courseLabel: 'RAG Systems', focusTag: 'Retrieval' },
          { topicSlug: 'llms-local-finetuning', lessonId: 'llms-local-finetuning-lesson-1', title: 'Quantization, LoRA Fine-Tuning & Serving vLLM', courseLabel: 'LLM Inference', focusTag: 'Serving' },
          { topicSlug: 'mlops', lessonId: 'mlops-lesson-1', title: 'MLOps Model Registry & Feature Stores', courseLabel: 'MLOps', focusTag: 'Production ML' },
          { topicSlug: 'dsa-python', lessonId: 'dsa-python-lesson-9', title: 'Priority Queues, Heaps & Vector Top-K Merging', courseLabel: 'DSA Python', focusTag: 'Ranking DSA' },
          { topicSlug: 'system-design', lessonId: 'system-design-lesson-6', title: 'Semantic Caching & Stampede Protection', courseLabel: 'System Design', focusTag: 'Prompt Cache' },
          { topicSlug: 'kubernetes', lessonId: 'kubernetes-lesson-9', title: 'HPA & KEDA GPU/Queue Autoscaling', courseLabel: 'Kubernetes', focusTag: 'GPU Scaling' },
          { topicSlug: 'cloud', lessonId: 'cloud-lesson-10', title: 'OpenTelemetry & Inference Latency Observability', courseLabel: 'Cloud Core', focusTag: 'Obs / SLIs' },
        ],
        dsaDays: [
          { lessonId: 'dsa-day-12', dayNumber: 12, title: 'Binary Search on Answer', pattern: 'Threshold Tuning', tier: 'Intermediate' },
          { lessonId: 'dsa-day-19', dayNumber: 19, title: 'Hash Maps & Sets', pattern: 'Inverted Index / BM25', tier: 'Basic' },
          { lessonId: 'dsa-day-23', dayNumber: 23, title: 'Trie Data Structure', pattern: 'Token & Prefix Retrieval', tier: 'Intermediate' },
          { lessonId: 'dsa-day-47', dayNumber: 47, title: 'Priority Queue & Heapify', pattern: 'Beam Search / Heaps', tier: 'Intermediate' },
          { lessonId: 'dsa-day-48', dayNumber: 48, title: 'Kth Largest / Top-K Patterns', pattern: 'Vector Reranking', tier: 'Intermediate' },
          { lessonId: 'dsa-day-51', dayNumber: 51, title: 'Graph BFS Traversal', pattern: 'Agent State Graph', tier: 'Intermediate' },
          { lessonId: 'dsa-day-53', dayNumber: 53, title: "Topological Sort (Kahn's)", pattern: 'Computation Graph DAG', tier: 'Advanced' },
          { lessonId: 'dsa-day-58', dayNumber: 58, title: "Shortest Path - Dijkstra's", pattern: 'Weighted Planning', tier: 'Advanced' },
          { lessonId: 'dsa-day-68', dayNumber: 68, title: 'Backtracking - Combination Sum', pattern: 'Decoding Search Space', tier: 'Intermediate' },
          { lessonId: 'dsa-day-79', dayNumber: 79, title: 'DP - Longest Common Subsequence', pattern: 'ROUGE / Text Eval', tier: 'Intermediate' },
          { lessonId: 'dsa-day-80', dayNumber: 80, title: 'DP - Longest Increasing Subsequence', pattern: 'Sequence Alignment', tier: 'Advanced' },
        ],
        hldModules: [
          {
            id: 'g-ai-rag',
            title: 'Design Enterprise Grounded RAG & Semantic Cache Platform',
            scaleTarget: '100M docs · <400ms TTFT',
            prompt: 'Serve citation-verified answers with ACL document permissions, hybrid retrieval, and semantic caching.',
            keyComponents: ['Async Chunking Pipeline', 'Hybrid BM25 + HNSW Index', 'Cross-Encoder Reranker', 'Guardrail Gateway'],
            tradeoffs: 'Pre-filter ACLs inside vector search vs post-filtering (which can drop recall below K).',
            lessonRef: { topicSlug: 'ai-engineering', lessonId: 'ai-engineering-lesson-24', label: 'AI Copilot Capstone' },
          },
          {
            id: 'g-ai-featurestore',
            title: 'Design Vertex AI Dual Online/Offline Feature Store',
            scaleTarget: '10M reads/sec · Zero Training-Serving Skew',
            prompt: 'Compute point-in-time historical training datasets without future leakage while serving sub-10ms online features via Bigtable.',
            keyComponents: ['Dataflow Stream Features', 'Bigtable Online Store', 'BigQuery Point-in-Time AS-OF Join', 'Skew Monitor'],
            tradeoffs: 'Dual writes risk drift; compute transforms once in Beam/Spark and materialize identically to BigQuery + Bigtable.',
          },
          {
            id: 'g-ai-serving',
            title: 'Design High-Throughput LLM Inference Cluster (PagedAttention)',
            scaleTarget: '10K tokens/sec per pod · Continuous Batching',
            prompt: 'Eliminate KV-cache memory fragmentation and minimize TTFT/TPOT latency under variable prompt lengths.',
            keyComponents: ['Continuous Iteration Batching', 'Paged KV Block Allocator', 'Prefix KV Sharing', 'Speculative Draft Decoding'],
            tradeoffs: 'Trading HBM memory headroom vs batch size and KV-cache eviction frequency when traffic spikes.',
          },
        ],
        lldModules: [
          {
            id: 'g-ai-lld-router',
            title: 'Design a Multi-Model LLM Gateway with Fallback & Token Budget',
            prompt: 'Route requests across cheap/frontier models with circuit breakers, retries, and streaming SSE.',
            patterns: ['Chain of Responsibility', 'Circuit Breaker', 'Strategy'],
            coreClasses: ['ModelRouter', 'TokenBudgetGuard', 'ProviderAdapter', 'EvalLogger'],
            edgeCases: 'Mid-stream disconnect, token rate-limit 429 backoff, PII redaction before logging.',
            lessonRef: { topicSlug: 'interview', lessonId: 'interview-lesson-7', label: 'API Retries & Circuit Breakers' },
          },
          {
            id: 'g-ai-lld-eval',
            title: 'Design an Automated LLM Evaluation & Regression Suite',
            prompt: 'Execute golden prompts concurrently, compute faithfulness/latency metrics, and block regressions cleanly in CI.',
            patterns: ['Template Method', 'Observer (MetricSink)', 'Worker Pool'],
            coreClasses: ['EvalRunner', 'JudgeScorer', 'MetricAggregator', 'RegressionGate'],
            edgeCases: 'Non-deterministic LLM judge variance, partial provider timeouts, deterministic prompt hashing.',
          },
        ],
        problems: [
          { id: 'map-top-k-frequent', whyAsked: 'Top-K ranking & heap scoring' },
          { id: 'co-top-k-cosine-sim', whyAsked: 'Dot-product vector embedding top-K retrieval' },
          { id: 'co-bpe-pair-merge', whyAsked: 'BPE tokenizer adjacent pair counting' },
          { id: 'co-token-bucket-limiter', whyAsked: 'Per-user token budget & API rate limiting' },
          { id: 'co-k-closest-points', whyAsked: 'Nearest neighbor L2 distance selection (LC #973)' },
          { id: 'map-subarray-sum-k', whyAsked: 'Prefix / context window sum' },
          { id: 'dp-edit-distance', whyAsked: 'String similarity & eval metrics' },
          { id: 'stk-decode-string', whyAsked: 'Nested parser logic for tool arguments' },
          { id: 'map-lru-cache', whyAsked: 'KV & embedding cache eviction implementation (LC #146)' },
          { id: 'str-minimum-window-substring', whyAsked: 'Exact citation / token window span localization (LC #76)' },
          { id: 'co-google-network-delay-time', whyAsked: 'Multi-region RPC / GPU interconnect routing latency (LC #743)' },
          { id: 'co-google-longest-increasing-path', whyAsked: 'Monotonic matrix DAG traversal for sequence DP (LC #329)' },
          { id: 'co-google-min-meeting-rooms-iii', whyAsked: 'GPU job queue slot allocation with two heaps (LC #2402)' },
        ],
        externalQuestions: [
          { number: 146, title: 'LRU Cache', slug: 'lru-cache', difficulty: 'Medium', pattern: 'Prompt / KV Cache', frequency: 'Very High', hint: 'O(1) eviction for hot embeddings/KV blocks.', portalProblemId: 'map-lru-cache' },
          { number: 347, title: 'Top K Frequent Elements', slug: 'top-k-frequent-elements', difficulty: 'Medium', pattern: 'Top-K Retrieval', frequency: 'Very High', hint: 'Heap or bucket sort for K highest scores.', portalProblemId: 'map-top-k-frequent' },
          { number: 208, title: 'Implement Trie (Prefix Tree)', slug: 'implement-trie-prefix-tree', difficulty: 'Medium', pattern: 'Token Prefix Match', frequency: 'High', hint: 'Nested dict children + is_end flag.' },
          { number: 295, title: 'Find Median from Data Stream', slug: 'find-median-from-data-stream', difficulty: 'Hard', pattern: 'Latency Percentile', frequency: 'High', hint: 'Two heaps maintain streaming p50 latency.' },
        ],
        mocks: [
          { kind: 'quiz', slug: 'ai-engineering', label: 'AI Engineering Proctored Exam', mode: 'proctored' },
          { kind: 'quiz', slug: 'rag-systems', label: 'RAG Systems Quiz', mode: 'proctored' },
          { kind: 'quiz', slug: 'mlops', label: 'MLOps & Serving Quiz', mode: 'practice' },
          { kind: 'quiz', slug: 'dsa-python', label: 'DSA Python Patterns Quiz', mode: 'practice' },
        ],
        behavioralPrompts: [
          { prompt: 'How did you evaluate whether an LLM feature was safe and reliable enough to launch?', signal: 'Eval Rigor', frameworkHint: 'Describe offline golden sets, LLM-judge calibration, and online shadow traffic.' },
        ],
      },
    ],
  },

  {
    id: 'amazon',
    name: 'Amazon',
    shortTag: 'OA + OOD/LLD + 16 Leadership Principles',
    headquarters: 'Seattle, WA · Bengaluru / Hyderabad / Chennai',
    oaPlatform: 'HackerRank / SHL (2 Coding + Workstyle Assessment)',
    gradient: 'from-[#131921] via-[#1f2937] to-[#b45309]',
    description:
      'Amazon is one of the largest college recruiters globally via SDE Internships and New Grad SDE-1 (L4) loops. Every single interview round splits roughly 50/50 between technical bar (DSA, SOLID Object-Oriented LLD, AWS-style Distributed HLD) and behavioral stories mapped to Amazon’s 16 Leadership Principles.',
    barSummary:
      'OA (2 DSA + Workstyle) → 3–4 Virtual/Onsite Rounds covering Coding/DSA, Object-Oriented Machine Design (Parking Lot, Locker, Vending Machine), Distributed HLD, and Bar Raiser LP grilling.',
    campusTips: [
      'Amazon OA heavily repeats arrays, intervals, heaps, BFS on grids (Rotting Oranges/Islands), and custom string sorting.',
      'Write 8–10 STAR stories BEFORE interviewing—every single round starts with 15–20 minutes of Leadership Principle questions.',
      'In LLD rounds, always clarify requirements, list core entities/enums, apply SOLID patterns (Strategy/Factory/State), and keep code extensible.',
    ],
    payScales: [
      { level: 'Intern (College)', titleExample: 'SDE Intern', indiaComp: '₹1.1L / mo', usComp: '$9,000 – $10,200 / mo', breakdown: 'Monthly stipend + housing/relocation stipend' },
      { level: 'New Grad / Entry', titleExample: 'SDE-1 (L4)', indiaComp: '₹28 – ₹45 LPA', usComp: '$160K – $192K', breakdown: 'Base + Yr 1/2 cash sign-on; RSU vests 5/15/40/40%' },
      { level: 'Mid-Level', titleExample: 'SDE-2 (L5)', indiaComp: '₹55 – ₹82 LPA', usComp: '$245K – $320K', breakdown: 'Base + sign-on + RSUs' },
      { level: 'Senior', titleExample: 'SDE-3 (L6)', indiaComp: '₹95L – ₹1.45 Cr', usComp: '$360K – $460K', breakdown: 'Base + substantial equity scope' },
    ],
    signalWeights: [
      { label: 'DSA & OA Speed', pct: 30 },
      { label: 'OOD / LLD Class Design', pct: 20 },
      { label: 'HLD & AWS Scalability', pct: 25 },
      { label: '16 Leadership Principles (STAR)', pct: 25 },
    ],
    rounds: [
      { name: 'Online Assessment (OA)', duration: '90 min', focus: '2 coding questions (intervals, trees, greedy, BFS) + Workstyle survey.' },
      { name: 'Coding & Data Structures', duration: '60 min', focus: '20m LPs + 40m DSA (heaps, sliding window, trees/graphs).' },
      { name: 'Object-Oriented LLD', duration: '60 min', focus: 'Extensible classes & SOLID patterns (Amazon Locker, Parking Lot, Elevator).' },
      { name: 'System Design & Bar Raiser', duration: '60 min', focus: 'High-scale distributed HLD (Prime Day, Notifications) + deep LP probing.' },
    ],
    cultureTitle: 'Amazon 16 Leadership Principles Checklist',
    culturePrinciples: [
      'Customer Obsession, Ownership, Dive Deep, Bias for Action, Disagree & Commit, and Frugality appear in almost every SDE loop.',
      'Never say "we"—use "I" so the Bar Raiser clearly sees YOUR individual technical contribution.',
      'In HLD, explain SQS/SNS decoupling, DynamoDB partition keys, and dead-letter queues.',
    ],
    roles: [
      {
        roleKey: 'amazon-sde',
        roleCategory: 'Software Engineer',
        roleTitle: 'SDE-1 / SDE-2 (L4 – L5)',
        targetLevel: 'Intern / L4 / L5',
        estimatedWeeks: 10,
        summary: 'Complete college-to-SDE path: Python & Big-O basics → Amazon OA patterns → SOLID LLD design → AWS-style HLD → Top 20 Amazon LeetCode bank + LP stories.',
        interviewFormat: ['OA (2 Qs + Workstyle)', 'DSA Coding', 'OOD / LLD', 'Distributed HLD', 'Bar Raiser (LPs)'],
        foundationLessons: CORE_SWE_FOUNDATIONS,
        courseLessons: [
          { topicSlug: 'system-design', lessonId: 'system-design-lesson-1', title: 'Napkin Math: QPS & Storage Sizing (Interactive)', courseLabel: 'System Design', focusTag: 'Estimation' },
          { topicSlug: 'system-design', lessonId: 'system-design-lesson-5', title: 'Horizontal Sharding, Partition Keys & Hotspots', courseLabel: 'System Design', focusTag: 'DynamoDB Style' },
          { topicSlug: 'system-design', lessonId: 'system-design-lesson-7', title: 'Message Queues, Kafka & Outbox Pattern', courseLabel: 'System Design', focusTag: 'SQS / Async' },
          { topicSlug: 'system-design', lessonId: 'system-design-lesson-11', title: 'Saga Pattern & Distributed Checkout Tx', courseLabel: 'System Design', focusTag: 'E-Commerce' },
          { topicSlug: 'cloud', lessonId: 'cloud-lesson-1', title: 'Cloud Architecture, VPC, IAM & Serverless', courseLabel: 'Cloud Basics', focusTag: 'AWS' },
          { topicSlug: 'interview', lessonId: 'interview-lesson-1', title: 'STAR Storytelling & Quantified Impact', courseLabel: 'Interview Prep', focusTag: '16 LPs' },
        ],
        dsaDays: [
          { lessonId: 'dsa-day-7', dayNumber: 7, title: 'Arrays & Prefix Basics', pattern: 'Arrays', tier: 'Basic' },
          { lessonId: 'dsa-day-8', dayNumber: 8, title: 'Two Pointers Technique', pattern: 'Two Pointers', tier: 'Basic' },
          { lessonId: 'dsa-day-9', dayNumber: 9, title: 'Sliding Window Technique', pattern: 'Sliding Window', tier: 'Basic' },
          { lessonId: 'dsa-day-19', dayNumber: 19, title: 'Hash Maps & Hash Sets', pattern: 'Hashing', tier: 'Basic' },
          { lessonId: 'dsa-day-30', dayNumber: 30, title: 'Stack Operations & Parsing', pattern: 'Stack', tier: 'Basic' },
          { lessonId: 'dsa-day-32', dayNumber: 32, title: 'Monotonic Stack', pattern: 'Next Greater / Rain', tier: 'Intermediate' },
          { lessonId: 'dsa-day-35', dayNumber: 35, title: 'LRU Cache Design', pattern: 'O(1) Cache LLD', tier: 'Intermediate' },
          { lessonId: 'dsa-day-38', dayNumber: 38, title: 'Binary Tree - BFS Level Order', pattern: 'Tree BFS', tier: 'Intermediate' },
          { lessonId: 'dsa-day-48', dayNumber: 48, title: 'Kth Largest / Top-K Patterns', pattern: 'Heap', tier: 'Intermediate' },
          { lessonId: 'dsa-day-51', dayNumber: 51, title: 'Graph BFS (Grid / Rotting Oranges)', pattern: 'Multi-Source BFS', tier: 'Intermediate' },
          { lessonId: 'dsa-day-53', dayNumber: 53, title: "Topological Sort (Kahn's)", pattern: 'Order Dependencies', tier: 'Advanced' },
          { lessonId: 'dsa-day-77', dayNumber: 77, title: 'DP - Unbounded Knapsack & Coins', pattern: 'DP', tier: 'Advanced' },
        ],
        hldModules: [
          {
            id: 'amz-hld-orders',
            title: 'Design Amazon Prime Day Order & Inventory System',
            scaleTarget: '100K+ orders/min · Zero overselling',
            prompt: 'Prevent double-charging or negative inventory during flash sales while decoupling payment and fulfillment.',
            keyComponents: ['Idempotency Keys', 'Optimistic Locking / Lease Inventory', 'Transactional Outbox + SQS', 'Orchestrated Saga'],
            tradeoffs: 'Short-TTL inventory reservations (10m cart hold) vs decrement-on-checkout to balance conversion & UX.',
            lessonRef: { topicSlug: 'system-design', lessonId: 'system-design-lesson-11', label: 'Saga Pattern & Outbox' },
          },
          {
            id: 'amz-hld-notif',
            title: 'Design Multi-Channel Notification & Alerting Platform',
            scaleTarget: '50M notifications/hr · Priority queues',
            prompt: 'Dispatch SMS, Push, and Email reliably with rate limits, user preferences, and dead-letter retries.',
            keyComponents: ['Priority SQS Topics', 'Template Service', 'Worker Rate Limiters', 'DLQ & Exponential Backoff'],
            tradeoffs: 'Separate queues per channel & priority prevents slow SMS providers from blocking OTP/security alerts.',
            lessonRef: { topicSlug: 'system-design', lessonId: 'system-design-lesson-7', label: 'Queues & Event Logs' },
          },
        ],
        lldModules: [
          {
            id: 'amz-lld-locker',
            title: 'Design Amazon Locker & Package Delivery System',
            prompt: 'Assign optimal smallest fitting locker (S/M/L), generate 6-digit pickup codes, handle expiration, and open compartments.',
            patterns: ['Strategy (SlotAssignment)', 'State Pattern', 'Factory'],
            coreClasses: ['LockerHub', 'Compartment', 'Package', 'SlotAssignmentStrategy', 'PickupCode'],
            edgeCases: 'Package larger than max compartment, expired code reclamation, concurrent courier drops.',
            lessonRef: { topicSlug: 'interview', lessonId: 'interview-lesson-7', label: 'Clean API & State Contracts' },
          },
          {
            id: 'amz-lld-parking',
            title: 'Design a Multi-Floor Parking Lot & Pricing Engine',
            prompt: 'Support motorcycle/car/EV/truck spots, entry/exit gates, concurrency locks, and pluggable hourly/surge pricing.',
            patterns: ['Strategy (Pricing)', 'Observer (DisplayBoard)', 'Singleton/Registry'],
            coreClasses: ['ParkingLot', 'Floor', 'ParkingSpot', 'Ticket', 'PricingStrategy'],
            edgeCases: 'Two cars arriving at same spot concurrently, EV charger billing, full-floor display update.',
          },
        ],
        problems: [
          { id: 'two-sum', whyAsked: 'Core hash lookup speed check' },
          { id: 'dp-best-time-stock', whyAsked: 'Top Amazon Easy OA warmup' },
          { id: 'stk-valid-parentheses', whyAsked: 'Clean stack parsing OA warmup' },
          { id: 'lst-merge-sorted', whyAsked: 'Linked-list / sorted merge baseline' },
          { id: 'map-lru-cache', whyAsked: 'Amazon top-3 most frequent SDE coding/LLD problem' },
          { id: 'mat-number-of-islands', whyAsked: 'Grid DFS/BFS staple' },
          { id: 'lst-merge-intervals', whyAsked: 'OA favorite for scheduling windows' },
          { id: 'map-top-k-frequent', whyAsked: 'Top-K frequent items / product rankings' },
          { id: 'lst-product-except-self', whyAsked: 'Prefix/suffix O(1) space without division' },
          { id: 'dp-house-robber-circular', whyAsked: 'State-transition DP classic' },
          { id: 'lst-trapping-rain-water', whyAsked: 'Hard pointer/stack filter' },
          { id: 'lst-sliding-window-max', whyAsked: 'Monotonic deque OA hard filter' },
        ],
        externalQuestions: [
          { number: 1, title: 'Two Sum', slug: 'two-sum', difficulty: 'Easy', pattern: 'Hash Map', frequency: 'Very High', hint: 'One-pass dictionary complement lookup.', portalProblemId: 'two-sum' },
          { number: 20, title: 'Valid Parentheses', slug: 'valid-parentheses', difficulty: 'Easy', pattern: 'Stack', frequency: 'Very High', hint: 'Stack matches open/close pairs.', portalProblemId: 'stk-valid-parentheses' },
          { number: 21, title: 'Merge Two Sorted Lists', slug: 'merge-two-sorted-lists', difficulty: 'Easy', pattern: 'Linked List', frequency: 'High', hint: 'Dummy sentinel node simplifies head handling.', portalProblemId: 'lst-merge-sorted' },
          { number: 121, title: 'Best Time to Buy and Sell Stock', slug: 'best-time-to-buy-and-sell-stock', difficulty: 'Easy', pattern: 'Greedy', frequency: 'Very High', hint: 'Maintain lowest price seen so far.', portalProblemId: 'dp-best-time-stock' },
          { number: 3, title: 'Longest Substring Without Repeating Characters', slug: 'longest-substring-without-repeating-characters', difficulty: 'Medium', pattern: 'Sliding Window', frequency: 'Very High', hint: 'Move left pointer past duplicate index.' },
          { number: 5, title: 'Longest Palindromic Substring', slug: 'longest-palindromic-substring', difficulty: 'Medium', pattern: 'Expand Around Center', frequency: 'High', hint: 'Expand odd (i,i) and even (i,i+1) centers.', portalProblemId: 'str-longest-palindromic-substring' },
          { number: 46, title: 'Permutations', slug: 'permutations', difficulty: 'Medium', pattern: 'Backtracking', frequency: 'High', hint: 'Track used set or swap in-place.', portalProblemId: 'rec-permutations' },
          { number: 53, title: 'Maximum Subarray', slug: 'maximum-subarray', difficulty: 'Medium', pattern: 'Kadane', frequency: 'High', hint: 'cur = max(x, cur + x).', portalProblemId: 'max-subarray' },
          { number: 78, title: 'Subsets', slug: 'subsets', difficulty: 'Medium', pattern: 'Backtracking', frequency: 'High', hint: 'Include / exclude branch recursion.', portalProblemId: 'rec-subsets' },
          { number: 138, title: 'Copy List with Random Pointer', slug: 'copy-list-with-random-pointer', difficulty: 'Medium', pattern: 'Linked List / Hash', frequency: 'Very High', hint: 'Map old_node -> new_node, then wire next & random.' },
          { number: 146, title: 'LRU Cache', slug: 'lru-cache', difficulty: 'Medium', pattern: 'Design (Hash + DLL)', frequency: 'Very High', hint: 'O(1) get/put with OrderedDict or custom DLL.', portalProblemId: 'map-lru-cache' },
          { number: 200, title: 'Number of Islands', slug: 'number-of-islands', difficulty: 'Medium', pattern: 'Graph BFS/DFS', frequency: 'Very High', hint: 'Mark visited cells in-place on grid.', portalProblemId: 'mat-number-of-islands' },
          { number: 253, title: 'Meeting Rooms II', slug: 'meeting-rooms-ii', difficulty: 'Medium', pattern: 'Min-Heap / Sweep', frequency: 'Very High', hint: 'Heap top is earliest-ending meeting.' },
          { number: 348, title: 'Design Tic-Tac-Toe', slug: 'design-tic-tac-toe', difficulty: 'Medium', pattern: 'LLD / O(1) Counters', frequency: 'High', hint: 'Track row[r], col[c], diag, antiDiag sums (+1/-1).' },
          { number: 937, title: 'Reorder Data in Log Files', slug: 'reorder-data-in-log-files', difficulty: 'Medium', pattern: 'Custom Sort', frequency: 'Very High', hint: 'Tuple sort key: (0, content, id) vs (1,).' },
          { number: 994, title: 'Rotting Oranges', slug: 'rotting-oranges', difficulty: 'Medium', pattern: 'Multi-Source BFS', frequency: 'Very High', hint: 'Seed queue with all initially rotten cells at minute 0.', portalProblemId: 'co-rotting-oranges' },
          { number: 42, title: 'Trapping Rain Water', slug: 'trapping-rain-water', difficulty: 'Hard', pattern: 'Two Pointers', frequency: 'Very High', hint: 'Two pointers converging from ends.', portalProblemId: 'lst-trapping-rain-water' },
          { number: 239, title: 'Sliding Window Maximum', slug: 'sliding-window-maximum', difficulty: 'Hard', pattern: 'Monotonic Deque', frequency: 'Very High', hint: 'Pop smaller elements from back, stale indices from front.', portalProblemId: 'lst-sliding-window-max' },
          { number: 297, title: 'Serialize and Deserialize Binary Tree', slug: 'serialize-and-deserialize-binary-tree', difficulty: 'Hard', pattern: 'Tree Preorder / BFS', frequency: 'High', hint: 'Encode nulls explicitly with "#" markers.' },
          { number: 1274, title: 'Number of Ships in a Rectangle', slug: 'number-of-ships-in-a-rectangle', difficulty: 'Hard', pattern: '2D Divide & Conquer', frequency: 'High', hint: 'Quadtree split into 4 quadrants; prune when !hasShips.' },
        ],
        mocks: [
          { kind: 'quiz', slug: 'system-design', label: 'System Design Proctored Exam', mode: 'proctored' },
          { kind: 'cert', slug: 'aws-saa-c03', label: 'AWS Solutions Architect Simulator', mode: 'practice' },
          { kind: 'quiz', slug: 'dsa-phase-7-9', label: 'Heaps & Graphs Checkpoint', mode: 'proctored' },
        ],
        behavioralPrompts: [
          { prompt: 'Tell me about a time you took ownership of a broken system outside your immediate scope.', signal: 'Ownership', frameworkHint: 'Highlight proactive triage, fixing root cause, and building automated safeguards.' },
          { prompt: 'Describe a time you had to make a quick technical decision with incomplete data.', signal: 'Bias for Action', frameworkHint: 'Explain how you evaluated reversible vs irreversible risk (one-way vs two-way door).' },
          { prompt: 'Tell me about a time you disagreed with your manager or senior engineer.', signal: 'Disagree & Commit', frameworkHint: 'Show respectful data-backed debate, and full commitment once the decision was made.' },
        ],
      },
      {
        roleKey: 'amazon-de',
        roleCategory: 'Data Engineer',
        roleTitle: 'Data Engineer (AWS / Lakehouse)',
        targetLevel: 'L4 – L6',
        estimatedWeeks: 8,
        summary: 'SQL analytical joins & windows, AWS S3/Redshift/Glue lakehouse modeling, Spark skew tuning, and Customer Obsession LPs.',
        interviewFormat: ['SQL + Python Screen', 'Data Modeling Round', 'AWS Pipeline Design', 'LPs & Bar Raiser'],
        foundationLessons: CORE_DATA_FOUNDATIONS,
        courseLessons: [
          { topicSlug: 'data-engineering', lessonId: 'data-engineering-lesson-1', title: 'Medallion & Pipeline Architecture', courseLabel: 'Data Engineering', focusTag: 'Lakehouse' },
          { topicSlug: 'pyspark', lessonId: 'pyspark-lesson-1', title: 'PySpark Partitioning & Shuffle Optimization', courseLabel: 'PySpark', focusTag: 'Big Data' },
          { topicSlug: 'iceberg-lakehouse', lessonId: 'iceberg-lakehouse-lesson-1', title: 'Apache Iceberg Open Table Format', courseLabel: 'Iceberg', focusTag: 'ACID Tables' },
          { topicSlug: 'interview', lessonId: 'interview-lesson-6', title: 'Batch vs Streaming & Late Data', courseLabel: 'Interview Prep', focusTag: 'Pipelines' },
        ],
        dsaDays: [
          { lessonId: 'dsa-day-19', dayNumber: 19, title: 'Hash Maps & Hash Sets', pattern: 'In-Memory Joins', tier: 'Basic' },
          { lessonId: 'dsa-day-49', dayNumber: 49, title: 'Merge K Sorted Lists', pattern: 'K-Way Compaction', tier: 'Intermediate' },
        ],
        hldModules: [
          {
            id: 'amz-de-lake',
            title: 'Design an AWS S3 + Iceberg + Redshift Lakehouse',
            scaleTarget: '50 TB/day · Sub-hour SLA',
            prompt: 'Unify Kinesis clickstreams and RDS CDC into Bronze/Silver/Gold Iceberg tables with cost-aware compaction.',
            keyComponents: ['Kinesis / Kafka', 'Spark Structured Streaming', 'Iceberg Compaction & Z-Order', 'Glue Catalog'],
            tradeoffs: 'Z-Order clustering speeds multi-column analytics vs compaction compute budget.',
            lessonRef: { topicSlug: 'interview', lessonId: 'interview-lesson-8', label: 'Data Quality & WAP Gates' },
          },
        ],
        lldModules: [
          {
            id: 'amz-de-lld-dq',
            title: 'Design a Configurable Data Quality Validation Framework',
            prompt: 'Run null-rate, schema-drift, and freshness assertions on batches before swapping production partitions.',
            patterns: ['Rule / Specification Pattern', 'Builder'],
            coreClasses: ['QualitySuite', 'ExpectationRule', 'AuditReport', 'PublisherGate'],
            edgeCases: 'Zero-row empty partition, backwards-incompatible column rename.',
            lessonRef: { topicSlug: 'interview', lessonId: 'interview-lesson-8', label: 'Write-Audit-Publish Gate' },
          },
        ],
        problems: [
          { id: 'sql-agg2-cohort-retention', whyAsked: 'E-commerce Prime cohort retention analysis' },
          { id: 'sql-product-pair-affinity', whyAsked: 'Frequently bought together self-join' },
          { id: 'sql-win-dedup-cdc-stream', whyAsked: 'DMS / CDC stream deduplication' },
          { id: 'sql-cte-multi-step-funnel', whyAsked: 'Checkout conversion funnel SQL' },
          { id: 'de-merge-intervals', whyAsked: 'Python SLA window merging' },
        ],
        externalQuestions: [
          { number: 180, title: 'Consecutive Numbers', slug: 'consecutive-numbers', difficulty: 'Medium', pattern: 'SQL LAG/LEAD', frequency: 'Very High', hint: 'Compare num with LAG(num, 1) and LAG(num, 2).', portalProblemId: 'sql-win-consecutive-streak' },
          { number: 570, title: 'Managers with at Least 5 Direct Reports', slug: 'managers-with-at-least-5-direct-reports', difficulty: 'Medium', pattern: 'SQL Self Join / Group By', frequency: 'High', hint: 'GROUP BY managerId HAVING COUNT(*) >= 5.' },
          { number: 1174, title: 'Immediate Food Delivery II', slug: 'immediate-food-delivery-ii', difficulty: 'Medium', pattern: 'SQL First Order', frequency: 'High', hint: 'Filter to first order per customer_id using ROW_NUMBER() = 1.' },
          { number: 1934, title: 'Confirmation Rate', slug: 'confirmation-rate', difficulty: 'Medium', pattern: 'SQL Left Join + AVG', frequency: 'High', hint: 'LEFT JOIN Confirmations and AVG(CASE WHEN action="confirmed" THEN 1 ELSE 0 END).' },
        ],
        mocks: [
          { kind: 'cert', slug: 'aws-dea-c01', label: 'AWS Data Engineer (DEA-C01) Simulator', mode: 'proctored' },
          { kind: 'quiz', slug: 'pyspark', label: 'PySpark Tuning Proctored Quiz', mode: 'proctored' },
        ],
        behavioralPrompts: [
          { prompt: 'Tell me about a time you dove deep into pipeline metrics to catch a root cause everyone missed.', signal: 'Dive Deep', frameworkHint: 'Describe inspecting query plans, skew distributions, or row-level lineage.' },
        ],
      },
    ],
  },

  {
    id: 'meta',
    name: 'Meta',
    shortTag: 'High-Speed Coding (2 Qs / 45m) + Product Infra',
    headquarters: 'Menlo Park, CA · Bengaluru / London',
    oaPlatform: 'CodeSignal / CoderPad (No code execution in live loops)',
    gradient: 'from-[#0b1f3a] via-[#113b75] to-[#0064e0]',
    description:
      'Meta interviews are famous for speed and precision: candidates are expected to solve TWO medium coding problems cleanly in 45 minutes with manual dry-run tracing (often without pressing Run), followed by Product/Infrastructure System Design and Jedi behavioral rounds.',
    barSummary:
      '1× Screening (2 Qs in 45m) → 2× Coding Onsite (2 Qs in 45m ea) → 1× Product/Infra Design → 1× Jedi Behavioral.',
    campusTips: [
      'Practice solving 2 medium problems in 35 minutes flat—spend max 15–18 minutes on Question 1.',
      'Meta almost always asks tree BFS/DFS (Right Side View, Vertical Order, LCA) and interval/string pointers (Valid Palindrome II, Merge Intervals).',
      'Always hand-trace your code on a 3-element test case before declaring you are done.',
    ],
    payScales: [
      { level: 'Intern (College)', titleExample: 'SWE Intern', indiaComp: '₹1.2L+ / mo', usComp: '$9,000 – $10,500 / mo', breakdown: 'Monthly stipend + corporate housing' },
      { level: 'New Grad / Entry', titleExample: 'E3 (SWE I)', indiaComp: '₹40 – ₹52 LPA', usComp: '$180K – $225K', breakdown: 'Base ~$145K + sign-on + strong Y1 RSUs' },
      { level: 'Mid-Level', titleExample: 'E4 (SWE II)', indiaComp: '₹70 – ₹1.0 Cr', usComp: '$275K – $365K', breakdown: 'Base + 10% bonus + RSU grants' },
      { level: 'Senior', titleExample: 'E5 (Senior SWE)', indiaComp: '₹1.2 Cr – ₹1.8 Cr', usComp: '$420K – $540K', breakdown: 'High equity + PSC performance multipliers' },
    ],
    signalWeights: [
      { label: 'Speed Coding (2 Qs / 45m)', pct: 45 },
      { label: 'Product / Infra HLD', pct: 30 },
      { label: 'Manual Dry-Run & Edge Cases', pct: 15 },
      { label: 'Behavioral (Move Fast)', pct: 10 },
    ],
    rounds: [
      { name: 'Coding Screen', duration: '45 min', focus: '2 coding questions (arrays, strings, trees, BFS) solved with manual trace.' },
      { name: 'Onsite Coding (×2)', duration: '45 min ea', focus: 'Optimal Big-O + zero off-by-one bugs.' },
      { name: 'Product / Infra Design', duration: '45 min', focus: 'News Feed, Messenger, Live Reactions, or Ad Click Aggregation.' },
      { name: 'Behavioral (Jedi)', duration: '45 min', focus: 'Conflict resolution, shipping fast, learning from failure.' },
    ],
    cultureTitle: 'Meta Execution Signals',
    culturePrinciples: [
      'Pace strictly: Q1 done by minute 18, Q2 done by minute 38, leaving time for questions.',
      'For Data Engineer roles, nail 5 rapid SQL + 5 rapid Python questions in the screening round.',
    ],
    roles: [
      {
        roleKey: 'meta-swe',
        roleCategory: 'Software Engineer',
        roleTitle: 'Software Engineer (New Grad E3 – E5)',
        targetLevel: 'Intern / E3 / E4 / E5',
        estimatedWeeks: 10,
        summary: 'Fast, clean Python/DSA execution from basics + high-fanout social product HLD (News Feed & Chat) + Top 20 Meta LeetCode speed bank.',
        interviewFormat: ['2-Q Coding Screen', '2× Coding Onsite', 'Product/Infra Design', 'Behavioral (Jedi)'],
        foundationLessons: CORE_SWE_FOUNDATIONS,
        courseLessons: [
          { topicSlug: 'system-design', lessonId: 'system-design-lesson-1', title: 'Napkin Math: QPS, Storage & Bandwidth (Interactive)', courseLabel: 'System Design', focusTag: 'Feed Sizing' },
          { topicSlug: 'system-design', lessonId: 'system-design-lesson-6', title: 'Caching Strategies & Stampede Protection', courseLabel: 'System Design', focusTag: 'Memcache/TAO' },
          { topicSlug: 'system-design', lessonId: 'system-design-lesson-5', title: 'Horizontal Sharding & Celebrity Hotspots', courseLabel: 'System Design', focusTag: 'Fan-out' },
          { topicSlug: 'dsa-python', lessonId: 'dsa-python-lesson-8', title: 'Trees, BFS Level Order & DFS', courseLabel: 'DSA Python', focusTag: 'Tree Speed' },
          { topicSlug: 'interview', lessonId: 'interview-lesson-3', title: 'Live Coding Speed & Clean Dry-Run Style', courseLabel: 'Interview Prep', focusTag: 'Speed' },
        ],
        dsaDays: [
          { lessonId: 'dsa-day-8', dayNumber: 8, title: 'Two Pointers Technique', pattern: 'String & Array Scans', tier: 'Basic' },
          { lessonId: 'dsa-day-10', dayNumber: 10, title: 'Prefix Sum & Subarray Sum', pattern: 'Prefix Hashing', tier: 'Basic' },
          { lessonId: 'dsa-day-32', dayNumber: 32, title: 'Monotonic Stack', pattern: 'Buildings / Calculator', tier: 'Intermediate' },
          { lessonId: 'dsa-day-38', dayNumber: 38, title: 'Binary Tree - BFS Level Order', pattern: 'Right Side / Vertical Order', tier: 'Intermediate' },
          { lessonId: 'dsa-day-41', dayNumber: 41, title: 'Lowest Common Ancestor', pattern: 'Parent Pointers / DFS', tier: 'Intermediate' },
          { lessonId: 'dsa-day-51', dayNumber: 51, title: 'Graph BFS Traversal', pattern: 'Shortest Path in Binary Matrix', tier: 'Intermediate' },
          { lessonId: 'dsa-day-66', dayNumber: 66, title: 'Backtracking - Subsets', pattern: 'Combinatorial Search', tier: 'Advanced' },
        ],
        hldModules: [
          {
            id: 'meta-hld-feed',
            title: 'Design Instagram / Facebook News Feed',
            scaleTarget: '500M DAU · Hybrid Fan-Out',
            prompt: 'Balance fan-out-on-write for normal users with fan-out-on-read for celebrities (10M+ followers).',
            keyComponents: ['Post Write Service', 'Hybrid Fan-out Workers', 'Redis Timeline Cache', 'ML Ranking Hydration'],
            tradeoffs: 'Pure push overwhelms queues on celebrity posts; hybrid push/pull keeps read latency <100ms.',
            lessonRef: { topicSlug: 'system-design', lessonId: 'system-design-lesson-5', label: 'Hotspot Mitigation' },
          },
          {
            id: 'meta-hld-chat',
            title: 'Design WhatsApp / Messenger Real-Time Chat',
            scaleTarget: '100B msgs/day · E2E & Presence',
            prompt: 'Maintain persistent WebSocket gateways, offline message queues, read receipts, and group fan-out.',
            keyComponents: ['Stateful WebSocket Gateways', 'Service Discovery', 'Partitioned Message Store', 'Push Fallback'],
            tradeoffs: 'At-least-once delivery with client message sequence IDs ensures ordering & zero lost messages.',
            lessonRef: { topicSlug: 'system-design', lessonId: 'system-design-lesson-4', label: 'Storage Engines & Replication' },
          },
        ],
        lldModules: [
          {
            id: 'meta-lld-iter',
            title: 'Design a Paginated Feed Cursor & Rate-Safe Fetcher',
            prompt: 'Build deterministic cursor pagination unaffected by live inserts/deletes in chronological feeds.',
            patterns: ['Iterator Pattern', 'Cursor Encoding'],
            coreClasses: ['FeedCursor', 'TimelinePage', 'FeedService', 'RankHydrator'],
            edgeCases: 'Deleted cursor anchor item, duplicate timestamps, empty feed page.',
          },
        ],
        problems: [
          { id: 'ptr-valid-palindrome-ii', whyAsked: 'Top Meta phone-screen classic (1 deletion allowed)' },
          { id: 'ptr-move-zeroes', whyAsked: 'Fast in-place two-pointer warmup' },
          { id: 'map-subarray-sum-k', whyAsked: 'Prefix-sum + hashmap top Meta question' },
          { id: 'lst-merge-intervals', whyAsked: 'Interval merge / intersection speed drill' },
          { id: 'lst-product-except-self', whyAsked: 'O(N) prefix/suffix array product' },
          { id: 'stk-decode-string', whyAsked: 'Stack parsing speed test' },
          { id: 'rec-generate-parentheses', whyAsked: 'Clean backtracking under time limit' },
          { id: 'srt-kth-largest', whyAsked: 'Quickselect / heap O(N) average discussion' },
        ],
        externalQuestions: [
          { number: 125, title: 'Valid Palindrome', slug: 'valid-palindrome', difficulty: 'Easy', pattern: 'Two Pointers', frequency: 'Very High', hint: 'Skip non-alphanumeric chars from both ends.', portalProblemId: 'valid-palindrome' },
          { number: 278, title: 'First Bad Version', slug: 'first-bad-version', difficulty: 'Easy', pattern: 'Binary Search', frequency: 'High', hint: 'Lower-bound binary search mid = lo + (hi - lo)//2.' },
          { number: 283, title: 'Move Zeroes', slug: 'move-zeroes', difficulty: 'Easy', pattern: 'Two Pointers', frequency: 'Very High', hint: 'Swap non-zeros forward using write pointer.', portalProblemId: 'ptr-move-zeroes' },
          { number: 349, title: 'Intersection of Two Arrays', slug: 'intersection-of-two-arrays', difficulty: 'Easy', pattern: 'Hash Set', frequency: 'High', hint: 'Set intersection or sorted two pointers.', portalProblemId: 'map-intersection-unique' },
          { number: 415, title: 'Add Strings', slug: 'add-strings', difficulty: 'Easy', pattern: 'Math / String', frequency: 'Very High', hint: 'Add digits right-to-left with carry.' },
          { number: 680, title: 'Valid Palindrome II', slug: 'valid-palindrome-ii', difficulty: 'Easy', pattern: 'Two Pointers', frequency: 'Very High', hint: 'On mismatch, check s[l+1..r] or s[l..r-1].', portalProblemId: 'ptr-valid-palindrome-ii' },
          { number: 56, title: 'Merge Intervals', slug: 'merge-intervals', difficulty: 'Medium', pattern: 'Intervals', frequency: 'Very High', hint: 'Sort by start; merge overlapping intervals.', portalProblemId: 'lst-merge-intervals' },
          { number: 71, title: 'Simplify Path', slug: 'simplify-path', difficulty: 'Medium', pattern: 'Stack', frequency: 'Very High', hint: 'Split by "/", pop on "..", skip "." and "".' },
          { number: 133, title: 'Clone Graph', slug: 'clone-graph', difficulty: 'Medium', pattern: 'Graph DFS/BFS', frequency: 'Very High', hint: 'HashMap old_node -> cloned_node avoids cycles.' },
          { number: 199, title: 'Binary Tree Right Side View', slug: 'binary-tree-right-side-view', difficulty: 'Medium', pattern: 'Tree BFS', frequency: 'Very High', hint: 'Record last node popped at each BFS level.' },
          { number: 215, title: 'Kth Largest Element in an Array', slug: 'kth-largest-element-in-an-array', difficulty: 'Medium', pattern: 'Quickselect / Heap', frequency: 'Very High', hint: 'Min-heap of size K or randomized Quickselect.', portalProblemId: 'srt-kth-largest' },
          { number: 236, title: 'Lowest Common Ancestor of a Binary Tree', slug: 'lowest-common-ancestor-of-a-binary-tree', difficulty: 'Medium', pattern: 'Tree Recursion', frequency: 'Very High', hint: 'Return root if root==p or q, or both left & right non-null.' },
          { number: 314, title: 'Binary Tree Vertical Order Traversal', slug: 'binary-tree-vertical-order-traversal', difficulty: 'Medium', pattern: 'BFS + Column Map', frequency: 'Very High', hint: 'BFS tracks (node, col) from min_col to max_col.' },
          { number: 560, title: 'Subarray Sum Equals K', slug: 'subarray-sum-equals-k', difficulty: 'Medium', pattern: 'Prefix Sum + Hash', frequency: 'Very High', hint: 'Count prefix_sum - k occurrences in dict.', portalProblemId: 'map-subarray-sum-k' },
          { number: 986, title: 'Interval List Intersections', slug: 'interval-list-intersections', difficulty: 'Medium', pattern: 'Two Pointers', frequency: 'Very High', hint: 'Intersection is [max(a0,b0), min(a1,b1)]; advance smaller end.' },
        ],
        mocks: [
          { kind: 'quiz', slug: 'dsa-python', label: 'DSA Python Speed Quiz', mode: 'proctored' },
          { kind: 'quiz', slug: 'system-design', label: 'System Design Proctored Exam', mode: 'proctored' },
        ],
        behavioralPrompts: [
          { prompt: 'Tell me about a project you shipped quickly and what trade-offs you consciously accepted.', signal: 'Move Fast', frameworkHint: 'Highlight iteration speed, feature flags, and follow-up hardening.' },
          { prompt: 'Describe receiving constructive criticism from a teammate and how you acted on it.', signal: 'Feedback Culture', frameworkHint: 'Demonstrate openness, concrete behavioral change, and improved outcome.' },
        ],
      },
      {
        roleKey: 'meta-de',
        roleCategory: 'Data Engineer',
        roleTitle: 'Data Engineer (Product Analytics)',
        targetLevel: 'IC3 – IC5',
        estimatedWeeks: 7,
        summary: 'Rapid-fire SQL + Python data manipulation paired with product schema design (News Feed, Marketplace, Reels).',
        interviewFormat: ['50-min SQL + Python Screen', '2× Product Sense & Data Modeling', 'Pipeline Coding', 'Behavioral'],
        foundationLessons: CORE_DATA_FOUNDATIONS,
        courseLessons: [
          { topicSlug: 'data-modeling', lessonId: 'data-modeling-lesson-1', title: 'Dimensional & Event Data Modeling', courseLabel: 'Data Modeling', focusTag: 'Star Schema' },
          { topicSlug: 'interview', lessonId: 'interview-lesson-2', title: 'SQL Interview Patterns: Windows & Retention', courseLabel: 'Interview Prep', focusTag: 'SQL Speed' },
          { topicSlug: 'interview', lessonId: 'interview-lesson-4', title: 'Star Schema vs OBT & Grain Selection', courseLabel: 'Interview Prep', focusTag: 'Modeling' },
        ],
        dsaDays: [
          { lessonId: 'dsa-day-5', dayNumber: 5, title: 'Lists, Tuples, Sets & Dictionaries', pattern: 'Python Data Manipulation', tier: 'Basic' },
          { lessonId: 'dsa-day-20', dayNumber: 20, title: 'Frequency Counting Pattern', pattern: 'Metric Aggregation', tier: 'Basic' },
        ],
        hldModules: [
          {
            id: 'meta-de-reels',
            title: 'Product Data Model: Instagram Reels Engagement & Watch Time',
            scaleTarget: '10B+ events/day',
            prompt: 'Define exact fact table grains, handle video pause/seek heartbeats, and compute DAU/WAU stickiness.',
            keyComponents: ['Heartbeat Sessionizer', 'Fact_Video_Watches', 'Dim_Creator & Dim_Content', 'Pre-Aggregated Cube'],
            tradeoffs: 'Accumulating snapshot vs event-level fact table for funnel attribution.',
            lessonRef: { topicSlug: 'interview', lessonId: 'interview-lesson-9', label: 'Event Tracking HLD' },
          },
        ],
        lldModules: [
          {
            id: 'meta-de-lld-metric',
            title: 'Design a Rolling Engagement & Anomaly Detector in Python',
            prompt: 'Process unsorted event dictionaries into daily retention cohorts and flag >20% metric drops.',
            patterns: ['Pipeline / Filter Chain'],
            coreClasses: ['EventCleaner', 'CohortBuilder', 'AnomalyChecker'],
            edgeCases: 'Zero-traffic days, timezone midnight splits, late-arriving mobile batches.',
          },
        ],
        problems: [
          { id: 'sql-adv-rolling-7d-wau', whyAsked: 'Classic Meta DAU/WAU stickiness metric SQL' },
          { id: 'sql-mutual-follows-recommendation', whyAsked: 'Social graph friend/group recommendation SQL' },
          { id: 'sql-ses-streak-qualified-users', whyAsked: 'Consecutive active day streak SQL' },
          { id: 'sql-conditional-agg-funnel', whyAsked: 'Product conversion funnel SQL' },
          { id: 'de-log-level-counts', whyAsked: 'Fast Python dictionary aggregation' },
          { id: 'de-sessionize', whyAsked: 'Python user session grouping' },
        ],
        externalQuestions: [
          { number: 1141, title: 'User Activity for the Past 30 Days I', slug: 'user-activity-for-the-past-30-days-i', difficulty: 'Easy', pattern: 'SQL Date Filter', frequency: 'High', hint: 'COUNT(DISTINCT user_id) between date range.', portalProblemId: 'sql-adv-rolling-7d-wau' },
          { number: 602, title: 'Friend Requests II: Who Has the Most Friends', slug: 'friend-requests-ii-who-has-the-most-friends', difficulty: 'Medium', pattern: 'SQL UNION ALL', frequency: 'Very High', hint: 'UNION ALL requester_id and accepter_id, then count.' },
          { number: 1321, title: 'Restaurant Growth', slug: 'restaurant-growth', difficulty: 'Medium', pattern: 'SQL 7-Day Rolling Window', frequency: 'High', hint: 'Aggregate per day first, then ROWS BETWEEN 6 PRECEDING AND CURRENT ROW.', portalProblemId: 'sql-win-rolling-7d-active-spend' },
        ],
        mocks: [
          { kind: 'quiz', slug: 'data-modeling', label: 'Data Modeling Exam', mode: 'proctored' },
          { kind: 'quiz', slug: 'sql', label: 'SQL Mastery Proctored Quiz', mode: 'proctored' },
        ],
        behavioralPrompts: [
          { prompt: 'What product metric would you choose to measure success for a brand-new feature, and what guardrail protects it?', signal: 'Product Sense', frameworkHint: 'Pair a North Star engagement metric with a latency/spam/churn guardrail.' },
        ],
      },
    ],
  },

  {
    id: 'microsoft',
    name: 'Microsoft',
    shortTag: 'Practical Coding + OOD/LLD + Cloud & AI',
    headquarters: 'Redmond, WA · Hyderabad / Bengaluru / Noida',
    oaPlatform: 'Codility / HackerRank (2–3 Practical Coding Tasks)',
    gradient: 'from-[#111827] via-[#1e293b] to-[#0078d4]',
    description:
      'Microsoft is a top campus recruiter across India and the US, valuing clean, bug-free modular code, strong Linked List / Matrix / Tree fundamentals, Object-Oriented Design, and collaborative Growth Mindset.',
    barSummary:
      'Codility OA → 3–4 Virtual/Onsite Loops covering practical DSA (strings, matrices, linked lists, trees), OOD/LLD, Cloud/System Architecture, and As-Appropriate final round.',
    campusTips: [
      'Microsoft Codility OAs heavily test edge-case correctness on strings, matrices, and greedy arrays—write thorough boundary tests.',
      'Microsoft Engage / SWE Internships convert at high rates when you demonstrate clean code structure and mentorship receptiveness.',
    ],
    payScales: [
      { level: 'Intern (College)', titleExample: 'SWE Intern', indiaComp: '₹1.0L – ₹1.25L / mo', usComp: '$8,200 – $9,800 / mo', breakdown: 'Monthly stipend + housing/relocation' },
      { level: 'New Grad / Entry', titleExample: 'L59 / L60 (SWE I)', indiaComp: '₹26 – ₹42 LPA', usComp: '$145K – $182K', breakdown: 'Base + 0–20% bonus + 4-yr MSFT stock' },
      { level: 'Mid-Level', titleExample: 'L61 / L62 (SWE II)', indiaComp: '₹45 – ₹72 LPA', usComp: '$210K – $275K', breakdown: 'Base + bonus + annual stock refresh' },
      { level: 'Senior', titleExample: 'L63 / L64 (Senior SWE)', indiaComp: '₹80L – ₹1.25 Cr', usComp: '$300K – $410K', breakdown: 'Strong stability + equity growth' },
    ],
    signalWeights: [
      { label: 'Practical DSA & Edge Cases', pct: 35 },
      { label: 'LLD / Clean OOP', pct: 25 },
      { label: 'Cloud / HLD Architecture', pct: 25 },
      { label: 'Growth Mindset & Teamwork', pct: 15 },
    ],
    rounds: [
      { name: 'Codility OA', duration: '90 min', focus: 'Strings, arrays, greedy, matrices with hidden edge-case suites.' },
      { name: 'Coding & LLD Loops (×3)', duration: '45–60 min', focus: 'Maintainable OOP APIs, linked list / tree traversals, test cases.' },
      { name: 'As-Appropriate (AA) Final', duration: '60 min', focus: 'Architecture design + leadership culture check with Group Manager.' },
    ],
    cultureTitle: 'Microsoft Growth Mindset Signals',
    culturePrinciples: [
      'Write readable, modular classes with clear method signatures and unit-testable boundaries.',
      'Discuss backwards compatibility, observability, and phased feature rollouts.',
    ],
    roles: [
      {
        roleKey: 'ms-swe',
        roleCategory: 'Software Engineer',
        roleTitle: 'Software Engineer (L59 – L63)',
        targetLevel: 'Intern / L59 / L60 / L62',
        estimatedWeeks: 9,
        summary: 'Zero-to-offer Microsoft path: Python/DSA basics → strings, matrices & trees → SOLID LLD → Cloud/Collab HLD → Top 20 Microsoft LeetCode list.',
        interviewFormat: ['Codility OA', '2× Coding + LLD', 'System Design', 'As-Appropriate'],
        foundationLessons: CORE_SWE_FOUNDATIONS,
        courseLessons: [
          { topicSlug: 'system-design', lessonId: 'system-design-lesson-2', title: 'Load Balancers & Reverse Proxies (Interactive)', courseLabel: 'System Design', focusTag: 'Routing' },
          { topicSlug: 'system-design', lessonId: 'system-design-lesson-12', title: 'Multi-Region Active-Active & Disaster Recovery', courseLabel: 'System Design', focusTag: 'Geo-DR' },
          { topicSlug: 'fastapi-backend', lessonId: 'fastapi-backend-lesson-1', title: 'Type-Safe REST APIs & Validation', courseLabel: 'FastAPI Backend', focusTag: 'API Craft' },
          { topicSlug: 'cloud', lessonId: 'cloud-lesson-1', title: 'Cloud Compute, Networking & Containers', courseLabel: 'Cloud', focusTag: 'Azure / Cloud' },
        ],
        dsaDays: [
          { lessonId: 'dsa-day-17', dayNumber: 17, title: 'Matrix / 2D Array Traversal', pattern: 'Spiral & Rotate', tier: 'Basic' },
          { lessonId: 'dsa-day-27', dayNumber: 27, title: 'Linked List Reversal Patterns', pattern: 'Pointer Rewiring', tier: 'Intermediate' },
          { lessonId: 'dsa-day-37', dayNumber: 37, title: 'Binary Tree - DFS Traversals', pattern: 'Tree Recursion', tier: 'Intermediate' },
          { lessonId: 'dsa-day-45', dayNumber: 45, title: 'Tree Serialization & Deserialization', pattern: 'Codec Design', tier: 'Advanced' },
          { lessonId: 'dsa-day-55', dayNumber: 55, title: 'Union Find (Disjoint Set)', pattern: 'Graph Components', tier: 'Advanced' },
        ],
        hldModules: [
          {
            id: 'ms-hld-collab',
            title: 'Design Real-Time Collaborative Document Editor (Office 365)',
            scaleTarget: 'Millions of concurrent docs · Conflict-free sync',
            prompt: 'Synchronize concurrent edits across users with low latency, presence cursors, and version history.',
            keyComponents: ['CRDT / Operational Transform Engine', 'WebSocket Pub/Sub', 'Snapshot + Delta Log Store', 'Region Affinity'],
            tradeoffs: 'Delta-log compression vs full document snapshots on save.',
            lessonRef: { topicSlug: 'system-design', lessonId: 'system-design-lesson-12', label: 'Multi-Region Active-Active' },
          },
        ],
        lldModules: [
          {
            id: 'ms-lld-vending',
            title: 'Design an Extensible File System / Directory Tree Searcher',
            prompt: 'Support querying files by size, extension, and regex using composable filter specifications.',
            patterns: ['Composite Pattern', 'Specification Pattern'],
            coreClasses: ['Entry', 'FileNode', 'DirectoryNode', 'FilterSpec', 'AndFilter'],
            edgeCases: 'Symlink cycles, empty directories, deep recursion limits.',
          },
        ],
        problems: [
          { id: 'lst-merge-sorted', whyAsked: 'Clean pointer manipulation classic' },
          { id: 'str-group-anagrams', whyAsked: 'Hashing & canonical key design' },
          { id: 'mat-rotate-clockwise', whyAsked: 'In-place 2D matrix transpose + reverse' },
          { id: 'mat-spiral-order', whyAsked: 'Boundary-shrinking matrix traversal' },
          { id: 'mat-set-zeroes', whyAsked: 'O(1) space matrix marker trick' },
          { id: 'str-longest-palindromic-substring', whyAsked: 'Expand-around-center clean implementation' },
          { id: 'map-lru-cache', whyAsked: 'Core LLD interview question' },
          { id: 'dp-decode-ways', whyAsked: '1D DP edge-case test' },
        ],
        externalQuestions: [
          { number: 141, title: 'Linked List Cycle', slug: 'linked-list-cycle', difficulty: 'Easy', pattern: 'Fast/Slow Pointers', frequency: 'Very High', hint: 'Tortoise and hare meet if cycle exists.' },
          { number: 206, title: 'Reverse Linked List', slug: 'reverse-linked-list', difficulty: 'Easy', pattern: 'Linked List', frequency: 'Very High', hint: 'Iterative prev/cur/nxt three-pointer swap.' },
          { number: 543, title: 'Diameter of Binary Tree', slug: 'diameter-of-binary-tree', difficulty: 'Easy', pattern: 'Tree DFS', frequency: 'High', hint: 'Update global max with left_h + right_h at each node.' },
          { number: 8, title: 'String to Integer (atoi)', slug: 'string-to-integer-atoi', difficulty: 'Medium', pattern: 'String Parsing', frequency: 'Very High', hint: 'Trim spaces, read sign, clamp 32-bit INT overflow.' },
          { number: 48, title: 'Rotate Image', slug: 'rotate-image', difficulty: 'Medium', pattern: 'Matrix', frequency: 'Very High', hint: 'Transpose matrix then reverse each row.', portalProblemId: 'mat-rotate-clockwise' },
          { number: 54, title: 'Spiral Matrix', slug: 'spiral-matrix', difficulty: 'Medium', pattern: 'Matrix', frequency: 'Very High', hint: 'Track top/bottom/left/right boundaries.', portalProblemId: 'mat-spiral-order' },
          { number: 73, title: 'Set Matrix Zeroes', slug: 'set-matrix-zeroes', difficulty: 'Medium', pattern: 'Matrix O(1) Space', frequency: 'High', hint: 'Use first row and column as in-place zero flags.', portalProblemId: 'mat-set-zeroes' },
          { number: 79, title: 'Word Search', slug: 'word-search', difficulty: 'Medium', pattern: 'Backtracking Grid', frequency: 'High', hint: 'DFS 4 directions with temporary visited marker.' },
          { number: 139, title: 'Word Break', slug: 'word-break', difficulty: 'Medium', pattern: 'DP + Hash Set', frequency: 'Very High', hint: 'dp[i] = any(dp[j] and s[j:i] in wordSet).' },
          { number: 151, title: 'Reverse Words in a String', slug: 'reverse-words-in-a-string', difficulty: 'Medium', pattern: 'Strings', frequency: 'High', hint: 'Split on whitespace and join reversed tokens.', portalProblemId: 'str-reverse-words' },
          { number: 240, title: 'Search a 2D Matrix II', slug: 'search-a-2d-matrix-ii', difficulty: 'Medium', pattern: 'Stepwise Search', frequency: 'High', hint: 'Start top-right: go left if > target, down if < target.' },
          { number: 380, title: 'Insert Delete GetRandom O(1)', slug: 'insert-delete-getrandom-o1', difficulty: 'Medium', pattern: 'Design (Array + Map)', frequency: 'Very High', hint: 'Swap removed element with last array item before pop.' },
          { number: 295, title: 'Find Median from Data Stream', slug: 'find-median-from-data-stream', difficulty: 'Hard', pattern: 'Two Heaps', frequency: 'High', hint: 'Keep balanced min-heap & max-heap.' },
        ],
        mocks: [
          { kind: 'quiz', slug: 'cloud', label: 'Cloud Architecture Exam', mode: 'proctored' },
          { kind: 'quiz', slug: 'dsa-phase-4-6', label: 'Linked Lists, Stacks & Trees Quiz', mode: 'proctored' },
        ],
        behavioralPrompts: [
          { prompt: 'Tell me about a time you learned from a major project mistake and changed your engineering habits.', signal: 'Growth Mindset', frameworkHint: 'Focus on reflection, systemic guardrails added, and teaching teammates.' },
        ],
      },
      {
        roleKey: 'ms-de',
        roleCategory: 'Data Engineer',
        roleTitle: 'Data & Fabric Engineer',
        targetLevel: 'L60 – L63',
        estimatedWeeks: 7,
        summary: 'Microsoft Fabric OneLake, Spark, SQL tuning, and DP-600/DP-700 certification readiness.',
        interviewFormat: ['SQL & Python Screen', 'Lakehouse Modeling', 'Fabric/Spark Architecture', 'Behavioral'],
        foundationLessons: CORE_DATA_FOUNDATIONS,
        courseLessons: [
          { topicSlug: 'microsoft-fabric', lessonId: 'microsoft-fabric-lesson-1', title: 'Microsoft Fabric OneLake & Lakehouse', courseLabel: 'Microsoft Fabric', focusTag: 'OneLake' },
          { topicSlug: 'power-bi', lessonId: 'power-bi-lesson-1', title: 'DirectLake & Semantic Modeling', courseLabel: 'Power BI', focusTag: 'BI Layer' },
          { topicSlug: 'data-engineering', lessonId: 'data-engineering-lesson-1', title: 'Bronze-Silver-Gold Architecture', courseLabel: 'Data Engineering', focusTag: 'Medallion' },
        ],
        dsaDays: [
          { lessonId: 'dsa-day-19', dayNumber: 19, title: 'Hash Maps & Hash Sets', pattern: 'Lookup & Joins', tier: 'Basic' },
          { lessonId: 'dsa-day-20', dayNumber: 20, title: 'Frequency Counting Pattern', pattern: 'Aggregations', tier: 'Basic' },
        ],
        hldModules: [
          {
            id: 'ms-de-fabric',
            title: 'Design an End-to-End Fabric OneLake Medallion & DirectLake BI Platform',
            scaleTarget: 'Multi-TB Delta Parquet · Zero data copy to BI',
            prompt: 'Land CDC & API data into OneLake Delta tables, enforce quality gates, and serve sub-second Power BI DirectLake.',
            keyComponents: ['Data Factory Pipelines', 'Spark Notebooks (Delta)', 'V-Order Optimization', 'DirectLake Semantic Model'],
            tradeoffs: 'DirectLake eliminates Import memory refreshes while keeping DAX speed near In-Memory.',
          },
        ],
        lldModules: [
          {
            id: 'ms-de-lld-schema',
            title: 'Design a Schema Evolution & Contract Validator',
            prompt: 'Detect breaking vs additive column changes before promoting Silver Delta tables.',
            patterns: ['Adapter', 'Validator Chain'],
            coreClasses: ['SchemaSnapshot', 'DiffChecker', 'CompatibilityPolicy'],
            edgeCases: 'Type widening (int -> bigint) vs breaking nullability changes.',
          },
        ],
        problems: [
          { id: 'sql-adv-star-schema-slice', whyAsked: 'Star schema aggregation & dimensional join' },
          { id: 'sql-cte-manager-hierarchy', whyAsked: 'Recursive hierarchy modeling' },
          { id: 'sql-etl-forward-fill-metrics', whyAsked: 'Time-series LOCF analytics' },
          { id: 'de-forward-fill', whyAsked: 'Python gap-filling ETL' },
        ],
        externalQuestions: [
          { number: 185, title: 'Department Top Three Salaries', slug: 'department-top-three-salaries', difficulty: 'Hard', pattern: 'SQL DENSE_RANK', frequency: 'High', hint: 'Rank within department partitions.', portalProblemId: 'sql-bas-top-three-salaries' },
          { number: 1179, title: 'Reformat Department Table', slug: 'reformat-department-table', difficulty: 'Easy', pattern: 'SQL Pivot', frequency: 'High', hint: 'Conditional SUM(CASE WHEN month=... THEN revenue END).' },
        ],
        mocks: [
          { kind: 'cert', slug: 'microsoft-dp-700', label: 'Microsoft DP-700 Data Engineer Simulator', mode: 'proctored' },
          { kind: 'cert', slug: 'microsoft-dp-600', label: 'Microsoft DP-600 Fabric Analytics Simulator', mode: 'practice' },
        ],
        behavioralPrompts: [
          { prompt: 'How do you align data engineering SLAs with non-technical business stakeholders?', signal: 'Customer Empathy', frameworkHint: 'Tie technical freshness SLAs to clear business reporting decisions.' },
        ],
      },
    ],
  },

  {
    id: 'uber',
    name: 'Uber',
    shortTag: 'Geo-Distributed HLD + Real-Time Streams + Machine Coding',
    headquarters: 'San Francisco, CA · Bengaluru / Hyderabad',
    oaPlatform: 'CodeSignal General Coding Assessment (70m, 4 Qs)',
    gradient: 'from-[#09090b] via-[#18181b] to-[#115e59]',
    description:
      'Uber interviews focus heavily on real-time spatial indexing (H3 hexagons), high-throughput event streaming (Kafka/Flink), graph/shortest-path/heap algorithms, and practical machine coding rounds.',
    barSummary:
      'CodeSignal OA (high score 750+ / 600 scale) → Graph/Intervals Coding → Machine Coding / LLD → Geo-Distributed System Design.',
    campusTips: [
      'Uber uses CodeSignal GCA for college screening—practice solving Q1 & Q2 in under 15 minutes and Q3 (2D matrix simulation) cleanly.',
      'Study H3 / Quadtree spatial indexing and Kafka streaming for the HLD round.',
    ],
    payScales: [
      { level: 'Intern (College)', titleExample: 'SWE Intern', indiaComp: '₹1.6L / mo', usComp: '$9,000 – $10,000 / mo', breakdown: 'Highest tier India internship stipend' },
      { level: 'New Grad / Entry', titleExample: 'SDE-1 (L3)', indiaComp: '₹45 – ₹58 LPA', usComp: '$170K – $205K', breakdown: 'Base + annual bonus + UBER RSUs' },
      { level: 'Mid-Level', titleExample: 'SDE-2 (L4)', indiaComp: '₹72 – ₹1.05 Cr', usComp: '$265K – $350K', breakdown: 'Base + equity refreshers' },
      { level: 'Senior', titleExample: 'Senior SWE (L5A)', indiaComp: '₹1.2 Cr – ₹1.7 Cr', usComp: '$390K – $500K', breakdown: 'High RSU & scope ownership' },
    ],
    signalWeights: [
      { label: 'Graphs, Heaps & CodeSignal DSA', pct: 35 },
      { label: 'Real-Time Geo / Stream HLD', pct: 35 },
      { label: 'Machine Coding / LLD', pct: 20 },
      { label: 'Culture & Ownership', pct: 10 },
    ],
    rounds: [
      { name: 'CodeSignal OA / Screen', duration: '60–70 min', focus: 'Graphs, shortest path, heaps, intervals, or 2D matrix simulation.' },
      { name: 'Machine Coding / LLD', duration: '60 min', focus: 'Working state machine / dispatching / rate limiter implementation.' },
      { name: 'Architecture HLD', duration: '60 min', focus: 'Uber Dispatch, Surge Pricing, ETA Routing, or Live Trip Telemetry.' },
    ],
    cultureTitle: 'Uber Engineering Signals',
    culturePrinciples: [
      'Think in real-time geospatial partitions (H3 / S2 cells) and streaming windows.',
      'Handle mobile network drops, duplicate GPS pings, and driver concurrency locks.',
    ],
    roles: [
      {
        roleKey: 'uber-backend',
        roleCategory: 'Backend & Distributed',
        roleTitle: 'Backend / Distributed Systems SWE',
        targetLevel: 'Intern / L3 / L4 / L5A',
        estimatedWeeks: 9,
        summary: 'CodeSignal prep from basics → Dijkstra, heaps & intervals → Ride Dispatch HLD & LLD → Top Uber LeetCode list.',
        interviewFormat: ['CodeSignal OA', 'DSA Coding', 'Machine Coding / LLD', 'Geo-Distributed HLD'],
        foundationLessons: CORE_SWE_FOUNDATIONS,
        courseLessons: [
          { topicSlug: 'system-design', lessonId: 'system-design-lesson-9', title: 'Real-Time Analytics & Ingestion Pipelines', courseLabel: 'System Design', focusTag: 'Telemetry' },
          { topicSlug: 'kafka', lessonId: 'kafka-lesson-1', title: 'Kafka Partitioning & Consumer Groups', courseLabel: 'Apache Kafka', focusTag: 'Event Bus' },
          { topicSlug: 'system-design', lessonId: 'system-design-lesson-8', title: 'Rate Limiters & Sliding Windows', courseLabel: 'System Design', focusTag: 'Protection' },
          { topicSlug: 'system-design', lessonId: 'system-design-lesson-5', title: 'Sharding & Hotspot Mitigation', courseLabel: 'System Design', focusTag: 'Geo-Sharding' },
        ],
        dsaDays: [
          { lessonId: 'dsa-day-17', dayNumber: 17, title: 'Matrix / 2D Array Traversal', pattern: 'CodeSignal Q3 Prep', tier: 'Basic' },
          { lessonId: 'dsa-day-48', dayNumber: 48, title: 'Kth Largest / Nearest Drivers', pattern: 'Min-Heap Top-K', tier: 'Intermediate' },
          { lessonId: 'dsa-day-53', dayNumber: 53, title: "Topological Sort (Kahn's)", pattern: 'Route Dependencies', tier: 'Advanced' },
          { lessonId: 'dsa-day-58', dayNumber: 58, title: "Shortest Path - Dijkstra's", pattern: 'Routing & ETAs', tier: 'Advanced' },
          { lessonId: 'dsa-day-55', dayNumber: 55, title: 'Union Find', pattern: 'Connected Regions', tier: 'Advanced' },
        ],
        hldModules: [
          {
            id: 'uber-hld-dispatch',
            title: 'Design Uber Rider-Driver Matching & Live Location Tracking',
            scaleTarget: '1M+ active drivers · 4s GPS pings',
            prompt: 'Ingest millions of driver GPS updates per second, index by H3 hex cells, and match nearby drivers without double-booking.',
            keyComponents: ['Stateless Location Ingest', 'H3 Cell Sharded In-Memory Grid', 'Kafka Telemetry Stream', 'Distributed Dispatch Lock'],
            tradeoffs: 'H3 hex indexing gives uniform neighbor distances compared to stretched lat/lon Quadtrees near poles.',
            lessonRef: { topicSlug: 'system-design', lessonId: 'system-design-lesson-5', label: 'Sharding & Hotspots' },
          },
        ],
        lldModules: [
          {
            id: 'uber-lld-trip',
            title: 'Design a Ride Trip State Machine & Surge Pricing Calculator',
            prompt: 'Enforce valid transitions (REQUESTED → ASSIGNED → IN_PROGRESS → COMPLETED/CANCELLED) with pluggable surge rules.',
            patterns: ['State Pattern', 'Strategy Pattern', 'Observer'],
            coreClasses: ['Trip', 'TripState', 'DriverMatcher', 'FareStrategy'],
            edgeCases: 'Driver cancels mid-pickup, concurrent match offer to two riders.',
          },
        ],
        problems: [
          { id: 'lst-merge-intervals', whyAsked: 'Driver availability & shift interval merging' },
          { id: 'lst-merge-k-sorted', whyAsked: 'Merging regional location/event streams' },
          { id: 'map-top-k-frequent', whyAsked: 'Top surge zones & hot routes' },
          { id: 'dp-coin-change-min', whyAsked: 'Optimal dispatch/step DP' },
          { id: 'mat-number-of-islands', whyAsked: 'Grid flood-fill / region connectivity' },
        ],
        externalQuestions: [
          { number: 79, title: 'Word Search', slug: 'word-search', difficulty: 'Medium', pattern: 'Grid Backtracking', frequency: 'Very High', hint: 'DFS 4 directions with visited set.' },
          { number: 210, title: 'Course Schedule II', slug: 'course-schedule-ii', difficulty: 'Medium', pattern: 'Topological Sort', frequency: 'Very High', hint: 'Kahn’s BFS topological order.', portalProblemId: 'co-dag-execution-order' },
          { number: 787, title: 'Cheapest Flights Within K Stops', slug: 'cheapest-flights-within-k-stops', difficulty: 'Medium', pattern: 'Bellman-Ford / BFS', frequency: 'Very High', hint: 'Run k+1 Bellman-Ford relaxations copying dist array.', portalProblemId: 'co-cheapest-flights-k' },
          { number: 981, title: 'Time Based Key-Value Store', slug: 'time-based-key-value-store', difficulty: 'Medium', pattern: 'Design + Binary Search', frequency: 'Very High', hint: 'Append (timestamp, val) per key and bisect_right.', portalProblemId: 'co-time-kv-store' },
          { number: 2402, title: 'Meeting Rooms III', slug: 'meeting-rooms-iii', difficulty: 'Hard', pattern: 'Two Min-Heaps', frequency: 'Very High', hint: 'Maintain unused_rooms heap and busy (end_time, room) heap.' },
          { number: 332, title: 'Reconstruct Itinerary', slug: 'reconstruct-itinerary', difficulty: 'Hard', pattern: 'Eulerian Path (Hierholzer)', frequency: 'High', hint: 'Sort adjacency edges lex-descending, pop in post-order DFS.' },
        ],
        mocks: [
          { kind: 'quiz', slug: 'kafka', label: 'Apache Kafka Proctored Quiz', mode: 'proctored' },
          { kind: 'quiz', slug: 'system-design', label: 'System Design Proctored Exam', mode: 'proctored' },
        ],
        behavioralPrompts: [
          { prompt: 'Tell me about debugging a high-severity real-time latency spike under load.', signal: 'Operational Rigor', frameworkHint: 'Describe telemetry dashboards, bottleneck isolation, and safe mitigation.' },
        ],
      },
    ],
  },

  {
    id: 'stripe',
    name: 'Stripe',
    shortTag: 'Practical Integration + Idempotency + Bug Squash',
    headquarters: 'South San Francisco, CA · Dublin / Bengaluru',
    oaPlatform: 'HackerRank / Live CoderPad (Real-World Multi-Part Coding)',
    gradient: 'from-[#0a2540] via-[#1e1b4b] to-[#635bff]',
    description:
      'Stripe is famous for skipping abstract trick DP puzzles. Instead, they test practical multi-part feature coding (HTTP header parsers, FX currency converters, split-payment ledgers), reading & debugging an existing repo ("Bug Squash"), and rock-solid payments System Design.',
    barSummary:
      'Practical Coding Screen (incremental 3–4 part prompt) → Bug Squash / Integration Round → Payments & Ledger HLD → Hiring Manager.',
    campusTips: [
      'Stripe cares deeply about clean helper functions, readable variable names, and writing unit tests after each part.',
      'Practice parsing comma-separated strings, nested maps, and currency FX conversion chains.',
    ],
    payScales: [
      { level: 'Intern (College)', titleExample: 'SWE Intern', indiaComp: '₹1.3L+ / mo', usComp: '$9,500 – $10,800 / mo', breakdown: 'Monthly stipend + housing/travel' },
      { level: 'New Grad / Entry', titleExample: 'L1 (SWE)', indiaComp: '₹42 – ₹55 LPA', usComp: '$200K – $250K', breakdown: 'High base + private equity grant' },
      { level: 'Mid-Level', titleExample: 'L2 (SWE)', indiaComp: '₹70 – ₹1.05 Cr', usComp: '$285K – $380K', breakdown: 'Base + semi-liquid Stripe equity' },
      { level: 'Senior', titleExample: 'L3 (Senior SWE)', indiaComp: '₹1.2 Cr – ₹1.8 Cr', usComp: '$420K – $550K', breakdown: 'Base + substantial equity grant' },
    ],
    signalWeights: [
      { label: 'Practical Multi-Part Coding', pct: 40 },
      { label: 'Bug Squash / Code Integration', pct: 25 },
      { label: 'Payments & Ledger HLD/LLD', pct: 25 },
      { label: 'Users-First Craft', pct: 10 },
    ],
    rounds: [
      { name: 'Practical Coding Screen', duration: '60 min', focus: '3–4 incremental parts building a parser, router, or FX converter.' },
      { name: 'Bug Squash / Integration', duration: '60 min', focus: 'Read an unfamiliar repo, isolate subtle bugs, and write clean fixes + tests.' },
      { name: 'System Design (Payments)', duration: '60 min', focus: 'Idempotency keys, webhooks, double-entry ledgers, rate limiting.' },
    ],
    cultureTitle: 'Stripe Craft & Reliability Signals',
    culturePrinciples: [
      'Write clean, incremental, well-tested helper functions after every sub-requirement.',
      'In System Design, obsess over idempotency keys, double-entry ledger invariants, and webhook retries.',
    ],
    roles: [
      {
        roleKey: 'stripe-backend',
        roleCategory: 'Backend & Distributed',
        roleTitle: 'Backend / Payments Engineer',
        targetLevel: 'Intern / L1 / L2 / L3',
        estimatedWeeks: 8,
        summary: 'Practical Python/API parsing from basics → idempotent ledger consistency → rate limiters → Stripe multi-part coding bank.',
        interviewFormat: ['Incremental Coding', 'Bug Squash / Integration', 'Payments HLD', 'Hiring Manager'],
        foundationLessons: CORE_SWE_FOUNDATIONS,
        courseLessons: [
          { topicSlug: 'fastapi-backend', lessonId: 'fastapi-backend-lesson-2', title: 'Path/Query Validation & Status Codes', courseLabel: 'FastAPI Backend', focusTag: 'API Contracts' },
          { topicSlug: 'system-design', lessonId: 'system-design-lesson-8', title: 'Rate Limiters & Redis Lua Atomicity', courseLabel: 'System Design', focusTag: 'Gateway' },
          { topicSlug: 'system-design', lessonId: 'system-design-lesson-11', title: 'Sagas, 2PC & Distributed Transactions', courseLabel: 'System Design', focusTag: 'Ledger Atomicity' },
          { topicSlug: 'interview', lessonId: 'interview-lesson-7', title: 'API Idempotency & Exponential Backoff', courseLabel: 'Interview Prep', focusTag: 'Retries' },
        ],
        dsaDays: [
          { lessonId: 'dsa-day-4', dayNumber: 4, title: 'Strings & Parsing', pattern: 'HTTP Headers / Currency Parsing', tier: 'Basic' },
          { lessonId: 'dsa-day-19', dayNumber: 19, title: 'Hash Maps & Sets', pattern: 'Ledger & Replay Lookup', tier: 'Basic' },
          { lessonId: 'dsa-day-35', dayNumber: 35, title: 'LRU Cache Design', pattern: 'Idempotency Key Cache', tier: 'Intermediate' },
          { lessonId: 'dsa-day-58', dayNumber: 58, title: 'Shortest Path / FX Graph', pattern: 'Currency Arbitrage / FX Rates', tier: 'Advanced' },
        ],
        hldModules: [
          {
            id: 'stripe-hld-ledger',
            title: 'Design an Idempotent Payment Processing & Webhook System',
            scaleTarget: 'Zero double-charges · 99.999% ledger accuracy',
            prompt: 'Accept concurrent payment retries safely using idempotency keys, record double-entry ledger rows, and deliver webhooks reliably.',
            keyComponents: ['Idempotency Key Locking Store', 'Double-Entry ACID Ledger', 'Transactional Outbox', 'Signed Webhook Retrier + DLQ'],
            tradeoffs: 'Synchronous ledger commit before returning 200 vs async webhook fanout with exponential backoff.',
            lessonRef: { topicSlug: 'system-design', lessonId: 'system-design-lesson-7', label: 'Transactional Outbox' },
          },
        ],
        lldModules: [
          {
            id: 'stripe-lld-http',
            title: 'Design a Header-Based Accept-Language & Currency Router',
            prompt: 'Parse comma-separated headers, support wildcard fallbacks, and resolve exact vs regional tags cleanly.',
            patterns: ['Chain of Responsibility', 'Clean Parser'],
            coreClasses: ['HeaderParser', 'LocaleMatcher', 'RateQuotaGuard'],
            edgeCases: 'Malformed whitespace, case-insensitivity ("en-us" vs "en-US"), "*" wildcard priority.',
          },
        ],
        problems: [
          { id: 'stk-decode-string', whyAsked: 'Nested parsing & clean edge-case discipline' },
          { id: 'str-group-anagrams', whyAsked: 'Canonical normalization & dictionary grouping' },
          { id: 'de-apply-cdc-log', whyAsked: 'Incremental state log replay (Stripe-style multi-part!)' },
          { id: 'sql-exchange-rate-asof-join', whyAsked: 'Exact FX currency conversion as-of timestamp' },
          { id: 'sql-payment-reconciliation-mismatches', whyAsked: 'Invoice & ledger discrepancy audit' },
        ],
        externalQuestions: [
          { number: 65, title: 'Valid Number', slug: 'valid-number', difficulty: 'Hard', pattern: 'State Parsing', frequency: 'High', hint: 'Track seen_digit, seen_dot, seen_exp flags cleanly.' },
          { number: 224, title: 'Basic Calculator', slug: 'basic-calculator', difficulty: 'Hard', pattern: 'Stack Expression', frequency: 'Very High', hint: 'Push running result & sign when hitting "(".' },
          { number: 227, title: 'Basic Calculator II', slug: 'basic-calculator-ii', difficulty: 'Medium', pattern: 'Stack Parsing', frequency: 'Very High', hint: 'Evaluate * and / immediately on stack; sum at end.' },
          { number: 339, title: 'Nested List Weight Sum', slug: 'nested-list-weight-sum', difficulty: 'Medium', pattern: 'Recursion / BFS', frequency: 'High', hint: 'Pass depth + 1 recursively through nested lists.' },
          { number: 399, title: 'Evaluate Division', slug: 'evaluate-division', difficulty: 'Medium', pattern: 'FX Rate Graph BFS', frequency: 'Very High', hint: 'Models multi-hop currency FX conversions (USD -> EUR -> GBP).' },
          { number: 2483, title: 'Minimum Penalty for a Shop', slug: 'minimum-penalty-for-a-shop', difficulty: 'Medium', pattern: 'Prefix / Suffix Sweep', frequency: 'Very High', hint: 'Classic Stripe server-log penalty calculation in 1 pass!' },
        ],
        mocks: [
          { kind: 'quiz', slug: 'fastapi-backend', label: 'Backend API Design Quiz', mode: 'proctored' },
          { kind: 'quiz', slug: 'interview', label: 'API & Debugging Interview Exam', mode: 'proctored' },
        ],
        behavioralPrompts: [
          { prompt: 'Tell me about a time you raised the bar on API clarity or developer experience for your users.', signal: 'Users First', frameworkHint: 'Highlight error message clarity, backwards compatibility, and docs/examples.' },
        ],
      },
    ],
  },

  {
    id: 'netflix',
    name: 'Netflix',
    shortTag: 'High-Throughput Streaming + Chaos Resilience + Culture',
    headquarters: 'Los Gatos, CA',
    oaPlatform: 'CodeSignal / Technical Screen (Systems + Practical Coding)',
    gradient: 'from-[#141414] via-[#2b090c] to-[#b91c1c]',
    description:
      'Netflix hires engineers who reason deeply about resilient microservices, active-active multi-region failover, Kafka/Iceberg streaming, and the Netflix Culture Memo ("Freedom and Responsibility").',
    barSummary:
      'Technical Screen → Deep Distributed Systems & Chaos HLD → Culture & Leadership Panels.',
    campusTips: [
      'Netflix occasionally offers early-career/intern cohorts in US—focus on open-source distributed projects, Kafka/Iceberg, and resilience patterns.',
      'Read the Netflix Culture Memo and prepare candid examples of high-stakes trade-offs and ownership.',
    ],
    payScales: [
      { level: 'Intern (Select US)', titleExample: 'SWE / Data Intern', indiaComp: 'N/A', usComp: '$9,500 – $11,000 / mo', breakdown: 'Limited US campus intern cohorts' },
      { level: 'New Grad (Select L3)', titleExample: 'SWE L3', indiaComp: 'N/A', usComp: '$210K – $245K', breakdown: 'All-cash high base salary model' },
      { level: 'Senior (Core Band)', titleExample: 'Senior SWE (L5)', indiaComp: 'N/A (US-centric)', usComp: '$420K – $620K+', breakdown: 'Top-of-market all-cash + optional stock options' },
    ],
    signalWeights: [
      { label: 'Distributed Resilience & HLD', pct: 40 },
      { label: 'Streaming & Data Architecture', pct: 25 },
      { label: 'Practical Coding & Debugging', pct: 15 },
      { label: 'Culture Memo Alignment', pct: 20 },
    ],
    rounds: [
      { name: 'Technical & Architecture Screen', duration: '60 min', focus: 'High-scale backend / streaming architecture + pragmatic coding.' },
      { name: 'Deep Systems HLD + Chaos', duration: '60 min', focus: 'Graceful degradation, circuit breakers, regional evacuation.' },
      { name: 'Culture & Leadership Panels', duration: '60 min', focus: 'Candor, context not control, high ownership.' },
    ],
    cultureTitle: 'Netflix Culture Signals',
    culturePrinciples: [
      'Explain how your system degrades gracefully when a downstream dependency slows down.',
      'Practice direct, constructive candor and articulate concrete lessons from production incidents.',
    ],
    roles: [
      {
        roleKey: 'netflix-de',
        roleCategory: 'Data Engineer',
        roleTitle: 'Senior Data / Streaming Engineer',
        targetLevel: 'Mid – Senior / L5',
        estimatedWeeks: 8,
        summary: 'Petabyte Iceberg lakehouses, Kafka backpressure, and active-active telemetry serving.',
        interviewFormat: ['Streaming & SQL Screen', 'Lakehouse HLD', 'Data Reliability & Chaos', 'Culture Panels'],
        foundationLessons: CORE_DATA_FOUNDATIONS,
        courseLessons: [
          { topicSlug: 'iceberg-lakehouse', lessonId: 'iceberg-lakehouse-lesson-1', title: 'Apache Iceberg Architecture & Time Travel', courseLabel: 'Iceberg Lakehouse', focusTag: 'Open Table' },
          { topicSlug: 'kafka', lessonId: 'kafka-lesson-1', title: 'Kafka Throughput & Consumer Lag Tuning', courseLabel: 'Apache Kafka', focusTag: 'Streaming' },
          { topicSlug: 'system-design', lessonId: 'system-design-lesson-12', title: 'Multi-Region Failover & RPO/RTO', courseLabel: 'System Design', focusTag: 'Resilience' },
          { topicSlug: 'interview', lessonId: 'interview-lesson-10', title: 'Incident Postmortems & SLOs', courseLabel: 'Interview Prep', focusTag: 'Reliability' },
        ],
        dsaDays: [
          { lessonId: 'dsa-day-34', dayNumber: 34, title: 'Queue & Sliding Window Max', pattern: 'Stream Telemetry Windows', tier: 'Intermediate' },
          { lessonId: 'dsa-day-49', dayNumber: 49, title: 'Merge K Sorted Streams', pattern: 'Multi-Partition Merge', tier: 'Intermediate' },
        ],
        hldModules: [
          {
            id: 'nflx-hld-playback',
            title: 'Design Netflix Playback Telemetry & Concurrent Stream Limiter',
            scaleTarget: '250M+ subscribers · Multi-Region Active-Active',
            prompt: 'Track active device streams per account globally and degrade gracefully during regional outages.',
            keyComponents: ['Edge API Gateway', 'Cassandra / EVCache Multi-Region', 'Kafka Playback Events', 'Iceberg Warehouse'],
            tradeoffs: 'Fail-open on telemetry limiter outage so paying subscribers never get blocked from watching.',
            lessonRef: { topicSlug: 'system-design', lessonId: 'system-design-lesson-12', label: 'Active-Active DR' },
          },
        ],
        lldModules: [
          {
            id: 'nflx-lld-cb',
            title: 'Design a Circuit Breaker & Fallback Cache Decorator',
            prompt: 'Trip open after N failures in a sliding window, serve stale cached recommendations, and half-open probe.',
            patterns: ['State Pattern (Closed/Open/Half-Open)', 'Decorator'],
            coreClasses: ['CircuitBreaker', 'SlidingErrorWindow', 'FallbackProvider'],
            edgeCases: 'Thundering herd during half-open state transition.',
          },
        ],
        problems: [
          { id: 'sql-ses-peak-concurrent-sessions', whyAsked: 'Concurrent active video streams peak check' },
          { id: 'sql-win-rolling-7d-active-spend', whyAsked: 'Rolling subscription/engagement windows' },
          { id: 'de-sessionize', whyAsked: 'Playback session boundary detection' },
          { id: 'lst-sliding-window-max', whyAsked: 'Real-time sliding peak bitrate / latency window' },
        ],
        externalQuestions: [
          { number: 3, title: 'Longest Substring Without Repeating Characters', slug: 'longest-substring-without-repeating-characters', difficulty: 'Medium', pattern: 'Sliding Window', frequency: 'Very High', hint: 'Track window start cleanly.' },
          { number: 133, title: 'Clone Graph', slug: 'clone-graph', difficulty: 'Medium', pattern: 'Graph BFS/DFS', frequency: 'High', hint: 'Map old -> cloned node.' },
          { number: 347, title: 'Top K Frequent Elements', slug: 'top-k-frequent-elements', difficulty: 'Medium', pattern: 'Heap / Top-K', frequency: 'Very High', hint: 'Top trending titles by watch count.', portalProblemId: 'map-top-k-frequent' },
          { number: 212, title: 'Word Search II', slug: 'word-search-ii', difficulty: 'Hard', pattern: 'Trie + Backtracking', frequency: 'High', hint: 'Prune Trie branches once matched.' },
        ],
        mocks: [
          { kind: 'quiz', slug: 'iceberg-lakehouse', label: 'Apache Iceberg Proctored Exam', mode: 'proctored' },
          { kind: 'quiz', slug: 'kafka', label: 'Kafka Streaming Exam', mode: 'proctored' },
        ],
        behavioralPrompts: [
          { prompt: 'Tell me about a time you disagreed strongly with a leadership decision and voiced candid feedback.', signal: 'Candor', frameworkHint: 'Focus on constructive intent, clear data, and mutual respect.' },
        ],
      },
    ],
  },

  {
    id: 'snowflake-databricks',
    name: 'Snowflake & Databricks',
    shortTag: 'Storage Engines + SQL Internals + Lakehouse Certifications',
    headquarters: 'Bozeman, MT / San Francisco · Bengaluru / Pune',
    oaPlatform: 'HackerRank / CodeSignal (Medium-Hard DSA + Concurrency)',
    gradient: 'from-[#06233d] via-[#0c4a6e] to-[#0284c7]',
    description:
      'Data infrastructure leaders Snowflake and Databricks look for mastery over B-Tree/LSM storage engines, micro-partition pruning, concurrency/locks, distributed query optimization, and Iceberg/Delta Lakehouse formats.',
    barSummary:
      'Harder-than-average DSA/Concurrency OA → Coding (Cache, Trees, Heaps, Locks) → Storage/Query Internals HLD → Behavioral.',
    campusTips: [
      'Databricks and Snowflake pay among the highest fresher packages in India (₹45–70+ LPA) and US ($210K–$260K).',
      'Expect concurrency/thread-safety questions and data structure design (LRU/LFU Cache, Time-Based KV Store, Snapshot Array).',
    ],
    payScales: [
      { level: 'Intern (College)', titleExample: 'SWE / Core Intern', indiaComp: '₹1.2L – ₹1.5L / mo', usComp: '$9,200 – $11,000 / mo', breakdown: 'Top-tier infra internship stipend' },
      { level: 'New Grad / Entry', titleExample: 'SDE-1 / L3', indiaComp: '₹45 – ₹70+ LPA', usComp: '$210K – $260K', breakdown: 'High base + aggressive equity grants' },
      { level: 'Mid-Level', titleExample: 'Senior / L4', indiaComp: '₹80L – ₹1.25 Cr', usComp: '$310K – $410K', breakdown: 'Strong RSU appreciation & bonuses' },
      { level: 'Senior / Staff', titleExample: 'Staff / Principal', indiaComp: '₹1.4 Cr – ₹2.2 Cr', usComp: '$480K – $650K', breakdown: 'High equity + architecture ownership' },
    ],
    signalWeights: [
      { label: 'Storage & Query Internals', pct: 35 },
      { label: 'DSA, Concurrency & Design', pct: 30 },
      { label: 'SQL & PySpark Optimization', pct: 20 },
      { label: 'Data Governance & FinOps', pct: 15 },
    ],
    rounds: [
      { name: 'Coding & Concurrency Screen', duration: '60 min', focus: 'Window functions, Cache/Snapshot design, or clean Python/C++ algorithms.' },
      { name: 'Data Architecture & Internals', duration: '60 min', focus: 'Micro-partitions, clustering, Iceberg/Delta, caching, workload isolation.' },
      { name: 'Certification & Scenario Bar', duration: '60 min', focus: 'RBAC, Zero-Copy Cloning, Snowpipe Streaming, Cost FinOps.' },
    ],
    cultureTitle: 'Data Platform Engineering Signals',
    culturePrinciples: [
      'Separate storage vs compute costs and explain pruning, Z-ordering, and shuffle reduction.',
      'Pair every pipeline design with governance (RBAC, masking, lineage, FinOps budgets).',
    ],
    roles: [
      {
        roleKey: 'snow-de',
        roleCategory: 'Data Engineer',
        roleTitle: 'Cloud Data Platform / Snowflake Engineer',
        targetLevel: 'Intern / New Grad / Staff',
        estimatedWeeks: 9,
        summary: 'Zero-to-offer Data Platform prep: SQL & Big-O basics → Storage internals → Complete SnowPro Core (COF-C03) 6,401-Q bank + Databricks/Iceberg.',
        interviewFormat: ['SQL & Coding Screen', 'Warehouse Internals', 'Lakehouse HLD', 'COF-C03 Scenario Drills'],
        foundationLessons: CORE_DATA_FOUNDATIONS,
        courseLessons: [
          { topicSlug: 'snowflake', lessonId: 'snowflake-lesson-1', title: 'Snowflake Architecture & Virtual Warehouses', courseLabel: 'Snowflake', focusTag: 'Core Engine' },
          { topicSlug: 'dbt', lessonId: 'dbt-lesson-1', title: 'dbt Incremental Models & Tests', courseLabel: 'dbt Core', focusTag: 'Transformations' },
          { topicSlug: 'iceberg-lakehouse', lessonId: 'iceberg-lakehouse-lesson-1', title: 'Apache Iceberg & Catalog Interop', courseLabel: 'Iceberg', focusTag: 'Open Lakehouse' },
          { topicSlug: 'system-design', lessonId: 'system-design-lesson-4', title: 'B-Trees vs LSM-Trees & Read Replicas', courseLabel: 'System Design', focusTag: 'Storage Engines' },
        ],
        dsaDays: [
          { lessonId: 'dsa-day-14', dayNumber: 14, title: 'Merge Sort & Quick Sort', pattern: 'External Partition Sorting', tier: 'Basic' },
          { lessonId: 'dsa-day-35', dayNumber: 35, title: 'LRU Cache Design', pattern: 'Buffer Pool Eviction', tier: 'Intermediate' },
          { lessonId: 'dsa-day-44', dayNumber: 44, title: 'Fenwick / Range Metadata', pattern: 'Min-Max Zone Maps', tier: 'Advanced' },
        ],
        hldModules: [
          {
            id: 'sd-hld-platform',
            title: 'Design Multi-Tenant Cloud Data Warehouse & Governance Plane',
            scaleTarget: '100+ TB · Isolated Compute Fleets',
            prompt: 'Isolate BI vs ETL compute, avoid small-file metadata explosion, and enforce row/column masking across regions.',
            keyComponents: ['Separate Warehouses', 'Micro-Partition Clustering', 'Iceberg / External Volume', 'RBAC + Masking + Resource Monitors'],
            tradeoffs: 'Auto-clustering serverless credits vs query scan savings on high-cardinality filter keys.',
            lessonRef: { topicSlug: 'system-design', lessonId: 'system-design-lesson-1', label: 'Napkin Math Interactive Lab' },
          },
        ],
        lldModules: [
          {
            id: 'sd-lld-pruner',
            title: 'Design a Micro-Partition Min/Max Zone-Map Pruner',
            prompt: 'Given partition metadata [min_ts, max_ts] and query predicates, skip non-overlapping partitions in O(P).',
            patterns: ['Interval Pruning', 'Visitor / Predicate Pushdown'],
            coreClasses: ['MicroPartitionMeta', 'Predicate', 'PartitionPruner'],
            edgeCases: 'NULL min/max handling, non-sargable function wrapping on columns.',
          },
        ],
        problems: [
          { id: 'map-lru-cache', whyAsked: 'Warehouse buffer-pool eviction design' },
          { id: 'sql-win-dedup-cdc-stream', whyAsked: 'Snowflake Stream / MERGE CDC deduplication' },
          { id: 'sql-cte2-plan-tier-upgrades', whyAsked: 'Complex SaaS subscription state transitions' },
          { id: 'sql-adv-inventory-stockout-days', whyAsked: 'Warehouse analytical forecasting SQL' },
          { id: 'de-clean-int-column', whyAsked: 'Python ingestion type sanitization' },
        ],
        externalQuestions: [
          { number: 146, title: 'LRU Cache', slug: 'lru-cache', difficulty: 'Medium', pattern: 'Design', frequency: 'Very High', hint: 'Buffer pool eviction classic.', portalProblemId: 'map-lru-cache' },
          { number: 295, title: 'Find Median from Data Stream', slug: 'find-median-from-data-stream', difficulty: 'Hard', pattern: 'Two Heaps', frequency: 'Very High', hint: 'Streaming percentile estimation.' },
          { number: 297, title: 'Serialize and Deserialize Binary Tree', slug: 'serialize-and-deserialize-binary-tree', difficulty: 'Hard', pattern: 'Tree Codec', frequency: 'High', hint: 'Preorder with null markers.' },
          { number: 460, title: 'LFU Cache', slug: 'lfu-cache', difficulty: 'Hard', pattern: 'Design (Freq DLL)', frequency: 'Very High', hint: 'Hash key -> node + freq -> OrderedDict.' },
          { number: 895, title: 'Maximum Frequency Stack', slug: 'maximum-frequency-stack', difficulty: 'Hard', pattern: 'Design', frequency: 'High', hint: 'Map freq -> stack of elements at that freq.' },
          { number: 1146, title: 'Snapshot Array', slug: 'snapshot-array', difficulty: 'Medium', pattern: 'Time-Travel Binary Search', frequency: 'Very High', hint: 'Store [(snap_id, val)] per index and bisect_right (just like Snowflake Time Travel!).', portalProblemId: 'co-snapshot-kv' },
        ],
        mocks: [
          { kind: 'cert', slug: 'snowflake-core-cof-c03', label: 'SnowPro Core (COF-C03) 6,401-Q Bank', mode: 'proctored' },
          { kind: 'cert', slug: 'databricks-de-associate', label: 'Databricks Data Engineer Simulator', mode: 'proctored' },
          { kind: 'quiz', slug: 'snowflake', label: 'Snowflake Track Quiz', mode: 'proctored' },
        ],
        behavioralPrompts: [
          { prompt: 'Walk through how you reduced cloud warehouse credit spend by 40%+ without hurting query SLAs.', signal: 'FinOps Craft', frameworkHint: 'Mention warehouse right-sizing, auto-suspend, partition pruning, and query tuning.' },
        ],
      },
    ],
  },

  {
    id: 'ai-labs',
    name: 'OpenAI & Anthropic',
    shortTag: 'AI Systems + Agents + Evals + Inference Latency',
    headquarters: 'San Francisco, CA',
    oaPlatform: 'Live Systems Coding (In-Memory KV Stores, Iterators, Concurrency)',
    gradient: 'from-[#18181b] via-[#311042] to-[#7c3aed]',
    description:
      'Frontier AI labs skip rote LeetCode tricks in favor of high-velocity practical systems coding (transactional KV stores, resumable iterators, web crawlers, token rate limiters), RAG & Agent evaluation harnesses, and low-latency LLM serving.',
    barSummary:
      'Practical Systems Coding (60m) → AI/Agent/RAG Architecture HLD → Safety & Evals Deep Dive → Values Loop.',
    campusTips: [
      'Build end-to-end projects with measurable evals (Hybrid RAG, MCP tool agents, vLLM quantization) to stand out from standard resumes.',
      'Practice implementing transactional in-memory stores (begin/commit/rollback) and async bounded worker queues cleanly in Python.',
    ],
    payScales: [
      { level: 'Fellowship / Intern', titleExample: 'AI Eng Intern / Residency', indiaComp: 'Remote / US Hubs', usComp: '$10,000 – $12,000 / mo', breakdown: 'Research & applied engineering stipends' },
      { level: 'New Grad / Entry', titleExample: 'Member of Technical Staff (L1)', indiaComp: 'Global Remote / Reloc', usComp: '$300K – $450K+', breakdown: 'Base ~$200K + structured equity grant' },
      { level: 'Mid / Senior', titleExample: 'MTS / Senior AI Eng', indiaComp: 'Global Hubs', usComp: '$500K – $850K+', breakdown: 'Competitive base + high-growth equity' },
    ],
    signalWeights: [
      { label: 'Python Systems & Concurrency', pct: 35 },
      { label: 'AI / Agent / RAG Architecture', pct: 35 },
      { label: 'Evals & Safety Guardrails', pct: 20 },
      { label: 'Mission & Judgment', pct: 10 },
    ],
    rounds: [
      { name: 'Practical Systems Coding', duration: '60 min', focus: 'In-memory KV store with transactions, async crawler, or token bucket limiter.' },
      { name: 'AI Systems & Inference HLD', duration: '60 min', focus: 'KV-cache routing, batching, hybrid RAG, tool-execution sandboxes.' },
      { name: 'Applied Evals & Safety', duration: '45 min', focus: 'Deterministic + LLM-judge eval pyramids, prompt injection defense.' },
    ],
    cultureTitle: 'AI Engineering Signals',
    culturePrinciples: [
      'Always anchor LLM quality claims in reproducible eval datasets, not anecdotal prompts.',
      'Design strict sandboxing, permission scopes, and timeouts around every agent tool call.',
    ],
    roles: [
      {
        roleKey: 'ailabs-eng',
        roleCategory: 'AI / ML Engineer',
        roleTitle: 'AI Systems & Applied ML Engineer',
        targetLevel: 'Residency / MTS / Applied AI',
        estimatedWeeks: 9,
        summary: 'Zero-to-offer AI path: Python basics → 24-lesson AI Engineering track (RAG, MCP Agents, QLoRA/vLLM, Evals) → Python systems coding.',
        interviewFormat: ['Python Systems Screen', 'Agent / RAG Design', 'Inference & Evals Deep Dive', 'Values Loop'],
        foundationLessons: CORE_SWE_FOUNDATIONS,
        courseLessons: [
          { topicSlug: 'ai-engineering', lessonId: 'ai-engineering-lesson-6', title: 'Hybrid RAG + RRF Fusion (Project 2)', courseLabel: 'AI Engineering', focusTag: 'Retrieval' },
          { topicSlug: 'ai-engineering', lessonId: 'ai-engineering-lesson-12', title: 'MCP Tool Servers & Sandboxed Agents (Project 3)', courseLabel: 'AI Engineering', focusTag: 'Agents' },
          { topicSlug: 'ai-engineering', lessonId: 'ai-engineering-lesson-17', title: 'QLoRA Fine-Tuning & vLLM Continuous Batching (Project 4)', courseLabel: 'AI Engineering', focusTag: 'Inference' },
          { topicSlug: 'ai-engineering', lessonId: 'ai-engineering-lesson-22', title: 'Prompt Injection & PII Guardrails', courseLabel: 'AI Engineering', focusTag: 'Safety' },
          { topicSlug: 'rag-systems', lessonId: 'rag-systems-lesson-1', title: 'Chunking, Embeddings & Vector Search', courseLabel: 'RAG Systems', focusTag: 'Vector DB' },
        ],
        dsaDays: [
          { lessonId: 'dsa-day-23', dayNumber: 23, title: 'Trie Data Structure', pattern: 'BPE / Prefix Cache Matching', tier: 'Intermediate' },
          { lessonId: 'dsa-day-35', dayNumber: 35, title: 'LRU Cache Design', pattern: 'KV-Cache Block Eviction', tier: 'Intermediate' },
          { lessonId: 'dsa-day-53', dayNumber: 53, title: 'Topological Sort', pattern: 'Agent Tool DAG Execution', tier: 'Advanced' },
        ],
        hldModules: [
          {
            id: 'ai-hld-copilot',
            title: 'Design a Multi-Tenant Enterprise AI Agent & Eval Platform',
            scaleTarget: '10K+ req/min · Streaming SSE · 99.9% guardrailed',
            prompt: 'Orchestrate hybrid RAG, semantic caching, cheap-vs-frontier model routing, HITL tool approvals, and CI eval gates.',
            keyComponents: ['Guardrail & PII Proxy', 'Prefix-Aware Semantic Cache', 'Model Router', 'Sandboxed MCP Runner', 'LLM-as-a-Judge Pipeline'],
            tradeoffs: 'Prefix-aware KV cache reuse saves 50–90% input token cost vs dynamic system prompt timestamps.',
            lessonRef: { topicSlug: 'ai-engineering', lessonId: 'ai-engineering-lesson-24', label: 'AI Copilot Capstone' },
          },
        ],
        lldModules: [
          {
            id: 'ai-lld-agent',
            title: 'Design a Bounded ReAct Agent Loop with Tool Timeouts & Memory Compaction',
            prompt: 'Prevent infinite tool loops with max_steps, schema-validated tool dispatch, and sliding token-budget memory.',
            patterns: ['Command (Tool)', 'State Machine', 'Decorator (Retry/Guard)'],
            coreClasses: ['AgentRunner', 'ToolRegistry', 'MemoryCompactor', 'GuardrailHook'],
            edgeCases: 'Malformed tool JSON args, infinite retry cycle, context window overflow.',
          },
        ],
        problems: [
          { id: 'map-lru-cache', whyAsked: 'Prompt prefix / KV-cache eviction policy' },
          { id: 'stk-decode-string', whyAsked: 'Structured token/output parsing' },
          { id: 'map-top-k-frequent', whyAsked: 'Top-K reranking & BM25 scoring' },
          { id: 'de-sessionize', whyAsked: 'Conversation turn compaction & windowing' },
        ],
        externalQuestions: [
          { number: 146, title: 'LRU Cache', slug: 'lru-cache', difficulty: 'Medium', pattern: 'KV Cache Design', frequency: 'Very High', hint: 'O(1) eviction for hot blocks.', portalProblemId: 'map-lru-cache' },
          { number: 981, title: 'Time Based Key-Value Store', slug: 'time-based-key-value-store', difficulty: 'Medium', pattern: 'Versioned KV Store', frequency: 'Very High', hint: 'Classic OpenAI/Anthropic systems coding task!', portalProblemId: 'co-time-kv-store' },
          { number: 1188, title: 'Design Bounded Blocking Queue', slug: 'design-bounded-blocking-queue', difficulty: 'Medium', pattern: 'Concurrency / Locks', frequency: 'Very High', hint: 'Condition variable / Semaphore producer-consumer.' },
          { number: 1242, title: 'Web Crawler Multithreaded', slug: 'web-crawler-multithreaded', difficulty: 'Medium', pattern: 'Async / ThreadPool', frequency: 'Very High', hint: 'Thread-safe visited set + ThreadPoolExecutor BFS.' },
        ],
        mocks: [
          { kind: 'quiz', slug: 'ai-engineering', label: 'AI Engineering Proctored Exam', mode: 'proctored' },
          { kind: 'quiz', slug: 'ai-agents', label: 'AI Agents & MCP Quiz', mode: 'proctored' },
          { kind: 'quiz', slug: 'mlops', label: 'MLOps & Serving Quiz', mode: 'practice' },
        ],
        behavioralPrompts: [
          { prompt: 'Tell me about a time you caught a subtle evaluation flaw where accuracy looked high on paper but failed users.', signal: 'Eval Judgment', frameworkHint: 'Explain data leakage, metric gaming, or silent edge-case failure.' },
        ],
      },
    ],
  },
];

export function getCompanyById(id?: string): CompanyBlueprint {
  return COMPANY_BLUEPRINTS.find((c) => c.id === id) ?? COMPANY_BLUEPRINTS[0];
}
