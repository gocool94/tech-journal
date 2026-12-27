import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Bookmark,
  BookmarkCheck,
  CalendarPlus,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Code2,
  Compass,
  Copy,
  FileText,
  FolderGit2,
  Layers,
  Loader2,
  Search,
  Shuffle,
  Sparkles,
  X,
} from 'lucide-react';
import { useAuth } from '../lib/auth';
import { useSeo } from '../lib/seo';
import { PROJECT_CATEGORY_MAPPINGS } from '../data/projectCategoryMap';
import {
  findNextFreeSlot,
  loadLearningCalendar,
  saveLearningCalendar,
  todayIsoDate,
  type CalendarBlockEvent,
} from '../data/learningCalendar';
import { recordDailyActivity } from '../lib/dailyActivity';
import { saveCloudWorkspaceSlice } from '../lib/workspaceSync';

export interface ProjectIdeaItem {
  id: string;
  t: string; // title
  c: number; // category index
  tp: string; // topic
  d: 'B' | 'I' | 'A'; // Beginner | Intermediate | Advanced
  h: number; // estimated hours
  p: string; // problem statement
  l: string; // what you learn
  s: string[]; // stack
  m: string[]; // 3 milestones
  xyz: string; // Google XYZ resume bullet
}

interface ProjectIdeasDataset {
  version: number;
  total: number;
  categories: string[];
  projects: ProjectIdeaItem[];
}

interface ProjectProgressState {
  savedIds: string[];
  completedIds: string[];
  milestoneChecks: Record<string, boolean[]>;
}

const PAGE_SIZE = 24;
let cachedDataset: ProjectIdeasDataset | null = null;

function progressKey(userId?: string | null): string {
  return `tj:project-ideas-progress:v1:${userId || 'guest'}`;
}

function loadProjectProgress(userId?: string | null): ProjectProgressState {
  if (typeof window === 'undefined') return { savedIds: [], completedIds: [], milestoneChecks: {} };
  try {
    const raw = localStorage.getItem(progressKey(userId));
    if (!raw) return { savedIds: [], completedIds: [], milestoneChecks: {} };
    const p = JSON.parse(raw) as Partial<ProjectProgressState>;
    return {
      savedIds: Array.isArray(p.savedIds) ? p.savedIds : [],
      completedIds: Array.isArray(p.completedIds) ? p.completedIds : [],
      milestoneChecks: p.milestoneChecks && typeof p.milestoneChecks === 'object' ? p.milestoneChecks : {},
    };
  } catch {
    return { savedIds: [], completedIds: [], milestoneChecks: {} };
  }
}

function saveProjectProgress(state: ProjectProgressState, userId?: string | null): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(progressKey(userId), JSON.stringify(state));
  } catch {
    // ignore storage quota
  }
}

function diffLabel(d: 'B' | 'I' | 'A'): 'Beginner' | 'Intermediate' | 'Advanced' {
  if (d === 'B') return 'Beginner';
  if (d === 'A') return 'Advanced';
  return 'Intermediate';
}

function diffBadgeClass(d: 'B' | 'I' | 'A'): string {
  if (d === 'B') return 'bg-[#e8f5e9] text-[#248a3d]';
  if (d === 'A') return 'bg-[#ffe8ed] text-[#d91b42]';
  return 'bg-[#e8f1fd] text-[#0071e3]';
}

