import type { TestCase } from '../data/problems';
import { PROJECT_CATEGORY_MAPPINGS, type ProjectCategoryMapping } from '../data/projectCategoryMap';
import type { SqlTestCase } from './sqlRunner';

export interface ProjectIdeaItem {
  id: string;
  t: string; // title
  c: number; // category index (0-19)
  tp: string; // topic
  d: 'B' | 'I' | 'A'; // Beginner | Intermediate | Advanced
  h: number; // estimated hours
  p: string; // problem statement
  l: string; // what you learn
  s: string[]; // stack
  m: string[]; // 3 milestones
  xyz: string; // Google XYZ resume bullet
}

export interface ProjectIdeasDataset {
  version: number;
  total: number;
  categories: string[];
  projects: ProjectIdeaItem[];
}

export interface ProjectProgressState {
  savedIds: string[];
  completedIds: string[];
  milestoneChecks: Record<string, boolean[]>;
  githubUrls: Record<string, string>;
  sandboxPassedIds: string[];
}

export type SandboxMode = 'python' | 'javascript' | 'sql';

export interface ManagerAssignmentBrief {
  managerRole: string;
  teamName: string;
  priorityBadge: string;
  ticketMemo: string;
  businessContext: string;
  managerExpectations: Array<{
    title: string;
    detail: string;
  }>;
  edgeCasesToGuard: string[];
  prReviewCriteria: string[];
}

export interface EnrichedProjectSpec {
  id: string;
  title: string;
  categoryIndex: number;
  categoryName: string;
  topic: string;
  difficultyLabel: 'Beginner' | 'Intermediate' | 'Advanced';
  hours: number;
  stack: string[];
  mapping?: ProjectCategoryMapping;
  problemStatement: string;
  managerBrief: ManagerAssignmentBrief;
  whatToExpect: {
    deliverables: string[];
    sampleInput: string;
    expectedOutput: string;
    acceptanceCriteria: string[];
  };
  knowledgeRequired: {
    prerequisites: string[];
    coreConcepts: Array<{ title: string; summary: string; pitfall: string }>;
    selfCheckQuestion: {
      prompt: string;
      options: string[];
      correctIndex: number;
      explanation: string;
    };
  };
  suggestedPlan: Array<{
    phase: string;
    action: string;
    detail: string;
  }>;
  defaultMode: SandboxMode;
  pythonSandbox: {
    fn: string;
    starterCode: string;
    solutionHint: string;
    tests: TestCase[];
  };
  jsSandbox: {
    fn: string;
    starterCode: string;
    solutionHint: string;
    tests: TestCase[];
  };
  sqlSandbox: {
    starterSql: string;
    tests: SqlTestCase[];
  };
  milestones: string[];
  xyzBullet: string;
  githubSearchUrl: string;
  githubTemplateReadme: string;
}

let cachedDataset: ProjectIdeasDataset | null = null;
let inflightLoad: Promise<ProjectIdeasDataset> | null = null;

export async function loadProjectIdeasDataset(): Promise<ProjectIdeasDataset> {
  if (cachedDataset) return cachedDataset;
  if (!inflightLoad) {
    inflightLoad = fetch('/data/project-ideas-20k.json')
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<ProjectIdeasDataset>;
      })
      .then((json) => {
        cachedDataset = json;
        return json;
      })
      .catch((err) => {
        inflightLoad = null;
        throw err;
      });
  }
  return inflightLoad;
}

export function getCachedProjectDataset(): ProjectIdeasDataset | null {
  return cachedDataset;
}

export function projectProgressKey(userId?: string | null): string {
  return `tj:project-ideas-progress:v1:${userId || 'guest'}`;
}

export function loadProjectProgress(userId?: string | null): ProjectProgressState {
  if (typeof window === 'undefined') {
    return { savedIds: [], completedIds: [], milestoneChecks: {}, githubUrls: {}, sandboxPassedIds: [] };
  }
  try {
    const raw = localStorage.getItem(projectProgressKey(userId));
    if (!raw) {
      return { savedIds: [], completedIds: [], milestoneChecks: {}, githubUrls: {}, sandboxPassedIds: [] };
    }
    const p = JSON.parse(raw) as Partial<ProjectProgressState>;
    return {
      savedIds: Array.isArray(p.savedIds) ? p.savedIds : [],
      completedIds: Array.isArray(p.completedIds) ? p.completedIds : [],
      milestoneChecks: p.milestoneChecks && typeof p.milestoneChecks === 'object' ? p.milestoneChecks : {},
      githubUrls: p.githubUrls && typeof p.githubUrls === 'object' ? p.githubUrls : {},
      sandboxPassedIds: Array.isArray(p.sandboxPassedIds) ? p.sandboxPassedIds : [],
    };
  } catch {
    return { savedIds: [], completedIds: [], milestoneChecks: {}, githubUrls: {}, sandboxPassedIds: [] };
  }
}

