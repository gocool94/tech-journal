import { Cpu, HardDrive, Timer } from 'lucide-react';
import type { ComplexityEstimate } from '../lib/complexityAnalyzer';

export default function ComplexityBadgeBar({
  runtimeMs,
  complexity,
}: {
  runtimeMs?: number;
  complexity: ComplexityEstimate;
}) {
  const formattedRuntime =
    runtimeMs === undefined
      ? null
      : runtimeMs < 1
        ? `${runtimeMs.toFixed(2)} ms`
        : `${Math.round(runtimeMs)} ms`;

  return (
    <div className="grid gap-2 sm:grid-cols-3">
      {formattedRuntime !== null && (
        <div className="flex items-center gap-2.5 rounded-2xl border border-black/[0.06] bg-white px-3.5 py-2.5 shadow-2xs">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#e6f7f5] text-[#008c7a]">
            <Timer className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-wider text-apple-gray">Runtime</p>
            <p className="font-mono text-sm font-bold text-apple-text">{formattedRuntime}</p>
          </div>
        </div>
      )}

      <div
        title={complexity.timeReason}
        className="flex items-center gap-2.5 rounded-2xl border border-black/[0.06] bg-white px-3.5 py-2.5 shadow-2xs"
      >
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#e8f1fd] text-apple-blue">
          <Cpu className="h-4 w-4" />
        </span>
        <div className="min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-wider text-apple-gray">Time Complexity</p>
          <p className="truncate font-mono text-sm font-bold text-apple-blue">{complexity.time}</p>
          <p className="truncate text-[10px] text-apple-gray">{complexity.timeReason}</p>
        </div>
      </div>

      <div
        title={complexity.spaceReason}
        className="flex items-center gap-2.5 rounded-2xl border border-black/[0.06] bg-white px-3.5 py-2.5 shadow-2xs"
      >
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#f3e8ff] text-[#6d28d9]">
          <HardDrive className="h-4 w-4" />
        </span>
        <div className="min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-wider text-apple-gray">Space Complexity</p>
          <p className="truncate font-mono text-sm font-bold text-[#6d28d9]">{complexity.space}</p>
          <p className="truncate text-[10px] text-apple-gray">{complexity.spaceReason}</p>
        </div>
      </div>
    </div>
  );
}
