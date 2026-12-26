import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw, Sparkles } from 'lucide-react';
import type { Problem } from '../data/problems';

interface TraceFrame {
  step: number;
  lineHint: string;
  arrayValues: Array<string | number>;
  pointers: Record<number, string[]>;
  highlightedIndices: number[];
  memoryMap: Record<string, string>;
  note: string;
}

function buildTraceFramesForProblem(problem: Problem): TraceFrame[] {
  const firstArg = problem.tests[0]?.input?.[0];
  const sampleArr: Array<string | number> = Array.isArray(firstArg)
    ? firstArg.slice(0, 8).map((v) => (typeof v === 'object' ? JSON.stringify(v) : (v as string | number)))
    : typeof firstArg === 'string'
      ? firstArg.slice(0, 8).split('')
      : [2, 7, 11, 15];

  const meta = `${problem.category} ${problem.pattern ?? ''} ${problem.title}`.toLowerCase();

  if (/binary|search|rotated|peak|bound/.test(meta)) {
    const frames: TraceFrame[] = [];
    let lo = 0;
    let hi = Math.max(0, sampleArr.length - 1);
    let step = 0;
    while (lo <= hi && step < 6) {
      const mid = Math.floor((lo + hi) / 2);
      frames.push({
        step,
        lineHint: 'mid = lo + (hi - lo) // 2',
        arrayValues: sampleArr,
        pointers: {
          [lo]: ['lo'],
          [mid]: lo === mid ? ['lo', 'mid'] : hi === mid ? ['mid', 'hi'] : ['mid'],
          [hi]: lo === hi ? ['lo', 'hi'] : mid === hi ? ['mid', 'hi'] : ['hi'],
        },
        highlightedIndices: [mid],
        memoryMap: { lo: String(lo), mid: String(mid), hi: String(hi), [`arr[${mid}]`]: String(sampleArr[mid]) },
        note: `Check middle index ${mid} (${sampleArr[mid]}); discard half of the remaining range.`,
      });
      if (lo === hi) break;
      lo = mid + 1;
      step += 1;
    }
    return frames;
  }

  if (/two pointer|window|palindrome|container|water|sort|subarray/.test(meta)) {
    const frames: TraceFrame[] = [];
    const maxSteps = Math.min(sampleArr.length, 5);
    for (let step = 0; step < maxSteps; step++) {
      const l = Math.min(step, Math.max(0, sampleArr.length - 2));
      const r = Math.min(sampleArr.length - 1, l + 2);
      frames.push({
        step,
        lineHint: 'update window / advance pointer [L..R]',
        arrayValues: sampleArr,
        pointers: {
          [l]: ['L'],
          [r]: l === r ? ['L', 'R'] : ['R'],
        },
        highlightedIndices: Array.from({ length: Math.max(1, r - l + 1) }, (_, k) => l + k),
        memoryMap: { L: String(l), R: String(r), windowSize: String(r - l + 1) },
        note: `Active slice covers indices [${l}..${r}] (${sampleArr.slice(l, r + 1).join(', ')}). Check constraint before advancing.`,
      });
    }
    return frames;
  }

  // Default HashMap / Linear Scan Pass
  const seen: Record<string, string> = {};
  return sampleArr.map((val, idx) => {
    const key = String(val);
    seen[key] = `idx ${idx}`;
    return {
      step: idx,
      lineHint: `for i, val in enumerate(input): # i = ${idx}`,
      arrayValues: sampleArr,
      pointers: { [idx]: ['i'] },
      highlightedIndices: [idx],
      memoryMap: { ...seen },
      note: `Inspect index ${idx} (value = ${key}); update HashMap / running state in O(1) lookup time.`,
    };
  });
}

