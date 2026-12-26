import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Flame,
  MessageSquare,
  Mic,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Star,
  Target,
  Trash2,
} from 'lucide-react';
import {
  INTERVIEW_COMPANIES,
  ROUND_TYPES,
  buildCountdownPrepPlan,
  buildInterviewCalendarIcs,
  buildResumeInterviewKit,
  computeInterviewConfidenceScore,
  loadInterviewPrepState,
  saveInterviewPrepState,
  suggestDefaultInterviewDate,
  type InterviewPrepState,
  type InterviewRoundType,
  type MockInterviewSessionRecord,
  type ScheduledInterview,
} from '../data/interviewSchedule';
import { loadResumesWorkspace, type ResumeData } from '../data/resumeBuilder';
import type { CompanyId } from '../data/companyPrep';
import LiveMockInterview from './LiveMockInterview';

function dispatchScheduleEvent() {
  window.dispatchEvent(new Event('tj:interview-schedule-updated'));
}

function downloadScheduleIcs(sched: ScheduledInterview) {
  const ics = buildInterviewCalendarIcs(sched);
  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${sched.companyName.replace(/\s+/g, '_')}_Interview_${sched.interviewDate}.ics`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export default function InterviewConfidenceHub({
  userId,
  resumeOverride,
  variant = 'studio',
  onOpenFullConfidenceKit,
}: {
  userId?: string | null;
  resumeOverride?: ResumeData;
  variant?: 'studio' | 'overview';
  onOpenFullConfidenceKit?: () => void;
}) {
  const [state, setState] = useState<InterviewPrepState>(() => loadInterviewPrepState(userId));
  const [fallbackResume, setFallbackResume] = useState<ResumeData>(() => {
    const ws = loadResumesWorkspace(userId);
    return ws.resumes.find((r) => r.id === ws.activeResumeId) ?? ws.resumes[0];
  });

  const activeResume = resumeOverride ?? fallbackResume;

  useEffect(() => {
    const refresh = () => {
      setState(loadInterviewPrepState(userId));
      if (!resumeOverride) {
        const ws = loadResumesWorkspace(userId);
        setFallbackResume(ws.resumes.find((r) => r.id === ws.activeResumeId) ?? ws.resumes[0]);
      }
    };
    window.addEventListener('tj:workspace-synced', refresh);
    window.addEventListener('tj:interview-schedule-updated', refresh);
    return () => {
      window.removeEventListener('tj:workspace-synced', refresh);
      window.removeEventListener('tj:interview-schedule-updated', refresh);
    };
  }, [userId, resumeOverride]);

  const commitState = (next: InterviewPrepState) => {
    setState(next);
    saveInterviewPrepState(next, userId);
    dispatchScheduleEvent();
  };

  // Inline scheduler form state
  const [editingSchedule, setEditingSchedule] = useState(!state.nextInterview && variant === 'studio');
  const [overviewMockOpen, setOverviewMockOpen] = useState(false);
  const [companyId, setCompanyId] = useState<CompanyId | 'custom'>(
    state.nextInterview?.companyId ?? 'google',
  );
  const [customCompanyName, setCustomCompanyName] = useState(
    state.nextInterview?.companyId === 'custom' ? state.nextInterview.companyName : '',
  );
  const [roleTitle, setRoleTitle] = useState(
    state.nextInterview?.roleTitle ?? (activeResume.basics.headline || 'Software Engineer'),
  );
  const [interviewDate, setInterviewDate] = useState(
    state.nextInterview?.interviewDate ?? suggestDefaultInterviewDate(10),
  );
  const [roundType, setRoundType] = useState<InterviewRoundType>(
    state.nextInterview?.roundType ?? ROUND_TYPES[0],
  );
  const [notes, setNotes] = useState(state.nextInterview?.notes ?? '');
  const [savedFlash, setSavedFlash] = useState(false);

  // 60-second Pitch Timer
  const [pitchSecs, setPitchSecs] = useState(60);
  const [pitchRunning, setPitchRunning] = useState(false);
  const [expandedQ, setExpandedQ] = useState<string | null>(null);

  useEffect(() => {
    if (!pitchRunning) return;
    const id = window.setInterval(() => {
      setPitchSecs((prev) => {
        if (prev <= 1) {
          setPitchRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [pitchRunning]);

  const kit = useMemo(() => buildResumeInterviewKit(activeResume), [activeResume]);
  const plan = useMemo(
    () => buildCountdownPrepPlan(state.nextInterview, activeResume),
    [state.nextInterview, activeResume],
  );
  const confidence = useMemo(
    () =>
      computeInterviewConfidenceScore(
        activeResume,
        state,
        kit.questions.length,
        plan.tasks.length,
      ),
    [activeResume, state, kit.questions.length, plan.tasks.length],
  );

  useEffect(() => {
    if (kit.questions.length > 0 && !expandedQ) {
      setExpandedQ(kit.questions[0].id);
    }
  }, [kit.questions, expandedQ]);

  const handleSaveInterview = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const companyEntry = INTERVIEW_COMPANIES.find((c) => c.id === companyId);
    const resolvedName =
      companyId === 'custom'
        ? customCompanyName.trim() || 'Target Company'
        : companyEntry?.label || 'Google';

    const nextInterview: ScheduledInterview = {
      companyId,
      companyName: resolvedName,
      roleTitle: roleTitle.trim() || 'Software Engineer',
      interviewDate: interviewDate || suggestDefaultInterviewDate(10),
      roundType,
      notes: notes.trim(),
      pitchRehearsed: state.nextInterview?.pitchRehearsed ?? false,
      updatedAt: new Date().toISOString(),
    };

    commitState({ ...state, nextInterview });
    setEditingSchedule(false);
    setSavedFlash(true);
    window.setTimeout(() => setSavedFlash(false), 2400);
  };

  const toggleTaskDone = (taskId: string) => {
    const exists = state.completedTaskIds.includes(taskId);
    const nextIds = exists
      ? state.completedTaskIds.filter((x) => x !== taskId)
      : [...state.completedTaskIds, taskId];
    commitState({ ...state, completedTaskIds: nextIds });
  };

  const setQuestionRating = (qId: string, rating: number) => {
    commitState({
      ...state,
      confidenceRatings: { ...state.confidenceRatings, [qId]: rating },
    });
  };

  const setQuestionNote = (qId: string, txt: string) => {
    commitState({
      ...state,
      practiceNotes: { ...state.practiceNotes, [qId]: txt },
    });
  };

  const handleSaveMockSession = (record: MockInterviewSessionRecord) => {
    commitState({
      ...state,
      mockSessions: [record, ...(state.mockSessions ?? [])].slice(0, 12),
    });
  };

  const togglePitchRehearsed = () => {
    const current = state.nextInterview;
    if (!current) {
      // Auto-create a tentative schedule if none set yet so pitch checkmark persists cleanly
      const companyEntry = INTERVIEW_COMPANIES.find((c) => c.id === companyId);
      commitState({
        ...state,
        nextInterview: {
          companyId,
          companyName: companyId === 'custom' ? customCompanyName.trim() || 'Target Company' : companyEntry?.label || 'Google',
          roleTitle: roleTitle.trim() || activeResume.basics.headline || 'Software Engineer',
          interviewDate: interviewDate || suggestDefaultInterviewDate(10),
          roundType,
          notes: '',
          pitchRehearsed: true,
          updatedAt: new Date().toISOString(),
        },
      });
      return;
    }
    commitState({
      ...state,
      nextInterview: { ...current, pitchRehearsed: !current.pitchRehearsed },
    });
  };

  /* ========================================================================
   * OVERVIEW COMPACT BANNER VARIANT (Inside My Learning Overview)
   * ======================================================================== */
  if (variant === 'overview') {
    const nextIv = state.nextInterview;
    const daysText =
      plan.daysLeft === null
        ? null
        : plan.daysLeft === 0
          ? 'TODAY'
          : plan.daysLeft === 1
            ? 'Tomorrow'
            : plan.daysLeft < 0
              ? `${Math.abs(plan.daysLeft)}d ago`
              : `${plan.daysLeft}d left`;

    return (
      <section className="rounded-[2rem] border border-black/[0.08] bg-white p-6 shadow-sm sm:p-7">
        <div className="flex flex-col justify-between gap-4 border-b border-black/[0.06] pb-4 md:flex-row md:items-center">
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#059669] to-apple-blue text-white shadow-sm">
              <Calendar className="h-5 w-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-[#e8f5e9] px-2.5 py-0.5 text-[10.5px] font-bold uppercase tracking-wider text-[#248a3d]">
                  Interview Readiness · {confidence.score}%
                </span>
                {nextIv && daysText && (
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-bold ${
                      (plan.daysLeft ?? 10) <= 3
                        ? 'bg-[#ffe8ed] text-[#d91b42]'
                        : 'bg-[#e8f1fd] text-apple-blue'
                    }`}
                  >
                    <Flame className="mr-1 inline h-3 w-3" />
                    {daysText} · {nextIv.interviewDate}
                  </span>
                )}
              </div>
              <h3 className="mt-1 text-lg font-semibold text-apple-text">
                {nextIv
                  ? `Preparing for ${nextIv.companyName} — ${nextIv.roundType}`
                  : 'Schedule Your Next Interview Date & Build Confidence'}
              </h3>
              <p className="text-xs text-apple-gray">
                {nextIv ? plan.phaseSummary : confidence.hint}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setOverviewMockOpen((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition ${
                overviewMockOpen
                  ? 'bg-[#6d28d9] text-white'
                  : 'border border-[#6d28d9]/30 bg-[#f3e8ff] text-[#6d28d9] hover:bg-[#e9d5ff]'
              }`}
            >
              <MessageSquare className="h-3.5 w-3.5" />
              {overviewMockOpen ? 'Hide Mock Room' : 'Start Mock Interview'}
            </button>
            <button
              type="button"
              onClick={() => setEditingSchedule((v) => !v)}
              className="rounded-full border border-black/10 bg-apple-bg/70 px-4 py-2 text-xs font-semibold text-apple-text hover:bg-apple-bg"
            >
              {nextIv ? (editingSchedule ? 'Close Date Editor' : 'Change Interview Date') : 'Pick Interview Date'}
            </button>
            {nextIv && (
              <button
                type="button"
                onClick={() => downloadScheduleIcs(nextIv)}
                className="inline-flex items-center gap-1 rounded-full bg-[#e8f5e9] px-3.5 py-2 text-xs font-semibold text-[#248a3d] hover:bg-[#d8f0db]"
              >
                <Calendar className="h-3.5 w-3.5" /> Add .ics
              </button>
            )}
            {onOpenFullConfidenceKit && (
              <button
                type="button"
                onClick={onOpenFullConfidenceKit}
                className="btn btn-primary !py-2 text-xs"
              >
                Resume Confidence Kit <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Optional Quick Date Selector Form inside Overview */}
        {editingSchedule && (
          <form
            onSubmit={handleSaveInterview}
            className="mt-4 grid gap-3 rounded-2xl border border-apple-blue/20 bg-[#f0f7ff]/70 p-4 sm:grid-cols-2 lg:grid-cols-4"
          >
            <div>
              <label className="text-[11px] font-semibold text-apple-gray">Target Company</label>
              <select
                value={companyId}
                onChange={(e) => setCompanyId(e.target.value as CompanyId | 'custom')}
                className="mt-1 w-full rounded-xl border border-black/10 bg-white px-3 py-2 text-xs font-medium text-apple-text outline-none focus:border-apple-blue"
              >
                {INTERVIEW_COMPANIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
            {companyId === 'custom' && (
              <div>
                <label className="text-[11px] font-semibold text-apple-gray">Company Name</label>
                <input
                  type="text"
                  value={customCompanyName}
                  onChange={(e) => setCustomCompanyName(e.target.value)}
                  placeholder="e.g. Atlassian / Razorpay"
                  className="mt-1 w-full rounded-xl border border-black/10 bg-white px-3 py-2 text-xs outline-none focus:border-apple-blue"
                />
              </div>
            )}
            <div>
              <label className="text-[11px] font-semibold text-apple-gray">Next Interview Date</label>
              <input
                type="date"
                value={interviewDate}
                onChange={(e) => setInterviewDate(e.target.value)}
                className="mt-1 w-full rounded-xl border border-black/10 bg-white px-3 py-2 text-xs font-semibold text-apple-text outline-none focus:border-apple-blue"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-apple-gray">Round Focus</label>
              <select
                value={roundType}
                onChange={(e) => setRoundType(e.target.value as InterviewRoundType)}
                className="mt-1 w-full rounded-xl border border-black/10 bg-white px-3 py-2 text-xs font-medium text-apple-text outline-none focus:border-apple-blue"
              >
                {ROUND_TYPES.map((rt) => (
                  <option key={rt} value={rt}>
                    {rt}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-end gap-2">
              <button type="submit" className="btn btn-primary w-full !py-2 text-xs">
                Save &amp; Keep Preparing
              </button>
            </div>
          </form>
        )}

        {/* Active Prep Checklist Strip */}
        {nextIv && plan.tasks.length > 0 && (
          <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {plan.tasks.slice(0, 3).map((task) => {
              const done = state.completedTaskIds.includes(task.id);
              return (
                <div
                  key={task.id}
                  className={`flex flex-col justify-between gap-2.5 rounded-2xl border p-3.5 text-xs transition ${
                    done
                      ? 'border-[#86efac] bg-[#f0fdf4]'
                      : 'border-black/[0.07] bg-apple-bg/45'
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    <button
                      type="button"
                      onClick={() => toggleTaskDone(task.id)}
                      className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition ${
                        done
                          ? 'border-[#248a3d] bg-[#248a3d] text-white'
                          : 'border-black/25 bg-white hover:border-apple-blue'
                      }`}
                      title={done ? 'Completed' : 'Mark complete'}
                    >
                      {done && <CheckCircle2 className="h-3 w-3" />}
                    </button>
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-apple-blue">
                        {task.dayWindow} · {task.category}
                      </span>
                      <p className={`mt-0.5 font-semibold ${done ? 'line-through text-apple-gray' : 'text-apple-text'}`}>
                        {task.title}
                      </p>
                    </div>
                  </div>
                  <Link
                    to={task.actionRoute}
                    className="inline-flex items-center gap-1 self-end text-[11px] font-semibold text-apple-blue hover:underline"
                  >
                    {task.actionLabel} <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              );
            })}
          </div>
        )}

        {overviewMockOpen && (
          <div className="mt-5 border-t border-black/[0.06] pt-5">
            <LiveMockInterview
              resume={activeResume}
              companyName={state.nextInterview?.companyName || 'Top Tech'}
              pastSessions={state.mockSessions ?? []}
              onCompleteSession={handleSaveMockSession}
            />
          </div>
        )}
      </section>
    );
  }

  /* ========================================================================
   * FULL STUDIO VARIANT (Post-Resume Confidence Coach + Scheduler)
   * ======================================================================== */
  return (
    <div className="space-y-6">
      {/* 1. Confidence Readiness Meter + Next Interview Countdown Banner */}
      <div className="holo-dark-panel rounded-[2rem] border border-white/10 p-6 text-white sm:p-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#7ee787]">
              <ShieldCheck className="h-3.5 w-3.5" /> Post-Resume Interview Confidence Engine
            </span>
            <h3 className="mt-3 text-2xl font-semibold sm:text-3xl">
              Walk into your next interview 100% prepared.
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-white/75 sm:text-sm">
              Every talking point below is generated directly from <strong>{activeResume.basics.fullName || 'your resume'}</strong>. Practice your 60-second pitch, grill yourself on your own bullets, and lock your next interview date so the portal guides daily prep automatically.
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-4 rounded-3xl border border-white/15 bg-white/[0.06] px-6 py-4 backdrop-blur">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-white/60">Confidence Score</p>
              <div className="mt-1 flex items-baseline gap-1.5">
                <span className="text-4xl font-bold text-[#7ee787]">{confidence.score}</span>
                <span className="text-sm text-white/55">%</span>
              </div>
              <p className="mt-0.5 text-[11px] font-semibold text-[#56ccf2]">{confidence.label}</p>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Live Simulated Mock Interview Room */}
      <LiveMockInterview
        resume={activeResume}
        companyName={state.nextInterview?.companyName || 'Top Tech'}
        pastSessions={state.mockSessions ?? []}
        onCompleteSession={handleSaveMockSession}
      />

      {/* 3. Two-Column Core: Interview Date Scheduler + 60s Elevator Pitch Rehearsal */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Scheduler Card */}
        <div className="rounded-3xl border border-black/[0.07] bg-white p-6 shadow-sm lg:col-span-6">
          <div className="flex items-start justify-between gap-3 border-b border-black/[0.06] pb-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#e8f1fd] text-apple-blue">
                <Calendar className="h-5 w-5" />
              </div>
              <div>
                <h4 className="text-base font-semibold text-apple-text">Next Interview Countdown</h4>
                <p className="text-xs text-apple-gray">Set your date so Tech Journal paces daily preparation</p>
              </div>
            </div>
            {state.nextInterview && (
              <button
                type="button"
                onClick={() => setEditingSchedule((v) => !v)}
                className="rounded-full bg-apple-bg px-3 py-1 text-xs font-semibold text-apple-text hover:bg-[#e5e5ea]"
              >
                {editingSchedule ? 'Done' : 'Edit Date'}
              </button>
            )}
          </div>

          {!editingSchedule && state.nextInterview ? (
            <div className="mt-4 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#f0f7ff] p-4">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-apple-blue">
                    {plan.phaseLabel}
                  </span>
                  <p className="mt-0.5 text-lg font-bold text-apple-text">
                    {state.nextInterview.companyName} · {state.nextInterview.roleTitle}
                  </p>
                  <p className="text-xs text-apple-gray">
                    {state.nextInterview.roundType} · Scheduled for <strong>{state.nextInterview.interviewDate}</strong>
                  </p>
                </div>
                <div className="rounded-2xl bg-white px-4 py-2.5 text-center shadow-xs">
                  <p className="text-[10px] font-bold uppercase text-apple-gray">Countdown</p>
                  <p className="text-2xl font-bold text-apple-blue">
                    {plan.daysLeft === 0
                      ? 'Today'
                      : plan.daysLeft === 1
                        ? '1 Day'
                        : plan.daysLeft !== null && plan.daysLeft > 1
                          ? `${plan.daysLeft} Days`
                          : 'Passed'}
                  </p>
                </div>
              </div>

              <p className="text-xs leading-relaxed text-apple-gray">{plan.phaseSummary}</p>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <span className="text-[11px] text-apple-gray">
                  {state.completedTaskIds.length}/{plan.tasks.length} prep missions completed
                </span>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => state.nextInterview && downloadScheduleIcs(state.nextInterview)}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-apple-blue hover:underline"
                  >
                    <Calendar className="h-3 w-3" /> Add to Calendar (.ics)
                  </button>
                  <button
                    type="button"
                    onClick={() => commitState({ ...state, nextInterview: null })}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#d70015] hover:underline"
                  >
                    <Trash2 className="h-3 w-3" /> Clear Schedule
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSaveInterview} className="mt-4 space-y-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="text-[11px] font-semibold text-apple-gray">Target Company</label>
                  <select
                    value={companyId}
                    onChange={(e) => setCompanyId(e.target.value as CompanyId | 'custom')}
                    className="mt-1 w-full rounded-xl border border-black/10 bg-white px-3 py-2 text-xs font-medium outline-none focus:border-apple-blue"
                  >
                    {INTERVIEW_COMPANIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>

                {companyId === 'custom' ? (
                  <div>
                    <label className="text-[11px] font-semibold text-apple-gray">Company Name</label>
                    <input
                      type="text"
                      value={customCompanyName}
                      onChange={(e) => setCustomCompanyName(e.target.value)}
                      placeholder="e.g. Coinbase / Flipkart"
                      className="mt-1 w-full rounded-xl border border-black/10 px-3 py-2 text-xs outline-none focus:border-apple-blue"
                    />
                  </div>
                ) : (
                  <div>
                    <label className="text-[11px] font-semibold text-apple-gray">Target Role</label>
                    <input
                      type="text"
                      value={roleTitle}
                      onChange={(e) => setRoleTitle(e.target.value)}
                      placeholder="Software Engineer"
                      className="mt-1 w-full rounded-xl border border-black/10 px-3 py-2 text-xs outline-none focus:border-apple-blue"
                    />
                  </div>
                )}

                <div>
                  <label className="text-[11px] font-semibold text-apple-gray">Next Interview Date</label>
                  <input
                    type="date"
                    required
                    value={interviewDate}
                    onChange={(e) => setInterviewDate(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-black/10 px-3 py-2 text-xs font-semibold outline-none focus:border-apple-blue"
                  />
                  <div className="mt-1.5 flex flex-wrap gap-1">
                    {[3, 7, 14, 30].map((d) => (
                      <button
                        key={d}
                        type="button"
                        onClick={() => setInterviewDate(suggestDefaultInterviewDate(d))}
                        className="rounded-full bg-apple-bg px-2.5 py-0.5 text-[10px] font-semibold text-apple-text hover:bg-[#e5e5ea]"
                      >
                        +{d}d
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-apple-gray">Interview Round</label>
                  <select
                    value={roundType}
                    onChange={(e) => setRoundType(e.target.value as InterviewRoundType)}
                    className="mt-1 w-full rounded-xl border border-black/10 bg-white px-3 py-2 text-xs font-medium outline-none focus:border-apple-blue"
                  >
                    {ROUND_TYPES.map((rt) => (
                      <option key={rt} value={rt}>
                        {rt}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-apple-gray">Focus Notes (Optional)</label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Recruiter mentioned Graph BFS & SQL Window questions"
                  className="mt-1 w-full rounded-xl border border-black/10 px-3 py-2 text-xs outline-none focus:border-apple-blue"
                />
              </div>

              <button type="submit" className="btn btn-primary w-full !py-2.5 text-xs">
                <Target className="h-3.5 w-3.5" /> Save Interview Date &amp; Build Daily Plan
              </button>
              {savedFlash && (
                <p className="text-center text-xs font-semibold text-[#248a3d]">
                  ✓ Interview scheduled! Countdown synced to your My Learning workspace.
                </p>
              )}
            </form>
          )}
        </div>

        {/* 60-Second Spoken Elevator Pitch Coach */}
        <div className="flex flex-col justify-between rounded-3xl border border-black/[0.07] bg-white p-6 shadow-sm lg:col-span-6">
          <div>
            <div className="flex items-start justify-between gap-3 border-b border-black/[0.06] pb-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#f3e8ff] text-[#6d28d9]">
                  <Mic className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="text-base font-semibold text-apple-text">60-Second Spoken Pitch Rehearsal</h4>
                  <p className="text-xs text-apple-gray">Generated directly from your active resume</p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 rounded-full bg-apple-bg px-3 py-1 font-mono text-xs font-bold text-apple-text">
                <Clock className="h-3.5 w-3.5 text-[#6d28d9]" />
                00:{String(pitchSecs).padStart(2, '0')}
              </div>
            </div>

            <blockquote className="mt-4 rounded-2xl border border-[#e9d5ff] bg-[#faf5ff] p-4 text-xs leading-relaxed text-[#3b0764] sm:text-sm">
              “{kit.elevatorPitch}”
            </blockquote>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 pt-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPitchRunning((r) => !r)}
                className="btn btn-dark !px-4 !py-2 text-xs"
              >
                {pitchRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                {pitchRunning ? 'Pause' : 'Start 60s Practice'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setPitchRunning(false);
                  setPitchSecs(60);
                }}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-apple-bg text-apple-text hover:bg-[#e5e5ea]"
                title="Reset 60s timer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={togglePitchRehearsed}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition ${
                state.nextInterview?.pitchRehearsed
                  ? 'bg-[#e8f5e9] text-[#248a3d]'
                  : 'border border-black/10 bg-white text-apple-text hover:bg-apple-bg'
              }`}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              {state.nextInterview?.pitchRehearsed ? 'Pitch Rehearsed (+15%)' : 'Mark Rehearsed'}
            </button>
          </div>
        </div>
      </div>

      {/* 3. Adaptive Countdown Prep Tasks (Shown when interview scheduled) */}
      {state.nextInterview && plan.tasks.length > 0 && (
        <div className="rounded-3xl border border-black/[0.07] bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/[0.06] pb-3">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-apple-blue">
                Your Scheduled Countdown Missions
              </span>
              <h4 className="text-lg font-semibold text-apple-text">
                {state.nextInterview.companyName} Prep Roadmap ({state.completedTaskIds.length}/{plan.tasks.length} Done)
              </h4>
            </div>
          </div>

          <div className="mt-4 space-y-2.5">
            {plan.tasks.map((task) => {
              const done = state.completedTaskIds.includes(task.id);
              return (
                <div
                  key={task.id}
                  className={`flex flex-col justify-between gap-3 rounded-2xl border p-4 sm:flex-row sm:items-center ${
                    done ? 'border-[#86efac] bg-[#f0fdf4]' : 'border-black/[0.07] bg-apple-bg/35'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <button
                      type="button"
                      onClick={() => toggleTaskDone(task.id)}
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition ${
                        done
                          ? 'border-[#248a3d] bg-[#248a3d] text-white'
                          : 'border-black/25 bg-white hover:border-apple-blue'
                      }`}
                    >
                      {done && <CheckCircle2 className="h-3.5 w-3.5" />}
                    </button>
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-[10.5px] font-bold uppercase tracking-wider">
                        <span className="text-apple-blue">{task.dayWindow}</span>
                        <span className="rounded-full bg-white px-2 py-0.5 text-apple-gray shadow-2xs">
                          {task.category}
                        </span>
                      </div>
                      <p className={`mt-0.5 text-sm font-semibold ${done ? 'line-through text-apple-gray' : 'text-apple-text'}`}>
                        {task.title}
                      </p>
                      <p className="mt-0.5 text-xs text-apple-gray">{task.description}</p>
                    </div>
                  </div>
                  <Link
                    to={task.actionRoute}
                    className="btn btn-dark shrink-0 !px-4 !py-2 text-xs"
                  >
                    {task.actionLabel} <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 4. Resume-Grounded Mock Q&A Confidence Drill */}
      <div className="rounded-3xl border border-black/[0.07] bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/[0.06] pb-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-apple-blue">
              <Sparkles className="h-3.5 w-3.5" /> Custom Questions From Your Resume ({kit.questions.length})
            </span>
            <h4 className="mt-1 text-lg font-semibold text-apple-text">
              Practice &amp; Rate Confidence on What Interviewers Will Ask You
            </h4>
          </div>
        </div>

        <div className="mt-4 space-y-3">
          {kit.questions.map((q) => {
            const rating = state.confidenceRatings[q.id] ?? 0;
            const isOpen = expandedQ === q.id;
            return (
              <div key={q.id} className="overflow-hidden rounded-2xl border border-black/[0.08] bg-apple-bg/30">
                <button
                  type="button"
                  onClick={() => setExpandedQ(isOpen ? null : q.id)}
                  className="flex w-full items-start justify-between gap-3 p-4 text-left hover:bg-apple-bg/50"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-[#e8f1fd] px-2.5 py-0.5 text-[10px] font-bold text-apple-blue">
                        {q.category}
                      </span>
                      <span className="text-[11px] font-semibold text-apple-gray">{q.tag}</span>
                      {rating >= 4 && (
                        <span className="rounded-full bg-[#e8f5e9] px-2 py-0.5 text-[10px] font-bold text-[#248a3d]">
                          Confident ({rating}/5)
                        </span>
                      )}
                    </div>
                    <p className="mt-1.5 text-sm font-semibold text-apple-text">{q.question}</p>
                  </div>
                  {isOpen ? (
                    <ChevronUp className="mt-1 h-4 w-4 shrink-0 text-apple-gray" />
                  ) : (
                    <ChevronDown className="mt-1 h-4 w-4 shrink-0 text-apple-gray" />
                  )}
                </button>

                {isOpen && (
                  <div className="space-y-3 border-t border-black/[0.06] bg-white p-4">
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="rounded-xl bg-[#f8fafc] p-3 text-xs">
                        <p className="font-bold text-apple-text">Why Interviewers Ask This</p>
                        <p className="mt-1 leading-relaxed text-apple-gray">{q.whyAsked}</p>
                      </div>
                      <div className="rounded-xl bg-[#f0fdf4] p-3 text-xs">
                        <p className="font-bold text-[#166534]">How to Answer Confidently (STAR)</p>
                        <p className="mt-1 leading-relaxed text-[#14532d]">{q.starTip}</p>
                      </div>
                    </div>

                    <div>
                      <label className="text-[11px] font-semibold text-apple-gray">
                        Your Answer Bullets / Talking Points (Auto-saved)
                      </label>
                      <textarea
                        rows={2}
                        value={state.practiceNotes[q.id] ?? ''}
                        onChange={(e) => setQuestionNote(q.id, e.target.value)}
                        placeholder="Jot down your baseline metric, alternative rejected, and final result..."
                        className="mt-1 w-full rounded-xl border border-black/10 bg-apple-bg/40 p-2.5 text-xs outline-none focus:border-apple-blue focus:bg-white"
                      />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <span className="text-xs font-semibold text-apple-gray">Rate your confidence:</span>
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setQuestionRating(q.id, star)}
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold transition ${
                              rating >= star
                                ? 'bg-[#fff4e0] text-[#b45309]'
                                : 'bg-apple-bg text-apple-gray hover:text-apple-text'
                            }`}
                          >
                            <Star className={`h-3 w-3 ${rating >= star ? 'fill-[#ff9500] text-[#ff9500]' : ''}`} />
                            {star}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
