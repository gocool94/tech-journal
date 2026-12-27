import {
  COMPANY_PATTERNS,
  STUDY_SHEETS_META,
  problems,
  type CompanyPattern,
  type StudySheetId,
} from '../data/problems';
import { CERTIFICATIONS } from '../data/certifications';
import type { ProgressState } from './progress';
import type { ProblemSubmission } from './submissions';
import type { MistakeEntry } from './mistakeLedger';
import type { InterviewPrepState } from '../data/interviewSchedule';
import type { LearningSportState } from '../data/learningSport';
import type { Planner2027Profile } from '../data/planner2027';
import type { LearningCalendarState } from '../data/learningCalendar';
import { computeDailyProductivityReport, toLocalDateKey, type DailyActivityStore } from './dailyActivity';

export interface SkillRadarAxis {
  id: string;
  label: string;
  shortLabel: string;
  current: number; // 0..100
  target: number; // 0..100
  gap: number;
  detail: string;
  fixTitle: string;
  fixRoute: string;
}

export interface SkillRadarSummary {
  axes: SkillRadarAxis[];
  targetRoleLabel: string;
  overallReadinessPct: number;
  weakestAxis: SkillRadarAxis;
}

export interface PatternMasteryRow {
  pattern: CompanyPattern;
  total: number;
  solved: number;
  pct: number;
  openMistakes: number;
  status: 'Mastered' | 'Due Review' | 'In Progress' | 'Unstarted';
  sampleProblemId: string;
}

export interface SheetMasteryRow {
  id: StudySheetId;
  name: string;
  total: number;
  solved: number;
  pct: number;
}

export interface TimeWindowBucket {
  id: 'morning' | 'midday' | 'evening' | 'night';
  label: string;
  hoursLabel: string;
  totalEvents: number;
  passRatePct: number | null;
}

export interface PeakFocusInsights {
  buckets: TimeWindowBucket[];
  peakBucket: TimeWindowBucket | null;
  recommendation: string;
  totalSignals: number;
}

export interface StreakShieldState {
  usedDates: string[]; // YYYY-MM-DD dates protected by an earned shield
}

export interface WeeklyDigestSummary {
  weekStart: string;
  weekEnd: string;
  avgProductivityScore: number;
  focusedHours: number;
  problemsSolved7d: number;
  lessonsDone7d: number;
  openMistakesCount: number;
  topTopics: string[];
  earnedShields: number;
  availableShields: number;
  usedDates: string[];
  shieldableMissedDate: string | null;
  recommendedNextFocus: string;
}

const SHIELD_KEY_BASE = 'tj:streak-shields:v1';

export function loadStreakShieldState(userId?: string | null): StreakShieldState {
  if (typeof window === 'undefined') return { usedDates: [] };
  try {
    const key = userId ? `${SHIELD_KEY_BASE}:${userId}` : SHIELD_KEY_BASE;
    const raw = localStorage.getItem(key);
    if (!raw) return { usedDates: [] };
    const parsed = JSON.parse(raw) as Partial<StreakShieldState>;
    return { usedDates: Array.isArray(parsed.usedDates) ? parsed.usedDates : [] };
  } catch {
    return { usedDates: [] };
  }
}

export function applyStreakFreezeShield(dateIso: string, userId?: string | null): StreakShieldState {
  const cur = loadStreakShieldState(userId);
  if (cur.usedDates.includes(dateIso)) return cur;
  const next: StreakShieldState = { usedDates: [...cur.usedDates, dateIso].slice(-24) };
  try {
    const key = userId ? `${SHIELD_KEY_BASE}:${userId}` : SHIELD_KEY_BASE;
    localStorage.setItem(key, JSON.stringify(next));
  } catch {
    // ignore
  }
  window.dispatchEvent(new Event('tj:calendar-updated'));
  return next;
}

