import { Suspense, lazy, useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';

const ThreeHeroShowcase = lazy(() => import('../components/ThreeHeroShowcase'));
import { AnimatePresence, motion } from 'framer-motion';
import CodeMirror from '@uiw/react-codemirror';
import { javascript } from '@codemirror/lang-javascript';
import { python } from '@codemirror/lang-python';
import { sql as sqlLang } from '@codemirror/lang-sql';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Briefcase,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Circle,
  Clock,
  Code2,
  Copy,
  Database,
  ExternalLink,
  FileJson,
  FileText,
  Flame,
  GitPullRequest,
  Layers,
  List,
  Loader2,
  Lock,
  Play,
  RotateCcw,
  Search,
  Send,
  Shuffle,
  Sparkles,
  Swords,
  Table2,
  Terminal,
  UserCheck,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import CodeTraceVisualizer from '../components/CodeTraceVisualizer';
import PeerSolutionsPanel from '../components/PeerSolutionsPanel';
import SocraticHintPanel from '../components/SocraticHintPanel';
import SqlSchemaExplorer from '../components/SqlSchemaExplorer';
import { PR_REVIEW_LABS } from '../data/prReviewLabs';

const MultiFilePrLab = lazy(() => import('../components/MultiFilePrLab'));
import CompanyLogo from '../components/CompanyLogo';
import ChallengeLogoBadge from '../components/ChallengeLogoBadge';
import { ChallengeCardScene } from '../components/TileVisualBanner';
import { COMPANY_BLUEPRINTS, type CompanyId } from '../data/companyPrep';
import {
  CATEGORIES,
  COMPANY_PATTERNS,
  PYTHON_CATEGORIES,
  SQL_CATEGORIES,
  STUDY_SHEETS_META,
  companyTaggedProblems,
  problems,
  pythonProblems,
  sqlProblems,
  type Category,
  type CompanyPattern,
  type Difficulty,
  type Problem,
  type StudySheetId,
} from '../data/problems';
import externalExtraBankRaw from '../data/externalExtraBank.json';
import { loadPython, runJava, runJavaScript, runPython, runRust, show, type RunOutput } from '../lib/runner';
import { rust } from '../lib/rustLang';
import { java } from '../lib/javaLang';
import { analyzeCodeComplexity } from '../lib/complexityAnalyzer';
import {
  getSubmissionsForProblem,
  recordProblemSubmission,
  type ProblemSubmission,
} from '../lib/submissions';
import ComplexityBadgeBar, { LoadingOptionToggle } from '../components/ComplexityBadgeBar';
import { useStagedEvaluation } from '../lib/stagedRun';
import LanguageSelector from '../components/LanguageSelector';
import { buildRustStarter, formatRustSignature, inferRustSignature } from '../lib/rustHarness';
import { buildJavaStarter, formatJavaSignature, inferJavaSignature } from '../lib/javaHarness';
import { loadDuckDB, runSqlProblem, type SqlRunOutput, type SqlTable } from '../lib/sqlRunner';
import { progress, streak, useProgress } from '../lib/progress';
import { recordMistake, resolveMistakeByProblem } from '../lib/mistakeLedger';
import { openAuthModal, useAuth } from '../lib/auth';
import { useSeo } from '../lib/seo';
import { ease } from '../components/motion';

type Lang = 'py' | 'js' | 'rs' | 'java';
type TrackFilter = 'all' | 'python' | 'sql' | 'company' | 'pr-labs';
type StatusFilter = 'All' | 'Todo' | 'Solved';

interface ExternalExtraQuestion {
  id: string;
  title: string;
  difficulty: Difficulty;
  topic: string;
  companies: CompanyId[];
  url: string;
}

const EXTERNAL_EXTRA_BANK = externalExtraBankRaw as ExternalExtraQuestion[];

const COMPANY_LABEL: Record<CompanyId, string> = Object.fromEntries(
  COMPANY_BLUEPRINTS.map((c) => [c.id, c.name]),
) as Record<CompanyId, string>;

const CODING_SCHEMA_SAMPLE = `[
  {
    "id": "co-my-custom-problem",
    "title": "Longest Subarray With At Most K Distinct",
    "difficulty": "Medium",
    "category": "Two Pointers & Sliding Window",
    "topic": "Sliding Window / HashMap",
    "pattern": "Two Pointers & Sliding Window",
    "companies": ["google", "amazon", "meta"],
    "description": "Given an integer list nums and integer k, return the max subarray length with <= k distinct values.",
    "examples": "max_k_distinct([1, 2, 1, 2, 3], 2) -> 4",
    "fn": "max_k_distinct",
    "jsFn": "maxKDistinct",
    "params": ["nums", "k"],
    "starter": "def max_k_distinct(nums, k):\\n    # write your solution\\n    pass\\n",
    "jsStarter": "function maxKDistinct(nums, k) {\\n  // write your solution\\n}\\n",
    "tests": [
      { "input": [[1, 2, 1, 2, 3], 2], "expected": 4 },
      { "input": [[1, 2, 3], 1], "expected": 1 }
    ]
  }
]`;

const SQL_SCHEMA_SAMPLE = `[
  {
    "id": "co-sql-rolling-revenue",
    "title": "7-Day Rolling Active Revenue",
    "difficulty": "Medium",
    "category": "Window Functions",
    "topic": "Rolling Frames",
    "pattern": "SQL Windows, CTEs & CDC",
    "companies": ["stripe", "snowflake-databricks"],
    "description": "Compute a 7-day rolling revenue sum ordered by day ascending.",
    "orderMatters": true,
    "hint": "Use SUM(rev) OVER (ORDER BY day ROWS BETWEEN 6 PRECEDING AND CURRENT ROW).",
    "starterSql": "SELECT day, SUM(rev) OVER (ORDER BY day ROWS BETWEEN 6 PRECEDING AND CURRENT ROW) AS rolling_7d\\nFROM daily_sales;\\n",
    "tests": [
      {
        "name": "Week 1 dataset",
        "tables": [
          {
            "name": "daily_sales",
            "columns": [{ "name": "day", "type": "DATE" }, { "name": "rev", "type": "INTEGER" }],
            "rows": [["2025-01-01", 100], ["2025-01-02", 150]]
          }
        ],
        "expectedColumns": ["day", "rolling_7d"],
        "expectedRows": [["2025-01-01", 100], ["2025-01-02", 250]]
      }
    ]
  }
]`;

const PAGE_SIZE = 25;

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

function formatCell(val: unknown) {
  if (val === null || val === undefined) {
    return <span className="italic text-apple-gray/70">NULL</span>;
  }
  if (typeof val === 'boolean') return val ? 'true' : 'false';
  return String(val);
}

function DataTableGrid({
  title,
  columns,
  rows,
  types,
  compact = false,
}: {
  title?: string;
  columns: string[];
  rows: unknown[][];
  types?: string[];
  compact?: boolean;
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-black/[0.07] bg-white">
      {title && (
        <div className="flex items-center justify-between border-b border-black/[0.06] bg-[#f8f9fb] px-3.5 py-2">
          <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-apple-text">
            <Table2 className="h-3.5 w-3.5 text-[#008c7a]" /> {title}
          </span>
          <span className="text-[11px] text-apple-gray">{rows.length} rows</span>
        </div>
      )}
      <div className="overflow-x-auto">
        <table className={`w-full border-collapse text-left font-mono ${compact ? 'text-[11px]' : 'text-xs'}`}>
          <thead>
            <tr className="border-b border-black/[0.06] bg-[#fafafa] text-apple-gray">
              {columns.map((c, idx) => (
                <th key={`${c}-${idx}`} className="whitespace-nowrap px-3 py-2 font-semibold text-apple-text">
                  {c}
                  {types?.[idx] && <span className="ml-1 font-normal text-[10px] text-apple-gray">({types[idx]})</span>}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={Math.max(1, columns.length)} className="px-3 py-4 text-center italic text-apple-gray">
                  (0 rows)
                </td>
              </tr>
            ) : (
              rows.map((r, ri) => (
                <tr key={ri} className={`border-b border-black/[0.04] last:border-0 ${ri % 2 === 1 ? 'bg-[#fafafa]/60' : ''}`}>
                  {r.map((cell, ci) => (
                    <td key={ci} className="whitespace-nowrap px-3 py-1.5 text-apple-text">
                      {formatCell(cell)}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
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
  const initialTrack = searchParams.get('track');
  const initialCompany = searchParams.get('company');
  const initialPattern = searchParams.get('pattern');
  const initialSheet = searchParams.get('sheet');

  const [track, setTrack] = useState<TrackFilter>(() => {
    if (initialTrack === 'sql' || initialTrack === 'python' || initialTrack === 'company' || initialTrack === 'pr-labs') {
      return initialTrack;
    }
    if (initialCompany && initialCompany in COMPANY_LABEL) return 'company';
    if (initialCat && (SQL_CATEGORIES as readonly string[]).includes(initialCat)) return 'sql';
    return 'all';
  });
  const [selectedCategory, setSelectedCategory] = useState<'All' | Category>(() =>
    initialCat && (CATEGORIES as readonly string[]).includes(initialCat) ? (initialCat as Category) : 'All',
  );
  const [selectedCompany, setSelectedCompany] = useState<'All' | CompanyId>(() =>
    initialCompany && initialCompany in COMPANY_LABEL ? (initialCompany as CompanyId) : 'All',
  );
  const [selectedPattern, setSelectedPattern] = useState<'All' | CompanyPattern>(() =>
    initialPattern && (COMPANY_PATTERNS as readonly string[]).includes(initialPattern)
      ? (initialPattern as CompanyPattern)
      : 'All',
  );
  const [selectedSheet, setSelectedSheet] = useState<'All' | StudySheetId>(() =>
    initialSheet && STUDY_SHEETS_META.some((s) => s.id === initialSheet)
      ? (initialSheet as StudySheetId)
      : 'All',
  );
  const [extraBankOpen, setExtraBankOpen] = useState(false);
  const [extraQuery, setExtraQuery] = useState('');
  const [extraTopic, setExtraTopic] = useState('All');
  const [extraPage, setExtraPage] = useState(1);
  const [selectedDifficulty, setSelectedDifficulty] = useState<'All' | Difficulty>('All');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');
  const [query, setQuery] = useState('');
  const [showAllTopics, setShowAllTopics] = useState(false);
  const [page, setPage] = useState(1);

  const [schemaModalOpen, setSchemaModalOpen] = useState(false);
  const [schemaKind, setSchemaKind] = useState<'code' | 'sql'>('code');
  const [copiedSchema, setCopiedSchema] = useState(false);
  const [pasteJson, setPasteJson] = useState('');
  const [validationMsg, setValidationMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const validateExternalJson = () => {
    try {
      const parsed = JSON.parse(pasteJson);
      const list = Array.isArray(parsed) ? parsed : [parsed];
      if (list.length === 0) {
        setValidationMsg({ ok: false, text: 'JSON array is empty.' });
        return;
      }
      const errors: string[] = [];
      list.forEach((item, idx) => {
        if (!item || typeof item !== 'object') {
          errors.push(`Item #${idx + 1}: must be an object`);
          return;
        }
        for (const req of ['id', 'title', 'difficulty', 'category', 'description']) {
          if (!item[req]) errors.push(`Item #${idx + 1}: missing "${req}"`);
        }
        if (item.starterSql || Array.isArray(item.tests?.[0]?.tables)) {
          if (!Array.isArray(item.tests) || item.tests.length === 0) errors.push(`Item #${idx + 1}: SQL "tests" datasets required`);
        } else {
          if (!item.fn || !item.starter) errors.push(`Item #${idx + 1}: coding problem needs "fn" and "starter"`);
          if (!Array.isArray(item.tests) || item.tests.length === 0) errors.push(`Item #${idx + 1}: coding "tests" array required`);
        }
      });
      if (errors.length > 0) {
        setValidationMsg({ ok: false, text: errors.slice(0, 4).join(' · ') });
      } else {
        setValidationMsg({
          ok: true,
          text: `Valid schema for ${list.length} problem(s)! Drop into src/data/companyProblems.json (or sqlProblems.json) cleanly.`,
        });
      }
    } catch (e) {
      setValidationMsg({ ok: false, text: `Invalid JSON: ${(e as Error).message}` });
    }
  };

  const handleSelectTrack = (nextTrack: TrackFilter) => {
    setTrack(nextTrack);
    setSelectedCategory('All');
    if (nextTrack !== 'company') {
      setSelectedCompany('All');
      searchParams.delete('company');
    }
    setPage(1);
    searchParams.delete('category');
    if (nextTrack === 'all') searchParams.delete('track');
    else searchParams.set('track', nextTrack);
    setSearchParams(searchParams, { replace: true });
  };

  const handleSelectCompany = (cid: 'All' | CompanyId) => {
    setSelectedCompany(cid);
    setPage(1);
    if (cid === 'All') {
      searchParams.delete('company');
    } else {
      setTrack('company');
      searchParams.set('track', 'company');
      searchParams.set('company', cid);
    }
    setSearchParams(searchParams, { replace: true });
  };

  const handleSelectPattern = (pat: 'All' | CompanyPattern) => {
    setSelectedPattern(pat);
    setPage(1);
    if (pat === 'All') searchParams.delete('pattern');
    else searchParams.set('pattern', pat);
    setSearchParams(searchParams, { replace: true });
  };

  const handleSelectSheet = (sid: 'All' | StudySheetId) => {
    setSelectedSheet(sid);
    setPage(1);
    if (sid === 'All') searchParams.delete('sheet');
    else searchParams.set('sheet', sid);
    setSearchParams(searchParams, { replace: true });
  };

  const handleSelectCategory = (cat: 'All' | Category) => {
    setSelectedCategory(cat);
    setPage(1);
    if (cat === 'All') {
      searchParams.delete('category');
    } else {
      searchParams.set('category', cat);
      if ((SQL_CATEGORIES as readonly string[]).includes(cat)) {
        setTrack('sql');
        searchParams.set('track', 'sql');
      } else if ((PYTHON_CATEGORIES as readonly string[]).includes(cat)) {
        setTrack('python');
        searchParams.set('track', 'python');
      }
    }
    setSearchParams(searchParams, { replace: true });
  };

  const trackCategories = useMemo(() => {
    if (track === 'sql') return SQL_CATEGORIES as readonly Category[];
    if (track === 'python') return PYTHON_CATEGORIES as readonly Category[];
    return CATEGORIES as readonly Category[];
  }, [track]);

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
    const scoped = track === 'sql' ? sqlProblems : track === 'python' ? pythonProblems : problems;
    for (const p of scoped) {
      totals[p.difficulty] += 1;
      if (solvedSet.has(p.id)) done[p.difficulty] += 1;
    }
    return { totals, done, scopedTotal: scoped.length, scopedSolved: scoped.filter((p) => solvedSet.has(p.id)).length };
  }, [solvedSet, track]);

  const pySolvedCount = useMemo(() => pythonProblems.filter((p) => solvedSet.has(p.id)).length, [solvedSet]);
  const sqlSolvedCount = useMemo(() => sqlProblems.filter((p) => solvedSet.has(p.id)).length, [solvedSet]);

  const companyCounts = useMemo(() => {
    const m = new Map<CompanyId, number>();
    for (const c of COMPANY_BLUEPRINTS) m.set(c.id, 0);
    for (const p of problems) {
      for (const cid of p.companies ?? []) {
        m.set(cid, (m.get(cid) ?? 0) + 1);
      }
    }
    return m;
  }, []);

  const sheetCounts = useMemo(() => {
    const m = new Map<StudySheetId, number>();
    for (const s of STUDY_SHEETS_META) m.set(s.id, 0);
    for (const p of problems) {
      for (const sid of p.sheets ?? []) {
        m.set(sid, (m.get(sid) ?? 0) + 1);
      }
    }
    return m;
  }, []);

  const filteredExtraBank = useMemo(() => {
    const q = extraQuery.trim().toLowerCase();
    return EXTERNAL_EXTRA_BANK.filter((item) => {
      if (extraTopic !== 'All' && item.topic !== extraTopic) return false;
      if (!q) return true;
      return item.title.toLowerCase().includes(q) || item.topic.toLowerCase().includes(q);
    });
  }, [extraQuery, extraTopic]);

  const extraTopTopics = useMemo(
    () => ['All', 'Database', 'SQL Programming', 'SQL', 'Puzzles', 'Arrays', 'Data Analysis', 'Probability', 'Time Complexity'],
    [],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return problems.filter((p) => {
      if (track === 'sql' && p.kind !== 'sql') return false;
      if (track === 'python' && p.kind !== 'code') return false;
      if (track === 'company' && !(p.companies && p.companies.length > 0)) return false;
      if (selectedCompany !== 'All' && !(p.companies ?? []).includes(selectedCompany)) return false;
      if (selectedPattern !== 'All' && p.pattern !== selectedPattern) return false;
      if (selectedSheet !== 'All' && !(p.sheets ?? []).includes(selectedSheet)) return false;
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
        (p.pattern ?? '').toLowerCase().includes(q) ||
        (p.companies ?? []).some((cid) => COMPANY_LABEL[cid]?.toLowerCase().includes(q)) ||
        String(p.number) === q.replace(/^#/, '')
      );
    });
  }, [track, selectedCompany, selectedPattern, selectedSheet, selectedCategory, selectedDifficulty, statusFilter, query, solvedSet]);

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
    const preferredPool = track === 'sql' ? sqlProblems : track === 'python' ? pythonProblems : problems;
    return preferredPool.find((p) => !solvedSet.has(p.id)) ?? preferredPool[0];
  }, [solvedSet, track]);

  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const pct = diffStats.scopedTotal > 0 ? diffStats.scopedSolved / diffStats.scopedTotal : 0;
  const dashOffset = circumference * (1 - pct);

  const visibleCategories = showAllTopics || track !== 'all' ? trackCategories : trackCategories.slice(0, 8);

  return (
    <div className="w-full space-y-6 py-4 sm:py-6">
      {/* Top Track Switcher + Study Plan Cards */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-black/[0.06] bg-white p-4 shadow-sm sm:px-6">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => handleSelectTrack('all')}
            className={`inline-flex items-center gap-2 whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold transition ${
              track === 'all' ? 'bg-apple-text text-white shadow-sm' : 'bg-apple-bg text-apple-text hover:bg-[#e5e5ea]'
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            All Challenges ({problems.length})
          </button>
          <button
            type="button"
            onClick={() => handleSelectTrack('python')}
            className={`inline-flex items-center gap-2 whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold transition ${
              track === 'python'
                ? 'bg-apple-blue text-white shadow-sm'
                : 'bg-apple-bg text-apple-text hover:bg-[#e5e5ea]'
            }`}
          >
            <Code2 className="h-3.5 w-3.5" />
            Coding: Python / JS / Rust ({pythonProblems.length})
          </button>
          <button
            type="button"
            onClick={() => handleSelectTrack('sql')}
            className={`inline-flex items-center gap-2 whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold transition ${
              track === 'sql'
                ? 'bg-[#008c7a] text-white shadow-sm'
                : 'bg-[#e6f7f5] text-[#008c7a] hover:bg-[#d3f0ec]'
            }`}
          >
            <Database className="h-3.5 w-3.5" />
            SQL Practice ({sqlProblems.length})
          </button>
          <button
            type="button"
            onClick={() => handleSelectTrack('company')}
            className={`inline-flex items-center gap-2 whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold transition ${
              track === 'company'
                ? 'bg-apple-blue text-white shadow-sm'
                : 'bg-[#eef4ff] text-apple-blue hover:bg-[#dce9ff]'
            }`}
          >
            <Briefcase className="h-3.5 w-3.5" />
            Company-Asked ({companyTaggedProblems.length})
          </button>
          <button
            type="button"
            onClick={() => handleSelectTrack('pr-labs')}
            className={`inline-flex items-center gap-2 whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold transition ${
              track === 'pr-labs'
                ? 'bg-[#6d28d9] text-white shadow-sm'
                : 'bg-[#f3e8ff] text-[#6d28d9] hover:bg-[#e9d5ff]'
            }`}
          >
            <GitPullRequest className="h-3.5 w-3.5" />
            PR &amp; Bug Hunt Labs ({PR_REVIEW_LABS.length})
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <p className="text-xs text-apple-gray">
            Zero-setup browser engines for <strong className="text-apple-text">Python, JavaScript, Rust, Java</strong> &amp;{' '}
            <strong className="text-[#008c7a]">Interactive SQL</strong>
          </p>
          <button
            type="button"
            onClick={() => setSchemaModalOpen(true)}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-black/[0.08] bg-apple-bg px-3.5 py-1.5 text-xs font-semibold text-apple-text transition hover:border-apple-blue hover:text-apple-blue"
          >
            <FileJson className="h-3.5 w-3.5 text-apple-blue" /> Question Import Format
          </button>
        </div>
      </section>

      {/* External Question Format & Validator Modal */}
      <AnimatePresence>
        {schemaModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSchemaModalOpen(false)}
            className="fixed inset-0 z-[80] flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8 }}
              onClick={(e) => e.stopPropagation()}
              className="flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-black/[0.07] px-6 py-4">
                <div>
                  <h2 className="text-lg font-semibold text-apple-text">External Question &amp; Test Case Format</h2>
                  <p className="text-xs text-apple-gray">
                    Standard JSON schema to import company-tagged programming &amp; SQL questions from any source
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSchemaModalOpen(false)}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-apple-bg text-apple-text hover:bg-[#e5e5ea]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-4 overflow-y-auto p-6 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex rounded-full bg-apple-bg p-1">
                    {(['code', 'sql'] as const).map((k) => (
                      <button
                        key={k}
                        type="button"
                        onClick={() => {
                          setSchemaKind(k);
                          setCopiedSchema(false);
                        }}
                        className={`rounded-full px-3.5 py-1 text-xs font-semibold transition ${
                          schemaKind === k ? 'bg-white text-apple-text shadow-sm' : 'text-apple-gray'
                        }`}
                      >
                        {k === 'code' ? 'Coding (Python / JS / Rust)' : 'SQL (DuckDB Datasets)'}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const txt = schemaKind === 'code' ? CODING_SCHEMA_SAMPLE : SQL_SCHEMA_SAMPLE;
                      navigator.clipboard?.writeText(txt).catch(() => undefined);
                      setCopiedSchema(true);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full bg-apple-blue px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-apple-bluehover"
                  >
                    {copiedSchema ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    {copiedSchema ? 'Copied Schema' : 'Copy JSON Template'}
                  </button>
                </div>

                <pre className="max-h-60 overflow-auto rounded-2xl border border-black/[0.08] bg-[#1d1d1f] p-4 font-mono text-[11.5px] leading-relaxed text-white/90">
                  {schemaKind === 'code' ? CODING_SCHEMA_SAMPLE : SQL_SCHEMA_SAMPLE}
                </pre>

                <div className="rounded-2xl border border-black/[0.06] bg-apple-bg/50 p-4">
                  <p className="font-semibold text-apple-text">Required Company &amp; Pattern Fields</p>
                  <p className="mt-1 leading-relaxed text-apple-gray">
                    Company IDs:{' '}
                    <code className="font-mono text-apple-blue">
                      google, amazon, meta, microsoft, uber, stripe, netflix, snowflake-databricks, ai-labs
                    </code>
                    . Patterns:{' '}
                    <code className="font-mono text-apple-text">
                      {COMPANY_PATTERNS.join(' | ')}
                    </code>
                    . Coding problems automatically get Rust support via `fn` + `params` + `tests`.
                  </p>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="font-semibold text-apple-text">Validate JSON From External Source</label>
                    <button
                      type="button"
                      onClick={validateExternalJson}
                      className="rounded-full bg-[#2cbb5d] px-3.5 py-1 text-xs font-semibold text-white hover:bg-[#26a651]"
                    >
                      Validate Format
                    </button>
                  </div>
                  <textarea
                    value={pasteJson}
                    onChange={(e) => {
                      setPasteJson(e.target.value);
                      setValidationMsg(null);
                    }}
                    placeholder="Paste a JSON question object or array here to check all fields & test cases..."
                    className="h-28 w-full rounded-2xl border border-black/[0.08] bg-apple-bg/40 p-3 font-mono text-xs text-apple-text outline-none focus:border-apple-blue focus:bg-white"
                  />
                  {validationMsg && (
                    <p
                      className={`rounded-xl px-3 py-2 text-xs font-semibold ${
                        validationMsg.ok ? 'bg-[#e6f7f5] text-[#008c7a]' : 'bg-[#ffe8ed] text-[#d91b42]'
                      }`}
                    >
                      {validationMsg.text}
                    </p>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Study Plans Row */}
      <section className="relative grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <button
          type="button"
          onClick={() => handleSelectTrack('company')}
          className="holo-card group relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#f59e0b] to-[#d97706] p-6 text-left text-white shadow-sm"
        >
          <ChallengeCardScene kind="company" />
          <div className="relative flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <ChallengeLogoBadge kind="company" size="sm" />
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-white/20 px-3 py-1 text-[11px] font-semibold">
                <Briefcase className="h-3.5 w-3.5" /> {companyTaggedProblems.length} Problems
              </span>
            </div>
            <ArrowRight className="h-4 w-4 opacity-80 transition group-hover:translate-x-1" />
          </div>
          <h2 className="relative mt-4 text-lg font-semibold sm:text-xl">Company-Asked Patterns</h2>
          <p className="relative mt-1 text-xs text-white/90">
            Google, Amazon, Meta, Uber, Stripe, Netflix &amp; AI Lab pattern drills.
          </p>
        </button>

        <button
          type="button"
          onClick={() => handleSelectTrack('sql')}
          className="holo-card group relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#008c7a] to-[#00b8a3] p-6 text-left text-white shadow-sm"
        >
          <div className="pointer-events-none absolute -right-10 -bottom-10 h-36 w-36 opacity-35">
            <Suspense fallback={null}>
              <ThreeHeroShowcase variant="practice" />
            </Suspense>
          </div>
          <ChallengeCardScene kind="sql" />
          <div className="relative flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <ChallengeLogoBadge kind="sql" size="sm" />
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold">
                <Database className="h-3.5 w-3.5" /> SQL Arena
              </span>
            </div>
            <ArrowRight className="h-4 w-4 opacity-80 transition group-hover:translate-x-1" />
          </div>
          <h2 className="relative mt-4 text-lg font-semibold sm:text-xl">Analytical SQL ({sqlProblems.length})</h2>
          <p className="relative mt-1 text-xs text-white/85">
            Basic SELECT to Window Functions, CTEs, ETL Cleaning &amp; Sessionization.
          </p>
        </button>

        <button
          type="button"
          onClick={() => handleSelectCategory('Data Engineering')}
          className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#1d1d1f] to-[#343438] p-6 text-left text-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg"
        >
          <ChallengeCardScene kind="de" />
          <div className="relative flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <ChallengeLogoBadge kind="de" size="sm" />
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold">
                <Sparkles className="h-3.5 w-3.5 text-[#30d158]" /> Job Track
              </span>
            </div>
            <ArrowRight className="h-4 w-4 opacity-80 transition group-hover:translate-x-1" />
          </div>
          <h2 className="relative mt-4 text-lg font-semibold sm:text-xl">Data Engineering Python</h2>
          <p className="relative mt-1 text-xs text-white/80">
            Pipeline wrangling: deduping, flattening JSON, log parsing &amp; joins.
          </p>
        </button>

        <button
          type="button"
          onClick={() => handleSelectCategory('Python Basics')}
          className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0071e3] to-[#2997ff] p-6 text-left text-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg"
        >
          <ChallengeCardScene kind="code" />
          <div className="relative flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <ChallengeLogoBadge kind="code" size="sm" />
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold">
                <Code2 className="h-3.5 w-3.5" /> {pythonProblems.length} Challenges
              </span>
            </div>
            <ArrowRight className="h-4 w-4 opacity-80 transition group-hover:translate-x-1" />
          </div>
          <h2 className="relative mt-4 text-lg font-semibold sm:text-xl">Python, JS &amp; Rust DSA</h2>
          <p className="relative mt-1 text-xs text-white/85">
            Loops, Hash Maps, Two Pointers, Recursion &amp; Dynamic Programming.
          </p>
        </button>
      </section>

      {/* Multi-File PR Labs View OR Main LeetCode Grid */}
      {track === 'pr-labs' ? (
        <Suspense
          fallback={
            <div className="flex min-h-[35vh] items-center justify-center rounded-3xl border border-black/[0.06] bg-white p-12">
              <div className="h-7 w-7 animate-spin rounded-full border-2 border-apple-line border-t-[#6d28d9]" />
            </div>
          }
        >
          <MultiFilePrLab />
        </Suspense>
      ) : (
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
                  {track === 'sql' ? sqlProblems.length : track === 'python' ? pythonProblems.length : problems.length}
                </span>
              </button>

              {visibleCategories.map((cat) => {
                const st = categoryStats.get(cat) ?? { total: 0, solved: 0 };
                const active = selectedCategory === cat;
                const isSqlCat = (SQL_CATEGORIES as readonly string[]).includes(cat);
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => handleSelectCategory(cat)}
                    className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                      active
                        ? isSqlCat
                          ? 'bg-[#008c7a] text-white shadow-sm'
                          : 'bg-apple-blue text-white shadow-sm'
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

              {track === 'all' && trackCategories.length > 8 && (
                <button
                  type="button"
                  onClick={() => setShowAllTopics((s) => !s)}
                  className="inline-flex items-center gap-1 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold text-apple-blue hover:bg-apple-bg"
                >
                  {showAllTopics ? 'Collapse' : `+${trackCategories.length - 8} more`}
                  <ChevronDown className={`h-3.5 w-3.5 transition-transform ${showAllTopics ? 'rotate-180' : ''}`} />
                </button>
              )}
            </div>

            {/* Company & Pattern Filter Bars */}
            <div className="mt-3.5 space-y-2.5 border-t border-black/[0.06] pt-3.5">
              <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5">
                <span className="shrink-0 text-[11px] font-bold uppercase tracking-wider text-apple-gray">
                  Companies:
                </span>
                <button
                  type="button"
                  onClick={() => handleSelectCompany('All')}
                  className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold transition ${
                    selectedCompany === 'All'
                      ? 'bg-apple-text text-white'
                      : 'bg-apple-bg text-apple-gray hover:text-apple-text'
                  }`}
                >
                  All
                </button>
                {COMPANY_BLUEPRINTS.map((c) => {
                  const active = selectedCompany === c.id;
                  const cnt = companyCounts.get(c.id) ?? 0;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => handleSelectCompany(c.id)}
                      className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-semibold transition ${
                        active
                          ? 'border-apple-blue bg-[#f0f7ff] text-apple-blue shadow-xs'
                          : 'border-black/[0.06] bg-white text-apple-text hover:bg-apple-bg'
                      }`}
                    >
                      <CompanyLogo companyId={c.id} className="h-4 w-4 shrink-0" animated />
                      <span>{c.name}</span>
                      <span className="font-mono text-[10px] text-apple-gray">{cnt}</span>
                    </button>
                  );
                })}
              </div>

              <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5">
                <span className="shrink-0 text-[11px] font-bold uppercase tracking-wider text-apple-gray">
                  Pattern:
                </span>
                <button
                  type="button"
                  onClick={() => handleSelectPattern('All')}
                  className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1 text-[11.5px] font-semibold transition ${
                    selectedPattern === 'All'
                      ? 'bg-[#7c3aed] text-white'
                      : 'bg-apple-bg text-apple-gray hover:text-apple-text'
                  }`}
                >
                  All Patterns
                </button>
                {COMPANY_PATTERNS.map((pat) => {
                  const active = selectedPattern === pat;
                  return (
                    <button
                      key={pat}
                      type="button"
                      onClick={() => handleSelectPattern(pat)}
                      className={`shrink-0 whitespace-nowrap rounded-full px-2.5 py-1 text-[11.5px] font-medium transition ${
                        active
                          ? 'bg-[#7c3aed] text-white shadow-xs'
                          : 'bg-[#f3e8ff]/50 text-[#6d28d9] hover:bg-[#f3e8ff]'
                      }`}
                    >
                      {pat}
                    </button>
                  );
                })}
              </div>

              <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5">
                <span className="shrink-0 text-[11px] font-bold uppercase tracking-wider text-apple-gray">
                  Sheets:
                </span>
                <button
                  type="button"
                  onClick={() => handleSelectSheet('All')}
                  className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1 text-[11.5px] font-semibold transition ${
                    selectedSheet === 'All'
                      ? 'bg-[#0f766e] text-white'
                      : 'bg-apple-bg text-apple-gray hover:text-apple-text'
                  }`}
                >
                  All Sheets
                </button>
                {STUDY_SHEETS_META.map((sh) => {
                  const active = selectedSheet === sh.id;
                  const cnt = sheetCounts.get(sh.id) ?? 0;
                  return (
                    <button
                      key={sh.id}
                      type="button"
                      onClick={() => handleSelectSheet(sh.id)}
                      className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[11.5px] font-semibold transition ${
                        active
                          ? 'bg-[#0f766e] text-white shadow-xs'
                          : 'bg-[#ccfbf1]/50 text-[#0f766e] hover:bg-[#ccfbf1]'
                      }`}
                    >
                      <span>{sh.name}</span>
                      <span className={`font-mono text-[10px] ${active ? 'text-white/80' : 'text-[#0f766e]/70'}`}>
                        {cnt}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Filter Toolbar */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-black/[0.06] pt-4">
              <div className="relative w-full sm:min-w-[220px] sm:flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-apple-gray" />
                <input
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setPage(1);
                  }}
                  placeholder={`Search ${problems.length} Python & SQL problems by title, #, or topic...`}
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
                    <th className="w-14 py-3.5 pl-5 pr-2">Status</th>
                    <th className="py-3.5 px-3">Title</th>
                    <th className="hidden py-3.5 px-3 md:table-cell">Category</th>
                    <th className="hidden py-3.5 px-3 sm:table-cell">Cases</th>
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
                            handleSelectTrack('all');
                            setSelectedCompany('All');
                            setSelectedPattern('All');
                            setSelectedSheet('All');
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
                    const isSql = p.kind === 'sql';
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
                          <div className="flex flex-wrap items-center gap-2">
                            <ChallengeLogoBadge
                              kind={isSql ? 'sql' : p.companies?.length ? 'company' : p.category === 'Data Engineering' ? 'de' : 'code'}
                              size="sm"
                            />
                            <span className="font-semibold text-apple-text hover:text-apple-blue">
                              {p.number}. {p.title}
                            </span>
                            {isSql ? (
                              <span className="rounded bg-[#e6f7f5] px-1.5 py-0.5 text-[10px] font-bold text-[#008c7a]">
                                SQL
                              </span>
                            ) : p.fn.js ? (
                              <span className="rounded bg-apple-bg px-1.5 py-0.5 text-[10px] font-medium text-apple-gray">
                                PY · JS · RS
                              </span>
                            ) : (
                              <span className="rounded bg-[#e8f1fd] px-1.5 py-0.5 text-[10px] font-medium text-apple-blue">
                                PY · RS
                              </span>
                            )}
                            {p.pattern && (
                              <span className="hidden rounded-full bg-[#f3e8ff] px-2 py-0.5 text-[10px] font-semibold text-[#6d28d9] xl:inline">
                                {p.pattern}
                              </span>
                            )}
                            {p.companies && p.companies.length > 0 && (
                              <span className="inline-flex items-center gap-1">
                                {p.companies.slice(0, 3).map((cid) => (
                                  <span
                                    key={cid}
                                    title={COMPANY_LABEL[cid]}
                                    className="inline-flex h-5 w-5 items-center justify-center rounded-md border border-black/[0.06] bg-white p-0.5"
                                  >
                                    <CompanyLogo companyId={cid} className="h-3.5 w-3.5" />
                                  </span>
                                ))}
                                {p.companies.length > 3 && (
                                  <span className="text-[10px] font-semibold text-apple-gray">
                                    +{p.companies.length - 3}
                                  </span>
                                )}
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
                          {isSql ? `${p.sqlTests?.length ?? 2} datasets` : `${p.tests.length} cases`}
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

          {/* Collapsible External SQL, DB & Aptitude Practice Bank */}
          <div className="overflow-hidden rounded-3xl border border-black/[0.06] bg-white shadow-sm">
            <button
              type="button"
              onClick={() => setExtraBankOpen((v) => !v)}
              className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left transition hover:bg-[#fafafa]"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[#e6f7f5] px-2.5 py-0.5 text-[11px] font-bold text-[#008c7a]">
                    +{EXTERNAL_EXTRA_BANK.length} External Drills
                  </span>
                  <h3 className="text-sm font-semibold text-apple-text">
                    SQL, Database, Puzzles &amp; Quantitative Reference Bank
                  </h3>
                </div>
                <p className="mt-1 text-xs text-apple-gray">
                  External company-tagged Database/SQL, Time Complexity, Probability &amp; Aptitude problems with LeetCode/GFG/Code360 links.
                </p>
              </div>
              <ChevronDown className={`h-4 w-4 shrink-0 text-apple-gray transition-transform ${extraBankOpen ? 'rotate-180' : ''}`} />
            </button>

            {extraBankOpen && (
              <div className="border-t border-black/[0.06] p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto">
                    {extraTopTopics.map((tp) => (
                      <button
                        key={tp}
                        type="button"
                        onClick={() => {
                          setExtraTopic(tp);
                          setExtraPage(1);
                        }}
                        className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold transition ${
                          extraTopic === tp
                            ? 'bg-[#008c7a] text-white'
                            : 'bg-apple-bg text-apple-gray hover:text-apple-text'
                        }`}
                      >
                        {tp}
                      </button>
                    ))}
                  </div>
                  <div className="relative w-full sm:w-64">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-apple-gray" />
                    <input
                      value={extraQuery}
                      onChange={(e) => {
                        setExtraQuery(e.target.value);
                        setExtraPage(1);
                      }}
                      placeholder="Filter extra drills..."
                      className="w-full rounded-xl border border-black/[0.08] bg-apple-bg/60 py-1.5 pl-8 pr-3 text-xs outline-none focus:border-apple-blue focus:bg-white"
                    />
                  </div>
                </div>

                <div className="grid gap-2 sm:grid-cols-2">
                  {filteredExtraBank.slice((extraPage - 1) * 12, extraPage * 12).map((item) => (
                    <a
                      key={item.id}
                      href={item.url || '#'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between gap-3 rounded-2xl border border-black/[0.06] bg-[#fafafa] px-3.5 py-2.5 text-xs transition hover:border-apple-blue hover:bg-[#f0f7ff]"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-apple-text">{item.title}</p>
                        <div className="mt-1 flex flex-wrap items-center gap-1.5">
                          <span className={`font-semibold ${diffColor[item.difficulty]}`}>{item.difficulty}</span>
                          <span className="text-apple-gray">· {item.topic}</span>
                        </div>
                      </div>
                      <ExternalLink className="h-3.5 w-3.5 shrink-0 text-apple-gray" />
                    </a>
                  ))}
                </div>

                <div className="flex items-center justify-between text-xs text-apple-gray">
                  <span>{filteredExtraBank.length} matching external drills</span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={extraPage <= 1}
                      onClick={() => setExtraPage((p) => Math.max(1, p - 1))}
                      className="rounded-lg border border-black/[0.08] px-2.5 py-1 font-semibold text-apple-text disabled:opacity-40"
                    >
                      Prev
                    </button>
                    <span>
                      {extraPage} / {Math.max(1, Math.ceil(filteredExtraBank.length / 12))}
                    </span>
                    <button
                      type="button"
                      disabled={extraPage >= Math.ceil(filteredExtraBank.length / 12)}
                      onClick={() => setExtraPage((p) => p + 1)}
                      className="rounded-lg border border-black/[0.08] px-2.5 py-1 font-semibold text-apple-text disabled:opacity-40"
                    >
                      Next
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT SIDEBAR: LeetCode Session & Progress Card */}
        <aside className="space-y-5 lg:sticky lg:top-20">
          <div className="rounded-3xl border border-black/[0.06] bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-apple-text">Session Progress</h3>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#fff4e0] px-2.5 py-0.5 text-[11px] font-semibold text-[#c93400]">
                <Flame className="h-3 w-3" /> {dayStreak}d streak
              </span>
            </div>

            <div className="mt-5 flex items-center gap-5">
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
                  <p className="text-xl font-bold leading-none text-apple-text">{diffStats.scopedSolved}</p>
                  <p className="mt-0.5 text-[10px] font-medium text-apple-gray">/ {diffStats.scopedTotal}</p>
                </div>
              </div>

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

            <div className="mt-5 grid grid-cols-2 gap-2 border-t border-black/[0.06] pt-4 text-xs">
              <button
                type="button"
                onClick={() => handleSelectTrack('python')}
                className="rounded-2xl bg-apple-bg p-3 text-left transition hover:bg-[#e8f1fd]"
              >
                <p className="text-[11px] text-apple-gray">Python</p>
                <p className="mt-0.5 font-bold text-apple-text">
                  {pySolvedCount} / {pythonProblems.length}
                </p>
              </button>
              <button
                type="button"
                onClick={() => handleSelectTrack('sql')}
                className="rounded-2xl bg-[#e6f7f5]/70 p-3 text-left transition hover:bg-[#e6f7f5]"
              >
                <p className="text-[11px] text-[#008c7a]">SQL · DuckDB</p>
                <p className="mt-0.5 font-bold text-apple-text">
                  {sqlSolvedCount} / {sqlProblems.length}
                </p>
              </button>
            </div>
          </div>

          {/* Recommended Next Card */}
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

          {/* SQL & DE Tracks Overview */}
          <div className="rounded-3xl border border-black/[0.06] bg-white p-6 shadow-sm">
            <h3 className="text-sm font-semibold text-apple-text">
              {track === 'sql' ? 'SQL Tracks' : 'Featured Tracks'}
            </h3>
            <div className="mt-3 space-y-2.5">
              {(track === 'sql' ? SQL_CATEGORIES : [...SQL_CATEGORIES.slice(0, 3), ...PYTHON_CATEGORIES.slice(0, 3)]).map(
                (cat) => {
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
                },
              )}
            </div>
          </div>
        </aside>
      </div>
      )}
    </div>
  );
}

/* ============================================================================
   VIEW 2: LEETCODE SPLIT-PANE WORKSPACE (PYTHON + DUCKDB SQL)
   ============================================================================ */
function ProblemWorkspace({ problemId }: { problemId: string }) {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { solved } = useProgress();
  const solvedSet = useMemo(() => new Set(solved), [solved]);

  const duelSeed = searchParams.get('duel');
  const [duelSecsLeft, setDuelSecsLeft] = useState(1800);
  const [duelCopied, setDuelCopied] = useState(false);

  useEffect(() => {
    if (!duelSeed) return;
    setDuelSecsLeft(1800);
    const id = window.setInterval(() => {
      setDuelSecsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [duelSeed, problemId]);

  const startOrShareDuel = async () => {
    const codeSeed = duelSeed || Math.random().toString(36).slice(2, 7).toUpperCase();
    if (!duelSeed) {
      setSearchParams({ duel: codeSeed }, { replace: true });
    }
    const url = `${window.location.origin}/practice/${problemId}?duel=${codeSeed}`;
    try {
      await navigator.clipboard.writeText(url);
      setDuelCopied(true);
      window.setTimeout(() => setDuelCopied(false), 2200);
    } catch {
      // ignore clipboard errors
    }
  };

  const problem = useMemo(() => problems.find((p) => p.id === problemId) ?? problems[0], [problemId]);
  const isSql = problem.kind === 'sql';
  const problemIndex = useMemo(() => problems.findIndex((p) => p.id === problem.id), [problem.id]);
  const prevProblem = problemIndex > 0 ? problems[problemIndex - 1] : null;
  const nextProblem = problemIndex < problems.length - 1 ? problems[problemIndex + 1] : null;

  const supportsJs = !isSql && Boolean(problem.fn.js && problem.starter.js);
  const availableLangs: Lang[] = useMemo(
    () => (isSql ? [] : supportsJs ? ['py', 'js', 'rs', 'java'] : ['py', 'rs', 'java']),
    [isSql, supportsJs],
  );
  const [preferredLang, setPreferredLang] = useState<Lang>(
    () => (localStorage.getItem('tj:lang') as Lang) || 'py',
  );
  const lang: Lang = isSql ? 'py' : availableLangs.includes(preferredLang) ? preferredLang : 'py';

  const [code, setCode] = useState('');
  const [codeOutput, setCodeOutput] = useState<RunOutput | null>(null);
  const [sqlOutput, setSqlOutput] = useState<SqlRunOutput | null>(null);
  const [running, setRunning] = useState(false);
  const staged = useStagedEvaluation();
  const [runMode, setRunMode] = useState<'run' | 'submit'>('submit');

  const [leftTab, setLeftTab] = useState<'description' | 'cases' | 'trace' | 'status' | 'submissions' | 'peers'>('description');
  const [consoleTab, setConsoleTab] = useState<'testcase' | 'result'>('testcase');
  const [activeCaseIdx, setActiveCaseIdx] = useState(0);
  const [submissions, setSubmissions] = useState<ProblemSubmission[]>(() => getSubmissionsForProblem(problem.id));
  const [compareSubId, setCompareSubId] = useState<string | null>(null);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerQuery, setDrawerQuery] = useState('');
  const [drawerTrack, setDrawerTrack] = useState<TrackFilter>('all');

  const draftKey = isSql ? `tj:sql:${problem.id}` : `tj:code:${problem.id}:${lang}`;
  const pyParamNames = useMemo(() => (isSql ? [] : getParamNames(problem, 'py')), [isSql, problem]);
  const paramNames = useMemo(
    () => (isSql ? [] : getParamNames(problem, lang === 'rs' || lang === 'java' ? 'py' : lang)),
    [isSql, problem, lang],
  );
  const rustSignature = useMemo(
    () => (isSql ? '' : formatRustSignature(inferRustSignature(problem.fn.py, pyParamNames, problem.tests))),
    [isSql, problem.fn.py, pyParamNames, problem.tests],
  );
  const javaSignature = useMemo(
    () => (isSql ? '' : formatJavaSignature(inferJavaSignature(problem.fn.py, pyParamNames, problem.tests))),
    [isSql, problem.fn.py, pyParamNames, problem.tests],
  );

  useEffect(() => {
    const fallback = isSql
      ? problem.starterSql || ''
      : lang === 'js'
        ? (problem.starter.js ?? problem.starter.py)
        : lang === 'rs'
          ? buildRustStarter(problem.fn.py, pyParamNames, problem.tests)
          : lang === 'java'
            ? buildJavaStarter(problem.fn.py, pyParamNames, problem.tests)
            : problem.starter.py;
    setCode(localStorage.getItem(draftKey) ?? fallback);
    staged.cancel();
    setCodeOutput(null);
    setSqlOutput(null);
    setConsoleTab('testcase');
    setLeftTab('description');
    setActiveCaseIdx(0);
    setSubmissions(getSubmissionsForProblem(problem.id));
    setCompareSubId(null);
  }, [draftKey, isSql, lang, problem, pyParamNames]);

  useEffect(() => {
    const sync = () => setSubmissions(getSubmissionsForProblem(problem.id));
    window.addEventListener('tj:workspace-synced', sync);
    return () => window.removeEventListener('tj:workspace-synced', sync);
  }, [problem.id]);

  useEffect(() => {
    localStorage.setItem('tj:lang', preferredLang);
    if (isSql) {
      loadDuckDB().catch(() => undefined);
    } else if (lang === 'py') {
      loadPython().catch(() => undefined);
    }
  }, [isSql, lang, preferredLang]);

  const onChange = useCallback(
    (v: string) => {
      setCode(v);
      localStorage.setItem(draftKey, v);
    },
    [draftKey],
  );

  const extensions = useMemo(() => {
    if (isSql) return [sqlLang()];
    if (lang === 'js') return [javascript()];
    if (lang === 'rs') return [rust()];
    if (lang === 'java') return [java()];
    return [python()];
  }, [isSql, lang]);

  const executeCode = async (isSubmit: boolean) => {
    setRunMode(isSubmit ? 'submit' : 'run');
    setRunning(true);
    setCodeOutput(null);
    setSqlOutput(null);
    setConsoleTab('result');

    if (isSql) {
      const datasets = problem.sqlTests ?? [];
      const cases = isSubmit ? datasets : datasets.slice(0, 1);
      const { result: out, cancelled } = await staged.runWithStaging(
        () => runSqlProblem(code, cases, problem.orderMatters !== false),
        (res) => {
          setSqlOutput(res);
          setActiveCaseIdx(0);
        },
      );
      if (cancelled) return;
      setRunning(false);
      const passedCount = out.results.filter((r) => r.pass).length;
      const totalCount = out.results.length;
      const passedAll = !out.fatal && totalCount > 0 && passedCount === totalCount;
      const cx = analyzeCodeComplexity(code, 'sql');
      setSubmissions(
        recordProblemSubmission({
          problemId: problem.id,
          lang: 'sql',
          mode: isSubmit ? 'submit' : 'run',
          passedCount,
          totalCount,
          allPassed: passedAll,
          runtimeMs: out.runtimeMs,
          timeComplexity: cx.time,
          spaceComplexity: cx.space,
          code,
        }),
      );
      if (isSubmit) {
        if (!out.fatal) progress.recordAttempt(problem.id, passedAll);
        if (passedAll) {
          resolveMistakeByProblem(problem.id);
        } else {
          const failedRes = out.results.find((r) => !r.pass);
          const symptom =
            out.fatal ||
            (failedRes ? failedRes.error || `SQL dataset ${passedCount}/${totalCount} failed` : 'SQL query mismatch');
          recordMistake({
            source: 'practice',
            title: problem.title,
            problemId: problem.id,
            category: `${problem.category} · ${problem.difficulty}`,
            symptom,
            route: `/practice/${problem.id}`,
          });
        }
      }
      return;
    }

    const fn = lang === 'js' ? (problem.fn.js ?? problem.fn.py) : problem.fn.py;
    const cases = isSubmit ? problem.tests : problem.tests.slice(0, 3);
    const { result: out, cancelled } = await staged.runWithStaging(
      () =>
        lang === 'js'
          ? runJavaScript(code, fn, cases)
          : lang === 'rs'
            ? runRust(code, problem.fn.py, pyParamNames, cases)
            : lang === 'java'
              ? runJava(code, problem.fn.py, pyParamNames, cases)
              : runPython(code, fn, cases),
      (res) => {
        setCodeOutput(res);
        setActiveCaseIdx(0);
      },
    );
    if (cancelled) return;
    setRunning(false);
    const cPassed = out.results.filter((r) => r.pass).length;
    const cTotal = out.results.length;
    const cAll = !out.fatal && cTotal > 0 && cPassed === cTotal;
    const cCx = analyzeCodeComplexity(code, lang);
    setSubmissions(
      recordProblemSubmission({
        problemId: problem.id,
        lang,
        mode: isSubmit ? 'submit' : 'run',
        passedCount: cPassed,
        totalCount: cTotal,
        allPassed: cAll,
        runtimeMs: out.runtimeMs,
        timeComplexity: cCx.time,
        spaceComplexity: cCx.space,
        code,
      }),
    );
    if (isSubmit) {
      if (!out.fatal) progress.recordAttempt(problem.id, cAll);
      if (cAll) {
        resolveMistakeByProblem(problem.id);
      } else {
        const failedCase = out.results.find((r) => !r.pass);
        const symptom =
          out.fatal ||
          (failedCase
            ? failedCase.error ||
              `Input ${show(failedCase.input)}: expected ${show(failedCase.expected)}, got ${show(failedCase.got)}`
            : `Passed ${cPassed}/${cTotal} cases`);
        recordMistake({
          source: 'practice',
          title: problem.title,
          problemId: problem.id,
          category: `${problem.category} · ${problem.difficulty}`,
          symptom,
          route: `/practice/${problem.id}`,
        });
      }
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
    staged.cancel();
    localStorage.removeItem(draftKey);
    const fallback = isSql
      ? problem.starterSql || ''
      : lang === 'js'
        ? (problem.starter.js ?? problem.starter.py)
        : lang === 'rs'
          ? buildRustStarter(problem.fn.py, pyParamNames, problem.tests)
          : lang === 'java'
            ? buildJavaStarter(problem.fn.py, pyParamNames, problem.tests)
            : problem.starter.py;
    setCode(fallback);
    setCodeOutput(null);
    setSqlOutput(null);
    setConsoleTab('testcase');
  };

  const pickRandom = () => {
    const pool = problems.filter((p) => p.kind === problem.kind && !solvedSet.has(p.id) && p.id !== problem.id);
    const list = pool.length > 0 ? pool : problems.filter((p) => p.kind === problem.kind);
    const chosen = list[Math.floor(Math.random() * list.length)];
    if (chosen) navigate(`/practice/${chosen.id}`);
  };

  const drawerProblems = useMemo(() => {
    const q = drawerQuery.trim().toLowerCase();
    return problems.filter((p) => {
      if (drawerTrack === 'sql' && p.kind !== 'sql') return false;
      if (drawerTrack === 'python' && p.kind !== 'code') return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        String(p.number) === q.replace(/^#/, '')
      );
    });
  }, [drawerQuery, drawerTrack]);

  // Derived pass/fail status across code or SQL
  const passedCount = isSql
    ? (sqlOutput?.results.filter((r) => r.pass).length ?? 0)
    : (codeOutput?.results.filter((r) => r.pass).length ?? 0);
  const totalCount = isSql ? (sqlOutput?.results.length ?? 0) : (codeOutput?.results.length ?? 0);
  const hasOutput = isSql ? Boolean(sqlOutput) : Boolean(codeOutput);
  const hasFatal = isSql ? Boolean(sqlOutput?.fatal) : Boolean(codeOutput?.fatal);
  const allPassed = Boolean(hasOutput && !hasFatal && totalCount > 0 && passedCount === totalCount);

  const currentCodeCase = problem.tests[activeCaseIdx] ?? problem.tests[0];
  const currentCodeResult = codeOutput?.results[activeCaseIdx] ?? codeOutput?.results[0];
  const currentSqlDataset = (problem.sqlTests ?? [])[activeCaseIdx] ?? (problem.sqlTests ?? [])[0];
  const currentSqlResult = sqlOutput?.results[activeCaseIdx] ?? sqlOutput?.results[0];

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
                <div className="grid grid-cols-3 rounded-xl bg-apple-bg p-1 text-xs font-semibold">
                  {([
                    ['all', `All (${problems.length})`],
                    ['python', `Python (${pythonProblems.length})`],
                    ['sql', `SQL (${sqlProblems.length})`],
                  ] as const).map(([k, lbl]) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => setDrawerTrack(k)}
                      className={`rounded-lg py-1.5 transition ${
                        drawerTrack === k ? 'bg-white text-apple-text shadow-sm' : 'text-apple-gray'
                      }`}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-apple-gray" />
                  <input
                    value={drawerQuery}
                    onChange={(e) => setDrawerQuery(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Escape') {
                        setDrawerOpen(false);
                      } else if (e.key === 'Enter' && drawerProblems[0]) {
                        e.preventDefault();
                        navigate(`/practice/${drawerProblems[0].id}`);
                        setDrawerOpen(false);
                      }
                    }}
                    placeholder="Search problem title or #..."
                    className="w-full rounded-xl border border-black/[0.08] bg-apple-bg/70 py-2 pl-9 pr-3 text-sm outline-none focus:border-apple-blue focus:bg-white"
                  />
                </div>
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
                      {p.kind === 'sql' && (
                        <span className="rounded bg-[#e6f7f5] px-1.5 py-0.5 text-[10px] font-bold text-[#008c7a]">
                          SQL
                        </span>
                      )}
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
            to={isSql ? '/practice?track=sql' : '/practice'}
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
            title="Run Sample (Ctrl+Enter)"
            className="inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl bg-apple-bg px-4 text-xs font-semibold text-apple-text transition hover:bg-[#e4e4e9] disabled:opacity-50"
          >
            {running ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Play className="h-3.5 w-3.5" />}
            Run
          </button>
          <button
            type="button"
            onClick={() => executeCode(true)}
            disabled={running}
            title="Submit All Cases (Ctrl+Shift+Enter)"
            className="inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl bg-[#2cbb5d] px-4 text-xs font-semibold text-white shadow-sm transition hover:bg-[#26a651] active:scale-95 disabled:opacity-50"
          >
            {running ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
            Submit
          </button>
        </div>

        <div className="flex items-center gap-2 text-xs text-apple-gray">
          <button
            type="button"
            onClick={() => void startOrShareDuel()}
            className={`inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-3 text-xs font-semibold transition ${
              duelSeed
                ? 'bg-[#fff4e0] text-[#b45309]'
                : 'border border-black/[0.08] bg-white text-apple-text hover:bg-apple-bg'
            }`}
            title="Start or copy 30-min 1v1 Duel link"
          >
            <Swords className="h-3.5 w-3.5" />
            {duelCopied
              ? 'Duel Link Copied!'
              : duelSeed
                ? `Duel ${duelSeed} · ${Math.floor(duelSecsLeft / 60)}:${String(duelSecsLeft % 60).padStart(2, '0')}`
                : '1v1 Duel'}
          </button>
          <span className="hidden font-semibold text-apple-text sm:inline">{solved.length}</span>
          <span className="hidden sm:inline">/ {problems.length} Solved</span>
        </div>
      </div>

      {duelSeed && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#f59e0b]/35 bg-[#fffbeb] px-4 py-2 text-xs text-[#92400e]">
          <span className="font-semibold">
            ⚔️ 1v1 Duel Room <strong className="font-mono">{duelSeed}</strong> Active — Share the copied link with a friend and race to submit an Accepted solution!
          </span>
          <button
            type="button"
            onClick={() => {
              searchParams.delete('duel');
              setSearchParams(searchParams, { replace: true });
            }}
            className="font-bold underline"
          >
            End Duel
          </button>
        </div>
      )}

      {/* LEETCODE SPLIT-PANE IDE */}
      <div className="grid gap-3 lg:grid-cols-12">
        {/* LEFT PANE: Description & Schema */}
        <section className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-black/[0.06] bg-white shadow-sm lg:col-span-5 lg:h-[calc(100vh-146px)]">
          <div className="flex items-center gap-1 overflow-x-auto border-b border-black/[0.06] bg-[#fafafa] px-3 py-2">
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
              <Layers className="h-3.5 w-3.5 text-[#00af9b]" />{' '}
              {isSql ? `Datasets (${problem.sqlTests?.length ?? 2})` : `Test Cases (${problem.tests.length})`}
            </button>
            {!isSql && (
              <button
                type="button"
                onClick={() => setLeftTab('trace')}
                className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                  leftTab === 'trace' ? 'bg-white text-apple-text shadow-sm' : 'text-apple-gray hover:text-apple-text'
                }`}
              >
                <Sparkles className="h-3.5 w-3.5 text-[#6d28d9]" /> Trace
              </button>
            )}
            <button
              type="button"
              onClick={() => setLeftTab('status')}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                leftTab === 'status' ? 'bg-white text-apple-text shadow-sm' : 'text-apple-gray hover:text-apple-text'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5 text-[#7b61ff]" /> {isSql ? 'Coach & Hints' : 'Coach & Hints'}
            </button>
            <button
              type="button"
              onClick={() => setLeftTab('submissions')}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                leftTab === 'submissions' ? 'bg-white text-apple-text shadow-sm' : 'text-apple-gray hover:text-apple-text'
              }`}
            >
              <Clock className="h-3.5 w-3.5 text-[#f59e0b]" /> Submissions ({submissions.length})
            </button>
            <button
              type="button"
              onClick={() => setLeftTab('peers')}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                leftTab === 'peers' ? 'bg-white text-apple-text shadow-sm' : 'text-apple-gray hover:text-apple-text'
              }`}
            >
              <Users className="h-3.5 w-3.5 text-[#248a3d]" /> Peer Solutions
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
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <h1 className="text-2xl font-bold tracking-tight text-apple-text">
                    {problem.number}. {problem.title}
                  </h1>
                  {solvedSet.has(problem.id) && (
                    <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-[#e6f7f5] px-2.5 py-1 text-xs font-semibold text-[#008c7a]">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Accepted
                    </span>
                  )}
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  {isSql && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#e6f7f5] px-2.5 py-0.5 text-xs font-bold text-[#008c7a]">
                      <Database className="h-3 w-3" /> SQL · DuckDB
                    </span>
                  )}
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
                  {problem.pattern && (
                    <span className="rounded-full bg-[#f3e8ff] px-2.5 py-0.5 text-xs font-semibold text-[#6d28d9]">
                      Pattern: {problem.pattern}
                    </span>
                  )}
                  {problem.sheets?.map((sid) => (
                    <Link
                      key={sid}
                      to={`/practice?sheet=${sid}`}
                      className="rounded-full bg-[#ccfbf1]/70 px-2.5 py-0.5 text-xs font-semibold text-[#0f766e] hover:bg-[#ccfbf1]"
                    >
                      {STUDY_SHEETS_META.find((s) => s.id === sid)?.name ?? sid}
                    </Link>
                  ))}
                  {problem.externalUrl && (
                    <a
                      href={problem.externalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-full bg-apple-bg px-2.5 py-0.5 text-xs font-medium text-apple-blue hover:underline"
                    >
                      Source <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>

                {problem.companies && problem.companies.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] font-semibold text-apple-gray">Asked at:</span>
                    {problem.companies.map((cid) => (
                      <Link
                        key={cid}
                        to={`/interview-prep/${cid}`}
                        className="inline-flex items-center gap-1 rounded-full border border-black/[0.08] bg-white px-2.5 py-0.5 text-[11px] font-semibold text-apple-text transition hover:border-apple-blue hover:text-apple-blue"
                      >
                        <CompanyLogo companyId={cid} className="h-3.5 w-3.5" />
                        <span>{COMPANY_LABEL[cid] ?? cid}</span>
                      </Link>
                    ))}
                  </div>
                )}

                {leftTab === 'description' && (
                  <div className="mt-6 space-y-5 text-[14.5px] leading-relaxed text-apple-text">
                    <p>{renderFormattedText(problem.description)}</p>

                    {isSql ? (
                      <>
                        {problem.tables && problem.tables.length > 0 && (
                          <SqlSchemaExplorer tables={problem.tables} />
                        )}
                        {problem.tables && problem.tables.length > 0 && (
                          <div className="space-y-3 pt-1">
                            <p className="text-xs font-semibold uppercase tracking-wider text-apple-gray">
                              Input Tables (Sample Dataset)
                            </p>
                            {problem.tables.map((tbl: SqlTable) => (
                              <DataTableGrid
                                key={tbl.name}
                                title={tbl.name}
                                columns={tbl.columns.map((c) => c.name)}
                                types={tbl.columns.map((c) => c.type)}
                                rows={tbl.rows}
                              />
                            ))}
                          </div>
                        )}

                        {problem.sqlTests?.[0] && (
                          <div className="space-y-2.5 pt-1">
                            <p className="text-xs font-semibold uppercase tracking-wider text-apple-gray">
                              Expected Output (Sample)
                            </p>
                            <DataTableGrid
                              columns={problem.sqlTests[0].expectedColumns}
                              rows={problem.sqlTests[0].expectedRows}
                            />
                          </div>
                        )}
                      </>
                    ) : (
                      <>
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
                      </>
                    )}
                  </div>
                )}

                {leftTab === 'submissions' && (
                  <div className="mt-6 space-y-3 text-xs">
                    {submissions.length === 0 ? (
                      <div className="rounded-2xl border border-dashed border-black/10 bg-[#f8f9fa] p-6 text-center text-apple-gray">
                        Run or Submit a solution to record runtime, Big-O complexity trends, and code snapshots here.
                      </div>
                    ) : (
                      submissions.map((sub) => {
                        const isComparing = compareSubId === sub.id;
                        return (
                          <div
                            key={sub.id}
                            className="rounded-2xl border border-black/[0.07] bg-[#f8f9fa] p-3.5"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span
                                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                    sub.allPassed
                                      ? 'bg-[#e6f7f5] text-[#008c7a]'
                                      : 'bg-[#ffe8ed] text-[#d91b42]'
                                  }`}
                                >
                                  {sub.allPassed ? 'Accepted' : `${sub.passedCount}/${sub.totalCount}`}
                                </span>
                                <span className="rounded-full bg-white px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-apple-text">
                                  {sub.lang}
                                </span>
                                {typeof sub.runtimeMs === 'number' && (
                                  <span className="rounded-full bg-[#e8f1fd] px-2 py-0.5 font-mono text-[10px] font-semibold text-apple-blue">
                                    {sub.runtimeMs < 1 ? `${sub.runtimeMs.toFixed(2)}ms` : `${Math.round(sub.runtimeMs)}ms`}
                                  </span>
                                )}
                                <span className="rounded-full bg-[#f3e8ff] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#6d28d9]">
                                  {sub.timeComplexity} · {sub.spaceComplexity}
                                </span>
                              </div>
                              <span className="text-[10px] text-apple-gray">
                                {new Date(sub.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>

                            <div className="mt-2.5 flex flex-wrap gap-2">
                              <button
                                type="button"
                                onClick={() => setCompareSubId(isComparing ? null : sub.id)}
                                className="rounded-lg border border-black/[0.08] bg-white px-2.5 py-1 text-[11px] font-semibold text-apple-text hover:bg-apple-bg"
                              >
                                {isComparing ? 'Hide Diff' : 'Compare vs Current'}
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  if (!isSql && (sub.lang === 'py' || sub.lang === 'js' || sub.lang === 'rs' || sub.lang === 'java')) {
                                    setPreferredLang(sub.lang);
                                  }
                                  onChange(sub.code);
                                }}
                                className="rounded-lg bg-apple-blue px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-apple-bluehover"
                              >
                                Restore Into Editor
                              </button>
                            </div>

                            {isComparing && (
                              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                                <div>
                                  <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-apple-gray">
                                    Saved Snapshot ({sub.timeComplexity})
                                  </p>
                                  <pre className="max-h-44 overflow-auto rounded-xl bg-[#141417] p-2.5 font-mono text-[11px] text-white/90">
                                    {sub.code}
                                  </pre>
                                </div>
                                <div>
                                  <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-apple-blue">
                                    Current Editor Draft
                                  </p>
                                  <pre className="max-h-44 overflow-auto rounded-xl bg-[#1e293b] p-2.5 font-mono text-[11px] text-white/90">
                                    {code}
                                  </pre>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>
                )}

                {leftTab === 'cases' && (
                  <div className="mt-6 space-y-4">
                    {isSql
                      ? (problem.sqlTests ?? []).map((ds, i) => (
                          <div key={i} className="space-y-2.5 rounded-2xl border border-black/[0.06] bg-[#fafafa] p-4">
                            <p className="text-xs font-semibold text-apple-text">
                              Dataset {i + 1}: {ds.name}
                            </p>
                            {ds.tables.map((t) => (
                              <DataTableGrid
                                key={t.name}
                                compact
                                title={t.name}
                                columns={t.columns.map((c) => c.name)}
                                rows={t.rows}
                              />
                            ))}
                          </div>
                        ))
                      : problem.tests.map((tc, i) => (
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

                {leftTab === 'trace' && !isSql && (
                  <div className="mt-6">
                    <CodeTraceVisualizer problem={problem} />
                  </div>
                )}

                {leftTab === 'peers' && (
                  <div className="mt-6">
                    <PeerSolutionsPanel
                      problem={problem}
                      isSolved={solvedSet.has(problem.id)}
                      currentCode={code}
                      currentLang={lang}
                      isSql={isSql}
                      lastRuntimeMs={submissions[0]?.runtimeMs}
                    />
                  </div>
                )}

                {leftTab === 'status' && (
                  <div className="mt-6 space-y-4 text-sm">
                    <SocraticHintPanel mode="coding" promptTitle={problem.title} userDraft={code} />
                    {isSql ? (
                      <>
                        {problem.hint && (
                          <div className="rounded-2xl border border-black/[0.06] bg-[#fffaf0] p-4">
                            <p className="text-xs font-semibold uppercase tracking-wider text-[#b86e00]">SQL Hint</p>
                            <p className="mt-1.5 text-sm leading-relaxed text-apple-text">{problem.hint}</p>
                          </div>
                        )}
                        <div className="rounded-2xl border border-black/[0.06] bg-[#f8f9fa] p-4 text-xs leading-relaxed text-apple-gray">
                          <p className="font-semibold text-apple-text">DuckDB-Wasm Engine Notes</p>
                          <p className="mt-1">
                            Runs real analytical <strong>DuckDB SQL</strong> directly in your browser. Supports CTEs (
                            <code className="text-apple-blue">WITH</code>), Window Functions (
                            <code className="text-apple-blue">ROW_NUMBER</code>,{' '}
                            <code className="text-apple-blue">DENSE_RANK</code>,{' '}
                            <code className="text-apple-blue">LAG</code>, <code className="text-apple-blue">LEAD</code>),{' '}
                            <code className="text-apple-blue">QUALIFY</code>, and{' '}
                            <code className="text-apple-blue">DATE_TRUNC</code>.
                          </p>
                        </div>
                      </>
                    ) : (
                      <>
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
                          <pre className="mt-1 overflow-x-auto font-mono text-xs text-[#c93400]">
                            {rustSignature}
                          </pre>
                          <pre className="mt-1 overflow-x-auto font-mono text-xs text-[#b45309]">
                            {javaSignature}
                          </pre>
                        </div>
                        <div className="rounded-2xl border border-black/[0.06] bg-[#f8f9fa] p-4 text-xs leading-relaxed text-apple-gray">
                          <p className="font-semibold text-apple-text">Evaluation Environment</p>
                          <p className="mt-1">
                            Python 3 runs in Pyodide (WASM), JavaScript in an isolated Web Worker, Rust via stable Rust Playground (`serde_json`), and Java 17+ via Codapi sandbox.
                          </p>
                        </div>
                        {problem.solutionPy && (
                          <div className="rounded-2xl border border-black/[0.06] bg-[#f8f9fa] p-4">
                            <div className="flex items-center justify-between gap-2">
                              <p className="text-xs font-semibold uppercase tracking-wider text-[#15803d]">
                                Reference Python Solution
                              </p>
                              <button
                                type="button"
                                onClick={() => {
                                  setPreferredLang('py');
                                  onChange(problem.solutionPy!);
                                }}
                                className="rounded-lg bg-[#dcfce7] px-2.5 py-1 text-[11px] font-semibold text-[#15803d] hover:bg-[#bbf7d0]"
                              >
                                Load into Editor
                              </button>
                            </div>
                            <pre className="mt-2.5 max-h-72 overflow-auto rounded-xl bg-[#141417] p-3 font-mono text-[11.5px] leading-relaxed text-white/90">
                              {problem.solutionPy}
                            </pre>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                )}

                {leftTab === 'submissions' && (
                  <div className="mt-6 space-y-3 text-xs">
                    {submissions.length === 0 ? (
                      <div className="rounded-2xl border border-dashed border-black/10 bg-[#f8f9fa] p-6 text-center text-apple-gray">
                        Run or Submit a solution to record runtime, Big-O complexity trends, and code snapshots here.
                      </div>
                    ) : (
                      submissions.map((sub) => {
                        const isComparing = compareSubId === sub.id;
                        return (
                          <div
                            key={sub.id}
                            className="rounded-2xl border border-black/[0.07] bg-[#f8f9fa] p-3.5"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span
                                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                    sub.allPassed
                                      ? 'bg-[#e6f7f5] text-[#008c7a]'
                                      : 'bg-[#ffe8ed] text-[#d91b42]'
                                  }`}
                                >
                                  {sub.allPassed ? 'Accepted' : `${sub.passedCount}/${sub.totalCount}`}
                                </span>
                                <span className="rounded-full bg-white px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-apple-text">
                                  {sub.lang}
                                </span>
                                {typeof sub.runtimeMs === 'number' && (
                                  <span className="rounded-full bg-[#e8f1fd] px-2 py-0.5 font-mono text-[10px] font-semibold text-apple-blue">
                                    {sub.runtimeMs < 1 ? `${sub.runtimeMs.toFixed(2)}ms` : `${Math.round(sub.runtimeMs)}ms`}
                                  </span>
                                )}
                                <span className="rounded-full bg-[#f3e8ff] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#6d28d9]">
                                  {sub.timeComplexity} · {sub.spaceComplexity}
                                </span>
                              </div>
                              <span className="text-[10px] text-apple-gray">
                                {new Date(sub.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>

                            <div className="mt-2.5 flex flex-wrap gap-2">
                              <button
                                type="button"
                                onClick={() => setCompareSubId(isComparing ? null : sub.id)}
                                className="rounded-lg border border-black/[0.08] bg-white px-2.5 py-1 text-[11px] font-semibold text-apple-text hover:bg-apple-bg"
                              >
                                {isComparing ? 'Hide Diff' : 'Compare vs Current'}
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  if (!isSql && (sub.lang === 'py' || sub.lang === 'js' || sub.lang === 'rs' || sub.lang === 'java')) {
                                    setPreferredLang(sub.lang);
                                  }
                                  onChange(sub.code);
                                }}
                                className="rounded-lg bg-apple-blue px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-apple-bluehover"
                              >
                                Restore Into Editor
                              </button>
                            </div>

                            {isComparing && (
                              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                                <div>
                                  <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-apple-gray">
                                    Saved Snapshot ({sub.timeComplexity})
                                  </p>
                                  <pre className="max-h-44 overflow-auto rounded-xl bg-[#141417] p-2.5 font-mono text-[11px] text-white/90">
                                    {sub.code}
                                  </pre>
                                </div>
                                <div>
                                  <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-apple-blue">
                                    Current Editor Draft
                                  </p>
                                  <pre className="max-h-44 overflow-auto rounded-xl bg-[#1e293b] p-2.5 font-mono text-[11px] text-white/90">
                                    {code}
                                  </pre>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </section>

        {/* RIGHT PANE: Stacked Editor + Console */}
        <section className="flex min-w-0 flex-col gap-3 lg:col-span-7 lg:h-[calc(100vh-146px)]">
          <div className="flex h-[340px] flex-col overflow-hidden rounded-2xl border border-black/[0.06] bg-white shadow-sm sm:h-[400px] lg:h-auto lg:min-h-[300px] lg:flex-1">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/[0.06] bg-[#fafafa] px-3.5 py-2">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-apple-text">
                  {isSql ? <Database className="h-3.5 w-3.5 text-[#008c7a]" /> : <Code2 className="h-3.5 w-3.5 text-[#2cbb5d]" />}
                  {isSql ? 'Query' : 'Code'}
                </span>
                <span className="h-3.5 w-[1px] bg-black/10" />
                <LanguageSelector
                  value={isSql ? 'sql' : lang}
                  options={isSql ? ['sql'] : availableLangs}
                  onChange={(nextLang) => setPreferredLang(nextLang)}
                />
              </div>

              <div className="flex items-center gap-3">
                <span className="hidden text-[11px] text-apple-gray md:inline">Ctrl+Enter Run · Ctrl+Shift+Enter Submit</span>
                {!isSql && lang === 'py' && problem.solutionPy && (
                  <button
                    type="button"
                    onClick={() => onChange(problem.solutionPy!)}
                    className="inline-flex items-center gap-1 whitespace-nowrap rounded-xl bg-[#dcfce7]/80 px-2.5 py-1 text-xs font-semibold text-[#15803d] transition hover:bg-[#bbf7d0]"
                  >
                    <Sparkles className="h-3 w-3" /> Solution
                  </button>
                )}
                <button
                  type="button"
                  onClick={reset}
                  className="inline-flex items-center gap-1 whitespace-nowrap rounded-xl px-2.5 py-1 text-xs font-medium text-apple-gray transition hover:bg-apple-bg hover:text-apple-text"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> {isSql ? 'Reset query' : 'Reset code'}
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
                basicSetup={{ tabSize: isSql ? 2 : 4 }}
              />
            </div>
          </div>

          {/* Bottom Console */}
          <div className="flex h-[270px] shrink-0 flex-col overflow-hidden rounded-2xl border border-black/[0.06] bg-white shadow-sm sm:h-[290px]">
            <div className="flex items-center justify-between border-b border-black/[0.06] bg-[#fafafa] px-3.5 py-2">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setConsoleTab('testcase')}
                  className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl px-3 py-1 text-xs font-semibold transition ${
                    consoleTab === 'testcase' ? 'bg-white text-apple-text shadow-sm' : 'text-apple-gray hover:text-apple-text'
                  }`}
                >
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#2cbb5d]" /> {isSql ? 'Dataset' : 'Testcase'}
                </button>
                <button
                  type="button"
                  onClick={() => setConsoleTab('result')}
                  className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl px-3 py-1 text-xs font-semibold transition ${
                    consoleTab === 'result' ? 'bg-white text-apple-text shadow-sm' : 'text-apple-gray hover:text-apple-text'
                  }`}
                >
                  <Terminal className="h-3.5 w-3.5 text-apple-blue" /> Test Result
                </button>
              </div>

              <div className="flex items-center gap-2">
                <LoadingOptionToggle compact />
                {hasOutput && !hasFatal && !staged.active && (
                  <span className={`text-xs font-bold ${allPassed ? 'text-[#2cbb5d]' : 'text-[#ef4743]'}`}>
                    {allPassed ? `Accepted (${passedCount}/${totalCount})` : `Wrong Answer (${passedCount}/${totalCount})`}
                  </span>
                )}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4">
              {consoleTab === 'testcase' ? (
                isSql ? (
                  <div className="space-y-3">
                    <div className="flex flex-wrap gap-1.5">
                      {(problem.sqlTests ?? []).map((ds, idx) => (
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
                          {ds.name}
                        </button>
                      ))}
                    </div>
                    {currentSqlDataset && (
                      <div className="space-y-2.5">
                        {currentSqlDataset.tables.map((t) => (
                          <DataTableGrid
                            key={t.name}
                            compact
                            title={t.name}
                            columns={t.columns.map((c) => c.name)}
                            rows={t.rows}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="space-y-3">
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

                    {currentCodeCase && (
                      <div className="space-y-2">
                        {currentCodeCase.input.map((arg, idx) => (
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
                )
              ) : running && !hasOutput ? (
                <div className="flex h-full flex-col items-center justify-center gap-2 text-center text-sm text-apple-gray">
                  <Loader2 className="h-5 w-5 animate-spin text-apple-blue" />
                  <p className="font-medium text-apple-text">
                    {isSql
                      ? 'Running analytical query inside DuckDB-Wasm...'
                      : `Evaluating against ${runMode === 'submit' ? problem.tests.length : Math.min(3, problem.tests.length)} test cases...`}
                  </p>
                  <p className="text-xs">
                    {isSql
                      ? 'First SQL query downloads DuckDB WebAssembly engine (~10 MB).'
                      : lang === 'py'
                        ? 'First Python run initializes Pyodide runtime (~10 MB).'
                        : 'Running in sandboxed Web Worker.'}
                  </p>
                </div>
              ) : !hasOutput ? (
                <div className="flex h-full flex-col items-center justify-center text-center text-xs text-apple-gray">
                  Click <strong className="mx-1 text-apple-text">Run</strong> or{' '}
                  <strong className="mx-1 text-[#2cbb5d]">Submit</strong> above to execute.
                </div>
              ) : hasFatal ? (
                <div className="space-y-2">
                  <p className="text-sm font-bold text-[#ef4743]">{isSql ? 'SQL Execution Error' : 'Runtime / Syntax Error'}</p>
                  <pre className="whitespace-pre-wrap rounded-xl bg-[#fff2f2] p-3.5 font-mono text-xs text-[#d70015]">
                    {isSql ? sqlOutput?.fatal : codeOutput?.fatal}
                  </pre>
                </div>
              ) : isSql && sqlOutput ? (
                <div className="space-y-3">
                  {staged.active ? (
                    <span className="inline-flex items-center gap-1.5 text-sm font-bold text-apple-blue">
                      <Loader2 className="h-4 w-4 animate-spin" /> Evaluating SQL &amp; Complexity...
                    </span>
                  ) : (
                    <div className="flex flex-wrap items-center gap-2">
                      {allPassed ? (
                        <span className="inline-flex items-center gap-1.5 text-base font-bold text-[#2cbb5d]">
                          <CheckCircle2 className="h-5 w-5" />
                          {runMode === 'submit' ? 'Accepted' : 'Sample Dataset Passed'}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-base font-bold text-[#ef4743]">
                          <XCircle className="h-5 w-5" /> Wrong Answer
                        </span>
                      )}
                      <span className="text-xs text-apple-gray">
                        {passedCount} / {totalCount} datasets matched
                      </span>
                    </div>
                  )}

                  <ComplexityBadgeBar
                    runtimeMs={sqlOutput.runtimeMs}
                    complexity={analyzeCodeComplexity(code, 'sql')}
                    staging={staged}
                  />

                  <div className="flex flex-wrap gap-1.5">
                    {sqlOutput.results.slice(0, staged.active ? staged.stage + 1 : sqlOutput.results.length).map((r, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setActiveCaseIdx(idx)}
                        className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1 text-xs font-semibold transition ${
                          activeCaseIdx === idx ? 'bg-apple-bg text-apple-text ring-1 ring-black/10' : 'text-apple-gray'
                        }`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${r.pass ? 'bg-[#2cbb5d]' : 'bg-[#ef4743]'}`} />
                        {r.name}
                      </button>
                    ))}
                  </div>

                  {currentSqlResult && (
                    <div className="space-y-3">
                      {currentSqlResult.error ? (
                        <pre className="whitespace-pre-wrap rounded-xl bg-[#fff2f2] p-3 font-mono text-xs text-[#d70015]">
                          {currentSqlResult.error}
                        </pre>
                      ) : (
                        <>
                          {currentSqlResult.reason && (
                            <p className="rounded-xl bg-[#fff4e0] px-3 py-1.5 text-xs font-medium text-[#b86e00]">
                              {currentSqlResult.reason}
                            </p>
                          )}
                          <div className="grid gap-3 md:grid-cols-2">
                            <DataTableGrid
                              compact
                              title="Your Output"
                              columns={currentSqlResult.gotColumns}
                              rows={currentSqlResult.gotRows}
                            />
                            <DataTableGrid
                              compact
                              title="Expected Output"
                              columns={currentSqlResult.expectedColumns}
                              rows={currentSqlResult.expectedRows}
                            />
                          </div>
                        </>
                      )}
                    </div>
                  )}
                </div>
              ) : codeOutput ? (
                <div className="space-y-3">
                  {staged.active ? (
                    <span className="inline-flex items-center gap-1.5 text-sm font-bold text-apple-blue">
                      <Loader2 className="h-4 w-4 animate-spin" /> Evaluating Test Cases &amp; Complexity...
                    </span>
                  ) : (
                    <div className="flex flex-wrap items-center gap-2">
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
                        {passedCount} / {totalCount} testcases passed
                      </span>
                    </div>
                  )}

                  <ComplexityBadgeBar
                    runtimeMs={codeOutput.runtimeMs}
                    complexity={analyzeCodeComplexity(code, lang)}
                    staging={staged}
                  />

                  <div className="flex flex-wrap gap-1.5">
                    {codeOutput.results.slice(0, staged.active ? staged.stage + 1 : codeOutput.results.length).map((r, idx) => (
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

                  {currentCodeResult && (
                    <div className="grid gap-2 sm:grid-cols-3">
                      <div className="rounded-xl bg-[#f4f5f7] p-2.5 font-mono text-xs">
                        <p className="font-sans text-[11px] font-medium text-apple-gray">Input</p>
                        <p className="mt-1 break-all text-apple-text">
                          {currentCodeResult.input
                            .map((arg, idx) => `${paramNames[idx] ?? `arg${idx + 1}`}=${show(arg)}`)
                            .join(', ')}
                        </p>
                      </div>
                      <div className="rounded-xl bg-[#f4f5f7] p-2.5 font-mono text-xs">
                        <p className="font-sans text-[11px] font-medium text-apple-gray">Output</p>
                        <p className={`mt-1 break-all ${currentCodeResult.pass ? 'text-[#2cbb5d]' : 'text-[#ef4743]'}`}>
                          {currentCodeResult.error ? currentCodeResult.error : show(currentCodeResult.got)}
                        </p>
                      </div>
                      <div className="rounded-xl bg-[#f4f5f7] p-2.5 font-mono text-xs">
                        <p className="font-sans text-[11px] font-medium text-apple-gray">Expected</p>
                        <p className="mt-1 break-all text-apple-text">{show(currentCodeResult.expected)}</p>
                      </div>
                    </div>
                  )}

                  {codeOutput.logs.length > 0 && (
                    <div className="rounded-xl bg-[#f4f5f7] p-2.5 font-mono text-xs">
                      <p className="font-sans text-[11px] font-medium text-apple-gray">Stdout</p>
                      <pre className="mt-1 whitespace-pre-wrap text-apple-text">{codeOutput.logs.join('\n')}</pre>
                    </div>
                  )}
                </div>
              ) : null}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

export default function Practice() {
  const { id } = useParams();
  const user = useAuth();
  const activeProblem = id ? problems.find((p) => p.id === id) : undefined;
  useSeo({
    title: activeProblem
      ? `#${activeProblem.number} ${activeProblem.title} (${activeProblem.kind === 'sql' ? 'SQL' : activeProblem.difficulty})`
      : `Practice Arena — Coding & SQL Challenges`,
    description: activeProblem
      ? activeProblem.description.slice(0, 155)
      : `Solve coding and analytical SQL challenges directly in your browser with instant automated verification.`,
    path: activeProblem ? `/practice/${activeProblem.id}` : '/practice',
  });

  return (
    <div className="space-y-3">
      {!user && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-apple-blue/25 bg-[#f0f7ff] px-4 py-2.5 text-xs">
          <div className="flex items-center gap-2 text-apple-text">
            <Lock className="h-3.5 w-3.5 shrink-0 text-apple-blue" />
            <span>
              <strong>Preview Mode:</strong> Browse all {problems.length} problems and test solutions live.{' '}
              <strong>Sign in free</strong> to sync solved progress across devices.
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => openAuthModal('signin')} className="btn btn-primary !py-1 text-xs">
              <UserCheck className="h-3.5 w-3.5" /> Sign In
            </button>
          </div>
        </div>
      )}
      {id ? <ProblemWorkspace problemId={id} /> : <ProblemCatalog />}
    </div>
  );
}
