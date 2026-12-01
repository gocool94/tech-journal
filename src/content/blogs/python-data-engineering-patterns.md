---
title: 10 Python Patterns Every Data Engineer Uses Daily
date: 2026-11-28
tags: Python, Data Engineering, ETL
excerpt: Practical Python idioms—from deduplicating event streams and flattening nested JSON to streaming large files safely without running out of memory.
---

Writing Python for data pipelines is very different from writing web backends or puzzle scripts. Production pipelines run on messy inputs, strict schemas, and memory limits.

Here are the patterns you will reach for almost every week.

## 1. Deduplicate Events While Preserving Order

```python
def dedupe_events(events):
    seen = set()
    unique = []
    for ev in events:
        if ev["event_id"] not in seen:
            seen.add(ev["event_id"])
            unique.append(ev)
    return unique
```

## 2. Flatten Nested JSON Payloads

APIs return nested dictionaries; warehouses prefer flat columns.

```python
def flatten_dict(d, parent_key="", sep="."):
    items = {}
    for k, v in d.items():
        new_key = f"{parent_key}{sep}{k}" if parent_key else k
        if isinstance(v, dict):
            items.update(flatten_dict(v, new_key, sep=sep))
        else:
            items[new_key] = v
    return items
```

## 3. Stream Large Files with Generators (`yield`)

Never call `f.readlines()` on a multi-gigabyte log file. Iterating line-by-line keeps memory constant (`O(1)`):

```python
def iter_error_lines(path):
    with open(path, "r", encoding="utf-8") as fh:
        for line in fh:
            if "ERROR" in line:
                yield line.strip()
```

## 4. Safe Grouping with `collections.defaultdict`

```python
from collections import defaultdict

totals = defaultdict(int)
for row in rows:
    totals[row["customer_id"]] += row["amount"]
```

> Try 25 hands-on **Data Engineering** coding exercises in Python inside the [Practice Arena](/practice?category=Data%20Engineering) or follow all 67 lessons in our [Python Course](/learn/python).
