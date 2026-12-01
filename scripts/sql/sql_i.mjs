export const SQL_PROBLEMS = [
  // =========================================================================
  // WINDOW FUNCTIONS (10: 2 Easy, 5 Medium, 3 Hard)
  // =========================================================================
  {
    id: 'sql-wn3-second-most-recent-event',
    title: 'Second-Most-Recent User Activity',
    difficulty: 'Easy',
    category: 'Window Functions',
    topic: 'ROW_NUMBER Ranking',
    description:
      'Find each user\'s second-most-recent non-null activity from `user_activities` (`activity_id`, `user_id`, `activity_type`, `activity_date`).\n\n' +
      'Rules:\n' +
      '- Ignore rows where `activity_type IS NULL`.\n' +
      '- Rank each user\'s remaining activities from most recent to oldest by `activity_date DESC, activity_id DESC`.\n' +
      '- Return only the 2nd-ranked activity per user (`user_id`, `activity_id`, `activity_type`, `activity_date`). Users with fewer than 2 valid activities are excluded.\n' +
      '- Order by `user_id ASC`.',
    orderMatters: true,
    hint: 'Filter out NULL activity_type values, assign ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY activity_date DESC, activity_id DESC), and keep rn = 2.',
    solutionSql: `WITH ranked AS (
  SELECT
    user_id,
    activity_id,
    activity_type,
    activity_date,
    ROW_NUMBER() OVER (
      PARTITION BY user_id
      ORDER BY activity_date DESC, activity_id DESC
    ) AS rn
  FROM user_activities
  WHERE activity_type IS NOT NULL
)
SELECT
  user_id,
  activity_id,
  activity_type,
  activity_date
FROM ranked
WHERE rn = 2
ORDER BY user_id ASC;`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'user_activities',
            columns: [
              { name: 'activity_id', type: 'INT' },
              { name: 'user_id', type: 'INT' },
              { name: 'activity_type', type: 'VARCHAR' },
              { name: 'activity_date', type: 'DATE' },
            ],
            rows: [
              [1, 101, 'login', '2025-03-01'],
              [2, 101, 'search', '2025-03-05'],
              [3, 101, 'purchase', '2025-03-08'],
              [4, 102, 'login', '2025-03-02'],
              [5, 102, 'checkout', '2025-03-06'],
              [6, 103, 'login', '2025-03-04'],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'user_activities',
            columns: [
              { name: 'activity_id', type: 'INT' },
              { name: 'user_id', type: 'INT' },
              { name: 'activity_type', type: 'VARCHAR' },
              { name: 'activity_date', type: 'DATE' },
            ],
            rows: [
              [10, 201, 'view', '2025-04-01'],
              [11, 201, 'cart', '2025-04-01'],
              [12, 201, 'buy', '2025-04-01'],
              [13, 202, null, '2025-04-05'],
              [14, 202, 'login', '2025-04-03'],
              [15, 203, 'view', '2025-04-02'],
              [16, 203, null, '2025-04-04'],
              [17, 203, 'share', '2025-04-06'],
            ],
          },
        ],
      },
    ],
  },

  {
    id: 'sql-wn3-salary-gap-from-top',
    title: 'Salary Gap Below Department Leader',
    difficulty: 'Easy',
    category: 'Window Functions',
    topic: 'Window MAX & DENSE_RANK',
    description:
      'Compare every active employee\'s salary against the highest salary in their department using `dept_salaries` (`emp_id`, `emp_name`, `department`, `salary`).\n\n' +
      'Rules:\n' +
      '- Exclude rows where `salary IS NULL`.\n' +
      '- Within each `department`, compute:\n' +
      '  - `dept_top_salary`: highest salary in the department, `ROUND(..., 2)`\n' +
      '  - `salary_gap`: `ROUND(dept_top_salary - salary, 2)`\n' +
      '  - `salary_rank`: `DENSE_RANK()` ordered by `salary DESC`\n' +
      '- Return `emp_id`, `emp_name`, `department`, `salary` (`ROUND(..., 2)`), `dept_top_salary`, `salary_gap`, `salary_rank`.\n' +
      '- Order by `department ASC, salary_rank ASC, emp_id ASC`.',
    orderMatters: true,
    hint: 'Use MAX(salary) OVER (PARTITION BY department) for dept_top_salary and DENSE_RANK() OVER (PARTITION BY department ORDER BY salary DESC) for salary_rank.',
    solutionSql: `SELECT
  emp_id,
  emp_name,
  department,
  ROUND(CAST(salary AS DOUBLE), 2) AS salary,
  ROUND(CAST(MAX(salary) OVER (PARTITION BY department) AS DOUBLE), 2) AS dept_top_salary,
  ROUND(
    CAST(MAX(salary) OVER (PARTITION BY department) - salary AS DOUBLE),
    2
  ) AS salary_gap,
  DENSE_RANK() OVER (PARTITION BY department ORDER BY salary DESC) AS salary_rank
FROM dept_salaries
WHERE salary IS NOT NULL
ORDER BY department ASC, salary_rank ASC, emp_id ASC;`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'dept_salaries',
            columns: [
              { name: 'emp_id', type: 'INT' },
              { name: 'emp_name', type: 'VARCHAR' },
              { name: 'department', type: 'VARCHAR' },
              { name: 'salary', type: 'DOUBLE' },
            ],
            rows: [
              [1, 'Alice', 'Engineering', 140000.0],
              [2, 'Bob', 'Engineering', 125000.0],
              [3, 'Cara', 'Engineering', 125000.0],
              [4, 'Dan', 'Sales', 95000.0],
              [5, 'Eva', 'Sales', 80000.0],
              [6, 'Frank', 'Legal', 110000.0],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'dept_salaries',
            columns: [
              { name: 'emp_id', type: 'INT' },
              { name: 'emp_name', type: 'VARCHAR' },
              { name: 'department', type: 'VARCHAR' },
              { name: 'salary', type: 'DOUBLE' },
            ],
            rows: [
              [10, 'Gina', 'Data', 130000.0],
              [11, 'Hank', 'Data', 130000.0],
              [12, 'Ivy', 'Data', 100000.0],
              [13, 'Jack', 'Data', null],
              [14, 'Kara', 'Ops', 75000.0],
            ],
          },
        ],
      },
    ],
  },

  {
    id: 'sql-wn3-yoy-category-growth',
    title: 'Year-over-Year Category Revenue Growth',
    difficulty: 'Medium',
    category: 'Window Functions',
    topic: 'LAG & Consecutive Year Validation',
    description:
      'Calculate year-over-year revenue change per product category from `category_sales` (`sale_id`, `category`, `sale_year`, `revenue`).\n\n' +
      'Rules:\n' +
      '- First aggregate total `revenue` (`ROUND(..., 2)`) per `(category, sale_year)`.\n' +
      '- Using `LAG()` partitioned by `category` ordered by `sale_year ASC`, look up the immediately preceding year (`sale_year - 1`).\n' +
      '- If the prior recorded row for that category is NOT `sale_year - 1` (e.g., a missing gap year or the first year), set `prev_year_revenue`, `yoy_diff`, and `yoy_growth_pct` to `NULL`.\n' +
      '- Otherwise, compute `yoy_diff = ROUND(revenue - prev_year_revenue, 2)` and `yoy_growth_pct = ROUND((revenue - prev_year_revenue) * 100.0 / NULLIF(prev_year_revenue, 0), 2)`.\n' +
      '- Return `category`, `sale_year`, `revenue`, `prev_year_revenue`, `yoy_diff`, `yoy_growth_pct`.\n' +
      '- Order by `category ASC, sale_year ASC`.',
    orderMatters: true,
    hint: 'Aggregate by (category, sale_year) in a CTE, then check LAG(sale_year) = sale_year - 1 before computing prev_year_revenue, yoy_diff, and yoy_growth_pct.',
    solutionSql: `WITH yearly AS (
  SELECT
    category,
    sale_year,
    CAST(SUM(revenue) AS DOUBLE) AS revenue
  FROM category_sales
  GROUP BY category, sale_year
),
lagged AS (
  SELECT
    category,
    sale_year,
    revenue,
    LAG(sale_year) OVER (PARTITION BY category ORDER BY sale_year ASC) AS prev_yr,
    LAG(revenue) OVER (PARTITION BY category ORDER BY sale_year ASC) AS raw_prev_rev
  FROM yearly
)
SELECT
  category,
  sale_year,
  ROUND(revenue, 2) AS revenue,
  CASE
    WHEN prev_yr = sale_year - 1 THEN ROUND(raw_prev_rev, 2)
    ELSE NULL
  END AS prev_year_revenue,
  CASE
    WHEN prev_yr = sale_year - 1 THEN ROUND(revenue - raw_prev_rev, 2)
    ELSE NULL
  END AS yoy_diff,
  CASE
    WHEN prev_yr = sale_year - 1 THEN ROUND((revenue - raw_prev_rev) * 100.0 / NULLIF(raw_prev_rev, 0), 2)
    ELSE NULL
  END AS yoy_growth_pct
FROM lagged
ORDER BY category ASC, sale_year ASC;`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'category_sales',
            columns: [
              { name: 'sale_id', type: 'INT' },
              { name: 'category', type: 'VARCHAR' },
              { name: 'sale_year', type: 'INT' },
              { name: 'revenue', type: 'DOUBLE' },
            ],
            rows: [
              [1, 'Cloud', 2023, 1000.0],
              [2, 'Cloud', 2023, 500.0],
              [3, 'Cloud', 2024, 1800.0],
              [4, 'Cloud', 2025, 1620.0],
              [5, 'Hardware', 2023, 800.0],
              [6, 'Hardware', 2025, 900.0],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'category_sales',
            columns: [
              { name: 'sale_id', type: 'INT' },
              { name: 'category', type: 'VARCHAR' },
              { name: 'sale_year', type: 'INT' },
              { name: 'revenue', type: 'DOUBLE' },
            ],
            rows: [
              [10, 'AI', 2023, 0.0],
              [11, 'AI', 2024, 250.0],
              [12, 'AI', 2025, 250.0],
              [13, 'Security', 2024, 400.0],
              [14, 'Security', 2024, 100.0],
            ],
          },
        ],
      },
    ],
  },

  {
    id: 'sql-wn3-ntile-salary-quartiles',
    title: 'Compensation Quartile Summary by Role Group',
    difficulty: 'Medium',
    category: 'Window Functions',
    topic: 'NTILE Bucketing',
    description:
      'Segment employees into salary quartiles within each role group using `staff_pay` (`emp_id`, `role_group`, `salary`).\n\n' +
      'Rules:\n' +
      '- Assign each employee to a `quartile` (1 to 4) using `NTILE(4) OVER (PARTITION BY role_group ORDER BY salary ASC, emp_id ASC)`.\n' +
      '- Aggregate by `(role_group, quartile)` to return:\n' +
      '  - `emp_count`: number of employees in the quartile\n' +
      '  - `min_salary`: `ROUND(MIN(salary), 2)`\n' +
      '  - `max_salary`: `ROUND(MAX(salary), 2)`\n' +
      '  - `avg_salary`: `ROUND(AVG(salary), 2)`\n' +
      '- Order by `role_group ASC, quartile ASC`.',
    orderMatters: true,
    hint: 'Compute NTILE(4) OVER (PARTITION BY role_group ORDER BY salary ASC, emp_id ASC) in a CTE, then GROUP BY role_group, quartile.',
    solutionSql: `WITH bucketed AS (
  SELECT
    emp_id,
    role_group,
    CAST(salary AS DOUBLE) AS salary,
    NTILE(4) OVER (
      PARTITION BY role_group
      ORDER BY salary ASC, emp_id ASC
    ) AS quartile
  FROM staff_pay
)
SELECT
  role_group,
  quartile,
  COUNT(*) AS emp_count,
  ROUND(MIN(salary), 2) AS min_salary,
  ROUND(MAX(salary), 2) AS max_salary,
  ROUND(AVG(salary), 2) AS avg_salary
FROM bucketed
GROUP BY role_group, quartile
ORDER BY role_group ASC, quartile ASC;`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'staff_pay',
            columns: [
              { name: 'emp_id', type: 'INT' },
              { name: 'role_group', type: 'VARCHAR' },
              { name: 'salary', type: 'DOUBLE' },
            ],
            rows: [
              [1, 'Eng', 100.0],
              [2, 'Eng', 110.0],
              [3, 'Eng', 120.0],
              [4, 'Eng', 130.0],
              [5, 'Eng', 150.0],
              [6, 'Design', 90.0],
              [7, 'Design', 95.0],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'staff_pay',
            columns: [
              { name: 'emp_id', type: 'INT' },
              { name: 'role_group', type: 'VARCHAR' },
              { name: 'salary', type: 'DOUBLE' },
            ],
            rows: [
              [10, 'PM', 105.0],
              [11, 'PM', 105.0],
              [12, 'PM', 105.0],
              [13, 'PM', 140.0],
              [14, 'QA', 80.0],
            ],
          },
        ],
      },
    ],
  },

  {
    id: 'sql-wn3-rows-vs-range-running-sum',
    title: 'ROWS vs RANGE Peer-Inclusive Running Total',
    difficulty: 'Medium',
    category: 'Window Functions',
    topic: 'ROWS vs RANGE Frames',
    description:
      'Compare row-by-row vs date-inclusive running revenue totals per store from `store_orders` (`order_id`, `store_id`, `order_date`, `amount`).\n\n' +
      'Rules:\n' +
      '- For each order, partitioned by `store_id`, compute:\n' +
      '  - `row_running_total`: cumulative sum of `amount` ordered by `order_date ASC, order_id ASC` using `ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW`, `ROUND(..., 2)`.\n' +
      '  - `date_peer_running_total`: cumulative sum of `amount` ordered by `order_date ASC` using `RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW` (so same-day orders share the end-of-day total), `ROUND(..., 2)`.\n' +
      '- Return `order_id`, `store_id`, `order_date`, `amount` (`ROUND(..., 2)`), `row_running_total`, `date_peer_running_total`.\n' +
      '- Order by `store_id ASC, order_date ASC, order_id ASC`.',
    orderMatters: true,
    hint: 'Use two SUM(amount) OVER windows: one ordered by (order_date, order_id) with ROWS, and one ordered by (order_date) with RANGE.',
    solutionSql: `SELECT
  order_id,
  store_id,
  order_date,
  ROUND(CAST(amount AS DOUBLE), 2) AS amount,
  ROUND(
    CAST(
      SUM(amount) OVER (
        PARTITION BY store_id
        ORDER BY order_date ASC, order_id ASC
        ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
      ) AS DOUBLE
    ),
    2
  ) AS row_running_total,
  ROUND(
    CAST(
      SUM(amount) OVER (
        PARTITION BY store_id
        ORDER BY order_date ASC
        RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
      ) AS DOUBLE
    ),
    2
  ) AS date_peer_running_total
FROM store_orders
ORDER BY store_id ASC, order_date ASC, order_id ASC;`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'store_orders',
            columns: [
              { name: 'order_id', type: 'INT' },
              { name: 'store_id', type: 'VARCHAR' },
              { name: 'order_date', type: 'DATE' },
              { name: 'amount', type: 'DOUBLE' },
            ],
            rows: [
              [1, 'S1', '2025-05-01', 20.0],
              [2, 'S1', '2025-05-01', 30.0],
              [3, 'S1', '2025-05-03', 50.0],
              [4, 'S2', '2025-05-01', 15.0],
              [5, 'S2', '2025-05-02', 25.0],
              [6, 'S2', '2025-05-02', 40.0],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'store_orders',
            columns: [
              { name: 'order_id', type: 'INT' },
              { name: 'store_id', type: 'VARCHAR' },
              { name: 'order_date', type: 'DATE' },
              { name: 'amount', type: 'DOUBLE' },
            ],
            rows: [
              [10, 'S3', '2025-06-01', 10.0],
              [11, 'S3', '2025-06-01', 10.0],
              [12, 'S3', '2025-06-01', 10.0],
              [13, 'S4', '2025-06-05', 0.0],
              [14, 'S4', '2025-06-06', 45.5],
            ],
          },
        ],
      },
    ],
  },

  {
    id: 'sql-wn3-percentile-cume-dist',
    title: 'Regional Store Revenue Percentile & Distribution',
    difficulty: 'Medium',
    category: 'Window Functions',
    topic: 'PERCENT_RANK & CUME_DIST',
    description:
      'Evaluate each store\'s standing within its region from `store_monthly` (`store_id`, `region`, `monthly_revenue`).\n\n' +
      'Rules:\n' +
      '- Partition by `region` and order by `monthly_revenue ASC`.\n' +
      '- Compute:\n' +
      '  - `pct_rank`: `ROUND(PERCENT_RANK() OVER (...), 2)`\n' +
      '  - `cum_dist`: `ROUND(CUME_DIST() OVER (...), 2)`\n' +
      '  - `is_top_tier`: `TRUE` if `CUME_DIST() OVER (...) >= 0.75`, otherwise `FALSE`\n' +
      '- Return `store_id`, `region`, `monthly_revenue` (`ROUND(..., 2)`), `pct_rank`, `cum_dist`, `is_top_tier`.\n' +
      '- Order by `region ASC, monthly_revenue ASC, store_id ASC`.',
    orderMatters: true,
    hint: 'Both PERCENT_RANK() and CUME_DIST() use OVER (PARTITION BY region ORDER BY monthly_revenue ASC) without needing a frame clause.',
    solutionSql: `SELECT
  store_id,
  region,
  ROUND(CAST(monthly_revenue AS DOUBLE), 2) AS monthly_revenue,
  ROUND(
    CAST(PERCENT_RANK() OVER (PARTITION BY region ORDER BY monthly_revenue ASC) AS DOUBLE),
    2
  ) AS pct_rank,
  ROUND(
    CAST(CUME_DIST() OVER (PARTITION BY region ORDER BY monthly_revenue ASC) AS DOUBLE),
    2
  ) AS cum_dist,
  CUME_DIST() OVER (PARTITION BY region ORDER BY monthly_revenue ASC) >= 0.75 AS is_top_tier
FROM store_monthly
ORDER BY region ASC, monthly_revenue ASC, store_id ASC;`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'store_monthly',
            columns: [
              { name: 'store_id', type: 'INT' },
              { name: 'region', type: 'VARCHAR' },
              { name: 'monthly_revenue', type: 'DOUBLE' },
            ],
            rows: [
              [1, 'North', 100.0],
              [2, 'North', 200.0],
              [3, 'North', 300.0],
              [4, 'North', 400.0],
              [5, 'South', 150.0],
              [6, 'South', 250.0],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'store_monthly',
            columns: [
              { name: 'store_id', type: 'INT' },
              { name: 'region', type: 'VARCHAR' },
              { name: 'monthly_revenue', type: 'DOUBLE' },
            ],
            rows: [
              [10, 'East', 500.0],
              [11, 'East', 500.0],
              [12, 'East', 700.0],
              [13, 'East', 700.0],
              [14, 'West', 320.0],
            ],
          },
        ],
      },
    ],
  },

  {
    id: 'sql-wn3-consecutive-status-count',
    title: 'Consecutive Same-Status CI Build Streaks',
    difficulty: 'Medium',
    category: 'Window Functions',
    topic: 'Islands via ROW_NUMBER Difference',
    description:
      'Identify consecutive runs of the same build `status` per repository from `ci_builds` (`build_id`, `repo_name`, `build_seq`, `status`).\n\n' +
      'Rules:\n' +
      '- `build_seq` increases chronologically per repository, though gaps in `build_seq` numbers may exist.\n' +
      '- Group adjacent builds (in `build_seq ASC` order) for the same `repo_name` that share the same `status` into a run.\n' +
      '- Keep only runs with `run_length >= 2`.\n' +
      '- Return `repo_name`, `status`, `start_seq` (`MIN(build_seq)`), `end_seq` (`MAX(build_seq)`), and `run_length`.\n' +
      '- Order by `repo_name ASC, start_seq ASC`.',
    orderMatters: true,
    hint: 'Compute ROW_NUMBER() OVER (PARTITION BY repo_name ORDER BY build_seq) minus ROW_NUMBER() OVER (PARTITION BY repo_name, status ORDER BY build_seq) to identify each contiguous status island.',
    solutionSql: `WITH islands AS (
  SELECT
    repo_name,
    build_seq,
    status,
    ROW_NUMBER() OVER (PARTITION BY repo_name ORDER BY build_seq ASC)
      - ROW_NUMBER() OVER (PARTITION BY repo_name, status ORDER BY build_seq ASC) AS grp
  FROM ci_builds
)
SELECT
  repo_name,
  status,
  MIN(build_seq) AS start_seq,
  MAX(build_seq) AS end_seq,
  COUNT(*) AS run_length
FROM islands
GROUP BY repo_name, status, grp
HAVING COUNT(*) >= 2
ORDER BY repo_name ASC, start_seq ASC;`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'ci_builds',
            columns: [
              { name: 'build_id', type: 'INT' },
              { name: 'repo_name', type: 'VARCHAR' },
              { name: 'build_seq', type: 'INT' },
              { name: 'status', type: 'VARCHAR' },
            ],
            rows: [
              [1, 'api', 1, 'pass'],
              [2, 'api', 2, 'pass'],
              [3, 'api', 4, 'fail'],
              [4, 'api', 5, 'pass'],
              [5, 'web', 1, 'fail'],
              [6, 'web', 2, 'fail'],
              [7, 'web', 3, 'fail'],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'ci_builds',
            columns: [
              { name: 'build_id', type: 'INT' },
              { name: 'repo_name', type: 'VARCHAR' },
              { name: 'build_seq', type: 'INT' },
              { name: 'status', type: 'VARCHAR' },
            ],
            rows: [
              [10, 'core', 10, 'pass'],
              [11, 'core', 20, 'fail'],
              [12, 'core', 30, 'pass'],
              [13, 'ml', 1, 'fail'],
              [14, 'ml', 5, 'fail'],
              [15, 'ml', 6, 'pass'],
              [16, 'ml', 9, 'pass'],
            ],
          },
        ],
      },
    ],
  },

  {
    id: 'sql-wn3-cumulative-distinct-buyers',
    title: 'Cumulative Unique Buyers per Product Line',
    difficulty: 'Hard',
    category: 'Window Functions',
    topic: 'Cumulative Distinct Counts',
    description:
      'Track daily cumulative unique buyers and cumulative revenue per product line from `line_orders` (`order_id`, `product_line`, `buyer_id`, `order_date`, `amount`).\n\n' +
      'Rules:\n' +
      '- Exclude rows where `buyer_id IS NULL`.\n' +
      '- For each `(product_line, order_date)` that has at least one valid order, compute:\n' +
      '  - `new_buyers`: number of buyers making their very first purchase in that `product_line` on that `order_date`\n' +
      '  - `cum_unique_buyers`: cumulative count of unique buyers in that `product_line` up through `order_date`\n' +
      '  - `cum_revenue`: cumulative sum of `amount` in that `product_line` up through `order_date`, `ROUND(..., 2)`\n' +
      '- Order by `product_line ASC, order_date ASC`.',
    orderMatters: true,
    hint: 'Flag each buyer\'s first order per product_line using ROW_NUMBER() OVER (PARTITION BY product_line, buyer_id ORDER BY order_date ASC, order_id ASC) = 1, aggregate daily, then sum over time.',
    solutionSql: `WITH flagged AS (
  SELECT
    product_line,
    buyer_id,
    order_date,
    CAST(amount AS DOUBLE) AS amount,
    CASE
      WHEN ROW_NUMBER() OVER (
        PARTITION BY product_line, buyer_id
        ORDER BY order_date ASC, order_id ASC
      ) = 1 THEN 1
      ELSE 0
    END AS is_new_buyer
  FROM line_orders
  WHERE buyer_id IS NOT NULL
),
daily AS (
  SELECT
    product_line,
    order_date,
    SUM(is_new_buyer) AS new_buyers,
    SUM(amount) AS daily_revenue
  FROM flagged
  GROUP BY product_line, order_date
)
SELECT
  product_line,
  order_date,
  new_buyers,
  SUM(new_buyers) OVER (
    PARTITION BY product_line
    ORDER BY order_date ASC
    ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
  ) AS cum_unique_buyers,
  ROUND(
    SUM(daily_revenue) OVER (
      PARTITION BY product_line
      ORDER BY order_date ASC
      ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
    ),
    2
  ) AS cum_revenue
FROM daily
ORDER BY product_line ASC, order_date ASC;`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'line_orders',
            columns: [
              { name: 'order_id', type: 'INT' },
              { name: 'product_line', type: 'VARCHAR' },
              { name: 'buyer_id', type: 'INT' },
              { name: 'order_date', type: 'DATE' },
              { name: 'amount', type: 'DOUBLE' },
            ],
            rows: [
              [1, 'SaaS', 1, '2025-01-01', 50.0],
              [2, 'SaaS', 1, '2025-01-01', 25.0],
              [3, 'SaaS', 2, '2025-01-02', 100.0],
              [4, 'SaaS', 1, '2025-01-03', 75.0],
              [5, 'API', 1, '2025-01-02', 40.0],
              [6, 'API', 3, '2025-01-02', 60.0],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'line_orders',
            columns: [
              { name: 'order_id', type: 'INT' },
              { name: 'product_line', type: 'VARCHAR' },
              { name: 'buyer_id', type: 'INT' },
              { name: 'order_date', type: 'DATE' },
              { name: 'amount', type: 'DOUBLE' },
            ],
            rows: [
              [10, 'Data', null, '2025-02-01', 99.0],
              [11, 'Data', 5, '2025-02-01', 30.0],
              [12, 'Data', 5, '2025-02-05', 20.0],
              [13, 'Data', 6, '2025-02-05', 40.0],
              [14, 'Edge', 7, '2025-02-03', 12.5],
            ],
          },
        ],
      },
    ],
  },

  {
    id: 'sql-wn3-range-sliding-30d-window',
    title: 'Rolling 30-Day Ad Spend & Window Peak Flag',
    difficulty: 'Hard',
    category: 'Window Functions',
    topic: 'Calendar RANGE 30-Day Window',
    description:
      'Analyze trailing 30-day campaign spend over sparse active dates from `ad_spend` (`spend_id`, `campaign_id`, `spend_date`, `spend_amount`).\n\n' +
      'Rules:\n' +
      '- First aggregate `ad_spend` to one row per `(campaign_id, spend_date)` with `daily_spend = SUM(spend_amount)`.\n' +
      '- Over the trailing 30-day calendar window (`spend_date - 29 days` through `spend_date`, inclusive) per `campaign_id`, compute:\n' +
      '  - `rolling_30d_total`: `ROUND(SUM(daily_spend) OVER (...), 2)`\n' +
      '  - `active_days_30d`: count of active spend days in the 30-day window\n' +
      '  - `rolling_30d_avg`: `ROUND(AVG(daily_spend) OVER (...), 2)`\n' +
      '  - `is_30d_peak`: `TRUE` if `daily_spend` equals `MAX(daily_spend) OVER (...)` in that 30-day window, else `FALSE`\n' +
      '- Return `campaign_id`, `spend_date`, `daily_spend` (`ROUND(..., 2)`), `rolling_30d_total`, `active_days_30d`, `rolling_30d_avg`, `is_30d_peak`.\n' +
      '- Order by `campaign_id ASC, spend_date ASC`.',
    orderMatters: true,
    hint: 'Aggregate daily spend in a CTE, then apply window functions with PARTITION BY campaign_id ORDER BY spend_date ASC RANGE BETWEEN INTERVAL \'29 days\' PRECEDING AND CURRENT ROW.',
    solutionSql: `WITH daily AS (
  SELECT
    campaign_id,
    spend_date,
    CAST(SUM(spend_amount) AS DOUBLE) AS daily_spend
  FROM ad_spend
  GROUP BY campaign_id, spend_date
)
SELECT
  campaign_id,
  spend_date,
  ROUND(daily_spend, 2) AS daily_spend,
  ROUND(
    SUM(daily_spend) OVER (
      PARTITION BY campaign_id
      ORDER BY spend_date ASC
      RANGE BETWEEN INTERVAL '29 days' PRECEDING AND CURRENT ROW
    ),
    2
  ) AS rolling_30d_total,
  COUNT(*) OVER (
    PARTITION BY campaign_id
    ORDER BY spend_date ASC
    RANGE BETWEEN INTERVAL '29 days' PRECEDING AND CURRENT ROW
  ) AS active_days_30d,
  ROUND(
    AVG(daily_spend) OVER (
      PARTITION BY campaign_id
      ORDER BY spend_date ASC
      RANGE BETWEEN INTERVAL '29 days' PRECEDING AND CURRENT ROW
    ),
    2
  ) AS rolling_30d_avg,
  daily_spend = MAX(daily_spend) OVER (
    PARTITION BY campaign_id
    ORDER BY spend_date ASC
    RANGE BETWEEN INTERVAL '29 days' PRECEDING AND CURRENT ROW
  ) AS is_30d_peak
FROM daily
ORDER BY campaign_id ASC, spend_date ASC;`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'ad_spend',
            columns: [
              { name: 'spend_id', type: 'INT' },
              { name: 'campaign_id', type: 'VARCHAR' },
              { name: 'spend_date', type: 'DATE' },
              { name: 'spend_amount', type: 'DOUBLE' },
            ],
            rows: [
              [1, 'CMP_A', '2025-01-01', 60.0],
              [2, 'CMP_A', '2025-01-01', 40.0],
              [3, 'CMP_A', '2025-01-15', 80.0],
              [4, 'CMP_A', '2025-01-30', 120.0],
              [5, 'CMP_A', '2025-02-05', 50.0],
              [6, 'CMP_B', '2025-01-10', 90.0],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'ad_spend',
            columns: [
              { name: 'spend_id', type: 'INT' },
              { name: 'campaign_id', type: 'VARCHAR' },
              { name: 'spend_date', type: 'DATE' },
              { name: 'spend_amount', type: 'DOUBLE' },
            ],
            rows: [
              [10, 'CMP_C', '2025-03-01', 100.0],
              [11, 'CMP_C', '2025-03-10', 100.0],
              [12, 'CMP_C', '2025-03-30', 50.0],
              [13, 'CMP_C', '2025-03-31', 50.0],
              [14, 'CMP_C', '2025-05-10', 20.0],
            ],
          },
        ],
      },
    ],
  },

  {
    id: 'sql-wn3-centered-calendar-volatility',
    title: 'Centered 3-Day Calendar Window Volatility',
    difficulty: 'Hard',
    category: 'Window Functions',
    topic: 'Centered RANGE Window Frame',
    description:
      'Smooth daily IoT sensor readings and measure local volatility using a calendar-aware centered 3-day window on `sensor_daily` (`reading_id`, `device_id`, `reading_date`, `temp_c`).\n\n' +
      'Rules:\n' +
      '- Exclude rows where `temp_c IS NULL`.\n' +
      '- Assume at most one valid reading per `(device_id, reading_date)`.\n' +
      '- For each valid reading, define the window per `device_id` spanning `reading_date - 1 day` through `reading_date + 1 day` (inclusive).\n' +
      '- Compute:\n' +
      '  - `centered_avg`: `ROUND(AVG(temp_c) OVER (...), 2)`\n' +
      '  - `centered_span`: `ROUND(MAX(temp_c) OVER (...) - MIN(temp_c) OVER (...), 2)`\n' +
      '  - `window_points`: number of valid readings in that 3-day calendar window\n' +
      '- Return `device_id`, `reading_date`, `temp_c` (`ROUND(..., 2)`), `centered_avg`, `centered_span`, `window_points`.\n' +
      '- Order by `device_id ASC, reading_date ASC`.',
    orderMatters: true,
    hint: 'Filter temp_c IS NOT NULL, then use RANGE BETWEEN INTERVAL \'1 day\' PRECEDING AND INTERVAL \'1 day\' FOLLOWING ordered by reading_date ASC.',
    solutionSql: `SELECT
  device_id,
  reading_date,
  ROUND(CAST(temp_c AS DOUBLE), 2) AS temp_c,
  ROUND(
    CAST(
      AVG(temp_c) OVER (
        PARTITION BY device_id
        ORDER BY reading_date ASC
        RANGE BETWEEN INTERVAL '1 day' PRECEDING AND INTERVAL '1 day' FOLLOWING
      ) AS DOUBLE
    ),
    2
  ) AS centered_avg,
  ROUND(
    CAST(
      MAX(temp_c) OVER (
        PARTITION BY device_id
        ORDER BY reading_date ASC
        RANGE BETWEEN INTERVAL '1 day' PRECEDING AND INTERVAL '1 day' FOLLOWING
      )
      - MIN(temp_c) OVER (
        PARTITION BY device_id
        ORDER BY reading_date ASC
        RANGE BETWEEN INTERVAL '1 day' PRECEDING AND INTERVAL '1 day' FOLLOWING
      ) AS DOUBLE
    ),
    2
  ) AS centered_span,
  COUNT(*) OVER (
    PARTITION BY device_id
    ORDER BY reading_date ASC
    RANGE BETWEEN INTERVAL '1 day' PRECEDING AND INTERVAL '1 day' FOLLOWING
  ) AS window_points
FROM sensor_daily
WHERE temp_c IS NOT NULL
ORDER BY device_id ASC, reading_date ASC;`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'sensor_daily',
            columns: [
              { name: 'reading_id', type: 'INT' },
              { name: 'device_id', type: 'VARCHAR' },
              { name: 'reading_date', type: 'DATE' },
              { name: 'temp_c', type: 'DOUBLE' },
            ],
            rows: [
              [1, 'DEV_1', '2025-04-01', 20.0],
              [2, 'DEV_1', '2025-04-02', 23.0],
              [3, 'DEV_1', '2025-04-03', 26.0],
              [4, 'DEV_1', '2025-04-06', 30.0],
              [5, 'DEV_2', '2025-04-01', 15.0],
              [6, 'DEV_2', '2025-04-02', 18.0],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'sensor_daily',
            columns: [
              { name: 'reading_id', type: 'INT' },
              { name: 'device_id', type: 'VARCHAR' },
              { name: 'reading_date', type: 'DATE' },
              { name: 'temp_c', type: 'DOUBLE' },
            ],
            rows: [
              [10, 'DEV_3', '2025-05-01', 22.5],
              [11, 'DEV_3', '2025-05-02', null],
              [12, 'DEV_3', '2025-05-03', 25.5],
              [13, 'DEV_4', '2025-05-10', 19.0],
              [14, 'DEV_4', '2025-05-11', 19.0],
            ],
          },
        ],
      },
    ],
  },

  // =========================================================================
  // CTEs & SUBQUERIES (15: 4 Easy, 8 Medium, 3 Hard)
  // =========================================================================
  {
    id: 'sql-ct3-unassigned-projects-not-exists',
    title: 'Active Clients Without Open Projects',
    difficulty: 'Easy',
    category: 'CTEs & Subqueries',
    topic: 'NOT EXISTS Anti-Join',
    description:
      'Find active clients that currently have no open projects using `clients` (`client_id`, `client_name`, `tier`, `is_active`) and `projects` (`project_id`, `client_id`, `status`).\n\n' +
      'Rules:\n' +
      '- Keep only clients with `is_active = TRUE`.\n' +
      '- Exclude any client that has at least one row in `projects` with `status = \'open\'`.\n' +
      '- Clients with only `\'closed\'` projects or zero projects must be included.\n' +
      '- Return `client_id`, `client_name`, `tier`.\n' +
      '- Order by `client_id ASC`.',
    orderMatters: true,
    hint: 'Use WHERE c.is_active = TRUE AND NOT EXISTS (SELECT 1 FROM projects p WHERE p.client_id = c.client_id AND p.status = \'open\') to stay safe around NULL client_ids.',
    solutionSql: `SELECT
  c.client_id,
  c.client_name,
  c.tier
FROM clients c
WHERE c.is_active = TRUE
  AND NOT EXISTS (
    SELECT 1
    FROM projects p
    WHERE p.client_id = c.client_id
      AND p.status = 'open'
  )
ORDER BY c.client_id ASC;`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'clients',
            columns: [
              { name: 'client_id', type: 'INT' },
              { name: 'client_name', type: 'VARCHAR' },
              { name: 'tier', type: 'VARCHAR' },
              { name: 'is_active', type: 'BOOLEAN' },
            ],
            rows: [
              [1, 'Acme Corp', 'Enterprise', true],
              [2, 'Beacon Labs', 'Growth', true],
              [3, 'Cedar Health', 'Enterprise', true],
              [4, 'Delta Retail', 'Starter', false],
              [5, 'Echo Media', 'Growth', true],
            ],
          },
          {
            name: 'projects',
            columns: [
              { name: 'project_id', type: 'INT' },
              { name: 'client_id', type: 'INT' },
              { name: 'status', type: 'VARCHAR' },
            ],
            rows: [
              [101, 1, 'open'],
              [102, 2, 'closed'],
              [103, 3, 'closed'],
              [104, 3, 'open'],
              [105, 4, 'closed'],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'clients',
            columns: [
              { name: 'client_id', type: 'INT' },
              { name: 'client_name', type: 'VARCHAR' },
              { name: 'tier', type: 'VARCHAR' },
              { name: 'is_active', type: 'BOOLEAN' },
            ],
            rows: [
              [10, 'Northstar', 'Enterprise', true],
              [11, 'Orion', 'Starter', true],
              [12, 'Polaris', 'Growth', false],
            ],
          },
          {
            name: 'projects',
            columns: [
              { name: 'project_id', type: 'INT' },
              { name: 'client_id', type: 'INT' },
              { name: 'status', type: 'VARCHAR' },
            ],
            rows: [
              [201, null, 'open'],
              [202, 10, 'closed'],
              [203, 11, 'open'],
            ],
          },
        ],
      },
    ],
  },

  {
    id: 'sql-ct3-scalar-benchmark-products',
    title: 'Active Products Above Catalog Average Price',
    difficulty: 'Easy',
    category: 'CTEs & Subqueries',
    topic: 'Scalar Benchmark CTE',
    description:
      'Identify active products priced strictly above the overall active catalog average from `catalog_products` (`product_id`, `product_name`, `category`, `unit_price`, `is_discontinued`).\n\n' +
      'Rules:\n' +
      '- Consider only active products with `is_discontinued = FALSE AND unit_price IS NOT NULL`.\n' +
      '- Compute `catalog_avg_price` across all such active products (`ROUND(..., 2)`).\n' +
      '- Keep products where `unit_price` is strictly greater than the unrounded catalog average.\n' +
      '- Return `product_id`, `product_name`, `category`, `unit_price` (`ROUND(..., 2)`), `catalog_avg_price`, and `price_diff` (`ROUND(unit_price - raw_catalog_avg, 2)`).\n' +
      '- Order by `price_diff DESC, product_id ASC`.',
    orderMatters: true,
    hint: 'Use a CTE to compute AVG(unit_price) over active non-null rows, then CROSS JOIN it to the filtered active products.',
    solutionSql: `WITH active_products AS (
  SELECT
    product_id,
    product_name,
    category,
    CAST(unit_price AS DOUBLE) AS unit_price
  FROM catalog_products
  WHERE is_discontinued = FALSE
    AND unit_price IS NOT NULL
),
benchmark AS (
  SELECT AVG(unit_price) AS raw_avg
  FROM active_products
)
SELECT
  p.product_id,
  p.product_name,
  p.category,
  ROUND(p.unit_price, 2) AS unit_price,
  ROUND(b.raw_avg, 2) AS catalog_avg_price,
  ROUND(p.unit_price - b.raw_avg, 2) AS price_diff
FROM active_products p
CROSS JOIN benchmark b
WHERE p.unit_price > b.raw_avg
ORDER BY price_diff DESC, p.product_id ASC;`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'catalog_products',
            columns: [
              { name: 'product_id', type: 'INT' },
              { name: 'product_name', type: 'VARCHAR' },
              { name: 'category', type: 'VARCHAR' },
              { name: 'unit_price', type: 'DOUBLE' },
              { name: 'is_discontinued', type: 'BOOLEAN' },
            ],
            rows: [
              [1, 'Keyboard', 'Peripherals', 80.0, false],
              [2, 'Mouse', 'Peripherals', 40.0, false],
              [3, 'Monitor', 'Displays', 300.0, false],
              [4, 'Dock', 'Accessories', 180.0, false],
              [5, 'Old Stand', 'Accessories', 900.0, true],
              [6, 'Cable', 'Accessories', 20.0, false],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'catalog_products',
            columns: [
              { name: 'product_id', type: 'INT' },
              { name: 'product_name', type: 'VARCHAR' },
              { name: 'category', type: 'VARCHAR' },
              { name: 'unit_price', type: 'DOUBLE' },
              { name: 'is_discontinued', type: 'BOOLEAN' },
            ],
            rows: [
              [10, 'Pen', 'Office', 50.0, false],
              [11, 'Pad', 'Office', 50.0, false],
              [12, 'Lamp', 'Office', null, false],
              [13, 'Desk', 'Office', 50.0, false],
              [14, 'Legacy Chair', 'Office', 500.0, true],
            ],
          },
        ],
      },
    ],
  },

  {
    id: 'sql-ct3-exists-repeat-support-tickets',
    title: 'Enterprise Accounts With Recent Urgent Tickets',
    difficulty: 'Easy',
    category: 'CTEs & Subqueries',
    topic: 'EXISTS Semi-Join',
    description:
      'List Enterprise accounts that filed at least one urgent ticket on or after March 1, 2025 from `accounts` (`account_id`, `account_name`, `plan`) and `tickets` (`ticket_id`, `account_id`, `priority`, `created_date`).\n\n' +
      'Rules:\n' +
      '- Keep only accounts where `plan = \'Enterprise\'`.\n' +
      '- The account must have at least one matching row in `tickets` with `priority = \'urgent\'` and `created_date >= DATE \'2025-03-01\'`.\n' +
      '- Each qualifying account must appear once (no duplicate rows).\n' +
      '- Return `account_id`, `account_name`, `plan`.\n' +
      '- Order by `account_id ASC`.',
    orderMatters: true,
    hint: 'Use EXISTS (SELECT 1 FROM tickets t WHERE t.account_id = a.account_id AND t.priority = \'urgent\' AND t.created_date >= DATE \'2025-03-01\') so accounts are never duplicated.',
    solutionSql: `SELECT
  a.account_id,
  a.account_name,
  a.plan
FROM accounts a
WHERE a.plan = 'Enterprise'
  AND EXISTS (
    SELECT 1
    FROM tickets t
    WHERE t.account_id = a.account_id
      AND t.priority = 'urgent'
      AND t.created_date >= DATE '2025-03-01'
  )
ORDER BY a.account_id ASC;`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'accounts',
            columns: [
              { name: 'account_id', type: 'INT' },
              { name: 'account_name', type: 'VARCHAR' },
              { name: 'plan', type: 'VARCHAR' },
            ],
            rows: [
              [1, 'Vanguard Fin', 'Enterprise'],
              [2, 'Pulse Retail', 'Pro'],
              [3, 'Summit Bio', 'Enterprise'],
              [4, 'Crest Edu', 'Enterprise'],
              [5, 'Harbor Tech', 'Starter'],
            ],
          },
          {
            name: 'tickets',
            columns: [
              { name: 'ticket_id', type: 'INT' },
              { name: 'account_id', type: 'INT' },
              { name: 'priority', type: 'VARCHAR' },
              { name: 'created_date', type: 'DATE' },
            ],
            rows: [
              [10, 1, 'urgent', '2025-03-04'],
              [11, 1, 'urgent', '2025-03-10'],
              [12, 2, 'urgent', '2025-03-05'],
              [13, 3, 'urgent', '2025-02-28'],
              [14, 3, 'normal', '2025-03-12'],
              [15, 4, 'urgent', '2025-03-01'],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'accounts',
            columns: [
              { name: 'account_id', type: 'INT' },
              { name: 'account_name', type: 'VARCHAR' },
              { name: 'plan', type: 'VARCHAR' },
            ],
            rows: [
              [20, 'Alpha Ent', 'Enterprise'],
              [21, 'Beta Ent', 'Enterprise'],
            ],
          },
          {
            name: 'tickets',
            columns: [
              { name: 'ticket_id', type: 'INT' },
              { name: 'account_id', type: 'INT' },
              { name: 'priority', type: 'VARCHAR' },
              { name: 'created_date', type: 'DATE' },
            ],
            rows: [
              [30, 20, 'urgent', '2025-02-15'],
              [31, null, 'urgent', '2025-03-09'],
              [32, 21, 'low', '2025-03-09'],
            ],
          },
        ],
      },
    ],
  },

  {
    id: 'sql-ct3-dept-headcount-cte-filter',
    title: 'Departments At or Above Average Active Headcount',
    difficulty: 'Easy',
    category: 'CTEs & Subqueries',
    topic: 'Multi-CTE Aggregation Benchmark',
    description:
      'Find departments whose active employee headcount is at least the company-wide average active headcount across all departments using `departments` (`dept_id`, `dept_name`) and `staff` (`emp_id`, `dept_id`, `status`).\n\n' +
      'Rules:\n' +
      '- Count only employees with `status = \'active\'` per department, including departments with 0 active employees.\n' +
      '- Compute `avg_dept_headcount` across all departments in `departments` (`ROUND(..., 2)`).\n' +
      '- Keep departments where `active_headcount >= raw_avg_dept_headcount`.\n' +
      '- Return `dept_id`, `dept_name`, `active_headcount`, `avg_dept_headcount`.\n' +
      '- Order by `active_headcount DESC, dept_id ASC`.',
    orderMatters: true,
    hint: 'LEFT JOIN departments to active staff in the first CTE, compute AVG(active_headcount) in a second CTE, then filter in the outer query.',
    solutionSql: `WITH dept_counts AS (
  SELECT
    d.dept_id,
    d.dept_name,
    COUNT(s.emp_id) AS active_headcount
  FROM departments d
  LEFT JOIN staff s
    ON s.dept_id = d.dept_id
   AND s.status = 'active'
  GROUP BY d.dept_id, d.dept_name
),
company_avg AS (
  SELECT CAST(AVG(active_headcount) AS DOUBLE) AS raw_avg
  FROM dept_counts
)
SELECT
  dc.dept_id,
  dc.dept_name,
  dc.active_headcount,
  ROUND(ca.raw_avg, 2) AS avg_dept_headcount
FROM dept_counts dc
CROSS JOIN company_avg ca
WHERE dc.active_headcount >= ca.raw_avg
ORDER BY dc.active_headcount DESC, dc.dept_id ASC;`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'departments',
            columns: [
              { name: 'dept_id', type: 'INT' },
              { name: 'dept_name', type: 'VARCHAR' },
            ],
            rows: [
              [1, 'Engineering'],
              [2, 'Sales'],
              [3, 'HR'],
              [4, 'Research'],
            ],
          },
          {
            name: 'staff',
            columns: [
              { name: 'emp_id', type: 'INT' },
              { name: 'dept_id', type: 'INT' },
              { name: 'status', type: 'VARCHAR' },
            ],
            rows: [
              [101, 1, 'active'],
              [102, 1, 'active'],
              [103, 1, 'active'],
              [104, 2, 'active'],
              [105, 2, 'active'],
              [106, 3, 'active'],
              [107, 4, 'terminated'],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'departments',
            columns: [
              { name: 'dept_id', type: 'INT' },
              { name: 'dept_name', type: 'VARCHAR' },
            ],
            rows: [
              [10, 'Ops'],
              [11, 'Finance'],
              [12, 'Design'],
            ],
          },
          {
            name: 'staff',
            columns: [
              { name: 'emp_id', type: 'INT' },
              { name: 'dept_id', type: 'INT' },
              { name: 'status', type: 'VARCHAR' },
            ],
            rows: [
              [201, 10, 'active'],
              [202, 11, 'active'],
              [203, 12, 'inactive'],
            ],
          },
        ],
      },
    ],
  },

  {
    id: 'sql-ct3-top-spenders-above-cat-avg',
    title: 'Top Spenders Above Category Customer Average',
    difficulty: 'Medium',
    category: 'CTEs & Subqueries',
    topic: 'Nested Aggregation CTEs',
    description:
      'Find customers whose total completed spend in a product category strictly exceeds that category\'s average per-customer spend using `cat_orders` (`order_id`, `customer_id`, `category`, `amount`, `status`).\n\n' +
      'Rules:\n' +
      '- Consider only orders with `status = \'completed\'`.\n' +
      '- First compute each `(customer_id, category)` total spend (`customer_cat_spend`).\n' +
      '- Next compute each `category` average across its active customers (`cat_avg_spend = AVG(customer_cat_spend)`).\n' +
      '- Keep pairs where `customer_cat_spend > raw_cat_avg_spend`.\n' +
      '- Return `customer_id`, `category`, `customer_cat_spend` (`ROUND(..., 2)`), `cat_avg_spend` (`ROUND(..., 2)`), and `excess_spend` (`ROUND(customer_cat_spend - raw_cat_avg_spend, 2)`).\n' +
      '- Order by `category ASC, excess_spend DESC, customer_id ASC`.',
    orderMatters: true,
    hint: 'Aggregate completed orders by (customer_id, category) first, then aggregate that CTE by category to get each category\'s per-customer average.',
    solutionSql: `WITH cust_cat AS (
  SELECT
    customer_id,
    category,
    CAST(SUM(amount) AS DOUBLE) AS customer_cat_spend
  FROM cat_orders
  WHERE status = 'completed'
  GROUP BY customer_id, category
),
cat_avg AS (
  SELECT
    category,
    AVG(customer_cat_spend) AS raw_cat_avg
  FROM cust_cat
  GROUP BY category
)
SELECT
  cc.customer_id,
  cc.category,
  ROUND(cc.customer_cat_spend, 2) AS customer_cat_spend,
  ROUND(ca.raw_cat_avg, 2) AS cat_avg_spend,
  ROUND(cc.customer_cat_spend - ca.raw_cat_avg, 2) AS excess_spend
FROM cust_cat cc
JOIN cat_avg ca
  ON ca.category = cc.category
WHERE cc.customer_cat_spend > ca.raw_cat_avg
ORDER BY cc.category ASC, excess_spend DESC, cc.customer_id ASC;`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'cat_orders',
            columns: [
              { name: 'order_id', type: 'INT' },
              { name: 'customer_id', type: 'INT' },
              { name: 'category', type: 'VARCHAR' },
              { name: 'amount', type: 'DOUBLE' },
              { name: 'status', type: 'VARCHAR' },
            ],
            rows: [
              [1, 10, 'Books', 60.0, 'completed'],
              [2, 10, 'Books', 40.0, 'completed'],
              [3, 11, 'Books', 50.0, 'completed'],
              [4, 12, 'Books', 30.0, 'completed'],
              [5, 10, 'Tech', 400.0, 'completed'],
              [6, 11, 'Tech', 200.0, 'completed'],
              [7, 12, 'Tech', 900.0, 'cancelled'],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'cat_orders',
            columns: [
              { name: 'order_id', type: 'INT' },
              { name: 'customer_id', type: 'INT' },
              { name: 'category', type: 'VARCHAR' },
              { name: 'amount', type: 'DOUBLE' },
              { name: 'status', type: 'VARCHAR' },
            ],
            rows: [
              [10, 20, 'Audio', 100.0, 'completed'],
              [11, 21, 'Audio', 100.0, 'completed'],
              [12, 22, 'Solo', 500.0, 'completed'],
              [13, 23, 'Home', 80.0, 'refunded'],
              [14, 24, 'Home', 40.0, 'completed'],
            ],
          },
        ],
      },
    ],
  },

  {
    id: 'sql-ct3-correlated-latest-price-diff',
    title: 'Latest vs Prior SKU Price Change',
    difficulty: 'Medium',
    category: 'CTEs & Subqueries',
    topic: 'Correlated Subquery Lookup',
    description:
      'Compare each SKU\'s latest unit price against its immediately preceding unit price from `price_history` (`price_id`, `sku`, `effective_date`, `unit_price`).\n\n' +
      'Rules:\n' +
      '- Each SKU has at most one price row per `effective_date`.\n' +
      '- Exclude SKUs with fewer than 2 price records.\n' +
      '- Return `sku`, `latest_date`, `latest_price` (`ROUND(..., 2)`), `prev_price` (`ROUND(..., 2)`), and `pct_change` (`ROUND((latest_price - prev_price) * 100.0 / NULLIF(prev_price, 0), 2)`).\n' +
      '- Order by `pct_change DESC NULLS LAST, sku ASC`.',
    orderMatters: true,
    hint: 'Find each SKU\'s max effective_date in a CTE, then use a correlated MAX(effective_date) < latest_date subquery (or self-join) to locate the immediately preceding price.',
    solutionSql: `WITH latest_dates AS (
  SELECT
    sku,
    MAX(effective_date) AS latest_date
  FROM price_history
  GROUP BY sku
),
prev_dates AS (
  SELECT
    l.sku,
    l.latest_date,
    (
      SELECT MAX(p2.effective_date)
      FROM price_history p2
      WHERE p2.sku = l.sku
        AND p2.effective_date < l.latest_date
    ) AS prev_date
  FROM latest_dates l
)
SELECT
  pd.sku,
  pd.latest_date,
  ROUND(CAST(p_lat.unit_price AS DOUBLE), 2) AS latest_price,
  ROUND(CAST(p_prv.unit_price AS DOUBLE), 2) AS prev_price,
  ROUND(
    CAST((p_lat.unit_price - p_prv.unit_price) * 100.0 / NULLIF(p_prv.unit_price, 0) AS DOUBLE),
    2
  ) AS pct_change
FROM prev_dates pd
JOIN price_history p_lat
  ON p_lat.sku = pd.sku AND p_lat.effective_date = pd.latest_date
JOIN price_history p_prv
  ON p_prv.sku = pd.sku AND p_prv.effective_date = pd.prev_date
ORDER BY pct_change DESC NULLS LAST, pd.sku ASC;`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'price_history',
            columns: [
              { name: 'price_id', type: 'INT' },
              { name: 'sku', type: 'VARCHAR' },
              { name: 'effective_date', type: 'DATE' },
              { name: 'unit_price', type: 'DOUBLE' },
            ],
            rows: [
              [1, 'SKU_A', '2025-01-01', 100.0],
              [2, 'SKU_A', '2025-02-01', 120.0],
              [3, 'SKU_A', '2025-03-01', 150.0],
              [4, 'SKU_B', '2025-01-15', 80.0],
              [5, 'SKU_B', '2025-02-15', 60.0],
              [6, 'SKU_C', '2025-03-01', 45.0],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'price_history',
            columns: [
              { name: 'price_id', type: 'INT' },
              { name: 'sku', type: 'VARCHAR' },
              { name: 'effective_date', type: 'DATE' },
              { name: 'unit_price', type: 'DOUBLE' },
            ],
            rows: [
              [10, 'SKU_X', '2025-01-01', 0.0],
              [11, 'SKU_X', '2025-02-01', 25.0],
              [12, 'SKU_Y', '2025-01-01', 50.0],
              [13, 'SKU_Y', '2025-02-01', 50.0],
              [14, 'SKU_Z', '2025-02-01', 10.0],
            ],
          },
        ],
      },
    ],
  },

  {
    id: 'sql-ct3-multi-step-kpi-pipeline',
    title: 'Multi-Step Channel Net Revenue & Margin Pipeline',
    difficulty: 'Medium',
    category: 'CTEs & Subqueries',
    topic: 'Multi-Step KPI CTE Pipeline',
    description:
      'Compute channel net revenue and gross margin across three tables without join fan-out: `orders` (`order_id`, `channel`, `order_status`), `order_lines` (`line_id`, `order_id`, `qty`, `unit_price`, `unit_cost`), and `refunds` (`refund_id`, `order_id`, `refund_amount`).\n\n' +
      'Rules:\n' +
      '- Include only orders with `order_status = \'completed\'`.\n' +
      '- Pre-aggregate `order_lines` per `order_id` (`gross_revenue = SUM(qty * unit_price)`, `cogs = SUM(qty * unit_cost)`), and pre-aggregate `refunds` per `order_id` (`total_refund = SUM(refund_amount)`).\n' +
      '- Per `channel`, compute:\n' +
      '  - `order_count`: number of completed orders\n' +
      '  - `net_revenue`: `ROUND(SUM(gross_revenue - COALESCE(total_refund, 0)), 2)`\n' +
      '  - `gross_margin_pct`: `ROUND((SUM(gross_revenue - COALESCE(total_refund, 0)) - SUM(cogs)) * 100.0 / NULLIF(SUM(gross_revenue - COALESCE(total_refund, 0)), 0), 2)`\n' +
      '- Order by `net_revenue DESC, channel ASC`.',
    orderMatters: true,
    hint: 'Aggregate order_lines and refunds separately by order_id in CTEs before joining to completed orders, preventing multi-line/multi-refund multiplication.',
    solutionSql: `WITH line_totals AS (
  SELECT
    order_id,
    CAST(SUM(qty * unit_price) AS DOUBLE) AS gross_revenue,
    CAST(SUM(qty * unit_cost) AS DOUBLE) AS cogs
  FROM order_lines
  GROUP BY order_id
),
refund_totals AS (
  SELECT
    order_id,
    CAST(SUM(refund_amount) AS DOUBLE) AS total_refund
  FROM refunds
  GROUP BY order_id
),
order_pnl AS (
  SELECT
    o.order_id,
    o.channel,
    COALESCE(lt.gross_revenue, 0.0) - COALESCE(rt.total_refund, 0.0) AS net_rev,
    COALESCE(lt.cogs, 0.0) AS cogs
  FROM orders o
  LEFT JOIN line_totals lt ON lt.order_id = o.order_id
  LEFT JOIN refund_totals rt ON rt.order_id = o.order_id
  WHERE o.order_status = 'completed'
)
SELECT
  channel,
  COUNT(*) AS order_count,
  ROUND(SUM(net_rev), 2) AS net_revenue,
  ROUND((SUM(net_rev) - SUM(cogs)) * 100.0 / NULLIF(SUM(net_rev), 0), 2) AS gross_margin_pct
FROM order_pnl
GROUP BY channel
ORDER BY net_revenue DESC, channel ASC;`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'orders',
            columns: [
              { name: 'order_id', type: 'INT' },
              { name: 'channel', type: 'VARCHAR' },
              { name: 'order_status', type: 'VARCHAR' },
            ],
            rows: [
              [1, 'Web', 'completed'],
              [2, 'Web', 'completed'],
              [3, 'Mobile', 'completed'],
              [4, 'Mobile', 'cancelled'],
              [5, 'Partner', 'completed'],
            ],
          },
          {
            name: 'order_lines',
            columns: [
              { name: 'line_id', type: 'INT' },
              { name: 'order_id', type: 'INT' },
              { name: 'qty', type: 'INT' },
              { name: 'unit_price', type: 'DOUBLE' },
              { name: 'unit_cost', type: 'DOUBLE' },
            ],
            rows: [
              [10, 1, 2, 50.0, 20.0],
              [11, 1, 1, 100.0, 40.0],
              [12, 2, 1, 100.0, 50.0],
              [13, 3, 4, 25.0, 10.0],
              [14, 4, 2, 90.0, 30.0],
              [15, 5, 1, 150.0, 60.0],
            ],
          },
          {
            name: 'refunds',
            columns: [
              { name: 'refund_id', type: 'INT' },
              { name: 'order_id', type: 'INT' },
              { name: 'refund_amount', type: 'DOUBLE' },
            ],
            rows: [
              [20, 1, 20.0],
              [21, 1, 30.0],
              [22, 4, 180.0],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'orders',
            columns: [
              { name: 'order_id', type: 'INT' },
              { name: 'channel', type: 'VARCHAR' },
              { name: 'order_status', type: 'VARCHAR' },
            ],
            rows: [
              [100, 'Direct', 'completed'],
              [101, 'Retail', 'completed'],
            ],
          },
          {
            name: 'order_lines',
            columns: [
              { name: 'line_id', type: 'INT' },
              { name: 'order_id', type: 'INT' },
              { name: 'qty', type: 'INT' },
              { name: 'unit_price', type: 'DOUBLE' },
              { name: 'unit_cost', type: 'DOUBLE' },
            ],
            rows: [
              [110, 100, 1, 80.0, 30.0],
              [111, 101, 2, 50.0, 20.0],
            ],
          },
          {
            name: 'refunds',
            columns: [
              { name: 'refund_id', type: 'INT' },
              { name: 'order_id', type: 'INT' },
              { name: 'refund_amount', type: 'DOUBLE' },
            ],
            rows: [
              [120, 100, 40.0],
              [121, 100, 40.0],
            ],
          },
        ],
      },
    ],
  },

  {
    id: 'sql-ct3-anti-join-missing-prerequisites',
    title: 'Students Missing Required Major Courses',
    difficulty: 'Medium',
    category: 'CTEs & Subqueries',
    topic: 'Anti-Join Completeness Audit',
    description:
      'Audit degree progress using `students` (`student_id`, `student_name`, `major`), `required_courses` (`major`, `course_code`), and `enrollments` (`student_id`, `course_code`, `grade`).\n\n' +
      'Rules:\n' +
      '- A required course is considered completed only if the student has an `enrollments` row for that `course_code` where `grade IS NOT NULL AND grade <> \'F\'`.\n' +
      '- Include only students whose `major` has at least one required course AND who are missing at least one required course (`missing_course_count >= 1`).\n' +
      '- Return `student_id`, `student_name`, `major`, `completed_required_count`, `missing_course_count`.\n' +
      '- Order by `missing_course_count DESC, student_id ASC`.',
    orderMatters: true,
    hint: 'Join students to required_courses for their major, then check EXISTS against passing enrollments to count completed vs missing requirements per student.',
    solutionSql: `WITH req_status AS (
  SELECT
    s.student_id,
    s.student_name,
    s.major,
    rc.course_code,
    CASE
      WHEN EXISTS (
        SELECT 1
        FROM enrollments e
        WHERE e.student_id = s.student_id
          AND e.course_code = rc.course_code
          AND e.grade IS NOT NULL
          AND e.grade <> 'F'
      ) THEN 1
      ELSE 0
    END AS is_completed
  FROM students s
  JOIN required_courses rc
    ON rc.major = s.major
)
SELECT
  student_id,
  student_name,
  major,
  SUM(is_completed) AS completed_required_count,
  COUNT(*) - SUM(is_completed) AS missing_course_count
FROM req_status
GROUP BY student_id, student_name, major
HAVING COUNT(*) - SUM(is_completed) >= 1
ORDER BY missing_course_count DESC, student_id ASC;`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'students',
            columns: [
              { name: 'student_id', type: 'INT' },
              { name: 'student_name', type: 'VARCHAR' },
              { name: 'major', type: 'VARCHAR' },
            ],
            rows: [
              [1, 'Liam', 'CS'],
              [2, 'Maya', 'CS'],
              [3, 'Noah', 'CS'],
              [4, 'Olivia', 'Math'],
              [5, 'Pria', 'Art'],
            ],
          },
          {
            name: 'required_courses',
            columns: [
              { name: 'major', type: 'VARCHAR' },
              { name: 'course_code', type: 'VARCHAR' },
            ],
            rows: [
              ['CS', 'CS101'],
              ['CS', 'CS102'],
              ['Math', 'M101'],
              ['Math', 'M201'],
            ],
          },
          {
            name: 'enrollments',
            columns: [
              { name: 'student_id', type: 'INT' },
              { name: 'course_code', type: 'VARCHAR' },
              { name: 'grade', type: 'VARCHAR' },
            ],
            rows: [
              [1, 'CS101', 'A'],
              [1, 'CS102', 'B'],
              [2, 'CS101', 'A'],
              [2, 'CS102', 'F'],
              [4, 'M101', 'B'],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'students',
            columns: [
              { name: 'student_id', type: 'INT' },
              { name: 'student_name', type: 'VARCHAR' },
              { name: 'major', type: 'VARCHAR' },
            ],
            rows: [
              [10, 'Quinn', 'Bio'],
              [11, 'Rhea', 'Bio'],
            ],
          },
          {
            name: 'required_courses',
            columns: [
              { name: 'major', type: 'VARCHAR' },
              { name: 'course_code', type: 'VARCHAR' },
            ],
            rows: [
              ['Bio', 'B101'],
              ['Bio', 'B102'],
            ],
          },
          {
            name: 'enrollments',
            columns: [
              { name: 'student_id', type: 'INT' },
              { name: 'course_code', type: 'VARCHAR' },
              { name: 'grade', type: 'VARCHAR' },
            ],
            rows: [
              [10, 'B101', null],
              [10, 'B102', 'A'],
              [11, 'B101', 'F'],
              [11, 'B101', 'C'],
              [11, 'B102', 'B'],
            ],
          },
        ],
      },
    ],
  },

  {
    id: 'sql-ct3-correlated-above-peer-max',
    title: 'Warehouses Exceeding Every Other Region Average',
    difficulty: 'Medium',
    category: 'CTEs & Subqueries',
    topic: 'Quantified All-Regions Comparison',
    description:
      'Find warehouses whose stock value strictly exceeds the regional average stock value of EVERY other region using `warehouses` (`warehouse_id`, `region`, `stock_value`).\n\n' +
      'Rules:\n' +
      '- Compute each region\'s average `stock_value` (`region_avg`).\n' +
      '- Require that at least one other region exists (`w.region <> r.region`), and that `w.stock_value > r.region_avg` for every other region `r`.\n' +
      '- Return `warehouse_id`, `region`, `stock_value` (`ROUND(..., 2)`), and `own_region_avg` (`ROUND(..., 2)`).\n' +
      '- Order by `stock_value DESC, warehouse_id ASC`.',
    orderMatters: true,
    hint: 'Compute regional averages in a CTE, join own_region_avg, and use NOT EXISTS (SELECT 1 FROM region_avgs r2 WHERE r2.region <> w.region AND w.stock_value <= r2.raw_avg) plus an EXISTS check for another region.',
    solutionSql: `WITH region_avgs AS (
  SELECT
    region,
    CAST(AVG(stock_value) AS DOUBLE) AS raw_avg
  FROM warehouses
  GROUP BY region
)
SELECT
  w.warehouse_id,
  w.region,
  ROUND(CAST(w.stock_value AS DOUBLE), 2) AS stock_value,
  ROUND(own.raw_avg, 2) AS own_region_avg
FROM warehouses w
JOIN region_avgs own
  ON own.region = w.region
WHERE EXISTS (
    SELECT 1
    FROM region_avgs other
    WHERE other.region <> w.region
  )
  AND NOT EXISTS (
    SELECT 1
    FROM region_avgs other
    WHERE other.region <> w.region
      AND w.stock_value <= other.raw_avg
  )
ORDER BY stock_value DESC, w.warehouse_id ASC;`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'warehouses',
            columns: [
              { name: 'warehouse_id', type: 'VARCHAR' },
              { name: 'region', type: 'VARCHAR' },
              { name: 'stock_value', type: 'DOUBLE' },
            ],
            rows: [
              ['W1', 'East', 500.0],
              ['W2', 'East', 100.0],
              ['W3', 'West', 400.0],
              ['W4', 'West', 200.0],
              ['W5', 'North', 350.0],
              ['W6', 'North', 150.0],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'warehouses',
            columns: [
              { name: 'warehouse_id', type: 'VARCHAR' },
              { name: 'region', type: 'VARCHAR' },
              { name: 'stock_value', type: 'DOUBLE' },
            ],
            rows: [
              ['W10', 'Alpha', 200.0],
              ['W11', 'Alpha', 400.0],
              ['W12', 'Beta', 300.0],
              ['W13', 'Beta', 300.0],
              ['W14', 'Beta', 301.0],
            ],
          },
        ],
      },
    ],
  },

  {
    id: 'sql-ct3-cohort-retention-base',
    title: 'Monthly Signup Cohort M+1 Retention',
    difficulty: 'Medium',
    category: 'CTEs & Subqueries',
    topic: 'Cohort Retention CTE',
    description:
      'Compute Month-1 (M+1) user retention per monthly signup cohort from `signups` (`user_id`, `signup_date`) and `user_events` (`event_id`, `user_id`, `event_date`).\n\n' +
      'Rules:\n' +
      '- Group users into cohorts by `cohort_month = STRFTIME(signup_date, \'%Y-%m\')`.\n' +
      '- A user is retained in M+1 if they have at least one row in `user_events` where `DATE_TRUNC(\'month\', event_date) = DATE_TRUNC(\'month\', signup_date) + INTERVAL \'1 month\'`.\n' +
      '- Each user counts at most once toward `cohort_size` and `retained_m1_users`.\n' +
      '- Return `cohort_month`, `cohort_size`, `retained_m1_users`, and `retention_m1_pct` (`ROUND(retained_m1_users * 100.0 / cohort_size, 2)`).\n' +
      '- Order by `cohort_month ASC`.',
    orderMatters: true,
    hint: 'Compute a boolean/integer retained_m1 flag per user via EXISTS (or a distinct (user_id, event_month) CTE), then aggregate by cohort_month.',
    solutionSql: `WITH user_cohort AS (
  SELECT
    s.user_id,
    STRFTIME(s.signup_date, '%Y-%m') AS cohort_month,
    CASE
      WHEN EXISTS (
        SELECT 1
        FROM user_events e
        WHERE e.user_id = s.user_id
          AND DATE_TRUNC('month', e.event_date) = DATE_TRUNC('month', s.signup_date) + INTERVAL '1 month'
      ) THEN 1
      ELSE 0
    END AS retained_m1
  FROM signups s
)
SELECT
  cohort_month,
  COUNT(*) AS cohort_size,
  SUM(retained_m1) AS retained_m1_users,
  ROUND(CAST(SUM(retained_m1) AS DOUBLE) * 100.0 / COUNT(*), 2) AS retention_m1_pct
FROM user_cohort
GROUP BY cohort_month
ORDER BY cohort_month ASC;`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'signups',
            columns: [
              { name: 'user_id', type: 'INT' },
              { name: 'signup_date', type: 'DATE' },
            ],
            rows: [
              [1, '2025-01-05'],
              [2, '2025-01-20'],
              [3, '2025-01-28'],
              [4, '2025-02-02'],
              [5, '2025-02-14'],
            ],
          },
          {
            name: 'user_events',
            columns: [
              { name: 'event_id', type: 'INT' },
              { name: 'user_id', type: 'INT' },
              { name: 'event_date', type: 'DATE' },
            ],
            rows: [
              [10, 1, '2025-02-01'],
              [11, 1, '2025-02-18'],
              [12, 2, '2025-03-05'],
              [13, 3, '2025-01-30'],
              [14, 4, '2025-03-10'],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'signups',
            columns: [
              { name: 'user_id', type: 'INT' },
              { name: 'signup_date', type: 'DATE' },
            ],
            rows: [
              [10, '2025-03-15'],
              [11, '2025-03-29'],
              [12, '2025-04-01'],
            ],
          },
          {
            name: 'user_events',
            columns: [
              { name: 'event_id', type: 'INT' },
              { name: 'user_id', type: 'INT' },
              { name: 'event_date', type: 'DATE' },
            ],
            rows: [
              [100, 10, '2025-05-01'],
              [101, 11, '2025-03-31'],
              [102, 12, '2025-05-02'],
              [103, 12, '2025-05-19'],
            ],
          },
        ],
      },
    ],
  },

  {
    id: 'sql-ct3-supplier-all-categories',
    title: 'Suppliers Covering All Active Categories',
    difficulty: 'Medium',
    category: 'CTEs & Subqueries',
    topic: 'Relational Division',
    description:
      'Find suppliers that supply every active product category from `categories` (`category_id`, `category_name`, `is_active`) and `supplier_catalog` (`supplier_id`, `supplier_name`, `category_id`).\n\n' +
      'Rules:\n' +
      '- Only categories with `is_active = TRUE` are required (assuming at least one active category exists).\n' +
      '- `supplier_catalog` may contain duplicate `(supplier_id, category_id)` rows or inactive category IDs.\n' +
      '- Return `supplier_id`, `supplier_name`, `active_categories_covered` (distinct active categories), and `total_categories_covered` (distinct active + inactive categories).\n' +
      '- Order by `supplier_id ASC`.',
    orderMatters: true,
    hint: 'Compare COUNT(DISTINCT active category_id) per supplier against the total count of active categories in a CTE.',
    solutionSql: `WITH active_cats AS (
  SELECT category_id
  FROM categories
  WHERE is_active = TRUE
),
active_total AS (
  SELECT COUNT(*) AS req_cnt
  FROM active_cats
),
supplier_cov AS (
  SELECT
    sc.supplier_id,
    sc.supplier_name,
    COUNT(DISTINCT CASE WHEN ac.category_id IS NOT NULL THEN sc.category_id END) AS active_categories_covered,
    COUNT(DISTINCT sc.category_id) AS total_categories_covered
  FROM supplier_catalog sc
  LEFT JOIN active_cats ac
    ON ac.category_id = sc.category_id
  GROUP BY sc.supplier_id, sc.supplier_name
)
SELECT
  s.supplier_id,
  s.supplier_name,
  s.active_categories_covered,
  s.total_categories_covered
FROM supplier_cov s
CROSS JOIN active_total t
WHERE t.req_cnt > 0
  AND s.active_categories_covered = t.req_cnt
ORDER BY s.supplier_id ASC;`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'categories',
            columns: [
              { name: 'category_id', type: 'INT' },
              { name: 'category_name', type: 'VARCHAR' },
              { name: 'is_active', type: 'BOOLEAN' },
            ],
            rows: [
              [1, 'Compute', true],
              [2, 'Storage', true],
              [3, 'Legacy Tape', false],
            ],
          },
          {
            name: 'supplier_catalog',
            columns: [
              { name: 'supplier_id', type: 'INT' },
              { name: 'supplier_name', type: 'VARCHAR' },
              { name: 'category_id', type: 'INT' },
            ],
            rows: [
              [10, 'Apex', 1],
              [10, 'Apex', 2],
              [10, 'Apex', 3],
              [11, 'Bolt', 1],
              [11, 'Bolt', 1],
              [12, 'Core', 1],
              [12, 'Core', 2],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'categories',
            columns: [
              { name: 'category_id', type: 'INT' },
              { name: 'category_name', type: 'VARCHAR' },
              { name: 'is_active', type: 'BOOLEAN' },
            ],
            rows: [
              [1, 'Net', true],
              [2, 'Sec', true],
              [3, 'Old', false],
            ],
          },
          {
            name: 'supplier_catalog',
            columns: [
              { name: 'supplier_id', type: 'INT' },
              { name: 'supplier_name', type: 'VARCHAR' },
              { name: 'category_id', type: 'INT' },
            ],
            rows: [
              [20, 'Omni', 1],
              [20, 'Omni', 1],
              [20, 'Omni', 3],
              [21, 'Prime', 1],
              [21, 'Prime', 2],
              [21, 'Prime', 2],
            ],
          },
        ],
      },
    ],
  },

  {
    id: 'sql-ct3-net-revenue-after-clawbacks',
    title: 'Sales Rep Quota Attainment After Clawbacks',
    difficulty: 'Medium',
    category: 'CTEs & Subqueries',
    topic: 'Multi-CTE Financial Reconciliation',
    description:
      'Compute net closed-won revenue and quota attainment per sales rep using `reps` (`rep_id`, `rep_name`, `quota`), `deals` (`deal_id`, `rep_id`, `deal_amount`, `stage`), and `clawbacks` (`clawback_id`, `deal_id`, `clawback_amount`).\n\n' +
      'Rules:\n' +
      '- Include all reps, even those with zero closed-won deals (`net_revenue = 0.0`).\n' +
      '- Count only deals with `stage = \'closed_won\'`, subtracting any clawbacks tied to those closed-won deals.\n' +
      '- Pre-aggregate `clawbacks` per `deal_id` so multiple clawbacks on one deal are summed without inflating deal counts or amounts.\n' +
      '- Return `rep_id`, `rep_name`, `quota` (`ROUND(..., 2)`), `net_revenue` (`ROUND(..., 2)`), and `attainment_pct` (`ROUND(net_revenue * 100.0 / NULLIF(quota, 0), 2)`).\n' +
      '- Order by `attainment_pct DESC NULLS LAST, rep_id ASC`.',
    orderMatters: true,
    hint: 'Aggregate clawbacks by deal_id in one CTE, compute net deal revenue per rep for closed_won deals in a second CTE, then LEFT JOIN from reps.',
    solutionSql: `WITH deal_clawbacks AS (
  SELECT
    deal_id,
    CAST(SUM(clawback_amount) AS DOUBLE) AS total_clawback
  FROM clawbacks
  GROUP BY deal_id
),
rep_won AS (
  SELECT
    d.rep_id,
    CAST(SUM(d.deal_amount - COALESCE(dc.total_clawback, 0.0)) AS DOUBLE) AS net_revenue
  FROM deals d
  LEFT JOIN deal_clawbacks dc
    ON dc.deal_id = d.deal_id
  WHERE d.stage = 'closed_won'
  GROUP BY d.rep_id
)
SELECT
  r.rep_id,
  r.rep_name,
  ROUND(CAST(r.quota AS DOUBLE), 2) AS quota,
  ROUND(COALESCE(rw.net_revenue, 0.0), 2) AS net_revenue,
  ROUND(
    COALESCE(rw.net_revenue, 0.0) * 100.0 / NULLIF(CAST(r.quota AS DOUBLE), 0.0),
    2
  ) AS attainment_pct
FROM reps r
LEFT JOIN rep_won rw
  ON rw.rep_id = r.rep_id
ORDER BY attainment_pct DESC NULLS LAST, r.rep_id ASC;`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'reps',
            columns: [
              { name: 'rep_id', type: 'INT' },
              { name: 'rep_name', type: 'VARCHAR' },
              { name: 'quota', type: 'DOUBLE' },
            ],
            rows: [
              [1, 'Elena', 1000.0],
              [2, 'Marcus', 800.0],
              [3, 'Sonia', 500.0],
            ],
          },
          {
            name: 'deals',
            columns: [
              { name: 'deal_id', type: 'INT' },
              { name: 'rep_id', type: 'INT' },
              { name: 'deal_amount', type: 'DOUBLE' },
              { name: 'stage', type: 'VARCHAR' },
            ],
            rows: [
              [10, 1, 700.0, 'closed_won'],
              [11, 1, 600.0, 'closed_won'],
              [12, 2, 900.0, 'closed_won'],
              [13, 2, 400.0, 'lost'],
              [14, 3, 300.0, 'pipeline'],
            ],
          },
          {
            name: 'clawbacks',
            columns: [
              { name: 'clawback_id', type: 'INT' },
              { name: 'deal_id', type: 'INT' },
              { name: 'clawback_amount', type: 'DOUBLE' },
            ],
            rows: [
              [100, 10, 50.0],
              [101, 10, 50.0],
              [102, 13, 400.0],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'reps',
            columns: [
              { name: 'rep_id', type: 'INT' },
              { name: 'rep_name', type: 'VARCHAR' },
              { name: 'quota', type: 'DOUBLE' },
            ],
            rows: [
              [10, 'Zoe', 0.0],
              [11, 'Ian', 400.0],
              [12, 'Kai', 400.0],
            ],
          },
          {
            name: 'deals',
            columns: [
              { name: 'deal_id', type: 'INT' },
              { name: 'rep_id', type: 'INT' },
              { name: 'deal_amount', type: 'DOUBLE' },
              { name: 'stage', type: 'VARCHAR' },
            ],
            rows: [
              [20, 10, 200.0, 'closed_won'],
              [21, 11, 200.0, 'closed_won'],
              [22, 12, 250.0, 'closed_won'],
            ],
          },
          {
            name: 'clawbacks',
            columns: [
              { name: 'clawback_id', type: 'INT' },
              { name: 'deal_id', type: 'INT' },
              { name: 'clawback_amount', type: 'DOUBLE' },
            ],
            rows: [
              [200, 22, 50.0],
            ],
          },
        ],
      },
    ],
  },

  {
    id: 'sql-ct3-recursive-bom-cost',
    title: 'Recursive Bill of Materials Unit Cost',
    difficulty: 'Hard',
    category: 'CTEs & Subqueries',
    topic: 'WITH RECURSIVE DAG Expansion',
    description:
      'Calculate the rolled-up unit cost and distinct leaf component count for every finished good using `items` (`item_id`, `item_name`, `is_finished_good`, `leaf_unit_cost`) and `bom_edges` (`parent_id`, `child_id`, `qty`).\n\n' +
      'Rules:\n' +
      '- Start from every item with `is_finished_good = TRUE` and recursively expand child edges, multiplying `qty` along each path.\n' +
      '- Leaf components are items that have NO outgoing edges in `bom_edges` (and carry `leaf_unit_cost`).\n' +
      '- If the same leaf component is reached via multiple sub-assemblies (diamond DAG), sum all expanded path quantities for cost, and count distinct leaf `item_id`s for `leaf_component_count`.\n' +
      '- Finished goods with zero BOM edges should still appear with `total_bom_cost = 0.0` and `leaf_component_count = 0`.\n' +
      '- Return `item_id`, `item_name`, `total_bom_cost` (`ROUND(..., 2)`), `leaf_component_count`.\n' +
      '- Order by `total_bom_cost DESC, item_id ASC`.',
    orderMatters: true,
    hint: 'Use WITH RECURSIVE starting at finished goods (path_qty = 1.0), join bom_edges recursively multiplying qty, filter to nodes with no children in bom_edges, and LEFT JOIN back to finished goods.',
    solutionSql: `WITH RECURSIVE bom_paths AS (
  SELECT
    i.item_id AS root_id,
    i.item_id AS node_id,
    CAST(1.0 AS DOUBLE) AS path_qty
  FROM items i
  WHERE i.is_finished_good = TRUE
  UNION ALL
  SELECT
    bp.root_id,
    e.child_id AS node_id,
    bp.path_qty * CAST(e.qty AS DOUBLE) AS path_qty
  FROM bom_paths bp
  JOIN bom_edges e
    ON e.parent_id = bp.node_id
),
leaf_usage AS (
  SELECT
    bp.root_id,
    bp.node_id AS leaf_id,
    bp.path_qty * CAST(COALESCE(i.leaf_unit_cost, 0.0) AS DOUBLE) AS ext_cost
  FROM bom_paths bp
  JOIN items i
    ON i.item_id = bp.node_id
  WHERE bp.node_id <> bp.root_id
    AND NOT EXISTS (
      SELECT 1
      FROM bom_edges e2
      WHERE e2.parent_id = bp.node_id
    )
)
SELECT
  fg.item_id,
  fg.item_name,
  ROUND(COALESCE(SUM(lu.ext_cost), 0.0), 2) AS total_bom_cost,
  COUNT(DISTINCT lu.leaf_id) AS leaf_component_count
FROM items fg
LEFT JOIN leaf_usage lu
  ON lu.root_id = fg.item_id
WHERE fg.is_finished_good = TRUE
GROUP BY fg.item_id, fg.item_name
ORDER BY total_bom_cost DESC, fg.item_id ASC;`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'items',
            columns: [
              { name: 'item_id', type: 'INT' },
              { name: 'item_name', type: 'VARCHAR' },
              { name: 'is_finished_good', type: 'BOOLEAN' },
              { name: 'leaf_unit_cost', type: 'DOUBLE' },
            ],
            rows: [
              [1, 'Drone Pro', true, null],
              [2, 'Frame Kit', false, null],
              [3, 'Motor Pack', false, null],
              [4, 'Screw', false, 0.5],
              [5, 'Carbon Rod', false, 10.0],
              [6, 'Copper Coil', false, 6.0],
            ],
          },
          {
            name: 'bom_edges',
            columns: [
              { name: 'parent_id', type: 'INT' },
              { name: 'child_id', type: 'INT' },
              { name: 'qty', type: 'INT' },
            ],
            rows: [
              [1, 2, 1],
              [1, 3, 4],
              [2, 5, 2],
              [2, 4, 8],
              [3, 6, 1],
              [3, 4, 2],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'items',
            columns: [
              { name: 'item_id', type: 'INT' },
              { name: 'item_name', type: 'VARCHAR' },
              { name: 'is_finished_good', type: 'BOOLEAN' },
              { name: 'leaf_unit_cost', type: 'DOUBLE' },
            ],
            rows: [
              [10, 'Empty Kit', true, null],
              [11, 'Mini Sensor', true, null],
              [12, 'Sub Board', false, null],
              [13, 'Chip', false, 12.5],
              [14, 'Pin', false, 1.0],
            ],
          },
          {
            name: 'bom_edges',
            columns: [
              { name: 'parent_id', type: 'INT' },
              { name: 'child_id', type: 'INT' },
              { name: 'qty', type: 'INT' },
            ],
            rows: [
              [11, 12, 2],
              [11, 14, 4],
              [12, 13, 1],
              [12, 14, 3],
            ],
          },
        ],
      },
    ],
  },

  {
    id: 'sql-ct3-second-degree-recommendations',
    title: 'Top 2-Hop Creator Recommendation per User',
    difficulty: 'Hard',
    category: 'CTEs & Subqueries',
    topic: '2-Hop Graph Exclusion Subquery',
    description:
      'Recommend one new account to follow for each user based on 2-hop mutual endorsements in `follows` (`follower_id`, `followee_id`).\n\n' +
      'Rules:\n' +
      '- Consider every distinct `user_id` who follows at least one account.\n' +
      '- A candidate `target_id` is eligible for `user_id` if:\n' +
      '  - `target_id <> user_id`\n' +
      '  - `user_id` does NOT already follow `target_id`\n' +
      '  - At least 2 distinct accounts followed by `user_id` follow `target_id` (`mutual_endorsements >= 2`).\n' +
      '- For each `user_id` with at least one eligible candidate, pick the single top `recommended_target_id` with the highest `mutual_endorsements` (break ties by `target_id ASC`).\n' +
      '- Return `user_id`, `recommended_target_id`, `mutual_endorsements`.\n' +
      '- Order by `user_id ASC`.',
    orderMatters: true,
    hint: 'Self-join follows on f1.followee_id = f2.follower_id, exclude self and existing follows via NOT EXISTS, count distinct f1.followee_id >= 2, then pick top 1 per user.',
    solutionSql: `WITH two_hop AS (
  SELECT
    f1.follower_id AS user_id,
    f2.followee_id AS target_id,
    COUNT(DISTINCT f1.followee_id) AS mutual_endorsements
  FROM follows f1
  JOIN follows f2
    ON f2.follower_id = f1.followee_id
  WHERE f2.followee_id <> f1.follower_id
    AND NOT EXISTS (
      SELECT 1
      FROM follows existing
      WHERE existing.follower_id = f1.follower_id
        AND existing.followee_id = f2.followee_id
    )
  GROUP BY f1.follower_id, f2.followee_id
  HAVING COUNT(DISTINCT f1.followee_id) >= 2
),
ranked AS (
  SELECT
    user_id,
    target_id AS recommended_target_id,
    mutual_endorsements,
    ROW_NUMBER() OVER (
      PARTITION BY user_id
      ORDER BY mutual_endorsements DESC, target_id ASC
    ) AS rn
  FROM two_hop
)
SELECT
  user_id,
  recommended_target_id,
  mutual_endorsements
FROM ranked
WHERE rn = 1
ORDER BY user_id ASC;`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'follows',
            columns: [
              { name: 'follower_id', type: 'INT' },
              { name: 'followee_id', type: 'INT' },
            ],
            rows: [
              [1, 2],
              [1, 3],
              [2, 4],
              [3, 4],
              [2, 5],
              [3, 5],
              [1, 4],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'follows',
            columns: [
              { name: 'follower_id', type: 'INT' },
              { name: 'followee_id', type: 'INT' },
            ],
            rows: [
              [10, 20],
              [10, 30],
              [20, 10],
              [30, 10],
              [20, 50],
              [30, 50],
              [20, 40],
              [30, 40],
            ],
          },
        ],
      },
    ],
  },

  {
    id: 'sql-ct3-q1-segment-q2-retention',
    title: 'Q1 Spend Tier vs Q2 Customer & Revenue Retention',
    difficulty: 'Hard',
    category: 'CTEs & Subqueries',
    topic: 'Segmented Cohort Revenue Retention',
    description:
      'Segment Q1 2025 buyers against the Q1 average customer spend and measure their Q2 2025 retention from `quarter_orders` (`order_id`, `customer_id`, `order_date`, `amount`, `status`).\n\n' +
      'Rules:\n' +
      '- Consider only rows with `status = \'completed\'`.\n' +
      '- Define Q1 as `2025-01-01` through `2025-03-31` and Q2 as `2025-04-01` through `2025-06-30`.\n' +
      '- Aggregate Q1 spend per active Q1 customer (`q1_spend`), compute the overall average `q1_spend` across Q1 customers (`q1_avg`), and assign each Q1 customer to:\n' +
      '  - `\'High Spend\'` if `q1_spend > q1_avg`\n' +
      '  - `\'Standard Spend\'` if `q1_spend <= q1_avg`\n' +
      '- Aggregate Q2 spend per customer for Q2 orders (customers who only appear in Q2 are ignored).\n' +
      '- For each non-empty `segment`, return:\n' +
      '  - `segment`\n' +
      '  - `q1_customers`\n' +
      '  - `retained_q2_customers` (Q1 customers with at least 1 completed Q2 order)\n' +
      '  - `customer_retention_pct`: `ROUND(retained_q2_customers * 100.0 / q1_customers, 2)`\n' +
      '  - `q1_total_spend`: `ROUND(SUM(q1_spend), 2)`\n' +
      '  - `q2_retained_spend`: `ROUND(SUM(COALESCE(q2_spend, 0)), 2)`\n' +
      '  - `revenue_retention_pct`: `ROUND(q2_retained_spend * 100.0 / NULLIF(q1_total_spend, 0), 2)`\n' +
      '- Order by `segment ASC`.',
    orderMatters: true,
    hint: 'Build separate Q1 and Q2 customer spend CTEs, compute the scalar Q1 average in a third CTE, segment Q1 customers, and LEFT JOIN Q2 spend before aggregating by segment.',
    solutionSql: `WITH q1_cust AS (
  SELECT
    customer_id,
    CAST(SUM(amount) AS DOUBLE) AS q1_spend
  FROM quarter_orders
  WHERE status = 'completed'
    AND order_date >= DATE '2025-01-01'
    AND order_date <= DATE '2025-03-31'
  GROUP BY customer_id
),
q2_cust AS (
  SELECT
    customer_id,
    CAST(SUM(amount) AS DOUBLE) AS q2_spend
  FROM quarter_orders
  WHERE status = 'completed'
    AND order_date >= DATE '2025-04-01'
    AND order_date <= DATE '2025-06-30'
  GROUP BY customer_id
),
q1_benchmark AS (
  SELECT AVG(q1_spend) AS q1_avg
  FROM q1_cust
),
segmented AS (
  SELECT
    q1.customer_id,
    CASE
      WHEN q1.q1_spend > b.q1_avg THEN 'High Spend'
      ELSE 'Standard Spend'
    END AS segment,
    q1.q1_spend,
    COALESCE(q2.q2_spend, 0.0) AS q2_spend,
    CASE WHEN q2.customer_id IS NOT NULL THEN 1 ELSE 0 END AS is_retained
  FROM q1_cust q1
  CROSS JOIN q1_benchmark b
  LEFT JOIN q2_cust q2
    ON q2.customer_id = q1.customer_id
)
SELECT
  segment,
  COUNT(*) AS q1_customers,
  SUM(is_retained) AS retained_q2_customers,
  ROUND(CAST(SUM(is_retained) AS DOUBLE) * 100.0 / COUNT(*), 2) AS customer_retention_pct,
  ROUND(SUM(q1_spend), 2) AS q1_total_spend,
  ROUND(SUM(q2_spend), 2) AS q2_retained_spend,
  ROUND(SUM(q2_spend) * 100.0 / NULLIF(SUM(q1_spend), 0.0), 2) AS revenue_retention_pct
FROM segmented
GROUP BY segment
ORDER BY segment ASC;`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'quarter_orders',
            columns: [
              { name: 'order_id', type: 'INT' },
              { name: 'customer_id', type: 'INT' },
              { name: 'order_date', type: 'DATE' },
              { name: 'amount', type: 'DOUBLE' },
              { name: 'status', type: 'VARCHAR' },
            ],
            rows: [
              [1, 1, '2025-01-10', 300.0, 'completed'],
              [2, 2, '2025-02-12', 100.0, 'completed'],
              [3, 3, '2025-03-05', 200.0, 'completed'],
              [4, 1, '2025-04-15', 360.0, 'completed'],
              [5, 2, '2025-05-01', 50.0, 'cancelled'],
              [6, 4, '2025-04-20', 500.0, 'completed'],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'quarter_orders',
            columns: [
              { name: 'order_id', type: 'INT' },
              { name: 'customer_id', type: 'INT' },
              { name: 'order_date', type: 'DATE' },
              { name: 'amount', type: 'DOUBLE' },
              { name: 'status', type: 'VARCHAR' },
            ],
            rows: [
              [10, 10, '2025-01-15', 100.0, 'completed'],
              [11, 11, '2025-02-15', 100.0, 'completed'],
              [12, 12, '2025-03-15', 400.0, 'completed'],
              [13, 10, '2025-04-01', 80.0, 'completed'],
              [14, 12, '2025-06-30', 200.0, 'cancelled'],
            ],
          },
        ],
      },
    ],
  },
];
