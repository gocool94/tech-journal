import { timingSafeEqual } from 'node:crypto';
import { getAuth } from '../../server/auth.js';
import { ensureLearningTables, getSql } from '../../server/db.js';

const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || 'techjournal4u@gmail.com').trim().toLowerCase();

function safeKeyEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

function csvEscape(value: unknown): string {
  let s = String(value ?? '');
  if (/^[=+\-@\t\r]/.test(s)) {
    s = `'${s}`;
  }
  if (s.includes(',') || s.includes('"') || s.includes('\n')) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export async function GET(request: Request): Promise<Response> {
  try {
    const adminKey = process.env.ADMIN_EXPORT_KEY;
    const url = new URL(request.url);
    const providedKey = request.headers.get('x-admin-key');

    const hasValidKey = Boolean(adminKey && providedKey && safeKeyEqual(providedKey, adminKey));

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
        COALESCE(wh.videos_watched, 0)::int AS videos_watched,
        COALESCE(wh.lessons_completed, 0)::int AS lessons_completed,
        COALESCE(wh.courses_started, ARRAY[]::text[]) AS courses_started,
        COALESCE(sp.problems_solved, 0)::int AS problems_solved,
        COALESCE(qa.quizzes_taken, 0)::int AS quizzes_taken,
        COALESCE(qa.quizzes_passed, 0)::int AS quizzes_passed,
        COALESCE(qa.proctored_passed, 0)::int AS proctored_passed,
        COALESCE(qa.avg_quiz_pct, 0)::int AS avg_quiz_pct,
        COALESCE(qa.proctor_violations, 0)::int AS proctor_violations,
        COALESCE(ad.streak_days, 0)::int AS streak_days,
        COALESCE(rp.roadmap_nodes, 0)::int AS roadmap_nodes,
        GREATEST(wh.last_watched_at, qa.last_quiz_at, sp.last_solved_at) AS last_active_at
      FROM "user" u
      LEFT JOIN (
        SELECT
          user_id,
          COUNT(*)::int AS videos_watched,
          COUNT(CASE WHEN completed THEN 1 END)::int AS lessons_completed,
          ARRAY_AGG(DISTINCT course_title) AS courses_started,
          MAX(last_watched_at) AS last_watched_at
        FROM watch_history
        GROUP BY user_id
      ) wh ON wh.user_id = u.id
      LEFT JOIN (
        SELECT
          user_id,
          COUNT(*)::int AS problems_solved,
          MAX(solved_at) AS last_solved_at
        FROM solved_problems
        GROUP BY user_id
      ) sp ON sp.user_id = u.id
      LEFT JOIN (
        SELECT
          user_id,
          COUNT(*)::int AS quizzes_taken,
          COUNT(CASE WHEN passed THEN 1 END)::int AS quizzes_passed,
          COUNT(CASE WHEN mode = 'proctored' AND passed THEN 1 END)::int AS proctored_passed,
          ROUND(AVG(pct))::int AS avg_quiz_pct,
          COALESCE(SUM(violations), 0)::int AS proctor_violations,
          MAX(created_at) AS last_quiz_at
        FROM quiz_attempts
        GROUP BY user_id
      ) qa ON qa.user_id = u.id
      LEFT JOIN (
        SELECT user_id, COUNT(*)::int AS streak_days
        FROM activity_days
        GROUP BY user_id
      ) ad ON ad.user_id = u.id
      LEFT JOIN (
        SELECT user_id, COUNT(*)::int AS roadmap_nodes
        FROM roadmap_progress
        GROUP BY user_id
      ) rp ON rp.user_id = u.id
      ORDER BY u."createdAt" DESC
    `;

    if (format === 'dashboard') {
      const [lessonStats, problemStats, quizStats, recentActivity, leads, summaryRows, activeRows] = await Promise.all([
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
          SELECT
            topic_slug,
            MAX(topic_title) AS topic_title,
            COUNT(*)::int AS total_attempts,
            COUNT(CASE WHEN mode = 'proctored' THEN 1 END)::int AS proctored_attempts,
            COUNT(CASE WHEN passed THEN 1 END)::int AS passed_attempts,
            COUNT(CASE WHEN integrity_status = 'flagged' THEN 1 END)::int AS flagged_attempts,
            ROUND(AVG(pct))::int AS avg_pct
          FROM quiz_attempts
          GROUP BY topic_slug
          ORDER BY total_attempts DESC
          LIMIT 30
        `,
        sql`
          SELECT * FROM (
            SELECT
              'lesson' AS kind,
              u.name AS student_name,
              u.email AS student_email,
              CASE WHEN wh.completed THEN 'Completed lesson' ELSE 'Watched lesson' END AS action_label,
              wh.course_title || ' · Ep ' || wh.lesson_number || ': ' || wh.lesson_title AS target_label,
              wh.last_watched_at AS event_at
            FROM watch_history wh
            JOIN "user" u ON u.id = wh.user_id
            UNION ALL
            SELECT
              'quiz' AS kind,
              u.name AS student_name,
              u.email AS student_email,
              CASE
                WHEN qa.mode = 'proctored' AND qa.passed THEN 'Passed Proctored Exam (' || qa.pct || '%)'
                WHEN qa.mode = 'proctored' THEN 'Attempted Proctored Exam (' || qa.pct || '%)'
                ELSE 'Completed Practice Quiz (' || qa.pct || '%)'
              END AS action_label,
              qa.topic_title AS target_label,
              qa.created_at AS event_at
            FROM quiz_attempts qa
            JOIN "user" u ON u.id = qa.user_id
            UNION ALL
            SELECT
              'problem' AS kind,
              u.name AS student_name,
              u.email AS student_email,
              'Solved coding challenge' AS action_label,
              sp.problem_id AS target_label,
              sp.solved_at AS event_at
            FROM solved_problems sp
            JOIN "user" u ON u.id = sp.user_id
          ) feed
          ORDER BY event_at DESC
          LIMIT 25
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
            (SELECT COUNT(*)::int FROM roadmap_progress) AS total_roadmap_nodes,
            (SELECT COUNT(*)::int FROM quiz_attempts) AS total_quiz_attempts,
            (SELECT COUNT(*)::int FROM quiz_attempts WHERE mode = 'proctored' AND passed = TRUE) AS proctored_passes,
            (SELECT COUNT(*)::int FROM quiz_attempts WHERE integrity_status = 'flagged') AS flagged_exams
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
        quizStats,
        recentActivity,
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
