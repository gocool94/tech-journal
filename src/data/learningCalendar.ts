import { saveCloudWorkspaceSlice } from '../lib/workspaceSync';

export type CalendarEventCategory = 'learning' | 'interview' | 'practice' | 'todo' | 'note';
export type GoogleCalendarEventKind = 'event' | 'task' | 'meeting' | 'focus' | 'interview';
export type CalendarRecurrenceRule = 'none' | 'daily' | 'weekdays' | 'weekly' | 'monthly';

export interface CalendarSubtask {
  id: string;
  text: string;
  done: boolean;
}

export interface CalendarBlockEvent {
  id: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:MM (24-hour)
  durationMin: number; // custom duration in minutes (15..480)
  category: CalendarEventCategory;
  title: string;
  notes: string;
  done: boolean;
  blocked: boolean;
  linkedUrl?: string;
  createdAt: string;
  // Google Calendar extended fields (optional for 100% backward compat)
  eventKind?: GoogleCalendarEventKind;
  allDay?: boolean;
  endDate?: string;
  color?: string;
  location?: string;
  meetingLink?: string;
  attendees?: string[];
  recurrence?: CalendarRecurrenceRule;
  reminderMin?: number | null;
  availability?: 'busy' | 'free';
  priority?: 'low' | 'medium' | 'high';
  subtasks?: CalendarSubtask[];
  updatedAt?: string;
}

export interface LearningCalendarState {
  events: CalendarBlockEvent[];
  dailyNotes: Record<string, string>; // YYYY-MM-DD -> markdown/text notes
}

export const GOOGLE_CALENDAR_COLORS: Array<{ id: string; label: string; hex: string; softBg: string; border: string; text: string }> = [
  { id: 'blueberry', label: 'Blueberry', hex: '#0071e3', softBg: '#eff6ff', border: '#bfdbfe', text: '#1e3a8a' },
  { id: 'peacock', label: 'Peacock', hex: '#0891b2', softBg: '#ecfeff', border: '#a5f3fc', text: '#155e75' },
  { id: 'basil', label: 'Basil', hex: '#16a34a', softBg: '#f0fdf4', border: '#bbf7d0', text: '#14532d' },
  { id: 'sage', label: 'Sage', hex: '#008c7a', softBg: '#f0fdfa', border: '#99f6e4', text: '#134e4a' },
  { id: 'grape', label: 'Grape', hex: '#7c3aed', softBg: '#f5f3ff', border: '#ddd6fe', text: '#4c1d95' },
  { id: 'lavender', label: 'Lavender', hex: '#6366f1', softBg: '#eef2ff', border: '#c7d2fe', text: '#312e81' },
  { id: 'tomato', label: 'Tomato', hex: '#e11d48', softBg: '#fff1f2', border: '#fecdd3', text: '#881337' },
  { id: 'tangerine', label: 'Tangerine', hex: '#ea580c', softBg: '#fff7ed', border: '#fed7aa', text: '#7c2d12' },
  { id: 'banana', label: 'Banana', hex: '#d97706', softBg: '#fffbeb', border: '#fde68a', text: '#78350f' },
  { id: 'graphite', label: 'Graphite', hex: '#475569', softBg: '#f8fafc', border: '#cbd5e1', text: '#1e293b' },
];

export const GOOGLE_EVENT_KINDS: Array<{
  id: GoogleCalendarEventKind;
  label: string;
  defaultCategory: CalendarEventCategory;
  defaultColor: string;
  hint: string;
}> = [
  { id: 'task', label: 'Task', defaultCategory: 'todo', defaultColor: '#7c3aed', hint: 'Actionable checklist item with due time & priority' },
  { id: 'meeting', label: 'Meeting', defaultCategory: 'learning', defaultColor: '#0071e3', hint: 'Video call, guests, location & meeting link' },
  { id: 'focus', label: 'Focus Time', defaultCategory: 'practice', defaultColor: '#008c7a', hint: 'Auto-blocks calendar slot for deep study/DSA' },
  { id: 'interview', label: 'Interview', defaultCategory: 'interview', defaultColor: '#e11d48', hint: 'Recruiter screen, technical round, or mock loop' },
  { id: 'event', label: 'Event', defaultCategory: 'note', defaultColor: '#d97706', hint: 'General milestone, workshop, or reminder' },
];

