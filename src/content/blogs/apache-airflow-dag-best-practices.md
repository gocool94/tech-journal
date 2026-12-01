---
title: Apache Airflow Best Practices: Idempotent DAGs & Backfills
date: 2026-11-22
tags: Airflow, Orchestration, Data Engineering
excerpt: Build reliable scheduled pipelines that survive retries, partial failures, and multi-day historical backfills cleanly.
---

An unreliable scheduler turns simple data bugs into multi-hour recovery nights. Following three Airflow rules eliminates most production headaches.

## 1. Make Every Task Idempotent

Re-running a task for the same `logical_date` (`ds`) must produce the **exact same table state**—never duplicate rows.

- **Good:** `DELETE FROM daily_sales WHERE sale_date = '{{ ds }}'` followed by `INSERT`, or `MERGE INTO`.
- **Bad:** Blindly calling `INSERT INTO` without deleting or merging the target partition first.

## 2. Never Use `datetime.now()` Inside Transformations

Always parameterize queries using Airflow's execution template (`{{ ds }}`, `{{ data_interval_start }}`) instead of `datetime.now()`. That way, re-running last Tuesday's failed job processes Tuesday's slice—not today's.

## 3. Keep Top-Level DAG Parsing Fast

Airflow's scheduler parses every DAG file every ~30 seconds. Never run database queries, API calls, or heavy pandas imports at module top level—put them **inside** your operator/task functions (`@task`).

> Continue with our [Airflow Course](/learn/airflow) and weekend [Data Engineering Bootcamp](/trainings).
