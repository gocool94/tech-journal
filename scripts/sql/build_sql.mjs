/**
 * DuckDB-Wasm SQL Problem Validator & Builder.
 *
 * Executes every SQL problem's setup DDL + reference DuckDB SQL query against
 * REAL DuckDB-Wasm (`duckdb-node-blocking` / `duckdb-eh.wasm`) for BOTH test
 * datasets, computing exact expected columns and rows.
 *
 * Usage:
 *   node scripts/sql/build_sql.mjs              # validate all + write src/data/sqlProblems.json
 *   node scripts/sql/build_sql.mjs sql_a.mjs    # validate one module
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

const require = createRequire(import.meta.url);
const duckdb = require('@duckdb/duckdb-wasm/dist/duckdb-node-blocking.cjs');

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..', '..');
const OUT = path.join(ROOT, 'src', 'data', 'sqlProblems.json');

export const SQL_CATEGORIES = [
  'SQL Basics & Filtering',
  'SQL Joins & Filtering',
  'Aggregations & Group By',
  'Window Functions',
  'CTEs & Subqueries',
  'Data Cleaning & ETL SQL',
  'Sessionization & Gaps',
  'Advanced Analytics & Warehousing',
];

const DIFFS = new Set(['Easy', 'Medium', 'Hard']);

function sqlLiteral(v) {
  if (v === null || v === undefined) return 'NULL';
  if (typeof v === 'boolean') return v ? 'TRUE' : 'FALSE';
  if (typeof v === 'number') return Number.isFinite(v) ? String(v) : 'NULL';
  return `'${String(v).replace(/'/g, "''")}'`;
}

function buildSetupSql(tables) {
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

export function normalizeCell(v, typeHint = '') {
  if (v === null || v === undefined) return null;
  if (typeof v === 'bigint') return Number(v);
  if (typeof v === 'number') {
    if (!Number.isFinite(v)) return null;
    // Normalize small float precision differences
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

function normalizeArrowResult(res) {
  const fields = res.schema.fields;
  const cols = fields.map((f) => f.name);
  const types = fields.map((f) => String(f.type || ''));
  const rawRows = res.toArray().map((r) => r.toJSON());
  const rows = rawRows.map((obj) => cols.map((c, idx) => normalizeCell(obj[c], types[idx])));
  return { columns: cols, rows };
}

async function createDb() {
  const dist = path.dirname(require.resolve('@duckdb/duckdb-wasm/dist/duckdb-eh.wasm'));
  const db = await duckdb.createDuckDB(
    {
      eh: {
        mainModule: path.join(dist, 'duckdb-eh.wasm'),
        mainWorker: path.join(dist, 'duckdb-node-eh.worker.cjs'),
      },
    },
    new duckdb.VoidLogger(),
    duckdb.NODE_RUNTIME,
  );
  await db.instantiate();
  return db;
}

function runInFreshConn(db, setupSql, querySql) {
  const conn = db.connect();
  try {
    const existing = conn
      .query("SELECT table_name FROM information_schema.tables WHERE table_schema = 'main'")
      .toArray()
      .map((r) => r.toJSON().table_name);
    for (const tbl of existing) {
      conn.query(`DROP TABLE IF EXISTS "${String(tbl).replace(/"/g, '""')}" CASCADE;`);
    }
    for (const stmt of setupSql.split(/;\s*\n/).filter((s) => s.trim())) {
      conn.query(stmt);
    }
    const cleanQ = querySql.trim().replace(/;+\s*$/, '');
    const res = conn.query(cleanQ);
    return normalizeArrowResult(res);
  } finally {
    conn.close();
  }
}

async function main() {
  const args = process.argv.slice(2);
  const buildAll = args.length === 0;
  const files = buildAll
    ? fs
        .readdirSync(HERE)
        .filter((f) => /^sql_[a-z]+\.mjs$/.test(f))
        .sort()
        .map((f) => path.join(HERE, f))
    : args.map((a) => (path.isAbsolute(a) ? a : path.join(HERE, a)));

  const db = await createDb();
  const built = [];
  const seenIds = new Set();
  let errors = 0;

  for (const file of files) {
    const mod = await import(pathToFileURL(file).href);
    const list = mod.SQL_PROBLEMS || [];
    for (const p of list) {
      try {
        if (!p.id || !p.id.startsWith('sql-')) throw new Error('id must start with sql-');
        if (seenIds.has(p.id)) throw new Error(`duplicate id ${p.id}`);
        seenIds.add(p.id);
        if (!DIFFS.has(p.difficulty)) throw new Error(`bad difficulty ${p.difficulty}`);
        if (!SQL_CATEGORIES.includes(p.category)) throw new Error(`bad category ${p.category}`);
        if (!Array.isArray(p.datasets) || p.datasets.length < 2) {
          throw new Error('must have at least 2 datasets (sample + edge cases)');
        }

        const tests = [];
        let previewTables = null;

        for (let i = 0; i < p.datasets.length; i++) {
          const ds = p.datasets[i];
          const setupSql = buildSetupSql(ds.tables);
          if (i === 0) previewTables = ds.tables;
          const result = runInFreshConn(db, setupSql, p.solutionSql);
          if (result.columns.length === 0) throw new Error(`dataset ${i}: 0 columns returned`);
          if (i === 0 && result.rows.length === 0) {
            throw new Error(`dataset 0 returned 0 rows`);
          }
          tests.push({
            name: ds.name || `Dataset ${i + 1}`,
            tables: ds.tables,
            expectedColumns: result.columns,
            expectedRows: result.rows,
          });
        }

        const tableNames = previewTables.map((t) => t.name).join(', ');
        const starterSql =
          p.starterSql ||
          `-- Tables: ${tableNames}\n-- Write a DuckDB SQL query returning: ${tests[0].expectedColumns.join(', ')}\nSELECT *\nFROM "${previewTables[0].name}"\nLIMIT 10;\n`;

        built.push({
          id: p.id,
          title: p.title,
          difficulty: p.difficulty,
          category: p.category,
          topic: p.topic,
          description: p.description.trim(),
          orderMatters: p.orderMatters !== false,
          hint: p.hint || '',
          starterSql,
          tests,
        });
      } catch (err) {
        errors++;
        console.error(`FAIL ${path.basename(file)} ${p?.id ?? '?'}:`, err.message);
      }
    }
  }

  const byCat = {};
  for (const b of built) {
    byCat[b.category] = byCat[b.category] || { Easy: 0, Medium: 0, Hard: 0 };
    byCat[b.category][b.difficulty]++;
  }
  for (const [c, d] of Object.entries(byCat)) {
    const tot = d.Easy + d.Medium + d.Hard;
    console.log(`  ${c.padEnd(28)} ${String(tot).padStart(3)}  (E${d.Easy} M${d.Medium} H${d.Hard})`);
  }
  console.log(`OK: ${built.length} SQL problems valid, ${errors} errors`);

  if (buildAll && errors === 0) {
    fs.writeFileSync(OUT, JSON.stringify(built), 'utf8');
    console.log('wrote', OUT);
  }
  process.exit(errors ? 1 : 0);
}

main();
