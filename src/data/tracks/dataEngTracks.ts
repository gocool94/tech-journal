import { buildTrack, type LearnTopic } from '../sharedPractices';

export const dataEngTracks: LearnTopic[] = [
  buildTrack({
    slug: 'sql',
    domain: 'Data Engineering',
    title: 'SQL Mastery (Basic to Advanced)',
    level: 'Beginner',
    blurb:
      'Go from core SQL execution order and joins to window functions, execution plans, and production analytical patterns.',
    outcomes: [
      'Write bug-free queries grounded in SQL logical execution order',
      'Master joins, CTEs, and window functions for analytical problems',
      'Read query plans, leverage partition pruning, and solve deduplication & SCD patterns',
    ],
    episodes: [
      {
        title: 'SQL Execution Order: Why WHERE Fails on Aliases',
        stage: '1. Foundations',
        duration: '15 min',
        summary:
          'Understand the true logical execution order (`FROM -> WHERE -> GROUP BY -> HAVING -> SELECT -> ORDER BY`) so filtering and aliasing never surprise you.',
        keyPoints: [
          '`FROM` and `JOIN` resolve before `WHERE`, so `SELECT` aliases are unavailable in `WHERE`',
          'Filter early in `WHERE` to shrink intermediate row sets before grouping',
          'Use `ORDER BY` and `LIMIT` at the end for deterministic top-N results',
        ],
        snippetLabel: 'Logical Execution Order Query',
        code: `SELECT customer_id, SUM(amount) AS total_spend
FROM orders
WHERE status = 'completed'
GROUP BY customer_id
ORDER BY total_spend DESC
LIMIT 10;`,
        practiceKey: 'cleanRows',
      },
      {
        title: 'GROUP BY, HAVING & NULL-Safe Aggregations',
        stage: '1. Foundations',
        duration: '17 min',
        summary:
          'Aggregate metrics accurately while avoiding common traps with `COUNT(*)`, `COUNT(col)`, `NULL` propagation, and `HAVING` filters.',
        keyPoints: [
          '`COUNT(*)` counts all rows while `COUNT(col)` skips `NULL` values',
          '`WHERE` filters individual rows before grouping; `HAVING` filters aggregated groups',
          'Use `COALESCE(col, 0)` when missing metrics should contribute zero',
        ],
        snippetLabel: 'GROUP BY with HAVING',
        code: `SELECT department,
       COUNT(*) AS total_staff,
       COUNT(bonus) AS bonus_recipients,
       AVG(COALESCE(bonus, 0)) AS avg_bonus
FROM employees
WHERE active = TRUE
GROUP BY department
HAVING COUNT(*) >= 5;`,
        practiceKey: 'batchSum',
      },
      {
        title: 'Mastering Joins: INNER, LEFT, FULL & Anti-Joins',
        stage: '1. Foundations',
        duration: '20 min',
        summary:
          'Combine normalized tables safely, spot unintentional many-to-many fan-out, and find missing records with anti-joins.',
        keyPoints: [
          '`LEFT JOIN` filter conditions on the right table belong in `ON`, not `WHERE`',
          'Use `LEFT JOIN ... WHERE right.key IS NULL` or `NOT EXISTS` for anti-joins',
          'Validate join key uniqueness to prevent inflated revenue sums',
        ],
        snippetLabel: 'Left Anti-Join Pattern',
        code: `SELECT c.customer_id, c.email
FROM customers c
LEFT JOIN orders o
  ON c.customer_id = o.customer_id
  AND o.order_date >= '2026-01-01'
WHERE o.order_id IS NULL;`,
        practiceKey: 'dedupe',
      },
      {
        title: 'NULL Semantics, CASE WHEN & Conditional Aggregation',
        stage: '1. Foundations',
        duration: '16 min',
        summary:
          'Handle three-valued logic (`TRUE`, `FALSE`, `UNKNOWN`) cleanly and build pivot-style metrics with `CASE WHEN` inside aggregates.',
        keyPoints: [
          'Always test missing values with `IS NULL` / `IS NOT NULL`, never `= NULL`',
          'Combine `SUM(CASE WHEN ... THEN 1 ELSE 0 END)` or `FILTER (WHERE ...)` for multi-metric KPIs',
          'Use `NULLIF(denominator, 0)` to guard against division-by-zero errors',
        ],
        snippetLabel: 'Conditional Aggregation & Safe Division',
        code: `SELECT order_date,
       COUNT(*) AS total_orders,
       SUM(CASE WHEN status = 'refunded' THEN 1 ELSE 0 END) AS refunds,
       ROUND(100.0 * SUM(CASE WHEN status = 'refunded' THEN 1 ELSE 0 END)
             / NULLIF(COUNT(*), 0), 2) AS refund_pct
FROM orders
GROUP BY order_date;`,
        practiceKey: 'normalizeEmails',
      },
      {
        title: 'CTEs & Recursive CTEs for Hierarchies & Date Spines',
        stage: '2. Intermediate',
        duration: '21 min',
        summary:
          'Refactor nested subqueries into readable Common Table Expressions and generate calendar spines or org-chart hierarchies recursively.',
        keyPoints: [
          'Chain single-purpose CTEs to make multi-step transformations easy to debug',
          'Recursive CTEs combine an anchor member with a `UNION ALL` recursive step',
          'Always include a termination condition or depth guard in recursive queries',
        ],
        snippetLabel: 'Recursive Org Hierarchy',
        code: `WITH RECURSIVE org_tree AS (
  SELECT employee_id, manager_id, name, 1 AS level
  FROM employees
  WHERE manager_id IS NULL
  UNION ALL
  SELECT e.employee_id, e.manager_id, e.name, t.level + 1
  FROM employees e
  JOIN org_tree t ON e.manager_id = t.employee_id
  WHERE t.level < 10
)
SELECT * FROM org_tree;`,
        practiceKey: 'cleanRows',
      },
      {
        title: 'Window Functions I: ROW_NUMBER, RANK & DENSE_RANK',
        stage: '2. Intermediate',
        duration: '22 min',
        summary:
          'Compute rankings and deduplicate event streams without collapsing rows using `OVER (PARTITION BY ... ORDER BY ...)`.',
        keyPoints: [
          '`ROW_NUMBER()` assigns unique sequential integers even when values tie',
          '`RANK()` leaves gaps after ties; `DENSE_RANK()` keeps rank numbers consecutive',
          'Add a deterministic tie-breaker column in `ORDER BY` for reproducible pipelines',
        ],
        snippetLabel: 'Top-N Per Category',
        code: `WITH ranked_products AS (
  SELECT category, product_id, revenue,
         DENSE_RANK() OVER (
           PARTITION BY category
           ORDER BY revenue DESC, product_id ASC
         ) AS rnk
  FROM product_sales
)
SELECT category, product_id, revenue
FROM ranked_products
WHERE rnk <= 3;`,
        practiceKey: 'topRank',
      },
      {
        title: 'Window Functions II: LAG, LEAD & Rolling Frames',
        stage: '2. Intermediate',
        duration: '24 min',
        summary:
          'Calculate day-over-day deltas, running totals, and 7-day moving averages with explicit `ROWS BETWEEN` window frames.',
        keyPoints: [
          '`LAG()` and `LEAD()` compare the current row against prior or upcoming rows',
          'Prefer `ROWS BETWEEN 6 PRECEDING AND CURRENT ROW` for exact row-count windows',
          'Remember default `RANGE BETWEEN` frames behave differently when ties exist',
        ],
        snippetLabel: '7-Day Moving Average & MoM Delta',
        code: `SELECT metric_date,
       revenue,
       LAG(revenue) OVER (ORDER BY metric_date) AS prev_day_rev,
       AVG(revenue) OVER (
         ORDER BY metric_date
         ROWS BETWEEN 6 PRECEDING AND CURRENT ROW
       ) AS rolling_7d_avg
FROM daily_revenue;`,
        practiceKey: 'movingWindow',
      },
      {
        title: 'Correlated Subqueries, EXISTS & Set Operations',
        stage: '2. Intermediate',
        duration: '18 min',
        summary:
          'Know when `EXISTS` outperforms `IN`, and combine datasets cleanly with `UNION ALL`, `INTERSECT`, and `EXCEPT`.',
        keyPoints: [
          '`UNION ALL` avoids expensive sort/dedupe passes when duplicates are acceptable or impossible',
          '`NOT EXISTS` handles `NULL`s safely whereas `NOT IN` returns empty sets if any `NULL` exists',
          'Use `EXCEPT` in QA scripts to diff staging vs production table outputs',
        ],
        snippetLabel: 'NULL-Safe NOT EXISTS',
        code: `SELECT u.user_id, u.email
FROM users u
WHERE NOT EXISTS (
  SELECT 1
  FROM blocked_users b
  WHERE b.user_id = u.user_id
);`,
        practiceKey: 'dedupe',
      },
      {
        title: 'JSON, Arrays & Semi-Structured SQL Patterns',
        stage: '3. Advanced & Production',
        duration: '20 min',
        summary:
          'Extract nested attributes, unnest arrays into rows, and pivot event payloads directly inside modern analytical SQL engines.',
        keyPoints: [
          'Use native JSON operators (`->`, `->>`, `JSON_VALUE`) instead of fragile regex parsing',
          'Unnest array fields with `UNNEST` or `LATERAL FLATTEN` before joining dimension tables',
          'Cast extracted JSON fields explicitly to typed columns in Silver/Gold models',
        ],
        snippetLabel: 'Unnesting Event Payloads',
        code: `SELECT e.event_id,
       e.payload->>'source' AS source,
       item->>'sku' AS sku,
       (item->>'qty')::INT AS qty
FROM raw_events e,
     JSONB_ARRAY_ELEMENTS(e.payload->'items') AS item;`,
        practiceKey: 'normalizeEmails',
      },
      {
        title: 'Reading EXPLAIN ANALYZE & Indexing Strategies',
        stage: '3. Advanced & Production',
        duration: '23 min',
        summary:
          'Diagnose slow OLTP and analytical queries by reading execution plans, spotting sequential scans, and designing composite indexes.',
        keyPoints: [
          'Look for `Seq Scan` on large tables, high actual vs estimated rows, and disk spills',
          'Composite B-tree indexes follow the leftmost prefix rule (`(tenant_id, created_at)`)',
          'Covering indexes (`INCLUDE`) satisfy queries via index-only scans',
        ],
        snippetLabel: 'Inspecting Query Plan & Composite Index',
        code: `CREATE INDEX CONCURRENTLY idx_orders_tenant_date
ON orders (tenant_id, created_at DESC)
INCLUDE (total_amount);

EXPLAIN (ANALYZE, BUFFERS)
SELECT order_id, total_amount
FROM orders
WHERE tenant_id = 42 AND created_at >= NOW() - INTERVAL '7 days';`,
        practiceKey: 'validatePort',
      },
      {
        title: 'Partition Pruning & Sargable Queries at Scale',
        stage: '3. Advanced & Production',
        duration: '19 min',
        summary:
          'Cut warehouse scan costs dramatically by writing sargable predicates that trigger partition pruning and micro-partition skipping.',
        keyPoints: [
          'Never wrap partitioned or indexed columns in functions like `DATE(created_at) = ...`',
          'Write half-open range predicates (`>= start AND < end`) for timestamps',
          'Project only required columns in columnar engines like Parquet, Snowflake, or BigQuery',
        ],
        snippetLabel: 'Sargable Partition-Pruning Filter',
        code: `-- Triggers partition pruning on created_at
SELECT customer_id, SUM(amount) AS monthly_spend
FROM fact_orders
WHERE created_at >= TIMESTAMP '2026-11-01 00:00:00'
  AND created_at <  TIMESTAMP '2026-12-01 00:00:00'
GROUP BY customer_id;`,
        practiceKey: 'batchSum',
      },
      {
        title: 'Production SQL: Deduplication & Gaps-and-Islands',
        stage: '3. Advanced & Production',
        duration: '25 min',
        summary:
          'Solve classic data engineering SQL challenges: latest-record deduplication with `QUALIFY`, sessionization, and consecutive streak detection.',
        keyPoints: [
          'Deduplicate CDC feeds by partitioning on primary key and ordering by `updated_at DESC`',
          'Detect consecutive date streaks using `date - ROW_NUMBER() OVER (...)` grouping',
          'Use `QUALIFY` (where supported) to keep window filter queries concise',
        ],
        snippetLabel: 'Consecutive Active Day Streaks',
        code: `WITH grouped AS (
  SELECT user_id,
         login_date,
         login_date - (ROW_NUMBER() OVER (
           PARTITION BY user_id ORDER BY login_date
         ) * INTERVAL '1 day') AS island_key
  FROM daily_user_logins
)
SELECT user_id,
       MIN(login_date) AS streak_start,
       MAX(login_date) AS streak_end,
       COUNT(*) AS streak_days
FROM grouped
GROUP BY user_id, island_key;`,
        practiceKey: 'topRank',
      },
    ],
  }),

  buildTrack({
    slug: 'data-engineering',
    domain: 'Data Engineering',
    title: 'Data Engineering Foundations',
    level: 'Intermediate',
    blurb:
      'Build the mental models behind modern data platforms: storage formats, dimensional modeling, CDC, idempotency, and data contracts.',
    outcomes: [
      'Choose the right file formats, storage tiers, and batch vs streaming architecture',
      'Model star schemas, SCD Type 2 tables, and Medallion Lakehouse layers',
      'Design idempotent, observable, contract-backed production pipelines',
    ],
    episodes: [
      {
        title: 'OLTP vs OLAP & The Modern Data Stack Map',
        stage: '1. Foundations',
        duration: '16 min',
        summary:
          'Understand why transactional row stores fail at analytics and how ingestion, storage, compute, and orchestration fit together.',
        keyPoints: [
          'OLTP optimizes single-row writes via row storage; OLAP optimizes scans via columnar storage',
          'Separate storage from compute to scale ingestion and BI queries independently',
          'Every pipeline balances latency, cost, and data reliability',
        ],
        snippetLabel: 'Row vs Columnar Scan Comparison',
        code: `-- Analytical warehouse query touches only 2 columns
SELECT region, SUM(net_revenue) AS revenue
FROM warehouse.fact_orders
WHERE order_year = 2026
GROUP BY region;`,
        practiceKey: 'batchSum',
      },
      {
        title: 'Batch vs Streaming: Lambda, Kappa & Micro-Batch',
        stage: '1. Foundations',
        duration: '18 min',
        summary:
          'Compare scheduled batch, micro-batch, and continuous streaming architectures so you do not over-engineer latency requirements.',
        keyPoints: [
          'Start with batch or micro-batch unless sub-minute SLAs generate real business value',
          'Kappa architecture treats the append-only log as the single source of truth',
          'Late-arriving events require event-time watermarks, not processing-time clocks',
        ],
        snippetLabel: 'Event-Time vs Processing-Time Check',
        code: `def classify_lateness(event_ts: int, watermark_ts: int) -> str:
    if event_ts < watermark_ts:
        return "late_event_route_to_backfill"
    return "on_time_process"`,
        practiceKey: 'validatePort',
      },
      {
        title: 'File Formats Deep Dive: CSV vs JSON vs Parquet vs Avro',
        stage: '1. Foundations',
        duration: '19 min',
        summary:
          'See how Parquet row groups, dictionary encoding, and min/max column statistics shrink storage by 5x–10x and speed up queries.',
        keyPoints: [
          'Use Avro or Protobuf for compact row-oriented streaming messages with schemas',
          'Use Parquet for analytical lakehouse storage with column pruning and predicate pushdown',
          'Avoid CSV in production pipelines due to missing types and escaping bugs',
        ],
        snippetLabel: 'Writing Partitioned Zstd Parquet',
        code: `import pyarrow.parquet as pq

pq.write_to_dataset(
    table,
    root_path="s3://data-lake/silver/orders",
    partition_cols=["order_date"],
    compression="zstd",
) `,
        practiceKey: 'cleanRows',
      },
      {
        title: 'Dimensional Modeling: Star Schema vs OBT',
        stage: '1. Foundations',
        duration: '22 min',
        summary:
          'Design clean fact and dimension tables using Kimball principles and know when wide One-Big-Table (OBT) marts make sense.',
        keyPoints: [
          'Declare the exact grain of every fact table before adding foreign keys or metrics',
          'Conformed dimensions ensure Finance and Product teams calculate KPIs identically',
          'OBT marts reduce joins for BI tools when storage is cheap and schemas are stable',
        ],
        snippetLabel: 'Fact & Dimension Star Join',
        code: `SELECT d.calendar_month,
       p.category,
       SUM(f.quantity * f.unit_price) AS gross_sales
FROM fact_order_items f
JOIN dim_date d ON f.date_key = d.date_key
JOIN dim_product p ON f.product_key = p.product_key
GROUP BY 1, 2;`,
        practiceKey: 'batchSum',
      },
      {
        title: 'Slowly Changing Dimensions (SCD Types 1, 2 & 3)',
        stage: '2. Intermediate',
        duration: '21 min',
        summary:
          'Track historical attribute changes like customer tier or shipping address using SCD Type 2 effective dates and surrogate keys.',
        keyPoints: [
          'SCD Type 1 overwrites history; SCD Type 2 preserves full point-in-time versions',
          'Always maintain `valid_from`, `valid_to`, and `is_current` on Type 2 dimensions',
          'Join historical facts to Type 2 dimensions using `event_ts BETWEEN valid_from AND valid_to`',
        ],
        snippetLabel: 'SCD Type 2 Point-in-Time Lookup',
        code: `SELECT o.order_id, o.order_ts, c.customer_tier
FROM fact_orders o
JOIN dim_customer_scd2 c
  ON o.customer_id = c.customer_id
 AND o.order_ts >= c.valid_from
 AND o.order_ts <  COALESCE(c.valid_to, TIMESTAMP '9999-12-31');`,
        practiceKey: 'dedupe',
      },
      {
        title: 'Medallion Architecture: Bronze, Silver & Gold Layers',
        stage: '2. Intermediate',
        duration: '17 min',
        summary:
          'Structure your lakehouse cleanly so raw ingestion stays replayable while Silver cleans schemas and Gold serves business KPIs.',
        keyPoints: [
          'Bronze stores raw, append-only data with ingestion timestamps for full replayability',
          'Silver enforces schemas, deduplicates events, and standardizes keys and timezones',
          'Gold models business aggregates and domain-ready tables with strict SLAs',
        ],
        snippetLabel: 'Medallion Layer Pipeline Naming',
        code: `-- Bronze -> Silver -> Gold flow
-- bronze.raw_stripe_charges  (append-only JSON)
-- silver.stripe_charges      (typed, deduped, UTC)
-- gold.daily_net_revenue     (aggregated KPI table)`,
        practiceKey: 'normalizeEmails',
      },
      {
        title: 'Idempotency, Backfills & Safe Pipeline Re-Runs',
        stage: '2. Intermediate',
        duration: '20 min',
        summary:
          'Ensure running a pipeline twice for the same date partition never creates duplicate rows or corrupted metrics.',
        keyPoints: [
          'Replace blind `INSERT INTO` with partition overwrite or `MERGE INTO` upserts',
          'Parameterize runs by logical `execution_date` rather than `datetime.now()`',
          'Test backfills over multi-day ranges in staging before touching production',
        ],
        snippetLabel: 'Idempotent Partition Replace',
        code: `DELETE FROM silver.daily_events
WHERE event_date = :run_date;

INSERT INTO silver.daily_events
SELECT * FROM staging.events_deduped
WHERE event_date = :run_date;`,
        practiceKey: 'dedupe',
      },
      {
        title: 'Incremental Loads, Watermarks & CDC Patterns',
        stage: '2. Intermediate',
        duration: '22 min',
        summary:
          'Stop scanning entire source databases every hour by combining high-watermark extraction with log-based Change Data Capture.',
        keyPoints: [
          'Timestamp watermarks miss hard deletes; log-based CDC (WAL/binlog) captures `INSERT/UPDATE/DELETE`',
          'Always apply a small lookback window plus `MERGE` to handle in-flight transactions',
          'Propagate `op_type` (`I`, `U`, `D`) and `lsn` sequence numbers into Silver merges',
        ],
        snippetLabel: 'Watermark Extraction Query',
        code: `SELECT order_id, user_id, amount, updated_at
FROM app_db.orders
WHERE updated_at > :last_successful_watermark
  AND updated_at <= :batch_cutoff_ts
ORDER BY updated_at ASC;`,
        practiceKey: 'movingWindow',
      },
      {
        title: 'Partitioning, Bucketing & Solving the Small Files Problem',
        stage: '3. Advanced & Production',
        duration: '19 min',
        summary:
          'Avoid metadata bottlenecks and slow S3 listings by sizing Parquet files between 128 MB and 512 MB and choosing low-cardinality partitions.',
        keyPoints: [
          'Over-partitioning by `user_id` or `hour` creates millions of tiny files that stall planners',
          'Target 128–512 MB per Parquet file via periodic compaction jobs',
          'Use clustering or Z-ordering for high-cardinality filter columns instead of directories',
        ],
        snippetLabel: 'Estimating Optimal Output Partitions',
        code: `def target_file_count(total_bytes: int, target_mb: int = 256) -> int:
    target_bytes = target_mb * 1024 * 1024
    return max(1, (total_bytes + target_bytes - 1) // target_bytes)`,
        practiceKey: 'topRank',
      },
      {
        title: 'Data Contracts, Schema Evolution & Quality Gates',
        stage: '3. Advanced & Production',
        duration: '20 min',
        summary:
          'Prevent upstream engineering changes from breaking dashboards by enforcing YAML contracts, schema checks, and circuit breakers.',
        keyPoints: [
          'Define column types, nullability, freshness, and ownership in versioned data contracts',
          'Use Write-Audit-Publish (WAP) or staging checks to quarantine bad batches before publishing',
          'Distinguish additive compatible changes from breaking renames or type narrowing',
        ],
        snippetLabel: 'YAML Data Contract Snippet',
        code: `dataset: silver.orders
owner: checkout-platform
sla_freshness_minutes: 30
schema:
  - name: order_id
    type: string
    not_null: true
    unique: true
  - name: amount_cents
    type: int64
    min: 1`,
        practiceKey: 'cleanRows',
      },
      {
        title: 'Data Observability, Lineage & Pipeline SLAs',
        stage: '3. Advanced & Production',
        duration: '18 min',
        summary:
          'Detect silent data incidents—freshness delays, volume drops, and distribution drift—before executives notice broken charts.',
        keyPoints: [
          'Monitor the 5 pillars: freshness, volume, schema, distribution, and column-level lineage',
          'Compare daily row counts against rolling 14-day baselines instead of static thresholds',
          'Emit OpenLineage events to map upstream root cause and downstream blast radius',
        ],
        snippetLabel: 'Rolling Volume Anomaly Check',
        code: `def is_volume_anomaly(today_rows: int, rolling_avg: float, tolerance: float = 0.25) -> bool:
    if rolling_avg <= 0:
        return False
    return abs(today_rows - rolling_avg) / rolling_avg > tolerance`,
        practiceKey: 'validatePort',
      },
      {
        title: 'Production Blueprint: End-to-End Lakehouse Architecture',
        stage: '3. Advanced & Production',
        duration: '24 min',
        summary:
          'Tie ingestion, Iceberg/Delta storage, dbt transformations, orchestration, and observability together into a production blueprint.',
        keyPoints: [
          'Keep raw landing zones decoupled from transformation compute engines',
          'Standardize CI/CD checks for SQL linting, schema compatibility, and unit tests',
          'Design every layer with clear ownership, cost attribution tags, and replay runbooks',
        ],
        snippetLabel: 'End-to-End Platform Spec',
        code: `# Ingestion: Debezium + Kafka / Auto Loader -> Bronze
# Storage:   S3 + Open Table Format (Iceberg / Delta)
# Transform: Spark (heavy ETL) + dbt (warehouse marts)
# Control:   Airflow / Dagster + Data Contracts + OpenLineage`,
        practiceKey: 'topRank',
      },
    ],
  }),

  buildTrack({
    slug: 'pyspark',
    domain: 'Data Engineering',
    title: 'Apache Spark & PySpark',
    level: 'Intermediate',
    blurb:
      'Master distributed DataFrame transformations, windowing, shuffle tuning, skew mitigation, and Structured Streaming in PySpark.',
    outcomes: [
      'Explain Spark DAG execution, partitions, and narrow vs wide transformations',
      'Write clean, high-performance PySpark transformations without Python UDF bottlenecks',
      'Diagnose data skew, tune AQE, and build checkpointed Structured Streaming pipelines',
    ],
    episodes: [
      {
        title: 'Spark Architecture: Driver, Executors & Lazy DAGs',
        stage: '1. Foundations',
        duration: '18 min',
        summary:
          'See how the Catalyst optimizer turns lazy transformations into stages separated by shuffle boundaries across executor cores.',
        keyPoints: [
          'Transformations (`select`, `filter`) build a logical plan lazily; actions (`write`, `count`) run jobs',
          'Narrow transformations stay inside one partition; wide transformations trigger shuffles',
          'Inspect `.explain(mode="formatted")` before deploying heavy jobs',
        ],
        snippetLabel: 'Initializing SparkSession & Inspecting Plan',
        code: `from pyspark.sql import SparkSession, functions as F

spark = SparkSession.builder.appName("orders-etl").getOrCreate()
df = spark.read.parquet("s3://lake/bronze/orders")
clean = df.filter(F.col("amount") > 0).select("order_id", "customer_id", "amount")
clean.explain(mode="formatted")`,
        practiceKey: 'cleanRows',
      },
      {
        title: 'Explicit Schemas & Reading Parquet, JSON & CSV',
        stage: '1. Foundations',
        duration: '16 min',
        summary:
          'Eliminate expensive `inferSchema` double scans by defining `StructType` schemas and handling malformed records gracefully.',
        keyPoints: [
          'Always pass an explicit `StructType` in production ingestion jobs',
          'Use `PERMISSIVE` mode with `_corrupt_record` to quarantine bad JSON lines',
          'Enable `mergeSchema` only when intentional schema evolution is expected',
        ],
        snippetLabel: 'Explicit StructType Schema',
        code: `from pyspark.sql.types import StructType, StructField, StringType, DoubleType

schema = StructType([
    StructField("order_id", StringType(), False),
    StructField("email", StringType(), True),
    StructField("amount", DoubleType(), True),
])
df = spark.read.schema(schema).json("s3://lake/raw/orders/*.json")`,
        practiceKey: 'normalizeEmails',
      },
      {
        title: 'Core Transformations: withColumn, when & Expressions',
        stage: '1. Foundations',
        duration: '17 min',
        summary:
          'Build expressive column derivations using `F.when`, `F.coalesce`, string normalization, and batched `.withColumns()`.',
        keyPoints: [
          'Use `F.when(...).otherwise(...)` for vectorized conditional logic',
          'Prefer `.withColumns({...})` over chaining dozens of `.withColumn()` calls to ease Catalyst planning',
          'Trim, lowercase, and cast raw string fields early in Silver jobs',
        ],
        snippetLabel: 'Batch Column Transformations',
        code: `df_silver = df.withColumns({
    "email_clean": F.lower(F.trim(F.col("email"))),
    "tier": F.when(F.col("amount") >= 500, "vip").otherwise("standard"),
    "amount_clean": F.coalesce(F.col("amount"), F.lit(0.0)),
})`,
        practiceKey: 'normalizeEmails',
      },
      {
        title: 'Aggregations, groupBy & Multi-Metric Summaries',
        stage: '1. Foundations',
        duration: '16 min',
        summary:
          'Summarize billions of rows with `groupBy().agg()`, `countDistinct`, and `approx_count_distinct` for fast cardinality estimates.',
        keyPoints: [
          'Spark runs partial map-side aggregations before shuffling to reduce network traffic',
          'Use `approx_count_distinct` (HyperLogLog) when exact unique counts are unnecessary',
          'Always alias aggregated columns cleanly for downstream schemas',
        ],
        snippetLabel: 'GroupBy Aggregation',
        code: `daily_kpis = (
    df_silver.groupBy("order_date", "tier")
    .agg(
        F.count("*").alias("orders"),
        F.sum("amount_clean").alias("gross_revenue"),
        F.approx_count_distinct("customer_id").alias("est_buyers"),
    )
)`,
        practiceKey: 'batchSum',
      },
      {
        title: 'PySpark Window Functions & Event Deduplication',
        stage: '2. Intermediate',
        duration: '20 min',
        summary:
          'Deduplicate streaming batches and compute rolling user metrics using `Window.partitionBy().orderBy()`.',
        keyPoints: [
          'Always specify `partitionBy` so Spark avoids pulling all data into a single executor',
          'Combine `F.row_number().over(w) == 1` to keep only the latest record per primary key',
          'Use `.rowsBetween(-6, 0)` for deterministic rolling window aggregates',
        ],
        snippetLabel: 'Latest Record Deduplication',
        code: `from pyspark.sql.window import Window

w = Window.partitionBy("event_id").orderBy(F.col("ingested_at").desc())
deduped = (
    df.withColumn("rn", F.row_number().over(w))
      .filter(F.col("rn") == 1)
      .drop("rn")
)`,
        practiceKey: 'dedupe',
      },
      {
        title: 'Joins & Broadcast Join Optimization',
        stage: '2. Intermediate',
        duration: '19 min',
        summary:
          'Avoid massive SortMergeJoin shuffles by broadcasting small dimension tables and handling duplicate join column names cleanly.',
        keyPoints: [
          'Use `F.broadcast(dim_df)` when one side comfortably fits in executor memory',
          'Join on column name list (`on="customer_id"`) or alias DataFrames to prevent ambiguous columns',
          'Watch out for `NULL` keys piling onto a single skew task during outer joins',
        ],
        snippetLabel: 'Broadcast Join Pattern',
        code: `enriched = fact_orders.join(
    F.broadcast(dim_customers),
    on="customer_id",
    how="left",
)`,
        practiceKey: 'topRank',
      },
      {
        title: 'Avoid Python UDFs: Built-ins vs Pandas Arrow UDFs',
        stage: '2. Intermediate',
        duration: '18 min',
        summary:
          'Understand why row-by-row Python UDFs stall serialization and how SQL built-ins and vectorized `@pandas_udf` unlock JVM speed.',
        keyPoints: [
          'Standard `@udf` serializes every row between the JVM and Python worker processes',
          'Built-in `pyspark.sql.functions` execute directly inside Spark Tungsten memory',
          'When custom Python libraries are required, use Arrow-backed `@pandas_udf`',
        ],
        snippetLabel: 'Vectorized Pandas UDF',
        code: `import pandas as pd
from pyspark.sql.functions import pandas_udf

@pandas_udf("double")
def net_margin(revenue: pd.Series, cost: pd.Series) -> pd.Series:
    return (revenue - cost) / revenue.clip(lower=1.0)`,
        practiceKey: 'cleanRows',
      },
      {
        title: 'Nested JSON, Structs, Maps & Explode',
        stage: '2. Intermediate',
        duration: '18 min',
        summary:
          'Flatten deeply nested API payloads using `F.explode`, `F.explode_outer`, `from_json`, and dot-notation struct access.',
        keyPoints: [
          '`F.explode` drops rows where the array is null or empty; use `F.explode_outer` to keep them',
          'Parse JSON string columns with `F.from_json(col, schema)` once instead of repeated `get_json_object`',
          'Use `F.transform` and `F.filter` higher-order functions to process arrays without exploding',
        ],
        snippetLabel: 'Exploding Nested Order Items',
        code: `items_df = orders_df.select(
    "order_id",
    F.explode_outer("line_items").alias("item"),
).select(
    "order_id",
    F.col("item.sku").alias("sku"),
    F.col("item.qty").alias("qty"),
)`,
        practiceKey: 'movingWindow',
      },
      {
        title: 'Shuffles, Partitions & Adaptive Query Execution (AQE)',
        stage: '3. Advanced & Production',
        duration: '22 min',
        summary:
          'Tune `spark.sql.shuffle.partitions`, coalesce small outputs, and let AQE dynamically coalesce partitions and switch join strategies at runtime.',
        keyPoints: [
          'Use `coalesce(n)` to reduce partitions without a shuffle; use `repartition(n, key)` when rebalancing',
          'Enable `spark.sql.adaptive.enabled=true` so Spark auto-merges tiny shuffle partitions',
          'Default 200 shuffle partitions is often too high for small jobs and too low for terabyte tables',
        ],
        snippetLabel: 'Configuring AQE & Partitioning',
        code: `spark.conf.set("spark.sql.adaptive.enabled", "true")
spark.conf.set("spark.sql.adaptive.coalescePartitions.enabled", "true")
spark.conf.set("spark.sql.adaptive.skewJoin.enabled", "true")

df.repartition("order_date").write.mode("overwrite").parquet("s3://lake/gold/orders")`,
        practiceKey: 'topRank',
      },
      {
        title: 'Fixing Data Skew with Salting & Skew Hints',
        stage: '3. Advanced & Production',
        duration: '21 min',
        summary:
          'Stop 99%-stuck Spark stages caused by hot keys (`null`, `guest_user`) using key salting and AQE skew join optimization.',
        keyPoints: [
          'A single straggler task in the Spark UI Stages tab almost always signals data skew',
          'Filter or separate `NULL` and sentinel keys before joining massive tables',
          'Salt skewed group keys with `rand() % N` for two-stage aggregations',
        ],
        snippetLabel: 'Two-Stage Salted Aggregation',
        code: `salted = df.withColumn("salt", (F.rand() * 16).cast("int"))
stage1 = salted.groupBy("customer_id", "salt").agg(F.sum("amount").alias("partial_sum"))
stage2 = stage1.groupBy("customer_id").agg(F.sum("partial_sum").alias("total_amount"))`,
        practiceKey: 'batchSum',
      },
      {
        title: 'Caching, Memory Tuning & Avoiding OOMs',
        stage: '3. Advanced & Production',
        duration: '19 min',
        summary:
          'Understand Spark unified execution vs storage memory, when `cache()` actually hurts, and why `collect()` crashes the driver.',
        keyPoints: [
          'Only `cache()` or `persist()` a DataFrame when it is reused by multiple actions',
          'Never call `.collect()` or `.toPandas()` on unaggregated large DataFrames',
          'Call `.unpersist()` as soon as downstream branches finish to free executor RAM',
        ],
        snippetLabel: 'Safe Persist & Unpersist Pattern',
        code: `from pyspark import StorageLevel

reused_df = clean_orders.persist(StorageLevel.MEMORY_AND_DISK)
reused_df.filter(F.col("region") == "US").write.parquet("s3://lake/us")
reused_df.filter(F.col("region") == "EU").write.parquet("s3://lake/eu")
reused_df.unpersist()`,
        practiceKey: 'validatePort',
      },
      {
        title: 'Structured Streaming: Watermarks & Checkpointing',
        stage: '3. Advanced & Production',
        duration: '24 min',
        summary:
          'Build fault-tolerant streaming pipelines with `readStream`, event-time watermarks, `availableNow` triggers, and durable checkpoints.',
        keyPoints: [
          'Checkpoints record offsets and state so restarts resume exactly where jobs left off',
          '`withWatermark()` bounds state store memory by dropping events older than the threshold',
          'Use `trigger(availableNow=True)` for cost-efficient incremental batch runs with streaming semantics',
        ],
        snippetLabel: 'Watermarked Structured Stream',
        code: `windowed = (
    stream_df
    .withWatermark("event_ts", "10 minutes")
    .groupBy(F.window("event_ts", "5 minutes"), F.col("service"))
    .count()
)

query = (
    windowed.writeStream
    .format("delta")
    .option("checkpointLocation", "s3://lake/checkpoints/service_counts")
    .trigger(availableNow=True)
    .toTable("gold.service_counts_5m")
)`,
        practiceKey: 'movingWindow',
      },
    ],
  }),

  buildTrack({
    slug: 'dbt',
    domain: 'Data Engineering',
    title: 'dbt & Analytics Engineering',
    level: 'Intermediate',
    blurb:
      'Transform warehouse data with software engineering rigor: modular staging/marts, tests, Jinja macros, snapshots, and slim CI/CD.',
    outcomes: [
      'Structure scalable dbt projects using staging, intermediate, and mart layers',
      'Write data quality tests, custom macros, and SCD Type 2 snapshots',
      'Configure incremental merge models, contracts, and Slim CI/CD workflows',
    ],
    episodes: [
      {
        title: 'What is dbt & The Analytics Engineering Workflow',
        stage: '1. Foundations',
        duration: '15 min',
        summary:
          'Learn how dbt brings version control, modular SQL, automated testing, and lineage to the T in ELT inside your cloud warehouse.',
        keyPoints: [
          'dbt compiles modular `SELECT` models into DDL/DML executed directly in your warehouse',
          '`ref()` automatically builds the dependency DAG and execution order',
          'Separate raw ingestion from business transformation logic',
        ],
        snippetLabel: 'First dbt Model with ref()',
        code: `WITH orders AS (
    SELECT * FROM {{ ref('stg_orders') }}
)
SELECT customer_id,
       COUNT(*) AS order_count,
       SUM(order_total) AS lifetime_value
FROM orders
GROUP BY 1`,
        practiceKey: 'batchSum',
      },
      {
        title: 'Project Structure, dbt_project.yml & Profiles',
        stage: '1. Foundations',
        duration: '16 min',
        summary:
          'Organize `staging/`, `intermediate/`, and `marts/` cleanly while keeping warehouse credentials safely outside Git in `profiles.yml`.',
        keyPoints: [
          'Never commit `profiles.yml` or warehouse passwords to your repository',
          'Configure folder-level schemas and materializations in `dbt_project.yml`',
          'Name models consistently (`stg_<source>__<entity>`, `int_`, `fct_`, `dim_`)',
        ],
        snippetLabel: 'dbt_project.yml Layer Config',
        code: `name: commerce_analytics
version: "1.0.0"
models:
  commerce_analytics:
    staging:
      +materialized: view
      +schema: staging
    marts:
      +materialized: table
      +schema: marts`,
        practiceKey: 'cleanRows',
      },
      {
        title: 'Sources, Staging Models & Clean Naming',
        stage: '1. Foundations',
        duration: '17 min',
        summary:
          'Declare raw warehouse tables in `sources.yml`, configure freshness checks, and standardize types and column names in staging models.',
        keyPoints: [
          'Always reference raw tables via `{{ source("stripe", "charges") }}` for lineage',
          'Staging models perform light 1:1 cleaning: renaming, casting, and timezone normalization',
          'Avoid joins and business aggregations inside staging models',
        ],
        snippetLabel: 'Staging Model & Source Freshness',
        code: `SELECT id AS charge_id,
       customer_id,
       amount / 100.0 AS amount_usd,
       LOWER(TRIM(receipt_email)) AS receipt_email,
       created_at AT TIME ZONE 'UTC' AS created_at_utc
FROM {{ source('stripe', 'charges') }}
WHERE paid = TRUE`,
        practiceKey: 'normalizeEmails',
      },
      {
        title: 'Materializations: View, Table, Ephemeral & Incremental',
        stage: '1. Foundations',
        duration: '18 min',
        summary:
          'Pick the right materialization for cost and query speed across lightweight views, BI tables, CTE-inlined ephemerals, and incremental models.',
        keyPoints: [
          'Use `view` for fast-changing staging models with low query cost',
          'Use `table` for BI-facing marts queried repeatedly by dashboards',
          'Switch to `incremental` when full table rebuilds exceed runtime or cost budgets',
        ],
        snippetLabel: 'Model Config Block',
        code: `{{
  config(
    materialized='table',
    cluster_by=['order_date'],
    tags=['finance', 'daily']
  )
}}
SELECT * FROM {{ ref('int_orders_enriched') }}`,
        practiceKey: 'topRank',
      },
      {
        title: 'Built-in Schema Tests, Freshness & Custom Tests',
        stage: '2. Intermediate',
        duration: '19 min',
        summary:
          'Catch broken joins and null primary keys early with `unique`, `not_null`, `relationships`, `accepted_values`, and singular SQL tests.',
        keyPoints: [
          'Every primary key in staging and mart models should have `unique` and `not_null` tests',
          'Singular tests in `tests/` fail whenever the query returns one or more rows',
          'Use `severity: warn` on noisy upstream checks and `error` on critical SLA columns',
        ],
        snippetLabel: 'Schema YAML Tests',
        code: `models:
  - name: fct_orders
    columns:
      - name: order_id
        tests:
          - unique
          - not_null
      - name: status
        tests:
          - accepted_values:
              values: ['paid', 'pending', 'refunded']`,
        practiceKey: 'dedupe',
      },
      {
        title: 'Documentation, Lineage Graphs & dbt Docs',
        stage: '2. Intermediate',
        duration: '15 min',
        summary:
          'Turn model metadata into a searchable data catalog using `doc` blocks, column descriptions, and `dbt docs generate`.',
        keyPoints: [
          'Reuse shared metric definitions across models via `{{ doc("net_revenue") }}` blocks',
          'Inspect the interactive DAG to spot circular dependencies or unreferenced sources',
          'Host static dbt docs in CI for self-serve stakeholder discovery',
        ],
        snippetLabel: 'Reusable Doc Block',
        code: `{% docs net_revenue_def %}
Gross order revenue minus discounts, taxes, and approved refunds in USD.
{% enddocs %}`,
        practiceKey: 'batchSum',
      },
      {
        title: 'Jinja & Reusable Macros in dbt',
        stage: '2. Intermediate',
        duration: '21 min',
        summary:
          'Eliminate repetitive SQL boilerplate using Jinja loops, variables, and parameterized macros stored in `macros/`.',
        keyPoints: [
          'Use `{% if is_incremental() %}` and `{{ this }}` for dynamic incremental filters',
          'Extract repeated conversions (cents-to-dollars, safe divide) into tested macros',
          'Call `dbt compile` to inspect the exact SQL generated by Jinja before running',
        ],
        snippetLabel: 'Cents-to-Dollars Macro',
        code: `{% macro cents_to_dollars(column_name, scale=2) %}
    ROUND(({{ column_name }} / 100.0), {{ scale }})
{% endmacro %}

-- Usage in model:
SELECT order_id, {{ cents_to_dollars('amount_cents') }} AS amount_usd
FROM {{ ref('stg_orders') }}`,
        practiceKey: 'cleanRows',
      },
      {
        title: 'dbt Packages, Hooks & dbt_utils Essentials',
        stage: '2. Intermediate',
        duration: '17 min',
        summary:
          'Accelerate modeling with `dbt_utils.generate_surrogate_key`, `date_spine`, `dbt_expectations`, and `post-hook` grants.',
        keyPoints: [
          'Pin package versions in `packages.yml` and commit `package-lock.yml`',
          'Use `dbt_utils.generate_surrogate_key` for deterministic multi-column hash keys',
          'Grant BI role permissions automatically with `post-hook` or `grants` config',
        ],
        snippetLabel: 'Surrogate Key & Grants Config',
        code: `{{ config(materialized='table', grants={'select': ['bi_reader']}) }}

SELECT {{ dbt_utils.generate_surrogate_key(['tenant_id', 'order_id']) }} AS order_sk,
       tenant_id,
       order_id,
       amount_usd
FROM {{ ref('stg_orders') }}`,
        practiceKey: 'dedupe',
      },
      {
        title: 'dbt Snapshots for SCD Type 2 History',
        stage: '3. Advanced & Production',
        duration: '20 min',
        summary:
          'Capture mutable source tables automatically using `timestamp` or `check` snapshot strategies to preserve historical state.',
        keyPoints: [
          'Prefer `strategy: timestamp` with a reliable `updated_at` column over wide `check_cols`',
          'dbt automatically manages `dbt_valid_from`, `dbt_valid_to`, and `dbt_scd_id`',
          'Enable `invalidate_hard_deletes: true` when source rows can disappear',
        ],
        snippetLabel: 'Snapshot Definition',
        code: `{% snapshot snap_customers %}
{{
  config(
    target_schema='snapshots',
    unique_key='customer_id',
    strategy='timestamp',
    updated_at='updated_at',
    invalidate_hard_deletes=True
  )
}}
SELECT customer_id, plan_tier, country, updated_at
FROM {{ source('app_db', 'customers') }}
{% endsnapshot %}`,
        practiceKey: 'dedupe',
      },
      {
        title: 'Incremental Strategies: Merge, Delete+Insert & Microbatch',
        stage: '3. Advanced & Production',
        duration: '23 min',
        summary:
          'Choose the fastest incremental strategy for Snowflake, BigQuery, or Spark and bound target table scans with `incremental_predicates`.',
        keyPoints: [
          'Set `unique_key` with `incremental_strategy="merge"` for late-arriving updates',
          'Add `incremental_predicates` on date partitions to avoid full-table merge scans',
          'Use `on_schema_change="append_new_columns"` or `"sync_all_columns"` for resilience',
        ],
        snippetLabel: 'Bounded Merge Incremental Model',
        code: `{{
  config(
    materialized='incremental',
    unique_key='order_id',
    incremental_strategy='merge',
    incremental_predicates=["DBT_INTERNAL_DEST.order_date >= DATEADD('day', -7, CURRENT_DATE)"]
  )
}}
SELECT order_id, order_date, amount_usd, updated_at
FROM {{ ref('stg_orders') }}
{% if is_incremental() %}
WHERE updated_at >= (SELECT DATEADD('hour', -2, MAX(updated_at)) FROM {{ this }})
{% endif %}`,
        practiceKey: 'movingWindow',
      },
      {
        title: 'Model Contracts, Versioning & Exposures',
        stage: '3. Advanced & Production',
        duration: '19 min',
        summary:
          'Enforce strict column data types at build time with model contracts, version breaking changes safely, and track downstream dashboards via exposures.',
        keyPoints: [
          '`contract: {enforced: true}` blocks builds if column names or types drift unexpectedly',
          'Version public models (`v1`, `v2`) with deprecation dates for downstream consumers',
          'Exposures link dbt models directly to Tableau, Looker, or ML pipelines',
        ],
        snippetLabel: 'Enforced Model Contract',
        code: `models:
  - name: fct_revenue
    config:
      contract:
        enforced: true
    columns:
      - name: revenue_date
        data_type: date
        constraints:
          - type: not_null
      - name: net_revenue_usd
        data_type: numeric(18, 2)`,
        practiceKey: 'validatePort',
      },
      {
        title: 'Slim CI/CD with state:modified+ & Production Runs',
        stage: '3. Advanced & Production',
        duration: '22 min',
        summary:
          'Cut PR test times by 90% by building only modified models and their downstream dependents against production `manifest.json` artifacts.',
        keyPoints: [
          'Persist production `manifest.json` after every main-branch deploy',
          'Run `dbt build --select state:modified+ --defer --state ./prod_artifacts` in PR CI',
          'Use `--empty` or dev date limits in CI to validate schema & tests cheaply',
        ],
        snippetLabel: 'Slim CI Command',
        code: `# Build and test only changed models + downstream children
dbt build \\
  --select state:modified+ \\
  --defer \\
  --state ./prod_artifacts \\
  --target ci`,
        practiceKey: 'topRank',
      },
    ],
  }),

  buildTrack({
    slug: 'snowflake',
    domain: 'Data Engineering',
    title: 'Snowflake Cloud Data Platform',
    level: 'Intermediate',
    blurb:
      'Master Snowflake architecture, virtual warehouses, Snowpipe, Time Travel, Streams & Tasks, Dynamic Tables, and FinOps cost control.',
    outcomes: [
      'Architect storage, virtual warehouses, and continuous ingestion with COPY INTO & Snowpipe',
      'Build incremental pipelines using Streams, Tasks, Dynamic Tables, and Snowpark Python',
      'Optimize micro-partitions, governance masking policies, and warehouse spend',
    ],
    episodes: [
      {
        title: 'Snowflake 3-Layer Architecture & Caching Explained',
        stage: '1. Foundations',
        duration: '16 min',
        summary:
          'Explore how Cloud Services, Virtual Warehouses, and Centralized Storage work together alongside metadata, result, and local disk caches.',
        keyPoints: [
          'Identical queries on unchanged data return in milliseconds from the 24-hour Result Cache',
          'Local SSD warehouse cache persists only while the virtual warehouse remains running',
          'Metadata queries like `COUNT(*)` and `MIN/MAX` run purely in Cloud Services without compute',
        ],
        snippetLabel: 'Metadata-Only Query Pattern',
        code: `-- Served from Cloud Services metadata (0 warehouse credits)
SELECT COUNT(*) AS row_count,
       MIN(order_date) AS earliest_order,
       MAX(order_date) AS latest_order
FROM analytics.prod.fct_orders;`,
        practiceKey: 'batchSum',
      },
      {
        title: 'Virtual Warehouses: Sizing, Auto-Suspend & Multi-Cluster',
        stage: '1. Foundations',
        duration: '18 min',
        summary:
          'Separate ETL, BI, and ad-hoc workloads into dedicated warehouses and scale up for heavy queries vs out for high concurrency.',
        keyPoints: [
          'Scale UP (XS -> M -> L) for complex joins or spilling; scale OUT (min/max clusters) for concurrency',
          'Set `AUTO_SUSPEND = 60` seconds for most workloads to eliminate idle credit burn',
          'Check `BYTES_SPILLED_TO_REMOTE_STORAGE` in Query History to spot undersized warehouses',
        ],
        snippetLabel: 'Warehouse Configuration SQL',
        code: `CREATE OR REPLACE WAREHOUSE bi_wh
  WAREHOUSE_SIZE = 'MEDIUM'
  MIN_CLUSTER_COUNT = 1
  MAX_CLUSTER_COUNT = 4
  SCALING_POLICY = 'STANDARD'
  AUTO_SUSPEND = 60
  AUTO_RESUME = TRUE;`,
        practiceKey: 'validatePort',
      },
      {
        title: 'Stages, File Formats & Bulk Loading with COPY INTO',
        stage: '1. Foundations',
        duration: '19 min',
        summary:
          'Ingest Parquet and CSV files from S3/GCS external stages safely with storage integrations, file formats, and load validation.',
        keyPoints: [
          'Use `STORAGE INTEGRATION` with IAM roles instead of embedding static cloud keys',
          'Snowflake tracks loaded file metadata for 64 days to prevent duplicate `COPY INTO` loads',
          'Run `VALIDATION_MODE = RETURN_ERRORS` before loading new upstream schemas',
        ],
        snippetLabel: 'COPY INTO from External Stage',
        code: `COPY INTO raw.orders_landing
FROM @s3_orders_stage/2026/11/
FILE_FORMAT = (TYPE = PARQUET)
MATCH_BY_COLUMN_NAME = CASE_INSENSITIVE
ON_ERROR = 'ABORT_STATEMENT';`,
        practiceKey: 'cleanRows',
      },
      {
        title: 'Semi-Structured Data: VARIANT, FLATTEN & Schema Inference',
        stage: '1. Foundations',
        duration: '20 min',
        summary:
          'Query nested JSON payloads natively in `VARIANT` columns, unnest arrays with `LATERAL FLATTEN`, and cast fields cleanly.',
        keyPoints: [
          'Snowflake automatically extracts columnar sub-paths inside `VARIANT` for fast filtering',
          'Always cast extracted values (`payload:amount::NUMBER(12,2)`) to avoid string comparisons',
          'Use `OUTER => TRUE` in `LATERAL FLATTEN` when arrays can be empty or missing',
        ],
        snippetLabel: 'LATERAL FLATTEN JSON Query',
        code: `SELECT e.raw_payload:event_id::STRING AS event_id,
       f.value:sku::STRING AS sku,
       f.value:qty::INT AS qty
FROM raw.checkout_events e,
     LATERAL FLATTEN(input => e.raw_payload:items, OUTER => TRUE) f;`,
        practiceKey: 'normalizeEmails',
      },
      {
        title: 'Snowpipe & Continuous Serverless Ingestion',
        stage: '2. Intermediate',
        duration: '18 min',
        summary:
          'Automate event-driven ingestion within seconds of files landing in S3/Azure/GCS using `AUTO_INGEST = TRUE` Snowpipes.',
        keyPoints: [
          'Snowpipe uses serverless compute billed per file and compute second rather than a warehouse',
          'Batch micro-files into 100–250 MB chunks when possible to minimize per-file overhead',
          'Monitor ingestion latency and errors with `COPY_HISTORY` and `SYSTEM$PIPE_STATUS`',
        ],
        snippetLabel: 'Creating an Auto-Ingest Snowpipe',
        code: `CREATE OR REPLACE PIPE raw.orders_pipe
  AUTO_INGEST = TRUE
AS
COPY INTO raw.orders_landing
FROM @s3_orders_stage/stream/
FILE_FORMAT = (TYPE = JSON);`,
        practiceKey: 'dedupe',
      },
      {
        title: 'Micro-Partitions, Pruning & Clustering Keys',
        stage: '2. Intermediate',
        duration: '21 min',
        summary:
          'Inspect clustering depth with `SYSTEM$CLUSTERING_INFORMATION` and decide when automatic clustering keys pay off on multi-terabyte tables.',
        keyPoints: [
          'Every table is automatically divided into immutable 50–500 MB compressed micro-partitions',
          'Natural ingestion order (like `created_at`) often clusters well without manual keys',
          'Add clustering keys only on multi-TB tables with selective `WHERE` or `JOIN` predicates',
        ],
        snippetLabel: 'Clustering Depth & Key Setup',
        code: `ALTER TABLE analytics.prod.fct_events
  CLUSTER BY (TO_DATE(event_ts), tenant_id);

SELECT SYSTEM$CLUSTERING_INFORMATION('analytics.prod.fct_events');`,
        practiceKey: 'topRank',
      },
      {
        title: 'Time Travel, Fail-Safe & Zero-Copy Cloning',
        stage: '2. Intermediate',
        duration: '17 min',
        summary:
          'Recover accidentally dropped tables instantly, spin up terabyte staging environments in seconds, and control retention storage costs.',
        keyPoints: [
          'Zero-copy `CLONE` shares underlying micro-partitions with zero initial storage duplication',
          'Use `AT(OFFSET => ...)` or `BEFORE(STATEMENT => ...)` to audit or restore prior table states',
          'Set `DATA_RETENTION_TIME_IN_DAYS = 1` or `TRANSIENT` tables for high-churn staging layers',
        ],
        snippetLabel: 'Zero-Copy Clone & Time Travel Restore',
        code: `-- Clone prod schema for safe testing
CREATE SCHEMA analytics.dev_clone CLONE analytics.prod;

-- Query table state from 30 minutes ago
SELECT COUNT(*) FROM analytics.prod.fct_orders
  AT(OFFSET => -60 * 30);`,
        practiceKey: 'dedupe',
      },
      {
        title: 'Streams & Tasks for Incremental CDC Pipelines',
        stage: '2. Intermediate',
        duration: '22 min',
        summary:
          'Build event-driven SQL pipelines that process only newly inserted or modified rows using Change Tracking Streams and DAG Tasks.',
        keyPoints: [
          'A Stream advances its offset only when consumed inside a committed DML transaction',
          'Guard Tasks with `WHEN SYSTEM$STREAM_HAS_DATA(...)` so warehouses never wake for empty batches',
          'Inspect `METADATA$ACTION` and `METADATA$ISUPDATE` to handle updates and deletes cleanly',
        ],
        snippetLabel: 'Stream + Conditional Task',
        code: `CREATE OR REPLACE STREAM raw.orders_stream ON TABLE raw.orders_landing;

CREATE OR REPLACE TASK silver.merge_orders_task
  WAREHOUSE = etl_wh
  SCHEDULE = '5 MINUTE'
WHEN SYSTEM$STREAM_HAS_DATA('raw.orders_stream')
AS
MERGE INTO silver.orders t
USING raw.orders_stream s ON t.order_id = s.order_id
WHEN MATCHED AND s.METADATA$ACTION = 'DELETE' THEN DELETE
WHEN MATCHED THEN UPDATE SET t.amount = s.amount
WHEN NOT MATCHED THEN INSERT (order_id, amount) VALUES (s.order_id, s.amount);`,
        practiceKey: 'movingWindow',
      },
      {
        title: 'Dynamic Tables for Declarative Pipelines',
        stage: '3. Advanced & Production',
        duration: '19 min',
        summary:
          'Replace complex Streams-and-Tasks wiring with declarative Dynamic Tables that automatically compute incremental refreshes from a `TARGET_LAG`.',
        keyPoints: [
          'Specify a `SELECT` query and `TARGET_LAG` instead of writing manual `MERGE` orchestration',
          'Use `TARGET_LAG = DOWNSTREAM` on intermediate Dynamic Tables to refresh only when marts need it',
          'Verify `REFRESH_MODE = INCREMENTAL` vs `FULL` in `DYNAMIC_TABLE_REFRESH_HISTORY`',
        ],
        snippetLabel: 'Declarative Dynamic Table',
        code: `CREATE OR REPLACE DYNAMIC TABLE gold.hourly_revenue
  TARGET_LAG = '15 minutes'
  WAREHOUSE = etl_wh
AS
SELECT DATE_TRUNC('hour', order_ts) AS order_hour,
       COUNT(*) AS order_count,
       SUM(amount) AS gross_revenue
FROM silver.orders
GROUP BY 1;`,
        practiceKey: 'batchSum',
      },
      {
        title: 'Snowpark Python: DataFrames & Stored Procedures',
        stage: '3. Advanced & Production',
        duration: '21 min',
        summary:
          'Run Python transformations natively inside Snowflake compute without moving data out, and package logic as Stored Procedures.',
        keyPoints: [
          'Snowpark DataFrame operations compile down to Snowflake SQL and execute pushdown in the engine',
          'Avoid pulling large tables with `.to_pandas()` inside warehouses unless aggregating first',
          'Combine Snowpark Python with Snowflake Tasks for end-to-end orchestration',
        ],
        snippetLabel: 'Snowpark Pushdown Transformation',
        code: `from snowflake.snowpark import Session
from snowflake.snowpark import functions as F

def run(session: Session) -> str:
    df = session.table("raw.orders_landing")
    clean = df.filter(F.col("amount") > 0).with_column(
        "email_clean", F.lower(F.trim(F.col("email")))
    )
    clean.write.mode("overwrite").save_as_table("silver.orders")
    return "OK"`,
        practiceKey: 'normalizeEmails',
      },
      {
        title: 'RBAC, Dynamic Data Masking & Row Access Policies',
        stage: '3. Advanced & Production',
        duration: '20 min',
        summary:
          'Protect PII and enforce multi-tenant isolation cleanly using functional role hierarchies, masking policies, and row access policies.',
        keyPoints: [
          'Grant object privileges to Access Roles, then roll Access Roles into Functional Roles',
          'Attach Masking Policies via Tags so new PII columns are protected automatically',
          'Row Access Policies filter rows dynamically based on `CURRENT_ROLE()` or mapping tables',
        ],
        snippetLabel: 'Email Dynamic Masking Policy',
        code: `CREATE OR REPLACE MASKING POLICY governance.mask_email AS (val STRING)
RETURNS STRING ->
  CASE
    WHEN CURRENT_ROLE() IN ('DATA_ADMIN', 'COMPLIANCE_ROLE') THEN val
    ELSE REGEXP_REPLACE(val, '^[^@]+', '***')
  END;

ALTER TABLE silver.customers
  MODIFY COLUMN email SET MASKING POLICY governance.mask_email;`,
        practiceKey: 'normalizeEmails',
      },
      {
        title: 'FinOps Governance: Resource Monitors & Query Attribution',
        stage: '3. Advanced & Production',
        duration: '18 min',
        summary:
          'Prevent runaway warehouse bills using Resource Monitors, `STATEMENT_TIMEOUT_IN_SECONDS`, `QUERY_TAG`, and `ACCOUNT_USAGE` audits.',
        keyPoints: [
          'Set `QUERY_TAG` per pipeline, dbt model, and BI dashboard for accurate cost attribution',
          'Configure Resource Monitors with notify-at-75% and suspend-at-100% guardrails',
          'Query `SNOWFLAKE.ACCOUNT_USAGE.QUERY_HISTORY` weekly to find top credit-burning queries',
        ],
        snippetLabel: 'Top Credit Consumers Audit Query',
        code: `SELECT warehouse_name,
       query_tag,
       COUNT(*) AS query_count,
       ROUND(SUM(credits_used_cloud_services), 2) AS cloud_credits
FROM snowflake.account_usage.query_history
WHERE start_time >= DATEADD('day', -7, CURRENT_TIMESTAMP())
GROUP BY 1, 2
ORDER BY query_count DESC
LIMIT 20;`,
        practiceKey: 'validatePort',
      },
    ],
  }),

  buildTrack({
    slug: 'databricks',
    domain: 'Data Engineering',
    title: 'Databricks Lakehouse & Unity Catalog',
    level: 'Intermediate',
    blurb:
      'Build governed lakehouses on Databricks with Delta Lake, Auto Loader, Unity Catalog, Lakeflow Pipelines, Liquid Clustering, and Asset Bundles.',
    outcomes: [
      'Ingest and transform streaming/batch data reliably using Delta Lake and Auto Loader',
      'Govern multi-team data assets with Unity Catalog, lineage, and row/column security',
      'Optimize lakehouse performance and automate deployments with Workflows and Asset Bundles',
    ],
    episodes: [
      {
        title: 'Databricks Workspace, Clusters & Serverless Compute',
        stage: '1. Foundations',
        duration: '16 min',
        summary:
          'Navigate Databricks Workspaces, pick between All-Purpose, Job Compute, and Serverless clusters, and control cluster policies.',
        keyPoints: [
          'Use All-Purpose clusters only for interactive development; run production jobs on Job or Serverless compute',
          'Enable Photon acceleration for heavy SQL and DataFrame scan/aggregation workloads',
          'Set auto-termination timeouts (15–30 min) on dev clusters to stop idle cloud burn',
        ],
        snippetLabel: 'Cluster Policy Guardrails JSON',
        code: `{
  "autotermination_minutes": { "type": "range", "minValue": 10, "maxValue": 60 },
  "data_security_mode": { "type": "fixed", "value": "USER_ISOLATION" },
  "runtime_engine": { "type": "fixed", "value": "PHOTON" }
}`,
        practiceKey: 'validatePort',
      },
      {
        title: 'Delta Lake Fundamentals: ACID Transactions & _delta_log',
        stage: '1. Foundations',
        duration: '19 min',
        summary:
          'Understand how the JSON transaction log (`_delta_log`) brings ACID isolation, schema enforcement, and atomic upserts to cloud object storage.',
        keyPoints: [
          'Readers always see a consistent snapshot even while writers concurrently `MERGE` or append',
          'Schema enforcement rejects mismatched writes by default before bad data lands',
          'Periodic checkpoint Parquet files summarize every 10 JSON commits for fast metadata reads',
        ],
        snippetLabel: 'Atomic Delta MERGE Upsert',
        code: `MERGE INTO silver.orders AS target
USING staging.orders_batch AS src
ON target.order_id = src.order_id
WHEN MATCHED THEN
  UPDATE SET target.status = src.status, target.amount = src.amount
WHEN NOT MATCHED THEN
  INSERT *;`,
        practiceKey: 'dedupe',
      },
      {
        title: 'Auto Loader (cloudFiles) for Incremental Ingestion',
        stage: '1. Foundations',
        duration: '18 min',
        summary:
          'Ingest millions of arriving JSON, CSV, or Parquet files from S3/ADLS/GCS incrementally without expensive directory listing scans.',
        keyPoints: [
          'Auto Loader tracks ingested files in RocksDB checkpoints for exactly-once processing',
          'Schema inference and `rescuedDataColumn` preserve unexpected fields without failing pipelines',
          'Use `trigger(availableNow=True)` for scheduled cost-efficient batch runs',
        ],
        snippetLabel: 'Auto Loader cloudFiles Stream',
        code: `(
    spark.readStream
    .format("cloudFiles")
    .option("cloudFiles.format", "json")
    .option("cloudFiles.schemaLocation", "/Volumes/prod/bronze/_schemas/orders")
    .option("rescuedDataColumn", "_rescued_data")
    .load("s3://landing-bucket/orders/")
    .writeStream
    .option("checkpointLocation", "/Volumes/prod/bronze/_ckpt/orders")
    .trigger(availableNow=True)
    .toTable("prod.bronze.raw_orders")
)`,
        practiceKey: 'cleanRows',
      },
      {
        title: 'Medallion Pipelines with Notebooks & Databricks SQL',
        stage: '1. Foundations',
        duration: '17 min',
        summary:
          'Combine PySpark Bronze/Silver notebooks with Databricks SQL Warehouses to power clean Gold marts and BI dashboards.',
        keyPoints: [
          'Store raw payloads in Bronze with `_ingested_at` and `_source_file` audit columns',
          'Keep Silver tables normalized, deduplicated, and strictly typed',
          'Serve Gold KPIs via Serverless SQL Warehouses for sub-second BI concurrency',
        ],
        snippetLabel: 'Bronze Metadata Enrichment',
        code: `from pyspark.sql import functions as F

bronze_df = (
    raw_df
    .withColumn("_ingested_at", F.current_timestamp())
    .withColumn("_source_file", F.col("_metadata.file_path"))
)`,
        practiceKey: 'normalizeEmails',
      },
      {
        title: 'Unity Catalog: 3-Level Namespace & Governance',
        stage: '2. Intermediate',
        duration: '20 min',
        summary:
          'Centralize permissions, Volumes for unstructured files, and automated column-level lineage across workspaces using `catalog.schema.table`.',
        keyPoints: [
          'Address every governed table via `catalog.schema.table` (e.g., `prod.silver.orders`)',
          'Use Managed Tables when possible so Unity Catalog handles lifecycle and predictive optimization',
          'Store non-tabular ML models and raw landing files in governed Unity Catalog Volumes',
        ],
        snippetLabel: 'Unity Catalog Grants & Volume',
        code: `CREATE CATALOG IF NOT EXISTS prod;
CREATE SCHEMA IF NOT EXISTS prod.silver;
CREATE VOLUME IF NOT EXISTS prod.bronze.landing_files;

GRANT USE CATALOG ON CATALOG prod TO analysts;
GRANT SELECT ON SCHEMA prod.gold TO analysts;`,
        practiceKey: 'validatePort',
      },
      {
        title: 'Lakeflow Declarative Pipelines (DLT) & Expectations',
        stage: '2. Intermediate',
        duration: '21 min',
        summary:
          'Build self-orchestrating streaming tables and materialized views with built-in data quality expectations (`EXPECT ... ON VIOLATION`).',
        keyPoints: [
          'Declare dependencies with `dlt.read("bronze_orders")` instead of managing task order manually',
          'Enforce quality rules with `@dlt.expect_or_drop` or `@dlt.expect_or_fail`',
          'Track dropped row metrics automatically in the Pipeline Event Log',
        ],
        snippetLabel: 'Declarative Silver Table with Expectations',
        code: `import dlt
from pyspark.sql import functions as F

@dlt.table(comment="Cleaned valid orders")
@dlt.expect_or_drop("valid_amount", "amount > 0")
@dlt.expect_or_fail("non_null_id", "order_id IS NOT NULL")
def silver_orders():
    return dlt.read_stream("bronze_orders").dropDuplicates(["order_id"])`,
        practiceKey: 'cleanRows',
      },
      {
        title: 'Delta Optimization: OPTIMIZE, ZORDER & Liquid Clustering',
        stage: '2. Intermediate',
        duration: '20 min',
        summary:
          'Eliminate small files and accelerate selective queries by replacing rigid partitioning + ZORDER with adaptive Liquid Clustering.',
        keyPoints: [
          'Liquid Clustering (`CLUSTER BY`) adapts data layout incrementally without rewriting whole partitions',
          'Use `CLUSTER BY AUTO` with Predictive Optimization on Unity Catalog Managed tables',
          'Avoid combining `PARTITIONED BY` with `CLUSTER BY` on the same table',
        ],
        snippetLabel: 'Enabling Liquid Clustering',
        code: `CREATE TABLE prod.silver.fct_events (
  event_id STRING,
  tenant_id BIGINT,
  event_date DATE,
  payload STRING
)
CLUSTER BY (tenant_id, event_date);

OPTIMIZE prod.silver.fct_events;`,
        practiceKey: 'topRank',
      },
      {
        title: 'Time Travel, VACUUM & Change Data Feed (CDF)',
        stage: '2. Intermediate',
        duration: '19 min',
        summary:
          'Query historical table versions, clean obsolete Parquet files safely with `VACUUM`, and stream row-level changes via Change Data Feed.',
        keyPoints: [
          'Keep `VACUUM` retention at or above the default 7 days (`168 hours`) so active readers do not fail',
          'Enable `delta.enableChangeDataFeed = true` to propagate inserts, updates, and deletes downstream',
          'Use `RESTORE TABLE ... TO VERSION AS OF` to recover rapidly from bad pipeline deploys',
        ],
        snippetLabel: 'Reading Change Data Feed',
        code: `ALTER TABLE prod.silver.orders
  SET TBLPROPERTIES (delta.enableChangeDataFeed = true);

SELECT order_id, _change_type, _commit_version
FROM table_changes('prod.silver.orders', 12, 18);`,
        practiceKey: 'dedupe',
      },
      {
        title: 'Databricks Workflows: Multi-Task DAGs & Triggers',
        stage: '3. Advanced & Production',
        duration: '18 min',
        summary:
          'Orchestrate notebooks, SQL tasks, dbt jobs, and conditional branches with file-arrival triggers and automated failure retries.',
        keyPoints: [
          'Share one Job Cluster across sequential tasks to avoid repeated 4-minute cluster spin-up delays',
          'Use File Arrival Triggers instead of polling cron schedules for lower latency and cost',
          'Pass small runtime parameters between tasks using `dbutils.jobs.taskValues`',
        ],
        snippetLabel: 'Passing Task Values Between Job Steps',
        code: `# Upstream task
dbutils.jobs.taskValues.set(key="processed_rows", value=145200)

# Downstream task
rows = dbutils.jobs.taskValues.get(taskKey="ingest_orders", key="processed_rows", default=0)`,
        practiceKey: 'batchSum',
      },
      {
        title: 'Fine-Grained Security: Row Filters & Column Masks',
        stage: '3. Advanced & Production',
        duration: '19 min',
        summary:
          'Implement row-level multi-tenancy and PII masking directly inside Unity Catalog using SQL UDFs attached to governed tables.',
        keyPoints: [
          'Define reusable SQL functions returning boolean for Row Filters or masked strings for Column Masks',
          'Use `IS_ACCOUNT_GROUP_MEMBER("pii_authorized")` rather than hardcoding individual users',
          'Policies apply uniformly across Spark, Databricks SQL, and BI connectors',
        ],
        snippetLabel: 'Unity Catalog Column Mask Function',
        code: `CREATE OR REPLACE FUNCTION prod.gov.mask_ssn(ssn STRING)
RETURN CASE
  WHEN is_account_group_member('compliance_admins') THEN ssn
  ELSE CONCAT('***-**-', RIGHT(ssn, 4))
END;

ALTER TABLE prod.silver.employees
  ALTER COLUMN ssn SET MASK prod.gov.mask_ssn;`,
        practiceKey: 'normalizeEmails',
      },
      {
        title: 'Databricks Asset Bundles (DABs) for CI/CD',
        stage: '3. Advanced & Production',
        duration: '22 min',
        summary:
          'Manage Databricks jobs, pipelines, and Unity Catalog targets as versioned infrastructure-as-code with `databricks bundle deploy`.',
        keyPoints: [
          'Define workflows, clusters, and variables declaratively in `databricks.yml`',
          'Deploy isolated `dev` targets per developer with prefixed schemas before merging to `prod`',
          'Run `databricks bundle validate` inside GitHub Actions on every pull request',
        ],
        snippetLabel: 'databricks.yml Bundle Config',
        code: `bundle:
  name: orders_lakehouse
targets:
  dev:
    mode: development
    default: true
  prod:
    mode: production
    workspace:
      host: https://adb-prod.azuredatabricks.net`,
        practiceKey: 'validatePort',
      },
      {
        title: 'Photon, Deletion Vectors & System Tables Observability',
        stage: '3. Advanced & Production',
        duration: '21 min',
        summary:
          'Speed up `MERGE` and `DELETE` operations with Deletion Vectors and audit job spend and table health using `system.billing.usage`.',
        keyPoints: [
          'Deletion Vectors mark deleted rows in bitmap files instead of rewriting entire Parquet files',
          'Query `system.billing.usage` and `system.lakeflow.job_run_timeline` to track DBU cost per job',
          'Combine Predictive Optimization with System Tables for hands-off lakehouse maintenance',
        ],
        snippetLabel: 'DBU Cost Audit via System Tables',
        code: `SELECT usage_metadata.job_id,
       sku_name,
       ROUND(SUM(usage_quantity), 2) AS total_dbus
FROM system.billing.usage
WHERE usage_date >= CURRENT_DATE() - INTERVAL 7 DAYS
GROUP BY 1, 2
ORDER BY total_dbus DESC;`,
        practiceKey: 'topRank',
      },
    ],
  }),

  buildTrack({
    slug: 'kafka',
    domain: 'Data Engineering',
    title: 'Apache Kafka & Real-Time Streaming',
    level: 'Advanced',
    blurb:
      'Design resilient event-driven architectures: topics, partitions, consumer groups, Schema Registry, Debezium CDC, Kafka Streams, and KRaft operations.',
    outcomes: [
      'Architect partitioned Kafka topics with strong ordering and durability guarantees',
      'Build schema-safe producers, CDC pipelines with Kafka Connect, and stateful Kafka Streams',
      'Handle poison pills with DLQs, tune consumer lag, and operate KRaft clusters in production',
    ],
    episodes: [
      {
        title: 'Event Streaming Basics: Brokers, Topics & Partitions',
        stage: '1. Foundations',
        duration: '17 min',
        summary:
          'Learn how Kafka stores immutable append-only commit logs partitioned across brokers for horizontal throughput and replayability.',
        keyPoints: [
          'Topics split into ordered, immutable partitions spread across multiple broker nodes',
          'Ordering is guaranteed only within a single partition, never globally across partitions',
          'Consumers read offsets independently without deleting messages for other subscribers',
        ],
        snippetLabel: 'Creating a Partitioned Topic',
        code: `kafka-topics.sh --bootstrap-server localhost:9092 \\
  --create --topic orders.events \\
  --partitions 12 \\
  --replication-factor 3`,
        practiceKey: 'dedupe',
      },
      {
        title: 'Producers, Message Keys & Ordering Guarantees',
        stage: '1. Foundations',
        duration: '18 min',
        summary:
          'Route related events to the same partition using keys, batch records efficiently, and prevent out-of-order retries with idempotent producers.',
        keyPoints: [
          'Use an entity key like `order_id` or `customer_id` so state updates stay ordered per entity',
          'Enable `enable.idempotence=true` so network retries never duplicate broker writes',
          'Tune `linger.ms` and `compression.type=lz4` or `zstd` for high-throughput batching',
        ],
        snippetLabel: 'Idempotent Python Kafka Producer',
        code: `from confluent_kafka import Producer

producer = Producer({
    "bootstrap.servers": "kafka:9092",
    "acks": "all",
    "enable.idempotence": True,
    "compression.type": "zstd",
    "linger.ms": 10,
})
producer.produce("orders.events", key="ord_101", value=b'{"amount": 95}')
producer.flush()`,
        practiceKey: 'cleanRows',
      },
      {
        title: 'Consumers, Consumer Groups & Offset Commits',
        stage: '1. Foundations',
        duration: '19 min',
        summary:
          'Scale parallel stream consumption across consumer instances in a group and avoid data loss from premature auto-commits.',
        keyPoints: [
          'Each partition is assigned to at most one consumer inside a given `group.id`',
          'Disable `enable.auto.commit` for critical pipelines and commit offsets only after downstream writes succeed',
          'Max parallelism in one consumer group equals the topic partition count',
        ],
        snippetLabel: 'Manual Offset Commit Consumer',
        code: `consumer.subscribe(["orders.events"])
while True:
    msg = consumer.poll(1.0)
    if msg is None or msg.error():
        continue
    process_event(msg.value())
    consumer.commit(message=msg, asynchronous=False)`,
        practiceKey: 'dedupe',
      },
      {
        title: 'Delivery Semantics: At-Most, At-Least & Exactly-Once',
        stage: '1. Foundations',
        duration: '20 min',
        summary:
          'Understand when to pair at-least-once delivery with idempotent database sinks versus enabling Kafka transactional Exactly-Once Semantics (EOS).',
        keyPoints: [
          'At-least-once + idempotent upsert (`MERGE` / `ON CONFLICT`) is simpler and faster for most sinks',
          'Kafka EOS (`transactional.id` + `read_committed`) guarantees atomic consume-transform-produce inside Kafka',
          'Downstream external APIs still require idempotency keys even with Kafka EOS',
        ],
        snippetLabel: 'Transactional Read-Process-Write Config',
        code: `# Producer transactional config for Kafka-to-Kafka EOS
bootstrap.servers=kafka:9092
enable.idempotence=true
transactional.id=orders-enrichment-tx-1

# Downstream consumer must isolate uncommitted writes
isolation.level=read_committed`,
        practiceKey: 'dedupe',
      },
      {
        title: 'Schema Registry, Avro/Protobuf & Compatibility Modes',
        stage: '2. Intermediate',
        duration: '19 min',
        summary:
          'Prevent broken downstream pipelines by enforcing versioned Avro/Protobuf contracts and `BACKWARD` compatibility rules in Schema Registry.',
        keyPoints: [
          'Messages carry a 5-byte magic header + schema ID instead of repeating field names per event',
          '`BACKWARD` compatibility lets updated consumers read older historical messages safely',
          'Always provide default values when adding new fields to an evolving schema',
        ],
        snippetLabel: 'Backward-Compatible Avro Evolution',
        code: `{
  "type": "record",
  "name": "OrderCreated",
  "namespace": "com.shop.events",
  "fields": [
    { "name": "order_id", "type": "string" },
    { "name": "amount_cents", "type": "long" },
    { "name": "currency", "type": "string", "default": "USD" }
  ]
}`,
        practiceKey: 'normalizeEmails',
      },
      {
        title: 'Kafka Connect: Debezium CDC & Cloud Sink Connectors',
        stage: '2. Intermediate',
        duration: '22 min',
        summary:
          'Stream every Postgres `INSERT`, `UPDATE`, and `DELETE` into Kafka in real time using Debezium without writing custom polling scripts.',
        keyPoints: [
          'Debezium reads database transaction logs (WAL/binlog) with minimal load on OLTP primaries',
          'Use Single Message Transforms (`ExtractNewRecordState`) to unwrap CDC envelopes when needed',
          'Pair source connectors with S3/Iceberg/Snowflake Sink connectors for zero-code lake ingestion',
        ],
        snippetLabel: 'Debezium Postgres Connector Config',
        code: `{
  "name": "pg-orders-cdc",
  "config": {
    "connector.class": "io.debezium.connector.postgresql.PostgresConnector",
    "database.hostname": "prod-pg.internal",
    "database.dbname": "shop",
    "table.include.list": "public.orders",
    "topic.prefix": "cdc",
    "slot.name": "debezium_orders_slot"
  }
}`,
        practiceKey: 'dedupe',
      },
      {
        title: 'Kafka Streams: Stateless vs Stateful Transformations',
        stage: '2. Intermediate',
        duration: '21 min',
        summary:
          'Process streams inside lightweight JVM microservices using `filter`, `mapValues`, RocksDB state stores, and KTable aggregations.',
        keyPoints: [
          'KStreams model unbounded event logs; KTables model the latest materialized state per key',
          'Stateful aggregations persist local RocksDB state backed by Kafka changelog topics for recovery',
          'Use `mapValues` instead of `map` when keys do not change to avoid unnecessary repartition topics',
        ],
        snippetLabel: 'Kafka Streams Stateful Count',
        code: `KStream<String, Order> orders = builder.stream("orders.events");
orders
  .filter((k, v) -> v.amount() > 0)
  .groupBy((k, v) -> v.country())
  .count(Materialized.as("orders-by-country-store"))
  .toStream()
  .to("orders.country.counts");`,
        practiceKey: 'batchSum',
      },
      {
        title: 'Windowing, Stream-Table Joins & Grace Periods',
        stage: '2. Intermediate',
        duration: '23 min',
        summary:
          'Aggregate tumbling and hopping time windows accurately while handling out-of-order late events via `grace()` periods.',
        keyPoints: [
          'Tumbling windows are fixed non-overlapping intervals; hopping windows overlap by advance step',
          'Always set an explicit `grace()` duration so late arrivals update window state before finalization',
          'Enrich high-volume streams against slow-changing dimensions using Stream-GlobalKTable joins',
        ],
        snippetLabel: '5-Minute Tumbling Window with Grace',
        code: `TimeWindows window = TimeWindows.ofSizeAndGrace(
    Duration.ofMinutes(5),
    Duration.ofMinutes(1)
);
orders
  .groupByKey()
  .windowedBy(window)
  .aggregate(() -> 0L, (k, v, agg) -> agg + v.amount());`,
        practiceKey: 'movingWindow',
      },
      {
        title: 'KRaft Mode, Replication, ISR & acks=all Durability',
        stage: '3. Advanced & Production',
        duration: '20 min',
        summary:
          'Eliminate ZooKeeper with KRaft quorum controllers and guarantee zero committed-data loss using `replication.factor=3`, `min.insync.replicas=2`, and `acks=all`.',
        keyPoints: [
          'KRaft stores cluster metadata in an internal Raft-replicated `__cluster_metadata` log',
          'Never set `acks=all` without `min.insync.replicas >= 2` on a 3-replica topic',
          'Keep `unclean.leader.election.enable=false` to prevent silent data loss during broker outages',
        ],
        snippetLabel: 'Zero-Data-Loss Durability Settings',
        code: `# Topic-level durability
replication.factor=3
min.insync.replicas=2
unclean.leader.election.enable=false

# Producer durability
acks=all
retries=2147483647`,
        practiceKey: 'validatePort',
      },
      {
        title: 'Dead Letter Queues (DLQ), Retries & Poison Pills',
        stage: '3. Advanced & Production',
        duration: '19 min',
        summary:
          'Prevent one malformed JSON message from stalling an entire partition forever by routing failures through non-blocking retry topics and DLQs.',
        keyPoints: [
          'Never block a Kafka consumer loop indefinitely retrying a deserialization or schema error',
          'Attach original topic, partition, offset, and stack trace headers when publishing to `.dlq`',
          'Alert on DLQ message arrivals and build a replay tool once the bug is fixed',
        ],
        snippetLabel: 'Publishing Poison Pills to DLQ',
        code: `def handle_record(msg, dlq_producer):
    try:
        payload = parse_order(msg.value())
        write_to_sink(payload)
    except ValueError as err:
        dlq_producer.produce(
            "orders.events.dlq",
            key=msg.key(),
            value=msg.value(),
            headers={"error": str(err), "src_offset": str(msg.offset())},
        )`,
        practiceKey: 'cleanRows',
      },
      {
        title: 'Consumer Lag, Rebalancing & Cooperative Sticky Assignor',
        stage: '3. Advanced & Production',
        duration: '21 min',
        summary:
          'Diagnose growing consumer lag and eliminate stop-the-world consumer group pauses using `CooperativeStickyAssignor` and static membership.',
        keyPoints: [
          'Eager rebalancing revokes all partitions across the group; cooperative rebalancing moves only needed partitions',
          'Set `group.instance.id` for static membership to avoid rebalances during rolling pod restarts',
          'Monitor `records-lag-max` alongside `max.poll.interval.ms` to spot slow downstream sinks',
        ],
        snippetLabel: 'Cooperative Rebalance Consumer Config',
        code: `partition.assignment.strategy=org.apache.kafka.clients.consumer.CooperativeStickyAssignor
group.instance.id=orders-worker-pod-01
session.timeout.ms=45000
max.poll.interval.ms=300000`,
        practiceKey: 'validatePort',
      },
      {
        title: 'Production Operations: Retention, Compaction & Tiered Storage',
        stage: '3. Advanced & Production',
        duration: '20 min',
        summary:
          'Configure time/size retention vs `cleanup.policy=compact` for changelog topics and offload older log segments cheaply to S3 Tiered Storage.',
        keyPoints: [
          'Log compaction retains the latest value for every key while reclaiming older duplicate offsets',
          'Send a `null` payload (tombstone) to delete a key from a compacted topic',
          'Tiered Storage decouples long-term Kafka retention from expensive local broker NVMe disks',
        ],
        snippetLabel: 'Compacted + Tiered Topic Config',
        code: `kafka-configs.sh --bootstrap-server kafka:9092 \\
  --alter --entity-type topics --entity-name customer.profiles \\
  --add-config cleanup.policy=compact,min.cleanable.dirty.ratio=0.3,remote.storage.enable=true`,
        practiceKey: 'topRank',
      },
    ],
  }),

  buildTrack({
    slug: 'airflow',
    domain: 'Data Engineering',
    title: 'Apache Airflow & Orchestration',
    level: 'Intermediate',
    blurb:
      'Build reliable, testable data orchestration with Airflow TaskFlow API, dynamic task mapping, deferrable sensors, Datasets, and KubernetesExecutor.',
    outcomes: [
      'Author clean, idempotent DAGs using the modern TaskFlow API and core operators',
      'Scale workflows with Dynamic Task Mapping, Deferrable Operators, and Dataset triggers',
      'Deploy, test, and harden Airflow with KubernetesExecutor and CI/CD best practices',
    ],
    episodes: [
      {
        title: 'Airflow Architecture: Scheduler, Executor & Metadata DB',
        stage: '1. Foundations',
        duration: '17 min',
        summary:
          'Understand how the DAG Processor, Scheduler, Triggerer, Workers, and Metadata DB coordinate every task state transition.',
        keyPoints: [
          'Keep top-level DAG Python files lightweight—never run SQL queries or API calls at parse time',
          'The Scheduler parses DAGs continuously and queues runnable task instances based on dependencies',
          'The Triggerer service executes lightweight async deferrable tasks without tying up worker slots',
        ],
        snippetLabel: 'Safe Top-Level DAG Structure',
        code: `from datetime import datetime
from airflow.decorators import dag, task

@dag(start_date=datetime(2026, 1, 1), schedule="@daily", catchup=False)
def daily_orders_pipeline():
    @task
    def extract():
        # Heavy I/O runs inside task, never at module import time
        return {"rows": 1200}

    extract()

daily_orders_pipeline()`,
        practiceKey: 'cleanRows',
      },
      {
        title: 'Writing Clean DAGs with the TaskFlow API (@dag, @task)',
        stage: '1. Foundations',
        duration: '16 min',
        summary:
          'Replace verbose PythonOperator boilerplate with `@dag` and `@task` decorators that wire dependencies and small metadata cleanly.',
        keyPoints: [
          'Calling one `@task` function inside another automatically creates upstream/downstream edges',
          'Use `>>` bitshift operators when chaining classic SQL or Bash operators alongside `@task` functions',
          'Tag DAGs by domain and owner so teams can filter the UI cleanly',
        ],
        snippetLabel: 'TaskFlow Extract-Transform-Load DAG',
        code: `@dag(schedule="@hourly", start_date=datetime(2026, 1, 1), catchup=False, tags=["orders"])
def orders_taskflow():
    @task
    def fetch_batch_ids() -> list[int]:
        return [101, 102, 103]

    @task
    def summarize(ids: list[int]) -> int:
        return len(ids)

    summarize(fetch_batch_ids())

orders_taskflow()`,
        practiceKey: 'batchSum',
      },
      {
        title: 'Scheduling, Logical Dates, catchup & Idempotency',
        stage: '1. Foundations',
        duration: '19 min',
        summary:
          'Demystify Airflow `data_interval_start`, `data_interval_end`, and `catchup` so backfills process exact historical windows.',
        keyPoints: [
          'A daily DAG scheduled for `2026-11-01` runs after `2026-11-01 23:59` completes the interval',
          'Use `{{ data_interval_start }}` and `{{ data_interval_end }}` templates instead of `date.today()`',
          'Set `catchup=False` unless you intentionally want historical intervals scheduled on deploy',
        ],
        snippetLabel: 'Interval-Driven Idempotent SQL Task',
        code: `DELETE FROM gold.daily_sales
WHERE sale_date = '{{ ds }}';

INSERT INTO gold.daily_sales
SELECT DATE(created_at) AS sale_date, SUM(amount)
FROM silver.orders
WHERE created_at >= '{{ data_interval_start }}'
  AND created_at <  '{{ data_interval_end }}'
GROUP BY 1;`,
        practiceKey: 'movingWindow',
      },
      {
        title: 'Core Operators, Branching & Trigger Rules',
        stage: '1. Foundations',
        duration: '18 min',
        summary:
          'Route conditional workflows with `@task.branch` and combine downstream notification tasks accurately using `TriggerRule`.',
        keyPoints: [
          'Tasks downstream of a branch need `trigger_rule="none_failed_min_one_success"` to avoid being skipped',
          'Use `EmptyOperator` as clean join markers before downstream stages',
          'Keep heavy compute out of Airflow workers by delegating to Spark, Snowflake, or dbt operators',
        ],
        snippetLabel: 'BranchPythonOperator & Join Rule',
        code: `from airflow.decorators import task
from airflow.utils.trigger_rule import TriggerRule

@task.branch
def choose_path(row_count: int) -> str:
    return "run_heavy_etl" if row_count > 0 else "skip_empty_batch"

@task(trigger_rule=TriggerRule.NONE_FAILED_MIN_ONE_SUCCESS)
def publish_status():
    print("Batch completed")`,
        practiceKey: 'validatePort',
      },
      {
        title: 'Sensors vs Deferrable Operators (Zero-Slot Waiting)',
        stage: '2. Intermediate',
        duration: '18 min',
        summary:
          'Stop wasting worker slots on `poke` sensors by adopting `mode="reschedule"` and async Deferrable Operators (`deferrable=True`).',
        keyPoints: [
          'Classic `poke` sensors occupy a worker slot for the entire wait duration and risk deadlocks',
          'Deferrable operators suspend the task and offload polling to the asyncio Triggerer process',
          'Always configure a `timeout` and `soft_fail` policy on external dependency sensors',
        ],
        snippetLabel: 'Deferrable S3 Key Sensor',
        code: `from airflow.providers.amazon.aws.sensors.s3 import S3KeySensor

wait_for_landing = S3KeySensor(
    task_id="wait_for_orders_file",
    bucket_name="prod-landing",
    bucket_key="orders/{{ ds }}/ready.flag",
    deferrable=True,
    poke_interval=60,
    timeout=3600,
)`,
        practiceKey: 'validatePort',
      },
      {
        title: 'XComs, Connections & Secrets Backends Safely',
        stage: '2. Intermediate',
        duration: '17 min',
        summary:
          'Pass small metadata via XComs without blowing up the Metadata DB, and pull credentials securely from AWS Secrets Manager or Vault.',
        keyPoints: [
          'Never pass raw DataFrames or megabytes of JSON through XCom—store data in S3/GCS and pass the URI',
          'Load environment variables or Secrets Backends rather than calling `Variable.get()` at top level',
          'Access connections inside task execution via Hooks (`PostgresHook`, `S3Hook`)',
        ],
        snippetLabel: 'Passing Object Storage URI via XCom',
        code: `@task
def export_to_s3(ds: str) -> str:
    uri = f"s3://lake-temp/orders/{ds}/extract.parquet"
    # write file to uri...
    return uri

@task
def load_warehouse(s3_uri: str):
    print(f"Loading from {s3_uri}")`,
        practiceKey: 'normalizeEmails',
      },
      {
        title: 'Dynamic Task Mapping (.expand) for Parallel Fan-Out',
        stage: '2. Intermediate',
        duration: '20 min',
        summary:
          'Spawn dynamic parallel tasks at runtime for every region, tenant, or S3 file using `.expand()` and `.partial()`.',
        keyPoints: [
          'Use `.partial()` for constant arguments and `.expand()` for the dynamic list being mapped',
          'Dynamic mapping adapts automatically when upstream tasks discover varying numbers of partitions',
          'Set `max_active_tis_per_dag` so fan-out tasks do not overwhelm downstream APIs or warehouses',
        ],
        snippetLabel: 'Dynamic Fan-Out with expand()',
        code: `@task
def list_regions() -> list[str]:
    return ["us-east", "eu-west", "ap-south"]

@task(max_active_tis_per_dag=4)
def sync_region(bucket: str, region: str):
    print(f"Syncing {bucket}/{region}")

sync_region.partial(bucket="s3://prod-data").expand(region=list_regions())`,
        practiceKey: 'topRank',
      },
      {
        title: 'TaskGroups, Retries, SLAs & Failure Callbacks',
        stage: '2. Intermediate',
        duration: '17 min',
        summary:
          'Organize huge DAG graphs with `@task_group`, tune exponential retry backoffs, and send actionable Slack/PagerDuty alerts on failure.',
        keyPoints: [
          'Use `@task_group` instead of deprecated SubDAGs for clean UI grouping without deadlocks',
          'Enable `retry_exponential_backoff=True` for flaky external REST APIs',
          'Attach `on_failure_callback` at the DAG `default_args` level to alert with log URLs',
        ],
        snippetLabel: 'Retry & Failure Alert Config',
        code: `from datetime import timedelta

default_args = {
    "owner": "data-platform",
    "retries": 3,
    "retry_delay": timedelta(minutes=2),
    "retry_exponential_backoff": True,
    "on_failure_callback": notify_slack_on_failure,
}`,
        practiceKey: 'validatePort',
      },
      {
        title: 'Data-Aware Scheduling with Datasets & Asset Events',
        stage: '3. Advanced & Production',
        duration: '19 min',
        summary:
          'Decouple producer and consumer DAGs cleanly so downstream marts trigger immediately when upstream tables finish updating.',
        keyPoints: [
          'Declare `Dataset("s3://lake/silver/orders")` in `outlets=[...]` on producer tasks',
          'Consumer DAGs subscribe via `schedule=[orders_dataset]` instead of brittle cron offsets',
          'Combine multiple Datasets with `&` or `|` in Airflow 2.9+ conditional scheduling',
        ],
        snippetLabel: 'Dataset Producer & Consumer DAGs',
        code: `from airflow.datasets import Dataset

silver_orders = Dataset("iceberg://prod.silver.orders")

# Producer task
@task(outlets=[silver_orders])
def build_silver_orders():
    pass

# Consumer DAG triggers automatically upon update
@dag(schedule=[silver_orders], start_date=datetime(2026, 1, 1), catchup=False)
def gold_revenue_mart():
    pass`,
        practiceKey: 'dedupe',
      },
      {
        title: 'Custom Hooks & Operators for Platform Standards',
        stage: '3. Advanced & Production',
        duration: '18 min',
        summary:
          'Package internal API clients, quality gates, and custom warehouse loaders into reusable `BaseHook` and `BaseOperator` classes.',
        keyPoints: [
          'Put authentication and connection handling in a `BaseHook`; put execution logic in a `BaseOperator`',
          'Declare `template_fields` on custom operators so Jinja variables like `{{ ds }}` render automatically',
          'Distribute internal plugins as versioned Python wheel packages across Airflow images',
        ],
        snippetLabel: 'Custom Templated Operator',
        code: `from airflow.models import BaseOperator

class QualityCheckOperator(BaseOperator):
    template_fields = ("table_name", "run_date")

    def __init__(self, table_name: str, run_date: str, **kwargs):
        super().__init__(**kwargs)
        self.table_name = table_name
        self.run_date = run_date

    def execute(self, context):
        self.log.info("Validating %s for %s", self.table_name, self.run_date)`,
        practiceKey: 'cleanRows',
      },
      {
        title: 'Executors Compared: Local, Celery & KubernetesExecutor',
        stage: '3. Advanced & Production',
        duration: '20 min',
        summary:
          'Choose the right Airflow execution backend for dependency isolation, autoscaling, and cost efficiency in production.',
        keyPoints: [
          '`CeleryExecutor` gives sub-second task startup for high-volume small Python tasks',
          '`KubernetesExecutor` spins up an isolated pod per task with custom Docker images and GPU/RAM limits',
          'Use `CeleryKubernetesExecutor` or `@task.kubernetes` to mix fast tasks and heavy isolated containers',
        ],
        snippetLabel: 'Per-Task Kubernetes Pod Override',
        code: `@task(
    executor_config={
        "pod_override": {
            "spec": {
                "containers": [{
                    "name": "base",
                    "resources": {"requests": {"memory": "4Gi", "cpu": "2"}},
                }]
            }
        }
    }
)
def heavy_ml_scoring():
    pass`,
        practiceKey: 'topRank',
      },
      {
        title: 'Testing DAGs, CI/CD & Production Hardening',
        stage: '3. Advanced & Production',
        duration: '21 min',
        summary:
          'Catch import errors, cycles, and missing tags before production using `DagBag` pytest suites, pools, and priority weights.',
        keyPoints: [
          'Run `DagBag` validation in CI to verify zero import errors, zero cycles, and parse time under 2s',
          'Use Airflow `Pools` to cap concurrent connections against fragile source databases',
          'Separate DAG unit tests (mocked hooks) from staging integration runs',
        ],
        snippetLabel: 'Pytest DagBag Validation Suite',
        code: `from airflow.models import DagBag

def test_no_import_errors_or_cycles():
    dag_bag = DagBag(dag_folder="dags/", include_examples=False)
    assert dag_bag.import_errors == {}
    assert len(dag_bag.dags) > 0`,
        practiceKey: 'validatePort',
      },
    ],
  }),

  buildTrack({
    slug: 'iceberg-lakehouse',
    domain: 'Data Engineering',
    title: 'Apache Iceberg & Open Table Formats',
    level: 'Advanced',
    blurb:
      'Build vendor-neutral open lakehouses with Apache Iceberg: metadata trees, hidden partitioning, time travel, WAP branching, compaction, and multi-engine interoperability.',
    outcomes: [
      'Explain Iceberg catalogs, metadata files, manifest lists, and snapshot isolation',
      'Leverage hidden partitioning, safe schema evolution, Copy-on-Write vs Merge-on-Read, and WAP',
      'Operate production Iceberg tables with compaction, orphan cleanup, and multi-engine reads',
    ],
    episodes: [
      {
        title: 'Why Open Table Formats? Limitations of Hive Tables',
        stage: '1. Foundations',
        duration: '16 min',
        summary:
          'See why Hive directory-based Parquet tables struggle with concurrent writes, slow S3 listings, and rigid partitioning—and how Iceberg solves them.',
        keyPoints: [
          'Hive tracks partitions by directory listing; Iceberg tracks every file in immutable metadata snapshots',
          'Optimistic concurrency control enables safe atomic commits across multiple writers',
          'Open table formats prevent lock-in by letting Spark, Trino, Flink, and Snowflake share one copy of data',
        ],
        snippetLabel: 'Creating a Managed Iceberg Table',
        code: `CREATE TABLE lakehouse.silver.orders (
  order_id STRING,
  customer_id BIGINT,
  amount DECIMAL(12, 2),
  order_ts TIMESTAMP
)
USING iceberg
PARTITIONED BY (days(order_ts));`,
        practiceKey: 'cleanRows',
      },
      {
        title: 'Iceberg Metadata Tree: Catalog, Snapshots & Manifests',
        stage: '1. Foundations',
        duration: '20 min',
        summary:
          'Trace a query from Catalog pointer -> Metadata JSON -> Manifest List -> Manifest Files -> Parquet data files with min/max column pruning.',
        keyPoints: [
          'The Catalog holds an atomic pointer to the current `metadata.json` file',
          'Manifest Lists enable partition-level pruning; Manifests hold per-file min/max bounds for skipping',
          'Query Iceberg metadata tables (`$snapshots`, `$files`, `$manifests`) directly in SQL',
        ],
        snippetLabel: 'Inspecting Iceberg Metadata Tables',
        code: `SELECT snapshot_id, committed_at, operation, summary
FROM lakehouse.silver.orders.snapshots
ORDER BY committed_at DESC
LIMIT 5;

SELECT file_path, record_count, file_size_in_bytes
FROM lakehouse.silver.orders.files;`,
        practiceKey: 'topRank',
      },
      {
        title: 'Creating, Reading & Writing Iceberg with Spark & Trino',
        stage: '1. Foundations',
        duration: '18 min',
        summary:
          'Configure Spark Iceberg catalog extensions, write versioned batches atomically, and query the exact same table simultaneously from Trino.',
        keyPoints: [
          'Configure `IcebergSparkSessionExtensions` for `MERGE INTO`, `CALL` procedures, and time travel',
          'Prefer `mergeSchema` options only during controlled pipeline rollouts',
          'Engines read snapshot metadata independently without waiting on a central compute coordinator',
        ],
        snippetLabel: 'Spark Iceberg Catalog Configuration',
        code: `spark = (
    SparkSession.builder
    .config("spark.sql.extensions", "org.apache.iceberg.spark.extensions.IcebergSparkSessionExtensions")
    .config("spark.sql.catalog.lakehouse", "org.apache.iceberg.spark.SparkCatalog")
    .config("spark.sql.catalog.lakehouse.type", "rest")
    .config("spark.sql.catalog.lakehouse.uri", "http://polaris:8181/api/catalog")
    .getOrCreate()
)`,
        practiceKey: 'batchSum',
      },
      {
        title: 'Hidden Partitioning & Partition Evolution Without Rewrites',
        stage: '1. Foundations',
        duration: '19 min',
        summary:
          'Eliminate user errors from manual date-string partition columns and evolve partitioning from `months(ts)` to `days(ts)` without rewriting old data.',
        keyPoints: [
          'Iceberg transforms (`years`, `months`, `days`, `bucket(16, id)`, `truncate`) derive partitions automatically',
          'Queries filtering on `order_ts` automatically prune partitions without extra `order_date` filters',
          '`ALTER TABLE ... ADD PARTITION FIELD` applies the new layout forward with zero downtime',
        ],
        snippetLabel: 'Evolving Iceberg Partition Spec',
        code: `ALTER TABLE lakehouse.silver.orders
  ADD PARTITION FIELD bucket(16, customer_id);

-- Old data keeps its original partition layout; new writes use both`,
        practiceKey: 'dedupe',
      },
      {
        title: 'Safe Schema Evolution via Unique Column IDs',
        stage: '2. Intermediate',
        duration: '17 min',
        summary:
          'Add, rename, drop, reorder, and widen columns safely in Iceberg without ever resurrecting deleted data or breaking historical Parquet files.',
        keyPoints: [
          'Every column has a permanent integer field ID, so renaming columns never loses history',
          'Dropping and re-adding a column with the same name gets a fresh ID (no zombie data)',
          'Compatible type promotions like `int -> long` and `float -> double` happen as instant metadata updates',
        ],
        snippetLabel: 'Zero-Copy Metadata Schema Evolution',
        code: `ALTER TABLE lakehouse.silver.orders
  RENAME COLUMN amount TO gross_amount;

ALTER TABLE lakehouse.silver.orders
  ALTER COLUMN gross_amount TYPE DECIMAL(18, 2);

ALTER TABLE lakehouse.silver.orders
  ADD COLUMN currency STRING AFTER gross_amount;`,
        practiceKey: 'normalizeEmails',
      },
      {
        title: 'Time Travel, Tags & Branching (Write-Audit-Publish)',
        stage: '2. Intermediate',
        duration: '22 min',
        summary:
          'Stage incoming batches on an isolated Iceberg branch, run data quality audits, and fast-forward `main` only when checks pass.',
        keyPoints: [
          'Write-Audit-Publish (WAP) prevents downstream consumers from ever seeing unvalidated batches',
          'Create immutable Tags for monthly financial close or ML training reproducibility',
          'Roll back broken production commits instantaneously with `rollback_to_snapshot`',
        ],
        snippetLabel: 'WAP Branching & Fast-Forward',
        code: `ALTER TABLE lakehouse.silver.orders CREATE BRANCH audit_stage;

-- Write and run quality checks on branch:
INSERT INTO lakehouse.silver.orders.branch_audit_stage
SELECT * FROM staging.new_orders;

-- Promote only after assertions pass:
CALL lakehouse.system.fast_forward('silver.orders', 'main', 'audit_stage');`,
        practiceKey: 'cleanRows',
      },
      {
        title: 'Row-Level Updates & Deletes: CoW vs MoR',
        stage: '2. Intermediate',
        duration: '21 min',
        summary:
          'Balance write latency vs read performance for GDPR deletes and CDC upserts using Copy-on-Write vs Merge-on-Read delete files.',
        keyPoints: [
          'Copy-on-Write (CoW) rewrites affected Parquet files immediately—best for batch reads & low update churn',
          'Merge-on-Read (MoR) writes tiny positional or equality delete files—best for streaming CDC/upserts',
          'Configure `write.merge.mode` independently from `write.delete.mode` per table workload',
        ],
        snippetLabel: 'Configuring Merge-on-Read for CDC',
        code: `ALTER TABLE lakehouse.silver.orders SET TBLPROPERTIES (
  'format-version' = '2',
  'write.delete.mode' = 'merge-on-read',
  'write.update.mode' = 'merge-on-read',
  'write.merge.mode' = 'merge-on-read'
);`,
        practiceKey: 'dedupe',
      },
      {
        title: 'Iceberg Catalogs Compared: REST, Glue, Polaris & Nessie',
        stage: '2. Intermediate',
        duration: '18 min',
        summary:
          'Pick the right catalog implementation for atomic commits, cross-engine credential vending, and multi-table Git-like branching.',
        keyPoints: [
          'REST Catalog is the industry standard for interoperable engines and server-side credential vending',
          'Apache Polaris (incubating) brings open-source RBAC and multi-engine governance to REST catalogs',
          'Project Nessie enables cross-table atomic commits and Git-like branches across the entire lakehouse',
        ],
        snippetLabel: 'Trino Iceberg REST Catalog Properties',
        code: `connector.name=iceberg
iceberg.catalog.type=rest
iceberg.rest-catalog.uri=https://catalog.internal/api/catalog
iceberg.rest-catalog.security=OAUTH2
fs.native-s3.enabled=true`,
        practiceKey: 'validatePort',
      },
      {
        title: 'Compaction: rewrite_data_files & Manifest Rewrites',
        stage: '3. Advanced & Production',
        duration: '21 min',
        summary:
          'Keep Iceberg queries blazing fast by compacting small streaming files into 512 MB blocks, merging MoR delete files, and rewriting manifests.',
        keyPoints: [
          'Use `binpack` for fast file sizing or `sort` / `zorder` to colocate frequently filtered keys',
          'Compacting MoR tables folds positional delete files back into clean Parquet files',
          'Run `rewrite_manifests` when frequent streaming commits create thousands of tiny manifest files',
        ],
        snippetLabel: 'Binpack & Sort Compaction Procedures',
        code: `CALL lakehouse.system.rewrite_data_files(
  table => 'silver.orders',
  strategy => 'sort',
  sort_order => 'zorder(customer_id, order_ts)',
  options => map('target-file-size-bytes', '536870912')
);

CALL lakehouse.system.rewrite_manifests('silver.orders');`,
        practiceKey: 'topRank',
      },
      {
        title: 'Snapshot Expiration & Orphan File Cleanup',
        stage: '3. Advanced & Production',
        duration: '18 min',
        summary:
          'Control object storage bills by expiring old snapshots safely and removing unreferenced Parquet files left by failed Spark/Flink jobs.',
        keyPoints: [
          'Deleting a row or running compaction does not free S3 space until old snapshots expire',
          'Always run `expire_snapshots` before `remove_orphan_files`',
          'Keep `older_than` at least 24–72 hours in `remove_orphan_files` to avoid deleting files from in-flight writers',
        ],
        snippetLabel: 'Safe Expiration & Orphan Cleanup',
        code: `CALL lakehouse.system.expire_snapshots(
  table => 'silver.orders',
  older_than => TIMESTAMP '2026-11-24 00:00:00',
  retain_last => 10
);

CALL lakehouse.system.remove_orphan_files(
  table => 'silver.orders',
  older_than => TIMESTAMP '2026-11-29 00:00:00'
);`,
        practiceKey: 'movingWindow',
      },
      {
        title: 'Iceberg v2/v3: Deletion Vectors & Sort Orders',
        stage: '3. Advanced & Production',
        duration: '19 min',
        summary:
          'Explore modern Iceberg spec advancements including Puffin statistics sketches, Deletion Vectors (v3), and default write sort orders.',
        keyPoints: [
          'Set `ALTER TABLE ... WRITE ORDERED BY` so writers naturally cluster data before it even hits S3',
          'Puffin files store Theta sketches and Bloom filters for accurate cardinality and point-lookup skipping',
          'Iceberg v3 Deletion Vectors replace scattered positional delete files with compact Roaring bitmaps',
        ],
        snippetLabel: 'Setting Default Write Sort Order',
        code: `ALTER TABLE lakehouse.silver.orders
  WRITE ORDERED BY (tenant_id ASC, order_ts DESC NULLS LAST);`,
        practiceKey: 'topRank',
      },
      {
        title: 'Multi-Engine Interoperability: Flink, Spark, Trino & Snowflake',
        stage: '3. Advanced & Production',
        duration: '22 min',
        summary:
          'Run continuous Flink CDC ingestion, Spark heavy ML feature engineering, and Trino/Snowflake BI queries against one Iceberg table.',
        keyPoints: [
          'Pin a single shared REST Catalog so every engine commits atomically against the same metadata',
          'Schedule compaction in Spark on a cadence tuned to Flink checkpoint intervals',
          'Expose Iceberg tables as Externally Managed Iceberg Tables in Snowflake for zero-copy BI',
        ],
        snippetLabel: 'Snowflake Iceberg Table via External Catalog',
        code: `CREATE OR REPLACE ICEBERG TABLE analytics.silver_orders
  EXTERNAL_VOLUME = 's3_lakehouse_vol'
  CATALOG = 'polaris_rest_catalog'
  CATALOG_TABLE_NAME = 'silver.orders'
  AUTO_REFRESH = TRUE;`,
        practiceKey: 'batchSum',
      },
    ],
  }),
];
