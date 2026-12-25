export interface SqlTable {
  name: string;
  columns: { name: string; type: string }[];
  rows: unknown[][];
}

export interface SqlTestCase {
  name: string;
  setupSql?: string;
  tables: SqlTable[];
  expectedColumns: string[];
  expectedRows: unknown[][];
}

function sqlLiteral(v: unknown): string {
  if (v === null || v === undefined) return 'NULL';
  if (typeof v === 'boolean') return v ? 'TRUE' : 'FALSE';
  if (typeof v === 'number') return Number.isFinite(v) ? String(v) : 'NULL';
  return `'${String(v).replace(/'/g, "''")}'`;
}

export function buildSetupSql(tables: SqlTable[]): string {
  return tables
    .map((t) => {
      const colsDef = t.columns.map((c) => `"${c.name}" ${c.type}`).join(', ');
      const create = `CREATE TABLE "${t.name}" (${colsDef});`;
      if (!t.rows || t.rows.length === 0) return create;
      const colNames = t.columns.map((c) => `"${c.name}"`).join(', ');
      const values = t.rows
        .map((row) => `(${row.map((cell) => sqlLiteral(cell)).join(', ')})`)
        .join(', ');
      return `${create}\nINSERT INTO "${t.name}" (${colNames}) VALUES ${values};`;
    })
    .join('\n');
}

export interface SqlTestResult {
  index: number;
  name: string;
  pass: boolean;
  gotColumns: string[];
  gotRows: unknown[][];
  expectedColumns: string[];
  expectedRows: unknown[][];
  reason?: string;
  error?: string;
}

export interface SqlRunOutput {
  results: SqlTestResult[];
  runtimeMs?: number;
  fatal?: string;
}

