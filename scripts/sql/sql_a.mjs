export const SQL_PROBLEMS = [
  // ============================================================================
  // CATEGORY 1: SQL Joins & Filtering (15 problems: 8 Easy, 5 Medium, 2 Hard)
  // ============================================================================

  // 1. Easy 1
  {
    id: 'sql-unmatched-customers',
    title: 'Customers Without Orders',
    difficulty: 'Easy',
    category: 'SQL Joins & Filtering',
    topic: 'LEFT JOIN / NULL check',
    description: `Your growth team wants to run a re-engagement email campaign targeting registered customers who have never placed an order.

Using \`customers\` and \`orders\`, return all customers who have **zero** matching rows in \`orders\`.

Return exact columns: \`customer_id\`, \`full_name\`, \`signup_date\`.
Order the results by \`customer_id\` ascending.`,
    orderMatters: true,
    hint: 'Use a LEFT JOIN from customers to orders on customer_id, then filter where o.order_id IS NULL.',
    solutionSql: `SELECT c.customer_id, c.full_name, c.signup_date
FROM customers c
LEFT JOIN orders o ON c.customer_id = o.customer_id
WHERE o.order_id IS NULL
ORDER BY c.customer_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'customers',
            columns: [
              { name: 'customer_id', type: 'INT' },
              { name: 'full_name', type: 'VARCHAR' },
              { name: 'signup_date', type: 'DATE' },
            ],
            rows: [
              [101, 'Maya Lin', '2025-01-05'],
              [102, 'Liam Carter', '2025-01-12'],
              [103, 'Noah Patel', '2025-02-01'],
              [104, 'Sofia Alvarez', '2025-02-14'],
              [105, 'Ethan Brooks', '2025-03-03'],
            ],
          },
          {
            name: 'orders',
            columns: [
              { name: 'order_id', type: 'INT' },
              { name: 'customer_id', type: 'INT' },
              { name: 'order_date', type: 'DATE' },
              { name: 'total_amount', type: 'DOUBLE' },
            ],
            rows: [
              [5001, 101, '2025-01-10', 120.5],
              [5002, 101, '2025-02-15', 45.0],
              [5003, 103, '2025-02-18', 89.99],
              [5004, 105, '2025-03-10', 210.0],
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
              { name: 'full_name', type: 'VARCHAR' },
              { name: 'signup_date', type: 'DATE' },
            ],
            rows: [
              [201, 'Aria Kim', '2025-01-01'],
              [202, 'Ben Cole', '2025-01-02'],
              [203, 'Cara Diaz', '2025-01-03'],
              [204, 'Drew Fox', '2025-01-04'],
            ],
          },
          {
            name: 'orders',
            columns: [
              { name: 'order_id', type: 'INT' },
              { name: 'customer_id', type: 'INT' },
              { name: 'order_date', type: 'DATE' },
              { name: 'total_amount', type: 'DOUBLE' },
            ],
            rows: [
              [6001, 201, '2025-01-05', 0.0],
              [6002, null, '2025-01-06', 50.0],
              [6003, 999, '2025-01-07', 75.0],
              [6004, 203, '2025-01-08', null],
            ],
          },
        ],
      },
    ],
  },

  // 2. Easy 2
  {
    id: 'sql-active-paid-subscriptions',
    title: 'Active Enterprise Subscriptions',
    difficulty: 'Easy',
    category: 'SQL Joins & Filtering',
    topic: 'INNER JOIN / Multi-condition Filter',
    description: `Finance needs a list of currently active Enterprise accounts onboarded in 2025 or later for quarterly ARR verification.

Join \`accounts\` and \`subscriptions\` on \`account_id\`. Keep only rows where \`plan_tier = 'Enterprise'\`, \`is_active = TRUE\`, and \`start_date >= '2025-01-01'\`.

Return exact columns: \`account_id\`, \`company_name\`, \`plan_tier\`, \`monthly_fee\`, \`start_date\`.
Order by \`monthly_fee\` descending, then \`account_id\` ascending.`,
    orderMatters: true,
    hint: 'Use INNER JOIN on account_id and combine the three conditions with AND in the WHERE clause.',
    solutionSql: `SELECT a.account_id, a.company_name, s.plan_tier, s.monthly_fee, s.start_date
FROM accounts a
INNER JOIN subscriptions s ON a.account_id = s.account_id
WHERE s.plan_tier = 'Enterprise'
  AND s.is_active = TRUE
  AND s.start_date >= '2025-01-01'
ORDER BY s.monthly_fee DESC, a.account_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'accounts',
            columns: [
              { name: 'account_id', type: 'INT' },
              { name: 'company_name', type: 'VARCHAR' },
              { name: 'country', type: 'VARCHAR' },
            ],
            rows: [
              [1, 'Northstar Data', 'US'],
              [2, 'Kestrel Labs', 'UK'],
              [3, 'Solstice AI', 'CA'],
              [4, 'Vanguard Retail', 'US'],
              [5, 'Helios Cloud', 'DE'],
            ],
          },
          {
            name: 'subscriptions',
            columns: [
              { name: 'sub_id', type: 'INT' },
              { name: 'account_id', type: 'INT' },
              { name: 'plan_tier', type: 'VARCHAR' },
              { name: 'monthly_fee', type: 'DOUBLE' },
              { name: 'start_date', type: 'DATE' },
              { name: 'is_active', type: 'BOOLEAN' },
            ],
            rows: [
              [10, 1, 'Enterprise', 2400.0, '2025-01-01', true],
              [11, 2, 'Growth', 600.0, '2025-02-10', true],
              [12, 3, 'Enterprise', 3200.0, '2024-11-15', true],
              [13, 4, 'Enterprise', 1800.0, '2025-03-05', false],
              [14, 5, 'Enterprise', 2900.0, '2025-02-20', true],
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
              { name: 'company_name', type: 'VARCHAR' },
              { name: 'country', type: 'VARCHAR' },
            ],
            rows: [
              [10, 'Alpha Corp', 'US'],
              [20, 'Beta Corp', 'US'],
              [30, 'Gamma Corp', 'UK'],
              [40, 'Delta Corp', 'FR'],
            ],
          },
          {
            name: 'subscriptions',
            columns: [
              { name: 'sub_id', type: 'INT' },
              { name: 'account_id', type: 'INT' },
              { name: 'plan_tier', type: 'VARCHAR' },
              { name: 'monthly_fee', type: 'DOUBLE' },
              { name: 'start_date', type: 'DATE' },
              { name: 'is_active', type: 'BOOLEAN' },
            ],
            rows: [
              [101, 20, 'Enterprise', 1500.0, '2025-01-01', true],
              [102, 10, 'Enterprise', 1500.0, '2025-01-15', true],
              [103, 30, 'Enterprise', 1500.0, '2024-12-31', true],
              [104, 40, 'Enterprise', 2000.0, '2025-02-01', null],
            ],
          },
        ],
      },
    ],
  },

  // 3. Easy 3
  {
    id: 'sql-orphan-pipeline-runs',
    title: 'Orphaned Pipeline Task Runs',
    difficulty: 'Easy',
    category: 'SQL Joins & Filtering',
    topic: 'Anti-Join / Missing Foreign Key',
    description: `Data platform SREs want to clean up execution telemetry for deleted or unregistered ETL pipelines.

Find every row in \`task_runs\` whose \`pipeline_id\` does not match any row in \`pipelines\` (including rows where \`pipeline_id\` is \`NULL\`).

Return exact columns: \`run_id\`, \`pipeline_id\`, \`run_date\`, \`status\`.
Order by \`run_id\` ascending.`,
    orderMatters: true,
    hint: 'LEFT JOIN task_runs to pipelines on pipeline_id and keep rows where p.pipeline_id IS NULL.',
    solutionSql: `SELECT t.run_id, t.pipeline_id, t.run_date, t.status
FROM task_runs t
LEFT JOIN pipelines p ON t.pipeline_id = p.pipeline_id
WHERE p.pipeline_id IS NULL
ORDER BY t.run_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'pipelines',
            columns: [
              { name: 'pipeline_id', type: 'INT' },
              { name: 'pipeline_name', type: 'VARCHAR' },
              { name: 'owner_team', type: 'VARCHAR' },
            ],
            rows: [
              [1, 'ingest_orders', 'core-data'],
              [2, 'build_dim_users', 'analytics'],
              [3, 'sync_crm', 'growth'],
            ],
          },
          {
            name: 'task_runs',
            columns: [
              { name: 'run_id', type: 'INT' },
              { name: 'pipeline_id', type: 'INT' },
              { name: 'run_date', type: 'DATE' },
              { name: 'status', type: 'VARCHAR' },
            ],
            rows: [
              [901, 1, '2025-04-01', 'SUCCESS'],
              [902, 4, '2025-04-01', 'FAILED'],
              [903, 2, '2025-04-02', 'SUCCESS'],
              [904, null, '2025-04-02', 'FAILED'],
              [905, 9, '2025-04-03', 'SUCCESS'],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'pipelines',
            columns: [
              { name: 'pipeline_id', type: 'INT' },
              { name: 'pipeline_name', type: 'VARCHAR' },
              { name: 'owner_team', type: 'VARCHAR' },
            ],
            rows: [
              [10, 'nightly_agg', 'core'],
            ],
          },
          {
            name: 'task_runs',
            columns: [
              { name: 'run_id', type: 'INT' },
              { name: 'pipeline_id', type: 'INT' },
              { name: 'run_date', type: 'DATE' },
              { name: 'status', type: 'VARCHAR' },
            ],
            rows: [
              [1, 10, '2025-04-01', 'SUCCESS'],
              [2, 10, '2025-04-02', 'FAILED'],
              [3, null, '2025-04-03', 'SKIPPED'],
              [4, 99, '2025-04-04', 'FAILED'],
            ],
          },
        ],
      },
    ],
  },

  // 4. Easy 4
  {
    id: 'sql-product-category-revenue-filter',
    title: 'High-Value Electronics Line Items',
    difficulty: 'Easy',
    category: 'SQL Joins & Filtering',
    topic: 'JOIN / Computed Filter',
    description: `Merchandising wants to audit big-ticket electronics purchases.

Join \`order_items\` with \`products\` on \`product_id\`. Filter for products where \`category = 'Electronics'\` and the line total (\`quantity * unit_price\`) is **strictly greater than 500.00**.

Return exact columns: \`item_id\`, \`order_id\`, \`product_name\`, and \`ROUND(quantity * unit_price, 2) AS line_total\`.
Order by \`line_total\` descending, then \`item_id\` ascending.`,
    orderMatters: true,
    hint: 'Compute quantity * unit_price in the WHERE clause (> 500.00) and ROUND(..., 2) in the SELECT list.',
    solutionSql: `SELECT oi.item_id,
       oi.order_id,
       p.product_name,
       ROUND(oi.quantity * oi.unit_price, 2) AS line_total
FROM order_items oi
INNER JOIN products p ON oi.product_id = p.product_id
WHERE p.category = 'Electronics'
  AND oi.quantity * oi.unit_price > 500.0
ORDER BY line_total DESC, oi.item_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'products',
            columns: [
              { name: 'product_id', type: 'INT' },
              { name: 'product_name', type: 'VARCHAR' },
              { name: 'category', type: 'VARCHAR' },
            ],
            rows: [
              [1, '4K Monitor', 'Electronics'],
              [2, 'USB-C Cable', 'Electronics'],
              [3, 'Standing Desk', 'Furniture'],
              [4, 'Noise-Canceling Headphones', 'Electronics'],
            ],
          },
          {
            name: 'order_items',
            columns: [
              { name: 'item_id', type: 'INT' },
              { name: 'order_id', type: 'INT' },
              { name: 'product_id', type: 'INT' },
              { name: 'quantity', type: 'INT' },
              { name: 'unit_price', type: 'DOUBLE' },
            ],
            rows: [
              [10, 1001, 1, 2, 349.99],
              [11, 1001, 2, 3, 19.99],
              [12, 1002, 3, 1, 650.0],
              [13, 1003, 4, 2, 275.5],
              [14, 1004, 1, 1, 500.0],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'products',
            columns: [
              { name: 'product_id', type: 'INT' },
              { name: 'product_name', type: 'VARCHAR' },
              { name: 'category', type: 'VARCHAR' },
            ],
            rows: [
              [10, 'Tablet Pro', 'Electronics'],
              [20, 'Smart Speaker', 'Electronics'],
              [30, 'Office Chair', 'Furniture'],
            ],
          },
          {
            name: 'order_items',
            columns: [
              { name: 'item_id', type: 'INT' },
              { name: 'order_id', type: 'INT' },
              { name: 'product_id', type: 'INT' },
              { name: 'quantity', type: 'INT' },
              { name: 'unit_price', type: 'DOUBLE' },
            ],
            rows: [
              [1, 2001, 10, 1, 500.0],
              [2, 2002, 10, 1, 600.0],
              [3, 2003, 20, 4, 150.0],
              [4, 2004, 30, 2, 400.0],
              [5, 2005, 10, 1, null],
            ],
          },
        ],
      },
    ],
  },

  // 5. Easy 5
  {
    id: 'sql-warehouse-shipments-delayed',
    title: 'Delayed East Region Shipments',
    difficulty: 'Easy',
    category: 'SQL Joins & Filtering',
    topic: 'JOIN / Date Comparison',
    description: `Supply chain operations tracks late deliveries by fulfillment region.

Join \`shipments\` and \`warehouses\` on \`warehouse_id\`. Return shipments from warehouses where \`region = 'East'\` that were delivered strictly after their promised date (\`delivered_date > promised_date\`). Exclude shipments where \`delivered_date\` is \`NULL\`.

Return exact columns: \`shipment_id\`, \`warehouse_name\`, \`promised_date\`, \`delivered_date\`.
Order by \`delivered_date\` ascending, then \`shipment_id\` ascending.`,
    orderMatters: true,
    hint: "In SQL, comparing delivered_date > promised_date automatically excludes NULL delivered_date rows; combine with w.region = 'East'.",
    solutionSql: `SELECT s.shipment_id, w.warehouse_name, s.promised_date, s.delivered_date
FROM shipments s
INNER JOIN warehouses w ON s.warehouse_id = w.warehouse_id
WHERE w.region = 'East'
  AND s.delivered_date > s.promised_date
ORDER BY s.delivered_date ASC, s.shipment_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'warehouses',
            columns: [
              { name: 'warehouse_id', type: 'INT' },
              { name: 'warehouse_name', type: 'VARCHAR' },
              { name: 'region', type: 'VARCHAR' },
            ],
            rows: [
              [1, 'Newark Hub', 'East'],
              [2, 'Atlanta Hub', 'East'],
              [3, 'Reno Hub', 'West'],
            ],
          },
          {
            name: 'shipments',
            columns: [
              { name: 'shipment_id', type: 'INT' },
              { name: 'warehouse_id', type: 'INT' },
              { name: 'promised_date', type: 'DATE' },
              { name: 'delivered_date', type: 'DATE' },
            ],
            rows: [
              [301, 1, '2025-03-01', '2025-03-03'],
              [302, 1, '2025-03-02', '2025-03-02'],
              [303, 2, '2025-03-04', '2025-03-06'],
              [304, 3, '2025-03-01', '2025-03-05'],
              [305, 2, '2025-03-05', null],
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
              { name: 'warehouse_name', type: 'VARCHAR' },
              { name: 'region', type: 'VARCHAR' },
            ],
            rows: [
              [10, 'Boston Depot', 'East'],
              [20, 'Miami Depot', 'East'],
              [30, 'Dallas Depot', 'Central'],
            ],
          },
          {
            name: 'shipments',
            columns: [
              { name: 'shipment_id', type: 'INT' },
              { name: 'warehouse_id', type: 'INT' },
              { name: 'promised_date', type: 'DATE' },
              { name: 'delivered_date', type: 'DATE' },
            ],
            rows: [
              [405, 20, '2025-03-08', '2025-03-10'],
              [401, 10, '2025-03-09', '2025-03-10'],
              [402, 10, '2025-03-10', '2025-03-10'],
              [403, 10, '2025-03-11', '2025-03-09'],
              [404, 30, '2025-03-01', '2025-03-10'],
            ],
          },
        ],
      },
    ],
  },

  // 6. Easy 6
  {
    id: 'sql-employee-manager-lookup',
    title: 'Employees and Direct Managers',
    difficulty: 'Easy',
    category: 'SQL Joins & Filtering',
    topic: 'Self-Join (LEFT JOIN)',
    description: `HR is exporting an org-chart flat file showing each employee and their direct manager's name.

Perform a self-join on \`employees\` matching \`e.manager_id = m.emp_id\`. Keep **all** employees, returning \`NULL\` for \`manager_name\` when \`manager_id\` is \`NULL\` or has no matching employee row.

Return exact columns: \`emp_id\`, \`emp_name\`, \`department\`, \`manager_name\`.
Order by \`emp_id\` ascending.`,
    orderMatters: true,
    hint: 'Alias employees twice (e and m) and use LEFT JOIN employees m ON e.manager_id = m.emp_id.',
    solutionSql: `SELECT e.emp_id, e.emp_name, e.department, m.emp_name AS manager_name
FROM employees e
LEFT JOIN employees m ON e.manager_id = m.emp_id
ORDER BY e.emp_id ASC`,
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
              { name: 'manager_id', type: 'INT' },
            ],
            rows: [
              [1, 'Elena Vance', 'Executive', null],
              [2, 'Marcus Chen', 'Engineering', 1],
              [3, 'Priya Nair', 'Engineering', 2],
              [4, 'Lucas Meyer', 'Data', 2],
              [5, 'Hannah Cho', 'Finance', 1],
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
              { name: 'manager_id', type: 'INT' },
            ],
            rows: [
              [10, 'CEO One', 'Exec', null],
              [11, 'Orphan Dev', 'Engineering', 999],
              [12, 'Staff Eng', 'Engineering', 10],
              [13, 'Junior Eng', 'Engineering', 12],
            ],
          },
        ],
      },
    ],
  },

  // 7. Easy 7
  {
    id: 'sql-payment-reconciliation-mismatches',
    title: 'Invoice Payment Discrepancies',
    difficulty: 'Easy',
    category: 'SQL Joins & Filtering',
    topic: 'JOIN / Inequality & OR Filter',
    description: `FinOps runs a nightly reconciliation check to catch payment errors.

Join \`invoices\` and \`payments\` on \`invoice_id\`. Return every invoice-payment pair where **either** \`paid_amount IS DISTINCT FROM invoice_amount\` **or** \`status = 'FAILED'\`.

Return exact columns: \`invoice_id\`, \`payment_id\`, \`invoice_amount\`, \`paid_amount\`, \`status\`.
Order by \`invoice_id\` ascending, then \`payment_id\` ascending.`,
    orderMatters: true,
    hint: "Use IS DISTINCT FROM (so NULL paid_amount counts as a discrepancy) OR status = 'FAILED', wrapped in parentheses.",
    solutionSql: `SELECT i.invoice_id, p.payment_id, i.invoice_amount, p.paid_amount, p.status
FROM invoices i
INNER JOIN payments p ON i.invoice_id = p.invoice_id
WHERE p.paid_amount IS DISTINCT FROM i.invoice_amount
   OR p.status = 'FAILED'
ORDER BY i.invoice_id ASC, p.payment_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'invoices',
            columns: [
              { name: 'invoice_id', type: 'INT' },
              { name: 'customer_id', type: 'INT' },
              { name: 'invoice_amount', type: 'DOUBLE' },
            ],
            rows: [
              [1001, 11, 250.0],
              [1002, 12, 400.0],
              [1003, 13, 150.0],
              [1004, 14, 300.0],
            ],
          },
          {
            name: 'payments',
            columns: [
              { name: 'payment_id', type: 'INT' },
              { name: 'invoice_id', type: 'INT' },
              { name: 'paid_amount', type: 'DOUBLE' },
              { name: 'status', type: 'VARCHAR' },
            ],
            rows: [
              [1, 1001, 250.0, 'SETTLED'],
              [2, 1002, 380.0, 'SETTLED'],
              [3, 1003, 150.0, 'FAILED'],
              [4, 1004, 300.0, 'SETTLED'],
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
              { name: 'invoice_amount', type: 'DOUBLE' },
            ],
            rows: [
              [2001, 21, 500.0],
              [2002, 22, 100.0],
              [2003, 23, 200.0],
            ],
          },
          {
            name: 'payments',
            columns: [
              { name: 'payment_id', type: 'INT' },
              { name: 'invoice_id', type: 'INT' },
              { name: 'paid_amount', type: 'DOUBLE' },
              { name: 'status', type: 'VARCHAR' },
            ],
            rows: [
              [10, 2001, 500.0, 'FAILED'],
              [11, 2001, 500.0, 'SETTLED'],
              [12, 2002, null, 'PENDING'],
              [13, 2003, 200.0, 'SETTLED'],
            ],
          },
        ],
      },
    ],
  },

  // 8. Easy 8
  {
    id: 'sql-user-feature-flags',
    title: 'Beta Users Without Recent Logins',
    difficulty: 'Easy',
    category: 'SQL Joins & Filtering',
    topic: 'JOIN / NULL & Date Boundary',
    description: `Product managers want to survey users enrolled in a beta feature who have gone dormant.

Join \`users\` and \`feature_flags\` on \`user_id\`. Find users who have \`flag_name = 'new_checkout'\` with \`enabled = TRUE\`, and whose \`last_login_date\` is either \`NULL\` or strictly before \`'2025-03-01'\`.

Return exact columns: \`user_id\`, \`email\`, \`last_login_date\`.
Order by \`user_id\` ascending.`,
    orderMatters: true,
    hint: "Use (u.last_login_date IS NULL OR u.last_login_date < '2025-03-01') along with the flag_name and enabled filters.",
    solutionSql: `SELECT u.user_id, u.email, u.last_login_date
FROM users u
INNER JOIN feature_flags f ON u.user_id = f.user_id
WHERE f.flag_name = 'new_checkout'
  AND f.enabled = TRUE
  AND (u.last_login_date IS NULL OR u.last_login_date < '2025-03-01')
ORDER BY u.user_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'users',
            columns: [
              { name: 'user_id', type: 'INT' },
              { name: 'email', type: 'VARCHAR' },
              { name: 'last_login_date', type: 'DATE' },
            ],
            rows: [
              [1, 'ana@acme.io', '2025-02-10'],
              [2, 'bob@acme.io', '2025-03-05'],
              [3, 'chi@acme.io', null],
              [4, 'dan@acme.io', '2025-01-20'],
              [5, 'eva@acme.io', '2025-02-28'],
            ],
          },
          {
            name: 'feature_flags',
            columns: [
              { name: 'user_id', type: 'INT' },
              { name: 'flag_name', type: 'VARCHAR' },
              { name: 'enabled', type: 'BOOLEAN' },
            ],
            rows: [
              [1, 'new_checkout', true],
              [2, 'new_checkout', true],
              [3, 'new_checkout', true],
              [4, 'new_checkout', false],
              [5, 'dark_mode', true],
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
              { name: 'email', type: 'VARCHAR' },
              { name: 'last_login_date', type: 'DATE' },
            ],
            rows: [
              [10, 'edge1@acme.io', '2025-03-01'],
              [11, 'edge2@acme.io', '2025-02-28'],
              [12, 'edge3@acme.io', null],
            ],
          },
          {
            name: 'feature_flags',
            columns: [
              { name: 'user_id', type: 'INT' },
              { name: 'flag_name', type: 'VARCHAR' },
              { name: 'enabled', type: 'BOOLEAN' },
            ],
            rows: [
              [10, 'new_checkout', true],
              [11, 'new_checkout', true],
              [12, 'new_checkout', null],
              [12, 'new_checkout', true],
            ],
          },
        ],
      },
    ],
  },

  // 9. Medium 1
  {
    id: 'sql-full-outer-catalog-sync',
    title: 'Catalog Sync Drift Report',
    difficulty: 'Medium',
    category: 'SQL Joins & Filtering',
    topic: 'FULL OUTER JOIN / COALESCE',
    description: `Data engineering monitors catalog consistency between the backend ERP (\`erp_products\`) and the storefront (\`web_products\`).

Perform a \`FULL OUTER JOIN\` on \`sku\` and return only SKUs with drift:
- \`'MISSING_ON_WEB'\` if present in \`erp_products\` and absent in \`web_products\`
- \`'MISSING_IN_ERP'\` if present in \`web_products\` and absent in \`erp_products\`
- \`'PRICE_MISMATCH'\` if present in both tables and \`erp_products.price IS DISTINCT FROM web_products.price\`

Return exact columns:
- \`sku\` (using \`COALESCE(e.sku, w.sku)\`)
- \`product_name\` (prefer \`e.product_name\`, falling back to \`w.product_name\`)
- \`erp_price\`
- \`web_price\`
- \`drift_type\`

Order by \`sku\` ascending.`,
    orderMatters: true,
    hint: 'Use FULL OUTER JOIN on sku, classify drift_type with CASE WHEN, and exclude rows where both SKUs exist and prices are not distinct.',
    solutionSql: `SELECT COALESCE(e.sku, w.sku) AS sku,
       COALESCE(e.product_name, w.product_name) AS product_name,
       e.price AS erp_price,
       w.price AS web_price,
       CASE
         WHEN w.sku IS NULL THEN 'MISSING_ON_WEB'
         WHEN e.sku IS NULL THEN 'MISSING_IN_ERP'
         ELSE 'PRICE_MISMATCH'
       END AS drift_type
FROM erp_products e
FULL OUTER JOIN web_products w ON e.sku = w.sku
WHERE e.sku IS NULL
   OR w.sku IS NULL
   OR e.price IS DISTINCT FROM w.price
ORDER BY sku ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'erp_products',
            columns: [
              { name: 'sku', type: 'VARCHAR' },
              { name: 'product_name', type: 'VARCHAR' },
              { name: 'price', type: 'DOUBLE' },
            ],
            rows: [
              ['SKU-101', 'Mechanical Keyboard', 129.0],
              ['SKU-102', 'Wireless Mouse', 49.0],
              ['SKU-103', 'USB Hub', 35.0],
              ['SKU-104', 'Laptop Stand', 59.0],
            ],
          },
          {
            name: 'web_products',
            columns: [
              { name: 'sku', type: 'VARCHAR' },
              { name: 'product_name', type: 'VARCHAR' },
              { name: 'price', type: 'DOUBLE' },
            ],
            rows: [
              ['SKU-101', 'Mechanical Keyboard', 129.0],
              ['SKU-102', 'Wireless Mouse', 39.0],
              ['SKU-104', 'Laptop Stand', 59.0],
              ['SKU-105', 'Webcam HD', 89.0],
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
              { name: 'price', type: 'DOUBLE' },
            ],
            rows: [
              ['A-01', 'Item A', null],
              ['A-02', 'Item B', 10.0],
              ['A-03', 'Item C', null],
            ],
          },
          {
            name: 'web_products',
            columns: [
              { name: 'sku', type: 'VARCHAR' },
              { name: 'product_name', type: 'VARCHAR' },
              { name: 'price', type: 'DOUBLE' },
            ],
            rows: [
              ['A-01', 'Item A', null],
              ['A-02', 'Item B', null],
              ['A-04', 'Item D', 25.0],
            ],
          },
        ],
      },
    ],
  },

  // 10. Medium 2
  {
    id: 'sql-date-range-promo-orders',
    title: 'Orders Matched to Active Promotions',
    difficulty: 'Medium',
    category: 'SQL Joins & Filtering',
    topic: 'Range JOIN (BETWEEN)',
    description: `Marketing attribution matches each order to an active category promotion.

Join \`orders\` (keeping all orders via \`LEFT JOIN\`) with \`promotions\` where \`o.category = p.category\` and \`o.order_date BETWEEN p.start_date AND p.end_date\`. (At most one promotion is active per category on any date.)

If no promotion matches, return \`NULL\` for \`promo_code\` and \`0\` for \`discount_pct\`. Compute \`net_amount\` as \`ROUND(gross_amount * (1 - COALESCE(discount_pct, 0) / 100.0), 2)\`.

Return exact columns: \`order_id\`, \`order_date\`, \`promo_code\`, \`discount_pct\`, \`net_amount\`.
Order by \`order_id\` ascending.`,
    orderMatters: true,
    hint: 'Put both o.category = p.category AND o.order_date BETWEEN p.start_date AND p.end_date inside the LEFT JOIN ... ON clause.',
    solutionSql: `SELECT o.order_id,
       o.order_date,
       p.promo_code,
       COALESCE(p.discount_pct, 0) AS discount_pct,
       ROUND(o.gross_amount * (1 - COALESCE(p.discount_pct, 0) / 100.0), 2) AS net_amount
FROM orders o
LEFT JOIN promotions p
  ON o.category = p.category
 AND o.order_date BETWEEN p.start_date AND p.end_date
ORDER BY o.order_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'orders',
            columns: [
              { name: 'order_id', type: 'INT' },
              { name: 'category', type: 'VARCHAR' },
              { name: 'order_date', type: 'DATE' },
              { name: 'gross_amount', type: 'DOUBLE' },
            ],
            rows: [
              [1, 'Apparel', '2025-05-01', 100.0],
              [2, 'Apparel', '2025-05-05', 200.0],
              [3, 'Books', '2025-05-03', 50.0],
              [4, 'Electronics', '2025-05-03', 400.0],
            ],
          },
          {
            name: 'promotions',
            columns: [
              { name: 'promo_code', type: 'VARCHAR' },
              { name: 'category', type: 'VARCHAR' },
              { name: 'start_date', type: 'DATE' },
              { name: 'end_date', type: 'DATE' },
              { name: 'discount_pct', type: 'INT' },
            ],
            rows: [
              ['MAYAPP20', 'Apparel', '2025-05-01', '2025-05-04', 20],
              ['BOOK10', 'Books', '2025-05-02', '2025-05-10', 10],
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
              { name: 'category', type: 'VARCHAR' },
              { name: 'order_date', type: 'DATE' },
              { name: 'gross_amount', type: 'DOUBLE' },
            ],
            rows: [
              [10, 'Home', '2025-06-01', 99.99],
              [11, 'Home', '2025-06-07', 150.0],
              [12, 'Home', '2025-06-08', 80.0],
              [13, 'Toys', '2025-06-03', 40.0],
            ],
          },
          {
            name: 'promotions',
            columns: [
              { name: 'promo_code', type: 'VARCHAR' },
              { name: 'category', type: 'VARCHAR' },
              { name: 'start_date', type: 'DATE' },
              { name: 'end_date', type: 'DATE' },
              { name: 'discount_pct', type: 'INT' },
            ],
            rows: [
              ['HOME15', 'Home', '2025-06-01', '2025-06-07', 15],
            ],
          },
        ],
      },
    ],
  },

  // 11. Medium 3
  {
    id: 'sql-customers-bought-a-not-b',
    title: 'Cross-Sell Targets: Core Without Addon',
    difficulty: 'Medium',
    category: 'SQL Joins & Filtering',
    topic: 'EXISTS & NOT EXISTS',
    description: `Growth marketing wants to upsell \`'AI Addon'\` to customers who already use \`'Cloud Core'\`.

Find every distinct customer in \`customers\` who:
1. Has at least one \`'COMPLETED'\` order in \`orders\` containing \`'Cloud Core'\` in \`order_items\`, AND
2. Has **never** had a \`'COMPLETED'\` order containing \`'AI Addon'\` in \`order_items\`.

Note: \`'CANCELLED'\` orders do **not** count toward either condition.

Return exact columns: \`customer_id\`, \`customer_name\`.
Order by \`customer_id\` ascending.`,
    orderMatters: true,
    hint: "Use EXISTS for completed 'Cloud Core' orders and NOT EXISTS for completed 'AI Addon' orders.",
    solutionSql: `SELECT c.customer_id, c.customer_name
FROM customers c
WHERE EXISTS (
  SELECT 1
  FROM orders o
  INNER JOIN order_items oi ON o.order_id = oi.order_id
  WHERE o.customer_id = c.customer_id
    AND o.status = 'COMPLETED'
    AND oi.product_name = 'Cloud Core'
)
AND NOT EXISTS (
  SELECT 1
  FROM orders o
  INNER JOIN order_items oi ON o.order_id = oi.order_id
  WHERE o.customer_id = c.customer_id
    AND o.status = 'COMPLETED'
    AND oi.product_name = 'AI Addon'
)
ORDER BY c.customer_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'customers',
            columns: [
              { name: 'customer_id', type: 'INT' },
              { name: 'customer_name', type: 'VARCHAR' },
            ],
            rows: [
              [1, 'Acme Corp'],
              [2, 'Beacon IO'],
              [3, 'Cascade Data'],
              [4, 'Driftwood Analytics'],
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
              [104, 3, 'CANCELLED'],
              [105, 4, 'COMPLETED'],
            ],
          },
          {
            name: 'order_items',
            columns: [
              { name: 'order_id', type: 'INT' },
              { name: 'product_name', type: 'VARCHAR' },
            ],
            rows: [
              [101, 'Cloud Core'],
              [102, 'Cloud Core'],
              [103, 'Cloud Core'],
              [103, 'AI Addon'],
              [104, 'Cloud Core'],
              [105, 'AI Addon'],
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
              { name: 'customer_name', type: 'VARCHAR' },
            ],
            rows: [
              [10, 'Zenith Ops'],
              [11, 'Apex Systems'],
              [12, 'Orbit Labs'],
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
              [201, 10, 'COMPLETED'],
              [202, 10, 'CANCELLED'],
              [203, 11, 'COMPLETED'],
              [204, 11, 'COMPLETED'],
              [205, 12, 'COMPLETED'],
            ],
          },
          {
            name: 'order_items',
            columns: [
              { name: 'order_id', type: 'INT' },
              { name: 'product_name', type: 'VARCHAR' },
            ],
            rows: [
              [201, 'Cloud Core'],
              [202, 'AI Addon'],
              [203, 'Cloud Core'],
              [204, 'AI Addon'],
              [205, 'Storage Pack'],
            ],
          },
        ],
      },
    ],
  },

  // 12. Medium 4
  {
    id: 'sql-multi-hop-shipment-tracking',
    title: 'Undelivered FastShip SLA Breaches',
    difficulty: 'Medium',
    category: 'SQL Joins & Filtering',
    topic: 'Filtering + Anti-Join on Events',
    description: `Logistics ops is investigating delayed parcels handled by \`'FastShip'\`.

From \`orders\`, find orders where:
- \`carrier = 'FastShip'\`
- \`shipped_date <= '2025-02-10'\`
- There is **no** event in \`tracking_events\` for that \`order_id\` with \`event_type = 'DELIVERED'\` (include orders that have other events like \`'IN_TRANSIT'\` or no events at all).

Return exact columns: \`order_id\`, \`customer_id\`, \`shipped_date\`.
Order by \`shipped_date\` ascending, then \`order_id\` ascending.`,
    orderMatters: true,
    hint: "Filter orders by carrier and shipped_date, then use NOT EXISTS (or LEFT JOIN with event_type = 'DELIVERED' in ON) to exclude delivered orders.",
    solutionSql: `SELECT o.order_id, o.customer_id, o.shipped_date
FROM orders o
WHERE o.carrier = 'FastShip'
  AND o.shipped_date <= '2025-02-10'
  AND NOT EXISTS (
    SELECT 1
    FROM tracking_events te
    WHERE te.order_id = o.order_id
      AND te.event_type = 'DELIVERED'
  )
ORDER BY o.shipped_date ASC, o.order_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'orders',
            columns: [
              { name: 'order_id', type: 'INT' },
              { name: 'customer_id', type: 'INT' },
              { name: 'shipped_date', type: 'DATE' },
              { name: 'carrier', type: 'VARCHAR' },
            ],
            rows: [
              [501, 1, '2025-02-05', 'FastShip'],
              [502, 2, '2025-02-06', 'FastShip'],
              [503, 3, '2025-02-08', 'FastShip'],
              [504, 4, '2025-02-12', 'FastShip'],
              [505, 5, '2025-02-04', 'SlowPost'],
            ],
          },
          {
            name: 'tracking_events',
            columns: [
              { name: 'event_id', type: 'INT' },
              { name: 'order_id', type: 'INT' },
              { name: 'event_type', type: 'VARCHAR' },
              { name: 'event_date', type: 'DATE' },
            ],
            rows: [
              [1, 501, 'IN_TRANSIT', '2025-02-06'],
              [2, 501, 'DELIVERED', '2025-02-09'],
              [3, 502, 'IN_TRANSIT', '2025-02-07'],
              [4, 502, 'EXCEPTION', '2025-02-10'],
              [5, 505, 'IN_TRANSIT', '2025-02-05'],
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
              { name: 'shipped_date', type: 'DATE' },
              { name: 'carrier', type: 'VARCHAR' },
            ],
            rows: [
              [602, 12, '2025-02-10', 'FastShip'],
              [601, 11, '2025-02-10', 'FastShip'],
              [603, 13, '2025-02-09', 'FastShip'],
              [604, 14, '2025-02-11', 'FastShip'],
            ],
          },
          {
            name: 'tracking_events',
            columns: [
              { name: 'event_id', type: 'INT' },
              { name: 'order_id', type: 'INT' },
              { name: 'event_type', type: 'VARCHAR' },
              { name: 'event_date', type: 'DATE' },
            ],
            rows: [
              [10, 603, 'PICKED_UP', '2025-02-09'],
              [11, 603, 'DELIVERED', '2025-02-12'],
              [12, 602, null, '2025-02-10'],
            ],
          },
        ],
      },
    ],
  },

  // 13. Medium 5
  {
    id: 'sql-same-day-duplicate-clicks',
    title: 'Rapid Duplicate Ad Click Detection',
    difficulty: 'Medium',
    category: 'SQL Joins & Filtering',
    topic: 'Non-Equi Self-Join',
    description: `Ad-tech fraud engineering flags rapid repeated clicks on the same campaign by the same user.

Join \`ad_clicks\` to itself (\`c1\` and \`c2\`) to find pairs of distinct clicks where:
- \`c1.user_id = c2.user_id\` and \`c1.campaign_id = c2.campaign_id\`
- \`c1.click_id < c2.click_id\`
- \`c2.click_epoch >= c1.click_epoch\` and \`(c2.click_epoch - c1.click_epoch) <= 60\`

Return exact columns: \`user_id\`, \`campaign_id\`, \`first_click_id\`, \`second_click_id\`, and \`(c2.click_epoch - c1.click_epoch) AS seconds_apart\`.
Order by \`user_id\` ascending, \`first_click_id\` ascending, \`second_click_id\` ascending.`,
    orderMatters: true,
    hint: 'Self-join ad_clicks c1 and c2 on matching user_id and campaign_id with c1.click_id < c2.click_id and c2.click_epoch - c1.click_epoch BETWEEN 0 AND 60.',
    solutionSql: `SELECT c1.user_id,
       c1.campaign_id,
       c1.click_id AS first_click_id,
       c2.click_id AS second_click_id,
       (c2.click_epoch - c1.click_epoch) AS seconds_apart
FROM ad_clicks c1
INNER JOIN ad_clicks c2
  ON c1.user_id = c2.user_id
 AND c1.campaign_id = c2.campaign_id
 AND c1.click_id < c2.click_id
WHERE c2.click_epoch >= c1.click_epoch
  AND (c2.click_epoch - c1.click_epoch) <= 60
ORDER BY c1.user_id ASC, first_click_id ASC, second_click_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'ad_clicks',
            columns: [
              { name: 'click_id', type: 'INT' },
              { name: 'user_id', type: 'INT' },
              { name: 'campaign_id', type: 'INT' },
              { name: 'click_epoch', type: 'INT' },
            ],
            rows: [
              [1, 50, 900, 1700000000],
              [2, 50, 900, 1700000045],
              [3, 50, 901, 1700000050],
              [4, 51, 900, 1700000100],
              [5, 51, 900, 1700000161],
              [6, 52, 900, 1700000200],
              [7, 52, 900, 1700000260],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'ad_clicks',
            columns: [
              { name: 'click_id', type: 'INT' },
              { name: 'user_id', type: 'INT' },
              { name: 'campaign_id', type: 'INT' },
              { name: 'click_epoch', type: 'INT' },
            ],
            rows: [
              [10, 70, 1, 1000],
              [11, 70, 1, 1000],
              [12, 70, 1, 1055],
              [13, 70, 1, 1061],
              [14, 71, 2, 2000],
            ],
          },
        ],
      },
    ],
  },

  // 14. Hard 1
  {
    id: 'sql-mutual-follows-recommendation',
    title: 'Mutual Friends Not Sharing a Group',
    difficulty: 'Hard',
    category: 'SQL Joins & Filtering',
    topic: 'Symmetric Self-Join & Anti-Join',
    description: `Community engineering wants to suggest shared interest groups to pairs of active users who mutually follow each other but are not yet in any group together.

Find distinct unordered pairs \`(user_a, user_b)\` with \`user_a < user_b\` such that:
1. \`user_a\` follows \`user_b\` **and** \`user_b\` follows \`user_a\` in \`follows\`,
2. Both users have \`is_active = TRUE\` in \`users\`, and
3. There is **no** \`group_id\` in \`group_members\` that contains both \`user_a\` and \`user_b\`.

Return exact columns: \`user_a\`, \`user_b\`, \`username_a\`, \`username_b\`.
Order by \`user_a\` ascending, then \`user_b\` ascending.`,
    orderMatters: true,
    hint: 'Join follows f1 to follows f2 on f1.follower_id = f2.followee_id AND f1.followee_id = f2.follower_id with f1.follower_id < f1.followee_id, join users twice for active status, and use NOT EXISTS on two aliases of group_members.',
    solutionSql: `SELECT f1.follower_id AS user_a,
       f1.followee_id AS user_b,
       ua.username AS username_a,
       ub.username AS username_b
FROM follows f1
INNER JOIN follows f2
  ON f1.follower_id = f2.followee_id
 AND f1.followee_id = f2.follower_id
INNER JOIN users ua
  ON f1.follower_id = ua.user_id
 AND ua.is_active = TRUE
INNER JOIN users ub
  ON f1.followee_id = ub.user_id
 AND ub.is_active = TRUE
WHERE f1.follower_id < f1.followee_id
  AND NOT EXISTS (
    SELECT 1
    FROM group_members ga
    INNER JOIN group_members gb
      ON ga.group_id = gb.group_id
    WHERE ga.user_id = f1.follower_id
      AND gb.user_id = f1.followee_id
  )
ORDER BY user_a ASC, user_b ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'users',
            columns: [
              { name: 'user_id', type: 'INT' },
              { name: 'username', type: 'VARCHAR' },
              { name: 'is_active', type: 'BOOLEAN' },
            ],
            rows: [
              [1, 'alice', true],
              [2, 'bob', true],
              [3, 'carol', true],
              [4, 'dave', false],
              [5, 'erin', true],
            ],
          },
          {
            name: 'follows',
            columns: [
              { name: 'follower_id', type: 'INT' },
              { name: 'followee_id', type: 'INT' },
            ],
            rows: [
              [1, 2],
              [2, 1],
              [1, 3],
              [3, 1],
              [2, 4],
              [4, 2],
              [3, 5],
            ],
          },
          {
            name: 'group_members',
            columns: [
              { name: 'group_id', type: 'INT' },
              { name: 'user_id', type: 'INT' },
            ],
            rows: [
              [10, 1],
              [10, 2],
              [20, 3],
              [30, 5],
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
              { name: 'is_active', type: 'BOOLEAN' },
            ],
            rows: [
              [10, 'u10', true],
              [20, 'u20', true],
              [30, 'u30', true],
              [40, 'u40', null],
            ],
          },
          {
            name: 'follows',
            columns: [
              { name: 'follower_id', type: 'INT' },
              { name: 'followee_id', type: 'INT' },
            ],
            rows: [
              [10, 20],
              [20, 10],
              [10, 30],
              [30, 10],
              [20, 30],
              [30, 20],
              [10, 40],
              [40, 10],
            ],
          },
          {
            name: 'group_members',
            columns: [
              { name: 'group_id', type: 'INT' },
              { name: 'user_id', type: 'INT' },
            ],
            rows: [
              [100, 10],
              [100, 20],
              [101, 30],
            ],
          },
        ],
      },
    ],
  },

  // 15. Hard 2
  {
    id: 'sql-exchange-rate-asof-join',
    title: 'Transaction USD Conversion via Effective Rate',
    difficulty: 'Hard',
    category: 'SQL Joins & Filtering',
    topic: 'Temporal / As-Of Join',
    description: `Fintech accounting converts multi-currency transactions to USD using the most recent exchange rate effective **on or before** each transaction date.

For every row in \`transactions\`, find the matching row \`r1\` in \`fx_rates\` with the same \`currency\` and the latest \`effective_date <= tx_date\` (at most one rate exists per currency per date). If no rate exists on or before \`tx_date\`, keep the transaction with \`NULL\` for \`rate_to_usd\` and \`usd_amount\`.

Compute \`usd_amount\` as \`ROUND(local_amount * rate_to_usd, 2)\`.

Return exact columns: \`tx_id\`, \`currency\`, \`tx_date\`, \`local_amount\`, \`rate_to_usd\`, \`usd_amount\`.
Order by \`tx_id\` ascending.`,
    orderMatters: true,
    hint: 'LEFT JOIN transactions t to fx_rates r1 on t.currency = r1.currency AND r1.effective_date <= t.tx_date, then filter in WHERE for r1.effective_date IS NULL OR NOT EXISTS (a newer rate r2 <= t.tx_date).',
    solutionSql: `SELECT t.tx_id,
       t.currency,
       t.tx_date,
       t.local_amount,
       r1.rate_to_usd,
       ROUND(t.local_amount * r1.rate_to_usd, 2) AS usd_amount
FROM transactions t
LEFT JOIN fx_rates r1
  ON t.currency = r1.currency
 AND r1.effective_date <= t.tx_date
WHERE r1.effective_date IS NULL
   OR NOT EXISTS (
     SELECT 1
     FROM fx_rates r2
     WHERE r2.currency = r1.currency
       AND r2.effective_date > r1.effective_date
       AND r2.effective_date <= t.tx_date
   )
ORDER BY t.tx_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'transactions',
            columns: [
              { name: 'tx_id', type: 'INT' },
              { name: 'currency', type: 'VARCHAR' },
              { name: 'tx_date', type: 'DATE' },
              { name: 'local_amount', type: 'DOUBLE' },
            ],
            rows: [
              [1, 'EUR', '2025-01-05', 100.0],
              [2, 'EUR', '2025-01-15', 200.0],
              [3, 'GBP', '2025-01-10', 150.0],
              [4, 'JPY', '2025-01-08', 10000.0],
            ],
          },
          {
            name: 'fx_rates',
            columns: [
              { name: 'currency', type: 'VARCHAR' },
              { name: 'effective_date', type: 'DATE' },
              { name: 'rate_to_usd', type: 'DOUBLE' },
            ],
            rows: [
              ['EUR', '2025-01-01', 1.08],
              ['EUR', '2025-01-10', 1.1],
              ['EUR', '2025-01-20', 1.12],
              ['GBP', '2025-01-10', 1.25],
              ['JPY', '2025-01-01', 0.0068],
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
              { name: 'tx_id', type: 'INT' },
              { name: 'currency', type: 'VARCHAR' },
              { name: 'tx_date', type: 'DATE' },
              { name: 'local_amount', type: 'DOUBLE' },
            ],
            rows: [
              [10, 'CAD', '2025-02-01', 300.0],
              [11, 'CAD', '2025-02-05', 300.0],
              [12, 'CAD', '2025-02-15', 300.0],
              [13, 'CHF', '2025-02-10', 120.0],
            ],
          },
          {
            name: 'fx_rates',
            columns: [
              { name: 'currency', type: 'VARCHAR' },
              { name: 'effective_date', type: 'DATE' },
              { name: 'rate_to_usd', type: 'DOUBLE' },
            ],
            rows: [
              ['CAD', '2025-02-05', 0.72],
              ['CAD', '2025-02-10', 0.74],
              ['CAD', '2025-02-20', 0.75],
            ],
          },
        ],
      },
    ],
  },

  // ============================================================================
  // CATEGORY 2: Aggregations & Group By (10 problems: 5 Easy, 4 Medium, 1 Hard)
  // ============================================================================

  // 16. Easy 1
  {
    id: 'sql-daily-order-metrics',
    title: 'Daily Completed Order Summary',
    difficulty: 'Easy',
    category: 'Aggregations & Group By',
    topic: 'GROUP BY / SUM & AVG',
    description: `Executive leadership monitors daily e-commerce performance from \`orders\`.

Consider **only** rows where \`status = 'COMPLETED'\`. Group by \`order_date\` and compute:
- \`order_count\`: number of completed orders
- \`total_revenue\`: \`ROUND(SUM(amount), 2)\`
- \`avg_order_value\`: \`ROUND(AVG(amount), 2)\`

Return exact columns: \`order_date\`, \`order_count\`, \`total_revenue\`, \`avg_order_value\`.
Order by \`order_date\` ascending.`,
    orderMatters: true,
    hint: "Filter WHERE status = 'COMPLETED' before grouping by order_date.",
    solutionSql: `SELECT order_date,
       COUNT(*) AS order_count,
       ROUND(SUM(amount), 2) AS total_revenue,
       ROUND(AVG(amount), 2) AS avg_order_value
FROM orders
WHERE status = 'COMPLETED'
GROUP BY order_date
ORDER BY order_date ASC`,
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
              { name: 'amount', type: 'DOUBLE' },
            ],
            rows: [
              [1, 10, '2025-04-01', 'COMPLETED', 100.0],
              [2, 11, '2025-04-01', 'COMPLETED', 150.5],
              [3, 12, '2025-04-01', 'CANCELLED', 300.0],
              [4, 13, '2025-04-02', 'COMPLETED', 80.0],
              [5, 14, '2025-04-03', 'CANCELLED', 50.0],
              [6, 15, '2025-04-04', 'COMPLETED', 210.33],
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
              { name: 'amount', type: 'DOUBLE' },
            ],
            rows: [
              [10, 1, '2025-04-10', 'COMPLETED', 10.0],
              [11, 2, '2025-04-10', 'COMPLETED', 20.0],
              [12, 3, '2025-04-10', 'COMPLETED', null],
              [13, 4, '2025-04-11', 'REFUNDED', 99.0],
            ],
          },
        ],
      },
    ],
  },

  // 17. Easy 2
  {
    id: 'sql-category-stock-summary',
    title: 'Inventory Value by Warehouse and Category',
    difficulty: 'Easy',
    category: 'Aggregations & Group By',
    topic: 'Multi-Column GROUP BY',
    description: `Warehouse finance needs a valuation snapshot of active stock on hand.

From \`inventory\`, exclude discontinued items (\`is_discontinued = FALSE\`). Group by \`warehouse_code\` and \`category\`, computing:
- \`total_units\`: \`SUM(qty_on_hand)\`
- \`inventory_value\`: \`ROUND(SUM(qty_on_hand * unit_cost), 2)\`

Return exact columns: \`warehouse_code\`, \`category\`, \`total_units\`, \`inventory_value\`.
Order by \`warehouse_code\` ascending, \`inventory_value\` descending, then \`category\` ascending.`,
    orderMatters: true,
    hint: 'Filter WHERE is_discontinued = FALSE, then GROUP BY warehouse_code, category.',
    solutionSql: `SELECT warehouse_code,
       category,
       SUM(qty_on_hand) AS total_units,
       ROUND(SUM(qty_on_hand * unit_cost), 2) AS inventory_value
FROM inventory
WHERE is_discontinued = FALSE
GROUP BY warehouse_code, category
ORDER BY warehouse_code ASC, inventory_value DESC, category ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'inventory',
            columns: [
              { name: 'sku', type: 'VARCHAR' },
              { name: 'warehouse_code', type: 'VARCHAR' },
              { name: 'category', type: 'VARCHAR' },
              { name: 'qty_on_hand', type: 'INT' },
              { name: 'unit_cost', type: 'DOUBLE' },
              { name: 'is_discontinued', type: 'BOOLEAN' },
            ],
            rows: [
              ['S1', 'WH-E', 'Audio', 10, 45.0, false],
              ['S2', 'WH-E', 'Audio', 5, 120.0, false],
              ['S3', 'WH-E', 'Cables', 100, 3.5, false],
              ['S4', 'WH-E', 'Audio', 50, 80.0, true],
              ['S5', 'WH-W', 'Cables', 40, 4.0, false],
              ['S6', 'WH-W', 'Monitors', 4, 250.0, false],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'inventory',
            columns: [
              { name: 'sku', type: 'VARCHAR' },
              { name: 'warehouse_code', type: 'VARCHAR' },
              { name: 'category', type: 'VARCHAR' },
              { name: 'qty_on_hand', type: 'INT' },
              { name: 'unit_cost', type: 'DOUBLE' },
              { name: 'is_discontinued', type: 'BOOLEAN' },
            ],
            rows: [
              ['X1', 'WH-A', 'Tools', 10, 20.0, false],
              ['X2', 'WH-A', 'Apparel', 20, 10.0, false],
              ['X3', 'WH-A', 'ZeroStock', 0, 50.0, false],
              ['X4', 'WH-B', 'Legacy', 15, 30.0, null],
            ],
          },
        ],
      },
    ],
  },

  // 18. Easy 3
  {
    id: 'sql-high-spend-customers-having',
    title: 'High-Value Repeat Customers',
    difficulty: 'Easy',
    category: 'Aggregations & Group By',
    topic: 'GROUP BY / HAVING',
    description: `Loyalty operations qualifies customers for VIP perks based on paid order volume and spend.

From \`orders\`, consider only rows where \`status = 'PAID'\`. Group by \`customer_id\` and keep customers with **at least 3** paid orders (\`COUNT(*) >= 3\`) **and** total paid spend **>= 1000.00**.

Return exact columns: \`customer_id\`, \`paid_orders\`, and \`ROUND(SUM(amount), 2) AS total_spend\`.
Order by \`total_spend\` descending, then \`customer_id\` ascending.`,
    orderMatters: true,
    hint: "Filter WHERE status = 'PAID', GROUP BY customer_id, and apply HAVING COUNT(*) >= 3 AND SUM(amount) >= 1000.0.",
    solutionSql: `SELECT customer_id,
       COUNT(*) AS paid_orders,
       ROUND(SUM(amount), 2) AS total_spend
FROM orders
WHERE status = 'PAID'
GROUP BY customer_id
HAVING COUNT(*) >= 3
   AND SUM(amount) >= 1000.0
ORDER BY total_spend DESC, customer_id ASC`,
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
              { name: 'amount', type: 'DOUBLE' },
            ],
            rows: [
              [1, 101, 'PAID', 400.0],
              [2, 101, 'PAID', 350.0],
              [3, 101, 'PAID', 500.0],
              [4, 102, 'PAID', 600.0],
              [5, 102, 'PAID', 600.0],
              [6, 103, 'PAID', 200.0],
              [7, 103, 'PAID', 300.0],
              [8, 103, 'PAID', 400.0],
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
              { name: 'amount', type: 'DOUBLE' },
            ],
            rows: [
              [10, 202, 'PAID', 400.0],
              [11, 202, 'PAID', 400.0],
              [12, 202, 'PAID', 200.0],
              [13, 201, 'PAID', 500.0],
              [14, 201, 'PAID', 250.0],
              [15, 201, 'PAID', 250.0],
              [16, 203, 'PAID', 500.0],
              [17, 203, 'PAID', 500.0],
              [18, 203, 'REFUNDED', 500.0],
            ],
          },
        ],
      },
    ],
  },

  // 19. Easy 4
  {
    id: 'sql-distinct-active-users-per-plan',
    title: 'Distinct Active Users per Subscription Tier',
    difficulty: 'Easy',
    category: 'Aggregations & Group By',
    topic: 'COUNT(DISTINCT)',
    description: `Product telemetry measures engagement across subscription tiers for April 2025.

From \`login_events\`, include only events with \`login_date BETWEEN '2025-04-01' AND '2025-04-30'\`. Group by \`plan_tier\` and compute:
- \`total_logins\`: total login events (\`COUNT(*)\`)
- \`unique_users\`: distinct users (\`COUNT(DISTINCT user_id)\`)

Return exact columns: \`plan_tier\`, \`total_logins\`, \`unique_users\`.
Order by \`unique_users\` descending, then \`plan_tier\` ascending.`,
    orderMatters: true,
    hint: "Filter login_date BETWEEN '2025-04-01' AND '2025-04-30', group by plan_tier, and use COUNT(*) and COUNT(DISTINCT user_id).",
    solutionSql: `SELECT plan_tier,
       COUNT(*) AS total_logins,
       COUNT(DISTINCT user_id) AS unique_users
FROM login_events
WHERE login_date BETWEEN '2025-04-01' AND '2025-04-30'
GROUP BY plan_tier
ORDER BY unique_users DESC, plan_tier ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'login_events',
            columns: [
              { name: 'event_id', type: 'INT' },
              { name: 'user_id', type: 'INT' },
              { name: 'plan_tier', type: 'VARCHAR' },
              { name: 'login_date', type: 'DATE' },
            ],
            rows: [
              [1, 10, 'Pro', '2025-04-01'],
              [2, 10, 'Pro', '2025-04-12'],
              [3, 11, 'Pro', '2025-04-15'],
              [4, 12, 'Free', '2025-04-05'],
              [5, 13, 'Free', '2025-04-20'],
              [6, 14, 'Free', '2025-04-30'],
              [7, 15, 'Enterprise', '2025-03-31'],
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
              { name: 'event_id', type: 'INT' },
              { name: 'user_id', type: 'INT' },
              { name: 'plan_tier', type: 'VARCHAR' },
              { name: 'login_date', type: 'DATE' },
            ],
            rows: [
              [10, 1, 'Starter', '2025-04-01'],
              [11, 1, 'Starter', '2025-04-02'],
              [12, 2, 'Business', '2025-04-30'],
              [13, 3, 'Enterprise', '2025-05-01'],
              [14, null, 'Starter', '2025-04-10'],
            ],
          },
        ],
      },
    ],
  },

  // 20. Easy 5
  {
    id: 'sql-support-ticket-sla-range',
    title: 'Support Ticket Resolution Times by Priority',
    difficulty: 'Easy',
    category: 'Aggregations & Group By',
    topic: 'MIN / MAX / AVG Aggregation',
    description: `Customer support leads review ticket turnaround times across priority queues.

From \`tickets\`, exclude unresolved tickets (\`resolved_hours IS NOT NULL\`). Group by \`priority\` and compute:
- \`resolved_count\`: \`COUNT(*)\`
- \`min_hours\`: \`MIN(resolved_hours)\`
- \`max_hours\`: \`MAX(resolved_hours)\`
- \`avg_hours\`: \`ROUND(AVG(resolved_hours), 2)\`

Return exact columns: \`priority\`, \`resolved_count\`, \`min_hours\`, \`max_hours\`, \`avg_hours\`.
Order by \`avg_hours\` descending, then \`priority\` ascending.`,
    orderMatters: true,
    hint: 'Filter WHERE resolved_hours IS NOT NULL so priority groups with only unresolved tickets are omitted, then aggregate with COUNT, MIN, MAX, and ROUND(AVG(...), 2).',
    solutionSql: `SELECT priority,
       COUNT(*) AS resolved_count,
       MIN(resolved_hours) AS min_hours,
       MAX(resolved_hours) AS max_hours,
       ROUND(AVG(resolved_hours), 2) AS avg_hours
FROM tickets
WHERE resolved_hours IS NOT NULL
GROUP BY priority
ORDER BY avg_hours DESC, priority ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'tickets',
            columns: [
              { name: 'ticket_id', type: 'INT' },
              { name: 'priority', type: 'VARCHAR' },
              { name: 'resolved_hours', type: 'DOUBLE' },
            ],
            rows: [
              [1, 'Urgent', 1.5],
              [2, 'Urgent', 2.5],
              [3, 'High', 4.0],
              [4, 'High', 7.0],
              [5, 'High', 10.0],
              [6, 'Low', 24.0],
              [7, 'Low', null],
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
              { name: 'priority', type: 'VARCHAR' },
              { name: 'resolved_hours', type: 'DOUBLE' },
            ],
            rows: [
              [10, 'Medium', 6.0],
              [11, 'Medium', 6.0],
              [12, 'High', 3.0],
              [13, 'High', 9.0],
              [14, 'Low', null],
            ],
          },
        ],
      },
    ],
  },

  // 21. Medium 1
  {
    id: 'sql-conditional-agg-funnel',
    title: 'Checkout Funnel Conversion Rates by Device',
    difficulty: 'Medium',
    category: 'Aggregations & Group By',
    topic: 'Conditional Aggregation',
    description: `Growth analytics evaluates checkout conversion across device platforms using \`sessions\`.

Group by \`device_type\` and compute:
- \`total_sessions\`: \`COUNT(*)\`
- \`cart_sessions\`: count of sessions where \`added_to_cart = TRUE\`
- \`purchased_sessions\`: count of sessions where \`purchased = TRUE\`
- \`conversion_rate_pct\`: \`ROUND(100.0 * purchased_sessions / total_sessions, 2)\`

Treat \`NULL\` booleans as not converted (0).

Return exact columns: \`device_type\`, \`total_sessions\`, \`cart_sessions\`, \`purchased_sessions\`, \`conversion_rate_pct\`.
Order by \`conversion_rate_pct\` descending, then \`device_type\` ascending.`,
    orderMatters: true,
    hint: 'Use SUM(CASE WHEN added_to_cart = TRUE THEN 1 ELSE 0 END) or COUNT(*) FILTER (WHERE added_to_cart = TRUE) inside GROUP BY device_type.',
    solutionSql: `SELECT device_type,
       COUNT(*) AS total_sessions,
       SUM(CASE WHEN added_to_cart = TRUE THEN 1 ELSE 0 END) AS cart_sessions,
       SUM(CASE WHEN purchased = TRUE THEN 1 ELSE 0 END) AS purchased_sessions,
       ROUND(100.0 * SUM(CASE WHEN purchased = TRUE THEN 1 ELSE 0 END) / COUNT(*), 2) AS conversion_rate_pct
FROM sessions
GROUP BY device_type
ORDER BY conversion_rate_pct DESC, device_type ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'sessions',
            columns: [
              { name: 'session_id', type: 'INT' },
              { name: 'device_type', type: 'VARCHAR' },
              { name: 'added_to_cart', type: 'BOOLEAN' },
              { name: 'purchased', type: 'BOOLEAN' },
            ],
            rows: [
              [1, 'Desktop', true, true],
              [2, 'Desktop', true, false],
              [3, 'Desktop', true, true],
              [4, 'Mobile', true, true],
              [5, 'Mobile', true, false],
              [6, 'Mobile', false, false],
              [7, 'Tablet', true, false],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'sessions',
            columns: [
              { name: 'session_id', type: 'INT' },
              { name: 'device_type', type: 'VARCHAR' },
              { name: 'added_to_cart', type: 'BOOLEAN' },
              { name: 'purchased', type: 'BOOLEAN' },
            ],
            rows: [
              [10, 'iOS', true, true],
              [11, 'iOS', false, false],
              [12, 'Android', true, true],
              [13, 'Android', null, null],
              [14, 'Kiosk', null, false],
            ],
          },
        ],
      },
    ],
  },

  // 22. Medium 2
  {
    id: 'sql-department-payroll-with-zero',
    title: 'Department Headcount and Average Salary',
    difficulty: 'Medium',
    category: 'Aggregations & Group By',
    topic: 'LEFT JOIN + Aggregation',
    description: `HR wants a complete department roster showing active headcount and average salary—including departments with zero active employees.

Join \`departments\` (keeping **all** departments) to \`employees\` matching on \`dept_id\` and \`status = 'ACTIVE'\`. For each department, compute:
- \`active_headcount\`: \`COUNT(e.emp_id)\` (0 when none are active)
- \`avg_salary\`: \`ROUND(AVG(e.salary), 2)\` (\`NULL\` when there are no active salaries)

Return exact columns: \`dept_id\`, \`dept_name\`, \`active_headcount\`, \`avg_salary\`.
Order by \`active_headcount\` descending, then \`dept_id\` ascending.`,
    orderMatters: true,
    hint: "Place e.status = 'ACTIVE' inside the LEFT JOIN ... ON condition (not WHERE) so departments with zero active employees are preserved.",
    solutionSql: `SELECT d.dept_id,
       d.dept_name,
       COUNT(e.emp_id) AS active_headcount,
       ROUND(AVG(e.salary), 2) AS avg_salary
FROM departments d
LEFT JOIN employees e
  ON d.dept_id = e.dept_id
 AND e.status = 'ACTIVE'
GROUP BY d.dept_id, d.dept_name
ORDER BY active_headcount DESC, d.dept_id ASC`,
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
              [2, 'Data Science'],
              [3, 'Legal'],
              [4, 'Marketing'],
            ],
          },
          {
            name: 'employees',
            columns: [
              { name: 'emp_id', type: 'INT' },
              { name: 'dept_id', type: 'INT' },
              { name: 'status', type: 'VARCHAR' },
              { name: 'salary', type: 'DOUBLE' },
            ],
            rows: [
              [101, 1, 'ACTIVE', 140000.0],
              [102, 1, 'ACTIVE', 160000.0],
              [103, 2, 'ACTIVE', 155000.0],
              [104, 3, 'TERMINATED', 130000.0],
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
              [20, 'Security'],
              [30, 'R&D'],
            ],
          },
          {
            name: 'employees',
            columns: [
              { name: 'emp_id', type: 'INT' },
              { name: 'dept_id', type: 'INT' },
              { name: 'status', type: 'VARCHAR' },
              { name: 'salary', type: 'DOUBLE' },
            ],
            rows: [
              [201, 10, 'ACTIVE', 95000.0],
              [202, 10, 'ACTIVE', null],
              [203, 20, 'ON_LEAVE', 120000.0],
            ],
          },
        ],
      },
    ],
  },

  // 23. Medium 3
  {
    id: 'sql-monthly-cohort-pivoted-revenue',
    title: 'Quarterly Revenue Breakdown by Payment Method',
    difficulty: 'Medium',
    category: 'Aggregations & Group By',
    topic: 'Pivoting with Conditional SUM',
    description: `Finance requires a 2025 quarterly revenue pivot broken down by payment method from \`payments\`.

Include **only** rows where \`status = 'SETTLED'\` and \`payment_date\` is in calendar year 2025 (\`BETWEEN '2025-01-01' AND '2025-12-31'\`). Group by integer calendar quarter (\`1\`–\`4\`) as \`quarter_num\`, and pivot \`amount\` (rounded to 2 decimals, defaulting to \`0\` when a method has no settled payments in that quarter) into:
- \`card_revenue\` (\`method = 'CARD'\`)
- \`ach_revenue\` (\`method = 'ACH'\`)
- \`wallet_revenue\` (\`method = 'WALLET'\`)
- \`total_revenue\` (sum across all methods in that quarter)

Return exact columns: \`quarter_num\`, \`card_revenue\`, \`ach_revenue\`, \`wallet_revenue\`, \`total_revenue\`.
Order by \`quarter_num\` ascending.`,
    orderMatters: true,
    hint: 'Use CAST(EXTRACT(QUARTER FROM payment_date) AS INT) for quarter_num and COALESCE(SUM(CASE WHEN method = ... THEN amount END), 0) wrapped in ROUND(..., 2).',
    solutionSql: `SELECT CAST(EXTRACT(QUARTER FROM payment_date) AS INT) AS quarter_num,
       ROUND(COALESCE(SUM(CASE WHEN method = 'CARD' THEN amount END), 0), 2) AS card_revenue,
       ROUND(COALESCE(SUM(CASE WHEN method = 'ACH' THEN amount END), 0), 2) AS ach_revenue,
       ROUND(COALESCE(SUM(CASE WHEN method = 'WALLET' THEN amount END), 0), 2) AS wallet_revenue,
       ROUND(SUM(amount), 2) AS total_revenue
FROM payments
WHERE status = 'SETTLED'
  AND payment_date BETWEEN '2025-01-01' AND '2025-12-31'
GROUP BY quarter_num
ORDER BY quarter_num ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'payments',
            columns: [
              { name: 'payment_id', type: 'INT' },
              { name: 'payment_date', type: 'DATE' },
              { name: 'method', type: 'VARCHAR' },
              { name: 'status', type: 'VARCHAR' },
              { name: 'amount', type: 'DOUBLE' },
            ],
            rows: [
              [1, '2025-01-15', 'CARD', 'SETTLED', 120.0],
              [2, '2025-02-20', 'ACH', 'SETTLED', 500.0],
              [3, '2025-03-10', 'WALLET', 'FAILED', 90.0],
              [4, '2025-04-05', 'CARD', 'SETTLED', 250.5],
              [5, '2025-05-12', 'WALLET', 'SETTLED', 75.25],
              [6, '2024-12-28', 'CARD', 'SETTLED', 999.0],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'payments',
            columns: [
              { name: 'payment_id', type: 'INT' },
              { name: 'payment_date', type: 'DATE' },
              { name: 'method', type: 'VARCHAR' },
              { name: 'status', type: 'VARCHAR' },
              { name: 'amount', type: 'DOUBLE' },
            ],
            rows: [
              [10, '2025-01-01', 'ACH', 'SETTLED', 1000.0],
              [11, '2025-03-31', 'ACH', 'SETTLED', 250.0],
              [12, '2025-07-01', 'WALLET', 'SETTLED', 60.0],
              [13, '2025-10-15', 'CARD', 'PENDING', 300.0],
            ],
          },
        ],
      },
    ],
  },

  // 24. Medium 4
  {
    id: 'sql-duplicate-email-cleanup-audit',
    title: 'Duplicate User Accounts Audit',
    difficulty: 'Medium',
    category: 'Aggregations & Group By',
    topic: 'String Normalization + HAVING',
    description: `Master data management (MDM) is auditing duplicate accounts caused by inconsistent casing and whitespace in \`raw_users\`.

Exclude rows where \`email IS NULL\`. Normalize \`email\` via \`LOWER(TRIM(email))\` as \`normalized_email\`, group by \`normalized_email\`, and keep only normalized emails with **more than 1 row** (\`COUNT(*) > 1\`).

Compute:
- \`record_count\`: \`COUNT(*)\`
- \`distinct_countries\`: \`COUNT(DISTINCT country)\`
- \`first_seen\`: \`MIN(created_at)\`
- \`last_seen\`: \`MAX(created_at)\`

Return exact columns: \`normalized_email\`, \`record_count\`, \`distinct_countries\`, \`first_seen\`, \`last_seen\`.
Order by \`record_count\` descending, then \`normalized_email\` ascending.`,
    orderMatters: true,
    hint: 'Filter WHERE email IS NOT NULL, group by LOWER(TRIM(email)), and use HAVING COUNT(*) > 1.',
    solutionSql: `SELECT LOWER(TRIM(email)) AS normalized_email,
       COUNT(*) AS record_count,
       COUNT(DISTINCT country) AS distinct_countries,
       MIN(created_at) AS first_seen,
       MAX(created_at) AS last_seen
FROM raw_users
WHERE email IS NOT NULL
GROUP BY LOWER(TRIM(email))
HAVING COUNT(*) > 1
ORDER BY record_count DESC, normalized_email ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'raw_users',
            columns: [
              { name: 'user_id', type: 'INT' },
              { name: 'email', type: 'VARCHAR' },
              { name: 'country', type: 'VARCHAR' },
              { name: 'created_at', type: 'DATE' },
            ],
            rows: [
              [1, 'Alice@Example.com', 'US', '2025-01-10'],
              [2, ' alice@example.com ', 'CA', '2025-02-14'],
              [3, 'bob@example.com', 'UK', '2025-01-05'],
              [4, 'BOB@EXAMPLE.COM', 'UK', '2025-01-20'],
              [5, 'bob@example.com ', 'DE', '2025-03-01'],
              [6, 'carol@example.com', 'US', '2025-02-01'],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'raw_users',
            columns: [
              { name: 'user_id', type: 'INT' },
              { name: 'email', type: 'VARCHAR' },
              { name: 'country', type: 'VARCHAR' },
              { name: 'created_at', type: 'DATE' },
            ],
            rows: [
              [10, null, 'US', '2025-01-01'],
              [11, null, 'US', '2025-01-02'],
              [12, ' zoe@site.io', null, '2025-01-05'],
              [13, 'ZOE@SITE.IO', 'US', '2025-01-09'],
              [14, 'amy@site.io', 'FR', '2025-01-03'],
              [15, 'AMY@SITE.IO', 'FR', '2025-01-08'],
            ],
          },
        ],
      },
    ],
  },

  // 25. Hard 1
  {
    id: 'sql-product-pair-affinity',
    title: 'Frequently Bought Together Product Pairs',
    difficulty: 'Hard',
    category: 'Aggregations & Group By',
    topic: 'Self-Join + COUNT(DISTINCT) HAVING',
    description: `Recommendation engineers are computing market-basket co-occurrence pairs across completed orders.

Using \`orders\`, \`order_items\`, and \`products\`:
- Consider **only** orders with \`status = 'COMPLETED'\`.
- Find pairs of distinct products \`(product_a_id, product_b_id)\` with \`product_a_id < product_b_id\` that appear together in the same order.
- Note: An order may contain multiple line items for the same product; count each order at most once per pair (\`COUNT(DISTINCT oi1.order_id)\`).
- Keep only pairs with \`co_occurrence_orders >= 2\`.

Return exact columns: \`product_a_id\`, \`product_a_name\`, \`product_b_id\`, \`product_b_name\`, \`co_occurrence_orders\`.
Order by \`co_occurrence_orders\` descending, \`product_a_id\` ascending, then \`product_b_id\` ascending.`,
    orderMatters: true,
    hint: "Self-join order_items oi1 and oi2 on oi1.order_id = oi2.order_id AND oi1.product_id < oi2.product_id, join orders (status = 'COMPLETED') and products twice, then GROUP BY the pair and HAVING COUNT(DISTINCT oi1.order_id) >= 2.",
    solutionSql: `SELECT p1.product_id AS product_a_id,
       p1.product_name AS product_a_name,
       p2.product_id AS product_b_id,
       p2.product_name AS product_b_name,
       COUNT(DISTINCT oi1.order_id) AS co_occurrence_orders
FROM order_items oi1
INNER JOIN order_items oi2
  ON oi1.order_id = oi2.order_id
 AND oi1.product_id < oi2.product_id
INNER JOIN orders o
  ON oi1.order_id = o.order_id
 AND o.status = 'COMPLETED'
INNER JOIN products p1 ON oi1.product_id = p1.product_id
INNER JOIN products p2 ON oi2.product_id = p2.product_id
GROUP BY p1.product_id, p1.product_name, p2.product_id, p2.product_name
HAVING COUNT(DISTINCT oi1.order_id) >= 2
ORDER BY co_occurrence_orders DESC, product_a_id ASC, product_b_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'orders',
            columns: [
              { name: 'order_id', type: 'INT' },
              { name: 'status', type: 'VARCHAR' },
            ],
            rows: [
              [101, 'COMPLETED'],
              [102, 'COMPLETED'],
              [103, 'COMPLETED'],
              [104, 'CANCELLED'],
            ],
          },
          {
            name: 'products',
            columns: [
              { name: 'product_id', type: 'INT' },
              { name: 'product_name', type: 'VARCHAR' },
            ],
            rows: [
              [1, 'Espresso Beans'],
              [2, 'Oat Milk'],
              [3, 'Paper Filters'],
            ],
          },
          {
            name: 'order_items',
            columns: [
              { name: 'item_id', type: 'INT' },
              { name: 'order_id', type: 'INT' },
              { name: 'product_id', type: 'INT' },
            ],
            rows: [
              [1, 101, 1],
              [2, 101, 2],
              [3, 101, 3],
              [4, 102, 1],
              [5, 102, 2],
              [6, 103, 1],
              [7, 103, 3],
              [8, 104, 2],
              [9, 104, 3],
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
              { name: 'status', type: 'VARCHAR' },
            ],
            rows: [
              [201, 'COMPLETED'],
              [202, 'COMPLETED'],
              [203, 'CANCELLED'],
              [204, 'COMPLETED'],
              [205, 'COMPLETED'],
            ],
          },
          {
            name: 'products',
            columns: [
              { name: 'product_id', type: 'INT' },
              { name: 'product_name', type: 'VARCHAR' },
            ],
            rows: [
              [10, 'Keyboard'],
              [20, 'Mouse'],
              [30, 'Desk Mat'],
            ],
          },
          {
            name: 'order_items',
            columns: [
              { name: 'item_id', type: 'INT' },
              { name: 'order_id', type: 'INT' },
              { name: 'product_id', type: 'INT' },
            ],
            rows: [
              [1, 201, 10],
              [2, 201, 10],
              [3, 201, 20],
              [4, 202, 10],
              [5, 202, 30],
              [6, 203, 10],
              [7, 203, 20],
              [8, 204, 10],
              [9, 204, 20],
              [10, 205, 10],
              [11, 205, 30],
            ],
          },
        ],
      },
    ],
  },
];
