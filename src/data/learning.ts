// ============================================================
//  STRUCTURED COURSES & LESSONS (Lesson 1 -> Lesson 2 -> ...)
//
//  Every topic has an ordered series of lessons so students
//  never get lost jumping between random YouTube videos.
//  Each lesson pairs:
//    1. Video + structured notes + code walkthrough
//    2. A hands-on practice challenge right inside the lesson
//
//  TODO: paste your YouTube videoId (part after "v=") into any
//  lesson's `videoId` field, or a `playlistId` on the topic.
// ============================================================

export type Level = 'Beginner' | 'Intermediate' | 'Advanced';

export interface LessonPractice {
  title: string;
  prompt: string;
  example: string;
  fn: { py: string; js: string };
  starter: { py: string; js: string };
  solution: { py: string; js: string };
  tests: { input: unknown[]; expected: unknown }[];
}

export interface Lesson {
  id: string;
  number: number;
  title: string;
  duration: string;
  videoId?: string;
  videoUrl?: string;
  summary: string;
  keyPoints: string[];
  codeSnippet: {
    label: string;
    code: string;
  };
  practice: LessonPractice;
}

export interface LearnTopic {
  slug: string;
  title: string;
  level: Level;
  blurb: string;
  outcomes: string[];
  playlistId?: string;
  lessons: Lesson[];
}

export const lessonCount = (t: LearnTopic) => t.lessons.length;

const sharedPractices: Record<string, LessonPractice> = {
  cleanRows: {
    title: 'Filter Valid Records',
    prompt:
      'In a data pipeline, raw records often contain null or negative values. Given a list of integers `records`, return a new list keeping only numbers greater than `0`.',
    example: 'filter_valid([10, -3, 0, 25, 8])  ->  [10, 25, 8]',
    fn: { py: 'filter_valid', js: 'filterValid' },
    starter: {
      py: 'def filter_valid(records):\n    # return only numbers > 0\n    pass\n',
      js: 'function filterValid(records) {\n  // return only numbers > 0\n  \n}\n',
    },
    solution: {
      py: 'def filter_valid(records):\n    return [r for r in records if r > 0]\n',
      js: 'function filterValid(records) {\n  return records.filter((r) => r > 0);\n}\n',
    },
    tests: [
      { input: [[10, -3, 0, 25, 8]], expected: [10, 25, 8] },
      { input: [[-1, 0, -5]], expected: [] },
      { input: [[1, 2, 3]], expected: [1, 2, 3] },
    ],
  },
  dedupe: {
    title: 'Deduplicate Event IDs',
    prompt:
      'Streaming pipelines frequently receive duplicate events. Return a list of unique items from `items`, preserving the order in which each item first appeared.',
    example: 'dedupe(["e1", "e2", "e1", "e3"])  ->  ["e1", "e2", "e3"]',
    fn: { py: 'dedupe', js: 'dedupe' },
    starter: {
      py: 'def dedupe(items):\n    # remove duplicates while keeping order\n    pass\n',
      js: 'function dedupe(items) {\n  // remove duplicates while keeping order\n  \n}\n',
    },
    solution: {
      py: 'def dedupe(items):\n    seen = set()\n    out = []\n    for x in items:\n        if x not in seen:\n            seen.add(x)\n            out.append(x)\n    return out\n',
      js: 'function dedupe(items) {\n  return [...new Set(items)];\n}\n',
    },
    tests: [
      { input: [['e1', 'e2', 'e1', 'e3']], expected: ['e1', 'e2', 'e3'] },
      { input: [[1, 2, 2, 3, 1]], expected: [1, 2, 3] },
      { input: [[]], expected: [] },
    ],
  },
  batchSum: {
    title: 'Aggregate Daily Revenue',
    prompt:
      'Given a list of order amounts `amounts`, return the total sum of all orders. If the list is empty, return `0`.',
    example: 'total_revenue([120, 80, 50])  ->  250',
    fn: { py: 'total_revenue', js: 'totalRevenue' },
    starter: {
      py: 'def total_revenue(amounts):\n    # return the total revenue\n    pass\n',
      js: 'function totalRevenue(amounts) {\n  // return the total revenue\n  \n}\n',
    },
    solution: {
      py: 'def total_revenue(amounts):\n    return sum(amounts)\n',
      js: 'function totalRevenue(amounts) {\n  return amounts.reduce((a, b) => a + b, 0);\n}\n',
    },
    tests: [
      { input: [[120, 80, 50]], expected: 250 },
      { input: [[]], expected: 0 },
      { input: [[10, 20, 30, 40]], expected: 100 },
    ],
  },
  topRank: {
    title: 'Top K Values (Ranking)',
    prompt:
      'Given a list of numbers `scores` and an integer `k`, return the top `k` largest scores sorted from highest to lowest.',
    example: 'top_k([50, 90, 75, 100, 60], 3)  ->  [100, 90, 75]',
    fn: { py: 'top_k', js: 'topK' },
    starter: {
      py: 'def top_k(scores, k):\n    # return top k scores in descending order\n    pass\n',
      js: 'function topK(scores, k) {\n  // return top k scores in descending order\n  \n}\n',
    },
    solution: {
      py: 'def top_k(scores, k):\n    return sorted(scores, reverse=True)[:k]\n',
      js: 'function topK(scores, k) {\n  return [...scores].sort((a, b) => b - a).slice(0, k);\n}\n',
    },
    tests: [
      { input: [[50, 90, 75, 100, 60], 3], expected: [100, 90, 75] },
      { input: [[10, 20], 1], expected: [20] },
      { input: [[5, 5, 1], 2], expected: [5, 5] },
    ],
  },
};

