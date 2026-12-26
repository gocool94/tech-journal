import { saveCloudWorkspaceSlice } from '../lib/workspaceSync';
import { pythonProblems, sqlProblems } from './problems';

export interface GitHubCommitEntry {
  sha: string;
  message: string;
  repo: string;
  date: string;
  url: string;
}

export interface GitHubPulseSummary {
  username: string;
  name: string;
  avatarUrl: string;
  profileUrl: string;
  publicRepos: number;
  followers: number;
  commits7d: number;
  commits30d: number;
  pushEventsCount: number;
  commitStreakDays: number;
  dailyCommitCounts: Record<string, number>;
  recentCommits: GitHubCommitEntry[];
  topRepos: string[];
  includesPrivateRepos?: boolean;
  restrictedContributionsCount?: number;
  fetchedAt: string;
}

export interface LeetCodePulseSummary {
  username: string;
  ranking: number;
  totalSolved: number;
  easySolved: number;
  mediumSolved: number;
  hardSolved: number;
  streak: number;
  totalActiveDays: number;
  fetchedAt: string;
}

export interface CodeforcesPulseSummary {
  username: string;
  rating: number;
  maxRating: number;
  rank: string;
  recentAccepted: number;
  fetchedAt: string;
}

export interface CohortLeaderboardEntry {
  rank: number;
  displayName: string;
  goal: string;
  seasonXp: number;
  weeklyXp: number;
  solved: number;
  lessons: number;
  days7d: number;
  githubCommits30d: number;
  isCurrentUser: boolean;
}

export interface CohortLeaderboardResponse {
  source: 'neon-cohort' | 'benchmark-preview';
  cohortSize: number;
  myRank: number | null;
  entries: CohortLeaderboardEntry[];
}

export interface LearningSportState {
  githubHandle: string;
  leetcodeHandle: string;
  codeforcesHandle: string;
  weeklyTargetXp: 300 | 750 | 1500;
  personalBestStreak: number;
  cachedGitHub: GitHubPulseSummary | null;
  cachedLeetCode: LeetCodePulseSummary | null;
  cachedCodeforces: CodeforcesPulseSummary | null;
}

export interface SportLeagueTier {
  division: string;
  name: string;
  color: string;
  minXp: number;
  nextXp: number;
}

export interface DomainSkillBar {
  id: string;
  label: string;
  metricText: string;
  pct: number;
  color: string;
  to: string;
}

export interface NextPlayItem {
  id: string;
  priority: 'High' | 'Match' | 'Bonus';
  category: string;
  title: string;
  detail: string;
  xpReward: number;
  to?: string;
  tabTarget?: 'overview' | 'resume' | 'recall' | 'library' | 'confidence';
}

const STORAGE_BASE = 'tj:learning-sport:v1';

export function loadLearningSportState(userId?: string | null): LearningSportState {
  const defaults: LearningSportState = {
    githubHandle: '',
    leetcodeHandle: '',
    codeforcesHandle: '',
    weeklyTargetXp: 750,
    personalBestStreak: 0,
    cachedGitHub: null,
    cachedLeetCode: null,
    cachedCodeforces: null,
  };
  if (typeof window === 'undefined') return defaults;
  try {
    const key = userId ? `${STORAGE_BASE}:${userId}` : STORAGE_BASE;
    const raw = localStorage.getItem(key) || (userId ? localStorage.getItem(STORAGE_BASE) : null);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<LearningSportState>;
    return {
      githubHandle: typeof parsed.githubHandle === 'string' ? parsed.githubHandle : '',
      leetcodeHandle: typeof parsed.leetcodeHandle === 'string' ? parsed.leetcodeHandle : '',
      codeforcesHandle: typeof parsed.codeforcesHandle === 'string' ? parsed.codeforcesHandle : '',
      weeklyTargetXp:
        parsed.weeklyTargetXp === 300 || parsed.weeklyTargetXp === 750 || parsed.weeklyTargetXp === 1500
          ? parsed.weeklyTargetXp
          : 750,
      personalBestStreak: Number(parsed.personalBestStreak) || 0,
      cachedGitHub: parsed.cachedGitHub ?? null,
      cachedLeetCode: parsed.cachedLeetCode ?? null,
      cachedCodeforces: parsed.cachedCodeforces ?? null,
    };
  } catch {
    return defaults;
  }
}

