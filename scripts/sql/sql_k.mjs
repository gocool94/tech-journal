export const SQL_PROBLEMS = [
  // ============================================================================
  // CATEGORY 1: Data Cleaning & ETL SQL (10 problems: 3 Easy, 5 Medium, 2 Hard)
  // Prefix: sql-et3-
  // ============================================================================

  // 1. Easy 1
  {
    id: 'sql-et3-parse-query-params',
    title: 'Extract Structured Fields from Tracking Query Strings',
    difficulty: 'Easy',
    category: 'Data Cleaning & ETL SQL',
    topic: 'Regex Key Extraction (REGEXP_EXTRACT)',
    description: `Your ingestion pipeline lands raw tracking URLs in \`raw_events\` (\`event_id\`, \`received_at\`, \`query_str\`) formatted as \`key=value\` pairs separated by \`&\` (e.g., \`event_type=purchase&user_id=101&amount=49.955\`).

Extract the following fields using \`REGEXP_EXTRACT\` (or string splitting):
- \`event_type\`: trimmed value of \`event_type\`
- \`user_id\`: \`TRY_CAST\` of \`user_id\` as \`INT\`
- \`amount\`: \`ROUND(COALESCE(TRY_CAST(... AS DOUBLE), 0.0), 2)\` for \`amount\`

Exclude rows where \`query_str IS NULL\` or the extracted \`event_type\` is \`NULL\` or empty after trimming.

Return exact columns: \`event_id\`, \`event_type\`, \`user_id\`, \`amount\`.
Order by \`event_id\` ascending.`,
    orderMatters: true,
    hint: "Use REGEXP_EXTRACT(query_str, '(?:^|&)event_type=([^&]+)', 1) with NULLIF(TRIM(...), '') and TRY_CAST for numeric fields.",
    solutionSql: `WITH parsed AS (
  SELECT
    event_id,
    NULLIF(TRIM(REGEXP_EXTRACT(query_str, '(?:^|&)event_type=([^&]*)', 1)), '') AS event_type,
    TRY_CAST(NULLIF(TRIM(REGEXP_EXTRACT(query_str, '(?:^|&)user_id=([^&]*)', 1)), '') AS INT) AS user_id,
    ROUND(
      COALESCE(
        TRY_CAST(NULLIF(TRIM(REGEXP_EXTRACT(query_str, '(?:^|&)amount=([^&]*)', 1)), '') AS DOUBLE),
        0.0
      ),
      2
    ) AS amount
  FROM raw_events
  WHERE query_str IS NOT NULL
)
SELECT event_id, event_type, user_id, amount
FROM parsed
WHERE event_type IS NOT NULL
ORDER BY event_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'raw_events',
            columns: [
              { name: 'event_id', type: 'INT' },
              { name: 'received_at', type: 'VARCHAR' },
              { name: 'query_str', type: 'VARCHAR' },
            ],
            rows: [
              [1, '2025-04-01 08:00:00', 'event_type=purchase&user_id=101&amount=49.955'],
              [2, '2025-04-01 08:05:00', 'user_id=102&event_type=signup'],
              [3, '2025-04-01 08:10:00', 'event_type=  &user_id=103&amount=10.0'],
              [4, '2025-04-01 08:15:00', 'amount=19.5&event_type=refund&user_id=101'],
              [5, '2025-04-01 08:20:00', 'user_id=104&amount=99.0'],
              [6, '2025-04-01 08:25:00', 'event_type=renewal&user_id=105&amount=120'],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Malformed Values',
        tables: [
          {
            name: 'raw_events',
            columns: [
              { name: 'event_id', type: 'INT' },
              { name: 'received_at', type: 'VARCHAR' },
              { name: 'query_str', type: 'VARCHAR' },
            ],
            rows: [
              [10, '2025-04-02 09:00:00', null],
              [11, '2025-04-02 09:01:00', 'event_type= upgrade &user_id=bad_id&amount='],
              [12, '2025-04-02 09:02:00', 'event_type=chargeback&user_id=200&amount=not_a_number'],
              [13, '2025-04-02 09:03:00', 'event_type=&user_id=201&amount=5.0'],
              [14, '2025-04-02 09:04:00', 'event_type=trial_start&user_id=202&amount=0'],
            ],
          },
        ],
      },
    ],
  },

  // 2. Easy 2
  {
    id: 'sql-et3-trim-normalize-phones',
    title: 'Clean and Format 10-Digit US Phone Numbers',
    difficulty: 'Easy',
    category: 'Data Cleaning & ETL SQL',
    topic: 'Regex Cleaning / Phone Formatting',
    description: `Customer phone numbers in \`raw_contacts\` (\`contact_id\`, \`full_name\`, \`raw_phone\`) arrive in inconsistent formats.

Standardize each row as follows:
1. Strip all non-digit characters from \`raw_phone\`.
2. If the resulting digit string has **11 digits and starts with \`'1'\`**, drop the leading \`'1'\`.
3. Keep only contacts whose cleaned digit string has **exact length 10**.
4. Format the 10 digits as \`(XXX) XXX-XXXX\` and trim whitespace from \`full_name\`.

Return exact columns: \`contact_id\`, \`full_name\`, \`clean_phone\`.
Order by \`contact_id\` ascending.`,
    orderMatters: true,
    hint: "Use REGEXP_REPLACE(raw_phone, '[^0-9]', '', 'g') to strip non-digits, strip a leading '1' when length is 11, then filter LENGTH = 10 and format with SUBSTR.",
    solutionSql: `WITH stripped AS (
  SELECT
    contact_id,
    TRIM(full_name) AS full_name,
    REGEXP_REPLACE(raw_phone, '[^0-9]', '', 'g') AS digits
  FROM raw_contacts
  WHERE raw_phone IS NOT NULL
),
normalized AS (
  SELECT
    contact_id,
    full_name,
    CASE
      WHEN LENGTH(digits) = 11 AND SUBSTR(digits, 1, 1) = '1' THEN SUBSTR(digits, 2, 10)
      ELSE digits
    END AS d10
  FROM stripped
)
SELECT
  contact_id,
  full_name,
  '(' || SUBSTR(d10, 1, 3) || ') ' || SUBSTR(d10, 4, 3) || '-' || SUBSTR(d10, 7, 4) AS clean_phone
FROM normalized
WHERE LENGTH(d10) = 10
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
              { name: 'raw_phone', type: 'VARCHAR' },
            ],
            rows: [
              [1, '  Alice Vance ', '+1 (415) 555-0192'],
              [2, 'Bob Rivera', '212.555.0144'],
              [3, 'Cara Chen', '1-800-555-0199'],
              [4, 'Dan Brooks', '555-0100'],
              [5, 'Eva Morales', null],
              [6, 'Frank Wu', '  3125550177  '],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Invalid Lengths',
        tables: [
          {
            name: 'raw_contacts',
            columns: [
              { name: 'contact_id', type: 'INT' },
              { name: 'full_name', type: 'VARCHAR' },
              { name: 'raw_phone', type: 'VARCHAR' },
            ],
            rows: [
              [10, 'Grace Kim', '2-415-555-0101'],
              [11, 'Henry Patel', '+1 646 555 0110'],
              [12, 'Iris West', '415-555-0101 ext 9'],
              [13, 'Jack Shaw', ''],
              [14, 'Kara Diaz', '(000) 123-4567'],
            ],
          },
        ],
      },
    ],
  },

  // 3. Easy 3
  {
    id: 'sql-et3-standardize-booleans-nulls',
    title: 'Normalize Dirty Status Flags and Null Tokens',
    difficulty: 'Easy',
    category: 'Data Cleaning & ETL SQL',
    topic: 'NULLIF / Flag Standardization',
    description: `Clean the \`raw_accounts\` table (\`account_id\`, \`company_name\`, \`country_code\`, \`is_verified_raw\`) for downstream analytics:
- \`company_name\`: trim leading/trailing whitespace and collapse internal runs of whitespace into a single space.
- \`country_code\`: uppercase and trim; replace \`NULL\` or placeholder tokens (\`''\`, \`'N/A'\`, \`'NULL'\`, \`'-'\`, case-insensitive) with \`'UNKNOWN'\`.
- \`is_verified\`: \`BOOLEAN\` that is \`TRUE\` when \`LOWER(TRIM(is_verified_raw))\` is in \`('true', '1', 'yes', 'y')\`, and \`FALSE\` otherwise (including \`NULL\`).

Return exact columns: \`account_id\`, \`company_name\`, \`country_code\`, \`is_verified\`.
Order by \`account_id\` ascending.`,
    orderMatters: true,
    hint: "Use REGEXP_REPLACE(TRIM(company_name), '\\s+', ' ', 'g') for spacing, CASE/IN for placeholder null tokens, and COALESCE(... IN (...), FALSE) for is_verified.",
    solutionSql: `SELECT
  account_id,
  REGEXP_REPLACE(TRIM(company_name), '\\s+', ' ', 'g') AS company_name,
  CASE
    WHEN country_code IS NULL OR UPPER(TRIM(country_code)) IN ('', 'N/A', 'NULL', '-') THEN 'UNKNOWN'
    ELSE UPPER(TRIM(country_code))
  END AS country_code,
  COALESCE(LOWER(TRIM(is_verified_raw)) IN ('true', '1', 'yes', 'y'), FALSE) AS is_verified
FROM raw_accounts
ORDER BY account_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'raw_accounts',
            columns: [
              { name: 'account_id', type: 'INT' },
              { name: 'company_name', type: 'VARCHAR' },
              { name: 'country_code', type: 'VARCHAR' },
              { name: 'is_verified_raw', type: 'VARCHAR' },
            ],
            rows: [
              [1, '  Acme   Corp  ', 'us', 'YES'],
              [2, 'Northstar  Labs', 'N/A', '1'],
              [3, 'Blue   Sky   Inc', null, 'false'],
              [4, 'Orbit Systems', 'ca ', 'y'],
              [5, 'Vertex  AI', ' - ', null],
              [6, 'Summit   Co', 'gb', '0'],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Tokens',
        tables: [
          {
            name: 'raw_accounts',
            columns: [
              { name: 'account_id', type: 'INT' },
              { name: 'company_name', type: 'VARCHAR' },
              { name: 'country_code', type: 'VARCHAR' },
              { name: 'is_verified_raw', type: 'VARCHAR' },
            ],
            rows: [
              [10, 'Alpha   Beta   Gamma', ' null ', ' TRUE '],
              [11, 'Delta', '', 'no'],
              [12, '  Echo  ', 'n/a', 'maybe'],
              [13, 'Foxtrot', 'de', 'Y'],
            ],
          },
        ],
      },
    ],
  },

  // 4. Medium 1
  {
    id: 'sql-et3-dedup-fuzzy-emails',
    title: 'Deduplicate Plus-Aliased and Dot-Aliased Emails',
    difficulty: 'Medium',
    category: 'Data Cleaning & ETL SQL',
    topic: 'Fuzzy Email Canonicalization',
    description: `Marketing leads in \`raw_leads\` (\`lead_id\`, \`email\`, \`source\`, \`created_date\`) contain email alias duplicates.

Canonicalize each valid email (ignoring rows where \`email\` is \`NULL\` or lacks \`'@'\`):
1. \`LOWER(TRIM(email))\`, split into \`local\` and \`domain\` around \`'@'\`.
2. Strip any \`+tag\` suffix from \`local\` (everything from the first \`'+'\` onward).
3. Map domain \`'googlemail.com'\` to \`'gmail.com'\`.
4. If the resulting domain is \`'gmail.com'\`, strip all \`'.'\` characters from \`local\` (preserve dots on all other domains).

Group by \`canonical_email\` and pick the earliest lead by \`created_date ASC, lead_id ASC\`.

Return exact columns: \`canonical_email\`, \`earliest_lead_id\`, \`earliest_source\`, \`submission_count\`.
Order by \`canonical_email\` ascending.`,
    orderMatters: true,
    hint: "Split on '@' with SPLIT_PART, strip '+tag' via SPLIT_PART(local, '+', 1), replace dots only when domain IN ('gmail.com', 'googlemail.com'), and use ROW_NUMBER() + COUNT(*) OVER.",
    solutionSql: `WITH parsed AS (
  SELECT
    lead_id,
    source,
    created_date,
    SPLIT_PART(LOWER(TRIM(email)), '@', 1) AS raw_local,
    CASE
      WHEN SPLIT_PART(LOWER(TRIM(email)), '@', 2) = 'googlemail.com' THEN 'gmail.com'
      ELSE SPLIT_PART(LOWER(TRIM(email)), '@', 2)
    END AS domain
  FROM raw_leads
  WHERE email IS NOT NULL AND POSITION('@' IN TRIM(email)) > 0
),
canonicalized AS (
  SELECT
    lead_id,
    source,
    created_date,
    CASE
      WHEN domain = 'gmail.com' THEN REPLACE(SPLIT_PART(raw_local, '+', 1), '.', '') || '@' || domain
      ELSE SPLIT_PART(raw_local, '+', 1) || '@' || domain
    END AS canonical_email
  FROM parsed
),
ranked AS (
  SELECT
    canonical_email,
    lead_id,
    source,
    ROW_NUMBER() OVER (PARTITION BY canonical_email ORDER BY created_date ASC, lead_id ASC) AS rn,
    COUNT(*) OVER (PARTITION BY canonical_email) AS submission_count
  FROM canonicalized
)
SELECT
  canonical_email,
  lead_id AS earliest_lead_id,
  source AS earliest_source,
  submission_count
FROM ranked
WHERE rn = 1
ORDER BY canonical_email ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'raw_leads',
            columns: [
              { name: 'lead_id', type: 'INT' },
              { name: 'email', type: 'VARCHAR' },
              { name: 'source', type: 'VARCHAR' },
              { name: 'created_date', type: 'DATE' },
            ],
            rows: [
              [1, 'Jane.Doe+webinar@Gmail.com', 'webinar', '2025-02-01'],
              [2, 'janedoe@googlemail.com', 'ads', '2025-02-03'],
              [3, '  janedoe+promo@gmail.com ', 'email', '2025-01-28'],
              [4, 'sam.lee+trial@acme.io', 'organic', '2025-02-02'],
              [5, 'sam.lee@acme.io', 'referral', '2025-02-05'],
              [6, 'samlee@acme.io', 'organic', '2025-02-06'],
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
              { name: 'email', type: 'VARCHAR' },
              { name: 'source', type: 'VARCHAR' },
              { name: 'created_date', type: 'DATE' },
            ],
            rows: [
              [10, null, 'ads', '2025-03-01'],
              [11, 'invalid-email', 'ads', '2025-03-01'],
              [12, 'a.b.c+1@googlemail.com', 'blog', '2025-03-02'],
              [13, 'abc@gmail.com', 'search', '2025-03-02'],
              [14, 'x.y+a@corp.org', 'direct', '2025-03-04'],
              [15, 'x.y+b@corp.org', 'social', '2025-03-03'],
            ],
          },
        ],
      },
    ],
  },

  // 5. Medium 2
  {
    id: 'sql-et3-unpivot-melt-metrics',
    title: 'Unpivot Wide Daily KPI Columns into Long Format',
    difficulty: 'Medium',
    category: 'Data Cleaning & ETL SQL',
    topic: 'UNPIVOT / Melt Transformation',
    description: `The staging table \`daily_kpi_wide\` (\`report_date\`, \`region\`, \`batch_id\`, \`signups\`, \`orders\`, \`refunds\`) may contain multiple ingestion batches for the same \`(report_date, region)\`.

1. Keep only the row with the highest \`batch_id\` per \`(report_date, region)\`.
2. Melt (unpivot) the three metric columns (\`signups\`, \`orders\`, \`refunds\`) into long format (\`metric_name\`, \`metric_value\`).
3. Exclude rows where \`metric_value IS NULL\`, but preserve valid \`0\` values.

Return exact columns: \`report_date\`, \`region\`, \`metric_name\`, \`metric_value\`.
Order by \`report_date\` ascending, \`region\` ascending, \`metric_name\` ascending.`,
    orderMatters: true,
    hint: 'Deduplicate (report_date, region) by batch_id DESC with ROW_NUMBER(), then use DuckDB UNPIVOT (or UNION ALL) and filter metric_value IS NOT NULL.',
    solutionSql: `WITH latest_batch AS (
  SELECT
    report_date,
    region,
    signups,
    orders,
    refunds,
    ROW_NUMBER() OVER (PARTITION BY report_date, region ORDER BY batch_id DESC) AS rn
  FROM daily_kpi_wide
),
clean_wide AS (
  SELECT report_date, region, signups, orders, refunds
  FROM latest_batch
  WHERE rn = 1
)
SELECT report_date, region, metric_name, metric_value
FROM (
  UNPIVOT clean_wide
  ON signups, orders, refunds
  INTO NAME metric_name VALUE metric_value
)
WHERE metric_value IS NOT NULL
ORDER BY report_date ASC, region ASC, metric_name ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'daily_kpi_wide',
            columns: [
              { name: 'report_date', type: 'DATE' },
              { name: 'region', type: 'VARCHAR' },
              { name: 'batch_id', type: 'INT' },
              { name: 'signups', type: 'INT' },
              { name: 'orders', type: 'INT' },
              { name: 'refunds', type: 'INT' },
            ],
            rows: [
              ['2025-03-01', 'NA', 1, 100, 40, 2],
              ['2025-03-01', 'NA', 2, 105, 42, 0],
              ['2025-03-01', 'EU', 1, 60, null, 1],
              ['2025-03-02', 'NA', 1, 90, 35, null],
              ['2025-03-02', 'APAC', 3, 0, 12, 0],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Zeroes',
        tables: [
          {
            name: 'daily_kpi_wide',
            columns: [
              { name: 'report_date', type: 'DATE' },
              { name: 'region', type: 'VARCHAR' },
              { name: 'batch_id', type: 'INT' },
              { name: 'signups', type: 'INT' },
              { name: 'orders', type: 'INT' },
              { name: 'refunds', type: 'INT' },
            ],
            rows: [
              ['2025-03-10', 'LATAM', 1, 50, 20, 5],
              ['2025-03-10', 'LATAM', 4, null, 22, null],
              ['2025-03-10', 'EU', 2, null, null, null],
              ['2025-03-11', 'EU', 1, 0, 0, 0],
            ],
          },
        ],
      },
    ],
  },

  // 6. Medium 3
  {
    id: 'sql-et3-orphan-fk-audit',
    title: 'Audit Orphan Foreign Keys Across Fact & Dimension Tables',
    difficulty: 'Medium',
    category: 'Data Cleaning & ETL SQL',
    topic: 'Referential Integrity Audit',
    description: `Before loading \`shipments\` (\`shipment_id\`, \`order_id\`, \`warehouse_id\`, \`carrier_code\`) into the warehouse, audit every row against \`orders\`, \`warehouses\`, and \`carriers\`.

For each shipment that has **at least one** missing or \`NULL\` foreign key, flag:
- \`missing_order\`: \`TRUE\` if \`order_id\` is \`NULL\` or not present in \`orders\`
- \`missing_warehouse\`: \`TRUE\` if \`warehouse_id\` is \`NULL\` or not present in \`warehouses\`
- \`missing_carrier\`: \`TRUE\` if \`carrier_code\` is \`NULL\` or not present in \`carriers\`
- \`issue_count\`: total number of missing keys (\`1\`, \`2\`, or \`3\`)

Return exact columns: \`shipment_id\`, \`missing_order\`, \`missing_warehouse\`, \`missing_carrier\`, \`issue_count\`.
Order by \`issue_count\` descending, \`shipment_id\` ascending.`,
    orderMatters: true,
    hint: 'LEFT JOIN shipments to orders, warehouses, and carriers, compute boolean flags for NULL joined keys, and filter where issue_count > 0.',
    solutionSql: `WITH audited AS (
  SELECT
    s.shipment_id,
    (o.order_id IS NULL) AS missing_order,
    (w.warehouse_id IS NULL) AS missing_warehouse,
    (c.carrier_code IS NULL) AS missing_carrier
  FROM shipments s
  LEFT JOIN orders o ON s.order_id = o.order_id
  LEFT JOIN warehouses w ON s.warehouse_id = w.warehouse_id
  LEFT JOIN carriers c ON s.carrier_code = c.carrier_code
)
SELECT
  shipment_id,
  missing_order,
  missing_warehouse,
  missing_carrier,
  CAST(missing_order AS INT) + CAST(missing_warehouse AS INT) + CAST(missing_carrier AS INT) AS issue_count
FROM audited
WHERE missing_order OR missing_warehouse OR missing_carrier
ORDER BY issue_count DESC, shipment_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'orders',
            columns: [{ name: 'order_id', type: 'INT' }],
            rows: [[1001], [1002], [1003]],
          },
          {
            name: 'warehouses',
            columns: [{ name: 'warehouse_id', type: 'INT' }],
            rows: [[1], [2]],
          },
          {
            name: 'carriers',
            columns: [{ name: 'carrier_code', type: 'VARCHAR' }],
            rows: [['UPS'], ['FEDEX']],
          },
          {
            name: 'shipments',
            columns: [
              { name: 'shipment_id', type: 'INT' },
              { name: 'order_id', type: 'INT' },
              { name: 'warehouse_id', type: 'INT' },
              { name: 'carrier_code', type: 'VARCHAR' },
            ],
            rows: [
              [501, 1001, 1, 'UPS'],
              [502, 9999, 1, 'UPS'],
              [503, 1002, 99, 'DHL'],
              [504, null, null, 'UNKNOWN'],
              [505, 1003, 2, 'FEDEX'],
              [506, 1003, 2, null],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Multi-Missing',
        tables: [
          {
            name: 'orders',
            columns: [{ name: 'order_id', type: 'INT' }],
            rows: [[2001]],
          },
          {
            name: 'warehouses',
            columns: [{ name: 'warehouse_id', type: 'INT' }],
            rows: [[10]],
          },
          {
            name: 'carriers',
            columns: [{ name: 'carrier_code', type: 'VARCHAR' }],
            rows: [['USPS']],
          },
          {
            name: 'shipments',
            columns: [
              { name: 'shipment_id', type: 'INT' },
              { name: 'order_id', type: 'INT' },
              { name: 'warehouse_id', type: 'INT' },
              { name: 'carrier_code', type: 'VARCHAR' },
            ],
            rows: [
              [601, 2001, 10, 'USPS'],
              [602, 2001, 11, 'USPS'],
              [603, 2002, 10, 'usps'],
              [604, null, 10, null],
            ],
          },
        ],
      },
    ],
  },

  // 7. Medium 4
  {
    id: 'sql-et3-unnest-line-items',
    title: 'Explode Delimited Order Line Items and Reconcile Totals',
    difficulty: 'Medium',
    category: 'Data Cleaning & ETL SQL',
    topic: 'Array Unnesting / ETL Reconciliation',
    description: `Each row in \`webhook_orders\` (\`webhook_id\`, \`order_id\`, \`reported_total\`, \`line_items\`) encodes line items in a pipe-delimited string of \`sku:qty:unit_price\` tokens (e.g., \`'A1:2:15.0|B2:1:15.0'\`), or \`''\` / \`NULL\` if empty.

Explode \`line_items\` per webhook to compute:
- \`item_count\`: number of line-item tokens (\`0\` if \`line_items\` is \`NULL\` or empty)
- \`computed_total\`: \`ROUND(COALESCE(SUM(qty * unit_price), 0.0), 2)\`
- \`reported_total\`: \`ROUND(reported_total, 2)\`
- \`is_reconciled\`: \`BOOLEAN\` (\`TRUE\` when \`ABS(computed_total - reported_total) <= 0.01\`, else \`FALSE\`)

Return exact columns: \`webhook_id\`, \`order_id\`, \`item_count\`, \`computed_total\`, \`reported_total\`, \`is_reconciled\`.
Order by \`webhook_id\` ascending.`,
    orderMatters: true,
    hint: "Use UNNEST(STRING_SPLIT(line_items, '|')) for non-empty strings, parse sku:qty:unit_price with SPLIT_PART, and LEFT JOIN back to webhook_orders.",
    solutionSql: `WITH exploded AS (
  SELECT
    webhook_id,
    UNNEST(STRING_SPLIT(TRIM(line_items), '|')) AS token
  FROM webhook_orders
  WHERE NULLIF(TRIM(line_items), '') IS NOT NULL
),
item_sums AS (
  SELECT
    webhook_id,
    COUNT(*) AS item_count,
    ROUND(SUM(
      TRY_CAST(SPLIT_PART(token, ':', 2) AS DOUBLE) *
      TRY_CAST(SPLIT_PART(token, ':', 3) AS DOUBLE)
    ), 2) AS computed_total
  FROM exploded
  GROUP BY webhook_id
),
base AS (
  SELECT
    w.webhook_id,
    w.order_id,
    COALESCE(s.item_count, 0) AS item_count,
    ROUND(COALESCE(s.computed_total, 0.0), 2) AS computed_total,
    ROUND(w.reported_total, 2) AS reported_total
  FROM webhook_orders w
  LEFT JOIN item_sums s ON w.webhook_id = s.webhook_id
)
SELECT
  webhook_id,
  order_id,
  item_count,
  computed_total,
  reported_total,
  COALESCE(ABS(computed_total - reported_total) <= 0.01, FALSE) AS is_reconciled
FROM base
ORDER BY webhook_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'webhook_orders',
            columns: [
              { name: 'webhook_id', type: 'INT' },
              { name: 'order_id', type: 'INT' },
              { name: 'reported_total', type: 'DOUBLE' },
              { name: 'line_items', type: 'VARCHAR' },
            ],
            rows: [
              [1, 9001, 45.0, 'A1:2:15.0|B2:1:15.0'],
              [2, 9002, 20.0, 'C3:3:6.66'],
              [3, 9003, 0.0, ''],
              [4, 9004, 10.0, 'D4:1:9.99'],
              [5, 9005, 33.33, 'E5:1:11.11|F6:2:11.11'],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Rounding',
        tables: [
          {
            name: 'webhook_orders',
            columns: [
              { name: 'webhook_id', type: 'INT' },
              { name: 'order_id', type: 'INT' },
              { name: 'reported_total', type: 'DOUBLE' },
              { name: 'line_items', type: 'VARCHAR' },
            ],
            rows: [
              [10, 9101, 19.99, 'X1:2:9.99'],
              [11, 9102, 19.99, 'X2:2:10.00'],
              [12, 9103, 5.0, null],
              [13, 9104, 12.35, 'X3:1:12.345'],
            ],
          },
        ],
      },
    ],
  },

  // 8. Medium 5
  {
    id: 'sql-et3-coalesce-multi-source-priority',
    title: 'Merge Customer Profiles with Source Priority Rules',
    difficulty: 'Medium',
    category: 'Data Cleaning & ETL SQL',
    topic: 'Source Survivorship / Coalescing',
    description: `Customer records in \`customer_sources\` (\`record_id\`, \`customer_id\`, \`source_system\`, \`email\`, \`phone\`, \`tier\`, \`updated_at\` as \`'YYYY-MM-DD HH:MM:SS'\`) come from \`'billing'\`, \`'crm'\`, and \`'web'\`. Treat blank/whitespace-only strings as \`NULL\`.

Build one golden record per \`customer_id\` using these survivorship rules:
- \`best_email\`: lowercase non-null email preferring \`'billing'\` > \`'crm'\` > \`'web'\` (tie-break: latest \`updated_at DESC, record_id DESC\`).
- \`best_phone\`: trimmed non-null phone preferring \`'crm'\` > \`'billing'\` > \`'web'\` (tie-break: latest \`updated_at DESC, record_id DESC\`).
- \`latest_tier\`: uppercase most recently updated non-null \`tier\` across all sources (\`updated_at DESC, record_id DESC\`), defaulting to \`'FREE'\` if none exists.

Return exact columns: \`customer_id\`, \`best_email\`, \`best_phone\`, \`latest_tier\`.
Order by \`customer_id\` ascending.`,
    orderMatters: true,
    hint: 'Clean blanks with NULLIF(TRIM(...), \'\'), then rank non-null candidates per attribute with ROW_NUMBER() or ARG_MIN/ARG_MAX.',
    solutionSql: `WITH clean AS (
  SELECT
    record_id,
    customer_id,
    LOWER(TRIM(source_system)) AS src,
    LOWER(NULLIF(TRIM(email), '')) AS email,
    NULLIF(TRIM(phone), '') AS phone,
    UPPER(NULLIF(TRIM(tier), '')) AS tier,
    CAST(updated_at AS TIMESTAMP) AS ts
  FROM customer_sources
),
email_pick AS (
  SELECT
    customer_id,
    email,
    ROW_NUMBER() OVER (
      PARTITION BY customer_id
      ORDER BY
        CASE src WHEN 'billing' THEN 1 WHEN 'crm' THEN 2 WHEN 'web' THEN 3 ELSE 4 END ASC,
        ts DESC,
        record_id DESC
    ) AS rn
  FROM clean
  WHERE email IS NOT NULL
),
phone_pick AS (
  SELECT
    customer_id,
    phone,
    ROW_NUMBER() OVER (
      PARTITION BY customer_id
      ORDER BY
        CASE src WHEN 'crm' THEN 1 WHEN 'billing' THEN 2 WHEN 'web' THEN 3 ELSE 4 END ASC,
        ts DESC,
        record_id DESC
    ) AS rn
  FROM clean
  WHERE phone IS NOT NULL
),
tier_pick AS (
  SELECT
    customer_id,
    tier,
    ROW_NUMBER() OVER (
      PARTITION BY customer_id
      ORDER BY ts DESC, record_id DESC
    ) AS rn
  FROM clean
  WHERE tier IS NOT NULL
),
custs AS (
  SELECT DISTINCT customer_id FROM clean
)
SELECT
  c.customer_id,
  e.email AS best_email,
  p.phone AS best_phone,
  COALESCE(t.tier, 'FREE') AS latest_tier
FROM custs c
LEFT JOIN email_pick e ON c.customer_id = e.customer_id AND e.rn = 1
LEFT JOIN phone_pick p ON c.customer_id = p.customer_id AND p.rn = 1
LEFT JOIN tier_pick t ON c.customer_id = t.customer_id AND t.rn = 1
ORDER BY c.customer_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'customer_sources',
            columns: [
              { name: 'record_id', type: 'INT' },
              { name: 'customer_id', type: 'INT' },
              { name: 'source_system', type: 'VARCHAR' },
              { name: 'email', type: 'VARCHAR' },
              { name: 'phone', type: 'VARCHAR' },
              { name: 'tier', type: 'VARCHAR' },
              { name: 'updated_at', type: 'VARCHAR' },
            ],
            rows: [
              [1, 10, 'web', 'alice@web.com', '555-0001', 'starter', '2025-03-01 09:00:00'],
              [2, 10, 'crm', 'alice@crm.com', '555-0002', 'pro', '2025-03-02 09:00:00'],
              [3, 10, 'billing', 'ALICE@BILL.COM', '555-0003', null, '2025-02-20 09:00:00'],
              [4, 20, 'billing', '  ', '555-2001', 'enterprise', '2025-03-01 10:00:00'],
              [5, 20, 'web', 'bob@web.com', null, 'pro', '2025-03-03 10:00:00'],
              [6, 30, 'web', 'cara@web.com', '555-3001', '', '2025-03-01 12:00:00'],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Ties',
        tables: [
          {
            name: 'customer_sources',
            columns: [
              { name: 'record_id', type: 'INT' },
              { name: 'customer_id', type: 'INT' },
              { name: 'source_system', type: 'VARCHAR' },
              { name: 'email', type: 'VARCHAR' },
              { name: 'phone', type: 'VARCHAR' },
              { name: 'tier', type: 'VARCHAR' },
              { name: 'updated_at', type: 'VARCHAR' },
            ],
            rows: [
              [10, 100, 'crm', 'old@crm.com', '111-1111', 'basic', '2025-04-01 08:00:00'],
              [11, 100, 'crm', 'new@crm.com', '222-2222', 'plus', '2025-04-01 08:00:00'],
              [12, 101, 'web', null, null, null, '2025-04-02 08:00:00'],
              [13, 101, 'billing', 'x@b.com', '   ', 'vip', '2025-04-01 08:00:00'],
            ],
          },
        ],
      },
    ],
  },

  // 9. Hard 1
  {
    id: 'sql-et3-scd2-gap-overlap-validation',
    title: 'Validate SCD Type-2 Dimension Gaps and Overlaps',
    difficulty: 'Hard',
    category: 'Data Cleaning & ETL SQL',
    topic: 'SCD Type-2 Integrity Validation',
    description: `The slowly changing dimension \`dim_customer_scd\` (\`sk_id\`, \`customer_id\`, \`tier\`, \`valid_from\`, \`valid_to\`) uses half-open validity intervals \`[valid_from, valid_to)\`, where \`valid_to IS NULL\` denotes an open-ended current record.

Order each customer's rows by \`valid_from ASC, sk_id ASC\` and detect all integrity violations:
- \`'INVALID_RANGE'\`: a row has \`valid_to IS NOT NULL AND valid_to <= valid_from\`
- \`'NON_FINAL_OPEN_END'\`: a row has \`valid_to IS NULL\` and is NOT the last row for that \`customer_id\`
- \`'OVERLAP'\`: comparing against the immediately preceding row, \`prev_valid_to IS NOT NULL AND valid_from < prev_valid_to\`
- \`'GAP'\`: comparing against the immediately preceding row, \`prev_valid_to IS NOT NULL AND valid_from > prev_valid_to\`

Emit one row per detected violation with exact columns: \`customer_id\`, \`sk_id\`, \`issue_type\`.
Order by \`customer_id\` ascending, \`sk_id\` ascending, \`issue_type\` ascending.`,
    orderMatters: true,
    hint: 'Compute rn, total_rows, and LAG(valid_to) OVER (PARTITION BY customer_id ORDER BY valid_from, sk_id), then UNION ALL the four violation checks.',
    solutionSql: `WITH sequenced AS (
  SELECT
    sk_id,
    customer_id,
    valid_from,
    valid_to,
    ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY valid_from ASC, sk_id ASC) AS rn,
    COUNT(*) OVER (PARTITION BY customer_id) AS total_rows,
    LAG(valid_to) OVER (PARTITION BY customer_id ORDER BY valid_from ASC, sk_id ASC) AS prev_valid_to
  FROM dim_customer_scd
),
issues AS (
  SELECT customer_id, sk_id, 'INVALID_RANGE' AS issue_type
  FROM sequenced
  WHERE valid_to IS NOT NULL AND valid_to <= valid_from

  UNION ALL

  SELECT customer_id, sk_id, 'NON_FINAL_OPEN_END' AS issue_type
  FROM sequenced
  WHERE valid_to IS NULL AND rn < total_rows

  UNION ALL

  SELECT customer_id, sk_id, 'OVERLAP' AS issue_type
  FROM sequenced
  WHERE prev_valid_to IS NOT NULL AND valid_from < prev_valid_to

  UNION ALL

  SELECT customer_id, sk_id, 'GAP' AS issue_type
  FROM sequenced
  WHERE prev_valid_to IS NOT NULL AND valid_from > prev_valid_to
)
SELECT customer_id, sk_id, issue_type
FROM issues
ORDER BY customer_id ASC, sk_id ASC, issue_type ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'dim_customer_scd',
            columns: [
              { name: 'sk_id', type: 'INT' },
              { name: 'customer_id', type: 'INT' },
              { name: 'tier', type: 'VARCHAR' },
              { name: 'valid_from', type: 'DATE' },
              { name: 'valid_to', type: 'DATE' },
            ],
            rows: [
              [1, 101, 'free', '2025-01-01', '2025-02-01'],
              [2, 101, 'pro', '2025-02-01', null],
              [3, 102, 'free', '2025-01-01', '2025-01-15'],
              [4, 102, 'pro', '2025-01-20', null],
              [5, 103, 'free', '2025-01-01', '2025-02-10'],
              [6, 103, 'pro', '2025-02-05', '2025-03-01'],
              [7, 104, 'free', '2025-01-01', null],
              [8, 104, 'pro', '2025-02-01', null],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Multi-Violation',
        tables: [
          {
            name: 'dim_customer_scd',
            columns: [
              { name: 'sk_id', type: 'INT' },
              { name: 'customer_id', type: 'INT' },
              { name: 'tier', type: 'VARCHAR' },
              { name: 'valid_from', type: 'DATE' },
              { name: 'valid_to', type: 'DATE' },
            ],
            rows: [
              [20, 201, 'free', '2025-03-01', '2025-03-01'],
              [21, 202, 'free', '2025-03-01', '2025-03-05'],
              [22, 202, 'pro', '2025-03-10', '2025-03-08'],
              [23, 203, 'free', '2025-03-01', '2025-03-15'],
              [24, 203, 'pro', '2025-03-15', null],
            ],
          },
        ],
      },
    ],
  },

  // 10. Hard 2
  {
    id: 'sql-et3-backfill-daily-snapshots',
    title: 'Backfill Missing Daily Account Balance Snapshots',
    difficulty: 'Hard',
    category: 'Data Cleaning & ETL SQL',
    topic: 'Calendar Spine / Daily Snapshot Backfill',
    description: `Given \`accounts\` (\`account_id\`, \`opened_date\`, \`closed_date\` nullable) and \`balance_events\` (\`event_id\`, \`account_id\`, \`event_date\`, \`ending_balance\`), produce a daily snapshot table spanning every calendar day from \`MIN(event_date)\` to \`MAX(event_date)\` across \`balance_events\`.

Rules:
1. Include \`(account_id, snap_date)\` only when \`snap_date >= opened_date\` and \`(closed_date IS NULL OR snap_date <= closed_date)\`.
2. If an account has multiple events on the same \`event_date\`, take the one with the largest \`event_id\`.
3. For each snapshot day, carry forward the most recent \`ending_balance\` on or before \`snap_date\` (defaulting to \`0.0\` if no event has occurred yet).
4. Round \`balance\` to 2 decimal places (\`ROUND(..., 2)\`).

Return exact columns: \`account_id\`, \`snap_date\`, \`balance\`.
Order by \`account_id\` ascending, \`snap_date\` ascending.`,
    orderMatters: true,
    hint: 'Generate a date spine with GENERATE_SERIES(min_date, max_date, INTERVAL 1 DAY), cross-filter against account open/closed dates, and LOCF with LAST_VALUE(... IGNORE NULLS).',
    solutionSql: `WITH bounds AS (
  SELECT MIN(event_date) AS min_d, MAX(event_date) AS max_d
  FROM balance_events
),
calendar_spine AS (
  SELECT CAST(UNNEST(GENERATE_SERIES(min_d, max_d, INTERVAL 1 DAY)) AS DATE) AS snap_date
  FROM bounds
),
daily_latest_event AS (
  SELECT
    account_id,
    event_date,
    ending_balance,
    ROW_NUMBER() OVER (PARTITION BY account_id, event_date ORDER BY event_id DESC) AS rn
  FROM balance_events
),
dedup_events AS (
  SELECT account_id, event_date, ending_balance
  FROM daily_latest_event
  WHERE rn = 1
),
account_days AS (
  SELECT
    a.account_id,
    c.snap_date,
    e.ending_balance
  FROM accounts a
  CROSS JOIN calendar_spine c
  LEFT JOIN dedup_events e
    ON a.account_id = e.account_id AND c.snap_date = e.event_date
  WHERE c.snap_date >= a.opened_date
    AND (a.closed_date IS NULL OR c.snap_date <= a.closed_date)
)
SELECT
  account_id,
  snap_date,
  ROUND(
    COALESCE(
      LAST_VALUE(ending_balance IGNORE NULLS) OVER (
        PARTITION BY account_id
        ORDER BY snap_date ASC
        ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
      ),
      0.0
    ),
    2
  ) AS balance
FROM account_days
ORDER BY account_id ASC, snap_date ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'accounts',
            columns: [
              { name: 'account_id', type: 'INT' },
              { name: 'opened_date', type: 'DATE' },
              { name: 'closed_date', type: 'DATE' },
            ],
            rows: [
              [1, '2025-03-01', null],
              [2, '2025-03-02', '2025-03-04'],
            ],
          },
          {
            name: 'balance_events',
            columns: [
              { name: 'event_id', type: 'INT' },
              { name: 'account_id', type: 'INT' },
              { name: 'event_date', type: 'DATE' },
              { name: 'ending_balance', type: 'DOUBLE' },
            ],
            rows: [
              [10, 1, '2025-03-01', 100.0],
              [11, 1, '2025-03-01', 150.555],
              [12, 1, '2025-03-04', 200.0],
              [13, 2, '2025-03-03', 75.25],
              [14, 2, '2025-03-04', 0.0],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Leading Zeroes',
        tables: [
          {
            name: 'accounts',
            columns: [
              { name: 'account_id', type: 'INT' },
              { name: 'opened_date', type: 'DATE' },
              { name: 'closed_date', type: 'DATE' },
            ],
            rows: [
              [10, '2025-04-01', null],
              [11, '2025-04-02', '2025-04-02'],
            ],
          },
          {
            name: 'balance_events',
            columns: [
              { name: 'event_id', type: 'INT' },
              { name: 'account_id', type: 'INT' },
              { name: 'event_date', type: 'DATE' },
              { name: 'ending_balance', type: 'DOUBLE' },
            ],
            rows: [
              [20, 10, '2025-04-02', 50.0],
              [21, 10, '2025-04-03', 0.0],
              [22, 11, '2025-04-01', 99.0],
            ],
          },
        ],
      },
    ],
  },

  // ============================================================================
  // CATEGORY 2: Sessionization & Gaps (15 problems: 2 Easy, 7 Medium, 6 Hard)
  // Prefix: sql-sn2-
  // ============================================================================

  // 11. Easy 1
  {
    id: 'sql-sn2-missing-invoice-ranges',
    title: 'Summarize Missing Invoice Number Ranges',
    difficulty: 'Easy',
    category: 'Sessionization & Gaps',
    topic: 'Sequence Gap Ranges',
    description: `Given \`invoices\` (\`invoice_num\`, \`issued_date\`), find every contiguous gap of missing integer \`invoice_num\` values between the minimum and maximum issued numbers.

Note: \`invoices\` may contain duplicate \`invoice_num\` rows.

Return exact columns: \`gap_start\`, \`gap_end\`, \`missing_count\`.
Order by \`gap_start\` ascending.`,
    orderMatters: true,
    hint: 'Select DISTINCT invoice_num, use LEAD(invoice_num) OVER (ORDER BY invoice_num) to get next_num, and keep rows where next_num - invoice_num > 1.',
    solutionSql: `WITH distinct_nums AS (
  SELECT DISTINCT invoice_num
  FROM invoices
),
with_next AS (
  SELECT
    invoice_num,
    LEAD(invoice_num) OVER (ORDER BY invoice_num ASC) AS next_num
  FROM distinct_nums
)
SELECT
  invoice_num + 1 AS gap_start,
  next_num - 1 AS gap_end,
  next_num - invoice_num - 1 AS missing_count
FROM with_next
WHERE next_num - invoice_num > 1
ORDER BY gap_start ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'invoices',
            columns: [
              { name: 'invoice_num', type: 'INT' },
              { name: 'issued_date', type: 'DATE' },
            ],
            rows: [
              [101, '2025-01-01'],
              [102, '2025-01-02'],
              [105, '2025-01-05'],
              [106, '2025-01-06'],
              [108, '2025-01-08'],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Duplicates',
        tables: [
          {
            name: 'invoices',
            columns: [
              { name: 'invoice_num', type: 'INT' },
              { name: 'issued_date', type: 'DATE' },
            ],
            rows: [
              [1, '2025-02-01'],
              [1, '2025-02-01'],
              [2, '2025-02-02'],
              [6, '2025-02-06'],
              [6, '2025-02-06'],
            ],
          },
        ],
      },
    ],
  },

  // 12. Easy 2
  {
    id: 'sql-sn2-event-time-gaps',
    title: 'Flag Idle Gaps Between User Actions',
    difficulty: 'Easy',
    category: 'Sessionization & Gaps',
    topic: 'LAG Timestamp Gap Calculation',
    description: `Given \`user_actions\` (\`action_id\`, \`user_id\`, \`action_ts\` as \`'YYYY-MM-DD HH:MM:SS'\`), order each user's actions by \`CAST(action_ts AS TIMESTAMP) ASC, action_id ASC\`.

Compute the elapsed gap from each action's immediately preceding action for the same user, and return only transitions where the gap is **at least 600 seconds** (10 minutes or more).

Format \`prev_ts\` and \`curr_ts\` as \`'YYYY-MM-DD HH:MM:SS'\` and compute \`gap_minutes\` as \`ROUND(gap_seconds / 60.0, 2)\`.

Return exact columns: \`user_id\`, \`action_id\`, \`prev_ts\`, \`curr_ts\`, \`gap_minutes\`.
Order by \`user_id\` ascending, \`curr_ts\` ascending, \`action_id\` ascending.`,
    orderMatters: true,
    hint: "Use LAG(CAST(action_ts AS TIMESTAMP)) OVER (PARTITION BY user_id ORDER BY CAST(action_ts AS TIMESTAMP), action_id) and DATE_DIFF('second', prev_ts, curr_ts) >= 600.",
    solutionSql: `WITH lagged AS (
  SELECT
    user_id,
    action_id,
    CAST(action_ts AS TIMESTAMP) AS curr_ts,
    LAG(CAST(action_ts AS TIMESTAMP)) OVER (
      PARTITION BY user_id
      ORDER BY CAST(action_ts AS TIMESTAMP) ASC, action_id ASC
    ) AS prev_ts
  FROM user_actions
)
SELECT
  user_id,
  action_id,
  STRFTIME(prev_ts, '%Y-%m-%d %H:%M:%S') AS prev_ts,
  STRFTIME(curr_ts, '%Y-%m-%d %H:%M:%S') AS curr_ts,
  ROUND(DATE_DIFF('second', prev_ts, curr_ts) / 60.0, 2) AS gap_minutes
FROM lagged
WHERE prev_ts IS NOT NULL
  AND DATE_DIFF('second', prev_ts, curr_ts) >= 600
ORDER BY user_id ASC, curr_ts ASC, action_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'user_actions',
            columns: [
              { name: 'action_id', type: 'INT' },
              { name: 'user_id', type: 'INT' },
              { name: 'action_ts', type: 'VARCHAR' },
            ],
            rows: [
              [1, 10, '2025-03-01 09:00:00'],
              [2, 10, '2025-03-01 09:05:00'],
              [3, 10, '2025-03-01 09:15:30'],
              [4, 20, '2025-03-01 10:00:00'],
              [5, 20, '2025-03-01 10:10:00'],
              [6, 30, '2025-03-01 11:00:00'],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Boundaries',
        tables: [
          {
            name: 'user_actions',
            columns: [
              { name: 'action_id', type: 'INT' },
              { name: 'user_id', type: 'INT' },
              { name: 'action_ts', type: 'VARCHAR' },
            ],
            rows: [
              [10, 1, '2025-03-02 08:00:00'],
              [11, 1, '2025-03-02 08:09:59'],
              [12, 1, '2025-03-02 08:19:59'],
              [13, 1, '2025-03-02 08:19:59'],
              [14, 2, '2025-03-02 12:00:00'],
            ],
          },
        ],
      },
    ],
  },

  // 13. Medium 1
  {
    id: 'sql-sn2-clickstream-timeout-split',
    title: 'Clickstream Sessions With Campaign Reset & 30-Min Timeout',
    difficulty: 'Medium',
    category: 'Sessionization & Gaps',
    topic: 'Multi-Condition Sessionization',
    description: `Given \`clicks\` (\`click_id\`, \`user_id\`, \`click_ts\` as \`'YYYY-MM-DD HH:MM:SS'\`, \`utm_source\`), order each user's clicks by \`CAST(click_ts AS TIMESTAMP) ASC, click_id ASC\`.

A new session begins whenever ANY of the following holds:
1. It is the user's first click.
2. More than \`1800\` seconds have elapsed since the previous click (an exact \`1800\`-second gap stays in the same session).
3. \`utm_source\` changed compared to the previous click (\`COALESCE(utm_source, '') <> COALESCE(prev_utm_source, '')\`).

Assign sequential \`session_num\` (\`1, 2, ...\`) per user and return exact columns:
\`user_id\`, \`session_num\`, \`utm_source\`, \`session_start\`, \`session_end\`, \`click_count\`, \`duration_seconds\`.
Order by \`user_id\` ascending, \`session_num\` ascending.`,
    orderMatters: true,
    hint: 'Use LAG() for both previous timestamp and previous utm_source, flag boundary transitions with 1/0, and compute a cumulative SUM() for session_num.',
    solutionSql: `WITH ordered AS (
  SELECT
    click_id,
    user_id,
    utm_source,
    CAST(click_ts AS TIMESTAMP) AS ts,
    LAG(CAST(click_ts AS TIMESTAMP)) OVER (
      PARTITION BY user_id ORDER BY CAST(click_ts AS TIMESTAMP) ASC, click_id ASC
    ) AS prev_ts,
    LAG(utm_source) OVER (
      PARTITION BY user_id ORDER BY CAST(click_ts AS TIMESTAMP) ASC, click_id ASC
    ) AS prev_utm
  FROM clicks
),
flagged AS (
  SELECT
    click_id,
    user_id,
    utm_source,
    ts,
    CASE
      WHEN prev_ts IS NULL
        OR DATE_DIFF('second', prev_ts, ts) > 1800
        OR COALESCE(utm_source, '') <> COALESCE(prev_utm, '')
      THEN 1 ELSE 0
    END AS is_new
  FROM ordered
),
sessionized AS (
  SELECT
    user_id,
    utm_source,
    ts,
    CAST(SUM(is_new) OVER (
      PARTITION BY user_id
      ORDER BY ts ASC, click_id ASC
      ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
    ) AS INT) AS session_num
  FROM flagged
)
SELECT
  user_id,
  session_num,
  MAX(utm_source) AS utm_source,
  STRFTIME(MIN(ts), '%Y-%m-%d %H:%M:%S') AS session_start,
  STRFTIME(MAX(ts), '%Y-%m-%d %H:%M:%S') AS session_end,
  COUNT(*) AS click_count,
  DATE_DIFF('second', MIN(ts), MAX(ts)) AS duration_seconds
FROM sessionized
GROUP BY user_id, session_num
ORDER BY user_id ASC, session_num ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'clicks',
            columns: [
              { name: 'click_id', type: 'INT' },
              { name: 'user_id', type: 'INT' },
              { name: 'click_ts', type: 'VARCHAR' },
              { name: 'utm_source', type: 'VARCHAR' },
            ],
            rows: [
              [1, 101, '2025-03-01 09:00:00', 'google'],
              [2, 101, '2025-03-01 09:10:00', 'google'],
              [3, 101, '2025-03-01 09:12:00', 'newsletter'],
              [4, 101, '2025-03-01 09:42:01', 'newsletter'],
              [5, 102, '2025-03-01 11:00:00', 'social'],
              [6, 102, '2025-03-01 11:30:00', 'social'],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Null UTM',
        tables: [
          {
            name: 'clicks',
            columns: [
              { name: 'click_id', type: 'INT' },
              { name: 'user_id', type: 'INT' },
              { name: 'click_ts', type: 'VARCHAR' },
              { name: 'utm_source', type: 'VARCHAR' },
            ],
            rows: [
              [10, 1, '2025-03-02 08:00:00', null],
              [11, 1, '2025-03-02 08:15:00', null],
              [12, 1, '2025-03-02 08:20:00', 'ads'],
              [13, 2, '2025-03-02 14:00:00', 'direct'],
            ],
          },
        ],
      },
    ],
  },

  // 14. Medium 2
  {
    id: 'sql-sn2-consecutive-active-day-streaks',
    title: 'Longest Consecutive Active Day Streak per Member',
    difficulty: 'Medium',
    category: 'Sessionization & Gaps',
    topic: 'Date Island Streak (ROW_NUMBER Subtract)',
    description: `Given \`member_activity\` (\`activity_id\`, \`member_id\`, \`activity_ts\` as \`'YYYY-MM-DD HH:MM:SS'\`, \`points\`), collapse multiple activities on the same calendar day into distinct \`(member_id, active_date)\` pairs.

For each member, find their **longest consecutive daily streak** (if tied on length, choose the earliest \`streak_start\`), along with their \`total_active_days\`.

Return exact columns: \`member_id\`, \`longest_streak_days\`, \`streak_start\`, \`streak_end\`, \`total_active_days\`.
Order by \`longest_streak_days\` descending, \`member_id\` ascending.`,
    orderMatters: true,
    hint: 'Deduplicate to (member_id, CAST(CAST(activity_ts AS TIMESTAMP) AS DATE)), group consecutive dates using active_date - CAST(ROW_NUMBER() OVER (...) AS INT), and rank streaks per member.',
    solutionSql: `WITH daily AS (
  SELECT DISTINCT
    member_id,
    CAST(CAST(activity_ts AS TIMESTAMP) AS DATE) AS active_date
  FROM member_activity
),
islands AS (
  SELECT
    member_id,
    active_date,
    active_date - CAST(ROW_NUMBER() OVER (PARTITION BY member_id ORDER BY active_date ASC) AS INT) AS grp,
    COUNT(*) OVER (PARTITION BY member_id) AS total_active_days
  FROM daily
),
streaks AS (
  SELECT
    member_id,
    COUNT(*) AS streak_days,
    MIN(active_date) AS streak_start,
    MAX(active_date) AS streak_end,
    MAX(total_active_days) AS total_active_days
  FROM islands
  GROUP BY member_id, grp
),
ranked AS (
  SELECT
    member_id,
    streak_days AS longest_streak_days,
    streak_start,
    streak_end,
    total_active_days,
    ROW_NUMBER() OVER (PARTITION BY member_id ORDER BY streak_days DESC, streak_start ASC) AS rn
  FROM streaks
)
SELECT
  member_id,
  longest_streak_days,
  streak_start,
  streak_end,
  total_active_days
FROM ranked
WHERE rn = 1
ORDER BY longest_streak_days DESC, member_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'member_activity',
            columns: [
              { name: 'activity_id', type: 'INT' },
              { name: 'member_id', type: 'INT' },
              { name: 'activity_ts', type: 'VARCHAR' },
              { name: 'points', type: 'INT' },
            ],
            rows: [
              [1, 10, '2025-03-01 08:00:00', 10],
              [2, 10, '2025-03-01 20:00:00', 15],
              [3, 10, '2025-03-02 09:00:00', 10],
              [4, 10, '2025-03-03 11:00:00', 20],
              [5, 10, '2025-03-05 10:00:00', 10],
              [6, 20, '2025-03-01 09:00:00', 10],
              [7, 20, '2025-03-02 09:00:00', 10],
              [8, 30, '2025-03-04 12:00:00', 5],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Streak Ties',
        tables: [
          {
            name: 'member_activity',
            columns: [
              { name: 'activity_id', type: 'INT' },
              { name: 'member_id', type: 'INT' },
              { name: 'activity_ts', type: 'VARCHAR' },
              { name: 'points', type: 'INT' },
            ],
            rows: [
              [10, 1, '2025-03-01 10:00:00', 5],
              [11, 1, '2025-03-02 10:00:00', 5],
              [12, 1, '2025-03-05 10:00:00', 5],
              [13, 1, '2025-03-06 10:00:00', 5],
              [14, 2, '2025-03-10 00:00:00', 5],
              [15, 2, '2025-03-10 23:59:59', 5],
            ],
          },
        ],
      },
    ],
  },

  // 15. Medium 3
  {
    id: 'sql-sn2-overlapping-room-bookings',
    title: 'Detect Conflicting Meeting Room Bookings',
    difficulty: 'Medium',
    category: 'Sessionization & Gaps',
    topic: 'Interval Overlap Self-Join',
    description: `Given \`room_bookings\` (\`booking_id\`, \`room_name\`, \`organizer\`, \`start_ts\`, \`end_ts\`), each booking occupies the half-open interval \`[start_ts, end_ts)\`.

Find every pair of bookings in the same \`room_name\` that overlap (back-to-back bookings where one ends at the exact instant another starts do **not** conflict). Return each conflicting pair once with \`booking_id_1 < booking_id_2\`, along with \`overlap_minutes\` (\`ROUND(..., 2)\`).

Return exact columns: \`room_name\`, \`booking_id_1\`, \`booking_id_2\`, \`overlap_minutes\`.
Order by \`room_name\` ascending, \`booking_id_1\` ascending, \`booking_id_2\` ascending.`,
    orderMatters: true,
    hint: "Self-join room_bookings on a.room_name = b.room_name AND a.booking_id < b.booking_id AND a_start < b_end AND a_end > b_start, then compute GREATEST/LEAST overlap.",
    solutionSql: `WITH typed AS (
  SELECT
    booking_id,
    room_name,
    CAST(start_ts AS TIMESTAMP) AS s,
    CAST(end_ts AS TIMESTAMP) AS e
  FROM room_bookings
)
SELECT
  a.room_name,
  a.booking_id AS booking_id_1,
  b.booking_id AS booking_id_2,
  ROUND(DATE_DIFF('second', GREATEST(a.s, b.s), LEAST(a.e, b.e)) / 60.0, 2) AS overlap_minutes
FROM typed a
INNER JOIN typed b
  ON a.room_name = b.room_name
 AND a.booking_id < b.booking_id
 AND a.s < b.e
 AND a.e > b.s
ORDER BY a.room_name ASC, booking_id_1 ASC, booking_id_2 ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'room_bookings',
            columns: [
              { name: 'booking_id', type: 'INT' },
              { name: 'room_name', type: 'VARCHAR' },
              { name: 'organizer', type: 'VARCHAR' },
              { name: 'start_ts', type: 'VARCHAR' },
              { name: 'end_ts', type: 'VARCHAR' },
            ],
            rows: [
              [1, 'Orion', 'Maya', '2025-03-01 09:00:00', '2025-03-01 10:00:00'],
              [2, 'Orion', 'Liam', '2025-03-01 09:45:00', '2025-03-01 10:30:00'],
              [3, 'Orion', 'Noah', '2025-03-01 10:30:00', '2025-03-01 11:00:00'],
              [4, 'Vega', 'Aria', '2025-03-01 09:00:00', '2025-03-01 10:00:00'],
              [5, 'Vega', 'Ben', '2025-03-01 09:30:00', '2025-03-01 09:50:00'],
              [6, 'Vega', 'Cara', '2025-03-01 09:40:00', '2025-03-01 10:15:00'],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Sub-Minute Overlap',
        tables: [
          {
            name: 'room_bookings',
            columns: [
              { name: 'booking_id', type: 'INT' },
              { name: 'room_name', type: 'VARCHAR' },
              { name: 'organizer', type: 'VARCHAR' },
              { name: 'start_ts', type: 'VARCHAR' },
              { name: 'end_ts', type: 'VARCHAR' },
            ],
            rows: [
              [10, 'Atlas', 'Dan', '2025-03-02 12:00:00', '2025-03-02 13:00:00'],
              [11, 'Atlas', 'Eve', '2025-03-02 13:00:00', '2025-03-02 14:00:00'],
              [12, 'Atlas', 'Fay', '2025-03-02 12:59:30', '2025-03-02 13:00:30'],
            ],
          },
        ],
      },
    ],
  },

  // 16. Medium 4
  {
    id: 'sql-sn2-active-after-churn-reactivation',
    title: 'Identify Churned-Then-Reactivated Users',
    difficulty: 'Medium',
    category: 'Sessionization & Gaps',
    topic: 'Gap-Based Churn & Reactivation',
    description: `Given \`user_logins\` (\`login_id\`, \`user_id\`, \`login_date\`), collapse multiple logins on the same \`login_date\` per user.

A user is considered **churned** if they go **strictly more than 30 days** without logging in (an exact 30-day gap does not count as churn). Whenever they log in again after such a gap, record a reactivation event.

Return exact columns: \`user_id\`, \`last_active_before_churn\`, \`reactivated_date\`, \`days_dormant\`.
Order by \`user_id\` ascending, \`reactivated_date\` ascending.`,
    orderMatters: true,
    hint: "Deduplicate (user_id, login_date), apply LAG(login_date) OVER (PARTITION BY user_id ORDER BY login_date), and keep rows with DATE_DIFF('day', prev_date, login_date) > 30.",
    solutionSql: `WITH distinct_days AS (
  SELECT DISTINCT user_id, login_date
  FROM user_logins
),
with_prev AS (
  SELECT
    user_id,
    login_date,
    LAG(login_date) OVER (PARTITION BY user_id ORDER BY login_date ASC) AS prev_login_date
  FROM distinct_days
)
SELECT
  user_id,
  prev_login_date AS last_active_before_churn,
  login_date AS reactivated_date,
  DATE_DIFF('day', prev_login_date, login_date) AS days_dormant
FROM with_prev
WHERE prev_login_date IS NOT NULL
  AND DATE_DIFF('day', prev_login_date, login_date) > 30
ORDER BY user_id ASC, reactivated_date ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'user_logins',
            columns: [
              { name: 'login_id', type: 'INT' },
              { name: 'user_id', type: 'INT' },
              { name: 'login_date', type: 'DATE' },
            ],
            rows: [
              [1, 101, '2025-01-01'],
              [2, 101, '2025-01-15'],
              [3, 101, '2025-02-20'],
              [4, 102, '2025-01-01'],
              [5, 102, '2025-01-31'],
              [6, 103, '2025-01-05'],
              [7, 103, '2025-03-10'],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Multi-Reactivation',
        tables: [
          {
            name: 'user_logins',
            columns: [
              { name: 'login_id', type: 'INT' },
              { name: 'user_id', type: 'INT' },
              { name: 'login_date', type: 'DATE' },
            ],
            rows: [
              [10, 1, '2025-01-01'],
              [11, 1, '2025-02-01'],
              [12, 1, '2025-02-01'],
              [13, 1, '2025-03-05'],
              [14, 2, '2025-01-01'],
              [15, 2, '2025-01-31'],
            ],
          },
        ],
      },
    ],
  },

  // 17. Medium 5
  {
    id: 'sql-sn2-sla-breach-first-response',
    title: 'Support Ticket First-Response SLA Breaches',
    difficulty: 'Medium',
    category: 'Sessionization & Gaps',
    topic: 'Event Pairing & SLA Gap',
    description: `Given \`ticket_events\` (\`event_id\`, \`ticket_id\`, \`priority\`, \`actor_role\`, \`event_ts\` as \`'YYYY-MM-DD HH:MM:SS'\`), measure the first-response time for each ticket from its earliest \`'customer'\` event to its earliest \`'agent'\` event at or after creation.

- SLA targets: \`'P1'\` = \`15\` min, \`'P2'\` = \`60\` min, \`'P3'\` = \`240\` min.
- If a ticket has no \`'agent'\` reply yet, evaluate its elapsed wait time up to the audit cutoff \`'2025-03-10 18:00:00'\` and set \`has_agent_reply = FALSE\`.
- Return only tickets whose \`elapsed_minutes\` (\`ROUND(..., 2)\`) is **strictly greater than** \`sla_minutes\`.

Return exact columns: \`ticket_id\`, \`priority\`, \`has_agent_reply\`, \`elapsed_minutes\`, \`sla_minutes\`.
Order by \`elapsed_minutes\` descending, \`ticket_id\` ascending.`,
    orderMatters: true,
    hint: "Compute created_ts per ticket first, then MIN(ts) for agent events >= created_ts, COALESCE missing replies to '2025-03-10 18:00:00', and filter elapsed_minutes > sla_minutes.",
    solutionSql: `WITH created AS (
  SELECT
    ticket_id,
    MAX(priority) AS priority,
    MIN(CAST(event_ts AS TIMESTAMP)) AS created_ts
  FROM ticket_events
  WHERE actor_role = 'customer'
  GROUP BY ticket_id
),
replies AS (
  SELECT
    c.ticket_id,
    c.priority,
    c.created_ts,
    MIN(CAST(e.event_ts AS TIMESTAMP)) AS first_reply_ts
  FROM created c
  LEFT JOIN ticket_events e
    ON c.ticket_id = e.ticket_id
   AND e.actor_role = 'agent'
   AND CAST(e.event_ts AS TIMESTAMP) >= c.created_ts
  GROUP BY c.ticket_id, c.priority, c.created_ts
),
scored AS (
  SELECT
    ticket_id,
    priority,
    (first_reply_ts IS NOT NULL) AS has_agent_reply,
    ROUND(
      DATE_DIFF(
        'second',
        created_ts,
        COALESCE(first_reply_ts, CAST('2025-03-10 18:00:00' AS TIMESTAMP))
      ) / 60.0,
      2
    ) AS elapsed_minutes,
    CASE priority WHEN 'P1' THEN 15 WHEN 'P2' THEN 60 ELSE 240 END AS sla_minutes
  FROM replies
)
SELECT ticket_id, priority, has_agent_reply, elapsed_minutes, sla_minutes
FROM scored
WHERE elapsed_minutes > sla_minutes
ORDER BY elapsed_minutes DESC, ticket_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'ticket_events',
            columns: [
              { name: 'event_id', type: 'INT' },
              { name: 'ticket_id', type: 'INT' },
              { name: 'priority', type: 'VARCHAR' },
              { name: 'actor_role', type: 'VARCHAR' },
              { name: 'event_ts', type: 'VARCHAR' },
            ],
            rows: [
              [1, 101, 'P1', 'customer', '2025-03-10 10:00:00'],
              [2, 101, 'P1', 'agent', '2025-03-10 10:15:00'],
              [3, 102, 'P1', 'customer', '2025-03-10 11:00:00'],
              [4, 102, 'P1', 'agent', '2025-03-10 11:18:30'],
              [5, 103, 'P2', 'customer', '2025-03-10 16:30:00'],
              [6, 104, 'P3', 'customer', '2025-03-10 09:00:00'],
              [7, 104, 'P3', 'agent', '2025-03-10 13:30:00'],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Exact SLA',
        tables: [
          {
            name: 'ticket_events',
            columns: [
              { name: 'event_id', type: 'INT' },
              { name: 'ticket_id', type: 'INT' },
              { name: 'priority', type: 'VARCHAR' },
              { name: 'actor_role', type: 'VARCHAR' },
              { name: 'event_ts', type: 'VARCHAR' },
            ],
            rows: [
              [10, 201, 'P1', 'customer', '2025-03-10 17:45:00'],
              [11, 202, 'P1', 'customer', '2025-03-10 12:00:00'],
              [12, 202, 'P1', 'agent', '2025-03-10 12:15:01'],
              [13, 202, 'P1', 'agent', '2025-03-10 12:40:00'],
              [14, 203, 'P2', 'customer', '2025-03-10 17:00:00'],
            ],
          },
        ],
      },
    ],
  },

  // 18. Medium 6
  {
    id: 'sql-sn2-bounce-vs-engaged-sessions',
    title: 'Session Bounce Rate and Average Engaged Duration by Channel',
    difficulty: 'Medium',
    category: 'Sessionization & Gaps',
    topic: 'Sessionization + Funnel Aggregation',
    description: `Given \`web_events\` (\`event_id\`, \`user_id\`, \`channel\`, \`event_ts\` as \`'YYYY-MM-DD HH:MM:SS'\`), group each user's events (ordered by \`CAST(event_ts AS TIMESTAMP) ASC, event_id ASC\`) into sessions using a **30-minute (\`> 1800\` seconds)** inactivity timeout.

- Attribute each session to the \`channel\` of its **first** event.
- A session is **bounced** if it contains only \`1\` event, and **engaged** if it contains \`2+\` events.
- For each channel, compute \`total_sessions\`, \`bounced_sessions\`, \`bounce_rate_pct\` (\`ROUND(100.0 * bounced / total, 2)\`), and \`avg_engaged_duration_min\` (\`ROUND(COALESCE(AVG(...), 0.0), 2)\` over engaged sessions only).

Return exact columns: \`channel\`, \`total_sessions\`, \`bounced_sessions\`, \`bounce_rate_pct\`, \`avg_engaged_duration_min\`.
Order by \`total_sessions\` descending, \`channel\` ascending.`,
    orderMatters: true,
    hint: 'Sessionize with LAG + cumulative SUM, use FIRST_VALUE(channel) per session for attribution, then aggregate bounce rate and engaged-only AVG duration.',
    solutionSql: `WITH ordered AS (
  SELECT
    event_id,
    user_id,
    channel,
    CAST(event_ts AS TIMESTAMP) AS ts,
    LAG(CAST(event_ts AS TIMESTAMP)) OVER (
      PARTITION BY user_id ORDER BY CAST(event_ts AS TIMESTAMP) ASC, event_id ASC
    ) AS prev_ts
  FROM web_events
),
sessionized AS (
  SELECT
    event_id,
    user_id,
    channel,
    ts,
    CAST(SUM(CASE WHEN prev_ts IS NULL OR DATE_DIFF('second', prev_ts, ts) > 1800 THEN 1 ELSE 0 END) OVER (
      PARTITION BY user_id
      ORDER BY ts ASC, event_id ASC
      ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
    ) AS INT) AS session_num
  FROM ordered
),
with_entry AS (
  SELECT
    user_id,
    session_num,
    ts,
    FIRST_VALUE(channel) OVER (
      PARTITION BY user_id, session_num
      ORDER BY ts ASC, event_id ASC
    ) AS entry_channel
  FROM sessionized
),
sessions AS (
  SELECT
    user_id,
    session_num,
    MAX(entry_channel) AS channel,
    COUNT(*) AS event_count,
    DATE_DIFF('second', MIN(ts), MAX(ts)) / 60.0 AS duration_min
  FROM with_entry
  GROUP BY user_id, session_num
)
SELECT
  channel,
  COUNT(*) AS total_sessions,
  COUNT(*) FILTER (WHERE event_count = 1) AS bounced_sessions,
  ROUND(100.0 * COUNT(*) FILTER (WHERE event_count = 1) / COUNT(*), 2) AS bounce_rate_pct,
  ROUND(COALESCE(AVG(CASE WHEN event_count > 1 THEN duration_min END), 0.0), 2) AS avg_engaged_duration_min
FROM sessions
GROUP BY channel
ORDER BY total_sessions DESC, channel ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'web_events',
            columns: [
              { name: 'event_id', type: 'INT' },
              { name: 'user_id', type: 'INT' },
              { name: 'channel', type: 'VARCHAR' },
              { name: 'event_ts', type: 'VARCHAR' },
            ],
            rows: [
              [1, 10, 'organic', '2025-03-01 09:00:00'],
              [2, 10, 'organic', '2025-03-01 09:06:00'],
              [3, 10, 'organic', '2025-03-01 10:00:00'],
              [4, 20, 'paid', '2025-03-01 11:00:00'],
              [5, 30, 'paid', '2025-03-01 12:00:00'],
              [6, 30, 'direct', '2025-03-01 12:10:00'],
              [7, 40, 'email', '2025-03-01 13:00:00'],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & All-Bounced',
        tables: [
          {
            name: 'web_events',
            columns: [
              { name: 'event_id', type: 'INT' },
              { name: 'user_id', type: 'INT' },
              { name: 'channel', type: 'VARCHAR' },
              { name: 'event_ts', type: 'VARCHAR' },
            ],
            rows: [
              [10, 1, 'referral', '2025-03-02 08:00:00'],
              [11, 2, 'referral', '2025-03-02 09:00:00'],
              [12, 3, 'social', '2025-03-02 10:00:00'],
              [13, 3, 'social', '2025-03-02 10:30:00'],
            ],
          },
        ],
      },
    ],
  },

  // 19. Medium 7
  {
    id: 'sql-sn2-subscription-pause-gaps',
    title: 'Compute Net Active Days vs Paused Gaps per Subscriber',
    difficulty: 'Medium',
    category: 'Sessionization & Gaps',
    topic: 'Period Gap & Tenure Aggregation',
    description: `Given \`subscription_periods\` (\`period_id\`, \`subscriber_id\`, \`start_date\`, \`end_date\`) containing non-overlapping, inclusive active date spans \`[start_date, end_date]\` for each subscriber:

- \`period_count\`: number of active periods
- \`active_days\`: total inclusive active days across all periods (\`end_date - start_date + 1\`)
- \`total_gap_days\`: sum of unsubscribed gap days strictly between consecutive periods (\`0\` for back-to-back periods)
- \`max_single_gap_days\`: longest single pause gap between consecutive periods (\`0\` if no gaps)

Return exact columns: \`subscriber_id\`, \`period_count\`, \`active_days\`, \`total_gap_days\`, \`max_single_gap_days\`.
Order by \`subscriber_id\` ascending.`,
    orderMatters: true,
    hint: "Use LAG(end_date) OVER (PARTITION BY subscriber_id ORDER BY start_date, period_id) and compute GREATEST(0, DATE_DIFF('day', prev_end, start_date) - 1).",
    solutionSql: `WITH with_prev AS (
  SELECT
    subscriber_id,
    start_date,
    end_date,
    DATE_DIFF('day', start_date, end_date) + 1 AS span_days,
    LAG(end_date) OVER (
      PARTITION BY subscriber_id ORDER BY start_date ASC, period_id ASC
    ) AS prev_end_date
  FROM subscription_periods
),
with_gaps AS (
  SELECT
    subscriber_id,
    span_days,
    CASE
      WHEN prev_end_date IS NULL THEN 0
      ELSE GREATEST(0, DATE_DIFF('day', prev_end_date, start_date) - 1)
    END AS gap_days
  FROM with_prev
)
SELECT
  subscriber_id,
  COUNT(*) AS period_count,
  SUM(span_days) AS active_days,
  SUM(gap_days) AS total_gap_days,
  MAX(gap_days) AS max_single_gap_days
FROM with_gaps
GROUP BY subscriber_id
ORDER BY subscriber_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'subscription_periods',
            columns: [
              { name: 'period_id', type: 'INT' },
              { name: 'subscriber_id', type: 'INT' },
              { name: 'start_date', type: 'DATE' },
              { name: 'end_date', type: 'DATE' },
            ],
            rows: [
              [1, 101, '2025-01-01', '2025-01-10'],
              [2, 101, '2025-01-15', '2025-01-20'],
              [3, 101, '2025-01-30', '2025-02-02'],
              [4, 102, '2025-01-01', '2025-01-31'],
              [5, 102, '2025-02-01', '2025-02-10'],
              [6, 103, '2025-02-05', '2025-02-05'],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Single-Day Gaps',
        tables: [
          {
            name: 'subscription_periods',
            columns: [
              { name: 'period_id', type: 'INT' },
              { name: 'subscriber_id', type: 'INT' },
              { name: 'start_date', type: 'DATE' },
              { name: 'end_date', type: 'DATE' },
            ],
            rows: [
              [10, 201, '2025-03-01', '2025-03-01'],
              [11, 201, '2025-03-03', '2025-03-03'],
              [12, 201, '2025-03-04', '2025-03-05'],
              [13, 202, '2025-03-01', '2025-03-10'],
            ],
          },
        ],
      },
    ],
  },

  // 20. Hard 1
  {
    id: 'sql-sn2-max-concurrent-jobs-per-cluster',
    title: 'Peak Concurrent Running Jobs per Compute Cluster',
    difficulty: 'Hard',
    category: 'Sessionization & Gaps',
    topic: 'Sweep-Line Concurrency per Group',
    description: `Given \`cluster_jobs\` (\`job_id\`, \`cluster_id\`, \`started_at\`, \`finished_at\` as \`'YYYY-MM-DD HH:MM:SS'\`), each job runs over the half-open interval \`[started_at, finished_at)\`.

Because intervals are half-open, if one job finishes at timestamp \`T\` and another starts at \`T\`, they are **not** concurrent at \`T\`.

For each \`cluster_id\`, find \`peak_concurrent_jobs\` and \`peak_reached_at\` (the earliest timestamp formatted \`'YYYY-MM-DD HH:MM:SS'\` at which that peak concurrency was first reached).

Return exact columns: \`cluster_id\`, \`peak_concurrent_jobs\`, \`peak_reached_at\`.
Order by \`cluster_id\` ascending.`,
    orderMatters: true,
    hint: 'Emit +1 at started_at and -1 at finished_at, SUM(delta) per (cluster_id, ts) first so boundary handoffs cancel, then take a running SUM() and pick the earliest maximum.',
    solutionSql: `WITH raw_events AS (
  SELECT cluster_id, CAST(started_at AS TIMESTAMP) AS ts, 1 AS delta
  FROM cluster_jobs
  WHERE CAST(started_at AS TIMESTAMP) < CAST(finished_at AS TIMESTAMP)
  UNION ALL
  SELECT cluster_id, CAST(finished_at AS TIMESTAMP) AS ts, -1 AS delta
  FROM cluster_jobs
  WHERE CAST(started_at AS TIMESTAMP) < CAST(finished_at AS TIMESTAMP)
),
net_events AS (
  SELECT cluster_id, ts, SUM(delta) AS net_delta
  FROM raw_events
  GROUP BY cluster_id, ts
),
running AS (
  SELECT
    cluster_id,
    ts,
    SUM(net_delta) OVER (
      PARTITION BY cluster_id
      ORDER BY ts ASC
      ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
    ) AS concurrent_jobs
  FROM net_events
),
ranked AS (
  SELECT
    cluster_id,
    CAST(concurrent_jobs AS INT) AS peak_concurrent_jobs,
    STRFTIME(ts, '%Y-%m-%d %H:%M:%S') AS peak_reached_at,
    ROW_NUMBER() OVER (PARTITION BY cluster_id ORDER BY concurrent_jobs DESC, ts ASC) AS rn
  FROM running
)
SELECT cluster_id, peak_concurrent_jobs, peak_reached_at
FROM ranked
WHERE rn = 1
ORDER BY cluster_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'cluster_jobs',
            columns: [
              { name: 'job_id', type: 'INT' },
              { name: 'cluster_id', type: 'VARCHAR' },
              { name: 'started_at', type: 'VARCHAR' },
              { name: 'finished_at', type: 'VARCHAR' },
            ],
            rows: [
              [1, 'alpha', '2025-03-01 10:00:00', '2025-03-01 10:15:00'],
              [2, 'alpha', '2025-03-01 10:05:00', '2025-03-01 10:20:00'],
              [3, 'alpha', '2025-03-01 10:10:00', '2025-03-01 10:15:00'],
              [4, 'alpha', '2025-03-01 10:15:00', '2025-03-01 10:25:00'],
              [5, 'beta', '2025-03-01 11:00:00', '2025-03-01 11:10:00'],
              [6, 'beta', '2025-03-01 11:10:00', '2025-03-01 11:20:00'],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Tied Peaks',
        tables: [
          {
            name: 'cluster_jobs',
            columns: [
              { name: 'job_id', type: 'INT' },
              { name: 'cluster_id', type: 'VARCHAR' },
              { name: 'started_at', type: 'VARCHAR' },
              { name: 'finished_at', type: 'VARCHAR' },
            ],
            rows: [
              [10, 'gpu-1', '2025-03-02 08:00:00', '2025-03-02 08:10:00'],
              [11, 'gpu-1', '2025-03-02 08:05:00', '2025-03-02 08:08:00'],
              [12, 'gpu-1', '2025-03-02 08:08:00', '2025-03-02 08:12:00'],
              [13, 'gpu-2', '2025-03-02 09:00:00', '2025-03-02 09:05:00'],
            ],
          },
        ],
      },
    ],
  },

  // 21. Hard 2
  {
    id: 'sql-sn2-concurrent-user-capacity-breaches',
    title: 'Find All Time Windows Exceeding Seat License Cap',
    difficulty: 'Hard',
    category: 'Sessionization & Gaps',
    topic: 'Sweep-Line Intervals / Threshold Exceedance',
    description: `Using \`user_sessions\` (\`session_id\`, \`org_id\`, \`login_ts\`, \`logout_ts\`) with half-open intervals \`[login_ts, logout_ts)\` and \`org_limits\` (\`org_id\`, \`seat_limit\`), identify every elementary time window \`[window_start, window_end)\` where the number of simultaneously active sessions strictly exceeds \`seat_limit\`.

Format \`window_start\` and \`window_end\` as \`'YYYY-MM-DD HH:MM:SS'\`, and compute \`excess_seats = active_seats - seat_limit\`.

Return exact columns: \`org_id\`, \`window_start\`, \`window_end\`, \`active_seats\`, \`seat_limit\`, \`excess_seats\`.
Order by \`org_id\` ascending, \`window_start\` ascending.`,
    orderMatters: true,
    hint: 'Aggregate +1/-1 deltas per (org_id, ts), compute running active_seats and LEAD(ts) AS window_end, then filter active_seats > seat_limit.',
    solutionSql: `WITH raw_events AS (
  SELECT org_id, CAST(login_ts AS TIMESTAMP) AS ts, 1 AS delta
  FROM user_sessions
  WHERE CAST(login_ts AS TIMESTAMP) < CAST(logout_ts AS TIMESTAMP)
  UNION ALL
  SELECT org_id, CAST(logout_ts AS TIMESTAMP) AS ts, -1 AS delta
  FROM user_sessions
  WHERE CAST(login_ts AS TIMESTAMP) < CAST(logout_ts AS TIMESTAMP)
),
net_events AS (
  SELECT org_id, ts, SUM(delta) AS net_delta
  FROM raw_events
  GROUP BY org_id, ts
),
segments AS (
  SELECT
    org_id,
    ts AS window_start_ts,
    LEAD(ts) OVER (PARTITION BY org_id ORDER BY ts ASC) AS window_end_ts,
    CAST(SUM(net_delta) OVER (
      PARTITION BY org_id
      ORDER BY ts ASC
      ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
    ) AS INT) AS active_seats
  FROM net_events
)
SELECT
  s.org_id,
  STRFTIME(s.window_start_ts, '%Y-%m-%d %H:%M:%S') AS window_start,
  STRFTIME(s.window_end_ts, '%Y-%m-%d %H:%M:%S') AS window_end,
  s.active_seats,
  l.seat_limit,
  s.active_seats - l.seat_limit AS excess_seats
FROM segments s
INNER JOIN org_limits l ON s.org_id = l.org_id
WHERE s.window_end_ts IS NOT NULL
  AND s.active_seats > l.seat_limit
ORDER BY s.org_id ASC, window_start ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'org_limits',
            columns: [
              { name: 'org_id', type: 'INT' },
              { name: 'seat_limit', type: 'INT' },
            ],
            rows: [
              [1, 2],
              [2, 1],
            ],
          },
          {
            name: 'user_sessions',
            columns: [
              { name: 'session_id', type: 'INT' },
              { name: 'org_id', type: 'INT' },
              { name: 'login_ts', type: 'VARCHAR' },
              { name: 'logout_ts', type: 'VARCHAR' },
            ],
            rows: [
              [1, 1, '2025-03-01 09:00:00', '2025-03-01 09:30:00'],
              [2, 1, '2025-03-01 09:10:00', '2025-03-01 09:20:00'],
              [3, 1, '2025-03-01 09:15:00', '2025-03-01 09:25:00'],
              [4, 1, '2025-03-01 09:20:00', '2025-03-01 09:40:00'],
              [5, 2, '2025-03-01 10:00:00', '2025-03-01 10:15:00'],
              [6, 2, '2025-03-01 10:10:00', '2025-03-01 10:20:00'],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Boundary Handoff',
        tables: [
          {
            name: 'org_limits',
            columns: [
              { name: 'org_id', type: 'INT' },
              { name: 'seat_limit', type: 'INT' },
            ],
            rows: [[10, 2]],
          },
          {
            name: 'user_sessions',
            columns: [
              { name: 'session_id', type: 'INT' },
              { name: 'org_id', type: 'INT' },
              { name: 'login_ts', type: 'VARCHAR' },
              { name: 'logout_ts', type: 'VARCHAR' },
            ],
            rows: [
              [10, 10, '2025-03-02 08:00:00', '2025-03-02 08:30:00'],
              [11, 10, '2025-03-02 08:00:00', '2025-03-02 08:10:00'],
              [12, 10, '2025-03-02 08:10:00', '2025-03-02 08:20:00'],
              [13, 10, '2025-03-02 08:15:00', '2025-03-02 08:25:00'],
            ],
          },
        ],
      },
    ],
  },

  // 22. Hard 3
  {
    id: 'sql-sn2-all-consecutive-streak-islands',
    title: 'Extract All Consecutive Purchase Streaks of 3+ Months',
    difficulty: 'Hard',
    category: 'Sessionization & Gaps',
    topic: 'Monthly Gaps & Islands',
    description: `Given \`monthly_orders\` (\`order_id\`, \`customer_id\`, \`order_date\`, \`status\`, \`amount\`), consider only rows where \`status = 'completed'\`.

Find **every** contiguous island of **3 or more consecutive calendar months** in which a customer placed at least one completed order (a customer with two separate streaks should have two rows).

Return exact columns: \`customer_id\`, \`streak_start_month\` (\`'YYYY-MM'\`), \`streak_end_month\` (\`'YYYY-MM'\`), \`streak_months\`, \`streak_total_spend\` (\`ROUND(..., 2)\`).
Order by \`customer_id\` ascending, \`streak_start_month\` ascending.`,
    orderMatters: true,
    hint: 'Aggregate completed orders to (customer_id, YEAR*12 + MONTH) first, group consecutive months via month_idx - ROW_NUMBER(), and filter HAVING COUNT(*) >= 3.',
    solutionSql: `WITH monthly AS (
  SELECT
    customer_id,
    YEAR(order_date) * 12 + MONTH(order_date) AS m_idx,
    STRFTIME(order_date, '%Y-%m') AS ym,
    SUM(amount) AS monthly_spend
  FROM monthly_orders
  WHERE status = 'completed'
  GROUP BY customer_id, YEAR(order_date) * 12 + MONTH(order_date), STRFTIME(order_date, '%Y-%m')
),
islands AS (
  SELECT
    customer_id,
    m_idx,
    ym,
    monthly_spend,
    m_idx - ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY m_idx ASC) AS grp
  FROM monthly
)
SELECT
  customer_id,
  MIN(ym) AS streak_start_month,
  MAX(ym) AS streak_end_month,
  COUNT(*) AS streak_months,
  ROUND(SUM(monthly_spend), 2) AS streak_total_spend
FROM islands
GROUP BY customer_id, grp
HAVING COUNT(*) >= 3
ORDER BY customer_id ASC, streak_start_month ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'monthly_orders',
            columns: [
              { name: 'order_id', type: 'INT' },
              { name: 'customer_id', type: 'INT' },
              { name: 'order_date', type: 'DATE' },
              { name: 'status', type: 'VARCHAR' },
              { name: 'amount', type: 'DOUBLE' },
            ],
            rows: [
              [1, 101, '2024-11-05', 'completed', 50.0],
              [2, 101, '2024-12-10', 'completed', 60.0],
              [3, 101, '2025-01-15', 'completed', 70.0],
              [4, 101, '2025-03-01', 'completed', 40.0],
              [5, 102, '2025-01-03', 'completed', 25.5],
              [6, 102, '2025-02-14', 'cancelled', 99.0],
              [7, 102, '2025-03-09', 'completed', 30.0],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Multiple Streaks',
        tables: [
          {
            name: 'monthly_orders',
            columns: [
              { name: 'order_id', type: 'INT' },
              { name: 'customer_id', type: 'INT' },
              { name: 'order_date', type: 'DATE' },
              { name: 'status', type: 'VARCHAR' },
              { name: 'amount', type: 'DOUBLE' },
            ],
            rows: [
              [10, 1, '2024-01-10', 'completed', 10.125],
              [11, 1, '2024-02-11', 'completed', 20.0],
              [12, 1, '2024-03-12', 'completed', 30.0],
              [13, 1, '2024-05-01', 'completed', 15.0],
              [14, 1, '2024-06-01', 'completed', 15.0],
              [15, 1, '2024-07-01', 'completed', 15.0],
              [16, 1, '2024-07-20', 'completed', 5.0],
            ],
          },
        ],
      },
    ],
  },

  // 23. Hard 4
  {
    id: 'sql-sn2-session-conversion-funnel',
    title: 'Sessionized Checkout Funnel & Time-to-Purchase',
    difficulty: 'Hard',
    category: 'Sessionization & Gaps',
    topic: 'Sessionization + Ordered Event Funnel',
    description: `Given \`app_events\` (\`event_id\`, \`user_id\`, \`event_name\`, \`event_ts\` as \`'YYYY-MM-DD HH:MM:SS'\`), sessionize each user's events (ordered by \`CAST(event_ts AS TIMESTAMP) ASC, event_id ASC\`) using a **30-minute (\`> 1800\` seconds)** inactivity timeout.

A session converts if, in strict event order within that **same session**, the user performs:
1. \`'view_item'\` (take the earliest \`'view_item'\` in the session)
2. followed later by \`'add_to_cart'\` (take the earliest \`'add_to_cart'\` after that \`'view_item'\`)
3. followed later by \`'purchase'\` (take the earliest \`'purchase'\` after that \`'add_to_cart'\`).

For each converted session, compute \`minutes_view_to_purchase\` as \`ROUND(DATE_DIFF('second', view_ts, purchase_ts) / 60.0, 2)\`.

Return exact columns: \`user_id\`, \`session_num\`, \`session_start\`, \`purchase_ts\`, \`minutes_view_to_purchase\`.
Order by \`user_id\` ascending, \`session_num\` ascending.`,
    orderMatters: true,
    hint: 'Assign session_num and seq_in_session per user, then find earliest view_item seq, earliest subsequent add_to_cart seq, and earliest subsequent purchase seq.',
    solutionSql: `WITH ordered AS (
  SELECT
    event_id,
    user_id,
    event_name,
    CAST(event_ts AS TIMESTAMP) AS ts,
    LAG(CAST(event_ts AS TIMESTAMP)) OVER (
      PARTITION BY user_id ORDER BY CAST(event_ts AS TIMESTAMP) ASC, event_id ASC
    ) AS prev_ts
  FROM app_events
),
sessionized AS (
  SELECT
    event_id,
    user_id,
    event_name,
    ts,
    CAST(SUM(CASE WHEN prev_ts IS NULL OR DATE_DIFF('second', prev_ts, ts) > 1800 THEN 1 ELSE 0 END) OVER (
      PARTITION BY user_id
      ORDER BY ts ASC, event_id ASC
      ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
    ) AS INT) AS session_num
  FROM ordered
),
sequenced AS (
  SELECT
    user_id,
    session_num,
    event_name,
    ts,
    ROW_NUMBER() OVER (PARTITION BY user_id, session_num ORDER BY ts ASC, event_id ASC) AS seq,
    MIN(ts) OVER (PARTITION BY user_id, session_num) AS session_start_ts
  FROM sessionized
),
views AS (
  SELECT
    user_id,
    session_num,
    MIN(session_start_ts) AS session_start_ts,
    MIN(seq) AS view_seq
  FROM sequenced
  WHERE event_name = 'view_item'
  GROUP BY user_id, session_num
),
carts AS (
  SELECT
    v.user_id,
    v.session_num,
    v.session_start_ts,
    v.view_seq,
    MIN(s.seq) AS cart_seq
  FROM views v
  INNER JOIN sequenced s
    ON v.user_id = s.user_id
   AND v.session_num = s.session_num
   AND s.event_name = 'add_to_cart'
   AND s.seq > v.view_seq
  GROUP BY v.user_id, v.session_num, v.session_start_ts, v.view_seq
),
purchases AS (
  SELECT
    c.user_id,
    c.session_num,
    c.session_start_ts,
    c.view_seq,
    MIN(s.seq) AS purchase_seq
  FROM carts c
  INNER JOIN sequenced s
    ON c.user_id = s.user_id
   AND c.session_num = s.session_num
   AND s.event_name = 'purchase'
   AND s.seq > c.cart_seq
  GROUP BY c.user_id, c.session_num, c.session_start_ts, c.view_seq
)
SELECT
  p.user_id,
  p.session_num,
  STRFTIME(p.session_start_ts, '%Y-%m-%d %H:%M:%S') AS session_start,
  STRFTIME(sp.ts, '%Y-%m-%d %H:%M:%S') AS purchase_ts,
  ROUND(DATE_DIFF('second', sv.ts, sp.ts) / 60.0, 2) AS minutes_view_to_purchase
FROM purchases p
INNER JOIN sequenced sv
  ON p.user_id = sv.user_id AND p.session_num = sv.session_num AND p.view_seq = sv.seq
INNER JOIN sequenced sp
  ON p.user_id = sp.user_id AND p.session_num = sp.session_num AND p.purchase_seq = sp.seq
ORDER BY p.user_id ASC, p.session_num ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'app_events',
            columns: [
              { name: 'event_id', type: 'INT' },
              { name: 'user_id', type: 'INT' },
              { name: 'event_name', type: 'VARCHAR' },
              { name: 'event_ts', type: 'VARCHAR' },
            ],
            rows: [
              [1, 10, 'home', '2025-03-01 09:00:00'],
              [2, 10, 'view_item', '2025-03-01 09:02:00'],
              [3, 10, 'add_to_cart', '2025-03-01 09:05:30'],
              [4, 10, 'purchase', '2025-03-01 09:08:00'],
              [5, 20, 'view_item', '2025-03-01 10:00:00'],
              [6, 20, 'add_to_cart', '2025-03-01 10:10:00'],
              [7, 20, 'purchase', '2025-03-01 10:45:00'],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Out-of-Order Events',
        tables: [
          {
            name: 'app_events',
            columns: [
              { name: 'event_id', type: 'INT' },
              { name: 'user_id', type: 'INT' },
              { name: 'event_name', type: 'VARCHAR' },
              { name: 'event_ts', type: 'VARCHAR' },
            ],
            rows: [
              [10, 1, 'purchase', '2025-03-02 08:00:00'],
              [11, 1, 'view_item', '2025-03-02 08:05:00'],
              [12, 1, 'add_to_cart', '2025-03-02 08:06:00'],
              [13, 1, 'purchase', '2025-03-02 08:07:30'],
              [14, 2, 'view_item', '2025-03-02 09:00:00'],
              [15, 2, 'purchase', '2025-03-02 09:01:00'],
            ],
          },
        ],
      },
    ],
  },

  // 24. Hard 5
  {
    id: 'sql-sn2-uncovered-monitoring-gaps',
    title: 'Find Unmonitored Time Gaps in On-Call Shift Coverage',
    difficulty: 'Hard',
    category: 'Sessionization & Gaps',
    topic: 'Interval Union & Complement Gaps',
    description: `Each engineering team in \`coverage_windows\` (\`team_id\`, \`window_start\`, \`window_end\`) requires continuous monitoring during the half-open interval \`[window_start, window_end)\`.

\`oncall_shifts\` (\`shift_id\`, \`team_id\`, \`engineer\`, \`start_ts\`, \`end_ts\`) records scheduled shifts \`[start_ts, end_ts)\`, which may overlap, touch, extend outside the required window, or leave a team completely uncovered.

Merge overlapping/adjacent shifts per team within its required window and return every **uncovered gap** \`[gap_start, gap_end)\`, with \`gap_duration_minutes\` (\`ROUND(..., 2)\`).

Return exact columns: \`team_id\`, \`gap_start\`, \`gap_end\`, \`gap_duration_minutes\`.
Order by \`team_id\` ascending, \`gap_start\` ascending.`,
    orderMatters: true,
    hint: 'Clip shifts to [window_start, window_end), merge overlapping intervals using running MAX(end_ts), then emit leading, middle, and trailing gaps (plus full windows with zero clipped shifts).',
    solutionSql: `WITH windows AS (
  SELECT
    team_id,
    CAST(window_start AS TIMESTAMP) AS ws,
    CAST(window_end AS TIMESTAMP) AS we
  FROM coverage_windows
),
clipped AS (
  SELECT
    w.team_id,
    GREATEST(CAST(s.start_ts AS TIMESTAMP), w.ws) AS cs,
    LEAST(CAST(s.end_ts AS TIMESTAMP), w.we) AS ce
  FROM windows w
  INNER JOIN oncall_shifts s ON w.team_id = s.team_id
  WHERE GREATEST(CAST(s.start_ts AS TIMESTAMP), w.ws) < LEAST(CAST(s.end_ts AS TIMESTAMP), w.we)
),
with_prev_max AS (
  SELECT
    team_id,
    cs,
    ce,
    MAX(ce) OVER (
      PARTITION BY team_id
      ORDER BY cs ASC, ce ASC
      ROWS BETWEEN UNBOUNDED PRECEDING AND 1 PRECEDING
    ) AS prev_max_end
  FROM clipped
),
islands AS (
  SELECT
    team_id,
    cs,
    ce,
    SUM(CASE WHEN prev_max_end IS NULL OR cs > prev_max_end THEN 1 ELSE 0 END) OVER (
      PARTITION BY team_id
      ORDER BY cs ASC, ce ASC
      ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
    ) AS grp
  FROM with_prev_max
),
merged AS (
  SELECT
    team_id,
    MIN(cs) AS ms,
    MAX(ce) AS me
  FROM islands
  GROUP BY team_id, grp
),
merged_with_next AS (
  SELECT
    team_id,
    ms,
    me,
    LAG(me) OVER (PARTITION BY team_id ORDER BY ms ASC) AS prev_me
  FROM merged
),
gaps AS (
  -- Teams with zero shifts overlapping the window
  SELECT w.team_id, w.ws AS gs, w.we AS ge
  FROM windows w
  LEFT JOIN merged m ON w.team_id = m.team_id
  WHERE m.team_id IS NULL

  UNION ALL

  -- Leading gap before first merged shift
  SELECT w.team_id, w.ws AS gs, MIN(m.ms) AS ge
  FROM windows w
  INNER JOIN merged m ON w.team_id = m.team_id
  GROUP BY w.team_id, w.ws
  HAVING MIN(m.ms) > w.ws

  UNION ALL

  -- Middle gaps between merged shifts
  SELECT team_id, prev_me AS gs, ms AS ge
  FROM merged_with_next
  WHERE prev_me IS NOT NULL AND ms > prev_me

  UNION ALL

  -- Trailing gap after last merged shift
  SELECT w.team_id, MAX(m.me) AS gs, w.we AS ge
  FROM windows w
  INNER JOIN merged m ON w.team_id = m.team_id
  GROUP BY w.team_id, w.we
  HAVING MAX(m.me) < w.we
)
SELECT
  team_id,
  STRFTIME(gs, '%Y-%m-%d %H:%M:%S') AS gap_start,
  STRFTIME(ge, '%Y-%m-%d %H:%M:%S') AS gap_end,
  ROUND(DATE_DIFF('second', gs, ge) / 60.0, 2) AS gap_duration_minutes
FROM gaps
ORDER BY team_id ASC, gap_start ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'coverage_windows',
            columns: [
              { name: 'team_id', type: 'VARCHAR' },
              { name: 'window_start', type: 'VARCHAR' },
              { name: 'window_end', type: 'VARCHAR' },
            ],
            rows: [
              ['core', '2025-03-01 08:00:00', '2025-03-01 18:00:00'],
              ['data', '2025-03-01 08:00:00', '2025-03-01 12:00:00'],
            ],
          },
          {
            name: 'oncall_shifts',
            columns: [
              { name: 'shift_id', type: 'INT' },
              { name: 'team_id', type: 'VARCHAR' },
              { name: 'engineer', type: 'VARCHAR' },
              { name: 'start_ts', type: 'VARCHAR' },
              { name: 'end_ts', type: 'VARCHAR' },
            ],
            rows: [
              [1, 'core', 'Alice', '2025-03-01 07:00:00', '2025-03-01 10:00:00'],
              [2, 'core', 'Bob', '2025-03-01 09:30:00', '2025-03-01 11:00:00'],
              [3, 'core', 'Cara', '2025-03-01 12:30:00', '2025-03-01 15:00:00'],
              [4, 'core', 'Dan', '2025-03-01 15:00:00', '2025-03-01 17:00:00'],
              [5, 'data', 'Eve', '2025-03-01 09:00:00', '2025-03-01 11:00:00'],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Uncovered Team',
        tables: [
          {
            name: 'coverage_windows',
            columns: [
              { name: 'team_id', type: 'VARCHAR' },
              { name: 'window_start', type: 'VARCHAR' },
              { name: 'window_end', type: 'VARCHAR' },
            ],
            rows: [
              ['infra', '2025-03-02 00:00:00', '2025-03-02 06:00:00'],
              ['ml', '2025-03-02 00:00:00', '2025-03-02 04:00:00'],
              ['sec', '2025-03-02 00:00:00', '2025-03-02 02:00:00'],
            ],
          },
          {
            name: 'oncall_shifts',
            columns: [
              { name: 'shift_id', type: 'INT' },
              { name: 'team_id', type: 'VARCHAR' },
              { name: 'engineer', type: 'VARCHAR' },
              { name: 'start_ts', type: 'VARCHAR' },
              { name: 'end_ts', type: 'VARCHAR' },
            ],
            rows: [
              [10, 'infra', 'Zoe', '2025-03-01 22:00:00', '2025-03-02 08:00:00'],
              [11, 'sec', 'Yan', '2025-03-02 02:00:00', '2025-03-02 05:00:00'],
            ],
          },
        ],
      },
    ],
  },

  // 25. Hard 6
  {
    id: 'sql-sn2-multi-stage-sla-business-hours',
    title: 'Net Active Processing Time Excluding Hold Gaps',
    difficulty: 'Hard',
    category: 'Sessionization & Gaps',
    topic: 'State Transition Intervals / Subtracting Hold Gaps',
    description: `The table \`case_status_log\` (\`log_id\`, \`case_id\`, \`status\`, \`changed_at\` as \`'YYYY-MM-DD HH:MM:SS'\`) tracks lifecycle transitions (\`'OPEN'\`, \`'IN_PROGRESS'\`, \`'ON_HOLD'\`, \`'RESOLVED'\`) ordered by \`CAST(changed_at AS TIMESTAMP) ASC, log_id ASC\`.

Include only cases that have reached \`'RESOLVED'\` (using the earliest \`'OPEN'\` as start and earliest \`'RESOLVED'\` at or after \`'OPEN'\` as resolution; ignore any events after the first \`'RESOLVED'\`).

For each resolved case, compute (all rounded with \`ROUND(..., 2)\`):
- \`total_elapsed_min\`: total minutes from \`'OPEN'\` to \`'RESOLVED'\`
- \`hold_gap_min\`: total minutes spent in \`'ON_HOLD'\` status before resolution
- \`net_active_min\`: \`ROUND(total_elapsed_min - hold_gap_min, 2)\` (computed from exact seconds)

Return exact columns: \`case_id\`, \`total_elapsed_min\`, \`hold_gap_min\`, \`net_active_min\`.
Order by \`net_active_min\` descending, \`case_id\` ascending.`,
    orderMatters: true,
    hint: 'Find open_ts and first resolved_ts per case, filter log events to [open_ts, resolved_ts], and use LEAD(ts) to sum intervals where status = \'ON_HOLD\'.',
    solutionSql: `WITH bounds AS (
  SELECT
    case_id,
    MIN(CAST(changed_at AS TIMESTAMP)) FILTER (WHERE status = 'OPEN') AS open_ts
  FROM case_status_log
  GROUP BY case_id
),
resolved_bounds AS (
  SELECT
    b.case_id,
    b.open_ts,
    MIN(CAST(l.changed_at AS TIMESTAMP)) AS resolved_ts
  FROM bounds b
  INNER JOIN case_status_log l
    ON b.case_id = l.case_id
   AND l.status = 'RESOLVED'
   AND CAST(l.changed_at AS TIMESTAMP) >= b.open_ts
  WHERE b.open_ts IS NOT NULL
  GROUP BY b.case_id, b.open_ts
),
timeline AS (
  SELECT
    r.case_id,
    r.open_ts,
    r.resolved_ts,
    l.status,
    CAST(l.changed_at AS TIMESTAMP) AS ts,
    LEAD(CAST(l.changed_at AS TIMESTAMP)) OVER (
      PARTITION BY r.case_id
      ORDER BY CAST(l.changed_at AS TIMESTAMP) ASC, l.log_id ASC
    ) AS next_ts
  FROM resolved_bounds r
  INNER JOIN case_status_log l
    ON r.case_id = l.case_id
   AND CAST(l.changed_at AS TIMESTAMP) >= r.open_ts
   AND CAST(l.changed_at AS TIMESTAMP) <= r.resolved_ts
)
SELECT
  case_id,
  ROUND(DATE_DIFF('second', MIN(open_ts), MIN(resolved_ts)) / 60.0, 2) AS total_elapsed_min,
  ROUND(
    COALESCE(SUM(CASE WHEN status = 'ON_HOLD' AND next_ts IS NOT NULL THEN DATE_DIFF('second', ts, next_ts) ELSE 0 END), 0) / 60.0,
    2
  ) AS hold_gap_min,
  ROUND(
    (
      DATE_DIFF('second', MIN(open_ts), MIN(resolved_ts)) -
      COALESCE(SUM(CASE WHEN status = 'ON_HOLD' AND next_ts IS NOT NULL THEN DATE_DIFF('second', ts, next_ts) ELSE 0 END), 0)
    ) / 60.0,
    2
  ) AS net_active_min
FROM timeline
GROUP BY case_id
ORDER BY net_active_min DESC, case_id ASC`,
    datasets: [
      {
        name: 'Primary Sample',
        tables: [
          {
            name: 'case_status_log',
            columns: [
              { name: 'log_id', type: 'INT' },
              { name: 'case_id', type: 'INT' },
              { name: 'status', type: 'VARCHAR' },
              { name: 'changed_at', type: 'VARCHAR' },
            ],
            rows: [
              [1, 101, 'OPEN', '2025-03-01 09:00:00'],
              [2, 101, 'IN_PROGRESS', '2025-03-01 09:10:00'],
              [3, 101, 'ON_HOLD', '2025-03-01 09:25:00'],
              [4, 101, 'IN_PROGRESS', '2025-03-01 10:10:00'],
              [5, 101, 'RESOLVED', '2025-03-01 10:30:00'],
              [6, 102, 'OPEN', '2025-03-01 11:00:00'],
              [7, 102, 'RESOLVED', '2025-03-01 11:20:00'],
              [8, 103, 'OPEN', '2025-03-01 12:00:00'],
              [9, 103, 'ON_HOLD', '2025-03-01 12:15:00'],
            ],
          },
        ],
      },
      {
        name: 'Edge Cases & Reopened Cases',
        tables: [
          {
            name: 'case_status_log',
            columns: [
              { name: 'log_id', type: 'INT' },
              { name: 'case_id', type: 'INT' },
              { name: 'status', type: 'VARCHAR' },
              { name: 'changed_at', type: 'VARCHAR' },
            ],
            rows: [
              [10, 201, 'OPEN', '2025-03-02 08:00:00'],
              [11, 201, 'ON_HOLD', '2025-03-02 08:05:00'],
              [12, 201, 'IN_PROGRESS', '2025-03-02 08:15:00'],
              [13, 201, 'ON_HOLD', '2025-03-02 08:20:00'],
              [14, 201, 'RESOLVED', '2025-03-02 08:50:00'],
              [15, 201, 'OPEN', '2025-03-02 09:00:00'],
              [16, 202, 'OPEN', '2025-03-02 10:00:00'],
              [17, 202, 'ON_HOLD', '2025-03-02 10:00:30'],
              [18, 202, 'RESOLVED', '2025-03-02 10:01:00'],
            ],
          },
        ],
      },
    ],
  },
];