export function saveProjectProgress(state: ProjectProgressState, userId?: string | null): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(projectProgressKey(userId), JSON.stringify(state));
  } catch {
    // ignore storage quota
  }
}

export function projectDiffLabel(d: 'B' | 'I' | 'A'): 'Beginner' | 'Intermediate' | 'Advanced' {
  if (d === 'B') return 'Beginner';
  if (d === 'A') return 'Advanced';
  return 'Intermediate';
}

export function projectDiffBadgeClass(d: 'B' | 'I' | 'A'): string {
  if (d === 'B') return 'bg-[#e8f5e9] text-[#248a3d]';
  if (d === 'A') return 'bg-[#ffe8ed] text-[#d91b42]';
  return 'bg-[#e8f1fd] text-[#0071e3]';
}

export function normalizeGitHubRepoUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (/^https?:\/\/(www\.)?github\.com\/[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+(\/.*)?$/i.test(trimmed)) {
    return trimmed;
  }
  return null;
}

interface CategoryKnowledgeTemplate {
  prerequisites: string[];
  concepts: Array<{ title: string; summary: string; pitfall: string }>;
  defaultMode: SandboxMode;
  quiz: {
    prompt: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  };
}

const CATEGORY_KNOWLEDGE: Record<number, CategoryKnowledgeTemplate> = {
  0: {
    prerequisites: ['Asymptotic Big-O time & memory analysis', 'Hash maps, heaps, trees & graph traversal', 'Edge-case invariants (empty input, duplicates, bounds)'],
    defaultMode: 'python',
    concepts: [
      { title: 'Deterministic Indexing & Pruning', summary: 'Pre-index or maintain ordered structures (Tries, Heaps, Segment Trees) so lookups stay sub-linear under scale.', pitfall: 'Falling back to O(N) scans inside hot request loops collapses p95 latency.' },
      { title: 'Bounded Memory & Top-K Selection', summary: 'Keep only K highest-scoring items via a min-heap rather than sorting entire datasets per query.', pitfall: 'Sorting full matches on every keystroke wastes O(N log N) work.' },
      { title: 'Benchmark Verification', summary: 'Validate correctness on empty, single-element, duplicate, and worst-case adversarial inputs before timing.', pitfall: 'Testing only happy-path examples masks off-by-one boundary bugs.' },
    ],
    quiz: {
      prompt: 'When returning top K ranked items from N candidate matches, which structure gives optimal O(N log K) scaling?',
      options: ['Full quicksort on all N candidates', 'Size-bounded Min-Heap of capacity K', 'Nested linear pass K times without caching'],
      correctIndex: 1,
      explanation: 'A min-heap of size K discards items smaller than the root in O(log K), avoiding full O(N log N) sorting.',
    },
  },
  1: {
    prerequisites: ['Python typing, async/await & Pydantic models', 'Structured logging, retries & idempotency keys', 'REST/RPC contract validation & pytest'],
    defaultMode: 'python',
    concepts: [
      { title: 'Clean Service Layer & Dependency Boundaries', summary: 'Isolate business logic from HTTP/CLI transport so core workflows are fast and unit-testable.', pitfall: 'Coupling ORM queries directly inside route handlers makes retries and testing brittle.' },
      { title: 'Idempotency & Safe Retries', summary: 'Attach deterministic idempotency keys and exponential backoff with jitter on transient failures.', pitfall: 'Retrying non-idempotent writes creates duplicate billing or state corruption.' },
      { title: 'Strict Input Schema Validation', summary: 'Validate payloads at ingress boundaries and fail fast with structured error codes.', pitfall: 'Silently coercing malformed inputs hides upstream data corruption until production.' },
    ],
    quiz: {
      prompt: 'Why should worker tasks and webhook endpoints enforce an idempotency key?',
      options: ['To bypass database transactions', 'To ensure retried deliveries apply the state transition at most once', 'To increase JSON payload size'],
      correctIndex: 1,
      explanation: 'Network timeouts trigger retries; idempotency keys guarantee repeated requests produce the exact same single state effect.',
    },
  },
  2: {
    prerequisites: ['TypeScript discriminated unions & strict typing', 'React state synchronization & memoization', 'Accessible UI states (loading, error, optimistic)'],
    defaultMode: 'javascript',
    concepts: [
      { title: 'Predictable State Machines', summary: 'Model UI flows as explicit states (`idle | loading | ready | error`) instead of overlapping booleans.', pitfall: 'Separate `isLoading` + `hasError` flags easily drift into impossible visual states.' },
      { title: 'Debounced / Batched Updates', summary: 'Debounce high-frequency interactions and cancel stale async fetches with `AbortController`.', pitfall: 'Out-of-order responses overwrite newer user selections if stale requests are not ignored.' },
      { title: 'Keyboard & Accessibility First', summary: 'Ensure focus management, Escape handling, and ARIA labels are baked into interactive controls.', pitfall: 'Div-only click handlers break keyboard navigation and automated accessibility checks.' },
    ],
    quiz: {
      prompt: 'What prevents an older slow API response from overwriting newer search results in React?',
      options: ['Adding more CSS animations', 'Using AbortController or ignoring stale request IDs in effect cleanup', 'Disabling strict TypeScript checks'],
      correctIndex: 1,
      explanation: 'Aborting superseded fetches or checking a stale flag in effect cleanup prevents race conditions.',
    },
  },
  6: {
    prerequisites: ['Relational joins, CTEs & indexing basics', 'Window functions (RANK, DENSE_RANK, LAG, ROWS BETWEEN)', 'NULL handling & grain correctness'],
    defaultMode: 'sql',
    concepts: [
      { title: 'Grain Preservation Before Joining', summary: 'Aggregate or deduplicate child tables in a CTE before joining to avoid accidental fan-out multiplication.', pitfall: 'Joining 1-to-many tables before SUM() silently inflates metrics.' },
      { title: 'Explicit Window Frames', summary: 'Use `ROWS BETWEEN` vs `RANGE BETWEEN` deliberately for rolling metrics and tie-safe ranking.', pitfall: 'Forgetting `ORDER BY` or relying on implicit `RANGE` causes unexpected tie sums.' },
      { title: 'Null-Safe Comparisons & Division', summary: 'Guard denominators with `NULLIF(denom, 0)` and normalize missing metrics cleanly with `COALESCE`.', pitfall: 'A single zero row crashes the whole batch query with division-by-zero.' },
    ],
    quiz: {
      prompt: 'Which window function assigns consecutive ranks (`1, 2, 2, 3`) without gaps when ties occur?',
      options: ['ROW_NUMBER()', 'RANK()', 'DENSE_RANK()'],
      correctIndex: 2,
      explanation: 'DENSE_RANK() keeps consecutive rank numbers without skipping after tied rows.',
    },
  },
  7: {
    prerequisites: ['Snowflake Virtual Warehouse sizing & compute vs storage', 'Micro-partitions, clustering keys & query pruning', 'Zero-copy cloning, Time Travel & Snowpipe'],
    defaultMode: 'sql',
    concepts: [
      { title: 'Partition Pruning & Clustering', summary: 'Filter on natural ingestion timestamps or define clustering keys on high-cardinality filter columns.', pitfall: 'Wrapping indexed/partition columns in functions prevents micro-partition pruning.' },
      { title: 'Warehouse Right-Sizing & Auto-Scale', summary: 'Scale UP for memory spill / complex joins; scale OUT (multi-cluster) for high user concurrency.', pitfall: 'Scaling out does not fix local SSD spill on a single heavy analytical query.' },
      { title: 'Incremental MERGE & Medallion Layers', summary: 'Stage raw JSON cleanly into Bronze, type/deduplicate into Silver, and serve Gold aggregates.', pitfall: 'Re-scanning full historical raw tables every hour drives avoidable warehouse credit burn.' },
    ],
    quiz: {
      prompt: 'A single complex Snowflake query shows heavy bytes spilled to remote storage. What is the direct fix?',
      options: ['Enable multi-cluster scale-out mode', 'Scale UP the Virtual Warehouse size (e.g., Medium -> Large)', 'Disable result cache'],
      correctIndex: 1,
      explanation: 'Scaling UP provides larger memory and local SSD per node to eliminate spilling on an individual heavy query.',
    },
  },
  8: {
    prerequisites: ['Idempotent ETL/ELT batch & streaming semantics', 'Partitioning, watermarks & late-arriving events', 'Schema evolution & data quality assertions'],
    defaultMode: 'sql',
    concepts: [
      { title: 'At-Least-Once + Idempotent Sinks', summary: 'Combine Kafka offsets / checkpoint logs with deterministic `MERGE` upserts downstream.', pitfall: 'Blind `APPEND` sinks duplicate rows whenever a Spark or Kafka worker restarts.' },
      { title: 'Watermarks & Event-Time Windows', summary: 'Aggregate by event timestamp rather than processing time to keep metrics accurate during backfills.', pitfall: 'Processing-time grouping corrupts hourly dashboards after upstream delays.' },
      { title: 'Data Contracts & Quarantine (DLQ)', summary: 'Route malformed schema records to a Dead Letter Queue instead of halting or polluting downstream Gold tables.', pitfall: 'Dropping bad records silently masks broken producer deployments.' },
    ],
    quiz: {
      prompt: 'Why should distributed ingestion pipelines separate `event_time` from `ingested_at`?',
      options: ['To compress JSON keys', 'So historical backfills and delayed messages land in accurate business windows', 'To skip partitioning'],
      correctIndex: 1,
      explanation: 'Event-time windowing guarantees metrics reflect when events happened even if pipelines lag or replay.',
    },
  },
  9: {
    prerequisites: ['Chunking, embeddings & hybrid dense+BM25 search', 'Structured JSON tool calling & prompt injection guards', 'Groundedness & latency/token evaluation harnesses'],
    defaultMode: 'python',
    concepts: [
      { title: 'Hybrid Retrieval + Reciprocal Rank Fusion', summary: 'Combine semantic vector search with exact keyword BM25 so both synonyms and IDs/acronyms match.', pitfall: 'Dense vectors alone miss exact error codes, SKUs, and version numbers.' },
      { title: 'Deterministic Output Contracts', summary: 'Enforce strict schema parsing and verify every cited chunk ID exists in retrieved context.', pitfall: 'Unchecked free-text LLM outputs break downstream automations.' },
      { title: 'Offline Eval Suite Before Shipping', summary: 'Measure Precision@K, citation faithfulness, and cost/latency budgets on golden Q&A sets.', pitfall: 'Eyeballing 3 sample prompts gives zero regression confidence after prompt edits.' },
    ],
    quiz: {
      prompt: 'What solves exact part-number or acronym misses in pure vector similarity search?',
      options: ['Increasing temperature to 1.5', 'Hybrid Retrieval combining BM25 lexical search with vector embeddings via RRF', 'Removing chunk overlap'],
      correctIndex: 1,
      explanation: 'Hybrid retrieval pairs BM25 exact keyword matching with semantic vectors for highest recall.',
    },
  },
};

