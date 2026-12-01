---
title: PySpark Performance Tuning: Partitions, Broadcast Joins & Skew
date: 2026-11-26
tags: PySpark, Big Data, Performance
excerpt: Learn how Spark shuffles cause slow jobs and how to fix partition skew, small-file explosion, and memory spills in production.
---

Most slow Apache Spark jobs fail for only three reasons: **excessive shuffles**, **data skew**, or **too many tiny files**.

## 1. Eliminate Shuffles with Broadcast Hash Joins

When joining a 500M-row `fact_orders` table with a 50K-row `dim_stores` lookup table, tell Spark to broadcast the small table to every executor instead of shuffling half a billion rows across the network:

```python
from pyspark.sql.functions import broadcast

joined = fact_orders.join(broadcast(dim_stores), on="store_id", how="left")
```

## 2. Control Partition Counts Before Writing Parquet

- Use **`repartition(n)`** when you need to scale *up* partitions or balance skewed keys across executors (triggers a full shuffle).
- Use **`coalesce(n)`** before writing final output files to shrink partition count *without* a full shuffle.

## 3. Fix Data Skew (The 99% Done Stuck Task)

If 199 tasks finish in 5 seconds and 1 task runs for 25 minutes, a single key (often `NULL` or a giant test customer) owns most rows:

1. Enable **Adaptive Query Execution (AQE)** (`spark.sql.adaptive.enabled = true` + `skewJoin.enabled = true`).
2. Or add a **salt column** (`concat(key, "_", floor(rand() * 16))`) during aggregation, then run a second-stage partial-to-final rollup.

> Explore our structured [PySpark Track](/learn/pyspark) and the [Data Engineering Roadmap](/roadmap/data-engineering).
