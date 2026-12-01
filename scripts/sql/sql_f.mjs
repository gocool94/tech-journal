export const SQL_PROBLEMS = [
  // ============================================================================
  // CATEGORY 1: SQL Joins & Filtering (20 problems: 8 Easy, 8 Medium, 4 Hard)
  // ============================================================================

  // 1. Easy 1
  {
    id: 'sql-jn3-01-unshipped-orders',
    title: 'Unshipped Paid Orders',
    difficulty: 'Easy',
    category: 'SQL Joins & Filtering',
    topic: 'LEFT JOIN / Anti-Join',
    description: `Fulfillment operations needs to audit paid orders that have not yet been handed off to a carrier.

Using \`orders\` and \`shipments\`, return all orders where \`payment_status = 'paid'\` that have **no** matching row in \`shipments\`.

Return exact columns: \`order_id\`, \`customer_id\`, \`order_date\`, \`order_total\`.
Round \`order_total\` to 2 decimal places using \`ROUND(..., 2)\` and order by \`order_date\` ascending, then \`order_id\` ascending.`,
    orderMatters: true,
    hint: 'LEFT JOIN orders to shipments on order_id, filter for o.payment_status = \'paid\' AND s.shipment_id IS NULL.',
    solutionSql: `SELECT o.order_id, o.customer_id, o.order_date, ROUND(o.order_total, 2) AS order_total
FROM orders o
LEFT JOIN shipments s ON o.order_id = s.order_id
WHERE o.payment_status = 'paid'
  AND s.shipment_id IS NULL
ORDER BY o.order_date ASC, o.order_id ASC`,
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
              { name: 'payment_status', type: 'VARCHAR' },
              { name: 'order_total', type: 'DOUBLE' },
            ],
            rows: [
              [1001, 21, '2025-02-01', 'paid', 84.5],
              [1002, 22, '2025-02-02', 'paid', 129.99],
              [1003, 23, '2025-02-02', 'pending', 45.0],
              [1004, 24, '2025-02-03', 'paid', 210.25],
              [1005, 25, '2025-02-04', 'refunded', 60.0],
            ],
          },
          {
            name: 'shipments',
            columns: [
              { name: 'shipment_id', type: 'INT' },
              { name: 'order_id', type: 'INT' },
              { name: 'carrier', type: 'VARCHAR' },
              { name: 'shipped_date', type: 'DATE' },
            ],
            rows: [
              [9001, 1001, 'UPS', '2025-02-02'],
              [9002, 1005, 'FedEx', '2025-02-05'],
              [9003, 9999, 'DHL', '2025-02-06'],
              [9004, null, 'USPS', '2025-02-07'],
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
              { name: 'payment_status', type: 'VARCHAR' },
              { name: 'order_total', type: 'DOUBLE' },
            ],
            rows: [
              [2005, 31, '2025-03-10', 'paid', 19.995],
              [2002, 32, '2025-03-10', 'paid', 50.0],
              [2003, 33, '2025-03-10', null, 75.0],
              [2004, 34, '2025-03-11', 'paid', 112.4],
              [2001, 35, '2025-03-09', 'paid', 33.1],
            ],
          },
          {
            name: 'shipments',
            columns: [
              { name: 'shipment_id', type: 'INT' },
              { name: 'order_id', type: 'INT' },
              { name: 'carrier', type: 'VARCHAR' },
              { name: 'shipped_date', type: 'DATE' },
            ],
            rows: [
              [8001, 2001, 'UPS', '2025-03-10'],
              [8002, null, 'UPS', '2025-03-11'],
              [8003, 7777, 'DHL', '2025-03-12'],
              [8004, 2003, 'FedEx', '2025-03-12'],
            ],
          },
        ],
      },
    ],
  },

  // 2. Easy 2
  {
    id: 'sql-jn3-02-active-engineering-staff',
    title: 'Active Engineering & Data Staff',
    difficulty: 'Easy',
    category: 'SQL Joins & Filtering',
    topic: 'INNER JOIN / Multi-Condition Filter',
    description: `People Ops wants a directory of high-earning active technical staff across Engineering and Data Science.

Join \`employees\` and \`departments\` on \`dept_id\`. Keep only rows where \`is_active = TRUE\`, \`dept_name\` is \`'Engineering'\` or \`'Data Science'\`, and \`salary >= 110000\`.

Return exact columns: \`emp_id\`, \`emp_name\`, \`dept_name\`, \`office_city\`, \`salary\`.
Round \`salary\` to 2 decimal places using \`ROUND(..., 2)\` and order by \`salary\` descending, then \`emp_id\` ascending.`,
    orderMatters: true,
    hint: 'Use an INNER JOIN on dept_id and combine is_active = TRUE, dept_name IN (...), and salary >= 110000 in WHERE.',
    solutionSql: `SELECT e.emp_id, e.emp_name, d.dept_name, d.office_city, ROUND(e.salary, 2) AS salary
FROM employees e
INNER JOIN departments d ON e.dept_id = d.dept_id
WHERE e.is_active = TRUE
  AND d.dept_name IN ('Engineering', 'Data Science')
  AND e.salary >= 110000
ORDER BY salary DESC, e.emp_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'employees',
            columns: [
              { name: 'emp_id', type: 'INT' },
              { name: 'emp_name', type: 'VARCHAR' },
              { name: 'dept_id', type: 'INT' },
              { name: 'is_active', type: 'BOOLEAN' },
              { name: 'salary', type: 'DOUBLE' },
            ],
            rows: [
              [1, 'Nadia Park', 10, true, 145000.0],
              [2, 'Owen Reed', 20, true, 128000.0],
              [3, 'Priya Shah', 10, false, 160000.0],
              [4, 'Quinn Ross', 30, true, 135000.0],
              [5, 'Rosa Diaz', 20, true, 105000.0],
              [6, 'Samir Ali', 10, true, 110000.0],
            ],
          },
          {
            name: 'departments',
            columns: [
              { name: 'dept_id', type: 'INT' },
              { name: 'dept_name', type: 'VARCHAR' },
              { name: 'office_city', type: 'VARCHAR' },
            ],
            rows: [
              [10, 'Engineering', 'Seattle'],
              [20, 'Data Science', 'Austin'],
              [30, 'Sales', 'New York'],
              [40, 'Finance', 'Chicago'],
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
              { name: 'dept_id', type: 'INT' },
              { name: 'is_active', type: 'BOOLEAN' },
              { name: 'salary', type: 'DOUBLE' },
            ],
            rows: [
              [14, 'Zoe Chen', 10, true, 125000.0],
              [11, 'Alan Wu', 20, true, 125000.0],
              [12, 'Bea Kim', null, true, 150000.0],
              [13, 'Cal Ford', 99, true, 140000.0],
              [15, 'Dan Cruz', 10, null, 130000.0],
              [16, 'Eva Novak', 10, true, 109999.99],
            ],
          },
          {
            name: 'departments',
            columns: [
              { name: 'dept_id', type: 'INT' },
              { name: 'dept_name', type: 'VARCHAR' },
              { name: 'office_city', type: 'VARCHAR' },
            ],
            rows: [
              [10, 'Engineering', 'Denver'],
              [20, 'Data Science', 'Boston'],
              [30, 'HR', 'Boston'],
              [40, 'Legal', 'Seattle'],
            ],
          },
        ],
      },
    ],
  },

  // 3. Easy 3
  {
    id: 'sql-jn3-03-products-never-reviewed',
    title: 'Premium Products Without Reviews',
    difficulty: 'Easy',
    category: 'SQL Joins & Filtering',
    topic: 'LEFT JOIN / Anti-Join',
    description: `Merchandising wants to promote higher-priced catalog items that still lack any customer reviews.

Using \`products\` and \`reviews\`, find all products with \`list_price >= 25.00\` that have **zero** rows in \`reviews\`.

Return exact columns: \`product_id\`, \`sku\`, \`product_name\`, \`list_price\`.
Round \`list_price\` to 2 decimal places using \`ROUND(..., 2)\` and order by \`list_price\` descending, then \`product_id\` ascending.`,
    orderMatters: true,
    hint: 'LEFT JOIN products to reviews on product_id, then filter where r.review_id IS NULL and p.list_price >= 25.00.',
    solutionSql: `SELECT p.product_id, p.sku, p.product_name, ROUND(p.list_price, 2) AS list_price
FROM products p
LEFT JOIN reviews r ON p.product_id = r.product_id
WHERE r.review_id IS NULL
  AND p.list_price >= 25.00
ORDER BY list_price DESC, p.product_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'products',
            columns: [
              { name: 'product_id', type: 'INT' },
              { name: 'sku', type: 'VARCHAR' },
              { name: 'product_name', type: 'VARCHAR' },
              { name: 'list_price', type: 'DOUBLE' },
            ],
            rows: [
              [101, 'SKU-A1', 'Standing Desk Mat', 59.99],
              [102, 'SKU-A2', 'USB-C Hub', 39.5],
              [103, 'SKU-A3', 'Cable Sleeve', 14.99],
              [104, 'SKU-A4', 'Mechanical Keypad', 74.0],
              [105, 'SKU-A5', 'Monitor Arm', 120.0],
            ],
          },
          {
            name: 'reviews',
            columns: [
              { name: 'review_id', type: 'INT' },
              { name: 'product_id', type: 'INT' },
              { name: 'rating', type: 'INT' },
              { name: 'review_date', type: 'DATE' },
            ],
            rows: [
              [1, 101, 5, '2025-01-12'],
              [2, 105, 4, '2025-01-15'],
              [3, 105, 5, '2025-01-20'],
              [4, 999, 3, '2025-01-22'],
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
              { name: 'sku', type: 'VARCHAR' },
              { name: 'product_name', type: 'VARCHAR' },
              { name: 'list_price', type: 'DOUBLE' },
            ],
            rows: [
              [203, 'SKU-B3', 'Laptop Riser', 45.0],
              [201, 'SKU-B1', 'Webcam Light', 45.0],
              [202, 'SKU-B2', 'Desk Tray', 25.0],
              [204, 'SKU-B4', 'Wrist Rest', 24.99],
              [205, 'SKU-B5', 'Dock Pro', null],
            ],
          },
          {
            name: 'reviews',
            columns: [
              { name: 'review_id', type: 'INT' },
              { name: 'product_id', type: 'INT' },
              { name: 'rating', type: 'INT' },
              { name: 'review_date', type: 'DATE' },
            ],
            rows: [
              [11, null, 5, '2025-02-01'],
              [12, 888, 2, '2025-02-02'],
              [13, 204, 4, '2025-02-03'],
              [14, 205, 5, '2025-02-04'],
            ],
          },
        ],
      },
    ],
  },

  // 4. Easy 4
  {
    id: 'sql-jn3-04-employees-and-managers',
    title: 'Recent Hires and Their Managers',
    difficulty: 'Easy',
    category: 'SQL Joins & Filtering',
    topic: 'Self-Join / LEFT JOIN',
    description: `HR is building an onboarding report listing recent hires alongside their manager's name.

Self-join \`staff\` so each employee hired on or after \`'2024-01-01'\` is paired with their manager's \`full_name\` as \`manager_name\` (or \`NULL\` if they have no matching manager).

Return exact columns: \`staff_id\`, \`full_name\`, \`title\`, \`manager_name\`.
Order the results by \`staff_id\` ascending.`,
    orderMatters: true,
    hint: 'Self-join staff e LEFT JOIN staff m ON e.manager_id = m.staff_id and filter e.hire_date >= \'2024-01-01\'.',
    solutionSql: `SELECT e.staff_id, e.full_name, e.title, m.full_name AS manager_name
FROM staff e
LEFT JOIN staff m ON e.manager_id = m.staff_id
WHERE e.hire_date >= DATE '2024-01-01'
ORDER BY e.staff_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'staff',
            columns: [
              { name: 'staff_id', type: 'INT' },
              { name: 'full_name', type: 'VARCHAR' },
              { name: 'title', type: 'VARCHAR' },
              { name: 'manager_id', type: 'INT' },
              { name: 'hire_date', type: 'DATE' },
            ],
            rows: [
              [1, 'Elena Vance', 'VP Engineering', null, '2021-05-10'],
              [2, 'Marcus Cole', 'Engineering Manager', 1, '2022-08-15'],
              [3, 'Tessa Nguyen', 'Backend Engineer', 2, '2024-01-01'],
              [4, 'Liam Patel', 'Data Analyst', 2, '2024-06-12'],
              [5, 'Hana Sato', 'Principal Architect', 1, '2023-11-30'],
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
              { name: 'full_name', type: 'VARCHAR' },
              { name: 'title', type: 'VARCHAR' },
              { name: 'manager_id', type: 'INT' },
              { name: 'hire_date', type: 'DATE' },
            ],
            rows: [
              [10, 'Aria Gomez', 'Interim CEO', null, '2024-02-01'],
              [11, 'Ben Ortiz', 'Staff Engineer', 999, '2024-03-15'],
              [12, 'Chloe Park', 'QA Lead', 10, '2023-12-31'],
              [13, 'Devon Brooks', 'Product Designer', 10, '2025-01-10'],
              [14, 'Eli Frost', 'Contractor', null, null],
            ],
          },
        ],
      },
    ],
  },

  // 5. Easy 5
  {
    id: 'sql-jn3-05-low-stock-warehouse-alerts',
    title: 'Low-Stock Warehouse Reorder List',
    difficulty: 'Easy',
    category: 'SQL Joins & Filtering',
    topic: 'Multi-Table INNER JOIN',
    description: `Supply chain teams need a daily alert list of warehouse items whose stock has fallen strictly below their reorder point.

Join \`inventory\`, \`warehouses\`, and \`items\` to keep rows where \`qty_on_hand < reorder_point\`. Compute \`shortfall\` as \`reorder_point - qty_on_hand\`.

Return exact columns: \`warehouse_code\`, \`item_name\`, \`qty_on_hand\`, \`reorder_point\`, \`shortfall\`.
Order by \`shortfall\` descending, \`warehouse_code\` ascending, then \`item_name\` ascending.`,
    orderMatters: true,
    hint: 'Join inventory to warehouses on warehouse_id and items on item_id, then filter qty_on_hand < reorder_point.',
    solutionSql: `SELECT w.warehouse_code, i.item_name, inv.qty_on_hand, inv.reorder_point, (inv.reorder_point - inv.qty_on_hand) AS shortfall
FROM inventory inv
INNER JOIN warehouses w ON inv.warehouse_id = w.warehouse_id
INNER JOIN items i ON inv.item_id = i.item_id
WHERE inv.qty_on_hand < inv.reorder_point
ORDER BY shortfall DESC, w.warehouse_code ASC, i.item_name ASC`,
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
              [1, 'WH-WEST', 'West'],
              [2, 'WH-EAST', 'East'],
              [3, 'WH-CENTRAL', 'Central'],
              [4, 'WH-SOUTH', 'South'],
            ],
          },
          {
            name: 'items',
            columns: [
              { name: 'item_id', type: 'INT' },
              { name: 'item_name', type: 'VARCHAR' },
              { name: 'unit_cost', type: 'DOUBLE' },
            ],
            rows: [
              [10, 'Thermal Label Roll', 12.5],
              [20, 'Cardboard Box M', 1.8],
              [30, 'Packing Tape', 3.2],
              [40, 'Barcode Scanner', 89.0],
            ],
          },
          {
            name: 'inventory',
            columns: [
              { name: 'warehouse_id', type: 'INT' },
              { name: 'item_id', type: 'INT' },
              { name: 'qty_on_hand', type: 'INT' },
              { name: 'reorder_point', type: 'INT' },
            ],
            rows: [
              [1, 10, 5, 25],
              [1, 20, 40, 40],
              [2, 10, 12, 20],
              [2, 30, 0, 15],
              [3, 40, 18, 10],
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
              [1, 'WH-B', 'East'],
              [2, 'WH-A', 'West'],
              [3, 'WH-C', 'North'],
              [4, 'WH-D', 'South'],
            ],
          },
          {
            name: 'items',
            columns: [
              { name: 'item_id', type: 'INT' },
              { name: 'item_name', type: 'VARCHAR' },
              { name: 'unit_cost', type: 'DOUBLE' },
            ],
            rows: [
              [10, 'Bolt Pack', 4.0],
              [20, 'Anchor Kit', 6.5],
              [30, 'Zip Tie', 2.0],
              [40, 'Pallet Wrap', 15.0],
            ],
          },
          {
            name: 'inventory',
            columns: [
              { name: 'warehouse_id', type: 'INT' },
              { name: 'item_id', type: 'INT' },
              { name: 'qty_on_hand', type: 'INT' },
              { name: 'reorder_point', type: 'INT' },
            ],
            rows: [
              [1, 10, 10, 20],
              [2, 10, 5, 15],
              [2, 20, 0, 10],
              [1, 30, null, 10],
              [99, 10, 1, 10],
              [3, 40, 10, 10],
            ],
          },
        ],
      },
    ],
  },

  // 6. Easy 6
  {
    id: 'sql-jn3-06-unmatched-bank-deposits',
    title: 'Unmatched Bank Deposits',
    difficulty: 'Easy',
    category: 'SQL Joins & Filtering',
    topic: 'Orphan Detection / LEFT JOIN',
    description: `Accounting needs to investigate incoming bank deposits that cannot be tied to any valid invoice.

Using \`bank_deposits\` and \`invoices\`, return all deposits whose \`invoice_id\` is \`NULL\` or does not exist in \`invoices\`.

Return exact columns: \`deposit_id\`, \`invoice_id\`, \`deposit_date\`, \`amount_paid\`.
Round \`amount_paid\` to 2 decimal places using \`ROUND(..., 2)\` and order by \`deposit_date\` ascending, then \`deposit_id\` ascending.`,
    orderMatters: true,
    hint: 'LEFT JOIN bank_deposits to invoices on invoice_id and keep rows where i.invoice_id IS NULL.',
    solutionSql: `SELECT d.deposit_id, d.invoice_id, d.deposit_date, ROUND(d.amount_paid, 2) AS amount_paid
FROM bank_deposits d
LEFT JOIN invoices i ON d.invoice_id = i.invoice_id
WHERE i.invoice_id IS NULL
ORDER BY d.deposit_date ASC, d.deposit_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'invoices',
            columns: [
              { name: 'invoice_id', type: 'INT' },
              { name: 'client_id', type: 'INT' },
              { name: 'issued_date', type: 'DATE' },
              { name: 'amount_due', type: 'DOUBLE' },
            ],
            rows: [
              [501, 1, '2025-01-05', 450.0],
              [502, 2, '2025-01-08', 900.0],
              [503, 3, '2025-01-12', 320.0],
              [504, 4, '2025-01-15', 150.0],
            ],
          },
          {
            name: 'bank_deposits',
            columns: [
              { name: 'deposit_id', type: 'INT' },
              { name: 'invoice_id', type: 'INT' },
              { name: 'deposit_date', type: 'DATE' },
              { name: 'amount_paid', type: 'DOUBLE' },
            ],
            rows: [
              [701, 501, '2025-01-06', 450.0],
              [702, 999, '2025-01-09', 275.5],
              [703, null, '2025-01-11', 600.0],
              [704, 503, '2025-01-13', 320.0],
              [705, 888, '2025-01-14', 125.0],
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
              { name: 'client_id', type: 'INT' },
              { name: 'issued_date', type: 'DATE' },
              { name: 'amount_due', type: 'DOUBLE' },
            ],
            rows: [
              [601, 10, '2025-02-01', 100.0],
              [602, 11, '2025-02-02', 200.0],
              [603, 12, '2025-02-03', 300.0],
              [604, 13, '2025-02-04', 400.0],
            ],
          },
          {
            name: 'bank_deposits',
            columns: [
              { name: 'deposit_id', type: 'INT' },
              { name: 'invoice_id', type: 'INT' },
              { name: 'deposit_date', type: 'DATE' },
              { name: 'amount_paid', type: 'DOUBLE' },
            ],
            rows: [
              [803, null, '2025-02-05', 88.888],
              [801, 699, '2025-02-05', 50.0],
              [802, 601, '2025-02-05', 100.0],
              [804, null, '2025-02-06', 0.0],
            ],
          },
        ],
      },
    ],
  },

  // 7. Easy 7
  {
    id: 'sql-jn3-07-cross-region-fulfillments',
    title: 'Cross-Region Fulfillment Orders',
    difficulty: 'Easy',
    category: 'SQL Joins & Filtering',
    topic: 'INNER JOIN / Cross-Table Inequality',
    description: `Logistics wants to identify orders shipped from a depot outside the customer's home region.

Join \`fulfillments\` and \`customers\` on \`customer_id\`. Keep only rows where both \`home_region\` and \`depot_region\` are non-\`NULL\` and \`home_region <> depot_region\`.

Return exact columns: \`fulfillment_id\`, \`customer_name\`, \`home_region\`, \`depot_region\`, \`shipping_fee\`.
Round \`shipping_fee\` to 2 decimal places using \`ROUND(..., 2)\` and order by \`shipping_fee\` descending, then \`fulfillment_id\` ascending.`,
    orderMatters: true,
    hint: 'INNER JOIN fulfillments to customers on customer_id and check c.home_region <> f.depot_region (NULLs drop automatically with <>).',
    solutionSql: `SELECT f.fulfillment_id, c.customer_name, c.home_region, f.depot_region, ROUND(f.shipping_fee, 2) AS shipping_fee
FROM fulfillments f
INNER JOIN customers c ON f.customer_id = c.customer_id
WHERE c.home_region <> f.depot_region
ORDER BY shipping_fee DESC, f.fulfillment_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'customers',
            columns: [
              { name: 'customer_id', type: 'INT' },
              { name: 'customer_name', type: 'VARCHAR' },
              { name: 'home_region', type: 'VARCHAR' },
            ],
            rows: [
              [1, 'Avery Lane', 'West'],
              [2, 'Blake Stone', 'East'],
              [3, 'Casey Yu', 'Central'],
              [4, 'Dana Kim', 'South'],
            ],
          },
          {
            name: 'fulfillments',
            columns: [
              { name: 'fulfillment_id', type: 'INT' },
              { name: 'customer_id', type: 'INT' },
              { name: 'depot_region', type: 'VARCHAR' },
              { name: 'shipping_fee', type: 'DOUBLE' },
            ],
            rows: [
              [301, 1, 'West', 9.99],
              [302, 1, 'East', 24.5],
              [303, 2, 'West', 19.75],
              [304, 3, 'Central', 8.0],
              [305, 4, 'East', 15.25],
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
              { name: 'home_region', type: 'VARCHAR' },
            ],
            rows: [
              [10, 'Evan Ross', null],
              [11, 'Faye Lin', 'North'],
              [12, 'Gabe Cruz', 'West'],
              [13, 'Holly Park', 'South'],
            ],
          },
          {
            name: 'fulfillments',
            columns: [
              { name: 'fulfillment_id', type: 'INT' },
              { name: 'customer_id', type: 'INT' },
              { name: 'depot_region', type: 'VARCHAR' },
              { name: 'shipping_fee', type: 'DOUBLE' },
            ],
            rows: [
              [401, 10, 'West', 30.0],
              [402, 11, null, 25.0],
              [403, 12, 'East', 18.0],
              [404, 13, 'East', 18.0],
              [405, 999, 'West', 40.0],
            ],
          },
        ],
      },
    ],
  },

  // 8. Easy 8
  {
    id: 'sql-jn3-08-missing-required-lab',
    title: 'Students Missing CS201 Lab Checkoff',
    difficulty: 'Easy',
    category: 'SQL Joins & Filtering',
    topic: 'Filtered LEFT JOIN / Anti-Join',
    description: `Course instructors need a roster of students enrolled in \`'CS201'\` who have not yet passed the \`'CS201'\` lab checkoff.

Using \`enrollments\` and \`lab_checkoffs\`, return all \`'CS201'\` enrollments that do **not** have a matching row in \`lab_checkoffs\` for the same \`student_id\` and \`course_code = 'CS201'\` with \`passed = TRUE\`.

Return exact columns: \`student_id\`, \`term\`.
Order by \`term\` ascending, then \`student_id\` ascending.`,
    orderMatters: true,
    hint: 'Filter enrollments to course_code = \'CS201\', LEFT JOIN lab_checkoffs with course_code AND passed = TRUE in the ON clause, then check lc.student_id IS NULL.',
    solutionSql: `SELECT e.student_id, e.term
FROM enrollments e
LEFT JOIN lab_checkoffs lc
  ON e.student_id = lc.student_id
 AND e.course_code = lc.course_code
 AND lc.passed = TRUE
WHERE e.course_code = 'CS201'
  AND lc.student_id IS NULL
ORDER BY e.term ASC, e.student_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'enrollments',
            columns: [
              { name: 'student_id', type: 'INT' },
              { name: 'course_code', type: 'VARCHAR' },
              { name: 'term', type: 'VARCHAR' },
            ],
            rows: [
              [1001, 'CS201', '2025-Spring'],
              [1002, 'CS201', '2025-Spring'],
              [1003, 'CS201', '2025-Fall'],
              [1004, 'CS101', '2025-Spring'],
              [1005, 'CS201', '2025-Fall'],
            ],
          },
          {
            name: 'lab_checkoffs',
            columns: [
              { name: 'student_id', type: 'INT' },
              { name: 'course_code', type: 'VARCHAR' },
              { name: 'passed', type: 'BOOLEAN' },
            ],
            rows: [
              [1001, 'CS201', true],
              [1002, 'CS201', false],
              [1003, 'CS101', true],
              [1004, 'CS101', true],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'enrollments',
            columns: [
              { name: 'student_id', type: 'INT' },
              { name: 'course_code', type: 'VARCHAR' },
              { name: 'term', type: 'VARCHAR' },
            ],
            rows: [
              [2003, 'CS201', '2025-Fall'],
              [2001, 'CS201', '2025-Fall'],
              [2002, 'CS201', '2025-Spring'],
              [2004, 'CS201', '2025-Spring'],
              [2005, 'MATH101', '2025-Fall'],
            ],
          },
          {
            name: 'lab_checkoffs',
            columns: [
              { name: 'student_id', type: 'INT' },
              { name: 'course_code', type: 'VARCHAR' },
              { name: 'passed', type: 'BOOLEAN' },
            ],
            rows: [
              [2001, 'CS201', null],
              [2002, 'CS201', true],
              [2003, 'CS101', true],
              [2004, 'CS201', false],
            ],
          },
        ],
      },
    ],
  },

  // 9. Medium 1
  {
    id: 'sql-jn3-09-tier-commission-between',
    title: 'Sales Rep Commission Tier Lookup',
    difficulty: 'Medium',
    category: 'SQL Joins & Filtering',
    topic: 'Range Join (BETWEEN)',
    description: `Revenue operations calculates sales commissions by matching each won deal's amount against tiered rate brackets.

For deals with \`deal_status = 'won'\` and non-\`NULL\` \`closed_amount\`, join \`deals\` to \`commission_tiers\` where \`closed_amount BETWEEN min_amount AND max_amount\`. Compute \`commission_usd\` as \`ROUND(closed_amount * rate_pct / 100.0, 2)\`.

Return exact columns: \`deal_id\`, \`rep_name\`, \`closed_amount\`, \`tier_name\`, \`commission_usd\`.
Round \`closed_amount\` to 2 decimal places using \`ROUND(..., 2)\` and order by \`commission_usd\` descending, then \`deal_id\` ascending.`,
    orderMatters: true,
    hint: 'INNER JOIN deals to commission_tiers ON d.closed_amount BETWEEN t.min_amount AND t.max_amount and filter d.deal_status = \'won\'.',
    solutionSql: `SELECT
  d.deal_id,
  d.rep_name,
  ROUND(d.closed_amount, 2) AS closed_amount,
  t.tier_name,
  ROUND(d.closed_amount * t.rate_pct / 100.0, 2) AS commission_usd
FROM deals d
INNER JOIN commission_tiers t
  ON d.closed_amount BETWEEN t.min_amount AND t.max_amount
WHERE d.deal_status = 'won'
ORDER BY commission_usd DESC, d.deal_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'deals',
            columns: [
              { name: 'deal_id', type: 'INT' },
              { name: 'rep_name', type: 'VARCHAR' },
              { name: 'closed_amount', type: 'DOUBLE' },
              { name: 'deal_status', type: 'VARCHAR' },
            ],
            rows: [
              [101, 'Jordan', 8500.0, 'won'],
              [102, 'Taylor', 25000.0, 'won'],
              [103, 'Morgan', 60000.0, 'lost'],
              [104, 'Riley', 52000.0, 'won'],
              [105, 'Casey', 12000.0, 'open'],
            ],
          },
          {
            name: 'commission_tiers',
            columns: [
              { name: 'tier_name', type: 'VARCHAR' },
              { name: 'min_amount', type: 'DOUBLE' },
              { name: 'max_amount', type: 'DOUBLE' },
              { name: 'rate_pct', type: 'DOUBLE' },
            ],
            rows: [
              ['Starter', 0.0, 9999.99, 5.0],
              ['Growth', 10000.0, 49999.99, 8.0],
              ['Enterprise', 50000.0, 249999.99, 12.0],
              ['Strategic', 250000.0, 9999999.99, 15.0],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'deals',
            columns: [
              { name: 'deal_id', type: 'INT' },
              { name: 'rep_name', type: 'VARCHAR' },
              { name: 'closed_amount', type: 'DOUBLE' },
              { name: 'deal_status', type: 'VARCHAR' },
            ],
            rows: [
              [203, 'Alex', 10000.0, 'won'],
              [201, 'Sam', 16000.0, 'won'],
              [202, 'Drew', 10000.0, 'won'],
              [204, 'Jules', null, 'won'],
              [205, 'Noa', 9999.99, 'won'],
            ],
          },
          {
            name: 'commission_tiers',
            columns: [
              { name: 'tier_name', type: 'VARCHAR' },
              { name: 'min_amount', type: 'DOUBLE' },
              { name: 'max_amount', type: 'DOUBLE' },
              { name: 'rate_pct', type: 'DOUBLE' },
            ],
            rows: [
              ['Starter', 0.0, 9999.99, 5.0],
              ['Growth', 10000.0, 49999.99, 8.0],
              ['Enterprise', 50000.0, 249999.99, 12.0],
              ['Strategic', 250000.0, 9999999.99, 15.0],
            ],
          },
        ],
      },
    ],
  },

  // 10. Medium 2
  {
    id: 'sql-jn3-10-pos-ledger-reconciliation',
    title: 'POS vs Ledger Daily Reconciliation',
    difficulty: 'Medium',
    category: 'SQL Joins & Filtering',
    topic: 'FULL OUTER JOIN Reconciliation',
    description: `Finance reconciles daily Point-of-Sale (\`pos_totals\`) summaries against accounting (\`ledger_totals\`) by store and business date.

Perform a \`FULL OUTER JOIN\` on \`store_id\` and \`business_date\`. Default any missing or \`NULL\` amounts to \`0.0\`. Compute \`discrepancy\` as \`ROUND(COALESCE(pos_amount, 0.0) - COALESCE(ledger_amount, 0.0), 2)\`, and keep only rows where \`ABS(discrepancy) > 0.01\`.

Return exact columns: \`store_id\`, \`business_date\`, \`pos_amount\`, \`ledger_amount\`, \`discrepancy\` (with \`pos_amount\` and \`ledger_amount\` rounded to 2 decimal places).
Order by \`business_date\` ascending, then \`store_id\` ascending.`,
    orderMatters: true,
    hint: 'FULL OUTER JOIN pos_totals and ledger_totals on store_id and business_date, using COALESCE for keys and amounts.',
    solutionSql: `SELECT
  COALESCE(p.store_id, l.store_id) AS store_id,
  COALESCE(p.business_date, l.business_date) AS business_date,
  ROUND(COALESCE(p.pos_amount, 0.0), 2) AS pos_amount,
  ROUND(COALESCE(l.ledger_amount, 0.0), 2) AS ledger_amount,
  ROUND(COALESCE(p.pos_amount, 0.0) - COALESCE(l.ledger_amount, 0.0), 2) AS discrepancy
FROM pos_totals p
FULL OUTER JOIN ledger_totals l
  ON p.store_id = l.store_id
 AND p.business_date = l.business_date
WHERE ABS(ROUND(COALESCE(p.pos_amount, 0.0) - COALESCE(l.ledger_amount, 0.0), 2)) > 0.01
ORDER BY business_date ASC, store_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'pos_totals',
            columns: [
              { name: 'store_id', type: 'INT' },
              { name: 'business_date', type: 'DATE' },
              { name: 'pos_amount', type: 'DOUBLE' },
            ],
            rows: [
              [1, '2025-03-01', 1500.0],
              [2, '2025-03-01', 2100.5],
              [1, '2025-03-02', 1800.0],
              [3, '2025-03-02', 950.0],
            ],
          },
          {
            name: 'ledger_totals',
            columns: [
              { name: 'store_id', type: 'INT' },
              { name: 'business_date', type: 'DATE' },
              { name: 'ledger_amount', type: 'DOUBLE' },
            ],
            rows: [
              [1, '2025-03-01', 1500.0],
              [2, '2025-03-01', 2050.0],
              [4, '2025-03-02', 410.25],
              [3, '2025-03-02', 950.0],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'pos_totals',
            columns: [
              { name: 'store_id', type: 'INT' },
              { name: 'business_date', type: 'DATE' },
              { name: 'pos_amount', type: 'DOUBLE' },
            ],
            rows: [
              [12, '2025-04-01', 100.004],
              [10, '2025-04-01', null],
              [11, '2025-04-01', 320.0],
              [10, '2025-04-02', 50.0],
            ],
          },
          {
            name: 'ledger_totals',
            columns: [
              { name: 'store_id', type: 'INT' },
              { name: 'business_date', type: 'DATE' },
              { name: 'ledger_amount', type: 'DOUBLE' },
            ],
            rows: [
              [12, '2025-04-01', 100.0],
              [10, '2025-04-01', 25.0],
              [13, '2025-04-01', 0.0],
              [10, '2025-04-02', 50.02],
            ],
          },
        ],
      },
    ],
  },

  // 11. Medium 3
  {
    id: 'sql-jn3-11-mutual-follows-no-dups',
    title: 'Mutual Connections Without Duplicates',
    difficulty: 'Medium',
    category: 'SQL Joins & Filtering',
    topic: 'Self-Join / Deduplicated Mutual Pairs',
    description: `The social graph team wants to surface mutual follow pairs so they can highlight close connections.

Using \`follows\` and \`users\`, find all distinct pairs of users who follow each other (\`f1.follower_id = f2.followee_id\` and \`f1.followee_id = f2.follower_id\`). Exclude self-follows and return each mutual pair **only once** with \`user_a_id < user_b_id\`.

Return exact columns: \`user_a_id\`, \`user_a_handle\`, \`user_b_id\`, \`user_b_handle\`.
Order by \`user_a_id\` ascending, then \`user_b_id\` ascending.`,
    orderMatters: true,
    hint: 'Self-join follows f1 and f2 with f1.follower_id = f2.followee_id, f1.followee_id = f2.follower_id, and f1.follower_id < f1.followee_id, then join users twice.',
    solutionSql: `SELECT DISTINCT
  u1.user_id AS user_a_id,
  u1.handle AS user_a_handle,
  u2.user_id AS user_b_id,
  u2.handle AS user_b_handle
FROM follows f1
INNER JOIN follows f2
  ON f1.follower_id = f2.followee_id
 AND f1.followee_id = f2.follower_id
INNER JOIN users u1 ON f1.follower_id = u1.user_id
INNER JOIN users u2 ON f1.followee_id = u2.user_id
WHERE u1.user_id < u2.user_id
ORDER BY user_a_id ASC, user_b_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'users',
            columns: [
              { name: 'user_id', type: 'INT' },
              { name: 'handle', type: 'VARCHAR' },
            ],
            rows: [
              [1, '@maya'],
              [2, '@liam'],
              [3, '@noah'],
              [4, '@sofia'],
              [5, '@ethan'],
            ],
          },
          {
            name: 'follows',
            columns: [
              { name: 'follower_id', type: 'INT' },
              { name: 'followee_id', type: 'INT' },
              { name: 'followed_at', type: 'DATE' },
            ],
            rows: [
              [1, 2, '2025-01-01'],
              [2, 1, '2025-01-02'],
              [2, 3, '2025-01-03'],
              [3, 5, '2025-01-04'],
              [5, 3, '2025-01-05'],
              [4, 1, '2025-01-06'],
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
              { name: 'handle', type: 'VARCHAR' },
            ],
            rows: [
              [10, '@alpha'],
              [11, '@bravo'],
              [12, '@charlie'],
              [13, '@delta'],
            ],
          },
          {
            name: 'follows',
            columns: [
              { name: 'follower_id', type: 'INT' },
              { name: 'followee_id', type: 'INT' },
              { name: 'followed_at', type: 'DATE' },
            ],
            rows: [
              [10, 10, '2025-02-01'],
              [10, 12, '2025-02-02'],
              [12, 10, '2025-02-03'],
              [12, 10, '2025-02-04'],
              [11, 99, '2025-02-05'],
              [99, 11, '2025-02-06'],
              [10, 13, '2025-02-07'],
            ],
          },
        ],
      },
    ],
  },

  // 12. Medium 4
  {
    id: 'sql-jn3-12-effective-price-lookup',
    title: 'Order Line Effective Price Lookup',
    difficulty: 'Medium',
    category: 'SQL Joins & Filtering',
    topic: 'Temporal Range Join',
    description: `Catalog prices change over time, and each order line must be valued using the price active on its \`order_date\`.

Join \`order_lines\` to \`price_history\` on \`sku\` where \`order_date >= effective_from\` and either \`effective_to IS NULL\` or \`order_date <= effective_to\`. Compute \`line_total\` as \`ROUND(qty * unit_price, 2)\`.

Return exact columns: \`line_id\`, \`sku\`, \`order_date\`, \`unit_price\`, \`line_total\`.
Round \`unit_price\` to 2 decimal places using \`ROUND(..., 2)\` and order by \`order_date\` ascending, then \`line_id\` ascending.`,
    orderMatters: true,
    hint: 'Join on ol.sku = ph.sku AND ol.order_date >= ph.effective_from AND (ph.effective_to IS NULL OR ol.order_date <= ph.effective_to).',
    solutionSql: `SELECT
  ol.line_id,
  ol.sku,
  ol.order_date,
  ROUND(ph.unit_price, 2) AS unit_price,
  ROUND(ol.qty * ph.unit_price, 2) AS line_total
FROM order_lines ol
INNER JOIN price_history ph
  ON ol.sku = ph.sku
 AND ol.order_date >= ph.effective_from
 AND (ph.effective_to IS NULL OR ol.order_date <= ph.effective_to)
ORDER BY ol.order_date ASC, ol.line_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'order_lines',
            columns: [
              { name: 'line_id', type: 'INT' },
              { name: 'sku', type: 'VARCHAR' },
              { name: 'qty', type: 'INT' },
              { name: 'order_date', type: 'DATE' },
            ],
            rows: [
              [1, 'PRO-10', 2, '2025-01-15'],
              [2, 'PRO-10', 3, '2025-02-05'],
              [3, 'LITE-5', 4, '2025-02-10'],
              [4, 'PRO-10', 1, '2025-03-01'],
            ],
          },
          {
            name: 'price_history',
            columns: [
              { name: 'sku', type: 'VARCHAR' },
              { name: 'effective_from', type: 'DATE' },
              { name: 'effective_to', type: 'DATE' },
              { name: 'unit_price', type: 'DOUBLE' },
            ],
            rows: [
              ['PRO-10', '2025-01-01', '2025-01-31', 49.0],
              ['PRO-10', '2025-02-01', null, 55.0],
              ['LITE-5', '2025-01-01', '2025-01-31', 19.0],
              ['LITE-5', '2025-02-01', '2025-02-28', 22.5],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'order_lines',
            columns: [
              { name: 'line_id', type: 'INT' },
              { name: 'sku', type: 'VARCHAR' },
              { name: 'qty', type: 'INT' },
              { name: 'order_date', type: 'DATE' },
            ],
            rows: [
              [12, 'X-1', 2, '2025-01-31'],
              [11, 'X-1', 3, '2025-01-31'],
              [13, 'X-1', 1, '2025-02-01'],
              [14, 'X-2', 5, '2024-12-31'],
              [15, 'NO-PRICE', 2, '2025-02-15'],
            ],
          },
          {
            name: 'price_history',
            columns: [
              { name: 'sku', type: 'VARCHAR' },
              { name: 'effective_from', type: 'DATE' },
              { name: 'effective_to', type: 'DATE' },
              { name: 'unit_price', type: 'DOUBLE' },
            ],
            rows: [
              ['X-1', '2025-01-01', '2025-01-31', 10.25],
              ['X-1', '2025-02-01', null, 12.0],
              ['X-2', '2025-01-01', null, 30.0],
              ['X-3', '2025-01-01', '2025-03-01', 99.0],
            ],
          },
        ],
      },
    ],
  },

  // 13. Medium 5
  {
    id: 'sql-jn3-13-support-sla-breaches',
    title: 'Support Tickets Breaching Customer SLA',
    difficulty: 'Medium',
    category: 'SQL Joins & Filtering',
    topic: 'Multi-Table Join / SLA Audit',
    description: `Support leadership wants to review every ticket that missed its plan's first-response SLA target.

Join \`tickets\`, \`accounts\`, and \`sla_policies\` (matching \`accounts\` on \`account_id\`, and \`sla_policies\` on both \`plan_id\` and \`priority\`). Keep tickets where \`first_response_mins > max_response_mins\` or \`first_response_mins IS NULL\`. Compute \`overage_mins\` as \`first_response_mins - max_response_mins\` (which stays \`NULL\` if \`first_response_mins\` is \`NULL\`).

Return exact columns: \`ticket_id\`, \`account_name\`, \`priority\`, \`first_response_mins\`, \`max_response_mins\`, \`overage_mins\`.
Order by \`overage_mins\` descending with \`NULLS FIRST\`, then \`ticket_id\` ascending.`,
    orderMatters: true,
    hint: 'Join tickets -> accounts -> sla_policies on plan_id and priority, then filter first_response_mins > max_response_mins OR first_response_mins IS NULL.',
    solutionSql: `SELECT
  t.ticket_id,
  a.account_name,
  t.priority,
  t.first_response_mins,
  s.max_response_mins,
  (t.first_response_mins - s.max_response_mins) AS overage_mins
FROM tickets t
INNER JOIN accounts a ON t.account_id = a.account_id
INNER JOIN sla_policies s
  ON a.plan_id = s.plan_id
 AND t.priority = s.priority
WHERE t.first_response_mins > s.max_response_mins
   OR t.first_response_mins IS NULL
ORDER BY overage_mins DESC NULLS FIRST, t.ticket_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'accounts',
            columns: [
              { name: 'account_id', type: 'INT' },
              { name: 'account_name', type: 'VARCHAR' },
              { name: 'plan_id', type: 'INT' },
            ],
            rows: [
              [1, 'Acme Corp', 1],
              [2, 'BrightLabs', 2],
              [3, 'CloudNine', 1],
              [4, 'DeltaSys', 2],
            ],
          },
          {
            name: 'sla_policies',
            columns: [
              { name: 'plan_id', type: 'INT' },
              { name: 'priority', type: 'VARCHAR' },
              { name: 'max_response_mins', type: 'INT' },
            ],
            rows: [
              [1, 'P1', 15],
              [1, 'P2', 60],
              [2, 'P1', 30],
              [2, 'P2', 120],
            ],
          },
          {
            name: 'tickets',
            columns: [
              { name: 'ticket_id', type: 'INT' },
              { name: 'account_id', type: 'INT' },
              { name: 'priority', type: 'VARCHAR' },
              { name: 'first_response_mins', type: 'INT' },
            ],
            rows: [
              [501, 1, 'P1', 22],
              [502, 1, 'P2', 60],
              [503, 2, 'P1', 18],
              [504, 3, 'P1', 45],
              [505, 4, 'P2', 135],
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
              { name: 'plan_id', type: 'INT' },
            ],
            rows: [
              [10, 'Echo', 1],
              [11, 'Foxtrot', 2],
              [12, 'Gamma', 1],
              [13, 'Helios', 2],
            ],
          },
          {
            name: 'sla_policies',
            columns: [
              { name: 'plan_id', type: 'INT' },
              { name: 'priority', type: 'VARCHAR' },
              { name: 'max_response_mins', type: 'INT' },
            ],
            rows: [
              [1, 'P1', 15],
              [1, 'P2', 60],
              [2, 'P1', 30],
              [2, 'P2', 120],
            ],
          },
          {
            name: 'tickets',
            columns: [
              { name: 'ticket_id', type: 'INT' },
              { name: 'account_id', type: 'INT' },
              { name: 'priority', type: 'VARCHAR' },
              { name: 'first_response_mins', type: 'INT' },
            ],
            rows: [
              [601, 10, 'P1', null],
              [603, 11, 'P1', 40],
              [602, 12, 'P1', 25],
              [604, 13, 'P2', 120],
              [605, 999, 'P1', 50],
            ],
          },
        ],
      },
    ],
  },

  // 14. Medium 6
  {
    id: 'sql-jn3-14-winback-promo-eligibility',
    title: 'Members Eligible for Win-Back Email',
    difficulty: 'Medium',
    category: 'SQL Joins & Filtering',
    topic: 'Multi-Table Anti-Join',
    description: `Lifecycle marketing wants to send a \`'WINBACK25'\` email to dormant high-tier members who have not yet used that code or unsubscribed from email.

Using \`members\`, \`redemptions\`, and \`opt_outs\`, return members whose \`tier\` is \`'Gold'\` or \`'Silver'\` and \`last_active_date < '2025-01-01'\`, who have **no** redemption for \`promo_code = 'WINBACK25'\`, and **no** opt-out for \`channel = 'email'\`.

Return exact columns: \`member_id\`, \`email\`, \`tier\`, \`last_active_date\`.
Order by \`last_active_date\` ascending, then \`member_id\` ascending.`,
    orderMatters: true,
    hint: 'LEFT JOIN redemptions (with promo_code = \'WINBACK25\' in ON) and opt_outs (with channel = \'email\' in ON), then check both right-side IDs are NULL.',
    solutionSql: `SELECT DISTINCT m.member_id, m.email, m.tier, m.last_active_date
FROM members m
LEFT JOIN redemptions r
  ON m.member_id = r.member_id
 AND r.promo_code = 'WINBACK25'
LEFT JOIN opt_outs o
  ON m.member_id = o.member_id
 AND o.channel = 'email'
WHERE m.tier IN ('Gold', 'Silver')
  AND m.last_active_date < DATE '2025-01-01'
  AND r.redemption_id IS NULL
  AND o.member_id IS NULL
ORDER BY m.last_active_date ASC, m.member_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'members',
            columns: [
              { name: 'member_id', type: 'INT' },
              { name: 'email', type: 'VARCHAR' },
              { name: 'tier', type: 'VARCHAR' },
              { name: 'last_active_date', type: 'DATE' },
            ],
            rows: [
              [1, 'a@example.com', 'Gold', '2024-09-15'],
              [2, 'b@example.com', 'Silver', '2024-10-01'],
              [3, 'c@example.com', 'Bronze', '2024-08-20'],
              [4, 'd@example.com', 'Gold', '2025-01-10'],
              [5, 'e@example.com', 'Silver', '2024-11-12'],
            ],
          },
          {
            name: 'redemptions',
            columns: [
              { name: 'redemption_id', type: 'INT' },
              { name: 'member_id', type: 'INT' },
              { name: 'promo_code', type: 'VARCHAR' },
            ],
            rows: [
              [101, 1, 'WELCOME10'],
              [102, 2, 'WINBACK25'],
              [103, 4, 'WELCOME10'],
              [104, 5, 'SUMMER20'],
            ],
          },
          {
            name: 'opt_outs',
            columns: [
              { name: 'member_id', type: 'INT' },
              { name: 'channel', type: 'VARCHAR' },
            ],
            rows: [
              [1, 'sms'],
              [3, 'email'],
              [4, 'push'],
              [5, 'email'],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'members',
            columns: [
              { name: 'member_id', type: 'INT' },
              { name: 'email', type: 'VARCHAR' },
              { name: 'tier', type: 'VARCHAR' },
              { name: 'last_active_date', type: 'DATE' },
            ],
            rows: [
              [12, 'x@example.com', 'Gold', '2024-12-31'],
              [11, 'y@example.com', 'Silver', '2024-12-31'],
              [13, 'z@example.com', 'Gold', '2025-01-01'],
              [14, 'w@example.com', 'Gold', null],
              [15, 'v@example.com', 'Silver', '2024-07-01'],
            ],
          },
          {
            name: 'redemptions',
            columns: [
              { name: 'redemption_id', type: 'INT' },
              { name: 'member_id', type: 'INT' },
              { name: 'promo_code', type: 'VARCHAR' },
            ],
            rows: [
              [201, 11, 'FALL15'],
              [202, 11, 'SPRING5'],
              [203, 15, 'WINBACK25'],
              [204, 999, 'WINBACK25'],
            ],
          },
          {
            name: 'opt_outs',
            columns: [
              { name: 'member_id', type: 'INT' },
              { name: 'channel', type: 'VARCHAR' },
            ],
            rows: [
              [11, 'sms'],
              [12, 'push'],
              [14, 'email'],
              [999, 'email'],
            ],
          },
        ],
      },
    ],
  },

  // 15. Medium 7
  {
    id: 'sql-jn3-15-overlapping-consultant-assignments',
    title: 'Overlapping Consultant Assignments',
    difficulty: 'Medium',
    category: 'SQL Joins & Filtering',
    topic: 'Self-Join / Interval Overlap',
    description: `Resource management needs to detect double-booked consultants whose project assignment date ranges overlap.

Self-join \`assignments\` on \`consultant_id\` with \`a1.assignment_id < a2.assignment_id\`. Treat a \`NULL\` \`end_date\` as \`'9999-12-31'\` (ongoing). Two assignments overlap if \`a1.start_date <= effective_end_2\` and \`a2.start_date <= effective_end_1\`. Compute \`overlap_start\` as \`GREATEST(a1.start_date, a2.start_date)\` and \`overlap_end\` as \`LEAST(effective_end_1, effective_end_2)\`.

Return exact columns: \`consultant_id\`, \`assignment_1_id\`, \`assignment_2_id\`, \`overlap_start\`, \`overlap_end\`.
Order by \`consultant_id\` ascending, \`assignment_1_id\` ascending, then \`assignment_2_id\` ascending.`,
    orderMatters: true,
    hint: 'Self-join assignments with a1.assignment_id < a2.assignment_id and use COALESCE(end_date, DATE \'9999-12-31\') in the overlap condition.',
    solutionSql: `SELECT
  a1.consultant_id,
  a1.assignment_id AS assignment_1_id,
  a2.assignment_id AS assignment_2_id,
  GREATEST(a1.start_date, a2.start_date) AS overlap_start,
  LEAST(COALESCE(a1.end_date, DATE '9999-12-31'), COALESCE(a2.end_date, DATE '9999-12-31')) AS overlap_end
FROM assignments a1
INNER JOIN assignments a2
  ON a1.consultant_id = a2.consultant_id
 AND a1.assignment_id < a2.assignment_id
WHERE a1.start_date <= COALESCE(a2.end_date, DATE '9999-12-31')
  AND a2.start_date <= COALESCE(a1.end_date, DATE '9999-12-31')
ORDER BY a1.consultant_id ASC, assignment_1_id ASC, assignment_2_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'assignments',
            columns: [
              { name: 'assignment_id', type: 'INT' },
              { name: 'consultant_id', type: 'INT' },
              { name: 'project_code', type: 'VARCHAR' },
              { name: 'start_date', type: 'DATE' },
              { name: 'end_date', type: 'DATE' },
            ],
            rows: [
              [1, 10, 'PRJ-A', '2025-01-01', '2025-01-20'],
              [2, 10, 'PRJ-B', '2025-01-15', '2025-02-05'],
              [3, 10, 'PRJ-C', '2025-02-06', '2025-02-28'],
              [4, 20, 'PRJ-D', '2025-03-01', '2025-03-10'],
              [5, 20, 'PRJ-E', '2025-03-10', '2025-03-20'],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'assignments',
            columns: [
              { name: 'assignment_id', type: 'INT' },
              { name: 'consultant_id', type: 'INT' },
              { name: 'project_code', type: 'VARCHAR' },
              { name: 'start_date', type: 'DATE' },
              { name: 'end_date', type: 'DATE' },
            ],
            rows: [
              [11, 30, 'P1', '2025-04-01', null],
              [12, 30, 'P2', '2025-05-01', '2025-05-15'],
              [13, 30, 'P3', '2025-03-01', '2025-03-31'],
              [14, 40, 'P4', '2025-04-01', '2025-04-10'],
              [15, 50, 'P5', '2025-04-01', '2025-04-10'],
            ],
          },
        ],
      },
    ],
  },

  // 16. Medium 8
  {
    id: 'sql-jn3-16-nearby-competitor-stores',
    title: 'Comparable Competitor Store Pairs',
    difficulty: 'Medium',
    category: 'SQL Joins & Filtering',
    topic: 'Self-Join / Proximity Comparison',
    description: `Market intelligence benchmarks stores in the same city operated by rival brands with similar monthly revenue.

Self-join \`stores\` where \`s1.city = s2.city\`, \`s1.brand <> s2.brand\`, \`s1.store_id < s2.store_id\`, and \`ABS(s1.revenue_k - s2.revenue_k) <= 20.0\`. Compute \`revenue_diff\` as \`ROUND(ABS(s1.revenue_k - s2.revenue_k), 2)\`.

Return exact columns: \`city\`, \`store_1_id\`, \`brand_1\`, \`store_2_id\`, \`brand_2\`, \`revenue_diff\`.
Order by \`city\` ascending, \`revenue_diff\` ascending, \`store_1_id\` ascending, then \`store_2_id\` ascending.`,
    orderMatters: true,
    hint: 'Self-join stores on s1.city = s2.city AND s1.brand <> s2.brand AND s1.store_id < s2.store_id, then filter ABS(s1.revenue_k - s2.revenue_k) <= 20.0.',
    solutionSql: `SELECT
  s1.city,
  s1.store_id AS store_1_id,
  s1.brand AS brand_1,
  s2.store_id AS store_2_id,
  s2.brand AS brand_2,
  ROUND(ABS(s1.revenue_k - s2.revenue_k), 2) AS revenue_diff
FROM stores s1
INNER JOIN stores s2
  ON s1.city = s2.city
 AND s1.brand <> s2.brand
 AND s1.store_id < s2.store_id
WHERE ABS(s1.revenue_k - s2.revenue_k) <= 20.0
ORDER BY s1.city ASC, revenue_diff ASC, store_1_id ASC, store_2_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'stores',
            columns: [
              { name: 'store_id', type: 'INT' },
              { name: 'brand', type: 'VARCHAR' },
              { name: 'city', type: 'VARCHAR' },
              { name: 'revenue_k', type: 'DOUBLE' },
            ],
            rows: [
              [1, 'FreshMart', 'Denver', 120.0],
              [2, 'GreenGrocer', 'Denver', 135.5],
              [3, 'FreshMart', 'Denver', 122.0],
              [4, 'ValueBasket', 'Denver', 180.0],
              [5, 'FreshMart', 'Austin', 95.0],
              [6, 'GreenGrocer', 'Austin', 85.0],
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
              { name: 'brand', type: 'VARCHAR' },
              { name: 'city', type: 'VARCHAR' },
              { name: 'revenue_k', type: 'DOUBLE' },
            ],
            rows: [
              [10, 'BrandA', 'Seattle', 100.0],
              [11, 'BrandB', 'Seattle', 120.0],
              [12, 'BrandC', 'Seattle', 80.0],
              [13, 'BrandD', 'Seattle', 120.1],
              [14, 'BrandA', null, 100.0],
              [15, 'BrandB', null, 105.0],
              [16, 'BrandE', 'Seattle', null],
            ],
          },
        ],
      },
    ],
  },

  // 17. Hard 1
  {
    id: 'sql-jn3-17-multi-fact-budget-actuals',
    title: 'Department Budget vs Actuals Reconciliation',
    difficulty: 'Hard',
    category: 'SQL Joins & Filtering',
    topic: 'Multi-Fact FULL OUTER JOIN',
    description: `FP&A needs to reconcile quarterly department budgets against both vendor invoices and payroll expenses, including departments that spent money without a budget.

Aggregate \`vendor_spend\` and \`payroll_spend\` separately by \`(dept_id, fiscal_quarter)\`, then \`FULL OUTER JOIN\` \`budgets\`, aggregated \`vendor_spend\`, and aggregated \`payroll_spend\` on \`(dept_id, fiscal_quarter)\`. Default missing or \`NULL\` figures to \`0.0\`, and compute \`variance = ROUND(budget_amount - (vendor_total + payroll_total), 2)\`. Return only over-budget rows where \`variance < 0\`.

Return exact columns: \`dept_id\`, \`fiscal_quarter\`, \`budget_amount\`, \`vendor_total\`, \`payroll_total\`, \`variance\` (all monetary columns rounded to 2 decimal places).
Order by \`variance\` ascending, \`dept_id\` ascending, then \`fiscal_quarter\` ascending.`,
    orderMatters: true,
    hint: 'Pre-aggregate vendor_spend and payroll_spend in CTEs, then chain two FULL OUTER JOINs using COALESCE across prior tables on the second join.',
    solutionSql: `WITH v AS (
  SELECT dept_id, fiscal_quarter, SUM(COALESCE(amount, 0.0)) AS vendor_total
  FROM vendor_spend
  GROUP BY dept_id, fiscal_quarter
),
p AS (
  SELECT dept_id, fiscal_quarter, SUM(COALESCE(amount, 0.0)) AS payroll_total
  FROM payroll_spend
  GROUP BY dept_id, fiscal_quarter
)
SELECT
  COALESCE(b.dept_id, v.dept_id, p.dept_id) AS dept_id,
  COALESCE(b.fiscal_quarter, v.fiscal_quarter, p.fiscal_quarter) AS fiscal_quarter,
  ROUND(COALESCE(b.budget_amount, 0.0), 2) AS budget_amount,
  ROUND(COALESCE(v.vendor_total, 0.0), 2) AS vendor_total,
  ROUND(COALESCE(p.payroll_total, 0.0), 2) AS payroll_total,
  ROUND(
    COALESCE(b.budget_amount, 0.0) - (COALESCE(v.vendor_total, 0.0) + COALESCE(p.payroll_total, 0.0)),
    2
  ) AS variance
FROM budgets b
FULL OUTER JOIN v
  ON b.dept_id = v.dept_id
 AND b.fiscal_quarter = v.fiscal_quarter
FULL OUTER JOIN p
  ON COALESCE(b.dept_id, v.dept_id) = p.dept_id
 AND COALESCE(b.fiscal_quarter, v.fiscal_quarter) = p.fiscal_quarter
WHERE ROUND(
  COALESCE(b.budget_amount, 0.0) - (COALESCE(v.vendor_total, 0.0) + COALESCE(p.payroll_total, 0.0)),
  2
) < 0
ORDER BY variance ASC, dept_id ASC, fiscal_quarter ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'budgets',
            columns: [
              { name: 'dept_id', type: 'INT' },
              { name: 'fiscal_quarter', type: 'VARCHAR' },
              { name: 'budget_amount', type: 'DOUBLE' },
            ],
            rows: [
              [1, '2025-Q1', 50000.0],
              [2, '2025-Q1', 30000.0],
              [3, '2025-Q1', 20000.0],
              [1, '2025-Q2', 45000.0],
            ],
          },
          {
            name: 'vendor_spend',
            columns: [
              { name: 'spend_id', type: 'INT' },
              { name: 'dept_id', type: 'INT' },
              { name: 'fiscal_quarter', type: 'VARCHAR' },
              { name: 'amount', type: 'DOUBLE' },
            ],
            rows: [
              [101, 1, '2025-Q1', 12000.0],
              [102, 1, '2025-Q1', 8000.0],
              [103, 2, '2025-Q1', 10000.0],
              [104, 4, '2025-Q1', 5500.0],
            ],
          },
          {
            name: 'payroll_spend',
            columns: [
              { name: 'pay_id', type: 'INT' },
              { name: 'dept_id', type: 'INT' },
              { name: 'fiscal_quarter', type: 'VARCHAR' },
              { name: 'amount', type: 'DOUBLE' },
            ],
            rows: [
              [201, 1, '2025-Q1', 34000.0],
              [202, 2, '2025-Q1', 18000.0],
              [203, 4, '2025-Q1', 4000.0],
              [204, 5, '2025-Q1', 7200.0],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'budgets',
            columns: [
              { name: 'dept_id', type: 'INT' },
              { name: 'fiscal_quarter', type: 'VARCHAR' },
              { name: 'budget_amount', type: 'DOUBLE' },
            ],
            rows: [
              [10, '2025-Q3', 1000.0],
              [11, '2025-Q3', 1000.0],
              [12, '2025-Q3', 500.0],
              [13, '2025-Q3', null],
            ],
          },
          {
            name: 'vendor_spend',
            columns: [
              { name: 'spend_id', type: 'INT' },
              { name: 'dept_id', type: 'INT' },
              { name: 'fiscal_quarter', type: 'VARCHAR' },
              { name: 'amount', type: 'DOUBLE' },
            ],
            rows: [
              [301, 10, '2025-Q3', 600.0],
              [302, 11, '2025-Q3', 700.0],
              [303, 12, '2025-Q3', 500.0],
              [304, 14, '2025-Q3', 250.0],
            ],
          },
          {
            name: 'payroll_spend',
            columns: [
              { name: 'pay_id', type: 'INT' },
              { name: 'dept_id', type: 'INT' },
              { name: 'fiscal_quarter', type: 'VARCHAR' },
              { name: 'amount', type: 'DOUBLE' },
            ],
            rows: [
              [401, 10, '2025-Q3', 650.0],
              [402, 11, '2025-Q3', 550.0],
              [403, 13, '2025-Q3', 100.0],
              [404, 14, '2025-Q3', null],
            ],
          },
        ],
      },
    ],
  },

  // 18. Hard 2
  {
    id: 'sql-jn3-18-active-subscription-overlaps',
    title: 'Active Subscription Promo Window Overlaps',
    difficulty: 'Hard',
    category: 'SQL Joins & Filtering',
    topic: 'Interval Overlap / Date Arithmetic',
    description: `Growth analytics wants to measure how many days each active subscription overlapped with tier-matched promotional campaigns during 2025.

Join \`subscriptions\` to \`promo_campaigns\` where \`plan_tier = target_tier\`. Treat a \`NULL\` subscription \`end_date\` as \`'2025-12-31'\`. Match pairs whose inclusive date ranges overlap (\`s.start_date <= p.promo_end\` and \`effective_end_date >= p.promo_start\`), compute inclusive \`overlap_days\` as \`(LEAST(effective_end_date, p.promo_end) - GREATEST(s.start_date, p.promo_start)) + 1\`, and keep only pairs with \`overlap_days >= 5\`.

Return exact columns: \`sub_id\`, \`account_id\`, \`campaign_id\`, \`overlap_days\`, \`discount_pct\`.
Round \`discount_pct\` to 2 decimal places using \`ROUND(..., 2)\` and order by \`overlap_days\` descending, \`sub_id\` ascending, then \`campaign_id\` ascending.`,
    orderMatters: true,
    hint: 'Join on plan_tier = target_tier and date range overlap using COALESCE(s.end_date, DATE \'2025-12-31\'), then filter overlap_days >= 5.',
    solutionSql: `SELECT
  s.sub_id,
  s.account_id,
  p.campaign_id,
  (LEAST(COALESCE(s.end_date, DATE '2025-12-31'), p.promo_end) - GREATEST(s.start_date, p.promo_start)) + 1 AS overlap_days,
  ROUND(p.discount_pct, 2) AS discount_pct
FROM subscriptions s
INNER JOIN promo_campaigns p
  ON s.plan_tier = p.target_tier
 AND s.start_date <= p.promo_end
 AND COALESCE(s.end_date, DATE '2025-12-31') >= p.promo_start
WHERE (LEAST(COALESCE(s.end_date, DATE '2025-12-31'), p.promo_end) - GREATEST(s.start_date, p.promo_start)) + 1 >= 5
ORDER BY overlap_days DESC, s.sub_id ASC, p.campaign_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'subscriptions',
            columns: [
              { name: 'sub_id', type: 'INT' },
              { name: 'account_id', type: 'INT' },
              { name: 'plan_tier', type: 'VARCHAR' },
              { name: 'start_date', type: 'DATE' },
              { name: 'end_date', type: 'DATE' },
            ],
            rows: [
              [101, 501, 'Pro', '2025-01-01', '2025-03-15'],
              [102, 502, 'Pro', '2025-02-10', null],
              [103, 503, 'Starter', '2025-02-01', '2025-02-04'],
              [104, 504, 'Enterprise', '2025-01-10', '2025-02-20'],
            ],
          },
          {
            name: 'promo_campaigns',
            columns: [
              { name: 'campaign_id', type: 'INT' },
              { name: 'target_tier', type: 'VARCHAR' },
              { name: 'promo_start', type: 'DATE' },
              { name: 'promo_end', type: 'DATE' },
              { name: 'discount_pct', type: 'DOUBLE' },
            ],
            rows: [
              [1, 'Pro', '2025-02-01', '2025-02-14', 15.0],
              [2, 'Starter', '2025-02-01', '2025-02-10', 10.0],
              [3, 'Pro', '2025-12-20', '2025-12-31', 20.0],
              [4, 'Enterprise', '2025-02-20', '2025-03-01', 25.0],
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
              { name: 'account_id', type: 'INT' },
              { name: 'plan_tier', type: 'VARCHAR' },
              { name: 'start_date', type: 'DATE' },
              { name: 'end_date', type: 'DATE' },
            ],
            rows: [
              [202, 602, 'Pro', '2025-05-01', '2025-05-05'],
              [201, 601, 'Pro', '2025-05-01', '2025-05-05'],
              [203, 603, 'Pro', '2025-05-05', '2025-05-08'],
              [204, 604, 'Pro', '2025-05-01', '2025-05-01'],
              [205, 605, 'Basic', '2025-05-01', null],
            ],
          },
          {
            name: 'promo_campaigns',
            columns: [
              { name: 'campaign_id', type: 'INT' },
              { name: 'target_tier', type: 'VARCHAR' },
              { name: 'promo_start', type: 'DATE' },
              { name: 'promo_end', type: 'DATE' },
              { name: 'discount_pct', type: 'DOUBLE' },
            ],
            rows: [
              [10, 'Pro', '2025-05-01', '2025-05-10', 12.5],
              [11, 'Pro', '2025-05-01', '2025-05-04', 5.0],
              [12, 'Enterprise', '2025-05-01', '2025-05-20', 30.0],
              [13, 'Pro', '2025-06-01', '2025-06-10', 15.0],
            ],
          },
        ],
      },
    ],
  },

  // 19. Hard 3
  {
    id: 'sql-jn3-19-three-hop-referral-chain',
    title: 'Verified Three-Hop Referral Chains',
    difficulty: 'Hard',
    category: 'SQL Joins & Filtering',
    topic: 'Multi-Hop Self-Join / Cycle Prevention',
    description: `Fraud & growth teams audit multi-level referral chains while filtering out unverified accounts and referral loops.

Using \`users\`, find all 3-user referral chains \`(root -> mid -> leaf)\` where \`mid.referred_by = root.user_id\` and \`leaf.referred_by = mid.user_id\`. Require that **all three** users have \`is_verified = TRUE\` and that all three \`user_id\` values are mutually distinct (no self-referrals or 2-cycles).

Return exact columns: \`root_id\`, \`root_username\`, \`mid_id\`, \`mid_username\`, \`leaf_id\`, \`leaf_username\`.
Order by \`root_id\` ascending, \`mid_id\` ascending, then \`leaf_id\` ascending.`,
    orderMatters: true,
    hint: 'Self-join users three times (root, mid, leaf), require is_verified = TRUE on all three, and check root.user_id <> leaf.user_id (plus <> mid.user_id).',
    solutionSql: `SELECT
  r.user_id AS root_id,
  r.username AS root_username,
  m.user_id AS mid_id,
  m.username AS mid_username,
  l.user_id AS leaf_id,
  l.username AS leaf_username
FROM users r
INNER JOIN users m ON m.referred_by = r.user_id
INNER JOIN users l ON l.referred_by = m.user_id
WHERE r.is_verified = TRUE
  AND m.is_verified = TRUE
  AND l.is_verified = TRUE
  AND r.user_id <> m.user_id
  AND m.user_id <> l.user_id
  AND r.user_id <> l.user_id
ORDER BY root_id ASC, mid_id ASC, leaf_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'users',
            columns: [
              { name: 'user_id', type: 'INT' },
              { name: 'username', type: 'VARCHAR' },
              { name: 'referred_by', type: 'INT' },
              { name: 'is_verified', type: 'BOOLEAN' },
            ],
            rows: [
              [1, 'alice', null, true],
              [2, 'bob', 1, true],
              [3, 'carol', 2, true],
              [4, 'dave', 3, true],
              [5, 'eve', 2, false],
              [6, 'frank', 5, true],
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
              { name: 'referred_by', type: 'INT' },
              { name: 'is_verified', type: 'BOOLEAN' },
            ],
            rows: [
              [10, 'u10', 10, true],
              [11, 'u11', 12, true],
              [12, 'u12', 11, true],
              [13, 'u13', 999, true],
              [14, 'u14', 13, true],
              [15, 'u15', 14, true],
              [16, 'u16', 14, true],
            ],
          },
        ],
      },
    ],
  },

  // 20. Hard 4
  {
    id: 'sql-jn3-20-shipping-rate-card-audit',
    title: 'Carrier Invoice Rate-Card Audit',
    difficulty: 'Hard',
    category: 'SQL Joins & Filtering',
    topic: 'Multi-Key Range Join / LEFT JOIN Audit',
    description: `Logistics finance audits carrier bills against contracted weight-and-zone rate cards to flag missing tariffs and overcharges.

Left-join \`shipments\` to \`rate_cards\` on \`carrier\`, \`zone\`, and \`weight_kg BETWEEN min_kg AND max_kg\`. Compute \`expected_amount = ROUND(base_fee + weight_kg * per_kg_fee, 2)\` and \`overcharge = ROUND(billed_amount - expected_amount, 2)\` (both remain \`NULL\` when no rate card matches). Return shipments that either have **no** matching rate card (\`expected_amount IS NULL\`) or have \`overcharge > 0.01\`.

Return exact columns: \`shipment_id\`, \`carrier\`, \`zone\`, \`weight_kg\`, \`billed_amount\`, \`expected_amount\`, \`overcharge\` (all numeric amounts rounded to 2 decimal places).
Order by \`overcharge\` descending with \`NULLS FIRST\`, then \`shipment_id\` ascending.`,
    orderMatters: true,
    hint: 'LEFT JOIN shipments to rate_cards on carrier, zone, and weight_kg BETWEEN min_kg AND max_kg, then filter expected_amount IS NULL OR overcharge > 0.01.',
    solutionSql: `SELECT
  s.shipment_id,
  s.carrier,
  s.zone,
  ROUND(s.weight_kg, 2) AS weight_kg,
  ROUND(s.billed_amount, 2) AS billed_amount,
  ROUND(rc.base_fee + s.weight_kg * rc.per_kg_fee, 2) AS expected_amount,
  ROUND(s.billed_amount - ROUND(rc.base_fee + s.weight_kg * rc.per_kg_fee, 2), 2) AS overcharge
FROM shipments s
LEFT JOIN rate_cards rc
  ON s.carrier = rc.carrier
 AND s.zone = rc.zone
 AND s.weight_kg BETWEEN rc.min_kg AND rc.max_kg
WHERE rc.carrier IS NULL
   OR ROUND(s.billed_amount - ROUND(rc.base_fee + s.weight_kg * rc.per_kg_fee, 2), 2) > 0.01
ORDER BY overcharge DESC NULLS FIRST, s.shipment_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'rate_cards',
            columns: [
              { name: 'carrier', type: 'VARCHAR' },
              { name: 'zone', type: 'VARCHAR' },
              { name: 'min_kg', type: 'DOUBLE' },
              { name: 'max_kg', type: 'DOUBLE' },
              { name: 'base_fee', type: 'DOUBLE' },
              { name: 'per_kg_fee', type: 'DOUBLE' },
            ],
            rows: [
              ['UPS', 'Z1', 0.0, 5.0, 4.0, 1.5],
              ['UPS', 'Z1', 5.01, 20.0, 6.0, 1.2],
              ['FedEx', 'Z2', 0.0, 10.0, 5.5, 2.0],
              ['DHL', 'Z3', 0.0, 15.0, 8.0, 2.5],
            ],
          },
          {
            name: 'shipments',
            columns: [
              { name: 'shipment_id', type: 'INT' },
              { name: 'carrier', type: 'VARCHAR' },
              { name: 'zone', type: 'VARCHAR' },
              { name: 'weight_kg', type: 'DOUBLE' },
              { name: 'billed_amount', type: 'DOUBLE' },
            ],
            rows: [
              [101, 'UPS', 'Z1', 4.0, 10.0],
              [102, 'UPS', 'Z1', 10.0, 22.5],
              [103, 'FedEx', 'Z2', 3.5, 14.0],
              [104, 'DHL', 'Z9', 2.0, 18.0],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'rate_cards',
            columns: [
              { name: 'carrier', type: 'VARCHAR' },
              { name: 'zone', type: 'VARCHAR' },
              { name: 'min_kg', type: 'DOUBLE' },
              { name: 'max_kg', type: 'DOUBLE' },
              { name: 'base_fee', type: 'DOUBLE' },
              { name: 'per_kg_fee', type: 'DOUBLE' },
            ],
            rows: [
              ['UPS', 'Z1', 0.0, 5.0, 4.0, 1.5],
              ['UPS', 'Z1', 5.01, 20.0, 6.0, 1.2],
              ['FedEx', 'Z1', 0.0, 5.0, 5.0, 1.0],
              ['DHL', 'Z2', 0.0, 5.0, 7.0, 2.0],
            ],
          },
          {
            name: 'shipments',
            columns: [
              { name: 'shipment_id', type: 'INT' },
              { name: 'carrier', type: 'VARCHAR' },
              { name: 'zone', type: 'VARCHAR' },
              { name: 'weight_kg', type: 'DOUBLE' },
              { name: 'billed_amount', type: 'DOUBLE' },
            ],
            rows: [
              [201, 'UPS', 'Z1', 5.0, 11.51],
              [203, 'FedEx', 'Z1', 5.0, 12.0],
              [202, 'UPS', 'Z1', 5.0, 13.5],
              [204, 'DHL', 'Z2', 12.0, 45.0],
              [205, 'UPS', 'Z1', 10.0, 17.5],
            ],
          },
        ],
      },
    ],
  },

  // ============================================================================
  // CATEGORY 2: Aggregations & Group By (5 problems: 2 Easy, 2 Medium, 1 Hard)
  // ============================================================================

  // 21. Easy 1
  {
    id: 'sql-ag3-01-high-return-categories',
    title: 'Categories Exceeding Return Thresholds',
    difficulty: 'Easy',
    category: 'Aggregations & Group By',
    topic: 'GROUP BY / HAVING Thresholds',
    description: `Quality assurance monitors product categories experiencing high return volume and refund impact.

Group \`returns\` by \`category\` and keep only categories with at least \`2\` returns (\`COUNT(*) >= 2\`) and total refunded amount \`>= 100.0\`. Compute \`return_count\` (\`COUNT(*)\`), \`total_refund = ROUND(SUM(COALESCE(refund_amount, 0.0)), 2)\`, and \`avg_refund = ROUND(AVG(refund_amount), 2)\`.

Return exact columns: \`category\`, \`return_count\`, \`total_refund\`, \`avg_refund\`.
Order by \`total_refund\` descending, then \`category\` ascending.`,
    orderMatters: true,
    hint: 'Group by category and use HAVING COUNT(*) >= 2 AND ROUND(SUM(COALESCE(refund_amount, 0.0)), 2) >= 100.0.',
    solutionSql: `SELECT
  category,
  COUNT(*) AS return_count,
  ROUND(SUM(COALESCE(refund_amount, 0.0)), 2) AS total_refund,
  ROUND(AVG(refund_amount), 2) AS avg_refund
FROM returns
GROUP BY category
HAVING COUNT(*) >= 2
   AND ROUND(SUM(COALESCE(refund_amount, 0.0)), 2) >= 100.0
ORDER BY total_refund DESC, category ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'returns',
            columns: [
              { name: 'return_id', type: 'INT' },
              { name: 'category', type: 'VARCHAR' },
              { name: 'refund_amount', type: 'DOUBLE' },
              { name: 'is_damaged', type: 'BOOLEAN' },
            ],
            rows: [
              [1, 'Audio', 85.0, true],
              [2, 'Audio', 65.0, false],
              [3, 'Cables', 15.0, false],
              [4, 'Cables', 20.0, true],
              [5, 'Monitors', 320.0, true],
              [6, 'Keyboards', 70.0, false],
              [7, 'Keyboards', 50.0, true],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'returns',
            columns: [
              { name: 'return_id', type: 'INT' },
              { name: 'category', type: 'VARCHAR' },
              { name: 'refund_amount', type: 'DOUBLE' },
              { name: 'is_damaged', type: 'BOOLEAN' },
            ],
            rows: [
              [11, 'Chairs', 100.0, true],
              [12, 'Chairs', null, false],
              [13, 'Desks', 60.0, false],
              [14, 'Desks', 40.0, false],
              [15, 'Lamps', 99.99, true],
              [16, 'Lamps', 0.0, false],
            ],
          },
        ],
      },
    ],
  },

  // 22. Easy 2
  {
    id: 'sql-ag3-02-distinct-buyers-per-channel',
    title: 'Distinct Buyers per Acquisition Channel',
    difficulty: 'Easy',
    category: 'Aggregations & Group By',
    topic: 'COUNT(DISTINCT) / GROUP BY',
    description: `Marketing wants to compare acquisition channels by unique paying customers and gross revenue from completed orders.

Filter \`purchases\` to \`order_status = 'completed'\` and group by \`channel\`. Compute \`distinct_buyers = COUNT(DISTINCT buyer_id)\`, \`total_orders = COUNT(*)\`, and \`gross_revenue = ROUND(SUM(COALESCE(order_total, 0.0)), 2)\`.

Return exact columns: \`channel\`, \`distinct_buyers\`, \`total_orders\`, \`gross_revenue\`.
Order by \`distinct_buyers\` descending, \`gross_revenue\` descending, then \`channel\` ascending.`,
    orderMatters: true,
    hint: 'Filter WHERE order_status = \'completed\', group by channel, and use COUNT(DISTINCT buyer_id).',
    solutionSql: `SELECT
  channel,
  COUNT(DISTINCT buyer_id) AS distinct_buyers,
  COUNT(*) AS total_orders,
  ROUND(SUM(COALESCE(order_total, 0.0)), 2) AS gross_revenue
FROM purchases
WHERE order_status = 'completed'
GROUP BY channel
ORDER BY distinct_buyers DESC, gross_revenue DESC, channel ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'purchases',
            columns: [
              { name: 'purchase_id', type: 'INT' },
              { name: 'buyer_id', type: 'INT' },
              { name: 'channel', type: 'VARCHAR' },
              { name: 'order_status', type: 'VARCHAR' },
              { name: 'order_total', type: 'DOUBLE' },
            ],
            rows: [
              [1, 101, 'organic', 'completed', 50.0],
              [2, 101, 'organic', 'completed', 75.0],
              [3, 102, 'paid_search', 'completed', 120.0],
              [4, 103, 'paid_search', 'completed', 40.0],
              [5, 104, 'email', 'cancelled', 200.0],
              [6, 105, 'email', 'completed', 90.0],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'purchases',
            columns: [
              { name: 'purchase_id', type: 'INT' },
              { name: 'buyer_id', type: 'INT' },
              { name: 'channel', type: 'VARCHAR' },
              { name: 'order_status', type: 'VARCHAR' },
              { name: 'order_total', type: 'DOUBLE' },
            ],
            rows: [
              [11, 201, 'social', 'completed', 60.0],
              [12, 201, 'social', 'completed', 40.0],
              [13, null, 'social', 'completed', 25.0],
              [14, 202, 'referral', 'completed', 100.0],
              [15, 203, 'direct', 'completed', 100.0],
              [16, 204, 'direct', 'refunded', 300.0],
            ],
          },
        ],
      },
    ],
  },

  // 23. Medium 1
  {
    id: 'sql-ag3-03-region-plan-conditional-counts',
    title: 'Regional Plan Breakdown & Active MRR',
    difficulty: 'Medium',
    category: 'Aggregations & Group By',
    topic: 'Multi-Column GROUP BY / Conditional Counts',
    description: `SaaS finance reviews active vs. churned subscription counts and active MRR across each region and plan tier.

Group \`subscriptions\` by \`region\` and \`plan_tier\`. Compute:
- \`total_subs\`: total rows in the group
- \`active_subs\`: rows where \`status = 'active'\`
- \`churned_subs\`: rows where \`status = 'churned'\`
- \`active_mrr\`: \`ROUND(COALESCE(SUM(mrr) FILTER (WHERE status = 'active'), 0.0), 2)\`

Keep only groups with \`total_subs >= 2\`.
Return exact columns: \`region\`, \`plan_tier\`, \`total_subs\`, \`active_subs\`, \`churned_subs\`, \`active_mrr\`.
Order by \`active_mrr\` descending, \`region\` ascending, then \`plan_tier\` ascending.`,
    orderMatters: true,
    hint: 'Group by region and plan_tier, use COUNT(*) FILTER (WHERE ...) or CASE expressions, and filter HAVING COUNT(*) >= 2.',
    solutionSql: `SELECT
  region,
  plan_tier,
  COUNT(*) AS total_subs,
  COUNT(*) FILTER (WHERE status = 'active') AS active_subs,
  COUNT(*) FILTER (WHERE status = 'churned') AS churned_subs,
  ROUND(COALESCE(SUM(mrr) FILTER (WHERE status = 'active'), 0.0), 2) AS active_mrr
FROM subscriptions
GROUP BY region, plan_tier
HAVING COUNT(*) >= 2
ORDER BY active_mrr DESC, region ASC, plan_tier ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'subscriptions',
            columns: [
              { name: 'sub_id', type: 'INT' },
              { name: 'region', type: 'VARCHAR' },
              { name: 'plan_tier', type: 'VARCHAR' },
              { name: 'status', type: 'VARCHAR' },
              { name: 'mrr', type: 'DOUBLE' },
            ],
            rows: [
              [1, 'NA', 'Pro', 'active', 99.0],
              [2, 'NA', 'Pro', 'churned', 99.0],
              [3, 'NA', 'Pro', 'active', 99.0],
              [4, 'EU', 'Enterprise', 'active', 450.0],
              [5, 'EU', 'Enterprise', 'paused', 450.0],
              [6, 'APAC', 'Starter', 'active', 29.0],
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
              { name: 'region', type: 'VARCHAR' },
              { name: 'plan_tier', type: 'VARCHAR' },
              { name: 'status', type: 'VARCHAR' },
              { name: 'mrr', type: 'DOUBLE' },
            ],
            rows: [
              [11, 'EU', 'Starter', 'churned', 29.0],
              [12, 'EU', 'Starter', 'churned', 29.0],
              [13, 'NA', 'Starter', 'active', null],
              [14, 'NA', 'Starter', 'paused', 29.0],
              [15, 'APAC', 'Pro', 'active', 120.0],
              [16, 'APAC', 'Pro', 'active', 80.0],
              [17, 'NA', 'Pro', 'active', 200.0],
            ],
          },
        ],
      },
    ],
  },

  // 24. Medium 2
  {
    id: 'sql-ag3-04-courier-on-time-rates',
    title: 'Courier On-Time Delivery Rates',
    difficulty: 'Medium',
    category: 'Aggregations & Group By',
    topic: 'Multi-Column GROUP BY / Conditional Rates',
    description: `Operations tracks courier on-time performance by region across completed deliveries.

Filter \`deliveries\` to \`delivery_status = 'delivered'\`, then group by \`courier_name\` and \`region\`. Compute:
- \`completed_deliveries\`: \`COUNT(*)\`
- \`on_time_count\`: count of rows where \`delivered_on_time = TRUE\`
- \`on_time_pct\`: \`ROUND(100.0 * on_time_count / COUNT(*), 2)\`

Keep only \`(courier_name, region)\` pairs with \`completed_deliveries >= 2\`.
Return exact columns: \`courier_name\`, \`region\`, \`completed_deliveries\`, \`on_time_count\`, \`on_time_pct\`.
Order by \`on_time_pct\` descending, \`completed_deliveries\` descending, \`courier_name\` ascending, then \`region\` ascending.`,
    orderMatters: true,
    hint: 'Filter WHERE delivery_status = \'delivered\', group by courier_name, region, and divide 100.0 * COUNT(*) FILTER (WHERE delivered_on_time = TRUE) by COUNT(*).',
    solutionSql: `SELECT
  courier_name,
  region,
  COUNT(*) AS completed_deliveries,
  COUNT(*) FILTER (WHERE delivered_on_time = TRUE) AS on_time_count,
  ROUND(100.0 * COUNT(*) FILTER (WHERE delivered_on_time = TRUE) / COUNT(*), 2) AS on_time_pct
FROM deliveries
WHERE delivery_status = 'delivered'
GROUP BY courier_name, region
HAVING COUNT(*) >= 2
ORDER BY on_time_pct DESC, completed_deliveries DESC, courier_name ASC, region ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'deliveries',
            columns: [
              { name: 'delivery_id', type: 'INT' },
              { name: 'courier_name', type: 'VARCHAR' },
              { name: 'region', type: 'VARCHAR' },
              { name: 'delivered_on_time', type: 'BOOLEAN' },
              { name: 'delivery_status', type: 'VARCHAR' },
            ],
            rows: [
              [1, 'SwiftShip', 'West', true, 'delivered'],
              [2, 'SwiftShip', 'West', true, 'delivered'],
              [3, 'SwiftShip', 'West', false, 'delivered'],
              [4, 'QuickDrop', 'East', true, 'delivered'],
              [5, 'QuickDrop', 'East', true, 'delivered'],
              [6, 'QuickDrop', 'East', false, 'cancelled'],
              [7, 'SwiftShip', 'East', true, 'delivered'],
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
              { name: 'courier_name', type: 'VARCHAR' },
              { name: 'region', type: 'VARCHAR' },
              { name: 'delivered_on_time', type: 'BOOLEAN' },
              { name: 'delivery_status', type: 'VARCHAR' },
            ],
            rows: [
              [11, 'BetaCouriers', 'North', true, 'delivered'],
              [12, 'BetaCouriers', 'North', null, 'delivered'],
              [13, 'AlphaPost', 'South', true, 'delivered'],
              [14, 'AlphaPost', 'South', false, 'delivered'],
              [15, 'AlphaPost', 'South', true, 'delivered'],
              [16, 'BetaCouriers', 'North', true, 'in_transit'],
              [17, 'GammaRun', 'West', false, null],
            ],
          },
        ],
      },
    ],
  },

  // 25. Hard 1
  {
    id: 'sql-ag3-05-campaign-conversion-roas',
    title: 'Campaign Clicks, Converters & ROAS',
    difficulty: 'Hard',
    category: 'Aggregations & Group By',
    topic: 'Multi-Table Join + Distinct Conditional Aggregation',
    description: `Performance marketing evaluates return on ad spend (ROAS) after filtering out bot click traffic.

Left-join \`campaigns\` to \`clicks\` keeping only non-bot clicks (\`cl.is_bot = FALSE\`), then left-join \`conversions\` on \`click_id\`. Group by \`campaign_id\`, \`campaign_name\`, \`channel\`, and \`ad_spend\`. Compute:
- \`valid_clicks\`: \`COUNT(DISTINCT cl.click_id)\`
- \`converting_visitors\`: \`COUNT(DISTINCT CASE WHEN cv.conversion_id IS NOT NULL THEN cl.visitor_id END)\`
- \`total_revenue\`: \`ROUND(COALESCE(SUM(cv.revenue), 0.0), 2)\`
- \`roas\`: \`ROUND(COALESCE(SUM(cv.revenue), 0.0) / NULLIF(c.ad_spend, 0.0), 2)\` (returns \`NULL\` if \`ad_spend\` is \`0\` or \`NULL\`)

Include only campaigns with \`valid_clicks >= 2\` or \`total_revenue > 0\`.
Return exact columns: \`campaign_id\`, \`campaign_name\`, \`channel\`, \`valid_clicks\`, \`converting_visitors\`, \`total_revenue\`, \`roas\`.
Order by \`roas\` descending with \`NULLS LAST\`, \`total_revenue\` descending, then \`campaign_id\` ascending.`,
    orderMatters: true,
    hint: 'Put cl.is_bot = FALSE inside the LEFT JOIN ON condition so campaigns without valid clicks remain, then use COUNT(DISTINCT ...) and NULLIF(ad_spend, 0.0).',
    solutionSql: `SELECT
  c.campaign_id,
  c.campaign_name,
  c.channel,
  COUNT(DISTINCT cl.click_id) AS valid_clicks,
  COUNT(DISTINCT CASE WHEN cv.conversion_id IS NOT NULL THEN cl.visitor_id END) AS converting_visitors,
  ROUND(COALESCE(SUM(cv.revenue), 0.0), 2) AS total_revenue,
  ROUND(COALESCE(SUM(cv.revenue), 0.0) / NULLIF(c.ad_spend, 0.0), 2) AS roas
FROM campaigns c
LEFT JOIN clicks cl
  ON c.campaign_id = cl.campaign_id
 AND cl.is_bot = FALSE
LEFT JOIN conversions cv
  ON cl.click_id = cv.click_id
GROUP BY c.campaign_id, c.campaign_name, c.channel, c.ad_spend
HAVING COUNT(DISTINCT cl.click_id) >= 2
    OR ROUND(COALESCE(SUM(cv.revenue), 0.0), 2) > 0
ORDER BY roas DESC NULLS LAST, total_revenue DESC, c.campaign_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'campaigns',
            columns: [
              { name: 'campaign_id', type: 'INT' },
              { name: 'campaign_name', type: 'VARCHAR' },
              { name: 'channel', type: 'VARCHAR' },
              { name: 'ad_spend', type: 'DOUBLE' },
            ],
            rows: [
              [1, 'Spring Search', 'Search', 200.0],
              [2, 'Retargeting Q1', 'Display', 150.0],
              [3, 'Brand Social', 'Social', 100.0],
              [4, 'Zero Traffic', 'Email', 50.0],
            ],
          },
          {
            name: 'clicks',
            columns: [
              { name: 'click_id', type: 'INT' },
              { name: 'campaign_id', type: 'INT' },
              { name: 'visitor_id', type: 'INT' },
              { name: 'is_bot', type: 'BOOLEAN' },
            ],
            rows: [
              [10, 1, 501, false],
              [11, 1, 501, false],
              [12, 1, 502, false],
              [13, 1, 503, true],
              [14, 2, 504, false],
              [15, 2, 505, false],
              [16, 3, 506, true],
            ],
          },
          {
            name: 'conversions',
            columns: [
              { name: 'conversion_id', type: 'INT' },
              { name: 'click_id', type: 'INT' },
              { name: 'revenue', type: 'DOUBLE' },
            ],
            rows: [
              [901, 10, 180.0],
              [902, 11, 120.0],
              [903, 12, 100.0],
              [904, 13, 999.0],
              [905, 14, 75.0],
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
              { name: 'channel', type: 'VARCHAR' },
              { name: 'ad_spend', type: 'DOUBLE' },
            ],
            rows: [
              [10, 'Partner Free', 'Affiliate', 0.0],
              [11, 'Alpha Ads', 'Search', 100.0],
              [12, 'Beta Ads', 'Search', 100.0],
              [13, 'Bot Magnet', 'Display', 80.0],
            ],
          },
          {
            name: 'clicks',
            columns: [
              { name: 'click_id', type: 'INT' },
              { name: 'campaign_id', type: 'INT' },
              { name: 'visitor_id', type: 'INT' },
              { name: 'is_bot', type: 'BOOLEAN' },
            ],
            rows: [
              [20, 10, 701, false],
              [21, 10, 701, false],
              [22, 11, 702, false],
              [23, 12, 703, false],
              [24, 12, 704, false],
              [25, 13, 705, true],
            ],
          },
          {
            name: 'conversions',
            columns: [
              { name: 'conversion_id', type: 'INT' },
              { name: 'click_id', type: 'INT' },
              { name: 'revenue', type: 'DOUBLE' },
            ],
            rows: [
              [910, 20, 50.0],
              [911, 20, 25.0],
              [912, 22, 150.0],
              [913, 23, 150.0],
              [914, 25, 500.0],
            ],
          },
        ],
      },
    ],
  },
];
