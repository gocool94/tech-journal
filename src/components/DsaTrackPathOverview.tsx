import { useState } from 'react';
import { ChevronDown, ChevronUp, Compass } from 'lucide-react';
import type { Lesson } from '../data/sharedPractices';

function PhaseMiniSchematic({ phaseIdx }: { phaseIdx: number }) {
  // Compact problem-visual SVG icon per phase family so learners see the entire 13-phase progression visually
  if (phaseIdx <= 1) {
    // Phases 1-2: Sliding Window / Pointers L <-> R
    return (
      <svg viewBox="0 0 88 30" className="h-7 w-20">
        <rect x="4" y="8" width="16" height="14" rx="3" fill="#e8f1fd" stroke="#0071e3" strokeWidth="1.2" />
        <rect x="24" y="6" width="40" height="18" rx="4" fill="#0071e3" fillOpacity="0.16" stroke="#0071e3" strokeWidth="1.5" />
        <rect x="68" y="8" width="16" height="14" rx="3" fill="#e8f1fd" stroke="#0071e3" strokeWidth="1.2" />
        <text x="44" y="18" textAnchor="middle" fontSize="8" fontWeight="700" fill="#0071e3" fontFamily="monospace">
          L .. R
        </text>
      </svg>
    );
  }
  if (phaseIdx === 2 || phaseIdx === 3) {
    // Searching / Sorting / Hash Buckets
    return (
      <svg viewBox="0 0 88 30" className="h-7 w-20">
        <rect x="8" y="16" width="10" height="10" rx="2" fill="#248a3d" fillOpacity="0.3" stroke="#248a3d" />
        <rect x="22" y="11" width="10" height="15" rx="2" fill="#0071e3" fillOpacity="0.35" stroke="#0071e3" />
        <rect x="36" y="7" width="10" height="19" rx="2" fill="#0071e3" />
        <rect x="50" y="4" width="10" height="22" rx="2" fill="#e8f1fd" stroke="#0071e3" />
        <rect x="64" y="13" width="10" height="13" rx="2" fill="#e8f1fd" stroke="#0071e3" />
      </svg>
    );
  }
  if (phaseIdx === 4 || phaseIdx === 5) {
    // Linked List / Stack LIFO
    return (
      <svg viewBox="0 0 88 30" className="h-7 w-20">
        <rect x="4" y="9" width="18" height="12" rx="3" fill="#e8f1fd" stroke="#0071e3" />
        <line x1="22" y1="15" x2="33" y2="15" stroke="#0071e3" strokeWidth="1.5" />
        <rect x="33" y="9" width="18" height="12" rx="3" fill="#0071e3" />
        <line x1="51" y1="15" x2="62" y2="15" stroke="#0071e3" strokeWidth="1.5" />
        <rect x="62" y="9" width="18" height="12" rx="3" fill="#e8f1fd" stroke="#0071e3" />
      </svg>
    );
  }
  if (phaseIdx === 6 || phaseIdx === 7) {
    // Trees & Heaps
    return (
      <svg viewBox="0 0 88 30" className="h-7 w-20">
        <line x1="44" y1="7" x2="26" y2="21" stroke="#0071e3" strokeWidth="1.4" />
        <line x1="44" y1="7" x2="62" y2="21" stroke="#0071e3" strokeWidth="1.4" />
        <circle cx="44" cy="7" r="5" fill="#0071e3" />
        <circle cx="26" cy="21" r="5" fill="#e8f1fd" stroke="#0071e3" strokeWidth="1.4" />
        <circle cx="62" cy="21" r="5" fill="#30d158" fillOpacity="0.3" stroke="#248a3d" strokeWidth="1.4" />
      </svg>
    );
  }
  if (phaseIdx === 8 || phaseIdx === 9) {
    // Graphs & Backtracking Web
    return (
      <svg viewBox="0 0 88 30" className="h-7 w-20">
        <line x1="18" y1="15" x2="42" y2="6" stroke="#7b61ff" strokeWidth="1.4" />
        <line x1="18" y1="15" x2="42" y2="24" stroke="#7b61ff" strokeWidth="1.4" />
        <line x1="42" y1="6" x2="68" y2="15" stroke="#7b61ff" strokeWidth="1.4" />
        <line x1="42" y1="24" x2="68" y2="15" stroke="#7b61ff" strokeWidth="1.4" />
        <circle cx="18" cy="15" r="4.5" fill="#7b61ff" />
        <circle cx="42" cy="6" r="4.5" fill="#f3e8ff" stroke="#7b61ff" strokeWidth="1.3" />
        <circle cx="42" cy="24" r="4.5" fill="#f3e8ff" stroke="#7b61ff" strokeWidth="1.3" />
        <circle cx="68" cy="15" r="4.5" fill="#30d158" />
      </svg>
    );
  }
  // DP Grids, Greedy & Bits
  return (
    <svg viewBox="0 0 88 30" className="h-7 w-20">
      <rect x="14" y="4" width="18" height="10" rx="2" fill="#e8f5e9" stroke="#248a3d" />
      <rect x="35" y="4" width="18" height="10" rx="2" fill="#e8f5e9" stroke="#248a3d" />
      <rect x="56" y="4" width="18" height="10" rx="2" fill="#e8f1fd" stroke="#0071e3" />
      <rect x="14" y="17" width="18" height="10" rx="2" fill="#e8f5e9" stroke="#248a3d" />
      <rect x="35" y="17" width="18" height="10" rx="2" fill="#0071e3" />
      <rect x="56" y="17" width="18" height="10" rx="2" fill="#e5e5ea" stroke="#a1a1aa" />
    </svg>
  );
}

