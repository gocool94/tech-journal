import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  Circle,
  Code2,
  FileCode2,
  GitBranch,
  PlayCircle,
  Sparkles,
} from 'lucide-react';
import { masterclassRoadmaps } from '../data/roadmaps.js';
import { Words, ease } from '../components/motion';

const ROADMAP_STORAGE_KEY = 'tj:roadmap-done-nodes';

function loadDoneNodes(): string[] {
  try {
    return JSON.parse(localStorage.getItem(ROADMAP_STORAGE_KEY) || '[]');
  } catch {
    return [];
  }
}

const typeBadge: Record<string, { label: string; cls: string }> = {
  core: { label: 'Core Skill', cls: 'bg-[#e8f1fd] text-apple-blue' },
  advanced: { label: 'Advanced', cls: 'bg-[#f3e8ff] text-[#7b61ff]' },
  project: { label: 'Milestone / Project', cls: 'bg-[#e8f5e9] text-[#248a3d]' },
};

export default function Roadmap() {
  const { id } = useParams();
  const navigate = useNavigate();
  const roadmap = masterclassRoadmaps.find((r) => r.id === id) ?? masterclassRoadmaps[0];
  const [doneNodes, setDoneNodes] = useState<string[]>(loadDoneNodes);

  const toggleNode = (nodeId: string) => {
    setDoneNodes((prev) => {
      const next = prev.includes(nodeId) ? prev.filter((x) => x !== nodeId) : [...prev, nodeId];
      localStorage.setItem(ROADMAP_STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  };

  const allBranchIds = roadmap.phases.flatMap((p) => p.branches.map((b) => b.id));
  const completedInRoadmap = allBranchIds.filter((bId) => doneNodes.includes(bId)).length;
  const pct =
    allBranchIds.length > 0 ? Math.round((completedInRoadmap / allBranchIds.length) * 100) : 0;

  return (
    <div className="space-y-10 py-6 sm:py-10">
      {/* Top Header & Masterclass Switcher */}
      <section className="relative overflow-hidden rounded-3xl bg-apple-bg p-7 sm:p-10">
        <div className="pointer-events-none absolute -right-16 -top-16 h-72 w-72 rounded-full bg-apple-blue/10 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 left-1/3 h-64 w-64 rounded-full bg-[#7b61ff]/10 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-apple-blue shadow-sm">
              <GitBranch className="h-3.5 w-3.5" />
              Interactive Skill Trees
            </span>
            <h1 className="mt-4 text-4xl font-semibold leading-[1.06] tracking-tight sm:text-5xl">
              <Words text="Masterclass Learning Roadmaps." />
            </h1>
            <p className="mt-3 text-base text-apple-gray sm:text-lg">
              Follow the visual tree from root fundamentals to advanced engineering branches. Click any branch to check off skills or jump straight into its video lesson.
            </p>
          </div>

          {/* Progress card for active roadmap */}
          <div className="w-full rounded-2xl bg-white p-5 shadow-sm lg:w-72">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-apple-text">Tree Progress</span>
              <span className="font-bold text-apple-blue">
                {completedInRoadmap} / {allBranchIds.length} nodes ({pct}%)
              </span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-apple-bg">
              <div
                className="h-full rounded-full bg-gradient-to-r from-apple-blue to-[#7b61ff] transition-all duration-500"
                style={{ width: `${pct}%` }}
              />
            </div>
            <Link
              to={roadmap.courseUrl}
              className="mt-4 inline-flex w-full items-center justify-between rounded-xl bg-apple-text px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-apple-blue"
            >
              <span>Open {roadmap.title.replace(' Roadmap', '')}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* Masterclass Selector Pills */}
        <div className="relative mt-8 flex flex-wrap gap-2">
          {masterclassRoadmaps.map((item) => {
            const active = item.id === roadmap.id;
            return (
              <button
                key={item.id}
                onClick={() => navigate(`/roadmap/${item.id}`)}
                className="relative rounded-full px-5 py-2.5 text-xs font-semibold transition sm:text-sm"
              >
                {active && (
                  <motion.span
                    layoutId="roadmap-tab-pill"
                    className="absolute inset-0 rounded-full bg-apple-text shadow-md"
                    transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                  />
                )}
                <span className={`relative z-10 ${active ? 'text-white' : 'text-apple-text hover:text-apple-blue'}`}>
                  {item.title.replace(' Roadmap', '')}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Active Tree Roadmap Canvas */}
      <AnimatePresence mode="wait">
        <motion.section
          key={roadmap.id}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.4, ease }}
          className="relative rounded-[2.25rem] border border-black/[0.07] bg-white p-6 shadow-sm sm:p-10 lg:p-12"
        >
          {/* Root Node of the Tree */}
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-apple-blue/10 px-4 py-1 text-xs font-semibold text-apple-blue">
              <Sparkles className="h-3.5 w-3.5" />
              {roadmap.badge}
            </span>
            <h2 className="mt-3 text-3xl font-semibold sm:text-4xl">{roadmap.title}</h2>
            <p className="mt-2 text-sm text-apple-gray sm:text-base">{roadmap.subtitle}</p>
          </div>

          {/* Tree Trunk & Branches */}
          <div className="relative mt-12">
            {/* Central Vertical Tree Trunk Spine */}
            <div className="pointer-events-none absolute bottom-10 left-1/2 top-0 hidden w-[3px] -translate-x-1/2 rounded-full bg-gradient-to-b from-apple-blue via-[#7b61ff] to-[#30d158] lg:block" />

            <div className="space-y-14">
              {roadmap.phases.map((phase, phaseIdx) => {
                const phaseDoneCount = phase.branches.filter((b) => doneNodes.includes(b.id)).length;
                const allPhaseDone = phaseDoneCount === phase.branches.length;

                return (
                  <div key={phase.id} className="relative">
                    {/* Phase Trunk Node (Center Hub) */}
                    <div className="relative z-10 mx-auto flex max-w-md flex-col items-center text-center">
                      <div
                        className={`flex items-center gap-2.5 rounded-full border-2 px-5 py-2 text-xs font-bold uppercase tracking-wider shadow-md transition ${
                          allPhaseDone
                            ? 'border-[#248a3d] bg-[#e8f5e9] text-[#248a3d]'
                            : 'border-apple-blue bg-white text-apple-text'
                        }`}
                      >
                        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-apple-blue text-[11px] text-white">
                          {phaseIdx + 1}
                        </span>
                        <span>
                          {phase.step} · {phase.title}
                        </span>
                      </div>
                      <p className="mt-2 rounded-full bg-white/90 px-3 py-0.5 text-xs text-apple-gray">
                        {phase.subtitle}
                      </p>
                    </div>

                    {/* SVG Curved Tree Branches Fanning Out From Trunk to Leaf Cards (Desktop) */}
                    <div className="pointer-events-none mx-auto hidden h-10 max-w-4xl lg:block">
                      <svg viewBox="0 0 900 48" className="h-full w-full overflow-visible" fill="none">
                        <path
                          d="M450 0 C450 24, 150 16, 150 46"
                          stroke="#0071e3"
                          strokeWidth="2"
                          strokeDasharray="5 4"
                          opacity="0.45"
                        />
                        <path
                          d="M450 0 L450 46"
                          stroke="#7b61ff"
                          strokeWidth="2"
                          strokeDasharray="5 4"
                          opacity="0.45"
                        />
                        {phase.branches.length > 2 && (
                          <path
                            d="M450 0 C450 24, 750 16, 750 46"
                            stroke="#0071e3"
                            strokeWidth="2"
                            strokeDasharray="5 4"
                            opacity="0.45"
                          />
                        )}
                      </svg>
                    </div>

                    {/* Branch Cards Grid */}
                    <div
                      className={`relative z-10 mt-4 grid gap-5 lg:mt-0 ${
                        phase.branches.length === 2
                          ? 'mx-auto max-w-4xl md:grid-cols-2'
                          : 'md:grid-cols-2 lg:grid-cols-3'
                      }`}
                    >
                      {phase.branches.map((branch) => {
                        const isDone = doneNodes.includes(branch.id);
                        const badge = typeBadge[branch.type || 'core'] ?? typeBadge.core;

                        return (
                          <motion.div
                            key={branch.id}
                            whileHover={{ y: -4 }}
                            transition={{ type: 'spring', stiffness: 300, damping: 24 }}
                            className={`flex flex-col justify-between rounded-3xl border p-6 transition-all ${
                              isDone
                                ? 'border-[#248a3d]/40 bg-[#f6fbf7] shadow-sm'
                                : 'border-black/[0.08] bg-apple-bg/55 hover:border-apple-blue/40 hover:bg-white hover:shadow-lg'
                            }`}
                          >
                            <div>
                              {/* Branch Header */}
                              <div className="flex items-center justify-between gap-2">
                                <span className={`rounded-full px-3 py-0.5 text-[11px] font-semibold ${badge.cls}`}>
                                  {badge.label}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => toggleNode(branch.id)}
                                  className="inline-flex items-center gap-1 text-xs font-medium text-apple-gray transition hover:text-[#248a3d]"
                                  title={isDone ? 'Mark skill uncompleted' : 'Mark skill mastered'}
                                >
                                  {isDone ? (
                                    <CheckCircle2 className="h-4 w-4 text-[#248a3d]" />
                                  ) : (
                                    <Circle className="h-4 w-4" />
                                  )}
                                  <span>{isDone ? 'Mastered' : 'Mark done'}</span>
                                </button>
                              </div>

                              <h3 className="mt-3 text-lg font-semibold text-apple-text">{branch.title}</h3>
                              <p className="mt-1 text-xs leading-relaxed text-apple-gray">
                                {branch.description}
                              </p>

                              {/* Sub-tree Leaf Nodes (Topics) */}
                              <ul className="mt-4 space-y-1.5 border-l-2 border-apple-blue/30 pl-3.5">
                                {branch.topics.map((t) => (
                                  <li
                                    key={t}
                                    className="relative flex items-center gap-2 text-xs font-medium text-apple-text"
                                  >
                                    <span className="h-1.5 w-1.5 rounded-full bg-apple-blue" />
                                    <span>{t}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>

                            {/* Direct link to the matching video lesson */}
                            {branch.lessonUrl && (
                              <div className="mt-5 border-t border-black/[0.06] pt-3.5">
                                <Link
                                  to={branch.lessonUrl}
                                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-apple-blue hover:underline"
                                >
                                  <PlayCircle className="h-4 w-4" />
                                  <span>Watch Lesson &amp; Practice</span>
                                  <ArrowRight className="h-3.5 w-3.5" />
                                </Link>
                              </div>
                            )}
                          </motion.div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </motion.section>
      </AnimatePresence>

      {/* Developer Note: How to configure roadmaps.js */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-apple-bg px-6 py-5 text-xs text-apple-gray">
        <div className="flex items-center gap-3">
          <FileCode2 className="h-5 w-5 shrink-0 text-apple-blue" />
          <span>
            This entire tree is driven by a plain JavaScript configuration file:{' '}
            <code className="rounded bg-white px-2 py-0.5 font-mono text-apple-text">
              src/data/roadmaps.js
            </code>
            . Add new masterclasses, levels, or branches there anytime.
          </span>
        </div>
        <Link to="/practice" className="inline-flex items-center gap-1.5 font-semibold text-apple-blue hover:underline">
          <Code2 className="h-4 w-4" /> Open Practice IDE
        </Link>
      </section>
    </div>
  );
}
