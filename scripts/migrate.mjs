import fs from 'node:fs';
import path from 'node:path';
import { Pool } from 'pg';
import { betterAuth } from 'better-auth';
import { getMigrations } from 'better-auth/db/migration';

// Load .env.local automatically when run from CLI
const envPath = path.resolve(process.cwd(), '.env.local');
if (fs.existsSync(envPath)) {
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let val = trimmed.slice(eq + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

const connectionString =
  process.env.DATABASE_URL || process.env.POSTGRES_URL || process.env.POSTGRES_PRISMA_URL;

if (!connectionString) {
  console.error('Missing DATABASE_URL. Run `vercel env pull .env.local --yes` first.');
  process.exit(1);
}

const pool = new Pool({ connectionString });

async function run() {
  console.log('1/2 Running Better Auth database migrations...');
  const auth = betterAuth({
    database: pool,
    secret: process.env.BETTER_AUTH_SECRET || 'migration-temporary-secret-32-chars!!',
    emailAndPassword: { enabled: true, minPasswordLength: 6 },
    user: {
      additionalFields: {
        goal: {
          type: 'string',
          required: false,
          defaultValue: 'Python (Basic to Advanced)',
          input: true,
        },
      },
    },
  });

  const { toBeCreated, toBeAdded, runMigrations } = await getMigrations(auth.options);
  console.log(
    `    Better Auth tables to create: ${toBeCreated.length}, columns to add: ${toBeAdded.length}`,
  );
  await runMigrations();

  console.log('2/2 Creating Tech Journal learning & watch_history tables...');
  await pool.query(`
    CREATE TABLE IF NOT EXISTS watch_history (
      id BIGSERIAL PRIMARY KEY,
      user_id TEXT NOT NULL,
      course_slug TEXT NOT NULL,
      course_title TEXT NOT NULL,
      lesson_id TEXT NOT NULL,
      lesson_number INT NOT NULL,
      lesson_title TEXT NOT NULL,
      video_url TEXT,
      first_watched_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      last_watched_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      watch_count INT NOT NULL DEFAULT 1,
      completed BOOLEAN NOT NULL DEFAULT FALSE,
      UNIQUE (user_id, course_slug, lesson_id)
    );

    CREATE INDEX IF NOT EXISTS idx_watch_history_user_last
      ON watch_history (user_id, last_watched_at DESC);

    CREATE TABLE IF NOT EXISTS solved_problems (
      user_id TEXT NOT NULL,
      problem_id TEXT NOT NULL,
      solved_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      PRIMARY KEY (user_id, problem_id)
    );

    CREATE TABLE IF NOT EXISTS roadmap_progress (
      user_id TEXT NOT NULL,
      node_key TEXT NOT NULL,
      completed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      PRIMARY KEY (user_id, node_key)
    );

    CREATE TABLE IF NOT EXISTS activity_days (
      user_id TEXT NOT NULL,
      activity_date TEXT NOT NULL,
      PRIMARY KEY (user_id, activity_date)
    );

    CREATE TABLE IF NOT EXISTS problem_attempts (
      id BIGSERIAL PRIMARY KEY,
      user_id TEXT NOT NULL,
      problem_id TEXT NOT NULL,
      passed BOOLEAN NOT NULL DEFAULT FALSE,
      attempted_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE INDEX IF NOT EXISTS idx_problem_attempts_pid
      ON problem_attempts (problem_id, passed);

    CREATE TABLE IF NOT EXISTS cohort_leads (
      id BIGSERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      whatsapp TEXT,
      training_id TEXT NOT NULL,
      training_title TEXT NOT NULL,
      experience TEXT,
      notes TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  console.log('All Neon Postgres migrations completed successfully!');
  await pool.end();
}

run().catch(async (err) => {
  console.error('Migration failed:', err);
  await pool.end();
  process.exit(1);
});
