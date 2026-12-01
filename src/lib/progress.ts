import { useSyncExternalStore } from 'react';
import { auth } from './auth';

export interface WatchHistoryEntry {
  key: string; // `${courseSlug}:${lessonId}`
  courseSlug: string;
  courseTitle: string;
  lessonId: string;
  lessonNumber: number;
  lessonTitle: string;
  videoUrl?: string;
  firstWatchedAt: string;
  lastWatchedAt: string;
  watchCount: number;
  completed: boolean;
}

export interface ProgressState {
  lessons: string[]; // `${topicSlug}:${lessonId}`
  solved: string[]; // problem ids
  days: string[]; // YYYY-MM-DD of activity
  last?: { topic: string; video?: string };
  history: WatchHistoryEntry[]; // most recent first
}

const LEGACY_KEY = 'tj:progress';

function storageKeyFor(userId?: string | null): string {
  return userId ? `tj:progress:user:${userId}` : 'tj:progress:guest';
}

function emptyState(): ProgressState {
  return { lessons: [], solved: [], days: [], history: [] };
}

function normalizeState(raw: Partial<ProgressState> | null): ProgressState {
  if (!raw) return emptyState();
  return {
    lessons: Array.isArray(raw.lessons) ? raw.lessons : [],
    solved: Array.isArray(raw.solved) ? raw.solved : [],
    days: Array.isArray(raw.days) ? raw.days : [],
    last: raw.last,
    history: Array.isArray(raw.history) ? raw.history : [],
  };
}

function readForUser(userId?: string | null): ProgressState {
  if (typeof window === 'undefined') return emptyState();
  const key = storageKeyFor(userId);
  try {
    const raw = localStorage.getItem(key);
    if (raw) return normalizeState(JSON.parse(raw));
  } catch {
    /* ignore */
  }

  // One-time migration from legacy unscoped progress key
  try {
    const legacy = localStorage.getItem(LEGACY_KEY);
    if (legacy) {
      const migrated = normalizeState(JSON.parse(legacy));
      localStorage.setItem(key, JSON.stringify(migrated));
      return migrated;
    }
  } catch {
    /* ignore */
  }

  return emptyState();
}

function mergeStates(primary: ProgressState, guest: ProgressState): ProgressState {
  const lessons = Array.from(new Set([...primary.lessons, ...guest.lessons]));
  const solved = Array.from(new Set([...primary.solved, ...guest.solved]));
  const days = Array.from(new Set([...primary.days, ...guest.days]));

  const historyMap = new Map<string, WatchHistoryEntry>();
  for (const item of [...guest.history, ...primary.history]) {
    const prev = historyMap.get(item.key);
    if (!prev) {
      historyMap.set(item.key, { ...item });
    } else {
      historyMap.set(item.key, {
        ...prev,
        firstWatchedAt:
          item.firstWatchedAt < prev.firstWatchedAt ? item.firstWatchedAt : prev.firstWatchedAt,
        lastWatchedAt:
          item.lastWatchedAt > prev.lastWatchedAt ? item.lastWatchedAt : prev.lastWatchedAt,
        watchCount: Math.max(prev.watchCount, item.watchCount),
        completed: prev.completed || item.completed,
      });
    }
  }

  const history = Array.from(historyMap.values()).sort((a, b) =>
    b.lastWatchedAt.localeCompare(a.lastWatchedAt),
  );

  return {
    lessons,
    solved,
    days,
    last: primary.last ?? guest.last,
    history,
  };
}

let activeUserId: string | null = auth.getCurrentUser()?.id ?? null;
let state: ProgressState = readForUser(activeUserId);
const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((l) => l());
}

function set(next: ProgressState) {
  state = next;
  if (typeof window !== 'undefined') {
    localStorage.setItem(storageKeyFor(activeUserId), JSON.stringify(next));
  }
  notify();
}

