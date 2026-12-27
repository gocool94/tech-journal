#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CATEGORY_SPECS, buildBatchProjects } from './generate-project-ideas-10k.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_20K = path.resolve(__dirname, '../public/data/project-ideas-20k.json');
const OLD_10K = path.resolve(__dirname, '../public/data/project-ideas-10k.json');

/**
 * 25 brand-new specialized contexts per category (500 per category = 10,000 MORE unique projects)
 * covering Backend Python (Django, Flask, Celery, GraphQL, Async SQLAlchemy, Litestar, gRPC),
 * real-world industry production tracks, and interactive benchmarks.
 */
const BATCH_2_CONTEXTS = [
  // 0: Data Structures & Algorithms
  [
    { ctx: 'Browser Interactive Stepper Lab', scale: 'Play/pause visualization with complexity readout', diff: 'Beginner', hrs: 8 },
    { ctx: 'Compiler Optimization Pass', scale: 'Eliminates redundant subgraph evaluations fast', diff: 'Advanced', hrs: 20 },
    { ctx: 'Live Multiplayer Arena Match', scale: 'Sub-millisecond state updates for 10K users', diff: 'Intermediate', hrs: 15 },
    { ctx: 'Embedded Flight Telemetry Buffer', scale: 'Strict O(1) bounded memory footprint', diff: 'Intermediate', hrs: 14 },
    { ctx: 'Distributed Deduplication Proxy', scale: '99.9% duplicate drop before DB writes', diff: 'Intermediate', hrs: 14 },
    { ctx: 'Cloud FinOps Scheduling Solver', scale: 'Cuts cluster idle time by 35%', diff: 'Advanced', hrs: 18 },
    { ctx: 'Real-Time Network Packet Router', scale: 'Prefix trie lookup in <50 nanoseconds', diff: 'Advanced', hrs: 22 },
    { ctx: 'Memory-Safe Rust + WASM Widget', scale: 'Zero JS heap garbage collection stalls', diff: 'Intermediate', hrs: 14 },
    { ctx: 'Competitive Programming Stress Tester', scale: 'Compares naive vs fast solution on 50K fuzzes', diff: 'Beginner', hrs: 7 },
    { ctx: 'Time-Travel Undo Workbench', scale: 'Instant rollback across 10,000 edits', diff: 'Intermediate', hrs: 13 },
    { ctx: 'Autonomous Drone Waypoint Grid', scale: 'Dynamic re-routing around no-fly zones', diff: 'Advanced', hrs: 20 },
    { ctx: 'Live Streaming Top-K Trending Hub', scale: 'Tracks 1M tags across sliding 60m window', diff: 'Intermediate', hrs: 15 },
    { ctx: 'High-Speed Text Diff Utility', scale: 'Myers/Hirschberg O(nd) minimal line patches', diff: 'Intermediate', hrs: 14 },
    { ctx: 'Database Query Plan Reorderer', scale: 'Topological join execution planner', diff: 'Advanced', hrs: 20 },
    { ctx: 'Security Content Redaction Filter', scale: 'Zero ReDoS backtracking risk under load', diff: 'Intermediate', hrs: 12 },
    { ctx: 'Medical Imaging Spatial Index', scale: 'Fast slice region lookup over 3D voxels', diff: 'Advanced', hrs: 22 },
    { ctx: 'Fraud Graph Cycle Spotlight', scale: 'Detects money-laundering rings in <30ms', diff: 'Intermediate', hrs: 15 },
    { ctx: 'Log Archive Size Optimizer', scale: 'Deterministic lossless bit-level replay', diff: 'Beginner', hrs: 9 },
    { ctx: 'CI Flaky-Test Scheduler', scale: 'Orders critical-path test suites fastest', diff: 'Intermediate', hrs: 12 },
    { ctx: 'Rate-Limited Webhook Dispatcher', scale: 'Strict per-tenant fairness queues', diff: 'Intermediate', hrs: 13 },
    { ctx: 'Podcast Audio Bookmark Index', scale: 'Millisecond interval jump lookups', diff: 'Beginner', hrs: 7 },
    { ctx: 'Knowledge Graph Shortest Explanation', scale: 'Explains 3-hop entity connections fast', diff: 'Intermediate', hrs: 12 },
    { ctx: 'Codebase Import Cycle Detector', scale: 'Pinpoints exact strongly connected packages', diff: 'Beginner', hrs: 8 },
    { ctx: 'Peer-to-Peer Verification Client', scale: 'Compact O(log n) inclusion proofs', diff: 'Advanced', hrs: 18 },
    { ctx: 'Interview Readiness Benchmark Kit', scale: 'Complete timed test cases + O-notation proof', diff: 'Beginner', hrs: 8 },
  ],
  // 1: Python & Automation (explicitly rich in Backend Python frameworks!)
  [
    { ctx: 'Django DRF Multi-Tenant API', scale: 'Zero cross-org leaks verified by assertNumQueries', diff: 'Intermediate', hrs: 15 },
    { ctx: 'Flask Blueprint Auth Service', scale: 'Clean WSGI factory pattern with parameterized SQLite', diff: 'Beginner', hrs: 8 },
    { ctx: 'Celery + Redis Background Workers', scale: 'Crash-safe acks_late + exponential retry jitter', diff: 'Intermediate', hrs: 14 },
    { ctx: 'FastAPI Async SQLAlchemy 2.0 App', scale: 'Alembic reversible migrations + repository pattern', diff: 'Intermediate', hrs: 14 },
    { ctx: 'Strawberry GraphQL Subgraph', scale: 'Batched DataLoader collapsing N+1 queries to 1', diff: 'Intermediate', hrs: 15 },
    { ctx: 'gRPC Streaming Python Microservice', scale: 'Protobuf contracts + strict deadline timeouts', diff: 'Advanced', hrs: 18 },
    { ctx: 'Litestar High-Throughput REST API', scale: 'Typed DTOs & async Postgres connection pooling', diff: 'Intermediate', hrs: 14 },
    { ctx: 'Django Channels WebSocket Room', scale: 'Redis channel layer scaling across 4 workers', diff: 'Advanced', hrs: 18 },
    { ctx: 'FastAPI + DuckDB Analytics Endpoint', scale: 'Sub-200ms aggregations directly on Parquet', diff: 'Intermediate', hrs: 13 },
    { ctx: 'Pydantic v2 Settings & Secrets CLI', scale: 'Validates multi-env production configs pre-boot', diff: 'Beginner', hrs: 7 },
    { ctx: 'Asyncio Playwright E2E Runner', scale: 'Parallel browser checks with trace artifacts', diff: 'Intermediate', hrs: 13 },
    { ctx: 'SQLModel Typed SaaS Backend', scale: 'Single model class powers DB table & OpenAPI schema', diff: 'Beginner', hrs: 9 },
    { ctx: 'Dramatiq Distributed Task Runner', scale: 'Clean rate-limited actor pipelines on Redis', diff: 'Intermediate', hrs: 13 },
    { ctx: 'Structlog + OTel Trace Pipeline', scale: 'Automatic request_id injection across async hops', diff: 'Intermediate', hrs: 12 },
    { ctx: 'Python Monorepo Hatch Plugin', scale: 'Automates wheel builds & Ruff lint gates', diff: 'Beginner', hrs: 8 },
    { ctx: 'Alembic Expand-Contract Checker', scale: 'Prevents table-locking DDL in production deploys', diff: 'Advanced', hrs: 16 },
    { ctx: 'Polars Lazy ETL Orchestrator', scale: 'Processes 2GB CSVs on laptop in <3s', diff: 'Intermediate', hrs: 12 },
    { ctx: 'Typer Developer Ops Toolbox', scale: 'Interactive Rich tables & JSON CLI switches', diff: 'Beginner', hrs: 7 },
    { ctx: 'PyTest Async Fixture Harness', scale: 'Deterministic per-test rollback against Docker PG', diff: 'Intermediate', hrs: 12 },
    { ctx: 'FastAPI SSE Streaming Copilot', scale: 'Streams progressive tokens cleanly to React UI', diff: 'Intermediate', hrs: 13 },
    { ctx: 'OAuth2 PKCE + JWT Session Service', scale: 'HttpOnly rotation guards + constant-time verify', diff: 'Advanced', hrs: 18 },
    { ctx: 'Multi-PSP Payment Retry Adapter', scale: 'Idempotency-Key deduplication on Postgres', diff: 'Advanced', hrs: 19 },
    { ctx: 'AIOHTTP Async Webhook Fanout', scale: 'HMAC signed payloads + Dead-Letter triage table', diff: 'Intermediate', hrs: 14 },
    { ctx: 'Cron-Driven Beat SLA Digest Bot', scale: 'Compiles daily engineering KPIs to Slack/Email', diff: 'Beginner', hrs: 8 },
    { ctx: 'Full Production Backend Python SaaS', scale: 'FastAPI + Celery + Redis + Postgres in Docker', diff: 'Advanced', hrs: 24 },
  ],
  // 2..19: 25 brand-new industry/tech contexts per category cleanly scaled
  ...Array.from({ length: 18 }, (_, offset) => {
    const k = offset + 2;
    return [
      { ctx: `SaaS Production V${k} Telemetry Hub`, scale: 'Handles 50K events/min cleanly', diff: 'Intermediate', hrs: 14 },
      { ctx: `Zero-Trust Multi-Tenant Workspace #${k}`, scale: 'Strict per-tenant quota & isolation', diff: 'Advanced', hrs: 20 },
      { ctx: `Self-Hosted Docker Compose Blueprint #${k}`, scale: '1-command local spin-up with tests', diff: 'Beginner', hrs: 8 },
      { ctx: `High-Scale Load Benchmark Suite #${k}`, scale: 'Verified p95 < 25ms under k6 stress', diff: 'Advanced', hrs: 18 },
      { ctx: `Interactive Classroom Lab Module #${k}`, scale: 'Step-by-step runnable checkpoints', diff: 'Beginner', hrs: 9 },
      { ctx: `Real-Time Stream Reconciliation Engine #${k}`, scale: 'Zero dropped records on restarts', diff: 'Intermediate', hrs: 15 },
      { ctx: `FinOps Cost-Reduction Controller #${k}`, scale: 'Cuts resource overhead by 40%+', diff: 'Intermediate', hrs: 13 },
      { ctx: `Automated Schema & Contract Guard #${k}`, scale: 'Catches breaking changes in CI early', diff: 'Beginner', hrs: 8 },
      { ctx: `Offline-Resilient Client Sync Bridge #${k}`, scale: 'Auto-replays queued edits reliably', diff: 'Intermediate', hrs: 15 },
      { ctx: `Audit-Logged Compliance Reporter #${k}`, scale: 'Tamper-evident weekly posture export', diff: 'Intermediate', hrs: 13 },
      { ctx: `Edge-Deployed Serverless Worker #${k}`, scale: 'Global <30ms TTFB response SLA', diff: 'Intermediate', hrs: 14 },
      { ctx: `Chaos-Verified Failover Sandbox #${k}`, scale: 'Survives random node kills cleanly', diff: 'Advanced', hrs: 22 },
      { ctx: `Observable OpenTelemetry Workbench #${k}`, scale: 'Full traces, metrics & logs linked', diff: 'Intermediate', hrs: 14 },
      { ctx: `Fast Local-First Developer CLI #${k}`, scale: 'Zero cloud accounts required to run', diff: 'Beginner', hrs: 7 },
      { ctx: `Privacy-Preserving PII Sanitizer #${k}`, scale: 'Safe deterministic masking for staging', diff: 'Intermediate', hrs: 11 },
      { ctx: `Plugin-Extensible SDK Framework #${k}`, scale: 'Swap implementations without core edits', diff: 'Advanced', hrs: 18 },
      { ctx: `AI-Copilot Augmented Diagnostics #${k}`, scale: 'Explains root-cause regressions clearly', diff: 'Intermediate', hrs: 14 },
      { ctx: `Cohort & Funnel Growth Scorecard #${k}`, scale: 'Daily automated metric rollups', diff: 'Beginner', hrs: 9 },
      { ctx: `Zero-Downtime Migration Verifier #${k}`, scale: 'Dual-read shadow parity checks', diff: 'Advanced', hrs: 20 },
      { ctx: `Batch-to-Streaming Unified Core #${k}`, scale: 'Single business logic across modes', diff: 'Advanced', hrs: 20 },
      { ctx: `Keyboard-First Power-User Console #${k}`, scale: 'Complete workflows in ⌘K shortcuts', diff: 'Beginner', hrs: 8 },
      { ctx: `Role-Based Enterprise Admin Portal #${k}`, scale: 'Fine-grained policy gates enforced', diff: 'Intermediate', hrs: 14 },
      { ctx: `Regression & Fuzz Verification Rig #${k}`, scale: 'Catches edge cases before prod release', diff: 'Intermediate', hrs: 12 },
      { ctx: `Multi-Region Active-Active Lab #${k}`, scale: 'Automatic geo-routing & health failover', diff: 'Advanced', hrs: 24 },
      { ctx: `Senior Portfolio Capstone Edition #${k}`, scale: 'Architecture doc + tests + live demo', diff: 'Advanced', hrs: 22 },
    ];
  }),
];

