import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Bell,
  BookOpen,
  Calendar,
  Calendar as CalendarIcon,
  CalendarPlus,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Code2,
  Copy,
  Download,
  ExternalLink,
  Flame,
  GitCommitHorizontal,
  GraduationCap,
  ListTodo,
  Lock,
  MapPin,
  Mic,
  Palette,
  Plus,
  Repeat,
  Search,
  Share2,
  ShieldCheck,
  SlidersHorizontal,
  StickyNote,
  Target,
  Trash2,
  TrendingUp,
  Users,
  Video,
  X,
} from 'lucide-react';
import {
  CALENDAR_CATEGORIES,
  GOOGLE_CALENDAR_COLORS,
  GOOGLE_EVENT_KINDS,
  QUICK_BLOCK_TEMPLATES,
  RECURRENCE_OPTIONS,
  REMINDER_OPTIONS,
  addDaysIso,
  buildAccountabilityShareText,
  buildEventsIcs,
  buildGoogleCalendarTemplateUrl,
  expandRecurrenceDates,
  findNextFreeSlot,
  findOverlappingBlocks,
  formatTime12h,
  generateMeetingRoomUrl,
  generateWeeklyBlueprintProposals,
  loadLearningCalendar,
  minutesToTime,
  saveLearningCalendar,
  startOfWeekIso,
  timeToMinutes,
  todayIsoDate,
  type CalendarBlockEvent,
  type CalendarEventCategory,
  type CalendarRecurrenceRule,
  type CalendarSubtask,
  type GoogleCalendarEventKind,
  type LearningCalendarState,
  type QuickBlockTemplate,
  type WeeklyBlueprintProposal,
} from '../data/learningCalendar';
import { loadInterviewPrepState, type ScheduledInterview } from '../data/interviewSchedule';
import { loadLearningSportState } from '../data/learningSport';
import { loadPlannerProfile } from '../data/planner2027';
import { problems } from '../data/problems';
import { getDueFlashcards } from '../data/flashcards';
import { useAuth } from '../lib/auth';
import { streak, useProgress } from '../lib/progress';
import { readAllSubmissions } from '../lib/submissions';
import { useMistakeLedger } from '../lib/mistakeLedger';
import {
  applyStreakFreezeShield,
  computePeakFocusInsights,
  computeSkillRadar,
  computeWeeklyReviewAndShields,
} from '../lib/learningAnalytics';
import {
  computeDailyProductivityReport,
  recordDailyActivity,
  removeDailyActivity,
  toLocalDateKey,
  useDailyActivity,
  type DailyProductivityReport,
  type LearnedDigestItem,
} from '../lib/dailyActivity';

type CalendarView = 'month' | 'week' | 'day' | 'agenda' | 'insights';

const TIME_OPTIONS: string[] = Array.from({ length: 48 }, (_, idx) => minutesToTime(idx * 30));
const DURATION_OPTIONS = [15, 30, 45, 60, 90, 120, 180] as const;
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

function formatShortDay(iso: string): { wd: string; num: number; monthShort: string } {
  const { year, month, day } = parseIsoParts(iso);
  const dt = new Date(year, month, day);
  return {
    wd: dt.toLocaleDateString(undefined, { weekday: 'short' }),
    num: day,
    monthShort: dt.toLocaleDateString(undefined, { month: 'short' }),
  };
}

function buildMonthCells(viewYear: number, viewMonth: number): Array<{ iso: string; inMonth: boolean; dayNum: number }> {
  const firstDayOfWeek = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const cells: Array<{ iso: string; inMonth: boolean; dayNum: number }> = [];

  for (let i = 0; i < firstDayOfWeek; i++) {
    const dt = new Date(viewYear, viewMonth, 1 - (firstDayOfWeek - i));
    cells.push({ iso: toLocalDateKey(dt), inMonth: false, dayNum: dt.getDate() });
  }
  for (let d = 1; d <= daysInMonth; d++) {
    const iso = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    cells.push({ iso, inMonth: true, dayNum: d });
  }
  const remainder = (7 - (cells.length % 7)) % 7;
  for (let i = 1; i <= remainder; i++) {
    const dt = new Date(viewYear, viewMonth, daysInMonth + i);
    cells.push({ iso: toLocalDateKey(dt), inMonth: false, dayNum: dt.getDate() });
  }
  return cells;
}

function resolveColorStyle(ev: CalendarBlockEvent) {
  if (ev.color) {
    const found = GOOGLE_CALENDAR_COLORS.find((c) => c.hex.toLowerCase() === ev.color?.toLowerCase());
    if (found) return found;
  }
  const cat = CALENDAR_CATEGORIES.find((c) => c.id === ev.category) ?? CALENDAR_CATEGORIES[0];
  return (
    GOOGLE_CALENDAR_COLORS.find((c) => c.hex.toLowerCase() === cat.dotColor.toLowerCase()) ??
    GOOGLE_CALENDAR_COLORS[0]
  );
}

function resolveKindBadge(ev: CalendarBlockEvent): { label: string; kind: GoogleCalendarEventKind } {
  const kind: GoogleCalendarEventKind =
    ev.eventKind ??
    (ev.category === 'todo'
      ? 'task'
      : ev.category === 'interview'
        ? 'interview'
        : ev.category === 'learning' || ev.category === 'practice'
          ? 'focus'
          : 'event');
  const found = GOOGLE_EVENT_KINDS.find((k) => k.id === kind);
  return { label: found?.label ?? 'Event', kind };
}

function readInterviewsArray(userId?: string | null): ScheduledInterview[] {
  const next = loadInterviewPrepState(userId).nextInterview;
  return next ? [next] : [];
}

function learnedIcon(kind: LearnedDigestItem['kind']) {
  switch (kind) {
    case 'problem-solved':
    case 'problem-attempt':
      return Code2;
    case 'lesson-done':
    case 'lesson-watch':
      return GraduationCap;
    case 'cert-exam':
      return Award;
    case 'mock-interview':
    case 'meeting-done':
      return Video;
    case 'github':
      return GitCommitHorizontal;
    case 'roadmap':
      return Target;
    case 'manual-study':
      return BookOpen;
    default:
      return CheckCircle2;
  }
}

function learnedChipClass(kind: LearnedDigestItem['kind']): string {
  switch (kind) {
    case 'problem-solved':
      return 'bg-[#e6f7f5] text-[#008c7a] border-[#99f6e4]';
    case 'problem-attempt':
      return 'bg-[#f1f5f9] text-[#475569] border-[#cbd5e1]';
    case 'lesson-done':
    case 'lesson-watch':
      return 'bg-[#e8f1fd] text-[#0071e3] border-[#bfdbfe]';
    case 'cert-exam':
      return 'bg-[#fef3c7] text-[#b45309] border-[#fde68a]';
    case 'mock-interview':
    case 'meeting-done':
      return 'bg-[#ffe8ed] text-[#d91b42] border-[#fecdd3]';
    case 'github':
      return 'bg-[#f3e8ff] text-[#6d28d9] border-[#ddd6fe]';
    case 'manual-study':
      return 'bg-[#fff7ed] text-[#c2410c] border-[#fed7aa]';
    default:
      return 'bg-[#dcfce7] text-[#15803d] border-[#bbf7d0]';
  }
}

