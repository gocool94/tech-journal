export const SQL_PROBLEMS = [
  // =========================================================================
  // Easy (4): sql-adv-01 .. sql-adv-04
  // =========================================================================
  {
    id: 'sql-adv-star-schema-slice',
    title: 'Star Schema Revenue Slice by Region and Category',
    difficulty: 'Easy',
    category: 'Advanced Analytics & Warehousing',
    topic: 'Star Schema & Dimensional Modeling',
    description: `Given star-schema tables \`fact_sales\` (\`sale_id\`, \`product_id\`, \`store_id\`, \`sale_date\`, \`qty\`, \`revenue\`, \`status\`), \`dim_product\` (\`product_id\`, \`category\`), and \`dim_store\` (\`store_id\`, \`region\`), compute a dimensional slice for \`status = 'completed'\` sales in calendar year \`2025\`.

Only return \`(region, category)\` combinations that have at least one matching completed \`2025\` sale.

Return:
- \`region\`
- \`category\`
- \`order_count\`
- \`units_sold\`
- \`total_revenue\` (\`ROUND(..., 2)\`)
- \`avg_unit_price\` (\`ROUND(SUM(revenue) * 1.0 / NULLIF(SUM(qty), 0), 2)\`)

Order by \`region ASC, category ASC\`.`,
    orderMatters: true,
    hint: 'Join fact_sales to dim_product and dim_store, filter completed 2025 rows, then GROUP BY region and category with NULLIF for avg_unit_price.',
    solutionSql: `SELECT
  s.region,
  p.category,
  COUNT(*) AS order_count,
  SUM(f.qty) AS units_sold,
  ROUND(SUM(f.revenue), 2) AS total_revenue,
  ROUND(SUM(f.revenue) * 1.0 / NULLIF(SUM(f.qty), 0), 2) AS avg_unit_price
FROM fact_sales f
JOIN dim_product p ON f.product_id = p.product_id
JOIN dim_store s ON f.store_id = s.store_id
WHERE f.status = 'completed'
  AND EXTRACT(YEAR FROM f.sale_date) = 2025
GROUP BY s.region, p.category
ORDER BY s.region ASC, p.category ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'dim_product',
            columns: [
              { name: 'product_id', type: 'INT' },
              { name: 'category', type: 'VARCHAR' },
            ],
            rows: [
              [1, 'Electronics'],
              [2, 'Electronics'],
              [3, 'Home'],
              [4, 'Apparel'],
            ],
          },
          {
            name: 'dim_store',
            columns: [
              { name: 'store_id', type: 'INT' },
              { name: 'region', type: 'VARCHAR' },
            ],
            rows: [
              [10, 'East'],
              [20, 'West'],
            ],
          },
          {
            name: 'fact_sales',
            columns: [
              { name: 'sale_id', type: 'INT' },
              { name: 'product_id', type: 'INT' },
              { name: 'store_id', type: 'INT' },
              { name: 'sale_date', type: 'DATE' },
              { name: 'qty', type: 'INT' },
              { name: 'revenue', type: 'DOUBLE' },
              { name: 'status', type: 'VARCHAR' },
            ],
            rows: [
              [101, 1, 10, '2025-01-15', 2, 300.0, 'completed'],
              [102, 2, 10, '2025-02-10', 1, 120.5, 'completed'],
              [103, 3, 10, '2025-03-01', 3, 90.0, 'completed'],
              [104, 1, 20, '2025-03-12', 4, 580.0, 'completed'],
              [105, 4, 20, '2025-04-05', 2, 75.0, 'refunded'],
              [106, 3, 20, '2024-12-28', 5, 150.0, 'completed'],
              [107, 4, 20, '2025-05-20', 5, 162.5, 'completed'],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Zero Qty',
        tables: [
          {
            name: 'dim_product',
            columns: [
              { name: 'product_id', type: 'INT' },
              { name: 'category', type: 'VARCHAR' },
            ],
            rows: [
              [1, 'Books'],
              [2, 'Digital'],
            ],
          },
          {
            name: 'dim_store',
            columns: [
              { name: 'store_id', type: 'INT' },
              { name: 'region', type: 'VARCHAR' },
            ],
            rows: [
              [10, 'North'],
              [20, 'South'],
            ],
          },
          {
            name: 'fact_sales',
            columns: [
              { name: 'sale_id', type: 'INT' },
              { name: 'product_id', type: 'INT' },
              { name: 'store_id', type: 'INT' },
              { name: 'sale_date', type: 'DATE' },
              { name: 'qty', type: 'INT' },
              { name: 'revenue', type: 'DOUBLE' },
              { name: 'status', type: 'VARCHAR' },
            ],
            rows: [
              [201, 2, 10, '2025-01-01', 0, 29.99, 'completed'],
              [202, 1, 10, '2025-06-15', 3, 45.0, 'completed'],
              [203, 1, 20, '2025-07-01', 1, 15.0, 'cancelled'],
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'sql-adv-marketplace-take-rate',
    title: 'Marketplace Gross Volume and Take Rate by Seller',
    difficulty: 'Easy',
    category: 'Advanced Analytics & Warehousing',
    topic: 'Marketplace Metrics',
    description: `Given \`sellers\` (\`seller_id\`, \`seller_name\`) and \`marketplace_orders\` (\`order_id\`, \`seller_id\`, \`gmv\`, \`platform_fee\`, \`status\`), compute each seller's completed gross merchandise volume and take rate.

Only include orders with \`status = 'completed'\` when summing GMV and fees, while keeping every seller from \`sellers\` in the output.

Return:
- \`seller_id\`
- \`seller_name\`
- \`completed_orders\` (\`0\` if none)
- \`total_gmv\` (\`ROUND(..., 2)\`, \`0.0\` if none)
- \`total_fees\` (\`ROUND(..., 2)\`, \`0.0\` if none)
- \`take_rate_pct\` (\`ROUND(100.0 * total_fees / NULLIF(total_gmv, 0), 2)\`, \`NULL\` if \`total_gmv = 0\`)

Order by \`total_gmv DESC, seller_id ASC\`.`,
    orderMatters: true,
    hint: 'LEFT JOIN sellers to completed marketplace_orders, COALESCE totals to 0.0, and guard take_rate_pct with NULLIF(..., 0).',
    solutionSql: `SELECT
  s.seller_id,
  s.seller_name,
  COUNT(o.order_id) AS completed_orders,
  ROUND(COALESCE(SUM(o.gmv), 0.0), 2) AS total_gmv,
  ROUND(COALESCE(SUM(o.platform_fee), 0.0), 2) AS total_fees,
  ROUND(100.0 * COALESCE(SUM(o.platform_fee), 0.0) / NULLIF(COALESCE(SUM(o.gmv), 0.0), 0), 2) AS take_rate_pct
FROM sellers s
LEFT JOIN marketplace_orders o
  ON s.seller_id = o.seller_id
 AND o.status = 'completed'
GROUP BY s.seller_id, s.seller_name
ORDER BY total_gmv DESC, s.seller_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'sellers',
            columns: [
              { name: 'seller_id', type: 'INT' },
              { name: 'seller_name', type: 'VARCHAR' },
            ],
            rows: [
              [1, 'Acme Gear'],
              [2, 'Bloom Crafts'],
              [3, 'Core Tech'],
              [4, 'Delta Goods'],
            ],
          },
          {
            name: 'marketplace_orders',
            columns: [
              { name: 'order_id', type: 'INT' },
              { name: 'seller_id', type: 'INT' },
              { name: 'gmv', type: 'DOUBLE' },
              { name: 'platform_fee', type: 'DOUBLE' },
              { name: 'status', type: 'VARCHAR' },
            ],
            rows: [
              [1001, 1, 200.0, 24.0, 'completed'],
              [1002, 1, 150.0, 18.0, 'completed'],
              [1003, 2, 350.0, 52.5, 'completed'],
              [1004, 2, 100.0, 15.0, 'refunded'],
              [1005, 3, 120.0, 14.4, 'completed'],
              [1006, 4, 80.0, 12.0, 'cancelled'],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'sellers',
            columns: [
              { name: 'seller_id', type: 'INT' },
              { name: 'seller_name', type: 'VARCHAR' },
            ],
            rows: [
              [10, 'Zero Fee Store'],
              [20, 'Zero GMV Store'],
              [30, 'Tie Store A'],
              [40, 'Tie Store B'],
            ],
          },
          {
            name: 'marketplace_orders',
            columns: [
              { name: 'order_id', type: 'INT' },
              { name: 'seller_id', type: 'INT' },
              { name: 'gmv', type: 'DOUBLE' },
              { name: 'platform_fee', type: 'DOUBLE' },
              { name: 'status', type: 'VARCHAR' },
            ],
            rows: [
              [2001, 10, 100.0, 0.0, 'completed'],
              [2002, 20, 0.0, 0.0, 'completed'],
              [2003, 30, 250.0, 25.0, 'completed'],
              [2004, 40, 250.0, 30.0, 'completed'],
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'sql-adv-inventory-stockout-days',
    title: 'Inventory Days of Supply and Stockout Risk',
    difficulty: 'Easy',
    category: 'Advanced Analytics & Warehousing',
    topic: 'Inventory & Supply Chain',
    description: `Given \`sku_inventory\` (\`sku_id\`, \`sku_name\`, \`on_hand_qty\`) and \`sku_sales_30d\` (\`sku_id\`, \`units_sold_30d\`), calculate each SKU's 30-day average daily burn rate, remaining days of supply, and stockout risk tier.

Definitions:
- \`avg_daily_units\`: \`ROUND(COALESCE(units_sold_30d, 0) / 30.0, 2)\`
- \`days_of_supply\`: \`ROUND(on_hand_qty / NULLIF(COALESCE(units_sold_30d, 0) / 30.0, 0), 2)\` (\`NULL\` when 30-day sales are \`0\` or missing)
- \`stockout_risk\`:
  - \`'NO_DEMAND'\` if \`COALESCE(units_sold_30d, 0) = 0\`
  - \`'CRITICAL'\` if \`days_of_supply < 7\`
  - \`'WARNING'\` if \`days_of_supply >= 7 AND days_of_supply < 14\`
  - \`'HEALTHY'\` otherwise

Return \`sku_id\`, \`sku_name\`, \`on_hand_qty\`, \`avg_daily_units\`, \`days_of_supply\`, \`stockout_risk\`.
Order by \`days_of_supply ASC NULLS LAST, sku_id ASC\`.`,
    orderMatters: true,
    hint: 'LEFT JOIN sku_inventory with sku_sales_30d, compute daily burn using / 30.0, guard division with NULLIF, and classify tiers with CASE.',
    solutionSql: `WITH base AS (
  SELECT
    i.sku_id,
    i.sku_name,
    i.on_hand_qty,
    COALESCE(s.units_sold_30d, 0) AS units_30d,
    COALESCE(s.units_sold_30d, 0) / 30.0 AS raw_daily
  FROM sku_inventory i
  LEFT JOIN sku_sales_30d s ON i.sku_id = s.sku_id
)
SELECT
  sku_id,
  sku_name,
  on_hand_qty,
  ROUND(raw_daily, 2) AS avg_daily_units,
  ROUND(on_hand_qty / NULLIF(raw_daily, 0), 2) AS days_of_supply,
  CASE
    WHEN units_30d = 0 THEN 'NO_DEMAND'
    WHEN on_hand_qty / raw_daily < 7 THEN 'CRITICAL'
    WHEN on_hand_qty / raw_daily < 14 THEN 'WARNING'
    ELSE 'HEALTHY'
  END AS stockout_risk
FROM base
ORDER BY days_of_supply ASC NULLS LAST, sku_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'sku_inventory',
            columns: [
              { name: 'sku_id', type: 'INT' },
              { name: 'sku_name', type: 'VARCHAR' },
              { name: 'on_hand_qty', type: 'INT' },
            ],
            rows: [
              [1, 'USB-C Cable', 20],
              [2, 'Laptop Stand', 60],
              [3, 'Webcam HD', 180],
              [4, 'Desk Mat', 50],
              [5, 'Monitor Arm', 0],
              [6, 'Mouse Pad', 90],
            ],
          },
          {
            name: 'sku_sales_30d',
            columns: [
              { name: 'sku_id', type: 'INT' },
              { name: 'units_sold_30d', type: 'INT' },
            ],
            rows: [
              [1, 150],
              [2, 180],
              [3, 120],
              [4, 0],
              [5, 60],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'sku_inventory',
            columns: [
              { name: 'sku_id', type: 'INT' },
              { name: 'sku_name', type: 'VARCHAR' },
              { name: 'on_hand_qty', type: 'INT' },
            ],
            rows: [
              [10, 'Boundary 7d', 70],
              [20, 'Boundary 14d', 140],
              [30, 'Tie Supply A', 30],
              [40, 'Tie Supply B', 60],
              [50, 'No Sales Row', 15],
            ],
          },
          {
            name: 'sku_sales_30d',
            columns: [
              { name: 'sku_id', type: 'INT' },
              { name: 'units_sold_30d', type: 'INT' },
            ],
            rows: [
              [10, 300],
              [20, 300],
              [30, 150],
              [40, 300],
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'sql-adv-funnel-stage-counts',
    title: 'E-Commerce Funnel Counts and Conversion by Campaign',
    difficulty: 'Easy',
    category: 'Advanced Analytics & Warehousing',
    topic: 'Funnel Analysis',
    description: `Given \`funnel_events\` (\`event_id\`, \`user_id\`, \`campaign\`, \`stage\`) where \`stage\` is one of \`'view'\`, \`'cart'\`, \`'checkout'\`, \`'purchase'\`, summarize distinct user counts at each funnel stage per \`campaign\`.

Return:
- \`campaign\`
- \`view_users\`
- \`cart_users\`
- \`checkout_users\`
- \`purchase_users\`
- \`view_to_purchase_pct\` (\`ROUND(100.0 * purchase_users / NULLIF(view_users, 0), 2)\`)

Order by \`campaign ASC\`.`,
    orderMatters: true,
    hint: 'Use conditional COUNT(DISTINCT CASE WHEN stage = ... THEN user_id END) grouped by campaign.',
    solutionSql: `SELECT
  campaign,
  COUNT(DISTINCT CASE WHEN stage = 'view' THEN user_id END) AS view_users,
  COUNT(DISTINCT CASE WHEN stage = 'cart' THEN user_id END) AS cart_users,
  COUNT(DISTINCT CASE WHEN stage = 'checkout' THEN user_id END) AS checkout_users,
  COUNT(DISTINCT CASE WHEN stage = 'purchase' THEN user_id END) AS purchase_users,
  ROUND(
    100.0 * COUNT(DISTINCT CASE WHEN stage = 'purchase' THEN user_id END)
    / NULLIF(COUNT(DISTINCT CASE WHEN stage = 'view' THEN user_id END), 0),
    2
  ) AS view_to_purchase_pct
FROM funnel_events
GROUP BY campaign
ORDER BY campaign ASC`,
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
            ],
            rows: [
              [1, 101, 'search', 'view'],
              [2, 101, 'search', 'cart'],
              [3, 101, 'search', 'checkout'],
              [4, 101, 'search', 'purchase'],
              [5, 102, 'search', 'view'],
              [6, 102, 'search', 'view'],
              [7, 103, 'search', 'view'],
              [8, 103, 'search', 'cart'],
              [9, 201, 'social', 'view'],
              [10, 202, 'social', 'view'],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Zero Views',
        tables: [
          {
            name: 'funnel_events',
            columns: [
              { name: 'event_id', type: 'INT' },
              { name: 'user_id', type: 'INT' },
              { name: 'campaign', type: 'VARCHAR' },
              { name: 'stage', type: 'VARCHAR' },
            ],
            rows: [
              [11, 301, 'direct_checkout', 'purchase'],
              [12, 302, 'email', 'view'],
              [13, 302, 'email', 'cart'],
              [14, 302, 'email', 'purchase'],
              [15, 303, 'email', 'view'],
              [16, 304, 'email', 'view'],
            ],
          },
        ],
      },
    ],
  },

  // =========================================================================
  // Medium (12): sql-adv-05 .. sql-adv-16
  // =========================================================================
  {
    id: 'sql-adv-funnel-step-dropoff',
    title: 'Sequential E-Commerce Funnel Step Conversion Rates',
    difficulty: 'Medium',
    category: 'Advanced Analytics & Warehousing',
    topic: 'Funnel Analysis',
    description: `Given \`session_events\` (\`session_id\`, \`step_name\`, \`event_ts\`), evaluate a strict 4-step e-commerce funnel:
1. \`'landing'\`
2. \`'product'\`
3. \`'cart'\`
4. \`'purchase'\`

A session reaches step \`k\` in the funnel only if it reached step \`1..k-1\` earlier in time (specifically, each step's earliest qualifying timestamp is \`>=\` the previous qualifying step's timestamp, and for step 1 it is simply the session's earliest \`'landing'\` timestamp).

Return all 4 steps in order, even if \`sessions_reached = 0\`:
- \`step_order\` (\`1\` to \`4\`)
- \`step_name\`
- \`sessions_reached\`
- \`step_conversion_pct\` (\`100.0\` for step 1 if \`sessions_reached > 0\`, otherwise \`ROUND(100.0 * sessions_reached / NULLIF(prev_sessions, 0), 2)\`)
- \`overall_conversion_pct\` (\`ROUND(100.0 * sessions_reached / NULLIF(step1_sessions, 0), 2)\`)

Order by \`step_order ASC\`.`,
    orderMatters: true,
    hint: 'Find MIN(event_ts) per session for landing, then propagate valid timestamps sequentially for product, cart, and purchase before aggregating against a 4-step reference CTE.',
    solutionSql: `WITH steps AS (
  SELECT 1 AS step_order, 'landing' AS step_name
  UNION ALL SELECT 2, 'product'
  UNION ALL SELECT 3, 'cart'
  UNION ALL SELECT 4, 'purchase'
),
s1 AS (
  SELECT session_id, MIN(event_ts) AS t1
  FROM session_events
  WHERE step_name = 'landing'
  GROUP BY session_id
),
s2 AS (
  SELECT s1.session_id, MIN(e.event_ts) AS t2
  FROM s1
  JOIN session_events e
    ON e.session_id = s1.session_id
   AND e.step_name = 'product'
   AND e.event_ts >= s1.t1
  GROUP BY s1.session_id
),
s3 AS (
  SELECT s2.session_id, MIN(e.event_ts) AS t3
  FROM s2
  JOIN session_events e
    ON e.session_id = s2.session_id
   AND e.step_name = 'cart'
   AND e.event_ts >= s2.t2
  GROUP BY s2.session_id
),
s4 AS (
  SELECT s3.session_id, MIN(e.event_ts) AS t4
  FROM s3
  JOIN session_events e
    ON e.session_id = s3.session_id
   AND e.step_name = 'purchase'
   AND e.event_ts >= s3.t3
  GROUP BY s3.session_id
),
counts AS (
  SELECT 1 AS step_order, COUNT(*) AS sessions_reached FROM s1
  UNION ALL SELECT 2, COUNT(*) FROM s2
  UNION ALL SELECT 3, COUNT(*) FROM s3
  UNION ALL SELECT 4, COUNT(*) FROM s4
),
with_lags AS (
  SELECT
    st.step_order,
    st.step_name,
    c.sessions_reached,
    LAG(c.sessions_reached) OVER (ORDER BY st.step_order) AS prev_sessions,
    FIRST_VALUE(c.sessions_reached) OVER (ORDER BY st.step_order) AS step1_sessions
  FROM steps st
  JOIN counts c ON st.step_order = c.step_order
)
SELECT
  step_order,
  step_name,
  sessions_reached,
  CASE
    WHEN step_order = 1 THEN CASE WHEN sessions_reached > 0 THEN 100.0 ELSE NULL END
    ELSE ROUND(100.0 * sessions_reached / NULLIF(prev_sessions, 0), 2)
  END AS step_conversion_pct,
  ROUND(100.0 * sessions_reached / NULLIF(step1_sessions, 0), 2) AS overall_conversion_pct
FROM with_lags
ORDER BY step_order ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'session_events',
            columns: [
              { name: 'session_id', type: 'VARCHAR' },
              { name: 'step_name', type: 'VARCHAR' },
              { name: 'event_ts', type: 'TIMESTAMP' },
            ],
            rows: [
              ['s1', 'landing', '2025-02-01 10:00:00'],
              ['s1', 'product', '2025-02-01 10:02:00'],
              ['s1', 'cart', '2025-02-01 10:05:00'],
              ['s1', 'purchase', '2025-02-01 10:08:00'],
              ['s2', 'landing', '2025-02-01 11:00:00'],
              ['s2', 'product', '2025-02-01 11:03:00'],
              ['s3', 'landing', '2025-02-01 12:00:00'],
              ['s4', 'product', '2025-02-01 13:00:00'],
              ['s4', 'cart', '2025-02-01 13:02:00'],
              ['s4', 'landing', '2025-02-01 13:05:00'],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Empty Steps',
        tables: [
          {
            name: 'session_events',
            columns: [
              { name: 'session_id', type: 'VARCHAR' },
              { name: 'step_name', type: 'VARCHAR' },
              { name: 'event_ts', type: 'TIMESTAMP' },
            ],
            rows: [
              ['e1', 'landing', '2025-02-02 09:00:00'],
              ['e2', 'cart', '2025-02-02 09:05:00'],
              ['e2', 'purchase', '2025-02-02 09:10:00'],
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'sql-adv-first-touch-attribution',
    title: 'First-Touch Marketing Attribution Revenue',
    difficulty: 'Medium',
    category: 'Advanced Analytics & Warehousing',
    topic: 'Marketing Attribution',
    description: `Given \`touchpoints\` (\`touch_id\`, \`user_id\`, \`channel\`, \`touch_ts\`) and \`conversions\` (\`conversion_id\`, \`user_id\`, \`conversion_ts\`, \`revenue\`), assign 100% of each conversion's revenue to that user's **first** touchpoint occurring at or before \`conversion_ts\` (break timestamp ties by smallest \`touch_id\`).

Include every distinct \`channel\` present in \`touchpoints\`, even if it receives \`0\` attributed conversions. Conversions with no prior touchpoint are excluded from channel totals.

Return:
- \`channel\`
- \`attributed_conversions\`
- \`attributed_revenue\` (\`ROUND(..., 2)\`, \`0.0\` if none)
- \`revenue_share_pct\` (\`ROUND(100.0 * attributed_revenue / NULLIF(SUM(attributed_revenue) OVER (), 0), 2)\`, \`NULL\` if total attributed revenue is \`0\`)

Order by \`attributed_revenue DESC, channel ASC\`.`,
    orderMatters: true,
    hint: 'Rank eligible touchpoints (touch_ts <= conversion_ts) per conversion_id using ROW_NUMBER() OVER (PARTITION BY conversion_id ORDER BY touch_ts ASC, touch_id ASC), then LEFT JOIN onto distinct channels.',
    solutionSql: `WITH channels AS (
  SELECT DISTINCT channel FROM touchpoints
),
ranked_touches AS (
  SELECT
    c.conversion_id,
    c.revenue,
    t.channel,
    ROW_NUMBER() OVER (
      PARTITION BY c.conversion_id
      ORDER BY t.touch_ts ASC, t.touch_id ASC
    ) AS rn
  FROM conversions c
  JOIN touchpoints t
    ON c.user_id = t.user_id
   AND t.touch_ts <= c.conversion_ts
),
channel_agg AS (
  SELECT
    ch.channel,
    COUNT(rt.conversion_id) AS attributed_conversions,
    ROUND(COALESCE(SUM(rt.revenue), 0.0), 2) AS attributed_revenue
  FROM channels ch
  LEFT JOIN ranked_touches rt
    ON ch.channel = rt.channel
   AND rt.rn = 1
  GROUP BY ch.channel
)
SELECT
  channel,
  attributed_conversions,
  attributed_revenue,
  ROUND(100.0 * attributed_revenue / NULLIF(SUM(attributed_revenue) OVER (), 0), 2) AS revenue_share_pct
FROM channel_agg
ORDER BY attributed_revenue DESC, channel ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'touchpoints',
            columns: [
              { name: 'touch_id', type: 'INT' },
              { name: 'user_id', type: 'INT' },
              { name: 'channel', type: 'VARCHAR' },
              { name: 'touch_ts', type: 'TIMESTAMP' },
            ],
            rows: [
              [1, 10, 'organic', '2025-01-01 09:00:00'],
              [2, 10, 'paid_search', '2025-01-03 10:00:00'],
              [3, 20, 'social', '2025-01-02 08:00:00'],
              [4, 20, 'email', '2025-01-05 12:00:00'],
              [5, 30, 'email', '2025-01-04 14:00:00'],
              [6, 40, 'affiliate', '2025-01-06 09:00:00'],
            ],
          },
          {
            name: 'conversions',
            columns: [
              { name: 'conversion_id', type: 'INT' },
              { name: 'user_id', type: 'INT' },
              { name: 'conversion_ts', type: 'TIMESTAMP' },
              { name: 'revenue', type: 'DOUBLE' },
            ],
            rows: [
              [101, 10, '2025-01-04 15:00:00', 120.0],
              [102, 20, '2025-01-06 09:00:00', 80.0],
              [103, 30, '2025-01-05 10:00:00', 50.0],
              [104, 50, '2025-01-07 10:00:00', 200.0],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'touchpoints',
            columns: [
              { name: 'touch_id', type: 'INT' },
              { name: 'user_id', type: 'INT' },
              { name: 'channel', type: 'VARCHAR' },
              { name: 'touch_ts', type: 'TIMESTAMP' },
            ],
            rows: [
              [10, 1, 'display', '2025-02-01 10:00:00'],
              [11, 1, 'paid_social', '2025-02-01 10:00:00'],
              [12, 2, 'organic', '2025-02-05 12:00:00'],
            ],
          },
          {
            name: 'conversions',
            columns: [
              { name: 'conversion_id', type: 'INT' },
              { name: 'user_id', type: 'INT' },
              { name: 'conversion_ts', type: 'TIMESTAMP' },
              { name: 'revenue', type: 'DOUBLE' },
            ],
            rows: [
              [201, 1, '2025-02-01 10:00:00', 100.0],
              [202, 2, '2025-02-04 12:00:00', 75.0],
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'sql-adv-last-touch-attribution',
    title: 'Last-Touch Non-Direct Attribution (30-Day Window)',
    difficulty: 'Medium',
    category: 'Advanced Analytics & Warehousing',
    topic: 'Marketing Attribution',
    description: `Given \`touchpoints\` (\`touch_id\`, \`user_id\`, \`channel\`, \`touch_ts\`) and \`orders\` (\`order_id\`, \`user_id\`, \`order_ts\`, \`order_amount\`), attribute each order using the **Last-Touch Non-Direct** rule within a 30-day lookback window (\`touch_ts <= order_ts AND touch_ts >= order_ts - INTERVAL '30 days'\`):

1. If the user has any non-\`'direct'\` touchpoint in the window, attribute the order to the latest non-\`'direct'\` touchpoint (tie-break \`touch_ts DESC, touch_id DESC\`).
2. Otherwise, if the user has a \`'direct'\` touchpoint in the window, attribute it to \`'direct'\`.
3. Otherwise, attribute it to \`'unattributed'\`.

Return:
- \`attributed_channel\`
- \`orders_count\`
- \`attributed_revenue\` (\`ROUND(..., 2)\`)

Order by \`attributed_revenue DESC, attributed_channel ASC\`.`,
    orderMatters: true,
    hint: 'Rank candidate touchpoints per order_id putting non-direct before direct, then touch_ts DESC, touch_id DESC; LEFT JOIN orders to the top-ranked touchpoint and COALESCE to unattributed.',
    solutionSql: `WITH ranked AS (
  SELECT
    o.order_id,
    t.channel,
    ROW_NUMBER() OVER (
      PARTITION BY o.order_id
      ORDER BY
        CASE WHEN t.channel <> 'direct' THEN 0 ELSE 1 END ASC,
        t.touch_ts DESC,
        t.touch_id DESC
    ) AS rn
  FROM orders o
  JOIN touchpoints t
    ON o.user_id = t.user_id
   AND t.touch_ts <= o.order_ts
   AND t.touch_ts >= o.order_ts - INTERVAL '30 days'
)
SELECT
  COALESCE(r.channel, 'unattributed') AS attributed_channel,
  COUNT(*) AS orders_count,
  ROUND(SUM(o.order_amount), 2) AS attributed_revenue
FROM orders o
LEFT JOIN ranked r
  ON o.order_id = r.order_id
 AND r.rn = 1
GROUP BY COALESCE(r.channel, 'unattributed')
ORDER BY attributed_revenue DESC, attributed_channel ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'touchpoints',
            columns: [
              { name: 'touch_id', type: 'INT' },
              { name: 'user_id', type: 'INT' },
              { name: 'channel', type: 'VARCHAR' },
              { name: 'touch_ts', type: 'TIMESTAMP' },
            ],
            rows: [
              [1, 1, 'paid_search', '2025-03-01 10:00:00'],
              [2, 1, 'direct', '2025-03-10 12:00:00'],
              [3, 2, 'direct', '2025-03-05 09:00:00'],
              [4, 3, 'email', '2025-01-15 08:00:00'],
              [5, 4, 'social', '2025-03-02 14:00:00'],
              [6, 4, 'referral', '2025-03-08 16:00:00'],
            ],
          },
          {
            name: 'orders',
            columns: [
              { name: 'order_id', type: 'INT' },
              { name: 'user_id', type: 'INT' },
              { name: 'order_ts', type: 'TIMESTAMP' },
              { name: 'order_amount', type: 'DOUBLE' },
            ],
            rows: [
              [101, 1, '2025-03-11 09:00:00', 120.0],
              [102, 2, '2025-03-12 10:00:00', 80.0],
              [103, 3, '2025-03-15 11:00:00', 65.0],
              [104, 4, '2025-03-10 18:00:00', 210.0],
              [105, 5, '2025-03-16 12:00:00', 40.0],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'touchpoints',
            columns: [
              { name: 'touch_id', type: 'INT' },
              { name: 'user_id', type: 'INT' },
              { name: 'channel', type: 'VARCHAR' },
              { name: 'touch_ts', type: 'TIMESTAMP' },
            ],
            rows: [
              [10, 9, 'email', '2025-04-01 10:00:00'],
              [11, 9, 'paid_search', '2025-04-01 10:00:00'],
              [12, 8, 'organic', '2025-02-28 00:00:00'],
            ],
          },
          {
            name: 'orders',
            columns: [
              { name: 'order_id', type: 'INT' },
              { name: 'user_id', type: 'INT' },
              { name: 'order_ts', type: 'TIMESTAMP' },
              { name: 'order_amount', type: 'DOUBLE' },
            ],
            rows: [
              [201, 9, '2025-04-01 10:00:00', 150.0],
              [202, 8, '2025-04-01 00:00:00', 50.0],
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'sql-adv-rfm-ntile-scoring',
    title: 'RFM Customer Scoring with NTILE',
    difficulty: 'Medium',
    category: 'Advanced Analytics & Warehousing',
    topic: 'RFM Segmentation',
    description: `Given \`orders\` (\`order_id\`, \`customer_id\`, \`order_date\`, \`amount\`), compute RFM metrics and quartile scores (` + '`NTILE(4)`' + `) per customer as of snapshot date \`2025-04-01\`, considering only orders with \`order_date <= DATE '2025-04-01'\`.

Metrics per customer:
- \`recency_days\`: \`DATE '2025-04-01' - MAX(order_date)\`
- \`frequency\`: \`COUNT(*)\`
- \`monetary\`: \`ROUND(SUM(amount), 2)\`

Quartile scores (\`1\` = worst, \`4\` = best):
- \`r_score\`: \`NTILE(4) OVER (ORDER BY recency_days DESC, customer_id DESC)\` (most recent customers get \`4\`)
- \`f_score\`: \`NTILE(4) OVER (ORDER BY frequency ASC, customer_id ASC)\` (highest frequency gets \`4\`)
- \`m_score\`: \`NTILE(4) OVER (ORDER BY monetary ASC, customer_id ASC)\` (highest monetary gets \`4\`)
- \`rfm_score\`: \`r_score + f_score + m_score\`

Return \`customer_id\`, \`recency_days\`, \`frequency\`, \`monetary\`, \`r_score\`, \`f_score\`, \`m_score\`, \`rfm_score\`.
Order by \`rfm_score DESC, monetary DESC, customer_id ASC\`.`,
    orderMatters: true,
    hint: 'Aggregate recency_days, frequency, and monetary per customer first, then apply the three NTILE(4) window functions with the specified tie-breakers.',
    solutionSql: `WITH rfm_raw AS (
  SELECT
    customer_id,
    CAST(DATE '2025-04-01' - MAX(order_date) AS INT) AS recency_days,
    COUNT(*) AS frequency,
    ROUND(SUM(amount), 2) AS monetary
  FROM orders
  WHERE order_date <= DATE '2025-04-01'
  GROUP BY customer_id
),
scored AS (
  SELECT
    customer_id,
    recency_days,
    frequency,
    monetary,
    NTILE(4) OVER (ORDER BY recency_days DESC, customer_id DESC) AS r_score,
    NTILE(4) OVER (ORDER BY frequency ASC, customer_id ASC) AS f_score,
    NTILE(4) OVER (ORDER BY monetary ASC, customer_id ASC) AS m_score
  FROM rfm_raw
)
SELECT
  customer_id,
  recency_days,
  frequency,
  monetary,
  r_score,
  f_score,
  m_score,
  r_score + f_score + m_score AS rfm_score
FROM scored
ORDER BY rfm_score DESC, monetary DESC, customer_id ASC`,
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
              [1, 101, '2025-03-30', 250.0],
              [2, 101, '2025-03-15', 180.0],
              [3, 101, '2025-02-10', 120.0],
              [4, 102, '2025-03-25', 90.0],
              [5, 102, '2025-03-01', 110.0],
              [6, 103, '2025-01-15', 45.0],
              [7, 104, '2025-02-20', 300.0],
              [8, 105, '2025-03-28', 60.0],
              [9, 106, '2025-01-05', 25.0],
              [10, 107, '2025-04-05', 500.0],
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
              [11, 201, '2025-03-20', 100.0],
              [12, 202, '2025-03-20', 100.0],
              [13, 203, '2025-03-20', 100.0],
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'sql-adv-cohort-d1-d7-retention',
    title: 'Day-1 and Day-7 Signup Cohort Retention',
    difficulty: 'Medium',
    category: 'Advanced Analytics & Warehousing',
    topic: 'Cohort Retention',
    description: `Given \`users\` (\`user_id\`, \`signup_date\`) and \`user_activity\` (\`user_id\`, \`activity_date\`), compute Day-1 and Day-7 retention for each daily signup cohort.

A user in cohort \`signup_date\` is counted as:
- Day-1 retained if they have at least one row in \`user_activity\` on \`signup_date + INTERVAL '1 day'\`
- Day-7 retained if they have at least one row in \`user_activity\` on \`signup_date + INTERVAL '7 days'\`

Return:
- \`cohort_date\` (\`signup_date\`)
- \`cohort_size\`
- \`d1_retained\`
- \`d7_retained\`
- \`d1_retention_pct\` (\`ROUND(100.0 * d1_retained / NULLIF(cohort_size, 0), 2)\`)
- \`d7_retention_pct\` (\`ROUND(100.0 * d7_retained / NULLIF(cohort_size, 0), 2)\`)

Order by \`cohort_date ASC\`.`,
    orderMatters: true,
    hint: 'Deduplicate user_activity to distinct (user_id, activity_date), LEFT JOIN onto users at offsets +1 day and +7 days, then aggregate by signup_date.',
    solutionSql: `WITH distinct_act AS (
  SELECT DISTINCT user_id, activity_date
  FROM user_activity
)
SELECT
  u.signup_date AS cohort_date,
  COUNT(DISTINCT u.user_id) AS cohort_size,
  COUNT(DISTINCT d1.user_id) AS d1_retained,
  COUNT(DISTINCT d7.user_id) AS d7_retained,
  ROUND(100.0 * COUNT(DISTINCT d1.user_id) / NULLIF(COUNT(DISTINCT u.user_id), 0), 2) AS d1_retention_pct,
  ROUND(100.0 * COUNT(DISTINCT d7.user_id) / NULLIF(COUNT(DISTINCT u.user_id), 0), 2) AS d7_retention_pct
FROM users u
LEFT JOIN distinct_act d1
  ON u.user_id = d1.user_id
 AND d1.activity_date = u.signup_date + INTERVAL '1 day'
LEFT JOIN distinct_act d7
  ON u.user_id = d7.user_id
 AND d7.activity_date = u.signup_date + INTERVAL '7 days'
GROUP BY u.signup_date
ORDER BY cohort_date ASC`,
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
              [2, '2025-01-01'],
              [3, '2025-01-01'],
              [4, '2025-01-02'],
              [5, '2025-01-02'],
              [6, '2025-01-03'],
            ],
          },
          {
            name: 'user_activity',
            columns: [
              { name: 'user_id', type: 'INT' },
              { name: 'activity_date', type: 'DATE' },
            ],
            rows: [
              [1, '2025-01-02'],
              [1, '2025-01-02'],
              [1, '2025-01-08'],
              [2, '2025-01-02'],
              [3, '2025-01-05'],
              [4, '2025-01-09'],
              [6, '2025-01-04'],
              [6, '2025-01-10'],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Zero Retention',
        tables: [
          {
            name: 'users',
            columns: [
              { name: 'user_id', type: 'INT' },
              { name: 'signup_date', type: 'DATE' },
            ],
            rows: [
              [10, '2025-02-01'],
              [11, '2025-02-01'],
              [12, '2025-02-02'],
            ],
          },
          {
            name: 'user_activity',
            columns: [
              { name: 'user_id', type: 'INT' },
              { name: 'activity_date', type: 'DATE' },
            ],
            rows: [
              [10, '2025-02-01'],
              [11, '2025-02-04'],
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'sql-adv-rolling-7d-wau',
    title: 'Rolling 7-Day Active Users (WAU) and DAU/WAU Stickiness',
    difficulty: 'Medium',
    category: 'Advanced Analytics & Warehousing',
    topic: 'Rolling Active Users',
    description: `Given \`daily_events\` (\`user_id\`, \`event_date\`), construct a contiguous daily calendar from \`MIN(event_date)\` to \`MAX(event_date)\`, including days with zero events.

For each date \`dt\` on that calendar, compute:
- \`dt\` (\`DATE\`)
- \`dau\`: distinct users active on \`dt\` (\`0\` if none)
- \`wau\`: distinct users active on any date in \`[dt - 6 days, dt]\` (\`0\` if none)
- \`stickiness_pct\`: \`ROUND(100.0 * dau / NULLIF(wau, 0), 2)\` (\`NULL\` if \`wau = 0\`)

Order by \`dt ASC\`.`,
    orderMatters: true,
    hint: 'Build a contiguous date spine with GENERATE_SERIES(MIN(event_date), MAX(event_date), INTERVAL 1 day), then LEFT JOIN deduplicated (user_id, event_date) rows within the 7-day window.',
    solutionSql: `WITH bounds AS (
  SELECT MIN(event_date) AS min_dt, MAX(event_date) AS max_dt
  FROM daily_events
),
spine AS (
  SELECT CAST(gs AS DATE) AS dt
  FROM bounds,
  GENERATE_SERIES(bounds.min_dt, bounds.max_dt, INTERVAL '1 day') AS t(gs)
),
distinct_events AS (
  SELECT DISTINCT user_id, event_date
  FROM daily_events
)
SELECT
  s.dt,
  COUNT(DISTINCT CASE WHEN e.event_date = s.dt THEN e.user_id END) AS dau,
  COUNT(DISTINCT e.user_id) AS wau,
  ROUND(
    100.0 * COUNT(DISTINCT CASE WHEN e.event_date = s.dt THEN e.user_id END)
    / NULLIF(COUNT(DISTINCT e.user_id), 0),
    2
  ) AS stickiness_pct
FROM spine s
LEFT JOIN distinct_events e
  ON e.event_date BETWEEN s.dt - INTERVAL '6 days' AND s.dt
GROUP BY s.dt
ORDER BY s.dt ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'daily_events',
            columns: [
              { name: 'user_id', type: 'INT' },
              { name: 'event_date', type: 'DATE' },
            ],
            rows: [
              [1, '2025-01-01'],
              [1, '2025-01-01'],
              [2, '2025-01-01'],
              [2, '2025-01-03'],
              [3, '2025-01-04'],
              [1, '2025-01-07'],
              [4, '2025-01-08'],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Long Gap',
        tables: [
          {
            name: 'daily_events',
            columns: [
              { name: 'user_id', type: 'INT' },
              { name: 'event_date', type: 'DATE' },
            ],
            rows: [
              [10, '2025-03-01'],
              [10, '2025-03-10'],
              [11, '2025-03-10'],
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'sql-adv-market-basket-pairs',
    title: 'Market-Basket Co-Purchased Item Pairs',
    difficulty: 'Medium',
    category: 'Advanced Analytics & Warehousing',
    topic: 'Market Basket Analysis',
    description: `Given \`order_items\` (\`order_id\`, \`product_id\`) and \`products\` (\`product_id\`, \`product_name\`), find all distinct pairs of products (\`product_a_id < product_b_id\`) that were purchased together in **at least 2 distinct orders**.

Note: an \`order_id\` may contain duplicate rows for the same \`product_id\`—count each product once per order.

Return:
- \`product_a_id\`
- \`product_a_name\`
- \`product_b_id\`
- \`product_b_name\`
- \`pair_orders\`
- \`support_pct\` (\`ROUND(100.0 * pair_orders / NULLIF(total_orders, 0), 2)\`, where \`total_orders\` is the total number of distinct \`order_id\` values in \`order_items\`)

Order by \`pair_orders DESC, product_a_id ASC, product_b_id ASC\`.`,
    orderMatters: true,
    hint: 'Deduplicate (order_id, product_id) first, self-join on order_id with a.product_id < b.product_id, filter HAVING COUNT(*) >= 2, and divide by total distinct orders.',
    solutionSql: `WITH dedup AS (
  SELECT DISTINCT order_id, product_id
  FROM order_items
),
totals AS (
  SELECT COUNT(DISTINCT order_id) AS total_orders
  FROM dedup
),
pairs AS (
  SELECT
    a.product_id AS product_a_id,
    b.product_id AS product_b_id,
    COUNT(*) AS pair_orders
  FROM dedup a
  JOIN dedup b
    ON a.order_id = b.order_id
   AND a.product_id < b.product_id
  GROUP BY a.product_id, b.product_id
  HAVING COUNT(*) >= 2
)
SELECT
  p.product_a_id,
  pa.product_name AS product_a_name,
  p.product_b_id,
  pb.product_name AS product_b_name,
  p.pair_orders,
  ROUND(100.0 * p.pair_orders / NULLIF(t.total_orders, 0), 2) AS support_pct
FROM pairs p
CROSS JOIN totals t
JOIN products pa ON p.product_a_id = pa.product_id
JOIN products pb ON p.product_b_id = pb.product_id
ORDER BY p.pair_orders DESC, p.product_a_id ASC, p.product_b_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'products',
            columns: [
              { name: 'product_id', type: 'INT' },
              { name: 'product_name', type: 'VARCHAR' },
            ],
            rows: [
              [1, 'Coffee Beans'],
              [2, 'Paper Filters'],
              [3, 'Ceramic Mug'],
              [4, 'Milk Frother'],
            ],
          },
          {
            name: 'order_items',
            columns: [
              { name: 'order_id', type: 'INT' },
              { name: 'product_id', type: 'INT' },
            ],
            rows: [
              [101, 1],
              [101, 1],
              [101, 2],
              [101, 3],
              [102, 1],
              [102, 2],
              [103, 1],
              [103, 2],
              [103, 4],
              [104, 2],
              [104, 3],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & No Qualifying Pairs',
        tables: [
          {
            name: 'products',
            columns: [
              { name: 'product_id', type: 'INT' },
              { name: 'product_name', type: 'VARCHAR' },
            ],
            rows: [
              [10, 'Alpha'],
              [20, 'Beta'],
              [30, 'Gamma'],
            ],
          },
          {
            name: 'order_items',
            columns: [
              { name: 'order_id', type: 'INT' },
              { name: 'product_id', type: 'INT' },
            ],
            rows: [
              [201, 10],
              [201, 10],
              [202, 10],
              [202, 20],
              [203, 20],
              [203, 30],
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'sql-adv-saas-mrr-new-churn',
    title: 'Monthly SaaS MRR Waterfall Movements',
    difficulty: 'Medium',
    category: 'Advanced Analytics & Warehousing',
    topic: 'SaaS Subscription Metrics',
    description: `Given \`monthly_mrr\` (\`customer_id\`, \`month_start\`, \`mrr\`) where each row represents an active customer's MRR (\`> 0\`) in a given calendar month (stored as the first day of the month), compute the monthly MRR movement waterfall across every month in \`[MIN(month_start), MAX(month_start)]\`.

For each customer and month \`m\`, compare \`curr_mrr\` (0 if absent in \`m\`) against \`prev_mrr\` (0 if absent in \`m - 1 month\`):
- \`new_mrr\`: sum of \`curr_mrr\` where \`prev_mrr = 0 AND curr_mrr > 0\`
- \`expansion_mrr\`: sum of \`curr_mrr - prev_mrr\` where \`prev_mrr > 0 AND curr_mrr > prev_mrr\`
- \`contraction_mrr\`: positive sum of \`prev_mrr - curr_mrr\` where \`prev_mrr > 0 AND curr_mrr > 0 AND curr_mrr < prev_mrr\`
- \`churned_mrr\`: positive sum of \`prev_mrr\` where \`prev_mrr > 0 AND curr_mrr = 0\`
- \`ending_mrr\`: sum of \`curr_mrr\`

Round all MRR columns to 2 decimal places (` + '`ROUND(..., 2)`' + `). Order by \`month_start ASC\`.`,
    orderMatters: true,
    hint: 'Generate a monthly spine, cross-join with distinct customers, LEFT JOIN monthly_mrr, use LAG(curr_mrr, 1, 0) OVER (PARTITION BY customer_id ORDER BY month_start), and aggregate by month_start.',
    solutionSql: `WITH bounds AS (
  SELECT MIN(month_start) AS min_m, MAX(month_start) AS max_m
  FROM monthly_mrr
),
months AS (
  SELECT CAST(gs AS DATE) AS month_start
  FROM bounds,
  GENERATE_SERIES(bounds.min_m, bounds.max_m, INTERVAL '1 month') AS t(gs)
),
customers AS (
  SELECT DISTINCT customer_id FROM monthly_mrr
),
grid AS (
  SELECT
    c.customer_id,
    m.month_start,
    COALESCE(mm.mrr, 0.0) AS curr_mrr
  FROM customers c
  CROSS JOIN months m
  LEFT JOIN monthly_mrr mm
    ON c.customer_id = mm.customer_id
   AND m.month_start = mm.month_start
),
movements AS (
  SELECT
    month_start,
    curr_mrr,
    LAG(curr_mrr, 1, 0.0) OVER (PARTITION BY customer_id ORDER BY month_start) AS prev_mrr
  FROM grid
)
SELECT
  month_start,
  ROUND(SUM(CASE WHEN prev_mrr = 0 AND curr_mrr > 0 THEN curr_mrr ELSE 0 END), 2) AS new_mrr,
  ROUND(SUM(CASE WHEN prev_mrr > 0 AND curr_mrr > prev_mrr THEN curr_mrr - prev_mrr ELSE 0 END), 2) AS expansion_mrr,
  ROUND(SUM(CASE WHEN prev_mrr > 0 AND curr_mrr > 0 AND curr_mrr < prev_mrr THEN prev_mrr - curr_mrr ELSE 0 END), 2) AS contraction_mrr,
  ROUND(SUM(CASE WHEN prev_mrr > 0 AND curr_mrr = 0 THEN prev_mrr ELSE 0 END), 2) AS churned_mrr,
  ROUND(SUM(curr_mrr), 2) AS ending_mrr
FROM movements
GROUP BY month_start
ORDER BY month_start ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'monthly_mrr',
            columns: [
              { name: 'customer_id', type: 'INT' },
              { name: 'month_start', type: 'DATE' },
              { name: 'mrr', type: 'DOUBLE' },
            ],
            rows: [
              [1, '2025-01-01', 100.0],
              [2, '2025-01-01', 200.0],
              [1, '2025-02-01', 150.0],
              [2, '2025-02-01', 120.0],
              [3, '2025-02-01', 80.0],
              [1, '2025-03-01', 150.0],
              [3, '2025-03-01', 100.0],
              [4, '2025-03-01', 50.0],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Reactivation Gap',
        tables: [
          {
            name: 'monthly_mrr',
            columns: [
              { name: 'customer_id', type: 'INT' },
              { name: 'month_start', type: 'DATE' },
              { name: 'mrr', type: 'DOUBLE' },
            ],
            rows: [
              [10, '2025-01-01', 300.0],
              [10, '2025-03-01', 300.0],
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'sql-adv-star-schema-rollup',
    title: 'Star Schema Multi-Level Revenue Rollup',
    difficulty: 'Medium',
    category: 'Advanced Analytics & Warehousing',
    topic: 'Star Schema & Dimensional Modeling',
    description: `Given \`fact_orders\` (\`order_id\`, \`date_key\`, \`store_key\`, \`amount\`), \`dim_date\` (\`date_key\`, \`year_num\`, \`quarter_num\`), and \`dim_store\` (\`store_key\`, \`region\`), produce a multi-level revenue rollup across \`(year_num, quarter_num, region)\` using \`ROLLUP(d.year_num, d.quarter_num, s.region)\`.

Return:
- \`year_label\`: \`COALESCE(CAST(d.year_num AS VARCHAR), 'ALL')\`
- \`quarter_label\`: \`COALESCE('Q' || CAST(d.quarter_num AS VARCHAR), 'ALL')\`
- \`region_label\`: \`COALESCE(s.region, 'ALL')\`
- \`order_count\`
- \`total_revenue\` (\`ROUND(SUM(f.amount), 2)\`)

Order deterministically by \`GROUPING(d.year_num) ASC, d.year_num ASC, GROUPING(d.quarter_num) ASC, d.quarter_num ASC, GROUPING(s.region) ASC, s.region ASC\`.`,
    orderMatters: true,
    hint: 'Join fact_orders with dim_date and dim_store, use GROUP BY ROLLUP(d.year_num, d.quarter_num, s.region), and sort using GROUPING() flags before dimension values.',
    solutionSql: `SELECT
  COALESCE(CAST(d.year_num AS VARCHAR), 'ALL') AS year_label,
  COALESCE('Q' || CAST(d.quarter_num AS VARCHAR), 'ALL') AS quarter_label,
  COALESCE(s.region, 'ALL') AS region_label,
  COUNT(*) AS order_count,
  ROUND(SUM(f.amount), 2) AS total_revenue
FROM fact_orders f
JOIN dim_date d ON f.date_key = d.date_key
JOIN dim_store s ON f.store_key = s.store_key
GROUP BY ROLLUP(d.year_num, d.quarter_num, s.region)
ORDER BY
  GROUPING(d.year_num) ASC,
  d.year_num ASC,
  GROUPING(d.quarter_num) ASC,
  d.quarter_num ASC,
  GROUPING(s.region) ASC,
  s.region ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'dim_date',
            columns: [
              { name: 'date_key', type: 'INT' },
              { name: 'year_num', type: 'INT' },
              { name: 'quarter_num', type: 'INT' },
            ],
            rows: [
              [20250101, 2025, 1],
              [20250401, 2025, 2],
            ],
          },
          {
            name: 'dim_store',
            columns: [
              { name: 'store_key', type: 'INT' },
              { name: 'region', type: 'VARCHAR' },
            ],
            rows: [
              [1, 'East'],
              [2, 'West'],
            ],
          },
          {
            name: 'fact_orders',
            columns: [
              { name: 'order_id', type: 'INT' },
              { name: 'date_key', type: 'INT' },
              { name: 'store_key', type: 'INT' },
              { name: 'amount', type: 'DOUBLE' },
            ],
            rows: [
              [1, 20250101, 1, 100.0],
              [2, 20250101, 1, 50.0],
              [3, 20250101, 2, 200.0],
              [4, 20250401, 1, 120.0],
              [5, 20250401, 2, 80.0],
              [6, 20250401, 2, 95.5],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Single Slice',
        tables: [
          {
            name: 'dim_date',
            columns: [
              { name: 'date_key', type: 'INT' },
              { name: 'year_num', type: 'INT' },
              { name: 'quarter_num', type: 'INT' },
            ],
            rows: [
              [20241001, 2024, 4],
            ],
          },
          {
            name: 'dim_store',
            columns: [
              { name: 'store_key', type: 'INT' },
              { name: 'region', type: 'VARCHAR' },
            ],
            rows: [
              [9, 'Central'],
            ],
          },
          {
            name: 'fact_orders',
            columns: [
              { name: 'order_id', type: 'INT' },
              { name: 'date_key', type: 'INT' },
              { name: 'store_key', type: 'INT' },
              { name: 'amount', type: 'DOUBLE' },
            ],
            rows: [
              [10, 20241001, 9, 300.0],
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'sql-adv-pareto-80-20',
    title: 'Pareto 80/20 Cumulative Product Revenue Share',
    difficulty: 'Medium',
    category: 'Advanced Analytics & Warehousing',
    topic: 'Pareto & ABC Analysis',
    description: `Given \`products\` (\`product_id\`, \`product_name\`) and \`sales\` (\`sale_id\`, \`product_id\`, \`revenue\`), rank all products (including products with \`0\` sales) by total revenue descending (tie-break \`product_id ASC\`) and compute cumulative Pareto revenue share.

Return:
- \`product_id\`
- \`product_name\`
- \`product_revenue\` (\`ROUND(..., 2)\`, \`0.0\` if none)
- \`cum_revenue\` (\`ROUND(..., 2)\`, running sum in rank order)
- \`cum_revenue_pct\` (\`ROUND(100.0 * cum_revenue / NULLIF(total_revenue, 0), 2)\`)
- \`abc_tier\`:
  - \`'A'\` if \`cum_revenue_pct <= 80.0\` OR it is the #1 ranked product (when \`total_revenue > 0\`)
  - \`'B'\` if \`cum_revenue_pct > 80.0 AND cum_revenue_pct <= 95.0\`
  - \`'C'\` otherwise (including when \`total_revenue = 0\`)

Order by \`product_revenue DESC, product_id ASC\`.`,
    orderMatters: true,
    hint: 'Aggregate revenue per product with LEFT JOIN, then use SUM() OVER (ORDER BY product_revenue DESC, product_id ASC) for cumulative sum and total revenue.',
    solutionSql: `WITH prod_rev AS (
  SELECT
    p.product_id,
    p.product_name,
    ROUND(COALESCE(SUM(s.revenue), 0.0), 2) AS product_revenue
  FROM products p
  LEFT JOIN sales s ON p.product_id = s.product_id
  GROUP BY p.product_id, p.product_name
),
pareto AS (
  SELECT
    product_id,
    product_name,
    product_revenue,
    ROW_NUMBER() OVER (ORDER BY product_revenue DESC, product_id ASC) AS rn,
    ROUND(SUM(product_revenue) OVER (
      ORDER BY product_revenue DESC, product_id ASC
      ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
    ), 2) AS cum_revenue,
    SUM(product_revenue) OVER () AS total_revenue
  FROM prod_rev
)
SELECT
  product_id,
  product_name,
  product_revenue,
  cum_revenue,
  ROUND(100.0 * cum_revenue / NULLIF(total_revenue, 0), 2) AS cum_revenue_pct,
  CASE
    WHEN total_revenue = 0 THEN 'C'
    WHEN rn = 1 OR ROUND(100.0 * cum_revenue / NULLIF(total_revenue, 0), 2) <= 80.0 THEN 'A'
    WHEN ROUND(100.0 * cum_revenue / NULLIF(total_revenue, 0), 2) <= 95.0 THEN 'B'
    ELSE 'C'
  END AS abc_tier
FROM pareto
ORDER BY product_revenue DESC, product_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'products',
            columns: [
              { name: 'product_id', type: 'INT' },
              { name: 'product_name', type: 'VARCHAR' },
            ],
            rows: [
              [1, 'Pro Laptop'],
              [2, 'Monitor 4K'],
              [3, 'Docking Hub'],
              [4, 'Keyboard'],
              [5, 'Webcam'],
              [6, 'Mouse'],
            ],
          },
          {
            name: 'sales',
            columns: [
              { name: 'sale_id', type: 'INT' },
              { name: 'product_id', type: 'INT' },
              { name: 'revenue', type: 'DOUBLE' },
            ],
            rows: [
              [101, 1, 500.0],
              [102, 1, 200.0],
              [103, 2, 150.0],
              [104, 3, 80.0],
              [105, 4, 50.0],
              [106, 5, 20.0],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Zero Revenue',
        tables: [
          {
            name: 'products',
            columns: [
              { name: 'product_id', type: 'INT' },
              { name: 'product_name', type: 'VARCHAR' },
            ],
            rows: [
              [10, 'Item X'],
              [20, 'Item Y'],
            ],
          },
          {
            name: 'sales',
            columns: [
              { name: 'sale_id', type: 'INT' },
              { name: 'product_id', type: 'INT' },
              { name: 'revenue', type: 'DOUBLE' },
            ],
            rows: [
              [201, 10, 0.0],
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'sql-adv-zscore-anomaly-detection',
    title: 'Channel Daily Revenue Anomaly Detection (Mean + 2 Stddev)',
    difficulty: 'Medium',
    category: 'Advanced Analytics & Warehousing',
    topic: 'Anomaly Detection',
    description: `Given \`daily_revenue\` (\`metric_date\`, \`channel\`, \`revenue\`), evaluate each day against its channel's overall mean and sample standard deviation (\`STDDEV_SAMP\`).

For each row, compute:
- \`metric_date\`
- \`channel\`
- \`revenue\` (\`ROUND(..., 2)\`)
- \`channel_avg\` (\`ROUND(AVG(revenue) OVER (PARTITION BY channel), 2)\`)
- \`upper_threshold\` (\`ROUND(AVG(revenue) OVER (PARTITION BY channel) + 2.0 * COALESCE(STDDEV_SAMP(revenue) OVER (PARTITION BY channel), 0.0), 2)\`)
- \`z_score\` (\`ROUND((revenue - AVG(revenue) OVER (PARTITION BY channel)) / NULLIF(STDDEV_SAMP(revenue) OVER (PARTITION BY channel), 0), 2)\`)
- \`is_anomaly\`: \`TRUE\` if \`STDDEV_SAMP > 0\` and \`revenue > AVG + 2.0 * STDDEV_SAMP\`, else \`FALSE\`

Order by \`channel ASC, metric_date ASC\`.`,
    orderMatters: true,
    hint: 'Use AVG(revenue) OVER (PARTITION BY channel) and STDDEV_SAMP(revenue) OVER (PARTITION BY channel), guarding z_score division with NULLIF(..., 0).',
    solutionSql: `WITH stats AS (
  SELECT
    metric_date,
    channel,
    revenue,
    AVG(revenue) OVER (PARTITION BY channel) AS mean_rev,
    STDDEV_SAMP(revenue) OVER (PARTITION BY channel) AS sd_rev
  FROM daily_revenue
)
SELECT
  metric_date,
  channel,
  ROUND(revenue, 2) AS revenue,
  ROUND(mean_rev, 2) AS channel_avg,
  ROUND(mean_rev + 2.0 * COALESCE(sd_rev, 0.0), 2) AS upper_threshold,
  ROUND((revenue - mean_rev) / NULLIF(sd_rev, 0), 2) AS z_score,
  CASE
    WHEN sd_rev IS NOT NULL AND sd_rev > 0 AND revenue > mean_rev + 2.0 * sd_rev THEN TRUE
    ELSE FALSE
  END AS is_anomaly
FROM stats
ORDER BY channel ASC, metric_date ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'daily_revenue',
            columns: [
              { name: 'metric_date', type: 'DATE' },
              { name: 'channel', type: 'VARCHAR' },
              { name: 'revenue', type: 'DOUBLE' },
            ],
            rows: [
              ['2025-01-01', 'web', 100.0],
              ['2025-01-02', 'web', 102.0],
              ['2025-01-03', 'web', 98.0],
              ['2025-01-04', 'web', 101.0],
              ['2025-01-05', 'web', 99.0],
              ['2025-01-06', 'web', 100.0],
              ['2025-01-07', 'web', 250.0],
              ['2025-01-01', 'app', 50.0],
              ['2025-01-02', 'app', 52.0],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Zero Variance',
        tables: [
          {
            name: 'daily_revenue',
            columns: [
              { name: 'metric_date', type: 'DATE' },
              { name: 'channel', type: 'VARCHAR' },
              { name: 'revenue', type: 'DOUBLE' },
            ],
            rows: [
              ['2025-02-01', 'flat', 100.0],
              ['2025-02-02', 'flat', 100.0],
              ['2025-02-03', 'single', 75.0],
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'sql-adv-marketplace-seller-ranking',
    title: 'Marketplace Seller Ranking and Take-Rate Tiering',
    difficulty: 'Medium',
    category: 'Advanced Analytics & Warehousing',
    topic: 'Marketplace Metrics',
    description: `Given \`sellers\` (\`seller_id\`, \`seller_name\`, \`category\`) and \`orders\` (\`order_id\`, \`seller_id\`, \`gmv\`, \`fee\`, \`status\`), aggregate completed orders (` + "`status = 'completed'`" + `) for every seller and rank sellers within their \`category\`.

Return:
- \`category\`
- \`category_rank\`: \`DENSE_RANK() OVER (PARTITION BY s.category ORDER BY total_gmv DESC)\`
- \`seller_id\`
- \`seller_name\`
- \`completed_orders\`
- \`total_gmv\` (\`ROUND(..., 2)\`, \`0.0\` if none)
- \`take_rate_pct\` (\`ROUND(100.0 * total_fee / NULLIF(total_gmv, 0), 2)\`)

Order by \`category ASC, category_rank ASC, seller_id ASC\`.`,
    orderMatters: true,
    hint: 'Aggregate completed orders per seller via LEFT JOIN first, then apply DENSE_RANK() partitioned by category ordered by total_gmv DESC.',
    solutionSql: `WITH seller_agg AS (
  SELECT
    s.seller_id,
    s.seller_name,
    s.category,
    COUNT(o.order_id) AS completed_orders,
    ROUND(COALESCE(SUM(o.gmv), 0.0), 2) AS total_gmv,
    ROUND(COALESCE(SUM(o.fee), 0.0), 2) AS total_fee
  FROM sellers s
  LEFT JOIN orders o
    ON s.seller_id = o.seller_id
   AND o.status = 'completed'
  GROUP BY s.seller_id, s.seller_name, s.category
)
SELECT
  category,
  DENSE_RANK() OVER (PARTITION BY category ORDER BY total_gmv DESC) AS category_rank,
  seller_id,
  seller_name,
  completed_orders,
  total_gmv,
  ROUND(100.0 * total_fee / NULLIF(total_gmv, 0), 2) AS take_rate_pct
FROM seller_agg
ORDER BY category ASC, category_rank ASC, seller_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'sellers',
            columns: [
              { name: 'seller_id', type: 'INT' },
              { name: 'seller_name', type: 'VARCHAR' },
              { name: 'category', type: 'VARCHAR' },
            ],
            rows: [
              [1, 'Pixel Co', 'Electronics'],
              [2, 'Volt Hub', 'Electronics'],
              [3, 'Audio Lab', 'Electronics'],
              [4, 'Linen Home', 'Home'],
              [5, 'Oak Studio', 'Home'],
            ],
          },
          {
            name: 'orders',
            columns: [
              { name: 'order_id', type: 'INT' },
              { name: 'seller_id', type: 'INT' },
              { name: 'gmv', type: 'DOUBLE' },
              { name: 'fee', type: 'DOUBLE' },
              { name: 'status', type: 'VARCHAR' },
            ],
            rows: [
              [101, 1, 500.0, 60.0, 'completed'],
              [102, 2, 300.0, 36.0, 'completed'],
              [103, 2, 200.0, 24.0, 'completed'],
              [104, 3, 150.0, 22.5, 'completed'],
              [105, 4, 400.0, 48.0, 'completed'],
              [106, 5, 250.0, 30.0, 'cancelled'],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Tied GMV',
        tables: [
          {
            name: 'sellers',
            columns: [
              { name: 'seller_id', type: 'INT' },
              { name: 'seller_name', type: 'VARCHAR' },
              { name: 'category', type: 'VARCHAR' },
            ],
            rows: [
              [10, 'S10', 'Books'],
              [20, 'S20', 'Books'],
              [30, 'S30', 'Books'],
            ],
          },
          {
            name: 'orders',
            columns: [
              { name: 'order_id', type: 'INT' },
              { name: 'seller_id', type: 'INT' },
              { name: 'gmv', type: 'DOUBLE' },
              { name: 'fee', type: 'DOUBLE' },
              { name: 'status', type: 'VARCHAR' },
            ],
            rows: [
              [201, 10, 100.0, 10.0, 'completed'],
              [202, 20, 100.0, 15.0, 'completed'],
              [203, 30, 0.0, 0.0, 'completed'],
            ],
          },
        ],
      },
    ],
  },

  // =========================================================================
  // Hard (9): sql-adv-17 .. sql-adv-25
  // =========================================================================
  {
    id: 'sql-adv-funnel-ordered-window',
    title: 'Time-Bounded Sequential Funnel (Within 2 Hours)',
    difficulty: 'Hard',
    category: 'Advanced Analytics & Warehousing',
    topic: 'Funnel Analysis',
    description: `Given \`user_devices\` (\`user_id\`, \`device_type\`) and \`funnel_stream\` (\`event_id\`, \`user_id\`, \`event_type\`, \`event_ts\`), evaluate a time-bounded 3-step funnel per user: \`'view'\` -> \`'add_to_cart'\` -> \`'purchase'\`.

A user counts as:
- \`view_users\`: has at least one \`'view'\` event
- \`cart_after_view_users\`: has at least one \`'view'\` followed strictly later (\`t_cart > t_view\`) by an \`'add_to_cart'\`
- \`purchase_within_2h_users\`: has a \`'view'\`, a strictly later \`'add_to_cart'\` (\`t_cart > t_view\`), and a strictly later \`'purchase'\` (\`t_purchase > t_cart\`) such that \`t_purchase <= t_view + INTERVAL '2 hours'\`

Aggregate by \`device_type\` (including devices in \`user_devices\` with 0 events):
- \`device_type\`
- \`view_users\`
- \`cart_after_view_users\`
- \`purchase_within_2h_users\`
- \`end_to_end_pct\` (\`ROUND(100.0 * purchase_within_2h_users / NULLIF(view_users, 0), 2)\`)

Order by \`device_type ASC\`.`,
    orderMatters: true,
    hint: 'Join user_devices to funnel_stream triples (view -> cart -> purchase) with EXISTS or CTEs enforcing t_view < t_cart < t_purchase and t_purchase <= t_view + INTERVAL 2 hours.',
    solutionSql: `WITH view_users AS (
  SELECT DISTINCT user_id
  FROM funnel_stream
  WHERE event_type = 'view'
),
cart_users AS (
  SELECT DISTINCT v.user_id
  FROM funnel_stream v
  JOIN funnel_stream c
    ON v.user_id = c.user_id
   AND v.event_type = 'view'
   AND c.event_type = 'add_to_cart'
   AND c.event_ts > v.event_ts
),
purchase_users AS (
  SELECT DISTINCT v.user_id
  FROM funnel_stream v
  JOIN funnel_stream c
    ON v.user_id = c.user_id
   AND v.event_type = 'view'
   AND c.event_type = 'add_to_cart'
   AND c.event_ts > v.event_ts
  JOIN funnel_stream p
    ON c.user_id = p.user_id
   AND p.event_type = 'purchase'
   AND p.event_ts > c.event_ts
   AND p.event_ts <= v.event_ts + INTERVAL '2 hours'
)
SELECT
  d.device_type,
  COUNT(DISTINCT vu.user_id) AS view_users,
  COUNT(DISTINCT cu.user_id) AS cart_after_view_users,
  COUNT(DISTINCT pu.user_id) AS purchase_within_2h_users,
  ROUND(
    100.0 * COUNT(DISTINCT pu.user_id) / NULLIF(COUNT(DISTINCT vu.user_id), 0),
    2
  ) AS end_to_end_pct
FROM user_devices d
LEFT JOIN view_users vu ON d.user_id = vu.user_id
LEFT JOIN cart_users cu ON d.user_id = cu.user_id
LEFT JOIN purchase_users pu ON d.user_id = pu.user_id
GROUP BY d.device_type
ORDER BY d.device_type ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'user_devices',
            columns: [
              { name: 'user_id', type: 'INT' },
              { name: 'device_type', type: 'VARCHAR' },
            ],
            rows: [
              [1, 'desktop'],
              [2, 'desktop'],
              [3, 'mobile'],
              [4, 'mobile'],
              [5, 'mobile'],
            ],
          },
          {
            name: 'funnel_stream',
            columns: [
              { name: 'event_id', type: 'INT' },
              { name: 'user_id', type: 'INT' },
              { name: 'event_type', type: 'VARCHAR' },
              { name: 'event_ts', type: 'TIMESTAMP' },
            ],
            rows: [
              [1, 1, 'view', '2025-01-10 10:00:00'],
              [2, 1, 'add_to_cart', '2025-01-10 10:20:00'],
              [3, 1, 'purchase', '2025-01-10 11:30:00'],
              [4, 2, 'view', '2025-01-10 12:00:00'],
              [5, 2, 'add_to_cart', '2025-01-10 12:15:00'],
              [6, 2, 'purchase', '2025-01-10 14:30:00'],
              [7, 3, 'view', '2025-01-10 09:00:00'],
              [8, 3, 'add_to_cart', '2025-01-10 09:10:00'],
              [9, 4, 'add_to_cart', '2025-01-10 08:00:00'],
              [10, 4, 'view', '2025-01-10 08:05:00'],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Exact 2h Boundary',
        tables: [
          {
            name: 'user_devices',
            columns: [
              { name: 'user_id', type: 'INT' },
              { name: 'device_type', type: 'VARCHAR' },
            ],
            rows: [
              [10, 'tablet'],
              [11, 'desktop'],
              [12, 'desktop'],
            ],
          },
          {
            name: 'funnel_stream',
            columns: [
              { name: 'event_id', type: 'INT' },
              { name: 'user_id', type: 'INT' },
              { name: 'event_type', type: 'VARCHAR' },
              { name: 'event_ts', type: 'TIMESTAMP' },
            ],
            rows: [
              [21, 11, 'view', '2025-02-01 10:00:00'],
              [22, 11, 'add_to_cart', '2025-02-01 10:01:00'],
              [23, 11, 'purchase', '2025-02-01 12:00:00'],
              [24, 12, 'view', '2025-02-01 10:00:00'],
              [25, 12, 'view', '2025-02-01 11:30:00'],
              [26, 12, 'add_to_cart', '2025-02-01 11:45:00'],
              [27, 12, 'purchase', '2025-02-01 12:15:00'],
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'sql-adv-position-based-attribution',
    title: 'U-Shaped (40/20/40) Multi-Touch Attribution',
    difficulty: 'Hard',
    category: 'Advanced Analytics & Warehousing',
    topic: 'Marketing Attribution',
    description: `Given \`touchpoints\` (\`touch_id\`, \`user_id\`, \`channel\`, \`touch_ts\`) and \`conversions\` (\`conversion_id\`, \`user_id\`, \`conversion_ts\`, \`revenue\`), implement **U-Shaped (Position-Based)** multi-touch attribution.

For each conversion, collect all of that user's touchpoints with \`touch_ts <= conversion_ts\`, ordered by \`touch_ts ASC, touch_id ASC\` (let \`n\` be the count):
- If \`n = 1\`: the touchpoint gets weight \`1.0\`
- If \`n = 2\`: first gets \`0.5\`, second gets \`0.5\`
- If \`n >= 3\`: first gets \`0.4\`, last gets \`0.4\`, and each middle touchpoint gets \`0.2 / (n - 2)\`

Include all distinct channels from \`touchpoints\`. Return:
- \`channel\`
- \`attributed_conversions\` (\`ROUND(SUM(weight), 2)\`, \`0.0\` if none)
- \`attributed_revenue\` (\`ROUND(SUM(revenue * weight), 2)\`, \`0.0\` if none)

Order by \`attributed_revenue DESC, channel ASC\`.`,
    orderMatters: true,
    hint: 'Use ROW_NUMBER() and COUNT(*) OVER (PARTITION BY conversion_id) on eligible touchpoints to assign U-shaped weights, then aggregate across all channels.',
    solutionSql: `WITH channels AS (
  SELECT DISTINCT channel FROM touchpoints
),
eligible AS (
  SELECT
    c.conversion_id,
    c.revenue,
    t.channel,
    ROW_NUMBER() OVER (PARTITION BY c.conversion_id ORDER BY t.touch_ts ASC, t.touch_id ASC) AS pos,
    COUNT(*) OVER (PARTITION BY c.conversion_id) AS n
  FROM conversions c
  JOIN touchpoints t
    ON c.user_id = t.user_id
   AND t.touch_ts <= c.conversion_ts
),
weighted AS (
  SELECT
    channel,
    revenue,
    CASE
      WHEN n = 1 THEN 1.0
      WHEN n = 2 THEN 0.5
      WHEN pos = 1 OR pos = n THEN 0.4
      ELSE 0.2 / (n - 2)
    END AS weight
  FROM eligible
)
SELECT
  ch.channel,
  ROUND(COALESCE(SUM(w.weight), 0.0), 2) AS attributed_conversions,
  ROUND(COALESCE(SUM(w.revenue * w.weight), 0.0), 2) AS attributed_revenue
FROM channels ch
LEFT JOIN weighted w ON ch.channel = w.channel
GROUP BY ch.channel
ORDER BY attributed_revenue DESC, ch.channel ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'touchpoints',
            columns: [
              { name: 'touch_id', type: 'INT' },
              { name: 'user_id', type: 'INT' },
              { name: 'channel', type: 'VARCHAR' },
              { name: 'touch_ts', type: 'TIMESTAMP' },
            ],
            rows: [
              [1, 1, 'organic', '2025-01-01 10:00:00'],
              [2, 1, 'social', '2025-01-02 10:00:00'],
              [3, 1, 'email', '2025-01-03 10:00:00'],
              [4, 1, 'paid_search', '2025-01-04 10:00:00'],
              [5, 2, 'social', '2025-01-01 09:00:00'],
              [6, 2, 'email', '2025-01-02 09:00:00'],
              [7, 3, 'direct', '2025-01-05 11:00:00'],
              [8, 4, 'affiliate', '2025-01-06 12:00:00'],
            ],
          },
          {
            name: 'conversions',
            columns: [
              { name: 'conversion_id', type: 'INT' },
              { name: 'user_id', type: 'INT' },
              { name: 'conversion_ts', type: 'TIMESTAMP' },
              { name: 'revenue', type: 'DOUBLE' },
            ],
            rows: [
              [101, 1, '2025-01-05 10:00:00', 100.0],
              [102, 2, '2025-01-03 10:00:00', 80.0],
              [103, 3, '2025-01-05 12:00:00', 50.0],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Timestamp Ties',
        tables: [
          {
            name: 'touchpoints',
            columns: [
              { name: 'touch_id', type: 'INT' },
              { name: 'user_id', type: 'INT' },
              { name: 'channel', type: 'VARCHAR' },
              { name: 'touch_ts', type: 'TIMESTAMP' },
            ],
            rows: [
              [10, 9, 'paid_search', '2025-02-01 10:00:00'],
              [11, 9, 'display', '2025-02-01 10:00:00'],
              [12, 9, 'email', '2025-02-01 10:00:00'],
            ],
          },
          {
            name: 'conversions',
            columns: [
              { name: 'conversion_id', type: 'INT' },
              { name: 'user_id', type: 'INT' },
              { name: 'conversion_ts', type: 'TIMESTAMP' },
              { name: 'revenue', type: 'DOUBLE' },
            ],
            rows: [
              [201, 9, '2025-02-01 10:00:00', 200.0],
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'sql-adv-rfm-segment-migration',
    title: 'Quarter-over-Quarter RFM Tier Migration Matrix',
    difficulty: 'Hard',
    category: 'Advanced Analytics & Warehousing',
    topic: 'RFM Segmentation',
    description: `Given \`orders\` (\`order_id\`, \`customer_id\`, \`order_date\`, \`amount\`), classify every customer who ordered in Q1 2025 (\`2025-01-01\` to \`2025-03-31\`) or Q2 2025 (\`2025-04-01\` to \`2025-06-30\`) into a quarterly value tier and summarize Q1-to-Q2 transitions.

Within each quarter separately (among customers with at least 1 order in that quarter), compute:
- \`frequency\`: order count in the quarter
- \`monetary\`: sum of \`amount\` in the quarter
- \`f_ntile\`: \`NTILE(3) OVER (PARTITION BY qtr ORDER BY frequency ASC, customer_id ASC)\`
- \`m_ntile\`: \`NTILE(3) OVER (PARTITION BY qtr ORDER BY monetary ASC, customer_id ASC)\`
- Quarterly tier:
  - \`'Top'\` if \`f_ntile + m_ntile >= 5\`
  - \`'Mid'\` if \`f_ntile + m_ntile IN (3, 4)\`
  - \`'Low'\` if \`f_ntile + m_ntile = 2\`
  - \`'Inactive'\` if the customer had no orders in that quarter

Return each observed \`(q1_tier, q2_tier)\` transition:
- \`q1_tier\`
- \`q2_tier\`
- \`customer_count\`
- \`pct_of_q1_tier\` (\`ROUND(100.0 * customer_count / NULLIF(SUM(customer_count) OVER (PARTITION BY q1_tier), 0), 2)\`)

Order by \`q1_tier ASC, q2_tier ASC\`.`,
    orderMatters: true,
    hint: 'Compute quarterly RFM NTILE(3) scores per (qtr, customer_id), pivot Q1 and Q2 tiers per customer with COALESCE(..., Inactive), and aggregate transitions with window shares.',
    solutionSql: `WITH q_orders AS (
  SELECT
    CASE
      WHEN order_date BETWEEN DATE '2025-01-01' AND DATE '2025-03-31' THEN 'Q1'
      WHEN order_date BETWEEN DATE '2025-04-01' AND DATE '2025-06-30' THEN 'Q2'
    END AS qtr,
    customer_id,
    COUNT(*) AS frequency,
    SUM(amount) AS monetary
  FROM orders
  WHERE order_date BETWEEN DATE '2025-01-01' AND DATE '2025-06-30'
  GROUP BY 1, customer_id
),
scored AS (
  SELECT
    qtr,
    customer_id,
    NTILE(3) OVER (PARTITION BY qtr ORDER BY frequency ASC, customer_id ASC) AS f_ntile,
    NTILE(3) OVER (PARTITION BY qtr ORDER BY monetary ASC, customer_id ASC) AS m_ntile
  FROM q_orders
),
tiered AS (
  SELECT
    qtr,
    customer_id,
    CASE
      WHEN f_ntile + m_ntile >= 5 THEN 'Top'
      WHEN f_ntile + m_ntile >= 3 THEN 'Mid'
      ELSE 'Low'
    END AS tier
  FROM scored
),
customer_transitions AS (
  SELECT
    COALESCE(MAX(CASE WHEN qtr = 'Q1' THEN tier END), 'Inactive') AS q1_tier,
    COALESCE(MAX(CASE WHEN qtr = 'Q2' THEN tier END), 'Inactive') AS q2_tier
  FROM tiered
  GROUP BY customer_id
),
counts AS (
  SELECT q1_tier, q2_tier, COUNT(*) AS customer_count
  FROM customer_transitions
  GROUP BY q1_tier, q2_tier
)
SELECT
  q1_tier,
  q2_tier,
  customer_count,
  ROUND(100.0 * customer_count / NULLIF(SUM(customer_count) OVER (PARTITION BY q1_tier), 0), 2) AS pct_of_q1_tier
FROM counts
ORDER BY q1_tier ASC, q2_tier ASC`,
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
              [1, 1, '2025-01-10', 200.0],
              [2, 1, '2025-02-10', 250.0],
              [3, 2, '2025-01-15', 100.0],
              [4, 3, '2025-03-01', 30.0],
              [5, 1, '2025-04-12', 300.0],
              [6, 1, '2025-05-15', 200.0],
              [7, 2, '2025-04-20', 40.0],
              [8, 4, '2025-05-01', 150.0],
              [9, 4, '2025-06-01', 180.0],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Only Q1 Orders',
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
              [11, 10, '2025-01-05', 50.0],
              [12, 11, '2025-02-05', 50.0],
              [13, 12, '2025-03-05', 50.0],
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'sql-adv-cohort-retention-pivot',
    title: 'Monthly Cohort Retention Matrix (M0 to M3)',
    difficulty: 'Hard',
    category: 'Advanced Analytics & Warehousing',
    topic: 'Cohort Retention',
    description: `Given \`users\` (\`user_id\`, \`signup_date\`) and \`orders\` (\`order_id\`, \`user_id\`, \`order_date\`, \`status\`), build a monthly retention matrix for completed orders (` + "`status = 'completed'`" + `).

Define:
- \`cohort_month\`: \`CAST(DATE_TRUNC('month', signup_date) AS DATE)\`
- \`month_offset\`: \`DATE_DIFF('month', cohort_month, CAST(DATE_TRUNC('month', order_date) AS DATE))\` (only count orders with \`month_offset BETWEEN 0 AND 3\`)

Return one row per \`cohort_month\`:
- \`cohort_month\`
- \`cohort_size\`
- \`m0_pct\`: \`ROUND(100.0 * m0_users / NULLIF(cohort_size, 0), 2)\`
- \`m1_pct\`
- \`m2_pct\`
- \`m3_pct\`

Order by \`cohort_month ASC\`.`,
    orderMatters: true,
    hint: 'Compute cohort_month per user, join completed orders, calculate month_offset with DATE_DIFF, and pivot COUNT(DISTINCT CASE WHEN month_offset = k THEN user_id END).',
    solutionSql: `WITH cohorts AS (
  SELECT
    user_id,
    CAST(DATE_TRUNC('month', signup_date) AS DATE) AS cohort_month
  FROM users
),
user_months AS (
  SELECT DISTINCT
    c.cohort_month,
    c.user_id,
    DATE_DIFF('month', c.cohort_month, CAST(DATE_TRUNC('month', o.order_date) AS DATE)) AS month_offset
  FROM cohorts c
  JOIN orders o
    ON c.user_id = o.user_id
   AND o.status = 'completed'
  WHERE DATE_DIFF('month', c.cohort_month, CAST(DATE_TRUNC('month', o.order_date) AS DATE)) BETWEEN 0 AND 3
),
cohort_sizes AS (
  SELECT cohort_month, COUNT(DISTINCT user_id) AS cohort_size
  FROM cohorts
  GROUP BY cohort_month
)
SELECT
  cs.cohort_month,
  cs.cohort_size,
  ROUND(100.0 * COUNT(DISTINCT CASE WHEN um.month_offset = 0 THEN um.user_id END) / NULLIF(cs.cohort_size, 0), 2) AS m0_pct,
  ROUND(100.0 * COUNT(DISTINCT CASE WHEN um.month_offset = 1 THEN um.user_id END) / NULLIF(cs.cohort_size, 0), 2) AS m1_pct,
  ROUND(100.0 * COUNT(DISTINCT CASE WHEN um.month_offset = 2 THEN um.user_id END) / NULLIF(cs.cohort_size, 0), 2) AS m2_pct,
  ROUND(100.0 * COUNT(DISTINCT CASE WHEN um.month_offset = 3 THEN um.user_id END) / NULLIF(cs.cohort_size, 0), 2) AS m3_pct
FROM cohort_sizes cs
LEFT JOIN user_months um ON cs.cohort_month = um.cohort_month
GROUP BY cs.cohort_month, cs.cohort_size
ORDER BY cs.cohort_month ASC`,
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
              [2, '2025-01-20'],
              [3, '2025-01-25'],
              [4, '2025-02-02'],
              [5, '2025-02-14'],
            ],
          },
          {
            name: 'orders',
            columns: [
              { name: 'order_id', type: 'INT' },
              { name: 'user_id', type: 'INT' },
              { name: 'order_date', type: 'DATE' },
              { name: 'status', type: 'VARCHAR' },
            ],
            rows: [
              [101, 1, '2025-01-06', 'completed'],
              [102, 1, '2025-02-10', 'completed'],
              [103, 1, '2025-04-03', 'completed'],
              [104, 2, '2025-01-22', 'completed'],
              [105, 2, '2025-03-05', 'completed'],
              [106, 3, '2025-02-01', 'cancelled'],
              [107, 4, '2025-02-05', 'completed'],
              [108, 4, '2025-03-10', 'completed'],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & No Completed Orders',
        tables: [
          {
            name: 'users',
            columns: [
              { name: 'user_id', type: 'INT' },
              { name: 'signup_date', type: 'DATE' },
            ],
            rows: [
              [10, '2025-03-15'],
              [11, '2025-03-20'],
            ],
          },
          {
            name: 'orders',
            columns: [
              { name: 'order_id', type: 'INT' },
              { name: 'user_id', type: 'INT' },
              { name: 'order_date', type: 'DATE' },
              { name: 'status', type: 'VARCHAR' },
            ],
            rows: [
              [201, 10, '2025-03-16', 'refunded'],
              [202, 11, '2025-02-01', 'completed'],
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'sql-adv-rolling-wau-mau-ratio',
    title: 'Rolling WAU, MAU, and Stickiness by Plan Tier',
    difficulty: 'Hard',
    category: 'Advanced Analytics & Warehousing',
    topic: 'Rolling Active Users',
    description: `Given \`subscriptions\` (\`user_id\`, \`plan_tier\`) and \`activity\` (\`user_id\`, \`event_date\`), compute daily rolling 7-day active users (WAU) and rolling 28-day active users (MAU) per \`plan_tier\`.

Construct a contiguous daily date spine from \`MIN(event_date)\` to \`MAX(event_date)\` across the entire \`activity\` table, crossed with all distinct \`plan_tier\` values in \`subscriptions\`.

For each \`(plan_tier, dt)\`:
- \`dau\`: distinct users in that tier active on \`dt\`
- \`wau\`: distinct users in that tier active in \`[dt - 6 days, dt]\`
- \`mau\`: distinct users in that tier active in \`[dt - 27 days, dt]\`
- \`wau_over_mau_pct\`: \`ROUND(100.0 * wau / NULLIF(mau, 0), 2)\`

Order by \`plan_tier ASC, dt ASC\`.`,
    orderMatters: true,
    hint: 'Cross-join distinct plan_tiers with a GENERATE_SERIES date spine, then LEFT JOIN deduplicated user events joined to subscriptions on user_id and event_date BETWEEN dt - 27 days AND dt.',
    solutionSql: `WITH bounds AS (
  SELECT MIN(event_date) AS min_dt, MAX(event_date) AS max_dt
  FROM activity
),
spine AS (
  SELECT CAST(gs AS DATE) AS dt
  FROM bounds,
  GENERATE_SERIES(bounds.min_dt, bounds.max_dt, INTERVAL '1 day') AS t(gs)
),
tiers AS (
  SELECT DISTINCT plan_tier FROM subscriptions
),
user_events AS (
  SELECT DISTINCT s.plan_tier, a.user_id, a.event_date
  FROM activity a
  JOIN subscriptions s ON a.user_id = s.user_id
)
SELECT
  t.plan_tier,
  sp.dt,
  COUNT(DISTINCT CASE WHEN ue.event_date = sp.dt THEN ue.user_id END) AS dau,
  COUNT(DISTINCT CASE WHEN ue.event_date >= sp.dt - INTERVAL '6 days' THEN ue.user_id END) AS wau,
  COUNT(DISTINCT ue.user_id) AS mau,
  ROUND(
    100.0 * COUNT(DISTINCT CASE WHEN ue.event_date >= sp.dt - INTERVAL '6 days' THEN ue.user_id END)
    / NULLIF(COUNT(DISTINCT ue.user_id), 0),
    2
  ) AS wau_over_mau_pct
FROM tiers t
CROSS JOIN spine sp
LEFT JOIN user_events ue
  ON t.plan_tier = ue.plan_tier
 AND ue.event_date BETWEEN sp.dt - INTERVAL '27 days' AND sp.dt
GROUP BY t.plan_tier, sp.dt
ORDER BY t.plan_tier ASC, sp.dt ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'subscriptions',
            columns: [
              { name: 'user_id', type: 'INT' },
              { name: 'plan_tier', type: 'VARCHAR' },
            ],
            rows: [
              [1, 'free'],
              [2, 'free'],
              [3, 'pro'],
              [4, 'pro'],
            ],
          },
          {
            name: 'activity',
            columns: [
              { name: 'user_id', type: 'INT' },
              { name: 'event_date', type: 'DATE' },
            ],
            rows: [
              [1, '2025-01-01'],
              [3, '2025-01-01'],
              [4, '2025-01-02'],
              [1, '2025-01-10'],
              [2, '2025-01-10'],
              [3, '2025-01-10'],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Inactive Tier',
        tables: [
          {
            name: 'subscriptions',
            columns: [
              { name: 'user_id', type: 'INT' },
              { name: 'plan_tier', type: 'VARCHAR' },
            ],
            rows: [
              [10, 'enterprise'],
              [11, 'starter'],
            ],
          },
          {
            name: 'activity',
            columns: [
              { name: 'user_id', type: 'INT' },
              { name: 'event_date', type: 'DATE' },
            ],
            rows: [
              [11, '2025-02-01'],
              [11, '2025-02-09'],
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'sql-adv-market-basket-lift',
    title: 'Market-Basket Support, Confidence, and Lift',
    difficulty: 'Hard',
    category: 'Advanced Analytics & Warehousing',
    topic: 'Market Basket Analysis',
    description: `Given \`order_items\` (\`order_id\`, \`product_id\`) and \`products\` (\`product_id\`, \`product_name\`), compute association-rule metrics for every unordered product pair (\`product_a_id < product_b_id\`) co-occurring in at least 1 order.

Deduplicate \`(order_id, product_id)\` first. Let \`N\` be the total distinct orders in \`order_items\`, \`cnt_a\` be orders containing \`product_a\`, \`cnt_b\` be orders containing \`product_b\`, and \`pair_cnt\` be orders containing both:
- \`support_pct\`: \`ROUND(100.0 * pair_cnt / NULLIF(N, 0), 2)\`
- \`conf_a_to_b_pct\`: \`ROUND(100.0 * pair_cnt / NULLIF(cnt_a, 0), 2)\`
- \`lift\`: \`ROUND((pair_cnt * 1.0 / NULLIF(N, 0)) / NULLIF((cnt_a * 1.0 / N) * (cnt_b * 1.0 / N), 0), 2)\`

Return \`product_a_id\`, \`product_a_name\`, \`product_b_id\`, \`product_b_name\`, \`pair_cnt\`, \`support_pct\`, \`conf_a_to_b_pct\`, \`lift\`.
Order by \`lift DESC, pair_cnt DESC, product_a_id ASC, product_b_id ASC\`.`,
    orderMatters: true,
    hint: 'Compute single-item order counts and total distinct orders in CTEs, self-join deduplicated order_items for pairs, then compute support, confidence, and lift.',
    solutionSql: `WITH dedup AS (
  SELECT DISTINCT order_id, product_id
  FROM order_items
),
tot AS (
  SELECT COUNT(DISTINCT order_id) AS n_orders
  FROM dedup
),
item_counts AS (
  SELECT product_id, COUNT(*) AS cnt
  FROM dedup
  GROUP BY product_id
),
pairs AS (
  SELECT
    a.product_id AS product_a_id,
    b.product_id AS product_b_id,
    COUNT(*) AS pair_cnt
  FROM dedup a
  JOIN dedup b
    ON a.order_id = b.order_id
   AND a.product_id < b.product_id
  GROUP BY a.product_id, b.product_id
)
SELECT
  p.product_a_id,
  pa.product_name AS product_a_name,
  p.product_b_id,
  pb.product_name AS product_b_name,
  p.pair_cnt,
  ROUND(100.0 * p.pair_cnt / NULLIF(t.n_orders, 0), 2) AS support_pct,
  ROUND(100.0 * p.pair_cnt / NULLIF(ia.cnt, 0), 2) AS conf_a_to_b_pct,
  ROUND(
    (p.pair_cnt * 1.0 / NULLIF(t.n_orders, 0))
    / NULLIF((ia.cnt * 1.0 / t.n_orders) * (ib.cnt * 1.0 / t.n_orders), 0),
    2
  ) AS lift
FROM pairs p
CROSS JOIN tot t
JOIN item_counts ia ON p.product_a_id = ia.product_id
JOIN item_counts ib ON p.product_b_id = ib.product_id
JOIN products pa ON p.product_a_id = pa.product_id
JOIN products pb ON p.product_b_id = pb.product_id
ORDER BY lift DESC, p.pair_cnt DESC, p.product_a_id ASC, p.product_b_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'products',
            columns: [
              { name: 'product_id', type: 'INT' },
              { name: 'product_name', type: 'VARCHAR' },
            ],
            rows: [
              [1, 'Bread'],
              [2, 'Butter'],
              [3, 'Jam'],
              [4, 'Tea'],
            ],
          },
          {
            name: 'order_items',
            columns: [
              { name: 'order_id', type: 'INT' },
              { name: 'product_id', type: 'INT' },
            ],
            rows: [
              [1, 1],
              [1, 2],
              [2, 1],
              [2, 2],
              [2, 3],
              [3, 1],
              [3, 4],
              [4, 4],
              [5, 2],
              [5, 3],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Single-Item Orders Only',
        tables: [
          {
            name: 'products',
            columns: [
              { name: 'product_id', type: 'INT' },
              { name: 'product_name', type: 'VARCHAR' },
            ],
            rows: [
              [10, 'Solo A'],
              [20, 'Solo B'],
            ],
          },
          {
            name: 'order_items',
            columns: [
              { name: 'order_id', type: 'INT' },
              { name: 'product_id', type: 'INT' },
            ],
            rows: [
              [100, 10],
              [100, 10],
              [101, 20],
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'sql-adv-saas-nrr-grr-cohort',
    title: 'SaaS Cohort Net Dollar Retention (NDR) and Gross Retention (GDR)',
    difficulty: 'Hard',
    category: 'Advanced Analytics & Warehousing',
    topic: 'SaaS Subscription Metrics',
    description: `Given \`subscriptions\` (\`customer_id\`, \`cohort_month\`, \`billing_month\`, \`mrr\`), compute Net Dollar Retention (NDR) and Gross Dollar Retention (GDR) for each \`cohort_month\` at every observed \`month_offset\` (\`DATE_DIFF('month', cohort_month, billing_month)\`, including \`0\`).

Note: a customer belongs to their \`cohort_month\` starting at \`month_offset = 0\` with \`m0_mrr\`. If a customer churns (has no row in a subsequent \`billing_month\` observed for that cohort), their \`curr_mrr\` in that month is \`0.0\`.
- \`starting_mrr\`: sum of \`m0_mrr\` across all customers in the cohort
- \`actual_mrr\`: sum of \`curr_mrr\` in that \`billing_month\`
- \`retained_capped_mrr\`: sum of \`LEAST(curr_mrr, m0_mrr)\` across all customers in the cohort (caps expansion at each customer's M0 MRR)
- \`ndr_pct\`: \`ROUND(100.0 * actual_mrr / NULLIF(starting_mrr, 0), 2)\`
- \`gdr_pct\`: \`ROUND(100.0 * retained_capped_mrr / NULLIF(starting_mrr, 0), 2)\`

Return \`cohort_month\`, \`month_offset\`, \`starting_mrr\`, \`actual_mrr\`, \`ndr_pct\`, \`gdr_pct\`.
Order by \`cohort_month ASC, month_offset ASC\`.`,
    orderMatters: true,
    hint: 'Extract M0 MRR per (cohort_month, customer_id), join against distinct (cohort_month, billing_month) pairs to capture churned customers as 0, then apply LEAST(curr_mrr, m0_mrr).',
    solutionSql: `WITH m0 AS (
  SELECT
    cohort_month,
    customer_id,
    mrr AS m0_mrr
  FROM subscriptions
  WHERE billing_month = cohort_month
),
cohort_months AS (
  SELECT DISTINCT cohort_month, billing_month
  FROM subscriptions
  WHERE billing_month >= cohort_month
),
expanded AS (
  SELECT
    cm.cohort_month,
    cm.billing_month,
    DATE_DIFF('month', cm.cohort_month, cm.billing_month) AS month_offset,
    m0.m0_mrr,
    COALESCE(s.mrr, 0.0) AS curr_mrr
  FROM cohort_months cm
  JOIN m0 ON cm.cohort_month = m0.cohort_month
  LEFT JOIN subscriptions s
    ON cm.cohort_month = s.cohort_month
   AND cm.billing_month = s.billing_month
   AND m0.customer_id = s.customer_id
)
SELECT
  cohort_month,
  month_offset,
  ROUND(SUM(m0_mrr), 2) AS starting_mrr,
  ROUND(SUM(curr_mrr), 2) AS actual_mrr,
  ROUND(100.0 * SUM(curr_mrr) / NULLIF(SUM(m0_mrr), 0), 2) AS ndr_pct,
  ROUND(100.0 * SUM(LEAST(curr_mrr, m0_mrr)) / NULLIF(SUM(m0_mrr), 0), 2) AS gdr_pct
FROM expanded
GROUP BY cohort_month, month_offset
ORDER BY cohort_month ASC, month_offset ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'subscriptions',
            columns: [
              { name: 'customer_id', type: 'INT' },
              { name: 'cohort_month', type: 'DATE' },
              { name: 'billing_month', type: 'DATE' },
              { name: 'mrr', type: 'DOUBLE' },
            ],
            rows: [
              [1, '2025-01-01', '2025-01-01', 100.0],
              [2, '2025-01-01', '2025-01-01', 200.0],
              [1, '2025-01-01', '2025-02-01', 180.0],
              [2, '2025-01-01', '2025-02-01', 150.0],
              [1, '2025-01-01', '2025-03-01', 220.0],
              [3, '2025-02-01', '2025-02-01', 120.0],
              [3, '2025-02-01', '2025-03-01', 120.0],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Zero Starting MRR',
        tables: [
          {
            name: 'subscriptions',
            columns: [
              { name: 'customer_id', type: 'INT' },
              { name: 'cohort_month', type: 'DATE' },
              { name: 'billing_month', type: 'DATE' },
              { name: 'mrr', type: 'DOUBLE' },
            ],
            rows: [
              [10, '2025-04-01', '2025-04-01', 0.0],
              [10, '2025-04-01', '2025-05-01', 50.0],
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'sql-adv-rolling-zscore-outliers',
    title: 'Lagging 7-Day Baseline Anomaly Detection',
    difficulty: 'Hard',
    category: 'Advanced Analytics & Warehousing',
    topic: 'Anomaly Detection',
    description: `Given \`daily_traffic\` (\`site_id\`, \`traffic_date\`, \`requests\`), detect spikes by comparing each day's \`requests\` against a **strictly lagging 7-day baseline** (the prior 7 calendar days: \`[traffic_date - 7 days, traffic_date - 1 day]\`).

Using a range join or window over prior dates for each \`(site_id, traffic_date)\`:
- \`baseline_days\`: count of observations in the prior 7-day window
- \`baseline_avg\`: \`ROUND(AVG, 2)\` over prior 7 days (\`NULL\` if \`baseline_days = 0\`)
- \`baseline_stddev\`: \`ROUND(STDDEV_SAMP, 2)\` over prior 7 days (\`NULL\` if \`baseline_days < 2\`)
- \`z_score\`: \`ROUND((requests - raw_avg) / NULLIF(raw_stddev, 0), 2)\`
- \`is_spike\`: \`TRUE\` if \`baseline_days >= 3 AND raw_stddev > 0 AND requests > raw_avg + 2.0 * raw_stddev\`, else \`FALSE\`

Return \`site_id\`, \`traffic_date\`, \`requests\`, \`baseline_days\`, \`baseline_avg\`, \`baseline_stddev\`, \`z_score\`, \`is_spike\`.
Order by \`site_id ASC, traffic_date ASC\`.`,
    orderMatters: true,
    hint: 'Left-join daily_traffic to prior observations within [traffic_date - 7 days, traffic_date - 1 day] (or use RANGE BETWEEN INTERVAL 7 DAYS PRECEDING AND INTERVAL 1 DAY PRECEDING) and apply STDDEV_SAMP.',
    solutionSql: `WITH baseline AS (
  SELECT
    cur.site_id,
    cur.traffic_date,
    cur.requests,
    COUNT(prev.traffic_date) AS baseline_days,
    AVG(prev.requests) AS raw_avg,
    STDDEV_SAMP(prev.requests) AS raw_stddev
  FROM daily_traffic cur
  LEFT JOIN daily_traffic prev
    ON cur.site_id = prev.site_id
   AND prev.traffic_date BETWEEN cur.traffic_date - INTERVAL '7 days' AND cur.traffic_date - INTERVAL '1 day'
  GROUP BY cur.site_id, cur.traffic_date, cur.requests
)
SELECT
  site_id,
  traffic_date,
  requests,
  baseline_days,
  ROUND(raw_avg, 2) AS baseline_avg,
  ROUND(raw_stddev, 2) AS baseline_stddev,
  ROUND((requests - raw_avg) / NULLIF(raw_stddev, 0), 2) AS z_score,
  CASE
    WHEN baseline_days >= 3 AND raw_stddev IS NOT NULL AND raw_stddev > 0
         AND requests > raw_avg + 2.0 * raw_stddev THEN TRUE
    ELSE FALSE
  END AS is_spike
FROM baseline
ORDER BY site_id ASC, traffic_date ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'daily_traffic',
            columns: [
              { name: 'site_id', type: 'VARCHAR' },
              { name: 'traffic_date', type: 'DATE' },
              { name: 'requests', type: 'INT' },
            ],
            rows: [
              ['us-east', '2025-01-01', 100],
              ['us-east', '2025-01-02', 105],
              ['us-east', '2025-01-03', 95],
              ['us-east', '2025-01-04', 100],
              ['us-east', '2025-01-05', 220],
              ['eu-west', '2025-01-01', 50],
              ['eu-west', '2025-01-02', 50],
              ['eu-west', '2025-01-03', 50],
              ['eu-west', '2025-01-04', 120],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Sparse History',
        tables: [
          {
            name: 'daily_traffic',
            columns: [
              { name: 'site_id', type: 'VARCHAR' },
              { name: 'traffic_date', type: 'DATE' },
              { name: 'requests', type: 'INT' },
            ],
            rows: [
              ['ap-south', '2025-02-01', 10],
              ['ap-south', '2025-02-02', 20],
              ['ap-south', '2025-02-03', 500],
              ['ap-south', '2025-02-15', 100],
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'sql-adv-inventory-stockout-projection',
    title: 'Warehouse Stockout Date and Lead-Time Reorder Projection',
    difficulty: 'Hard',
    category: 'Advanced Analytics & Warehousing',
    topic: 'Inventory & Supply Chain',
    description: `Given \`warehouse_stock\` (\`warehouse_id\`, \`sku_id\`, \`on_hand_qty\`, \`lead_time_days\`, \`snapshot_date\`) and \`daily_shipments\` (\`warehouse_id\`, \`sku_id\`, \`ship_date\`, \`qty_shipped\`), project stockout dates using a trailing 7-day burn rate ending on \`snapshot_date\` (\`ship_date BETWEEN snapshot_date - INTERVAL '6 days' AND snapshot_date\`).

For each \`(warehouse_id, sku_id)\` in \`warehouse_stock\`:
- \`avg_daily_burn\`: \`ROUND(SUM(qty_shipped) / 7.0, 2)\` (\`0.0\` if no shipments in window)
- \`days_to_stockout\`: \`ROUND(on_hand_qty / NULLIF(raw_burn, 0), 2)\` (\`NULL\` if \`raw_burn = 0\`)
- \`projected_stockout_date\`: \`CAST(snapshot_date + CAST(FLOOR(on_hand_qty / NULLIF(raw_burn, 0)) AS INT) * INTERVAL '1 day' AS DATE)\` (\`NULL\` if \`raw_burn = 0\`)
- \`reorder_urgent\`: \`TRUE\` if \`raw_burn > 0 AND (on_hand_qty / raw_burn) <= lead_time_days\`, else \`FALSE\`

Return \`warehouse_id\`, \`sku_id\`, \`on_hand_qty\`, \`avg_daily_burn\`, \`days_to_stockout\`, \`projected_stockout_date\`, \`reorder_urgent\`.
Order by \`reorder_urgent DESC, days_to_stockout ASC NULLS LAST, warehouse_id ASC, sku_id ASC\`.`,
    orderMatters: true,
    hint: 'LEFT JOIN warehouse_stock to daily_shipments within [snapshot_date - 6 days, snapshot_date], compute raw 7-day daily burn, and use FLOOR(...) * INTERVAL 1 day for projected_stockout_date.',
    solutionSql: `WITH burn AS (
  SELECT
    w.warehouse_id,
    w.sku_id,
    w.on_hand_qty,
    w.lead_time_days,
    w.snapshot_date,
    COALESCE(SUM(s.qty_shipped), 0) / 7.0 AS raw_burn
  FROM warehouse_stock w
  LEFT JOIN daily_shipments s
    ON w.warehouse_id = s.warehouse_id
   AND w.sku_id = s.sku_id
   AND s.ship_date BETWEEN w.snapshot_date - INTERVAL '6 days' AND w.snapshot_date
  GROUP BY w.warehouse_id, w.sku_id, w.on_hand_qty, w.lead_time_days, w.snapshot_date
)
SELECT
  warehouse_id,
  sku_id,
  on_hand_qty,
  ROUND(raw_burn, 2) AS avg_daily_burn,
  ROUND(on_hand_qty / NULLIF(raw_burn, 0), 2) AS days_to_stockout,
  CASE
    WHEN raw_burn = 0 THEN NULL
    ELSE CAST(snapshot_date + CAST(FLOOR(on_hand_qty / raw_burn) AS INT) * INTERVAL '1 day' AS DATE)
  END AS projected_stockout_date,
  CASE
    WHEN raw_burn > 0 AND (on_hand_qty / raw_burn) <= lead_time_days THEN TRUE
    ELSE FALSE
  END AS reorder_urgent
FROM burn
ORDER BY reorder_urgent DESC, days_to_stockout ASC NULLS LAST, warehouse_id ASC, sku_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'warehouse_stock',
            columns: [
              { name: 'warehouse_id', type: 'VARCHAR' },
              { name: 'sku_id', type: 'INT' },
              { name: 'on_hand_qty', type: 'INT' },
              { name: 'lead_time_days', type: 'INT' },
              { name: 'snapshot_date', type: 'DATE' },
            ],
            rows: [
              ['WH-E', 101, 20, 5, '2025-03-10'],
              ['WH-E', 102, 100, 7, '2025-03-10'],
              ['WH-W', 101, 45, 3, '2025-03-10'],
              ['WH-W', 103, 30, 4, '2025-03-10'],
            ],
          },
          {
            name: 'daily_shipments',
            columns: [
              { name: 'warehouse_id', type: 'VARCHAR' },
              { name: 'sku_id', type: 'INT' },
              { name: 'ship_date', type: 'DATE' },
              { name: 'qty_shipped', type: 'INT' },
            ],
            rows: [
              ['WH-E', 101, '2025-03-04', 14],
              ['WH-E', 101, '2025-03-08', 21],
              ['WH-E', 102, '2025-03-05', 35],
              ['WH-E', 102, '2025-03-02', 70],
              ['WH-W', 101, '2025-03-09', 70],
              ['WH-W', 101, '2025-03-10', 35],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Zero On-Hand / Exact Lead Time',
        tables: [
          {
            name: 'warehouse_stock',
            columns: [
              { name: 'warehouse_id', type: 'VARCHAR' },
              { name: 'sku_id', type: 'INT' },
              { name: 'on_hand_qty', type: 'INT' },
              { name: 'lead_time_days', type: 'INT' },
              { name: 'snapshot_date', type: 'DATE' },
            ],
            rows: [
              ['WH-N', 201, 0, 5, '2025-04-10'],
              ['WH-N', 202, 10, 5, '2025-04-10'],
              ['WH-N', 203, 0, 5, '2025-04-10'],
            ],
          },
          {
            name: 'daily_shipments',
            columns: [
              { name: 'warehouse_id', type: 'VARCHAR' },
              { name: 'sku_id', type: 'INT' },
              { name: 'ship_date', type: 'DATE' },
              { name: 'qty_shipped', type: 'INT' },
            ],
            rows: [
              ['WH-N', 201, '2025-04-10', 7],
              ['WH-N', 202, '2025-04-06', 14],
              ['WH-N', 203, '2025-04-01', 10],
            ],
          },
        ],
      },
    ],
  },
];
