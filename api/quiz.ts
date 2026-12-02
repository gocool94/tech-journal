import { getAuth } from '../server/auth.js';
import { ensureLearningTables, getSql } from '../server/db.js';

interface QuizAttemptBody {
  topicSlug?: string;
  topicTitle?: string;
  mode?: 'practice' | 'proctored';
  score?: number;
  total?: number;
  pct?: number;
  passed?: boolean;
  durationSec?: number;
  violations?: number;
  violationLog?: Array<{ time: string; type: string; detail: string }>;
  webcamEnabled?: boolean;
  integrityStatus?: 'practice' | 'verified_clean' | 'warnings' | 'flagged';
}

function todayStr(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export async function GET(request: Request): Promise<Response> {
  try {
    const auth = getAuth();
    const session = await auth.api.getSession({ headers: request.headers });
    const userId = session?.user?.id;
    if (!userId) {
      return Response.json({ attempts: [] }, { status: 200 });
    }

    await ensureLearningTables();
    const sql = getSql();
    const rows = await sql`
      SELECT
        id,
        topic_slug,
        topic_title,
        mode,
        score,
        total,
        pct,
        passed,
        duration_sec,
        violations,
        violation_log,
        webcam_enabled,
        integrity_status,
        created_at
      FROM quiz_attempts
      WHERE user_id = ${userId}
      ORDER BY created_at DESC
      LIMIT 100
    `;

    return Response.json({ attempts: rows });
  } catch (err) {
    console.error('[api/quiz GET]', err);
    return Response.json({ error: 'Unable to fetch quiz attempts' }, { status: 500 });
  }
}

export async function POST(request: Request): Promise<Response> {
  try {
    const auth = getAuth();
    const session = await auth.api.getSession({ headers: request.headers });
    const userId = session?.user?.id;
    if (!userId) {
      return Response.json({ error: 'Authentication required to record exam results.' }, { status: 401 });
    }

    const body = (await request.json().catch(() => ({}))) as QuizAttemptBody;
    if (!body.topicSlug || typeof body.score !== 'number' || typeof body.total !== 'number' || body.total <= 0) {
      return Response.json({ error: 'Invalid quiz submission payload.' }, { status: 400 });
    }

    await ensureLearningTables();
    const sql = getSql();

    const pct = typeof body.pct === 'number' ? body.pct : Math.round((body.score / body.total) * 100);
    const mode = body.mode === 'proctored' ? 'proctored' : 'practice';
    const violations = Math.max(0, Number(body.violations ?? 0));
    const passed = Boolean(body.passed) && violations < 3;
    const integrityStatus =
      body.integrityStatus ??
      (mode === 'practice'
        ? 'practice'
        : violations >= 3
          ? 'flagged'
          : violations > 0
            ? 'warnings'
            : 'verified_clean');

    const inserted = await sql`
      INSERT INTO quiz_attempts (
        user_id, topic_slug, topic_title, mode, score, total, pct, passed,
        duration_sec, violations, violation_log, webcam_enabled, integrity_status
      )
      VALUES (
        ${userId},
        ${body.topicSlug},
        ${body.topicTitle || body.topicSlug},
        ${mode},
        ${body.score},
        ${body.total},
        ${pct},
        ${passed},
        ${Math.max(0, Number(body.durationSec ?? 0))},
        ${violations},
        ${JSON.stringify(body.violationLog ?? [])}::jsonb,
        ${Boolean(body.webcamEnabled)},
        ${integrityStatus}
      )
      RETURNING id, topic_slug, topic_title, mode, score, total, pct, passed,
                duration_sec, violations, violation_log, webcam_enabled, integrity_status, created_at
    `;

    await sql`
      INSERT INTO activity_days (user_id, activity_date)
      VALUES (${userId}, ${todayStr()})
      ON CONFLICT DO NOTHING
    `;

    return Response.json({ attempt: inserted[0] }, { status: 201 });
  } catch (err) {
    console.error('[api/quiz POST]', err);
    return Response.json({ error: 'Unable to save exam attempt' }, { status: 500 });
  }
}
