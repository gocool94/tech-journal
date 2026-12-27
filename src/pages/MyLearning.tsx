import { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Award,
  Brain,
  Briefcase,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Code2,
  Compass,
  FileText,
  Flame,
  GraduationCap,
  History,
  Layers,
  PlayCircle,
  Radar,
  Rocket,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Target,
  Trash2,
  Trophy,
  User,
  UserCheck,
  Video,
  X,
} from 'lucide-react';
import { openAuthModal, useAuth } from '../lib/auth';
import FlashcardDeck from '../components/FlashcardDeck';
import InterviewConfidenceHub from '../components/InterviewConfidenceHub';
import LearningMomentumHub from '../components/LearningMomentumHub';
import LearningSportArena from '../components/LearningSportArena';
import { lessonKey, progress, streak, useProgress } from '../lib/progress';
import { useCourses } from '../lib/videosCsv';
import { lessonCount } from '../data/learning';
import { problems, type Problem } from '../data/problems';
import roadmapsRaw from '../data/roadmaps.json';
import {
  AMBITION_OPTIONS,
  LEVEL_OPTIONS,
  ROLE_OPTIONS,
  buildCurated2027Plan,
  loadPlannerProfile,
  savePlannerProfile,
  type Planner2027Profile,
  type PlannerAmbition,
  type PlannerLevel,
  type PlannerRole,
} from '../data/planner2027';
import { loadLearningCalendar } from '../data/learningCalendar';
import { loadInterviewPrepState } from '../data/interviewSchedule';
import { loadLearningSportState } from '../data/learningSport';
import { readAllSubmissions } from '../lib/submissions';
import { computeDailyProductivityReport, toLocalDateKey, useDailyActivity } from '../lib/dailyActivity';
import { useMistakeLedger } from '../lib/mistakeLedger';
import { Reveal, Tilt3DCard, Words, ease } from '../components/motion';
import { useSeo } from '../lib/seo';

const ThreeHeroShowcase = lazy(() => import('../components/ThreeHeroShowcase'));
const ResumeBuilder = lazy(() => import('../components/ResumeBuilder'));
const JobPipelineTracker = lazy(() => import('../components/JobPipelineTracker'));
const LearningCalendar = lazy(() => import('../components/LearningCalendar'));
const MistakeAndMasteryHub = lazy(() => import('../components/MistakeAndMasteryHub'));
const KnowledgeVaultHub = lazy(() => import('../components/KnowledgeVaultHub'));

type PortalTab =
  | 'overview'
  | 'calendar'
  | 'mastery'
  | 'interview'
  | 'resume'
  | 'jobs'
  | 'arena'
  | 'recall'
  | 'library';

interface SimpleRoadmap {
  id: string;
  title: string;
  phases: Array<{ branches: Array<{ id: string; topics: string[] }> }>;
}

const ROADMAPS = roadmapsRaw as SimpleRoadmap[];

function formatWatchTime(iso: string): string {
  try {
    return new Date(iso).toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

interface SavedDraftMatch {
  problem: Problem;
  langLabel: string;
}

function findRecentProblemDrafts(solvedIds: Set<string>): SavedDraftMatch[] {
  try {
    const out: SavedDraftMatch[] = [];
    const seen = new Set<string>();
    const probById = new Map(problems.map((p) => [p.id, p]));
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i) ?? '';
      let pid: string | null = null;
      let langLabel = 'Python';
      if (k.startsWith('tj:code:')) {
        const rest = k.slice('tj:code:'.length);
        const lastColon = rest.lastIndexOf(':');
        if (lastColon > 0) {
          pid = rest.slice(0, lastColon);
          const l = rest.slice(lastColon + 1);
          langLabel = l === 'js' ? 'JavaScript' : l === 'rs' ? 'Rust' : l === 'java' ? 'Java' : 'Python 3';
        }
      } else if (k.startsWith('tj:sql:')) {
        pid = k.slice('tj:sql:'.length);
        langLabel = 'DuckDB SQL';
      }
      if (!pid || seen.has(pid) || solvedIds.has(pid)) continue;
      const prob = probById.get(pid);
      const val = localStorage.getItem(k);
      if (prob && val && val.trim().length > 20) {
        seen.add(pid);
        out.push({ problem: prob, langLabel });
      }
    }
    return out.slice(0, 3);
  } catch {
    return [];
  }
}