function scoreRingColor(score: number): string {
  if (score >= 85) return '#16a34a';
  if (score >= 65) return '#0071e3';
  if (score >= 40) return '#d97706';
  return '#64748b';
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
  const user = useAuth();
  const progressState = useProgress();
  const dailyStore = useDailyActivity(userId);
  const mistakes = useMistakeLedger(userId);

  const [calState, setCalState] = useState<LearningCalendarState>(() => loadLearningCalendar(userId));
  const [interviews, setInterviews] = useState<ScheduledInterview[]>(() => readInterviewsArray(userId));
  const [submissionsMap, setSubmissionsMap] = useState(() => readAllSubmissions());
  const [interviewState, setInterviewState] = useState(() => loadInterviewPrepState(userId));
  const [sportState, setSportState] = useState(() => loadLearningSportState(userId));
  const [plannerProfile, setPlannerProfile] = useState(() => loadPlannerProfile(userId));

  // Auto-Plan Week modal + Insights states
  const [autoPlanOpen, setAutoPlanOpen] = useState(false);
  const [proposals, setProposals] = useState<WeeklyBlueprintProposal[]>([]);
  const [acceptedPropIds, setAcceptedPropIds] = useState<Record<string, boolean>>({});
  const [shareCopied, setShareCopied] = useState(false);
  const [shieldTick, setShieldTick] = useState(0);

  const problemLookup = useMemo(() => {
    const map = new Map<string, { title: string; category: string; difficulty: string }>();
    for (const pr of problems) {
      map.set(pr.id, { title: pr.title, category: pr.category, difficulty: pr.difficulty });
    }
    return map;
  }, []);

  const [view, setView] = useState<CalendarView>('month');
  const [selectedDate, setSelectedDate] = useState<string>(today);
  const initParts = parseIsoParts(today);
  const [viewYear, setViewYear] = useState<number>(initParts.year);
  const [viewMonth, setViewMonth] = useState<number>(initParts.month);
  const [kindFilter, setKindFilter] = useState<'all' | GoogleCalendarEventKind>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Quick "+ Create" dropdown
  const [createMenuOpen, setCreateMenuOpen] = useState(false);

  // Full Google Calendar Modal State (create or edit)
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [eventKind, setEventKind] = useState<GoogleCalendarEventKind>('task');
  const [title, setTitle] = useState('');
  const [eventDate, setEventDate] = useState(today);
  const [allDay, setAllDay] = useState(false);
  const [startTime, setStartTime] = useState('09:00');
  const [durationMin, setDurationMin] = useState<number>(60);
  const [category, setCategory] = useState<CalendarEventCategory>('todo');
  const [color, setColor] = useState('#7c3aed');
  const [location, setLocation] = useState('');
  const [meetingLink, setMeetingLink] = useState('');
  const [attendeesInput, setAttendeesInput] = useState('');
  const [attendees, setAttendees] = useState<string[]>([]);
  const [recurrence, setRecurrence] = useState<CalendarRecurrenceRule>('none');
  const [reminderMin, setReminderMin] = useState<number | null>(10);
  const [availability, setAvailability] = useState<'busy' | 'free'>('busy');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('medium');
  const [subtaskInput, setSubtaskInput] = useState('');
  const [subtasks, setSubtasks] = useState<CalendarSubtask[]>([]);
  const [notes, setNotes] = useState('');
  const [linkedUrl, setLinkedUrl] = useState('');

  // Manual "What I Learnt" Offline Study Log inline form
  const [manualOpen, setManualOpen] = useState(false);
  const [manualTitle, setManualTitle] = useState('');
  const [manualCategory, setManualCategory] = useState('Concept / Reading');
  const [manualMinutes, setManualMinutes] = useState(30);

  const [expandedEventId, setExpandedEventId] = useState<string | null>(null);
  const [noteSavedFlash, setNoteSavedFlash] = useState(false);

  const titleInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setCalState(loadLearningCalendar(userId));
    setInterviews(readInterviewsArray(userId));
    setSubmissionsMap(readAllSubmissions());
    setInterviewState(loadInterviewPrepState(userId));
    setSportState(loadLearningSportState(userId));
    setPlannerProfile(loadPlannerProfile(userId));
  }, [userId]);

  useEffect(() => {
    const sync = () => {
      setCalState(loadLearningCalendar(userId));
      setInterviews(readInterviewsArray(userId));
      setSubmissionsMap(readAllSubmissions());
      setInterviewState(loadInterviewPrepState(userId));
      setSportState(loadLearningSportState(userId));
      setPlannerProfile(loadPlannerProfile(userId));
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

  // Filtered events
  const filteredEvents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return calState.events.filter((ev) => {
      if (kindFilter !== 'all' && resolveKindBadge(ev).kind !== kindFilter) return false;
      if (q) {
        const hay = `${ev.title} ${ev.notes} ${ev.location || ''} ${(ev.attendees || []).join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [calState.events, kindFilter, searchQuery]);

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
    for (const ev of filteredEvents) {
      const arr = map.get(ev.date) ?? [];
      arr.push(ev);
      map.set(ev.date, arr);
    }
    for (const arr of map.values()) {
      arr.sort((a, b) => {
        if (a.allDay && !b.allDay) return -1;
        if (!a.allDay && b.allDay) return 1;
        return a.startTime.localeCompare(b.startTime);
      });
    }
    return map;
  }, [filteredEvents]);

  // Productivity report for Selected Date + Today
  const selectedDayReport: DailyProductivityReport = useMemo(
    () =>
      computeDailyProductivityReport({
        date: selectedDate,
        today,
        progressState,
        calendarState: calState,
        dailyStore,
        submissionsMap,
        interviewState,
        sportState,
        plannerProfile,
        problemLookup,
      }),
    [selectedDate, today, progressState, calState, dailyStore, submissionsMap, interviewState, sportState, plannerProfile, problemLookup],
  );

  // 7-day rolling window ending Today (or around selectedDate's week)
  const weekStartIso = useMemo(() => startOfWeekIso(selectedDate), [selectedDate]);
  const weekDaysIso = useMemo(
    () => Array.from({ length: 7 }, (_, i) => addDaysIso(weekStartIso, i)),
    [weekStartIso],
  );

  const weeklyScores = useMemo(
    () =>
      weekDaysIso.map((iso) =>
        computeDailyProductivityReport({
          date: iso,
          today,
          progressState,
          calendarState: calState,
          dailyStore,
          submissionsMap,
          interviewState,
          sportState,
          plannerProfile,
          problemLookup,
        }),
      ),
    [weekDaysIso, today, progressState, calState, dailyStore, submissionsMap, interviewState, sportState, plannerProfile, problemLookup],
  );

  // Month productivity map for dot indicators on month cells
  const monthCells = useMemo(() => buildMonthCells(viewYear, viewMonth), [viewYear, viewMonth]);
  const monthScoreByDate = useMemo(() => {
    const map = new Map<string, number>();
    for (const cell of monthCells) {
      if (!cell.inMonth) continue;
      const rep = computeDailyProductivityReport({
        date: cell.iso,
        today,
        progressState,
        calendarState: calState,
        dailyStore,
        submissionsMap,
        interviewState,
        sportState,
        plannerProfile,
        problemLookup,
      });
      if (rep.score > 0) map.set(cell.iso, rep.score);
    }
    return map;
  }, [monthCells, today, progressState, calState, dailyStore, submissionsMap, interviewState, sportState, plannerProfile, problemLookup]);

  const selectedDayEvents = eventsByDate.get(selectedDate) ?? [];
  const selectedDayInterviews = interviewsByDate.get(selectedDate) ?? [];

  const conflicts = useMemo(
    () =>
      availability === 'busy' && !allDay
        ? findOverlappingBlocks(calState.events, eventDate, startTime, durationMin, editingId ?? undefined)
        : [],
    [availability, allDay, calState.events, eventDate, startTime, durationMin, editingId],
  );

  const suggestedSlot = useMemo(
    () => findNextFreeSlot(calState.events, eventDate, durationMin, '09:00'),
    [calState.events, eventDate, durationMin],
  );

  const selectDate = (iso: string) => {
    setSelectedDate(iso);
    const { year, month } = parseIsoParts(iso);
    setViewYear(year);
    setViewMonth(month);
  };

  const shiftPeriod = (delta: number) => {
    if (view === 'month') {
      const dt = new Date(viewYear, viewMonth + delta, 1);
      setViewYear(dt.getFullYear());
      setViewMonth(dt.getMonth());
    } else if (view === 'week') {
      selectDate(addDaysIso(selectedDate, delta * 7));
    } else {
      selectDate(addDaysIso(selectedDate, delta));
    }
  };

  const openCreateModal = (
    kind: GoogleCalendarEventKind = 'task',
    overrides?: Partial<{
      date: string;
      startTime: string;
      durationMin: number;
      title: string;
      notes: string;
      linkedUrl: string;
      meetingLink: string;
      allDay: boolean;
    }>,
  ) => {
    const kindMeta = GOOGLE_EVENT_KINDS.find((k) => k.id === kind) ?? GOOGLE_EVENT_KINDS[0];
    const targetDate = overrides?.date ?? selectedDate;
    const dur = overrides?.durationMin ?? (kind === 'task' ? 30 : 60);
    const free = overrides?.startTime ?? findNextFreeSlot(calState.events, targetDate, dur, '09:00');
    setEditingId(null);
    setEventKind(kind);
    setCategory(kindMeta.defaultCategory);
    setColor(kindMeta.defaultColor);
    setTitle(overrides?.title ?? '');
    setEventDate(targetDate);
    setAllDay(overrides?.allDay ?? false);
    setStartTime(free);
    setDurationMin(dur);
    setLocation(kind === 'meeting' ? 'Google Meet / Remote' : '');
    setMeetingLink(
      overrides?.meetingLink ?? (kind === 'meeting' ? generateMeetingRoomUrl('study-sync') : ''),
    );
    setAttendeesInput('');
    setAttendees([]);
    setRecurrence('none');
    setReminderMin(10);
    setAvailability(kind === 'event' ? 'free' : 'busy');
    setPriority('medium');
    setSubtaskInput('');
    setSubtasks([]);
    setNotes(overrides?.notes ?? '');
    setLinkedUrl(overrides?.linkedUrl ?? '');
    setCreateMenuOpen(false);
    setModalOpen(true);
    window.setTimeout(() => titleInputRef.current?.focus(), 40);
  };

  const openEditModal = (ev: CalendarBlockEvent) => {
    const kind = resolveKindBadge(ev).kind;
    setEditingId(ev.id);
    setEventKind(kind);
    setCategory(ev.category);
    setColor(ev.color ?? resolveColorStyle(ev).hex);
    setTitle(ev.title);
    setEventDate(ev.date);
    setAllDay(Boolean(ev.allDay));
    setStartTime(ev.startTime);
    setDurationMin(ev.durationMin);
    setLocation(ev.location ?? '');
    setMeetingLink(ev.meetingLink ?? '');
    setAttendeesInput('');
    setAttendees(ev.attendees ?? []);
    setRecurrence(ev.recurrence ?? 'none');
    setReminderMin(ev.reminderMin === undefined ? 10 : ev.reminderMin);
    setAvailability(ev.availability ?? (ev.blocked ? 'busy' : 'free'));
    setPriority(ev.priority ?? 'medium');
    setSubtaskInput('');
    setSubtasks(ev.subtasks ?? []);
    setNotes(ev.notes);
    setLinkedUrl(ev.linkedUrl ?? '');
    setModalOpen(true);
  };

  const applyTemplate = (tpl: QuickBlockTemplate) => {
    openCreateModal(tpl.eventKind, {
      date: selectedDate,
      durationMin: tpl.durationMin,
      title: tpl.title,
      notes: tpl.notes,
      linkedUrl: tpl.linkedUrl,
      meetingLink: tpl.generateMeet ? generateMeetingRoomUrl(tpl.title) : '',
    });
  };

  const switchModalKind = (nextKind: GoogleCalendarEventKind) => {
    setEventKind(nextKind);
    const meta = GOOGLE_EVENT_KINDS.find((k) => k.id === nextKind);
    if (meta) {
      setCategory(meta.defaultCategory);
      setColor(meta.defaultColor);
    }
    if (nextKind === 'meeting' && !meetingLink) {
      setMeetingLink(generateMeetingRoomUrl(title || 'meeting'));
      if (!location) setLocation('Google Meet / Remote');
    }
  };

  const addAttendee = () => {
    const parts = attendeesInput
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s.length > 0 && !attendees.includes(s));
    if (parts.length > 0) setAttendees([...attendees, ...parts]);
    setAttendeesInput('');
  };

  const addSubtask = () => {
    const txt = subtaskInput.trim();
    if (!txt) return;
    setSubtasks([...subtasks, { id: `st-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`, text: txt, done: false }]);
    setSubtaskInput('');
  };

  const handleSaveModal = (e: React.FormEvent) => {
    e.preventDefault();
    const kindMeta = GOOGLE_EVENT_KINDS.find((k) => k.id === eventKind) ?? GOOGLE_EVENT_KINDS[0];
    const cleanTitle = title.trim() || `New ${kindMeta.label}`;
    const pendingAttendees = attendeesInput
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s.length > 0 && !attendees.includes(s));
    const finalAttendees = [...attendees, ...pendingAttendees];
    const blockedFlag = availability === 'busy';

    if (editingId) {
      const updated = calState.events.map((ev) =>
        ev.id === editingId
          ? {
              ...ev,
              date: eventDate,
              startTime,
              durationMin,
              category,
              eventKind,
              allDay,
              color,
              title: cleanTitle,
              notes: notes.trim(),
              blocked: blockedFlag,
              availability,
              location: location.trim() || undefined,
              meetingLink: meetingLink.trim() || undefined,
              attendees: finalAttendees.length > 0 ? finalAttendees : undefined,
              recurrence,
              reminderMin,
              priority: eventKind === 'task' ? priority : undefined,
              subtasks: subtasks.length > 0 ? subtasks : undefined,
              linkedUrl: linkedUrl.trim() || undefined,
              updatedAt: new Date().toISOString(),
            }
          : ev,
      );
      persist({ ...calState, events: updated });
      selectDate(eventDate);
      setModalOpen(false);
      return;
    }

    const targetDates = expandRecurrenceDates(eventDate, recurrence);
    const created: CalendarBlockEvent[] = targetDates.map((dt, idx) => ({
      id: `cal-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
      date: dt,
      startTime,
      durationMin,
      category,
      eventKind,
      allDay,
      color,
      title: cleanTitle,
      notes: notes.trim(),
      done: false,
      blocked: blockedFlag,
      availability,
      location: location.trim() || undefined,
      meetingLink: meetingLink.trim() || undefined,
      attendees: finalAttendees.length > 0 ? finalAttendees : undefined,
      recurrence,
      reminderMin,
      priority: eventKind === 'task' ? priority : undefined,
      subtasks: subtasks.length > 0 ? subtasks.map((s) => ({ ...s })) : undefined,
      linkedUrl: linkedUrl.trim() || undefined,
      createdAt: new Date().toISOString(),
    }));

    persist({ ...calState, events: [...calState.events, ...created] });
    selectDate(eventDate);
    setModalOpen(false);
  };

  const toggleDone = (id: string) => {
    persist({
      ...calState,
      events: calState.events.map((ev) => (ev.id === id ? { ...ev, done: !ev.done } : ev)),
    });
  };

  const toggleSubtaskInList = (eventId: string, subtaskId: string) => {
    persist({
      ...calState,
      events: calState.events.map((ev) =>
        ev.id === eventId
          ? {
              ...ev,
              subtasks: (ev.subtasks ?? []).map((st) =>
                st.id === subtaskId ? { ...st, done: !st.done } : st,
              ),
            }
          : ev,
      ),
    });
  };

  const deleteEvent = (id: string) => {
    persist({
      ...calState,
      events: calState.events.filter((ev) => ev.id !== id),
    });
    if (editingId === id) setModalOpen(false);
  };

  const duplicateEvent = (ev: CalendarBlockEvent) => {
    const copy: CalendarBlockEvent = {
      ...ev,
      id: `cal-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      done: false,
      title: `${ev.title} (Copy)`,
      createdAt: new Date().toISOString(),
    };
    persist({ ...calState, events: [...calState.events, copy] });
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

  const handleAddManualStudy = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = manualTitle.trim();
    if (!clean) return;
    recordDailyActivity(
      {
        date: selectedDate,
        kind: 'manual-study',
        title: clean,
        subtitle: manualCategory,
        durationMin: manualMinutes,
      },
      userId,
    );
    setManualTitle('');
    setManualOpen(false);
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

  const periodLabel = useMemo(() => {
    if (view === 'month') {
      return new Date(viewYear, viewMonth, 1).toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
    }
    if (view === 'week') {
      const s = formatShortDay(weekDaysIso[0]);
      const e = formatShortDay(weekDaysIso[6]);
      return s.monthShort === e.monthShort
        ? `${s.monthShort} ${s.num} – ${e.num}`
        : `${s.monthShort} ${s.num} – ${e.monthShort} ${e.num}`;
    }
    return formatReadableDate(selectedDate);
  }, [view, viewYear, viewMonth, weekDaysIso, selectedDate]);

  const upcomingEvents = useMemo(() => {
    return filteredEvents
      .filter((e) => e.date >= today)
      .slice()
      .sort((a, b) => a.date.localeCompare(b.date) || a.startTime.localeCompare(b.startTime));
  }, [filteredEvents, today]);

  const totalScheduledWeekMin = useMemo(() => {
    return calState.events
      .filter((e) => e.date >= weekDaysIso[0] && e.date <= weekDaysIso[6])
      .reduce((acc, e) => acc + (e.allDay ? 60 : e.durationMin), 0);
  }, [calState.events, weekDaysIso]);

  const radarSummary = useMemo(
    () =>
      computeSkillRadar({
        progressState,
        interviewState,
        sportState,
        plannerProfile,
      }),
    [progressState, interviewState, sportState, plannerProfile],
  );

  const peakInsights = useMemo(
    () => computePeakFocusInsights(submissionsMap, progressState),
    [submissionsMap, progressState],
  );

  const weeklyDigest = useMemo(
    () =>
      computeWeeklyReviewAndShields({
        today,
        userId,
        progressState,
        calendarState: calState,
        dailyStore,
        submissionsMap,
        interviewState,
        sportState,
        plannerProfile,
        mistakes,
      }),
    [today, userId, progressState, calState, dailyStore, submissionsMap, interviewState, sportState, plannerProfile, mistakes, shieldTick],
  );

  const openAutoPlannerModal = () => {
    const dueCardsCount = getDueFlashcards(userId).dueCards.length;
    const openMistakesCount = mistakes.filter((m) => !m.mastered).length;
    const gen = generateWeeklyBlueprintProposals({
      existingEvents: calState.events,
      weekStartIso,
      hoursPerWeek: plannerProfile?.hoursPerWeek ?? 10,
      weakestAxisTitle: radarSummary.weakestAxis.label,
      weakestAxisRoute: radarSummary.weakestAxis.fixRoute,
      openMistakesCount,
      dueFlashcardsCount: dueCardsCount,
      interviewCompany: interviewState.nextInterview?.companyName,
      interviewDate: interviewState.nextInterview?.interviewDate,
    });
    const initSel: Record<string, boolean> = {};
    for (const p of gen) initSel[p.id] = true;
    setProposals(gen);
    setAcceptedPropIds(initSel);
    setAutoPlanOpen(true);
  };

  const commitWeeklyProposals = () => {
    const chosen = proposals.filter((p) => acceptedPropIds[p.id]);
    if (chosen.length === 0) {
      setAutoPlanOpen(false);
      return;
    }
    const newBlocks: CalendarBlockEvent[] = chosen.map((p) => ({
      id: `cal-auto-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      date: p.date,
      startTime: p.startTime,
      durationMin: p.durationMin,
      category: p.category,
      eventKind: p.eventKind,
      color: p.eventKind === 'meeting' ? '#0071e3' : p.eventKind === 'task' ? '#7c3aed' : '#008c7a',
      title: p.title,
      notes: `${p.notes} (${p.reason})`,
      done: false,
      blocked: true,
      availability: 'busy',
      linkedUrl: p.linkedUrl,
      meetingLink: p.meetingLink,
      createdAt: new Date().toISOString(),
    }));
    persist({ ...calState, events: [...calState.events, ...newBlocks] });
    setAutoPlanOpen(false);
  };

  const handleCopyAccountability = async () => {
    const txt = buildAccountabilityShareText({
      name: user?.name || 'Tech Journal Learner',
      date: selectedDate,
      score: selectedDayReport.score,
      grade: selectedDayReport.grade,
      streakDays: streak([...progressState.days, ...weeklyDigest.usedDates]),
      learnedCount: selectedDayReport.learnedItems.length,
      weakestAxisLabel: radarSummary.weakestAxis.label,
    });
    try {
      await navigator.clipboard.writeText(txt);
      setShareCopied(true);
      window.setTimeout(() => setShareCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  // Compact variant if invoked externally
  if (variant === 'compact') {
    const todayBlocks = eventsByDate.get(today) ?? [];
    return (
      <section className="rounded-3xl border border-black/[0.07] bg-white p-5 shadow-xs sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#e8f1fd] text-apple-blue">
              <CalendarIcon className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-base font-bold text-apple-text">Today&apos;s Calendar &amp; Score</h2>
              <p className="text-xs text-apple-gray">
                Score: <strong>{selectedDayReport.score}/100</strong> ({selectedDayReport.statusLabel}) · {todayBlocks.length} scheduled
              </p>
            </div>
          </div>
          {onOpenFullCalendar && (
            <button
              type="button"
              onClick={onOpenFullCalendar}
              className="inline-flex items-center gap-1.5 rounded-full bg-apple-text px-4 py-2 text-xs font-semibold text-white hover:bg-apple-blue"
            >
              Open Full Calendar <ArrowRight className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </section>
    );
  }

  return (
    <section className="space-y-5">
      {/* GOOGLE CALENDAR-STYLE TOP HEADER TOOLBAR */}
      <div className="rounded-3xl border border-black/[0.07] bg-white p-4 shadow-xs sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Left: + Create Dropdown + Today + Prev/Next + Active Range */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <button
                type="button"
                onClick={() => setCreateMenuOpen((o) => !o)}
                className="inline-flex items-center gap-2 rounded-2xl bg-apple-blue px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-apple-bluehover sm:text-sm"
              >
                <Plus className="h-4 w-4" /> Create
              </button>
              {createMenuOpen && (
                <>
                  <div className="fixed inset-0 z-30" onClick={() => setCreateMenuOpen(false)} />
                  <div className="absolute left-0 top-12 z-40 w-60 rounded-2xl border border-black/[0.08] bg-white p-1.5 shadow-xl">
                    {GOOGLE_EVENT_KINDS.map((k) => (
                      <button
                        key={k.id}
                        type="button"
                        onClick={() => openCreateModal(k.id)}
                        className="flex w-full items-start gap-2.5 rounded-xl px-3 py-2 text-left transition hover:bg-apple-bg"
                      >
                        <span
                          className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: k.defaultColor }}
                        />
                        <div>
                          <p className="text-xs font-bold text-apple-text">{k.label}</p>
                          <p className="text-[10px] text-apple-gray">{k.hint}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() => selectDate(today)}
              className="rounded-xl border border-black/[0.08] bg-white px-3.5 py-2 text-xs font-semibold text-apple-text hover:bg-apple-bg"
            >
              Today
            </button>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => shiftPeriod(-1)}
                aria-label="Previous"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-apple-bg text-apple-text hover:bg-[#e5e5ea]"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => shiftPeriod(1)}
                aria-label="Next"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-apple-bg text-apple-text hover:bg-[#e5e5ea]"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            <h2 className="text-base font-bold tracking-tight text-apple-text sm:text-xl">
              {periodLabel}
            </h2>
          </div>

          {/* Right: Search + View Switcher + Export .ics */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-apple-gray" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search tasks, meetings..."
                className="h-9 w-44 rounded-xl border border-black/[0.08] bg-apple-bg/50 pl-8 pr-3 text-xs text-apple-text outline-none focus:border-apple-blue focus:bg-white sm:w-52"
              />
            </div>

            <button
              type="button"
              onClick={openAutoPlannerModal}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#f3e8ff] px-3 text-xs font-bold text-[#6d28d9] transition hover:bg-[#e9d5ff]"
              title="Auto-generate Mon-Sun focus blocks tailored to your weakest skill & pace"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" /> Auto-Plan Week
            </button>

            <div className="flex rounded-xl bg-apple-bg p-1">
              {([
                { id: 'month', label: 'Month' },
                { id: 'week', label: 'Week' },
                { id: 'day', label: 'Day' },
                { id: 'agenda', label: 'Schedule' },
                { id: 'insights', label: 'Insights' },
              ] as const).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setView(tab.id)}
                  className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
                    view === tab.id ? 'bg-white text-apple-text shadow-xs' : 'text-apple-gray hover:text-apple-text'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => exportIcs(calState.events, 'techjournal-calendar.ics')}
              disabled={calState.events.length === 0}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-black/[0.08] bg-white px-3 text-xs font-semibold text-apple-text hover:bg-apple-bg disabled:opacity-40"
              title="Download .ics to import into Google/Apple Calendar"
            >
              <Download className="h-3.5 w-3.5" /> .ics
            </button>
          </div>
        </div>

        {/* Sub-bar: Event Type Filters + Quick Templates + Week Hours */}
        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-black/[0.06] pt-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {([
              ['all', 'All Items'],
              ['task', 'Tasks'],
              ['meeting', 'Meetings'],
              ['focus', 'Focus Time'],
              ['interview', 'Interviews'],
            ] as const).map(([kId, kLabel]) => (
              <button
                key={kId}
                type="button"
                onClick={() => setKindFilter(kId)}
                className={`rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                  kindFilter === kId
                    ? 'bg-apple-text text-white'
                    : 'bg-apple-bg/80 text-apple-gray hover:text-apple-text'
                }`}
              >
                {kLabel}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {QUICK_BLOCK_TEMPLATES.slice(0, 4).map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                onClick={() => applyTemplate(tpl)}
                className="inline-flex items-center gap-1 rounded-full border border-black/[0.08] bg-white px-2.5 py-1 text-[11px] font-semibold text-apple-text transition hover:border-apple-blue hover:bg-[#f0f7ff] hover:text-apple-blue"
              >
                <Calendar className="h-3 w-3 text-apple-blue" /> {tpl.label}
              </button>
            ))}
            <span className="ml-1 hidden rounded-full bg-[#e8f5e9] px-2.5 py-1 text-[11px] font-bold text-[#248a3d] sm:inline-flex">
              {(totalScheduledWeekMin / 60).toFixed(1)}h this week
            </span>
          </div>
        </div>
      </div>

      {/* MAIN SPLIT WORKSPACE */}
      <div className="grid gap-5 xl:grid-cols-12">
        {/* LEFT PANE (7 cols): GOOGLE CALENDAR MONTH / WEEK / DAY / SCHEDULE */}
        <div className="space-y-4 rounded-3xl border border-black/[0.07] bg-white p-4 shadow-xs sm:p-5 xl:col-span-7">
          {view === 'month' && (
            <>
              <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-bold uppercase tracking-wider text-apple-gray">
                {WEEKDAYS.map((wd) => (
                  <div key={wd} className="py-1">
                    {wd}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-1.5">
                {monthCells.map((cell) => {
                  const dayEvents = eventsByDate.get(cell.iso) ?? [];
                  const dayIvs = interviewsByDate.get(cell.iso) ?? [];
                  const hasNote = Boolean(calState.dailyNotes[cell.iso]?.trim());
                  const dayScore = monthScoreByDate.get(cell.iso) ?? 0;
                  const isToday = cell.iso === today;
                  const isSelected = cell.iso === selectedDate;

                  return (
                    <div
                      key={cell.iso}
                      onClick={() => selectDate(cell.iso)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') selectDate(cell.iso);
                      }}
                      className={`group relative flex min-h-[88px] cursor-pointer flex-col items-stretch rounded-2xl border p-1.5 text-left transition sm:min-h-[104px] sm:p-2 ${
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
                          {hasNote && <StickyNote className="h-3 w-3 text-[#d97706]" />}
                          {dayScore > 0 && (
                            <span
                              className="rounded-full px-1.5 py-0.5 text-[9px] font-bold text-white"
                              style={{ backgroundColor: scoreRingColor(dayScore) }}
                              title={`Productivity Score: ${dayScore}/100`}
                            >
                              {dayScore}
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              openCreateModal('task', { date: cell.iso });
                            }}
                            title="Quick add on this day"
                            className="hidden h-5 w-5 items-center justify-center rounded-full bg-black/[0.07] text-apple-text hover:bg-apple-blue hover:text-white group-hover:flex"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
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
                          const cStyle = resolveColorStyle(ev);
                          const kindInfo = resolveKindBadge(ev);
                          return (
                            <div
                              key={ev.id}
                              onClick={(e) => {
                                e.stopPropagation();
                                selectDate(cell.iso);
                                openEditModal(ev);
                              }}
                              className={`flex items-center gap-1 truncate rounded-md border px-1.5 py-0.5 text-[10px] font-semibold transition hover:brightness-95 ${
                                ev.done ? 'opacity-55 line-through' : ''
                              }`}
                              style={{
                                backgroundColor: ev.done ? '#f1f5f9' : cStyle.softBg,
                                borderColor: ev.done ? '#cbd5e1' : cStyle.border,
                                color: ev.done ? '#64748b' : cStyle.text,
                              }}
                            >
                              {kindInfo.kind === 'meeting' && <Video className="h-2.5 w-2.5 shrink-0" />}
                              {kindInfo.kind === 'task' && <CheckCircle2 className="h-2.5 w-2.5 shrink-0" />}
                              <span className="truncate">
                                {ev.allDay ? '' : `${ev.startTime} `}
                                {ev.title}
                              </span>
                            </div>
                          );
                        })}
                        {dayEvents.length + dayIvs.length > 2 && (
                          <p className="px-1 text-[9px] font-bold text-apple-gray">
                            +{dayEvents.length + dayIvs.length - 2} more
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {view === 'week' && (
            <div className="space-y-3">
              {/* Week Day Header Row */}
              <div className="grid grid-cols-8 gap-1 border-b border-black/[0.06] pb-2 text-center">
                <div className="text-[10px] font-bold uppercase text-apple-gray">Time</div>
                {weekDaysIso.map((iso) => {
                  const info = formatShortDay(iso);
                  const isToday = iso === today;
                  const isSel = iso === selectedDate;
                  return (
                    <button
                      key={iso}
                      type="button"
                      onClick={() => selectDate(iso)}
                      className={`rounded-xl py-1.5 transition ${
                        isSel ? 'bg-[#f0f7ff] ring-1 ring-apple-blue' : 'hover:bg-apple-bg'
                      }`}
                    >
                      <p className="text-[10px] font-bold uppercase text-apple-gray">{info.wd}</p>
                      <p
                        className={`mx-auto mt-0.5 flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${
                          isToday ? 'bg-apple-blue text-white' : 'text-apple-text'
                        }`}
                      >
                        {info.num}
                      </p>
                    </button>
                  );
                })}
              </div>

              {/* Weekly Hourly Grid */}
              <div className="max-h-[540px] divide-y divide-black/[0.05] overflow-y-auto rounded-2xl border border-black/[0.07]">
                {HOUR_SLOTS.map((hourStr) => {
                  const slotStartMin = timeToMinutes(hourStr);
                  const slotEndMin = slotStartMin + 60;
                  return (
                    <div key={hourStr} className="grid min-h-[48px] grid-cols-8 divide-x divide-black/[0.05]">
                      <div className="bg-apple-bg/40 px-1.5 py-2 text-right font-mono text-[10px] font-semibold text-apple-gray">
                        {formatTime12h(hourStr)}
                      </div>
                      {weekDaysIso.map((iso) => {
                        const cellEvents = (eventsByDate.get(iso) ?? []).filter((ev) => {
                          if (ev.allDay) return hourStr === '06:00';
                          const s = timeToMinutes(ev.startTime);
                          return s >= slotStartMin && s < slotEndMin;
                        });
                        return (
                          <div
                            key={`${iso}-${hourStr}`}
                            onClick={() => {
                              selectDate(iso);
                              openCreateModal('meeting', { date: iso, startTime: hourStr });
                            }}
                            className="cursor-pointer p-0.5 transition hover:bg-[#f0f7ff]"
                            title={`Add event on ${iso} at ${formatTime12h(hourStr)}`}
                          >
                            {cellEvents.map((ev) => {
                              const cStyle = resolveColorStyle(ev);
                              return (
                                <button
                                  key={ev.id}
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    selectDate(iso);
                                    openEditModal(ev);
                                  }}
                                  className={`mb-0.5 block w-full truncate rounded px-1 py-0.5 text-left text-[10px] font-semibold ${
                                    ev.done ? 'line-through opacity-60' : ''
                                  }`}
                                  style={{
                                    backgroundColor: cStyle.softBg,
                                    color: cStyle.text,
                                    borderLeft: `3px solid ${cStyle.hex}`,
                                  }}
                                >
                                  {ev.title}
                                </button>
                              );
                            })}
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {view === 'day' && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-base font-bold text-apple-text">
                    Day Schedule · {formatReadableDate(selectedDate)}
                  </h3>
                  <p className="text-xs text-apple-gray">
                    Click any open hour slot to add a Meeting, Task, or Focus Block.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => openCreateModal('meeting', { date: selectedDate })}
                  className="inline-flex items-center gap-1 rounded-full bg-[#e8f1fd] px-3 py-1.5 text-xs font-semibold text-apple-blue"
                >
                  <Video className="h-3.5 w-3.5" /> + Add Meeting
                </button>
              </div>

              <div className="max-h-[540px] divide-y divide-black/[0.06] overflow-y-auto rounded-2xl border border-black/[0.07]">
                {HOUR_SLOTS.map((hourStr) => {
                  const slotStartMin = timeToMinutes(hourStr);
                  const slotEndMin = slotStartMin + 60;
                  const hourEvents = selectedDayEvents.filter((ev) => {
                    if (ev.allDay) return hourStr === '06:00';
                    const s = timeToMinutes(ev.startTime);
                    const e = s + ev.durationMin;
                    return s < slotEndMin && e > slotStartMin;
                  });

                  return (
                    <div key={hourStr} className="flex min-h-[52px] items-stretch">
                      <div className="w-20 shrink-0 border-r border-black/[0.06] bg-apple-bg/40 px-2.5 py-2 text-right font-mono text-[11px] font-semibold text-apple-gray">
                        {formatTime12h(hourStr)}
                      </div>
                      <div className="flex flex-1 flex-wrap items-center gap-2 p-1.5">
                        {hourEvents.length === 0 ? (
                          <button
                            type="button"
                            onClick={() => openCreateModal('task', { date: selectedDate, startTime: hourStr })}
                            className="flex w-full items-center justify-between rounded-xl px-3 py-1.5 text-left text-xs text-apple-gray/80 transition hover:bg-[#f0f7ff] hover:text-apple-blue"
                          >
                            <span>Open · Click to schedule task or meeting at {formatTime12h(hourStr)}</span>
                            <Plus className="h-3.5 w-3.5 opacity-60" />
                          </button>
                        ) : (
                          hourEvents.map((ev) => {
                            const cStyle = resolveColorStyle(ev);
                            const endMin = timeToMinutes(ev.startTime) + ev.durationMin;
                            return (
                              <div
                                key={ev.id}
                                onClick={() => openEditModal(ev)}
                                className={`flex flex-1 cursor-pointer items-center justify-between gap-2 rounded-xl px-3 py-2 text-xs transition hover:brightness-95 ${
                                  ev.done ? 'opacity-65' : ''
                                }`}
                                style={{
                                  backgroundColor: cStyle.softBg,
                                  color: cStyle.text,
                                  borderLeft: `4px solid ${cStyle.hex}`,
                                }}
                              >
                                <div className="min-w-0">
                                  <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10px] font-bold">
                                    <span>
                                      {ev.allDay
                                        ? 'All Day'
                                        : `${formatTime12h(ev.startTime)}–${formatTime12h(minutesToTime(endMin))}`}
                                    </span>
                                    {ev.meetingLink && <Video className="h-3 w-3" />}
                                    {ev.attendees && ev.attendees.length > 0 && (
                                      <span>· {ev.attendees.length} guest{ev.attendees.length > 1 ? 's' : ''}</span>
                                    )}
                                  </div>
                                  <p className={`truncate font-semibold ${ev.done ? 'line-through' : ''}`}>
                                    {ev.title}
                                  </p>
                                </div>
                                <div className="flex items-center gap-1.5">
                                  {ev.meetingLink && (
                                    <a
                                      href={ev.meetingLink}
                                      target="_blank"
                                      rel="noreferrer"
                                      onClick={(e) => e.stopPropagation()}
                                      className="rounded-lg bg-white px-2 py-1 text-[10px] font-bold text-apple-blue shadow-2xs"
                                    >
                                      Join
                                    </a>
                                  )}
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      toggleDone(ev.id);
                                    }}
                                    className={`rounded-lg px-2 py-1 text-[10px] font-bold ${
                                      ev.done ? 'bg-[#dcfce7] text-[#15803d]' : 'bg-white/90 text-apple-text'
                                    }`}
                                  >
                                    {ev.done ? 'Done ✓' : 'Complete'}
                                  </button>
                                </div>
                              </div>
                            );
                          })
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
                  No upcoming events matching filter. Click <strong>+ Create</strong> above to add a task, meeting, or focus block.
                </div>
              ) : (
                <div className="max-h-[540px] space-y-2 overflow-y-auto pr-1">
                  {interviews.map((iv, idx) => (
                    <div
                      key={`${iv.companyName}-${iv.interviewDate}-${idx}`}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#fecdd3] bg-[#fff1f2] p-3.5"
                    >
                      <div>
                        <span className="text-[11px] font-bold text-[#e11d42]">
                          {formatReadableDate(iv.interviewDate)} · Synced Interview
                        </span>
                        <p className="text-sm font-bold text-apple-text">
                          {iv.companyName} — {iv.roleTitle} ({iv.roundType})
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => selectDate(iv.interviewDate)}
                        className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#e11d42] shadow-2xs"
                      >
                        Plan Prep Day
                      </button>
                    </div>
                  ))}
                  {upcomingEvents.map((ev) => {
                    const cStyle = resolveColorStyle(ev);
                    const kindInfo = resolveKindBadge(ev);
                    return (
                      <div
                        key={ev.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-black/[0.07] bg-apple-bg/40 p-3.5"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
                            <span className="text-apple-text">{formatReadableDate(ev.date)}</span>
                            <span className="text-apple-blue">
                              {ev.allDay ? 'All day' : `${formatTime12h(ev.startTime)} (${ev.durationMin}m)`}
                            </span>
                            <span
                              className="rounded-full px-2 py-0.5 text-[10px] font-bold"
                              style={{ backgroundColor: cStyle.softBg, color: cStyle.text }}
                            >
                              {kindInfo.label}
                            </span>
                          </div>
                          <p className={`mt-1 text-sm font-bold text-apple-text ${ev.done ? 'line-through opacity-60' : ''}`}>
                            {ev.title}
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditModal(ev)}
                            className="rounded-xl bg-white px-2.5 py-1 text-xs font-semibold text-apple-text ring-1 ring-black/[0.07]"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleDone(ev.id)}
                            className={`rounded-xl px-2.5 py-1 text-xs font-semibold ${
                              ev.done ? 'bg-[#dcfce7] text-[#15803d]' : 'bg-white text-apple-gray ring-1 ring-black/[0.07]'
                            }`}
                          >
                            {ev.done ? 'Done' : 'Complete'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {view === 'insights' && (
            <div className="space-y-4">
              {/* Peak Focus Chronotype Insights */}
              <div className="rounded-2xl border border-black/[0.07] bg-apple-bg/40 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="flex items-center gap-1.5 text-sm font-bold text-apple-text">
                    <Clock className="h-4 w-4 text-apple-blue" /> Peak Focus &amp; Chronotype Analytics
                  </h3>
                  <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold text-apple-gray">
                    {peakInsights.totalSignals} logged activity timestamp{peakInsights.totalSignals === 1 ? '' : 's'}
                  </span>
                </div>
                <p className="mt-1.5 text-xs text-apple-text/85">{peakInsights.recommendation}</p>
                <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {peakInsights.buckets.map((b) => {
                    const isPeak = peakInsights.peakBucket?.id === b.id;
                    return (
                      <div
                        key={b.id}
                        className={`rounded-xl border p-3 ${
                          isPeak ? 'border-apple-blue bg-[#f0f7ff]' : 'border-black/[0.06] bg-white'
                        }`}
                      >
                        <p className="text-[11px] font-bold text-apple-text">{b.label}</p>
                        <p className="text-[10px] text-apple-gray">{b.hoursLabel}</p>
                        <p className="mt-2 text-base font-extrabold text-apple-blue">
                          {b.passRatePct !== null ? `${b.passRatePct}%` : `${b.totalEvents}`}
                        </p>
                        <p className="text-[10px] text-apple-gray">
                          {b.passRatePct !== null ? `Pass rate · ${b.totalEvents} runs` : 'activities'}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Weekly Review Digest + Streak Freeze Shields */}
              <div className="rounded-2xl border border-[#fde68a] bg-[#fffbeb] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="flex items-center gap-1.5 text-sm font-bold text-[#78350f]">
                      <ShieldCheck className="h-4 w-4 text-[#d97706]" /> 7-Day Review &amp; Streak Freeze Shields
                    </h3>
                    <p className="text-[11px] text-[#92400e]">
                      Earn 1 Freeze Shield every 5 active days (max 2 banked) to protect your streak on busy days.
                    </p>
                  </div>
                  <span className="rounded-full bg-white px-3 py-1 text-xs font-extrabold text-[#b45309] shadow-2xs">
                    {weeklyDigest.availableShields} / 2 Shields Ready
                  </span>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  <div className="rounded-xl bg-white p-2.5 text-center">
                    <p className="text-base font-extrabold text-apple-text">{weeklyDigest.avgProductivityScore}</p>
                    <p className="text-[10px] font-semibold text-apple-gray">Avg Daily Score</p>
                  </div>
                  <div className="rounded-xl bg-white p-2.5 text-center">
                    <p className="text-base font-extrabold text-apple-text">{weeklyDigest.focusedHours}h</p>
                    <p className="text-[10px] font-semibold text-apple-gray">Focused 7d</p>
                  </div>
                  <div className="rounded-xl bg-white p-2.5 text-center">
                    <p className="text-base font-extrabold text-apple-text">{weeklyDigest.problemsSolved7d}</p>
                    <p className="text-[10px] font-semibold text-apple-gray">Solved 7d</p>
                  </div>
                  <div className="rounded-xl bg-white p-2.5 text-center">
                    <p className="text-base font-extrabold text-apple-text">{weeklyDigest.openMistakesCount}</p>
                    <p className="text-[10px] font-semibold text-apple-gray">Open Mistakes</p>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white/80 px-3 py-2 text-xs">
                  <span className="text-[#78350f]">{weeklyDigest.recommendedNextFocus}</span>
                  {weeklyDigest.shieldableMissedDate && (
                    <button
                      type="button"
                      onClick={() => {
                        applyStreakFreezeShield(weeklyDigest.shieldableMissedDate!, userId);
                        setShieldTick((t) => t + 1);
                      }}
                      className="rounded-lg bg-[#d97706] px-3 py-1 text-[11px] font-bold text-white hover:bg-[#b45309]"
                    >
                      Protect {weeklyDigest.shieldableMissedDate}
                    </button>
                  )}
                </div>
              </div>

              {/* Study Buddies Co-Work Room & Shareable Accountability Card */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-black/[0.07] bg-white p-4">
                <div>
                  <h3 className="flex items-center gap-1.5 text-sm font-bold text-apple-text">
                    <Users className="h-4 w-4 text-[#008c7a]" /> Accountability &amp; Study Buddy Room
                  </h3>
                  <p className="mt-0.5 text-xs text-apple-gray">
                    Copy your Daily Check-In summary for study partners or start an instant Jitsi silent co-working room.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleCopyAccountability}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-apple-bg px-3.5 py-2 text-xs font-bold text-apple-text hover:bg-[#e5e5ea]"
                  >
                    <Share2 className="h-3.5 w-3.5 text-apple-blue" />
                    {shareCopied ? 'Copied Check-In ✓' : 'Copy Check-In'}
                  </button>
                  <button
                    type="button"
                    onClick={() => applyTemplate(QUICK_BLOCK_TEMPLATES[QUICK_BLOCK_TEMPLATES.length - 1])}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#008c7a] px-3.5 py-2 text-xs font-bold text-white hover:opacity-90"
                  >
                    <Video className="h-3.5 w-3.5" /> Start Co-Work Room
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* 7-Day Productivity Trend Strip under Calendar */}
          <div className="rounded-2xl border border-black/[0.06] bg-apple-bg/45 p-4">
            <div className="flex items-center justify-between gap-2">
              <p className="flex items-center gap-1.5 text-xs font-bold text-apple-text">
                <TrendingUp className="h-3.5 w-3.5 text-apple-blue" /> Week Productivity Trend
              </p>
              <span className="text-[11px] text-apple-gray">Click any day bar to inspect what you learnt</span>
            </div>
            <div className="mt-3 grid grid-cols-7 gap-2">
              {weeklyScores.map((rep) => {
                const info = formatShortDay(rep.date);
                const isSel = rep.date === selectedDate;
                const isToday = rep.date === today;
                const barH = Math.max(8, rep.score);
                return (
                  <button
                    key={rep.date}
                    type="button"
                    onClick={() => selectDate(rep.date)}
                    className={`flex flex-col items-center rounded-xl p-1.5 transition ${
                      isSel ? 'bg-white shadow-xs ring-1 ring-apple-blue/40' : 'hover:bg-white/70'
                    }`}
                  >
                    <span className="text-[10px] font-bold text-apple-text">{rep.score}</span>
                    <div className="mt-1 flex h-14 w-full items-end justify-center rounded-lg bg-black/[0.05] p-1">
                      <div
                        className="w-full rounded-md transition-all"
                        style={{
                          height: `${barH}%`,
                          backgroundColor: rep.score > 0 ? scoreRingColor(rep.score) : '#cbd5e1',
                        }}
                      />
                    </div>
                    <span
                      className={`mt-1 text-[10px] font-semibold ${
                        isToday ? 'text-apple-blue' : 'text-apple-gray'
                      }`}
                    >
                      {info.wd} {info.num}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* RIGHT PANE (5 cols): PERSONALIZED PRODUCTIVITY SCORE + WHAT I DID & LEARNT + SCHEDULE */}
        <div className="space-y-4 xl:col-span-5">
          {/* 1. PERSONALIZED PRODUCTIVITY SCORE CARD */}
          <div className="rounded-3xl border border-black/[0.07] bg-gradient-to-br from-[#0b0d14] via-[#13192a] to-[#11243e] p-5 text-white shadow-sm">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#56ccf2]">
                    <Flame className="h-3 w-3" /> Productivity Score
                  </span>
                  <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-semibold text-white/75">
                    {selectedDayReport.personalTargetLabel}
                  </span>
                </div>
                <h3 className="mt-2 text-lg font-bold">
                  {selectedDate === today ? `Today · ${formatReadableDate(selectedDate)}` : formatReadableDate(selectedDate)}
                </h3>
                <p className="mt-0.5 text-xs text-white/75">
                  Grade <strong>{selectedDayReport.grade}</strong> · {selectedDayReport.statusLabel}
                </p>
              </div>

              {/* Circular Score Ring */}
              <div className="relative flex h-20 w-20 shrink-0 items-center justify-center rounded-full border-4 border-white/15 bg-white/[0.06]">
                <div className="text-center">
                  <p className="text-2xl font-extrabold leading-none">{selectedDayReport.score}</p>
                  <p className="mt-0.5 text-[10px] font-semibold text-white/60">/ 100</p>
                </div>
              </div>
            </div>

            {/* 4 Pillars */}
            <div className="mt-4 space-y-2.5">
              {selectedDayReport.pillars.map((pil) => {
                const pct = Math.round((pil.score / pil.max) * 100);
                return (
                  <div key={pil.id}>
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-semibold text-white/90">{pil.label}</span>
                      <span className="font-mono font-bold text-white/80">
                        {pil.score}/{pil.max}
                      </span>
                    </div>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{ width: `${pct}%`, backgroundColor: pil.color }}
                      />
                    </div>
                    <p className="mt-0.5 text-[10px] text-white/60">{pil.detail}</p>
                  </div>
                );
              })}
            </div>

            <div className="mt-4 rounded-2xl border border-white/10 bg-white/[0.06] px-3.5 py-2.5 text-[11px] text-white/85">
              <strong className="text-[#56ccf2]">Next Boost:</strong> {selectedDayReport.nextActionTip}
            </div>
          </div>

          {/* 2. WHAT I DID & LEARNT ON THIS DAY (AUTO-CAPTURED + MANUAL LOG) */}
          <div className="rounded-3xl border border-black/[0.07] bg-white p-5 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/[0.06] pb-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-apple-blue">
                  Daily Learning Log
                </p>
                <h4 className="text-base font-bold text-apple-text">
                  What I Did &amp; Learnt ({selectedDayReport.learnedItems.length})
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setManualOpen((v) => !v)}
                className="inline-flex items-center gap-1 rounded-full bg-[#e8f1fd] px-3 py-1 text-[11px] font-bold text-apple-blue hover:bg-[#dbeafe]"
              >
                <Plus className="h-3.5 w-3.5" /> Log Learning
              </button>
            </div>

            {manualOpen && (
              <form onSubmit={handleAddManualStudy} className="mt-3 space-y-2.5 rounded-2xl bg-apple-bg/60 p-3.5">
                <input
                  type="text"
                  value={manualTitle}
                  onChange={(e) => setManualTitle(e.target.value)}
                  placeholder="What did you learn? e.g., B-Trees & Kafka partitioning notes"
                  className="w-full rounded-xl border border-black/[0.08] bg-white px-3 py-2 text-xs text-apple-text outline-none focus:border-apple-blue"
                />
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={manualCategory}
                    onChange={(e) => setManualCategory(e.target.value)}
                    className="rounded-xl border border-black/[0.08] bg-white px-2.5 py-1.5 text-xs font-semibold text-apple-text"
                  >
                    <option value="Concept / Reading">Concept / Reading</option>
                    <option value="Video Lecture">Video Lecture</option>
                    <option value="System Design">System Design</option>
                    <option value="Project Building">Project Building</option>
                  </select>
                  <select
                    value={manualMinutes}
                    onChange={(e) => setManualMinutes(Number(e.target.value))}
                    className="rounded-xl border border-black/[0.08] bg-white px-2.5 py-1.5 text-xs font-semibold text-apple-text"
                  >
                    <option value={15}>15 mins</option>
                    <option value={30}>30 mins</option>
                    <option value={45}>45 mins</option>
                    <option value={60}>60 mins</option>
                    <option value={90}>90 mins</option>
                  </select>
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setManualOpen(false)}
                    className="rounded-xl px-3 py-1.5 text-xs font-semibold text-apple-gray"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-xl bg-apple-blue px-3.5 py-1.5 text-xs font-bold text-white"
                  >
                    Add to Day Log
                  </button>
                </div>
              </form>
            )}

            <div className="mt-3 max-h-[260px] space-y-2 overflow-y-auto pr-1">
              {selectedDayReport.learnedItems.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-black/15 bg-apple-bg/40 p-4 text-center text-xs text-apple-gray">
                  No completed problems, lessons, commits, or tasks captured on{' '}
                  <strong>{formatReadableDate(selectedDate)}</strong> yet. Solve a problem, finish a lesson, complete a calendar task, or click <strong>+ Log Learning</strong> above!
                </div>
              ) : (
                selectedDayReport.learnedItems.map((item) => {
                  const Icon = learnedIcon(item.kind);
                  return (
                    <div
                      key={item.id}
                      className="flex items-start justify-between gap-2 rounded-2xl border border-black/[0.06] bg-apple-bg/35 p-3"
                    >
                      <div className="flex min-w-0 items-start gap-2.5">
                        <span
                          className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-xl border ${learnedChipClass(item.kind)}`}
                        >
                          <Icon className="h-3.5 w-3.5" />
                        </span>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span
                              className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${learnedChipClass(item.kind)}`}
                            >
                              {item.badge}
                            </span>
                            {item.meta && (
                              <span className="text-[10px] font-semibold text-apple-gray">{item.meta}</span>
                            )}
                            {item.timeLabel && (
                              <span className="text-[10px] text-apple-gray">· {item.timeLabel}</span>
                            )}
                          </div>
                          <p className="mt-1 truncate text-xs font-bold text-apple-text">{item.title}</p>
                          <p className="truncate text-[11px] text-apple-gray">{item.subtitle}</p>
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-1">
                        {item.route && (
                          <Link
                            to={item.route}
                            className="rounded-lg bg-white px-2 py-1 text-[10px] font-bold text-apple-blue ring-1 ring-black/[0.06] hover:bg-[#f0f7ff]"
                          >
                            Open
                          </Link>
                        )}
                        {item.removableId && (
                          <button
                            type="button"
                            onClick={() => removeDailyActivity(selectedDate, item.removableId!, userId)}
                            className="rounded-lg p-1 text-apple-gray hover:text-[#d91b42]"
                            aria-label="Remove entry"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* 3. SELECTED DAY SCHEDULED TASKS & MEETINGS */}
          <div className="rounded-3xl border border-black/[0.07] bg-white p-5 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/[0.06] pb-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-apple-blue">
                  Tasks &amp; Meetings
                </p>
                <h4 className="text-base font-bold text-apple-text">
                  Schedule for {selectedDate === today ? 'Today' : formatReadableDate(selectedDate)}
                </h4>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => openCreateModal('task', { date: selectedDate })}
                  className="inline-flex items-center gap-1 rounded-full bg-apple-bg px-3 py-1.5 text-[11px] font-bold text-apple-text hover:bg-[#e5e5ea]"
                >
                  <ListTodo className="h-3.5 w-3.5 text-[#7c3aed]" /> + Task
                </button>
                <button
                  type="button"
                  onClick={() => openCreateModal('meeting', { date: selectedDate })}
                  className="inline-flex items-center gap-1 rounded-full bg-apple-text px-3 py-1.5 text-[11px] font-bold text-white hover:bg-apple-blue"
                >
                  <Video className="h-3.5 w-3.5" /> + Meeting
                </button>
              </div>
            </div>

            <div className="mt-3 space-y-2.5">
              {selectedDayInterviews.map((iv, idx) => (
                <div key={`${iv.companyName}-${iv.interviewDate}-${idx}`} className="rounded-2xl border border-[#fecdd3] bg-[#fff1f2] p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold text-[#e11d42]">
                      Synced Interview Date
                    </span>
                    <Link to="/my-learning?tab=interview" className="text-[11px] font-bold text-[#e11d42] hover:underline">
                      Open Interview Prep →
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
                  No tasks or meetings on this day. Click <strong>+ Task</strong> or <strong>+ Meeting</strong> to schedule with full Google Calendar options.
                </p>
              ) : (
                selectedDayEvents.map((ev) => {
                  const cStyle = resolveColorStyle(ev);
                  const kindInfo = resolveKindBadge(ev);
                  const endStr = formatTime12h(minutesToTime(timeToMinutes(ev.startTime) + ev.durationMin));
                  const isExpanded = expandedEventId === ev.id;
                  return (
                    <div
                      key={ev.id}
                      className={`rounded-2xl border p-3.5 transition ${ev.done ? 'opacity-70' : ''}`}
                      style={{
                        backgroundColor: ev.done ? '#f8fafc' : cStyle.softBg,
                        borderColor: ev.done ? '#e2e8f0' : cStyle.border,
                        borderLeft: `4px solid ${cStyle.hex}`,
                      }}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-bold">
                            <span
                              className="rounded-full bg-white/80 px-2 py-0.5 uppercase tracking-wider"
                              style={{ color: cStyle.text }}
                            >
                              {kindInfo.label}
                            </span>
                            <span className="font-mono text-apple-text">
                              {ev.allDay ? 'All Day' : `${formatTime12h(ev.startTime)} – ${endStr}`}
                            </span>
                            {ev.blocked && <Lock className="h-3 w-3 text-apple-gray" />}
                            {ev.priority && kindInfo.kind === 'task' && (
                              <span
                                className={`rounded-full px-1.5 py-0.5 uppercase ${
                                  ev.priority === 'high'
                                    ? 'bg-[#ffe8ed] text-[#d91b42]'
                                    : ev.priority === 'medium'
                                      ? 'bg-[#fef3c7] text-[#b45309]'
                                      : 'bg-white text-apple-gray'
                                }`}
                              >
                                {ev.priority}
                              </span>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => openEditModal(ev)}
                            className={`mt-1 text-left text-sm font-bold text-apple-text hover:underline ${
                              ev.done ? 'line-through' : ''
                            }`}
                          >
                            {ev.title}
                          </button>

                          {/* Meeting / Location / Guests Metadata */}
                          {(ev.meetingLink || ev.location || (ev.attendees && ev.attendees.length > 0)) && (
                            <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px] text-apple-gray">
                              {ev.meetingLink && (
                                <a
                                  href={ev.meetingLink}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-1 rounded-full bg-apple-blue px-2.5 py-0.5 font-bold text-white hover:bg-apple-bluehover"
                                >
                                  <Video className="h-3 w-3" /> Join Call
                                </a>
                              )}
                              {ev.location && (
                                <span className="inline-flex items-center gap-1">
                                  <MapPin className="h-3 w-3" /> {ev.location}
                                </span>
                              )}
                              {ev.attendees && ev.attendees.length > 0 && (
                                <span className="inline-flex items-center gap-1">
                                  <Users className="h-3 w-3" /> {ev.attendees.join(', ')}
                                </span>
                              )}
                            </div>
                          )}

                          {/* Interactive Subtasks Checklist */}
                          {ev.subtasks && ev.subtasks.length > 0 && (
                            <div className="mt-2 space-y-1">
                              {ev.subtasks.map((st) => (
                                <label key={st.id} className="flex cursor-pointer items-center gap-2 text-xs text-apple-text">
                                  <input
                                    type="checkbox"
                                    checked={st.done}
                                    onChange={() => toggleSubtaskInList(ev.id, st.id)}
                                    className="h-3.5 w-3.5 accent-apple-blue"
                                  />
                                  <span className={st.done ? 'line-through opacity-60' : ''}>{st.text}</span>
                                </label>
                              ))}
                            </div>
                          )}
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
                            aria-label="Delete"
                            className="flex h-7 w-7 items-center justify-center rounded-full bg-white/80 text-apple-gray hover:bg-[#ffe8ed] hover:text-[#d91b42]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="mt-2 flex flex-wrap items-center gap-2.5 text-[11px]">
                        <button
                          type="button"
                          onClick={() => openEditModal(ev)}
                          className="font-semibold text-apple-blue hover:underline"
                        >
                          Edit Details
                        </button>
                        <a
                          href={buildGoogleCalendarTemplateUrl(ev)}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 font-semibold text-apple-gray hover:text-apple-text"
                        >
                          Google Cal <ExternalLink className="h-3 w-3" />
                        </a>
                        <button
                          type="button"
                          onClick={() => postponeToTomorrow(ev)}
                          className="font-semibold text-apple-gray hover:text-apple-text"
                        >
                          Move +1d
                        </button>
                        {ev.notes && (
                          <button
                            type="button"
                            onClick={() => setExpandedEventId(isExpanded ? null : ev.id)}
                            className="font-semibold text-apple-gray hover:text-apple-text"
                          >
                            {isExpanded ? 'Hide note' : 'Note'}
                          </button>
                        )}
                        {ev.linkedUrl && (
                          <Link to={ev.linkedUrl} className="ml-auto font-bold text-apple-blue hover:underline">
                            Launch →
                          </Link>
                        )}
                      </div>

                      {isExpanded && ev.notes && (
                        <p className="mt-2 whitespace-pre-wrap rounded-xl bg-white/85 p-2.5 text-xs text-apple-text">
                          {ev.notes}
                        </p>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* 4. WHAT I LEARNT TODAY / DAILY STUDY JOURNAL */}
          <div className="rounded-3xl border border-[#fde68a] bg-[#fffdf2] p-5 shadow-xs">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <StickyNote className="h-4 w-4 text-[#d97706]" />
                <h4 className="text-sm font-bold text-[#78350f]">
                  Daily Key Takeaways · {formatReadableDate(selectedDate)}
                </h4>
              </div>
              {noteSavedFlash && (
                <span className="rounded-full bg-[#dcfce7] px-2.5 py-0.5 text-[10px] font-bold text-[#15803d]">
                  Saved ✓
                </span>
              )}
            </div>
            <p className="mt-1 text-[11px] text-[#92400e]">
              Capture what clicked today, edge cases learned, or tomorrow&apos;s focus (+10 Productivity Score).
            </p>
            <textarea
              rows={4}
              value={calState.dailyNotes[selectedDate] ?? ''}
              onChange={(e) => updateDailyNote(e.target.value)}
              placeholder={`Write what you learnt on ${selectedDate}...`}
              className="mt-3 w-full rounded-2xl border border-[#fde68a] bg-white p-3 text-xs leading-relaxed text-apple-text outline-none focus:border-[#d97706]"
            />
          </div>
        </div>
      </div>

      {/* GOOGLE CALENDAR FULL CREATE / EDIT MODAL */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-[110] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
          onClick={() => setModalOpen(false)}
        >
          <form
            onSubmit={handleSaveModal}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-[2rem] border border-black/[0.08] bg-white p-5 shadow-2xl sm:p-7"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between gap-3 border-b border-black/[0.06] pb-4">
              <div className="flex items-center gap-2">
                <CalendarPlus className="h-5 w-5 text-apple-blue" />
                <h3 className="text-lg font-bold text-apple-text">
                  {editingId ? 'Edit Calendar Item' : 'Schedule Task, Meeting or Focus Time'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-apple-bg text-apple-text hover:bg-[#e5e5ea]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 space-y-4">
              {/* Kind Switcher Pills (Google Calendar style) */}
              <div className="flex flex-wrap gap-1.5">
                {GOOGLE_EVENT_KINDS.map((k) => {
                  const active = eventKind === k.id;
                  return (
                    <button
                      key={k.id}
                      type="button"
                      onClick={() => switchModalKind(k.id)}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                        active
                          ? 'bg-apple-text text-white shadow-xs'
                          : 'bg-apple-bg/80 text-apple-gray hover:text-apple-text'
                      }`}
                    >
                      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: k.defaultColor }} />
                      {k.label}
                    </button>
                  );
                })}
              </div>

              {/* Title */}
              <div>
                <input
                  ref={titleInputRef}
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Add title (e.g., Team Sync, Solve 2 Tree DP Problems, Google Phone Screen)"
                  className="w-full border-b-2 border-black/[0.12] bg-transparent pb-2 text-base font-bold text-apple-text outline-none focus:border-apple-blue sm:text-lg"
                />
              </div>

              {/* Date, Time, All-day & Recurrence */}
              <div className="grid gap-3 rounded-2xl bg-apple-bg/50 p-4 sm:grid-cols-2">
                <div>
                  <label className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-apple-gray">
                    <Clock className="h-3.5 w-3.5" /> Date
                  </label>
                  <input
                    type="date"
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-black/[0.08] bg-white px-3 py-2 text-xs font-semibold text-apple-text outline-none focus:border-apple-blue"
                  />
                </div>

                <div className="flex items-end justify-between gap-2 pb-1">
                  <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-apple-text">
                    <input
                      type="checkbox"
                      checked={allDay}
                      onChange={(e) => setAllDay(e.target.checked)}
                      className="h-4 w-4 accent-apple-blue"
                    />
                    All day event
                  </label>
                  <div className="flex-1">
                    <label className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-apple-gray">
                      <Repeat className="h-3 w-3" /> Repeat
                    </label>
                    <select
                      value={recurrence}
                      onChange={(e) => setRecurrence(e.target.value as CalendarRecurrenceRule)}
                      disabled={Boolean(editingId)}
                      className="mt-1 w-full rounded-xl border border-black/[0.08] bg-white px-2.5 py-1.5 text-xs font-semibold text-apple-text disabled:opacity-50"
                    >
                      {RECURRENCE_OPTIONS.map((r) => (
                        <option key={r.value} value={r.value}>
                          {r.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {!allDay && (
                  <>
                    <div>
                      <label className="text-[11px] font-bold uppercase tracking-wider text-apple-gray">Start Time</label>
                      <select
                        value={startTime}
                        onChange={(e) => setStartTime(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-black/[0.08] bg-white px-3 py-2 text-xs font-semibold text-apple-text"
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
                        className="mt-1 w-full rounded-xl border border-black/[0.08] bg-white px-3 py-2 text-xs font-semibold text-apple-text"
                      >
                        {DURATION_OPTIONS.map((d) => (
                          <option key={d} value={d}>
                            {d >= 60 ? `${d / 60} hr${d > 60 ? 's' : ''}` : `${d} minutes`}
                          </option>
                        ))}
                      </select>
                    </div>
                  </>
                )}
              </div>

              {conflicts.length > 0 && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#fde68a] bg-[#fffbeb] px-3.5 py-2 text-xs text-[#92400e]">
                  <span>
                    Overlaps busy slot at <strong>{formatTime12h(conflicts[0].startTime)}</strong> ({conflicts[0].title}).
                  </span>
                  <button
                    type="button"
                    onClick={() => setStartTime(suggestedSlot)}
                    className="rounded-lg bg-[#d97706] px-2.5 py-1 text-[11px] font-bold text-white"
                  >
                    Move to Free {formatTime12h(suggestedSlot)}
                  </button>
                </div>
              )}

              {/* Video Conferencing + Location + Guests (Meetings & Interviews) */}
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-apple-gray">
                    <Video className="h-3.5 w-3.5 text-apple-blue" /> Video Conferencing Link
                  </label>
                  <div className="mt-1 flex gap-1.5">
                    <input
                      type="url"
                      value={meetingLink}
                      onChange={(e) => setMeetingLink(e.target.value)}
                      placeholder="https://meet.google.com/... or Zoom"
                      className="min-w-0 flex-1 rounded-xl border border-black/[0.08] bg-white px-3 py-2 text-xs text-apple-text outline-none focus:border-apple-blue"
                    />
                    <button
                      type="button"
                      onClick={() => setMeetingLink(generateMeetingRoomUrl(title || 'study-call'))}
                      className="shrink-0 rounded-xl bg-[#e8f1fd] px-2.5 py-2 text-[11px] font-bold text-apple-blue hover:bg-[#dbeafe]"
                      title="Generate instant video call link"
                    >
                      + Room
                    </button>
                  </div>
                </div>

                <div>
                  <label className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-apple-gray">
                    <MapPin className="h-3.5 w-3.5" /> Location
                  </label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Remote, Campus Library, Office..."
                    className="mt-1 w-full rounded-xl border border-black/[0.08] bg-white px-3 py-2 text-xs text-apple-text outline-none focus:border-apple-blue"
                  />
                </div>
              </div>

              {/* Guests / Attendees */}
              <div>
                <label className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-apple-gray">
                  <Users className="h-3.5 w-3.5" /> Guests / Attendees
                </label>
                <div className="mt-1 flex gap-2">
                  <input
                    type="text"
                    value={attendeesInput}
                    onChange={(e) => setAttendeesInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addAttendee();
                      }
                    }}
                    placeholder="Add email or name (press Enter or comma)"
                    className="min-w-0 flex-1 rounded-xl border border-black/[0.08] bg-white px-3 py-2 text-xs text-apple-text outline-none focus:border-apple-blue"
                  />
                  <button
                    type="button"
                    onClick={addAttendee}
                    className="rounded-xl bg-apple-bg px-3 py-2 text-xs font-bold text-apple-text hover:bg-[#e5e5ea]"
                  >
                    Add Guest
                  </button>
                </div>
                {attendees.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {attendees.map((guest) => (
                      <span
                        key={guest}
                        className="inline-flex items-center gap-1 rounded-full bg-[#e8f1fd] px-2.5 py-1 text-[11px] font-semibold text-apple-blue"
                      >
                        {guest}
                        <button
                          type="button"
                          onClick={() => setAttendees(attendees.filter((a) => a !== guest))}
                          className="hover:text-[#d91b42]"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Task Priority & Subtasks */}
              {(eventKind === 'task' || subtasks.length > 0) && (
                <div className="rounded-2xl border border-black/[0.07] bg-apple-bg/40 p-3.5 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-apple-gray">
                      <ListTodo className="h-3.5 w-3.5 text-[#7c3aed]" /> Task Priority &amp; Checklist
                    </span>
                    <div className="flex gap-1">
                      {(['low', 'medium', 'high'] as const).map((pr) => (
                        <button
                          key={pr}
                          type="button"
                          onClick={() => setPriority(pr)}
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                            priority === pr
                              ? 'bg-apple-text text-white'
                              : 'bg-white text-apple-gray'
                          }`}
                        >
                          {pr}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={subtaskInput}
                      onChange={(e) => setSubtaskInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addSubtask();
                        }
                      }}
                      placeholder="Add checklist step..."
                      className="min-w-0 flex-1 rounded-xl border border-black/[0.08] bg-white px-3 py-1.5 text-xs outline-none"
                    />
                    <button
                      type="button"
                      onClick={addSubtask}
                      className="rounded-xl bg-white px-3 py-1.5 text-xs font-bold text-apple-text ring-1 ring-black/[0.08]"
                    >
                      + Step
                    </button>
                  </div>
                  {subtasks.length > 0 && (
                    <div className="space-y-1">
                      {subtasks.map((st) => (
                        <div key={st.id} className="flex items-center justify-between rounded-xl bg-white px-3 py-1.5 text-xs">
                          <span>{st.text}</span>
                          <button
                            type="button"
                            onClick={() => setSubtasks(subtasks.filter((x) => x.id !== st.id))}
                            className="text-apple-gray hover:text-[#d91b42]"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Reminder + Availability + Color Picker */}
              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-apple-gray">
                    <Bell className="h-3 w-3" /> Notification
                  </label>
                  <select
                    value={reminderMin === null ? 'none' : String(reminderMin)}
                    onChange={(e) => setReminderMin(e.target.value === 'none' ? null : Number(e.target.value))}
                    className="mt-1 w-full rounded-xl border border-black/[0.08] bg-white px-2.5 py-2 text-xs font-semibold text-apple-text"
                  >
                    {REMINDER_OPTIONS.map((opt) => (
                      <option key={String(opt.value)} value={opt.value === null ? 'none' : String(opt.value)}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-apple-gray">
                    <Lock className="h-3 w-3" /> Availability
                  </label>
                  <select
                    value={availability}
                    onChange={(e) => setAvailability(e.target.value as 'busy' | 'free')}
                    className="mt-1 w-full rounded-xl border border-black/[0.08] bg-white px-2.5 py-2 text-xs font-semibold text-apple-text"
                  >
                    <option value="busy">Busy (Block Slot)</option>
                    <option value="free">Free</option>
                  </select>
                </div>

                <div>
                  <label className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-apple-gray">
                    <Palette className="h-3 w-3" /> Event Color
                  </label>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {GOOGLE_CALENDAR_COLORS.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setColor(c.hex)}
                        title={c.label}
                        className={`h-5 w-5 rounded-full transition ${
                          color.toLowerCase() === c.hex.toLowerCase() ? 'scale-125 ring-2 ring-apple-text ring-offset-1' : ''
                        }`}
                        style={{ backgroundColor: c.hex }}
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* Description / Notes + Tech Journal Link */}
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-apple-gray">
                    Description / Agenda
                  </label>
                  <textarea
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Meeting agenda, LeetCode links, or preparation checklist..."
                    className="mt-1 w-full rounded-xl border border-black/[0.08] bg-white px-3 py-2 text-xs text-apple-text outline-none focus:border-apple-blue"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-apple-gray">
                    Attach App Shortcut (Optional)
                  </label>
                  <select
                    value={linkedUrl}
                    onChange={(e) => setLinkedUrl(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-black/[0.08] bg-white px-3 py-2 text-xs font-semibold text-apple-text"
                  >
                    <option value="">None</option>
                    <option value="/practice">DSA / SQL Practice IDE</option>
                    <option value="/learn">Courses &amp; Video Lessons</option>
                    <option value="/my-learning?tab=interview">Interview Prep &amp; Mock AI</option>
                    <option value="/interview-prep">Company Role Prep</option>
                    <option value="/certifications">Certification Exam Bank</option>
                    <option value="/roadmap">Career Roadmap</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-black/[0.06] pt-4">
              <div className="flex items-center gap-2">
                {editingId && (
                  <>
                    <button
                      type="button"
                      onClick={() => deleteEvent(editingId)}
                      className="inline-flex items-center gap-1 rounded-xl border border-[#fecdd3] bg-[#fff1f2] px-3 py-2 text-xs font-bold text-[#d91b42]"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Delete
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const found = calState.events.find((x) => x.id === editingId);
                        if (found) duplicateEvent(found);
                        setModalOpen(false);
                      }}
                      className="inline-flex items-center gap-1 rounded-xl bg-apple-bg px-3 py-2 text-xs font-semibold text-apple-text"
                    >
                      <Copy className="h-3.5 w-3.5" /> Duplicate
                    </button>
                  </>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl px-4 py-2 text-xs font-semibold text-apple-gray hover:bg-apple-bg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-apple-blue px-5 py-2 text-xs font-bold text-white shadow-sm hover:bg-apple-bluehover"
                >
                  <Check className="h-4 w-4" />
                  {editingId ? 'Save Changes' : 'Save to Calendar'}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* AUTO-PLAN WEEK MODAL */}
      {autoPlanOpen && (
        <div
          className="fixed inset-0 z-[115] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
          onClick={() => setAutoPlanOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-[2rem] border border-black/[0.08] bg-white p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-black/[0.06] pb-3.5">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f3e8ff] px-3 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#6d28d9]">
                  <SlidersHorizontal className="h-3 w-3" /> Smart Weekly Scheduler
                </span>
                <h3 className="mt-1.5 text-lg font-bold text-apple-text">
                  Auto-Planned Study Blueprint ({proposals.length} Blocks)
                </h3>
                <p className="text-xs text-apple-gray">
                  Built conflict-free from your {plannerProfile?.hoursPerWeek ?? 10}h/wk pace, Skill Radar gap ({radarSummary.weakestAxis.label}), and due review items.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAutoPlanOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-apple-bg text-apple-text"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-2.5">
              {proposals.map((prop) => {
                const checked = Boolean(acceptedPropIds[prop.id]);
                return (
                  <label
                    key={prop.id}
                    className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-3.5 transition ${
                      checked ? 'border-apple-blue bg-[#f0f7ff]' : 'border-black/[0.07] bg-apple-bg/40 opacity-65'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() =>
                        setAcceptedPropIds((prev) => ({ ...prev, [prop.id]: !prev[prop.id] }))
                      }
                      className="mt-1 h-4 w-4 accent-apple-blue"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
                        <span className="text-apple-text">{formatReadableDate(prop.date)}</span>
                        <span className="text-apple-blue">
                          {formatTime12h(prop.startTime)} ({prop.durationMin}m)
                        </span>
                        <span className="rounded-full bg-white px-2 py-0.5 text-[10px] text-[#6d28d9]">
                          {prop.reason}
                        </span>
                      </div>
                      <p className="mt-1 text-sm font-bold text-apple-text">{prop.title}</p>
                    </div>
                  </label>
                );
              })}
            </div>

            <div className="mt-5 flex justify-end gap-2 border-t border-black/[0.06] pt-4">
              <button
                type="button"
                onClick={() => setAutoPlanOpen(false)}
                className="rounded-xl px-4 py-2 text-xs font-semibold text-apple-gray hover:bg-apple-bg"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={commitWeeklyProposals}
                className="inline-flex items-center gap-1.5 rounded-xl bg-apple-blue px-5 py-2 text-xs font-bold text-white shadow-sm hover:bg-apple-bluehover"
              >
                <CalendarPlus className="h-4 w-4" /> Add Selected to Calendar
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
