import { useSyncExternalStore } from 'react';
import { auth } from './auth';
import { saveCloudWorkspaceSlice } from './workspaceSync';

export type MistakeRootCause =
  | 'Edge Case'
  | 'Complexity / TLE'
  | 'SQL Join / Null'
  | 'Syntax / API'
  | 'Conceptual Gap';

export type MistakeSource = 'practice' | 'cert' | 'quiz' | 'interview' | 'manual';

export interface MistakeEntry {
  id: string;
  source: MistakeSource;
  title: string;
  problemId?: string;
  category?: string;
  symptom: string;
  rootCauseTag: MistakeRootCause;
  preventionRule: string;
  route?: string;
  createdAt: string;
  lastReviewedAt?: string;
  reviewCount: number;
  nextReviewDate: string; // YYYY-MM-DD (1d -> 3d -> 7d remediation)
  mastered: boolean;
  convertedToFlashcard?: boolean;
}

const STORAGE_BASE = 'tj:mistake-ledger:v1';
const CHANGE_EVENT = 'tj:mistake-ledger-changed';
const listeners = new Set<() => void>();

function addDaysLocal(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function todayLocalYmd(): string {
  return addDaysLocal(0);
}

function getStorageKey(userId?: string | null): string {
  const resolved = userId ?? auth.getCurrentUser()?.id ?? null;
  return resolved ? `${STORAGE_BASE}:${resolved}` : STORAGE_BASE;
}

let cacheKey = '';
let cacheVal: MistakeEntry[] = [];

export function loadMistakeLedger(userId?: string | null): MistakeEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const key = getStorageKey(userId);
    const raw = localStorage.getItem(key) || (userId ? localStorage.getItem(STORAGE_BASE) : null);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as MistakeEntry[]) : [];
  } catch {
    return [];
  }
}

