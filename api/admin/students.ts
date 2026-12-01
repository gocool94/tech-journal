import { getAuth } from '../../server/auth.js';
import { ensureLearningTables, getSql } from '../../server/db.js';

const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || 'techjournal4u@gmail.com').trim().toLowerCase();

function csvEscape(value: unknown): string {
  const s = String(value ?? '');
  if (s.includes(',') || s.includes('"') || s.includes('\n')) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export async function GET(request: Request): Promise<Response> {
  try {
    const adminKey = process.env.ADMIN_EXPORT_KEY;
    const url = new URL(request.url);
    const providedKey =
      url.searchParams.get('key') || request.headers.get('x-admin-key');

    const hasValidKey = Boolean(adminKey && providedKey && providedKey === adminKey);

    if (!hasValidKey) {
      const auth = getAuth();
      const session = await auth.api.getSession({ headers: request.headers });
      const email = session?.user?.email?.trim().toLowerCase();
      if (!email) {
        return Response.json({ error: 'Authentication required' }, { status: 401 });
      }
      if (email !== ADMIN_EMAIL) {
        return Response.json(
          { error: 'Forbidden: instructor access only' },
          { status: 403 },
        );
      }
    }

    await ensureLearningTables();
    const sql = getSql();

    const format = url.searchParams.get('format');
    const type = url.searchParams.get('type');

    if (type === 'leads') {
      const leads = await sql`
        SELECT id, name, email, COALESCE(whatsapp, '') AS whatsapp,
               training_id, training_title, COALESCE(experience, '') AS experience,
               COALESCE(notes, '') AS notes, created_at
        FROM cohort_leads
        ORDER BY created_at DESC
      `;
      if (format === 'json') {
        return Response.json({ count: leads.length, leads });
      }
      const headers = ['name', 'email', 'whatsapp', 'training_id', 'training_title', 'experience', 'notes', 'created_at'];
      const lines = [
        headers.join(','),
        ...leads.map((r) => headers.map((h) => csvEscape(r[h])).join(',')),
      ];
      return new Response(lines.join('\n'), {
        status: 200,
        headers: {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': 'attachment; filename="techjournal-cohort-leads.csv"',
        },
      });
    }

    const students = await sql`
      SELECT
        u.id,
        u.name,
        u.email,
        COALESCE(u.goal, '') AS goal,
        u."createdAt" AS joined_at,
        COUNT(DISTINCT wh.id)::int AS videos_watched,
        COUNT(DISTINCT CASE WHEN wh.completed THEN wh.id END)::int AS lessons_completed,
        COUNT(DISTINCT sp.problem_id)::int AS problems_solved,
        MAX(wh.last_watched_at) AS last_active_at
      FROM "user" u
      LEFT JOIN watch_history wh ON wh.user_id = u.id
      LEFT JOIN solved_problems sp ON sp.user_id = u.id
      GROUP BY u.id, u.name, u.email, u.goal, u."createdAt"
      ORDER BY u."createdAt" DESC
    `;

    if (format === 'dashboard') {
      const [lessonStats, problemStats, leads, summaryRows, activeRows] = await Promise.all([
        sql`
          SELECT
            course_slug,
            course_title,
            lesson_id,
            lesson_number,
            lesson_title,
            COUNT(DISTINCT user_id)::int AS started_users,
            COUNT(DISTINCT CASE WHEN completed THEN user_id END)::int AS completed_users,
            SUM(watch_count)::int AS total_views
          FROM watch_history
          GROUP BY course_slug, course_title, lesson_id, lesson_number, lesson_title
          ORDER BY course_slug ASC, lesson_number ASC
        `,
        sql`
          SELECT
            pa.problem_id,
            COUNT(*)::int AS total_attempts,
            COUNT(CASE WHEN NOT pa.passed THEN 1 END)::int AS failed_attempts,
            COUNT(CASE WHEN pa.passed THEN 1 END)::int AS passed_attempts,
            COUNT(DISTINCT pa.user_id)::int AS unique_users
          FROM problem_attempts pa
          GROUP BY pa.problem_id
          ORDER BY failed_attempts DESC, total_attempts DESC
          LIMIT 30
        `,
        sql`
          SELECT id, name, email, COALESCE(whatsapp, '') AS whatsapp,
                 training_id, training_title, COALESCE(experience, '') AS experience,
                 COALESCE(notes, '') AS notes, created_at
          FROM cohort_leads
          ORDER BY created_at DESC
          LIMIT 200
        `,
        sql`
          SELECT
            (SELECT COUNT(*)::int FROM "user") AS total_students,
            (SELECT COUNT(*)::int FROM cohort_leads) AS total_leads,
            (SELECT COALESCE(SUM(watch_count), 0)::int FROM watch_history) AS total_views,
            (SELECT COUNT(*)::int FROM watch_history WHERE completed = TRUE) AS total_completions,
            (SELECT COUNT(*)::int FROM solved_problems) AS total_solved,
            (SELECT COUNT(*)::int FROM roadmap_progress) AS total_roadmap_nodes
        `,
        sql`
          SELECT COUNT(DISTINCT user_id)::int AS active_7d
          FROM activity_days
          WHERE activity_date >= TO_CHAR(NOW() - INTERVAL '7 days', 'YYYY-MM-DD')
        `,
      ]);

      const summary = {
        ...(summaryRows[0] ?? {}),
        active_7d: activeRows[0]?.active_7d ?? 0,
      };

      return Response.json({
        summary,
        lessonStats,
        problemStats,
        leads,
        students,
      });
    }

    if (format === 'json') {
      return Response.json({ count: students.length, students });
    }

    const headers = [
      'name',
      'email',
      'goal',
      'joined_at',
      'videos_watched',
      'lessons_completed',
      'problems_solved',
      'last_active_at',
    ];
    const lines = [
      headers.join(','),
      ...students.map((r) => headers.map((h) => csvEscape(r[h])).join(',')),
    ];

    return new Response(lines.join('\n'), {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': 'attachment; filename="techjournal-students.csv"',
      },
    });
  } catch (error) {
    console.error('[api/admin/students] Export error:', error);
    return Response.json({ error: 'Failed to export students' }, { status: 500 });
  }
}
