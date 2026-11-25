---
title: SQL window functions, simply explained
date: 2026-11-10
tags: SQL, Interview
excerpt: ROW_NUMBER, RANK, LAG and LEAD are interview favourites. Here is how they work, with one clear example.
---

Window functions do not collapse rows like `GROUP BY` does - **every row stays**, but you get an extra calculated value alongside it.

## Example

```sql
SELECT
  employee,
  department,
  salary,
  RANK() OVER (PARTITION BY department ORDER BY salary DESC) AS dept_rank
FROM employees;
```

`PARTITION BY` splits the rows by department, and `ORDER BY` ranks them by salary within each department.

## Common functions

| Function | Use |
| --- | --- |
| `ROW_NUMBER()` | unique number for each row |
| `RANK()` | ties share a rank, gaps appear |
| `DENSE_RANK()` | ties share a rank, no gaps |
| `LAG()` / `LEAD()` | previous / next row value |

Practise a lot - the **Learn > SQL** page has the full video series.