export function saveLearningSportState(state: LearningSportState, userId?: string | null): void {
  if (typeof window === 'undefined') return;
  const key = userId ? `${STORAGE_BASE}:${userId}` : STORAGE_BASE;
  try {
    localStorage.setItem(key, JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
  saveCloudWorkspaceSlice('learningSport', state);
}

function localDateKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function computeCommitStreak(dailyMap: Record<string, number>): number {
  const today = new Date();
  let cursor = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  if (!dailyMap[localDateKey(cursor)]) {
    cursor.setDate(cursor.getDate() - 1);
    if (!dailyMap[localDateKey(cursor)]) return 0;
  }
  let count = 0;
  while (dailyMap[localDateKey(cursor)] > 0 && count < 120) {
    count += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return count;
}

export async function fetchGitHubCommitActivity(rawHandle: string): Promise<{
  ok: true;
  data: GitHubPulseSummary;
} | {
  ok: false;
  error: string;
}> {
  const handle = rawHandle.trim().replace(/^@/, '');
  if (!handle || !/^[a-zA-Z0-9-]{1,39}$/.test(handle)) {
    return { ok: false, error: 'Enter a valid GitHub username (letters, numbers, hyphens).' };
  }

  try {
    const [userRes, eventsRes] = await Promise.all([
      fetch(`https://api.github.com/users/${encodeURIComponent(handle)}`, {
        headers: { Accept: 'application/vnd.github+json' },
      }),
      fetch(`https://api.github.com/users/${encodeURIComponent(handle)}/events/public?per_page=100`, {
        headers: { Accept: 'application/vnd.github+json' },
      }),
    ]);

    if (userRes.status === 404) {
      return { ok: false, error: `GitHub user "${handle}" was not found.` };
    }
    if (userRes.status === 403 || userRes.status === 429 || eventsRes.status === 403 || eventsRes.status === 429) {
      return { ok: false, error: 'GitHub public API rate limit reached momentarily. Try again in a few minutes.' };
    }
    if (!userRes.ok) {
      return { ok: false, error: `GitHub returned HTTP ${userRes.status}.` };
    }

    const userJson = (await userRes.json()) as {
      login?: string;
      name?: string;
      avatar_url?: string;
      html_url?: string;
      public_repos?: number;
      followers?: number;
    };

    const eventsJson = eventsRes.ok
      ? ((await eventsRes.json()) as Array<{
          type?: string;
          created_at?: string;
          repo?: { name?: string };
          payload?: {
            size?: number;
            commits?: Array<{ sha?: string; message?: string }>;
          };
        }>)
      : [];

    const nowMs = Date.now();
    const sevenDaysMs = 7 * 86_400_000;
    const thirtyDaysMs = 30 * 86_400_000;

    let commits7d = 0;
    let commits30d = 0;
    let pushEventsCount = 0;
    const dailyCommitCounts: Record<string, number> = {};
    const repoCounts = new Map<string, number>();
    const recentCommits: GitHubCommitEntry[] = [];

    for (const ev of eventsJson) {
      if (ev.type !== 'PushEvent' || !ev.created_at) continue;
      pushEventsCount += 1;
      const dt = new Date(ev.created_at);
      const ageMs = nowMs - dt.getTime();
      const dayKey = localDateKey(dt);
      const repoName = ev.repo?.name || 'repository';
      const commitsArr = Array.isArray(ev.payload?.commits) ? ev.payload.commits : [];
      const commitCount = commitsArr.length > 0 ? commitsArr.length : Math.max(1, Number(ev.payload?.size) || 1);

      dailyCommitCounts[dayKey] = (dailyCommitCounts[dayKey] ?? 0) + commitCount;
      repoCounts.set(repoName, (repoCounts.get(repoName) ?? 0) + commitCount);

      if (ageMs <= sevenDaysMs) commits7d += commitCount;
      if (ageMs <= thirtyDaysMs) commits30d += commitCount;

      if (recentCommits.length < 8) {
        if (commitsArr.length > 0) {
          for (const c of commitsArr.slice(0, 2)) {
            if (recentCommits.length >= 8) break;
            const sha = (c.sha || '').slice(0, 7) || 'commit';
            recentCommits.push({
              sha,
              message: String(c.message || 'Push update').split('\n')[0],
              repo: repoName,
              date: ev.created_at,
              url: c.sha ? `https://github.com/${repoName}/commit/${c.sha}` : `https://github.com/${repoName}`,
            });
          }
        } else {
          recentCommits.push({
            sha: `${commitCount} push`,
            message: `Pushed ${commitCount} commit(s) to ${repoName}`,
            repo: repoName,
            date: ev.created_at,
            url: `https://github.com/${repoName}`,
          });
        }
      }
    }

    const topRepos = Array.from(repoCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .map(([name]) => name);

    return {
      ok: true,
      data: {
        username: userJson.login || handle,
        name: userJson.name || userJson.login || handle,
        avatarUrl: userJson.avatar_url || '',
        profileUrl: userJson.html_url || `https://github.com/${handle}`,
        publicRepos: Number(userJson.public_repos) || 0,
        followers: Number(userJson.followers) || 0,
        commits7d,
        commits30d,
        pushEventsCount,
        commitStreakDays: computeCommitStreak(dailyCommitCounts),
        dailyCommitCounts,
        recentCommits,
        topRepos,
        fetchedAt: new Date().toISOString(),
      },
    };
  } catch {
    return { ok: false, error: 'Network error contacting GitHub API. Verify connection and try again.' };
  }
}

export function getSportLeagueTier(seasonXp: number): SportLeagueTier {
  if (seasonXp >= 5000) {
    return { division: 'Apex Division', name: 'Champions Cup', color: '#a855f7', minXp: 5000, nextXp: 8000 };
  }
  if (seasonXp >= 2400) {
    return { division: 'Division I', name: 'Premier League', color: '#0071e3', minXp: 2400, nextXp: 5000 };
  }
  if (seasonXp >= 1000) {
    return { division: 'Division II', name: 'Varsity Contender', color: '#008c7a', minXp: 1000, nextXp: 2400 };
  }
  if (seasonXp >= 300) {
    return { division: 'Division III', name: 'Challenger Squad', color: '#d97706', minXp: 300, nextXp: 1000 };
  }
  return { division: 'Division IV', name: 'Rookie Draft', color: '#64748b', minXp: 0, nextXp: 300 };
}

export function computeLearningSportStats(input: {
  lessonsCount: number;
  solvedIds: Set<string>;
  activeDays: string[];
  streakDays: number;
  roadmapNodesCount: number;
  certBestPct: number;
  mockSessionsCount: number;
  githubCommits7d: number;
  githubCommits30d: number;
  weeklyTargetXp: number;
}) {
  const streakMultiplier =
    input.streakDays >= 14 ? 2.0 : input.streakDays >= 7 ? 1.5 : input.streakDays >= 3 ? 1.25 : 1.0;

  const baseXp =
    input.lessonsCount * 25 +
    input.solvedIds.size * 40 +
    input.roadmapNodesCount * 15 +
    input.mockSessionsCount * 85 +
    input.githubCommits30d * 15 +
    input.activeDays.length * 20;

  const seasonXp = Math.round(baseXp * streakMultiplier);
  const tier = getSportLeagueTier(seasonXp);

  // Weekly match points (days in last 7 days + recent github pushes)
  const sevenAgo = Date.now() - 7 * 86_400_000;
  const recentStudyDays = input.activeDays.filter((d) => {
    const ms = Date.parse(d);
    return !Number.isNaN(ms) && ms >= sevenAgo;
  }).length;
  const weeklyScoreXp = recentStudyDays * 90 + input.githubCommits7d * 25 + input.mockSessionsCount * 60;
  const weeklyGoalPct = Math.min(100, Math.round((weeklyScoreXp / Math.max(1, input.weeklyTargetXp)) * 100));

  const pySolved = pythonProblems.filter((x) => input.solvedIds.has(x.id)).length;
  const sqlSolved = sqlProblems.filter((x) => input.solvedIds.has(x.id)).length;

  const domainBars: DomainSkillBar[] = [
    {
      id: 'dsa',
      label: 'Algorithms & Coding (Py/JS/Rust)',
      metricText: `${pySolved} / ${pythonProblems.length} core`,
      pct: Math.min(100, Math.round((pySolved / Math.max(1, Math.min(120, pythonProblems.length))) * 100)),
      color: '#0071e3',
      to: '/practice',
    },
    {
      id: 'sql',
      label: 'Analytical SQL (DuckDB)',
      metricText: `${sqlSolved} / ${sqlProblems.length} queries`,
      pct: Math.min(100, Math.round((sqlSolved / Math.max(1, sqlProblems.length)) * 100)),
      color: '#008c7a',
      to: '/practice?track=sql',
    },
    {
      id: 'roadmap',
      label: 'System Design & Roadmaps',
      metricText: `${input.roadmapNodesCount} nodes · ${input.lessonsCount} lessons`,
      pct: Math.min(100, Math.round(((input.roadmapNodesCount + input.lessonsCount) / 80) * 100)),
      color: '#7c3aed',
      to: '/roadmap',
    },
    {
      id: 'certs',
      label: 'Cert Exams & Mock Loops',
      metricText: `${input.certBestPct}% best · ${input.mockSessionsCount} mocks`,
      pct: Math.min(100, Math.max(input.certBestPct, input.mockSessionsCount * 20)),
      color: '#d97706',
      to: '/certifications',
    },
    {
      id: 'github',
      label: 'GitHub Shipping Proof (30d)',
      metricText: `${input.githubCommits30d} commits (30d)`,
      pct: Math.min(100, Math.round((input.githubCommits30d / 30) * 100)),
      color: '#248a3d',
      to: '/my-learning?tab=resume',
    },
  ];

  return {
    seasonXp,
    streakMultiplier,
    tier,
    weeklyScoreXp,
    weeklyGoalPct,
    recentStudyDays,
    domainBars,
  };
}

export function buildRecommendedPlays(input: {
  dueFlashcards: number;
  hasScheduledInterview: boolean;
  daysUntilInterview: number | null;
  resumeAtsScore: number;
  githubHandle: string;
  githubCommitsToday: number;
  nextCourseTitle?: string;
  nextCourseUrl?: string;
  nextProblemTitle: string;
  nextProblemId: string;
  sqlSolvedCount: number;
}): NextPlayItem[] {
  const plays: NextPlayItem[] = [];

  if (input.hasScheduledInterview && input.daysUntilInterview !== null && input.daysUntilInterview >= 0) {
    plays.push({
      id: 'play-iv',
      priority: 'High',
      category: 'Interview Countdown',
      title: `Run 1 Timed Mock Round (${input.daysUntilInterview === 0 ? 'TODAY' : `${input.daysUntilInterview}d left`})`,
      detail: 'Test your 60s pitch and live project follow-up scoring before interview day.',
      xpReward: 120,
      tabTarget: 'confidence',
    });
  }

  if (input.dueFlashcards > 0) {
    plays.push({
      id: 'play-srs',
      priority: 'Match',
      category: 'Memory Reflex',
      title: `Clear ${input.dueFlashcards} Due SM-2 Recall Flashcards`,
      detail: 'Lock DSA & SnowPro edge cases into long-term recall in 2 minutes.',
      xpReward: 60,
      tabTarget: 'recall',
    });
  }

  plays.push({
    id: 'play-code',
    priority: 'Match',
    category: 'Coding Drill',
    title: `Solve: ${input.nextProblemTitle}`,
    detail: 'Narrate time/space complexity aloud and beat hidden edge cases.',
    xpReward: 80,
    to: `/practice/${input.nextProblemId}`,
  });

  if (input.sqlSolvedCount < 15) {
    plays.push({
      id: 'play-sql',
      priority: 'Match',
      category: 'SQL Arena',
      title: 'Score 2 Analytical Window SQL Queries',
      detail: 'Sharpen DENSE_RANK, cohorts, and DuckDB warehousing queries.',
      xpReward: 75,
      to: '/practice?track=sql',
    });
  }

  if (input.resumeAtsScore < 82) {
    plays.push({
      id: 'play-resume',
      priority: 'Bonus',
      category: 'Career Polish',
      title: `Boost Resume ATS Score (${input.resumeAtsScore} -> 85+)`,
      detail: 'Auto-upgrade passive bullets and sync Tech Journal skills.',
      xpReward: 90,
      tabTarget: 'resume',
    });
  }

  if (input.nextCourseUrl && input.nextCourseTitle) {
    plays.push({
      id: 'play-lesson',
      priority: 'Bonus',
      category: 'Course Sprint',
      title: `Continue ${input.nextCourseTitle}`,
      detail: 'Finish the next video checkpoint and exercise in sequence.',
      xpReward: 50,
      to: input.nextCourseUrl,
    });
  }

  if (input.githubHandle && input.githubCommitsToday === 0) {
    plays.push({
      id: 'play-gh',
      priority: 'Bonus',
      category: 'GitHub Grind',
      title: `Push 1 Green Commit for @${input.githubHandle}`,
      detail: 'Keep your real-world GitHub commit streak synchronized with study days.',
      xpReward: 70,
      to: '/practice',
    });
  }

  return plays.slice(0, 5);
}


export async function fetchGitHubPrivateActivity(
  token: string,
): Promise<{ ok: true; data: GitHubPulseSummary } | { ok: false; error: string }> {
  const cleanToken = token.trim();
  if (!cleanToken) {
    return { ok: false, error: 'Enter a GitHub Personal Access Token (read:user or repo scope).' };
  }

  // 1. Try serverless endpoint on production
  try {
    const apiRes = await fetch('/api/learning/external-profiles', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ provider: 'github-private', token: cleanToken }),
    });
    const ct = apiRes.headers.get('content-type') || '';
    if (ct.includes('application/json')) {
      const json = (await apiRes.json()) as { data?: GitHubPulseSummary; error?: string };
      if (apiRes.ok && json.data) return { ok: true, data: json.data };
      if (apiRes.status !== 401 && apiRes.status !== 404) {
        return { ok: false, error: json.error || 'Failed to sync private GitHub activity.' };
      }
    }
  } catch {
    // fallback cleanly to direct GitHub GraphQL call
  }

  // 2. Fallback direct CORS GitHub GraphQL (with user token strictly in memory)
  try {
    const gql = `
      query {
        viewer {
          login name avatarUrl url
          followers { totalCount }
          allRepos: repositories { totalCount }
          contributionsCollection {
            totalCommitContributions
            restrictedContributionsCount
            contributionCalendar {
              weeks { contributionDays { date contributionCount } }
            }
          }
        }
      }
    `;
    const ghRes = await fetch('https://api.github.com/graphql', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${cleanToken}`,
        'Content-Type': 'application/json',
        Accept: 'application/vnd.github+json',
      },
      body: JSON.stringify({ query: gql }),
    });
    if (!ghRes.ok) {
      return {
        ok: false,
        error: ghRes.status === 401 ? 'Invalid or expired GitHub token.' : `GitHub returned HTTP ${ghRes.status}.`,
      };
    }
    const ghJson = (await ghRes.json()) as {
      errors?: Array<{ message: string }>;
      data?: {
        viewer?: {
          login: string;
          name?: string;
          avatarUrl?: string;
          url: string;
          followers?: { totalCount: number };
          allRepos?: { totalCount: number };
          contributionsCollection?: {
            totalCommitContributions?: number;
            restrictedContributionsCount?: number;
            contributionCalendar?: {
              weeks?: Array<{ contributionDays: Array<{ date: string; contributionCount: number }> }>;
            };
          };
        };
      };
    };
    const v = ghJson.data?.viewer;
    if (!v) return { ok: false, error: ghJson.errors?.[0]?.message || 'Could not query GitHub viewer.' };

    const days = v.contributionsCollection?.contributionCalendar?.weeks?.flatMap((w) => w.contributionDays) ?? [];
    const dailyCommitCounts: Record<string, number> = {};
    let commits7d = 0;
    let commits30d = 0;
    const nowMs = Date.now();
    for (const d of days) {
      if (d.contributionCount > 0) dailyCommitCounts[d.date] = d.contributionCount;
      const ageMs = nowMs - new Date(`${d.date}T00:00:00Z`).getTime();
      if (ageMs >= 0 && ageMs <= 7 * 86_400_000) commits7d += d.contributionCount;
      if (ageMs >= 0 && ageMs <= 30 * 86_400_000) commits30d += d.contributionCount;
    }
    let streakDays = 0;
    for (let i = days.length - 1; i >= 0; i--) {
      if (days[i].contributionCount > 0) streakDays += 1;
      else if (streakDays > 0) break;
    }
    return {
      ok: true,
      data: {
        username: v.login,
        name: v.name || v.login,
        avatarUrl: v.avatarUrl || '',
        profileUrl: v.url,
        publicRepos: Number(v.allRepos?.totalCount) || 0,
        followers: Number(v.followers?.totalCount) || 0,
        commits7d,
        commits30d,
        pushEventsCount: Number(v.contributionsCollection?.totalCommitContributions) || commits30d,
        commitStreakDays: streakDays,
        dailyCommitCounts,
        recentCommits: [],
        topRepos: [],
        includesPrivateRepos: true,
        restrictedContributionsCount: Number(v.contributionsCollection?.restrictedContributionsCount) || 0,
        fetchedAt: new Date().toISOString(),
      },
    };
  } catch {
    return { ok: false, error: 'Network error contacting GitHub GraphQL API.' };
  }
}

export async function fetchLeetCodeProfile(
  rawHandle: string,
): Promise<{ ok: true; data: LeetCodePulseSummary } | { ok: false; error: string }> {
  const handle = rawHandle.trim().replace(/^@/, '');
  if (!handle || !/^[a-zA-Z0-9_-]{1,40}$/.test(handle)) {
    return { ok: false, error: 'Enter a valid LeetCode username.' };
  }
  try {
    const res = await fetch('/api/learning/external-profiles', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ provider: 'leetcode', handle }),
    });
    const ct = res.headers.get('content-type') || '';
    if (!ct.includes('application/json')) {
      return {
        ok: false,
        error: 'LeetCode sync requires serverless /api (active on techjournal.in or vercel dev).',
      };
    }
    const json = (await res.json()) as { data?: LeetCodePulseSummary; error?: string };
    if (!res.ok || !json.data) {
      return { ok: false, error: json.error || `LeetCode sync failed (HTTP ${res.status}).` };
    }
    return { ok: true, data: json.data };
  } catch {
    return { ok: false, error: 'Could not reach LeetCode sync endpoint.' };
  }
}

export async function fetchCodeforcesProfile(
  rawHandle: string,
): Promise<{ ok: true; data: CodeforcesPulseSummary } | { ok: false; error: string }> {
  const handle = rawHandle.trim().replace(/^@/, '');
  if (!handle || !/^[a-zA-Z0-9_.-]{1,40}$/.test(handle)) {
    return { ok: false, error: 'Enter a valid Codeforces handle.' };
  }
  // 1. Try serverless proxy first
  try {
    const apiRes = await fetch('/api/learning/external-profiles', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ provider: 'codeforces', handle }),
    });
    const ct = apiRes.headers.get('content-type') || '';
    if (ct.includes('application/json')) {
      const json = (await apiRes.json()) as { data?: CodeforcesPulseSummary; error?: string };
      if (apiRes.ok && json.data) return { ok: true, data: json.data };
      if (apiRes.status !== 401 && apiRes.status !== 404) {
        return { ok: false, error: json.error || 'Codeforces sync error.' };
      }
    }
  } catch {
    // fallback directly to Codeforces public CORS API
  }

  // 2. Direct Codeforces API fallback
  try {
    const [infoRes, statusRes] = await Promise.all([
      fetch(`https://codeforces.com/api/user.info?handles=${encodeURIComponent(handle)}`),
      fetch(`https://codeforces.com/api/user.status?handle=${encodeURIComponent(handle)}&from=1&count=120`),
    ]);
    const infoJson = (await infoRes.json().catch(() => null)) as {
      status?: string;
      comment?: string;
      result?: Array<{ handle?: string; rating?: number; maxRating?: number; rank?: string }>;
    } | null;
    if (!infoRes.ok || !infoJson || infoJson.status !== 'OK' || !infoJson.result?.[0]) {
      return { ok: false, error: infoJson?.comment || `Codeforces user "${handle}" not found.` };
    }
    const u = infoJson.result[0];
    const stJson = statusRes.ok
      ? ((await statusRes.json().catch(() => null)) as {
          result?: Array<{ verdict?: string; problem?: { contestId?: number; index?: string; name?: string } }>;
        } | null)
      : null;
    const solvedSet = new Set<string>();
    for (const s of stJson?.result ?? []) {
      if (s.verdict === 'OK' && s.problem?.name) {
        solvedSet.add(`${s.problem.contestId ?? ''}:${s.problem.index ?? ''}:${s.problem.name}`);
      }
    }
    return {
      ok: true,
      data: {
        username: u.handle || handle,
        rating: Number(u.rating) || 0,
        maxRating: Number(u.maxRating) || 0,
        rank: u.rank || 'unrated',
        recentAccepted: solvedSet.size,
        fetchedAt: new Date().toISOString(),
      },
    };
  } catch {
    return { ok: false, error: 'Network error contacting Codeforces API.' };
  }
}