export function computeSkillRadar(params: {
  progressState: ProgressState;
  interviewState: InterviewPrepState;
  sportState: LearningSportState;
  plannerProfile: Planner2027Profile | null;
}): SkillRadarSummary {
  const { progressState, interviewState, sportState, plannerProfile } = params;
  const solvedSet = new Set(progressState.solved);

  const codeSolved = problems.filter((p) => p.kind === 'code' && solvedSet.has(p.id)).length;
  const sqlSolved = problems.filter((p) => p.kind === 'sql' && solvedSet.has(p.id)).length;

  // Read certification accuracy from localStorage cert buckets
  let certAttempted = 0;
  let certCorrect = 0;
  if (typeof window !== 'undefined') {
    for (const c of CERTIFICATIONS) {
      try {
        const raw = localStorage.getItem(c.storageKey);
        if (!raw) continue;
        const parsed = JSON.parse(raw) as { answered?: Record<string, { correct?: boolean }> };
        const entries = Object.values(parsed.answered ?? {});
        certAttempted += entries.length;
        certCorrect += entries.filter((e) => e.correct).length;
      } catch {
        // ignore
      }
    }
  }

  const hldLessonsDone = progressState.lessons.filter(
    (k) => k.includes('hld') || k.includes('system-design'),
  ).length;
  const lldLessonsDone = progressState.lessons.filter(
    (k) => k.includes('lld') || k.includes('rust') || k.includes('java'),
  ).length;

  const avgMockScore =
    interviewState.mockSessions.length > 0
      ? Math.round(
          interviewState.mockSessions.reduce((s, m) => s + m.overallScore, 0) /
            interviewState.mockSessions.length,
        )
      : 0;
  const confidenceRated = Object.values(interviewState.confidenceRatings);
  const avgStarConfidence =
    confidenceRated.length > 0
      ? Math.round((confidenceRated.reduce((a, b) => a + b, 0) / (confidenceRated.length * 5)) * 100)
      : 0;

  const commits30d = sportState.cachedGitHub?.commits30d ?? 0;
  const daysActive = progressState.days.length;

  // Calibrate target benchmark polygon from 2027 role
  const role = plannerProfile?.role ?? 'sde';
  const targets =
    role === 'data-engineer' || role === 'analytics-engineer'
      ? { dsa: 70, sql: 95, hld: 80, lld: 65, cert: 90, interview: 85, habit: 80, label: 'Data & Snowflake Engineer' }
      : role === 'ai-ml-engineer'
        ? { dsa: 85, sql: 75, hld: 85, lld: 80, cert: 75, interview: 88, habit: 85, label: 'AI / ML Systems Engineer' }
        : role === 'backend-engineer' || role === 'cloud-devops-engineer'
          ? { dsa: 84, sql: 78, hld: 90, lld: 86, cert: 85, interview: 86, habit: 82, label: 'Backend & Cloud Systems' }
          : { dsa: 92, sql: 70, hld: 88, lld: 85, cert: 65, interview: 90, habit: 85, label: 'MAANG / Google SDE' };

  const dsaScore = Math.min(100, Math.round((codeSolved / 60) * 100));
  const sqlScore = Math.min(100, Math.round((sqlSolved / 30) * 100));
  const hldScore = Math.min(100, Math.round((hldLessonsDone / 10) * 100) + Math.min(25, progressState.roadmapNodes.length));
  const lldScore = Math.min(100, Math.round((lldLessonsDone / 12) * 100) + Math.min(30, Math.round((codeSolved / 40) * 30)));
  const certScore =
    certAttempted > 0
      ? Math.min(100, Math.round((certCorrect / Math.max(1, certAttempted)) * 65 + Math.min(35, certAttempted * 0.7)))
      : 0;
  const ivScore = Math.min(100, Math.max(avgMockScore, avgStarConfidence));
  const habitScore = Math.min(100, Math.round(Math.min(70, daysActive * 3.5) + Math.min(30, commits30d * 2)));

  const axes: SkillRadarAxis[] = [
    {
      id: 'dsa',
      label: 'DSA & Algorithms',
      shortLabel: 'DSA',
      current: dsaScore,
      target: targets.dsa,
      gap: Math.max(0, targets.dsa - dsaScore),
      detail: `${codeSolved} coding problems solved`,
      fixTitle: 'Focused DSA Pattern Sprint (60m)',
      fixRoute: '/practice',
    },
    {
      id: 'sql',
      label: 'SQL & Warehousing',
      shortLabel: 'SQL',
      current: sqlScore,
      target: targets.sql,
      gap: Math.max(0, targets.sql - sqlScore),
      detail: `${sqlSolved} DuckDB / SQL queries passed`,
      fixTitle: 'SQL Window & CTE Practice (45m)',
      fixRoute: '/practice',
    },
    {
      id: 'hld',
      label: 'System Design (HLD)',
      shortLabel: 'HLD',
      current: hldScore,
      target: targets.hld,
      gap: Math.max(0, targets.hld - hldScore),
      detail: `${hldLessonsDone} HLD modules · ${progressState.roadmapNodes.length} roadmap nodes`,
      fixTitle: 'System Design Architecture Deep-Dive (45m)',
      fixRoute: '/interview-prep',
    },
    {
      id: 'lld',
      label: 'LLD & Languages',
      shortLabel: 'LLD',
      current: lldScore,
      target: targets.lld,
      gap: Math.max(0, targets.lld - lldScore),
      detail: `${lldLessonsDone} language/LLD lessons`,
      fixTitle: 'LLD & OOP Design Pattern Drill (45m)',
      fixRoute: '/learn',
    },
    {
      id: 'cert',
      label: 'Cloud & Certifications',
      shortLabel: 'Cloud',
      current: certScore,
      target: targets.cert,
      gap: Math.max(0, targets.cert - certScore),
      detail: certAttempted > 0 ? `${certCorrect}/${certAttempted} cert questions right` : 'No cert mock started yet',
      fixTitle: 'Certification Mock Bank Drill (45m)',
      fixRoute: '/certifications',
    },
    {
      id: 'interview',
      label: 'Interview Clarity',
      shortLabel: 'Mock',
      current: ivScore,
      target: targets.interview,
      gap: Math.max(0, targets.interview - ivScore),
      detail: interviewState.mockSessions.length > 0 ? `Avg mock score ${avgMockScore}/100` : 'No mock sessions recorded yet',
      fixTitle: 'Live AI Mock Interview & Pitch Drill (30m)',
      fixRoute: '/my-learning?tab=interview',
    },
    {
      id: 'habit',
      label: 'Execution & Consistency',
      shortLabel: 'Habit',
      current: habitScore,
      target: targets.habit,
      gap: Math.max(0, targets.habit - habitScore),
      detail: `${daysActive} active days · ${commits30d} GitHub commits (30d)`,
      fixTitle: 'Daily Streak Focus Block (30m)',
      fixRoute: '/calendar',
    },
  ];

  const overallReadinessPct = Math.round(
    axes.reduce((sum, a) => sum + Math.min(1, a.current / Math.max(1, a.target)), 0) / axes.length * 100,
  );
  const weakestAxis = [...axes].sort((a, b) => b.gap - a.gap)[0];

  return {
    axes,
    targetRoleLabel: targets.label,
    overallReadinessPct,
    weakestAxis,
  };
}

