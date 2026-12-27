import { saveCloudWorkspaceSlice } from '../lib/workspaceSync';

export type CalendarEventCategory = 'learning' | 'interview' | 'practice' | 'todo' | 'note';

export interface CalendarBlockEvent {
  id: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:MM (24-hour)
  durationMin: number; // 15 | 30 | 45 | 60 | 90 | 120
  category: CalendarEventCategory;
  title: string;
  notes: string;
  done: boolean;
  blocked: boolean;
  linkedUrl?: string;
  createdAt: string;
}

export interface LearningCalendarState {
  events: CalendarBlockEvent[];
  dailyNotes: Record<string, string>; // YYYY-MM-DD -> markdown/text notes
}

export const CALENDAR_CATEGORIES: Array<{
  id: CalendarEventCategory;
  label: string;
  badgeClass: string;
  blockClass: string;
  dotColor: string;
}> = [
  {
    id: 'learning',
    label: 'Learning Block',
    badgeClass: 'bg-[#e8f1fd] text-[#0071e3] border-[#bfdbfe]',
    blockClass: 'bg-[#eff6ff] border-l-4 border-[#0071e3] text-[#1e3a8a]',
    dotColor: '#0071e3',
  },
  {
    id: 'interview',
    label: 'Interview',
    badgeClass: 'bg-[#ffe8ed] text-[#d91b42] border-[#fecdd3]',
    blockClass: 'bg-[#fff1f2] border-l-4 border-[#e11d48] text-[#881337]',
    dotColor: '#e11d48',
  },
  {
    id: 'practice',
    label: 'DSA / SQL Sprint',
    badgeClass: 'bg-[#e6f7f5] text-[#008c7a] border-[#99f6e4]',
    blockClass: 'bg-[#f0fdfa] border-l-4 border-[#008c7a] text-[#134e4a]',
    dotColor: '#008c7a',
  },
  {
    id: 'todo',
    label: 'To-Do Task',
    badgeClass: 'bg-[#f3e8ff] text-[#6d28d9] border-[#ddd6fe]',
    blockClass: 'bg-[#f5f3ff] border-l-4 border-[#7c3aed] text-[#4c1d95]',
    dotColor: '#7c3aed',
  },
  {
    id: 'note',
    label: 'Study Note',
    badgeClass: 'bg-[#fef3c7] text-[#b45309] border-[#fde68a]',
    blockClass: 'bg-[#fffbeb] border-l-4 border-[#d97706] text-[#78350f]',
    dotColor: '#d97706',
  },
];

export interface QuickBlockTemplate {
  id: string;
  label: string;
  title: string;
  category: CalendarEventCategory;
  durationMin: number;
  notes: string;
  linkedUrl: string;
}

export const QUICK_BLOCK_TEMPLATES: QuickBlockTemplate[] = [
  {
    id: 'dsa-deep',
    label: 'DSA Focus (60m)',
    title: 'Solve 2 DSA Problems + Analyze Complexity',
    category: 'practice',
    durationMin: 60,
    notes: 'Pick 1 Medium + 1 Hard from weakest topic, write clean tests & Big-O summary.',
    linkedUrl: '/practice',
  },
  {
    id: 'sql-sprint',
    label: 'SQL Analytics (45m)',
    title: 'DuckDB Window Functions & CTE Drill',
    category: 'practice',
    durationMin: 45,
    notes: 'Practice sessionization, gaps & islands, or Pareto ranking in SQL.',
    linkedUrl: '/practice',
  },
  {
    id: 'course-block',
    label: 'Course Video + Lab (60m)',
    title: 'Complete Next Course Lesson & Exercise',
    category: 'learning',
    durationMin: 60,
    notes: 'Watch full lesson video without distraction and pass embedded coding checkpoint.',
    linkedUrl: '/learn',
  },
  {
    id: 'mock-iv',
    label: 'Mock Interview (45m)',
    title: 'Live Mock Interview & STAR Story Drill',
    category: 'interview',
    durationMin: 45,
    notes: 'Explain problem aloud, verify constraints, test edge cases before running.',
    linkedUrl: '/my-learning?tab=resume&mode=confidence',
  },
  {
    id: 'system-design',
    label: 'HLD / LLD Study (45m)',
    title: 'System Design Architecture & Tradeoffs',
    category: 'learning',
    durationMin: 45,
    notes: 'Sketch API contracts, DB schema, caching & sharding bottlenecks.',
    linkedUrl: '/interview-prep',
  },
];

export function todayIsoDate(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function addDaysIso(baseIso: string, deltaDays: number): string {
  const [y, m, d] = baseIso.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, (d || 1) + deltaDays);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
}