function getTemplateForCategory(categoryIndex: number, stack: string[]): CategoryKnowledgeTemplate {
  if (CATEGORY_KNOWLEDGE[categoryIndex]) {
    return CATEGORY_KNOWLEDGE[categoryIndex];
  }
  const lower = stack.join(' ').toLowerCase();
  const mode: SandboxMode =
    lower.includes('sql') || lower.includes('duckdb') || lower.includes('snowflake')
      ? 'sql'
      : lower.includes('react') || lower.includes('typescript') || lower.includes('javascript')
        ? 'javascript'
        : 'python';

  return {
    prerequisites: [
      `Core proficiency in ${stack.slice(0, 3).join(', ') || 'system design & clean architecture'}`,
      'Modular interfaces, error handling & automated verification suites',
      'Observability, boundary latency/throughput targets & clean documentation',
    ],
    defaultMode: mode,
    concepts: [
      {
        title: 'Clear Interface & Data Contract First',
        summary: 'Define explicit input/output schemas and invariants before writing implementation logic.',
        pitfall: 'Ad-hoc untyped payloads lead to subtle integration regressions.',
      },
      {
        title: 'Resilience, Latency & Failure Modes',
        summary: 'Design explicit bounds for memory, timeouts, concurrency limits, and graceful fallbacks.',
        pitfall: 'Ignoring backpressure or unbounded queues causes cascading outages under burst traffic.',
      },
      {
        title: 'Verification & Measurable Proof',
        summary: 'Prove correctness with deterministic unit tests + benchmark numbers ready for GitHub READMEs.',
        pitfall: 'Shipping without reproducible test cases makes portfolio claims unverifiable.',
      },
    ],
    quiz: {
      prompt: 'What is the highest-leverage first step before implementing a complex engineering module?',
      options: [
        'Skip tests until final deployment',
        'Define clear input/output contracts, failure boundaries & verification checks upfront',
        'Hardcode production credentials in source code',
      ],
      correctIndex: 1,
      explanation: 'Locking clear schemas, edge-case bounds, and verification criteria early prevents rework.',
    },
  };
}