export async function fetchCohortLeaderboard(self: {
  displayName: string;
  goal: string;
  seasonXp: number;
  weeklyXp: number;
  solved: number;
  lessons: number;
  days7d: number;
  githubCommits30d: number;
}): Promise<CohortLeaderboardResponse> {
  try {
    const res = await fetch('/api/learning/leaderboard', { credentials: 'include' });
    const ct = res.headers.get('content-type') || '';
    if (res.ok && ct.includes('application/json')) {
      const json = (await res.json()) as CohortLeaderboardResponse;
      if (Array.isArray(json.entries) && json.entries.length > 0) {
        return json;
      }
    }
  } catch {
    // fallback to division benchmark comparison
  }

  const rivals: Omit<CohortLeaderboardEntry, 'rank'>[] = [
    {
      displayName: 'Ananya R. (Benchmark)',
      goal: 'Google SWE Loop',
      seasonXp: 2840,
      weeklyXp: 1120,
      solved: 68,
      lessons: 42,
      days7d: 7,
      githubCommits30d: 28,
      isCurrentUser: false,
    },
    {
      displayName: 'Karthik V. (Benchmark)',
      goal: 'Snowflake & Data Eng',
      seasonXp: 1920,
      weeklyXp: 790,
      solved: 41,
      lessons: 29,
      days7d: 5,
      githubCommits30d: 19,
      isCurrentUser: false,
    },
    {
      displayName: 'Maya S. (Benchmark)',
      goal: 'Full-Stack & AI',
      seasonXp: 1180,
      weeklyXp: 510,
      solved: 24,
      lessons: 19,
      days7d: 4,
      githubCommits30d: 11,
      isCurrentUser: false,
    },
    {
      displayName: 'Rohan D. (Benchmark)',
      goal: 'Backend & DSA',
      seasonXp: 520,
      weeklyXp: 260,
      solved: 10,
      lessons: 9,
      days7d: 2,
      githubCommits30d: 5,
      isCurrentUser: false,
    },
    {
      displayName: `${self.displayName} (You)`,
      goal: self.goal,
      seasonXp: self.seasonXp,
      weeklyXp: self.weeklyXp,
      solved: self.solved,
      lessons: self.lessons,
      days7d: self.days7d,
      githubCommits30d: self.githubCommits30d,
      isCurrentUser: true,
    },
  ];

  const sorted = rivals
    .sort((a, b) => b.weeklyXp - a.weeklyXp || b.seasonXp - a.seasonXp)
    .map((e, idx) => ({ ...e, rank: idx + 1 }));

  return {
    source: 'benchmark-preview',
    cohortSize: sorted.length,
    myRank: sorted.find((e) => e.isCurrentUser)?.rank ?? null,
    entries: sorted,
  };
}

