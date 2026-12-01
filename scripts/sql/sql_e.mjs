export const SQL_PROBLEMS = [
  // =========================================================================
  // SQL BASICS & FILTERING (15: 10 Easy, 5 Medium) — prefix: sql-bas2-
  // =========================================================================

  // 1. Easy 1
  {
    id: 'sql-bas2-coalesce-discount',
    title: 'Default Missing Discount Rates',
    difficulty: 'Easy',
    category: 'SQL Basics & Filtering',
    topic: 'COALESCE / Computed Columns',
    description: `Pricing ops needs the effective post-discount price for every active catalog item in \`promo_items\` (\`item_id\`, \`sku\`, \`unit_price\`, \`discount_pct\`).

Rules:
- Keep only rows with \`unit_price > 0\`.
- Replace \`NULL\` \`discount_pct\` values with \`0.0\` as \`effective_discount_pct\` (\`ROUND(..., 2)\`).
- Compute \`final_price\` as \`ROUND(unit_price * (1 - COALESCE(discount_pct, 0.0) / 100.0), 2)\`.
- Return exact columns: \`item_id\`, \`sku\`, \`effective_discount_pct\`, \`final_price\`.
- Order by \`final_price DESC, item_id ASC\`.`,
    orderMatters: true,
    hint: 'Use COALESCE(discount_pct, 0.0) inside both the display column and the final_price formula.',
    solutionSql: `SELECT
  item_id,
  sku,
  ROUND(COALESCE(discount_pct, 0.0), 2) AS effective_discount_pct,
  ROUND(unit_price * (1.0 - COALESCE(discount_pct, 0.0) / 100.0), 2) AS final_price
FROM promo_items
WHERE unit_price > 0
ORDER BY final_price DESC, item_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'promo_items',
            columns: [
              { name: 'item_id', type: 'INT' },
              { name: 'sku', type: 'VARCHAR' },
              { name: 'unit_price', type: 'DOUBLE' },
              { name: 'discount_pct', type: 'DOUBLE' },
            ],
            rows: [
              [1, 'SKU-101', 120.0, 15.0],
              [2, 'SKU-102', 85.5, null],
              [3, 'SKU-103', 200.0, 25.0],
              [4, 'SKU-104', 0.0, 10.0],
              [5, 'SKU-105', 49.99, 0.0],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'promo_items',
            columns: [
              { name: 'item_id', type: 'INT' },
              { name: 'sku', type: 'VARCHAR' },
              { name: 'unit_price', type: 'DOUBLE' },
              { name: 'discount_pct', type: 'DOUBLE' },
            ],
            rows: [
              [10, 'SKU-A', 100.0, 50.0],
              [11, 'SKU-B', 50.0, null],
              [12, 'SKU-C', 50.0, 0.0],
              [13, 'SKU-D', -10.0, 20.0],
              [14, 'SKU-E', 33.33, 12.5],
              [15, 'SKU-F', null, 10.0],
            ],
          },
        ],
      },
    ],
  },

  // 2. Easy 2
  {
    id: 'sql-bas2-multi-filter-tickets',
    title: 'High-Priority Open Support Tickets',
    difficulty: 'Easy',
    category: 'SQL Basics & Filtering',
    topic: 'WHERE / Boolean Precedence',
    description: `Support leads need to triage urgent tickets from \`tickets\` (\`ticket_id\`, \`team\`, \`priority\`, \`status\`, \`response_mins\`).

Rules:
- Keep rows where \`status\` is \`'open'\` or \`'escalated'\`.
- Within those statuses, keep tickets where \`priority = 'P1'\`, OR where \`priority = 'P2'\` and \`response_mins > 60\`.
- Return exact columns: \`ticket_id\`, \`team\`, \`priority\`, \`response_mins\`.
- Order by \`response_mins DESC, ticket_id ASC\`.`,
    orderMatters: true,
    hint: 'Wrap the priority OR condition in parentheses so AND with status applies to both P1 and slow P2 tickets.',
    solutionSql: `SELECT
  ticket_id,
  team,
  priority,
  response_mins
FROM tickets
WHERE status IN ('open', 'escalated')
  AND (priority = 'P1' OR (priority = 'P2' AND response_mins > 60))
ORDER BY response_mins DESC, ticket_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'tickets',
            columns: [
              { name: 'ticket_id', type: 'INT' },
              { name: 'team', type: 'VARCHAR' },
              { name: 'priority', type: 'VARCHAR' },
              { name: 'status', type: 'VARCHAR' },
              { name: 'response_mins', type: 'INT' },
            ],
            rows: [
              [101, 'Billing', 'P1', 'open', 18],
              [102, 'Infra', 'P2', 'escalated', 95],
              [103, 'Billing', 'P2', 'open', 45],
              [104, 'Auth', 'P1', 'closed', 120],
              [105, 'API', 'P3', 'open', 180],
              [106, 'Auth', 'P2', 'open', 61],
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
              { name: 'priority', type: 'VARCHAR' },
              { name: 'status', type: 'VARCHAR' },
              { name: 'response_mins', type: 'INT' },
            ],
            rows: [
              [201, 'API', 'P2', 'open', 60],
              [202, 'API', 'P1', 'escalated', 60],
              [203, 'Core', 'P1', 'open', 60],
              [204, 'Core', 'P2', 'open', null],
              [205, 'Auth', 'P1', null, 30],
            ],
          },
        ],
      },
    ],
  },

  // 3. Easy 3
  {
    id: 'sql-bas2-top-k-courses',
    title: 'Top 3 Rated Published Courses',
    difficulty: 'Easy',
    category: 'SQL Basics & Filtering',
    topic: 'ORDER BY / LIMIT With Ties',
    description: `The homepage carousel showcases the top 3 published courses from \`courses\` (\`course_id\`, \`title\`, \`category\`, \`rating\`, \`review_count\`, \`is_published\`).

Rules:
- Include only rows where \`is_published = TRUE\` and \`review_count >= 10\`.
- Rank by \`rating DESC\`, breaking ties by \`review_count DESC\`, then \`course_id ASC\`.
- Return at most 3 rows with exact columns: \`course_id\`, \`title\`, \`rating\` (\`ROUND(..., 2)\`), \`review_count\`.`,
    orderMatters: true,
    hint: 'Filter in WHERE, sort by rating DESC, review_count DESC, course_id ASC, and apply LIMIT 3.',
    solutionSql: `SELECT
  course_id,
  title,
  ROUND(rating, 2) AS rating,
  review_count
FROM courses
WHERE is_published = TRUE
  AND review_count >= 10
ORDER BY rating DESC, review_count DESC, course_id ASC
LIMIT 3`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'courses',
            columns: [
              { name: 'course_id', type: 'INT' },
              { name: 'title', type: 'VARCHAR' },
              { name: 'category', type: 'VARCHAR' },
              { name: 'rating', type: 'DOUBLE' },
              { name: 'review_count', type: 'INT' },
              { name: 'is_published', type: 'BOOLEAN' },
            ],
            rows: [
              [1, 'DuckDB Essentials', 'Data', 4.9, 140, true],
              [2, 'Rust Systems', 'Systems', 4.9, 210, true],
              [3, 'Draft Course', 'Data', 5.0, 50, false],
              [4, 'Tiny Workshop', 'Web', 5.0, 5, true],
              [5, 'SQL Tuning', 'Data', 4.75, 80, true],
              [6, 'Python ETL', 'Data', 4.6, 300, true],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'courses',
            columns: [
              { name: 'course_id', type: 'INT' },
              { name: 'title', type: 'VARCHAR' },
              { name: 'category', type: 'VARCHAR' },
              { name: 'rating', type: 'DOUBLE' },
              { name: 'review_count', type: 'INT' },
              { name: 'is_published', type: 'BOOLEAN' },
            ],
            rows: [
              [12, 'Course B', 'Data', 4.8, 100, true],
              [10, 'Course A', 'Data', 4.8, 100, true],
              [11, 'Course C', 'Data', 4.8, 150, true],
              [13, 'Course D', 'Web', 4.8, 10, true],
              [14, 'Course E', 'Web', null, 50, true],
              [15, 'Course F', 'Web', 4.95, 10, null],
            ],
          },
        ],
      },
    ],
  },

  // 4. Easy 4
  {
    id: 'sql-bas2-boolean-flag-inventory',
    title: 'Low-Stock Reorder Flag',
    difficulty: 'Easy',
    category: 'SQL Basics & Filtering',
    topic: 'Boolean Expressions',
    description: `Inventory planners need a stock status view from \`warehouse_stock\` (\`sku_id\`, \`warehouse\`, \`qty_on_hand\`, \`reorder_point\`, \`discontinued\`).

Rules:
- Exclude discontinued items (\`discontinued = TRUE\`); treat \`NULL\` \`discontinued\` as active (\`FALSE\`).
- Compute a boolean column \`needs_reorder\` that is \`TRUE\` when \`qty_on_hand <= reorder_point\`, and \`FALSE\` otherwise.
- Return exact columns: \`sku_id\`, \`warehouse\`, \`qty_on_hand\`, \`needs_reorder\`.
- Order by \`needs_reorder DESC, qty_on_hand ASC, sku_id ASC\`.`,
    orderMatters: true,
    hint: 'Use COALESCE(discontinued, FALSE) = FALSE in WHERE, and evaluate (qty_on_hand <= reorder_point) AS needs_reorder.',
    solutionSql: `SELECT
  sku_id,
  warehouse,
  qty_on_hand,
  (qty_on_hand <= reorder_point) AS needs_reorder
FROM warehouse_stock
WHERE COALESCE(discontinued, FALSE) = FALSE
ORDER BY needs_reorder DESC, qty_on_hand ASC, sku_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'warehouse_stock',
            columns: [
              { name: 'sku_id', type: 'INT' },
              { name: 'warehouse', type: 'VARCHAR' },
              { name: 'qty_on_hand', type: 'INT' },
              { name: 'reorder_point', type: 'INT' },
              { name: 'discontinued', type: 'BOOLEAN' },
            ],
            rows: [
              [101, 'DAL-1', 15, 20, false],
              [102, 'DAL-1', 40, 20, false],
              [103, 'NYC-2', 10, 10, false],
              [104, 'NYC-2', 0, 5, true],
              [105, 'SFO-1', 8, 12, null],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'warehouse_stock',
            columns: [
              { name: 'sku_id', type: 'INT' },
              { name: 'warehouse', type: 'VARCHAR' },
              { name: 'qty_on_hand', type: 'INT' },
              { name: 'reorder_point', type: 'INT' },
              { name: 'discontinued', type: 'BOOLEAN' },
            ],
            rows: [
              [202, 'SEA-1', 5, 5, false],
              [201, 'SEA-1', 5, 10, null],
              [203, 'ORD-1', 5, 4, false],
              [204, 'ORD-1', 0, 0, true],
              [205, 'ATL-1', 12, 12, false],
            ],
          },
        ],
      },
    ],
  },

  // 5. Easy 5
  {
    id: 'sql-bas2-date-diff-invoices',
    title: 'Overdue Invoice Days',
    difficulty: 'Easy',
    category: 'SQL Basics & Filtering',
    topic: 'DATE_DIFF / Date Comparison',
    description: `Accounts receivable tracks overdue invoices in \`invoices\` (\`invoice_id\`, \`client_name\`, \`due_date\`, \`paid_date\`, \`amount\`) as of reference date \`2025-04-01\`.

Rules:
- Include an invoice if it was paid after its due date (\`paid_date > due_date\`), OR if it is still unpaid (\`paid_date IS NULL\`) and \`due_date < DATE '2025-04-01'\`.
- Compute \`days_overdue\` using \`DATE_DIFF('day', due_date, COALESCE(paid_date, DATE '2025-04-01'))\`.
- Return exact columns: \`invoice_id\`, \`client_name\`, \`days_overdue\`, \`amount\` (\`ROUND(..., 2)\`).
- Order by \`days_overdue DESC, invoice_id ASC\`.`,
    orderMatters: true,
    hint: 'Use COALESCE(paid_date, DATE \'2025-04-01\') as the effective end date in DATE_DIFF(\'day\', ...).',
    solutionSql: `SELECT
  invoice_id,
  client_name,
  DATE_DIFF('day', due_date, COALESCE(paid_date, DATE '2025-04-01')) AS days_overdue,
  ROUND(amount, 2) AS amount
FROM invoices
WHERE paid_date > due_date
   OR (paid_date IS NULL AND due_date < DATE '2025-04-01')
ORDER BY days_overdue DESC, invoice_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'invoices',
            columns: [
              { name: 'invoice_id', type: 'INT' },
              { name: 'client_name', type: 'VARCHAR' },
              { name: 'due_date', type: 'DATE' },
              { name: 'paid_date', type: 'DATE' },
              { name: 'amount', type: 'DOUBLE' },
            ],
            rows: [
              [1, 'Acme Corp', '2025-03-01', '2025-03-11', 1500.0],
              [2, 'Beta LLC', '2025-03-15', '2025-03-14', 800.0],
              [3, 'Gamma Inc', '2025-03-20', null, 2400.5],
              [4, 'Delta Co', '2025-04-01', null, 950.0],
              [5, 'Epsilon Ltd', '2025-02-15', '2025-02-15', 600.0],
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
              { name: 'client_name', type: 'VARCHAR' },
              { name: 'due_date', type: 'DATE' },
              { name: 'paid_date', type: 'DATE' },
              { name: 'amount', type: 'DOUBLE' },
            ],
            rows: [
              [12, 'Zeta Corp', '2025-03-22', null, 500.0],
              [10, 'Alpha Co', '2025-03-10', '2025-03-20', 300.0],
              [11, 'Theta Inc', '2025-04-05', null, 700.0],
              [13, 'Omega LLC', '2025-03-31', null, 120.25],
            ],
          },
        ],
      },
    ],
  },

  // 6. Easy 6
  {
    id: 'sql-bas2-year-extract-hires',
    title: 'Q1 2025 Engineering Hires',
    difficulty: 'Easy',
    category: 'SQL Basics & Filtering',
    topic: 'EXTRACT / Year & Month Filter',
    description: `People ops wants a list of Engineering hires from Q1 2025 in \`employees\` (\`emp_id\`, \`full_name\`, \`department\`, \`hire_date\`, \`salary\`).

Rules:
- Keep rows where \`department = 'Engineering'\`, the hire year is \`2025\`, and the hire month is between \`1\` and \`3\` inclusive.
- Return exact columns: \`emp_id\`, \`full_name\`, \`hire_date\`, \`salary\` (\`ROUND(..., 2)\`).
- Order by \`hire_date ASC, emp_id ASC\`.`,
    orderMatters: true,
    hint: 'Use EXTRACT(YEAR FROM hire_date) = 2025 and EXTRACT(MONTH FROM hire_date) BETWEEN 1 AND 3.',
    solutionSql: `SELECT
  emp_id,
  full_name,
  hire_date,
  ROUND(salary, 2) AS salary
FROM employees
WHERE department = 'Engineering'
  AND EXTRACT(YEAR FROM hire_date) = 2025
  AND EXTRACT(MONTH FROM hire_date) BETWEEN 1 AND 3
ORDER BY hire_date ASC, emp_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'employees',
            columns: [
              { name: 'emp_id', type: 'INT' },
              { name: 'full_name', type: 'VARCHAR' },
              { name: 'department', type: 'VARCHAR' },
              { name: 'hire_date', type: 'DATE' },
              { name: 'salary', type: 'DOUBLE' },
            ],
            rows: [
              [1, 'Nadia Park', 'Engineering', '2025-01-15', 145000.0],
              [2, 'Leo Gomez', 'Engineering', '2025-03-31', 138500.5],
              [3, 'Maya Chen', 'Product', '2025-02-10', 130000.0],
              [4, 'Omar Ali', 'Engineering', '2024-02-12', 140000.0],
              [5, 'Tara Reed', 'Engineering', '2025-04-01', 150000.0],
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
              { name: 'full_name', type: 'VARCHAR' },
              { name: 'department', type: 'VARCHAR' },
              { name: 'hire_date', type: 'DATE' },
              { name: 'salary', type: 'DOUBLE' },
            ],
            rows: [
              [22, 'Sam Wu', 'Engineering', '2025-01-01', 120000.0],
              [20, 'Ava Hill', 'Engineering', '2025-01-01', 125000.0],
              [21, 'Eli Ross', 'Engineering', null, 110000.0],
              [23, 'Mia Fox', 'engineering', '2025-02-15', 115000.0],
            ],
          },
        ],
      },
    ],
  },

  // 7. Easy 7
  {
    id: 'sql-bas2-null-safe-region',
    title: 'Non-US Accounts Including Unassigned',
    difficulty: 'Easy',
    category: 'SQL Basics & Filtering',
    topic: 'IS DISTINCT FROM / NULL-Safe Filter',
    description: `International sales wants all accounts in \`accounts\` (\`account_id\`, \`account_name\`, \`country_code\`, \`arr\`) whose \`country_code\` is not \`'US'\`, including accounts where \`country_code\` is \`NULL\`.

Rules:
- Keep rows where \`arr >= 1000\` and \`country_code IS DISTINCT FROM 'US'\`.
- Display \`COALESCE(country_code, 'UNKNOWN')\` as \`country_code\`.
- Return exact columns: \`account_id\`, \`account_name\`, \`country_code\`, \`arr\` (\`ROUND(..., 2)\`).
- Order by \`arr DESC, account_id ASC\`.`,
    orderMatters: true,
    hint: 'In SQL, country_code <> \'US\' drops NULL rows; use country_code IS DISTINCT FROM \'US\' to include them.',
    solutionSql: `SELECT
  account_id,
  account_name,
  COALESCE(country_code, 'UNKNOWN') AS country_code,
  ROUND(arr, 2) AS arr
FROM accounts
WHERE arr >= 1000
  AND country_code IS DISTINCT FROM 'US'
ORDER BY arr DESC, account_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'accounts',
            columns: [
              { name: 'account_id', type: 'INT' },
              { name: 'account_name', type: 'VARCHAR' },
              { name: 'country_code', type: 'VARCHAR' },
              { name: 'arr', type: 'DOUBLE' },
            ],
            rows: [
              [1, 'Northstar', 'CA', 4200.0],
              [2, 'Liberty Co', 'US', 9000.0],
              [3, 'Unknown Ops', null, 2500.0],
              [4, 'Small UK', 'UK', 850.0],
              [5, 'Berlin Tech', 'DE', 6100.5],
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
              { name: 'country_code', type: 'VARCHAR' },
              { name: 'arr', type: 'DOUBLE' },
            ],
            rows: [
              [11, 'Tie B', null, 1000.0],
              [10, 'Tie A', 'FR', 1000.0],
              [12, 'US Border', 'US', 1000.0],
              [13, 'Null ARR', 'JP', null],
            ],
          },
        ],
      },
    ],
  },

  // 8. Easy 8
  {
    id: 'sql-bas2-pattern-matching-urls',
    title: 'API v2 Server Error Logs',
    difficulty: 'Easy',
    category: 'SQL Basics & Filtering',
    topic: 'LIKE / Pattern Filtering',
    description: `Platform reliability is investigating 5xx failures on v2 API routes from \`api_logs\` (\`log_id\`, \`endpoint\`, \`method\`, \`status_code\`, \`latency_ms\`).

Rules:
- Keep rows where \`endpoint\` starts with \`'/api/v2/'\` (case-sensitive), does NOT contain \`'/health'\`, and \`status_code >= 500\`.
- Return exact columns: \`log_id\`, \`method\`, \`endpoint\`, \`status_code\`, \`latency_ms\`.
- Order by \`latency_ms DESC, log_id ASC\`.`,
    orderMatters: true,
    hint: 'Combine LIKE \'/api/v2/%\' with NOT LIKE \'%/health%\' and status_code >= 500.',
    solutionSql: `SELECT
  log_id,
  method,
  endpoint,
  status_code,
  latency_ms
FROM api_logs
WHERE endpoint LIKE '/api/v2/%'
  AND endpoint NOT LIKE '%/health%'
  AND status_code >= 500
ORDER BY latency_ms DESC, log_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'api_logs',
            columns: [
              { name: 'log_id', type: 'INT' },
              { name: 'endpoint', type: 'VARCHAR' },
              { name: 'method', type: 'VARCHAR' },
              { name: 'status_code', type: 'INT' },
              { name: 'latency_ms', type: 'INT' },
            ],
            rows: [
              [1, '/api/v2/orders', 'POST', 502, 410],
              [2, '/api/v2/healthcheck', 'GET', 500, 120],
              [3, '/api/v1/orders', 'GET', 503, 550],
              [4, '/api/v2/users', 'GET', 200, 45],
              [5, '/api/v2/payments', 'POST', 504, 1250],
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
              { name: 'method', type: 'VARCHAR' },
              { name: 'status_code', type: 'INT' },
              { name: 'latency_ms', type: 'INT' },
            ],
            rows: [
              [12, '/api/v2/search', 'GET', 500, 300],
              [10, '/api/v2/checkout', 'POST', 500, 300],
              [11, '/API/v2/checkout', 'POST', 500, 900],
              [13, '/api/v2/sub/health', 'GET', 503, 800],
              [14, null, 'GET', 500, 400],
            ],
          },
        ],
      },
    ],
  },

  // 9. Easy 9
  {
    id: 'sql-bas2-between-inclusive-metrics',
    title: 'Mid-Tier Latency SLA Band',
    difficulty: 'Easy',
    category: 'SQL Basics & Filtering',
    topic: 'BETWEEN / Computed Ratio',
    description: `SRE wants to audit services whose p95 latency fell in the warning band (\`100\` to \`300\` ms inclusive) in \`service_checks\` (\`check_id\`, \`service_name\`, \`p95_ms\`, \`error_count\`, \`total_requests\`).

Rules:
- Keep rows with \`total_requests > 0\` and \`p95_ms BETWEEN 100 AND 300\`.
- Compute \`error_rate_pct = ROUND(error_count * 100.0 / total_requests, 2)\`.
- Return exact columns: \`check_id\`, \`service_name\`, \`p95_ms\`, \`error_rate_pct\`.
- Order by \`error_rate_pct DESC, check_id ASC\`.`,
    orderMatters: true,
    hint: 'Use BETWEEN 100 AND 300 (which is inclusive) and multiply error_count by 100.0 to avoid integer division.',
    solutionSql: `SELECT
  check_id,
  service_name,
  p95_ms,
  ROUND(error_count * 100.0 / total_requests, 2) AS error_rate_pct
FROM service_checks
WHERE total_requests > 0
  AND p95_ms BETWEEN 100 AND 300
ORDER BY error_rate_pct DESC, check_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'service_checks',
            columns: [
              { name: 'check_id', type: 'INT' },
              { name: 'service_name', type: 'VARCHAR' },
              { name: 'p95_ms', type: 'INT' },
              { name: 'error_count', type: 'INT' },
              { name: 'total_requests', type: 'INT' },
            ],
            rows: [
              [1, 'auth-svc', 100, 3, 200],
              [2, 'cart-svc', 300, 12, 500],
              [3, 'feed-svc', 99, 5, 100],
              [4, 'pay-svc', 301, 10, 100],
              [5, 'mail-svc', 210, 0, 400],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'service_checks',
            columns: [
              { name: 'check_id', type: 'INT' },
              { name: 'service_name', type: 'VARCHAR' },
              { name: 'p95_ms', type: 'INT' },
              { name: 'error_count', type: 'INT' },
              { name: 'total_requests', type: 'INT' },
            ],
            rows: [
              [12, 'svc-b', 150, 1, 300],
              [10, 'svc-a', 200, 1, 300],
              [11, 'svc-zero', 180, 0, 0],
              [13, 'svc-null', null, 2, 100],
            ],
          },
        ],
      },
    ],
  },

  // 10. Easy 10
  {
    id: 'sql-bas2-distinct-cities',
    title: 'Distinct Active Delivery Zones',
    difficulty: 'Easy',
    category: 'SQL Basics & Filtering',
    topic: 'DISTINCT / TRIM',
    description: `Logistics wants a deduplicated list of active delivery cities and regions from \`delivery_hubs\` (\`hub_id\`, \`city\`, \`region\`, \`is_active\`).

Rules:
- Keep rows where \`is_active = TRUE\` and \`city IS NOT NULL\` (and non-blank after trimming).
- Normalize \`city\` with \`TRIM(city)\` and return unique \`(city, region)\` pairs.
- Return exact columns: \`city\`, \`region\`.
- Order by \`region ASC, city ASC\`.`,
    orderMatters: true,
    hint: 'Filter active hubs and non-empty trimmed cities in WHERE, then SELECT DISTINCT TRIM(city) AS city, region.',
    solutionSql: `SELECT DISTINCT
  TRIM(city) AS city,
  region
FROM delivery_hubs
WHERE is_active = TRUE
  AND NULLIF(TRIM(city), '') IS NOT NULL
ORDER BY region ASC, city ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'delivery_hubs',
            columns: [
              { name: 'hub_id', type: 'INT' },
              { name: 'city', type: 'VARCHAR' },
              { name: 'region', type: 'VARCHAR' },
              { name: 'is_active', type: 'BOOLEAN' },
            ],
            rows: [
              [1, 'Austin', 'South', true],
              [2, ' Austin ', 'South', true],
              [3, 'Denver', 'West', true],
              [4, 'Miami', 'South', false],
              [5, 'Boston', 'East', true],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'delivery_hubs',
            columns: [
              { name: 'hub_id', type: 'INT' },
              { name: 'city', type: 'VARCHAR' },
              { name: 'region', type: 'VARCHAR' },
              { name: 'is_active', type: 'BOOLEAN' },
            ],
            rows: [
              [10, null, 'West', true],
              [11, '   ', 'West', true],
              [12, 'Portland', 'West', true],
              [13, 'Portland', 'East', true],
              [14, 'Seattle', 'West', null],
            ],
          },
        ],
      },
    ],
  },

  // 11. Medium 1
  {
    id: 'sql-bas2-null-safe-tier-change',
    title: 'Subscription Plan Tier Changes',
    difficulty: 'Medium',
    category: 'SQL Basics & Filtering',
    topic: 'IS DISTINCT FROM / CASE',
    description: `Growth analytics reviews \`plan_snapshots\` (\`snapshot_id\`, \`user_id\`, \`prev_tier\`, \`curr_tier\`, \`monthly_delta\`) to audit real plan transitions.

Rules:
- Keep only rows where \`prev_tier\` and \`curr_tier\` actually differ, treating \`NULL\` as distinct from any tier name (\`prev_tier IS DISTINCT FROM curr_tier\`).
- Classify \`change_type\`:
  - \`'new'\` when \`prev_tier IS NULL\` and \`curr_tier IS NOT NULL\`
  - \`'churned'\` when \`prev_tier IS NOT NULL\` and \`curr_tier IS NULL\`
  - \`'switched'\` otherwise
- Return exact columns: \`snapshot_id\`, \`user_id\`, \`change_type\`, \`monthly_delta\` (\`ROUND(COALESCE(monthly_delta, 0.0), 2)\`).
- Order by \`snapshot_id ASC\`.`,
    orderMatters: true,
    hint: 'Filter with prev_tier IS DISTINCT FROM curr_tier (which excludes NULL-to-NULL rows) and use CASE for change_type.',
    solutionSql: `SELECT
  snapshot_id,
  user_id,
  CASE
    WHEN prev_tier IS NULL AND curr_tier IS NOT NULL THEN 'new'
    WHEN prev_tier IS NOT NULL AND curr_tier IS NULL THEN 'churned'
    ELSE 'switched'
  END AS change_type,
  ROUND(COALESCE(monthly_delta, 0.0), 2) AS monthly_delta
FROM plan_snapshots
WHERE prev_tier IS DISTINCT FROM curr_tier
ORDER BY snapshot_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'plan_snapshots',
            columns: [
              { name: 'snapshot_id', type: 'INT' },
              { name: 'user_id', type: 'INT' },
              { name: 'prev_tier', type: 'VARCHAR' },
              { name: 'curr_tier', type: 'VARCHAR' },
              { name: 'monthly_delta', type: 'DOUBLE' },
            ],
            rows: [
              [1, 501, null, 'starter', 19.0],
              [2, 502, 'starter', 'pro', 30.0],
              [3, 503, 'pro', 'pro', 0.0],
              [4, 504, 'pro', null, -49.0],
              [5, 505, null, null, null],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'plan_snapshots',
            columns: [
              { name: 'snapshot_id', type: 'INT' },
              { name: 'user_id', type: 'INT' },
              { name: 'prev_tier', type: 'VARCHAR' },
              { name: 'curr_tier', type: 'VARCHAR' },
              { name: 'monthly_delta', type: 'DOUBLE' },
            ],
            rows: [
              [14, 604, 'starter', null, null],
              [11, 601, null, null, 0.0],
              [12, 602, null, 'enterprise', 199.99],
              [13, 603, 'enterprise', 'pro', -150.0],
            ],
          },
        ],
      },
    ],
  },

  // 12. Medium 2
  {
    id: 'sql-bas2-tiered-commission-case',
    title: 'Sales Rep Tiered Bonus Payout',
    difficulty: 'Medium',
    category: 'SQL Basics & Filtering',
    topic: 'CASE / Tiered Arithmetic',
    description: `Revenue operations calculates quarterly bonuses from \`rep_sales\` (\`rep_id\`, \`rep_name\`, \`region\`, \`closed_revenue\`, \`quota\`, \`is_eligible\`).

Rules:
- Keep only reps where \`is_eligible = TRUE\`, \`quota > 0\`, and \`closed_revenue >= quota\`.
- Compute \`attainment_pct = ROUND(closed_revenue * 100.0 / quota, 2)\`.
- Determine bonus rate on \`closed_revenue\`:
  - \`10%\` if \`closed_revenue >= 1.5 * quota\`
  - \`7%\` if \`closed_revenue >= 1.2 * quota\` (and \`< 1.5 * quota\`)
  - \`5%\` otherwise
- Compute \`bonus_amount = ROUND(closed_revenue * rate, 2)\`.
- Return exact columns: \`rep_id\`, \`rep_name\`, \`attainment_pct\`, \`bonus_amount\`.
- Order by \`bonus_amount DESC, rep_id ASC\`.`,
    orderMatters: true,
    hint: 'Order the CASE branches from highest threshold (1.5 * quota) down to 1.2 * quota, then ELSE 0.05.',
    solutionSql: `SELECT
  rep_id,
  rep_name,
  ROUND(closed_revenue * 100.0 / quota, 2) AS attainment_pct,
  ROUND(
    closed_revenue * CASE
      WHEN closed_revenue >= 1.5 * quota THEN 0.10
      WHEN closed_revenue >= 1.2 * quota THEN 0.07
      ELSE 0.05
    END,
    2
  ) AS bonus_amount
FROM rep_sales
WHERE is_eligible = TRUE
  AND quota > 0
  AND closed_revenue >= quota
ORDER BY bonus_amount DESC, rep_id ASC`,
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
              { name: 'quota', type: 'DOUBLE' },
              { name: 'is_eligible', type: 'BOOLEAN' },
            ],
            rows: [
              [1, 'Aria Cole', 'NA', 150000.0, 100000.0, true],
              [2, 'Ben Hart', 'NA', 125000.0, 100000.0, true],
              [3, 'Cara Lin', 'EMEA', 100000.0, 100000.0, true],
              [4, 'Drew Fox', 'EMEA', 95000.0, 100000.0, true],
              [5, 'Eva Diaz', 'APAC', 200000.0, 100000.0, false],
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
              { name: 'quota', type: 'DOUBLE' },
              { name: 'is_eligible', type: 'BOOLEAN' },
            ],
            rows: [
              [12, 'Tie Two', 'NA', 120000.0, 100000.0, true],
              [10, 'Tie One', 'EMEA', 120000.0, 100000.0, true],
              [11, 'Zero Quota', 'NA', 50000.0, 0.0, true],
              [13, 'Null Elig', 'APAC', 160000.0, 100000.0, null],
            ],
          },
        ],
      },
    ],
  },

  // 13. Medium 3
  {
    id: 'sql-bas2-offset-pagination',
    title: 'Paginated Catalog Page 2',
    difficulty: 'Medium',
    category: 'SQL Basics & Filtering',
    topic: 'LIMIT / OFFSET Pagination',
    description: `The storefront API fetches page 2 (3 items per page) of available items from \`catalog_items\` (\`item_id\`, \`item_name\`, \`category\`, \`price\`, \`stock\`, \`archived\`).

Rules:
- Keep only active, in-stock items: \`COALESCE(archived, FALSE) = FALSE\` and \`stock > 0\`.
- Sort by \`category ASC, price DESC, item_id ASC\`.
- Return page 2 with page size 3 (skip the first 3 rows, return up to 3 rows).
- Return exact columns: \`item_id\`, \`item_name\`, \`category\`, \`price\` (\`ROUND(..., 2)\`).`,
    orderMatters: true,
    hint: 'Filter in WHERE, sort deterministically with category ASC, price DESC, item_id ASC, and use LIMIT 3 OFFSET 3.',
    solutionSql: `SELECT
  item_id,
  item_name,
  category,
  ROUND(price, 2) AS price
FROM catalog_items
WHERE COALESCE(archived, FALSE) = FALSE
  AND stock > 0
ORDER BY category ASC, price DESC, item_id ASC
LIMIT 3 OFFSET 3`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'catalog_items',
            columns: [
              { name: 'item_id', type: 'INT' },
              { name: 'item_name', type: 'VARCHAR' },
              { name: 'category', type: 'VARCHAR' },
              { name: 'price', type: 'DOUBLE' },
              { name: 'stock', type: 'INT' },
              { name: 'archived', type: 'BOOLEAN' },
            ],
            rows: [
              [1, 'SQL Handbook', 'Books', 39.0, 10, false],
              [2, 'Data Modeling', 'Books', 45.0, 5, false],
              [3, 'Out of Stock Book', 'Books', 60.0, 0, false],
              [4, 'USB-C Hub', 'Hardware', 55.0, 12, null],
              [5, 'Mechanical KB', 'Hardware', 120.0, 4, false],
              [6, 'Archived Mouse', 'Hardware', 80.0, 8, true],
              [7, 'Webcam HD', 'Hardware', 70.0, 6, false],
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
              { name: 'item_name', type: 'VARCHAR' },
              { name: 'category', type: 'VARCHAR' },
              { name: 'price', type: 'DOUBLE' },
              { name: 'stock', type: 'INT' },
              { name: 'archived', type: 'BOOLEAN' },
            ],
            rows: [
              [10, 'Item A', 'Audio', 50.0, 2, false],
              [11, 'Item B', 'Audio', 50.0, 3, false],
              [12, 'Item C', 'Audio', 40.0, 1, null],
              [13, 'Item D', 'Audio', 30.0, 4, false],
              [14, 'Item E', 'Video', 90.0, 0, false],
              [15, 'Item F', 'Video', 85.0, 2, true],
            ],
          },
        ],
      },
    ],
  },

  // 14. Medium 4
  {
    id: 'sql-bas2-coalesce-multi-contact',
    title: 'Primary Reachable Contact Channel',
    difficulty: 'Medium',
    category: 'SQL Basics & Filtering',
    topic: 'COALESCE / NULLIF String Cleaning',
    description: `CRM outreach needs a single \`primary_contact\` per reachable lead from \`leads\` (\`lead_id\`, \`lead_name\`, \`work_email\`, \`personal_email\`, \`phone\`, \`do_not_contact\`).

Rules:
- Exclude leads with \`do_not_contact = TRUE\` (treat \`NULL\` as \`FALSE\`).
- Treat whitespace-only or empty strings (\`''\`, \`'  '\`) in contact columns as missing.
- Pick the first non-missing trimmed value in priority order: \`work_email\`, then \`personal_email\`, then \`phone\`.
- Exclude leads where all three channels are missing.
- Return exact columns: \`lead_id\`, \`lead_name\`, \`primary_contact\`.
- Order by \`lead_id ASC\`.`,
    orderMatters: true,
    hint: 'Wrap each contact column with NULLIF(TRIM(col), \'\') inside COALESCE(...) and filter out NULL results.',
    solutionSql: `SELECT
  lead_id,
  lead_name,
  COALESCE(
    NULLIF(TRIM(work_email), ''),
    NULLIF(TRIM(personal_email), ''),
    NULLIF(TRIM(phone), '')
  ) AS primary_contact
FROM leads
WHERE COALESCE(do_not_contact, FALSE) = FALSE
  AND COALESCE(
    NULLIF(TRIM(work_email), ''),
    NULLIF(TRIM(personal_email), ''),
    NULLIF(TRIM(phone), '')
  ) IS NOT NULL
ORDER BY lead_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'leads',
            columns: [
              { name: 'lead_id', type: 'INT' },
              { name: 'lead_name', type: 'VARCHAR' },
              { name: 'work_email', type: 'VARCHAR' },
              { name: 'personal_email', type: 'VARCHAR' },
              { name: 'phone', type: 'VARCHAR' },
              { name: 'do_not_contact', type: 'BOOLEAN' },
            ],
            rows: [
              [1, 'Nina Patel', 'nina@acme.io', 'nina@gmail.com', '555-0101', false],
              [2, 'Owen Cruz', '   ', 'owen@mail.com', '555-0102', false],
              [3, 'Priya Nair', null, '', ' 555-0103 ', null],
              [4, 'Quinn Lee', 'quinn@co.io', null, null, true],
              [5, 'Rosa Diaz', '', null, '   ', false],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'leads',
            columns: [
              { name: 'lead_id', type: 'INT' },
              { name: 'lead_name', type: 'VARCHAR' },
              { name: 'work_email', type: 'VARCHAR' },
              { name: 'personal_email', type: 'VARCHAR' },
              { name: 'phone', type: 'VARCHAR' },
              { name: 'do_not_contact', type: 'BOOLEAN' },
            ],
            rows: [
              [22, 'Lead B', null, null, null, false],
              [21, 'Lead A', '  a@work.com ', 'a@home.com', null, false],
              [20, 'Lead C', '', '  ', '555-0199', null],
              [23, 'Lead D', 'd@work.com', null, null, true],
            ],
          },
        ],
      },
    ],
  },

  // 15. Medium 5
  {
    id: 'sql-bas2-date-age-tenure',
    title: 'Employee Tenure Milestone Filter',
    difficulty: 'Medium',
    category: 'SQL Basics & Filtering',
    topic: 'DATE_DIFF / Active End-Date Handling',
    description: `HR is awarding 1-year tenure milestones as of snapshot date \`2025-06-01\` using \`staff_roster\` (\`staff_id\`, \`staff_name\`, \`role\`, \`start_date\`, \`end_date\`).

Rules:
- Exclude rows where \`start_date > DATE '2025-06-01'\`.
- For active employees (\`end_date IS NULL\`), measure tenure through \`DATE '2025-06-01'\`. For departed employees, measure through \`end_date\` (or \`DATE '2025-06-01'\` if \`end_date > DATE '2025-06-01'\`).
- Compute \`tenure_days = DATE_DIFF('day', start_date, LEAST(COALESCE(end_date, DATE '2025-06-01'), DATE '2025-06-01'))\`.
- Keep only employees with \`tenure_days >= 365\`.
- Compute boolean \`is_active\` (\`end_date IS NULL OR end_date > DATE '2025-06-01'\`).
- Return exact columns: \`staff_id\`, \`staff_name\`, \`tenure_days\`, \`is_active\`.
- Order by \`tenure_days DESC, staff_id ASC\`.`,
    orderMatters: true,
    hint: 'Cap end_date at 2025-06-01 with LEAST(COALESCE(end_date, DATE \'2025-06-01\'), DATE \'2025-06-01\') before computing DATE_DIFF.',
    solutionSql: `SELECT
  staff_id,
  staff_name,
  DATE_DIFF(
    'day',
    start_date,
    LEAST(COALESCE(end_date, DATE '2025-06-01'), DATE '2025-06-01')
  ) AS tenure_days,
  (end_date IS NULL OR end_date > DATE '2025-06-01') AS is_active
FROM staff_roster
WHERE start_date <= DATE '2025-06-01'
  AND DATE_DIFF(
    'day',
    start_date,
    LEAST(COALESCE(end_date, DATE '2025-06-01'), DATE '2025-06-01')
  ) >= 365
ORDER BY tenure_days DESC, staff_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'staff_roster',
            columns: [
              { name: 'staff_id', type: 'INT' },
              { name: 'staff_name', type: 'VARCHAR' },
              { name: 'role', type: 'VARCHAR' },
              { name: 'start_date', type: 'DATE' },
              { name: 'end_date', type: 'DATE' },
            ],
            rows: [
              [1, 'Elena Vance', 'Analyst', '2024-06-01', null],
              [2, 'Marcus Reed', 'Engineer', '2023-01-15', '2024-05-01'],
              [3, 'Sora Sato', 'Designer', '2024-06-02', null],
              [4, 'Devon Brooks', 'PM', '2022-03-01', '2025-06-15'],
              [5, 'Future Hire', 'Engineer', '2025-07-01', null],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'staff_roster',
            columns: [
              { name: 'staff_id', type: 'INT' },
              { name: 'staff_name', type: 'VARCHAR' },
              { name: 'role', type: 'VARCHAR' },
              { name: 'start_date', type: 'DATE' },
              { name: 'end_date', type: 'DATE' },
            ],
            rows: [
              [12, 'Tie Two', 'Ops', '2024-06-01', '2025-06-01'],
              [10, 'Tie One', 'Ops', '2024-06-01', null],
              [11, 'Leap Year', 'Eng', '2024-02-29', '2025-02-28'],
              [13, 'Departed Early', 'Ops', '2024-01-01', '2024-12-30'],
            ],
          },
        ],
      },
    ],
  },

  // =========================================================================
  // SQL JOINS & FILTERING (10: 5 Easy, 4 Medium, 1 Hard) — prefix: sql-jn2-
  // =========================================================================

  // 16. Easy 1
  {
    id: 'sql-jn2-inner-join-enrollments',
    title: 'Paid Active Bootcamp Enrollments',
    difficulty: 'Easy',
    category: 'SQL Joins & Filtering',
    topic: 'INNER JOIN / Filter',
    description: `Student success needs a roster of active, paid bootcamp enrollments by joining \`students\` (\`student_id\`, \`student_name\`, \`country\`) and \`enrollments\` (\`enrollment_id\`, \`student_id\`, \`track\`, \`tuition_paid\`, \`status\`).

Rules:
- Join on \`student_id\`.
- Keep only enrollments where \`status = 'active'\` and \`tuition_paid >= 500\`.
- Return exact columns: \`enrollment_id\`, \`student_name\`, \`track\`, \`tuition_paid\` (\`ROUND(..., 2)\`).
- Order by \`tuition_paid DESC, enrollment_id ASC\`.`,
    orderMatters: true,
    hint: 'INNER JOIN students and enrollments on student_id, then filter status and tuition_paid in WHERE.',
    solutionSql: `SELECT
  e.enrollment_id,
  s.student_name,
  e.track,
  ROUND(e.tuition_paid, 2) AS tuition_paid
FROM enrollments e
INNER JOIN students s ON e.student_id = s.student_id
WHERE e.status = 'active'
  AND e.tuition_paid >= 500
ORDER BY tuition_paid DESC, e.enrollment_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'students',
            columns: [
              { name: 'student_id', type: 'INT' },
              { name: 'student_name', type: 'VARCHAR' },
              { name: 'country', type: 'VARCHAR' },
            ],
            rows: [
              [1, 'Hannah Kim', 'US'],
              [2, 'Mateo Silva', 'BR'],
              [3, 'Zara Khan', 'UK'],
              [4, 'Lucas Meyer', 'DE'],
            ],
          },
          {
            name: 'enrollments',
            columns: [
              { name: 'enrollment_id', type: 'INT' },
              { name: 'student_id', type: 'INT' },
              { name: 'track', type: 'VARCHAR' },
              { name: 'tuition_paid', type: 'DOUBLE' },
              { name: 'status', type: 'VARCHAR' },
            ],
            rows: [
              [101, 1, 'Data Eng', 1200.0, 'active'],
              [102, 2, 'Analytics', 450.0, 'active'],
              [103, 3, 'Backend', 950.5, 'paused'],
              [104, 4, 'Data Eng', 800.0, 'active'],
              [105, 1, 'ML Ops', 500.0, 'active'],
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
              { name: 'country', type: 'VARCHAR' },
            ],
            rows: [
              [10, 'Aria Roy', 'IN'],
              [11, 'Noah Beck', 'CA'],
              [12, 'Unused Student', 'US'],
            ],
          },
          {
            name: 'enrollments',
            columns: [
              { name: 'enrollment_id', type: 'INT' },
              { name: 'student_id', type: 'INT' },
              { name: 'track', type: 'VARCHAR' },
              { name: 'tuition_paid', type: 'DOUBLE' },
              { name: 'status', type: 'VARCHAR' },
            ],
            rows: [
              [202, 11, 'Data Eng', 750.0, 'active'],
              [201, 10, 'Backend', 750.0, 'active'],
              [203, 999, 'Backend', 1000.0, 'active'],
              [204, null, 'Analytics', 900.0, 'active'],
              [205, 10, 'Analytics', null, 'active'],
            ],
          },
        ],
      },
    ],
  },

  // 17. Easy 2
  {
    id: 'sql-jn2-left-join-missing-reviews',
    title: 'Delivered Shipments Without Reviews',
    difficulty: 'Easy',
    category: 'SQL Joins & Filtering',
    topic: 'LEFT JOIN / Anti-Join',
    description: `Customer experience wants to send review reminders for delivered shipments that have not yet been reviewed, using \`shipments\` (\`shipment_id\`, \`order_id\`, \`carrier\`, \`delivered_date\`) and \`reviews\` (\`review_id\`, \`order_id\`, \`rating\`).

Rules:
- Keep shipments that have been delivered (\`delivered_date IS NOT NULL\`) and have NO matching row in \`reviews\` on \`order_id\`.
- Return exact columns: \`shipment_id\`, \`order_id\`, \`carrier\`, \`delivered_date\`.
- Order by \`delivered_date ASC, shipment_id ASC\`.`,
    orderMatters: true,
    hint: 'LEFT JOIN shipments to reviews on order_id, then filter where s.delivered_date IS NOT NULL AND r.review_id IS NULL.',
    solutionSql: `SELECT
  s.shipment_id,
  s.order_id,
  s.carrier,
  s.delivered_date
FROM shipments s
LEFT JOIN reviews r ON s.order_id = r.order_id
WHERE s.delivered_date IS NOT NULL
  AND r.review_id IS NULL
ORDER BY s.delivered_date ASC, s.shipment_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'shipments',
            columns: [
              { name: 'shipment_id', type: 'INT' },
              { name: 'order_id', type: 'INT' },
              { name: 'carrier', type: 'VARCHAR' },
              { name: 'delivered_date', type: 'DATE' },
            ],
            rows: [
              [1, 501, 'UPS', '2025-03-01'],
              [2, 502, 'FedEx', '2025-03-04'],
              [3, 503, 'DHL', null],
              [4, 504, 'UPS', '2025-03-02'],
              [5, 505, 'USPS', '2025-03-05'],
            ],
          },
          {
            name: 'reviews',
            columns: [
              { name: 'review_id', type: 'INT' },
              { name: 'order_id', type: 'INT' },
              { name: 'rating', type: 'INT' },
            ],
            rows: [
              [901, 501, 5],
              [902, 505, 4],
              [903, 599, 3],
              [904, null, 2],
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
              { name: 'order_id', type: 'INT' },
              { name: 'carrier', type: 'VARCHAR' },
              { name: 'delivered_date', type: 'DATE' },
            ],
            rows: [
              [12, 602, 'UPS', '2025-04-01'],
              [10, 601, 'FedEx', '2025-04-01'],
              [11, null, 'DHL', '2025-04-02'],
              [13, 603, 'USPS', null],
            ],
          },
          {
            name: 'reviews',
            columns: [
              { name: 'review_id', type: 'INT' },
              { name: 'order_id', type: 'INT' },
              { name: 'rating', type: 'INT' },
            ],
            rows: [
              [910, 601, 5],
              [911, null, 1],
              [912, 603, 4],
              [913, 602, null],
            ],
          },
        ],
      },
    ],
  },

  // 18. Easy 3
  {
    id: 'sql-jn2-three-table-orders',
    title: 'Fulfilled Electronics Line Items',
    difficulty: 'Easy',
    category: 'SQL Joins & Filtering',
    topic: '3-Table INNER JOIN',
    description: `Merchandising wants to audit fulfilled Electronics line items across \`orders\` (\`order_id\`, \`customer_id\`, \`status\`), \`order_items\` (\`item_id\`, \`order_id\`, \`product_id\`, \`qty\`, \`unit_price\`), and \`products\` (\`product_id\`, \`product_name\`, \`category\`).

Rules:
- Join the three tables on \`order_id\` and \`product_id\`.
- Keep only rows where \`orders.status = 'fulfilled'\` and \`products.category = 'Electronics'\`.
- Compute \`line_total = ROUND(oi.qty * oi.unit_price, 2)\`.
- Return exact columns: \`item_id\`, \`order_id\`, \`product_name\`, \`qty\`, \`line_total\`.
- Order by \`line_total DESC, item_id ASC\`.`,
    orderMatters: true,
    hint: 'Chain two INNER JOINs from order_items to orders and products, then filter status and category.',
    solutionSql: `SELECT
  oi.item_id,
  o.order_id,
  p.product_name,
  oi.qty,
  ROUND(oi.qty * oi.unit_price, 2) AS line_total
FROM order_items oi
INNER JOIN orders o ON oi.order_id = o.order_id
INNER JOIN products p ON oi.product_id = p.product_id
WHERE o.status = 'fulfilled'
  AND p.category = 'Electronics'
ORDER BY line_total DESC, oi.item_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'orders',
            columns: [
              { name: 'order_id', type: 'INT' },
              { name: 'customer_id', type: 'INT' },
              { name: 'status', type: 'VARCHAR' },
            ],
            rows: [
              [100, 1, 'fulfilled'],
              [101, 2, 'cancelled'],
              [102, 3, 'fulfilled'],
              [103, 4, 'pending'],
            ],
          },
          {
            name: 'products',
            columns: [
              { name: 'product_id', type: 'INT' },
              { name: 'product_name', type: 'VARCHAR' },
              { name: 'category', type: 'VARCHAR' },
            ],
            rows: [
              [10, 'Noise-Cancel Headphones', 'Electronics'],
              [11, 'Standing Desk', 'Furniture'],
              [12, '4K Monitor', 'Electronics'],
              [13, 'USB-C Cable', 'Electronics'],
            ],
          },
          {
            name: 'order_items',
            columns: [
              { name: 'item_id', type: 'INT' },
              { name: 'order_id', type: 'INT' },
              { name: 'product_id', type: 'INT' },
              { name: 'qty', type: 'INT' },
              { name: 'unit_price', type: 'DOUBLE' },
            ],
            rows: [
              [1, 100, 10, 2, 199.99],
              [2, 100, 11, 1, 450.0],
              [3, 101, 12, 1, 399.0],
              [4, 102, 12, 1, 399.98],
              [5, 102, 13, 3, 15.0],
              [6, 103, 10, 1, 199.99],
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
              { name: 'status', type: 'VARCHAR' },
            ],
            rows: [
              [200, 5, 'fulfilled'],
              [201, 6, 'fulfilled'],
              [202, 7, null],
            ],
          },
          {
            name: 'products',
            columns: [
              { name: 'product_id', type: 'INT' },
              { name: 'product_name', type: 'VARCHAR' },
              { name: 'category', type: 'VARCHAR' },
            ],
            rows: [
              [20, 'Webcam', 'Electronics'],
              [21, 'Mouse', 'Electronics'],
              [22, 'Chair', null],
            ],
          },
          {
            name: 'order_items',
            columns: [
              { name: 'item_id', type: 'INT' },
              { name: 'order_id', type: 'INT' },
              { name: 'product_id', type: 'INT' },
              { name: 'qty', type: 'INT' },
              { name: 'unit_price', type: 'DOUBLE' },
            ],
            rows: [
              [12, 200, 20, 2, 50.0],
              [10, 201, 21, 4, 25.0],
              [11, 200, 999, 1, 100.0],
              [13, 202, 20, 1, 50.0],
            ],
          },
        ],
      },
    ],
  },

  // 19. Easy 4
  {
    id: 'sql-jn2-left-join-coupon-fallback',
    title: 'Order Totals With Optional Coupon',
    difficulty: 'Easy',
    category: 'SQL Joins & Filtering',
    topic: 'LEFT JOIN / ON Clause Filtering',
    description: `Checkout reconciliation calculates final order totals from \`cart_orders\` (\`order_id\`, \`customer_id\`, \`coupon_code\`, \`subtotal\`) and \`coupons\` (\`coupon_code\`, \`discount_amount\`, \`is_valid\`).

Rules:
- Keep **every** row in \`cart_orders\`, even if \`coupon_code\` is \`NULL\`, unrecognized, or invalid.
- Only apply a coupon's \`discount_amount\` when it matches \`coupon_code\` AND \`coupons.is_valid = TRUE\`.
- Compute \`discount_applied = ROUND(COALESCE(c.discount_amount, 0.0), 2)\`.
- Compute \`net_total = ROUND(GREATEST(o.subtotal - COALESCE(c.discount_amount, 0.0), 0.0), 2)\`.
- Return exact columns: \`order_id\`, \`subtotal\` (\`ROUND(..., 2)\`), \`discount_applied\`, \`net_total\`.
- Order by \`order_id ASC\`.`,
    orderMatters: true,
    hint: 'Put c.is_valid = TRUE inside the LEFT JOIN ON clause rather than WHERE so orders with invalid coupons are not dropped.',
    solutionSql: `SELECT
  o.order_id,
  ROUND(o.subtotal, 2) AS subtotal,
  ROUND(COALESCE(c.discount_amount, 0.0), 2) AS discount_applied,
  ROUND(GREATEST(o.subtotal - COALESCE(c.discount_amount, 0.0), 0.0), 2) AS net_total
FROM cart_orders o
LEFT JOIN coupons c
  ON o.coupon_code = c.coupon_code
 AND c.is_valid = TRUE
ORDER BY o.order_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'cart_orders',
            columns: [
              { name: 'order_id', type: 'INT' },
              { name: 'customer_id', type: 'INT' },
              { name: 'coupon_code', type: 'VARCHAR' },
              { name: 'subtotal', type: 'DOUBLE' },
            ],
            rows: [
              [1, 10, 'SAVE20', 100.0],
              [2, 11, null, 75.5],
              [3, 12, 'EXPIRED10', 60.0],
              [4, 13, 'SAVE20', 15.0],
              [5, 14, 'UNKNOWN', 42.0],
            ],
          },
          {
            name: 'coupons',
            columns: [
              { name: 'coupon_code', type: 'VARCHAR' },
              { name: 'discount_amount', type: 'DOUBLE' },
              { name: 'is_valid', type: 'BOOLEAN' },
            ],
            rows: [
              ['SAVE20', 20.0, true],
              ['EXPIRED10', 10.0, false],
              ['VIP50', 50.0, true],
              ['NULLFLAG', 5.0, null],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'cart_orders',
            columns: [
              { name: 'order_id', type: 'INT' },
              { name: 'customer_id', type: 'INT' },
              { name: 'coupon_code', type: 'VARCHAR' },
              { name: 'subtotal', type: 'DOUBLE' },
            ],
            rows: [
              [20, 1, 'PROMO5', 12.25],
              [21, 2, 'NULLFLAG', 30.0],
              [22, 3, 'FREE100', 40.0],
              [23, 4, null, 0.0],
            ],
          },
          {
            name: 'coupons',
            columns: [
              { name: 'coupon_code', type: 'VARCHAR' },
              { name: 'discount_amount', type: 'DOUBLE' },
              { name: 'is_valid', type: 'BOOLEAN' },
            ],
            rows: [
              ['PROMO5', null, true],
              ['NULLFLAG', 10.0, null],
              ['FREE100', 100.0, true],
              ['OLD', 15.0, false],
            ],
          },
        ],
      },
    ],
  },

  // 20. Easy 5
  {
    id: 'sql-jn2-cross-region-inventory',
    title: 'Cross-Region Buffer Stock Alerts',
    difficulty: 'Easy',
    category: 'SQL Joins & Filtering',
    topic: '3-Table JOIN / Region Filter',
    description: `Supply chain monitors low net stock across international warehouses using \`warehouses\` (\`warehouse_id\`, \`warehouse_code\`, \`region\`), \`inventory\` (\`warehouse_id\`, \`sku\`, \`available_qty\`, \`reserved_qty\`), and \`products\` (\`sku\`, \`product_name\`, \`min_buffer\`).

Rules:
- Join \`inventory\` to \`warehouses\` on \`warehouse_id\` and to \`products\` on \`sku\`.
- Keep rows where \`warehouses.region\` is in \`('EU-WEST', 'AP-SOUTH')\` and \`(available_qty - reserved_qty) < min_buffer\`.
- Compute \`net_available = available_qty - reserved_qty\`.
- Return exact columns: \`warehouse_code\`, \`region\`, \`sku\`, \`product_name\`, \`net_available\`.
- Order by \`net_available ASC, warehouse_code ASC, sku ASC\`.`,
    orderMatters: true,
    hint: 'Join inventory with warehouses and products, filter region IN (\'EU-WEST\', \'AP-SOUTH\'), and compare (available_qty - reserved_qty) < min_buffer.',
    solutionSql: `SELECT
  w.warehouse_code,
  w.region,
  i.sku,
  p.product_name,
  (i.available_qty - i.reserved_qty) AS net_available
FROM inventory i
INNER JOIN warehouses w ON i.warehouse_id = w.warehouse_id
INNER JOIN products p ON i.sku = p.sku
WHERE w.region IN ('EU-WEST', 'AP-SOUTH')
  AND (i.available_qty - i.reserved_qty) < p.min_buffer
ORDER BY net_available ASC, w.warehouse_code ASC, i.sku ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'warehouses',
            columns: [
              { name: 'warehouse_id', type: 'INT' },
              { name: 'warehouse_code', type: 'VARCHAR' },
              { name: 'region', type: 'VARCHAR' },
            ],
            rows: [
              [1, 'DUB-1', 'EU-WEST'],
              [2, 'SIN-1', 'AP-SOUTH'],
              [3, 'IAD-1', 'US-EAST'],
              [4, 'FRA-1', 'EU-CENTRAL'],
            ],
          },
          {
            name: 'products',
            columns: [
              { name: 'sku', type: 'VARCHAR' },
              { name: 'product_name', type: 'VARCHAR' },
              { name: 'min_buffer', type: 'INT' },
            ],
            rows: [
              ['SKU-A', 'Router Pro', 20],
              ['SKU-B', 'Smart Sensor', 15],
              ['SKU-C', 'Power Pack', 10],
              ['SKU-D', 'Patch Cable', 50],
            ],
          },
          {
            name: 'inventory',
            columns: [
              { name: 'warehouse_id', type: 'INT' },
              { name: 'sku', type: 'VARCHAR' },
              { name: 'available_qty', type: 'INT' },
              { name: 'reserved_qty', type: 'INT' },
            ],
            rows: [
              [1, 'SKU-A', 25, 10],
              [1, 'SKU-B', 30, 5],
              [2, 'SKU-C', 8, 2],
              [3, 'SKU-A', 5, 0],
              [4, 'SKU-D', 10, 5],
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
              { name: 'warehouse_id', type: 'INT' },
              { name: 'warehouse_code', type: 'VARCHAR' },
              { name: 'region', type: 'VARCHAR' },
            ],
            rows: [
              [10, 'LON-1', 'EU-WEST'],
              [11, 'BOM-1', 'AP-SOUTH'],
              [12, 'AMS-1', 'EU-WEST'],
            ],
          },
          {
            name: 'products',
            columns: [
              { name: 'sku', type: 'VARCHAR' },
              { name: 'product_name', type: 'VARCHAR' },
              { name: 'min_buffer', type: 'INT' },
            ],
            rows: [
              ['SKU-X', 'Switch', 10],
              ['SKU-Y', 'Relay', 10],
              ['SKU-Z', 'Antenna', 5],
            ],
          },
          {
            name: 'inventory',
            columns: [
              { name: 'warehouse_id', type: 'INT' },
              { name: 'sku', type: 'VARCHAR' },
              { name: 'available_qty', type: 'INT' },
              { name: 'reserved_qty', type: 'INT' },
            ],
            rows: [
              [12, 'SKU-Y', 12, 7],
              [10, 'SKU-X', 15, 10],
              [11, 'SKU-Z', 10, 5],
              [10, 'SKU-Z', 3, 6],
            ],
          },
        ],
      },
    ],
  },

  // 21. Medium 1
  {
    id: 'sql-jn2-date-range-pricing',
    title: 'Effective Date-Range Pricing Lookup',
    difficulty: 'Medium',
    category: 'SQL Joins & Filtering',
    topic: 'Date Range Join',
    description: `Finance prices historical sales lines by joining \`sales_lines\` (\`line_id\`, \`sku\`, \`sale_date\`, \`units\`) to \`price_schedules\` (\`schedule_id\`, \`sku\`, \`start_date\`, \`end_date\`, \`unit_price\`).

Rules:
- Match each sale line to the price schedule for the same \`sku\` active on \`sale_date\`:
  \`sale_date >= start_date\` AND (\`end_date IS NULL\` OR \`sale_date <= end_date\`).
- Keep only lines with \`units > 0\`.
- Compute \`line_revenue = ROUND(units * unit_price, 2)\`.
- Return exact columns: \`line_id\`, \`sku\`, \`sale_date\`, \`units\`, \`line_revenue\`.
- Order by \`sale_date ASC, line_id ASC\`.`,
    orderMatters: true,
    hint: 'Join on s.sku = p.sku AND s.sale_date >= p.start_date AND (p.end_date IS NULL OR s.sale_date <= p.end_date).',
    solutionSql: `SELECT
  s.line_id,
  s.sku,
  s.sale_date,
  s.units,
  ROUND(s.units * p.unit_price, 2) AS line_revenue
FROM sales_lines s
INNER JOIN price_schedules p
  ON s.sku = p.sku
 AND s.sale_date >= p.start_date
 AND (p.end_date IS NULL OR s.sale_date <= p.end_date)
WHERE s.units > 0
ORDER BY s.sale_date ASC, s.line_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'sales_lines',
            columns: [
              { name: 'line_id', type: 'INT' },
              { name: 'sku', type: 'VARCHAR' },
              { name: 'sale_date', type: 'DATE' },
              { name: 'units', type: 'INT' },
            ],
            rows: [
              [1, 'WIDGET', '2025-01-15', 3],
              [2, 'WIDGET', '2025-02-01', 2],
              [3, 'GADGET', '2025-02-10', 4],
              [4, 'WIDGET', '2024-12-20', 5],
              [5, 'GADGET', '2025-03-01', 0],
            ],
          },
          {
            name: 'price_schedules',
            columns: [
              { name: 'schedule_id', type: 'INT' },
              { name: 'sku', type: 'VARCHAR' },
              { name: 'start_date', type: 'DATE' },
              { name: 'end_date', type: 'DATE' },
              { name: 'unit_price', type: 'DOUBLE' },
            ],
            rows: [
              [10, 'WIDGET', '2025-01-01', '2025-01-31', 10.0],
              [11, 'WIDGET', '2025-02-01', null, 12.5],
              [12, 'GADGET', '2025-01-01', '2025-03-31', 25.0],
              [13, 'OTHER', '2025-01-01', null, 50.0],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'sales_lines',
            columns: [
              { name: 'line_id', type: 'INT' },
              { name: 'sku', type: 'VARCHAR' },
              { name: 'sale_date', type: 'DATE' },
              { name: 'units', type: 'INT' },
            ],
            rows: [
              [22, 'ALPHA', '2025-01-31', 2],
              [20, 'ALPHA', '2025-01-31', 1],
              [21, 'BETA', '2025-05-01', 3],
              [23, null, '2025-02-01', 2],
            ],
          },
          {
            name: 'price_schedules',
            columns: [
              { name: 'schedule_id', type: 'INT' },
              { name: 'sku', type: 'VARCHAR' },
              { name: 'start_date', type: 'DATE' },
              { name: 'end_date', type: 'DATE' },
              { name: 'unit_price', type: 'DOUBLE' },
            ],
            rows: [
              [30, 'ALPHA', '2025-01-01', '2025-01-31', 19.95],
              [31, 'ALPHA', '2025-02-01', null, 24.95],
              [32, 'BETA', '2025-01-01', '2025-04-30', 15.0],
              [33, 'BETA', '2025-05-01', null, 17.5],
            ],
          },
        ],
      },
    ],
  },

  // 22. Medium 2
  {
    id: 'sql-jn2-self-join-price-drops',
    title: 'Consecutive Day Price Drops',
    difficulty: 'Medium',
    category: 'SQL Joins & Filtering',
    topic: 'SELF JOIN / Date Arithmetic',
    description: `Pricing monitors day-over-day price drops in \`daily_prices\` (\`sku\`, \`price_date\`, \`price\`).

Rules:
- Self-join \`daily_prices\` to compare consecutive calendar days for the same \`sku\`: \`DATE_DIFF('day', prev.price_date, curr.price_date) = 1\`.
- Keep only pairs where \`prev.price > 0\` and \`curr.price < prev.price\`.
- Compute \`drop_amount = ROUND(prev.price - curr.price, 2)\` and \`drop_pct = ROUND((prev.price - curr.price) * 100.0 / prev.price, 2)\`.
- Return exact columns: \`sku\`, \`prev_date\`, \`curr_date\`, \`drop_amount\`, \`drop_pct\`.
- Order by \`drop_pct DESC, sku ASC, curr_date ASC\`.`,
    orderMatters: true,
    hint: 'Self-join daily_prices as prev and curr on sku and DATE_DIFF(\'day\', prev.price_date, curr.price_date) = 1.',
    solutionSql: `SELECT
  curr.sku,
  prev.price_date AS prev_date,
  curr.price_date AS curr_date,
  ROUND(prev.price - curr.price, 2) AS drop_amount,
  ROUND((prev.price - curr.price) * 100.0 / prev.price, 2) AS drop_pct
FROM daily_prices prev
INNER JOIN daily_prices curr
  ON prev.sku = curr.sku
 AND DATE_DIFF('day', prev.price_date, curr.price_date) = 1
WHERE prev.price > 0
  AND curr.price < prev.price
ORDER BY drop_pct DESC, curr.sku ASC, curr.price_date ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'daily_prices',
            columns: [
              { name: 'sku', type: 'VARCHAR' },
              { name: 'price_date', type: 'DATE' },
              { name: 'price', type: 'DOUBLE' },
            ],
            rows: [
              ['SKU-1', '2025-03-01', 100.0],
              ['SKU-1', '2025-03-02', 80.0],
              ['SKU-1', '2025-03-03', 85.0],
              ['SKU-2', '2025-03-01', 50.0],
              ['SKU-2', '2025-03-03', 30.0],
              ['SKU-3', '2025-03-04', 40.0],
              ['SKU-3', '2025-03-05', 30.0],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'daily_prices',
            columns: [
              { name: 'sku', type: 'VARCHAR' },
              { name: 'price_date', type: 'DATE' },
              { name: 'price', type: 'DOUBLE' },
            ],
            rows: [
              ['SKU-B', '2025-04-01', 200.0],
              ['SKU-B', '2025-04-02', 150.0],
              ['SKU-A', '2025-04-02', 80.0],
              ['SKU-A', '2025-04-03', 60.0],
              ['SKU-Z', '2025-04-01', 0.0],
              ['SKU-Z', '2025-04-02', -5.0],
              ['SKU-N', '2025-04-01', null],
            ],
          },
        ],
      },
    ],
  },

  // 23. Medium 3
  {
    id: 'sql-jn2-anti-join-missing-training',
    title: 'Active Staff Missing Required Training',
    difficulty: 'Medium',
    category: 'SQL Joins & Filtering',
    topic: 'CROSS JOIN + LEFT JOIN Anti-Join',
    description: `Compliance audits which active employees have not yet passed every mandatory training module using \`staff\` (\`staff_id\`, \`staff_name\`, \`is_active\`), \`required_modules\` (\`module_code\`, \`module_name\`), and \`completions\` (\`staff_id\`, \`module_code\`, \`passed\`).

Rules:
- Consider only active employees (\`staff.is_active = TRUE\`).
- Every active employee must pass (\`completions.passed = TRUE\`) every module in \`required_modules\`.
- Return all \`(staff_id, staff_name, module_code, module_name)\` pairs that have NOT been passed (either no row in \`completions\`, or \`passed\` is \`FALSE\` / \`NULL\`).
- Order by \`staff_id ASC, module_code ASC\`.`,
    orderMatters: true,
    hint: 'CROSS JOIN active staff with required_modules to generate all expected pairs, then LEFT JOIN completions with c.passed = TRUE and keep WHERE c.staff_id IS NULL.',
    solutionSql: `SELECT
  s.staff_id,
  s.staff_name,
  m.module_code,
  m.module_name
FROM staff s
CROSS JOIN required_modules m
LEFT JOIN completions c
  ON s.staff_id = c.staff_id
 AND m.module_code = c.module_code
 AND c.passed = TRUE
WHERE s.is_active = TRUE
  AND c.staff_id IS NULL
ORDER BY s.staff_id ASC, m.module_code ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'staff',
            columns: [
              { name: 'staff_id', type: 'INT' },
              { name: 'staff_name', type: 'VARCHAR' },
              { name: 'is_active', type: 'BOOLEAN' },
            ],
            rows: [
              [1, 'Maya Lin', true],
              [2, 'Liam Cole', true],
              [3, 'Inactive User', false],
              [4, 'Sora Park', true],
            ],
          },
          {
            name: 'required_modules',
            columns: [
              { name: 'module_code', type: 'VARCHAR' },
              { name: 'module_name', type: 'VARCHAR' },
            ],
            rows: [
              ['SEC-101', 'Security Basics'],
              ['PRI-201', 'Data Privacy'],
              ['ETH-101', 'Code of Conduct'],
              ['CMP-301', 'Incident Response'],
            ],
          },
          {
            name: 'completions',
            columns: [
              { name: 'staff_id', type: 'INT' },
              { name: 'module_code', type: 'VARCHAR' },
              { name: 'passed', type: 'BOOLEAN' },
            ],
            rows: [
              [1, 'SEC-101', true],
              [1, 'PRI-201', true],
              [1, 'ETH-101', true],
              [1, 'CMP-301', true],
              [2, 'SEC-101', true],
              [2, 'PRI-201', false],
              [4, 'ETH-101', true],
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
              { name: 'staff_id', type: 'INT' },
              { name: 'staff_name', type: 'VARCHAR' },
              { name: 'is_active', type: 'BOOLEAN' },
            ],
            rows: [
              [10, 'Ava Park', true],
              [11, 'Noah Diaz', null],
              [12, 'Zoe Cruz', true],
            ],
          },
          {
            name: 'required_modules',
            columns: [
              { name: 'module_code', type: 'VARCHAR' },
              { name: 'module_name', type: 'VARCHAR' },
            ],
            rows: [
              ['AML-1', 'Compliance'],
              ['ETH-1', 'Ethics'],
            ],
          },
          {
            name: 'completions',
            columns: [
              { name: 'staff_id', type: 'INT' },
              { name: 'module_code', type: 'VARCHAR' },
              { name: 'passed', type: 'BOOLEAN' },
            ],
            rows: [
              [10, 'AML-1', null],
              [12, 'AML-1', true],
              [12, 'ETH-1', true],
              [99, 'AML-1', true],
            ],
          },
        ],
      },
    ],
  },

  // 24. Medium 4
  {
    id: 'sql-jn2-three-table-sla-breach',
    title: 'Vendor Contract SLA Breaches',
    difficulty: 'Medium',
    category: 'SQL Joins & Filtering',
    topic: '3-Table Join / Date Range + Threshold',
    description: `Vendor management identifies incidents that breached the active vendor contract SLA using \`incidents\` (\`incident_id\`, \`vendor_id\`, \`opened_date\`, \`resolution_mins\`), \`vendors\` (\`vendor_id\`, \`vendor_name\`), and \`contracts\` (\`contract_id\`, \`vendor_id\`, \`effective_from\`, \`effective_to\`, \`max_sla_mins\`).

Rules:
- Join \`incidents\` to \`vendors\` on \`vendor_id\`, and to \`contracts\` where \`i.vendor_id = c.vendor_id\` and \`i.opened_date BETWEEN c.effective_from AND c.effective_to\`.
- Keep only incidents where \`i.resolution_mins > c.max_sla_mins\`.
- Compute \`excess_mins = i.resolution_mins - c.max_sla_mins\`.
- Return exact columns: \`incident_id\`, \`vendor_name\`, \`contract_id\`, \`excess_mins\`.
- Order by \`excess_mins DESC, incident_id ASC\`.`,
    orderMatters: true,
    hint: 'Join incidents to contracts on vendor_id and opened_date BETWEEN effective_from AND effective_to, then filter resolution_mins > max_sla_mins.',
    solutionSql: `SELECT
  i.incident_id,
  v.vendor_name,
  c.contract_id,
  (i.resolution_mins - c.max_sla_mins) AS excess_mins
FROM incidents i
INNER JOIN vendors v ON i.vendor_id = v.vendor_id
INNER JOIN contracts c
  ON i.vendor_id = c.vendor_id
 AND i.opened_date BETWEEN c.effective_from AND c.effective_to
WHERE i.resolution_mins > c.max_sla_mins
ORDER BY excess_mins DESC, i.incident_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'vendors',
            columns: [
              { name: 'vendor_id', type: 'INT' },
              { name: 'vendor_name', type: 'VARCHAR' },
            ],
            rows: [
              [1, 'CloudNet'],
              [2, 'DataPipe'],
              [3, 'MailRelay'],
              [4, 'EdgeCDN'],
            ],
          },
          {
            name: 'contracts',
            columns: [
              { name: 'contract_id', type: 'INT' },
              { name: 'vendor_id', type: 'INT' },
              { name: 'effective_from', type: 'DATE' },
              { name: 'effective_to', type: 'DATE' },
              { name: 'max_sla_mins', type: 'INT' },
            ],
            rows: [
              [10, 1, '2025-01-01', '2025-03-31', 60],
              [11, 1, '2025-04-01', '2025-06-30', 30],
              [12, 2, '2025-01-01', '2025-12-31', 120],
              [13, 4, '2025-01-01', '2025-12-31', 45],
            ],
          },
          {
            name: 'incidents',
            columns: [
              { name: 'incident_id', type: 'INT' },
              { name: 'vendor_id', type: 'INT' },
              { name: 'opened_date', type: 'DATE' },
              { name: 'resolution_mins', type: 'INT' },
            ],
            rows: [
              [501, 1, '2025-02-15', 75],
              [502, 1, '2025-04-10', 55],
              [503, 2, '2025-03-01', 120],
              [504, 2, '2025-03-05', 165],
              [505, 3, '2025-03-10', 200],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'vendors',
            columns: [
              { name: 'vendor_id', type: 'INT' },
              { name: 'vendor_name', type: 'VARCHAR' },
            ],
            rows: [
              [20, 'AlphaHost'],
              [21, 'BetaDNS'],
            ],
          },
          {
            name: 'contracts',
            columns: [
              { name: 'contract_id', type: 'INT' },
              { name: 'vendor_id', type: 'INT' },
              { name: 'effective_from', type: 'DATE' },
              { name: 'effective_to', type: 'DATE' },
              { name: 'max_sla_mins', type: 'INT' },
            ],
            rows: [
              [30, 20, '2025-01-01', '2025-01-31', 45],
              [31, 21, '2025-02-01', '2025-02-28', 60],
            ],
          },
          {
            name: 'incidents',
            columns: [
              { name: 'incident_id', type: 'INT' },
              { name: 'vendor_id', type: 'INT' },
              { name: 'opened_date', type: 'DATE' },
              { name: 'resolution_mins', type: 'INT' },
            ],
            rows: [
              [602, 21, '2025-02-01', 75],
              [601, 20, '2025-01-31', 60],
              [603, 20, '2025-02-01', 90],
              [604, 21, '2025-02-15', null],
            ],
          },
        ],
      },
    ],
  },

  // 25. Hard 1
  {
    id: 'sql-jn2-shift-overlap-conflicts',
    title: 'Overlapping Guard Shift Assignments',
    difficulty: 'Hard',
    category: 'SQL Joins & Filtering',
    topic: 'Self Range Join / Interval Overlap',
    description: `Workforce scheduling flags double-booked shifts for active security guards using \`guards\` (\`guard_id\`, \`guard_name\`, \`is_active\`) and \`shifts\` (\`shift_id\`, \`guard_id\`, \`site_code\`, \`start_ts\`, \`end_ts\` as \`TIMESTAMP\`).

Rules:
- Consider only active guards (\`guards.is_active = TRUE\`).
- Find every unordered pair of distinct shifts (\`s1.shift_id < s2.shift_id\`) for the same \`guard_id\` whose half-open intervals \`[start_ts, end_ts)\` overlap: \`s1.start_ts < s2.end_ts AND s2.start_ts < s1.end_ts\`. Back-to-back touching shifts (\`s1.end_ts = s2.start_ts\`) do **not** overlap.
- Compute \`overlap_mins = CAST(DATE_DIFF('minute', GREATEST(s1.start_ts, s2.start_ts), LEAST(s1.end_ts, s2.end_ts)) AS INT)\`.
- Return exact columns: \`guard_id\`, \`guard_name\`, \`shift_id_1\`, \`shift_id_2\`, \`overlap_mins\`.
- Order by \`overlap_mins DESC, guard_id ASC, shift_id_1 ASC, shift_id_2 ASC\`.`,
    orderMatters: true,
    hint: 'Self-join shifts with s1.guard_id = s2.guard_id AND s1.shift_id < s2.shift_id AND s1.start_ts < s2.end_ts AND s2.start_ts < s1.end_ts, then use GREATEST/LEAST for overlap duration.',
    solutionSql: `SELECT
  g.guard_id,
  g.guard_name,
  s1.shift_id AS shift_id_1,
  s2.shift_id AS shift_id_2,
  CAST(
    DATE_DIFF(
      'minute',
      GREATEST(s1.start_ts, s2.start_ts),
      LEAST(s1.end_ts, s2.end_ts)
    ) AS INT
  ) AS overlap_mins
FROM shifts s1
INNER JOIN shifts s2
  ON s1.guard_id = s2.guard_id
 AND s1.shift_id < s2.shift_id
 AND s1.start_ts < s2.end_ts
 AND s2.start_ts < s1.end_ts
INNER JOIN guards g
  ON s1.guard_id = g.guard_id
WHERE g.is_active = TRUE
ORDER BY overlap_mins DESC, g.guard_id ASC, shift_id_1 ASC, shift_id_2 ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'guards',
            columns: [
              { name: 'guard_id', type: 'INT' },
              { name: 'guard_name', type: 'VARCHAR' },
              { name: 'is_active', type: 'BOOLEAN' },
            ],
            rows: [
              [1, 'Marcus Bell', true],
              [2, 'Elena Cruz', true],
              [3, 'Retired Guard', false],
              [4, 'Tariq Hasan', true],
            ],
          },
          {
            name: 'shifts',
            columns: [
              { name: 'shift_id', type: 'INT' },
              { name: 'guard_id', type: 'INT' },
              { name: 'site_code', type: 'VARCHAR' },
              { name: 'start_ts', type: 'TIMESTAMP' },
              { name: 'end_ts', type: 'TIMESTAMP' },
            ],
            rows: [
              [101, 1, 'NORTH', '2025-05-01 08:00:00', '2025-05-01 12:00:00'],
              [102, 1, 'SOUTH', '2025-05-01 11:15:00', '2025-05-01 15:00:00'],
              [103, 1, 'NORTH', '2025-05-01 15:00:00', '2025-05-01 19:00:00'],
              [104, 2, 'WEST', '2025-05-01 09:00:00', '2025-05-01 13:00:00'],
              [105, 2, 'EAST', '2025-05-01 10:00:00', '2025-05-01 12:00:00'],
              [106, 3, 'WEST', '2025-05-01 08:00:00', '2025-05-01 12:00:00'],
              [107, 3, 'EAST', '2025-05-01 09:00:00', '2025-05-01 11:00:00'],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'guards',
            columns: [
              { name: 'guard_id', type: 'INT' },
              { name: 'guard_name', type: 'VARCHAR' },
              { name: 'is_active', type: 'BOOLEAN' },
            ],
            rows: [
              [10, 'Guard A', true],
              [11, 'Guard B', true],
              [12, 'Guard C', null],
            ],
          },
          {
            name: 'shifts',
            columns: [
              { name: 'shift_id', type: 'INT' },
              { name: 'guard_id', type: 'INT' },
              { name: 'site_code', type: 'VARCHAR' },
              { name: 'start_ts', type: 'TIMESTAMP' },
              { name: 'end_ts', type: 'TIMESTAMP' },
            ],
            rows: [
              [201, 10, 'A', '2025-05-02 08:00:00', '2025-05-02 10:00:00'],
              [202, 10, 'B', '2025-05-02 09:30:00', '2025-05-02 11:30:00'],
              [203, 11, 'C', '2025-05-02 08:00:00', '2025-05-02 10:00:00'],
              [204, 11, 'D', '2025-05-02 09:30:00', '2025-05-02 12:00:00'],
              [205, 11, 'E', '2025-05-02 12:00:00', '2025-05-02 14:00:00'],
              [206, 12, 'F', '2025-05-02 08:00:00', '2025-05-02 10:00:00'],
              [207, 12, 'G', '2025-05-02 09:00:00', '2025-05-02 11:00:00'],
            ],
          },
        ],
      },
    ],
  },
];