export default function CodeTraceVisualizer({ problem }: { problem: Problem }) {
  const frames = useMemo(() => buildTraceFramesForProblem(problem), [problem]);
  const [stepIdx, setStepIdx] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    setStepIdx(0);
    setPlaying(false);
  }, [problem.id]);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setStepIdx((prev) => {
        if (prev + 1 >= frames.length) {
          setPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 1100);
    return () => window.clearInterval(id);
  }, [playing, frames.length]);

  const frame = frames[Math.min(stepIdx, frames.length - 1)];
  if (!frame) return null;

  return (
    <div className="space-y-4 rounded-2xl border border-[#7b61ff]/25 bg-gradient-to-br from-[#faf5ff] via-white to-[#eff6ff] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/[0.06] pb-3">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#6d28d9]">
            <Sparkles className="h-3.5 w-3.5" /> Interactive Trace Visualizer
          </span>
          <p className="text-[11px] text-apple-gray">
            Step through sample pointers &amp; HashMap state ({problem.pattern ?? problem.topic})
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setStepIdx((s) => Math.max(0, s - 1));
            }}
            disabled={stepIdx === 0}
            className="rounded-lg bg-white p-1.5 text-apple-text shadow-2xs disabled:opacity-40"
            title="Step Back"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="inline-flex items-center gap-1 rounded-lg bg-[#6d28d9] px-3 py-1.5 text-[11px] font-semibold text-white"
          >
            {playing ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
            {playing ? 'Pause' : 'Play'}
          </button>
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setStepIdx((s) => Math.min(frames.length - 1, s + 1));
            }}
            disabled={stepIdx >= frames.length - 1}
            className="rounded-lg bg-white p-1.5 text-apple-text shadow-2xs disabled:opacity-40"
            title="Step Forward"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setStepIdx(0);
            }}
            className="rounded-lg bg-white p-1.5 text-apple-gray shadow-2xs hover:text-apple-text"
            title="Reset Trace"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Execution Hint Strip */}
      <div className="flex items-center justify-between rounded-xl bg-[#0e111b] px-3.5 py-2 font-mono text-[11px] text-[#7ee787]">
        <span>{frame.lineHint}</span>
        <span className="text-white/60">
          Step {stepIdx + 1}/{frames.length}
        </span>
      </div>

      {/* Array Cells + Pointer Badges */}
      <div className="overflow-x-auto pb-1">
        <div className="inline-flex min-w-full items-end gap-2 pt-5">
          {frame.arrayValues.map((val, idx) => {
            const active = frame.highlightedIndices.includes(idx);
            const ptrs = frame.pointers[idx] ?? [];
            return (
              <div key={idx} className="relative flex min-w-[46px] flex-1 flex-col items-center">
                {ptrs.length > 0 && (
                  <span className="mb-1 rounded-full bg-[#6d28d9] px-2 py-0.5 font-mono text-[9.5px] font-bold text-white">
                    {ptrs.join(',')}
                  </span>
                )}
                <div
                  className={`flex h-11 w-full items-center justify-center rounded-xl border font-mono text-xs font-bold transition ${
                    active
                      ? 'border-[#6d28d9] bg-[#f3e8ff] text-[#5b21b6] shadow-sm'
                      : 'border-black/10 bg-white text-apple-text'
                  }`}
                >
                  {String(val)}
                </div>
                <span className="mt-1 font-mono text-[9.5px] text-apple-gray">[{idx}]</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Variables & Memory Frame */}
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-black/[0.06] bg-white p-3 text-xs">
          <p className="text-[10.5px] font-bold uppercase tracking-wider text-apple-gray">Variables / Map State</p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {Object.entries(frame.memoryMap).map(([k, v]) => (
              <span key={k} className="rounded-lg bg-apple-bg px-2 py-0.5 font-mono text-[11px] text-apple-text">
                <strong>{k}:</strong> {v}
              </span>
            ))}
          </div>
        </div>
        <div className="rounded-xl border border-black/[0.06] bg-white p-3 text-xs">
          <p className="text-[10.5px] font-bold uppercase tracking-wider text-[#6d28d9]">Step Invariant</p>
          <p className="mt-1 text-[11.5px] leading-snug text-apple-text">{frame.note}</p>
        </div>
      </div>
    </div>
  );
}
