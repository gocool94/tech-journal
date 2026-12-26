import { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';

const ThreeHeroShowcase = lazy(() => import('../components/ThreeHeroShowcase'));
import {
  ArrowRight,
  Award,
  BookOpen,
  Briefcase,
  Building2,
  Check,
  CheckCircle2,
  Clock,
  Code2,
  Compass,
  Cpu,
  Database,
  Eye,
  EyeOff,
  Flame,
  GitBranch,
  GraduationCap,
  IndianRupee,
  Layers,
  Lightbulb,
  MessageSquareQuote,
  PlayCircle,
  Search,
  ShieldCheck,
  Sparkles,
  Sprout,
  Target,
  Terminal,
} from 'lucide-react';
import CompanyLogo from '../components/CompanyLogo';
import CompanyOaSimulator from '../components/CompanyOaSimulator';
import CompanyUdemyPlayer from '../components/CompanyUdemyPlayer';
import {
  COMPANY_BLUEPRINTS,
  ROLE_CATEGORIES,
  getCompanyById,
  type CompanyBlueprint,
  type DsaDayRef,
  type ExternalLeetCodeQuestion,
  type RoleCategory,
  type RolePrepPath,
} from '../data/companyPrep';
import { problems, type Difficulty, type Problem } from '../data/problems';
import { lessonKey, useProgress } from '../lib/progress';
import { useSeo } from '../lib/seo';

type PrepStageTab =
  | 'all'
  | 'foundations'
  | 'courses'
  | 'dsa'
  | 'design'
  | 'problems'
  | 'mocks';
type ProblemFilter = 'All' | Difficulty | 'Todo' | 'Solved';
type FreqFilter = 'All' | 'Very High' | 'High' | 'Medium';
type DsaTierFilter = 'All' | DsaDayRef['tier'];

const PREP_STORAGE_KEY = 'tj:company-prep:v1';
const LC_SOLVED_STORAGE_KEY = 'tj:company-lc-solved:v1';

interface LocalChecklistState {
  checkedIds: string[];
}

function loadIdSet(key: string): Set<string> {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw) as Partial<LocalChecklistState>;
    return new Set(Array.isArray(parsed.checkedIds) ? parsed.checkedIds : []);
  } catch {
    return new Set();
  }
}

function saveIdSet(key: string, ids: Set<string>) {
  try {
    localStorage.setItem(key, JSON.stringify({ checkedIds: Array.from(ids) }));
  } catch {
    // Ignore storage quota errors
  }
}

const DIFF_BADGE: Record<Difficulty, string> = {
  Easy: 'bg-[#e6f7f5] text-[#008c7a]',
  Medium: 'bg-[#fff4e0] text-[#b86e00]',
  Hard: 'bg-[#ffe8ed] text-[#d91b42]',
};

const TIER_BADGE: Record<DsaDayRef['tier'], string> = {
  Basic: 'bg-[#e6f7f5] text-[#008c7a]',
  Intermediate: 'bg-[#e8f1fd] text-apple-blue',
  Advanced: 'bg-[#f3e8ff] text-[#6d28d9]',
};

const FREQ_BADGE: Record<ExternalLeetCodeQuestion['frequency'], string> = {
  'Very High': 'bg-[#ffe8ed] text-[#d91b42]',
  High: 'bg-[#fff4e0] text-[#b86e00]',
  Medium: 'bg-apple-bg text-apple-gray',
};

const OA_CONSTRAINT_CHEATSHEET = [
  { n: 'N <= 12', complexity: 'O(N!)', algo: 'Backtracking / Next Permutation' },
  { n: 'N <= 20', complexity: 'O(2^N * N)', algo: 'Bitmask DP / Meet-in-the-Middle' },
  { n: 'N <= 400', complexity: 'O(N^3)', algo: 'Floyd-Warshall / Interval DP' },
  { n: 'N <= 2,000', complexity: 'O(N^2)', algo: '2D DP / Nested Two-Pointers' },
  { n: 'N <= 10^5', complexity: 'O(N log N)', algo: 'Sorting / Heap / Binary Search / SegTree' },
  { n: 'N <= 10^7', complexity: 'O(N)', algo: 'HashMap / Sliding Window / Kadane / Monotonic Stack' },
  { n: 'N <= 10^18', complexity: 'O(log N)', algo: 'Binary Search on Answer / Matrix Exp' },
];

