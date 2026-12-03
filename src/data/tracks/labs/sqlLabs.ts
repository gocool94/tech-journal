import type { LessonContentOverride } from '../domainLabTypes';

export const SQL_COURSE_CONTENT: Record<number, LessonContentOverride> = {
  1: {
    chapterIntro:
      'Every SQL query is written with SELECT first, yet executed with FROM and WHERE first. Once you internalize the logical pipeline (FROM -> JOIN -> WHERE -> GROUP BY -> HAVING -> SELECT -> DISTINCT -> ORDER BY -> LIMIT), alias errors, misplaced filters, and unexpected row counts become trivial to diagnose.',
    sqlPractice: {
      title: 'Top Customers by Completed Spend',
      prompt:
        'Given `orders(order_id, customer_id, status, amount)`, filter to rows where `status = \'completed\'` before grouping, compute `total_spend` rounded to 2 decimal places per `customer_id`, keep only customers with `total_spend >= 100`, and return `customer_id, total_spend` ordered by `total_spend DESC, customer_id ASC`.',
      hint: 'Filter `status = \'completed\'` in `WHERE`, group by `customer_id`, filter `ROUND(SUM(amount), 2) >= 100` in `HAVING`, and sort in `ORDER BY`.',
      dialectLabel: 'SQL (DuckDB Engine)',
      orderMatters: true,
      starterSql: `-- Table: orders (order_id INT, customer_id INT, status VARCHAR, amount DOUBLE)
-- Return columns: customer_id, total_spend

SELECT
  customer_id,
  ROUND(SUM(amount), 2) AS total_spend
FROM orders
-- Add WHERE, GROUP BY, HAVING, and ORDER BY
`,
      solutionSql: `SELECT
  customer_id,
  ROUND(SUM(amount), 2) AS total_spend
FROM orders
WHERE status = 'completed'
GROUP BY customer_id
HAVING ROUND(SUM(amount), 2) >= 100
ORDER BY total_spend DESC, customer_id ASC`,
      tests: [
        {
          name: 'Core completed spend filter and HAVING threshold',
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
                [1, 101, 'completed', 65.5],
                [2, 101, 'completed', 44.5],
                [3, 101, 'cancelled', 200.0],
                [4, 102, 'completed', 80.0],
                [5, 103, 'completed', 150.25],
                [6, 103, 'pending', 50.0],
              ],
            },
          ],
          expectedColumns: ['customer_id', 'total_spend'],
          expectedRows: [
            [103, 150.25],
            [101, 110],
          ],
        },
        {
          name: 'Tie-breaker ordering and non-completed exclusion',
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
                [10, 205, 'completed', 120.0],
                [11, 201, 'completed', 60.0],
                [12, 201, 'completed', 60.0],
                [13, 209, 'cancelled', 500.0],
                [14, 210, 'completed', 99.99],
              ],
            },
          ],
          expectedColumns: ['customer_id', 'total_spend'],
          expectedRows: [
            [201, 120],
            [205, 120],
          ],
        },
      ],
    },
    miniQuiz: [
      {
        id: 'sql-1-q1',
        question: 'In standard SQL logical execution order, which clause runs immediately after FROM / JOIN?',
        options: ['SELECT', 'WHERE', 'GROUP BY', 'ORDER BY'],
        correctIndex: 1,
        explanation:
          'WHERE filters individual joined rows before GROUP BY forms buckets and long before SELECT evaluates output expressions or aliases.',
      },
      {
        id: 'sql-1-q2',
        question: 'Why does ORDER BY total_spend DESC work when WHERE total_spend >= 100 fails in standard SQL?',
        options: [
          'ORDER BY executes after SELECT, so output aliases are already in scope',
          'ORDER BY only inspects indexed columns',
          'WHERE cannot evaluate numeric comparisons on decimals',
          'GROUP BY automatically hides aliases from WHERE',
        ],
        correctIndex: 0,
        explanation:
          'SELECT runs before ORDER BY, making SELECT aliases visible to ORDER BY, whereas WHERE runs before SELECT.',
      },
    ],
    lab: {
      slug: 'sql',
      lessonNumber: 1,
      chapterIntro:
        'Reading a query top-to-bottom misleads beginners because SQL evaluates FROM and WHERE before SELECT aliases exist.',
      flowTitle: 'Logical SQL Query Execution Pipeline',
      flowStages: [
        {
          label: '1. FROM & JOIN',
          detail: 'Resolve base tables and combine rows according to join predicates to form the working row set.',
          example: 'FROM orders o JOIN customers c ON o.customer_id = c.customer_id',
        },
        {
          label: '2. WHERE',
          detail: 'Prune individual rows early before any grouping or aggregation occurs.',
          example: "WHERE o.status = 'completed'",
        },
        {
          label: '3. GROUP BY & HAVING',
          detail: 'Bucket surviving rows by grouping keys, compute aggregates, and discard groups failing HAVING.',
          example: 'GROUP BY o.customer_id HAVING SUM(o.amount) >= 100',
        },
        {
          label: '4. SELECT, ORDER BY & LIMIT',
          detail: 'Project final columns/aliases, sort the reduced result set, and slice the top N rows.',
          example: 'SELECT o.customer_id, SUM(o.amount) AS total_spend ... ORDER BY total_spend DESC LIMIT 10',
        },
      ],
      mistakeHunt: {
        prompt: 'Spot why this query fails in standard SQL engines (PostgreSQL, Snowflake, BigQuery):',
        badCode: `SELECT customer_id, SUM(amount) AS total_spend
FROM orders
WHERE status = 'completed'
  AND total_spend >= 100
GROUP BY customer_id;`,
        options: [
          'SUM(amount) cannot appear in SELECT when GROUP BY is present',
          'total_spend is a SELECT alias and cannot be referenced inside WHERE',
          'status must be included in the GROUP BY list',
          'HAVING is required whenever WHERE uses AND',
        ],
        correctIndex: 1,
        fixCode: `SELECT customer_id, SUM(amount) AS total_spend
FROM orders
WHERE status = 'completed'
GROUP BY customer_id
HAVING SUM(amount) >= 100;`,
        explanation:
          'WHERE evaluates row-by-row before GROUP BY and SELECT. Aggregate filters on grouped totals belong in HAVING.',
      },
      tradeoff: {
        antiPattern: 'Filtering non-aggregated row predicates (like status or date) inside HAVING after scanning and grouping all rows.',
        bestPractice: 'Push row-level predicates into WHERE so fewer rows enter the hash aggregate, and reserve HAVING strictly for aggregate thresholds.',
        interviewAnswer:
          'SQL executes FROM/JOIN -> WHERE -> GROUP BY -> HAVING -> SELECT -> ORDER BY -> LIMIT. Because SELECT runs after WHERE and GROUP BY, aliases created in SELECT are unavailable in WHERE.',
        productionTip:
          'Even in engines that allow alias reuse in GROUP BY or HAVING (like DuckDB or BigQuery), sticking to standard execution order keeps SQL portable across Postgres and Snowflake.',
      },
    },
  },

  2: {
    chapterIntro:
      'Aggregations silently drop NULLs in ways that skew business KPIs if you are not careful. COUNT(*) counts rows, COUNT(col) counts non-NULL values, and AVG(col) divides only by non-NULL observations—unless you explicitly coalesce missing values to zero.',
    sqlPractice: {
      title: 'Department Bonus Audit',
      prompt:
        'From `employees(emp_id, department, bonus, active)`, keep only rows where `active = TRUE`. For each `department` with at least 2 active employees (`HAVING COUNT(*) >= 2`), return `department`, `total_staff` (`INT`), `bonus_recipients` (`INT`, count of non-NULL bonuses), and `avg_bonus_all` (average bonus across all active staff treating NULL bonus as `0.0`, rounded to 2 decimals). Order by `department ASC`.',
      hint: 'Use `CAST(COUNT(*) AS INT)` and `CAST(COUNT(bonus) AS INT)`. For `avg_bonus_all`, use `ROUND(AVG(COALESCE(bonus, 0.0)), 2)`.',
      dialectLabel: 'SQL (DuckDB Engine)',
      orderMatters: true,
      starterSql: `-- Table: employees (emp_id INT, department VARCHAR, bonus DOUBLE, active BOOLEAN)
-- Return columns: department, total_staff, bonus_recipients, avg_bonus_all

SELECT
  department,
  CAST(COUNT(*) AS INT) AS total_staff
  -- Add bonus_recipients and avg_bonus_all
FROM employees
-- Filter active = TRUE, GROUP BY, HAVING, ORDER BY
`,
      solutionSql: `SELECT
  department,
  CAST(COUNT(*) AS INT) AS total_staff,
  CAST(COUNT(bonus) AS INT) AS bonus_recipients,
  ROUND(AVG(COALESCE(bonus, 0.0)), 2) AS avg_bonus_all
FROM employees
WHERE active = TRUE
GROUP BY department
HAVING COUNT(*) >= 2
ORDER BY department ASC`,
      tests: [
        {
          name: 'Core department audit with NULL bonuses and inactive staff',
          tables: [
            {
              name: 'employees',
              columns: [
                { name: 'emp_id', type: 'INT' },
                { name: 'department', type: 'VARCHAR' },
                { name: 'bonus', type: 'DOUBLE' },
                { name: 'active', type: 'BOOLEAN' },
              ],
              rows: [
                [1, 'Data', 1000.0, true],
                [2, 'Data', null, true],
                [3, 'Data', 500.0, true],
                [4, 'Data', 9999.0, false],
                [5, 'Sales', 400.0, true],
                [6, 'Sales', 600.0, true],
                [7, 'Legal', 1200.0, true],
              ],
            },
          ],
          expectedColumns: ['department', 'total_staff', 'bonus_recipients', 'avg_bonus_all'],
          expectedRows: [
            ['Data', 3, 2, 500],
            ['Sales', 2, 2, 500],
          ],
        },
        {
          name: 'All-NULL bonuses and inactive row dropping department below HAVING threshold',
          tables: [
            {
              name: 'employees',
              columns: [
                { name: 'emp_id', type: 'INT' },
                { name: 'department', type: 'VARCHAR' },
                { name: 'bonus', type: 'DOUBLE' },
                { name: 'active', type: 'BOOLEAN' },
              ],
              rows: [
                [1, 'Ops', null, true],
                [2, 'Ops', null, true],
                [3, 'HR', 300.0, true],
                [4, 'HR', 300.0, false],
              ],
            },
          ],
          expectedColumns: ['department', 'total_staff', 'bonus_recipients', 'avg_bonus_all'],
          expectedRows: [['Ops', 2, 0, 0]],
        },
      ],
    },
    miniQuiz: [
      {
        id: 'sql-2-q1',
        question: 'A table has 4 rows with bonus values [100, NULL, 200, NULL]. What does AVG(bonus) return?',
        options: ['75', '150', 'NULL', '300'],
        correctIndex: 1,
        explanation:
          'Standard SQL aggregates (SUM, AVG, MIN, MAX, COUNT(col)) ignore NULLs, so AVG(bonus) computes (100 + 200) / 2 = 150.',
      },
      {
        id: 'sql-2-q2',
        question: 'Which expression counts rows where bonus IS NULL?',
        options: ['COUNT(bonus)', 'COUNT(*)', 'COUNT(*) - COUNT(bonus)', 'SUM(bonus IS NULL)'],
        correctIndex: 2,
        explanation:
          'COUNT(*) counts all rows in the group while COUNT(bonus) counts only non-NULL bonus rows, so their difference is the exact NULL count.',
      },
    ],
    lab: {
      slug: 'sql',
      lessonNumber: 2,
      chapterIntro:
        'Treating NULL as zero vs ignoring NULL changes denominator counts in averages and conversion rates.',
      flowTitle: 'How Aggregates Treat NULL Values',
      flowStages: [
        {
          label: '1. Pre-Filter Active Rows',
          detail: 'WHERE removes inactive records before any group bucket is allocated.',
          example: 'WHERE active = TRUE',
        },
        {
          label: '2. Partition into Groups',
          detail: 'GROUP BY hashes rows by grouping key; NULL keys form their own single group.',
          example: 'GROUP BY department',
        },
        {
          label: '3. Evaluate NULL-Aware Aggregates',
          detail: 'COUNT(*) includes NULL columns; COUNT(col) and AVG(col) skip NULLs unless COALESCE is applied.',
          example: 'AVG(COALESCE(bonus, 0.0))',
        },
        {
          label: '4. Filter Groups with HAVING',
          detail: 'Discard small or noisy buckets after group counts stabilize.',
          example: 'HAVING COUNT(*) >= 2',
        },
      ],
      mistakeHunt: {
        prompt: 'Why does this query overstate average bonus per active employee?',
        badCode: `SELECT department,
       COUNT(*) AS staff_cnt,
       AVG(bonus) AS avg_bonus_per_staff
FROM employees
WHERE active = TRUE
GROUP BY department;`,
        options: [
          'COUNT(*) drops rows where bonus is NULL',
          'AVG(bonus) ignores NULL bonuses instead of counting them as 0',
          'GROUP BY department sorts NULLs first',
          'WHERE active = TRUE runs after AVG(bonus)',
        ],
        correctIndex: 1,
        fixCode: `SELECT department,
       COUNT(*) AS staff_cnt,
       ROUND(AVG(COALESCE(bonus, 0.0)), 2) AS avg_bonus_per_staff
FROM employees
WHERE active = TRUE
GROUP BY department;`,
        explanation:
          'If 2 of 4 employees received $500 and 2 received NULL, AVG(bonus) reports $500 instead of $250 per employee. COALESCE(bonus, 0.0) fixes the denominator.',
      },
      tradeoff: {
        antiPattern: 'Using AVG(col) blindly for per-user metrics when missing events are stored as NULL rather than 0.',
        bestPractice: 'Explicitly document whether missing values mean "not applicable" (AVG(col)) or "zero" (AVG(COALESCE(col, 0))).',
        interviewAnswer:
          'COUNT(*) counts all rows including NULLs, COUNT(col) counts non-NULL values, and HAVING filters groups post-aggregation while WHERE filters rows pre-aggregation.',
        productionTip:
          'In BI models, expose both `bonus_recipients` (COUNT(bonus)) and `total_staff` (COUNT(*)) so stakeholders never confuse population denominators.',
      },
    },
  },

  3: {
    chapterIntro:
      'Joins are the #1 source of silent data bugs in analytics: putting a right-table filter in WHERE quietly converts a LEFT JOIN into an INNER JOIN, and joining on non-unique keys multiplies revenue totals.',
    sqlPractice: {
      title: 'Customers Without Completed 2026 Orders (Anti-Join)',
      prompt:
        'Using `customers(customer_id, email)` and `orders(order_id, customer_id, order_date, status)`, find every customer who has NO `\'completed\'` order on or after `\'2026-01-01\'`. Return `customer_id, email` ordered by `customer_id ASC`.',
      hint: 'Put `o.order_date >= \'2026-01-01\' AND o.status = \'completed\'` inside the `LEFT JOIN ... ON` clause, then filter `WHERE o.order_id IS NULL`.',
      dialectLabel: 'SQL (DuckDB Engine)',
      orderMatters: true,
      starterSql: `-- Tables:
--   customers (customer_id INT, email VARCHAR)
--   orders    (order_id INT, customer_id INT, order_date VARCHAR, status VARCHAR)
-- Return columns: customer_id, email

SELECT c.customer_id, c.email
FROM customers c
LEFT JOIN orders o
  ON c.customer_id = o.customer_id
  -- Add right-table join conditions here, then filter unmatched rows
`,
      solutionSql: `SELECT c.customer_id, c.email
FROM customers c
LEFT JOIN orders o
  ON c.customer_id = o.customer_id
  AND o.order_date >= '2026-01-01'
  AND o.status = 'completed'
WHERE o.order_id IS NULL
ORDER BY c.customer_id ASC`,
      tests: [
        {
          name: 'Core anti-join distinguishing 2025 vs 2026 and cancelled orders',
          tables: [
            {
              name: 'customers',
              columns: [
                { name: 'customer_id', type: 'INT' },
                { name: 'email', type: 'VARCHAR' },
              ],
              rows: [
                [1, 'ada@acme.io'],
                [2, 'linus@acme.io'],
                [3, 'grace@acme.io'],
                [4, 'alan@acme.io'],
              ],
            },
            {
              name: 'orders',
              columns: [
                { name: 'order_id', type: 'INT' },
                { name: 'customer_id', type: 'INT' },
                { name: 'order_date', type: 'VARCHAR' },
                { name: 'status', type: 'VARCHAR' },
              ],
              rows: [
                [10, 1, '2026-02-10', 'completed'],
                [11, 2, '2025-12-31', 'completed'],
                [12, 3, '2026-01-15', 'cancelled'],
              ],
            },
          ],
          expectedColumns: ['customer_id', 'email'],
          expectedRows: [
            [2, 'linus@acme.io'],
            [3, 'grace@acme.io'],
            [4, 'alan@acme.io'],
          ],
        },
        {
          name: 'Customer with both cancelled and completed 2026 orders is excluded',
          tables: [
            {
              name: 'customers',
              columns: [
                { name: 'customer_id', type: 'INT' },
                { name: 'email', type: 'VARCHAR' },
              ],
              rows: [
                [10, 'mix@acme.io'],
                [20, 'none@acme.io'],
              ],
            },
            {
              name: 'orders',
              columns: [
                { name: 'order_id', type: 'INT' },
                { name: 'customer_id', type: 'INT' },
                { name: 'order_date', type: 'VARCHAR' },
                { name: 'status', type: 'VARCHAR' },
              ],
              rows: [
                [101, 10, '2026-01-01', 'cancelled'],
                [102, 10, '2026-01-01', 'completed'],
              ],
            },
          ],
          expectedColumns: ['customer_id', 'email'],
          expectedRows: [[20, 'none@acme.io']],
        },
      ],
    },
    miniQuiz: [
      {
        id: 'sql-3-q1',
        question: 'What happens if you write LEFT JOIN orders o ON c.id = o.customer_id WHERE o.status = \'completed\'?',
        options: [
          'Unmatched customers remain with NULL status',
          'WHERE drops all NULL-padded rows, turning the LEFT JOIN into an INNER JOIN',
          'DuckDB raises a syntax error',
          'Duplicate customer rows are automatically removed',
        ],
        correctIndex: 1,
        explanation:
          'For unmatched left rows, o.status is NULL. Checking o.status = \'completed\' in WHERE evaluates to UNKNOWN, discarding every unmatched customer.',
      },
      {
        id: 'sql-3-q2',
        question: 'If table A (1 row for id=1) joins to table B (3 rows for id=1), how many rows are produced?',
        options: ['1 row', '3 rows (fan-out)', '4 rows', '0 rows'],
        correctIndex: 1,
        explanation:
          'Relational joins return the Cartesian match for each key. Joining 1-to-N without pre-aggregating table B fans out metrics by N.',
      },
    ],
    lab: {
      slug: 'sql',
      lessonNumber: 3,
      chapterIntro:
        'Knowing where a filter lives (ON vs WHERE) determines whether unmatched outer rows survive.',
      flowTitle: 'LEFT Anti-Join Execution Mechanics',
      flowStages: [
        {
          label: '1. Match with Right Predicates in ON',
          detail: 'Evaluate equality and right-table filters together during the join probe so customers with only old/cancelled orders still stay in the left result with NULL right columns.',
          example: "ON c.customer_id = o.customer_id AND o.order_date >= '2026-01-01' AND o.status = 'completed'",
        },
        {
          label: '2. Pad Unmatched Left Rows with NULL',
          detail: 'Every customer without a qualifying 2026 completed order receives NULLs for all orders columns.',
          example: 'o.order_id IS NULL for unmatched customers',
        },
        {
          label: '3. Keep Only Unmatched Rows in WHERE',
          detail: 'Filter on a non-nullable right key (like o.order_id IS NULL) to isolate customers with zero qualifying matches.',
          example: 'WHERE o.order_id IS NULL',
        },
      ],
      mistakeHunt: {
        prompt: 'Why does this query miss customers who only had 2025 orders?',
        badCode: `SELECT c.customer_id, c.email
FROM customers c
LEFT JOIN orders o
  ON c.customer_id = o.customer_id
WHERE o.order_date >= '2026-01-01'
  AND o.order_id IS NULL;`,
        options: [
          'o.order_date >= \'2026-01-01\' and o.order_id IS NULL contradict each other in WHERE',
          'LEFT JOIN requires USING instead of ON',
          'email must be aggregated with MAX(c.email)',
          'Date strings cannot be compared with >=',
        ],
        correctIndex: 0,
        fixCode: `SELECT c.customer_id, c.email
FROM customers c
LEFT JOIN orders o
  ON c.customer_id = o.customer_id
  AND o.order_date >= '2026-01-01'
WHERE o.order_id IS NULL;`,
        explanation:
          'When o.order_id IS NULL, o.order_date is also NULL, so o.order_date >= \'2026-01-01\' evaluates to UNKNOWN and returns 0 rows. Move the date predicate into ON.',
      },
      tradeoff: {
        antiPattern: 'Joining raw line-item or event tables before aggregating, then summing parent-level columns (e.g. order_total) across fanned-out rows.',
        bestPractice: 'Pre-aggregate many-side tables in a CTE to match the target grain before joining, and check row-count invariants before and after joins.',
        interviewAnswer:
          'Filters on the nullable side of a LEFT JOIN belong in the ON clause if you want unmatched left rows preserved. For anti-joins, either LEFT JOIN ... WHERE right_pk IS NULL or NOT EXISTS works reliably.',
        productionTip:
          'Add automated dbt `unique` + `not_null` tests on join keys so accidental 1-to-many fan-outs are caught in CI before inflating executive dashboards.',
      },
    },
  },

  4: {
    chapterIntro:
      'SQL uses three-valued logic: TRUE, FALSE, and UNKNOWN. Any comparison against NULL (=, !=, <) yields UNKNOWN, which WHERE treats as false. Combine CASE WHEN with NULLIF to write defensive KPI metrics that never crash on zero denominators.',
    sqlPractice: {
      title: 'Daily Order & Refund Rate Summary',
      prompt:
        'From `orders(order_id, order_date, status, amount)`, group by `order_date` and compute: `total_orders` (`INT`), `refunded_orders` (`INT`, count where `status = \'refunded\'`), and `refund_pct` (`DOUBLE`, percentage `0..100` rounded to 2 decimals using `NULLIF(COUNT(*), 0)`). Rows with `NULL` status must still count toward `total_orders` and NOT as refunded. Order by `order_date ASC`.',
      hint: 'Use `CAST(SUM(CASE WHEN status = \'refunded\' THEN 1 ELSE 0 END) AS INT)` and `ROUND(100.0 * SUM(CASE WHEN status = \'refunded\' THEN 1 ELSE 0 END) / NULLIF(COUNT(*), 0), 2)`.',
      dialectLabel: 'SQL (DuckDB Engine)',
      orderMatters: true,
      starterSql: `-- Table: orders (order_id INT, order_date VARCHAR, status VARCHAR, amount DOUBLE)
-- Return columns: order_date, total_orders, refunded_orders, refund_pct

SELECT
  order_date,
  CAST(COUNT(*) AS INT) AS total_orders
  -- Add refunded_orders and refund_pct
FROM orders
GROUP BY order_date
ORDER BY order_date ASC
`,
      solutionSql: `SELECT
  order_date,
  CAST(COUNT(*) AS INT) AS total_orders,
  CAST(SUM(CASE WHEN status = 'refunded' THEN 1 ELSE 0 END) AS INT) AS refunded_orders,
  ROUND(
    100.0 * SUM(CASE WHEN status = 'refunded' THEN 1 ELSE 0 END) / NULLIF(COUNT(*), 0),
    2
  ) AS refund_pct
FROM orders
GROUP BY order_date
ORDER BY order_date ASC`,
      tests: [
        {
          name: 'Core daily refund rate calculation',
          tables: [
            {
              name: 'orders',
              columns: [
                { name: 'order_id', type: 'INT' },
                { name: 'order_date', type: 'VARCHAR' },
                { name: 'status', type: 'VARCHAR' },
                { name: 'amount', type: 'DOUBLE' },
              ],
              rows: [
                [1, '2026-11-01', 'completed', 50.0],
                [2, '2026-11-01', 'refunded', 25.0],
                [3, '2026-11-01', 'completed', 30.0],
                [4, '2026-11-02', 'refunded', 40.0],
                [5, '2026-11-02', 'refunded', 10.0],
              ],
            },
          ],
          expectedColumns: ['order_date', 'total_orders', 'refunded_orders', 'refund_pct'],
          expectedRows: [
            ['2026-11-01', 3, 1, 33.33],
            ['2026-11-02', 2, 2, 100],
          ],
        },
        {
          name: 'NULL status counted in total_orders and 0% refund day',
          tables: [
            {
              name: 'orders',
              columns: [
                { name: 'order_id', type: 'INT' },
                { name: 'order_date', type: 'VARCHAR' },
                { name: 'status', type: 'VARCHAR' },
                { name: 'amount', type: 'DOUBLE' },
              ],
              rows: [
                [10, '2026-11-03', null, 15.0],
                [11, '2026-11-03', 'refunded', 15.0],
                [12, '2026-11-04', 'completed', 90.0],
                [13, '2026-11-04', null, 10.0],
              ],
            },
          ],
          expectedColumns: ['order_date', 'total_orders', 'refunded_orders', 'refund_pct'],
          expectedRows: [
            ['2026-11-03', 2, 1, 50],
            ['2026-11-04', 2, 0, 0],
          ],
        },
      ],
    },
    miniQuiz: [
      {
        id: 'sql-4-q1',
        question: 'If `status` is NULL, what does `WHERE status != \'refunded\'` evaluate to?',
        options: ['TRUE', 'FALSE', 'UNKNOWN (row is filtered out)', 'Raises a NULL pointer error'],
        correctIndex: 2,
        explanation:
          'Any `=`, `!=`, or `<` comparison involving NULL produces UNKNOWN, so WHERE drops the row. Use `status IS DISTINCT FROM \'refunded\'` or `status IS NULL` to keep NULLs.',
      },
      {
        id: 'sql-4-q2',
        question: 'Why wrap denominators with `NULLIF(denom, 0)` in analytical SQL?',
        options: [
          'It casts integers to strings automatically',
          'It turns 0 into NULL so division yields NULL instead of crashing with division-by-zero',
          'It converts NULL values into 1',
          'It speeds up GROUP BY hashing',
        ],
        correctIndex: 1,
        explanation:
          'Dividing by 0 throws a runtime error in most SQL dialects, while dividing by NULL safely returns NULL (which you can wrap in COALESCE if 0 is desired).',
      },
    ],
    lab: {
      slug: 'sql',
      lessonNumber: 4,
      chapterIntro:
        'Conditional aggregation turns row-level categories into clean multi-metric summaries in a single table scan.',
      flowTitle: 'Three-Valued Logic & Conditional Aggregation',
      flowStages: [
        {
          label: '1. Evaluate CASE Branch Per Row',
          detail: 'CASE WHEN tests predicates in order; if status is NULL, `status = \'refunded\'` is UNKNOWN and falls through to ELSE 0.',
          example: "CASE WHEN status = 'refunded' THEN 1 ELSE 0 END",
        },
        {
          label: '2. Avoid Integer Division Truncation',
          detail: 'Multiply numerator by 100.0 (float/decimal) before dividing so `1 / 3` does not truncate to `0`.',
          example: '100.0 * refunded_cnt / NULLIF(total_cnt, 0)',
        },
        {
          label: '3. Guard Zero Denominators',
          detail: 'NULLIF(x, 0) returns NULL when x = 0, preventing pipeline crashes on empty segments.',
          example: 'NULLIF(COUNT(*), 0)',
        },
      ],
      mistakeHunt: {
        prompt: 'What subtle bug breaks this query on Postgres/DuckDB when counting non-refunded orders?',
        badCode: `SELECT order_date,
       COUNT(*) AS non_refunded
FROM orders
WHERE status != 'refunded'
GROUP BY order_date;`,
        options: [
          'WHERE status != \'refunded\' silently drops rows where status IS NULL',
          'COUNT(*) cannot be used when WHERE filters a string column',
          'GROUP BY order_date requires status in the SELECT list',
          '!= is invalid SQL syntax',
        ],
        correctIndex: 0,
        fixCode: `SELECT order_date,
       COUNT(*) AS non_refunded
FROM orders
WHERE status IS DISTINCT FROM 'refunded'
GROUP BY order_date;`,
        explanation:
          'NULL != \'refunded\' evaluates to UNKNOWN, dropping NULL rows. `IS DISTINCT FROM` treats NULL as a distinct value and keeps NULL rows.',
      },
      tradeoff: {
        antiPattern: 'Running multiple self-joins or separate subqueries per status value instead of a single conditional aggregation pass.',
        bestPractice: 'Use `SUM(CASE WHEN ... THEN 1 ELSE 0 END)` or `COUNT(*) FILTER (WHERE ...)` to pivot metrics in one scan.',
        interviewAnswer:
          'SQL uses three-valued logic (TRUE, FALSE, UNKNOWN). Always use `IS NULL`, `IS NOT NULL`, or `IS DISTINCT FROM` for NULL comparisons, and wrap division denominators in `NULLIF(denom, 0)`.',
        productionTip:
          'In DuckDB and PostgreSQL, `COUNT(*) FILTER (WHERE ...)` is cleaner and less error-prone than `SUM(CASE WHEN ...)` because it guarantees 0 on empty matches without NULLs.',
      },
    },
  },

  5: {
    chapterIntro:
      'CTEs turn deeply nested subqueries into readable, top-to-bottom pipelines. With `WITH RECURSIVE`, SQL can also traverse parent-child hierarchies like org charts or generate contiguous date spines without procedural loops.',
    sqlPractice: {
      title: 'Org Chart Hierarchy Depth & Root',
      prompt:
        'Using `employees(emp_id, name, manager_id)` and a `WITH RECURSIVE` CTE, compute each employee\'s hierarchy `level` (`1` for top-level CEOs where `manager_id IS NULL`, `level + 1` for each reporting hop) and `root_id` (the `emp_id` of their top-most CEO). Return `emp_id, name, level, root_id` ordered by `level ASC, emp_id ASC`.',
      hint: 'Anchor query: `WHERE manager_id IS NULL` with `1 AS level, emp_id AS root_id`. Recursive step: `JOIN org_tree t ON e.manager_id = t.emp_id` carrying `t.level + 1` and `t.root_id`.',
      dialectLabel: 'SQL (DuckDB Engine)',
      orderMatters: true,
      starterSql: `-- Table: employees (emp_id INT, name VARCHAR, manager_id INT)
-- Return columns: emp_id, name, level, root_id

WITH RECURSIVE org_tree AS (
  SELECT
    emp_id,
    name,
    1 AS level,
    emp_id AS root_id
  FROM employees
  WHERE manager_id IS NULL
  UNION ALL
  -- Add recursive member joining employees to org_tree
)
SELECT emp_id, name, level, root_id
FROM org_tree
ORDER BY level ASC, emp_id ASC
`,
      solutionSql: `WITH RECURSIVE org_tree AS (
  SELECT
    emp_id,
    name,
    1 AS level,
    emp_id AS root_id
  FROM employees
  WHERE manager_id IS NULL
  UNION ALL
  SELECT
    e.emp_id,
    e.name,
    t.level + 1 AS level,
    t.root_id
  FROM employees e
  JOIN org_tree t ON e.manager_id = t.emp_id
  WHERE t.level < 20
)
SELECT emp_id, name, level, root_id
FROM org_tree
ORDER BY level ASC, emp_id ASC`,
      tests: [
        {
          name: 'Core 3-level organization tree under one CEO',
          tables: [
            {
              name: 'employees',
              columns: [
                { name: 'emp_id', type: 'INT' },
                { name: 'name', type: 'VARCHAR' },
                { name: 'manager_id', type: 'INT' },
              ],
              rows: [
                [1, 'Alice', null],
                [2, 'Bob', 1],
                [3, 'Carol', 1],
                [4, 'Dave', 2],
                [5, 'Eve', 2],
              ],
            },
          ],
          expectedColumns: ['emp_id', 'name', 'level', 'root_id'],
          expectedRows: [
            [1, 'Alice', 1, 1],
            [2, 'Bob', 2, 1],
            [3, 'Carol', 2, 1],
            [4, 'Dave', 3, 1],
            [5, 'Eve', 3, 1],
          ],
        },
        {
          name: 'Two disconnected trees and 4-level reporting chain',
          tables: [
            {
              name: 'employees',
              columns: [
                { name: 'emp_id', type: 'INT' },
                { name: 'name', type: 'VARCHAR' },
                { name: 'manager_id', type: 'INT' },
              ],
              rows: [
                [10, 'RootA', null],
                [20, 'RootB', null],
                [11, 'VP_A', 10],
                [12, 'Dir_A', 11],
                [13, 'IC_A', 12],
                [21, 'VP_B', 20],
              ],
            },
          ],
          expectedColumns: ['emp_id', 'name', 'level', 'root_id'],
          expectedRows: [
            [10, 'RootA', 1, 10],
            [20, 'RootB', 1, 20],
            [11, 'VP_A', 2, 10],
            [21, 'VP_B', 2, 20],
            [12, 'Dir_A', 3, 10],
            [13, 'IC_A', 4, 10],
          ],
        },
      ],
    },
    miniQuiz: [
      {
        id: 'sql-5-q1',
        question: 'What are the two required parts inside a `WITH RECURSIVE` CTE?',
        options: [
          'A JOIN and a WINDOW clause',
          'An anchor (base) query combined via UNION / UNION ALL with a recursive member referencing the CTE',
          'A HAVING clause and a LIMIT',
          'Two independent SELECTs joined by INTERSECT',
        ],
        correctIndex: 1,
        explanation:
          'The anchor query seeds the working table at iteration 0; the recursive member joins against the CTE name until no new rows are produced (or a guard triggers).',
      },
      {
        id: 'sql-5-q2',
        question: 'Why should production recursive CTEs include a depth guard like `WHERE t.level < 20`?',
        options: [
          'To force index usage on manager_id',
          'To prevent infinite loops if bad upstream data introduces a cycle (A -> B -> A)',
          'Because UNION ALL requires a WHERE clause',
          'To sort levels in descending order',
        ],
        correctIndex: 1,
        explanation:
          'A cycle in parent-child data causes an unbounded recursive loop unless you cap depth or track visited node paths.',
      },
    ],
    lab: {
      slug: 'sql',
      lessonNumber: 5,
      chapterIntro:
        'Recursive CTEs execute iteratively in waves—each pass consumes only the newly discovered rows from the previous pass.',
      flowTitle: 'Recursive CTE Wave Execution',
      flowStages: [
        {
          label: '1. Anchor Wave (Level 1)',
          detail: 'Evaluate the non-recursive base query once to seed the initial working set (root managers).',
          example: 'SELECT emp_id, 1 AS level FROM employees WHERE manager_id IS NULL',
        },
        {
          label: '2. UNION ALL Separator',
          detail: 'Append each iteration’s newly discovered rows without expensive deduplication (or use UNION if cycle-deduping).',
          example: 'UNION ALL',
        },
        {
          label: '3. Recursive Join Wave (Level N+1)',
          detail: 'Join base table rows whose manager_id matches the current working set and increment level.',
          example: 'JOIN org_tree t ON e.manager_id = t.emp_id WHERE t.level < 20',
        },
        {
          label: '4. Empty-Set Termination',
          detail: 'Stop automatically once a wave emits zero new rows, then return the accumulated CTE.',
          example: 'SELECT * FROM org_tree ORDER BY level, emp_id',
        },
      ],
      mistakeHunt: {
        prompt: 'Why does this recursive date spine loop forever?',
        badCode: `WITH RECURSIVE dates AS (
  SELECT DATE '2026-11-01' AS d
  UNION ALL
  SELECT d + INTERVAL '1 day'
  FROM dates
)
SELECT * FROM dates;`,
        options: [
          'INTERVAL \'1 day\' cannot be added to a DATE',
          'There is no WHERE termination guard in the recursive member',
          'UNION ALL is not allowed in recursive CTEs',
          'SELECT * cannot query a CTE',
        ],
        correctIndex: 1,
        fixCode: `WITH RECURSIVE dates AS (
  SELECT DATE '2026-11-01' AS d
  UNION ALL
  SELECT d + INTERVAL '1 day'
  FROM dates
  WHERE d < DATE '2026-11-30'
)
SELECT * FROM dates;`,
        explanation:
          'Without `WHERE d < DATE \'2026-11-30\'`, every wave generates a new row forever until the engine hits its max recursion limit.',
      },
      tradeoff: {
        antiPattern: 'Writing 4-level nested subqueries (`SELECT ... FROM (SELECT ... FROM (...))`) that hide data grain and make debugging impossible.',
        bestPractice: 'Chain small, named CTEs where each CTE represents one logical transformation, and add depth guards on recursive traversals.',
        interviewAnswer:
          'CTEs improve readability and modularity; recursive CTEs pair an anchor member with a UNION ALL recursive member and a termination predicate to walk trees or build date spines.',
        productionTip:
          'In PostgreSQL 12+ and Snowflake, non-recursive CTEs are generally inlined by the optimizer unless materialized explicitly, though repeated references to a large CTE may still benefit from a temp table.',
      },
    },
  },

  6: {
    chapterIntro:
      'Unlike GROUP BY, window functions compute rankings and aggregates across a sliding partition of rows while keeping every original row intact. Understanding how ROW_NUMBER, RANK, and DENSE_RANK treat ties decides whether top-N reports behave as stakeholders expect.',
    sqlPractice: {
      title: 'Top-2 Products Per Category (Dense Rank with Ties)',
      prompt:
        'Given `product_sales(product_id, category, revenue)`, rank products within each `category` by `revenue DESC` using `DENSE_RANK() AS rnk` (cast `rnk` to `INT`). Keep rows where `rnk <= 2` and return `category, product_id, revenue, rnk` ordered by `category ASC, revenue DESC, product_id ASC`.',
      hint: 'Compute `CAST(DENSE_RANK() OVER (PARTITION BY category ORDER BY revenue DESC) AS INT) AS rnk` inside a CTE, then filter `WHERE rnk <= 2` in the outer query.',
      dialectLabel: 'SQL (DuckDB Engine)',
      orderMatters: true,
      starterSql: `-- Table: product_sales (product_id INT, category VARCHAR, revenue DOUBLE)
-- Return columns: category, product_id, revenue, rnk

WITH ranked AS (
  SELECT
    category,
    product_id,
    revenue
    -- Add DENSE_RANK() OVER (...) AS rnk
  FROM product_sales
)
SELECT category, product_id, revenue, rnk
FROM ranked
-- Filter rnk <= 2 and order results
`,
      solutionSql: `WITH ranked AS (
  SELECT
    category,
    product_id,
    revenue,
    CAST(DENSE_RANK() OVER (PARTITION BY category ORDER BY revenue DESC) AS INT) AS rnk
  FROM product_sales
)
SELECT category, product_id, revenue, rnk
FROM ranked
WHERE rnk <= 2
ORDER BY category ASC, revenue DESC, product_id ASC`,
      tests: [
        {
          name: 'Core top-2 per category without ties',
          tables: [
            {
              name: 'product_sales',
              columns: [
                { name: 'product_id', type: 'INT' },
                { name: 'category', type: 'VARCHAR' },
                { name: 'revenue', type: 'DOUBLE' },
              ],
              rows: [
                [1, 'Books', 120.0],
                [2, 'Books', 300.0],
                [3, 'Books', 210.0],
                [4, 'Audio', 500.0],
                [5, 'Audio', 450.0],
                [6, 'Audio', 100.0],
              ],
            },
          ],
          expectedColumns: ['category', 'product_id', 'revenue', 'rnk'],
          expectedRows: [
            ['Audio', 4, 500, 1],
            ['Audio', 5, 450, 2],
            ['Books', 2, 300, 1],
            ['Books', 3, 210, 2],
          ],
        },
        {
          name: 'Tied top revenue keeps all rank 1 and rank 2 products under DENSE_RANK',
          tables: [
            {
              name: 'product_sales',
              columns: [
                { name: 'product_id', type: 'INT' },
                { name: 'category', type: 'VARCHAR' },
                { name: 'revenue', type: 'DOUBLE' },
              ],
              rows: [
                [10, 'Tech', 900.0],
                [11, 'Tech', 900.0],
                [12, 'Tech', 750.0],
                [13, 'Tech', 400.0],
              ],
            },
          ],
          expectedColumns: ['category', 'product_id', 'revenue', 'rnk'],
          expectedRows: [
            ['Tech', 10, 900, 1],
            ['Tech', 11, 900, 1],
            ['Tech', 12, 750, 2],
          ],
        },
      ],
    },
    miniQuiz: [
      {
        id: 'sql-6-q1',
        question: 'For values [100, 100, 80], what ranks do ROW_NUMBER, RANK, and DENSE_RANK assign to `80`?',
        options: [
          '3, 3, 2',
          '3, 2, 2',
          '2, 2, 2',
          '3, 3, 3',
        ],
        correctIndex: 0,
        explanation:
          'ROW_NUMBER assigns 1, 2, 3; RANK leaves a gap after the tie (1, 1, 3); DENSE_RANK assigns consecutive ranks (1, 1, 2).',
      },
      {
        id: 'sql-6-q2',
        question: 'Why cannot you write `WHERE ROW_NUMBER() OVER (...) = 1` directly in standard SQL?',
        options: [
          'ROW_NUMBER() returns a string instead of an integer',
          'Window functions execute after WHERE and GROUP BY, right alongside SELECT',
          'OVER() only works inside HAVING',
          'ROW_NUMBER() requires a FULL OUTER JOIN',
        ],
        correctIndex: 1,
        explanation:
          'Because window functions evaluate after WHERE, you must wrap them in a CTE/subquery (or use QUALIFY in DuckDB/Snowflake/BigQuery).',
      },
    ],
    lab: {
      slug: 'sql',
      lessonNumber: 6,
      chapterIntro:
        'Choosing between ROW_NUMBER, RANK, and DENSE_RANK directly changes how ties appear in leaderboards and deduplication.',
      flowTitle: 'Ranking Window Pipeline',
      flowStages: [
        {
          label: '1. PARTITION BY Category',
          detail: 'Split rows into independent category windows without collapsing individual product rows.',
          example: 'PARTITION BY category',
        },
        {
          label: '2. ORDER BY Revenue DESC',
          detail: 'Sort rows within each partition so highest revenue receives rank 1.',
          example: 'ORDER BY revenue DESC',
        },
        {
          label: '3. Assign Tie-Aware Rank',
          detail: 'DENSE_RANK gives tied rows the same rank and assigns rank 2 to the next distinct value.',
          example: 'DENSE_RANK() OVER (...)',
        },
        {
          label: '4. Filter Window Output',
          detail: 'Filter `rnk <= 2` in an outer SELECT (or QUALIFY in supported warehouses).',
          example: 'WHERE rnk <= 2',
        },
      ],
      mistakeHunt: {
        prompt: 'Why is this deduplication query non-deterministic when two events share the exact same updated_at timestamp?',
        badCode: `SELECT user_id, email
FROM (
  SELECT user_id, email,
         ROW_NUMBER() OVER (
           PARTITION BY user_id
           ORDER BY updated_at DESC
         ) AS rn
  FROM users_cdc
) t
WHERE rn = 1;`,
        options: [
          'PARTITION BY user_id must include email',
          'Without a unique tie-breaker column in ORDER BY, tied rows can pick different winners across runs',
          'ROW_NUMBER() cannot return 1 for multiple users',
          'Subqueries cannot filter on rn',
        ],
        correctIndex: 1,
        fixCode: `SELECT user_id, email
FROM (
  SELECT user_id, email,
         ROW_NUMBER() OVER (
           PARTITION BY user_id
           ORDER BY updated_at DESC, event_id DESC
         ) AS rn
  FROM users_cdc
) t
WHERE rn = 1;`,
        explanation:
          'Adding a deterministic tie-breaker like `event_id DESC` ensures identical inputs always pick the exact same surviving row.',
      },
      tradeoff: {
        antiPattern: 'Using ROW_NUMBER() without a tie-breaker on equal timestamps or amounts, causing flaky tests and shifting KPIs.',
        bestPractice: 'Match the ranking function to business intent (ROW_NUMBER for unique picking, DENSE_RANK for inclusive top-N tiers) and always include deterministic tie-breakers when order matters.',
        interviewAnswer:
          'ROW_NUMBER gives unique 1..N integers even on ties; RANK skips numbers after ties (1,1,3); DENSE_RANK keeps ranks contiguous (1,1,2). Window functions evaluate after WHERE/GROUP BY, so filter them in a CTE or QUALIFY.',
        productionTip:
          'In DuckDB, Snowflake, and BigQuery, `QUALIFY DENSE_RANK() OVER (...) <= 2` avoids writing an extra CTE boilerplate layer.',
      },
    },
  },

  7: {
    chapterIntro:
      'Time-series analytics relies on comparing today against yesterday (`LAG`/`LEAD`) and smoothing noise with moving averages. Knowing the difference between `ROWS BETWEEN` (exact row count) and default `RANGE BETWEEN` (value-based peers) prevents subtle frame bugs.',
    sqlPractice: {
      title: 'Daily Revenue Delta & 3-Day Rolling Average',
      prompt:
        'From `daily_revenue(metric_date, revenue)`, compute for each day ordered by `metric_date ASC`: `metric_date`, `revenue`, `rev_delta` (`revenue - previous day\'s revenue`, rounded to 2 decimals; `NULL` on the first day), and `rolling_3d_avg` (average of current row and up to 2 preceding rows, rounded to 2 decimals).',
      hint: 'Use `ROUND(revenue - LAG(revenue) OVER (ORDER BY metric_date), 2)` and `ROUND(AVG(revenue) OVER (ORDER BY metric_date ROWS BETWEEN 2 PRECEDING AND CURRENT ROW), 2)`.',
      dialectLabel: 'SQL (DuckDB Engine)',
      orderMatters: true,
      starterSql: `-- Table: daily_revenue (metric_date VARCHAR, revenue DOUBLE)
-- Return columns: metric_date, revenue, rev_delta, rolling_3d_avg

SELECT
  metric_date,
  revenue
  -- Add rev_delta and rolling_3d_avg
FROM daily_revenue
ORDER BY metric_date ASC
`,
      solutionSql: `SELECT
  metric_date,
  revenue,
  ROUND(revenue - LAG(revenue) OVER (ORDER BY metric_date), 2) AS rev_delta,
  ROUND(
    AVG(revenue) OVER (
      ORDER BY metric_date
      ROWS BETWEEN 2 PRECEDING AND CURRENT ROW
    ),
    2
  ) AS rolling_3d_avg
FROM daily_revenue
ORDER BY metric_date ASC`,
      tests: [
        {
          name: 'Core 5-day delta and 3-day rolling average',
          tables: [
            {
              name: 'daily_revenue',
              columns: [
                { name: 'metric_date', type: 'VARCHAR' },
                { name: 'revenue', type: 'DOUBLE' },
              ],
              rows: [
                ['2026-11-01', 100.0],
                ['2026-11-02', 130.0],
                ['2026-11-03', 160.0],
                ['2026-11-04', 100.0],
                ['2026-11-05', 220.0],
              ],
            },
          ],
          expectedColumns: ['metric_date', 'revenue', 'rev_delta', 'rolling_3d_avg'],
          expectedRows: [
            ['2026-11-01', 100, null, 100],
            ['2026-11-02', 130, 30, 115],
            ['2026-11-03', 160, 30, 130],
            ['2026-11-04', 100, -60, 130],
            ['2026-11-05', 220, 120, 160],
          ],
        },
        {
          name: '2-day edge case with zero delta and partial window',
          tables: [
            {
              name: 'daily_revenue',
              columns: [
                { name: 'metric_date', type: 'VARCHAR' },
                { name: 'revenue', type: 'DOUBLE' },
              ],
              rows: [
                ['2026-11-10', 75.5],
                ['2026-11-11', 75.5],
              ],
            },
          ],
          expectedColumns: ['metric_date', 'revenue', 'rev_delta', 'rolling_3d_avg'],
          expectedRows: [
            ['2026-11-10', 75.5, null, 75.5],
            ['2026-11-11', 75.5, 0, 75.5],
          ],
        },
      ],
    },
    miniQuiz: [
      {
        id: 'sql-7-q1',
        question: 'When `ORDER BY` is inside `OVER (...)` without a frame clause, what frame does SQL use by default?',
        options: [
          'ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING',
          'RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW (peers with equal ORDER BY keys are included together)',
          'ROWS BETWEEN 1 PRECEDING AND CURRENT ROW',
          'CURRENT ROW ONLY',
        ],
        correctIndex: 1,
        explanation:
          'Default `RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW` groups tied ORDER BY keys together, which surprises people computing running totals on duplicate dates!',
      },
      {
        id: 'sql-7-q2',
        question: 'What does `LAG(revenue, 1, 0)` return on the very first row of a partition?',
        options: ['NULL', '0', 'The last row’s revenue', 'Raises an out-of-bounds error'],
        correctIndex: 1,
        explanation:
          'The optional third argument to LAG/LEAD provides the default fallback value when no preceding/following row exists.',
      },
    ],
    lab: {
      slug: 'sql',
      lessonNumber: 7,
      chapterIntro:
        'Explicit `ROWS BETWEEN` frames make running sums and rolling averages predictable even when timestamps tie or dates have gaps.',
      flowTitle: 'Sliding Window Frame Mechanics',
      flowStages: [
        {
          label: '1. Order the Partition',
          detail: 'Sort rows chronologically by metric_date inside the OVER clause.',
          example: 'OVER (ORDER BY metric_date ...)',
        },
        {
          label: '2. Shift Relative Rows with LAG/LEAD',
          detail: 'Read 1 row backward with LAG(revenue) to compute period-over-period change.',
          example: 'revenue - LAG(revenue) OVER (ORDER BY metric_date)',
        },
        {
          label: '3. Bound the Frame with ROWS',
          detail: 'Slice exactly the current row and up to 2 preceding rows for the moving average.',
          example: 'ROWS BETWEEN 2 PRECEDING AND CURRENT ROW',
        },
      ],
      mistakeHunt: {
        prompt: 'Why does a running sum using `SUM(amount) OVER (ORDER BY order_date)` jump identically on two orders from the same date?',
        badCode: `SELECT order_id, order_date, amount,
       SUM(amount) OVER (ORDER BY order_date) AS running_total
FROM orders;`,
        options: [
          'Default RANGE frame includes all peer rows with the same order_date simultaneously',
          'SUM() ignores ORDER BY inside OVER()',
          'order_date must be cast to VARCHAR',
          'OVER() requires PARTITION BY',
        ],
        correctIndex: 0,
        fixCode: `SELECT order_id, order_date, amount,
       SUM(amount) OVER (
         ORDER BY order_date, order_id
         ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
       ) AS running_total
FROM orders;`,
        explanation:
          'Without `ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW`, SQL defaults to `RANGE`, treating all tied dates as a single peer block.',
      },
      tradeoff: {
        antiPattern: 'Using `ROWS BETWEEN 6 PRECEDING AND CURRENT ROW` on sparse data while calling it a "7-calendar-day average" even when 3 days are missing.',
        bestPractice: 'Join onto a continuous date spine first (or use `RANGE BETWEEN INTERVAL \'6 days\' PRECEDING AND CURRENT ROW` on DATE types) when missing days represent 0 revenue.',
        interviewAnswer:
          'LAG/LEAD access adjacent rows without self-joins. Always specify `ROWS BETWEEN` when you want exact row-count frames, because default `RANGE` groups tied ORDER BY values together.',
        productionTip:
          'Combine `FIRST_VALUE` or `LAST_VALUE(col) OVER (... ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING)` carefully—remember `LAST_VALUE` without `UNBOUNDED FOLLOWING` stops at `CURRENT ROW`!',
      },
    },
  },

  8: {
    chapterIntro:
      'Correlated subqueries and `EXISTS` short-circuit on the first match, making them faster and vastly safer than `NOT IN`—which silently returns zero rows if the subquery contains even a single `NULL`.',
    sqlPractice: {
      title: 'Active Buyers Not Blocked (NULL-Safe EXISTS)',
      prompt:
        'Using `users(user_id, email)`, `blocked_users(user_id, reason)`, and `orders(order_id, user_id, amount)`, return `user_id, email` for users who have at least one row in `orders` AND do not appear in `blocked_users`. Warning: `blocked_users` may contain rows where `user_id IS NULL`. Order by `user_id ASC`.',
      hint: 'Use `EXISTS (SELECT 1 FROM orders o WHERE o.user_id = u.user_id)` and `NOT EXISTS (SELECT 1 FROM blocked_users b WHERE b.user_id = u.user_id)`. Avoid `NOT IN`!',
      dialectLabel: 'SQL (DuckDB Engine)',
      orderMatters: true,
      starterSql: `-- Tables:
--   users         (user_id INT, email VARCHAR)
--   blocked_users (user_id INT, reason VARCHAR)
--   orders        (order_id INT, user_id INT, amount DOUBLE)
-- Return columns: user_id, email

SELECT u.user_id, u.email
FROM users u
WHERE EXISTS (
  -- At least one order for u.user_id
)
AND NOT EXISTS (
  -- No matching row in blocked_users
)
ORDER BY u.user_id ASC
`,
      solutionSql: `SELECT u.user_id, u.email
FROM users u
WHERE EXISTS (
  SELECT 1
  FROM orders o
  WHERE o.user_id = u.user_id
)
AND NOT EXISTS (
  SELECT 1
  FROM blocked_users b
  WHERE b.user_id = u.user_id
)
ORDER BY u.user_id ASC`,
      tests: [
        {
          name: 'Core EXISTS + NOT EXISTS filtering buyers vs blocked vs non-buyers',
          tables: [
            {
              name: 'users',
              columns: [
                { name: 'user_id', type: 'INT' },
                { name: 'email', type: 'VARCHAR' },
              ],
              rows: [
                [1, 'buyer@co.io'],
                [2, 'blocked@co.io'],
                [3, 'window@co.io'],
                [4, 'vip@co.io'],
              ],
            },
            {
              name: 'blocked_users',
              columns: [
                { name: 'user_id', type: 'INT' },
                { name: 'reason', type: 'VARCHAR' },
              ],
              rows: [[2, 'chargeback']],
            },
            {
              name: 'orders',
              columns: [
                { name: 'order_id', type: 'INT' },
                { name: 'user_id', type: 'INT' },
                { name: 'amount', type: 'DOUBLE' },
              ],
              rows: [
                [100, 1, 45.0],
                [101, 2, 99.0],
                [102, 4, 250.0],
                [103, 4, 15.0],
              ],
            },
          ],
          expectedColumns: ['user_id', 'email'],
          expectedRows: [
            [1, 'buyer@co.io'],
            [4, 'vip@co.io'],
          ],
        },
        {
          name: 'NULL user_id in blocked_users traps NOT IN but passes NOT EXISTS',
          tables: [
            {
              name: 'users',
              columns: [
                { name: 'user_id', type: 'INT' },
                { name: 'email', type: 'VARCHAR' },
              ],
              rows: [
                [10, 'safe@co.io'],
                [20, 'banned@co.io'],
              ],
            },
            {
              name: 'blocked_users',
              columns: [
                { name: 'user_id', type: 'INT' },
                { name: 'reason', type: 'VARCHAR' },
              ],
              rows: [
                [null, 'malformed_import'],
                [20, 'fraud'],
              ],
            },
            {
              name: 'orders',
              columns: [
                { name: 'order_id', type: 'INT' },
                { name: 'user_id', type: 'INT' },
                { name: 'amount', type: 'DOUBLE' },
              ],
              rows: [
                [201, 10, 30.0],
                [202, 20, 60.0],
              ],
            },
          ],
          expectedColumns: ['user_id', 'email'],
          expectedRows: [[10, 'safe@co.io']],
        },
      ],
    },
    miniQuiz: [
      {
        id: 'sql-8-q1',
        question: 'What does `SELECT 1 FROM users WHERE user_id NOT IN (1, 2, NULL)` return?',
        options: [
          'All users except 1 and 2',
          'Empty result set (0 rows)',
          'All users including 1 and 2',
          'A runtime exception',
        ],
        correctIndex: 1,
        explanation:
          '`x NOT IN (1, 2, NULL)` expands to `x != 1 AND x != 2 AND x != NULL`. Because `x != NULL` is UNKNOWN, the whole AND expression can never be TRUE.',
      },
      {
        id: 'sql-8-q2',
        question: 'When comparing two tables for QA parity, which set operator preserves duplicate row counts?',
        options: ['UNION', 'INTERSECT', 'EXCEPT ALL', 'UNION DISTINCT'],
        correctIndex: 2,
        explanation:
          'Standard UNION/INTERSECT/EXCEPT deduplicate rows; appending ALL (such as UNION ALL or EXCEPT ALL in DuckDB/Postgres) preserves multiplicity.',
      },
    ],
    lab: {
      slug: 'sql',
      lessonNumber: 8,
      chapterIntro:
        'Semi-joins (EXISTS) and anti-semi-joins (NOT EXISTS) check presence without duplicating outer rows or tripping on NULLs.',
      flowTitle: 'Semi-Join & Anti-Semi-Join Evaluation',
      flowStages: [
        {
          label: '1. Outer Candidate Row',
          detail: 'Stream each candidate user from `users`.',
          example: 'FROM users u',
        },
        {
          label: '2. EXISTS Short-Circuit',
          detail: 'Stop scanning `orders` the instant one matching order is found—even if the user has 10,000 orders.',
          example: 'EXISTS (SELECT 1 FROM orders o WHERE o.user_id = u.user_id)',
        },
        {
          label: '3. NULL-Safe NOT EXISTS',
          detail: 'Evaluate `b.user_id = u.user_id`; NULLs in `blocked_users` simply fail to match and do NOT poison the outer filter.',
          example: 'NOT EXISTS (SELECT 1 FROM blocked_users b WHERE b.user_id = u.user_id)',
        },
      ],
      mistakeHunt: {
        prompt: 'Why did this query suddenly return 0 rows in production after a bad CSV import?',
        badCode: `SELECT u.user_id, u.email
FROM users u
WHERE u.user_id NOT IN (
  SELECT user_id FROM blocked_users
);`,
        options: [
          'Subqueries inside WHERE cannot reference another table',
          'A single NULL user_id in blocked_users makes NOT IN evaluate to UNKNOWN for every row',
          'SELECT must include blocked_users.user_id',
          'NOT IN only works on VARCHAR columns',
        ],
        correctIndex: 1,
        fixCode: `SELECT u.user_id, u.email
FROM users u
WHERE NOT EXISTS (
  SELECT 1
  FROM blocked_users b
  WHERE b.user_id = u.user_id
);`,
        explanation:
          'A single NULL inside `NOT IN (...)` forces `u.user_id != NULL` -> UNKNOWN, collapsing the entire result set to zero rows. `NOT EXISTS` is immune to this.',
      },
      tradeoff: {
        antiPattern: 'Using `UNION` instead of `UNION ALL` when combining disjoint partitions (e.g. EU + US tables), paying for an unnecessary global sort/dedupe.',
        bestPractice: 'Default to `UNION ALL` when duplicates are impossible or desired, and prefer `NOT EXISTS` over `NOT IN` for exclusion filters.',
        interviewAnswer:
          'EXISTS/NOT EXISTS perform semi-joins that short-circuit on the first match and handle NULLs safely, whereas NOT IN fails silently to 0 rows if any NULL appears in the subquery.',
        productionTip:
          'Use `(SELECT * FROM prod_tbl EXCEPT SELECT * FROM staging_tbl)` during migrations to verify row-level parity in one query.',
      },
    },
  },

  9: {
    chapterIntro:
      'Modern event pipelines emit semi-structured payloads—nested JSON objects, delimited tag lists, and array columns. Rather than writing brittle regexes in application code, analytical SQL engines let you unnest arrays into relational rows and cast extracted fields cleanly.',
    sqlPractice: {
      title: 'Explode Semi-Structured Event Line Items',
      prompt:
        'Given `raw_events(event_id, source, items_payload)` where `items_payload` stores pipe-separated `sku:qty` pairs (e.g. `\'SKU-10:2|SKU-22:1\'`), ignore rows where `items_payload` is `NULL` or empty (`\'\'`), split `items_payload` on `\'|\'` and `UNNEST` each item into its own row, then extract `sku` (`VARCHAR`) and `qty` (`INT`). Return `event_id, source, sku, qty` ordered by `event_id ASC, sku ASC`.',
      hint: 'In a CTE, use `UNNEST(string_split(items_payload, \'|\')) AS item_pair` after filtering `items_payload IS NOT NULL AND items_payload <> \'\'`. Then use `split_part(item_pair, \':\', 1)` and `CAST(split_part(item_pair, \':\', 2) AS INT)`.',
      dialectLabel: 'SQL (DuckDB Engine)',
      orderMatters: true,
      starterSql: `-- Table: raw_events (event_id INT, source VARCHAR, items_payload VARCHAR)
-- Return columns: event_id, source, sku, qty

WITH exploded AS (
  SELECT
    event_id,
    source
    -- Unnest string_split(items_payload, '|') AS item_pair
  FROM raw_events
  WHERE items_payload IS NOT NULL AND items_payload <> ''
)
SELECT
  event_id,
  source
  -- Extract sku and CAST(... AS INT) AS qty
FROM exploded
ORDER BY event_id ASC, sku ASC
`,
      solutionSql: `WITH exploded AS (
  SELECT
    event_id,
    source,
    UNNEST(string_split(items_payload, '|')) AS item_pair
  FROM raw_events
  WHERE items_payload IS NOT NULL AND items_payload <> ''
)
SELECT
  event_id,
  source,
  split_part(item_pair, ':', 1) AS sku,
  CAST(split_part(item_pair, ':', 2) AS INT) AS qty
FROM exploded
ORDER BY event_id ASC, sku ASC`,
      tests: [
        {
          name: 'Core multi-item payload unnesting',
          tables: [
            {
              name: 'raw_events',
              columns: [
                { name: 'event_id', type: 'INT' },
                { name: 'source', type: 'VARCHAR' },
                { name: 'items_payload', type: 'VARCHAR' },
              ],
              rows: [
                [1, 'web', 'SKU-20:1|SKU-10:3'],
                [2, 'ios', 'SKU-99:2'],
              ],
            },
          ],
          expectedColumns: ['event_id', 'source', 'sku', 'qty'],
          expectedRows: [
            [1, 'web', 'SKU-10', 3],
            [1, 'web', 'SKU-20', 1],
            [2, 'ios', 'SKU-99', 2],
          ],
        },
        {
          name: 'NULL and empty payloads skipped cleanly',
          tables: [
            {
              name: 'raw_events',
              columns: [
                { name: 'event_id', type: 'INT' },
                { name: 'source', type: 'VARCHAR' },
                { name: 'items_payload', type: 'VARCHAR' },
              ],
              rows: [
                [10, 'api', null],
                [11, 'api', ''],
                [12, 'web', 'SKU-55:4|SKU-01:1'],
              ],
            },
          ],
          expectedColumns: ['event_id', 'source', 'sku', 'qty'],
          expectedRows: [
            [12, 'web', 'SKU-01', 1],
            [12, 'web', 'SKU-55', 4],
          ],
        },
      ],
    },
    miniQuiz: [
      {
        id: 'sql-9-q1',
        question: 'In PostgreSQL/DuckDB JSON syntax, what is the difference between `payload->\'source\'` and `payload->>\'source\'`?',
        options: [
          '`->` returns a JSON value (still quoted for strings); `->>` extracts plain text (VARCHAR)',
          '`->` works on arrays while `->>` works only on integers',
          '`->>` deletes the key after reading it',
          'There is no difference; they are aliases',
        ],
        correctIndex: 0,
        explanation:
          '`->` traverses JSON while preserving JSON typing (e.g. `"web"`), whereas `->>` unquotes the leaf scalar to text so you can compare or cast it.',
      },
      {
        id: 'sql-9-q2',
        question: 'Why should semi-structured fields be cast and flattened in Silver models rather than queried raw in every BI chart?',
        options: [
          'JSON strings cannot be stored in cloud warehouses',
          'Flattening once enables typed columnar compression, statistics pruning, and clean joins in Gold marts',
          'UNNEST can only run on Tuesday',
          'BI tools require XML instead of SQL',
        ],
        correctIndex: 1,
        explanation:
          'Parsing semi-structured payloads repeatedly on every dashboard query wastes CPU and loses columnar min/max pruning.',
      },
    ],
    lab: {
      slug: 'sql',
      lessonNumber: 9,
      chapterIntro:
        'Unnesting converts nested arrays or delimited item lists into flat 1-item-per-row records ready for relational joins.',
      flowTitle: 'Semi-Structured Bronze-to-Silver Flattening',
      flowStages: [
        {
          label: '1. Guard Empty/NULL Payloads',
          detail: 'Filter NULL or blank payloads before splitting so you do not emit bogus empty-string rows.',
          example: "WHERE items_payload IS NOT NULL AND items_payload <> ''",
        },
        {
          label: '2. Split & UNNEST to Rows',
          detail: 'Expand each array element into a separate row linked to its parent event_id.',
          example: "UNNEST(string_split(items_payload, '|')) AS item_pair",
        },
        {
          label: '3. Extract & Cast Strongly',
          detail: 'Parse attributes and cast numbers/dates explicitly to INT, DOUBLE, or DATE.',
          example: "CAST(split_part(item_pair, ':', 2) AS INT) AS qty",
        },
      ],
      mistakeHunt: {
        prompt: 'What goes wrong when casting a JSON extracted string using `->` instead of `->>`?',
        badCode: `SELECT event_id,
       (payload->'qty')::INT AS qty
FROM raw_events;`,
        options: [
          'payload->\'qty\' returns JSON text/object context; in Postgres JSON/JSONB, `->>` is needed to extract text before casting to INT',
          'event_id cannot be selected alongside JSON operators',
          '::INT only works inside WHERE',
          'JSON keys must be uppercase',
        ],
        correctIndex: 0,
        fixCode: `SELECT event_id,
       (payload->>'qty')::INT AS qty
FROM raw_events;`,
        explanation:
          'In PostgreSQL, `payload->\'qty\'` returns `jsonb` (or `json`), whereas `payload->>\'qty\'` extracts `text`, allowing safe `(payload->>\'qty\')::INT` casting (when numeric) or `TRY_CAST` in analytical engines.',
      },
      tradeoff: {
        antiPattern: 'Parsing raw JSON blobs with `LIKE \'%sku%\'` or fragile regexes inside downstream executive dashboards.',
        bestPractice: 'Use native array/JSON extraction (`UNNEST`, `->>`, `LATERAL FLATTEN`, `JSON_VALUE`) in an upstream Silver model and enforce typed schemas.',
        interviewAnswer:
          'Use `UNNEST` (or `LATERAL FLATTEN` in Snowflake) to explode nested arrays into rows, extract scalar fields with `->>` or `JSON_VALUE`, and explicitly cast to typed columns for columnar compression and join performance.',
        productionTip:
          'Always prefer `TRY_CAST` (in DuckDB/Snowflake) over hard `CAST` on messy ingestion payloads so one malformed event does not fail the entire nightly batch.',
      },
    },
  },

  10: {
    chapterIntro:
      'Execution plans (`EXPLAIN ANALYZE`) reveal why a query is slow in seconds: sequential scans on huge tables, inaccurate row-count estimates, or sorts spilling to disk. Knowing how composite B-tree column order and covering (`INCLUDE`) columns work lets you turn 800ms scans into sub-millisecond index-only lookups.',
    sqlPractice: {
      title: 'Covering Index-Friendly Tenant Order Lookup',
      prompt:
        'Suppose `orders(order_id, tenant_id, created_at, total_amount, internal_note)` has a covering index `ON orders (tenant_id, created_at DESC) INCLUDE (order_id, total_amount)`. Write a narrow projection query (do NOT select `internal_note` or `*`) that returns `order_id, created_at, total_amount` for `tenant_id = 42`, `created_at >= \'2026-11-01 00:00:00\'`, and `total_amount >= 100.0`, ordered by `created_at DESC, order_id ASC`.',
      hint: 'Select only `order_id, created_at, total_amount`, filter `tenant_id = 42 AND created_at >= \'2026-11-01 00:00:00\' AND total_amount >= 100.0`, and order by `created_at DESC, order_id ASC`.',
      dialectLabel: 'SQL (DuckDB Engine)',
      orderMatters: true,
      starterSql: `-- Table: orders (order_id INT, tenant_id INT, created_at VARCHAR, total_amount DOUBLE, internal_note VARCHAR)
-- Index: (tenant_id, created_at DESC) INCLUDE (order_id, total_amount)
-- Return columns: order_id, created_at, total_amount

SELECT
  order_id,
  created_at,
  total_amount
FROM orders
-- Filter using leading index columns and total_amount, then ORDER BY
`,
      solutionSql: `SELECT
  order_id,
  created_at,
  total_amount
FROM orders
WHERE tenant_id = 42
  AND created_at >= '2026-11-01 00:00:00'
  AND total_amount >= 100.0
ORDER BY created_at DESC, order_id ASC`,
      tests: [
        {
          name: 'Core tenant lookup with narrow covering projection',
          tables: [
            {
              name: 'orders',
              columns: [
                { name: 'order_id', type: 'INT' },
                { name: 'tenant_id', type: 'INT' },
                { name: 'created_at', type: 'VARCHAR' },
                { name: 'total_amount', type: 'DOUBLE' },
                { name: 'internal_note', type: 'VARCHAR' },
              ],
              rows: [
                [1, 42, '2026-11-05 10:00:00', 250.0, 'rush'],
                [2, 42, '2026-10-31 23:59:59', 500.0, 'old'],
                [3, 42, '2026-11-06 08:30:00', 85.0, 'small'],
                [4, 99, '2026-11-06 09:00:00', 400.0, 'other_tenant'],
                [5, 42, '2026-11-10 12:00:00', 120.5, 'ok'],
              ],
            },
          ],
          expectedColumns: ['order_id', 'created_at', 'total_amount'],
          expectedRows: [
            [5, '2026-11-10 12:00:00', 120.5],
            [1, '2026-11-05 10:00:00', 250],
          ],
        },
        {
          name: 'Inclusive date/amount boundaries and timestamp tie-breaker',
          tables: [
            {
              name: 'orders',
              columns: [
                { name: 'order_id', type: 'INT' },
                { name: 'tenant_id', type: 'INT' },
                { name: 'created_at', type: 'VARCHAR' },
                { name: 'total_amount', type: 'DOUBLE' },
                { name: 'internal_note', type: 'VARCHAR' },
              ],
              rows: [
                [12, 42, '2026-11-01 00:00:00', 100.0, 'exact_boundary'],
                [10, 42, '2026-11-01 00:00:00', 150.0, 'tie_earlier_id'],
                [11, 42, '2026-11-01 00:00:00', 99.99, 'below_min'],
              ],
            },
          ],
          expectedColumns: ['order_id', 'created_at', 'total_amount'],
          expectedRows: [
            [10, '2026-11-01 00:00:00', 150],
            [12, '2026-11-01 00:00:00', 100],
          ],
        },
      ],
    },
    miniQuiz: [
      {
        id: 'sql-10-q1',
        question: 'A composite B-tree index exists on `(tenant_id, created_at)`. Which query can seek it efficiently via the leftmost prefix?',
        options: [
          'WHERE created_at >= \'2026-11-01\' (without tenant_id)',
          'WHERE tenant_id = 42 AND created_at >= \'2026-11-01\'',
          'WHERE EXTRACT(YEAR FROM created_at) = 2026',
          'SELECT * FROM orders ORDER BY total_amount',
        ],
        correctIndex: 1,
        explanation:
          'B-tree indexes are sorted first by `tenant_id` and then by `created_at` within each tenant. Filtering `tenant_id = 42` narrows straight to one tenant slice.',
      },
      {
        id: 'sql-10-q2',
        question: 'What does `INCLUDE (total_amount)` enable on a PostgreSQL B-tree index?',
        options: [
          'Index-Only Scans when the query only projects indexed/included columns, avoiding heap fetches',
          'Automatic JSON parsing',
          'Enforcing uniqueness on total_amount',
          'Compressing the table into Parquet',
        ],
        correctIndex: 0,
        explanation:
          'Payload columns in INCLUDE live in index leaf pages so queries projecting only those columns avoid random disk reads to the main table heap (assuming visibility map is clean).',
      },
    ],
    lab: {
      slug: 'sql',
      lessonNumber: 10,
      chapterIntro:
        'Reading execution plans bridges logical SQL with physical disk I/O, memory spills, and index selectivity.',
      flowTitle: 'Diagnosing Slow Queries with EXPLAIN ANALYZE',
      flowStages: [
        {
          label: '1. Inspect Scan Operator',
          detail: 'Spot `Seq Scan` with high `Rows Removed by Filter` on large OLTP tables.',
          example: 'Seq Scan on orders (actual rows=12, rows removed by filter=4,200,000)',
        },
        {
          label: '2. Check Leftmost Prefix Alignment',
          detail: 'Ensure equality predicates (`tenant_id = 42`) precede range predicates (`created_at >= ...`) in the composite index.',
          example: 'CREATE INDEX idx_orders_tenant_date ON orders (tenant_id, created_at DESC)',
        },
        {
          label: '3. Enable Index-Only Scans',
          detail: 'Avoid `SELECT *` and add queried payload columns via `INCLUDE` to skip heap lookups.',
          example: 'INCLUDE (order_id, total_amount)',
        },
      ],
      mistakeHunt: {
        prompt: 'Why did this query still perform a slow Heap / Seq Scan despite an index on `(tenant_id, created_at)`?',
        badCode: `SELECT *
FROM orders
WHERE created_at >= '2026-11-01 00:00:00';`,
        options: [
          'Both `SELECT *` and missing the leading `tenant_id` predicate prevent using the `(tenant_id, created_at)` index efficiently',
          'created_at cannot be compared with >=',
          'SELECT * is illegal in PostgreSQL',
          'Indexes only accelerate DELETE statements',
        ],
        correctIndex: 0,
        fixCode: `SELECT order_id, created_at, total_amount
FROM orders
WHERE tenant_id = 42
  AND created_at >= '2026-11-01 00:00:00';`,
        explanation:
          'Skipping the leading `tenant_id` column breaks the B-tree leftmost prefix, and `SELECT *` forces heap lookups for columns not in the index.',
      },
      tradeoff: {
        antiPattern: 'Adding single-column indexes on every column of a write-heavy table, slowing down INSERT/UPDATE throughput and bloating WAL/memory.',
        bestPractice: 'Design a small set of composite covering indexes matching your highest-frequency read patterns (equality columns first, range columns next).',
        interviewAnswer:
          'In EXPLAIN ANALYZE, look at actual vs estimated rows (stale stats), Seq Scans on large tables, and Sort/Hash disk spills. Composite B-trees follow the leftmost prefix rule, and INCLUDE enables Index-Only Scans.',
        productionTip:
          'In PostgreSQL production systems, always run `CREATE INDEX CONCURRENTLY` so index builds do not block live application writes.',
      },
    },
  },

  11: {
    chapterIntro:
      'In columnar cloud warehouses (Snowflake, BigQuery, DuckDB Parquet lakes), scanning 10TB instead of 10GB is often caused by one non-sargable filter. Wrapping a partition or clustering column in a function hides min/max zone maps and forces full-table scans.',
    sqlPractice: {
      title: 'Sargable November 2026 Spend Rollup',
      prompt:
        'Filter `fact_orders(order_id, customer_id, created_at, amount)` to November 2026 using a sargable half-open range (`created_at >= \'2026-11-01 00:00:00\' AND created_at < \'2026-12-01 00:00:00\'`) without wrapping `created_at` in any function. Return `customer_id` and `monthly_spend` (`ROUND(SUM(amount), 2)`) ordered by `monthly_spend DESC, customer_id ASC`.',
      hint: 'Use `WHERE created_at >= \'2026-11-01 00:00:00\' AND created_at < \'2026-12-01 00:00:00\'`, never `SUBSTR(created_at, 1, 7) = \'2026-11\'` or `LIKE \'2026-11%\'`.',
      dialectLabel: 'SQL (DuckDB Engine)',
      orderMatters: true,
      starterSql: `-- Table: fact_orders (order_id INT, customer_id INT, created_at VARCHAR, amount DOUBLE)
-- Return columns: customer_id, monthly_spend

SELECT
  customer_id,
  ROUND(SUM(amount), 2) AS monthly_spend
FROM fact_orders
WHERE
  -- Write a sargable half-open range for November 2026
GROUP BY customer_id
ORDER BY monthly_spend DESC, customer_id ASC
`,
      solutionSql: `SELECT
  customer_id,
  ROUND(SUM(amount), 2) AS monthly_spend
FROM fact_orders
WHERE created_at >= '2026-11-01 00:00:00'
  AND created_at < '2026-12-01 00:00:00'
GROUP BY customer_id
ORDER BY monthly_spend DESC, customer_id ASC`,
      tests: [
        {
          name: 'Core November 2026 pruning excluding October and December',
          tables: [
            {
              name: 'fact_orders',
              columns: [
                { name: 'order_id', type: 'INT' },
                { name: 'customer_id', type: 'INT' },
                { name: 'created_at', type: 'VARCHAR' },
                { name: 'amount', type: 'DOUBLE' },
              ],
              rows: [
                [1, 10, '2026-10-31 23:59:59', 500.0],
                [2, 10, '2026-11-05 14:20:00', 80.25],
                [3, 10, '2026-11-20 09:00:00', 19.75],
                [4, 20, '2026-11-15 11:00:00', 250.5],
                [5, 20, '2026-12-01 00:00:00', 999.0],
              ],
            },
          ],
          expectedColumns: ['customer_id', 'monthly_spend'],
          expectedRows: [
            [20, 250.5],
            [10, 100],
          ],
        },
        {
          name: 'Half-open interval boundary precision and tie ordering',
          tables: [
            {
              name: 'fact_orders',
              columns: [
                { name: 'order_id', type: 'INT' },
                { name: 'customer_id', type: 'INT' },
                { name: 'created_at', type: 'VARCHAR' },
                { name: 'amount', type: 'DOUBLE' },
              ],
              rows: [
                [11, 5, '2026-11-01 00:00:00', 50.0],
                [12, 3, '2026-11-30 23:59:59', 50.0],
                [13, 7, '2026-12-01 00:00:00', 50.0],
              ],
            },
          ],
          expectedColumns: ['customer_id', 'monthly_spend'],
          expectedRows: [
            [3, 50],
            [5, 50],
          ],
        },
      ],
    },
    miniQuiz: [
      {
        id: 'sql-11-q1',
        question: 'Why does `WHERE DATE(created_at) = \'2026-11-01\'` defeat partition pruning and index seeks?',
        options: [
          'DATE() changes timezone offsets randomly',
          'Wrapping the column in a function makes the predicate non-sargable, preventing direct metadata min/max or B-tree range pruning',
          'Warehouses cannot filter on DATE types',
          'GROUP BY must match the DATE() expression',
        ],
        correctIndex: 1,
        explanation:
          'When a column is wrapped in a function (`DATE(col)`, `YEAR(col)`, `LOWER(col)`), the engine cannot directly compare the constant against partition/zone-map min-max bounds.',
      },
      {
        id: 'sql-11-q2',
        question: 'Why are half-open ranges (`>= start AND < next_month_start`) preferred over `BETWEEN ... AND ...` for timestamps?',
        options: [
          'BETWEEN is deprecated in ANSI SQL',
          'Half-open `< next_month_start` avoids missing `23:59:59.999999` sub-second events or double-counting midnight',
          'BETWEEN cannot be used with AND',
          'Half-open ranges automatically disable sorting',
        ],
        correctIndex: 1,
        explanation:
          '`BETWEEN \'2026-11-01\' AND \'2026-11-30\'` misses timestamps on Nov 30 after midnight (`2026-11-30 14:00:00`), whereas `< \'2026-12-01 00:00:00\'` catches every instant in November cleanly.',
      },
    ],
    lab: {
      slug: 'sql',
      lessonNumber: 11,
      chapterIntro:
        'Sargable ("Search ARGument ABLE") predicates let columnar engines skip 99% of micro-partitions using metadata headers alone.',
      flowTitle: 'Columnar Partition & Zone-Map Pruning',
      flowStages: [
        {
          label: '1. Keep Partition Column Bare',
          detail: 'Leave `created_at` unwrapped on the left side of the comparison operator.',
          example: "created_at >= '2026-11-01 00:00:00' AND created_at < '2026-12-01 00:00:00'",
        },
        {
          label: '2. Prune Partitions via Min/Max Metadata',
          detail: 'Parquet row groups and Snowflake micro-partitions whose max < Nov 1 or min >= Dec 1 are skipped without decompression.',
          example: 'Skipped 1,180 / 1,200 micro-partitions',
        },
        {
          label: '3. Prune Columns in Columnar Storage',
          detail: 'Read only `customer_id`, `created_at`, and `amount` column chunks instead of wide `SELECT *` rows.',
          example: 'SELECT customer_id, SUM(amount) ...',
        },
      ],
      mistakeHunt: {
        prompt: 'Why did this query scan 100% of a 5-year partitioned Snowflake table?',
        badCode: `SELECT customer_id, SUM(amount)
FROM fact_orders
WHERE TO_CHAR(created_at, 'YYYY-MM') = '2026-11'
GROUP BY customer_id;`,
        options: [
          'TO_CHAR(created_at, ...) wraps the partition column, disabling micro-partition pruning',
          'SUM(amount) forces a full table scan regardless of WHERE',
          'GROUP BY customer_id cannot run on partitioned tables',
          'Snowflake does not support string literals in WHERE',
        ],
        correctIndex: 0,
        fixCode: `SELECT customer_id, SUM(amount)
FROM fact_orders
WHERE created_at >= TIMESTAMP '2026-11-01 00:00:00'
  AND created_at <  TIMESTAMP '2026-12-01 00:00:00'
GROUP BY customer_id;`,
        explanation:
          'Wrapping `created_at` in `TO_CHAR(...)` prevents the optimizer from comparing partition min/max timestamps against the filter range.',
      },
      tradeoff: {
        antiPattern: 'Using `BETWEEN \'2026-11-01\' AND \'2026-11-30\'` or `YEAR(created_at) = 2026` on timestamp columns.',
        bestPractice: 'Always write half-open intervals (`>= start AND < next_period_start`) on bare partition/clustering columns.',
        interviewAnswer:
          'A sargable predicate leaves the indexed or partitioned column bare (`col >= start AND col < end`) so engines can use B-tree seeks or columnar min/max pruning instead of full scans.',
        productionTip:
          'In BigQuery and Snowflake, combine partition pruning with narrow `SELECT` projections—both cut bytes scanned and directly lower your monthly warehouse bill.',
      },
    },
  },

  12: {
    chapterIntro:
      'Production data engineering interviews love two patterns: latest-record CDC deduplication and Gaps-and-Islands streak detection. By subtracting `ROW_NUMBER()` from an ordered date, consecutive calendar days collapse onto the exact same constant `island_key`.',
    sqlPractice: {
      title: 'Consecutive Active Day Streaks (Gaps & Islands)',
      prompt:
        'Given `daily_user_logins(user_id, login_date)` (ISO `\'YYYY-MM-DD\'` strings, which may contain duplicate logins on the same date), first deduplicate `(user_id, login_date)` pairs, then detect consecutive-day login streaks of length `>= 2`. Return `user_id, streak_start, streak_end, streak_days` (with `streak_start` and `streak_end` as `\'YYYY-MM-DD\'` `VARCHAR` and `streak_days` as `INT`), ordered by `user_id ASC, streak_start ASC`.',
      hint: 'In CTE 1: `SELECT DISTINCT user_id, CAST(login_date AS DATE) AS login_dt FROM daily_user_logins`. In CTE 2: compute `login_dt - CAST(ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY login_dt) AS INT) AS island_key`. Then group by `user_id, island_key` with `HAVING COUNT(*) >= 2`.',
      dialectLabel: 'SQL (DuckDB Engine)',
      orderMatters: true,
      starterSql: `-- Table: daily_user_logins (user_id INT, login_date VARCHAR)
-- Return columns: user_id, streak_start, streak_end, streak_days

WITH deduped AS (
  SELECT DISTINCT
    user_id,
    CAST(login_date AS DATE) AS login_dt
  FROM daily_user_logins
),
islands AS (
  SELECT
    user_id,
    login_dt
    -- Subtract ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY login_dt) AS INT to form island_key
  FROM deduped
)
SELECT
  user_id
  -- MIN/MAX cast as VARCHAR and COUNT(*) cast as INT
FROM islands
GROUP BY user_id, island_key
HAVING COUNT(*) >= 2
ORDER BY user_id ASC, streak_start ASC
`,
      solutionSql: `WITH deduped AS (
  SELECT DISTINCT
    user_id,
    CAST(login_date AS DATE) AS login_dt
  FROM daily_user_logins
),
islands AS (
  SELECT
    user_id,
    login_dt,
    login_dt - CAST(ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY login_dt) AS INT) AS island_key
  FROM deduped
)
SELECT
  user_id,
  CAST(MIN(login_dt) AS VARCHAR) AS streak_start,
  CAST(MAX(login_dt) AS VARCHAR) AS streak_end,
  CAST(COUNT(*) AS INT) AS streak_days
FROM islands
GROUP BY user_id, island_key
HAVING COUNT(*) >= 2
ORDER BY user_id ASC, streak_start ASC`,
      tests: [
        {
          name: 'Core multi-user streaks and gaps',
          tables: [
            {
              name: 'daily_user_logins',
              columns: [
                { name: 'user_id', type: 'INT' },
                { name: 'login_date', type: 'VARCHAR' },
              ],
              rows: [
                [1, '2026-11-01'],
                [1, '2026-11-02'],
                [1, '2026-11-03'],
                [1, '2026-11-05'],
                [1, '2026-11-06'],
                [2, '2026-11-10'],
                [2, '2026-11-12'],
              ],
            },
          ],
          expectedColumns: ['user_id', 'streak_start', 'streak_end', 'streak_days'],
          expectedRows: [
            [1, '2026-11-01', '2026-11-03', 3],
            [1, '2026-11-05', '2026-11-06', 2],
          ],
        },
        {
          name: 'Duplicate same-day logins and month boundary streak',
          tables: [
            {
              name: 'daily_user_logins',
              columns: [
                { name: 'user_id', type: 'INT' },
                { name: 'login_date', type: 'VARCHAR' },
              ],
              rows: [
                [7, '2026-10-30'],
                [7, '2026-10-31'],
                [7, '2026-10-31'],
                [7, '2026-11-01'],
                [7, '2026-11-04'],
              ],
            },
          ],
          expectedColumns: ['user_id', 'streak_start', 'streak_end', 'streak_days'],
          expectedRows: [[7, '2026-10-30', '2026-11-01', 3]],
        },
      ],
    },
    miniQuiz: [
      {
        id: 'sql-12-q1',
        question: 'Why must you deduplicate `(user_id, login_date)` BEFORE subtracting `ROW_NUMBER()` in Gaps-and-Islands?',
        options: [
          'ROW_NUMBER() fails if a date repeats',
          'Duplicate same-day rows increment ROW_NUMBER() without advancing the date, shifting island_key and splitting valid streaks',
          'DISTINCT is required before any GROUP BY',
          'COUNT(*) cannot count DATE columns',
        ],
        correctIndex: 1,
        explanation:
          'If Nov 1 appears twice, ROW_NUMBER becomes 1 and 2 on the same date, producing two different `date - rn` values and breaking the island!',
      },
      {
        id: 'sql-12-q2',
        question: 'In a CDC feed with `(id, updated_at, is_deleted)`, how do you keep only the latest snapshot per `id`?',
        options: [
          'SELECT DISTINCT id FROM cdc_feed',
          'Partition by `id`, order by `updated_at DESC` using `ROW_NUMBER()`, and keep `rn = 1` (via CTE or QUALIFY)',
          'GROUP BY id, updated_at',
          'Use UNION ALL with a self-join',
        ],
        correctIndex: 1,
        explanation:
          'Partitioning by primary key and ordering by `updated_at DESC` (with a deterministic tie-breaker) isolates the freshest CDC version per key.',
      },
    ],
    lab: {
      slug: 'sql',
      lessonNumber: 12,
      chapterIntro:
        'Subtracting a dense sequence (`ROW_NUMBER`) from a monotonic date turns contiguous runs into constant group keys.',
      flowTitle: 'Gaps-and-Islands Streak Pipeline',
      flowStages: [
        {
          label: '1. Deduplicate Grain to 1 Row / User / Day',
          detail: 'Ensure duplicate intra-day logins cannot skew the row counter.',
          example: 'SELECT DISTINCT user_id, CAST(login_date AS DATE) AS login_dt',
        },
        {
          label: '2. Compute Constant Island Key',
          detail: 'Both `login_dt` and `ROW_NUMBER()` advance by +1 per consecutive day, keeping `login_dt - rn` constant within each streak.',
          example: 'login_dt - CAST(ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY login_dt) AS INT) AS island_key',
        },
        {
          label: '3. Aggregate Each Island',
          detail: 'Group by `(user_id, island_key)` to extract `MIN`, `MAX`, and `COUNT(*)`, filtering out 1-day blips.',
          example: 'GROUP BY user_id, island_key HAVING COUNT(*) >= 2',
        },
      ],
      mistakeHunt: {
        prompt: 'Why does this streak query report two separate 1-day streaks instead of one 3-day streak when a user logs in twice on Nov 2?',
        badCode: `WITH islands AS (
  SELECT user_id,
         CAST(login_date AS DATE) AS d,
         CAST(login_date AS DATE) - CAST(
           ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY login_date) AS INT
         ) AS island_key
  FROM daily_user_logins
)
SELECT user_id, MIN(d), MAX(d), COUNT(*)
FROM islands
GROUP BY user_id, island_key;`,
        options: [
          'Missing pre-deduplication causes duplicate dates to increment ROW_NUMBER() while d stays the same',
          'MIN(d) cannot be used with GROUP BY island_key',
          'CAST(login_date AS DATE) strips the year',
          'ROW_NUMBER() sorts descending by default',
        ],
        correctIndex: 0,
        fixCode: `WITH deduped AS (
  SELECT DISTINCT user_id, CAST(login_date AS DATE) AS d
  FROM daily_user_logins
),
islands AS (
  SELECT user_id, d,
         d - CAST(ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY d) AS INT) AS island_key
  FROM deduped
)
SELECT user_id, MIN(d) AS streak_start, MAX(d) AS streak_end, COUNT(*) AS streak_days
FROM islands
GROUP BY user_id, island_key;`,
        explanation:
          'Without deduplicating `(user_id, login_date)` first, a second login on Nov 2 increments `ROW_NUMBER` by 1 while `d` stays Nov 2, shifting `d - rn` by -1 day and splitting the island.',
      },
      tradeoff: {
        antiPattern: 'Writing procedural self-joins or recursive queries to detect consecutive streaks on million-row login tables.',
        bestPractice: 'Use the `date - ROW_NUMBER()` Gaps-and-Islands pattern after deduplicating the date grain—it completes in a single window pass.',
        interviewAnswer:
          'First deduplicate to one row per `(entity, date)`. Then subtract `ROW_NUMBER() OVER (PARTITION BY entity ORDER BY date)` from `date` so consecutive days share an identical `island_key` you can `GROUP BY`.',
        productionTip:
          'In DuckDB and Snowflake, you can combine CDC deduplication (`QUALIFY ROW_NUMBER() ... = 1`) with `MERGE INTO` to keep Silver dimension tables idempotent on every run.',
      },
    },
  },
};