export default function MyLearning() {
  useSeo({
    title: 'My Learning',
    description: 'Clean workspace for your study calendar, daily productivity score, interview prep, ATS resume studio, and 2027 career plan.',
    path: '/my-learning',
  });

  const user = useAuth();
  const p = useProgress();
  const dailyStore = useDailyActivity(user?.id);
  const mistakes = useMistakeLedger(user?.id);
  const openMistakesCount = useMemo(() => mistakes.filter((m) => !m.mastered).length, [mistakes]);
  const [recallSubTab, setRecallSubTab] = useState<'cards' | 'vault'>('cards');
  const { topics } = useCourses();
  const [searchParams, setSearchParams] = useSearchParams();

  const rawTab = searchParams.get('tab');
  const rawMode = searchParams.get('mode');
  const portalTab: PortalTab =
    rawTab === 'resume' && rawMode === 'confidence'
      ? 'interview'
      : rawTab === 'calendar' ||
          rawTab === 'mastery' ||
        rawTab === 'interview' ||
        rawTab === 'resume' ||
        rawTab === 'jobs' ||
        rawTab === 'arena' ||
        rawTab === 'recall' ||
        rawTab === 'library'
        ? rawTab
        : 'overview';

  const switchPortalTab = (next: PortalTab) => {
    if (next === 'overview') setSearchParams({}, { replace: true });
    else setSearchParams({ tab: next }, { replace: true });
  };

  const [calState, setCalState] = useState(() => loadLearningCalendar(user?.id));
  const [ivState, setIvState] = useState(() => loadInterviewPrepState(user?.id));
  const [spState, setSpState] = useState(() => loadLearningSportState(user?.id));

  useEffect(() => {
    const syncAll = () => {
      setCalState(loadLearningCalendar(user?.id));
      setIvState(loadInterviewPrepState(user?.id));
      setSpState(loadLearningSportState(user?.id));
    };
    syncAll();
    window.addEventListener('tj:calendar-updated', syncAll);
    window.addEventListener('tj:interview-schedule-updated', syncAll);
    window.addEventListener('tj:workspace-synced', syncAll);
    return () => {
      window.removeEventListener('tj:calendar-updated', syncAll);
      window.removeEventListener('tj:interview-schedule-updated', syncAll);
      window.removeEventListener('tj:workspace-synced', syncAll);
    };
  }, [user?.id]);

  const [libraryTab, setLibraryTab] = useState<'courses' | 'history'>('courses');
  const [courseFilter, setCourseFilter] = useState<string>('ALL');

  // 2027 Career Planner State
  const [plannerProfile, setPlannerProfile] = useState<Planner2027Profile | null>(() =>
    loadPlannerProfile(user?.id),
  );
  const [plannerModalOpen, setPlannerModalOpen] = useState(false);
  const [draftAmbition, setDraftAmbition] = useState<PlannerAmbition>(
    plannerProfile?.ambition ?? 'maang-swe',
  );
  const [draftRole, setDraftRole] = useState<PlannerRole>(plannerProfile?.role ?? 'sde');
  const [draftLevel, setDraftLevel] = useState<PlannerLevel>(plannerProfile?.level ?? 'beginner');
  const [draftHours, setDraftHours] = useState<5 | 10 | 15>(plannerProfile?.hoursPerWeek ?? 10);
  const [draftQuarter, setDraftQuarter] = useState<'Q1 2027' | 'Q2 2027' | 'Q3 2027' | 'Q4 2027'>(
    plannerProfile?.targetQuarter ?? 'Q2 2027',
  );

  const openPlannerWizard = () => {
    if (plannerProfile) {
      setDraftAmbition(plannerProfile.ambition);
      setDraftRole(plannerProfile.role);
      setDraftLevel(plannerProfile.level);
      setDraftHours(plannerProfile.hoursPerWeek);
      setDraftQuarter(plannerProfile.targetQuarter);
    }
    setPlannerModalOpen(true);
  };

  const handleSavePlanner = () => {
    const next: Planner2027Profile = {
      ambition: draftAmbition,
      role: draftRole,
      level: draftLevel,
      hoursPerWeek: draftHours,
      targetQuarter: draftQuarter,
      updatedAt: new Date().toISOString(),
    };
    savePlannerProfile(next, user?.id);
    setPlannerProfile(next);
    setPlannerModalOpen(false);
  };

  const curatedPlan = useMemo(
    () => (plannerProfile ? buildCurated2027Plan(plannerProfile, topics) : null),
    [plannerProfile, topics],
  );

  const todayKey = useMemo(() => toLocalDateKey(new Date()), []);
  const problemLookup = useMemo(() => {
    const m = new Map<string, { title: string; category: string; difficulty: string }>();
    for (const pr of problems) m.set(pr.id, { title: pr.title, category: pr.category, difficulty: pr.difficulty });
    return m;
  }, []);

  const todayReport = useMemo(
    () =>
      computeDailyProductivityReport({
        date: todayKey,
        today: todayKey,
        progressState: p,
        calendarState: calState,
        dailyStore,
        submissionsMap: readAllSubmissions(),
        interviewState: ivState,
        sportState: spState,
        plannerProfile,
        problemLookup,
      }),
    [todayKey, p, calState, dailyStore, ivState, spState, plannerProfile, problemLookup],
  );

  const days = streak(p.days);
  const totalLessonsAll = topics.reduce((sum, t) => sum + lessonCount(t), 0);
  const solvedSet = useMemo(() => new Set(p.solved), [p.solved]);
  const draftProblems = useMemo(() => findRecentProblemDrafts(solvedSet), [solvedSet]);

  // Build per-course summary of started / active tracks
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
          latest,
          nextUnfinished,
        };
      })
      .filter((c) => c.watchedCount > 0 || c.completedCount > 0)
      .sort((a, b) =>
        (b.latest?.lastWatchedAt ?? '').localeCompare(a.latest?.lastWatchedAt ?? ''),
      );
  }, [topics, p.history, p.lessons]);

  const primaryResumeCourse = startedCourses[0] ?? null;
  const fallbackStarterCourse = curatedPlan?.courses[0] ?? topics.find((t) => t.slug === 'python-dsa-105') ?? topics[0];

  const primaryProblemToResume =
    draftProblems[0]?.problem ??
    curatedPlan?.practiceProblems.find((pr) => !solvedSet.has(pr.id)) ??
    problems.find((pr) => !solvedSet.has(pr.id)) ??
    problems[0];

  const activeRoadmapProgress = useMemo(() => {
    const targetId = curatedPlan?.roadmapId ?? 'python-dsa-105';
    const rm = ROADMAPS.find((r) => r.id === targetId) ?? ROADMAPS[0];
    if (!rm) return null;
    const keys = rm.phases.flatMap((ph) =>
      ph.branches.flatMap((b) => b.topics.map((_, idx) => `${b.id}::${idx}`)),
    );
    const done = keys.filter((k) => p.roadmapNodes.includes(k)).length;
    const pct = keys.length > 0 ? Math.round((done / keys.length) * 100) : 0;
    return { roadmap: rm, done, total: keys.length, pct };
  }, [curatedPlan, p.roadmapNodes]);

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

  return (
    <div className="w-full space-y-7 py-2 pb-16 sm:space-y-8 sm:py-4">
      {!user && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white/95 px-5 py-3 text-xs shadow-2xs">
          <div className="flex items-center gap-2.5 text-apple-gray">
            <User className="h-4 w-4 shrink-0 text-apple-blue" />
            <span>
              <strong className="text-apple-text">Open Student Workspace:</strong> Everything saves locally right in your browser. Optional free sign-in syncs your calendar, resume &amp; progress to the cloud.
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => openAuthModal('signup')} className="btn btn-primary !px-3.5 !py-1.5 text-xs">
              <UserCheck className="h-3.5 w-3.5" /> Sync to Cloud Free
            </button>
          </div>
        </div>
      )}
      {/* 2027 CAREER PLANNER MODAL */}
      <AnimatePresence>
        {plannerModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/55 p-4 backdrop-blur-md"
            onClick={() => setPlannerModalOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              transition={{ duration: 0.25, ease }}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-[2rem] border border-black/[0.08] bg-white p-6 shadow-2xl sm:p-9"
            >
              <div className="flex items-start justify-between gap-4 border-b border-black/[0.06] pb-5">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e8f1fd] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-apple-blue">
                    <Calendar className="h-3.5 w-3.5" /> 2027 Career &amp; Learning Planner
                  </span>
                  <h2 className="mt-2.5 text-2xl font-semibold tracking-tight text-apple-text sm:text-3xl">
                    Customize Your 2027 Workspace
                  </h2>
                  <p className="mt-1 text-xs text-apple-gray sm:text-sm">
                    Answer 4 quick questions and we’ll curate your courses, problems, company interview loops, and certifications right inside My Learning.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setPlannerModalOpen(false)}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-apple-bg text-apple-text hover:bg-[#e5e5ea]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-7 space-y-8">
                {/* Q1: What do you want to become? */}
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-apple-blue">
                    1. What do you want to become in 2027?
                  </label>
                  <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                    {AMBITION_OPTIONS.map((opt) => {
                      const active = draftAmbition === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setDraftAmbition(opt.id)}
                          className={`flex items-start justify-between gap-3 rounded-2xl border p-4 text-left transition ${active
                            ? 'border-apple-blue bg-[#f0f7ff] ring-2 ring-apple-blue/20'
                            : 'border-black/[0.08] bg-apple-bg/40 hover:bg-apple-bg'
                            }`}
                        >
                          <div>
                            <p className="text-sm font-semibold text-apple-text">{opt.label}</p>
                            <p className="mt-0.5 text-xs text-apple-gray">{opt.tagline}</p>
                          </div>
                          {active && <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-apple-blue" />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Q2: Exact Role */}
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-apple-blue">
                    2. What is the exact role you are targeting?
                  </label>
                  <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                    {ROLE_OPTIONS.map((r) => {
                      const active = draftRole === r.id;
                      return (
                        <button
                          key={r.id}
                          type="button"
                          onClick={() => setDraftRole(r.id)}
                          className={`flex items-start justify-between gap-3 rounded-2xl border p-3.5 text-left transition ${active
                            ? 'border-apple-blue bg-[#f0f7ff] ring-2 ring-apple-blue/20'
                            : 'border-black/[0.08] bg-apple-bg/40 hover:bg-apple-bg'
                            }`}
                        >
                          <div>
                            <p className="text-xs font-semibold text-apple-text sm:text-sm">{r.label}</p>
                            <p className="mt-0.5 text-[11px] text-apple-gray">{r.summary}</p>
                          </div>
                          {active && <Check className="mt-0.5 h-4 w-4 shrink-0 text-apple-blue" />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Q3: Starting Level */}
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-apple-blue">
                    3. Where are you starting from?
                  </label>
                  <div className="mt-3 grid gap-2.5 sm:grid-cols-3">
                    {LEVEL_OPTIONS.map((lv) => {
                      const active = draftLevel === lv.id;
                      return (
                        <button
                          key={lv.id}
                          type="button"
                          onClick={() => setDraftLevel(lv.id)}
                          className={`rounded-2xl border p-3.5 text-left transition ${active
                            ? 'border-apple-blue bg-[#f0f7ff] ring-2 ring-apple-blue/20'
                            : 'border-black/[0.08] bg-apple-bg/40 hover:bg-apple-bg'
                            }`}
                        >
                          <p className="text-xs font-semibold text-apple-text">{lv.label}</p>
                          <p className="mt-1 text-[11px] text-apple-gray">{lv.hint}</p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Q4: Weekly Pace & 2027 Quarter */}
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-apple-blue">
                      4A. Weekly study commitment
                    </label>
                    <div className="mt-2.5 flex gap-2">
                      {([5, 10, 15] as const).map((hrs) => (
                        <button
                          key={hrs}
                          type="button"
                          onClick={() => setDraftHours(hrs)}
                          className={`flex-1 rounded-2xl border py-2.5 text-xs font-semibold transition ${draftHours === hrs
                            ? 'border-apple-blue bg-apple-blue text-white'
                            : 'border-black/[0.08] bg-apple-bg/50 text-apple-text hover:bg-apple-bg'
                            }`}
                        >
                          {hrs}+ hrs / wk
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-apple-blue">
                      4B. Target 2027 milestone window
                    </label>
                    <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
                      {(['Q1 2027', 'Q2 2027', 'Q3 2027', 'Q4 2027'] as const).map((q) => (
                        <button
                          key={q}
                          type="button"
                          onClick={() => setDraftQuarter(q)}
                          className={`rounded-2xl border py-2.5 text-xs font-semibold transition ${draftQuarter === q
                            ? 'border-apple-text bg-apple-text text-white'
                            : 'border-black/[0.08] bg-apple-bg/50 text-apple-text hover:bg-apple-bg'
                            }`}
                        >
                          {q}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap items-center justify-end gap-3 border-t border-black/[0.06] pt-5">
                <button
                  type="button"
                  onClick={() => setPlannerModalOpen(false)}
                  className="rounded-full px-5 py-2.5 text-xs font-semibold text-apple-gray hover:text-apple-text"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSavePlanner}
                  className="btn btn-primary !px-6 !py-3 text-sm"
                >
                  <Sparkles className="h-4 w-4" /> Save &amp; Curate My 2027 Plan
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* SECTION 1: FULL-SCREEN HERO WORKSPACE HEADER */}
      <section className="holo-dark-panel relative overflow-hidden rounded-[2rem] border border-white/10 p-6 text-white sm:p-8">
        <div className="pointer-events-none absolute -right-12 -top-8 hidden h-72 w-72 opacity-65 lg:block">
          <Suspense fallback={null}>
            <ThreeHeroShowcase variant="learn" />
          </Suspense>
        </div>

        <div className="relative flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1 text-xs font-semibold text-[#56ccf2] backdrop-blur">
              <Sparkles className="h-3.5 w-3.5" />
              {user ? `Welcome back, ${user.name.split(' ')[0]}` : 'Personal Resume Hub'}
            </span>
            <h1 className="mt-4 text-3xl font-semibold tracking-tight text-white sm:text-5xl">
              <Words text="Resume Your Learning." wordClassName="text-white" />
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-white/75 sm:text-base">
              Focused tabs for your Google-style Study Calendar, Daily Productivity Score, Interview Prep, ATS Resume Studio, and 2027 Career Plan — cleanly separated without clutter.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => switchPortalTab('calendar')}
                className="inline-flex items-center gap-2 rounded-full bg-apple-blue px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-apple-bluehover"
              >
                <Calendar className="h-3.5 w-3.5" /> Open Calendar ({todayReport.score}/100)
              </button>
              <button
                type="button"
                onClick={() => switchPortalTab('interview')}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-semibold text-white backdrop-blur transition hover:bg-white/20"
              >
                <ShieldCheck className="h-3.5 w-3.5 text-[#30d158]" /> Interview Prep
              </button>
              <button
                type="button"
                onClick={() => switchPortalTab('resume')}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-white/85 transition hover:bg-white/15 hover:text-white"
              >
                <FileText className="h-3.5 w-3.5 text-[#56ccf2]" /> Create Resume
              </button>
              <Link
                to="/portfolio"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-white/85 transition hover:bg-white/15 hover:text-white"
              >
                <Award className="h-3.5 w-3.5 text-[#fbbf24]" /> Portfolio
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:shrink-0">
            <div className="rounded-2xl border border-white/10 bg-white/[0.06] px-4 py-3.5 backdrop-blur">
              <p className="flex items-center gap-1.5 text-[11px] font-medium text-white/60">
                <Flame className="h-3.5 w-3.5 text-[#ff9500]" /> Streak
              </p>
              <p className="mt-1.5 text-2xl font-bold">{days}d</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.06] px-4 py-3.5 backdrop-blur">
              <p className="flex items-center gap-1.5 text-[11px] font-medium text-white/60">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#30d158]" /> Lessons
              </p>
              <p className="mt-1.5 text-2xl font-bold">
                {p.lessons.length}
                <span className="text-xs font-normal text-white/50">/{totalLessonsAll}</span>
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.06] px-4 py-3.5 backdrop-blur">
              <p className="flex items-center gap-1.5 text-[11px] font-medium text-white/60">
                <Code2 className="h-3.5 w-3.5 text-[#56ccf2]" /> Solved
              </p>
              <p className="mt-1.5 text-2xl font-bold">
                {p.solved.length}
                <span className="text-xs font-normal text-white/50">/{problems.length}</span>
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.06] px-4 py-3.5 backdrop-blur">
              <p className="flex items-center gap-1.5 text-[11px] font-medium text-white/60">
                <PlayCircle className="h-3.5 w-3.5 text-[#a78bfa]" /> Watched
              </p>
              <p className="mt-1.5 text-2xl font-bold">{p.history.length}</p>
            </div>
          </div>
        </div>
      </section>

      {/* STUDIO NAVIGATION STRIP WITH SPRING PILL */}
      <nav
        aria-label="My Learning Workspace Tabs"
        className="no-print no-scrollbar flex items-center gap-1 overflow-x-auto rounded-2xl border border-slate-200/90 bg-white/95 p-1.5 shadow-xs backdrop-blur-sm"
      >
        {([
          { id: 'overview', label: 'Overview', icon: Compass, badge: null },
          { id: 'calendar', label: 'Calendar & Score', icon: Calendar, badge: `${todayReport.score}/100` },
          { id: 'mastery', label: 'Mistakes & Radar', icon: Radar, badge: openMistakesCount > 0 ? `${openMistakesCount} Open` : 'Skills' },
          { id: 'interview', label: 'Interview Prep', icon: ShieldCheck, badge: ivState.nextInterview ? ivState.nextInterview.companyName.split(' ')[0] : 'Mock AI' },
          { id: 'resume', label: 'Create Resume', icon: FileText, badge: 'Free PDF' },
          { id: 'jobs', label: 'Jobs & Offers', icon: Briefcase, badge: null },
          { id: 'arena', label: 'Arena & Focus', icon: Trophy, badge: null },
          { id: 'recall', label: 'Recall & Vault', icon: Brain, badge: null },
          { id: 'library', label: `Courses (${startedCourses.length})`, icon: GraduationCap, badge: null },
        ] as const).map((tab) => {
          const active = portalTab === tab.id;
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => switchPortalTab(tab.id)}
              className={`relative inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-semibold transition sm:text-sm ${
                active ? 'text-white' : 'text-apple-gray hover:bg-slate-100/70 hover:text-apple-text'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="mylearning-tab-pill"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-xl bg-apple-text shadow-sm"
                />
              )}
              <Icon className={`relative z-10 h-4 w-4 ${active ? 'text-[#56ccf2]' : ''}`} />
              <span className="relative z-10">{tab.label}</span>
              {tab.badge && (
                <span
                  className={`relative z-10 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    active ? 'bg-[#30d158] text-[#0b0d14]' : 'bg-[#e8f5e9] text-[#248a3d]'
                  }`}
                >
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <AnimatePresence mode="wait">
        <motion.div
          key={portalTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.22, ease }}
          className="space-y-6"
        >
      {portalTab === 'overview' && (
        <>
          {/* CLEAN TODAY AT A GLANCE STRIP (Calm, Spacious, Links to Dedicated Tabs) */}
          <section className="grid gap-4 rounded-3xl border border-black/[0.07] bg-white p-5 shadow-xs sm:grid-cols-12 sm:items-center sm:p-6">
            <div className="sm:col-span-5">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e8f1fd] px-3 py-0.5 text-[11px] font-bold text-apple-blue">
                  <Calendar className="h-3.5 w-3.5" /> Today&apos;s Productivity
                </span>
                <span className="rounded-full bg-apple-bg px-2.5 py-0.5 text-[11px] font-bold text-apple-text">
                  Grade {todayReport.grade} · {todayReport.statusLabel}
                </span>
              </div>
              <div className="mt-2.5 flex items-baseline gap-2">
                <span className="text-3xl font-extrabold tracking-tight text-apple-text">{todayReport.score}</span>
                <span className="text-xs font-semibold text-apple-gray">/ 100 · {todayReport.personalTargetLabel}</span>
              </div>
              <p className="mt-1 text-xs text-apple-gray">{todayReport.nextActionTip}</p>
            </div>

            <div className="grid grid-cols-3 gap-2.5 sm:col-span-4">
              <div className="rounded-2xl bg-apple-bg/60 p-3 text-center">
                <p className="text-lg font-bold text-apple-text">{todayReport.learnedItems.length}</p>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-apple-gray">Learnt Today</p>
              </div>
              <div className="rounded-2xl bg-apple-bg/60 p-3 text-center">
                <p className="text-lg font-bold text-apple-text">
                  {todayReport.counts.tasksDone}/{todayReport.counts.tasksTotal}
                </p>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-apple-gray">Tasks Done</p>
              </div>
              <div className="rounded-2xl bg-apple-bg/60 p-3 text-center">
                <p className="text-lg font-bold text-apple-text">{todayReport.counts.meetingsTotal}</p>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-apple-gray">Meetings</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 sm:col-span-3 sm:justify-end">
              <button
                type="button"
                onClick={() => switchPortalTab('calendar')}
                className="inline-flex items-center gap-1.5 rounded-full bg-apple-text px-4 py-2 text-xs font-semibold text-white hover:bg-apple-blue"
              >
                <Video className="h-3.5 w-3.5" /> Open Calendar
              </button>
              <button
                type="button"
                onClick={() => switchPortalTab('interview')}
                className="inline-flex items-center gap-1.5 rounded-full border border-black/[0.08] bg-white px-4 py-2 text-xs font-semibold text-apple-text hover:bg-apple-bg"
              >
                Interview Prep
              </button>
            </div>
          </section>

          {/* SECTION 2: INTERACTIVE 2027 CAREER PLANNER BANNER */}
          <section>
            <button
              type="button"
              onClick={openPlannerWizard}
              className="holo-card group flex w-full flex-col justify-between gap-6 rounded-[2rem] border border-apple-blue/25 bg-gradient-to-r from-[#eef6ff] via-white to-[#f4f0ff] p-6 text-left shadow-sm sm:flex-row sm:items-center sm:p-8"
            >
              <div className="flex items-start gap-4 sm:items-center sm:gap-5">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-apple-blue to-[#7c3aed] text-white shadow-md shadow-apple-blue/20">
                  <Rocket className="h-6 w-6" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-apple-blue px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-white">
                      2027 Planner
                    </span>
                    {curatedPlan ? (
                      <span className="rounded-full bg-[#e8f5e9] px-3 py-0.5 text-[11px] font-semibold text-[#248a3d]">
                        Active Blueprint · {plannerProfile?.targetQuarter}
                      </span>
                    ) : (
                      <span className="rounded-full bg-[#f3e8ff] px-3 py-0.5 text-[11px] font-semibold text-[#6d28d9]">
                        Personalize Your Feed
                      </span>
                    )}
                  </div>
                  <h2 className="mt-2 text-xl font-semibold tracking-tight text-apple-text sm:text-2xl">
                    {curatedPlan ? curatedPlan.headline : 'Plan What You Want to Become in 2027'}
                  </h2>
                  <p className="mt-1 max-w-2xl text-xs leading-relaxed text-apple-gray sm:text-sm">
                    {curatedPlan
                      ? `${curatedPlan.subheadline} — Click anytime to adjust your target role, pace, or curated recommendations.`
                      : 'Answer 4 quick questions (what you want to become, target role, level & hours/week) to specially curate courses, company prep, and problems right here.'}
                  </p>
                </div>
              </div>

              <span className="inline-flex shrink-0 items-center gap-2 self-start rounded-full bg-apple-text px-5 py-3 text-xs font-semibold text-white shadow-sm transition group-hover:bg-apple-blue sm:self-center">
                {curatedPlan ? (
                  <>
                    <SlidersHorizontal className="h-3.5 w-3.5" /> Update 2027 Plan
                  </>
                ) : (
                  <>
                    Start 2027 Planner <ArrowRight className="h-3.5 w-3.5" />
                  </>
                )}
              </span>
            </button>
          </section>

          {/* SECTION 3: RESUME WHERE YOU LEFT OFF (Spacious 3-Card Resume Hub) */}
          <section className="space-y-5">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-apple-blue">
                  Zero-Friction Continuation
                </p>
                <h2 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">
                  Jump Right Back In
                </h2>
              </div>
              <span className="text-xs text-apple-gray">Pick up lessons, saved code drafts &amp; roadmaps cleanly</span>
            </div>

            <div className="grid gap-6 lg:grid-cols-3">
              {/* Card 1: Resume Last Lesson */}
              <Tilt3DCard className="rounded-3xl">
                <div className="cyber-glass holo-card flex h-full flex-col justify-between rounded-3xl p-7">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-apple-blue/10 px-3 py-1 text-[11px] font-bold text-apple-blue">
                        <PlayCircle className="h-3.5 w-3.5" />
                        {primaryResumeCourse ? 'Resume Course' : 'Recommended Start'}
                      </span>
                      {primaryResumeCourse && (
                        <span className="text-xs font-semibold text-[#248a3d]">
                          {primaryResumeCourse.pct}% done
                        </span>
                      )}
                    </div>

                    {primaryResumeCourse ? (
                      <>
                        <h3 className="mt-4 text-xl font-semibold text-apple-text">
                          {primaryResumeCourse.topic.title}
                        </h3>
                        <p className="mt-1.5 text-sm text-apple-gray">
                          {primaryResumeCourse.latest ? (
                            <>
                              Stopped at <strong>Lesson {primaryResumeCourse.latest.lessonNumber}</strong>:{' '}
                              {primaryResumeCourse.latest.lessonTitle}
                            </>
                          ) : (
                            <>
                              Next up: <strong>Lesson {primaryResumeCourse.nextUnfinished.number}</strong>:{' '}
                              {primaryResumeCourse.nextUnfinished.title}
                            </>
                          )}
                        </p>
                        <div className="mt-5 h-2 overflow-hidden rounded-full bg-apple-bg">
                          <div
                            className="h-full rounded-full bg-apple-blue transition-all duration-500"
                            style={{ width: `${primaryResumeCourse.pct}%` }}
                          />
                        </div>
                      </>
                    ) : (
                      <>
                        <h3 className="mt-4 text-xl font-semibold text-apple-text">
                          {fallbackStarterCourse.title}
                        </h3>
                        <p className="mt-1.5 text-sm text-apple-gray">
                          Begin Lesson 1 ({fallbackStarterCourse.lessons[0]?.title}) with video + 6 topic exercises.
                        </p>
                      </>
                    )}
                  </div>

                  <div className="mt-7 pt-2">
                    <Link
                      to={
                        primaryResumeCourse
                          ? `/learn/${primaryResumeCourse.topic.slug}/${primaryResumeCourse.latest?.lessonId ?? primaryResumeCourse.nextUnfinished.id
                          }`
                          : `/learn/${fallbackStarterCourse.slug}`
                      }
                      className="btn btn-primary w-full justify-between !py-3 text-xs sm:text-sm"
                    >
                      <span>
                        {primaryResumeCourse
                          ? `Resume Lesson ${primaryResumeCourse.latest?.lessonNumber ?? primaryResumeCourse.nextUnfinished.number
                          }`
                          : 'Start Lesson 1'}
                      </span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              </Tilt3DCard>

              {/* Card 2: Resume Coding / Saved Practice Draft */}
              <Tilt3DCard className="rounded-3xl">
                <div className="cyber-glass holo-card flex h-full flex-col justify-between rounded-3xl p-7">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e6f7f5] px-3 py-1 text-[11px] font-bold text-[#008c7a]">
                        <Code2 className="h-3.5 w-3.5" />
                        {draftProblems.length > 0 ? 'Saved Code Draft' : 'Next Practice Challenge'}
                      </span>
                      <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-apple-gray">
                        {primaryProblemToResume.difficulty}
                      </span>
                    </div>

                    <h3 className="mt-4 text-xl font-semibold text-apple-text">
                      #{primaryProblemToResume.number}. {primaryProblemToResume.title}
                    </h3>
                    <p className="mt-1.5 line-clamp-2 text-sm text-apple-gray">
                      {draftProblems.length > 0
                        ? `You have an unfinished ${draftProblems[0].langLabel} draft saved for this problem.`
                        : `${primaryProblemToResume.category} · ${primaryProblemToResume.topic}`}
                    </p>

                    {draftProblems.length > 1 && (
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {draftProblems.slice(1).map((d) => (
                          <Link
                            key={d.problem.id}
                            to={`/practice/${d.problem.id}`}
                            className="rounded-full bg-apple-bg px-3 py-1 text-[11px] font-medium text-apple-text hover:text-apple-blue"
                          >
                            Draft: {d.problem.title}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="mt-7 pt-2">
                    <Link
                      to={`/practice/${primaryProblemToResume.id}`}
                      className="btn btn-dark w-full justify-between !py-3 text-xs sm:text-sm"
                    >
                      <span>{draftProblems.length > 0 ? 'Resume Saved Draft' : 'Solve in Browser IDE'}</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              </Tilt3DCard>

              {/* Card 3: Resume Roadmap & Target Company */}
              <Tilt3DCard className="rounded-3xl">
                <div className="cyber-glass holo-card flex h-full flex-col justify-between rounded-3xl p-7">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f3e8ff] px-3 py-1 text-[11px] font-bold text-[#6d28d9]">
                        <Compass className="h-3.5 w-3.5" /> Career Roadmap
                      </span>
                      {activeRoadmapProgress && (
                        <span className="text-xs font-semibold text-[#6d28d9]">
                          {activeRoadmapProgress.pct}%
                        </span>
                      )}
                    </div>

                    {activeRoadmapProgress ? (
                      <>
                        <h3 className="mt-4 text-xl font-semibold text-apple-text">
                          {activeRoadmapProgress.roadmap.title}
                        </h3>
                        <p className="mt-1.5 text-sm text-apple-gray">
                          {activeRoadmapProgress.done} of {activeRoadmapProgress.total} skill milestones checked off.
                        </p>
                        <div className="mt-5 h-2 overflow-hidden rounded-full bg-apple-bg">
                          <div
                            className="h-full rounded-full bg-[#7c3aed] transition-all duration-500"
                            style={{ width: `${activeRoadmapProgress.pct}%` }}
                          />
                        </div>
                      </>
                    ) : null}
                  </div>

                  <div className="mt-7 flex flex-wrap gap-2.5 pt-2">
                    <Link
                      to={activeRoadmapProgress ? `/roadmap/${activeRoadmapProgress.roadmap.id}` : '/roadmap'}
                      className="btn btn-ghost flex-1 justify-between !py-2.5 text-xs"
                    >
                      <span>Open Roadmap</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                    {curatedPlan && (
                      <Link
                        to={`/interview-prep/${curatedPlan.companyId}`}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#f3e8ff] px-4 py-2.5 text-xs font-semibold text-[#6d28d9] hover:bg-[#e9d5ff]"
                      >
                        <Briefcase className="h-3.5 w-3.5" /> {curatedPlan.companyLabel.split(' ')[0]} Prep
                      </Link>
                    )}
                  </div>
                </div>
              </Tilt3DCard>
            </div>
          </section>

          {/* SECTION 4: CURATED 2027 KNOWLEDGE TRACK (Shown when user configured 2027 Planner) */}
          {curatedPlan && (
            <section className="space-y-8 rounded-[2.25rem] border border-apple-blue/20 bg-white/90 p-6 shadow-sm backdrop-blur sm:p-10">
              <div className="flex flex-wrap items-end justify-between gap-4 border-b border-black/[0.06] pb-6">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e8f1fd] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-apple-blue">
                    <Target className="h-3.5 w-3.5" /> Specially Curated For Your 2027 Role
                  </span>
                  <h2 className="mt-2 text-2xl font-semibold tracking-tight text-apple-text sm:text-3xl">
                    {curatedPlan.headline}
                  </h2>
                  <p className="mt-1 text-sm text-apple-gray">{curatedPlan.subheadline}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Link
                    to={`/interview-prep/${curatedPlan.companyId}`}
                    className="inline-flex items-center gap-2 rounded-full bg-[#7c3aed] px-4 py-2 text-xs font-semibold text-white hover:bg-[#6d28d9]"
                  >
                    <Briefcase className="h-3.5 w-3.5" /> {curatedPlan.companyLabel}
                  </Link>
                  <Link
                    to={curatedPlan.practiceTrackUrl}
                    className="inline-flex items-center gap-2 rounded-full bg-[#008c7a] px-4 py-2 text-xs font-semibold text-white hover:opacity-90"
                  >
                    <Layers className="h-3.5 w-3.5" /> {curatedPlan.studySheet?.name ?? 'SQL Practice Track'}
                  </Link>
                </div>
              </div>

              {/* 3-Step 2027 Milestones Strip */}
              <div className="grid gap-4 md:grid-cols-3">
                {curatedPlan.milestones.map((m, idx) => (
                  <div key={idx} className="rounded-2xl bg-apple-bg/70 p-4">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-apple-blue">
                      2027 Milestone {idx + 1}
                    </span>
                    <p className="mt-1 text-sm font-semibold text-apple-text">{m}</p>
                  </div>
                ))}
              </div>

              {/* Curated Courses Sequence */}
              <div>
                <h3 className="text-base font-semibold text-apple-text">
                  Recommended Course Sequence ({curatedPlan.courses.length} Tracks)
                </h3>
                <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {curatedPlan.courses.map((topic, idx) => {
                    const total = topic.lessons.length;
                    const done = topic.lessons.filter((l) =>
                      p.lessons.includes(lessonKey(topic.slug, l.id)),
                    ).length;
                    const pct = total > 0 ? Math.round((done / total) * 100) : 0;
                    const nextLesson =
                      topic.lessons.find((l) => !p.lessons.includes(lessonKey(topic.slug, l.id))) ??
                      topic.lessons[0];

                    return (
                      <div
                        key={topic.slug}
                        className="holo-card flex flex-col justify-between rounded-2xl border border-black/[0.07] bg-white p-5 shadow-xs"
                      >
                        <div>
                          <div className="flex items-center justify-between text-xs">
                            <span className="rounded-full bg-[#e8f1fd] px-2.5 py-0.5 font-bold text-apple-blue">
                              Step {idx + 1}
                            </span>
                            <span className="font-semibold text-apple-gray">
                              {done}/{total} done
                            </span>
                          </div>
                          <h4 className="mt-3 text-lg font-semibold text-apple-text">{topic.title}</h4>
                          <p className="mt-1 line-clamp-2 text-xs text-apple-gray">{topic.blurb}</p>
                          <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-apple-bg">
                            <div
                              className="h-full rounded-full bg-apple-blue transition-all"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                        <Link
                          to={`/learn/${topic.slug}/${nextLesson.id}`}
                          className="mt-5 inline-flex items-center justify-between rounded-xl bg-apple-bg px-4 py-2.5 text-xs font-semibold text-apple-text transition hover:bg-apple-blue hover:text-white"
                        >
                          <span>{done > 0 ? `Resume #${nextLesson.number}` : 'Start Step 1'}</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Curated Problems + Certifications Split */}
              <div className="grid gap-6 border-t border-black/[0.06] pt-6 lg:grid-cols-12">
                <div className="space-y-3 lg:col-span-7">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-semibold text-apple-text">
                      Curated Practice Drills for Your Role
                    </h3>
                    <Link to={curatedPlan.practiceTrackUrl} className="text-xs font-semibold text-apple-blue hover:underline">
                      View all →
                    </Link>
                  </div>
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {curatedPlan.practiceProblems.map((prob) => {
                      const done = solvedSet.has(prob.id);
                      return (
                        <Link
                          key={prob.id}
                          to={`/practice/${prob.id}`}
                          className="flex items-center justify-between gap-3 rounded-2xl border border-black/[0.07] bg-apple-bg/40 px-4 py-3 text-xs transition hover:border-apple-blue hover:bg-[#f0f7ff]"
                        >
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-apple-text">{prob.title}</p>
                            <p className="mt-0.5 text-[11px] text-apple-gray">
                              {prob.difficulty} · {prob.category}
                            </p>
                          </div>
                          {done ? (
                            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#248a3d]" />
                          ) : (
                            <ArrowRight className="h-3.5 w-3.5 shrink-0 text-apple-gray" />
                          )}
                        </Link>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-3 lg:col-span-5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-semibold text-apple-text">Recommended Certifications</h3>
                    <Link to="/certifications" className="text-xs font-semibold text-apple-blue hover:underline">
                      All exams →
                    </Link>
                  </div>
                  <div className="space-y-2.5">
                    {curatedPlan.certifications.map((cert) => (
                      <Link
                        key={cert.slug}
                        to={`/certifications/${cert.slug}`}
                        className="flex items-center justify-between gap-3 rounded-2xl border border-black/[0.07] bg-apple-bg/40 p-4 transition hover:border-apple-blue hover:bg-[#f0f7ff]"
                      >
                        <div className="min-w-0">
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-apple-blue">
                            <Award className="h-3 w-3" /> {cert.examCode}
                          </span>
                          <p className="mt-0.5 truncate text-sm font-semibold text-apple-text">{cert.title}</p>
                        </div>
                        <ArrowRight className="h-4 w-4 shrink-0 text-apple-gray" />
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </section>
          )}
        </>
      )}

      {portalTab === 'calendar' && (
        <Suspense
          fallback={
            <div className="flex min-h-[40vh] items-center justify-center rounded-3xl border border-black/[0.06] bg-white p-12">
              <div className="h-7 w-7 animate-spin rounded-full border-2 border-apple-line border-t-apple-blue" />
            </div>
          }
        >
          <LearningCalendar variant="full" userId={user?.id} />
        </Suspense>
      )}

      {portalTab === 'mastery' && (
        <Suspense
          fallback={
            <div className="flex min-h-[40vh] items-center justify-center rounded-3xl border border-black/[0.06] bg-white p-12">
              <div className="h-7 w-7 animate-spin rounded-full border-2 border-apple-line border-t-apple-blue" />
            </div>
          }
        >
          <MistakeAndMasteryHub
            userId={user?.id}
            onOpenCalendar={() => switchPortalTab('calendar')}
          />
        </Suspense>
      )}

      {portalTab === 'interview' && (
        <InterviewConfidenceHub variant="studio" userId={user?.id} />
      )}

      {portalTab === 'resume' && (
        <Suspense
          fallback={
            <div className="flex min-h-[40vh] items-center justify-center rounded-3xl border border-black/[0.06] bg-white p-12">
              <div className="h-7 w-7 animate-spin rounded-full border-2 border-apple-line border-t-apple-blue" />
            </div>
          }
        >
          <ResumeBuilder onOpenInterviewPrep={() => switchPortalTab('interview')} />
        </Suspense>
      )}

      {portalTab === 'arena' && (
        <div className="space-y-6">
          <LearningSportArena
            userId={user?.id}
            onSwitchTab={(t) => {
              if (t === 'confidence') {
                switchPortalTab('interview');
              } else {
                switchPortalTab(t);
              }
            }}
          />
          <LearningMomentumHub userId={user?.id} onOpenResumeBuilder={() => switchPortalTab('resume')} />
        </div>
      )}

      {portalTab === 'jobs' && (
        <Suspense
          fallback={
            <div className="flex min-h-[35vh] items-center justify-center rounded-3xl border border-black/[0.06] bg-white p-12">
              <div className="h-7 w-7 animate-spin rounded-full border-2 border-apple-line border-t-apple-blue" />
            </div>
          }
        >
          <JobPipelineTracker userId={user?.id} />
        </Suspense>
      )}

      {portalTab === 'recall' && (
        <div className="space-y-4">
          <div className="inline-flex rounded-2xl border border-black/[0.07] bg-white p-1.5 shadow-xs">
            <button
              type="button"
              onClick={() => setRecallSubTab('cards')}
              className={`rounded-xl px-4 py-2 text-xs font-semibold transition sm:text-sm ${
                recallSubTab === 'cards' ? 'bg-apple-text text-white shadow-xs' : 'text-apple-gray hover:text-apple-text'
              }`}
            >
              SM-2 Flashcards
            </button>
            <button
              type="button"
              onClick={() => setRecallSubTab('vault')}
              className={`rounded-xl px-4 py-2 text-xs font-semibold transition sm:text-sm ${
                recallSubTab === 'vault' ? 'bg-apple-text text-white shadow-xs' : 'text-apple-gray hover:text-apple-text'
              }`}
            >
              Knowledge Vault (.md Export)
            </button>
          </div>

          {recallSubTab === 'cards' ? (
            <FlashcardDeck userId={user?.id} />
          ) : (
            <Suspense
              fallback={
                <div className="flex min-h-[35vh] items-center justify-center rounded-3xl border border-black/[0.06] bg-white p-12">
                  <div className="h-7 w-7 animate-spin rounded-full border-2 border-apple-line border-t-apple-blue" />
                </div>
              }
            >
              <KnowledgeVaultHub userId={user?.id} />
            </Suspense>
          )}
        </div>
      )}

      {portalTab === 'library' && (
        <section className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="inline-flex rounded-2xl border border-black/[0.06] bg-white p-1.5 shadow-xs">
              <button
                type="button"
                onClick={() => setLibraryTab('courses')}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition sm:text-sm ${libraryTab === 'courses'
                  ? 'bg-apple-text text-white shadow-sm'
                  : 'text-apple-gray hover:text-apple-text'
                  }`}
              >
                <GraduationCap className="h-4 w-4" />
                Active Courses ({startedCourses.length})
              </button>
              <button
                type="button"
                onClick={() => setLibraryTab('history')}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition sm:text-sm ${libraryTab === 'history'
                  ? 'bg-apple-text text-white shadow-sm'
                  : 'text-apple-gray hover:text-apple-text'
                  }`}
              >
                <History className="h-4 w-4" />
                Watch History ({p.history.length})
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                to="/portfolio"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#141417] px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-apple-blue"
              >
                <Award className="h-3.5 w-3.5 text-[#30d158]" /> Verified Portfolio
              </Link>
              <Link to="/learn" className="link text-sm font-semibold">
                Browse all {topics.length} courses <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {libraryTab === 'courses' ? (
            startedCourses.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-apple-line bg-white/80 p-12 text-center">
                <GraduationCap className="mx-auto h-10 w-10 text-apple-blue" />
                <h3 className="mt-3 text-lg font-semibold">No courses started yet</h3>
                <p className="mx-auto mt-1.5 max-w-md text-sm text-apple-gray">
                  Open any course or click Start in your 2027 plan above — every lesson you view appears here cleanly.
                </p>
                <Link to="/learn" className="btn btn-primary mt-6 !py-2.5 text-sm">
                  Browse Courses <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            ) : (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {startedCourses.map((c, idx) => (
                  <Reveal key={c.topic.slug} delay={(idx % 3) * 0.04} y={14}>
                    <div className="holo-card flex h-full flex-col justify-between rounded-3xl border border-black/[0.08] bg-white p-7 shadow-sm">
                      <div>
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="rounded-full bg-apple-blue/10 px-3 py-1 font-semibold text-apple-blue">
                            {c.watchedCount} seen
                          </span>
                          <span className="font-semibold text-[#248a3d]">
                            {c.completedCount}/{c.total} completed
                          </span>
                        </div>

                        <h3 className="mt-4 text-xl font-semibold text-apple-text">{c.topic.title}</h3>
                        {c.latest && (
                          <p className="mt-1.5 text-xs text-apple-gray">
                            Stopped at <strong className="text-apple-text">Lesson {c.latest.lessonNumber}</strong> ·{' '}
                            {formatWatchTime(c.latest.lastWatchedAt)}
                          </p>
                        )}

                        <div className="mt-5 space-y-1.5">
                          <div className="flex justify-between text-xs">
                            <span className="text-apple-gray">Completion</span>
                            <span className="font-semibold text-apple-text">{c.pct}%</span>
                          </div>
                          <div className="h-2 overflow-hidden rounded-full bg-apple-bg">
                            <div
                              className="h-full rounded-full bg-apple-blue transition-all duration-500"
                              style={{ width: `${c.pct}%` }}
                            />
                          </div>
                        </div>
                      </div>

                      <Link
                        to={`/learn/${c.topic.slug}/${c.latest?.lessonId ?? c.nextUnfinished.id}`}
                        className="btn btn-primary mt-6 w-full justify-between !px-5 !py-3 text-xs"
                      >
                        <span>Resume Lesson {c.latest?.lessonNumber ?? c.nextUnfinished.number}</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </Reveal>
                ))}
              </div>
            )
          ) : (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                {historyCourses.length > 1 && (
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => setCourseFilter('ALL')}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${courseFilter === 'ALL'
                        ? 'bg-apple-text text-white'
                        : 'bg-white text-apple-gray hover:text-apple-text'
                        }`}
                    >
                      All ({p.history.length})
                    </button>
                    {historyCourses.map(([slug, title]) => (
                      <button
                        key={slug}
                        type="button"
                        onClick={() => setCourseFilter(slug)}
                        className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${courseFilter === slug
                          ? 'bg-apple-text text-white'
                          : 'bg-white text-apple-gray hover:text-apple-text'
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
                    className="inline-flex items-center gap-1.5 rounded-full border border-black/10 bg-white px-3.5 py-1.5 text-xs font-semibold text-apple-gray transition hover:border-[#d70015]/30 hover:text-[#d70015]"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Clear History
                  </button>
                )}
              </div>

              {filteredHistory.length === 0 ? (
                <div className="rounded-3xl bg-white p-10 text-center text-sm text-apple-gray shadow-xs">
                  <History className="mx-auto mb-2 h-6 w-6 text-apple-gray" />
                  No watched history items yet.
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredHistory.slice(0, 20).map((item) => (
                    <div
                      key={item.key}
                      className="flex flex-col justify-between gap-4 rounded-2xl border border-black/[0.07] bg-white p-5 shadow-2xs transition hover:border-apple-blue/40 sm:flex-row sm:items-center sm:px-7"
                    >
                      <div className="flex items-center gap-4">
                        <div
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${item.completed
                            ? 'bg-[#e8f5e9] text-[#248a3d]'
                            : 'bg-apple-blue/10 text-apple-blue'
                            }`}
                        >
                          {item.completed ? <CheckCircle2 className="h-5 w-5" /> : <PlayCircle className="h-5 w-5" />}
                        </div>

                        <div>
                          <div className="flex flex-wrap items-center gap-2 text-xs">
                            <span className="rounded-full bg-apple-bg px-2.5 py-0.5 font-semibold text-apple-text">
                              {item.courseTitle}
                            </span>
                            <span className="font-semibold text-apple-blue">Lesson {item.lessonNumber}</span>
                            <span className="inline-flex items-center gap-1 text-apple-gray">
                              <Clock className="h-3 w-3" /> {formatWatchTime(item.lastWatchedAt)}
                            </span>
                          </div>
                          <h3 className="mt-1 text-sm font-semibold text-apple-text sm:text-base">{item.lessonTitle}</h3>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        <button
                          type="button"
                          onClick={() => progress.toggleLesson(item.key)}
                          className="rounded-full bg-apple-bg px-3.5 py-2 text-xs font-semibold text-apple-text hover:bg-[#e5e5ea]"
                        >
                          {item.completed ? 'Done ✓' : 'Mark Done'}
                        </button>
                        <Link
                          to={`/learn/${item.courseSlug}/${item.lessonId}`}
                          className="btn btn-primary !px-4 !py-2 text-xs"
                        >
                          Resume <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </section>
      )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
