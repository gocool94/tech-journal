import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Code2,
  Eye,
  Flame,
  GraduationCap,
  History,
  PlayCircle,
  Sparkles,
  Trash2,
  User,
  UserCheck,
} from 'lucide-react';
import { openAuthModal, useAuth } from '../lib/auth';
import { lessonKey, progress, streak, useProgress } from '../lib/progress';
import { useCourses } from '../lib/videosCsv';
import { lessonCount } from '../data/learning';
import { problems } from '../data/problems';
import { Reveal, Words, ease } from '../components/motion';

function formatWatchTime(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

export default function MyLearning() {
  const user = useAuth();
  const p = useProgress();
  const { topics } = useCourses();
  const [courseFilter, setCourseFilter] = useState<string>('ALL');

  const days = streak(p.days);
  const totalLessonsAll = topics.reduce((sum, t) => sum + lessonCount(t), 0);

  // Build per-course summary of every course the user has started/watched
  const startedCourses = useMemo(() => {
    return topics
      .map((topic) => {
        const watchedEntries = p.history.filter((h) => h.courseSlug === topic.slug);
        const completedCount = topic.lessons.filter((l) =>
          p.lessons.includes(lessonKey(topic.slug, l.id)),
        ).length;
        const watchedCount = watchedEntries.length;
        const total = topic.lessons.length;
        const pct = total > 0 ? Math.round((completedCount / total) * 100) : 0;
        const watchedPct = total > 0 ? Math.round((watchedCount / total) * 100) : 0;
        const latest = watchedEntries[0];
        const nextUnfinished =
          topic.lessons.find((l) => !p.lessons.includes(lessonKey(topic.slug, l.id))) ??
          topic.lessons[0];

        return {
          topic,
          watchedCount,
          completedCount,
          total,
          pct,
          watchedPct,
          latest,
          nextUnfinished,
        };
      })
      .filter((c) => c.watchedCount > 0 || c.completedCount > 0)
      .sort((a, b) =>
        (b.latest?.lastWatchedAt ?? '').localeCompare(a.latest?.lastWatchedAt ?? ''),
      );
  }, [topics, p.history, p.lessons]);

  const filteredHistory = useMemo(() => {
    if (courseFilter === 'ALL') return p.history;
    return p.history.filter((h) => h.courseSlug === courseFilter);
  }, [p.history, courseFilter]);

  const historyCourses = useMemo(() => {
    const map = new Map<string, string>();
    for (const h of p.history) {
      if (!map.has(h.courseSlug)) map.set(h.courseSlug, h.courseTitle);
    }
    return Array.from(map.entries());
  }, [p.history]);

  if (!user) {
    return (
      <div className="mx-auto max-w-lg py-16 sm:py-24">
        <div className="rounded-3xl border border-black/[0.06] bg-white p-8 text-center shadow-sm sm:p-10">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-apple-bg text-apple-blue">
            <User className="h-7 w-7" />
          </div>
          <h1 className="mt-5 text-3xl font-semibold tracking-tight text-apple-text">
            Sign in to view My Learning
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-apple-gray">
            Create a free Tech Journal account or sign in to unlock your personal watch history, course completion
            tracking, solved Python &amp; DuckDB SQL challenges, and daily study streak across devices.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => openAuthModal('signin')}
              className="btn btn-primary"
            >
              <UserCheck className="h-4 w-4" /> Sign In
            </button>
            <button
              type="button"
              onClick={() => openAuthModal('signup')}
              className="btn btn-ghost"
            >
              Create Free Account
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-10 py-6 sm:py-10">
      {/* Top Personalized Header */}
      <section className="relative overflow-hidden rounded-[2.25rem] bg-[#141417] p-7 text-white shadow-xl sm:p-10">
        <div className="pointer-events-none absolute -right-16 -top-16 h-72 w-72 rounded-full bg-apple-blue/25 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 left-1/4 h-56 w-56 rounded-full bg-[#7b61ff]/20 blur-3xl" />

        <div className="relative grid items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <motion.span
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease }}
              className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-[#2997ff]"
            >
              <Sparkles className="h-3.5 w-3.5" />
              {user ? `Signed in as ${user.name} (${user.email})` : 'Guest Learning Session'}
            </motion.span>

            <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-5xl">
              <Words text={user ? `${user.name.split(' ')[0]}’s Watch History & Courses.` : 'My Learning & Watch History.'} />
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/70 sm:text-base">
              Every video you open and every course you study is automatically tracked here so you can resume right where you stopped.
            </p>

            {!user && (
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => openAuthModal('signup')}
                  className="btn btn-primary !py-2.5 text-xs sm:text-sm"
                >
                  <UserCheck className="h-4 w-4" />
                  Create Free Account to Save History
                </button>
                <button
                  type="button"
                  onClick={() => openAuthModal('signin')}
                  className="rounded-full border border-white/25 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-white/10 sm:text-sm"
                >
                  Sign In
                </button>
              </div>
            )}
          </div>

          {/* 4 Activity Stat Tiles */}
          <div className="grid grid-cols-2 gap-3 lg:col-span-5">
            <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-4 backdrop-blur">
              <div className="flex items-center justify-between text-xs text-white/60">
                <span>Videos Seen</span>
                <Eye className="h-4 w-4 text-[#2997ff]" />
              </div>
              <p className="mt-2 text-3xl font-bold">{p.history.length}</p>
              <p className="mt-0.5 text-[11px] text-white/50">Unique lessons watched</p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-4 backdrop-blur">
              <div className="flex items-center justify-between text-xs text-white/60">
                <span>Courses Started</span>
                <GraduationCap className="h-4 w-4 text-[#30d158]" />
              </div>
              <p className="mt-2 text-3xl font-bold">
                {startedCourses.length}
                <span className="text-base font-normal text-white/50">/{topics.length}</span>
              </p>
              <p className="mt-0.5 text-[11px] text-white/50">Active tracks</p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-4 backdrop-blur">
              <div className="flex items-center justify-between text-xs text-white/60">
                <span>Completed</span>
                <CheckCircle2 className="h-4 w-4 text-[#30d158]" />
              </div>
              <p className="mt-2 text-3xl font-bold">
                {p.lessons.length}
                <span className="text-base font-normal text-white/50">/{totalLessonsAll}</span>
              </p>
              <p className="mt-0.5 text-[11px] text-white/50">Lessons finished</p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-4 backdrop-blur">
              <div className="flex items-center justify-between text-xs text-white/60">
                <span>Streak &amp; IDE</span>
                <Flame className="h-4 w-4 text-[#ff9500]" />
              </div>
              <p className="mt-2 text-3xl font-bold">{days}d</p>
              <p className="mt-0.5 text-[11px] text-white/50">
                {p.solved.length}/{problems.length} problems solved
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 1: Courses You Have Started */}
      <section>
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-apple-blue">
              Enrolled &amp; Active Tracks
            </p>
            <h2 className="mt-1 text-2xl font-semibold sm:text-3xl">Courses You’ve Watched</h2>
          </div>
          <Link to="/learn" className="link text-sm font-semibold">
            Browse all courses <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {startedCourses.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-apple-line bg-apple-bg/50 p-10 text-center">
            <GraduationCap className="mx-auto h-10 w-10 text-apple-blue" />
            <h3 className="mt-3 text-lg font-semibold">You haven’t watched any course videos yet</h3>
            <p className="mx-auto mt-1 max-w-md text-sm text-apple-gray">
              Open any lesson in Python (67 videos), Data Engineering, or SQL—your watch history will start tracking automatically.
            </p>
            <Link to="/learn/python" className="btn btn-primary mt-5 !py-2.5 text-sm">
              Start Python Lesson 1 <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {startedCourses.map((c, idx) => (
              <Reveal key={c.topic.slug} delay={idx * 0.05} y={16}>
                <div className="flex h-full flex-col justify-between rounded-3xl border border-black/[0.08] bg-white p-6 shadow-sm transition hover:shadow-md">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full bg-apple-blue/10 px-3 py-1 text-xs font-semibold text-apple-blue">
                        {c.watchedCount} video{c.watchedCount === 1 ? '' : 's'} seen
                      </span>
                      <span className="text-xs font-semibold text-[#248a3d]">
                        {c.completedCount}/{c.total} completed
                      </span>
                    </div>

                    <h3 className="mt-3 text-xl font-semibold text-apple-text">{c.topic.title}</h3>
                    {c.latest && (
                      <p className="mt-1.5 text-xs text-apple-gray">
                        Last watched: <strong className="text-apple-text">Lesson {c.latest.lessonNumber}</strong> ·{' '}
                        {formatWatchTime(c.latest.lastWatchedAt)}
                      </p>
                    )}

                    {/* Dual Progress Bar: Watched vs Completed */}
                    <div className="mt-4 space-y-1.5">
                      <div className="flex justify-between text-xs">
                        <span className="text-apple-gray">Completion</span>
                        <span className="font-semibold text-apple-text">{c.pct}%</span>
                      </div>
                      <div className="relative h-2 overflow-hidden rounded-full bg-apple-bg">
                        <div
                          className="absolute inset-y-0 left-0 rounded-full bg-apple-blue/25 transition-all duration-500"
                          style={{ width: `${c.watchedPct}%` }}
                        />
                        <div
                          className="relative h-full rounded-full bg-apple-blue transition-all duration-500"
                          style={{ width: `${c.pct}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 flex flex-wrap gap-2 pt-2">
                    <Link
                      to={`/learn/${c.topic.slug}/${c.latest?.lessonId ?? c.nextUnfinished.id}`}
                      className="btn btn-primary flex-1 justify-between !px-4 !py-2.5 text-xs"
                    >
                      <span>Resume Lesson {c.latest?.lessonNumber ?? c.nextUnfinished.number}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        )}
      </section>

      {/* SECTION 2: Chronological Watched Videos History */}
      <section>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-apple-blue">
              Video Activity Log
            </p>
            <h2 className="mt-1 text-2xl font-semibold sm:text-3xl">Watched Videos History</h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {historyCourses.length > 1 && (
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setCourseFilter('ALL')}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    courseFilter === 'ALL'
                      ? 'bg-apple-text text-white'
                      : 'bg-apple-bg text-apple-gray hover:text-apple-text'
                  }`}
                >
                  All ({p.history.length})
                </button>
                {historyCourses.map(([slug, title]) => (
                  <button
                    key={slug}
                    type="button"
                    onClick={() => setCourseFilter(slug)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                      courseFilter === slug
                        ? 'bg-apple-text text-white'
                        : 'bg-apple-bg text-apple-gray hover:text-apple-text'
                    }`}
                  >
                    {title}
                  </button>
                ))}
              </div>
            )}

            {p.history.length > 0 && (
              <button
                type="button"
                onClick={() => progress.clearHistory()}
                className="inline-flex items-center gap-1.5 rounded-full border border-black/10 px-3.5 py-1.5 text-xs font-semibold text-apple-gray transition hover:border-[#d70015]/30 hover:text-[#d70015]"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear History
              </button>
            )}
          </div>
        </div>

        {filteredHistory.length === 0 ? (
          <div className="card p-8 text-center text-sm text-apple-gray">
            <History className="mx-auto mb-2 h-6 w-6 text-apple-gray" />
            No videos watched in this filter yet.
          </div>
        ) : (
          <div className="space-y-3">
            {filteredHistory.map((item) => (
              <div
                key={item.key}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-black/[0.07] bg-white p-4 shadow-sm transition hover:border-apple-blue/40 hover:shadow-md sm:flex-row sm:items-center sm:px-6"
              >
                <div className="flex items-start gap-4">
                  <div
                    className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${
                      item.completed
                        ? 'bg-[#e8f5e9] text-[#248a3d]'
                        : 'bg-apple-blue/10 text-apple-blue'
                    }`}
                  >
                    {item.completed ? (
                      <CheckCircle2 className="h-5 w-5" />
                    ) : (
                      <PlayCircle className="h-5 w-5" />
                    )}
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="rounded-full bg-apple-bg px-2.5 py-0.5 font-semibold text-apple-text">
                        {item.courseTitle}
                      </span>
                      <span className="font-semibold text-apple-blue">
                        Lesson {item.lessonNumber}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-semibold ${
                          item.completed
                            ? 'bg-[#e8f5e9] text-[#248a3d]'
                            : 'bg-[#fff3e0] text-[#c93400]'
                        }`}
                      >
                        {item.completed ? 'Completed' : 'Watched'}
                      </span>
                      {item.watchCount > 1 && (
                        <span className="text-apple-gray">Viewed {item.watchCount}×</span>
                      )}
                    </div>

                    <h3 className="mt-1 text-base font-semibold text-apple-text">
                      {item.lessonTitle}
                    </h3>
                    <p className="mt-0.5 inline-flex items-center gap-1.5 text-xs text-apple-gray">
                      <Clock className="h-3.5 w-3.5" />
                      Last viewed {formatWatchTime(item.lastWatchedAt)}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => progress.toggleLesson(item.key)}
                    className="rounded-full bg-apple-bg px-3.5 py-2 text-xs font-semibold text-apple-text transition hover:bg-[#ececf0]"
                  >
                    {item.completed ? 'Unmark Complete' : 'Mark Complete'}
                  </button>
                  <Link
                    to={`/learn/${item.courseSlug}/${item.lessonId}`}
                    className="btn btn-primary !px-4 !py-2 text-xs"
                  >
                    Watch Again <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Quick Link to Practice IDE */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-apple-bg px-6 py-5">
        <div className="flex items-center gap-3">
          <Code2 className="h-5 w-5 text-apple-blue" />
          <span className="text-sm font-semibold text-apple-text">
            You’ve solved {p.solved.length} of {problems.length} coding problems in the Practice Arena.
          </span>
        </div>
        <Link to="/practice" className="btn btn-dark !px-5 !py-2.5 text-xs">
          Continue Practicing <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </section>
    </div>
  );
}