export const REMINDER_OPTIONS: Array<{ value: number | null; label: string }> = [
  { value: null, label: 'No notification' },
  { value: 0, label: 'At time of event' },
  { value: 10, label: '10 minutes before' },
  { value: 30, label: '30 minutes before' },
  { value: 60, label: '1 hour before' },
  { value: 1440, label: '1 day before' },
];

export const RECURRENCE_OPTIONS: Array<{ value: CalendarRecurrenceRule; label: string }> = [
  { value: 'none', label: 'Does not repeat' },
  { value: 'daily', label: 'Daily (next 5 days)' },
  { value: 'weekdays', label: 'Every weekday (Mon–Fri)' },
  { value: 'weekly', label: 'Weekly (next 4 weeks)' },
  { value: 'monthly', label: 'Monthly (next 3 months)' },
];

export const CALENDAR_CATEGORIES: Array<{
  id: CalendarEventCategory;
  label: string;
  badgeClass: string;
  blockClass: string;
  dotColor: string;
}> = [
  {
    id: 'learning',
    label: 'Learning & Meetings',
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
    label: 'DSA / SQL Focus',
    badgeClass: 'bg-[#e6f7f5] text-[#008c7a] border-[#99f6e4]',
    blockClass: 'bg-[#f0fdfa] border-l-4 border-[#008c7a] text-[#134e4a]',
    dotColor: '#008c7a',
  },
  {
    id: 'todo',
    label: 'Task / To-Do',
    badgeClass: 'bg-[#f3e8ff] text-[#6d28d9] border-[#ddd6fe]',
    blockClass: 'bg-[#f5f3ff] border-l-4 border-[#7c3aed] text-[#4c1d95]',
    dotColor: '#7c3aed',
  },
  {
    id: 'note',
    label: 'Event & Note',
    badgeClass: 'bg-[#fef3c7] text-[#b45309] border-[#fde68a]',
    blockClass: 'bg-[#fffbeb] border-l-4 border-[#d97706] text-[#78350f]',
    dotColor: '#d97706',
  },
];

export interface QuickBlockTemplate {
  id: string;
  label: string;
  title: string;
  eventKind: GoogleCalendarEventKind;
  category: CalendarEventCategory;
  durationMin: number;
  notes: string;
  linkedUrl: string;
  generateMeet?: boolean;
}

export const QUICK_BLOCK_TEMPLATES: QuickBlockTemplate[] = [
  {
    id: 'dsa-deep',
    label: 'DSA Focus (60m)',
    title: 'Solve 2 DSA Problems + Analyze Complexity',
    eventKind: 'focus',
    category: 'practice',
    durationMin: 60,
    notes: 'Pick 1 Medium + 1 Hard from weakest topic, write clean tests & Big-O summary.',
    linkedUrl: '/practice',
  },
  {
    id: 'mock-meeting',
    label: 'Mock Meeting (45m)',
    title: 'Peer Mock Interview & Code Review Call',
    eventKind: 'meeting',
    category: 'interview',
    durationMin: 45,
    notes: 'Live video walkthrough: 5m intro, 30m coding/system design, 10m feedback.',
    linkedUrl: '/my-learning?tab=interview',
    generateMeet: true,
  },
  {
    id: 'daily-task',
    label: 'Prep Task (30m)',
    title: 'Review Missed SQL Queries & Update Resume Bullet',
    eventKind: 'task',
    category: 'todo',
    durationMin: 30,
    notes: 'Fix 2 weak SQL/DSA cases and log summary takeaway in daily notes.',
    linkedUrl: '/practice',
  },
  {
    id: 'course-block',
    label: 'Course + Lab (60m)',
    title: 'Complete Next Course Lesson & Exercise',
    eventKind: 'focus',
    category: 'learning',
    durationMin: 60,
    notes: 'Watch full lesson video without distraction and pass embedded coding checkpoint.',
    linkedUrl: '/learn',
  },
  {
    id: 'system-design',
    label: 'HLD Sync (45m)',
    title: 'System Design Architecture & Tradeoffs',
    eventKind: 'meeting',
    category: 'learning',
    durationMin: 45,
    notes: 'Sketch API contracts, DB schema, caching & sharding bottlenecks.',
    linkedUrl: '/interview-prep',
  },
  {
    id: 'cowork-buddy',
    label: 'Study Buddy Room (60m)',
    title: 'Accountability Co-Working & Silent Sprint',
    eventKind: 'meeting',
    category: 'learning',
    durationMin: 60,
    notes: 'Share goals at minute 0, silent deep-work sprint for 50m, wrap-up recap last 10m.',
    linkedUrl: '/practice',
    generateMeet: true,
  },
];