export function computePatternMasteryMatrix(
  solvedIds: string[],
  mistakes: MistakeEntry[],
): { patterns: PatternMasteryRow[]; sheets: SheetMasteryRow[] } {
  const solvedSet = new Set(solvedIds);
  const openMistakesByProb = new Set(mistakes.filter((m) => !m.mastered && m.problemId).map((m) => m.problemId!));

  const patterns: PatternMasteryRow[] = COMPANY_PATTERNS.map((pattern) => {
    const matching = problems.filter((p) => p.pattern === pattern);
    const total = matching.length;
    const solved = matching.filter((p) => solvedSet.has(p.id)).length;
    const openMistakes = matching.filter((p) => openMistakesByProb.has(p.id)).length;
    const pct = total > 0 ? Math.round((solved / total) * 100) : 0;
    const status: PatternMasteryRow['status'] =
      openMistakes > 0
        ? 'Due Review'
        : pct >= 70 || solved >= 15
          ? 'Mastered'
          : solved > 0
            ? 'In Progress'
            : 'Unstarted';
    const nextUnsolved = matching.find((p) => !solvedSet.has(p.id)) ?? matching[0];
    return {
      pattern,
      total,
      solved,
      pct,
      openMistakes,
      status,
      sampleProblemId: nextUnsolved?.id ?? '',
    };
  });

  const sheets: SheetMasteryRow[] = STUDY_SHEETS_META.map((meta) => {
    const matching = problems.filter((p) => p.sheets?.includes(meta.id));
    const solved = matching.filter((p) => solvedSet.has(p.id)).length;
    const total = matching.length || meta.totalInSource;
    return {
      id: meta.id,
      name: meta.name,
      total,
      solved,
      pct: total > 0 ? Math.round((solved / total) * 100) : 0,
    };
  });

  return { patterns, sheets };
}

