import { ensureLearningTables, getSql } from '../../server/db.js';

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

    if (!adminKey || providedKey !== adminKey) {
      return Response.json({ error: 'Forbidden' }, { status: 403 });
    }

    await ensureLearningTables();
    const sql = getSql();

    const rows = await sql`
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

    const format = url.searchParams.get('format');
    if (format === 'json') {
      return Response.json({ count: rows.length, students: rows });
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
      ...rows.map((r) => headers.map((h) => csvEscape(r[h])).join(',')),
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
