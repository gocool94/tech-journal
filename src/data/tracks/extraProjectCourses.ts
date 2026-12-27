import type { LearnTopic, Lesson, LessonPractice, LessonProjectSpec, TrackDomain } from '../sharedPractices';
import { sharedPractices } from '../sharedPractices';

interface ExtraSeed {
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
}

function makeCourse(params: {
  slug: string;
  domain: TrackDomain;
  title: string;
  blurb: string;
  outcomes: string[];
  seeds: ExtraSeed[];
}): LearnTopic {
  const lessons: Lesson[] = params.seeds.map((seed, idx) => ({
    id: seed.id,
    number: idx + 1,
    title: `Project ${idx + 1}: ${seed.title}`,
    stage: seed.stage,
    duration: seed.duration,
    summary: seed.summary,
    keyPoints: [
      `${seed.tier} milestone built with ${seed.stack.join(' + ')}`,
      seed.deliverables[0]?.detail ?? seed.problemStatement,
      seed.deliverables[1]?.detail ?? 'Automated tests + clean production contracts',
    ],
    codeSnippet: {
      label: seed.starterFiles[0]?.filename ?? 'app.py',
      code: seed.starterFiles[0]?.code ?? '',
    },
    practice: seed.practice ?? sharedPractices.dedupe,
    project: {
      projectNumber: idx + 1,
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
  }));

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

export const extraProjectCourses: LearnTopic[] = [
  /* ------------------------------------------------------------------
   * 9. BACKEND PYTHON PROJECTS (ALL STACKS: FLASK, FASTAPI, DJANGO, CELERY, GRAPHQL, GRPC)
   * ------------------------------------------------------------------ */
  makeCourse({
    slug: 'backend-python-projects',
    domain: 'Backend & Career',
    title: 'Backend Python Projects: All Frameworks (Django, FastAPI, Celery & gRPC)',
    blurb:
      'Complete Backend Python project syllabus covering Flask, FastAPI Async SQLAlchemy, Django DRF Multi-Tenant RBAC, Celery Workers, GraphQL DataLoaders, gRPC & SaaS Capstone.',
    outcomes: [
      'Master every major Python backend framework: Flask, FastAPI, Django DRF & Celery',
      'Build GraphQL DataLoaders, WebSocket hubs, gRPC services & zero-downtime DB migrations',
      'Ship a full multi-tenant Python backend SaaS with Stripe-style billing & rate limiting',
    ],
    seeds: [
      {
        id: 'bpy-1-flask',
        title: 'Flask Blueprint Auth & Audit-Logged Notes Service',
        tier: 'Beginner Project',
        stage: 'Phase 1 · Flask & WSGI Basics',
        duration: '2h 30m',
        summary: 'Structure Flask Blueprints, SQLite row factories, session cookies, and before/after request audit timing.',
        problemStatement:
          'Understand foundational WSGI web routing without magic by building a clean modular Flask Blueprint service with parameter-bound SQLite queries and request duration logging.',
        stack: ['Python', 'Flask Blueprints', 'SQLite', 'PyTest'],
        deliverables: [
          { title: 'Modular Blueprints', detail: 'Split auth_bp and notes_bp cleanly via create_app() factory.' },
          { title: 'Parameterized SQL Only', detail: 'Zero string interpolation — enforce ? bindings cleanly.' },
          { title: 'Audit Request Hook', detail: 'Log route, status code & latency ms via Flask after_request.' },
        ],
        starterFiles: [
          {
            filename: 'app.py',
            language: 'python',
            code: `from flask import Flask, Blueprint, jsonify, request, g
import time

notes_bp = Blueprint("notes", __name__, url_prefix="/api/notes")
NOTES = []

@notes_bp.get("/")
def list_notes():
    return jsonify({"items": NOTES})

@notes_bp.post("/")
def create_note():
    body = request.get_json(silent=True) or {}
    if not body.get("title"):
        return jsonify({"error": "title required"}), 400
    item = {"id": len(NOTES) + 1, "title": body["title"].strip()}
    NOTES.append(item)
    return jsonify(item), 201

def create_app():
    app = Flask(__name__)
    @app.before_request
    def _t0(): g.t0 = time.perf_counter()
    @app.after_request
    def _log(resp):
        ms = (time.perf_counter() - getattr(g, "t0", time.perf_counter())) * 1000
        resp.headers["X-Response-Time-Ms"] = f"{ms:.2f}"
        return resp
    app.register_blueprint(notes_bp)
    return app
`,
          },
        ],
        extensions: ['Add CSRF header protection and Gunicorn multi-worker WSGI config.'],
        practice: sharedPractices.validatePort,
      },
      {
        id: 'bpy-2-sqlalchemy-async',
        title: 'FastAPI + Async SQLAlchemy 2.0 & Alembic Migrations',
        tier: 'Beginner Project',
        stage: 'Phase 1 · Async ORM & Schemas',
        duration: '3h 30m',
        summary: 'Combine FastAPI async endpoints, SQLAlchemy 2.0 Mapped classes, repository DI, and versioned migrations.',
        problemStatement:
          'Sync ORMs block async event loops under concurrency. Wire asyncpg/aiosqlite with SQLAlchemy 2.0 AsyncSession dependency injection and Alembic schema rollbacks.',
        stack: ['FastAPI', 'SQLAlchemy 2.0 Async', 'Alembic', 'Pydantic v2'],
        deliverables: [
          { title: 'Async Engine Session Pool', detail: 'Configure AsyncSession generator with rollback-on-exception.' },
          { title: 'Clean Repository Layer', detail: 'Isolate selectinload queries away from HTTP route handlers.' },
          { title: 'Reversible Alembic Migration', detail: 'Write upgrade() and downgrade() steps verified against SQLite/PG.' },
        ],
        starterFiles: [
          {
            filename: 'models.py',
            language: 'python',
            code: `from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column
from sqlalchemy import String, Integer

class Base(DeclarativeBase):
    pass

class ProjectRecord(Base):
    __tablename__ = "projects"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    slug: Mapped[str] = mapped_column(String(80), unique=True, index=True)
    owner_id: Mapped[str] = mapped_column(String(64), index=True)
`,
          },
        ],
        extensions: ['Add cursor-based keyset pagination (`WHERE id > last_id LIMIT 20`).'],
        practice: sharedPractices.cleanRows,
      },
      {
        id: 'bpy-3-django-drf',
        title: 'Django + DRF Multi-Tenant Organization & RBAC Hub',
        tier: 'Intermediate Project',
        stage: 'Phase 2 · Django Enterprise Stack',
        duration: '4h',
        summary: 'Leverage Django ORM select_related/prefetch_related, DRF ViewSets, custom object permissions, and Admin.',
        problemStatement:
          'SaaS backends must guarantee tenant A never reads tenant B rows while solving Django ORM N+1 slowdowns cleanly.',
        stack: ['Django 5', 'Django REST Framework', 'Tenant Middleware', 'PyTest'],
        deliverables: [
          { title: 'Tenant-Scoped Querysets', detail: 'Filter every ViewSet get_queryset() by request.org_id automatically.' },
          { title: 'Zero N+1 Enforcement', detail: 'Eliminate duplicate queries with select_related & assertNumQueries tests.' },
          { title: 'Role Permissions Class', detail: 'Implement DRF BasePermission checking OrgAdmin vs Member.' },
        ],
        starterFiles: [
          {
            filename: 'permissions.py',
            language: 'python',
            code: `class IsOrgAdminOrReadOnly:
    def has_object_permission(self, request, view, obj) -> bool:
        if obj.org_id != getattr(request.user, "org_id", None):
            return False
        if request.method in ("GET", "HEAD", "OPTIONS"):
            return True
        return getattr(request.user, "role", "") == "admin"
`,
          },
        ],
        extensions: ['Export OpenAPI 3 schema via drf-spectacular and add cursor pagination.'],
        practice: sharedPractices.normalizeEmails,
      },
      {
        id: 'bpy-4-celery-workers',
        title: 'Celery + Redis Asynchronous Workers, Retries & Beat Cron',
        tier: 'Intermediate Project',
        stage: 'Phase 2 · Distributed Background Jobs',
        duration: '4h',
        summary: 'Offload email/PDF/ETL tasks to Celery workers with exponential retry jitter and idempotent DB locks.',
        problemStatement:
          'Heavy exports or webhook dispatches stall API responses if run synchronously. Configure Celery tasks with acks_late=True, exponential backoff, and dead-letter logging.',
        stack: ['Celery 5', 'Redis Broker', 'Celery Beat', 'Python'],
        deliverables: [
          { title: 'Crash-Safe acks_late', detail: 'Requeue tasks automatically if worker SIGKILL occurs mid-job.' },
          { title: 'Jittered Exponential Retry', detail: 'Configure autoretry_for + retry_backoff + retry_jitter=True.' },
          { title: 'Idempotency DB Guard', detail: 'Prevent double-processing if broker redelivers a completed task.' },
        ],
        starterFiles: [
          {
            filename: 'tasks.py',
            language: 'python',
            code: `def compute_backoff_delay(attempt: int, base_sec: float = 2.0, cap_sec: float = 300.0) -> float:
    delay = base_sec * (2 ** max(0, attempt - 1))
    return min(cap_sec, delay)

# Example Celery config reference:
CELERY_CONFIG = {
    "task_acks_late": True,
    "worker_prefetch_multiplier": 1,
    "task_reject_on_worker_lost": True,
}
`,
          },
        ],
        extensions: ['Inspect active/reserved tasks cleanly with Flower monitoring.'],
        practice: sharedPractices.batchSum,
      },
      {
        id: 'bpy-5-graphql-strawberry',
        title: 'Strawberry GraphQL API with Async DataLoader Batching',
        tier: 'Intermediate Project',
        stage: 'Phase 3 · API Federation',
        duration: '4h 30m',
        summary: 'Expose typed Python GraphQL schemas using Strawberry and collapse N+1 relation queries via DataLoader.',
        problemStatement:
          'Nested GraphQL queries trigger 1+N SQL queries per parent row unless batched cleanly. Build Strawberry DataLoaders batching child lookups into a single IN (...) query.',
        stack: ['Python', 'Strawberry GraphQL', 'DataLoader', 'FastAPI'],
        deliverables: [
          { title: 'Batched DataLoader', detail: 'Group 50 nested user/author lookups into 1 SQL query per tick.' },
          { title: 'Query Depth Limiter', detail: 'Reject malicious deeply-nested circular queries (> 6 levels).' },
          { title: 'Typed Strawberry Mutations', detail: 'Return union Success | ValidationError payloads cleanly.' },
        ],
        starterFiles: [
          {
            filename: 'dataloader.py',
            language: 'python',
            code: `def batch_load_users(user_ids: list[str], db_rows: dict[str, dict]) -> list[dict | None]:
    # Always preserve exact input key order for DataLoader contract
    return [db_rows.get(uid) for uid in user_ids]
`,
          },
        ],
        extensions: ['Add GraphQL Subscriptions streaming live notifications over WebSocket.'],
        practice: sharedPractices.topRank,
      },
      {
        id: 'bpy-6-ws-grpc',
        title: 'Async WebSocket Pub/Sub & gRPC Streaming Service',
        tier: 'Advanced Project',
        stage: 'Phase 3 · Real-Time & RPC',
        duration: '5h',
        summary: 'Build multi-worker Redis Pub/Sub WebSocket rooms paired with Protobuf gRPC bidirectional internal RPC.',
        problemStatement:
          'Single-process WebSocket dicts fail once you scale to 2+ backend containers. Use Redis Pub/Sub fanout alongside low-latency binary gRPC contracts between Python services.',
        stack: ['FastAPI WebSockets', 'Redis Pub/Sub', 'gRPC Python', 'Protobuf'],
        deliverables: [
          { title: 'Room Heartbeat Protocol', detail: 'Drop stale silent sockets cleanly after missed ping interval.' },
          { title: 'Redis Pub/Sub Fanout', detail: 'Publish events once so every FastAPI instance updates clients.' },
          { title: 'gRPC Deadline Propagation', detail: 'Pass timeout budgets across service hops cleanly.' },
        ],
        starterFiles: [
          {
            filename: 'room_manager.py',
            language: 'python',
            code: `from collections import defaultdict

class RoomRegistry:
    def __init__(self):
        self.rooms: dict[str, set[str]] = defaultdict(set)

    def join(self, room_id: str, client_id: str):
        self.rooms[room_id].add(client_id)

    def leave(self, room_id: str, client_id: str):
        self.rooms[room_id].discard(client_id)
        if not self.rooms[room_id]:
            self.rooms.pop(room_id, None)
`,
          },
        ],
        extensions: ['Benchmark JSON REST vs binary gRPC payload size and p99 latency.'],
        practice: sharedPractices.movingWindow,
      },
      {
        id: 'bpy-7-observability',
        title: 'Zero-Downtime Alembic + Prometheus & OpenTelemetry Stack',
        tier: 'Advanced Project',
        stage: 'Phase 3 · Reliability Engineering',
        duration: '5h',
        summary: 'Instrument structured JSON logging with request Trace IDs, /metrics Prometheus histograms, and safe DDL.',
        problemStatement:
          'Blind backends cannot be debugged in production outages. Propagate X-Request-ID across async contextvars, export p95 route histograms, and enforce non-locking DB migrations.',
        stack: ['Python contextvars', 'OpenTelemetry', 'Prometheus Client', 'Structlog'],
        deliverables: [
          { title: 'Contextvar Trace Correlation', detail: 'Attach trace_id automatically to every log line and worker call.' },
          { title: 'Prometheus RED Metrics', detail: 'Export rate, error ratio & duration histograms cleanly.' },
          { title: 'Expand-Contract Migration Plan', detail: 'Add nullable column -> dual-write -> backfill -> enforce NOT NULL.' },
        ],
        starterFiles: [
          {
            filename: 'trace_ctx.py',
            language: 'python',
            code: `import contextvars
import uuid

request_id_var: contextvars.ContextVar[str] = contextvars.ContextVar("request_id", default="-")

def bind_trace_id(header_val: str | None) -> str:
    tid = (header_val or "").strip() or uuid.uuid4().hex[:12]
    request_id_var.set(tid)
    return tid
`,
          },
        ],
        extensions: ['Wire Grafana Loki JSON queries filtering slow >250ms endpoints.'],
      },
      {
        id: 'bpy-8-saas-capstone',
        title: 'Full Production Python Backend SaaS Platform',
        tier: 'Final Capstone',
        stage: 'Phase 4 · Backend Python Capstone',
        duration: '10h',
        summary: 'Unite FastAPI Async, Postgres/SQLite, Celery Redis Workers, Rate Limiting, Idempotency & Docker Compose.',
        problemStatement:
          'Ship an interview-grade multi-tenant backend SaaS supporting JWT auth, tenant API keys, sliding-window rate limits, Celery webhook fanout, usage metering & 1-command Docker Compose.',
        stack: ['FastAPI', 'Celery + Redis', 'Async Postgres', 'Docker Compose + PyTest'],
        deliverables: [
          { title: 'JWT + API Key Dual Auth', detail: 'Support human sessions and scoped machine API keys cleanly.' },
          { title: 'Async Worker Webhook Pipeline', detail: 'Enqueue tenant events to Celery with HMAC signing & retries.' },
          { title: 'Containerized Integration CI', detail: 'Pass full TestClient + Redis/DB suite via Docker Compose.' },
          { title: 'Load Benchmark Report', detail: 'Document k6 p95 latency and throughput numbers for Resume XYZ.' },
        ],
        starterFiles: [
          {
            filename: 'docker-compose.yml',
            language: 'yaml',
            code: `services:
  api:
    build: .
    ports: ["8000:8000"]
    depends_on: [redis]
  worker:
    build: .
    command: celery -A app.worker worker --loglevel=info
    depends_on: [redis]
  redis:
    image: redis:7-alpine
`,
          },
        ],
        extensions: ['Deploy cleanly with health probes & zero-downtime Gunicorn graceful reload.'],
      },
    ],
  }),

  /* ------------------------------------------------------------------
   * 10. JAVA & SPRING BOOT PROJECTS
   * ------------------------------------------------------------------ */
  makeCourse({
    slug: 'java-spring-projects',
    domain: 'Backend & Career',
    title: 'Java & Spring Boot Projects (Basic to Advanced)',
    blurb:
      'Build 6 production JVM backend systems: Clean REST APIs, Virtual-Thread Gateways, Concurrent Order Locks, Event-Sourced Ledger, Outbox Kafka & Testcontainers CI.',
    outcomes: [
      'Master Spring Boot 3, Java 21 Virtual Threads, Flyway migrations & Testcontainers',
      'Implement atomic double-entry accounting & optimistic concurrency control',
      'Build resilient Kafka outbox services tested cleanly against real Docker Postgres',
    ],
    seeds: [
      {
        id: 'jv-proj-1-rest',
        title: 'Spring Boot Bean-Validated Catalog & Pagination API',
        tier: 'Beginner Project',
        stage: 'Phase 1 · Spring Core',
        duration: '3h',
        summary: 'Design clean DTO records, ProblemDetail RFC-7807 error handlers, and JPA keyset/offset paging.',
        problemStatement:
          'Expose consistent enterprise REST APIs converting validation errors into standard RFC-7807 ProblemDetail payloads without leaking internal stacktraces.',
        stack: ['Java 21', 'Spring Boot 3', 'Bean Validation', 'JUnit 5'],
        deliverables: [
          { title: 'Java Record DTOs', detail: 'Separate JPA entities cleanly from API request/response records.' },
          { title: 'Global ControllerAdvice', detail: 'Return consistent RFC-7807 ProblemDetail errors.' },
        ],
        starterFiles: [
          {
            filename: 'CreateOrderReq.java',
            language: 'java',
            code: `public record CreateOrderReq(
    String customerId,
    long amountCents,
    String currency
) {}
`,
          },
        ],
        extensions: ['Add OpenAPI Swagger generation via springdoc-openapi.'],
      },
      {
        id: 'jv-proj-2-vthreads',
        title: 'Java 21 Virtual-Thread High-Concurrency Aggregator',
        tier: 'Beginner Project',
        stage: 'Phase 1 · Modern Concurrency',
        duration: '3h 30m',
        summary: 'Fan out concurrent HTTP/DB calls safely using Java 21 virtual threads and CompletableFuture timeouts.',
        problemStatement:
          'Traditional fixed thread pools starve under slow I/O downstream calls. Leverage Java 21 virtual threads to scale thousands of concurrent I/O waits cleanly.',
        stack: ['Java 21', 'Virtual Threads', 'Executors', 'RestClient'],
        deliverables: [
          { title: 'VirtualThreadPerTaskExecutor', detail: 'Execute parallel calls without pinned synchronized blocks.' },
          { title: 'Fallback & Timeouts', detail: 'Degrade gracefully with orTimeout() when downstream stalls.' },
        ],
        starterFiles: [
          {
            filename: 'Fanout.java',
            language: 'java',
            code: `import java.util.concurrent.Executors;

public class Fanout {
    public static int runPair() throws Exception {
        try (var exec = Executors.newVirtualThreadPerTaskExecutor()) {
            var a = exec.submit(() -> 21);
            var b = exec.submit(() -> 21);
            return a.get() + b.get();
        }
    }
}
`,
          },
        ],
        extensions: ['Benchmark platform pool vs virtual threads across 1,000 simulated 100ms calls.'],
      },
      {
        id: 'jv-proj-3-seatlock',
        title: 'Atomic Seat Reservation & Optimistic Lock Engine',
        tier: 'Intermediate Project',
        stage: 'Phase 2 · Data Consistency',
        duration: '4h',
        summary: 'Prevent flash-sale seat double-booking using @Version optimistic retries and expiring TTL holds.',
        problemStatement:
          'Two buyers clicking Book simultaneously can cause double reservations without proper isolation. Enforce versioned CAS updates cleanly.',
        stack: ['Java', 'JPA @Version', 'Postgres', 'Concurrency Tests'],
        deliverables: [
          { title: 'Optimistic Version Guard', detail: 'Retry OptimisticLockingFailureException up to 3 attempts.' },
          { title: 'Expiring Hold Sweeper', detail: 'Release abandoned 10-minute checkouts back into inventory.' },
        ],
        starterFiles: [
          {
            filename: 'SeatHold.java',
            language: 'java',
            code: `public class SeatHold {
    public boolean canAcquire(String status, long holdExpiryMs, long nowMs) {
        return "AVAILABLE".equals(status) || ("HELD".equals(status) && nowMs > holdExpiryMs);
    }
}
`,
          },
        ],
        extensions: ['Verify zero double-bookings under 50 concurrent integration threads.'],
      },
      {
        id: 'jv-proj-4-ledger',
        title: 'Double-Entry Fintech Ledger Core (Serializable Safe)',
        tier: 'Intermediate Project',
        stage: 'Phase 2 · Fintech Core',
        duration: '4h 30m',
        summary: 'Model immutable debit/credit ledger legs preventing negative balances cleanly in integer cents.',
        problemStatement:
          'Mutable balance columns break financial audits. Persist append-only balanced journal entries where every transfer sums strictly to zero.',
        stack: ['Java', 'Postgres', 'Serializable TX', 'ArchUnit'],
        deliverables: [
          { title: 'Zero-Sum Posting Validation', detail: 'Reject unbalanced transfers before DB commit.' },
          { title: 'Idempotency Key Unique Index', detail: 'Return original transfer receipt safely on retry.' },
        ],
        starterFiles: [
          {
            filename: 'LedgerCheck.java',
            language: 'java',
            code: `public class LedgerCheck {
    public static boolean isBalanced(long[] debits, long[] credits) {
        long d = 0, c = 0;
        for (long x : debits) d += x;
        for (long x : credits) c += x;
        return d > 0 && d == c;
    }
}
`,
          },
        ],
        extensions: ['Add ArchUnit test verifying domain classes have zero Spring dependencies.'],
      },
      {
        id: 'jv-proj-5-outbox-kafka',
        title: 'Transactional Outbox Relay & Kafka Streamer',
        tier: 'Advanced Project',
        stage: 'Phase 3 · Distributed Events',
        duration: '5h 30m',
        summary: 'Eliminate dual-write bugs by writing domain rows + outbox events inside one ACID transaction.',
        problemStatement:
          'Publishing to Kafka directly after DB commit risks lost events if the process crashes between steps. Relay from a durable outbox table cleanly.',
        stack: ['Java', 'Spring Boot', 'Kafka', 'Outbox Pattern'],
        deliverables: [
          { title: 'Single-TX Outbox Write', detail: 'Commit entity + outbox payload atomically in Postgres.' },
          { title: 'Ordered Relay & Ack', detail: 'Publish unpublished batches and stamp published_at timestamp.' },
        ],
        starterFiles: [
          {
            filename: 'OutboxRelay.java',
            language: 'java',
            code: `public record OutboxEvent(String id, String aggregateId, String topic, String jsonPayload, boolean published) {}
`,
          },
        ],
        extensions: ['Deduplicate consumer side using processed_events idempotency table.'],
      },
      {
        id: 'jv-proj-6-testcontainers',
        title: 'Zero-Mock Spring Microservice with Testcontainers CI',
        tier: 'Final Capstone',
        stage: 'Phase 4 · Enterprise Capstone',
        duration: '7h',
        summary: 'Combine Spring Security JWT, Flyway, Micrometer SLOs, Redis caching, and real Docker Testcontainers.',
        problemStatement:
          'Mocked H2 databases hide real Postgres constraint and SQL bugs. Build a production microservice verified end-to-end against real Postgres & Redis containers.',
        stack: ['Java 21', 'Spring Boot', 'Testcontainers', 'Micrometer + Flyway'],
        deliverables: [
          { title: 'Flyway Immutable Migrations', detail: 'Validate schema cleanly from V1 on fresh containers.' },
          { title: 'Real Testcontainers Integration', detail: 'Verify locking, Redis caching & auth flows against real engines.' },
        ],
        starterFiles: [
          {
            filename: 'ApplicationSpec.java',
            language: 'java',
            code: `// Configure @ServiceConnection on PostgreSQLContainer<?> for seamless Spring Boot 3.1+ wiring
public class ApplicationSpec {
    public String expectedStatus() { return "UP"; }
}
`,
          },
        ],
        extensions: ['Package as GraalVM native executable measuring cold start < 50ms.'],
      },
    ],
  }),

  /* ------------------------------------------------------------------
   * 11. DSA & ALGORITHM ENGINE PROJECTS
   * ------------------------------------------------------------------ */
  makeCourse({
    slug: 'dsa-visualizer-projects',
    domain: 'DSA & Algorithms',
    title: 'DSA & Algorithm Engine Projects (Basic to Advanced)',
    blurb:
      'Turn abstract DSA into 6 working software engines: Fuzzy Trie Autocomplete, Interval Scheduler, A* Pathfinder, Rope Text Editor, Huffman Compressor & Segment Range DB.',
    outcomes: [
      'Apply Tries, Interval Trees, Heaps, A* Graphs, Ropes & Segment Trees to real products',
      'Benchmark Big-O complexity empirically across 100K+ synthetic inputs',
      'Explain concrete data structure tradeoffs in FAANG technical interviews',
    ],
    seeds: [
      {
        id: 'dsa-proj-1-trie',
        title: 'Top-K Fuzzy Trie Autocomplete Search Engine',
        tier: 'Beginner Project',
        stage: 'Phase 1 · Prefix & Tree Engines',
        duration: '2h 30m',
        summary: 'Build a frequency-weighted prefix Trie returning top-5 completions in O(L + K log K).',
        problemStatement:
          'SQL LIKE "%prefix%" scans millions of rows linearly. Build an in-memory Trie caching top-K weighted suggestions per node for instant <1ms keystroke autocomplete.',
        stack: ['Python / TypeScript', 'Trie', 'Min-Heap'],
        deliverables: [
          { title: 'Compressed Prefix Nodes', detail: 'Insert words with search popularity counts cleanly.' },
          { title: 'Sub-Millisecond Lookup', detail: 'Return top-K ranked hits without scanning whole subtree.' },
        ],
        starterFiles: [
          {
            filename: 'trie_suggest.py',
            language: 'python',
            code: `class TrieNode:
    def __init__(self):
        self.children = {}
        self.top_hits = [] # (freq, word)
`,
          },
        ],
        extensions: ['Support 1-edit-distance Levenshtein typo tolerance on prefixes.'],
      },
      {
        id: 'dsa-proj-2-intervals',
        title: 'Calendar Sweep-Line Conflict & Free-Slot Solver',
        tier: 'Beginner Project',
        stage: 'Phase 1 · Intervals & Greedy',
        duration: '2h 30m',
        summary: 'Merge overlapping meeting intervals and compute group multi-person free time slots in O(n log n).',
        problemStatement:
          'Scheduling assistants must find open 45-minute windows across 5 busy teammates instantly.',
        stack: ['Python / TS', 'Sweep Line', 'Interval Merge'],
        deliverables: [
          { title: 'Busy Union Merger', detail: 'Merge overlapping events across all participants cleanly.' },
          { title: 'Minimum Meeting Rooms', detail: 'Compute peak simultaneous room demand via min-heap.' },
        ],
        starterFiles: [
          {
            filename: 'free_slots.py',
            language: 'python',
            code: `def merge_busy(intervals: list[tuple[int, int]]) -> list[tuple[int, int]]:
    if not intervals:
        return []
    intervals = sorted(intervals)
    merged = [intervals[0]]
    for s, e in intervals[1:]:
        if s <= merged[-1][1]:
            merged[-1] = (merged[-1][0], max(merged[-1][1], e))
        else:
            merged.append((s, e))
    return merged
`,
          },
        ],
        extensions: ['Add recurring weekly rule expansion with timezone offsets.'],
      },
      {
        id: 'dsa-proj-3-astar',
        title: 'Weighted Terrain A* Grid Router & Path Visualizer',
        tier: 'Intermediate Project',
        stage: 'Phase 2 · Graphs & Heuristics',
        duration: '3h 30m',
        summary: 'Compare BFS, Dijkstra, and A* heuristics interactively on weighted obstacle maps.',
        problemStatement:
          'Plain Dijkstra explores blindly in all directions. Use an admissible Manhattan/Euclidean A* heuristic to cut visited nodes by 70%+ while preserving shortest paths.',
        stack: ['TypeScript / Python', 'A* PriorityQueue', 'Graphs'],
        deliverables: [
          { title: 'Admissible Heuristic', detail: 'Prove Manhattan distance never overestimates true path cost.' },
          { title: 'Explored Nodes Metric', detail: 'Log nodes popped vs Dijkstra on identical grids.' },
        ],
        starterFiles: [
          {
            filename: 'astar.py',
            language: 'python',
            code: `import heapq

def manhattan(a: tuple[int, int], b: tuple[int, int]) -> int:
    return abs(a[0] - b[0]) + abs(a[1] - b[1])
`,
          },
        ],
        extensions: ['Render animated step-by-step HTML canvas visualization.'],
      },
      {
        id: 'dsa-proj-4-huffman',
        title: 'Huffman Prefix-Free Compression CLI & Bit Stream',
        tier: 'Intermediate Project',
        stage: 'Phase 2 · Greedy & Bitwise IO',
        duration: '4h',
        summary: 'Encode text via optimal variable-length binary prefix codes and verify lossless byte-for-byte decode.',
        problemStatement:
          'Fixed 8-bit ASCII wastes ~40% space on skewed logs. Build frequency-driven Huffman trees packing bits tightly into compact binary files.',
        stack: ['Python / Rust', 'Min-Heap', 'Bitwise Packing'],
        deliverables: [
          { title: 'Canonical Huffman Tree', detail: 'Build optimal binary code table via priority queue merges.' },
          { title: 'Round-Trip Fidelity Proof', detail: 'Verify decode(encode(bytes)) == bytes for arbitrary binary inputs.' },
        ],
        starterFiles: [
          {
            filename: 'huffman.py',
            language: 'python',
            code: `import heapq
from collections import Counter

def build_freq_heap(data: bytes):
    counts = Counter(data)
    heap = [[freq, [sym, ""]] for sym, freq in counts.items()]
    heapq.heapify(heap)
    return heap
`,
          },
        ],
        extensions: ['Add LZ77 sliding back-references before Huffman entropy coding.'],
      },
      {
        id: 'dsa-proj-5-segment-tree',
        title: 'Lazy-Propagation Segment Tree Range Analytics Store',
        tier: 'Advanced Project',
        stage: 'Phase 3 · Range Trees',
        duration: '5h',
        summary: 'Execute O(log n) range min/max/sum queries AND O(log n) bulk range increments across 1M points.',
        problemStatement:
          'Naively updating 500K array elements per bulk price adjustment takes O(n) time. Defer updates cleanly with Segment Tree lazy propagation.',
        stack: ['Python / C++ / TS', 'Segment Tree', 'Lazy Propagation'],
        deliverables: [
          { title: 'O(log n) Range Update', detail: 'Push pending lazy deltas down lazily only when queried.' },
          { title: 'Naive Brute-Force Cross-Check', detail: 'Fuzz 10,000 random ops verifying 100% agreement with array baseline.' },
        ],
        starterFiles: [
          {
            filename: 'segtree.py',
            language: 'python',
            code: `class SegmentTree:
    def __init__(self, n: int):
        self.n = n
        self.tree = [0] * (4 * n)
        self.lazy = [0] * (4 * n)
`,
          },
        ],
        extensions: ['Persist immutable historical versions (Persistent Segment Tree).'],
      },
      {
        id: 'dsa-proj-6-rope-editor',
        title: 'Rope / Piece-Table Zero-Lag Large-File Editor Core',
        tier: 'Final Capstone',
        stage: 'Phase 4 · Systems DSA Capstone',
        duration: '6h',
        summary: 'Insert and delete substrings anywhere inside a 100MB document in O(log n) without copying arrays.',
        problemStatement:
          'Standard strings/arrays copy millions of characters on mid-file typing. Implement a Piece Table backing fast inserts, deletes, slice reads, and O(1) undo snapshots.',
        stack: ['TypeScript / Rust', 'Piece Table', 'Vitest'],
        deliverables: [
          { title: 'Append-Only Add Buffer', detail: 'Store original read-only buffer + append-only edit buffer cleanly.' },
          { title: 'Descriptor Table Split', detail: 'Split piece spans cleanly in O(log P) on insert/delete.' },
        ],
        starterFiles: [
          {
            filename: 'pieceTable.ts',
            language: 'typescript',
            code: `export interface Piece {
  source: 'original' | 'add';
  start: number;
  length: number;
}
`,
          },
        ],
        extensions: ['Benchmark 50,000 random mid-buffer edits against string slicing.'],
      },
    ],
  }),

  /* ------------------------------------------------------------------
   * 12. MACHINE LEARNING & MLOPS PROJECTS
   * ------------------------------------------------------------------ */
  makeCourse({
    slug: 'ml-mlops-projects',
    domain: 'AI & LLMs',
    title: 'Machine Learning & MLOps Projects (Basic to Advanced)',
    blurb:
      'Build 6 production ML systems: Leakage-Proof Tabular Pipeline, Class-Imbalance Fraud Tuner, Feature Store, PSI Drift Watchdog, ONNX Server & Challenger Shadow Proxy.',
    outcomes: [
      'Prevent target leakage with strict pipeline splits & point-in-time feature stores',
      'Monitor covariate drift (PSI/KS) and calibrate threshold precision/recall tradeoffs',
      'Serve quantized ONNX models safely behind shadow-traffic canary proxies',
    ],
    seeds: [
      {
        id: 'ml-proj-1-tabular',
        title: 'Leakage-Proof Tabular ML Pipeline & Experiment Registry',
        tier: 'Beginner Project',
        stage: 'Phase 1 · Clean ML Foundations',
        duration: '3h',
        summary: 'Enforce strict Pipeline fit-on-train-only transforms with deterministic run SHA logging.',
        problemStatement:
          'Fitting scalers or target encoders before train/test splitting leaks validation information and fakes high scores. Package zero-leak sklearn pipelines cleanly.',
        stack: ['Python', 'Scikit-learn', 'SQLite', 'Joblib'],
        deliverables: [
          { title: 'Pipeline Encapsulation', detail: 'Bind imputers, scalers & model inside one serializable Pipeline.' },
          { title: 'GroupKFold Split Verification', detail: 'Prevent overlapping user IDs across train and validation folds.' },
        ],
        starterFiles: [
          {
            filename: 'train_clean.py',
            language: 'python',
            code: `def check_no_overlap(train_ids: set, val_ids: set) -> bool:
    return len(train_ids & val_ids) == 0
`,
          },
        ],
        extensions: ['Track dataset SHA-256 hash and metrics in local SQLite run log.'],
      },
      {
        id: 'ml-proj-2-imbalance',
        title: 'Cost-Sensitive Imbalanced Fraud Threshold Tuner',
        tier: 'Beginner Project',
        stage: 'Phase 1 · Evaluation Rigor',
        duration: '3h',
        summary: 'Optimize PR-AUC and business expected-loss thresholds when fraud rate is <0.5%.',
        problemStatement:
          'Predicting "Not Fraud" achieves 99.5% accuracy while losing money. Tune classification probability thresholds using false-positive review cost vs missed-fraud loss.',
        stack: ['Python', 'LightGBM', 'NumPy', 'PR-AUC'],
        deliverables: [
          { title: 'Threshold Sweep Curve', detail: 'Evaluate precision/recall across 0.05..0.95 thresholds.' },
          { title: 'Profit/Cost Optimizer', detail: 'Select threshold minimizing expected financial loss.' },
        ],
        starterFiles: [
          {
            filename: 'threshold_cost.py',
            language: 'python',
            code: `def expected_loss(fp: int, fn: int, review_cost: float = 5.0, fraud_loss: float = 120.0) -> float:
    return fp * review_cost + fn * fraud_loss
`,
          },
        ],
        extensions: ['Calibrate probabilities via isotonic regression before thresholding.'],
      },
      {
        id: 'ml-proj-3-feature-store',
        title: 'Point-in-Time Online & Offline Feature Store Bridge',
        tier: 'Intermediate Project',
        stage: 'Phase 2 · Feature Engineering',
        duration: '4h',
        summary: 'Eliminate training-serving skew by computing identical rolling window features for batch training and live Redis lookup.',
        problemStatement:
          'Mismatch between offline SQL aggregations and online Python code silently degrades model accuracy in production.',
        stack: ['Python', 'DuckDB', 'Redis', 'Feature Spec'],
        deliverables: [
          { title: 'ASOF Offline Training Joins', detail: 'Ensure features only use events prior to prediction_ts.' },
          { title: 'Online Parity Assertion', detail: 'Verify live feature vector matches offline point-in-time within 1e-6.' },
        ],
        starterFiles: [
          {
            filename: 'feature_parity.py',
            language: 'python',
            code: `def features_match(offline: list[float], online: list[float], tol: float = 1e-6) -> bool:
    return len(offline) == len(online) and all(abs(a - b) <= tol for a, b in zip(offline, online))
`,
          },
        ],
        extensions: ['Add TTL expiration alarms when streaming feature updates pause.'],
      },
      {
        id: 'ml-proj-4-drift',
        title: 'PSI & KS Statistical Data-Drift Watchdog',
        tier: 'Intermediate Project',
        stage: 'Phase 2 · Monitoring',
        duration: '4h',
        summary: 'Detect covariate shift in production inference inputs before accuracy collapses.',
        problemStatement:
          'Compute Population Stability Index (PSI) across histogram buckets comparing live weekly production features against training baseline.',
        stack: ['Python', 'SciPy', 'Statistics', 'Alerts'],
        deliverables: [
          { title: 'PSI Bucket Calculator', detail: 'Compute sum((actual - expected) * ln(actual / expected)).' },
          { title: 'Severity Routing', detail: 'Warn on PSI >= 0.1 and trigger retrain alert on PSI >= 0.25.' },
        ],
        starterFiles: [
          {
            filename: 'psi_drift.py',
            language: 'python',
            code: `import math

def compute_psi(expected_pcts: list[float], actual_pcts: list[float], eps: float = 1e-4) -> float:
    total = 0.0
    for e, a in zip(expected_pcts, actual_pcts):
        e_safe, a_safe = max(eps, e), max(eps, a)
        total += (a_safe - e_safe) * math.log(a_safe / e_safe)
    return round(total, 4)
`,
          },
        ],
        extensions: ['Generate automated HTML weekly drift digest reports.'],
      },
      {
        id: 'ml-proj-5-onnx',
        title: 'Quantized ONNX Low-Latency Inference Server',
        tier: 'Advanced Project',
        stage: 'Phase 3 · Serving Performance',
        duration: '5h',
        summary: 'Export trained models to INT8 ONNX Runtime with dynamic micro-batching under strict 10ms p99 SLA.',
        problemStatement:
          'Serving Python pickle objects via Flask wastes CPU cores and misses latency budgets. Run quantized ONNX graphs with asyncio request coalescing.',
        stack: ['ONNX Runtime', 'FastAPI', 'Dynamic Batching', 'Benchmarks'],
        deliverables: [
          { title: 'Micro-Batch Queue', detail: 'Coalesce concurrent requests within 3ms wait window cleanly.' },
          { title: 'Parity & Speed Proof', detail: 'Verify <0.5% accuracy delta at 3x+ throughput speedup.' },
        ],
        starterFiles: [
          {
            filename: 'batcher.py',
            language: 'python',
            code: `def chunk_batch(items: list, max_batch: int = 16):
    return [items[i : i + max_batch] for i in range(0, len(items), max_batch)]
`,
          },
        ],
        extensions: ['Add GPU/CPU fallback detection cleanly on startup.'],
      },
      {
        id: 'ml-proj-6-shadow',
        title: 'Challenger-vs-Champion Shadow Deployment Proxy',
        tier: 'Final Capstone',
        stage: 'Phase 4 · Production MLOps Capstone',
        duration: '7h',
        summary: 'Mirror production requests asynchronously to a challenger model v2 while serving users strictly from champion v1.',
        problemStatement:
          'Swapping a new ML model to 100% traffic risks regressions. Mirror traffic asynchronously, log agreement rates, and promote v2 only when statistical thresholds pass.',
        stack: ['FastAPI', 'Asyncio Background', 'Shadow Testing', 'DuckDB'],
        deliverables: [
          { title: 'Zero-Added-Latency Mirror', detail: 'Fire challenger inference as async task so user p99 stays untouched.' },
          { title: 'Prediction Disagreement Audit', detail: 'Log deltas exceeding threshold for offline inspection.' },
        ],
        starterFiles: [
          {
            filename: 'shadow.py',
            language: 'python',
            code: `def promotion_ready(disagreement_rate: float, challenger_p99_ms: float, max_p99_ms: float = 25.0) -> bool:
    return disagreement_rate <= 0.05 and challenger_p99_ms <= max_p99_ms
`,
          },
        ],
        extensions: ['Wire Thompson Sampling multi-armed bandit progressive rollout.'],
      },
    ],
  }),

  /* ------------------------------------------------------------------
   * 13. SYSTEM DESIGN HLD & LLD PROJECTS
   * ------------------------------------------------------------------ */
  makeCourse({
    slug: 'system-design-lld-projects',
    domain: 'Backend & Career',
    title: 'System Design HLD & LLD Projects (Basic to Advanced)',
    blurb:
      'Build 6 interview-grade architecture projects combining clean OOP LLD + scalable HLD: Parking/EV Allocator, Distributed IDs, Rate Limiter Cluster, Feed Engine, Timing Wheel & Multi-Tenant Pool.',
    outcomes: [
      'Translate whiteboard HLD/LLD interview rounds into running tested code',
      'Implement consistent hashing, Snowflake 64-bit IDs, timing wheels & fanout pipelines',
      'Prove thread safety, capacity math & partition tolerance in interviews',
    ],
    seeds: [
      {
        id: 'arch-proj-1-parking',
        title: 'Multi-Level EV Parking Allocator (Clean OOP LLD)',
        tier: 'Beginner Project',
        stage: 'Phase 1 · Machine Coding LLD',
        duration: '2h 30m',
        summary: 'Design extensible Spot, Vehicle, Ticket, and PricingStrategy interfaces with nearest-gate min-heap lookup.',
        problemStatement:
          'Ace 45-minute LLD rounds by separating spot sizing, nearest-elevator heap selection, and hourly surge pricing cleanly.',
        stack: ['Java / TypeScript / Python', 'Strategy Pattern', 'Min-Heap'],
        deliverables: [
          { title: 'Clean SOLID Interfaces', detail: 'Add EV-charger spot types without modifying core lot logic.' },
          { title: 'Atomic Entry/Exit Locks', detail: 'Guarantee two cars never get assigned same spot concurrently.' },
        ],
        starterFiles: [
          {
            filename: 'allocator.py',
            language: 'python',
            code: `import heapq

class GateParkingHeap:
    def __init__(self, spots: list[tuple[int, str]]):
        self.free = list(spots) # (distance, spot_id)
        heapq.heapify(self.free)

    def assign_nearest(self):
        return heapq.heappop(self.free) if self.free else None
`,
          },
        ],
        extensions: ['Persist active tickets cleanly for crash recovery.'],
      },
      {
        id: 'arch-proj-2-snowflake-id',
        title: '64-Bit Monotonic Snowflake Distributed ID Generator',
        tier: 'Beginner Project',
        stage: 'Phase 1 · Distributed Building Blocks',
        duration: '2h 30m',
        summary: 'Pack 41-bit timestamp + 10-bit worker ID + 12-bit sequence into sortable 64-bit IDs with clock-skew guard.',
        problemStatement:
          'Random UUIDv4 causes B+Tree index page fragmentation at scale. Implement Twitter Snowflake 64-bit k-ordered IDs generating 4,096 unique IDs per ms per node.',
        stack: ['Go / Python / Java', 'Bitwise Ops', 'Thread-Safe'],
        deliverables: [
          { title: 'Bitwise Field Packing', detail: 'Encode epoch delta, datacenter, machine & sequence bits accurately.' },
          { title: 'Backward-Clock Defense', detail: 'Wait out minor NTP drift or raise error rather than emitting duplicate IDs.' },
        ],
        starterFiles: [
          {
            filename: 'snowflake_id.py',
            language: 'python',
            code: `def pack_snowflake(ts_ms: int, worker_id: int, seq: int) -> int:
    return ((ts_ms & ((1 << 41) - 1)) << 22) | ((worker_id & 0x3FF) << 12) | (seq & 0xFFF)
`,
          },
        ],
        extensions: ['Expose via fast gRPC/HTTP microservice generating 50K IDs/sec.'],
      },
      {
        id: 'arch-proj-3-timing-wheel',
        title: 'Hierarchical Timing Wheel & Delayed Job Scheduler',
        tier: 'Intermediate Project',
        stage: 'Phase 2 · Scalable Scheduling',
        duration: '4h',
        summary: 'Execute millions of future timeout/retry triggers in O(1) amortized tick overhead.',
        problemStatement:
          'Polling Postgres every second for `execute_at <= NOW()` melts primary databases at scale. Use circular hashed timing wheels cleanly.',
        stack: ['Python / Go', 'Ring Buffer', 'O(1) Timers'],
        deliverables: [
          { title: '60-Slot Tick Wheel', detail: 'Advance wheel cursor once per tick processing only due bucket.' },
          { title: 'Round Counters', detail: 'Track multi-minute delays cleanly via remaining full-wheel rotations.' },
        ],
        starterFiles: [
          {
            filename: 'timing_wheel.py',
            language: 'python',
            code: `class SimpleWheel:
    def __init__(self, size: int = 60):
        self.slots = [[] for _ in range(size)]
        self.size = size
        self.cursor = 0
`,
          },
        ],
        extensions: ['Persist durable timer snapshot log for restart recovery.'],
      },
      {
        id: 'arch-proj-4-hybrid-feed',
        title: 'Celebrity-Aware Hybrid Fanout Social Feed Engine',
        tier: 'Intermediate Project',
        stage: 'Phase 2 · Read/Write Tradeoffs',
        duration: '4h 30m',
        summary: 'Use Fanout-on-Write for normal users and merge Fanout-on-Read for >100K-follower celebrities.',
        problemStatement:
          'Pushing a celebrity post to 10M timelines stalls queues for minutes. Combine Redis timeline caches with runtime merge of followed VIPs.',
        stack: ['Python / Go', 'Redis ZSET', 'Postgres'],
        deliverables: [
          { title: 'Follower Threshold Router', detail: 'Select push vs pull path dynamically per author fan-count.' },
          { title: 'K-Way Cursor Merge', detail: 'Blend pushed inbox + pulled VIP feeds cleanly in chronological order.' },
        ],
        starterFiles: [
          {
            filename: 'fanout_router.py',
            language: 'python',
            code: `def is_celebrity_fanout_pull(follower_count: int, threshold: int = 100_000) -> bool:
    return follower_count >= threshold
`,
          },
        ],
        extensions: ['Add idempotency check preventing duplicate posts in feeds on retry.'],
      },
      {
        id: 'arch-proj-5-consistent-ring',
        title: 'Bounded-Load Virtual-Node Consistent Hashing Router',
        tier: 'Advanced Project',
        stage: 'Phase 3 · Sharding & Partitioning',
        duration: '5h',
        summary: 'Minimize cache invalidation during node scaling and prevent single hot-key shard overload.',
        problemStatement:
          'Naive `hash(key) % N` invalidates ~90% of cache keys whenever N changes. Build a virtual-node hash ring redirecting only ~1/N keys on topology shifts.',
        stack: ['Go / Python / Rust', 'Binary Search Ring', 'Hashing'],
        deliverables: [
          { title: 'Binary Search Clockwise Ring', detail: 'Locate owner shard in O(log(N * vnodes)).' },
          { title: 'Rebalance Simulation Test', detail: 'Measure exact % keys moved when adding 1 node to 5-node cluster.' },
        ],
        starterFiles: [
          {
            filename: 'hash_ring.py',
            language: 'python',
            code: `import bisect
import hashlib

class HashRing:
    def __init__(self, nodes: list[str], vnodes: int = 50):
        self.ring, self.keys = {}, []
        for node in nodes:
            for i in range(vnodes):
                h = int(hashlib.md5(f"{node}#{i}".encode()).hexdigest(), 16)
                self.ring[h] = node
                self.keys.append(h)
        self.keys.sort()
`,
          },
        ],
        extensions: ['Add Google Bounded-Load cap (`ceil((1 + eps) * avg_load)`) skipping overloaded shards.'],
      },
      {
        id: 'arch-proj-6-tenant-pool',
        title: 'Noisy-Neighbor Isolated Multi-Tenant Request Scheduler',
        tier: 'Final Capstone',
        stage: 'Phase 4 · System Design Capstone',
        duration: '7h',
        summary: 'Guarantee enterprise tenant SLAs with weighted fair queuing, shuffle sharding, and adaptive load shedding.',
        problemStatement:
          'One heavy customer firing burst queries must never slow down 500 other SaaS tenants. Implement shuffle-sharding + Deficit Round Robin queues.',
        stack: ['Go / Python', 'Shuffle Sharding', 'Fair Queuing'],
        deliverables: [
          { title: 'Shuffle Shard Subset', detail: 'Map each tenant to 3 of 12 workers minimizing blast-radius overlap.' },
          { title: 'Deficit Round Robin Queue', detail: 'Isolate bursty tenants cleanly without starving light ones.' },
        ],
        starterFiles: [
          {
            filename: 'shuffle_shard.py',
            language: 'python',
            code: `import hashlib

def assign_shuffle_shard(tenant_id: str, total_workers: int = 12, shard_size: int = 3) -> list[int]:
    picked = []
    salt = 0
    while len(picked) < shard_size:
        idx = int(hashlib.sha256(f"{tenant_id}:{salt}".encode()).hexdigest(), 16) % total_workers
        if idx not in picked:
            picked.append(idx)
        salt += 1
    return sorted(picked)
`,
          },
        ],
        extensions: ['Visualize shared blast-radius overlap across 100 simulated tenants.'],
      },
    ],
  }),
];
