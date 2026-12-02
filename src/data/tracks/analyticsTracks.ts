import { buildTrack, type LearnTopic } from '../sharedPractices';

export const analyticsTracks: LearnTopic[] = [
  // =========================================================================
  // 1. DUCKDB & POLARS (LOCAL-FIRST STACK)
  // =========================================================================
  buildTrack({
    slug: 'duckdb-polars',
    domain: 'Analytics & BI',
    title: 'DuckDB & Polars (Local-First Stack)',
    level: 'Intermediate',
    blurb:
      'Analyze multi-gigabyte Parquet and CSV datasets directly on your laptop at warehouse speed using DuckDB SQL and Polars LazyFrames.',
    outcomes: [
      'Query local and S3 Parquet files directly with zero ETL ingestion using DuckDB',
      'Build lazy, query-optimized transformation pipelines with the Polars Expression API',
      'Exchange data zero-copy between DuckDB and Polars via Apache Arrow',
      'Ship fast, memory-bounded local-first analytics apps and CLI data workflows',
    ],
    episodes: [
      // 1. Foundations (Ep 1-4)
      {
        title: 'Why Local-First Analytics Beats Cloud Spin-Up for <100 GB Data',
        stage: '1. Foundations',
        duration: '15 min',
        summary:
          'Understand columnar vectorized execution, SIMD processing, and why modern laptops crush medium-data workloads without a cluster.',
        keyPoints: [
          'Modern NVMe SSDs + multi-core CPUs process tens of gigabytes locally in seconds',
          'Columnar storage lets DuckDB and Polars read only needed columns and skip row groups',
          'Zero cluster cold-start or cloud egress bills during exploratory analysis and testing',
        ],
        snippetLabel: 'DuckDB Instant Parquet Query',
        code: `import duckdb

# Query 50M rows straight from Parquet without loading into a database first
summary = duckdb.sql("""
    SELECT country, COUNT(*) AS orders, ROUND(SUM(amount), 2) AS revenue
    FROM 'data/orders_*.parquet'
    WHERE order_date >= DATE '2026-01-01'
    GROUP BY country
    ORDER BY revenue DESC
""").df()
print(summary.head())`,
        practiceKey: 'batchSum',
      },
      {
        title: 'DuckDB SQL Essentials: Querying CSV, JSON & Parquet Zero-Copy',
        stage: '1. Foundations',
        duration: '18 min',
        summary:
          'Use DuckDB friendly SQL extensions (EXCLUDE, REPLACE, COLUMNS, globbing) to inspect messy files on disk effortlessly.',
        keyPoints: [
          'read_parquet and read_csv_auto infer schemas and support hive_partitioning=true',
          'DuckDB SQL adds ergonomic clauses like SELECT * EXCLUDE (pii) and GROUP BY ALL',
          'Attach persistent .duckdb files or run purely in-memory with :memory:',
        ],
        snippetLabel: 'Ergonomic DuckDB SQL',
        code: `SELECT
    date_trunc('month', event_ts) AS month,
    event_type,
    COUNT(*) AS events
FROM read_parquet('events/year=*/month=*/*.parquet', hive_partitioning = true)
WHERE event_ts >= CURRENT_DATE - INTERVAL '90 days'
GROUP BY ALL
ORDER BY month DESC, events DESC;`,
        practiceKey: 'cleanRows',
      },
      {
        title: 'Polars DataFrames & The Expression API Mindset',
        stage: '1. Foundations',
        duration: '20 min',
        summary:
          'Ditch slow row-wise lambdas and Pandas index headaches by thinking in parallel Polars expressions.',
        keyPoints: [
          'Expressions like pl.col("price") * pl.col("qty") execute in parallel across Rust threads',
          'Polars has no hidden row index; every transformation is explicit and predictable',
          'Use .over("partition_col") for SQL-style window functions inside select or with_columns',
        ],
        snippetLabel: 'Polars Parallel Expressions',
        code: `import polars as pl

df = pl.read_parquet("sales.parquet")
enriched = df.filter(pl.col("amount") > 0).with_columns(
    (pl.col("amount") * 0.1).alias("tax"),
    pl.col("amount").sum().over("customer_id").alias("customer_ltv"),
    pl.col("email").str.strip_chars().str.to_lowercase(),
)
print(enriched.head(5))`,
        practiceKey: 'normalizeEmails',
      },
      {
        title: 'Eager vs. Lazy Execution: Predicate & Projection Pushdown',
        stage: '1. Foundations',
        duration: '19 min',
        summary:
          'Switch from pl.read_parquet to pl.scan_parquet so Polars rewrites and prunes your query plan before touching a single byte.',
        keyPoints: [
          'scan_parquet builds a LazyFrame logical plan without loading data into RAM',
          'Projection pushdown skips unused columns; predicate pushdown filters Parquet row groups',
          'Inspect optimized plans with .explain() before calling .collect()',
        ],
        snippetLabel: 'LazyFrame Query Plan',
        code: `import polars as pl

q = (
    pl.scan_parquet("logs/*.parquet")
    .filter(pl.col("status_code") >= 500)
    .group_by("service")
    .agg(
        pl.len().alias("error_count"),
        pl.col("latency_ms").quantile(0.95).alias("p95_ms"),
    )
    .sort("error_count", descending=True)
)
print(q.explain())
result = q.collect()`,
        practiceKey: 'validatePort',
      },

      // 2. Intermediate (Ep 5-8)
      {
        title: 'Zero-Copy Interop: DuckDB + Polars + Apache Arrow',
        stage: '2. Intermediate',
        duration: '17 min',
        summary:
          'Combine DuckDB SQL expressiveness with Polars DataFrame ergonomics at near-zero memory overhead using Arrow IPC.',
        keyPoints: [
          'DuckDB natively scans Polars DataFrames and LazyFrames directly in SQL FROM clauses',
          'Use .pl() on a DuckDB relation to return a Polars DataFrame without copying buffers',
          'Stream Arrow RecordBatches between engines for datasets larger than memory',
        ],
        snippetLabel: 'DuckDB <-> Polars Zero-Copy',
        code: `import duckdb
import polars as pl

orders_lf = pl.scan_parquet("orders.parquet").filter(pl.col("amount") > 0)

# DuckDB queries the Polars LazyFrame directly via Arrow
top_customers = duckdb.sql("""
    SELECT customer_id, SUM(amount) AS total_spend
    FROM orders_lf
    GROUP BY customer_id
    ORDER BY total_spend DESC
    LIMIT 10
""").pl()

print(top_customers)`,
        practiceKey: 'topRank',
      },
      {
        title: 'Window Functions, ASOF Joins & Time-Series Resampling',
        stage: '2. Intermediate',
        duration: '22 min',
        summary:
          'Align irregular sensor ticks, financial quotes, and rolling metrics cleanly in both DuckDB and Polars.',
        keyPoints: [
          'ASOF joins match each row to the nearest prior timestamp without expensive cross joins',
          'Polars group_by_dynamic and DuckDB TIME_BUCKET simplify calendar and rolling windows',
          'Ensure sort keys are ascending before running join_asof for O(n) merge performance',
        ],
        snippetLabel: 'Polars Time-Series ASOF Join',
        code: `import polars as pl

trades = pl.read_parquet("trades.parquet").sort("ts")
quotes = pl.read_parquet("quotes.parquet").sort("ts")

matched = trades.join_asof(
    quotes,
    on="ts",
    by="ticker",
    strategy="backward",
    tolerance="5s",
)
rolling = matched.sort("ts").rolling(index_column="ts", period="15m").agg(
    pl.col("price").mean().alias("vwap_15m")
)`,
        practiceKey: 'movingWindow',
      },
      {
        title: 'Handling Nested JSON, Lists & Structs Without Blowing Up RAM',
        stage: '2. Intermediate',
        duration: '20 min',
        summary:
          'Tame semi-structured API payloads and event logs with DuckDB UNNEST and Polars struct/list namespaces.',
        keyPoints: [
          'Use pl.col("payload").struct.field("user_id") instead of Python json.loads UDFs',
          'Flatten arrays cleanly with .explode() in Polars or UNNEST() in DuckDB',
          'DuckDB read_json_auto samples records to infer nested STRUCT and LIST types automatically',
        ],
        snippetLabel: 'Polars Struct & List Unnesting',
        code: `import polars as pl

raw = pl.scan_ndjson("webhooks.jsonl")
flat = (
    raw.with_columns(
        pl.col("event").struct.field("id").alias("event_id"),
        pl.col("event").struct.field("items").alias("items"),
    )
    .explode("items")
    .unique(subset=["event_id"], keep="first", maintain_order=True)
    .select("event_id", pl.col("items").struct.unnest())
)
print(flat.collect())`,
        practiceKey: 'dedupe',
      },
      {
        title: 'Querying Cloud Lakes Locally: S3, Iceberg & Delta Lake via httpfs',
        stage: '2. Intermediate',
        duration: '21 min',
        summary:
          'Read production Iceberg and Delta tables straight from object storage without spinning up Spark or Snowflake.',
        keyPoints: [
          'Install and load DuckDB httpfs, delta, or iceberg extensions in one SQL command',
          'Use CREATE SECRET to authenticate cleanly against AWS S3, GCS, or Cloudflare R2',
          'HTTP range requests fetch only Parquet footers and filtered column chunks over the wire',
        ],
        snippetLabel: 'DuckDB Delta Lake on S3',
        code: `INSTALL httpfs;
INSTALL delta;
LOAD httpfs;
LOAD delta;

CREATE SECRET s3_prod (TYPE S3, PROVIDER CREDENTIAL_CHAIN);

SELECT region, COUNT(*) AS active_users
FROM delta_scan('s3://analytics-lake/gold/user_sessions')
WHERE session_date = CURRENT_DATE - INTERVAL '1 day'
GROUP BY region;`,
        practiceKey: 'cleanRows',
      },

      // 3. Advanced & Production (Ep 9-12)
      {
        title: 'Out-of-Core Streaming: Processing 100 GB on a 16 GB Laptop',
        stage: '3. Advanced & Production',
        duration: '23 min',
        summary:
          'Tune DuckDB temp spill directories and Polars streaming engine so massive pipelines never hit OOM.',
        keyPoints: [
          'Set DuckDB memory_limit and temp_directory to spill hash joins safely to fast NVMe',
          'Use Polars .collect(engine="streaming") or .sink_parquet() to stream end-to-end',
          'Partition huge outputs by date or bucket key to avoid single giant Parquet files',
        ],
        snippetLabel: 'Streaming Sink to Partitioned Parquet',
        code: `import polars as pl

pipeline = (
    pl.scan_parquet("raw_clicks/*.parquet")
    .filter(pl.col("bot_score") < 0.2)
    .with_columns(pl.col("ts").dt.date().alias("dt"))
    .group_by(["dt", "campaign_id"])
    .agg(pl.len().alias("clicks"), pl.col("spend").sum())
)

# Streams batches straight to disk with bounded RAM
pipeline.sink_parquet("out/daily_campaign_metrics.parquet")`,
        practiceKey: 'batchSum',
      },
      {
        title: 'Writing Rust-Speed Polars Plugins & DuckDB Scalar UDFs',
        stage: '3. Advanced & Production',
        duration: '24 min',
        summary:
          'Extend DuckDB and Polars when built-in expressions fall short—from PyArrow vectorized UDFs to Rust PyO3 plugins.',
        keyPoints: [
          'Avoid Python row-by-row .map_elements(); prefer vectorized Arrow UDFs or native expressions',
          'DuckDB create_function with Arrow type bindings avoids Python GIL bottlenecks',
          'Polars expression plugins written in Rust execute inside the native thread pool',
        ],
        snippetLabel: 'DuckDB Vectorized Arrow UDF',
        code: `import duckdb
import pyarrow as pa
import pyarrow.compute as pc

def clean_domain(arr: pa.Array) -> pa.Array:
    lowered = pc.utf8_lower(pc.utf8_trim_whitespace(arr))
    return pc.replace_substring_regex(lowered, r"^https?://", "")

con = duckdb.connect()
con.create_function("clean_domain", clean_domain, [str], str, type="arrow")
print(con.sql("SELECT clean_domain('  HTTPS://Example.COM ') AS host").fetchall())`,
        practiceKey: 'normalizeEmails',
      },
      {
        title: 'DuckDB in Production: Concurrency, MotherDuck & DuckLake',
        stage: '3. Advanced & Production',
        duration: '21 min',
        summary:
          'Design single-writer / multi-reader architectures, hybrid local-cloud caching, and safe CI pipeline deployments.',
        keyPoints: [
          'DuckDB allows one read-write process or multiple concurrent read_only=True readers',
          'Export analytical snapshots as immutable Parquet or read-only .duckdb artifacts for APIs',
          'MotherDuck extends DuckDB with serverless cloud storage and hybrid query splitting',
        ],
        snippetLabel: 'Read-Only API Connection Pattern',
        code: `import duckdb

# FastAPI / backend worker opens snapshot in read-only mode
con = duckdb.connect("artifacts/metrics_snapshot.duckdb", read_only=True)
con.execute("SET threads = 4; SET memory_limit = '2GB';")

top_skus = con.execute("""
    SELECT sku, revenue_30d
    FROM gold_sku_rankings
    ORDER BY revenue_30d DESC
    LIMIT ?
""", [10]).fetchall()`,
        practiceKey: 'topRank',
      },
      {
        title: 'Capstone: Sub-Second Local Lakehouse CLI with Polars & DuckDB',
        stage: '3. Advanced & Production',
        duration: '26 min',
        summary:
          'Tie everything together into a testable, typed Python package that ingests raw NDJSON, deduplicates, validates SLAs, and publishes Parquet.',
        keyPoints: [
          'Use Polars for strict schema validation and streaming deduplication into Parquet',
          'Use DuckDB for ad-hoc SQL rollups and fast integrity assertions before publishing',
          'Unit test transformations against deterministic in-memory DataFrames in pytest',
        ],
        snippetLabel: 'Local Lakehouse Runner',
        code: `import duckdb
import polars as pl

def build_gold(raw_glob: str, out_path: str) -> int:
    clean = (
        pl.scan_ndjson(raw_glob)
        .filter(pl.col("amount") > 0)
        .unique(subset=["order_id"], keep="last")
    )
    clean.sink_parquet(out_path)
    bad = duckdb.sql(f"SELECT COUNT(*) FROM '{out_path}' WHERE amount <= 0").fetchone()[0]
    assert bad == 0, f"Found {bad} invalid records"
    return duckdb.sql(f"SELECT COUNT(*) FROM '{out_path}'").fetchone()[0]`,
        practiceKey: 'dedupe',
      },
    ],
  }),

  // =========================================================================
  // 2. PANDAS & NUMPY FOR DATA ANALYSIS
  // =========================================================================
  buildTrack({
    slug: 'pandas-numpy',
    domain: 'Analytics & BI',
    title: 'Pandas & NumPy for Data Analysis',
    level: 'Beginner',
    blurb:
      'Master vectorized numerical computing in NumPy and clean, reliable tabular analysis in modern Pandas 2.x.',
    outcomes: [
      'Replace slow Python loops with vectorized NumPy array broadcasting and masking',
      'Clean, reshape, merge, and aggregate messy real-world datasets in Pandas',
      'Handle missing data, time-series resampling, and categorical dtypes cleanly',
      'Profile and optimize Pandas pipelines for memory and speed with PyArrow dtypes',
    ],
    episodes: [
      // 1. Foundations (Ep 1-4)
      {
        title: 'NumPy Arrays, Shapes & Why Vectorization Is 100x Faster',
        stage: '1. Foundations',
        duration: '15 min',
        summary:
          'See how contiguous C-backed ndarrays eliminate Python object overhead and unlock instant element-wise math.',
        keyPoints: [
          'ndarrays store homogeneous typed values in contiguous memory blocks',
          'Check .shape, .ndim, and .dtype immediately when inspecting any array',
          'Boolean masks let you filter arrays cleanly without writing a single for-loop',
        ],
        snippetLabel: 'NumPy Vectorized Filtering',
        code: `import numpy as np

records = np.array([10, -3, 0, 25, 8, -1], dtype=np.int64)
valid_mask = records > 0
valid = records[valid_mask]
print("Valid:", valid, "Mean:", valid.mean())`,
        practiceKey: 'cleanRows',
      },
      {
        title: 'NumPy Broadcasting, Aggregations & Axis Intuition',
        stage: '1. Foundations',
        duration: '17 min',
        summary:
          'Demystify axis=0 vs. axis=1 and learn how NumPy broadcasts smaller arrays across matrices without copying.',
        keyPoints: [
          'axis=0 collapses rows (down columns); axis=1 collapses columns (across rows)',
          'Broadcasting aligns dimensions from right to left when sizes match or equal 1',
          'Use np.where(cond, a, b) for vectorized conditional column assignment',
        ],
        snippetLabel: 'Matrix Normalization via Broadcasting',
        code: `import numpy as np

# 3 stores x 4 quarters revenue matrix
rev = np.array([[120, 150, 180, 200], [80, 90, 95, 110], [200, 210, 190, 240]])
store_totals = rev.sum(axis=1, keepdims=True)
pct_share = np.round((rev / store_totals) * 100, 1)
print(pct_share)`,
        practiceKey: 'batchSum',
      },
      {
        title: 'Pandas Series & DataFrames: Reading, Inspecting & Indexing',
        stage: '1. Foundations',
        duration: '18 min',
        summary:
          'Load CSV and Parquet files into DataFrames and master .loc, .iloc, and boolean filtering without SettingWithCopyWarning.',
        keyPoints: [
          'Always inspect new data with .info(), .describe(), and .isna().sum()',
          'Use .loc[rows, cols] for label slicing and .iloc for integer position slicing',
          'Enable pd.options.mode.copy_on_write = True to eliminate chained assignment bugs',
        ],
        snippetLabel: 'Safe DataFrame Selection',
        code: `import pandas as pd

pd.options.mode.copy_on_write = True
df = pd.read_csv("orders.csv", parse_dates=["order_date"])

high_value = df.loc[
    (df["amount"] > 0) & (df["status"] == "completed"),
    ["order_id", "customer_id", "amount", "order_date"],
]
print(high_value.head())`,
        practiceKey: 'cleanRows',
      },
      {
        title: 'Data Cleaning Essentials: Nulls, Types, Strings & Duplicates',
        stage: '1. Foundations',
        duration: '20 min',
        summary:
          'Build a repeatable cleaning recipe for messy spreadsheets: trimming strings, parsing dates, and deduplicating records.',
        keyPoints: [
          'Use the .str accessor (.str.strip().str.lower()) for vectorized text cleanup',
          'Drop or impute missing values intentionally using .dropna(subset=...) or .fillna()',
          'Deduplicate with .drop_duplicates(subset=["id"], keep="last") after sorting by timestamp',
        ],
        snippetLabel: 'Messy Customer Cleanup',
        code: `import pandas as pd

df = pd.DataFrame({
    "email": [" Ada@Mail.com ", "ada@mail.com", None, "bob@x.io "],
    "signup": ["2026-01-01", "2026-01-05", "2026-01-02", "2026-01-03"],
})
clean = (
    df.dropna(subset=["email"])
    .assign(
        email=lambda d: d["email"].str.strip().str.lower(),
        signup=lambda d: pd.to_datetime(d["signup"]),
    )
    .sort_values("signup")
    .drop_duplicates(subset=["email"], keep="first")
)`,
        practiceKey: 'normalizeEmails',
      },

      // 2. Intermediate (Ep 5-8)
      {
        title: 'GroupBy Split-Apply-Combine & Named Aggregations',
        stage: '2. Intermediate',
        duration: '19 min',
        summary:
          'Compute clean multi-metric KPI summaries per segment using Pandas named aggregations and .transform().',
        keyPoints: [
          'Named tuples inside .agg(total=("amount", "sum")) avoid awkward MultiIndex columns',
          'Use .transform("sum") to broadcast group totals back onto every individual row',
          'Sort and call .nlargest(k, "metric") to extract top performers quickly',
        ],
        snippetLabel: 'Named Aggregations & Group Share',
        code: `import pandas as pd

summary = (
    orders.groupby("region", as_index=False)
    .agg(
        order_count=("order_id", "nunique"),
        total_revenue=("amount", "sum"),
        avg_ticket=("amount", "mean"),
    )
    .sort_values("total_revenue", ascending=False)
)
print(summary.head(5))`,
        practiceKey: 'topRank',
      },
      {
        title: 'Merging, Joining & Reshaping Data (merge, concat, melt, pivot)',
        stage: '2. Intermediate',
        duration: '21 min',
        summary:
          'Combine fact tables with dimension lookups safely and convert wide reports into tidy long tables.',
        keyPoints: [
          'Always pass validate="many_to_one" to pd.merge() to catch unexpected fan-out joins',
          'Use indicator=True during debugging to audit left_only vs. both matches',
          'Use pd.melt() to turn spreadsheet month columns into tidy analytical rows',
        ],
        snippetLabel: 'Validated Merge & Tidy Melt',
        code: `import pandas as pd

enriched = pd.merge(
    orders,
    customers[["customer_id", "tier"]],
    on="customer_id",
    how="left",
    validate="many_to_one",
)

tidy_months = monthly_wide.melt(
    id_vars=["sku"],
    var_name="month",
    value_name="units_sold",
)`,
        practiceKey: 'dedupe',
      },
      {
        title: 'Time-Series Mastery: DatetimeIndex, Resampling & Rolling Windows',
        stage: '2. Intermediate',
        duration: '20 min',
        summary:
          'Resample irregular daily logs to weekly/monthly buckets and compute moving averages and period-over-period growth.',
        keyPoints: [
          'Set a sorted DatetimeIndex or use on="date" in .resample("W") for calendar rollups',
          'Use .rolling(7).mean() for smoothing noisy daily metrics and .pct_change() for WoW delta',
          'Convert naive timestamps to UTC early with tz_localize and tz_convert',
        ],
        snippetLabel: '7-Day Rolling Revenue & WoW',
        code: `import pandas as pd

daily = (
    orders.set_index("order_date")["amount"]
    .resample("D")
    .sum()
    .to_frame("daily_rev")
)
daily["rolling_7d"] = daily["daily_rev"].rolling(window=7, min_periods=1).mean()
daily["wow_pct"] = daily["daily_rev"].pct_change(periods=7) * 100
print(daily.tail())`,
        practiceKey: 'movingWindow',
      },
      {
        title: 'Method Chaining with .pipe() for Readable Analysis Pipelines',
        stage: '2. Intermediate',
        duration: '18 min',
        summary:
          'Turn tangled Jupyter notebooks with df1, df2, df_final into clean, self-documenting functional pipelines.',
        keyPoints: [
          'Chain .query(), .assign(), and .pipe() so data flows top-to-bottom cleanly',
          'Write small pure helper functions accepting and returning a DataFrame',
          'Log row counts inside a lightweight .pipe(log_shape) step during debugging',
        ],
        snippetLabel: 'Clean Pipe Workflow',
        code: `def filter_positive(df):
    return df[df["amount"] > 0]

def add_margin(df, cost_ratio=0.6):
    return df.assign(margin=df["amount"] * (1 - cost_ratio))

report = (
    raw_df
    .pipe(filter_positive)
    .pipe(add_margin, cost_ratio=0.55)
    .groupby("category", as_index=False)["margin"]
    .sum()
)`,
        practiceKey: 'batchSum',
      },

      // 3. Advanced & Production (Ep 9-12)
      {
        title: 'Pandas 2.x Performance: PyArrow Backends, Categoricals & Memory Tuning',
        stage: '3. Advanced & Production',
        duration: '22 min',
        summary:
          'Slash DataFrame RAM usage by 60–80% using dtype_backend="pyarrow", downcasting floats, and categorical encoding.',
        keyPoints: [
          'PyArrow string dtypes avoid millions of Python string heap allocations',
          'Convert low-cardinality string columns (country, status) to category dtype',
          'Measure true RAM footprint with df.memory_usage(deep=True).sum()',
        ],
        snippetLabel: 'Arrow-Backed DataFrame Loading',
        code: `import pandas as pd

df = pd.read_parquet("events.parquet", dtype_backend="pyarrow")
print(f"Arrow RAM (MB): {df.memory_usage(deep=True).sum() / 1e6:.2f}")

# Convert repeated labels to categorical when working with NumPy-backed cols
df_opt = df.astype({"country": "category", "plan": "category"})`,
        practiceKey: 'validatePort',
      },
      {
        title: 'Vectorizing Custom Logic: np.select, Numba & Avoiding .apply()',
        stage: '3. Advanced & Production',
        duration: '21 min',
        summary:
          'Benchmark row-wise df.apply() against NumPy np.select and Numba @njit so scripts finish in milliseconds, not minutes.',
        keyPoints: [
          'df.apply(axis=1) executes a Python loop and defeats vectorization',
          'Replace multi-branch if/elif rules with np.select(conditions, choices, default)',
          'Use Numba @njit on underlying .to_numpy() arrays when state depends on prior rows',
        ],
        snippetLabel: 'Multi-Tier Rules with np.select',
        code: `import numpy as np

conds = [
    df["spend"] >= 1000,
    df["spend"] >= 250,
    df["spend"] > 0,
]
tiers = ["enterprise", "growth", "starter"]
df["segment"] = np.select(conds, tiers, default="inactive")`,
        practiceKey: 'topRank',
      },
      {
        title: 'Exploratory Cohort & Retention Analysis in Pandas + NumPy',
        stage: '3. Advanced & Production',
        duration: '24 min',
        summary:
          'Build an executive-ready monthly user retention matrix from raw transaction logs using period arithmetic.',
        keyPoints: [
          'Derive each customer cohort_month with groupby("customer_id")["dt"].transform("min")',
          'Calculate cohort_index as months elapsed since first purchase',
          'Pivot cohort_month x cohort_index and divide by month-0 size for retention %',
        ],
        snippetLabel: 'Cohort Retention Matrix',
        code: `df["order_month"] = df["order_date"].dt.to_period("M")
df["cohort"] = df.groupby("customer_id")["order_month"].transform("min")
df["period_idx"] = (df["order_month"] - df["cohort"]).apply(lambda p: p.n)

cohort_counts = (
    df.groupby(["cohort", "period_idx"])["customer_id"]
    .nunique()
    .unstack(fill_value=0)
)
retention = cohort_counts.divide(cohort_counts[0], axis=0).round(3)`,
        practiceKey: 'movingWindow',
      },
      {
        title: 'Productionizing Notebooks: Testing Pandas Pipelines with Pandera & Pytest',
        stage: '3. Advanced & Production',
        duration: '23 min',
        summary:
          'Extract notebook cells into modular Python functions guarded by schema contracts and automated pytest suites.',
        keyPoints: [
          'Define column types, ranges, and nullability with Pandera DataFrameModel schemas',
          'Test edge cases (empty DataFrames, duplicate keys, timezone mismatches) in pytest',
          'Fail fast before writing corrupted outputs to downstream dashboards or warehouses',
        ],
        snippetLabel: 'Pandera Schema Validation',
        code: `import pandera as pa
from pandera.typing import Series

class OrderSchema(pa.DataFrameModel):
    order_id: Series[str] = pa.Field(unique=True)
    amount: Series[float] = pa.Field(gt=0)
    country: Series[str] = pa.Field(isin=["US", "UK", "CA", "DE"])

validated_df = OrderSchema.validate(clean_orders_df)`,
        practiceKey: 'validatePort',
      },
    ],
  }),

  // =========================================================================
  // 3. MICROSOFT FABRIC & ONELAKE
  // =========================================================================
  buildTrack({
    slug: 'microsoft-fabric',
    domain: 'Analytics & BI',
    title: 'Microsoft Fabric & OneLake',
    level: 'Intermediate',
    blurb:
      'Unify Lakehouses, Data Warehouses, Spark notebooks, and Power BI Direct Lake on top of a single OneLake Delta Parquet foundation.',
    outcomes: [
      'Architect Medallion (Bronze/Silver/Gold) Lakehouses backed by OneLake and Delta Lake',
      'Choose rightly between Fabric Lakehouse, Warehouse, and Eventhouse workloads',
      'Build scalable PySpark ingestion, T-SQL cross-database queries, and Data Factory pipelines',
      'Configure Direct Lake semantic models with V-Order optimization and capacity governance',
    ],
    episodes: [
      // 1. Foundations (Ep 1-4)
      {
        title: 'Microsoft Fabric Architecture & The OneLake "OneDrive for Data"',
        stage: '1. Foundations',
        duration: '16 min',
        summary:
          'Understand how Fabric unites Data Factory, Synapse Spark, T-SQL Warehouse, and Power BI over one shared Delta Parquet lake.',
        keyPoints: [
          'Every Fabric workspace sits inside one tenant-wide OneLake backed by ADLS Gen2 APIs',
          'All compute engines read and write open Delta Parquet—no proprietary lock-in copies',
          'Shortcuts reference S3, GCS, or ADLS data in place without moving bytes',
        ],
        snippetLabel: 'OneLake ABFSS Path Convention',
        code: `# Every Lakehouse file and managed Delta table has a deterministic OneLake URI
abfss://<workspace_id>@onelake.dfs.fabric.microsoft.com/<lakehouse_id>/Tables/gold_orders
abfss://<workspace_id>@onelake.dfs.fabric.microsoft.com/<lakehouse_id>/Files/raw/2026/12/orders.parquet`,
        practiceKey: 'cleanRows',
      },
      {
        title: 'Lakehouse vs. Data Warehouse vs. Eventhouse: Choosing the Right Engine',
        stage: '1. Foundations',
        duration: '18 min',
        summary:
          'Avoid costly rewrites by picking the right Fabric item for Spark-heavy engineering, multi-table T-SQL, or real-time telemetry.',
        keyPoints: [
          'Lakehouse excels at Spark PySpark/Scala transforms plus read-only SQL Analytics Endpoint',
          'Fabric Warehouse supports full multi-table ACID T-SQL DML/DDL for SQL-first BI teams',
          'Eventhouse (KQL) handles high-velocity streaming logs and sub-second time-series queries',
        ],
        snippetLabel: 'Cross-Engine T-SQL Query',
        code: `-- Query a Spark-created Lakehouse table directly from a Fabric Warehouse
SELECT
    w.region_name,
    SUM(l.net_revenue) AS total_revenue
FROM FabricWarehouse.dbo.dim_region AS w
JOIN SalesLakehouse.dbo.fact_orders AS l
    ON w.region_id = l.region_id
GROUP BY w.region_name;`,
        practiceKey: 'batchSum',
      },
      {
        title: 'OneLake Shortcuts & Zero-Copy Bronze Ingestion',
        stage: '1. Foundations',
        duration: '17 min',
        summary:
          'Connect external ADLS Gen2, Amazon S3, and cross-workspace Lakehouses cleanly using OneLake Shortcuts.',
        keyPoints: [
          'Shortcuts act like symbolic links: metadata pointers with zero storage duplication',
          'Internal shortcuts let Gold workspaces consume Silver tables across domain boundaries',
          'Keep external shortcut permissions scoped cleanly via cloud connections and RBAC',
        ],
        snippetLabel: 'Reading a Shortcut Table in Spark',
        code: `# Shortcut mounted at Tables/ext_s3_customers behaves like a native Delta table
df_cust = spark.read.table("ext_s3_customers")
df_clean = df_cust.filter("is_active = true").dropDuplicates(["customer_id"])
df_clean.write.mode("overwrite").format("delta").saveAsTable("silver_customers")`,
        practiceKey: 'dedupe',
      },
      {
        title: 'Dataflows Gen2 & Fabric Pipelines for No-Code Ingestion',
        stage: '1. Foundations',
        duration: '19 min',
        summary:
          'Orchestrate copy activities, incremental watermarks, and Power Query transforms into your Bronze Lakehouse.',
        keyPoints: [
          'Use Copy Activity in Data Pipelines for high-throughput bulk loads into Files or Tables',
          'Use Dataflows Gen2 when business analysts need familiar Power Query transformations',
          'Store watermark timestamps in a control table for incremental daily extracts',
        ],
        snippetLabel: 'Incremental Watermark SQL Pattern',
        code: `-- Source query parameterized by pipeline watermark lookup
SELECT order_id, customer_id, amount, updated_at
FROM dbo.orders
WHERE updated_at > '@{activity("LookupWatermark").output.firstRow.last_run}'
  AND updated_at <= '@{pipeline().TriggerTime}';`,
        practiceKey: 'cleanRows',
      },

      // 2. Intermediate (Ep 5-8)
      {
        title: 'Medallion Architecture in Fabric Spark Notebooks',
        stage: '2. Intermediate',
        duration: '22 min',
        summary:
          'Implement Bronze -> Silver -> Gold Delta pipelines using PySpark MERGE INTO, schema enforcement, and notebookutils.',
        keyPoints: [
          'Bronze preserves raw append-only history; Silver deduplicates and conforms types',
          'Use Delta MERGE INTO for idempotent upserts without rewriting whole tables',
          'Chain notebooks cleanly with notebookutils.notebook.runMultiple() DAGs',
        ],
        snippetLabel: 'PySpark Delta MERGE Upsert',
        code: `from delta.tables import DeltaTable

silver_tbl = DeltaTable.forName(spark, "silver_orders")
(
    silver_tbl.alias("t")
    .merge(staging_df.alias("s"), "t.order_id = s.order_id")
    .whenMatchedUpdateAll()
    .whenNotMatchedInsertAll()
    .execute()
)`,
        practiceKey: 'dedupe',
      },
      {
        title: 'V-Order Optimization, Z-Ordering & Delta Maintenance',
        stage: '2. Intermediate',
        duration: '20 min',
        summary:
          'Make Parquet files up to 10x faster for Power BI Direct Lake by tuning V-Order writes and scheduled compaction.',
        keyPoints: [
          'V-Order applies special sorting, row-group distribution, and encoding for VertiPaq reads',
          'Enable spark.sql.parquet.vorder.enabled for Gold tables consumed by Power BI',
          'Run OPTIMIZE and VACUUM regularly to eliminate tiny-file overhead and stale versions',
        ],
        snippetLabel: 'Gold Delta Optimization SQL',
        code: `-- Run via Fabric Spark SQL or Notebook maintenance job
SET spark.sql.parquet.vorder.enabled = true;

OPTIMIZE gold_fact_sales ZORDER BY (order_date, store_id);
VACUUM gold_fact_sales RETAIN 168 HOURS;`,
        practiceKey: 'topRank',
      },
      {
        title: 'Direct Lake Mode: Power BI Speed Without Import Refresh',
        stage: '2. Intermediate',
        duration: '21 min',
        summary:
          'Load Delta Parquet columns on-demand straight into Power BI VertiPaq memory—skipping scheduled Import copies.',
        keyPoints: [
          'Direct Lake delivers Import-level DAX speed directly over OneLake Delta tables',
          'Monitor framing and fallback behavior—unsupported SQL views trigger DirectQuery fallback',
          'Use DirectLakeBehavior = DirectLakeOnly when you must prevent silent fallback',
        ],
        snippetLabel: 'Checking Direct Lake Framing',
        code: `// DAX Info query in DAX Studio / Power BI Desktop to verify Direct Lake columns
EVALUATE
SELECTCOLUMNS(
    INFO.STORAGETABLECOLUMNS(),
    "Table", [TABLE_ID],
    "Column", [COLUMN_ID],
    "Resident", [IS_RESIDENT],
    "Temperature", [TEMPERATURE]
)`,
        practiceKey: 'validatePort',
      },
      {
        title: 'Real-Time Intelligence: Eventstreams & KQL Eventhouse',
        stage: '2. Intermediate',
        duration: '20 min',
        summary:
          'Stream IoT, clickstream, or CDC events into Fabric Eventstreams and query billions of log rows in milliseconds with KQL.',
        keyPoints: [
          'Eventstreams ingest Kafka/Event Hubs data and route simultaneously to Lakehouse & Eventhouse',
          'KQL (Kusto Query Language) excels at time-series binning, anomaly detection, and text search',
          'Turn on OneLake availability in Eventhouse to mirror real-time data as Delta tables',
        ],
        snippetLabel: 'KQL Streaming Aggregation',
        code: `ServiceTelemetry
| where Timestamp > ago(1h)
| summarize P95Latency = percentile(LatencyMs, 95), Errors = countif(Status >= 500)
    by ServiceName, bin(Timestamp, 5m)
| where P95Latency > 200
| order by P95Latency desc`,
        practiceKey: 'validatePort',
      },

      // 3. Advanced & Production (Ep 9-12)
      {
        title: 'Fabric Security: Workspace RBAC, OneLake Security & RLS',
        stage: '3. Advanced & Production',
        duration: '22 min',
        summary:
          'Lock down sensitive PII across Spark, SQL Endpoint, and Power BI with Row-Level, Column-Level, and OneLake folder security.',
        keyPoints: [
          'Separate Viewer vs. Contributor workspace roles so consumers cannot bypass RLS via Spark',
          'Use Dynamic Data Masking and SQL RLS on the Warehouse/SQL Analytics Endpoint',
          'Configure OneLake Data Access Roles to restrict specific Delta tables by Entra ID group',
        ],
        snippetLabel: 'Warehouse Row-Level Security Predicate',
        code: `CREATE FUNCTION Security.fn_region_predicate(@RegionCode AS sysname)
RETURNS TABLE
WITH SCHEMABINDING
AS
RETURN SELECT 1 AS fn_access_result
WHERE @RegionCode = USER_NAME() OR IS_MEMBER('db_owner') = 1;

CREATE SECURITY POLICY RegionFilter
ADD FILTER PREDICATE Security.fn_region_predicate(region_code) ON dbo.fact_sales
WITH (STATE = ON);`,
        practiceKey: 'normalizeEmails',
      },
      {
        title: 'Git Integration, Deployment Pipelines & CI/CD with fabric-cicd',
        stage: '3. Advanced & Production',
        duration: '23 min',
        summary:
          'Version-control Notebooks, Warehouses, and Semantic Models in Git and promote safely across Dev -> Test -> Prod.',
        keyPoints: [
          'Bind Dev workspaces to feature branches and Test/Prod to protected release branches',
          'Use Variable Libraries and Deployment Rules to swap Lakehouse IDs between environments',
          'Automate headless deployments from GitHub Actions using Microsoft fabric-cicd Python SDK',
        ],
        snippetLabel: 'Headless Deployment with fabric-cicd',
        code: `from fabric_cicd import FabricWorkspace, publish_all_items

target_ws = FabricWorkspace(
    workspace_id="PROD_WORKSPACE_GUID",
    environment="Prod",
    repository_directory="./fabric_items",
    item_type_in_scope=["Notebook", "DataPipeline", "SemanticModel"],
)
publish_all_items(target_ws)`,
        practiceKey: 'validatePort',
      },
      {
        title: 'Capacity Units (CU), Smoothing, Bursting & Cost Governance',
        stage: '3. Advanced & Production',
        duration: '21 min',
        summary:
          'Prevent capacity throttling in production by reading the Capacity Metrics App and taming runaway Spark or DAX queries.',
        keyPoints: [
          'Interactive workloads (Power BI visuals) smooth over 5 min; background jobs smooth over 24h',
          'Use Starter Pools + High Concurrency Spark mode to share driver overhead across notebooks',
          'Configure Workspace Surge Protection so one ad-hoc query cannot starve executive reports',
        ],
        snippetLabel: 'High-Concurrency Spark Session Tags',
        code: `# Configure lightweight Spark pool properties inside Fabric Environments
spark.conf.set("spark.sql.shuffle.partitions", "auto")
spark.conf.set("spark.microsoft.delta.optimizeWrite.enabled", "true")
spark.conf.set("spark.databricks.delta.retentionDurationCheck.enabled", "true")`,
        practiceKey: 'movingWindow',
      },
      {
        title: 'Capstone: End-to-End Fabric Medallion + Direct Lake Analytics Platform',
        stage: '3. Advanced & Production',
        duration: '26 min',
        summary:
          'Assemble an automated daily Fabric pipeline from S3 Shortcut -> Silver Spark MERGE -> Gold V-Order Star Schema -> Direct Lake.',
        keyPoints: [
          'Keep Gold facts/dimensions strictly star-schema shaped for peak Direct Lake performance',
          'Emit pipeline run metrics (row counts, duration, freshness) to an audit Delta table',
          'Trigger semantic model framing via Fabric REST API right after Gold completes',
        ],
        snippetLabel: 'Pipeline Audit & Framing Trigger',
        code: `import notebookutils

metrics = spark.sql("""
    SELECT COUNT(*) AS row_cnt, SUM(net_amount) AS total_rev
    FROM gold_fact_sales
    WHERE order_date = current_date() - 1
""").collect()[0]

assert metrics["row_cnt"] > 0, "Zero rows loaded for yesterday"
notebookutils.lakehouse.optimize("gold_fact_sales")`,
        practiceKey: 'batchSum',
      },
    ],
  }),

  // =========================================================================
  // 4. POWER BI & DAX ANALYTICS
  // =========================================================================
  buildTrack({
    slug: 'power-bi',
    domain: 'Analytics & BI',
    title: 'Power BI & DAX Analytics',
    level: 'Beginner',
    blurb:
      'Go from raw messy spreadsheets to executive-grade semantic models, fluent DAX measures, and high-impact Power BI reports.',
    outcomes: [
      'Clean and shape source data reliably in Power Query M with query folding intact',
      'Design clean Star Schema semantic models with 1-to-many active relationships',
      'Master DAX evaluation context (row context, filter context, and CALCULATE)',
      'Build fast, accessible dashboards and manage models via TMDL and DAX Performance Analyzer',
    ],
    episodes: [
      // 1. Foundations (Ep 1-4)
      {
        title: 'Power BI Workflow: Power Query -> Star Schema Model -> Visuals',
        stage: '1. Foundations',
        duration: '15 min',
        summary:
          'Learn the three-layer architecture of every scalable Power BI report so you never build fragile flat-table dashboards.',
        keyPoints: [
          'Power Query transforms raw sources; the Model defines relationships & DAX; Visuals only render',
          'Split flat CSV exports into Fact tables (events/sales) and Dimension tables (who/what/when)',
          'Use PBIX for authoring and PBIP project format for clean Git diffs',
        ],
        snippetLabel: 'Star Schema Mental Model',
        code: `// Keep relationships single-direction (1 -> *) from Dimensions to Facts
dim_date[date_key]      (1) ---> (*) fact_sales[order_date_key]
dim_customer[cust_key]  (1) ---> (*) fact_sales[cust_key]
dim_product[prod_key]   (1) ---> (*) fact_sales[prod_key]`,
        practiceKey: 'cleanRows',
      },
      {
        title: 'Power Query (M) Essentials & Preserving Query Folding',
        stage: '1. Foundations',
        duration: '19 min',
        summary:
          'Filter, clean text, unpivot crosstabs, and check "View Native Query" so heavy work runs on the database, not your laptop.',
        keyPoints: [
          'Filter out invalid rows and unused columns as early as possible in Applied Steps',
          'Use Table.UnpivotOtherColumns to fix Excel-style month columns into tidy rows',
          'Verify "View Native Query" remains enabled on SQL sources to guarantee query folding',
        ],
        snippetLabel: 'Power Query M Cleanup & Unpivot',
        code: `let
    Source = Sql.Database("analytics-srv", "SalesDB"),
    Orders = Source{[Schema="dbo", Item="Orders"]}[Data],
    ValidOnly = Table.SelectRows(Orders, each [Amount] > 0),
    CleanEmail = Table.TransformColumns(ValidOnly, {{"Email", each Text.Lower(Text.Trim(_)), type text}})
in
    CleanEmail`,
        practiceKey: 'normalizeEmails',
      },
      {
        title: 'Building a Proper Date Table & Star Schema Relationships',
        stage: '1. Foundations',
        duration: '18 min',
        summary:
          'Disable Auto Date/Time bloat and build a dedicated continuous Date dimension marked for time intelligence.',
        keyPoints: [
          'Turn off Auto Date/Time in Options to avoid dozens of hidden calendar tables',
          'Every Date table needs contiguous dates covering full years with no gaps',
          'Mark the table as a Date Table and set Sort By Column on Month Name using Month Number',
        ],
        snippetLabel: 'DAX Calendar Dimension',
        code: `DimDate =
ADDCOLUMNS (
    CALENDAR ( DATE ( 2024, 1, 1 ), DATE ( 2027, 12, 31 ) ),
    "Year", YEAR ( [Date] ),
    "MonthNum", MONTH ( [Date] ),
    "MonthName", FORMAT ( [Date], "MMM YYYY" ),
    "Quarter", "Q" & QUARTER ( [Date] )
)`,
        practiceKey: 'dedupe',
      },
      {
        title: 'Explicit DAX Measures vs. Calculated Columns',
        stage: '1. Foundations',
        duration: '17 min',
        summary:
          'Stop dragging raw numeric columns into charts—write reusable explicit measures that react dynamically to every slicer.',
        keyPoints: [
          'Calculated columns consume RAM and freeze at refresh time; measures evaluate dynamically',
          'Always use DIVIDE(num, den, 0) instead of / to handle zero-denominator safely',
          'Organize measures inside a dedicated _Measures display folder',
        ],
        snippetLabel: 'Core KPI Measures',
        code: `Total Revenue = SUM ( fact_sales[net_amount] )

Total Orders = DISTINCTCOUNT ( fact_sales[order_id] )

Avg Order Value =
DIVIDE ( [Total Revenue], [Total Orders], 0 )`,
        practiceKey: 'batchSum',
      },

      // 2. Intermediate (Ep 5-8)
      {
        title: 'DAX Evaluation Context: Row Context vs. Filter Context',
        stage: '2. Intermediate',
        duration: '22 min',
        summary:
          'Unlock the single most important concept in DAX so SUMX iterators and totals always behave the way you expect.',
        keyPoints: [
          'Filter context comes from visuals, slicers, and relationships before a measure runs',
          'Iterator functions like SUMX and AVERAGEX create a row context table-by-table',
          'Avoid referencing raw columns outside iterators or aggregators inside measures',
        ],
        snippetLabel: 'Iterator Measure with SUMX',
        code: `Gross Margin =
SUMX (
    fact_sales,
    fact_sales[quantity] * ( fact_sales[unit_price] - RELATED ( dim_product[unit_cost] ) )
)

Gross Margin % =
DIVIDE ( [Gross Margin], [Total Revenue], 0 )`,
        practiceKey: 'batchSum',
      },
      {
        title: 'CALCULATE, REMOVEFILTERS & KEEPFILTERS Unlocked',
        stage: '2. Intermediate',
        duration: '23 min',
        summary:
          'Master CALCULATE—the engine of DAX—to compute % of total, Top-N shares, and overridden category KPIs.',
        keyPoints: [
          'CALCULATE modifies the current filter context before evaluating its first expression',
          'Prefer REMOVEFILTERS over ALL when clearing filters for clearer intent',
          'Wrap predicate overrides in KEEPFILTERS when you want intersection rather than replacement',
        ],
        snippetLabel: 'Share of Total & Category Override',
        code: `Revenue % of All Regions =
VAR CurrentRev = [Total Revenue]
VAR AllRegionsRev =
    CALCULATE ( [Total Revenue], REMOVEFILTERS ( dim_region[region_name] ) )
RETURN
    DIVIDE ( CurrentRev, AllRegionsRev, 0 )`,
        practiceKey: 'topRank',
      },
      {
        title: 'Time Intelligence: YoY, YTD & Rolling 30-Day Moving Averages',
        stage: '2. Intermediate',
        duration: '21 min',
        summary:
          'Build executive trend metrics—from fiscal YTD to rolling windows—while preventing future-date distortion.',
        keyPoints: [
          'Use TOTALYTD or DATESYTD for clean cumulative year-to-date tracking',
          'Pair SAMEPERIODLASTYEAR with a last-sales-date guard for fair partial-month YoY',
          'Use DATESINPERIOD for custom 7-day, 30-day, or 90-day rolling averages',
        ],
        snippetLabel: 'YoY Growth & 30D Moving Average',
        code: `Revenue PY =
CALCULATE ( [Total Revenue], SAMEPERIODLASTYEAR ( DimDate[Date] ) )

YoY Growth % =
DIVIDE ( [Total Revenue] - [Revenue PY], [Revenue PY] )

Revenue 30D Avg =
AVERAGEX (
    DATESINPERIOD ( DimDate[Date], MAX ( DimDate[Date] ), -30, DAY ),
    [Total Revenue]
)`,
        practiceKey: 'movingWindow',
      },
      {
        title: 'Visual Storytelling: Field Parameters, Calculation Groups & UX',
        stage: '2. Intermediate',
        duration: '20 min',
        summary:
          'Replace 12 cluttered charts with interactive metric/dimension switchers, dynamic titles, and clean visual hierarchy.',
        keyPoints: [
          'Field Parameters let users toggle Revenue vs. Margin vs. Orders on a single chart',
          'Calculation Groups apply YTD/PY/MoM% across dozens of base measures without duplication',
          'Use KPI cards with callout + reference variance and limit each page to 3–5 focal visuals',
        ],
        snippetLabel: 'Dynamic Subtitle Measure',
        code: `Dynamic Chart Title =
VAR SelectedRegion =
    SELECTEDVALUE ( dim_region[region_name], "All Regions" )
VAR Growth = FORMAT ( [YoY Growth %], "+0.0%;-0.0%;0.0%" )
RETURN
    "Revenue Performance — " & SelectedRegion & " (" & Growth & " YoY)"`,
        practiceKey: 'topRank',
      },

      // 3. Advanced & Production (Ep 9-12)
      {
        title: 'Performance Tuning with DAX Studio & VertiPaq Analyzer',
        stage: '3. Advanced & Production',
        duration: '23 min',
        summary:
          'Diagnose slow visuals using Performance Analyzer, Server Timings, and VertiPaq column cardinality audits.',
        keyPoints: [
          'High-cardinality datetime or float columns bloat VertiPaq dictionaries—split date & time',
          'Formula Engine (FE) single-thread bottlenecks happen when iterators iterate huge fact tables',
          'Push filters onto small dimension tables rather than filtering columns on multi-million-row facts',
        ],
        snippetLabel: 'DAX Query Diagnostics Pattern',
        code: `// Test measure execution plan in DAX Studio with Server Timings enabled
EVALUATE
SUMMARIZECOLUMNS (
    DimDate[Year],
    dim_region[region_name],
    "Rev", [Total Revenue],
    "Margin%", [Gross Margin %]
)
ORDER BY [Rev] DESC`,
        practiceKey: 'validatePort',
      },
      {
        title: 'Dynamic Row-Level Security (RLS) & Object-Level Security',
        stage: '3. Advanced & Production',
        duration: '19 min',
        summary:
          'Serve one semantic model to 500 regional managers where each user automatically sees only their authorized slice.',
        keyPoints: [
          'Use USERPRINCIPALNAME() against a security bridge table instead of hardcoding roles per city',
          'Apply bi-directional cross-filtering strictly on the small security-bridge relationship',
          'Test every role with "View as" in Desktop and Service before publishing',
        ],
        snippetLabel: 'Dynamic User Bridge RLS Filter',
        code: `// Applied on dim_security_user_region table
dim_security_user_region[user_email] = USERPRINCIPALNAME()`,
        practiceKey: 'normalizeEmails',
      },
      {
        title: 'Incremental Refresh, Composite Models & Aggregations',
        stage: '3. Advanced & Production',
        duration: '22 min',
        summary:
          'Refresh only the last 7 days of a 500M-row table and use dual-mode aggregation tables for instant slice queries.',
        keyPoints: [
          'Define RangeStart and RangeEnd DateTime parameters in Power Query for partition pruning',
          'Detect data changes skips refreshing untouched historical partitions',
          'User-defined Aggregation tables serve high-level summaries from RAM while keeping detail in DirectQuery',
        ],
        snippetLabel: 'Incremental Refresh Range Filter',
        code: `// Power Query step using mandatory RangeStart and RangeEnd parameters
FilteredRows = Table.SelectRows(
    SourceTable,
    each [order_updated_at] >= RangeStart and [order_updated_at] < RangeEnd
)`,
        practiceKey: 'cleanRows',
      },
      {
        title: 'Power BI Projects (PBIP), TMDL & Automated CI/CD Governance',
        stage: '3. Advanced & Production',
        duration: '24 min',
        summary:
          'Treat semantic models like real software: inspect human-readable TMDL files, run Best Practice Analyzer, and deploy via Git.',
        keyPoints: [
          'TMDL stores tables, measures, and relationships as clean text files ideal for PR code reviews',
          'Run Tabular Editor Best Practice Analyzer in CI to block unformatted DAX or bi-di traps',
          'Separate Thin Reports from shared Semantic Models to establish a single source of truth',
        ],
        snippetLabel: 'TMDL Measure Definition',
        code: `table _Measures
    measure 'Total Revenue' = SUM ( fact_sales[net_amount] )
        formatString: \$#,0.00
        displayFolder: "Core KPIs"

    measure 'YoY Growth %' = DIVIDE ( [Total Revenue] - [Revenue PY], [Revenue PY] )
        formatString: 0.0%;-0.0%;0.0%
        displayFolder: "Time Intelligence"`,
        practiceKey: 'validatePort',
      },
    ],
  }),

  // =========================================================================
  // 5. DATA MODELING & WAREHOUSE ARCHITECTURE
  // =========================================================================
  buildTrack({
    slug: 'data-modeling',
    domain: 'Analytics & BI',
    title: 'Data Modeling & Warehouse Architecture',
    level: 'Intermediate',
    blurb:
      'Design durable dimensional models, slowly changing dimensions, One Big Table marts, and modern cloud warehouse layers that never drift.',
    outcomes: [
      'Translate ambiguous business processes into crisp Kimball Star Schemas with explicit grain',
      'Implement Slowly Changing Dimensions (Type 1, Type 2, Type 4) cleanly in SQL/dbt',
      'Balance Star Schema vs. Data Vault vs. One Big Table (OBT) for BI and ML workloads',
      'Partition, cluster, and scale analytical warehouses without fan-out bugs or runaway compute',
    ],
    episodes: [
      // 1. Foundations (Ep 1-4)
      {
        title: 'OLTP vs. OLAP & Why Normalized App DBs Break Analytics',
        stage: '1. Foundations',
        duration: '16 min',
        summary:
          'Understand why 3NF operational schemas choke analytical queries and how columnar warehouses optimize scans.',
        keyPoints: [
          'OLTP optimizes single-row ACID writes; OLAP optimizes wide columnar scans & joins',
          'Joining 18 normalized tables per KPI causes slow queries and fragile metric logic',
          'Analytical models trade small storage redundancy for massive query simplicity and speed',
        ],
        snippetLabel: '3NF vs Analytical Grain Contrast',
        code: `-- Operational 3NF requires multi-hop joins for basic revenue
SELECT c.country, SUM(oi.qty * oi.unit_price) AS revenue
FROM app.orders o
JOIN app.order_items oi ON o.id = oi.order_id
JOIN app.customers c ON o.customer_id = c.id
WHERE o.status = 'paid'
GROUP BY c.country;`,
        practiceKey: 'batchSum',
      },
      {
        title: 'Kimball 4-Step Design: Business Process, Grain, Dims & Facts',
        stage: '1. Foundations',
        duration: '19 min',
        summary:
          'Learn Kimball’s golden rule: never mix two grains in one fact table, and always declare grain before writing SQL.',
        keyPoints: [
          'Grain defines exactly what one row represents (e.g., "one line item on an order")',
          'Conformed dimensions (dim_date, dim_customer) let metrics join cleanly across processes',
          'Identify Transaction, Periodic Snapshot, and Accumulating Snapshot fact types',
        ],
        snippetLabel: 'Explicit Fact Grain Schema',
        code: `-- Grain: 1 row per completed order line item
CREATE TABLE gold.fct_order_items (
    order_item_sk      BIGINT PRIMARY KEY,
    order_id           VARCHAR NOT NULL,
    order_date_key     INT NOT NULL,      -- FK -> dim_date
    customer_sk        BIGINT NOT NULL,   -- FK -> dim_customer
    product_sk         BIGINT NOT NULL,   -- FK -> dim_product
    quantity           INT NOT NULL,
    net_amount_usd     NUMERIC(12, 2) NOT NULL
);`,
        practiceKey: 'cleanRows',
      },
      {
        title: 'Surrogate Keys, Natural Keys & Role-Playing Dimensions',
        stage: '1. Foundations',
        duration: '17 min',
        summary:
          'Decouple warehouse joins from brittle source auto-increments and handle multiple date roles cleanly.',
        keyPoints: [
          'Generate deterministic hash surrogate keys (MD5/SHA256) so models remain idempotent',
          'Keep natural business keys on dimension tables for debugging and lineage',
          'Alias dim_date for order_date, ship_date, and due_date without duplicating storage',
        ],
        snippetLabel: 'Deterministic Surrogate Key in dbt/SQL',
        code: `SELECT
    MD5(CONCAT(source_system, '|', customer_id)) AS customer_sk,
    customer_id AS natural_customer_id,
    LOWER(TRIM(email)) AS email,
    country_code
FROM silver.stg_customers
WHERE customer_id IS NOT NULL;`,
        practiceKey: 'normalizeEmails',
      },
      {
        title: 'Avoiding Join Fan-Out, Chasm Traps & Double Counting',
        stage: '1. Foundations',
        duration: '18 min',
        summary:
          'Spot the subtle many-to-many join trap that silently inflates revenue dashboards by 3x and fix it permanently.',
        keyPoints: [
          'Joining two fact tables directly creates a Cartesian fan-out per shared dimension key',
          'Always aggregate each fact independently to the shared grain before joining ("drill across")',
          'Add dbt unique and relationship tests on every primary/foreign key pair',
        ],
        snippetLabel: 'Safe Drill-Across Aggregation',
        code: `WITH sales AS (
    SELECT customer_sk, SUM(net_amount_usd) AS revenue
    FROM gold.fct_order_items
    GROUP BY 1
),
tickets AS (
    SELECT customer_sk, COUNT(*) AS support_tickets
    FROM gold.fct_support_tickets
    GROUP BY 1
)
SELECT c.customer_sk, COALESCE(s.revenue, 0) AS revenue, COALESCE(t.support_tickets, 0) AS tickets
FROM gold.dim_customer c
LEFT JOIN sales s ON c.customer_sk = s.customer_sk
LEFT JOIN tickets t ON c.customer_sk = t.customer_sk;`,
        practiceKey: 'dedupe',
      },

      // 2. Intermediate (Ep 5-8)
      {
        title: 'Slowly Changing Dimensions: SCD Type 1, Type 2 & Point-in-Time Joins',
        stage: '2. Intermediate',
        duration: '23 min',
        summary:
          'Preserve historical accuracy when a customer moves tiers or regions using SCD Type 2 valid_from/valid_to ranges.',
        keyPoints: [
          'SCD Type 1 overwrites history; SCD Type 2 opens a new versioned row on tracked changes',
          'Use valid_from, valid_to (or NULL / 9999-12-31), and is_current flags on Type 2 dims',
          'Join historical facts using BETWEEN valid_from AND valid_to for accurate past attribution',
        ],
        snippetLabel: 'Point-in-Time SCD Type 2 Join',
        code: `SELECT
    f.order_id,
    f.order_ts,
    d.tier AS tier_at_order_time,
    f.net_amount_usd
FROM gold.fct_orders f
JOIN gold.dim_customer_scd2 d
    ON f.customer_id = d.customer_id
   AND f.order_ts >= d.valid_from
   AND f.order_ts < COALESCE(d.valid_to, TIMESTAMP '9999-12-31 00:00:00');`,
        practiceKey: 'movingWindow',
      },
      {
        title: 'Bridge Tables, Multi-Valued Dimensions & Hierarchies',
        stage: '2. Intermediate',
        duration: '20 min',
        summary:
          'Model tricky many-to-many relationships (tags on tickets, multi-rep sales splits) with weighted bridge tables.',
        keyPoints: [
          'Use an allocation_factor summing to 1.0 in bridge tables so revenue totals stay exact',
          'Flatten ragged org charts into fixed-level columns or closure tables for fast BI slicing',
          'Handle late-arriving facts by inserting an inferred "Unknown (-1)" dimension placeholder',
        ],
        snippetLabel: 'Weighted Sales Rep Bridge Query',
        code: `SELECT
    b.rep_sk,
    ROUND(SUM(f.net_amount_usd * b.split_weight), 2) AS attributed_revenue
FROM gold.fct_orders f
JOIN gold.bridge_order_reps b
    ON f.order_sk = b.order_sk
GROUP BY b.rep_sk
ORDER BY attributed_revenue DESC;`,
        practiceKey: 'topRank',
      },
      {
        title: 'Star Schema vs. One Big Table (OBT) vs. Data Vault 2.0',
        stage: '2. Intermediate',
        duration: '21 min',
        summary:
          'Make pragmatic architectural trade-offs: keep normalized/star Gold tables and materialize wide OBTs for BI & ML.',
        keyPoints: [
          'Data Vault (Hubs, Links, Satellites) excels at auditability across many shifting sources',
          'Star Schema remains the gold standard for BI semantic layers (Power BI, Looker, Tableau)',
          'One Big Table (OBT) works best as a downstream serving mart built from your Star Schema',
        ],
        snippetLabel: 'Materializing an OBT Mart from Star',
        code: `CREATE OR REPLACE TABLE marts.obt_order_analytics AS
SELECT
    f.order_item_sk,
    f.order_date,
    c.segment AS customer_segment,
    c.country_code,
    p.category AS product_category,
    f.quantity,
    f.net_amount_usd
FROM gold.fct_order_items f
LEFT JOIN gold.dim_customer c ON f.customer_sk = c.customer_sk
LEFT JOIN gold.dim_product p ON f.product_sk = p.product_sk;`,
        practiceKey: 'cleanRows',
      },
      {
        title: 'Warehouse Medallion & Layering: Staging, Intermediate & Marts in dbt',
        stage: '2. Intermediate',
        duration: '20 min',
        summary:
          'Structure your warehouse SQL repo so raw source changes never ripple straight into executive KPIs.',
        keyPoints: [
          'Staging models are 1:1 with raw source tables: rename, cast types, and light clean only',
          'Intermediate models encapsulate joins, deduplication, and complex business rules',
          'Marts expose clean, documented public contracts consumed by BI and reverse ETL',
        ],
        snippetLabel: 'dbt Incremental Mart Pattern',
        code: `{{ config(materialized='incremental', unique_key='order_id') }}

SELECT
    order_id,
    customer_id,
    amount,
    updated_at
FROM {{ ref('int_orders_deduped') }}
{% if is_incremental() %}
WHERE updated_at >= (SELECT MAX(updated_at) FROM {{ this }})
{% endif %}`,
        practiceKey: 'dedupe',
      },

      // 3. Advanced & Production (Ep 9-12)
      {
        title: 'Partitioning, Clustering & Micro-Partition Pruning at Scale',
        stage: '3. Advanced & Production',
        duration: '22 min',
        summary:
          'Design physical table layouts across Snowflake, BigQuery, and Delta Lake to cut scan costs by 90%.',
        keyPoints: [
          'Partition coarse time ranges (day/month) and cluster on high-selectivity filter keys',
          'Avoid over-partitioning by high-cardinality IDs, which creates thousands of tiny files',
          'Monitor bytes scanned and partition pruning ratio in query execution profiles',
        ],
        snippetLabel: 'BigQuery Partition & Cluster DDL',
        code: `CREATE TABLE gold.fct_events (
    event_id STRING,
    tenant_id STRING,
    event_type STRING,
    event_ts TIMESTAMP,
    latency_ms INT64
)
PARTITION BY DATE(event_ts)
CLUSTER BY tenant_id, event_type
OPTIONS (require_partition_filter = TRUE);`,
        practiceKey: 'validatePort',
      },
      {
        title: 'Semantic Layers, Metric Trees & Preventing "Two Numbers" Chaos',
        stage: '3. Advanced & Production',
        duration: '21 min',
        summary:
          'Centralize KPI definitions in code (MetricFlow / Cube / LookML) so Finance and Marketing always see identical numbers.',
        keyPoints: [
          'Never copy-paste revenue filters across 15 BI workbooks—define metrics once upstream',
          'Semantic layers generate optimized SQL on the fly for whatever dimension slice users pick',
          'Pair metric specs with automated reconciliation checks against source-of-truth ledgers',
        ],
        snippetLabel: 'MetricFlow Semantic YAML Spec',
        code: `semantic_models:
  - name: orders
    model: ref('fct_orders')
    entities:
      - name: order_id
        type: primary
    dimensions:
      - name: order_date
        type: time
        type_params: { time_granularity: day }
    measures:
      - name: net_revenue
        agg: sum
        expr: net_amount_usd`,
        practiceKey: 'batchSum',
      },
      {
        title: 'Entity Resolution, Idempotent Backfills & Late-Arriving Data',
        stage: '3. Advanced & Production',
        duration: '23 min',
        summary:
          'Handle out-of-order mobile events, rolling lookback windows, and deterministic historical backfills safely.',
        keyPoints: [
          'Use a rolling 3-to-7 day lookback window on incremental models to catch late arrivals',
          'Keep backfill scripts idempotent via MERGE or partition overwrite (DELETE+INSERT)',
          'Log watermark boundaries and row-count deltas for every scheduled warehouse run',
        ],
        snippetLabel: 'Idempotent Partition Overwrite',
        code: `BEGIN TRANSACTION;

DELETE FROM gold.fct_daily_revenue
WHERE revenue_date BETWEEN DATE '2026-11-25' AND DATE '2026-12-01';

INSERT INTO gold.fct_daily_revenue
SELECT DATE(order_ts) AS revenue_date, SUM(net_amount_usd) AS revenue
FROM silver.orders
WHERE DATE(order_ts) BETWEEN DATE '2026-11-25' AND DATE '2026-12-01'
GROUP BY 1;

COMMIT;`,
        practiceKey: 'movingWindow',
      },
      {
        title: 'Capstone: Designing an E-Commerce Warehouse Blueprint End-to-End',
        stage: '3. Advanced & Production',
        duration: '25 min',
        summary:
          'Synthesize grain declarations, SCD Type 2 dimensions, incremental facts, and semantic metrics into a production blueprint.',
        keyPoints: [
          'Document every table’s grain, primary key, SLA freshness target, and business owner',
          'Separate bronze raw retention from silver conformance and gold consumption contracts',
          'Validate top-line metrics against accounting totals in CI before merging schema PRs',
        ],
        snippetLabel: 'Warehouse Contract Reconciliation Check',
        code: `-- Fail build if Gold mart drifts > $0.01 from Silver ledger
WITH diff AS (
    SELECT
        (SELECT SUM(net_amount_usd) FROM gold.fct_orders WHERE order_date = CURRENT_DATE - 1) -
        (SELECT SUM(amount) FROM silver.orders WHERE order_date = CURRENT_DATE - 1 AND status = 'paid') AS delta
)
SELECT delta FROM diff WHERE ABS(delta) > 0.01;`,
        practiceKey: 'topRank',
      },
    ],
  }),

  // =========================================================================
  // 6. DATA QUALITY, OBSERVABILITY & GOVERNANCE
  // =========================================================================
  buildTrack({
    slug: 'data-quality',
    domain: 'Analytics & BI',
    title: 'Data Quality, Observability & Governance',
    level: 'Intermediate',
    blurb:
      'Catch silent pipeline failures before executives do with automated data contracts, anomaly detection, end-to-end lineage, and PII governance.',
    outcomes: [
      'Implement declarative data tests and Write-Audit-Publish (WAP) quality gates',
      'Establish the 5 pillars of Data Observability: Freshness, Volume, Schema, Distribution, Lineage',
      'Enforce producer-consumer Data Contracts and handle breaking schema evolution safely',
      'Govern PII discovery, RBAC masking, and column-level lineage in open catalogs',
    ],
    episodes: [
      // 1. Foundations (Ep 1-4)
      {
        title: 'Why Pipelines Fail Silently & The 5 Pillars of Data Observability',
        stage: '1. Foundations',
        duration: '16 min',
        summary:
          'Go beyond green DAG checkmarks—learn how Freshness, Volume, Schema, Distribution, and Lineage expose silent data bugs.',
        keyPoints: [
          'A job returning exit code 0 with 0 rows is a data outage, not a success',
          'Freshness & Volume catch upstream stalls; Distribution catches null spikes & negative values',
          'Lineage maps blast radius so on-call engineers know which dashboards are impacted instantly',
        ],
        snippetLabel: 'Baseline Health Query',
        code: `SELECT
    MAX(ingested_at) AS latest_record,
    TIMESTAMPDIFF('minute', MAX(ingested_at), CURRENT_TIMESTAMP) AS lag_minutes,
    COUNT(*) AS row_count_24h,
    COUNT_IF(amount <= 0 OR amount IS NULL) AS invalid_amount_rows
FROM silver.orders
WHERE ingested_at >= CURRENT_TIMESTAMP - INTERVAL '24 hours';`,
        practiceKey: 'validatePort',
      },
      {
        title: 'Declarative Data Testing with dbt Tests & SQL Assertions',
        stage: '1. Foundations',
        duration: '18 min',
        summary:
          'Bake unique, not_null, accepted_values, and referential integrity assertions directly into every model.',
        keyPoints: [
          'Separate severity: warn on soft anomalies, error (block deploy) on primary-key violations',
          'Test both structural keys (unique, not_null) and business invariants (amount > 0)',
          'Write singular SQL tests for cross-table financial reconciliation checks',
        ],
        snippetLabel: 'dbt Schema Tests YAML',
        code: `models:
  - name: fct_orders
    columns:
      - name: order_id
        data_tests:
          - unique
          - not_null
      - name: status
        data_tests:
          - accepted_values:
              values: ['pending', 'paid', 'refunded']
      - name: customer_sk
        data_tests:
          - relationships:
              to: ref('dim_customer')
              field: customer_sk`,
        practiceKey: 'dedupe',
      },
      {
        title: 'Expectation Suites in Python with Soda & Great Expectations',
        stage: '1. Foundations',
        duration: '19 min',
        summary:
          'Run expressive human-readable YAML checks in Python pipelines for null percentages, regex formats, and row thresholds.',
        keyPoints: [
          'SodaCL checks read like plain English and compile down to a single efficient SQL scan',
          'Validate email formats, enum bounds, and duplicate counts before loading Gold',
          'Persist scan results as JSON artifacts for historical quality trend tracking',
        ],
        snippetLabel: 'SodaCL Quality Checks YAML',
        code: `checks for silver_customers:
  - row_count > 0
  - missing_count(email) = 0
  - duplicate_count(customer_id) = 0
  - invalid_percent(email) < 1%:
      valid format: email
  - min(lifetime_spend) >= 0`,
        practiceKey: 'normalizeEmails',
      },
      {
        title: 'Schema Drift & Breaking Changes: Fail Fast vs. Quarantine',
        stage: '1. Foundations',
        duration: '18 min',
        summary:
          'Design Dead-Letter Queues (quarantine tables) so 50 malformed events never crash a 50M-row nightly pipeline.',
        keyPoints: [
          'Classify defects: crash on missing required columns; quarantine bad individual records',
          'Tag quarantined rows with failure_reason, source_file, and ingested_at for replay',
          'Alert engineering Slack channels whenever quarantine rate crosses an SLA threshold',
        ],
        snippetLabel: 'Split Clean vs. Quarantine Records',
        code: `def split_valid_orders(df):
    is_valid = (df["order_id"].notna()) & (df["amount"] > 0)
    good_df = df[is_valid].copy()
    bad_df = df[~is_valid].assign(quarantine_reason="invalid_id_or_amount")
    return good_df, bad_df`,
        practiceKey: 'cleanRows',
      },

      // 2. Intermediate (Ep 5-8)
      {
        title: 'Write-Audit-Publish (WAP) Pattern on Iceberg & Delta Lake',
        stage: '2. Intermediate',
        duration: '22 min',
        summary:
          'Zero bad data reaches executives: stage writes in an isolated branch/table, audit with tests, then atomically swap.',
        keyPoints: [
          'WAP isolates unverified writes on a staging branch or Iceberg snapshot before publish',
          'If any data quality check fails, consumers continue reading yesterday’s clean snapshot',
          'Zero-copy metadata pointer swaps make publishing atomic and instantaneous',
        ],
        snippetLabel: 'Iceberg Branch Write-Audit-Publish',
        code: `-- 1. Write to isolated audit branch
INSERT INTO prod.gold_orders.branch_audit SELECT * FROM staging_orders;

-- 2. Audit: verify zero duplicates or negative totals
SELECT COUNT(*) FROM prod.gold_orders.branch_audit WHERE amount <= 0;

-- 3. Fast-forward main branch only after assertions pass
CALL system.fast_forward('prod.gold_orders', 'main', 'audit');`,
        practiceKey: 'batchSum',
      },
      {
        title: 'Data Contracts: Producer-Consumer SLAs & CI Enforcement',
        stage: '2. Intermediate',
        duration: '21 min',
        summary:
          'Stop upstream microservice teams from silently renaming columns by enforcing versioned YAML/JSON Data Contracts in CI.',
        keyPoints: [
          'A Data Contract binds schema, types, ownership, freshness SLA, and PII classification',
          'Run contract diff checks in GitHub Actions to block backward-incompatible changes',
          'Require major version bumps or dual-write deprecation windows for breaking renames',
        ],
        snippetLabel: 'Open Data Contract Standard (ODCS) Snippet',
        code: `dataset: orders_completed_v2
owner: checkout-platform-team
sla:
  freshness_minutes: 15
  availability: 99.9%
schema:
  - name: order_id
    type: string
    required: true
    unique: true
  - name: total_cents
    type: integer
    constraints: { min: 1 }`,
        practiceKey: 'validatePort',
      },
      {
        title: 'Statistical Anomaly Detection: Z-Scores, Seasonality & Volume Spikes',
        stage: '2. Intermediate',
        duration: '22 min',
        summary:
          'Replace brittle hardcoded thresholds with rolling Z-score and IQR detectors that adapt to weekday/weekend cycles.',
        keyPoints: [
          'Compare today’s Tuesday volume against trailing Tuesdays rather than raw 24h deltas',
          'Use median + MAD (Median Absolute Deviation) when outliers distort standard deviation',
          'Tune alert sensitivity to minimize pager fatigue while catching true regressions',
        ],
        snippetLabel: 'Rolling Z-Score Volume Detector',
        code: `WITH stats AS (
    SELECT
        metric_date,
        row_count,
        AVG(row_count) OVER (ORDER BY metric_date ROWS BETWEEN 14 PRECEDING AND 1 PRECEDING) AS avg_14d,
        STDDEV(row_count) OVER (ORDER BY metric_date ROWS BETWEEN 14 PRECEDING AND 1 PRECEDING) AS sd_14d
    FROM ops.daily_table_metrics
)
SELECT *, (row_count - avg_14d) / NULLIF(sd_14d, 0) AS z_score
FROM stats
WHERE ABS((row_count - avg_14d) / NULLIF(sd_14d, 0)) > 3.0;`,
        practiceKey: 'movingWindow',
      },
      {
        title: 'Column-Level Lineage & Impact Analysis with OpenLineage & SQLMesh',
        stage: '2. Intermediate',
        duration: '20 min',
        summary:
          'Trace every dashboard metric back to its raw Kafka topic and preview downstream blast radius before editing SQL.',
        keyPoints: [
          'OpenLineage emits standardized RunEvents (inputs, outputs, column facets) across Spark/dbt/Airflow',
          'Column-level lineage reveals whether dropping an upstream column breaks any Gold KPI',
          'Surface freshness badges directly inside BI portals to build stakeholder trust',
        ],
        snippetLabel: 'OpenLineage Column Mapping Concept',
        code: `{
  "eventType": "COMPLETE",
  "job": { "namespace": "prod_airflow", "name": "build_gold_orders" },
  "inputs": [{ "namespace": "s3://lake", "name": "silver/orders" }],
  "outputs": [{
    "namespace": "warehouse",
    "name": "gold.fct_orders",
    "facets": { "columnLineage": { "net_usd": ["silver/orders.amount"] } }
  }]
}`,
        practiceKey: 'topRank',
      },

      // 3. Advanced & Production (Ep 9-12)
      {
        title: 'Automated PII Classification, Tokenization & GDPR Deletion',
        stage: '3. Advanced & Production',
        duration: '23 min',
        summary:
          'Detect stray emails or SSNs in free-text columns, mask them dynamically, and execute compliant Delta/Iceberg deletes.',
        keyPoints: [
          'Scan sample batches with regex/NER classifiers before landing data into general analytics zones',
          'Store raw PII in a tightly restricted vault and join via salted deterministic tokens',
          'Implement GDPR right-to-be-forgotten with Delta DELETE + VACUUM retention policies',
        ],
        snippetLabel: 'Dynamic PII Masking Policy',
        code: `CREATE MASKING POLICY governance.mask_email AS (val STRING) RETURNS STRING ->
    CASE
        WHEN IS_ROLE_IN_SESSION('ROLE_COMPLIANCE_ADMIN') THEN val
        ELSE CONCAT('***@', SPLIT_PART(val, '@', 2))
    END;

ALTER TABLE gold.dim_customer
MODIFY COLUMN email SET MASKING POLICY governance.mask_email;`,
        practiceKey: 'normalizeEmails',
      },
      {
        title: 'Unified Catalog Governance: Unity Catalog, Polaris & Tag-Based RBAC',
        stage: '3. Advanced & Production',
        duration: '22 min',
        summary:
          'Manage fine-grained permissions across notebooks, SQL warehouses, and AI agents using attribute-based governance tags.',
        keyPoints: [
          'Tag columns once (sensitivity=pii) so masking policies apply automatically everywhere',
          'Open catalogs like Apache Polaris and Unity Catalog decouple governance from compute engines',
          'Audit access logs regularly to identify unused tables and over-permissioned service accounts',
        ],
        snippetLabel: 'Tag-Based Governance SQL',
        code: `ALTER TABLE gold.dim_customer
ALTER COLUMN email SET TAGS ('pii' = 'direct_identifier', 'retention' = '3y');

GRANT SELECT ON TABLE gold.fct_orders TO ROLE role_bi_analysts;
REVOKE ALL PRIVILEGES ON TABLE bronze.raw_payments FROM ROLE role_bi_analysts;`,
        practiceKey: 'cleanRows',
      },
      {
        title: 'Incident Response: Data SLAs, Root-Cause Playbooks & Postmortems',
        stage: '3. Advanced & Production',
        duration: '20 min',
        summary:
          'Respond calmly when a Sev-1 dashboard breaks at 8 AM—triage upstream vs. transform issues and prevent repeats.',
        keyPoints: [
          'Define clear Severity tiers (Sev-1 executive finance vs. Sev-3 internal exploratory)',
          'Use circuit breakers to halt downstream BI refreshes instead of overwriting good data with bad',
          'Convert every incident root cause into a permanent automated regression test',
        ],
        snippetLabel: 'Circuit Breaker Gate Query',
        code: `-- Airflow ShortCircuitOperator SQL gate before triggering Power BI refresh
SELECT
    CASE
        WHEN COUNT(*) > 0
         AND MIN(amount) > 0
         AND COUNT(*) = COUNT(DISTINCT order_id)
        THEN 1 ELSE 0
    END AS safe_to_publish
FROM gold.fct_orders
WHERE order_date = CURRENT_DATE - 1;`,
        practiceKey: 'dedupe',
      },
      {
        title: 'Capstone: Production Data Quality & Observability Platform Blueprint',
        stage: '3. Advanced & Production',
        duration: '25 min',
        summary:
          'Combine Data Contracts, WAP staging, Soda/dbt gates, OpenLineage, and tag-based PII governance into one cohesive system.',
        keyPoints: [
          'Shift checks left to producer CI contracts while retaining runtime WAP gates in the lakehouse',
          'Track Data Reliability KPIs: MTTD (time to detect), MTTR (time to resolve), and SLA compliance',
          'Publish live dataset health scorecards so analysts know what data they can trust',
        ],
        snippetLabel: 'Dataset Reliability Scorecard Query',
        code: `SELECT
    table_name,
    ROUND(100.0 * SUM(CASE WHEN sla_met THEN 1 ELSE 0 END) / COUNT(*), 2) AS sla_pct_30d,
    MAX(last_verified_at) AS last_verified_at,
    SUM(open_incidents) AS active_alerts
FROM ops.data_quality_scorecard
WHERE check_date >= CURRENT_DATE - INTERVAL '30 days'
GROUP BY table_name
ORDER BY sla_pct_30d ASC;`,
        practiceKey: 'topRank',
      },
    ],
  }),
];
