import { useSyncExternalStore } from 'react';
import { auth } from './auth';
import { saveCloudWorkspaceSlice } from './workspaceSync';
import type { ProgressState } from './progress';
import type { ProblemSubmission } from './submissions';
import type { CalendarBlockEvent, LearningCalendarState } from '../data/learningCalendar';
import type { InterviewPrepState } from '../data/interviewSchedule';
import type { LearningSportState } from '../data/learningSport';
import type { Planner2027Profile } from '../data/planner2027';

export type DailyActivityKind =
  | 'lesson-watch'
  | 'lesson-done'
  | 'problem-solved'
  | 'problem-attempt'
  | 'roadmap'
  | 'cert-exam'
  | 'mock-interview'
  | 'manual-study';

export interface DailyActivityEntry {
  id: string;
  date: string; // YYYY-MM-DD local date
  timestamp: string; // ISO
  kind: DailyActivityKind;
  title: string;
  subtitle?: string;
  route?: string;
  meta?: string;
  durationMin?: number;
}

export type DailyActivityStore = Record<string, DailyActivityEntry[]>;

export interface LearnedDigestItem {
  id: string;
  kind:
    | 'problem-solved'
    | 'problem-attempt'
    | 'lesson-done'
    | 'lesson-watch'
    | 'task-done'
    | 'meeting-done'
    | 'roadmap'
    | 'cert-exam'
    | 'mock-interview'
    | 'github'
    | 'manual-study';
  title: string;
  subtitle: string;
  badge: string;
  meta?: string;
  timeLabel?: string;
  route?: string;
  removableId?: string;
}

export interface ProductivityPillar {
  id: 'practice' | 'learning' | 'calendar' | 'reflection';
  label: string;
  score: number;
  max: number;
  detail: string;
  color: string;
}

export interface DailyProductivityReport {
  date: string;
  score: number;
  grade: 'S' | 'A' | 'B' | 'C' | 'D';
  statusLabel: string;
  personalTargetLabel: string;
  nextActionTip: string;
  pillars: ProductivityPillar[];
  learnedItems: LearnedDigestItem[];
  counts: {
    problemsSolved: number;
    problemAttempts: number;
    lessonsDone: number;
    lessonsWatched: number;
    roadmapUpdates: number;
    certSessions: number;
    mockSessions: number;
    tasksDone: number;
    tasksTotal: number;
    meetingsDone: number;
    meetingsTotal: number;
    scheduledMinutes: number;
    completedMinutes: number;
    githubCommits: number;
    manualMinutes: number;
    hasNote: boolean;
    activeDayRecorded: boolean;
  };
}

const STORAGE_BASE = 'tj:daily-activity:v1';
const UPDATE_EVENT = 'tj:daily-activity-updated';
const listeners = new Set<() => void>();

