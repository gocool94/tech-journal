export type CompanyId =
  | 'google'
  | 'amazon'
  | 'meta'
  | 'microsoft'
  | 'netflix'
  | 'uber'
  | 'stripe'
  | 'snowflake-databricks'
  | 'ai-labs';

export type RoleCategory =
  | 'Software Engineer'
  | 'Data Engineer'
  | 'AI / ML Engineer'
  | 'Backend & Distributed';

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
}

export interface HldModule {
  id: string;
  title: string;
  scaleTarget: string;
  prompt: string;
  keyComponents: string[];
  lessonRef?: { topicSlug: string; lessonId: string; label: string };
}

export interface LldModule {
  id: string;
  title: string;
  prompt: string;
  patterns: string[];
  coreClasses: string[];
  lessonRef?: { topicSlug: string; lessonId: string; label: string };
}

export interface ProblemRef {
  id: string;
  whyAsked: string;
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
  courseLessons: CourseLessonRef[];
  dsaDays: DsaDayRef[];
  hldModules: HldModule[];
  lldModules: LldModule[];
  problems: ProblemRef[];
  mocks: MockCheckpoint[];
  behavioralPrompts: string[];
}

export interface CompanyBlueprint {
  id: CompanyId;
  name: string;
  shortTag: string;
  badgeLetter: string;
  gradient: string;
  accentBg: string;
  accentText: string;
  barSummary: string;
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

export const COMPANY_BLUEPRINTS: CompanyBlueprint[] = [
  {
    id: 'google',
    name: 'Google',
    shortTag: 'FAANG · Algorithms, Scale & Googleyness',
    badgeLetter: 'G',
    gradient: 'from-[#0f172a] via-[#1a2942] to-[#174ea6]',
    accentBg: 'bg-[#e8f0fe]',
    accentText: 'text-[#174ea6]',
    barSummary:
      'Google heavily indexes on clean algorithmic thinking under ambiguity (graphs, trees, DP, tries), planetary-scale distributed design (L4/L5+), and collaborative Googleyness.',
    signalWeights: [
      { label: 'DSA & Optimal Complexity', pct: 45 },
      { label: 'HLD & Scale', pct: 25 },
      { label: 'LLD & Clean Code', pct: 15 },
      { label: 'Googleyness & Leadership', pct: 15 },
    ],
    rounds: [
      { name: 'Technical Phone Screen', duration: '45 min', focus: '1–2 Graph/Tree/String DSA problems with dry runs & edge cases.' },
      { name: 'Onsite Coding Loop (×3)', duration: '45 min ea', focus: 'Optimal Big-O, clean decomposition, follow-up scale constraints.' },
      { name: 'System Design (L4/L5+)', duration: '45 min', focus: 'HLD/LLD trade-offs: sharding, caching, consistency, estimation.' },
      { name: 'Googleyness & Leadership', duration: '45 min', focus: 'Navigating ambiguity, inclusive collaboration, constructive dissent.' },
    ],
    cultureTitle: 'Googleyness & Engineering Signals',
    culturePrinciples: [
      'Clarify ambiguous specs before writing code—state assumptions explicitly.',
      'Explain time & space Big-O trade-offs unprompted and test boundary cases.',
      'Show intellectual humility when receiving hints and iterate collaboratively.',
    ],
    roles: [
      {
        roleKey: 'google-swe',
        roleCategory: 'Software Engineer',
        roleTitle: 'Software Engineer (L3 – L5)',
        targetLevel: 'L3 / L4 / L5',
        estimatedWeeks: 8,
        summary: 'Deep graph/DP problem solving paired with distributed systems HLD and crisp object-oriented LLD.',
        interviewFormat: ['Phone Screen (DSA)', '3× Coding Rounds', '1× System Design (L4+)', '1× Googleyness'],
        courseLessons: [
          { topicSlug: 'system-design', lessonId: 'system-design-lesson-1', title: 'Back-of-the-Envelope Estimation (Interactive)', courseLabel: 'System Design', focusTag: 'Capacity Math' },
          { topicSlug: 'system-design', lessonId: 'system-design-lesson-2', title: 'Load Balancers & Consistent Hashing (Interactive)', courseLabel: 'System Design', focusTag: 'Traffic Routing' },
          { topicSlug: 'system-design', lessonId: 'system-design-lesson-3', title: 'CAP Theorem, PACELC & Consistency', courseLabel: 'System Design', focusTag: 'Distributed DB' },
          { topicSlug: 'dsa-python', lessonId: 'dsa-python-lesson-10', title: 'Graphs: Topological Sort, Shortest Path & DSU', courseLabel: 'DSA Python', focusTag: 'Graph Mastery' },
          { topicSlug: 'interview', lessonId: 'interview-lesson-3', title: 'Python Coding Rounds: Clean, Bug-Free Style', courseLabel: 'Interview Prep', focusTag: 'Code Quality' },
        ],
        dsaDays: [
          { lessonId: 'dsa-day-9', dayNumber: 9, title: 'Sliding Window Technique', pattern: 'Substrings & Contiguous Arrays' },
          { lessonId: 'dsa-day-12', dayNumber: 12, title: 'Binary Search on Answer', pattern: 'Monotonic Feasibility' },
          { lessonId: 'dsa-day-23', dayNumber: 23, title: 'Trie Data Structure', pattern: 'Autocomplete & Prefix Search' },
          { lessonId: 'dsa-day-35', dayNumber: 35, title: 'LRU Cache Design', pattern: 'Hash Map + Doubly Linked List' },
          { lessonId: 'dsa-day-41', dayNumber: 41, title: 'Lowest Common Ancestor', pattern: 'Tree Recursion' },
          { lessonId: 'dsa-day-53', dayNumber: 53, title: "Topological Sort (Kahn's)", pattern: 'DAG Dependencies' },
          { lessonId: 'dsa-day-55', dayNumber: 55, title: 'Union Find (Disjoint Set)', pattern: 'Dynamic Connectivity' },
          { lessonId: 'dsa-day-58', dayNumber: 58, title: "Shortest Path - Dijkstra's", pattern: 'Weighted Graphs' },
          { lessonId: 'dsa-day-76', dayNumber: 76, title: 'DP - 0/1 Knapsack', pattern: 'State Compression' },
          { lessonId: 'dsa-day-93', dayNumber: 93, title: 'Greedy - Huffman Coding (Interactive)', pattern: 'Min-Heap Greedy' },
        ],
        hldModules: [
          {
            id: 'g-hld-search',
            title: 'Design Google Search Autocomplete (Typeahead)',
            scaleTarget: '100K+ QPS · <50ms p99',
            prompt: 'Serve top-5 prefix suggestions globally with real-time trending updates and typo tolerance.',
            keyComponents: ['Distributed Trie Shards', 'Redis Hot Prefix Cache', 'MapReduce/Flink Frequency Aggregator', 'Edge CDN'],
            lessonRef: { topicSlug: 'system-design', lessonId: 'system-design-lesson-6', label: 'Caching & Stampede Protection' },
          },
          {
            id: 'g-hld-youtube',
            title: 'Design YouTube Video Streaming & Transcoding',
            scaleTarget: '1B+ daily views · Multi-PB storage',
            prompt: 'Ingest raw 4K uploads, transcode into adaptive ABR segments (HLS/DASH), and stream with minimal rebuffering.',
            keyComponents: ['Presigned Chunked Upload', 'DAG Transcode Pipeline', 'Object Store + Global CDN', 'Consistent Metadata DB'],
            lessonRef: { topicSlug: 'system-design', lessonId: 'system-design-lesson-1', label: 'Napkin Math Interactive Lab' },
          },
          {
            id: 'g-hld-consensus',
            title: 'Design Distributed Lock & Coordination Service (Chubby)',
            scaleTarget: 'Strong Linearizability · Multi-AZ',
            prompt: 'Provide coarse-grained distributed locks and leader election safe against GC pauses and network splits.',
            keyComponents: ['Raft/Paxos Quorum (3 or 5 nodes)', 'Monotonic Fencing Tokens', 'Session Leases', 'Watch Notifications'],
            lessonRef: { topicSlug: 'system-design', lessonId: 'system-design-lesson-10', label: 'Consensus & Fencing Tokens' },
          },
        ],
        lldModules: [
          {
            id: 'g-lld-ratelimiter',
            title: 'Design a Thread-Safe Rate Limiter Library',
            prompt: 'Implement Token Bucket and Sliding Window Log behind a clean RateLimiter interface supporting per-tenant quotas.',
            patterns: ['Strategy Pattern', 'Factory', 'Atomic / Lock-Free Guard'],
            coreClasses: ['RateLimiter', 'TokenBucketStrategy', 'SlidingWindowStrategy', 'QuotaConfig'],
            lessonRef: { topicSlug: 'system-design', lessonId: 'system-design-lesson-8', label: 'Token Bucket & Rate Limiters' },
          },
          {
            id: 'g-lld-lru',
            title: 'Design an O(1) Generic LRU / LFU Cache with TTL',
            prompt: 'Support get(key), put(key, val, ttl), and deterministic eviction under capacity constraints.',
            patterns: ['Doubly Linked List + HashMap', 'Strategy (EvictionPolicy)'],
            coreClasses: ['Cache<K,V>', 'Node<K,V>', 'EvictionPolicy', 'ClockProvider'],
            lessonRef: { topicSlug: 'python-dsa-105', lessonId: 'dsa-day-35', label: 'Day 35 · LRU Cache Design' },
          },
        ],
        problems: [
          { id: 'two-sum', whyAsked: 'Hash-map warm-up & complexity baseline' },
          { id: 'str-minimum-window-substring', whyAsked: 'Classic Google sliding-window frequency tracking' },
          { id: 'lst-merge-intervals', whyAsked: 'Interval sweeps & calendar/scheduling follow-ups' },
          { id: 'lst-merge-k-sorted', whyAsked: 'Heap K-way merge for distributed log streams' },
          { id: 'map-lru-cache', whyAsked: 'Core LLD + O(1) data structure design' },
          { id: 'dp-edit-distance', whyAsked: '2D DP for spell-check & diff engines' },
          { id: 'dp-coin-change-min', whyAsked: 'Unbounded DP transition clarity' },
          { id: 'lst-trapping-rain-water', whyAsked: 'Monotonic stack / two-pointer O(1) space optimization' },
        ],
        mocks: [
          { kind: 'quiz', slug: 'python-dsa-105', label: 'DSA 105 Proctored Checkpoint', mode: 'proctored' },
          { kind: 'quiz', slug: 'system-design', label: 'System Design Proctored Exam', mode: 'proctored' },
          { kind: 'quiz', slug: 'dsa-phase-10-13', label: 'DP, Backtracking & Greedy Quiz', mode: 'practice' },
        ],
        behavioralPrompts: [
          'Tell me about a time you solved an ambiguous technical problem without clear specs.',
          'Describe a disagreement on architecture with a senior teammate and how you reached consensus.',
        ],
      },
      {
        roleKey: 'google-de',
        roleCategory: 'Data Engineer',
        roleTitle: 'Data Engineer / Analytics Eng',
        targetLevel: 'L4 – L5',
        estimatedWeeks: 6,
        summary: 'Advanced SQL windowing/sessionization, petabyte batch/stream pipelines, dimensional modeling, and Python ETL.',
        interviewFormat: ['SQL & Python Screen', '2× Data Modeling & Pipeline Rounds', '1× Distributed Data HLD', '1× Googleyness'],
        courseLessons: [
          { topicSlug: 'sql', lessonId: 'sql-lesson-1', title: 'SQL Query & Engine Foundations', courseLabel: 'SQL Mastery', focusTag: 'Analytics' },
          { topicSlug: 'data-engineering', lessonId: 'data-engineering-lesson-1', title: 'End-to-End Pipeline Architecture', courseLabel: 'Data Engineering', focusTag: 'Medallion' },
          { topicSlug: 'kafka', lessonId: 'kafka-lesson-1', title: 'Kafka Partitioning & Streaming', courseLabel: 'Apache Kafka', focusTag: 'Streaming' },
          { topicSlug: 'interview', lessonId: 'interview-lesson-2', title: 'SQL Interview Patterns: Windows & Gaps', courseLabel: 'Interview Prep', focusTag: 'SQL Patterns' },
          { topicSlug: 'interview', lessonId: 'interview-lesson-5', title: 'Debugging Slow SQL & Skewed Spark Joins', courseLabel: 'Interview Prep', focusTag: 'Tuning' },
        ],
        dsaDays: [
          { lessonId: 'dsa-day-10', dayNumber: 10, title: 'Prefix Sum & Difference Array', pattern: 'Rolling Aggregates' },
          { lessonId: 'dsa-day-19', dayNumber: 19, title: 'Hash Maps & Hash Sets', pattern: 'Joins & Deduplication' },
          { lessonId: 'dsa-day-49', dayNumber: 49, title: 'Merge K Sorted Lists/Arrays', pattern: 'External Merge Sort' },
          { lessonId: 'dsa-day-53', dayNumber: 53, title: "Topological Sort (Kahn's)", pattern: 'DAG Task Scheduling' },
        ],
        hldModules: [
          {
            id: 'g-de-telemetry',
            title: 'Design Planetary Clickstream & Attribution Pipeline',
            scaleTarget: '1M+ events/sec · Exactly-Once',
            prompt: 'Ingest mobile & web events, deduplicate late-arriving records, and power sub-minute funnel dashboards.',
            keyComponents: ['Kafka / PubSub Partitioned Log', 'Event-Time Watermarks', 'Iceberg / BigQuery Merge', 'OLAP Rollup Marts'],
            lessonRef: { topicSlug: 'system-design', lessonId: 'system-design-lesson-9', label: 'Real-Time Analytics Ingestion' },
          },
          {
            id: 'g-de-scd',
            title: 'Design Enterprise Warehouse Dimensional Layer (SCD2)',
            scaleTarget: 'TB/day Incremental Backfills',
            prompt: 'Model Slowly Changing Dimensions, handle GDPR deletes, and guarantee idempotent partition reruns.',
            keyComponents: ['Write-Audit-Publish (WAP)', 'SCD Type 2 MERGE', 'Partition Pruning', 'Data Contracts'],
            lessonRef: { topicSlug: 'interview', lessonId: 'interview-lesson-4', label: 'Star Schema vs OBT & SCD2' },
          },
        ],
        lldModules: [
          {
            id: 'g-de-lld-cdc',
            title: 'Design an Idempotent CDC Compaction & Dedupe Engine',
            prompt: 'Process out-of-order INSERT/UPDATE/DELETE log events into clean latest-state snapshots.',
            patterns: ['State Machine', 'Command / Event Envelope'],
            coreClasses: ['CdcEvent', 'WatermarkTracker', 'Compactor', 'DeadLetterSink'],
            lessonRef: { topicSlug: 'interview', lessonId: 'interview-lesson-9', label: 'Event Envelope & Dedupe' },
          },
        ],
        problems: [
          { id: 'sql-win-dedup-cdc-stream', whyAsked: 'Latest-record CDC deduplication + tombstone filtering' },
          { id: 'sql-ses-peak-concurrent-sessions', whyAsked: 'Sweep-line / event concurrency SQL favorite' },
          { id: 'sql-win-consecutive-streak', whyAsked: 'Islands & gaps retention pattern' },
          { id: 'sql-win-rolling-7d-active-spend', whyAsked: 'Calendar-based rolling window aggregation' },
          { id: 'de-sessionize', whyAsked: 'Python 30-min inactivity sessionization' },
          { id: 'de-apply-cdc-log', whyAsked: 'Ordered event-log state replay in Python' },
        ],
        mocks: [
          { kind: 'quiz', slug: 'data-engineering', label: 'Data Engineering Proctored Exam', mode: 'proctored' },
          { kind: 'quiz', slug: 'sql', label: 'SQL Mastery Proctored Quiz', mode: 'proctored' },
          { kind: 'quiz', slug: 'interview', label: 'Tech & DE Interview Exam', mode: 'proctored' },
        ],
        behavioralPrompts: [
          'Tell me about a silent data corruption bug you caught before or after it hit executive dashboards.',
          'How do you decide between building a custom pipeline vs adopting a managed platform?',
        ],
      },
      {
        roleKey: 'google-ai',
        roleCategory: 'AI / ML Engineer',
        roleTitle: 'AI / ML Systems Engineer',
        targetLevel: 'L4 – L5',
        estimatedWeeks: 6,
        summary: 'Combine strong DSA foundations with Hybrid RAG, LLM evaluation harnesses, agent guardrails, and serving latency.',
        interviewFormat: ['Coding Screen (Python/DSA)', '2× ML/AI Systems & Coding', '1× ML/AI HLD', '1× Googleyness'],
        courseLessons: [
          { topicSlug: 'ai-engineering', lessonId: 'ai-engineering-lesson-1', title: 'LLM Foundations & Structured Outputs', courseLabel: 'AI Engineering', focusTag: 'Project 1' },
          { topicSlug: 'ai-engineering', lessonId: 'ai-engineering-lesson-6', title: 'Hybrid RAG: BM25 + Vector + RRF Fusion', courseLabel: 'AI Engineering', focusTag: 'Project 2' },
          { topicSlug: 'ai-engineering', lessonId: 'ai-engineering-lesson-12', title: 'MCP Servers & Tool-Calling Agents', courseLabel: 'AI Engineering', focusTag: 'Project 3' },
          { topicSlug: 'ai-engineering', lessonId: 'ai-engineering-lesson-20', title: 'Automated Evals & LLM-as-a-Judge CI Gates', courseLabel: 'AI Engineering', focusTag: 'Evals' },
        ],
        dsaDays: [
          { lessonId: 'dsa-day-23', dayNumber: 23, title: 'Trie Data Structure', pattern: 'Token & Prefix Retrieval' },
          { lessonId: 'dsa-day-48', dayNumber: 48, title: 'Kth Largest/Smallest Patterns', pattern: 'Top-K Similarity Search' },
          { lessonId: 'dsa-day-51', dayNumber: 51, title: 'Graph BFS Traversal', pattern: 'Agent State Search' },
        ],
        hldModules: [
          {
            id: 'g-ai-rag',
            title: 'Design Enterprise Grounded RAG & Semantic Cache Platform',
            scaleTarget: '100M docs · <400ms TTFT',
            prompt: 'Serve citation-verified answers with ACL document permissions, hybrid retrieval, and semantic caching.',
            keyComponents: ['Async Chunking Pipeline', 'Hybrid BM25 + HNSW Index', 'Reranker Tier', 'LLM Eval & Guardrail Gateway'],
            lessonRef: { topicSlug: 'ai-engineering', lessonId: 'ai-engineering-lesson-24', label: 'Production AI Copilot Capstone' },
          },
        ],
        lldModules: [
          {
            id: 'g-ai-lld-router',
            title: 'Design a Multi-Model LLM Gateway with Fallback & Token Budget',
            prompt: 'Route requests across cheap/frontier models with circuit breakers, retries, and streaming SSE.',
            patterns: ['Chain of Responsibility', 'Circuit Breaker', 'Strategy'],
            coreClasses: ['ModelRouter', 'TokenBudgetGuard', 'ProviderAdapter', 'EvalLogger'],
            lessonRef: { topicSlug: 'interview', lessonId: 'interview-lesson-7', label: 'API Retries & Circuit Breakers' },
          },
        ],
        problems: [
          { id: 'map-top-k-frequent', whyAsked: 'Top-K ranking & heap scoring' },
          { id: 'map-subarray-sum-k', whyAsked: 'Sliding/prefix context window math' },
          { id: 'dp-edit-distance', whyAsked: 'Fuzzy string & eval similarity metric' },
          { id: 'str-decode-string', whyAsked: 'Parser/stack logic for structured tool calls' },
        ],
        mocks: [
          { kind: 'quiz', slug: 'ai-engineering', label: 'AI Engineering Proctored Exam', mode: 'proctored' },
          { kind: 'quiz', slug: 'rag-systems', label: 'RAG Systems Quiz', mode: 'proctored' },
        ],
        behavioralPrompts: [
          'How did you measure whether an AI feature actually improved user outcomes vs hallucinating?',
          'Describe debugging a flaky or non-deterministic ML/LLM production regression.',
        ],
      },
    ],
  },

  {
    id: 'amazon',
    name: 'Amazon',
    shortTag: 'OA + OOD/LLD + 16 Leadership Principles',
    badgeLetter: 'A',
    gradient: 'from-[#131921] via-[#1f2937] to-[#b45309]',
    accentBg: 'bg-[#fff4e0]',
    accentText: 'text-[#b45309]',
    barSummary:
      'Every Amazon round tests 50% technical bar and 50% Leadership Principles (Customer Obsession, Ownership, Dive Deep, Bias for Action), with heavy emphasis on Object-Oriented LLD.',
    signalWeights: [
      { label: 'DSA & Problem Solving', pct: 30 },
      { label: 'OOD / LLD Machine Design', pct: 20 },
      { label: 'HLD / AWS Scale', pct: 25 },
      { label: 'Leadership Principles (STAR)', pct: 25 },
    ],
    rounds: [
      { name: 'Online Assessment (OA)', duration: '90 min', focus: '2 coding questions (trees/arrays/greedy/DP) + Workstyle survey.' },
      { name: 'Coding & Data Structures', duration: '60 min', focus: '15m LP behavioral + 40m DSA (BFS/DFS, heaps, intervals).' },
      { name: 'Object-Oriented LLD', duration: '60 min', focus: 'Clean extensible classes & SOLID patterns (Parking Lot, Locker, Elevator).' },
      { name: 'System Design & Bar Raiser', duration: '60 min', focus: 'High-scale HLD (S3/DynamoDB/SQS style) + deep-dive LP probing.' },
    ],
    cultureTitle: 'Amazon 16 Leadership Principles Checklist',
    culturePrinciples: [
      'Prepare 8–10 crisp STAR stories with hard numbers (latency, $, SLA) mapped to Ownership, Dive Deep, Disagree & Commit.',
      'In LLD rounds, define interfaces, SOLID responsibilities, and extensibility before coding methods.',
      'Always address failure modes, idempotency, and operational alarms in HLD.',
    ],
    roles: [
      {
        roleKey: 'amazon-sde',
        roleCategory: 'Software Engineer',
        roleTitle: 'SDE I / SDE II (L4 – L5)',
        targetLevel: 'L4 / L5',
        estimatedWeeks: 7,
        summary: 'Balanced DSA + SOLID Object-Oriented LLD + resilient AWS-style HLD + deep STAR stories.',
        interviewFormat: ['Online Assessment', 'DSA Coding', 'OOD / LLD', 'Distributed HLD', 'Bar Raiser (LPs)'],
        courseLessons: [
          { topicSlug: 'system-design', lessonId: 'system-design-lesson-5', title: 'Horizontal Sharding & Hotspot Mitigation', courseLabel: 'System Design', focusTag: 'Partitioning' },
          { topicSlug: 'system-design', lessonId: 'system-design-lesson-7', title: 'Message Queues, Kafka & Outbox Pattern', courseLabel: 'System Design', focusTag: 'Async SQS/Events' },
          { topicSlug: 'system-design', lessonId: 'system-design-lesson-11', title: 'Saga Pattern & Distributed Transactions', courseLabel: 'System Design', focusTag: 'Checkout Flows' },
          { topicSlug: 'interview', lessonId: 'interview-lesson-1', title: 'STAR Behavioral Storytelling & Metrics', courseLabel: 'Interview Prep', focusTag: 'LPs' },
        ],
        dsaDays: [
          { lessonId: 'dsa-day-8', dayNumber: 8, title: 'Two Pointers Technique', pattern: 'In-Place Linear Scans' },
          { lessonId: 'dsa-day-32', dayNumber: 32, title: 'Monotonic Stack', pattern: 'Next Greater / Histogram' },
          { lessonId: 'dsa-day-38', dayNumber: 38, title: 'Binary Tree - BFS Level Order', pattern: 'Tree & Matrix BFS' },
          { lessonId: 'dsa-day-48', dayNumber: 48, title: 'Kth Largest / Top-K Patterns', pattern: 'Priority Queue' },
          { lessonId: 'dsa-day-51', dayNumber: 51, title: 'Graph BFS Traversal', pattern: 'Rotting Oranges / Grid' },
          { lessonId: 'dsa-day-53', dayNumber: 53, title: "Topological Sort (Kahn's)", pattern: 'Build / Order Dependencies' },
          { lessonId: 'dsa-day-77', dayNumber: 77, title: 'DP - Unbounded Knapsack', pattern: 'Coin & Partition DP' },
        ],
        hldModules: [
          {
            id: 'amz-hld-orders',
            title: 'Design Amazon Prime Day Order & Inventory System',
            scaleTarget: '100K+ orders/min · Zero overselling',
            prompt: 'Prevent double-charging or negative inventory during flash sales while decoupling payment and fulfillment.',
            keyComponents: ['Idempotency Keys', 'Optimistic Locking / Lease Inventory', 'Transactional Outbox + SQS', 'Orchestrated Saga'],
            lessonRef: { topicSlug: 'system-design', lessonId: 'system-design-lesson-11', label: 'Saga Pattern & Outbox' },
          },
          {
            id: 'amz-hld-notif',
            title: 'Design Multi-Channel Notification & Alerting Platform',
            scaleTarget: '50M notifications/hr · Priority queues',
            prompt: 'Dispatch SMS, Push, and Email reliably with rate limits, user preferences, and dead-letter retries.',
            keyComponents: ['Priority Kafka/SQS Topics', 'Template Service', 'Worker Rate Limiters', 'DLQ & Exponential Backoff'],
            lessonRef: { topicSlug: 'system-design', lessonId: 'system-design-lesson-7', label: 'Queues & Event Logs' },
          },
        ],
        lldModules: [
          {
            id: 'amz-lld-locker',
            title: 'Design Amazon Locker & Package Delivery System',
            prompt: 'Assign optimal locker sizes (S/M/L), generate pickup codes, handle expiration, and open compartments cleanly.',
            patterns: ['Strategy (SlotAssignment)', 'State Pattern', 'Factory'],
            coreClasses: ['LockerHub', 'Compartment', 'Package', 'SlotAssignmentStrategy', 'PickupCode'],
            lessonRef: { topicSlug: 'interview', lessonId: 'interview-lesson-7', label: 'Clean API & State Contracts' },
          },
          {
            id: 'amz-lld-parking',
            title: 'Design a Multi-Floor Parking Lot & Pricing Engine',
            prompt: 'Support multiple vehicle types, entry/exit gates, concurrency safety, and pluggable hourly/surge pricing.',
            patterns: ['Strategy (Pricing)', 'Observer (DisplayBoard)', 'Singleton/Registry'],
            coreClasses: ['ParkingLot', 'Floor', 'ParkingSpot', 'Ticket', 'PricingStrategy'],
          },
        ],
        problems: [
          { id: 'two-sum', whyAsked: 'Core hash lookup speed check' },
          { id: 'map-lru-cache', whyAsked: 'Amazon top-3 most frequent SDE coding/LLD problem' },
          { id: 'lst-merge-intervals', whyAsked: 'OA favorite for scheduling windows' },
          { id: 'map-top-k-frequent', whyAsked: 'Top-K frequent items / recommendations' },
          { id: 'lst-product-except-self', whyAsked: 'Prefix/suffix O(1) space without division' },
          { id: 'stk-valid-parentheses', whyAsked: 'Clean stack parsing OA warmup' },
          { id: 'dp-house-robber-circular', whyAsked: 'State-transition DP classic' },
          { id: 'lst-sliding-window-max', whyAsked: 'Monotonic deque OA hard filter' },
        ],
        mocks: [
          { kind: 'quiz', slug: 'system-design', label: 'System Design Proctored Exam', mode: 'proctored' },
          { kind: 'cert', slug: 'aws-saa-c03', label: 'AWS Solutions Architect Simulator', mode: 'practice' },
          { kind: 'quiz', slug: 'dsa-phase-7-9', label: 'Heaps & Graphs Checkpoint', mode: 'proctored' },
        ],
        behavioralPrompts: [
          'Tell me about a time you took ownership of a broken system outside your team’s responsibility.',
          'Describe a decision you made with incomplete data under tight deadline (Bias for Action).',
        ],
      },
      {
        roleKey: 'amazon-de',
        roleCategory: 'Data Engineer',
        roleTitle: 'Data Engineer (AWS / Lakehouse)',
        targetLevel: 'L4 – L6',
        estimatedWeeks: 6,
        summary: 'SQL analytical joins & windows, AWS lakehouse modeling, Spark skew tuning, and Customer Obsession LPs.',
        interviewFormat: ['SQL + Python Screen', 'Data Modeling Round', 'AWS Pipeline Design', 'LPs & Bar Raiser'],
        courseLessons: [
          { topicSlug: 'data-engineering', lessonId: 'data-engineering-lesson-1', title: 'Medallion & Pipeline Architecture', courseLabel: 'Data Engineering', focusTag: 'Lakehouse' },
          { topicSlug: 'pyspark', lessonId: 'pyspark-lesson-1', title: 'PySpark Partitioning & Shuffle Optimization', courseLabel: 'PySpark', focusTag: 'Big Data' },
          { topicSlug: 'iceberg-lakehouse', lessonId: 'iceberg-lakehouse-lesson-1', title: 'Apache Iceberg Open Table Format', courseLabel: 'Iceberg', focusTag: 'ACID Tables' },
          { topicSlug: 'interview', lessonId: 'interview-lesson-6', title: 'Batch vs Streaming & Late Data', courseLabel: 'Interview Prep', focusTag: 'Pipelines' },
        ],
        dsaDays: [
          { lessonId: 'dsa-day-19', dayNumber: 19, title: 'Hash Maps & Hash Sets', pattern: 'In-Memory Joins' },
          { lessonId: 'dsa-day-49', dayNumber: 49, title: 'Merge K Sorted Lists', pattern: 'K-Way Compaction' },
        ],
        hldModules: [
          {
            id: 'amz-de-lake',
            title: 'Design an AWS S3 + Iceberg + Redshift Lakehouse',
            scaleTarget: '50 TB/day · Sub-hour SLA',
            prompt: 'Unify Kinesis clickstreams and RDS CDC into Bronze/Silver/Gold Iceberg tables with cost-aware compaction.',
            keyComponents: ['Kinesis / Kafka', 'Spark Structured Streaming', 'Iceberg Compaction & Z-Order', 'Glue/Horizon Governance'],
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
        mocks: [
          { kind: 'cert', slug: 'aws-dea-c01', label: 'AWS Data Engineer (DEA-C01) Simulator', mode: 'proctored' },
          { kind: 'quiz', slug: 'pyspark', label: 'PySpark Tuning Proctored Quiz', mode: 'proctored' },
        ],
        behavioralPrompts: [
          'Tell me about a time you dove deep into metrics to find a root cause everyone else missed.',
          'Describe how you cut cloud compute or storage costs while improving pipeline reliability (Frugality).',
        ],
      },
    ],
  },

  {
    id: 'meta',
    name: 'Meta',
    shortTag: 'High-Speed Coding (2 Qs / 45m) + Product Infra',
    badgeLetter: 'M',
    gradient: 'from-[#0b1f3a] via-[#113b75] to-[#0064e0]',
    accentBg: 'bg-[#e7f3ff]',
    accentText: 'text-[#0064e0]',
    barSummary:
      'Meta coding loops emphasize speed, bug-free dry runs, and solving 2 medium-level DSA questions in 45 minutes—plus focused Product Architecture or SQL+Python DE screens.',
    signalWeights: [
      { label: 'Speed Coding (2 Qs / 45m)', pct: 45 },
      { label: 'Product / Infra HLD', pct: 30 },
      { label: 'SQL / Data Modeling (for DE)', pct: 15 },
      { label: 'Behavioral (Move Fast)', pct: 10 },
    ],
    rounds: [
      { name: 'Coding Screen', duration: '45 min', focus: '2 coding questions (arrays, strings, trees, BFS) solved cleanly with no IDE run.' },
      { name: 'Onsite Coding (×2)', duration: '45 min ea', focus: 'Optimal time/space + instant manual trace on edge cases.' },
      { name: 'Product / Infra Design', duration: '45 min', focus: 'News Feed, Messenger, Live Reactions, or Ad Attribution.' },
      { name: 'Behavioral (Jedi)', duration: '45 min', focus: 'Conflict resolution, shipping fast, learning from failure.' },
    ],
    cultureTitle: 'Meta Execution Signals',
    culturePrinciples: [
      'Pace yourself: finish Question 1 in ~15–18 minutes so Question 2 gets full attention.',
      'Meta often asks without running code—always hand-trace every branch and null check.',
      'For Data Engineer roles, nail 5 rapid SQL + 5 Python questions in the screening round.',
    ],
    roles: [
      {
        roleKey: 'meta-swe',
        roleCategory: 'Software Engineer',
        roleTitle: 'Software Engineer (E4 – E5)',
        targetLevel: 'E4 / E5',
        estimatedWeeks: 6,
        summary: 'Fast, clean Python/DSA execution + high-fanout social product HLD (News Feed & Chat).',
        interviewFormat: ['2-Q Coding Screen', '2× Coding Onsite', 'Product/Infra Design', 'Behavioral'],
        courseLessons: [
          { topicSlug: 'system-design', lessonId: 'system-design-lesson-1', title: 'Napkin Math: QPS, Storage & Bandwidth (Interactive)', courseLabel: 'System Design', focusTag: 'Feed Sizing' },
          { topicSlug: 'system-design', lessonId: 'system-design-lesson-6', title: 'Caching Strategies & Stampede Protection', courseLabel: 'System Design', focusTag: 'TAO / Memcache' },
          { topicSlug: 'dsa-python', lessonId: 'dsa-python-lesson-8', title: 'Trees, BFS Level Order & DFS', courseLabel: 'DSA Python', focusTag: 'Tree Speed' },
        ],
        dsaDays: [
          { lessonId: 'dsa-day-8', dayNumber: 8, title: 'Two Pointers Technique', pattern: 'String & Array Scans' },
          { lessonId: 'dsa-day-32', dayNumber: 32, title: 'Monotonic Stack', pattern: 'Buildings / Calculator' },
          { lessonId: 'dsa-day-38', dayNumber: 38, title: 'Binary Tree - BFS Level Order', pattern: 'Right Side / Vertical Order' },
          { lessonId: 'dsa-day-41', dayNumber: 41, title: 'Lowest Common Ancestor', pattern: 'Parent Pointers / DFS' },
          { lessonId: 'dsa-day-51', dayNumber: 51, title: 'Graph BFS Traversal', pattern: 'Shortest Path in Binary Matrix' },
          { lessonId: 'dsa-day-66', dayNumber: 66, title: 'Backtracking - Subsets', pattern: 'Combinatorial Search' },
        ],
        hldModules: [
          {
            id: 'meta-hld-feed',
            title: 'Design Instagram / Facebook News Feed',
            scaleTarget: '500M DAU · Hybrid Fan-Out',
            prompt: 'Balance fan-out-on-write for normal users with fan-out-on-read for celebrities (10M+ followers).',
            keyComponents: ['Post Write Service', 'Hybrid Fan-out Workers', 'Redis Timeline Cache', 'ML Ranking Hydration'],
            lessonRef: { topicSlug: 'system-design', lessonId: 'system-design-lesson-5', label: 'Hotspot Mitigation' },
          },
          {
            id: 'meta-hld-chat',
            title: 'Design WhatsApp / Messenger Real-Time Chat',
            scaleTarget: '100B msgs/day · E2E & Presence',
            prompt: 'Maintain persistent WebSocket gateways, offline message queues, read receipts, and group fan-out.',
            keyComponents: ['Stateful WebSocket Gateways', 'Service Discovery', 'Partitioned Message Store', 'Push Fallback'],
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
          },
        ],
        problems: [
          { id: 'ptr-valid-palindrome-ii', whyAsked: 'Top Meta phone-screen classic (1 deletion allowed)' },
          { id: 'map-subarray-sum-k', whyAsked: 'Prefix-sum + hashmap top Meta question' },
          { id: 'lst-merge-intervals', whyAsked: 'Interval merge / intersection speed drill' },
          { id: 'stk-decode-string', whyAsked: 'Stack parsing speed test' },
          { id: 'rec-generate-parentheses', whyAsked: 'Clean backtracking under time limit' },
          { id: 'srt-kth-largest', whyAsked: 'Quickselect / heap O(N) average discussion' },
        ],
        mocks: [
          { kind: 'quiz', slug: 'dsa-python', label: 'DSA Python Speed Quiz', mode: 'proctored' },
          { kind: 'quiz', slug: 'system-design', label: 'System Design Proctored Exam', mode: 'proctored' },
        ],
        behavioralPrompts: [
          'Tell me about a project you shipped quickly and what trade-offs you consciously accepted.',
          'Describe receiving tough feedback and how it changed how you build.',
        ],
      },
      {
        roleKey: 'meta-de',
        roleCategory: 'Data Engineer',
        roleTitle: 'Data Engineer (Product Analytics)',
        targetLevel: 'IC4 – IC5',
        estimatedWeeks: 5,
        summary: 'Rapid-fire SQL + Python data manipulation paired with product schema design (News Feed, Marketplace, Reels).',
        interviewFormat: ['50-min SQL + Python Screen', '2× Product Sense & Data Modeling', 'Pipeline Coding', 'Behavioral'],
        courseLessons: [
          { topicSlug: 'data-modeling', lessonId: 'data-modeling-lesson-1', title: 'Dimensional & Event Data Modeling', courseLabel: 'Data Modeling', focusTag: 'Star Schema' },
          { topicSlug: 'interview', lessonId: 'interview-lesson-2', title: 'SQL Interview Patterns: Windows & Retention', courseLabel: 'Interview Prep', focusTag: 'SQL Speed' },
          { topicSlug: 'interview', lessonId: 'interview-lesson-4', title: 'Star Schema vs OBT & Grain Selection', courseLabel: 'Interview Prep', focusTag: 'Modeling' },
        ],
        dsaDays: [
          { lessonId: 'dsa-day-5', dayNumber: 5, title: 'Lists, Tuples, Sets & Dictionaries', pattern: 'Python Data Manipulation' },
          { lessonId: 'dsa-day-20', dayNumber: 20, title: 'Frequency Counting Pattern', pattern: 'Metric Aggregation' },
        ],
        hldModules: [
          {
            id: 'meta-de-reels',
            title: 'Product Data Model: Instagram Reels Engagement & Watch Time',
            scaleTarget: '10B+ events/day',
            prompt: 'Define exact fact table grains, handle video pause/seek heartbeats, and compute DAU/WAU stickiness.',
            keyComponents: ['Heartbeat Sessionizer', 'Fact_Video_Watches', 'Dim_Creator & Dim_Content', 'Pre-Aggregated Cube'],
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
        mocks: [
          { kind: 'quiz', slug: 'data-modeling', label: 'Data Modeling Exam', mode: 'proctored' },
          { kind: 'quiz', slug: 'sql', label: 'SQL Mastery Proctored Quiz', mode: 'proctored' },
        ],
        behavioralPrompts: [
          'What product metric would you choose to measure success for a brand-new feature, and what guardrail metric protects it?',
        ],
      },
    ],
  },

  {
    id: 'microsoft',
    name: 'Microsoft',
    shortTag: 'Practical Coding + OOD/LLD + Cloud & AI',
    badgeLetter: 'MS',
    gradient: 'from-[#111827] via-[#1e293b] to-[#0078d4]',
    accentBg: 'bg-[#e6f2fb]',
    accentText: 'text-[#0067b8]',
    barSummary:
      'Microsoft focuses on clean, readable production code, object-oriented design, Azure/Cloud architecture, and collaborative growth-mindset problem solving.',
    signalWeights: [
      { label: 'Practical DSA & Debugging', pct: 35 },
      { label: 'LLD / Clean OOP', pct: 25 },
      { label: 'Cloud / HLD Architecture', pct: 25 },
      { label: 'Growth Mindset & Teamwork', pct: 15 },
    ],
    rounds: [
      { name: 'Screening / OA', duration: '60 min', focus: 'Strings, linked lists, trees, hash maps, and debugging.' },
      { name: 'Coding & LLD Loops (×3)', duration: '45–60 min', focus: 'Maintainable OOP APIs, tree/graph traversals, test cases.' },
      { name: 'Architecture & As-Appropriate', duration: '60 min', focus: 'Cloud/Fabric/AI architecture + senior leadership fit.' },
    ],
    cultureTitle: 'Microsoft Growth Mindset Signals',
    culturePrinciples: [
      'Write clean, modular classes with meaningful names and unit-testable boundaries.',
      'Discuss backwards compatibility, observability, and incremental rollouts.',
    ],
    roles: [
      {
        roleKey: 'ms-swe',
        roleCategory: 'Software Engineer',
        roleTitle: 'Software Engineer (L60 – L63)',
        targetLevel: 'L60 – L63',
        estimatedWeeks: 6,
        summary: 'Clean OOP design, linked lists/trees/strings, and Azure-scale distributed architecture.',
        interviewFormat: ['Phone/OA Screen', '2× Coding + LLD', '1× System Design', 'As-Appropriate'],
        courseLessons: [
          { topicSlug: 'system-design', lessonId: 'system-design-lesson-2', title: 'Load Balancers & Reverse Proxies (Interactive)', courseLabel: 'System Design', focusTag: 'Routing' },
          { topicSlug: 'system-design', lessonId: 'system-design-lesson-12', title: 'Multi-Region Active-Active & Disaster Recovery', courseLabel: 'System Design', focusTag: 'Geo-DR' },
          { topicSlug: 'fastapi-backend', lessonId: 'fastapi-backend-lesson-1', title: 'Type-Safe REST APIs & Validation', courseLabel: 'FastAPI Backend', focusTag: 'API Craft' },
        ],
        dsaDays: [
          { lessonId: 'dsa-day-27', dayNumber: 27, title: 'Linked List Reversal Patterns', pattern: 'Pointer Rewiring' },
          { lessonId: 'dsa-day-37', dayNumber: 37, title: 'Binary Tree - DFS Traversals', pattern: 'Tree Recursion' },
          { lessonId: 'dsa-day-45', dayNumber: 45, title: 'Tree Serialization & Deserialization', pattern: 'Codec Design' },
          { lessonId: 'dsa-day-55', dayNumber: 55, title: 'Union Find (Disjoint Set)', pattern: 'Graph Components' },
        ],
        hldModules: [
          {
            id: 'ms-hld-collab',
            title: 'Design Real-Time Collaborative Document Editor (Office 365)',
            scaleTarget: 'Millions of concurrent docs · Conflict-free sync',
            prompt: 'Synchronize concurrent edits across users with low latency, presence cursors, and version history.',
            keyComponents: ['CRDT / Operational Transform Engine', 'WebSocket Pub/Sub', 'Snapshot + Delta Log Store', 'Region Affinity'],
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
          },
        ],
        problems: [
          { id: 'lst-merge-sorted', whyAsked: 'Clean pointer manipulation classic' },
          { id: 'str-group-anagrams', whyAsked: 'Hashing & canonical key design' },
          { id: 'str-longest-palindromic-substring', whyAsked: 'Expand-around-center clean implementation' },
          { id: 'map-lru-cache', whyAsked: 'Core LLD interview question' },
          { id: 'dp-decode-ways', whyAsked: '1D DP edge-case test' },
        ],
        mocks: [
          { kind: 'quiz', slug: 'cloud', label: 'Cloud Architecture Exam', mode: 'proctored' },
          { kind: 'quiz', slug: 'dsa-phase-4-6', label: 'Linked Lists, Stacks & Trees Quiz', mode: 'proctored' },
        ],
        behavioralPrompts: [
          'Tell me about a time you learned from a major project mistake and changed your engineering habits.',
        ],
      },
      {
        roleKey: 'ms-de',
        roleCategory: 'Data Engineer',
        roleTitle: 'Data & Fabric Engineer',
        targetLevel: 'L61 – L63',
        estimatedWeeks: 5,
        summary: 'Microsoft Fabric Lakehouse, Spark, SQL tuning, and DP-600/DP-700 certification readiness.',
        interviewFormat: ['SQL & Python Screen', 'Lakehouse Modeling', 'Fabric/Spark Architecture', 'Behavioral'],
        courseLessons: [
          { topicSlug: 'microsoft-fabric', lessonId: 'microsoft-fabric-lesson-1', title: 'Microsoft Fabric OneLake & Lakehouse', courseLabel: 'Microsoft Fabric', focusTag: 'OneLake' },
          { topicSlug: 'power-bi', lessonId: 'power-bi-lesson-1', title: 'DirectLake & Semantic Modeling', courseLabel: 'Power BI', focusTag: 'BI Layer' },
          { topicSlug: 'data-engineering', lessonId: 'data-engineering-lesson-1', title: 'Bronze-Silver-Gold Architecture', courseLabel: 'Data Engineering', focusTag: 'Medallion' },
        ],
        dsaDays: [
          { lessonId: 'dsa-day-19', dayNumber: 19, title: 'Hash Maps & Hash Sets', pattern: 'Lookup & Joins' },
          { lessonId: 'dsa-day-20', dayNumber: 20, title: 'Frequency Counting Pattern', pattern: 'Aggregations' },
        ],
        hldModules: [
          {
            id: 'ms-de-fabric',
            title: 'Design an End-to-End Fabric OneLake Medallion & DirectLake BI Platform',
            scaleTarget: 'Multi-TB Delta Parquet · Zero data copy to BI',
            prompt: 'Land CDC & API data into OneLake Delta tables, enforce quality gates, and serve sub-second Power BI DirectLake.',
            keyComponents: ['Data Factory Pipelines', 'Spark Notebooks (Delta)', 'V-Order Optimization', 'DirectLake Semantic Model'],
          },
        ],
        lldModules: [
          {
            id: 'ms-de-lld-schema',
            title: 'Design a Schema Evolution & Contract Validator',
            prompt: 'Detect breaking vs additive column changes before promoting Silver Delta tables.',
            patterns: ['Adapter', 'Validator Chain'],
            coreClasses: ['SchemaSnapshot', 'DiffChecker', 'CompatibilityPolicy'],
          },
        ],
        problems: [
          { id: 'sql-adv-star-schema-slice', whyAsked: 'Star schema aggregation & dimensional join' },
          { id: 'sql-cte-manager-hierarchy', whyAsked: 'Recursive hierarchy modeling' },
          { id: 'sql-etl-forward-fill-metrics', whyAsked: 'Time-series LOCF analytics' },
          { id: 'de-forward-fill', whyAsked: 'Python gap-filling ETL' },
        ],
        mocks: [
          { kind: 'cert', slug: 'microsoft-dp-700', label: 'Microsoft DP-700 Data Engineer Simulator', mode: 'proctored' },
          { kind: 'cert', slug: 'microsoft-dp-600', label: 'Microsoft DP-600 Fabric Analytics Simulator', mode: 'practice' },
        ],
        behavioralPrompts: [
          'How do you align data engineering SLAs with non-technical business stakeholders?',
        ],
      },
    ],
  },

  {
    id: 'uber',
    name: 'Uber',
    shortTag: 'Geo-Distributed HLD + Real-Time Streams + Machine Coding',
    badgeLetter: 'U',
    gradient: 'from-[#09090b] via-[#18181b] to-[#115e59]',
    accentBg: 'bg-[#e6f7f5]',
    accentText: 'text-[#0f766e]',
    barSummary:
      'Uber interviews test real-time spatial indexing, high-throughput event streaming (Kafka/Flink), graph/heap algorithms, and practical machine coding.',
    signalWeights: [
      { label: 'Graphs, Heaps & Coding', pct: 35 },
      { label: 'Real-Time Geo / Stream HLD', pct: 35 },
      { label: 'Machine Coding / LLD', pct: 20 },
      { label: 'Culture & Ownership', pct: 10 },
    ],
    rounds: [
      { name: 'Coding Screen', duration: '45 min', focus: 'Graphs, shortest path, heaps, intervals, or quadtree logic.' },
      { name: 'Machine Coding / LLD', duration: '60 min', focus: 'Working state machine / dispatching / rate limiter implementation.' },
      { name: 'Architecture HLD', duration: '60 min', focus: 'Uber Dispatch, Surge Pricing, ETA Routing, or Live Trip Telemetry.' },
    ],
    cultureTitle: 'Uber Engineering Signals',
    culturePrinciples: [
      'Think in real-time geospatial partitions (H3 / S2 cells) and streaming windows.',
      'Reason clearly about failure recovery when driver phones drop connectivity mid-trip.',
    ],
    roles: [
      {
        roleKey: 'uber-backend',
        roleCategory: 'Backend & Distributed',
        roleTitle: 'Backend / Distributed Systems SWE',
        targetLevel: 'L4 – L5A',
        estimatedWeeks: 6,
        summary: 'Spatial HLD, Dijkstra/heaps/intervals, and clean dispatch state machines.',
        interviewFormat: ['Coding Screen', 'Machine Coding / LLD', 'Geo-Distributed HLD', 'Hiring Manager'],
        courseLessons: [
          { topicSlug: 'system-design', lessonId: 'system-design-lesson-9', title: 'Real-Time Analytics & Ingestion Pipelines', courseLabel: 'System Design', focusTag: 'Telemetry' },
          { topicSlug: 'kafka', lessonId: 'kafka-lesson-1', title: 'Kafka Partitioning & Consumer Groups', courseLabel: 'Apache Kafka', focusTag: 'Event Bus' },
          { topicSlug: 'system-design', lessonId: 'system-design-lesson-8', title: 'Rate Limiters & Sliding Windows', courseLabel: 'System Design', focusTag: 'Protection' },
        ],
        dsaDays: [
          { lessonId: 'dsa-day-48', dayNumber: 48, title: 'Kth Largest / Nearest Neighbors', pattern: 'Min-Heap Top-K' },
          { lessonId: 'dsa-day-58', dayNumber: 58, title: "Shortest Path - Dijkstra's", pattern: 'Routing & ETAs' },
          { lessonId: 'dsa-day-55', dayNumber: 55, title: 'Union Find', pattern: 'Connected Regions' },
        ],
        hldModules: [
          {
            id: 'uber-hld-dispatch',
            title: 'Design Uber Rider-Driver Matching & Live Location Tracking',
            scaleTarget: '1M+ active drivers · 4s GPS pings',
            prompt: 'Ingest millions of driver GPS updates per second, index by H3 hex cells, and match nearby drivers without double-booking.',
            keyComponents: ['Stateless Location Ingest', 'H3 Cell Sharded In-Memory Grid', 'Kafka Telemetry Stream', 'Distributed Dispatch Lock'],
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
          },
        ],
        problems: [
          { id: 'lst-merge-intervals', whyAsked: 'Driver availability & shift interval merging' },
          { id: 'lst-merge-k-sorted', whyAsked: 'Merging regional location/event streams' },
          { id: 'map-top-k-frequent', whyAsked: 'Top surge zones & hot routes' },
          { id: 'dp-coin-change-min', whyAsked: 'Optimal dispatch/step DP' },
        ],
        mocks: [
          { kind: 'quiz', slug: 'kafka', label: 'Apache Kafka Proctored Quiz', mode: 'proctored' },
          { kind: 'quiz', slug: 'system-design', label: 'System Design Proctored Exam', mode: 'proctored' },
        ],
        behavioralPrompts: [
          'Tell me about debugging a high-severity real-time latency spike under load.',
        ],
      },
    ],
  },

  {
    id: 'stripe',
    name: 'Stripe',
    shortTag: 'Practical Integration + Idempotency + Bug Squash',
    badgeLetter: 'S',
    gradient: 'from-[#0a2540] via-[#1e1b4b] to-[#635bff]',
    accentBg: 'bg-[#eef2ff]',
    accentText: 'text-[#4f46e5]',
    barSummary:
      'Stripe famously skips trick Dynamic Programming in favor of practical multi-part string/JSON parsing, debugging real codebases, API design, and rock-solid payment consistency.',
    signalWeights: [
      { label: 'Practical Multi-Part Coding', pct: 40 },
      { label: 'Bug Squash / Code Integration', pct: 25 },
      { label: 'Payments & Ledger HLD/LLD', pct: 25 },
      { label: 'Users-First Craft', pct: 10 },
    ],
    rounds: [
      { name: 'Practical Coding Screen', duration: '60 min', focus: '3–4 incremental parts building a parser, router, or ledger engine.' },
      { name: 'Bug Squash / Integration', duration: '60 min', focus: 'Read an unfamiliar repo, find subtle bugs, and write clean fixes + tests.' },
      { name: 'System Design (Payments)', duration: '60 min', focus: 'Idempotency keys, webhooks, double-entry ledgers, rate limiting.' },
    ],
    cultureTitle: 'Stripe Craft & Reliability Signals',
    culturePrinciples: [
      'Write super clean, incremental, well-tested helper functions after each sub-requirement.',
      'In System Design, obsess over idempotency, double-entry accounting invariants, and webhook retries.',
    ],
    roles: [
      {
        roleKey: 'stripe-backend',
        roleCategory: 'Backend & Distributed',
        roleTitle: 'Backend / Payments Engineer',
        targetLevel: 'L2 – L4',
        estimatedWeeks: 5,
        summary: 'Practical Python/API parsing, idempotent ledger consistency, rate limiters, and webhook delivery.',
        interviewFormat: ['Incremental Coding', 'Bug Squash / Integration', 'Payments HLD', 'Hiring Manager'],
        courseLessons: [
          { topicSlug: 'fastapi-backend', lessonId: 'fastapi-backend-lesson-2', title: 'Path/Query Validation & Status Codes', courseLabel: 'FastAPI Backend', focusTag: 'API Contracts' },
          { topicSlug: 'system-design', lessonId: 'system-design-lesson-8', title: 'Rate Limiters & Redis Lua Atomicity', courseLabel: 'System Design', focusTag: 'Gateway' },
          { topicSlug: 'system-design', lessonId: 'system-design-lesson-11', title: 'Sagas, 2PC & Distributed Transactions', courseLabel: 'System Design', focusTag: 'Ledger Atomicity' },
          { topicSlug: 'interview', lessonId: 'interview-lesson-7', title: 'API Idempotency & Exponential Backoff', courseLabel: 'Interview Prep', focusTag: 'Retries' },
        ],
        dsaDays: [
          { lessonId: 'dsa-day-4', dayNumber: 4, title: 'Strings & Parsing', pattern: 'HTTP Headers / Currency Parsing' },
          { lessonId: 'dsa-day-19', dayNumber: 19, title: 'Hash Maps & Sets', pattern: 'Ledger & Replay Lookup' },
          { lessonId: 'dsa-day-35', dayNumber: 35, title: 'LRU Cache Design', pattern: 'Idempotency Key Cache' },
        ],
        hldModules: [
          {
            id: 'stripe-hld-ledger',
            title: 'Design an Idempotent Payment Processing & Webhook System',
            scaleTarget: 'Zero double-charges · 99.999% ledger accuracy',
            prompt: 'Accept concurrent payment retries safely using idempotency keys, record double-entry ledger rows, and deliver webhooks reliably.',
            keyComponents: ['Idempotency Key Locking Store', 'Double-Entry ACID Ledger', 'Transactional Outbox', 'Signed Webhook Retrier + DLQ'],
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
          },
        ],
        problems: [
          { id: 'str-decode-string', whyAsked: 'Nested parsing & clean edge-case discipline' },
          { id: 'str-group-anagrams', whyAsked: 'Canonical normalization & dictionary grouping' },
          { id: 'de-apply-cdc-log', whyAsked: 'Incremental state log replay (Stripe-style multi-part!)' },
          { id: 'sql-exchange-rate-asof-join', whyAsked: 'Exact FX currency conversion as-of timestamp' },
          { id: 'sql-payment-reconciliation-mismatches', whyAsked: 'Invoice & ledger discrepancy audit' },
        ],
        mocks: [
          { kind: 'quiz', slug: 'fastapi-backend', label: 'Backend API Design Quiz', mode: 'proctored' },
          { kind: 'quiz', slug: 'interview', label: 'API & Debugging Interview Exam', mode: 'proctored' },
        ],
        behavioralPrompts: [
          'Tell me about a time you raised the bar on developer experience or API clarity for your users.',
        ],
      },
    ],
  },

  {
    id: 'netflix',
    name: 'Netflix',
    shortTag: 'High-Throughput Streaming + Chaos Resilience + Culture',
    badgeLetter: 'N',
    gradient: 'from-[#141414] via-[#2b090c] to-[#b91c1c]',
    accentBg: 'bg-[#fee2e2]',
    accentText: 'text-[#b91c1c]',
    barSummary:
      'Netflix hires senior/staff engineers who reason deeply about resilient microservices, active-active multi-region failover, Kafka/Iceberg streaming, and the Netflix Culture Memo.',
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
        targetLevel: 'Senior / L5+',
        estimatedWeeks: 5,
        summary: 'Petabyte Iceberg lakehouses, Kafka backpressure, and active-active telemetry serving.',
        interviewFormat: ['Streaming & SQL Screen', 'Lakehouse HLD', 'Data Reliability & Chaos', 'Culture Panels'],
        courseLessons: [
          { topicSlug: 'iceberg-lakehouse', lessonId: 'iceberg-lakehouse-lesson-1', title: 'Apache Iceberg Architecture & Time Travel', courseLabel: 'Iceberg Lakehouse', focusTag: 'Open Table' },
          { topicSlug: 'kafka', lessonId: 'kafka-lesson-1', title: 'Kafka Throughput & Consumer Lag Tuning', courseLabel: 'Apache Kafka', focusTag: 'Streaming' },
          { topicSlug: 'system-design', lessonId: 'system-design-lesson-12', title: 'Multi-Region Failover & RPO/RTO', courseLabel: 'System Design', focusTag: 'Resilience' },
          { topicSlug: 'interview', lessonId: 'interview-lesson-10', title: 'Incident Postmortems & SLOs', courseLabel: 'Interview Prep', focusTag: 'Reliability' },
        ],
        dsaDays: [
          { lessonId: 'dsa-day-34', dayNumber: 34, title: 'Queue & Sliding Window Max', pattern: 'Stream Telemetry Windows' },
          { lessonId: 'dsa-day-49', dayNumber: 49, title: 'Merge K Sorted Streams', pattern: 'Multi-Partition Merge' },
        ],
        hldModules: [
          {
            id: 'nflx-hld-playback',
            title: 'Design Netflix Playback Telemetry & Concurrent Stream Limiter',
            scaleTarget: '250M+ subscribers · Multi-Region Active-Active',
            prompt: 'Track active device streams per account globally and degrade gracefully during regional outages.',
            keyComponents: ['Edge Zuul/API Gateway', 'Cassandra / EVCache Multi-Region', 'Kafka Playback Events', 'Iceberg Warehouse'],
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
          },
        ],
        problems: [
          { id: 'sql-ses-peak-concurrent-sessions', whyAsked: 'Concurrent active video streams peak check' },
          { id: 'sql-win-rolling-7d-active-spend', whyAsked: 'Rolling subscription/engagement windows' },
          { id: 'de-sessionize', whyAsked: 'Playback session boundary detection' },
          { id: 'lst-sliding-window-max', whyAsked: 'Real-time sliding peak bitrate / latency window' },
        ],
        mocks: [
          { kind: 'quiz', slug: 'iceberg-lakehouse', label: 'Apache Iceberg Proctored Exam', mode: 'proctored' },
          { kind: 'quiz', slug: 'kafka', label: 'Kafka Streaming Exam', mode: 'proctored' },
        ],
        behavioralPrompts: [
          'Tell me about a time you disagreed strongly with a leadership decision and voiced candid feedback.',
        ],
      },
    ],
  },

  {
    id: 'snowflake-databricks',
    name: 'Snowflake & Databricks',
    shortTag: 'Storage Engines + SQL Internals + Lakehouse Certifications',
    badgeLetter: 'SD',
    gradient: 'from-[#06233d] via-[#0c4a6e] to-[#0284c7]',
    accentBg: 'bg-[#e0f2fe]',
    accentText: 'text-[#0369a1]',
    barSummary:
      'Targeted path for Snowflake, Databricks, and enterprise Cloud Data Platform roles—combining query internals, micro-partition pruning, Iceberg/Delta, and SnowPro Core (COF-C03) mastery.',
    signalWeights: [
      { label: 'Storage & Query Internals', pct: 35 },
      { label: 'SQL & PySpark Optimization', pct: 30 },
      { label: 'Data Governance & Sharing', pct: 20 },
      { label: 'DSA / Python Coding', pct: 15 },
    ],
    rounds: [
      { name: 'SQL & Coding Screen', duration: '60 min', focus: 'Window functions, CDC merge SQL, and clean Python algorithms.' },
      { name: 'Data Architecture & Internals', duration: '60 min', focus: 'Micro-partitions, clustering, Iceberg/Delta, caching, workload isolation.' },
      { name: 'Certification & Scenario Bar', duration: '60 min', focus: 'RBAC, Zero-Copy Cloning, Snowpipe Streaming, Cost FinOps.' },
    ],
    cultureTitle: 'Data Platform Engineering Signals',
    culturePrinciples: [
      'Always separate storage vs compute costs and explain pruning / shuffle reduction.',
      'Pair every pipeline design with governance (RBAC, masking, lineage, FinOps budgets).',
    ],
    roles: [
      {
        roleKey: 'snow-de',
        roleCategory: 'Data Engineer',
        roleTitle: 'Cloud Data Platform / Snowflake Engineer',
        targetLevel: 'Mid – Staff',
        estimatedWeeks: 5,
        summary: 'Complete SnowPro Core (COF-C03) 6,401-Q prep + Iceberg + PySpark + dbt + DuckDB SQL mastery.',
        interviewFormat: ['SQL & Python Coding', 'Warehouse Internals', 'Lakehouse HLD', 'COF-C03 Scenario Drills'],
        courseLessons: [
          { topicSlug: 'snowflake', lessonId: 'snowflake-lesson-1', title: 'Snowflake Architecture & Virtual Warehouses', courseLabel: 'Snowflake', focusTag: 'Core Engine' },
          { topicSlug: 'dbt', lessonId: 'dbt-lesson-1', title: 'dbt Incremental Models & Tests', courseLabel: 'dbt Core', focusTag: 'Transformations' },
          { topicSlug: 'iceberg-lakehouse', lessonId: 'iceberg-lakehouse-lesson-1', title: 'Apache Iceberg & Catalog Interop', courseLabel: 'Iceberg', focusTag: 'Open Lakehouse' },
          { topicSlug: 'system-design', lessonId: 'system-design-lesson-4', title: 'B-Trees vs LSM-Trees & Read Replicas', courseLabel: 'System Design', focusTag: 'Storage Engines' },
        ],
        dsaDays: [
          { lessonId: 'dsa-day-14', dayNumber: 14, title: 'Merge Sort & Quick Sort', pattern: 'External Partition Sorting' },
          { lessonId: 'dsa-day-44', dayNumber: 44, title: 'Fenwick / Range Metadata', pattern: 'Min-Max Zone Maps' },
        ],
        hldModules: [
          {
            id: 'sd-hld-platform',
            title: 'Design Multi-Tenant Cloud Data Warehouse & Governance Plane',
            scaleTarget: '100+ TB · Isolated Compute Fleets',
            prompt: 'Isolate BI vs ETL compute, avoid small-file metadata explosion, and enforce row/column masking across regions.',
            keyComponents: ['Separate Warehouses', 'Micro-Partition Clustering', 'Iceberg / External Volume', 'RBAC + Masking + Resource Monitors'],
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
          },
        ],
        problems: [
          { id: 'sql-win-dedup-cdc-stream', whyAsked: 'Snowflake Stream / MERGE CDC deduplication' },
          { id: 'sql-cte2-plan-tier-upgrades', whyAsked: 'Complex SaaS subscription state transitions' },
          { id: 'sql-adv-inventory-stockout-days', whyAsked: 'Warehouse analytical forecasting SQL' },
          { id: 'de-clean-int-column', whyAsked: 'Python ingestion type sanitization' },
        ],
        mocks: [
          { kind: 'cert', slug: 'snowflake-core-cof-c03', label: 'SnowPro Core (COF-C03) 6,401-Q Bank', mode: 'proctored' },
          { kind: 'cert', slug: 'databricks-de-associate', label: 'Databricks Data Engineer Simulator', mode: 'proctored' },
          { kind: 'quiz', slug: 'snowflake', label: 'Snowflake Track Quiz', mode: 'proctored' },
        ],
        behavioralPrompts: [
          'Walk through how you reduced cloud warehouse credit spend by 40%+ without hurting query SLAs.',
        ],
      },
    ],
  },

  {
    id: 'ai-labs',
    name: 'OpenAI & Anthropic',
    shortTag: 'AI Systems + Agents + Evals + Inference Latency',
    badgeLetter: 'AI',
    gradient: 'from-[#18181b] via-[#311042] to-[#7c3aed]',
    accentBg: 'bg-[#f3e8ff]',
    accentText: 'text-[#6d28d9]',
    barSummary:
      'Frontier AI labs test pragmatic systems coding (async queues, token rate limiters, concurrency), RAG & Agent evaluation harnesses, and low-latency LLM serving.',
    signalWeights: [
      { label: 'Python Systems & Concurrency', pct: 35 },
      { label: 'AI / Agent / RAG Architecture', pct: 35 },
      { label: 'Evals & Safety Guardrails', pct: 20 },
      { label: 'Mission & Judgment', pct: 10 },
    ],
    rounds: [
      { name: 'Practical Coding Screen', duration: '60 min', focus: 'Async workers, caching, trie/prefix search, or tokenizer/JSON repair.' },
      { name: 'AI Systems & Inference HLD', duration: '60 min', focus: 'KV-cache routing, batching, hybrid RAG, tool-execution sandboxes.' },
      { name: 'Applied Evals & Safety', duration: '45 min', focus: 'Deterministic + LLM-judge eval pyramids, prompt injection defense.' },
    ],
    cultureTitle: 'AI Engineering Signals',
    culturePrinciples: [
      'Always anchor LLM quality claims in reproducible eval datasets, not vibes.',
      'Design strict sandboxing, permission scopes, and timeouts around every agent tool call.',
    ],
    roles: [
      {
        roleKey: 'ailabs-eng',
        roleCategory: 'AI / ML Engineer',
        roleTitle: 'AI Systems & Applied ML Engineer',
        targetLevel: 'Mid – Staff',
        estimatedWeeks: 6,
        summary: 'Complete 24-lesson AI Engineering track (RAG, MCP Agents, QLoRA/vLLM, Evals) + Python systems coding.',
        interviewFormat: ['Python Systems Screen', 'Agent / RAG Design', 'Inference & Evals Deep Dive', 'Values Loop'],
        courseLessons: [
          { topicSlug: 'ai-engineering', lessonId: 'ai-engineering-lesson-6', title: 'Hybrid RAG + RRF Fusion (Project 2)', courseLabel: 'AI Engineering', focusTag: 'Retrieval' },
          { topicSlug: 'ai-engineering', lessonId: 'ai-engineering-lesson-12', title: 'MCP Tool Servers & Sandboxed Agents (Project 3)', courseLabel: 'AI Engineering', focusTag: 'Agents' },
          { topicSlug: 'ai-engineering', lessonId: 'ai-engineering-lesson-17', title: 'QLoRA Fine-Tuning & vLLM Continuous Batching (Project 4)', courseLabel: 'AI Engineering', focusTag: 'Inference' },
          { topicSlug: 'ai-engineering', lessonId: 'ai-engineering-lesson-22', title: 'Prompt Injection & PII Guardrails', courseLabel: 'AI Engineering', focusTag: 'Safety' },
          { topicSlug: 'rag-systems', lessonId: 'rag-systems-lesson-1', title: 'Chunking, Embeddings & Vector Search', courseLabel: 'RAG Systems', focusTag: 'Vector DB' },
        ],
        dsaDays: [
          { lessonId: 'dsa-day-23', dayNumber: 23, title: 'Trie Data Structure', pattern: 'BPE / Prefix Cache Matching' },
          { lessonId: 'dsa-day-35', dayNumber: 35, title: 'LRU Cache Design', pattern: 'KV-Cache Block Eviction' },
          { lessonId: 'dsa-day-53', dayNumber: 53, title: 'Topological Sort', pattern: 'Agent Tool DAG Execution' },
        ],
        hldModules: [
          {
            id: 'ai-hld-copilot',
            title: 'Design a Multi-Tenant Enterprise AI Agent & Eval Platform',
            scaleTarget: '10K+ req/min · Streaming SSE · 99.9% guardrailed',
            prompt: 'Orchestrate hybrid RAG, semantic caching, cheap-vs-frontier model routing, HITL tool approvals, and CI eval gates.',
            keyComponents: ['Guardrail & PII Proxy', 'Prefix-Aware Semantic Cache', 'Model Router', 'Sandboxed MCP Runner', 'LLM-as-a-Judge Pipeline'],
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
          },
        ],
        problems: [
          { id: 'map-lru-cache', whyAsked: 'Prompt prefix / KV-cache eviction policy' },
          { id: 'str-decode-string', whyAsked: 'Structured token/output parsing' },
          { id: 'map-top-k-frequent', whyAsked: 'Top-K reranking & BM25 scoring' },
          { id: 'de-sessionize', whyAsked: 'Conversation turn compaction & windowing' },
        ],
        mocks: [
          { kind: 'quiz', slug: 'ai-engineering', label: 'AI Engineering Proctored Exam', mode: 'proctored' },
          { kind: 'quiz', slug: 'ai-agents', label: 'AI Agents & MCP Quiz', mode: 'proctored' },
          { kind: 'quiz', slug: 'mlops', label: 'MLOps & Serving Quiz', mode: 'practice' },
        ],
        behavioralPrompts: [
          'Tell me about a time you caught a subtle evaluation flaw where accuracy looked high on paper but failed users.',
        ],
      },
    ],
  },
];

export function getCompanyById(id?: string): CompanyBlueprint {
  return COMPANY_BLUEPRINTS.find((c) => c.id === id) ?? COMPANY_BLUEPRINTS[0];
}
