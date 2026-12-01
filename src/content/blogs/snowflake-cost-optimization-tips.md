---
title: Snowflake Query & Warehouse Optimization Checklist
date: 2026-11-15
tags: Snowflake, SQL, Cloud
excerpt: Cut cloud warehouse compute spend and speed up slow dashboards using clustering keys, warehouse sizing, and micro-partition pruning.
---

Cloud data warehouses bill per second of active compute. Clean SQL directly saves real money.

## 1. Watch Micro-Partition Pruning
In Snowflake Query Profile, compare **Partitions Scanned** vs **Partitions Total**. Filtering on a clustered date column (`WHERE event_date >= '2026-01-01'`) lets Snowflake skip 95%+ of micro-partitions—whereas wrapping columns in functions like `WHERE YEAR(event_date) = 2026` disables pruning!

## 2. Scale Out for Concurrency, Scale Up for Complex Joins
- **Multi-cluster warehouses** fix queuing when 30 analysts refresh dashboards at 9:00 AM.
- **Resizing (`M` → `L`)** fixes spilling to local/remote SSD during massive sort or hash-join operations.

## 3. Set Aggressive Auto-Suspend
- Development/BI warehouses: `AUTO_SUSPEND = 60` seconds.
- Always select only required columns (`SELECT col1, col2`), never `SELECT *` on wide columnar tables.

> Deepen your SQL foundation with our [SQL Guide](/learn/sql) and [Window Functions tutorial](/blogs/sql-window-functions).
