import { buildTrack, type LearnTopic } from '../sharedPractices';

export const backendCareerTracks: LearnTopic[] = [
  buildTrack({
    slug: 'fastapi-backend',
    domain: 'Backend & Career',
    title: 'FastAPI & Production Python APIs',
    level: 'Intermediate',
    blurb: 'Build fast, type-safe, observable Python APIs from first routes to production containers.',
    outcomes: [
      'Design validated REST endpoints with FastAPI, Pydantic v2, and dependency injection',
      'Integrate async SQLAlchemy 2.0, JWT auth, Redis caching, and background workers',
      'Ship resilient services with pytest suites, OpenTelemetry metrics, and Gunicorn/Uvicorn containers',
    ],
    episodes: [
      {
        title: 'Why FastAPI? ASGI, Type Hints & Your First Endpoint',
        stage: '1. Foundations',
        duration: '14 min',
        summary: 'Understand how ASGI enables async concurrency in Python and launch your first auto-documented FastAPI service.',
        keyPoints: [
          'ASGI decouples the async web server (Uvicorn) from application routing and validation',
          'Python type hints drive request parsing, runtime validation, and OpenAPI schema generation',
          'Interactive Swagger UI (/docs) and ReDoc (/redoc) are generated automatically from route signatures',
        ],
        snippetLabel: 'Minimal Health Endpoint',
        code: `from fastapi import FastAPI

app = FastAPI(title="Orders API", version="1.0.0")

@app.get("/health")
async def health_check() -> dict[str, str]:
    return {"status": "ok", "service": "orders-api"}`,
        practiceKey: 'validatePort',
      },
      {
        title: 'Path Parameters, Query Validation & Status Codes',
        stage: '1. Foundations',
        duration: '17 min',
        summary: 'Enforce strict input constraints on URL paths and query strings while returning semantic HTTP status codes.',
        keyPoints: [
          'Use Path() and Query() annotations to enforce bounds, regex patterns, and defaults before handler code runs',
          'Return explicit status codes with status.HTTP_201_CREATED or raise HTTPException for client errors',
          'Automatic 422 Unprocessable Entity responses eliminate repetitive manual validation boilerplate',
        ],
        snippetLabel: 'Validated Query & Path Route',
        code: `from fastapi import FastAPI, HTTPException, Path, Query, status

app = FastAPI()

@app.get("/orders/{order_id}", status_code=status.HTTP_200_OK)
async def get_order(
    order_id: int = Path(..., gt=0),
    currency: str = Query("USD", min_length=3, max_length=3),
):
    if order_id == 999:
        raise HTTPException(status_code=404, detail="Order not found")
    return {"order_id": order_id, "currency": currency.upper()}`,
        practiceKey: 'cleanRows',
      },
      {
        title: 'Pydantic v2 Models, Nested Schemas & Serialization',
        stage: '1. Foundations',
        duration: '20 min',
        summary: 'Separate input payloads from database and response schemas using Pydantic v2 BaseModel and field validators.',
        keyPoints: [
          'Define distinct Create, Update, and Response schemas so internal columns never leak in responses',
          'Use model_validator and field_validator in Pydantic v2 for cross-field rules and normalization',
          'ConfigDict(from_attributes=True) lets Pydantic serialize ORM objects directly without extra mapping code',
        ],
        snippetLabel: 'Pydantic v2 Request & Response Schemas',
        code: `from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator

class UserCreate(BaseModel):
    email: EmailStr
    age: int = Field(ge=18, le=120)

    @field_validator("email")
    @classmethod
    def normalize_email(cls, value: str) -> str:
        return value.strip().lower()

class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    email: EmailStr`,
        practiceKey: 'normalizeEmails',
      },
      {
        title: 'Dependency Injection (Depends) for Auth & Shared Config',
        stage: '1. Foundations',
        duration: '19 min',
        summary: 'Compose reusable request guards, settings, and resource lifecycles cleanly with FastAPI Depends().',
        keyPoints: [
          'Depends() resolves shared dependencies per request and caches results within the same request graph',
          'Generator dependencies using yield guarantee teardown for DB sessions and HTTP clients',
          'Router-level dependencies apply authentication or feature flags across dozens of endpoints at once',
        ],
        snippetLabel: 'Header Auth & Settings Dependency',
        code: `from functools import lru_cache
from fastapi import Depends, Header, HTTPException
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    api_key: str = "dev-secret"

@lru_cache
def get_settings() -> Settings:
    return Settings()

def verify_api_key(
    x_api_key: str = Header(...),
    settings: Settings = Depends(get_settings),
) -> str:
    if x_api_key != settings.api_key:
        raise HTTPException(status_code=401, detail="Invalid API key")
    return x_api_key`,
        practiceKey: 'validatePort',
      },
      {
        title: 'Async vs Sync Routes, Event Loops & Threadpools',
        stage: '2. Intermediate',
        duration: '21 min',
        summary: 'Avoid blocking the asyncio event loop by choosing the right route definition and async I/O drivers.',
        keyPoints: [
          'Use async def only with non-blocking drivers (httpx, asyncpg); blocking calls freeze all concurrent requests',
          'Standard def routes automatically run in AnyIO worker threads so legacy sync libraries stay safe',
          'Offload CPU-heavy work to ProcessPoolExecutor or dedicated task queues rather than async handlers',
        ],
        snippetLabel: 'Non-Blocking Fan-Out with httpx',
        code: `import asyncio
import httpx
from fastapi import APIRouter

router = APIRouter()

@router.get("/aggregate")
async def fetch_upstream_metrics():
    async with httpx.AsyncClient(timeout=2.5) as client:
        billing, inventory = await asyncio.gather(
            client.get("http://billing.internal/stats"),
            client.get("http://inventory.internal/stats"),
        )
    return {"billing": billing.json(), "inventory": inventory.json()}`,
        practiceKey: 'movingWindow',
      },
      {
        title: 'SQLAlchemy 2.0 Async Sessions & Alembic Migrations',
        stage: '2. Intermediate',
        duration: '24 min',
        summary: 'Wire async connection pooling with SQLAlchemy 2.0 and manage safe schema evolution using Alembic.',
        keyPoints: [
          'Use create_async_engine with pool_pre_ping=True and async_sessionmaker(expire_on_commit=False)',
          'Yield one AsyncSession per request and commit or roll back deterministically in a dependency',
          'Version every table and index change in Alembic rather than calling Base.metadata.create_all() in prod',
        ],
        snippetLabel: 'AsyncSession Dependency Pattern',
        code: `from collections.abc import AsyncIterator
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine

engine = create_async_engine("postgresql+asyncpg://app:pw@db:5432/prod", pool_pre_ping=True)
SessionLocal = async_sessionmaker(engine, expire_on_commit=False)

async def get_db() -> AsyncIterator[AsyncSession]:
    async with SessionLocal() as session:
        try:
            yield session
            await session.commit()
        except Exception:
            await session.rollback()
            raise`,
        practiceKey: 'batchSum',
      },
      {
        title: 'JWT Authentication, OAuth2 Scopes & Password Hashing',
        stage: '2. Intermediate',
        duration: '22 min',
        summary: 'Secure endpoints using short-lived JWT access tokens, Argon2/bcrypt password hashes, and OAuth2 scopes.',
        keyPoints: [
          'Hash passwords with Argon2 or bcrypt via pwdlib/passlib—never store reversible or unsalted digests',
          'Keep JWT payloads minimal (sub, exp, scope) and enforce algorithm whitelisting when decoding',
          'Use Security(..., scopes=[...]) to enforce fine-grained role permissions directly on routes',
        ],
        snippetLabel: 'JWT Creation & Current User Guard',
        code: `from datetime import datetime, timedelta, timezone
import jwt
from fastapi import Depends, HTTPException
from fastapi.security import OAuth2PasswordBearer

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/token")
SECRET = "replace-with-env-secret"

def create_access_token(subject: str, minutes: int = 15) -> str:
    exp = datetime.now(timezone.utc) + timedelta(minutes=minutes)
    return jwt.encode({"sub": subject, "exp": exp}, SECRET, algorithm="HS256")

def get_current_user(token: str = Depends(oauth2_scheme)) -> str:
    try:
        payload = jwt.decode(token, SECRET, algorithms=["HS256"])
        return payload["sub"]
    except jwt.PyJWTError as exc:
        raise HTTPException(status_code=401, detail="Invalid token") from exc`,
        practiceKey: 'dedupe',
      },
      {
        title: 'Background Tasks, Pagination & Cursor-Based APIs',
        stage: '2. Intermediate',
        duration: '18 min',
        summary: 'Keep response latencies low with FastAPI BackgroundTasks and implement scalable keyset pagination.',
        keyPoints: [
          'BackgroundTasks works well for lightweight post-response work like audit emails; use Celery/Dramatiq for retries',
          'Keyset (cursor) pagination avoids O(N) OFFSET scans and duplicate rows during live inserts',
          'Return next_cursor alongside items so clients paginate deterministically over large datasets',
        ],
        snippetLabel: 'Keyset Pagination + Background Audit',
        code: `from fastapi import BackgroundTasks, FastAPI, Query

app = FastAPI()

def write_audit_log(user_id: str, action: str) -> None:
    print(f"audit user={user_id} action={action}")

@app.get("/events")
async def list_events(
    bg: BackgroundTasks,
    after_id: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
):
    bg.add_task(write_audit_log, "anon", "list_events")
    rows = [{"id": after_id + i + 1} for i in range(limit)]
    return {"items": rows, "next_cursor": rows[-1]["id"] if rows else None}`,
        practiceKey: 'topRank',
      },
      {
        title: 'Testing FastAPI with pytest, TestClient & Dependency Overrides',
        stage: '3. Advanced & Production',
        duration: '20 min',
        summary: 'Write fast, isolated integration tests using app.dependency_overrides and async httpx clients.',
        keyPoints: [
          'Swap production DB or auth dependencies via app.dependency_overrides without monkeypatching internals',
          'Use httpx.AsyncClient with ASGITransport(app=app) to test async routes and lifespan events accurately',
          'Always clear dependency_overrides in a fixture teardown so test state never leaks across modules',
        ],
        snippetLabel: 'Async Test with Dependency Override',
        code: `import pytest
from httpx import ASGITransport, AsyncClient
from app.main import app, get_db

async def override_db():
    yield {"mock": True}

@pytest.mark.asyncio
async def test_orders_endpoint():
    app.dependency_overrides[get_db] = override_db
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        resp = await client.get("/health")
    app.dependency_overrides.clear()
    assert resp.status_code == 200`,
        practiceKey: 'cleanRows',
      },
      {
        title: 'Structured Logging, OpenTelemetry & Prometheus Metrics',
        stage: '3. Advanced & Production',
        duration: '22 min',
        summary: 'Instrument every request with correlation IDs, JSON structured logs, and latency histograms.',
        keyPoints: [
          'Attach a request_id via middleware and contextvars so all downstream logs share one trace key',
          'Emit structured JSON logs with structlog so log aggregators index status codes and user IDs cleanly',
          'Track p95/p99 latency histograms and error rates by route template rather than raw URL paths',
        ],
        snippetLabel: 'Request Timing & Correlation Middleware',
        code: `import time, uuid
from fastapi import FastAPI, Request

app = FastAPI()

@app.middleware("http")
async def request_context_middleware(request: Request, call_next):
    request_id = request.headers.get("X-Request-ID", str(uuid.uuid4()))
    start = time.perf_counter()
    response = await call_next(request)
    elapsed_ms = round((time.perf_counter() - start) * 1000, 2)
    response.headers["X-Request-ID"] = request_id
    response.headers["X-Process-Time-Ms"] = str(elapsed_ms)
    return response`,
        practiceKey: 'validatePort',
      },
      {
        title: 'Rate Limiting, Caching with Redis & Idempotency Keys',
        stage: '3. Advanced & Production',
        duration: '23 min',
        summary: 'Protect downstream databases with Redis read-through caching and safe retryable POST endpoints.',
        keyPoints: [
          'Honor Idempotency-Key headers on payment or order creation endpoints to prevent duplicate side effects',
          'Set explicit TTLs with small random jitter on Redis keys to avoid synchronized cache expiration spikes',
          'Fail open or degrade gracefully on non-critical cache outages so Redis blips do not take down reads',
        ],
        snippetLabel: 'Idempotency Guard in Redis',
        code: `from fastapi import Header, HTTPException
import redis.asyncio as redis

r = redis.from_url("redis://localhost:6379", decode_responses=True)

async def claim_idempotency_key(idempotency_key: str = Header(...)) -> str:
    acquired = await r.set(f"idem:{idempotency_key}", "processing", ex=3600, nx=True)
    if not acquired:
        raise HTTPException(status_code=409, detail="Duplicate request in flight or completed")
    return idempotency_key`,
        practiceKey: 'dedupe',
      },
      {
        title: 'Dockerizing with Uvicorn/Gunicorn Workers & Zero-Downtime Deploys',
        stage: '3. Advanced & Production',
        duration: '21 min',
        summary: 'Package FastAPI into a slim non-root container tuned for graceful shutdowns and multi-core throughput.',
        keyPoints: [
          'Use multi-stage Docker builds and a non-root user to shrink image attack surface and pull times',
          'Run Uvicorn workers behind Gunicorn (or multiple Kubernetes pods) to utilize all CPU cores',
          'Separate /health/live and /health/ready probes so orchestrators drain traffic before killing workers',
        ],
        snippetLabel: 'Production Dockerfile & Entrypoint',
        code: `FROM python:3.12-slim AS runtime
WORKDIR /app
RUN useradd --create-home appuser
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY ./app ./app
USER appuser
EXPOSE 8000
CMD ["gunicorn", "app.main:app", "-k", "uvicorn.workers.UvicornWorker", "-w", "4", "-b", "0.0.0.0:8000"]`,
        practiceKey: 'movingWindow',
      },
    ],
  }),

  buildTrack({
    slug: 'system-design',
    domain: 'Backend & Career',
    title: 'Data & Distributed System Design',
    level: 'Advanced',
    blurb: 'Master scalability, consistency trade-offs, streaming architectures, and fault-tolerant systems.',
    outcomes: [
      'Estimate capacity, QPS, storage, and bandwidth accurately before picking components',
      'Design partitioned databases, resilient caches, and decoupled event-driven pipelines',
      'Reason clearly about CAP/PACELC, consensus, sagas, and multi-region failover',
    ],
    episodes: [
      {
        title: 'Back-of-the-Envelope Estimation: QPS, Storage & Bandwidth',
        stage: '1. Foundations',
        duration: '16 min',
        summary: 'Turn vague product traffic numbers into concrete throughput, memory, and storage budgets in two minutes.',
        keyPoints: [
          'Memorize key powers: 1 day ≈ 86,400s (10^5s), 1M req/day ≈ 12 QPS average and ~30-50 QPS peak',
          'Distinguish read QPS vs write QPS early—90:10 read-heavy workloads call for aggressive caching',
          'Multiply daily payload size by retention days and replication factor (typically 3x) for disk sizing',
        ],
        snippetLabel: 'Capacity Sizing Calculator',
        code: `def estimate_capacity(daily_active_users: int, writes_per_user: int, payload_bytes: int, days: int = 365):
    daily_writes = daily_active_users * writes_per_user
    avg_qps = daily_writes / 86_400
    peak_qps = avg_qps * 3
    storage_tb = (daily_writes * payload_bytes * days * 3) / (1024 ** 4)
    return {"avg_qps": round(avg_qps, 1), "peak_qps": round(peak_qps, 1), "storage_tb_3x": round(storage_tb, 2)}`,
        practiceKey: 'batchSum',
      },
      {
        title: 'Load Balancers, Reverse Proxies & Consistent Hashing',
        stage: '1. Foundations',
        duration: '19 min',
        summary: 'Route traffic evenly across fleets and minimize cache misses when nodes join or leave a cluster.',
        keyPoints: [
          'L4 load balancers route packets fast by IP/port; L7 proxies inspect HTTP headers, paths, and cookies',
          'Naive hash(key) % N reshuffles nearly all keys when N changes; consistent hashing moves only ~1/N keys',
          'Virtual nodes (vnodes) balance key distribution across heterogeneous machines on the hash ring',
        ],
        snippetLabel: 'Consistent Hash Ring Lookup',
        code: `import bisect, hashlib

class HashRing:
    def __init__(self, nodes: list[str], vnodes: int = 100):
        self.ring: list[tuple[int, str]] = []
        for node in nodes:
            for i in range(vnodes):
                h = int(hashlib.md5(f"{node}#{i}".encode()).hexdigest(), 16)
                self.ring.append((h, node))
        self.ring.sort()
        self.keys = [k for k, _ in self.ring]

    def get_node(self, item_key: str) -> str:
        h = int(hashlib.md5(item_key.encode()).hexdigest(), 16)
        idx = bisect.bisect(self.keys, h) % len(self.ring)
        return self.ring[idx][1]`,
        practiceKey: 'validatePort',
      },
      {
        title: 'CAP Theorem, PACELC & Strong vs Eventual Consistency',
        stage: '1. Foundations',
        duration: '18 min',
        summary: 'Choose the right consistency guarantees under network partitions and normal low-latency operation.',
        keyPoints: [
          'Network partitions (P) are inevitable in distributed systems, forcing a choice between CP and AP',
          'PACELC extends CAP: even without a partition (E), systems trade off latency (L) vs consistency (C)',
          'Use quorum reads/writes (R + W > N) to tune consistency per request in Dynamo-style stores',
        ],
        snippetLabel: 'Quorum Consistency Check',
        code: `def is_strong_quorum(replicas: int, write_ack: int, read_ack: int) -> bool:
    """R + W > N guarantees at least one overlapping up-to-date replica."""
    if write_ack > replicas or read_ack > replicas:
        raise ValueError("Ack count cannot exceed replica count")
    return (write_ack + read_ack) > replicas

assert is_strong_quorum(replicas=3, write_ack=2, read_ack=2) is True
assert is_strong_quorum(replicas=3, write_ack=1, read_ack=2) is False`,
        practiceKey: 'dedupe',
      },
      {
        title: 'Database Indexing, B-Trees vs LSM-Trees & Read Replicas',
        stage: '1. Foundations',
        duration: '22 min',
        summary: 'Compare B-Tree and LSM-Tree storage engines and scale read-heavy databases safely despite replication lag.',
        keyPoints: [
          'B-Trees update pages in place for predictable read latency; LSM-Trees append to WAL/memtables for fast writes',
          'Composite index column order matters: place equality columns before range columns',
          'Read-your-own-writes consistency routes a user back to the primary briefly right after a mutation',
        ],
        snippetLabel: 'Read-Your-Own-Writes Router',
        code: `import time

class ReplicaRouter:
    def __init__(self, sticky_seconds: float = 2.0):
        self.last_write_ts: dict[str, float] = {}
        self.sticky_seconds = sticky_seconds

    def record_write(self, user_id: str) -> None:
        self.last_write_ts[user_id] = time.monotonic()

    def target_db(self, user_id: str) -> str:
        ts = self.last_write_ts.get(user_id, 0.0)
        return "primary" if (time.monotonic() - ts) < self.sticky_seconds else "read-replica"`,
        practiceKey: 'topRank',
      },
      {
        title: 'Horizontal Sharding, Partition Keys & Hotspot Mitigation',
        stage: '2. Intermediate',
        duration: '21 min',
        summary: 'Split terabyte-scale tables across shards while avoiding celebrity keys and expensive scatter-gather queries.',
        keyPoints: [
          'Pick a high-cardinality shard key aligned with your dominant query filter (e.g., tenant_id or user_id)',
          'Prevent celebrity key hotspots by salting keys with a small random suffix (key#0..key#9) and merging on read',
          'Secondary indexes across shards require async fan-out or dedicated search/index tables',
        ],
        snippetLabel: 'Salted Shard Key Routing',
        code: `import hashlib, random

def build_salted_key(entity_id: str, hot_entities: set[str], buckets: int = 8) -> str:
    if entity_id in hot_entities:
        return f"{entity_id}#{random.randint(0, buckets - 1)}"
    return entity_id

def pick_shard(partition_key: str, num_shards: int) -> int:
    digest = hashlib.sha256(partition_key.encode()).digest()
    return int.from_bytes(digest[:4], "big") % num_shards`,
        practiceKey: 'cleanRows',
      },
      {
        title: 'Caching Strategies: Cache-Aside, Write-Through & Stampede Protection',
        stage: '2. Intermediate',
        duration: '20 min',
        summary: 'Cut database load by 90%+ while defending against thundering herds, hot keys, and stale reads.',
        keyPoints: [
          'Cache-aside keeps the cache populated lazily on misses; write-through updates cache and DB synchronously',
          'Prevent cache stampedes on expired hot keys with singleflight coalescing or probabilistic early refresh',
          'Cache negative lookups briefly (e.g., 30s sentinel) to block cache-penetration attacks on missing IDs',
        ],
        snippetLabel: 'Cache-Aside with Jittered TTL',
        code: `import json, random

def get_or_load(cache, db, key: str, base_ttl: int = 300):
    raw = cache.get(key)
    if raw is not None:
        return json.loads(raw)
    record = db.fetch(key)
    ttl = base_ttl + random.randint(0, 60)
    cache.setex(key, ttl, json.dumps(record if record is not None else {"__missing": True}))
    return record`,
        practiceKey: 'movingWindow',
      },
      {
        title: 'Message Queues vs Event Logs: RabbitMQ, Kafka & Outbox Pattern',
        stage: '2. Intermediate',
        duration: '23 min',
        summary: 'Decouple microservices reliably and guarantee atomic DB-write plus event-publish using the Transactional Outbox.',
        keyPoints: [
          'Work queues delete messages on ack; partitioned logs (Kafka) retain offsets for replay and multiple consumers',
          'Dual-writing DB + Kafka in app code can fail partially; write to an outbox table in the same DB transaction',
          'Pair at-least-once delivery with idempotent consumers keyed by event_id to achieve effectively-once behavior',
        ],
        snippetLabel: 'Transactional Outbox SQL Pattern',
        code: `BEGIN;
  INSERT INTO orders (id, user_id, total_cents)
  VALUES ('ord_101', 'usr_42', 4900);

  INSERT INTO outbox_events (id, aggregate_id, event_type, payload)
  VALUES ('evt_901', 'ord_101', 'OrderCreated', '{"total_cents": 4900}');
COMMIT;`,
        practiceKey: 'dedupe',
      },
      {
        title: 'Rate Limiters: Token Bucket, Sliding Window & Redis Lua Scripts',
        stage: '2. Intermediate',
        duration: '19 min',
        summary: 'Protect APIs from bursts and noisy neighbors using atomic distributed rate limiters.',
        keyPoints: [
          'Token bucket permits controlled short bursts while enforcing a steady long-term refill rate',
          'Fixed-window counters allow 2x spikes across minute boundaries; sliding window logs/counters smooth edges',
          'Execute read-check-increment logic inside a single Redis Lua script to eliminate race conditions',
        ],
        snippetLabel: 'Token Bucket Limiter Logic',
        code: `import time

class TokenBucket:
    def __init__(self, capacity: float, refill_per_sec: float):
        self.capacity = capacity
        self.refill_per_sec = refill_per_sec
        self.tokens = capacity
        self.updated_at = time.monotonic()

    def allow(self, cost: float = 1.0) -> bool:
        now = time.monotonic()
        self.tokens = min(self.capacity, self.tokens + (now - self.updated_at) * self.refill_per_sec)
        self.updated_at = now
        if self.tokens >= cost:
            self.tokens -= cost
            return True
        return False`,
        practiceKey: 'movingWindow',
      },
      {
        title: 'Designing a Real-Time Analytics & Ingestion Pipeline',
        stage: '3. Advanced & Production',
        duration: '25 min',
        summary: 'Architect high-throughput telemetry ingestion from edge collectors through Kafka, Flink/Spark, and OLAP stores.',
        keyPoints: [
          'Buffer bursts at stateless edge gateways before writing to partitioned Kafka topics keyed by tenant_id',
          'Use event-time watermarks and allowed lateness in stream processors to handle out-of-order mobile events',
          'Serve sub-second dashboards from ClickHouse/Pinot while archiving raw Parquet files to object storage',
        ],
        snippetLabel: 'Ingestion Architecture & Window Aggregation',
        code: `from collections import defaultdict

def rollup_minute_metrics(events: list[tuple[int, str, float]]) -> dict[tuple[int, str], float]:
    """Bucket (event_ts_sec, metric, value) into 60s event-time tumbling windows."""
    buckets: dict[tuple[int, str], float] = defaultdict(float)
    for ts_sec, metric, value in events:
        window_start = (ts_sec // 60) * 60
        buckets[(window_start, metric)] += value
    return dict(buckets)`,
        practiceKey: 'batchSum',
      },
      {
        title: 'Distributed Consensus, Leader Election & Split-Brain Prevention',
        stage: '3. Advanced & Production',
        duration: '24 min',
        summary: 'Understand how Raft/etcd elect leaders, why fencing tokens matter, and how systems survive network splits.',
        keyPoints: [
          'Raft requires a strict majority ((N // 2) + 1) to elect a leader or commit log entries, preventing dual leaders',
          'Distributed locks with TTLs alone are unsafe under GC pauses; pair them with monotonically increasing fencing tokens',
          'Deploy consensus clusters in odd sizes (3 or 5 nodes) across failure domains—never even sizes',
        ],
        snippetLabel: 'Storage Guard with Fencing Token',
        code: `class FencedStore:
    def __init__(self):
        self.highest_token = 0
        self.data: dict[str, str] = {}

    def write(self, key: str, value: str, fencing_token: int) -> None:
        if fencing_token < self.highest_token:
            raise RuntimeError(f"Stale lock token {fencing_token} < {self.highest_token}")
        self.highest_token = fencing_token
        self.data[key] = value`,
        practiceKey: 'validatePort',
      },
      {
        title: 'Saga Pattern, Two-Phase Commit & Distributed Transactions',
        stage: '3. Advanced & Production',
        duration: '22 min',
        summary: 'Coordinate multi-service workflows without holding cross-service database locks using compensating actions.',
        keyPoints: [
          'Two-Phase Commit (2PC) gives atomicity but blocks participants if the coordinator crashes mid-prepare',
          'Sagas split workflows into local transactions plus idempotent compensating steps on failure',
          'Prefer orchestration (explicit state machine) for complex flows and choreography for simple event reactions',
        ],
        snippetLabel: 'Orchestrated Saga Step Runner',
        code: `def run_checkout_saga(steps: list[tuple[callable, callable]]) -> bool:
    completed: list[callable] = []
    for execute, compensate in steps:
        if not execute():
            for undo in reversed(completed):
                undo()
            return False
        completed.append(compensate)
    return True`,
        practiceKey: 'normalizeEmails',
      },
      {
        title: 'Multi-Region Active-Active Architecture & Disaster Recovery',
        stage: '3. Advanced & Production',
        duration: '24 min',
        summary: 'Balance RPO/RTO targets, geo-DNS routing, and conflict resolution across global regions.',
        keyPoints: [
          'Define Recovery Point Objective (max data loss) and Recovery Time Objective (max downtime) before picking active-passive vs active-active',
          'Geo-route users to the nearest healthy region with health-checked Anycast/DNS and regional failover',
          'Resolve concurrent multi-region writes via home-region pinning, CRDTs, or deterministic last-write-wins timestamps',
        ],
        snippetLabel: 'Region Health & Failover Selector',
        code: `def select_region(user_region: str, health: dict[str, bool], fallback_order: list[str]) -> str:
    if health.get(user_region):
        return user_region
    for region in fallback_order:
        if health.get(region):
            return region
    raise RuntimeError("All regions unhealthy")`,
        practiceKey: 'topRank',
      },
    ],
  }),

  buildTrack({
    slug: 'dsa-python',
    domain: 'Backend & Career',
    title: 'Data Structures & Algorithms in Python',
    level: 'Intermediate',
    blurb: 'Master core problem-solving patterns in idiomatic Python for coding interviews and performance tuning.',
    outcomes: [
      'Analyze time and space complexity accurately including Python built-in container costs',
      'Apply hash maps, two pointers, sliding windows, stacks, heaps, and binary search fluently',
      'Solve tree, graph, backtracking, and dynamic programming problems with clean templates',
    ],
    episodes: [
      {
        title: 'Big-O Complexity, Amortized Lists & Python Memory Internals',
        stage: '1. Foundations',
        duration: '15 min',
        summary: 'Know the real cost of Python list slicing, pop(0), dict lookups, and string concatenation in loops.',
        keyPoints: [
          'list.append() is O(1) amortized, whereas list.pop(0) or insert(0, x) shifts every element in O(N)',
          'Building strings with += inside a loop can degrade to O(N^2); collect fragments and use "".join()',
          'set and dict membership checks are O(1) average, turning nested O(N^2) scans into linear passes',
        ],
        snippetLabel: 'O(N) String & Container Operations',
        code: `def join_tokens_linear(tokens: list[str]) -> str:
    parts: list[str] = []
    for tok in tokens:
        if tok:
            parts.append(tok.strip().lower())
    return ",".join(parts)`,
        practiceKey: 'batchSum',
      },
      {
        title: 'Hash Maps & Sets: Two Sum, Grouping & O(1) Lookups',
        stage: '1. Foundations',
        duration: '18 min',
        summary: 'Leverage dict, defaultdict, and Counter to replace nested loops with single-pass lookups.',
        keyPoints: [
          'Store previously seen values -> indices in a dict to detect complements or duplicates in one pass',
          'collections.Counter counts frequencies in O(N) and supports most_common(k) cleanly',
          'Use tuple keys (such as sorted characters) to group anagrams or composite records in defaultdict(list)',
        ],
        snippetLabel: 'Single-Pass Two Sum & Grouping',
        code: `from collections import defaultdict

def two_sum(nums: list[int], target: int) -> list[int]:
    seen: dict[int, int] = {}
    for i, num in enumerate(nums):
        need = target - num
        if need in seen:
            return [seen[need], i]
        seen[num] = i
    return []

def group_anagrams(words: list[str]) -> list[list[str]]:
    groups: dict[tuple[str, ...], list[str]] = defaultdict(list)
    for w in words:
        groups[tuple(sorted(w))].append(w)
    return list(groups.values())`,
        practiceKey: 'dedupe',
      },
      {
        title: 'Two Pointers & Prefix Sums for Array and String Problems',
        stage: '1. Foundations',
        duration: '19 min',
        summary: 'Shrink O(N^2) range checks to O(N) using opposite-end pointers, read/write pointers, and prefix sums.',
        keyPoints: [
          'Opposite-end pointers (left, right) solve sorted pair sums, container volume, and palindrome checks in O(1) space',
          'Slow/fast write pointers filter or deduplicate arrays in place without extra allocations',
          'Prefix sums answer arbitrary range-sum queries in O(1) after an O(N) precompute pass',
        ],
        snippetLabel: 'In-Place Filter & Prefix Sum Query',
        code: `def build_prefix(nums: list[int]) -> list[int]:
    prefix = [0]
    for x in nums:
        prefix.append(prefix[-1] + x)
    return prefix

def range_sum(prefix: list[int], left: int, right: int) -> int:
    """Sum of nums[left..right] inclusive in O(1)."""
    return prefix[right + 1] - prefix[left]`,
        practiceKey: 'cleanRows',
      },
      {
        title: 'Fixed & Variable Sliding Windows for Subarray Problems',
        stage: '1. Foundations',
        duration: '20 min',
        summary: 'Maintain rolling window invariants cleanly to find optimal contiguous subarrays and substrings.',
        keyPoints: [
          'Fixed windows add the entering right element and subtract the leaving left element in O(1) per step',
          'Variable windows expand right to satisfy a constraint, then shrink left while valid or invalid',
          'Every element enters and leaves the window at most once, guaranteeing O(N) total runtime',
        ],
        snippetLabel: 'Longest Unique Substring Window',
        code: `def length_of_longest_unique_substring(s: str) -> int:
    last_seen: dict[str, int] = {}
    left = best = 0
    for right, ch in enumerate(s):
        if ch in last_seen and last_seen[ch] >= left:
            left = last_seen[ch] + 1
        last_seen[ch] = right
        best = max(best, right - left + 1)
    return best`,
        practiceKey: 'movingWindow',
      },
      {
        title: 'Stacks, Monotonic Stacks & Deques (collections.deque)',
        stage: '2. Intermediate',
        duration: '20 min',
        summary: 'Solve next-greater-element, bracket matching, and sliding-window maximum problems in linear time.',
        keyPoints: [
          'Use a plain Python list as a LIFO stack (append/pop) and collections.deque for O(1) pops from both ends',
          'Monotonic stacks maintain sorted candidates to find the next warmer day or histogram area in O(N)',
          'Monotonic deques drop out-of-window indices from the front and dominated values from the back',
        ],
        snippetLabel: 'Monotonic Stack: Next Greater Value',
        code: `def next_greater_elements(nums: list[int]) -> list[int]:
    result = [-1] * len(nums)
    stack: list[int] = []  # stores indices with decreasing values
    for i, val in enumerate(nums):
        while stack and nums[stack[-1]] < val:
            result[stack.pop()] = val
        stack.append(i)
    return result`,
        practiceKey: 'validatePort',
      },
      {
        title: 'Binary Search Beyond Sorted Arrays: Search on Answer Space',
        stage: '2. Intermediate',
        duration: '21 min',
        summary: 'Eliminate off-by-one bugs with clean loop invariants and apply binary search to monotonic optimization problems.',
        keyPoints: [
          'Use Python bisect_left/bisect_right for standard insertion points in sorted lists',
          'When a feasibility predicate feasible(mid) switches monotonically from False to True, binary search the answer range',
          'Standardize on closed [lo, hi] or half-open [lo, hi) bounds so termination never infinite-loops',
        ],
        snippetLabel: 'Binary Search on Minimum Capacity',
        code: `def min_ship_capacity(weights: list[int], max_days: int) -> int:
    def can_ship(cap: int) -> bool:
        days, load = 1, 0
        for w in weights:
            if load + w > cap:
                days += 1
                load = 0
            load += w
        return days <= max_days

    lo, hi = max(weights), sum(weights)
    while lo < hi:
        mid = (lo + hi) // 2
        if can_ship(mid):
            hi = mid
        else:
            lo = mid + 1
    return lo`,
        practiceKey: 'topRank',
      },
      {
        title: 'Linked Lists, Fast/Slow Pointers & LRU Cache (OrderedDict)',
        stage: '2. Intermediate',
        duration: '22 min',
        summary: 'Use dummy heads for clean pointer manipulation and combine hash maps with doubly linked lists for O(1) LRU caches.',
        keyPoints: [
          'A sentinel dummy node eliminates special cases when inserting or deleting at the head of a linked list',
          'Floyd fast/slow pointers detect cycles and locate midpoints in O(1) extra memory',
          'OrderedDict.move_to_end() and popitem(last=False) implement an O(1) LRU cache in 15 lines of Python',
        ],
        snippetLabel: 'O(1) LRU Cache with OrderedDict',
        code: `from collections import OrderedDict

class LRUCache:
    def __init__(self, capacity: int):
        self.cap = capacity
        self.cache: OrderedDict[int, int] = OrderedDict()

    def get(self, key: int) -> int:
        if key not in self.cache:
            return -1
        self.cache.move_to_end(key)
        return self.cache[key]

    def put(self, key: int, value: int) -> None:
        if key in self.cache:
            self.cache.move_to_end(key)
        self.cache[key] = value
        if len(self.cache) > self.cap:
            self.cache.popitem(last=False)`,
        practiceKey: 'dedupe',
      },
      {
        title: 'Trees, Recursion, BFS Level Order & DFS Traversals',
        stage: '2. Intermediate',
        duration: '22 min',
        summary: 'Reason cleanly about recursive tree subproblems, iterative DFS, and level-by-level BFS queues.',
        keyPoints: [
          'Every tree DFS boils down to: base case (if not node), recurse left/right, and combine child results',
          'Use collections.deque for BFS level-order traversal by snapshotting len(queue) at each level',
          'Pass state downward (bounds/running sum) vs returning summaries upward (height/diameter)',
        ],
        snippetLabel: 'BFS Level-Order Traversal',
        code: `from collections import deque

def level_order(root) -> list[list[int]]:
    if not root:
        return []
    levels: list[list[int]] = []
    q = deque([root])
    while q:
        level = []
        for _ in range(len(q)):
            node = q.popleft()
            level.append(node.val)
            if node.left: q.append(node.left)
            if node.right: q.append(node.right)
        levels.append(level)
    return levels`,
        practiceKey: 'batchSum',
      },
      {
        title: 'Heaps & Priority Queues (heapq): Top-K & Merge K Streams',
        stage: '3. Advanced & Production',
        duration: '20 min',
        summary: 'Maintain streaming medians, Top-K rankings, and K-way merges in O(N log K) using Python heapq.',
        keyPoints: [
          'Python heapq provides a min-heap; negate numeric keys (or wrap tuples) when you need a max-heap',
          'Keep a min-heap of size K to track the K largest items in O(N log K) without sorting all N elements',
          'Include a tie-breaker index in heap tuples ((priority, idx, obj)) so Python never compares unorderable objects',
        ],
        snippetLabel: 'K-Way Sorted Stream Merge',
        code: `import heapq

def merge_k_sorted(lists: list[list[int]]) -> list[int]:
    heap: list[tuple[int, int, int]] = []
    for list_idx, arr in enumerate(lists):
        if arr:
            heapq.heappush(heap, (arr[0], list_idx, 0))
    merged: list[int] = []
    while heap:
        val, list_idx, elem_idx = heapq.heappop(heap)
        merged.append(val)
        if elem_idx + 1 < len(lists[list_idx]):
            nxt = lists[list_idx][elem_idx + 1]
            heapq.heappush(heap, (nxt, list_idx, elem_idx + 1))
    return merged`,
        practiceKey: 'topRank',
      },
      {
        title: 'Graphs: Topological Sort, Shortest Path & Union-Find (DSU)',
        stage: '3. Advanced & Production',
        duration: '24 min',
        summary: 'Model dependency DAGs, weighted shortest paths, and dynamic connected components cleanly.',
        keyPoints: [
          'Kahn algorithm (in-degree queue) detects cycles and produces a valid topological ordering in O(V + E)',
          'Dijkstra with heapq finds shortest paths in non-negative weighted graphs in O((V + E) log V)',
          'Union-Find with path compression and union-by-rank answers connectivity queries in near-O(1)',
        ],
        snippetLabel: 'Kahn Topological Sort',
        code: `from collections import defaultdict, deque

def topo_sort(num_nodes: int, edges: list[tuple[int, int]]) -> list[int]:
    graph: dict[int, list[int]] = defaultdict(list)
    indegree = [0] * num_nodes
    for src, dst in edges:
        graph[src].append(dst)
        indegree[dst] += 1
    q = deque(i for i in range(num_nodes) if indegree[i] == 0)
    order: list[int] = []
    while q:
        node = q.popleft()
        order.append(node)
        for nxt in graph[node]:
            indegree[nxt] -= 1
            if indegree[nxt] == 0:
                q.append(nxt)
    return order if len(order) == num_nodes else []`,
        practiceKey: 'normalizeEmails',
      },
      {
        title: 'Backtracking & Pruning: Permutations, Subsets & Constraints',
        stage: '3. Advanced & Production',
        duration: '21 min',
        summary: 'Explore combinatorial search spaces systematically with choose/explore/unchoose and early pruning.',
        keyPoints: [
          'Structure backtracking with a current path, a start index or used set, and a clean undo step after recursion',
          'Sort the input first so duplicate branches (nums[i] == nums[i - 1]) can be skipped in O(1)',
          'Prune invalid partial states immediately before recursing to cut exponential search trees dramatically',
        ],
        snippetLabel: 'Combination Sum with Pruning',
        code: `def combination_sum(candidates: list[int], target: int) -> list[list[int]]:
    candidates.sort()
    res: list[list[int]] = []

    def backtrack(start: int, remaining: int, path: list[int]) -> None:
        if remaining == 0:
            res.append(path.copy())
            return
        for i in range(start, len(candidates)):
            if candidates[i] > remaining:
                break
            path.append(candidates[i])
            backtrack(i, remaining - candidates[i], path)
            path.pop()

    backtrack(0, target, [])
    return res`,
        practiceKey: 'cleanRows',
      },
      {
        title: 'Dynamic Programming: Memoization, Tabulation & Space Optimization',
        stage: '3. Advanced & Production',
        duration: '25 min',
        summary: 'Derive recurrence relations systematically from top-down @lru_cache to space-optimized bottom-up DP.',
        keyPoints: [
          'Identify the state tuple (index, remaining_budget) and base cases before writing any loop',
          'Start with top-down @functools.lru_cache(None) to validate correctness, then convert to bottom-up if needed',
          'Compress 2D DP tables to a 1D rolling row whenever transitions only depend on the previous row',
        ],
        snippetLabel: 'Top-Down & 1D Bottom-Up Coin Change',
        code: `def min_coins(coins: list[int], amount: int) -> int:
    INF = amount + 1
    dp = [INF] * (amount + 1)
    dp[0] = 0
    for total in range(1, amount + 1):
        for coin in coins:
            if coin <= total:
                dp[total] = min(dp[total], dp[total - coin] + 1)
    return -1 if dp[amount] == INF else dp[amount]`,
        practiceKey: 'movingWindow',
      },
    ],
  }),

  buildTrack({
    slug: 'interview',
    domain: 'Backend & Career',
    title: 'Tech & Data Engineering Interview Prep',
    level: 'Advanced',
    blurb: 'Prepare end-to-end for SQL, Python, pipeline design, debugging, and behavioral interview loops.',
    outcomes: [
      'Solve senior SQL window, retention, and skew debugging questions under interview pressure',
      'Articulate clear batch/streaming, data modeling, and API architecture trade-offs',
      'Communicate ownership, postmortems, and measurable business impact across behavioral loops',
    ],
    episodes: [
      {
        title: 'Resume Architecture, Impact Metrics & Behavioral Storytelling (STAR)',
        stage: '1. Foundations',
        duration: '16 min',
        summary: 'Frame engineering work around measurable latency, cost, and reliability outcomes rather than tool lists.',
        keyPoints: [
          'Lead bullets with impact and scale: "Cut Airflow SLA misses by 78% across 4TB/day pipelines"',
          'Prepare 5 versatile STAR stories covering conflict, ambiguity, outage recovery, scale, and mentorship',
          'Keep Situation and Task under 25% of your answer so Actions and quantified Results take center stage',
        ],
        snippetLabel: 'High-Signal Impact Bullet Template',
        code: `# Weak:  Built ETL pipelines using Python, Spark, and Snowflake.
# Strong: Re-architected daily billing ETL from row-by-row Python to partitioned
#         PySpark + Snowflake MERGE, cutting runtime from 3.5h to 22m and saving $4.2k/mo.`,
        practiceKey: 'normalizeEmails',
      },
      {
        title: 'SQL Interview Patterns: Window Functions, Gaps & Retention',
        stage: '1. Foundations',
        duration: '22 min',
        summary: 'Master the five SQL patterns behind 80% of data engineering and analytics live coding screens.',
        keyPoints: [
          'Use ROW_NUMBER() OVER (PARTITION BY ... ORDER BY ...) for latest-record deduplication without GROUP BY loss',
          'Detect consecutive active days (islands-and-gaps) by subtracting ROW_NUMBER() from event_date',
          'Compute rolling 7-day metrics cleanly with ROWS/RANGE BETWEEN 6 PRECEDING AND CURRENT ROW',
        ],
        snippetLabel: 'Latest Record Deduplication & Streak SQL',
        code: `WITH ranked AS (
  SELECT
    user_id,
    updated_at,
    status,
    ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY updated_at DESC) AS rn
  FROM account_events
)
SELECT user_id, updated_at, status
FROM ranked
WHERE rn = 1;`,
        practiceKey: 'movingWindow',
      },
      {
        title: 'Python Coding Rounds: Writing Clean, Idiomatic, Bug-Free Code',
        stage: '1. Foundations',
        duration: '18 min',
        summary: 'Demonstrate production habits during live Python screens—edge cases, type hints, and dry-run testing.',
        keyPoints: [
          'Clarify input constraints (empty lists, nulls, duplicates, negative values) before writing line one',
          'Decompose helper functions cleanly and narrate time/space complexity as you code',
          'Walk through at least one normal case and one edge case line-by-line after finishing',
        ],
        snippetLabel: 'Defensive Interview Helper Style',
        code: `def parse_positive_amounts(rows: list[dict[str, object]]) -> list[float]:
    valid: list[float] = []
    for row in rows:
        raw = row.get("amount")
        if isinstance(raw, (int, float)) and raw > 0:
            valid.append(float(raw))
    return valid`,
        practiceKey: 'cleanRows',
      },
      {
        title: 'Data Modeling Interviews: Star Schema vs OBT & Slowly Changing Dimensions',
        stage: '1. Foundations',
        duration: '21 min',
        summary: 'Choose grain, fact/dimension tables, and SCD Type 2 history cleanly in warehouse modeling rounds.',
        keyPoints: [
          'State the exact grain of your fact table first (e.g., one row per order line item)',
          'Use SCD Type 2 (effective_from, effective_to, is_current) when historical attribute accuracy matters',
          'Explain when One Big Table (OBT) wins on columnar cloud warehouses vs normalized star schemas',
        ],
        snippetLabel: 'SCD Type 2 Dimension Table DDL',
        code: `CREATE TABLE dim_customer (
  customer_sk      BIGINT PRIMARY KEY,
  customer_id      VARCHAR(64) NOT NULL,
  tier             VARCHAR(32) NOT NULL,
  effective_from   TIMESTAMP NOT NULL,
  effective_to     TIMESTAMP NOT NULL,
  is_current       BOOLEAN NOT NULL
);`,
        practiceKey: 'dedupe',
      },
      {
        title: 'Debugging & Fixing Slow SQL Queries and Skewed Spark Joins',
        stage: '2. Intermediate',
        duration: '23 min',
        summary: 'Diagnose query plans, partition pruning failures, and 99%-stuck Spark stages in live troubleshooting rounds.',
        keyPoints: [
          'Wrapping indexed or partitioned columns in functions (e.g., DATE(created_at) = ...) disables pruning',
          'Broadcast small dimension tables (<100MB) in Spark to eliminate expensive shuffle joins',
          'Fix null or hot-key join skew with AQE skew join hints or salted join keys',
        ],
        snippetLabel: 'Broadcast Join & Non-Sargable Fix',
        code: `-- Avoid: WHERE DATE(created_at) = '2026-11-01'  (breaks index/partition pruning)
-- Prefer:
SELECT order_id, total_cents
FROM fact_orders
WHERE created_at >= TIMESTAMP '2026-11-01 00:00:00'
  AND created_at <  TIMESTAMP '2026-11-02 00:00:00';`,
        practiceKey: 'topRank',
      },
      {
        title: 'Pipeline Design Interviews: Batch vs Streaming & Late-Arriving Data',
        stage: '2. Intermediate',
        duration: '24 min',
        summary: 'Justify batch, micro-batch, or streaming architectures and explain idempotent backfills cleanly.',
        keyPoints: [
          'Default to batch or micro-batch unless business SLAs genuinely require sub-minute freshness',
          'Separate event_time from ingestion_time and reprocess overlapping lookback windows for late data',
          'Ensure every sink uses MERGE or atomic partition replacement so re-runs never double-count',
        ],
        snippetLabel: 'Idempotent Partition Merge',
        code: `MERGE INTO gold.daily_revenue AS target
USING staging.daily_revenue_2026_11_01 AS src
ON target.order_date = src.order_date AND target.region = src.region
WHEN MATCHED THEN UPDATE SET total_usd = src.total_usd
WHEN NOT MATCHED THEN INSERT (order_date, region, total_usd)
VALUES (src.order_date, src.region, src.total_usd);`,
        practiceKey: 'batchSum',
      },
      {
        title: 'API & Backend Design Rounds: Idempotency, Retries & Contracts',
        stage: '2. Intermediate',
        duration: '20 min',
        summary: 'Design resilient backend interfaces that survive client retries, partial outages, and schema changes.',
        keyPoints: [
          'Combine exponential backoff with full jitter so retrying clients do not synchronize into a second outage',
          'Use circuit breakers and strict timeouts to prevent slow dependencies from exhausting worker pools',
          'Evolve APIs backward-compatibly with additive fields, explicit versions, and deprecation windows',
        ],
        snippetLabel: 'Exponential Backoff with Full Jitter',
        code: `import random

def retry_delay_seconds(attempt: int, base: float = 0.25, cap: float = 10.0) -> float:
    ceiling = min(cap, base * (2 ** attempt))
    return round(random.uniform(0, ceiling), 3)`,
        practiceKey: 'validatePort',
      },
      {
        title: 'Data Quality, Contracts, Lineage & Observability in Interviews',
        stage: '2. Intermediate',
        duration: '19 min',
        summary: 'Show senior maturity by building automated quality gates, SLAs, and data contracts into every design.',
        keyPoints: [
          'Enforce schema and semantic contracts at producer boundaries before bad data reaches downstream marts',
          'Apply the Write-Audit-Publish (WAP) pattern: validate staging tables before swapping production pointers',
          'Monitor freshness, volume anomalies, null rates, and referential integrity with clear alert ownership',
        ],
        snippetLabel: 'Write-Audit-Publish Quality Gate',
        code: `def validate_staging_batch(row_count: int, null_emails: int, min_rows: int = 1) -> None:
    if row_count < min_rows:
        raise ValueError(f"Volume gate failed: {row_count} < {min_rows}")
    if null_emails > 0:
        raise ValueError(f"Contract breach: {null_emails} null emails detected")`,
        practiceKey: 'normalizeEmails',
      },
      {
        title: 'Live System Design Walkthrough: End-to-End Event Tracking Platform',
        stage: '3. Advanced & Production',
        duration: '26 min',
        summary: 'Tie together ingestion, deduplication, lakehouse storage, and serving in a full 45-minute mock design.',
        keyPoints: [
          'Start with requirements & scale math, draw the happy-path data flow, then deep-dive into bottlenecks',
          'Deduplicate at-least-once clickstreams using sliding-window state or Iceberg/Delta MERGE by event_id',
          'Serve real-time counts via pre-aggregated OLAP tables while keeping raw Bronze logs replayable',
        ],
        snippetLabel: 'Event Envelope & Dedupe Key',
        code: `from dataclasses import dataclass

@dataclass(frozen=True)
class TrackingEvent:
    event_id: str
    user_id: str
    event_name: str
    event_ts_ms: int

def dedupe_key(evt: TrackingEvent) -> str:
    return f"{evt.user_id}:{evt.event_id}"`,
        practiceKey: 'dedupe',
      },
      {
        title: 'Incident Postmortems, Trade-off Articulation & Production Readiness',
        stage: '3. Advanced & Production',
        duration: '20 min',
        summary: 'Stand out in Staff/Senior interviews with blameless root-cause analysis and pragmatic architectural trade-offs.',
        keyPoints: [
          'Structure outage stories around detection gap, blast radius containment, root cause, and systemic prevention',
          'Never claim a design has "no downsides"—explicitly name cost, operational complexity, and consistency trade-offs',
          'Define runbooks, dashboards, and rollback triggers before launching any new service or pipeline',
        ],
        snippetLabel: 'Automated SLO Burn Alert Check',
        code: `def check_sla_breach(p99_ms: float, error_rate: float, max_p99_ms: float = 250.0, max_err: float = 0.01) -> list[str]:
    alerts: list[str] = []
    if p99_ms > max_p99_ms:
        alerts.append(f"Latency breach: p99={p99_ms}ms")
    if error_rate > max_err:
        alerts.append(f"Error budget burn: rate={error_rate:.2%}")
    return alerts`,
        practiceKey: 'validatePort',
      },
      {
        title: 'Staff/Senior Signals: Cost Optimization, SLAs & Cross-Team Alignment',
        stage: '3. Advanced & Production',
        duration: '21 min',
        summary: 'Demonstrate technical leadership through FinOps awareness, pragmatic build-vs-buy decisions, and RFC alignment.',
        keyPoints: [
          'Quantify cloud spend drivers (egress, warehouse compute, over-partitioned small files) and optimize high-ROI workloads first',
          'Write concise RFCs comparing two concrete options with reversible migration paths',
          'Tie engineering SLAs directly to downstream customer or finance deadlines rather than arbitrary targets',
        ],
        snippetLabel: 'Warehouse Spend Attribution Helper',
        code: `def attribute_compute_cost(team_credits: dict[str, float], credit_price: float = 3.0) -> dict[str, float]:
    return {
        team: round(credits * credit_price, 2)
        for team, credits in sorted(team_credits.items(), key=lambda x: -x[1])
    }`,
        practiceKey: 'batchSum',
      },
      {
        title: 'Final Mock Loop Checklist, Offer Negotiation & 90-Day Plan',
        stage: '3. Advanced & Production',
        duration: '17 min',
        summary: 'Execute interview week smoothly, ask sharp reverse-interview questions, and evaluate total compensation fairly.',
        keyPoints: [
          'Ask interviewers about on-call load, recent postmortems, and how roadmap priorities are decided',
          'Evaluate total compensation holistically: base, equity vesting/liquidity, bonus targets, and growth scope',
          'Enter your first 90 days listening first—ship one high-trust reliability or visibility win in month one',
        ],
        snippetLabel: 'Total Comp Comparison Helper',
        code: `def annualized_comp(base: int, annual_bonus: int, equity_total: int, vesting_years: int = 4, sign_on: int = 0) -> int:
    return base + annual_bonus + (equity_total // vesting_years) + (sign_on // vesting_years)`,
        practiceKey: 'topRank',
      },
    ],
  }),
  buildTrack({
    slug: 'rust',
    domain: 'Backend & Career',
    title: 'Rust Programming (Basic to Advanced)',
    level: 'Intermediate',
    blurb: 'Master ownership, lifetimes, fearless concurrency, Tokio async services, Polars/Arrow data tooling, and PyO3 Python extensions.',
    outcomes: [
      'Write memory-safe, zero-cost-abstraction Rust using ownership, borrowing, lifetimes, enums, and traits',
      'Build high-throughput concurrent systems and async REST/gRPC backends with Tokio, Axum, and Serde',
      'Supercharge Python and data pipelines with Polars, Apache Arrow, Apache DataFusion, and PyO3 native extensions',
    ],
    episodes: [
      {
        title: 'Cargo, Variables, Types & Your First Rust CLI',
        stage: '1. Foundations',
        duration: '15 min',
        summary: 'Install the Rust toolchain via rustup, initialize a Cargo project, understand immutable-by-default bindings, scalar/compound types, and expressions.',
        keyPoints: [
          'Variables are immutable by default; opt into mutability explicitly with `let mut` and type annotations where needed',
          'Expressions return values in Rust blocks, eliminating redundant intermediate variables and making control flow crisp',
          'Cargo unifies package management, building, formatting (`cargo fmt`), linting (`cargo clippy`), and testing',
        ],
        snippetLabel: 'Cargo Main & Expression Control Flow',
        code: `fn main() {
    let workers: u32 = 4;
    let mode = if workers > 2 { "parallel" } else { "single" };
    println!("Pipeline mode: {mode} ({workers} workers)");
}`,
        practiceKey: 'batchSum',
      },
      {
        title: 'Ownership, Move Semantics & The Borrow Checker',
        stage: '1. Foundations',
        duration: '18 min',
        summary: 'Understand why Rust needs neither garbage collection nor manual free calls through compile-time ownership rules.',
        keyPoints: [
          'Every value in Rust has one owner; when the owner leaves scope, `drop` frees heap memory deterministically',
          'Assigning heap types like `String` or `Vec<T>` moves ownership unless explicitly cloned with `.clone()`',
          'Borrowing passes `&T` (unlimited shared reads) or `&mut T` (one exclusive writer) without transferring ownership',
        ],
        snippetLabel: 'Immutable & Mutable Borrowing',
        code: `fn normalize_inplace(tags: &mut Vec<String>) {
    for tag in tags.iter_mut() {
        *tag = tag.trim().to_lowercase();
    }
}

fn count_valid(tags: &[String]) -> usize {
    tags.iter().filter(|t| !t.is_empty()).count()
}`,
        practiceKey: 'cleanRows',
      },
      {
        title: 'Structs, Enums & Pattern Matching Power',
        stage: '1. Foundations',
        duration: '16 min',
        summary: 'Model strict domain states cleanly using algebraic data types (`enum`), structs, `impl` blocks, and exhaustive `match` expressions.',
        keyPoints: [
          'Rust enums store typed payloads inside variants, making invalid application states unrepresentable at compile time',
          'The compiler enforces exhaustive pattern matching so new enum variants never cause silent bugs downstream',
          '`if let` and `let ... else` keep single-variant matching concise without deeply nested boilerplate',
        ],
        snippetLabel: 'Typed Pipeline Event Enum',
        code: `enum JobStatus {
    Queued,
    Running { progress_pct: u8 },
    Failed { code: u16, reason: String },
    Completed,
}

fn summarize(status: &JobStatus) -> String {
    match status {
        JobStatus::Queued => "Waiting in queue".into(),
        JobStatus::Running { progress_pct } => format!("Running ({progress_pct}%)"),
        JobStatus::Failed { code, reason } => format!("Err {code}: {reason}"),
        JobStatus::Completed => "Succeeded".into(),
    }
}`,
        practiceKey: 'validatePort',
      },
      {
        title: 'Error Handling Mastery: Option, Result & ? Operator',
        stage: '1. Foundations',
        duration: '15 min',
        summary: 'Eliminate null pointer crashes forever using `Option<T>`, propagate typed errors cleanly with `?`, and compose `thiserror` / `anyhow`.',
        keyPoints: [
          'Rust replaces `null` with `Option<T>` (`Some(v)` / `None`), forcing callers to handle absence explicitly',
          '`Result<T, E>` encodes recoverable failures; the `?` operator unwinds errors concisely up the call stack',
          'Use `thiserror` for structured library errors and `anyhow::Result` inside binaries and CLI pipelines',
        ],
        snippetLabel: 'Composing Result With ? Operator',
        code: `use std::num::ParseIntError;

fn parse_port(raw: &str) -> Result<u16, String> {
    let port: u16 = raw.trim().parse().map_err(|e: ParseIntError| e.to_string())?;
    if !(1..=65535).contains(&port) {
        return Err(format!("Port out of range: {port}"));
    }
    Ok(port)
}`,
        practiceKey: 'validatePort',
      },
      {
        title: 'Generics, Traits & Zero-Cost Polymorphism',
        stage: '2. Intermediate',
        duration: '18 min',
        summary: 'Write reusable abstractions with Traits, trait bounds, monomorphization vs `dyn Trait` dynamic dispatch, and Derive macros.',
        keyPoints: [
          'Traits define shared behavior contracts similar to interfaces, without runtime overhead when monomorphized statically',
          'Standard traits like `Debug`, `Clone`, `PartialEq`, `From`/`Into`, and `Display` unlock idiomatic ergonomics',
          'Use `impl Trait` / generic `<T: Trait>` for zero-cost static dispatch or `Box<dyn Trait>` for heterogeneous collections',
        ],
        snippetLabel: 'Generic DataSink Trait',
        code: `trait RecordSink {
    fn write_batch(&mut self, rows: &[String]) -> usize;
}

fn flush_all<S: RecordSink>(sink: &mut S, batch: Vec<String>) -> usize {
    sink.write_batch(&batch)
}`,
        practiceKey: 'dedupe',
      },
      {
        title: 'Lifetimes, Smart Pointers & Interior Mutability',
        stage: '2. Intermediate',
        duration: '19 min',
        summary: 'Read explicit lifetime annotations (`&\'a T`) effortlessly and choose between `Box`, `Rc`, `Arc`, `RefCell`, and `Mutex`.',
        keyPoints: [
          'Lifetime parameters (`\'a`) prove to the borrow checker that returned references never outlive their source data',
          'Use `Box<T>` for recursive heap types, `Rc<T>` for single-threaded sharing, and `Arc<T>` across threads',
          'Combine `Arc<RwLock<T>>` or `Arc<Mutex<T>>` for safe shared mutable state across multi-threaded workers',
        ],
        snippetLabel: 'Lifetime-Annotated Slice Parser',
        code: `struct LogSlice<'a> {
    level: &'a str,
    message: &'a str,
}

fn split_log<'a>(line: &'a str) -> Option<LogSlice<'a>> {
    let (level, message) = line.split_once(':')?;
    Some(LogSlice { level: level.trim(), message: message.trim() })
}`,
        practiceKey: 'normalizeEmails',
      },
      {
        title: 'Iterators, Closures & High-Speed Collections',
        stage: '2. Intermediate',
        duration: '16 min',
        summary: 'Write zero-allocation lazy iterator chains (`.map()`, `.filter()`, `.fold()`), understand `Fn`/`FnMut`/`FnOnce`, and master `HashMap`/`BTreeMap`.',
        keyPoints: [
          'Rust iterators are lazy and compile down to tight loops matching handwritten C without intermediate `Vec` allocations',
          'Use `entry()` API on `HashMap` to perform single-lookup upserts and frequency counts cleanly',
          'Prefer borrowing slices (`&[T]`, `&str`) in helper functions over taking owned `Vec<T>` or `String` arguments',
        ],
        snippetLabel: 'Single-Pass HashMap Entry Aggregation',
        code: `use std::collections::HashMap;

fn count_events(events: &[&str]) -> HashMap<String, usize> {
    let mut counts = HashMap::new();
    for &ev in events {
        *counts.entry(ev.to_string()).or_insert(0) += 1;
    }
    counts
}`,
        practiceKey: 'topRank',
      },
      {
        title: 'Cargo Workspaces, Unit/Integration Tests & Benchmarking',
        stage: '2. Intermediate',
        duration: '15 min',
        summary: 'Organize multi-crate workspaces, write inline unit tests (`#[cfg(test)]`), doc tests, and Criterion micro-benchmarks.',
        keyPoints: [
          'Workspaces share a single `Cargo.lock` and `target/` directory across libraries, CLIs, and API binaries',
          'Code examples in `///` doc comments run automatically as tests during `cargo test`',
          'Profile tight inner loops with `criterion` benchmarks and Flamegraphs before optimizing blindly',
        ],
        snippetLabel: 'Inline Unit Test Module',
        code: `pub fn clean_positive(nums: &[i32]) -> Vec<i32> {
    nums.iter().copied().filter(|&n| n > 0).collect()
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn filters_non_positive() {
        assert_eq!(clean_positive(&[10, -2, 0, 5]), vec![10, 5]);
    }
}`,
        practiceKey: 'cleanRows',
      },
      {
        title: 'Fearless Concurrency & Tokio Async/Await Runtime',
        stage: '3. Advanced & Production',
        duration: '20 min',
        summary: 'Scale CPU-bound work with `rayon` parallel iterators and I/O-bound pipelines with `tokio::spawn`, `mpsc` channels, and `select!`.',
        keyPoints: [
          'Send and Sync marker traits make data races a compile-time error rather than flaky production bugs',
          'Use Rayon (`par_iter`) for CPU-heavy transforms and Tokio (`tokio::spawn`, `JoinSet`) for high-concurrency network I/O',
          'Bounded `tokio::sync::mpsc` channels enforce backpressure cleanly between ingestion and sink tasks',
        ],
        snippetLabel: 'Concurrent Tokio Fan-Out With Channels',
        code: `use tokio::sync::mpsc;

async fn fan_out_batches(batches: Vec<u64>) -> u64 {
    let (tx, mut rx) = mpsc::channel(32);
    for b in batches {
        let tx_c = tx.clone();
        tokio::spawn(async move { let _ = tx_c.send(b * 2).await; });
    }
    drop(tx);
    let mut sum = 0;
    while let Some(v) = rx.recv().await { sum += v; }
    sum
}`,
        practiceKey: 'movingWindow',
      },
      {
        title: 'Production REST & Streaming APIs with Axum & Serde',
        stage: '3. Advanced & Production',
        duration: '19 min',
        summary: 'Build ultra-low-latency microservices using Axum routers, Serde JSON serialization, shared `State`, Tower middleware, and SQLx.',
        keyPoints: [
          'Serde derives compile-time JSON/Parquet/MsgPack serializers with zero runtime reflection cost',
          'Axum extractors (`Json`, `Path`, `State`) reject malformed payloads automatically before handler execution',
          'Tower layers add timeouts, structured `tracing` logs, CORS, and rate limiting across every route',
        ],
        snippetLabel: 'Typed Axum JSON Handler',
        code: `use axum::{extract::State, routing::post, Json, Router};
use serde::{Deserialize, Serialize};
use std::sync::Arc;

#[derive(Deserialize)]
struct IngestReq { source: String, rows: usize }
#[derive(Serialize)]
struct IngestAck { status: &'static str, accepted: usize }

async fn ingest(State(_env): State<Arc<String>>, Json(req): Json<IngestReq>) -> Json<IngestAck> {
    Json(IngestAck { status: "ok", accepted: req.rows })
}`,
        practiceKey: 'validatePort',
      },
      {
        title: 'Rust for Data Engineering: Polars, Apache Arrow & DataFusion',
        stage: '3. Advanced & Production',
        duration: '20 min',
        summary: 'Understand why modern data tools (Polars, Ruff, uv, DataFusion, Delta-rs) are built in Rust and process millions of rows natively.',
        keyPoints: [
          'Apache Arrow columnar memory layout enables zero-copy interchange between Rust engines, DuckDB, and Parquet',
          'Polars LazyFrame applies predicate & projection pushdown across multi-threaded Rust query execution plans',
          'Apache DataFusion lets you embed a custom distributed SQL optimizer inside a single Rust binary',
        ],
        snippetLabel: 'Polars LazyFrame Aggregation in Rust',
        code: `use polars::prelude::*;

fn top_region_revenue(df: LazyFrame) -> PolarsResult<DataFrame> {
    df.filter(col("amount").gt(lit(0)))
      .group_by([col("region")])
      .agg([col("amount").sum().alias("total_revenue")])
      .sort(["total_revenue"], SortMultipleOptions::default().with_order_descending(true))
      .collect()
}`,
        practiceKey: 'movingWindow',
      },
      {
        title: 'Supercharging Python with PyO3, Maturin & WebAssembly',
        stage: '3. Advanced & Production',
        duration: '18 min',
        summary: 'Compile native Rust libraries callable cleanly from Python (`pip install`) with PyO3/Maturin, plus target `wasm32` for browser compute.',
        keyPoints: [
          'PyO3 exposes `#[pyfunction]` and `#[pyclass]` Rust modules as native CPython wheels with Maturin',
          'Release the Python GIL via `py.allow_threads(|| ...)` so multi-threaded Rust compute scales across every CPU core',
          'Build `distroless` / scratch multi-stage Docker images producing <20 MB Rust binaries with near-instant cold starts',
        ],
        snippetLabel: 'PyO3 Native Python Function',
        code: `use pyo3::prelude::*;

#[pyfunction]
fn sum_positive(records: Vec<i64>) -> i64 {
    records.into_iter().filter(|&x| x > 0).sum()
}

#[pymodule]
fn fast_pipeline(m: &Bound<'_, PyModule>) -> PyResult<()> {
    m.add_function(wrap_pyfunction!(sum_positive, m)?)?;
    Ok(())
}`,
        practiceKey: 'batchSum',
      },
    ],
  }),
];