// Automatically switch to the signed-in user's isolated watch history & progress
auth.subscribe(() => {
  const nextUserId = auth.getCurrentUser()?.id ?? null;
  if (nextUserId === activeUserId) return;

  const previousWasGuest = activeUserId === null;
  const guestSnapshot = previousWasGuest ? state : emptyState();

  activeUserId = nextUserId;
  let loaded = readForUser(activeUserId);

  // If signing in from a guest session that already watched videos, merge into the user's account
  if (
    activeUserId &&
    previousWasGuest &&
    (guestSnapshot.history.length > 0 || guestSnapshot.lessons.length > 0 || guestSnapshot.solved.length > 0)
  ) {
    loaded = mergeStates(loaded, guestSnapshot);
    localStorage.setItem(storageKeyFor(activeUserId), JSON.stringify(loaded));
    localStorage.removeItem(storageKeyFor(null));
  }

  state = loaded;
  notify();
});

const fmt = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const withToday = (s: ProgressState): ProgressState =>
  s.days.includes(fmt(new Date())) ? s : { ...s, days: [...s.days, fmt(new Date())] };

export const lessonKey = (topic: string, video?: string) => `${topic}:${video ?? 'playlist'}`;

export const progress = {
  recordWatch(entry: {
    courseSlug: string;
    courseTitle: string;
    lessonId: string;
    lessonNumber: number;
    lessonTitle: string;
    videoUrl?: string;
  }) {
    const key = lessonKey(entry.courseSlug, entry.lessonId);
    const now = new Date().toISOString();
    const existing = state.history.find((h) => h.key === key);

    // Avoid inflating watchCount if the same lesson re-fires within 10 seconds
    if (existing && Date.now() - Date.parse(existing.lastWatchedAt) < 10_000) {
      if (state.last?.topic !== entry.courseSlug || state.last?.video !== entry.lessonId) {
        set({ ...state, last: { topic: entry.courseSlug, video: entry.lessonId } });
      }
      return;
    }

    const updatedEntry: WatchHistoryEntry = existing
      ? {
          ...existing,
          courseTitle: entry.courseTitle,
          lessonTitle: entry.lessonTitle,
          videoUrl: entry.videoUrl ?? existing.videoUrl,
          lastWatchedAt: now,
          watchCount: existing.watchCount + 1,
          completed: existing.completed || state.lessons.includes(key),
        }
      : {
          key,
          courseSlug: entry.courseSlug,
          courseTitle: entry.courseTitle,
          lessonId: entry.lessonId,
          lessonNumber: entry.lessonNumber,
          lessonTitle: entry.lessonTitle,
          videoUrl: entry.videoUrl,
          firstWatchedAt: now,
          lastWatchedAt: now,
          watchCount: 1,
          completed: state.lessons.includes(key),
        };

    const nextHistory = [updatedEntry, ...state.history.filter((h) => h.key !== key)].slice(0, 200);

    set(
      withToday({
        ...state,
        last: { topic: entry.courseSlug, video: entry.lessonId },
        history: nextHistory,
      }),
    );
  },

  toggleLesson(key: string) {
    const has = state.lessons.includes(key);
    const nextLessons = has ? state.lessons.filter((k) => k !== key) : [...state.lessons, key];
    const nextHistory = state.history.map((h) =>
      h.key === key ? { ...h, completed: !has } : h,
    );
    const next = { ...state, lessons: nextLessons, history: nextHistory };
    set(has ? next : withToday(next));
  },

  markLessonDone(key: string) {
    if (state.lessons.includes(key)) return;
    const nextHistory = state.history.map((h) =>
      h.key === key ? { ...h, completed: true } : h,
    );
    set(withToday({ ...state, lessons: [...state.lessons, key], history: nextHistory }));
  },

  markSolved(id: string) {
    if (state.solved.includes(id)) return;
    set(withToday({ ...state, solved: [...state.solved, id] }));
  },

  setLast(topic: string, video?: string) {
    if (state.last?.topic === topic && state.last?.video === video) return;
    set({ ...state, last: { topic, video } });
  },

  clearHistory() {
    set({ ...state, history: [] });
  },
};

export function useProgress(): ProgressState {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => state,
  );
}

export function streak(days: string[]): number {
  const have = new Set(days);
  const d = new Date();
  if (!have.has(fmt(d))) d.setDate(d.getDate() - 1);
  let n = 0;
  while (have.has(fmt(d))) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}
