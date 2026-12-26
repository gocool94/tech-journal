export interface VirtualRepoFile {
  path: string;
  language: string;
  content: string;
}

export interface PrReviewLab {
  id: string;
  title: string;
  companyTag: string;
  difficulty: 'Medium' | 'Hard';
  domain: string;
  prSummary: string;
  failingTestOutput: string;
  files: VirtualRepoFile[];
  rootCauseQuestion: string;
  rootCauseOptions: Array<{
    fileAndLine: string;
    explanation: string;
    correct: boolean;
  }>;
  patchQuestion: string;
  patchOptions: Array<{
    label: string;
    diffPreview: string;
    correct: boolean;
  }>;
  takeaway: string;
}

export const PR_REVIEW_LABS: PrReviewLab[] = [
  {
    id: 'pr-fastapi-idempotency',
    title: 'Webhook Double-Charge Race Condition',
    companyTag: 'Stripe / Backend Loop',
    difficulty: 'Hard',
    domain: 'Python FastAPI · Distributed Concurrency',
    prSummary:
      'PR #412 adds a payment completion webhook handler. Under concurrent Stripe retries arriving within 5ms, production logs show duplicate ledger credits.',
    failingTestOutput:
      'FAILED tests/test_webhook.py::test_concurrent_duplicate_webhooks — Expected balance 10000, got 20000 (2 concurrent POST requests both passed existing lookup)',
    files: [
      {
        path: 'routes/webhook.py',
        language: 'python',
        content: `1  from fastapi import APIRouter, HTTPException
2  from services.ledger import credit_account, has_processed_event
3  
4  router = APIRouter()
5  
6  @router.post("/webhooks/payment")
7  async def handle_payment_webhook(payload: dict):
8      event_id = payload["id"]
9      if await has_processed_event(event_id):
10         return {"status": "duplicate_ignored"}
11     await credit_account(payload["account_id"], payload["amount"], event_id)
12     return {"status": "credited"}`,
      },
      {
        path: 'services/ledger.py',
        language: 'python',
        content: `1  async def has_processed_event(event_id: str) -> bool:
2      row = await db.fetch_one("SELECT 1 FROM webhook_events WHERE event_id = $1", event_id)
3      return row is not None
4  
5  async def credit_account(account_id: str, amount: int, event_id: str):
6      # Missing transaction wrapping & missing UNIQUE constraint enforcement
7      await db.execute("UPDATE accounts SET balance = balance + $1 WHERE id = $2", amount, account_id)
8      await db.execute("INSERT INTO webhook_events (event_id) VALUES ($1)", event_id)`,
      },
      {
        path: 'tests/test_webhook.py',
        language: 'python',
        content: `1  import asyncio
2  async def test_concurrent_duplicate_webhooks(client):
3      payload = {"id": "evt_991", "account_id": "acct_1", "amount": 10000}
4      await asyncio.gather(
5          client.post("/webhooks/payment", json=payload),
6          client.post("/webhooks/payment", json=payload),
7      )
8      assert await get_balance("acct_1") == 10000`,
      },
    ],
    rootCauseQuestion: 'Which exact flaw causes both concurrent webhooks to credit the account twice?',
    rootCauseOptions: [
      {
        fileAndLine: 'routes/webhook.py L8',
        explanation: 'Using dictionary key access payload["id"] blocks async execution.',
        correct: false,
      },
      {
        fileAndLine: 'services/ledger.py L1–8',
        explanation:
          'Classic check-then-act (TOCTOU) race: two concurrent requests both see has_processed_event() == False before either commits webhook_events, plus UPDATE/INSERT lack a single ACID transaction with UNIQUE(event_id).',
        correct: true,
      },
      {
        fileAndLine: 'tests/test_webhook.py L4',
        explanation: 'asyncio.gather should run sequentially instead of concurrently.',
        correct: false,
      },
    ],
    patchQuestion: 'Select the production-safe PR fix before approving this merge:',
    patchOptions: [
      {
        label: 'Insert into webhook_events (UNIQUE constraint) FIRST inside one DB transaction + check rowcount',
        diffPreview: `+ async with db.transaction():
+     inserted = await db.fetch_one(
+         "INSERT INTO webhook_events (event_id) VALUES ($1) ON CONFLICT (event_id) DO NOTHING RETURNING event_id",
+         event_id,
+     )
+     if not inserted:
+         return {"status": "duplicate_ignored"}
+     await db.execute("UPDATE accounts SET balance = balance + $1 WHERE id = $2", amount, account_id)`,
        correct: true,
      },
      {
        label: 'Add time.sleep(0.1) before credit_account',
        diffPreview: `+ await asyncio.sleep(0.1)
  await credit_account(...)`,
        correct: false,
      },
    ],
    takeaway:
      'Idempotency requires atomic enforcement at the persistence boundary (`UNIQUE` + `ON CONFLICT DO NOTHING` inside the same ACID transaction as the balance mutation) — never an unguarded `SELECT` check-before-write.',
  },
  {
    id: 'pr-react-stale-closure',
    title: 'React Stale Closure & Leaked Interval Timer',
    companyTag: 'Meta / Frontend Loop',
    difficulty: 'Medium',
    domain: 'React 18 · TypeScript Hooks',
    prSummary:
      'PR #209 adds a 1-second live telemetry counter to the dashboard. QA reports the counter freezes at 1 and CPU spikes after navigating back and forth.',
    failingTestOutput:
      'FAILED tests/metrics.test.ts — Expected tick count after 3000ms to be 3, received 1; unmounted timer still invoking setState.',
    files: [
      {
        path: 'hooks/useLiveTicks.ts',
        language: 'typescript',
        content: `1  import { useEffect, useState } from 'react';
2  
3  export function useLiveTicks() {
4    const [ticks, setTicks] = useState(0);
5  
6    useEffect(() => {
7      setInterval(() => {
8        setTicks(ticks + 1);
9      }, 1000);
10   }, []);
11 
12   return ticks;
13 }`,
      },
      {
        path: 'components/TelemetryBadge.tsx',
        language: 'typescript',
        content: `1  import { useLiveTicks } from '../hooks/useLiveTicks';
2  export function TelemetryBadge() {
3    const ticks = useLiveTicks();
4    return <span>Heartbeat #{ticks}</span>;
5  }`,
      },
    ],
    rootCauseQuestion: 'Identify both bugs introduced inside hooks/useLiveTicks.ts:',
    rootCauseOptions: [
      {
        fileAndLine: 'hooks/useLiveTicks.ts L7–10',
        explanation:
          '1) Stale closure captures initial `ticks = 0` forever because deps array is `[]`; 2) `setInterval` has no `return () => clearInterval(id)` cleanup, leaking timers across mounts.',
        correct: true,
      },
      {
        fileAndLine: 'components/TelemetryBadge.tsx L4',
        explanation: 'Returning JSX span triggers infinite re-renders.',
        correct: false,
      },
    ],
    patchQuestion: 'Pick the clean idiomatic React patch:',
    patchOptions: [
      {
        label: 'Use functional state updater `setTicks((t) => t + 1)` AND clearInterval on unmount',
        diffPreview: `  useEffect(() => {
-   setInterval(() => {
-     setTicks(ticks + 1);
-   }, 1000);
+   const id = window.setInterval(() => {
+     setTicks((prev) => prev + 1);
+   }, 1000);
+   return () => window.clearInterval(id);
  }, []);`,
        correct: true,
      },
      {
        label: 'Add `ticks` to useEffect dependency array without clearInterval',
        diffPreview: `+ }, [ticks]);`,
        correct: false,
      },
    ],
    takeaway:
      'Never rely on captured outer state inside long-lived intervals — use functional updaters `setState(prev => ...)` and always return a cleanup function.',
  },
  {
    id: 'pr-postgres-nplus1',
    title: 'N+1 Query Waterfall & Unindexed Order Lookup',
    companyTag: 'Amazon / Data & APIs',
    difficulty: 'Medium',
    domain: 'TypeScript · PostgreSQL Tuning',
    prSummary:
      'The recent-orders API endpoint p99 latency degraded to 1,900ms after reaching 2M rows. Find the N+1 query and index bottleneck.',
    failingTestOutput:
      'PERF WARN tests/orders_perf.md — 51 SQL round-trips executed for 50 orders; Seq Scan on orders (cost=48210.00)',
    files: [
      {
        path: 'api/orders.ts',
        language: 'typescript',
        content: `1  export async function getRecentOrders(customerId: string) {
2    const orders = await sql\`
3      SELECT id, total_cents, created_at FROM orders
4      WHERE customer_id = \${customerId}
5      ORDER BY created_at DESC LIMIT 50
6    \`;
7    for (const o of orders) {
8      o.items = await sql\`SELECT sku, qty FROM order_items WHERE order_id = \${o.id}\`;
9    }
10   return orders;
11 }`,
      },
      {
        path: 'db/migrations/004_orders.sql',
        language: 'sql',
        content: `1  CREATE TABLE orders (
2    id TEXT PRIMARY KEY,
3    customer_id TEXT NOT NULL,
4    total_cents INT NOT NULL,
5    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
6  );
7  -- Missing composite index for customer lookup + sort!`,
      },
    ],
    rootCauseQuestion: 'Why did latency spike to 1.9 seconds on just 50 returned orders?',
    rootCauseOptions: [
      {
        fileAndLine: 'api/orders.ts L7–9 + migration 004',
        explanation:
          'Looping `await sql` triggers 50 sequential queries (N+1 waterfall), AND `orders` lacks a composite `(customer_id, created_at DESC)` B-tree index so Postgres scans/sorts the table.',
        correct: true,
      },
      {
        fileAndLine: 'api/orders.ts L2',
        explanation: 'LIMIT 50 is too small for PostgreSQL query planner.',
        correct: false,
      },
    ],
    patchQuestion: 'Pick the fastest combined SQL + Schema fix:',
    patchOptions: [
      {
        label: 'Batch fetch items with `WHERE order_id = ANY($1)` + add `CREATE INDEX idx_orders_cust_created ON orders(customer_id, created_at DESC)`',
        diffPreview: `+ CREATE INDEX IF NOT EXISTS idx_orders_cust_created ON orders (customer_id, created_at DESC);
+ const orderIds = orders.map((o) => o.id);
+ const allItems = await sql\`SELECT order_id, sku, qty FROM order_items WHERE order_id = ANY(\${orderIds})\`;`,
        correct: true,
      },
      {
        label: 'Use Promise.all around the 50 separate queries without adding an index',
        diffPreview: `+ await Promise.all(orders.map(...))`,
        correct: false,
      },
    ],
    takeaway:
      'Replace per-row `await` loops with batch `ANY($1)` / `JOIN` queries AND index your `(filter_col, sort_col DESC)` predicate cleanly.',
  },
  {
    id: 'pr-snowflake-cdc',
    title: 'Snowflake Stream MERGE Duplicate Row Crash',
    companyTag: 'Snowflake / Data Eng',
    difficulty: 'Hard',
    domain: 'Snowflake SQL · CDC Pipelines',
    prSummary:
      'Nightly Snowpipe + Stream MERGE task fails intermittently with `SQL compilation / DML error: Duplicate row detected during DML action`.',
    failingTestOutput:
      'ERROR: Duplicate row detected during DML action — Row Values: [evt_8821] matched multiple source rows inside MERGE INTO silver_events',
    files: [
      {
        path: 'models/silver_events.sql',
        language: 'sql',
        content: `1  MERGE INTO silver_events AS tgt
2  USING raw_events_stream AS src
3    ON tgt.event_id = src.event_id
4  WHEN MATCHED AND src.metadata$action = 'INSERT' THEN
5    UPDATE SET tgt.payload = src.payload, tgt.updated_at = src.ingested_at
6  WHEN NOT MATCHED AND src.metadata$action = 'INSERT' THEN
7    INSERT (event_id, payload, updated_at) VALUES (src.event_id, src.payload, src.ingested_at);`,
      },
    ],
    rootCauseQuestion: 'Why does `MERGE INTO silver_events USING raw_events_stream` throw duplicate-row DML errors?',
    rootCauseOptions: [
      {
        fileAndLine: 'models/silver_events.sql L2–3',
        explanation:
          'If Snowpipe/upstream retries land 2+ records with the same `event_id` in `raw_events_stream` between task runs, MERGE matches one target row to multiple source rows, aborting atomically.',
        correct: true,
      },
      {
        fileAndLine: 'models/silver_events.sql L4',
        explanation: 'Snowflake streams do not track `metadata$action`.',
        correct: false,
      },
    ],
    patchQuestion: 'Pick the deterministic Snowflake SQL deduplication patch:',
    patchOptions: [
      {
        label: 'Deduplicate `raw_events_stream` inside a CTE using `QUALIFY ROW_NUMBER() OVER (PARTITION BY event_id ORDER BY ingested_at DESC) = 1`',
        diffPreview: `  MERGE INTO silver_events AS tgt
- USING raw_events_stream AS src
+ USING (
+   SELECT * FROM raw_events_stream
+   WHERE metadata$action = 'INSERT'
+   QUALIFY ROW_NUMBER() OVER (PARTITION BY event_id ORDER BY ingested_at DESC) = 1
+ ) AS src`,
        correct: true,
      },
      {
        label: 'Switch from MERGE to blind INSERT INTO without keys',
        diffPreview: `+ INSERT INTO silver_events SELECT * FROM raw_events_stream;`,
        correct: false,
      },
    ],
    takeaway:
      'Always deduplicate CDC streams with `QUALIFY ROW_NUMBER() OVER (PARTITION BY natural_key ORDER BY ts DESC) = 1` before feeding a `MERGE` statement.',
  },
];