export interface WeeklyBlueprintProposal {
  id: string;
  date: string;
  startTime: string;
  durationMin: number;
  title: string;
  eventKind: GoogleCalendarEventKind;
  category: CalendarEventCategory;
  notes: string;
  linkedUrl?: string;
  meetingLink?: string;
  reason: string;
}

/** Generate Mon–Sun conflict-free study proposals tailored to weekly pace, weakest radar axis, due mistakes & interviews. */
export function generateWeeklyBlueprintProposals(params: {
  existingEvents: CalendarBlockEvent[];
  weekStartIso: string;
  hoursPerWeek: number;
  weakestAxisTitle: string;
  weakestAxisRoute: string;
  openMistakesCount: number;
  dueFlashcardsCount: number;
  interviewCompany?: string;
  interviewDate?: string;
  preferredTime?: string;
}): WeeklyBlueprintProposal[] {
  const {
    existingEvents,
    weekStartIso,
    hoursPerWeek,
    weakestAxisTitle,
    weakestAxisRoute,
    openMistakesCount,
    dueFlashcardsCount,
    interviewCompany,
    interviewDate,
    preferredTime = '09:00',
  } = params;

  const sessionCount = hoursPerWeek >= 15 ? 6 : hoursPerWeek <= 5 ? 3 : 5;
  const durationPerBlock = hoursPerWeek >= 15 ? 90 : hoursPerWeek <= 5 ? 45 : 60;

  const slots: Array<{
    dayOffset: number;
    title: string;
    eventKind: GoogleCalendarEventKind;
    category: CalendarEventCategory;
    durationMin: number;
    linkedUrl: string;
    reason: string;
    notes: string;
    generateMeet?: boolean;
  }> = [
    {
      dayOffset: 1, // Monday
      title: `Skill Gap Focus: ${weakestAxisTitle}`,
      eventKind: 'focus',
      category: 'practice',
      durationMin: durationPerBlock,
      linkedUrl: weakestAxisRoute,
      reason: 'Targets your weakest Skill Radar axis',
      notes: 'Deep-work block prioritized by your Skill Radar gap analysis.',
    },
    {
      dayOffset: 2, // Tuesday
      title:
        openMistakesCount > 0
          ? `Mistake Ledger & SM-2 Recall (${openMistakesCount} open)`
          : `SM-2 Flashcards + Timed Practice (${dueFlashcardsCount} due)`,
      eventKind: 'task',
      category: 'todo',
      durationMin: 45,
      linkedUrl: '/my-learning?tab=mastery',
      reason: 'Clears remediation queue & boosts retention',
      notes: 'Re-solve failed cases from first principles and convert rules to flashcards.',
    },
    {
      dayOffset: 3, // Wednesday
      title: interviewCompany
        ? `${interviewCompany} Architecture & Coding Sprint`
        : 'Core DSA + SQL Pattern Matrix Sprint',
      eventKind: 'focus',
      category: 'practice',
      durationMin: durationPerBlock,
      linkedUrl: '/practice',
      reason: 'Builds pattern speed & Big-O fluency',
      notes: 'Complete 2 pattern problems cleanly with complexity verification.',
    },
    {
      dayOffset: 4, // Thursday
      title: interviewCompany ? `${interviewCompany} Live Mock Interview Call` : 'Peer Mock Interview & Pitch Call',
      eventKind: 'meeting',
      category: 'interview',
      durationMin: 45,
      linkedUrl: '/my-learning?tab=interview',
      reason: interviewDate ? `Ahead of your ${interviewDate} interview` : 'Builds spoken clarity under timer',
      notes: '45m simulated interview with follow-up probing & scorecard.',
      generateMeet: true,
    },
    {
      dayOffset: 5, // Friday
      title: 'Course Lesson + Concept Vault Notes',
      eventKind: 'focus',
      category: 'learning',
      durationMin: durationPerBlock,
      linkedUrl: '/learn',
      reason: 'Closes active course milestones',
      notes: 'Watch video lesson and export takeaways to Knowledge Vault.',
    },
    {
      dayOffset: 0, // Sunday review
      title: 'Sunday Weekly Review & Plan Reset',
      eventKind: 'event',
      category: 'note',
      durationMin: 30,
      linkedUrl: '/calendar',
      reason: 'Locks in streak & next week blueprint',
      notes: 'Review weekly productivity score, claim streak shield if needed, set next week blocks.',
    },
  ];

  const proposals: WeeklyBlueprintProposal[] = [];
  const simulatedEvents = [...existingEvents];

  for (const item of slots.slice(0, sessionCount)) {
    const date = addDaysIso(weekStartIso, item.dayOffset);
    const freeStart = findNextFreeSlot(simulatedEvents, date, item.durationMin, preferredTime);
    const propId = `prop-${date}-${item.dayOffset}`;
    proposals.push({
      id: propId,
      date,
      startTime: freeStart,
      durationMin: item.durationMin,
      title: item.title,
      eventKind: item.eventKind,
      category: item.category,
      notes: item.notes,
      linkedUrl: item.linkedUrl,
      meetingLink: item.generateMeet ? generateMeetingRoomUrl(item.title) : undefined,
      reason: item.reason,
    });
    simulatedEvents.push({
      id: propId,
      date,
      startTime: freeStart,
      durationMin: item.durationMin,
      category: item.category,
      title: item.title,
      notes: item.notes,
      done: false,
      blocked: true,
      createdAt: '',
    });
  }

  return proposals.sort((a, b) => a.date.localeCompare(b.date) || a.startTime.localeCompare(b.startTime));
}

