---
title: Medallion Architecture (Bronze, Silver, Gold) in Modern Data Lakes
date: 2026-11-18
tags: Architecture, Data Engineering, Lakehouse
excerpt: Structure lakehouse pipelines cleanly into Bronze raw ingestion, Silver validated tables, and Gold business metrics.
---

The **Medallion Architecture** keeps raw data safe while giving analysts fast, trustworthy tables.

## Layer 1: Bronze (Raw Immutable Zone)
- Exact copy of source JSON, CSV, or Kafka messages stored in Parquet/Delta/Iceberg.
- Append-only with ingestion metadata (`_ingested_at`, `_source_file`).
- Zero business filtering—if downstream logic breaks, you can always replay from Bronze without calling the upstream API again.

## Layer 2: Silver (Cleaned & Conformed Zone)
- Enforces types, trims whitespace, standardizes timestamps to UTC, and deduplicates records by primary key + event timestamp.
- Joins raw entities into clean relational models.

## Layer 3: Gold (Business Aggregates & Marts)
- Power BI, Looker, and executive dashboards query **Gold** directly (e.g., `gold_daily_mrr`, `gold_customer_ltv`).
- Pre-aggregated and documented so metrics never disagree across teams.

> Build Medallion pipelines hands-on in our [Data Engineering Course](/learn/data-engineering).
