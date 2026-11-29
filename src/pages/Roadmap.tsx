import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowDown,
  ArrowRight,
  CheckCircle2,
  Circle,
  Clock,
  Code2,
  Compass,
  FileJson,
  GitBranch,
  Layers,
  PlayCircle,
  Search,
  Sparkles,
} from 'lucide-react';
import roadmapsData from '../data/roadmaps.json';
import { Words, ease } from '../components/motion';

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
const ROADMAP_STORAGE_KEY = 'tj:roadmap-done-nodes';

function loadDoneNodes(): string[] {
  try {
    return JSON.parse(localStorage.getItem(ROADMAP_STORAGE_KEY) || '[]');
  } catch {
    return [];
  }
}

const typeBadge: Record<string, { label: string; cls: string; dot: string }> = {
  core: {
    label: 'Core Foundation',
    cls: 'bg-[#e8f1fd] text-apple-blue',
    dot: 'bg-apple-blue',
  },
  advanced: {
    label: 'Advanced / Production',
    cls: 'bg-[#f3e8ff] text-[#7b61ff]',
    dot: 'bg-[#7b61ff]',
  },
  project: {
    label: 'Milestone / Capstone',
    cls: 'bg-[#e8f5e9] text-[#248a3d]',
    dot: 'bg-[#248a3d]',
  },
};

