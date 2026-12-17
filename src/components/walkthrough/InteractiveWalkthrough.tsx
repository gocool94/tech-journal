import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Code2,
  Database,
  Gauge,
  Keyboard,
  Lightbulb,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Server,
  Shield,
  Sparkles,
  TrendingUp,
  Users,
} from 'lucide-react';
import type {
  LessonWalkthrough,
  SystemMetricSpec,
  WalkthroughChapterKind,
} from '../../data/walkthroughs/walkthroughTypes';
import IsometricSystemStage from './IsometricSystemStage';
import AlgorithmSceneStage from './AlgorithmSceneStage';

interface InteractiveWalkthroughProps {
  walkthrough: LessonWalkthrough;
  onComplete?: () => void;
  onJumpToPractice?: () => void;
}

const CHAPTER_STYLE: Record<WalkthroughChapterKind, { label: string; cls: string; dot: string }> = {
  problem: { label: 'Problem', cls: 'bg-[#fff1ee] text-[#c2410c]', dot: 'bg-[#e2705a]' },
  technique: { label: 'Technique', cls: 'bg-[#eef5ff] text-[#1d4ed8]', dot: 'bg-[#2563eb]' },
  insight: { label: 'Insight', cls: 'bg-[#fef9c3] text-[#a16207]', dot: 'bg-[#eab308]' },
  solution: { label: 'Solution', cls: 'bg-[#dcfce7] text-[#15803d]', dot: 'bg-[#16a34a]' },
  step: { label: 'Step', cls: 'bg-[#eef5ff] text-[#1d4ed8]', dot: 'bg-[#2563eb]' },
  result: { label: 'Result', cls: 'bg-[#dcfce7] text-[#15803d]', dot: 'bg-[#16a34a]' },
  decoding: { label: 'Decoding', cls: 'bg-[#f3e8ff] text-[#7e22ce]', dot: 'bg-[#9333ea]' },
};

function MetricIcon({ icon }: { icon: SystemMetricSpec['icon'] }) {
  const cls = 'h-3.5 w-3.5 shrink-0';
  if (icon === 'users') return <Users className={cls} />;
  if (icon === 'activity') return <Activity className={cls} />;
  if (icon === 'trendingUp') return <TrendingUp className={cls} />;
  if (icon === 'server') return <Server className={cls} />;
  if (icon === 'database') return <Database className={cls} />;
  if (icon === 'shield') return <Shield className={cls} />;
  return <Gauge className={cls} />;
}

