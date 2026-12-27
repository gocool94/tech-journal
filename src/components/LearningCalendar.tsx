import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Calendar as CalendarIcon,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  Lock,
  Plus,
  Sparkles,
  StickyNote,
  Trash2,
} from 'lucide-react';
import {
  CALENDAR_CATEGORIES,
  QUICK_BLOCK_TEMPLATES,
  addDaysIso,
  buildEventsIcs,
  findNextFreeSlot,
  findOverlappingBlocks,
  formatTime12h,
  loadLearningCalendar,
  minutesToTime,
  saveLearningCalendar,
  timeToMinutes,
  todayIsoDate,
  type CalendarBlockEvent,
  type CalendarEventCategory,
  type LearningCalendarState,
  type QuickBlockTemplate,
} from '../data/learningCalendar';
import { loadInterviewPrepState, type ScheduledInterview } from '../data/interviewSchedule';

type CalendarView = 'month' | 'day' | 'agenda';

const TIME_OPTIONS: string[] = Array.from({ length: 34 }, (_, idx) => {
  const totalMin = 6 * 60 + idx * 30;
  return minutesToTime(totalMin);
});

const DURATION_OPTIONS = [15, 30, 45, 60, 90, 120] as const;
const HOUR_SLOTS = Array.from({ length: 17 }, (_, idx) => `${String(6 + idx).padStart(2, '0')}:00`);

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;

function parseIsoParts(iso: string): { year: number; month: number; day: number } {
  const [y, m, d] = iso.split('-').map(Number);
  return { year: y || 2026, month: (m || 1) - 1, day: d || 1 };
}

