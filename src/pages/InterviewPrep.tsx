import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  BookOpen,
  Briefcase,
  Check,
  CheckCircle2,
  Code2,
  Compass,
  Cpu,
  Database,
  GitBranch,
  Layers,
  MessageSquareQuote,
  PlayCircle,
  ShieldCheck,
  Sparkles,
  Target,
  Terminal,
} from 'lucide-react';
import {
  COMPANY_BLUEPRINTS,
  ROLE_CATEGORIES,
  getCompanyById,
  type CompanyBlueprint,
  type RoleCategory,
  type RolePrepPath,
} from '../data/companyPrep';
import { problems, type Difficulty, type Problem } from '../data/problems';
import { lessonKey, useProgress } from '../lib/progress';
import { useSeo } from '../lib/seo';

type PrepStageTab = 'all' | 'courses' | 'dsa' | 'design' | 'problems' | 'mocks';
type ProblemFilter = 'All' | Difficulty | 'Todo' | 'Solved';

const PREP_STORAGE_KEY = 'tj:company-prep:v1';

interface LocalDesignChecks {
  checkedIds: string[];
}

function loadDesignChecks(): Set<string> {
  try {
    const raw = localStorage.getItem(PREP_STORAGE_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw) as Partial<LocalDesignChecks>;
    return new Set(Array.isArray(parsed.checkedIds) ? parsed.checkedIds : []);
  } catch {
    return new Set();
  }
}

function saveDesignChecks(ids: Set<string>) {
  try {
    localStorage.setItem(PREP_STORAGE_KEY, JSON.stringify({ checkedIds: Array.from(ids) }));
  } catch {
    // Ignore storage quota errors
  }
}

const DIFF_BADGE: Record<Difficulty, string> = {
  Easy: 'bg-[#e6f7f5] text-[#008c7a]',
  Medium: 'bg-[#fff4e0] text-[#b86e00]',
  Hard: 'bg-[#ffe8ed] text-[#d91b42]',
};