const TEAM_PERSONA_BY_CATEGORY: Record<number, { managerRole: string; teamName: string; slaFocus: string }> = {
  0: { managerRole: 'Staff Algorithms Manager', teamName: 'Core Search & Ranking', slaFocus: 'sub-millisecond algorithmic lookup & predictable worst-case bounds' },
  1: { managerRole: 'Backend Platform Manager', teamName: 'Core API & Workers', slaFocus: 'idempotent APIs, tenant isolation, clean retries & fast migrations' },
  2: { managerRole: 'Frontend Architecture Lead', teamName: 'Product UI & Experience', slaFocus: 'accessible responsive UI, abort-safe fetches & zero layout jank' },
  3: { managerRole: 'Principal JVM Engineering Manager', teamName: 'Enterprise Services', slaFocus: 'thread-safe concurrency, bounded connection pools & resilient circuit breakers' },
  4: { managerRole: 'Systems Infrastructure Lead', teamName: 'Low-Latency Storage & Runtime', slaFocus: 'zero-copy memory efficiency, safe error handling & deterministic latency' },
  5: { managerRole: 'Cloud Runtime Manager', teamName: 'Distributed Microservices', slaFocus: 'context deadline propagation, graceful shutdowns & backpressure control' },
  6: { managerRole: 'Analytics Engineering Manager', teamName: 'Metrics & Decision Science', slaFocus: 'grain-accurate joins, null-safe SQL & tie-deterministic window frames' },
  7: { managerRole: 'Head of Cloud Data Platform', teamName: 'Snowflake & Warehousing', slaFocus: 'micro-partition pruning, zero spill warehouses & audit-ready governance' },
  8: { managerRole: 'Director of Data Infrastructure', teamName: 'Streaming & Lakehouse ELT', slaFocus: 'exactly-once downstream merges, event-time watermarks & schema contracts' },
  9: { managerRole: 'Applied AI Engineering Manager', teamName: 'LLM Agents & Hybrid RAG', slaFocus: 'grounded citations, structured tool schemas & offline eval regressions' },
  10: { managerRole: 'MLOps Platform Lead', teamName: 'Model Training & Serving', slaFocus: 'reproducible feature stores, drift alerting & low-latency inference' },
  11: { managerRole: 'Principal Distributed Systems Architect', teamName: 'Global Reliability & Scale', slaFocus: 'partition tolerance, multi-region failover & explicit capacity budgets' },
  12: { managerRole: 'Senior Engineering Manager', teamName: 'Clean Domain Modeling', slaFocus: 'SOLID extensible abstractions, concurrency locks & unit-tested invariants' },
  13: { managerRole: 'DevOps & SRE Manager', teamName: 'Cloud Infrastructure & IaC', slaFocus: 'least-privilege IAM, zero-downtime rollouts & reproducible Terraform modules' },
  14: { managerRole: 'AppSec Engineering Lead', teamName: 'Security & Trust', slaFocus: 'constant-time verification, strict input validation & tamper-evident audit trails' },
  15: { managerRole: 'Storage Engine Tech Lead', teamName: 'Databases & Internals', slaFocus: 'crash-safe WAL durability, bounded compaction & indexed point lookups' },
  16: { managerRole: 'SaaS Product Engineering Manager', teamName: 'Full-Stack Applications', slaFocus: 'end-to-end type safety, secure auth boundaries & production observability' },
  17: { managerRole: 'Edge & Mobile Engineering Lead', teamName: 'Offline-First Clients', slaFocus: 'optimistic sync queues, battery/bandwidth discipline & conflict resolution' },
  18: { managerRole: 'Developer Experience Manager', teamName: 'Tooling, Compilers & CI', slaFocus: 'accurate diagnostics, fast incremental scans & clean CLI ergonomics' },
  19: { managerRole: 'Fintech Core Ledger Manager', teamName: 'Payments & Risk Systems', slaFocus: 'double-entry accuracy, strict idempotency & zero silent rounding errors' },
};

