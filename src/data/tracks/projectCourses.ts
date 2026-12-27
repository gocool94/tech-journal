import type { LearnTopic, Lesson, LessonPractice, LessonProjectSpec, TrackDomain } from '../sharedPractices';
import { sharedPractices } from '../sharedPractices';

interface ProjectBlueprintSeed {
  id: string;
  title: string;
  tier: LessonProjectSpec['tier'];
  stage: string;
  duration: string;
  summary: string;
  problemStatement: string;
  stack: string[];
  deliverables: Array<{ title: string; detail: string }>;
  starterFiles: Array<{ filename: string; language: string; code: string }>;
  extensions: string[];
  practice?: LessonPractice;
  videoUrl?: string;
}

function buildProjectCourse(params: {
  slug: string;
  domain: TrackDomain;
  title: string;
  blurb: string;
  outcomes: string[];
  seeds: ProjectBlueprintSeed[];
}): LearnTopic {
  const lessons: Lesson[] = params.seeds.map((seed, idx) => {
    const projectNumber = idx + 1;
    return {
      id: seed.id,
      number: projectNumber,
      title: `Project ${projectNumber}: ${seed.title}`,
      stage: seed.stage,
      duration: seed.duration,
      videoUrl: seed.videoUrl,
      summary: seed.summary,
      keyPoints: [
        `${seed.tier} milestone focusing on ${seed.stack.join(' + ')}`,
        seed.deliverables[0]?.detail ?? seed.problemStatement,
        seed.deliverables[1]?.detail ?? 'Ship automated unit tests and clean documentation',
      ],
      codeSnippet: {
        label: seed.starterFiles[0]?.filename ?? 'main.py',
        code: seed.starterFiles[0]?.code ?? '',
      },
      practice: seed.practice ?? sharedPractices.dedupe,
      project: {
        projectNumber,
        tier: seed.tier,
        title: seed.title,
        subtitle: seed.stage,
        problemStatement: seed.problemStatement,
        architectureStack: seed.stack,
        deliverables: seed.deliverables.map((d, dIdx) => ({
          id: `${seed.id}-d${dIdx + 1}`,
          title: d.title,
          detail: d.detail,
        })),
        starterFiles: seed.starterFiles,
        extensionChallenges: seed.extensions,
      },
    };
  });

  return {
    slug: params.slug,
    domain: params.domain,
    title: params.title,
    level: 'Beginner',
    isProjectCourse: true,
    blurb: params.blurb,
    outcomes: params.outcomes,
    lessons,
  };
}

