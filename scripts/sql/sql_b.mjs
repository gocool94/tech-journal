export const SQL_PROBLEMS = [
  // =========================================================================
  // AGGREGATIONS & GROUP BY (5: 2 Easy, 2 Medium, 1 Hard)
  // =========================================================================
  {
    id: 'sql-agg2-weighted-avg-price',
    title: 'Weighted Average Selling Price by Category',
    difficulty: 'Easy',
    category: 'Aggregations & Group By',
    topic: 'Weighted Aggregations',
    description:
      'Compute sales performance per product category from `order_items` (`item_id`, `category`, `unit_price`, `quantity`, `is_returned`).\n\n' +
      'Rules:\n' +
      '- Include only non-returned items (`is_returned = FALSE`).\n' +
      '- For each `category`, compute:\n' +
      '  - `total_units`: total `quantity` sold\n' +
      '  - `total_revenue`: `ROUND(SUM(unit_price * quantity), 2)`\n' +
      '  - `weighted_avg_price`: `ROUND(SUM(unit_price * quantity) / SUM(quantity), 2)`\n' +
      '- Exclude categories with zero non-returned items.\n' +
      '- Order by `total_revenue DESC, category ASC`.',
    orderMatters: true,
    hint: 'Filter out returned rows in WHERE before grouping, and weight unit_price by quantity rather than averaging unit_price directly.',
    solutionSql: `SELECT
  category,
  SUM(quantity) AS total_units,
  ROUND(CAST(SUM(unit_price * quantity) AS DOUBLE), 2) AS total_revenue,
  ROUND(CAST(SUM(unit_price * quantity) AS DOUBLE) / SUM(quantity), 2) AS weighted_avg_price
FROM order_items
WHERE is_returned = FALSE
GROUP BY category
ORDER BY total_revenue DESC, category ASC;`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'order_items',
            columns: [
              { name: 'item_id', type: 'INT' },
              { name: 'category', type: 'VARCHAR' },
              { name: 'unit_price', type: 'DOUBLE' },
              { name: 'quantity', type: 'INT' },
              { name: 'is_returned', type: 'BOOLEAN' },
            ],
            rows: [
              [1, 'Electronics', 100.0, 1, false],
              [2, 'Electronics', 50.0, 3, false],
              [3, 'Electronics', 200.0, 2, true],
              [4, 'Home', 40.0, 5, false],
              [5, 'Home', 60.0, 1, false],
              [6, 'Apparel', 25.0, 4, false],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'order_items',
            columns: [
              { name: 'item_id', type: 'INT' },
              { name: 'category', type: 'VARCHAR' },
              { name: 'unit_price', type: 'DOUBLE' },
              { name: 'quantity', type: 'INT' },
              { name: 'is_returned', type: 'BOOLEAN' },
            ],
            rows: [
              [10, 'Books', 15.5, 2, false],
              [11, 'Books', 19.0, 1, false],
              [12, 'Audio', 25.0, 2, false],
              [13, 'Toys', 30.0, 3, true],
              [14, 'Games', 10.0, 5, false],
            ],
          },
        ],
      },
    ],
  },

  {
    id: 'sql-agg2-threshold-filtering',
    title: 'High-Volume Active Merchants',
    difficulty: 'Easy',
    category: 'Aggregations & Group By',
    topic: 'HAVING Thresholds',
    description:
      'Identify high-volume merchants from `transactions` (`txn_id`, `merchant_id`, `status`, `amount`, `txn_date`).\n\n' +
      'Rules:\n' +
      '- Consider only rows where `status = \'settled\'`.\n' +
      '- Keep merchants with at least 3 settled transactions AND a total settled amount `>= 500.00`.\n' +
      '- Return `merchant_id`, `settled_count`, `total_amount` (`ROUND(..., 2)`), and `avg_ticket` (`ROUND(..., 2)`).\n' +
      '- Order by `total_amount DESC, merchant_id ASC`.',
    orderMatters: true,
    hint: 'Use WHERE to filter settled transactions first, then HAVING COUNT(*) >= 3 AND SUM(amount) >= 500.',
    solutionSql: `SELECT
  merchant_id,
  COUNT(*) AS settled_count,
  ROUND(CAST(SUM(amount) AS DOUBLE), 2) AS total_amount,
  ROUND(CAST(AVG(amount) AS DOUBLE), 2) AS avg_ticket
FROM transactions
WHERE status = 'settled'
GROUP BY merchant_id
HAVING COUNT(*) >= 3 AND SUM(amount) >= 500.0
ORDER BY total_amount DESC, merchant_id ASC;`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'transactions',
            columns: [
              { name: 'txn_id', type: 'INT' },
              { name: 'merchant_id', type: 'VARCHAR' },
              { name: 'status', type: 'VARCHAR' },
              { name: 'amount', type: 'DOUBLE' },
              { name: 'txn_date', type: 'DATE' },
            ],
            rows: [
              [1, 'M_ALPHA', 'settled', 200.0, '2025-03-01'],
              [2, 'M_ALPHA', 'settled', 180.0, '2025-03-02'],
              [3, 'M_ALPHA', 'settled', 150.0, '2025-03-03'],
              [4, 'M_BETA', 'settled', 600.0, '2025-03-01'],
              [5, 'M_BETA', 'settled', 400.0, '2025-03-02'],
              [6, 'M_BETA', 'failed', 250.0, '2025-03-03'],
              [7, 'M_GAMMA', 'settled', 100.0, '2025-03-01'],
              [8, 'M_GAMMA', 'settled', 120.0, '2025-03-02'],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'transactions',
            columns: [
              { name: 'txn_id', type: 'INT' },
              { name: 'merchant_id', type: 'VARCHAR' },
              { name: 'status', type: 'VARCHAR' },
              { name: 'amount', type: 'DOUBLE' },
              { name: 'txn_date', type: 'DATE' },
            ],
            rows: [
              [1, 'M_ZETA', 'settled', 200.0, '2025-03-01'],
              [2, 'M_ZETA', 'settled', 200.0, '2025-03-02'],
              [3, 'M_ZETA', 'settled', 100.0, '2025-03-03'],
              [4, 'M_APEX', 'settled', 250.0, '2025-03-01'],
              [5, 'M_APEX', 'settled', 150.0, '2025-03-02'],
              [6, 'M_APEX', 'settled', 100.0, '2025-03-03'],
              [7, 'M_LOW', 'settled', 200.0, '2025-03-01'],
              [8, 'M_LOW', 'settled', 200.0, '2025-03-02'],
              [9, 'M_LOW', 'settled', 99.99, '2025-03-03'],
              [10, 'M_LOW', 'pending', 500.0, '2025-03-04'],
            ],
          },
        ],
      },
    ],
  },

  {
    id: 'sql-agg2-funnel-conversion',
    title: 'Multi-Level Conversion Funnel by Channel',
    difficulty: 'Medium',
    category: 'Aggregations & Group By',
    topic: 'Conditional Aggregation',
    description:
      'Summarize user funnel conversion across acquisition channels from `funnel_events` (`event_id`, `user_id`, `channel`, `stage`, `event_date`), where `stage` is one of `\'visit\'`, `\'signup\'`, or `\'purchase\'`.\n\n' +
      'Rules:\n' +
      '- For each `channel`, compute:\n' +
      '  - `unique_visitors`: distinct `user_id` with `stage = \'visit\'`\n' +
      '  - `unique_signups`: distinct `user_id` with `stage = \'signup\'`\n' +
      '  - `unique_purchasers`: distinct `user_id` with `stage = \'purchase\'`\n' +
      '  - `visit_to_purchase_pct`: `ROUND(COALESCE(100.0 * unique_purchasers / NULLIF(unique_visitors, 0), 0.0), 2)`\n' +
      '- Order by `visit_to_purchase_pct DESC, unique_visitors DESC, channel ASC`.',
    orderMatters: true,
    hint: 'Use COUNT(DISTINCT CASE WHEN stage = ... THEN user_id END) and guard division by zero with NULLIF(..., 0).',
    solutionSql: `SELECT
  channel,
  COUNT(DISTINCT CASE WHEN stage = 'visit' THEN user_id END) AS unique_visitors,
  COUNT(DISTINCT CASE WHEN stage = 'signup' THEN user_id END) AS unique_signups,
  COUNT(DISTINCT CASE WHEN stage = 'purchase' THEN user_id END) AS unique_purchasers,
  ROUND(
    COALESCE(
      100.0 * COUNT(DISTINCT CASE WHEN stage = 'purchase' THEN user_id END)
      / NULLIF(COUNT(DISTINCT CASE WHEN stage = 'visit' THEN user_id END), 0),
      0.0
    ),
    2
  ) AS visit_to_purchase_pct
FROM funnel_events
GROUP BY channel
ORDER BY visit_to_purchase_pct DESC, unique_visitors DESC, channel ASC;`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'funnel_events',
            columns: [
              { name: 'event_id', type: 'INT' },
              { name: 'user_id', type: 'INT' },
              { name: 'channel', type: 'VARCHAR' },
              { name: 'stage', type: 'VARCHAR' },
              { name: 'event_date', type: 'DATE' },
            ],
            rows: [
              [1, 101, 'organic', 'visit', '2025-01-01'],
              [2, 101, 'organic', 'visit', '2025-01-02'],
              [3, 101, 'organic', 'signup', '2025-01-02'],
              [4, 101, 'organic', 'purchase', '2025-01-03'],
              [5, 102, 'organic', 'visit', '2025-01-02'],
              [6, 103, 'paid', 'visit', '2025-01-01'],
              [7, 103, 'paid', 'signup', '2025-01-01'],
              [8, 104, 'paid', 'visit', '2025-01-03'],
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
              { name: 'channel', type: 'VARCHAR' },
              { name: 'stage', type: 'VARCHAR' },
              { name: 'event_date', type: 'DATE' },
            ],
            rows: [
              [1, 201, 'email', 'purchase', '2025-02-01'],
              [2, 202, 'referral', 'visit', '2025-02-01'],
              [3, 202, 'referral', 'purchase', '2025-02-02'],
              [4, 203, 'referral', 'visit', '2025-02-02'],
              [5, 204, 'social', 'visit', '2025-02-01'],
              [6, 204, 'social', 'purchase', '2025-02-02'],
              [7, 205, 'social', 'visit', '2025-02-03'],
              [8, 206, 'social', 'visit', '2025-02-03'],
              [9, 207, 'social', 'visit', '2025-02-04'],
              [10, 207, 'social', 'purchase', '2025-02-04'],
            ],
          },
        ],
      },
    ],
  },

  {
    id: 'sql-agg2-sla-buckets',
    title: 'SLA Bucket Distribution by Support Tier',
    difficulty: 'Medium',
    category: 'Aggregations & Group By',
    topic: 'Bucketed Counts & Rates',
    description:
      'Audit ticket resolution speed across support tiers using `support_tickets` (`ticket_id`, `tier`, `resolution_hours`, `is_closed`).\n\n' +
      'Rules:\n' +
      '- Include only closed tickets with a non-null `resolution_hours` (`is_closed = TRUE AND resolution_hours IS NOT NULL`).\n' +
      '- For each `tier`, compute:\n' +
      '  - `within_4h`: count where `resolution_hours <= 4.0`\n' +
      '  - `between_4_24h`: count where `resolution_hours > 4.0 AND resolution_hours <= 24.0`\n' +
      '  - `over_24h`: count where `resolution_hours > 24.0`\n' +
      '  - `total_closed`: total closed tickets in the tier\n' +
      '  - `sla_compliance_pct`: percentage of closed tickets resolved within 24 hours (`<= 24.0`), rounded to 2 decimals\n' +
      '- Order by `sla_compliance_pct DESC, tier ASC`.',
    orderMatters: true,
    hint: 'Use FILTER (WHERE ...) or SUM(CASE WHEN ... THEN 1 ELSE 0 END) to bucket resolution_hours cleanly without overlapping boundaries.',
    solutionSql: `SELECT
  tier,
  COUNT(*) FILTER (WHERE resolution_hours <= 4.0) AS within_4h,
  COUNT(*) FILTER (WHERE resolution_hours > 4.0 AND resolution_hours <= 24.0) AS between_4_24h,
  COUNT(*) FILTER (WHERE resolution_hours > 24.0) AS over_24h,
  COUNT(*) AS total_closed,
  ROUND(100.0 * COUNT(*) FILTER (WHERE resolution_hours <= 24.0) / COUNT(*), 2) AS sla_compliance_pct
FROM support_tickets
WHERE is_closed = TRUE AND resolution_hours IS NOT NULL
GROUP BY tier
ORDER BY sla_compliance_pct DESC, tier ASC;`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'support_tickets',
            columns: [
              { name: 'ticket_id', type: 'INT' },
              { name: 'tier', type: 'VARCHAR' },
              { name: 'resolution_hours', type: 'DOUBLE' },
              { name: 'is_closed', type: 'BOOLEAN' },
            ],
            rows: [
              [1, 'Enterprise', 2.5, true],
              [2, 'Enterprise', 12.0, true],
              [3, 'Enterprise', 30.0, true],
              [4, 'Enterprise', null, false],
              [5, 'Pro', 4.0, true],
              [6, 'Pro', 24.0, true],
              [7, 'Free', 36.0, true],
              [8, 'Free', 10.0, true],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'support_tickets',
            columns: [
              { name: 'ticket_id', type: 'INT' },
              { name: 'tier', type: 'VARCHAR' },
              { name: 'resolution_hours', type: 'DOUBLE' },
              { name: 'is_closed', type: 'BOOLEAN' },
            ],
            rows: [
              [1, 'Silver', 4.0, true],
              [2, 'Silver', 24.0, true],
              [3, 'Silver', 24.01, true],
              [4, 'Gold', 1.0, true],
              [5, 'Gold', 20.0, true],
              [6, 'Gold', 25.0, true],
              [7, 'Gold', null, true],
              [8, 'Bronze', 100.0, false],
            ],
          },
        ],
      },
    ],
  },

  {
    id: 'sql-agg2-cohort-retention',
    title: 'Monthly Signup Cohort Retention Buckets',
    difficulty: 'Hard',
    category: 'Aggregations & Group By',
    topic: 'Cohort Retention',
    description:
      'Compute monthly signup cohort retention metrics from `users` (`user_id`, `signup_date`) and `user_activity` (`user_id`, `activity_date`).\n\n' +
      'Rules:\n' +
      '- Group users by `cohort_month` defined as the first day of their signup month (`CAST(DATE_TRUNC(\'month\', signup_date) AS DATE)`).\n' +
      '- Include all users in `cohort_size`, even if they have zero rows in `user_activity`.\n' +
      '- Using `days_since = DATEDIFF(\'day\', u.signup_date, a.activity_date)`, compute:\n' +
      '  - `cohort_size`: distinct users in the cohort\n' +
      '  - `d0_active`: distinct users with `days_since = 0`\n' +
      '  - `d1_7_active`: distinct users with `days_since BETWEEN 1 AND 7`\n' +
      '  - `d8_30_active`: distinct users with `days_since BETWEEN 8 AND 30`\n' +
      '  - `w1_retention_pct`: `ROUND(100.0 * d1_7_active / cohort_size, 2)`\n' +
      '- Order by `cohort_month ASC`.',
    orderMatters: true,
    hint: 'LEFT JOIN users to user_activity so inactive users stay in cohort_size, then use COUNT(DISTINCT CASE WHEN DATEDIFF(...) ... THEN u.user_id END).',
    solutionSql: `SELECT
  CAST(DATE_TRUNC('month', u.signup_date) AS DATE) AS cohort_month,
  COUNT(DISTINCT u.user_id) AS cohort_size,
  COUNT(DISTINCT CASE WHEN DATEDIFF('day', u.signup_date, a.activity_date) = 0 THEN u.user_id END) AS d0_active,
  COUNT(DISTINCT CASE WHEN DATEDIFF('day', u.signup_date, a.activity_date) BETWEEN 1 AND 7 THEN u.user_id END) AS d1_7_active,
  COUNT(DISTINCT CASE WHEN DATEDIFF('day', u.signup_date, a.activity_date) BETWEEN 8 AND 30 THEN u.user_id END) AS d8_30_active,
  ROUND(
    100.0 * COUNT(DISTINCT CASE WHEN DATEDIFF('day', u.signup_date, a.activity_date) BETWEEN 1 AND 7 THEN u.user_id END)
    / COUNT(DISTINCT u.user_id),
    2
  ) AS w1_retention_pct
FROM users u
LEFT JOIN user_activity a
  ON u.user_id = a.user_id
GROUP BY CAST(DATE_TRUNC('month', u.signup_date) AS DATE)
ORDER BY cohort_month ASC;`,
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
              [2, '2025-01-10'],
              [3, '2025-01-20'],
              [4, '2025-02-02'],
              [5, '2025-02-14'],
            ],
          },
          {
            name: 'user_activity',
            columns: [
              { name: 'user_id', type: 'INT' },
              { name: 'activity_date', type: 'DATE' },
            ],
            rows: [
              [1, '2025-01-05'],
              [1, '2025-01-07'],
              [1, '2025-01-09'],
              [1, '2025-01-20'],
              [2, '2025-01-10'],
              [2, '2025-01-25'],
              [4, '2025-02-02'],
              [4, '2025-02-09'],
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
              [10, '2025-03-01'],
              [11, '2025-03-15'],
              [12, '2025-04-01'],
              [13, '2025-04-10'],
            ],
          },
          {
            name: 'user_activity',
            columns: [
              { name: 'user_id', type: 'INT' },
              { name: 'activity_date', type: 'DATE' },
            ],
            rows: [
              [10, '2025-02-28'],
              [10, '2025-03-02'],
              [10, '2025-03-08'],
              [10, '2025-03-09'],
              [10, '2025-03-31'],
              [10, '2025-04-05'],
              [12, '2025-04-01'],
            ],
          },
        ],
      },
    ],
  },

  // =========================================================================
  // WINDOW FUNCTIONS (15: 4 Easy, 8 Medium, 3 Hard)
  // =========================================================================
  {
    id: 'sql-win-row-number-latest-login',
    title: 'Latest Login per User',
    difficulty: 'Easy',
    category: 'Window Functions',
    topic: 'ROW_NUMBER & QUALIFY',
    description:
      'Retrieve each user\'s most recent login record from `login_events` (`login_id`, `user_id`, `login_date`, `device`).\n\n' +
      'Rules:\n' +
      '- Rank logins per `user_id` by `login_date DESC, login_id DESC`.\n' +
      '- Keep only the single latest row per user.\n' +
      '- Return `user_id`, `login_id`, `login_date`, `device`.\n' +
      '- Order by `user_id ASC`.',
    orderMatters: true,
    hint: 'Use ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY login_date DESC, login_id DESC) with DuckDB QUALIFY.',
    solutionSql: `SELECT
  user_id,
  login_id,
  login_date,
  device
FROM login_events
QUALIFY ROW_NUMBER() OVER (
  PARTITION BY user_id
  ORDER BY login_date DESC, login_id DESC
) = 1
ORDER BY user_id ASC;`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'login_events',
            columns: [
              { name: 'login_id', type: 'INT' },
              { name: 'user_id', type: 'INT' },
              { name: 'login_date', type: 'DATE' },
              { name: 'device', type: 'VARCHAR' },
            ],
            rows: [
              [1, 10, '2025-01-01', 'web'],
              [2, 10, '2025-01-05', 'ios'],
              [3, 20, '2025-01-03', 'android'],
              [4, 20, '2025-01-02', 'web'],
              [5, 30, '2025-01-04', 'web'],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'login_events',
            columns: [
              { name: 'login_id', type: 'INT' },
              { name: 'user_id', type: 'INT' },
              { name: 'login_date', type: 'DATE' },
              { name: 'device', type: 'VARCHAR' },
            ],
            rows: [
              [101, 1, '2025-05-10', 'web'],
              [105, 1, '2025-05-10', 'ios'],
              [103, 1, '2025-05-10', 'android'],
              [200, 2, '2025-05-01', 'web'],
            ],
          },
        ],
      },
    ],
  },

  {
    id: 'sql-win-rank-vs-dense-rank',
    title: 'Leaderboard Ranking with Ties',
    difficulty: 'Easy',
    category: 'Window Functions',
    topic: 'RANK vs DENSE_RANK',
    description:
      'Compare gapped and gapless leaderboard rankings on `player_scores` (`player_id`, `player_name`, `score`).\n\n' +
      'Rules:\n' +
      '- Compute `standard_rank` using `RANK() OVER (ORDER BY score DESC)`.\n' +
      '- Compute `dense_rank` using `DENSE_RANK() OVER (ORDER BY score DESC)`.\n' +
      '- Return `player_id`, `player_name`, `score`, `standard_rank`, `dense_rank`.\n' +
      '- Order by `score DESC, player_id ASC`.',
    orderMatters: true,
    hint: 'RANK leaves gaps after ties (1, 1, 3), whereas DENSE_RANK does not (1, 1, 2).',
    solutionSql: `SELECT
  player_id,
  player_name,
  score,
  RANK() OVER (ORDER BY score DESC) AS standard_rank,
  DENSE_RANK() OVER (ORDER BY score DESC) AS dense_rank
FROM player_scores
ORDER BY score DESC, player_id ASC;`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'player_scores',
            columns: [
              { name: 'player_id', type: 'INT' },
              { name: 'player_name', type: 'VARCHAR' },
              { name: 'score', type: 'INT' },
            ],
            rows: [
              [1, 'Ava', 950],
              [2, 'Ben', 900],
              [3, 'Cara', 900],
              [4, 'Dan', 820],
              [5, 'Eli', 780],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'player_scores',
            columns: [
              { name: 'player_id', type: 'INT' },
              { name: 'player_name', type: 'VARCHAR' },
              { name: 'score', type: 'INT' },
            ],
            rows: [
              [12, 'Zoe', 500],
              [10, 'Max', 500],
              [11, 'Leo', 500],
              [14, 'Nia', 400],
              [13, 'Kai', 400],
            ],
          },
        ],
      },
    ],
  },

  {
    id: 'sql-win-salary-vs-dept-avg',
    title: 'Employee Salary vs Department Average',
    difficulty: 'Easy',
    category: 'Window Functions',
    topic: 'Partitioned Aggregates',
    description:
      'Benchmark each employee\'s compensation against their department average using `employees` (`emp_id`, `emp_name`, `dept`, `salary`).\n\n' +
      'Rules:\n' +
      '- Keep every employee row.\n' +
      '- Compute `dept_avg_salary` = `ROUND(AVG(salary) OVER (PARTITION BY dept), 2)`.\n' +
      '- Compute `diff_from_avg` = `ROUND(salary - AVG(salary) OVER (PARTITION BY dept), 2)`.\n' +
      '- Return `emp_id`, `emp_name`, `dept`, `salary`, `dept_avg_salary`, `diff_from_avg`.\n' +
      '- Order by `dept ASC, diff_from_avg DESC, emp_id ASC`.',
    orderMatters: true,
    hint: 'Use AVG(salary) OVER (PARTITION BY dept) so you retain employee-level rows without collapsing via GROUP BY.',
    solutionSql: `SELECT
  emp_id,
  emp_name,
  dept,
  ROUND(CAST(salary AS DOUBLE), 2) AS salary,
  ROUND(CAST(AVG(salary) OVER (PARTITION BY dept) AS DOUBLE), 2) AS dept_avg_salary,
  ROUND(CAST(salary - AVG(salary) OVER (PARTITION BY dept) AS DOUBLE), 2) AS diff_from_avg
FROM employees
ORDER BY dept ASC, diff_from_avg DESC, emp_id ASC;`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'employees',
            columns: [
              { name: 'emp_id', type: 'INT' },
              { name: 'emp_name', type: 'VARCHAR' },
              { name: 'dept', type: 'VARCHAR' },
              { name: 'salary', type: 'DOUBLE' },
            ],
            rows: [
              [1, 'Alice', 'Data', 120000.0],
              [2, 'Bob', 'Data', 100000.0],
              [3, 'Carol', 'Data', 110000.0],
              [4, 'Dave', 'Sales', 80000.0],
              [5, 'Eve', 'Sales', 90000.0],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'employees',
            columns: [
              { name: 'emp_id', type: 'INT' },
              { name: 'emp_name', type: 'VARCHAR' },
              { name: 'dept', type: 'VARCHAR' },
              { name: 'salary', type: 'DOUBLE' },
            ],
            rows: [
              [10, 'Solo', 'Legal', 135000.0],
              [11, 'TwinA', 'Ops', 70000.0],
              [12, 'TwinB', 'Ops', 70000.0],
              [13, 'Mid', 'Ops', 71000.0],
            ],
          },
        ],
      },
    ],
  },

  {
    id: 'sql-win-running-revenue',
    title: 'Daily Running Revenue Sum',
    difficulty: 'Easy',
    category: 'Window Functions',
    topic: 'Running Totals',
    description:
      'Calculate cumulative revenue over time from `daily_sales` (`sale_date`, `revenue`), where each row represents a distinct `sale_date`.\n\n' +
      'Rules:\n' +
      '- Compute `running_revenue` = cumulative sum of `revenue` ordered by `sale_date ASC`, rounded to 2 decimals.\n' +
      '- Return `sale_date`, `revenue` (rounded to 2 decimals), and `running_revenue`.\n' +
      '- Order by `sale_date ASC`.',
    orderMatters: true,
    hint: 'Use SUM(revenue) OVER (ORDER BY sale_date ASC ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW).',
    solutionSql: `SELECT
  sale_date,
  ROUND(CAST(revenue AS DOUBLE), 2) AS revenue,
  ROUND(
    CAST(SUM(revenue) OVER (ORDER BY sale_date ASC ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS DOUBLE),
    2
  ) AS running_revenue
FROM daily_sales
ORDER BY sale_date ASC;`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'daily_sales',
            columns: [
              { name: 'sale_date', type: 'DATE' },
              { name: 'revenue', type: 'DOUBLE' },
            ],
            rows: [
              ['2025-04-01', 120.5],
              ['2025-04-02', 80.25],
              ['2025-04-03', 200.0],
              ['2025-04-04', 49.25],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'daily_sales',
            columns: [
              { name: 'sale_date', type: 'DATE' },
              { name: 'revenue', type: 'DOUBLE' },
            ],
            rows: [
              ['2025-04-12', 0.0],
              ['2025-04-10', 55.55],
              ['2025-04-13', 144.45],
              ['2025-04-11', 0.0],
            ],
          },
        ],
      },
    ],
  },

  {
    id: 'sql-win-top-n-per-dept',
    title: 'Top 2 Earners per Department (Including Ties)',
    difficulty: 'Medium',
    category: 'Window Functions',
    topic: 'Top-N per Group',
    description:
      'Find the top 2 highest-paid salary tiers in each department from `staff` (`emp_id`, `emp_name`, `department`, `salary`).\n\n' +
      'Rules:\n' +
      '- Rank salaries within each `department` in descending order using `DENSE_RANK()` so ties at 1st or 2nd place are all included.\n' +
      '- Keep rows where `salary_rank <= 2`.\n' +
      '- Return `department`, `emp_id`, `emp_name`, `salary`, `salary_rank`.\n' +
      '- Order by `department ASC, salary_rank ASC, emp_id ASC`.',
    orderMatters: true,
    hint: 'Compute DENSE_RANK() OVER (PARTITION BY department ORDER BY salary DESC) and filter with QUALIFY salary_rank <= 2 (or an outer WHERE).',
    solutionSql: `SELECT
  department,
  emp_id,
  emp_name,
  salary,
  DENSE_RANK() OVER (PARTITION BY department ORDER BY salary DESC) AS salary_rank
FROM staff
QUALIFY salary_rank <= 2
ORDER BY department ASC, salary_rank ASC, emp_id ASC;`,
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
              { name: 'salary', type: 'INT' },
            ],
            rows: [
              [1, 'Liam', 'Eng', 160000],
              [2, 'Noah', 'Eng', 150000],
              [3, 'Maya', 'Eng', 140000],
              [4, 'Aria', 'Product', 145000],
              [5, 'Zane', 'Product', 130000],
              [6, 'Vera', 'Product', 120000],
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
              { name: 'salary', type: 'INT' },
            ],
            rows: [
              [10, 'A', 'Design', 110000],
              [11, 'B', 'Design', 100000],
              [12, 'C', 'Design', 100000],
              [13, 'D', 'Design', 90000],
              [14, 'E', 'HR', 85000],
            ],
          },
        ],
      },
    ],
  },

  {
    id: 'sql-win-qualify-top-products',
    title: 'Top-Selling Product per Category',
    difficulty: 'Medium',
    category: 'Window Functions',
    topic: 'QUALIFY Filtering',
    description:
      'Identify the single best-performing product in each category from `product_sales` (`product_id`, `product_name`, `category`, `units_sold`, `revenue`).\n\n' +
      'Rules:\n' +
      '- Rank products within each `category` by `revenue DESC, units_sold DESC, product_id ASC`.\n' +
      '- Keep only rank 1 per category.\n' +
      '- Return `category`, `product_id`, `product_name`, `units_sold`, `revenue` (rounded to 2 decimals).\n' +
      '- Order by `category ASC`.',
    orderMatters: true,
    hint: 'Use ROW_NUMBER() OVER (PARTITION BY category ORDER BY revenue DESC, units_sold DESC, product_id ASC) = 1 inside QUALIFY.',
    solutionSql: `SELECT
  category,
  product_id,
  product_name,
  units_sold,
  ROUND(CAST(revenue AS DOUBLE), 2) AS revenue
FROM product_sales
QUALIFY ROW_NUMBER() OVER (
  PARTITION BY category
  ORDER BY revenue DESC, units_sold DESC, product_id ASC
) = 1
ORDER BY category ASC;`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'product_sales',
            columns: [
              { name: 'product_id', type: 'INT' },
              { name: 'product_name', type: 'VARCHAR' },
              { name: 'category', type: 'VARCHAR' },
              { name: 'units_sold', type: 'INT' },
              { name: 'revenue', type: 'DOUBLE' },
            ],
            rows: [
              [1, 'Router X', 'Hardware', 40, 4800.0],
              [2, 'Switch S', 'Hardware', 60, 3600.0],
              [3, 'Cloud Sync', 'Software', 120, 6000.0],
              [4, 'Vault Pro', 'Software', 90, 5400.0],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'product_sales',
            columns: [
              { name: 'product_id', type: 'INT' },
              { name: 'product_name', type: 'VARCHAR' },
              { name: 'category', type: 'VARCHAR' },
              { name: 'units_sold', type: 'INT' },
              { name: 'revenue', type: 'DOUBLE' },
            ],
            rows: [
              [10, 'Cable A', 'Accessories', 100, 1000.0],
              [11, 'Cable B', 'Accessories', 125, 1000.0],
              [22, 'Monitor Z', 'Displays', 10, 2500.0],
              [20, 'Monitor Y', 'Displays', 10, 2500.0],
            ],
          },
        ],
      },
    ],
  },

  {
    id: 'sql-win-lag-mom-change',
    title: 'Month-over-Month Regional Revenue Change',
    difficulty: 'Medium',
    category: 'Window Functions',
    topic: 'LAG Period Comparison',
    description:
      'Track month-over-month revenue changes per region from `monthly_metrics` (`month_start`, `region`, `revenue`), where each `(region, month_start)` is unique.\n\n' +
      'Rules:\n' +
      '- Partition by `region` and order by `month_start ASC`.\n' +
      '- Compute:\n' +
      '  - `prev_revenue`: previous month\'s `revenue` (`NULL` for a region\'s first month)\n' +
      '  - `mom_diff`: `ROUND(revenue - prev_revenue, 2)` (`NULL` if `prev_revenue` is `NULL`)\n' +
      '  - `mom_pct_change`: `ROUND(100.0 * (revenue - prev_revenue) / NULLIF(prev_revenue, 0), 2)` (`NULL` if `prev_revenue` is `NULL` or `0`)\n' +
      '- Return `region`, `month_start`, `revenue` (rounded to 2 decimals), `prev_revenue` (rounded to 2 decimals), `mom_diff`, `mom_pct_change`.\n' +
      '- Order by `region ASC, month_start ASC`.',
    orderMatters: true,
    hint: 'Use LAG(revenue) OVER (PARTITION BY region ORDER BY month_start ASC) and protect percentage division with NULLIF(prev_revenue, 0).',
    solutionSql: `WITH lagged AS (
  SELECT
    region,
    month_start,
    CAST(revenue AS DOUBLE) AS revenue,
    CAST(LAG(revenue) OVER (PARTITION BY region ORDER BY month_start ASC) AS DOUBLE) AS prev_revenue
  FROM monthly_metrics
)
SELECT
  region,
  month_start,
  ROUND(revenue, 2) AS revenue,
  ROUND(prev_revenue, 2) AS prev_revenue,
  ROUND(revenue - prev_revenue, 2) AS mom_diff,
  ROUND(100.0 * (revenue - prev_revenue) / NULLIF(prev_revenue, 0), 2) AS mom_pct_change
FROM lagged
ORDER BY region ASC, month_start ASC;`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'monthly_metrics',
            columns: [
              { name: 'month_start', type: 'DATE' },
              { name: 'region', type: 'VARCHAR' },
              { name: 'revenue', type: 'DOUBLE' },
            ],
            rows: [
              ['2025-01-01', 'NA', 1000.0],
              ['2025-02-01', 'NA', 1250.0],
              ['2025-03-01', 'NA', 1000.0],
              ['2025-01-01', 'EU', 500.0],
              ['2025-02-01', 'EU', 600.0],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'monthly_metrics',
            columns: [
              { name: 'month_start', type: 'DATE' },
              { name: 'region', type: 'VARCHAR' },
              { name: 'revenue', type: 'DOUBLE' },
            ],
            rows: [
              ['2025-01-01', 'APAC', 0.0],
              ['2025-02-01', 'APAC', 300.0],
              ['2025-03-01', 'APAC', 0.0],
              ['2025-01-01', 'LATAM', 450.0],
            ],
          },
        ],
      },
    ],
  },

  {
    id: 'sql-win-lead-next-order',
    title: 'Days Until Customer Next Order',
    difficulty: 'Medium',
    category: 'Window Functions',
    topic: 'LEAD Date Intervals',
    description:
      'Measure repeat purchase cadence from `customer_orders` (`order_id`, `customer_id`, `order_date`, `amount`).\n\n' +
      'Rules:\n' +
      '- Partition by `customer_id` and order by `order_date ASC, order_id ASC`.\n' +
      '- Find each order\'s `next_order_date` using `LEAD(order_date)` (`NULL` for the customer\'s final order).\n' +
      '- Compute `days_until_next` = `DATEDIFF(\'day\', order_date, next_order_date)` (`NULL` when there is no next order).\n' +
      '- Return `customer_id`, `order_id`, `order_date`, `next_order_date`, `days_until_next`.\n' +
      '- Order by `customer_id ASC, order_date ASC, order_id ASC`.',
    orderMatters: true,
    hint: 'Use LEAD(order_date) OVER (PARTITION BY customer_id ORDER BY order_date ASC, order_id ASC) and DATEDIFF(\'day\', order_date, next_order_date).',
    solutionSql: `SELECT
  customer_id,
  order_id,
  order_date,
  LEAD(order_date) OVER (PARTITION BY customer_id ORDER BY order_date ASC, order_id ASC) AS next_order_date,
  DATEDIFF(
    'day',
    order_date,
    LEAD(order_date) OVER (PARTITION BY customer_id ORDER BY order_date ASC, order_id ASC)
  ) AS days_until_next
FROM customer_orders
ORDER BY customer_id ASC, order_date ASC, order_id ASC;`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'customer_orders',
            columns: [
              { name: 'order_id', type: 'INT' },
              { name: 'customer_id', type: 'INT' },
              { name: 'order_date', type: 'DATE' },
              { name: 'amount', type: 'DOUBLE' },
            ],
            rows: [
              [1, 100, '2025-01-01', 50.0],
              [2, 100, '2025-01-11', 75.0],
              [3, 100, '2025-01-20', 40.0],
              [4, 200, '2025-01-05', 120.0],
              [5, 200, '2025-02-04', 90.0],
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
              { name: 'order_date', type: 'DATE' },
              { name: 'amount', type: 'DOUBLE' },
            ],
            rows: [
              [11, 300, '2025-03-01', 25.0],
              [10, 300, '2025-03-01', 30.0],
              [12, 300, '2025-03-06', 60.0],
              [13, 400, '2025-03-10', 80.0],
            ],
          },
        ],
      },
    ],
  },

  {
    id: 'sql-win-3day-moving-avg',
    title: 'Trailing 3-Record Moving Average of DAU',
    difficulty: 'Medium',
    category: 'Window Functions',
    topic: 'Moving Averages',
    description:
      'Smooth daily active user counts using `daily_dau` (`metric_date`, `dau`), where each row is a unique `metric_date`.\n\n' +
      'Rules:\n' +
      '- Ordered by `metric_date ASC`, compute `moving_avg_3d` as the average of `dau` over the current row and up to 2 preceding rows (`ROWS BETWEEN 2 PRECEDING AND CURRENT ROW`), rounded to 2 decimals.\n' +
      '- Return `metric_date`, `dau`, `moving_avg_3d`.\n' +
      '- Order by `metric_date ASC`.',
    orderMatters: true,
    hint: 'Use AVG(dau) OVER (ORDER BY metric_date ASC ROWS BETWEEN 2 PRECEDING AND CURRENT ROW). The first two rows average 1 and 2 values respectively.',
    solutionSql: `SELECT
  metric_date,
  dau,
  ROUND(
    CAST(AVG(dau) OVER (ORDER BY metric_date ASC ROWS BETWEEN 2 PRECEDING AND CURRENT ROW) AS DOUBLE),
    2
  ) AS moving_avg_3d
FROM daily_dau
ORDER BY metric_date ASC;`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'daily_dau',
            columns: [
              { name: 'metric_date', type: 'DATE' },
              { name: 'dau', type: 'INT' },
            ],
            rows: [
              ['2025-05-01', 100],
              ['2025-05-02', 120],
              ['2025-05-03', 140],
              ['2025-05-04', 110],
              ['2025-05-05', 170],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'daily_dau',
            columns: [
              { name: 'metric_date', type: 'DATE' },
              { name: 'dau', type: 'INT' },
            ],
            rows: [
              ['2025-06-03', 10],
              ['2025-06-01', 0],
              ['2025-06-02', 5],
            ],
          },
        ],
      },
    ],
  },

  {
    id: 'sql-win-cumulative-pct-pareto',
    title: 'Cumulative Revenue Share (Pareto Analysis)',
    difficulty: 'Medium',
    category: 'Window Functions',
    topic: 'Cumulative Percentage',
    description:
      'Perform a Pareto revenue breakdown across SKUs from `sku_sales` (`sku`, `revenue`), where each `sku` is unique.\n\n' +
      'Rules:\n' +
      '- Rank SKUs by `revenue DESC, sku ASC`.\n' +
      '- Compute:\n' +
      '  - `pct_of_total`: `ROUND(100.0 * revenue / SUM(revenue) OVER (), 2)`\n' +
      '  - `cumulative_pct`: cumulative percentage of total revenue up to the current SKU (`ROUND(100.0 * SUM(revenue) OVER (ORDER BY revenue DESC, sku ASC ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) / SUM(revenue) OVER (), 2)`)\n' +
      '- Return `sku`, `revenue` (rounded to 2 decimals), `pct_of_total`, `cumulative_pct`.\n' +
      '- Order by `revenue DESC, sku ASC`.',
    orderMatters: true,
    hint: 'Combine an unpartitioned SUM(revenue) OVER () denominator with a running SUM(revenue) OVER (ORDER BY revenue DESC, sku ASC ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) numerator.',
    solutionSql: `SELECT
  sku,
  ROUND(CAST(revenue AS DOUBLE), 2) AS revenue,
  ROUND(100.0 * CAST(revenue AS DOUBLE) / SUM(revenue) OVER (), 2) AS pct_of_total,
  ROUND(
    100.0 * CAST(SUM(revenue) OVER (ORDER BY revenue DESC, sku ASC ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS DOUBLE)
    / SUM(revenue) OVER (),
    2
  ) AS cumulative_pct
FROM sku_sales
ORDER BY revenue DESC, sku ASC;`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'sku_sales',
            columns: [
              { name: 'sku', type: 'VARCHAR' },
              { name: 'revenue', type: 'DOUBLE' },
            ],
            rows: [
              ['SKU-A', 500.0],
              ['SKU-B', 300.0],
              ['SKU-C', 150.0],
              ['SKU-D', 50.0],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'sku_sales',
            columns: [
              { name: 'sku', type: 'VARCHAR' },
              { name: 'revenue', type: 'DOUBLE' },
            ],
            rows: [
              ['SKU-3', 200.0],
              ['SKU-1', 200.0],
              ['SKU-2', 200.0],
            ],
          },
        ],
      },
    ],
  },

  {
    id: 'sql-win-first-last-price',
    title: 'Initial vs Latest Price per Product',
    difficulty: 'Medium',
    category: 'Window Functions',
    topic: 'FIRST_VALUE & LAST_VALUE',
    description:
      'Summarize price drift per product from `price_history` (`product_id`, `effective_date`, `price`), where `(product_id, effective_date)` is unique.\n\n' +
      'Rules:\n' +
      '- For each `product_id`, find its `initial_price` (earliest `effective_date`), `latest_price` (most recent `effective_date`), and `net_change` (`ROUND(latest_price - initial_price, 2)`).\n' +
      '- Return exactly one row per `product_id`: `product_id`, `initial_price` (rounded to 2 decimals), `latest_price` (rounded to 2 decimals), `net_change`.\n' +
      '- Order by `product_id ASC`.',
    orderMatters: true,
    hint: 'Remember that LAST_VALUE needs ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING; pair with QUALIFY ROW_NUMBER() ... = 1 to emit one row per product.',
    solutionSql: `SELECT
  product_id,
  ROUND(CAST(FIRST_VALUE(price) OVER (
    PARTITION BY product_id
    ORDER BY effective_date ASC
    ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING
  ) AS DOUBLE), 2) AS initial_price,
  ROUND(CAST(LAST_VALUE(price) OVER (
    PARTITION BY product_id
    ORDER BY effective_date ASC
    ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING
  ) AS DOUBLE), 2) AS latest_price,
  ROUND(CAST(
    LAST_VALUE(price) OVER (
      PARTITION BY product_id
      ORDER BY effective_date ASC
      ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING
    ) - FIRST_VALUE(price) OVER (
      PARTITION BY product_id
      ORDER BY effective_date ASC
      ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING
    ) AS DOUBLE
  ), 2) AS net_change
FROM price_history
QUALIFY ROW_NUMBER() OVER (PARTITION BY product_id ORDER BY effective_date ASC) = 1
ORDER BY product_id ASC;`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'price_history',
            columns: [
              { name: 'product_id', type: 'INT' },
              { name: 'effective_date', type: 'DATE' },
              { name: 'price', type: 'DOUBLE' },
            ],
            rows: [
              [1, '2025-01-01', 19.99],
              [1, '2025-02-01', 24.99],
              [1, '2025-03-01', 22.99],
              [2, '2025-01-15', 50.0],
              [2, '2025-03-10', 45.0],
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
              { name: 'product_id', type: 'INT' },
              { name: 'effective_date', type: 'DATE' },
              { name: 'price', type: 'DOUBLE' },
            ],
            rows: [
              [5, '2025-01-01', 100.0],
              [6, '2025-04-01', 30.0],
              [6, '2025-02-01', 30.0],
              [6, '2025-03-01', 40.0],
            ],
          },
        ],
      },
    ],
  },

  {
    id: 'sql-win-percent-rank-ntile',
    title: 'Regional Order Value Quartiles',
    difficulty: 'Medium',
    category: 'Window Functions',
    topic: 'NTILE Bucketing',
    description:
      'Segment orders into 4 spend quartiles per region using `orders_q` (`order_id`, `region`, `order_total`).\n\n' +
      'Rules:\n' +
      '- Partition by `region` and order by `order_total ASC, order_id ASC`.\n' +
      '- Assign `spend_quartile` using `NTILE(4)` (`1` = lowest spend bucket, `4` = highest).\n' +
      '- Return `region`, `order_id`, `order_total` (rounded to 2 decimals), `spend_quartile`.\n' +
      '- Order by `region ASC, spend_quartile ASC, order_total ASC, order_id ASC`.',
    orderMatters: true,
    hint: 'Use NTILE(4) OVER (PARTITION BY region ORDER BY order_total ASC, order_id ASC) for deterministic quartile assignment.',
    solutionSql: `SELECT
  region,
  order_id,
  ROUND(CAST(order_total AS DOUBLE), 2) AS order_total,
  NTILE(4) OVER (PARTITION BY region ORDER BY order_total ASC, order_id ASC) AS spend_quartile
FROM orders_q
ORDER BY region ASC, spend_quartile ASC, order_total ASC, order_id ASC;`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'orders_q',
            columns: [
              { name: 'order_id', type: 'INT' },
              { name: 'region', type: 'VARCHAR' },
              { name: 'order_total', type: 'DOUBLE' },
            ],
            rows: [
              [1, 'East', 20.0],
              [2, 'East', 40.0],
              [3, 'East', 60.0],
              [4, 'East', 80.0],
              [5, 'West', 15.0],
              [6, 'West', 35.0],
              [7, 'West', 55.0],
              [8, 'West', 95.0],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'orders_q',
            columns: [
              { name: 'order_id', type: 'INT' },
              { name: 'region', type: 'VARCHAR' },
              { name: 'order_total', type: 'DOUBLE' },
            ],
            rows: [
              [10, 'North', 50.0],
              [11, 'North', 50.0],
              [12, 'North', 75.0],
              [13, 'South', 100.0],
              [14, 'South', 10.0],
              [15, 'South', 20.0],
              [16, 'South', 30.0],
              [17, 'South', 40.0],
            ],
          },
        ],
      },
    ],
  },

  {
    id: 'sql-win-dedup-cdc-stream',
    title: 'Deduplicate CDC Stream & Remove Deletes',
    difficulty: 'Hard',
    category: 'Window Functions',
    topic: 'CDC State Materialization',
    description:
      'Materialize the current active user table from an append-only CDC stream `cdc_users` (`seq_id`, `user_id`, `op`, `email`, `plan`, `updated_at`), where `op` is `\'INSERT\'`, `\'UPDATE\'`, or `\'DELETE\'`.\n\n' +
      'Rules:\n' +
      '- For each `user_id`, pick the latest CDC event ordered by `updated_at DESC, seq_id DESC`.\n' +
      '- Exclude any `user_id` whose latest CDC operation is `\'DELETE\'`.\n' +
      '- Return `user_id`, `email`, `plan`, `updated_at`.\n' +
      '- Order by `user_id ASC`.',
    orderMatters: true,
    hint: 'Find the latest event per user_id FIRST (via CTE + QUALIFY ROW_NUMBER() = 1), THEN filter WHERE op <> \'DELETE\' — never filter deletes before taking the latest row!',
    solutionSql: `WITH latest_events AS (
  SELECT
    user_id,
    op,
    email,
    plan,
    updated_at
  FROM cdc_users
  QUALIFY ROW_NUMBER() OVER (
    PARTITION BY user_id
    ORDER BY updated_at DESC, seq_id DESC
  ) = 1
)
SELECT
  user_id,
  email,
  plan,
  updated_at
FROM latest_events
WHERE op <> 'DELETE'
ORDER BY user_id ASC;`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'cdc_users',
            columns: [
              { name: 'seq_id', type: 'INT' },
              { name: 'user_id', type: 'INT' },
              { name: 'op', type: 'VARCHAR' },
              { name: 'email', type: 'VARCHAR' },
              { name: 'plan', type: 'VARCHAR' },
              { name: 'updated_at', type: 'DATE' },
            ],
            rows: [
              [1, 1, 'INSERT', 'a@co.io', 'free', '2025-01-01'],
              [2, 1, 'UPDATE', 'a@co.io', 'pro', '2025-01-05'],
              [3, 2, 'INSERT', 'b@co.io', 'free', '2025-01-02'],
              [4, 2, 'DELETE', 'b@co.io', 'free', '2025-01-06'],
              [5, 3, 'INSERT', 'c@co.io', 'team', '2025-01-03'],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'cdc_users',
            columns: [
              { name: 'seq_id', type: 'INT' },
              { name: 'user_id', type: 'INT' },
              { name: 'op', type: 'VARCHAR' },
              { name: 'email', type: 'VARCHAR' },
              { name: 'plan', type: 'VARCHAR' },
              { name: 'updated_at', type: 'DATE' },
            ],
            rows: [
              [10, 5, 'INSERT', 'e@co.io', 'free', '2025-02-01'],
              [11, 5, 'DELETE', 'e@co.io', 'free', '2025-02-01'],
              [12, 6, 'INSERT', 'f@co.io', 'free', '2025-02-01'],
              [13, 6, 'DELETE', 'f@co.io', 'free', '2025-02-02'],
              [14, 6, 'INSERT', 'f_new@co.io', 'pro', '2025-02-05'],
            ],
          },
        ],
      },
    ],
  },

  {
    id: 'sql-win-consecutive-streak',
    title: 'Longest Consecutive Check-In Streak per User',
    difficulty: 'Hard',
    category: 'Window Functions',
    topic: 'Gaps & Islands',
    description:
      'Find each user\'s longest streak of consecutive calendar days with a check-in from `user_checkins` (`user_id`, `checkin_date`). Note that duplicate check-ins on the same date may exist.\n\n' +
      'Rules:\n' +
      '- Deduplicate `(user_id, checkin_date)` before computing streaks.\n' +
      '- Identify consecutive-day streaks per `user_id`.\n' +
      '- Select each user\'s longest streak (`longest_streak_days`), breaking ties in streak length by earliest `streak_start ASC`.\n' +
      '- Return `user_id`, `longest_streak_days`, `streak_start`, `streak_end`.\n' +
      '- Order by `longest_streak_days DESC, user_id ASC`.',
    orderMatters: true,
    hint: 'Deduplicate dates in a CTE, subtract ROW_NUMBER() days from checkin_date to assign an island key, aggregate each island, then pick the top island per user.',
    solutionSql: `WITH distinct_days AS (
  SELECT DISTINCT user_id, checkin_date
  FROM user_checkins
),
islands AS (
  SELECT
    user_id,
    checkin_date,
    DATEDIFF('day', DATE '1970-01-01', checkin_date)
      - ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY checkin_date ASC) AS island_id
  FROM distinct_days
),
streaks AS (
  SELECT
    user_id,
    COUNT(*) AS longest_streak_days,
    MIN(checkin_date) AS streak_start,
    MAX(checkin_date) AS streak_end
  FROM islands
  GROUP BY user_id, island_id
)
SELECT
  user_id,
  longest_streak_days,
  streak_start,
  streak_end
FROM streaks
QUALIFY ROW_NUMBER() OVER (
  PARTITION BY user_id
  ORDER BY longest_streak_days DESC, streak_start ASC
) = 1
ORDER BY longest_streak_days DESC, user_id ASC;`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'user_checkins',
            columns: [
              { name: 'user_id', type: 'INT' },
              { name: 'checkin_date', type: 'DATE' },
            ],
            rows: [
              [1, '2025-01-01'],
              [1, '2025-01-02'],
              [1, '2025-01-03'],
              [1, '2025-01-05'],
              [2, '2025-01-01'],
              [2, '2025-01-02'],
              [3, '2025-01-10'],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'user_checkins',
            columns: [
              { name: 'user_id', type: 'INT' },
              { name: 'checkin_date', type: 'DATE' },
            ],
            rows: [
              [10, '2025-02-01'],
              [10, '2025-02-01'],
              [10, '2025-02-02'],
              [10, '2025-02-05'],
              [10, '2025-02-06'],
              [11, '2025-02-28'],
              [11, '2025-03-01'],
              [11, '2025-03-02'],
            ],
          },
        ],
      },
    ],
  },

  {
    id: 'sql-win-rolling-7d-active-spend',
    title: 'Trailing 7-Day Calendar Window Customer Spend',
    difficulty: 'Hard',
    category: 'Window Functions',
    topic: 'Date RANGE Window Frame',
    description:
      'Compute rolling 7-day customer spend over sparse transaction dates from `card_txns` (`txn_id`, `customer_id`, `txn_date`, `amount`).\n\n' +
      'Rules:\n' +
      '- First aggregate `card_txns` to one row per `(customer_id, txn_date)` with `daily_spend = ROUND(SUM(amount), 2)`.\n' +
      '- Then, for each active `(customer_id, txn_date)`, compute `rolling_7d_spend` as the sum of `daily_spend` for that customer across the trailing 7 calendar days (`txn_date - 6 days` through `txn_date`, inclusive), rounded to 2 decimals.\n' +
      '- Return `customer_id`, `txn_date`, `daily_spend`, `rolling_7d_spend`.\n' +
      '- Order by `customer_id ASC, txn_date ASC`.',
    orderMatters: true,
    hint: 'Aggregate to daily totals in a CTE, then use RANGE BETWEEN INTERVAL \'6 days\' PRECEDING AND CURRENT ROW ordered by txn_date ASC.',
    solutionSql: `WITH daily AS (
  SELECT
    customer_id,
    txn_date,
    CAST(SUM(amount) AS DOUBLE) AS daily_spend
  FROM card_txns
  GROUP BY customer_id, txn_date
)
SELECT
  customer_id,
  txn_date,
  ROUND(daily_spend, 2) AS daily_spend,
  ROUND(
    SUM(daily_spend) OVER (
      PARTITION BY customer_id
      ORDER BY txn_date ASC
      RANGE BETWEEN INTERVAL '6 days' PRECEDING AND CURRENT ROW
    ),
    2
  ) AS rolling_7d_spend
FROM daily
ORDER BY customer_id ASC, txn_date ASC;`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'card_txns',
            columns: [
              { name: 'txn_id', type: 'INT' },
              { name: 'customer_id', type: 'INT' },
              { name: 'txn_date', type: 'DATE' },
              { name: 'amount', type: 'DOUBLE' },
            ],
            rows: [
              [1, 1, '2025-03-01', 40.0],
              [2, 1, '2025-03-01', 10.0],
              [3, 1, '2025-03-05', 30.0],
              [4, 1, '2025-03-08', 25.0],
              [5, 2, '2025-03-02', 100.0],
              [6, 2, '2025-03-08', 50.0],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'card_txns',
            columns: [
              { name: 'txn_id', type: 'INT' },
              { name: 'customer_id', type: 'INT' },
              { name: 'txn_date', type: 'DATE' },
              { name: 'amount', type: 'DOUBLE' },
            ],
            rows: [
              [10, 7, '2025-04-01', 100.0],
              [11, 7, '2025-04-07', 20.0],
              [12, 7, '2025-04-08', 15.0],
              [13, 7, '2025-04-20', 60.0],
            ],
          },
        ],
      },
    ],
  },

  // =========================================================================
  // CTEs & SUBQUERIES (5: 1 Easy, 3 Medium, 1 Hard)
  // =========================================================================
  {
    id: 'sql-cte-above-average-orders',
    title: 'Orders Above Customer Average',
    difficulty: 'Easy',
    category: 'CTEs & Subqueries',
    topic: 'CTE Aggregation Join',
    description:
      'Flag unusually large orders by comparing each order against that customer\'s own average order amount in `orders` (`order_id`, `customer_id`, `order_date`, `amount`).\n\n' +
      'Rules:\n' +
      '- Compute each customer\'s average `amount` across all their orders.\n' +
      '- Return only orders where `amount > customer_avg` (strictly greater).\n' +
      '- Output `order_id`, `customer_id`, `order_date`, `amount` (rounded to 2 decimals), and `customer_avg` (rounded to 2 decimals).\n' +
      '- Order by `customer_id ASC, amount DESC, order_id ASC`.',
    orderMatters: true,
    hint: 'Compute AVG(amount) per customer_id in a CTE, join it back to orders on customer_id, and filter WHERE o.amount > c.customer_avg.',
    solutionSql: `WITH cust_stats AS (
  SELECT
    customer_id,
    CAST(AVG(amount) AS DOUBLE) AS raw_avg
  FROM orders
  GROUP BY customer_id
)
SELECT
  o.order_id,
  o.customer_id,
  o.order_date,
  ROUND(CAST(o.amount AS DOUBLE), 2) AS amount,
  ROUND(c.raw_avg, 2) AS customer_avg
FROM orders o
JOIN cust_stats c
  ON o.customer_id = c.customer_id
WHERE o.amount > c.raw_avg
ORDER BY o.customer_id ASC, amount DESC, o.order_id ASC;`,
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
            ],
            rows: [
              [1, 10, '2025-01-01', 50.0],
              [2, 10, '2025-01-05', 150.0],
              [3, 10, '2025-01-10', 100.0],
              [4, 20, '2025-01-02', 40.0],
              [5, 20, '2025-01-06', 80.0],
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
            ],
            rows: [
              [10, 30, '2025-02-01', 75.0],
              [11, 40, '2025-02-01', 60.0],
              [12, 40, '2025-02-02', 60.0],
              [13, 50, '2025-02-01', 20.0],
              [14, 50, '2025-02-02', 80.0],
              [15, 50, '2025-02-03', 80.0],
            ],
          },
        ],
      },
    ],
  },

  {
    id: 'sql-cte-multi-step-funnel',
    title: 'Multi-Step Sequential SaaS Funnel',
    difficulty: 'Medium',
    category: 'CTEs & Subqueries',
    topic: 'Multi-Step Funnel CTE',
    description:
      'Build a strict sequential B2B SaaS activation funnel by plan using `accounts` (`account_id`, `plan`, `created_date`) and `events` (`event_id`, `account_id`, `event_name`, `event_date`).\n\n' +
      'Rules:\n' +
      '- Each account starts at creation (`created_date`).\n' +
      '- Stage 1 (`setup`): earliest `\'workspace_setup\'` event on or after `created_date` (`setup_date >= created_date`).\n' +
      '- Stage 2 (`pipeline`): earliest `\'first_pipeline\'` event on or after `setup_date` (only for accounts that reached Stage 1).\n' +
      '- Stage 3 (`billable`): earliest `\'active_billable\'` event on or after `pipeline_date` (only for accounts that reached Stage 2).\n' +
      '- For each `plan`, output `total_accounts`, `setup_accounts`, `pipeline_accounts`, `billable_accounts`, and `overall_conv_pct` (`ROUND(100.0 * billable_accounts / total_accounts, 2)`).\n' +
      '- Order by `overall_conv_pct DESC, plan ASC`.',
    orderMatters: true,
    hint: 'Chain three CTEs (one per stage) joining to the previous stage\'s date so out-of-order events are excluded.',
    solutionSql: `WITH s1_setup AS (
  SELECT
    a.account_id,
    MIN(e.event_date) AS setup_date
  FROM accounts a
  JOIN events e
    ON a.account_id = e.account_id
   AND e.event_name = 'workspace_setup'
   AND e.event_date >= a.created_date
  GROUP BY a.account_id
),
s2_pipeline AS (
  SELECT
    s1.account_id,
    MIN(e.event_date) AS pipeline_date
  FROM s1_setup s1
  JOIN events e
    ON s1.account_id = e.account_id
   AND e.event_name = 'first_pipeline'
   AND e.event_date >= s1.setup_date
  GROUP BY s1.account_id
),
s3_billable AS (
  SELECT
    s2.account_id,
    MIN(e.event_date) AS billable_date
  FROM s2_pipeline s2
  JOIN events e
    ON s2.account_id = e.account_id
   AND e.event_name = 'active_billable'
   AND e.event_date >= s2.pipeline_date
  GROUP BY s2.account_id
)
SELECT
  a.plan,
  COUNT(*) AS total_accounts,
  COUNT(s1.account_id) AS setup_accounts,
  COUNT(s2.account_id) AS pipeline_accounts,
  COUNT(s3.account_id) AS billable_accounts,
  ROUND(100.0 * COUNT(s3.account_id) / COUNT(*), 2) AS overall_conv_pct
FROM accounts a
LEFT JOIN s1_setup s1 ON a.account_id = s1.account_id
LEFT JOIN s2_pipeline s2 ON a.account_id = s2.account_id
LEFT JOIN s3_billable s3 ON a.account_id = s3.account_id
GROUP BY a.plan
ORDER BY overall_conv_pct DESC, a.plan ASC;`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'accounts',
            columns: [
              { name: 'account_id', type: 'INT' },
              { name: 'plan', type: 'VARCHAR' },
              { name: 'created_date', type: 'DATE' },
            ],
            rows: [
              [1, 'Growth', '2025-01-01'],
              [2, 'Growth', '2025-01-02'],
              [3, 'Starter', '2025-01-01'],
              [4, 'Starter', '2025-01-03'],
            ],
          },
          {
            name: 'events',
            columns: [
              { name: 'event_id', type: 'INT' },
              { name: 'account_id', type: 'INT' },
              { name: 'event_name', type: 'VARCHAR' },
              { name: 'event_date', type: 'DATE' },
            ],
            rows: [
              [1, 1, 'workspace_setup', '2025-01-01'],
              [2, 1, 'first_pipeline', '2025-01-03'],
              [3, 1, 'active_billable', '2025-01-05'],
              [4, 2, 'workspace_setup', '2025-01-04'],
              [5, 3, 'workspace_setup', '2025-01-02'],
              [6, 3, 'first_pipeline', '2025-01-04'],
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
              { name: 'plan', type: 'VARCHAR' },
              { name: 'created_date', type: 'DATE' },
            ],
            rows: [
              [10, 'Enterprise', '2025-02-10'],
              [11, 'Enterprise', '2025-02-01'],
              [12, 'Team', '2025-02-01'],
            ],
          },
          {
            name: 'events',
            columns: [
              { name: 'event_id', type: 'INT' },
              { name: 'account_id', type: 'INT' },
              { name: 'event_name', type: 'VARCHAR' },
              { name: 'event_date', type: 'DATE' },
            ],
            rows: [
              [20, 10, 'workspace_setup', '2025-02-05'],
              [21, 10, 'first_pipeline', '2025-02-12'],
              [22, 11, 'first_pipeline', '2025-02-02'],
              [23, 11, 'active_billable', '2025-02-03'],
              [24, 12, 'workspace_setup', '2025-02-01'],
              [25, 12, 'first_pipeline', '2025-02-01'],
              [26, 12, 'active_billable', '2025-02-01'],
            ],
          },
        ],
      },
    ],
  },

  {
    id: 'sql-cte-top-customer-per-quarter',
    title: 'Top-Spending Customer per Quarter',
    difficulty: 'Medium',
    category: 'CTEs & Subqueries',
    topic: 'CTE Aggregation + Max Filter',
    description:
      'Identify the top-spending customer(s) in each calendar quarter from `invoices` (`invoice_id`, `customer_id`, `invoice_date`, `amount`, `status`).\n\n' +
      'Rules:\n' +
      '- Include only `status = \'paid\'` invoices.\n' +
      '- Format quarter as `YYYY-Qn` (e.g., `2025-Q1`) using `CONCAT(YEAR(invoice_date), \'-Q\', QUARTER(invoice_date))`.\n' +
      '- Sum `amount` per `(quarter, customer_id)` and keep only the customer(s) matching the maximum `total_spend` in that quarter (include ties).\n' +
      '- Return `quarter`, `customer_id`, `total_spend` (rounded to 2 decimals).\n' +
      '- Order by `quarter ASC, customer_id ASC`.',
    orderMatters: true,
    hint: 'Aggregate paid spend per (quarter, customer_id) in one CTE, find MAX(total_spend) per quarter in a second CTE (or RANK() = 1), and join/filter.',
    solutionSql: `WITH q_spend AS (
  SELECT
    CONCAT(YEAR(invoice_date), '-Q', QUARTER(invoice_date)) AS quarter,
    customer_id,
    ROUND(CAST(SUM(amount) AS DOUBLE), 2) AS total_spend
  FROM invoices
  WHERE status = 'paid'
  GROUP BY CONCAT(YEAR(invoice_date), '-Q', QUARTER(invoice_date)), customer_id
),
q_max AS (
  SELECT
    quarter,
    MAX(total_spend) AS max_spend
  FROM q_spend
  GROUP BY quarter
)
SELECT
  s.quarter,
  s.customer_id,
  s.total_spend
FROM q_spend s
JOIN q_max m
  ON s.quarter = m.quarter
 AND s.total_spend = m.max_spend
ORDER BY s.quarter ASC, s.customer_id ASC;`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'invoices',
            columns: [
              { name: 'invoice_id', type: 'INT' },
              { name: 'customer_id', type: 'INT' },
              { name: 'invoice_date', type: 'DATE' },
              { name: 'amount', type: 'DOUBLE' },
              { name: 'status', type: 'VARCHAR' },
            ],
            rows: [
              [1, 101, '2025-01-15', 300.0, 'paid'],
              [2, 101, '2025-03-10', 250.0, 'paid'],
              [3, 102, '2025-02-20', 400.0, 'paid'],
              [4, 102, '2025-02-25', 900.0, 'void'],
              [5, 102, '2025-04-05', 700.0, 'paid'],
              [6, 103, '2025-05-12', 500.0, 'paid'],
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
              { name: 'customer_id', type: 'INT' },
              { name: 'invoice_date', type: 'DATE' },
              { name: 'amount', type: 'DOUBLE' },
              { name: 'status', type: 'VARCHAR' },
            ],
            rows: [
              [10, 202, '2025-07-01', 250.0, 'paid'],
              [11, 201, '2025-08-15', 100.0, 'paid'],
              [12, 201, '2025-09-30', 150.0, 'paid'],
              [13, 203, '2025-10-01', 500.0, 'pending'],
              [14, 204, '2025-11-11', 50.0, 'paid'],
            ],
          },
        ],
      },
    ],
  },

  {
    id: 'sql-cte-manager-hierarchy',
    title: 'Org Hierarchy Depth & Total Reports',
    difficulty: 'Medium',
    category: 'CTEs & Subqueries',
    topic: 'Recursive CTE Hierarchy',
    description:
      'Traverse the management hierarchy in `org_employees` (`emp_id`, `emp_name`, `manager_id`, `salary`).\n\n' +
      'Rules:\n' +
      '- Root executive(s) have `manager_id IS NULL` and `level = 1`; direct reports of level `k` have `level = k + 1`.\n' +
      '- For every employee, compute `total_reports` = total count of direct AND indirect subordinates reporting up to them (`0` for individual contributors with no reports).\n' +
      '- Return `emp_id`, `emp_name`, `level`, `total_reports`.\n' +
      '- Order by `level ASC, total_reports DESC, emp_id ASC`.',
    orderMatters: true,
    hint: 'Use one WITH RECURSIVE CTE starting from roots for `level`, and another WITH RECURSIVE CTE mapping every `(ancestor_id, descendant_id)` pair to count indirect + direct reports.',
    solutionSql: `WITH RECURSIVE levels AS (
  SELECT emp_id, emp_name, 1 AS level
  FROM org_employees
  WHERE manager_id IS NULL
  UNION ALL
  SELECT e.emp_id, e.emp_name, l.level + 1
  FROM org_employees e
  JOIN levels l ON e.manager_id = l.emp_id
),
closure AS (
  SELECT manager_id AS ancestor_id, emp_id AS descendant_id
  FROM org_employees
  WHERE manager_id IS NOT NULL
  UNION ALL
  SELECT c.ancestor_id, e.emp_id
  FROM closure c
  JOIN org_employees e ON e.manager_id = c.descendant_id
),
report_counts AS (
  SELECT ancestor_id AS emp_id, COUNT(*) AS total_reports
  FROM closure
  GROUP BY ancestor_id
)
SELECT
  l.emp_id,
  l.emp_name,
  l.level,
  COALESCE(r.total_reports, 0) AS total_reports
FROM levels l
LEFT JOIN report_counts r
  ON l.emp_id = r.emp_id
ORDER BY l.level ASC, total_reports DESC, l.emp_id ASC;`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'org_employees',
            columns: [
              { name: 'emp_id', type: 'INT' },
              { name: 'emp_name', type: 'VARCHAR' },
              { name: 'manager_id', type: 'INT' },
              { name: 'salary', type: 'INT' },
            ],
            rows: [
              [1, 'CEO', null, 300000],
              [2, 'VP_Eng', 1, 220000],
              [3, 'VP_Sales', 1, 210000],
              [4, 'Staff_DE', 2, 180000],
              [5, 'AE_Lead', 3, 150000],
              [6, 'AE_Rep', 5, 110000],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'org_employees',
            columns: [
              { name: 'emp_id', type: 'INT' },
              { name: 'emp_name', type: 'VARCHAR' },
              { name: 'manager_id', type: 'INT' },
              { name: 'salary', type: 'INT' },
            ],
            rows: [
              [10, 'Founder', null, 250000],
              [11, 'Dir_A', 10, 190000],
              [12, 'Dir_B', 10, 190000],
              [13, 'IC_1', 11, 130000],
              [14, 'IC_2', 12, 130000],
            ],
          },
        ],
      },
    ],
  },

  {
    id: 'sql-cte-product-cooccurrence',
    title: 'Frequently Bought Together Product Pairs',
    difficulty: 'Hard',
    category: 'CTEs & Subqueries',
    topic: 'Market Basket Co-Occurrence',
    description:
      'Perform market-basket pair analysis on `basket_items` (`order_id`, `product_id`, `product_name`). Note that duplicate line items for the same `(order_id, product_id)` may appear in an order.\n\n' +
      'Rules:\n' +
      '- First deduplicate to distinct `(order_id, product_id, product_name)` rows.\n' +
      '- Self-join within the same `order_id` keeping unordered pairs with `a.product_id < b.product_id`.\n' +
      '- Keep only pairs purchased together in at least 2 distinct orders (`pair_orders >= 2`).\n' +
      '- Compute `jaccard_similarity` = `ROUND(CAST(pair_orders AS DOUBLE) / (orders_with_a + orders_with_b - pair_orders), 2)`, where `orders_with_a` and `orders_with_b` are total distinct orders containing product A and product B respectively.\n' +
      '- Return `product_id_a`, `product_name_a`, `product_id_b`, `product_name_b`, `pair_orders`, `jaccard_similarity`.\n' +
      '- Order by `pair_orders DESC, jaccard_similarity DESC, product_id_a ASC, product_id_b ASC`.',
    orderMatters: true,
    hint: 'Deduplicate (order_id, product_id, product_name) in a CTE, compute per-product order counts in a second CTE, and self-join distinct items on order_id with a.product_id < b.product_id.',
    solutionSql: `WITH distinct_items AS (
  SELECT DISTINCT order_id, product_id, product_name
  FROM basket_items
),
product_counts AS (
  SELECT product_id, COUNT(*) AS order_cnt
  FROM distinct_items
  GROUP BY product_id
),
pairs AS (
  SELECT
    a.product_id AS product_id_a,
    a.product_name AS product_name_a,
    b.product_id AS product_id_b,
    b.product_name AS product_name_b,
    COUNT(*) AS pair_orders
  FROM distinct_items a
  JOIN distinct_items b
    ON a.order_id = b.order_id
   AND a.product_id < b.product_id
  GROUP BY a.product_id, a.product_name, b.product_id, b.product_name
  HAVING COUNT(*) >= 2
)
SELECT
  p.product_id_a,
  p.product_name_a,
  p.product_id_b,
  p.product_name_b,
  p.pair_orders,
  ROUND(
    CAST(p.pair_orders AS DOUBLE) / (pa.order_cnt + pb.order_cnt - p.pair_orders),
    2
  ) AS jaccard_similarity
FROM pairs p
JOIN product_counts pa ON p.product_id_a = pa.product_id
JOIN product_counts pb ON p.product_id_b = pb.product_id
ORDER BY p.pair_orders DESC, jaccard_similarity DESC, p.product_id_a ASC, p.product_id_b ASC;`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'basket_items',
            columns: [
              { name: 'order_id', type: 'INT' },
              { name: 'product_id', type: 'INT' },
              { name: 'product_name', type: 'VARCHAR' },
            ],
            rows: [
              [1, 1, 'Coffee'],
              [1, 2, 'Mug'],
              [2, 1, 'Coffee'],
              [2, 2, 'Mug'],
              [2, 3, 'Filter'],
              [3, 1, 'Coffee'],
              [3, 3, 'Filter'],
              [4, 2, 'Mug'],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'basket_items',
            columns: [
              { name: 'order_id', type: 'INT' },
              { name: 'product_id', type: 'INT' },
              { name: 'product_name', type: 'VARCHAR' },
            ],
            rows: [
              [10, 1, 'Pen'],
              [10, 1, 'Pen'],
              [10, 2, 'Pad'],
              [11, 1, 'Pen'],
              [11, 2, 'Pad'],
              [12, 3, 'Tape'],
              [12, 4, 'Glue'],
              [13, 3, 'Tape'],
              [13, 4, 'Glue'],
              [14, 4, 'Glue'],
            ],
          },
        ],
      },
    ],
  },
];