export function toLocalDateKey(input?: string | Date): string {
  const d =
    input instanceof Date
      ? input
      : input
        ? /^\d{4}-\d{2}-\d{2}$/.test(input)
          ? (() => {
              const [y, m, day] = input.split('-').map(Number);
              return new Date(y, (m || 1) - 1, day || 1);
            })()
          : new Date(input)
        : new Date();
  if (Number.isNaN(d.getTime())) {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  }
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function getStorageKey(userId?: string | null): string {
  const resolved = userId ?? auth.getCurrentUser()?.id ?? null;
  return resolved ? `${STORAGE_BASE}:${resolved}` : STORAGE_BASE;
}

export function loadDailyActivityStore(userId?: string | null): DailyActivityStore {
  if (typeof window === 'undefined') return {};
  try {
    const key = getStorageKey(userId);
    const raw = localStorage.getItem(key) || (userId ? localStorage.getItem(STORAGE_BASE) : null);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    return parsed as DailyActivityStore;
  } catch {
    return {};
  }
}

function saveDailyActivityStore(store: DailyActivityStore, userId?: string | null): void {
  if (typeof window === 'undefined') return;
  // Prune to newest 90 active dates to keep storage lightweight
  const keys = Object.keys(store).sort().slice(-90);
  const pruned: DailyActivityStore = {};
  for (const k of keys) {
    if (Array.isArray(store[k]) && store[k].length > 0) {
      pruned[k] = store[k].slice(0, 60);
    }
  }
  const serialized = JSON.stringify(pruned);
  cachedSnapshotKey = '';
  try {
    localStorage.setItem(getStorageKey(userId), serialized);
  } catch {
    // ignore storage quota errors
  }
  saveCloudWorkspaceSlice('dailyActivity', pruned);
  listeners.forEach((l) => l());
  window.dispatchEvent(new Event(UPDATE_EVENT));
}

export function recordDailyActivity(
  entry: Omit<DailyActivityEntry, 'id' | 'date' | 'timestamp'> & {
    date?: string;
    timestamp?: string;
  },
  userId?: string | null,
): void {
  if (typeof window === 'undefined') return;
  const nowIso = entry.timestamp ?? new Date().toISOString();
  const date = entry.date ?? toLocalDateKey(nowIso);
  const store = loadDailyActivityStore(userId);
  const list = store[date] ?? [];

  const normTitle = entry.title.trim();
  if (!normTitle) return;

  // Upgrade problem-attempt -> problem-solved cleanly, or refresh timestamp without duplicates
  const existingIdx = list.findIndex(
    (item) =>
      item.kind === entry.kind &&
      item.title.toLowerCase() === normTitle.toLowerCase() &&
      entry.kind !== 'manual-study',
  );

  const nextEntry: DailyActivityEntry = {
    id: existingIdx >= 0 ? list[existingIdx].id : `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    date,
    timestamp: nowIso,
    kind: entry.kind,
    title: normTitle,
    subtitle: entry.subtitle,
    route: entry.route,
    meta: entry.meta,
    durationMin: entry.durationMin,
  };

  let nextList: DailyActivityEntry[];
  if (existingIdx >= 0) {
    nextList = [nextEntry, ...list.filter((_, idx) => idx !== existingIdx)];
  } else {
    nextList = [nextEntry, ...list].slice(0, 60);
  }

  // If problem solved, remove earlier redundant attempt card for the same title on the same day
  if (entry.kind === 'problem-solved') {
    nextList = nextList.filter(
      (item) => !(item.kind === 'problem-attempt' && item.title.toLowerCase() === normTitle.toLowerCase()),
    );
  }

  saveDailyActivityStore({ ...store, [date]: nextList }, userId);
}

export function removeDailyActivity(date: string, id: string, userId?: string | null): void {
  const store = loadDailyActivityStore(userId);
  const list = store[date];
  if (!list) return;
  const filtered = list.filter((item) => item.id !== id);
  const next = { ...store };
  if (filtered.length > 0) next[date] = filtered;
  else delete next[date];
  saveDailyActivityStore(next, userId);
}

let cachedSnapshotKey = '';
let cachedSnapshotVal: DailyActivityStore = {};

export function useDailyActivity(userId?: string | null): DailyActivityStore {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      const onExternal = () => {
        cachedSnapshotKey = '';
        cb();
      };
      window.addEventListener(UPDATE_EVENT, onExternal);
      window.addEventListener('tj:workspace-synced', onExternal);
      return () => {
        listeners.delete(cb);
        window.removeEventListener(UPDATE_EVENT, onExternal);
        window.removeEventListener('tj:workspace-synced', onExternal);
      };
    },
    () => {
      const storageKey = getStorageKey(userId);
      const raw = typeof window !== 'undefined' ? localStorage.getItem(storageKey) || '' : '';
      const cacheId = `${storageKey}::${raw}`;
      if (cacheId !== cachedSnapshotKey) {
        cachedSnapshotKey = cacheId;
        cachedSnapshotVal = loadDailyActivityStore(userId);
      }
      return cachedSnapshotVal;
    },
  );
}

function formatClockTime(iso: string): string {
  try {
    return new Date(iso).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
  } catch {
    return '';
  }
}

function resolveEventKind(ev: CalendarBlockEvent): 'task' | 'meeting' | 'event' | 'focus' | 'interview' {
  if (ev.eventKind) return ev.eventKind;
  if (ev.category === 'todo') return 'task';
  if (ev.category === 'interview') return 'interview';
  if (ev.category === 'learning' || ev.category === 'practice') return 'focus';
  return 'event';
}

export function computeDailyProductivityReport(params: {
  date: string;
  today: string;
  progressState: ProgressState;
  calendarState: LearningCalendarState;
  dailyStore: DailyActivityStore;
  submissionsMap: Record<string, ProblemSubmission[]>;
  interviewState: InterviewPrepState;
  sportState: LearningSportState;
  plannerProfile: Planner2027Profile | null;
  problemLookup?: Map<string, { title: string; category: string; difficulty: string }>;
}): DailyProductivityReport {
  const {
    date,
    today,
    progressState,
    calendarState,
    dailyStore,
    submissionsMap,
    interviewState,
    sportState,
    plannerProfile,
    problemLookup,
  } = params;

  const logEntries = dailyStore[date] ?? [];
  const learnedItems: LearnedDigestItem[] = [];
  const seenKeys = new Set<string>();

  const pushUnique = (dedupeKey: string, item: LearnedDigestItem) => {
    if (seenKeys.has(dedupeKey)) return;
    seenKeys.add(dedupeKey);
    learnedItems.push(item);
  };

  let problemsSolved = 0;
  let problemAttempts = 0;
  let lessonsDone = 0;
  let lessonsWatched = 0;
  let roadmapUpdates = 0;
  let certSessions = 0;
  let manualMinutes = 0;

  // 1. Explicit daily activity log entries (from live actions & manual study logs)
  for (const entry of logEntries) {
    const resolvedMeta = problemLookup?.get(entry.title);
    const displayTitle = resolvedMeta ? resolvedMeta.title : entry.title;
    const displaySub =
      entry.subtitle ||
      (resolvedMeta ? `${resolvedMeta.category} · ${resolvedMeta.difficulty}` : 'Tech Journal Activity');

    if (entry.kind === 'problem-solved') {
      problemsSolved += 1;
      pushUnique(`prob-s:${displayTitle.toLowerCase()}`, {
        id: entry.id,
        kind: 'problem-solved',
        title: displayTitle,
        subtitle: displaySub,
        badge: 'Solved',
        meta: entry.meta,
        timeLabel: formatClockTime(entry.timestamp),
        route: entry.route,
      });
    } else if (entry.kind === 'problem-attempt') {
      problemAttempts += 1;
      pushUnique(`prob-a:${displayTitle.toLowerCase()}`, {
        id: entry.id,
        kind: 'problem-attempt',
        title: displayTitle,
        subtitle: displaySub,
        badge: 'Practiced',
        meta: entry.meta,
        timeLabel: formatClockTime(entry.timestamp),
        route: entry.route,
      });
    } else if (entry.kind === 'lesson-done') {
      lessonsDone += 1;
      pushUnique(`les-d:${entry.title.toLowerCase()}`, {
        id: entry.id,
        kind: 'lesson-done',
        title: entry.title,
        subtitle: entry.subtitle || 'Completed Course Lesson',
        badge: 'Completed',
        timeLabel: formatClockTime(entry.timestamp),
        route: entry.route,
      });
    } else if (entry.kind === 'lesson-watch') {
      lessonsWatched += 1;
      pushUnique(`les-w:${entry.title.toLowerCase()}`, {
        id: entry.id,
        kind: 'lesson-watch',
        title: entry.title,
        subtitle: entry.subtitle || 'Watched Lesson',
        badge: 'Watched',
        timeLabel: formatClockTime(entry.timestamp),
        route: entry.route,
      });
    } else if (entry.kind === 'roadmap') {
      roadmapUpdates += 1;
      pushUnique(`rm:${entry.id}`, {
        id: entry.id,
        kind: 'roadmap',
        title: entry.title,
        subtitle: entry.subtitle || 'Career Roadmap Milestone',
        badge: 'Roadmap',
        timeLabel: formatClockTime(entry.timestamp),
        route: entry.route || '/roadmap',
      });
    } else if (entry.kind === 'cert-exam') {
      certSessions += 1;
      pushUnique(`cert:${entry.title.toLowerCase()}`, {
        id: entry.id,
        kind: 'cert-exam',
        title: entry.title,
        subtitle: entry.subtitle || 'Certification Practice',
        badge: 'Cert Exam',
        meta: entry.meta,
        timeLabel: formatClockTime(entry.timestamp),
        route: entry.route || '/certifications',
      });
    } else if (entry.kind === 'manual-study') {
      manualMinutes += entry.durationMin || 30;
      pushUnique(`manual:${entry.id}`, {
        id: entry.id,
        kind: 'manual-study',
        title: entry.title,
        subtitle: entry.subtitle || 'Self-Logged Study Session',
        badge: `${entry.durationMin || 30}m Study`,
        timeLabel: formatClockTime(entry.timestamp),
        removableId: entry.id,
      });
    }
  }

  // 2. Harvest historical IDE submissions with ISO dates (avoid double counting same title)
  for (const [problemId, subs] of Object.entries(submissionsMap)) {
    if (!Array.isArray(subs)) continue;
    const onDate = subs.filter((s) => toLocalDateKey(s.createdAt) === date);
    if (onDate.length === 0) continue;
    const meta = problemLookup?.get(problemId);
    const title = meta?.title ?? problemId;
    const bestPassed = onDate.find((s) => s.allPassed) ?? onDate[0];
    const keySolved = `prob-s:${title.toLowerCase()}`;
    const keyAttempt = `prob-a:${title.toLowerCase()}`;
    if (bestPassed.allPassed && !seenKeys.has(keySolved)) {
      problemsSolved += 1;
      pushUnique(keySolved, {
        id: `sub-${bestPassed.id}`,
        kind: 'problem-solved',
        title,
        subtitle: meta ? `${meta.category} · ${meta.difficulty}` : `${bestPassed.lang.toUpperCase()} Problem`,
        badge: 'Solved',
        meta: `${bestPassed.timeComplexity} · ${bestPassed.lang.toUpperCase()}`,
        timeLabel: formatClockTime(bestPassed.createdAt),
        route: `/practice/${problemId}`,
      });
    } else if (!bestPassed.allPassed && !seenKeys.has(keySolved) && !seenKeys.has(keyAttempt)) {
      problemAttempts += 1;
      pushUnique(keyAttempt, {
        id: `sub-${bestPassed.id}`,
        kind: 'problem-attempt',
        title,
        subtitle: meta ? `${meta.category} · ${meta.difficulty}` : `${bestPassed.lang.toUpperCase()} Attempt`,
        badge: `${bestPassed.passedCount}/${bestPassed.totalCount} Tests`,
        meta: bestPassed.timeComplexity,
        timeLabel: formatClockTime(bestPassed.createdAt),
        route: `/practice/${problemId}`,
      });
    }
  }

  // 3. Harvest watch history entries whose timestamp matches `date`
  for (const h of progressState.history) {
    const matchLast = toLocalDateKey(h.lastWatchedAt) === date;
    const matchFirst = toLocalDateKey(h.firstWatchedAt) === date;
    if (!matchLast && !matchFirst) continue;
    const doneKey = `les-d:${h.lessonTitle.toLowerCase()}`;
    const watchKey = `les-w:${h.lessonTitle.toLowerCase()}`;
    if (h.completed && !seenKeys.has(doneKey)) {
      lessonsDone += 1;
      pushUnique(doneKey, {
        id: `hist-d-${h.key}`,
        kind: 'lesson-done',
        title: `Lesson ${h.lessonNumber}: ${h.lessonTitle}`,
        subtitle: h.courseTitle,
        badge: 'Completed',
        timeLabel: formatClockTime(h.lastWatchedAt),
        route: `/learn/${h.courseSlug}/${h.lessonId}`,
      });
    } else if (!seenKeys.has(doneKey) && !seenKeys.has(watchKey)) {
      lessonsWatched += 1;
      pushUnique(watchKey, {
        id: `hist-w-${h.key}`,
        kind: 'lesson-watch',
        title: `Lesson ${h.lessonNumber}: ${h.lessonTitle}`,
        subtitle: h.courseTitle,
        badge: 'Watched',
        timeLabel: formatClockTime(h.lastWatchedAt),
        route: `/learn/${h.courseSlug}/${h.lessonId}`,
      });
    }
  }

  // 4. Mock interview sessions completed on `date`
  let mockSessions = 0;
  for (const ms of interviewState.mockSessions) {
    if (toLocalDateKey(ms.completedAt) !== date) continue;
    mockSessions += 1;
    pushUnique(`mock:${ms.id}`, {
      id: `mock-${ms.id}`,
      kind: 'mock-interview',
      title: `${ms.companyName} Mock Interview (${ms.track})`,
      subtitle: `${ms.questionCount} questions answered`,
      badge: `${ms.overallScore}/100`,
      meta: `${Math.max(1, Math.round(ms.durationSec / 60))}m session`,
      timeLabel: formatClockTime(ms.completedAt),
      route: '/my-learning?tab=interview',
    });
  }

  // 5. Calendar Tasks, Meetings & Focus Blocks on `date`
  const dayEvents = calendarState.events.filter((e) => e.date === date);
  let tasksDone = 0;
  let tasksTotal = 0;
  let meetingsDone = 0;
  let meetingsTotal = 0;
  let scheduledMinutes = 0;
  let completedMinutes = 0;

  for (const ev of dayEvents) {
    const kind = resolveEventKind(ev);
    scheduledMinutes += ev.allDay ? 60 : ev.durationMin;
    if (kind === 'meeting' || kind === 'interview') {
      meetingsTotal += 1;
      if (ev.done) {
        meetingsDone += 1;
        completedMinutes += ev.allDay ? 60 : ev.durationMin;
        pushUnique(`cal-m:${ev.id}`, {
          id: `cal-m-${ev.id}`,
          kind: 'meeting-done',
          title: ev.title,
          subtitle: kind === 'interview' ? 'Interview Session' : 'Scheduled Meeting',
          badge: 'Completed',
          timeLabel: ev.allDay ? 'All day' : ev.startTime,
          route: ev.linkedUrl,
        });
      }
    } else {
      tasksTotal += 1;
      if (ev.done) {
        tasksDone += 1;
        completedMinutes += ev.allDay ? 60 : ev.durationMin;
        pushUnique(`cal-t:${ev.id}`, {
          id: `cal-t-${ev.id}`,
          kind: 'task-done',
          title: ev.title,
          subtitle: kind === 'focus' ? 'Focus Block Completed' : 'Calendar Task Completed',
          badge: `${ev.durationMin}m Done`,
          timeLabel: ev.allDay ? 'All day' : ev.startTime,
          route: ev.linkedUrl,
        });
      }
    }
  }

  // 6. GitHub commits pushed on `date`
  const githubCommits = sportState.cachedGitHub?.dailyCommitCounts?.[date] ?? 0;
  if (githubCommits > 0) {
    const matchingCommits = (sportState.cachedGitHub?.recentCommits ?? []).filter(
      (c) => toLocalDateKey(c.date) === date,
    );
    const firstMsg = matchingCommits[0]?.message?.split('\n')[0] || '';
    pushUnique(`gh:${date}`, {
      id: `gh-${date}`,
      kind: 'github',
      title: `${githubCommits} GitHub Commit${githubCommits === 1 ? '' : 's'} Pushed`,
      subtitle: firstMsg ? `Latest: "${firstMsg}"` : `Synced from @${sportState.cachedGitHub?.username}`,
      badge: 'GitHub',
      route: '/my-learning?tab=arena',
    });
  }

  const noteText = (calendarState.dailyNotes[date] ?? '').trim();
  const hasNote = noteText.length > 0;
  const activeDayRecorded = progressState.days.includes(date);

  // Personalized target calibrated from user's 2027 Career Plan
  const hoursPerWeek = plannerProfile?.hoursPerWeek ?? 10;
  const targetMinutes = hoursPerWeek >= 15 ? 120 : hoursPerWeek <= 5 ? 45 : 75;
  const targetProblems = hoursPerWeek >= 15 ? 3 : hoursPerWeek <= 5 ? 1 : 2;
  const personalTargetLabel = plannerProfile
    ? `${hoursPerWeek}h/wk pace · ${targetMinutes}m/day target`
    : `Balanced pace · ${targetMinutes}m/day target`;

  // Compute 4 Productivity Pillars (max 100 pts)
  const practicePts = Math.min(30, problemsSolved * 15 + problemAttempts * 6);
  const learningPts = Math.min(
    25,
    lessonsDone * 14 +
      lessonsWatched * 7 +
      roadmapUpdates * 8 +
      certSessions * 12 +
      Math.round(manualMinutes * 0.25),
  );

  const totalBlocks = tasksTotal + meetingsTotal;
  const doneBlocks = tasksDone + meetingsDone;
  let calendarPts = 0;
  let calendarDetail = '';
  if (totalBlocks > 0) {
    const completionRatio = doneBlocks / totalBlocks;
    const blockExecutionPts = Math.round(completionRatio * 15);
    const focusRatioPts = Math.min(10, Math.round((completedMinutes / Math.max(1, targetMinutes)) * 10));
    calendarPts = Math.min(25, blockExecutionPts + focusRatioPts);
    calendarDetail = `${doneBlocks}/${totalBlocks} scheduled tasks & meetings completed (${completedMinutes}m)`;
  } else {
    const inferredStudyMins = manualMinutes + lessonsDone * 25 + problemsSolved * 20;
    calendarPts = Math.min(10, Math.round((inferredStudyMins / Math.max(1, targetMinutes)) * 10));
    calendarDetail =
      inferredStudyMins > 0
        ? 'Self-paced study logged · schedule a task on this day for full score'
        : 'No tasks or meetings scheduled on calendar yet';
  }

  const notePts = hasNote ? (noteText.length >= 60 ? 10 : 8) : 0;
  const outputPts = Math.min(6, githubCommits * 3 + (mockSessions > 0 ? 6 : 0));
  const consistencyPts =
    activeDayRecorded || problemsSolved > 0 || lessonsDone > 0 || lessonsWatched > 0 || doneBlocks > 0 ? 4 : 0;
  const reflectionPts = Math.min(20, notePts + outputPts + consistencyPts);

  const score = Math.min(100, Math.max(0, practicePts + learningPts + calendarPts + reflectionPts));

  const grade: DailyProductivityReport['grade'] =
    score >= 90 ? 'S' : score >= 75 ? 'A' : score >= 55 ? 'B' : score >= 30 ? 'C' : 'D';

  const statusLabel =
    score >= 90
      ? 'Peak Flow'
      : score >= 75
        ? 'High Momentum'
        : score >= 55
          ? 'Solid Progress'
          : score >= 30
            ? 'Warming Up'
            : date > today
              ? 'Planned Ahead'
              : 'Quiet Day';

  let nextActionTip = 'Peak productivity achieved — keep your streak steady!';
  if (score < 90) {
    if (totalBlocks === 0) {
      nextActionTip = `Schedule a ${targetMinutes}m Task or Focus block on this day (+15 execution pts potential).`;
    } else if (doneBlocks < totalBlocks) {
      nextActionTip = `Complete ${totalBlocks - doneBlocks} pending calendar item(s) (+${Math.max(1, 15 - Math.round((doneBlocks / totalBlocks) * 15))} pts).`;
    } else if (problemsSolved < targetProblems) {
      nextActionTip = `Solve 1 coding or SQL problem (+15 pts) toward your ${targetProblems}/day goal.`;
    } else if (lessonsDone === 0) {
      nextActionTip = 'Complete 1 course lesson or certification session (+12–14 pts).';
    } else if (!hasNote) {
      nextActionTip = 'Write a short "What I Learnt" reflection note for this day (+8–10 pts).';
    }
  }

  const pillars: ProductivityPillar[] = [
    {
      id: 'practice',
      label: 'Coding & SQL Execution',
      score: practicePts,
      max: 30,
      detail: `${problemsSolved} solved · ${problemAttempts} attempt${problemAttempts === 1 ? '' : 's'}`,
      color: '#008c7a',
    },
    {
      id: 'learning',
      label: 'Courses, Certs & Notes',
      score: learningPts,
      max: 25,
      detail: `${lessonsDone} completed · ${lessonsWatched} watched · ${manualMinutes}m self-study`,
      color: '#0071e3',
    },
    {
      id: 'calendar',
      label: 'Calendar & Meeting Execution',
      score: calendarPts,
      max: 25,
      detail: calendarDetail,
      color: '#7c3aed',
    },
    {
      id: 'reflection',
      label: 'Takeaways & Output',
      score: reflectionPts,
      max: 20,
      detail: `${hasNote ? 'Daily note saved' : 'No study note'} · ${githubCommits} GitHub commit${githubCommits === 1 ? '' : 's'}`,
      color: '#d97706',
    },
  ];

  return {
    date,
    score,
    grade,
    statusLabel,
    personalTargetLabel,
    nextActionTip,
    pillars,
    learnedItems,
    counts: {
      problemsSolved,
      problemAttempts,
      lessonsDone,
      lessonsWatched,
      roadmapUpdates,
      certSessions,
      mockSessions,
      tasksDone,
      tasksTotal,
      meetingsDone,
      meetingsTotal,
      scheduledMinutes,
      completedMinutes,
      githubCommits,
      manualMinutes,
      hasNote,
      activeDayRecorded,
    },
  };
}
