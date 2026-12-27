import { CheckCircle2, Clock, Cpu, HardDrive, Loader2, Timer, Zap } from 'lucide-react';
import { motion } from 'framer-motion';
import type { ComplexityEstimate } from '../lib/complexityAnalyzer';
import { useStagedLoadingOption, type StagedEvalProgress } from '../lib/stagedRun';

export function LoadingOptionToggle({ compact = false }: { compact?: boolean }) {
  const [staged, setStaged] = useStagedLoadingOption();
  return (
    <button
      type="button"
      onClick={() => setStaged(!staged)}
      title={
        staged
          ? '5-second step-by-step analysis enabled (Runtime -> Time -> Space). Click for Instant.'
          : 'Instant results enabled. Click to enable 5-second step-by-step loading.'
      }
      className={`inline-flex items-center gap-1 rounded-full border font-semibold transition ${
        compact ? 'px-2.5 py-0.5 text-[10px]' : 'px-2.5 py-1 text-[11px]'
      } ${
        staged
          ? 'border-[#bfdbfe] bg-[#eff6ff] text-apple-blue hover:bg-[#dbeafe]'
          : 'border-black/[0.08] bg-white text-apple-gray hover:text-apple-text'
      }`}
    >
      {staged ? <Clock className="h-3 w-3" /> : <Zap className="h-3 w-3 text-[#eab308]" />}
      <span>{staged ? '5s Analysis' : 'Instant'}</span>
    </button>
  );
}

export default function ComplexityBadgeBar({
  runtimeMs,
  complexity,
  staging,
}: {
  runtimeMs?: number;
  complexity: ComplexityEstimate;
  staging?: StagedEvalProgress;
}) {
  const stage = staging ? staging.stage : 4;
  const isEvaluating = Boolean(staging?.active && stage < 4);

  const showRuntime = stage >= 1;
  const showTime = stage >= 2;
  const showSpace = stage >= 3;

  const formattedRuntime =
    runtimeMs === undefined
      ? null
      : runtimeMs < 1
        ? `${runtimeMs.toFixed(2)} ms`
        : `${Math.round(runtimeMs)} ms`;

  return (
    <div className="space-y-2.5">
      {isEvaluating && staging && (
        <div className="rounded-2xl border border-[#bfdbfe] bg-[#f0f7ff] px-3.5 py-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 font-semibold text-apple-blue">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              {staging.statusLabel}
            </span>
            <span className="font-mono text-[11px] font-bold text-apple-text">
              {staging.remainingSec.toFixed(1)}s
            </span>
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#0071e3] to-[#30d158] transition-all duration-150"
              style={{ width: `${staging.progressPct}%` }}
            />
          </div>
        </div>
      )}

      <div className="grid gap-2 sm:grid-cols-3">
        {formattedRuntime !== null && (
          showRuntime ? (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28 }}
              className="flex items-center gap-2.5 rounded-2xl border border-black/[0.06] bg-white px-3.5 py-2.5 shadow-2xs"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#e6f7f5] text-[#008c7a]">
                <Timer className="h-4 w-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-apple-gray">
                  <span>Runtime</span>
                  {isEvaluating && <CheckCircle2 className="h-3 w-3 text-[#2cbb5d]" />}
                </p>
                <p className="font-mono text-sm font-bold text-apple-text">{formattedRuntime}</p>
              </div>
            </motion.div>
          ) : (
            <div className="flex items-center gap-2.5 rounded-2xl border border-dashed border-black/10 bg-apple-bg/50 px-3.5 py-2.5">
              <Loader2 className="h-4 w-4 shrink-0 animate-spin text-[#008c7a]" />
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-wider text-apple-gray">Runtime</p>
                <p className="text-xs font-medium text-apple-gray">Measuring...</p>
              </div>
            </div>
          )
        )}

        {showTime ? (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28 }}
            title={complexity.timeReason}
            className="flex items-center gap-2.5 rounded-2xl border border-black/[0.06] bg-white px-3.5 py-2.5 shadow-2xs"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#e8f1fd] text-apple-blue">
              <Cpu className="h-4 w-4" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-apple-gray">
                <span>Time Complexity</span>
                {isEvaluating && <CheckCircle2 className="h-3 w-3 text-[#2cbb5d]" />}
              </p>
              <p className="truncate font-mono text-sm font-bold text-apple-blue">{complexity.time}</p>
              <p className="truncate text-[10px] text-apple-gray">{complexity.timeReason}</p>
            </div>
          </motion.div>
        ) : (
          <div className="flex items-center gap-2.5 rounded-2xl border border-dashed border-black/10 bg-apple-bg/50 px-3.5 py-2.5">
            {stage === 1 ? (
              <Loader2 className="h-4 w-4 shrink-0 animate-spin text-apple-blue" />
            ) : (
              <Cpu className="h-4 w-4 shrink-0 text-apple-gray/50" />
            )}
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-wider text-apple-gray">Time Complexity</p>
              <p className="text-xs font-medium text-apple-gray">
                {stage === 1 ? 'Analyzing AST & loops...' : 'Queued...'}
              </p>
            </div>
          </div>
        )}

        {showSpace ? (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28 }}
            title={complexity.spaceReason}
            className="flex items-center gap-2.5 rounded-2xl border border-black/[0.06] bg-white px-3.5 py-2.5 shadow-2xs"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#f3e8ff] text-[#6d28d9]">
              <HardDrive className="h-4 w-4" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-apple-gray">
                <span>Space Complexity</span>
                {isEvaluating && <CheckCircle2 className="h-3 w-3 text-[#2cbb5d]" />}
              </p>
              <p className="truncate font-mono text-sm font-bold text-[#6d28d9]">{complexity.space}</p>
              <p className="truncate text-[10px] text-apple-gray">{complexity.spaceReason}</p>
            </div>
          </motion.div>
        ) : (
          <div className="flex items-center gap-2.5 rounded-2xl border border-dashed border-black/10 bg-apple-bg/50 px-3.5 py-2.5">
            {stage === 2 ? (
              <Loader2 className="h-4 w-4 shrink-0 animate-spin text-[#6d28d9]" />
            ) : (
              <HardDrive className="h-4 w-4 shrink-0 text-apple-gray/50" />
            )}
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-wider text-apple-gray">Space Complexity</p>
              <p className="text-xs font-medium text-apple-gray">
                {stage === 2 ? 'Inspecting memory...' : 'Queued...'}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
