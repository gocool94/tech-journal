import type { LessonContentOverride } from '../domainLabTypes';

export const DE_COURSE_CONTENT: Record<number, LessonContentOverride> = {
  1: {
    chapterIntro:
      'Transactional databases (OLTP) use row-oriented B-trees to commit single-order writes in milliseconds, whereas analytical warehouses (OLAP) store columns contiguously to scan millions of rows in seconds. In this lab, you will aggregate raw operational orders and customer dimensions into an analytical OLAP revenue cube.',
    sqlPractice: {
      title: 'Build an OLAP Revenue Cube from OLTP Orders',
      prompt:
        'Join `oltp_orders` with `dim_customers` to build a regional revenue cube. Keep only orders where `status = \'completed\'`, group by `region` and `segment`, and return `region`, `segment`, `order_count`, and `total_revenue` (rounded to 2 decimal places). Order results by `region ASC, segment ASC`.',
      hint: 'Filter `o.status = \'completed\'` in `WHERE`, join `dim_customers` on `customer_id`, and use `COUNT(*)` plus `ROUND(SUM(o.amount), 2)`.',
      dialectLabel: 'Data Eng SQL (DuckDB)',
      orderMatters: true,
      starterSql: `SELECT c.region,
       c.segment,
       COUNT(*) AS order_count,
       ROUND(SUM(o.amount), 2) AS total_revenue
FROM oltp_orders o
JOIN dim_customers c
  ON o.customer_id = c.customer_id
-- Filter for completed orders only and group into the OLAP cube
ORDER BY c.region ASC, c.segment ASC;`,
      solutionSql: `SELECT c.region,
       c.segment,
       COUNT(*) AS order_count,
       ROUND(SUM(o.amount), 2) AS total_revenue
FROM oltp_orders o
JOIN dim_customers c
  ON o.customer_id = c.customer_id
WHERE o.status = 'completed'
GROUP BY c.region, c.segment
ORDER BY c.region ASC, c.segment ASC;`,
      tests: [
        {
          name: 'Multi-region completed revenue cube',
          tables: [
            {
              name: 'oltp_orders',
              columns: [
                { name: 'order_id', type: 'INT' },
                { name: 'customer_id', type: 'INT' },
                { name: 'order_date', type: 'VARCHAR' },
                { name: 'status', type: 'VARCHAR' },
                { name: 'amount', type: 'DOUBLE' },
              ],
              rows: [
                [1, 101, '2026-04-01', 'completed', 120.5],
                [2, 102, '2026-04-01', 'completed', 250.0],
                [3, 101, '2026-04-02', 'cancelled', 99.0],
                [4, 103, '2026-04-02', 'completed', 79.5],
                [5, 104, '2026-04-03', 'refunded', 140.0],
                [6, 102, '2026-04-03', 'completed', 150.25],
              ],
            },
            {
              name: 'dim_customers',
              columns: [
                { name: 'customer_id', type: 'INT' },
                { name: 'region', type: 'VARCHAR' },
                { name: 'segment', type: 'VARCHAR' },
              ],
              rows: [
                [101, 'US-East', 'SMB'],
                [102, 'US-East', 'Enterprise'],
                [103, 'EU-West', 'SMB'],
                [104, 'EU-West', 'Enterprise'],
              ],
            },
          ],
          expectedColumns: ['region', 'segment', 'order_count', 'total_revenue'],
          expectedRows: [
            ['EU-West', 'SMB', 1, 79.5],
            ['US-East', 'Enterprise', 2, 400.25],
            ['US-East', 'SMB', 1, 120.5],
          ],
        },
        {
          name: 'Excludes non-completed statuses cleanly',
          tables: [
            {
              name: 'oltp_orders',
              columns: [
                { name: 'order_id', type: 'INT' },
                { name: 'customer_id', type: 'INT' },
                { name: 'order_date', type: 'VARCHAR' },
                { name: 'status', type: 'VARCHAR' },
                { name: 'amount', type: 'DOUBLE' },
              ],
              rows: [
                [10, 201, '2026-05-01', 'pending', 300.0],
                [11, 201, '2026-05-02', 'completed', 45.75],
                [12, 202, '2026-05-02', 'completed', 54.25],
              ],
            },
            {
              name: 'dim_customers',
              columns: [
                { name: 'customer_id', type: 'INT' },
                { name: 'region', type: 'VARCHAR' },
                { name: 'segment', type: 'VARCHAR' },
              ],
              rows: [
                [201, 'APAC', 'Startup'],
                [202, 'APAC', 'Startup'],
              ],
            },
          ],
          expectedColumns: ['region', 'segment', 'order_count', 'total_revenue'],
          expectedRows: [['APAC', 'Startup', 2, 100]],
        },
      ],
    },
    miniQuiz: [
      {
        id: 'de-1-q1',
        question:
          'Why do analytical warehouses (OLAP) store data in columnar format instead of row format?',
        options: [
          'Columnar storage eliminates the need for primary keys in source apps',
          'Queries read only the referenced columns and compress homogeneous column values heavily',
          'Row stores cannot execute GROUP BY or SUM aggregations',
          'Columnar storage makes single-row INSERT statements faster than B-trees',
        ],
        correctIndex: 1,
        explanation:
          'OLAP engines skip untouched columns (column projection) and compress uniform column types together, slashing disk and network I/O.',
      },
      {
        id: 'de-1-q2',
        question:
          'What is the main operational risk of running heavy BI dashboard queries directly against a production OLTP database?',
        options: [
          'OLTP databases cannot serialize JSON payloads',
          'Large analytical table scans compete for CPU, buffer pool, and IOPS with live customer transactions',
          'OLTP databases automatically drop historical rows every night',
          'BI tools require NoSQL drivers to connect to Postgres',
        ],
        correctIndex: 1,
        explanation:
          'Full-table scans evict hot OLTP index pages from memory and contend on locks/IOPS, degrading checkout or API latency.',
      },
    ],
    lab: {
      slug: 'data-engineering',
      lessonNumber: 1,
      chapterIntro:
        'Decouple live transactional writes from analytical scans by moving operational tables into columnar OLAP cubes.',
      flowTitle: 'Modern Data Stack: OLTP to OLAP Cube',
      flowStages: [
        {
          label: '1. OLTP Source',
          detail: 'Row-oriented Postgres/MySQL handles single-row ACID transactions.',
          example: 'INSERT INTO oltp_orders ...',
        },
        {
          label: '2. Ingestion / CDC',
          detail: 'Extract committed rows without locking live checkout traffic.',
          example: 'Fivetran / Debezium -> Raw',
        },
        {
          label: '3. Columnar Storage',
          detail: 'Store Parquet/columnar segments partitioned by date for fast pruning.',
          example: 'S3 + Iceberg / Snowflake',
        },
        {
          label: '4. OLAP Cube',
          detail: 'Join facts and dimensions into pre-aggregated analytical metrics.',
          example: 'SUM(amount) GROUP BY region, segment',
        },
      ],
      mistakeHunt: {
        prompt:
          'Spot the bug in this OLAP cube query intended to report completed revenue per region.',
        badCode: `SELECT c.region,
       SUM(o.amount) AS total_revenue
FROM oltp_orders o
JOIN dim_customers c ON o.customer_id = c.customer_id
GROUP BY c.region
HAVING o.status = 'completed';`,
        options: [
          'JOIN cannot be used with GROUP BY in analytical SQL',
          '`o.status` is not grouped or aggregated, so filtering row status belongs in `WHERE`, not `HAVING`',
          'SUM(o.amount) should be COUNT(o.amount)',
          'ORDER BY is mandatory before HAVING',
        ],
        correctIndex: 1,
        fixCode: `SELECT c.region,
       SUM(o.amount) AS total_revenue
FROM oltp_orders o
JOIN dim_customers c ON o.customer_id = c.customer_id
WHERE o.status = 'completed'
GROUP BY c.region;`,
        explanation:
          '`WHERE` filters individual order rows before aggregation; `HAVING` runs after `GROUP BY` and can only reference grouped columns or aggregate expressions.',
      },
      tradeoff: {
        antiPattern:
          'Pointing Looker or Tableau straight at the production OLTP primary database to avoid building an ETL pipeline.',
        bestPractice:
          'Replicate operational tables to a decoupled analytical store (Snowflake, BigQuery, DuckDB/Iceberg) and query columnar models.',
        interviewAnswer:
          'OLTP workloads optimize high-concurrency point lookups and small writes on row-oriented B-trees, while OLAP workloads scan few columns across millions of rows using vectorized columnar execution. Separating storage and compute prevents analytical scans from degrading user-facing transactions.',
        productionTip:
          'Even if you start with a Postgres read replica, plan your migration to columnar storage once analytical tables cross tens of millions of rows.',
      },
    },
  },

  2: {
    chapterIntro:
      'Real-world event streams rarely arrive in neat chronological order—mobile clients go offline and retry minutes or hours later. Streaming engines use event-time watermarks to decide which events close a tumbling window on time and which late arrivals require catchup or Kappa replay.',
    sqlPractice: {
      title: 'Tumbling Window Watermarks vs Late-Event Catchup',
      prompt:
        'Given `stream_events` (`event_id`, `window_minute`, `event_ts`, `ingested_ts`, `watermark_ts`, `amount`), treat events where `event_ts >= watermark_ts` as on-time streaming events and events where `event_ts < watermark_ts` as late-arriving catchup events. For each `window_minute`, return `window_minute`, `streaming_revenue`, `late_catchup_revenue`, and `kappa_total_revenue` (all rounded to 2 decimals), ordered by `window_minute ASC`.',
      hint: 'Use `CASE WHEN event_ts >= watermark_ts THEN amount ELSE 0 END` inside `SUM(...)` for streaming revenue, and `< watermark_ts` for late catchup.',
      dialectLabel: 'Data Eng SQL (DuckDB)',
      orderMatters: true,
      starterSql: `SELECT window_minute,
       ROUND(SUM(CASE WHEN event_ts >= watermark_ts THEN amount ELSE 0 END), 2) AS streaming_revenue,
       -- Add late_catchup_revenue and kappa_total_revenue
       0.0 AS late_catchup_revenue,
       0.0 AS kappa_total_revenue
FROM stream_events
GROUP BY window_minute
ORDER BY window_minute ASC;`,
      solutionSql: `SELECT window_minute,
       ROUND(SUM(CASE WHEN event_ts >= watermark_ts THEN amount ELSE 0 END), 2) AS streaming_revenue,
       ROUND(SUM(CASE WHEN event_ts < watermark_ts THEN amount ELSE 0 END), 2) AS late_catchup_revenue,
       ROUND(SUM(amount), 2) AS kappa_total_revenue
FROM stream_events
GROUP BY window_minute
ORDER BY window_minute ASC;`,
      tests: [
        {
          name: 'Mixed on-time and late-arriving tumbling windows',
          tables: [
            {
              name: 'stream_events',
              columns: [
                { name: 'event_id', type: 'VARCHAR' },
                { name: 'window_minute', type: 'VARCHAR' },
                { name: 'event_ts', type: 'VARCHAR' },
                { name: 'ingested_ts', type: 'VARCHAR' },
                { name: 'watermark_ts', type: 'VARCHAR' },
                { name: 'amount', type: 'DOUBLE' },
              ],
              rows: [
                ['e1', '2026-04-01T10:00', '2026-04-01T10:02:00Z', '2026-04-01T10:02:05Z', '2026-04-01T10:01:00Z', 50.0],
                ['e2', '2026-04-01T10:00', '2026-04-01T10:00:30Z', '2026-04-01T10:09:00Z', '2026-04-01T10:05:00Z', 25.0],
                ['e3', '2026-04-01T10:05', '2026-04-01T10:06:00Z', '2026-04-01T10:15:00Z', '2026-04-01T10:12:00Z', 40.0],
                ['e4', '2026-04-01T10:10', '2026-04-01T10:11:00Z', '2026-04-01T10:11:10Z', '2026-04-01T10:10:00Z', 80.5],
              ],
            },
          ],
          expectedColumns: [
            'window_minute',
            'streaming_revenue',
            'late_catchup_revenue',
            'kappa_total_revenue',
          ],
          expectedRows: [
            ['2026-04-01T10:00', 50, 25, 75],
            ['2026-04-01T10:05', 0, 40, 40],
            ['2026-04-01T10:10', 80.5, 0, 80.5],
          ],
        },
        {
          name: 'Boundary timestamp equals watermark counts as on-time',
          tables: [
            {
              name: 'stream_events',
              columns: [
                { name: 'event_id', type: 'VARCHAR' },
                { name: 'window_minute', type: 'VARCHAR' },
                { name: 'event_ts', type: 'VARCHAR' },
                { name: 'ingested_ts', type: 'VARCHAR' },
                { name: 'watermark_ts', type: 'VARCHAR' },
                { name: 'amount', type: 'DOUBLE' },
              ],
              rows: [
                ['e10', '2026-04-02T08:00', '2026-04-02T08:04:00Z', '2026-04-02T08:04:10Z', '2026-04-02T08:04:00Z', 30.0],
                ['e11', '2026-04-02T08:00', '2026-04-02T08:01:00Z', '2026-04-02T08:12:00Z', '2026-04-02T08:08:00Z', 12.25],
              ],
            },
          ],
          expectedColumns: [
            'window_minute',
            'streaming_revenue',
            'late_catchup_revenue',
            'kappa_total_revenue',
          ],
          expectedRows: [['2026-04-02T08:00', 30, 12.25, 42.25]],
        },
      ],
    },
    miniQuiz: [
      {
        id: 'de-2-q1',
        question:
          'What is the core operational disadvantage of the Lambda architecture compared to Kappa?',
        options: [
          'Lambda cannot write output to object storage like S3',
          'Lambda requires maintaining two separate codebases (streaming + batch) that often drift in business logic',
          'Lambda only works with CSV files',
          'Lambda cannot use event-time watermarks',
        ],
        correctIndex: 1,
        explanation:
          'Maintaining identical transformation logic across a streaming engine and a batch engine doubles testing, deployment, and reconciliation burden.',
      },
      {
        id: 'de-2-q2',
        question:
          'Why should tumbling windows group by `event_time` rather than `processing_time`?',
        options: [
          'Processing time is stored as a float instead of an integer',
          'Event time keeps business metrics consistent even when consumers lag, replay, or process delayed mobile events',
          'Event time eliminates the need for Kafka topics',
          'Processing time cannot be indexed in SQL',
        ],
        correctIndex: 1,
        explanation:
          'Grouping by when the user actually acted (`event_time`) ensures yesterday’s sales are never misattributed to today during a pipeline replay.',
      },
    ],
    lab: {
      slug: 'data-engineering',
      lessonNumber: 2,
      chapterIntro:
        'Use event-time watermarks to balance low-latency streaming windows against late-arriving event completeness.',
      flowTitle: 'Event-Time Watermark & Catchup Flow',
      flowStages: [
        {
          label: '1. Event Produced',
          detail: 'Client stamps `event_ts` when the checkout or click actually happened.',
          example: 'event_ts = 10:00:30Z',
        },
        {
          label: '2. Watermark Check',
          detail: 'Compare `event_ts` against the stream watermark clock.',
          example: 'event_ts < watermark_ts -> Late',
        },
        {
          label: '3. Allowed Lateness / Side Output',
          detail: 'Emit fast window results on time, and route late records to catchup.',
          example: 'late_events -> Dead-letter / Micro-batch',
        },
        {
          label: '4. Unified Truth',
          detail: 'Reconcile on-time + late records so daily totals match 100%.',
          example: 'kappa_total = streaming + late_catchup',
        },
      ],
      mistakeHunt: {
        prompt:
          'Find the flaw in this micro-batch windowing query that breaks metric reproducibility during backfills.',
        badCode: `SELECT DATE_TRUNC('hour', CURRENT_TIMESTAMP) AS window_hour,
       COUNT(*) AS clicks
FROM raw_clicks
WHERE ingested_at >= NOW() - INTERVAL '1 hour'
GROUP BY 1;`,
        options: [
          'DATE_TRUNC only works on integer columns',
          'It buckets rows by `CURRENT_TIMESTAMP` (processing time) instead of the event’s own `event_ts`',
          'COUNT(*) should be COUNT(DISTINCT window_hour)',
          'GROUP BY 1 is invalid in DuckDB',
        ],
        correctIndex: 1,
        fixCode: `SELECT DATE_TRUNC('hour', event_ts) AS window_hour,
       COUNT(*) AS clicks
FROM raw_clicks
WHERE event_ts >= :window_start AND event_ts < :window_end
GROUP BY 1;`,
        explanation:
          'Using `CURRENT_TIMESTAMP` shifts historical clicks into whichever hour the backfill runs; always bucket by `event_ts`.',
      },
      tradeoff: {
        antiPattern:
          'Deploying an expensive sub-second Flink cluster for a finance dashboard that executives only check every morning at 9 AM.',
        bestPractice:
          'Match latency to business SLA: start with scheduled batch or 5–15 minute micro-batches, and reserve continuous streaming for fraud, alerts, or live UX.',
        interviewAnswer:
          'Lambda splits real-time speed and batch reconciliation across two pipelines, whereas Kappa replays a single streaming codebase over an immutable log. Before choosing either, I verify whether 5-minute micro-batch already satisfies the SLA with a fraction of the operational complexity.',
        productionTip:
          'Always measure the 99th percentile event arrival delay before choosing a watermark threshold; too tight drops valid mobile events, too loose stalls memory.',
      },
    },
  },

  3: {
    chapterIntro:
      'Parquet achieves massive speedups over CSV and JSON by combining columnar storage with row-group min/max statistics. When a query projects 2 columns and filters `price >= 100`, the engine skips entire row groups whose `max_price < 100` AND skips every unrequested column inside the remaining row groups.',
    practice: {
      title: 'Parquet Columnar Projection & Row-Group Pruner',
      prompt:
        'Implement `prune_parquet_row_groups(row_groups, columns, min_price)` (JS: `pruneParquetRowGroups(rowGroups, columns, minPrice)`). Each item in `row_groups` has `{ id, max_price, columns }` where `columns` maps column names to byte sizes. If `max_price < min_price`, skip the entire row group (all its column bytes go to `skipped_bytes`). Otherwise, include `id` in `scanned_groups`, add only the byte sizes of the requested `columns` to `scanned_bytes`, and add the remaining unprojected column bytes in that row group to `skipped_bytes`. Return `{ scanned_groups, scanned_bytes, skipped_bytes }`.',
      example:
        'prune_parquet_row_groups([{"id": "rg0", "max_price": 50, "columns": {"id": 100, "price": 100}}, {"id": "rg1", "max_price": 200, "columns": {"id": 100, "price": 100, "notes": 800}}], ["id", "price"], 100) -> {"scanned_groups": ["rg1"], "scanned_bytes": 200, "skipped_bytes": 1000}',
      fn: { py: 'prune_parquet_row_groups', js: 'pruneParquetRowGroups' },
      starter: {
        py: `def prune_parquet_row_groups(row_groups, columns, min_price):
    # Return {"scanned_groups": [...], "scanned_bytes": int, "skipped_bytes": int}
    pass
`,
        js: `function pruneParquetRowGroups(rowGroups, columns, minPrice) {
  // Return { scanned_groups: [...], scanned_bytes: number, skipped_bytes: number }
  
}
`,
      },
      solution: {
        py: `def prune_parquet_row_groups(row_groups, columns, min_price):
    scanned_groups = []
    scanned_bytes = 0
    skipped_bytes = 0
    projected = set(columns)
    for rg in row_groups:
        col_sizes = rg["columns"]
        total_rg = sum(col_sizes.values())
        if rg["max_price"] < min_price:
            skipped_bytes += total_rg
            continue
        scanned_groups.append(rg["id"])
        read_rg = sum(col_sizes.get(col, 0) for col in projected)
        scanned_bytes += read_rg
        skipped_bytes += total_rg - read_rg
    return {
        "scanned_groups": scanned_groups,
        "scanned_bytes": scanned_bytes,
        "skipped_bytes": skipped_bytes,
    }
`,
        js: `function pruneParquetRowGroups(rowGroups, columns, minPrice) {
  const scanned_groups = [];
  let scanned_bytes = 0;
  let skipped_bytes = 0;
  const projected = new Set(columns);
  for (const rg of rowGroups) {
    const colSizes = rg.columns || {};
    const totalRg = Object.values(colSizes).reduce((acc, v) => acc + v, 0);
    if (rg.max_price < minPrice) {
      skipped_bytes += totalRg;
      continue;
    }
    scanned_groups.push(rg.id);
    let readRg = 0;
    for (const col of projected) {
      readRg += colSizes[col] || 0;
    }
    scanned_bytes += readRg;
    skipped_bytes += totalRg - readRg;
  }
  return { scanned_groups, scanned_bytes, skipped_bytes };
}
`,
      },
      tests: [
        {
          input: [
            [
              { id: 'rg0', max_price: 50, columns: { id: 100, price: 100 } },
              { id: 'rg1', max_price: 200, columns: { id: 100, price: 100, notes: 800 } },
            ],
            ['id', 'price'],
            100,
          ],
          expected: { scanned_groups: ['rg1'], scanned_bytes: 200, skipped_bytes: 1000 },
        },
        {
          input: [
            [
              { id: 'rg0', max_price: 49.9, columns: { id: 250, price: 250, raw: 1500 } },
              { id: 'rg1', max_price: 80, columns: { id: 250, price: 250, raw: 1500 } },
            ],
            ['id'],
            100,
          ],
          expected: { scanned_groups: [], scanned_bytes: 0, skipped_bytes: 4000 },
        },
        {
          input: [
            [
              { id: 'rg0', max_price: 100, columns: { id: 300, price: 200, blob: 2500 } },
              { id: 'rg1', max_price: 150, columns: { id: 300, price: 200, blob: 2500 } },
            ],
            ['price'],
            100,
          ],
          expected: { scanned_groups: ['rg0', 'rg1'], scanned_bytes: 400, skipped_bytes: 5600 },
        },
      ],
    },
    miniQuiz: [
      {
        id: 'de-3-q1',
        question:
          'Why is Avro preferred over Parquet on Kafka event buses while Parquet wins in analytical data lakes?',
        options: [
          'Avro is row-oriented for fast single-message serialization and compact schema evolution, whereas Parquet is columnar for bulk scans',
          'Parquet cannot store strings or timestamps',
          'Avro compresses analytical queries 10x better than Parquet',
          'Kafka brokers refuse binary formats other than CSV',
        ],
        correctIndex: 0,
        explanation:
          'Streaming messages arrive one event at a time (row-oriented Avro/Protobuf); lakehouse queries scan millions of rows across a few columns (columnar Parquet).',
      },
      {
        id: 'de-3-q2',
        question:
          'When does Parquet min/max row-group pruning skip the MOST data?',
        options: [
          'When data is randomly shuffled across all row groups',
          'When the table is sorted or clustered on the filtered column so min/max ranges do not overlap',
          'When you select `SELECT *` on every query',
          'When files are compressed with gzip instead of zstd',
        ],
        correctIndex: 1,
        explanation:
          'Unsorted data causes every row group to have wide overlapping min/max ranges; sorting/Z-ordering narrows each row group’s range so pruning fires cleanly.',
      },
    ],
    lab: {
      slug: 'data-engineering',
      lessonNumber: 3,
      chapterIntro:
        'Understand how Parquet footer metadata, row-group statistics, and columnar projection combine to eliminate wasted S3 reads.',
      flowTitle: 'Parquet Read Path & Pruning Mechanics',
      flowStages: [
        {
          label: '1. Read Footer',
          detail: 'Fetch only the file footer containing column schemas and row-group min/max stats.',
          example: 'GET range=footer_bytes',
        },
        {
          label: '2. Row-Group Pruning',
          detail: 'Discard entire row groups whose `[min, max]` excludes the query predicate.',
          example: 'max_price < 100 -> Skip RG',
        },
        {
          label: '3. Column Projection',
          detail: 'Request byte ranges only for columns listed in `SELECT` and `WHERE`.',
          example: 'Read [id, price]; skip [notes]',
        },
        {
          label: '4. Vectorized Decode',
          detail: 'Decompress Zstd/Snappy pages directly into CPU-friendly Arrow vectors.',
          example: 'Dictionary + RLE decode',
        },
      ],
      mistakeHunt: {
        prompt:
          'Spot why this Parquet query still scans nearly the entire table despite filtering on `price`.',
        badCode: `SELECT *
FROM 's3://lake/orders/*.parquet'
WHERE CAST(price AS VARCHAR) LIKE '9%';`,
        options: [
          'DuckDB cannot read Parquet files from S3',
          'Using `SELECT *` defeats column projection, and wrapping `price` in `CAST(... ) LIKE` prevents min/max pushdown',
          'Wildcard `*.parquet` forces CSV fallback',
          'VARCHAR columns cannot be filtered with LIKE',
        ],
        correctIndex: 1,
        fixCode: `SELECT order_id, price
FROM 's3://lake/orders/*.parquet'
WHERE price >= 90 AND price < 100;`,
        explanation:
          'Projecting explicit columns lets Parquet skip unused columns, and numeric range predicates allow row-group min/max statistics pruning.',
      },
      tradeoff: {
        antiPattern:
          'Landing raw CSV or multi-GB gzipped JSON in S3 and querying it directly with Spark or Trino on every BI refresh.',
        bestPractice:
          'Keep raw JSON/CSV only in Bronze for replayability, and convert immediately to Zstd-compressed Parquet/Iceberg in Silver.',
        interviewAnswer:
          'Parquet stores values column-by-column in row groups with embedded min/max statistics and dictionary/RLE encoding. That enables predicate pushdown to skip irrelevant row groups and column projection to read only requested columns, typically cutting storage and scan cost by 5x–10x versus CSV/JSON.',
        productionTip:
          'Sort or cluster Parquet files by your most common filter key (such as `event_date` or `tenant_id`) before writing so min/max ranges stay tight.',
      },
    },
  },

  4: {
    chapterIntro:
      'Kimball star schemas separate numeric measurements (facts) from descriptive context (dimensions) to prevent update anomalies and keep BI definitions consistent. However, an innocent `INNER JOIN` to an optional dimension like `dim_store` silently drops online orders whose `store_id` is `NULL`.',
    sqlPractice: {
      title: 'NULL-Safe Star Schema Sales Aggregation',
      prompt:
        'Join `fact_sales` with `dim_product` and `dim_store`. Because online orders have `store_id = NULL` (or an unmapped store), use a `LEFT JOIN` to `dim_store` and `COALESCE(s.store_region, \'Online / Direct\')` as `store_region`. Return `store_region`, `category`, and `gross_sales` (`ROUND(SUM(f.qty * f.unit_price), 2)`), ordered by `store_region ASC, category ASC`.',
      hint: 'Use `JOIN dim_product p ON f.product_id = p.product_id` and `LEFT JOIN dim_store s ON f.store_id = s.store_id`, grouping by `COALESCE(s.store_region, \'Online / Direct\')` and `p.category`.',
      dialectLabel: 'Data Eng SQL (DuckDB)',
      orderMatters: true,
      starterSql: `SELECT COALESCE(s.store_region, 'Online / Direct') AS store_region,
       p.category,
       ROUND(SUM(f.qty * f.unit_price), 2) AS gross_sales
FROM fact_sales f
JOIN dim_product p
  ON f.product_id = p.product_id
-- Join dim_store safely so NULL stores are never dropped
GROUP BY 1, 2
ORDER BY store_region ASC, p.category ASC;`,
      solutionSql: `SELECT COALESCE(s.store_region, 'Online / Direct') AS store_region,
       p.category,
       ROUND(SUM(f.qty * f.unit_price), 2) AS gross_sales
FROM fact_sales f
JOIN dim_product p
  ON f.product_id = p.product_id
LEFT JOIN dim_store s
  ON f.store_id = s.store_id
GROUP BY COALESCE(s.store_region, 'Online / Direct'), p.category
ORDER BY store_region ASC, p.category ASC;`,
      tests: [
        {
          name: 'Preserves online NULL-store sales alongside physical stores',
          tables: [
            {
              name: 'fact_sales',
              columns: [
                { name: 'sale_id', type: 'INT' },
                { name: 'product_id', type: 'INT' },
                { name: 'store_id', type: 'INT' },
                { name: 'qty', type: 'INT' },
                { name: 'unit_price', type: 'DOUBLE' },
              ],
              rows: [
                [1, 10, 1, 2, 25.0],
                [2, 11, null, 1, 120.0],
                [3, 10, 2, 3, 25.0],
                [4, 11, 99, 2, 120.0],
              ],
            },
            {
              name: 'dim_product',
              columns: [
                { name: 'product_id', type: 'INT' },
                { name: 'category', type: 'VARCHAR' },
              ],
              rows: [
                [10, 'Accessories'],
                [11, 'Hardware'],
              ],
            },
            {
              name: 'dim_store',
              columns: [
                { name: 'store_id', type: 'INT' },
                { name: 'store_region', type: 'VARCHAR' },
              ],
              rows: [
                [1, 'North'],
                [2, 'South'],
              ],
            },
          ],
          expectedColumns: ['store_region', 'category', 'gross_sales'],
          expectedRows: [
            ['North', 'Accessories', 50],
            ['Online / Direct', 'Hardware', 360],
            ['South', 'Accessories', 75],
          ],
        },
        {
          name: 'Pure e-commerce batch with all NULL store_ids',
          tables: [
            {
              name: 'fact_sales',
              columns: [
                { name: 'sale_id', type: 'INT' },
                { name: 'product_id', type: 'INT' },
                { name: 'store_id', type: 'INT' },
                { name: 'qty', type: 'INT' },
                { name: 'unit_price', type: 'DOUBLE' },
              ],
              rows: [
                [101, 20, null, 4, 15.5],
                [102, 21, null, 1, 99.0],
              ],
            },
            {
              name: 'dim_product',
              columns: [
                { name: 'product_id', type: 'INT' },
                { name: 'category', type: 'VARCHAR' },
              ],
              rows: [
                [20, 'Books'],
                [21, 'Electronics'],
              ],
            },
            {
              name: 'dim_store',
              columns: [
                { name: 'store_id', type: 'INT' },
                { name: 'store_region', type: 'VARCHAR' },
              ],
              rows: [[1, 'East']],
            },
          ],
          expectedColumns: ['store_region', 'category', 'gross_sales'],
          expectedRows: [
            ['Online / Direct', 'Books', 62],
            ['Online / Direct', 'Electronics', 99],
          ],
        },
      ],
    },
    miniQuiz: [
      {
        id: 'de-4-q1',
        question:
          'What is the very first step in designing a Kimball fact table?',
        options: [
          'Pick a compression codec like Zstd or Snappy',
          'Declare the exact grain—what a single row represents (e.g., one order line item)',
          'Denormalize all columns into a single wide string column',
          'Add indexes to every boolean attribute',
        ],
        correctIndex: 1,
        explanation:
          'Mixing two grains (such as order headers and order line items) in one fact table causes double-counting when summing metrics.',
      },
      {
        id: 'de-4-q2',
        question:
          'When is a wide One-Big-Table (OBT) mart a good complement to a Star Schema?',
        options: [
          'When BI tools need fast self-service slicing on a stable mart and columnar storage makes repeating dimension strings cheap',
          'When you want to store raw unparsed webhook JSON without schemas',
          'When transactional OLTP apps update customer addresses 5,000 times per second',
          'When your warehouse charges per column name length',
        ],
        correctIndex: 0,
        explanation:
          'Pre-joining Silver star-schema tables into a Gold OBT mart removes runtime joins for BI dashboards while preserving a clean Star Schema upstream.',
      },
    ],
    lab: {
      slug: 'data-engineering',
      lessonNumber: 4,
      chapterIntro:
        'Model conformed star schemas with explicit grain and NULL-safe dimension joins before serving Gold OBT marts.',
      flowTitle: 'Star Schema Modeling & Safe Join Flow',
      flowStages: [
        {
          label: '1. Declare Grain',
          detail: 'One row per sold line item (`sale_id`) with foreign keys to dimensions.',
          example: 'fact_sales(sale_id, product_id, store_id)',
        },
        {
          label: '2. Conformed Dimensions',
          detail: 'Standardize product and store attributes across every department.',
          example: 'dim_product, dim_store',
        },
        {
          label: '3. NULL-Safe Joins',
          detail: 'Use `LEFT JOIN` + `COALESCE` or unknown-member `-1` keys so facts never vanish.',
          example: "COALESCE(store_region, 'Online / Direct')",
        },
        {
          label: '4. Optional OBT Mart',
          detail: 'Materialize wide BI marts in Gold from the tested Star Schema.',
          example: 'gold.mart_sales_obt',
        },
      ],
      mistakeHunt: {
        prompt:
          'Why did total revenue in the Finance report suddenly drop by 35% after joining `dim_store`?',
        badCode: `SELECT s.store_region, SUM(f.qty * f.unit_price) AS revenue
FROM fact_sales f
INNER JOIN dim_store s ON f.store_id = s.store_id
GROUP BY s.store_region;`,
        options: [
          'SUM(f.qty * f.unit_price) overflows 64-bit floats',
          '`INNER JOIN` silently dropped every online order where `f.store_id IS NULL`',
          'GROUP BY s.store_region removes duplicate rows from fact_sales',
          'dim_store must be listed before fact_sales in FROM',
        ],
        correctIndex: 1,
        fixCode: `SELECT COALESCE(s.store_region, 'Online / Direct') AS store_region,
       SUM(f.qty * f.unit_price) AS revenue
FROM fact_sales f
LEFT JOIN dim_store s ON f.store_id = s.store_id
GROUP BY 1;`,
        explanation:
          'In SQL, `NULL = s.store_id` evaluates to `UNKNOWN`, so `INNER JOIN` discards all rows with missing foreign keys.',
      },
      tradeoff: {
        antiPattern:
          'Building only ad-hoc wide OBT tables directly from raw bronze tables with inconsistent metric definitions per dashboard.',
        bestPractice:
          'Model a governed Star Schema in Silver/Core (with conformed dimensions and surrogate keys), then materialize Gold OBT marts only where BI query speed demands it.',
        interviewAnswer:
          'Star Schemas enforce single-source-of-truth dimensions and prevent metric fan-out, while OBT trades extra columnar storage for zero-join BI performance. In modern lakehouses, we model Star Schema in the core layer and expose select OBT marts at the serving layer.',
        productionTip:
          'Add an explicit `-1` "Unknown / Direct" row in dimension tables or `LEFT JOIN` + `COALESCE` in Gold marts, and add a dbt row-count reconciliation test against `fact_sales`.',
      },
    },
  },

  5: {
    chapterIntro:
      'Customers upgrade plans, accounts change sales territories, and products move categories. If you overwrite dimensions in place (SCD Type 1), historical revenue reports silently rewrite the past. SCD Type 2 preserves point-in-time accuracy using `[valid_from, valid_to)` intervals.',
    sqlPractice: {
      title: 'Point-in-Time SCD Type 2 Historical Revenue Join',
      prompt:
        'Join `fact_orders` with `dim_customer_scd2` (`customer_sk`, `customer_id`, `tier`, `valid_from`, `valid_to`, `is_current`) so each order matches the customer’s `tier` AT THE TIME OF THE ORDER (`o.order_date >= c.valid_from AND o.order_date < COALESCE(c.valid_to, \'9999-12-31\')`). Return `tier`, `order_count`, and `total_revenue` (`ROUND(SUM(o.amount), 2)`), ordered by `tier ASC`.',
      hint: 'Do NOT filter on `c.is_current = TRUE`—that gives today’s tier instead of historical tier! Use the half-open interval `[valid_from, COALESCE(valid_to, \'9999-12-31\'))`.',
      dialectLabel: 'Data Eng SQL (DuckDB)',
      orderMatters: true,
      starterSql: `SELECT c.tier,
       COUNT(*) AS order_count,
       ROUND(SUM(o.amount), 2) AS total_revenue
FROM fact_orders o
JOIN dim_customer_scd2 c
  ON o.customer_id = c.customer_id
  -- Add point-in-time half-open validity range predicate
GROUP BY c.tier
ORDER BY c.tier ASC;`,
      solutionSql: `SELECT c.tier,
       COUNT(*) AS order_count,
       ROUND(SUM(o.amount), 2) AS total_revenue
FROM fact_orders o
JOIN dim_customer_scd2 c
  ON o.customer_id = c.customer_id
 AND o.order_date >= c.valid_from
 AND o.order_date < COALESCE(c.valid_to, '9999-12-31')
GROUP BY c.tier
ORDER BY c.tier ASC;`,
      tests: [
        {
          name: 'Customer tier upgrade with exact boundary date',
          tables: [
            {
              name: 'fact_orders',
              columns: [
                { name: 'order_id', type: 'INT' },
                { name: 'customer_id', type: 'INT' },
                { name: 'order_date', type: 'VARCHAR' },
                { name: 'amount', type: 'DOUBLE' },
              ],
              rows: [
                [1, 101, '2026-01-15', 20.0],
                [2, 101, '2026-02-28', 30.0],
                [3, 101, '2026-03-01', 100.0],
                [4, 101, '2026-03-15', 150.0],
              ],
            },
            {
              name: 'dim_customer_scd2',
              columns: [
                { name: 'customer_sk', type: 'INT' },
                { name: 'customer_id', type: 'INT' },
                { name: 'tier', type: 'VARCHAR' },
                { name: 'valid_from', type: 'VARCHAR' },
                { name: 'valid_to', type: 'VARCHAR' },
                { name: 'is_current', type: 'BOOLEAN' },
              ],
              rows: [
                [1, 101, 'Free', '2026-01-01', '2026-03-01', false],
                [2, 101, 'Pro', '2026-03-01', null, true],
              ],
            },
          ],
          expectedColumns: ['tier', 'order_count', 'total_revenue'],
          expectedRows: [
            ['Free', 2, 50],
            ['Pro', 2, 250],
          ],
        },
        {
          name: 'Multi-version downgrade history across three tiers',
          tables: [
            {
              name: 'fact_orders',
              columns: [
                { name: 'order_id', type: 'INT' },
                { name: 'customer_id', type: 'INT' },
                { name: 'order_date', type: 'VARCHAR' },
                { name: 'amount', type: 'DOUBLE' },
              ],
              rows: [
                [10, 202, '2026-01-10', 500.0],
                [11, 202, '2026-02-10', 120.0],
                [12, 202, '2026-04-05', 15.0],
              ],
            },
            {
              name: 'dim_customer_scd2',
              columns: [
                { name: 'customer_sk', type: 'INT' },
                { name: 'customer_id', type: 'INT' },
                { name: 'tier', type: 'VARCHAR' },
                { name: 'valid_from', type: 'VARCHAR' },
                { name: 'valid_to', type: 'VARCHAR' },
                { name: 'is_current', type: 'BOOLEAN' },
              ],
              rows: [
                [10, 202, 'Enterprise', '2026-01-01', '2026-02-01', false],
                [11, 202, 'Pro', '2026-02-01', '2026-04-01', false],
                [12, 202, 'Free', '2026-04-01', null, true],
              ],
            },
          ],
          expectedColumns: ['tier', 'order_count', 'total_revenue'],
          expectedRows: [
            ['Enterprise', 1, 500],
            ['Free', 1, 15],
            ['Pro', 1, 120],
          ],
        },
      ],
    },
    miniQuiz: [
      {
        id: 'de-5-q1',
        question:
          'Why should SCD Type 2 effective intervals use half-open bounds (`>= valid_from AND < valid_to`) rather than `BETWEEN`?',
        options: [
          'SQL engines do not support `BETWEEN` on date strings',
          'Adjacent versions share the transition timestamp (`valid_to` of v1 = `valid_from` of v2), so `BETWEEN` would double-match boundary events',
          'Half-open bounds require fewer columns in the table',
          'Half-open bounds automatically delete expired rows',
        ],
        correctIndex: 1,
        explanation:
          'When v1 ends at `2026-03-01` and v2 begins at `2026-03-01`, `BETWEEN` matches BOTH rows and duplicates the order in downstream revenue sums.',
      },
      {
        id: 'de-5-q2',
        question:
          'When is SCD Type 1 (overwrite in place) actually preferable to SCD Type 2?',
        options: [
          'When fixing typos (like a misspelled city name) or for attributes where historical state has no analytical value',
          'Whenever tracking subscription plan upgrades over time',
          'Whenever compliance requires an audit trail of address changes',
          'SCD Type 1 should always replace SCD Type 2 to save disk space',
        ],
        correctIndex: 0,
        explanation:
          'Data-quality corrections and non-historical fields belong in Type 1; historically meaningful business state changes belong in Type 2.',
      },
    ],
    lab: {
      slug: 'data-engineering',
      lessonNumber: 5,
      chapterIntro:
        'Preserve point-in-time historical truth by versioning changing dimension rows with half-open `[valid_from, valid_to)` bounds.',
      flowTitle: 'SCD Type 2 Version Lifecycle',
      flowStages: [
        {
          label: '1. Initial Load',
          detail: 'Insert version 1 with `valid_from = start_date`, `valid_to = NULL`, `is_current = TRUE`.',
          example: 'sk=1, tier=Free, [2026-01-01, NULL)',
        },
        {
          label: '2. Change Detected',
          detail: 'Attribute hash differs from the current active row.',
          example: 'Free -> Pro on 2026-03-01',
        },
        {
          label: '3. Expire & Insert',
          detail: 'Close v1 (`valid_to = 2026-03-01`, `is_current = FALSE`) and insert v2.',
          example: 'sk=2, tier=Pro, [2026-03-01, NULL)',
        },
        {
          label: '4. Point-in-Time Join',
          detail: 'Match facts using half-open intervals or store `customer_sk` on the fact.',
          example: 'order_date >= valid_from AND < valid_to',
        },
      ],
      mistakeHunt: {
        prompt:
          'Why does this SCD Type 2 join inflate Q1 revenue by matching the same order twice?',
        badCode: `SELECT c.tier, SUM(o.amount) AS total_rev
FROM fact_orders o
JOIN dim_customer_scd2 c
  ON o.customer_id = c.customer_id
 AND o.order_date BETWEEN c.valid_from AND COALESCE(c.valid_to, '9999-12-31')
GROUP BY c.tier;`,
        options: [
          'COALESCE cannot return a string date',
          '`BETWEEN` is inclusive on both ends, matching both the expired row and the new row on transition dates',
          'JOIN needs WHERE instead of AND',
          'fact_orders must be grouped before joining',
        ],
        correctIndex: 1,
        fixCode: `SELECT c.tier, SUM(o.amount) AS total_rev
FROM fact_orders o
JOIN dim_customer_scd2 c
  ON o.customer_id = c.customer_id
 AND o.order_date >= c.valid_from
 AND o.order_date < COALESCE(c.valid_to, '9999-12-31')
GROUP BY c.tier;`,
        explanation:
          'Because `v1.valid_to == v2.valid_from`, an inclusive `BETWEEN` matches both versions for orders placed on the exact transition date.',
      },
      tradeoff: {
        antiPattern:
          'Using SCD Type 1 overwrites on customer tier or territory, causing January revenue dashboards to change retroactively whenever a customer upgrades in March.',
        bestPractice:
          'Model changing attributes as SCD Type 2 with half-open `[valid_from, valid_to)` ranges (or dbt snapshots) and add a uniqueness test ensuring zero overlapping date ranges per natural key.',
        interviewAnswer:
          'Type 1 overwrites in place, Type 3 stores a limited `previous_value` column, and Type 2 appends a new versioned row with a surrogate key and half-open `[valid_from, valid_to)` bounds so facts join deterministically to historical state.',
        productionTip:
          'When `fact_orders` is massive, resolve and persist `customer_sk` during Silver ingestion so downstream Gold queries use a simple equi-join instead of an expensive range join.',
      },
    },
  },

  6: {
    chapterIntro:
      'The Medallion Architecture separates raw ingestion from business consumption so you can always reprocess from Bronze without re-scraping external APIs. Silver cleans and deduplicates `bronze_events`, and Gold rolls those clean Silver facts into trusted revenue KPIs.',
    sqlPractice: {
      title: 'Bronze -> Silver Deduplication -> Gold Net Revenue',
      prompt:
        'Using `bronze_events` (`event_id`, `ingested_at`, `account_tier`, `event_type`, `amount`), build a Silver CTE that keeps only the latest record per `event_id` via `ROW_NUMBER() OVER (PARTITION BY event_id ORDER BY ingested_at DESC) = 1` and drops rows where `event_type = \'void\'`. Then aggregate into Gold by `account_tier` returning `account_tier`, `net_events` (`COUNT(*)`), and `net_revenue` (`ROUND(SUM(CASE WHEN event_type = \'refund\' THEN -amount ELSE amount END), 2)`), ordered by `account_tier ASC`.',
      hint: 'Important: deduplicate ALL `bronze_events` by `event_id` FIRST, and filter out `event_type != \'void\'` AFTER taking `rn = 1`—otherwise an earlier non-void row could resurrect a voided event!',
      dialectLabel: 'Data Eng SQL (DuckDB)',
      orderMatters: true,
      starterSql: `WITH silver_deduped AS (
  SELECT event_id,
         account_tier,
         event_type,
         amount,
         ROW_NUMBER() OVER (
           PARTITION BY event_id
           ORDER BY ingested_at DESC
         ) AS rn
  FROM bronze_events
)
SELECT account_tier,
       COUNT(*) AS net_events,
       -- Compute net_revenue (subtract refunds, add charges)
       0.0 AS net_revenue
FROM silver_deduped
WHERE rn = 1
  AND event_type != 'void'
GROUP BY account_tier
ORDER BY account_tier ASC;`,
      solutionSql: `WITH silver_deduped AS (
  SELECT event_id,
         account_tier,
         event_type,
         amount,
         ROW_NUMBER() OVER (
           PARTITION BY event_id
           ORDER BY ingested_at DESC
         ) AS rn
  FROM bronze_events
)
SELECT account_tier,
       COUNT(*) AS net_events,
       ROUND(SUM(CASE WHEN event_type = 'refund' THEN -amount ELSE amount END), 2) AS net_revenue
FROM silver_deduped
WHERE rn = 1
  AND event_type != 'void'
GROUP BY account_tier
ORDER BY account_tier ASC;`,
      tests: [
        {
          name: 'Latest ingestion supersedes earlier event and handles void',
          tables: [
            {
              name: 'bronze_events',
              columns: [
                { name: 'event_id', type: 'VARCHAR' },
                { name: 'ingested_at', type: 'VARCHAR' },
                { name: 'account_tier', type: 'VARCHAR' },
                { name: 'event_type', type: 'VARCHAR' },
                { name: 'amount', type: 'DOUBLE' },
              ],
              rows: [
                ['ev1', '2026-04-01T10:00:00Z', 'Pro', 'charge', 100.0],
                ['ev1', '2026-04-01T10:05:00Z', 'Pro', 'charge', 120.0],
                ['ev2', '2026-04-01T10:01:00Z', 'Pro', 'refund', 30.0],
                ['ev3', '2026-04-01T10:02:00Z', 'Free', 'charge', 50.0],
                ['ev3', '2026-04-01T10:06:00Z', 'Free', 'void', 50.0],
                ['ev4', '2026-04-01T10:03:00Z', 'Enterprise', 'charge', 400.0],
              ],
            },
          ],
          expectedColumns: ['account_tier', 'net_events', 'net_revenue'],
          expectedRows: [
            ['Enterprise', 1, 400],
            ['Pro', 2, 90],
          ],
        },
        {
          name: 'Multiple retries and refund adjustments across tiers',
          tables: [
            {
              name: 'bronze_events',
              columns: [
                { name: 'event_id', type: 'VARCHAR' },
                { name: 'ingested_at', type: 'VARCHAR' },
                { name: 'account_tier', type: 'VARCHAR' },
                { name: 'event_type', type: 'VARCHAR' },
                { name: 'amount', type: 'DOUBLE' },
              ],
              rows: [
                ['e10', '2026-04-02T09:00:00Z', 'Starter', 'charge', 49.5],
                ['e10', '2026-04-02T09:01:00Z', 'Starter', 'charge', 49.5],
                ['e11', '2026-04-02T09:02:00Z', 'Starter', 'refund', 19.5],
                ['e12', '2026-04-02T09:03:00Z', 'Enterprise', 'charge', 250.0],
                ['e13', '2026-04-02T09:04:00Z', 'Enterprise', 'void', 250.0],
              ],
            },
          ],
          expectedColumns: ['account_tier', 'net_events', 'net_revenue'],
          expectedRows: [
            ['Enterprise', 1, 250],
            ['Starter', 2, 30],
          ],
        },
      ],
    },
    miniQuiz: [
      {
        id: 'de-6-q1',
        question:
          'Why should the Bronze layer stay append-only and preserve raw source payloads without destructive business filtering?',
        options: [
          'Bronze tables cannot support SQL SELECT queries',
          'If a Silver transformation bug is discovered months later, you can replay Silver and Gold cleanly from immutable Bronze history',
          'Append-only tables automatically deduplicate records without window functions',
          'Bronze layers are only used for storing dashboard screenshots',
        ],
        correctIndex: 1,
        explanation:
          'Dropping or mutating data during Bronze ingestion permanently destroys raw evidence; keeping Bronze immutable guarantees full replayability.',
      },
      {
        id: 'de-6-q2',
        question:
          'In the Bronze -> Silver deduplication CTE above, why must `WHERE event_type != \'void\'` run AFTER `ROW_NUMBER()` rather than inside the Bronze scan?',
        options: [
          'Filtering `void` early could resurrect an older non-void duplicate of that same `event_id`',
          'Window functions cannot run on tables with WHERE clauses',
          'DuckDB prohibits `!=` inside CTEs',
          'Filtering early makes the query slower',
        ],
        correctIndex: 0,
        explanation:
          'If `ev3` arrived as `charge` and was later updated to `void`, filtering `void` before `ROW_NUMBER()` would wrongly keep the stale `charge` row.',
      },
    ],
    lab: {
      slug: 'data-engineering',
      lessonNumber: 6,
      chapterIntro:
        'Design replayable Bronze, deduplicated Silver, and business-aggregated Gold layers with clear layer boundaries.',
      flowTitle: 'Medallion Lakehouse Progression',
      flowStages: [
        {
          label: '1. Bronze (Raw)',
          detail: 'Append-only raw events with `ingested_at` metadata; zero data dropped.',
          example: 'bronze_events (duplicates kept)',
        },
        {
          label: '2. Silver (Clean)',
          detail: 'Deduplicate by primary key (`ROW_NUMBER()`), cast types, filter voided events.',
          example: 'rn = 1 AND event_type != \'void\'',
        },
        {
          label: '3. Gold (Marts)',
          detail: 'Aggregate conformed business KPIs ready for BI and ML features.',
          example: 'net_revenue BY account_tier',
        },
      ],
      mistakeHunt: {
        prompt:
          'Spot the subtle bug that causes voided transactions to remain in Gold revenue.',
        badCode: `WITH silver AS (
  SELECT event_id, account_tier, event_type, amount,
         ROW_NUMBER() OVER (PARTITION BY event_id ORDER BY ingested_at DESC) AS rn
  FROM bronze_events
  WHERE event_type != 'void'
)
SELECT account_tier, SUM(amount) AS revenue
FROM silver
WHERE rn = 1
GROUP BY account_tier;`,
        options: [
          'ROW_NUMBER() needs an explicit ROWS BETWEEN frame',
          'Filtering `event_type != \'void\'` before `ROW_NUMBER()` drops the void tombstone and promotes the older non-void event as `rn = 1`',
          'GROUP BY must include `event_id`',
          'SUM(amount) cannot be used on CTE columns',
        ],
        correctIndex: 1,
        fixCode: `WITH silver AS (
  SELECT event_id, account_tier, event_type, amount,
         ROW_NUMBER() OVER (PARTITION BY event_id ORDER BY ingested_at DESC) AS rn
  FROM bronze_events
)
SELECT account_tier, SUM(amount) AS revenue
FROM silver
WHERE rn = 1 AND event_type != 'void'
GROUP BY account_tier;`,
        explanation:
          'Always determine the latest state per `event_id` across ALL raw events first, and exclude tombstones (`void`) only after picking `rn = 1`.',
      },
      tradeoff: {
        antiPattern:
          'Computing business KPIs straight from raw Bronze webhooks inside BI tools, forcing every chart to re-implement deduplication and timezone casting.',
        bestPractice:
          'Centralize deduplication, typing, and conformance once in Silver, and restrict BI dashboards to documented Gold models.',
        interviewAnswer:
          'Bronze gives us immutable replayability, Silver enforces schema conformance and deduplication at entity grain, and Gold delivers domain-specific aggregates with SLAs. If a Gold calculation changes, we rebuild from Silver or Bronze deterministically.',
        productionTip:
          'Always include a deterministic tie-breaker (such as `raw_file_offset` or `payload_hash`) in `ORDER BY ingested_at DESC` if two duplicate events can share the same timestamp.',
      },
    },
  },

  7: {
    chapterIntro:
      'Pipelines crash, upstream APIs throttle, and schemas get fixed mid-month—requiring multi-day backfills. An idempotent backfill planner determines the exact date partitions that still need work without duplicating already-completed partitions unless `force=True` is explicitly passed.',
    practice: {
      title: 'Idempotent Date-Partition Backfill Planner',
      prompt:
        'Implement `plan_backfill(completed_dates, start_date, end_date, force)` (JS: `planBackfill(completedDates, startDate, endDate, force)`). Given a list of already-completed ISO date strings `completed_dates` (`"YYYY-MM-DD"`), inclusive bounds `start_date` and `end_date`, and boolean `force`, return the chronological list of `"YYYY-MM-DD"` partition dates to execute. Skip dates already in `completed_dates` unless `force` is true. If `start_date > end_date`, return `[]`. Handle month and leap-year boundaries cleanly without local-timezone drift.',
      example:
        'plan_backfill(["2026-04-02"], "2026-04-01", "2026-04-03", False) -> ["2026-04-01", "2026-04-03"]',
      fn: { py: 'plan_backfill', js: 'planBackfill' },
      starter: {
        py: `def plan_backfill(completed_dates, start_date, end_date, force):
    # Return sorted list of YYYY-MM-DD dates to run
    pass
`,
        js: `function planBackfill(completedDates, startDate, endDate, force) {
  // Return sorted array of YYYY-MM-DD dates to run
  
}
`,
      },
      solution: {
        py: `from datetime import date, timedelta

def plan_backfill(completed_dates, start_date, end_date, force):
    if start_date > end_date:
        return []
    done = set(completed_dates)
    cur = date.fromisoformat(start_date)
    end = date.fromisoformat(end_date)
    plan = []
    while cur <= end:
        iso = cur.isoformat()
        if force or iso not in done:
            plan.append(iso)
        cur += timedelta(days=1)
    return plan
`,
        js: `function planBackfill(completedDates, startDate, endDate, force) {
  if (startDate > endDate) return [];
  const done = new Set(completedDates);
  const [sy, sm, sd] = startDate.split('-').map(Number);
  const [ey, em, ed] = endDate.split('-').map(Number);
  let curMs = Date.UTC(sy, sm - 1, sd);
  const endMs = Date.UTC(ey, em - 1, ed);
  const plan = [];
  while (curMs <= endMs) {
    const iso = new Date(curMs).toISOString().slice(0, 10);
    if (force || !done.has(iso)) {
      plan.push(iso);
    }
    curMs += 86400000;
  }
  return plan;
}
`,
      },
      tests: [
        {
          input: [['2026-04-02'], '2026-04-01', '2026-04-03', false],
          expected: ['2026-04-01', '2026-04-03'],
        },
        {
          input: [['2024-02-29', '2024-03-01'], '2024-02-28', '2024-03-02', false],
          expected: ['2024-02-28', '2024-03-02'],
        },
        {
          input: [['2026-05-01', '2026-05-02'], '2026-05-01', '2026-05-03', true],
          expected: ['2026-05-01', '2026-05-02', '2026-05-03'],
        },
        {
          input: [['2026-05-01'], '2026-05-05', '2026-05-01', false],
          expected: [],
        },
      ],
    },
    miniQuiz: [
      {
        id: 'de-7-q1',
        question:
          'What makes a daily ETL pipeline truly idempotent?',
        options: [
          'Re-running the job for a given `execution_date` produces the exact same output table state without duplicating rows',
          'The pipeline sleeps for 5 seconds before writing to S3',
          'The pipeline uses `datetime.now()` inside its SQL WHERE clause',
          'The pipeline ignores failures and continues to the next date',
        ],
        correctIndex: 0,
        explanation:
          'Idempotency means `f(f(x)) == f(x)`: partition overwrite, `DELETE + INSERT`, or `MERGE` keyed on logical `execution_date` ensures safe retries.',
      },
      {
        id: 'de-7-q2',
        question:
          'Why is iterating dates with local `new Date("2026-03-08")` + `setDate()` dangerous in JS/Node orchestrators?',
        options: [
          'JavaScript does not support arrays of strings',
          'Daylight Saving Time (DST) transitions and local timezone offsets can shift midnight backward into the previous calendar day',
          'ISO strings sort differently than numbers',
          'Leap years only exist in Python',
        ],
        correctIndex: 1,
        explanation:
          'Using UTC calendar arithmetic (`Date.UTC` / `date.fromisoformat`) eliminates off-by-one-day bugs across DST boundaries and server timezones.',
      },
    ],
    lab: {
      slug: 'data-engineering',
      lessonNumber: 7,
      chapterIntro:
        'Combine deterministic date-partition planning with atomic partition replacement so retries and backfills never corrupt metrics.',
      flowTitle: 'Idempotent Backfill Execution Flow',
      flowStages: [
        {
          label: '1. Inspect Watermark / State',
          detail: 'Query completed partition manifest for the target backfill window.',
          example: 'done = {"2026-04-02"}',
        },
        {
          label: '2. Plan Missing Partitions',
          detail: 'Generate UTC ISO dates in `[start, end]` skipping completed dates unless `force=True`.',
          example: 'run = ["2026-04-01", "2026-04-03"]',
        },
        {
          label: '3. Parameterize by Date',
          detail: 'Pass explicit `run_date` to extract/transform queries (never `NOW()`).',
          example: 'WHERE event_date = :run_date',
        },
        {
          label: '4. Atomic Replace',
          detail: 'Overwrite partition (`INSERT OVERWRITE` / `DELETE + INSERT` in one transaction).',
          example: 'REPLACE WHERE event_date = :run_date',
        },
      ],
      mistakeHunt: {
        prompt:
          'Why does re-running this pipeline after a partial network failure produce duplicate rows?',
        badCode: `def load_daily(run_date: str):
    rows = fetch_orders(since=datetime.now() - timedelta(days=1))
    warehouse.execute("INSERT INTO silver.orders SELECT * FROM stage_rows")`,
        options: [
          'timedelta(days=1) cannot be subtracted from datetime.now()',
          'It fetches relative to wall-clock `datetime.now()` and blindly appends via `INSERT INTO` instead of replacing the `run_date` partition',
          'SQL cannot SELECT from stage_rows',
          'run_date should be an integer instead of a string',
        ],
        correctIndex: 1,
        fixCode: `def load_daily(run_date: str):
    rows = fetch_orders(order_date=run_date)
    warehouse.execute("""
        DELETE FROM silver.orders WHERE order_date = :run_date;
        INSERT INTO silver.orders SELECT * FROM stage_rows;
    """, {"run_date": run_date})`,
        explanation:
          'Parameterize by logical `run_date` and wrap `DELETE + INSERT` (or `MERGE` / partition overwrite) inside an atomic transaction.',
      },
      tradeoff: {
        antiPattern:
          'Scheduling blind `INSERT INTO` jobs keyed on `NOW()`, then manually running `DELETE` queries in production when a job runs twice.',
        bestPractice:
          'Design every transformation as a pure function of `run_date` writing via atomic partition replacement or `MERGE`, paired with a force-able backfill planner.',
        interviewAnswer:
          'To make pipelines idempotent, I parameterize extraction and transformation by logical `execution_date` instead of `NOW()`, and replace `INSERT INTO` with atomic partition overwrite or `MERGE INTO`. That guarantees re-runs and multi-week backfills converge cleanly.',
        productionTip:
          'Throttle large backfills (e.g., max 4 concurrent date partitions) so replaying 90 days of history does not overwhelm your source API or warehouse queues.',
      },
    },
  },

  8: {
    chapterIntro:
      'Full table reloads waste compute as tables grow into terabytes, while simple `updated_at` watermarks miss hard deletes. Log-based Change Data Capture (CDC) emits ordered `I` (insert), `U` (update), and `D` (delete) events stamped with sequence numbers (`seq_no`) so you can merge the exact final state.',
    sqlPractice: {
      title: 'Apply CDC Operations (I / U / D) to Target Snapshot',
      prompt:
        'Combine existing rows in `target_snapshot` (`order_id`, `status`, `amount`, `seq_no`) with incoming changes in `cdc_staged` (`order_id`, `op_type`, `status`, `amount`, `seq_no`, where `op_type` is `\'I\'`, `\'U\'`, or `\'D\'`). Take the highest `seq_no` operation per `order_id`, drop records whose latest operation is `\'D\'`, and return the active `order_id`, `status`, and `amount` ordered by `order_id ASC`.',
      hint: '`UNION ALL` `target_snapshot` (giving it `\'I\' AS op_type`) with `cdc_staged`, use `ROW_NUMBER() OVER (PARTITION BY order_id ORDER BY seq_no DESC) AS rn`, and keep `WHERE rn = 1 AND op_type != \'D\'`.',
      dialectLabel: 'Data Eng SQL (DuckDB)',
      orderMatters: true,
      starterSql: `WITH combined AS (
  SELECT order_id, 'I' AS op_type, status, amount, seq_no
  FROM target_snapshot
  UNION ALL
  SELECT order_id, op_type, status, amount, seq_no
  FROM cdc_staged
),
latest AS (
  SELECT order_id,
         op_type,
         status,
         amount,
         ROW_NUMBER() OVER (
           PARTITION BY order_id
           ORDER BY seq_no DESC
         ) AS rn
  FROM combined
)
-- Select active final rows ordered by order_id ASC
SELECT order_id, status, amount
FROM latest
WHERE rn = 1
ORDER BY order_id ASC;`,
      solutionSql: `WITH combined AS (
  SELECT order_id, 'I' AS op_type, status, amount, seq_no
  FROM target_snapshot
  UNION ALL
  SELECT order_id, op_type, status, amount, seq_no
  FROM cdc_staged
),
latest AS (
  SELECT order_id,
         op_type,
         status,
         amount,
         ROW_NUMBER() OVER (
           PARTITION BY order_id
           ORDER BY seq_no DESC
         ) AS rn
  FROM combined
)
SELECT order_id, status, amount
FROM latest
WHERE rn = 1
  AND op_type != 'D'
ORDER BY order_id ASC;`,
      tests: [
        {
          name: 'Applies inserts, updates, and deletes in seq_no order',
          tables: [
            {
              name: 'target_snapshot',
              columns: [
                { name: 'order_id', type: 'INT' },
                { name: 'status', type: 'VARCHAR' },
                { name: 'amount', type: 'DOUBLE' },
                { name: 'seq_no', type: 'INT' },
              ],
              rows: [
                [1, 'pending', 50.0, 1],
                [2, 'pending', 75.0, 2],
                [3, 'paid', 120.0, 3],
              ],
            },
            {
              name: 'cdc_staged',
              columns: [
                { name: 'order_id', type: 'INT' },
                { name: 'op_type', type: 'VARCHAR' },
                { name: 'status', type: 'VARCHAR' },
                { name: 'amount', type: 'DOUBLE' },
                { name: 'seq_no', type: 'INT' },
              ],
              rows: [
                [1, 'U', 'paid', 55.0, 10],
                [2, 'D', null, null, 11],
                [4, 'I', 'pending', 40.0, 12],
                [4, 'U', 'paid', 40.0, 13],
              ],
            },
          ],
          expectedColumns: ['order_id', 'status', 'amount'],
          expectedRows: [
            [1, 'paid', 55],
            [3, 'paid', 120],
            [4, 'paid', 40],
          ],
        },
        {
          name: 'Ignores stale CDC replay and drops insert-then-delete',
          tables: [
            {
              name: 'target_snapshot',
              columns: [
                { name: 'order_id', type: 'INT' },
                { name: 'status', type: 'VARCHAR' },
                { name: 'amount', type: 'DOUBLE' },
                { name: 'seq_no', type: 'INT' },
              ],
              rows: [[10, 'shipped', 200.0, 50]],
            },
            {
              name: 'cdc_staged',
              columns: [
                { name: 'order_id', type: 'INT' },
                { name: 'op_type', type: 'VARCHAR' },
                { name: 'status', type: 'VARCHAR' },
                { name: 'amount', type: 'DOUBLE' },
                { name: 'seq_no', type: 'INT' },
              ],
              rows: [
                [10, 'U', 'pending', 200.0, 40],
                [11, 'I', 'pending', 90.0, 51],
                [11, 'D', null, null, 52],
                [12, 'I', 'paid', 65.5, 53],
              ],
            },
          ],
          expectedColumns: ['order_id', 'status', 'amount'],
          expectedRows: [
            [10, 'shipped', 200],
            [12, 'paid', 65.5],
          ],
        },
      ],
    },
    miniQuiz: [
      {
        id: 'de-8-q1',
        question:
          'What critical blind spot do `WHERE updated_at > :last_watermark` queries suffer from compared to log-based CDC?',
        options: [
          'They cannot filter rows by timestamp',
          'They completely miss physical `DELETE` operations because deleted rows no longer exist to query',
          'They scan fewer rows than full-table loads',
          'They cannot sort by `updated_at`',
        ],
        correctIndex: 1,
        explanation:
          'A `DELETE FROM orders` removes the row from the source table, so polling `updated_at` never learns it vanished; WAL/binlog CDC captures `D` tombstones.',
      },
      {
        id: 'de-8-q2',
        question:
          'Why must CDC streams be compacted by `seq_no` (LSN) before running a SQL `MERGE INTO` target?',
        options: [
          'Multiple changes to the same primary key in one batch cause `MERGE` cardinality errors or nondeterministic overwrites',
          'SQL MERGE only supports INSERT operations',
          'Sequence numbers replace the need for primary keys',
          'Compacting by `seq_no` converts Parquet into CSV',
        ],
        correctIndex: 0,
        explanation:
          'Most warehouses fail `MERGE` if two staged rows match the same target key; taking the highest `seq_no` per key guarantees one deterministic row per ID.',
      },
    ],
    lab: {
      slug: 'data-engineering',
      lessonNumber: 8,
      chapterIntro:
        'Merge ordered log-based CDC operations (`I`, `U`, `D`) into target tables cleanly while staying resilient to out-of-order replays.',
      flowTitle: 'Log-Based CDC Merge Pipeline',
      flowStages: [
        {
          label: '1. WAL / Binlog Capture',
          detail: 'Debezium emits `I`, `U`, `D` events tagged with monotonic `seq_no` / LSN.',
          example: 'op=U, seq_no=10, status=paid',
        },
        {
          label: '2. Stage & Compact',
          detail: 'Keep only the latest `seq_no` per primary key in the micro-batch.',
          example: 'ROW_NUMBER() OVER (PARTITION BY id ORDER BY seq_no DESC)',
        },
        {
          label: '3. Apply vs Target',
          detail: 'Ignore stale replays whose `seq_no` is older than the target snapshot.',
          example: 'seq_no 40 < snapshot 50 -> skip',
        },
        {
          label: '4. Tombstone Handling',
          detail: 'Delete or soft-delete records whose final staged operation is `D`.',
          example: "WHERE op_type != 'D'",
        },
      ],
      mistakeHunt: {
        prompt:
          'Spot why this CDC merge fails in production when an order is updated twice in the same 5-minute batch.',
        badCode: `MERGE INTO silver.orders t
USING cdc_staged s
ON t.order_id = s.order_id
WHEN MATCHED AND s.op_type = 'D' THEN DELETE
WHEN MATCHED THEN UPDATE SET status = s.status, amount = s.amount
WHEN NOT MATCHED AND s.op_type != 'D' THEN INSERT VALUES (s.order_id, s.status, s.amount);`,
        options: [
          'MERGE cannot contain both DELETE and UPDATE clauses',
          '`cdc_staged` was not deduplicated to the latest `seq_no` per `order_id`, causing ambiguous multiple-match `MERGE` errors',
          'WHEN NOT MATCHED cannot filter `op_type`',
          'ON clause must include `amount`',
        ],
        correctIndex: 1,
        fixCode: `WITH latest_cdc AS (
  SELECT *, ROW_NUMBER() OVER (PARTITION BY order_id ORDER BY seq_no DESC) AS rn
  FROM cdc_staged
)
MERGE INTO silver.orders t
USING (SELECT * FROM latest_cdc WHERE rn = 1) s
ON t.order_id = s.order_id ...`,
        explanation:
          'When `cdc_staged` has both an `I` and a `U` (or two `U`s) for the same `order_id`, `MERGE` either throws a cardinality error or picks an arbitrary row.',
      },
      tradeoff: {
        antiPattern:
          'Polling a 500M-row OLTP table with `SELECT *` every hour or relying solely on `updated_at` when hard deletes occur.',
        bestPractice:
          'Use log-based CDC (Debezium/WAL) ordered by `seq_no` for tables with deletes or high churn, and keep a small lookback window for timestamp watermarks where deletes do not happen.',
        interviewAnswer:
          'Timestamp watermarks are simple but miss hard deletes and can skip long-running uncommitted transactions unless you add a lookback buffer plus `MERGE`. Log-based CDC captures `I/U/D` events with monotonic LSNs directly from the transaction log without querying production tables.',
        productionTip:
          'Always persist `seq_no` on your target Silver table so a replayed older CDC file never overwrites newer state.',
      },
    },
  },

  9: {
    chapterIntro:
      'Streaming jobs and over-partitioned writes create thousands of tiny 5 MB Parquet files in object storage, turning a 2-second query into minutes of S3 `LIST` and footer-read overhead. Monitoring your file manifest identifies fragmented partitions ready for compaction.',
    sqlPractice: {
      title: 'Audit Table File Manifest for Small-File Compaction',
      prompt:
        'Query `table_file_manifest` (`partition_date`, `file_id`, `size_mb`, `row_count`) to find partitions that need compaction—defined as having **3 or more files** (`COUNT(*) >= 3`) OR an **average file size below 32 MB** (`AVG(size_mb) < 32`). Return `partition_date`, `file_count`, `total_mb` (`ROUND(SUM(size_mb), 2)`), and `avg_file_mb` (`ROUND(AVG(size_mb), 2)`), ordered by `partition_date ASC`.',
      hint: 'Group by `partition_date` and apply the compaction criteria in `HAVING COUNT(*) >= 3 OR AVG(size_mb) < 32`.',
      dialectLabel: 'Data Eng SQL (DuckDB)',
      orderMatters: true,
      starterSql: `SELECT partition_date,
       COUNT(*) AS file_count,
       ROUND(SUM(size_mb), 2) AS total_mb,
       ROUND(AVG(size_mb), 2) AS avg_file_mb
FROM table_file_manifest
GROUP BY partition_date
-- Keep only partitions needing compaction
ORDER BY partition_date ASC;`,
      solutionSql: `SELECT partition_date,
       COUNT(*) AS file_count,
       ROUND(SUM(size_mb), 2) AS total_mb,
       ROUND(AVG(size_mb), 2) AS avg_file_mb
FROM table_file_manifest
GROUP BY partition_date
HAVING COUNT(*) >= 3 OR AVG(size_mb) < 32
ORDER BY partition_date ASC;`,
      tests: [
        {
          name: 'Identifies fragmented and tiny-file partitions while skipping healthy ones',
          tables: [
            {
              name: 'table_file_manifest',
              columns: [
                { name: 'partition_date', type: 'VARCHAR' },
                { name: 'file_id', type: 'VARCHAR' },
                { name: 'size_mb', type: 'DOUBLE' },
                { name: 'row_count', type: 'INT' },
              ],
              rows: [
                ['2026-04-01', 'f1', 256.0, 1200000],
                ['2026-04-01', 'f2', 244.0, 1150000],
                ['2026-04-02', 'f3', 8.0, 35000],
                ['2026-04-02', 'f4', 10.0, 42000],
                ['2026-04-02', 'f5', 12.0, 51000],
                ['2026-04-02', 'f6', 10.0, 40000],
                ['2026-04-03', 'f7', 14.5, 65000],
              ],
            },
          ],
          expectedColumns: ['partition_date', 'file_count', 'total_mb', 'avg_file_mb'],
          expectedRows: [
            ['2026-04-02', 4, 40, 10],
            ['2026-04-03', 1, 14.5, 14.5],
          ],
        },
        {
          name: 'Flags partitions with >= 3 files even when avg size exceeds 32 MB',
          tables: [
            {
              name: 'table_file_manifest',
              columns: [
                { name: 'partition_date', type: 'VARCHAR' },
                { name: 'file_id', type: 'VARCHAR' },
                { name: 'size_mb', type: 'DOUBLE' },
                { name: 'row_count', type: 'INT' },
              ],
              rows: [
                ['2026-04-10', 'a1', 128.0, 500000],
                ['2026-04-10', 'a2', 128.0, 500000],
                ['2026-04-10', 'a3', 128.0, 500000],
                ['2026-04-11', 'b1', 200.0, 800000],
                ['2026-04-11', 'b2', 220.0, 880000],
              ],
            },
          ],
          expectedColumns: ['partition_date', 'file_count', 'total_mb', 'avg_file_mb'],
          expectedRows: [['2026-04-10', 3, 384, 128]],
        },
      ],
    },
    miniQuiz: [
      {
        id: 'de-9-q1',
        question:
          'Why is partitioning a lakehouse table by `user_id` or `minute` usually an anti-pattern?',
        options: [
          'Object stores reject directory names containing integers',
          'High-cardinality partitions spawn millions of tiny files, inflating metadata planning time and S3 API costs',
          'Parquet cannot compress partitioned tables',
          'Partitioning by `user_id` deletes null rows automatically',
        ],
        correctIndex: 1,
        explanation:
          'Directory partitioning works best for low-cardinality keys (like `event_date` or `region`) where each partition holds 128–512 MB files.',
      },
      {
        id: 'de-9-q2',
        question:
          'How should you optimize queries that filter on a high-cardinality column like `customer_id` inside daily partitions?',
        options: [
          'Create one directory per `customer_id` inside every day',
          'Use clustering / Z-ordering (or Iceberg sort orders) inside 128–512 MB files so row-group min/max stats prune cleanly',
          'Convert the table back to unpartitioned CSV',
          'Disable Parquet compression',
        ],
        correctIndex: 1,
        explanation:
          'Clustering/Z-ordering colocates related `customer_id` values into tight row-group min/max ranges without creating tiny-file directory explosions.',
      },
    ],
    lab: {
      slug: 'data-engineering',
      lessonNumber: 9,
      chapterIntro:
        'Keep query planners fast by sizing Parquet files to 128–512 MB, avoiding high-cardinality partitions, and scheduling compaction.',
      flowTitle: 'Small Files Detection & Compaction Cycle',
      flowStages: [
        {
          label: '1. Micro-Batch Writes',
          detail: 'Frequent streaming commits produce dozens of small 5–15 MB Parquet files.',
          example: '2026-04-02 -> 4 files @ 10 MB',
        },
        {
          label: '2. Manifest Audit',
          detail: 'Query Iceberg/Delta metadata tables to find fragmented partitions.',
          example: 'COUNT(*) >= 3 OR AVG(size_mb) < 32',
        },
        {
          label: '3. Bin-Pack Compaction',
          detail: 'Rewrite fragmented files into optimal 128–512 MB Z-ordered files.',
          example: 'OPTIMIZE / rewrite_data_files',
        },
        {
          label: '4. Vacuum Old Snapshots',
          detail: 'Expire superseded small files after retention window safely passes.',
          example: 'VACUUM RETAIN 168 HOURS',
        },
      ],
      mistakeHunt: {
        prompt:
          'Why did query planning latency jump 20x after deploying this Spark write configuration?',
        badCode: `df.write \\
  .partitionBy("event_date", "user_id") \\
  .parquet("s3://lake/silver/clicks")`,
        options: [
          'Spark cannot partition by more than one column',
          'Partitioning by high-cardinality `user_id` created millions of tiny 10 KB files across S3 directories',
          'Parquet requires .csv extension when partitioned',
          'event_date must come after user_id',
        ],
        correctIndex: 1,
        fixCode: `df.repartition("event_date") \\
  .sortWithinPartitions("user_id") \\
  .write \\
  .partitionBy("event_date") \\
  .parquet("s3://lake/silver/clicks")`,
        explanation:
          'Partition by low-cardinality `event_date` and sort/Z-order by `user_id` inside properly sized Parquet files.',
      },
      tradeoff: {
        antiPattern:
          'Partitioning by timestamp hour + high-cardinality IDs and never running compaction on streaming Iceberg/Delta tables.',
        bestPractice:
          'Partition on coarse keys (`date` or `month`), cluster/Z-order on high-cardinality filter columns, and run scheduled compaction targeting 128–512 MB files.',
        interviewAnswer:
          'The small-files problem happens when streaming or over-partitioned jobs write thousands of tiny files, causing driver memory spikes and slow S3 LIST/footer overhead. We solve it with coarse partitions, Z-ordering/clustering for high-cardinality keys, and asynchronous bin-pack compaction.',
        productionTip:
          'Never vacuum compacted Iceberg/Delta files immediately—keep at least 7 days of snapshot retention so active readers and rollbacks never hit FileNotFound.',
      },
    },
  },

  10: {
    chapterIntro:
      'Silent upstream schema changes—missing required IDs, stringified prices, or negative quantities—poison downstream ML models and executive KPIs. Data contracts turn implicit expectations into automated quality gates that quarantine bad rows before publishing Gold tables.',
    practice: {
      title: 'Data Contract Validator & Quarantine Gate',
      prompt:
        'Implement `validate_contract(records, schema_spec)` (JS: `validateContract(records, schemaSpec)`). `records` is a list of dicts (each has `"id"`). `schema_spec` maps field names to rules `{ "type": "string" | "number" | "boolean", "required": bool, "min"?: number }`. Inspect fields in alphabetical key order per record: (1) if value is missing/null and `required` is true, record error `"<id>:<field>:missing"`; (2) if present and not matching `type` (note: booleans must NOT pass `"number"`!), record `"<id>:<field>:type"`; (3) if numeric and `"min"` is specified and `val < rule["min"]`, record `"<id>:<field>:min"`. A record is valid iff it produces 0 errors; otherwise append its `"id"` to `quarantined_ids`. Return `{ valid_count, quarantined_ids, errors }` with `quarantined_ids` and `errors` sorted lexicographically.',
      example:
        'validate_contract([{"id": "r1", "amount": 25}, {"id": "r2", "amount": -5}], {"amount": {"type": "number", "required": True, "min": 1}}) -> {"valid_count": 1, "quarantined_ids": ["r2"], "errors": ["r2:amount:min"]}',
      fn: { py: 'validate_contract', js: 'validateContract' },
      starter: {
        py: `def validate_contract(records, schema_spec):
    # Return {"valid_count": int, "quarantined_ids": [...], "errors": [...]}
    pass
`,
        js: `function validateContract(records, schemaSpec) {
  // Return { valid_count: number, quarantined_ids: [...], errors: [...] }
  
}
`,
      },
      solution: {
        py: `def validate_contract(records, schema_spec):
    valid_count = 0
    quarantined_ids = []
    errors = []
    fields = sorted(schema_spec.keys())

    def matches_type(val, expected):
        if expected == "string":
            return isinstance(val, str)
        if expected == "boolean":
            return isinstance(val, bool)
        if expected == "number":
            return isinstance(val, (int, float)) and not isinstance(val, bool)
        return False

    for rec in records:
        rec_id = str(rec["id"])
        rec_errors = []
        for field in fields:
            rule = schema_spec[field]
            val = rec.get(field)
            if val is None:
                if rule.get("required"):
                    rec_errors.append(f"{rec_id}:{field}:missing")
                continue
            if not matches_type(val, rule["type"]):
                rec_errors.append(f"{rec_id}:{field}:type")
                continue
            if "min" in rule and rule["min"] is not None and val < rule["min"]:
                rec_errors.append(f"{rec_id}:{field}:min")
        if rec_errors:
            quarantined_ids.append(rec_id)
            errors.extend(rec_errors)
        else:
            valid_count += 1

    return {
        "valid_count": valid_count,
        "quarantined_ids": sorted(quarantined_ids),
        "errors": sorted(errors),
    }
`,
        js: `function validateContract(records, schemaSpec) {
  let valid_count = 0;
  const quarantined_ids = [];
  const errors = [];
  const fields = Object.keys(schemaSpec).sort();

  const matchesType = (val, expected) => {
    if (expected === 'string') return typeof val === 'string';
    if (expected === 'boolean') return typeof val === 'boolean';
    if (expected === 'number') return typeof val === 'number' && Number.isFinite(val);
    return false;
  };

  for (const rec of records) {
    const recId = String(rec.id);
    const recErrors = [];
    for (const field of fields) {
      const rule = schemaSpec[field];
      const val = rec[field];
      if (val === null || val === undefined) {
        if (rule.required) {
          recErrors.push(recId + ':' + field + ':missing');
        }
        continue;
      }
      if (!matchesType(val, rule.type)) {
        recErrors.push(recId + ':' + field + ':type');
        continue;
      }
      if (rule.min !== undefined && rule.min !== null && val < rule.min) {
        recErrors.push(recId + ':' + field + ':min');
      }
    }
    if (recErrors.length > 0) {
      quarantined_ids.push(recId);
      errors.push(...recErrors);
    } else {
      valid_count += 1;
    }
  }

  quarantined_ids.sort();
  errors.sort();
  return { valid_count, quarantined_ids, errors };
}
`,
      },
      tests: [
        {
          input: [
            [
              { id: 'r1', amount: 25, email: 'a@b.com', is_vip: false },
              { id: 'r2', amount: -5, email: 'b@b.com', is_vip: true },
              { id: 'r3', amount: true, email: null, is_vip: false },
            ],
            {
              amount: { type: 'number', required: true, min: 1 },
              email: { type: 'string', required: true },
              is_vip: { type: 'boolean', required: false },
            },
          ],
          expected: {
            valid_count: 1,
            quarantined_ids: ['r2', 'r3'],
            errors: ['r2:amount:min', 'r3:amount:type', 'r3:email:missing'],
          },
        },
        {
          input: [
            [
              { id: 'o1', sku: 'SKU-1', qty: 2 },
              { id: 'o2', sku: 'SKU-2', qty: 1, note: null },
            ],
            {
              sku: { type: 'string', required: true },
              qty: { type: 'number', required: true, min: 1 },
              note: { type: 'string', required: false },
            },
          ],
          expected: { valid_count: 2, quarantined_ids: [], errors: [] },
        },
        {
          input: [[], { sku: { type: 'string', required: true } }],
          expected: { valid_count: 0, quarantined_ids: [], errors: [] },
        },
      ],
    },
    miniQuiz: [
      {
        id: 'de-10-q1',
        question:
          'Which schema change is backward-compatible for downstream consumers without breaking existing queries?',
        options: [
          'Renaming `amount_cents` to `amount`',
          'Adding a new optional (nullable) column while preserving existing column names and types',
          'Changing an `INT64` column to `VARCHAR`',
          'Dropping a required primary key column',
        ],
        correctIndex: 1,
        explanation:
          'Additive optional columns leave existing projections and types intact, whereas renames, removals, and type narrowing break downstream consumers.',
      },
      {
        id: 'de-10-q2',
        question:
          'How does the Write-Audit-Publish (WAP) pattern protect production dashboards?',
        options: [
          'It lets BI users edit warehouse rows manually before querying',
          'It writes new batch data to a staging branch/table, runs contract & quality checks, and atomically promotes only if checks pass',
          'It disables all schema enforcement for faster loads',
          'It compresses tables twice before publishing',
        ],
        correctIndex: 1,
        explanation:
          'WAP isolates unvalidated writes from production readers until automated contract assertions succeed.',
      },
    ],
    lab: {
      slug: 'data-engineering',
      lessonNumber: 10,
      chapterIntro:
        'Enforce producer-consumer data contracts in staging so breaking changes are quarantined before polluting Gold models.',
      flowTitle: 'Write-Audit-Publish Data Contract Gate',
      flowStages: [
        {
          label: '1. Versioned Contract',
          detail: 'Producer and data team agree on YAML schema types, constraints, and SLA.',
          example: 'amount: number, required: true, min: 1',
        },
        {
          label: '2. Write to Staging',
          detail: 'Ingest candidate batch into an isolated staging branch or table.',
          example: 'stage.orders_candidate',
        },
        {
          label: '3. Audit & Quarantine',
          detail: 'Validate every record; route failing IDs to a dead-letter quarantine table.',
          example: 'quarantine_rate < 1% -> warn; >= 5% -> halt',
        },
        {
          label: '4. Atomic Publish',
          detail: 'Fast-forward production pointer (Iceberg WAP / swap) only after audit passes.',
          example: 'WAP branch -> main',
        },
      ],
      mistakeHunt: {
        prompt:
          'Why did a Python quality gate accidentally let `{"amount": true}` pass as a valid number?',
        badCode: `def is_valid_number(val):
    return isinstance(val, (int, float))`,
        options: [
          'isinstance cannot accept a tuple of types',
          'In Python `bool` is a subclass of `int`, so `isinstance(True, (int, float))` returns `True`',
          'float values always return False for isinstance',
          'True evaluates to None in Python dictionaries',
        ],
        correctIndex: 1,
        fixCode: `def is_valid_number(val):
    return isinstance(val, (int, float)) and not isinstance(val, bool)`,
        explanation:
          'In Python `issubclass(bool, int)` is `True`; excluding `bool` prevents boolean flags from sneaking into numeric revenue columns.',
      },
      tradeoff: {
        antiPattern:
          'Fixing broken schemas silently inside downstream SQL with `TRY_CAST` and `COALESCE` while never alerting the upstream producer.',
        bestPractice:
          'Enforce explicit data contracts in CI and runtime WAP gates, quarantining invalid records and alerting owners with exact field errors.',
        interviewAnswer:
          'A data contract is an explicit agreement between upstream producers and data consumers covering schema types, semantics, SLAs, and ownership. Combined with Write-Audit-Publish, it catches breaking changes before bad data reaches executive dashboards or ML models.',
        productionTip:
          'Check `isinstance(val, bool)` explicitly when validating Python numeric fields, and separate soft-quarantine thresholds from hard circuit-breaker thresholds.',
      },
    },
  },

  11: {
    chapterIntro:
      'When a freshness alert fires on a downstream Gold table at 7 AM, paging five different teams wastes an hour. Column- and table-level lineage lets observability systems trace downstream SLA breaches back to the exact upstream root cause.',
    practice: {
      title: 'Lineage DAG Root-Cause & SLA Auditor',
      prompt:
        'Implement `audit_pipeline_sla(nodes, sla_max_lag)` (JS: `auditPipelineSla(nodes, slaMaxLag)`). Each node in `nodes` is `{ id, upstream, lag_min, status }` where `upstream` is a list of parent node IDs, `lag_min` is freshness lag in minutes, and `status` is `"ok"` or `"failed"`. A node is directly unhealthy if `status == "failed"` or `lag_min > sla_max_lag`. A node is impacted (breached) if it is directly unhealthy OR any transitive upstream ancestor is impacted. A node is a root cause if it is directly unhealthy AND has NO impacted upstream ancestor. Return `{ sla_met, root_causes, breached, healthy }` where `sla_met` is `len(breached) == 0` and all ID lists are sorted alphabetically.',
      example:
        'audit_pipeline_sla([{"id": "raw", "upstream": [], "lag_min": 45, "status": "ok"}, {"id": "gold", "upstream": ["raw"], "lag_min": 5, "status": "ok"}], 30) -> {"sla_met": False, "root_causes": ["raw"], "breached": ["gold", "raw"], "healthy": []}',
      fn: { py: 'audit_pipeline_sla', js: 'auditPipelineSla' },
      starter: {
        py: `def audit_pipeline_sla(nodes, sla_max_lag):
    # Return {"sla_met": bool, "root_causes": [...], "breached": [...], "healthy": [...]}
    pass
`,
        js: `function auditPipelineSla(nodes, slaMaxLag) {
  // Return { sla_met: boolean, root_causes: [...], breached: [...], healthy: [...] }
  
}
`,
      },
      solution: {
        py: `def audit_pipeline_sla(nodes, sla_max_lag):
    by_id = {n["id"]: n for n in nodes}
    unhealthy = {
        n["id"]: (n["status"] == "failed" or n["lag_min"] > sla_max_lag)
        for n in nodes
    }
    memo = {}

    def is_impacted(nid):
        if nid in memo:
            return memo[nid]
        if unhealthy.get(nid, False):
            memo[nid] = True
            return True
        for parent in by_id[nid].get("upstream", []):
            if parent in by_id and is_impacted(parent):
                memo[nid] = True
                return True
        memo[nid] = False
        return False

    root_causes = []
    breached = []
    healthy = []

    for n in nodes:
        nid = n["id"]
        if is_impacted(nid):
            breached.append(nid)
            has_bad_parent = any(
                p in by_id and is_impacted(p) for p in n.get("upstream", [])
            )
            if unhealthy[nid] and not has_bad_parent:
                root_causes.append(nid)
        else:
            healthy.append(nid)

    return {
        "sla_met": len(breached) == 0,
        "root_causes": sorted(root_causes),
        "breached": sorted(breached),
        "healthy": sorted(healthy),
    }
`,
        js: `function auditPipelineSla(nodes, slaMaxLag) {
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const unhealthy = new Map(
    nodes.map((n) => [n.id, n.status === 'failed' || n.lag_min > slaMaxLag]),
  );
  const memo = new Map();

  function isImpacted(nid) {
    if (memo.has(nid)) return memo.get(nid);
    if (unhealthy.get(nid)) {
      memo.set(nid, true);
      return true;
    }
    const node = byId.get(nid);
    for (const parent of (node && node.upstream) || []) {
      if (byId.has(parent) && isImpacted(parent)) {
        memo.set(nid, true);
        return true;
      }
    }
    memo.set(nid, false);
    return false;
  }

  const root_causes = [];
  const breached = [];
  const healthy = [];

  for (const n of nodes) {
    if (isImpacted(n.id)) {
      breached.push(n.id);
      const hasBadParent = (n.upstream || []).some(
        (p) => byId.has(p) && isImpacted(p),
      );
      if (unhealthy.get(n.id) && !hasBadParent) {
        root_causes.push(n.id);
      }
    } else {
      healthy.push(n.id);
    }
  }

  root_causes.sort();
  breached.sort();
  healthy.sort();
  return {
    sla_met: breached.length === 0,
    root_causes,
    breached,
    healthy,
  };
}
`,
      },
      tests: [
        {
          input: [
            [
              { id: 'raw_orders', upstream: [], lag_min: 45, status: 'ok' },
              { id: 'stg_orders', upstream: ['raw_orders'], lag_min: 10, status: 'ok' },
              { id: 'fct_revenue', upstream: ['stg_orders'], lag_min: 5, status: 'failed' },
              { id: 'dim_products', upstream: [], lag_min: 8, status: 'ok' },
            ],
            30,
          ],
          expected: {
            sla_met: false,
            root_causes: ['raw_orders'],
            breached: ['fct_revenue', 'raw_orders', 'stg_orders'],
            healthy: ['dim_products'],
          },
        },
        {
          input: [
            [
              { id: 'a_ingest', upstream: [], lag_min: 5, status: 'failed' },
              { id: 'b_ingest', upstream: [], lag_min: 60, status: 'ok' },
              { id: 'c_join', upstream: ['a_ingest', 'b_ingest'], lag_min: 2, status: 'ok' },
            ],
            30,
          ],
          expected: {
            sla_met: false,
            root_causes: ['a_ingest', 'b_ingest'],
            breached: ['a_ingest', 'b_ingest', 'c_join'],
            healthy: [],
          },
        },
        {
          input: [
            [
              { id: 'raw_users', upstream: [], lag_min: 15, status: 'ok' },
              { id: 'gold_users', upstream: ['raw_users'], lag_min: 30, status: 'ok' },
            ],
            30,
          ],
          expected: {
            sla_met: true,
            root_causes: [],
            breached: [],
            healthy: ['gold_users', 'raw_users'],
          },
        },
      ],
    },
    miniQuiz: [
      {
        id: 'de-11-q1',
        question:
          'What are the five classic pillars of Data Observability?',
        options: [
          'CPU, RAM, Disk, Network, and IOPS',
          'Freshness, Volume, Schema, Distribution, and Lineage',
          'Extract, Transform, Load, Backup, and Archive',
          'Bronze, Silver, Gold, Platinum, and Diamond',
        ],
        correctIndex: 1,
        explanation:
          'Monitoring those five dimensions catches delayed loads, sudden row drops, schema drift, null/value anomalies, and maps their blast radius.',
      },
      {
        id: 'de-11-q2',
        question:
          'Why do observability tools suppress downstream alerts and page only on `root_causes`?',
        options: [
          'Downstream models never depend on upstream lag',
          'Paging on 30 impacted Gold tables for 1 broken Bronze ingest causes alert fatigue and hides the real fix location',
          'Lineage graphs cannot track more than two layers',
          'Root-cause filtering deletes failed DAG runs automatically',
        ],
        correctIndex: 1,
        explanation:
          'Grouping downstream symptoms under the upstream root cause cuts alert noise and directs the on-call engineer straight to the broken job.',
      },
    ],
    lab: {
      slug: 'data-engineering',
      lessonNumber: 11,
      chapterIntro:
        'Combine freshness SLAs with DAG lineage to isolate upstream root causes and measure downstream blast radius accurately.',
      flowTitle: 'Observability & Lineage Root-Cause Flow',
      flowStages: [
        {
          label: '1. Collect Signals',
          detail: 'Track freshness (`lag_min`), row volume, schema diffs, and task status per node.',
          example: 'raw_orders: lag=45m > 30m SLA',
        },
        {
          label: '2. Traverse Lineage DAG',
          detail: 'Propagate impact from unhealthy parents to every downstream descendant.',
          example: 'raw_orders -> stg_orders -> fct_revenue',
        },
        {
          label: '3. Isolate Root Cause',
          detail: 'Page only on unhealthy nodes with zero unhealthy upstream ancestors.',
          example: 'root_causes = ["raw_orders"]',
        },
        {
          label: '4. Publish Trust Status',
          detail: 'Surface SLA banners on impacted BI dashboards until backfill recovers.',
          example: 'breached = 3 nodes, healthy = 1 node',
        },
      ],
      mistakeHunt: {
        prompt:
          'Spot why this volume anomaly check silently fails or divides by zero on new tables.',
        badCode: `def is_volume_drop(today_rows: int, baseline_rows: float) -> bool:
    pct_diff = (baseline_rows - today_rows) / baseline_rows
    return pct_diff > 0.30`,
        options: [
          'Python cannot divide int by float',
          'If `baseline_rows == 0` (cold-start table or empty baseline), division raises `ZeroDivisionError`',
          'pct_diff should use `<=` instead of `>`',
          'today_rows must be converted to string first',
        ],
        correctIndex: 1,
        fixCode: `def is_volume_drop(today_rows: int, baseline_rows: float) -> bool:
    if baseline_rows <= 0:
        return False
    return ((baseline_rows - today_rows) / baseline_rows) > 0.30`,
        explanation:
          'Always guard against zero/negative baselines (cold-start partitions or holidays) before computing percentage drift.',
      },
      tradeoff: {
        antiPattern:
          'Setting static row-count thresholds (`rows > 1000`) and independent alerts on every table without DAG lineage.',
        bestPractice:
          'Compare against rolling 14-day/day-of-week baselines and use OpenLineage graphs to route a single root-cause alert plus downstream blast-radius tags.',
        interviewAnswer:
          'Data observability covers freshness, volume, schema, distribution, and lineage. By pairing rolling baseline checks with DAG lineage, we separate the single upstream root cause from dozens of downstream symptoms, cutting mean time to resolution dramatically.',
        productionTip:
          'Account for weekday vs weekend seasonality in rolling volume baselines so quiet Sunday traffic does not trigger false-positive pager alerts every week.',
      },
    },
  },

  12: {
    chapterIntro:
      'A production lakehouse is only as trustworthy as its orchestration SLA and financial reconciliation checks. In this capstone SQL lab, you will join orchestrator `dag_runs` with `gold_daily_revenue` to report pipeline SLA breaches and verified net revenue—ensuring failed runs never leak unverified dollars into executive totals.',
    sqlPractice: {
      title: 'Lakehouse SLA & Verified Net Revenue Rollup',
      prompt:
        'Left-join `dag_runs` (`run_date`, `pipeline_name`, `status`, `duration_min`, `sla_limit_min`) with `gold_daily_revenue` (`run_date`, `pipeline_name`, `gross_revenue`, `refund_amount`) on `run_date` and `pipeline_name`. For each `pipeline_name`, compute: `total_runs` (`COUNT(*)`), `sla_breaches` (count of runs where `status != \'success\'` OR `duration_min > sla_limit_min` using `COUNT(CASE WHEN ... THEN 1 END)`), and `verified_net_revenue` (`ROUND(SUM(CASE WHEN d.status = \'success\' THEN COALESCE(g.gross_revenue, 0) - COALESCE(g.refund_amount, 0) ELSE 0 END), 2)`). Order by `pipeline_name ASC`.',
      hint: 'Use `LEFT JOIN gold_daily_revenue g ON d.run_date = g.run_date AND d.pipeline_name = g.pipeline_name` so failed DAG runs with no Gold row still count toward `total_runs` and `sla_breaches`.',
      dialectLabel: 'Data Eng SQL (DuckDB)',
      orderMatters: true,
      starterSql: `SELECT d.pipeline_name,
       COUNT(*) AS total_runs,
       COUNT(CASE
               WHEN d.status != 'success' OR d.duration_min > d.sla_limit_min THEN 1
             END) AS sla_breaches,
       -- Add verified_net_revenue counting only successful runs
       0.0 AS verified_net_revenue
FROM dag_runs d
LEFT JOIN gold_daily_revenue g
  ON d.run_date = g.run_date
 AND d.pipeline_name = g.pipeline_name
GROUP BY d.pipeline_name
ORDER BY d.pipeline_name ASC;`,
      solutionSql: `SELECT d.pipeline_name,
       COUNT(*) AS total_runs,
       COUNT(CASE
               WHEN d.status != 'success' OR d.duration_min > d.sla_limit_min THEN 1
             END) AS sla_breaches,
       ROUND(SUM(CASE
                   WHEN d.status = 'success'
                   THEN COALESCE(g.gross_revenue, 0) - COALESCE(g.refund_amount, 0)
                   ELSE 0
                 END), 2) AS verified_net_revenue
FROM dag_runs d
LEFT JOIN gold_daily_revenue g
  ON d.run_date = g.run_date
 AND d.pipeline_name = g.pipeline_name
GROUP BY d.pipeline_name
ORDER BY d.pipeline_name ASC;`,
      tests: [
        {
          name: 'Rolls up SLA breaches and excludes failed-run partial revenue',
          tables: [
            {
              name: 'dag_runs',
              columns: [
                { name: 'run_date', type: 'VARCHAR' },
                { name: 'pipeline_name', type: 'VARCHAR' },
                { name: 'status', type: 'VARCHAR' },
                { name: 'duration_min', type: 'INT' },
                { name: 'sla_limit_min', type: 'INT' },
              ],
              rows: [
                ['2026-04-01', 'checkout_lakehouse', 'success', 18, 30],
                ['2026-04-02', 'checkout_lakehouse', 'success', 42, 30],
                ['2026-04-03', 'checkout_lakehouse', 'failed', 25, 30],
                ['2026-04-01', 'subscriptions_mart', 'success', 12, 20],
                ['2026-04-02', 'subscriptions_mart', 'success', 15, 20],
              ],
            },
            {
              name: 'gold_daily_revenue',
              columns: [
                { name: 'run_date', type: 'VARCHAR' },
                { name: 'pipeline_name', type: 'VARCHAR' },
                { name: 'gross_revenue', type: 'DOUBLE' },
                { name: 'refund_amount', type: 'DOUBLE' },
              ],
              rows: [
                ['2026-04-01', 'checkout_lakehouse', 1000.0, 50.0],
                ['2026-04-02', 'checkout_lakehouse', 1200.5, 100.5],
                ['2026-04-03', 'checkout_lakehouse', 999.0, 0.0],
                ['2026-04-01', 'subscriptions_mart', 500.0, 20.0],
                ['2026-04-02', 'subscriptions_mart', 550.0, 10.0],
              ],
            },
          ],
          expectedColumns: [
            'pipeline_name',
            'total_runs',
            'sla_breaches',
            'verified_net_revenue',
          ],
          expectedRows: [
            ['checkout_lakehouse', 3, 2, 2050],
            ['subscriptions_mart', 2, 0, 1020],
          ],
        },
        {
          name: 'Handles missing Gold row on failed DAG run via LEFT JOIN',
          tables: [
            {
              name: 'dag_runs',
              columns: [
                { name: 'run_date', type: 'VARCHAR' },
                { name: 'pipeline_name', type: 'VARCHAR' },
                { name: 'status', type: 'VARCHAR' },
                { name: 'duration_min', type: 'INT' },
                { name: 'sla_limit_min', type: 'INT' },
              ],
              rows: [
                ['2026-05-01', 'ads_attribution', 'failed', 10, 15],
                ['2026-05-02', 'ads_attribution', 'success', 15, 15],
              ],
            },
            {
              name: 'gold_daily_revenue',
              columns: [
                { name: 'run_date', type: 'VARCHAR' },
                { name: 'pipeline_name', type: 'VARCHAR' },
                { name: 'gross_revenue', type: 'DOUBLE' },
                { name: 'refund_amount', type: 'DOUBLE' },
              ],
              rows: [['2026-05-02', 'ads_attribution', 420.75, 20.75]],
            },
          ],
          expectedColumns: [
            'pipeline_name',
            'total_runs',
            'sla_breaches',
            'verified_net_revenue',
          ],
          expectedRows: [['ads_attribution', 2, 1, 400]],
        },
      ],
    },
    miniQuiz: [
      {
        id: 'de-12-q1',
        question:
          'Why does a production Lakehouse separate object storage (S3 + Iceberg/Delta) from transformation engines (Spark / dbt)?',
        options: [
          'So multiple engines can read open tables without vendor lock-in and scale compute independently of storage',
          'Because S3 cannot store files larger than 10 MB',
          'Because dbt can only query CSV files',
          'To avoid writing unit tests or CI checks',
        ],
        correctIndex: 0,
        explanation:
          'Open table formats (Iceberg/Delta) on object storage let Spark, Trino, DuckDB, and Snowflake share governed ACID tables without duplicating data.',
      },
      {
        id: 'de-12-q2',
        question:
          'Which CI/CD gate prevents broken SQL models from silently deploying to production?',
        options: [
          'Running SQL linting, schema contract checks, and slim-CI tests against staging data before merge',
          'Restarting the Airflow scheduler every 10 minutes',
          'Storing database passwords directly inside `.sql` files',
          'Disabling `LEFT JOIN` across all models',
        ],
        correctIndex: 0,
        explanation:
          'Automated SQL lint + dbt/unit tests + contract compatibility checks in CI catch broken refs, fan-out joins, and schema breaks before merge.',
      },
    ],
    lab: {
      slug: 'data-engineering',
      lessonNumber: 12,
      chapterIntro:
        'Unite ingestion, open table formats, SQL/Spark transforms, orchestration SLAs, and observability into a resilient Lakehouse blueprint.',
      flowTitle: 'End-to-End Production Lakehouse Blueprint',
      flowStages: [
        {
          label: '1. Ingest (CDC / Streams)',
          detail: 'Land raw events and Debezium CDC logs into append-only Bronze Iceberg/Delta tables.',
          example: 'Kafka + Debezium -> bronze.*',
        },
        {
          label: '2. Clean & Model (Silver)',
          detail: 'Deduplicate, enforce data contracts, and maintain SCD Type 2 dimensions.',
          example: 'Spark / dbt Silver -> WAP gate',
        },
        {
          label: '3. Serve KPIs (Gold)',
          detail: 'Build star-schema marts and pre-aggregated cubes for BI & ML.',
          example: 'gold_daily_revenue',
        },
        {
          label: '4. Orchestrate & Observe',
          detail: 'Track `dag_runs` SLAs, OpenLineage blast radius, and cost attribution tags.',
          example: 'Airflow/Dagster + SLA monitor',
        },
      ],
      mistakeHunt: {
        prompt:
          'Spot why this SLA report hides failed DAG runs and undercounts `sla_breaches`.',
        badCode: `SELECT d.pipeline_name,
       COUNT(*) AS total_runs,
       COUNT(CASE WHEN d.duration_min > d.sla_limit_min THEN 1 END) AS sla_breaches
FROM dag_runs d
INNER JOIN gold_daily_revenue g
  ON d.run_date = g.run_date AND d.pipeline_name = g.pipeline_name
GROUP BY d.pipeline_name;`,
        options: [
          'GROUP BY cannot use pipeline_name',
          '`INNER JOIN` drops failed runs with no Gold row, and the `CASE` misses `d.status != \'success\'`',
          'COUNT(CASE...) returns strings instead of integers',
          'ON clause cannot join on two columns',
        ],
        correctIndex: 1,
        fixCode: `SELECT d.pipeline_name,
       COUNT(*) AS total_runs,
       COUNT(CASE WHEN d.status != 'success' OR d.duration_min > d.sla_limit_min THEN 1 END) AS sla_breaches
FROM dag_runs d
LEFT JOIN gold_daily_revenue g
  ON d.run_date = g.run_date AND d.pipeline_name = g.pipeline_name
GROUP BY d.pipeline_name;`,
        explanation:
          'Failed runs frequently produce zero rows in Gold; `LEFT JOIN` keeps them visible and counting `status != \'success\'` captures crash breaches.',
      },
      tradeoff: {
        antiPattern:
          'Tightly coupling ingestion scripts, business SQL, and ad-hoc cron jobs inside one monolithic warehouse with zero lineage or SLA tracking.',
        bestPractice:
          'Separate open-format storage (Iceberg/Delta) from modular compute (Spark + dbt), gate every deploy with CI contracts, and monitor SLAs end-to-end.',
        interviewAnswer:
          'A production lakehouse combines log-based/event ingestion into Bronze, open ACID table formats (Iceberg/Delta) on object storage, modular Silver/Gold transformations with WAP quality gates, and DAG orchestration paired with OpenLineage SLA monitoring.',
        productionTip:
          'Tag every DAG and query with team/domain cost-attribution metadata from day one so warehouse spend optimization is data-driven rather than guesswork.',
      },
    },
  },
};