export const learnTopics: LearnTopic[] = [
  {
    slug: 'data-engineering',
    title: 'Data Engineering',
    level: 'Intermediate',
    blurb: 'Pipelines, data lakes, warehouses, batch and streaming - the complete roadmap.',
    outcomes: [
      'Understand ETL, ELT and medallion architecture',
      'Design batch and streaming data pipelines',
      'Model data for analytics with star schemas',
    ],
    playlistId: '',
    lessons: [
      {
        id: 'de-lesson-1',
        number: 1,
        title: 'What is Data Engineering & the Modern Data Stack',
        duration: '16 min',
        summary:
          'Understand why companies need data engineers, how raw operational data becomes analytics-ready, and where ingestion, storage, transformation, and BI fit together.',
        keyPoints: [
          'OLTP (application databases) vs OLAP (analytical warehouses)',
          'The 4 stages of every pipeline: Ingest -> Store -> Transform -> Serve',
          'Why jumping into tools without understanding data flow causes gaps',
        ],
        codeSnippet: {
          label: 'Pipeline Stage Blueprint (Python)',
          code: `def run_pipeline(raw_events):
    valid = [e for e in raw_events if e.get("amount", 0) > 0]
    total = sum(e["amount"] for e in valid)
    return {"valid_count": len(valid), "revenue": total}`,
        },
        practice: sharedPractices.cleanRows,
      },
      {
        id: 'de-lesson-2',
        number: 2,
        title: 'ETL vs ELT & Medallion Architecture (Bronze, Silver, Gold)',
        duration: '22 min',
        summary:
          'Learn why modern cloud data platforms load raw data first (Bronze), clean and deduplicate it in Silver, and build business aggregates in Gold.',
        keyPoints: [
          'Bronze layer keeps raw, immutable history for replayability',
          'Silver layer enforces schema, deduplication, and data quality',
          'Gold layer powers dashboards and machine learning features',
        ],
        codeSnippet: {
          label: 'Bronze -> Silver Deduplication',
          code: `SELECT event_id, user_id, event_time
FROM (
  SELECT *, ROW_NUMBER() OVER (PARTITION BY event_id ORDER BY ingested_at DESC) AS rn
  FROM bronze_events
)
WHERE rn = 1;`,
        },
        practice: sharedPractices.dedupe,
      },
      {
        id: 'de-lesson-3',
        number: 3,
        title: 'Data Modeling: Fact Tables, Dimension Tables & Star Schema',
        duration: '24 min',
        summary:
          'Design warehouse tables that stay fast and easy to query. Separate measurable business events (facts) from descriptive context (dimensions).',
        keyPoints: [
          'Fact tables store measurements (`amount`, `quantity`) and foreign keys',
          'Dimension tables store attributes (`customer_name`, `city`, `category`)',
          'Slowly Changing Dimensions (SCD Type 1 vs Type 2) track historical changes',
        ],
        codeSnippet: {
          label: 'Star Schema Join (SQL)',
          code: `SELECT d.region, SUM(f.order_amount) AS total_sales
FROM fact_orders f
JOIN dim_customer d ON f.customer_key = d.customer_key
GROUP BY d.region;`,
        },
        practice: sharedPractices.batchSum,
      },
      {
        id: 'de-lesson-4',
        number: 4,
        title: 'Batch vs Streaming & Idempotent Pipelines',
        duration: '20 min',
        summary:
          'Learn how to choose between scheduled batch jobs and real-time streams, and how to make pipelines idempotent so re-running a failed job never duplicates data.',
        keyPoints: [
          'Use batch when hourly/daily freshness meets business SLAs',
          'Use streaming (Kafka / Spark Structured Streaming) for sub-minute alerts',
          'Idempotency: running the same job twice produces the exact same table state',
        ],
        codeSnippet: {
          label: 'Idempotent Partition Overwrite',
          code: `INSERT OVERWRITE TABLE silver_orders
PARTITION (order_date = '2026-11-25')
SELECT order_id, customer_id, amount
FROM staging_orders
WHERE order_date = '2026-11-25';`,
        },
        practice: sharedPractices.topRank,
      },
    ],
  },
  {
    slug: 'sql',
    title: 'SQL',
    level: 'Beginner',
    blurb: 'Joins, window functions, CTEs and query tuning with real interview examples.',
    outcomes: [
      'Write clean queries with joins and aggregations',
      'Master window functions (`ROW_NUMBER`, `RANK`, `LAG`)',
      'Structure complex logic with CTEs and optimise slow queries',
    ],
    playlistId: '',
    lessons: [
      {
        id: 'sql-lesson-1',
        number: 1,
        title: 'Filtering, Aggregations & Execution Order',
        duration: '18 min',
        summary:
          'Master the real order in which SQL executes (`FROM -> WHERE -> GROUP BY -> HAVING -> SELECT -> ORDER BY`) so your queries always behave as expected.',
        keyPoints: [
          '`WHERE` filters raw rows before grouping; `HAVING` filters groups after aggregation',
          '`COUNT(*)` counts rows while `COUNT(col)` ignores `NULL` values',
          'Always alias aggregated columns clearly for downstream pipelines',
        ],
        codeSnippet: {
          label: 'GROUP BY + HAVING',
          code: `SELECT department, COUNT(*) AS headcount, AVG(salary) AS avg_salary
FROM employees
WHERE active = TRUE
GROUP BY department
HAVING COUNT(*) >= 5;`,
        },
        practice: sharedPractices.cleanRows,
      },
      {
        id: 'sql-lesson-2',
        number: 2,
        title: 'Mastering Joins: INNER, LEFT, FULL & Anti-Joins',
        duration: '21 min',
        summary:
          'Combine datasets accurately and find missing records across tables using `LEFT JOIN ... WHERE right.id IS NULL`.',
        keyPoints: [
          '`INNER JOIN` keeps only matching rows on both sides',
          '`LEFT JOIN` preserves all left rows even when no match exists',
          'Watch out for row fan-out when joining on non-unique keys',
        ],
        codeSnippet: {
          label: 'Left Anti-Join (Find Customers Without Orders)',
          code: `SELECT c.customer_id, c.name
FROM customers c
LEFT JOIN orders o ON c.customer_id = o.customer_id
WHERE o.order_id IS NULL;`,
        },
        practice: sharedPractices.dedupe,
      },
      {
        id: 'sql-lesson-3',
        number: 3,
        title: 'Window Functions: ROW_NUMBER, RANK, DENSE_RANK & LAG',
        duration: '25 min',
        summary:
          'Calculate rankings, running totals, and period-over-period comparisons without collapsing rows.',
        keyPoints: [
          '`PARTITION BY` divides rows into windows; `ORDER BY` sorts inside each window',
          'Use `ROW_NUMBER() = 1` inside a CTE to deduplicate records',
          'Use `LAG()` and `LEAD()` to compare a row with previous or next rows',
        ],
        codeSnippet: {
          label: 'Top Earners Per Department',
          code: `WITH ranked AS (
  SELECT name, department, salary,
         DENSE_RANK() OVER (PARTITION BY department ORDER BY salary DESC) AS rnk
  FROM employees
)
SELECT * FROM ranked WHERE rnk <= 3;`,
        },
        practice: sharedPractices.topRank,
      },
      {
        id: 'sql-lesson-4',
        number: 4,
        title: 'CTEs, Subqueries & Query Performance Tuning',
        duration: '19 min',
        summary:
          'Break complex queries into readable CTE building blocks and avoid common performance pitfalls on large tables.',
        keyPoints: [
          'Filter early and project only required columns instead of `SELECT *`',
          'Partition pruning drastically reduces bytes scanned in cloud warehouses',
          'Avoid wrapping indexed/partitioned columns in functions inside `WHERE`',
        ],
        codeSnippet: {
          label: 'Sargable Date Filter',
          code: `-- Fast: uses partition pruning
SELECT SUM(amount) FROM orders
WHERE created_at >= '2026-11-01' AND created_at < '2026-12-01';`,
        },
        practice: sharedPractices.batchSum,
      },
    ],
  },
  {
    slug: 'python',
    title: 'Python',
    level: 'Beginner',
    blurb: 'Python from zero for data work - data structures, files, APIs and automation.',
    outcomes: [
      'Use lists, dicts and sets for fast data processing',
      'Read and write CSV, JSON and API payloads cleanly',
      'Write modular, testable Python functions',
    ],
    playlistId: '',
    lessons: [
      {
        id: 'py-lesson-1',
        number: 1,
        title: 'Core Data Structures: Lists, Dictionaries & Sets',
        duration: '20 min',
        summary:
          'Choose the right data structure for every task: lists for ordered sequences, sets for O(1) membership checks, and dictionaries for key-value lookups.',
        keyPoints: [
          'List comprehensions transform and filter sequences in one readable line',
          'Sets remove duplicates and check membership in O(1) average time',
          'Dictionaries map IDs to records without nested loops',
        ],
        codeSnippet: {
          label: 'List Comprehension & Set Lookup',
          code: `valid_ids = {101, 102, 105}
orders = [{"id": 101, "amt": 50}, {"id": 999, "amt": 20}]
clean = [o for o in orders if o["id"] in valid_ids]`,
        },
        practice: sharedPractices.cleanRows,
      },
      {
        id: 'py-lesson-2',
        number: 2,
        title: 'Functions, Modules & Clean Error Handling',
        duration: '18 min',
        summary:
          'Structure reusable pipeline helpers with type hints, default arguments, and targeted `try / except` blocks.',
        keyPoints: [
          'Keep functions focused on a single transformation step',
          'Catch specific exceptions (`ValueError`, `KeyError`) rather than bare `except:`',
          'Return predictable types so downstream steps never crash unexpectedly',
        ],
        codeSnippet: {
          label: 'Safe Record Parser',
          code: `def parse_amount(raw: str) -> int:
    try:
        return max(0, int(raw.strip()))
    except ValueError:
        return 0`,
        },
        practice: sharedPractices.dedupe,
      },
      {
        id: 'py-lesson-3',
        number: 3,
        title: 'Working with JSON, CSV & REST APIs',
        duration: '23 min',
        summary:
          'Ingest data from files and HTTP endpoints using context managers (`with open(...)`) and `json`.',
        keyPoints: [
          'Always use `with open(..., encoding="utf-8")` so file handles close automatically',
          'Use `dict.get(key, default)` when reading optional fields from external JSON',
          'Paginate API responses and handle rate limits gracefully',
        ],
        codeSnippet: {
          label: 'Summarizing JSON Records',
          code: `import json

def sum_payload(json_str: str) -> int:
    rows = json.loads(json_str)
    return sum(r.get("amount", 0) for r in rows)`,
        },
        practice: sharedPractices.batchSum,
      },
      {
        id: 'py-lesson-4',
        number: 4,
        title: 'Sorting, Aggregating & Preparing Data for Warehouses',
        duration: '21 min',
        summary:
          'Use `sorted()` with custom `key` functions and `collections.Counter` / `defaultdict` to group and rank datasets.',
        keyPoints: [
          '`sorted(items, key=..., reverse=True)` sorts without mutating the original list',
          '`defaultdict(list)` groups records by key in a single pass',
          'Generator expressions process large files with minimal memory',
        ],
        codeSnippet: {
          label: 'Custom Sorting in Python',
          code: `top_users = sorted(users, key=lambda u: u["score"], reverse=True)[:3]`,
        },
        practice: sharedPractices.topRank,
      },
    ],
  },
  {
    slug: 'pyspark',
    title: 'Spark / PySpark',
    level: 'Intermediate',
    blurb: 'Distributed processing, DataFrames, transformations and optimisation.',
    outcomes: [
      'Understand Spark driver, executors, partitions and lazy evaluation',
      'Transform large datasets with the PySpark DataFrame API',
      'Avoid unnecessary shuffles and optimise joins with broadcasting',
    ],
    playlistId: '',
    lessons: [
      {
        id: 'spark-lesson-1',
        number: 1,
        title: 'Spark Architecture: Driver, Executors & Lazy Evaluation',
        duration: '22 min',
        summary:
          'See how Spark splits data into partitions across executors and builds a physical execution plan only when an action is triggered.',
        keyPoints: [
          'Transformations (`filter`, `select`, `withColumn`) are lazy',
          'Actions (`count`, `collect`, `write`) trigger job execution',
          'Narrow transformations stay within a partition; wide transformations shuffle data',
        ],
        codeSnippet: {
          label: 'PySpark Filter & Select',
          code: `from pyspark.sql import functions as F

clean_df = (
    raw_df.filter(F.col("amount") > 0)
          .select("order_id", "customer_id", "amount")
)`,
        },
        practice: sharedPractices.cleanRows,
      },
      {
        id: 'spark-lesson-2',
        number: 2,
        title: 'DataFrame Transformations, Deduplication & Windowing',
        duration: '24 min',
        summary:
          'Clean and deduplicate distributed datasets using `dropDuplicates` and `Window.partitionBy`.',
        keyPoints: [
          'Prefer built-in `pyspark.sql.functions` over Python UDFs for Catalyst optimisation',
          'Use `dropDuplicates(["event_id"])` or window ranking to keep latest records',
          'Handle nulls explicitly with `fillna` or `coalesce`',
        ],
        codeSnippet: {
          label: 'PySpark Deduplication',
          code: `from pyspark.sql.window import Window
from pyspark.sql import functions as F

w = Window.partitionBy("event_id").orderBy(F.col("ts").desc())
deduped = df.withColumn("rn", F.row_number().over(w)).filter("rn = 1")`,
        },
        practice: sharedPractices.dedupe,
      },
      {
        id: 'spark-lesson-3',
        number: 3,
        title: 'Joins, Broadcast Optimisation & Handling Data Skew',
        duration: '26 min',
        summary:
          'Speed up large-table joins by broadcasting small dimension tables and diagnosing skewed keys in the Spark UI.',
        keyPoints: [
          '`F.broadcast(small_df)` avoids shuffling the large fact table',
          'Data skew happens when one partition holds disproportionately many rows',
          'Adaptive Query Execution (AQE) coalesces partitions and splits skewed joins',
        ],
        codeSnippet: {
          label: 'Broadcast Join in PySpark',
          code: `joined_df = fact_orders.join(
    F.broadcast(dim_customers),
    on="customer_id",
    how="left"
)`,
        },
        practice: sharedPractices.batchSum,
      },
      {
        id: 'spark-lesson-4',
        number: 4,
        title: 'Partitioning, Parquet / Delta Lake & Writing Output',
        duration: '20 min',
        summary:
          'Write optimised columnar files partitioned by low-cardinality date columns for fast downstream reads.',
        keyPoints: [
          'Parquet and Delta store data in compressed columnar format with min/max stats',
          'Use `repartition` or `coalesce` to avoid the small-files problem',
          'Partition by date/region, never by high-cardinality IDs',
        ],
        codeSnippet: {
          label: 'Partitioned Delta Write',
          code: `(clean_df.write
    .format("delta")
    .mode("overwrite")
    .partitionBy("order_date")
    .save("/mnt/datalake/silver/orders"))`,
        },
        practice: sharedPractices.topRank,
      },
    ],
  },
  {
    slug: 'linux',
    title: 'Linux & Shell',
    level: 'Beginner',
    blurb: 'Command line essentials every data engineer needs.',
    outcomes: [
      'Navigate filesystems and inspect large log/CSV files from the terminal',
      'Chain text-processing tools (`grep`, `awk`, `sed`, `sort`, `uniq`)',
      'Automate recurring jobs with shell scripts and `cron`',
    ],
    playlistId: '',
    lessons: [
      {
        id: 'linux-lesson-1',
        number: 1,
        title: 'Terminal Navigation, Files & Permissions',
        duration: '15 min',
        summary: 'Move confidently across directories, inspect files without opening editors, and manage permissions.',
        keyPoints: [
          '`pwd`, `ls -lah`, `cd`, `mkdir -p`, `cp`, `mv` for daily navigation',
          'Use `head`, `tail -f`, and `less` to inspect multi-gigabyte files safely',
          '`chmod +x script.sh` makes a shell script executable',
        ],
        codeSnippet: {
          label: 'Inspecting a Large CSV File',
          code: `head -n 5 transactions.csv
wc -l transactions.csv
tail -f /var/log/pipeline.log`,
        },
        practice: sharedPractices.cleanRows,
      },
      {
        id: 'linux-lesson-2',
        number: 2,
        title: 'Pipes, Redirection & Fast Text Processing',
        duration: '19 min',
        summary: 'Combine `grep`, `cut`, `sort`, and `uniq` with `|` pipes to clean and audit data files in seconds.',
        keyPoints: [
          '`|` sends stdout of one command into stdin of the next',
          '`sort -u` or `sort | uniq -c` finds unique values and frequency counts',
          '`grep -i "ERROR"` filters log lines matching a pattern',
        ],
        codeSnippet: {
          label: 'Extract Unique User IDs from CSV',
          code: `cut -d',' -f2 events.csv | tail -n +2 | sort -u > unique_users.txt`,
        },
        practice: sharedPractices.dedupe,
      },
      {
        id: 'linux-lesson-3',
        number: 3,
        title: 'Shell Scripting & Cron Scheduling',
        duration: '20 min',
        summary: 'Write fail-safe bash scripts with `set -euo pipefail` and schedule automated runs with `cron`.',
        keyPoints: [
          'Always start bash scripts with `#!/usr/bin/env bash` and `set -euo pipefail`',
          'Check exit codes (`$?`) and log timestamps for observability',
          'Cron expressions (`0 2 * * *`) run jobs on a predictable schedule',
        ],
        codeSnippet: {
          label: 'Fail-safe Ingestion Script',
          code: `#!/usr/bin/env bash
set -euo pipefail
echo "[$(date -Iseconds)] Starting daily load..."
python3 ingest.py --date "$(date +%F)"`,
        },
        practice: sharedPractices.batchSum,
      },
    ],
  },
  {
    slug: 'airflow',
    title: 'Airflow & Orchestration',
    level: 'Intermediate',
    blurb: 'Schedule and monitor pipelines with Apache Airflow.',
    outcomes: [
      'Build modular DAGs with clear task dependencies',
      'Configure retries, alerts, backfills and idempotency',
      'Monitor pipeline runs and troubleshoot failures',
    ],
    playlistId: '',
    lessons: [
      {
        id: 'airflow-lesson-1',
        number: 1,
        title: 'Core Concepts: DAGs, Operators, Tasks & Scheduling',
        duration: '18 min',
        summary: 'Understand how Airflow represents workflows as Directed Acyclic Graphs and schedules logical data intervals.',
        keyPoints: [
          'A DAG defines task dependencies without cycles (`extract >> transform >> load`)',
          'Keep heavy data processing in Spark/warehouse; use Airflow to orchestrate',
          '`catchup=False` avoids accidentally triggering hundreds of historical runs',
        ],
        codeSnippet: {
          label: 'TaskFlow API DAG',
          code: `from airflow.decorators import dag, task
from datetime import datetime

@dag(schedule="@daily", start_date=datetime(2026, 1, 1), catchup=False)
def orders_pipeline():
    @task
    def extract():
        return [120, 80, 50]
    extract()`,
        },
        practice: sharedPractices.cleanRows,
      },
      {
        id: 'airflow-lesson-2',
        number: 2,
        title: 'Retries, Sensors, Backfills & Idempotent Runs',
        duration: '22 min',
        summary: 'Design resilient tasks that recover from transient network blips and support safe historical backfills.',
        keyPoints: [
          'Set `retries` and `retry_delay` in `default_args` for transient failures',
          'Pass the logical date (`{{ ds }}`) so every run processes its own partition',
          'Use deferrable sensors to wait for upstream files without blocking workers',
        ],
        codeSnippet: {
          label: 'Partitioned Task Execution',
          code: `run_spark = BashOperator(
    task_id="transform_daily_orders",
    bash_command="spark-submit job.py --date {{ ds }}",
    retries=2,
)`,
        },
        practice: sharedPractices.batchSum,
      },
    ],
  },
  {
    slug: 'cloud',
    title: 'Cloud (AWS / Azure / GCP)',
    level: 'Intermediate',
    blurb: 'Hands-on data engineering on the major clouds.',
    outcomes: [
      'Map core storage, compute and warehouse services across AWS, Azure and GCP',
      'Build a multi-layer cloud data lake (Raw, Silver, Gold)',
      'Secure data access with IAM roles and least privilege',
    ],
    playlistId: '',
    lessons: [
      {
        id: 'cloud-lesson-1',
        number: 1,
        title: 'Cloud Data Lake Storage: S3, ADLS Gen2 & GCS',
        duration: '20 min',
        summary: 'Organize object storage into zone folders (`raw/`, `silver/`, `gold/`) with lifecycle policies and IAM security.',
        keyPoints: [
          'Object storage decouples cheap, durable storage from elastic compute',
          'Structure paths consistently: `s3://bucket/silver/orders/dt=2026-11-25/`',
          'Use IAM roles rather than hard-coded access keys in pipeline code',
        ],
        codeSnippet: {
          label: 'Cloud Lake Path Layout',
          code: `abfss://datalake@acct.dfs.core.windows.net/bronze/events/2026/11/25/
abfss://datalake@acct.dfs.core.windows.net/silver/events/dt=2026-11-25/
abfss://datalake@acct.dfs.core.windows.net/gold/daily_revenue/`,
        },
        practice: sharedPractices.cleanRows,
      },
      {
        id: 'cloud-lesson-2',
        number: 2,
        title: 'Cloud Data Warehouses: BigQuery, Snowflake & Redshift',
        duration: '23 min',
        summary: 'Load and query petabyte-scale tables cost-effectively using partitioning and clustering.',
        keyPoints: [
          'Partition tables by date and cluster by frequently filtered dimensions',
          'Never run unfiltered `SELECT *` on large pay-per-terabyte tables',
          'Materialize recurring heavy aggregations into Gold summary tables',
        ],
        codeSnippet: {
          label: 'Partitioned & Clustered Table (BigQuery)',
          code: `CREATE TABLE analytics.orders_gold
PARTITION BY order_date
CLUSTER BY region, customer_id AS
SELECT * FROM analytics.orders_silver;`,
        },
        practice: sharedPractices.topRank,
      },
    ],
  },
  {
    slug: 'system-design',
    title: 'System Design',
    level: 'Advanced',
    blurb: 'Design scalable data systems and crack design interviews.',
    outcomes: [
      'Clarify throughput, latency, and freshness SLAs before drawing boxes',
      'Design end-to-end batch and real-time architectures',
      'Handle backpressure, schema evolution, and disaster recovery',
    ],
    playlistId: '',
    lessons: [
      {
        id: 'sd-lesson-1',
        number: 1,
        title: 'How to Approach a Data System Design Problem',
        duration: '21 min',
        summary: 'Use a repeatable 4-step framework: Requirements & SLAs -> Ingestion -> Storage & Processing -> Serving & Monitoring.',
        keyPoints: [
          'Always ask about data volume (GB/day), peak QPS, and freshness latency first',
          'Separate hot real-time paths from cold historical batch paths',
          'Plan for late-arriving data and dead-letter queues (DLQ)',
        ],
        codeSnippet: {
          label: 'Capacity Estimation Formula',
          code: `Events/sec = 10,000 | Avg event = 1 KB
Daily raw volume = 10,000 * 86,400 * 1 KB ≈ 864 GB/day
Compressed Parquet (~4x) ≈ 216 GB/day`,
        },
        practice: sharedPractices.batchSum,
      },
      {
        id: 'sd-lesson-2',
        number: 2,
        title: 'Designing a Real-Time Clickstream & Analytics Platform',
        duration: '25 min',
        summary: 'Combine Kafka, stream processing, and a lakehouse so product teams get real-time alerts and accurate daily reports.',
        keyPoints: [
          'Kafka decouples high-throughput producers from multiple consumers',
          'Use watermarking to handle out-of-order events in streaming windows',
          'Sink raw events to object storage so batch jobs can always reprocess history',
        ],
        codeSnippet: {
          label: 'Architecture Flow',
          code: `Clients -> API Gateway -> Kafka -> Spark Streaming -> Delta Lake (Bronze/Silver/Gold) -> BI`,
        },
        practice: sharedPractices.dedupe,
      },
    ],
  },
  {
    slug: 'gen-ai',
    title: 'Generative AI',
    level: 'Beginner',
    blurb: 'LLMs, prompts and building with AI, explained simply.',
    outcomes: [
      'Understand tokens, embeddings, and how LLMs generate responses',
      'Write structured prompts with few-shot examples and JSON schemas',
      'Connect LLMs to your own data with Retrieval-Augmented Generation (RAG)',
    ],
    playlistId: '',
    lessons: [
      {
        id: 'ai-lesson-1',
        number: 1,
        title: 'How LLMs Work & Structured Prompt Engineering',
        duration: '17 min',
        summary: 'Get reliable, deterministic outputs from language models by giving clear roles, constraints, and examples.',
        keyPoints: [
          'Be specific about output format (e.g. strict JSON schema or SQL query)',
          'Provide 1-2 representative examples (few-shot prompting) for edge cases',
          'Validate and sanitize model outputs before running them in production',
        ],
        codeSnippet: {
          label: 'Structured Prompt Template',
          code: `System: You are a SQL assistant. Return only valid ANSI SQL.
Schema: orders(order_id, customer_id, amount, created_at)
User: Top 3 customers by total spend in November 2026.`,
        },
        practice: sharedPractices.cleanRows,
      },
      {
        id: 'ai-lesson-2',
        number: 2,
        title: 'RAG Data Pipelines: Chunking, Embeddings & Vector Search',
        duration: '22 min',
        summary: 'See why data engineering is critical for AI: preparing clean document chunks and keeping vector indexes fresh.',
        keyPoints: [
          'Garbage in, garbage out: clean and deduplicate documents before embedding',
          'Chunk documents with small overlap so context is never cut mid-sentence',
          'Store metadata (source, timestamp) alongside vectors for filtered retrieval',
        ],
        codeSnippet: {
          label: 'RAG Retrieval Pipeline',
          code: `Docs -> Clean & Dedupe -> Chunk (512 tokens) -> Embed -> Vector DB -> Top-K Context -> LLM`,
        },
        practice: sharedPractices.topRank,
      },
    ],
  },
  {
    slug: 'interview',
    title: 'Interview Preparation',
    level: 'Advanced',
    blurb: 'Frequently asked questions and mock interviews.',
    outcomes: [
      'Solve top SQL and Python coding patterns under interview time limits',
      'Explain your past data engineering projects using the STAR framework',
      'Avoid common mistakes in technical and system design rounds',
    ],
    playlistId: '',
    lessons: [
      {
        id: 'int-lesson-1',
        number: 1,
        title: 'Must-Know SQL & Python Coding Patterns',
        duration: '24 min',
        summary: 'Practise the highest-frequency coding questions asked in data engineer and data analyst interviews.',
        keyPoints: [
          'Clarify edge cases (empty inputs, ties, NULLs, duplicates) before coding',
          'State time and space complexity clearly (e.g., O(n) with a hash set)',
          'Test your solution against a small example trace out loud',
        ],
        codeSnippet: {
          label: 'O(n) Hash Map Pattern',
          code: `def two_sum(nums, target):
    seen = {}
    for i, x in enumerate(nums):
        if target - x in seen:
            return [seen[target - x], i]
        seen[x] = i`,
        },
        practice: sharedPractices.dedupe,
      },
      {
        id: 'int-lesson-2',
        number: 2,
        title: 'Project Deep-Dive & Troubleshooting Scenarios',
        duration: '20 min',
        summary: 'Present your production pipelines clearly and answer "What do you do when a Spark job slows down?" with confidence.',
        keyPoints: [
          'Explain business problem -> scale/volume -> design trade-offs -> measurable impact',
          'Walk through debugging systematically: data volume spike, skew, shuffle, or resource contention',
          'Always mention data quality checks and idempotent recovery',
        ],
        codeSnippet: {
          label: 'Spark Debugging Checklist',
          code: `1. Check input volume & file count (small files?)
2. Inspect Spark UI stages for skewed tasks / spill to disk
3. Verify broadcast join thresholds & partition pruning`,
        },
        practice: sharedPractices.topRank,
      },
    ],
  },
];
