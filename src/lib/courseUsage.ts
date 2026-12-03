import { useSyncExternalStore } from 'react';
import type { LearnTopic } from '../data/sharedPractices';

export interface CourseUsageEntry {
  clicks: number;
  score: number;
  lastUsedAt: number;
}

export type CourseUsageMap = Record<string, CourseUsageEntry>;

const STORAGE_KEY = 'tj:course-usage:v1';
const listeners = new Set<() => void>();

function readUsage(): CourseUsageMap {
  if (typeof window === 'undefined') return {};
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
      return raw as CourseUsageMap;
    }
  } catch {
    /* ignore */
  }
  return {};
}

let usageState: CourseUsageMap = readUsage();

function persist(next: CourseUsageMap) {
  usageState = next;
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      /* ignore */
    }
  }
  listeners.forEach((l) => l());
}

/**
 * Record user interaction with a course so frequently used tracks move
 * automatically to the front of the Courses tab.
 */
export function recordCourseUsage(slug: string, weight = 1) {
  if (!slug) return;
  const prev = usageState[slug] ?? { clicks: 0, score: 0, lastUsedAt: 0 };
  persist({
    ...usageState,
    [slug]: {
      clicks: prev.clicks + 1,
      score: prev.score + Math.max(1, weight),
      lastUsedAt: Date.now(),
    },
  });
}

export function resetCourseUsage() {
  if (typeof window !== 'undefined') {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
  }
  persist({});
}

export function useCourseUsage(): CourseUsageMap {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => usageState,
  );
}

/**
 * Sorts courses so any tracks the user actively clicks/practices rise to the top
 * ordered by interaction score (and most recent activity for ties), while untouched
 * tracks keep their default catalog order.
 */
export function sortTopicsByUsage(topics: LearnTopic[], usage: CourseUsageMap): LearnTopic[] {
  const indexed = topics.map((topic, index) => ({
    topic,
    index,
    entry: usage[topic.slug],
  }));

  indexed.sort((a, b) => {
    const scoreA = a.entry?.score ?? 0;
    const scoreB = b.entry?.score ?? 0;
    if (scoreA !== scoreB) return scoreB - scoreA;
    const timeA = a.entry?.lastUsedAt ?? 0;
    const timeB = b.entry?.lastUsedAt ?? 0;
    if (timeA !== timeB) return timeB - timeA;
    return a.index - b.index;
  });

  return indexed.map((item) => item.topic);
}
