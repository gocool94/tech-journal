import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  ExternalLink,
  GitBranch,
  GitCommitHorizontal,
  Medal,
  RefreshCw,
  Rocket,
  Trophy,
  Zap,
} from 'lucide-react';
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
  fetchGitHubCommitActivity,
  loadLearningSportState,
  saveLearningSportState,
  type LearningSportState,
} from '../data/learningSport';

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
  const p = useProgress();
  const { topics } = useCourses();
  const days = streak(p.days);
  const solvedSet = useMemo(() => new Set(p.solved), [p.solved]);

  const [sportState, setSportState] = useState<LearningSportState>(() => loadLearningSportState(userId));
  const [ghInput, setGhInput] = useState(sportState.githubHandle || '');
  const [ghLoading, setGhLoading] = useState(false);
  const [ghError, setGhError] = useState<string | null>(null);
  const [ghSyncToast, setGhSyncToast] = useState<string | null>(null);

  useEffect(() => {
    const refresh = () => {
      const latest = loadLearningSportState(userId);
      setSportState(latest);
      if (latest.githubHandle) setGhInput(latest.githubHandle);
    };
    window.addEventListener('tj:workspace-synced', refresh);
    return () => window.removeEventListener('tj:workspace-synced', refresh);
  }, [userId]);

  const commitSport = (next: LearningSportState) => {
    setSportState(next);
    saveLearningSportState(next, userId);
  };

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

  const handleSyncGitHubToResume = () => {
    const gh = sportState.cachedGitHub;
    if (!gh) return;
    const ws = loadResumesWorkspace(userId);
    const updatedResumes = ws.resumes.map((r) =>
      r.id === ws.activeResumeId
        ? {
            ...r,
            basics: {
              ...r.basics,
              github: `github.com/${gh.username}`,
            },
            updatedAt: new Date().toISOString(),
          }
        : r,
    );
    saveResumesWorkspace({ ...ws, resumes: updatedResumes }, userId);
    setGhSyncToast(`Added github.com/${gh.username} to your active resume!`);
    window.setTimeout(() => setGhSyncToast(null), 2600);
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

  // 14-day unified strip (Study + GitHub Commits)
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

  return (
    <section className="grid gap-5 xl:grid-cols-12">
      {/* COLUMN 1: LEARNING SPORT SCOREBOARD & DOMAIN RADAR (4 cols) */}
      <div className="flex flex-col justify-between gap-5 rounded-[2rem] border border-black/[0.08] bg-white p-6 shadow-sm xl:col-span-4">
        <div>
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-black/[0.06] pb-4">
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
                    {stats.streakMultiplier}x Streak Bonus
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
          <div className="mt-4 rounded-2xl bg-[#f8fafc] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-apple-text">
                <Medal className="h-3.5 w-3.5 text-[#ff9500]" />
                Weekly Match Target ({stats.weeklyScoreXp}/{sportState.weeklyTargetXp} XP)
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
            <p className="mt-1.5 text-[11px] text-apple-gray">
              {stats.weeklyGoalPct >= 100
                ? 'Weekly League Goal cleared! Keep climbing for Bonus Division XP.'
                : `${stats.recentStudyDays} active study day(s) & ${gh?.commits7d ?? 0} GitHub commit(s) this week.`}
            </p>
          </div>

          {/* 5 Skill Domain Mastery Gauges */}
          <div className="mt-4 space-y-2.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-apple-gray">
              Skill Scorecard (Click any bar to train)
            </p>
            {stats.domainBars.map((bar) => (
              <Link
                key={bar.id}
                to={bar.to}
                className="block rounded-xl border border-black/[0.05] bg-apple-bg/35 px-3 py-2.5 transition hover:border-apple-blue/40 hover:bg-[#f0f7ff]"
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
        </div>
      </div>

      {/* COLUMN 2: SMART "WHAT TO DO NEXT" PLAYBOOK QUEUE (4 cols) */}
      <div className="flex flex-col justify-between gap-4 rounded-[2rem] border border-black/[0.08] bg-white p-6 shadow-sm xl:col-span-4">
        <div>
          <div className="flex items-center justify-between border-b border-black/[0.06] pb-4">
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
              Up to +{recommendedPlays.reduce((s, x) => s + x.xpReward, 0)} XP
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

        <div className="grid grid-cols-3 gap-2 border-t border-black/[0.06] pt-4 text-center text-[11px] font-semibold">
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
            PDF Resume
          </button>
          <Link to="/portfolio" className="rounded-xl bg-apple-bg py-2 text-apple-text hover:bg-[#e5e5ea]">
            Portfolio
          </Link>
        </div>
      </div>

      {/* COLUMN 3: LIVE GITHUB COMMITS & SHIPPING PROOF (4 cols) */}
      <div className="flex flex-col justify-between gap-4 rounded-[2rem] border border-black/[0.08] bg-white p-6 shadow-sm xl:col-span-4">
        <div className="space-y-4">
          <div className="flex items-start justify-between gap-3 border-b border-black/[0.06] pb-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#141724] text-white">
                <GitBranch className="h-5 w-5 text-[#7ee787]" />
              </div>
              <div>
                <span className="text-[10.5px] font-bold uppercase tracking-wider text-[#248a3d]">
                  Live GitHub Proof
                </span>
                <h3 className="text-lg font-semibold text-apple-text">Commits &amp; Shipping Pulse</h3>
              </div>
            </div>
            {gh && (
              <button
                type="button"
                onClick={() => void handleConnectGitHub(gh.username)}
                disabled={ghLoading}
                className="rounded-full bg-apple-bg p-2 text-apple-text hover:bg-[#e5e5ea] disabled:opacity-50"
                title="Refresh public commits"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${ghLoading ? 'animate-spin' : ''}`} />
              </button>
            )}
          </div>

          {/* Handle Input Form */}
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
              className="btn btn-dark shrink-0 !px-4 !py-2 text-xs disabled:opacity-60"
            >
              {ghLoading ? 'Syncing...' : gh ? 'Switch' : 'Connect'}
            </button>
          </form>

          {ghError && (
            <p className="rounded-xl bg-[#fff2f2] px-3 py-2 text-[11px] font-medium text-[#d70015]">
              {ghError}
            </p>
          )}

          {ghSyncToast && (
            <p className="rounded-xl bg-[#f0fdf4] px-3 py-2 text-[11px] font-semibold text-[#166534]">
              ✓ {ghSyncToast}
            </p>
          )}

          {gh ? (
            <>
              {/* Profile Snapshot */}
              <div className="flex items-center justify-between gap-3 rounded-2xl bg-[#0e111b] p-3.5 text-white">
                <div className="flex min-w-0 items-center gap-3">
                  {gh.avatarUrl && (
                    <img
                      src={gh.avatarUrl}
                      alt={gh.username}
                      className="h-10 w-10 shrink-0 rounded-full border border-white/20"
                    />
                  )}
                  <div className="min-w-0">
                    <a
                      href={gh.profileUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 truncate text-xs font-bold text-white hover:text-[#56ccf2]"
                    >
                      @{gh.username} <ExternalLink className="h-3 w-3" />
                    </a>
                    <p className="text-[11px] text-white/65">
                      {gh.publicRepos} repos · {gh.followers} followers
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-mono text-sm font-bold text-[#7ee787]">{gh.commits7d} / 7d</p>
                  <p className="text-[10px] text-white/60">
                    {gh.commitStreakDays > 0 ? `${gh.commitStreakDays}d push streak` : `${gh.commits30d} / 30d`}
                  </p>
                </div>
              </div>

              {/* Combined 14-Day Dual Matrix (Study vs GitHub) */}
              <div>
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-semibold text-apple-text">14-Day Study + GitHub Matrix</span>
                  <span className="text-apple-gray">Green = Commit · Blue = Study</span>
                </div>
                <div className="mt-2 grid grid-cols-14 gap-1" style={{ gridTemplateColumns: 'repeat(14, minmax(0, 1fr))' }}>
                  {last14Days.map((d) => (
                    <div
                      key={d.key}
                      title={`${d.label}: ${d.commits} GitHub commits${d.studied ? ' · Tech Journal studied' : ''}`}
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
                        className={`h-2 rounded-[2px] ${
                          d.studied ? 'bg-apple-blue' : 'bg-apple-bg/70'
                        }`}
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Recent Commits List */}
              {gh.recentCommits.length > 0 ? (
                <div className="space-y-1.5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-apple-gray">
                    Latest Public Commits
                  </p>
                  {gh.recentCommits.slice(0, 4).map((cm, idx) => (
                    <a
                      key={`${cm.sha}-${idx}`}
                      href={cm.url}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-between gap-2 rounded-xl bg-apple-bg/45 px-3 py-2 text-xs transition hover:bg-[#f0f7ff]"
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
              ) : (
                <p className="rounded-xl bg-apple-bg/45 p-3 text-xs text-apple-gray">
                  No recent public PushEvents in the last 90 days for @{gh.username}. Private repo commits aren&apos;t exposed by GitHub&apos;s public API.
                </p>
              )}
            </>
          ) : (
            <div className="rounded-2xl border border-dashed border-black/15 bg-apple-bg/30 p-5 text-center">
              <Activity className="mx-auto h-7 w-7 text-apple-blue" />
              <p className="mt-2 text-xs font-semibold text-apple-text">
                Track Real GitHub Commits Alongside Learning
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-apple-gray">
                Enter your GitHub handle above to unify commits, push streaks, and recent repos right inside your daily dashboard &amp; resume.
              </p>
              <div className="mt-3 flex flex-wrap justify-center gap-1.5">
                <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-semibold text-apple-gray shadow-2xs">
                  Zero OAuth needed
                </span>
                <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-semibold text-apple-gray shadow-2xs">
                  1-Click Resume Sync
                </span>
              </div>
            </div>
          )}
        </div>

        {gh && (
          <button
            type="button"
            onClick={handleSyncGitHubToResume}
            className="btn btn-ghost w-full !py-2 text-xs"
          >
            <Rocket className="h-3.5 w-3.5" /> Sync @{gh.username} to Active Resume
          </button>
        )}
      </div>
    </section>
  );
}
