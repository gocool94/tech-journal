import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  Code2,
  ExternalLink,
  FileSpreadsheet,
  GitBranch,
  GitCommitHorizontal,
  KeyRound,
  Medal,
  RefreshCw,
  Rocket,
  ShieldCheck,
  Trophy,
  Users,
  Zap,
} from 'lucide-react';
import { useAuth } from '../lib/auth';
import { streak, useProgress } from '../lib/progress';
import { useCourses } from '../lib/videosCsv';
import { problems, sqlProblems } from '../data/problems';
import { CERTIFICATIONS } from '../data/certifications';
import { loadCertStats } from '../pages/CertExam';
import { getDueFlashcards } from '../data/flashcards';
import { computeAtsAudit, loadResumesWorkspace, saveResumesWorkspace } from '../data/resumeBuilder';
import { getDaysUntilInterview, loadInterviewPrepState } from '../data/interviewSchedule';
import {
  buildRecommendedPlays,
  computeLearningSportStats,
  fetchCodeforcesProfile,
  fetchCohortLeaderboard,
  fetchGitHubCommitActivity,
  fetchGitHubPrivateActivity,
  fetchLeetCodeProfile,
  loadLearningSportState,
  saveLearningSportState,
  type CohortLeaderboardResponse,
  type LearningSportState,
  type WeeklyDigestSummary,
} from '../data/learningSport';
import WeeklyDigestModal from './WeeklyDigestModal';

function toDateKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export default function LearningSportArena({
  userId,
  onSwitchTab,
}: {
  userId?: string | null;
  onSwitchTab: (tab: 'overview' | 'resume' | 'recall' | 'library' | 'confidence') => void;
}) {
  const navigate = useNavigate();
  const user = useAuth();
  const p = useProgress();
  const { topics } = useCourses();
  const days = streak(p.days);
  const solvedSet = useMemo(() => new Set(p.solved), [p.solved]);

  const [sportState, setSportState] = useState<LearningSportState>(() => loadLearningSportState(userId));
  const [leftTab, setLeftTab] = useState<'scoreboard' | 'leaderboard'>('scoreboard');
  const [rightTab, setRightTab] = useState<'github' | 'competitive'>('github');

  // GitHub Public + Private inputs
  const [ghInput, setGhInput] = useState(sportState.githubHandle || '');
  const [ghPrivateOpen, setGhPrivateOpen] = useState(false);
  const [ghToken, setGhToken] = useState('');
  const [ghLoading, setGhLoading] = useState(false);
  const [ghError, setGhError] = useState<string | null>(null);

  // LeetCode & Codeforces inputs
  const [lcInput, setLcInput] = useState(sportState.leetcodeHandle || '');
  const [lcLoading, setLcLoading] = useState(false);
  const [lcError, setLcError] = useState<string | null>(null);

  const [cfInput, setCfInput] = useState(sportState.codeforcesHandle || '');
  const [cfLoading, setCfLoading] = useState(false);
  const [cfError, setCfError] = useState<string | null>(null);

  const [syncToast, setSyncToast] = useState<string | null>(null);
  const [digestOpen, setDigestOpen] = useState(false);
  const [leaderboard, setLeaderboard] = useState<CohortLeaderboardResponse | null>(null);
  const [lbLoading, setLbLoading] = useState(false);

  useEffect(() => {
    const refresh = () => {
      const latest = loadLearningSportState(userId);
      setSportState(latest);
      if (latest.githubHandle) setGhInput(latest.githubHandle);
      if (latest.leetcodeHandle) setLcInput(latest.leetcodeHandle);
      if (latest.codeforcesHandle) setCfInput(latest.codeforcesHandle);
    };
    window.addEventListener('tj:workspace-synced', refresh);
    return () => window.removeEventListener('tj:workspace-synced', refresh);
  }, [userId]);

  const commitSport = (next: LearningSportState) => {
    setSportState(next);
    saveLearningSportState(next, userId);
  };

  const certBestPct = useMemo(() => {
    let best = 0;
    for (const c of CERTIFICATIONS) {
      const st = loadCertStats(c);
      const pcts = Object.values(st.setsCompleted).map((s) => s.pct);
      if (pcts.length) best = Math.max(best, ...pcts);
    }
    return best;
  }, []);

  const ivState = useMemo(() => loadInterviewPrepState(userId), [userId]);
  const dueFlashcards = useMemo(() => getDueFlashcards(userId).dueCards.length, [userId]);
  const resumeAudit = useMemo(() => {
    const ws = loadResumesWorkspace(userId);
    const active = ws.resumes.find((r) => r.id === ws.activeResumeId) ?? ws.resumes[0];
    return computeAtsAudit(active);
  }, [userId]);

  const gh = sportState.cachedGitHub;
  const lc = sportState.cachedLeetCode;
  const cf = sportState.cachedCodeforces;

  const stats = useMemo(
    () =>
      computeLearningSportStats({
        lessonsCount: p.lessons.length,
        solvedIds: solvedSet,
        activeDays: p.days,
        streakDays: days,
        roadmapNodesCount: p.roadmapNodes.length,
        certBestPct,
        mockSessionsCount: ivState.mockSessions?.length ?? 0,
        githubCommits7d: gh?.commits7d ?? 0,
        githubCommits30d: gh?.commits30d ?? 0,
        weeklyTargetXp: sportState.weeklyTargetXp,
      }),
    [p.lessons.length, solvedSet, p.days, days, p.roadmapNodes.length, certBestPct, ivState.mockSessions, gh, sportState.weeklyTargetXp],
  );

  // Load cohort leaderboard whenever switched to leaderboard tab
  useEffect(() => {
    if (leftTab !== 'leaderboard') return;
    let cancelled = false;
    setLbLoading(true);
    void fetchCohortLeaderboard({
      displayName: user?.name || 'Guest Learner',
      goal: user?.goal || 'Software Engineering',
      seasonXp: stats.seasonXp,
      weeklyXp: stats.weeklyScoreXp,
      solved: p.solved.length,
      lessons: p.lessons.length,
      days7d: stats.recentStudyDays,
      githubCommits30d: gh?.commits30d ?? 0,
    }).then((res) => {
      if (!cancelled) {
        setLeaderboard(res);
        setLbLoading(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [leftTab, user?.name, user?.goal, stats.seasonXp, stats.weeklyScoreXp, stats.recentStudyDays, p.solved.length, p.lessons.length, gh?.commits30d]);

  const handleConnectGitHub = async (handleToFetch?: string) => {
    const handle = (handleToFetch ?? ghInput).trim().replace(/^@/, '');
    setGhError(null);
    setGhLoading(true);
    const res = await fetchGitHubCommitActivity(handle);
    setGhLoading(false);
    if (!res.ok) {
      setGhError(res.error);
      return;
    }
    commitSport({
      ...sportState,
      githubHandle: res.data.username,
      cachedGitHub: res.data,
    });
    setGhInput(res.data.username);
  };

  const handleSyncPrivateGitHub = async () => {
    setGhError(null);
    setGhLoading(true);
    const res = await fetchGitHubPrivateActivity(ghToken);
    setGhLoading(false);
    if (!res.ok) {
      setGhError(res.error);
      return;
    }
    setGhToken(''); // Never retain raw PAT in state after sync
    setGhPrivateOpen(false);
    commitSport({
      ...sportState,
      githubHandle: res.data.username,
      cachedGitHub: res.data,
    });
    setGhInput(res.data.username);
    setSyncToast(`Synced private + public commits for @${res.data.username} (${res.data.commits30d} in 30d)!`);
    window.setTimeout(() => setSyncToast(null), 2800);
  };

  const handleConnectLeetCode = async () => {
    setLcError(null);
    setLcLoading(true);
    const res = await fetchLeetCodeProfile(lcInput);
    setLcLoading(false);
    if (!res.ok) {
      setLcError(res.error);
      return;
    }
    commitSport({
      ...sportState,
      leetcodeHandle: res.data.username,
      cachedLeetCode: res.data,
    });
    setLcInput(res.data.username);
  };

  const handleConnectCodeforces = async () => {
    setCfError(null);
    setCfLoading(true);
    const res = await fetchCodeforcesProfile(cfInput);
    setCfLoading(false);
    if (!res.ok) {
      setCfError(res.error);
      return;
    }
    commitSport({
      ...sportState,
      codeforcesHandle: res.data.username,
      cachedCodeforces: res.data,
    });
    setCfInput(res.data.username);
  };

  const handleSyncExternalProofToResume = () => {
    const ws = loadResumesWorkspace(userId);
    const badges: string[] = [];
    if (gh) badges.push(`${gh.commits30d} GH commits/30d`);
    if (lc) badges.push(`${lc.totalSolved} LC solved`);
    if (cf && cf.rating > 0) badges.push(`CF ${cf.rating}`);

    const updatedResumes = ws.resumes.map((r) => {
      if (r.id !== ws.activeResumeId) return r;
      const customEntries = [...r.customSection.entries];
      if (badges.length > 0) {
        const title = 'Verified Coding & GitHub Proof';
        const filtered = customEntries.filter((e) => e.title !== title);
        filtered.unshift({
          id: 'ext-proof',
          title,
          subtitle: badges.join(' · '),
          dates: String(new Date().getFullYear()),
          description: [
            gh ? `GitHub: github.com/${gh.username} (${gh.commits30d} commits in last 30 days)` : '',
            lc ? `LeetCode: ${lc.totalSolved} solved (Medium ${lc.mediumSolved}, Hard ${lc.hardSolved})` : '',
            cf ? `Codeforces: ${cf.username} (Rating ${cf.rating}, Rank ${cf.rank})` : '',
          ]
            .filter(Boolean)
            .join(' | '),
        });
        return {
          ...r,
          basics: {
            ...r.basics,
            github: gh ? `github.com/${gh.username}` : r.basics.github,
          },
          hiddenSections: r.hiddenSections.filter((s) => s !== 'custom'),
          customSection: { ...r.customSection, entries: filtered },
          updatedAt: new Date().toISOString(),
        };
      }
      return {
        ...r,
        basics: {
          ...r.basics,
          github: gh ? `github.com/${gh.username}` : r.basics.github,
        },
        updatedAt: new Date().toISOString(),
      };
    });

    saveResumesWorkspace({ ...ws, resumes: updatedResumes }, userId);
    setSyncToast(`Synced ${badges.length > 0 ? badges.join(' + ') : 'GitHub profile'} into your Active Resume!`);
    window.setTimeout(() => setSyncToast(null), 2800);
  };

  const nextCourse = useMemo(() => {
    const latest = p.history[0];
    if (latest) {
      return {
        title: `${latest.courseTitle} #${latest.lessonNumber}`,
        url: `/learn/${latest.courseSlug}/${latest.lessonId}`,
      };
    }
    const starter = topics.find((t) => t.slug === 'python-dsa-105') ?? topics[0];
    return starter ? { title: starter.title, url: `/learn/${starter.slug}` } : undefined;
  }, [p.history, topics]);

  const nextProblem = useMemo(
    () => problems.find((pr) => !solvedSet.has(pr.id)) ?? problems[0],
    [solvedSet],
  );

  const sqlSolvedCount = useMemo(
    () => sqlProblems.filter((s) => solvedSet.has(s.id)).length,
    [solvedSet],
  );

  const todayKey = toDateKey(new Date());
  const recommendedPlays = useMemo(
    () =>
      buildRecommendedPlays({
        dueFlashcards,
        hasScheduledInterview: Boolean(ivState.nextInterview),
        daysUntilInterview: ivState.nextInterview ? getDaysUntilInterview(ivState.nextInterview.interviewDate) : null,
        resumeAtsScore: resumeAudit.score,
        githubHandle: sportState.githubHandle,
        githubCommitsToday: gh?.dailyCommitCounts[todayKey] ?? 0,
        nextCourseTitle: nextCourse?.title,
        nextCourseUrl: nextCourse?.url,
        nextProblemTitle: `#${nextProblem.number} ${nextProblem.title}`,
        nextProblemId: nextProblem.id,
        sqlSolvedCount,
      }),
    [dueFlashcards, ivState.nextInterview, resumeAudit.score, sportState.githubHandle, gh, todayKey, nextCourse, nextProblem, sqlSolvedCount],
  );

  const last14Days = useMemo(() => {
    const studySet = new Set(p.days);
    const out: Array<{ key: string; label: string; studied: boolean; commits: number }> = [];
    const today = new Date();
    for (let i = 13; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const key = toDateKey(d);
      out.push({
        key,
        label: d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
        studied: studySet.has(key),
        commits: gh?.dailyCommitCounts[key] ?? 0,
      });
    }
    return out;
  }, [p.days, gh]);

  const digestData: WeeklyDigestSummary = useMemo(() => {
    const sortedBars = [...stats.domainBars].sort((a, b) => a.pct - b.pct);
    const weakest = sortedBars[0];
    const iv = ivState.nextInterview;
    const ivDays = iv ? getDaysUntilInterview(iv.interviewDate) : null;

    return {
      candidateName: user?.name || 'Tech Journal Learner',
      weekLabel: `Week ending ${new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}`,
      divisionName: `${stats.tier.name} (${stats.tier.division})`,
      seasonXp: stats.seasonXp,
      weeklyScoreXp: stats.weeklyScoreXp,
      weeklyTargetXp: sportState.weeklyTargetXp,
      streakDays: days,
      lessonsDone: p.lessons.length,
      problemsSolved: p.solved.length,
      mockCount: ivState.mockSessions?.length ?? 0,
      githubCommits7d: gh?.commits7d ?? 0,
      githubCommits30d: gh?.commits30d ?? 0,
      leetcodeSolved: lc?.totalSolved,
      codeforcesRating: cf?.rating,
      weakestSkillLabel: weakest ? `${weakest.label} (${weakest.metricText})` : 'Algorithms & SQL',
      topFocusAction: recommendedPlays[0]?.title || 'Solve 3 timed DSA & SQL challenges',
      nextInterviewSummary: iv
        ? `${iv.companyName} (${iv.roundType}) on ${iv.interviewDate} (${ivDays === 0 ? 'TODAY' : `${ivDays ?? '?'}d left`})`
        : 'No interview date scheduled yet — set one in Confidence Kit',
    };
  }, [stats, user?.name, sportState.weeklyTargetXp, days, p.lessons.length, p.solved.length, ivState, gh, lc, cf, recommendedPlays]);

  return (
    <section className="grid gap-5 xl:grid-cols-12">
      <WeeklyDigestModal open={digestOpen} onClose={() => setDigestOpen(false)} digest={digestData} />

      {/* COLUMN 1: SPORT SCOREBOARD & LIVE COHORT LEADERBOARD (4 cols) */}
      <div className="flex flex-col justify-between gap-4 rounded-[2rem] border border-black/[0.08] bg-white p-6 shadow-sm xl:col-span-4">
        <div>
          {/* Switcher: Scoreboard vs Cohort Leaderboard */}
          <div className="flex items-center justify-between gap-2 border-b border-black/[0.06] pb-3.5">
            <div className="inline-flex rounded-xl bg-apple-bg p-1">
              <button
                type="button"
                onClick={() => setLeftTab('scoreboard')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  leftTab === 'scoreboard' ? 'bg-white text-apple-text shadow-2xs' : 'text-apple-gray'
                }`}
              >
                <Trophy className="h-3.5 w-3.5 text-apple-blue" /> My League
              </button>
              <button
                type="button"
                onClick={() => setLeftTab('leaderboard')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  leftTab === 'leaderboard' ? 'bg-white text-apple-text shadow-2xs' : 'text-apple-gray'
                }`}
              >
                <Users className="h-3.5 w-3.5 text-[#7c3aed]" /> Leaderboard
              </button>
            </div>

            <button
              type="button"
              onClick={() => setDigestOpen(true)}
              className="inline-flex items-center gap-1 rounded-full bg-[#e8f1fd] px-3 py-1 text-[11px] font-bold text-apple-blue hover:bg-[#d7e8fc]"
            >
              <FileSpreadsheet className="h-3 w-3" /> Weekly PDF
            </button>
          </div>

          {leftTab === 'scoreboard' ? (
            <>
              <div className="mt-4 flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-white shadow-sm"
                    style={{ backgroundColor: stats.tier.color }}
                  >
                    <Trophy className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-apple-bg px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-apple-text">
                        {stats.tier.division}
                      </span>
                      <span className="rounded-full bg-[#fff4e0] px-2 py-0.5 text-[10px] font-bold text-[#b45309]">
                        {stats.streakMultiplier}x Bonus
                      </span>
                    </div>
                    <h3 className="mt-0.5 text-lg font-semibold text-apple-text">{stats.tier.name}</h3>
                  </div>
                </div>

                <div className="text-right">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-apple-gray">Season Score</p>
                  <p className="font-mono text-xl font-bold text-apple-blue">{stats.seasonXp.toLocaleString()} XP</p>
                </div>
              </div>

              {/* Weekly Match Target Bar */}
              <div className="mt-4 rounded-2xl bg-[#f8fafc] p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-apple-text">
                    <Medal className="h-3.5 w-3.5 text-[#ff9500]" />
                    Weekly Target ({stats.weeklyScoreXp}/{sportState.weeklyTargetXp} XP)
                  </span>
                  <div className="flex gap-1">
                    {([
                      [300, '300'],
                      [750, '750'],
                      [1500, '1.5k'],
                    ] as const).map(([val, lbl]) => (
                      <button
                        key={val}
                        type="button"
                        onClick={() => commitSport({ ...sportState, weeklyTargetXp: val })}
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold transition ${
                          sportState.weeklyTargetXp === val
                            ? 'bg-apple-text text-white'
                            : 'bg-white text-apple-gray hover:text-apple-text'
                        }`}
                      >
                        {lbl}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-white shadow-inner">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-apple-blue via-[#7c3aed] to-[#30d158] transition-all duration-700"
                    style={{ width: `${Math.max(4, stats.weeklyGoalPct)}%` }}
                  />
                </div>
              </div>

              {/* 5 Skill Domain Mastery Gauges */}
              <div className="mt-4 space-y-2">
                <p className="text-[11px] font-bold uppercase tracking-wider text-apple-gray">
                  Skill Scorecard (Click to train)
                </p>
                {stats.domainBars.map((bar) => (
                  <Link
                    key={bar.id}
                    to={bar.to}
                    className="block rounded-xl border border-black/[0.05] bg-apple-bg/35 px-3 py-2 transition hover:border-apple-blue/40 hover:bg-[#f0f7ff]"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-apple-text">{bar.label}</span>
                      <span className="font-mono text-[11px] font-bold text-apple-gray">{bar.metricText}</span>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{ width: `${Math.max(4, bar.pct)}%`, backgroundColor: bar.color }}
                      />
                    </div>
                  </Link>
                ))}
              </div>
            </>
          ) : (
            /* LIVE COHORT LEADERBOARD TAB */
            <div className="mt-4 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-apple-text">
                  {leaderboard?.source === 'neon-cohort'
                    ? `Live Cohort Standings (${leaderboard.cohortSize} learners)`
                    : 'Division Weekly Standings'}
                </span>
                {leaderboard?.myRank && (
                  <span className="rounded-full bg-[#e8f5e9] px-2.5 py-0.5 text-[11px] font-bold text-[#248a3d]">
                    Your Rank: #{leaderboard.myRank}
                  </span>
                )}
              </div>

              {lbLoading ? (
                <div className="py-10 text-center text-xs text-apple-gray">Loading cohort standings...</div>
              ) : (
                <div className="max-h-[340px] space-y-2 overflow-y-auto pr-1">
                  {(leaderboard?.entries ?? []).slice(0, 10).map((entry) => (
                    <div
                      key={`${entry.rank}-${entry.displayName}`}
                      className={`flex items-center justify-between gap-2 rounded-2xl border px-3.5 py-2.5 text-xs ${
                        entry.isCurrentUser
                          ? 'border-apple-blue bg-[#f0f7ff] ring-1 ring-apple-blue/25'
                          : 'border-black/[0.06] bg-apple-bg/35'
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-mono text-[11px] font-bold ${
                            entry.rank === 1
                              ? 'bg-[#fef3c7] text-[#b45309]'
                              : entry.rank === 2
                                ? 'bg-[#e2e8f0] text-[#334155]'
                                : entry.rank === 3
                                  ? 'bg-[#ffedd5] text-[#9a3412]'
                                  : 'bg-white text-apple-gray'
                          }`}
                        >
                          #{entry.rank}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-bold text-apple-text">{entry.displayName}</p>
                          <p className="truncate text-[10px] text-apple-gray">
                            {entry.solved} solved · {entry.lessons} lessons · {entry.githubCommits30d} commits
                          </p>
                        </div>
                      </div>
                      <div className="shrink-0 text-right">
                        <p className="font-mono font-bold text-apple-blue">{entry.weeklyXp}w</p>
                        <p className="font-mono text-[10px] text-apple-gray">{entry.seasonXp} XP</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* COLUMN 2: SMART "WHAT TO DO TODAY" PLAYBOOK QUEUE (4 cols) */}
      <div className="flex flex-col justify-between gap-4 rounded-[2rem] border border-black/[0.08] bg-white p-6 shadow-sm xl:col-span-4">
        <div>
          <div className="flex items-center justify-between border-b border-black/[0.06] pb-3.5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#e8f1fd] text-apple-blue">
                <Zap className="h-5 w-5" />
              </div>
              <div>
                <span className="text-[10.5px] font-bold uppercase tracking-wider text-apple-blue">
                  Today&apos;s Gameplan
                </span>
                <h3 className="text-lg font-semibold text-apple-text">Next Best Actions</h3>
              </div>
            </div>
            <span className="rounded-full bg-[#e8f5e9] px-2.5 py-1 text-[11px] font-bold text-[#248a3d]">
              +{recommendedPlays.reduce((s, x) => s + x.xpReward, 0)} XP
            </span>
          </div>

          <div className="mt-4 space-y-2.5">
            {recommendedPlays.map((play) => {
              const badgeCls =
                play.priority === 'High'
                  ? 'bg-[#ffe8ed] text-[#d91b42]'
                  : play.priority === 'Match'
                    ? 'bg-[#e8f1fd] text-apple-blue'
                    : 'bg-[#f3e8ff] text-[#6d28d9]';

              const handleLaunch = () => {
                if (play.tabTarget) onSwitchTab(play.tabTarget);
                else if (play.to) navigate(play.to);
              };

              return (
                <button
                  key={play.id}
                  type="button"
                  onClick={handleLaunch}
                  className="group flex w-full items-center justify-between gap-3 rounded-2xl border border-black/[0.07] bg-apple-bg/40 p-3.5 text-left transition hover:-translate-y-0.5 hover:border-apple-blue/50 hover:bg-[#f0f7ff]"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${badgeCls}`}>
                        {play.category}
                      </span>
                      <span className="font-mono text-[10.5px] font-bold text-[#248a3d]">
                        +{play.xpReward} XP
                      </span>
                    </div>
                    <p className="mt-1 truncate text-xs font-semibold text-apple-text group-hover:text-apple-blue sm:text-sm">
                      {play.title}
                    </p>
                    <p className="mt-0.5 line-clamp-1 text-[11px] text-apple-gray">{play.detail}</p>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-apple-gray transition group-hover:translate-x-0.5 group-hover:text-apple-blue" />
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-4 gap-1.5 border-t border-black/[0.06] pt-4 text-center text-[11px] font-semibold">
          <button
            type="button"
            onClick={() => onSwitchTab('confidence')}
            className="rounded-xl bg-[#f3e8ff] py-2 text-[#6d28d9] hover:bg-[#e9d5ff]"
          >
            Mock Room
          </button>
          <button
            type="button"
            onClick={() => onSwitchTab('resume')}
            className="rounded-xl bg-[#e8f1fd] py-2 text-apple-blue hover:bg-[#d8e8fc]"
          >
            Resume
          </button>
          <button
            type="button"
            onClick={() => setDigestOpen(true)}
            className="rounded-xl bg-[#e8f5e9] py-2 text-[#248a3d] hover:bg-[#d5eed8]"
          >
            Digest PDF
          </button>
          <Link to="/portfolio" className="rounded-xl bg-apple-bg py-2 text-apple-text hover:bg-[#e5e5ea]">
            Portfolio
          </Link>
        </div>
      </div>

      {/* COLUMN 3: GITHUB COMMITS (PUBLIC+PRIVATE) + LEETCODE & CODEFORCES (4 cols) */}
      <div className="flex flex-col justify-between gap-4 rounded-[2rem] border border-black/[0.08] bg-white p-6 shadow-sm xl:col-span-4">
        <div className="space-y-4">
          {/* Header Sub-Tabs */}
          <div className="flex items-center justify-between gap-2 border-b border-black/[0.06] pb-3.5">
            <div className="inline-flex rounded-xl bg-apple-bg p-1">
              <button
                type="button"
                onClick={() => setRightTab('github')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  rightTab === 'github' ? 'bg-white text-apple-text shadow-2xs' : 'text-apple-gray'
                }`}
              >
                <GitBranch className="h-3.5 w-3.5 text-[#248a3d]" /> GitHub
              </button>
              <button
                type="button"
                onClick={() => setRightTab('competitive')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  rightTab === 'competitive' ? 'bg-white text-apple-text shadow-2xs' : 'text-apple-gray'
                }`}
              >
                <Code2 className="h-3.5 w-3.5 text-[#d97706]" /> LeetCode &amp; CF
              </button>
            </div>

            {rightTab === 'github' && gh && (
              <button
                type="button"
                onClick={() => void handleConnectGitHub(gh.username)}
                disabled={ghLoading}
                className="rounded-full bg-apple-bg p-1.5 text-apple-text hover:bg-[#e5e5ea] disabled:opacity-50"
                title="Refresh GitHub commits"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${ghLoading ? 'animate-spin' : ''}`} />
              </button>
            )}
          </div>

          {syncToast && (
            <p className="rounded-xl bg-[#f0fdf4] px-3 py-2 text-[11px] font-semibold text-[#166534]">
              ✓ {syncToast}
            </p>
          )}

          {rightTab === 'github' ? (
            <div className="space-y-3">
              {/* Public Username Form */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void handleConnectGitHub();
                }}
                className="flex gap-2"
              >
                <input
                  type="text"
                  value={ghInput}
                  onChange={(e) => setGhInput(e.target.value)}
                  placeholder="GitHub username (e.g. gocool94)"
                  className="min-w-0 flex-1 rounded-xl border border-black/10 bg-apple-bg/40 px-3 py-2 text-xs text-apple-text outline-none focus:border-apple-blue focus:bg-white"
                />
                <button
                  type="submit"
                  disabled={ghLoading}
                  className="btn btn-dark shrink-0 !px-3.5 !py-2 text-xs disabled:opacity-60"
                >
                  {ghLoading ? '...' : gh ? 'Switch' : 'Connect'}
                </button>
              </form>

              {/* Private Repos Token Toggle */}
              <div>
                <button
                  type="button"
                  onClick={() => setGhPrivateOpen((v) => !v)}
                  className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-apple-blue hover:underline"
                >
                  <KeyRound className="h-3 w-3" />
                  {ghPrivateOpen ? 'Hide Private Repo Token Sync' : 'Include Private Repo Commits (Token Sync)'}
                </button>

                {ghPrivateOpen && (
                  <div className="mt-2 space-y-2 rounded-2xl border border-apple-blue/20 bg-[#f0f7ff] p-3">
                    <p className="text-[10.5px] leading-snug text-apple-text">
                      Paste a GitHub token with <code className="font-mono">read:user</code> +{' '}
                      <code className="font-mono">repo</code> scope to count private commits too. Token is kept strictly in memory and cleared right after syncing.
                    </p>
                    <div className="flex gap-2">
                      <input
                        type="password"
                        value={ghToken}
                        onChange={(e) => setGhToken(e.target.value)}
                        placeholder="ghp_... / github_pat_..."
                        className="min-w-0 flex-1 rounded-xl border border-black/10 bg-white px-3 py-1.5 text-xs outline-none focus:border-apple-blue"
                      />
                      <button
                        type="button"
                        onClick={() => void handleSyncPrivateGitHub()}
                        disabled={ghLoading}
                        className="rounded-xl bg-apple-blue px-3 py-1.5 text-xs font-semibold text-white"
                      >
                        Sync Private
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {ghError && (
                <p className="rounded-xl bg-[#fff2f2] px-3 py-2 text-[11px] font-medium text-[#d70015]">
                  {ghError}
                </p>
              )}

              {gh ? (
                <>
                  <div className="flex items-center justify-between gap-3 rounded-2xl bg-[#0e111b] p-3.5 text-white">
                    <div className="flex min-w-0 items-center gap-3">
                      {gh.avatarUrl && (
                        <img
                          src={gh.avatarUrl}
                          alt={gh.username}
                          className="h-9 w-9 shrink-0 rounded-full border border-white/20"
                        />
                      )}
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <a
                            href={gh.profileUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 truncate text-xs font-bold text-white hover:text-[#56ccf2]"
                          >
                            @{gh.username} <ExternalLink className="h-3 w-3" />
                          </a>
                          {gh.includesPrivateRepos && (
                            <span className="inline-flex items-center gap-0.5 rounded-full bg-[#30d158]/20 px-1.5 py-0.5 text-[9px] font-bold text-[#7ee787]">
                              <ShieldCheck className="h-2.5 w-2.5" /> +Private
                            </span>
                          )}
                        </div>
                        <p className="text-[10.5px] text-white/65">
                          {gh.publicRepos} repos · {gh.followers} followers
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-mono text-sm font-bold text-[#7ee787]">{gh.commits7d} / 7d</p>
                      <p className="text-[10px] text-white/60">
                        {gh.commitStreakDays > 0 ? `${gh.commitStreakDays}d streak` : `${gh.commits30d} / 30d`}
                      </p>
                    </div>
                  </div>

                  {/* Combined 14-Day Dual Matrix */}
                  <div>
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-semibold text-apple-text">14-Day Study + GitHub Matrix</span>
                      <span className="text-apple-gray">Green = Commit · Blue = Study</span>
                    </div>
                    <div className="mt-2 grid gap-1" style={{ gridTemplateColumns: 'repeat(14, minmax(0, 1fr))' }}>
                      {last14Days.map((d) => (
                        <div
                          key={d.key}
                          title={`${d.label}: ${d.commits} commits${d.studied ? ' · Tech Journal studied' : ''}`}
                          className="flex flex-col gap-1"
                        >
                          <span
                            className={`h-3.5 rounded-[3px] ${
                              d.commits >= 3
                                ? 'bg-[#15803d]'
                                : d.commits > 0
                                  ? 'bg-[#4ade80]'
                                  : 'bg-apple-bg'
                            }`}
                          />
                          <span
                            className={`h-2 rounded-[2px] ${d.studied ? 'bg-apple-blue' : 'bg-apple-bg/70'}`}
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  {gh.recentCommits.length > 0 && (
                    <div className="space-y-1.5">
                      {gh.recentCommits.slice(0, 3).map((cm, idx) => (
                        <a
                          key={`${cm.sha}-${idx}`}
                          href={cm.url}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center justify-between gap-2 rounded-xl bg-apple-bg/45 px-3 py-1.5 text-xs transition hover:bg-[#f0f7ff]"
                        >
                          <div className="flex min-w-0 items-center gap-2">
                            <GitCommitHorizontal className="h-3.5 w-3.5 shrink-0 text-[#248a3d]" />
                            <span className="truncate font-medium text-apple-text">{cm.message}</span>
                          </div>
                          <span className="shrink-0 font-mono text-[10px] font-bold text-apple-blue">
                            {cm.sha}
                          </span>
                        </a>
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <div className="rounded-2xl border border-dashed border-black/15 bg-apple-bg/30 p-5 text-center">
                  <Activity className="mx-auto h-7 w-7 text-apple-blue" />
                  <p className="mt-2 text-xs font-semibold text-apple-text">
                    Track Public or Private GitHub Commits
                  </p>
                  <p className="mt-1 text-[11px] text-apple-gray">
                    Unify your shipping streaks directly alongside coding &amp; SQL study.
                  </p>
                </div>
              )}
            </div>
          ) : (
            /* LEETCODE & CODEFORCES COMPETITIVE PROFILES TAB */
            <div className="space-y-4">
              {/* LeetCode Connector */}
              <div className="space-y-2 rounded-2xl border border-black/[0.07] bg-apple-bg/30 p-3.5">
                <div className="flex items-center justify-between text-xs font-bold text-apple-text">
                  <span>LeetCode Profile Sync</span>
                  {lc && <span className="font-mono text-[#d97706]">{lc.totalSolved} Solved</span>}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={lcInput}
                    onChange={(e) => setLcInput(e.target.value)}
                    placeholder="LeetCode username"
                    className="min-w-0 flex-1 rounded-xl border border-black/10 bg-white px-3 py-1.5 text-xs outline-none focus:border-apple-blue"
                  />
                  <button
                    type="button"
                    onClick={() => void handleConnectLeetCode()}
                    disabled={lcLoading}
                    className="rounded-xl bg-apple-text px-3 py-1.5 text-xs font-semibold text-white"
                  >
                    {lcLoading ? '...' : 'Sync LC'}
                  </button>
                </div>
                {lcError && <p className="text-[11px] text-[#d70015]">{lcError}</p>}
                {lc && (
                  <div className="grid grid-cols-3 gap-1.5 pt-1 text-center text-[11px]">
                    <div className="rounded-lg bg-[#e8f5e9] py-1.5 font-semibold text-[#248a3d]">
                      Easy {lc.easySolved}
                    </div>
                    <div className="rounded-lg bg-[#fff4e0] py-1.5 font-semibold text-[#b45309]">
                      Med {lc.mediumSolved}
                    </div>
                    <div className="rounded-lg bg-[#ffe8ed] py-1.5 font-semibold text-[#d91b42]">
                      Hard {lc.hardSolved}
                    </div>
                  </div>
                )}
              </div>

              {/* Codeforces Connector */}
              <div className="space-y-2 rounded-2xl border border-black/[0.07] bg-apple-bg/30 p-3.5">
                <div className="flex items-center justify-between text-xs font-bold text-apple-text">
                  <span>Codeforces Rating Sync</span>
                  {cf && <span className="font-mono text-apple-blue">{cf.rating || 'Unrated'}</span>}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={cfInput}
                    onChange={(e) => setCfInput(e.target.value)}
                    placeholder="Codeforces handle (e.g. tourist)"
                    className="min-w-0 flex-1 rounded-xl border border-black/10 bg-white px-3 py-1.5 text-xs outline-none focus:border-apple-blue"
                  />
                  <button
                    type="button"
                    onClick={() => void handleConnectCodeforces()}
                    disabled={cfLoading}
                    className="rounded-xl bg-apple-text px-3 py-1.5 text-xs font-semibold text-white"
                  >
                    {cfLoading ? '...' : 'Sync CF'}
                  </button>
                </div>
                {cfError && <p className="text-[11px] text-[#d70015]">{cfError}</p>}
                {cf && (
                  <div className="flex items-center justify-between rounded-xl bg-white px-3 py-2 text-[11px]">
                    <span className="font-semibold capitalize text-apple-text">
                      @{cf.username} · {cf.rank}
                    </span>
                    <span className="font-mono font-bold text-apple-blue">
                      Max {cf.maxRating} · {cf.recentAccepted} recent AC
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {(gh || lc || cf) && (
          <button
            type="button"
            onClick={handleSyncExternalProofToResume}
            className="btn btn-ghost w-full !py-2 text-xs"
          >
            <Rocket className="h-3.5 w-3.5" /> Sync External Proof to Active Resume
          </button>
        )}
      </div>
    </section>
  );
}