export interface WeeklyDigestSummary {
  candidateName: string;
  weekLabel: string;
  divisionName: string;
  seasonXp: number;
  weeklyScoreXp: number;
  weeklyTargetXp: number;
  streakDays: number;
  lessonsDone: number;
  problemsSolved: number;
  mockCount: number;
  githubCommits7d: number;
  githubCommits30d: number;
  leetcodeSolved?: number;
  codeforcesRating?: number;
  weakestSkillLabel: string;
  topFocusAction: string;
  nextInterviewSummary: string;
}

export function buildWeeklyDigestMarkdown(d: WeeklyDigestSummary): string {
  const lines = [
    `# Weekly Engineering Digest — ${d.candidateName}`,
    `**Period:** ${d.weekLabel} | **League:** ${d.divisionName}`,
    '',
    '## Weekly Scoreboard',
    `- **Season XP:** ${d.seasonXp.toLocaleString()} XP`,
    `- **Weekly Target Progress:** ${d.weeklyScoreXp} / ${d.weeklyTargetXp} XP`,
    `- **Active Streak:** ${d.streakDays} day(s)`,
    `- **Tech Journal Lessons Completed:** ${d.lessonsDone}`,
    `- **Coding & SQL Problems Solved:** ${d.problemsSolved}`,
    `- **Simulated Mock Interviews Completed:** ${d.mockCount}`,
    `- **GitHub Commits:** ${d.githubCommits7d} (7d) · ${d.githubCommits30d} (30d)`,
  ];
  if (typeof d.leetcodeSolved === 'number') lines.push(`- **LeetCode Solved:** ${d.leetcodeSolved}`);
  if (typeof d.codeforcesRating === 'number') lines.push(`- **Codeforces Rating:** ${d.codeforcesRating}`);
  lines.push(
    '',
    '## Focus For Next Week',
    `- **Weakest Skill Bar:** ${d.weakestSkillLabel}`,
    `- **Priority Drill:** ${d.topFocusAction}`,
    `- **Interview Status:** ${d.nextInterviewSummary}`,
  );
  return lines.join('\n');
}
