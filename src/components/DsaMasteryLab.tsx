import { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Bug,
  CheckCircle2,
  Clock,
  Cpu,
  Gauge,
  GitBranch,
  Layers,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  SkipBack,
  SkipForward,
  Sparkles,
  Timer,
  XCircle,
} from 'lucide-react';
import type { Lesson } from '../data/sharedPractices';
import type { DsaDayLabMeta } from '../data/tracks/dsa105/labTypes';
import { buildVisualTrace } from '../lib/dsaVisualizers';
import DsaVisualStage from './DsaVisualStage';

type LabTab = 'visualizer' | 'bughunt' | 'parsons' | 'tle' | 'tradeoffs';

const N_SCALES = [
  { label: 'N = 10', n: 10 },
  { label: 'N = 20', n: 20 },
  { label: 'N = 500', n: 500 },
  { label: 'N = 2,000', n: 2000 },
  { label: 'N = 10^5', n: 100000 },
  { label: 'N = 10^6', n: 1000000 },
  { label: 'N = 10^9', n: 1000000000 },
] as const;

const JUDGE_BUDGET = 100_000_000;

function factorialCap(n: number): number {
  if (n > 13) return Infinity;
  let res = 1;
  for (let i = 2; i <= n; i++) res *= i;
  return res;
}

function estimateOps(complexity: string, n: number): number {
  if (complexity === 'O(log N)') return Math.max(1, Math.round(Math.log2(n)));
  if (complexity === 'O(N)') return n;
  if (complexity === 'O(N log N)') return Math.round(n * Math.max(1, Math.log2(n)));
  if (complexity === 'O(N^2)') return n * n;
  if (complexity === 'O(2^N)') return n > 30 ? Infinity : Math.pow(2, n);
  return factorialCap(n);
}

function formatOps(ops: number): string {
  if (!Number.isFinite(ops) || ops > 1e15) return '> 10^15 ops';
  if (ops >= 1e9) return `${(ops / 1e9).toFixed(1)}B ops`;
  if (ops >= 1e6) return `${(ops / 1e6).toFixed(1)}M ops`;
  if (ops >= 1e3) return `${(ops / 1e3).toFixed(1)}K ops`;
  return `${ops} ops`;
}

