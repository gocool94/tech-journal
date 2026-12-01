import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import CodeMirror from '@uiw/react-codemirror';
import { javascript } from '@codemirror/lang-javascript';
import { python } from '@codemirror/lang-python';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Circle,
  Code2,
  Database,
  FileText,
  Flame,
  Layers,
  List,
  Loader2,
  Play,
  RotateCcw,
  Search,
  Send,
  Shuffle,
  Sparkles,
  Terminal,
  X,
  XCircle,
} from 'lucide-react';
import { CATEGORIES, problems, type Category, type Difficulty, type Problem } from '../data/problems';
import { loadPython, runJavaScript, runPython, show, type RunOutput } from '../lib/runner';
import { progress, streak, useProgress } from '../lib/progress';
import { useSeo } from '../lib/seo';
import { ease } from '../components/motion';

type Lang = 'py' | 'js';
type StatusFilter = 'All' | 'Todo' | 'Solved';

const PAGE_SIZE = 25;

// Authentic LeetCode difficulty palette adapted cleanly for light UI
const diffColor: Record<Difficulty, string> = {
  Easy: 'text-[#00af9b]',
  Medium: 'text-[#d98200]',
  Hard: 'text-[#ff2d55]',
};

const diffBg: Record<Difficulty, string> = {
  Easy: 'bg-[#e6f7f5] text-[#008c7a]',
  Medium: 'bg-[#fff4e0] text-[#b86e00]',
  Hard: 'bg-[#ffe8ed] text-[#d91b42]',
};

const diffBar: Record<Difficulty, string> = {
  Easy: 'bg-[#00b8a3]',
  Medium: 'bg-[#ffc01e]',
  Hard: 'bg-[#ff375f]',
};

function renderFormattedText(text: string) {
  return text.split('`').map((part, i) =>
    i % 2 ? (
      <code
        key={i}
        className="mx-0.5 rounded-md border border-black/[0.06] bg-[#f4f5f7] px-1.5 py-0.5 font-mono text-[13px] font-medium text-[#0071e3]"
      >
        {part}
      </code>
    ) : (
      <span key={i}>{part}</span>
    ),
  );
}

function getParamNames(problem: Problem, lang: Lang): string[] {
  if (problem.params && problem.params.length > 0) return problem.params;
  const src = lang === 'js' ? problem.starter.js : problem.starter.py;
  const match = src?.match(/\(([^)]*)\)/);
  if (match && match[1].trim()) {
    return match[1]
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return problem.tests[0]?.input.map((_, i) => `arg${i + 1}`) ?? [];
}

/* ============================================================================
   VIEW 1: LEETCODE PROBLEMSET CATALOG (/practice)
   ============================================================================ */
