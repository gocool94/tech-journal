import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Code2,
  Compass,
  FolderGit2,
  Layers,
  PlayCircle,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { TRACK_DOMAINS, lessonCount, type Level, type TrackDomain } from '../data/learning';
import { lessonKey, useProgress } from '../lib/progress';
import { recordCourseUsage, resetCourseUsage, sortTopicsByUsage, useCourseUsage } from '../lib/courseUsage';
import { useCourses } from '../lib/videosCsv';
import { useSeo } from '../lib/seo';
import { Reveal, ThreeBannerStage, Tilt3DCard } from '../components/motion';
import { CourseTileScene } from '../components/TileVisualBanner';
import { ProjectIdeasExplorer } from './ProjectIdeas';

const levelStyle = {
  Beginner: 'bg-[#e8f5e9] text-[#248a3d]',
  Intermediate: 'bg-[#e8f1fd] text-apple-blue',
  Advanced: 'bg-[#fff3e0] text-[#c93400]',
} as const;

const flowSteps = [
  {
    icon: Compass,
    title: '1. No Random Video Rabbit Holes',
    text: 'On YouTube, sidebar recommendations pull you into unrelated topics. Here, every course follows a strict Lesson 1 -> Lesson 2 sequence.',
  },
  {
    icon: Layers,
    title: '2. Video + Notes + Code Blueprint',
    text: 'Each lesson pairs the video with structured key takeaways and a reference code blueprint so you never lose the learning thread.',
  },
  {
    icon: Code2,
    title: '3. Immediate Practice in Every Lesson',
    text: 'Watching passively creates a false sense of mastery. Every single lesson includes an embedded coding checkpoint before you move to the next.',
  },
];

