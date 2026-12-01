---
title: Top 12 Analytical SQL Interview Patterns (CTEs, Deduplication & Gaps)
date: 2026-11-04
tags: SQL, Interview Prep, Analytics
excerpt: Prepare for Snowflake, Amazon, and startup SQL rounds with clean patterns for Top-N per group, retention cohorts, and running totals.
---

Almost every intermediate SQL interview boils down to a handful of repeatable patterns built on **CTEs + Window Functions**.

## Pattern 1: Deduplicate Keeping Latest Row
```sql
SELECT *
FROM (
  SELECT *, ROW_NUMBER() OVER (PARTITION BY account_id ORDER BY event_time DESC) AS rn
  FROM events
) t
WHERE rn = 1;
```

## Pattern 2: Month-over-Month Growth with `LAG()`
```sql
WITH monthly AS (
  SELECT DATE_TRUNC('month', order_date) AS mth, SUM(amount) AS rev
  FROM orders
  GROUP BY 1
)
SELECT
  mth,
  rev,
  LAG(rev) OVER (ORDER BY mth) AS prev_rev,
  ROUND(100.0 * (rev - LAG(rev) OVER (ORDER BY mth)) / NULLIF(LAG(rev) OVER (ORDER BY mth), 0), 2) AS growth_pct
FROM monthly;
```

## Pattern 3: Finding Gaps (Users Who Ordered in Jan But Not Feb)
Use `LEFT JOIN ... WHERE b.user_id IS NULL` or `NOT EXISTS` rather than slow `NOT IN` when `NULL` values may exist!

> Join the upcoming [SQL & Data Modeling Masterclass](/trainings) or read our [Window Functions Deep Dive](/blogs/sql-window-functions).
