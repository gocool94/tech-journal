import { useSyncExternalStore } from 'react';
import { auth } from './auth';
import { recordDailyActivity } from './dailyActivity';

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
  roadmapNodes: string[]; // `${branchId}::${topicIdx}`
  days: string[]; // YYYY-MM-DD of activity
  last?: { topic: string; video?: string };
  history: WatchHistoryEntry[]; // most recent first
}

const LEGACY_KEY = 'tj:progress';
const LEGACY_ROADMAP_KEY = 'tj:roadmap-done-items-v2';

function storageKeyFor(userId?: string | null): string {
  return userId ? `tj:progress:user:${userId}` : 'tj:progress:guest';
}

function emptyState(): ProgressState {
  return { lessons: [], solved: [], roadmapNodes: [], days: [], history: [] };
}

function readLegacyRoadmapNodes(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = JSON.parse(localStorage.getItem(LEGACY_ROADMAP_KEY) || '[]');
    return Array.isArray(raw) ? raw.map(String) : [];
  } catch {
    return [];
  }
}

function normalizeState(raw: Partial<ProgressState> | null): ProgressState {
  if (!raw) return emptyState();
  return {
    lessons: Array.isArray(raw.lessons) ? raw.lessons : [],
    solved: Array.isArray(raw.solved) ? raw.solved : [],
    roadmapNodes: Array.isArray(raw.roadmapNodes) ? raw.roadmapNodes : readLegacyRoadmapNodes(),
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

  return { ...emptyState(), roadmapNodes: readLegacyRoadmapNodes() };
}

function mergeStates(primary: ProgressState, secondary: ProgressState): ProgressState {
  const lessons = Array.from(new Set([...primary.lessons, ...secondary.lessons]));
  const solved = Array.from(new Set([...primary.solved, ...secondary.solved]));
  const roadmapNodes = Array.from(new Set([...primary.roadmapNodes, ...secondary.roadmapNodes]));
  const days = Array.from(new Set([...primary.days, ...secondary.days]));

  const historyMap = new Map<string, WatchHistoryEntry>();
  for (const item of [...secondary.history, ...primary.history]) {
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
    roadmapNodes,
    days,
    last: primary.last ?? secondary.last,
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

async function postBackendAction(payload: Record<string, unknown>) {
  if (!auth.getCurrentUser()?.backendSynced) return;
  try {
    const res = await fetch('/api/learning/progress', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(payload),
    });
    if (!res.ok) return;
    const ct = res.headers.get('content-type') || '';
    if (!ct.includes('application/json')) return;
    const serverState = normalizeState((await res.json()) as Partial<ProgressState>);
    set(serverState);
  } catch {
    /* keep optimistic local state */
  }
}

async function hydrateFromBackend(guestToMerge?: ProgressState) {
  if (!auth.getCurrentUser()?.backendSynced) return;
  try {
    if (
      guestToMerge &&
      (guestToMerge.history.length > 0 ||
        guestToMerge.lessons.length > 0 ||
        guestToMerge.solved.length > 0 ||
        guestToMerge.roadmapNodes.length > 0)
    ) {
      await postBackendAction({
        action: 'sync_guest',
        lessons: guestToMerge.lessons,
        solved: guestToMerge.solved,
        roadmapNodes: guestToMerge.roadmapNodes,
        days: guestToMerge.days,
        history: guestToMerge.history,
      });
      return;
    }

    const res = await fetch('/api/learning/progress', { credentials: 'include' });
    if (!res.ok) return;
    const ct = res.headers.get('content-type') || '';
    if (!ct.includes('application/json')) return;
    const serverState = normalizeState((await res.json()) as Partial<ProgressState>);
    set(serverState);
  } catch {
    /* stay on local cache */
  }
}

// Initial hydration if already signed in to Neon backend
if (typeof window !== 'undefined' && auth.getCurrentUser()?.backendSynced) {
  void hydrateFromBackend();
}

// Automatically switch to the signed-in user's isolated watch history & sync with Neon Postgres
auth.subscribe(() => {
  const user = auth.getCurrentUser();
  const nextUserId = user?.id ?? null;
  if (nextUserId === activeUserId) {
    if (user?.backendSynced) void hydrateFromBackend();
    return;
  }

  const previousWasGuest = activeUserId === null;
  const guestSnapshot = previousWasGuest ? state : emptyState();

  activeUserId = nextUserId;
  let loaded = readForUser(activeUserId);

  const hasGuestData =
    previousWasGuest &&
    (guestSnapshot.history.length > 0 ||
      guestSnapshot.lessons.length > 0 ||
      guestSnapshot.solved.length > 0 ||
      guestSnapshot.roadmapNodes.length > 0);

  if (activeUserId && hasGuestData) {
    loaded = mergeStates(loaded, guestSnapshot);
    localStorage.setItem(storageKeyFor(activeUserId), JSON.stringify(loaded));
    localStorage.removeItem(storageKeyFor(null));
  }

  state = loaded;
  notify();

  if (user?.backendSynced) {
    void hydrateFromBackend(hasGuestData ? guestSnapshot : undefined);
  }
});

const fmt = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const withToday = (s: ProgressState): ProgressState =>
  s.days.includes(fmt(new Date())) ? s : { ...s, days: [...s.days, fmt(new Date())] };

export const lessonKey = (topic: string, video?: string) => `${topic}:${video ?? 'playlist'}`;

function parseLessonKey(key: string): { courseSlug: string; lessonId: string } {
  const idx = key.indexOf(':');
  if (idx === -1) return { courseSlug: key, lessonId: 'playlist' };
  return { courseSlug: key.slice(0, idx), lessonId: key.slice(idx + 1) };
}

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

    recordDailyActivity(
      {
        kind: updatedEntry.completed ? 'lesson-done' : 'lesson-watch',
        title: `Lesson ${entry.lessonNumber}: ${entry.lessonTitle}`,
        subtitle: entry.courseTitle,
        route: `/learn/${entry.courseSlug}/${entry.lessonId}`,
      },
      activeUserId,
    );

    void postBackendAction({
      action: 'record_watch',
      ...entry,
    });
  },

  toggleLesson(key: string) {
    const has = state.lessons.includes(key);
    const completed = !has;
    const nextLessons = has ? state.lessons.filter((k) => k !== key) : [...state.lessons, key];
    const nextHistory = state.history.map((h) =>
      h.key === key ? { ...h, completed } : h,
    );
    const next = { ...state, lessons: nextLessons, history: nextHistory };
    set(has ? next : withToday(next));

    const found = state.history.find((h) => h.key === key);
    const parsed = parseLessonKey(key);
    if (completed) {
      recordDailyActivity(
        {
          kind: 'lesson-done',
          title: found ? `Lesson ${found.lessonNumber}: ${found.lessonTitle}` : parsed.lessonId,
          subtitle: found?.courseTitle ?? parsed.courseSlug,
          route: `/learn/${found?.courseSlug ?? parsed.courseSlug}/${found?.lessonId ?? parsed.lessonId}`,
        },
        activeUserId,
      );
    }
    void postBackendAction({
      action: 'set_lesson_completed',
      courseSlug: found?.courseSlug ?? parsed.courseSlug,
      courseTitle: found?.courseTitle ?? parsed.courseSlug,
      lessonId: found?.lessonId ?? parsed.lessonId,
      lessonNumber: found?.lessonNumber ?? 1,
      lessonTitle: found?.lessonTitle ?? parsed.lessonId,
      videoUrl: found?.videoUrl,
      completed,
    });
  },

  markLessonDone(key: string) {
    if (state.lessons.includes(key)) return;
    const nextHistory = state.history.map((h) =>
      h.key === key ? { ...h, completed: true } : h,
    );
    set(withToday({ ...state, lessons: [...state.lessons, key], history: nextHistory }));

    const found = state.history.find((h) => h.key === key);
    const parsed = parseLessonKey(key);
    recordDailyActivity(
      {
        kind: 'lesson-done',
        title: found ? `Lesson ${found.lessonNumber}: ${found.lessonTitle}` : parsed.lessonId,
        subtitle: found?.courseTitle ?? parsed.courseSlug,
        route: `/learn/${found?.courseSlug ?? parsed.courseSlug}/${found?.lessonId ?? parsed.lessonId}`,
      },
      activeUserId,
    );
    void postBackendAction({
      action: 'set_lesson_completed',
      courseSlug: found?.courseSlug ?? parsed.courseSlug,
      courseTitle: found?.courseTitle ?? parsed.courseSlug,
      lessonId: found?.lessonId ?? parsed.lessonId,
      lessonNumber: found?.lessonNumber ?? 1,
      lessonTitle: found?.lessonTitle ?? parsed.lessonId,
      videoUrl: found?.videoUrl,
      completed: true,
    });
  },

  markSolved(id: string) {
    recordDailyActivity(
      {
        kind: 'problem-solved',
        title: id,
        subtitle: 'Coding / SQL Solution Accepted',
        route: `/practice/${id}`,
      },
      activeUserId,
    );
    if (state.solved.includes(id)) return;
    set(withToday({ ...state, solved: [...state.solved, id] }));
    void postBackendAction({ action: 'mark_solved', problemId: id });
  },

  recordAttempt(id: string, passed: boolean) {
    recordDailyActivity(
      {
        kind: passed ? 'problem-solved' : 'problem-attempt',
        title: id,
        subtitle: passed ? 'Coding / SQL Solution Accepted' : 'Practice Test Attempt',
        route: `/practice/${id}`,
      },
      activeUserId,
    );
    if (passed && !state.solved.includes(id)) {
      set(withToday({ ...state, solved: [...state.solved, id] }));
    } else if (!passed) {
      set(withToday(state));
    }
    void postBackendAction({ action: 'record_attempt', problemId: id, passed });
  },

  updateRoadmapNodes(add: string[], remove: string[]) {
    const removeSet = new Set(remove);
    const nextNodes = Array.from(
      new Set([...state.roadmapNodes.filter((k) => !removeSet.has(k)), ...add]),
    );
    const next = { ...state, roadmapNodes: nextNodes };
    set(add.length > 0 ? withToday(next) : next);
    if (add.length > 0) {
      recordDailyActivity(
        {
          kind: 'roadmap',
          title: `Completed ${add.length} Roadmap Topic${add.length === 1 ? '' : 's'}`,
          subtitle: add.slice(0, 2).join(', '),
          route: '/roadmap',
        },
        activeUserId,
      );
    }
    void postBackendAction({ action: 'set_roadmap_nodes', add, remove });
  },

  setLast(topic: string, video?: string) {
    if (state.last?.topic === topic && state.last?.video === video) return;
    set({ ...state, last: { topic, video } });
  },

  clearHistory() {
    set({ ...state, history: state.history.filter((h) => h.completed) });
    void postBackendAction({ action: 'clear_history' });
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