function saveMistakeLedger(entries: MistakeEntry[], userId?: string | null): void {
  if (typeof window === 'undefined') return;
  const trimmed = entries.slice(0, 120);
  cacheKey = '';
  try {
    localStorage.setItem(getStorageKey(userId), JSON.stringify(trimmed));
  } catch {
    // ignore storage quota
  }
  saveCloudWorkspaceSlice('mistakeLedger', trimmed);
  listeners.forEach((l) => l());
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function inferRootCause(symptom: string, isSql = false): MistakeRootCause {
  const s = symptom.toLowerCase();
  if (isSql || s.includes('column') || s.includes('join') || s.includes('null') || s.includes('sql') || s.includes('group by')) {
    return 'SQL Join / Null';
  }
  if (s.includes('timeout') || s.includes('time limit') || s.includes('tle') || s.includes('memory')) {
    return 'Complexity / TLE';
  }
  if (s.includes('syntax') || s.includes('typeerror') || s.includes('nameerror') || s.includes('cannot find') || s.includes('compile')) {
    return 'Syntax / API';
  }
  if (s.includes('empty') || s.includes('boundary') || s.includes('expected') || s.includes('off by') || s.includes('negative')) {
    return 'Edge Case';
  }
  return 'Conceptual Gap';
}

export function recordMistake(
  input: {
    source: MistakeSource;
    title: string;
    problemId?: string;
    category?: string;
    symptom: string;
    rootCauseTag?: MistakeRootCause;
    preventionRule?: string;
    route?: string;
  },
  userId?: string | null,
): MistakeEntry[] {
  const list = loadMistakeLedger(userId);
  const cleanTitle = input.title.trim();
  if (!cleanTitle) return list;

  const isSql = input.category?.toLowerCase().includes('sql') ?? false;
  const cause = input.rootCauseTag ?? inferRootCause(input.symptom, isSql);
  const existingIdx = list.findIndex(
    (m) =>
      (input.problemId && m.problemId === input.problemId) ||
      (!input.problemId && m.title.toLowerCase() === cleanTitle.toLowerCase() && m.source === input.source),
  );

  const nowIso = new Date().toISOString();
  const defaultRule =
    input.preventionRule?.trim() ||
    (cause === 'Edge Case'
      ? 'Test empty arrays, single element, duplicates & negative boundaries before submitting.'
      : cause === 'SQL Join / Null'
        ? 'Verify LEFT vs INNER join cardinality, NULL handling (COALESCE), and ORDER BY.'
        : cause === 'Complexity / TLE'
          ? 'Check constraints N; replace O(n^2) loops with Hash Map, Two Pointers, or Binary Search.'
          : cause === 'Syntax / API'
            ? 'Double-check language built-in signatures, return types, and indentation.'
            : 'Trace a small hand-worked example step by step to verify the core invariant.');

  const nextEntry: MistakeEntry =
    existingIdx >= 0
      ? {
          ...list[existingIdx],
          symptom: input.symptom.slice(0, 260) || list[existingIdx].symptom,
          rootCauseTag: cause,
          preventionRule: input.preventionRule?.trim() || list[existingIdx].preventionRule || defaultRule,
          mastered: false,
          nextReviewDate: addDaysLocal(1),
          createdAt: nowIso,
        }
      : {
          id: `err-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
          source: input.source,
          title: cleanTitle,
          problemId: input.problemId,
          category: input.category,
          symptom: input.symptom.slice(0, 260) || 'Failed test assertion or conceptual check',
          rootCauseTag: cause,
          preventionRule: defaultRule,
          route: input.route,
          createdAt: nowIso,
          reviewCount: 0,
          nextReviewDate: addDaysLocal(1),
          mastered: false,
        };

  const nextList =
    existingIdx >= 0
      ? [nextEntry, ...list.filter((_, idx) => idx !== existingIdx)]
      : [nextEntry, ...list];

  saveMistakeLedger(nextList, userId);
  return nextList;
}

export function resolveMistakeByProblem(problemId: string, userId?: string | null): void {
  const list = loadMistakeLedger(userId);
  const idx = list.findIndex((m) => m.problemId === problemId && !m.mastered);
  if (idx < 0) return;
  const next = list.map((m, i) =>
    i === idx
      ? {
          ...m,
          reviewCount: m.reviewCount + 1,
          lastReviewedAt: new Date().toISOString(),
          nextReviewDate: addDaysLocal(7),
          mastered: true,
        }
      : m,
  );
  saveMistakeLedger(next, userId);
}

export function advanceMistakeReview(id: string, userId?: string | null): void {
  const list = loadMistakeLedger(userId);
  const next = list.map((m) => {
    if (m.id !== id) return m;
    const nextCount = m.reviewCount + 1;
    // 1d -> 3d -> 7d remediation cadence
    const interval = nextCount === 1 ? 3 : 7;
    return {
      ...m,
      reviewCount: nextCount,
      lastReviewedAt: new Date().toISOString(),
      nextReviewDate: addDaysLocal(interval),
      mastered: nextCount >= 3 ? true : m.mastered,
    };
  });
  saveMistakeLedger(next, userId);
}

export function toggleMistakeMastered(id: string, userId?: string | null): void {
  const list = loadMistakeLedger(userId);
  const next = list.map((m) => (m.id === id ? { ...m, mastered: !m.mastered } : m));
  saveMistakeLedger(next, userId);
}

export function updateMistakeEntry(
  id: string,
  patch: Partial<Pick<MistakeEntry, 'preventionRule' | 'rootCauseTag' | 'convertedToFlashcard'>>,
  userId?: string | null,
): void {
  const list = loadMistakeLedger(userId);
  const next = list.map((m) => (m.id === id ? { ...m, ...patch } : m));
  saveMistakeLedger(next, userId);
}

export function deleteMistakeEntry(id: string, userId?: string | null): void {
  const list = loadMistakeLedger(userId);
  saveMistakeLedger(
    list.filter((m) => m.id !== id),
    userId,
  );
}

export function useMistakeLedger(userId?: string | null): MistakeEntry[] {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      const onExt = () => {
        cacheKey = '';
        cb();
      };
      window.addEventListener(CHANGE_EVENT, onExt);
      window.addEventListener('tj:workspace-synced', onExt);
      return () => {
        listeners.delete(cb);
        window.removeEventListener(CHANGE_EVENT, onExt);
        window.removeEventListener('tj:workspace-synced', onExt);
      };
    },
    () => {
      const k = getStorageKey(userId);
      const raw = typeof window !== 'undefined' ? localStorage.getItem(k) || '' : '';
      const cid = `${k}::${raw}`;
      if (cid !== cacheKey) {
        cacheKey = cid;
        cacheVal = loadMistakeLedger(userId);
      }
      return cacheVal;
    },
  );
}