export const projectCourses: LearnTopic[] = [
  /* ------------------------------------------------------------------
   * 1. PYTHON PROJECTS (BASIC TO ADVANCED)
   * ------------------------------------------------------------------ */
  buildProjectCourse({
    slug: 'python-projects',
    domain: 'Backend & Career',
    title: 'Python Projects (Basic to Advanced)',
    blurb:
      'Pure build-only Python course: progress through 6 real systems from a CLI Password Auditor to Async Port Scanners and a Distributed Task Queue.',
    outcomes: [
      'Build 6 production-structured Python projects without tutorial hand-holding',
      'Master CLI parsing, asyncio concurrency, DuckDB log analytics & task queues',
      'Download complete starter templates & push verified bullets to your Resume',
    ],
    seeds: [
      {
        id: 'py-proj-1-entropy',
        title: 'CLI Password Entropy & Secret Strength Auditor',
        tier: 'Beginner Project',
        stage: 'Phase 1 · Beginner Builds',
        duration: '2h 30m',
        summary: 'Compute Shannon entropy, detect leaked token signatures in files, and exit non-zero in CI hooks.',
        problemStatement:
          'Teams accidentally commit API keys and weak credentials into repositories. Build a zero-dependency Python CLI that calculates Shannon entropy across string tokens, flags common credential prefixes, and outputs JSON/plain diagnostics.',
        stack: ['Python 3.12', 'math', 'argparse', 'pytest'],
        deliverables: [
          { title: 'Entropy Scorer', detail: 'Implement Shannon entropy H = -sum(p * log2(p)) per candidate token.' },
          { title: 'Pattern & Length Guards', detail: 'Flag tokens > 20 chars with H >= 3.8 or matching key prefixes.' },
          { title: 'Directory Walker CLI', detail: 'Scan files skipping .git/node_modules with exit code 1 on findings.' },
          { title: 'Unit Test Suite', detail: 'Test false-positive exclusions for UUIDs and hex hashes.' },
        ],
        starterFiles: [
          {
            filename: 'auditor.py',
            language: 'python',
            code: `import math
from collections import Counter

def shannon_entropy(token: str) -> float:
    if not token:
        return 0.0
    counts = Counter(token)
    n = len(token)
    return -sum((c / n) * math.log2(c / n) for c in counts.values())

def is_suspicious_secret(token: str, min_entropy: float = 3.8) -> bool:
    if token.startswith(("sk_live_", "ghp_", "AKIA")):
        return True
    return len(token) >= 20 and shannon_entropy(token) >= min_entropy

if __name__ == "__main__":
    samples = ["hello_world", "sk_live_98a7f6b5c4d3e2f1", "xK9$mP2@qL7!zR4#vW8"]
    for s in samples:
        print(s, round(shannon_entropy(s), 2), is_suspicious_secret(s))
`,
          },
          {
            filename: 'test_auditor.py',
            language: 'python',
            code: `from auditor import shannon_entropy, is_suspicious_secret

def test_entropy_identifies_random_token():
    assert is_suspicious_secret("sk_live_98a7f6b5c4d3e2f1") is True
    assert shannon_entropy("aaaa") == 0.0
    assert is_suspicious_secret("local_dev_username") is False
`,
          },
        ],
        extensions: ['Add a pre-commit hook config so it runs automatically on staged git diffs.', 'Export SARIF JSON for GitHub Code Scanning alerts.'],
        practice: sharedPractices.validatePort,
      },
      {
        id: 'py-proj-2-csv-cleaner',
        title: 'Automated CSV Normalization & Reconciliation CLI',
        tier: 'Beginner Project',
        stage: 'Phase 1 · Beginner Builds',
        duration: '3h',
        summary: 'Clean dirty finance/sales CSV dumps, deduplicate IDs, validate numeric ranges, and emit summary reports.',
        problemStatement:
          'Raw vendor CSV exports arrive with inconsistent casing, trailing whitespace, invalid amounts, and duplicate invoice IDs. Build a streaming Python sanitizer that outputs clean normalized rows alongside an audit discrepancy log.',
        stack: ['Python', 'csv', 'dataclasses', 'pathlib'],
        deliverables: [
          { title: 'Streaming Row Reader', detail: 'Process large CSV files row-by-row via csv.DictReader without OOM.' },
          { title: 'Deterministic Deduplicator', detail: 'Keep first occurrence per invoice_id while logging duplicates.' },
          { title: 'Strict Decimal Parsing', detail: 'Parse currency strings cleanly with Decimal instead of float.' },
          { title: 'Audit Quarantine File', detail: 'Write rejected rows with human-readable failure reasons.' },
        ],
        starterFiles: [
          {
            filename: 'reconcile.py',
            language: 'python',
            code: `import csv
from decimal import Decimal, InvalidOperation

def sanitize_rows(rows):
    seen = set()
    clean, quarantine = [], []
    for r in rows:
        inv_id = (r.get("invoice_id") or "").strip().upper()
        if not inv_id or inv_id in seen:
            quarantine.append({**r, "_reason": "missing_or_duplicate_id"})
            continue
        try:
            amt = Decimal((r.get("amount") or "0").replace("$", "").strip())
            if amt <= 0:
                raise InvalidOperation()
        except InvalidOperation:
            quarantine.append({**r, "_reason": "invalid_amount"})
            continue
        seen.add(inv_id)
        clean.append({"invoice_id": inv_id, "amount": str(amt)})
    return clean, quarantine
`,
          },
        ],
        extensions: ['Output native Parquet files via PyArrow.', 'Add SHA-256 manifest hashing per run.'],
        practice: sharedPractices.cleanRows,
      },
      {
        id: 'py-proj-3-async-monitor',
        title: 'Asyncio Semaphore Website Uptime & SSL Monitor',
        tier: 'Intermediate Project',
        stage: 'Phase 2 · Intermediate Systems',
        duration: '4h',
        summary: 'Probe hundreds of endpoints concurrently using asyncio.Semaphore with timeout jitter and TLS expiry checks.',
        problemStatement:
          'Sequential HTTP health checks take minutes across large service fleets. Build an asyncio-powered monitor that caps max concurrent sockets via Semaphore, captures p95 latencies, and warns 14 days before SSL certificates expire.',
        stack: ['Python', 'asyncio', 'ssl', 'aiohttp/httpx'],
        deliverables: [
          { title: 'Bounded Concurrency', detail: 'Use asyncio.Semaphore(25) so file descriptors never exhaust.' },
          { title: 'TLS Handshake Inspector', detail: 'Extract peer cert notAfter date and compute remaining days.' },
          { title: 'Latency Percentile Math', detail: 'Compute p50, p95, p99 latency distributions cleanly.' },
          { title: 'JSON Alert Payload', detail: 'Emit structured failure payloads suitable for Slack/PagerDuty.' },
        ],
        starterFiles: [
          {
            filename: 'monitor.py',
            language: 'python',
            code: `import asyncio
import ssl
import socket
import time

async def check_endpoint(sem: asyncio.Semaphore, host: str, port: int = 443):
    async with sem:
        t0 = time.perf_counter()
        try:
            reader, writer = await asyncio.wait_for(
                asyncio.open_connection(host, port, ssl=ssl.create_default_context()),
                timeout=3.0,
            )
            writer.close()
            await writer.wait_closed()
            return {"host": host, "ok": True, "ms": round((time.perf_counter() - t0) * 1000, 1)}
        except Exception as exc:
            return {"host": host, "ok": False, "error": str(exc)}

async def run_sweep(hosts):
    sem = asyncio.Semaphore(20)
    return await asyncio.gather(*(check_endpoint(sem, h) for h in hosts))
`,
          },
        ],
        extensions: ['Persist historical pings in SQLite and render SLA % over 7 days.', 'Add exponential retry on transient DNS blips.'],
        practice: sharedPractices.movingWindow,
      },
      {
        id: 'py-proj-4-token-bucket',
        title: 'Thread-Safe Token-Bucket Rate Limiter & LRU Cache',
        tier: 'Intermediate Project',
        stage: 'Phase 2 · Intermediate Systems',
        duration: '4h 30m',
        summary: 'Implement an O(1) concurrent LRU cache and per-tenant token bucket limiter verified under multithreading.',
        problemStatement:
          'Shared backend utilities must protect databases from burst floods without race conditions. Build a thread-safe Token Bucket rate limiter paired with a TTL-aware LRU cache under threading.RLock.',
        stack: ['Python', 'threading', 'time.monotonic', 'collections'],
        deliverables: [
          { title: 'Monotonic Token Refill', detail: 'Refill tokens lazily on request using time.monotonic() delta.' },
          { title: 'O(1) LRU Eviction', detail: 'Maintain OrderedDict / doubly linked nodes bounded at maxsize.' },
          { title: 'Concurrent Stress Harness', detail: 'Verify invariant zero over-allocation across 32 worker threads.' },
        ],
        starterFiles: [
          {
            filename: 'rate_limiter.py',
            language: 'python',
            code: `import threading
import time

class TokenBucket:
    def __init__(self, capacity: float, refill_per_sec: float):
        self.capacity = capacity
        self.refill_per_sec = refill_per_sec
        self.tokens = capacity
        self.last = time.monotonic()
        self._lock = threading.Lock()

    def allow(self, cost: float = 1.0) -> bool:
        with self._lock:
            now = time.monotonic()
            self.tokens = min(self.capacity, self.tokens + (now - self.last) * self.refill_per_sec)
            self.last = now
            if self.tokens >= cost:
                self.tokens -= cost
                return True
            return False
`,
          },
        ],
        extensions: ['Wrap inside a FastAPI middleware returning X-RateLimit-Remaining headers.'],
        practice: sharedPractices.batchSum,
      },
      {
        id: 'py-proj-5-log-forensics',
        title: 'DuckDB Streaming Log Forensics & Anomaly Correlator',
        tier: 'Advanced Project',
        stage: 'Phase 3 · Advanced Production',
        duration: '5h',
        summary: 'Ingest millions of JSON/Nginx log lines into embedded DuckDB, compute rolling error bursts, and flag IP scrapers.',
        problemStatement:
          'Debuggers fail when production logs exceed several gigabytes in RAM. Stream raw log batches into DuckDB column storage and run SQL window spike queries in sub-second latency.',
        stack: ['Python', 'DuckDB', 'PyArrow', 'SQL Windows'],
        deliverables: [
          { title: 'Zero-Copy Arrow Batching', detail: 'Parse JSON lines into 50K-row chunks inserted directly via DuckDB.' },
          { title: '5xx Burst SQL Detector', detail: 'Use rolling 5-minute window frames to flag sudden error spikes.' },
          { title: 'Scraper IP Attribution', detail: 'Identify anomalous requests/min per CIDR using Z-score ranking.' },
        ],
        starterFiles: [
          {
            filename: 'log_correlator.py',
            language: 'python',
            code: `import duckdb

def analyze_logs(ndjson_path: str):
    con = duckdb.connect(":memory:")
    return con.execute("""
        SELECT
            date_trunc('minute', CAST(ts AS TIMESTAMP)) AS minute_bucket,
            COUNT(*) AS total_reqs,
            SUM(CASE WHEN status >= 500 THEN 1 ELSE 0 END) AS errors_5xx
        FROM read_json_auto(?)
        GROUP BY 1
        ORDER BY 1 DESC
        LIMIT 20
    """, [ndjson_path]).fetchall()
`,
          },
        ],
        extensions: ['Stream alerts whenever 5xx rate doubles compared to rolling 1h baseline.'],
        practice: sharedPractices.topRank,
      },
      {
        id: 'py-proj-6-task-queue',
        title: 'Fault-Tolerant Distributed Worker & Task Queue',
        tier: 'Final Capstone',
        stage: 'Phase 4 · Senior Capstone',
        duration: '8h',
        summary: 'Design an enqueue/lease/ack/dead-letter Python worker engine surviving sudden worker crashes.',
        problemStatement:
          'Background job runners drop tasks if workers die mid-flight. Build a SQLite/Postgres-backed worker engine with visibility timeouts, exponential retry backoff, orphan job rescue, and Dead-Letter Queue inspection.',
        stack: ['Python', 'SQLite/Postgres', 'Signals', 'Concurrency'],
        deliverables: [
          { title: 'Atomic Lease Acquisition', detail: 'Claim next pending job atomically using transaction locks + visibility expiry.' },
          { title: 'Graceful SIGTERM Shutdown', detail: 'Finish in-flight job cleanly when OS sends stop signal.' },
          { title: 'Exponential Backoff + DLQ', detail: 'Retry failed jobs up to max_attempts before isolating into DLQ.' },
          { title: 'Throughput Benchmark', detail: 'Verify zero lost jobs across 5,000 jobs while killing random workers.' },
        ],
        starterFiles: [
          {
            filename: 'queue_engine.py',
            language: 'python',
            code: `import sqlite3
import time

class JobQueue:
    def __init__(self, db_path: str = "jobs.db"):
        self.conn = sqlite3.connect(db_path, isolation_level=None)
        self.conn.execute("""
            CREATE TABLE IF NOT EXISTS jobs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                payload TEXT NOT NULL,
                status TEXT DEFAULT 'pending',
                attempts INTEGER DEFAULT 0,
                visible_at REAL NOT NULL
            )
        """)

    def enqueue(self, payload: str, delay_sec: float = 0.0):
        self.conn.execute(
            "INSERT INTO jobs (payload, visible_at) VALUES (?, ?)",
            (payload, time.time() + delay_sec),
        )
`,
          },
        ],
        extensions: ['Expose Prometheus metrics for queue depth & job p95 latency.', 'Add cron-scheduled recurring job templates.'],
        practice: sharedPractices.dedupe,
      },
    ],
  }),

  /* ------------------------------------------------------------------
   * 2. FASTAPI PROJECTS (BASIC TO ADVANCED)
   * ------------------------------------------------------------------ */
  buildProjectCourse({
    slug: 'fastapi-projects',
    domain: 'Backend & Career',
    title: 'FastAPI Projects (Basic to Advanced)',
    blurb:
      'Build 6 real FastAPI backend services step-by-step: URL Shortener, JWT RBAC Tasks API, Idempotent Webhooks, SSE Streams, Rate Proxy & Usage Metering.',
    outcomes: [
      'Architect clean Pydantic v2 validation, dependency injection & async SQLAlchemy/SQLite services',
      'Implement production webhook HMAC signing, SSE real-time streams & idempotency keys',
      'Test every endpoint cleanly with FastAPI TestClient & OpenAPI contracts',
    ],
    seeds: [
      {
        id: 'fa-proj-1-shortener',
        title: 'Typed URL Shortener & Click Analytics API',
        tier: 'Beginner Project',
        stage: 'Phase 1 · Beginner APIs',
        duration: '2h 30m',
        summary: 'Build a Base62 URL shortener with Pydantic HttpUrl validation, atomic click counters, and expiry TTL.',
        problemStatement:
          'Create a fast URL shortener API supporting deterministic Base62 codes, strict URL scheme validation (blocking javascript: XSS payloads), 307 redirects, and per-link analytics.',
        stack: ['FastAPI', 'Pydantic v2', 'SQLite', 'Base62'],
        deliverables: [
          { title: 'Base62 Encoder/Decoder', detail: 'Convert auto-increment integer IDs to compact 6-char codes cleanly.' },
          { title: 'Safe URL Validation', detail: 'Reject non-http/https schemes using Pydantic AnyHttpUrl.' },
          { title: 'Async Click Telemetry', detail: 'Record user-agent & timestamp via FastAPI BackgroundTasks.' },
        ],
        starterFiles: [
          {
            filename: 'main.py',
            language: 'python',
            code: `from fastapi import FastAPI, HTTPException, BackgroundTasks
from fastapi.responses import RedirectResponse
from pydantic import BaseModel, AnyHttpUrl
import string

ALPHABET = string.digits + string.ascii_letters
app = FastAPI(title="FastAPI URL Shortener")
STORE = {}

def to_base62(num: int) -> str:
    if num == 0:
        return ALPHABET[0]
    out = []
    while num > 0:
        num, rem = divmod(num, 62)
        out.append(ALPHABET[rem])
    return "".join(reversed(out))

class ShortenReq(BaseModel):
    url: AnyHttpUrl

@app.post("/shorten")
def shorten(req: ShortenReq):
    code = to_base62(len(STORE) + 1000)
    STORE[code] = {"url": str(req.url), "clicks": 0}
    return {"code": code, "short_url": f"/{code}"}

@app.get("/{code}")
def resolve(code: str, bg: BackgroundTasks):
    entry = STORE.get(code)
    if not entry:
        raise HTTPException(404, "Short URL not found")
    bg.add_task(lambda: entry.__setitem__("clicks", entry["clicks"] + 1))
    return RedirectResponse(entry["url"], status_code=307)
`,
          },
        ],
        extensions: ['Persist to SQLite/Postgres with unique index and Redis cache-aside lookup.'],
        practice: sharedPractices.validatePort,
      },
      {
        id: 'fa-proj-2-jwt-rbac',
        title: 'JWT Auth + Role-Based Access Control Service',
        tier: 'Beginner Project',
        stage: 'Phase 1 · Beginner APIs',
        duration: '3h',
        summary: 'Implement password hashing, short-lived JWT access tokens, Depends() RBAC guards, and clean 401/403 responses.',
        problemStatement:
          'Every real backend requires authentication and tenant boundaries. Build FastAPI dependency injectors enforcing Admin/Editor/Viewer roles with PyJWT verification.',
        stack: ['FastAPI', 'Depends()', 'JWT / HMAC', 'Passlib/Argon2'],
        deliverables: [
          { title: 'Argon2/PBKDF2 Hashing', detail: 'Never store plain passwords; use constant-time verify.' },
          { title: 'Reusable Role Dependencies', detail: 'Create require_role("admin") FastAPI Depends factory.' },
          { title: 'Scoped Resource Ownership', detail: 'Prevent IDOR by filtering queries by current_user.id.' },
        ],
        starterFiles: [
          {
            filename: 'auth_deps.py',
            language: 'python',
            code: `from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials

security = HTTPBearer()

def get_current_claims(creds: HTTPAuthorizationCredentials = Depends(security)):
    token = creds.credentials
    if not token or "." not in token:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid bearer token")
    return {"sub": "user_1", "role": "editor"}

def require_role(required: str):
    def checker(claims: dict = Depends(get_current_claims)):
        if claims.get("role") != required and claims.get("role") != "admin":
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Insufficient permissions")
        return claims
    return checker
`,
          },
        ],
        extensions: ['Add refresh-token rotation table with automatic reuse revocation.'],
        practice: sharedPractices.normalizeEmails,
      },
      {
        id: 'fa-proj-3-idempotent-webhooks',
        title: 'Idempotent Payment & HMAC Webhook Gateway',
        tier: 'Intermediate Project',
        stage: 'Phase 2 · Resilient Services',
        duration: '4h',
        summary: 'Build an Idempotency-Key endpoint header middleware and replay-safe HMAC-SHA256 webhook verifier.',
        problemStatement:
          'Mobile clients retry failed requests over flaky networks, risking duplicate charges. Guard POST endpoints with Idempotency-Key deduplication and verify incoming Stripe-style webhook signatures.',
        stack: ['FastAPI', 'HMAC-SHA256', 'hmac.compare_digest', 'Postgres'],
        deliverables: [
          { title: 'Idempotency-Key Cache', detail: 'Return exact cached JSON response on identical retry within 24h.' },
          { title: 'Mismatch 409/422 Guard', detail: 'Reject reuse of same key with a different request payload.' },
          { title: 'Webhook Timestamp Guard', detail: 'Verify HMAC signature and reject signatures older than 300s.' },
        ],
        starterFiles: [
          {
            filename: 'webhooks.py',
            language: 'python',
            code: `import hmac
import hashlib
import time
from fastapi import FastAPI, Request, Header, HTTPException

app = FastAPI()
SECRET = b"whsec_super_secret"

@app.post("/webhooks/payment")
async def receive_webhook(
    request: Request,
    x_signature: str = Header(...),
    x_timestamp: int = Header(...),
):
    if abs(time.time() - x_timestamp) > 300:
        raise HTTPException(400, "Expired webhook timestamp")
    raw = await request.body()
    expected = hmac.new(SECRET, f"{x_timestamp}.".encode() + raw, hashlib.sha256).hexdigest()
    if not hmac.compare_digest(expected, x_signature):
        raise HTTPException(401, "Invalid webhook signature")
    return {"received": True}
`,
          },
        ],
        extensions: ['Persist webhook delivery statuses and implement manual replay UI endpoint.'],
        practice: sharedPractices.dedupe,
      },
      {
        id: 'fa-proj-4-sse-stream',
        title: 'Server-Sent Events (SSE) Live Notification Broker',
        tier: 'Intermediate Project',
        stage: 'Phase 2 · Resilient Services',
        duration: '4h',
        summary: 'Stream real-time build progress, LLM tokens, or live feed updates using StreamingResponse and asyncio.Queue.',
        problemStatement:
          'Polling wastes bandwidth and adds lag. Implement a clean SSE fanout hub using asyncio queues per connected subscriber with disconnect cleanup and Last-Event-ID catchup.',
        stack: ['FastAPI', 'StreamingResponse', 'asyncio.Queue', 'SSE'],
        deliverables: [
          { title: 'Per-Client Event Queue', detail: 'Register subscriber queue cleanly on connect and remove in finally block.' },
          { title: 'Heartbeat Keepalive', detail: 'Emit SSE `: ping\\n\\n` every 15s to keep proxies/load balancers open.' },
          { title: 'Replay Buffer', detail: 'Catch up missed messages using Last-Event-ID header.' },
        ],
        starterFiles: [
          {
            filename: 'sse_hub.py',
            language: 'python',
            code: `import asyncio
from fastapi import FastAPI
from fastapi.responses import StreamingResponse

app = FastAPI()
SUBSCRIBERS: set[asyncio.Queue[str]] = set()

@app.get("/events")
async def stream_events():
    q: asyncio.Queue[str] = asyncio.Queue(maxsize=100)
    SUBSCRIBERS.add(q)
    async def event_gen():
        try:
            while True:
                msg = await q.get()
                yield f"data: {msg}\\n\\n"
        finally:
            SUBSCRIBERS.discard(q)
    return StreamingResponse(event_gen(), media_type="text/event-stream")
`,
          },
        ],
        extensions: ['Scale across multiple FastAPI workers via Redis Pub/Sub.'],
        practice: sharedPractices.movingWindow,
      },
      {
        id: 'fa-proj-5-rate-proxy',
        title: 'Sliding-Window Rate-Limited Public API Gateway',
        tier: 'Advanced Project',
        stage: 'Phase 3 · Production Scale',
        duration: '5h',
        summary: 'Build an async httpx reverse proxy middleware enforcing per-API-key sliding quotas and circuit breaking.',
        problemStatement:
          'Public APIs face noisy neighbors and upstream timeouts. Build a FastAPI gateway layer that enforces per-tier request quotas and trips a half-open circuit breaker on consecutive upstream 5xx errors.',
        stack: ['FastAPI', 'httpx.AsyncClient', 'Circuit Breaker', 'Headers'],
        deliverables: [
          { title: 'Sliding-Window Log', detail: 'Track timestamps per API key in a bounded deque cleanly.' },
          { title: '429 Retry-After Compliance', detail: 'Emit standard X-RateLimit-Limit & Retry-After headers.' },
          { title: 'Circuit Breaker State Machine', detail: 'Open circuit for 30s after 5 consecutive upstream timeouts.' },
        ],
        starterFiles: [
          {
            filename: 'gateway.py',
            language: 'python',
            code: `from collections import defaultdict, deque
import time

class SlidingWindowGuard:
    def __init__(self, limit: int, window_sec: float = 60.0):
        self.limit = limit
        self.window = window_sec
        self.hits = defaultdict(deque)

    def check(self, api_key: str) -> tuple[bool, int]:
        now = time.monotonic()
        q = self.hits[api_key]
        while q and now - q[0] >= self.window:
            q.popleft()
        if len(q) >= self.limit:
            return False, 0
        q.append(now)
        return True, self.limit - len(q)
`,
          },
        ],
        extensions: ['Replace in-memory deque with atomic Redis Lua script for multi-pod parity.'],
        practice: sharedPractices.batchSum,
      },
      {
        id: 'fa-proj-6-usage-billing',
        title: 'Multi-Tenant SaaS Usage Metering & Billing Service',
        tier: 'Final Capstone',
        stage: 'Phase 4 · Senior Capstone',
        duration: '7h',
        summary: 'Ingest high-volume API usage events, aggregate tiered invoices via DuckDB/Postgres, and block over-quota tenants.',
        problemStatement:
          'AI and API SaaS companies bill per token, compute second, or API call. Build a high-throughput FastAPI ingestion + aggregation service supporting tiered overage pricing and downloadable JSON/CSV invoices.',
        stack: ['FastAPI', 'DuckDB / Postgres', 'Pydantic', 'PyTest'],
        deliverables: [
          { title: 'Batched Event Ingestion', detail: 'Accept bulk telemetry events deduplicated by event_id.' },
          { title: 'Tiered Pricing Engine', detail: 'Compute included base quota + tiered overage brackets accurately.' },
          { title: 'Invoice Summary Endpoint', detail: 'Return auditable line-item breakdowns per tenant billing cycle.' },
        ],
        starterFiles: [
          {
            filename: 'metering.py',
            language: 'python',
            code: `from decimal import Decimal

def compute_tiered_bill(units: int, free_tier: int = 10_000, rate_per_1k: Decimal = Decimal("0.50")) -> Decimal:
    billable = max(0, units - free_tier)
    thousands = (Decimal(billable) / Decimal(1000)).quantize(Decimal("0.001"))
    return (thousands * rate_per_1k).quantize(Decimal("0.01"))
`,
          },
        ],
        extensions: ['Add Stripe webhook sync + TestClient integration suite with mocked clock.'],
        practice: sharedPractices.topRank,
      },
    ],
  }),

  /* ------------------------------------------------------------------
   * 3. AI, LLMs & RAG PROJECTS (BASIC TO ADVANCED)
   * ------------------------------------------------------------------ */
  buildProjectCourse({
    slug: 'ai-projects',
    domain: 'AI & LLMs',
    title: 'AI, LLMs & RAG Projects (Basic to Advanced)',
    blurb:
      'Build 6 practical AI engineering systems: Structured JSON Extractors, Markdown Chunkers, Hybrid BM25+Vector RAG, Semantic Cache, AST SQL Copilot & LLM Evals.',
    outcomes: [
      'Implement hybrid dense + sparse RRF retrieval and structure-aware chunking from scratch',
      'Cut LLM latency and token bills with embedding-similarity semantic caching',
      'Build AST-guarded Text-to-SQL and automated faithfulness evaluation harnesses',
    ],
    seeds: [
      {
        id: 'ai-proj-1-structured',
        title: 'Deterministic JSON-Schema Invoice & Resume Extractor',
        tier: 'Beginner Project',
        stage: 'Phase 1 · Foundations',
        duration: '2h 30m',
        summary: 'Extract strict Pydantic-validated JSON entities from messy unstructured text with auto-repair retries.',
        problemStatement:
          'Raw LLM text outputs break downstream applications whenever formatting drifts. Build a strict Pydantic schema validator + repair retry wrapper guaranteeing typed, non-hallucinated output contracts.',
        stack: ['Python', 'Pydantic v2', 'JSON Schema', 'OpenAI/Ollama'],
        deliverables: [
          { title: 'Strict Schema Contract', detail: 'Define Pydantic models with regex/range validators for fields.' },
          { title: 'Validation Retry Loop', detail: 'Feed Pydantic ValidationError back to model up to 2 repairs.' },
          { title: 'Confidence & Fallback', detail: 'Flag missing required fields cleanly rather than guessing.' },
        ],
        starterFiles: [
          {
            filename: 'extractor.py',
            language: 'python',
            code: `from pydantic import BaseModel, Field, ValidationError
import json

class CandidateExtract(BaseModel):
    full_name: str = Field(min_length=2)
    years_exp: int = Field(ge=0, le=50)
    top_skills: list[str] = Field(min_length=1, max_length=12)

def parse_with_guard(raw_json: str) -> CandidateExtract:
    data = json.loads(raw_json)
    return CandidateExtract.model_validate(data)
`,
          },
        ],
        extensions: ['Support local Ollama models transparently via OpenAI-compatible client.'],
        practice: sharedPractices.cleanRows,
      },
      {
        id: 'ai-proj-2-chunker',
        title: 'Structure-Aware Markdown & Codebase Chunker',
        tier: 'Beginner Project',
        stage: 'Phase 1 · Foundations',
        duration: '3h',
        summary: 'Split Markdown docs & Python source files cleanly without slicing inside fenced code blocks or headers.',
        problemStatement:
          'Naive fixed-character chunking cuts functions and Markdown tables in half, destroying RAG retrieval quality. Build a heading-and-fence aware chunker maintaining parent breadcrumb metadata.',
        stack: ['Python', 'Regex / AST', 'Token Estimator'],
        deliverables: [
          { title: 'Fence Boundary Lock', detail: 'Never split inside ``` code fences even across chunk targets.' },
          { title: 'Breadcrumb Injection', detail: 'Prefix every chunk with H1 > H2 > H3 hierarchy context.' },
          { title: 'Sliding Overlap Control', detail: 'Maintain 10-15% sentence overlap cleanly across boundaries.' },
        ],
        starterFiles: [
          {
            filename: 'chunker.py',
            language: 'python',
            code: `def chunk_markdown(md_text: str, max_chars: int = 800):
    chunks, current, in_fence, heading = [], [], False, "Root"
    for line in md_text.splitlines():
        if line.strip().startswith("\`\`\`"):
            in_fence = not in_fence
        if not in_fence and line.startswith("#"):
            if current:
                chunks.append({"heading": heading, "text": "\\n".join(current)})
                current = []
            heading = line.lstrip("# ").strip()
        current.append(line)
        if not in_fence and sum(len(x) for x in current) >= max_chars:
            chunks.append({"heading": heading, "text": "\\n".join(current)})
            current = []
    if current:
        chunks.append({"heading": heading, "text": "\\n".join(current)})
    return chunks
`,
          },
        ],
        extensions: ['Integrate Python ast.parse to chunk by exact top-level def/class nodes.'],
        practice: sharedPractices.dedupe,
      },
      {
        id: 'ai-proj-3-hybrid-rag',
        title: 'Hybrid BM25 + Vector Reciprocal-Rank Fusion (RRF) RAG',
        tier: 'Intermediate Project',
        stage: 'Phase 2 · Retrieval Systems',
        duration: '4h 30m',
        summary: 'Combine exact keyword BM25 scores with cosine vector similarity using Reciprocal Rank Fusion.',
        problemStatement:
          'Pure vector search misses exact error codes and product SKUs, while pure keyword search misses synonyms. Implement Reciprocal Rank Fusion merging both ranked lists into an accurate top-K context.',
        stack: ['Python', 'NumPy', 'BM25', 'Cosine Similarity'],
        deliverables: [
          { title: 'Dense Cosine Scorer', detail: 'Normalize embeddings and score vectorized dot products cleanly.' },
          { title: 'BM25 Sparse Retriever', detail: 'Score exact term frequencies with document-length normalization.' },
          { title: 'RRF Rank Merger', detail: 'Combine rankings via sum(1 / (60 + rank)) with inline [1] citations.' },
        ],
        starterFiles: [
          {
            filename: 'rrf_fusion.py',
            language: 'python',
            code: `from collections import defaultdict

def reciprocal_rank_fusion(ranked_lists: list[list[str]], k: int = 60) -> list[tuple[str, float]]:
    scores = defaultdict(float)
    for docs in ranked_lists:
        for rank, doc_id in enumerate(docs, start=1):
            scores[doc_id] += 1.0 / (k + rank)
    return sorted(scores.items(), key=lambda kv: kv[1], reverse=True)
`,
          },
        ],
        extensions: ['Add a cross-encoder reranker pass on top-20 candidates down to top-5.'],
        practice: sharedPractices.topRank,
      },
      {
        id: 'ai-proj-4-semantic-cache',
        title: 'Embedding-Threshold Semantic LLM Response Cache',
        tier: 'Intermediate Project',
        stage: 'Phase 2 · Cost & Latency Optimization',
        duration: '4h',
        summary: 'Serve repeated or paraphrased queries in <5ms by checking cosine similarity against cached prompt vectors.',
        problemStatement:
          'Calling hosted LLMs for recurring customer questions wastes money and adds seconds of latency. Build an LRU semantic cache returning stored answers when prompt cosine similarity >= 0.92.',
        stack: ['Python', 'NumPy', 'TTL Cache', 'FastAPI'],
        deliverables: [
          { title: 'Cosine Similarity Lookup', detail: 'Vectorize cache keys and pick highest similarity above threshold.' },
          { title: 'TTL & LRU Expiry', detail: 'Evict stale cached answers cleanly when knowledge docs update.' },
          { title: 'Cost-Savings Telemetry', detail: 'Track cache hit rate and estimated tokens/dollars saved.' },
        ],
        starterFiles: [
          {
            filename: 'semantic_cache.py',
            language: 'python',
            code: `import math

def cosine_sim(a: list[float], b: list[float]) -> float:
    dot = sum(x * y for x, y in zip(a, b))
    na = math.sqrt(sum(x * x for x in a))
    nb = math.sqrt(sum(y * y for y in b))
    return dot / (na * nb) if na and nb else 0.0
`,
          },
        ],
        extensions: ['Shard cache buckets by domain intent tag to avoid cross-topic collisions.'],
        practice: sharedPractices.movingWindow,
      },
      {
        id: 'ai-proj-5-text2sql',
        title: 'Read-Only AST-Guarded Text-to-SQL Copilot',
        tier: 'Advanced Project',
        stage: 'Phase 3 · Safe Agents',
        duration: '5h',
        summary: 'Generate DuckDB SQL from natural language, block DDL/DML mutations via AST inspection, and auto-fix errors.',
        problemStatement:
          'Letting an LLM run raw SQL against a database risks DROP/DELETE accidents. Inspect generated SQL statements before execution to guarantee SELECT/WITH-only read safety and recover from column typos.',
        stack: ['Python', 'DuckDB', 'SQL Guard', 'FastAPI'],
        deliverables: [
          { title: 'Schema Prompt Minimizer', detail: 'Include only top-relevant tables/columns for lower token usage.' },
          { title: 'Read-Only SQL Firewall', detail: 'Reject INSERT, UPDATE, DELETE, DROP, ALTER, COPY statements.' },
          { title: 'Self-Correction Loop', detail: 'Feed DuckDB Binder Error back once to repair invalid column names.' },
        ],
        starterFiles: [
          {
            filename: 'sql_guard.py',
            language: 'python',
            code: `import re

FORBIDDEN = re.compile(r"\\b(INSERT|UPDATE|DELETE|DROP|ALTER|TRUNCATE|CREATE|COPY|ATTACH)\\b", re.IGNORECASE)

def is_safe_readonly_sql(sql: str) -> tuple[bool, str]:
    cleaned = sql.strip().rstrip(";")
    if ";" in cleaned:
        return False, "Multiple statements rejected"
    if not re.match(r"^(SELECT|WITH)\\b", cleaned, re.IGNORECASE):
        return False, "Only SELECT / WITH CTE queries allowed"
    if FORBIDDEN.search(cleaned):
        return False, "Write or DDL keyword detected"
    return True, "OK"
`,
          },
        ],
        extensions: ['Integrate with Tech Journal DuckDB sample tables directly.'],
        practice: sharedPractices.cleanRows,
      },
      {
        id: 'ai-proj-6-eval-harness',
        title: 'Automated LLM Faithfulness & Regression Eval Harness',
        tier: 'Final Capstone',
        stage: 'Phase 4 · AI Evaluation Capstone',
        duration: '7h',
        summary: 'Grade RAG answers on Groundedness, Retrieval Recall@K, Latency, and Cost across prompt & model changes.',
        problemStatement:
          'Updating a system prompt or chunk size often silently breaks accuracy on edge queries. Build a golden-set evaluation runner scoring faithfulness, citation validity, and latency regression gates for CI.',
        stack: ['Python', 'PyTest', 'Golden Datasets', 'Scoring'],
        deliverables: [
          { title: 'Golden Q&A Suite', detail: 'Support 25+ labeled test cases with required citations/substrings.' },
          { title: 'Hallucination Gate', detail: 'Verify numeric facts in output trace back to retrieved context.' },
          { title: 'Prompt Diff Leaderboard', detail: 'Compare v1 vs v2 pass rate, p95 latency & total token cost.' },
        ],
        starterFiles: [
          {
            filename: 'eval_runner.py',
            language: 'python',
            code: `def recall_at_k(retrieved_ids: list[str], expected_ids: set[str], k: int = 5) -> float:
    if not expected_ids:
        return 1.0
    hits = len(set(retrieved_ids[:k]) & expected_ids)
    return hits / len(expected_ids)
`,
          },
        ],
        extensions: ['Block GitHub PR merges automatically when faithfulness drops below 90%.'],
        practice: sharedPractices.batchSum,
      },
    ],
  }),

  /* ------------------------------------------------------------------
   * 4. REACT & TYPESCRIPT FRONTEND PROJECTS
   * ------------------------------------------------------------------ */
  buildProjectCourse({
    slug: 'react-typescript-projects',
    domain: 'Backend & Career',
    title: 'React & TypeScript Frontend Projects',
    blurb:
      'Build 6 real frontend systems: Command Palette, Accessible Kanban with Undo/Redo, SWR Cache Hook, Offline IndexedDB PWA, Virtual Grid & Collaborative Canvas.',
    outcomes: [
      'Architect complex keyboard-first UI, WAI-ARIA accessibility & custom React hooks',
      'Build 60fps virtualized tables handling 100K rows cleanly without DOM lag',
      'Ship offline IndexedDB queues and real-time WebSocket presence collaboration',
    ],
    seeds: [
      {
        id: 'fe-proj-1-cmdk',
        title: 'Keyboard-First Command Palette & Fuzzy Launcher',
        tier: 'Beginner Project',
        stage: 'Phase 1 · Interactive Primitives',
        duration: '2h 30m',
        summary: 'Build a Cmd+K spotlight modal with fuzzy subsequence scoring, arrow-key navigation, and highlight ranges.',
        problemStatement:
          'Modern developer apps feel instant with keyboard navigation. Implement a clean fuzzy ranker + accessible dialog with ARIA listbox bindings and zero external UI libraries.',
        stack: ['React', 'TypeScript', 'Tailwind CSS'],
        deliverables: [
          { title: 'Fuzzy Subsequence Scorer', detail: 'Rank consecutive & start-of-word character matches highest.' },
          { title: 'Global Shortcut Listener', detail: 'Bind Cmd/Ctrl+K cleanly while ignoring text inputs unless meta.' },
          { title: 'Roving Keyboard Index', detail: 'Navigate smoothly via ArrowUp/Down/Enter/Escape.' },
        ],
        starterFiles: [
          {
            filename: 'fuzzyMatch.ts',
            language: 'typescript',
            code: `export function fuzzyScore(query: string, target: string): number {
  const q = query.trim().toLowerCase();
  if (!q) return 1;
  const t = target.toLowerCase();
  let qi = 0;
  let score = 0;
  for (let ti = 0; ti < t.length && qi < q.length; ti++) {
    if (t[ti] === q[qi]) {
      score += ti === 0 || t[ti - 1] === ' ' ? 5 : 2;
      qi++;
    }
  }
  return qi === q.length ? score : -1;
}
`,
          },
        ],
        extensions: ['Support two-key chord shortcuts like G -> P to jump pages.'],
        practice: sharedPractices.dedupe,
      },
      {
        id: 'fe-proj-2-kanban-undo',
        title: 'Accessible Kanban Board with Time-Travel Undo/Redo',
        tier: 'Beginner Project',
        stage: 'Phase 1 · Interactive Primitives',
        duration: '3h 30m',
        summary: 'Create a drag-free + drag-drop Kanban board backed by an immutable command history stack.',
        problemStatement:
          'Accidental card moves or edits frustrate users unless Ctrl+Z restores exact prior state. Model board transitions using reducer snapshots paired with clean keyboard move controls.',
        stack: ['React', 'TypeScript', 'useReducer', 'Vitest'],
        deliverables: [
          { title: 'Immutable History Stack', detail: 'Maintain past[] / present / future[] slices up to 50 steps.' },
          { title: 'Keyboard Accessibility', detail: 'Move cards across columns using keyboard arrows + Space.' },
          { title: 'LocalStorage Persistence', detail: 'Restore exact board & history safely across reloads.' },
        ],
        starterFiles: [
          {
            filename: 'useHistoryState.ts',
            language: 'typescript',
            code: `export interface HistoryState<T> {
  past: T[];
  present: T;
  future: T[];
}

export function pushHistory<T>(h: HistoryState<T>, next: T): HistoryState<T> {
  return { past: [...h.past.slice(-49), h.present], present: next, future: [] };
}

export function undoHistory<T>(h: HistoryState<T>): HistoryState<T> {
  if (h.past.length === 0) return h;
  const previous = h.past[h.past.length - 1];
  return { past: h.past.slice(0, -1), present: previous, future: [h.present, ...h.future] };
}
`,
          },
        ],
        extensions: ['Export/import board columns as JSON or Markdown checklist.'],
      },
      {
        id: 'fe-proj-3-swr-cache',
        title: 'Stale-While-Revalidate Client Query Cache Hook',
        tier: 'Intermediate Project',
        stage: 'Phase 2 · Frontend Architecture',
        duration: '4h',
        summary: 'Write a custom useQuery hook deduplicating concurrent fetches, revalidating on focus, and caching cleanly.',
        problemStatement:
          'Multiple components requesting the same API endpoint cause waterfall fetches and stale UI. Build a minimal React cache engine deduplicating inflight promises cleanly.',
        stack: ['React', 'TypeScript', 'Fetch API', 'Promises'],
        deliverables: [
          { title: 'Inflight Request Deduplication', detail: 'Share one Promise across 5 simultaneous callers for same key.' },
          { title: 'Stale Cache Eviction', detail: 'Render cached value instantly while silently revalidating.' },
          { title: 'Mutate & Optimistic Update', detail: 'Support manual cache invalidation and rollback on HTTP error.' },
        ],
        starterFiles: [
          {
            filename: 'queryCache.ts',
            language: 'typescript',
            code: `const inflight = new Map<string, Promise<unknown>>();
const cache = new Map<string, { data: unknown; ts: number }>();

export async function cachedFetch<T>(key: string, fetcher: () => Promise<T>, staleMs = 30000): Promise<T> {
  const hit = cache.get(key);
  if (hit && Date.now() - hit.ts < staleMs) return hit.data as T;
  const active = inflight.get(key);
  if (active) return active as Promise<T>;
  const p = fetcher().then((res) => {
    cache.set(key, { data: res, ts: Date.now() });
    inflight.delete(key);
    return res;
  });
  inflight.set(key, p);
  return p;
}
`,
          },
        ],
        extensions: ['Add AbortController cancellation whenever key changes mid-flight.'],
      },
      {
        id: 'fe-proj-4-offline-pwa',
        title: 'IndexedDB Offline-First Habit & Expense Sync App',
        tier: 'Intermediate Project',
        stage: 'Phase 2 · Offline & Storage',
        duration: '4h 30m',
        summary: 'Queue mutations locally in IndexedDB while offline and flush automatically when connectivity returns.',
        problemStatement:
          'Users on trains or poor Wi-Fi lose form entries on network errors. Build a durable client outbox storing actions in IndexedDB and syncing cleanly on the online window event.',
        stack: ['React', 'TypeScript', 'IndexedDB', 'Online Events'],
        deliverables: [
          { title: 'Outbox Mutation Queue', detail: 'Assign client UUIDs and retry counters to queued records.' },
          { title: 'Auto-Flush Listener', detail: 'Replay pending operations cleanly when navigator.onLine returns.' },
          { title: 'Sync Status Badge', detail: 'Display clear Saved Locally vs Cloud Synced states.' },
        ],
        starterFiles: [
          {
            filename: 'outbox.ts',
            language: 'typescript',
            code: `export interface OutboxMutation {
  id: string;
  action: 'create' | 'update' | 'delete';
  payload: unknown;
  createdAt: string;
}

export function enqueueLocal(list: OutboxMutation[], payload: unknown): OutboxMutation[] {
  return [...list, { id: crypto.randomUUID(), action: 'create', payload, createdAt: new Date().toISOString() }];
}
`,
          },
        ],
        extensions: ['Add Service Worker caching for zero-network cold boot.'],
      },
      {
        id: 'fe-proj-5-virtual-grid',
        title: '100K-Row Virtualized Spreadsheet & Log Viewer Grid',
        tier: 'Advanced Project',
        stage: 'Phase 3 · Performance Engineering',
        duration: '5h',
        summary: 'Render 100,000 rows smoothly at 60fps by mounting only the visible scroll viewport window.',
        problemStatement:
          'Rendering 100,000 DOM nodes freezes browsers instantly. Implement fixed/variable-height virtual windowing rendering ~25 rows in DOM regardless of dataset size.',
        stack: ['React', 'TypeScript', 'Transform Y', 'Web Workers'],
        deliverables: [
          { title: 'Window Slice Calculator', detail: 'Compute startIdx and endIdx from scrollTop + overscan rows.' },
          { title: 'Sticky Column Headers', detail: 'Keep sort/filter headers aligned across horizontal scroll.' },
          { title: 'Worker Sort/Filter', detail: 'Sort 100K rows inside a Web Worker with zero main-thread jank.' },
        ],
        starterFiles: [
          {
            filename: 'virtualMath.ts',
            language: 'typescript',
            code: `export function getVisibleRange(scrollTop: number, viewportH: number, rowH: number, total: number, overscan = 5) {
  const start = Math.max(0, Math.floor(scrollTop / rowH) - overscan);
  const visible = Math.ceil(viewportH / rowH) + overscan * 2;
  const end = Math.min(total, start + visible);
  return { start, end, offsetY: start * rowH, totalH: total * rowH };
}
`,
          },
        ],
        extensions: ['Support cell range selection and CSV clipboard copy.'],
      },
      {
        id: 'fe-proj-6-collab-canvas',
        title: 'WebSocket Collaborative Diagram & Presence Studio',
        tier: 'Final Capstone',
        stage: 'Phase 4 · Real-Time Capstone',
        duration: '7h',
        summary: 'Broadcast live user cursors, sticky nodes, and LWW state patches over WebSockets/BroadcastChannel.',
        problemStatement:
          'Build a multi-user architecture whiteboard syncing node positions across tabs or remote clients smoothly using throttled updates and Last-Write-Wins timestamps.',
        stack: ['React', 'TypeScript', 'SVG/Canvas', 'WebSocket / BroadcastChannel'],
        deliverables: [
          { title: '60Hz Pan & Zoom SVG', detail: 'Support mouse-wheel zoom around cursor coordinates cleanly.' },
          { title: 'Multi-Tab Sync Engine', detail: 'Broadcast patches live via BroadcastChannel or WebSocket relay.' },
          { title: 'Conflict-Free Node Edits', detail: 'Merge node properties cleanly using monotonic timestamps.' },
        ],
        starterFiles: [
          {
            filename: 'canvasSync.ts',
            language: 'typescript',
            code: `export interface CanvasNode {
  id: string;
  x: number;
  y: number;
  label: string;
  updatedAt: number;
}

export function mergeNodes(local: Record<string, CanvasNode>, incoming: CanvasNode): Record<string, CanvasNode> {
  const prev = local[incoming.id];
  if (prev && prev.updatedAt > incoming.updatedAt) return local;
  return { ...local, [incoming.id]: incoming };
}
`,
          },
        ],
        extensions: ['Export board cleanly to PNG and Mermaid flowchart text.'],
      },
    ],
  }),

  /* ------------------------------------------------------------------
   * 5. SQL, DUCKDB & ANALYTICS PROJECTS
   * ------------------------------------------------------------------ */
  buildProjectCourse({
    slug: 'sql-analytics-projects',
    domain: 'Analytics & BI',
    title: 'SQL & DuckDB Analytics Projects (Basic to Advanced)',
    blurb:
      'Build 6 production SQL analytics projects using DuckDB: Revenue Reconciliation, Gaps & Islands Sessionization, Funnel Marts, SCD Type 2, ASOF Joins & Lakehouse Audits.',
    outcomes: [
      'Master production window frames, QUALIFY, Gaps & Islands, and MERGE patterns',
      'Model cohort retention, attribution funnels, and Slowly Changing Dimensions',
      'Run multi-million-row analytics directly on Parquet via DuckDB',
    ],
    seeds: [
      {
        id: 'sql-proj-1-cohort',
        title: 'SaaS Subscription Cohort Retention & MRR Waterfall',
        tier: 'Beginner Project',
        stage: 'Phase 1 · Core Analytics SQL',
        duration: '2h 30m',
        summary: 'Compute monthly signup cohorts, Month-N retention percentages, and New/Expansion/Churn MRR movement.',
        problemStatement:
          'Subscription teams need crystal-clear visibility into customer retention curves and net revenue retention (NRR). Write clean DuckDB CTEs building a triangular cohort retention matrix.',
        stack: ['DuckDB', 'SQL CTEs', 'Cohort Matrix'],
        deliverables: [
          { title: 'Signup Cohort Assignment', detail: 'Compute MIN(date_trunc) per user_id cleanly.' },
          { title: 'Month Offset Pivot', detail: 'Track retention % at Month 0, Month 1, Month 3, Month 6.' },
          { title: 'MRR Movement Tags', detail: 'Classify New, Expansion, Contraction, and Churn via LAG().' },
        ],
        starterFiles: [
          {
            filename: 'cohort_retention.sql',
            language: 'sql',
            code: `WITH first_seen AS (
  SELECT user_id, date_trunc('month', MIN(event_date)) AS cohort_month
  FROM invoices
  GROUP BY user_id
)
SELECT
  f.cohort_month,
  date_diff('month', f.cohort_month, date_trunc('month', i.event_date)) AS month_num,
  COUNT(DISTINCT i.user_id) AS active_users
FROM invoices i
JOIN first_seen f USING (user_id)
GROUP BY 1, 2
ORDER BY 1, 2;
`,
          },
        ],
        extensions: ['Calculate Net Dollar Retention (NDR) per signup quarter.'],
        practice: sharedPractices.topRank,
      },
      {
        id: 'sql-proj-2-sessions',
        title: 'Gaps & Islands User Sessionization Engine',
        tier: 'Beginner Project',
        stage: 'Phase 1 · Core Analytics SQL',
        duration: '3h',
        summary: 'Group clickstream timestamps into 30-minute inactivity sessions using LAG() and cumulative SUM().',
        problemStatement:
          'Raw clickstream rows lack a session_id. Group events for every user into logical sessions whenever inactivity exceeds 30 minutes.',
        stack: ['SQL Window Functions', 'LAG()', 'DuckDB'],
        deliverables: [
          { title: 'Inactivity Flag CTE', detail: 'Compare current timestamp against LAG(ts) over user partition.' },
          { title: 'Running Session Counter', detail: 'Cumulative SUM(is_new_session) to assign unique session keys.' },
          { title: 'Session Funnel Summary', detail: 'Compute session duration seconds and landing/exit pages.' },
        ],
        starterFiles: [
          {
            filename: 'sessionization.sql',
            language: 'sql',
            code: `WITH lagged AS (
  SELECT
    user_id, ts, page,
    CASE WHEN date_diff('minute', LAG(ts) OVER (PARTITION BY user_id ORDER BY ts), ts) > 30
         OR LAG(ts) OVER (PARTITION BY user_id ORDER BY ts) IS NULL
         THEN 1 ELSE 0 END AS is_new
  FROM clicks
),
numbered AS (
  SELECT *, SUM(is_new) OVER (PARTITION BY user_id ORDER BY ts) AS session_num
  FROM lagged
)
SELECT user_id, session_num, MIN(ts) AS started_at, MAX(ts) AS ended_at, COUNT(*) AS events
FROM numbered
GROUP BY 1, 2;
`,
          },
        ],
        extensions: ['Also compute longest consecutive active-day streak per user.'],
      },
      {
        id: 'sql-proj-3-funnel',
        title: 'E-Commerce Ordered Funnel & Dropoff Attribution',
        tier: 'Intermediate Project',
        stage: 'Phase 2 · Product & Growth SQL',
        duration: '3h 30m',
        summary: 'Calculate strict chronological View -> Cart -> Checkout -> Purchase conversion rates.',
        problemStatement:
          'A user hitting checkout without viewing product first skews naive distinct counts. Enforce chronological step timestamps per session.',
        stack: ['DuckDB', 'Conditional Aggregations', 'QUALIFY'],
        deliverables: [
          { title: 'First-Step Timestamps', detail: 'Extract MIN(ts) per stage inside each user session.' },
          { title: 'Sequential Enforcement', detail: 'Validate view_ts <= cart_ts <= checkout_ts <= purchase_ts.' },
          { title: 'Dropoff Bottleneck Cut', detail: 'Slice conversion rates by device and traffic channel.' },
        ],
        starterFiles: [
          {
            filename: 'funnel.sql',
            language: 'sql',
            code: `WITH stages AS (
  SELECT
    session_id,
    MIN(CASE WHEN event = 'view' THEN ts END) AS t_view,
    MIN(CASE WHEN event = 'cart' THEN ts END) AS t_cart,
    MIN(CASE WHEN event = 'purchase' THEN ts END) AS t_buy
  FROM events
  GROUP BY 1
)
SELECT
  COUNT(t_view) AS views,
  COUNT(CASE WHEN t_cart >= t_view THEN 1 END) AS carts,
  COUNT(CASE WHEN t_buy >= t_cart AND t_cart >= t_view THEN 1 END) AS buys
FROM stages;
`,
          },
        ],
        extensions: ['Add 7-day click-through campaign attribution across multiple touches.'],
      },
      {
        id: 'sql-proj-4-scd2',
        title: 'Effective-Dated SCD Type 2 CDC Merge Warehouse',
        tier: 'Intermediate Project',
        stage: 'Phase 2 · Dimensional Modeling',
        duration: '4h',
        summary: 'Track historical customer plan/tier upgrades accurately with valid_from / valid_to ranges.',
        problemStatement:
          'Overwriting dimension attributes corrupts historical revenue splits. Implement idempotent SCD Type-2 history tracking so queries accurately join orders to the tier active at purchase time.',
        stack: ['SQL MERGE', 'SCD Type 2', 'DuckDB / Postgres'],
        deliverables: [
          { title: 'Hash Change Detection', detail: 'Compare MD5/SHA row attributes to skip unchanged updates.' },
          { title: 'Expire & Insert Cycle', detail: 'Close prior is_current=TRUE rows cleanly before inserting new.' },
          { title: 'Point-in-Time Join Proof', detail: 'Join orders BETWEEN valid_from AND valid_to cleanly.' },
        ],
        starterFiles: [
          {
            filename: 'scd2_query.sql',
            language: 'sql',
            code: `SELECT
  o.order_id,
  o.order_ts,
  o.amount,
  c.plan_tier AS historical_tier
FROM orders o
JOIN dim_customers_scd2 c
  ON o.customer_id = c.customer_id
 AND o.order_ts >= c.valid_from
 AND o.order_ts < COALESCE(c.valid_to, TIMESTAMP '9999-12-31');
`,
          },
        ],
        extensions: ['Build automated gap/overlap assertion tests verifying continuous history.'],
      },
      {
        id: 'sql-proj-5-asof',
        title: 'Point-in-Time ASOF Stock Quote & Slippage Matcher',
        tier: 'Advanced Project',
        stage: 'Phase 3 · Time-Series Analytics',
        duration: '4h 30m',
        summary: 'Match executed trade timestamps to the exact latest prevailing bid/ask market quote using ASOF JOIN.',
        problemStatement:
          'Equi-joins miss high-frequency timestamps by milliseconds, while inequality joins blow up memory O(n*m). Use DuckDB native ASOF JOIN to benchmark sub-second slippage attribution.',
        stack: ['DuckDB', 'ASOF JOIN', 'Parquet'],
        deliverables: [
          { title: 'ASOF Nearest-Prior Match', detail: 'Match trades.ts >= quotes.ts partitioned by ticker symbol.' },
          { title: 'Execution Slippage BPS', detail: 'Compute basis points variance vs midpoint quote at execution.' },
          { title: 'Broker Ranking Mart', detail: 'Rank routing venues by median slippage & fill speed.' },
        ],
        starterFiles: [
          {
            filename: 'asof_slippage.sql',
            language: 'sql',
            code: `SELECT
  t.trade_id,
  t.symbol,
  t.exec_ts,
  t.exec_price,
  q.mid_price,
  ROUND(((t.exec_price - q.mid_price) / q.mid_price) * 10000, 2) AS slippage_bps
FROM trades t
ASOF JOIN quotes q
  ON t.symbol = q.symbol
 AND t.exec_ts >= q.quote_ts;
`,
          },
        ],
        extensions: ['Benchmark 5M rows Parquet ASOF speed vs range-join baseline.'],
      },
      {
        id: 'sql-proj-6-quality-mart',
        title: 'Automated Data Quality & Financial Audit SQL Suite',
        tier: 'Final Capstone',
        stage: 'Phase 4 · Production Capstone',
        duration: '6h',
        summary: 'Run automated referential integrity, double-entry balance, and Z-score volume drift SQL gates.',
        problemStatement:
          'Broken pipelines silently feed executives inaccurate numbers. Build a standalone SQL audit runner checking orphan keys, zero-sum ledger balances, and sudden row-count drops.',
        stack: ['DuckDB', 'SQL Assertions', 'Python Runner'],
        deliverables: [
          { title: 'Zero-Sum Ledger Check', detail: 'Verify every transaction_id balances debits == credits.' },
          { title: '7-Day Volume Z-Score', detail: 'Flag days where ingestion counts drop > 2.5 std deviations.' },
          { title: 'CI Exit-Code Reporter', detail: 'Fail build cleanly with markdown discrepancy table.' },
        ],
        starterFiles: [
          {
            filename: 'audit_checks.sql',
            language: 'sql',
            code: `SELECT transaction_id, SUM(debit - credit) AS imbalance
FROM ledger_entries
GROUP BY 1
HAVING ABS(SUM(debit - credit)) > 0.001;
`,
          },
        ],
        extensions: ['Export weekly audit scorecard JSON to Tech Journal Insights.'],
      },
    ],
  }),

  /* ------------------------------------------------------------------
   * 6. SNOWFLAKE & DATA ENGINEERING PROJECTS
   * ------------------------------------------------------------------ */
  buildProjectCourse({
    slug: 'snowflake-de-projects',
    domain: 'Data Engineering',
    title: 'Snowflake & Data Engineering Projects (Basic to Advanced)',
    blurb:
      'Build 6 production warehouse & pipeline systems: Medallion ETL, RBAC PII Masking, Kafka DLQ Guard, PySpark Salted Joins, Dynamic Tables CDC & FinOps Governance.',
    outcomes: [
      'Architect Snowflake RBAC, Dynamic Tables, Streams/Tasks & FinOps credit audits',
      'Solve skewed distributed Spark joins and Kafka schema evolution + DLQ replay',
      'Implement Apache Iceberg medallion pipelines cleanly from Bronze to Gold',
    ],
    seeds: [
      {
        id: 'de-proj-1-medallion',
        title: 'Bronze-Silver-Gold Medallion DuckDB/Snowflake ETL',
        tier: 'Beginner Project',
        stage: 'Phase 1 · Medallion Foundations',
        duration: '3h',
        summary: 'Flatten nested JSON events from Bronze into deduplicated Silver tables and Gold KPI aggregations.',
        problemStatement:
          'Raw event ingestion contains schema variations and duplicates. Build clean layered SQL transformations separating raw landing, typed deduplication, and business marts.',
        stack: ['Snowflake / DuckDB', 'SQL QUALIFY', 'JSON'],
        deliverables: [
          { title: 'Bronze Variant Landing', detail: 'Preserve raw event payload + _ingested_at metadata intact.' },
          { title: 'Silver QUALIFY Dedup', detail: 'Deduplicate by event_id keeping latest timestamp via QUALIFY.' },
          { title: 'Gold Materialized Mart', detail: 'Publish daily revenue & active user tables cleanly.' },
        ],
        starterFiles: [
          {
            filename: 'silver_dedup.sql',
            language: 'sql',
            code: `CREATE OR REPLACE TABLE silver_orders AS
SELECT
  raw:order_id::STRING AS order_id,
  raw:user_id::STRING AS user_id,
  raw:amount::NUMBER(12,2) AS amount,
  TRY_TO_TIMESTAMP_NTZ(raw:created_at::STRING) AS created_at
FROM bronze_orders_raw
QUALIFY ROW_NUMBER() OVER (PARTITION BY raw:order_id::STRING ORDER BY _ingested_at DESC) = 1;
`,
          },
        ],
        extensions: ['Add incremental MERGE strategy to process only new watermarks.'],
        practice: sharedPractices.dedupe,
      },
      {
        id: 'de-proj-2-rbac-masking',
        title: 'Tag-Driven Row-Access & Dynamic PII Masking Framework',
        tier: 'Beginner Project',
        stage: 'Phase 1 · Cloud Governance',
        duration: '3h',
        summary: 'Protect email/SSN columns across roles and enforce region-scoped ROW ACCESS POLICY in Snowflake.',
        problemStatement:
          'Analysts in US and EU regions share warehouse tables but must never see each other’s PII. Implement tag-based Dynamic Data Masking and row-level filters.',
        stack: ['Snowflake', 'Object Tags', 'Masking & Row Policies'],
        deliverables: [
          { title: 'PII Tag Taxonomy', detail: 'Attach sensitivity tags (PUBLIC, CONFIDENTIAL, PII) to columns.' },
          { title: 'Dynamic Masking Policy', detail: 'Reveal plain emails only to PII_ADMIN, hash SHA2 for analysts.' },
          { title: 'Row Access Region Filter', detail: 'Restrict regional analyst roles automatically via mapping table.' },
        ],
        starterFiles: [
          {
            filename: 'governance.sql',
            language: 'sql',
            code: `CREATE OR REPLACE MASKING POLICY mask_email_policy AS (val STRING) RETURNS STRING ->
  CASE
    WHEN IS_ROLE_IN_SESSION('PII_ADMIN') THEN val
    ELSE CONCAT('***@', SPLIT_PART(val, '@', 2))
  END;
`,
          },
        ],
        extensions: ['Audit policy attachment coverage dynamically via ACCOUNT_USAGE.POLICY_REFERENCES.'],
      },
      {
        id: 'de-proj-3-kafka-dlq',
        title: 'Schema-Validated Kafka Consumer & DLQ Replay Tool',
        tier: 'Intermediate Project',
        stage: 'Phase 2 · Streaming Engineering',
        duration: '4h',
        summary: 'Validate incoming Kafka events against schema contracts and quarantine poison pills into a Dead-Letter topic.',
        problemStatement:
          'A single malformed event shouldn’t crash an entire consumer group in an infinite retry loop. Route failing records with full error metadata to DLQ and provide a CLI replay tool.',
        stack: ['Python', 'Kafka / Redpanda', 'Pydantic Schema', 'DLQ'],
        deliverables: [
          { title: 'Contract Validation Gate', detail: 'Validate field types and required keys before DB writes.' },
          { title: 'DLQ Envelope Wrapper', detail: 'Attach original topic, partition, offset & stacktrace cleanly.' },
          { title: 'Idempotent Replay CLI', detail: 'Republish fixed DLQ events safely after schema patch.' },
        ],
        starterFiles: [
          {
            filename: 'consumer_dlq.py',
            language: 'python',
            code: `def route_message(raw_event: dict, validator):
    try:
        clean = validator(raw_event)
        return {"status": "ok", "record": clean}
    except Exception as exc:
        return {
            "status": "dlq",
            "payload": raw_event,
            "error": str(exc),
        }
`,
          },
        ],
        extensions: ['Add consumer lag Prometheus gauge alerts.'],
      },
      {
        id: 'de-proj-4-spark-skew',
        title: 'PySpark Skewed-Join Salt & Compaction Optimizer',
        tier: 'Intermediate Project',
        stage: 'Phase 2 · Distributed Compute',
        duration: '4h 30m',
        summary: 'Eliminate 99%-stuck Spark straggler tasks caused by hot null/guest keys via deterministic join salting.',
        problemStatement:
          'When 40% of clickstream rows belong to guest_user_0, one Spark executor OOMs while 99 sit idle. Implement deterministic salt-key expansion to balance shuffle partitions evenly.',
        stack: ['PySpark', 'Delta / Parquet', 'Join Salting'],
        deliverables: [
          { title: 'Hot-Key Detector', detail: 'Identify keys exceeding 1% total partition volume dynamically.' },
          { title: 'Salted Fact + Replicated Dim', detail: 'Append 0..N random salt to fact and explode small dimension.' },
          { title: 'Small-File Bin-Packer', detail: 'Coalesce fragmented output partitions into clean 128MB Parquet files.' },
        ],
        starterFiles: [
          {
            filename: 'salted_join.py',
            language: 'python',
            code: `def apply_deterministic_salt(rows, hot_key: str, salt_buckets: int = 8):
    out = []
    for idx, r in enumerate(rows):
        salt = (idx % salt_buckets) if r["key"] == hot_key else 0
        out.append({**r, "salted_key": f"{r['key']}::{salt}"})
    return out
`,
          },
        ],
        extensions: ['Compare shuffle spill bytes with and without Spark AQE enabled.'],
      },
      {
        id: 'de-proj-5-dynamic-tables',
        title: 'Snowflake Dynamic Tables & Streams CDC Pipeline',
        tier: 'Advanced Project',
        stage: 'Phase 3 · Declarative Pipelines',
        duration: '5h',
        summary: 'Replace fragile cron tasks with declarative Dynamic Tables maintaining 5-minute TARGET_LAG freshness.',
        problemStatement:
          'Hand-written cron dependencies break when upstream steps take longer than scheduled. Chain declarative Dynamic Tables with automated incremental refresh.',
        stack: ['Snowflake Dynamic Tables', 'Streams', 'SQL'],
        deliverables: [
          { title: 'Bronze-to-Silver Dynamic Table', detail: 'Configure TARGET_LAG = "5 minutes" with incremental mode.' },
          { title: 'Downstream Lag Inheritance', detail: 'Set Gold mart to TARGET_LAG = DOWNSTREAM.' },
          { title: 'LAG & Cost Observer', detail: 'Query DYNAMIC_TABLE_REFRESH_HISTORY for incremental efficiency.' },
        ],
        starterFiles: [
          {
            filename: 'dynamic_pipeline.sql',
            language: 'sql',
            code: `CREATE OR REPLACE DYNAMIC TABLE gold_daily_metrics
  TARGET_LAG = '5 minutes'
  WAREHOUSE = analytics_wh
AS
SELECT
  DATE_TRUNC('day', created_at) AS metric_day,
  COUNT(DISTINCT user_id) AS buyers,
  SUM(amount) AS gross_revenue
FROM silver_orders
GROUP BY 1;
`,
          },
        ],
        extensions: ['Configure zero-copy clone PR staging tests before production cutover.'],
      },
      {
        id: 'de-proj-6-finops-control',
        title: 'Snowflake Credit FinOps & Warehouse Guardrail App',
        tier: 'Final Capstone',
        stage: 'Phase 4 · Warehouse FinOps Capstone',
        duration: '7h',
        summary: 'Detect remote disk spillage, idle warehouse burn, and runaway Cartesian joins across ACCOUNT_USAGE.',
        problemStatement:
          'Cloud data warehouse bills silently double from oversized warehouses and missing auto-suspend rules. Build SQL diagnostics + resource monitors tracking cost per query team cleanly.',
        stack: ['Snowflake ACCOUNT_USAGE', 'SQL', 'Resource Monitors'],
        deliverables: [
          { title: 'Spillage Profiler Query', detail: 'Flag queries with BYTES_SPILLED_TO_REMOTE_STORAGE > 0.' },
          { title: 'Warehouse Idle Efficiency', detail: 'Identify X-Large warehouses utilized <15% during idle stretches.' },
          { title: 'Automated Quota Guard', detail: 'Wire multi-tier Resource Monitors (75% notify, 100% suspend).' },
        ],
        starterFiles: [
          {
            filename: 'finops_audit.sql',
            language: 'sql',
            code: `SELECT
  WAREHOUSE_NAME,
  COUNT(*) AS total_queries,
  SUM(BYTES_SPILLED_TO_REMOTE_STORAGE) / 1e9 AS remote_spill_gb,
  AVG(TOTAL_ELAPSED_TIME) / 1000.0 AS avg_sec
FROM SNOWFLAKE.ACCOUNT_USAGE.QUERY_HISTORY
WHERE START_TIME >= DATEADD('day', -7, CURRENT_TIMESTAMP())
GROUP BY 1
ORDER BY remote_spill_gb DESC;
`,
          },
        ],
        extensions: ['Expose via Streamlit in Snowflake dashboard for one-click right-sizing.'],
      },
    ],
  }),

  /* ------------------------------------------------------------------
   * 7. RUST & GO SYSTEMS PROJECTS
   * ------------------------------------------------------------------ */
  buildProjectCourse({
    slug: 'rust-go-systems-projects',
    domain: 'Backend & Career',
    title: 'Rust & Go Systems Projects (Basic to Advanced)',
    blurb:
      'Build 6 systems engineering projects in Rust and Go: Zero-Copy Log Scrubber, Bounded Worker Pools, Concurrent LRU, L7 Reverse Proxy, WAL/LSM Store & Quorum KV.',
    outcomes: [
      'Write idiomatic zero-copy Rust scanners, lock-guarded caches & WAL engines',
      'Build production Go worker pools, health-checked proxies & graceful shutdowns',
      'Verify memory safety, race freedom & latency under concurrent benchmarks',
    ],
    seeds: [
      {
        id: 'sys-proj-1-scrubber',
        title: 'Zero-Copy PII Log Redaction CLI (Rust)',
        tier: 'Beginner Project',
        stage: 'Phase 1 · Rust Foundations',
        duration: '3h',
        summary: 'Mask emails, Bearer tokens, and credit cards across streaming stdin lines with minimal allocations.',
        problemStatement:
          'Production logs frequently leak Authorization headers and user emails. Write a blazing-fast Rust CLI filter scanning BufRead lines in a single pass.',
        stack: ['Rust', 'BufRead', 'Regex/Bytes', 'Cargo Tests'],
        deliverables: [
          { title: 'Streaming Stdin Reader', detail: 'Process multi-GB log streams in constant <4MB RSS memory.' },
          { title: 'Safe Token Masking', detail: 'Redact Bearer secrets and cards cleanly while preserving prefixes.' },
          { title: 'Criterion Benchmark', detail: 'Verify throughput > 250MB/sec locally.' },
        ],
        starterFiles: [
          {
            filename: 'src/lib.rs',
            language: 'rust',
            code: `pub fn mask_bearer(line: &str) -> String {
    if let Some(idx) = line.find("Bearer ") {
        let end = line[idx + 7..].find(' ').map(|e| idx + 7 + e).unwrap_or(line.len());
        let mut out = String::with_capacity(line.len());
        out.push_str(&line[..idx + 7]);
        out.push_str("[REDACTED]");
        out.push_str(&line[end..]);
        out
    } else {
        line.to_string()
    }
}
`,
          },
        ],
        extensions: ['Replace dynamic String allocation with Cow<str> when line is clean.'],
        practice: sharedPractices.dedupe,
      },
      {
        id: 'sys-proj-2-go-pool',
        title: 'Graceful-Shutdown Go Worker Pool & Metrics Endpoint',
        tier: 'Beginner Project',
        stage: 'Phase 1 · Go Concurrency',
        duration: '3h',
        summary: 'Coordinate N bounded goroutines over channels, respect context cancellation, and drain active jobs on SIGTERM.',
        problemStatement:
          'Unbounded `go func()` spawning exhausts memory under traffic bursts. Build a bounded Go worker pool tracking inflight jobs and draining cleanly on shutdown.',
        stack: ['Go', 'Goroutines', 'context', 'sync.WaitGroup'],
        deliverables: [
          { title: 'Bounded Job Channel', detail: 'Apply backpressure cleanly when queue capacity is reached.' },
          { title: 'Context Deadline Safety', detail: 'Abort stalled jobs cleanly via ctx.Done().' },
          { title: 'Race-Detector Verified', detail: 'Pass `go test -race ./...` under concurrent stress.' },
        ],
        starterFiles: [
          {
            filename: 'pool.go',
            language: 'go',
            code: `package pool

import (
	"context"
	"sync"
)

func RunPool(ctx context.Context, workers int, jobs <-chan func(context.Context)) {
	var wg sync.WaitGroup
	for i := 0; i < workers; i++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
			for {
				select {
				case <-ctx.Done():
					return
				case job, ok := <-jobs:
					if !ok {
						return
					}
					job(ctx)
				}
			}
		}()
	}
	wg.Wait()
}
`,
          },
        ],
        extensions: ['Add Prometheus counter metrics for completed & dropped tasks.'],
      },
      {
        id: 'sys-proj-3-l7-proxy',
        title: 'Health-Checked Reverse Proxy & Load Balancer (Go)',
        tier: 'Intermediate Project',
        stage: 'Phase 2 · Network Infrastructure',
        duration: '4h 30m',
        summary: 'Distribute HTTP traffic across upstreams via Least-Connections with active background health probes.',
        problemStatement:
          'Routing requests to crashed backend instances causes cascading user errors. Build a Go reverse proxy marking unhealthy backends down and rebalancing live traffic automatically.',
        stack: ['Go', 'net/http/httputil', 'atomic', 'Load Balancing'],
        deliverables: [
          { title: 'Active Probe Loop', detail: 'Ping /health every 5s and flip atomic alive bit safely.' },
          { title: 'Least-Connections Picker', detail: 'Route each request to alive backend with fewest active requests.' },
          { title: '502 Fallback Resilience', detail: 'Retry idempotent GET requests onto next healthy upstream.' },
        ],
        starterFiles: [
          {
            filename: 'balancer.go',
            language: 'go',
            code: `package proxy

import "sync/atomic"

type Backend struct {
	URL         string
	Alive       atomic.Bool
	ActiveConns atomic.Int64
}

func PickLeastConn(pool []*Backend) *Backend {
	var best *Backend
	for _, b := range pool {
		if !b.Alive.Load() {
			continue
		}
		if best == nil || b.ActiveConns.Load() < best.ActiveConns.Load() {
			best = b
		}
	}
	return best
}
`,
          },
        ],
        extensions: ['Add TLS termination and weighted round-robin canary percentages.'],
      },
      {
        id: 'sys-proj-4-concurrent-lru',
        title: 'Sharded Concurrent O(1) Cache Engine (Rust)',
        tier: 'Intermediate Project',
        stage: 'Phase 2 · Lock Contention Reduction',
        duration: '4h 30m',
        summary: 'Reduce mutex lock contention 16x using key-hashed shard buckets under Rust RwLock.',
        problemStatement:
          'A single global mutex turns concurrent cache lookups into a serial bottleneck. Partition keyspace across 16 independent shards using FNV/SipHash routing.',
        stack: ['Rust', 'parking_lot / RwLock', 'VecDeque', 'Benchmarks'],
        deliverables: [
          { title: '16-Way Key Sharding', detail: 'Route keys deterministically via hash % N_SHARDS.' },
          { title: 'TTL + Capacity Guard', detail: 'Evict oldest items when shard hits per-bucket limit.' },
          { title: 'Multi-Thread Benchmark', detail: 'Compare throughput across 1 vs 16 shards cleanly.' },
        ],
        starterFiles: [
          {
            filename: 'src/shard.rs',
            language: 'rust',
            code: `use std::collections::hash_map::DefaultHasher;
use std::hash::{Hash, Hasher};

pub fn shard_index<K: Hash>(key: &K, shards: usize) -> usize {
    let mut hasher = DefaultHasher::new();
    key.hash(&mut hasher);
    (hasher.finish() as usize) % shards
}
`,
          },
        ],
        extensions: ['Implement TinyLFU admission filter preventing one-hit scan pollution.'],
      },
      {
        id: 'sys-proj-5-wal-lsm',
        title: 'Crash-Safe WAL & SSTable Storage Engine (Rust)',
        tier: 'Advanced Project',
        stage: 'Phase 3 · Storage Internals',
        duration: '6h',
        summary: 'Persist writes to an append-only CRC32 Write-Ahead Log, buffer in a sorted MemTable, and flush SSTables.',
        problemStatement:
          'In-memory KV stores lose everything on power loss. Build durable append-only WAL frames with CRC32 checksum verification, BTreeMap MemTable, and SSTable compaction.',
        stack: ['Rust', 'Binary IO', 'CRC32', 'LSM-Tree'],
        deliverables: [
          { title: 'Checksummed WAL Frames', detail: 'Detect and stop safely on partial torn tail writes after crash.' },
          { title: 'Immutable SSTable Flush', detail: 'Persist sorted runs with footer sparse index cleanly.' },
          { title: 'Tombstone Compaction', detail: 'Merge multiple SSTables dropping deleted keys permanently.' },
        ],
        starterFiles: [
          {
            filename: 'src/wal.rs',
            language: 'rust',
            code: `use std::collections::BTreeMap;

pub struct MemTable {
    entries: BTreeMap<String, Option<String>>,
    approx_bytes: usize,
}

impl MemTable {
    pub fn new() -> Self { Self { entries: BTreeMap::new(), approx_bytes: 0 } }
    pub fn put(&mut self, k: String, v: String) {
        self.approx_bytes += k.len() + v.len();
        self.entries.insert(k, Some(v));
    }
    pub fn delete(&mut self, k: String) {
        self.approx_bytes += k.len();
        self.entries.insert(k, None);
    }
}
`,
          },
        ],
        extensions: ['Add per-SSTable Bloom filters to avoid wasted disk seeks on misses.'],
      },
      {
        id: 'sys-proj-6-quorum-kv',
        title: 'Partitioned Quorum N/W/R Key-Value Cluster (Go)',
        tier: 'Final Capstone',
        stage: 'Phase 4 · Distributed Capstone',
        duration: '8h',
        summary: 'Route keys via Consistent Hashing with virtual nodes and enforce W + R > N quorum reads/writes.',
        problemStatement:
          'Single-node storage cannot survive machine outages. Build a multi-node Go cluster coordinating consistent hashing, versioned writes, and read-repair reconciliation.',
        stack: ['Go', 'Consistent Hashing', 'HTTP/gRPC', 'Fault Tolerance'],
        deliverables: [
          { title: 'Virtual-Node Hash Ring', detail: 'Assign 100 vnodes per physical node for uniform spread.' },
          { title: 'Quorum Coordinator', detail: 'Require W acks on write and resolve newest version across R reads.' },
          { title: 'Async Read-Repair', detail: 'Push stale replica catchup updates cleanly in background.' },
        ],
        starterFiles: [
          {
            filename: 'quorum.go',
            language: 'go',
            code: `package cluster

type VersionedValue struct {
	Value   string
	Version int64
}

func PickNewest(replicas []VersionedValue) (VersionedValue, bool) {
	if len(replicas) == 0 {
		return VersionedValue{}, false
	}
	best := replicas[0]
	for _, r := range replicas[1:] {
		if r.Version > best.Version {
			best = r
		}
	}
	return best, true
}
`,
          },
        ],
        extensions: ['Simulate killing 1 of 3 nodes and verify 100% read/write continuity.'],
      },
    ],
  }),

  /* ------------------------------------------------------------------
   * 8. CLOUD, DEVOPS & SECURITY PROJECTS
   * ------------------------------------------------------------------ */
  buildProjectCourse({
    slug: 'cloud-devops-security-projects',
    domain: 'Cloud & DevOps',
    title: 'Cloud, DevOps & AppSec Projects (Basic to Advanced)',
    blurb:
      'Build 6 production infra & security systems: Distroless Docker + SBOM Gates, OAuth2/PKCE Servers, Terraform Drift Guards, Prometheus SLOs, K8s Operators & mTLS.',
    outcomes: [
      'Harden containers with rootless multi-stage builds, SBOMs & OPA policies',
      'Automate Terraform infra drift detection and Prometheus burn-rate SLOs',
      'Implement PKCE auth security and zero-trust microservice isolation',
    ],
    seeds: [
      {
        id: 'sec-proj-1-distroless',
        title: 'Rootless Multi-Stage Docker + SBOM CVE Gate',
        tier: 'Beginner Project',
        stage: 'Phase 1 · Secure Containers',
        duration: '2h 30m',
        summary: 'Shrink container images by 80%, run non-root UID, generate SBOMs, and fail CI builds on High CVEs.',
        problemStatement:
          'Default language base images ship compilers, shells, and hundreds of CVEs into production. Build a locked-down multi-stage Dockerfile with automated Trivy/Syft CI checks.',
        stack: ['Docker', 'Distroless', 'Trivy / Syft', 'GitHub Actions'],
        deliverables: [
          { title: 'Builder vs Runtime Split', detail: 'Compile artifacts cleanly and copy into distroless image.' },
          { title: 'Non-Root USER 65532', detail: 'Drop all Linux capabilities and run read-only rootfs.' },
          { title: 'CI Vulnerability Gate', detail: 'Fail builds cleanly on HIGH/CRITICAL OS package CVEs.' },
        ],
        starterFiles: [
          {
            filename: 'Dockerfile',
            language: 'dockerfile',
            code: `FROM node:22-slim AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY . .
RUN npm run build

FROM gcr.io/distroless/nodejs22-debian12:nonroot
WORKDIR /app
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
USER 65532:65532
CMD ["dist/server.js"]
`,
          },
        ],
        extensions: ['Sign container digests using Sigstore Cosign keyless OIDC.'],
        practice: sharedPractices.validatePort,
      },
      {
        id: 'sec-proj-2-pkce',
        title: 'PKCE-Hardened OAuth2 & Rotating Refresh Token Server',
        tier: 'Beginner Project',
        stage: 'Phase 1 · AppSec Identity',
        duration: '3h 30m',
        summary: 'Implement SHA-256 PKCE code_verifier verification and reuse-detecting refresh token rotation.',
        problemStatement:
          'SPA and mobile OAuth clients cannot safely store client secrets. Implement RFC 7636 S256 PKCE verification and revoke whole token families if a rotated refresh token is replayed.',
        stack: ['TypeScript / Python', 'SHA-256', 'OAuth2 PKCE', 'Tests'],
        deliverables: [
          { title: 'S256 Challenge Verifier', detail: 'Compare BASE64URL(SHA256(code_verifier)) === code_challenge.' },
          { title: 'Single-Use Auth Codes', detail: 'Invalidate authorization code immediately after first exchange.' },
          { title: 'Refresh Reuse Shield', detail: 'Revoke entire session family if old refresh token replays.' },
        ],
        starterFiles: [
          {
            filename: 'pkce.ts',
            language: 'typescript',
            code: `import crypto from 'node:crypto';

export function computeS256Challenge(verifier: string): string {
  return crypto
    .createHash('sha256')
    .update(verifier)
    .digest('base64url');
}

export function verifyPkce(verifier: string, expectedChallenge: string): boolean {
  const actual = computeS256Challenge(verifier);
  return crypto.timingSafeEqual(Buffer.from(actual), Buffer.from(expectedChallenge));
}
`,
          },
        ],
        extensions: ['Bind tokens to HttpOnly + SameSite=Strict cookies on web BFF layer.'],
      },
      {
        id: 'sec-proj-3-terraform',
        title: 'Drift-Checked Multi-Env Terraform IaC Stack',
        tier: 'Intermediate Project',
        stage: 'Phase 2 · Cloud Infrastructure',
        duration: '4h',
        summary: 'Provision modular private-subnet VPC + DB stacks tested locally on LocalStack with automated drift alerts.',
        problemStatement:
          'Manual console hotfixes create silent infra drift that breaks production deploys later. Package reusable Terraform modules validated by tfsec and scheduled plan-only drift runs.',
        stack: ['Terraform', 'LocalStack', 'tfsec', 'GitHub Actions'],
        deliverables: [
          { title: 'Private Subnet Isolation', detail: 'Ensure database security groups allow traffic from app tier only.' },
          { title: 'Remote State & Lock', detail: 'Configure S3/DynamoDB or Terraform Cloud locking cleanly.' },
          { title: 'Scheduled Drift Cron', detail: 'Run `terraform plan -detailed-exitcode` nightly to alert.' },
        ],
        starterFiles: [
          {
            filename: 'modules/app_tier/variables.tf',
            language: 'hcl',
            code: `variable "env" {
  type        = string
  validation {
    condition     = contains(["dev", "staging", "prod"], var.env)
    error_message = "Environment must be dev, staging, or prod."
  }
}

variable "vpc_cidr" {
  type    = string
  default = "10.20.0.0/16"
}
`,
          },
        ],
        extensions: ['Add OPA Conftest policy denying 0.0.0.0/0 SSH ingress rules.'],
      },
      {
        id: 'sec-proj-4-slo-prom',
        title: 'Grafana & Prometheus Error-Budget Burn-Rate Monitor',
        tier: 'Intermediate Project',
        stage: 'Phase 2 · SRE & Observability',
        duration: '4h',
        summary: 'Define multi-window burn-rate alerts protecting a 99.9% availability SLO without noisy false alarms.',
        problemStatement:
          'Naive CPU alerts page engineers unnecessarily while silent 5xx blips drain customer trust. Track error budgets cleanly with Prometheus recording rules and multi-window burn alerts.',
        stack: ['Prometheus', 'PromQL', 'Grafana', 'YAML'],
        deliverables: [
          { title: 'RED Telemetry Rules', detail: 'Record per-route request rate, error ratio & p99 histogram quantiles.' },
          { title: 'Fast & Slow Burn Alerts', detail: 'Alert immediately when 2% monthly error budget burns in 1h.' },
          { title: 'SLO Dashboard JSON', detail: 'Render Remaining Error Budget % widget cleanly.' },
        ],
        starterFiles: [
          {
            filename: 'slo_rules.yml',
            language: 'yaml',
            code: `groups:
  - name: api_slo_burn
    rules:
      - record: job:http_error_ratio:rate5m
        expr: |
          sum(rate(http_requests_total{status=~"5.."}[5m]))
          /
          sum(rate(http_requests_total[5m]))
`,
          },
        ],
        extensions: ['Correlate alert spikes directly with OTel trace IDs in Grafana Tempo.'],
      },
      {
        id: 'sec-proj-5-k8s-reconciler',
        title: 'Self-Healing Kubernetes Health & Quota Controller',
        tier: 'Advanced Project',
        stage: 'Phase 3 · Platform Engineering',
        duration: '5h 30m',
        summary: 'Write a Kubernetes controller loop enforcing namespace resource limits and capturing OOM pod diagnostics.',
        problemStatement:
          'Pods crash-looping overnight wipe out ephemeral container logs before morning triage. Build a Kubernetes reconciler watching CrashLoopBackOff events and archiving pre-crash logs automatically.',
        stack: ['Go', 'Kubernetes API', 'controller-runtime', 'OPA'],
        deliverables: [
          { title: 'Idempotent Reconcile Loop', detail: 'Observe pod state cleanly without duplicating archive tasks.' },
          { title: 'OPA Gatekeeper Admission', detail: 'Block pods deployed without explicit memory limits or :latest.' },
          { title: 'Kind Cluster Verification', detail: 'Verify end-to-end inside a local Kind cluster.' },
        ],
        starterFiles: [
          {
            filename: 'reconciler.go',
            language: 'go',
            code: `package operator

import "context"

type PodHealth struct {
	Name          string
	RestartCount  int32
	OOMKilled     bool
}

func NeedsDiagnosticCapture(p PodHealth) bool {
	return p.OOMKilled || p.RestartCount >= 3
}

func ArchivePodDiagnostics(ctx context.Context, pod string) error {
	_ = ctx
	_ = pod
	return nil
}
`,
          },
        ],
        extensions: ['Auto-post root-cause summary + container exit code to Slack webhook.'],
      },
      {
        id: 'sec-proj-6-zerotrust-preview',
        title: 'Zero-Trust mTLS & Ephemeral PR Preview Platform',
        tier: 'Final Capstone',
        stage: 'Phase 4 · Security & Platform Capstone',
        duration: '8h',
        summary: 'Combine GitHub PR webhooks, isolated namespaces, mTLS identity verification, and automatic PR-close cleanup.',
        problemStatement:
          'Shared staging environments suffer from merge bottlenecks and cross-service contamination. Build a platform blueprint spawning isolated, mTLS-authenticated preview environments on every PR.',
        stack: ['Terraform', 'Kubernetes', 'mTLS / OIDC', 'GitHub Actions'],
        deliverables: [
          { title: 'PR-Scoped Namespace Spec', detail: 'Generate isolated preview-{pr} manifests with network policies.' },
          { title: 'Short-Lived mTLS Identity', detail: 'Rotate peer TLS certs cleanly using automated CA bundles.' },
          { title: 'Auto-Teardown Hook', detail: 'Reclaim cluster compute automatically within 60s of PR merge.' },
        ],
        starterFiles: [
          {
            filename: 'preview_spec.py',
            language: 'python',
            code: `def preview_namespace(repo: str, pr_number: int) -> str:
    safe_repo = "".join(c if c.isalnum() else "-" for c in repo.lower())[:28].strip("-")
    return f"pr-{pr_number}-{safe_repo}"
`,
          },
        ],
        extensions: ['Post clickable preview URL + Lighthouse perf badge onto the GitHub PR comment.'],
      },
    ],
  }),
];
