---
title: Data Modeling Explained: Star Schema, Facts & Slowly Changing Dimensions
date: 2026-11-20
tags: SQL, Data Modeling, Warehouse
excerpt: Why Kimball dimensional modeling still powers modern cloud warehouses—plus how SCD Type 1 vs Type 2 actually work.
---

Even with fast cloud warehouses like Snowflake and BigQuery, bad table modeling leads to broken dashboards, wrong revenue totals, and painful 8-way joins.

## Fact Tables vs Dimension Tables

- **Fact Tables (`fact_orders`, `fact_events`):** Store measurable business events (*order amount, quantity, timestamp*) plus foreign keys to dimensions. They grow continuously and stay narrow.
- **Dimension Tables (`dim_customers`, `dim_products`, `dim_date`):** Store descriptive attributes (*customer city, product category*) used in `GROUP BY` and `WHERE` filters.

## Slowly Changing Dimensions (SCD)

What happens when a customer moves from **Chennai** to **Bengaluru**?

1. **SCD Type 1 (Overwrite):** Update the city in place. Simple, but past orders now appear under Bengaluru.
2. **SCD Type 2 (Keep History):** Close the old row (`valid_to`, `is_current = false`) and insert a new active version with a **surrogate key** so historical revenue stays accurate.

```sql
CREATE TABLE dim_customers_scd2 (
  customer_sk BIGINT PRIMARY KEY,
  customer_id TEXT NOT NULL,
  city TEXT NOT NULL,
  valid_from DATE NOT NULL,
  valid_to DATE,
  is_current BOOLEAN NOT NULL
);
```

> Explore SQL design inside the [SQL Masterclass](/trainings) and [Data Engineering Roadmap](/roadmap/data-engineering).