function deterministicShuffle(lines: string[], seed: number): string[] {
  const arr = [...lines];
  if (arr.length <= 1) return arr;
  let x = (seed * 9301 + 49297) % 233280;
  for (let i = arr.length - 1; i > 0; i--) {
    x = (x * 9301 + 49297) % 233280;
    const j = x % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  if (arr.every((v, idx) => v === lines[idx])) {
    const first = arr.shift()!;
    arr.push(first);
  }
  return arr;
}

export interface SpacedReviewItem {
  dayNumber: number;
  lessonTitle: string;
  intervalLabel: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
  lessonId: string;
}

export default function DsaMasteryLab({
  meta,
  lesson,
  spacedReview,
  canParticipate = true,
  onRequireAuth,
  onJumpToStep2,
}: {
  meta: DsaDayLabMeta;
  lesson: Lesson;
  spacedReview: SpacedReviewItem | null;
  canParticipate?: boolean;
  onRequireAuth?: () => void;
  onJumpToStep2?: () => void;
}) {
  const [activeTab, setActiveTab] = useState<LabTab>('visualizer');

  // Pattern Detector (5-Second Intuition Check)
  const [patternPick, setPatternPick] = useState<number | null>(null);

  // Spaced Repetition (+3d/+7d/+21d) answer
  const [reviewPick, setReviewPick] = useState<number | null>(null);

  // Step-Through Visualizer
  const [visInput, setVisInput] = useState(meta.defaultInput);
  const [visStepIdx, setVisStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  // Bug Hunt (60-sec drill)
  const [selectedBugLine, setSelectedBugLine] = useState<number | null>(null);
  const [bugHintOpen, setBugHintOpen] = useState(false);
  const [bugTimerRunning, setBugTimerRunning] = useState(false);
  const [bugSecondsLeft, setBugSecondsLeft] = useState(60);

  // Parsons Logic Blocks
  const [parsonsLines, setParsonsLines] = useState<string[]>(() =>
    deterministicShuffle(meta.parsons.orderedLines, meta.day),
  );
  const [parsonsChecked, setParsonsChecked] = useState(false);

  // Will It TLE?
  const [tleIdx, setTleIdx] = useState(4); // Default N = 10^5

  // Edge Case Checklist
  const [checkedEdges, setCheckedEdges] = useState<Record<number, boolean>>({});

  // Reset per day navigation
  useEffect(() => {
    setPatternPick(null);
    setReviewPick(null);
    setVisInput(meta.defaultInput);
    setVisStepIdx(0);
    setIsPlaying(false);
    setSelectedBugLine(null);
    setBugHintOpen(false);
    setBugTimerRunning(false);
    setBugSecondsLeft(60);
    setParsonsLines(deterministicShuffle(meta.parsons.orderedLines, meta.day));
    setParsonsChecked(false);
    setCheckedEdges({});
  }, [meta]);

  const frames = useMemo(
    () => buildVisualTrace(meta.visualKind, visInput, lesson.title),
    [meta.visualKind, visInput, lesson.title],
  );
  const safeFrameIdx = Math.min(visStepIdx, Math.max(0, frames.length - 1));
  const currentFrame = frames[safeFrameIdx];

  const requireAuth = () => {
    if (canParticipate) return true;
    onRequireAuth?.();
    return false;
  };

  useEffect(() => {
    if (!isPlaying || frames.length <= 1) return;
    const id = setInterval(() => {
      setVisStepIdx((prev) => {
        if (prev >= frames.length - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 950);
    return () => clearInterval(id);
  }, [isPlaying, frames.length]);

  useEffect(() => {
    if (!bugTimerRunning || selectedBugLine === meta.bugHunt.bugLine) return;
    const id = setInterval(() => {
      setBugSecondsLeft((prev) => {
        if (prev <= 1) {
          setBugTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [bugTimerRunning, selectedBugLine, meta.bugHunt.bugLine]);

  const buggyCodeLines = useMemo(() => meta.bugHunt.buggyCode.split('\n'), [meta.bugHunt.buggyCode]);
  const parsonsCorrectCount = useMemo(
    () => parsonsLines.filter((l, idx) => l === meta.parsons.orderedLines[idx]).length,
    [parsonsLines, meta.parsons.orderedLines],
  );

  const moveParsons = (idx: number, dir: -1 | 1) => {
    if (!requireAuth()) return;
    const target = idx + dir;
    if (target < 0 || target >= parsonsLines.length) return;
    setParsonsChecked(false);
    setParsonsLines((prev) => {
      const next = [...prev];
      [next[idx], next[target]] = [next[target], next[idx]];
      return next;
    });
  };

  return (
    <div className="space-y-5">
      {!canParticipate && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-apple-blue/25 bg-[#f0f7ff] px-5 py-3 text-xs">
          <span className="font-medium text-apple-text">
            <strong>Preview Mode:</strong> Everything is visible to explore. Sign in free to run visual steps, hunt bugs,
            solve challenges, and save your 105-day streak.
          </span>
          <button
            type="button"
            onClick={() => onRequireAuth?.()}
            className="rounded-full bg-apple-blue px-4 py-1.5 font-semibold text-white hover:bg-apple-bluehover"
          >
            Sign In to Participate
          </button>
        </div>
      )}

      {/* Spaced Repetition (+3d / +7d / +21d) Daily 2-Min Warmup */}
      {spacedReview && (
        <div className="rounded-3xl border border-[#7b61ff]/25 bg-gradient-to-r from-[#f8f6ff] via-white to-[#f4f8ff] p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#efeafd] px-3 py-1 text-[11px] font-bold text-[#6142e8]">
                <RefreshCw className="h-3.5 w-3.5" /> {spacedReview.intervalLabel} Spaced Recall
              </span>
              <span className="text-xs font-semibold text-apple-gray">
                Day {spacedReview.dayNumber}: {spacedReview.lessonTitle}
              </span>
            </div>
            <span className="text-[11px] font-medium text-apple-gray">Keep past patterns sharp</span>
          </div>

          <p className="mt-2.5 text-sm font-semibold text-apple-text">{spacedReview.question}</p>

          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {spacedReview.options.map((opt, idx) => {
              const answered = reviewPick !== null;
              const isRight = idx === spacedReview.correctIndex;
              const picked = idx === reviewPick;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    if (!requireAuth()) return;
                    setReviewPick(idx);
                  }}
                  className={`flex items-center justify-between rounded-xl border px-3 py-2 text-left text-xs transition ${
                    answered
                      ? isRight
                        ? 'border-[#248a3d] bg-[#e8f5e9] font-semibold text-[#1b692e]'
                        : picked
                          ? 'border-[#d70015] bg-[#ffe8ed] text-[#a61231]'
                          : 'border-black/[0.06] bg-white/70 text-apple-gray'
                      : 'border-black/[0.08] bg-white text-apple-text hover:border-[#6142e8]/50'
                  }`}
                >
                  <span>{opt}</span>
                  {answered && isRight && <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#248a3d]" />}
                </button>
              );
            })}
          </div>
          {reviewPick !== null && (
            <p className="mt-2.5 rounded-xl bg-white px-3.5 py-2 text-xs text-apple-gray">
              <strong className="text-[#6142e8]">Recall Note:</strong> {spacedReview.explanation}
            </p>
          )}
        </div>
      )}

      {/* 5-Second Pattern Detector (Before Coding) */}
      <div className="rounded-3xl border border-apple-line/80 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e8f1fd] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-apple-blue">
              <Sparkles className="h-3.5 w-3.5" /> 5-Second Pattern Detector
            </span>
            <span className="rounded-full bg-apple-bg px-3 py-1 font-mono text-[11px] font-semibold text-apple-text">
              {meta.constraints}
            </span>
          </div>
          {onJumpToStep2 && (
            <button
              type="button"
              onClick={onJumpToStep2}
              className="text-xs font-semibold text-apple-blue hover:underline"
            >
              Skip to Code Editor ↓
            </button>
          )}
        </div>

        <p className="mt-3 text-sm font-semibold text-apple-text">{meta.patternDetector.question}</p>
        <p className="mt-1 text-xs text-apple-gray">
          Prompt focus: <span className="font-medium text-apple-text">{lesson.practice.title}</span>
        </p>

        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {meta.patternDetector.options.map((opt, idx) => {
            const answered = patternPick !== null;
            const isRight = idx === meta.patternDetector.correctIndex;
            const isPicked = idx === patternPick;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  if (!requireAuth()) return;
                  setPatternPick(idx);
                }}
                className={`flex items-center justify-between rounded-2xl border px-3.5 py-2.5 text-left text-xs transition ${
                  answered
                    ? isRight
                      ? 'border-[#248a3d] bg-[#e8f5e9]/80 font-semibold text-[#175c28]'
                      : isPicked
                        ? 'border-[#d70015] bg-[#ffe8ed] text-[#a61231]'
                        : 'border-black/[0.06] bg-apple-bg/40 text-apple-gray'
                    : 'border-black/[0.08] bg-apple-bg/40 text-apple-text hover:bg-apple-bg'
                }`}
              >
                <span>{opt}</span>
                {answered && isRight && <CheckCircle2 className="h-4 w-4 shrink-0 text-[#248a3d]" />}
                {answered && isPicked && !isRight && <XCircle className="h-4 w-4 shrink-0 text-[#d70015]" />}
              </button>
            );
          })}
        </div>

        {patternPick !== null && (
          <div className="mt-3 flex flex-col gap-1.5 rounded-2xl bg-[#f5f9ff] px-4 py-3 text-xs text-apple-text">
            <div>
              <strong className="text-apple-blue">Target Big-O:</strong>{' '}
              <span className="font-mono font-semibold">{meta.patternDetector.targetComplexity}</span>
            </div>
            <div>
              <strong className="text-apple-blue">Core Invariant:</strong> {meta.patternDetector.invariant}
            </div>
          </div>
        )}
      </div>

      {/* Multi-Tool DSA Intuition & Debug Lab */}
      <div className="overflow-hidden rounded-3xl border border-apple-line/80 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-apple-line/70 bg-apple-bg px-5 py-3.5">
          <div className="flex items-center gap-2 text-sm font-semibold text-apple-text">
            <Cpu className="h-4 w-4 text-apple-blue" />
            <span>DSA Intuition, Debug &amp; Production Lab · Day {meta.day}</span>
          </div>

          <div className="flex flex-wrap gap-1 rounded-full bg-white/80 p-1">
            {([
              ['visualizer', 'Step Visualizer', Play],
              ['bughunt', 'Spot the Bug (60s)', Bug],
              ['parsons', 'Logic Blocks', Layers],
              ['tle', 'Will It TLE?', Gauge],
              ['tradeoffs', 'Trade-offs & Prod', GitBranch],
            ] as const).map(([key, label, Icon]) => (
              <button
                key={key}
                type="button"
                onClick={() => setActiveTab(key)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition ${
                  activeTab === key
                    ? 'bg-apple-text text-white'
                    : 'text-apple-gray hover:text-apple-text'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="p-5 sm:p-6">
          {/* TAB 1: Interactive Step-Through Dry-Run Visualizer */}
          {activeTab === 'visualizer' && currentFrame && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (!requireAuth()) return;
                      setIsPlaying(false);
                      setVisStepIdx((s) => Math.max(0, s - 1));
                    }}
                    disabled={safeFrameIdx === 0}
                    className="inline-flex h-8 items-center gap-1 rounded-full bg-apple-bg px-3 text-xs font-semibold disabled:opacity-40"
                  >
                    <SkipBack className="h-3.5 w-3.5" /> Back
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (!requireAuth()) return;
                      if (safeFrameIdx >= frames.length - 1) setVisStepIdx(0);
                      setIsPlaying((p) => !p);
                    }}
                    className="inline-flex h-8 items-center gap-1.5 rounded-full bg-apple-blue px-4 text-xs font-semibold text-white"
                  >
                    {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                    {isPlaying ? 'Pause' : 'Play Trace'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (!requireAuth()) return;
                      setIsPlaying(false);
                      setVisStepIdx((s) => Math.min(frames.length - 1, s + 1));
                    }}
                    disabled={safeFrameIdx >= frames.length - 1}
                    className="inline-flex h-8 items-center gap-1 rounded-full bg-apple-bg px-3 text-xs font-semibold disabled:opacity-40"
                  >
                    Step <SkipForward className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (!requireAuth()) return;
                      setIsPlaying(false);
                      setVisStepIdx(0);
                    }}
                    className="inline-flex h-8 items-center gap-1 rounded-full bg-apple-bg px-3 text-xs font-semibold text-apple-gray"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-semibold text-apple-gray">Test Input:</span>
                  <input
                    type="text"
                    value={visInput}
                    onChange={(e) => {
                      if (!requireAuth()) return;
                      setVisInput(e.target.value);
                      setVisStepIdx(0);
                      setIsPlaying(false);
                    }}
                    className="w-48 rounded-full border border-black/[0.1] bg-apple-bg/50 px-3 py-1 font-mono text-xs outline-none focus:border-apple-blue focus:bg-white sm:w-56"
                  />
                </div>
              </div>

              <div className="rounded-2xl bg-[#141417] p-5 text-white">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3 text-xs">
                  <span className="font-mono font-semibold text-[#56ccf2]">
                    Step {safeFrameIdx + 1} / {frames.length}: {currentFrame.headline}
                  </span>
                  <span className="text-white/60 uppercase tracking-wider text-[10px]">
                    {meta.visualKind.replace('-', ' ')}
                  </span>
                </div>

                <DsaVisualStage frame={currentFrame} />

                {/* Auxiliary Data Structure (Stack / Heap / Map / Prefix) */}
                {currentFrame.auxLabel && currentFrame.auxItems && (
                  <div className="mt-4 rounded-xl bg-white/[0.06] p-3">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-white/60">
                      {currentFrame.auxLabel}
                    </p>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {currentFrame.auxItems.map((item, idx) => (
                        <span
                          key={idx}
                          className="rounded-lg bg-white/10 px-2.5 py-1 font-mono text-xs text-[#56ccf2]"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* State Variables + Narrative */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3">
                  <p className="text-xs text-white/85">{currentFrame.explanation}</p>
                  <div className="flex flex-wrap gap-2">
                    {Object.entries(currentFrame.vars).map(([k, v]) => (
                      <span key={k} className="rounded-lg bg-white/10 px-2.5 py-1 font-mono text-[11px] text-white">
                        <span className="text-white/55">{k}:</span> {String(v)}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: Spot the Subtle Bug (60-Sec Drill) */}
          {activeTab === 'bughunt' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-semibold text-apple-text">{meta.bugHunt.title}</h3>
                  <p className="text-xs text-apple-gray">
                    Click the single line containing an interview-classic subtle bug before time runs out.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (!requireAuth()) return;
                      setBugSecondsLeft(60);
                      setBugTimerRunning((r) => !r);
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                      bugTimerRunning ? 'bg-[#fff3e0] text-[#b86e00]' : 'bg-apple-bg text-apple-text'
                    }`}
                  >
                    <Timer className="h-3.5 w-3.5" />
                    {bugTimerRunning ? `${bugSecondsLeft}s left` : 'Start 60s Drill'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (!requireAuth()) return;
                      setBugHintOpen((h) => !h);
                    }}
                    className="rounded-full bg-apple-bg px-3.5 py-1.5 text-xs font-semibold text-apple-blue"
                  >
                    {bugHintOpen ? 'Hide Hint' : 'Hint'}
                  </button>
                </div>
              </div>

              {bugHintOpen && (
                <div className="rounded-2xl bg-[#fff8e6] px-4 py-2.5 text-xs font-medium text-[#8a5300]">
                  <strong>Hint:</strong> {meta.bugHunt.hint}
                </div>
              )}

              <div className="overflow-hidden rounded-2xl bg-[#141417] p-3 font-mono text-xs text-white">
                {buggyCodeLines.map((lineText, idx) => {
                  const lineNum = idx + 1;
                  const picked = selectedBugLine === lineNum;
                  const isBug = lineNum === meta.bugHunt.bugLine;
                  return (
                    <button
                      key={lineNum}
                      type="button"
                      onClick={() => {
                        if (!requireAuth()) return;
                        setSelectedBugLine(lineNum);
                        if (isBug) setBugTimerRunning(false);
                      }}
                      className={`flex w-full items-center gap-3 rounded-lg px-3 py-1.5 text-left transition ${
                        picked
                          ? isBug
                            ? 'bg-[#248a3d]/35 text-[#6ee787]'
                            : 'bg-[#d70015]/30 text-[#ff8a98]'
                          : 'hover:bg-white/[0.08]'
                      }`}
                    >
                      <span className="w-5 shrink-0 select-none text-right text-white/40">{lineNum}</span>
                      <span className="whitespace-pre">{lineText || ' '}</span>
                    </button>
                  );
                })}
              </div>

              {selectedBugLine !== null && (
                <div
                  className={`rounded-2xl px-4 py-3 text-xs leading-relaxed ${
                    selectedBugLine === meta.bugHunt.bugLine
                      ? 'bg-[#e8f5e9] text-[#175c28]'
                      : 'bg-[#ffe8ed] text-[#a61231]'
                  }`}
                >
                  {selectedBugLine === meta.bugHunt.bugLine ? (
                    <>
                      <strong>Bug Caught on Line {selectedBugLine}!</strong> {meta.bugHunt.fixSummary}
                    </>
                  ) : (
                    <>
                      <strong>Line {selectedBugLine} looks fine.</strong> Re-check loop bounds, state updates, or base
                      conditions.
                    </>
                  )}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: Parsons Drag / Reorder Logic Blocks */}
          {activeTab === 'parsons' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-base font-semibold text-apple-text">{meta.parsons.prompt}</h3>
                  <p className="text-xs text-apple-gray">
                    Arrange the core algorithm steps from top to bottom using the arrows, then verify.
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (!requireAuth()) return;
                      setParsonsLines(deterministicShuffle(meta.parsons.orderedLines, meta.day));
                      setParsonsChecked(false);
                    }}
                    className="rounded-full bg-apple-bg px-3.5 py-1.5 text-xs font-semibold text-apple-gray"
                  >
                    Shuffle
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (!requireAuth()) return;
                      setParsonsChecked(true);
                    }}
                    className="rounded-full bg-apple-blue px-4 py-1.5 text-xs font-semibold text-white"
                  >
                    Verify Sequence
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                {parsonsLines.map((line, idx) => {
                  const isRight = parsonsChecked && line === meta.parsons.orderedLines[idx];
                  return (
                    <div
                      key={line}
                      className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-2.5 transition ${
                        parsonsChecked
                          ? isRight
                            ? 'border-[#248a3d] bg-[#e8f5e9]/70'
                            : 'border-[#d70015] bg-[#ffe8ed]'
                          : 'border-black/[0.08] bg-apple-bg/50'
                      }`}
                    >
                      <div className="flex items-center gap-3 overflow-x-auto">
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white text-[11px] font-bold text-apple-gray shadow-sm">
                          {idx + 1}
                        </span>
                        <code className="font-mono text-xs text-apple-text whitespace-pre">{line}</code>
                      </div>
                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => moveParsons(idx, -1)}
                          className="rounded-lg bg-white p-1.5 text-apple-gray shadow-sm disabled:opacity-30"
                          aria-label="Move block up"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === parsonsLines.length - 1}
                          onClick={() => moveParsons(idx, 1)}
                          className="rounded-lg bg-white p-1.5 text-apple-gray shadow-sm disabled:opacity-30"
                          aria-label="Move block down"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {parsonsChecked && (
                <p
                  className={`rounded-2xl px-4 py-2.5 text-xs font-semibold ${
                    parsonsCorrectCount === meta.parsons.orderedLines.length
                      ? 'bg-[#e8f5e9] text-[#248a3d]'
                      : 'bg-[#fff3e0] text-[#b86e00]'
                  }`}
                >
                  {parsonsCorrectCount === meta.parsons.orderedLines.length
                    ? 'All algorithm blocks in exact order! Ready to write cleanly in Step 2.'
                    : `${parsonsCorrectCount} / ${meta.parsons.orderedLines.length} blocks in the right slot.`}
                </p>
              )}
            </div>
          )}

          {/* TAB 4: Will It TLE? Interactive Constraint Sandbox */}
          {activeTab === 'tle' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-semibold text-apple-text">
                    Constraint &amp; Complexity Budget (~10^8 ops/sec)
                  </h3>
                  <p className="text-xs text-apple-gray">
                    Day {meta.day} Constraints: <strong className="font-mono text-apple-text">{meta.constraints}</strong> ·
                    Target: <strong className="font-mono text-apple-blue">{meta.patternDetector.targetComplexity}</strong>
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {N_SCALES.map((item, idx) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => setTleIdx(idx)}
                    className={`rounded-full px-3.5 py-1.5 font-mono text-xs font-semibold transition ${
                      tleIdx === idx ? 'bg-apple-blue text-white' : 'bg-apple-bg text-apple-text hover:bg-[#e5e5ea]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <div className="grid gap-2.5 sm:grid-cols-3">
                {(['O(log N)', 'O(N)', 'O(N log N)', 'O(N^2)', 'O(2^N)', 'O(N!)'] as const).map((comp) => {
                  const ops = estimateOps(comp, N_SCALES[tleIdx].n);
                  const passes = ops <= JUDGE_BUDGET;
                  return (
                    <div
                      key={comp}
                      className={`rounded-2xl border p-3.5 ${
                        passes ? 'border-[#248a3d]/30 bg-[#f0fbf3]' : 'border-[#d70015]/25 bg-[#fff5f6]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-sm font-bold text-apple-text">{comp}</span>
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            passes ? 'bg-[#248a3d] text-white' : 'bg-[#d70015] text-white'
                          }`}
                        >
                          {passes ? 'AC PASS' : 'TLE'}
                        </span>
                      </div>
                      <p className="mt-1.5 font-mono text-xs text-apple-gray">{formatOps(ops)}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 5: Brute Force -> Optimal + 45s Interview Narrative + Production Use Case */}
          {activeTab === 'tradeoffs' && (
            <div className="space-y-5">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-2xl border border-black/[0.06] bg-apple-bg/50 p-4">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#b86e00]">
                    1. Naive Brute Force
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-apple-text">{meta.tradeoffs.bruteForce}</p>
                </div>
                <div className="rounded-2xl border border-[#248a3d]/25 bg-[#f0fbf3] p-4">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#248a3d]">
                    2. Optimal Trade-off
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-apple-text">{meta.tradeoffs.optimal}</p>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-2xl border border-black/[0.06] bg-white p-4">
                  <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-apple-blue">
                    <Clock className="h-3.5 w-3.5" /> 45-Second Interview Explanation
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-apple-text">{meta.tradeoffs.interviewScript}</p>
                </div>

                <div className="rounded-2xl border border-black/[0.06] bg-white p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-apple-gray">Edge-Case Checklist</p>
                  <div className="mt-2 space-y-1.5">
                    {meta.tradeoffs.edgeCases.map((ec, idx) => (
                      <label key={idx} className="flex cursor-pointer items-center gap-2 text-xs text-apple-text">
                        <input
                          type="checkbox"
                          checked={Boolean(checkedEdges[idx])}
                          onChange={() => {
                            if (!requireAuth()) return;
                            setCheckedEdges((p) => ({ ...p, [idx]: !p[idx] }));
                          }}
                          className="h-3.5 w-3.5 accent-apple-blue"
                        />
                        <span className={checkedEdges[idx] ? 'line-through text-apple-gray' : ''}>{ec}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              <div className="rounded-2xl bg-[#141417] p-5 text-white">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#56ccf2]">
                  Under the Hood in Production
                </span>
                <h4 className="mt-2.5 text-sm font-semibold text-white">{meta.productionUseCase.system}</h4>
                <p className="mt-1 text-xs leading-relaxed text-white/80">{meta.productionUseCase.detail}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
