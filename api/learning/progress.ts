import { getAuth } from '../../server/auth.js';
import { ensureLearningTables, getSql } from '../../server/db.js';

interface WatchPayload {
  courseSlug: string;
  courseTitle: string;
  lessonId: string;
  lessonNumber: number;
  lessonTitle: string;
  videoUrl?: string;
}

interface SyncGuestPayload {
  lessons?: string[];
  solved?: string[];
  days?: string[];
  roadmapNodes?: string[];
  history?: Array<WatchPayload & {
    firstWatchedAt?: string;
    lastWatchedAt?: string;
    watchCount?: number;
    completed?: boolean;
  }>;
}

function todayStr(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

async function requireUserId(request: Request): Promise<string | null> {
  const auth = getAuth();
  const session = await auth.api.getSession({ headers: request.headers });
  return session?.user?.id ?? null;
}

async function fetchUserProgress(userId: string) {
  await ensureLearningTables();
  const sql = getSql();

  const [historyRows, solvedRows, roadmapRows, dayRows] = await Promise.all([
    sql`
      SELECT
        course_slug,
        course_title,
        lesson_id,
        lesson_number,
        lesson_title,
        video_url,
        first_watched_at,
        last_watched_at,
        watch_count,
        completed
      FROM watch_history
      WHERE user_id = ${userId}
      ORDER BY last_watched_at DESC
      LIMIT 200
    `,
    sql`
      SELECT problem_id
      FROM solved_problems
      WHERE user_id = ${userId}
      ORDER BY solved_at DESC
    `,
    sql`
      SELECT node_key
      FROM roadmap_progress
      WHERE user_id = ${userId}
    `,
    sql`
      SELECT activity_date
      FROM activity_days
      WHERE user_id = ${userId}
      ORDER BY activity_date DESC
    `,
  ]);

  const history = historyRows.map((r) => ({
    key: `${r.course_slug}:${r.lesson_id}`,
    courseSlug: String(r.course_slug),
    courseTitle: String(r.course_title),
    lessonId: String(r.lesson_id),
    lessonNumber: Number(r.lesson_number),
    lessonTitle: String(r.lesson_title),
    videoUrl: r.video_url ? String(r.video_url) : undefined,
    firstWatchedAt: new Date(String(r.first_watched_at)).toISOString(),
    lastWatchedAt: new Date(String(r.last_watched_at)).toISOString(),
    watchCount: Number(r.watch_count),
    completed: Boolean(r.completed),
  }));

  const lessons = history.filter((h) => h.completed).map((h) => h.key);
  const solved = solvedRows.map((r) => String(r.problem_id));
  const roadmapNodes = roadmapRows.map((r) => String(r.node_key));
  const days = dayRows.map((r) => String(r.activity_date));
  const last = history[0]
    ? { topic: history[0].courseSlug, video: history[0].lessonId }
    : undefined;

  return { lessons, solved, roadmapNodes, days, last, history };
}

export async function GET(request: Request): Promise<Response> {
  try {
    const userId = await requireUserId(request);
    if (!userId) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const url = new URL(request.url);
    if (url.searchParams.get('include') === 'workspace') {
      await ensureLearningTables();
      const sql = getSql();
      const rows = await sql`
        SELECT state, updated_at
        FROM user_workspace_state
        WHERE user_id = ${userId}
        LIMIT 1
      `;
      return Response.json({
        state: (rows[0]?.state as Record<string, unknown> | undefined) ?? {},
        updatedAt: rows[0]?.updated_at ?? null,
      });
    }
    if (url.searchParams.get('include') === 'peer_solutions') {
      const problemId = String(url.searchParams.get('problemId') || '').trim();
      if (!problemId) {
        return Response.json({ error: 'Missing problemId' }, { status: 400 });
      }
      await ensureLearningTables();
      const sql = getSql();
      const rows = await sql`
        SELECT id, author_alias, lang, runtime_ms, time_complexity, space_complexity, code, note, created_at
        FROM peer_solutions
        WHERE problem_id = ${problemId}
        ORDER BY COALESCE(runtime_ms, 9999) ASC, created_at DESC
        LIMIT 12
      `;
      return Response.json({
        solutions: rows.map((r) => ({
          id: String(r.id),
          authorAlias: String(r.author_alias),
          lang: String(r.lang),
          runtimeMs: r.runtime_ms !== null ? Number(r.runtime_ms) : null,
          timeComplexity: String(r.time_complexity || 'O(N)'),
          spaceComplexity: String(r.space_complexity || 'O(1)'),
          code: String(r.code),
          note: r.note ? String(r.note) : '',
          createdAt: new Date(String(r.created_at)).toISOString(),
        })),
      });
    }
    const data = await fetchUserProgress(userId);
    return Response.json(data);
  } catch (error) {
    console.error('[api/learning/progress] GET error:', error);
    return Response.json({ error: 'Failed to load learning progress' }, { status: 500 });
  }
}

export async function POST(request: Request): Promise<Response> {
  try {
    const userId = await requireUserId(request);
    if (!userId) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await ensureLearningTables();
    const sql = getSql();
    const body = (await request.json()) as Record<string, unknown>;
    const action = String(body.action || '');
    const today = todayStr();

    if (action === 'record_watch') {
      const w = body as unknown as WatchPayload;
      if (!w.courseSlug || !w.lessonId) {
        return Response.json({ error: 'Missing courseSlug or lessonId' }, { status: 400 });
      }

      await sql`
        INSERT INTO watch_history (
          user_id, course_slug, course_title, lesson_id, lesson_number, lesson_title, video_url,
          first_watched_at, last_watched_at, watch_count, completed
        )
        VALUES (
          ${userId},
          ${w.courseSlug},
          ${w.courseTitle || w.courseSlug},
          ${w.lessonId},
          ${Number(w.lessonNumber) || 1},
          ${w.lessonTitle || w.lessonId},
          ${w.videoUrl ?? null},
          NOW(),
          NOW(),
          1,
          FALSE
        )
        ON CONFLICT (user_id, course_slug, lesson_id)
        DO UPDATE SET
          course_title = EXCLUDED.course_title,
          lesson_number = EXCLUDED.lesson_number,
          lesson_title = EXCLUDED.lesson_title,
          video_url = COALESCE(EXCLUDED.video_url, watch_history.video_url),
          last_watched_at = NOW(),
          watch_count = watch_history.watch_count + 1
      `;

      await sql`
        INSERT INTO activity_days (user_id, activity_date)
        VALUES (${userId}, ${today})
        ON CONFLICT DO NOTHING
      `;
    } else if (action === 'set_lesson_completed') {
      const courseSlug = String(body.courseSlug || '');
      const lessonId = String(body.lessonId || '');
      const completed = Boolean(body.completed);
      if (!courseSlug || !lessonId) {
        return Response.json({ error: 'Missing courseSlug or lessonId' }, { status: 400 });
      }

      await sql`
        INSERT INTO watch_history (
          user_id, course_slug, course_title, lesson_id, lesson_number, lesson_title, video_url,
          first_watched_at, last_watched_at, watch_count, completed
        )
        VALUES (
          ${userId},
          ${courseSlug},
          ${String(body.courseTitle || courseSlug)},
          ${lessonId},
          ${Number(body.lessonNumber) || 1},
          ${String(body.lessonTitle || lessonId)},
          ${body.videoUrl ? String(body.videoUrl) : null},
          NOW(),
          NOW(),
          1,
          ${completed}
        )
        ON CONFLICT (user_id, course_slug, lesson_id)
        DO UPDATE SET
          completed = ${completed},
          last_watched_at = NOW()
      `;

      if (completed) {
        await sql`
          INSERT INTO activity_days (user_id, activity_date)
          VALUES (${userId}, ${today})
          ON CONFLICT DO NOTHING
        `;
      }
    } else if (action === 'mark_solved') {
      const problemId = String(body.problemId || '');
      if (!problemId) {
        return Response.json({ error: 'Missing problemId' }, { status: 400 });
      }

      await sql`
        INSERT INTO solved_problems (user_id, problem_id)
        VALUES (${userId}, ${problemId})
        ON CONFLICT DO NOTHING
      `;
      await sql`
        INSERT INTO activity_days (user_id, activity_date)
        VALUES (${userId}, ${today})
        ON CONFLICT DO NOTHING
      `;
    } else if (action === 'record_attempt') {
      const problemId = String(body.problemId || '');
      const passed = Boolean(body.passed);
      if (!problemId) {
        return Response.json({ error: 'Missing problemId' }, { status: 400 });
      }

      await sql`
        INSERT INTO problem_attempts (user_id, problem_id, passed)
        VALUES (${userId}, ${problemId}, ${passed})
      `;
      if (passed) {
        await sql`
          INSERT INTO solved_problems (user_id, problem_id)
          VALUES (${userId}, ${problemId})
          ON CONFLICT DO NOTHING
        `;
      }
      await sql`
        INSERT INTO activity_days (user_id, activity_date)
        VALUES (${userId}, ${today})
        ON CONFLICT DO NOTHING
      `;
    } else if (action === 'set_roadmap_nodes') {
      const add = Array.isArray(body.add) ? body.add.map(String).slice(0, 200) : [];
      const remove = Array.isArray(body.remove) ? body.remove.map(String).slice(0, 200) : [];

      for (const nodeKey of add) {
        await sql`
          INSERT INTO roadmap_progress (user_id, node_key)
          VALUES (${userId}, ${nodeKey})
          ON CONFLICT DO NOTHING
        `;
      }
      for (const nodeKey of remove) {
        await sql`
          DELETE FROM roadmap_progress
          WHERE user_id = ${userId} AND node_key = ${nodeKey}
        `;
      }
      if (add.length > 0) {
        await sql`
          INSERT INTO activity_days (user_id, activity_date)
          VALUES (${userId}, ${today})
          ON CONFLICT DO NOTHING
        `;
      }
    } else if (action === 'sync_guest') {
      const guest = body as unknown as SyncGuestPayload;
      for (const h of (guest.history ?? []).slice(0, 500)) {
        if (!h.courseSlug || !h.lessonId) continue;
        const isDone = Boolean(
          h.completed || guest.lessons?.includes(`${h.courseSlug}:${h.lessonId}`),
        );
        await sql`
          INSERT INTO watch_history (
            user_id, course_slug, course_title, lesson_id, lesson_number, lesson_title, video_url,
            first_watched_at, last_watched_at, watch_count, completed
          )
          VALUES (
            ${userId},
            ${h.courseSlug},
            ${h.courseTitle || h.courseSlug},
            ${h.lessonId},
            ${Number(h.lessonNumber) || 1},
            ${h.lessonTitle || h.lessonId},
            ${h.videoUrl ?? null},
            ${h.firstWatchedAt || new Date().toISOString()},
            ${h.lastWatchedAt || new Date().toISOString()},
            ${Math.max(1, Number(h.watchCount) || 1)},
            ${isDone}
          )
          ON CONFLICT (user_id, course_slug, lesson_id)
          DO UPDATE SET
            watch_count = GREATEST(watch_history.watch_count, EXCLUDED.watch_count),
            last_watched_at = GREATEST(watch_history.last_watched_at, EXCLUDED.last_watched_at),
            completed = watch_history.completed OR EXCLUDED.completed
        `;
      }
      for (const pid of (guest.solved ?? []).slice(0, 2500)) {
        await sql`
          INSERT INTO solved_problems (user_id, problem_id)
          VALUES (${userId}, ${String(pid)})
          ON CONFLICT DO NOTHING
        `;
      }
      for (const nodeKey of (guest.roadmapNodes ?? []).slice(0, 1500)) {
        await sql`
          INSERT INTO roadmap_progress (user_id, node_key)
          VALUES (${userId}, ${String(nodeKey)})
          ON CONFLICT DO NOTHING
        `;
      }
      for (const d of (guest.days ?? []).slice(0, 1000)) {
        await sql`
          INSERT INTO activity_days (user_id, activity_date)
          VALUES (${userId}, ${String(d)})
          ON CONFLICT DO NOTHING
        `;
      }
    } else if (action === 'clear_history') {
      await sql`
        DELETE FROM watch_history
        WHERE user_id = ${userId} AND completed = FALSE
      `;
    } else if (action === 'save_workspace_state') {
      const slice = String(body.slice || '').trim();
      const allowedSlices = new Set([
        'planner2027',
        'certStats',
        'companyNotes',
        'submissions',
        'srsState',
        'resumes',
        'interviewSchedule',
        'learningSport',
        'jobPipeline',
      ]);
      if (!allowedSlices.has(slice)) {
        return Response.json({ error: 'Invalid workspace slice' }, { status: 400 });
      }
      const serialized = JSON.stringify(body.data ?? null);
      if (serialized.length > 524_288) {
        return Response.json({ error: 'Workspace state slice exceeds size limit' }, { status: 413 });
      }
      const patch = JSON.stringify({ [slice]: body.data ?? null });
      await sql`
        INSERT INTO user_workspace_state (user_id, state, updated_at)
        VALUES (${userId}, ${patch}::jsonb, NOW())
        ON CONFLICT (user_id)
        DO UPDATE SET
          state = COALESCE(user_workspace_state.state, '{}'::jsonb) || ${patch}::jsonb,
          updated_at = NOW()
      `;
      return Response.json({ ok: true, slice });
    } else if (action === 'share_solution') {
      const problemId = String(body.problemId || '').trim();
      const lang = String(body.lang || 'py').trim().slice(0, 12);
      const code = String(body.code || '').slice(0, 16_000);
      const timeComplexity = String(body.timeComplexity || 'O(N)').slice(0, 32);
      const spaceComplexity = String(body.spaceComplexity || 'O(1)').slice(0, 32);
      const note = String(body.note || '').slice(0, 280);
      const runtimeMs = typeof body.runtimeMs === 'number' && Number.isFinite(body.runtimeMs) ? body.runtimeMs : null;
      const rawAuthor = String(body.authorAlias || 'Learner').trim();
      const authorAlias = rawAuthor.slice(0, 24) || 'Learner';
      if (!problemId || !code.trim()) {
        return Response.json({ error: 'Missing problemId or code' }, { status: 400 });
      }
      await sql`
        INSERT INTO peer_solutions (
          user_id, author_alias, problem_id, lang, runtime_ms, time_complexity, space_complexity, code, note
        )
        VALUES (
          ${userId}, ${authorAlias}, ${problemId}, ${lang}, ${runtimeMs}, ${timeComplexity}, ${spaceComplexity}, ${code}, ${note}
        )
        ON CONFLICT (user_id, problem_id, lang)
        DO UPDATE SET
          runtime_ms = EXCLUDED.runtime_ms,
          time_complexity = EXCLUDED.time_complexity,
          space_complexity = EXCLUDED.space_complexity,
          code = EXCLUDED.code,
          note = EXCLUDED.note,
          created_at = NOW()
      `;
      return Response.json({ ok: true });
    } else {
      return Response.json({ error: `Unknown action: ${action}` }, { status: 400 });
    }

    const updated = await fetchUserProgress(userId);
    return Response.json(updated);
  } catch (error) {
    console.error('[api/learning/progress] POST error:', error);
    return Response.json({ error: 'Failed to update learning progress' }, { status: 500 });
  }
}
