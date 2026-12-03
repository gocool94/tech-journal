import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Bug,
  CheckCircle2,
  ChevronRight,
  Code2,
  GitBranch,
  Layers,
  Lock,
  MessageSquareQuote,
  Sparkles,
  XCircle,
} from 'lucide-react';
import type { Lesson } from '../data/learning';
import type { DomainDayLabMeta } from '../data/tracks/domainLabTypes';

interface DomainCourseLabProps {
  slug: string;
  meta: DomainDayLabMeta;
  lesson: Lesson;
  canParticipate: boolean;
  onRequireAuth: () => void;
  onJumpToPractice: () => void;
}

type DomainTab = 'flow' | 'mistake' | 'tradeoff';

const DOMAIN_BADGE_MAP: Record<string, string> = {
  'ai-engineering': 'End-to-End AI Engineering Lab',
  sql: 'SQL Query & Engine Lab',
  'data-engineering': 'Pipeline Architecture Lab',
  snowflake: 'Snowflake Cloud Lab',
  'gen-ai': 'GenAI Engineering Lab',
  'rag-systems': 'RAG Retrieval Lab',
  'ai-agents': 'Agentic System Lab',
  'machine-learning': 'Applied ML Lab',
  mlops: 'MLOps Production Lab',
  'llms-local-finetuning': 'LLM Fine-Tuning Lab',
};

