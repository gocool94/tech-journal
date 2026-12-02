import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  BarChart3,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Code2,
  Copy,
  Download,
  ExternalLink,
  Film,
  GraduationCap,
  Loader2,
  Lock,
  LogOut,
  Mail,
  ShieldAlert,
  TrendingDown,
  Users,
  Video,
} from 'lucide-react';
import { TRACK_DOMAINS, lessonCount, type TrackDomain } from '../data/learning';
import { problems } from '../data/problems';
import { auth, useAuth } from '../lib/auth';
import { useCourses } from '../lib/videosCsv';
import { PageHeader } from '../components/motion';

const INSTRUCTOR_EMAIL = 'techjournal4u@gmail.com';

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

export default function Admin() {
  const user = useAuth();
  const isAuthorized = user?.email.trim().toLowerCase() === INSTRUCTOR_EMAIL;

  const [email, setEmail] = useState(INSTRUCTOR_EMAIL);
  const [password, setPassword] = useState('');
  const [signingIn, setSigningIn] = useState(false);

  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [courseFilter, setCourseFilter] = useState('ALL');
  const [tab, setTab] = useState<'insights' | 'leads' | 'students' | 'youtube'>('insights');
  const { topics: courseTracks } = useCourses();
  const [plannerDomain, setPlannerDomain] = useState<'All' | TrackDomain>('All');
  const [missingOnly, setMissingOnly] = useState(false);
  const [expandedTrack, setExpandedTrack] = useState<string | null>('sql');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const plannerSummary = useMemo(() => {
    let totalEpisodes = 0;
    let recordedEpisodes = 0;
    for (const track of courseTracks) {
      totalEpisodes += lessonCount(track);
      for (const l of track.lessons) {
        if (l.videoUrl || l.videoId) recordedEpisodes += 1;
      }
    }
    return {
      totalTracks: courseTracks.length,
      totalEpisodes,
      recordedEpisodes,
      pendingEpisodes: Math.max(0, totalEpisodes - recordedEpisodes),
    };
  }, [courseTracks]);

  const filteredPlannerTracks = useMemo(() => {
    return courseTracks.filter((track) => {
      if (plannerDomain !== 'All' && track.domain !== plannerDomain) return false;
      if (missingOnly && track.lessons.every((l) => Boolean(l.videoUrl || l.videoId))) return false;
      return true;
    });
  }, [courseTracks, plannerDomain, missingOnly]);

  const copyCsvRow = async (key: string, row: string) => {
    try {
      await navigator.clipboard.writeText(row);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey((curr) => (curr === key ? null : curr)), 1800);
    } catch {
      // Clipboard blocked in headless/restricted context
    }
  };

  const fetchDashboard = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/admin/students?format=dashboard', {
        credentials: 'include',
      });
      if (!res.ok) {
        const json = (await res.json().catch(() => ({}))) as { error?: string };
        setData(null);
        setError(json.error || 'Could not load instructor analytics.');
        return;
      }
      const json = (await res.json()) as DashboardData;
      setData(json);
    } catch {
      setError('Failed to connect to instructor analytics endpoint.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthorized) {
      void fetchDashboard();
    } else {
      setData(null);
    }
  }, [isAuthorized]);

  const handleInstructorSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSigningIn(true);
    const res = await auth.signIn({ email: email.trim(), password });
    setSigningIn(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setPassword('');
  };

  const problemTitleMap = new Map(problems.map((p) => [p.id, `#${p.number} ${p.title}`]));

  const courseSlugs = data
    ? Array.from(new Set(data.lessonStats.map((l) => l.course_slug)))
    : [];
  const filteredLessons = data
    ? data.lessonStats.filter((l) => courseFilter === 'ALL' || l.course_slug === courseFilter)
    : [];

  // Gate 1: Not signed in -> Instructor Sign-In Form
  if (!user) {
    return (
      <div className="mx-auto max-w-md py-16">
        <div className="rounded-3xl border border-black/[0.06] bg-white p-8 shadow-sm">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-apple-bg text-apple-blue">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-2xl font-semibold">Instructor Sign In</h1>
          <p className="mt-2 text-sm text-apple-gray">
            Sign in with the authorized instructor account (<code className="text-apple-blue">{INSTRUCTOR_EMAIL}</code>)
            to access analytics, cohort leads, and student tracking.
          </p>
          <form onSubmit={handleInstructorSignIn} className="mt-5 space-y-3.5">
            <div>
              <label className="block text-xs font-semibold text-apple-text">Instructor Email</label>
              <div className="relative mt-1.5">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-apple-gray" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={INSTRUCTOR_EMAIL}
                  className="w-full rounded-2xl border border-black/[0.1] bg-apple-bg/50 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-apple-blue focus:bg-white"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-apple-text">Password</label>
              <div className="relative mt-1.5">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-apple-gray" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full rounded-2xl border border-black/[0.1] bg-apple-bg/50 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-apple-blue focus:bg-white"
                />
              </div>
            </div>
            {error && <p className="rounded-xl bg-[#fff2f2] px-3 py-2 text-xs font-medium text-[#d70015]">{error}</p>}
            <button type="submit" disabled={signingIn} className="btn btn-primary w-full disabled:opacity-60">
              {signingIn ? 'Signing in...' : 'Sign In to Admin Panel'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // Gate 2: Signed in with a different (non-admin) email
  if (!isAuthorized) {
    return (
      <div className="mx-auto max-w-md py-16">
        <div className="rounded-3xl border border-black/[0.06] bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#fff2f2] text-[#d70015]">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-2xl font-semibold">Access Restricted</h1>
          <p className="mt-2 text-sm text-apple-gray">
            You are currently signed in as <strong className="text-apple-text">{user.email}</strong>. The Instructor
            Dashboard opens only for <code className="text-apple-blue">{INSTRUCTOR_EMAIL}</code>.
          </p>
          <div className="mt-6 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={() => void auth.signOut()}
              className="btn btn-primary w-full"
            >
              <LogOut className="h-4 w-4" /> Sign Out &amp; Switch Account
            </button>
            <Link to="/" className="btn btn-ghost w-full">
              Back to Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (loading && !data) {
    return (
      <div className="flex min-h-[55vh] w-full flex-col items-center justify-center gap-3 text-sm text-apple-gray">
        <Loader2 className="h-6 w-6 animate-spin text-apple-blue" />
        <p>Loading instructor analytics...</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="mx-auto max-w-md py-16 text-center">
        <p className="text-sm font-medium text-[#d70015]">{error || 'Unable to load dashboard.'}</p>
        <button type="button" onClick={() => void fetchDashboard()} className="btn btn-primary mt-4">
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="w-full space-y-8 pb-20">
      <PageHeader
        eyebrow={`Instructor Dashboard · ${user.email}`}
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
        <div className="flex flex-wrap rounded-2xl bg-apple-bg p-1 sm:rounded-full">
          {([
            ['insights', 'Drop-Off & Video Ideas'],
            ['youtube', `YouTube Planner (${plannerSummary.totalTracks})`],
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
            href="/api/admin/students"
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-apple-bg px-4 py-2 text-xs font-semibold text-apple-text hover:bg-[#e5e5ea]"
          >
            <Download className="h-3.5 w-3.5" /> Students CSV
          </a>
          <a
            href="/api/admin/students?type=leads"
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

      {tab === 'youtube' && (
        <div className="space-y-6">
          <section className="grid gap-4 sm:grid-cols-4">
            <div className="rounded-3xl bg-apple-bg p-5">
              <Film className="h-5 w-5 text-apple-blue" />
              <p className="mt-2 text-2xl font-bold">{plannerSummary.totalTracks}</p>
              <p className="text-xs text-apple-gray">Complete Course Tracks</p>
            </div>
            <div className="rounded-3xl bg-apple-bg p-5">
              <Video className="h-5 w-5 text-[#7b61ff]" />
              <p className="mt-2 text-2xl font-bold">{plannerSummary.totalEpisodes}</p>
              <p className="text-xs text-apple-gray">Total Planned Episodes</p>
            </div>
            <div className="rounded-3xl bg-[#e8f5e9] p-5">
              <CheckCircle2 className="h-5 w-5 text-[#248a3d]" />
              <p className="mt-2 text-2xl font-bold text-[#248a3d]">{plannerSummary.recordedEpisodes}</p>
              <p className="text-xs text-[#248a3d]">Uploaded on YouTube</p>
            </div>
            <div className="rounded-3xl bg-[#fff3e0] p-5">
              <AlertTriangle className="h-5 w-5 text-[#c93400]" />
              <p className="mt-2 text-2xl font-bold text-[#c93400]">{plannerSummary.pendingEpisodes}</p>
              <p className="text-xs text-[#c93400]">Episodes Left to Record</p>
            </div>
          </section>

          <section className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-black/[0.06] bg-white p-4 shadow-sm">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setPlannerDomain('All')}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  plannerDomain === 'All'
                    ? 'bg-apple-text text-white'
                    : 'bg-apple-bg text-apple-gray hover:text-apple-text'
                }`}
              >
                All Domains ({courseTracks.length})
              </button>
              {TRACK_DOMAINS.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setPlannerDomain(d)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    plannerDomain === d
                      ? 'bg-apple-blue text-white'
                      : 'bg-apple-bg text-apple-gray hover:text-apple-text'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>

            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-apple-text">
              <input
                type="checkbox"
                checked={missingOnly}
                onChange={(e) => setMissingOnly(e.target.checked)}
                className="h-4 w-4 accent-apple-blue"
              />
              Show tracks needing videos only
            </label>
          </section>

          <section className="space-y-3">
            {filteredPlannerTracks.map((track) => {
              const total = lessonCount(track);
              const recorded = track.lessons.filter((l) => Boolean(l.videoUrl || l.videoId)).length;
              const isExpanded = expandedTrack === track.slug;
              const pct = total > 0 ? Math.round((recorded / total) * 100) : 0;

              return (
                <div
                  key={track.slug}
                  className="overflow-hidden rounded-3xl border border-black/[0.06] bg-white shadow-sm"
                >
                  <button
                    type="button"
                    onClick={() => setExpandedTrack(isExpanded ? null : track.slug)}
                    className="flex w-full flex-wrap items-center justify-between gap-4 p-5 text-left transition hover:bg-[#fafafa]"
                  >
                    <div className="flex items-center gap-3">
                      {isExpanded ? (
                        <ChevronDown className="h-4 w-4 text-apple-gray" />
                      ) : (
                        <ChevronRight className="h-4 w-4 text-apple-gray" />
                      )}
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-base font-semibold text-apple-text">{track.title}</span>
                          <span className="rounded-full bg-apple-bg px-2.5 py-0.5 text-[11px] font-semibold text-apple-gray">
                            {track.domain}
                          </span>
                          <span className="rounded-full bg-[#e8f1fd] px-2.5 py-0.5 text-[11px] font-semibold text-apple-blue">
                            {track.level}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-apple-gray">
                          Slug: <code>{track.slug}</code> · {track.blurb}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="text-sm font-bold text-apple-text">
                          {recorded} / {total} recorded
                        </p>
                        <div className="mt-1 h-1.5 w-28 overflow-hidden rounded-full bg-apple-bg">
                          <div
                            className={`h-full rounded-full ${recorded === total ? 'bg-[#248a3d]' : 'bg-apple-blue'}`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                      <Link
                        to={`/learn/${track.slug}`}
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1 rounded-full bg-apple-bg px-3 py-1.5 text-xs font-semibold text-apple-text hover:bg-[#e5e5ea]"
                      >
                        View <ExternalLink className="h-3 w-3" />
                      </Link>
                    </div>
                  </button>

                  {isExpanded && (
                    <div className="border-t border-black/[0.06] bg-[#fafafa] p-5">
                      <p className="mb-3 text-xs text-apple-gray">
                        Paste uploaded YouTube links into <code className="font-semibold text-apple-text">src/data/videos.csv</code> using the CSV row template button on any pending episode.
                      </p>
                      <div className="space-y-2">
                        {track.lessons.map((lesson) => {
                          const hasVideo = Boolean(lesson.videoUrl || lesson.videoId);
                          const rowKey = `${track.slug}-${lesson.number}`;
                          const escTitle = lesson.title.replace(/"/g, '""');
                          const escSummary = lesson.summary.replace(/"/g, '""');
                          const csvTemplate = `${track.slug},${lesson.number},"${escTitle}",${lesson.duration},https://www.youtube.com/watch?v=PASTE_ID,"${escSummary}"`;
                          return (
                            <div
                              key={lesson.id}
                              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-black/[0.05] bg-white px-4 py-3 text-xs"
                            >
                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="font-bold text-apple-text">
                                    Ep {lesson.number}: {lesson.title}
                                  </span>
                                  {lesson.stage && (
                                    <span className="rounded-full bg-apple-bg px-2 py-0.5 text-[10px] font-semibold text-apple-gray">
                                      {lesson.stage}
                                    </span>
                                  )}
                                  <span className="text-apple-gray">{lesson.duration}</span>
                                </div>
                                <p className="mt-1 truncate text-[11px] text-apple-gray">{lesson.summary}</p>
                              </div>

                              <div className="flex items-center gap-2">
                                {hasVideo ? (
                                  <span className="inline-flex items-center gap-1 rounded-full bg-[#e8f5e9] px-3 py-1 font-semibold text-[#248a3d]">
                                    <CheckCircle2 className="h-3.5 w-3.5" /> Recorded
                                  </span>
                                ) : (
                                  <>
                                    <span className="rounded-full bg-[#fff3e0] px-2.5 py-1 font-semibold text-[#c93400]">
                                      Needs Recording
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => void copyCsvRow(rowKey, csvTemplate)}
                                      className="inline-flex items-center gap-1 rounded-full bg-apple-blue px-3 py-1 font-semibold text-white hover:bg-apple-bluehover"
                                    >
                                      {copiedKey === rowKey ? (
                                        <>
                                          <Check className="h-3 w-3" /> Copied CSV
                                        </>
                                      ) : (
                                        <>
                                          <Copy className="h-3 w-3" /> Copy CSV Row
                                        </>
                                      )}
                                    </button>
                                  </>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </section>
        </div>
      )}
    </div>
  );
}