export function buildManagerBrief(params: {
  title: string;
  categoryIndex: number;
  categoryName: string;
  topic: string;
  difficultyLabel: string;
  hours: number;
  stack: string[];
  coreProblem: string;
  learnedSkill: string;
  milestones: string[];
}): ManagerAssignmentBrief {
  const persona = TEAM_PERSONA_BY_CATEGORY[params.categoryIndex] ?? {
    managerRole: 'Engineering Manager',
    teamName: params.categoryName,
    slaFocus: 'clean architecture, reliability & automated verification',
  };
  const stackStr = params.stack.join(' + ') || params.categoryName;
  const priorityBadge =
    params.difficultyLabel === 'Advanced'
      ? 'P0 · Staff-Track Deliverable'
      : params.difficultyLabel === 'Intermediate'
        ? 'P1 · Core Sprint Ownership'
        : 'P2 · Onboarding Production Ticket';

  return {
    managerRole: persona.managerRole,
    teamName: `${persona.teamName} Team`,
    priorityBadge,
    ticketMemo: `"Hi — I’m assigning '${params.title}' directly to you this sprint (~${params.hours}h scope). Customers and downstream teams are running into scaling and reliability gaps around ${params.topic.toLowerCase()}. Treat this as a production ownership ticket: own the design end-to-end in ${stackStr}, protect every boundary condition, and attach clean verification proof before opening your PR for review."`,
    businessContext: params.coreProblem,
    managerExpectations: [
      {
        title: `1. Own ${params.topic} Architecture & Contracts`,
        detail: `Do not hardcode one-off logic. Define explicit input/output schemas, typed errors, and modular boundaries targeting ${persona.slaFocus}.`,
      },
      {
        title: `2. Prove Production Behavior in ${stackStr}`,
        detail: params.milestones[1] || `Deliver clean, readable ${stackStr} code that solves the core workflow deterministically.`,
      },
      {
        title: '3. Guard Edge Cases Without Silent Failures',
        detail: `Ensure empty payloads, zero/negative limits, duplicate submissions, and tie-breaking produce predictable, documented behavior — never unhandled exceptions or corrupted state.`,
      },
      {
        title: '4. Ship Tests, Benchmarks & Clear Documentation',
        detail: `Your manager expects automated verification cases plus concise architecture notes explaining tradeoffs and how you mastered ${params.learnedSkill.toLowerCase()}.`,
      },
    ],
    edgeCasesToGuard: [
      'Empty datasets, null/missing optional fields, or degenerate threshold values (`0`, empty arrays)',
      'Deterministic ordering on exact score/metric ties so repeated runs always match bit-for-bit',
      'Input validation failures must return explicit structured status instead of crashing silently',
    ],
    prReviewCriteria: [
      `Verification passes deterministically across happy paths AND boundary edge cases (${params.milestones[0] || 'schema verified'})`,
      `Code is cleanly modularized in ${stackStr} with zero dead code or magic numbers`,
      `README / commit summary clearly explains architecture decisions, measured results, and tradeoffs`,
    ],
  };
}

