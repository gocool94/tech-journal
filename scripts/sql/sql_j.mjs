export const SQL_PROBLEMS = [
  // ============================================================================
  // CATEGORY 1: CTEs & Subqueries (10 problems: 2 Easy, 5 Medium, 3 Hard)
  // ============================================================================

  // 1. Easy 1
  {
    id: 'sql-ct4-dept-avg-filter',
    title: 'Employees Above Department Salary Average',
    difficulty: 'Easy',
    category: 'CTEs & Subqueries',
    topic: 'CTE / Group Average Comparison',
    description: `Finance is reviewing compensation outliers across departments.

Using \`staff\` (\`emp_id\`, \`emp_name\`, \`department\`, \`salary\`), compute each department's average salary in a CTE (ignoring \`NULL\` salaries), then return employees whose non-\`NULL\` \`salary\` is **strictly greater** than their department's average.

Return exact columns: \`emp_id\`, \`emp_name\`, \`department\`, \`salary\`, \`dept_avg_salary\` (\`ROUND(..., 2)\`).
Order by \`department ASC, salary DESC, emp_id ASC\`.`,
    orderMatters: true,
    hint: 'Create a CTE aggregating AVG(salary) GROUP BY department, then JOIN staff to that CTE and filter s.salary > d.dept_avg.',
    solutionSql: `WITH dept_stats AS (
  SELECT
    department,
    AVG(salary) AS raw_avg
  FROM staff
  WHERE salary IS NOT NULL
  GROUP BY department
)
SELECT
  s.emp_id,
  s.emp_name,
  s.department,
  s.salary,
  ROUND(d.raw_avg, 2) AS dept_avg_salary
FROM staff s
JOIN dept_stats d ON s.department = d.department
WHERE s.salary > d.raw_avg
ORDER BY s.department ASC, s.salary DESC, s.emp_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'staff',
            columns: [
              { name: 'emp_id', type: 'INT' },
              { name: 'emp_name', type: 'VARCHAR' },
              { name: 'department', type: 'VARCHAR' },
              { name: 'salary', type: 'DOUBLE' },
            ],
            rows: [
              [101, 'Elena Vance', 'Engineering', 140000.0],
              [102, 'Marcus Reed', 'Engineering', 120000.0],
              [103, 'Priya Nair', 'Engineering', 165000.0],
              [104, 'Lucas Meyer', 'Marketing', 95000.0],
              [105, 'Hannah Cho', 'Marketing', 82000.0],
              [106, 'Devon Brooks', 'Marketing', 90000.0],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'staff',
            columns: [
              { name: 'emp_id', type: 'INT' },
              { name: 'emp_name', type: 'VARCHAR' },
              { name: 'department', type: 'VARCHAR' },
              { name: 'salary', type: 'DOUBLE' },
            ],
            rows: [
              [201, 'Nora Bell', 'Design', 100000.0],
              [202, 'Omar Tariq', 'Design', 100000.0],
              [203, 'Sonia Cruz', 'Data', 130000.0],
              [204, 'Eli Park', 'Data', 110000.0],
              [205, 'Tessa Wu', 'Data', null],
              [206, 'Gabe Holt', 'Legal', 150000.0],
            ],
          },
        ],
      },
    ],
  },

  // 2. Easy 2
  {
    id: 'sql-ct4-unplaced-products-subquery',
    title: 'Catalog Items Never Returned',
    difficulty: 'Easy',
    category: 'CTEs & Subqueries',
    topic: 'NOT EXISTS / Anti-Join Subquery',
    description: `Quality assurance wants to highlight products that have had zero customer returns.

Using \`catalog_items\` (\`item_id\`, \`sku\`, \`category\`, \`unit_price\`) and \`item_returns\` (\`return_id\`, \`item_id\`, \`return_date\`), return every catalog item that has **no** matching row in \`item_returns\`. Watch out for \`NULL\` \`item_id\` values in \`item_returns\`.

Return exact columns: \`item_id\`, \`sku\`, \`category\`, \`unit_price\` (\`ROUND(..., 2)\`).
Order by \`unit_price DESC, item_id ASC\`.`,
    orderMatters: true,
    hint: 'Use WHERE NOT EXISTS (SELECT 1 FROM item_returns r WHERE r.item_id = c.item_id) so NULL item_ids in item_returns do not break the filter.',
    solutionSql: `SELECT
  c.item_id,
  c.sku,
  c.category,
  ROUND(c.unit_price, 2) AS unit_price
FROM catalog_items c
WHERE NOT EXISTS (
  SELECT 1
  FROM item_returns r
  WHERE r.item_id = c.item_id
)
ORDER BY unit_price DESC, c.item_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'catalog_items',
            columns: [
              { name: 'item_id', type: 'INT' },
              { name: 'sku', type: 'VARCHAR' },
              { name: 'category', type: 'VARCHAR' },
              { name: 'unit_price', type: 'DOUBLE' },
            ],
            rows: [
              [1, 'SKU-101', 'Audio', 199.99],
              [2, 'SKU-102', 'Audio', 79.5],
              [3, 'SKU-201', 'Cables', 19.99],
              [4, 'SKU-301', 'Monitors', 349.0],
              [5, 'SKU-302', 'Monitors', 499.0],
              [6, 'SKU-401', 'Stands', 49.95],
            ],
          },
          {
            name: 'item_returns',
            columns: [
              { name: 'return_id', type: 'INT' },
              { name: 'item_id', type: 'INT' },
              { name: 'return_date', type: 'DATE' },
            ],
            rows: [
              [901, 2, '2025-04-02'],
              [902, 5, '2025-04-05'],
              [903, 2, '2025-04-09'],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'catalog_items',
            columns: [
              { name: 'item_id', type: 'INT' },
              { name: 'sku', type: 'VARCHAR' },
              { name: 'category', type: 'VARCHAR' },
              { name: 'unit_price', type: 'DOUBLE' },
            ],
            rows: [
              [10, 'SKU-A', 'Keyboards', 120.0],
              [11, 'SKU-B', 'Mice', 120.0],
              [12, 'SKU-C', 'Promo', 0.0],
              [13, 'SKU-D', 'Docks', 180.0],
              [14, 'SKU-E', 'Hubs', 45.0],
            ],
          },
          {
            name: 'item_returns',
            columns: [
              { name: 'return_id', type: 'INT' },
              { name: 'item_id', type: 'INT' },
              { name: 'return_date', type: 'DATE' },
            ],
            rows: [
              [801, null, '2025-05-01'],
              [802, 13, '2025-05-02'],
              [803, 999, '2025-05-03'],
            ],
          },
        ],
      },
    ],
  },

  // 3. Medium 1
  {
    id: 'sql-ct4-date-spine-zero-fill',
    title: 'Daily Revenue Date Spine With Zero-Fill',
    difficulty: 'Medium',
    category: 'CTEs & Subqueries',
    topic: 'WITH RECURSIVE / Date Spine',
    description: `Reporting charts break when dates with zero completed orders are missing from the result set.

Given \`daily_orders\` (\`order_id\`, \`order_date\`, \`status\`, \`amount\`), generate a continuous calendar spine from \`MIN(order_date)\` to \`MAX(order_date)\` across all rows in \`daily_orders\` using \`WITH RECURSIVE\`. For every calendar date, count completed orders (\`status = 'completed'\`) and sum their \`amount\` (coalescing missing or \`NULL\` amounts to \`0\`).

Return exact columns: \`spine_date\`, \`order_count\`, \`total_revenue\` (\`ROUND(..., 2)\`).
Order by \`spine_date ASC\`.`,
    orderMatters: true,
    hint: 'Build a recursive CTE starting at MIN(order_date) and incrementing by INTERVAL 1 DAY up to MAX(order_date), then LEFT JOIN filtered completed orders.',
    solutionSql: `WITH RECURSIVE bounds AS (
  SELECT MIN(order_date) AS min_d, MAX(order_date) AS max_d
  FROM daily_orders
),
date_spine AS (
  SELECT min_d AS spine_date
  FROM bounds
  UNION ALL
  SELECT CAST(spine_date + INTERVAL '1 day' AS DATE)
  FROM date_spine, bounds
  WHERE spine_date < bounds.max_d
),
completed_daily AS (
  SELECT
    order_date,
    COUNT(*) AS order_count,
    SUM(COALESCE(amount, 0.0)) AS total_revenue
  FROM daily_orders
  WHERE status = 'completed'
  GROUP BY order_date
)
SELECT
  s.spine_date,
  COALESCE(c.order_count, 0) AS order_count,
  ROUND(COALESCE(c.total_revenue, 0.0), 2) AS total_revenue
FROM date_spine s
LEFT JOIN completed_daily c ON s.spine_date = c.order_date
ORDER BY s.spine_date ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'daily_orders',
            columns: [
              { name: 'order_id', type: 'INT' },
              { name: 'order_date', type: 'DATE' },
              { name: 'status', type: 'VARCHAR' },
              { name: 'amount', type: 'DOUBLE' },
            ],
            rows: [
              [1, '2025-05-01', 'completed', 120.5],
              [2, '2025-05-01', 'completed', 45.25],
              [3, '2025-05-03', 'completed', 89.0],
              [4, '2025-05-04', 'cancelled', 200.0],
              [5, '2025-05-06', 'completed', 150.75],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'daily_orders',
            columns: [
              { name: 'order_id', type: 'INT' },
              { name: 'order_date', type: 'DATE' },
              { name: 'status', type: 'VARCHAR' },
              { name: 'amount', type: 'DOUBLE' },
            ],
            rows: [
              [11, '2025-06-01', 'cancelled', 50.0],
              [12, '2025-06-02', 'completed', null],
              [13, '2025-06-04', 'completed', 19.995],
              [14, '2025-06-04', 'refunded', 40.0],
              [15, '2025-06-05', 'completed', 0.0],
            ],
          },
        ],
      },
    ],
  },

  // 4. Medium 2
  {
    id: 'sql-ct4-org-chart-depth',
    title: 'Org Chart Depth & Reporting Chain Path',
    difficulty: 'Medium',
    category: 'CTEs & Subqueries',
    topic: 'WITH RECURSIVE / Org Hierarchy',
    description: `HR needs a flattened directory showing every employee's depth in the org chart and their full reporting path from the top executive.

Given \`org_nodes\` (\`node_id\`, \`emp_name\`, \`role_title\`, \`manager_id\`), root executives have \`manager_id IS NULL\` and \`depth = 0\`. Direct reports of an employee at depth \`d\` have \`depth = d + 1\`. Build \`chain_path\` by joining \`emp_name\` values from root to employee with \`' > '\` (e.g., \`'Alice > Bob > Carol'\`).

Return exact columns: \`node_id\`, \`emp_name\`, \`depth\`, \`chain_path\`.
Order by \`depth ASC, chain_path ASC, node_id ASC\`.`,
    orderMatters: true,
    hint: 'Seed the WITH RECURSIVE CTE with manager_id IS NULL at depth 0 and chain_path = emp_name, then join children on e.manager_id = p.node_id.',
    solutionSql: `WITH RECURSIVE org_tree AS (
  SELECT
    node_id,
    emp_name,
    0 AS depth,
    emp_name AS chain_path
  FROM org_nodes
  WHERE manager_id IS NULL
  UNION ALL
  SELECT
    e.node_id,
    e.emp_name,
    t.depth + 1 AS depth,
    t.chain_path || ' > ' || e.emp_name AS chain_path
  FROM org_nodes e
  JOIN org_tree t ON e.manager_id = t.node_id
)
SELECT node_id, emp_name, depth, chain_path
FROM org_tree
ORDER BY depth ASC, chain_path ASC, node_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'org_nodes',
            columns: [
              { name: 'node_id', type: 'INT' },
              { name: 'emp_name', type: 'VARCHAR' },
              { name: 'role_title', type: 'VARCHAR' },
              { name: 'manager_id', type: 'INT' },
            ],
            rows: [
              [1, 'Alice', 'CEO', null],
              [2, 'Bob', 'VP Eng', 1],
              [3, 'Carol', 'VP Product', 1],
              [4, 'Dave', 'Staff Eng', 2],
              [5, 'Eve', 'Data Lead', 2],
              [6, 'Frank', 'PM', 3],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'org_nodes',
            columns: [
              { name: 'node_id', type: 'INT' },
              { name: 'emp_name', type: 'VARCHAR' },
              { name: 'role_title', type: 'VARCHAR' },
              { name: 'manager_id', type: 'INT' },
            ],
            rows: [
              [10, 'Zoe', 'Co-CEO', null],
              [20, 'Aaron', 'Co-CEO', null],
              [21, 'Mia', 'Director', 20],
              [22, 'Mia', 'Manager', 21],
              [23, 'Liam', 'Analyst', 22],
              [11, 'Noah', 'Advisor', 10],
            ],
          },
        ],
      },
    ],
  },

  // 5. Medium 3
  {
    id: 'sql-ct4-multi-stage-conversion',
    title: 'Multi-Stage Ordered Conversion Funnel',
    difficulty: 'Medium',
    category: 'CTEs & Subqueries',
    topic: 'Multi-Stage Conversion CTEs',
    description: `Growth analytics measures strict sequential conversion across three stages: \`'landing'\` -> \`'trial'\` -> \`'subscribed'\`.

Given \`funnel_events\` (\`event_id\`, \`user_id\`, \`campaign\`, \`stage\`, \`event_ts\`), for each \`(campaign, user_id)\`:
1. A user enters stage 1 (\`landing\`) at their earliest \`'landing'\` \`event_ts\`.
2. They qualify for stage 2 (\`trial\`) if they also have a \`'trial'\` event in the same \`campaign\` with \`event_ts >= first_landing_ts\` (take their earliest qualifying \`trial\` timestamp).
3. They qualify for stage 3 (\`subscribed\`) if they qualified for stage 2 AND have a \`'subscribed'\` event in the same \`campaign\` with \`event_ts >= first_trial_ts\`.

Aggregate per \`campaign\` (for all campaigns with >= 1 landing user) returning:
\`campaign\`, \`landing_users\`, \`trial_users\`, \`subscribed_users\`, \`trial_conv_pct\` (\`ROUND(trial_users * 100.0 / NULLIF(landing_users, 0), 2)\`), \`overall_conv_pct\` (\`ROUND(subscribed_users * 100.0 / NULLIF(landing_users, 0), 2)\`).
Order by \`overall_conv_pct DESC, trial_conv_pct DESC, campaign ASC\`.`,
    orderMatters: true,
    hint: 'Chain three CTEs: s1 (MIN landing ts per campaign, user_id), s2 (MIN trial ts >= s1.ts), s3 (distinct users with subscribed ts >= s2.ts), then LEFT JOIN and aggregate.',
    solutionSql: `WITH s1_landing AS (
  SELECT
    campaign,
    user_id,
    MIN(CAST(event_ts AS TIMESTAMP)) AS landing_ts
  FROM funnel_events
  WHERE stage = 'landing'
  GROUP BY campaign, user_id
),
s2_trial AS (
  SELECT
    l.campaign,
    l.user_id,
    MIN(CAST(f.event_ts AS TIMESTAMP)) AS trial_ts
  FROM s1_landing l
  JOIN funnel_events f
    ON f.campaign = l.campaign
   AND f.user_id = l.user_id
   AND f.stage = 'trial'
   AND CAST(f.event_ts AS TIMESTAMP) >= l.landing_ts
  GROUP BY l.campaign, l.user_id
),
s3_subscribed AS (
  SELECT DISTINCT
    t.campaign,
    t.user_id
  FROM s2_trial t
  JOIN funnel_events f
    ON f.campaign = t.campaign
   AND f.user_id = t.user_id
   AND f.stage = 'subscribed'
   AND CAST(f.event_ts AS TIMESTAMP) >= t.trial_ts
)
SELECT
  l.campaign,
  COUNT(DISTINCT l.user_id) AS landing_users,
  COUNT(DISTINCT t.user_id) AS trial_users,
  COUNT(DISTINCT s.user_id) AS subscribed_users,
  ROUND(COUNT(DISTINCT t.user_id) * 100.0 / NULLIF(COUNT(DISTINCT l.user_id), 0), 2) AS trial_conv_pct,
  ROUND(COUNT(DISTINCT s.user_id) * 100.0 / NULLIF(COUNT(DISTINCT l.user_id), 0), 2) AS overall_conv_pct
FROM s1_landing l
LEFT JOIN s2_trial t
  ON l.campaign = t.campaign AND l.user_id = t.user_id
LEFT JOIN s3_subscribed s
  ON t.campaign = s.campaign AND t.user_id = s.user_id
GROUP BY l.campaign
ORDER BY overall_conv_pct DESC, trial_conv_pct DESC, l.campaign ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'funnel_events',
            columns: [
              { name: 'event_id', type: 'INT' },
              { name: 'user_id', type: 'INT' },
              { name: 'campaign', type: 'VARCHAR' },
              { name: 'stage', type: 'VARCHAR' },
              { name: 'event_ts', type: 'VARCHAR' },
            ],
            rows: [
              [1, 10, 'spring_search', 'landing', '2025-04-01 09:00:00'],
              [2, 10, 'spring_search', 'trial', '2025-04-01 09:15:00'],
              [3, 10, 'spring_search', 'subscribed', '2025-04-03 10:00:00'],
              [4, 11, 'spring_search', 'landing', '2025-04-01 10:00:00'],
              [5, 11, 'spring_search', 'trial', '2025-04-02 12:00:00'],
              [6, 12, 'spring_search', 'landing', '2025-04-02 08:00:00'],
              [7, 20, 'social_video', 'landing', '2025-04-01 11:00:00'],
              [8, 21, 'social_video', 'landing', '2025-04-02 14:00:00'],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'funnel_events',
            columns: [
              { name: 'event_id', type: 'INT' },
              { name: 'user_id', type: 'INT' },
              { name: 'campaign', type: 'VARCHAR' },
              { name: 'stage', type: 'VARCHAR' },
              { name: 'event_ts', type: 'VARCHAR' },
            ],
            rows: [
              [101, 30, 'email_blast', 'trial', '2025-05-01 08:00:00'],
              [102, 30, 'email_blast', 'landing', '2025-05-01 09:00:00'],
              [103, 30, 'email_blast', 'subscribed', '2025-05-02 10:00:00'],
              [104, 31, 'email_blast', 'landing', '2025-05-01 10:00:00'],
              [105, 31, 'email_blast', 'trial', '2025-05-01 10:00:00'],
              [106, 40, 'partner_ref', 'subscribed', '2025-05-01 12:00:00'],
              [107, 41, 'partner_ref', 'landing', '2025-05-01 12:00:00'],
            ],
          },
        ],
      },
    ],
  },

  // 6. Medium 4
  {
    id: 'sql-ct4-category-hierarchy-path',
    title: 'Taxonomy Breadcrumb Path & Leaf Detection',
    difficulty: 'Medium',
    category: 'CTEs & Subqueries',
    topic: 'WITH RECURSIVE / Taxonomy Tree',
    description: `E-commerce search indexing requires the full breadcrumb path for every category and a flag identifying leaf categories.

Given \`categories\` (\`cat_id\`, \`cat_name\`, \`parent_cat_id\`), root categories have \`parent_cat_id IS NULL\`. Using \`WITH RECURSIVE\`, build \`breadcrumb\` by joining ancestor \`cat_name\`s with \`' / '\` (e.g., \`'Electronics / Audio / Headphones'\`). Set \`is_leaf\` to \`TRUE\` if no other category has \`parent_cat_id = cat_id\`, else \`FALSE\`.

Return exact columns: \`cat_id\`, \`cat_name\`, \`breadcrumb\`, \`is_leaf\`.
Order by \`breadcrumb ASC, cat_id ASC\`.`,
    orderMatters: true,
    hint: 'Build the breadcrumb path in a WITH RECURSIVE CTE starting from parent_cat_id IS NULL, then use NOT EXISTS to compute is_leaf.',
    solutionSql: `WITH RECURSIVE cat_paths AS (
  SELECT
    cat_id,
    cat_name,
    cat_name AS breadcrumb
  FROM categories
  WHERE parent_cat_id IS NULL
  UNION ALL
  SELECT
    c.cat_id,
    c.cat_name,
    p.breadcrumb || ' / ' || c.cat_name AS breadcrumb
  FROM categories c
  JOIN cat_paths p ON c.parent_cat_id = p.cat_id
)
SELECT
  cp.cat_id,
  cp.cat_name,
  cp.breadcrumb,
  NOT EXISTS (
    SELECT 1
    FROM categories child
    WHERE child.parent_cat_id = cp.cat_id
  ) AS is_leaf
FROM cat_paths cp
ORDER BY cp.breadcrumb ASC, cp.cat_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'categories',
            columns: [
              { name: 'cat_id', type: 'INT' },
              { name: 'cat_name', type: 'VARCHAR' },
              { name: 'parent_cat_id', type: 'INT' },
            ],
            rows: [
              [1, 'Electronics', null],
              [2, 'Audio', 1],
              [3, 'Headphones', 2],
              [4, 'Speakers', 2],
              [5, 'Home', null],
              [6, 'Lighting', 5],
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
              { name: 'cat_id', type: 'INT' },
              { name: 'cat_name', type: 'VARCHAR' },
              { name: 'parent_cat_id', type: 'INT' },
            ],
            rows: [
              [10, 'Books', null],
              [20, 'Gift Cards', null],
              [30, 'Apparel', null],
              [31, 'Footwear', 30],
              [32, 'Running', 31],
              [33, 'Trail', 32],
            ],
          },
        ],
      },
    ],
  },

  // 7. Medium 5
  {
    id: 'sql-ct4-cohort-first-second-order',
    title: 'First-to-Second Order Latency by Channel',
    difficulty: 'Medium',
    category: 'CTEs & Subqueries',
    topic: 'Chained CTEs / Repeat Purchase',
    description: `Retention marketing wants to know how quickly customers place a second order based on their acquisition channel.

Given \`customer_orders\` (\`order_id\`, \`customer_id\`, \`channel\`, \`order_date\`, \`amount\`), consider only valid orders where \`amount > 0\`. Rank each customer's valid orders by \`order_date ASC, order_id ASC\`. For customers with **at least 2** valid orders, group by their **first** order's \`channel\` and compute:
- \`repeat_customers\`: count of customers who placed a 2nd valid order
- \`avg_days_to_second\`: \`ROUND(AVG(DATEDIFF('day', first_date, second_date)), 2)\`
- \`avg_second_amount\`: \`ROUND(AVG(second_amount), 2)\`

Return exact columns: \`channel\`, \`repeat_customers\`, \`avg_days_to_second\`, \`avg_second_amount\`.
Order by \`repeat_customers DESC, channel ASC\`.`,
    orderMatters: true,
    hint: 'Filter amount > 0 in a CTE with ROW_NUMBER() per customer, split into first_orders (rn = 1) and second_orders (rn = 2), join on customer_id, and group by first_orders.channel.',
    solutionSql: `WITH ranked_orders AS (
  SELECT
    order_id,
    customer_id,
    channel,
    order_date,
    amount,
    ROW_NUMBER() OVER (
      PARTITION BY customer_id
      ORDER BY order_date ASC, order_id ASC
    ) AS rn
  FROM customer_orders
  WHERE amount > 0
),
first_orders AS (
  SELECT customer_id, channel, order_date AS first_date
  FROM ranked_orders
  WHERE rn = 1
),
second_orders AS (
  SELECT customer_id, order_date AS second_date, amount AS second_amount
  FROM ranked_orders
  WHERE rn = 2
)
SELECT
  f.channel,
  COUNT(*) AS repeat_customers,
  ROUND(AVG(DATEDIFF('day', f.first_date, s.second_date)), 2) AS avg_days_to_second,
  ROUND(AVG(s.second_amount), 2) AS avg_second_amount
FROM first_orders f
JOIN second_orders s ON f.customer_id = s.customer_id
GROUP BY f.channel
ORDER BY repeat_customers DESC, f.channel ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'customer_orders',
            columns: [
              { name: 'order_id', type: 'INT' },
              { name: 'customer_id', type: 'INT' },
              { name: 'channel', type: 'VARCHAR' },
              { name: 'order_date', type: 'DATE' },
              { name: 'amount', type: 'DOUBLE' },
            ],
            rows: [
              [1, 100, 'organic', '2025-01-01', 50.0],
              [2, 100, 'email', '2025-01-11', 80.0],
              [3, 101, 'organic', '2025-01-05', 40.0],
              [4, 101, 'organic', '2025-01-20', 60.0],
              [5, 102, 'paid_social', '2025-01-03', 30.0],
              [6, 102, 'paid_social', '2025-01-08', 45.0],
              [7, 103, 'paid_social', '2025-01-10', 100.0],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'customer_orders',
            columns: [
              { name: 'order_id', type: 'INT' },
              { name: 'customer_id', type: 'INT' },
              { name: 'channel', type: 'VARCHAR' },
              { name: 'order_date', type: 'DATE' },
              { name: 'amount', type: 'DOUBLE' },
            ],
            rows: [
              [10, 200, 'referral', '2025-02-01', 0.0],
              [11, 200, 'direct', '2025-02-02', 25.0],
              [12, 200, 'email', '2025-02-02', 75.0],
              [13, 201, 'affiliate', '2025-02-05', -10.0],
              [14, 201, 'affiliate', '2025-02-06', 50.0],
              [15, 202, 'affiliate', '2025-02-01', 30.0],
              [16, 202, 'affiliate', '2025-02-11', 40.0],
            ],
          },
        ],
      },
    ],
  },

  // 8. Hard 1
  {
    id: 'sql-ct4-bom-rollup',
    title: 'Bill of Materials Component Cost Rollup',
    difficulty: 'Hard',
    category: 'CTEs & Subqueries',
    topic: 'WITH RECURSIVE / Bill of Materials',
    description: `Manufacturing needs the total raw material cost for every finished top-level assembly.

Given \`parts\` (\`part_id\`, \`part_name\`, \`unit_cost\`) and \`bom_edges\` (\`parent_part_id\`, \`child_part_id\`, \`qty\`):
- **Top-level assemblies** are parts that appear as \`parent_part_id\` in \`bom_edges\` and **never** appear as \`child_part_id\`.
- **Leaf components** are parts that **never** appear as \`parent_part_id\` in \`bom_edges\`; only leaf components have a non-\`NULL\` \`unit_cost\`.
- Using \`WITH RECURSIVE\`, traverse every path from each top-level assembly down to its leaf components, multiplying \`qty\` along each edge.

Return \`assembly_id\`, \`assembly_name\`, \`distinct_leaf_parts\` (count of distinct leaf \`part_id\`s used), and \`total_bom_cost\` (\`ROUND(SUM(path_qty * unit_cost), 2)\`).
Order by \`total_bom_cost DESC, assembly_id ASC\`.`,
    orderMatters: true,
    hint: 'Seed the recursive CTE with top-level assemblies and edge qty, multiply path_qty * e.qty at each child hop, then filter to leaf nodes and aggregate by assembly_id.',
    solutionSql: `WITH RECURSIVE top_assemblies AS (
  SELECT DISTINCT p.part_id, p.part_name
  FROM parts p
  WHERE EXISTS (SELECT 1 FROM bom_edges e WHERE e.parent_part_id = p.part_id)
    AND NOT EXISTS (SELECT 1 FROM bom_edges e WHERE e.child_part_id = p.part_id)
),
bom_paths AS (
  SELECT
    t.part_id AS assembly_id,
    t.part_name AS assembly_name,
    e.child_part_id AS current_part_id,
    CAST(e.qty AS DOUBLE) AS path_qty
  FROM top_assemblies t
  JOIN bom_edges e ON e.parent_part_id = t.part_id
  UNION ALL
  SELECT
    bp.assembly_id,
    bp.assembly_name,
    e.child_part_id AS current_part_id,
    bp.path_qty * e.qty AS path_qty
  FROM bom_paths bp
  JOIN bom_edges e ON e.parent_part_id = bp.current_part_id
)
SELECT
  bp.assembly_id,
  bp.assembly_name,
  COUNT(DISTINCT p.part_id) AS distinct_leaf_parts,
  ROUND(SUM(bp.path_qty * p.unit_cost), 2) AS total_bom_cost
FROM bom_paths bp
JOIN parts p ON bp.current_part_id = p.part_id
WHERE NOT EXISTS (
  SELECT 1 FROM bom_edges e WHERE e.parent_part_id = p.part_id
)
GROUP BY bp.assembly_id, bp.assembly_name
ORDER BY total_bom_cost DESC, bp.assembly_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'parts',
            columns: [
              { name: 'part_id', type: 'INT' },
              { name: 'part_name', type: 'VARCHAR' },
              { name: 'unit_cost', type: 'DOUBLE' },
            ],
            rows: [
              [1, 'Drone_Pro', null],
              [2, 'Drone_Mini', null],
              [3, 'Motor_Module', null],
              [4, 'Copper_Coil', 4.5],
              [5, 'Rotor_Blade', 2.0],
              [6, 'Carbon_Frame', 35.0],
            ],
          },
          {
            name: 'bom_edges',
            columns: [
              { name: 'parent_part_id', type: 'INT' },
              { name: 'child_part_id', type: 'INT' },
              { name: 'qty', type: 'INT' },
            ],
            rows: [
              [1, 3, 4],
              [1, 6, 1],
              [2, 3, 2],
              [2, 5, 2],
              [3, 4, 2],
              [3, 5, 1],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'parts',
            columns: [
              { name: 'part_id', type: 'INT' },
              { name: 'part_name', type: 'VARCHAR' },
              { name: 'unit_cost', type: 'DOUBLE' },
            ],
            rows: [
              [10, 'Kit_Alpha', null],
              [11, 'Kit_Beta', null],
              [12, 'Sub_Pack', null],
              [13, 'Bracket', null],
              [14, 'Bolt_M4', 0.25],
              [15, 'Steel_Plate', 12.5],
            ],
          },
          {
            name: 'bom_edges',
            columns: [
              { name: 'parent_part_id', type: 'INT' },
              { name: 'child_part_id', type: 'INT' },
              { name: 'qty', type: 'INT' },
            ],
            rows: [
              [10, 12, 2],
              [10, 14, 4],
              [11, 12, 2],
              [11, 14, 4],
              [12, 13, 1],
              [12, 15, 1],
              [13, 14, 3],
            ],
          },
        ],
      },
    ],
  },

  // 9. Hard 2
  {
    id: 'sql-ct4-recursive-dependencies-depth',
    title: 'DAG Task Longest Path Depth & Ancestor Count',
    difficulty: 'Hard',
    category: 'CTEs & Subqueries',
    topic: 'WITH RECURSIVE / DAG Traversal',
    description: `An orchestrator schedules data pipeline tasks in stages based on their dependency DAG.

Given \`dag_tasks\` (\`task_id\`, \`task_name\`) and \`task_deps\` (\`task_id\`, \`depends_on_id\`), entry tasks (tasks with no rows in \`task_deps\`) have \`longest_path_depth = 1\` and \`upstream_count = 0\`. For any downstream task, \`longest_path_depth\` is the length (in nodes) of the longest path from any entry task to it, and \`upstream_count\` is the count of **distinct** upstream ancestor tasks (direct and indirect).

Return exact columns: \`task_id\`, \`task_name\`, \`longest_path_depth\`, \`upstream_count\`.
Order by \`longest_path_depth ASC, upstream_count DESC, task_id ASC\`.`,
    orderMatters: true,
    hint: 'Use a recursive CTE from entry tasks tracking (ancestor_id or path nodes, task_id, depth), then take MAX(depth) and COUNT(DISTINCT upstream) per task.',
    solutionSql: `WITH RECURSIVE entry_tasks AS (
  SELECT t.task_id
  FROM dag_tasks t
  WHERE NOT EXISTS (
    SELECT 1 FROM task_deps d WHERE d.task_id = t.task_id
  )
),
dag_walk AS (
  SELECT
    e.task_id AS root_id,
    e.task_id AS curr_id,
    1 AS depth
  FROM entry_tasks e
  UNION ALL
  SELECT
    w.root_id,
    d.task_id AS curr_id,
    w.depth + 1 AS depth
  FROM dag_walk w
  JOIN task_deps d ON d.depends_on_id = w.curr_id
),
ancestors AS (
  SELECT task_id, depends_on_id AS ancestor_id
  FROM task_deps
  UNION
  SELECT a.task_id, d.depends_on_id AS ancestor_id
  FROM ancestors a
  JOIN task_deps d ON a.ancestor_id = d.task_id
),
depth_stats AS (
  SELECT curr_id AS task_id, MAX(depth) AS longest_path_depth
  FROM dag_walk
  GROUP BY curr_id
),
anc_stats AS (
  SELECT task_id, COUNT(DISTINCT ancestor_id) AS upstream_count
  FROM ancestors
  GROUP BY task_id
)
SELECT
  t.task_id,
  t.task_name,
  ds.longest_path_depth,
  COALESCE(a.upstream_count, 0) AS upstream_count
FROM dag_tasks t
JOIN depth_stats ds ON t.task_id = ds.task_id
LEFT JOIN anc_stats a ON t.task_id = a.task_id
ORDER BY ds.longest_path_depth ASC, upstream_count DESC, t.task_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'dag_tasks',
            columns: [
              { name: 'task_id', type: 'INT' },
              { name: 'task_name', type: 'VARCHAR' },
            ],
            rows: [
              [1, 'ingest_users'],
              [2, 'clean_users'],
              [3, 'enrich_geo'],
              [4, 'build_features'],
              [5, 'train_model'],
              [6, 'publish_metrics'],
            ],
          },
          {
            name: 'task_deps',
            columns: [
              { name: 'task_id', type: 'INT' },
              { name: 'depends_on_id', type: 'INT' },
            ],
            rows: [
              [2, 1],
              [3, 1],
              [4, 2],
              [4, 3],
              [5, 4],
              [6, 1],
              [6, 5],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'dag_tasks',
            columns: [
              { name: 'task_id', type: 'INT' },
              { name: 'task_name', type: 'VARCHAR' },
            ],
            rows: [
              [10, 'src_a'],
              [11, 'src_b'],
              [12, 'mid_a'],
              [13, 'mid_b'],
              [14, 'join_all'],
              [15, 'standalone'],
            ],
          },
          {
            name: 'task_deps',
            columns: [
              { name: 'task_id', type: 'INT' },
              { name: 'depends_on_id', type: 'INT' },
            ],
            rows: [
              [12, 10],
              [13, 12],
              [14, 13],
              [14, 11],
            ],
          },
        ],
      },
    ],
  },

  // 10. Hard 3
  {
    id: 'sql-ct4-chained-kpi-outliers',
    title: 'Pareto 80% Cumulative Category Revenue Customers',
    difficulty: 'Hard',
    category: 'CTEs & Subqueries',
    topic: 'Multi-CTE / Pareto Cutoff',
    description: `Account managers want to identify the top customers driving up to 80% of settled revenue in each product category.

Given \`sales_txns\` (\`txn_id\`, \`customer_id\`, \`category\`, \`net_amount\`, \`status\`):
1. Keep only rows where \`status = 'settled'\` and \`net_amount > 0\`.
2. Aggregate \`customer_rev\` per \`(category, customer_id)\`.
3. Within each \`category\`, order customers by \`customer_rev DESC, customer_id ASC\` and compute \`category_share_pct\` and running \`cum_share_pct\` (from \`0\` to \`100\`).
4. Keep the minimal prefix of customers per category needed to reach at least \`80.00%\` (i.e., rows where the **prior** cumulative share ratio was strictly \`< 0.80\`).

Return exact columns: \`category\`, \`customer_id\`, \`customer_rev\` (\`ROUND(..., 2)\`), \`category_share_pct\` (\`ROUND(..., 2)\`), \`cum_share_pct\` (\`ROUND(..., 2)\`).
Order by \`category ASC, customer_rev DESC, customer_id ASC\`.`,
    orderMatters: true,
    hint: 'Compute customer_rev and category_total in CTEs, compute running sum with ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW, and filter where (running_sum - customer_rev) / category_total < 0.80.',
    solutionSql: `WITH cust_cat AS (
  SELECT
    category,
    customer_id,
    SUM(net_amount) AS customer_rev
  FROM sales_txns
  WHERE status = 'settled' AND net_amount > 0
  GROUP BY category, customer_id
),
with_totals AS (
  SELECT
    category,
    customer_id,
    customer_rev,
    SUM(customer_rev) OVER (PARTITION BY category) AS cat_total,
    SUM(customer_rev) OVER (
      PARTITION BY category
      ORDER BY customer_rev DESC, customer_id ASC
      ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
    ) AS running_rev
  FROM cust_cat
)
SELECT
  category,
  customer_id,
  ROUND(customer_rev, 2) AS customer_rev,
  ROUND(customer_rev * 100.0 / cat_total, 2) AS category_share_pct,
  ROUND(running_rev * 100.0 / cat_total, 2) AS cum_share_pct
FROM with_totals
WHERE (running_rev - customer_rev) / cat_total < 0.80
ORDER BY category ASC, customer_rev DESC, customer_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'sales_txns',
            columns: [
              { name: 'txn_id', type: 'INT' },
              { name: 'customer_id', type: 'INT' },
              { name: 'category', type: 'VARCHAR' },
              { name: 'net_amount', type: 'DOUBLE' },
              { name: 'status', type: 'VARCHAR' },
            ],
            rows: [
              [1, 101, 'Cloud', 500.0, 'settled'],
              [2, 102, 'Cloud', 300.0, 'settled'],
              [3, 103, 'Cloud', 150.0, 'settled'],
              [4, 104, 'Cloud', 50.0, 'settled'],
              [5, 201, 'Storage', 600.0, 'settled'],
              [6, 202, 'Storage', 250.0, 'settled'],
              [7, 203, 'Storage', 150.0, 'settled'],
              [8, 204, 'Storage', 400.0, 'cancelled'],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'sales_txns',
            columns: [
              { name: 'txn_id', type: 'INT' },
              { name: 'customer_id', type: 'INT' },
              { name: 'category', type: 'VARCHAR' },
              { name: 'net_amount', type: 'DOUBLE' },
              { name: 'status', type: 'VARCHAR' },
            ],
            rows: [
              [11, 301, 'AI', 400.0, 'settled'],
              [12, 302, 'AI', 400.0, 'settled'],
              [13, 303, 'AI', 200.0, 'settled'],
              [14, 304, 'AI', -50.0, 'settled'],
              [15, 401, 'Security', 100.0, 'settled'],
              [16, 401, 'Security', 50.0, 'settled'],
              [17, 402, 'Security', 0.0, 'settled'],
            ],
          },
        ],
      },
    ],
  },

  // ============================================================================
  // CATEGORY 2: Data Cleaning & ETL SQL (15 problems: 5 Easy, 7 Medium, 3 Hard)
  // ============================================================================

  // 11. Easy 1
  {
    id: 'sql-et2-trim-normalize-emails',
    title: 'Trim & Normalize CRM Contact Emails',
    difficulty: 'Easy',
    category: 'Data Cleaning & ETL SQL',
    topic: 'TRIM / LOWER Email Normalization',
    description: `CRM imports contain messy whitespace and inconsistent casing in contact names and email addresses.

Given \`raw_contacts\` (\`contact_id\`, \`full_name\`, \`raw_email\`), clean \`clean_name = TRIM(full_name)\` and \`clean_email = LOWER(TRIM(raw_email))\`. Exclude rows where \`raw_email\` is \`NULL\` or becomes empty (\`''\`) after trimming.

Return exact columns: \`contact_id\`, \`clean_name\`, \`clean_email\`.
Order by \`contact_id ASC\`.`,
    orderMatters: true,
    hint: 'Use TRIM(full_name) and LOWER(TRIM(raw_email)), and filter WHERE raw_email IS NOT NULL AND TRIM(raw_email) <> \'\'.',
    solutionSql: `SELECT
  contact_id,
  TRIM(full_name) AS clean_name,
  LOWER(TRIM(raw_email)) AS clean_email
FROM raw_contacts
WHERE raw_email IS NOT NULL
  AND TRIM(raw_email) <> ''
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
              { name: 'raw_email', type: 'VARCHAR' },
            ],
            rows: [
              [1, '  Alice Gomez ', ' Alice.Gomez@Example.COM  '],
              [2, 'Bob Kim', 'BOB.KIM@CORP.IO'],
              [3, '  Cara Lin', null],
              [4, 'Dan Wu  ', 'dan.wu@startup.dev'],
              [5, 'Eva Roy', '   '],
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
              { name: 'raw_email', type: 'VARCHAR' },
            ],
            rows: [
              [10, '  ', ''],
              [11, '  Mia Chen  ', '  MIA@DOMAIN.ORG'],
              [12, 'Leo Park', '   '],
              [13, 'Zoe Patel', 'Zoe.Patel@Domain.ORG '],
              [14, 'Max Hill', 'max@hill.co'],
            ],
          },
        ],
      },
    ],
  },

  // 12. Easy 2
  {
    id: 'sql-et2-coalesce-nullif-zero',
    title: 'Zero-Safe Unit Cost With COALESCE & NULLIF',
    difficulty: 'Easy',
    category: 'Data Cleaning & ETL SQL',
    topic: 'COALESCE / NULLIF Zero Handling',
    description: `Manufacturing batch logs sometimes omit \`total_cost\` or record \`0\` \`units_produced\`, which causes division-by-zero errors in downstream pipelines.

Given \`batch_runs\` (\`batch_id\`, \`sku\`, \`total_cost\`, \`units_produced\`, \`fallback_cost\`), compute:
- \`effective_total_cost = ROUND(COALESCE(total_cost, fallback_cost, 0.0), 2)\`
- \`unit_cost = ROUND(COALESCE(total_cost, fallback_cost, 0.0) / NULLIF(units_produced, 0), 2)\`

Return exact columns: \`batch_id\`, \`sku\`, \`effective_total_cost\`, \`unit_cost\`.
Order by \`batch_id ASC\`.`,
    orderMatters: true,
    hint: 'Wrap units_produced in NULLIF(units_produced, 0) before dividing so zero units safely produce NULL instead of an error.',
    solutionSql: `SELECT
  batch_id,
  sku,
  ROUND(COALESCE(total_cost, fallback_cost, 0.0), 2) AS effective_total_cost,
  ROUND(COALESCE(total_cost, fallback_cost, 0.0) / NULLIF(units_produced, 0), 2) AS unit_cost
FROM batch_runs
ORDER BY batch_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'batch_runs',
            columns: [
              { name: 'batch_id', type: 'INT' },
              { name: 'sku', type: 'VARCHAR' },
              { name: 'total_cost', type: 'DOUBLE' },
              { name: 'units_produced', type: 'INT' },
              { name: 'fallback_cost', type: 'DOUBLE' },
            ],
            rows: [
              [1, 'WIDGET-A', 500.0, 25, 450.0],
              [2, 'WIDGET-B', null, 10, 125.5],
              [3, 'WIDGET-C', 300.0, 0, 300.0],
              [4, 'WIDGET-D', 199.0, 3, 200.0],
              [5, 'WIDGET-E', null, 5, null],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'batch_runs',
            columns: [
              { name: 'batch_id', type: 'INT' },
              { name: 'sku', type: 'VARCHAR' },
              { name: 'total_cost', type: 'DOUBLE' },
              { name: 'units_produced', type: 'INT' },
              { name: 'fallback_cost', type: 'DOUBLE' },
            ],
            rows: [
              [10, 'GEAR-1', null, null, null],
              [11, 'GEAR-2', 0.0, 4, 100.0],
              [12, 'GEAR-3', null, 0, 80.0],
              [13, 'GEAR-4', 10.0, 3, 99.0],
              [14, 'GEAR-5', 45.678, 2, null],
            ],
          },
        ],
      },
    ],
  },

  // 13. Easy 3
  {
    id: 'sql-et2-phone-digits-cleanup',
    title: 'Normalize US Phone Numbers to 10 Digits',
    difficulty: 'Easy',
    category: 'Data Cleaning & ETL SQL',
    topic: 'REGEXP_REPLACE / Phone Cleanup',
    description: `User profiles store phone numbers with inconsistent parentheses, dashes, dots, spaces, and optional leading country code \`1\`.

Given \`raw_phones\` (\`user_id\`, \`raw_phone\`), strip all non-digit characters using \`REGEXP_REPLACE\`.
- If the cleaned digit string has length \`11\` and starts with \`'1'\`, strip that leading \`'1'\` so it becomes \`10\` digits.
- Keep **only** rows whose resulting cleaned string has exact length \`10\`.

Return exact columns: \`user_id\`, \`clean_phone\`.
Order by \`user_id ASC\`.`,
    orderMatters: true,
    hint: 'Strip non-digits with REGEXP_REPLACE(raw_phone, \'[^0-9]\', \'\', \'g\'), normalize 11-digit strings starting with \'1\' via SUBSTR(..., 2), then filter LENGTH = 10.',
    solutionSql: `WITH digits_only AS (
  SELECT
    user_id,
    REGEXP_REPLACE(raw_phone, '[^0-9]', '', 'g') AS digits
  FROM raw_phones
  WHERE raw_phone IS NOT NULL
),
normalized AS (
  SELECT
    user_id,
    CASE
      WHEN LENGTH(digits) = 11 AND STARTS_WITH(digits, '1') THEN SUBSTR(digits, 2)
      ELSE digits
    END AS clean_phone
  FROM digits_only
)
SELECT user_id, clean_phone
FROM normalized
WHERE LENGTH(clean_phone) = 10
ORDER BY user_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'raw_phones',
            columns: [
              { name: 'user_id', type: 'INT' },
              { name: 'raw_phone', type: 'VARCHAR' },
            ],
            rows: [
              [1, '(415) 555-0192'],
              [2, '+1-800-555-0144'],
              [3, '650.555.0110'],
              [4, '555-0199'],
              [5, null],
              [6, ' 1 212 555 0177 '],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'raw_phones',
            columns: [
              { name: 'user_id', type: 'INT' },
              { name: 'raw_phone', type: 'VARCHAR' },
            ],
            rows: [
              [10, '+2-800-555-0100'],
              [11, ''],
              [12, 'abc-def-ghij'],
              [13, '1 (312) 555-0188'],
              [14, '4045550123 ext 9'],
              [15, '999-555-0101'],
            ],
          },
        ],
      },
    ],
  },

  // 14. Easy 4
  {
    id: 'sql-et2-nullif-blank-strings',
    title: 'Replace Blank & Sentinel Placeholders With NULL',
    difficulty: 'Easy',
    category: 'Data Cleaning & ETL SQL',
    topic: 'NULLIF / Placeholder Standardization',
    description: `Legacy CSV exports use \`''\`, whitespace, or \`'N/A'\` (any casing) instead of SQL \`NULL\`.

Given \`raw_leads\` (\`lead_id\`, \`company\`, \`industry\`, \`source_tag\`), trim each text column and convert \`''\` and case-insensitive \`'N/A'\` to \`NULL\`.
- Exclude rows where the cleaned \`company\` is \`NULL\`.
- Default missing \`industry\` to \`'Unknown'\` via \`COALESCE\`.
- Leave missing \`source_tag\` as \`NULL\`.

Return exact columns: \`lead_id\`, \`company\`, \`industry\`, \`source_tag\`.
Order by \`lead_id ASC\`.`,
    orderMatters: true,
    hint: 'Use NULLIF(NULLIF(TRIM(col), \'\'), \'N/A\') or CASE WHEN UPPER(TRIM(col)) IN (\'\', \'N/A\') THEN NULL ELSE TRIM(col) END.',
    solutionSql: `WITH cleaned AS (
  SELECT
    lead_id,
    CASE WHEN UPPER(TRIM(company)) IN ('', 'N/A') THEN NULL ELSE TRIM(company) END AS company,
    COALESCE(
      CASE WHEN UPPER(TRIM(industry)) IN ('', 'N/A') THEN NULL ELSE TRIM(industry) END,
      'Unknown'
    ) AS industry,
    CASE WHEN UPPER(TRIM(source_tag)) IN ('', 'N/A') THEN NULL ELSE TRIM(source_tag) END AS source_tag
  FROM raw_leads
)
SELECT lead_id, company, industry, source_tag
FROM cleaned
WHERE company IS NOT NULL
ORDER BY lead_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'raw_leads',
            columns: [
              { name: 'lead_id', type: 'INT' },
              { name: 'company', type: 'VARCHAR' },
              { name: 'industry', type: 'VARCHAR' },
              { name: 'source_tag', type: 'VARCHAR' },
            ],
            rows: [
              [1, ' Acme Corp ', 'SaaS', 'webinar'],
              [2, 'Beta Labs', 'N/A', ''],
              [3, '   ', 'Fintech', 'ads'],
              [4, 'Gamma Inc', null, ' n/a '],
              [5, 'N/A', 'Retail', 'organic'],
              [6, 'Delta Co', '   ', 'referral'],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'raw_leads',
            columns: [
              { name: 'lead_id', type: 'INT' },
              { name: 'company', type: 'VARCHAR' },
              { name: 'industry', type: 'VARCHAR' },
              { name: 'source_tag', type: 'VARCHAR' },
            ],
            rows: [
              [10, null, 'Health', 'email'],
              [11, ' n/a ', 'Biotech', 'partner'],
              [12, 'Northstar', 'n/a', null],
              [13, '  Apex  ', '  Logistics ', '   '],
              [14, 'Orbit', '', 'N/A'],
            ],
          },
        ],
      },
    ],
  },

  // 15. Easy 5
  {
    id: 'sql-et2-currency-cast-cleanup',
    title: 'Parse Dirty Currency Strings to Numeric USD',
    difficulty: 'Easy',
    category: 'Data Cleaning & ETL SQL',
    topic: 'REPLACE / TRY_CAST Currency Cleanup',
    description: `Billing exports contain formatted currency strings like \`'$1,250.50'\` or \`'USD 95.00'\` alongside unparseable values like \`'N/A'\`.

Given \`raw_invoices\` (\`invoice_id\`, \`vendor\`, \`amount_str\`, \`status\`):
1. Keep only rows where \`LOWER(TRIM(status)) = 'paid'\`.
2. Clean \`amount_str\` by removing \`'$'\`, \`','\`, \`'USD'\`, and spaces, then parse with \`TRY_CAST(... AS DOUBLE)\`.
3. Exclude rows where the parsed amount is \`NULL\` or \`<= 0\`.

Return exact columns: \`invoice_id\`, \`clean_vendor\` (\`TRIM(vendor)\`), \`amount_usd\` (\`ROUND(..., 2)\`).
Order by \`amount_usd DESC, invoice_id ASC\`.`,
    orderMatters: true,
    hint: 'Chain REPLACE calls for \'$\', \',\', \'USD\', and \' \', wrap in TRY_CAST(... AS DOUBLE), and filter status and > 0.',
    solutionSql: `WITH parsed AS (
  SELECT
    invoice_id,
    TRIM(vendor) AS clean_vendor,
    TRY_CAST(
      REPLACE(REPLACE(REPLACE(REPLACE(TRIM(amount_str), '$', ''), ',', ''), 'USD', ''), ' ', '')
      AS DOUBLE
    ) AS parsed_amt
  FROM raw_invoices
  WHERE LOWER(TRIM(status)) = 'paid'
)
SELECT
  invoice_id,
  clean_vendor,
  ROUND(parsed_amt, 2) AS amount_usd
FROM parsed
WHERE parsed_amt IS NOT NULL
  AND parsed_amt > 0
ORDER BY amount_usd DESC, invoice_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'raw_invoices',
            columns: [
              { name: 'invoice_id', type: 'INT' },
              { name: 'vendor', type: 'VARCHAR' },
              { name: 'amount_str', type: 'VARCHAR' },
              { name: 'status', type: 'VARCHAR' },
            ],
            rows: [
              [1, ' CloudHost ', '$1,250.50', 'paid'],
              [2, 'DataPipe', ' USD 400.00 ', 'PAID'],
              [3, 'MailJet', '$95.25', 'pending'],
              [4, 'LogStream', 'N/A', 'paid'],
              [5, 'DevTools ', '$89.99', ' Paid '],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'raw_invoices',
            columns: [
              { name: 'invoice_id', type: 'INT' },
              { name: 'vendor', type: 'VARCHAR' },
              { name: 'amount_str', type: 'VARCHAR' },
              { name: 'status', type: 'VARCHAR' },
            ],
            rows: [
              [10, 'VendorA', '$0.00', 'paid'],
              [11, 'VendorB', '-$50.00', 'paid'],
              [12, 'VendorC', null, 'paid'],
              [13, '  VendorD  ', 'USD 1,000.555', 'paid'],
              [14, 'VendorE', '$1,000.56', 'paid'],
            ],
          },
        ],
      },
    ],
  },

  // 16. Medium 1
  {
    id: 'sql-et2-dedup-latest-updated',
    title: 'Deduplicate Staging Accounts by Latest Update',
    difficulty: 'Medium',
    category: 'Data Cleaning & ETL SQL',
    topic: 'Deduplication / ROW_NUMBER',
    description: `CDC ingestion appends multiple dirty versions of each account into \`staging_accounts\` (\`row_id\`, \`account_id\`, \`email\`, \`plan\`, \`updated_at\`).

Clean and deduplicate the table:
1. Exclude rows where \`account_id IS NULL\`.
2. Keep the single latest row per \`account_id\` ordered by \`CAST(updated_at AS TIMESTAMP) DESC, row_id DESC\`.
3. Normalize \`email = LOWER(TRIM(email))\` and \`plan = LOWER(TRIM(plan))\`.

Return exact columns: \`account_id\`, \`email\`, \`plan\`, \`updated_at\`.
Order by \`account_id ASC\`.`,
    orderMatters: true,
    hint: 'Filter account_id IS NOT NULL, assign ROW_NUMBER() OVER (PARTITION BY account_id ORDER BY CAST(updated_at AS TIMESTAMP) DESC, row_id DESC), and keep rn = 1.',
    solutionSql: `WITH ranked AS (
  SELECT
    account_id,
    LOWER(TRIM(email)) AS email,
    LOWER(TRIM(plan)) AS plan,
    updated_at,
    ROW_NUMBER() OVER (
      PARTITION BY account_id
      ORDER BY CAST(updated_at AS TIMESTAMP) DESC, row_id DESC
    ) AS rn
  FROM staging_accounts
  WHERE account_id IS NOT NULL
)
SELECT account_id, email, plan, updated_at
FROM ranked
WHERE rn = 1
ORDER BY account_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'staging_accounts',
            columns: [
              { name: 'row_id', type: 'INT' },
              { name: 'account_id', type: 'INT' },
              { name: 'email', type: 'VARCHAR' },
              { name: 'plan', type: 'VARCHAR' },
              { name: 'updated_at', type: 'VARCHAR' },
            ],
            rows: [
              [1, 10, 'Ops@Acme.io', 'starter', '2025-03-01 10:00:00'],
              [2, 10, ' ops@acme.io ', 'PRO', '2025-03-05 14:30:00'],
              [3, 20, 'hi@beta.dev', 'free', '2025-03-02 09:00:00'],
              [4, 20, 'HI@BETA.DEV', 'Starter ', '2025-03-02 09:00:00'],
              [5, 30, 'team@gamma.co', 'Enterprise', '2025-03-04 08:00:00'],
              [6, null, 'bad@null.io', 'free', '2025-03-06 00:00:00'],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'staging_accounts',
            columns: [
              { name: 'row_id', type: 'INT' },
              { name: 'account_id', type: 'INT' },
              { name: 'email', type: 'VARCHAR' },
              { name: 'plan', type: 'VARCHAR' },
              { name: 'updated_at', type: 'VARCHAR' },
            ],
            rows: [
              [101, 50, '  a@x.com ', ' Free ', '2025-04-01 12:00:00'],
              [102, 50, 'B@X.COM', 'Pro', '2025-04-01 12:00:00'],
              [103, 50, 'c@x.com', 'Starter', '2025-03-31 23:59:59'],
              [104, null, 'orphan@x.com', 'pro', '2025-04-05 00:00:00'],
              [105, 51, 'only@y.com', 'ENTERPRISE', '2025-04-02 07:15:00'],
            ],
          },
        ],
      },
    ],
  },

  // 17. Medium 2
  {
    id: 'sql-et2-regex-domain-extract',
    title: 'Extract & Aggregate Host Domains From URLs',
    difficulty: 'Medium',
    category: 'Data Cleaning & ETL SQL',
    topic: 'REGEXP_EXTRACT / URL Domain Parsing',
    description: `Marketing attribution logs store raw referrer URLs with inconsistent schemes, \`www.\` prefixes, ports, paths, and query strings.

Given \`page_hits\` (\`hit_id\`, \`raw_url\`), keep only rows where trimmed \`raw_url\` starts with \`http://\` or \`https://\` (case-insensitive). Using \`REGEXP_EXTRACT\`, extract the lowercase host domain while stripping any leading \`www.\`, port (\`:8080\`), path, or query string. Group by \`domain\` and count \`hit_count\`.

Return exact columns: \`domain\`, \`hit_count\`.
Order by \`hit_count DESC, domain ASC\`.`,
    orderMatters: true,
    hint: 'Use LOWER(REGEXP_EXTRACT(TRIM(raw_url), \'^https?://(?:www\\.)?([^/:?#]+)\', 1)) with case-insensitive matching or LOWER(TRIM(raw_url)) first.',
    solutionSql: `WITH extracted AS (
  SELECT
    REGEXP_EXTRACT(LOWER(TRIM(raw_url)), '^https?://(?:www\\.)?([^/:?#]+)', 1) AS domain
  FROM page_hits
  WHERE raw_url IS NOT NULL
    AND REGEXP_MATCHES(LOWER(TRIM(raw_url)), '^https?://')
)
SELECT
  domain,
  COUNT(*) AS hit_count
FROM extracted
WHERE domain IS NOT NULL AND domain <> ''
GROUP BY domain
ORDER BY hit_count DESC, domain ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'page_hits',
            columns: [
              { name: 'hit_id', type: 'INT' },
              { name: 'raw_url', type: 'VARCHAR' },
            ],
            rows: [
              [1, 'https://www.Example.com/pricing?utm=1'],
              [2, 'http://example.com:8080/docs'],
              [3, 'https://docs.acme.io/guide#top'],
              [4, '  https://WWW.ACME.IO/home '],
              [5, '/relative/path/only'],
              [6, null],
              [7, 'https://example.com'],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'page_hits',
            columns: [
              { name: 'hit_id', type: 'INT' },
              { name: 'raw_url', type: 'VARCHAR' },
            ],
            rows: [
              [10, 'ftp://files.test.org/a.csv'],
              [11, '  HTTP://WWW.BETA.NET?q=1  '],
              [12, 'https://alpha.dev/login'],
              [13, 'https://www.beta.net:443/'],
              [14, '   '],
              [15, 'http://alpha.dev#section'],
            ],
          },
        ],
      },
    ],
  },

  // 18. Medium 3
  {
    id: 'sql-et2-split-part-csv-tags',
    title: 'Parse Colon-Delimited Telemetry Keys',
    difficulty: 'Medium',
    category: 'Data Cleaning & ETL SQL',
    topic: 'SPLIT_PART / Delimited Parsing',
    description: `Application telemetry emits composite keys formatted as \`'service:resource:action'\`, but some legacy loggers emit malformed keys or extra whitespace.

Given \`telemetry_events\` (\`event_id\`, \`event_key\`, \`latency_ms\`):
1. Trim and lowercase \`event_key\`, keeping only rows that contain **exactly 3 non-empty** colon-separated parts (i.e., \`SPLIT_PART(..., ':', 1)\`, \`2\`, and \`3\` are non-empty, and \`SPLIT_PART(..., ':', 4) = ''\`).
2. Group by \`service\`, \`resource\`, \`action\` (each trimmed and lowercased).
3. Return \`event_count\` (\`COUNT(*)\`) and \`avg_latency_ms\` (\`ROUND(AVG(latency_ms), 2)\`).

Order by \`event_count DESC, service ASC, resource ASC, action ASC\`.`,
    orderMatters: true,
    hint: 'Normalize with LOWER(TRIM(event_key)), extract parts 1..3 with SPLIT_PART, check parts 1..3 <> \'\' and part 4 = \'\', then GROUP BY the three parts.',
    solutionSql: `WITH parsed AS (
  SELECT
    TRIM(SPLIT_PART(LOWER(TRIM(event_key)), ':', 1)) AS service,
    TRIM(SPLIT_PART(LOWER(TRIM(event_key)), ':', 2)) AS resource,
    TRIM(SPLIT_PART(LOWER(TRIM(event_key)), ':', 3)) AS action,
    TRIM(SPLIT_PART(LOWER(TRIM(event_key)), ':', 4)) AS extra_part,
    latency_ms
  FROM telemetry_events
  WHERE event_key IS NOT NULL
)
SELECT
  service,
  resource,
  action,
  COUNT(*) AS event_count,
  ROUND(AVG(latency_ms), 2) AS avg_latency_ms
FROM parsed
WHERE service <> ''
  AND resource <> ''
  AND action <> ''
  AND extra_part = ''
GROUP BY service, resource, action
ORDER BY event_count DESC, service ASC, resource ASC, action ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'telemetry_events',
            columns: [
              { name: 'event_id', type: 'INT' },
              { name: 'event_key', type: 'VARCHAR' },
              { name: 'latency_ms', type: 'DOUBLE' },
            ],
            rows: [
              [1, ' Auth : Token : Issue ', 12.4],
              [2, 'auth:token:issue', 18.6],
              [3, 'billing:invoice:create', 45.0],
              [4, 'auth:login', 10.0],
              [5, null, 20.0],
              [6, 'billing:invoice:create', 55.25],
              [7, 'search:query:run', 30.0],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'telemetry_events',
            columns: [
              { name: 'event_id', type: 'INT' },
              { name: 'event_key', type: 'VARCHAR' },
              { name: 'latency_ms', type: 'DOUBLE' },
            ],
            rows: [
              [10, 'api:v1:user:get', 15.0],
              [11, 'api::get', 22.0],
              [12, '  EDGE:CACHE:HIT  ', null],
              [13, 'edge:cache:hit', 4.125],
              [14, 'core:job:run', 11.0],
              [15, 'core:job:run', 14.0],
            ],
          },
        ],
      },
    ],
  },

  // 19. Medium 4
  {
    id: 'sql-et2-invalid-schema-audit',
    title: 'Invalid Schema Quarantine Row Audit',
    difficulty: 'Medium',
    category: 'Data Cleaning & ETL SQL',
    topic: 'TRY_CAST / Regex Schema Validation',
    description: `Before loading \`import_customers\` (\`row_num\`, \`email\`, \`age_str\`, \`signup_str\`) into production, audit every row against three schema rules (after trimming whitespace):
1. \`has_bad_email\`: \`TRUE\` if \`email IS NULL\` or trimmed \`email\` does **not** match \`^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$\`.
2. \`has_bad_age\`: \`TRUE\` if \`TRY_CAST(TRIM(age_str) AS INT)\` is \`NULL\` or outside \`13..120\`.
3. \`has_bad_date\`: \`TRUE\` if \`TRY_CAST(TRIM(signup_str) AS DATE)\` is \`NULL\`.

Return only rows that fail **at least one** rule.
Return exact columns: \`row_num\`, \`has_bad_email\`, \`has_bad_age\`, \`has_bad_date\`.
Order by \`row_num ASC\`.`,
    orderMatters: true,
    hint: 'Compute the three boolean flags using REGEXP_MATCHES, TRY_CAST(... AS INT) BETWEEN 13 AND 120, and TRY_CAST(... AS DATE), then filter WHERE any flag is TRUE.',
    solutionSql: `WITH audited AS (
  SELECT
    row_num,
    (email IS NULL OR NOT REGEXP_MATCHES(TRIM(email), '^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$')) AS has_bad_email,
    (
      age_str IS NULL
      OR TRY_CAST(TRIM(age_str) AS INT) IS NULL
      OR TRY_CAST(TRIM(age_str) AS INT) NOT BETWEEN 13 AND 120
    ) AS has_bad_age,
    (
      signup_str IS NULL
      OR TRY_CAST(TRIM(signup_str) AS DATE) IS NULL
    ) AS has_bad_date
  FROM import_customers
)
SELECT row_num, has_bad_email, has_bad_age, has_bad_date
FROM audited
WHERE has_bad_email OR has_bad_age OR has_bad_date
ORDER BY row_num ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'import_customers',
            columns: [
              { name: 'row_num', type: 'INT' },
              { name: 'email', type: 'VARCHAR' },
              { name: 'age_str', type: 'VARCHAR' },
              { name: 'signup_str', type: 'VARCHAR' },
            ],
            rows: [
              [1, 'alice@acme.com', '29', '2025-01-15'],
              [2, 'bad-email', '34', '2025-02-01'],
              [3, 'bob@acme.com', 'eleven', '2025-02-10'],
              [4, 'carol@acme.com', '40', '2025-02-30'],
              [5, null, '10', 'not-a-date'],
              [6, '  dave@acme.com ', ' 52 ', ' 2025-03-01 '],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'import_customers',
            columns: [
              { name: 'row_num', type: 'INT' },
              { name: 'email', type: 'VARCHAR' },
              { name: 'age_str', type: 'VARCHAR' },
              { name: 'signup_str', type: 'VARCHAR' },
            ],
            rows: [
              [10, 'edge13@test.io', '13', '2025-01-01'],
              [11, 'edge12@test.io', '12', '2025-01-01'],
              [12, 'edge120@test.io', '120', '2025-01-01'],
              [13, 'edge121@test.io', '121', '2025-01-01'],
              [14, 'a b@test.io', '25', null],
              [15, 'ok@sub.domain.co', null, '2025-05-05'],
            ],
          },
        ],
      },
    ],
  },

  // 20. Medium 5
  {
    id: 'sql-et2-multi-format-dates',
    title: 'Standardize Multi-Format Event Dates',
    difficulty: 'Medium',
    category: 'Data Cleaning & ETL SQL',
    topic: 'TRY_STRPTIME / Date Standardization',
    description: `Partner feeds send order dates in three formats: ISO \`YYYY-MM-DD\`, US \`MM/DD/YYYY\`, and \`DD-Mon-YYYY\` (e.g., \`'05-Mar-2025'\`).

Given \`raw_orders\` (\`order_id\`, \`raw_date\`, \`amount\`), trim \`raw_date\` and parse it into a \`DATE\` supporting all three formats. Keep only rows with a valid parsed \`clean_date\` and non-\`NULL\` \`amount\`.

Return exact columns: \`order_id\`, \`clean_date\`, \`amount\` (\`ROUND(..., 2)\`).
Order by \`clean_date ASC, order_id ASC\`.`,
    orderMatters: true,
    hint: 'Use COALESCE(TRY_CAST(TRIM(raw_date) AS DATE), CAST(TRY_STRPTIME(TRIM(raw_date), \'%m/%d/%Y\') AS DATE), CAST(TRY_STRPTIME(TRIM(raw_date), \'%d-%b-%Y\') AS DATE)).',
    solutionSql: `WITH parsed AS (
  SELECT
    order_id,
    COALESCE(
      TRY_CAST(TRIM(raw_date) AS DATE),
      CAST(TRY_STRPTIME(TRIM(raw_date), '%m/%d/%Y') AS DATE),
      CAST(TRY_STRPTIME(TRIM(raw_date), '%d-%b-%Y') AS DATE)
    ) AS clean_date,
    amount
  FROM raw_orders
  WHERE raw_date IS NOT NULL
    AND amount IS NOT NULL
)
SELECT
  order_id,
  clean_date,
  ROUND(amount, 2) AS amount
FROM parsed
WHERE clean_date IS NOT NULL
ORDER BY clean_date ASC, order_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'raw_orders',
            columns: [
              { name: 'order_id', type: 'INT' },
              { name: 'raw_date', type: 'VARCHAR' },
              { name: 'amount', type: 'DOUBLE' },
            ],
            rows: [
              [1, '2025-03-10', 120.0],
              [2, '03/05/2025', 85.5],
              [3, '01-Mar-2025', 42.25],
              [4, 'invalid-date', 60.0],
              [5, '  03/12/2025 ', 99.995],
              [6, '15-Mar-2025', null],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'raw_orders',
            columns: [
              { name: 'order_id', type: 'INT' },
              { name: 'raw_date', type: 'VARCHAR' },
              { name: 'amount', type: 'DOUBLE' },
            ],
            rows: [
              [10, '2025-13-01', 10.0],
              [11, '04/01/2025', 50.0],
              [12, '01-Apr-2025', 75.0],
              [13, null, 20.0],
              [14, '2025-04-01', 30.0],
              [15, '   ', 40.0],
            ],
          },
        ],
      },
    ],
  },

  // 21. Medium 6
  {
    id: 'sql-et2-utm-query-params',
    title: 'Extract & Aggregate UTM Query Parameters',
    difficulty: 'Medium',
    category: 'Data Cleaning & ETL SQL',
    topic: 'REGEXP_EXTRACT / Query String ETL',
    description: `Ad-attribution logs store messy query strings in \`campaign_clicks\` (\`click_id\`, \`raw_query\`, \`spend\`), with varying parameter order, casing, leading \`?\`, and whitespace.

Using \`REGEXP_EXTRACT\` on \`LOWER(TRIM(raw_query))\`:
1. Extract \`utm_source\` (value after \`utm_source=\` up to \`&\`, \`#\`, or whitespace) and \`utm_campaign\` (value after \`utm_campaign=\` up to \`&\`, \`#\`, or whitespace).
2. Exclude rows where \`raw_query\` is \`NULL\` or \`utm_source\` is missing/empty.
3. Replace missing or empty \`utm_campaign\` with \`'(none)'\`.
4. Group by \`utm_source\`, \`utm_campaign\`, computing \`click_count\` (\`COUNT(*)\`) and \`total_spend\` (\`ROUND(SUM(COALESCE(spend, 0.0)), 2)\`).

Order by \`total_spend DESC, click_count DESC, utm_source ASC, utm_campaign ASC\`.`,
    orderMatters: true,
    hint: 'Lowercase and trim raw_query first, extract utm_source and utm_campaign with REGEXP_EXTRACT(..., \'(?:^|[?&])utm_source=([^&#\\\\s]+)\', 1), and filter non-empty utm_source.',
    solutionSql: `WITH extracted AS (
  SELECT
    NULLIF(REGEXP_EXTRACT(LOWER(TRIM(raw_query)), '(?:^|[?&])utm_source=([^&#\\s]+)', 1), '') AS utm_source,
    COALESCE(
      NULLIF(REGEXP_EXTRACT(LOWER(TRIM(raw_query)), '(?:^|[?&])utm_campaign=([^&#\\s]+)', 1), ''),
      '(none)'
    ) AS utm_campaign,
    COALESCE(spend, 0.0) AS spend
  FROM campaign_clicks
  WHERE raw_query IS NOT NULL
)
SELECT
  utm_source,
  utm_campaign,
  COUNT(*) AS click_count,
  ROUND(SUM(spend), 2) AS total_spend
FROM extracted
WHERE utm_source IS NOT NULL
GROUP BY utm_source, utm_campaign
ORDER BY total_spend DESC, click_count DESC, utm_source ASC, utm_campaign ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'campaign_clicks',
            columns: [
              { name: 'click_id', type: 'INT' },
              { name: 'raw_query', type: 'VARCHAR' },
              { name: 'spend', type: 'DOUBLE' },
            ],
            rows: [
              [1, ' ?UTM_Source=Google&utm_medium=cpc&utm_campaign=Spring_25 ', 4.5],
              [2, 'utm_campaign=spring_25&utm_source=google', 3.25],
              [3, '?utm_source=Meta&utm_campaign=Brand#top', 6.0],
              [4, '?utm_source=Newsletter', 1.5],
              [5, '?ref=homepage&page=2', 2.0],
              [6, null, 5.0],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'campaign_clicks',
            columns: [
              { name: 'click_id', type: 'INT' },
              { name: 'raw_query', type: 'VARCHAR' },
              { name: 'spend', type: 'DOUBLE' },
            ],
            rows: [
              [10, '?utm_source=&utm_campaign=test', 10.0],
              [11, '?utm_source=LinkedIn&utm_campaign=', null],
              [12, '  utm_source=bing&utm_campaign=Q2_Launch ', 2.5],
              [13, '?utm_source=BING&utm_campaign=q2_launch', 2.5],
              [14, '   ', 1.0],
              [15, '?foo=bar&utm_source=reddit', 5.0],
            ],
          },
        ],
      },
    ],
  },

  // 22. Medium 7
  {
    id: 'sql-et2-cross-source-coalesce-merge',
    title: 'Reconcile ERP & POS Product Catalogs',
    difficulty: 'Medium',
    category: 'Data Cleaning & ETL SQL',
    topic: 'FULL OUTER JOIN / Source Priority',
    description: `Two upstream systems—\`erp_products\` (\`sku\`, \`product_name\`, \`list_price\`) and \`pos_products\` (\`sku\`, \`title\`, \`retail_price\`)—need to be merged into one master product dimension.

Rules:
1. Normalize \`sku\` in both tables with \`UPPER(TRIM(sku))\` (ignoring rows where normalized \`sku\` is \`NULL\` or \`''\`), and \`FULL OUTER JOIN\` on \`clean_sku\`.
2. \`final_name\`: prefer trimmed non-empty \`erp_products.product_name\`, falling back to trimmed non-empty \`pos_products.title\`.
3. \`final_price\`: prefer \`pos_products.retail_price\` if \`> 0\`, else \`erp_products.list_price\` if \`> 0\` (else \`NULL\`), rounded to 2 decimals.
4. \`source_coverage\`: \`'BOTH'\`, \`'ERP_ONLY'\`, or \`'POS_ONLY'\`.

Return exact columns: \`clean_sku\`, \`final_name\`, \`final_price\`, \`source_coverage\`.
Order by \`clean_sku ASC\`.`,
    orderMatters: true,
    hint: 'Clean SKUs and names in two CTEs first, FULL OUTER JOIN on clean_sku, and use CASE / COALESCE for source_coverage, final_name, and final_price.',
    solutionSql: `WITH erp_clean AS (
  SELECT
    UPPER(TRIM(sku)) AS clean_sku,
    NULLIF(TRIM(product_name), '') AS erp_name,
    CASE WHEN list_price > 0 THEN list_price ELSE NULL END AS erp_price
  FROM erp_products
  WHERE sku IS NOT NULL AND TRIM(sku) <> ''
),
pos_clean AS (
  SELECT
    UPPER(TRIM(sku)) AS clean_sku,
    NULLIF(TRIM(title), '') AS pos_name,
    CASE WHEN retail_price > 0 THEN retail_price ELSE NULL END AS pos_price
  FROM pos_products
  WHERE sku IS NOT NULL AND TRIM(sku) <> ''
)
SELECT
  COALESCE(e.clean_sku, p.clean_sku) AS clean_sku,
  COALESCE(e.erp_name, p.pos_name) AS final_name,
  ROUND(COALESCE(p.pos_price, e.erp_price), 2) AS final_price,
  CASE
    WHEN e.clean_sku IS NOT NULL AND p.clean_sku IS NOT NULL THEN 'BOTH'
    WHEN e.clean_sku IS NOT NULL THEN 'ERP_ONLY'
    ELSE 'POS_ONLY'
  END AS source_coverage
FROM erp_clean e
FULL OUTER JOIN pos_clean p ON e.clean_sku = p.clean_sku
ORDER BY clean_sku ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'erp_products',
            columns: [
              { name: 'sku', type: 'VARCHAR' },
              { name: 'product_name', type: 'VARCHAR' },
              { name: 'list_price', type: 'DOUBLE' },
            ],
            rows: [
              [' sku-101 ', 'Wireless Mouse', 25.0],
              ['SKU-102', 'USB-C Hub', 49.0],
              ['SKU-103', '   ', 19.99],
            ],
          },
          {
            name: 'pos_products',
            columns: [
              { name: 'sku', type: 'VARCHAR' },
              { name: 'title', type: 'VARCHAR' },
              { name: 'retail_price', type: 'DOUBLE' },
            ],
            rows: [
              ['SKU-101', 'Mouse Pro', 29.99],
              ['sku-103', 'HDMI Adapter', 0.0],
              ['SKU-104', 'Desk Mat', 24.5],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'erp_products',
            columns: [
              { name: 'sku', type: 'VARCHAR' },
              { name: 'product_name', type: 'VARCHAR' },
              { name: 'list_price', type: 'DOUBLE' },
            ],
            rows: [
              [null, 'Broken Row', 10.0],
              ['  ', 'Empty SKU', 10.0],
              ['SKU-201', 'Stand', -5.0],
              ['sku-202', 'Lamp', 35.0],
            ],
          },
          {
            name: 'pos_products',
            columns: [
              { name: 'sku', type: 'VARCHAR' },
              { name: 'title', type: 'VARCHAR' },
              { name: 'retail_price', type: 'DOUBLE' },
            ],
            rows: [
              ['SKU-201', 'Laptop Stand', null],
              ['SKU-203', 'Webcam', 79.995],
            ],
          },
        ],
      },
    ],
  },

  // 23. Hard 1
  {
    id: 'sql-et2-forward-fill-inventory',
    title: 'Forward-Fill Sparse Warehouse Stock Snapshots',
    difficulty: 'Hard',
    category: 'Data Cleaning & ETL SQL',
    topic: 'LAST_VALUE IGNORE NULLS / Gap Filling',
    description: `Warehouse stock feeds drop occasional daily rows, leaving \`on_hand_qty\` as \`NULL\`. Note that \`0\` is a valid out-of-stock count and must be preserved.

Given \`stock_snapshots\` (\`warehouse_id\`, \`sku\`, \`snap_date\`, \`on_hand_qty\`):
- Within each \`(warehouse_id, sku)\` ordered by \`snap_date ASC\`, forward-fill \`NULL\` values of \`on_hand_qty\` with the most recent prior non-\`NULL\` value (\`filled_qty\`).
- Leading \`NULL\`s (with no prior non-\`NULL\` observation) remain \`NULL\`.
- Set \`is_imputed\` (\`BOOLEAN\`) to \`TRUE\` only when \`on_hand_qty IS NULL\` **and** \`filled_qty IS NOT NULL\`, else \`FALSE\`.

Return exact columns: \`warehouse_id\`, \`sku\`, \`snap_date\`, \`raw_qty\`, \`filled_qty\`, \`is_imputed\`.
Order by \`warehouse_id ASC, sku ASC, snap_date ASC\`.`,
    orderMatters: true,
    hint: 'Use LAST_VALUE(on_hand_qty IGNORE NULLS) OVER (PARTITION BY warehouse_id, sku ORDER BY snap_date ASC ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW).',
    solutionSql: `WITH filled AS (
  SELECT
    warehouse_id,
    sku,
    snap_date,
    on_hand_qty AS raw_qty,
    LAST_VALUE(on_hand_qty IGNORE NULLS) OVER (
      PARTITION BY warehouse_id, sku
      ORDER BY snap_date ASC
      ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
    ) AS filled_qty
  FROM stock_snapshots
)
SELECT
  warehouse_id,
  sku,
  snap_date,
  raw_qty,
  filled_qty,
  (raw_qty IS NULL AND filled_qty IS NOT NULL) AS is_imputed
FROM filled
ORDER BY warehouse_id ASC, sku ASC, snap_date ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'stock_snapshots',
            columns: [
              { name: 'warehouse_id', type: 'INT' },
              { name: 'sku', type: 'VARCHAR' },
              { name: 'snap_date', type: 'DATE' },
              { name: 'on_hand_qty', type: 'INT' },
            ],
            rows: [
              [1, 'SKU-A', '2025-05-01', 50],
              [1, 'SKU-A', '2025-05-02', null],
              [1, 'SKU-A', '2025-05-03', null],
              [1, 'SKU-A', '2025-05-04', 35],
              [1, 'SKU-B', '2025-05-01', null],
              [1, 'SKU-B', '2025-05-02', 0],
              [1, 'SKU-B', '2025-05-03', null],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'stock_snapshots',
            columns: [
              { name: 'warehouse_id', type: 'INT' },
              { name: 'sku', type: 'VARCHAR' },
              { name: 'snap_date', type: 'DATE' },
              { name: 'on_hand_qty', type: 'INT' },
            ],
            rows: [
              [2, 'SKU-X', '2025-06-01', null],
              [2, 'SKU-X', '2025-06-02', null],
              [2, 'SKU-Y', '2025-06-01', 12],
              [2, 'SKU-Y', '2025-06-02', 0],
              [2, 'SKU-Y', '2025-06-03', null],
              [3, 'SKU-Y', '2025-06-01', null],
              [3, 'SKU-Y', '2025-06-02', 8],
            ],
          },
        ],
      },
    ],
  },

  // 24. Hard 2
  {
    id: 'sql-et2-scd2-dedup-merge',
    title: 'Collapse Redundant Consecutive Ticket Statuses',
    difficulty: 'Hard',
    category: 'Data Cleaning & ETL SQL',
    topic: 'Consecutive State Compression / SCD2',
    description: `Polling snapshots in \`raw_ticket_history\` (\`hist_id\`, \`ticket_id\`, \`status\`, \`changed_at\`) repeat the same status multiple times before an actual transition occurs, and status strings have inconsistent whitespace and casing.

Clean and compress the timeline per \`ticket_id\` (ordered by \`CAST(changed_at AS TIMESTAMP) ASC, hist_id ASC\`):
1. Normalize \`clean_status = UPPER(TRIM(status))\`.
2. Remove consecutive duplicate rows where \`clean_status\` equals the immediately preceding row's \`clean_status\` for the same \`ticket_id\`, keeping only the **first** row of each contiguous status run.
3. Compute \`effective_to\` as the \`changed_at\` of the next distinct status transition for that \`ticket_id\` (\`NULL\` if it is the ticket's latest status).

Return exact columns: \`ticket_id\`, \`clean_status\`, \`effective_from\`, \`effective_to\`.
Order by \`ticket_id ASC, CAST(effective_from AS TIMESTAMP) ASC, hist_id ASC\`.`,
    orderMatters: true,
    hint: 'Use LAG(clean_status) ordered by changed_at, hist_id to keep only state-change rows, then apply LEAD(changed_at) on the filtered rows.',
    solutionSql: `WITH normalized AS (
  SELECT
    hist_id,
    ticket_id,
    UPPER(TRIM(status)) AS clean_status,
    changed_at,
    LAG(UPPER(TRIM(status))) OVER (
      PARTITION BY ticket_id
      ORDER BY CAST(changed_at AS TIMESTAMP) ASC, hist_id ASC
    ) AS prev_status
  FROM raw_ticket_history
),
transitions AS (
  SELECT
    hist_id,
    ticket_id,
    clean_status,
    changed_at AS effective_from
  FROM normalized
  WHERE prev_status IS NULL OR clean_status <> prev_status
)
SELECT
  ticket_id,
  clean_status,
  effective_from,
  LEAD(effective_from) OVER (
    PARTITION BY ticket_id
    ORDER BY CAST(effective_from AS TIMESTAMP) ASC, hist_id ASC
  ) AS effective_to
FROM transitions
ORDER BY ticket_id ASC, CAST(effective_from AS TIMESTAMP) ASC, hist_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'raw_ticket_history',
            columns: [
              { name: 'hist_id', type: 'INT' },
              { name: 'ticket_id', type: 'INT' },
              { name: 'status', type: 'VARCHAR' },
              { name: 'changed_at', type: 'VARCHAR' },
            ],
            rows: [
              [1, 501, 'open', '2025-05-01 09:00:00'],
              [2, 501, ' OPEN ', '2025-05-01 09:30:00'],
              [3, 501, 'in_progress', '2025-05-01 10:00:00'],
              [4, 501, 'In_Progress', '2025-05-01 11:00:00'],
              [5, 501, 'closed', '2025-05-02 15:00:00'],
              [6, 502, 'open', '2025-05-01 08:00:00'],
              [7, 502, 'open', '2025-05-01 08:15:00'],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'raw_ticket_history',
            columns: [
              { name: 'hist_id', type: 'INT' },
              { name: 'ticket_id', type: 'INT' },
              { name: 'status', type: 'VARCHAR' },
              { name: 'changed_at', type: 'VARCHAR' },
            ],
            rows: [
              [10, 601, 'open', '2025-06-01 10:00:00'],
              [11, 601, 'pending', '2025-06-01 10:00:00'],
              [12, 601, 'open', '2025-06-01 12:00:00'],
              [13, 601, ' OPEN ', '2025-06-01 13:00:00'],
              [14, 602, '  escalated ', '2025-06-02 09:00:00'],
              [15, 602, 'closed', '2025-06-02 10:00:00'],
              [16, 602, 'CLOSED', '2025-06-02 11:00:00'],
            ],
          },
        ],
      },
    ],
  },

  // 25. Hard 3
  {
    id: 'sql-et2-multi-delimiter-key-value',
    title: 'Parse Semicolon Key-Value Blobs Into Columns',
    difficulty: 'Hard',
    category: 'Data Cleaning & ETL SQL',
    topic: 'STRING_SPLIT / Key-Value ETL Pivot',
    description: `Service configuration rows store semicolon-delimited \`key=value\` settings in a single text column with messy whitespace, inconsistent casing, malformed tokens, and occasional duplicate keys.

Given \`raw_configs\` (\`config_id\`, \`env\`, \`kv_blob\`):
1. Normalize \`clean_env = UPPER(TRIM(env))\`.
2. Split \`kv_blob\` on \`';'\` into ordered tokens, keep tokens containing \`'='\` with a non-empty trimmed key (\`k = LOWER(TRIM(SPLIT_PART(tok, '=', 1)))\`, \`v = TRIM(SPLIT_PART(tok, '=', 2))\`).
3. If the same key appears multiple times in one \`kv_blob\`, the **last** occurrence wins.
4. Pivot these fields per \`config_id\`:
   - \`timeout_sec\`: \`TRY_CAST(v AS INT)\` for key \`'timeout'\`, defaulting to \`60\` if missing or invalid
   - \`max_retries\`: \`TRY_CAST(v AS INT)\` for key \`'retries'\`, defaulting to \`0\` if missing or invalid
   - \`region\`: \`LOWER(v)\` for key \`'region'\`, defaulting to \`'global'\` if missing or blank

Return exact columns: \`config_id\`, \`clean_env\`, \`timeout_sec\`, \`max_retries\`, \`region\`.
Order by \`config_id ASC\`.`,
    orderMatters: true,
    hint: 'Split kv_blob with STRING_SPLIT, index tokens with GENERATE_SERIES + UNNEST or ARG_MAX(v, pos) per (config_id, key), then pivot with MAX(CASE ...).',
    solutionSql: `WITH tokens AS (
  SELECT
    c.config_id,
    UPPER(TRIM(c.env)) AS clean_env,
    pos,
    TRIM(parts[pos]) AS raw_tok
  FROM (
    SELECT config_id, env, STRING_SPLIT(COALESCE(kv_blob, ''), ';') AS parts
    FROM raw_configs
  ) c,
  LATERAL GENERATE_SERIES(1, LENGTH(c.parts)) AS gs(pos)
),
kv_pairs AS (
  SELECT
    config_id,
    clean_env,
    pos,
    LOWER(TRIM(SPLIT_PART(raw_tok, '=', 1))) AS k,
    TRIM(SPLIT_PART(raw_tok, '=', 2)) AS v
  FROM tokens
  WHERE CONTAINS(raw_tok, '=')
    AND TRIM(SPLIT_PART(raw_tok, '=', 1)) <> ''
),
latest_kv AS (
  SELECT
    config_id,
    k,
    ARG_MAX(v, pos) AS v
  FROM kv_pairs
  GROUP BY config_id, k
)
SELECT
  c.config_id,
  UPPER(TRIM(c.env)) AS clean_env,
  COALESCE(
    MAX(CASE WHEN l.k = 'timeout' THEN TRY_CAST(l.v AS INT) END),
    60
  ) AS timeout_sec,
  COALESCE(
    MAX(CASE WHEN l.k = 'retries' THEN TRY_CAST(l.v AS INT) END),
    0
  ) AS max_retries,
  COALESCE(
    NULLIF(LOWER(MAX(CASE WHEN l.k = 'region' THEN l.v END)), ''),
    'global'
  ) AS region
FROM raw_configs c
LEFT JOIN latest_kv l ON c.config_id = l.config_id
GROUP BY c.config_id, UPPER(TRIM(c.env))
ORDER BY c.config_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'raw_configs',
            columns: [
              { name: 'config_id', type: 'INT' },
              { name: 'env', type: 'VARCHAR' },
              { name: 'kv_blob', type: 'VARCHAR' },
            ],
            rows: [
              [1, ' prod ', ' timeout = 30 ; RETRIES=3 ; region = US-EAST '],
              [2, 'staging', 'retries=2; bad_token; region=eu-west'],
              [3, 'Dev', 'timeout=abc; retries=1'],
              [4, 'prod', 'timeout=45; timeout=90; region='],
              [5, 'qa', null],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'raw_configs',
            columns: [
              { name: 'config_id', type: 'INT' },
              { name: 'env', type: 'VARCHAR' },
              { name: 'kv_blob', type: 'VARCHAR' },
            ],
            rows: [
              [10, ' prod ', '; ; =missing_key; REGION = AP-SOUTH ; retries = bad ;'],
              [11, 'dev', 'timeout=15; retries=5; region=us-west; retries=0'],
              [12, 'qa', ''],
              [13, 'staging', 'timeout=120; timeout=bad_override'],
              [14, 'local', 'region=   '],
            ],
          },
        ],
      },
    ],
  },
];
