import { Suspense, lazy, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';

const ThreeHeroShowcase = lazy(() => import('../components/ThreeHeroShowcase'));
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  Compass,
  Layers,
  PlayCircle,
  RotateCcw,
  Search,
  Sparkles,
} from 'lucide-react';
import roadmapsData from '../data/roadmaps.json';
import { progress, useProgress } from '../lib/progress';
import { Reveal, Words, ease } from '../components/motion';
import { CourseTileScene } from '../components/TileVisualBanner';

export interface RoadmapBranch {
  id: string;
  title: string;
  type?: 'core' | 'advanced' | 'project' | string;
  description: string;
  topics: string[];
  lessonUrl?: string;
}

export interface RoadmapPhase {
  id: string;
  step: string;
  title: string;
  subtitle: string;
  branches: RoadmapBranch[];
}

export interface MasterclassRoadmap {
  id: string;
  title: string;
  category: string;
  badge: string;
  duration: string;
  level: string;
  subtitle: string;
  courseUrl: string;
  phases: RoadmapPhase[];
}

const masterclassRoadmaps = roadmapsData as MasterclassRoadmap[];

const typeStyle: Record<
  string,
  { label: string; pill: string; accent: string; checkBg: string }
> = {
  core: {
    label: 'Core Foundation',
    pill: 'bg-[#e8f1fd] text-apple-blue',
    accent: 'from-apple-blue to-[#409cff]',
    checkBg: 'border-apple-blue bg-apple-blue text-white',
  },
  advanced: {
    label: 'Advanced & Production',
    pill: 'bg-[#f3e8ff] text-[#7b61ff]',
    accent: 'from-[#7b61ff] to-[#a78bfa]',
    checkBg: 'border-[#7b61ff] bg-[#7b61ff] text-white',
  },
  project: {
    label: 'Capstone & Practice',
    pill: 'bg-[#e8f5e9] text-[#248a3d]',
    accent: 'from-[#248a3d] to-[#30d158]',
    checkBg: 'border-[#248a3d] bg-[#248a3d] text-white',
  },
};

const topicKey = (branchId: string, topicIdx: number) => `${branchId}::${topicIdx}`;