export function buildCourseManagerBrief(params: {
  title: string;
  tier: string;
  subtitle: string;
  problemStatement: string;
  architectureStack: string[];
  deliverablesCount: number;
}): ManagerAssignmentBrief {
  return buildManagerBrief({
    title: params.title,
    categoryIndex: 1,
    categoryName: params.subtitle,
    topic: params.subtitle,
    difficultyLabel: params.tier.includes('Beginner') ? 'Beginner' : params.tier.includes('Advanced') || params.tier.includes('Capstone') ? 'Advanced' : 'Intermediate',
    hours: params.deliverablesCount * 4,
    stack: params.architectureStack,
    coreProblem: params.problemStatement,
    learnedSkill: `${params.architectureStack.slice(0, 3).join(', ')} production patterns`,
    milestones: [
      `Design modular architecture using ${params.architectureStack.slice(0, 3).join(' + ')}`,
      params.problemStatement,
      'Deliver verified test suite and clean repository README',
    ],
  });
}

export function buildProjectBlueprint(
  proj: ProjectIdeaItem,
  categoryName: string,
): EnrichedProjectSpec {
  const mapping = PROJECT_CATEGORY_MAPPINGS[proj.c];
  const tpl = getTemplateForCategory(proj.c, proj.s);
  const diffLabel = projectDiffLabel(proj.d);

  // Determine best sandbox starter tailored to this project's domain & topic
  const primaryStack = proj.s.join(' + ') || categoryName;
  const pythonStarter = `def solve_project(events, config=None):
    """
    ${proj.t}
    Topic: ${proj.tp} (${categoryName})
    Goal: Normalize, process & summarize input items deterministically
    Expected return: dict with 'processed', 'status', and 'summary'
    """
    config = config or {"min_score": 1}
    if not events:
        return {"processed": 0, "status": "empty", "summary": []}

    min_score = config.get("min_score", 1)
    # Filter valid records, normalize & rank descending by score
    valid = [e for e in events if isinstance(e, dict) and e.get("score", 0) >= min_score]
    ranked = sorted(valid, key=lambda x: (-x.get("score", 0), str(x.get("id", ""))))
    return {
        "processed": len(ranked),
        "status": "ok",
        "summary": [item.get("id") for item in ranked],
    }
`;

  const pythonTests: TestCase[] = [
    {
      input: [[{ id: 'item-b', score: 90 }, { id: 'item-a', score: 90 }, { id: 'low', score: 0 }], { min_score: 10 }],
      expected: { processed: 2, status: 'ok', summary: ['item-a', 'item-b'] },
    },
    {
      input: [[], { min_score: 5 }],
      expected: { processed: 0, status: 'empty', summary: [] },
    },
    {
      input: [[{ id: 'edge-1', score: 42 }], { min_score: 42 }],
      expected: { processed: 1, status: 'ok', summary: ['edge-1'] },
    },
  ];

  const jsStarter = `function solveProject(events, config = { minScore: 1 }) {
  /**
   * ${proj.t}
   * Topic: ${proj.tp}
   */
  if (!Array.isArray(events) || events.length === 0) {
    return { processed: 0, status: 'empty', summary: [] };
  }
  const minScore = (config && config.minScore) || 1;
  const ranked = events
    .filter((e) => e && typeof e.score === 'number' && e.score >= minScore)
    .sort((a, b) => (b.score - a.score) || String(a.id).localeCompare(String(b.id)));
  return {
    processed: ranked.length,
    status: 'ok',
    summary: ranked.map((x) => x.id),
  };
}
`;

  const jsTests: TestCase[] = [
    {
      input: [[{ id: 'item-b', score: 90 }, { id: 'item-a', score: 90 }, { id: 'low', score: 0 }], { minScore: 10 }],
      expected: { processed: 2, status: 'ok', summary: ['item-a', 'item-b'] },
    },
    {
      input: [[], { minScore: 5 }],
      expected: { processed: 0, status: 'empty', summary: [] },
    },
    {
      input: [[{ id: 'edge-1', score: 42 }], { minScore: 42 }],
      expected: { processed: 1, status: 'ok', summary: ['edge-1'] },
    },
  ];

  const sqlStarter = `-- ${proj.t}
-- Topic: ${proj.tp} (${categoryName})
-- Expected: Compute valid entity totals & assign dense rank descending
WITH clean_events AS (
  SELECT entity_id, SUM(metric_value) AS total_metric
  FROM project_events
  WHERE metric_value > 0
  GROUP BY entity_id
)
SELECT
  entity_id,
  total_metric,
  DENSE_RANK() OVER (ORDER BY total_metric DESC, entity_id ASC) AS rank_pos
FROM clean_events
ORDER BY rank_pos ASC, entity_id ASC;
`;

  const sqlTests: SqlTestCase[] = [
    {
      name: `${proj.tp} Verification Dataset`,
      tables: [
        {
          name: 'project_events',
          columns: [
            { name: 'entity_id', type: 'VARCHAR' },
            { name: 'metric_value', type: 'INTEGER' },
          ],
          rows: [
            ['alpha', 120],
            ['alpha', 30],
            ['beta', 150],
            ['invalid', 0],
            ['gamma', 80],
          ],
        },
      ],
      expectedColumns: ['entity_id', 'total_metric', 'rank_pos'],
      expectedRows: [
        ['alpha', 150, 1],
        ['beta', 150, 1],
        ['gamma', 80, 2],
      ],
    },
  ];

  const repoSearchQuery = `${proj.tp} ${proj.s[0] || ''} project example`.trim();
  const githubSearchUrl = `https://github.com/search?q=${encodeURIComponent(repoSearchQuery)}&type=repositories`;

  const githubTemplateReadme = `# ${proj.t}

> Built for **Tech Journal Project Studio** (${categoryName} · ${proj.tp} · ${diffLabel})

## Problem Statement
${proj.p}

## Stack & Concepts
- **Stack:** ${primaryStack}
- **Concepts:** ${proj.l}

## Build Milestones
${proj.m.map((step) => `- [x] ${step}`).join('\n')}

## Resume Impact Bullet
- ${proj.xyz}
`;

  const managerBrief = buildManagerBrief({
    title: proj.t,
    categoryIndex: proj.c,
    categoryName,
    topic: proj.tp,
    difficultyLabel: diffLabel,
    hours: proj.h,
    stack: proj.s,
    coreProblem: proj.p,
    learnedSkill: proj.l,
    milestones: proj.m,
  });

  return {
    id: proj.id,
    title: proj.t,
    categoryIndex: proj.c,
    categoryName,
    topic: proj.tp,
    difficultyLabel: diffLabel,
    hours: proj.h,
    stack: proj.s,
    mapping,
    problemStatement: proj.p,
    managerBrief,
    whatToExpect: {
      deliverables: [
        `Working ${primaryStack} implementation solving: ${proj.tp}`,
        'Deterministic handling of empty inputs, boundary thresholds, and tie-breaking',
        'Verified test output / benchmark metrics ready to showcase on GitHub & Resume',
      ],
      sampleInput:
        tpl.defaultMode === 'sql'
          ? `project_events(entity_id, metric_value): [('alpha', 120), ('alpha', 30), ('beta', 150), ('invalid', 0)]`
          : `events = [{'id': 'item-b', 'score': 90}, {'id': 'item-a', 'score': 90}, {'id': 'low', 'score': 0}], min_score = 10`,
      expectedOutput:
        tpl.defaultMode === 'sql'
          ? `[('alpha', 150, rank 1), ('beta', 150, rank 1), ('gamma', 80, rank 2)]`
          : `{ "processed": 2, "status": "ok", "summary": ["item-a", "item-b"] }`,
      acceptanceCriteria: [
        `Pass all 3 interactive verification cases in the Sandbox OR check off all ${proj.m.length} engineering milestones`,
        `Concepts mastered: ${proj.l}`,
        `Document architecture & tradeoffs cleanly before attaching your GitHub repository link`,
      ],
    },
    knowledgeRequired: {
      prerequisites: tpl.prerequisites,
      coreConcepts: tpl.concepts,
      selfCheckQuestion: tpl.quiz,
    },
    suggestedPlan: [
      {
        phase: 'Step 1 · Learn Prerequisites',
        action: 'Review Core Concepts & Matched Course Lessons',
        detail: `Study the Required Knowledge tab (${proj.l}) so you know the exact invariants before coding.`,
      },
      {
        phase: 'Step 2 · Prototype Logic',
        action: `Validate Core Engine in the Interactive ${tpl.defaultMode.toUpperCase()} Sandbox`,
        detail: 'Run the live workspace checks on edge cases, tie-breaking, and data validation right inside this window.',
      },
      {
        phase: 'Step 3 · Build Full Architecture',
        action: `Implement ${primaryStack} Service & Tests`,
        detail: proj.m[1] || proj.p,
      },
      {
        phase: 'Step 4 · Publish & Share GitHub',
        action: 'Commit Repo, Share GitHub Link & Export XYZ Resume Bullet',
        detail: 'Once solved, attach your GitHub repository URL, copy the generated README spec, and push directly to your Resume Studio.',
      },
    ],
    defaultMode: tpl.defaultMode,
    pythonSandbox: {
      fn: 'solve_project',
      starterCode: pythonStarter,
      solutionHint: 'Filter non-empty valid records >= min_score, sort by (-score, id), and return the summary contract.',
      tests: pythonTests,
    },
    jsSandbox: {
      fn: 'solveProject',
      starterCode: jsStarter,
      solutionHint: 'Filter records with score >= minScore, sort descending by score (tie-break by id), and return summary array.',
      tests: jsTests,
    },
    sqlSandbox: {
      starterSql: sqlStarter,
      tests: sqlTests,
    },
    milestones: proj.m,
    xyzBullet: proj.xyz,
    githubSearchUrl,
    githubTemplateReadme,
  };
}
