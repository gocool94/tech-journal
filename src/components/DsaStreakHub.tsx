import { useMemo, useState } from 'react';
import { Check, Copy, Download, Flame, Grid3X3, Share2, X } from 'lucide-react';
import type { Lesson } from '../data/sharedPractices';

const DATES_STORAGE_KEY = 'tj:dsa105:dates';

export function recordDsaCompletionDate(lessonId: string) {
  try {
    const raw = localStorage.getItem(DATES_STORAGE_KEY);
    const map = raw ? (JSON.parse(raw) as Record<string, string>) : {};
    if (!map[lessonId]) {
      map[lessonId] = new Date().toISOString().slice(0, 10);
      localStorage.setItem(DATES_STORAGE_KEY, JSON.stringify(map));
    }
  } catch {
    // Ignore storage issues
  }
}

export function loadDsaCompletionDates(): Record<string, string> {
  try {
    const raw = localStorage.getItem(DATES_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, string>) : {};
  } catch {
    return {};
  }
}

export default function DsaStreakHub({
  lessons,
  currentLesson,
  completedIds,
  streakDays,
  onSelectLesson,
  courseTitle = '105 Days of Python DSA',
  unitLabel = 'Day',
}: {
  lessons: Lesson[];
  currentLesson: Lesson;
  completedIds: Set<string>;
  streakDays: number;
  onSelectLesson: (lessonId: string) => void;
  courseTitle?: string;
  unitLabel?: string;
}) {
  const [openGrid, setOpenGrid] = useState(false);
  const [openShare, setOpenShare] = useState(false);
  const [copied, setCopied] = useState(false);

  const completedCount = useMemo(
    () => lessons.filter((l) => completedIds.has(l.id)).length,
    [lessons, completedIds],
  );
  const pct = Math.round((completedCount / Math.max(1, lessons.length)) * 100);

  const shareText = `${unitLabel} ${currentLesson.number} / ${lessons.length} (${currentLesson.stage ?? courseTitle}) — ${completedCount} checkpoints cleared (${pct}%) on TechJournal ${courseTitle}!`;

  const copyPost = async () => {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  const downloadBadgePng = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 960;
    canvas.height = 500;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const grad = ctx.createLinearGradient(0, 0, 960, 500);
    grad.addColorStop(0, '#0f172a');
    grad.addColorStop(1, '#0b3a66');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 960, 500);

    ctx.fillStyle = '#56ccf2';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText(`TECHJOURNAL · ${courseTitle.toUpperCase()}`, 56, 78);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 54px sans-serif';
    ctx.fillText(`${unitLabel} ${currentLesson.number} / ${lessons.length} Milestone`, 56, 152);

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '24px sans-serif';
    ctx.fillText(currentLesson.title.slice(0, 56), 56, 200);

    // Draw compact 105-day grid squares
    lessons.forEach((l, i) => {
      const col = i % 21;
      const row = Math.floor(i / 21);
      const x = 56 + col * 40;
      const y = 250 + row * 36;
      const done = completedIds.has(l.id);
      ctx.fillStyle = done ? '#30d158' : l.id === currentLesson.id ? '#2997ff' : 'rgba(255,255,255,0.12)';
      ctx.fillRect(x, y, 30, 26);
    });

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText(`Completed: ${completedCount}/${lessons.length} (${pct}%)   |   Streak: ${streakDays}d`, 56, 462);

    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = `techjournal-dsa-day-${currentLesson.number}.png`;
    a.click();
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-black/[0.06] bg-apple-bg/70 px-4 py-2.5 text-xs">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5 font-semibold text-apple-text">
            <Flame className={`h-4 w-4 ${streakDays > 0 ? 'text-[#ff9500]' : 'text-apple-gray'}`} />
            {streakDays}d Streak
          </span>
          <span className="text-apple-gray">
            <strong className="text-apple-text">{completedCount}</strong> / {lessons.length} {unitLabel}s Cleared ({pct}%)
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setOpenGrid((o) => !o)}
            className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 font-semibold text-apple-text shadow-sm hover:bg-[#f2f4f8]"
          >
            <Grid3X3 className="h-3.5 w-3.5 text-apple-blue" /> {openGrid ? 'Hide Heatmap' : `${lessons.length}-${unitLabel} Heatmap`}
          </button>
          <button
            type="button"
            onClick={() => setOpenShare(true)}
            className="inline-flex items-center gap-1.5 rounded-full bg-apple-text px-3.5 py-1 font-semibold text-white hover:bg-apple-blue"
          >
            <Share2 className="h-3.5 w-3.5" /> Share Streak Card
          </button>
        </div>
      </div>

      {openGrid && (
        <div className="rounded-2xl border border-black/[0.06] bg-white p-4 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 text-xs">
            <span className="font-semibold text-apple-text">{lessons.length}-{unitLabel} Completion Map</span>
            <div className="flex items-center gap-3 text-[11px] text-apple-gray">
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-sm bg-[#30d158]" /> Done
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-sm bg-apple-blue" /> Current
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-sm bg-apple-bg" /> Upcoming
              </span>
            </div>
          </div>

          <div className="grid grid-cols-15 gap-1 sm:grid-cols-21" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(22px, 1fr))' }}>
            {lessons.map((l) => {
              const done = completedIds.has(l.id);
              const cur = l.id === currentLesson.id;
              return (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => onSelectLesson(l.id)}
                  title={`${unitLabel} ${l.number}: ${l.title}`}
                  className={`flex h-6 items-center justify-center rounded text-[10px] font-bold transition ${
                    cur
                      ? 'bg-apple-blue text-white ring-2 ring-apple-blue/40'
                      : done
                        ? 'bg-[#30d158] text-white'
                        : 'bg-apple-bg text-apple-gray hover:bg-[#e5e5ea]'
                  }`}
                >
                  {l.number}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {openShare && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3">
              <h3 className="text-lg font-semibold text-apple-text">Share Your {courseTitle} Milestone</h3>
              <button
                type="button"
                onClick={() => setOpenShare(false)}
                className="rounded-full bg-apple-bg p-1.5 text-apple-gray"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="rounded-2xl bg-gradient-to-br from-[#0f172a] to-[#0b3a66] p-5 text-white">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#56ccf2]">
                TechJournal · {courseTitle}
              </p>
              <p className="mt-2 text-2xl font-bold">
                {unitLabel} {currentLesson.number} / {lessons.length}
              </p>
              <p className="mt-1 text-xs text-white/80">{currentLesson.title}</p>
              <div className="mt-4 flex items-center gap-4 text-xs font-semibold">
                <span className="text-[#30d158]">{completedCount} {unitLabel}s Done ({pct}%)</span>
                <span className="text-[#ffd60a]">{streakDays}d Active Streak</span>
              </div>
            </div>

            <div className="mt-4 rounded-2xl bg-apple-bg p-3 text-xs text-apple-text">{shareText}</div>

            <div className="mt-4 flex flex-wrap justify-end gap-2">
              <button
                type="button"
                onClick={() => void copyPost()}
                className="inline-flex items-center gap-1.5 rounded-full bg-apple-bg px-4 py-2 text-xs font-semibold text-apple-text hover:bg-[#e5e5ea]"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-[#248a3d]" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Copied Post!' : 'Copy Post Text'}
              </button>
              <button
                type="button"
                onClick={downloadBadgePng}
                className="btn btn-primary !py-2 text-xs"
              >
                <Download className="h-3.5 w-3.5" /> Download Progress PNG
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