export default function DomainCourseLab({
  slug,
  meta,
  lesson,
  canParticipate,
  onRequireAuth,
  onJumpToPractice,
}: DomainCourseLabProps) {
  const [tab, setTab] = useState<DomainTab>('flow');
  const [activeStage, setActiveStage] = useState(0);
  const [mistakePick, setMistakePick] = useState<number | null>(null);
  const [showFix, setShowFix] = useState(false);

  useEffect(() => {
    setTab('flow');
    setActiveStage(0);
    setMistakePick(null);
    setShowFix(false);
  }, [lesson.id]);

  const stages = meta.flowStages ?? [];
  const currentStage = stages[activeStage] ?? stages[0];
  const mistakeSolved = mistakePick !== null;
  const mistakeCorrect = mistakePick === meta.mistakeHunt.correctIndex;

  return (
    <div className="overflow-hidden rounded-3xl border border-apple-line/80 bg-white">
      {/* Header bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-apple-line/70 bg-gradient-to-r from-[#f5f8ff] via-white to-[#f5faf7] px-6 py-4">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-apple-blue/10 text-apple-blue">
            <Layers className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-apple-blue">
              {DOMAIN_BADGE_MAP[slug] ?? 'Interactive Engineering Lab'} · Lesson {lesson.number}
            </p>
            <h3 className="text-sm font-semibold text-apple-text">
              Explore Architecture Flow, Debug Real Pitfalls &amp; Master Trade-Offs
            </h3>
          </div>
        </div>

        <button
          type="button"
          onClick={onJumpToPractice}
          className="inline-flex items-center gap-1.5 rounded-full bg-apple-blue px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-apple-bluehover"
        >
          <Code2 className="h-3.5 w-3.5" /> Jump to Hands-On Workbench
        </button>
      </div>

      {/* Mode switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-apple-line/60 bg-apple-bg/50 px-6 py-2.5">
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'flow' as DomainTab, label: 'Execution & Architecture Flow', icon: GitBranch },
            { id: 'mistake' as DomainTab, label: 'Spot the Bug (60s)', icon: Bug },
            { id: 'tradeoff' as DomainTab, label: 'Best Practice & Interview', icon: MessageSquareQuote },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  active
                    ? 'bg-apple-text text-white shadow-sm'
                    : 'bg-white text-apple-gray hover:text-apple-text'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {item.label}
              </button>
            );
          })}
        </div>

        {!canParticipate && (
          <button
            type="button"
            onClick={onRequireAuth}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#fff3e0] px-3 py-1 text-[11px] font-semibold text-[#b25000] hover:bg-[#ffe7c2]"
          >
            <Lock className="h-3 w-3" /> Sign in to answer interactive checks
          </button>
        )}
      </div>

      {/* Panel body */}
      <div className="p-6 sm:p-8">
        {tab === 'flow' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-apple-blue">
                  Interactive Stage Explorer
                </p>
                <h4 className="mt-0.5 text-base font-semibold text-apple-text">{meta.flowTitle}</h4>
              </div>
              {stages.length > 1 && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={activeStage === 0}
                    onClick={() => setActiveStage((s) => Math.max(0, s - 1))}
                    className="rounded-full border border-apple-line px-3 py-1 text-xs font-semibold text-apple-text disabled:opacity-40"
                  >
                    Prev Stage
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveStage((s) => (s + 1) % stages.length)}
                    className="inline-flex items-center gap-1 rounded-full bg-[#141417] px-3.5 py-1 text-xs font-semibold text-white hover:bg-apple-blue"
                  >
                    {activeStage + 1 < stages.length ? 'Next Stage' : 'Restart Trace'}{' '}
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>

            {/* Horizontal interactive pipeline nodes */}
            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
              {stages.map((st, idx) => {
                const isSelected = idx === activeStage;
                return (
                  <button
                    key={st.label + idx}
                    type="button"
                    onClick={() => setActiveStage(idx)}
                    className={`relative rounded-2xl border p-3.5 text-left transition ${
                      isSelected
                        ? 'border-apple-blue bg-[#f0f6ff] shadow-sm'
                        : 'border-apple-line/80 bg-apple-bg/40 hover:border-apple-blue/50 hover:bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold ${
                          isSelected ? 'bg-apple-blue text-white' : 'bg-white text-apple-gray'
                        }`}
                      >
                        {idx + 1}
                      </span>
                      {idx < stages.length - 1 && (
                        <ArrowRight className="hidden h-3.5 w-3.5 text-apple-gray/50 lg:block" />
                      )}
                    </div>
                    <p className="mt-2 text-xs font-semibold text-apple-text">{st.label}</p>
                    <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-apple-gray">{st.detail}</p>
                  </button>
                );
              })}
            </div>

            {/* Active stage inspector */}
            {currentStage && (
              <div className="rounded-2xl border border-apple-blue/25 bg-[#f7faff] p-5">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-apple-blue">
                  <Sparkles className="h-3.5 w-3.5" />
                  Stage {activeStage + 1} Deep Dive: {currentStage.label}
                </div>
                <p className="mt-2 text-sm leading-relaxed text-apple-text">{currentStage.detail}</p>
                {currentStage.example && (
                  <pre className="mt-3 overflow-x-auto rounded-xl border border-apple-line/70 bg-white p-3.5 font-mono text-xs leading-relaxed text-apple-text">
                    {currentStage.example}
                  </pre>
                )}
              </div>
            )}
          </div>
        )}

        {tab === 'mistake' && (
          <div className="space-y-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#c93400]">
                Production Bug Hunt
              </p>
              <h4 className="mt-1 text-base font-semibold text-apple-text">{meta.mistakeHunt.prompt}</h4>
            </div>

            <pre className="overflow-x-auto rounded-2xl border border-[#f5c2c7] bg-[#fff5f5] p-4 font-mono text-xs leading-relaxed text-[#7f1d1d]">
              {meta.mistakeHunt.badCode}
            </pre>

            <div className="grid gap-2.5 sm:grid-cols-2">
              {meta.mistakeHunt.options.map((opt, idx) => {
                const selected = mistakePick === idx;
                const rightOpt = idx === meta.mistakeHunt.correctIndex;
                let cls = 'border-apple-line/80 bg-white text-apple-text hover:border-apple-blue';
                if (mistakeSolved) {
                  if (rightOpt) cls = 'border-[#248a3d] bg-[#e8f5e9] text-[#248a3d] font-semibold';
                  else if (selected) cls = 'border-[#d70015] bg-[#fdecea] text-[#d70015]';
                  else cls = 'border-apple-line/50 bg-apple-bg/50 text-apple-gray';
                }
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      if (!canParticipate) {
                        onRequireAuth();
                        return;
                      }
                      setMistakePick(idx);
                      setShowFix(true);
                    }}
                    className={`rounded-2xl border p-3.5 text-left text-xs leading-relaxed transition ${cls}`}
                  >
                    <span className="mr-1.5 font-bold">{String.fromCharCode(65 + idx)}.</span>
                    {opt}
                  </button>
                );
              })}
            </div>

            {mistakeSolved && (
              <div
                className={`rounded-2xl border p-4 text-xs leading-relaxed ${
                  mistakeCorrect
                    ? 'border-[#248a3d]/30 bg-[#f1f9f3] text-[#1b6d30]'
                    : 'border-[#c93400]/30 bg-[#fff8f0] text-[#8a3100]'
                }`}
              >
                <div className="flex items-center gap-2 font-semibold">
                  {mistakeCorrect ? (
                    <CheckCircle2 className="h-4 w-4 text-[#248a3d]" />
                  ) : (
                    <XCircle className="h-4 w-4 text-[#d70015]" />
                  )}
                  <span>{mistakeCorrect ? 'Spot on — root cause caught!' : 'Not quite — check the fix below:'}</span>
                </div>
                <p className="mt-1.5">{meta.mistakeHunt.explanation}</p>
                {showFix && meta.mistakeHunt.fixCode && (
                  <pre className="mt-3 overflow-x-auto rounded-xl border border-black/10 bg-white p-3.5 font-mono text-xs text-apple-text">
                    {meta.mistakeHunt.fixCode}
                  </pre>
                )}
              </div>
            )}
          </div>
        )}

        {tab === 'tradeoff' && (
          <div className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-2xl border border-[#f5c2c7] bg-[#fff7f7] p-4">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#b42318]">
                  <AlertTriangle className="h-3.5 w-3.5" /> Anti-Pattern (Avoid)
                </div>
                <p className="mt-2 text-sm leading-relaxed text-apple-text">{meta.tradeoff.antiPattern}</p>
              </div>
              <div className="rounded-2xl border border-[#a6e3b9] bg-[#f2fbf5] p-4">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#1e7a37]">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Production Best Practice
                </div>
                <p className="mt-2 text-sm leading-relaxed text-apple-text">{meta.tradeoff.bestPractice}</p>
              </div>
            </div>

            <div className="rounded-2xl border border-apple-line/70 bg-apple-bg/50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-apple-blue">
                Interview Soundbite
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-apple-text">"{meta.tradeoff.interviewAnswer}"</p>
              <p className="mt-3 border-t border-black/[0.06] pt-2.5 text-xs text-apple-gray">
                <strong className="text-apple-text">Production Tip:</strong> {meta.tradeoff.productionTip}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
