import { getAuth } from '../../server/auth.js';
import { ensureLearningTables, getSql } from '../../server/db.js';

function anonymizeName(raw: string): string {
  const parts = raw.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'Learner';
  if (parts.length === 1) return parts[0].slice(0, 14);
  return `${parts[0].slice(0, 12)} ${parts[parts.length - 1].charAt(0).toUpperCase()}.`;
}

export async function GET(request: Request): Promise<Response> {
  try {
    const auth = getAuth();
    const session = await auth.api.getSession({ headers: request.headers });
    const currentUserId = session?.user?.id ?? null;
    if (!currentUserId) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await ensureLearningTables();
    const sql = getSql();

    const rows = await sql`
      SELECT
        u.id,
        u.name,
        COALESCE(u.goal, 'Software Engineering') AS goal,
        COALESCE(wh.lessons_completed, 0)::int AS lessons_completed,
        COALESCE(sp.problems_solved, 0)::int AS problems_solved,
        COALESCE(ad.total_days, 0)::int AS total_days,
        COALESCE(ad.days_7d, 0)::int AS days_7d,
        COALESCE(rp.roadmap_nodes, 0)::int AS roadmap_nodes,
        COALESCE((ws.state->'learningSport'->'cachedGitHub'->>'commits30d')::int, 0) AS github_commits_30d,
        COALESCE((ws.state->'learningSport'->'cachedGitHub'->>'commits7d')::int, 0) AS github_commits_7d,
        COALESCE(jsonb_array_length(ws.state->'interviewSchedule'->'mockSessions'), 0)::int AS mock_sessions
      FROM "user" u
      LEFT JOIN (
        SELECT user_id, COUNT(CASE WHEN completed THEN 1 END)::int AS lessons_completed
        FROM watch_history
        GROUP BY user_id
      ) wh ON wh.user_id = u.id
      LEFT JOIN (
        SELECT user_id, COUNT(*)::int AS problems_solved
        FROM solved_problems
        GROUP BY user_id
      ) sp ON sp.user_id = u.id
      LEFT JOIN (
        SELECT
          user_id,
          COUNT(*)::int AS total_days,
          COUNT(CASE WHEN activity_date >= TO_CHAR(NOW() - INTERVAL '7 days', 'YYYY-MM-DD') THEN 1 END)::int AS days_7d
        FROM activity_days
        GROUP BY user_id
      ) ad ON ad.user_id = u.id
      LEFT JOIN (
        SELECT user_id, COUNT(*)::int AS roadmap_nodes
        FROM roadmap_progress
        GROUP BY user_id
      ) rp ON rp.user_id = u.id
      LEFT JOIN user_workspace_state ws ON ws.user_id = u.id
      LIMIT 100
    `;

    const scored = rows
      .map((r) => {
        const lessons = Number(r.lessons_completed) || 0;
        const solved = Number(r.problems_solved) || 0;
        const totalDays = Number(r.total_days) || 0;
        const days7d = Number(r.days_7d) || 0;
        const nodes = Number(r.roadmap_nodes) || 0;
        const commits30d = Number(r.github_commits_30d) || 0;
        const commits7d = Number(r.github_commits_7d) || 0;
        const mocks = Number(r.mock_sessions) || 0;

        const seasonXp =
          lessons * 25 +
          solved * 40 +
          nodes * 15 +
          mocks * 85 +
          commits30d * 15 +
          totalDays * 20;
        const weeklyXp = days7d * 90 + commits7d * 25 + mocks * 60;
        const isCurrentUser = String(r.id) === currentUserId;

        return {
          rank: 0,
          displayName: isCurrentUser ? `${String(r.name || 'You')} (You)` : anonymizeName(String(r.name || 'Learner')),
          goal: String(r.goal || 'Software Engineering'),
          seasonXp,
          weeklyXp,
          solved,
          lessons,
          days7d,
          githubCommits30d: commits30d,
          isCurrentUser,
        };
      })
      .sort((a, b) => b.weeklyXp - a.weeklyXp || b.seasonXp - a.seasonXp);

    scored.forEach((entry, i) => {
      entry.rank = i + 1;
    });

    const myEntry = scored.find((e) => e.isCurrentUser) ?? null;

    return Response.json({
      source: 'neon-cohort',
      cohortSize: scored.length,
      myRank: myEntry?.rank ?? null,
      entries: scored.slice(0, 20),
    });
  } catch (error) {
    console.error('[api/learning/leaderboard] GET error:', error);
    return Response.json({ error: 'Failed to load cohort leaderboard' }, { status: 500 });
  }
}
