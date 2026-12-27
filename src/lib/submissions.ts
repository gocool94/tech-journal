import { saveCloudWorkspaceSlice } from './workspaceSync';

export interface ProblemSubmission {
  id: string;
  problemId: string;
  lang: 'py' | 'js' | 'rs' | 'java' | 'sql';
  mode: 'run' | 'submit';
  passedCount: number;
  totalCount: number;
  allPassed: boolean;
  runtimeMs?: number;
  timeComplexity: string;
  spaceComplexity: string;
  code: string;
  createdAt: string;
}

const STORAGE_KEY = 'tj:submissions:v1';
const MAX_PER_PROBLEM = 12;

export function readAllSubmissions(): Record<string, ProblemSubmission[]> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, ProblemSubmission[]>) : {};
  } catch {
    return {};
  }
}

export function getSubmissionsForProblem(problemId: string): ProblemSubmission[] {
  return readAllSubmissions()[problemId] ?? [];
}

export function recordProblemSubmission(
  entry: Omit<ProblemSubmission, 'id' | 'createdAt'>,
): ProblemSubmission[] {
  const all = readAllSubmissions();
  const list = all[entry.problemId] ?? [];
  const nextItem: ProblemSubmission = {
    ...entry,
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    createdAt: new Date().toISOString(),
  };

  // Deduplicate exact identical back-to-back code & pass outcome
  const trimmed =
    list[0] && list[0].code === entry.code && list[0].lang === entry.lang && list[0].passedCount === entry.passedCount
      ? [nextItem, ...list.slice(1)]
      : [nextItem, ...list];

  all[entry.problemId] = trimmed.slice(0, MAX_PER_PROBLEM);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
  } catch {
    // Trim older problem buckets cleanly if quota tight
    const keys = Object.keys(all).slice(-25);
    const compacted: Record<string, ProblemSubmission[]> = {};
    for (const k of keys) compacted[k] = all[k].slice(0, 5);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(compacted));
    } catch {
      // ignore
    }
  }
  saveCloudWorkspaceSlice('submissions', all);
  return all[entry.problemId];
}
