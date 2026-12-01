---
title: Incremental Data Loads vs Full Refresh: Watermarks & CDC
date: 2026-11-10
tags: ETL, CDC, Data Engineering
excerpt: Stop reloading entire production databases every night—use high-watermarks, MERGE upserts, and Change Data Capture safely.
---

Reloading a 10-million-row table on day one works fine. Reloading a 2-billion-row table every hour breaks SLAs and budgets.

## Strategy 1: Timestamp High-Watermark + `MERGE`
Track the latest processed `updated_at` timestamp in a small metadata table, extract only `WHERE updated_at > last_watermark`, and `MERGE` into your target table:

```sql
MERGE INTO silver_orders tgt
USING staging_orders src
ON tgt.order_id = src.order_id
WHEN MATCHED AND src.updated_at >= tgt.updated_at THEN
  UPDATE SET amount = src.amount, status = src.status, updated_at = src.updated_at
WHEN NOT MATCHED THEN
  INSERT (order_id, amount, status, updated_at)
  VALUES (src.order_id, src.amount, src.status, src.updated_at);
```

> Watch out for **late-arriving data**: subtract a small safety lookback window (e.g., `- INTERVAL '2 hours'`) and rely on idempotent `MERGE` deduplication.

## Strategy 2: Log-Based CDC (Debezium / DMS)
When deletes also matter (not just inserts/updates), log-based Change Data Capture reads PostgreSQL WAL or MySQL binlogs directly without hammering source CPUs—and even emits `DELETE` tombstones cleanly.

> Master incremental ETL in our [Data Engineering Course](/learn/data-engineering) and [Practice Arena](/practice?category=Data%20Engineering).