export default function InterviewPrep() {
  const { companyId } = useParams<{ companyId?: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const p = useProgress();

  const [roleFilter, setRoleFilter] = useState<'All Roles' | RoleCategory>('All Roles');
  const [stageTab, setStageTab] = useState<PrepStageTab>('all');
  const [problemFilter, setProblemFilter] = useState<ProblemFilter>('All');
  const [checkedDesigns, setCheckedDesigns] = useState<Set<string>>(() => loadDesignChecks());

  const visibleCompanies = useMemo<CompanyBlueprint[]>(() => {
    if (roleFilter === 'All Roles') return COMPANY_BLUEPRINTS;
    return COMPANY_BLUEPRINTS.filter((c) => c.roles.some((r) => r.roleCategory === roleFilter));
  }, [roleFilter]);

  const company = useMemo<CompanyBlueprint>(() => {
    if (companyId) {
      const exact = COMPANY_BLUEPRINTS.find((c) => c.id === companyId);
      if (exact) return exact;
    }
    return visibleCompanies[0] ?? getCompanyById(companyId);
  }, [companyId, visibleCompanies]);

  const matchingRoles = useMemo<RolePrepPath[]>(() => {
    if (roleFilter === 'All Roles') return company.roles;
    const filtered = company.roles.filter((r) => r.roleCategory === roleFilter);
    return filtered.length > 0 ? filtered : company.roles;
  }, [company.roles, roleFilter]);

  const requestedRoleKey = searchParams.get('role');
  const activeRole = useMemo<RolePrepPath>(() => {
    if (requestedRoleKey) {
      const hit = matchingRoles.find((r) => r.roleKey === requestedRoleKey);
      if (hit) return hit;
    }
    return matchingRoles[0] ?? company.roles[0];
  }, [matchingRoles, company.roles, requestedRoleKey]);

  useSeo({
    title: `${company.name} ${activeRole.roleTitle} Interview Roadmap — Tech Journal`,
    description: `Complete ${company.name} interview preparation path for ${activeRole.roleTitle}: curated videos, courses, DSA patterns, HLD & LLD designs, coding/SQL problems, and proctored mocks.`,
    path: `/interview-prep/${company.id}`,
  });

  useEffect(() => {
    setProblemFilter('All');
  }, [company.id, activeRole.roleKey]);

  const problemsById = useMemo(() => {
    const m = new Map<string, Problem>();
    for (const item of problems) m.set(item.id, item);
    return m;
  }, []);

  const solvedSet = useMemo(() => new Set(p.solved), [p.solved]);
  const lessonSet = useMemo(() => new Set(p.lessons), [p.lessons]);

  const toggleDesignCheck = (id: string) => {
    setCheckedDesigns((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      saveDesignChecks(next);
      return next;
    });
  };

  // Compute live readiness across all 5 pillars for active company + role
  const readiness = useMemo(() => {
    const coursesDone = activeRole.courseLessons.filter((c) =>
      lessonSet.has(lessonKey(c.topicSlug, c.lessonId)),
    ).length;
    const dsaDone = activeRole.dsaDays.filter((d) =>
      lessonSet.has(lessonKey('python-dsa-105', d.lessonId)),
    ).length;
    const designItems = [
      ...activeRole.hldModules.map((h) => h.id),
      ...activeRole.lldModules.map((l) => l.id),
      ...activeRole.behavioralPrompts.map((_, i) => `${activeRole.roleKey}-beh-${i}`),
    ];
    const designDone = designItems.filter((id) => checkedDesigns.has(id)).length;
    const resolvedProblems = activeRole.problems
      .map((ref) => ({ ref, problem: problemsById.get(ref.id) }))
      .filter((x): x is { ref: typeof x.ref; problem: Problem } => Boolean(x.problem));
    const problemsDone = resolvedProblems.filter((x) => solvedSet.has(x.problem.id)).length;

    const totalItems =
      activeRole.courseLessons.length +
      activeRole.dsaDays.length +
      designItems.length +
      resolvedProblems.length;
    const completedItems = coursesDone + dsaDone + designDone + problemsDone;
    const pct = totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0;

    return {
      coursesDone,
      coursesTotal: activeRole.courseLessons.length,
      dsaDone,
      dsaTotal: activeRole.dsaDays.length,
      designDone,
      designTotal: designItems.length,
      problemsDone,
      problemsTotal: resolvedProblems.length,
      resolvedProblems,
      completedItems,
      totalItems,
      pct,
    };
  }, [activeRole, checkedDesigns, lessonSet, problemsById, solvedSet]);

  const filteredProblems = useMemo(() => {
    return readiness.resolvedProblems.filter(({ problem }) => {
      if (problemFilter === 'Solved') return solvedSet.has(problem.id);
      if (problemFilter === 'Todo') return !solvedSet.has(problem.id);
      if (problemFilter === 'Easy' || problemFilter === 'Medium' || problemFilter === 'Hard') {
        return problem.difficulty === problemFilter;
      }
      return true;
    });
  }, [problemFilter, readiness.resolvedProblems, solvedSet]);

  const selectCompany = (id: string) => {
    navigate(`/interview-prep/${id}`);
  };

  const selectRole = (roleKey: string) => {
    const next = new URLSearchParams(searchParams);
    next.set('role', roleKey);
    setSearchParams(next, { replace: true });
  };

  return (
    <div className="space-y-8 py-6 pb-20 sm:space-y-10 sm:py-8">
      {/* Top Filter Bar: Role Category + Company Switcher */}
      <section className="space-y-4 rounded-3xl border border-black/[0.06] bg-white p-4 shadow-sm sm:p-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-apple-blue">
              <Briefcase className="h-3.5 w-3.5" /> Company &amp; Role-Specific Interview Prep
            </p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-apple-text sm:text-3xl">
              Target a Company. Follow the Complete Loop Path.
            </h1>
          </div>

          {/* Role Filter Pills */}
          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:pb-0">
            {ROLE_CATEGORIES.map((rc) => (
              <button
                key={rc}
                type="button"
                onClick={() => setRoleFilter(rc)}
                className={`shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  roleFilter === rc
                    ? 'bg-apple-text text-white shadow-sm'
                    : 'bg-apple-bg text-apple-gray hover:text-apple-text'
                }`}
              >
                {rc}
              </button>
            ))}
          </div>
        </div>

        {/* Swipeable Company Selector */}
        <div className="no-scrollbar flex items-center gap-2 overflow-x-auto border-t border-black/[0.05] pt-3 sm:flex-wrap">
          {visibleCompanies.map((c) => {
            const active = c.id === company.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => selectCompany(c.id)}
                className={`inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-2xl border px-3.5 py-2 text-xs font-semibold transition ${
                  active
                    ? 'border-apple-blue bg-[#f0f7ff] text-apple-blue shadow-sm'
                    : 'border-black/[0.07] bg-apple-bg/50 text-apple-text hover:bg-apple-bg'
                }`}
              >
                <span
                  className={`flex h-6 w-6 items-center justify-center rounded-lg text-[11px] font-bold ${
                    active ? 'bg-apple-blue text-white' : 'bg-white text-apple-text shadow-xs'
                  }`}
                >
                  {c.badgeLetter}
                </span>
                <span>{c.name}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Company + Role Hero & Live Readiness Dashboard */}
      <section
        className={`relative overflow-hidden rounded-3xl bg-gradient-to-br ${company.gradient} p-5 text-white shadow-xl sm:rounded-[2rem] sm:p-10`}
      >
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-white/10 blur-3xl" />

        <div className="relative grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="min-w-0 lg:col-span-8">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white">
                <Sparkles className="h-3.5 w-3.5 text-[#56ccf2]" /> {company.name} · {company.shortTag}
              </span>
              <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-white/85">
                {activeRole.targetLevel} · ~{activeRole.estimatedWeeks} weeks
              </span>
            </div>

            <h2 className="mt-3 text-2xl font-semibold leading-tight tracking-tight sm:text-4xl">
              {company.name} — {activeRole.roleTitle}
            </h2>
            <p className="mt-2.5 max-w-3xl text-sm leading-relaxed text-white/80 sm:text-base">
              {activeRole.summary}
            </p>
            <p className="mt-2 max-w-3xl text-xs leading-relaxed text-white/65">{company.barSummary}</p>

            {/* Role Track Switcher within Company */}
            {company.roles.length > 1 && (
              <div className="mt-5 flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-white/60">Target Role:</span>
                {company.roles.map((r) => {
                  const isCur = r.roleKey === activeRole.roleKey;
                  return (
                    <button
                      key={r.roleKey}
                      type="button"
                      onClick={() => selectRole(r.roleKey)}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                        isCur ? 'bg-white text-[#141417] shadow-sm' : 'bg-white/10 text-white hover:bg-white/20'
                      }`}
                    >
                      {r.roleTitle}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Quick Start Buttons */}
            <div className="mt-5 flex flex-wrap gap-2.5">
              {activeRole.courseLessons[0] && (
                <Link
                  to={`/learn/${activeRole.courseLessons[0].topicSlug}/${activeRole.courseLessons[0].lessonId}`}
                  className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-bold text-[#141417] transition hover:opacity-90 sm:text-sm"
                >
                  <PlayCircle className="h-4 w-4 text-apple-blue" /> Start First Course Lesson
                </Link>
              )}
              {readiness.resolvedProblems[0] && (
                <Link
                  to={`/practice/${readiness.resolvedProblems[0].problem.id}`}
                  className="inline-flex items-center gap-2 rounded-full bg-white/15 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-white/25 sm:text-sm"
                >
                  <Code2 className="h-4 w-4 text-[#56ccf2]" /> Solve First Problem
                </Link>
              )}
            </div>
          </div>

          {/* Live Readiness Scorecard */}
          <div className="min-w-0 space-y-3 rounded-3xl border border-white/15 bg-black/25 p-5 backdrop-blur lg:col-span-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-white/75">
                {company.name} Loop Readiness
              </span>
              <span className="font-mono text-2xl font-bold text-[#56ccf2]">{readiness.pct}%</span>
            </div>
            <div className="h-2.5 overflow-hidden rounded-full bg-white/15">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  readiness.pct >= 80 ? 'bg-[#30d158]' : 'bg-[#56ccf2]'
                }`}
                style={{ width: `${readiness.pct}%` }}
              />
            </div>
            <p className="text-[11px] text-white/75">
              {readiness.completedItems} of {readiness.totalItems} checkpoints complete
              {readiness.pct >= 80 ? ' · Ready for Mock Loop!' : ''}
            </p>

            <div className="grid grid-cols-2 gap-2 pt-1 text-xs">
              <div className="rounded-xl bg-white/10 px-3 py-2">
                <p className="text-[10px] text-white/65">Courses &amp; Videos</p>
                <p className="font-mono font-bold">
                  {readiness.coursesDone}/{readiness.coursesTotal}
                </p>
              </div>
              <div className="rounded-xl bg-white/10 px-3 py-2">
                <p className="text-[10px] text-white/65">DSA Patterns</p>
                <p className="font-mono font-bold">
                  {readiness.dsaDone}/{readiness.dsaTotal}
                </p>
              </div>
              <div className="rounded-xl bg-white/10 px-3 py-2">
                <p className="text-[10px] text-white/65">HLD, LLD &amp; STAR</p>
                <p className="font-mono font-bold">
                  {readiness.designDone}/{readiness.designTotal}
                </p>
              </div>
              <div className="rounded-xl bg-white/10 px-3 py-2">
                <p className="text-[10px] text-white/65">Problems Solved</p>
                <p className="font-mono font-bold">
                  {readiness.problemsDone}/{readiness.problemsTotal}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interview Loop Architecture & Signal Weights */}
      <section className="grid gap-5 lg:grid-cols-12">
        <div className="min-w-0 rounded-3xl border border-black/[0.06] bg-white p-5 shadow-sm sm:p-6 lg:col-span-7">
          <p className="text-xs font-bold uppercase tracking-wider text-apple-blue">
            {company.name} Interview Loop Breakdown
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {company.rounds.map((rnd, idx) => (
              <div key={rnd.name} className="rounded-2xl border border-black/[0.06] bg-apple-bg/50 p-4">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-apple-blue">Round {idx + 1}</span>
                  <span className="rounded-full bg-white px-2.5 py-0.5 font-mono text-[11px] font-semibold text-apple-gray">
                    {rnd.duration}
                  </span>
                </div>
                <p className="mt-1.5 text-sm font-semibold text-apple-text">{rnd.name}</p>
                <p className="mt-1 text-xs leading-relaxed text-apple-gray">{rnd.focus}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="min-w-0 rounded-3xl border border-black/[0.06] bg-white p-5 shadow-sm sm:p-6 lg:col-span-5">
          <p className="text-xs font-bold uppercase tracking-wider text-apple-blue">What {company.name} Grades On</p>
          <div className="mt-4 space-y-3">
            {company.signalWeights.map((w) => (
              <div key={w.label}>
                <div className="flex justify-between text-xs font-semibold text-apple-text">
                  <span>{w.label}</span>
                  <span className="font-mono text-apple-blue">{w.pct}%</span>
                </div>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-apple-bg">
                  <div className="h-full rounded-full bg-apple-blue" style={{ width: `${w.pct}%` }} />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-5 border-t border-black/[0.05] pt-4">
            <p className="text-xs font-bold text-apple-text">{company.cultureTitle}</p>
            <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-apple-gray">
              {company.culturePrinciples.map((tip, i) => (
                <li key={i} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-apple-blue" />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Stage Switcher Tabs */}
      <div className="no-scrollbar flex w-full gap-1.5 overflow-x-auto rounded-2xl bg-apple-bg p-1.5 sm:w-fit sm:rounded-full">
        {([
          ['all', 'Full Roadmap'],
          ['courses', `1. Courses & Videos (${activeRole.courseLessons.length})`],
          ['dsa', `2. DSA (${activeRole.dsaDays.length})`],
          ['design', `3. HLD & LLD (${activeRole.hldModules.length + activeRole.lldModules.length})`],
          ['problems', `4. Problems (${readiness.resolvedProblems.length})`],
          ['mocks', `5. Behavioral & Mocks`],
        ] as const).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setStageTab(key)}
            className={`shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold transition ${
              stageTab === key ? 'bg-white text-apple-text shadow-sm' : 'text-apple-gray hover:text-apple-text'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* STAGE 1: Core Courses & Video Walkthroughs */}
      {(stageTab === 'all' || stageTab === 'courses') && (
        <section className="rounded-3xl border border-black/[0.06] bg-white p-5 shadow-sm sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-apple-blue">
                <BookOpen className="h-3.5 w-3.5" /> Stage 1 · Core Courses &amp; Video Walkthroughs
              </span>
              <h3 className="mt-1 text-xl font-semibold text-apple-text">
                Build Domain &amp; Architecture Foundations
              </h3>
            </div>
            <span className="rounded-full bg-apple-bg px-3 py-1 font-mono text-xs font-semibold text-apple-text">
              {readiness.coursesDone}/{readiness.coursesTotal} done
            </span>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {activeRole.courseLessons.map((c) => {
              const done = lessonSet.has(lessonKey(c.topicSlug, c.lessonId));
              return (
                <Link
                  key={`${c.topicSlug}:${c.lessonId}`}
                  to={`/learn/${c.topicSlug}/${c.lessonId}`}
                  className={`flex flex-col justify-between rounded-2xl border p-4 transition hover:border-apple-blue/50 hover:shadow-sm ${
                    done ? 'border-[#86efac] bg-[#f0fdf4]/70' : 'border-black/[0.07] bg-apple-bg/40 hover:bg-white'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="rounded-full bg-white px-2.5 py-0.5 font-semibold text-apple-blue shadow-xs">
                        {c.courseLabel} · {c.focusTag}
                      </span>
                      {done && (
                        <span className="inline-flex items-center gap-1 font-semibold text-[#16a34a]">
                          <CheckCircle2 className="h-3.5 w-3.5" /> Done
                        </span>
                      )}
                    </div>
                    <p className="mt-2.5 text-sm font-semibold text-apple-text">{c.title}</p>
                  </div>
                  <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-apple-blue">
                    Open Lesson &amp; Video <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* STAGE 2: DSA Pattern Mastery */}
      {(stageTab === 'all' || stageTab === 'dsa') && (
        <section className="rounded-3xl border border-black/[0.06] bg-white p-5 shadow-sm sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-apple-blue">
                <Cpu className="h-3.5 w-3.5" /> Stage 2 · {company.name} High-Frequency DSA Patterns
              </span>
              <h3 className="mt-1 text-xl font-semibold text-apple-text">
                105-Day DSA Track Lessons Tailored for {company.name}
              </h3>
            </div>
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-apple-bg px-3 py-1 font-mono text-xs font-semibold text-apple-text">
                {readiness.dsaDone}/{readiness.dsaTotal} done
              </span>
              <Link
                to="/learn/python-dsa-105"
                className="rounded-full bg-apple-bg px-3.5 py-1.5 text-xs font-semibold text-apple-blue hover:bg-[#e8f1fd]"
              >
                Full 105-Day Track →
              </Link>
            </div>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {activeRole.dsaDays.map((d) => {
              const done = lessonSet.has(lessonKey('python-dsa-105', d.lessonId));
              return (
                <Link
                  key={d.lessonId}
                  to={`/learn/python-dsa-105/${d.lessonId}`}
                  className={`flex flex-col justify-between rounded-2xl border p-4 transition hover:border-apple-blue/50 hover:shadow-sm ${
                    done ? 'border-[#86efac] bg-[#f0fdf4]/70' : 'border-black/[0.07] bg-white hover:bg-[#f9fbff]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-mono font-bold text-apple-blue">DSA Day {d.dayNumber}</span>
                      {done ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-[#16a34a]">
                          <CheckCircle2 className="h-3.5 w-3.5" /> Mastered
                        </span>
                      ) : (
                        <span className="rounded-full bg-apple-bg px-2 py-0.5 font-medium text-apple-gray">
                          {d.pattern}
                        </span>
                      )}
                    </div>
                    <p className="mt-2 text-sm font-semibold text-apple-text">{d.title}</p>
                  </div>
                  <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-apple-blue">
                    Visual Lab &amp; Code <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* STAGE 3: High-Level Design (HLD) & Low-Level Design (LLD) */}
      {(stageTab === 'all' || stageTab === 'design') && (
        <section className="grid gap-5 lg:grid-cols-12">
          {/* HLD */}
          <div className="min-w-0 rounded-3xl border border-black/[0.06] bg-white p-5 shadow-sm sm:p-7 lg:col-span-6">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-apple-blue">
                <Layers className="h-3.5 w-3.5" /> Stage 3A · High-Level Design (HLD)
              </span>
              <Link to="/learn/system-design" className="text-xs font-semibold text-apple-blue hover:underline">
                All HLD Lessons →
              </Link>
            </div>
            <h3 className="mt-1 text-xl font-semibold text-apple-text">Distributed Architecture Prompts</h3>

            <div className="mt-4 space-y-4">
              {activeRole.hldModules.map((h) => {
                const checked = checkedDesigns.has(h.id);
                return (
                  <div
                    key={h.id}
                    className={`rounded-2xl border p-4 transition ${
                      checked ? 'border-[#86efac] bg-[#f0fdf4]/60' : 'border-black/[0.07] bg-apple-bg/40'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="rounded-full bg-white px-2.5 py-0.5 font-mono text-[11px] font-semibold text-apple-blue">
                        {h.scaleTarget}
                      </span>
                      <button
                        type="button"
                        onClick={() => toggleDesignCheck(h.id)}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition ${
                          checked ? 'bg-[#16a34a] text-white' : 'bg-white text-apple-text hover:bg-apple-bg'
                        }`}
                      >
                        <Check className="h-3.5 w-3.5" />
                        {checked ? 'Practiced' : 'Mark Practiced'}
                      </button>
                    </div>
                    <h4 className="mt-2.5 text-base font-semibold text-apple-text">{h.title}</h4>
                    <p className="mt-1 text-xs leading-relaxed text-apple-gray">{h.prompt}</p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {h.keyComponents.map((comp) => (
                        <span
                          key={comp}
                          className="rounded-lg bg-white px-2.5 py-1 text-[11px] font-medium text-apple-text shadow-2xs"
                        >
                          {comp}
                        </span>
                      ))}
                    </div>
                    {h.lessonRef && (
                      <Link
                        to={`/learn/${h.lessonRef.topicSlug}/${h.lessonRef.lessonId}`}
                        className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-apple-blue hover:underline"
                      >
                        <Compass className="h-3.5 w-3.5" /> Open {h.lessonRef.label} <ArrowRight className="h-3 w-3" />
                      </Link>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* LLD */}
          <div className="min-w-0 rounded-3xl border border-black/[0.06] bg-white p-5 shadow-sm sm:p-7 lg:col-span-6">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#7c3aed]">
              <GitBranch className="h-3.5 w-3.5" /> Stage 3B · Low-Level Design (LLD) &amp; OOD
            </span>
            <h3 className="mt-1 text-xl font-semibold text-apple-text">Machine Coding &amp; Class Design</h3>

            <div className="mt-4 space-y-4">
              {activeRole.lldModules.map((l) => {
                const checked = checkedDesigns.has(l.id);
                return (
                  <div
                    key={l.id}
                    className={`rounded-2xl border p-4 transition ${
                      checked ? 'border-[#86efac] bg-[#f0fdf4]/60' : 'border-black/[0.07] bg-apple-bg/40'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap gap-1">
                        {l.patterns.map((pat) => (
                          <span
                            key={pat}
                            className="rounded-full bg-[#f3e8ff] px-2.5 py-0.5 text-[10.5px] font-semibold text-[#6d28d9]"
                          >
                            {pat}
                          </span>
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleDesignCheck(l.id)}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition ${
                          checked ? 'bg-[#16a34a] text-white' : 'bg-white text-apple-text hover:bg-apple-bg'
                        }`}
                      >
                        <Check className="h-3.5 w-3.5" />
                        {checked ? 'Practiced' : 'Mark Practiced'}
                      </button>
                    </div>
                    <h4 className="mt-2.5 text-base font-semibold text-apple-text">{l.title}</h4>
                    <p className="mt-1 text-xs leading-relaxed text-apple-gray">{l.prompt}</p>
                    <div className="mt-3 flex flex-wrap items-center gap-1.5">
                      <span className="text-[10.5px] font-bold uppercase tracking-wider text-apple-gray">Classes:</span>
                      {l.coreClasses.map((cls) => (
                        <code
                          key={cls}
                          className="rounded bg-white px-2 py-0.5 font-mono text-[11px] font-semibold text-apple-text"
                        >
                          {cls}
                        </code>
                      ))}
                    </div>
                    {l.lessonRef && (
                      <Link
                        to={`/learn/${l.lessonRef.topicSlug}/${l.lessonRef.lessonId}`}
                        className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#6d28d9] hover:underline"
                      >
                        <Terminal className="h-3.5 w-3.5" /> Open {l.lessonRef.label} <ArrowRight className="h-3 w-3" />
                      </Link>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* STAGE 4: Timed Coding & SQL Problem Gauntlet */}
      {(stageTab === 'all' || stageTab === 'problems') && (
        <section className="rounded-3xl border border-black/[0.06] bg-white p-5 shadow-sm sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-apple-blue">
                <Code2 className="h-3.5 w-3.5" /> Stage 4 · {company.name} Coding &amp; SQL Problem Gauntlet
              </span>
              <h3 className="mt-1 text-xl font-semibold text-apple-text">
                Solve In-Browser with Live Test Cases ({readiness.problemsDone}/{readiness.problemsTotal} Solved)
              </h3>
            </div>

            <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
              {(['All', 'Easy', 'Medium', 'Hard', 'Todo', 'Solved'] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setProblemFilter(f)}
                  className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold transition ${
                    problemFilter === f
                      ? 'bg-apple-text text-white'
                      : 'bg-apple-bg text-apple-gray hover:text-apple-text'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {filteredProblems.map(({ ref, problem }) => {
              const isSolved = solvedSet.has(problem.id);
              const isSql = problem.kind === 'sql';
              return (
                <Link
                  key={problem.id}
                  to={`/practice/${problem.id}`}
                  className={`flex items-start justify-between gap-3 rounded-2xl border p-4 transition hover:border-apple-blue/50 hover:shadow-sm ${
                    isSolved ? 'border-[#86efac] bg-[#f0fdf4]/60' : 'border-black/[0.07] bg-white'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                      {isSql ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#e6f7f5] px-2 py-0.5 font-bold text-[#008c7a]">
                          <Database className="h-3 w-3" /> SQL
                        </span>
                      ) : (
                        <span className="rounded-full bg-[#e8f1fd] px-2 py-0.5 font-bold text-apple-blue">
                          Python / JS
                        </span>
                      )}
                      <span className={`rounded-full px-2 py-0.5 font-semibold ${DIFF_BADGE[problem.difficulty]}`}>
                        {problem.difficulty}
                      </span>
                      <span className="truncate text-apple-gray">{problem.category}</span>
                    </div>
                    <p className="mt-2 font-semibold text-apple-text">
                      {problem.number}. {problem.title}
                    </p>
                    <p className="mt-1 text-xs text-apple-gray">{ref.whyAsked}</p>
                  </div>

                  <span className="mt-1 shrink-0">
                    {isSolved ? (
                      <CheckCircle2 className="h-5 w-5 text-[#16a34a]" />
                    ) : (
                      <ArrowRight className="h-4 w-4 text-apple-blue" />
                    )}
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* STAGE 5: Behavioral Prep & Proctored Mock Exams */}
      {(stageTab === 'all' || stageTab === 'mocks') && (
        <section className="grid gap-5 lg:grid-cols-12">
          <div className="min-w-0 rounded-3xl border border-black/[0.06] bg-white p-5 shadow-sm sm:p-7 lg:col-span-6">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-apple-blue">
              <MessageSquareQuote className="h-3.5 w-3.5" /> Stage 5A · Behavioral &amp; Culture Loop
            </span>
            <h3 className="mt-1 text-xl font-semibold text-apple-text">
              {company.name} STAR Story Prompts
            </h3>

            <div className="mt-4 space-y-3">
              {activeRole.behavioralPrompts.map((prompt, idx) => {
                const id = `${activeRole.roleKey}-beh-${idx}`;
                const done = checkedDesigns.has(id);
                return (
                  <div
                    key={id}
                    className={`flex items-start justify-between gap-3 rounded-2xl border p-4 ${
                      done ? 'border-[#86efac] bg-[#f0fdf4]/60' : 'border-black/[0.07] bg-apple-bg/40'
                    }`}
                  >
                    <p className="text-sm leading-relaxed text-apple-text">"{prompt}"</p>
                    <button
                      type="button"
                      onClick={() => toggleDesignCheck(id)}
                      className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold transition ${
                        done ? 'bg-[#16a34a] text-white' : 'bg-white text-apple-text hover:bg-apple-bg'
                      }`}
                    >
                      {done ? 'Prepared ✓' : 'Check Off'}
                    </button>
                  </div>
                );
              })}
            </div>

            <Link
              to="/learn/interview/interview-lesson-1"
              className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-apple-blue hover:underline"
            >
              Open STAR Behavioral &amp; Resume Lesson <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="min-w-0 rounded-3xl bg-[#141417] p-5 text-white shadow-lg sm:p-7 lg:col-span-6">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#56ccf2]">
              <Target className="h-3.5 w-3.5" /> Stage 5B · Final Mock Checkpoints
            </span>
            <h3 className="mt-1 text-xl font-semibold">Validate Readiness Under Timed Conditions</h3>
            <p className="mt-1.5 text-xs leading-relaxed text-white/75">
              Once your roadmap readiness reaches 80%+, run these timed proctored quizzes and certification exams to confirm exam-day sharpness.
            </p>

            <div className="mt-5 space-y-3">
              {activeRole.mocks.map((m) => {
                const to =
                  m.kind === 'cert'
                    ? `/certifications/${m.slug}`
                    : `/quiz/${m.slug}?mode=${m.mode ?? 'proctored'}`;
                return (
                  <Link
                    key={`${m.kind}:${m.slug}`}
                    to={to}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.07] p-4 transition hover:bg-white/[0.13]"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-apple-blue/20 text-[#56ccf2]">
                        {m.kind === 'cert' ? <Award className="h-4 w-4" /> : <ShieldCheck className="h-4 w-4" />}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-white">{m.label}</p>
                        <p className="text-[11px] text-white/60">
                          {m.kind === 'cert' ? 'Certification Simulator' : 'Proctored Timed Assessment'}
                        </p>
                      </div>
                    </div>
                    <ArrowRight className="h-4 w-4 shrink-0 text-[#56ccf2]" />
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
