import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Code2,
  Compass,
  FileText,
  Flame,
  GraduationCap,
  Pause,
  Play,
  RotateCcw,
  Timer,
  TrendingUp,
  Trophy,
  Zap,
} from 'lucide-react';
import { streak, useProgress } from '../lib/progress';
import { useCourses } from '../lib/videosCsv';
import { problems } from '../data/problems';
import { loadResumesWorkspace } from '../data/resumeBuilder';

function toDateKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function getRank(xp: number) {
  if (xp >= 4500) return { level: 5, title: 'Principal Candidate', nextAt: 6500, color: '#a855f7' };
  if (xp >= 2200) return { level: 4, title: 'Staff Architect', nextAt: 4500, color: '#0071e3' };
  if (xp >= 900) return { level: 3, title: 'Systems Builder', nextAt: 2200, color: '#008c7a' };
  if (xp >= 250) return { level: 2, title: 'Core Problem Solver', nextAt: 900, color: '#d97706' };
  return { level: 1, title: 'Launchpad Explorer', nextAt: 250, color: '#6366f1' };
}

export default function LearningMomentumHub({
  userId,
  onOpenResumeBuilder,
}: {
  userId?: string | null;
  onOpenResumeBuilder: () => void;
}) {
  const p = useProgress();
  const { topics } = useCourses();
  const days = streak(p.days);
  const activeDaySet = useMemo(() => new Set(p.days), [p.days]);

  // Interactive Focus Sprint Timer
  const [presetMinutes, setPresetMinutes] = useState<25 | 15 | 5>(25);
  const [secondsLeft, setSecondsLeft] = useState<number>(25 * 60);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running]);

  const selectTimerPreset = (mins: 25 | 15 | 5) => {
    setRunning(false);
    setPresetMinutes(mins);
    setSecondsLeft(mins * 60);
  };

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');
  const timerPct = Math.round(((presetMinutes * 60 - secondsLeft) / (presetMinutes * 60)) * 100);

  // XP & Rank calculation
  const xp =
    p.lessons.length * 25 +
    p.solved.length * 40 +
    p.roadmapNodes.length * 15 +
    p.days.length * 20;
  const rank = getRank(xp);
  const rankPct = Math.min(100, Math.round((xp / rank.nextAt) * 100));

  // Build 12-week (84 days) activity grid aligned by week columns
  const weeks = useMemo(() => {
    const today = new Date();
    const cells: Array<{ key: string; label: string; active: boolean; isToday: boolean }> = [];
    for (let i = 83; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const key = toDateKey(d);
      cells.push({
        key,
        label: d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
        active: activeDaySet.has(key),
        isToday: i === 0,
      });
    }
    const cols: typeof cells[] = [];
    for (let w = 0; w < 12; w++) {
      cols.push(cells.slice(w * 7, w * 7 + 7));
    }
    return cols;
  }, [activeDaySet]);

  const todayKey = toDateKey(new Date());
  const activeToday = activeDaySet.has(todayKey);
  const hasResumeCustomized = useMemo(() => {
    const ws = loadResumesWorkspace(userId);
    return ws.resumes.some((r) => r.basics.fullName.trim().length > 0);
  }, [userId]);

  const totalLessons = topics.reduce((sum, t) => sum + t.lessons.length, 0);
  const dsaPct = Math.min(100, Math.round((p.solved.length / Math.max(1, problems.length)) * 100));
  const lessonPct = Math.min(100, Math.round((p.lessons.length / Math.max(1, totalLessons)) * 100));

  return (
    <section className="grid gap-6 lg:grid-cols-12">
      {/* LEFT (7 cols): 12-Week Study Heatmap + Engineering Rank */}
      <div className="rounded-[2rem] border border-black/[0.07] bg-white p-6 shadow-sm sm:p-7 lg:col-span-7">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-black/[0.06] pb-4">
          <div className="flex items-center gap-3">
            <div
              className="flex h-11 w-11 items-center justify-center rounded-2xl text-white shadow-sm"
              style={{ backgroundColor: rank.color }}
            >
              <Trophy className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-apple-bg px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-apple-text">
                  Level {rank.level}
                </span>
                <span className="text-xs font-bold text-apple-blue">{xp.toLocaleString()} XP</span>
              </div>
              <h3 className="mt-0.5 text-lg font-semibold text-apple-text">{rank.title}</h3>
            </div>
          </div>

          <div className="text-right text-xs">
            <span className="inline-flex items-center gap-1 rounded-full bg-[#fff4e0] px-3 py-1 font-bold text-[#b45309]">
              <Flame className="h-3.5 w-3.5 text-[#ff9500]" />
              {days > 0 ? `${days}-Day Streak Active` : 'Start a 1-Day Streak Today'}
            </span>
          </div>
        </div>

        {/* XP Rank Progress */}
        <div className="mt-4">
          <div className="flex justify-between text-[11px] font-semibold text-apple-gray">
            <span>Progress to next engineering tier</span>
            <span>
              {xp.toLocaleString()} / {rank.nextAt.toLocaleString()} XP
            </span>
          </div>
          <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-apple-bg">
            <div
              className="h-full rounded-full transition-all duration-700"
              style={{ width: `${rankPct}%`, backgroundColor: rank.color }}
            />
          </div>
        </div>

        {/* 12-Week Study Consistency Heatmap */}
        <div className="mt-6">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-apple-text">12-Week Study Momentum ({p.days.length} active days)</span>
            <span className="flex items-center gap-1.5 text-[11px] text-apple-gray">
              <span className="inline-block h-2.5 w-2.5 rounded-sm bg-apple-bg" /> Idle
              <span className="ml-1 inline-block h-2.5 w-2.5 rounded-sm bg-[#248a3d]" /> Active Day
            </span>
          </div>

          <div className="mt-3 overflow-x-auto pb-1">
            <div className="inline-grid grid-cols-12 gap-1.5">
              {weeks.map((col, wIdx) => (
                <div key={wIdx} className="grid grid-rows-7 gap-1.5">
                  {col.map((cell) => (
                    <div
                      key={cell.key}
                      title={`${cell.label}${cell.active ? ' — Study logged!' : ' — No activity'}`}
                      className={`h-3.5 w-3.5 rounded-[4px] transition ${
                        cell.active
                          ? 'bg-[#248a3d] shadow-[0_0_8px_rgba(36,138,61,0.35)]'
                          : cell.isToday
                            ? 'border border-apple-blue bg-[#e8f1fd]'
                            : 'bg-apple-bg hover:bg-[#e5e5ea]'
                      }`}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Readiness Diagnostic Bars */}
        <div className="mt-6 grid gap-3 border-t border-black/[0.06] pt-4 sm:grid-cols-2">
          <Link to="/learn" className="rounded-2xl bg-apple-bg/55 p-3.5 transition hover:bg-[#f0f7ff]">
            <div className="flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1.5 font-semibold text-apple-text">
                <GraduationCap className="h-3.5 w-3.5 text-apple-blue" /> Course Completion
              </span>
              <span className="font-mono font-bold text-apple-blue">{lessonPct}%</span>
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white">
              <div className="h-full rounded-full bg-apple-blue" style={{ width: `${Math.max(4, lessonPct)}%` }} />
            </div>
          </Link>

          <Link to="/practice" className="rounded-2xl bg-apple-bg/55 p-3.5 transition hover:bg-[#f0f7ff]">
            <div className="flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1.5 font-semibold text-apple-text">
                <Code2 className="h-3.5 w-3.5 text-[#008c7a]" /> Problem Mastery ({p.solved.length})
              </span>
              <span className="font-mono font-bold text-[#008c7a]">{dsaPct}%</span>
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white">
              <div className="h-full rounded-full bg-[#008c7a]" style={{ width: `${Math.max(4, dsaPct)}%` }} />
            </div>
          </Link>
        </div>
      </div>

      {/* RIGHT (5 cols): Deep Work Focus Timer + Interactive Daily Quests */}
      <div className="flex flex-col justify-between gap-5 rounded-[2rem] border border-black/[0.07] bg-white p-6 shadow-sm sm:p-7 lg:col-span-5">
        {/* Focus Sprint Timer */}
        <div className="rounded-3xl bg-gradient-to-br from-[#0b0d14] to-[#171d2e] p-5 text-white">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#56ccf2]">
              <Timer className="h-3.5 w-3.5" /> Deep Study Sprint
            </span>
            <div className="flex gap-1">
              {([25, 15, 5] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => selectTimerPreset(m)}
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold transition ${
                    presetMinutes === m ? 'bg-apple-blue text-white' : 'bg-white/10 text-white/70 hover:text-white'
                  }`}
                >
                  {m}m
                </button>
              ))}
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between">
            <div className="font-mono text-4xl font-bold tracking-tight">
              {mm}:{ss}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setRunning((r) => !r)}
                className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-bold text-[#0b0d14] transition hover:bg-[#56ccf2]"
              >
                {running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                {running ? 'Pause' : 'Focus'}
              </button>
              <button
                type="button"
                onClick={() => selectTimerPreset(presetMinutes)}
                aria-label="Reset timer"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white/80 hover:bg-white/20"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="mt-3 h-1 overflow-hidden rounded-full bg-white/15">
            <div className="h-full rounded-full bg-[#30d158] transition-all duration-300" style={{ width: `${timerPct}%` }} />
          </div>
        </div>

        {/* Today's Action Quests */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-apple-blue">
              <Zap className="h-3.5 w-3.5" /> Daily Quests &amp; Career Actions
            </span>
            <span className="text-[11px] font-semibold text-apple-gray">Tap to launch</span>
          </div>

          <Link
            to="/practice"
            className="flex items-center justify-between rounded-2xl border border-black/[0.07] bg-apple-bg/40 px-4 py-3 text-xs transition hover:border-apple-blue hover:bg-[#f0f7ff]"
          >
            <span className="flex items-center gap-2 font-semibold text-apple-text">
              {activeToday ? (
                <CheckCircle2 className="h-4 w-4 text-[#248a3d]" />
              ) : (
                <TrendingUp className="h-4 w-4 text-[#ff9500]" />
              )}
              Complete 1 coding or SQL problem today
            </span>
            <ArrowRight className="h-3.5 w-3.5 text-apple-gray" />
          </Link>

          <button
            type="button"
            onClick={onOpenResumeBuilder}
            className="flex w-full items-center justify-between rounded-2xl border border-apple-blue/25 bg-[#f0f7ff] px-4 py-3 text-left text-xs transition hover:border-apple-blue hover:bg-[#e3f0ff]"
          >
            <span className="flex items-center gap-2 font-semibold text-apple-text">
              {hasResumeCustomized ? (
                <CheckCircle2 className="h-4 w-4 text-[#248a3d]" />
              ) : (
                <FileText className="h-4 w-4 text-apple-blue" />
              )}
              Build &amp; download ATS-ready PDF Resume
            </span>
            <span className="rounded-full bg-apple-blue px-2.5 py-0.5 text-[10px] font-bold text-white">
              Open Studio
            </span>
          </button>

          <div className="grid grid-cols-2 gap-2 pt-1">
            <Link
              to="/roadmap"
              className="flex items-center justify-center gap-1.5 rounded-2xl bg-apple-bg/70 py-2.5 text-xs font-semibold text-apple-text hover:bg-apple-bg"
            >
              <Compass className="h-3.5 w-3.5 text-[#7c3aed]" /> Roadmap
            </Link>
            <Link
              to="/certifications"
              className="flex items-center justify-center gap-1.5 rounded-2xl bg-apple-bg/70 py-2.5 text-xs font-semibold text-apple-text hover:bg-apple-bg"
            >
              <Award className="h-3.5 w-3.5 text-[#d97706]" /> Mock Exams
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