function formatReadableDate(iso: string): string {
  const { year, month, day } = parseIsoParts(iso);
  return new Date(year, month, day).toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function buildMonthCells(viewYear: number, viewMonth: number): Array<{ iso: string; inMonth: boolean; dayNum: number }> {
  const firstDayOfWeek = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const cells: Array<{ iso: string; inMonth: boolean; dayNum: number }> = [];

  for (let i = 0; i < firstDayOfWeek; i++) {
    const dt = new Date(viewYear, viewMonth, 1 - (firstDayOfWeek - i));
    const iso = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
    cells.push({ iso, inMonth: false, dayNum: dt.getDate() });
  }

  for (let d = 1; d <= daysInMonth; d++) {
    const iso = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    cells.push({ iso, inMonth: true, dayNum: d });
  }

  const remainder = (7 - (cells.length % 7)) % 7;
  for (let i = 1; i <= remainder; i++) {
    const dt = new Date(viewYear, viewMonth, daysInMonth + i);
    const iso = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
    cells.push({ iso, inMonth: false, dayNum: dt.getDate() });
  }

  return cells;
}

function categoryMeta(cat: CalendarEventCategory) {
  return CALENDAR_CATEGORIES.find((c) => c.id === cat) ?? CALENDAR_CATEGORIES[0];
}

function readInterviewsArray(userId?: string | null): ScheduledInterview[] {
  const next = loadInterviewPrepState(userId).nextInterview;
  return next ? [next] : [];
}

export default function LearningCalendar({
  userId,
  variant = 'full',
  onOpenFullCalendar,
}: {
  userId?: string | null;
  variant?: 'full' | 'compact';
  onOpenFullCalendar?: () => void;
}) {
  const today = useMemo(() => todayIsoDate(), []);
  const [calState, setCalState] = useState<LearningCalendarState>(() => loadLearningCalendar(userId));
  const [interviews, setInterviews] = useState<ScheduledInterview[]>(
    () => readInterviewsArray(userId),
  );

  const [view, setView] = useState<CalendarView>('month');
  const [selectedDate, setSelectedDate] = useState<string>(today);
  const initParts = parseIsoParts(today);
  const [viewYear, setViewYear] = useState<number>(initParts.year);
  const [viewMonth, setViewMonth] = useState<number>(initParts.month);

  // Composer state
  const [composerOpen, setComposerOpen] = useState<boolean>(variant === 'full');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<CalendarEventCategory>('learning');
  const [startTime, setStartTime] = useState<string>(() => findNextFreeSlot(calState.events, today, 60, '09:00'));
  const [durationMin, setDurationMin] = useState<number>(60);
  const [blockSlot, setBlockSlot] = useState<boolean>(true);
  const [repeatMode, setRepeatMode] = useState<'once' | 'daily3' | 'weekdays5'>('once');
  const [notes, setNotes] = useState('');
  const [linkedUrl, setLinkedUrl] = useState<string>('');
  const [expandedNotesId, setExpandedNotesId] = useState<string | null>(null);
  const [noteSavedFlash, setNoteSavedFlash] = useState(false);

  const titleInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setCalState(loadLearningCalendar(userId));
    setInterviews(readInterviewsArray(userId));
  }, [userId]);

  useEffect(() => {
    const sync = () => {
      setCalState(loadLearningCalendar(userId));
      setInterviews(readInterviewsArray(userId));
    };
    window.addEventListener('tj:workspace-synced', sync);
    window.addEventListener('tj:interview-schedule-updated', sync);
    window.addEventListener('tj:calendar-updated', sync);
    return () => {
      window.removeEventListener('tj:workspace-synced', sync);
      window.removeEventListener('tj:interview-schedule-updated', sync);
      window.removeEventListener('tj:calendar-updated', sync);
    };
  }, [userId]);

  const persist = (next: LearningCalendarState) => {
    setCalState(next);
    saveLearningCalendar(next, userId);
  };

  // Merge user-scheduled blocks + auto-synced scheduled interviews into view helpers
  const interviewsByDate = useMemo(() => {
    const map = new Map<string, ScheduledInterview[]>();
    for (const iv of interviews) {
      if (!iv.interviewDate) continue;
      const arr = map.get(iv.interviewDate) ?? [];
      arr.push(iv);
      map.set(iv.interviewDate, arr);
    }
    return map;
  }, [interviews]);

  const eventsByDate = useMemo(() => {
    const map = new Map<string, CalendarBlockEvent[]>();
    for (const ev of calState.events) {
      const arr = map.get(ev.date) ?? [];
      arr.push(ev);
      map.set(ev.date, arr);
    }
    for (const arr of map.values()) {
      arr.sort((a, b) => a.startTime.localeCompare(b.startTime));
    }
    return map;
  }, [calState.events]);

  const selectedDayEvents = eventsByDate.get(selectedDate) ?? [];
  const selectedDayInterviews = interviewsByDate.get(selectedDate) ?? [];
  const selectedDayBlockedMins = selectedDayEvents
    .filter((e) => e.blocked)
    .reduce((acc, e) => acc + e.durationMin, 0);

  const conflicts = useMemo(
    () => (blockSlot ? findOverlappingBlocks(calState.events, selectedDate, startTime, durationMin) : []),
    [blockSlot, calState.events, selectedDate, startTime, durationMin],
  );

  const suggestedSlot = useMemo(
    () => findNextFreeSlot(calState.events, selectedDate, durationMin, '09:00'),
    [calState.events, selectedDate, durationMin],
  );

  const selectDate = (iso: string) => {
    setSelectedDate(iso);
    const { year, month } = parseIsoParts(iso);
    setViewYear(year);
    setViewMonth(month);
    const nextFree = findNextFreeSlot(calState.events, iso, durationMin, '09:00');
    setStartTime(nextFree);
  };

  const shiftMonth = (delta: number) => {
    const dt = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(dt.getFullYear());
    setViewMonth(dt.getMonth());
  };

  const applyTemplate = (tpl: QuickBlockTemplate) => {
    const free = findNextFreeSlot(calState.events, selectedDate, tpl.durationMin, '09:00');
    setTitle(tpl.title);
    setCategory(tpl.category);
    setDurationMin(tpl.durationMin);
    setStartTime(free);
    setBlockSlot(true);
    setNotes(tpl.notes);
    setLinkedUrl(tpl.linkedUrl);
    setComposerOpen(true);
    window.setTimeout(() => titleInputRef.current?.focus(), 30);
  };

  const handleAddEvent = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const cleanTitle = title.trim() || `${categoryMeta(category).label}`;
    const targetDates: string[] = [selectedDate];
    if (repeatMode === 'daily3') {
      targetDates.push(addDaysIso(selectedDate, 1), addDaysIso(selectedDate, 2));
    } else if (repeatMode === 'weekdays5') {
      let cur = selectedDate;
      while (targetDates.length < 5) {
        cur = addDaysIso(cur, 1);
        const { year, month, day } = parseIsoParts(cur);
        const dow = new Date(year, month, day).getDay();
        if (dow !== 0 && dow !== 6) targetDates.push(cur);
      }
    }

    const newEvents: CalendarBlockEvent[] = targetDates.map((dt, idx) => ({
      id: `cal-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
      date: dt,
      startTime,
      durationMin,
      category,
      title: cleanTitle,
      notes: notes.trim(),
      done: false,
      blocked: blockSlot,
      linkedUrl: linkedUrl.trim() || undefined,
      createdAt: new Date().toISOString(),
    }));

    const merged = [...calState.events, ...newEvents];
    persist({ ...calState, events: merged });
    setTitle('');
    setNotes('');
    setLinkedUrl('');
    setRepeatMode('once');
    setStartTime(findNextFreeSlot(merged, selectedDate, durationMin, startTime));
  };

  const toggleDone = (id: string) => {
    persist({
      ...calState,
      events: calState.events.map((ev) => (ev.id === id ? { ...ev, done: !ev.done } : ev)),
    });
  };

  const deleteEvent = (id: string) => {
    persist({
      ...calState,
      events: calState.events.filter((ev) => ev.id !== id),
    });
  };

  const postponeToTomorrow = (ev: CalendarBlockEvent) => {
    const nextDay = addDaysIso(ev.date, 1);
    const nextTime = findNextFreeSlot(calState.events, nextDay, ev.durationMin, ev.startTime);
    persist({
      ...calState,
      events: calState.events.map((item) =>
        item.id === ev.id ? { ...item, date: nextDay, startTime: nextTime } : item,
      ),
    });
  };

  const updateDailyNote = (val: string) => {
    const updatedNotes = { ...calState.dailyNotes };
    if (val.trim()) updatedNotes[selectedDate] = val;
    else delete updatedNotes[selectedDate];
    persist({ ...calState, dailyNotes: updatedNotes });
    setNoteSavedFlash(true);
    window.setTimeout(() => setNoteSavedFlash(false), 1200);
  };

  const exportIcs = (eventsToExport: CalendarBlockEvent[], filename: string) => {
    if (eventsToExport.length === 0) return;
    const ics = buildEventsIcs(eventsToExport);
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const monthCells = useMemo(() => buildMonthCells(viewYear, viewMonth), [viewYear, viewMonth]);
  const monthLabel = useMemo(
    () => new Date(viewYear, viewMonth, 1).toLocaleDateString(undefined, { month: 'long', year: 'numeric' }),
    [viewYear, viewMonth],
  );

  const upcomingEvents = useMemo(() => {
    return calState.events
      .filter((e) => e.date >= today)
      .slice()
      .sort((a, b) => a.date.localeCompare(b.date) || a.startTime.localeCompare(b.startTime));
  }, [calState.events, today]);

  const totalBlockedThisWeekMin = useMemo(() => {
    const end = addDaysIso(today, 6);
    return calState.events
      .filter((e) => e.blocked && e.date >= today && e.date <= end)
      .reduce((acc, e) => acc + e.durationMin, 0);
  }, [calState.events, today]);

  // Compact card variant shown in My Learning Overview tab
  if (variant === 'compact') {
    const todayBlocks = eventsByDate.get(today) ?? [];
    const todayIvs = interviewsByDate.get(today) ?? [];
    const quickTodayFree = findNextFreeSlot(calState.events, today, 60, '09:00');
    return (
      <section className="rounded-3xl border border-black/[0.07] bg-white p-5 shadow-xs sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/[0.06] pb-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#e8f1fd] text-apple-blue">
              <CalendarIcon className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-base font-bold text-apple-text sm:text-lg">
                Today&apos;s Study &amp; Interview Calendar
              </h2>
              <p className="text-xs text-apple-gray">
                {formatReadableDate(today)} · {todayBlocks.length} block{todayBlocks.length === 1 ? '' : 's'} scheduled ·{' '}
                {(totalBlockedThisWeekMin / 60).toFixed(1)}h blocked next 7 days
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                const tpl = QUICK_BLOCK_TEMPLATES[0];
                const nextEv: CalendarBlockEvent = {
                  id: `cal-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                  date: today,
                  startTime: quickTodayFree,
                  durationMin: 60,
                  category: 'practice',
                  title: tpl.title,
                  notes: tpl.notes,
                  done: false,
                  blocked: true,
                  linkedUrl: tpl.linkedUrl,
                  createdAt: new Date().toISOString(),
                };
                persist({ ...calState, events: [...calState.events, nextEv] });
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-apple-bg px-3.5 py-2 text-xs font-semibold text-apple-text hover:bg-[#e5e5ea]"
            >
              <Lock className="h-3.5 w-3.5 text-apple-blue" />
              Quick-Block {formatTime12h(quickTodayFree)}
            </button>
            {onOpenFullCalendar && (
              <button
                type="button"
                onClick={onOpenFullCalendar}
                className="inline-flex items-center gap-1.5 rounded-full bg-apple-text px-4 py-2 text-xs font-semibold text-white hover:bg-apple-blue"
              >
                Open Full Calendar &amp; Notes
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {todayIvs.map((iv, idx) => (
            <div key={`${iv.companyName}-${iv.interviewDate}-${idx}`} className="rounded-2xl border border-[#fecdd3] bg-[#fff1f2] p-3.5">
              <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-[#e11d48]">
                Synced Interview
              </span>
              <p className="mt-1.5 text-sm font-bold text-apple-text">{iv.companyName} · {iv.roleTitle}</p>
              <p className="text-xs text-[#881337]">{iv.roundType}</p>
            </div>
          ))}
          {todayBlocks.slice(0, 3).map((ev) => {
            const meta = categoryMeta(ev.category);
            return (
              <div
                key={ev.id}
                className={`flex items-start justify-between gap-2 rounded-2xl border p-3.5 ${
                  ev.done ? 'border-black/[0.06] bg-apple-bg/50 opacity-70' : meta.blockClass
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold">
                    <span>{formatTime12h(ev.startTime)}</span>
                    <span>· {ev.durationMin}m</span>
                    {ev.blocked && <Lock className="h-3 w-3 opacity-70" />}
                  </div>
                  <p className={`mt-1 truncate text-sm font-bold ${ev.done ? 'line-through' : ''}`}>
                    {ev.title}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => toggleDone(ev.id)}
                  aria-label="Toggle completed"
                  className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition ${
                    ev.done ? 'border-[#248a3d] bg-[#248a3d] text-white' : 'border-black/20 bg-white'
                  }`}
                >
                  {ev.done && <Check className="h-3.5 w-3.5" />}
                </button>
              </div>
            );
          })}
          {todayBlocks.length === 0 && todayIvs.length === 0 && (
            <div className="col-span-full flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-dashed border-black/15 bg-apple-bg/40 px-4 py-4">
              <p className="text-xs text-apple-gray">
                No study blocks scheduled for today yet. Block an hour for DSA, SQL, or interview prep — it takes one click.
              </p>
              {onOpenFullCalendar && (
                <button
                  type="button"
                  onClick={onOpenFullCalendar}
                  className="inline-flex items-center gap-1 rounded-full bg-apple-blue px-3.5 py-1.5 text-xs font-semibold text-white"
                >
                  <Plus className="h-3.5 w-3.5" /> Plan My Day
                </button>
              )}
            </div>
          )}
        </div>
      </section>
    );
  }

  return (
    <section className="space-y-5">
      {/* Calendar Header & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-black/[0.07] bg-white p-5 shadow-xs sm:p-6">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e8f1fd] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-apple-blue">
              <CalendarIcon className="h-3.5 w-3.5" /> Learning &amp; Interview Calendar
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#e8f5e9] px-3 py-1 text-[11px] font-semibold text-[#248a3d]">
              <Lock className="h-3 w-3" /> {(totalBlockedThisWeekMin / 60).toFixed(1)}h blocked next 7 days
            </span>
            {interviews.length > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#ffe8ed] px-3 py-1 text-[11px] font-semibold text-[#d91b42]">
                {interviews.length} interview{interviews.length === 1 ? '' : 's'} auto-synced
              </span>
            )}
          </div>
          <h2 className="text-xl font-bold tracking-tight text-apple-text sm:text-2xl">
            Schedule Learning, Block Focus Time &amp; Keep Daily Notes
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-2xl bg-apple-bg p-1">
            {([
              { id: 'month', label: 'Month Grid' },
              { id: 'day', label: 'Day Time-Blocker' },
              { id: 'agenda', label: 'Upcoming Agenda' },
            ] as const).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setView(tab.id)}
                className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                  view === tab.id ? 'bg-white text-apple-text shadow-xs' : 'text-apple-gray hover:text-apple-text'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => exportIcs(calState.events, 'techjournal-study-calendar.ics')}
            disabled={calState.events.length === 0}
            className="inline-flex items-center gap-1.5 rounded-full border border-black/[0.08] bg-white px-3.5 py-2 text-xs font-semibold text-apple-text hover:bg-apple-bg disabled:opacity-40"
          >
            <Download className="h-3.5 w-3.5" /> Export .ics
          </button>
        </div>
      </div>

      {/* Main Split Workspace: Left Calendar Canvas + Right Selected-Day Time Blocker & Notes */}
      <div className="grid gap-5 xl:grid-cols-12">
        {/* LEFT PANE: Month / Day Timeline / Agenda */}
        <div className="space-y-4 rounded-3xl border border-black/[0.07] bg-white p-4 shadow-xs sm:p-6 xl:col-span-7">
          {view === 'month' && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => shiftMonth(-1)}
                    aria-label="Previous month"
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-apple-bg text-apple-text hover:bg-[#e5e5ea]"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <h3 className="min-w-[160px] text-center text-base font-bold text-apple-text sm:text-lg">
                    {monthLabel}
                  </h3>
                  <button
                    type="button"
                    onClick={() => shiftMonth(1)}
                    aria-label="Next month"
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-apple-bg text-apple-text hover:bg-[#e5e5ea]"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => selectDate(today)}
                  className="rounded-full bg-[#e8f1fd] px-3 py-1 text-xs font-semibold text-apple-blue hover:bg-[#dbeafe]"
                >
                  Today
                </button>
              </div>

              <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-bold uppercase tracking-wider text-apple-gray">
                {WEEKDAYS.map((wd) => (
                  <div key={wd} className="py-1.5">
                    {wd}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-1.5">
                {monthCells.map((cell) => {
                  const dayEvents = eventsByDate.get(cell.iso) ?? [];
                  const dayIvs = interviewsByDate.get(cell.iso) ?? [];
                  const hasNote = Boolean(calState.dailyNotes[cell.iso]?.trim());
                  const blockedHrs =
                    dayEvents.filter((e) => e.blocked).reduce((s, e) => s + e.durationMin, 0) / 60;
                  const isToday = cell.iso === today;
                  const isSelected = cell.iso === selectedDate;

                  return (
                    <button
                      key={cell.iso}
                      type="button"
                      onClick={() => selectDate(cell.iso)}
                      className={`group flex min-h-[78px] flex-col items-stretch rounded-2xl border p-1.5 text-left transition sm:min-h-[96px] sm:p-2 ${
                        isSelected
                          ? 'border-apple-blue bg-[#f0f7ff] ring-2 ring-apple-blue/25'
                          : isToday
                            ? 'border-apple-blue/40 bg-[#f8fbff]'
                            : cell.inMonth
                              ? 'border-black/[0.06] bg-white hover:border-black/20'
                              : 'border-transparent bg-apple-bg/40 opacity-50 hover:opacity-80'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span
                          className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${
                            isToday
                              ? 'bg-apple-blue text-white'
                              : isSelected
                                ? 'text-apple-blue'
                                : 'text-apple-text'
                          }`}
                        >
                          {cell.dayNum}
                        </span>
                        <div className="flex items-center gap-1">
                          {hasNote && (
                            <StickyNote className="h-3 w-3 text-[#d97706]" aria-label="Has notes" />
                          )}
                          {blockedHrs > 0 && (
                            <span className="hidden rounded bg-black/[0.06] px-1 py-0.5 text-[9px] font-bold text-apple-text sm:inline">
                              {blockedHrs % 1 === 0 ? `${blockedHrs}h` : `${blockedHrs.toFixed(1)}h`}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="mt-1 space-y-1 overflow-hidden">
                        {dayIvs.slice(0, 1).map((iv, idx) => (
                          <div
                            key={`${iv.companyName}-${iv.interviewDate}-${idx}`}
                            className="truncate rounded-md bg-[#ffe8ed] px-1.5 py-0.5 text-[10px] font-bold text-[#d91b42]"
                          >
                            ★ {iv.companyName}
                          </div>
                        ))}
                        {dayEvents.slice(0, dayIvs.length ? 1 : 2).map((ev) => {
                          const meta = categoryMeta(ev.category);
                          return (
                            <div
                              key={ev.id}
                              className={`truncate rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${
                                ev.done ? 'bg-black/5 text-apple-gray line-through' : meta.badgeClass
                              }`}
                            >
                              {ev.startTime} {ev.title}
                            </div>
                          );
                        })}
                        {dayEvents.length + dayIvs.length > 2 && (
                          <p className="px-1 text-[9px] font-bold text-apple-gray">
                            +{dayEvents.length + dayIvs.length - 2} more
                          </p>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Legend */}
              <div className="flex flex-wrap items-center gap-3 border-t border-black/[0.06] pt-3 text-[11px] text-apple-gray">
                {CALENDAR_CATEGORIES.map((c) => (
                  <span key={c.id} className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: c.dotColor }} />
                    {c.label}
                  </span>
                ))}
              </div>
            </>
          )}

          {view === 'day' && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-base font-bold text-apple-text">
                    Day Time-Blocker · {formatReadableDate(selectedDate)}
                  </h3>
                  <p className="text-xs text-apple-gray">
                    Click any open hour slot to reserve &amp; block focus time right away.
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => selectDate(addDaysIso(selectedDate, -1))}
                    className="rounded-xl bg-apple-bg px-2.5 py-1.5 text-xs font-semibold hover:bg-[#e5e5ea]"
                  >
                    ← Prev Day
                  </button>
                  <button
                    type="button"
                    onClick={() => selectDate(addDaysIso(selectedDate, 1))}
                    className="rounded-xl bg-apple-bg px-2.5 py-1.5 text-xs font-semibold hover:bg-[#e5e5ea]"
                  >
                    Next Day →
                  </button>
                </div>
              </div>

              <div className="max-h-[540px] divide-y divide-black/[0.06] overflow-y-auto rounded-2xl border border-black/[0.07]">
                {HOUR_SLOTS.map((hourStr) => {
                  const slotStartMin = timeToMinutes(hourStr);
                  const slotEndMin = slotStartMin + 60;
                  const hourEvents = selectedDayEvents.filter((ev) => {
                    const s = timeToMinutes(ev.startTime);
                    const e = s + ev.durationMin;
                    return s < slotEndMin && e > slotStartMin;
                  });
                  const isBusy = hourEvents.some((e) => e.blocked);

                  return (
                    <div key={hourStr} className="flex min-h-[52px] items-stretch">
                      <div className="w-20 shrink-0 border-r border-black/[0.06] bg-apple-bg/40 px-2.5 py-2 text-right font-mono text-[11px] font-semibold text-apple-gray">
                        {formatTime12h(hourStr)}
                      </div>
                      <div className="flex flex-1 flex-wrap items-center gap-2 p-1.5">
                        {hourEvents.length === 0 ? (
                          <button
                            type="button"
                            onClick={() => {
                              setStartTime(hourStr);
                              setComposerOpen(true);
                              window.setTimeout(() => titleInputRef.current?.focus(), 30);
                            }}
                            className="flex w-full items-center justify-between rounded-xl px-3 py-1.5 text-left text-xs text-apple-gray/80 transition hover:bg-[#f0f7ff] hover:text-apple-blue"
                          >
                            <span>Open · Click to block {formatTime12h(hourStr)}</span>
                            <Plus className="h-3.5 w-3.5 opacity-60" />
                          </button>
                        ) : (
                          hourEvents.map((ev) => {
                            const meta = categoryMeta(ev.category);
                            const endMin = timeToMinutes(ev.startTime) + ev.durationMin;
                            return (
                              <div
                                key={ev.id}
                                className={`flex flex-1 items-center justify-between gap-2 rounded-xl px-3 py-2 text-xs ${
                                  ev.done ? 'bg-apple-bg text-apple-gray opacity-70' : meta.blockClass
                                }`}
                              >
                                <div className="min-w-0">
                                  <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold">
                                    <span>
                                      {formatTime12h(ev.startTime)}–{formatTime12h(minutesToTime(endMin))}
                                    </span>
                                    {ev.blocked && <Lock className="h-3 w-3" />}
                                  </div>
                                  <p className={`truncate font-semibold ${ev.done ? 'line-through' : ''}`}>
                                    {ev.title}
                                  </p>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => toggleDone(ev.id)}
                                  className={`rounded-lg px-2 py-1 text-[10px] font-bold ${
                                    ev.done ? 'bg-[#dcfce7] text-[#15803d]' : 'bg-white/80 text-apple-text'
                                  }`}
                                >
                                  {ev.done ? 'Done ✓' : 'Complete'}
                                </button>
                              </div>
                            );
                          })
                        )}
                        {isBusy && hourEvents.length > 0 && (
                          <span className="sr-only">Time slot blocked</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {view === 'agenda' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-apple-text">
                  Upcoming Schedule ({upcomingEvents.length + interviews.length})
                </h3>
                <span className="text-xs text-apple-gray">Chronological view from {formatReadableDate(today)}</span>
              </div>

              {upcomingEvents.length === 0 && interviews.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-black/15 p-8 text-center text-sm text-apple-gray">
                  No upcoming events yet. Use a 1-click template on the right to start time-blocking your week!
                </div>
              ) : (
                <div className="max-h-[540px] space-y-2 overflow-y-auto pr-1">
                  {interviews.map((iv, idx) => (
                    <div
                      key={`${iv.companyName}-${iv.interviewDate}-${idx}`}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#fecdd3] bg-[#fff1f2] p-3.5"
                    >
                      <div>
                        <span className="text-[11px] font-bold text-[#e11d48]">
                          {formatReadableDate(iv.interviewDate)} · Synced Interview
                        </span>
                        <p className="text-sm font-bold text-apple-text">
                          {iv.companyName} — {iv.roleTitle} ({iv.roundType})
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => selectDate(iv.interviewDate)}
                        className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#e11d48] shadow-2xs"
                      >
                        Plan Prep Day
                      </button>
                    </div>
                  ))}
                  {upcomingEvents.map((ev) => {
                    const meta = categoryMeta(ev.category);
                    return (
                      <div
                        key={ev.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-black/[0.07] bg-apple-bg/40 p-3.5"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
                            <span className="text-apple-text">{formatReadableDate(ev.date)}</span>
                            <span className="text-apple-blue">
                              {formatTime12h(ev.startTime)} ({ev.durationMin}m)
                            </span>
                            <span className={`rounded-full border px-2 py-0.5 text-[10px] ${meta.badgeClass}`}>
                              {meta.label}
                            </span>
                          </div>
                          <p className={`mt-1 text-sm font-bold text-apple-text ${ev.done ? 'line-through opacity-60' : ''}`}>
                            {ev.title}
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => selectDate(ev.date)}
                            className="rounded-xl bg-white px-2.5 py-1 text-xs font-semibold text-apple-text ring-1 ring-black/[0.07]"
                          >
                            View
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleDone(ev.id)}
                            className={`rounded-xl px-2.5 py-1 text-xs font-semibold ${
                              ev.done ? 'bg-[#dcfce7] text-[#15803d]' : 'bg-white text-apple-gray ring-1 ring-black/[0.07]'
                            }`}
                          >
                            {ev.done ? 'Done' : 'Mark Done'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        {/* RIGHT PANE: Selected Date Workbench, Time-Block Form & Daily Notes */}
        <div className="space-y-4 xl:col-span-5">
          {/* Selected Day Summary + Quick-Fill Templates */}
          <div className="rounded-3xl border border-black/[0.07] bg-white p-5 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/[0.06] pb-3.5">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-apple-blue">
                  Selected Date
                </p>
                <h3 className="text-lg font-bold text-apple-text">
                  {selectedDate === today ? `Today · ${formatReadableDate(selectedDate)}` : formatReadableDate(selectedDate)}
                </h3>
              </div>
              <div className="flex items-center gap-2">
                {selectedDayBlockedMins > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#f0f7ff] px-3 py-1 text-xs font-bold text-apple-blue">
                    <Clock className="h-3.5 w-3.5" /> {(selectedDayBlockedMins / 60).toFixed(1)}h blocked
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => setComposerOpen((v) => !v)}
                  className="inline-flex items-center gap-1 rounded-full bg-apple-text px-3 py-1.5 text-xs font-semibold text-white hover:bg-apple-blue"
                >
                  <Plus className="h-3.5 w-3.5" /> {composerOpen ? 'Hide Form' : 'Block Time'}
                </button>
              </div>
            </div>

            {/* 1-Click Quick Templates */}
            <div className="mt-3">
              <p className="text-[11px] font-bold uppercase tracking-wider text-apple-gray">
                1-Click Templates
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {QUICK_BLOCK_TEMPLATES.map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => applyTemplate(tpl)}
                    className="inline-flex items-center gap-1 rounded-full border border-black/[0.08] bg-apple-bg/70 px-3 py-1 text-[11px] font-semibold text-apple-text transition hover:border-apple-blue hover:bg-[#f0f7ff] hover:text-apple-blue"
                  >
                    <Sparkles className="h-3 w-3 text-apple-blue" /> {tpl.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Schedule & Block Form */}
            {composerOpen && (
              <form onSubmit={handleAddEvent} className="mt-4 space-y-3 rounded-2xl bg-apple-bg/60 p-4">
                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-apple-gray">
                    What to learn, practice, or do
                  </label>
                  <input
                    ref={titleInputRef}
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g., Google Graph DP + 2 SQL Window queries"
                    className="mt-1 w-full rounded-xl border border-black/[0.08] bg-white px-3 py-2 text-xs font-medium text-apple-text outline-none focus:border-apple-blue"
                  />
                </div>

                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-apple-gray">Type</span>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {CALENDAR_CATEGORIES.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setCategory(c.id)}
                        className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold transition ${
                          category === c.id
                            ? 'border-apple-text bg-apple-text text-white'
                            : c.badgeClass
                        }`}
                      >
                        {c.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="text-[11px] font-bold uppercase tracking-wider text-apple-gray">Start Time</label>
                    <select
                      value={startTime}
                      onChange={(e) => setStartTime(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-black/[0.08] bg-white px-2.5 py-1.5 text-xs font-semibold text-apple-text outline-none"
                    >
                      {TIME_OPTIONS.map((t) => (
                        <option key={t} value={t}>
                          {formatTime12h(t)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-[11px] font-bold uppercase tracking-wider text-apple-gray">Duration</label>
                    <select
                      value={durationMin}
                      onChange={(e) => setDurationMin(Number(e.target.value))}
                      className="mt-1 w-full rounded-xl border border-black/[0.08] bg-white px-2.5 py-1.5 text-xs font-semibold text-apple-text outline-none"
                    >
                      {DURATION_OPTIONS.map((d) => (
                        <option key={d} value={d}>
                          {d} minutes
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="text-[11px] font-bold uppercase tracking-wider text-apple-gray">Repeat</label>
                    <select
                      value={repeatMode}
                      onChange={(e) => setRepeatMode(e.target.value as 'once' | 'daily3' | 'weekdays5')}
                      className="mt-1 w-full rounded-xl border border-black/[0.08] bg-white px-2.5 py-1.5 text-xs font-semibold text-apple-text outline-none"
                    >
                      <option value="once">Just this day</option>
                      <option value="daily3">Next 3 days</option>
                      <option value="weekdays5">Next 5 weekdays</option>
                    </select>
                  </div>

                  <div className="flex items-end pb-1">
                    <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-apple-text">
                      <input
                        type="checkbox"
                        checked={blockSlot}
                        onChange={(e) => setBlockSlot(e.target.checked)}
                        className="h-4 w-4 rounded accent-apple-blue"
                      />
                      Block calendar slot
                    </label>
                  </div>
                </div>

                {conflicts.length > 0 && (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#fde68a] bg-[#fffbeb] px-3 py-2 text-[11px] text-[#92400e]">
                    <span>
                      Heads up: overlaps <strong>{formatTime12h(conflicts[0].startTime)}</strong> ({conflicts[0].title}).
                    </span>
                    <button
                      type="button"
                      onClick={() => setStartTime(suggestedSlot)}
                      className="rounded-lg bg-[#d97706] px-2.5 py-1 font-bold text-white hover:bg-[#b45309]"
                    >
                      Use Free {formatTime12h(suggestedSlot)}
                    </button>
                  </div>
                )}

                <div>
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Optional notes, checklist items, or links..."
                    className="w-full rounded-xl border border-black/[0.08] bg-white px-3 py-2 text-xs text-apple-text outline-none focus:border-apple-blue"
                  />
                </div>

                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-apple-blue px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-apple-bluehover"
                >
                  <Lock className="h-3.5 w-3.5" />
                  Save &amp; Block Calendar
                </button>
              </form>
            )}

            {/* Events on Selected Day */}
            <div className="mt-4 space-y-2.5">
              {selectedDayInterviews.map((iv, idx) => (
                <div key={`${iv.companyName}-${iv.interviewDate}-${idx}`} className="rounded-2xl border border-[#fecdd3] bg-[#fff1f2] p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold text-[#e11d48]">
                      Synced Interview Date
                    </span>
                    <Link to="/my-learning?tab=resume&mode=confidence" className="text-[11px] font-bold text-[#e11d48] hover:underline">
                      Open Prep Kit →
                    </Link>
                  </div>
                  <p className="mt-1.5 text-sm font-bold text-apple-text">
                    {iv.companyName} · {iv.roleTitle}
                  </p>
                  <p className="text-xs text-[#881337]">{iv.roundType}</p>
                </div>
              ))}

              {selectedDayEvents.length === 0 && selectedDayInterviews.length === 0 ? (
                <p className="rounded-2xl bg-apple-bg/50 p-4 text-center text-xs text-apple-gray">
                  Free day! Click any template above or fill the quick scheduler to block study time.
                </p>
              ) : (
                selectedDayEvents.map((ev) => {
                  const meta = categoryMeta(ev.category);
                  const endStr = formatTime12h(minutesToTime(timeToMinutes(ev.startTime) + ev.durationMin));
                  const showNote = expandedNotesId === ev.id;
                  return (
                    <div
                      key={ev.id}
                      className={`rounded-2xl border p-3.5 transition ${
                        ev.done ? 'border-black/[0.06] bg-apple-bg/50 opacity-75' : meta.blockClass
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10px] font-bold">
                            <span>
                              {formatTime12h(ev.startTime)} – {endStr}
                            </span>
                            <span>({ev.durationMin}m)</span>
                            {ev.blocked && <Lock className="h-3 w-3" />}
                          </div>
                          <p className={`mt-1 text-sm font-bold ${ev.done ? 'line-through' : ''}`}>{ev.title}</p>
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => toggleDone(ev.id)}
                            aria-label="Toggle completed"
                            className={`flex h-7 w-7 items-center justify-center rounded-full border transition ${
                              ev.done
                                ? 'border-[#248a3d] bg-[#248a3d] text-white'
                                : 'border-black/15 bg-white text-apple-gray hover:text-apple-text'
                            }`}
                          >
                            {ev.done ? <Check className="h-3.5 w-3.5" /> : <CheckCircle2 className="h-3.5 w-3.5" />}
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteEvent(ev.id)}
                            aria-label="Delete block"
                            className="flex h-7 w-7 items-center justify-center rounded-full bg-white/70 text-apple-gray hover:bg-[#ffe8ed] hover:text-[#d91b42]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      {(ev.notes || ev.linkedUrl) && (
                        <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px]">
                          {ev.notes && (
                            <button
                              type="button"
                              onClick={() => setExpandedNotesId(showNote ? null : ev.id)}
                              className="font-semibold underline-offset-2 hover:underline"
                            >
                              {showNote ? 'Hide note' : 'Read note'}
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => postponeToTomorrow(ev)}
                            className="font-semibold opacity-80 hover:underline"
                          >
                            Move +1d
                          </button>
                          {ev.linkedUrl && (
                            <Link to={ev.linkedUrl} className="ml-auto font-bold hover:underline">
                              Launch →
                            </Link>
                          )}
                        </div>
                      )}

                      {showNote && ev.notes && (
                        <p className="mt-2 whitespace-pre-wrap rounded-xl bg-white/80 p-2.5 text-xs text-apple-text">
                          {ev.notes}
                        </p>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Warm Daily Study & Interview Notes Scratchpad */}
          <div className="rounded-3xl border border-[#fde68a] bg-[#fffdf2] p-5 shadow-xs">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <StickyNote className="h-4 w-4 text-[#d97706]" />
                <h4 className="text-sm font-bold text-[#78350f]">
                  Daily Notes · {formatReadableDate(selectedDate)}
                </h4>
              </div>
              {noteSavedFlash && (
                <span className="rounded-full bg-[#dcfce7] px-2.5 py-0.5 text-[10px] font-bold text-[#15803d]">
                  Saved ✓
                </span>
              )}
            </div>
            <p className="mt-1 text-[11px] text-[#92400e]">
              Jot down concepts learned today, weak patterns to review, or tomorrow&apos;s priorities.
            </p>
            <textarea
              rows={5}
              value={calState.dailyNotes[selectedDate] ?? ''}
              onChange={(e) => updateDailyNote(e.target.value)}
              placeholder={`Write study notes, key formulas, or daily checklist for ${selectedDate}...`}
              className="mt-3 w-full rounded-2xl border border-[#fde68a] bg-white p-3 text-xs leading-relaxed text-apple-text outline-none focus:border-[#d97706]"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