export function computePeakFocusInsights(
  submissionsMap: Record<string, ProblemSubmission[]>,
  progressState: ProgressState,
): PeakFocusInsights {
  const stats = {
    morning: { total: 0, passed: 0, judged: 0 },
    midday: { total: 0, passed: 0, judged: 0 },
    evening: { total: 0, passed: 0, judged: 0 },
    night: { total: 0, passed: 0, judged: 0 },
  };

  const bucketForHour = (h: number): keyof typeof stats => {
    if (h >= 5 && h < 12) return 'morning';
    if (h >= 12 && h < 17) return 'midday';
    if (h >= 17 && h < 22) return 'evening';
    return 'night';
  };

  let totalSignals = 0;

  for (const list of Object.values(submissionsMap)) {
    for (const s of list) {
      const dt = new Date(s.createdAt);
      if (Number.isNaN(dt.getTime())) continue;
      const b = bucketForHour(dt.getHours());
      stats[b].total += 1;
      stats[b].judged += 1;
      if (s.allPassed) stats[b].passed += 1;
      totalSignals += 1;
    }
  }

  for (const h of progressState.history) {
    const dt = new Date(h.lastWatchedAt);
    if (Number.isNaN(dt.getTime())) continue;
    const b = bucketForHour(dt.getHours());
    stats[b].total += 1;
    totalSignals += 1;
  }

  const defs: Array<{ id: TimeWindowBucket['id']; label: string; hoursLabel: string }> = [
    { id: 'morning', label: 'Morning Flow', hoursLabel: '5 AM – 12 PM' },
    { id: 'midday', label: 'Afternoon Sprint', hoursLabel: '12 PM – 5 PM' },
    { id: 'evening', label: 'Evening Deep Work', hoursLabel: '5 PM – 10 PM' },
    { id: 'night', label: 'Late Night', hoursLabel: '10 PM – 5 AM' },
  ];

  const buckets: TimeWindowBucket[] = defs.map((d) => {
    const st = stats[d.id];
    return {
      ...d,
      totalEvents: st.total,
      passRatePct: st.judged > 0 ? Math.round((st.passed / st.judged) * 100) : null,
    };
  });

  const nonZero = buckets.filter((b) => b.totalEvents > 0);
  const peakBucket =
    nonZero.length > 0
      ? [...nonZero].sort(
          (a, b) => (b.passRatePct ?? 50) + b.totalEvents * 2 - ((a.passRatePct ?? 50) + a.totalEvents * 2),
        )[0]
      : null;

  const recommendation = peakBucket
    ? `Your strongest execution window is ${peakBucket.label} (${peakBucket.hoursLabel})${
        peakBucket.passRatePct !== null ? ` with ${peakBucket.passRatePct}% test pass accuracy` : ''
      }. Reserve Hard DSA & Mock Interviews in this slot.`
    : 'Solve a few timed problems or watch lessons to unlock your personalized Chronotype & Peak Focus window.';

  return { buckets, peakBucket, recommendation, totalSignals };
}