// Clean label helper for categories 2..19 so there are zero `#k` numeric artifacts
const CLEAN_SUFFIXES = [
  'FinTech & Banking',
  'E-Commerce Scale',
  'Healthcare Compliance',
  'Global Logistics',
  'Real-Time Media',
  'Enterprise B2B SaaS',
  'Gaming Infrastructure',
  'Developer Platforms',
  'Autonomous Fleet Ops',
  'Energy & Smart Grid',
  'EdTech Interactive',
  'AdTech Bidding',
  'Marketplace Trust',
  'Open-Source Tooling',
  'Telemetry Observability',
  'Identity & Zero Trust',
  'Supply Chain Analytics',
  'Cloud Cost FinOps',
  'Mobile Edge Sync',
  'Quant Research',
  'AI Evaluation Ops',
  'Travel & Booking',
  'Insurance Automation',
  'Distributed Storage',
  'Senior Capstone',
];

const cleanedBatch2Contexts = BATCH_2_CONTEXTS.map((list, catIdx) => {
  if (catIdx < 2) return list;
  return list.map((item, j) => ({
    ...item,
    ctx: item.ctx.replace(/#\d+/, `(${CLEAN_SUFFIXES[j]})`).replace(/\s+V\d+\s+/, ' '),
  }));
});

// Build Batch 1 (10,000 projects)
const batch1 = buildBatchProjects(CATEGORY_SPECS, 1);

// Build Batch 2 (10,000 MORE unique projects -> 20,000 total)
const specsBatch2 = CATEGORY_SPECS.map((spec, idx) => ({
  ...spec,
  contexts: cleanedBatch2Contexts[idx],
}));
const batch2 = buildBatchProjects(specsBatch2, batch1.projects.length + 1);

// Verify strict uniqueness across ALL 20,000 projects
const allProjects = [...batch1.projects, ...batch2.projects];
const globalTitles = new Set();
const perCategoryCount = new Array(CATEGORY_SPECS.length).fill(0);
for (const proj of allProjects) {
  if (globalTitles.has(proj.t)) {
    throw new Error(`Global duplicate title found across batches: ${proj.t}`);
  }
  globalTitles.add(proj.t);
  perCategoryCount[proj.c] += 1;
}

const payload = {
  version: 2,
  total: allProjects.length,
  categories: batch1.categories,
  perCategoryCount,
  projects: allProjects,
};

fs.mkdirSync(path.dirname(OUT_20K), { recursive: true });
fs.writeFileSync(OUT_20K, JSON.stringify(payload));
if (fs.existsSync(OLD_10K)) {
  fs.unlinkSync(OLD_10K);
}

const stat = fs.statSync(OUT_20K);
console.log(
  `Generated ${allProjects.length} unique projects (${globalTitles.size} unique titles) across ${batch1.categories.length} categories (${perCategoryCount[0]} per category) -> ${(stat.size / (1024 * 1024)).toFixed(2)} MB at ${OUT_20K}`,
);