function ProblemCatalog() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { solved, days } = useProgress();
  const solvedSet = useMemo(() => new Set(solved), [solved]);
  const dayStreak = streak(days);

  const initialCat = searchParams.get('category');
  const [selectedCategory, setSelectedCategory] = useState<'All' | Category>(() =>
    initialCat && (CATEGORIES as readonly string[]).includes(initialCat) ? (initialCat as Category) : 'All',
  );
  const [selectedDifficulty, setSelectedDifficulty] = useState<'All' | Difficulty>('All');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');
  const [query, setQuery] = useState('');
  const [showAllTopics, setShowAllTopics] = useState(false);
  const [page, setPage] = useState(1);

  const handleSelectCategory = (cat: 'All' | Category) => {
    setSelectedCategory(cat);
    setPage(1);
    if (cat === 'All') {
      searchParams.delete('category');
    } else {
      searchParams.set('category', cat);
    }
    setSearchParams(searchParams, { replace: true });
  };

  const categoryStats = useMemo(() => {
    const map = new Map<Category, { total: number; solved: number }>();
    for (const c of CATEGORIES) map.set(c, { total: 0, solved: 0 });
    for (const p of problems) {
      const entry = map.get(p.category);
      if (entry) {
        entry.total += 1;
        if (solvedSet.has(p.id)) entry.solved += 1;
      }
    }
    return map;
  }, [solvedSet]);

  const diffStats = useMemo(() => {
    const totals = { Easy: 0, Medium: 0, Hard: 0 };
    const done = { Easy: 0, Medium: 0, Hard: 0 };
    for (const p of problems) {
      totals[p.difficulty] += 1;
      if (solvedSet.has(p.id)) done[p.difficulty] += 1;
    }
    return { totals, done };
  }, [solvedSet]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return problems.filter((p) => {
      if (selectedCategory !== 'All' && p.category !== selectedCategory) return false;
      if (selectedDifficulty !== 'All' && p.difficulty !== selectedDifficulty) return false;
      const isSolved = solvedSet.has(p.id);
      if (statusFilter === 'Solved' && !isSolved) return false;
      if (statusFilter === 'Todo' && isSolved) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.topic.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        String(p.number) === q.replace(/^#/, '')
      );
    });
  }, [selectedCategory, selectedDifficulty, statusFilter, query, solvedSet]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const pickOne = () => {
    const pool = filtered.filter((p) => !solvedSet.has(p.id));
    const list = pool.length > 0 ? pool : filtered.length > 0 ? filtered : problems;
    const chosen = list[Math.floor(Math.random() * list.length)];
    if (chosen) navigate(`/practice/${chosen.id}`);
  };

  const dailyPick = useMemo(() => {
    const dayIndex = Math.floor(Date.now() / 86_400_000) % problems.length;
    return problems.find((p) => !solvedSet.has(p.id)) ?? problems[dayIndex] ?? problems[0];
  }, [solvedSet]);

  // SVG donut geometry
  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const pct = problems.length > 0 ? solved.length / problems.length : 0;
  const dashOffset = circumference * (1 - pct);

  const visibleCategories = showAllTopics ? CATEGORIES : CATEGORIES.slice(0, 7);

  return (
    <div className="w-full space-y-6 py-4 sm:py-6">
      {/* Top Study Plans Row (LeetCode Study Plan Cards) */}
      <section className="grid gap-4 md:grid-cols-3">
        <button
          type="button"
          onClick={() => handleSelectCategory('Python Basics')}
          className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0071e3] to-[#2997ff] p-6 text-left text-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg"
        >
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold whitespace-nowrap">
              <Code2 className="h-3.5 w-3.5" /> Study Plan
            </span>
            <ArrowRight className="h-4 w-4 opacity-80 transition group-hover:translate-x-1" />
          </div>
          <h2 className="mt-4 text-xl font-semibold">Python Fundamentals</h2>
          <p className="mt-1 text-xs text-white/80">
            26 core exercises on loops, logic, slicing &amp; clean Python syntax.
          </p>
        </button>

        <button
          type="button"
          onClick={() => handleSelectCategory('Data Engineering')}
          className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#1d1d1f] to-[#343438] p-6 text-left text-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg"
        >
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold whitespace-nowrap">
              <Database className="h-3.5 w-3.5 text-[#30d158]" /> Job Track
            </span>
            <ArrowRight className="h-4 w-4 opacity-80 transition group-hover:translate-x-1" />
          </div>
          <h2 className="mt-4 text-xl font-semibold">Data Engineering Prep</h2>
          <p className="mt-1 text-xs text-white/80">
            25 pipeline challenges: ETL cleaning, joins, deduplication &amp; logs.
          </p>
        </button>

        <button
          type="button"
          onClick={() => handleSelectCategory('Dynamic Programming')}
          className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#6e56cf] to-[#9b5de5] p-6 text-left text-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg"
        >
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold whitespace-nowrap">
              <Sparkles className="h-3.5 w-3.5" /> Interview Focus
            </span>
            <ArrowRight className="h-4 w-4 opacity-80 transition group-hover:translate-x-1" />
          </div>
          <h2 className="mt-4 text-xl font-semibold">Interview Algorithms</h2>
          <p className="mt-1 text-xs text-white/80">
            Master Two Pointers, Hash Maps, Recursion &amp; Dynamic Programming.
          </p>
        </button>
      </section>

      {/* Main LeetCode Grid: Problem Table (Left) + Session Card (Right) */}
      <div className="grid items-start gap-6 lg:grid-cols-[1fr_320px]">
        {/* LEFT COLUMN */}
        <div className="min-w-0 space-y-5">
          {/* Topic Tags Ribbon */}
          <div className="rounded-3xl border border-black/[0.06] bg-white p-4 shadow-sm sm:p-5">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleSelectCategory('All')}
                className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  selectedCategory === 'All'
                    ? 'bg-apple-text text-white shadow-sm'
                    : 'bg-apple-bg text-apple-text hover:bg-[#e8e8ed]'
                }`}
              >
                <span>All Topics</span>
                <span className={selectedCategory === 'All' ? 'text-white/75' : 'text-apple-gray'}>
                  {problems.length}
                </span>
              </button>

              {visibleCategories.map((cat) => {
                const st = categoryStats.get(cat) ?? { total: 0, solved: 0 };
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => handleSelectCategory(cat)}
                    className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                      active
                        ? 'bg-apple-blue text-white shadow-sm'
                        : 'bg-apple-bg text-apple-text hover:bg-[#e8e8ed]'
                    }`}
                  >
                    <span>{cat}</span>
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[11px] font-semibold ${
                        active ? 'bg-white/20 text-white' : 'bg-white text-apple-gray'
                      }`}
                    >
                      {st.total}
                    </span>
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => setShowAllTopics((s) => !s)}
                className="inline-flex items-center gap-1 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold text-apple-blue hover:bg-apple-bg"
              >
                {showAllTopics ? 'Collapse' : `+${CATEGORIES.length - 7} more`}
                <ChevronDown className={`h-3.5 w-3.5 transition-transform ${showAllTopics ? 'rotate-180' : ''}`} />
              </button>
            </div>

            {/* Filter Toolbar */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-black/[0.06] pt-4">
              <div className="relative min-w-[220px] flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-apple-gray" />
                <input
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setPage(1);
                  }}
                  placeholder={`Search ${problems.length} problems by title, #, or topic...`}
                  className="w-full rounded-2xl border border-black/[0.08] bg-apple-bg/70 py-2 pl-10 pr-4 text-sm outline-none transition focus:border-apple-blue focus:bg-white"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center rounded-2xl bg-apple-bg p-1">
                  {(['All', 'Easy', 'Medium', 'Hard'] as const).map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => {
                        setSelectedDifficulty(d);
                        setPage(1);
                      }}
                      className={`whitespace-nowrap rounded-xl px-3 py-1 text-xs font-semibold transition ${
                        selectedDifficulty === d
                          ? 'bg-white text-apple-text shadow-sm'
                          : 'text-apple-gray hover:text-apple-text'
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>

                <div className="flex items-center rounded-2xl bg-apple-bg p-1">
                  {(['All', 'Todo', 'Solved'] as const).map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => {
                        setStatusFilter(s);
                        setPage(1);
                      }}
                      className={`whitespace-nowrap rounded-xl px-3 py-1 text-xs font-semibold transition ${
                        statusFilter === s
                          ? 'bg-white text-apple-text shadow-sm'
                          : 'text-apple-gray hover:text-apple-text'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={pickOne}
                  className="inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-2xl bg-[#2cbb5d] px-4 text-xs font-semibold text-white shadow-sm transition hover:bg-[#26a651] active:scale-95"
                >
                  <Shuffle className="h-3.5 w-3.5" /> Pick One
                </button>
              </div>
            </div>
          </div>

          {/* LeetCode Problems Table */}
          <div className="overflow-hidden rounded-3xl border border-black/[0.06] bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-black/[0.06] bg-[#fafafa] text-xs font-semibold uppercase tracking-wider text-apple-gray">
                    <th className="w-16 py-3.5 pl-5 pr-2">Status</th>
                    <th className="py-3.5 px-3">Title</th>
                    <th className="hidden py-3.5 px-3 md:table-cell">Category</th>
                    <th className="hidden py-3.5 px-3 sm:table-cell">Tests</th>
                    <th className="w-28 py-3.5 pl-3 pr-5 text-right">Difficulty</th>
                  </tr>
                </thead>
                <tbody>
                  {pageItems.length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-16 text-center text-sm text-apple-gray">
                        No problems match your filters.{' '}
                        <button
                          type="button"
                          onClick={() => {
                            handleSelectCategory('All');
                            setSelectedDifficulty('All');
                            setStatusFilter('All');
                            setQuery('');
                          }}
                          className="font-semibold text-apple-blue hover:underline"
                        >
                          Reset all filters
                        </button>
                      </td>
                    </tr>
                  )}
                  {pageItems.map((p, idx) => {
                    const isSolved = solvedSet.has(p.id);
                    return (
                      <tr
                        key={p.id}
                        onClick={() => navigate(`/practice/${p.id}`)}
                        className={`cursor-pointer border-b border-black/[0.04] transition hover:bg-[#f0f7ff] ${
                          idx % 2 === 1 ? 'bg-[#fafafa]/70' : 'bg-white'
                        }`}
                      >
                        <td className="py-3.5 pl-5 pr-2">
                          {isSolved ? (
                            <CheckCircle2 className="h-4 w-4 text-[#2cbb5d]" />
                          ) : (
                            <Circle className="h-4 w-4 text-black/15" />
                          )}
                        </td>
                        <td className="py-3.5 px-3">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-apple-text hover:text-apple-blue">
                              {p.number}. {p.title}
                            </span>
                            {p.fn.js && (
                              <span className="rounded bg-apple-bg px-1.5 py-0.5 text-[10px] font-medium text-apple-gray">
                                PY · JS
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 text-xs text-apple-gray md:hidden">{p.category}</p>
                        </td>
                        <td className="hidden py-3.5 px-3 md:table-cell">
                          <span className="inline-block whitespace-nowrap rounded-full bg-apple-bg px-2.5 py-0.5 text-xs font-medium text-apple-text">
                            {p.category}
                          </span>
                        </td>
                        <td className="hidden py-3.5 px-3 text-xs text-apple-gray sm:table-cell">
                          {p.tests.length} cases
                        </td>
                        <td className={`py-3.5 pl-3 pr-5 text-right text-xs font-semibold ${diffColor[p.difficulty]}`}>
                          {p.difficulty}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination Footer */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-black/[0.06] bg-[#fafafa] px-5 py-3.5 text-xs text-apple-gray">
              <span>
                Showing <strong className="text-apple-text">{filtered.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1}</strong>
                –
                <strong className="text-apple-text">{Math.min(safePage * PAGE_SIZE, filtered.length)}</strong> of{' '}
                <strong className="text-apple-text">{filtered.length}</strong> problems
              </span>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="inline-flex h-8 items-center gap-1 rounded-xl border border-black/[0.08] bg-white px-2.5 font-semibold text-apple-text transition hover:bg-apple-bg disabled:opacity-40"
                >
                  <ChevronLeft className="h-3.5 w-3.5" /> Prev
                </button>
                <span className="px-2 font-medium text-apple-text">
                  Page {safePage} / {totalPages}
                </span>
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="inline-flex h-8 items-center gap-1 rounded-xl border border-black/[0.08] bg-white px-2.5 font-semibold text-apple-text transition hover:bg-apple-bg disabled:opacity-40"
                >
                  Next <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT SIDEBAR: LeetCode Session & Progress Card */}
        <aside className="space-y-5 lg:sticky lg:top-20">
          {/* Circular Solved Donut + Difficulty Breakdown */}
          <div className="rounded-3xl border border-black/[0.06] bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-apple-text">Session Progress</h3>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#fff4e0] px-2.5 py-0.5 text-[11px] font-semibold text-[#c93400]">
                <Flame className="h-3 w-3" /> {dayStreak}d streak
              </span>
            </div>

            <div className="mt-5 flex items-center gap-5">
              {/* SVG Donut */}
              <div className="relative flex h-24 w-24 shrink-0 items-center justify-center">
                <svg className="h-24 w-24 -rotate-90" viewBox="0 0 96 96">
                  <circle cx="48" cy="48" r={radius} fill="none" stroke="#f0f0f5" strokeWidth="7" />
                  <circle
                    cx="48"
                    cy="48"
                    r={radius}
                    fill="none"
                    stroke="#2cbb5d"
                    strokeWidth="7"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={dashOffset}
                    className="transition-all duration-700"
                  />
                </svg>
                <div className="absolute text-center">
                  <p className="text-xl font-bold leading-none text-apple-text">{solved.length}</p>
                  <p className="mt-0.5 text-[10px] font-medium text-apple-gray">/ {problems.length}</p>
                </div>
              </div>

              {/* Difficulty Progress Bars */}
              <div className="flex-1 space-y-2.5">
                {(['Easy', 'Medium', 'Hard'] as Difficulty[]).map((d) => {
                  const totalD = diffStats.totals[d];
                  const doneD = diffStats.done[d];
                  const w = totalD > 0 ? Math.round((doneD / totalD) * 100) : 0;
                  return (
                    <div key={d}>
                      <div className="flex items-center justify-between text-xs">
                        <span className={`font-semibold ${diffColor[d]}`}>{d}</span>
                        <span className="font-medium text-apple-text">
                          {doneD}
                          <span className="text-apple-gray">/{totalD}</span>
                        </span>
                      </div>
                      <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-[#f0f0f5]">
                        <div className={`h-full rounded-full ${diffBar[d]} transition-all`} style={{ width: `${w}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Daily Challenge Card */}
          <div className="rounded-3xl border border-black/[0.06] bg-white p-6 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wider text-apple-blue">Recommended Next</p>
            <h3 className="mt-1.5 text-lg font-semibold leading-snug text-apple-text">
              #{dailyPick.number}. {dailyPick.title}
            </h3>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${diffBg[dailyPick.difficulty]}`}>
                {dailyPick.difficulty}
              </span>
              <span className="rounded-full bg-apple-bg px-2.5 py-0.5 text-[11px] font-medium text-apple-gray">
                {dailyPick.category}
              </span>
            </div>
            <Link
              to={`/practice/${dailyPick.id}`}
              className="mt-4 inline-flex w-full items-center justify-center gap-2 whitespace-nowrap rounded-2xl bg-apple-blue px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-apple-bluehover"
            >
              <Play className="h-3.5 w-3.5" /> Solve Challenge
            </Link>
          </div>

          {/* Category Progress Overview */}
          <div className="rounded-3xl border border-black/[0.06] bg-white p-6 shadow-sm">
            <h3 className="text-sm font-semibold text-apple-text">Topic Tracks</h3>
            <div className="mt-3 space-y-2.5">
              {CATEGORIES.slice(0, 6).map((cat) => {
                const st = categoryStats.get(cat) ?? { total: 0, solved: 0 };
                const w = st.total > 0 ? Math.round((st.solved / st.total) * 100) : 0;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => handleSelectCategory(cat)}
                    className="block w-full text-left transition hover:opacity-80"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-apple-text">{cat}</span>
                      <span className="text-apple-gray">
                        {st.solved}/{st.total}
                      </span>
                    </div>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-[#f0f0f5]">
                      <div className="h-full rounded-full bg-apple-blue transition-all" style={{ width: `${w}%` }} />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

/* ============================================================================
   VIEW 2: LEETCODE SPLIT-PANE CODING WORKSPACE (/practice/:id)
   ============================================================================ */
function ProblemWorkspace({ problemId }: { problemId: string }) {
  const navigate = useNavigate();
  const { solved } = useProgress();
  const solvedSet = useMemo(() => new Set(solved), [solved]);

  const problem = useMemo(() => problems.find((p) => p.id === problemId) ?? problems[0], [problemId]);
  const problemIndex = useMemo(() => problems.findIndex((p) => p.id === problem.id), [problem.id]);
  const prevProblem = problemIndex > 0 ? problems[problemIndex - 1] : null;
  const nextProblem = problemIndex < problems.length - 1 ? problems[problemIndex + 1] : null;

  const supportsJs = Boolean(problem.fn.js && problem.starter.js);
  const [preferredLang, setPreferredLang] = useState<Lang>(
    () => (localStorage.getItem('tj:lang') as Lang) || 'py',
  );
  const lang: Lang = supportsJs ? preferredLang : 'py';

  const [code, setCode] = useState('');
  const [output, setOutput] = useState<RunOutput | null>(null);
  const [running, setRunning] = useState(false);

  // Left & bottom LeetCode pane tabs
  const [leftTab, setLeftTab] = useState<'description' | 'cases' | 'status'>('description');
  const [consoleTab, setConsoleTab] = useState<'testcase' | 'result'>('testcase');
  const [activeCaseIdx, setActiveCaseIdx] = useState(0);

  // Slide-over Problem List Drawer
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerQuery, setDrawerQuery] = useState('');
  const [drawerCategory, setDrawerCategory] = useState<'All' | Category>('All');

  const draftKey = `tj:code:${problem.id}:${lang}`;
  const paramNames = useMemo(() => getParamNames(problem, lang), [problem, lang]);

  useEffect(() => {
    const fallback = lang === 'js' ? (problem.starter.js ?? problem.starter.py) : problem.starter.py;
    setCode(localStorage.getItem(draftKey) ?? fallback);
    setOutput(null);
    setConsoleTab('testcase');
    setActiveCaseIdx(0);
  }, [draftKey, lang, problem]);

  useEffect(() => {
    localStorage.setItem('tj:lang', preferredLang);
    if (lang === 'py') loadPython().catch(() => undefined);
  }, [lang, preferredLang]);

  const onChange = useCallback(
    (v: string) => {
      setCode(v);
      localStorage.setItem(draftKey, v);
    },
    [draftKey],
  );

  const extensions = useMemo(() => [lang === 'js' ? javascript() : python()], [lang]);

  const [runMode, setRunMode] = useState<'run' | 'submit'>('submit');

  const executeCode = async (isSubmit: boolean) => {
    setRunMode(isSubmit ? 'submit' : 'run');
    setRunning(true);
    setOutput(null);
    setConsoleTab('result');
    const fn = lang === 'js' ? (problem.fn.js ?? problem.fn.py) : problem.fn.py;
    const cases = isSubmit ? problem.tests : problem.tests.slice(0, 3);
    const out =
      lang === 'js'
        ? await runJavaScript(code, fn, cases)
        : await runPython(code, fn, cases);
    setOutput(out);
    setRunning(false);
    setActiveCaseIdx(0);
    if (isSubmit && !out.fatal) {
      const passedAll = out.results.length > 0 && out.results.every((r) => r.pass);
      progress.recordAttempt(problem.id, passedAll);
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && !running) {
        e.preventDefault();
        void executeCode(e.shiftKey);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const reset = () => {
    localStorage.removeItem(draftKey);
    setCode(lang === 'js' ? (problem.starter.js ?? problem.starter.py) : problem.starter.py);
    setOutput(null);
    setConsoleTab('testcase');
  };

  const pickRandom = () => {
    const unsolved = problems.filter((p) => !solvedSet.has(p.id) && p.id !== problem.id);
    const list = unsolved.length > 0 ? unsolved : problems;
    const chosen = list[Math.floor(Math.random() * list.length)];
    if (chosen) navigate(`/practice/${chosen.id}`);
  };

  const drawerProblems = useMemo(() => {
    const q = drawerQuery.trim().toLowerCase();
    return problems.filter((p) => {
      if (drawerCategory !== 'All' && p.category !== drawerCategory) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        String(p.number) === q.replace(/^#/, '')
      );
    });
  }, [drawerQuery, drawerCategory]);

  const passed = output?.results.filter((r) => r.pass).length ?? 0;
  const total = output?.results.length ?? 0;
  const allPassed = Boolean(output && !output.fatal && total > 0 && passed === total);
  const currentCase = problem.tests[activeCaseIdx] ?? problem.tests[0];
  const currentResult = output?.results[activeCaseIdx] ?? output?.results[0];

  return (
    <div className="w-full space-y-3">
      {/* Slide-Over Problem List Drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setDrawerOpen(false)}
            className="fixed inset-0 z-[70] bg-black/30 backdrop-blur-sm"
          >
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.28, ease }}
              onClick={(e) => e.stopPropagation()}
              className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-black/[0.08] px-5 py-4">
                <div>
                  <h2 className="text-base font-semibold text-apple-text">Problem List</h2>
                  <p className="text-xs text-apple-gray">
                    {solved.length} / {problems.length} Solved
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-apple-bg text-apple-text hover:bg-[#e5e5ea]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-2.5 border-b border-black/[0.06] p-4">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-apple-gray" />
                  <input
                    value={drawerQuery}
                    onChange={(e) => setDrawerQuery(e.target.value)}
                    placeholder="Search problem title or #..."
                    className="w-full rounded-xl border border-black/[0.08] bg-apple-bg/70 py-2 pl-9 pr-3 text-sm outline-none focus:border-apple-blue focus:bg-white"
                  />
                </div>
                <select
                  value={drawerCategory}
                  onChange={(e) => setDrawerCategory(e.target.value as 'All' | Category)}
                  className="w-full rounded-xl border border-black/[0.08] bg-white px-3 py-2 text-xs font-medium text-apple-text outline-none focus:border-apple-blue"
                >
                  <option value="All">All Categories ({problems.length})</option>
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex-1 overflow-y-auto p-2">
                {drawerProblems.map((p) => {
                  const active = p.id === problem.id;
                  const done = solvedSet.has(p.id);
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        navigate(`/practice/${p.id}`);
                        setDrawerOpen(false);
                      }}
                      className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm transition ${
                        active ? 'bg-[#eef4ff] font-semibold text-apple-blue' : 'hover:bg-apple-bg'
                      }`}
                    >
                      {done ? (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-[#2cbb5d]" />
                      ) : (
                        <Circle className="h-3.5 w-3.5 shrink-0 text-black/20" />
                      )}
                      <span className="min-w-0 flex-1 truncate">
                        {p.number}. {p.title}
                      </span>
                      <span className={`shrink-0 text-xs font-semibold ${diffColor[p.difficulty]}`}>
                        {p.difficulty}
                      </span>
                    </button>
                  );
                })}
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      {/* LEETCODE TOP WORKSPACE BAR */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-black/[0.06] bg-white px-3.5 py-2 shadow-sm">
        <div className="flex items-center gap-1.5">
          <Link
            to="/practice"
            className="inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-2.5 text-xs font-semibold text-apple-gray transition hover:bg-apple-bg hover:text-apple-text"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Problems
          </Link>
          <span className="h-4 w-[1px] bg-black/10" />
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl bg-apple-bg px-3 text-xs font-semibold text-apple-text transition hover:bg-[#e5e5ea]"
          >
            <List className="h-3.5 w-3.5" /> Problem List
          </button>
          <button
            type="button"
            disabled={!prevProblem}
            onClick={() => prevProblem && navigate(`/practice/${prevProblem.id}`)}
            title="Previous Problem"
            className="flex h-8 w-8 items-center justify-center rounded-xl text-apple-text transition hover:bg-apple-bg disabled:opacity-35"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            disabled={!nextProblem}
            onClick={() => nextProblem && navigate(`/practice/${nextProblem.id}`)}
            title="Next Problem"
            className="flex h-8 w-8 items-center justify-center rounded-xl text-apple-text transition hover:bg-apple-bg disabled:opacity-35"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={pickRandom}
            title="Pick a random unsolved problem"
            className="flex h-8 w-8 items-center justify-center rounded-xl text-apple-text transition hover:bg-apple-bg"
          >
            <Shuffle className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Center Run & Submit Buttons */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => executeCode(false)}
            disabled={running}
            className="inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl bg-apple-bg px-4 text-xs font-semibold text-apple-text transition hover:bg-[#e4e4e9] disabled:opacity-50"
          >
            {running ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Play className="h-3.5 w-3.5" />}
            Run
          </button>
          <button
            type="button"
            onClick={() => executeCode(true)}
            disabled={running}
            className="inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl bg-[#2cbb5d] px-4 text-xs font-semibold text-white shadow-sm transition hover:bg-[#26a651] active:scale-95 disabled:opacity-50"
          >
            {running ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
            Submit
          </button>
        </div>

        <div className="hidden items-center gap-2 text-xs text-apple-gray sm:flex">
          <span className="font-semibold text-apple-text">{solved.length}</span>
          <span>/ {problems.length} Solved</span>
        </div>
      </div>

      {/* LEETCODE SPLIT-PANE IDE (LEFT DESCRIPTION | RIGHT EDITOR + CONSOLE) */}
      <div className="grid gap-3 lg:grid-cols-12">
        {/* LEFT PANE: Problem Description */}
        <section className="flex flex-col overflow-hidden rounded-2xl border border-black/[0.06] bg-white shadow-sm lg:col-span-5 lg:h-[calc(100vh-146px)]">
          {/* LeetCode Left Inner Tabs */}
          <div className="flex items-center gap-1 border-b border-black/[0.06] bg-[#fafafa] px-3 py-2">
            <button
              type="button"
              onClick={() => setLeftTab('description')}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                leftTab === 'description' ? 'bg-white text-apple-text shadow-sm' : 'text-apple-gray hover:text-apple-text'
              }`}
            >
              <FileText className="h-3.5 w-3.5 text-apple-blue" /> Description
            </button>
            <button
              type="button"
              onClick={() => setLeftTab('cases')}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                leftTab === 'cases' ? 'bg-white text-apple-text shadow-sm' : 'text-apple-gray hover:text-apple-text'
              }`}
            >
              <Layers className="h-3.5 w-3.5 text-[#00af9b]" /> Test Cases ({problem.tests.length})
            </button>
            <button
              type="button"
              onClick={() => setLeftTab('status')}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                leftTab === 'status' ? 'bg-white text-apple-text shadow-sm' : 'text-apple-gray hover:text-apple-text'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5 text-[#7b61ff]" /> Hints &amp; Signature
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-5 sm:p-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={`${problem.id}-${leftTab}`}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18, ease }}
              >
                {/* Header */}
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <h1 className="text-2xl font-bold tracking-tight text-apple-text">
                    {problem.number}. {problem.title}
                  </h1>
                  {solvedSet.has(problem.id) && (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#e6f7f5] px-2.5 py-1 text-xs font-semibold text-[#008c7a] whitespace-nowrap">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Accepted
                    </span>
                  )}
                </div>

                {/* Tags */}
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${diffBg[problem.difficulty]}`}>
                    {problem.difficulty}
                  </span>
                  <Link
                    to={`/practice?category=${encodeURIComponent(problem.category)}`}
                    className="rounded-full bg-apple-bg px-2.5 py-0.5 text-xs font-medium text-apple-text hover:bg-[#e5e5ea]"
                  >
                    {problem.category}
                  </Link>
                  <span className="rounded-full bg-apple-bg px-2.5 py-0.5 text-xs text-apple-gray">
                    {problem.topic}
                  </span>
                </div>

                {leftTab === 'description' && (
                  <div className="mt-6 space-y-5 text-[14.5px] leading-relaxed text-apple-text">
                    <p>{renderFormattedText(problem.description)}</p>

                    {/* Example Card */}
                    <div className="space-y-3 pt-2">
                      <p className="text-xs font-semibold uppercase tracking-wider text-apple-gray">Example</p>
                      <div className="rounded-2xl border border-black/[0.06] bg-[#f8f9fa] p-4 font-mono text-xs leading-relaxed">
                        {problem.tests[0] && (
                          <>
                            <div className="text-apple-gray">
                              <span className="font-semibold text-apple-text">Input: </span>
                              {problem.tests[0].input
                                .map((arg, idx) => `${paramNames[idx] ?? `arg${idx + 1}`} = ${show(arg)}`)
                                .join(', ')}
                            </div>
                            <div className="mt-1.5 text-apple-gray">
                              <span className="font-semibold text-apple-text">Output: </span>
                              <span className="text-[#0071e3]">{show(problem.tests[0].expected)}</span>
                            </div>
                          </>
                        )}
                      </div>
                    </div>

                    {problem.tests[1] && (
                      <div className="space-y-3">
                        <p className="text-xs font-semibold uppercase tracking-wider text-apple-gray">Example 2</p>
                        <div className="rounded-2xl border border-black/[0.06] bg-[#f8f9fa] p-4 font-mono text-xs leading-relaxed">
                          <div className="text-apple-gray">
                            <span className="font-semibold text-apple-text">Input: </span>
                            {problem.tests[1].input
                              .map((arg, idx) => `${paramNames[idx] ?? `arg${idx + 1}`} = ${show(arg)}`)
                              .join(', ')}
                          </div>
                          <div className="mt-1.5 text-apple-gray">
                            <span className="font-semibold text-apple-text">Output: </span>
                            <span className="text-[#0071e3]">{show(problem.tests[1].expected)}</span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {leftTab === 'cases' && (
                  <div className="mt-6 space-y-3">
                    {problem.tests.map((tc, i) => (
                      <div
                        key={i}
                        className="rounded-2xl border border-black/[0.06] bg-[#f8f9fa] p-4 font-mono text-xs"
                      >
                        <p className="font-sans text-xs font-semibold text-apple-text">Test Case {i + 1}</p>
                        <div className="mt-2 text-apple-gray">
                          <span className="font-semibold text-apple-text">Input: </span>
                          {tc.input
                            .map((arg, idx) => `${paramNames[idx] ?? `arg${idx + 1}`} = ${show(arg)}`)
                            .join(', ')}
                        </div>
                        <div className="mt-1 text-apple-gray">
                          <span className="font-semibold text-apple-text">Expected: </span>
                          <span className="text-[#2cbb5d]">{show(tc.expected)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {leftTab === 'status' && (
                  <div className="mt-6 space-y-4 text-sm">
                    <div className="rounded-2xl border border-black/[0.06] bg-[#f8f9fa] p-4">
                      <p className="text-xs font-semibold uppercase tracking-wider text-apple-gray">
                        Required Function Signature
                      </p>
                      <pre className="mt-2 font-mono text-xs text-apple-blue">
                        def {problem.fn.py}({paramNames.join(', ')})
                      </pre>
                      {problem.fn.js && (
                        <pre className="mt-1 font-mono text-xs text-apple-gray">
                          function {problem.fn.js}({paramNames.join(', ')})
                        </pre>
                      )}
                    </div>
                    <div className="rounded-2xl border border-black/[0.06] bg-[#f8f9fa] p-4 text-xs leading-relaxed text-apple-gray">
                      <p className="font-semibold text-apple-text">Evaluation Environment</p>
                      <p className="mt-1">
                        Your Python 3 solution runs inside Pyodide (WebAssembly Python) directly in your browser. Return
                        the expected JSON-compatible value cleanly without relying on <code className="text-apple-blue">input()</code>.
                      </p>
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </section>

        {/* RIGHT PANE: Stacked Code Editor (Top) + Console (Bottom) */}
        <section className="flex flex-col gap-3 lg:col-span-7 lg:h-[calc(100vh-146px)]">
          {/* Top Card: Code Editor */}
          <div className="flex min-h-[340px] flex-1 flex-col overflow-hidden rounded-2xl border border-black/[0.06] bg-white shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/[0.06] bg-[#fafafa] px-3.5 py-2">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-apple-text">
                  <Code2 className="h-3.5 w-3.5 text-[#2cbb5d]" /> Code
                </span>
                <span className="h-3.5 w-[1px] bg-black/10" />
                {supportsJs ? (
                  <div className="flex rounded-xl bg-apple-bg p-0.5">
                    {(['py', 'js'] as Lang[]).map((l) => (
                      <button
                        key={l}
                        type="button"
                        onClick={() => setPreferredLang(l)}
                        className={`whitespace-nowrap rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                          lang === l ? 'bg-white text-apple-text shadow-sm' : 'text-apple-gray hover:text-apple-text'
                        }`}
                      >
                        {l === 'py' ? 'Python 3' : 'JavaScript'}
                      </button>
                    ))}
                  </div>
                ) : (
                  <span className="rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-apple-text shadow-sm">
                    Python 3
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={reset}
                  title="Reset to default starter code"
                  className="inline-flex items-center gap-1 whitespace-nowrap rounded-xl px-2.5 py-1 text-xs font-medium text-apple-gray transition hover:bg-apple-bg hover:text-apple-text"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Reset code
                </button>
              </div>
            </div>

            <div className="min-h-0 flex-1 overflow-auto">
              <CodeMirror
                value={code}
                height="100%"
                theme="light"
                extensions={extensions}
                onChange={onChange}
                basicSetup={{ tabSize: 4 }}
              />
            </div>
          </div>

          {/* Bottom Card: Testcase / Test Result Console (LeetCode style) */}
          <div className="flex h-[250px] shrink-0 flex-col overflow-hidden rounded-2xl border border-black/[0.06] bg-white shadow-sm sm:h-[260px]">
            <div className="flex items-center justify-between border-b border-black/[0.06] bg-[#fafafa] px-3.5 py-2">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setConsoleTab('testcase')}
                  className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl px-3 py-1 text-xs font-semibold transition ${
                    consoleTab === 'testcase'
                      ? 'bg-white text-apple-text shadow-sm'
                      : 'text-apple-gray hover:text-apple-text'
                  }`}
                >
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#2cbb5d]" /> Testcase
                </button>
                <button
                  type="button"
                  onClick={() => setConsoleTab('result')}
                  className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl px-3 py-1 text-xs font-semibold transition ${
                    consoleTab === 'result'
                      ? 'bg-white text-apple-text shadow-sm'
                      : 'text-apple-gray hover:text-apple-text'
                  }`}
                >
                  <Terminal className="h-3.5 w-3.5 text-apple-blue" /> Test Result
                </button>
              </div>

              {output && !output.fatal && (
                <span className={`text-xs font-bold ${allPassed ? 'text-[#2cbb5d]' : 'text-[#ef4743]'}`}>
                  {allPassed ? `Accepted (${passed}/${total})` : `Wrong Answer (${passed}/${total})`}
                </span>
              )}
            </div>

            <div className="flex-1 overflow-y-auto p-4">
              {consoleTab === 'testcase' ? (
                <div className="space-y-3">
                  {/* Case 1, Case 2... tabs */}
                  <div className="flex flex-wrap gap-1.5">
                    {problem.tests.slice(0, 3).map((_, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setActiveCaseIdx(idx)}
                        className={`rounded-xl px-3 py-1 text-xs font-semibold transition ${
                          activeCaseIdx === idx
                            ? 'bg-apple-bg text-apple-text shadow-sm ring-1 ring-black/10'
                            : 'text-apple-gray hover:bg-apple-bg/60'
                        }`}
                      >
                        Case {idx + 1}
                      </button>
                    ))}
                  </div>

                  {currentCase && (
                    <div className="space-y-2">
                      {currentCase.input.map((arg, idx) => (
                        <div key={idx}>
                          <p className="text-[11px] font-medium text-apple-gray">
                            {paramNames[idx] ?? `arg${idx + 1}`} =
                          </p>
                          <div className="mt-1 rounded-xl bg-[#f4f5f7] px-3 py-2 font-mono text-xs text-apple-text">
                            {show(arg)}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ) : running ? (
                <div className="flex h-full flex-col items-center justify-center gap-2 text-center text-sm text-apple-gray">
                  <Loader2 className="h-5 w-5 animate-spin text-apple-blue" />
                  <p className="font-medium text-apple-text">Evaluating against {problem.tests.length} test cases...</p>
                  {lang === 'py' && (
                    <p className="text-xs">First Python run initializes the in-browser Pyodide runtime (~10 MB).</p>
                  )}
                </div>
              ) : !output ? (
                <div className="flex h-full flex-col items-center justify-center text-center text-xs text-apple-gray">
                  Click <strong className="mx-1 text-apple-text">Run</strong> or{' '}
                  <strong className="mx-1 text-[#2cbb5d]">Submit</strong> above to execute your code.
                </div>
              ) : output.fatal ? (
                <div className="space-y-2">
                  <p className="text-sm font-bold text-[#ef4743]">Runtime / Syntax Error</p>
                  <pre className="whitespace-pre-wrap rounded-xl bg-[#fff2f2] p-3.5 font-mono text-xs text-[#d70015]">
                    {output.fatal}
                  </pre>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {allPassed ? (
                        <span className="inline-flex items-center gap-1.5 text-base font-bold text-[#2cbb5d]">
                          <CheckCircle2 className="h-5 w-5" />
                          {runMode === 'submit' ? 'Accepted' : 'Sample Cases Passed'}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-base font-bold text-[#ef4743]">
                          <XCircle className="h-5 w-5" /> Wrong Answer
                        </span>
                      )}
                      <span className="text-xs text-apple-gray">
                        {passed} / {total} testcases passed
                      </span>
                    </div>
                  </div>

                  {/* Result Case Tabs */}
                  <div className="flex flex-wrap gap-1.5">
                    {output.results.map((r, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setActiveCaseIdx(idx)}
                        className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1 text-xs font-semibold transition ${
                          activeCaseIdx === idx
                            ? 'bg-apple-bg text-apple-text ring-1 ring-black/10'
                            : 'text-apple-gray hover:bg-apple-bg/60'
                        }`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${r.pass ? 'bg-[#2cbb5d]' : 'bg-[#ef4743]'}`} />
                        Case {idx + 1}
                      </button>
                    ))}
                  </div>

                  {currentResult && (
                    <div className="grid gap-2 sm:grid-cols-3">
                      <div className="rounded-xl bg-[#f4f5f7] p-2.5 font-mono text-xs">
                        <p className="font-sans text-[11px] font-medium text-apple-gray">Input</p>
                        <p className="mt-1 break-all text-apple-text">
                          {currentResult.input
                            .map((arg, idx) => `${paramNames[idx] ?? `arg${idx + 1}`}=${show(arg)}`)
                            .join(', ')}
                        </p>
                      </div>
                      <div className="rounded-xl bg-[#f4f5f7] p-2.5 font-mono text-xs">
                        <p className="font-sans text-[11px] font-medium text-apple-gray">Output</p>
                        <p className={`mt-1 break-all ${currentResult.pass ? 'text-[#2cbb5d]' : 'text-[#ef4743]'}`}>
                          {currentResult.error ? currentResult.error : show(currentResult.got)}
                        </p>
                      </div>
                      <div className="rounded-xl bg-[#f4f5f7] p-2.5 font-mono text-xs">
                        <p className="font-sans text-[11px] font-medium text-apple-gray">Expected</p>
                        <p className="mt-1 break-all text-apple-text">{show(currentResult.expected)}</p>
                      </div>
                    </div>
                  )}

                  {output.logs.length > 0 && (
                    <div className="rounded-xl bg-[#f4f5f7] p-2.5 font-mono text-xs">
                      <p className="font-sans text-[11px] font-medium text-apple-gray">Stdout</p>
                      <pre className="mt-1 whitespace-pre-wrap text-apple-text">{output.logs.join('\n')}</pre>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

export default function Practice() {
  const { id } = useParams();
  const activeProblem = id ? problems.find((p) => p.id === id) : undefined;
  useSeo({
    title: activeProblem
      ? `#${activeProblem.number} ${activeProblem.title} (${activeProblem.difficulty})`
      : 'Practice Arena — 306 Python Coding Problems',
    description: activeProblem
      ? activeProblem.description.slice(0, 155)
      : 'Solve 306 classified Python and Data Engineering coding challenges in an in-browser LeetCode-style workspace.',
    path: activeProblem ? `/practice/${activeProblem.id}` : '/practice',
  });
  return id ? <ProblemWorkspace problemId={id} /> : <ProblemCatalog />;
}
