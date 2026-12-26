import { Pool } from 'pg';
import { neon } from '@neondatabase/serverless';
import { attachDatabasePool } from '@vercel/functions';

let _pool: Pool | null = null;
let _tablesReady: Promise<void> | null = null;

function getConnectionString(): string {
  const url =
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL ||
    process.env.POSTGRES_PRISMA_URL;
  if (!url) {
    throw new Error('DATABASE_URL is not configured.');
  }
  return url;
}

export function getPool(): Pool {
  if (!_pool) {
    _pool = new Pool({
      connectionString: getConnectionString(),
      max: 5,
    });
    attachDatabasePool(_pool);
  }
  return _pool;
}

export function getSql() {
  return neon(getConnectionString());
}

/**
 * Ensures the Tech Journal learning tables exist in Neon Postgres.
 * Idempotent and cached per warm Fluid Compute instance.
 */
export function ensureLearningTables(): Promise<void> {
  if (!_tablesReady) {
    _tablesReady = (async () => {
      const sql = getSql();
      await sql`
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
        )
      `;

      await sql`
        CREATE INDEX IF NOT EXISTS idx_watch_history_user_last
        ON watch_history (user_id, last_watched_at DESC)
      `;

      await sql`
        CREATE TABLE IF NOT EXISTS solved_problems (
          user_id TEXT NOT NULL,
          problem_id TEXT NOT NULL,
          solved_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          PRIMARY KEY (user_id, problem_id)
        )
      `;

      await sql`
        CREATE TABLE IF NOT EXISTS roadmap_progress (
          user_id TEXT NOT NULL,
          node_key TEXT NOT NULL,
          completed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          PRIMARY KEY (user_id, node_key)
        )
      `;

      await sql`
        CREATE TABLE IF NOT EXISTS activity_days (
          user_id TEXT NOT NULL,
          activity_date TEXT NOT NULL,
          PRIMARY KEY (user_id, activity_date)
        )
      `;

      await sql`
        CREATE TABLE IF NOT EXISTS problem_attempts (
          id BIGSERIAL PRIMARY KEY,
          user_id TEXT NOT NULL,
          problem_id TEXT NOT NULL,
          passed BOOLEAN NOT NULL DEFAULT FALSE,
          attempted_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;

      await sql`
        CREATE INDEX IF NOT EXISTS idx_problem_attempts_pid
        ON problem_attempts (problem_id, passed)
      `;

      await sql`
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
        )
      `;

      await sql`
        CREATE TABLE IF NOT EXISTS quiz_attempts (
          id BIGSERIAL PRIMARY KEY,
          user_id TEXT NOT NULL,
          topic_slug TEXT NOT NULL,
          topic_title TEXT NOT NULL,
          mode TEXT NOT NULL DEFAULT 'practice',
          score INT NOT NULL,
          total INT NOT NULL,
          pct INT NOT NULL,
          passed BOOLEAN NOT NULL DEFAULT FALSE,
          duration_sec INT NOT NULL DEFAULT 0,
          violations INT NOT NULL DEFAULT 0,
          violation_log JSONB NOT NULL DEFAULT '[]'::jsonb,
          webcam_enabled BOOLEAN NOT NULL DEFAULT FALSE,
          integrity_status TEXT NOT NULL DEFAULT 'practice',
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;

      await sql`
        CREATE INDEX IF NOT EXISTS idx_quiz_attempts_user_topic
        ON quiz_attempts (user_id, topic_slug, created_at DESC)
      `;

      await sql`
        CREATE TABLE IF NOT EXISTS user_workspace_state (
          user_id TEXT PRIMARY KEY,
          state JSONB NOT NULL DEFAULT '{}'::jsonb,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;

      await sql`
        CREATE TABLE IF NOT EXISTS peer_solutions (
          id BIGSERIAL PRIMARY KEY,
          user_id TEXT NOT NULL,
          author_alias TEXT NOT NULL,
          problem_id TEXT NOT NULL,
          lang TEXT NOT NULL,
          runtime_ms NUMERIC,
          time_complexity TEXT,
          space_complexity TEXT,
          code TEXT NOT NULL,
          note TEXT,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          UNIQUE (user_id, problem_id, lang)
        )
      `;

      await sql`
        CREATE INDEX IF NOT EXISTS idx_peer_solutions_pid
        ON peer_solutions (problem_id, created_at DESC)
      `;
    })().catch((err) => {
      _tablesReady = null;
      throw err;
    });
  }
  return _tablesReady;
}