export function computeWeeklyReviewAndShields(params: {
  today: string;
  userId?: string | null;
  progressState: ProgressState;
  calendarState: LearningCalendarState;
  dailyStore: DailyActivityStore;
  submissionsMap: Record<string, ProblemSubmission[]>;
  interviewState: InterviewPrepState;
  sportState: LearningSportState;
  plannerProfile: Planner2027Profile | null;
  mistakes: MistakeEntry[];
}): WeeklyDigestSummary {
  const { today, userId, progressState, calendarState, dailyStore, submissionsMap, interviewState, sportState, plannerProfile, mistakes } = params;

  const last7Dates: string[] = [];
  const todayDate = toLocalDateKey(today);
  const [ty, tm, td] = todayDate.split('-').map(Number);
  for (let i = 6; i >= 0; i--) {
    const dt = new Date(ty, (tm || 1) - 1, (td || 1) - i);
    last7Dates.push(toLocalDateKey(dt));
  }

  let totalScore = 0;
  let totalMinutes = 0;
  let problemsSolved7d = 0;
  let lessonsDone7d = 0;
  const topicsCounter = new Map<string, number>();

  for (const iso of last7Dates) {
    const rep = computeDailyProductivityReport({
      date: iso,
      today,
      progressState,
      calendarState,
      dailyStore,
      submissionsMap,
      interviewState,
      sportState,
      plannerProfile,
    });
    totalScore += rep.score;
    totalMinutes += rep.counts.completedMinutes + rep.counts.manualMinutes + rep.counts.problemsSolved * 15;
    problemsSolved7d += rep.counts.problemsSolved;
    lessonsDone7d += rep.counts.lessonsDone;
    for (const item of rep.learnedItems) {
      const cat = item.subtitle.split('·')[0].trim();
      if (cat) topicsCounter.set(cat, (topicsCounter.get(cat) ?? 0) + 1);
    }
  }

  const shieldState = loadStreakShieldState(userId);
  const activeSet = new Set([...progressState.days, ...shieldState.usedDates]);
  // Earn 1 freeze shield per 5 active days in history (up to 2 banked)
  const earnedShields = Math.min(2, Math.floor(progressState.days.length / 5));
  const availableShields = Math.max(0, earnedShields - shieldState.usedDates.length);

  // Check if yesterday (or 2 days ago) was missed and protectable
  let shieldableMissedDate: string | null = null;
  if (availableShields > 0) {
    const ydt = new Date(ty, (tm || 1) - 1, (td || 1) - 1);
    const yIso = toLocalDateKey(ydt);
    if (!activeSet.has(yIso)) shieldableMissedDate = yIso;
  }

  const openMistakesCount = mistakes.filter((m) => !m.mastered).length;
  const topTopics = Array.from(topicsCounter.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([t]) => t);

  const recommendedNextFocus =
    openMistakesCount > 0
      ? `Clear ${Math.min(3, openMistakesCount)} open item(s) in your Mistake Ledger to lock in retention.`
      : problemsSolved7d < 5
        ? 'Block three 45m Focus sessions this week for core DSA patterns.'
        : 'Strong velocity — schedule a 45m Mock Interview in Interview Prep to stress-test recall.';

  return {
    weekStart: last7Dates[0],
    weekEnd: last7Dates[6],
    avgProductivityScore: Math.round(totalScore / 7),
    focusedHours: Number((totalMinutes / 60).toFixed(1)),
    problemsSolved7d,
    lessonsDone7d,
    openMistakesCount,
    topTopics,
    earnedShields,
    availableShields,
    usedDates: shieldState.usedDates,
    shieldableMissedDate,
    recommendedNextFocus,
  };
}