export default function ProjectIdeas() {
  useSeo({
    title: '20,000 Unique Project Ideas Mapped Across 20 Engineering Categories',
    description:
      'Explore 20,000 unique, hands-on engineering project ideas mapped to Tech Journal courses & roadmaps across Backend Python, DSA, Rust, Java, Go, SQL, Snowflake, AI/RAG & Cloud.',
    path: '/projects',
  });

  const user = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [dataset, setDataset] = useState<ProjectIdeasDataset | null>(() => cachedDataset);
  const [loading, setLoading] = useState(!cachedDataset);
  const [loadError, setLoadError] = useState<string | null>(null);

  const initialCatParam = searchParams.get('cat');
  const resolveCategoryParam = (raw: string | null): number | 'ALL' => {
    if (!raw) return 'ALL';
    const num = Number(raw);
    if (Number.isInteger(num) && num >= 0 && num < PROJECT_CATEGORY_MAPPINGS.length) return num;
    const bySlug = PROJECT_CATEGORY_MAPPINGS.find((m) => m.slug === raw || m.name.toLowerCase() === raw.toLowerCase());
    return bySlug ? bySlug.index : 'ALL';
  };

  const [prog, setProg] = useState<ProjectProgressState>(() => loadProjectProgress(user?.id));
  const [selectedCategory, setSelectedCategory] = useState<number | 'ALL'>(() => resolveCategoryParam(initialCatParam));
  const [selectedTopic, setSelectedTopic] = useState<string>('ALL');
  const [diffFilter, setDiffFilter] = useState<'ALL' | 'B' | 'I' | 'A'>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'SAVED' | 'DONE'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);

  const [activeProject, setActiveProject] = useState<ProjectIdeaItem | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    const resolved = resolveCategoryParam(searchParams.get('cat'));
    setSelectedCategory(resolved);
    setSelectedTopic('ALL');
  }, [searchParams]);

  const chooseCategory = (next: number | 'ALL') => {
    setSelectedCategory(next);
    setSelectedTopic('ALL');
    if (next === 'ALL') {
      setSearchParams({}, { replace: true });
    } else {
      const mapping = PROJECT_CATEGORY_MAPPINGS[next];
      setSearchParams({ cat: mapping ? mapping.slug : String(next) }, { replace: true });
    }
  };

  useEffect(() => {
    setProg(loadProjectProgress(user?.id));
  }, [user?.id]);

  useEffect(() => {
    if (cachedDataset) return;
    let cancelled = false;
    setLoading(true);
    fetch('/data/project-ideas-20k.json')
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<ProjectIdeasDataset>;
      })
      .then((json) => {
        if (cancelled) return;
        cachedDataset = json;
        setDataset(json);
        setLoading(false);
      })
      .catch(() => {
        if (cancelled) return;
        setLoadError('Unable to load the 20,000 Project Ideas catalog right now. Please refresh.');
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const persistProg = (next: ProjectProgressState) => {
    setProg(next);
    saveProjectProgress(next, user?.id);
  };

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2600);
  };

  const savedSet = useMemo(() => new Set(prog.savedIds), [prog.savedIds]);
  const completedSet = useMemo(() => new Set(prog.completedIds), [prog.completedIds]);

  const categoryCounts = useMemo(() => {
    if (!dataset) return [];
    const counts = new Array<number>(dataset.categories.length).fill(0);
    for (const p of dataset.projects) counts[p.c] += 1;
    return counts;
  }, [dataset]);

  const availableTopics = useMemo(() => {
    if (!dataset || selectedCategory === 'ALL') return [];
    const set = new Set<string>();
    for (const p of dataset.projects) {
      if (p.c === selectedCategory) set.add(p.tp);
    }
    return Array.from(set).sort();
  }, [dataset, selectedCategory]);

  const filteredProjects = useMemo(() => {
    if (!dataset) return [];
    const q = searchQuery.trim().toLowerCase();
    return dataset.projects.filter((p) => {
      if (selectedCategory !== 'ALL' && p.c !== selectedCategory) return false;
      if (selectedTopic !== 'ALL' && p.tp !== selectedTopic) return false;
      if (diffFilter !== 'ALL' && p.d !== diffFilter) return false;
      if (statusFilter === 'SAVED' && !savedSet.has(p.id)) return false;
      if (statusFilter === 'DONE' && !completedSet.has(p.id)) return false;
      if (q) {
        const hay = `${p.id} ${p.t} ${p.tp} ${p.l} ${p.s.join(' ')} ${dataset.categories[p.c]}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [dataset, selectedCategory, selectedTopic, diffFilter, statusFilter, searchQuery, savedSet, completedSet]);

  const totalPages = Math.max(1, Math.ceil(filteredProjects.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const visibleSlice = useMemo(
    () => filteredProjects.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE),
    [filteredProjects, safePage],
  );

  useEffect(() => {
    setPage(1);
  }, [selectedCategory, selectedTopic, diffFilter, statusFilter, searchQuery]);

  const toggleSaved = (id: string) => {
    const exists = savedSet.has(id);
    const nextIds = exists ? prog.savedIds.filter((x) => x !== id) : [id, ...prog.savedIds];
    persistProg({ ...prog, savedIds: nextIds });
  };

  const toggleCompleted = (proj: ProjectIdeaItem) => {
    const exists = completedSet.has(proj.id);
    const nextCompleted = exists
      ? prog.completedIds.filter((x) => x !== proj.id)
      : [proj.id, ...prog.completedIds];
    persistProg({ ...prog, completedIds: nextCompleted });
    if (!exists) {
      recordDailyActivity(
        {
          kind: 'manual-study',
          title: `Built Project: ${proj.t}`,
          subtitle: `${dataset?.categories[proj.c] ?? 'Project'} · ${proj.tp}`,
          durationMin: Math.min(120, proj.h * 10),
          route: '/projects',
        },
        user?.id,
      );
      showToast('Marked built & logged to today’s Daily Learning Log!');
    }
  };

  const toggleMilestone = (projId: string, idx: number) => {
    const cur = prog.milestoneChecks[projId] ?? [false, false, false];
    const nextArr = cur.map((v, i) => (i === idx ? !v : v));
    persistProg({
      ...prog,
      milestoneChecks: { ...prog.milestoneChecks, [projId]: nextArr },
    });
  };

  const scheduleProjectOnCalendar = (proj: ProjectIdeaItem) => {
    const cal = loadLearningCalendar(user?.id);
    const today = todayIsoDate();
    const free = findNextFreeSlot(cal.events, today, 60, '09:00');
    const ev: CalendarBlockEvent = {
      id: `cal-proj-${Date.now()}`,
      date: today,
      startTime: free,
      durationMin: 60,
      category: 'learning',
      eventKind: 'focus',
      color: '#0071e3',
      title: `Build: ${proj.t}`,
      notes: `${proj.p}\nLearning goal: ${proj.l}\nStack: ${proj.s.join(', ')}`,
      done: false,
      blocked: true,
      availability: 'busy',
      linkedUrl: '/projects',
      createdAt: new Date().toISOString(),
    };
    saveLearningCalendar({ ...cal, events: [...cal.events, ev] }, user?.id);
    showToast(`Scheduled today at ${free} on your Study Calendar!`);
  };

  const sendProjectToResumeCapstones = (proj: ProjectIdeaItem) => {
    const key = user?.id ? `tj:capstone-projects:v1:${user.id}` : 'tj:capstone-projects:v1';
    try {
      const existing = JSON.parse(localStorage.getItem(key) || '[]') as Array<{ id: string; name: string }>;
      if (!existing.some((x) => x.name === proj.t)) {
        const checks = prog.milestoneChecks[proj.id] ?? [false, false, false];
        const next = [
          {
            id: `cap-${proj.id}`,
            name: proj.t,
            stack: proj.s.join(', '),
            repoUrl: '',
            problemSolved: proj.p,
            metricResult: `${proj.tp} validated end-to-end`,
            architectureMethod: proj.l,
            checks: {
              readme: Boolean(checks[2]),
              diagram: Boolean(checks[0]),
              benchmarks: Boolean(checks[1]),
              tests: Boolean(checks[2]),
            },
          },
          ...existing,
        ];
        localStorage.setItem(key, JSON.stringify(next));
        saveCloudWorkspaceSlice('capstoneProjects', next);
      }
      showToast('Added to My Learning → Create Resume → Proof Projects!');
    } catch {
      // ignore
    }
  };

  const pickRandomProject = () => {
    if (filteredProjects.length === 0) return;
    const picked = filteredProjects[Math.floor(Math.random() * filteredProjects.length)];
    setActiveProject(picked);
  };

  return (
    <div className="w-full space-y-6 py-2 pb-16 sm:py-4">
      {/* HERO HEADER */}
      <section className="rounded-[2rem] border border-black/[0.08] bg-gradient-to-br from-[#0b0d14] via-[#13192a] to-[#11243e] p-6 text-white shadow-sm sm:p-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-[#56ccf2]">
              <FolderGit2 className="h-3.5 w-3.5" /> 20,000 Unique Mapped Learning Project Blueprints
            </span>
            <h1 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-4xl">
              Learn by Building Real Systems — 20,000 Unique Project Ideas
            </h1>
            <p className="mt-2 text-xs leading-relaxed text-white/75 sm:text-sm">
              1,000 unique projects per category mapped directly to Tech Journal courses &amp; roadmaps — including Backend Python (Django, FastAPI, Flask, Celery, gRPC), AI/RAG, Rust, Java, SQL, Snowflake &amp; Cloud.
            </p>
            <div className="mt-4 flex flex-wrap gap-2.5">
              <Link
                to="/learn?projects=1"
                className="inline-flex items-center gap-1.5 rounded-full bg-apple-blue px-4 py-2 text-xs font-bold text-white hover:bg-apple-bluehover"
              >
                <FolderGit2 className="h-3.5 w-3.5" /> 13 Guided Project Courses (Basic → Capstone) →
              </Link>
              <Link
                to="/learn/backend-python-projects"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold text-white hover:bg-white/20"
              >
                Backend Python (All Frameworks) →
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:shrink-0">
            <div className="rounded-2xl border border-white/10 bg-white/[0.06] px-4 py-3">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-white/60">Catalog</p>
              <p className="mt-1 text-xl font-bold">{dataset ? dataset.total.toLocaleString() : '20,000'}</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.06] px-4 py-3">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-white/60">Categories</p>
              <p className="mt-1 text-xl font-bold">{dataset ? dataset.categories.length : 20}</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.06] px-4 py-3">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-white/60">Bookmarked</p>
              <p className="mt-1 text-xl font-bold text-[#56ccf2]">{prog.savedIds.length}</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.06] px-4 py-3">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-white/60">Built</p>
              <p className="mt-1 text-xl font-bold text-[#30d158]">{prog.completedIds.length}</p>
            </div>
          </div>
        </div>
      </section>

      {toast && (
        <div className="flex items-center gap-2 rounded-2xl border border-[#86efac] bg-[#f0fdf4] px-4 py-2.5 text-xs font-semibold text-[#166534]">
          <CheckCircle2 className="h-4 w-4 shrink-0" /> {toast}
        </div>
      )}

      {loading ? (
        <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3 rounded-3xl border border-black/[0.07] bg-white p-12">
          <Loader2 className="h-8 w-8 animate-spin text-apple-blue" />
          <p className="text-xs font-semibold text-apple-gray">Loading 20,000 unique project blueprints...</p>
        </div>
      ) : loadError || !dataset ? (
        <div className="rounded-3xl border border-[#fecdd3] bg-[#fff1f2] p-8 text-center text-sm font-semibold text-[#d91b42]">
          {loadError || 'Unable to load catalog.'}
        </div>
      ) : (
        <>
          {/* CONTROLS & CATEGORY PILLS */}
          <section className="space-y-4 rounded-3xl border border-black/[0.07] bg-white p-4 shadow-xs sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              {/* Search Bar */}
              <div className="relative min-w-[240px] flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-apple-gray" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search 20,000 projects by topic, skill, stack (e.g., Django, Celery, LSM, Snowflake, RAG)..."
                  className="w-full rounded-2xl border border-black/[0.08] bg-apple-bg/50 py-2.5 pl-10 pr-4 text-xs font-medium text-apple-text outline-none focus:border-apple-blue focus:bg-white sm:text-sm"
                />
              </div>

              {/* Difficulty + Status + Random Picker */}
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={diffFilter}
                  onChange={(e) => setDiffFilter(e.target.value as 'ALL' | 'B' | 'I' | 'A')}
                  className="rounded-xl border border-black/[0.08] bg-white px-3 py-2 text-xs font-semibold text-apple-text"
                >
                  <option value="ALL">All Levels</option>
                  <option value="B">Beginner</option>
                  <option value="I">Intermediate</option>
                  <option value="A">Advanced</option>
                </select>

                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as 'ALL' | 'SAVED' | 'DONE')}
                  className="rounded-xl border border-black/[0.08] bg-white px-3 py-2 text-xs font-semibold text-apple-text"
                >
                  <option value="ALL">All Statuses</option>
                  <option value="SAVED">Bookmarked ({prog.savedIds.length})</option>
                  <option value="DONE">Built ({prog.completedIds.length})</option>
                </select>

                {availableTopics.length > 0 && (
                  <select
                    value={selectedTopic}
                    onChange={(e) => setSelectedTopic(e.target.value)}
                    className="rounded-xl border border-black/[0.08] bg-white px-3 py-2 text-xs font-semibold text-apple-text"
                  >
                    <option value="ALL">All Topics ({availableTopics.length})</option>
                    {availableTopics.map((tp) => (
                      <option key={tp} value={tp}>
                        {tp}
                      </option>
                    ))}
                  </select>
                )}

                <button
                  type="button"
                  onClick={pickRandomProject}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-apple-text px-3.5 py-2 text-xs font-bold text-white hover:bg-apple-blue"
                >
                  <Shuffle className="h-3.5 w-3.5" /> Surprise Me
                </button>
              </div>
            </div>

            {/* 20 Categories Filter Strip */}
            <div className="flex flex-wrap gap-1.5 border-t border-black/[0.06] pt-3.5">
              <button
                type="button"
                onClick={() => chooseCategory('ALL')}
                className={`rounded-full px-3 py-1.5 text-[11px] font-bold transition ${
                  selectedCategory === 'ALL'
                    ? 'bg-apple-blue text-white shadow-xs'
                    : 'bg-apple-bg/80 text-apple-gray hover:text-apple-text'
                }`}
              >
                All Categories ({dataset.total.toLocaleString()})
              </button>
              {dataset.categories.map((catName, idx) => {
                const active = selectedCategory === idx;
                return (
                  <button
                    key={catName}
                    type="button"
                    onClick={() => chooseCategory(idx)}
                    className={`rounded-full px-3 py-1.5 text-[11px] font-semibold transition ${
                      active
                        ? 'bg-apple-text text-white shadow-xs'
                        : 'bg-apple-bg/70 text-apple-text/80 hover:bg-[#e5e5ea]'
                    }`}
                  >
                    {catName} <span className="opacity-65">({categoryCounts[idx]})</span>
                  </button>
                );
              })}
            </div>

            {/* MAPPED COURSES & ROADMAPS BAR FOR SELECTED CATEGORY */}
            {selectedCategory !== 'ALL' && PROJECT_CATEGORY_MAPPINGS[selectedCategory] && (() => {
              const mp = PROJECT_CATEGORY_MAPPINGS[selectedCategory];
              return (
                <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-[#bfdbfe] bg-[#f0f7ff] px-4 py-3 text-xs">
                  <div className="flex items-center gap-2 font-bold text-apple-text">
                    <Compass className="h-4 w-4 text-apple-blue" />
                    <span>Mapped Learning Paths for {mp.name}:</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Link
                      to={`/learn/${mp.projectCourseSlug}`}
                      className="inline-flex items-center gap-1 rounded-full bg-apple-blue px-3 py-1 text-[11px] font-bold text-white hover:bg-apple-bluehover"
                    >
                      Project Course: {mp.projectCourseTitle} →
                    </Link>
                    {mp.relatedCourses.map((rc) => (
                      <Link
                        key={rc.slug}
                        to={`/learn/${rc.slug}`}
                        className="rounded-full bg-white px-3 py-1 text-[11px] font-semibold text-apple-text ring-1 ring-black/[0.08] hover:text-apple-blue"
                      >
                        Course: {rc.label}
                      </Link>
                    ))}
                    <Link
                      to={`/roadmap/${mp.roadmapId}`}
                      className="rounded-full bg-[#f3e8ff] px-3 py-1 text-[11px] font-bold text-[#6d28d9] hover:bg-[#e9d5ff]"
                    >
                      {mp.roadmapLabel}
                    </Link>
                    <Link
                      to={mp.practicePath}
                      className="rounded-full bg-[#e6f7f5] px-3 py-1 text-[11px] font-bold text-[#008c7a] hover:opacity-90"
                    >
                      Practice Lab →
                    </Link>
                  </div>
                </div>
              );
            })()}
          </section>

          {/* RESULTS HEADER + PAGINATION */}
          <div className="flex flex-wrap items-center justify-between gap-3 px-1">
            <p className="text-xs font-semibold text-apple-gray">
              Showing <strong className="text-apple-text">{filteredProjects.length.toLocaleString()}</strong> matching project ideas
              {totalPages > 1 ? ` · Page ${safePage} of ${totalPages}` : ''}
            </p>

            {totalPages > 1 && (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="inline-flex h-8 items-center gap-1 rounded-xl border border-black/[0.08] bg-white px-3 text-xs font-semibold disabled:opacity-40"
                >
                  <ChevronLeft className="h-3.5 w-3.5" /> Prev
                </button>
                <span className="px-2 font-mono text-xs font-bold text-apple-text">
                  {safePage} / {totalPages}
                </span>
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="inline-flex h-8 items-center gap-1 rounded-xl border border-black/[0.08] bg-white px-3 text-xs font-semibold disabled:opacity-40"
                >
                  Next <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>

          {/* PROJECT CARDS GRID (24 per page) */}
          {visibleSlice.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-black/15 bg-white p-12 text-center text-sm text-apple-gray">
              No projects match those filters. Clear search or switch categories above.
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {visibleSlice.map((proj) => {
                const isSaved = savedSet.has(proj.id);
                const isDone = completedSet.has(proj.id);
                return (
                  <article
                    key={proj.id}
                    onClick={() => setActiveProject(proj)}
                    className={`group flex cursor-pointer flex-col justify-between rounded-3xl border bg-white p-5 shadow-2xs transition hover:-translate-y-0.5 hover:border-apple-blue/50 hover:shadow-md ${
                      isDone ? 'border-[#86efac] bg-[#f8fff9]' : 'border-black/[0.07]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 text-[10px] font-bold">
                        <span className={`rounded-full px-2.5 py-0.5 ${diffBadgeClass(proj.d)}`}>
                          {diffLabel(proj.d)}
                        </span>
                        <span className="inline-flex items-center gap-1 text-apple-gray">
                          <Clock className="h-3 w-3" /> ~{proj.h}h
                        </span>
                      </div>

                      <p className="mt-2 truncate text-[10.5px] font-bold uppercase tracking-wider text-apple-blue">
                        {dataset.categories[proj.c]} · {proj.tp}
                      </p>

                      <h3 className="mt-1 line-clamp-2 text-sm font-bold leading-snug text-apple-text group-hover:text-apple-blue">
                        {proj.t}
                      </h3>

                      <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-apple-gray">
                        {proj.p}
                      </p>
                    </div>

                    <div className="mt-4 space-y-3 border-t border-black/[0.05] pt-3">
                      <div className="flex flex-wrap gap-1">
                        {proj.s.slice(0, 3).map((tech) => (
                          <span
                            key={tech}
                            className="rounded-md bg-apple-bg px-2 py-0.5 font-mono text-[10px] font-semibold text-apple-text"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>

                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-mono text-[10px] text-apple-gray">{proj.id.toUpperCase()}</span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleSaved(proj.id);
                            }}
                            aria-label="Bookmark project"
                            className={`flex h-7 w-7 items-center justify-center rounded-full transition ${
                              isSaved ? 'bg-[#e8f1fd] text-apple-blue' : 'bg-apple-bg text-apple-gray hover:text-apple-text'
                            }`}
                          >
                            {isSaved ? <BookmarkCheck className="h-3.5 w-3.5" /> : <Bookmark className="h-3.5 w-3.5" />}
                          </button>
                          {isDone && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#dcfce7] px-2 py-0.5 text-[10px] font-bold text-[#15803d]">
                              <CheckCircle2 className="h-3 w-3" /> Built
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {/* Bottom Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-4">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => {
                  setPage((p) => Math.max(1, p - 1));
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="inline-flex items-center gap-1 rounded-full border border-black/[0.08] bg-white px-4 py-2 text-xs font-semibold disabled:opacity-40"
              >
                <ChevronLeft className="h-3.5 w-3.5" /> Previous
              </button>
              <span className="px-3 font-mono text-xs font-bold text-apple-text">
                Page {safePage} / {totalPages}
              </span>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => {
                  setPage((p) => Math.min(totalPages, p + 1));
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="inline-flex items-center gap-1 rounded-full border border-black/[0.08] bg-white px-4 py-2 text-xs font-semibold disabled:opacity-40"
              >
                Next <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </>
      )}

      {/* PROJECT BLUEPRINT MODAL */}
      {activeProject && dataset && (
        <div
          className="fixed inset-0 z-[115] flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
          onClick={() => setActiveProject(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[2rem] border border-black/[0.08] bg-white p-6 shadow-2xl sm:p-8"
          >
            <div className="flex items-start justify-between gap-4 border-b border-black/[0.06] pb-4">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
                  <span className={`rounded-full px-2.5 py-0.5 ${diffBadgeClass(activeProject.d)}`}>
                    {diffLabel(activeProject.d)}
                  </span>
                  <span className="rounded-full bg-apple-bg px-2.5 py-0.5 text-apple-text">
                    {dataset.categories[activeProject.c]}
                  </span>
                  <span className="rounded-full bg-[#e8f1fd] px-2.5 py-0.5 text-apple-blue">
                    {activeProject.tp}
                  </span>
                  <span className="text-apple-gray">~{activeProject.h} hrs</span>
                </div>
                <h2 className="mt-2.5 text-xl font-bold text-apple-text sm:text-2xl">{activeProject.t}</h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveProject(null)}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-apple-bg text-apple-text"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 space-y-4">
              <div className="rounded-2xl bg-apple-bg/55 p-4">
                <p className="text-[11px] font-bold uppercase tracking-wider text-apple-blue">
                  Problem &amp; Real-World Scope
                </p>
                <p className="mt-1 text-sm leading-relaxed text-apple-text">{activeProject.p}</p>
              </div>

              <div className="rounded-2xl border border-[#bfdbfe] bg-[#f0f7ff] p-4">
                <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-apple-blue">
                  <Sparkles className="h-3.5 w-3.5" /> Core Concepts You Will Learn
                </p>
                <p className="mt-1 text-sm font-medium text-apple-text">{activeProject.l}</p>
              </div>

              <div>
                <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-apple-gray">
                  <Code2 className="h-3.5 w-3.5" /> Recommended Tech Stack
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {activeProject.s.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-xl border border-black/[0.08] bg-apple-bg/50 px-3 py-1 font-mono text-xs font-bold text-apple-text"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-apple-gray">
                  <Layers className="h-3.5 w-3.5" /> Interactive Build Milestones
                </p>
                <div className="mt-2 space-y-2">
                  {activeProject.m.map((ms, idx) => {
                    const checked = Boolean(prog.milestoneChecks[activeProject.id]?.[idx]);
                    return (
                      <label
                        key={idx}
                        className={`flex cursor-pointer items-start gap-2.5 rounded-2xl border p-3 text-xs transition ${
                          checked ? 'border-[#86efac] bg-[#f0fdf4]' : 'border-black/[0.07] bg-apple-bg/35'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleMilestone(activeProject.id, idx)}
                          className="mt-0.5 h-4 w-4 accent-[#248a3d]"
                        />
                        <span className={checked ? 'line-through opacity-75' : 'font-medium text-apple-text'}>
                          {ms}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Google XYZ Resume Bullet */}
              <div className="rounded-2xl border border-black/[0.08] bg-apple-bg/40 p-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#6d28d9]">
                    Google XYZ Resume Bullet Preview
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      void navigator.clipboard.writeText(activeProject.xyz);
                      showToast('Copied XYZ Resume Bullet!');
                    }}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-apple-blue hover:underline"
                  >
                    <Copy className="h-3 w-3" /> Copy
                  </button>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-apple-text">{activeProject.xyz}</p>
              </div>
            </div>

            {/* Action Bar */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-black/[0.06] pt-4">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => toggleSaved(activeProject.id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold ${
                    savedSet.has(activeProject.id)
                      ? 'bg-[#e8f1fd] text-apple-blue'
                      : 'bg-apple-bg text-apple-text'
                  }`}
                >
                  {savedSet.has(activeProject.id) ? (
                    <>
                      <BookmarkCheck className="h-3.5 w-3.5" /> Saved
                    </>
                  ) : (
                    <>
                      <Bookmark className="h-3.5 w-3.5" /> Bookmark
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => toggleCompleted(activeProject)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold ${
                    completedSet.has(activeProject.id)
                      ? 'bg-[#248a3d] text-white'
                      : 'bg-apple-bg text-apple-text'
                  }`}
                >
                  <Check className="h-3.5 w-3.5" />
                  {completedSet.has(activeProject.id) ? 'Marked Built' : 'Mark Built'}
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => scheduleProjectOnCalendar(activeProject)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#f3e8ff] px-3.5 py-2 text-xs font-bold text-[#6d28d9] hover:bg-[#e9d5ff]"
                >
                  <CalendarPlus className="h-3.5 w-3.5" /> Schedule Build
                </button>
                <button
                  type="button"
                  onClick={() => sendProjectToResumeCapstones(activeProject)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-apple-blue px-4 py-2 text-xs font-bold text-white hover:bg-apple-bluehover"
                >
                  <FileText className="h-3.5 w-3.5" /> Send to Resume
                </button>
              </div>
            </div>

            <div className="mt-3 flex justify-end gap-4 text-[11px]">
              <Link to="/calendar" className="font-semibold text-apple-blue hover:underline">
                Open Calendar →
              </Link>
              <Link to="/my-learning?tab=resume" className="font-semibold text-apple-blue hover:underline">
                Open Create Resume →
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
