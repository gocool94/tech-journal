import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  Code2,
  Download,
  GraduationCap,
  KeyRound,
  Lock,
  TrendingDown,
  Users,
  Video,
} from 'lucide-react';
import { problems } from '../data/problems';
import { PageHeader } from '../components/motion';

interface DashboardData {
  summary: {
    total_students: number;
    total_leads: number;
    total_views: number;
    total_completions: number;
    total_solved: number;
    total_roadmap_nodes: number;
    active_7d: number;
  };
  lessonStats: Array<{
    course_slug: string;
    course_title: string;
    lesson_id: string;
    lesson_number: number;
    lesson_title: string;
    started_users: number;
    completed_users: number;
    total_views: number;
  }>;
  problemStats: Array<{
    problem_id: string;
    total_attempts: number;
    failed_attempts: number;
    passed_attempts: number;
    unique_users: number;
  }>;
  leads: Array<{
    id: number;
    name: string;
    email: string;
    whatsapp: string;
    training_id: string;
    training_title: string;
    experience: string;
    notes: string;
    created_at: string;
  }>;
  students: Array<{
    id: string;
    name: string;
    email: string;
    goal: string;
    joined_at: string;
    videos_watched: number;
    lessons_completed: number;
    problems_solved: number;
    last_active_at: string | null;
  }>;
}

const KEY_STORAGE = 'tj:admin-key';

