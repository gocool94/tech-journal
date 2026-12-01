export const SQL_PROBLEMS = [
  // =========================================================================
  // 1. CTEs & Subqueries (5: 2 Easy, 2 Medium, 1 Hard)
  // =========================================================================
  {
    id: 'sql-cte2-first-last-order',
    title: 'First and Last Completed Order per User',
    difficulty: 'Easy',
    category: 'CTEs & Subqueries',
    topic: 'CTEs & Aggregation',
    description: `Given \`users\` (\`user_id\`, \`signup_date\`) and \`orders\` (\`order_id\`, \`user_id\`, \`order_date\`, \`amount\`, \`status\`), use a CTE to filter only orders with \`status = 'completed'\`, then join with \`users\` to summarize every user's purchase history.

Return:
- \`user_id\`
- \`signup_date\`
- \`first_order_date\` (\`DATE\`, \`NULL\` if no completed orders)
- \`last_order_date\` (\`DATE\`, \`NULL\` if no completed orders)
- \`order_count\` (\`0\` if no completed orders)
- \`total_spend\` (\`ROUND(..., 2)\`, \`0.0\` if no completed orders)

Order by \`user_id ASC\`.`,
    orderMatters: true,
    hint: 'Filter completed orders and aggregate by user_id in a CTE, then LEFT JOIN it onto users with COALESCE for counts and spend.',
    solutionSql: `WITH completed_summary AS (
  SELECT
    user_id,
    MIN(order_date) AS first_order_date,
    MAX(order_date) AS last_order_date,
    COUNT(*) AS order_count,
    ROUND(SUM(amount), 2) AS total_spend
  FROM orders
  WHERE status = 'completed'
  GROUP BY user_id
)
SELECT
  u.user_id,
  u.signup_date,
  c.first_order_date,
  c.last_order_date,
  COALESCE(c.order_count, 0) AS order_count,
  COALESCE(c.total_spend, 0.0) AS total_spend
FROM users u
LEFT JOIN completed_summary c ON u.user_id = c.user_id
ORDER BY u.user_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'users',
            columns: [
              { name: 'user_id', type: 'INT' },
              { name: 'signup_date', type: 'DATE' },
            ],
            rows: [
              [1, '2025-01-05'],
              [2, '2025-01-12'],
              [3, '2025-02-01'],
              [4, '2025-02-10'],
            ],
          },
          {
            name: 'orders',
            columns: [
              { name: 'order_id', type: 'INT' },
              { name: 'user_id', type: 'INT' },
              { name: 'order_date', type: 'DATE' },
              { name: 'amount', type: 'DOUBLE' },
              { name: 'status', type: 'VARCHAR' },
            ],
            rows: [
              [101, 1, '2025-01-10', 49.99, 'completed'],
              [102, 1, '2025-02-14', 25.505, 'completed'],
              [103, 2, '2025-01-20', 120.0, 'cancelled'],
              [104, 2, '2025-01-25', 85.0, 'completed'],
              [105, 3, '2025-02-03', 60.0, 'cancelled'],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'users',
            columns: [
              { name: 'user_id', type: 'INT' },
              { name: 'signup_date', type: 'DATE' },
            ],
            rows: [
              [10, '2025-01-01'],
              [20, '2025-01-02'],
              [30, '2025-01-03'],
            ],
          },
          {
            name: 'orders',
            columns: [
              { name: 'order_id', type: 'INT' },
              { name: 'user_id', type: 'INT' },
              { name: 'order_date', type: 'DATE' },
              { name: 'amount', type: 'DOUBLE' },
              { name: 'status', type: 'VARCHAR' },
            ],
            rows: [
              [201, 10, '2025-01-01', 10.125, 'completed'],
              [202, 10, '2025-01-01', 20.125, 'completed'],
              [203, 20, '2025-01-05', 99.0, 'refunded'],
            ],
          },
        ],
      },
    ],
  },

  {
    id: 'sql-cte2-inactive-categories',
    title: 'Product Categories With Zero February Sales',
    difficulty: 'Easy',
    category: 'CTEs & Subqueries',
    topic: 'Anti-Join Subqueries',
    description: `Given \`categories\` (\`category_id\`, \`category_name\`), \`products\` (\`product_id\`, \`category_id\`, \`product_name\`), and \`sales\` (\`sale_id\`, \`product_id\`, \`sale_date\`, \`revenue\`), find all categories that recorded **zero sales** during February 2025 (\`2025-02-01\` through \`2025-02-28\` inclusive).

Include categories that only had sales in other months or have no products at all.

Return \`category_id\`, \`category_name\`, ordered by \`category_id ASC\`.`,
    orderMatters: true,
    hint: 'Collect category_ids with at least one sale in February 2025 inside a CTE or NOT EXISTS subquery, then exclude them.',
    solutionSql: `WITH feb_active_categories AS (
  SELECT DISTINCT p.category_id
  FROM sales s
  JOIN products p ON s.product_id = p.product_id
  WHERE s.sale_date >= DATE '2025-02-01'
    AND s.sale_date < DATE '2025-03-01'
)
SELECT
  c.category_id,
  c.category_name
FROM categories c
WHERE c.category_id NOT IN (SELECT category_id FROM feb_active_categories)
ORDER BY c.category_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'categories',
            columns: [
              { name: 'category_id', type: 'INT' },
              { name: 'category_name', type: 'VARCHAR' },
            ],
            rows: [
              [1, 'Electronics'],
              [2, 'Books'],
              [3, 'Home & Garden'],
              [4, 'Sports'],
            ],
          },
          {
            name: 'products',
            columns: [
              { name: 'product_id', type: 'INT' },
              { name: 'category_id', type: 'INT' },
              { name: 'product_name', type: 'VARCHAR' },
            ],
            rows: [
              [10, 1, 'USB-C Hub'],
              [11, 2, 'SQL Handbook'],
              [12, 3, 'Ceramic Planter'],
            ],
          },
          {
            name: 'sales',
            columns: [
              { name: 'sale_id', type: 'INT' },
              { name: 'product_id', type: 'INT' },
              { name: 'sale_date', type: 'DATE' },
              { name: 'revenue', type: 'DOUBLE' },
            ],
            rows: [
              [1001, 10, '2025-02-05', 35.0],
              [1002, 11, '2025-01-31', 42.0],
              [1003, 11, '2025-03-01', 42.0],
              [1004, 12, '2025-02-28', 28.0],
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
            ],
            rows: [
              [1, 'Apparel'],
              [2, 'Toys'],
              [3, 'Office'],
            ],
          },
          {
            name: 'products',
            columns: [
              { name: 'product_id', type: 'INT' },
              { name: 'category_id', type: 'INT' },
              { name: 'product_name', type: 'VARCHAR' },
            ],
            rows: [
              [20, 1, 'Jacket'],
              [21, 2, 'Puzzle'],
            ],
          },
          {
            name: 'sales',
            columns: [
              { name: 'sale_id', type: 'INT' },
              { name: 'product_id', type: 'INT' },
              { name: 'sale_date', type: 'DATE' },
              { name: 'revenue', type: 'DOUBLE' },
            ],
            rows: [
              [2001, 20, '2025-02-01', 80.0],
              [2002, 21, '2024-02-15', 15.0],
            ],
          },
        ],
      },
    ],
  },

  {
    id: 'sql-cte2-above-dept-avg',
    title: 'Stores Outperforming Regional Average Revenue',
    difficulty: 'Medium',
    category: 'CTEs & Subqueries',
    topic: 'Multi-Level CTEs',
    description: `Given \`stores\` (\`store_id\`, \`store_name\`, \`region\`) and \`monthly_sales\` (\`store_id\`, \`sale_month\`, \`revenue\`), compute each store's total revenue across all recorded months (treating stores with no sales rows as \`0.0\`). Then compute the average store total revenue within each \`region\`.

Return stores whose total revenue is **strictly greater** than their region's average store revenue:
- \`store_id\`
- \`store_name\`
- \`region\`
- \`store_revenue\` (\`ROUND(..., 2)\`)
- \`region_avg_revenue\` (\`ROUND(..., 2)\`)

Order by \`region ASC\`, \`store_revenue DESC\`, \`store_id ASC\`.`,
    orderMatters: true,
    hint: 'Use one CTE to sum revenue per store (LEFT JOINing monthly_sales onto stores), and a second CTE to compute AVG(store_revenue) per region.',
    solutionSql: `WITH store_totals AS (
  SELECT
    s.store_id,
    s.store_name,
    s.region,
    COALESCE(SUM(m.revenue), 0.0) AS store_revenue
  FROM stores s
  LEFT JOIN monthly_sales m ON s.store_id = m.store_id
  GROUP BY s.store_id, s.store_name, s.region
),
regional_avgs AS (
  SELECT
    region,
    AVG(store_revenue) AS region_avg_revenue
  FROM store_totals
  GROUP BY region
)
SELECT
  st.store_id,
  st.store_name,
  st.region,
  ROUND(st.store_revenue, 2) AS store_revenue,
  ROUND(ra.region_avg_revenue, 2) AS region_avg_revenue
FROM store_totals st
JOIN regional_avgs ra ON st.region = ra.region
WHERE st.store_revenue > ra.region_avg_revenue
ORDER BY st.region ASC, store_revenue DESC, st.store_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'stores',
            columns: [
              { name: 'store_id', type: 'INT' },
              { name: 'store_name', type: 'VARCHAR' },
              { name: 'region', type: 'VARCHAR' },
            ],
            rows: [
              [1, 'Downtown', 'East'],
              [2, 'Harbor', 'East'],
              [3, 'Midtown', 'East'],
              [4, 'Lakeside', 'West'],
              [5, 'Valley', 'West'],
            ],
          },
          {
            name: 'monthly_sales',
            columns: [
              { name: 'store_id', type: 'INT' },
              { name: 'sale_month', type: 'VARCHAR' },
              { name: 'revenue', type: 'DOUBLE' },
            ],
            rows: [
              [1, '2025-01', 1200.0],
              [1, '2025-02', 1300.0],
              [2, '2025-01', 900.0],
              [3, '2025-01', 1800.0],
              [3, '2025-02', 1200.0],
              [4, '2025-01', 2000.0],
              [5, '2025-01', 1000.0],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'stores',
            columns: [
              { name: 'store_id', type: 'INT' },
              { name: 'store_name', type: 'VARCHAR' },
              { name: 'region', type: 'VARCHAR' },
            ],
            rows: [
              [10, 'Alpha', 'North'],
              [11, 'Beta', 'North'],
              [12, 'Gamma', 'North'],
              [13, 'Solo', 'South'],
            ],
          },
          {
            name: 'monthly_sales',
            columns: [
              { name: 'store_id', type: 'INT' },
              { name: 'sale_month', type: 'VARCHAR' },
              { name: 'revenue', type: 'DOUBLE' },
            ],
            rows: [
              [10, '2025-01', 500.0],
              [11, '2025-01', 500.0],
              [13, '2025-01', 400.0],
            ],
          },
        ],
      },
    ],
  },

  {
    id: 'sql-cte2-repeat-buyer-ratio',
    title: 'Monthly Repeat Buyer Rate',
    difficulty: 'Medium',
    category: 'CTEs & Subqueries',
    topic: 'Cohort & CTE Metrics',
    description: `Given \`orders\` (\`order_id\`, \`customer_id\`, \`order_date\`, \`status\`), consider only orders with \`status = 'completed'\`.

For each calendar month \`order_month\` (\`'YYYY-MM'\`) that has at least one completed order, count:
- \`active_customers\`: distinct customers with a completed order in \`order_month\`
- \`repeat_customers\`: distinct customers active in \`order_month\` whose **first-ever** completed order occurred in a strictly earlier calendar month than \`order_month\`
- \`repeat_rate_pct\`: \`ROUND(repeat_customers * 100.0 / active_customers, 2)\`

Order by \`order_month ASC\`.`,
    orderMatters: true,
    hint: 'Compute each customer’s first_month = STRFTIME(MIN(order_date), \'%Y-%m\') in a CTE over completed orders, then join back to monthly distinct customer activity.',
    solutionSql: `WITH completed AS (
  SELECT
    customer_id,
    STRFTIME(order_date, '%Y-%m') AS order_month
  FROM orders
  WHERE status = 'completed'
),
customer_first AS (
  SELECT
    customer_id,
    MIN(order_month) AS first_month
  FROM completed
  GROUP BY customer_id
),
monthly_customers AS (
  SELECT DISTINCT
    c.order_month,
    c.customer_id,
    cf.first_month
  FROM completed c
  JOIN customer_first cf ON c.customer_id = cf.customer_id
)
SELECT
  order_month,
  COUNT(*) AS active_customers,
  COUNT(*) FILTER (WHERE first_month < order_month) AS repeat_customers,
  ROUND(COUNT(*) FILTER (WHERE first_month < order_month) * 100.0 / COUNT(*), 2) AS repeat_rate_pct
FROM monthly_customers
GROUP BY order_month
ORDER BY order_month ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'orders',
            columns: [
              { name: 'order_id', type: 'INT' },
              { name: 'customer_id', type: 'INT' },
              { name: 'order_date', type: 'DATE' },
              { name: 'status', type: 'VARCHAR' },
            ],
            rows: [
              [1, 10, '2025-01-05', 'completed'],
              [2, 11, '2025-01-12', 'completed'],
              [3, 10, '2025-01-20', 'completed'],
              [4, 10, '2025-02-02', 'completed'],
              [5, 12, '2025-02-10', 'completed'],
              [6, 11, '2025-02-15', 'cancelled'],
              [7, 11, '2025-03-01', 'completed'],
              [8, 12, '2025-03-08', 'completed'],
              [9, 13, '2025-03-14', 'completed'],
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
              { name: 'customer_id', type: 'INT' },
              { name: 'order_date', type: 'DATE' },
              { name: 'status', type: 'VARCHAR' },
            ],
            rows: [
              [101, 1, '2025-01-03', 'cancelled'],
              [102, 1, '2025-02-04', 'completed'],
              [103, 1, '2025-02-19', 'completed'],
              [104, 2, '2025-02-20', 'completed'],
              [105, 1, '2025-03-02', 'completed'],
              [106, 2, '2025-03-05', 'completed'],
            ],
          },
        ],
      },
    ],
  },

  {
    id: 'sql-cte2-plan-tier-upgrades',
    title: 'Net Subscription Tier Upgrades',
    difficulty: 'Hard',
    category: 'CTEs & Subqueries',
    topic: 'Sequential CTEs',
    description: `Given \`subscription_events\` (\`event_id\`, \`account_id\`, \`plan_tier\`, \`changed_at\` as ISO \`'YYYY-MM-DD HH:MM:SS'\`), plan tiers have the hierarchy:
\`'free' (1) < 'starter' (2) < 'pro' (3) < 'enterprise' (4)\`.

Order each account's events chronologically by \`CAST(changed_at AS TIMESTAMP) ASC, event_id ASC\`.
Return accounts whose **current (latest)** tier rank is **strictly higher** than their **initial (earliest)** tier rank, along with:
- \`account_id\`
- \`initial_tier\`
- \`current_tier\`
- \`upgrade_count\`: number of transitions for that account where \`current_event_rank > previous_event_rank\`

Order by \`upgrade_count DESC\`, \`account_id ASC\`.`,
    orderMatters: true,
    hint: 'Map plan_tier to an integer rank in a CTE, compute LAG(tier_rank), FIRST_VALUE(plan_tier), and LAST_VALUE/ROW_NUMBER in a second CTE, then aggregate per account.',
    solutionSql: `WITH ranked_events AS (
  SELECT
    event_id,
    account_id,
    plan_tier,
    CASE plan_tier
      WHEN 'free' THEN 1
      WHEN 'starter' THEN 2
      WHEN 'pro' THEN 3
      WHEN 'enterprise' THEN 4
    END AS tier_rank,
    CAST(changed_at AS TIMESTAMP) AS changed_ts
  FROM subscription_events
),
sequenced AS (
  SELECT
    account_id,
    plan_tier,
    tier_rank,
    LAG(tier_rank) OVER (PARTITION BY account_id ORDER BY changed_ts ASC, event_id ASC) AS prev_rank,
    ROW_NUMBER() OVER (PARTITION BY account_id ORDER BY changed_ts ASC, event_id ASC) AS rn_asc,
    ROW_NUMBER() OVER (PARTITION BY account_id ORDER BY changed_ts DESC, event_id DESC) AS rn_desc
  FROM ranked_events
),
account_summary AS (
  SELECT
    account_id,
    MAX(CASE WHEN rn_asc = 1 THEN plan_tier END) AS initial_tier,
    MAX(CASE WHEN rn_asc = 1 THEN tier_rank END) AS initial_rank,
    MAX(CASE WHEN rn_desc = 1 THEN plan_tier END) AS current_tier,
    MAX(CASE WHEN rn_desc = 1 THEN tier_rank END) AS current_rank,
    COUNT(*) FILTER (WHERE prev_rank IS NOT NULL AND tier_rank > prev_rank) AS upgrade_count
  FROM sequenced
  GROUP BY account_id
)
SELECT
  account_id,
  initial_tier,
  current_tier,
  upgrade_count
FROM account_summary
WHERE current_rank > initial_rank
ORDER BY upgrade_count DESC, account_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'subscription_events',
            columns: [
              { name: 'event_id', type: 'INT' },
              { name: 'account_id', type: 'INT' },
              { name: 'plan_tier', type: 'VARCHAR' },
              { name: 'changed_at', type: 'VARCHAR' },
            ],
            rows: [
              [1, 100, 'free', '2025-01-01 09:00:00'],
              [2, 100, 'starter', '2025-01-15 10:00:00'],
              [3, 100, 'pro', '2025-02-01 12:00:00'],
              [4, 101, 'starter', '2025-01-02 08:00:00'],
              [5, 101, 'enterprise', '2025-02-10 14:00:00'],
              [6, 102, 'pro', '2025-01-05 11:00:00'],
              [7, 102, 'starter', '2025-02-05 11:00:00'],
              [8, 103, 'free', '2025-01-10 09:00:00'],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'subscription_events',
            columns: [
              { name: 'event_id', type: 'INT' },
              { name: 'account_id', type: 'INT' },
              { name: 'plan_tier', type: 'VARCHAR' },
              { name: 'changed_at', type: 'VARCHAR' },
            ],
            rows: [
              [10, 200, 'pro', '2025-01-01 10:00:00'],
              [11, 200, 'free', '2025-01-05 10:00:00'],
              [12, 200, 'pro', '2025-01-10 10:00:00'],
              [13, 201, 'free', '2025-01-01 10:00:00'],
              [14, 201, 'starter', '2025-01-01 10:00:00'],
              [15, 201, 'starter', '2025-01-03 10:00:00'],
              [16, 201, 'enterprise', '2025-01-04 10:00:00'],
            ],
          },
        ],
      },
    ],
  },

  // =========================================================================
  // 2. Data Cleaning & ETL SQL (10: 4 Easy, 4 Medium, 2 Hard)
  // =========================================================================
  {
    id: 'sql-etl-standardize-emails',
    title: 'Standardize CRM Contact Emails',
    difficulty: 'Easy',
    category: 'Data Cleaning & ETL SQL',
    topic: 'String Normalization',
    description: `Clean the \`raw_contacts\` table (\`contact_id\`, \`full_name\`, \`email\`) for downstream CRM ingestion:
- Trim leading and trailing whitespace from \`full_name\` as \`clean_name\`.
- Trim whitespace and convert \`email\` to lowercase as \`clean_email\`.
- Exclude rows where \`email\` is \`NULL\`, empty after trimming, or does not contain \`'@'\`.

Return \`contact_id\`, \`clean_name\`, \`clean_email\`, ordered by \`contact_id ASC\`.`,
    orderMatters: true,
    hint: 'Use TRIM() and LOWER(), and filter with email IS NOT NULL AND TRIM(email) LIKE \'%@%\'.',
    solutionSql: `SELECT
  contact_id,
  TRIM(full_name) AS clean_name,
  LOWER(TRIM(email)) AS clean_email
FROM raw_contacts
WHERE email IS NOT NULL
  AND LENGTH(TRIM(email)) > 0
  AND CONTAINS(TRIM(email), '@')
ORDER BY contact_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'raw_contacts',
            columns: [
              { name: 'contact_id', type: 'INT' },
              { name: 'full_name', type: 'VARCHAR' },
              { name: 'email', type: 'VARCHAR' },
            ],
            rows: [
              [1, '  Alice Vance ', '  ALICE@Example.COM  '],
              [2, 'Bob Lee', 'bob.lee@company.org'],
              [3, 'Cara Diaz', '   '],
              [4, 'Dan Wu', 'dan_wu_invalid'],
              [5, 'Eva Roy', null],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'raw_contacts',
            columns: [
              { name: 'contact_id', type: 'INT' },
              { name: 'full_name', type: 'VARCHAR' },
              { name: 'email', type: 'VARCHAR' },
            ],
            rows: [
              [10, '  Zed  ', 'Zed+Test@Sub.Domain.IO'],
              [11, 'No Email', ''],
              [12, 'At Only', 'no_at_symbol.com'],
            ],
          },
        ],
      },
    ],
  },

  {
    id: 'sql-etl-coalesce-backfill',
    title: 'Backfill Missing Order Discounts & Countries',
    difficulty: 'Easy',
    category: 'Data Cleaning & ETL SQL',
    topic: 'NULL Handling',
    description: `Clean staging order rows in \`stg_orders\` (\`order_id\`, \`gross_amount\`, \`promo_discount\`, \`loyalty_discount\`, \`shipping_country\`, \`billing_country\`):
- \`effective_discount\`: \`ROUND(COALESCE(promo_discount, loyalty_discount, 0.0), 2)\`
- \`shipping_country\`: \`UPPER(TRIM(COALESCE(NULLIF(TRIM(shipping_country), ''), NULLIF(TRIM(billing_country), ''), 'UNKNOWN')))\`
- \`net_amount\`: \`ROUND(GREATEST(gross_amount - COALESCE(promo_discount, loyalty_discount, 0.0), 0.0), 2)\`

Return \`order_id\`, \`effective_discount\`, \`shipping_country\`, \`net_amount\`, ordered by \`order_id ASC\`.`,
    orderMatters: true,
    hint: 'Use COALESCE with NULLIF(TRIM(...), \'\') for blank strings and GREATEST(..., 0.0) to cap net_amount at zero.',
    solutionSql: `SELECT
  order_id,
  ROUND(COALESCE(promo_discount, loyalty_discount, 0.0), 2) AS effective_discount,
  UPPER(TRIM(COALESCE(NULLIF(TRIM(shipping_country), ''), NULLIF(TRIM(billing_country), ''), 'UNKNOWN'))) AS shipping_country,
  ROUND(GREATEST(gross_amount - COALESCE(promo_discount, loyalty_discount, 0.0), 0.0), 2) AS net_amount
FROM stg_orders
ORDER BY order_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'stg_orders',
            columns: [
              { name: 'order_id', type: 'INT' },
              { name: 'gross_amount', type: 'DOUBLE' },
              { name: 'promo_discount', type: 'DOUBLE' },
              { name: 'loyalty_discount', type: 'DOUBLE' },
              { name: 'shipping_country', type: 'VARCHAR' },
              { name: 'billing_country', type: 'VARCHAR' },
            ],
            rows: [
              [1, 100.0, 15.0, 5.0, ' us ', 'CA'],
              [2, 80.0, null, 10.0, null, ' uk'],
              [3, 50.0, null, null, '  ', ''],
              [4, 20.0, 25.0, null, 'DE', 'FR'],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'stg_orders',
            columns: [
              { name: 'order_id', type: 'INT' },
              { name: 'gross_amount', type: 'DOUBLE' },
              { name: 'promo_discount', type: 'DOUBLE' },
              { name: 'loyalty_discount', type: 'DOUBLE' },
              { name: 'shipping_country', type: 'VARCHAR' },
              { name: 'billing_country', type: 'VARCHAR' },
            ],
            rows: [
              [10, 40.0, 0.0, 10.0, '', 'ca'],
              [11, 33.333, null, 3.333, null, null],
            ],
          },
        ],
      },
    ],
  },

  {
    id: 'sql-etl-split-email-domain',
    title: 'Split Full Names and Email Domains',
    difficulty: 'Easy',
    category: 'Data Cleaning & ETL SQL',
    topic: 'String Parsing',
    description: `Given \`user_profiles\` (\`user_id\`, \`full_name\`, \`email\`), parse each record into structured columns:
- \`user_id\`
- \`first_name\`: the first space-delimited word of \`TRIM(full_name)\`
- \`last_name\`: the second space-delimited word of \`TRIM(full_name)\`, or \`NULL\` if \`TRIM(full_name)\` has no space
- \`email_domain\`: lowercase substring after \`'@'\` in \`TRIM(email)\`

Order by \`user_id ASC\`.`,
    orderMatters: true,
    hint: 'SPLIT_PART(TRIM(full_name), \' \', 1) extracts the first name; use NULLIF(SPLIT_PART(..., 2), \'\') for last_name.',
    solutionSql: `SELECT
  user_id,
  SPLIT_PART(TRIM(full_name), ' ', 1) AS first_name,
  NULLIF(SPLIT_PART(TRIM(full_name), ' ', 2), '') AS last_name,
  LOWER(SPLIT_PART(TRIM(email), '@', 2)) AS email_domain
FROM user_profiles
ORDER BY user_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'user_profiles',
            columns: [
              { name: 'user_id', type: 'INT' },
              { name: 'full_name', type: 'VARCHAR' },
              { name: 'email', type: 'VARCHAR' },
            ],
            rows: [
              [1, 'Grace Hopper', 'grace@NAVY.MIL'],
              [2, '  Alan Turing ', 'alan@bletchley.org '],
              [3, 'Cher', 'cher@Music.COM'],
              [4, 'Ada Lovelace', 'ada@analytical.co.uk'],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'user_profiles',
            columns: [
              { name: 'user_id', type: 'INT' },
              { name: 'full_name', type: 'VARCHAR' },
              { name: 'email', type: 'VARCHAR' },
            ],
            rows: [
              [10, '  Maya Lin  ', '  MAYA@STUDIO.ORG'],
              [11, 'Prince', 'prince@paisley.net'],
            ],
          },
        ],
      },
    ],
  },

  {
    id: 'sql-etl-invalid-prices',
    title: 'Filter Corrupted Inventory Records',
    difficulty: 'Easy',
    category: 'Data Cleaning & ETL SQL',
    topic: 'Data Quality Filtering',
    description: `From \`raw_inventory\` (\`item_id\`, \`sku\`, \`unit_price\`, \`stock_qty\`), keep only valid records satisfying ALL of:
1. \`sku\` is not \`NULL\` and not blank after trimming
2. \`unit_price\` is not \`NULL\` and strictly greater than \`0\`
3. \`stock_qty\` is not \`NULL\` and greater than or equal to \`0\`

Return:
- \`item_id\`
- \`sku\`: \`UPPER(TRIM(sku))\`
- \`unit_price\`: \`ROUND(unit_price, 2)\`
- \`stock_qty\`
- \`inventory_value\`: \`ROUND(unit_price * stock_qty, 2)\`

Order by \`item_id ASC\`.`,
    orderMatters: true,
    hint: 'Combine NULL checks, LENGTH(TRIM(sku)) > 0, unit_price > 0, and stock_qty >= 0 in the WHERE clause.',
    solutionSql: `SELECT
  item_id,
  UPPER(TRIM(sku)) AS sku,
  ROUND(unit_price, 2) AS unit_price,
  stock_qty,
  ROUND(unit_price * stock_qty, 2) AS inventory_value
FROM raw_inventory
WHERE sku IS NOT NULL
  AND LENGTH(TRIM(sku)) > 0
  AND unit_price IS NOT NULL
  AND unit_price > 0
  AND stock_qty IS NOT NULL
  AND stock_qty >= 0
ORDER BY item_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'raw_inventory',
            columns: [
              { name: 'item_id', type: 'INT' },
              { name: 'sku', type: 'VARCHAR' },
              { name: 'unit_price', type: 'DOUBLE' },
              { name: 'stock_qty', type: 'INT' },
            ],
            rows: [
              [1, ' sku-100 ', 19.99, 5],
              [2, 'sku-101', -10.0, 4],
              [3, 'sku-102', 0.0, 10],
              [4, '  ', 25.0, 2],
              [5, 'sku-104', 12.5, 0],
              [6, 'sku-105', 30.0, -3],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'raw_inventory',
            columns: [
              { name: 'item_id', type: 'INT' },
              { name: 'sku', type: 'VARCHAR' },
              { name: 'unit_price', type: 'DOUBLE' },
              { name: 'stock_qty', type: 'INT' },
            ],
            rows: [
              [10, null, 15.0, 3],
              [11, 'abc-1', null, 3],
              [12, 'abc-2', 15.0, null],
              [13, 'abc-3', 0.015, 100],
            ],
          },
        ],
      },
    ],
  },

  {
    id: 'sql-etl-dedup-latest',
    title: 'Deduplicate CDC Customer Stream',
    difficulty: 'Medium',
    category: 'Data Cleaning & ETL SQL',
    topic: 'CDC Deduplication',
    description: `A Change Data Capture feed \`cdc_customers\` (\`seq_num\`, \`customer_id\`, \`email\`, \`plan\`, \`op_type\`, \`updated_at\` as \`'YYYY-MM-DD HH:MM:SS'\`) emits \`'INSERT'\`, \`'UPDATE'\`, and \`'DELETE'\` events.

Keep only the **latest** event per \`customer_id\` ordered by \`CAST(updated_at AS TIMESTAMP) DESC, seq_num DESC\`. Exclude customers whose latest event is \`op_type = 'DELETE'\`.

Return \`customer_id\`, \`email\`, \`plan\`, \`updated_at\`, ordered by \`customer_id ASC\`.`,
    orderMatters: true,
    hint: 'Rank each customer’s events with ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY CAST(updated_at AS TIMESTAMP) DESC, seq_num DESC), keep rn = 1, and filter out DELETE.',
    solutionSql: `WITH latest_cdc AS (
  SELECT
    customer_id,
    email,
    plan,
    op_type,
    updated_at,
    ROW_NUMBER() OVER (
      PARTITION BY customer_id
      ORDER BY CAST(updated_at AS TIMESTAMP) DESC, seq_num DESC
    ) AS rn
  FROM cdc_customers
)
SELECT
  customer_id,
  email,
  plan,
  updated_at
FROM latest_cdc
WHERE rn = 1
  AND op_type <> 'DELETE'
ORDER BY customer_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'cdc_customers',
            columns: [
              { name: 'seq_num', type: 'INT' },
              { name: 'customer_id', type: 'INT' },
              { name: 'email', type: 'VARCHAR' },
              { name: 'plan', type: 'VARCHAR' },
              { name: 'op_type', type: 'VARCHAR' },
              { name: 'updated_at', type: 'VARCHAR' },
            ],
            rows: [
              [1, 10, 'a@old.com', 'free', 'INSERT', '2025-02-01 09:00:00'],
              [2, 10, 'a@new.com', 'pro', 'UPDATE', '2025-02-02 10:00:00'],
              [3, 11, 'b@x.com', 'free', 'INSERT', '2025-02-01 09:00:00'],
              [4, 11, 'b@x.com', 'free', 'DELETE', '2025-02-03 11:00:00'],
              [5, 12, 'c@x.com', 'starter', 'INSERT', '2025-02-04 08:30:00'],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'cdc_customers',
            columns: [
              { name: 'seq_num', type: 'INT' },
              { name: 'customer_id', type: 'INT' },
              { name: 'email', type: 'VARCHAR' },
              { name: 'plan', type: 'VARCHAR' },
              { name: 'op_type', type: 'VARCHAR' },
              { name: 'updated_at', type: 'VARCHAR' },
            ],
            rows: [
              [10, 50, 'x@y.com', 'free', 'INSERT', '2025-02-01 12:00:00'],
              [11, 50, 'x@y.com', 'pro', 'UPDATE', '2025-02-01 12:00:00'],
              [12, 51, 'z@y.com', 'free', 'DELETE', '2025-02-01 12:00:00'],
              [13, 51, 'z@y.com', 'starter', 'INSERT', '2025-02-01 12:00:00'],
            ],
          },
        ],
      },
    ],
  },

  {
    id: 'sql-etl-orphan-foreign-keys',
    title: 'Detect Orphan Order Line Items',
    difficulty: 'Medium',
    category: 'Data Cleaning & ETL SQL',
    topic: 'Referential Integrity',
    description: `In a warehouse without enforced foreign-key constraints, audit \`order_items\` (\`item_id\`, \`order_id\`, \`product_id\`, \`qty\`) against \`orders\` (\`order_id\`, \`customer_id\`) and \`products\` (\`product_id\`, \`sku\`).

Find every line item whose \`order_id\` is missing from \`orders\` (including \`NULL\`) OR whose \`product_id\` is missing from \`products\` (including \`NULL\`).
Label \`failure_reason\` as:
- \`'both_missing'\` if both are missing
- \`'missing_order'\` if only \`order_id\` is missing
- \`'missing_product'\` if only \`product_id\` is missing

Return \`item_id\`, \`order_id\`, \`product_id\`, \`failure_reason\`, ordered by \`item_id ASC\`.`,
    orderMatters: true,
    hint: 'LEFT JOIN order_items to both orders and products, filter where o.order_id IS NULL OR p.product_id IS NULL, and classify with CASE.',
    solutionSql: `SELECT
  oi.item_id,
  oi.order_id,
  oi.product_id,
  CASE
    WHEN o.order_id IS NULL AND p.product_id IS NULL THEN 'both_missing'
    WHEN o.order_id IS NULL THEN 'missing_order'
    ELSE 'missing_product'
  END AS failure_reason
FROM order_items oi
LEFT JOIN orders o ON oi.order_id = o.order_id
LEFT JOIN products p ON oi.product_id = p.product_id
WHERE o.order_id IS NULL OR p.product_id IS NULL
ORDER BY oi.item_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'orders',
            columns: [
              { name: 'order_id', type: 'INT' },
              { name: 'customer_id', type: 'INT' },
            ],
            rows: [
              [100, 1],
              [101, 2],
            ],
          },
          {
            name: 'products',
            columns: [
              { name: 'product_id', type: 'INT' },
              { name: 'sku', type: 'VARCHAR' },
            ],
            rows: [
              [10, 'SKU-A'],
              [11, 'SKU-B'],
            ],
          },
          {
            name: 'order_items',
            columns: [
              { name: 'item_id', type: 'INT' },
              { name: 'order_id', type: 'INT' },
              { name: 'product_id', type: 'INT' },
              { name: 'qty', type: 'INT' },
            ],
            rows: [
              [1, 100, 10, 2],
              [2, 999, 10, 1],
              [3, 101, 888, 3],
              [4, 999, 888, 1],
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
              { name: 'customer_id', type: 'INT' },
            ],
            rows: [[200, 5]],
          },
          {
            name: 'products',
            columns: [
              { name: 'product_id', type: 'INT' },
              { name: 'sku', type: 'VARCHAR' },
            ],
            rows: [[20, 'SKU-Z']],
          },
          {
            name: 'order_items',
            columns: [
              { name: 'item_id', type: 'INT' },
              { name: 'order_id', type: 'INT' },
              { name: 'product_id', type: 'INT' },
              { name: 'qty', type: 'INT' },
            ],
            rows: [
              [10, null, 20, 1],
              [11, 200, null, 1],
              [12, null, null, 2],
              [13, 200, 20, 4],
            ],
          },
        ],
      },
    ],
  },

  {
    id: 'sql-etl-normalize-currency',
    title: 'Parse Messy Currency Strings to USD',
    difficulty: 'Medium',
    category: 'Data Cleaning & ETL SQL',
    topic: 'Regex & Type Casting',
    description: `Given \`raw_transactions\` (\`txn_id\`, \`currency\`, \`amount_str\`) and \`fx_rates\` (\`currency\`, \`usd_rate\`), parse \`amount_str\` by stripping currency symbols, commas, letters, and whitespace (keeping digits, decimal point \`.\`, and minus sign \`-\`), then safely cast to \`DOUBLE\`.

Normalize \`currency\` with \`UPPER(TRIM(currency))\`, join \`fx_rates\`, and exclude rows whose parsed amount is \`NULL\` or \`<= 0\`.

Return:
- \`txn_id\`
- \`currency\` (normalized uppercase)
- \`amount_local\` (\`ROUND(parsed_amount, 2)\`)
- \`amount_usd\` (\`ROUND(parsed_amount * usd_rate, 2)\`)

Order by \`txn_id ASC\`.`,
    orderMatters: true,
    hint: 'Strip unwanted characters with REGEXP_REPLACE(amount_str, \'[^0-9.-]\', \'\', \'g\') and cast safely using TRY_CAST(... AS DOUBLE).',
    solutionSql: `WITH parsed AS (
  SELECT
    txn_id,
    UPPER(TRIM(currency)) AS currency,
    TRY_CAST(NULLIF(REGEXP_REPLACE(COALESCE(amount_str, ''), '[^0-9.-]', '', 'g'), '') AS DOUBLE) AS amount_local
  FROM raw_transactions
)
SELECT
  p.txn_id,
  p.currency,
  ROUND(p.amount_local, 2) AS amount_local,
  ROUND(p.amount_local * f.usd_rate, 2) AS amount_usd
FROM parsed p
JOIN fx_rates f ON p.currency = f.currency
WHERE p.amount_local IS NOT NULL
  AND p.amount_local > 0
ORDER BY p.txn_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'fx_rates',
            columns: [
              { name: 'currency', type: 'VARCHAR' },
              { name: 'usd_rate', type: 'DOUBLE' },
            ],
            rows: [
              ['USD', 1.0],
              ['EUR', 1.1],
              ['GBP', 1.25],
            ],
          },
          {
            name: 'raw_transactions',
            columns: [
              { name: 'txn_id', type: 'INT' },
              { name: 'currency', type: 'VARCHAR' },
              { name: 'amount_str', type: 'VARCHAR' },
            ],
            rows: [
              [1, 'usd', '$1,250.50'],
              [2, ' EUR ', '€100.00'],
              [3, 'GBP', 'GBP 80.40 '],
              [4, 'USD', 'N/A'],
              [5, 'USD', '-25.00'],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'fx_rates',
            columns: [
              { name: 'currency', type: 'VARCHAR' },
              { name: 'usd_rate', type: 'DOUBLE' },
            ],
            rows: [
              ['USD', 1.0],
              ['EUR', 1.08],
            ],
          },
          {
            name: 'raw_transactions',
            columns: [
              { name: 'txn_id', type: 'INT' },
              { name: 'currency', type: 'VARCHAR' },
              { name: 'amount_str', type: 'VARCHAR' },
            ],
            rows: [
              [10, 'usd', '0.00'],
              [11, 'eur', '  2,000.255 '],
              [12, 'usd', null],
              [13, 'usd', 'free'],
            ],
          },
        ],
      },
    ],
  },

  {
    id: 'sql-etl-parse-log-levels',
    title: 'Parse and Aggregate Application Log Lines',
    difficulty: 'Medium',
    category: 'Data Cleaning & ETL SQL',
    topic: 'Log Parsing & Aggregation',
    description: `Given \`app_logs\` (\`log_id\`, \`raw_line\`), valid log lines follow the pattern:
\`[YYYY-MM-DD HH:MM:SS] LEVEL service-name: message\`
(with one or more spaces between tokens). Ignore any \`NULL\` or malformed lines that do not match this structure.

Extract \`log_date\` (\`DATE\`), uppercase \`level\` (\`'INFO'\`, \`'WARN'\`, \`'ERROR'\`), and \`service\` (lowercase \`service-name\`), then aggregate per \`(log_date, service)\`:
- \`log_date\`
- \`service\`
- \`total_logs\`
- \`error_count\`
- \`warn_count\`
- \`info_count\`

Order by \`log_date ASC\`, \`service ASC\`.`,
    orderMatters: true,
    hint: 'Use REGEXP_EXTRACT with capture groups on raw_line to pull the date, level, and service name in one pass.',
    solutionSql: `WITH parsed AS (
  SELECT
    TRY_CAST(REGEXP_EXTRACT(raw_line, '^\\[(\\d{4}-\\d{2}-\\d{2})\\s+\\d{2}:\\d{2}:\\d{2}\\]\\s+(INFO|WARN|ERROR)\\s+([A-Za-z0-9_-]+):', 1) AS DATE) AS log_date,
    UPPER(REGEXP_EXTRACT(raw_line, '^\\[(\\d{4}-\\d{2}-\\d{2})\\s+\\d{2}:\\d{2}:\\d{2}\\]\\s+(INFO|WARN|ERROR)\\s+([A-Za-z0-9_-]+):', 2)) AS level,
    LOWER(REGEXP_EXTRACT(raw_line, '^\\[(\\d{4}-\\d{2}-\\d{2})\\s+\\d{2}:\\d{2}:\\d{2}\\]\\s+(INFO|WARN|ERROR)\\s+([A-Za-z0-9_-]+):', 3)) AS service
  FROM app_logs
  WHERE raw_line IS NOT NULL
)
SELECT
  log_date,
  service,
  COUNT(*) AS total_logs,
  COUNT(*) FILTER (WHERE level = 'ERROR') AS error_count,
  COUNT(*) FILTER (WHERE level = 'WARN') AS warn_count,
  COUNT(*) FILTER (WHERE level = 'INFO') AS info_count
FROM parsed
WHERE log_date IS NOT NULL
GROUP BY log_date, service
ORDER BY log_date ASC, service ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'app_logs',
            columns: [
              { name: 'log_id', type: 'INT' },
              { name: 'raw_line', type: 'VARCHAR' },
            ],
            rows: [
              [1, '[2025-03-01 10:00:01] ERROR auth-service: Token expired'],
              [2, '[2025-03-01 10:01:15] INFO  auth-service: Login succeeded'],
              [3, '[2025-03-01 10:02:00] WARN  billing-api: Retry #1'],
              [4, '[2025-03-01 10:03:00] ERROR auth-service: Invalid signature'],
              [5, 'CORRUPTED LINE WITHOUT HEADER'],
              [6, '[2025-03-02 08:00:00] INFO  billing-api: Invoice settled'],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'app_logs',
            columns: [
              { name: 'log_id', type: 'INT' },
              { name: 'raw_line', type: 'VARCHAR' },
            ],
            rows: [
              [10, null],
              [11, '[2025-03-05 00:00:00] WARN   Gateway-01: High latency'],
              [12, '[2025-03-05 00:01:00] DEBUG Gateway-01: Trace payload'],
              [13, '[2025-03-05 00:02:00] ERROR Gateway-01: Upstream 502'],
            ],
          },
        ],
      },
    ],
  },

  {
    id: 'sql-etl-forward-fill-metrics',
    title: 'Forward-Fill Missing Sensor Readings (LOCF)',
    difficulty: 'Hard',
    category: 'Data Cleaning & ETL SQL',
    topic: 'Gap Filling / LOCF',
    description: `Given \`daily_metrics\` (\`sensor_id\`, \`metric_date\`, \`metric_value\`), some rows have \`NULL\` for \`metric_value\`. Apply **Last Observation Carried Forward (LOCF)** per \`sensor_id\` ordered by \`metric_date ASC\`:
- Each \`NULL\` takes the most recent non-\`NULL\` \`metric_value\` on an earlier \`metric_date\` for the same \`sensor_id\`.
- Leading \`NULL\`s (with no prior non-\`NULL\` reading) remain \`NULL\`.
- Note: \`0.0\` is a valid reading and must NOT be treated as \`NULL\`.

Return \`sensor_id\`, \`metric_date\`, \`raw_value\` (original \`metric_value\`), and \`filled_value\` (\`ROUND(..., 2)\`), ordered by \`sensor_id ASC\`, \`metric_date ASC\`.`,
    orderMatters: true,
    hint: 'Use LAST_VALUE(metric_value IGNORE NULLS) OVER (PARTITION BY sensor_id ORDER BY metric_date) or group non-null islands with COUNT(metric_value) OVER (...).',
    solutionSql: `SELECT
  sensor_id,
  metric_date,
  metric_value AS raw_value,
  ROUND(
    LAST_VALUE(metric_value IGNORE NULLS) OVER (
      PARTITION BY sensor_id
      ORDER BY metric_date ASC
      ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
    ),
    2
  ) AS filled_value
FROM daily_metrics
ORDER BY sensor_id ASC, metric_date ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'daily_metrics',
            columns: [
              { name: 'sensor_id', type: 'INT' },
              { name: 'metric_date', type: 'DATE' },
              { name: 'metric_value', type: 'DOUBLE' },
            ],
            rows: [
              [1, '2025-03-01', 21.5],
              [1, '2025-03-02', null],
              [1, '2025-03-03', null],
              [1, '2025-03-04', 23.0],
              [2, '2025-03-01', null],
              [2, '2025-03-02', 0.0],
              [2, '2025-03-03', null],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'daily_metrics',
            columns: [
              { name: 'sensor_id', type: 'INT' },
              { name: 'metric_date', type: 'DATE' },
              { name: 'metric_value', type: 'DOUBLE' },
            ],
            rows: [
              [10, '2025-04-01', null],
              [10, '2025-04-02', null],
              [11, '2025-04-01', 12.345],
              [11, '2025-04-02', null],
              [11, '2025-04-03', 0.0],
              [11, '2025-04-04', null],
            ],
          },
        ],
      },
    ],
  },

  {
    id: 'sql-etl-flatten-kv-eav',
    title: 'Flatten EAV User Attributes into Wide Profile',
    difficulty: 'Hard',
    category: 'Data Cleaning & ETL SQL',
    topic: 'EAV Pivoting & Coalescing',
    description: `Given \`users\` (\`user_id\`, \`username\`) and an Entity-Attribute-Value table \`user_attributes\` (\`attr_id\`, \`user_id\`, \`attr_key\`, \`attr_value\`, \`updated_at\` as \`'YYYY-MM-DD HH:MM:SS'\`), build one clean wide row per user.

Rules:
1. Normalize \`attr_key\` with \`LOWER(TRIM(attr_key))\`.
2. If a user has multiple rows for the same normalized key, keep only the latest by \`CAST(updated_at AS TIMESTAMP) DESC, attr_id DESC\`.
3. Pivot these three keys onto \`users\`:
   - \`country\`: \`UPPER(TRIM(attr_value))\` for key \`'country'\`, defaulting to \`'UNKNOWN'\` if missing/blank
   - \`plan\`: \`LOWER(TRIM(attr_value))\` for key \`'plan'\`, defaulting to \`'free'\` if missing/blank
   - \`marketing_opt_in\`: \`BOOLEAN\` (\`TRUE\` if \`LOWER(TRIM(attr_value)) IN ('true', '1', 'yes')\`, else \`FALSE\`) for key \`'marketing_opt_in'\` (default \`FALSE\` if missing)

Return \`user_id\`, \`username\`, \`country\`, \`plan\`, \`marketing_opt_in\`, ordered by \`user_id ASC\`.`,
    orderMatters: true,
    hint: 'Deduplicate (user_id, LOWER(TRIM(attr_key))) in a CTE using ROW_NUMBER(), then conditionally aggregate with MAX(CASE WHEN ...) and LEFT JOIN onto users.',
    solutionSql: `WITH dedup_attrs AS (
  SELECT
    user_id,
    LOWER(TRIM(attr_key)) AS k,
    TRIM(attr_value) AS v,
    ROW_NUMBER() OVER (
      PARTITION BY user_id, LOWER(TRIM(attr_key))
      ORDER BY CAST(updated_at AS TIMESTAMP) DESC, attr_id DESC
    ) AS rn
  FROM user_attributes
  WHERE attr_key IS NOT NULL
),
pivoted AS (
  SELECT
    user_id,
    MAX(CASE WHEN k = 'country' THEN NULLIF(UPPER(v), '') END) AS country,
    MAX(CASE WHEN k = 'plan' THEN NULLIF(LOWER(v), '') END) AS plan,
    MAX(CASE WHEN k = 'marketing_opt_in' THEN LOWER(v) END) AS opt_in_raw
  FROM dedup_attrs
  WHERE rn = 1
  GROUP BY user_id
)
SELECT
  u.user_id,
  u.username,
  COALESCE(p.country, 'UNKNOWN') AS country,
  COALESCE(p.plan, 'free') AS plan,
  COALESCE(p.opt_in_raw IN ('true', '1', 'yes'), FALSE) AS marketing_opt_in
FROM users u
LEFT JOIN pivoted p ON u.user_id = p.user_id
ORDER BY u.user_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'users',
            columns: [
              { name: 'user_id', type: 'INT' },
              { name: 'username', type: 'VARCHAR' },
            ],
            rows: [
              [1, 'alice'],
              [2, 'bob'],
              [3, 'cara'],
            ],
          },
          {
            name: 'user_attributes',
            columns: [
              { name: 'attr_id', type: 'INT' },
              { name: 'user_id', type: 'INT' },
              { name: 'attr_key', type: 'VARCHAR' },
              { name: 'attr_value', type: 'VARCHAR' },
              { name: 'updated_at', type: 'VARCHAR' },
            ],
            rows: [
              [1, 1, ' country ', ' us ', '2025-01-01 10:00:00'],
              [2, 1, 'COUNTRY', 'ca', '2025-02-01 10:00:00'],
              [3, 1, 'plan', 'PRO', '2025-01-15 09:00:00'],
              [4, 1, 'marketing_opt_in', 'YES', '2025-01-15 09:00:00'],
              [5, 2, 'plan', 'starter', '2025-01-20 12:00:00'],
              [6, 2, 'marketing_opt_in', '0', '2025-01-20 12:00:00'],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'users',
            columns: [
              { name: 'user_id', type: 'INT' },
              { name: 'username', type: 'VARCHAR' },
            ],
            rows: [
              [10, 'dan'],
              [11, 'eve'],
            ],
          },
          {
            name: 'user_attributes',
            columns: [
              { name: 'attr_id', type: 'INT' },
              { name: 'user_id', type: 'INT' },
              { name: 'attr_key', type: 'VARCHAR' },
              { name: 'attr_value', type: 'VARCHAR' },
              { name: 'updated_at', type: 'VARCHAR' },
            ],
            rows: [
              [20, 10, 'country', 'de', '2025-03-01 08:00:00'],
              [21, 10, 'country', '  ', '2025-03-02 08:00:00'],
              [22, 10, 'marketing_opt_in', 'false', '2025-03-01 08:00:00'],
              [23, 10, 'marketing_opt_in', '1', '2025-03-01 08:00:00'],
              [24, 11, 'plan', null, '2025-03-01 08:00:00'],
            ],
          },
        ],
      },
    ],
  },

  // =========================================================================
  // 3. Sessionization & Gaps (10: 1 Easy, 5 Medium, 4 Hard)
  // =========================================================================
  {
    id: 'sql-ses-missing-sequence-ids',
    title: 'Find Missing Invoice Sequence IDs',
    difficulty: 'Easy',
    category: 'Sessionization & Gaps',
    topic: 'Sequence Gap Detection',
    description: `Given \`invoices\` (\`invoice_id\`, \`issued_date\`), identify every missing integer \`invoice_id\` between \`MIN(invoice_id)\` and \`MAX(invoice_id)\` (inclusive).

Note: \`invoices\` may contain duplicate \`invoice_id\` entries.

Return \`missing_id\`, ordered by \`missing_id ASC\`.`,
    orderMatters: true,
    hint: 'Generate the full integer sequence from MIN(invoice_id) to MAX(invoice_id) using GENERATE_SERIES (or RANGE) and anti-join against invoices.',
    solutionSql: `WITH bounds AS (
  SELECT MIN(invoice_id) AS min_id, MAX(invoice_id) AS max_id
  FROM invoices
),
seq AS (
  SELECT UNNEST(GENERATE_SERIES(min_id, max_id)) AS id
  FROM bounds
)
SELECT s.id AS missing_id
FROM seq s
LEFT JOIN (SELECT DISTINCT invoice_id FROM invoices) i ON s.id = i.invoice_id
WHERE i.invoice_id IS NULL
ORDER BY missing_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'invoices',
            columns: [
              { name: 'invoice_id', type: 'INT' },
              { name: 'issued_date', type: 'DATE' },
            ],
            rows: [
              [1001, '2025-01-01'],
              [1002, '2025-01-02'],
              [1005, '2025-01-05'],
              [1006, '2025-01-06'],
              [1008, '2025-01-08'],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'invoices',
            columns: [
              { name: 'invoice_id', type: 'INT' },
              { name: 'issued_date', type: 'DATE' },
            ],
            rows: [
              [5, '2025-02-01'],
              [5, '2025-02-01'],
              [9, '2025-02-05'],
            ],
          },
        ],
      },
    ],
  },

  {
    id: 'sql-ses-clickstream-30min',
    title: 'Clickstream Sessionization With 30-Minute Timeout',
    difficulty: 'Medium',
    category: 'Sessionization & Gaps',
    topic: 'Clickstream Sessionization',
    description: `Given \`page_views\` (\`event_id\`, \`user_id\`, \`event_ts\` as \`'YYYY-MM-DD HH:MM:SS'\`, \`page_url\`), group each user's events (ordered by \`CAST(event_ts AS TIMESTAMP) ASC, event_id ASC\`) into sessions using a **30-minute inactivity timeout**:
- A new session begins on a user's first event, or whenever the gap since their previous event is **strictly greater than 1800 seconds** (30 minutes). An exact 30-minute gap stays in the same session.

Assign sequential \`session_num\` (\`1, 2, ...\`) per user and return:
- \`user_id\`
- \`session_num\`
- \`session_start\`: earliest \`event_ts\` string in the session
- \`session_end\`: latest \`event_ts\` string in the session
- \`event_count\`
- \`duration_minutes\`: \`ROUND(DATE_DIFF('second', MIN(ts), MAX(ts)) / 60.0, 2)\`

Order by \`user_id ASC\`, \`session_num ASC\`.`,
    orderMatters: true,
    hint: 'Use LAG(ts) to flag session boundaries where gap > 1800 seconds, then take a cumulative SUM() of those flags to produce session_num.',
    solutionSql: `WITH ordered_events AS (
  SELECT
    event_id,
    user_id,
    event_ts,
    CAST(event_ts AS TIMESTAMP) AS ts,
    LAG(CAST(event_ts AS TIMESTAMP)) OVER (
      PARTITION BY user_id
      ORDER BY CAST(event_ts AS TIMESTAMP) ASC, event_id ASC
    ) AS prev_ts
  FROM page_views
),
flagged AS (
  SELECT
    event_id,
    user_id,
    event_ts,
    ts,
    CASE
      WHEN prev_ts IS NULL OR DATE_DIFF('second', prev_ts, ts) > 1800 THEN 1
      ELSE 0
    END AS is_new_session
  FROM ordered_events
),
sessionized AS (
  SELECT
    user_id,
    event_ts,
    ts,
    CAST(SUM(is_new_session) OVER (
      PARTITION BY user_id
      ORDER BY ts ASC, event_id ASC
      ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
    ) AS INT) AS session_num
  FROM flagged
)
SELECT
  user_id,
  session_num,
  STRFTIME(MIN(ts), '%Y-%m-%d %H:%M:%S') AS session_start,
  STRFTIME(MAX(ts), '%Y-%m-%d %H:%M:%S') AS session_end,
  COUNT(*) AS event_count,
  ROUND(DATE_DIFF('second', MIN(ts), MAX(ts)) / 60.0, 2) AS duration_minutes
FROM sessionized
GROUP BY user_id, session_num
ORDER BY user_id ASC, session_num ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'page_views',
            columns: [
              { name: 'event_id', type: 'INT' },
              { name: 'user_id', type: 'INT' },
              { name: 'event_ts', type: 'VARCHAR' },
              { name: 'page_url', type: 'VARCHAR' },
            ],
            rows: [
              [1, 10, '2025-03-01 09:00:00', '/home'],
              [2, 10, '2025-03-01 09:12:30', '/pricing'],
              [3, 10, '2025-03-01 09:42:30', '/docs'],
              [4, 10, '2025-03-01 10:15:00', '/blog'],
              [5, 20, '2025-03-01 11:00:00', '/home'],
              [6, 20, '2025-03-01 11:30:01', '/signup'],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'page_views',
            columns: [
              { name: 'event_id', type: 'INT' },
              { name: 'user_id', type: 'INT' },
              { name: 'event_ts', type: 'VARCHAR' },
              { name: 'page_url', type: 'VARCHAR' },
            ],
            rows: [
              [10, 1, '2025-03-02 08:00:00', '/a'],
              [11, 1, '2025-03-02 08:00:00', '/b'],
              [12, 1, '2025-03-02 08:30:00', '/c'],
              [13, 2, '2025-03-02 12:00:00', '/solo'],
            ],
          },
        ],
      },
    ],
  },

  {
    id: 'sql-ses-consecutive-months',
    title: 'Customers Active in 3+ Consecutive Months',
    difficulty: 'Medium',
    category: 'Sessionization & Gaps',
    topic: 'Consecutive Period Islands',
    description: `Given \`subscriptions_billing\` (\`bill_id\`, \`customer_id\`, \`bill_date\`, \`status\`), consider only rows with \`status = 'paid'\`.

A customer is active in a calendar month if they have at least one paid bill in that month. Find customers whose **longest** streak of consecutive active calendar months is **at least 3 months**.

Return:
- \`customer_id\`
- \`max_consecutive_months\`
- \`streak_start_month\` (\`'YYYY-MM'\` of that longest streak; if tied in length, choose the earliest streak)
- \`streak_end_month\` (\`'YYYY-MM'\` of that longest streak)

Order by \`max_consecutive_months DESC\`, \`customer_id ASC\`.`,
    orderMatters: true,
    hint: 'Deduplicate (customer_id, month_idx) where month_idx = YEAR(bill_date)*12 + MONTH(bill_date), then group islands by month_idx - ROW_NUMBER().',
    solutionSql: `WITH active_months AS (
  SELECT DISTINCT
    customer_id,
    YEAR(bill_date) * 12 + MONTH(bill_date) AS month_idx,
    STRFTIME(bill_date, '%Y-%m') AS ym
  FROM subscriptions_billing
  WHERE status = 'paid'
),
islands AS (
  SELECT
    customer_id,
    ym,
    month_idx - ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY month_idx ASC) AS grp
  FROM active_months
),
streaks AS (
  SELECT
    customer_id,
    COUNT(*) AS streak_len,
    MIN(ym) AS streak_start_month,
    MAX(ym) AS streak_end_month
  FROM islands
  GROUP BY customer_id, grp
),
ranked_streaks AS (
  SELECT
    customer_id,
    streak_len AS max_consecutive_months,
    streak_start_month,
    streak_end_month,
    ROW_NUMBER() OVER (
      PARTITION BY customer_id
      ORDER BY streak_len DESC, streak_start_month ASC
    ) AS rn
  FROM streaks
  WHERE streak_len >= 3
)
SELECT
  customer_id,
  max_consecutive_months,
  streak_start_month,
  streak_end_month
FROM ranked_streaks
WHERE rn = 1
ORDER BY max_consecutive_months DESC, customer_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'subscriptions_billing',
            columns: [
              { name: 'bill_id', type: 'INT' },
              { name: 'customer_id', type: 'INT' },
              { name: 'bill_date', type: 'DATE' },
              { name: 'status', type: 'VARCHAR' },
            ],
            rows: [
              [1, 100, '2024-11-10', 'paid'],
              [2, 100, '2024-12-10', 'paid'],
              [3, 100, '2025-01-10', 'paid'],
              [4, 100, '2025-02-10', 'paid'],
              [5, 101, '2025-01-05', 'paid'],
              [6, 101, '2025-02-05', 'failed'],
              [7, 101, '2025-03-05', 'paid'],
              [8, 102, '2025-01-15', 'paid'],
              [9, 102, '2025-02-15', 'paid'],
              [10, 102, '2025-03-15', 'paid'],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'subscriptions_billing',
            columns: [
              { name: 'bill_id', type: 'INT' },
              { name: 'customer_id', type: 'INT' },
              { name: 'bill_date', type: 'DATE' },
              { name: 'status', type: 'VARCHAR' },
            ],
            rows: [
              [20, 200, '2024-01-01', 'paid'],
              [21, 200, '2024-01-20', 'paid'],
              [22, 200, '2024-02-05', 'paid'],
              [23, 200, '2024-03-05', 'paid'],
              [24, 200, '2024-06-05', 'paid'],
              [25, 200, '2024-07-05', 'paid'],
              [26, 200, '2024-08-05', 'paid'],
              [27, 201, '2025-01-01', 'paid'],
              [28, 201, '2025-02-01', 'paid'],
            ],
          },
        ],
      },
    ],
  },

  {
    id: 'sql-ses-churned-jan-vs-feb',
    title: 'Churned Customers: Active Jan vs Inactive Feb',
    difficulty: 'Medium',
    category: 'Sessionization & Gaps',
    topic: 'Cohort Churn Analysis',
    description: `Given \`orders\` (\`order_id\`, \`customer_id\`, \`order_date\`, \`amount\`, \`status\`), consider only \`status = 'completed'\` orders as valid activity.

Identify customers who were active in **January 2025** (\`2025-01-01\` to \`2025-01-31\`) AND had **zero completed orders** in **February 2025** (\`2025-02-01\` to \`2025-02-28\`).

Return:
- \`customer_id\`
- \`jan_orders\`: number of completed orders in January 2025
- \`jan_spend\`: \`ROUND(SUM(amount), 2)\` for January 2025 completed orders
- \`last_jan_order_date\`

Order by \`jan_spend DESC\`, \`customer_id ASC\`.`,
    orderMatters: true,
    hint: 'Aggregate January 2025 completed orders per customer in one CTE and exclude any customer_id appearing in a February 2025 completed-orders CTE.',
    solutionSql: `WITH jan_active AS (
  SELECT
    customer_id,
    COUNT(*) AS jan_orders,
    ROUND(SUM(amount), 2) AS jan_spend,
    MAX(order_date) AS last_jan_order_date
  FROM orders
  WHERE status = 'completed'
    AND order_date >= DATE '2025-01-01'
    AND order_date < DATE '2025-02-01'
  GROUP BY customer_id
),
feb_active AS (
  SELECT DISTINCT customer_id
  FROM orders
  WHERE status = 'completed'
    AND order_date >= DATE '2025-02-01'
    AND order_date < DATE '2025-03-01'
)
SELECT
  j.customer_id,
  j.jan_orders,
  j.jan_spend,
  j.last_jan_order_date
FROM jan_active j
LEFT JOIN feb_active f ON j.customer_id = f.customer_id
WHERE f.customer_id IS NULL
ORDER BY j.jan_spend DESC, j.customer_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'orders',
            columns: [
              { name: 'order_id', type: 'INT' },
              { name: 'customer_id', type: 'INT' },
              { name: 'order_date', type: 'DATE' },
              { name: 'amount', type: 'DOUBLE' },
              { name: 'status', type: 'VARCHAR' },
            ],
            rows: [
              [1, 10, '2025-01-05', 100.0, 'completed'],
              [2, 10, '2025-01-20', 50.0, 'completed'],
              [3, 10, '2025-02-10', 40.0, 'cancelled'],
              [4, 11, '2025-01-12', 200.0, 'completed'],
              [5, 11, '2025-02-14', 60.0, 'completed'],
              [6, 12, '2025-01-18', 75.5, 'completed'],
              [7, 13, '2025-02-02', 90.0, 'completed'],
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
              { name: 'customer_id', type: 'INT' },
              { name: 'order_date', type: 'DATE' },
              { name: 'amount', type: 'DOUBLE' },
              { name: 'status', type: 'VARCHAR' },
            ],
            rows: [
              [10, 1, '2025-01-31', 120.0, 'completed'],
              [11, 2, '2025-01-15', 120.0, 'completed'],
              [12, 2, '2025-03-01', 30.0, 'completed'],
              [13, 3, '2025-01-10', 300.0, 'cancelled'],
            ],
          },
        ],
      },
    ],
  },

  {
    id: 'sql-ses-login-streaks-summary',
    title: 'Longest Daily Login Streak per User',
    difficulty: 'Medium',
    category: 'Sessionization & Gaps',
    topic: 'Gaps & Islands',
    description: `Given \`user_logins\` (\`login_id\`, \`user_id\`, \`login_date\`), compute each user's **longest** streak of consecutive calendar login days.

Note: a user may log in multiple times on the same \`login_date\`; count each calendar date at most once. If a user has a tie for longest streak length, return the **earliest** streak (\`streak_start ASC\`).

Return:
- \`user_id\`
- \`longest_streak_days\`
- \`streak_start\`
- \`streak_end\`

Order by \`longest_streak_days DESC\`, \`user_id ASC\`.`,
    orderMatters: true,
    hint: 'Select DISTINCT (user_id, login_date), subtract ROW_NUMBER() as days from login_date to form streak islands, then rank islands per user.',
    solutionSql: `WITH distinct_days AS (
  SELECT DISTINCT user_id, login_date
  FROM user_logins
),
islands AS (
  SELECT
    user_id,
    login_date,
    DATE_DIFF('day', DATE '1970-01-01', login_date)
      - ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY login_date ASC) AS grp
  FROM distinct_days
),
streaks AS (
  SELECT
    user_id,
    COUNT(*) AS streak_days,
    MIN(login_date) AS streak_start,
    MAX(login_date) AS streak_end
  FROM islands
  GROUP BY user_id, grp
),
ranked AS (
  SELECT
    user_id,
    streak_days AS longest_streak_days,
    streak_start,
    streak_end,
    ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY streak_days DESC, streak_start ASC) AS rn
  FROM streaks
)
SELECT
  user_id,
  longest_streak_days,
  streak_start,
  streak_end
FROM ranked
WHERE rn = 1
ORDER BY longest_streak_days DESC, user_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'user_logins',
            columns: [
              { name: 'login_id', type: 'INT' },
              { name: 'user_id', type: 'INT' },
              { name: 'login_date', type: 'DATE' },
            ],
            rows: [
              [1, 1, '2025-03-01'],
              [2, 1, '2025-03-01'],
              [3, 1, '2025-03-02'],
              [4, 1, '2025-03-03'],
              [5, 1, '2025-03-05'],
              [6, 2, '2025-03-10'],
              [7, 2, '2025-03-11'],
              [8, 3, '2025-03-15'],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'user_logins',
            columns: [
              { name: 'login_id', type: 'INT' },
              { name: 'user_id', type: 'INT' },
              { name: 'login_date', type: 'DATE' },
            ],
            rows: [
              [10, 10, '2025-01-30'],
              [11, 10, '2025-01-31'],
              [12, 10, '2025-02-01'],
              [13, 10, '2025-02-10'],
              [14, 10, '2025-02-11'],
              [15, 10, '2025-02-12'],
              [16, 11, '2025-02-01'],
              [17, 11, '2025-02-01'],
            ],
          },
        ],
      },
    ],
  },

  {
    id: 'sql-ses-sla-response-gaps',
    title: 'Support Ticket SLA Response Gap Breaches',
    difficulty: 'Medium',
    category: 'Sessionization & Gaps',
    topic: 'Inter-Event Time Gaps',
    description: `Given \`ticket_messages\` (\`msg_id\`, \`ticket_id\`, \`sender_role\`, \`sent_at\` as \`'YYYY-MM-DD HH:MM:SS'\`), where \`sender_role\` is \`'customer'\` or \`'agent'\`:

For each \`'customer'\` message that receives a subsequent \`'agent'\` reply on the same \`ticket_id\` (ordering messages by \`CAST(sent_at AS TIMESTAMP) ASC, msg_id ASC\`), find the **earliest** subsequent \`'agent'\` message on that ticket and compute \`response_minutes = ROUND(DATE_DIFF('second', cust_ts, agent_ts) / 60.0, 2)\`.

Return all SLA breaches where \`response_minutes > 60.0\`:
- \`ticket_id\`
- \`customer_msg_id\`
- \`agent_msg_id\`
- \`response_minutes\`

Order by \`response_minutes DESC\`, \`ticket_id ASC\`, \`customer_msg_id ASC\`.`,
    orderMatters: true,
    hint: 'Pair each customer message with candidate subsequent agent messages on the same ticket and keep only the earliest agent message (e.g. via ROW_NUMBER() or MIN).',
    solutionSql: `WITH msgs AS (
  SELECT
    msg_id,
    ticket_id,
    sender_role,
    CAST(sent_at AS TIMESTAMP) AS ts
  FROM ticket_messages
),
paired AS (
  SELECT
    c.ticket_id,
    c.msg_id AS customer_msg_id,
    a.msg_id AS agent_msg_id,
    ROUND(DATE_DIFF('second', c.ts, a.ts) / 60.0, 2) AS response_minutes,
    ROW_NUMBER() OVER (
      PARTITION BY c.ticket_id, c.msg_id
      ORDER BY a.ts ASC, a.msg_id ASC
    ) AS rn
  FROM msgs c
  JOIN msgs a
    ON c.ticket_id = a.ticket_id
   AND a.sender_role = 'agent'
   AND (a.ts > c.ts OR (a.ts = c.ts AND a.msg_id > c.msg_id))
  WHERE c.sender_role = 'customer'
)
SELECT
  ticket_id,
  customer_msg_id,
  agent_msg_id,
  response_minutes
FROM paired
WHERE rn = 1
  AND response_minutes > 60.0
ORDER BY response_minutes DESC, ticket_id ASC, customer_msg_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'ticket_messages',
            columns: [
              { name: 'msg_id', type: 'INT' },
              { name: 'ticket_id', type: 'INT' },
              { name: 'sender_role', type: 'VARCHAR' },
              { name: 'sent_at', type: 'VARCHAR' },
            ],
            rows: [
              [1, 500, 'customer', '2025-03-01 09:00:00'],
              [2, 500, 'agent', '2025-03-01 10:30:00'],
              [3, 500, 'customer', '2025-03-01 11:00:00'],
              [4, 500, 'agent', '2025-03-01 11:45:00'],
              [5, 501, 'customer', '2025-03-01 12:00:00'],
              [6, 501, 'customer', '2025-03-01 12:20:00'],
              [7, 501, 'agent', '2025-03-01 13:05:00'],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'ticket_messages',
            columns: [
              { name: 'msg_id', type: 'INT' },
              { name: 'ticket_id', type: 'INT' },
              { name: 'sender_role', type: 'VARCHAR' },
              { name: 'sent_at', type: 'VARCHAR' },
            ],
            rows: [
              [10, 600, 'customer', '2025-03-02 08:00:00'],
              [11, 600, 'agent', '2025-03-02 09:00:00'],
              [12, 601, 'customer', '2025-03-02 08:00:00'],
              [13, 601, 'agent', '2025-03-02 09:00:30'],
              [14, 602, 'customer', '2025-03-02 10:00:00'],
            ],
          },
        ],
      },
    ],
  },

  {
    id: 'sql-ses-streak-qualified-users',
    title: 'All 3+ Day Step-Goal Streaks per User',
    difficulty: 'Hard',
    category: 'Sessionization & Gaps',
    topic: 'Streak Threshold Islands',
    description: `Given \`daily_activity\` (\`user_id\`, \`activity_date\`, \`steps\`), a user qualifies on a day if \`steps >= 10000\`.

Find **every** streak of **3 or more consecutive calendar days** on which a user qualified. A missed calendar day or a day with \`steps < 10000\` breaks the streak.

Return:
- \`user_id\`
- \`streak_start\`
- \`streak_end\`
- \`streak_days\`

Order by \`user_id ASC\`, \`streak_start ASC\`.`,
    orderMatters: true,
    hint: 'Filter to rows with steps >= 10000 first, then use gaps-and-islands (day_number - ROW_NUMBER()) to group consecutive qualifying days and keep HAVING COUNT(*) >= 3.',
    solutionSql: `WITH qualified AS (
  SELECT DISTINCT user_id, activity_date
  FROM daily_activity
  WHERE steps >= 10000
),
islands AS (
  SELECT
    user_id,
    activity_date,
    DATE_DIFF('day', DATE '1970-01-01', activity_date)
      - ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY activity_date ASC) AS grp
  FROM qualified
)
SELECT
  user_id,
  MIN(activity_date) AS streak_start,
  MAX(activity_date) AS streak_end,
  COUNT(*) AS streak_days
FROM islands
GROUP BY user_id, grp
HAVING COUNT(*) >= 3
ORDER BY user_id ASC, streak_start ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'daily_activity',
            columns: [
              { name: 'user_id', type: 'INT' },
              { name: 'activity_date', type: 'DATE' },
              { name: 'steps', type: 'INT' },
            ],
            rows: [
              [1, '2025-03-01', 10500],
              [1, '2025-03-02', 10000],
              [1, '2025-03-03', 12000],
              [1, '2025-03-04', 9999],
              [1, '2025-03-05', 11000],
              [1, '2025-03-06', 11500],
              [1, '2025-03-07', 13000],
              [2, '2025-03-01', 14000],
              [2, '2025-03-02', 15000],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'daily_activity',
            columns: [
              { name: 'user_id', type: 'INT' },
              { name: 'activity_date', type: 'DATE' },
              { name: 'steps', type: 'INT' },
            ],
            rows: [
              [10, '2025-04-01', 10000],
              [10, '2025-04-02', 10000],
              [10, '2025-04-04', 10000],
              [10, '2025-04-05', 10000],
              [10, '2025-04-06', 10000],
              [11, '2025-04-01', 8000],
              [11, '2025-04-02', 12000],
            ],
          },
        ],
      },
    ],
  },

  {
    id: 'sql-ses-peak-concurrent-sessions',
    title: 'Peak Concurrent Active Video Streams',
    difficulty: 'Hard',
    category: 'Sessionization & Gaps',
    topic: 'Sweep-Line Concurrency',
    description: `Given \`streams\` (\`stream_id\`, \`region\`, \`started_at\`, \`ended_at\` as \`'YYYY-MM-DD HH:MM:SS'\`), each stream is active on the half-open interval \`[started_at, ended_at)\`. That means a stream ending at \`10:00:00\` and another starting at \`10:00:00\` are **not** concurrent.

For each \`region\`, find the maximum number of concurrent streams (\`peak_concurrent\`) and the **earliest** timestamp (\`peak_reached_at\` as \`'YYYY-MM-DD HH:MM:SS'\`) when that peak was reached.

Return \`region\`, \`peak_concurrent\`, \`peak_reached_at\`, ordered by \`peak_concurrent DESC\`, \`region ASC\`.`,
    orderMatters: true,
    hint: 'Unpivot each stream into (+1 at started_at) and (-1 at ended_at) events; order by (ts ASC, delta ASC) so -1s are applied before +1s at identical timestamps, then take a running SUM.',
    solutionSql: `WITH events AS (
  SELECT region, CAST(started_at AS TIMESTAMP) AS ts, 1 AS delta
  FROM streams
  UNION ALL
  SELECT region, CAST(ended_at AS TIMESTAMP) AS ts, -1 AS delta
  FROM streams
),
running AS (
  SELECT
    region,
    ts,
    CAST(SUM(delta) OVER (
      PARTITION BY region
      ORDER BY ts ASC, delta ASC
      ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
    ) AS INT) AS concurrent_cnt
  FROM events
),
ranked AS (
  SELECT
    region,
    concurrent_cnt AS peak_concurrent,
    STRFTIME(ts, '%Y-%m-%d %H:%M:%S') AS peak_reached_at,
    ROW_NUMBER() OVER (PARTITION BY region ORDER BY concurrent_cnt DESC, ts ASC) AS rn
  FROM running
)
SELECT
  region,
  peak_concurrent,
  peak_reached_at
FROM ranked
WHERE rn = 1
ORDER BY peak_concurrent DESC, region ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'streams',
            columns: [
              { name: 'stream_id', type: 'INT' },
              { name: 'region', type: 'VARCHAR' },
              { name: 'started_at', type: 'VARCHAR' },
              { name: 'ended_at', type: 'VARCHAR' },
            ],
            rows: [
              [1, 'us-east', '2025-03-01 10:00:00', '2025-03-01 10:30:00'],
              [2, 'us-east', '2025-03-01 10:10:00', '2025-03-01 10:20:00'],
              [3, 'us-east', '2025-03-01 10:15:00', '2025-03-01 10:40:00'],
              [4, 'eu-west', '2025-03-01 11:00:00', '2025-03-01 11:10:00'],
              [5, 'eu-west', '2025-03-01 11:10:00', '2025-03-01 11:20:00'],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'streams',
            columns: [
              { name: 'stream_id', type: 'INT' },
              { name: 'region', type: 'VARCHAR' },
              { name: 'started_at', type: 'VARCHAR' },
              { name: 'ended_at', type: 'VARCHAR' },
            ],
            rows: [
              [10, 'ap-south', '2025-03-02 09:00:00', '2025-03-02 09:10:00'],
              [11, 'ap-south', '2025-03-02 09:05:00', '2025-03-02 09:15:00'],
              [12, 'ap-south', '2025-03-02 09:20:00', '2025-03-02 09:30:00'],
              [13, 'ap-south', '2025-03-02 09:25:00', '2025-03-02 09:35:00'],
              [14, 'us-west', '2025-03-02 10:00:00', '2025-03-02 10:10:00'],
              [15, 'us-west', '2025-03-02 10:00:00', '2025-03-02 10:10:00'],
            ],
          },
        ],
      },
    ],
  },

  {
    id: 'sql-ses-session-attribution',
    title: 'First-Touch Session Attribution for Purchases',
    difficulty: 'Hard',
    category: 'Sessionization & Gaps',
    topic: 'Sessionization & Attribution',
    description: `Given \`web_events\` (\`event_id\`, \`user_id\`, \`event_ts\` as \`'YYYY-MM-DD HH:MM:SS'\`, \`event_type\`, \`utm_source\`), sessionize each user's events (ordered by \`CAST(event_ts AS TIMESTAMP) ASC, event_id ASC\`) using a 30-minute inactivity timeout (new session when gap \`> 1800\` seconds).

A session is a **converting session** if it contains at least one event with \`event_type = 'purchase'\`.
Attribute each converting session to the \`utm_source\` of the **first** event in that session (normalized with \`LOWER(TRIM(utm_source))\`, falling back to \`'direct'\` if \`NULL\` or blank).

Aggregate per \`attributed_source\`:
- \`attributed_source\`
- \`converting_sessions\`
- \`unique_converting_users\`

Order by \`converting_sessions DESC\`, \`attributed_source ASC\`.`,
    orderMatters: true,
    hint: 'Sessionize with LAG + cumulative SUM, extract each session’s landing utm_source via FIRST_VALUE or ROW_NUMBER = 1, filter to sessions having a purchase, then group by attributed_source.',
    solutionSql: `WITH ordered AS (
  SELECT
    event_id,
    user_id,
    CAST(event_ts AS TIMESTAMP) AS ts,
    event_type,
    COALESCE(NULLIF(LOWER(TRIM(utm_source)), ''), 'direct') AS clean_source,
    LAG(CAST(event_ts AS TIMESTAMP)) OVER (
      PARTITION BY user_id
      ORDER BY CAST(event_ts AS TIMESTAMP) ASC, event_id ASC
    ) AS prev_ts
  FROM web_events
),
sessionized AS (
  SELECT
    event_id,
    user_id,
    ts,
    event_type,
    clean_source,
    SUM(CASE WHEN prev_ts IS NULL OR DATE_DIFF('second', prev_ts, ts) > 1800 THEN 1 ELSE 0 END) OVER (
      PARTITION BY user_id
      ORDER BY ts ASC, event_id ASC
      ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
    ) AS session_num
  FROM ordered
),
session_rollup AS (
  SELECT
    user_id,
    session_num,
    MAX(CASE WHEN event_type = 'purchase' THEN 1 ELSE 0 END) AS has_purchase,
    MIN_BY(clean_source, (ts, event_id)) AS attributed_source
  FROM sessionized
  GROUP BY user_id, session_num
)
SELECT
  attributed_source,
  COUNT(*) AS converting_sessions,
  COUNT(DISTINCT user_id) AS unique_converting_users
FROM session_rollup
WHERE has_purchase = 1
GROUP BY attributed_source
ORDER BY converting_sessions DESC, attributed_source ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'web_events',
            columns: [
              { name: 'event_id', type: 'INT' },
              { name: 'user_id', type: 'INT' },
              { name: 'event_ts', type: 'VARCHAR' },
              { name: 'event_type', type: 'VARCHAR' },
              { name: 'utm_source', type: 'VARCHAR' },
            ],
            rows: [
              [1, 10, '2025-03-01 09:00:00', 'pageview', 'Google'],
              [2, 10, '2025-03-01 09:10:00', 'purchase', null],
              [3, 10, '2025-03-01 11:00:00', 'pageview', 'google '],
              [4, 10, '2025-03-01 11:05:00', 'purchase', 'email'],
              [5, 20, '2025-03-01 10:00:00', 'pageview', 'newsletter'],
              [6, 20, '2025-03-01 10:05:00', 'pageview', 'newsletter'],
              [7, 30, '2025-03-01 12:00:00', 'purchase', ''],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'web_events',
            columns: [
              { name: 'event_id', type: 'INT' },
              { name: 'user_id', type: 'INT' },
              { name: 'event_ts', type: 'VARCHAR' },
              { name: 'event_type', type: 'VARCHAR' },
              { name: 'utm_source', type: 'VARCHAR' },
            ],
            rows: [
              [10, 1, '2025-03-02 08:00:00', 'pageview', 'ads'],
              [11, 1, '2025-03-02 08:30:00', 'purchase', null],
              [12, 1, '2025-03-02 08:35:00', 'purchase', 'other'],
              [13, 2, '2025-03-02 09:00:00', 'pageview', 'blog'],
              [14, 2, '2025-03-02 09:40:00', 'purchase', null],
            ],
          },
        ],
      },
    ],
  },

  {
    id: 'sql-ses-merge-overlapping-intervals',
    title: 'Merge Overlapping Outage Windows',
    difficulty: 'Hard',
    category: 'Sessionization & Gaps',
    topic: 'Interval Merging',
    description: `Given \`outage_logs\` (\`outage_id\`, \`service_name\`, \`started_at\`, \`ended_at\` as \`'YYYY-MM-DD HH:MM:SS'\`), merge any overlapping or directly adjacent outage intervals (\`next_started_at <= max_ended_at_so_far\`) within each \`service_name\`.

Return each merged outage episode:
- \`service_name\`
- \`episode_start\` (\`'YYYY-MM-DD HH:MM:SS'\`)
- \`episode_end\` (\`'YYYY-MM-DD HH:MM:SS'\`)
- \`downtime_minutes\`: \`ROUND(DATE_DIFF('second', episode_start_ts, episode_end_ts) / 60.0, 2)\`

Order by \`service_name ASC\`, \`episode_start ASC\`.`,
    orderMatters: true,
    hint: 'Sort by started_at ASC, ended_at ASC; compute prev_max_end = MAX(ended_at) OVER (... ROWS BETWEEN UNBOUNDED PRECEDING AND 1 PRECEDING) to detect new episodes.',
    solutionSql: `WITH parsed AS (
  SELECT
    outage_id,
    service_name,
    CAST(started_at AS TIMESTAMP) AS s_ts,
    CAST(ended_at AS TIMESTAMP) AS e_ts
  FROM outage_logs
),
with_max_end AS (
  SELECT
    outage_id,
    service_name,
    s_ts,
    e_ts,
    MAX(e_ts) OVER (
      PARTITION BY service_name
      ORDER BY s_ts ASC, e_ts ASC, outage_id ASC
      ROWS BETWEEN UNBOUNDED PRECEDING AND 1 PRECEDING
    ) AS prev_max_end
  FROM parsed
),
grouped AS (
  SELECT
    service_name,
    s_ts,
    e_ts,
    SUM(CASE WHEN prev_max_end IS NULL OR s_ts > prev_max_end THEN 1 ELSE 0 END) OVER (
      PARTITION BY service_name
      ORDER BY s_ts ASC, e_ts ASC, outage_id ASC
      ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
    ) AS episode_id
  FROM with_max_end
)
SELECT
  service_name,
  STRFTIME(MIN(s_ts), '%Y-%m-%d %H:%M:%S') AS episode_start,
  STRFTIME(MAX(e_ts), '%Y-%m-%d %H:%M:%S') AS episode_end,
  ROUND(DATE_DIFF('second', MIN(s_ts), MAX(e_ts)) / 60.0, 2) AS downtime_minutes
FROM grouped
GROUP BY service_name, episode_id
ORDER BY service_name ASC, episode_start ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'outage_logs',
            columns: [
              { name: 'outage_id', type: 'INT' },
              { name: 'service_name', type: 'VARCHAR' },
              { name: 'started_at', type: 'VARCHAR' },
              { name: 'ended_at', type: 'VARCHAR' },
            ],
            rows: [
              [1, 'auth-api', '2025-03-01 10:00:00', '2025-03-01 10:20:00'],
              [2, 'auth-api', '2025-03-01 10:15:00', '2025-03-01 10:35:00'],
              [3, 'auth-api', '2025-03-01 10:35:00', '2025-03-01 10:50:00'],
              [4, 'auth-api', '2025-03-01 12:00:00', '2025-03-01 12:15:00'],
              [5, 'payments', '2025-03-01 09:00:00', '2025-03-01 09:45:00'],
              [6, 'payments', '2025-03-01 09:10:00', '2025-03-01 09:20:00'],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'outage_logs',
            columns: [
              { name: 'outage_id', type: 'INT' },
              { name: 'service_name', type: 'VARCHAR' },
              { name: 'started_at', type: 'VARCHAR' },
              { name: 'ended_at', type: 'VARCHAR' },
            ],
            rows: [
              [10, 'search', '2025-03-02 08:00:00', '2025-03-02 09:00:00'],
              [11, 'search', '2025-03-02 08:10:00', '2025-03-02 08:20:00'],
              [12, 'search', '2025-03-02 08:50:00', '2025-03-02 09:15:00'],
              [13, 'search', '2025-03-02 09:15:30', '2025-03-02 09:20:00'],
            ],
          },
        ],
      },
    ],
  },
];