function normalizeCell(v: unknown, typeHint = ''): unknown {
  if (v === null || v === undefined) return null;
  if (typeof v === 'bigint') return Number(v);
  if (typeof v === 'number') {
    if (!Number.isFinite(v)) return null;
    return Math.round(v * 10000) / 10000;
  }
  if (v instanceof Date) {
    return v.toISOString().slice(0, 10);
  }
  if (typeof v === 'boolean') return v;
  const s = String(v);
  if (typeHint.includes('Date') && /^\d{4}-\d{2}-\d{2}/.test(s)) {
    return s.slice(0, 10);
  }
  return s;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
let dbPromise: Promise<any> | null = null;
let createdWorkerUrl: string | null = null;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function loadDuckDB(): Promise<any> {
  if (!dbPromise) {
    dbPromise = (async () => {
      const duckdb = await import('@duckdb/duckdb-wasm');
      const JSDELIVR_BUNDLES = duckdb.getJsDelivrBundles();
      const bundle = await duckdb.selectBundle(JSDELIVR_BUNDLES);

      if (!bundle.mainWorker) {
        throw new Error('Could not resolve DuckDB WebAssembly worker bundle.');
      }

      createdWorkerUrl = URL.createObjectURL(
        new Blob([`importScripts("${bundle.mainWorker}");`], {
          type: 'text/javascript',
        }),
      );
      const worker = new Worker(createdWorkerUrl);
      const logger = new duckdb.ConsoleLogger();
      const db = new duckdb.AsyncDuckDB(logger, worker);
      await db.instantiate(bundle.mainModule, bundle.pthreadWorker);
      return db;
    })().catch((err) => {
      if (createdWorkerUrl) {
        URL.revokeObjectURL(createdWorkerUrl);
        createdWorkerUrl = null;
      }
      dbPromise = null;
      throw err;
    });
  }
  return dbPromise;
}

function compareTables(
  gotColumns: string[],
  gotRows: unknown[][],
  expectedColumns: string[],
  expectedRows: unknown[][],
  orderMatters: boolean,
): { pass: boolean; reason?: string } {
  const gotLower = gotColumns.map((c) => c.toLowerCase());
  const expLower = expectedColumns.map((c) => c.toLowerCase());

  if (gotLower.length !== expLower.length || !gotLower.every((c, i) => c === expLower[i])) {
    return {
      pass: false,
      reason: `Expected columns [${expectedColumns.join(', ')}], got [${gotColumns.join(', ')}]`,
    };
  }

  if (gotRows.length !== expectedRows.length) {
    return {
      pass: false,
      reason: `Expected ${expectedRows.length} rows, got ${gotRows.length} rows`,
    };
  }

  if (orderMatters) {
    for (let i = 0; i < expectedRows.length; i++) {
      if (JSON.stringify(gotRows[i]) !== JSON.stringify(expectedRows[i])) {
        return {
          pass: false,
          reason: `Row ${i + 1} mismatch (check values or ORDER BY)`,
        };
      }
    }
    return { pass: true };
  }

  const gotSorted = gotRows.map((r) => JSON.stringify(r)).sort();
  const expSorted = expectedRows.map((r) => JSON.stringify(r)).sort();
  for (let i = 0; i < expSorted.length; i++) {
    if (gotSorted[i] !== expSorted[i]) {
      return { pass: false, reason: 'Output rows do not match expected values' };
    }
  }
  return { pass: true };
}

export async function runSqlProblem(
  userSql: string,
  tests: SqlTestCase[],
  orderMatters: boolean,
): Promise<SqlRunOutput> {
  const cleanQuery = userSql.trim().replace(/;+\s*$/, '');
  if (!cleanQuery) {
    return { results: [], fatal: 'Please write a SQL query before running.' };
  }

  // Reject multi-statement injections cleanly in single-query mode
  let db;
  try {
    db = await loadDuckDB();
  } catch (err) {
    return {
      results: [],
      fatal: `Failed to initialize DuckDB-Wasm: ${err instanceof Error ? err.message : String(err)}`,
    };
  }

  const conn = await db.connect();
  const results: SqlTestResult[] = [];
  let queryMs = 0;

  try {
    for (let i = 0; i < tests.length; i++) {
      const tc = tests[i];
      try {
        const existingRes = await conn.query(
          "SELECT table_name FROM information_schema.tables WHERE table_schema = 'main'",
        );
        for (const row of existingRes.toArray()) {
          const tblName = String(row.toJSON().table_name ?? '');
          if (tblName) {
            await conn.query(`DROP TABLE IF EXISTS "${tblName.replace(/"/g, '""')}" CASCADE;`);
          }
        }

        const setupSql = tc.setupSql ?? buildSetupSql(tc.tables);
        for (const stmt of setupSql.split(/;\s*\n/).filter((s) => s.trim())) {
          await conn.query(stmt);
        }

        const tq0 = performance.now();
        const res = await conn.query(cleanQuery);
        queryMs += performance.now() - tq0;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const fields = (res.schema?.fields ?? []) as Array<{ name: string; type?: unknown }>;
        const gotColumns = fields.map((f) => f.name);
        const typeHints = fields.map((f) => String(f.type ?? ''));
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const rawRows = res.toArray().map((r: any) => r.toJSON() as Record<string, unknown>);
        const gotRows = rawRows.map((obj: Record<string, unknown>) =>
          gotColumns.map((col, idx) => normalizeCell(obj[col], typeHints[idx])),
        );

        const cmp = compareTables(
          gotColumns,
          gotRows,
          tc.expectedColumns,
          tc.expectedRows,
          orderMatters,
        );

        results.push({
          index: i,
          name: tc.name,
          pass: cmp.pass,
          gotColumns,
          gotRows,
          expectedColumns: tc.expectedColumns,
          expectedRows: tc.expectedRows,
          reason: cmp.reason,
        });
      } catch (err) {
        results.push({
          index: i,
          name: tc.name,
          pass: false,
          gotColumns: [],
          gotRows: [],
          expectedColumns: tc.expectedColumns,
          expectedRows: tc.expectedRows,
          error: err instanceof Error ? err.message : String(err),
        });
      }
    }
  } finally {
    await conn.close();
  }

  return { results, runtimeMs: queryMs };
}