export function timeToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return (Number.isFinite(h) ? h : 9) * 60 + (Number.isFinite(m) ? m : 0);
}

export function minutesToTime(totalMin: number): string {
  const clamped = Math.max(0, Math.min(23 * 60 + 45, totalMin));
  const h = Math.floor(clamped / 60);
  const m = clamped % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function formatTime12h(hhmm: string): string {
  const [hRaw, mRaw] = hhmm.split(':').map(Number);
  const h = Number.isFinite(hRaw) ? hRaw : 9;
  const m = Number.isFinite(mRaw) ? mRaw : 0;
  const suffix = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${suffix}`;
}

function getStorageKey(userId?: string | null): string {
  return `tj:learning-calendar:v1:${userId || 'guest'}`;
}

export function loadLearningCalendar(userId?: string | null): LearningCalendarState {
  if (typeof window === 'undefined') return { events: [], dailyNotes: {} };
  try {
    const raw = localStorage.getItem(getStorageKey(userId));
    if (!raw) return { events: [], dailyNotes: {} };
    const parsed = JSON.parse(raw) as Partial<LearningCalendarState>;
    return {
      events: Array.isArray(parsed.events) ? parsed.events : [],
      dailyNotes: parsed.dailyNotes && typeof parsed.dailyNotes === 'object' ? parsed.dailyNotes : {},
    };
  } catch {
    return { events: [], dailyNotes: {} };
  }
}

export function saveLearningCalendar(state: LearningCalendarState, userId?: string | null): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(getStorageKey(userId), JSON.stringify(state));
  } catch {
    // ignore storage quota
  }
  saveCloudWorkspaceSlice('learningCalendar', state);
  window.dispatchEvent(new Event('tj:calendar-updated'));
}

/** Find any conflicting blocked events on the same date overlapping [startTime, startTime + durationMin). */
export function findOverlappingBlocks(
  events: CalendarBlockEvent[],
  date: string,
  startTime: string,
  durationMin: number,
  excludeId?: string,
): CalendarBlockEvent[] {
  const sA = timeToMinutes(startTime);
  const eA = sA + durationMin;
  return events.filter((ev) => {
    if (ev.id === excludeId || ev.date !== date || !ev.blocked) return false;
    const sB = timeToMinutes(ev.startTime);
    const eB = sB + ev.durationMin;
    return sA < eB && eA > sB;
  });
}

/** Suggest the earliest free non-overlapping slot between 07:00 and 22:00 on a given day. */
export function findNextFreeSlot(
  events: CalendarBlockEvent[],
  date: string,
  durationMin: number,
  preferredStart = '09:00',
): string {
  const startMin = Math.max(7 * 60, timeToMinutes(preferredStart));
  for (let cand = startMin; cand + durationMin <= 22 * 60 + 30; cand += 30) {
    const conflicts = findOverlappingBlocks(events, date, minutesToTime(cand), durationMin);
    if (conflicts.length === 0) return minutesToTime(cand);
  }
  for (let cand = 7 * 60; cand < startMin; cand += 30) {
    const conflicts = findOverlappingBlocks(events, date, minutesToTime(cand), durationMin);
    if (conflicts.length === 0) return minutesToTime(cand);
  }
  return preferredStart;
}

/** Export a day's or list of events into an RFC-5545 .ics calendar file for Apple/Google Calendar import. */
export function buildEventsIcs(events: CalendarBlockEvent[], calName = 'Tech Journal Study Calendar'): string {
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Tech Journal//Learning Calendar//EN',
    `X-WR-CALNAME:${calName}`,
  ];
  for (const ev of events) {
    const ymd = ev.date.replace(/-/g, '');
    const startMin = timeToMinutes(ev.startTime);
    const endMin = Math.min(23 * 60 + 59, startMin + ev.durationMin);
    const hhmmStart = minutesToTime(startMin).replace(':', '') + '00';
    const hhmmEnd = minutesToTime(endMin).replace(':', '') + '00';
    const desc = (ev.notes || ev.category).replace(/\r?\n/g, '\\n').replace(/[,;]/g, ' ');
    lines.push(
      'BEGIN:VEVENT',
      `UID:${ev.id}@techjournal.in`,
      `DTSTART:${ymd}T${hhmmStart}`,
      `DTEND:${ymd}T${hhmmEnd}`,
      `SUMMARY:${ev.title.replace(/[,;]/g, ' ')}`,
      `DESCRIPTION:${desc}`,
      'END:VEVENT',
    );
  }
  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}