export default function InteractiveWalkthrough({
  walkthrough,
  onComplete,
  onJumpToPractice,
}: InteractiveWalkthroughProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const totalSteps = walkthrough.steps.length;

  const initialStep = useMemo(() => {
    const raw = Number.parseInt(searchParams.get('step') ?? '1', 10);
    if (Number.isNaN(raw)) return 0;
    return Math.min(Math.max(0, raw - 1), totalSteps - 1);
  }, [searchParams, totalSteps]);

  const [stepIdx, setStepIdx] = useState<number>(initialStep);
  const [paused, setPaused] = useState(false);
  const [replayNonce, setReplayNonce] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const [panOffset, setPanOffset] = useState({ x: 0, y: 0 });
  const [completedWalkthrough, setCompletedWalkthrough] = useState(false);
  const railRef = useRef<HTMLDivElement | null>(null);
  const codeRef = useRef<HTMLPreElement | null>(null);

  // Sync local step when walkthrough ID or URL ?step changes
  useEffect(() => {
    setStepIdx(initialStep);
    setPanOffset({ x: 0, y: 0 });
    setPaused(false);
    setCompletedWalkthrough(false);
  }, [walkthrough.id, initialStep]);

  const goToStep = useCallback(
    (next: number) => {
      const clamped = Math.min(Math.max(0, next), totalSteps - 1);
      setStepIdx(clamped);
      const nextParams = new URLSearchParams(searchParams);
      nextParams.set('step', String(clamped + 1));
      setSearchParams(nextParams, { replace: true });
      if (clamped === totalSteps - 1) {
        setCompletedWalkthrough(true);
        onComplete?.();
      }
    },
    [onComplete, searchParams, setSearchParams, totalSteps],
  );

  // Scroll active step pill into view on bottom rail
  useEffect(() => {
    const container = railRef.current;
    if (!container) return;
    const activeEl = container.querySelector<HTMLElement>(`[data-step-idx="${stepIdx}"]`);
    activeEl?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
  }, [stepIdx]);

  // Auto-scroll highlighted pseudocode lines into view
  useEffect(() => {
    if (walkthrough.mode !== 'algorithm' || !codeRef.current) return;
    const activeLines = walkthrough.steps[stepIdx]?.lines ?? [];
    if (activeLines.length === 0) return;
    const firstLineEl = codeRef.current.querySelector<HTMLElement>(`[data-code-line="${Math.min(...activeLines)}"]`);
    firstLineEl?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [stepIdx, walkthrough]);

  // Keyboard shortcuts: Left/Right step, R replay, Space pause/play flows
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest('input, textarea, select, [contenteditable="true"], .cm-editor')) return;

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        goToStep(stepIdx + 1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goToStep(stepIdx - 1);
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        setReplayNonce((n) => n + 1);
      } else if (e.key === ' ' && walkthrough.mode === 'system') {
        e.preventDefault();
        setPaused((p) => !p);
      } else if (e.key === 'Escape' && expanded) {
        setExpanded(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [expanded, goToStep, stepIdx, walkthrough.mode]);

  const currentStep = walkthrough.steps[stepIdx] ?? walkthrough.steps[0];
  const chapterBadge = CHAPTER_STYLE[currentStep.chapter];
  const isLastStep = stepIdx === totalSteps - 1;
  const hasPan = panOffset.x !== 0 || panOffset.y !== 0;

  const pseudocodeLines = useMemo(() => {
    if (walkthrough.mode !== 'algorithm') return [];
    return walkthrough.pseudocode.code.split('\n');
  }, [walkthrough]);

  const wrapperClass = expanded
    ? 'fixed inset-3 z-[95] flex flex-col overflow-y-auto rounded-3xl border border-apple-line bg-white shadow-2xl sm:inset-6'
    : 'overflow-hidden rounded-3xl border border-apple-line/80 bg-white shadow-sm';

  return (
    <section className={wrapperClass} aria-label={walkthrough.title}>
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-apple-line/70 bg-gradient-to-r from-[#f8f5ef] via-white to-[#f3f7ff] px-5 py-3.5 sm:px-6">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-apple-blue/10 text-apple-blue">
            <Sparkles className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-apple-blue">
              {walkthrough.mode === 'system' ? 'Interactive Architecture Lab' : 'Interactive Algorithm Lab'} · Step{' '}
              {stepIdx + 1} of {totalSteps}
            </p>
            <h3 className="text-sm font-semibold text-apple-text">{walkthrough.title}</h3>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {walkthrough.mode === 'system' && hasPan && (
            <button
              type="button"
              onClick={() => setPanOffset({ x: 0, y: 0 })}
              className="rounded-full border border-apple-line bg-white px-3 py-1 text-xs font-semibold text-apple-text hover:bg-apple-bg"
            >
              Fit Diagram
            </button>
          )}
          <button
            type="button"
            onClick={() => setReplayNonce((n) => n + 1)}
            title="Replay this step (R)"
            className="inline-flex items-center gap-1 rounded-full border border-apple-line bg-white px-3 py-1 text-xs font-semibold text-apple-text hover:bg-apple-bg"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Replay
          </button>
          {walkthrough.mode === 'system' && (
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              title="Pause or resume traffic (Space)"
              className="inline-flex items-center gap-1 rounded-full border border-apple-line bg-white px-3 py-1 text-xs font-semibold text-apple-text hover:bg-apple-bg"
            >
              {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
              {paused ? 'Resume' : 'Pause'}
            </button>
          )}
          <button
            type="button"
            onClick={() => setExpanded((e) => !e)}
            title={expanded ? 'Exit fullscreen (Esc)' : 'Expand stage'}
            className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-apple-line bg-white text-apple-text hover:bg-apple-bg"
          >
            {expanded ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
          </button>
          {onJumpToPractice && (
            <button
              type="button"
              onClick={onJumpToPractice}
              className="hidden items-center gap-1.5 rounded-full bg-apple-blue px-3.5 py-1 text-xs font-semibold text-white hover:bg-apple-bluehover sm:inline-flex"
            >
              <Code2 className="h-3.5 w-3.5" /> Practice
            </button>
          )}
        </div>
      </div>

      {/* Main Split Workspace: Left Stage + Bottom Rail | Right Narrative/Code/Facts Rail */}
      <div className="grid gap-4 p-4 sm:gap-5 sm:p-6 lg:grid-cols-12">
        {/* Left Stage Column */}
        <div className="flex min-w-0 flex-col gap-4 lg:col-span-7">
          {/* Live Metrics HUD (System Mode) */}
          {walkthrough.mode === 'system' && (
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
              {walkthrough.metrics.map((m) => {
                const val = walkthrough.steps[stepIdx]?.metrics?.[m.key];
                const tone = val?.tone ?? 'neutral';
                const toneCls =
                  tone === 'good'
                    ? 'border-[#86efac] bg-[#f0fdf4] text-[#15803d]'
                    : tone === 'warn'
                      ? 'border-[#fcd34d] bg-[#fffbeb] text-[#b45309]'
                      : tone === 'bad'
                        ? 'border-[#fca5a5] bg-[#fef2f2] text-[#b91c1c]'
                        : 'border-apple-line/80 bg-apple-bg/60 text-apple-text';

                return (
                  <div key={m.key} className={`rounded-xl border px-3 py-2 transition-colors ${toneCls}`}>
                    <div className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider opacity-75">
                      <MetricIcon icon={m.icon} />
                      <span className="truncate">{m.label}</span>
                    </div>
                    <p className="mt-0.5 font-mono text-sm font-bold">{val?.value ?? '—'}</p>
                  </div>
                );
              })}
            </div>
          )}

          {/* Visual SVG Canvas */}
          {walkthrough.mode === 'system' ? (
            <IsometricSystemStage
              scene={walkthrough.steps[stepIdx].scene}
              paused={paused}
              replayNonce={replayNonce}
              legend={walkthrough.legend}
              panOffset={panOffset}
              onPanChange={setPanOffset}
            />
          ) : (
            <AlgorithmSceneStage scene={walkthrough.steps[stepIdx].scene} replayNonce={replayNonce} />
          )}

          {/* Bottom Horizontal Stepper Rail */}
          <div className="rounded-2xl border border-apple-line/80 bg-apple-bg/50 p-3">
            <div className="mb-2 flex items-center justify-between px-1">
              <span className="text-[10.5px] font-bold uppercase tracking-wider text-apple-gray">
                In this walkthrough
              </span>
              <span className="font-mono text-[11px] font-semibold text-apple-gray">
                Step {stepIdx + 1} / {totalSteps}
              </span>
            </div>
            <div ref={railRef} className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
              {walkthrough.steps.map((s, idx) => {
                const active = idx === stepIdx;
                const done = idx < stepIdx || completedWalkthrough;
                const cStyle = CHAPTER_STYLE[s.chapter];
                return (
                  <button
                    key={s.short + idx}
                    type="button"
                    data-step-idx={idx}
                    onClick={() => goToStep(idx)}
                    className={`flex shrink-0 items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs font-semibold transition ${
                      active
                        ? 'border-apple-text bg-apple-text text-white shadow-sm'
                        : done
                          ? 'border-[#bbf7d0] bg-[#f0fdf4] text-[#166534] hover:border-[#86efac]'
                          : 'border-apple-line/80 bg-white text-apple-gray hover:border-apple-blue/50 hover:text-apple-text'
                    }`}
                  >
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                        active
                          ? 'bg-white text-apple-text'
                          : done
                            ? 'bg-[#22c55e] text-white'
                            : `${cStyle.dot} text-white`
                      }`}
                    >
                      {done && !active ? <Check className="h-3 w-3" /> : idx + 1}
                    </span>
                    <span className="whitespace-nowrap">{s.short}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Rail Column */}
        <div className="flex min-w-0 flex-col gap-4 lg:col-span-5">
          {/* Card 1: Step Guide & Navigation */}
          <div className="flex flex-col justify-between rounded-2xl border border-apple-line/80 bg-[#fcfbf9] p-5">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider ${chapterBadge.cls}`}>
                  {chapterBadge.label}
                </span>
                <span className="font-mono text-[11px] text-apple-gray">
                  {stepIdx + 1} / {totalSteps}
                </span>
              </div>

              <h4 className="mt-2.5 text-lg font-semibold leading-snug text-apple-text">{currentStep.title}</h4>

              <div className="mt-2.5 space-y-2 text-sm leading-relaxed text-[#3a3630]">
                {currentStep.body.map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>

              {/* Delta / Changes Chips (System Mode) */}
              {walkthrough.mode === 'system' &&
                walkthrough.steps[stepIdx].changes &&
                walkthrough.steps[stepIdx].changes!.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {walkthrough.steps[stepIdx].changes!.map((ch, idx) => (
                      <span
                        key={idx}
                        className={`rounded-lg px-2.5 py-1 font-mono text-[11px] font-semibold ${
                          ch.startsWith('+')
                            ? 'bg-[#ecfdf5] text-[#15803d]'
                            : 'bg-[#fff7ed] text-[#c2410c]'
                        }`}
                      >
                        {ch}
                      </span>
                    ))}
                  </div>
                )}

              {/* Callout Box */}
              {currentStep.callout && (
                <div
                  className={`mt-3.5 flex items-start gap-2.5 rounded-xl border p-3 text-xs leading-relaxed ${
                    currentStep.callout.kind === 'warn'
                      ? 'border-[#fecaca] bg-[#fef2f2] text-[#991b1b]'
                      : currentStep.callout.kind === 'tip'
                        ? 'border-[#bbf7d0] bg-[#f0fdf4] text-[#166534]'
                        : 'border-[#bfdbfe] bg-[#eff6ff] text-[#1e40af]'
                  }`}
                >
                  {currentStep.callout.kind === 'warn' ? (
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                  ) : (
                    <Lightbulb className="mt-0.5 h-4 w-4 shrink-0" />
                  )}
                  <span>{currentStep.callout.text}</span>
                </div>
              )}
            </div>

            {/* Prev / Next Step Controls */}
            <div className="mt-5 flex items-center justify-between gap-2 border-t border-black/[0.06] pt-4">
              <button
                type="button"
                disabled={stepIdx === 0}
                onClick={() => goToStep(stepIdx - 1)}
                className="inline-flex items-center gap-1.5 rounded-full border border-apple-line bg-white px-4 py-1.5 text-xs font-semibold text-apple-text transition hover:bg-apple-bg disabled:opacity-40"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> Back
              </button>

              {isLastStep ? (
                <button
                  type="button"
                  onClick={() => {
                    setCompletedWalkthrough(true);
                    onComplete?.();
                    onJumpToPractice?.();
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#16a34a] px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-[#15803d]"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {onJumpToPractice ? 'Done · Try Practice' : 'Walkthrough Complete'}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => goToStep(stepIdx + 1)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-apple-text px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-apple-blue"
                >
                  Next: {walkthrough.steps[stepIdx + 1].short} <ArrowRight className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="mt-2.5 flex items-center justify-center gap-1.5 text-[11px] text-apple-gray">
              <Keyboard className="h-3.5 w-3.5" />
              <span>
                <kbd className="rounded bg-apple-bg px-1.5 py-0.5 font-mono text-[10px]">←</kbd>{' '}
                <kbd className="rounded bg-apple-bg px-1.5 py-0.5 font-mono text-[10px]">→</kbd> step ·{' '}
                <kbd className="rounded bg-apple-bg px-1.5 py-0.5 font-mono text-[10px]">R</kbd> replay
                {walkthrough.mode === 'system' && (
                  <>
                    {' '}
                    · <kbd className="rounded bg-apple-bg px-1.5 py-0.5 font-mono text-[10px]">Space</kbd> pause
                  </>
                )}
              </span>
            </div>
          </div>

          {/* Card 2 (Algorithm Mode): Synchronized Pseudocode */}
          {walkthrough.mode === 'algorithm' && (
            <div className="overflow-hidden rounded-2xl border border-apple-line/80 bg-[#17171b] text-white">
              <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-white/85">
                  <Code2 className="h-3.5 w-3.5 text-[#e2705a]" />
                  {walkthrough.pseudocode.title}
                </span>
                {walkthrough.steps[stepIdx].lines && walkthrough.steps[stepIdx].lines!.length > 0 && (
                  <span className="font-mono text-[10.5px] text-[#e2705a]">
                    Lines {Math.min(...walkthrough.steps[stepIdx].lines!)}–
                    {Math.max(...walkthrough.steps[stepIdx].lines!)}
                  </span>
                )}
              </div>
              <pre ref={codeRef} className="max-h-56 overflow-y-auto p-3 font-mono text-[11.5px] leading-6">
                {pseudocodeLines.map((lineText, idx) => {
                  const lineNo = idx + 1;
                  const activeLines = walkthrough.steps[stepIdx].lines ?? [];
                  const hasFocus = activeLines.length > 0;
                  const isFocused = activeLines.includes(lineNo);
                  return (
                    <div
                      key={lineNo}
                      data-code-line={lineNo}
                      className={`flex gap-3 rounded px-2 transition-colors ${
                        isFocused
                          ? 'bg-[#e2705a]/25 text-white'
                          : hasFocus
                            ? 'text-white/40'
                            : 'text-white/85'
                      }`}
                    >
                      <span className="w-4 shrink-0 select-none text-right text-white/30">{lineNo}</span>
                      <span className="whitespace-pre">{lineText || ' '}</span>
                    </div>
                  );
                })}
              </pre>
            </div>
          )}

          {/* Card 3 (Algorithm Mode): Live State / Facts Table */}
          {walkthrough.mode === 'algorithm' && walkthrough.steps[stepIdx].facts && (
            <div className="rounded-2xl border border-apple-line/80 bg-white p-4">
              <h5 className="text-xs font-bold uppercase tracking-wider text-apple-gray">
                {walkthrough.factsTitle}
              </h5>
              <dl className="mt-2.5 divide-y divide-black/[0.05]">
                {walkthrough.steps[stepIdx].facts!.rows.map((row, idx) => (
                  <div
                    key={idx}
                    className={`flex items-center justify-between gap-2 py-2 text-xs ${
                      row.active ? 'font-semibold text-apple-text' : 'text-apple-text'
                    }`}
                  >
                    <dt className="flex items-baseline gap-2">
                      <span className="font-mono font-bold">{row.label}</span>
                      {row.detail && <span className="text-[11px] text-apple-gray">{row.detail}</span>}
                    </dt>
                    <dd className="flex flex-wrap items-center gap-1">
                      {row.chips
                        ? row.chips.map((chip, cIdx) => (
                            <span
                              key={cIdx}
                              className={`rounded-md px-2 py-0.5 font-mono text-[11px] font-bold ${
                                chip.tone === 'best'
                                  ? 'bg-[#dcfce7] text-[#15803d]'
                                  : chip.tone === 'accent'
                                    ? 'bg-[#fff1ee] text-[#c2410c]'
                                    : 'bg-apple-bg text-apple-text'
                              }`}
                            >
                              {chip.text}
                            </span>
                          ))
                        : (
                            <span
                              className={`rounded-md px-2 py-0.5 font-mono text-[11px] font-bold ${
                                row.active ? 'bg-apple-text text-white' : 'bg-apple-bg text-apple-text'
                              }`}
                            >
                              {row.value}
                            </span>
                          )}
                    </dd>
                  </div>
                ))}
              </dl>
              {walkthrough.steps[stepIdx].facts!.note && (
                <p className="mt-2 border-t border-black/[0.05] pt-2 text-[11.5px] text-apple-gray">
                  {walkthrough.steps[stepIdx].facts!.note}
                </p>
              )}
            </div>
          )}

          {/* Card 2 (System Mode): Interactive Learning Goals */}
          {walkthrough.mode === 'system' && (
            <div className="rounded-2xl border border-apple-line/80 bg-white p-4">
              <div className="flex items-center justify-between">
                <h5 className="text-xs font-bold uppercase tracking-wider text-apple-gray">
                  Learning Goals
                </h5>
                <span className="font-mono text-[11px] text-apple-gray">
                  {walkthrough.goals.filter((g) => stepIdx >= g.step).length} / {walkthrough.goals.length}
                </span>
              </div>
              <ul className="mt-2.5 space-y-1.5">
                {walkthrough.goals.map((g, idx) => {
                  const reached = stepIdx >= g.step;
                  return (
                    <li key={idx}>
                      <button
                        type="button"
                        onClick={() => goToStep(g.step)}
                        className={`flex w-full items-center gap-2.5 rounded-xl px-2.5 py-1.5 text-left text-xs transition ${
                          reached
                            ? 'bg-[#f0fdf4] font-medium text-[#166534]'
                            : 'text-apple-gray hover:bg-apple-bg hover:text-apple-text'
                        }`}
                      >
                        <span
                          className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                            reached
                              ? 'border-[#16a34a] bg-[#16a34a] text-white'
                              : 'border-apple-line bg-white'
                          }`}
                        >
                          {reached && <Check className="h-2.5 w-2.5" />}
                        </span>
                        <span className="flex-1">{g.text}</span>
                        <span className="font-mono text-[10px] opacity-60">Step {g.step + 1}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