export default function InterviewPrep() {
  const { companyId } = useParams<{ companyId?: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const p = useProgress();

  const [roleFilter, setRoleFilter] = useState<'All Roles' | RoleCategory>('All Roles');
  const [viewMode, setViewMode] = useState<'player' | 'oa' | 'dossier'>('player');
  const [stageTab, setStageTab] = useState<PrepStageTab>('all');
  const [dsaTierFilter, setDsaTierFilter] = useState<DsaTierFilter>('All');
  const [problemFilter, setProblemFilter] = useState<ProblemFilter>('All');
  const [freqFilter, setFreqFilter] = useState<FreqFilter>('All');
  const [problemQuery, setProblemQuery] = useState('');
  const [showAllHints, setShowAllHints] = useState(false);
  const [revealedHints, setRevealedHints] = useState<Set<string>>(() => new Set());
  const [checkedDesigns, setCheckedDesigns] = useState<Set<string>>(() => loadIdSet(PREP_STORAGE_KEY));
  const [solvedLcSet, setSolvedLcSet] = useState<Set<string>>(() => loadIdSet(LC_SOLVED_STORAGE_KEY));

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
    title: `${company.name} ${activeRole.roleTitle} End-to-End Roadmap — Tech Journal`,
    description: `Zero-to-offer ${company.name} preparation for ${activeRole.roleTitle}: basics, courses, tiered DSA, HLD/LLD, pay scales, campus tips, and full company LeetCode problem bank.`,
    path: `/interview-prep/${company.id}`,
  });

  useEffect(() => {
    setProblemFilter('All');
    setFreqFilter('All');
    setDsaTierFilter('All');
    setProblemQuery('');
  }, [company.id, activeRole.roleKey]);

  const problemsById = useMemo(() => {
    const m = new Map<string, Problem>();
    for (const item of problems) m.set(item.id, item);
    return m;
  }, []);

  const solvedSet = useMemo(() => new Set(p.solved), [p.solved]);
  const lessonSet = useMemo(() => new Set(p.lessons), [p.lessons]);

  const requestedItemId = searchParams.get('item');

  const selectItemInPlayer = (itemId: string) => {
    const next = new URLSearchParams(searchParams);
    next.set('item', itemId);
    setSearchParams(next, { replace: true });
    setViewMode('player');
  };

  const toggleDesignCheck = (id: string) => {
    setCheckedDesigns((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      saveIdSet(PREP_STORAGE_KEY, next);
      return next;
    });
  };

  const setDesignDone = (id: string, done: boolean) => {
    setCheckedDesigns((prev) => {
      const next = new Set(prev);
      if (done) next.add(id);
      else next.delete(id);
      saveIdSet(PREP_STORAGE_KEY, next);
      return next;
    });
  };

  const lcKey = (q: ExternalLeetCodeQuestion) => `${company.id}:${q.number}`;

  const toggleLcSolved = (q: ExternalLeetCodeQuestion) => {
    const key = lcKey(q);
    setSolvedLcSet((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      saveIdSet(LC_SOLVED_STORAGE_KEY, next);
      return next;
    });
  };

  const setLcDone = (q: ExternalLeetCodeQuestion, done: boolean) => {
    const key = lcKey(q);
    setSolvedLcSet((prev) => {
      const next = new Set(prev);
      if (done) next.add(key);
      else next.delete(key);
      saveIdSet(LC_SOLVED_STORAGE_KEY, next);
      return next;
    });
  };

  const isLcSolved = (q: ExternalLeetCodeQuestion) =>
    solvedLcSet.has(lcKey(q)) || Boolean(q.portalProblemId && solvedSet.has(q.portalProblemId));

  const toggleHint = (slug: string) => {
    setRevealedHints((prev) => {
      const next = new Set(prev);
      if (next.has(slug)) next.delete(slug);
      else next.add(slug);
      return next;
    });
  };

  const readiness = useMemo(() => {
    const foundationsDone = activeRole.foundationLessons.filter((f) =>
      lessonSet.has(lessonKey(f.topicSlug, f.lessonId)),
    ).length;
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
      ...activeRole.mocks.map((m) => `mock:${company.id}:${m.slug}`),
    ];
    const designDone = designItems.filter((id) => checkedDesigns.has(id)).length;

    const resolvedProblems = activeRole.problems
      .map((ref) => ({ ref, problem: problemsById.get(ref.id) }))
      .filter((x): x is { ref: typeof x.ref; problem: Problem } => Boolean(x.problem));
    const ideDone = resolvedProblems.filter((x) => solvedSet.has(x.problem.id)).length;

    const lcDone = activeRole.externalQuestions.filter(
      (q) => solvedLcSet.has(`${company.id}:${q.number}`) || Boolean(q.portalProblemId && solvedSet.has(q.portalProblemId)),
    ).length;

    const totalItems =
      activeRole.foundationLessons.length +
      activeRole.courseLessons.length +
      activeRole.dsaDays.length +
      designItems.length +
      resolvedProblems.length +
      activeRole.externalQuestions.length;

    const completedItems = foundationsDone + coursesDone + dsaDone + designDone + ideDone + lcDone;
    const pct = totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0;

    return {
      foundationsDone,
      foundationsTotal: activeRole.foundationLessons.length,
      coursesDone,
      coursesTotal: activeRole.courseLessons.length,
      dsaDone,
      dsaTotal: activeRole.dsaDays.length,
      designDone,
      designTotal: designItems.length,
      ideDone,
      ideTotal: resolvedProblems.length,
      lcDone,
      lcTotal: activeRole.externalQuestions.length,
      resolvedProblems,
      completedItems,
      totalItems,
      pct,
    };
  }, [activeRole, checkedDesigns, company.id, lessonSet, problemsById, solvedLcSet, solvedSet]);

  const filteredDsaDays = useMemo(() => {
    if (dsaTierFilter === 'All') return activeRole.dsaDays;
    return activeRole.dsaDays.filter((d) => d.tier === dsaTierFilter);
  }, [activeRole.dsaDays, dsaTierFilter]);

  const filteredIdeProblems = useMemo(() => {
    const q = problemQuery.trim().toLowerCase();
    return readiness.resolvedProblems.filter(({ ref, problem }) => {
      if (problemFilter === 'Solved' && !solvedSet.has(problem.id)) return false;
      if (problemFilter === 'Todo' && solvedSet.has(problem.id)) return false;
      if (
        (problemFilter === 'Easy' || problemFilter === 'Medium' || problemFilter === 'Hard') &&
        problem.difficulty !== problemFilter
      ) {
        return false;
      }
      if (!q) return true;
      return (
        problem.title.toLowerCase().includes(q) ||
        problem.category.toLowerCase().includes(q) ||
        ref.whyAsked.toLowerCase().includes(q)
      );
    });
  }, [problemFilter, problemQuery, readiness.resolvedProblems, solvedSet]);

  const filteredExternalQuestions = useMemo(() => {
    const q = problemQuery.trim().toLowerCase();
    return activeRole.externalQuestions.filter((item) => {
      const done = isLcSolved(item);
      if (problemFilter === 'Solved' && !done) return false;
      if (problemFilter === 'Todo' && done) return false;
      if (
        (problemFilter === 'Easy' || problemFilter === 'Medium' || problemFilter === 'Hard') &&
        item.difficulty !== problemFilter
      ) {
        return false;
      }
      if (freqFilter !== 'All' && item.frequency !== freqFilter) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.pattern.toLowerCase().includes(q) ||
        String(item.number).includes(q) ||
        item.hint.toLowerCase().includes(q)
      );
    });
  }, [activeRole.externalQuestions, freqFilter, problemFilter, problemQuery, solvedLcSet, solvedSet, company.id]);

  const selectCompany = (id: string) => {
    navigate(`/interview-prep/${id}`);
  };

  const selectRole = (roleKey: string) => {
    const next = new URLSearchParams(searchParams);
    next.set('role', roleKey);
    next.delete('item');
    setSearchParams(next, { replace: true });
  };

  const totalProblemCount = readiness.ideTotal + readiness.lcTotal;

  return (
    <div className="space-y-8 py-6 pb-20 sm:space-y-10 sm:py-8">
      {/* Top Filter Bar: Role Category + Company Switcher with Real Logos */}
      <section className="space-y-4 rounded-3xl border border-black/[0.06] bg-white p-4 shadow-sm sm:p-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-apple-blue">
              <Briefcase className="h-3.5 w-3.5" /> Zero-to-Offer Company Training Hub
            </p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-apple-text sm:text-3xl">
              End-to-End College &amp; Lateral Interview Prep
            </h1>
          </div>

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

        {/* Company Picker with Logos */}
        <div className="no-scrollbar flex items-center gap-2 overflow-x-auto border-t border-black/[0.05] pt-3 sm:flex-wrap">
          {visibleCompanies.map((c) => {
            const active = c.id === company.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => selectCompany(c.id)}
                className={`inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-2xl border px-3.5 py-2 text-xs font-semibold transition ${
                  active
                    ? 'border-apple-blue bg-[#f0f7ff] text-apple-blue shadow-sm'
                    : 'border-black/[0.07] bg-apple-bg/50 text-apple-text hover:bg-apple-bg'
                }`}
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-white p-0.5 shadow-2xs">
                  <CompanyLogo companyId={c.id} className="h-5 w-5" animated />
                </span>
                <span>{c.name}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Hero Banner & Live Readiness Scorecard */}
      <section
        className={`relative overflow-hidden rounded-3xl bg-gradient-to-br ${company.gradient} p-5 text-white shadow-xl sm:rounded-[2rem] sm:p-10`}
      >
        <div className="pointer-events-none absolute -right-12 -top-12 h-72 w-72 opacity-50">
          <Suspense fallback={null}>
            <ThreeHeroShowcase variant="interview" />
          </Suspense>
        </div>

        <div className="relative grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="min-w-0 lg:col-span-8">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white p-2 shadow-md sm:h-14 sm:w-14">
                <CompanyLogo companyId={company.id} className="h-full w-full" animated />
              </div>
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-0.5 text-xs font-semibold text-white">
                    <Sparkles className="h-3 w-3 text-[#56ccf2]" /> {company.shortTag}
                  </span>
                  <span className="rounded-full bg-white/10 px-3 py-0.5 text-xs font-medium text-white/85">
                    {activeRole.targetLevel} · ~{activeRole.estimatedWeeks} Weeks
                  </span>
                  <span className="rounded-full bg-white/10 px-3 py-0.5 text-xs font-medium text-white/80">
                    OA: {company.oaPlatform}
                  </span>
                </div>
                <p className="text-xs text-white/70">HQ: {company.headquarters}</p>
              </div>
            </div>

            <h2 className="mt-4 text-2xl font-semibold leading-tight tracking-tight sm:text-4xl">
              {company.name} — {activeRole.roleTitle}
            </h2>
            <p className="mt-2.5 max-w-3xl text-sm leading-relaxed text-white/85 sm:text-base">
              {activeRole.summary}
            </p>
            <p className="mt-2 max-w-3xl text-xs leading-relaxed text-white/70">{company.description}</p>

            {/* Target Role Switcher within Company */}
            {company.roles.length > 1 && (
              <div className="mt-5 flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-white/65">
                  Target Role:
                </span>
                {company.roles.map((r) => {
                  const isCur = r.roleKey === activeRole.roleKey;
                  return (
                    <button
                      key={r.roleKey}
                      type="button"
                      onClick={() => selectRole(r.roleKey)}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                        isCur ? 'bg-white text-[#141417] shadow-sm' : 'bg-white/15 text-white hover:bg-white/25'
                      }`}
                    >
                      {r.roleTitle}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Quick Start Buttons — Stay In-Page Inside Udemy Player */}
            <div className="mt-5 flex flex-wrap gap-2.5">
              {activeRole.foundationLessons[0] && (
                <button
                  type="button"
                  onClick={() =>
                    selectItemInPlayer(
                      `found-0-${activeRole.foundationLessons[0].topicSlug}-${activeRole.foundationLessons[0].lessonId}`,
                    )
                  }
                  className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-bold text-[#141417] transition hover:opacity-90 sm:text-sm"
                >
                  <Sprout className="h-4 w-4 text-[#16a34a]" /> Start From Basics
                </button>
              )}
              {activeRole.courseLessons[0] && (
                <button
                  type="button"
                  onClick={() =>
                    selectItemInPlayer(
                      `course-0-${activeRole.courseLessons[0].topicSlug}-${activeRole.courseLessons[0].lessonId}`,
                    )
                  }
                  className="inline-flex items-center gap-2 rounded-full bg-white/15 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-white/25 sm:text-sm"
                >
                  <PlayCircle className="h-4 w-4 text-[#56ccf2]" /> Core Courses
                </button>
              )}
              {readiness.resolvedProblems[0] && (
                <button
                  type="button"
                  onClick={() => selectItemInPlayer(`prob-${readiness.resolvedProblems[0].problem.id}`)}
                  className="inline-flex items-center gap-2 rounded-full bg-white/15 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-white/25 sm:text-sm"
                >
                  <Code2 className="h-4 w-4 text-[#56ccf2]" /> Practice IDE
                </button>
              )}
            </div>
          </div>

          {/* Live Readiness Scorecard */}
          <div className="min-w-0 space-y-3 rounded-3xl border border-white/15 bg-black/25 p-5 backdrop-blur lg:col-span-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-white/75">
                {company.name} Offer Readiness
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
            <p className="text-[11px] text-white/80">
              {readiness.completedItems} of {readiness.totalItems} checkpoints complete
              {readiness.pct >= 80 ? ' · Ready for Final Loop!' : ''}
            </p>

            <div className="grid grid-cols-2 gap-2 pt-1 text-xs">
              <div className="rounded-xl bg-white/10 px-3 py-2">
                <p className="text-[10px] text-white/65">Basics &amp; CS Core</p>
                <p className="font-mono font-bold">
                  {readiness.foundationsDone}/{readiness.foundationsTotal}
                </p>
              </div>
              <div className="rounded-xl bg-white/10 px-3 py-2">
                <p className="text-[10px] text-white/65">Courses &amp; Videos</p>
                <p className="font-mono font-bold">
                  {readiness.coursesDone}/{readiness.coursesTotal}
                </p>
              </div>
              <div className="rounded-xl bg-white/10 px-3 py-2">
                <p className="text-[10px] text-white/65">DSA &amp; Design</p>
                <p className="font-mono font-bold">
                  {readiness.dsaDone + readiness.designDone}/{readiness.dsaTotal + readiness.designTotal}
                </p>
              </div>
              <div className="rounded-xl bg-white/10 px-3 py-2">
                <p className="text-[10px] text-white/65">Problems + LC</p>
                <p className="font-mono font-bold">
                  {readiness.ideDone + readiness.lcDone}/{totalProblemCount}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Top Mode Switcher: Udemy In-Page Course Player vs Pay Scales & Full Loop Dossier */}
      <div className="no-scrollbar flex w-full items-center gap-1.5 overflow-x-auto rounded-2xl bg-apple-bg p-1.5 sm:w-fit sm:rounded-full">
        <button
          type="button"
          onClick={() => setViewMode('player')}
          className={`inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-5 py-2 text-xs font-bold transition ${
            viewMode === 'player' ? 'bg-apple-text text-white shadow-sm' : 'text-apple-gray hover:text-apple-text'
          }`}
        >
          <PlayCircle className="h-3.5 w-3.5 text-[#56ccf2]" />
          In-Page Udemy Course Player ({readiness.pct}% Ready)
        </button>
        <button
          type="button"
          onClick={() => setViewMode('oa')}
          className={`inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-5 py-2 text-xs font-bold transition ${
            viewMode === 'oa' ? 'bg-[#b45309] text-white shadow-sm' : 'text-apple-gray hover:text-apple-text'
          }`}
        >
          <Clock className="h-3.5 w-3.5" />
          Timed OA Simulator (90m)
        </button>
        <button
          type="button"
          onClick={() => setViewMode('dossier')}
          className={`inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-5 py-2 text-xs font-bold transition ${
            viewMode === 'dossier' ? 'bg-white text-apple-text shadow-sm' : 'text-apple-gray hover:text-apple-text'
          }`}
        >
          <IndianRupee className="h-3.5 w-3.5 text-apple-blue" />
          Pay Scales, Campus Playbook &amp; All Modules Overview
        </button>
      </div>

      {/* MODE 1: UDEMY-STYLE IN-PAGE COURSE PLAYER (NEVER LEAVES COMPANY TAB) */}
      {viewMode === 'player' && (
        <CompanyUdemyPlayer
          company={company}
          activeRole={activeRole}
          problemsById={problemsById}
          lessonSet={lessonSet}
          solvedSet={solvedSet}
          checkedDesigns={checkedDesigns}
          solvedLcSet={solvedLcSet}
          toggleDesignCheck={toggleDesignCheck}
          setDesignDone={setDesignDone}
          toggleLcSolved={toggleLcSolved}
          setLcDone={setLcDone}
          requestedItemId={requestedItemId}
          onSelectItemId={selectItemInPlayer}
          readinessPct={readiness.pct}
          completedCount={readiness.completedItems}
          totalCount={readiness.totalItems}
        />
      )}

      {/* MODE 2: TIMED MULTI-PROBLEM COMPANY OA SIMULATOR */}
      {viewMode === 'oa' && <CompanyOaSimulator key={company.id} initialCompanyId={company.id} />}

      {/* MODE 2: COMPANY DOSSIER (PAY SCALES, CAMPUS STRATEGY, LOOP & BROWSEABLE INDEX) */}
      {viewMode === 'dossier' && (
        <>
      {/* Company Dossier: Pay Scales (India & US), Campus Strategy, Loop & Culture */}
      <section className="grid gap-5 lg:grid-cols-12">
        {/* Left: Compensation Bands + College Playbook */}
        <div className="min-w-0 space-y-5 lg:col-span-7">
          {/* Pay Scale Matrix */}
          <div className="rounded-3xl border border-black/[0.06] bg-white p-5 shadow-sm sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-apple-blue">
                <IndianRupee className="h-3.5 w-3.5" /> {company.name} Compensation &amp; Leveling (2025–26)
              </p>
              <span className="text-[11px] font-medium text-apple-gray">Total Comp (Base + Bonus + Equity)</span>
            </div>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[520px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-black/[0.06] text-[11px] font-bold uppercase tracking-wider text-apple-gray">
                    <th className="pb-2.5 pr-3">Level</th>
                    <th className="pb-2.5 pr-3">India TC</th>
                    <th className="pb-2.5 pr-3">US TC</th>
                    <th className="pb-2.5">Structure &amp; Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/[0.05]">
                  {company.payScales.map((band) => (
                    <tr key={band.level} className="align-top">
                      <td className="py-3 pr-3">
                        <p className="font-semibold text-apple-text">{band.level}</p>
                        <p className="text-[11px] text-apple-gray">{band.titleExample}</p>
                      </td>
                      <td className="py-3 pr-3 font-mono font-bold text-[#008c7a]">{band.indiaComp}</td>
                      <td className="py-3 pr-3 font-mono font-bold text-apple-blue">{band.usComp}</td>
                      <td className="py-3 text-[11.5px] leading-relaxed text-apple-gray">{band.breakdown}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* College Campus & Off-Campus Cracking Strategy */}
          <div className="rounded-3xl border border-black/[0.06] bg-white p-5 shadow-sm sm:p-6">
            <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-apple-blue">
              <GraduationCap className="h-3.5 w-3.5" /> College &amp; Early-Career Hiring Playbook
            </p>
            <ul className="mt-3 space-y-2 text-xs leading-relaxed text-apple-text sm:text-sm">
              {company.campusTips.map((tip, idx) => (
                <li key={idx} className="flex items-start gap-2.5 rounded-2xl bg-apple-bg/55 px-3.5 py-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-apple-blue" />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>

            <div className="mt-4 border-t border-black/[0.05] pt-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-apple-gray">
                {activeRole.roleTitle} Interview Format
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {activeRole.interviewFormat.map((step, idx) => (
                  <span
                    key={step}
                    className="inline-flex items-center gap-1.5 rounded-full bg-apple-bg px-3 py-1 text-xs font-medium text-apple-text"
                  >
                    <span className="font-mono text-[10px] font-bold text-apple-blue">{idx + 1}.</span>
                    {step}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Rounds, Signal Weights, Culture */}
        <div className="min-w-0 space-y-5 lg:col-span-5">
          <div className="rounded-3xl border border-black/[0.06] bg-white p-5 shadow-sm sm:p-6">
            <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-apple-blue">
              <Building2 className="h-3.5 w-3.5" /> {company.name} Loop Rounds &amp; Grading Bar
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-apple-gray">{company.barSummary}</p>

            <div className="mt-4 space-y-2.5">
              {company.rounds.map((rnd, idx) => (
                <div key={rnd.name} className="rounded-2xl border border-black/[0.06] bg-apple-bg/50 p-3.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-apple-blue">
                      Round {idx + 1} · {rnd.name}
                    </span>
                    <span className="rounded-full bg-white px-2.5 py-0.5 font-mono text-[11px] font-semibold text-apple-gray">
                      {rnd.duration}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-apple-gray">{rnd.focus}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-black/[0.06] bg-white p-5 shadow-sm sm:p-6">
            <p className="text-xs font-bold uppercase tracking-wider text-apple-blue">
              Evaluation Weights &amp; Culture
            </p>
            <div className="mt-3.5 space-y-2.5">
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

            <div className="mt-4 border-t border-black/[0.05] pt-3.5">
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
        </div>
      </section>

      {/* Stage Switcher Tabs */}
      <div className="no-scrollbar flex w-full gap-1.5 overflow-x-auto rounded-2xl bg-apple-bg p-1.5 sm:w-fit sm:rounded-full">
        {([
          ['all', 'Complete Path'],
          ['foundations', `0. Basics (${activeRole.foundationLessons.length})`],
          ['courses', `1. Courses (${activeRole.courseLessons.length})`],
          ['dsa', `2. DSA (${activeRole.dsaDays.length})`],
          ['design', `3. HLD & LLD (${activeRole.hldModules.length + activeRole.lldModules.length})`],
          ['problems', `4. Problem Bank (${totalProblemCount})`],
          ['mocks', '5. OA, STAR & Mocks'],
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

      {/* STAGE 0: Absolute Basics (For College Students Starting from Scratch) */}
      {(stageTab === 'all' || stageTab === 'foundations') && (
        <section className="rounded-3xl border border-[#bae6fd] bg-gradient-to-b from-[#f0f9ff] to-white p-5 shadow-sm sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0284c7]">
                <Sprout className="h-3.5 w-3.5" /> Stage 0 · Start From Very Basic (Zero Prerequisites)
              </span>
              <h3 className="mt-1 text-xl font-semibold text-apple-text">
                First-Principles Coding, Big-O, Git, Linux &amp; SQL Warmup
              </h3>
              <p className="mt-1 max-w-2xl text-xs text-apple-gray">
                New to interviews or starting from 1st/2nd year? Finish these fundamentals first before touching Medium DSA or HLD.
              </p>
            </div>
            <span className="rounded-full bg-white px-3 py-1 font-mono text-xs font-semibold text-[#0284c7] shadow-2xs">
              {readiness.foundationsDone}/{readiness.foundationsTotal} done
            </span>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {activeRole.foundationLessons.map((f, idx) => {
              const done = lessonSet.has(lessonKey(f.topicSlug, f.lessonId));
              return (
                <button
                  key={`${f.topicSlug}:${f.lessonId}`}
                  type="button"
                  onClick={() => selectItemInPlayer(`found-${idx}-${f.topicSlug}-${f.lessonId}`)}
                  className={`flex flex-col justify-between rounded-2xl border p-4 text-left transition hover:border-[#0284c7]/60 hover:shadow-sm ${
                    done ? 'border-[#86efac] bg-[#f0fdf4]/80' : 'border-black/[0.07] bg-white'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="rounded-full bg-[#e0f2fe] px-2.5 py-0.5 font-semibold text-[#0369a1]">
                        Step 0.{idx + 1} · {f.courseLabel}
                      </span>
                      {done ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-[#16a34a]">
                          <CheckCircle2 className="h-3.5 w-3.5" /> Done
                        </span>
                      ) : (
                        <span className="text-apple-gray">{f.focusTag}</span>
                      )}
                    </div>
                    <p className="mt-2.5 text-sm font-semibold text-apple-text">{f.title}</p>
                  </div>
                  <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#0284c7]">
                    Open In Course Player <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* STAGE 1: Core Courses & Video Walkthroughs */}
      {(stageTab === 'all' || stageTab === 'courses') && (
        <section className="rounded-3xl border border-black/[0.06] bg-white p-5 shadow-sm sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-apple-blue">
                <BookOpen className="h-3.5 w-3.5" /> Stage 1 · Core Courses &amp; Video Walkthroughs
              </span>
              <h3 className="mt-1 text-xl font-semibold text-apple-text">
                Deep Role-Specific Engineering &amp; Architecture Modules
              </h3>
            </div>
            <span className="rounded-full bg-apple-bg px-3 py-1 font-mono text-xs font-semibold text-apple-text">
              {readiness.coursesDone}/{readiness.coursesTotal} done
            </span>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {activeRole.courseLessons.map((c, idx) => {
              const done = lessonSet.has(lessonKey(c.topicSlug, c.lessonId));
              return (
                <button
                  key={`${c.topicSlug}:${c.lessonId}`}
                  type="button"
                  onClick={() => selectItemInPlayer(`course-${idx}-${c.topicSlug}-${c.lessonId}`)}
                  className={`flex flex-col justify-between rounded-2xl border p-4 text-left transition hover:border-apple-blue/50 hover:shadow-sm ${
                    done ? 'border-[#86efac] bg-[#f0fdf4]/70' : 'border-black/[0.07] bg-apple-bg/40 hover:bg-white'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="rounded-full bg-white px-2.5 py-0.5 font-semibold text-apple-blue shadow-2xs">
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
                    Open In Course Player <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* STAGE 2: Tiered DSA Pattern Mastery (Basic -> Intermediate -> Advanced) */}
      {(stageTab === 'all' || stageTab === 'dsa') && (
        <section className="rounded-3xl border border-black/[0.06] bg-white p-5 shadow-sm sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-apple-blue">
                <Cpu className="h-3.5 w-3.5" /> Stage 2 · {company.name} Tiered DSA Roadmap
              </span>
              <h3 className="mt-1 text-xl font-semibold text-apple-text">
                Interactive DSA Pattern Track — Basic to Advanced
              </h3>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1 rounded-full bg-apple-bg p-1">
                {(['All', 'Basic', 'Intermediate', 'Advanced'] as const).map((tier) => (
                  <button
                    key={tier}
                    type="button"
                    onClick={() => setDsaTierFilter(tier)}
                    className={`rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                      dsaTierFilter === tier ? 'bg-white text-apple-text shadow-xs' : 'text-apple-gray'
                    }`}
                  >
                    {tier}
                  </button>
                ))}
              </div>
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
            {filteredDsaDays.map((d) => {
              const done = lessonSet.has(lessonKey('python-dsa-105', d.lessonId));
              return (
                <button
                  key={d.lessonId}
                  type="button"
                  onClick={() => selectItemInPlayer(`dsa-${d.lessonId}`)}
                  className={`flex flex-col justify-between rounded-2xl border p-4 text-left transition hover:border-apple-blue/50 hover:shadow-sm ${
                    done ? 'border-[#86efac] bg-[#f0fdf4]/70' : 'border-black/[0.07] bg-white hover:bg-[#f9fbff]'
                  }`}
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-1.5 text-[11px]">
                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${TIER_BADGE[d.tier]}`}>
                        {d.tier}
                      </span>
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
                    <p className="mt-2 text-sm font-semibold text-apple-text">
                      {d.title.replace(/^Day\s+\d+\s*[:·-]\s*/i, '')}
                    </p>
                  </div>
                  <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-apple-blue">
                    Open In Course Player <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* STAGE 3: HLD & LLD Architecture */}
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
                    <div className="mt-3 rounded-xl bg-white/90 px-3 py-2 text-[11.5px] leading-relaxed text-apple-gray">
                      <span className="font-bold text-apple-text">Key Tradeoffs: </span>
                      {h.tradeoffs}
                    </div>
                    {h.lessonRef && (
                      <button
                        type="button"
                        onClick={() => selectItemInPlayer(`hld-${h.id}`)}
                        className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-apple-blue hover:underline"
                      >
                        <Compass className="h-3.5 w-3.5" /> Practice {h.lessonRef.label} In Player <ArrowRight className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* LLD */}
          <div className="min-w-0 rounded-3xl border border-black/[0.06] bg-white p-5 shadow-sm sm:p-7 lg:col-span-6">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#7c3aed]">
              <GitBranch className="h-3.5 w-3.5" /> Stage 3B · Low-Level Design (LLD) &amp; Machine Coding
            </span>
            <h3 className="mt-1 text-xl font-semibold text-apple-text">Clean Code, SOLID &amp; Concurrency</h3>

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
                    <div className="mt-3 rounded-xl bg-white/90 px-3 py-2 text-[11.5px] leading-relaxed text-apple-gray">
                      <span className="font-bold text-apple-text">Edge Cases &amp; Locks: </span>
                      {l.edgeCases}
                    </div>
                    {l.lessonRef && (
                      <button
                        type="button"
                        onClick={() => selectItemInPlayer(`lld-${l.id}`)}
                        className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#6d28d9] hover:underline"
                      >
                        <Terminal className="h-3.5 w-3.5" /> Code {l.title} In Player <ArrowRight className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* STAGE 4: Complete Problem Bank (In-Browser IDE + Full Company LeetCode List) */}
      {(stageTab === 'all' || stageTab === 'problems') && (
        <section className="space-y-6 rounded-3xl border border-black/[0.06] bg-white p-5 shadow-sm sm:p-7">
          <div className="flex flex-col justify-between gap-4 border-b border-black/[0.06] pb-5 lg:flex-row lg:items-end">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-apple-blue">
                <Code2 className="h-3.5 w-3.5" /> Stage 4 · Complete {company.name} Coding &amp; SQL Bank
              </span>
              <h3 className="mt-1 text-xl font-semibold text-apple-text">
                In-Browser IDE Gauntlet + Tagged LeetCode Master List ({readiness.ideDone + readiness.lcDone}/
                {totalProblemCount} Solved)
              </h3>
            </div>

            {/* Search & Shared Filters */}
            <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-apple-gray" />
                <input
                  type="text"
                  value={problemQuery}
                  onChange={(e) => setProblemQuery(e.target.value)}
                  placeholder="Search #, title, pattern..."
                  className="w-full rounded-full border border-black/[0.08] bg-apple-bg/50 py-1.5 pl-8 pr-4 text-[16px] text-apple-text placeholder:text-apple-gray focus:border-apple-blue focus:bg-white focus:outline-none sm:w-56 sm:text-xs"
                />
              </div>

              <div className="no-scrollbar flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0">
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
          </div>

          {/* 4A: In-Browser IDE Problems */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-sm font-bold text-apple-text">
                4A · Solve Right Here in Tech Journal IDE ({readiness.ideDone}/{readiness.ideTotal})
              </h4>
              <span className="text-xs text-apple-gray">Auto-graded Python / JS / Rust / SQL test runner</span>
            </div>

            {filteredIdeProblems.length === 0 ? (
              <p className="mt-3 rounded-2xl bg-apple-bg/50 p-4 text-xs text-apple-gray">
                No IDE problems match the current filter.
              </p>
            ) : (
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {filteredIdeProblems.map(({ ref, problem }) => {
                  const isSolved = solvedSet.has(problem.id);
                  const isSql = problem.kind === 'sql';
                  return (
                    <button
                      key={problem.id}
                      type="button"
                      onClick={() => selectItemInPlayer(`prob-${problem.id}`)}
                      className={`flex items-start justify-between gap-3 rounded-2xl border p-4 text-left transition hover:border-apple-blue/50 hover:shadow-sm ${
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
                              Python / JS / Rust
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
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* 4B: Full Company-Tagged LeetCode Problem List */}
          <div className="border-t border-black/[0.06] pt-5">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h4 className="inline-flex items-center gap-1.5 text-sm font-bold text-apple-text">
                  <Flame className="h-4 w-4 text-[#d91b42]" />
                  4B · {company.name} Most-Asked LeetCode List ({readiness.lcDone}/{readiness.lcTotal})
                </h4>
                <p className="text-xs text-apple-gray">
                  Frequency-ranked questions reported in {company.name} OAs &amp; technical loops. Click checkboxes to track completion.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-1 rounded-full bg-apple-bg p-1">
                  {(['All', 'Very High', 'High', 'Medium'] as const).map((fq) => (
                    <button
                      key={fq}
                      type="button"
                      onClick={() => setFreqFilter(fq)}
                      className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                        freqFilter === fq ? 'bg-white text-apple-text shadow-xs' : 'text-apple-gray'
                      }`}
                    >
                      {fq === 'All' ? 'Any Freq' : fq}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => setShowAllHints((v) => !v)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-black/[0.08] bg-white px-3 py-1.5 text-xs font-semibold text-apple-text hover:bg-apple-bg"
                >
                  {showAllHints ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  {showAllHints ? 'Hide Hints' : 'Show All Hints'}
                </button>
              </div>
            </div>

            {filteredExternalQuestions.length === 0 ? (
              <p className="mt-4 rounded-2xl bg-apple-bg/50 p-4 text-xs text-apple-gray">
                No tagged LeetCode questions match your filter criteria.
              </p>
            ) : (
              <div className="mt-4 space-y-2.5">
                {filteredExternalQuestions.map((q) => {
                  const done = isLcSolved(q);
                  const hintVisible = showAllHints || revealedHints.has(q.slug);
                  return (
                    <div
                      key={`${company.id}-${q.number}-${q.slug}`}
                      className={`rounded-2xl border p-3.5 transition sm:p-4 ${
                        done ? 'border-[#86efac] bg-[#f0fdf4]/65' : 'border-black/[0.07] bg-white hover:border-black/[0.15]'
                      }`}
                    >
                      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                        <div className="flex min-w-0 items-start gap-3">
                          <button
                            type="button"
                            onClick={() => toggleLcSolved(q)}
                            aria-label={`Mark LC ${q.number} ${q.title} solved`}
                            className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition ${
                              done
                                ? 'border-[#16a34a] bg-[#16a34a] text-white'
                                : 'border-black/20 bg-white hover:border-apple-blue'
                            }`}
                          >
                            {done && <Check className="h-3.5 w-3.5" />}
                          </button>

                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                              <span className="font-mono font-bold text-apple-gray">LC #{q.number}</span>
                              <span className={`rounded-full px-2 py-0.5 font-semibold ${DIFF_BADGE[q.difficulty]}`}>
                                {q.difficulty}
                              </span>
                              <span className={`rounded-full px-2 py-0.5 font-semibold ${FREQ_BADGE[q.frequency]}`}>
                                {q.frequency} Freq
                              </span>
                              <span className="rounded-full bg-apple-bg px-2.5 py-0.5 font-medium text-apple-text">
                                {q.pattern}
                              </span>
                            </div>
                            <p className={`mt-1 text-sm font-semibold ${done ? 'text-[#166534]' : 'text-apple-text'}`}>
                              {q.title}
                            </p>
                          </div>
                        </div>

                        <div className="flex shrink-0 flex-wrap items-center gap-2 pl-8 sm:pl-0">
                          <button
                            type="button"
                            onClick={() => toggleHint(q.slug)}
                            className="inline-flex items-center gap-1 rounded-full bg-apple-bg px-3 py-1.5 text-xs font-semibold text-apple-text hover:bg-black/[0.08]"
                          >
                            <Lightbulb className="h-3.5 w-3.5 text-[#d97706]" />
                            {hintVisible ? 'Hide Hint' : 'Hint'}
                          </button>

                          <button
                            type="button"
                            onClick={() => selectItemInPlayer(`lc-${q.number}-${q.slug}`)}
                            className="inline-flex items-center gap-1 rounded-full bg-[#e8f1fd] px-3 py-1.5 text-xs font-semibold text-apple-blue hover:bg-[#d8e8fc]"
                          >
                            {q.portalProblemId ? 'Solve In-Page IDE' : 'Open In Practice Studio'} <ArrowRight className="h-3 w-3" />
                          </button>
                        </div>
                      </div>

                      {hintVisible && (
                        <div className="mt-2.5 rounded-xl bg-[#fffbeb] px-3.5 py-2 text-xs leading-relaxed text-[#92400e] sm:ml-8">
                          <span className="font-bold">Optimal Pattern Hint: </span>
                          {q.hint}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      )}

      {/* STAGE 5: OA Constraint Sheet, Behavioral STAR Stories & Proctored Mocks */}
      {(stageTab === 'all' || stageTab === 'mocks') && (
        <section className="space-y-5">
          {/* OA Time Complexity Cheat Sheet for College Students */}
          <div className="rounded-3xl border border-black/[0.06] bg-white p-5 shadow-sm sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-apple-blue">
                <Terminal className="h-3.5 w-3.5" /> Online Assessment (OA) Big-O Constraint Cheat Sheet
              </p>
              <span className="text-xs text-apple-gray">10^7 – 10^8 ops/sec budget on {company.oaPlatform}</span>
            </div>
            <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
              {OA_CONSTRAINT_CHEATSHEET.map((row) => (
                <div key={row.n} className="rounded-2xl border border-black/[0.06] bg-apple-bg/50 px-3.5 py-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <code className="font-mono font-bold text-apple-text">{row.n}</code>
                    <code className="rounded bg-white px-2 py-0.5 font-mono text-[11px] font-bold text-apple-blue">
                      {row.complexity}
                    </code>
                  </div>
                  <p className="mt-1 text-[11.5px] text-apple-gray">{row.algo}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="grid gap-5 lg:grid-cols-12">
            {/* Behavioral STAR */}
            <div className="min-w-0 rounded-3xl border border-black/[0.06] bg-white p-5 shadow-sm sm:p-7 lg:col-span-7">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-apple-blue">
                <MessageSquareQuote className="h-3.5 w-3.5" /> Stage 5A · Behavioral &amp; Culture Loop
              </span>
              <h3 className="mt-1 text-xl font-semibold text-apple-text">
                {company.name} STAR Prompts &amp; Rubric Signals
              </h3>

              <div className="mt-4 space-y-3">
                {activeRole.behavioralPrompts.map((item, idx) => {
                  const id = `${activeRole.roleKey}-beh-${idx}`;
                  const done = checkedDesigns.has(id);
                  return (
                    <div
                      key={id}
                      className={`rounded-2xl border p-4 ${
                        done ? 'border-[#86efac] bg-[#f0fdf4]/60' : 'border-black/[0.07] bg-apple-bg/40'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold text-apple-blue shadow-2xs">
                          Signal: {item.signal}
                        </span>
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
                      <p className="mt-2 text-sm font-medium leading-relaxed text-apple-text">
                        "{item.prompt}"
                      </p>
                      <p className="mt-1.5 text-xs leading-relaxed text-apple-gray">
                        <span className="font-semibold text-apple-text">How to structure: </span>
                        {item.frameworkHint}
                      </p>
                    </div>
                  );
                })}
              </div>

              {activeRole.behavioralPrompts[0] && (
                <button
                  type="button"
                  onClick={() => selectItemInPlayer(`beh-${activeRole.roleKey}-0`)}
                  className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-apple-blue hover:underline"
                >
                  Practice STAR Drafts In Course Player <ArrowRight className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {/* Timed Mocks */}
            <div className="min-w-0 rounded-3xl bg-[#141417] p-5 text-white shadow-lg sm:p-7 lg:col-span-5">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#56ccf2]">
                <Target className="h-3.5 w-3.5" /> Stage 5B · Final Timed Mocks
              </span>
              <h3 className="mt-1 text-xl font-semibold">Validate Offer Readiness</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-white/75">
                Once your {company.name} readiness hits 80%+, complete these timed proctored quizzes and certification sims to simulate real loop pressure.
              </p>

              <div className="mt-5 space-y-3">
                {activeRole.mocks.map((m) => (
                  <button
                    key={`${m.kind}:${m.slug}`}
                    type="button"
                    onClick={() => selectItemInPlayer(`mock-${m.kind}-${m.slug}`)}
                    className="flex w-full items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.07] p-4 text-left transition hover:bg-white/[0.13]"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-apple-blue/20 text-[#56ccf2]">
                        {m.kind === 'cert' ? <Award className="h-4 w-4" /> : <ShieldCheck className="h-4 w-4" />}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-white">{m.label}</p>
                        <p className="text-[11px] text-white/60">
                          {m.kind === 'cert' ? 'In-Page Cert Prep' : 'In-Page Timed Mock Quiz'}
                        </p>
                      </div>
                    </div>
                    <ArrowRight className="h-4 w-4 shrink-0 text-[#56ccf2]" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}
        </>
      )}
    </div>
  );
}