export default function Learn() {
  const p = useProgress();
  const { topics: learnTopics } = useCourses();
  const usage = useCourseUsage();
  const hasCustomOrder = Object.keys(usage).length > 0;
  useSeo({
    title: `${learnTopics.length} Structured Courses — Data Engineering, AI, Analytics, Cloud & Backend`,
    description:
      'Sequential Basic-to-Advanced tracks pairing video tutorials, structured notes, interactive labs, code blueprints, and in-browser practice.',
    path: '/learn',
  });

  const [searchParams, setSearchParams] = useSearchParams();
  const exploreProjectsView = searchParams.get('view') === 'projects';
  const [projectsOnly, setProjectsOnly] = useState<boolean>(() => searchParams.get('projects') === '1');
  const [domainFilter, setDomainFilter] = useState<'All' | TrackDomain>('All');
  const [levelFilter, setLevelFilter] = useState<'All' | Level>('All');
  const [query, setQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState<number>(9);

  const projectCoursesCount = useMemo(
    () => learnTopics.filter((t) => Boolean(t.isProjectCourse)).length,
    [learnTopics],
  );

  const domainCounts = useMemo(() => {
    const counts = new Map<TrackDomain, number>();
    for (const d of TRACK_DOMAINS) counts.set(d, 0);
    for (const t of learnTopics) counts.set(t.domain, (counts.get(t.domain) ?? 0) + 1);
    return counts;
  }, [learnTopics]);

  const filteredTopics = useMemo(() => {
    const q = query.trim().toLowerCase();
    const matched = learnTopics.filter((t) => {
      if (projectsOnly && !t.isProjectCourse) return false;
      if (domainFilter !== 'All' && t.domain !== domainFilter) return false;
      if (levelFilter !== 'All' && t.level !== levelFilter) return false;
      if (!q) return true;
      return (
        t.title.toLowerCase().includes(q) ||
        t.blurb.toLowerCase().includes(q) ||
        t.domain.toLowerCase().includes(q) ||
        t.lessons.some((l) => l.title.toLowerCase().includes(q))
      );
    });
    return sortTopicsByUsage(matched, usage);
  }, [learnTopics, projectsOnly, domainFilter, levelFilter, query, usage]);

  const isFiltering = projectsOnly || domainFilter !== 'All' || levelFilter !== 'All' || query.trim() !== '';

  const displayedTopics = useMemo(() => {
    // Show all matches when actively filtering or searching; paginate initial unfiltered view at 9
    return isFiltering ? filteredTopics : filteredTopics.slice(0, visibleCount);
  }, [filteredTopics, visibleCount, isFiltering]);

  const hasMoreTracks = !isFiltering && visibleCount < filteredTopics.length;
  const remainingTracks = Math.max(0, filteredTopics.length - displayedTopics.length);

  const totalEpisodes = useMemo(
    () => learnTopics.reduce((sum, t) => sum + lessonCount(t), 0),
    [learnTopics],
  );

  return (
    <div className="space-y-12 py-8 sm:py-10">
      {/* Futuristic 3D Header Stage */}
      <ThreeBannerStage
        variant="learn"
        eyebrow={`${learnTopics.length} Complete Tracks · ${totalEpisodes} Lessons`}
        title="Complete Engineering Courses. Basics to Production."
        subtitle="Every technology track takes you from Basic foundations to Intermediate architecture and Advanced production — pairing matched topic videos with Basic-to-Hard practice problems inside every lesson."
      />

      {/* COURSES TAB STUDIO MODE BAR: COURSES vs PROJECT COURSES vs EXPLORE 20,000 PROJECTS */}
      <section className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-slate-200/80 bg-white/95 p-3 shadow-xs backdrop-blur sm:px-5">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setProjectsOnly(false);
              setSearchParams({}, { replace: true });
            }}
            className={`rounded-full px-4 py-2 text-xs font-semibold transition sm:text-sm ${
              !exploreProjectsView && !projectsOnly
                ? 'bg-apple-text text-white shadow-xs'
                : 'bg-slate-100 text-apple-gray hover:text-apple-text'
            }`}
          >
            All Courses ({learnTopics.length})
          </button>
          <button
            type="button"
            onClick={() => {
              setProjectsOnly(true);
              setSearchParams({ projects: '1' }, { replace: true });
            }}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition sm:text-sm ${
              !exploreProjectsView && projectsOnly
                ? 'bg-[#5b21b6] text-white shadow-xs'
                : 'bg-[#ede9fe] text-[#5b21b6] hover:bg-[#ddd6fe]'
            }`}
          >
            <FolderGit2 className="h-3.5 w-3.5" /> Project Courses ({projectCoursesCount})
          </button>
          <button
            type="button"
            onClick={() => {
              setProjectsOnly(false);
              setSearchParams({ view: 'projects' }, { replace: true });
            }}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition sm:text-sm ${
              exploreProjectsView
                ? 'bg-apple-blue text-white shadow-xs'
                : 'bg-[#e8f1fd] text-apple-blue hover:bg-[#dbeafe]'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" /> Explore 20,000 Projects
          </button>
        </div>

        <span className="text-xs font-medium text-apple-gray">
          {exploreProjectsView
            ? 'Click any project card to open its interactive solve page with knowledge content & GitHub share'
            : 'Switch tabs anytime to browse guided tracks or 20,000 buildable projects'}
        </span>
      </section>

      {exploreProjectsView ? (
        <ProjectIdeasExplorer embedded />
      ) : (
        <>
      {/* Why this solves the random-video problem */}
      <section className="grid gap-4 md:grid-cols-3">
        {flowSteps.map((s, i) => (
          <Reveal key={s.title} delay={i * 0.08} y={16}>
            <Tilt3DCard className="h-full rounded-2xl">
              <div className="cyber-glass holo-card h-full rounded-2xl p-5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-apple-blue/10 text-apple-blue">
                  <s.icon className="h-5 w-5" />
                </div>
                <h2 className="mt-3 text-base font-semibold">{s.title}</h2>
                <p className="mt-1.5 text-xs leading-relaxed text-apple-gray sm:text-sm">{s.text}</p>
              </div>
            </Tilt3DCard>
          </Reveal>
        ))}
      </section>

      {/* Filters + Course Cards Grid */}
      <section className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-apple-blue">
              All {learnTopics.length} Technologies · Basic to Advanced
            </p>
            <h2 className="mt-1 text-2xl font-semibold sm:text-3xl">Choose a Course Track</h2>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-apple-gray">
            {hasCustomOrder && (
              <button
                type="button"
                onClick={resetCourseUsage}
                className="inline-flex items-center gap-1.5 rounded-full border border-apple-blue/25 bg-[#f0f7ff] px-3 py-1 text-xs font-semibold text-apple-blue transition hover:bg-[#e1effe]"
              >
                <RotateCcw className="h-3 w-3" /> Personalized by your activity · Reset order
              </button>
            )}
            <p className="flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-[#248a3d]" />
              Progress syncs automatically across sessions
            </p>
          </div>
        </div>

        {/* Domain pills, Level pills & Search */}
        <div className="flex flex-col gap-3 rounded-3xl border border-slate-200/80 bg-white/95 p-4 shadow-xs backdrop-blur sm:p-5">
          <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:pb-0">
            <button
              type="button"
              onClick={() => {
                setProjectsOnly(false);
                setDomainFilter('All');
                setSearchParams({}, { replace: true });
              }}
              className={`shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                !projectsOnly && domainFilter === 'All'
                  ? 'bg-apple-text text-white shadow-sm'
                  : 'bg-apple-bg text-apple-gray hover:text-apple-text'
              }`}
            >
              All Domains ({learnTopics.length})
            </button>
            <button
              type="button"
              onClick={() => {
                const next = !projectsOnly;
                setProjectsOnly(next);
                setSearchParams(next ? { projects: '1' } : {}, { replace: true });
              }}
              className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                projectsOnly
                  ? 'bg-[#5b21b6] text-white shadow-sm'
                  : 'bg-[#ede9fe] text-[#5b21b6] hover:bg-[#ddd6fe]'
              }`}
            >
              <FolderGit2 className="h-3.5 w-3.5" /> Project Courses ({projectCoursesCount})
            </button>
            {TRACK_DOMAINS.map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDomainFilter(d)}
                className={`shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  domainFilter === d
                    ? 'bg-apple-blue text-white shadow-sm'
                    : 'bg-apple-bg text-apple-gray hover:text-apple-text'
                }`}
              >
                {d} ({domainCounts.get(d) ?? 0})
              </button>
            ))}
            <Link
              to="/projects"
              className="ml-auto inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-apple-blue/25 bg-[#f0f7ff] px-3.5 py-1.5 text-xs font-bold text-apple-blue hover:bg-[#dbeafe]"
            >
              20,000 Mapped Projects →
            </Link>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-black/[0.05] pt-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {(['All', 'Beginner', 'Intermediate', 'Advanced'] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setLevelFilter(lvl)}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                    levelFilter === lvl
                      ? 'bg-apple-text text-white'
                      : 'bg-apple-bg/70 text-apple-gray hover:text-apple-text'
                  }`}
                >
                  {lvl === 'All' ? 'All Levels' : lvl}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-apple-gray" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search tracks or lesson topics..."
                className="w-full rounded-full border border-black/[0.08] bg-apple-bg/60 py-1.5 pl-8 pr-4 text-xs text-apple-text outline-none transition focus:border-apple-blue focus:bg-white"
              />
            </div>
          </div>
        </div>

        {filteredTopics.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-apple-line bg-white p-12 text-center">
            <p className="text-base font-semibold text-apple-text">No tracks match that filter.</p>
            <button
              type="button"
              onClick={() => {
                setProjectsOnly(false);
                setDomainFilter('All');
                setLevelFilter('All');
                setQuery('');
                setSearchParams({}, { replace: true });
              }}
              className="btn btn-primary mt-4 text-xs"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="space-y-8">
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {displayedTopics.map((topic, idx) => {
                const total = lessonCount(topic);
                const completed = topic.lessons.filter((l) => p.lessons.includes(lessonKey(topic.slug, l.id))).length;
                const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
                const previewLessons = topic.lessons.slice(0, 3);
                const remaining = Math.max(0, total - previewLessons.length);
                const projectCount = topic.lessons.filter((l) => Boolean(l.project)).length;
                const activeScore = usage[topic.slug]?.score ?? 0;

                return (
                  <Reveal key={topic.slug} delay={(idx % 3) * 0.04} y={16}>
                    <Tilt3DCard className="h-full rounded-3xl">
                      <div className="holo-card group flex h-full flex-col justify-between rounded-3xl border border-apple-line/80 bg-white/95 p-5 shadow-sm sm:p-6">
                      <div>
                        {/* Animated Course Logo Scene Header */}
                        <CourseTileScene
                          slug={topic.slug}
                          rightSlot={
                            <>
                              {activeScore > 0 && idx === 0 && (
                                <span className="rounded-full bg-apple-blue px-2.5 py-0.5 text-[10px] font-bold text-white shadow-xs">
                                  Most Used #1
                                </span>
                              )}
                              {activeScore > 0 && idx > 0 && idx < 3 && (
                                <span className="rounded-full bg-[#e8f1fd] px-2.5 py-0.5 text-[10px] font-semibold text-apple-blue">
                                  Top Pick
                                </span>
                              )}
                              <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${levelStyle[topic.level]}`}>
                                {topic.level}
                              </span>
                            </>
                          }
                        />

                        {/* Meta pills row */}
                        <div className="mt-3 flex flex-wrap items-center gap-1.5 text-[11px] font-semibold text-apple-gray">
                          <span className="rounded-full bg-apple-bg px-2.5 py-0.5 text-apple-text">
                            {topic.domain}
                          </span>
                          <span className="px-1">{total} Lessons</span>
                          {projectCount > 0 && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#ede9fe] px-2.5 py-0.5 text-[#5b21b6]">
                              <FolderGit2 className="h-3 w-3" /> {projectCount} Projects
                            </span>
                          )}
                        </div>

                        {/* Title & description */}
                        <Link
                          to={`/learn/${topic.slug}`}
                          onClick={() => recordCourseUsage(topic.slug, 1)}
                          className="mt-2.5 block"
                        >
                          <h3 className="line-clamp-2 text-lg font-semibold tracking-tight transition-colors group-hover:text-apple-blue sm:text-xl">
                            {topic.title}
                          </h3>
                          <p className="mt-1.5 line-clamp-2 min-h-[2.5rem] text-sm text-apple-gray">{topic.blurb}</p>
                        </Link>

                        {/* Progress bar */}
                        <div className="mt-4">
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-apple-gray">Course progress</span>
                            <span className="font-semibold">
                              {completed} / {total} ({pct}%)
                            </span>
                          </div>
                          <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-apple-bg">
                            <div
                              className="h-full rounded-full bg-apple-blue transition-all duration-500"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>

                        {/* Uniform 3-lesson preview across every course card */}
                        <div className="mt-5 space-y-2 border-t border-apple-line/60 pt-4">
                          <p className="text-xs font-semibold uppercase tracking-wider text-apple-gray">
                            Syllabus Preview (Basic → Advanced)
                          </p>
                          <ul className="space-y-1.5">
                            {previewLessons.map((lesson) => {
                              const isDone = p.lessons.includes(lessonKey(topic.slug, lesson.id));
                              return (
                                <li key={lesson.id}>
                                  <Link
                                    to={`/learn/${topic.slug}/${lesson.id}`}
                                    onClick={() => recordCourseUsage(topic.slug, 1)}
                                    className="flex items-center justify-between gap-3 rounded-xl bg-apple-bg/70 px-3.5 py-2 text-xs transition hover:bg-apple-bg"
                                  >
                                    <span className="flex min-w-0 items-center gap-2 font-medium text-apple-text">
                                      {isDone ? (
                                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#248a3d]" />
                                      ) : (
                                        <PlayCircle className="h-3.5 w-3.5 shrink-0 text-apple-blue" />
                                      )}
                                      <span className="truncate">
                                        <strong className="font-semibold">L{lesson.number}:</strong> {lesson.title}
                                      </span>
                                    </span>
                                    <span className="shrink-0 text-[11px] text-apple-gray">{lesson.duration}</span>
                                  </Link>
                                </li>
                              );
                            })}
                          </ul>
                          <Link
                            to={`/learn/${topic.slug}`}
                            onClick={() => recordCourseUsage(topic.slug, 1)}
                            className="block truncate pl-1 pt-0.5 text-xs font-semibold text-apple-blue hover:underline"
                          >
                            {remaining > 0
                              ? `+ ${remaining} more episodes through Advanced →`
                              : 'Open full course syllabus →'}
                          </Link>
                        </div>
                      </div>

                      {/* Action button */}
                      <div className="mt-6 pt-2">
                        <Link
                          to={`/learn/${topic.slug}`}
                          onClick={() => recordCourseUsage(topic.slug, 1)}
                          className="btn btn-primary w-full justify-between !px-5 !py-3 text-sm"
                        >
                          <span className="truncate">
                            {completed > 0 ? `Continue ${topic.title}` : 'Open Track Syllabus'}
                          </span>
                          <ArrowRight className="h-4 w-4 shrink-0" />
                        </Link>
                      </div>
                    </div>
                    </Tilt3DCard>
                  </Reveal>
                );
              })}
            </div>

            {/* Continue Path Expand / Collapse Bar */}
            {(hasMoreTracks || visibleCount > 9) && (
              <div className="flex flex-col items-center justify-between gap-4 rounded-3xl border border-black/[0.06] bg-apple-bg p-6 text-center sm:flex-row sm:text-left">
                <div>
                  <p className="text-sm font-semibold text-apple-text">
                    Showing {displayedTopics.length} of {filteredTopics.length} structured courses
                  </p>
                  <p className="mt-0.5 text-xs text-apple-gray">
                    {hasMoreTracks
                      ? `${remainingTracks} more tracks across Data Engineering, AI & LLMs, Analytics, Cloud & Backend.`
                      : 'All matching tracks expanded.'}
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-2.5">
                  {hasMoreTracks && (
                    <>
                      <button
                        type="button"
                        onClick={() => setVisibleCount((c) => c + 9)}
                        className="btn btn-primary !px-5 !py-2.5 text-xs sm:text-sm"
                      >
                        Continue Path (+{Math.min(9, remainingTracks)} Tracks) <ArrowRight className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setVisibleCount(filteredTopics.length)}
                        className="btn btn-ghost !bg-white !px-4 !py-2.5 text-xs sm:text-sm"
                      >
                        Expand All ({filteredTopics.length})
                      </button>
                    </>
                  )}
                  {!hasMoreTracks && filteredTopics.length > 9 && (
                    <button
                      type="button"
                      onClick={() => setVisibleCount(9)}
                      className="btn btn-ghost !bg-white !px-5 !py-2.5 text-xs sm:text-sm"
                    >
                      Show Top 9 Tracks Only
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </section>
        </>
      )}
    </div>
  );
}
