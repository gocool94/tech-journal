export const SQL_PROBLEMS = [
  // ============================================================================
  // CATEGORY: SQL Basics & Filtering (25 problems: 20 Easy, 5 Medium)
  // ============================================================================

  // 1. Easy 1
  {
    id: 'sql-bas-high-value-orders',
    title: 'High-Value Completed Orders',
    difficulty: 'Easy',
    category: 'SQL Basics & Filtering',
    topic: 'SELECT / WHERE / ORDER BY',
    description: `Finance wants to review all completed orders with a total amount of at least \`150.00\`.

From table \`orders\`, return orders where \`status\` equals \`'completed'\` and \`total_amount >= 150.00\`.
Rows where \`status\` or \`total_amount\` is \`NULL\` should not be returned.

Return exact columns: \`order_id\`, \`customer_id\`, \`total_amount\`.
Order by \`total_amount\` descending, then \`order_id\` ascending.`,
    orderMatters: true,
    hint: 'Filter with WHERE status = \'completed\' AND total_amount >= 150.00, then sort with ORDER BY total_amount DESC, order_id ASC.',
    solutionSql: `SELECT order_id, customer_id, total_amount
FROM orders
WHERE status = 'completed'
  AND total_amount >= 150.00
ORDER BY total_amount DESC, order_id ASC`,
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
              { name: 'total_amount', type: 'DOUBLE' },
            ],
            rows: [
              [101, 1, 'completed', 240.5],
              [102, 2, 'pending', 310.0],
              [103, 3, 'completed', 149.99],
              [104, 4, 'completed', 150.0],
              [105, 5, 'cancelled', 500.0],
              [106, 6, 'completed', 420.0],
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
              { name: 'total_amount', type: 'DOUBLE' },
            ],
            rows: [
              [205, 10, 'completed', 200.0],
              [202, 11, 'completed', 200.0],
              [203, 12, null, 250.0],
              [204, 13, 'completed', null],
              [201, 14, 'COMPLETED', 300.0],
              [206, 15, 'completed', 150.0],
            ],
          },
        ],
      },
    ],
  },

  // 2. Easy 2
  {
    id: 'sql-bas-distinct-active-cities',
    title: 'Distinct Active Store Cities',
    difficulty: 'Easy',
    category: 'SQL Basics & Filtering',
    topic: 'SELECT DISTINCT / WHERE',
    description: `Operations needs a deduplicated list of cities that currently have at least one active store.

From table \`stores\`, return all unique non-null \`city\` values where \`is_active\` is \`TRUE\` and \`city\` is \`NOT NULL\`.

Return exact column: \`city\`.
Order by \`city\` ascending.`,
    orderMatters: true,
    hint: 'Use SELECT DISTINCT city with WHERE is_active = TRUE AND city IS NOT NULL.',
    solutionSql: `SELECT DISTINCT city
FROM stores
WHERE is_active = TRUE
  AND city IS NOT NULL
ORDER BY city ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'stores',
            columns: [
              { name: 'store_id', type: 'INT' },
              { name: 'city', type: 'VARCHAR' },
              { name: 'is_active', type: 'BOOLEAN' },
            ],
            rows: [
              [1, 'Seattle', true],
              [2, 'Austin', true],
              [3, 'Seattle', true],
              [4, 'Denver', false],
              [5, 'Boston', true],
              [6, 'Austin', false],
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
              { name: 'city', type: 'VARCHAR' },
              { name: 'is_active', type: 'BOOLEAN' },
            ],
            rows: [
              [10, null, true],
              [11, 'Chicago', true],
              [12, 'Chicago', true],
              [13, 'Miami', null],
              [14, 'Atlanta', true],
            ],
          },
        ],
      },
    ],
  },

  // 3. Easy 3
  {
    id: 'sql-bas-top-three-salaries',
    title: 'Top 3 Highest-Paid Engineers',
    difficulty: 'Easy',
    category: 'SQL Basics & Filtering',
    topic: 'ORDER BY / LIMIT',
    description: `HR is auditing top engineering compensation.

From table \`employees\`, find the top 3 highest-paid employees in the \`'Engineering'\` department (ignore rows where \`salary\` is \`NULL\`).

Return exact columns: \`emp_id\`, \`full_name\`, \`salary\`.
Order by \`salary\` descending, then \`emp_id\` ascending, and limit to 3 rows.`,
    orderMatters: true,
    hint: 'Filter department = \'Engineering\' AND salary IS NOT NULL, sort by salary DESC, emp_id ASC, and add LIMIT 3.',
    solutionSql: `SELECT emp_id, full_name, salary
FROM employees
WHERE department = 'Engineering'
  AND salary IS NOT NULL
ORDER BY salary DESC, emp_id ASC
LIMIT 3`,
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
              { name: 'salary', type: 'INT' },
            ],
            rows: [
              [1, 'Ava Chen', 'Engineering', 165000],
              [2, 'Liam Scott', 'Sales', 190000],
              [3, 'Noah Patel', 'Engineering', 180000],
              [4, 'Mia Torres', 'Engineering', 150000],
              [5, 'Ethan Kim', 'Engineering', 175000],
              [6, 'Zoe Brooks', 'Engineering', 140000],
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
              { name: 'salary', type: 'INT' },
            ],
            rows: [
              [14, 'Dan Wu', 'Engineering', 170000],
              [11, 'Amy Fox', 'Engineering', 170000],
              [12, 'Ben Cole', 'Engineering', 170000],
              [13, 'Cara Diaz', 'Engineering', null],
              [15, 'Eli Reed', 'Engineering', 170000],
            ],
          },
        ],
      },
    ],
  },

  // 4. Easy 4
  {
    id: 'sql-bas-target-categories-in',
    title: 'In-Stock Products in Selected Categories',
    difficulty: 'Easy',
    category: 'SQL Basics & Filtering',
    topic: 'IN / BOOLEAN filter',
    description: `Merchandising wants a list of currently available products belonging to core hardware categories.

From table \`products\`, return all products where \`category\` is in \`('Laptops', 'Monitors', 'Keyboards')\` and \`in_stock\` is \`TRUE\`.

Return exact columns: \`product_id\`, \`product_name\`, \`category\`, \`price\`.
Order by \`price\` ascending, then \`product_id\` ascending.`,
    orderMatters: true,
    hint: 'Use category IN (\'Laptops\', \'Monitors\', \'Keyboards\') AND in_stock = TRUE.',
    solutionSql: `SELECT product_id, product_name, category, price
FROM products
WHERE category IN ('Laptops', 'Monitors', 'Keyboards')
  AND in_stock = TRUE
ORDER BY price ASC, product_id ASC`,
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
              { name: 'price', type: 'DOUBLE' },
              { name: 'in_stock', type: 'BOOLEAN' },
            ],
            rows: [
              [1, 'AirBook 14', 'Laptops', 999.0, true],
              [2, 'MechKey Pro', 'Keyboards', 129.99, true],
              [3, 'UltraView 27', 'Monitors', 349.5, false],
              [4, 'GlideMouse', 'Mice', 49.99, true],
              [5, 'ClearDisplay 24', 'Monitors', 229.0, true],
              [6, 'SlimKey Mini', 'Keyboards', 89.0, true],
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
              { name: 'price', type: 'DOUBLE' },
              { name: 'in_stock', type: 'BOOLEAN' },
            ],
            rows: [
              [22, 'KeyPad B', 'Keyboards', 99.0, true],
              [21, 'KeyPad A', 'Keyboards', 99.0, true],
              [23, 'Unknown Item', null, 50.0, true],
              [24, 'Null Stock', 'Laptops', 800.0, null],
              [25, 'Monitor X', 'Monitors', 199.0, true],
            ],
          },
        ],
      },
    ],
  },

  // 5. Easy 5
  {
    id: 'sql-bas-exclude-terminal-statuses',
    title: 'Active Shipments Excluding Terminal Statuses',
    difficulty: 'Easy',
    category: 'SQL Basics & Filtering',
    topic: 'NOT IN / NULL exclusion',
    description: `Logistics wants to monitor shipments that have not reached a terminal state.

From table \`shipments\`, return shipments whose \`status\` is known (\`IS NOT NULL\`) and is **not** in \`('delivered', 'cancelled', 'returned')\`.

Return exact columns: \`shipment_id\`, \`carrier\`, \`status\`.
Order by \`shipment_id\` ascending.`,
    orderMatters: true,
    hint: 'Use status IS NOT NULL AND status NOT IN (\'delivered\', \'cancelled\', \'returned\').',
    solutionSql: `SELECT shipment_id, carrier, status
FROM shipments
WHERE status IS NOT NULL
  AND status NOT IN ('delivered', 'cancelled', 'returned')
ORDER BY shipment_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'shipments',
            columns: [
              { name: 'shipment_id', type: 'INT' },
              { name: 'carrier', type: 'VARCHAR' },
              { name: 'status', type: 'VARCHAR' },
            ],
            rows: [
              [301, 'UPS', 'in_transit'],
              [302, 'FedEx', 'delivered'],
              [303, 'DHL', 'out_for_delivery'],
              [304, 'UPS', 'cancelled'],
              [305, 'USPS', 'label_created'],
              [306, 'FedEx', 'returned'],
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
              { name: 'carrier', type: 'VARCHAR' },
              { name: 'status', type: 'VARCHAR' },
            ],
            rows: [
              [405, 'UPS', null],
              [402, 'DHL', 'customs_hold'],
              [401, 'FedEx', 'delivered'],
              [404, null, 'in_transit'],
              [403, 'USPS', 'returned'],
            ],
          },
        ],
      },
    ],
  },

  // 6. Easy 6
  {
    id: 'sql-bas-midrange-hotels-between',
    title: 'Mid-Range Hotel Rooms',
    difficulty: 'Easy',
    category: 'SQL Basics & Filtering',
    topic: 'BETWEEN / Inclusive Bounds',
    description: `Travel booking wants to highlight mid-range hotel listings priced between \`100.00\` and \`250.00\` per night (inclusive).

From table \`hotels\`, return all hotels where \`nightly_rate BETWEEN 100.00 AND 250.00\` and \`rating >= 4.0\`.
Rows with \`NULL\` in \`nightly_rate\` or \`rating\` are excluded.

Return exact columns: \`hotel_id\`, \`hotel_name\`, \`nightly_rate\`, \`rating\`.
Order by \`nightly_rate\` ascending, then \`rating\` descending, then \`hotel_id\` ascending.`,
    orderMatters: true,
    hint: 'BETWEEN is inclusive of both 100.00 and 250.00; combine it with rating >= 4.0.',
    solutionSql: `SELECT hotel_id, hotel_name, nightly_rate, rating
FROM hotels
WHERE nightly_rate BETWEEN 100.00 AND 250.00
  AND rating >= 4.0
ORDER BY nightly_rate ASC, rating DESC, hotel_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'hotels',
            columns: [
              { name: 'hotel_id', type: 'INT' },
              { name: 'hotel_name', type: 'VARCHAR' },
              { name: 'nightly_rate', type: 'DOUBLE' },
              { name: 'rating', type: 'DOUBLE' },
            ],
            rows: [
              [1, 'Pine Inn', 99.99, 4.5],
              [2, 'Harbor Suites', 100.0, 4.2],
              [3, 'Metro Lodge', 180.0, 3.8],
              [4, 'Cedar Plaza', 250.0, 4.6],
              [5, 'Grand Palace', 250.01, 4.9],
              [6, 'Riverfront Hotel', 165.0, 4.4],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'hotels',
            columns: [
              { name: 'hotel_id', type: 'INT' },
              { name: 'hotel_name', type: 'VARCHAR' },
              { name: 'nightly_rate', type: 'DOUBLE' },
              { name: 'rating', type: 'DOUBLE' },
            ],
            rows: [
              [12, 'Oak Stay', 150.0, 4.5],
              [11, 'Maple Stay', 150.0, 4.5],
              [13, 'Elm Stay', 150.0, 4.8],
              [14, 'Null Rate', null, 4.7],
              [15, 'Null Rating', 140.0, null],
              [16, 'Exact Min', 100.0, 4.0],
            ],
          },
        ],
      },
    ],
  },

  // 7. Easy 7
  {
    id: 'sql-bas-sku-prefix-like',
    title: 'Hardware SKU Prefix Filter',
    difficulty: 'Easy',
    category: 'SQL Basics & Filtering',
    topic: 'LIKE pattern matching',
    description: `Inventory wants to list all items whose \`sku\` starts with the exact case-sensitive prefix \`'HW-'\`.

From table \`inventory\`, return rows where \`sku LIKE 'HW-%'\` (rows with \`NULL\` \`sku\` are excluded).

Return exact columns: \`item_id\`, \`sku\`, \`quantity\`.
Order by \`sku\` ascending, then \`item_id\` ascending.`,
    orderMatters: true,
    hint: 'Use WHERE sku LIKE \'HW-%\' to match strings starting with uppercase HW-.',
    solutionSql: `SELECT item_id, sku, quantity
FROM inventory
WHERE sku LIKE 'HW-%'
ORDER BY sku ASC, item_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'inventory',
            columns: [
              { name: 'item_id', type: 'INT' },
              { name: 'sku', type: 'VARCHAR' },
              { name: 'quantity', type: 'INT' },
            ],
            rows: [
              [1, 'HW-104', 12],
              [2, 'SW-201', 50],
              [3, 'HW-102', 0],
              [4, 'AC-900', 8],
              [5, 'HW-305', 25],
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
              { name: 'item_id', type: 'INT' },
              { name: 'sku', type: 'VARCHAR' },
              { name: 'quantity', type: 'INT' },
            ],
            rows: [
              [20, 'hw-999', 5],
              [21, 'XHW-100', 10],
              [22, 'HW-200', 3],
              [23, 'HW-200', 7],
              [24, null, 15],
            ],
          },
        ],
      },
    ],
  },

  // 8. Easy 8
  {
    id: 'sql-bas-cloud-articles-ilike',
    title: 'Case-Insensitive Cloud Knowledge Base Search',
    difficulty: 'Easy',
    category: 'SQL Basics & Filtering',
    topic: 'ILIKE substring search',
    description: `A user searched the knowledge base for articles mentioning \`cloud\` regardless of letter casing.

From table \`kb_articles\`, return all published articles (\`is_published = TRUE\`) whose \`title\` contains \`'cloud'\` (case-insensitive, using \`ILIKE\`).

Return exact columns: \`article_id\`, \`title\`, \`views\`.
Order by \`views\` descending, then \`article_id\` ascending.`,
    orderMatters: true,
    hint: 'Use title ILIKE \'%cloud%\' AND is_published = TRUE in DuckDB.',
    solutionSql: `SELECT article_id, title, views
FROM kb_articles
WHERE is_published = TRUE
  AND title ILIKE '%cloud%'
ORDER BY views DESC, article_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'kb_articles',
            columns: [
              { name: 'article_id', type: 'INT' },
              { name: 'title', type: 'VARCHAR' },
              { name: 'is_published', type: 'BOOLEAN' },
              { name: 'views', type: 'INT' },
            ],
            rows: [
              [1, 'Getting Started with Cloud Storage', true, 1200],
              [2, 'Local Docker Setup', true, 3400],
              [3, 'CLOUD Security Checklist', true, 950],
              [4, 'Draft: Multi-cloud Routing', false, 10],
              [5, 'Migrating to iCloud Backups', true, 600],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'kb_articles',
            columns: [
              { name: 'article_id', type: 'INT' },
              { name: 'title', type: 'VARCHAR' },
              { name: 'is_published', type: 'BOOLEAN' },
              { name: 'views', type: 'INT' },
            ],
            rows: [
              [12, 'hybrid-CLOUD basics', true, 500],
              [11, 'Cloudflare DNS Guide', true, 500],
              [13, null, true, 900],
              [14, 'Cloud Cost Controls', null, 400],
              [15, 'clouddrive sync', true, 200],
            ],
          },
        ],
      },
    ],
  },

  // 9. Easy 9
  {
    id: 'sql-bas-missing-email-users',
    title: 'Users Missing Email Addresses',
    difficulty: 'Easy',
    category: 'SQL Basics & Filtering',
    topic: 'IS NULL',
    description: `Account security needs a list of active user accounts that do not have an email address on file.

From table \`users\`, return all users where \`email IS NULL\` and \`status = 'active'\`.

Return exact columns: \`user_id\`, \`username\`, \`created_at\`.
Order by \`created_at\` ascending, then \`user_id\` ascending.`,
    orderMatters: true,
    hint: 'Always check for missing values with IS NULL rather than = NULL.',
    solutionSql: `SELECT user_id, username, created_at
FROM users
WHERE email IS NULL
  AND status = 'active'
ORDER BY created_at ASC, user_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'users',
            columns: [
              { name: 'user_id', type: 'INT' },
              { name: 'username', type: 'VARCHAR' },
              { name: 'email', type: 'VARCHAR' },
              { name: 'status', type: 'VARCHAR' },
              { name: 'created_at', type: 'DATE' },
            ],
            rows: [
              [1, 'm_lin', null, 'active', '2025-01-10'],
              [2, 'j_doe', 'j@example.com', 'active', '2025-01-12'],
              [3, 'k_wu', null, 'suspended', '2025-01-15'],
              [4, 'a_ray', null, 'active', '2025-02-01'],
              [5, 's_fox', '', 'active', '2025-02-05'],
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
              { name: 'email', type: 'VARCHAR' },
              { name: 'status', type: 'VARCHAR' },
              { name: 'created_at', type: 'DATE' },
            ],
            rows: [
              [15, 'z_lee', null, 'active', '2025-03-01'],
              [12, 'b_kim', null, 'active', '2025-03-01'],
              [13, 'c_tan', null, null, '2025-02-20'],
              [14, 'd_roy', 'NULL', 'active', '2025-02-25'],
            ],
          },
        ],
      },
    ],
  },

  // 10. Easy 10
  {
    id: 'sql-bas-verified-contacts-not-null',
    title: 'Verified Contacts with Phone Numbers',
    difficulty: 'Easy',
    category: 'SQL Basics & Filtering',
    topic: 'IS NOT NULL',
    description: `Support wants to export contacts eligible for SMS notifications.

From table \`contacts\`, return all contacts where \`phone IS NOT NULL\` and \`sms_opt_in = TRUE\`.

Return exact columns: \`contact_id\`, \`full_name\`, \`phone\`.
Order by \`full_name\` ascending, then \`contact_id\` ascending.`,
    orderMatters: true,
    hint: 'Filter using phone IS NOT NULL AND sms_opt_in = TRUE.',
    solutionSql: `SELECT contact_id, full_name, phone
FROM contacts
WHERE phone IS NOT NULL
  AND sms_opt_in = TRUE
ORDER BY full_name ASC, contact_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'contacts',
            columns: [
              { name: 'contact_id', type: 'INT' },
              { name: 'full_name', type: 'VARCHAR' },
              { name: 'phone', type: 'VARCHAR' },
              { name: 'sms_opt_in', type: 'BOOLEAN' },
            ],
            rows: [
              [1, 'Clara Vance', '555-0101', true],
              [2, 'Derek Cho', null, true],
              [3, 'Elena Ruiz', '555-0103', false],
              [4, 'Aaron Bell', '555-0104', true],
              [5, 'Fiona Grant', '555-0105', true],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'contacts',
            columns: [
              { name: 'contact_id', type: 'INT' },
              { name: 'full_name', type: 'VARCHAR' },
              { name: 'phone', type: 'VARCHAR' },
              { name: 'sms_opt_in', type: 'BOOLEAN' },
            ],
            rows: [
              [22, 'Sam Lee', '555-0202', true],
              [21, 'Sam Lee', '555-0201', true],
              [23, 'Pat Kim', null, null],
              [24, 'Nora Yu', '555-0204', null],
            ],
          },
        ],
      },
    ],
  },

  // 11. Easy 11
  {
    id: 'sql-bas-discounted-line-total',
    title: 'Net Line-Item Revenue',
    difficulty: 'Easy',
    category: 'SQL Basics & Filtering',
    topic: 'Arithmetic / ROUND',
    description: `Accounting needs the net revenue per line item after applying percentage discounts.

From table \`order_items\`, compute \`net_total\` as \`ROUND(quantity * unit_price * (1 - discount_pct / 100.0), 2)\` for items where \`quantity > 0\` and \`unit_price > 0\`.
Assume \`discount_pct\` is never \`NULL\` (0 means no discount).

Return exact columns: \`item_id\`, \`net_total\`.
Order by \`net_total\` descending, then \`item_id\` ascending.`,
    orderMatters: true,
    hint: 'Calculate quantity * unit_price * (1 - discount_pct / 100.0) and wrap it in ROUND(..., 2).',
    solutionSql: `SELECT item_id,
       ROUND(quantity * unit_price * (1 - discount_pct / 100.0), 2) AS net_total
FROM order_items
WHERE quantity > 0
  AND unit_price > 0
ORDER BY net_total DESC, item_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'order_items',
            columns: [
              { name: 'item_id', type: 'INT' },
              { name: 'quantity', type: 'INT' },
              { name: 'unit_price', type: 'DOUBLE' },
              { name: 'discount_pct', type: 'DOUBLE' },
            ],
            rows: [
              [1, 2, 49.99, 10.0],
              [2, 5, 12.5, 0.0],
              [3, 1, 199.0, 25.0],
              [4, 0, 50.0, 0.0],
              [5, 3, 33.33, 15.0],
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
              { name: 'quantity', type: 'INT' },
              { name: 'unit_price', type: 'DOUBLE' },
              { name: 'discount_pct', type: 'DOUBLE' },
            ],
            rows: [
              [12, 2, 50.0, 0.0],
              [11, 4, 25.0, 0.0],
              [13, 1, 100.0, 100.0],
              [14, -1, 40.0, 0.0],
              [15, 3, 19.99, 33.33],
            ],
          },
        ],
      },
    ],
  },

  // 12. Easy 12
  {
    id: 'sql-bas-product-profit-margin',
    title: 'Product Gross Margin Percentage',
    difficulty: 'Easy',
    category: 'SQL Basics & Filtering',
    topic: 'Arithmetic / Division / ROUND',
    description: `Pricing analysts want to inspect the gross margin percentage of active catalog items.

From table \`catalog\`, for rows where \`sale_price > 0\` and \`cost_price IS NOT NULL\`, calculate \`margin_pct\` as:
\`ROUND(((sale_price - cost_price) / sale_price) * 100.0, 2)\`.

Return exact columns: \`sku\`, \`sale_price\`, \`cost_price\`, \`margin_pct\`.
Order by \`margin_pct\` descending, then \`sku\` ascending.`,
    orderMatters: true,
    hint: 'Guard against division by zero with WHERE sale_price > 0 AND cost_price IS NOT NULL, and round to 2 decimal places.',
    solutionSql: `SELECT sku,
       sale_price,
       cost_price,
       ROUND(((sale_price - cost_price) / sale_price) * 100.0, 2) AS margin_pct
FROM catalog
WHERE sale_price > 0
  AND cost_price IS NOT NULL
ORDER BY margin_pct DESC, sku ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'catalog',
            columns: [
              { name: 'sku', type: 'VARCHAR' },
              { name: 'sale_price', type: 'DOUBLE' },
              { name: 'cost_price', type: 'DOUBLE' },
            ],
            rows: [
              ['SKU-A', 100.0, 60.0],
              ['SKU-B', 80.0, 50.0],
              ['SKU-C', 45.0, 45.0],
              ['SKU-D', 0.0, 10.0],
              ['SKU-E', 120.0, 42.5],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'catalog',
            columns: [
              { name: 'sku', type: 'VARCHAR' },
              { name: 'sale_price', type: 'DOUBLE' },
              { name: 'cost_price', type: 'DOUBLE' },
            ],
            rows: [
              ['SKU-2', 50.0, 25.0],
              ['SKU-1', 200.0, 100.0],
              ['SKU-3', 30.0, 40.0],
              ['SKU-4', 75.0, null],
              ['SKU-5', null, 15.0],
            ],
          },
        ],
      },
    ],
  },

  // 13. Easy 13
  {
    id: 'sql-bas-formatted-badge-labels',
    title: 'Formatted Conference Badge Labels',
    difficulty: 'Easy',
    category: 'SQL Basics & Filtering',
    topic: 'CONCAT / UPPER',
    description: `Event staff need formatted badge strings for checked-in attendees.

From table \`attendees\`, select attendees where \`checked_in = TRUE\`.
Produce:
- \`full_name\`: \`CONCAT(first_name, ' ', last_name)\`
- \`country_code\`: \`UPPER(country)\`

Return exact columns: \`attendee_id\`, \`full_name\`, \`country_code\`.
Order by \`country_code\` ascending, then \`full_name\` ascending, then \`attendee_id\` ascending.`,
    orderMatters: true,
    hint: 'Use CONCAT(first_name, \' \', last_name) and UPPER(country) with WHERE checked_in = TRUE.',
    solutionSql: `SELECT attendee_id,
       CONCAT(first_name, ' ', last_name) AS full_name,
       UPPER(country) AS country_code
FROM attendees
WHERE checked_in = TRUE
ORDER BY country_code ASC, full_name ASC, attendee_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'attendees',
            columns: [
              { name: 'attendee_id', type: 'INT' },
              { name: 'first_name', type: 'VARCHAR' },
              { name: 'last_name', type: 'VARCHAR' },
              { name: 'country', type: 'VARCHAR' },
              { name: 'checked_in', type: 'BOOLEAN' },
            ],
            rows: [
              [1, 'Lina', 'Park', 'us', true],
              [2, 'Omar', 'Farooq', 'ca', true],
              [3, 'Eva', 'Novak', 'de', false],
              [4, 'Alex', 'Mercer', 'US', true],
              [5, 'Yuki', 'Sato', 'jp', true],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'attendees',
            columns: [
              { name: 'attendee_id', type: 'INT' },
              { name: 'first_name', type: 'VARCHAR' },
              { name: 'last_name', type: 'VARCHAR' },
              { name: 'country', type: 'VARCHAR' },
              { name: 'checked_in', type: 'BOOLEAN' },
            ],
            rows: [
              [12, 'Sam', 'Lee', 'uk', true],
              [11, 'Sam', 'Lee', 'UK', true],
              [13, 'Ada', 'Byron', null, true],
              [14, 'Tim', 'Cook', 'us', null],
            ],
          },
        ],
      },
    ],
  },

  // 14. Easy 14
  {
    id: 'sql-bas-handle-length-normalization',
    title: 'Normalize Handles and Filter Short Names',
    difficulty: 'Easy',
    category: 'SQL Basics & Filtering',
    topic: 'LOWER / LENGTH',
    description: `Social platform moderation wants to inspect normalized user handles that are at least 5 characters long.

From table \`profiles\`, filter to rows where \`handle IS NOT NULL\` and \`LENGTH(handle) >= 5\`.
Return \`profile_id\`, \`LOWER(handle) AS normalized_handle\`, and \`LENGTH(handle) AS handle_length\`.

Return exact columns: \`profile_id\`, \`normalized_handle\`, \`handle_length\`.
Order by \`handle_length\` descending, then \`normalized_handle\` ascending, then \`profile_id\` ascending.`,
    orderMatters: true,
    hint: 'Use LOWER(handle) and LENGTH(handle), filtering WHERE handle IS NOT NULL AND LENGTH(handle) >= 5.',
    solutionSql: `SELECT profile_id,
       LOWER(handle) AS normalized_handle,
       LENGTH(handle) AS handle_length
FROM profiles
WHERE handle IS NOT NULL
  AND LENGTH(handle) >= 5
ORDER BY handle_length DESC, normalized_handle ASC, profile_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'profiles',
            columns: [
              { name: 'profile_id', type: 'INT' },
              { name: 'handle', type: 'VARCHAR' },
            ],
            rows: [
              [1, 'AdaLovelace'],
              [2, 'Neo'],
              [3, 'ByteGuru'],
              [4, 'Sam99'],
              [5, 'KAI'],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'profiles',
            columns: [
              { name: 'profile_id', type: 'INT' },
              { name: 'handle', type: 'VARCHAR' },
            ],
            rows: [
              [12, 'ALPHA'],
              [11, 'alpha'],
              [13, 'Zeta1'],
              [14, null],
              [15, 'Four'],
            ],
          },
        ],
      },
    ],
  },

  // 15. Easy 15
  {
    id: 'sql-bas-march-trial-signups',
    title: 'March 2025 Trial Signups',
    difficulty: 'Easy',
    category: 'SQL Basics & Filtering',
    topic: 'DATE comparison',
    description: `Growth analytics needs all trial accounts created during March 2025.

From table \`accounts\`, return accounts where \`plan = 'trial'\` and \`signup_date\` is on or after \`2025-03-01\` and before \`2025-04-01\`.

Return exact columns: \`account_id\`, \`company_name\`, \`signup_date\`.
Order by \`signup_date\` ascending, then \`account_id\` ascending.`,
    orderMatters: true,
    hint: 'Compare dates using signup_date >= DATE \'2025-03-01\' AND signup_date < DATE \'2025-04-01\'.',
    solutionSql: `SELECT account_id, company_name, signup_date
FROM accounts
WHERE plan = 'trial'
  AND signup_date >= DATE '2025-03-01'
  AND signup_date < DATE '2025-04-01'
ORDER BY signup_date ASC, account_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'accounts',
            columns: [
              { name: 'account_id', type: 'INT' },
              { name: 'company_name', type: 'VARCHAR' },
              { name: 'plan', type: 'VARCHAR' },
              { name: 'signup_date', type: 'DATE' },
            ],
            rows: [
              [1, 'Acme Labs', 'trial', '2025-02-28'],
              [2, 'BrightData', 'trial', '2025-03-01'],
              [3, 'CloudNine', 'pro', '2025-03-15'],
              [4, 'DeltaOps', 'trial', '2025-03-31'],
              [5, 'EchoTech', 'trial', '2025-04-01'],
              [6, 'FluxAI', 'trial', '2025-03-10'],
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
              { name: 'plan', type: 'VARCHAR' },
              { name: 'signup_date', type: 'DATE' },
            ],
            rows: [
              [22, 'Beta Co', 'trial', '2025-03-15'],
              [21, 'Alpha Co', 'trial', '2025-03-15'],
              [23, 'Null Date', 'trial', null],
              [24, 'Null Plan', null, '2025-03-20'],
            ],
          },
        ],
      },
    ],
  },

  // 16. Easy 16
  {
    id: 'sql-bas-overdue-unpaid-invoices',
    title: 'Overdue Unpaid Invoices',
    difficulty: 'Easy',
    category: 'SQL Basics & Filtering',
    topic: 'DATE comparison / IS NULL',
    description: `Collections needs a list of invoices that were due strictly before \`2025-05-01\` and have not been paid yet.

From table \`invoices\`, return invoices where \`due_date < DATE '2025-05-01'\` and \`paid_date IS NULL\`.

Return exact columns: \`invoice_id\`, \`client_name\`, \`due_date\`, \`amount_due\`.
Order by \`due_date\` ascending, then \`amount_due\` descending, then \`invoice_id\` ascending.`,
    orderMatters: true,
    hint: 'Check due_date < DATE \'2025-05-01\' AND paid_date IS NULL.',
    solutionSql: `SELECT invoice_id, client_name, due_date, amount_due
FROM invoices
WHERE due_date < DATE '2025-05-01'
  AND paid_date IS NULL
ORDER BY due_date ASC, amount_due DESC, invoice_id ASC`,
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
              { name: 'amount_due', type: 'DOUBLE' },
            ],
            rows: [
              [1001, 'Northstar Inc', '2025-04-15', null, 1200.0],
              [1002, 'Summit LLC', '2025-04-20', '2025-04-18', 800.0],
              [1003, 'Redwood Co', '2025-05-01', null, 950.0],
              [1004, 'Beacon Media', '2025-04-10', null, 450.5],
              [1005, 'Vanguard Group', '2025-04-30', null, 3000.0],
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
              { name: 'amount_due', type: 'DOUBLE' },
            ],
            rows: [
              [2003, 'Tie B', '2025-04-01', null, 500.0],
              [2001, 'Tie A', '2025-04-01', null, 500.0],
              [2002, 'Higher Amt', '2025-04-01', null, 750.0],
              [2004, 'No Due Date', null, null, 200.0],
            ],
          },
        ],
      },
    ],
  },

  // 17. Easy 17
  {
    id: 'sql-bas-parcel-weight-tiers',
    title: 'Parcel Shipping Weight Tiers',
    difficulty: 'Easy',
    category: 'SQL Basics & Filtering',
    topic: 'CASE WHEN',
    description: `Warehouse operations classifies parcels into shipping weight tiers before carrier pickup.

From table \`parcels\`, classify every parcel (with \`weight_kg IS NOT NULL\`) into \`weight_tier\`:
- \`'Light'\` if \`weight_kg < 2.0\`
- \`'Standard'\` if \`weight_kg >= 2.0 AND weight_kg <= 10.0\`
- \`'Heavy'\` if \`weight_kg > 10.0\`

Return exact columns: \`parcel_id\`, \`weight_kg\`, \`weight_tier\`.
Order by \`weight_kg\` ascending, then \`parcel_id\` ascending.`,
    orderMatters: true,
    hint: 'Use a CASE WHEN expression ordered from lightest to heaviest threshold, filtering WHERE weight_kg IS NOT NULL.',
    solutionSql: `SELECT parcel_id,
       weight_kg,
       CASE
         WHEN weight_kg < 2.0 THEN 'Light'
         WHEN weight_kg <= 10.0 THEN 'Standard'
         ELSE 'Heavy'
       END AS weight_tier
FROM parcels
WHERE weight_kg IS NOT NULL
ORDER BY weight_kg ASC, parcel_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'parcels',
            columns: [
              { name: 'parcel_id', type: 'INT' },
              { name: 'weight_kg', type: 'DOUBLE' },
            ],
            rows: [
              [1, 0.8],
              [2, 2.0],
              [3, 6.5],
              [4, 10.0],
              [5, 14.2],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'parcels',
            columns: [
              { name: 'parcel_id', type: 'INT' },
              { name: 'weight_kg', type: 'DOUBLE' },
            ],
            rows: [
              [12, 2.0],
              [11, 2.0],
              [13, null],
              [14, 1.99],
              [15, 10.01],
            ],
          },
        ],
      },
    ],
  },

  // 18. Easy 18
  {
    id: 'sql-bas-membership-pricing-case',
    title: 'Membership Tier Checkout Pricing',
    difficulty: 'Easy',
    category: 'SQL Basics & Filtering',
    topic: 'CASE WHEN / Arithmetic / ROUND',
    description: `Checkout applies different discount rates based on a customer's loyalty tier.

From table \`carts\`, compute \`final_price\` rounded to 2 decimal places (\`ROUND(..., 2)\`) for carts where \`subtotal > 0\`:
- \`'gold'\`: 20% discount (\`subtotal * 0.80\`)
- \`'silver'\`: 10% discount (\`subtotal * 0.90\`)
- Any other tier (including \`NULL\`): no discount (\`subtotal\`)

Return exact columns: \`cart_id\`, \`tier\`, \`final_price\`.
Order by \`final_price\` descending, then \`cart_id\` ascending.`,
    orderMatters: true,
    hint: 'Multiply subtotal by the tier multiplier inside CASE WHEN and wrap the result in ROUND(..., 2).',
    solutionSql: `SELECT cart_id,
       tier,
       ROUND(
         CASE
           WHEN tier = 'gold' THEN subtotal * 0.80
           WHEN tier = 'silver' THEN subtotal * 0.90
           ELSE subtotal
         END,
         2
       ) AS final_price
FROM carts
WHERE subtotal > 0
ORDER BY final_price DESC, cart_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'carts',
            columns: [
              { name: 'cart_id', type: 'INT' },
              { name: 'tier', type: 'VARCHAR' },
              { name: 'subtotal', type: 'DOUBLE' },
            ],
            rows: [
              [1, 'gold', 150.0],
              [2, 'silver', 150.0],
              [3, 'bronze', 150.0],
              [4, 'gold', 89.99],
              [5, 'silver', 0.0],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'carts',
            columns: [
              { name: 'cart_id', type: 'INT' },
              { name: 'tier', type: 'VARCHAR' },
              { name: 'subtotal', type: 'DOUBLE' },
            ],
            rows: [
              [12, 'silver', 100.0],
              [11, null, 90.0],
              [13, 'gold', 112.5],
              [14, 'bronze', null],
            ],
          },
        ],
      },
    ],
  },

  // 19. Easy 19
  {
    id: 'sql-bas-enterprise-seat-filter',
    title: 'Qualifying Paid Team Workspaces',
    difficulty: 'Easy',
    category: 'SQL Basics & Filtering',
    topic: 'AND / OR precedence',
    description: `Customer success wants to identify paid workspaces eligible for a dedicated onboarding manager.

From table \`workspaces\`, return workspaces where:
- \`plan\` is \`'pro'\` OR \`'enterprise'\`, AND
- \`seats >= 5\`, AND
- \`is_suspended = FALSE\`.

Return exact columns: \`workspace_id\`, \`org_name\`, \`plan\`, \`seats\`.
Order by \`seats\` descending, then \`workspace_id\` ascending.`,
    orderMatters: true,
    hint: 'Wrap (plan = \'pro\' OR plan = \'enterprise\') in parentheses, or use plan IN (\'pro\', \'enterprise\').',
    solutionSql: `SELECT workspace_id, org_name, plan, seats
FROM workspaces
WHERE plan IN ('pro', 'enterprise')
  AND seats >= 5
  AND is_suspended = FALSE
ORDER BY seats DESC, workspace_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'workspaces',
            columns: [
              { name: 'workspace_id', type: 'INT' },
              { name: 'org_name', type: 'VARCHAR' },
              { name: 'plan', type: 'VARCHAR' },
              { name: 'seats', type: 'INT' },
              { name: 'is_suspended', type: 'BOOLEAN' },
            ],
            rows: [
              [1, 'Alpha Corp', 'pro', 8, false],
              [2, 'Beta Inc', 'free', 20, false],
              [3, 'Gamma LLC', 'enterprise', 5, false],
              [4, 'Delta Co', 'enterprise', 15, true],
              [5, 'Epsilon IO', 'pro', 4, false],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'workspaces',
            columns: [
              { name: 'workspace_id', type: 'INT' },
              { name: 'org_name', type: 'VARCHAR' },
              { name: 'plan', type: 'VARCHAR' },
              { name: 'seats', type: 'INT' },
              { name: 'is_suspended', type: 'BOOLEAN' },
            ],
            rows: [
              [22, 'Tie Org B', 'pro', 10, false],
              [21, 'Tie Org A', 'enterprise', 10, false],
              [23, 'Null Susp', 'pro', 12, null],
              [24, 'Null Plan', null, 12, false],
            ],
          },
        ],
      },
    ],
  },

  // 20. Easy 20
  {
    id: 'sql-bas-paginated-leaderboard',
    title: 'Paginated Leaderboard Page Two',
    difficulty: 'Easy',
    category: 'SQL Basics & Filtering',
    topic: 'ORDER BY / LIMIT / OFFSET',
    description: `The game UI displays 3 players per page on the seasonal leaderboard. Fetch **Page 2** (rows 4 through 6) of active players.

From table \`players\`, include players where \`is_banned = FALSE\` and \`score IS NOT NULL\`.
Sort by \`score\` descending, then \`player_id\` ascending, and return 3 rows starting after the first 3 rows (\`LIMIT 3 OFFSET 3\`).

Return exact columns: \`player_id\`, \`gamertag\`, \`score\`.`,
    orderMatters: true,
    hint: 'Sort by score DESC, player_id ASC and use LIMIT 3 OFFSET 3 after filtering out banned or NULL-score players.',
    solutionSql: `SELECT player_id, gamertag, score
FROM players
WHERE is_banned = FALSE
  AND score IS NOT NULL
ORDER BY score DESC, player_id ASC
LIMIT 3 OFFSET 3`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'players',
            columns: [
              { name: 'player_id', type: 'INT' },
              { name: 'gamertag', type: 'VARCHAR' },
              { name: 'score', type: 'INT' },
              { name: 'is_banned', type: 'BOOLEAN' },
            ],
            rows: [
              [1, 'Vortex', 950, false],
              [2, 'Blaze', 920, false],
              [3, 'Shadow', 990, true],
              [4, 'Nova', 880, false],
              [5, 'Pixel', 850, false],
              [6, 'Echo', 820, false],
              [7, 'Drift', 800, false],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'players',
            columns: [
              { name: 'player_id', type: 'INT' },
              { name: 'gamertag', type: 'VARCHAR' },
              { name: 'score', type: 'INT' },
              { name: 'is_banned', type: 'BOOLEAN' },
            ],
            rows: [
              [10, 'P10', 500, false],
              [11, 'P11', 500, false],
              [12, 'P12', 500, false],
              [13, 'P13', 500, false],
              [14, 'P14', 400, false],
              [15, 'P15', null, false],
              [16, 'P16', 700, null],
            ],
          },
        ],
      },
    ],
  },

  // 21. Medium 1
  {
    id: 'sql-bas-surge-ride-fare-calc',
    title: 'Dynamic Ride Fare with Promo & Surge',
    difficulty: 'Medium',
    category: 'SQL Basics & Filtering',
    topic: 'CASE WHEN / Arithmetic / NULLs',
    description: `Rideshare billing calculates final ride fares using base fare, distance, surge multiplier, and optional promo codes.

From table \`rides\`, include only rides where \`status = 'completed'\` and \`distance_km > 0\`.
Compute \`final_fare\` rounded to 2 decimal places (\`ROUND(..., 2)\`):
1. Raw fare = \`(base_fare + distance_km * per_km_rate) * COALESCE(surge_multiplier, 1.0)\`.
2. Apply promo discount to raw fare:
   - If \`promo_code = 'SAVE20'\`, multiply by \`0.80\`.
   - If \`promo_code = 'FLAT5'\`, subtract \`5.00\`, floored at \`0.00\` (i.e., \`GREATEST(raw_fare - 5.00, 0.00)\`).
   - Otherwise (including \`NULL\`), keep raw fare unchanged.

Return exact columns: \`ride_id\`, \`final_fare\`.
Order by \`final_fare\` descending, then \`ride_id\` ascending.`,
    orderMatters: true,
    hint: 'Compute the surged base+distance fare using COALESCE(surge_multiplier, 1.0), then apply CASE WHEN on promo_code with GREATEST(..., 0.0) for FLAT5 and ROUND(..., 2).',
    solutionSql: `SELECT ride_id,
       ROUND(
         CASE
           WHEN promo_code = 'SAVE20'
             THEN (base_fare + distance_km * per_km_rate) * COALESCE(surge_multiplier, 1.0) * 0.80
           WHEN promo_code = 'FLAT5'
             THEN GREATEST((base_fare + distance_km * per_km_rate) * COALESCE(surge_multiplier, 1.0) - 5.00, 0.00)
           ELSE (base_fare + distance_km * per_km_rate) * COALESCE(surge_multiplier, 1.0)
         END,
         2
       ) AS final_fare
FROM rides
WHERE status = 'completed'
  AND distance_km > 0
ORDER BY final_fare DESC, ride_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'rides',
            columns: [
              { name: 'ride_id', type: 'INT' },
              { name: 'status', type: 'VARCHAR' },
              { name: 'base_fare', type: 'DOUBLE' },
              { name: 'distance_km', type: 'DOUBLE' },
              { name: 'per_km_rate', type: 'DOUBLE' },
              { name: 'surge_multiplier', type: 'DOUBLE' },
              { name: 'promo_code', type: 'VARCHAR' },
            ],
            rows: [
              [1, 'completed', 3.0, 10.0, 1.5, 1.2, 'SAVE20'],
              [2, 'completed', 3.0, 4.0, 1.5, null, 'FLAT5'],
              [3, 'cancelled', 3.0, 15.0, 2.0, 1.5, null],
              [4, 'completed', 2.5, 8.0, 1.75, 1.5, null],
              [5, 'completed', 3.0, 0.0, 1.5, 1.0, null],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'rides',
            columns: [
              { name: 'ride_id', type: 'INT' },
              { name: 'status', type: 'VARCHAR' },
              { name: 'base_fare', type: 'DOUBLE' },
              { name: 'distance_km', type: 'DOUBLE' },
              { name: 'per_km_rate', type: 'DOUBLE' },
              { name: 'surge_multiplier', type: 'DOUBLE' },
              { name: 'promo_code', type: 'VARCHAR' },
            ],
            rows: [
              [12, 'completed', 2.0, 1.0, 1.0, 1.0, 'FLAT5'],
              [11, 'completed', 5.0, 5.0, 1.0, null, 'SAVE20'],
              [13, 'completed', 4.0, 2.0, 2.0, 1.0, 'OTHER'],
              [14, 'completed', 3.0, 5.0, 1.0, 1.0, 'SAVE20'],
              [15, null, 5.0, 5.0, 1.0, 1.0, null],
            ],
          },
        ],
      },
    ],
  },

  // 22. Medium 2
  {
    id: 'sql-bas-clean-partner-codes',
    title: 'Validate and Format Partner Referral Codes',
    difficulty: 'Medium',
    category: 'SQL Basics & Filtering',
    topic: 'LIKE / LENGTH / UPPER / CONCAT',
    description: `Marketing wants to validate and standardize partner referral codes before importing them into the billing system.

From table \`partners\`, select partners where:
- \`is_active = TRUE\`, AND
- \`referral_code IS NOT NULL\`, AND
- \`LENGTH(referral_code) BETWEEN 6 AND 12\`, AND
- \`referral_code\` contains \`'PRT'\` (case-insensitive via \`ILIKE '%prt%'\`), AND
- \`referral_code\` does **not** contain spaces (\`referral_code NOT LIKE '% %'\`).

Return \`partner_id\`, \`UPPER(referral_code) AS standard_code\`, and \`CONCAT(UPPER(region), '-', partner_id) AS partner_tag\`.
Order by \`LENGTH(referral_code)\` ascending, then \`standard_code\` ascending, then \`partner_id\` ascending.`,
    orderMatters: true,
    hint: 'Combine IS NOT NULL, LENGTH(...) BETWEEN 6 AND 12, ILIKE \'%prt%\', and NOT LIKE \'% %\' in the WHERE clause.',
    solutionSql: `SELECT partner_id,
       UPPER(referral_code) AS standard_code,
       CONCAT(UPPER(region), '-', partner_id) AS partner_tag
FROM partners
WHERE is_active = TRUE
  AND referral_code IS NOT NULL
  AND LENGTH(referral_code) BETWEEN 6 AND 12
  AND referral_code ILIKE '%prt%'
  AND referral_code NOT LIKE '% %'
ORDER BY LENGTH(referral_code) ASC, standard_code ASC, partner_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'partners',
            columns: [
              { name: 'partner_id', type: 'INT' },
              { name: 'region', type: 'VARCHAR' },
              { name: 'referral_code', type: 'VARCHAR' },
              { name: 'is_active', type: 'BOOLEAN' },
            ],
            rows: [
              [101, 'na', 'prt-2025', true],
              [102, 'eu', 'PRT99', true],
              [103, 'apac', 'vip-PRT-01', true],
              [104, 'na', 'prt 2025', true],
              [105, 'eu', 'prt-disabled', false],
              [106, 'latam', 'PRT001', true],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'partners',
            columns: [
              { name: 'partner_id', type: 'INT' },
              { name: 'region', type: 'VARCHAR' },
              { name: 'referral_code', type: 'VARCHAR' },
              { name: 'is_active', type: 'BOOLEAN' },
            ],
            rows: [
              [202, 'us', 'PRT123', true],
              [201, 'us', 'prt123', true],
              [203, 'eu', 'prt-toolong12', true],
              [204, 'eu', 'prt-exact12x', true],
              [205, 'na', null, true],
            ],
          },
        ],
      },
    ],
  },

  // 23. Medium 3
  {
    id: 'sql-bas-sla-ticket-triage',
    title: 'Support Ticket SLA Breach Classification',
    difficulty: 'Medium',
    category: 'SQL Basics & Filtering',
    topic: 'DATE arithmetic / CASE WHEN / NULLs',
    description: `Support ops evaluates ticket turnaround against a 3-day SLA relative to the reporting snapshot date \`2025-05-10\`.

From table \`tickets\`, include only tickets where \`priority IN ('high', 'medium')\` (excluding \`'low'\` and \`NULL\` priorities).
For each included ticket, calculate \`days_open\` and \`sla_status\`:
- If \`resolved_date IS NOT NULL\`, \`days_open = resolved_date - opened_date\`.
- If \`resolved_date IS NULL\`, \`days_open = DATE '2025-05-10' - opened_date\`.
- \`sla_status\` is \`'Open - Breached'\` when \`resolved_date IS NULL AND days_open > 3\`, \`'Open - Within SLA'\` when \`resolved_date IS NULL AND days_open <= 3\`, \`'Resolved - Breached'\` when \`resolved_date IS NOT NULL AND days_open > 3\`, and \`'Resolved - Within SLA'\` otherwise.

Return exact columns: \`ticket_id\`, \`priority\`, \`days_open\`, \`sla_status\`.
Order by \`days_open\` descending, then \`ticket_id\` ascending.`,
    orderMatters: true,
    hint: 'In DuckDB, subtracting two DATE values yields integer days; use COALESCE(resolved_date, DATE \'2025-05-10\') - opened_date.',
    solutionSql: `SELECT ticket_id,
       priority,
       COALESCE(resolved_date, DATE '2025-05-10') - opened_date AS days_open,
       CASE
         WHEN resolved_date IS NULL AND (DATE '2025-05-10' - opened_date) > 3 THEN 'Open - Breached'
         WHEN resolved_date IS NULL THEN 'Open - Within SLA'
         WHEN (resolved_date - opened_date) > 3 THEN 'Resolved - Breached'
         ELSE 'Resolved - Within SLA'
       END AS sla_status
FROM tickets
WHERE priority IN ('high', 'medium')
ORDER BY days_open DESC, ticket_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'tickets',
            columns: [
              { name: 'ticket_id', type: 'INT' },
              { name: 'priority', type: 'VARCHAR' },
              { name: 'opened_date', type: 'DATE' },
              { name: 'resolved_date', type: 'DATE' },
            ],
            rows: [
              [1, 'high', '2025-05-01', '2025-05-03'],
              [2, 'high', '2025-05-04', null],
              [3, 'medium', '2025-05-08', null],
              [4, 'low', '2025-04-20', null],
              [5, 'medium', '2025-05-01', '2025-05-06'],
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
              { name: 'opened_date', type: 'DATE' },
              { name: 'resolved_date', type: 'DATE' },
            ],
            rows: [
              [12, 'high', '2025-05-07', null],
              [11, 'medium', '2025-05-07', '2025-05-10'],
              [13, null, '2025-05-01', null],
              [14, 'high', '2025-05-10', '2025-05-10'],
            ],
          },
        ],
      },
    ],
  },

  // 24. Medium 4
  {
    id: 'sql-bas-total-comp-band-filter',
    title: 'Net Compensation and Pay Band Filtering',
    difficulty: 'Medium',
    category: 'SQL Basics & Filtering',
    topic: 'Arithmetic / COALESCE / CASE WHEN',
    description: `Compensation analysts want to filter employees whose estimated after-tax total pay meets or exceeds \`80000.00\`.

From table \`staff_comp\`, where \`base_salary IS NOT NULL\`:
- Gross total = \`base_salary + COALESCE(bonus, 0.0)\`.
- Tax rate = \`0.25\` if gross total \`>= 120000.0\`, else \`0.20\`.
- \`net_pay\` = \`ROUND(gross_total * (1.0 - tax_rate), 2)\`.
- \`comp_band\` = \`'Executive'\` if \`gross_total >= 120000.0\`, else \`'Core'\`.

Filter to rows where \`net_pay >= 80000.00\`.

Return exact columns: \`staff_id\`, \`net_pay\`, \`comp_band\`.
Order by \`net_pay\` descending, then \`staff_id\` ascending.`,
    orderMatters: true,
    hint: 'Compute net_pay using base_salary + COALESCE(bonus, 0.0) and filter on the full expression >= 80000.00 in WHERE.',
    solutionSql: `SELECT staff_id,
       ROUND(
         (base_salary + COALESCE(bonus, 0.0)) *
         (1.0 - CASE WHEN (base_salary + COALESCE(bonus, 0.0)) >= 120000.0 THEN 0.25 ELSE 0.20 END),
         2
       ) AS net_pay,
       CASE
         WHEN (base_salary + COALESCE(bonus, 0.0)) >= 120000.0 THEN 'Executive'
         ELSE 'Core'
       END AS comp_band
FROM staff_comp
WHERE base_salary IS NOT NULL
  AND ROUND(
        (base_salary + COALESCE(bonus, 0.0)) *
        (1.0 - CASE WHEN (base_salary + COALESCE(bonus, 0.0)) >= 120000.0 THEN 0.25 ELSE 0.20 END),
        2
      ) >= 80000.00
ORDER BY net_pay DESC, staff_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'staff_comp',
            columns: [
              { name: 'staff_id', type: 'INT' },
              { name: 'base_salary', type: 'DOUBLE' },
              { name: 'bonus', type: 'DOUBLE' },
            ],
            rows: [
              [1, 100000.0, 20000.0],
              [2, 100000.0, null],
              [3, 95000.0, 10000.0],
              [4, 80000.0, 10000.0],
              [5, 140000.0, 10000.0],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'staff_comp',
            columns: [
              { name: 'staff_id', type: 'INT' },
              { name: 'base_salary', type: 'DOUBLE' },
              { name: 'bonus', type: 'DOUBLE' },
            ],
            rows: [
              [12, 100000.0, 0.0],
              [11, 100000.0, null],
              [13, null, 50000.0],
              [14, 119999.0, 0.0],
              [15, 99999.0, 0.0],
            ],
          },
        ],
      },
    ],
  },

  // 25. Medium 5
  {
    id: 'sql-bas-storefront-catalog-search',
    title: 'Storefront Multi-Filter Search Results',
    difficulty: 'Medium',
    category: 'SQL Basics & Filtering',
    topic: 'ILIKE / BETWEEN / NOT IN + NULLs / CASE / LIMIT',
    description: `Power an e-commerce search results page for wireless audio gear.

From table \`catalog_items\`, return up to 5 matching items where:
- \`title ILIKE '%wireless%'\`, AND
- \`price BETWEEN 30.00 AND 200.00\`, AND
- \`brand\` is either \`NULL\` **or** not in \`('RefurbCo', 'GenericX')\`, AND
- \`stock_qty > 0\`.

Also compute \`stock_badge\`: \`'Low Stock'\` if \`stock_qty <= 5\`, otherwise \`'In Stock'\`.

Return exact columns: \`item_id\`, \`title\`, \`brand\`, \`price\`, \`stock_badge\`.
Order by \`price\` ascending, then \`stock_qty\` descending, then \`item_id\` ascending, and limit to 5 rows.`,
    orderMatters: true,
    hint: 'Use (brand IS NULL OR brand NOT IN (\'RefurbCo\', \'GenericX\')) so items with a NULL brand are not accidentally dropped.',
    solutionSql: `SELECT item_id,
       title,
       brand,
       price,
       CASE
         WHEN stock_qty <= 5 THEN 'Low Stock'
         ELSE 'In Stock'
       END AS stock_badge
FROM catalog_items
WHERE title ILIKE '%wireless%'
  AND price BETWEEN 30.00 AND 200.00
  AND (brand IS NULL OR brand NOT IN ('RefurbCo', 'GenericX'))
  AND stock_qty > 0
ORDER BY price ASC, stock_qty DESC, item_id ASC
LIMIT 5`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'catalog_items',
            columns: [
              { name: 'item_id', type: 'INT' },
              { name: 'title', type: 'VARCHAR' },
              { name: 'brand', type: 'VARCHAR' },
              { name: 'price', type: 'DOUBLE' },
              { name: 'stock_qty', type: 'INT' },
            ],
            rows: [
              [1, 'Wireless Earbuds Lite', 'SoundMax', 49.99, 3],
              [2, 'WIRELESS Studio Headphones', 'AudioPro', 199.0, 18],
              [3, 'Wireless Charger Pad', 'RefurbCo', 35.0, 20],
              [4, 'Wired Studio Headphones', 'AudioPro', 89.0, 10],
              [5, 'OEM Wireless Mic', null, 79.0, 5],
              [6, 'Wireless Speaker Mini', 'SoundMax', 59.99, 0],
              [7, 'Budget Wireless Buds', 'SoundMax', 30.0, 12],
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
              { name: 'title', type: 'VARCHAR' },
              { name: 'brand', type: 'VARCHAR' },
              { name: 'price', type: 'DOUBLE' },
              { name: 'stock_qty', type: 'INT' },
            ],
            rows: [
              [21, 'Wireless Mouse A', 'TechOne', 45.0, 5],
              [22, 'Wireless Mouse B', 'TechOne', 45.0, 12],
              [23, 'Wireless Mouse C', null, 45.0, 12],
              [24, 'Wireless Mouse D', 'GenericX', 45.0, 30],
              [25, 'Wireless Headset E', 'SoundMax', 150.0, 8],
              [26, 'Wireless Headset F', 'SoundMax', 200.0, 2],
              [27, 'Wireless Too Pricey', 'SoundMax', 200.01, 10],
            ],
          },
        ],
      },
    ],
  },
];
