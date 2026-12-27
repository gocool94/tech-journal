import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  FolderGit2,
  GitBranch,
  Loader2,
  Search,
  Shuffle,
} from 'lucide-react';
import { useAuth } from '../lib/auth';
import { useSeo } from '../lib/seo';
import { PROJECT_CATEGORY_MAPPINGS } from '../data/projectCategoryMap';
import {
  getCachedProjectDataset,
  loadProjectIdeasDataset,
  loadProjectProgress,
  projectDiffBadgeClass,
  projectDiffLabel,
  saveProjectProgress,
  type ProjectIdeasDataset,
  type ProjectProgressState,
} from '../lib/projectWorkspaceHelpers';

const PAGE_SIZE = 24;

export function ProjectIdeasExplorer({ embedded = false }: { embedded?: boolean }) {
  const user = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [dataset, setDataset] = useState<ProjectIdeasDataset | null>(() => getCachedProjectDataset());
  const [loading, setLoading] = useState(!getCachedProjectDataset());
  const [loadError, setLoadError] = useState<string | null>(null);

  const initialCatParam = searchParams.get('cat');
  const resolveCategoryParam = (raw: string | null): number | 'ALL' => {
    if (!raw) return 'ALL';
    const num = Number(raw);
    if (Number.isInteger(num) && num >= 0 && num < PROJECT_CATEGORY_MAPPINGS.length) return num;
    const bySlug = PROJECT_CATEGORY_MAPPINGS.find(
      (m) => m.slug === raw || m.name.toLowerCase() === raw.toLowerCase(),
    );
    return bySlug ? bySlug.index : 'ALL';
  };

  const [prog, setProg] = useState<ProjectProgressState>(() => loadProjectProgress(user?.id));
  const [selectedCategory, setSelectedCategory] = useState<number | 'ALL'>(() =>
    resolveCategoryParam(initialCatParam),
  );
  const [selectedTopic, setSelectedTopic] = useState<string>('ALL');
  const [diffFilter, setDiffFilter] = useState<'ALL' | 'B' | 'I' | 'A'>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'SAVED' | 'DONE'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);

  useEffect(() => {
    const resolved = resolveCategoryParam(searchParams.get('cat'));
    setSelectedCategory(resolved);
    setSelectedTopic('ALL');
  }, [searchParams]);

  const chooseCategory = (next: number | 'ALL') => {
    setSelectedCategory(next);
    setSelectedTopic('ALL');
    const nextParams = new URLSearchParams(searchParams);
    if (next === 'ALL') {
      nextParams.delete('cat');
    } else {
      const mapping = PROJECT_CATEGORY_MAPPINGS[next];
      nextParams.set('cat', mapping ? mapping.slug : String(next));
    }
    setSearchParams(nextParams, { replace: true });
  };

  useEffect(() => {
    setProg(loadProjectProgress(user?.id));
  }, [user?.id]);

  useEffect(() => {
    if (dataset) return;
    let cancelled = false;
    setLoading(true);
    loadProjectIdeasDataset()
      .then((json) => {
        if (cancelled) return;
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
  }, [dataset]);

  const persistProg = (next: ProjectProgressState) => {
    setProg(next);
    saveProjectProgress(next, user?.id);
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

  const pickRandomProject = () => {
    if (filteredProjects.length === 0) return;
    const picked = filteredProjects[Math.floor(Math.random() * filteredProjects.length)];
    navigate(`/projects/${picked.id}`);
  };

  return (
    <div className={embedded ? 'space-y-5' : 'w-full space-y-6 py-2 pb-16 sm:py-4'}>
      {!embedded && (
        <section className="rounded-[2rem] border border-slate-200/80 bg-gradient-to-br from-[#0b0d14] via-[#13192a] to-[#11243e] p-6 text-white shadow-sm sm:p-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-[#56ccf2]">
                <FolderGit2 className="h-3.5 w-3.5" /> 20,000 Interactive Engineering Projects
              </span>
              <h1 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-4xl">
                Learn by Solving Real Projects — With Built-In Knowledge &amp; GitHub Share
              </h1>
              <p className="mt-2 text-xs leading-relaxed text-white/75 sm:text-sm">
                Click any project to open its interactive workspace window with Problem Statement, What to Expect, Self-Contained Knowledge Content, Suggested Steps, Live Sandbox Runner, and Solved GitHub Sharing.
              </p>
              <div className="mt-4 flex flex-wrap gap-2.5">
                <Link
                  to="/learn?projects=1"
                  className="inline-flex items-center gap-1.5 rounded-full bg-apple-blue px-4 py-2 text-xs font-bold text-white hover:bg-apple-bluehover"
                >
                  <FolderGit2 className="h-3.5 w-3.5" /> 13 Guided Project Courses →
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
                <p className="text-[10px] font-semibold uppercase tracking-wider text-white/60">Solved</p>
                <p className="mt-1 text-xl font-bold text-[#30d158]">{prog.completedIds.length}</p>
              </div>
            </div>
          </div>
        </section>
      )}

      {loading ? (
        <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3 rounded-3xl border border-slate-200/80 bg-white p-12">
          <Loader2 className="h-8 w-8 animate-spin text-apple-blue" />
          <p className="text-xs font-semibold text-apple-gray">Loading 20,000 interactive project blueprints...</p>
        </div>
      ) : loadError || !dataset ? (
        <div className="rounded-3xl border border-[#fecdd3] bg-[#fff1f2] p-8 text-center text-sm font-semibold text-[#d91b42]">
          {loadError || 'Unable to load catalog.'}
        </div>
      ) : (
        <>
          {/* CONTROLS & CATEGORY PILLS */}
          <section className="space-y-4 rounded-3xl border border-slate-200/80 bg-white/95 p-4 shadow-xs sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="relative min-w-[240px] flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-apple-gray" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search 20,000 projects by topic, skill, stack (e.g., Django, Celery, LSM, Snowflake, RAG)..."
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 py-2.5 pl-10 pr-4 text-xs font-medium text-apple-text outline-none focus:border-apple-blue focus:bg-white sm:text-sm"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={diffFilter}
                  onChange={(e) => setDiffFilter(e.target.value as 'ALL' | 'B' | 'I' | 'A')}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-apple-text"
                >
                  <option value="ALL">All Levels</option>
                  <option value="B">Beginner</option>
                  <option value="I">Intermediate</option>
                  <option value="A">Advanced</option>
                </select>

                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as 'ALL' | 'SAVED' | 'DONE')}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-apple-text"
                >
                  <option value="ALL">All Statuses</option>
                  <option value="SAVED">Bookmarked ({prog.savedIds.length})</option>
                  <option value="DONE">Solved ({prog.completedIds.length})</option>
                </select>

                {availableTopics.length > 0 && (
                  <select
                    value={selectedTopic}
                    onChange={(e) => setSelectedTopic(e.target.value)}
                    className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-apple-text"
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
                  <Shuffle className="h-3.5 w-3.5" /> Random Interactive Project
                </button>
              </div>
            </div>

            {/* 20 Categories Filter Strip */}
            <div className="flex flex-wrap gap-1.5 border-t border-slate-200/80 pt-3.5">
              <button
                type="button"
                onClick={() => chooseCategory('ALL')}
                className={`rounded-full px-3 py-1.5 text-[11px] font-bold transition ${
                  selectedCategory === 'ALL'
                    ? 'bg-apple-blue text-white shadow-xs'
                    : 'bg-slate-100 text-apple-gray hover:text-apple-text'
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
                        : 'bg-slate-100/80 text-apple-text/80 hover:bg-slate-200/70'
                    }`}
                  >
                    {catName} <span className="opacity-65">({categoryCounts[idx]})</span>
                  </button>
                );
              })}
            </div>

            {/* Mapped Courses & Roadmaps Bar */}
            {selectedCategory !== 'ALL' &&
              PROJECT_CATEGORY_MAPPINGS[selectedCategory] &&
              (() => {
                const mp = PROJECT_CATEGORY_MAPPINGS[selectedCategory];
                return (
                  <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-[#bfdbfe] bg-[#f0f7ff] px-4 py-3 text-xs">
                    <div className="flex items-center gap-2 font-bold text-apple-text">
                      <Compass className="h-4 w-4 text-apple-blue" />
                      <span>Required Course Content for {mp.name}:</span>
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
                    </div>
                  </div>
                );
              })()}
          </section>

          {/* RESULTS HEADER + PAGINATION */}
          <div className="flex flex-wrap items-center justify-between gap-3 px-1">
            <p className="text-xs font-semibold text-apple-gray">
              Showing <strong className="text-apple-text">{filteredProjects.length.toLocaleString()}</strong> matching projects
              {totalPages > 1 ? ` · Page ${safePage} of ${totalPages}` : ''}
              <span className="ml-2 text-apple-blue">· Click any card to open its interactive solve window</span>
            </p>

            {totalPages > 1 && (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="inline-flex h-8 items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold disabled:opacity-40"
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
                  className="inline-flex h-8 items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold disabled:opacity-40"
                >
                  Next <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>

          {/* PROJECT CARDS GRID */}
          {visibleSlice.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-apple-gray">
              No projects match those filters. Clear search or switch categories above.
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {visibleSlice.map((proj) => {
                const isSaved = savedSet.has(proj.id);
                const isDone = completedSet.has(proj.id) || prog.sandboxPassedIds.includes(proj.id);
                const hasGithub = Boolean(prog.githubUrls[proj.id]);
                return (
                  <article
                    key={proj.id}
                    onClick={() => navigate(`/projects/${proj.id}`)}
                    className={`group flex cursor-pointer flex-col justify-between rounded-3xl border bg-white/95 p-5 shadow-xs transition hover:-translate-y-0.5 hover:border-apple-blue/50 hover:shadow-md ${
                      isDone ? 'border-[#86efac] bg-[#f8fff9]' : 'border-slate-200/80'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 text-[10px] font-bold">
                        <span className={`rounded-full px-2.5 py-0.5 ${projectDiffBadgeClass(proj.d)}`}>
                          {projectDiffLabel(proj.d)}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <span className="inline-flex items-center gap-1 text-apple-gray">
                            <Clock className="h-3 w-3" /> ~{proj.h}h
                          </span>
                          <a
                            href={`/projects/${proj.id}`}
                            target="_blank"
                            rel="noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            title="Open in new tab"
                            className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-100 text-apple-gray transition hover:bg-apple-blue hover:text-white"
                          >
                            <ArrowUpRight className="h-3 w-3" />
                          </a>
                        </div>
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

                      <p className="mt-2 line-clamp-1 text-[11px] font-medium text-[#4f46e5]">
                        Learn: {proj.l}
                      </p>
                    </div>

                    <div className="mt-4 space-y-3 border-t border-slate-100 pt-3">
                      <div className="flex flex-wrap gap-1">
                        {proj.s.slice(0, 3).map((tech) => (
                          <span
                            key={tech}
                            className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[10px] font-semibold text-apple-text"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>

                      <div className="flex items-center justify-between text-[11px]">
                        <span className="inline-flex items-center gap-1 font-semibold text-apple-blue">
                          Open Window <ArrowRight className="h-3 w-3" />
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleSaved(proj.id);
                            }}
                            aria-label="Bookmark project"
                            className={`flex h-7 w-7 items-center justify-center rounded-full transition ${
                              isSaved
                                ? 'bg-[#e8f1fd] text-apple-blue'
                                : 'bg-slate-100 text-apple-gray hover:text-apple-text'
                            }`}
                          >
                            {isSaved ? <BookmarkCheck className="h-3.5 w-3.5" /> : <Bookmark className="h-3.5 w-3.5" />}
                          </button>
                          {hasGithub ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#ecfdf5] px-2 py-0.5 text-[10px] font-bold text-[#059669]">
                              <GitBranch className="h-3 w-3" /> GitHub ✓
                            </span>
                          ) : (
                            isDone && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-[#dcfce7] px-2 py-0.5 text-[10px] font-bold text-[#15803d]">
                                <CheckCircle2 className="h-3 w-3" /> Solved
                              </span>
                            )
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
                className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold disabled:opacity-40"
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
                className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold disabled:opacity-40"
              >
                Next <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default function ProjectIdeas() {
  useSeo({
    title: '20,000 Interactive Engineering Projects — Problem Spec, Knowledge Content & GitHub Share',
    description:
      'Explore 20,000 unique projects across 20 categories with built-in knowledge content, expected output contracts, live browser sandbox runner, and GitHub link sharing when solved.',
    path: '/projects',
  });

  return <ProjectIdeasExplorer embedded={false} />;
}