export default function Roadmap() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [doneNodes, setDoneNodes] = useState<string[]>(loadDoneNodes);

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

  const roadmap =
    masterclassRoadmaps.find((r) => r.id === id) ??
    filteredRoadmaps[0] ??
    masterclassRoadmaps[0];

  const toggleNode = (nodeId: string) => {
    setDoneNodes((prev) => {
      const next = prev.includes(nodeId) ? prev.filter((x) => x !== nodeId) : [...prev, nodeId];
      localStorage.setItem(ROADMAP_STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  };

  const allBranchIds = roadmap.phases.flatMap((p) => p.branches.map((b) => b.id));
  const totalSkillsCount = roadmap.phases.reduce(
    (sum, p) => sum + p.branches.reduce((s, b) => s + b.topics.length, 0),
    0,
  );
  const completedInRoadmap = allBranchIds.filter((bId) => doneNodes.includes(bId)).length;
  const pct =
    allBranchIds.length > 0 ? Math.round((completedInRoadmap / allBranchIds.length) * 100) : 0;

  return (
    <div className="space-y-8 py-6 sm:py-10">
      {/* Top Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-apple-bg p-6 sm:p-9">
        <div className="pointer-events-none absolute -right-16 -top-16 h-72 w-72 rounded-full bg-apple-blue/10 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 left-1/3 h-64 w-64 rounded-full bg-[#7b61ff]/10 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-apple-blue shadow-sm">
              <GitBranch className="h-3.5 w-3.5" />
              {masterclassRoadmaps.length} Exclusive IT Career &amp; Technology Roadmaps
            </span>
            <h1 className="mt-4 text-4xl font-semibold leading-[1.06] tracking-tight sm:text-5xl">
              <Words text="Interactive IT Masterclass Roadmaps." />
            </h1>
            <p className="mt-3 text-base text-apple-gray sm:text-lg">
              Explore {masterclassRoadmaps.length} end-to-end engineering trees—from Data Engineering, Data Analytics, and Generative AI to Cloud, DevOps, Full-Stack, and System Design.
            </p>
          </div>

          {/* Search Input for Roadmaps */}
          <div className="w-full lg:w-80">
            <div className="flex items-center gap-2.5 rounded-2xl border border-black/[0.08] bg-white px-4 py-3 shadow-sm focus-within:border-apple-blue">
              <Search className="h-4 w-4 shrink-0 text-apple-gray" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={`Search ${masterclassRoadmaps.length} IT roadmaps...`}
                className="w-full bg-transparent text-sm text-apple-text outline-none placeholder:text-apple-gray"
              />
            </div>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="relative mt-6 flex flex-wrap gap-2">
          {categories.map((cat) => {
            const active = selectedCategory === cat;
            const count =
              cat === 'All'
                ? masterclassRoadmaps.length
                : masterclassRoadmaps.filter((r) => r.category === cat).length;
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                  active
                    ? 'bg-apple-text text-white shadow-sm'
                    : 'bg-white/80 text-apple-text hover:bg-white'
                }`}
              >
                {cat} <span className="ml-1 opacity-60">({count})</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Main Split Workspace: Left 30-Roadmap Directory Rail + Right Tree Blueprint */}
      <div className="grid gap-7 lg:grid-cols-[310px_1fr]">
        {/* Left Directory Rail */}
        <aside className="space-y-4">
          <div className="card p-3.5">
            <div className="flex items-center justify-between px-3 py-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-apple-gray">
                IT Roadmaps ({filteredRoadmaps.length})
              </p>
              <span className="text-[11px] font-semibold text-apple-blue">{selectedCategory}</span>
            </div>

            <div className="mt-1 max-h-[680px] space-y-1.5 overflow-y-auto pr-1">
              {filteredRoadmaps.map((item, idx) => {
                const active = item.id === roadmap.id;
                const itemBranchIds = item.phases.flatMap((p) => p.branches.map((b) => b.id));
                const itemDone = itemBranchIds.filter((bId) => doneNodes.includes(bId)).length;

                return (
                  <button
                    key={item.id}
                    onClick={() => navigate(`/roadmap/${item.id}`)}
                    className={`group flex w-full items-start justify-between gap-3 rounded-2xl p-3 text-left transition ${
                      active
                        ? 'bg-apple-text text-white shadow-md'
                        : 'bg-white/75 text-apple-text hover:bg-white hover:shadow-sm'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span
                          className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                            active
                              ? 'bg-apple-blue text-white'
                              : 'bg-apple-bg text-apple-gray'
                          }`}
                        >
                          {idx + 1}
                        </span>
                        <span
                          className={`truncate text-[10px] font-semibold uppercase tracking-wider ${
                            active ? 'text-[#2997ff]' : 'text-apple-gray'
                          }`}
                        >
                          {item.category}
                        </span>
                      </div>
                      <p className="mt-1 text-sm font-semibold leading-snug">{item.title}</p>
                    </div>

                    {itemDone > 0 && (
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          active ? 'bg-white/20 text-white' : 'bg-[#e8f5e9] text-[#248a3d]'
                        }`}
                      >
                        {itemDone}/{itemBranchIds.length}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

        {/* Right Tree Architecture Blueprint (No vertical line cutting through cards!) */}
        <AnimatePresence mode="wait">
          <motion.div
            key={roadmap.id}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.35, ease }}
            className="space-y-8"
          >
            {/* Active Roadmap Overview Header Card */}
            <div className="rounded-3xl border border-black/[0.08] bg-white p-6 shadow-sm sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-apple-blue/10 px-3.5 py-1 text-xs font-semibold text-apple-blue">
                    {roadmap.category}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-apple-bg px-3 py-1 text-xs font-medium text-apple-text">
                    <Clock className="h-3.5 w-3.5 text-apple-blue" />
                    {roadmap.duration}
                  </span>
                  <span className="rounded-full bg-apple-bg px-3 py-1 text-xs font-medium text-apple-gray">
                    {roadmap.level}
                  </span>
                </div>

                <Link
                  to={roadmap.courseUrl}
                  className="btn btn-primary !px-4 !py-2 text-xs"
                >
                  <PlayCircle className="h-4 w-4" />
                  Start Related Video Course
                </Link>
              </div>

              <h2 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
                {roadmap.title} Roadmap
              </h2>
              <p className="mt-2 max-w-3xl text-sm leading-relaxed text-apple-gray sm:text-base">
                {roadmap.subtitle}
              </p>

              {/* Stats & Progress Bar */}
              <div className="mt-6 grid gap-4 rounded-2xl bg-apple-bg p-4 sm:grid-cols-3">
                <div>
                  <p className="text-xs text-apple-gray">Structure</p>
                  <p className="mt-0.5 text-sm font-semibold text-apple-text">
                    {roadmap.phases.length} Phases · {allBranchIds.length} Tree Branches
                  </p>
                </div>
                <div>
                  <p className="text-xs text-apple-gray">Checkpoints Covered</p>
                  <p className="mt-0.5 text-sm font-semibold text-apple-text">
                    {totalSkillsCount} Practical Topics &amp; Tools
                  </p>
                </div>
                <div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-apple-gray">Your Mastery</span>
                    <span className="font-bold text-apple-blue">
                      {completedInRoadmap}/{allBranchIds.length} ({pct}%)
                    </span>
                  </div>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-white">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-apple-blue to-[#7b61ff] transition-all duration-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Phase-by-Phase Tree Diagram (Clean connectors ABOVE and BETWEEN phases, never behind cards!) */}
            <div className="space-y-6">
              {roadmap.phases.map((phase, phaseIdx) => {
                const phaseDoneCount = phase.branches.filter((b) => doneNodes.includes(b.id)).length;
                const allPhaseDone = phaseDoneCount === phase.branches.length;
                const isThreeCol = phase.branches.length >= 3;

                return (
                  <div key={phase.id}>
                    {/* Phase Container */}
                    <div className="rounded-3xl border border-black/[0.07] bg-white p-6 shadow-sm sm:p-8">
                      {/* Phase Root Header */}
                      <div className="flex flex-col items-center text-center">
                        <div
                          className={`inline-flex items-center gap-2.5 rounded-2xl border px-4 py-2 text-xs font-bold uppercase tracking-wider shadow-sm ${
                            allPhaseDone
                              ? 'border-[#248a3d]/30 bg-[#e8f5e9] text-[#248a3d]'
                              : 'border-apple-blue/25 bg-apple-bg text-apple-text'
                          }`}
                        >
                          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-apple-blue text-[11px] text-white">
                            {phaseIdx + 1}
                          </span>
                          <span>
                            {phase.step} · {phase.title}
                          </span>
                          <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-apple-gray">
                            {phaseDoneCount}/{phase.branches.length}
                          </span>
                        </div>
                        <p className="mt-2 text-xs text-apple-gray sm:text-sm">{phase.subtitle}</p>
                      </div>

                      {/* Clean Tree Manifold Connector (Sits strictly in the gap between the Phase Root and the Branch Cards!) */}
                      <div className="pointer-events-none mx-auto hidden h-9 max-w-4xl md:block">
                        {isThreeCol ? (
                          <svg viewBox="0 0 900 36" className="h-full w-full" fill="none">
                            {/* Stem down from phase root */}
                            <path d="M450 0 V18" stroke="#0071e3" strokeWidth="2" />
                            {/* Horizontal distribution bar */}
                            <path d="M150 18 H750" stroke="#0071e3" strokeWidth="2" />
                            {/* Three vertical drops to left, center, and right branch cards */}
                            <path d="M150 18 V34" stroke="#0071e3" strokeWidth="2" />
                            <path d="M450 18 V34" stroke="#0071e3" strokeWidth="2" />
                            <path d="M750 18 V34" stroke="#0071e3" strokeWidth="2" />
                            <circle cx="150" cy="34" r="3" fill="#0071e3" />
                            <circle cx="450" cy="34" r="3" fill="#0071e3" />
                            <circle cx="750" cy="34" r="3" fill="#0071e3" />
                          </svg>
                        ) : (
                          <svg viewBox="0 0 900 36" className="h-full w-full" fill="none">
                            {/* Stem down from phase root */}
                            <path d="M450 0 V18" stroke="#0071e3" strokeWidth="2" />
                            {/* Horizontal distribution bar to 2 branch cards */}
                            <path d="M225 18 H675" stroke="#0071e3" strokeWidth="2" />
                            <path d="M225 18 V34" stroke="#0071e3" strokeWidth="2" />
                            <path d="M675 18 V34" stroke="#0071e3" strokeWidth="2" />
                            <circle cx="225" cy="34" r="3" fill="#0071e3" />
                            <circle cx="675" cy="34" r="3" fill="#0071e3" />
                          </svg>
                        )}
                      </div>

                      {/* Branch Cards Grid */}
                      <div
                        className={`mt-5 grid gap-5 md:mt-0 ${
                          isThreeCol ? 'md:grid-cols-3' : 'md:grid-cols-2'
                        }`}
                      >
                        {phase.branches.map((branch) => {
                          const isDone = doneNodes.includes(branch.id);
                          const badge = typeBadge[branch.type || 'core'] ?? typeBadge.core;

                          return (
                            <motion.div
                              key={branch.id}
                              whileHover={{ y: -3 }}
                              transition={{ type: 'spring', stiffness: 300, damping: 24 }}
                              className={`flex flex-col justify-between rounded-2xl border p-5 transition-all ${
                                isDone
                                  ? 'border-[#248a3d]/40 bg-[#f6fbf7]'
                                  : 'border-black/[0.08] bg-apple-bg/50 hover:border-apple-blue/40 hover:bg-white hover:shadow-md'
                              }`}
                            >
                              <div>
                                {/* Branch Top Row */}
                                <div className="flex items-center justify-between gap-2">
                                  <span
                                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${badge.cls}`}
                                  >
                                    {badge.label}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => toggleNode(branch.id)}
                                    className="inline-flex items-center gap-1 text-xs font-medium text-apple-gray transition hover:text-[#248a3d]"
                                  >
                                    {isDone ? (
                                      <CheckCircle2 className="h-4 w-4 text-[#248a3d]" />
                                    ) : (
                                      <Circle className="h-4 w-4" />
                                    )}
                                    <span>{isDone ? 'Done' : 'Check'}</span>
                                  </button>
                                </div>

                                <h3 className="mt-3 text-base font-semibold text-apple-text">
                                  {branch.title}
                                </h3>
                                <p className="mt-1 text-xs leading-relaxed text-apple-gray">
                                  {branch.description}
                                </p>

                                {/* Sub-skill Leaf Nodes with Clean Left Tree Connector */}
                                <ul className="mt-4 space-y-2 border-l-2 border-apple-blue/25 pl-3">
                                  {branch.topics.map((topic) => (
                                    <li
                                      key={topic}
                                      className="relative flex items-start gap-2 text-xs font-medium text-apple-text"
                                    >
                                      <span
                                        className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${badge.dot}`}
                                      />
                                      <span>{topic}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>

                              {branch.lessonUrl && (
                                <div className="mt-5 border-t border-black/[0.06] pt-3">
                                  <Link
                                    to={branch.lessonUrl}
                                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-apple-blue hover:underline"
                                  >
                                    <PlayCircle className="h-3.5 w-3.5" />
                                    <span>Open Lessons &amp; Practice</span>
                                    <ArrowRight className="h-3 w-3" />
                                  </Link>
                                </div>
                              )}
                            </motion.div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Clean Inter-Phase Connector Pill (Strictly between phases, never behind cards!) */}
                    {phaseIdx < roadmap.phases.length - 1 && (
                      <div className="flex flex-col items-center py-2">
                        <div className="h-4 w-[2px] bg-apple-blue/35" />
                        <div className="inline-flex items-center gap-1.5 rounded-full border border-apple-blue/25 bg-apple-bg px-3.5 py-1 text-[11px] font-semibold text-apple-blue">
                          <ArrowDown className="h-3 w-3" />
                          <span>
                            Next: {roadmap.phases[phaseIdx + 1].step} ·{' '}
                            {roadmap.phases[phaseIdx + 1].title}
                          </span>
                        </div>
                        <div className="h-4 w-[2px] bg-apple-blue/35" />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* JSON Backend Source Footer */}
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-apple-bg px-6 py-4 text-xs text-apple-gray">
              <div className="flex items-center gap-2.5">
                <FileJson className="h-4 w-4 shrink-0 text-apple-blue" />
                <span>
                  Powered by{' '}
                  <code className="rounded bg-white px-2 py-0.5 font-mono text-apple-text">
                    src/data/roadmaps.json
                  </code>{' '}
                  ({masterclassRoadmaps.length} complete IT career &amp; technology roadmaps).
                </span>
              </div>
              <div className="flex items-center gap-4">
                <Link to="/learn" className="inline-flex items-center gap-1 font-semibold text-apple-blue hover:underline">
                  <Layers className="h-3.5 w-3.5" /> Video Courses
                </Link>
                <Link to="/practice" className="inline-flex items-center gap-1 font-semibold text-apple-blue hover:underline">
                  <Code2 className="h-3.5 w-3.5" /> Practice IDE
                </Link>
                <Link to="/trainings" className="inline-flex items-center gap-1 font-semibold text-apple-blue hover:underline">
                  <Compass className="h-3.5 w-3.5" /> Live Trainings
                </Link>
                <span className="inline-flex items-center gap-1 text-apple-text">
                  <Sparkles className="h-3.5 w-3.5 text-apple-blue" /> Tech Journal
                </span>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
