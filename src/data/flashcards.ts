import { saveCloudWorkspaceSlice } from '../lib/workspaceSync';

export interface SrsCard {
  id: string;
  deck: 'DSA & Algorithms' | 'SQL & Warehousing' | 'Cert Wrong Answers' | 'System Design' | 'Mistake Ledger';
  front: string;
  back: string;
  hint?: string;
}

export interface SrsProgressEntry {
  intervalDays: number;
  easeFactor: number;
  reps: number;
  dueAt: string; // YYYY-MM-DD
}

const CORE_FLASHCARDS: SrsCard[] = [
  {
    id: 'dsa-sliding-window',
    deck: 'DSA & Algorithms',
    front: 'When do you choose Sliding Window over Binary Search or DP on an array?',
    back: 'When searching for longest/shortest contiguous subarray satisfying a monotonic condition (all non-negative sums, <= K distinct items, frequency bounds).',
    hint: 'Shrinking left pointer monotonically restores validity in O(n) total.',
  },
  {
    id: 'dsa-monostack',
    deck: 'DSA & Algorithms',
    front: 'What problem structure signals Monotonic Stack?',
    back: 'Next Greater / Next Smaller Element, Histogram Largest Rectangle, Daily Temperatures, Stock Span — any nearest boundary to the left/right in O(n).',
  },
  {
    id: 'dsa-dijkstra-vs-bfs',
    deck: 'DSA & Algorithms',
    front: 'When does 0-1 BFS or Dijkstra replace standard BFS?',
    back: 'Standard BFS requires unit edge weights (= 1). Weighted non-negative graphs need Dijkstra O(E log V); 0/1 weights run in O(V + E) with a deque.',
  },
  {
    id: 'sql-qualify',
    deck: 'SQL & Warehousing',
    front: 'How does QUALIFY simplify Top-N per group in Snowflake / DuckDB?',
    back: 'QUALIFY filters window function results directly (e.g., QUALIFY ROW_NUMBER() OVER (PARTITION BY dept ORDER BY sal DESC) <= 3) without needing a subquery or CTE.',
  },
  {
    id: 'sql-running-frame',
    deck: 'SQL & Warehousing',
    front: 'Why can SUM(x) OVER (ORDER BY dt) give surprising duplicate-date totals?',
    back: 'Default SQL window framing uses RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW (peers with identical dt group together). Use ROWS BETWEEN ... when strict physical row order is intended.',
  },
  {
    id: 'hld-consistent-hashing',
    deck: 'System Design',
    front: 'Why use Virtual Nodes (vnodes) in Consistent Hashing?',
    back: 'Physical nodes placed once on a 0..2^32 ring create uneven shard sizes. Mapping each physical server to 100+ virtual positions balances storage/QPS and smooths failovers.',
  },
  {
    id: 'hld-outbox',
    deck: 'System Design',
    front: 'How does the Transactional Outbox pattern solve Dual-Write failures?',
    back: 'Write domain change + outbox event inside one local DB transaction, then let a CDC relay (Debezium/Kafka) asynchronously publish the event reliably.',
  },
  {
    id: 'cert-snowflake-clustering',
    deck: 'SQL & Warehousing',
    front: 'SnowPro COF-C03: What happens to micro-partitions when Automatic Clustering reorganizes a table?',
    back: 'Old micro-partitions are marked for deletion and enter Time Travel / Fail-safe retention (incurring temporary extra storage + serverless credit cost) while new clustered micro-partitions are written.',
  },
];

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function addDaysIso(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

function storageKey(userId?: string | null): string {
  return `tj:srs:v1:${userId || 'guest'}`;
}

export function loadSrsState(userId?: string | null): Record<string, SrsProgressEntry> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(storageKey(userId));
    return raw ? (JSON.parse(raw) as Record<string, SrsProgressEntry>) : {};
  } catch {
    return {};
  }
}

export function reviewSrsCard(
  cardId: string,
  rating: 1 | 2 | 3 | 4, // 1=Again, 2=Hard, 3=Good, 4=Easy
  userId?: string | null,
): Record<string, SrsProgressEntry> {
  const state = loadSrsState(userId);
  const prev = state[cardId] ?? { intervalDays: 0, easeFactor: 2.5, reps: 0, dueAt: todayIso() };

  let intervalDays = 1;
  let reps = prev.reps;
  let easeFactor = prev.easeFactor;

  if (rating === 1) {
    reps = 0;
    intervalDays = 1;
    easeFactor = Math.max(1.3, easeFactor - 0.2);
  } else {
    reps += 1;
    if (reps === 1) intervalDays = rating === 4 ? 4 : 1;
    else if (reps === 2) intervalDays = rating === 4 ? 8 : 6;
    else intervalDays = Math.max(2, Math.round(prev.intervalDays * easeFactor * (rating === 2 ? 0.8 : rating === 4 ? 1.3 : 1)));
    easeFactor = Math.max(1.3, easeFactor + (rating === 4 ? 0.15 : rating === 2 ? -0.15 : 0));
  }

  state[cardId] = {
    intervalDays,
    easeFactor: Number(easeFactor.toFixed(2)),
    reps,
    dueAt: addDaysIso(intervalDays),
  };

  try {
    localStorage.setItem(storageKey(userId), JSON.stringify(state));
  } catch {
    // ignore
  }
  saveCloudWorkspaceSlice('srsState', state);
  return state;
}

function customCardsKey(userId?: string | null): string {
  return `tj:srs-custom:v1:${userId || 'guest'}`;
}

export function loadCustomFlashcards(userId?: string | null): SrsCard[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(customCardsKey(userId));
    return raw ? (JSON.parse(raw) as SrsCard[]) : [];
  } catch {
    return [];
  }
}

export function addCustomFlashcard(card: SrsCard, userId?: string | null): SrsCard[] {
  const existing = loadCustomFlashcards(userId);
  if (existing.some((c) => c.id === card.id)) return existing;
  const next = [card, ...existing].slice(0, 120);
  try {
    localStorage.setItem(customCardsKey(userId), JSON.stringify(next));
  } catch {
    // ignore
  }
  window.dispatchEvent(new Event('tj:srs-updated'));
  return next;
}

export function getDueFlashcards(userId?: string | null): { allCards: SrsCard[]; dueCards: SrsCard[]; state: Record<string, SrsProgressEntry> } {
  const state = loadSrsState(userId);
  const custom = loadCustomFlashcards(userId);
  const allCards = [...custom, ...CORE_FLASHCARDS];
  const today = todayIso();
  const dueCards = allCards.filter((c) => {
    const entry = state[c.id];
    return !entry || entry.dueAt <= today;
  });
  return { allCards, dueCards, state };
}