export function buildAccountabilityShareText(params: {
  name: string;
  date: string;
  score: number;
  grade: string;
  streakDays: number;
  learnedCount: number;
  weakestAxisLabel: string;
}): string {
  return [
    `Tech Journal Daily Check-In (${params.date}) — ${params.name}`,
    `• Productivity Score: ${params.score}/100 (Grade ${params.grade})`,
    `• Active Streak: ${params.streakDays} days`,
    `• Completed & Learnt Today: ${params.learnedCount} item(s)`,
    `• Current Focus Goal: ${params.weakestAxisLabel}`,
    `Track your own prep at https://www.techjournal.in/calendar`,
  ].join('\n');
}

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

export function addMonthsIso(baseIso: string, deltaMonths: number): string {
  const [y, m, d] = baseIso.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1 + deltaMonths, d || 1);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
}

export function startOfWeekIso(baseIso: string): string {
  const [y, m, d] = baseIso.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  const dow = dt.getDay();
  dt.setDate(dt.getDate() - dow);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
}

export function timeToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return (Number.isFinite(h) ? h : 9) * 60 + (Number.isFinite(m) ? m : 0);
}

export function minutesToTime(totalMin: number): string {
  const clamped = Math.max(0, Math.min(23 * 60 + 59, totalMin));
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

export function generateMeetingRoomUrl(title = 'study-sync'): string {
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 22) || 'session';
  const rand = Math.random().toString(36).slice(2, 7);
  return `https://meet.jit.si/TechJournal-${slug}-${rand}`;
}