export default function Admin() {
  const [adminKey, setAdminKey] = useState(() => sessionStorage.getItem(KEY_STORAGE) || '');
  const [keyInput, setKeyInput] = useState('');
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [courseFilter, setCourseFilter] = useState('ALL');
  const [tab, setTab] = useState<'insights' | 'leads' | 'students'>('insights');

  const fetchDashboard = async (keyToUse: string) => {
    if (!keyToUse.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/admin/students?format=dashboard', {
        headers: { 'x-admin-key': keyToUse.trim() },
      });
      if (!res.ok) {
        sessionStorage.removeItem(KEY_STORAGE);
        setData(null);
        setError(res.status === 403 ? 'Invalid Admin Export Key.' : 'Could not load instructor analytics.');
        return;
      }
      const json = (await res.json()) as DashboardData;
      sessionStorage.setItem(KEY_STORAGE, keyToUse.trim());
      setAdminKey(keyToUse.trim());
      setData(json);
    } catch {
      setError('Failed to connect to admin endpoint.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (adminKey) void fetchDashboard(adminKey);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const problemTitleMap = new Map(problems.map((p) => [p.id, `#${p.number} ${p.title}`]));

  const courseSlugs = data
    ? Array.from(new Set(data.lessonStats.map((l) => l.course_slug)))
    : [];
  const filteredLessons = data
    ? data.lessonStats.filter((l) => courseFilter === 'ALL' || l.course_slug === courseFilter)
    : [];

  if (!data) {
    return (
      <div className="mx-auto max-w-md py-16">
        <div className="rounded-3xl border border-black/[0.06] bg-white p-8 shadow-sm">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-apple-bg text-apple-blue">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-2xl font-semibold">Instructor Analytics</h1>
          <p className="mt-2 text-sm text-apple-gray">
            Enter your <code className="text-apple-blue">ADMIN_EXPORT_KEY</code> to view student signups, lesson
            drop-off rates, failed coding problems, and cohort leads.
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void fetchDashboard(keyInput);
            }}
            className="mt-5 space-y-3"
          >
            <div className="relative">
              <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-apple-gray" />
              <input
                type="password"
                required
                value={keyInput}
                onChange={(e) => setKeyInput(e.target.value)}
                placeholder="Paste ADMIN_EXPORT_KEY..."
                className="w-full rounded-2xl border border-black/[0.1] bg-apple-bg/50 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-apple-blue focus:bg-white"
              />
            </div>
            {error && <p className="text-xs font-medium text-[#d70015]">{error}</p>}
            <button type="submit" disabled={loading} className="btn btn-primary w-full">
              {loading ? 'Unlocking...' : 'Open Instructor Dashboard'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full space-y-8 pb-20">
      <PageHeader
        eyebrow="Instructor Dashboard"
        title="Creator Insights & Leads"
        subtitle="Real-time view into what learners watch, where they drop off, which problems trip them up, and who applied for cohorts."
      />

      {/* Top KPI Cards */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
        <div className="rounded-3xl bg-apple-bg p-5">
          <Users className="h-5 w-5 text-apple-blue" />
          <p className="mt-3 text-3xl font-bold">{data.summary.total_students}</p>
          <p className="text-xs text-apple-gray">Registered Students</p>
        </div>
        <div className="rounded-3xl bg-apple-bg p-5">
          <GraduationCap className="h-5 w-5 text-[#2cbb5d]" />
          <p className="mt-3 text-3xl font-bold">{data.summary.total_leads}</p>
          <p className="text-xs text-apple-gray">Cohort Waitlist Leads</p>
        </div>
        <div className="rounded-3xl bg-apple-bg p-5">
          <Video className="h-5 w-5 text-[#7b61ff]" />
          <p className="mt-3 text-3xl font-bold">{data.summary.total_views}</p>
          <p className="text-xs text-apple-gray">Video Lesson Views</p>
        </div>
        <div className="rounded-3xl bg-apple-bg p-5">
          <CheckCircle2 className="h-5 w-5 text-[#008c7a]" />
          <p className="mt-3 text-3xl font-bold">{data.summary.total_completions}</p>
          <p className="text-xs text-apple-gray">Lessons Completed</p>
        </div>
        <div className="rounded-3xl bg-apple-bg p-5">
          <Code2 className="h-5 w-5 text-[#ff9500]" />
          <p className="mt-3 text-3xl font-bold">{data.summary.total_solved}</p>
          <p className="text-xs text-apple-gray">IDE Problems Solved</p>
        </div>
        <div className="rounded-3xl bg-apple-bg p-5">
          <BarChart3 className="h-5 w-5 text-[#ff375f]" />
          <p className="mt-3 text-3xl font-bold">{data.summary.active_7d}</p>
          <p className="text-xs text-apple-gray">Active Learners (7d)</p>
        </div>
      </section>

      {/* Toolbar: Tabs & CSV Downloads */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex rounded-full bg-apple-bg p-1">
          {([
            ['insights', 'Drop-Off & Video Ideas'],
            ['leads', `Cohort Leads (${data.leads.length})`],
            ['students', `Students (${data.students.length})`],
          ] as const).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`whitespace-nowrap rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                tab === key ? 'bg-white text-apple-text shadow-sm' : 'text-apple-gray hover:text-apple-text'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-2">
          <a
            href={`/api/admin/students?key=${encodeURIComponent(adminKey)}`}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-apple-bg px-4 py-2 text-xs font-semibold text-apple-text hover:bg-[#e5e5ea]"
          >
            <Download className="h-3.5 w-3.5" /> Students CSV
          </a>
          <a
            href={`/api/admin/students?type=leads&key=${encodeURIComponent(adminKey)}`}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-apple-blue px-4 py-2 text-xs font-semibold text-white hover:bg-apple-bluehover"
          >
            <Download className="h-3.5 w-3.5" /> Cohort Leads CSV
          </a>
        </div>
      </div>

      {tab === 'insights' && (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Lesson Drop-Off Analytics */}
          <section className="rounded-3xl border border-black/[0.06] bg-white p-6 shadow-sm lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-apple-blue">
                  <TrendingDown className="h-4 w-4" /> Lesson Drop-Off Funnel
                </span>
                <h2 className="mt-1 text-xl font-semibold">Started vs Completed by Lesson</h2>
              </div>
              <select
                value={courseFilter}
                onChange={(e) => setCourseFilter(e.target.value)}
                className="rounded-xl border border-black/[0.08] bg-apple-bg px-3 py-1.5 text-xs font-semibold"
              >
                <option value="ALL">All Courses</option>
                {courseSlugs.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            {filteredLessons.length === 0 ? (
              <p className="py-12 text-center text-sm text-apple-gray">
                No signed-in watch telemetry recorded yet. As students watch lessons, completion vs drop-off rates
                appear here automatically.
              </p>
            ) : (
              <div className="mt-5 max-h-[460px] space-y-3 overflow-y-auto pr-1">
                {filteredLessons.map((l) => {
                  const pct = l.started_users > 0 ? Math.round((l.completed_users / l.started_users) * 100) : 0;
                  return (
                    <div key={`${l.course_slug}-${l.lesson_id}`} className="rounded-2xl bg-apple-bg/60 p-3.5">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-apple-text">
                          [{l.course_title}] Ep {l.lesson_number}: {l.lesson_title}
                        </span>
                        <span className="text-apple-gray">
                          {l.completed_users}/{l.started_users} finished ({pct}%) · {l.total_views} views
                        </span>
                      </div>
                      <div className="mt-2 h-2 overflow-hidden rounded-full bg-white">
                        <div className="h-full rounded-full bg-[#2cbb5d]" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Hardest Problems (Video Idea Generator) */}
          <section className="rounded-3xl border border-black/[0.06] bg-white p-6 shadow-sm lg:col-span-5">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#d98200]">
              <AlertTriangle className="h-4 w-4" /> Next YouTube Video Ideas
            </span>
            <h2 className="mt-1 text-xl font-semibold">Most Failed Coding Problems</h2>
            <p className="mt-1 text-xs text-apple-gray">
              Problems with the highest fail rates indicate great opportunities for explainer videos.
            </p>

            {data.problemStats.length === 0 ? (
              <p className="py-12 text-center text-sm text-apple-gray">
                No coding problem submissions logged yet. Attempts are tracked when signed-in students click{' '}
                <strong>Submit</strong>.
              </p>
            ) : (
              <div className="mt-5 space-y-2.5">
                {data.problemStats.map((ps) => {
                  const failRate =
                    ps.total_attempts > 0 ? Math.round((ps.failed_attempts / ps.total_attempts) * 100) : 0;
                  return (
                    <Link
                      key={ps.problem_id}
                      to={`/practice/${ps.problem_id}`}
                      className="flex items-center justify-between gap-3 rounded-2xl bg-apple-bg/60 px-4 py-3 transition hover:bg-apple-bg"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-apple-text">
                          {problemTitleMap.get(ps.problem_id) ?? ps.problem_id}
                        </p>
                        <p className="text-xs text-apple-gray">
                          {ps.failed_attempts} failed / {ps.total_attempts} runs ({ps.unique_users} users)
                        </p>
                      </div>
                      <span className="shrink-0 rounded-full bg-[#ffe8ed] px-2.5 py-1 text-xs font-semibold text-[#d91b42]">
                        {failRate}% fail
                      </span>
                    </Link>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      )}

      {tab === 'leads' && (
        <section className="overflow-hidden rounded-3xl border border-black/[0.06] bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-black/[0.06] bg-[#fafafa] text-xs uppercase tracking-wider text-apple-gray">
                <tr>
                  <th className="px-5 py-3.5">Applicant</th>
                  <th className="px-4 py-3.5">Cohort</th>
                  <th className="px-4 py-3.5">Background</th>
                  <th className="px-4 py-3.5">WhatsApp</th>
                  <th className="px-5 py-3.5">Submitted</th>
                </tr>
              </thead>
              <tbody>
                {data.leads.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-12 text-center text-apple-gray">
                      No cohort waitlist applications yet.
                    </td>
                  </tr>
                )}
                {data.leads.map((l) => (
                  <tr key={l.id} className="border-b border-black/[0.04]">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-apple-text">{l.name}</p>
                      <p className="text-xs text-apple-gray">{l.email}</p>
                      {l.notes && <p className="mt-1 text-xs italic text-apple-gray">&ldquo;{l.notes}&rdquo;</p>}
                    </td>
                    <td className="px-4 py-3.5 font-medium">{l.training_title}</td>
                    <td className="px-4 py-3.5 text-xs text-apple-gray">{l.experience || '-'}</td>
                    <td className="px-4 py-3.5 text-xs">{l.whatsapp || '-'}</td>
                    <td className="px-5 py-3.5 text-xs text-apple-gray">
                      {new Date(l.created_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {tab === 'students' && (
        <section className="overflow-hidden rounded-3xl border border-black/[0.06] bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-black/[0.06] bg-[#fafafa] text-xs uppercase tracking-wider text-apple-gray">
                <tr>
                  <th className="px-5 py-3.5">Student</th>
                  <th className="px-4 py-3.5">Goal</th>
                  <th className="px-4 py-3.5">Videos Watched</th>
                  <th className="px-4 py-3.5">Completed</th>
                  <th className="px-4 py-3.5">IDE Solved</th>
                  <th className="px-5 py-3.5">Joined</th>
                </tr>
              </thead>
              <tbody>
                {data.students.map((s) => (
                  <tr key={s.id} className="border-b border-black/[0.04]">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold">{s.name}</p>
                      <p className="text-xs text-apple-gray">{s.email}</p>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-apple-gray">{s.goal || '-'}</td>
                    <td className="px-4 py-3.5 font-semibold">{s.videos_watched}</td>
                    <td className="px-4 py-3.5 font-semibold text-[#008c7a]">{s.lessons_completed}</td>
                    <td className="px-4 py-3.5 font-semibold text-apple-blue">{s.problems_solved}</td>
                    <td className="px-5 py-3.5 text-xs text-apple-gray">
                      {new Date(s.joined_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
