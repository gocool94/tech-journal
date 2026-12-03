import type { LessonContentOverride } from '../domainLabTypes';

export const SNOWFLAKE_COURSE_CONTENT: Record<number, LessonContentOverride> = {
  1: {
    chapterIntro:
      'Snowflake separates storage, stateless virtual-warehouse compute, and the Cloud Services metadata brain into three independent layers. Understanding which layer answers a query—Result Cache (24-hour Cloud Services hit), Local SSD Cache (warm warehouse), or Remote Cloud Storage—is the fastest way to slash latency and compute spend.',
    sqlPractice: {
      title: 'Audit Result Cache Reuse vs. Warehouse Compute',
      prompt:
        'Using `warehouse_orders` and `query_history`, evaluate caching efficiency for every warehouse. Consider only `query_history` rows with `execution_status = \'SUCCESS\'`.\n\nReturn exact columns:\n- `warehouse_name`\n- `order_tier`\n- `total_queries`: count of successful queries\n- `cache_hits`: count of queries where `used_result_cache = TRUE`\n- `compute_mb_scanned`: `ROUND(SUM(CASE WHEN NOT used_result_cache THEN bytes_scanned ELSE 0.0 END) / 1000000.0, 2)`\n- `avg_compute_ms`: `COALESCE(ROUND(AVG(CASE WHEN NOT used_result_cache THEN CAST(execution_ms AS DOUBLE) ELSE NULL END), 2), 0.0)`\n\nOrder by `warehouse_name` ascending.',
      hint: 'INNER JOIN warehouse_orders and query_history on warehouse_name, filter WHERE execution_status = \'SUCCESS\', and group by warehouse_name, order_tier.',
      dialectLabel: 'Snowflake SQL Lab (DuckDB)',
      orderMatters: true,
      starterSql: `-- Tables: warehouse_orders, query_history
-- Return: warehouse_name, order_tier, total_queries, cache_hits, compute_mb_scanned, avg_compute_ms
SELECT
  w.warehouse_name,
  w.order_tier
FROM "warehouse_orders" w
JOIN "query_history" q ON w.warehouse_name = q.warehouse_name
LIMIT 10;
`,
      solutionSql: `SELECT
  w.warehouse_name,
  w.order_tier,
  COUNT(*) AS total_queries,
  CAST(SUM(CASE WHEN q.used_result_cache THEN 1 ELSE 0 END) AS INT) AS cache_hits,
  ROUND(SUM(CASE WHEN NOT q.used_result_cache THEN q.bytes_scanned ELSE 0.0 END) / 1000000.0, 2) AS compute_mb_scanned,
  COALESCE(ROUND(AVG(CASE WHEN NOT q.used_result_cache THEN CAST(q.execution_ms AS DOUBLE) ELSE NULL END), 2), 0.0) AS avg_compute_ms
FROM "warehouse_orders" w
JOIN "query_history" q
  ON w.warehouse_name = q.warehouse_name
WHERE q.execution_status = 'SUCCESS'
GROUP BY w.warehouse_name, w.order_tier
ORDER BY w.warehouse_name ASC;`,
      tests: [
        {
          name: 'Primary Sample',
          tables: [
            {
              name: 'warehouse_orders',
              columns: [
                { name: 'order_id', type: 'INT' },
                { name: 'warehouse_name', type: 'VARCHAR' },
                { name: 'order_tier', type: 'VARCHAR' },
                { name: 'credit_rate', type: 'DOUBLE' },
              ],
              rows: [
                [1, 'BI_WH', 'MEDIUM', 4.0],
                [2, 'ETL_WH', 'LARGE', 8.0],
              ],
            },
            {
              name: 'query_history',
              columns: [
                { name: 'query_id', type: 'VARCHAR' },
                { name: 'warehouse_name', type: 'VARCHAR' },
                { name: 'query_hash', type: 'VARCHAR' },
                { name: 'execution_status', type: 'VARCHAR' },
                { name: 'used_result_cache', type: 'BOOLEAN' },
                { name: 'partitions_scanned', type: 'INT' },
                { name: 'bytes_scanned', type: 'DOUBLE' },
                { name: 'execution_ms', type: 'INT' },
              ],
              rows: [
                ['q1', 'BI_WH', 'h1', 'SUCCESS', false, 12, 45000000.0, 1200],
                ['q2', 'BI_WH', 'h1', 'SUCCESS', true, 0, 0.0, 45],
                ['q3', 'BI_WH', 'h2', 'SUCCESS', true, 0, 0.0, 35],
                ['q4', 'ETL_WH', 'h3', 'SUCCESS', false, 40, 180000000.0, 4200],
                ['q5', 'ETL_WH', 'h4', 'SUCCESS', false, 20, 90000000.0, 1800],
                ['q6', 'ETL_WH', 'h5', 'FAILED', false, 5, 10000000.0, 900],
              ],
            },
          ],
          expectedColumns: [
            'warehouse_name',
            'order_tier',
            'total_queries',
            'cache_hits',
            'compute_mb_scanned',
            'avg_compute_ms',
          ],
          expectedRows: [
            ['BI_WH', 'MEDIUM', 3, 2, 45, 1200],
            ['ETL_WH', 'LARGE', 2, 0, 270, 3000],
          ],
        },
        {
          name: 'Edge Cases & Ties',
          tables: [
            {
              name: 'warehouse_orders',
              columns: [
                { name: 'order_id', type: 'INT' },
                { name: 'warehouse_name', type: 'VARCHAR' },
                { name: 'order_tier', type: 'VARCHAR' },
                { name: 'credit_rate', type: 'DOUBLE' },
              ],
              rows: [
                [10, 'ADHOC_WH', 'XSMALL', 1.0],
                [11, 'REPORT_WH', 'SMALL', 2.0],
              ],
            },
            {
              name: 'query_history',
              columns: [
                { name: 'query_id', type: 'VARCHAR' },
                { name: 'warehouse_name', type: 'VARCHAR' },
                { name: 'query_hash', type: 'VARCHAR' },
                { name: 'execution_status', type: 'VARCHAR' },
                { name: 'used_result_cache', type: 'BOOLEAN' },
                { name: 'partitions_scanned', type: 'INT' },
                { name: 'bytes_scanned', type: 'DOUBLE' },
                { name: 'execution_ms', type: 'INT' },
              ],
              rows: [
                ['q10', 'REPORT_WH', 'h9', 'SUCCESS', true, 0, 0.0, 20],
                ['q11', 'REPORT_WH', 'h9', 'SUCCESS', true, 0, 0.0, 30],
                ['q12', 'REPORT_WH', 'h8', 'FAILED', false, 10, 5000000.0, 600],
                ['q13', 'ADHOC_WH', 'h7', 'SUCCESS', false, 3, 2500000.0, 510],
              ],
            },
          ],
          expectedColumns: [
            'warehouse_name',
            'order_tier',
            'total_queries',
            'cache_hits',
            'compute_mb_scanned',
            'avg_compute_ms',
          ],
          expectedRows: [
            ['ADHOC_WH', 'XSMALL', 1, 0, 2.5, 510],
            ['REPORT_WH', 'SMALL', 2, 2, 0, 0],
          ],
        },
      ],
    },
    miniQuiz: [
      {
        id: 'sf-1-q1',
        question:
          'Which Snowflake layer serves an identical SQL query within 24 hours when the underlying table micro-partitions have not changed?',
        options: [
          'Local SSD Warehouse Cache',
          'Cloud Services Result Cache',
          'Centralized S3/Blob Storage Layer',
          'Virtual Warehouse Remote Spill Disk',
        ],
        correctIndex: 1,
        explanation:
          'The Cloud Services layer maintains the 24-hour persisted Result Cache and returns results without waking or charging a Virtual Warehouse.',
      },
      {
        id: 'sf-1-q2',
        question:
          'What happens to the Virtual Warehouse Local SSD Cache when a warehouse auto-suspends?',
        options: [
          'It is copied to Cloud Services memory for 24 hours',
          'It persists across suspensions for up to 7 days',
          'It is dropped because compute nodes are released on suspend',
          'It converts automatically into a materialized view',
        ],
        correctIndex: 2,
        explanation:
          'Virtual Warehouses are ephemeral compute clusters; suspending releases the EC2/VM instances and clears their local NVMe SSD cache.',
      },
    ],
    lab: {
      slug: 'snowflake',
      lessonNumber: 1,
      chapterIntro:
        'Trace how a Snowflake query flows through Cloud Services parsing, Result Cache lookup, Virtual Warehouse SSD cache, and Central Storage micro-partitions.',
      flowTitle: 'Snowflake 3-Layer Query Execution & Cache Hierarchy',
      flowStages: [
        {
          label: '1. Cloud Services',
          detail: 'Authenticates, checks RBAC, compiles SQL, and checks metadata + 24h Result Cache.',
          example: 'COUNT(*), MIN/MAX -> 0 warehouse credits',
        },
        {
          label: '2. Virtual Warehouse',
          detail: 'Stateless MPP compute cluster; checks Local SSD Cache before reading remote storage.',
          example: 'BI_WH (MEDIUM) local NVMe cache hit',
        },
        {
          label: '3. Centralized Storage',
          detail: 'Immutable columnar micro-partitions in S3/GCS/Azure Blob shared across all warehouses.',
          example: '50–500 MB compressed micro-partitions',
        },
      ],
      mistakeHunt: {
        prompt:
          'A dashboard runs every 5 minutes and never hits the Result Cache even though the underlying sales table only updates once per day. Why?',
        badCode: `SELECT region, SUM(revenue) AS total_rev
FROM gold.daily_sales
WHERE CURRENT_TIMESTAMP() > '2026-01-01'
GROUP BY 1;`,
        options: [
          'SUM(revenue) cannot be cached in Snowflake Result Cache',
          'Non-deterministic functions like CURRENT_TIMESTAMP() disable Result Cache reuse',
          'GROUP BY queries always force a warehouse scan',
          'Result Cache only works on XSMALL warehouses',
        ],
        correctIndex: 1,
        fixCode: `SELECT region, SUM(revenue) AS total_rev
FROM gold.daily_sales
WHERE sale_date >= '2026-01-01'
GROUP BY 1;`,
        explanation:
          'Calling non-deterministic context functions such as CURRENT_TIMESTAMP() or RANDOM() invalidates Result Cache matching. Compare against deterministic columns or truncated timestamps instead.',
      },
      tradeoff: {
        antiPattern:
          'Running both heavy ETL transforms and BI dashboards on one shared LARGE warehouse with `AUTO_SUSPEND = 3600` to keep the SSD cache warm.',
        bestPractice:
          'Isolate BI and ETL onto separate warehouses; rely on the 24h Result Cache for repeated BI queries and keep `AUTO_SUSPEND = 60` on ETL.',
        interviewAnswer:
          'Snowflake decouples storage from compute via three layers: Cloud Services (auth, optimizer, metadata, 24h Result Cache), Virtual Warehouses (stateless MPP compute + ephemeral SSD cache), and Centralized Storage (shared columnar micro-partitions).',
        productionTip:
          'Check `QUERY_ACCELERATION` or `BYTES_SCANNED` in `SNOWFLAKE.ACCOUNT_USAGE.QUERY_HISTORY` before resizing a warehouse—often clustering or Result Cache eligibility fixes latency at zero extra cost.',
      },
    },
  },

  2: {
    chapterIntro:
      'Virtual Warehouses scale in two orthogonal dimensions: scaling UP (XS -> M -> XL) doubles RAM/CPU per query to cure remote disk spilling, while scaling OUT (multi-cluster min/max) adds parallel clusters to drain concurrency queues.',
    sqlPractice: {
      title: 'Flag Warehouse Queueing, Spilling & Idle Waste',
      prompt:
        'Join `warehouse_metering` with `query_queue` (LEFT JOIN on `warehouse_name`) to diagnose each warehouse.\n\nReturn exact columns:\n- `warehouse_name`\n- `warehouse_size`\n- `credits_used`: `MAX(m.credits_used)`\n- `idle_pct`: `ROUND(MAX(m.idle_credits) * 100.0 / MAX(m.credits_used), 2)`\n- `queued_queries`: count of rows in `query_queue` with `COALESCE(queued_overload_ms, 0) > 0`\n- `spilled_gb`: `ROUND(SUM(COALESCE(q.bytes_spilled_remote, 0.0)) / 1000000000.0, 2)`\n- `tuning_action`: `\'SCALE_OUT_CLUSTERS\'` if `queued_queries >= 2`, else `\'SCALE_UP_SIZE\'` if `spilled_gb > 0`, else `\'LOWER_AUTO_SUSPEND\'` if `idle_pct > 25.0`, else `\'OPTIMAL\'`\n\nOrder by `warehouse_name` ascending.',
      hint: 'Aggregate per warehouse_name and warehouse_size, compute the metrics first (or in a CTE), then classify tuning_action with CASE WHEN.',
      dialectLabel: 'Snowflake SQL Lab (DuckDB)',
      orderMatters: true,
      starterSql: `-- Tables: warehouse_metering, query_queue
-- Return: warehouse_name, warehouse_size, credits_used, idle_pct, queued_queries, spilled_gb, tuning_action
WITH stats AS (
  SELECT
    m.warehouse_name,
    m.warehouse_size,
    MAX(m.credits_used) AS credits_used
  FROM "warehouse_metering" m
  LEFT JOIN "query_queue" q ON m.warehouse_name = q.warehouse_name
  GROUP BY m.warehouse_name, m.warehouse_size
)
SELECT * FROM stats
ORDER BY warehouse_name;
`,
      solutionSql: `WITH stats AS (
  SELECT
    m.warehouse_name,
    m.warehouse_size,
    MAX(m.credits_used) AS credits_used,
    ROUND(MAX(m.idle_credits) * 100.0 / MAX(m.credits_used), 2) AS idle_pct,
    CAST(SUM(CASE WHEN COALESCE(q.queued_overload_ms, 0) > 0 THEN 1 ELSE 0 END) AS INT) AS queued_queries,
    ROUND(SUM(COALESCE(q.bytes_spilled_remote, 0.0)) / 1000000000.0, 2) AS spilled_gb
  FROM "warehouse_metering" m
  LEFT JOIN "query_queue" q
    ON m.warehouse_name = q.warehouse_name
  GROUP BY m.warehouse_name, m.warehouse_size
)
SELECT
  warehouse_name,
  warehouse_size,
  credits_used,
  idle_pct,
  queued_queries,
  spilled_gb,
  CASE
    WHEN queued_queries >= 2 THEN 'SCALE_OUT_CLUSTERS'
    WHEN spilled_gb > 0 THEN 'SCALE_UP_SIZE'
    WHEN idle_pct > 25.0 THEN 'LOWER_AUTO_SUSPEND'
    ELSE 'OPTIMAL'
  END AS tuning_action
FROM stats
ORDER BY warehouse_name ASC;`,
      tests: [
        {
          name: 'Primary Sample',
          tables: [
            {
              name: 'warehouse_metering',
              columns: [
                { name: 'warehouse_name', type: 'VARCHAR' },
                { name: 'warehouse_size', type: 'VARCHAR' },
                { name: 'credits_used', type: 'DOUBLE' },
                { name: 'idle_credits', type: 'DOUBLE' },
                { name: 'auto_suspend_sec', type: 'INT' },
              ],
              rows: [
                ['ADHOC_XL', 'XLARGE', 160.0, 64.0, 600],
                ['BI_MED', 'MEDIUM', 40.0, 4.0, 60],
                ['ETL_SM', 'SMALL', 20.0, 1.0, 60],
              ],
            },
            {
              name: 'query_queue',
              columns: [
                { name: 'query_id', type: 'VARCHAR' },
                { name: 'warehouse_name', type: 'VARCHAR' },
                { name: 'queued_overload_ms', type: 'INT' },
                { name: 'bytes_spilled_remote', type: 'DOUBLE' },
              ],
              rows: [
                ['q1', 'BI_MED', 4500, 0.0],
                ['q2', 'BI_MED', 6200, 0.0],
                ['q3', 'ETL_SM', 0, 2500000000.0],
                ['q4', 'ADHOC_XL', 0, 0.0],
              ],
            },
          ],
          expectedColumns: [
            'warehouse_name',
            'warehouse_size',
            'credits_used',
            'idle_pct',
            'queued_queries',
            'spilled_gb',
            'tuning_action',
          ],
          expectedRows: [
            ['ADHOC_XL', 'XLARGE', 160, 40, 0, 0, 'LOWER_AUTO_SUSPEND'],
            ['BI_MED', 'MEDIUM', 40, 10, 2, 0, 'SCALE_OUT_CLUSTERS'],
            ['ETL_SM', 'SMALL', 20, 5, 0, 2.5, 'SCALE_UP_SIZE'],
          ],
        },
        {
          name: 'Edge Cases & Ties',
          tables: [
            {
              name: 'warehouse_metering',
              columns: [
                { name: 'warehouse_name', type: 'VARCHAR' },
                { name: 'warehouse_size', type: 'VARCHAR' },
                { name: 'credits_used', type: 'DOUBLE' },
                { name: 'idle_credits', type: 'DOUBLE' },
                { name: 'auto_suspend_sec', type: 'INT' },
              ],
              rows: [
                ['CLEAN_XS', 'XSMALL', 10.0, 2.5, 60],
                ['BURST_M', 'MEDIUM', 50.0, 5.0, 120],
              ],
            },
            {
              name: 'query_queue',
              columns: [
                { name: 'query_id', type: 'VARCHAR' },
                { name: 'warehouse_name', type: 'VARCHAR' },
                { name: 'queued_overload_ms', type: 'INT' },
                { name: 'bytes_spilled_remote', type: 'DOUBLE' },
              ],
              rows: [
                ['q10', 'BURST_M', 1200, 500000000.0],
                ['q11', 'BURST_M', 900, 0.0],
              ],
            },
          ],
          expectedColumns: [
            'warehouse_name',
            'warehouse_size',
            'credits_used',
            'idle_pct',
            'queued_queries',
            'spilled_gb',
            'tuning_action',
          ],
          expectedRows: [
            ['BURST_M', 'MEDIUM', 50, 10, 2, 0.5, 'SCALE_OUT_CLUSTERS'],
            ['CLEAN_XS', 'XSMALL', 10, 25, 0, 0, 'OPTIMAL'],
          ],
        },
      ],
    },
    miniQuiz: [
      {
        id: 'sf-2-q1',
        question:
          'You observe high `BYTES_SPILLED_TO_REMOTE_STORAGE` on a single large join query running with zero queueing. Which action fixes the bottleneck?',
        options: [
          'Increase MAX_CLUSTER_COUNT from 1 to 4',
          'Scale UP the warehouse size (e.g., SMALL to LARGE)',
          'Set SCALING_POLICY = ECONOMY',
          'Lower AUTO_SUSPEND from 120 to 30 seconds',
        ],
        correctIndex: 1,
        explanation:
          'Remote disk spilling means a single query exceeded local RAM and SSD on the current node size. Scaling UP doubles node memory; multi-cluster scaling only helps concurrency.',
      },
      {
        id: 'sf-2-q2',
        question:
          'Why should you avoid setting `AUTO_SUSPEND = 1` second on a busy BI warehouse?',
        options: [
          'Snowflake bills a 60-second minimum on every resume and clears the Local SSD cache on suspend',
          'Snowflake rejects AUTO_SUSPEND values below 60',
          'Result Cache is deleted after 1 second of inactivity',
          'Multi-cluster warehouses cannot resume after 1 second',
        ],
        correctIndex: 0,
        explanation:
          'Every warehouse resume incurs a minimum 60-second credit charge and wipes the Local SSD cache, so rapid suspend/resume thrashing wastes credits and degrades performance.',
      },
    ],
    lab: {
      slug: 'snowflake',
      lessonNumber: 2,
      chapterIntro:
        'Diagnose whether a workload needs vertical scaling (bigger nodes for memory-bound joins), horizontal scaling (more clusters for concurrency), or tighter auto-suspend.',
      flowTitle: 'Warehouse Sizing & Multi-Cluster Decision Flow',
      flowStages: [
        {
          label: '1. Concurrency Check',
          detail: 'Inspect QUEUED_OVERLOAD_TIME; high queue waits mean too many concurrent queries.',
          example: 'MAX_CLUSTER_COUNT = 4 (Scale OUT)',
        },
        {
          label: '2. Memory & Spill Check',
          detail: 'Inspect BYTES_SPILLED_TO_REMOTE_STORAGE; remote spill means nodes lack RAM.',
          example: 'SMALL -> LARGE (Scale UP)',
        },
        {
          label: '3. Idle Waste Guardrail',
          detail: 'Pair workload isolation with AUTO_SUSPEND = 60 and ECONOMY/STANDARD scaling.',
          example: 'Eliminate XL idle burn',
        },
      ],
      mistakeHunt: {
        prompt:
          'An engineer sets `MAX_CLUSTER_COUNT = 6` to speed up a single slow 45-minute window-function ETL job, yet runtime stays 45 minutes. Why?',
        badCode: `ALTER WAREHOUSE etl_wh SET
  WAREHOUSE_SIZE = 'XSMALL'
  MIN_CLUSTER_COUNT = 1
  MAX_CLUSTER_COUNT = 6;`,
        options: [
          'Multi-cluster warehouses require SCALING_POLICY = ECONOMY to accelerate single queries',
          'A single query runs on one cluster only; multi-cluster scaling helps concurrency, not single-query memory/CPU',
          'XSMALL warehouses ignore MAX_CLUSTER_COUNT',
          'ETL jobs must use Snowpipe instead of Virtual Warehouses',
        ],
        correctIndex: 1,
        fixCode: `ALTER WAREHOUSE etl_wh SET
  WAREHOUSE_SIZE = 'LARGE'
  MIN_CLUSTER_COUNT = 1
  MAX_CLUSTER_COUNT = 1;`,
        explanation:
          'One query executes on at most one cluster. To speed up a single heavy query or eliminate remote spilling, scale UP `WAREHOUSE_SIZE`.',
      },
      tradeoff: {
        antiPattern:
          'Using `SCALING_POLICY = STANDARD` with `MIN_CLUSTER_COUNT = 3` 24/7 for spiky daytime dashboards.',
        bestPractice:
          'Set `MIN_CLUSTER_COUNT = 1`, `MAX_CLUSTER_COUNT = 4`, and use `STANDARD` for BI SLA responsiveness or `ECONOMY` for batch queues.',
        interviewAnswer:
          'Scale UP (`WAREHOUSE_SIZE`) when individual queries spill to local/remote storage; scale OUT (`MAX_CLUSTER_COUNT`) when multiple users contend in `QUEUED_OVERLOAD_TIME`.',
        productionTip:
          'Doubling warehouse size doubles credits/hour, so if a query runs more than 2x faster on a LARGE vs MEDIUM, scaling UP actually costs the same or less!',
      },
    },
  },

  3: {
    chapterIntro:
      'Bulk ingestion in Snowflake pairs cloud IAM Storage Integrations with named Stages, typed File Formats, and idempotent `COPY INTO` commands that track loaded file metadata for 64 days.',
    sqlPractice: {
      title: 'Reconcile Stage Files vs. COPY INTO Load History',
      prompt:
        'Left-join `stage_files` to `load_history` on `file_name` and summarize ingestion completeness per `stage_name`.\n\nReturn exact columns:\n- `stage_name`\n- `staged_files`: total files in `stage_files`\n- `loaded_ok_files`: count where `l.status = \'LOADED\' AND COALESCE(l.error_count, 0) = 0`\n- `partial_or_missing_files`: count where `l.status IS NULL OR l.status <> \'LOADED\' OR COALESCE(l.error_count, 0) > 0`\n- `loaded_mb`: `ROUND(SUM(CASE WHEN l.status = \'LOADED\' AND COALESCE(l.error_count, 0) = 0 THEN s.file_bytes ELSE 0.0 END) / 1000000.0, 2)`\n- `row_completeness_pct`: `ROUND(SUM(COALESCE(CAST(l.rows_loaded AS DOUBLE), 0.0)) * 100.0 / SUM(CAST(s.expected_rows AS DOUBLE)), 2)`\n\nOrder by `stage_name` ascending.',
      hint: 'LEFT JOIN stage_files s to load_history l on s.file_name = l.file_name, then GROUP BY s.stage_name.',
      dialectLabel: 'Snowflake SQL Lab (DuckDB)',
      orderMatters: true,
      starterSql: `-- Tables: stage_files, load_history
-- Return: stage_name, staged_files, loaded_ok_files, partial_or_missing_files, loaded_mb, row_completeness_pct
SELECT
  s.stage_name,
  COUNT(*) AS staged_files
FROM "stage_files" s
LEFT JOIN "load_history" l ON s.file_name = l.file_name
GROUP BY s.stage_name
ORDER BY s.stage_name;
`,
      solutionSql: `SELECT
  s.stage_name,
  COUNT(*) AS staged_files,
  CAST(SUM(CASE WHEN l.status = 'LOADED' AND COALESCE(l.error_count, 0) = 0 THEN 1 ELSE 0 END) AS INT) AS loaded_ok_files,
  CAST(SUM(CASE WHEN l.status IS NULL OR l.status <> 'LOADED' OR COALESCE(l.error_count, 0) > 0 THEN 1 ELSE 0 END) AS INT) AS partial_or_missing_files,
  ROUND(SUM(CASE WHEN l.status = 'LOADED' AND COALESCE(l.error_count, 0) = 0 THEN s.file_bytes ELSE 0.0 END) / 1000000.0, 2) AS loaded_mb,
  ROUND(SUM(COALESCE(CAST(l.rows_loaded AS DOUBLE), 0.0)) * 100.0 / SUM(CAST(s.expected_rows AS DOUBLE)), 2) AS row_completeness_pct
FROM "stage_files" s
LEFT JOIN "load_history" l
  ON s.file_name = l.file_name
GROUP BY s.stage_name
ORDER BY s.stage_name ASC;`,
      tests: [
        {
          name: 'Primary Sample',
          tables: [
            {
              name: 'stage_files',
              columns: [
                { name: 'file_name', type: 'VARCHAR' },
                { name: 'stage_name', type: 'VARCHAR' },
                { name: 'file_bytes', type: 'DOUBLE' },
                { name: 'expected_rows', type: 'INT' },
              ],
              rows: [
                ['orders_01.parquet', 'S3_ORDERS_STAGE', 120000000.0, 1000],
                ['orders_02.parquet', 'S3_ORDERS_STAGE', 80000000.0, 1000],
                ['orders_03.parquet', 'S3_ORDERS_STAGE', 50000000.0, 500],
                ['users_01.csv', 'GCS_USERS_STAGE', 10000000.0, 200],
              ],
            },
            {
              name: 'load_history',
              columns: [
                { name: 'file_name', type: 'VARCHAR' },
                { name: 'table_name', type: 'VARCHAR' },
                { name: 'status', type: 'VARCHAR' },
                { name: 'rows_loaded', type: 'INT' },
                { name: 'error_count', type: 'INT' },
                { name: 'last_load_ts', type: 'VARCHAR' },
              ],
              rows: [
                ['orders_01.parquet', 'RAW.ORDERS', 'LOADED', 1000, 0, '2026-11-01T01:00:00Z'],
                ['orders_02.parquet', 'RAW.ORDERS', 'PARTIALLY_LOADED', 800, 200, '2026-11-01T01:05:00Z'],
                ['users_01.csv', 'RAW.USERS', 'LOADED', 200, 0, '2026-11-01T01:10:00Z'],
              ],
            },
          ],
          expectedColumns: [
            'stage_name',
            'staged_files',
            'loaded_ok_files',
            'partial_or_missing_files',
            'loaded_mb',
            'row_completeness_pct',
          ],
          expectedRows: [
            ['GCS_USERS_STAGE', 1, 1, 0, 10, 100],
            ['S3_ORDERS_STAGE', 3, 1, 2, 120, 72],
          ],
        },
        {
          name: 'Edge Cases & Ties',
          tables: [
            {
              name: 'stage_files',
              columns: [
                { name: 'file_name', type: 'VARCHAR' },
                { name: 'stage_name', type: 'VARCHAR' },
                { name: 'file_bytes', type: 'DOUBLE' },
                { name: 'expected_rows', type: 'INT' },
              ],
              rows: [
                ['a.csv', 'STAGE_A', 5000000.0, 400],
                ['b.csv', 'STAGE_A', 5000000.0, 600],
                ['c.parquet', 'STAGE_B', 25000000.0, 500],
              ],
            },
            {
              name: 'load_history',
              columns: [
                { name: 'file_name', type: 'VARCHAR' },
                { name: 'table_name', type: 'VARCHAR' },
                { name: 'status', type: 'VARCHAR' },
                { name: 'rows_loaded', type: 'INT' },
                { name: 'error_count', type: 'INT' },
                { name: 'last_load_ts', type: 'VARCHAR' },
              ],
              rows: [
                ['a.csv', 'RAW.A', 'LOAD_FAILED', 0, 400, '2026-11-02T00:00:00Z'],
                ['c.parquet', 'RAW.C', 'LOADED', 500, 0, '2026-11-02T00:05:00Z'],
              ],
            },
          ],
          expectedColumns: [
            'stage_name',
            'staged_files',
            'loaded_ok_files',
            'partial_or_missing_files',
            'loaded_mb',
            'row_completeness_pct',
          ],
          expectedRows: [
            ['STAGE_A', 2, 0, 2, 0, 0],
            ['STAGE_B', 1, 1, 0, 25, 100],
          ],
        },
      ],
    },
    miniQuiz: [
      {
        id: 'sf-3-q1',
        question:
          'How long does Snowflake retain `COPY INTO` load metadata by default to prevent reloading the exact same staged files?',
        options: ['24 hours', '7 days', '64 days', '365 days'],
        correctIndex: 2,
        explanation:
          'Bulk `COPY INTO` tracks file names and checksums in load history for 64 days (Snowpipe tracks for 14 days). Re-running `COPY INTO` skips already-loaded files unless `FORCE = TRUE` is set.',
      },
      {
        id: 'sf-3-q2',
        question:
          'Which `COPY INTO` option validates file parsing and schema compatibility without actually inserting any rows into the target table?',
        options: [
          'ON_ERROR = CONTINUE',
          'VALIDATION_MODE = RETURN_ERRORS',
          'FORCE = FALSE',
          'PURGE = TRUE',
        ],
        correctIndex: 1,
        explanation:
          '`VALIDATION_MODE = RETURN_ERRORS` dry-runs the load and surfaces malformed rows, type mismatches, and column-count errors before committing data.',
      },
    ],
    lab: {
      slug: 'snowflake',
      lessonNumber: 3,
      chapterIntro:
        'Trace cloud storage authentication, stage file discovery, schema matching, and idempotent `COPY INTO` metadata tracking.',
      flowTitle: 'External Stage to Target Table via COPY INTO',
      flowStages: [
        {
          label: '1. Storage Integration',
          detail: 'Binds an IAM role / service principal once without storing raw static cloud keys.',
          example: 'STORAGE_AWS_ROLE_ARN = ...',
        },
        {
          label: '2. Stage & File Format',
          detail: 'Points to S3/GCS/Azure prefixes and defines Parquet/CSV/JSON parsing rules.',
          example: '@s3_orders_stage + TYPE = PARQUET',
        },
        {
          label: '3. Validation & Load',
          detail: 'Dry-run with VALIDATION_MODE, then load idempotently with 64-day file dedupe.',
          example: 'COPY INTO raw.orders ...',
        },
      ],
      mistakeHunt: {
        prompt:
          'A scheduled nightly `COPY INTO` script silently reloads yesterday’s 500 GB of Parquet files every night, doubling table rows. What caused the duplicates?',
        badCode: `COPY INTO raw.orders_landing
FROM @s3_orders_stage/2026/11/
FILE_FORMAT = (TYPE = PARQUET)
FORCE = TRUE;`,
        options: [
          'Parquet files do not support COPY INTO deduplication',
          '`FORCE = TRUE` bypasses Snowflake’s 64-day load history check and reloads every file',
          'MATCH_BY_COLUMN_NAME was omitted',
          'Using @stage syntax instead of Snowpipe disables idempotency',
        ],
        correctIndex: 1,
        fixCode: `COPY INTO raw.orders_landing
FROM @s3_orders_stage/2026/11/
FILE_FORMAT = (TYPE = PARQUET)
MATCH_BY_COLUMN_NAME = CASE_INSENSITIVE
ON_ERROR = 'ABORT_STATEMENT';`,
        explanation:
          '`FORCE = TRUE` disables load history deduplication and forces Snowflake to re-ingest files that were already loaded.',
      },
      tradeoff: {
        antiPattern:
          'Setting `ON_ERROR = CONTINUE` on financial ingestion without ever querying `VALIDATE()` or `COPY_HISTORY`, silently dropping malformed rows.',
        bestPractice:
          'Use `ON_ERROR = ABORT_STATEMENT` for strict financial tables, or `CONTINUE` paired with automated `VALIDATE(..., JOB_ID => ...)` dead-letter routing.',
        interviewAnswer:
          'Pair a `STORAGE INTEGRATION` (IAM role trust) with an external `STAGE`, size files to 100–250 MB compressed Parquet/CSV chunks for parallel worker saturation, and rely on `COPY INTO`’s 64-day load metadata for idempotency.',
        productionTip:
          'Loading 10,000 tiny 1 MB files is much slower than 100 files of 100 MB each because cloud listing and per-file metadata overhead dominate compute time.',
      },
    },
  },

  4: {
    chapterIntro:
      'Snowflake stores JSON, Avro, and Parquet natively in `VARIANT` columns, sub-columnarizing frequent keys under the hood. In this DuckDB-backed lab, you model `VARIANT` extraction and `LATERAL FLATTEN(..., OUTER => TRUE)` using core string/regex parsing and `UNNEST`.',
    sqlPractice: {
      title: 'Extract Semi-Structured Payloads & Flatten Nested Arrays',
      prompt:
        'Each row in `raw_events` stores a JSON-like string in `payload` (e.g., `{"event":"checkout","amount":149.50,"items":["SKU-10","SKU-20"]}`).\n\nExtract the scalar fields and unnest the `"items"` array while preserving rows whose `"items"` array is empty `[]` (just like Snowflake `LATERAL FLATTEN(input => payload:items, OUTER => TRUE)`).\n\nReturn exact columns:\n- `event_id`\n- `event_type`: extracted `"event"` string\n- `amount`: extracted `"amount"` cast to `DOUBLE`\n- `sku`: unnested item string (with surrounding quotes and whitespace removed), or `NULL` when `"items"` is empty\n\nOrder by `event_id` ascending, then `sku` ascending (`NULLS LAST`).',
      hint: 'Because DuckDB-WASM runs offline without the json extension, use REGEXP_EXTRACT(payload, \'"event":"([^"]+)"\', 1), CAST(REGEXP_EXTRACT(payload, \'"amount":([0-9.]+)\', 1) AS DOUBLE), and CROSS JOIN UNNEST(CASE WHEN items_raw IS NULL THEN [NULL] ELSE STRING_SPLIT(items_raw, \',\') END) AS u(item).',
      dialectLabel: 'Snowflake SQL Lab (DuckDB)',
      orderMatters: true,
      starterSql: `-- Tables: raw_events (payload stored as VARCHAR JSON)
-- Note: DuckDB-WASM runs core SQL offline; use REGEXP_EXTRACT + UNNEST(STRING_SPLIT(...))
-- Return: event_id, event_type, amount, sku
WITH parsed AS (
  SELECT
    event_id,
    REGEXP_EXTRACT(payload, '"event":"([^"]+)"', 1) AS event_type,
    CAST(REGEXP_EXTRACT(payload, '"amount":([0-9.]+)', 1) AS DOUBLE) AS amount,
    NULLIF(REGEXP_EXTRACT(payload, '"items":\\[([^\\]]*)\\]', 1), '') AS items_raw
  FROM "raw_events"
)
SELECT
  event_id,
  event_type,
  amount,
  NULL AS sku
FROM parsed
ORDER BY event_id ASC;
`,
      solutionSql: `WITH parsed AS (
  SELECT
    event_id,
    REGEXP_EXTRACT(payload, '"event":"([^"]+)"', 1) AS event_type,
    CAST(REGEXP_EXTRACT(payload, '"amount":([0-9.]+)', 1) AS DOUBLE) AS amount,
    NULLIF(REGEXP_EXTRACT(payload, '"items":\\[([^\\]]*)\\]', 1), '') AS items_raw
  FROM "raw_events"
)
SELECT
  event_id,
  event_type,
  amount,
  REPLACE(TRIM(u.item), '"', '') AS sku
FROM parsed
CROSS JOIN UNNEST(
  CASE
    WHEN items_raw IS NULL THEN [NULL]
    ELSE STRING_SPLIT(items_raw, ',')
  END
) AS u(item)
ORDER BY event_id ASC, sku ASC NULLS LAST;`,
      tests: [
        {
          name: 'Primary Sample',
          tables: [
            {
              name: 'raw_events',
              columns: [
                { name: 'event_id', type: 'VARCHAR' },
                { name: 'received_at', type: 'VARCHAR' },
                { name: 'payload', type: 'VARCHAR' },
              ],
              rows: [
                ['ev-101', '2026-11-01T10:00:00Z', '{"event":"checkout","amount":149.50,"items":["SKU-20","SKU-10"]}'],
                ['ev-102', '2026-11-01T10:02:00Z', '{"event":"refund","amount":25.00,"items":["SKU-10"]}'],
                ['ev-103', '2026-11-01T10:05:00Z', '{"event":"page_view","amount":0,"items":[]}'],
              ],
            },
          ],
          expectedColumns: ['event_id', 'event_type', 'amount', 'sku'],
          expectedRows: [
            ['ev-101', 'checkout', 149.5, 'SKU-10'],
            ['ev-101', 'checkout', 149.5, 'SKU-20'],
            ['ev-102', 'refund', 25, 'SKU-10'],
            ['ev-103', 'page_view', 0, null],
          ],
        },
        {
          name: 'Edge Cases & Ties',
          tables: [
            {
              name: 'raw_events',
              columns: [
                { name: 'event_id', type: 'VARCHAR' },
                { name: 'received_at', type: 'VARCHAR' },
                { name: 'payload', type: 'VARCHAR' },
              ],
              rows: [
                ['ev-201', '2026-11-02T08:00:00Z', '{"event":"signup","amount":0.0,"items":[]}'],
                ['ev-202', '2026-11-02T08:01:00Z', '{"event":"upgrade","amount":99.95,"items":["PRO-YR","ADDON-AI"]}'],
              ],
            },
          ],
          expectedColumns: ['event_id', 'event_type', 'amount', 'sku'],
          expectedRows: [
            ['ev-201', 'signup', 0, null],
            ['ev-202', 'upgrade', 99.95, 'ADDON-AI'],
            ['ev-202', 'upgrade', 99.95, 'PRO-YR'],
          ],
        },
      ],
    },
    miniQuiz: [
      {
        id: 'sf-4-q1',
        question:
          'What happens in Snowflake when you run `LATERAL FLATTEN(input => raw_payload:items)` on a row where `items` is `[]` or `NULL`, without `OUTER => TRUE`?',
        options: [
          'Snowflake returns one row with VALUE = NULL',
          'The parent row is dropped completely from the query result',
          'Snowflake throws a runtime JSON parse exception',
          'Snowflake converts [] into an empty string',
        ],
        correctIndex: 1,
        explanation:
          'By default `LATERAL FLATTEN` behaves like an INNER JOIN (`OUTER => FALSE`), so empty or missing arrays drop the parent event row unless `OUTER => TRUE` is specified.',
      },
      {
        id: 'sf-4-q2',
        question:
          'Why should you cast extracted VARIANT strings like `payload:status::STRING` instead of comparing `payload:status = \'PAID\'` directly?',
        options: [
          'Uncast VARIANT values preserve JSON quotes and types, causing subtle comparison bugs or type mismatches',
          'VARIANT columns cannot appear in WHERE clauses without ::STRING',
          'Snowflake charges double credits for uncast VARIANT paths',
          'Casting forces Schema Inference to rewrite the micro-partition',
        ],
        correctIndex: 0,
        explanation:
          'Explicitly casting extracted VARIANT paths (`::STRING`, `::NUMBER(12,2)`, `::TIMESTAMP_NTZ`) guarantees strict SQL typing and lets Snowflake leverage columnar sub-path statistics.',
      },
    ],
    lab: {
      slug: 'snowflake',
      lessonNumber: 4,
      chapterIntro:
        'See how Snowflake parses semi-structured JSON into typed sub-columns inside `VARIANT` and explodes nested arrays with `LATERAL FLATTEN`.',
      flowTitle: 'VARIANT Ingestion & LATERAL FLATTEN Pipeline',
      flowStages: [
        {
          label: '1. VARIANT Storage',
          detail: 'Snowflake extracts frequently accessed JSON keys into hidden columnar storage.',
          example: 'raw_payload:event_id::STRING',
        },
        {
          label: '2. LATERAL FLATTEN',
          detail: 'Expands nested JSON arrays into relational rows; add OUTER => TRUE to keep empty arrays.',
          example: 'LATERAL FLATTEN(input => p:items, OUTER => TRUE)',
        },
        {
          label: '3. Schema Inference',
          detail: 'Use INFER_SCHEMA() + USING TEMPLATE to auto-generate typed Silver DDL from Parquet.',
          example: 'CREATE TABLE ... USING TEMPLATE(...)',
        },
      ],
      mistakeHunt: {
        prompt:
          'A product funnel query drops 40% of `checkout_started` events that had no promo codes in `payload:promos`. Why did they disappear?',
        badCode: `SELECT e.event_id,
       f.value:code::STRING AS promo_code
FROM raw.events e,
     LATERAL FLATTEN(input => e.payload:promos) f;`,
        options: [
          'LATERAL FLATTEN defaults to OUTER => FALSE, dropping rows with empty or NULL arrays',
          'e.payload:promos must be wrapped in PARSE_JSON() on every query',
          'Comma join syntax is invalid in Snowflake',
          'value:code::STRING filters out NULL values automatically',
        ],
        correctIndex: 0,
        fixCode: `SELECT e.event_id,
       f.value:code::STRING AS promo_code
FROM raw.events e,
     LATERAL FLATTEN(input => e.payload:promos, OUTER => TRUE) f;`,
        explanation:
          'Adding `OUTER => TRUE` converts the lateral join into a left outer flatten so parent events with empty `[]` or `NULL` arrays remain in the output.',
      },
      tradeoff: {
        antiPattern:
          'Leaving high-cardinality BI tables permanently in raw `VARIANT` JSON blobs queried directly by Tableau/Looker.',
        bestPractice:
          'Land raw JSON in Bronze `VARIANT` tables, then project typed Silver columns (and flatten arrays) in downstream Dynamic Tables or dbt models.',
        interviewAnswer:
          'Snowflake automatically columnarizes common paths inside `VARIANT` (up to 16 MB compressed per value), and `LATERAL FLATTEN(..., OUTER => TRUE)` safely unnests arrays without losing parent rows.',
        productionTip:
          'Use `INFER_SCHEMA()` with `CREATE TABLE ... USING TEMPLATE` when onboarding wide Parquet feeds so you never hand-type 200 columns.',
      },
    },
  },

  5: {
    chapterIntro:
      'Snowpipe replaces scheduled warehouse wake-ups with serverless micro-batch ingestion triggered by S3/GCS/Azure event notifications—billed per compute-second plus a small per-file overhead.',
    sqlPractice: {
      title: 'Detect Snowpipe Latency Breaches & Cost per 1M Rows',
      prompt:
        'Combine `pipe_usage_history` and `file_arrivals` by `pipe_name` to audit SLA lag (> 60 seconds) and serverless unit economics.\n\nReturn exact columns:\n- `pipe_name`\n- `total_credits`: `ROUND(SUM(credits_used), 4)`\n- `total_rows`: `CAST(SUM(rows_inserted) AS INT)`\n- `credits_per_1m_rows`: `ROUND(SUM(credits_used) * 1000000.0 / SUM(rows_inserted), 2)`\n- `max_lag_sec`: `CAST(MAX(loaded_epoch - staged_epoch) AS INT)`\n- `lag_breaches`: count of files in `file_arrivals` where `(loaded_epoch - staged_epoch) > 60`\n\nOrder by `lag_breaches` descending, then `pipe_name` ascending.',
      hint: 'Aggregate pipe_usage_history by pipe_name in one CTE and file_arrivals by pipe_name in a second CTE, then JOIN them on pipe_name.',
      dialectLabel: 'Snowflake SQL Lab (DuckDB)',
      orderMatters: true,
      starterSql: `-- Tables: pipe_usage_history, file_arrivals
-- Return: pipe_name, total_credits, total_rows, credits_per_1m_rows, max_lag_sec, lag_breaches
WITH usage_agg AS (
  SELECT pipe_name, SUM(credits_used) AS total_credits, SUM(rows_inserted) AS total_rows
  FROM "pipe_usage_history"
  GROUP BY pipe_name
)
SELECT * FROM usage_agg
ORDER BY pipe_name;
`,
      solutionSql: `WITH usage_agg AS (
  SELECT
    pipe_name,
    ROUND(SUM(credits_used), 4) AS total_credits,
    CAST(SUM(rows_inserted) AS INT) AS total_rows,
    ROUND(SUM(credits_used) * 1000000.0 / SUM(rows_inserted), 2) AS credits_per_1m_rows
  FROM "pipe_usage_history"
  GROUP BY pipe_name
),
lag_agg AS (
  SELECT
    pipe_name,
    CAST(MAX(loaded_epoch - staged_epoch) AS INT) AS max_lag_sec,
    CAST(SUM(CASE WHEN (loaded_epoch - staged_epoch) > 60 THEN 1 ELSE 0 END) AS INT) AS lag_breaches
  FROM "file_arrivals"
  GROUP BY pipe_name
)
SELECT
  u.pipe_name,
  u.total_credits,
  u.total_rows,
  u.credits_per_1m_rows,
  l.max_lag_sec,
  l.lag_breaches
FROM usage_agg u
JOIN lag_agg l
  ON u.pipe_name = l.pipe_name
ORDER BY l.lag_breaches DESC, u.pipe_name ASC;`,
      tests: [
        {
          name: 'Primary Sample',
          tables: [
            {
              name: 'pipe_usage_history',
              columns: [
                { name: 'pipe_name', type: 'VARCHAR' },
                { name: 'usage_date', type: 'VARCHAR' },
                { name: 'credits_used', type: 'DOUBLE' },
                { name: 'files_inserted', type: 'INT' },
                { name: 'rows_inserted', type: 'DOUBLE' },
              ],
              rows: [
                ['CLICKSTREAM_PIPE', '2026-11-01', 1.25, 400, 500000.0],
                ['CLICKSTREAM_PIPE', '2026-11-02', 1.25, 400, 500000.0],
                ['ORDERS_PIPE', '2026-11-01', 0.4, 20, 2000000.0],
              ],
            },
            {
              name: 'file_arrivals',
              columns: [
                { name: 'file_id', type: 'VARCHAR' },
                { name: 'pipe_name', type: 'VARCHAR' },
                { name: 'staged_epoch', type: 'INT' },
                { name: 'loaded_epoch', type: 'INT' },
              ],
              rows: [
                ['f1', 'CLICKSTREAM_PIPE', 1000, 1085],
                ['f2', 'CLICKSTREAM_PIPE', 2000, 2110],
                ['f3', 'ORDERS_PIPE', 1000, 1025],
                ['f4', 'ORDERS_PIPE', 2000, 2040],
              ],
            },
          ],
          expectedColumns: [
            'pipe_name',
            'total_credits',
            'total_rows',
            'credits_per_1m_rows',
            'max_lag_sec',
            'lag_breaches',
          ],
          expectedRows: [
            ['CLICKSTREAM_PIPE', 2.5, 1000000, 2.5, 110, 2],
            ['ORDERS_PIPE', 0.4, 2000000, 0.2, 40, 0],
          ],
        },
        {
          name: 'Edge Cases & Ties',
          tables: [
            {
              name: 'pipe_usage_history',
              columns: [
                { name: 'pipe_name', type: 'VARCHAR' },
                { name: 'usage_date', type: 'VARCHAR' },
                { name: 'credits_used', type: 'DOUBLE' },
                { name: 'files_inserted', type: 'INT' },
                { name: 'rows_inserted', type: 'DOUBLE' },
              ],
              rows: [
                ['ALPHA_PIPE', '2026-11-03', 0.6, 10, 1000000.0],
                ['BETA_PIPE', '2026-11-03', 1.5, 1000, 500000.0],
              ],
            },
            {
              name: 'file_arrivals',
              columns: [
                { name: 'file_id', type: 'VARCHAR' },
                { name: 'pipe_name', type: 'VARCHAR' },
                { name: 'staged_epoch', type: 'INT' },
                { name: 'loaded_epoch', type: 'INT' },
              ],
              rows: [
                ['a1', 'ALPHA_PIPE', 500, 560],
                ['b1', 'BETA_PIPE', 500, 561],
              ],
            },
          ],
          expectedColumns: [
            'pipe_name',
            'total_credits',
            'total_rows',
            'credits_per_1m_rows',
            'max_lag_sec',
            'lag_breaches',
          ],
          expectedRows: [
            ['BETA_PIPE', 1.5, 500000, 3, 61, 1],
            ['ALPHA_PIPE', 0.6, 1000000, 0.6, 60, 0],
          ],
        },
      ],
    },
    miniQuiz: [
      {
        id: 'sf-5-q1',
        question:
          'Why does emitting one 5 KB JSON file per second into Snowpipe cost far more per row than batching 100 MB files every 60 seconds?',
        options: [
          'Snowpipe charges a fixed per-file management overhead in addition to compute-seconds',
          'Snowpipe wakes up an XLARGE virtual warehouse for every file',
          'Files under 1 MB disable compression',
          'JSON files are billed at 10x the Parquet rate',
        ],
        correctIndex: 0,
        explanation:
          'Snowpipe bills both compute-seconds and a per-file overhead (0.06 credits per 1,000 files), so millions of tiny micro-files inflate serverless bills dramatically.',
      },
      {
        id: 'sf-5-q2',
        question:
          'How does `AUTO_INGEST = TRUE` Snowpipe know a new file arrived in S3 or GCS?',
        options: [
          'Snowflake polls `LIST @stage` every 5 seconds using a warehouse',
          'Cloud object-storage event notifications (SQS / Pub/Sub / Event Grid) push the file path to the Snowpipe queue',
          'An Airflow DAG triggers `ALTER PIPE ... REFRESH` every minute',
          'Streams on the stage emit CDC records',
        ],
        correctIndex: 1,
        explanation:
          'Cloud storage emits event notifications to SQS/PubSub/Event Grid subscribed by Snowpipe, triggering serverless ingestion without polling.',
      },
    ],
    lab: {
      slug: 'snowflake',
      lessonNumber: 5,
      chapterIntro:
        'Follow an event-driven file from cloud object storage notification to Snowpipe serverless compute and latency monitoring.',
      flowTitle: 'Serverless Snowpipe Event-Driven Ingestion',
      flowStages: [
        {
          label: '1. Cloud Event',
          detail: 'S3/GCS/Azure puts a new object and publishes an SQS/PubSub notification.',
          example: 's3://bucket/stream/2026/11/part-01.json',
        },
        {
          label: '2. Pipe Queue',
          detail: 'Snowpipe deduplicates against 14-day load history and queues the file.',
          example: 'SYSTEM$PIPE_STATUS(\'raw.orders_pipe\')',
        },
        {
          label: '3. Serverless Compute',
          detail: 'Snowflake-managed compute executes the pipe’s COPY INTO without a user warehouse.',
          example: 'PIPE_USAGE_HISTORY credits audit',
        },
      ],
      mistakeHunt: {
        prompt:
          'Your Snowpipe stopped ingesting 3 days ago after a cloud storage migration, and you need to pick up missed files while keeping `AUTO_INGEST` running. What command backfills missed staged files?',
        badCode: `CREATE OR REPLACE PIPE raw.orders_pipe
  AUTO_INGEST = TRUE
AS COPY INTO raw.orders_landing FROM @s3_orders_stage;`,
        options: [
          'Run `ALTER PIPE raw.orders_pipe REFRESH;` (with optional `MODIFIED_AFTER`)',
          'Run `CREATE OR REPLACE PIPE` with `FORCE = TRUE`',
          'Drop and recreate the target table',
          'Wait 14 days for Snowpipe to auto-scan the bucket',
        ],
        correctIndex: 0,
        fixCode: `ALTER PIPE raw.orders_pipe REFRESH
  MODIFIED_AFTER = '2026-11-01T00:00:00Z';`,
        explanation:
          '`ALTER PIPE ... REFRESH` queues historical or missed files from the stage within the last 7 days (using `MODIFIED_AFTER` to scope the scan) without replacing the pipe.',
      },
      tradeoff: {
        antiPattern:
          'Streaming 1-row files into Snowpipe every 500 ms directly from microservices.',
        bestPractice:
          'Buffer micro-events in Kafka/Firehose into 100–250 MB files every 30–60 seconds (or use Snowpipe Streaming API for true sub-second rows without file overhead).',
        interviewAnswer:
          'Use `COPY INTO` on a scheduled warehouse for hourly/daily bulk batches, `Snowpipe` (`AUTO_INGEST = TRUE`) for continuous file drops under 1–2 minutes, and `Snowpipe Streaming` for sub-second row ingestion.',
        productionTip:
          'Monitor `PIPE_USAGE_HISTORY` alongside `files_inserted`—if `files_inserted / credits_used` spikes, upstream producers are writing tiny files.',
      },
    },
  },

  6: {
    chapterIntro:
      'Every Snowflake table is partitioned automatically into immutable 50–500 MB compressed micro-partitions whose min/max column metadata lives in Cloud Services. Good clustering lets Snowflake prune 99% of partitions before touching compute.',
    sqlPractice: {
      title: 'Simulate Static Micro-Partition Pruning Ratios',
      prompt:
        'Using `partition_stats` and `target_predicates`, simulate Snowflake static micro-partition pruning. A partition **must be scanned** whenever its `[min_date, max_date]` range overlaps `[filter_start, filter_end]` (`p.max_date >= t.filter_start AND p.min_date <= t.filter_end`), and is **pruned** otherwise.\n\nGroup by `p.table_name` and return exact columns:\n- `table_name`\n- `total_partitions`: total partition count\n- `scanned_partitions`: count of overlapping partitions\n- `pruned_partitions`: count of non-overlapping partitions\n- `pruning_pct`: `ROUND(pruned_partitions * 100.0 / total_partitions, 2)`\n- `mb_scanned`: `ROUND(SUM(CASE WHEN p.max_date >= t.filter_start AND p.min_date <= t.filter_end THEN p.bytes_compressed ELSE 0.0 END) / 1000000.0, 2)`\n\nOrder by `table_name` ascending.',
      hint: 'Join partition_stats p and target_predicates t on p.table_name = t.table_name, then evaluate the interval overlap condition.',
      dialectLabel: 'Snowflake SQL Lab (DuckDB)',
      orderMatters: true,
      starterSql: `-- Tables: partition_stats, target_predicates
-- Return: table_name, total_partitions, scanned_partitions, pruned_partitions, pruning_pct, mb_scanned
SELECT
  p.table_name,
  COUNT(*) AS total_partitions
FROM "partition_stats" p
JOIN "target_predicates" t ON p.table_name = t.table_name
GROUP BY p.table_name
ORDER BY p.table_name;
`,
      solutionSql: `SELECT
  p.table_name,
  COUNT(*) AS total_partitions,
  CAST(SUM(CASE WHEN p.max_date >= t.filter_start AND p.min_date <= t.filter_end THEN 1 ELSE 0 END) AS INT) AS scanned_partitions,
  CAST(SUM(CASE WHEN p.max_date < t.filter_start OR p.min_date > t.filter_end THEN 1 ELSE 0 END) AS INT) AS pruned_partitions,
  ROUND(SUM(CASE WHEN p.max_date < t.filter_start OR p.min_date > t.filter_end THEN 1.0 ELSE 0.0 END) * 100.0 / COUNT(*), 2) AS pruning_pct,
  ROUND(SUM(CASE WHEN p.max_date >= t.filter_start AND p.min_date <= t.filter_end THEN p.bytes_compressed ELSE 0.0 END) / 1000000.0, 2) AS mb_scanned
FROM "partition_stats" p
JOIN "target_predicates" t
  ON p.table_name = t.table_name
GROUP BY p.table_name
ORDER BY p.table_name ASC;`,
      tests: [
        {
          name: 'Primary Sample',
          tables: [
            {
              name: 'partition_stats',
              columns: [
                { name: 'table_name', type: 'VARCHAR' },
                { name: 'partition_id', type: 'INT' },
                { name: 'min_date', type: 'VARCHAR' },
                { name: 'max_date', type: 'VARCHAR' },
                { name: 'row_count', type: 'INT' },
                { name: 'bytes_compressed', type: 'DOUBLE' },
              ],
              rows: [
                ['FCT_EVENTS_CLUSTERED', 1, '2026-10-01', '2026-10-15', 500000, 120000000.0],
                ['FCT_EVENTS_CLUSTERED', 2, '2026-10-16', '2026-10-31', 500000, 120000000.0],
                ['FCT_EVENTS_CLUSTERED', 3, '2026-11-01', '2026-11-15', 500000, 120000000.0],
                ['FCT_EVENTS_CLUSTERED', 4, '2026-11-16', '2026-11-30', 500000, 120000000.0],
                ['FCT_EVENTS_UNCLUSTERED', 1, '2026-10-01', '2026-11-30', 500000, 120000000.0],
                ['FCT_EVENTS_UNCLUSTERED', 2, '2026-10-05', '2026-11-28', 500000, 120000000.0],
              ],
            },
            {
              name: 'target_predicates',
              columns: [
                { name: 'table_name', type: 'VARCHAR' },
                { name: 'filter_start', type: 'VARCHAR' },
                { name: 'filter_end', type: 'VARCHAR' },
              ],
              rows: [
                ['FCT_EVENTS_CLUSTERED', '2026-11-02', '2026-11-10'],
                ['FCT_EVENTS_UNCLUSTERED', '2026-11-02', '2026-11-10'],
              ],
            },
          ],
          expectedColumns: [
            'table_name',
            'total_partitions',
            'scanned_partitions',
            'pruned_partitions',
            'pruning_pct',
            'mb_scanned',
          ],
          expectedRows: [
            ['FCT_EVENTS_CLUSTERED', 4, 1, 3, 75, 120],
            ['FCT_EVENTS_UNCLUSTERED', 2, 2, 0, 0, 240],
          ],
        },
        {
          name: 'Edge Cases & Ties',
          tables: [
            {
              name: 'partition_stats',
              columns: [
                { name: 'table_name', type: 'VARCHAR' },
                { name: 'partition_id', type: 'INT' },
                { name: 'min_date', type: 'VARCHAR' },
                { name: 'max_date', type: 'VARCHAR' },
                { name: 'row_count', type: 'INT' },
                { name: 'bytes_compressed', type: 'DOUBLE' },
              ],
              rows: [
                ['BOUNDARY_TBL', 1, '2026-10-01', '2026-10-31', 100, 50000000.0],
                ['BOUNDARY_TBL', 2, '2026-10-31', '2026-11-01', 100, 50000000.0],
                ['BOUNDARY_TBL', 3, '2026-11-02', '2026-11-10', 100, 50000000.0],
              ],
            },
            {
              name: 'target_predicates',
              columns: [
                { name: 'table_name', type: 'VARCHAR' },
                { name: 'filter_start', type: 'VARCHAR' },
                { name: 'filter_end', type: 'VARCHAR' },
              ],
              rows: [['BOUNDARY_TBL', '2026-10-31', '2026-10-31']],
            },
          ],
          expectedColumns: [
            'table_name',
            'total_partitions',
            'scanned_partitions',
            'pruned_partitions',
            'pruning_pct',
            'mb_scanned',
          ],
          expectedRows: [['BOUNDARY_TBL', 3, 2, 1, 33.33, 100]],
        },
      ],
    },
    miniQuiz: [
      {
        id: 'sf-6-q1',
        question:
          'What does a high `average_depth` in `SYSTEM$CLUSTERING_INFORMATION` indicate for a table?',
        options: [
          'Micro-partition ranges overlap heavily, causing queries to scan many unnecessary partitions',
          'All micro-partitions are perfectly disjoint with zero overlap',
          'The table is compressed using ZSTD level 9',
          'Automatic Clustering is suspended',
        ],
        correctIndex: 0,
        explanation:
          'Ideal clustering depth is near 1.0 (disjoint min/max ranges). High clustering depth means multiple micro-partitions hold overlapping key ranges, weakening pruning.',
      },
      {
        id: 'sf-6-q2',
        question:
          'Why should you avoid adding a Clustering Key on a small 200 MB table or on a high-cardinality UUID column?',
        options: [
          'Clustering keys are unsupported on tables under 1 GB',
          'Background Automatic Clustering consumes serverless credits to re-sort micro-partitions with negligible scan savings on small or random UUID tables',
          'UUID columns disable Time Travel',
          'Clustering keys lock the table against concurrent SELECTs',
        ],
        correctIndex: 1,
        explanation:
          'Automatic Clustering runs continuous serverless re-clustering; reserve it for multi-TB tables filtered by low/medium-cardinality predicates (such as `TO_DATE(event_ts)` or `tenant_id`).',
      },
    ],
    lab: {
      slug: 'snowflake',
      lessonNumber: 6,
      chapterIntro:
        'See how Cloud Services checks micro-partition min/max zone maps before dispatching any read to a Virtual Warehouse.',
      flowTitle: 'Zone-Map Pruning & Automatic Clustering',
      flowStages: [
        {
          label: '1. Zone-Map Metadata',
          detail: 'Cloud Services stores min/max values for every column in every 50–500 MB partition.',
          example: 'P3: [2026-11-01 .. 2026-11-15]',
        },
        {
          label: '2. Static & Dynamic Pruning',
          detail: 'Sargable WHERE predicates skip non-overlapping partitions before compute starts.',
          example: 'WHERE event_date = \'2026-11-05\' -> 1/4 partitions',
        },
        {
          label: '3. Clustering Key (Multi-TB)',
          detail: 'Order keys from coarse to selective (`TO_DATE(ts), tenant_id`) when depth degrades.',
          example: 'CLUSTER BY (TO_DATE(event_ts), tenant_id)',
        },
      ],
      mistakeHunt: {
        prompt:
          'A query against a 12 TB table clustered by `(TO_DATE(event_ts), tenant_id)` still scans 100% of micro-partitions. What ruined pruning?',
        badCode: `SELECT COUNT(*)
FROM analytics.prod.fct_events
WHERE YEAR(event_ts) = 2026
  AND MONTH(event_ts) = 11;`,
        options: [
          'Wrapping `event_ts` in `YEAR()` and `MONTH()` breaks sargability against micro-partition min/max ranges',
          'COUNT(*) always scans every micro-partition',
          'Snowflake cannot prune TIMESTAMP columns',
          'tenant_id must appear in SELECT for pruning to trigger',
        ],
        correctIndex: 0,
        fixCode: `SELECT COUNT(*)
FROM analytics.prod.fct_events
WHERE event_ts >= '2026-11-01'
  AND event_ts <  '2026-12-01';`,
        explanation:
          'Applying functions like `YEAR(event_ts)` or `DATE_TRUNC` around the column prevents Cloud Services from comparing the literal filter directly against partition min/max bounds.',
      },
      tradeoff: {
        antiPattern:
          'Adding `CLUSTER BY (user_uuid, event_ts)` on a 50 GB table with frequent random updates.',
        bestPractice:
          'Put the coarse, frequently filtered column first (`TO_DATE(event_ts), tenant_id`), sort during batch `INSERT`/`CTAS` loads, and enable Automatic Clustering only on multi-TB tables.',
        interviewAnswer:
          'Micro-partitions are immutable 50–500 MB columnar blocks with Cloud Services min/max metadata; queries prune non-overlapping partitions via sargable predicates, and clustering keys keep depth low on multi-TB tables.',
        productionTip:
          'Check `partitions_scanned / partitions_total` in the Query Profile first—if it is already under 5%, you do not need a clustering key.',
      },
    },
  },

  7: {
    chapterIntro:
      'Because Snowflake micro-partitions are immutable, updates and deletes never overwrite data in place—they write new partitions and keep old pointers for Time Travel (0–90 days) and Fail-Safe (7 days), enabling instant zero-copy `CLONE`s.',
    sqlPractice: {
      title: 'Audit Time Travel Storage & Recover Deleted/Modified Orders',
      prompt:
        'Using `table_snapshots` alongside `orders_v1` (the `AT(OFFSET => ...)` pre-incident snapshot) and `orders_v2` (the current table), quantify both storage footprint and the recovery delta per `table_name`.\n\nReturn exact columns:\n- `table_name`\n- `is_clone`\n- `active_mb`: `ROUND(active_bytes / 1000000.0, 2)`\n- `time_travel_mb`: `ROUND(time_travel_bytes / 1000000.0, 2)`\n- `deleted_rows`: rows present in `orders_v1` for that `table_name` but missing in `orders_v2`\n- `modified_rows`: rows present in both `orders_v1` and `orders_v2` for that `table_name` where `v1.amount <> v2.amount`\n- `recovered_amount`: `ROUND(SUM(CASE WHEN v2.order_id IS NULL AND v1.order_id IS NOT NULL THEN v1.amount ELSE 0.0 END), 2)`\n\nOrder by `table_name` ascending.',
      hint: 'Join table_snapshots s with a LEFT JOIN from orders_v1 v1 to orders_v2 v2 (on table_name and order_id) aggregated per table_name.',
      dialectLabel: 'Snowflake SQL Lab (DuckDB)',
      orderMatters: true,
      starterSql: `-- Tables: table_snapshots, orders_v1, orders_v2
-- Return: table_name, is_clone, active_mb, time_travel_mb, deleted_rows, modified_rows, recovered_amount
WITH diff AS (
  SELECT
    v1.table_name,
    CAST(SUM(CASE WHEN v2.order_id IS NULL THEN 1 ELSE 0 END) AS INT) AS deleted_rows
  FROM "orders_v1" v1
  LEFT JOIN "orders_v2" v2
    ON v1.table_name = v2.table_name AND v1.order_id = v2.order_id
  GROUP BY v1.table_name
)
SELECT * FROM diff
ORDER BY table_name;
`,
      solutionSql: `WITH diff AS (
  SELECT
    v1.table_name,
    CAST(SUM(CASE WHEN v2.order_id IS NULL THEN 1 ELSE 0 END) AS INT) AS deleted_rows,
    CAST(SUM(CASE WHEN v2.order_id IS NOT NULL AND v1.amount <> v2.amount THEN 1 ELSE 0 END) AS INT) AS modified_rows,
    ROUND(SUM(CASE WHEN v2.order_id IS NULL THEN v1.amount ELSE 0.0 END), 2) AS recovered_amount
  FROM "orders_v1" v1
  LEFT JOIN "orders_v2" v2
    ON v1.table_name = v2.table_name AND v1.order_id = v2.order_id
  GROUP BY v1.table_name
)
SELECT
  s.table_name,
  s.is_clone,
  ROUND(s.active_bytes / 1000000.0, 2) AS active_mb,
  ROUND(s.time_travel_bytes / 1000000.0, 2) AS time_travel_mb,
  COALESCE(d.deleted_rows, 0) AS deleted_rows,
  COALESCE(d.modified_rows, 0) AS modified_rows,
  COALESCE(d.recovered_amount, 0.0) AS recovered_amount
FROM "table_snapshots" s
LEFT JOIN diff d
  ON s.table_name = d.table_name
ORDER BY s.table_name ASC;`,
      tests: [
        {
          name: 'Primary Sample',
          tables: [
            {
              name: 'table_snapshots',
              columns: [
                { name: 'version_ts', type: 'VARCHAR' },
                { name: 'table_name', type: 'VARCHAR' },
                { name: 'active_bytes', type: 'DOUBLE' },
                { name: 'time_travel_bytes', type: 'DOUBLE' },
                { name: 'is_clone', type: 'BOOLEAN' },
              ],
              rows: [
                ['2026-11-01T12:00:00Z', 'FCT_ORDERS', 500000000.0, 120000000.0, false],
                ['2026-11-01T12:05:00Z', 'FCT_ORDERS_DEV', 0.0, 0.0, true],
              ],
            },
            {
              name: 'orders_v1',
              columns: [
                { name: 'order_id', type: 'INT' },
                { name: 'table_name', type: 'VARCHAR' },
                { name: 'amount', type: 'DOUBLE' },
              ],
              rows: [
                [101, 'FCT_ORDERS', 150.0],
                [102, 'FCT_ORDERS', 200.0],
                [103, 'FCT_ORDERS', 350.5],
              ],
            },
            {
              name: 'orders_v2',
              columns: [
                { name: 'order_id', type: 'INT' },
                { name: 'table_name', type: 'VARCHAR' },
                { name: 'amount', type: 'DOUBLE' },
              ],
              rows: [
                [101, 'FCT_ORDERS', 150.0],
                [102, 'FCT_ORDERS', 0.0],
              ],
            },
          ],
          expectedColumns: [
            'table_name',
            'is_clone',
            'active_mb',
            'time_travel_mb',
            'deleted_rows',
            'modified_rows',
            'recovered_amount',
          ],
          expectedRows: [
            ['FCT_ORDERS', false, 500, 120, 1, 1, 350.5],
            ['FCT_ORDERS_DEV', true, 0, 0, 0, 0, 0],
          ],
        },
        {
          name: 'Edge Cases & Ties',
          tables: [
            {
              name: 'table_snapshots',
              columns: [
                { name: 'version_ts', type: 'VARCHAR' },
                { name: 'table_name', type: 'VARCHAR' },
                { name: 'active_bytes', type: 'DOUBLE' },
                { name: 'time_travel_bytes', type: 'DOUBLE' },
                { name: 'is_clone', type: 'BOOLEAN' },
              ],
              rows: [
                ['2026-11-02T09:00:00Z', 'STAGE_TMP', 80000000.0, 240000000.0, false],
              ],
            },
            {
              name: 'orders_v1',
              columns: [
                { name: 'order_id', type: 'INT' },
                { name: 'table_name', type: 'VARCHAR' },
                { name: 'amount', type: 'DOUBLE' },
              ],
              rows: [
                [1, 'STAGE_TMP', 40.25],
                [2, 'STAGE_TMP', 59.75],
              ],
            },
            {
              name: 'orders_v2',
              columns: [
                { name: 'order_id', type: 'INT' },
                { name: 'table_name', type: 'VARCHAR' },
                { name: 'amount', type: 'DOUBLE' },
              ],
              rows: [],
            },
          ],
          expectedColumns: [
            'table_name',
            'is_clone',
            'active_mb',
            'time_travel_mb',
            'deleted_rows',
            'modified_rows',
            'recovered_amount',
          ],
          expectedRows: [['STAGE_TMP', false, 80, 240, 2, 0, 100]],
        },
      ],
    },
    miniQuiz: [
      {
        id: 'sf-7-q1',
        question:
          'When you run `CREATE TABLE dev_orders CLONE prod_orders;` on a 5 TB table, how much extra storage does Snowflake initially consume?',
        options: [
          '5 TB (full physical copy)',
          'Zero initial storage; the clone shares metadata pointers to existing micro-partitions',
          '50% of prod_orders compressed bytes',
          'Only the 7-day Fail-Safe bytes are duplicated',
        ],
        correctIndex: 1,
        explanation:
          'Zero-copy cloning creates only metadata pointers to the source micro-partitions. Storage is billed later only for micro-partitions modified or added independently in the clone.',
      },
      {
        id: 'sf-7-q2',
        question:
          'How do `TRANSIENT` tables reduce storage costs for high-churn staging layers compared to `PERMANENT` tables?',
        options: [
          'TRANSIENT tables have a 0-day Fail-Safe period (and max 1-day Time Travel) instead of a 7-day Fail-Safe period',
          'TRANSIENT tables compress data 10x smaller',
          'TRANSIENT tables bypass Virtual Warehouse compute',
          'TRANSIENT tables store rows in Cloud Services memory',
        ],
        correctIndex: 0,
        explanation:
          'Every PERMANENT table retains deleted/overwritten micro-partitions in Fail-Safe for 7 additional days after Time Travel expires. High-churn ETL staging tables should be `TRANSIENT` with `DATA_RETENTION_TIME_IN_DAYS = 1` or `0`.',
      },
    ],
    lab: {
      slug: 'snowflake',
      lessonNumber: 7,
      chapterIntro:
        'Explore immutable micro-partition pointers across Active storage, Time Travel, Fail-Safe, and Zero-Copy Clones.',
      flowTitle: 'Micro-Partition Lifecycle & Zero-Copy Cloning',
      flowStages: [
        {
          label: '1. Active Storage',
          detail: 'Current committed micro-partitions visible to standard SELECT queries.',
          example: 'CREATE SCHEMA dev CLONE prod (0 bytes copied)',
        },
        {
          label: '2. Time Travel',
          detail: 'Self-service historical pointers (0–90d Enterprise, 0–1d Standard) for UNDROP & AT().',
          example: 'UNDROP TABLE analytics.prod.fct_orders',
        },
        {
          label: '3. Fail-Safe (7d)',
          detail: 'Non-configurable Snowflake-support-only disaster recovery on PERMANENT tables.',
          example: 'Use TRANSIENT for churny staging tables',
        },
      ],
      mistakeHunt: {
        prompt:
          'An engineer accidentally ran `DROP TABLE prod.orders;` and immediately created a new empty `prod.orders` table, then tried `UNDROP TABLE prod.orders;` and got an error. How do you restore the original dropped table?',
        badCode: `DROP TABLE prod.orders;
CREATE TABLE prod.orders (id INT);
UNDROP TABLE prod.orders; -- Fails: object already exists!`,
        options: [
          'Rename the new empty table first (`ALTER TABLE prod.orders RENAME TO prod.orders_empty`), then run `UNDROP TABLE prod.orders`',
          'Run `UNDROP TABLE prod.orders FORCE`',
          'Query `prod.orders AT(OFFSET => -60)` directly without renaming',
          'The original dropped table was permanently erased when `CREATE TABLE` ran',
        ],
        correctIndex: 0,
        fixCode: `ALTER TABLE prod.orders RENAME TO prod.orders_empty;
UNDROP TABLE prod.orders;`,
        explanation:
          '`UNDROP` fails only because the name `prod.orders` is currently occupied. Renaming the new empty table frees the name so `UNDROP` restores the original table instantly.',
      },
      tradeoff: {
        antiPattern:
          'Setting `DATA_RETENTION_TIME_IN_DAYS = 90` on a `PERMANENT` staging table that gets truncated and reloaded every 15 minutes.',
        bestPractice:
          'Make intermediate Bronze/staging tables `TRANSIENT` with `DATA_RETENTION_TIME_IN_DAYS = 1`, and keep long Time Travel only on curated Gold/Silver tables.',
        interviewAnswer:
          'Time Travel provides self-service `AT()`/`BEFORE()` queries and `UNDROP` for 0–90 days; Fail-Safe adds 7 days of Snowflake-support disaster recovery on PERMANENT tables; Zero-Copy `CLONE` duplicates only metadata pointers until writes diverge.',
        productionTip:
          'Use `CLONE` at a `AT(BEFORE => STATEMENT => ...)` point in time to test a recovery safely before swapping it into production with `ALTER TABLE ... SWAP WITH ...`.',
      },
    },
  },

  8: {
    chapterIntro:
      'Snowflake Streams track row-level CDC deltas (`INSERT`, `UPDATE`, `DELETE`) via micro-partition offsets without copying data, while Tasks guard compute with `SYSTEM$STREAM_HAS_DATA()` so warehouses only wake when changes exist.',
    sqlPractice: {
      title: 'Compute Net Stream CDC Delta Operations',
      prompt:
        'A Snowflake Stream emits two rows for every `UPDATE` (an old-image row with `metadata_action = \'DELETE\' AND metadata_isupdate = TRUE` and a new-image row with `metadata_action = \'INSERT\' AND metadata_isupdate = TRUE`).\n\nUsing `raw_orders_stream` and `dim_orders`, ignore the stale old-image update rows (`metadata_action = \'DELETE\' AND metadata_isupdate = TRUE`) and classify the net CDC operation for each remaining stream row:\n- `\'DELETE\'` when `s.metadata_action = \'DELETE\' AND s.metadata_isupdate = FALSE`\n- `\'UPDATE\'` when `s.metadata_action = \'INSERT\' AND (s.metadata_isupdate = TRUE OR d.id IS NOT NULL)`\n- `\'INSERT\'` otherwise\n\nReturn exact columns: `id`, `status`, `amount`, `net_operation`.\nOrder by `id` ascending.',
      hint: 'Filter out (metadata_action = \'DELETE\' AND metadata_isupdate = TRUE) first, LEFT JOIN dim_orders d ON s.id = d.id, and classify net_operation with CASE WHEN.',
      dialectLabel: 'Snowflake SQL Lab (DuckDB)',
      orderMatters: true,
      starterSql: `-- Tables: raw_orders_stream, dim_orders
-- Return: id, status, amount, net_operation
SELECT
  s.id,
  s.status,
  s.amount,
  s.metadata_action AS net_operation
FROM "raw_orders_stream" s
LEFT JOIN "dim_orders" d ON s.id = d.id
ORDER BY s.id ASC;
`,
      solutionSql: `SELECT
  s.id,
  s.status,
  s.amount,
  CASE
    WHEN s.metadata_action = 'DELETE' AND NOT s.metadata_isupdate THEN 'DELETE'
    WHEN s.metadata_action = 'INSERT' AND (s.metadata_isupdate OR d.id IS NOT NULL) THEN 'UPDATE'
    ELSE 'INSERT'
  END AS net_operation
FROM "raw_orders_stream" s
LEFT JOIN "dim_orders" d
  ON s.id = d.id
WHERE NOT (s.metadata_action = 'DELETE' AND s.metadata_isupdate)
ORDER BY s.id ASC;`,
      tests: [
        {
          name: 'Primary Sample',
          tables: [
            {
              name: 'raw_orders_stream',
              columns: [
                { name: 'id', type: 'INT' },
                { name: 'status', type: 'VARCHAR' },
                { name: 'amount', type: 'DOUBLE' },
                { name: 'metadata_action', type: 'VARCHAR' },
                { name: 'metadata_isupdate', type: 'BOOLEAN' },
              ],
              rows: [
                [10, 'PENDING', 100.0, 'DELETE', true],
                [10, 'PAID', 100.0, 'INSERT', true],
                [11, 'CANCELLED', 50.0, 'DELETE', false],
                [12, 'PAID', 240.0, 'INSERT', false],
              ],
            },
            {
              name: 'dim_orders',
              columns: [
                { name: 'id', type: 'INT' },
                { name: 'status', type: 'VARCHAR' },
                { name: 'amount', type: 'DOUBLE' },
              ],
              rows: [
                [10, 'PENDING', 100.0],
                [11, 'CANCELLED', 50.0],
              ],
            },
          ],
          expectedColumns: ['id', 'status', 'amount', 'net_operation'],
          expectedRows: [
            [10, 'PAID', 100, 'UPDATE'],
            [11, 'CANCELLED', 50, 'DELETE'],
            [12, 'PAID', 240, 'INSERT'],
          ],
        },
        {
          name: 'Edge Cases & Ties',
          tables: [
            {
              name: 'raw_orders_stream',
              columns: [
                { name: 'id', type: 'INT' },
                { name: 'status', type: 'VARCHAR' },
                { name: 'amount', type: 'DOUBLE' },
                { name: 'metadata_action', type: 'VARCHAR' },
                { name: 'metadata_isupdate', type: 'BOOLEAN' },
              ],
              rows: [
                [21, 'SHIPPED', 85.5, 'INSERT', false],
                [22, 'PAID', 10.0, 'DELETE', true],
                [22, 'REFUNDED', 10.0, 'INSERT', true],
                [23, 'PAID', 75.0, 'INSERT', false],
              ],
            },
            {
              name: 'dim_orders',
              columns: [
                { name: 'id', type: 'INT' },
                { name: 'status', type: 'VARCHAR' },
                { name: 'amount', type: 'DOUBLE' },
              ],
              rows: [
                [21, 'PAID', 85.5],
                [22, 'PAID', 10.0],
              ],
            },
          ],
          expectedColumns: ['id', 'status', 'amount', 'net_operation'],
          expectedRows: [
            [21, 'SHIPPED', 85.5, 'UPDATE'],
            [22, 'REFUNDED', 10, 'UPDATE'],
            [23, 'PAID', 75, 'INSERT'],
          ],
        },
      ],
    },
    miniQuiz: [
      {
        id: 'sf-8-q1',
        question:
          'When does a Snowflake Stream advance its offset (marking delta rows as consumed)?',
        options: [
          'Every time you run a `SELECT * FROM my_stream` query',
          'Only when the Stream is read inside a committed DML statement (such as `MERGE`, `INSERT`, or `UPDATE`)',
          'Automatically every 5 minutes',
          'Whenever `SYSTEM$STREAM_HAS_DATA` returns TRUE',
        ],
        correctIndex: 1,
        explanation:
          'Read-only `SELECT` queries and `SYSTEM$STREAM_HAS_DATA()` do NOT advance a Stream’s offset; only a committed DML write (`INSERT`/`UPDATE`/`DELETE`/`MERGE`) advances it.',
      },
      {
        id: 'sf-8-q2',
        question:
          'Why should every Stream-driven Task include `WHEN SYSTEM$STREAM_HAS_DATA(\'my_stream\')`?',
        options: [
          'Cloud Services evaluates the check at zero warehouse cost and skips waking the warehouse when the stream is empty',
          'Without it, the Stream offset becomes stale in 1 hour',
          'Tasks fail to compile unless SYSTEM$STREAM_HAS_DATA is present',
          'It automatically creates a Dynamic Table',
        ],
        correctIndex: 0,
        explanation:
          '`SYSTEM$STREAM_HAS_DATA()` runs in Cloud Services metadata, preventing idle warehouse spin-ups and 60-second minimum credit charges when no new rows arrived.',
      },
    ],
    lab: {
      slug: 'snowflake',
      lessonNumber: 8,
      chapterIntro:
        'Trace how a Stream tracks micro-partition offsets and feeds a conditional Task `MERGE` without waking compute on empty batches.',
      flowTitle: 'Stream Offset + Conditional Task CDC Flow',
      flowStages: [
        {
          label: '1. Source Stream',
          detail: 'Stores only an offset pointer; exposes METADATA$ACTION and METADATA$ISUPDATE.',
          example: 'DELETE+INSERT pair for each UPDATE',
        },
        {
          label: '2. Zero-Cost Guard',
          detail: 'Task evaluates SYSTEM$STREAM_HAS_DATA() in Cloud Services before resuming compute.',
          example: 'WHEN SYSTEM$STREAM_HAS_DATA(\'raw.orders_stream\')',
        },
        {
          label: '3. Atomic MERGE',
          detail: 'Applies INSERT/UPDATE/DELETE into Silver table and commits offset atomically.',
          example: 'WHEN MATCHED AND METADATA$ACTION = \'DELETE\' ...',
        },
      ],
      mistakeHunt: {
        prompt:
          'A `MERGE` task fails with `Nondeterministic results for UPDATE` after an upstream table updated the same `order_id` twice before the task ran, or when filtering failed to distinguish update-deletes. Look at this MERGE predicate—what goes wrong when a row is updated?',
        badCode: `MERGE INTO silver.orders t
USING raw.orders_stream s ON t.order_id = s.order_id
WHEN MATCHED AND s.METADATA$ACTION = 'DELETE' THEN DELETE
WHEN NOT MATCHED THEN INSERT (order_id, amount) VALUES (s.order_id, s.amount);`,
        options: [
          'An UPDATE emits both DELETE (`ISUPDATE=TRUE`) and INSERT (`ISUPDATE=TRUE`) rows for the same key; matching `DELETE` deletes the row instead of updating it, or raises non-deterministic multi-match errors',
          'Streams never emit METADATA$ACTION = DELETE',
          'MERGE cannot reference Streams directly',
          'WHEN NOT MATCHED must appear before WHEN MATCHED',
        ],
        correctIndex: 0,
        fixCode: `MERGE INTO silver.orders t
USING (
  SELECT * FROM raw.orders_stream
  WHERE NOT (METADATA$ACTION = 'DELETE' AND METADATA$ISUPDATE = TRUE)
) s ON t.order_id = s.order_id
WHEN MATCHED AND s.METADATA$ACTION = 'DELETE' THEN DELETE
WHEN MATCHED THEN UPDATE SET t.amount = s.amount
WHEN NOT MATCHED THEN INSERT (order_id, amount) VALUES (s.order_id, s.amount);`,
        explanation:
          'Filtering out the `DELETE` + `ISUPDATE=TRUE` old-image row (and including `WHEN MATCHED THEN UPDATE`) ensures updates modify the target row cleanly instead of colliding with deletes.',
      },
      tradeoff: {
        antiPattern:
          'Scheduling a `5 MINUTE` Task without `SYSTEM$STREAM_HAS_DATA()`, waking the warehouse 288 times/day even when zero files landed.',
        bestPractice:
          'Always guard Stream tasks with `WHEN SYSTEM$STREAM_HAS_DATA(...)`, consume the Stream in a single `MERGE` transaction, and remember to keep `DATA_RETENTION_TIME_IN_DAYS` >= task pause window so the Stream never goes stale.',
        interviewAnswer:
          'Streams record a bookmark offset rather than copying rows; Tasks evaluate `SYSTEM$STREAM_HAS_DATA()` in Cloud Services and atomically consume the Stream inside a committed `MERGE`.',
        productionTip:
          'If two downstream tables need to read from the same source table independently, create two separate Streams—each Stream maintains its own independent offset.',
      },
    },
  },

  9: {
    chapterIntro:
      'Dynamic Tables replace imperative Streams, Tasks, and hand-written `MERGE` boilerplate with a declarative `SELECT` query and a `TARGET_LAG`. Snowflake automatically builds the DAG and chooses `INCREMENTAL` vs `FULL` refresh.',
    sqlPractice: {
      title: 'Audit Dynamic Table Incremental vs. Full Refresh SLA Breaches',
      prompt:
        'Using `dt_refresh_history`, audit completed refreshes (`state = \'SUCCEEDED\'`) per `dt_name` to identify Dynamic Tables falling back to `FULL` refresh or breaching their `target_lag_sec` SLA.\n\nReturn exact columns:\n- `dt_name`\n- `total_refreshes`: count of succeeded refreshes\n- `incremental_refreshes`: count where `refresh_mode = \'INCREMENTAL\'`\n- `full_refreshes`: count where `refresh_mode = \'FULL\'`\n- `sla_breaches`: count where `actual_lag_sec > target_lag_sec`\n- `max_actual_lag_sec`: `MAX(actual_lag_sec)`\n- `avg_rows_changed`: `ROUND(AVG(CAST(rows_changed AS DOUBLE)), 2)`\n\nOrder by `sla_breaches` descending, `full_refreshes` descending, then `dt_name` ascending.',
      hint: 'Filter WHERE state = \'SUCCEEDED\', group by dt_name, and use conditional SUM(CASE WHEN ...) counts.',
      dialectLabel: 'Snowflake SQL Lab (DuckDB)',
      orderMatters: true,
      starterSql: `-- Tables: dt_refresh_history
-- Return: dt_name, total_refreshes, incremental_refreshes, full_refreshes, sla_breaches, max_actual_lag_sec, avg_rows_changed
SELECT
  dt_name,
  COUNT(*) AS total_refreshes
FROM "dt_refresh_history"
WHERE state = 'SUCCEEDED'
GROUP BY dt_name
ORDER BY dt_name;
`,
      solutionSql: `SELECT
  dt_name,
  COUNT(*) AS total_refreshes,
  CAST(SUM(CASE WHEN refresh_mode = 'INCREMENTAL' THEN 1 ELSE 0 END) AS INT) AS incremental_refreshes,
  CAST(SUM(CASE WHEN refresh_mode = 'FULL' THEN 1 ELSE 0 END) AS INT) AS full_refreshes,
  CAST(SUM(CASE WHEN actual_lag_sec > target_lag_sec THEN 1 ELSE 0 END) AS INT) AS sla_breaches,
  MAX(actual_lag_sec) AS max_actual_lag_sec,
  ROUND(AVG(CAST(rows_changed AS DOUBLE)), 2) AS avg_rows_changed
FROM "dt_refresh_history"
WHERE state = 'SUCCEEDED'
GROUP BY dt_name
ORDER BY sla_breaches DESC, full_refreshes DESC, dt_name ASC;`,
      tests: [
        {
          name: 'Primary Sample',
          tables: [
            {
              name: 'dt_refresh_history',
              columns: [
                { name: 'dt_name', type: 'VARCHAR' },
                { name: 'refresh_id', type: 'INT' },
                { name: 'refresh_mode', type: 'VARCHAR' },
                { name: 'target_lag_sec', type: 'INT' },
                { name: 'actual_lag_sec', type: 'INT' },
                { name: 'rows_changed', type: 'INT' },
                { name: 'state', type: 'VARCHAR' },
              ],
              rows: [
                ['GOLD.HOURLY_REVENUE', 1, 'INCREMENTAL', 900, 420, 1200, 'SUCCEEDED'],
                ['GOLD.HOURLY_REVENUE', 2, 'INCREMENTAL', 900, 510, 1500, 'SUCCEEDED'],
                ['GOLD.CUSTOMER_360', 3, 'FULL', 300, 480, 95000, 'SUCCEEDED'],
                ['GOLD.CUSTOMER_360', 4, 'FULL', 300, 290, 96000, 'SUCCEEDED'],
                ['GOLD.CUSTOMER_360', 5, 'FULL', 300, 999, 0, 'FAILED'],
              ],
            },
          ],
          expectedColumns: [
            'dt_name',
            'total_refreshes',
            'incremental_refreshes',
            'full_refreshes',
            'sla_breaches',
            'max_actual_lag_sec',
            'avg_rows_changed',
          ],
          expectedRows: [
            ['GOLD.CUSTOMER_360', 2, 0, 2, 1, 480, 95500],
            ['GOLD.HOURLY_REVENUE', 2, 2, 0, 0, 510, 1350],
          ],
        },
        {
          name: 'Edge Cases & Ties',
          tables: [
            {
              name: 'dt_refresh_history',
              columns: [
                { name: 'dt_name', type: 'VARCHAR' },
                { name: 'refresh_id', type: 'INT' },
                { name: 'refresh_mode', type: 'VARCHAR' },
                { name: 'target_lag_sec', type: 'INT' },
                { name: 'actual_lag_sec', type: 'INT' },
                { name: 'rows_changed', type: 'INT' },
                { name: 'state', type: 'VARCHAR' },
              ],
              rows: [
                ['SILVER.EVENTS', 10, 'INCREMENTAL', 60, 60, 100, 'SUCCEEDED'],
                ['SILVER.EVENTS', 11, 'INCREMENTAL', 60, 55, 200, 'SUCCEEDED'],
                ['SILVER.SESSIONS', 12, 'FULL', 600, 180, 5000, 'SUCCEEDED'],
              ],
            },
          ],
          expectedColumns: [
            'dt_name',
            'total_refreshes',
            'incremental_refreshes',
            'full_refreshes',
            'sla_breaches',
            'max_actual_lag_sec',
            'avg_rows_changed',
          ],
          expectedRows: [
            ['SILVER.SESSIONS', 1, 0, 1, 0, 180, 5000],
            ['SILVER.EVENTS', 2, 2, 0, 0, 60, 150],
          ],
        },
      ],
    },
    miniQuiz: [
      {
        id: 'sf-9-q1',
        question:
          'What does setting `TARGET_LAG = DOWNSTREAM` on an intermediate Silver Dynamic Table achieve?',
        options: [
          'It disables refreshing on the Silver table permanently',
          'It refreshes the Silver table only when a downstream Gold Dynamic Table needs fresh data to meet its own TARGET_LAG',
          'It forces the Silver table to use FULL refresh mode',
          'It sets lag to 1 second',
        ],
        correctIndex: 1,
        explanation:
          '`TARGET_LAG = DOWNSTREAM` avoids unnecessary intermediate refreshes by aligning upstream Dynamic Tables with the refresh cadence of downstream consumers.',
      },
      {
        id: 'sf-9-q2',
        question:
          'Why should you check `REFRESH_MODE` in `DYNAMIC_TABLE_REFRESH_HISTORY` after deploying a new Dynamic Table?',
        options: [
          'Some SQL constructs (like non-deterministic functions or unsupported window frames) cause Snowflake to silently fall back from INCREMENTAL to expensive FULL refreshes',
          'Dynamic Tables default to manual refresh unless verified',
          'INCREMENTAL mode only works with Snowpipe sources',
          'FULL mode deletes historical rows automatically',
        ],
        correctIndex: 0,
        explanation:
          'When `REFRESH_MODE = AUTO`, unsupported SQL constructs force a `FULL` table recomputation on every lag cycle—checking `DYNAMIC_TABLE_REFRESH_HISTORY` catches silent cost spikes early.',
      },
    ],
    lab: {
      slug: 'snowflake',
      lessonNumber: 9,
      chapterIntro:
        'See how declarative Dynamic Tables chain `DOWNSTREAM` dependencies and verify `INCREMENTAL` refresh eligibility.',
      flowTitle: 'Declarative Dynamic Table DAG & Lag Propagation',
      flowStages: [
        {
          label: '1. Bronze Source',
          detail: 'Base table with Change Tracking enabled automatically by Dynamic Tables.',
          example: 'raw.orders_landing',
        },
        {
          label: '2. Silver Dynamic Table',
          detail: 'Uses TARGET_LAG = DOWNSTREAM so it refreshes on demand when Gold wakes.',
          example: 'TARGET_LAG = DOWNSTREAM',
        },
        {
          label: '3. Gold Mart DT',
          detail: 'Declares SLA (e.g., 15 minutes); Snowflake schedules incremental micro-batch merges.',
          example: 'REFRESH_MODE = INCREMENTAL',
        },
      ],
      mistakeHunt: {
        prompt:
          'A Gold Dynamic Table refreshes every 10 minutes, but `DYNAMIC_TABLE_REFRESH_HISTORY` shows `REFRESH_MODE = FULL` costing 20x more credits than expected. Why did Snowflake refuse `INCREMENTAL` mode?',
        badCode: `CREATE OR REPLACE DYNAMIC TABLE gold.recent_orders
  TARGET_LAG = '10 minutes'
  WAREHOUSE = etl_wh
AS
SELECT order_id, amount
FROM silver.orders
WHERE order_ts >= DATEADD('day', -7, CURRENT_TIMESTAMP());`,
        options: [
          'Non-deterministic `CURRENT_TIMESTAMP()` in the defining query prevents incremental delta tracking',
          'Dynamic Tables cannot filter on TIMESTAMP columns',
          'DATEADD is unsupported in Dynamic Tables',
          'TARGET_LAG must be at least 1 hour for INCREMENTAL mode',
        ],
        correctIndex: 0,
        fixCode: `CREATE OR REPLACE DYNAMIC TABLE gold.recent_orders
  TARGET_LAG = '10 minutes'
  REFRESH_MODE = INCREMENTAL
  WAREHOUSE = etl_wh
AS
SELECT order_id, amount, order_ts
FROM silver.orders;`,
        explanation:
          'Using non-deterministic functions like `CURRENT_TIMESTAMP()` inside a Dynamic Table forces `FULL` recomputation because old rows age out continuously without source DML changes. Specifying `REFRESH_MODE = INCREMENTAL` fails fast at DDL time if unsupported.',
      },
      tradeoff: {
        antiPattern:
          'Setting `TARGET_LAG = \'1 minute\'` on a multi-join Gold Dynamic Table that powers a daily executive report.',
        bestPractice:
          'Match `TARGET_LAG` to actual business freshness needs (e.g., `15 minutes` or `1 hour`), set intermediate layers to `DOWNSTREAM`, and enforce `REFRESH_MODE = INCREMENTAL` in CI.',
        interviewAnswer:
          'Use Dynamic Tables for declarative SQL transformations where `TARGET_LAG` suffices; reserve Streams & Tasks for imperative procedural logic, external API calls, or Snowpark stored procedures.',
        productionTip:
          'Specify `REFRESH_MODE = INCREMENTAL` explicitly instead of `AUTO` in production DDL so Snowflake errors immediately during deployment rather than silently falling back to `FULL` scans.',
      },
    },
  },

  10: {
    chapterIntro:
      'Snowpark Python lets you express transformations with a lazy, immutable DataFrame API inside Snowflake warehouses—compiling `.filter()`, `.with_column()`, and `.group_by()` down to SQL pushdown rather than pulling raw rows into client memory via `.to_pandas()`.',
    practice: {
      title: 'Snowpark Pushdown DataFrame Pipeline',
      prompt:
        'Implement a Snowpark-style immutable DataFrame aggregation pipeline `transform_snowpark_batch(rows, min_amount)` (Python) / `transformSnowparkBatch(rows, minAmount)` (JS).\n\nEach input item in `rows` is an object `{"region": str | None, "amount": float | None}`.\n1. Filter out rows where `region` is null/None or blank after trimming, OR `amount` is null/None, OR `amount < min_amount`.\n2. Normalize `region` by trimming surrounding whitespace and converting to UPPERCASE.\n3. Group by normalized `region` and sum `amount`, rounded to 2 decimal places.\n4. Return a list of `{"region": <STR>, "total_amount": <FLOAT>}` objects sorted by `"region"` ascending.',
      example:
        'transform_snowpark_batch([{"region": " us-east ", "amount": 100.25}, {"region": "US-EAST", "amount": 50}, {"region": "eu", "amount": 5}], 20) -> [{"region": "US-EAST", "total_amount": 150.25}]',
      fn: { py: 'transform_snowpark_batch', js: 'transformSnowparkBatch' },
      starter: {
        py: `def transform_snowpark_batch(rows, min_amount):
    # Filter valid rows (non-empty region, non-null amount >= min_amount),
    # uppercase/trim region, sum amounts rounded to 2 decimals, sort by region.
    pass
`,
        js: `function transformSnowparkBatch(rows, minAmount) {
  // Filter valid rows (non-empty region, non-null amount >= minAmount),
  // uppercase/trim region, sum amounts rounded to 2 decimals, sort by region.
  
}
`,
      },
      solution: {
        py: `def transform_snowpark_batch(rows, min_amount):
    totals = {}
    for row in rows:
        reg = row.get("region")
        amt = row.get("amount")
        if reg is None or amt is None:
            continue
        clean_reg = str(reg).strip().upper()
        if not clean_reg or amt < min_amount:
            continue
        totals[clean_reg] = totals.get(clean_reg, 0.0) + float(amt)
    return [
        {"region": region, "total_amount": round(totals[region], 2)}
        for region in sorted(totals.keys())
    ]
`,
        js: `function transformSnowparkBatch(rows, minAmount) {
  const totals = new Map();
  for (const row of rows) {
    if (row.region === null || row.region === undefined || row.amount === null || row.amount === undefined) {
      continue;
    }
    const cleanReg = String(row.region).trim().toUpperCase();
    if (!cleanReg || row.amount < minAmount) {
      continue;
    }
    totals.set(cleanReg, (totals.get(cleanReg) || 0) + Number(row.amount));
  }
  return Array.from(totals.keys())
    .sort()
    .map((region) => ({
      region,
      total_amount: Math.round(totals.get(region) * 100) / 100,
    }));
}
`,
      },
      tests: [
        {
          input: [
            [
              { region: ' us-east ', amount: 120.45 },
              { region: 'US-EAST', amount: 79.55 },
              { region: 'eu-west', amount: null },
              { region: 'apac', amount: 15.0 },
              { region: 'eu-west', amount: 60.123 },
            ],
            20,
          ],
          expected: [
            { region: 'EU-WEST', total_amount: 60.12 },
            { region: 'US-EAST', total_amount: 200 },
          ],
        },
        {
          input: [
            [
              { region: '   ', amount: 500 },
              { region: null, amount: 100 },
              { region: 'latam', amount: 50 },
              { region: 'EMEA', amount: 50.005 },
            ],
            50,
          ],
          expected: [
            { region: 'EMEA', total_amount: 50.01 },
            { region: 'LATAM', total_amount: 50 },
          ],
        },
        {
          input: [
            [
              { region: 'us', amount: 10 },
              { region: 'eu', amount: null },
            ],
            25,
          ],
          expected: [],
        },
      ],
    },
    miniQuiz: [
      {
        id: 'sf-10-q1',
        question:
          'When you chain `df.filter(...).with_column(...).group_by(...).agg(...)` in Snowpark Python, where does the computation execute?',
        options: [
          'Inside the local Python interpreter using Pandas',
          'Snowpark compiles the lazy DataFrame plan into SQL and executes it directly on the Snowflake Virtual Warehouse',
          'Inside Cloud Services metadata nodes',
          'Inside an AWS Lambda outside Snowflake',
        ],
        correctIndex: 1,
        explanation:
          'Snowpark DataFrames are lazy SQL query builders; until an action like `.collect()` or `.save_as_table()` runs, nothing executes, and the warehouse executes the compiled SQL pushdown.',
      },
      {
        id: 'sf-10-q2',
        question:
          'Why is calling `session.table("raw.events_10tb").to_pandas()` inside a Snowpark Stored Procedure an anti-pattern?',
        options: [
          'It pulls all 10 TB into the single-node Python sandbox memory, causing OOM crashes and zero MPP pushdown',
          'to_pandas() is deprecated in Snowpark',
          'Stored Procedures cannot return Pandas DataFrames',
          'to_pandas() drops all string columns',
        ],
        correctIndex: 0,
        explanation:
          'A Python Stored Procedure runs inside a single-node warehouse sandbox; always filter and aggregate with Snowpark DataFrames first, and only materialize small results if needed.',
      },
    ],
    lab: {
      slug: 'snowflake',
      lessonNumber: 10,
      chapterIntro:
        'Trace how Snowpark’s lazy DataFrame expressions translate Python pipelines into MPP SQL pushdown inside Snowflake.',
      flowTitle: 'Snowpark Lazy Pushdown & Stored Procedure Flow',
      flowStages: [
        {
          label: '1. Lazy DataFrame',
          detail: 'Builds an AST via .filter(), .with_column(), and .group_by() with zero data movement.',
          example: 'df.filter(F.col("amount") >= 20)',
        },
        {
          label: '2. SQL Compilation',
          detail: 'Action (.save_as_table() / .collect()) compiles the plan into optimized Snowflake SQL.',
          example: 'SELECT UPPER(TRIM(region)), SUM(amount) ...',
        },
        {
          label: '3. Stored Proc + Task',
          detail: 'Register as a Python Stored Procedure and schedule on a Task for automated runs.',
          example: 'CREATE PROCEDURE ... LANGUAGE PYTHON',
        },
      ],
      mistakeHunt: {
        prompt:
          'A Snowpark Stored Procedure takes 18 minutes and crashes with `MemoryError` on a MEDIUM warehouse. Spot the bottleneck:',
        badCode: `def run(session: Session) -> str:
    pdf = session.table("raw.orders_200m").to_pandas()
    agg = pdf[pdf["amount"] > 0].groupby("region")["amount"].sum()
    session.create_dataframe(agg.reset_index()).write.save_as_table("gold.region_rev")
    return "OK"`,
        options: [
          '`.to_pandas()` pulls 200M rows into single-node Python memory instead of pushing filter/groupby down to Snowpark SQL',
          'save_as_table() requires a LARGE warehouse',
          'Pandas groupby cannot sum float columns',
          'Python Stored Procedures cannot return strings',
        ],
        correctIndex: 0,
        fixCode: `def run(session: Session) -> str:
    df = session.table("raw.orders_200m")
    agg = df.filter(F.col("amount") > 0).group_by("region").agg(F.sum("amount").alias("amount"))
    agg.write.mode("overwrite").save_as_table("gold.region_rev")
    return "OK"`,
        explanation:
          'Keeping transformations in the Snowpark DataFrame API (`F.col`, `.group_by`, `.write.save_as_table`) executes completely in Snowflake’s distributed engine with zero Python memory serialization.',
      },
      tradeoff: {
        antiPattern:
          'Materializing raw tables with `.to_pandas()` or row-by-row Python UDF loops when built-in `snowflake.snowpark.functions` exist.',
        bestPractice:
          'Use Snowpark DataFrame pushdown for filtering, joins, and aggregations; reserve Python UDFs/Vectorized UDTFs strictly for custom ML scoring or libraries SQL lacks.',
        interviewAnswer:
          'Snowpark DataFrames build a lazy query plan that compiles to Snowflake SQL for distributed pushdown, while Stored Procedures package orchestration and unit-testable Python natively inside Snowflake.',
        productionTip:
          'Call `df.explain()` during local development to inspect the exact SQL query Snowflake will execute before deploying your Stored Procedure.',
      },
    },
  },

  11: {
    chapterIntro:
      'Snowflake enforces least-privilege governance through hierarchical RBAC (Access Roles rolled into Functional Roles), Dynamic Data Masking Policies for column PII, and Row Access Policies for multi-tenant isolation.',
    sqlPractice: {
      title: 'Simulate RBAC Row Access & Dynamic Data Masking',
      prompt:
        'Evaluate Snowflake’s Row Access Policy and Dynamic Data Masking for the active session role in `session_context`.\n\n1. Join `session_context` to `role_grants` on `active_role = role_name`.\n2. Filter `sales_fact` rows: keep a row only if `rg.is_admin = TRUE` OR there exists a matching row in `region_policy` with `rp.role_name = rg.role_name AND rp.allowed_region = sf.region`.\n3. Mask `customer_email`: return `sf.customer_email` when `rg.can_see_pii = TRUE`, else `\'***@\' || SPLIT_PART(sf.customer_email, \'@\', 2)`.\n\nReturn exact columns: `sale_id`, `region`, `masked_email`, `revenue`.\nOrder by `sale_id` ascending.',
      hint: 'Use EXISTS (SELECT 1 FROM "region_policy" rp WHERE rp.role_name = rg.role_name AND rp.allowed_region = sf.region) OR rg.is_admin.',
      dialectLabel: 'Snowflake SQL Lab (DuckDB)',
      orderMatters: true,
      starterSql: `-- Tables: session_context, role_grants, region_policy, sales_fact
-- Return: sale_id, region, masked_email, revenue
SELECT
  sf.sale_id,
  sf.region,
  sf.customer_email AS masked_email,
  sf.revenue
FROM "sales_fact" sf
CROSS JOIN "session_context" sc
JOIN "role_grants" rg ON sc.active_role = rg.role_name
ORDER BY sf.sale_id ASC;
`,
      solutionSql: `SELECT
  sf.sale_id,
  sf.region,
  CASE
    WHEN rg.can_see_pii THEN sf.customer_email
    ELSE '***@' || SPLIT_PART(sf.customer_email, '@', 2)
  END AS masked_email,
  sf.revenue
FROM "sales_fact" sf
CROSS JOIN "session_context" sc
JOIN "role_grants" rg
  ON sc.active_role = rg.role_name
WHERE rg.is_admin
   OR EXISTS (
     SELECT 1
     FROM "region_policy" rp
     WHERE rp.role_name = rg.role_name
       AND rp.allowed_region = sf.region
   )
ORDER BY sf.sale_id ASC;`,
      tests: [
        {
          name: 'Primary Sample',
          tables: [
            {
              name: 'session_context',
              columns: [{ name: 'active_role', type: 'VARCHAR' }],
              rows: [['ANALYST_EMEA']],
            },
            {
              name: 'role_grants',
              columns: [
                { name: 'role_name', type: 'VARCHAR' },
                { name: 'can_see_pii', type: 'BOOLEAN' },
                { name: 'is_admin', type: 'BOOLEAN' },
              ],
              rows: [
                ['ANALYST_EMEA', false, false],
                ['DATA_ADMIN', true, true],
              ],
            },
            {
              name: 'region_policy',
              columns: [
                { name: 'role_name', type: 'VARCHAR' },
                { name: 'allowed_region', type: 'VARCHAR' },
              ],
              rows: [
                ['ANALYST_EMEA', 'EMEA'],
                ['ANALYST_US', 'US'],
              ],
            },
            {
              name: 'sales_fact',
              columns: [
                { name: 'sale_id', type: 'INT' },
                { name: 'region', type: 'VARCHAR' },
                { name: 'customer_email', type: 'VARCHAR' },
                { name: 'revenue', type: 'DOUBLE' },
              ],
              rows: [
                [1, 'EMEA', 'alice@acme.io', 400.0],
                [2, 'US', 'bob@globex.com', 900.0],
                [3, 'EMEA', 'carol@initech.de', 250.5],
              ],
            },
          ],
          expectedColumns: ['sale_id', 'region', 'masked_email', 'revenue'],
          expectedRows: [
            [1, 'EMEA', '***@acme.io', 400],
            [3, 'EMEA', '***@initech.de', 250.5],
          ],
        },
        {
          name: 'Edge Cases & Ties',
          tables: [
            {
              name: 'session_context',
              columns: [{ name: 'active_role', type: 'VARCHAR' }],
              rows: [['DATA_ADMIN']],
            },
            {
              name: 'role_grants',
              columns: [
                { name: 'role_name', type: 'VARCHAR' },
                { name: 'can_see_pii', type: 'BOOLEAN' },
                { name: 'is_admin', type: 'BOOLEAN' },
              ],
              rows: [
                ['ANALYST_EMEA', false, false],
                ['DATA_ADMIN', true, true],
              ],
            },
            {
              name: 'region_policy',
              columns: [
                { name: 'role_name', type: 'VARCHAR' },
                { name: 'allowed_region', type: 'VARCHAR' },
              ],
              rows: [['ANALYST_EMEA', 'EMEA']],
            },
            {
              name: 'sales_fact',
              columns: [
                { name: 'sale_id', type: 'INT' },
                { name: 'region', type: 'VARCHAR' },
                { name: 'customer_email', type: 'VARCHAR' },
                { name: 'revenue', type: 'DOUBLE' },
              ],
              rows: [
                [10, 'APAC', 'kenji@kumo.jp', 1200.0],
                [11, 'US', 'maya@northstar.io', 850.0],
              ],
            },
          ],
          expectedColumns: ['sale_id', 'region', 'masked_email', 'revenue'],
          expectedRows: [
            [10, 'APAC', 'kenji@kumo.jp', 1200],
            [11, 'US', 'maya@northstar.io', 850],
          ],
        },
      ],
    },
    miniQuiz: [
      {
        id: 'sf-11-q1',
        question:
          'Why should Masking Policies be attached to Object Tags (Tag-Based Masking) rather than manually applied to individual columns?',
        options: [
          'Tag-based masking automatically protects any new column tagged as `PII` without altering policies column-by-column',
          'Column-level masking policies are deprecated',
          'Tags encrypt data with a separate KMS key',
          'Tag-based masking bypasses Virtual Warehouses',
        ],
        correctIndex: 0,
        explanation:
          'Attaching a masking policy to a governance tag (e.g., `security.pii_tag = \'EMAIL\'`) guarantees consistent protection across every new and existing table tagged with it.',
      },
      {
        id: 'sf-11-q2',
        question:
          'In Snowflake’s recommended RBAC hierarchy, what is the difference between an Access Role and a Functional Role?',
        options: [
          'Access Roles hold object privileges (SELECT/USAGE) and are granted to Functional Roles (BI_ANALYST, DATA_ENGINEER) assigned to users',
          'Functional Roles are system-defined and cannot be created by admins',
          'Access Roles are only for Row Access Policies',
          'Functional Roles bypass ACCOUNTADMIN checks',
        ],
        correctIndex: 0,
        explanation:
          'Separating Access Roles (schema/table privileges) from Functional Roles (job personas) keeps permissions modular and avoids granting table privileges directly to users.',
      },
    ],
    lab: {
      slug: 'snowflake',
      lessonNumber: 11,
      chapterIntro:
        'Trace how functional roles, Row Access Policies, and Dynamic Data Masking combine at query compile time without duplicating tables.',
      flowTitle: 'RBAC + Policy Evaluation at Query Time',
      flowStages: [
        {
          label: '1. Role Hierarchy',
          detail: 'User activates a Functional Role inheriting scoped Access Roles.',
          example: 'ROLE_ANALYST -> AR_GOLD_READ',
        },
        {
          label: '2. Row Access Policy',
          detail: 'Injects an automatic row filter predicate based on CURRENT_ROLE() or mapping table.',
          example: 'IS_ROLE_IN_SESSION(\'EMEA_ANALYST\')',
        },
        {
          label: '3. Dynamic Masking',
          detail: 'Rewrites PII columns at projection time while keeping joins/aggregations intact.',
          example: 'MASK_EMAIL -> ***@acme.io',
        },
      ],
      mistakeHunt: {
        prompt:
          'An analyst was granted `ROLE_FINANCE_ADMIN` through role inheritance, yet this masking policy still masks emails for them when `USE ROLE ANALYST_ROLE` is active—or fails when checking a parent role. What is the subtle difference between `CURRENT_ROLE()` and `IS_ROLE_IN_SESSION()`?',
        badCode: `CREATE OR REPLACE MASKING POLICY gov.mask_email AS (val STRING)
RETURNS STRING ->
  CASE
    WHEN CURRENT_ROLE() IN ('PII_VIEWER') THEN val
    ELSE '***'
  END;`,
        options: [
          '`CURRENT_ROLE()` checks only the exact active role; `IS_ROLE_IN_SESSION(\'PII_VIEWER\')` honors inherited child roles in the hierarchy',
          '`CURRENT_ROLE()` is case-insensitive and matches every role',
          'Masking policies cannot call CURRENT_ROLE()',
          'ELSE \'***\' must be NULL',
        ],
        correctIndex: 0,
        fixCode: `CREATE OR REPLACE MASKING POLICY gov.mask_email AS (val STRING)
RETURNS STRING ->
  CASE
    WHEN IS_ROLE_IN_SESSION('PII_VIEWER') THEN val
    ELSE REGEXP_REPLACE(val, '^[^@]+', '***')
  END;`,
        explanation:
          '`CURRENT_ROLE()` matches only the top-level active role. Using `IS_ROLE_IN_SESSION()` respects role inheritance so functional roles granted `PII_VIEWER` automatically unmask.',
      },
      tradeoff: {
        antiPattern:
          'Creating separate physical copies of a `customers` table (`customers_masked`, `customers_eu`, `customers_us`) for different teams.',
        bestPractice:
          'Maintain one single source of truth protected by Tag-Based Dynamic Data Masking and a mapping-table Row Access Policy.',
        interviewAnswer:
          'Combine Access->Functional RBAC with Tag-Based Masking Policies (using `IS_ROLE_IN_SESSION`) and Row Access Policies backed by an entitlement mapping table so one table safely serves every tenant and clearance level.',
        productionTip:
          'Grant `APPLY MASKING POLICY` and `APPLY ROW ACCESS POLICY` only to a dedicated `GOVERNANCE_ADMIN` role—never to pipeline ETL roles that own the tables.',
      },
    },
  },

  12: {
    chapterIntro:
      'Snowflake FinOps combines proactive guardrails—Resource Monitors and `STATEMENT_TIMEOUT_IN_SECONDS`—with `QUERY_TAG` chargeback attribution across `ACCOUNT_USAGE` views so no team’s runaway query blows the monthly budget.',
    sqlPractice: {
      title: 'Audit Resource Monitor Burn & Top Cost-Consuming Team',
      prompt:
        'Combine `resource_monitors`, `warehouse_metering`, and `query_tag_attribution` to report each warehouse’s budget health and top credit-burning team.\n\nFor each warehouse in `resource_monitors`:\n- `monitor_name`\n- `warehouse_name`\n- `burn_pct`: `ROUND(wm.credits_used * 100.0 / rm.monthly_quota_credits, 2)`\n- `projected_monthly_credits`: `ROUND(wm.credits_used * CAST(rm.days_in_month AS DOUBLE) / CAST(rm.days_elapsed AS DOUBLE), 2)`\n- `monitor_status`: `\'SUSPEND_TRIGGERED\'` if `wm.credits_used >= rm.monthly_quota_credits`, else `\'NOTIFY_WARNING\'` if `wm.credits_used >= rm.monthly_quota_credits * 0.75`, else `\'WITHIN_BUDGET\'`\n- `top_team`: the `team_name` with the highest `SUM(attributed_credits)` on that warehouse (break ties alphabetically ascending; return `\'UNATTRIBUTED\'` if no rows exist in `query_tag_attribution`)\n\nOrder by `burn_pct` descending, then `warehouse_name` ascending.',
      hint: 'Aggregate query_tag_attribution by (warehouse_name, team_name) and use ROW_NUMBER() OVER (PARTITION BY warehouse_name ORDER BY SUM(attributed_credits) DESC, team_name ASC) = 1.',
      dialectLabel: 'Snowflake SQL Lab (DuckDB)',
      orderMatters: true,
      starterSql: `-- Tables: resource_monitors, warehouse_metering, query_tag_attribution
-- Return: monitor_name, warehouse_name, burn_pct, projected_monthly_credits, monitor_status, top_team
WITH team_ranked AS (
  SELECT
    warehouse_name,
    team_name,
    SUM(attributed_credits) AS team_credits,
    ROW_NUMBER() OVER (
      PARTITION BY warehouse_name
      ORDER BY SUM(attributed_credits) DESC, team_name ASC
    ) AS rn
  FROM "query_tag_attribution"
  GROUP BY warehouse_name, team_name
)
SELECT
  rm.monitor_name,
  rm.warehouse_name
FROM "resource_monitors" rm
JOIN "warehouse_metering" wm ON rm.warehouse_name = wm.warehouse_name
LEFT JOIN team_ranked tr ON rm.warehouse_name = tr.warehouse_name AND tr.rn = 1
ORDER BY rm.warehouse_name;
`,
      solutionSql: `WITH team_ranked AS (
  SELECT
    warehouse_name,
    team_name,
    SUM(attributed_credits) AS team_credits,
    ROW_NUMBER() OVER (
      PARTITION BY warehouse_name
      ORDER BY SUM(attributed_credits) DESC, team_name ASC
    ) AS rn
  FROM "query_tag_attribution"
  GROUP BY warehouse_name, team_name
)
SELECT
  rm.monitor_name,
  rm.warehouse_name,
  ROUND(wm.credits_used * 100.0 / rm.monthly_quota_credits, 2) AS burn_pct,
  ROUND(wm.credits_used * CAST(rm.days_in_month AS DOUBLE) / CAST(rm.days_elapsed AS DOUBLE), 2) AS projected_monthly_credits,
  CASE
    WHEN wm.credits_used >= rm.monthly_quota_credits THEN 'SUSPEND_TRIGGERED'
    WHEN wm.credits_used >= rm.monthly_quota_credits * 0.75 THEN 'NOTIFY_WARNING'
    ELSE 'WITHIN_BUDGET'
  END AS monitor_status,
  COALESCE(tr.team_name, 'UNATTRIBUTED') AS top_team
FROM "resource_monitors" rm
JOIN "warehouse_metering" wm
  ON rm.warehouse_name = wm.warehouse_name
LEFT JOIN team_ranked tr
  ON rm.warehouse_name = tr.warehouse_name
 AND tr.rn = 1
ORDER BY burn_pct DESC, rm.warehouse_name ASC;`,
      tests: [
        {
          name: 'Primary Sample',
          tables: [
            {
              name: 'resource_monitors',
              columns: [
                { name: 'monitor_name', type: 'VARCHAR' },
                { name: 'warehouse_name', type: 'VARCHAR' },
                { name: 'monthly_quota_credits', type: 'DOUBLE' },
                { name: 'days_elapsed', type: 'INT' },
                { name: 'days_in_month', type: 'INT' },
              ],
              rows: [
                ['RM_BI', 'BI_WH', 200.0, 15, 30],
                ['RM_ETL', 'ETL_WH', 500.0, 15, 30],
                ['RM_ML', 'ML_WH', 100.0, 15, 30],
              ],
            },
            {
              name: 'warehouse_metering',
              columns: [
                { name: 'warehouse_name', type: 'VARCHAR' },
                { name: 'credits_used', type: 'DOUBLE' },
              ],
              rows: [
                ['BI_WH', 160.0],
                ['ETL_WH', 220.0],
                ['ML_WH', 105.0],
              ],
            },
            {
              name: 'query_tag_attribution',
              columns: [
                { name: 'warehouse_name', type: 'VARCHAR' },
                { name: 'team_name', type: 'VARCHAR' },
                { name: 'query_tag', type: 'VARCHAR' },
                { name: 'attributed_credits', type: 'DOUBLE' },
              ],
              rows: [
                ['BI_WH', 'GROWTH', 'looker_exec', 110.0],
                ['BI_WH', 'FINANCE', 'dbt_close', 50.0],
                ['ETL_WH', 'CORE_DATA', 'dbt_nightly', 140.0],
                ['ETL_WH', 'CORE_DATA', 'airbyte_sync', 80.0],
              ],
            },
          ],
          expectedColumns: [
            'monitor_name',
            'warehouse_name',
            'burn_pct',
            'projected_monthly_credits',
            'monitor_status',
            'top_team',
          ],
          expectedRows: [
            ['RM_ML', 'ML_WH', 105, 210, 'SUSPEND_TRIGGERED', 'UNATTRIBUTED'],
            ['RM_BI', 'BI_WH', 80, 320, 'NOTIFY_WARNING', 'GROWTH'],
            ['RM_ETL', 'ETL_WH', 44, 440, 'WITHIN_BUDGET', 'CORE_DATA'],
          ],
        },
        {
          name: 'Edge Cases & Ties',
          tables: [
            {
              name: 'resource_monitors',
              columns: [
                { name: 'monitor_name', type: 'VARCHAR' },
                { name: 'warehouse_name', type: 'VARCHAR' },
                { name: 'monthly_quota_credits', type: 'DOUBLE' },
                { name: 'days_elapsed', type: 'INT' },
                { name: 'days_in_month', type: 'INT' },
              ],
              rows: [
                ['RM_A', 'ALPHA_WH', 100.0, 10, 30],
                ['RM_B', 'BETA_WH', 100.0, 10, 30],
              ],
            },
            {
              name: 'warehouse_metering',
              columns: [
                { name: 'warehouse_name', type: 'VARCHAR' },
                { name: 'credits_used', type: 'DOUBLE' },
              ],
              rows: [
                ['ALPHA_WH', 75.0],
                ['BETA_WH', 75.0],
              ],
            },
            {
              name: 'query_tag_attribution',
              columns: [
                { name: 'warehouse_name', type: 'VARCHAR' },
                { name: 'team_name', type: 'VARCHAR' },
                { name: 'query_tag', type: 'VARCHAR' },
                { name: 'attributed_credits', type: 'DOUBLE' },
              ],
              rows: [
                ['ALPHA_WH', 'ZETA_TEAM', 'tag1', 37.5],
                ['ALPHA_WH', 'ALPHA_TEAM', 'tag2', 37.5],
                ['BETA_WH', 'OPS_TEAM', 'tag3', 75.0],
              ],
            },
          ],
          expectedColumns: [
            'monitor_name',
            'warehouse_name',
            'burn_pct',
            'projected_monthly_credits',
            'monitor_status',
            'top_team',
          ],
          expectedRows: [
            ['RM_A', 'ALPHA_WH', 75, 225, 'NOTIFY_WARNING', 'ALPHA_TEAM'],
            ['RM_B', 'BETA_WH', 75, 225, 'NOTIFY_WARNING', 'OPS_TEAM'],
          ],
        },
      ],
    },
    miniQuiz: [
      {
        id: 'sf-12-q1',
        question:
          'What is the difference between `SUSPEND` and `SUSPEND_IMMEDIATE` on a Snowflake Resource Monitor?',
        options: [
          'SUSPEND lets currently running queries finish before suspending the warehouse; SUSPEND_IMMEDIATE cancels running queries right away',
          'SUSPEND deletes the warehouse permanently',
          'SUSPEND_IMMEDIATE only sends a Slack alert',
          'Both behave identically once 100% quota is reached',
        ],
        correctIndex: 0,
        explanation:
          'Use `NOTIFY` at 75%, `SUSPEND` at 100% (gracefully finishes in-flight jobs), and `SUSPEND_IMMEDIATE` at 110% to hard-stop runaway loops.',
      },
      {
        id: 'sf-12-q2',
        question:
          'Why should every dbt project, Airflow DAG, and BI tool set `QUERY_TAG` on its Snowflake session?',
        options: [
          'QUERY_TAG enables Result Cache sharing across roles',
          'It allows `ACCOUNT_USAGE.QUERY_HISTORY` to attribute warehouse compute spend down to exact teams, models, and dashboards',
          'Without QUERY_TAG, Resource Monitors cannot suspend warehouses',
          'QUERY_TAG reduces Cloud Services credits by 10%',
        ],
        correctIndex: 1,
        explanation:
          'Virtual Warehouses bill at the warehouse level; `QUERY_TAG` bridges `QUERY_HISTORY` and `WAREHOUSE_METERING_HISTORY` so FinOps can allocate spend by team or pipeline.',
      },
    ],
    lab: {
      slug: 'snowflake',
      lessonNumber: 12,
      chapterIntro:
        'Wire proactive Resource Monitors and session timeouts together with `QUERY_TAG` attribution in `ACCOUNT_USAGE`.',
      flowTitle: 'Snowflake FinOps Guardrails & Chargeback Loop',
      flowStages: [
        {
          label: '1. Session Guardrails',
          detail: 'Set QUERY_TAG and STATEMENT_TIMEOUT_IN_SECONDS per role/warehouse.',
          example: 'STATEMENT_TIMEOUT_IN_SECONDS = 1800',
        },
        {
          label: '2. Resource Monitors',
          detail: 'Enforce 75% NOTIFY, 100% SUSPEND, and 110% SUSPEND_IMMEDIATE quotas.',
          example: 'CREATE RESOURCE MONITOR rm_bi WITH CREDIT_QUOTA = 200',
        },
        {
          label: '3. ACCOUNT_USAGE Audit',
          detail: 'Join QUERY_HISTORY and WAREHOUSE_METERING_HISTORY weekly for team chargebacks.',
          example: 'Group by QUERY_TAG & WAREHOUSE_NAME',
        },
      ],
      mistakeHunt: {
        prompt:
          'An unindexed cross-join submitted by an ad-hoc analyst ran for 48 hours over a holiday weekend on `ADHOC_LARGE_WH`, burning 1,500 credits. Which parameter prevents single runaway queries?',
        badCode: `CREATE WAREHOUSE adhoc_large_wh
  WAREHOUSE_SIZE = 'LARGE'
  AUTO_SUSPEND = 60;`,
        options: [
          'Set `STATEMENT_TIMEOUT_IN_SECONDS` (e.g., `1800` for 30 minutes) on the warehouse or analyst user/role, plus a Resource Monitor',
          'Lower `AUTO_SUSPEND` to 5 seconds (which only fires when idle, not while a query is running)',
          'Set `SCALING_POLICY = ECONOMY`',
          'Enable `AUTO_RESUME = FALSE`',
        ],
        correctIndex: 0,
        fixCode: `ALTER WAREHOUSE adhoc_large_wh SET
  AUTO_SUSPEND = 60
  STATEMENT_TIMEOUT_IN_SECONDS = 1800;`,
        explanation:
          '`AUTO_SUSPEND` does not stop an actively executing query! Default `STATEMENT_TIMEOUT_IN_SECONDS` is 172,800 seconds (48 hours), so always lower it on ad-hoc and BI warehouses.',
      },
      tradeoff: {
        antiPattern:
          'Leaving `STATEMENT_TIMEOUT_IN_SECONDS` at its 48-hour default and running with no Resource Monitors on dev/ad-hoc warehouses.',
        bestPractice:
          'Enforce `STATEMENT_TIMEOUT_IN_SECONDS = 1800`, `AUTO_SUSPEND = 60`, tiered Resource Monitors (`75% NOTIFY / 100% SUSPEND / 110% SUSPEND_IMMEDIATE`), and mandatory `QUERY_TAG` conventions.',
        interviewAnswer:
          'Snowflake FinOps relies on three pillars: workload isolation per warehouse, hard ceilings (`Resource Monitors` + `STATEMENT_TIMEOUT_IN_SECONDS`), and `QUERY_TAG` attribution over `ACCOUNT_USAGE` views.',
        productionTip:
          'Remember that Cloud Services compute is free up to 10% of daily warehouse compute—if `CREDITS_USED_CLOUD_SERVICES` exceeds 10%, audit tiny high-frequency metadata queries or `SHOW`/`INFORMATION_SCHEMA` polling.',
      },
    },
  },
};