export function expandRecurrenceDates(startDate: string, rule: CalendarRecurrenceRule): string[] {
  if (rule === 'none') return [startDate];
  const dates: string[] = [startDate];
  if (rule === 'daily') {
    for (let i = 1; i < 5; i++) dates.push(addDaysIso(startDate, i));
  } else if (rule === 'weekdays') {
    let cur = startDate;
    while (dates.length < 5) {
      cur = addDaysIso(cur, 1);
      const [y, m, d] = cur.split('-').map(Number);
      const dow = new Date(y, (m || 1) - 1, d || 1).getDay();
      if (dow !== 0 && dow !== 6) dates.push(cur);
    }
  } else if (rule === 'weekly') {
    for (let i = 1; i < 4; i++) dates.push(addDaysIso(startDate, i * 7));
  } else if (rule === 'monthly') {
    for (let i = 1; i < 3; i++) dates.push(addMonthsIso(startDate, i));
  }
  return dates;
}

export function buildGoogleCalendarTemplateUrl(ev: CalendarBlockEvent): string {
  const ymd = ev.date.replace(/-/g, '');
  let datesParam = '';
  if (ev.allDay) {
    const nextDay = addDaysIso(ev.date, 1).replace(/-/g, '');
    datesParam = `${ymd}/${nextDay}`;
  } else {
    const startMin = timeToMinutes(ev.startTime);
    const endMin = Math.min(23 * 60 + 59, startMin + ev.durationMin);
    const hhmmStart = minutesToTime(startMin).replace(':', '') + '00';
    const hhmmEnd = minutesToTime(endMin).replace(':', '') + '00';
    datesParam = `${ymd}T${hhmmStart}/${ymd}T${hhmmEnd}`;
  }
  const detailsParts = [
    ev.notes,
    ev.meetingLink ? `Meeting Link: ${ev.meetingLink}` : '',
    ev.attendees && ev.attendees.length > 0 ? `Guests: ${ev.attendees.join(', ')}` : '',
  ].filter(Boolean);

  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: ev.title,
    dates: datesParam,
    details: detailsParts.join('\n\n'),
  });
  if (ev.location) params.set('location', ev.location);
  if (ev.attendees && ev.attendees.length > 0) {
    const emails = ev.attendees.filter((a) => a.includes('@'));
    if (emails.length > 0) params.set('add', emails.join(','));
  }
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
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
    if (ev.id === excludeId || ev.date !== date || !ev.blocked || ev.allDay) return false;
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
    const descParts = [
      ev.notes || ev.category,
      ev.meetingLink ? `Meeting: ${ev.meetingLink}` : '',
      ev.attendees && ev.attendees.length > 0 ? `Guests: ${ev.attendees.join(', ')}` : '',
    ].filter(Boolean);
    const desc = descParts.join('\\n').replace(/[,;]/g, ' ');
    lines.push(
      'BEGIN:VEVENT',
      `UID:${ev.id}@techjournal.in`,
      ev.allDay ? `DTSTART;VALUE=DATE:${ymd}` : `DTSTART:${ymd}T${hhmmStart}`,
      ev.allDay ? `DTEND;VALUE=DATE:${addDaysIso(ev.date, 1).replace(/-/g, '')}` : `DTEND:${ymd}T${hhmmEnd}`,
      `SUMMARY:${ev.title.replace(/[,;]/g, ' ')}`,
      `DESCRIPTION:${desc}`,
      ...(ev.location ? [`LOCATION:${ev.location.replace(/[,;]/g, ' ')}`] : []),
      ...(ev.meetingLink ? [`URL:${ev.meetingLink}`] : []),
      'END:VEVENT',
    );
  }
  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}
