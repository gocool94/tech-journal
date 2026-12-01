export const SQL_PROBLEMS = [
  // =========================================================================
  // WINDOW FUNCTIONS (25: 6 Easy, 13 Medium, 6 Hard)
  // =========================================================================

  // 1. Easy 1
  {
    id: 'sql-wn2-row-number-ticket-order',
    title: 'Chronological Support Ticket Sequence',
    difficulty: 'Easy',
    category: 'Window Functions',
    topic: 'ROW_NUMBER / Partition Ordering',
    description: `Given \`support_tickets\` (\`ticket_id\`, \`customer_id\`, \`created_at\`, \`priority\`), assign a sequential 1-based ticket number per customer ordered chronologically.

Rules:
- Exclude rows where \`created_at IS NULL\`.
- Compute \`ticket_seq\` using \`ROW_NUMBER()\` partitioned by \`customer_id\` and ordered by \`created_at ASC, ticket_id ASC\`.
- Return exact columns: \`customer_id\`, \`ticket_id\`, \`created_at\`, \`priority\`, \`ticket_seq\`.
- Order the final result by \`customer_id ASC, ticket_seq ASC\`.`,
    orderMatters: true,
    hint: 'Use ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY created_at ASC, ticket_id ASC) after filtering out NULL created_at.',
    solutionSql: `SELECT
  customer_id,
  ticket_id,
  created_at,
  priority,
  ROW_NUMBER() OVER (
    PARTITION BY customer_id
    ORDER BY created_at ASC, ticket_id ASC
  ) AS ticket_seq
FROM support_tickets
WHERE created_at IS NOT NULL
ORDER BY customer_id ASC, ticket_seq ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'support_tickets',
            columns: [
              { name: 'ticket_id', type: 'INT' },
              { name: 'customer_id', type: 'INT' },
              { name: 'created_at', type: 'TIMESTAMP' },
              { name: 'priority', type: 'VARCHAR' },
            ],
            rows: [
              [101, 1, '2025-02-01 09:00:00', 'High'],
              [102, 1, '2025-02-03 14:30:00', 'Low'],
              [103, 1, '2025-02-05 11:15:00', 'Medium'],
              [104, 2, '2025-02-02 08:45:00', 'High'],
              [105, 2, '2025-02-04 16:00:00', 'Low'],
              [106, 3, '2025-02-06 10:00:00', 'Medium'],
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
              { name: 'customer_id', type: 'INT' },
              { name: 'created_at', type: 'TIMESTAMP' },
              { name: 'priority', type: 'VARCHAR' },
            ],
            rows: [
              [205, 10, '2025-03-01 12:00:00', 'High'],
              [202, 10, '2025-03-01 12:00:00', 'Low'],
              [203, 10, null, 'Medium'],
              [204, 20, '2025-03-02 09:30:00', 'Low'],
            ],
          },
        ],
      },
    ],
  },

  // 2. Easy 2
  {
    id: 'sql-wn2-rank-dense-rank-sales',
    title: 'Sales Rep Leaderboard: RANK vs DENSE_RANK',
    difficulty: 'Easy',
    category: 'Window Functions',
    topic: 'RANK vs DENSE_RANK',
    description: `Given \`rep_sales\` (\`rep_id\`, \`rep_name\`, \`region\`, \`closed_revenue\`), compare standard competition ranking and dense ranking across all sales reps.

Rules:
- Exclude rows where \`closed_revenue IS NULL\`.
- Compute \`sales_rank\` using \`RANK() OVER (ORDER BY closed_revenue DESC)\`.
- Compute \`dense_sales_rank\` using \`DENSE_RANK() OVER (ORDER BY closed_revenue DESC)\`.
- Return exact columns: \`rep_id\`, \`rep_name\`, \`closed_revenue\`, \`sales_rank\`, \`dense_sales_rank\`.
- Order the final result by \`closed_revenue DESC, rep_id ASC\`.`,
    orderMatters: true,
    hint: 'Use RANK() and DENSE_RANK() with the same OVER (ORDER BY closed_revenue DESC) window, and break ties in the final ORDER BY using rep_id ASC.',
    solutionSql: `SELECT
  rep_id,
  rep_name,
  ROUND(CAST(closed_revenue AS DOUBLE), 2) AS closed_revenue,
  RANK() OVER (ORDER BY closed_revenue DESC) AS sales_rank,
  DENSE_RANK() OVER (ORDER BY closed_revenue DESC) AS dense_sales_rank
FROM rep_sales
WHERE closed_revenue IS NOT NULL
ORDER BY closed_revenue DESC, rep_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'rep_sales',
            columns: [
              { name: 'rep_id', type: 'INT' },
              { name: 'rep_name', type: 'VARCHAR' },
              { name: 'region', type: 'VARCHAR' },
              { name: 'closed_revenue', type: 'DOUBLE' },
            ],
            rows: [
              [1, 'Elena Vance', 'West', 95000.0],
              [2, 'Marcus Reed', 'East', 82000.0],
              [3, 'Priya Nair', 'West', 82000.0],
              [4, 'Owen Grant', 'Central', 70000.0],
              [5, 'Tessa Kim', 'East', 61000.0],
              [6, 'Liam Brooks', 'Central', 61000.0],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'rep_sales',
            columns: [
              { name: 'rep_id', type: 'INT' },
              { name: 'rep_name', type: 'VARCHAR' },
              { name: 'region', type: 'VARCHAR' },
              { name: 'closed_revenue', type: 'DOUBLE' },
            ],
            rows: [
              [10, 'Ava', 'North', 50000.0],
              [11, 'Ben', 'North', 50000.0],
              [12, 'Cara', 'South', 50000.0],
              [13, 'Dan', 'South', 0.0],
              [14, 'Eve', 'West', null],
            ],
          },
        ],
      },
    ],
  },

  // 3. Easy 3
  {
    id: 'sql-wn2-team-cloud-cost-share',
    title: 'Service Share of Team Cloud Cost',
    difficulty: 'Easy',
    category: 'Window Functions',
    topic: 'SUM() OVER (PARTITION BY)',
    description: `Given \`cloud_costs\` (\`service_id\`, \`team\`, \`service_name\`, \`monthly_cost\`), compute each service's share of its team's total monthly cloud spend.

Rules:
- Exclude rows where \`monthly_cost IS NULL\`.
- For each service, compute:
  - \`team_total_cost\`: \`ROUND(SUM(monthly_cost) OVER (PARTITION BY team), 2)\`
  - \`pct_of_team_cost\`: \`ROUND(monthly_cost * 100.0 / NULLIF(SUM(monthly_cost) OVER (PARTITION BY team), 0), 2)\` (or \`0.0\` if team total is 0).
- Return exact columns: \`service_id\`, \`team\`, \`service_name\`, \`monthly_cost\`, \`team_total_cost\`, \`pct_of_team_cost\`.
- Order by \`team ASC, monthly_cost DESC, service_id ASC\`.`,
    orderMatters: true,
    hint: 'Compute SUM(monthly_cost) OVER (PARTITION BY team) and divide each row’s monthly_cost by that partitioned total.',
    solutionSql: `SELECT
  service_id,
  team,
  service_name,
  ROUND(CAST(monthly_cost AS DOUBLE), 2) AS monthly_cost,
  ROUND(CAST(SUM(monthly_cost) OVER (PARTITION BY team) AS DOUBLE), 2) AS team_total_cost,
  COALESCE(
    ROUND(
      CAST(monthly_cost AS DOUBLE) * 100.0
      / NULLIF(CAST(SUM(monthly_cost) OVER (PARTITION BY team) AS DOUBLE), 0),
      2
    ),
    0.0
  ) AS pct_of_team_cost
FROM cloud_costs
WHERE monthly_cost IS NOT NULL
ORDER BY team ASC, monthly_cost DESC, service_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'cloud_costs',
            columns: [
              { name: 'service_id', type: 'INT' },
              { name: 'team', type: 'VARCHAR' },
              { name: 'service_name', type: 'VARCHAR' },
              { name: 'monthly_cost', type: 'DOUBLE' },
            ],
            rows: [
              [1, 'Data', 'Warehouse', 1200.0],
              [2, 'Data', 'Streaming', 800.0],
              [3, 'Platform', 'Kubernetes', 1500.0],
              [4, 'Platform', 'Cache', 300.0],
              [5, 'Platform', 'Gateway', 200.0],
              [6, 'Security', 'SIEM', 500.0],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'cloud_costs',
            columns: [
              { name: 'service_id', type: 'INT' },
              { name: 'team', type: 'VARCHAR' },
              { name: 'service_name', type: 'VARCHAR' },
              { name: 'monthly_cost', type: 'DOUBLE' },
            ],
            rows: [
              [10, 'Alpha', 'Worker', 250.0],
              [11, 'Alpha', 'Scheduler', 250.0],
              [12, 'Alpha', 'BrokenMetric', null],
              [13, 'Beta', 'Sandbox', 0.0],
              [14, 'Gamma', 'SoloApp', 400.0],
            ],
          },
        ],
      },
    ],
  },

  // 4. Easy 4
  {
    id: 'sql-wn2-running-campaign-spend',
    title: 'Cumulative Campaign Ad Spend by Date',
    difficulty: 'Easy',
    category: 'Window Functions',
    topic: 'Cumulative SUM() OVER',
    description: `Given \`campaign_spend\` (\`spend_id\`, \`campaign_id\`, \`spend_date\`, \`amount\`), calculate the running cumulative spend for each campaign over time.

Rules:
- Treat \`NULL\` \`amount\` values as \`0.0\`.
- Compute \`cumulative_spend\` using \`ROUND(SUM(COALESCE(amount, 0.0)) OVER (PARTITION BY campaign_id ORDER BY spend_date ASC, spend_id ASC ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW), 2)\`.
- Return exact columns: \`campaign_id\`, \`spend_date\`, \`spend_id\`, \`amount\`, \`cumulative_spend\`.
- Order by \`campaign_id ASC, spend_date ASC, spend_id ASC\`.`,
    orderMatters: true,
    hint: 'Use SUM(COALESCE(amount, 0.0)) OVER (PARTITION BY campaign_id ORDER BY spend_date ASC, spend_id ASC ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW).',
    solutionSql: `SELECT
  campaign_id,
  spend_date,
  spend_id,
  ROUND(CAST(amount AS DOUBLE), 2) AS amount,
  ROUND(
    CAST(
      SUM(COALESCE(amount, 0.0)) OVER (
        PARTITION BY campaign_id
        ORDER BY spend_date ASC, spend_id ASC
        ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
      ) AS DOUBLE
    ),
    2
  ) AS cumulative_spend
FROM campaign_spend
ORDER BY campaign_id ASC, spend_date ASC, spend_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'campaign_spend',
            columns: [
              { name: 'spend_id', type: 'INT' },
              { name: 'campaign_id', type: 'INT' },
              { name: 'spend_date', type: 'DATE' },
              { name: 'amount', type: 'DOUBLE' },
            ],
            rows: [
              [1, 10, '2025-01-01', 120.5],
              [2, 10, '2025-01-02', 80.25],
              [3, 10, '2025-01-03', 150.0],
              [4, 20, '2025-01-01', 200.0],
              [5, 20, '2025-01-04', 95.75],
              [6, 30, '2025-01-02', 60.0],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'campaign_spend',
            columns: [
              { name: 'spend_id', type: 'INT' },
              { name: 'campaign_id', type: 'INT' },
              { name: 'spend_date', type: 'DATE' },
              { name: 'amount', type: 'DOUBLE' },
            ],
            rows: [
              [12, 100, '2025-02-01', 50.0],
              [11, 100, '2025-02-01', 30.0],
              [13, 100, '2025-02-02', null],
              [14, 100, '2025-02-03', 20.0],
              [15, 200, '2025-02-05', 0.0],
            ],
          },
        ],
      },
    ],
  },

  // 5. Easy 5
  {
    id: 'sql-wn2-lag-stock-price-delta',
    title: 'Daily Stock Close Price Change',
    difficulty: 'Easy',
    category: 'Window Functions',
    topic: 'LAG() / Period-over-Period Delta',
    description: `Given \`daily_stock_quotes\` (\`ticker\`, \`quote_date\`, \`close_price\`), compute each trading day's prior closing price and day-over-day price change per ticker.

Rules:
- Partition by \`ticker\` and order by \`quote_date ASC\`.
- Compute \`prev_close_price\` as \`ROUND(LAG(close_price) OVER (PARTITION BY ticker ORDER BY quote_date ASC), 2)\`.
- Compute \`price_change\` as \`ROUND(close_price - prev_close_price, 2)\` (will be \`NULL\` when either price is \`NULL\`).
- Return exact columns: \`ticker\`, \`quote_date\`, \`close_price\`, \`prev_close_price\`, \`price_change\`.
- Order by \`ticker ASC, quote_date ASC\`.`,
    orderMatters: true,
    hint: 'Use LAG(close_price) OVER (PARTITION BY ticker ORDER BY quote_date ASC) to fetch the previous row’s price.',
    solutionSql: `WITH lagged AS (
  SELECT
    ticker,
    quote_date,
    ROUND(CAST(close_price AS DOUBLE), 2) AS close_price,
    ROUND(CAST(LAG(close_price) OVER (PARTITION BY ticker ORDER BY quote_date ASC) AS DOUBLE), 2) AS prev_close_price
  FROM daily_stock_quotes
)
SELECT
  ticker,
  quote_date,
  close_price,
  prev_close_price,
  ROUND(close_price - prev_close_price, 2) AS price_change
FROM lagged
ORDER BY ticker ASC, quote_date ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'daily_stock_quotes',
            columns: [
              { name: 'ticker', type: 'VARCHAR' },
              { name: 'quote_date', type: 'DATE' },
              { name: 'close_price', type: 'DOUBLE' },
            ],
            rows: [
              ['ACME', '2025-01-02', 100.0],
              ['ACME', '2025-01-03', 104.5],
              ['ACME', '2025-01-06', 101.25],
              ['BETA', '2025-01-02', 50.0],
              ['BETA', '2025-01-03', 50.0],
              ['BETA', '2025-01-06', 53.75],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'daily_stock_quotes',
            columns: [
              { name: 'ticker', type: 'VARCHAR' },
              { name: 'quote_date', type: 'DATE' },
              { name: 'close_price', type: 'DOUBLE' },
            ],
            rows: [
              ['SOLO', '2025-01-05', 42.1],
              ['ZETA', '2025-01-02', 10.0],
              ['ZETA', '2025-01-03', null],
              ['ZETA', '2025-01-04', 12.5],
            ],
          },
        ],
      },
    ],
  },

  // 6. Easy 6
  {
    id: 'sql-wn2-lead-next-appointment',
    title: 'Days Until Patient Next Clinic Visit',
    difficulty: 'Easy',
    category: 'Window Functions',
    topic: 'LEAD() / Date Differences',
    description: `Given \`clinic_visits\` (\`visit_id\`, \`patient_id\`, \`visit_date\`, \`visit_type\`), find each patient's next scheduled visit date and the number of days until that visit.

Rules:
- Partition by \`patient_id\` and order by \`visit_date ASC, visit_id ASC\`.
- Compute \`next_visit_date\` using \`LEAD(visit_date)\`.
- Compute \`days_to_next_visit\` as the integer number of days from \`visit_date\` to \`next_visit_date\` (\`NULL\` if there is no subsequent visit).
- Return exact columns: \`patient_id\`, \`visit_id\`, \`visit_date\`, \`next_visit_date\`, \`days_to_next_visit\`.
- Order by \`patient_id ASC, visit_date ASC, visit_id ASC\`.`,
    orderMatters: true,
    hint: 'Use LEAD(visit_date) OVER (PARTITION BY patient_id ORDER BY visit_date ASC, visit_id ASC) and DATEDIFF(\'day\', visit_date, next_visit_date).',
    solutionSql: `WITH with_next AS (
  SELECT
    patient_id,
    visit_id,
    visit_date,
    LEAD(visit_date) OVER (
      PARTITION BY patient_id
      ORDER BY visit_date ASC, visit_id ASC
    ) AS next_visit_date
  FROM clinic_visits
)
SELECT
  patient_id,
  visit_id,
  visit_date,
  next_visit_date,
  DATEDIFF('day', visit_date, next_visit_date) AS days_to_next_visit
FROM with_next
ORDER BY patient_id ASC, visit_date ASC, visit_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'clinic_visits',
            columns: [
              { name: 'visit_id', type: 'INT' },
              { name: 'patient_id', type: 'INT' },
              { name: 'visit_date', type: 'DATE' },
              { name: 'visit_type', type: 'VARCHAR' },
            ],
            rows: [
              [1, 501, '2025-01-10', 'Checkup'],
              [2, 501, '2025-01-24', 'Followup'],
              [3, 501, '2025-02-14', 'Lab'],
              [4, 502, '2025-01-05', 'Checkup'],
              [5, 502, '2025-01-20', 'Followup'],
              [6, 503, '2025-02-01', 'Checkup'],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'clinic_visits',
            columns: [
              { name: 'visit_id', type: 'INT' },
              { name: 'patient_id', type: 'INT' },
              { name: 'visit_date', type: 'DATE' },
              { name: 'visit_type', type: 'VARCHAR' },
            ],
            rows: [
              [11, 601, '2025-03-01', 'Checkup'],
              [10, 601, '2025-03-01', 'Lab'],
              [12, 601, '2025-03-01', 'Consult'],
              [13, 602, '2025-03-10', 'Checkup'],
            ],
          },
        ],
      },
    ],
  },

  // 7. Medium 1
  {
    id: 'sql-wn2-top2-products-per-store',
    title: 'Top 2 Selling Products per Store',
    difficulty: 'Medium',
    category: 'Window Functions',
    topic: 'Top-N per Group / ROW_NUMBER + QUALIFY',
    description: `Given \`store_inventory_sales\` (\`store_id\`, \`sku\`, \`product_name\`, \`units_sold\`, \`revenue\`), return the top 2 products per store.

Rules:
- Exclude rows where \`units_sold IS NULL\`.
- Rank products within each \`store_id\` using \`ROW_NUMBER()\` ordered by \`units_sold DESC, revenue DESC NULLS LAST, sku ASC\`.
- Keep only rows with \`store_rank <= 2\`.
- Return exact columns: \`store_id\`, \`sku\`, \`product_name\`, \`units_sold\`, \`revenue\` (\`ROUND(..., 2)\`), \`store_rank\`.
- Order by \`store_id ASC, store_rank ASC\`.`,
    orderMatters: true,
    hint: 'Use ROW_NUMBER() OVER (PARTITION BY store_id ORDER BY units_sold DESC, revenue DESC NULLS LAST, sku ASC) and filter with QUALIFY <= 2.',
    solutionSql: `SELECT
  store_id,
  sku,
  product_name,
  units_sold,
  ROUND(CAST(revenue AS DOUBLE), 2) AS revenue,
  ROW_NUMBER() OVER (
    PARTITION BY store_id
    ORDER BY units_sold DESC, revenue DESC NULLS LAST, sku ASC
  ) AS store_rank
FROM store_inventory_sales
WHERE units_sold IS NOT NULL
QUALIFY store_rank <= 2
ORDER BY store_id ASC, store_rank ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'store_inventory_sales',
            columns: [
              { name: 'store_id', type: 'INT' },
              { name: 'sku', type: 'VARCHAR' },
              { name: 'product_name', type: 'VARCHAR' },
              { name: 'units_sold', type: 'INT' },
              { name: 'revenue', type: 'DOUBLE' },
            ],
            rows: [
              [1, 'SKU-A', 'USB Hub', 45, 900.0],
              [1, 'SKU-B', 'Webcam', 30, 1500.0],
              [1, 'SKU-C', 'Mouse Pad', 60, 480.0],
              [2, 'SKU-A', 'USB Hub', 25, 500.0],
              [2, 'SKU-D', 'Desk Lamp', 25, 750.0],
              [2, 'SKU-E', 'Cable Kit', 15, 150.0],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'store_inventory_sales',
            columns: [
              { name: 'store_id', type: 'INT' },
              { name: 'sku', type: 'VARCHAR' },
              { name: 'product_name', type: 'VARCHAR' },
              { name: 'units_sold', type: 'INT' },
              { name: 'revenue', type: 'DOUBLE' },
            ],
            rows: [
              [10, 'SKU-2', 'Widget B', 20, 400.0],
              [10, 'SKU-1', 'Widget A', 20, 400.0],
              [10, 'SKU-3', 'Widget C', 20, null],
              [20, 'SKU-9', 'Solo Item', 5, 99.95],
              [30, 'SKU-8', 'Missing Units', null, 100.0],
            ],
          },
        ],
      },
    ],
  },

  // 8. Medium 2
  {
    id: 'sql-wn2-qualify-latest-valid-reading',
    title: 'Latest Valid IoT Temperature per Device',
    difficulty: 'Medium',
    category: 'Window Functions',
    topic: 'QUALIFY Window Filter',
    description: `Given \`iot_readings\` (\`reading_id\`, \`device_id\`, \`recorded_at\`, \`temperature_c\`, \`is_valid\`), retrieve only the single most recent valid reading for each device.

Rules:
- Keep only readings where \`is_valid = TRUE\` and \`temperature_c IS NOT NULL\`.
- Pick the latest reading per \`device_id\` ordered by \`recorded_at DESC, reading_id DESC\` using a window function and \`QUALIFY\`.
- Return exact columns: \`device_id\`, \`reading_id\`, \`recorded_at\`, \`temperature_c\` (\`ROUND(..., 2)\`).
- Order by \`device_id ASC\`.`,
    orderMatters: true,
    hint: 'Filter valid non-null readings in WHERE, then use QUALIFY ROW_NUMBER() OVER (PARTITION BY device_id ORDER BY recorded_at DESC, reading_id DESC) = 1.',
    solutionSql: `SELECT
  device_id,
  reading_id,
  recorded_at,
  ROUND(CAST(temperature_c AS DOUBLE), 2) AS temperature_c
FROM iot_readings
WHERE is_valid = TRUE
  AND temperature_c IS NOT NULL
QUALIFY ROW_NUMBER() OVER (
  PARTITION BY device_id
  ORDER BY recorded_at DESC, reading_id DESC
) = 1
ORDER BY device_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'iot_readings',
            columns: [
              { name: 'reading_id', type: 'INT' },
              { name: 'device_id', type: 'VARCHAR' },
              { name: 'recorded_at', type: 'TIMESTAMP' },
              { name: 'temperature_c', type: 'DOUBLE' },
              { name: 'is_valid', type: 'BOOLEAN' },
            ],
            rows: [
              [1, 'DEV-01', '2025-04-01 08:00:00', 21.5, true],
              [2, 'DEV-01', '2025-04-01 09:00:00', 22.1, true],
              [3, 'DEV-01', '2025-04-01 10:00:00', 999.9, false],
              [4, 'DEV-02', '2025-04-01 08:30:00', 19.8, true],
              [5, 'DEV-02', '2025-04-01 09:30:00', 20.4, true],
              [6, 'DEV-03', '2025-04-01 07:00:00', 18.0, true],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'iot_readings',
            columns: [
              { name: 'reading_id', type: 'INT' },
              { name: 'device_id', type: 'VARCHAR' },
              { name: 'recorded_at', type: 'TIMESTAMP' },
              { name: 'temperature_c', type: 'DOUBLE' },
              { name: 'is_valid', type: 'BOOLEAN' },
            ],
            rows: [
              [10, 'DEV-A', '2025-04-02 12:00:00', 23.0, true],
              [15, 'DEV-A', '2025-04-02 12:00:00', 24.5, true],
              [16, 'DEV-A', '2025-04-02 13:00:00', null, true],
              [20, 'DEV-B', '2025-04-02 10:00:00', 30.0, false],
              [30, 'DEV-C', '2025-04-02 11:00:00', 15.25, true],
            ],
          },
        ],
      },
    ],
  },

  // 9. Medium 3
  {
    id: 'sql-wn2-3day-rolling-avg-orders',
    title: '3-Record Rolling Average Warehouse Shipments',
    difficulty: 'Medium',
    category: 'Window Functions',
    topic: 'Rolling Average / ROWS Frame',
    description: `Given \`warehouse_throughput\` (\`warehouse_id\`, \`ship_date\`, \`packages_shipped\`), compute a trailing 3-record rolling average of packages shipped per warehouse.

Rules:
- Partition by \`warehouse_id\` and order by \`ship_date ASC\`.
- Use the window frame \`ROWS BETWEEN 2 PRECEDING AND CURRENT ROW\`.
- Compute \`rolling_3_avg\` as \`ROUND(AVG(packages_shipped) OVER (...), 2)\` (SQL \`AVG\` ignores \`NULL\` values within the frame).
- Return exact columns: \`warehouse_id\`, \`ship_date\`, \`packages_shipped\`, \`rolling_3_avg\`.
- Order by \`warehouse_id ASC, ship_date ASC\`.`,
    orderMatters: true,
    hint: 'Use AVG(packages_shipped) OVER (PARTITION BY warehouse_id ORDER BY ship_date ASC ROWS BETWEEN 2 PRECEDING AND CURRENT ROW).',
    solutionSql: `SELECT
  warehouse_id,
  ship_date,
  packages_shipped,
  ROUND(
    CAST(
      AVG(packages_shipped) OVER (
        PARTITION BY warehouse_id
        ORDER BY ship_date ASC
        ROWS BETWEEN 2 PRECEDING AND CURRENT ROW
      ) AS DOUBLE
    ),
    2
  ) AS rolling_3_avg
FROM warehouse_throughput
ORDER BY warehouse_id ASC, ship_date ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'warehouse_throughput',
            columns: [
              { name: 'warehouse_id', type: 'VARCHAR' },
              { name: 'ship_date', type: 'DATE' },
              { name: 'packages_shipped', type: 'INT' },
            ],
            rows: [
              ['WH-EAST', '2025-05-01', 100],
              ['WH-EAST', '2025-05-02', 140],
              ['WH-EAST', '2025-05-03', 120],
              ['WH-EAST', '2025-05-04', 190],
              ['WH-WEST', '2025-05-01', 80],
              ['WH-WEST', '2025-05-02', 100],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'warehouse_throughput',
            columns: [
              { name: 'warehouse_id', type: 'VARCHAR' },
              { name: 'ship_date', type: 'DATE' },
              { name: 'packages_shipped', type: 'INT' },
            ],
            rows: [
              ['WH-1', '2025-05-10', 50],
              ['WH-2', '2025-05-10', 100],
              ['WH-2', '2025-05-11', null],
              ['WH-2', '2025-05-12', 140],
              ['WH-2', '2025-05-13', 200],
            ],
          },
        ],
      },
    ],
  },

  // 10. Medium 4
  {
    id: 'sql-wn2-first-last-value-salary-band',
    title: 'Min and Max Offer Salary Band per Role Level',
    difficulty: 'Medium',
    category: 'Window Functions',
    topic: 'FIRST_VALUE & LAST_VALUE / UNBOUNDED FOLLOWING',
    description: `Given \`job_offers\` (\`offer_id\`, \`role_level\`, \`candidate_name\`, \`base_salary\`, \`offered_date\`), show each valid offer alongside its role level's lowest and highest base salary and how far it sits below the maximum.

Rules:
- Exclude rows where \`base_salary IS NULL\`.
- Within each \`role_level\`, order by \`base_salary ASC, offer_id ASC\` and use the full partition frame \`ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING\`.
- Compute:
  - \`min_role_salary\`: \`ROUND(FIRST_VALUE(base_salary) OVER (...), 2)\`
  - \`max_role_salary\`: \`ROUND(LAST_VALUE(base_salary) OVER (...), 2)\`
  - \`gap_to_max\`: \`ROUND(max_role_salary - base_salary, 2)\`
- Return exact columns: \`role_level\`, \`offer_id\`, \`candidate_name\`, \`base_salary\`, \`min_role_salary\`, \`max_role_salary\`, \`gap_to_max\`.
- Order by \`role_level ASC, base_salary ASC, offer_id ASC\`.`,
    orderMatters: true,
    hint: 'LAST_VALUE defaults to RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW; add ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING to see the partition max.',
    solutionSql: `WITH banded AS (
  SELECT
    role_level,
    offer_id,
    candidate_name,
    ROUND(CAST(base_salary AS DOUBLE), 2) AS base_salary,
    ROUND(
      CAST(
        FIRST_VALUE(base_salary) OVER (
          PARTITION BY role_level
          ORDER BY base_salary ASC, offer_id ASC
          ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING
        ) AS DOUBLE
      ),
      2
    ) AS min_role_salary,
    ROUND(
      CAST(
        LAST_VALUE(base_salary) OVER (
          PARTITION BY role_level
          ORDER BY base_salary ASC, offer_id ASC
          ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING
        ) AS DOUBLE
      ),
      2
    ) AS max_role_salary
  FROM job_offers
  WHERE base_salary IS NOT NULL
)
SELECT
  role_level,
  offer_id,
  candidate_name,
  base_salary,
  min_role_salary,
  max_role_salary,
  ROUND(max_role_salary - base_salary, 2) AS gap_to_max
FROM banded
ORDER BY role_level ASC, base_salary ASC, offer_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'job_offers',
            columns: [
              { name: 'offer_id', type: 'INT' },
              { name: 'role_level', type: 'VARCHAR' },
              { name: 'candidate_name', type: 'VARCHAR' },
              { name: 'base_salary', type: 'DOUBLE' },
              { name: 'offered_date', type: 'DATE' },
            ],
            rows: [
              [1, 'L4', 'Mia', 135000.0, '2025-01-10'],
              [2, 'L4', 'Leo', 142000.0, '2025-01-12'],
              [3, 'L4', 'Nora', 150000.0, '2025-01-15'],
              [4, 'L5', 'Omar', 175000.0, '2025-01-18'],
              [5, 'L5', 'Ruby', 190000.0, '2025-01-20'],
              [6, 'L6', 'Sam', 225000.0, '2025-01-22'],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'job_offers',
            columns: [
              { name: 'offer_id', type: 'INT' },
              { name: 'role_level', type: 'VARCHAR' },
              { name: 'candidate_name', type: 'VARCHAR' },
              { name: 'base_salary', type: 'DOUBLE' },
              { name: 'offered_date', type: 'DATE' },
            ],
            rows: [
              [10, 'L3', 'A', 110000.0, '2025-02-01'],
              [11, 'L3', 'B', 110000.0, '2025-02-02'],
              [12, 'L3', 'C', null, '2025-02-03'],
              [13, 'L7', 'D', 260000.0, '2025-02-04'],
            ],
          },
        ],
      },
    ],
  },

  // 11. Medium 5
  {
    id: 'sql-wn2-ntile-quartiles-latency',
    title: 'API Endpoint P95 Latency Quartiles',
    difficulty: 'Medium',
    category: 'Window Functions',
    topic: 'NTILE Quartiles',
    description: `Given \`api_endpoints\` (\`endpoint_id\`, \`service_name\`, \`p95_latency_ms\`), bucket endpoints into 4 latency quartiles from fastest (1) to slowest (4).

Rules:
- Exclude rows where \`p95_latency_ms IS NULL\`.
- Compute \`latency_quartile\` using \`NTILE(4) OVER (ORDER BY p95_latency_ms ASC, endpoint_id ASC)\`.
- Return exact columns: \`endpoint_id\`, \`service_name\`, \`p95_latency_ms\` (\`ROUND(..., 2)\`), \`latency_quartile\`.
- Order by \`latency_quartile ASC, p95_latency_ms ASC, endpoint_id ASC\`.`,
    orderMatters: true,
    hint: 'Filter out NULL p95_latency_ms, then apply NTILE(4) OVER (ORDER BY p95_latency_ms ASC, endpoint_id ASC).',
    solutionSql: `SELECT
  endpoint_id,
  service_name,
  ROUND(CAST(p95_latency_ms AS DOUBLE), 2) AS p95_latency_ms,
  NTILE(4) OVER (ORDER BY p95_latency_ms ASC, endpoint_id ASC) AS latency_quartile
FROM api_endpoints
WHERE p95_latency_ms IS NOT NULL
ORDER BY latency_quartile ASC, p95_latency_ms ASC, endpoint_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'api_endpoints',
            columns: [
              { name: 'endpoint_id', type: 'INT' },
              { name: 'service_name', type: 'VARCHAR' },
              { name: 'p95_latency_ms', type: 'DOUBLE' },
            ],
            rows: [
              [1, 'auth', 18.5],
              [2, 'users', 42.0],
              [3, 'orders', 115.2],
              [4, 'search', 230.0],
              [5, 'billing', 65.4],
              [6, 'reports', 410.8],
              [7, 'health', 5.1],
              [8, 'checkout', 145.0],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'api_endpoints',
            columns: [
              { name: 'endpoint_id', type: 'INT' },
              { name: 'service_name', type: 'VARCHAR' },
              { name: 'p95_latency_ms', type: 'DOUBLE' },
            ],
            rows: [
              [12, 'svc-c', 50.0],
              [11, 'svc-b', 50.0],
              [10, 'svc-a', 20.0],
              [13, 'svc-null', null],
            ],
          },
        ],
      },
    ],
  },

  // 12. Medium 6
  {
    id: 'sql-wn2-percent-rank-exam-scores',
    title: 'Certification Score Percent Rank & Cumulative Dist',
    difficulty: 'Medium',
    category: 'Window Functions',
    topic: 'PERCENT_RANK & CUME_DIST',
    description: `Given \`cert_scores\` (\`attempt_id\`, \`track\`, \`learner_id\`, \`score\`), compute each learner's relative standing within their certification track.

Rules:
- Exclude rows where \`score IS NULL\`.
- Within each \`track\`, order by \`score ASC\` and compute:
  - \`pct_rank\`: \`ROUND(PERCENT_RANK() OVER (PARTITION BY track ORDER BY score ASC), 2)\`
  - \`cume_dist\`: \`ROUND(CUME_DIST() OVER (PARTITION BY track ORDER BY score ASC), 2)\`
- Return exact columns: \`track\`, \`attempt_id\`, \`learner_id\`, \`score\`, \`pct_rank\`, \`cume_dist\`.
- Order by \`track ASC, score ASC, attempt_id ASC\`.`,
    orderMatters: true,
    hint: 'Use PERCENT_RANK() and CUME_DIST() both OVER (PARTITION BY track ORDER BY score ASC) so tied scores share identical values.',
    solutionSql: `SELECT
  track,
  attempt_id,
  learner_id,
  score,
  ROUND(CAST(PERCENT_RANK() OVER (PARTITION BY track ORDER BY score ASC) AS DOUBLE), 2) AS pct_rank,
  ROUND(CAST(CUME_DIST() OVER (PARTITION BY track ORDER BY score ASC) AS DOUBLE), 2) AS cume_dist
FROM cert_scores
WHERE score IS NOT NULL
ORDER BY track ASC, score ASC, attempt_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'cert_scores',
            columns: [
              { name: 'attempt_id', type: 'INT' },
              { name: 'track', type: 'VARCHAR' },
              { name: 'learner_id', type: 'INT' },
              { name: 'score', type: 'INT' },
            ],
            rows: [
              [1, 'Cloud', 101, 70],
              [2, 'Cloud', 102, 85],
              [3, 'Cloud', 103, 85],
              [4, 'Cloud', 104, 95],
              [5, 'Data', 105, 60],
              [6, 'Data', 106, 90],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'cert_scores',
            columns: [
              { name: 'attempt_id', type: 'INT' },
              { name: 'track', type: 'VARCHAR' },
              { name: 'learner_id', type: 'INT' },
              { name: 'score', type: 'INT' },
            ],
            rows: [
              [10, 'AI', 201, 80],
              [11, 'AI', 202, 80],
              [12, 'AI', 203, 80],
              [13, 'AI', 204, null],
              [14, 'Security', 205, 75],
            ],
          },
        ],
      },
    ],
  },

  // 13. Medium 7
  {
    id: 'sql-wn2-salary-share-dept-and-company',
    title: 'Employee Salary Share of Dept and Company Payroll',
    difficulty: 'Medium',
    category: 'Window Functions',
    topic: 'Multi-Scope Window Aggregations',
    description: `Given \`employees\` (\`emp_id\`, \`emp_name\`, \`department\`, \`salary\`), compare each employee's salary to both their department payroll and the entire company payroll.

Rules:
- Exclude rows where \`salary IS NULL\`.
- Compute:
  - \`dept_share_pct\`: \`ROUND(salary * 100.0 / SUM(salary) OVER (PARTITION BY department), 2)\`
  - \`company_share_pct\`: \`ROUND(salary * 100.0 / SUM(salary) OVER (), 2)\`
  - \`dept_salary_rank\`: \`DENSE_RANK() OVER (PARTITION BY department ORDER BY salary DESC)\`
- Return exact columns: \`emp_id\`, \`emp_name\`, \`department\`, \`salary\`, \`dept_share_pct\`, \`company_share_pct\`, \`dept_salary_rank\`.
- Order by \`department ASC, dept_salary_rank ASC, emp_id ASC\`.`,
    orderMatters: true,
    hint: 'Combine SUM(salary) OVER (PARTITION BY department), SUM(salary) OVER (), and DENSE_RANK() OVER (PARTITION BY department ORDER BY salary DESC) in one SELECT.',
    solutionSql: `SELECT
  emp_id,
  emp_name,
  department,
  ROUND(CAST(salary AS DOUBLE), 2) AS salary,
  ROUND(
    CAST(salary AS DOUBLE) * 100.0
    / CAST(SUM(salary) OVER (PARTITION BY department) AS DOUBLE),
    2
  ) AS dept_share_pct,
  ROUND(
    CAST(salary AS DOUBLE) * 100.0
    / CAST(SUM(salary) OVER () AS DOUBLE),
    2
  ) AS company_share_pct,
  DENSE_RANK() OVER (PARTITION BY department ORDER BY salary DESC) AS dept_salary_rank
FROM employees
WHERE salary IS NOT NULL
ORDER BY department ASC, dept_salary_rank ASC, emp_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'employees',
            columns: [
              { name: 'emp_id', type: 'INT' },
              { name: 'emp_name', type: 'VARCHAR' },
              { name: 'department', type: 'VARCHAR' },
              { name: 'salary', type: 'DOUBLE' },
            ],
            rows: [
              [1, 'Alice', 'Eng', 160000.0],
              [2, 'Bob', 'Eng', 140000.0],
              [3, 'Carol', 'Eng', 100000.0],
              [4, 'Dave', 'Sales', 120000.0],
              [5, 'Erin', 'Sales', 80000.0],
              [6, 'Frank', 'HR', 100000.0],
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
              { name: 'department', type: 'VARCHAR' },
              { name: 'salary', type: 'DOUBLE' },
            ],
            rows: [
              [10, 'Gina', 'Ops', 90000.0],
              [11, 'Hank', 'Ops', 90000.0],
              [12, 'Ivy', 'Ops', null],
              [13, 'Jude', 'Legal', 180000.0],
            ],
          },
        ],
      },
    ],
  },

  // 14. Medium 8
  {
    id: 'sql-wn2-lag-session-gap-minutes',
    title: 'Auth Event Gap & New Session Flag',
    difficulty: 'Medium',
    category: 'Window Functions',
    topic: 'LAG() Timestamp Gap Detection',
    description: `Given \`auth_events\` (\`event_id\`, \`user_id\`, \`event_ts\`, \`event_type\`), calculate the minutes elapsed since each user's previous auth event and flag new sessions.

Rules:
- Partition by \`user_id\` and order by \`event_ts ASC, event_id ASC\`.
- Compute \`minutes_since_prev\` as \`DATEDIFF('minute', LAG(event_ts) OVER (...), event_ts)\` (\`NULL\` on the user's first event).
- Compute \`is_new_session\` as \`TRUE\` when \`minutes_since_prev IS NULL OR minutes_since_prev > 30\`, otherwise \`FALSE\`.
- Return exact columns: \`user_id\`, \`event_id\`, \`event_ts\`, \`minutes_since_prev\`, \`is_new_session\`.
- Order by \`user_id ASC, event_ts ASC, event_id ASC\`.`,
    orderMatters: true,
    hint: 'Compute prev_ts with LAG(event_ts) OVER (PARTITION BY user_id ORDER BY event_ts ASC, event_id ASC), then check DATEDIFF(\'minute\', prev_ts, event_ts) > 30.',
    solutionSql: `WITH with_prev AS (
  SELECT
    user_id,
    event_id,
    event_ts,
    DATEDIFF(
      'minute',
      LAG(event_ts) OVER (PARTITION BY user_id ORDER BY event_ts ASC, event_id ASC),
      event_ts
    ) AS minutes_since_prev
  FROM auth_events
)
SELECT
  user_id,
  event_id,
  event_ts,
  minutes_since_prev,
  (minutes_since_prev IS NULL OR minutes_since_prev > 30) AS is_new_session
FROM with_prev
ORDER BY user_id ASC, event_ts ASC, event_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'auth_events',
            columns: [
              { name: 'event_id', type: 'INT' },
              { name: 'user_id', type: 'INT' },
              { name: 'event_ts', type: 'TIMESTAMP' },
              { name: 'event_type', type: 'VARCHAR' },
            ],
            rows: [
              [1, 1, '2025-06-01 10:00:00', 'login'],
              [2, 1, '2025-06-01 10:15:00', 'refresh'],
              [3, 1, '2025-06-01 11:00:00', 'login'],
              [4, 2, '2025-06-01 09:00:00', 'login'],
              [5, 2, '2025-06-01 09:30:00', 'refresh'],
              [6, 3, '2025-06-01 14:00:00', 'login'],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'auth_events',
            columns: [
              { name: 'event_id', type: 'INT' },
              { name: 'user_id', type: 'INT' },
              { name: 'event_ts', type: 'TIMESTAMP' },
              { name: 'event_type', type: 'VARCHAR' },
            ],
            rows: [
              [11, 10, '2025-06-02 08:00:00', 'login'],
              [12, 10, '2025-06-02 08:00:00', 'mfa'],
              [13, 10, '2025-06-02 08:30:00', 'refresh'],
              [14, 10, '2025-06-02 09:01:00', 'login'],
              [15, 20, '2025-06-02 12:00:00', 'login'],
            ],
          },
        ],
      },
    ],
  },

  // 15. Medium 9
  {
    id: 'sql-wn2-lead-status-transitions',
    title: 'Order Lifecycle State Transition Durations',
    difficulty: 'Medium',
    category: 'Window Functions',
    topic: 'LEAD() State Transitions',
    description: `Given \`order_state_log\` (\`log_id\`, \`order_id\`, \`status\`, \`changed_at\`), determine the next status each order transitioned to and how many hours it spent in the current status.

Rules:
- Partition by \`order_id\` and order by \`changed_at ASC, log_id ASC\`.
- Compute \`next_status\` using \`LEAD(status)\`.
- Compute \`hours_in_status\` as \`ROUND(DATEDIFF('minute', changed_at, LEAD(changed_at) OVER (...)) / 60.0, 2)\` (\`NULL\` for the latest state).
- Return exact columns: \`order_id\`, \`log_id\`, \`status\`, \`next_status\`, \`hours_in_status\`.
- Order by \`order_id ASC, changed_at ASC, log_id ASC\`.`,
    orderMatters: true,
    hint: 'Use LEAD(status) and LEAD(changed_at) over (PARTITION BY order_id ORDER BY changed_at ASC, log_id ASC), then convert the minute difference to hours.',
    solutionSql: `WITH transitions AS (
  SELECT
    order_id,
    log_id,
    status,
    changed_at,
    LEAD(status) OVER (PARTITION BY order_id ORDER BY changed_at ASC, log_id ASC) AS next_status,
    LEAD(changed_at) OVER (PARTITION BY order_id ORDER BY changed_at ASC, log_id ASC) AS next_changed_at
  FROM order_state_log
)
SELECT
  order_id,
  log_id,
  status,
  next_status,
  ROUND(CAST(DATEDIFF('minute', changed_at, next_changed_at) AS DOUBLE) / 60.0, 2) AS hours_in_status
FROM transitions
ORDER BY order_id ASC, changed_at ASC, log_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'order_state_log',
            columns: [
              { name: 'log_id', type: 'INT' },
              { name: 'order_id', type: 'INT' },
              { name: 'status', type: 'VARCHAR' },
              { name: 'changed_at', type: 'TIMESTAMP' },
            ],
            rows: [
              [1, 1001, 'created', '2025-07-01 10:00:00'],
              [2, 1001, 'paid', '2025-07-01 10:30:00'],
              [3, 1001, 'shipped', '2025-07-02 10:30:00'],
              [4, 1002, 'created', '2025-07-01 12:00:00'],
              [5, 1002, 'cancelled', '2025-07-01 13:15:00'],
              [6, 1003, 'created', '2025-07-03 09:00:00'],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'order_state_log',
            columns: [
              { name: 'log_id', type: 'INT' },
              { name: 'order_id', type: 'INT' },
              { name: 'status', type: 'VARCHAR' },
              { name: 'changed_at', type: 'TIMESTAMP' },
            ],
            rows: [
              [10, 2001, 'created', '2025-07-05 08:00:00'],
              [11, 2001, 'paid', '2025-07-05 08:00:00'],
              [12, 2001, 'packed', '2025-07-05 08:45:00'],
              [13, 2002, 'created', '2025-07-06 15:00:00'],
            ],
          },
        ],
      },
    ],
  },

  // 16. Medium 10
  {
    id: 'sql-wn2-running-peak-drawdown',
    title: 'Fund Running Peak NAV & Drawdown Percentage',
    difficulty: 'Medium',
    category: 'Window Functions',
    topic: 'Running MAX() OVER / Financial Drawdown',
    description: `Given \`portfolio_nav\` (\`nav_date\`, \`fund_code\`, \`nav_value\`), compute each fund's running all-time peak NAV up to that date and the percentage drawdown from that peak.

Rules:
- Exclude rows where \`nav_value IS NULL\`.
- Partition by \`fund_code\` and order by \`nav_date ASC\`.
- Compute \`running_peak_nav\` as \`ROUND(MAX(nav_value) OVER (PARTITION BY fund_code ORDER BY nav_date ASC ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW), 2)\`.
- Compute \`drawdown_pct\` as \`ROUND((nav_value - running_peak_nav) * 100.0 / NULLIF(running_peak_nav, 0), 2)\` (or \`0.0\` if peak is 0).
- Return exact columns: \`fund_code\`, \`nav_date\`, \`nav_value\`, \`running_peak_nav\`, \`drawdown_pct\`.
- Order by \`fund_code ASC, nav_date ASC\`.`,
    orderMatters: true,
    hint: 'Use MAX(nav_value) OVER (PARTITION BY fund_code ORDER BY nav_date ASC ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) to track the high-water mark.',
    solutionSql: `WITH peaks AS (
  SELECT
    fund_code,
    nav_date,
    ROUND(CAST(nav_value AS DOUBLE), 2) AS nav_value,
    ROUND(
      CAST(
        MAX(nav_value) OVER (
          PARTITION BY fund_code
          ORDER BY nav_date ASC
          ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
        ) AS DOUBLE
      ),
      2
    ) AS running_peak_nav
  FROM portfolio_nav
  WHERE nav_value IS NOT NULL
)
SELECT
  fund_code,
  nav_date,
  nav_value,
  running_peak_nav,
  COALESCE(
    ROUND((nav_value - running_peak_nav) * 100.0 / NULLIF(running_peak_nav, 0), 2),
    0.0
  ) AS drawdown_pct
FROM peaks
ORDER BY fund_code ASC, nav_date ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'portfolio_nav',
            columns: [
              { name: 'nav_date', type: 'DATE' },
              { name: 'fund_code', type: 'VARCHAR' },
              { name: 'nav_value', type: 'DOUBLE' },
            ],
            rows: [
              ['2025-01-01', 'GROWTH', 100.0],
              ['2025-01-02', 'GROWTH', 120.0],
              ['2025-01-03', 'GROWTH', 90.0],
              ['2025-01-04', 'GROWTH', 125.0],
              ['2025-01-01', 'VALUE', 50.0],
              ['2025-01-02', 'VALUE', 45.0],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'portfolio_nav',
            columns: [
              { name: 'nav_date', type: 'DATE' },
              { name: 'fund_code', type: 'VARCHAR' },
              { name: 'nav_value', type: 'DOUBLE' },
            ],
            rows: [
              ['2025-02-01', 'SOLO', 80.0],
              ['2025-02-01', 'FLAT', 100.0],
              ['2025-02-02', 'FLAT', 100.0],
              ['2025-02-03', 'FLAT', null],
              ['2025-02-04', 'FLAT', 75.0],
            ],
          },
        ],
      },
    ],
  },

  // 17. Medium 11
  {
    id: 'sql-wn2-centered-moving-avg',
    title: 'Centered 3-Hour Power Demand Moving Average',
    difficulty: 'Medium',
    category: 'Window Functions',
    topic: 'Centered Window Frame (1 PRECEDING AND 1 FOLLOWING)',
    description: `Given \`power_demand\` (\`grid_zone\`, \`hour_idx\`, \`megawatts\`), compute a centered 3-hour moving average of power demand within each grid zone.

Rules:
- Partition by \`grid_zone\` and order by \`hour_idx ASC\`.
- Compute \`centered_3hr_avg\` using \`ROUND(AVG(megawatts) OVER (PARTITION BY grid_zone ORDER BY hour_idx ASC ROWS BETWEEN 1 PRECEDING AND 1 FOLLOWING), 2)\`.
- Return exact columns: \`grid_zone\`, \`hour_idx\`, \`megawatts\`, \`centered_3hr_avg\`.
- Order by \`grid_zone ASC, hour_idx ASC\`.`,
    orderMatters: true,
    hint: 'Specify ROWS BETWEEN 1 PRECEDING AND 1 FOLLOWING inside the OVER (PARTITION BY grid_zone ORDER BY hour_idx ASC ...) clause.',
    solutionSql: `SELECT
  grid_zone,
  hour_idx,
  ROUND(CAST(megawatts AS DOUBLE), 2) AS megawatts,
  ROUND(
    CAST(
      AVG(megawatts) OVER (
        PARTITION BY grid_zone
        ORDER BY hour_idx ASC
        ROWS BETWEEN 1 PRECEDING AND 1 FOLLOWING
      ) AS DOUBLE
    ),
    2
  ) AS centered_3hr_avg
FROM power_demand
ORDER BY grid_zone ASC, hour_idx ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'power_demand',
            columns: [
              { name: 'grid_zone', type: 'VARCHAR' },
              { name: 'hour_idx', type: 'INT' },
              { name: 'megawatts', type: 'DOUBLE' },
            ],
            rows: [
              ['NORTH', 1, 300.0],
              ['NORTH', 2, 360.0],
              ['NORTH', 3, 420.0],
              ['NORTH', 4, 390.0],
              ['SOUTH', 1, 200.0],
              ['SOUTH', 2, 260.0],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'power_demand',
            columns: [
              { name: 'grid_zone', type: 'VARCHAR' },
              { name: 'hour_idx', type: 'INT' },
              { name: 'megawatts', type: 'DOUBLE' },
            ],
            rows: [
              ['ISLAND', 1, 150.0],
              ['VALLEY', 1, 100.0],
              ['VALLEY', 2, null],
              ['VALLEY', 3, 200.0],
              ['VALLEY', 4, 260.0],
            ],
          },
        ],
      },
    ],
  },

  // 18. Medium 12
  {
    id: 'sql-wn2-top2-commission-tiers-dense',
    title: 'Top 2 Commission Tiers per Sales Team',
    difficulty: 'Medium',
    category: 'Window Functions',
    topic: 'DENSE_RANK Top-K with Ties',
    description: `Given \`sales_commissions\` (\`deal_id\`, \`team\`, \`rep_name\`, \`commission_amt\`), return all deals belonging to the top 2 distinct commission amounts within each team.

Rules:
- Exclude rows where \`commission_amt IS NULL\`.
- Compute \`tier_rank\` using \`DENSE_RANK() OVER (PARTITION BY team ORDER BY commission_amt DESC)\`.
- Keep all rows where \`tier_rank <= 2\` (ties share the same tier and are all included).
- Return exact columns: \`team\`, \`deal_id\`, \`rep_name\`, \`commission_amt\` (\`ROUND(..., 2)\`), \`tier_rank\`.
- Order by \`team ASC, tier_rank ASC, deal_id ASC\`.`,
    orderMatters: true,
    hint: 'Use DENSE_RANK() OVER (PARTITION BY team ORDER BY commission_amt DESC) and filter with QUALIFY tier_rank <= 2.',
    solutionSql: `SELECT
  team,
  deal_id,
  rep_name,
  ROUND(CAST(commission_amt AS DOUBLE), 2) AS commission_amt,
  DENSE_RANK() OVER (PARTITION BY team ORDER BY commission_amt DESC) AS tier_rank
FROM sales_commissions
WHERE commission_amt IS NOT NULL
QUALIFY tier_rank <= 2
ORDER BY team ASC, tier_rank ASC, deal_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'sales_commissions',
            columns: [
              { name: 'deal_id', type: 'INT' },
              { name: 'team', type: 'VARCHAR' },
              { name: 'rep_name', type: 'VARCHAR' },
              { name: 'commission_amt', type: 'DOUBLE' },
            ],
            rows: [
              [1, 'Enterprise', 'Ana', 5000.0],
              [2, 'Enterprise', 'Ben', 5000.0],
              [3, 'Enterprise', 'Cid', 3500.0],
              [4, 'Enterprise', 'Dan', 2000.0],
              [5, 'SMB', 'Eva', 1200.0],
              [6, 'SMB', 'Fay', 900.0],
              [7, 'SMB', 'Gus', 700.0],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'sales_commissions',
            columns: [
              { name: 'deal_id', type: 'INT' },
              { name: 'team', type: 'VARCHAR' },
              { name: 'rep_name', type: 'VARCHAR' },
              { name: 'commission_amt', type: 'DOUBLE' },
            ],
            rows: [
              [10, 'Alpha', 'H1', 1000.0],
              [11, 'Alpha', 'H2', 800.0],
              [12, 'Alpha', 'H3', 800.0],
              [13, 'Alpha', 'H4', null],
              [14, 'Solo', 'S1', 450.0],
            ],
          },
        ],
      },
    ],
  },

  // 19. Medium 13
  {
    id: 'sql-wn2-range-7day-fraud-alerts',
    title: 'Trailing 7-Day Calendar Window Fraud Alerts',
    difficulty: 'Medium',
    category: 'Window Functions',
    topic: 'RANGE BETWEEN INTERVAL Window',
    description: `Given \`fraud_alerts\` (\`alert_id\`, \`merchant_id\`, \`alert_date\`, \`risk_score\`), compute for each alert the total number of alerts and average risk score for that merchant over the trailing 7-day calendar window (from \`alert_date - 6 days\` through \`alert_date\` inclusive).

Rules:
- Partition by \`merchant_id\` and order by \`alert_date ASC\`.
- Use \`RANGE BETWEEN INTERVAL '6' DAY PRECEDING AND CURRENT ROW\`.
- Compute:
  - \`alerts_7d\`: \`COUNT(*) OVER (...)\`
  - \`avg_risk_7d\`: \`ROUND(AVG(risk_score) OVER (...), 2)\`
- Return exact columns: \`merchant_id\`, \`alert_id\`, \`alert_date\`, \`risk_score\`, \`alerts_7d\`, \`avg_risk_7d\`.
- Order by \`merchant_id ASC, alert_date ASC, alert_id ASC\`.`,
    orderMatters: true,
    hint: 'Use RANGE BETWEEN INTERVAL \'6\' DAY PRECEDING AND CURRENT ROW with ORDER BY alert_date ASC so sparse days and same-day alerts are handled by calendar date.',
    solutionSql: `SELECT
  merchant_id,
  alert_id,
  alert_date,
  risk_score,
  COUNT(*) OVER (
    PARTITION BY merchant_id
    ORDER BY alert_date ASC
    RANGE BETWEEN INTERVAL '6' DAY PRECEDING AND CURRENT ROW
  ) AS alerts_7d,
  ROUND(
    CAST(
      AVG(risk_score) OVER (
        PARTITION BY merchant_id
        ORDER BY alert_date ASC
        RANGE BETWEEN INTERVAL '6' DAY PRECEDING AND CURRENT ROW
      ) AS DOUBLE
    ),
    2
  ) AS avg_risk_7d
FROM fraud_alerts
ORDER BY merchant_id ASC, alert_date ASC, alert_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'fraud_alerts',
            columns: [
              { name: 'alert_id', type: 'INT' },
              { name: 'merchant_id', type: 'INT' },
              { name: 'alert_date', type: 'DATE' },
              { name: 'risk_score', type: 'INT' },
            ],
            rows: [
              [1, 10, '2025-08-01', 60],
              [2, 10, '2025-08-05', 80],
              [3, 10, '2025-08-07', 70],
              [4, 10, '2025-08-10', 90],
              [5, 20, '2025-08-02', 50],
              [6, 20, '2025-08-15', 75],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'fraud_alerts',
            columns: [
              { name: 'alert_id', type: 'INT' },
              { name: 'merchant_id', type: 'INT' },
              { name: 'alert_date', type: 'DATE' },
              { name: 'risk_score', type: 'INT' },
            ],
            rows: [
              [11, 30, '2025-08-01', 40],
              [12, 30, '2025-08-01', 80],
              [13, 30, '2025-08-07', null],
              [14, 30, '2025-08-08', 100],
              [15, 40, '2025-08-05', 55],
            ],
          },
        ],
      },
    ],
  },

  // 20. Hard 1
  {
    id: 'sql-wn2-pareto-top-80-customers',
    title: 'Regional Top-80% Revenue Pareto Customers',
    difficulty: 'Hard',
    category: 'Window Functions',
    topic: 'Pareto Analysis / Cumulative Window + Lag Filter',
    description: `Given \`customer_orders\` (\`order_id\`, \`region\`, \`customer_id\`, \`order_amount\`), identify the smallest set of top-spending customers in each region whose combined spend reaches at least 80% of that region's total revenue.

Rules:
- Exclude rows where \`order_amount IS NULL OR order_amount <= 0\`.
- First aggregate \`total_spend\` = \`ROUND(SUM(order_amount), 2)\` per \`(region, customer_id)\`.
- Within each \`region\`, order customers by \`total_spend DESC, customer_id ASC\`, assign \`spend_rank\` (\`ROW_NUMBER()\`), and compute:
  - \`cum_pct\`: \`ROUND(SUM(total_spend) OVER (PARTITION BY region ORDER BY total_spend DESC, customer_id ASC ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) * 100.0 / SUM(total_spend) OVER (PARTITION BY region), 2)\`
  - Keep a customer only if the cumulative spend **before** adding them was strictly less than 80% of the region total (\`COALESCE(prev_cum_spend, 0.0) * 100.0 / region_total < 80.0\`).
- Return exact columns: \`region\`, \`customer_id\`, \`spend_rank\`, \`total_spend\`, \`cum_pct\`.
- Order by \`region ASC, spend_rank ASC\`.`,
    orderMatters: true,
    hint: 'Aggregate per (region, customer_id), compute running sum and regional total with window functions, then check LAG(cum_spend, 1, 0) * 100.0 / region_total < 80.0.',
    solutionSql: `WITH cust_totals AS (
  SELECT
    region,
    customer_id,
    ROUND(CAST(SUM(order_amount) AS DOUBLE), 2) AS total_spend
  FROM customer_orders
  WHERE order_amount IS NOT NULL
    AND order_amount > 0
  GROUP BY region, customer_id
),
windowed AS (
  SELECT
    region,
    customer_id,
    ROW_NUMBER() OVER (PARTITION BY region ORDER BY total_spend DESC, customer_id ASC) AS spend_rank,
    total_spend,
    SUM(total_spend) OVER (
      PARTITION BY region
      ORDER BY total_spend DESC, customer_id ASC
      ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
    ) AS cum_spend,
    SUM(total_spend) OVER (PARTITION BY region) AS region_total
  FROM cust_totals
),
with_prev AS (
  SELECT
    region,
    customer_id,
    spend_rank,
    total_spend,
    ROUND(cum_spend * 100.0 / region_total, 2) AS cum_pct,
    COALESCE(
      LAG(cum_spend) OVER (PARTITION BY region ORDER BY spend_rank ASC),
      0.0
    ) * 100.0 / region_total AS prev_cum_pct
  FROM windowed
)
SELECT
  region,
  customer_id,
  spend_rank,
  total_spend,
  cum_pct
FROM with_prev
WHERE prev_cum_pct < 80.0
ORDER BY region ASC, spend_rank ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'customer_orders',
            columns: [
              { name: 'order_id', type: 'INT' },
              { name: 'region', type: 'VARCHAR' },
              { name: 'customer_id', type: 'INT' },
              { name: 'order_amount', type: 'DOUBLE' },
            ],
            rows: [
              [1, 'NA', 101, 500.0],
              [2, 'NA', 101, 100.0],
              [3, 'NA', 102, 250.0],
              [4, 'NA', 103, 100.0],
              [5, 'NA', 104, 50.0],
              [6, 'EU', 201, 400.0],
              [7, 'EU', 202, 400.0],
              [8, 'EU', 203, 200.0],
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
              { name: 'region', type: 'VARCHAR' },
              { name: 'customer_id', type: 'INT' },
              { name: 'order_amount', type: 'DOUBLE' },
            ],
            rows: [
              [10, 'APAC', 301, 900.0],
              [11, 'APAC', 302, 100.0],
              [12, 'LATAM', 401, 200.0],
              [13, 'LATAM', 402, 0.0],
              [14, 'LATAM', 403, null],
              [15, 'EMEA', 502, 400.0],
              [16, 'EMEA', 501, 400.0],
              [17, 'EMEA', 503, 200.0],
            ],
          },
        ],
      },
    ],
  },

  // 21. Hard 2
  {
    id: 'sql-wn2-consecutive-mrr-growth-streak',
    title: 'Longest Consecutive Calendar MRR Growth Streak',
    difficulty: 'Hard',
    category: 'Window Functions',
    topic: 'LAG + Island Grouping / Streak Detection',
    description: `Given \`monthly_mrr\` (\`account_id\`, \`month_start\`, \`mrr\`), compute each account's longest streak of consecutive calendar months with strictly increasing MRR.

Rules:
- Exclude rows where \`mrr IS NULL\`.
- Every valid month row starts a streak of length 1. A row extends the previous row's streak for the same \`account_id\` only if \`month_start = prev_month + INTERVAL '1' MONTH\` AND \`mrr > prev_mrr\`; otherwise a new streak begins.
- Compute \`longest_growth_streak\` (maximum streak length in months) for each \`account_id\`.
- Return exact columns: \`account_id\`, \`longest_growth_streak\`.
- Order by \`longest_growth_streak DESC, account_id ASC\`.`,
    orderMatters: true,
    hint: 'Use LAG to flag streak resets (gap != 1 month or mrr <= prev_mrr), sum the reset flags to form streak IDs, then take MAX(COUNT(*)) per account.',
    solutionSql: `WITH lagged AS (
  SELECT
    account_id,
    month_start,
    mrr,
    LAG(month_start) OVER (PARTITION BY account_id ORDER BY month_start ASC) AS prev_month,
    LAG(mrr) OVER (PARTITION BY account_id ORDER BY month_start ASC) AS prev_mrr
  FROM monthly_mrr
  WHERE mrr IS NOT NULL
),
flagged AS (
  SELECT
    account_id,
    month_start,
    CASE
      WHEN prev_month IS NOT NULL
       AND month_start = prev_month + INTERVAL '1' MONTH
       AND mrr > prev_mrr
      THEN 0
      ELSE 1
    END AS is_new_streak
  FROM lagged
),
grouped AS (
  SELECT
    account_id,
    SUM(is_new_streak) OVER (
      PARTITION BY account_id
      ORDER BY month_start ASC
      ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
    ) AS streak_id
  FROM flagged
),
streak_lengths AS (
  SELECT
    account_id,
    streak_id,
    COUNT(*) AS streak_len
  FROM grouped
  GROUP BY account_id, streak_id
)
SELECT
  account_id,
  MAX(streak_len) AS longest_growth_streak
FROM streak_lengths
GROUP BY account_id
ORDER BY longest_growth_streak DESC, account_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'monthly_mrr',
            columns: [
              { name: 'account_id', type: 'INT' },
              { name: 'month_start', type: 'DATE' },
              { name: 'mrr', type: 'DOUBLE' },
            ],
            rows: [
              [1, '2025-01-01', 100.0],
              [1, '2025-02-01', 120.0],
              [1, '2025-03-01', 150.0],
              [1, '2025-04-01', 140.0],
              [2, '2025-01-01', 200.0],
              [2, '2025-02-01', 250.0],
              [3, '2025-01-01', 300.0],
              [3, '2025-02-01', 300.0],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'monthly_mrr',
            columns: [
              { name: 'account_id', type: 'INT' },
              { name: 'month_start', type: 'DATE' },
              { name: 'mrr', type: 'DOUBLE' },
            ],
            rows: [
              [10, '2025-01-01', 100.0],
              [10, '2025-03-01', 200.0],
              [10, '2025-04-01', 250.0],
              [11, '2025-01-01', 500.0],
              [12, '2025-01-01', 100.0],
              [12, '2025-02-01', null],
              [12, '2025-03-01', 150.0],
            ],
          },
        ],
      },
    ],
  },

  // 22. Hard 3
  {
    id: 'sql-wn2-zone-iqr-outlier-picks',
    title: 'Warehouse Pick Duration IQR Outlier Detection',
    difficulty: 'Hard',
    category: 'Window Functions',
    topic: 'Windowed Quantiles / IQR Outliers',
    description: `Given \`warehouse_picks\` (\`pick_id\`, \`zone\`, \`pick_seconds\`), flag picks that are statistical outliers within their warehouse zone using the interquartile range (IQR) method.

Rules:
- Exclude rows where \`pick_seconds IS NULL\`.
- Within each \`zone\`, compute \`q1\` (\`QUANTILE_CONT(pick_seconds, 0.25) OVER (PARTITION BY zone)\`) and \`q3\` (\`QUANTILE_CONT(pick_seconds, 0.75) OVER (PARTITION BY zone)\`), plus \`iqr = q3 - q1\`.
- A pick is an outlier when \`pick_seconds < q1 - 1.5 * iqr\` OR \`pick_seconds > q3 + 1.5 * iqr\`.
- Return **only** outlier picks.
- Return exact columns: \`zone\`, \`pick_id\`, \`pick_seconds\`, \`q1\` (\`ROUND(..., 2)\`), \`q3\` (\`ROUND(..., 2)\`), \`upper_fence\` (\`ROUND(q3 + 1.5 * (q3 - q1), 2)\`).
- Order by \`zone ASC, pick_seconds DESC, pick_id ASC\`.`,
    orderMatters: true,
    hint: 'Use QUANTILE_CONT(pick_seconds, 0.25) OVER (PARTITION BY zone) and QUANTILE_CONT(pick_seconds, 0.75) OVER (PARTITION BY zone) in a CTE, then filter outside [q1 - 1.5*iqr, q3 + 1.5*iqr].',
    solutionSql: `WITH bounds AS (
  SELECT
    zone,
    pick_id,
    pick_seconds,
    QUANTILE_CONT(pick_seconds, 0.25) OVER (PARTITION BY zone) AS q1_raw,
    QUANTILE_CONT(pick_seconds, 0.75) OVER (PARTITION BY zone) AS q3_raw
  FROM warehouse_picks
  WHERE pick_seconds IS NOT NULL
)
SELECT
  zone,
  pick_id,
  pick_seconds,
  ROUND(CAST(q1_raw AS DOUBLE), 2) AS q1,
  ROUND(CAST(q3_raw AS DOUBLE), 2) AS q3,
  ROUND(CAST(q3_raw + 1.5 * (q3_raw - q1_raw) AS DOUBLE), 2) AS upper_fence
FROM bounds
WHERE pick_seconds < q1_raw - 1.5 * (q3_raw - q1_raw)
   OR pick_seconds > q3_raw + 1.5 * (q3_raw - q1_raw)
ORDER BY zone ASC, pick_seconds DESC, pick_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'warehouse_picks',
            columns: [
              { name: 'pick_id', type: 'INT' },
              { name: 'zone', type: 'VARCHAR' },
              { name: 'pick_seconds', type: 'INT' },
            ],
            rows: [
              [1, 'A', 20],
              [2, 'A', 22],
              [3, 'A', 24],
              [4, 'A', 25],
              [5, 'A', 26],
              [6, 'A', 120],
              [7, 'B', 30],
              [8, 'B', 32],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'warehouse_picks',
            columns: [
              { name: 'pick_id', type: 'INT' },
              { name: 'zone', type: 'VARCHAR' },
              { name: 'pick_seconds', type: 'INT' },
            ],
            rows: [
              [10, 'SOLO', 45],
              [11, 'C', 50],
              [12, 'C', 50],
              [13, 'C', 52],
              [14, 'C', 54],
              [15, 'C', 55],
              [16, 'C', 200],
              [17, 'C', null],
            ],
          },
        ],
      },
    ],
  },

  // 23. Hard 4
  {
    id: 'sql-wn2-cdc-reinsert-ignore-nulls',
    title: 'CDC Profile Reconstruction with Deletes & Partial Updates',
    difficulty: 'Hard',
    category: 'Window Functions',
    topic: 'LAST_VALUE IGNORE NULLS / Epoch Reset',
    description: `Given \`profile_updates\` (\`event_id\`, \`user_id\`, \`updated_at\`, \`op_type\`, \`email\`, \`country\`), reconstruct the active profile for every non-deleted user.

Rules:
- Events have \`op_type\` in \`('INSERT', 'UPDATE', 'DELETE')\` ordered chronologically per \`user_id\` by \`updated_at ASC, event_id ASC\`.
- Partial \`'UPDATE'\` events may contain \`NULL\` in \`email\` or \`country\` when that field did not change.
- If a user's latest event is \`'DELETE'\`, exclude the user from the result.
- If a user was deleted and later re-inserted, fields from before the \`'DELETE'\` must **not** carry over into the new lifecycle.
- Return exact columns: \`user_id\`, \`email\`, \`country\`, \`last_updated_at\`.
- Order by \`user_id ASC\`.`,
    orderMatters: true,
    hint: 'Compute a lifecycle epoch by running SUM(CASE WHEN op_type = \'DELETE\' THEN 1 ELSE 0 END) OVER (...), then apply LAST_VALUE(col IGNORE NULLS) within (user_id, epoch) and QUALIFY the latest event where op_type <> \'DELETE\'.',
    solutionSql: `WITH epochs AS (
  SELECT
    event_id,
    user_id,
    updated_at,
    op_type,
    email,
    country,
    SUM(CASE WHEN op_type = 'DELETE' THEN 1 ELSE 0 END) OVER (
      PARTITION BY user_id
      ORDER BY updated_at ASC, event_id ASC
      ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
    ) AS lifecycle_epoch
  FROM profile_updates
),
filled AS (
  SELECT
    user_id,
    event_id,
    updated_at,
    op_type,
    LAST_VALUE(email IGNORE NULLS) OVER (
      PARTITION BY user_id, lifecycle_epoch
      ORDER BY updated_at ASC, event_id ASC
      ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
    ) AS email,
    LAST_VALUE(country IGNORE NULLS) OVER (
      PARTITION BY user_id, lifecycle_epoch
      ORDER BY updated_at ASC, event_id ASC
      ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
    ) AS country
  FROM epochs
)
SELECT
  user_id,
  email,
  country,
  updated_at AS last_updated_at
FROM filled
QUALIFY ROW_NUMBER() OVER (
  PARTITION BY user_id
  ORDER BY updated_at DESC, event_id DESC
) = 1
  AND op_type <> 'DELETE'
ORDER BY user_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'profile_updates',
            columns: [
              { name: 'event_id', type: 'INT' },
              { name: 'user_id', type: 'INT' },
              { name: 'updated_at', type: 'TIMESTAMP' },
              { name: 'op_type', type: 'VARCHAR' },
              { name: 'email', type: 'VARCHAR' },
              { name: 'country', type: 'VARCHAR' },
            ],
            rows: [
              [1, 101, '2025-01-01 10:00:00', 'INSERT', 'a@ex.com', 'US'],
              [2, 101, '2025-01-02 10:00:00', 'UPDATE', null, 'CA'],
              [3, 102, '2025-01-01 11:00:00', 'INSERT', 'b@ex.com', 'UK'],
              [4, 102, '2025-01-03 11:00:00', 'DELETE', null, null],
              [5, 103, '2025-01-04 09:00:00', 'INSERT', 'c@ex.com', 'DE'],
              [6, 103, '2025-01-05 09:00:00', 'UPDATE', 'c2@ex.com', null],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'profile_updates',
            columns: [
              { name: 'event_id', type: 'INT' },
              { name: 'user_id', type: 'INT' },
              { name: 'updated_at', type: 'TIMESTAMP' },
              { name: 'op_type', type: 'VARCHAR' },
              { name: 'email', type: 'VARCHAR' },
              { name: 'country', type: 'VARCHAR' },
            ],
            rows: [
              [10, 201, '2025-02-01 08:00:00', 'INSERT', 'old@ex.com', 'FR'],
              [11, 201, '2025-02-02 08:00:00', 'DELETE', null, null],
              [12, 201, '2025-02-03 08:00:00', 'INSERT', 'new@ex.com', null],
              [13, 202, '2025-02-01 09:00:00', 'INSERT', 'tie1@ex.com', 'JP'],
              [14, 202, '2025-02-01 09:00:00', 'UPDATE', 'tie2@ex.com', null],
              [15, 203, '2025-02-05 12:00:00', 'INSERT', 'solo@ex.com', 'IN'],
            ],
          },
        ],
      },
    ],
  },

  // 24. Hard 5
  {
    id: 'sql-wn2-cumulative-unique-buyers',
    title: 'Daily Orders & Cumulative Unique Buyers by Country',
    difficulty: 'Hard',
    category: 'Window Functions',
    topic: 'First-Occurrence Flag + Cumulative Distinct Count',
    description: `Given \`marketplace_orders\` (\`order_id\`, \`country\`, \`buyer_id\`, \`order_date\`, \`amount\`), compute daily order metrics and a running count of unique buyers acquired to date per country.

Rules:
- Exclude rows where \`amount IS NULL\`.
- A buyer's first order in a \`country\` is determined by \`ROW_NUMBER() OVER (PARTITION BY country, buyer_id ORDER BY order_date ASC, order_id ASC) = 1\`.
- Aggregate by \`(country, order_date)\`:
  - \`daily_orders\`: total orders on that day
  - \`daily_revenue\`: \`ROUND(SUM(amount), 2)\`
  - \`new_buyers_on_day\`: count of buyers whose first order in that \`country\` was on \`order_date\`
- Then compute \`cum_unique_buyers\` per \`country\` ordered by \`order_date ASC\` using \`ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW\`.
- Return exact columns: \`country\`, \`order_date\`, \`daily_orders\`, \`daily_revenue\`, \`new_buyers_on_day\`, \`cum_unique_buyers\`.
- Order by \`country ASC, order_date ASC\`.`,
    orderMatters: true,
    hint: 'Flag each buyer’s first order per country with ROW_NUMBER() = 1, aggregate daily sums, and take a running SUM(new_buyers_on_day) OVER (PARTITION BY country ORDER BY order_date ASC).',
    solutionSql: `WITH tagged AS (
  SELECT
    country,
    order_date,
    amount,
    CASE
      WHEN ROW_NUMBER() OVER (
        PARTITION BY country, buyer_id
        ORDER BY order_date ASC, order_id ASC
      ) = 1 THEN 1
      ELSE 0
    END AS is_new_buyer
  FROM marketplace_orders
  WHERE amount IS NOT NULL
),
daily AS (
  SELECT
    country,
    order_date,
    COUNT(*) AS daily_orders,
    ROUND(CAST(SUM(amount) AS DOUBLE), 2) AS daily_revenue,
    SUM(is_new_buyer) AS new_buyers_on_day
  FROM tagged
  GROUP BY country, order_date
)
SELECT
  country,
  order_date,
  daily_orders,
  daily_revenue,
  new_buyers_on_day,
  SUM(new_buyers_on_day) OVER (
    PARTITION BY country
    ORDER BY order_date ASC
    ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
  ) AS cum_unique_buyers
FROM daily
ORDER BY country ASC, order_date ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'marketplace_orders',
            columns: [
              { name: 'order_id', type: 'INT' },
              { name: 'country', type: 'VARCHAR' },
              { name: 'buyer_id', type: 'INT' },
              { name: 'order_date', type: 'DATE' },
              { name: 'amount', type: 'DOUBLE' },
            ],
            rows: [
              [1, 'US', 10, '2025-09-01', 50.0],
              [2, 'US', 11, '2025-09-01', 30.0],
              [3, 'US', 10, '2025-09-02', 40.0],
              [4, 'US', 12, '2025-09-02', 60.0],
              [5, 'US', 11, '2025-09-03', 25.0],
              [6, 'UK', 10, '2025-09-01', 70.0],
              [7, 'UK', 20, '2025-09-02', 80.0],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'marketplace_orders',
            columns: [
              { name: 'order_id', type: 'INT' },
              { name: 'country', type: 'VARCHAR' },
              { name: 'buyer_id', type: 'INT' },
              { name: 'order_date', type: 'DATE' },
              { name: 'amount', type: 'DOUBLE' },
            ],
            rows: [
              [10, 'CA', 100, '2025-09-05', 20.0],
              [11, 'CA', 100, '2025-09-05', 35.0],
              [12, 'CA', 101, '2025-09-05', null],
              [13, 'CA', 101, '2025-09-06', 45.0],
              [14, 'DE', 200, '2025-09-01', 99.5],
            ],
          },
        ],
      },
    ],
  },

  // 25. Hard 6
  {
    id: 'sql-wn2-weekly-app-rank-shift',
    title: 'Top 3 Apps per Category & Week-over-Week Rank Shift',
    difficulty: 'Hard',
    category: 'Window Functions',
    topic: 'Chained Window Functions (RANK + LAG + QUALIFY)',
    description: `Given \`weekly_app_downloads\` (\`week_start\`, \`category\`, \`app_id\`, \`downloads\`), rank apps each week within their category, track how each app's rank changed from its previous recorded week, and return only current Top-3 rows.

Rules:
- Exclude rows where \`downloads IS NULL\`.
- Compute \`weekly_rank\` using \`RANK() OVER (PARTITION BY week_start, category ORDER BY downloads DESC)\`.
- In a subsequent step, compute \`prev_rank\` using \`LAG(weekly_rank) OVER (PARTITION BY category, app_id ORDER BY week_start ASC)\`.
- Compute \`rank_improvement\` as \`prev_rank - weekly_rank\` (positive means climbed closer to #1; \`NULL\` if no prior week).
- Keep only rows where \`weekly_rank <= 3\`.
- Return exact columns: \`week_start\`, \`category\`, \`app_id\`, \`downloads\`, \`weekly_rank\`, \`prev_rank\`, \`rank_improvement\`.
- Order by \`week_start ASC, category ASC, weekly_rank ASC, app_id ASC\`.`,
    orderMatters: true,
    hint: 'Compute RANK() first in a CTE, then compute LAG(weekly_rank) over (PARTITION BY category, app_id ORDER BY week_start ASC) before filtering weekly_rank <= 3.',
    solutionSql: `WITH ranked AS (
  SELECT
    week_start,
    category,
    app_id,
    downloads,
    RANK() OVER (
      PARTITION BY week_start, category
      ORDER BY downloads DESC
    ) AS weekly_rank
  FROM weekly_app_downloads
  WHERE downloads IS NOT NULL
),
with_lag AS (
  SELECT
    week_start,
    category,
    app_id,
    downloads,
    weekly_rank,
    LAG(weekly_rank) OVER (
      PARTITION BY category, app_id
      ORDER BY week_start ASC
    ) AS prev_rank
  FROM ranked
)
SELECT
  week_start,
  category,
  app_id,
  downloads,
  weekly_rank,
  prev_rank,
  prev_rank - weekly_rank AS rank_improvement
FROM with_lag
WHERE weekly_rank <= 3
ORDER BY week_start ASC, category ASC, weekly_rank ASC, app_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'weekly_app_downloads',
            columns: [
              { name: 'week_start', type: 'DATE' },
              { name: 'category', type: 'VARCHAR' },
              { name: 'app_id', type: 'VARCHAR' },
              { name: 'downloads', type: 'INT' },
            ],
            rows: [
              ['2025-10-06', 'Games', 'G1', 1000],
              ['2025-10-06', 'Games', 'G2', 800],
              ['2025-10-06', 'Games', 'G3', 600],
              ['2025-10-06', 'Games', 'G4', 400],
              ['2025-10-13', 'Games', 'G2', 1200],
              ['2025-10-13', 'Games', 'G4', 950],
              ['2025-10-13', 'Games', 'G1', 900],
              ['2025-10-13', 'Games', 'G3', 500],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'weekly_app_downloads',
            columns: [
              { name: 'week_start', type: 'DATE' },
              { name: 'category', type: 'VARCHAR' },
              { name: 'app_id', type: 'VARCHAR' },
              { name: 'downloads', type: 'INT' },
            ],
            rows: [
              ['2025-10-06', 'Tools', 'T1', 500],
              ['2025-10-06', 'Tools', 'T2', 500],
              ['2025-10-06', 'Tools', 'T3', 300],
              ['2025-10-06', 'Tools', 'T4', 200],
              ['2025-10-20', 'Tools', 'T4', 900],
              ['2025-10-20', 'Tools', 'T1', 700],
              ['2025-10-20', 'Tools', 'T5', null],
              ['2025-10-06', 'Solo', 'S1', 100],
            ],
          },
        ],
      },
    ],
  },
];
