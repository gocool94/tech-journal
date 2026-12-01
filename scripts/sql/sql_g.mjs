export const SQL_PROBLEMS = [
  // ============================================================================
  // Aggregations & Group By — Set 4 (25 problems: 10 Easy, 11 Medium, 4 Hard)
  // ============================================================================

  // 1. Easy 1
  {
    id: 'sql-ag4-filtered-having-categories',
    title: 'High-Revenue Non-Returned Categories',
    difficulty: 'Easy',
    category: 'Aggregations & Group By',
    topic: 'Filtered HAVING',
    description: `Merchandising wants to identify product categories generating strong net sales after excluding returned line items.

From \`order_items\`, include **only** rows where \`is_returned = FALSE\`. Group by \`category\` and keep only categories with **at least 2** qualifying line items and **at least 200.00** in total net revenue (\`SUM(unit_price * quantity)\`).

Return exact columns: \`category\`, \`line_count\`, \`net_revenue\` (\`ROUND(..., 2)\`).
Order by \`net_revenue\` descending, then \`category\` ascending.`,
    orderMatters: true,
    hint: 'Filter WHERE is_returned = FALSE before GROUP BY category, then apply both thresholds in HAVING.',
    solutionSql: `SELECT category,
       COUNT(*) AS line_count,
       ROUND(SUM(unit_price * quantity), 2) AS net_revenue
FROM order_items
WHERE is_returned = FALSE
GROUP BY category
HAVING COUNT(*) >= 2
   AND SUM(unit_price * quantity) >= 200.0
ORDER BY net_revenue DESC, category ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'order_items',
            columns: [
              { name: 'item_id', type: 'INT' },
              { name: 'category', type: 'VARCHAR' },
              { name: 'is_returned', type: 'BOOLEAN' },
              { name: 'unit_price', type: 'DOUBLE' },
              { name: 'quantity', type: 'INT' },
            ],
            rows: [
              [1, 'Electronics', false, 120.0, 2],
              [2, 'Electronics', false, 55.5, 1],
              [3, 'Electronics', true, 300.0, 1],
              [4, 'Home', false, 80.0, 2],
              [5, 'Home', false, 45.0, 1],
              [6, 'Books', false, 25.0, 3],
              [7, 'Audio', false, 250.0, 1],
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
              { name: 'is_returned', type: 'BOOLEAN' },
              { name: 'unit_price', type: 'DOUBLE' },
              { name: 'quantity', type: 'INT' },
            ],
            rows: [
              [10, 'Gear', false, 100.0, 1],
              [11, 'Gear', false, 50.0, 2],
              [12, 'Apparel', false, 200.0, 1],
              [13, 'Apparel', false, 0.0, 3],
              [14, 'Tools', null, 150.0, 2],
              [15, 'Tools', false, 199.99, 1],
              [16, 'Tools', false, null, 2],
            ],
          },
        ],
      },
    ],
  },

  // 2. Easy 2
  {
    id: 'sql-ag4-pivoted-shipment-status',
    title: 'Shipment Status Counts by Region',
    difficulty: 'Easy',
    category: 'Aggregations & Group By',
    topic: 'Pivoted Counts via SUM(CASE WHEN)',
    description: `Logistics operations tracks fulfillment outcomes across shipping regions.

From \`shipments\`, group by \`region\` and pivot shipment statuses into separate columns:
- \`total_shipments\`: \`COUNT(*)\`
- \`delivered_count\`: count where \`status = 'DELIVERED'\`
- \`in_transit_count\`: count where \`status = 'IN_TRANSIT'\`
- \`failed_count\`: count where \`status = 'FAILED'\`

Return exact columns: \`region\`, \`total_shipments\`, \`delivered_count\`, \`in_transit_count\`, \`failed_count\`.
Order by \`total_shipments\` descending, then \`region\` ascending.`,
    orderMatters: true,
    hint: 'Use SUM(CASE WHEN status = ... THEN 1 ELSE 0 END) for each status column inside GROUP BY region.',
    solutionSql: `SELECT region,
       COUNT(*) AS total_shipments,
       SUM(CASE WHEN status = 'DELIVERED' THEN 1 ELSE 0 END) AS delivered_count,
       SUM(CASE WHEN status = 'IN_TRANSIT' THEN 1 ELSE 0 END) AS in_transit_count,
       SUM(CASE WHEN status = 'FAILED' THEN 1 ELSE 0 END) AS failed_count
FROM shipments
GROUP BY region
ORDER BY total_shipments DESC, region ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'shipments',
            columns: [
              { name: 'shipment_id', type: 'INT' },
              { name: 'region', type: 'VARCHAR' },
              { name: 'status', type: 'VARCHAR' },
            ],
            rows: [
              [101, 'East', 'DELIVERED'],
              [102, 'East', 'DELIVERED'],
              [103, 'East', 'FAILED'],
              [104, 'West', 'IN_TRANSIT'],
              [105, 'West', 'DELIVERED'],
              [106, 'Central', 'IN_TRANSIT'],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'shipments',
            columns: [
              { name: 'shipment_id', type: 'INT' },
              { name: 'region', type: 'VARCHAR' },
              { name: 'status', type: 'VARCHAR' },
            ],
            rows: [
              [201, 'South', null],
              [202, 'South', 'DELIVERED'],
              [203, 'North', 'FAILED'],
              [204, 'North', 'FAILED'],
              [205, 'Central', 'OTHER'],
            ],
          },
        ],
      },
    ],
  },

  // 3. Easy 3
  {
    id: 'sql-ag4-courier-cancellation-rate',
    title: 'Finalized Order Cancellation Rate by City',
    difficulty: 'Easy',
    category: 'Aggregations & Group By',
    topic: 'Cancellation Rate & NULLIF',
    description: `Dispatch ops measures cancellation rates on finalized deliveries (\`'COMPLETED'\` or \`'CANCELLED'\`) in each city.

From \`deliveries\`, group by \`city\` and compute:
- \`finalized_count\`: count of rows where \`status IN ('COMPLETED', 'CANCELLED')\`
- \`cancelled_count\`: count of rows where \`status = 'CANCELLED'\`
- \`cancellation_rate_pct\`: \`ROUND(100.0 * cancelled_count / NULLIF(finalized_count, 0), 2)\`, defaulting to \`0.0\` via \`COALESCE\` when \`finalized_count = 0\`

Return exact columns: \`city\`, \`finalized_count\`, \`cancelled_count\`, \`cancellation_rate_pct\`.
Order by \`cancellation_rate_pct\` descending, then \`city\` ascending.`,
    orderMatters: true,
    hint: 'Wrap the percentage division in COALESCE(ROUND(100.0 * ... / NULLIF(..., 0), 2), 0.0) so cities with only pending rows do not divide by zero.',
    solutionSql: `SELECT city,
       SUM(CASE WHEN status IN ('COMPLETED', 'CANCELLED') THEN 1 ELSE 0 END) AS finalized_count,
       SUM(CASE WHEN status = 'CANCELLED' THEN 1 ELSE 0 END) AS cancelled_count,
       COALESCE(
         ROUND(
           100.0 * SUM(CASE WHEN status = 'CANCELLED' THEN 1 ELSE 0 END)
           / NULLIF(SUM(CASE WHEN status IN ('COMPLETED', 'CANCELLED') THEN 1 ELSE 0 END), 0),
           2
         ),
         0.0
       ) AS cancellation_rate_pct
FROM deliveries
GROUP BY city
ORDER BY cancellation_rate_pct DESC, city ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'deliveries',
            columns: [
              { name: 'delivery_id', type: 'INT' },
              { name: 'city', type: 'VARCHAR' },
              { name: 'status', type: 'VARCHAR' },
            ],
            rows: [
              [1, 'Austin', 'COMPLETED'],
              [2, 'Austin', 'CANCELLED'],
              [3, 'Austin', 'COMPLETED'],
              [4, 'Boston', 'CANCELLED'],
              [5, 'Boston', 'PENDING'],
              [6, 'Denver', 'COMPLETED'],
              [7, 'Denver', 'COMPLETED'],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'deliveries',
            columns: [
              { name: 'delivery_id', type: 'INT' },
              { name: 'city', type: 'VARCHAR' },
              { name: 'status', type: 'VARCHAR' },
            ],
            rows: [
              [10, 'Miami', 'PENDING'],
              [11, 'Miami', null],
              [12, 'Seattle', 'CANCELLED'],
              [13, 'Seattle', 'COMPLETED'],
              [14, 'Chicago', 'CANCELLED'],
              [15, 'Chicago', 'COMPLETED'],
            ],
          },
        ],
      },
    ],
  },

  // 4. Easy 4
  {
    id: 'sql-ag4-discount-utilization-channel',
    title: 'Discount Utilization by Sales Channel',
    difficulty: 'Easy',
    category: 'Aggregations & Group By',
    topic: 'Conditional Counts & Percentages',
    description: `Pricing analytics evaluates how heavily each sales channel relies on discounts.

From \`orders\`, group by \`channel\` and compute:
- \`total_orders\`: \`COUNT(*)\`
- \`discounted_orders\`: count where \`COALESCE(discount_amount, 0) > 0\`
- \`discount_share_pct\`: \`COALESCE(ROUND(100.0 * discounted_orders / NULLIF(total_orders, 0), 2), 0.0)\`
- \`total_discount\`: \`ROUND(COALESCE(SUM(discount_amount), 0), 2)\`

Return exact columns: \`channel\`, \`total_orders\`, \`discounted_orders\`, \`discount_share_pct\`, \`total_discount\`.
Order by \`discount_share_pct\` descending, then \`channel\` ascending.`,
    orderMatters: true,
    hint: 'Use COALESCE(discount_amount, 0) > 0 inside CASE WHEN so NULL discounts are not counted as discounted orders.',
    solutionSql: `SELECT channel,
       COUNT(*) AS total_orders,
       SUM(CASE WHEN COALESCE(discount_amount, 0) > 0 THEN 1 ELSE 0 END) AS discounted_orders,
       COALESCE(
         ROUND(
           100.0 * SUM(CASE WHEN COALESCE(discount_amount, 0) > 0 THEN 1 ELSE 0 END)
           / NULLIF(COUNT(*), 0),
           2
         ),
         0.0
       ) AS discount_share_pct,
       ROUND(COALESCE(SUM(discount_amount), 0), 2) AS total_discount
FROM orders
GROUP BY channel
ORDER BY discount_share_pct DESC, channel ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'orders',
            columns: [
              { name: 'order_id', type: 'INT' },
              { name: 'channel', type: 'VARCHAR' },
              { name: 'discount_amount', type: 'DOUBLE' },
            ],
            rows: [
              [1, 'Web', 15.0],
              [2, 'Web', 0.0],
              [3, 'Web', 10.5],
              [4, 'Mobile', 5.0],
              [5, 'Mobile', 0.0],
              [6, 'Partner', 0.0],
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
              { name: 'discount_amount', type: 'DOUBLE' },
            ],
            rows: [
              [10, 'Direct', null],
              [11, 'Direct', 0.0],
              [12, 'Email', 12.0],
              [13, 'Email', null],
              [14, 'Social', 8.0],
              [15, 'Social', 0.0],
            ],
          },
        ],
      },
    ],
  },

  // 5. Easy 5
  {
    id: 'sql-ag4-null-safe-product-ratings',
    title: 'Product Rating Summary With Unrated Fallback',
    difficulty: 'Easy',
    category: 'Aggregations & Group By',
    topic: 'COUNT(*) vs COUNT(col) & COALESCE',
    description: `Trust & Safety reviews product feedback, including text-only reviews where \`rating\` is \`NULL\`.

From \`reviews\`, group by \`product_id\` and compute:
- \`total_reviews\`: \`COUNT(*)\`
- \`rated_reviews\`: \`COUNT(rating)\`
- \`avg_rating\`: \`COALESCE(ROUND(AVG(rating), 2), 0.0)\`
- \`verified_reviews\`: count where \`is_verified = TRUE\`

Return exact columns: \`product_id\`, \`total_reviews\`, \`rated_reviews\`, \`avg_rating\`, \`verified_reviews\`.
Order by \`avg_rating\` descending, \`rated_reviews\` descending, then \`product_id\` ascending.`,
    orderMatters: true,
    hint: 'COUNT(*) counts all rows while COUNT(rating) and AVG(rating) skip NULLs; wrap AVG in COALESCE(..., 0.0).',
    solutionSql: `SELECT product_id,
       COUNT(*) AS total_reviews,
       COUNT(rating) AS rated_reviews,
       COALESCE(ROUND(AVG(rating), 2), 0.0) AS avg_rating,
       SUM(CASE WHEN is_verified = TRUE THEN 1 ELSE 0 END) AS verified_reviews
FROM reviews
GROUP BY product_id
ORDER BY avg_rating DESC, rated_reviews DESC, product_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'reviews',
            columns: [
              { name: 'review_id', type: 'INT' },
              { name: 'product_id', type: 'INT' },
              { name: 'rating', type: 'INT' },
              { name: 'is_verified', type: 'BOOLEAN' },
            ],
            rows: [
              [1, 1001, 5, true],
              [2, 1001, 4, false],
              [3, 1002, 4, true],
              [4, 1002, 5, true],
              [5, 1002, 5, true],
              [6, 1003, 3, true],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'reviews',
            columns: [
              { name: 'review_id', type: 'INT' },
              { name: 'product_id', type: 'INT' },
              { name: 'rating', type: 'INT' },
              { name: 'is_verified', type: 'BOOLEAN' },
            ],
            rows: [
              [10, 2001, null, true],
              [11, 2001, null, null],
              [12, 2002, 4, false],
              [13, 2003, 4, true],
              [14, 2003, 4, false],
            ],
          },
        ],
      },
    ],
  },

  // 6. Easy 6
  {
    id: 'sql-ag4-slow-api-endpoints-having',
    title: 'Slow 2xx API Endpoints Exceeding SLA',
    difficulty: 'Easy',
    category: 'Aggregations & Group By',
    topic: 'WHERE + HAVING Latency SLA',
    description: `Site reliability monitors successful HTTP 2xx requests to spot endpoints violating the 250 ms average latency budget.

From \`api_logs\`, consider **only** rows where \`status_code BETWEEN 200 AND 299\` and \`latency_ms IS NOT NULL\`.
Group by \`endpoint\` and keep endpoints with **at least 2** qualifying requests and \`AVG(latency_ms) > 250\`.

Return exact columns: \`endpoint\`, \`request_count\`, \`avg_latency_ms\` (\`ROUND(..., 2)\`), \`max_latency_ms\`.
Order by \`avg_latency_ms\` descending, then \`endpoint\` ascending.`,
    orderMatters: true,
    hint: 'Filter 2xx and non-NULL latency in WHERE, group by endpoint, and enforce COUNT(*) >= 2 AND AVG(latency_ms) > 250 in HAVING.',
    solutionSql: `SELECT endpoint,
       COUNT(*) AS request_count,
       ROUND(AVG(latency_ms), 2) AS avg_latency_ms,
       MAX(latency_ms) AS max_latency_ms
FROM api_logs
WHERE status_code BETWEEN 200 AND 299
  AND latency_ms IS NOT NULL
GROUP BY endpoint
HAVING COUNT(*) >= 2
   AND AVG(latency_ms) > 250
ORDER BY avg_latency_ms DESC, endpoint ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'api_logs',
            columns: [
              { name: 'log_id', type: 'INT' },
              { name: 'endpoint', type: 'VARCHAR' },
              { name: 'status_code', type: 'INT' },
              { name: 'latency_ms', type: 'INT' },
            ],
            rows: [
              [1, '/checkout', 200, 310],
              [2, '/checkout', 201, 290],
              [3, '/search', 200, 260],
              [4, '/search', 200, 250],
              [5, '/health', 200, 12],
              [6, '/health', 200, 15],
              [7, '/export', 200, 900],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'api_logs',
            columns: [
              { name: 'log_id', type: 'INT' },
              { name: 'endpoint', type: 'VARCHAR' },
              { name: 'status_code', type: 'INT' },
              { name: 'latency_ms', type: 'INT' },
            ],
            rows: [
              [10, '/a', 200, 250],
              [11, '/a', 200, 250],
              [12, '/b', 200, 300],
              [13, '/b', 204, 300],
              [14, '/c', 200, 300],
              [15, '/c', 200, 300],
              [16, '/c', 500, 900],
              [17, '/d', 200, 500],
              [18, '/d', 200, null],
            ],
          },
        ],
      },
    ],
  },

  // 7. Easy 7
  {
    id: 'sql-ag4-h1-h2-invoice-split',
    title: '2025 H1 vs H2 Paid Invoice Revenue by Account',
    difficulty: 'Easy',
    category: 'Aggregations & Group By',
    topic: 'Conditional SUM by Half-Year',
    description: `Finance compares first-half (Jan–Jun) and second-half (Jul–Dec) 2025 collections per customer account.

From \`invoices\`, keep **only** rows where \`status = 'PAID'\` and \`invoice_date BETWEEN '2025-01-01' AND '2025-12-31'\`.
Group by \`account_name\` and compute:
- \`h1_revenue\`: \`ROUND(SUM(CASE WHEN EXTRACT(MONTH FROM invoice_date) <= 6 THEN COALESCE(amount, 0) ELSE 0 END), 2)\`
- \`h2_revenue\`: \`ROUND(SUM(CASE WHEN EXTRACT(MONTH FROM invoice_date) >= 7 THEN COALESCE(amount, 0) ELSE 0 END), 2)\`
- \`total_revenue\`: \`ROUND(SUM(COALESCE(amount, 0)), 2)\`

Return exact columns: \`account_name\`, \`h1_revenue\`, \`h2_revenue\`, \`total_revenue\`.
Order by \`total_revenue\` descending, then \`account_name\` ascending.`,
    orderMatters: true,
    hint: 'Filter to PAID 2025 invoices in WHERE, then split H1 (month <= 6) and H2 (month >= 7) with conditional SUM.',
    solutionSql: `SELECT account_name,
       ROUND(SUM(CASE WHEN EXTRACT(MONTH FROM invoice_date) <= 6 THEN COALESCE(amount, 0) ELSE 0 END), 2) AS h1_revenue,
       ROUND(SUM(CASE WHEN EXTRACT(MONTH FROM invoice_date) >= 7 THEN COALESCE(amount, 0) ELSE 0 END), 2) AS h2_revenue,
       ROUND(SUM(COALESCE(amount, 0)), 2) AS total_revenue
FROM invoices
WHERE status = 'PAID'
  AND invoice_date BETWEEN '2025-01-01' AND '2025-12-31'
GROUP BY account_name
ORDER BY total_revenue DESC, account_name ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'invoices',
            columns: [
              { name: 'invoice_id', type: 'INT' },
              { name: 'account_name', type: 'VARCHAR' },
              { name: 'invoice_date', type: 'DATE' },
              { name: 'amount', type: 'DOUBLE' },
              { name: 'status', type: 'VARCHAR' },
            ],
            rows: [
              [1, 'Acme Corp', '2025-02-15', 1200.0, 'PAID'],
              [2, 'Acme Corp', '2025-08-10', 800.0, 'PAID'],
              [3, 'Beta LLC', '2025-06-30', 500.0, 'PAID'],
              [4, 'Beta LLC', '2025-07-01', 900.0, 'PAID'],
              [5, 'Beta LLC', '2025-09-01', 400.0, 'VOID'],
              [6, 'Gamma Inc', '2024-12-20', 2000.0, 'PAID'],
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
              { name: 'account_name', type: 'VARCHAR' },
              { name: 'invoice_date', type: 'DATE' },
              { name: 'amount', type: 'DOUBLE' },
              { name: 'status', type: 'VARCHAR' },
            ],
            rows: [
              [10, 'Zeta', '2025-01-01', 300.0, 'PAID'],
              [11, 'Zeta', '2025-07-15', null, 'PAID'],
              [12, 'Alpha', '2025-12-31', 300.0, 'PAID'],
              [13, 'Omega', '2025-05-05', 0.0, 'PAID'],
            ],
          },
        ],
      },
    ],
  },

  // 8. Easy 8
  {
    id: 'sql-ag4-feature-adoption-breadth',
    title: 'Feature Adoption Breadth by Plan Tier',
    difficulty: 'Easy',
    category: 'Aggregations & Group By',
    topic: 'COUNT(DISTINCT) & Event Intensity',
    description: `Product analytics measures how broadly users adopt features across subscription tiers.

From \`feature_events\`, group by \`plan_tier\` and compute:
- \`total_events\`: \`COUNT(*)\`
- \`unique_users\`: \`COUNT(DISTINCT user_id)\`
- \`unique_features\`: \`COUNT(DISTINCT feature_name)\`
- \`events_per_user\`: \`COALESCE(ROUND(1.0 * COUNT(*) / NULLIF(COUNT(DISTINCT user_id), 0), 2), 0.0)\`

Return exact columns: \`plan_tier\`, \`total_events\`, \`unique_users\`, \`unique_features\`, \`events_per_user\`.
Order by \`unique_users\` descending, then \`plan_tier\` ascending.`,
    orderMatters: true,
    hint: 'Use COUNT(DISTINCT user_id) and guard the division with NULLIF(COUNT(DISTINCT user_id), 0) wrapped in COALESCE.',
    solutionSql: `SELECT plan_tier,
       COUNT(*) AS total_events,
       COUNT(DISTINCT user_id) AS unique_users,
       COUNT(DISTINCT feature_name) AS unique_features,
       COALESCE(ROUND(1.0 * COUNT(*) / NULLIF(COUNT(DISTINCT user_id), 0), 2), 0.0) AS events_per_user
FROM feature_events
GROUP BY plan_tier
ORDER BY unique_users DESC, plan_tier ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'feature_events',
            columns: [
              { name: 'event_id', type: 'INT' },
              { name: 'plan_tier', type: 'VARCHAR' },
              { name: 'user_id', type: 'INT' },
              { name: 'feature_name', type: 'VARCHAR' },
            ],
            rows: [
              [1, 'Pro', 10, 'Export'],
              [2, 'Pro', 10, 'Alerts'],
              [3, 'Pro', 11, 'Export'],
              [4, 'Pro', 12, 'Charts'],
              [5, 'Free', 20, 'Charts'],
              [6, 'Free', 20, 'Charts'],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'feature_events',
            columns: [
              { name: 'event_id', type: 'INT' },
              { name: 'plan_tier', type: 'VARCHAR' },
              { name: 'user_id', type: 'INT' },
              { name: 'feature_name', type: 'VARCHAR' },
            ],
            rows: [
              [10, 'Trial', null, 'Search'],
              [11, 'Trial', null, 'Filter'],
              [12, 'Team', 31, 'Search'],
              [13, 'Starter', 41, null],
            ],
          },
        ],
      },
    ],
  },

  // 9. Easy 9
  {
    id: 'sql-ag4-supplier-quote-spread',
    title: 'Supplier Quote Spread Percentage',
    difficulty: 'Easy',
    category: 'Aggregations & Group By',
    topic: 'MIN / MAX Spread with NULLIF',
    description: `Procurement flags items with large price dispersion across competing supplier quotes.

From \`supplier_quotes\`, exclude rows where \`unit_price IS NULL\` or \`unit_price < 0\`.
Group by \`item_code\` and keep only items with **at least 2** valid quotes. Compute:
- \`quote_count\`: \`COUNT(*)\`
- \`min_price\`: \`ROUND(MIN(unit_price), 2)\`
- \`max_price\`: \`ROUND(MAX(unit_price), 2)\`
- \`spread_pct\`: \`COALESCE(ROUND(100.0 * (MAX(unit_price) - MIN(unit_price)) / NULLIF(MIN(unit_price), 0), 2), 0.0)\`

Return exact columns: \`item_code\`, \`quote_count\`, \`min_price\`, \`max_price\`, \`spread_pct\`.
Order by \`spread_pct\` descending, then \`item_code\` ascending.`,
    orderMatters: true,
    hint: 'Filter valid unit_price in WHERE, enforce COUNT(*) >= 2 in HAVING, and use NULLIF(MIN(unit_price), 0) for spread_pct.',
    solutionSql: `SELECT item_code,
       COUNT(*) AS quote_count,
       ROUND(MIN(unit_price), 2) AS min_price,
       ROUND(MAX(unit_price), 2) AS max_price,
       COALESCE(
         ROUND(100.0 * (MAX(unit_price) - MIN(unit_price)) / NULLIF(MIN(unit_price), 0), 2),
         0.0
       ) AS spread_pct
FROM supplier_quotes
WHERE unit_price IS NOT NULL
  AND unit_price >= 0
GROUP BY item_code
HAVING COUNT(*) >= 2
ORDER BY spread_pct DESC, item_code ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'supplier_quotes',
            columns: [
              { name: 'quote_id', type: 'INT' },
              { name: 'item_code', type: 'VARCHAR' },
              { name: 'supplier_id', type: 'INT' },
              { name: 'unit_price', type: 'DOUBLE' },
            ],
            rows: [
              [1, 'BOLT-8', 1, 10.0],
              [2, 'BOLT-8', 2, 14.0],
              [3, 'BOLT-8', 3, 12.0],
              [4, 'GEAR-2', 1, 50.0],
              [5, 'GEAR-2', 2, 55.0],
              [6, 'VALVE-1', 1, 80.0],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'supplier_quotes',
            columns: [
              { name: 'quote_id', type: 'INT' },
              { name: 'item_code', type: 'VARCHAR' },
              { name: 'supplier_id', type: 'INT' },
              { name: 'unit_price', type: 'DOUBLE' },
            ],
            rows: [
              [10, 'FREE-SAMPLE', 1, 0.0],
              [11, 'FREE-SAMPLE', 2, 5.0],
              [12, 'ITEM-A', 1, 20.0],
              [13, 'ITEM-A', 2, 25.0],
              [14, 'ITEM-B', 1, 40.0],
              [15, 'ITEM-B', 2, 50.0],
              [16, 'BAD-Q', 1, -10.0],
              [17, 'BAD-Q', 2, null],
              [18, 'BAD-Q', 3, 30.0],
            ],
          },
        ],
      },
    ],
  },

  // 10. Easy 10
  {
    id: 'sql-ag4-monthly-signup-conversion',
    title: 'Monthly Signup Paid Conversion Rate',
    difficulty: 'Easy',
    category: 'Aggregations & Group By',
    topic: 'Monthly Grouping & Conversion Rate',
    description: `Growth tracks the percentage of monthly signups that convert to paid plans.

From \`signups\`, exclude rows where \`signup_date IS NULL\`. Group by \`signup_month\` formatted as \`'YYYY-MM'\` (via \`STRFTIME(signup_date, '%Y-%m')\`) and compute:
- \`total_signups\`: \`COUNT(*)\`
- \`paid_signups\`: count where \`converted_to_paid = TRUE\`
- \`conversion_pct\`: \`COALESCE(ROUND(100.0 * paid_signups / NULLIF(total_signups, 0), 2), 0.0)\`

Return exact columns: \`signup_month\`, \`total_signups\`, \`paid_signups\`, \`conversion_pct\`.
Order by \`signup_month\` ascending.`,
    orderMatters: true,
    hint: "Group by STRFTIME(signup_date, '%Y-%m') after filtering WHERE signup_date IS NOT NULL.",
    solutionSql: `SELECT STRFTIME(signup_date, '%Y-%m') AS signup_month,
       COUNT(*) AS total_signups,
       SUM(CASE WHEN converted_to_paid = TRUE THEN 1 ELSE 0 END) AS paid_signups,
       COALESCE(
         ROUND(
           100.0 * SUM(CASE WHEN converted_to_paid = TRUE THEN 1 ELSE 0 END)
           / NULLIF(COUNT(*), 0),
           2
         ),
         0.0
       ) AS conversion_pct
FROM signups
WHERE signup_date IS NOT NULL
GROUP BY STRFTIME(signup_date, '%Y-%m')
ORDER BY signup_month ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'signups',
            columns: [
              { name: 'user_id', type: 'INT' },
              { name: 'signup_date', type: 'DATE' },
              { name: 'converted_to_paid', type: 'BOOLEAN' },
            ],
            rows: [
              [1, '2025-01-05', true],
              [2, '2025-01-19', false],
              [3, '2025-01-25', true],
              [4, '2025-02-02', false],
              [5, '2025-02-14', true],
              [6, '2025-03-01', false],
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
              { name: 'converted_to_paid', type: 'BOOLEAN' },
            ],
            rows: [
              [10, '2025-04-01', null],
              [11, '2025-04-15', false],
              [12, '2025-05-03', true],
              [13, null, true],
            ],
          },
        ],
      },
    ],
  },

  // 11. Medium 1
  {
    id: 'sql-ag4-campaign-funnel-conversion',
    title: 'Multi-Step Campaign Conversion Funnel',
    difficulty: 'Medium',
    category: 'Aggregations & Group By',
    topic: 'Conversion Funnel Percentages',
    description: `Marketing audits every campaign's strict three-stage funnel: \`visited -> signed_up -> purchased\`.

Join \`campaigns\` with \`user_funnel\` using \`LEFT JOIN\` on \`campaign_id\`.
Group by \`c.campaign_id\` and \`c.campaign_name\`, enforcing strict progression (a signup only counts if \`visited = TRUE\`, and a purchase only counts if both \`visited = TRUE\` and \`signed_up = TRUE\`):
- \`visitors\`: count where \`f.visited = TRUE\`
- \`signups\`: count where \`f.visited = TRUE AND f.signed_up = TRUE\`
- \`purchases\`: count where \`f.visited = TRUE AND f.signed_up = TRUE AND f.purchased = TRUE\`
- \`visit_to_signup_pct\`: \`COALESCE(ROUND(100.0 * signups / NULLIF(visitors, 0), 2), 0.0)\`
- \`signup_to_purchase_pct\`: \`COALESCE(ROUND(100.0 * purchases / NULLIF(signups, 0), 2), 0.0)\`

Return exact columns: \`campaign_id\`, \`campaign_name\`, \`visitors\`, \`signups\`, \`purchases\`, \`visit_to_signup_pct\`, \`signup_to_purchase_pct\`.
Order by \`purchases\` descending, \`visit_to_signup_pct\` descending, then \`campaign_id\` ascending.`,
    orderMatters: true,
    hint: 'LEFT JOIN user_funnel onto campaigns and check prior stage flags in each CASE WHEN, guarding both rate denominators with NULLIF(..., 0).',
    solutionSql: `SELECT c.campaign_id,
       c.campaign_name,
       SUM(CASE WHEN f.visited = TRUE THEN 1 ELSE 0 END) AS visitors,
       SUM(CASE WHEN f.visited = TRUE AND f.signed_up = TRUE THEN 1 ELSE 0 END) AS signups,
       SUM(CASE WHEN f.visited = TRUE AND f.signed_up = TRUE AND f.purchased = TRUE THEN 1 ELSE 0 END) AS purchases,
       COALESCE(
         ROUND(
           100.0 * SUM(CASE WHEN f.visited = TRUE AND f.signed_up = TRUE THEN 1 ELSE 0 END)
           / NULLIF(SUM(CASE WHEN f.visited = TRUE THEN 1 ELSE 0 END), 0),
           2
         ),
         0.0
       ) AS visit_to_signup_pct,
       COALESCE(
         ROUND(
           100.0 * SUM(CASE WHEN f.visited = TRUE AND f.signed_up = TRUE AND f.purchased = TRUE THEN 1 ELSE 0 END)
           / NULLIF(SUM(CASE WHEN f.visited = TRUE AND f.signed_up = TRUE THEN 1 ELSE 0 END), 0),
           2
         ),
         0.0
       ) AS signup_to_purchase_pct
FROM campaigns c
LEFT JOIN user_funnel f ON c.campaign_id = f.campaign_id
GROUP BY c.campaign_id, c.campaign_name
ORDER BY purchases DESC, visit_to_signup_pct DESC, c.campaign_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'campaigns',
            columns: [
              { name: 'campaign_id', type: 'INT' },
              { name: 'campaign_name', type: 'VARCHAR' },
            ],
            rows: [
              [1, 'Spring Search'],
              [2, 'Partner Webinar'],
              [3, 'Display Retarget'],
            ],
          },
          {
            name: 'user_funnel',
            columns: [
              { name: 'user_id', type: 'INT' },
              { name: 'campaign_id', type: 'INT' },
              { name: 'visited', type: 'BOOLEAN' },
              { name: 'signed_up', type: 'BOOLEAN' },
              { name: 'purchased', type: 'BOOLEAN' },
            ],
            rows: [
              [101, 1, true, true, true],
              [102, 1, true, true, false],
              [103, 1, true, false, false],
              [104, 2, true, true, true],
              [105, 2, true, false, false],
              [106, 3, true, false, false],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'campaigns',
            columns: [
              { name: 'campaign_id', type: 'INT' },
              { name: 'campaign_name', type: 'VARCHAR' },
            ],
            rows: [
              [10, 'Empty Launch'],
              [20, 'Broken Funnel'],
              [30, 'Skipped Stage'],
            ],
          },
          {
            name: 'user_funnel',
            columns: [
              { name: 'user_id', type: 'INT' },
              { name: 'campaign_id', type: 'INT' },
              { name: 'visited', type: 'BOOLEAN' },
              { name: 'signed_up', type: 'BOOLEAN' },
              { name: 'purchased', type: 'BOOLEAN' },
            ],
            rows: [
              [201, 20, true, false, true],
              [202, 20, true, null, false],
              [203, 30, false, true, true],
              [204, 30, true, true, false],
            ],
          },
        ],
      },
    ],
  },

  // 12. Medium 2
  {
    id: 'sql-ag4-unweighted-vs-weighted-margin',
    title: 'Unweighted vs Revenue-Weighted Category Margin',
    difficulty: 'Medium',
    category: 'Aggregations & Group By',
    topic: 'Unweighted vs Weighted Average',
    description: `Finance wants to spot categories where small high-margin sales distort the simple average gross margin.

From \`product_sales\`, exclude rows where \`revenue IS NULL\` or \`cost IS NULL\`.
Group by \`category\` and compute:
- \`unweighted_avg_margin_pct\`: \`COALESCE(ROUND(AVG(100.0 * (revenue - cost) / NULLIF(revenue, 0)), 2), 0.0)\`
- \`weighted_avg_margin_pct\`: \`COALESCE(ROUND(100.0 * (SUM(revenue) - SUM(cost)) / NULLIF(SUM(revenue), 0), 2), 0.0)\`
- \`margin_gap_pp\`: \`ROUND(weighted_avg_margin_pct - unweighted_avg_margin_pct, 2)\` (computed from the rounded values or exact values — let's compute from the two rounded metrics: \`ROUND(COALESCE(ROUND(100.0 * (SUM(revenue) - SUM(cost)) / NULLIF(SUM(revenue), 0), 2), 0.0) - COALESCE(ROUND(AVG(100.0 * (revenue - cost) / NULLIF(revenue, 0)), 2), 0.0), 2)\`)

Return exact columns: \`category\`, \`unweighted_avg_margin_pct\`, \`weighted_avg_margin_pct\`, \`margin_gap_pp\`.
Order by \`weighted_avg_margin_pct\` descending, then \`category\` ascending.`,
    orderMatters: true,
    hint: 'Compute unweighted margin with AVG(per-row margin %) and weighted margin from SUM(revenue) and SUM(cost), guarding both with NULLIF(..., 0).',
    solutionSql: `WITH base AS (
  SELECT category,
         COALESCE(ROUND(AVG(100.0 * (revenue - cost) / NULLIF(revenue, 0)), 2), 0.0) AS unweighted_avg_margin_pct,
         COALESCE(ROUND(100.0 * (SUM(revenue) - SUM(cost)) / NULLIF(SUM(revenue), 0), 2), 0.0) AS weighted_avg_margin_pct
  FROM product_sales
  WHERE revenue IS NOT NULL
    AND cost IS NOT NULL
  GROUP BY category
)
SELECT category,
       unweighted_avg_margin_pct,
       weighted_avg_margin_pct,
       ROUND(weighted_avg_margin_pct - unweighted_avg_margin_pct, 2) AS margin_gap_pp
FROM base
ORDER BY weighted_avg_margin_pct DESC, category ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'product_sales',
            columns: [
              { name: 'sale_id', type: 'INT' },
              { name: 'category', type: 'VARCHAR' },
              { name: 'revenue', type: 'DOUBLE' },
              { name: 'cost', type: 'DOUBLE' },
            ],
            rows: [
              [1, 'Hardware', 1000.0, 800.0],
              [2, 'Hardware', 20.0, 4.0],
              [3, 'Software', 500.0, 100.0],
              [4, 'Software', 100.0, 50.0],
              [5, 'Services', 200.0, 120.0],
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
              { name: 'sale_id', type: 'INT' },
              { name: 'category', type: 'VARCHAR' },
              { name: 'revenue', type: 'DOUBLE' },
              { name: 'cost', type: 'DOUBLE' },
            ],
            rows: [
              [10, 'Promo', 0.0, 10.0],
              [11, 'Promo', 0.0, 0.0],
              [12, 'Accessories', 0.0, 5.0],
              [13, 'Accessories', 100.0, 50.0],
              [14, 'Bundles', 100.0, 50.0],
              [15, 'Bundles', null, 20.0],
            ],
          },
        ],
      },
    ],
  },

  // 13. Medium 3
  {
    id: 'sql-ag4-repeat-order-rate-channel',
    title: 'Repeat Buyer Rate by Acquisition Channel',
    difficulty: 'Medium',
    category: 'Aggregations & Group By',
    topic: 'Two-Stage Repeat-Order Aggregation',
    description: `Retention analytics evaluates which acquisition channels produce repeat buyers.

Using \`customers\` and \`orders\`, count only orders with \`status = 'COMPLETED'\` for each customer, then aggregate by \`channel\` (keeping all channels in \`customers\`):
- \`total_customers\`: total registered customers in that channel
- \`buyers_with_orders\`: customers with **at least 1** completed order
- \`repeat_buyers\`: customers with **at least 2** completed orders
- \`repeat_rate_pct\`: \`COALESCE(ROUND(100.0 * repeat_buyers / NULLIF(buyers_with_orders, 0), 2), 0.0)\`

Return exact columns: \`channel\`, \`total_customers\`, \`buyers_with_orders\`, \`repeat_buyers\`, \`repeat_rate_pct\`.
Order by \`repeat_rate_pct\` descending, \`total_customers\` descending, then \`channel\` ascending.`,
    orderMatters: true,
    hint: "First aggregate completed order counts per customer via LEFT JOIN orders (with status = 'COMPLETED' inside ON), then group by channel.",
    solutionSql: `WITH customer_orders AS (
  SELECT c.customer_id,
         c.channel,
         COUNT(o.order_id) AS completed_orders
  FROM customers c
  LEFT JOIN orders o
    ON c.customer_id = o.customer_id
   AND o.status = 'COMPLETED'
  GROUP BY c.customer_id, c.channel
)
SELECT channel,
       COUNT(*) AS total_customers,
       SUM(CASE WHEN completed_orders >= 1 THEN 1 ELSE 0 END) AS buyers_with_orders,
       SUM(CASE WHEN completed_orders >= 2 THEN 1 ELSE 0 END) AS repeat_buyers,
       COALESCE(
         ROUND(
           100.0 * SUM(CASE WHEN completed_orders >= 2 THEN 1 ELSE 0 END)
           / NULLIF(SUM(CASE WHEN completed_orders >= 1 THEN 1 ELSE 0 END), 0),
           2
         ),
         0.0
       ) AS repeat_rate_pct
FROM customer_orders
GROUP BY channel
ORDER BY repeat_rate_pct DESC, total_customers DESC, channel ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'customers',
            columns: [
              { name: 'customer_id', type: 'INT' },
              { name: 'channel', type: 'VARCHAR' },
            ],
            rows: [
              [1, 'Organic'],
              [2, 'Organic'],
              [3, 'Paid'],
              [4, 'Paid'],
              [5, 'Referral'],
            ],
          },
          {
            name: 'orders',
            columns: [
              { name: 'order_id', type: 'INT' },
              { name: 'customer_id', type: 'INT' },
              { name: 'status', type: 'VARCHAR' },
            ],
            rows: [
              [101, 1, 'COMPLETED'],
              [102, 1, 'COMPLETED'],
              [103, 2, 'COMPLETED'],
              [104, 3, 'COMPLETED'],
              [105, 4, 'CANCELLED'],
              [106, 5, 'COMPLETED'],
              [107, 5, 'COMPLETED'],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'customers',
            columns: [
              { name: 'customer_id', type: 'INT' },
              { name: 'channel', type: 'VARCHAR' },
            ],
            rows: [
              [10, 'Ads'],
              [11, 'Ads'],
              [12, 'Email'],
              [13, 'Social'],
            ],
          },
          {
            name: 'orders',
            columns: [
              { name: 'order_id', type: 'INT' },
              { name: 'customer_id', type: 'INT' },
              { name: 'status', type: 'VARCHAR' },
            ],
            rows: [
              [201, 10, 'CANCELLED'],
              [202, 11, null],
              [203, 12, 'COMPLETED'],
              [204, 13, 'COMPLETED'],
            ],
          },
        ],
      },
    ],
  },

  // 14. Medium 4
  {
    id: 'sql-ag4-pivoted-ticket-severity',
    title: 'Pivoted Ticket Severity & P1 Breach Rate',
    difficulty: 'Medium',
    category: 'Aggregations & Group By',
    topic: 'Pivoted Counts + Conditional Rate',
    description: `Incident management tracks severity volume and P1 SLA breaches per on-call team.

From \`tickets\`, group by \`team\` and compute:
- \`p1_count\`: count where \`severity = 'P1'\`
- \`p2_count\`: count where \`severity = 'P2'\`
- \`p3_count\`: count where \`severity = 'P3'\`
- \`total_tickets\`: \`COUNT(*)\`
- \`p1_breach_pct\`: \`COALESCE(ROUND(100.0 * SUM(CASE WHEN severity = 'P1' AND breached_sla = TRUE THEN 1 ELSE 0 END) / NULLIF(p1_count, 0), 2), 0.0)\`

Return exact columns: \`team\`, \`p1_count\`, \`p2_count\`, \`p3_count\`, \`total_tickets\`, \`p1_breach_pct\`.
Order by \`p1_count\` descending, \`total_tickets\` descending, then \`team\` ascending.`,
    orderMatters: true,
    hint: 'Pivot P1/P2/P3 with SUM(CASE WHEN ...) and divide P1 breaches by NULLIF(P1 count, 0).',
    solutionSql: `SELECT team,
       SUM(CASE WHEN severity = 'P1' THEN 1 ELSE 0 END) AS p1_count,
       SUM(CASE WHEN severity = 'P2' THEN 1 ELSE 0 END) AS p2_count,
       SUM(CASE WHEN severity = 'P3' THEN 1 ELSE 0 END) AS p3_count,
       COUNT(*) AS total_tickets,
       COALESCE(
         ROUND(
           100.0 * SUM(CASE WHEN severity = 'P1' AND breached_sla = TRUE THEN 1 ELSE 0 END)
           / NULLIF(SUM(CASE WHEN severity = 'P1' THEN 1 ELSE 0 END), 0),
           2
         ),
         0.0
       ) AS p1_breach_pct
FROM tickets
GROUP BY team
ORDER BY p1_count DESC, total_tickets DESC, team ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'tickets',
            columns: [
              { name: 'ticket_id', type: 'INT' },
              { name: 'team', type: 'VARCHAR' },
              { name: 'severity', type: 'VARCHAR' },
              { name: 'breached_sla', type: 'BOOLEAN' },
            ],
            rows: [
              [1, 'Core', 'P1', true],
              [2, 'Core', 'P1', false],
              [3, 'Core', 'P2', false],
              [4, 'Payments', 'P1', true],
              [5, 'Payments', 'P3', false],
              [6, 'Frontend', 'P2', true],
              [7, 'Frontend', 'P3', false],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'tickets',
            columns: [
              { name: 'ticket_id', type: 'INT' },
              { name: 'team', type: 'VARCHAR' },
              { name: 'severity', type: 'VARCHAR' },
              { name: 'breached_sla', type: 'BOOLEAN' },
            ],
            rows: [
              [10, 'Alpha', 'P2', true],
              [11, 'Alpha', null, false],
              [12, 'Beta', 'P1', null],
              [13, 'Gamma', 'P1', false],
            ],
          },
        ],
      },
    ],
  },

  // 15. Medium 5
  {
    id: 'sql-ag4-revenue-variance-vs-target',
    title: 'Department Revenue Variance vs Quarterly Target',
    difficulty: 'Medium',
    category: 'Aggregations & Group By',
    topic: 'Revenue Variance & Attainment',
    description: `FP&A compares closed-won sales against quarterly targets for every department in \`dept_targets\`.

Using \`dept_targets\` and \`deals\`, join on \`dept\` and \`quarter\`, counting **only** deals with \`stage = 'CLOSED_WON'\` (preserving targets with zero won deals via \`LEFT JOIN\`).
Compute:
- \`target_amount\`: \`ROUND(t.target_amount, 2)\`
- \`actual_amount\`: \`ROUND(COALESCE(SUM(d.amount), 0), 2)\`
- \`variance_amount\`: \`ROUND(COALESCE(SUM(d.amount), 0) - t.target_amount, 2)\`
- \`attainment_pct\`: \`COALESCE(ROUND(100.0 * COALESCE(SUM(d.amount), 0) / NULLIF(t.target_amount, 0), 2), 0.0)\`

Return exact columns: \`dept\`, \`quarter\`, \`target_amount\`, \`actual_amount\`, \`variance_amount\`, \`attainment_pct\`.
Order by \`quarter\` ascending, \`variance_amount\` descending, then \`dept\` ascending.`,
    orderMatters: true,
    hint: "Place d.stage = 'CLOSED_WON' in the LEFT JOIN ON clause so departments with no won deals still appear with 0 actual_amount.",
    solutionSql: `SELECT t.dept,
       t.quarter,
       ROUND(t.target_amount, 2) AS target_amount,
       ROUND(COALESCE(SUM(d.amount), 0), 2) AS actual_amount,
       ROUND(COALESCE(SUM(d.amount), 0) - t.target_amount, 2) AS variance_amount,
       COALESCE(
         ROUND(100.0 * COALESCE(SUM(d.amount), 0) / NULLIF(t.target_amount, 0), 2),
         0.0
       ) AS attainment_pct
FROM dept_targets t
LEFT JOIN deals d
  ON t.dept = d.dept
 AND t.quarter = d.quarter
 AND d.stage = 'CLOSED_WON'
GROUP BY t.dept, t.quarter, t.target_amount
ORDER BY t.quarter ASC, variance_amount DESC, t.dept ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'dept_targets',
            columns: [
              { name: 'dept', type: 'VARCHAR' },
              { name: 'quarter', type: 'VARCHAR' },
              { name: 'target_amount', type: 'DOUBLE' },
            ],
            rows: [
              ['Enterprise', '2025-Q1', 1000.0],
              ['SMB', '2025-Q1', 500.0],
              ['MidMarket', '2025-Q2', 800.0],
            ],
          },
          {
            name: 'deals',
            columns: [
              { name: 'deal_id', type: 'INT' },
              { name: 'dept', type: 'VARCHAR' },
              { name: 'quarter', type: 'VARCHAR' },
              { name: 'stage', type: 'VARCHAR' },
              { name: 'amount', type: 'DOUBLE' },
            ],
            rows: [
              [1, 'Enterprise', '2025-Q1', 'CLOSED_WON', 700.0],
              [2, 'Enterprise', '2025-Q1', 'CLOSED_WON', 450.0],
              [3, 'Enterprise', '2025-Q1', 'LOST', 500.0],
              [4, 'SMB', '2025-Q1', 'CLOSED_WON', 300.0],
              [5, 'MidMarket', '2025-Q2', 'OPEN', 900.0],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'dept_targets',
            columns: [
              { name: 'dept', type: 'VARCHAR' },
              { name: 'quarter', type: 'VARCHAR' },
              { name: 'target_amount', type: 'DOUBLE' },
            ],
            rows: [
              ['APAC', '2025-Q1', 0.0],
              ['EMEA', '2025-Q1', 200.0],
              ['AMER', '2025-Q1', 200.0],
            ],
          },
          {
            name: 'deals',
            columns: [
              { name: 'deal_id', type: 'INT' },
              { name: 'dept', type: 'VARCHAR' },
              { name: 'quarter', type: 'VARCHAR' },
              { name: 'stage', type: 'VARCHAR' },
              { name: 'amount', type: 'DOUBLE' },
            ],
            rows: [
              [10, 'APAC', '2025-Q1', 'CLOSED_WON', 50.0],
              [11, 'EMEA', '2025-Q1', 'CLOSED_WON', null],
              [12, 'EMEA', '2025-Q1', 'CLOSED_WON', 150.0],
              [13, 'AMER', '2025-Q1', 'CLOSED_WON', 150.0],
            ],
          },
        ],
      },
    ],
  },

  // 16. Medium 6
  {
    id: 'sql-ag4-cohort-7day-activation',
    title: 'Monthly Signup Cohort 7-Day Activation',
    difficulty: 'Medium',
    category: 'Aggregations & Group By',
    topic: 'Monthly Cohorts & Activation Window',
    description: `Product growth tracks how many users in each monthly signup cohort complete a \`'CORE_ACTION'\` within 7 days of signing up.

Using \`users\` and \`activity\`, define:
- \`cohort_month\`: \`STRFTIME(u.signup_date, '%Y-%m')\`
- A user is **activated** if they have at least one row in \`activity\` with \`event_type = 'CORE_ACTION'\` and \`activity_date BETWEEN u.signup_date AND u.signup_date + INTERVAL '7 days'\`.

Aggregate by \`cohort_month\` and compute:
- \`cohort_size\`: number of users in the cohort
- \`activated_users\`: number of activated users in the cohort
- \`activation_rate_pct\`: \`COALESCE(ROUND(100.0 * activated_users / NULLIF(cohort_size, 0), 2), 0.0)\`

Return exact columns: \`cohort_month\`, \`cohort_size\`, \`activated_users\`, \`activation_rate_pct\`.
Order by \`cohort_month\` ascending.`,
    orderMatters: true,
    hint: 'Compute a per-user MAX(CASE WHEN ...) activation flag first (or COUNT(DISTINCT ...) in the join) so multiple actions by one user count once.',
    solutionSql: `WITH user_activation AS (
  SELECT u.user_id,
         STRFTIME(u.signup_date, '%Y-%m') AS cohort_month,
         MAX(
           CASE
             WHEN a.event_type = 'CORE_ACTION'
              AND a.activity_date BETWEEN u.signup_date AND u.signup_date + INTERVAL '7 days'
             THEN 1 ELSE 0
           END
         ) AS is_activated
  FROM users u
  LEFT JOIN activity a ON u.user_id = a.user_id
  GROUP BY u.user_id, STRFTIME(u.signup_date, '%Y-%m')
)
SELECT cohort_month,
       COUNT(*) AS cohort_size,
       SUM(is_activated) AS activated_users,
       COALESCE(ROUND(100.0 * SUM(is_activated) / NULLIF(COUNT(*), 0), 2), 0.0) AS activation_rate_pct
FROM user_activation
GROUP BY cohort_month
ORDER BY cohort_month ASC`,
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
              [1, '2025-01-01'],
              [2, '2025-01-10'],
              [3, '2025-01-20'],
              [4, '2025-02-01'],
              [5, '2025-02-05'],
            ],
          },
          {
            name: 'activity',
            columns: [
              { name: 'user_id', type: 'INT' },
              { name: 'activity_date', type: 'DATE' },
              { name: 'event_type', type: 'VARCHAR' },
            ],
            rows: [
              [1, '2025-01-01', 'CORE_ACTION'],
              [1, '2025-01-03', 'CORE_ACTION'],
              [2, '2025-01-17', 'CORE_ACTION'],
              [3, '2025-01-28', 'CORE_ACTION'],
              [4, '2025-02-02', 'LOGIN'],
              [5, '2025-02-06', 'CORE_ACTION'],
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
              [10, '2025-03-10'],
              [11, '2025-03-15'],
              [12, '2025-04-01'],
            ],
          },
          {
            name: 'activity',
            columns: [
              { name: 'user_id', type: 'INT' },
              { name: 'activity_date', type: 'DATE' },
              { name: 'event_type', type: 'VARCHAR' },
            ],
            rows: [
              [10, '2025-03-09', 'CORE_ACTION'],
              [10, '2025-03-18', 'CORE_ACTION'],
              [11, '2025-03-17', null],
            ],
          },
        ],
      },
    ],
  },

  // 17. Medium 7
  {
    id: 'sql-ag4-warehouse-dispatch-dispersion',
    title: 'Warehouse Dispatch Latency & Express Breach Rate',
    difficulty: 'Medium',
    category: 'Aggregations & Group By',
    topic: 'STDDEV_POP & Conditional Breach Rate',
    description: `Fulfillment engineering monitors average speed, consistency, and express SLA breaches (> 24 hours) per warehouse.

From \`dispatches\`, exclude rows where \`hours_to_ship IS NULL\`. Group by \`warehouse\` and compute:
- \`dispatch_count\`: \`COUNT(*)\`
- \`avg_hours\`: \`ROUND(AVG(hours_to_ship), 2)\`
- \`stddev_hours\`: \`COALESCE(ROUND(STDDEV_POP(hours_to_ship), 2), 0.0)\`
- \`express_breach_pct\`: percentage of express dispatches (\`is_express = TRUE\`) with \`hours_to_ship > 24\`, using \`COALESCE(ROUND(100.0 * ... / NULLIF(..., 0), 2), 0.0)\`

Return exact columns: \`warehouse\`, \`dispatch_count\`, \`avg_hours\`, \`stddev_hours\`, \`express_breach_pct\`.
Order by \`avg_hours\` ascending, then \`warehouse\` ascending.`,
    orderMatters: true,
    hint: 'Use STDDEV_POP(hours_to_ship) for population standard deviation and guard express_breach_pct with NULLIF on the express count.',
    solutionSql: `SELECT warehouse,
       COUNT(*) AS dispatch_count,
       ROUND(AVG(hours_to_ship), 2) AS avg_hours,
       COALESCE(ROUND(STDDEV_POP(hours_to_ship), 2), 0.0) AS stddev_hours,
       COALESCE(
         ROUND(
           100.0 * SUM(CASE WHEN is_express = TRUE AND hours_to_ship > 24 THEN 1 ELSE 0 END)
           / NULLIF(SUM(CASE WHEN is_express = TRUE THEN 1 ELSE 0 END), 0),
           2
         ),
         0.0
       ) AS express_breach_pct
FROM dispatches
WHERE hours_to_ship IS NOT NULL
GROUP BY warehouse
ORDER BY avg_hours ASC, warehouse ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'dispatches',
            columns: [
              { name: 'dispatch_id', type: 'INT' },
              { name: 'warehouse', type: 'VARCHAR' },
              { name: 'hours_to_ship', type: 'DOUBLE' },
              { name: 'is_express', type: 'BOOLEAN' },
            ],
            rows: [
              [1, 'WH-1', 12.0, true],
              [2, 'WH-1', 30.0, true],
              [3, 'WH-1', 18.0, false],
              [4, 'WH-2', 20.0, true],
              [5, 'WH-2', 24.0, true],
              [6, 'WH-3', 36.0, false],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'dispatches',
            columns: [
              { name: 'dispatch_id', type: 'INT' },
              { name: 'warehouse', type: 'VARCHAR' },
              { name: 'hours_to_ship', type: 'DOUBLE' },
              { name: 'is_express', type: 'BOOLEAN' },
            ],
            rows: [
              [10, 'WH-A', 15.0, false],
              [11, 'WH-B', 15.0, null],
              [12, 'WH-B', null, true],
              [13, 'WH-C', 24.0, true],
              [14, 'WH-C', 25.0, true],
            ],
          },
        ],
      },
    ],
  },

  // 18. Medium 8
  {
    id: 'sql-ag4-net-expansion-segments-having',
    title: 'Segments With Positive Net Expansion',
    difficulty: 'Medium',
    category: 'Aggregations & Group By',
    topic: 'Filtered Conditional HAVING',
    description: `SaaS leadership checks which customer segments expand faster than they contract or churn.

From \`mrr_changes\`, group by \`segment\`. Keep only segments with **at least 2** distinct accounts (\`COUNT(DISTINCT account_id) >= 2\`) where total \`'EXPANSION'\` MRR strictly exceeds the absolute total of \`'CONTRACTION'\` and \`'CHURN'\` MRR (\`mrr_delta\` is negative for contraction/churn).
Compute:
- \`account_count\`: \`COUNT(DISTINCT account_id)\`
- \`expansion_mrr\`: \`ROUND(SUM(CASE WHEN change_type = 'EXPANSION' THEN COALESCE(mrr_delta, 0) ELSE 0 END), 2)\`
- \`churn_contraction_mrr\`: \`ROUND(ABS(SUM(CASE WHEN change_type IN ('CONTRACTION', 'CHURN') THEN COALESCE(mrr_delta, 0) ELSE 0 END)), 2)\`
- \`net_expansion_delta\`: \`ROUND(expansion_mrr - churn_contraction_mrr, 2)\`

Return exact columns: \`segment\`, \`account_count\`, \`expansion_mrr\`, \`churn_contraction_mrr\`, \`net_expansion_delta\`.
Order by \`net_expansion_delta\` descending, then \`segment\` ascending.`,
    orderMatters: true,
    hint: 'Compute conditional sums for EXPANSION vs CONTRACTION/CHURN in a CTE or repeat them in HAVING to keep segments with positive net expansion.',
    solutionSql: `WITH seg AS (
  SELECT segment,
         COUNT(DISTINCT account_id) AS account_count,
         ROUND(SUM(CASE WHEN change_type = 'EXPANSION' THEN COALESCE(mrr_delta, 0) ELSE 0 END), 2) AS expansion_mrr,
         ROUND(ABS(SUM(CASE WHEN change_type IN ('CONTRACTION', 'CHURN') THEN COALESCE(mrr_delta, 0) ELSE 0 END)), 2) AS churn_contraction_mrr
  FROM mrr_changes
  GROUP BY segment
)
SELECT segment,
       account_count,
       expansion_mrr,
       churn_contraction_mrr,
       ROUND(expansion_mrr - churn_contraction_mrr, 2) AS net_expansion_delta
FROM seg
WHERE account_count >= 2
  AND expansion_mrr > churn_contraction_mrr
ORDER BY net_expansion_delta DESC, segment ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'mrr_changes',
            columns: [
              { name: 'event_id', type: 'INT' },
              { name: 'account_id', type: 'INT' },
              { name: 'segment', type: 'VARCHAR' },
              { name: 'change_type', type: 'VARCHAR' },
              { name: 'mrr_delta', type: 'DOUBLE' },
            ],
            rows: [
              [1, 10, 'Enterprise', 'EXPANSION', 500.0],
              [2, 11, 'Enterprise', 'CONTRACTION', -150.0],
              [3, 12, 'MidMarket', 'EXPANSION', 300.0],
              [4, 13, 'MidMarket', 'CHURN', -100.0],
              [5, 14, 'SMB', 'EXPANSION', 100.0],
              [6, 15, 'SMB', 'CHURN', -250.0],
              [7, 16, 'Startup', 'EXPANSION', 400.0],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'mrr_changes',
            columns: [
              { name: 'event_id', type: 'INT' },
              { name: 'account_id', type: 'INT' },
              { name: 'segment', type: 'VARCHAR' },
              { name: 'change_type', type: 'VARCHAR' },
              { name: 'mrr_delta', type: 'DOUBLE' },
            ],
            rows: [
              [10, 20, 'TierA', 'EXPANSION', 200.0],
              [11, 21, 'TierA', 'CHURN', -100.0],
              [12, 22, 'TierB', 'EXPANSION', 100.0],
              [13, 23, 'TierB', 'NEW', 500.0],
              [14, 24, 'TierC', 'EXPANSION', 100.0],
              [15, 25, 'TierC', 'CONTRACTION', -100.0],
              [16, 26, 'TierD', 'EXPANSION', null],
            ],
          },
        ],
      },
    ],
  },

  // 19. Medium 9
  {
    id: 'sql-ag4-email-delivery-open-ctor',
    title: 'Email Template Delivery, Open, and CTOR Funnel',
    difficulty: 'Medium',
    category: 'Aggregations & Group By',
    topic: 'Multi-Stage Funnel Rates',
    description: `Lifecycle marketing measures email engagement across templates.

From \`email_sends\`, treat \`bounced = TRUE\` as bounced (and \`FALSE\` or \`NULL\` as delivered). An open counts only if delivered and \`opened = TRUE\`; a click counts only if delivered, \`opened = TRUE\`, and \`clicked = TRUE\`.
Group by \`template_id\` and compute:
- \`sent_count\`: \`COUNT(*)\`
- \`delivered_count\`: count of delivered sends
- \`open_rate_pct\`: \`COALESCE(ROUND(100.0 * valid_opens / NULLIF(delivered_count, 0), 2), 0.0)\`
- \`ctor_pct\` (click-to-open rate): \`COALESCE(ROUND(100.0 * valid_clicks / NULLIF(valid_opens, 0), 2), 0.0)\`

Return exact columns: \`template_id\`, \`sent_count\`, \`delivered_count\`, \`open_rate_pct\`, \`ctor_pct\`.
Order by \`ctor_pct\` descending, \`open_rate_pct\` descending, then \`template_id\` ascending.`,
    orderMatters: true,
    hint: 'Use COALESCE(bounced, FALSE) = FALSE for delivered checks and enforce opened = TRUE before counting clicks.',
    solutionSql: `SELECT template_id,
       COUNT(*) AS sent_count,
       SUM(CASE WHEN COALESCE(bounced, FALSE) = FALSE THEN 1 ELSE 0 END) AS delivered_count,
       COALESCE(
         ROUND(
           100.0 * SUM(CASE WHEN COALESCE(bounced, FALSE) = FALSE AND opened = TRUE THEN 1 ELSE 0 END)
           / NULLIF(SUM(CASE WHEN COALESCE(bounced, FALSE) = FALSE THEN 1 ELSE 0 END), 0),
           2
         ),
         0.0
       ) AS open_rate_pct,
       COALESCE(
         ROUND(
           100.0 * SUM(CASE WHEN COALESCE(bounced, FALSE) = FALSE AND opened = TRUE AND clicked = TRUE THEN 1 ELSE 0 END)
           / NULLIF(SUM(CASE WHEN COALESCE(bounced, FALSE) = FALSE AND opened = TRUE THEN 1 ELSE 0 END), 0),
           2
         ),
         0.0
       ) AS ctor_pct
FROM email_sends
GROUP BY template_id
ORDER BY ctor_pct DESC, open_rate_pct DESC, template_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'email_sends',
            columns: [
              { name: 'send_id', type: 'INT' },
              { name: 'template_id', type: 'VARCHAR' },
              { name: 'bounced', type: 'BOOLEAN' },
              { name: 'opened', type: 'BOOLEAN' },
              { name: 'clicked', type: 'BOOLEAN' },
            ],
            rows: [
              [1, 'WELCOME_V1', false, true, true],
              [2, 'WELCOME_V1', false, true, false],
              [3, 'WELCOME_V1', true, false, false],
              [4, 'PROMO_APR', false, true, true],
              [5, 'PROMO_APR', false, false, false],
              [6, 'DIGEST_WK', false, false, false],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'email_sends',
            columns: [
              { name: 'send_id', type: 'INT' },
              { name: 'template_id', type: 'VARCHAR' },
              { name: 'bounced', type: 'BOOLEAN' },
              { name: 'opened', type: 'BOOLEAN' },
              { name: 'clicked', type: 'BOOLEAN' },
            ],
            rows: [
              [10, 'ALL_BOUNCE', true, true, true],
              [11, 'ZERO_OPEN', null, false, true],
              [12, 'GOOD_B', false, true, false],
              [13, 'GOOD_A', false, true, false],
            ],
          },
        ],
      },
    ],
  },

  // 20. Medium 10
  {
    id: 'sql-ag4-store-category-share',
    title: 'Category Revenue Share Within Each Store',
    difficulty: 'Medium',
    category: 'Aggregations & Group By',
    topic: 'Multi-Grain Store & Category Share',
    description: `Retail operations wants to see each category's net revenue and percentage share of its store's total sales.

From \`pos_sales\`, group by \`store_id\` and \`category\` to compute \`category_revenue\` (\`ROUND(COALESCE(SUM(net_amount), 0), 2)\`).
Compute \`store_share_pct\` as each category's percentage of its \`store_id\` total net revenue: \`COALESCE(ROUND(100.0 * category_revenue / NULLIF(store_total, 0), 2), 0.0)\`.

Return exact columns: \`store_id\`, \`category\`, \`category_revenue\`, \`store_share_pct\`.
Order by \`store_id\` ascending, \`category_revenue\` descending, then \`category\` ascending.`,
    orderMatters: true,
    hint: 'Aggregate to (store_id, category) first, join or aggregate store totals, and divide by NULLIF(store_total, 0).',
    solutionSql: `WITH cat_rev AS (
  SELECT store_id,
         category,
         COALESCE(SUM(net_amount), 0) AS raw_cat_rev
  FROM pos_sales
  GROUP BY store_id, category
),
store_rev AS (
  SELECT store_id,
         SUM(raw_cat_rev) AS raw_store_rev
  FROM cat_rev
  GROUP BY store_id
)
SELECT c.store_id,
       c.category,
       ROUND(c.raw_cat_rev, 2) AS category_revenue,
       COALESCE(ROUND(100.0 * c.raw_cat_rev / NULLIF(s.raw_store_rev, 0), 2), 0.0) AS store_share_pct
FROM cat_rev c
INNER JOIN store_rev s ON c.store_id = s.store_id
ORDER BY c.store_id ASC, category_revenue DESC, c.category ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'pos_sales',
            columns: [
              { name: 'txn_id', type: 'INT' },
              { name: 'store_id', type: 'VARCHAR' },
              { name: 'category', type: 'VARCHAR' },
              { name: 'net_amount', type: 'DOUBLE' },
            ],
            rows: [
              [1, 'S01', 'Produce', 150.0],
              [2, 'S01', 'Produce', 50.0],
              [3, 'S01', 'Bakery', 100.0],
              [4, 'S01', 'Dairy', 100.0],
              [5, 'S02', 'Bakery', 300.0],
              [6, 'S02', 'Produce', 100.0],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'pos_sales',
            columns: [
              { name: 'txn_id', type: 'INT' },
              { name: 'store_id', type: 'VARCHAR' },
              { name: 'category', type: 'VARCHAR' },
              { name: 'net_amount', type: 'DOUBLE' },
            ],
            rows: [
              [10, 'S03', 'Produce', 100.0],
              [11, 'S03', 'Bakery', -100.0],
              [12, 'S04', 'Dairy', null],
              [13, 'S05', 'Bakery', 50.0],
              [14, 'S05', 'Audio', 50.0],
            ],
          },
        ],
      },
    ],
  },

  // 21. Medium 11
  {
    id: 'sql-ag4-regional-basket-size',
    title: 'Order Basket Size & Multi-Item Rate by Region',
    difficulty: 'Medium',
    category: 'Aggregations & Group By',
    topic: 'Pre-Aggregated Order Grain + Regional Rollup',
    description: `E-commerce ops analyzes basket depth on \`'COMPLETED'\` orders across regions.

Join \`orders\` (where \`status = 'COMPLETED'\`) with \`order_items\` via \`LEFT JOIN\` on \`order_id\`.
First compute per-order totals:
- \`total_units\`: \`COALESCE(SUM(COALESCE(oi.qty, 0)), 0)\`
- \`order_total\`: \`COALESCE(SUM(COALESCE(oi.qty, 0) * COALESCE(oi.unit_price, 0)), 0)\`

Then aggregate by \`region\` and return:
- \`order_count\`: \`COUNT(*)\`
- \`multi_item_orders\`: count of completed orders with \`total_units >= 2\`
- \`avg_units_per_order\`: \`ROUND(AVG(total_units), 2)\`
- \`avg_order_value\`: \`ROUND(AVG(order_total), 2)\`

Return exact columns: \`region\`, \`order_count\`, \`multi_item_orders\`, \`avg_units_per_order\`, \`avg_order_value\`.
Order by \`avg_order_value\` descending, then \`region\` ascending.`,
    orderMatters: true,
    hint: 'Aggregate order_items to order_id in a CTE (using LEFT JOIN from completed orders), then average those order-level totals by region.',
    solutionSql: `WITH order_totals AS (
  SELECT o.order_id,
         o.region,
         COALESCE(SUM(COALESCE(oi.qty, 0)), 0) AS total_units,
         COALESCE(SUM(COALESCE(oi.qty, 0) * COALESCE(oi.unit_price, 0)), 0) AS order_total
  FROM orders o
  LEFT JOIN order_items oi ON o.order_id = oi.order_id
  WHERE o.status = 'COMPLETED'
  GROUP BY o.order_id, o.region
)
SELECT region,
       COUNT(*) AS order_count,
       SUM(CASE WHEN total_units >= 2 THEN 1 ELSE 0 END) AS multi_item_orders,
       ROUND(AVG(total_units), 2) AS avg_units_per_order,
       ROUND(AVG(order_total), 2) AS avg_order_value
FROM order_totals
GROUP BY region
ORDER BY avg_order_value DESC, region ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'orders',
            columns: [
              { name: 'order_id', type: 'INT' },
              { name: 'region', type: 'VARCHAR' },
              { name: 'status', type: 'VARCHAR' },
            ],
            rows: [
              [1, 'NA', 'COMPLETED'],
              [2, 'NA', 'COMPLETED'],
              [3, 'EU', 'COMPLETED'],
              [4, 'EU', 'CANCELLED'],
            ],
          },
          {
            name: 'order_items',
            columns: [
              { name: 'order_id', type: 'INT' },
              { name: 'sku', type: 'VARCHAR' },
              { name: 'qty', type: 'INT' },
              { name: 'unit_price', type: 'DOUBLE' },
            ],
            rows: [
              [1, 'A', 2, 50.0],
              [1, 'B', 1, 20.0],
              [2, 'A', 1, 50.0],
              [3, 'C', 3, 40.0],
              [4, 'D', 10, 99.0],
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
              { name: 'region', type: 'VARCHAR' },
              { name: 'status', type: 'VARCHAR' },
            ],
            rows: [
              [10, 'APAC', 'COMPLETED'],
              [11, 'APAC', 'COMPLETED'],
              [12, 'LATAM', 'COMPLETED'],
              [13, 'EMEA', 'COMPLETED'],
            ],
          },
          {
            name: 'order_items',
            columns: [
              { name: 'order_id', type: 'INT' },
              { name: 'sku', type: 'VARCHAR' },
              { name: 'qty', type: 'INT' },
              { name: 'unit_price', type: 'DOUBLE' },
            ],
            rows: [
              [10, 'X', 2, 30.0],
              [12, 'Y', null, 50.0],
              [13, 'Z', 1, 30.0],
            ],
          },
        ],
      },
    ],
  },

  // 22. Hard 1
  {
    id: 'sql-ag4-rollup-region-category-ledger',
    title: 'Settled Revenue ROLLUP by Region & Category',
    difficulty: 'Hard',
    category: 'Aggregations & Group By',
    topic: 'GROUP BY ROLLUP & GROUPING()',
    description: `Finance wants a single hierarchical report of \`'SETTLED'\` transactions showing category detail rows, region subtotals, and a grand total.

From \`sales_ledger\`, keep **only** rows where \`status = 'SETTLED'\` and \`amount IS NOT NULL\`.
Use \`GROUP BY ROLLUP (region, category)\` and \`GROUPING()\` to return:
- \`row_level\`: \`'GRAND_TOTAL'\` when \`GROUPING(region) = 1\`, \`'REGION_SUBTOTAL'\` when \`GROUPING(region) = 0 AND GROUPING(category) = 1\`, else \`'DETAIL'\`
- \`region\`: \`'ALL_REGIONS'\` when \`GROUPING(region) = 1\`, else \`COALESCE(region, 'UNKNOWN')\`
- \`category\`: \`'ALL_CATEGORIES'\` when \`GROUPING(category) = 1\`, else \`COALESCE(category, 'UNKNOWN')\`
- \`order_count\`: \`COUNT(*)\`
- \`total_revenue\`: \`ROUND(SUM(amount), 2)\`
- \`avg_order_value\`: \`ROUND(AVG(amount), 2)\`

Return exact columns: \`row_level\`, \`region\`, \`category\`, \`order_count\`, \`total_revenue\`, \`avg_order_value\`.
Order by \`GROUPING(region)\` ascending, \`region\` ascending, \`GROUPING(category)\` ascending, \`total_revenue\` descending, then \`category\` ascending.`,
    orderMatters: true,
    hint: 'Use GROUP BY ROLLUP (region, category) and inspect GROUPING(region) and GROUPING(category) in CASE expressions and ORDER BY.',
    solutionSql: `SELECT CASE
         WHEN GROUPING(region) = 1 THEN 'GRAND_TOTAL'
         WHEN GROUPING(category) = 1 THEN 'REGION_SUBTOTAL'
         ELSE 'DETAIL'
       END AS row_level,
       CASE WHEN GROUPING(region) = 1 THEN 'ALL_REGIONS' ELSE COALESCE(region, 'UNKNOWN') END AS region,
       CASE WHEN GROUPING(category) = 1 THEN 'ALL_CATEGORIES' ELSE COALESCE(category, 'UNKNOWN') END AS category,
       COUNT(*) AS order_count,
       ROUND(SUM(amount), 2) AS total_revenue,
       ROUND(AVG(amount), 2) AS avg_order_value
FROM sales_ledger
WHERE status = 'SETTLED'
  AND amount IS NOT NULL
GROUP BY ROLLUP (region, category)
ORDER BY GROUPING(region) ASC,
         region ASC,
         GROUPING(category) ASC,
         total_revenue DESC,
         category ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'sales_ledger',
            columns: [
              { name: 'sale_id', type: 'INT' },
              { name: 'region', type: 'VARCHAR' },
              { name: 'category', type: 'VARCHAR' },
              { name: 'status', type: 'VARCHAR' },
              { name: 'amount', type: 'DOUBLE' },
            ],
            rows: [
              [1, 'East', 'Cloud', 'SETTLED', 300.0],
              [2, 'East', 'Cloud', 'SETTLED', 100.0],
              [3, 'East', 'Support', 'SETTLED', 150.0],
              [4, 'West', 'Cloud', 'SETTLED', 500.0],
              [5, 'West', 'Support', 'PENDING', 900.0],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'sales_ledger',
            columns: [
              { name: 'sale_id', type: 'INT' },
              { name: 'region', type: 'VARCHAR' },
              { name: 'category', type: 'VARCHAR' },
              { name: 'status', type: 'VARCHAR' },
              { name: 'amount', type: 'DOUBLE' },
            ],
            rows: [
              [10, 'North', 'Hardware', 'SETTLED', 200.0],
              [11, 'North', 'Addons', 'SETTLED', 200.0],
              [12, 'North', null, 'SETTLED', 50.0],
              [13, 'South', 'Hardware', 'SETTLED', null],
            ],
          },
        ],
      },
    ],
  },

  // 23. Hard 2
  {
    id: 'sql-ag4-grouping-sets-sub-cube',
    title: 'Multi-Grain Subscription Summary via GROUPING SETS',
    difficulty: 'Hard',
    category: 'Aggregations & Group By',
    topic: 'GROUPING SETS Multi-Grain Summary',
    description: `Revenue strategy requests a multi-grain summary of \`subscriptions\` across three aggregation levels in one query: \`(channel, plan_tier)\`, \`(channel)\`, and \`()\`.

Use \`GROUPING SETS ((channel, plan_tier), (channel), ())\` and \`GROUPING()\` to distinguish rolled-up dimensions from legitimate \`NULL\` values:
- \`grain\`: \`'CHANNEL_TIER'\` when both \`GROUPING(channel) = 0\` and \`GROUPING(plan_tier) = 0\`, \`'CHANNEL_TOTAL'\` when \`GROUPING(channel) = 0\` and \`GROUPING(plan_tier) = 1\`, else \`'OVERALL'\`
- \`channel\`: \`'ALL'\` when \`GROUPING(channel) = 1\`, else \`COALESCE(channel, 'UNKNOWN')\`
- \`plan_tier\`: \`'ALL'\` when \`GROUPING(plan_tier) = 1\`, else \`COALESCE(plan_tier, 'UNKNOWN')\`
- \`sub_count\`: \`COUNT(*)\`
- \`total_mrr\`: \`ROUND(COALESCE(SUM(mrr), 0), 2)\`
- \`weighted_arpu_per_seat\`: \`COALESCE(ROUND(COALESCE(SUM(mrr), 0) / NULLIF(SUM(seats), 0), 2), 0.0)\`

Return exact columns: \`grain\`, \`channel\`, \`plan_tier\`, \`sub_count\`, \`total_mrr\`, \`weighted_arpu_per_seat\`.
Order by \`GROUPING(channel)\` ascending, \`GROUPING(plan_tier)\` ascending, \`channel\` ascending, then \`plan_tier\` ascending.`,
    orderMatters: true,
    hint: 'Use GROUPING SETS ((channel, plan_tier), (channel), ()) and check GROUPING(channel) / GROUPING(plan_tier) before applying COALESCE.',
    solutionSql: `SELECT CASE
         WHEN GROUPING(channel) = 0 AND GROUPING(plan_tier) = 0 THEN 'CHANNEL_TIER'
         WHEN GROUPING(channel) = 0 AND GROUPING(plan_tier) = 1 THEN 'CHANNEL_TOTAL'
         ELSE 'OVERALL'
       END AS grain,
       CASE WHEN GROUPING(channel) = 1 THEN 'ALL' ELSE COALESCE(channel, 'UNKNOWN') END AS channel,
       CASE WHEN GROUPING(plan_tier) = 1 THEN 'ALL' ELSE COALESCE(plan_tier, 'UNKNOWN') END AS plan_tier,
       COUNT(*) AS sub_count,
       ROUND(COALESCE(SUM(mrr), 0), 2) AS total_mrr,
       COALESCE(ROUND(COALESCE(SUM(mrr), 0) / NULLIF(SUM(seats), 0), 2), 0.0) AS weighted_arpu_per_seat
FROM subscriptions
GROUP BY GROUPING SETS ((channel, plan_tier), (channel), ())
ORDER BY GROUPING(channel) ASC,
         GROUPING(plan_tier) ASC,
         channel ASC,
         plan_tier ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'subscriptions',
            columns: [
              { name: 'sub_id', type: 'INT' },
              { name: 'channel', type: 'VARCHAR' },
              { name: 'plan_tier', type: 'VARCHAR' },
              { name: 'seats', type: 'INT' },
              { name: 'mrr', type: 'DOUBLE' },
            ],
            rows: [
              [1, 'SelfServe', 'Pro', 5, 100.0],
              [2, 'SelfServe', 'Team', 10, 300.0],
              [3, 'Sales', 'Enterprise', 50, 2000.0],
              [4, 'Sales', 'Team', 20, 500.0],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'subscriptions',
            columns: [
              { name: 'sub_id', type: 'INT' },
              { name: 'channel', type: 'VARCHAR' },
              { name: 'plan_tier', type: 'VARCHAR' },
              { name: 'seats', type: 'INT' },
              { name: 'mrr', type: 'DOUBLE' },
            ],
            rows: [
              [10, null, 'Free', 0, 0.0],
              [11, 'Partner', 'Pro', 0, 120.0],
              [12, 'Partner', null, 4, null],
              [13, 'Direct', 'Pro', 2, 80.0],
            ],
          },
        ],
      },
    ],
  },

  // 24. Hard 3
  {
    id: 'sql-ag4-monthly-cohort-ltv-retention',
    title: 'Monthly Cohort M0–M2 Revenue & Retention',
    difficulty: 'Hard',
    category: 'Aggregations & Group By',
    topic: 'Monthly Cohorts & Multi-Horizon Retention',
    description: `Finance & retention teams evaluate early monetization and M0-to-M2 repeat purchasing for monthly customer cohorts.

Using \`customers\` and \`orders\`:
- Define \`cohort_month\` as \`STRFTIME(c.signup_date, '%Y-%m')\`.
- Count **only** orders where \`o.status = 'PAID'\` and \`o.order_date >= c.signup_date\`.
- Define \`month_offset\` as \`DATE_DIFF('month', DATE_TRUNC('month', c.signup_date), DATE_TRUNC('month', o.order_date))\`.

Aggregate by \`cohort_month\` and compute:
- \`cohort_customers\`: total customers signed up in that cohort
- \`m0_revenue\`: total qualifying revenue at \`month_offset = 0\`, \`ROUND(..., 2)\`
- \`m1_revenue\`: total qualifying revenue at \`month_offset = 1\`, \`ROUND(..., 2)\`
- \`m2_revenue\`: total qualifying revenue at \`month_offset = 2\`, \`ROUND(..., 2)\`
- \`m0_to_m2_retention_pct\`: percentage of customers who placed a qualifying order in M0 (\`month_offset = 0\`) who **also** placed a qualifying order in M2 (\`month_offset = 2\`), using \`COALESCE(ROUND(100.0 * ... / NULLIF(..., 0), 2), 0.0)\`

Return exact columns: \`cohort_month\`, \`cohort_customers\`, \`m0_revenue\`, \`m1_revenue\`, \`m2_revenue\`, \`m0_to_m2_retention_pct\`.
Order by \`cohort_month\` ascending.`,
    orderMatters: true,
    hint: 'Aggregate per-customer M0/M1/M2 revenue and M0/M2 activity flags in a CTE first, then summarize by cohort_month.',
    solutionSql: `WITH customer_cohort AS (
  SELECT c.customer_id,
         STRFTIME(c.signup_date, '%Y-%m') AS cohort_month,
         SUM(
           CASE
             WHEN o.order_id IS NOT NULL
              AND DATE_DIFF('month', DATE_TRUNC('month', c.signup_date), DATE_TRUNC('month', o.order_date)) = 0
             THEN COALESCE(o.amount, 0) ELSE 0
           END
         ) AS m0_rev,
         SUM(
           CASE
             WHEN o.order_id IS NOT NULL
              AND DATE_DIFF('month', DATE_TRUNC('month', c.signup_date), DATE_TRUNC('month', o.order_date)) = 1
             THEN COALESCE(o.amount, 0) ELSE 0
           END
         ) AS m1_rev,
         SUM(
           CASE
             WHEN o.order_id IS NOT NULL
              AND DATE_DIFF('month', DATE_TRUNC('month', c.signup_date), DATE_TRUNC('month', o.order_date)) = 2
             THEN COALESCE(o.amount, 0) ELSE 0
           END
         ) AS m2_rev,
         MAX(
           CASE
             WHEN o.order_id IS NOT NULL
              AND DATE_DIFF('month', DATE_TRUNC('month', c.signup_date), DATE_TRUNC('month', o.order_date)) = 0
             THEN 1 ELSE 0
           END
         ) AS bought_m0,
         MAX(
           CASE
             WHEN o.order_id IS NOT NULL
              AND DATE_DIFF('month', DATE_TRUNC('month', c.signup_date), DATE_TRUNC('month', o.order_date)) = 2
             THEN 1 ELSE 0
           END
         ) AS bought_m2
  FROM customers c
  LEFT JOIN orders o
    ON c.customer_id = o.customer_id
   AND o.status = 'PAID'
   AND o.order_date >= c.signup_date
  GROUP BY c.customer_id, STRFTIME(c.signup_date, '%Y-%m')
)
SELECT cohort_month,
       COUNT(*) AS cohort_customers,
       ROUND(SUM(m0_rev), 2) AS m0_revenue,
       ROUND(SUM(m1_rev), 2) AS m1_revenue,
       ROUND(SUM(m2_rev), 2) AS m2_revenue,
       COALESCE(
         ROUND(
           100.0 * SUM(CASE WHEN bought_m0 = 1 AND bought_m2 = 1 THEN 1 ELSE 0 END)
           / NULLIF(SUM(bought_m0), 0),
           2
         ),
         0.0
       ) AS m0_to_m2_retention_pct
FROM customer_cohort
GROUP BY cohort_month
ORDER BY cohort_month ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'customers',
            columns: [
              { name: 'customer_id', type: 'INT' },
              { name: 'signup_date', type: 'DATE' },
            ],
            rows: [
              [1, '2025-01-05'],
              [2, '2025-01-18'],
              [3, '2025-02-02'],
              [4, '2025-02-15'],
            ],
          },
          {
            name: 'orders',
            columns: [
              { name: 'order_id', type: 'INT' },
              { name: 'customer_id', type: 'INT' },
              { name: 'order_date', type: 'DATE' },
              { name: 'status', type: 'VARCHAR' },
              { name: 'amount', type: 'DOUBLE' },
            ],
            rows: [
              [101, 1, '2025-01-10', 'PAID', 100.0],
              [102, 1, '2025-02-04', 'PAID', 50.0],
              [103, 1, '2025-03-08', 'PAID', 75.0],
              [104, 2, '2025-01-20', 'PAID', 40.0],
              [105, 2, '2025-03-10', 'REFUNDED', 90.0],
              [106, 3, '2025-02-10', 'PAID', 120.0],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'customers',
            columns: [
              { name: 'customer_id', type: 'INT' },
              { name: 'signup_date', type: 'DATE' },
            ],
            rows: [
              [10, '2025-04-05'],
              [11, '2025-04-12'],
              [12, '2025-05-01'],
            ],
          },
          {
            name: 'orders',
            columns: [
              { name: 'order_id', type: 'INT' },
              { name: 'customer_id', type: 'INT' },
              { name: 'order_date', type: 'DATE' },
              { name: 'status', type: 'VARCHAR' },
              { name: 'amount', type: 'DOUBLE' },
            ],
            rows: [
              [201, 10, '2025-04-01', 'PAID', 200.0],
              [202, 10, '2025-06-05', 'PAID', 60.0],
              [203, 11, '2025-05-20', 'PAID', null],
              [204, 12, '2025-05-01', 'PAID', 30.0],
            ],
          },
        ],
      },
    ],
  },

  // 25. Hard 4
  {
    id: 'sql-ag4-service-error-unweighted-weighted',
    title: 'Domain Error Rate: Unweighted, Weighted & Dispersion',
    difficulty: 'Hard',
    category: 'Aggregations & Group By',
    topic: 'Unweighted vs Weighted Error Rate & STDDEV',
    description: `Reliability engineering compares service-level unweighted average error rates against request-weighted domain error rates to see whether low-traffic services skew averages.

Using \`services\` and \`daily_metrics\`:
1. First aggregate to the service grain (\`services LEFT JOIN daily_metrics\`):
   - \`svc_requests = COALESCE(SUM(COALESCE(requests, 0)), 0)\`
   - \`svc_errors = COALESCE(SUM(COALESCE(errors, 0)), 0)\`
   - \`svc_error_pct = 100.0 * svc_errors / NULLIF(svc_requests, 0)\` (services with 0 requests have \`NULL\` error rate and are skipped by \`AVG\` and \`STDDEV_POP\`, while still counted in \`service_count\`).
2. Then group by \`domain\` and compute:
   - \`service_count\`: \`COUNT(*)\`
   - \`total_requests\`: \`SUM(svc_requests)\`
   - \`unweighted_avg_error_pct\`: \`COALESCE(ROUND(AVG(svc_error_pct), 2), 0.0)\`
   - \`weighted_avg_error_pct\`: \`COALESCE(ROUND(100.0 * SUM(svc_errors) / NULLIF(SUM(svc_requests), 0), 2), 0.0)\`
   - \`error_rate_stddev_pct\`: \`COALESCE(ROUND(STDDEV_POP(svc_error_pct), 2), 0.0)\`

Return exact columns: \`domain\`, \`service_count\`, \`total_requests\`, \`unweighted_avg_error_pct\`, \`weighted_avg_error_pct\`, \`error_rate_stddev_pct\`.
Order by \`weighted_avg_error_pct\` descending, then \`domain\` ascending.`,
    orderMatters: true,
    hint: 'Aggregate daily_metrics per service in a CTE (keeping services with 0 requests via LEFT JOIN), then compute AVG, weighted ratio, and STDDEV_POP by domain.',
    solutionSql: `WITH svc_stats AS (
  SELECT s.service_id,
         s.domain,
         COALESCE(SUM(COALESCE(m.requests, 0)), 0) AS svc_requests,
         COALESCE(SUM(COALESCE(m.errors, 0)), 0) AS svc_errors,
         100.0 * COALESCE(SUM(COALESCE(m.errors, 0)), 0)
           / NULLIF(COALESCE(SUM(COALESCE(m.requests, 0)), 0), 0) AS svc_error_pct
  FROM services s
  LEFT JOIN daily_metrics m ON s.service_id = m.service_id
  GROUP BY s.service_id, s.domain
)
SELECT domain,
       COUNT(*) AS service_count,
       SUM(svc_requests) AS total_requests,
       COALESCE(ROUND(AVG(svc_error_pct), 2), 0.0) AS unweighted_avg_error_pct,
       COALESCE(ROUND(100.0 * SUM(svc_errors) / NULLIF(SUM(svc_requests), 0), 2), 0.0) AS weighted_avg_error_pct,
       COALESCE(ROUND(STDDEV_POP(svc_error_pct), 2), 0.0) AS error_rate_stddev_pct
FROM svc_stats
GROUP BY domain
ORDER BY weighted_avg_error_pct DESC, domain ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'services',
            columns: [
              { name: 'service_id', type: 'INT' },
              { name: 'domain', type: 'VARCHAR' },
              { name: 'service_name', type: 'VARCHAR' },
            ],
            rows: [
              [1, 'Payments', 'ledger-api'],
              [2, 'Payments', 'payout-worker'],
              [3, 'Search', 'query-api'],
              [4, 'Search', 'indexer'],
            ],
          },
          {
            name: 'daily_metrics',
            columns: [
              { name: 'service_id', type: 'INT' },
              { name: 'metric_date', type: 'DATE' },
              { name: 'requests', type: 'INT' },
              { name: 'errors', type: 'INT' },
            ],
            rows: [
              [1, '2025-05-01', 1000, 10],
              [1, '2025-05-02', 1000, 10],
              [2, '2025-05-01', 10, 5],
              [3, '2025-05-01', 500, 5],
              [4, '2025-05-01', 500, 15],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'services',
            columns: [
              { name: 'service_id', type: 'INT' },
              { name: 'domain', type: 'VARCHAR' },
              { name: 'service_name', type: 'VARCHAR' },
            ],
            rows: [
              [10, 'Auth', 'sso-proxy'],
              [11, 'Auth', 'token-mint'],
              [12, 'Idle', 'legacy-sync'],
              [13, 'Billing', 'invoice-gen'],
              [14, 'Billing', 'tax-calc'],
            ],
          },
          {
            name: 'daily_metrics',
            columns: [
              { name: 'service_id', type: 'INT' },
              { name: 'metric_date', type: 'DATE' },
              { name: 'requests', type: 'INT' },
              { name: 'errors', type: 'INT' },
            ],
            rows: [
              [10, '2025-05-01', 100, 2],
              [12, '2025-05-01', 0, 0],
              [13, '2025-05-01', 200, 4],
              [14, '2025-05-01', 100, null],
            ],
          },
        ],
      },
    ],
  },
];