export default function DsaTrackPathOverview({
  stages,
  lessons,
  currentStage,
  completedIds,
  onSelectStage,
  unitLabel = 'Days',
  subtitle = 'See how every topic in this learning track progresses visually from fundamentals to mastery.',
}: {
  stages: string[];
  lessons: Lesson[];
  currentStage?: string;
  completedIds: Set<string>;
  onSelectStage: (stage: string, firstLessonId: string) => void;
  unitLabel?: string;
  subtitle?: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="rounded-3xl border border-black/[0.06] bg-white shadow-sm">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between gap-3 px-5 py-3.5 text-left"
      >
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#e8f1fd] text-apple-blue">
            <Compass className="h-4 w-4" />
          </span>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-apple-blue">
              Visual Learning Track · {stages.length} Phases
            </p>
            <p className="text-xs text-apple-gray">
              {subtitle}
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-apple-bg px-3 py-1 text-xs font-semibold text-apple-text">
          {open ? 'Hide Path Map' : 'Explore Path Map'}
          {open ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
        </span>
      </button>

      {open && (
        <div className="grid gap-3 border-t border-black/[0.05] p-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {stages.map((st, idx) => {
            const group = lessons.filter((l) => l.stage === st);
            const done = group.filter((l) => completedIds.has(l.id)).length;
            const active = st === currentStage;
            const startDay = group[0]?.number ?? 1;
            const endDay = group[group.length - 1]?.number ?? startDay;
            return (
              <button
                key={st}
                type="button"
                onClick={() => {
                  if (group[0]) {
                    onSelectStage(st, group[0].id);
                    setOpen(false);
                  }
                }}
                className={`flex flex-col justify-between rounded-2xl border p-4 text-left transition ${
                  active
                    ? 'border-apple-blue bg-[#f0f7ff] shadow-sm'
                    : 'border-black/[0.07] bg-apple-bg/40 hover:bg-apple-bg'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="rounded-full bg-white px-2.5 py-0.5 font-mono text-[10px] font-bold text-apple-blue shadow-sm">
                    {unitLabel} {startDay}–{endDay}
                  </span>
                  <PhaseMiniSchematic phaseIdx={idx} />
                </div>
                <p className="mt-2.5 text-xs font-semibold leading-snug text-apple-text">{st}</p>
                <div className="mt-3 flex items-center justify-between text-[11px] text-apple-gray">
                  <span>
                    {done}/{group.length} cleared
                  </span>
                  <span className="font-semibold text-apple-blue">{active ? 'Current →' : 'Open →'}</span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