export default function Roadmap() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const { roadmapNodes: doneItems } = useProgress();

  const toggleTopic = (key: string) => {
    if (doneItems.includes(key)) {
      progress.updateRoadmapNodes([], [key]);
    } else {
      progress.updateRoadmapNodes([key], []);
    }
  };

  const toggleWholeBranch = (branch: RoadmapBranch) => {
    const keys = branch.topics.map((_, idx) => topicKey(branch.id, idx));
    const allChecked = keys.every((k) => doneItems.includes(k));
    if (allChecked) {
      progress.updateRoadmapNodes([], keys);
    } else {
      progress.updateRoadmapNodes(keys, []);
    }
  };

  const categories = useMemo(() => {
    const unique = Array.from(new Set(masterclassRoadmaps.map((r) => r.category)));
    return ['All', ...unique];
  }, []);

  const filteredRoadmaps = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return masterclassRoadmaps.filter((r) => {
      const catMatch = selectedCategory === 'All' || r.category === selectedCategory;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        r.title.toLowerCase().includes(q) ||
        r.badge.toLowerCase().includes(q) ||
        r.subtitle.toLowerCase().includes(q) ||
        r.category.toLowerCase().includes(q)
      );
    });
  }, [searchQuery, selectedCategory]);

  const resolvedId = id === 'rust-data-systems' ? 'rust' : id;
  const activeRoadmap = resolvedId ? masterclassRoadmaps.find((r) => r.id === resolvedId) : undefined;

  const getRoadmapStats = (rm: MasterclassRoadmap) => {
    const allKeys = rm.phases.flatMap((p) =>
      p.branches.flatMap((b) => b.topics.map((_, idx) => topicKey(b.id, idx))),
    );
    const doneCount = allKeys.filter((k) => doneItems.includes(k)).length;
    const total = allKeys.length;
    const pct = total > 0 ? Math.round((doneCount / total) * 100) : 0;
    return { doneCount, total, pct, allKeys };
  };

  /* ============================================================================
     VIEW 1: ROADMAP CATALOG HUB (/roadmap)
     Clean Apple-style Bento Grid of all Career & Skill Roadmaps
     ============================================================================ */
  if (!activeRoadmap) {
    return (
      <div className="space-y-12 py-6 sm:py-10">
        {/* Hero Header */}
        <section className="holo-dark-panel relative overflow-hidden rounded-[2.25rem] border border-white/10 px-6 py-12 text-center text-white sm:px-12 sm:py-16">
          <div className="pointer-events-none absolute -right-12 -top-10 hidden h-72 w-72 opacity-65 lg:block">
            <Suspense fallback={null}>
              <ThreeHeroShowcase variant="roadmap" />
            </Suspense>
          </div>
          <div className="pointer-events-none absolute -bottom-20 -left-20 h-72 w-72 rounded-full bg-[#30d158]/15 blur-3xl" />

          <div className="relative mx-auto max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-xs font-semibold text-[#56ccf2] backdrop-blur">
              <Compass className="h-3.5 w-3.5" />
              Structured Career &amp; Skill Paths
            </span>

            <h1 className="mt-5 text-4xl font-semibold leading-[1.06] tracking-tight text-white sm:text-6xl">
              <Words text="Choose your learning roadmap." wordClassName="text-white" />
            </h1>

            <p className="mx-auto mt-4 max-w-2xl text-base text-white/75 sm:text-lg">
              Clear, step-by-step mastery paths for Data Engineering, Python, Analytics, Generative AI, Cloud, DevOps, and Software Engineering.
            </p>

            {/* Centered Spotlight Search */}
            <div className="mx-auto mt-8 max-w-xl">
              <div className="flex items-center gap-3 rounded-2xl border border-black/[0.08] bg-white px-5 py-3.5 shadow-sm transition focus-within:border-apple-blue focus-within:shadow-md">
                <Search className="h-4 w-4 shrink-0 text-apple-gray" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search roadmaps (e.g., Data Engineering, Python, Gen AI, AWS, SQL)..."
                  className="w-full bg-transparent text-sm text-apple-text outline-none placeholder:text-apple-gray"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="text-xs font-medium text-apple-gray hover:text-apple-text"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>

            {/* Category Filter Pills */}
            <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
              {categories.map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className="relative rounded-full px-4 py-2 text-xs font-semibold transition"
                  >
                    {active && (
                      <motion.span
                        layoutId="roadmap-catalog-cat"
                        className="absolute inset-0 rounded-full bg-apple-blue shadow-sm"
                        transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                      />
                    )}
                    <span
                      className={`relative z-10 ${
                        active ? 'text-white' : 'text-white/80 hover:text-white'
                      }`}
                    >
                      {cat}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Bento Grid of Roadmaps */}
        <section>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredRoadmaps.map((item, idx) => {
              const stats = getRoadmapStats(item);
              return (
                <Reveal key={item.id} delay={(idx % 3) * 0.05} y={20}>
                  <motion.div
                    whileHover={{ y: -5 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 24 }}
                    className="h-full"
                  >
                    <Link
                      to={`/roadmap/${item.id}`}
                      className="holo-card group flex h-full flex-col justify-between rounded-3xl border border-black/[0.07] bg-white/95 p-6 shadow-sm sm:p-7"
                    >
                      <div>
                        {/* Animated Roadmap Logo Scene Header */}
                        <CourseTileScene
                          slug={item.id}
                          rightSlot={
                            <span className="inline-flex items-center gap-1 rounded-full bg-white/85 px-2.5 py-0.5 text-[11px] font-medium text-apple-text shadow-2xs">
                              <Clock className="h-3 w-3 text-apple-blue" />
                              {item.duration}
                            </span>
                          }
                        />
                        <div className="mt-3">
                          <span className="rounded-full bg-apple-blue/10 px-2.5 py-0.5 text-[11px] font-semibold text-apple-blue">
                            {item.category}
                          </span>
                        </div>

                        {/* Title & Subtitle */}
                        <h2 className="mt-4 text-xl font-semibold tracking-tight text-apple-text transition-colors group-hover:text-apple-blue sm:text-2xl">
                          {item.title}
                        </h2>
                        <p className="mt-1.5 line-clamp-2 text-sm text-apple-gray">
                          {item.subtitle}
                        </p>

                        {/* Compact Phase Milestones Preview */}
                        <div className="mt-5 space-y-1.5 border-t border-apple-line/60 pt-4">
                          {item.phases.map((ph, pIndex) => (
                            <div
                              key={ph.id}
                              className="flex items-center gap-2.5 text-xs text-apple-gray"
                            >
                              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-apple-bg text-[10px] font-bold text-apple-text">
                                {pIndex + 1}
                              </span>
                              <span className="truncate font-medium text-apple-text">
                                {ph.title}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Card Footer */}
                      <div className="mt-6 pt-3">
                        <div className="mb-2 flex items-center justify-between text-xs">
                          <span className="text-apple-gray">{stats.total} checkpoints</span>
                          <span className="font-semibold text-apple-text">{stats.pct}%</span>
                        </div>
                        <div className="h-1.5 overflow-hidden rounded-full bg-apple-bg">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-apple-blue to-[#7b61ff] transition-all duration-500"
                            style={{ width: `${stats.pct}%` }}
                          />
                        </div>

                        <div className="mt-4 flex items-center justify-between rounded-2xl bg-apple-bg px-4 py-2.5 text-xs font-semibold text-apple-text transition group-hover:bg-apple-blue group-hover:text-white">
                          <span>Open Interactive Roadmap</span>
                          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                        </div>
                      </div>
                    </Link>
                  </motion.div>
                </Reveal>
              );
            })}
          </div>
        </section>
      </div>
    );
  }

  /* ============================================================================
     VIEW 2: DEDICATED INTERACTIVE ROADMAP JOURNEY (/roadmap/:id)
     Clean Left-Timeline Stepper + Interactive Topic Checklists (Zero messy lines)
     ============================================================================ */
  const stats = getRoadmapStats(activeRoadmap);
  const relatedRoadmaps = masterclassRoadmaps.filter(
    (r) => r.category === activeRoadmap.category && r.id !== activeRoadmap.id,
  );

  const resetCurrentRoadmap = () => {
    progress.updateRoadmapNodes([], stats.allKeys);
  };

  return (
    <div className="space-y-10 py-6 sm:py-10">
      {/* Top Breadcrumb & Quick Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          onClick={() => navigate('/roadmap')}
          className="inline-flex items-center gap-2 rounded-full border border-black/[0.08] bg-white px-4 py-2 text-xs font-semibold text-apple-text shadow-sm transition hover:bg-apple-bg"
        >
          <ArrowLeft className="h-4 w-4" />
          All Roadmaps
        </button>

        <div className="flex flex-wrap items-center gap-2">
          {relatedRoadmaps.slice(0, 4).map((rel) => (
            <Link
              key={rel.id}
              to={`/roadmap/${rel.id}`}
              className="rounded-full bg-apple-bg px-3.5 py-1.5 text-xs font-medium text-apple-gray transition hover:bg-[#ececf0] hover:text-apple-text"
            >
              {rel.title}
            </Link>
          ))}
        </div>
      </div>

      {/* Roadmap Hero Banner */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeRoadmap.id}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.35, ease }}
          className="space-y-10"
        >
          <section className="relative overflow-hidden rounded-3xl bg-[#141417] p-5 text-white shadow-xl sm:rounded-[2.25rem] sm:p-10">
            <div className="pointer-events-none absolute -right-20 -top-20 h-80 w-80 rounded-full bg-apple-blue/25 blur-3xl" />
            <div className="pointer-events-none absolute bottom-0 left-1/4 h-64 w-64 rounded-full bg-[#7b61ff]/20 blur-3xl" />

            <div className="relative grid items-center gap-8 lg:grid-cols-12">
              <div className="min-w-0 lg:col-span-8">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1 text-xs font-semibold text-[#2997ff]">
                    <Sparkles className="h-3.5 w-3.5" />
                    {activeRoadmap.category}
                  </span>
                  <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-white/80">
                    {activeRoadmap.duration}
                  </span>
                  <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-white/80">
                    {activeRoadmap.level}
                  </span>
                </div>

                <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-5xl">
                  {activeRoadmap.title}
                </h1>
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/70 sm:text-base">
                  {activeRoadmap.subtitle}
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <Link to={activeRoadmap.courseUrl} className="btn btn-primary !py-2.5 text-xs sm:text-sm">
                    <PlayCircle className="h-4 w-4" />
                    Start Video Course &amp; Practice
                  </Link>
                  {stats.doneCount > 0 && (
                    <button
                      onClick={resetCurrentRoadmap}
                      className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-4 py-2.5 text-xs font-semibold text-white/80 transition hover:bg-white/10 hover:text-white"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Reset Checkmarks
                    </button>
                  )}
                </div>
              </div>

              {/* Mastery Progress Card */}
              <div className="min-w-0 rounded-3xl border border-white/10 bg-white/[0.06] p-5 backdrop-blur sm:p-6 lg:col-span-4">
                <div className="flex items-baseline justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-white/60">
                    Your Progress
                  </span>
                  <span className="text-3xl font-bold text-white">{stats.pct}%</span>
                </div>

                <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#2997ff] via-[#7b61ff] to-[#30d158] transition-all duration-500"
                    style={{ width: `${stats.pct}%` }}
                  />
                </div>

                <p className="mt-3 text-xs text-white/70">
                  <strong className="font-semibold text-white">{stats.doneCount}</strong> of{' '}
                  <strong className="font-semibold text-white">{stats.total}</strong> skill checkpoints completed. Click any topic below to check it off as you learn.
                </p>
              </div>
            </div>

            {/* Horizontal Phase Milestone Bar */}
            <div className="relative mt-8 grid gap-3 border-t border-white/10 pt-6 sm:grid-cols-2 lg:grid-cols-4">
              {activeRoadmap.phases.map((ph, idx) => {
                const phKeys = ph.branches.flatMap((b) =>
                  b.topics.map((_, tIdx) => topicKey(b.id, tIdx)),
                );
                const phDone = phKeys.filter((k) => doneItems.includes(k)).length;
                const phPct = phKeys.length > 0 ? Math.round((phDone / phKeys.length) * 100) : 0;

                return (
                  <a
                    key={ph.id}
                    href={`#${ph.id}`}
                    className="group rounded-2xl border border-white/10 bg-white/[0.04] p-3.5 transition hover:border-white/25 hover:bg-white/[0.08]"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-[#2997ff]">STEP 0{idx + 1}</span>
                      <span className="text-white/60">{phPct}%</span>
                    </div>
                    <p className="mt-1 truncate text-sm font-semibold text-white group-hover:text-[#2997ff]">
                      {ph.title}
                    </p>
                  </a>
                );
              })}
            </div>
          </section>

          {/* Left-Aligned Timeline Journey (No line ever passes behind cards!) */}
          <section className="relative space-y-12 pl-0 md:pl-12">
            {/* Clean Left Margin Timeline Track (Strictly on the left margin, outside all cards) */}
            <div className="pointer-events-none absolute bottom-8 left-4 top-4 hidden w-[2px] bg-gradient-to-b from-apple-blue via-[#7b61ff] to-[#30d158] md:block" />

            {activeRoadmap.phases.map((phase, phaseIdx) => {
              const phaseTopicKeys = phase.branches.flatMap((b) =>
                b.topics.map((_, tIdx) => topicKey(b.id, tIdx)),
              );
              const phaseDoneCount = phaseTopicKeys.filter((k) => doneItems.includes(k)).length;
              const isPhaseComplete =
                phaseTopicKeys.length > 0 && phaseDoneCount === phaseTopicKeys.length;

              return (
                <div key={phase.id} id={phase.id} className="relative scroll-mt-24">
                  {/* Left Timeline Milestone Circle (Strictly in the left gutter) */}
                  <div
                    className={` absolute -left-12 top-1 hidden h-9 w-9 items-center justify-center rounded-full border-2 text-xs font-bold shadow-sm transition md:flex ${
                      isPhaseComplete
                        ? 'border-[#248a3d] bg-[#248a3d] text-white'
                        : 'border-apple-blue bg-white text-apple-blue'
                    }`}
                  >
                    {isPhaseComplete ? <Check className="h-4 w-4" /> : `0${phaseIdx + 1}`}
                  </div>

                  {/* Phase Section Card */}
                  <div className="rounded-[2rem] border border-black/[0.07] bg-apple-bg/50 p-6 sm:p-8">
                    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-apple-line/70 pb-5">
                      <div>
                        <div className="flex items-center gap-2.5">
                          <span className="rounded-full bg-apple-blue px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-white">
                            {phase.step}
                          </span>
                          <span className="text-xs font-medium text-apple-gray">
                            {phaseDoneCount} of {phaseTopicKeys.length} topics completed
                          </span>
                        </div>
                        <h2 className="mt-2 text-2xl font-semibold tracking-tight text-apple-text sm:text-3xl">
                          {phase.title}
                        </h2>
                        <p className="mt-1 text-sm text-apple-gray">{phase.subtitle}</p>
                      </div>

                      {isPhaseComplete && (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e8f5e9] px-3.5 py-1.5 text-xs font-semibold text-[#248a3d]">
                          <CheckCircle2 className="h-4 w-4" />
                          Stage Mastered
                        </span>
                      )}
                    </div>

                    {/* Skill Module Cards Grid */}
                    <div
                      className={`mt-6 grid gap-5 ${
                        phase.branches.length >= 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-2'
                      }`}
                    >
                      {phase.branches.map((branch) => {
                        const style = typeStyle[branch.type || 'core'] ?? typeStyle.core;
                        const branchKeys = branch.topics.map((_, idx) => topicKey(branch.id, idx));
                        const branchDone = branchKeys.filter((k) => doneItems.includes(k)).length;
                        const branchAllDone =
                          branchKeys.length > 0 && branchDone === branchKeys.length;

                        return (
                          <div
                            key={branch.id}
                            className={`flex flex-col justify-between overflow-hidden rounded-3xl border bg-white shadow-sm transition-all hover:shadow-md ${
                              branchAllDone ? 'border-[#248a3d]/40' : 'border-black/[0.07]'
                            }`}
                          >
                            <div>
                              {/* Top Accent Bar */}
                              <div className={`h-1.5 w-full bg-gradient-to-r ${style.accent}`} />

                              <div className="p-6">
                                {/* Module Header */}
                                <div className="flex items-center justify-between gap-2">
                                  <span
                                    className={`rounded-full px-3 py-0.5 text-[11px] font-semibold ${style.pill}`}
                                  >
                                    {style.label}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => toggleWholeBranch(branch)}
                                    className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                                      branchAllDone
                                        ? 'bg-[#e8f5e9] text-[#248a3d]'
                                        : 'bg-apple-bg text-apple-gray hover:text-apple-text'
                                    }`}
                                  >
                                    {branchAllDone ? '✓ Completed' : 'Check all'}
                                  </button>
                                </div>

                                <h3 className="mt-3 text-lg font-semibold text-apple-text">
                                  {branch.title}
                                </h3>
                                <p className="mt-1 text-xs leading-relaxed text-apple-gray">
                                  {branch.description}
                                </p>

                                {/* Interactive Clickable Topic Checklists */}
                                <div className="mt-5 space-y-2">
                                  {branch.topics.map((topic, tIdx) => {
                                    const k = topicKey(branch.id, tIdx);
                                    const checked = doneItems.includes(k);
                                    return (
                                      <button
                                        key={k}
                                        type="button"
                                        onClick={() => toggleTopic(k)}
                                        className={`flex w-full items-start gap-3 rounded-2xl border px-3.5 py-2.5 text-left text-xs transition ${
                                          checked
                                            ? 'border-[#248a3d]/30 bg-[#f6fbf7] text-apple-text'
                                            : 'border-black/[0.06] bg-apple-bg/50 text-apple-text hover:border-apple-blue/30 hover:bg-apple-bg'
                                        }`}
                                      >
                                        <span
                                          className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-md border transition ${
                                            checked
                                              ? 'border-[#248a3d] bg-[#248a3d] text-white'
                                              : 'border-black/20 bg-white'
                                          }`}
                                        >
                                          {checked && <Check className="h-3 w-3 stroke-[3]" />}
                                        </span>
                                        <span
                                          className={`flex-1 font-medium leading-snug ${
                                            checked ? 'line-through opacity-70' : ''
                                          }`}
                                        >
                                          {topic}
                                        </span>
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>
                            </div>

                            {/* Card Footer */}
                            <div className="flex items-center justify-between border-t border-black/[0.06] bg-apple-bg/40 px-6 py-3.5">
                              <span className="text-[11px] font-medium text-apple-gray">
                                {branchDone}/{branchKeys.length} topics
                              </span>
                              {branch.lessonUrl && (
                                <Link
                                  to={branch.lessonUrl}
                                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-apple-blue hover:underline"
                                >
                                  <PlayCircle className="h-3.5 w-3.5" />
                                  <span>Watch &amp; Practice</span>
                                  <ArrowRight className="h-3 w-3" />
                                </Link>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })}
          </section>

          {/* Bottom Explore More Roadmaps */}
          <section className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-apple-bg px-6 py-5">
            <div className="flex items-center gap-3">
              <Layers className="h-5 w-5 text-apple-blue" />
              <span className="text-sm font-semibold text-apple-text">
                Want to explore another career track?
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Link to="/roadmap" className="btn btn-dark !px-5 !py-2.5 text-xs">
                Browse All Roadmaps
              </Link>
              <Link to={activeRoadmap.courseUrl} className="btn btn-primary !px-5 !py-2.5 text-xs">
                Go to Video Lessons <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </section>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
