import { useSyncExternalStore } from 'react';

interface State {
  lessons: string[]; // `${topicSlug}:${videoId | 'playlist'}`
  solved: string[]; // problem ids
  days: string[]; // YYYY-MM-DD of activity
  last?: { topic: string; video?: string };
}

const KEY = 'tj:progress';

function read(): State {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (s) return { lessons: s.lessons ?? [], solved: s.solved ?? [], days: s.days ?? [], last: s.last };
  } catch {
    /* ignore */
  }
  let solved: string[] = [];
  try {
    solved = JSON.parse(localStorage.getItem('tj:solved') || '[]');
  } catch {
    /* ignore */
  }
  return { lessons: [], solved, days: [] };
}

let state: State = read();
const listeners = new Set<() => void>();

function set(next: State) {
  state = next;
  localStorage.setItem(KEY, JSON.stringify(next));
  listeners.forEach((l) => l());
}

const fmt = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const withToday = (s: State): State => (s.days.includes(fmt(new Date())) ? s : { ...s, days: [...s.days, fmt(new Date())] });

export const lessonKey = (topic: string, video?: string) => `${topic}:${video ?? 'playlist'}`;

export const progress = {
  toggleLesson(key: string) {
    const has = state.lessons.includes(key);
    const next = { ...state, lessons: has ? state.lessons.filter((k) => k !== key) : [...state.lessons, key] };
    set(has ? next : withToday(next));
  },
  markLessonDone(key: string) {
    if (state.lessons.includes(key)) return;
    set(withToday({ ...state, lessons: [...state.lessons, key] }));
  },
  markSolved(id: string) {
    if (state.solved.includes(id)) return;
    set(withToday({ ...state, solved: [...state.solved, id] }));
  },
  setLast(topic: string, video?: string) {
    if (state.last?.topic === topic && state.last?.video === video) return;
    set({ ...state, last: { topic, video } });
  },
};

export function useProgress(): State {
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
