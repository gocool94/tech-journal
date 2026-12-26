import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Award,
  Camera,
  CameraOff,
  CheckCircle2,
  Clock,
  Eye,
  Flag,
  Lock,
  Maximize2,
  Play,
  RotateCcw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  UserCheck,
  XCircle,
} from 'lucide-react';
import { TRACK_DOMAINS, type TrackDomain } from '../data/learning';
import { getQuizBySlug, topicQuizzes, type TopicQuiz } from '../data/quizzes';
import { useCourses } from '../lib/videosCsv';
import { openAuthModal, useAuth } from '../lib/auth';
import { useSeo } from '../lib/seo';
import { Reveal } from '../components/motion';
import CertificateCardModal from '../components/CertificateCard';

type ExamMode = 'practice' | 'proctored';
type ExamStage = 'setup' | 'running' | 'report';

interface ViolationEntry {
  time: string;
  type: string;
  detail: string;
}

interface SavedAttempt {
  id: number;
  topic_slug: string;
  topic_title: string;
  mode: ExamMode;
  score: number;
  total: number;
  pct: number;
  passed: boolean;
  duration_sec: number;
  violations: number;
  violation_log: ViolationEntry[];
  webcam_enabled: boolean;
  integrity_status: 'practice' | 'verified_clean' | 'warnings' | 'flagged';
  created_at: string;
}

const MAX_VIOLATIONS = 3;

const diffStyle = {
  Basic: 'bg-[#e8f5e9] text-[#248a3d]',
  Intermediate: 'bg-[#e8f1fd] text-apple-blue',
  Advanced: 'bg-[#fff3e0] text-[#c93400]',
} as const;

function formatClock(totalSec: number): string {
  const s = Math.max(0, Math.floor(totalSec));
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function nowClock(): string {
  return new Date().toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

function integrityBadge(status: SavedAttempt['integrity_status']) {
  if (status === 'verified_clean') {
    return { label: 'Verified Clean Proctor', cls: 'bg-[#e8f5e9] text-[#248a3d]' };
  }
  if (status === 'warnings') {
    return { label: 'Completed With Warnings', cls: 'bg-[#fff3e0] text-[#b86e00]' };
  }
  if (status === 'flagged') {
    return { label: 'Flagged by Proctor', cls: 'bg-[#ffe8ed] text-[#d91b42]' };
  }
  return { label: 'Practice Quiz', cls: 'bg-apple-bg text-apple-gray' };
}

/* ============================================================================
   SUBVIEW 1: QUIZ & EXAM CATALOG (/quiz)
   ============================================================================ */
function QuizCatalog({ attempts }: { attempts: SavedAttempt[] }) {
  const navigate = useNavigate();
  const user = useAuth();
  const { topics } = useCourses();
  const [domain, setDomain] = useState<'All' | TrackDomain>('All');
  const [query, setQuery] = useState('');

  const domainMap = useMemo(() => {
    const m = new Map<string, TrackDomain>();
    for (const t of topics) m.set(t.slug, t.domain);
    return m;
  }, [topics]);

  const bestBySlug = useMemo(() => {
    const m = new Map<string, SavedAttempt>();
    for (const a of attempts) {
      const prev = m.get(a.topic_slug);
      if (!prev || a.pct > prev.pct || (a.pct === prev.pct && a.mode === 'proctored')) {
        m.set(a.topic_slug, a);
      }
    }
    return m;
  }, [attempts]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return topicQuizzes.filter((qz) => {
      const d = qz.domain ?? domainMap.get(qz.slug) ?? 'Backend & Career';
      if (domain !== 'All' && d !== domain) return false;
      if (!q) return true;
      return qz.examTitle.toLowerCase().includes(q) || qz.slug.toLowerCase().includes(q) || d.toLowerCase().includes(q);
    });
  }, [domain, query, domainMap]);

  const proctoredPassed = useMemo(
    () => new Set(attempts.filter((a) => a.mode === 'proctored' && a.passed).map((a) => a.topic_slug)).size,
    [attempts],
  );
  const cleanCount = useMemo(
    () => attempts.filter((a) => a.mode === 'proctored' && a.integrity_status === 'verified_clean').length,
    [attempts],
  );

  return (
    <div className="space-y-10 py-8 pb-20">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-[#141417] p-5 text-white shadow-xl sm:rounded-[2rem] sm:p-11">
        <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-apple-blue/25 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 left-1/3 h-56 w-56 rounded-full bg-[#30d158]/15 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-[#2997ff]">
              <ShieldCheck className="h-3.5 w-3.5" />
              {topicQuizzes.length} Certification &amp; Topic Exam Tracks
            </span>
            <h1 className="mt-4 text-3xl font-semibold leading-[1.08] tracking-tight sm:text-5xl">
              Certification Quizzes &amp; Proctored Exams.
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-white/75 sm:text-base">
              Test mastery on every track in untimed <strong>Practice Mode</strong>, or launch strict{' '}
              <strong>Proctored Exam Mode</strong> (Snowflake SnowPro style) with fullscreen lockdown, camera check,
              tab-switch detection, question flagging, and integrity credentials.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 sm:shrink-0">
            <div className="rounded-2xl bg-white/[0.08] p-4 text-center">
              <p className="text-2xl font-bold">{topicQuizzes.length}</p>
              <p className="text-[11px] text-white/70">Topic Exams</p>
            </div>
            <div className="rounded-2xl bg-white/[0.08] p-4 text-center">
              <p className="text-2xl font-bold text-[#30d158]">{user ? proctoredPassed : '70%'}</p>
              <p className="text-[11px] text-white/70">{user ? 'Proctored Pass' : 'Pass Threshold'}</p>
            </div>
            <div className="rounded-2xl bg-white/[0.08] p-4 text-center">
              <p className="text-2xl font-bold text-[#2997ff]">{user ? cleanCount : '15m'}</p>
              <p className="text-[11px] text-white/70">{user ? 'Verified Clean' : 'Exam Timer'}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Certifications Hub Spotlight Banner */}
      <section className="relative overflow-hidden rounded-[2rem] border border-[#29b5e8]/30 bg-gradient-to-r from-[#eef9ff] via-white to-[#f2f7ff] p-6 shadow-sm sm:p-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e1f4fd] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#0074a6]">
              <Sparkles className="h-3.5 w-3.5" /> Vendor Certification Simulators · Company-Wise Hub
            </span>
            <h2 className="mt-3 text-2xl font-semibold text-apple-text sm:text-3xl">
              Snowflake, Databricks, Microsoft, AWS, dbt &amp; Kubernetes Certifications
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-apple-gray">
              Practice weighted blueprint exams across all <strong>Snowflake SnowPro</strong> tracks (Associate, Core
              COF-C03, Architect, Data Engineer, Admin, Analyst, ML/Data Science, Gen AI &amp; Native Apps) plus
              Databricks, Microsoft Fabric (DP-600/DP-700), AWS, dbt Labs, Terraform, and CKAD.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 lg:shrink-0">
            <Link to="/certifications" className="btn btn-primary !px-6 !py-3 text-sm">
              Open Certifications Hub <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/snowflake-exam" className="btn btn-ghost !bg-white !px-5 !py-3 text-sm">
              SnowPro Core (COF-C03)
            </Link>
          </div>
        </div>
      </section>

      {/* Filter Bar */}
      <section className="flex flex-col gap-3 rounded-3xl border border-black/[0.06] bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setDomain('All')}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
              domain === 'All' ? 'bg-apple-text text-white' : 'bg-apple-bg text-apple-gray hover:text-apple-text'
            }`}
          >
            All Exams ({topicQuizzes.length})
          </button>
          {TRACK_DOMAINS.map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setDomain(d)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                domain === d ? 'bg-apple-blue text-white' : 'bg-apple-bg text-apple-gray hover:text-apple-text'
              }`}
            >
              {d}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-apple-gray" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Snowflake, Python, Rust..."
            className="w-full rounded-full border border-black/[0.08] bg-apple-bg/60 py-1.5 pl-9 pr-4 text-xs outline-none focus:border-apple-blue focus:bg-white"
          />
        </div>
      </section>

      {/* Exam Cards Grid */}
      <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((qz, i) => {
          const dom = domainMap.get(qz.slug) ?? 'Backend & Career';
          const best = bestBySlug.get(qz.slug);
          return (
            <Reveal key={qz.slug} delay={(i % 3) * 0.03} y={14}>
              <div className="flex h-full flex-col justify-between rounded-3xl border border-black/[0.07] bg-white p-6 shadow-sm transition hover:border-apple-blue/35 hover:shadow-md">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full bg-apple-bg px-2.5 py-0.5 text-[11px] font-semibold text-apple-text">
                      {dom}
                    </span>
                    {best ? (
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          best.passed ? 'bg-[#e8f5e9] text-[#248a3d]' : 'bg-[#fff3e0] text-[#b86e00]'
                        }`}
                      >
                        <Award className="h-3 w-3" /> Best: {best.pct}%
                      </span>
                    ) : (
                      <span className="text-[11px] font-medium text-apple-gray">
                        {qz.durationMinutes} min · COF / Practice
                      </span>
                    )}
                  </div>

                  <h2 className="mt-3 line-clamp-1 text-lg font-semibold text-apple-text">{qz.examTitle}</h2>
                  <p className="mt-1 text-xs text-apple-gray">
                    Pass threshold: {qz.passingScore}% ({qz.passingScore * 10}/1000 scaled) · Proctoring supported
                  </p>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-2 border-t border-black/[0.05] pt-4">
                  <button
                    type="button"
                    onClick={() => navigate(`/quiz/${qz.slug}?mode=practice`)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-2xl bg-apple-bg px-3 py-2.5 text-xs font-semibold text-apple-text transition hover:bg-[#e5e5ea]"
                  >
                    <Play className="h-3.5 w-3.5 text-apple-blue" /> Practice Quiz
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate(`/quiz/${qz.slug}?mode=proctored`)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-2xl bg-apple-text px-3 py-2.5 text-xs font-semibold text-white transition hover:bg-apple-blue"
                  >
                    <ShieldCheck className="h-3.5 w-3.5" /> Proctored Exam
                  </button>
                </div>
              </div>
            </Reveal>
          );
        })}
      </section>
    </div>
  );
}

/* ============================================================================
   SUBVIEW 2: ACTIVE EXAM & SNOWPRO-STYLE PROCTORED WORKSPACE (/quiz/:slug)
   ============================================================================ */
function ExamRunner({
  quiz,
  initialMode,
  onSavedAttempt,
}: {
  quiz: TopicQuiz;
  initialMode: ExamMode;
  onSavedAttempt: (a: SavedAttempt) => void;
}) {
  const navigate = useNavigate();
  const user = useAuth();

  const [mode, setMode] = useState<ExamMode>(initialMode);
  const [stage, setStage] = useState<ExamStage>('setup');
  const [agreed, setAgreed] = useState(false);

  // Camera state
  const [webcamEnabled, setWebcamEnabled] = useState(false);
  const [webcamError, setWebcamError] = useState<string | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const previewVideoRef = useRef<HTMLVideoElement | null>(null);
  const pipVideoRef = useRef<HTMLVideoElement | null>(null);

  // Running exam state
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [flagged, setFlagged] = useState<Record<string, boolean>>({});
  const [revealedPractice, setRevealedPractice] = useState<Record<string, boolean>>({});
  const [secondsLeft, setSecondsLeft] = useState(quiz.durationMinutes * 60);
  const [startedAt, setStartedAt] = useState<number>(0);

  // Proctoring integrity state
  const [violations, setViolations] = useState(0);
  const [violationLog, setViolationLog] = useState<ViolationEntry[]>([]);
  const [proctorBanner, setProctorBanner] = useState<string | null>(null);
  const [needsFullscreenReentry, setNeedsFullscreenReentry] = useState(false);
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [showCertModal, setShowCertModal] = useState(false);
  const [report, setReport] = useState<SavedAttempt | null>(null);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) {
        track.stop();
      }
      streamRef.current = null;
    }
    setWebcamEnabled(false);
  }, []);

  useEffect(() => {
    return () => {
      stopCamera();
      if (document.fullscreenElement) {
        void document.exitFullscreen().catch(() => {});
      }
    };
  }, [stopCamera]);

  // Attach active MediaStream to preview or PiP <video> element when rendered
  useEffect(() => {
    if (!webcamEnabled || !streamRef.current) return;
    if (stage === 'setup' && previewVideoRef.current) {
      previewVideoRef.current.srcObject = streamRef.current;
    }
    if (stage === 'running' && pipVideoRef.current) {
      pipVideoRef.current.srcObject = streamRef.current;
    }
  }, [webcamEnabled, stage]);

  const enableWebcam = async () => {
    setWebcamError(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setWebcamError('Camera API unavailable in this browser. You can still run Browser Lockdown mode.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      streamRef.current = stream;
      setWebcamEnabled(true);
      if (previewVideoRef.current) {
        previewVideoRef.current.srcObject = stream;
      }
    } catch {
      setWebcamError('Camera permission denied or no webcam found. You may proceed in Browser Lockdown mode.');
    }
  };

  const finishExam = useCallback(
    async (reasonViolations?: { count: number; log: ViolationEntry[] }) => {
      if (submitting || stage !== 'running') return;
      setSubmitting(true);

      const vCount = reasonViolations?.count ?? violations;
      const vLog = reasonViolations?.log ?? violationLog;
      const elapsedSec = Math.max(1, Math.round((Date.now() - startedAt) / 1000));

      let score = 0;
      for (const q of quiz.questions) {
        if (answers[q.id] === q.correctIndex) score += 1;
      }
      const total = quiz.questions.length;
      const pct = Math.round((score / total) * 100);
      const passed = pct >= quiz.passingScore && (mode === 'practice' || vCount < MAX_VIOLATIONS);
      const integrityStatus: SavedAttempt['integrity_status'] =
        mode === 'practice'
          ? 'practice'
          : vCount >= MAX_VIOLATIONS
            ? 'flagged'
            : vCount > 0
              ? 'warnings'
              : 'verified_clean';

      stopCamera();
      if (document.fullscreenElement) {
        await document.exitFullscreen().catch(() => {});
      }

      const fallbackAttempt: SavedAttempt = {
        id: Date.now(),
        topic_slug: quiz.slug,
        topic_title: quiz.examTitle,
        mode,
        score,
        total,
        pct,
        passed,
        duration_sec: elapsedSec,
        violations: vCount,
        violation_log: vLog,
        webcam_enabled: webcamEnabled,
        integrity_status: integrityStatus,
        created_at: new Date().toISOString(),
      };

      if (user) {
        try {
          const res = await fetch('/api/quiz', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({
              topicSlug: quiz.slug,
              topicTitle: quiz.examTitle,
              mode,
              score,
              total,
              pct,
              passed,
              durationSec: elapsedSec,
              violations: vCount,
              violationLog: vLog,
              webcamEnabled,
              integrityStatus,
            }),
          });
          if (res.ok) {
            const json = (await res.json()) as { attempt?: SavedAttempt };
            if (json.attempt) {
              setReport(json.attempt);
              onSavedAttempt(json.attempt);
              setStage('report');
              setSubmitting(false);
              return;
            }
          }
        } catch {
          // Use local summary report if offline
        }
      }

      setReport(fallbackAttempt);
      setStage('report');
      setSubmitting(false);
    },
    [
      answers,
      mode,
      onSavedAttempt,
      quiz,
      stage,
      startedAt,
      stopCamera,
      submitting,
      user,
      violationLog,
      violations,
      webcamEnabled,
    ],
  );

  const recordViolation = useCallback(
    (type: string, detail: string) => {
      if (stage !== 'running' || mode !== 'proctored') return;
      const entry: ViolationEntry = { time: nowClock(), type, detail };
      setViolationLog((prevLog) => {
        const nextLog = [...prevLog, entry];
        setViolations((prev) => {
          const next = prev + 1;
          setProctorBanner(`Proctor Alert (${next}/${MAX_VIOLATIONS}): ${detail}`);
          if (next >= MAX_VIOLATIONS) {
            void finishExam({ count: next, log: nextLog });
          }
          return next;
        });
        return nextLog;
      });
    },
    [finishExam, mode, stage],
  );

  // Countdown timer in running stage
  useEffect(() => {
    if (stage !== 'running') return;
    const id = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(id);
          void finishExam();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [stage, finishExam]);

  // Real-time Proctoring Security Listeners (fullscreen, blur, visibility, clipboard, DevTools shortcuts)
  useEffect(() => {
    if (stage !== 'running' || mode !== 'proctored') return;

    const onVisibility = () => {
      if (document.hidden) {
        recordViolation('tab_switch', 'Candidate switched away from the exam tab.');
      }
    };
    const onBlur = () => {
      recordViolation('window_blur', 'Exam window lost focus.');
    };
    const onFullscreenChange = () => {
      if (!document.fullscreenElement) {
        setNeedsFullscreenReentry(true);
        recordViolation('fullscreen_exit', 'Candidate exited required fullscreen mode.');
      } else {
        setNeedsFullscreenReentry(false);
      }
    };
    const onContext = (e: MouseEvent) => {
      e.preventDefault();
      setProctorBanner('Right-click is disabled during a Proctored Exam.');
    };
    const onClipboard = (e: ClipboardEvent) => {
      e.preventDefault();
      recordViolation('clipboard', 'Copy/paste attempted during proctored session.');
    };
    const onKeyDown = (e: KeyboardEvent) => {
      const blocked =
        e.key === 'F12' ||
        ((e.ctrlKey || e.metaKey) && e.shiftKey && ['I', 'J', 'C', 'i', 'j', 'c'].includes(e.key)) ||
        ((e.ctrlKey || e.metaKey) && ['u', 'U', 'c', 'C', 'v', 'V'].includes(e.key));
      if (blocked) {
        e.preventDefault();
        recordViolation('restricted_shortcut', `Restricted shortcut (${e.key}) pressed during exam.`);
      }
    };

    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('blur', onBlur);
    document.addEventListener('fullscreenchange', onFullscreenChange);
    document.addEventListener('contextmenu', onContext);
    document.addEventListener('copy', onClipboard);
    document.addEventListener('cut', onClipboard);
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('blur', onBlur);
      document.removeEventListener('fullscreenchange', onFullscreenChange);
      document.removeEventListener('contextmenu', onContext);
      document.removeEventListener('copy', onClipboard);
      document.removeEventListener('cut', onClipboard);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [stage, mode, recordViolation]);

  const startExam = async () => {
    setAnswers({});
    setFlagged({});
    setRevealedPractice({});
    setViolations(0);
    setViolationLog([]);
    setProctorBanner(null);
    setNeedsFullscreenReentry(false);
    setCurrentIdx(0);
    setSecondsLeft(quiz.durationMinutes * 60);
    setStartedAt(Date.now());
    setReport(null);

    if (mode === 'proctored') {
      try {
        await document.documentElement.requestFullscreen();
      } catch {
        // Browser blocked fullscreen request; exam runs in full viewport overlay with lockdown listeners
      }
    }
    setStage('running');
  };

  const reenterFullscreen = async () => {
    try {
      await document.documentElement.requestFullscreen();
      setNeedsFullscreenReentry(false);
    } catch {
      setNeedsFullscreenReentry(false);
    }
  };

  // SETUP SCREEN (Pre-Exam Check + Snowflake Style Lockdown Consent)
  if (stage === 'setup') {
    const gatedByAuth = mode === 'proctored' && !user;
    return (
      <div className="mx-auto max-w-4xl py-8 pb-20">
        <Link
          to="/quiz"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-apple-blue hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to All 33 Topic Exams
        </Link>

        <div className="mt-5 overflow-hidden rounded-[2rem] border border-black/[0.06] bg-white shadow-sm">
          <div className="border-b border-black/[0.06] bg-[#141417] p-7 text-white sm:p-9">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold text-[#2997ff]">
                  <Sparkles className="h-3.5 w-3.5" /> Tech Journal Certification Simulator
                </span>
                <h1 className="mt-3 text-2xl font-semibold sm:text-3xl">{quiz.examTitle}</h1>
                <p className="mt-1.5 text-xs text-white/70 sm:text-sm">
                  {quiz.questions.length} Questions · {quiz.durationMinutes} Minutes · Passing Score {quiz.passingScore}% ({quiz.passingScore * 10}/1000 Scaled)
                </p>
              </div>

              <div className="flex rounded-full bg-white/10 p-1">
                {(['practice', 'proctored'] as ExamMode[]).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMode(m)}
                    className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                      mode === m ? 'bg-apple-blue text-white' : 'text-white/70 hover:text-white'
                    }`}
                  >
                    {m === 'practice' ? 'Practice Quiz' : 'Proctored Exam'}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {gatedByAuth ? (
            <div className="p-8 text-center sm:p-12">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-apple-bg text-apple-blue">
                <Lock className="h-7 w-7" />
              </div>
              <h2 className="mt-4 text-2xl font-semibold">Sign in to take Proctored Exam</h2>
              <p className="mx-auto mt-2 max-w-lg text-sm text-apple-gray">
                Proctored exams verify candidate identity, log integrity status cleanly to your profile, and issue verified
                passes. Sign in free to start proctoring (or switch above to Practice Mode).
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <button type="button" onClick={() => openAuthModal('signin')} className="btn btn-primary">
                  <UserCheck className="h-4 w-4" /> Sign In for Proctored Exam
                </button>
                <button type="button" onClick={() => setMode('practice')} className="btn btn-ghost">
                  Switch to Practice Mode
                </button>
              </div>
            </div>
          ) : (
            <div className="grid gap-6 p-7 sm:grid-cols-12 sm:p-9">
              <div className="space-y-4 sm:col-span-7">
                {mode === 'proctored' ? (
                  <>
                    <h2 className="text-lg font-semibold">Live Proctoring &amp; Exam Security Rules</h2>
                    <div className="space-y-2.5 text-xs text-apple-gray sm:text-sm">
                      <div className="flex items-start gap-2.5 rounded-2xl bg-apple-bg/70 p-3.5">
                        <Maximize2 className="mt-0.5 h-4 w-4 shrink-0 text-apple-blue" />
                        <span>
                          <strong>Fullscreen Lockdown:</strong> Exam runs in forced fullscreen; exiting fullscreen logs an integrity violation.
                        </span>
                      </div>
                      <div className="flex items-start gap-2.5 rounded-2xl bg-apple-bg/70 p-3.5">
                        <Eye className="mt-0.5 h-4 w-4 shrink-0 text-apple-blue" />
                        <span>
                          <strong>Focus &amp; Tab Monitoring:</strong> Switching browser tabs, minimizing, or clicking outside the window increments the violation counter.
                        </span>
                      </div>
                      <div className="flex items-start gap-2.5 rounded-2xl bg-apple-bg/70 p-3.5">
                        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#c93400]" />
                        <span>
                          <strong>3-Violation Auto-Submit:</strong> Copy/paste, right-click, and DevTools shortcuts are blocked. Reaching 3 violations automatically flags and submits your exam.
                        </span>
                      </div>
                    </div>

                    <label className="mt-3 flex cursor-pointer items-center gap-2.5 rounded-2xl border border-black/[0.08] p-3.5 text-xs font-medium text-apple-text">
                      <input
                        type="checkbox"
                        checked={agreed}
                        onChange={(e) => setAgreed(e.target.checked)}
                        className="h-4 w-4 accent-apple-blue"
                      />
                      I agree to complete this proctored exam independently without external help or tab switching.
                    </label>
                  </>
                ) : (
                  <div className="space-y-3">
                    <h2 className="text-lg font-semibold">Practice Quiz Mode</h2>
                    <p className="text-sm leading-relaxed text-apple-gray">
                      Review all {quiz.questions.length} certification-grade questions at your own pace with instant answer
                      checking and detailed explanations after every response. No fullscreen lock or proctor penalties apply.
                    </p>
                  </div>
                )}

                <div className="pt-2">
                  <button
                    type="button"
                    disabled={mode === 'proctored' && !agreed}
                    onClick={() => void startExam()}
                    className="btn btn-primary w-full justify-center !py-3 text-sm disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                  >
                    {mode === 'proctored' ? 'Launch Proctored Exam' : 'Start Practice Quiz'}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Camera Pre-Check Panel in Proctored Mode */}
              <div className="rounded-3xl bg-apple-bg p-5 sm:col-span-5">
                {mode === 'proctored' ? (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold uppercase tracking-wider text-apple-gray">
                        Webcam Proctor Feed
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                          webcamEnabled ? 'bg-[#e8f5e9] text-[#248a3d]' : 'bg-white text-apple-gray'
                        }`}
                      >
                        {webcamEnabled ? 'CAMERA ACTIVE' : 'OPTIONAL'}
                      </span>
                    </div>

                    <div className="flex aspect-video w-full items-center justify-center overflow-hidden rounded-2xl bg-[#141417] text-white/60">
                      {webcamEnabled ? (
                        <video ref={previewVideoRef} autoPlay muted playsInline className="h-full w-full object-cover" />
                      ) : (
                        <div className="flex flex-col items-center gap-2 p-4 text-center">
                          <CameraOff className="h-7 w-7 text-white/40" />
                          <p className="text-[11px]">Enable webcam for Snowflake OnVUE-style live video check, or continue with software lockdown.</p>
                        </div>
                      )}
                    </div>

                    {webcamError && <p className="text-[11px] text-[#c93400]">{webcamError}</p>}

                    {webcamEnabled ? (
                      <button
                        type="button"
                        onClick={stopCamera}
                        className="w-full rounded-xl bg-white py-2 text-xs font-semibold text-apple-text hover:bg-[#ececf0]"
                      >
                        Disable Camera
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => void enableWebcam()}
                        className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-white py-2 text-xs font-semibold text-apple-blue shadow-sm hover:bg-[#ececf0]"
                      >
                        <Camera className="h-3.5 w-3.5" /> Enable Webcam Check
                      </button>
                    )}

                    {user && (
                      <p className="pt-1 text-[11px] text-apple-gray">
                        Candidate: <strong className="text-apple-text">{user.name}</strong> ({user.email})
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="space-y-2 text-xs text-apple-gray">
                    <p className="font-semibold text-apple-text">Topic Breakdown</p>
                    <p>Basic Questions: {quiz.questions.filter((q) => q.difficulty === 'Basic').length}</p>
                    <p>Intermediate Questions: {quiz.questions.filter((q) => q.difficulty === 'Intermediate').length}</p>
                    <p>Advanced Questions: {quiz.questions.filter((q) => q.difficulty === 'Advanced').length}</p>
                    <p className="pt-2">Ready for real exam conditions? Switch to <strong>Proctored Exam</strong> above.</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // REPORT VIEW (Post-Submission Scorecard & Explanations)
  if (stage === 'report' && report) {
    const scaledScore = report.pct * 10;
    const badge = integrityBadge(report.integrity_status);
    return (
      <div className="mx-auto max-w-5xl space-y-8 py-8 pb-20">
        <CertificateCardModal
          open={showCertModal}
          onClose={() => setShowCertModal(false)}
          candidateName={user?.name || 'Tech Journal Candidate'}
          title={quiz.examTitle}
          subtitle={`${report.mode === 'proctored' ? 'Proctored Track Assessment' : 'Practice Assessment'} · ${quiz.slug}`}
          scoreText={`${scaledScore}/1000 (${report.pct}%)`}
          integrityLabel={badge.label}
          issuedDate={new Date(report.created_at).toISOString().slice(0, 10)}
        />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link to="/quiz" className="inline-flex items-center gap-1.5 text-xs font-semibold text-apple-blue hover:underline">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Quiz Catalog
          </Link>
          <div className="flex flex-wrap items-center gap-2">
            {report.passed && (
              <button
                type="button"
                onClick={() => setShowCertModal(true)}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#248a3d] px-4 py-2 text-xs font-semibold text-white hover:opacity-90"
              >
                <Award className="h-3.5 w-3.5" /> View Printable Certificate
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setStage('setup');
                setAgreed(false);
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-apple-bg px-4 py-2 text-xs font-semibold text-apple-text hover:bg-[#e5e5ea]"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Retake Exam
            </button>
          </div>
        </div>

        {/* Score Summary Card */}
        <section
          className={`rounded-[2rem] border p-7 sm:p-10 ${
            report.passed
              ? 'border-[#248a3d]/30 bg-gradient-to-br from-[#f0fbf3] to-white'
              : 'border-[#c93400]/25 bg-gradient-to-br from-[#fff5f2] to-white'
          }`}
        >
          <div className="flex flex-wrap items-start justify-between gap-6">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`rounded-full px-3 py-1 text-xs font-bold ${
                    report.passed ? 'bg-[#248a3d] text-white' : 'bg-[#c93400] text-white'
                  }`}
                >
                  {report.passed ? 'PASSED CERTIFICATION' : 'DID NOT PASS'}
                </span>
                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${badge.cls}`}>{badge.label}</span>
              </div>
              <h1 className="mt-4 text-2xl font-semibold sm:text-4xl">{quiz.examTitle}</h1>
              <p className="mt-2 text-sm text-apple-gray">
                {user ? `Candidate: ${user.name} (${user.email}) · ` : ''}
                Completed in {formatClock(report.duration_sec)} · Violations: {report.violations}/{MAX_VIOLATIONS}
              </p>
            </div>

            <div className="rounded-3xl bg-white p-6 text-center shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-wider text-apple-gray">Scaled Score</p>
              <p className={`mt-1 text-4xl font-bold ${report.passed ? 'text-[#248a3d]' : 'text-[#c93400]'}`}>
                {scaledScore} <span className="text-lg font-medium text-apple-gray">/ 1000</span>
              </p>
              <p className="mt-1 text-xs font-semibold text-apple-text">
                {report.score} / {report.total} correct ({report.pct}%)
              </p>
            </div>
          </div>

          {report.violation_log.length > 0 && (
            <div className="mt-6 rounded-2xl border border-[#c93400]/20 bg-white p-4 text-xs">
              <p className="font-semibold text-[#c93400]">Proctor Integrity Audit Log</p>
              <ul className="mt-2 space-y-1 text-apple-gray">
                {report.violation_log.map((v, i) => (
                  <li key={i}>
                    <strong>{v.time}</strong> [{v.type}] — {v.detail}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>

        {/* Detailed Question Review */}
        <section className="space-y-4">
          <h2 className="text-xl font-semibold">Detailed Answer Review &amp; Explanations</h2>
          {quiz.questions.map((q, idx) => {
            const chosen = answers[q.id];
            const isCorrect = chosen === q.correctIndex;
            return (
              <div key={q.id} className="rounded-3xl border border-black/[0.06] bg-white p-6 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-apple-gray">Question {idx + 1}</span>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-3 py-0.5 text-xs font-semibold ${
                      isCorrect ? 'bg-[#e8f5e9] text-[#248a3d]' : 'bg-[#ffe8ed] text-[#d91b42]'
                    }`}
                  >
                    {isCorrect ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
                    {isCorrect ? 'Correct' : chosen === undefined ? 'Unanswered' : 'Incorrect'}
                  </span>
                </div>
                <p className="mt-2 font-semibold text-apple-text">{q.question}</p>
                {q.code && (
                  <pre className="mt-3 overflow-x-auto rounded-2xl bg-[#16181d] p-4 font-mono text-xs text-white">
                    {q.code}
                  </pre>
                )}
                <div className="mt-4 grid gap-2 sm:grid-cols-2">
                  {q.options.map((opt, optIdx) => {
                    const isRight = optIdx === q.correctIndex;
                    const wasPicked = chosen === optIdx;
                    return (
                      <div
                        key={optIdx}
                        className={`rounded-xl border px-3.5 py-2.5 text-xs ${
                          isRight
                            ? 'border-[#248a3d] bg-[#e8f5e9]/70 font-semibold text-[#175c28]'
                            : wasPicked
                              ? 'border-[#d91b42] bg-[#ffe8ed] text-[#a61231]'
                              : 'border-black/[0.06] bg-apple-bg/50 text-apple-gray'
                        }`}
                      >
                        <strong>{String.fromCharCode(65 + optIdx)}.</strong> {opt}
                      </div>
                    );
                  })}
                </div>
                <p className="mt-3 rounded-2xl bg-[#f5f9ff] px-4 py-3 text-xs leading-relaxed text-apple-text">
                  <strong className="text-apple-blue">Explanation:</strong> {q.explanation}
                </p>
              </div>
            );
          })}
        </section>
      </div>
    );
  }

  // RUNNING WORKSPACE (Distraction-Free Fullscreen Shell in Proctored Mode)
  const q = quiz.questions[currentIdx];
  const answeredCount = Object.keys(answers).length;
  const flaggedCount = Object.values(flagged).filter(Boolean).length;
  const isPracticeRevealed = mode === 'practice' && Boolean(revealedPractice[q.id]);

  return (
    <div
      className={
        mode === 'proctored'
          ? 'fixed inset-0 z-[100] flex flex-col overflow-y-auto bg-[#f4f5f7] select-none'
          : 'mx-auto max-w-6xl py-6 pb-20'
      }
    >
      {/* Top Proctor Status Bar */}
      <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-2.5 border-b border-black/[0.08] bg-[#141417] px-3.5 py-2.5 text-white sm:gap-3 sm:px-5 sm:py-3.5">
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          {mode === 'proctored' ? (
            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#ff375f] px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-wider text-white sm:px-3 sm:text-[11px]">
              <span className="h-2 w-2 animate-pulse rounded-full bg-white" /> PROCTORED LIVE
            </span>
          ) : (
            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-apple-blue px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-wider text-white sm:px-3 sm:text-[11px]">
              PRACTICE QUIZ
            </span>
          )}
          <span className="hidden truncate text-sm font-semibold sm:inline">{quiz.examTitle}</span>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <div
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-xs font-bold sm:px-3.5 sm:py-1.5 ${
              secondsLeft < 180 ? 'bg-[#ff375f]/25 text-[#ff6b81]' : 'bg-white/10 text-white'
            }`}
          >
            <Clock className="h-3.5 w-3.5" /> {formatClock(secondsLeft)}
          </div>

          {mode === 'proctored' && (
            <div
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold sm:px-3 sm:py-1.5 ${
                violations > 0 ? 'bg-[#fff3e0] text-[#b86e00]' : 'bg-white/10 text-[#30d158]'
              }`}
            >
              <AlertTriangle className="h-3.5 w-3.5" /> {violations}/{MAX_VIOLATIONS}
            </div>
          )}

          {mode === 'proctored' && webcamEnabled && (
            <div className="hidden h-9 w-16 overflow-hidden rounded-lg border border-white/25 bg-black sm:block">
              <video ref={pipVideoRef} autoPlay muted playsInline className="h-full w-full object-cover" />
            </div>
          )}

          <button
            type="button"
            onClick={() => setShowSubmitConfirm(true)}
            className="rounded-full bg-[#30d158] px-3.5 py-1.5 text-xs font-bold text-[#0b2e13] transition hover:opacity-90 sm:px-4"
          >
            Finish &amp; Submit
          </button>
        </div>
      </header>

      {proctorBanner && (
        <div className="bg-[#fff3e0] px-4 py-2 text-center text-xs font-semibold text-[#9a5500] sm:px-5 sm:py-2.5">
          {proctorBanner}
        </div>
      )}

      {/* Main Split Workspace */}
      <div className="mx-auto grid w-full max-w-6xl flex-1 gap-4 p-3.5 sm:gap-6 sm:p-8 lg:grid-cols-12">
        {/* Left/Center Question Area */}
        <div className="min-w-0 space-y-4 sm:space-y-5 lg:col-span-8">
          <div className="rounded-3xl border border-black/[0.06] bg-white p-4 shadow-sm sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-apple-blue">
                  Question {currentIdx + 1} of {quiz.questions.length}
                </span>
                <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${diffStyle[q.difficulty]}`}>
                  {q.difficulty}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setFlagged((prev) => ({ ...prev, [q.id]: !prev[q.id] }))}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition ${
                  flagged[q.id] ? 'bg-[#fff4e0] text-[#b86e00]' : 'bg-apple-bg text-apple-gray hover:text-apple-text'
                }`}
              >
                <Flag className="h-3.5 w-3.5" /> {flagged[q.id] ? 'Flagged' : 'Flag for Review'}
              </button>
            </div>

            <h2 className="mt-4 text-lg font-semibold leading-snug text-apple-text sm:text-xl">{q.question}</h2>

            {q.code && (
              <pre className="mt-4 overflow-x-auto rounded-2xl bg-[#16181d] p-4 font-mono text-xs text-white">
                {q.code}
              </pre>
            )}

            <div className="mt-6 space-y-3">
              {q.options.map((opt, optIdx) => {
                const selected = answers[q.id] === optIdx;
                const showPracticeFeedback = isPracticeRevealed && selected;
                const correctPractice = isPracticeRevealed && optIdx === q.correctIndex;
                return (
                  <button
                    key={optIdx}
                    type="button"
                    onClick={() => {
                      setAnswers((prev) => ({ ...prev, [q.id]: optIdx }));
                    }}
                    className={`flex w-full items-start gap-3 rounded-2xl border p-4 text-left text-sm transition ${
                      correctPractice
                        ? 'border-[#248a3d] bg-[#e8f5e9]/70 font-semibold text-[#175c28]'
                        : showPracticeFeedback && !correctPractice
                          ? 'border-[#d91b42] bg-[#ffe8ed] text-[#a61231]'
                          : selected
                            ? 'border-apple-blue bg-[#f0f7ff] font-medium text-apple-text shadow-sm'
                            : 'border-black/[0.08] bg-white text-apple-text hover:bg-apple-bg/60'
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                        selected ? 'bg-apple-blue text-white' : 'bg-apple-bg text-apple-gray'
                      }`}
                    >
                      {String.fromCharCode(65 + optIdx)}
                    </span>
                    <span className="leading-relaxed">{opt}</span>
                  </button>
                );
              })}
            </div>

            {mode === 'practice' && answers[q.id] !== undefined && (
              <div className="mt-4">
                {!isPracticeRevealed ? (
                  <button
                    type="button"
                    onClick={() => setRevealedPractice((p) => ({ ...p, [q.id]: true }))}
                    className="rounded-full bg-apple-text px-4 py-2 text-xs font-semibold text-white hover:bg-apple-blue"
                  >
                    Check Answer &amp; Explanation
                  </button>
                ) : (
                  <div className="rounded-2xl bg-[#f5f9ff] p-4 text-xs leading-relaxed text-apple-text">
                    <strong className="text-apple-blue">Explanation:</strong> {q.explanation}
                  </div>
                )}
              </div>
            )}

            <div className="mt-7 flex items-center justify-between border-t border-black/[0.06] pt-5">
              <button
                type="button"
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((c) => Math.max(0, c - 1))}
                className="inline-flex items-center gap-1.5 rounded-full bg-apple-bg px-4 py-2 text-xs font-semibold text-apple-text disabled:opacity-40"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> Previous
              </button>

              {currentIdx < quiz.questions.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setCurrentIdx((c) => Math.min(quiz.questions.length - 1, c + 1))}
                  className="btn btn-primary !px-5 !py-2 text-xs"
                >
                  Next Question <ArrowRight className="h-3.5 w-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowSubmitConfirm(true)}
                  className="rounded-full bg-[#248a3d] px-5 py-2 text-xs font-semibold text-white hover:opacity-90"
                >
                  Review &amp; Submit Exam
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Right SnowPro Question Navigator Grid */}
        <aside className="min-w-0 space-y-5 lg:col-span-4">
          <div className="rounded-3xl border border-black/[0.06] bg-white p-4 shadow-sm sm:p-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-apple-gray">Question Navigator</p>
            <p className="mt-1 text-xs text-apple-gray">
              {answeredCount}/{quiz.questions.length} answered · {flaggedCount} flagged
            </p>

            <div className="mt-4 grid grid-cols-6 gap-2 sm:grid-cols-8 lg:grid-cols-5">
              {quiz.questions.map((item, idx) => {
                const isCur = idx === currentIdx;
                const isAns = answers[item.id] !== undefined;
                const isFlag = Boolean(flagged[item.id]);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setCurrentIdx(idx)}
                    className={`relative flex h-10 items-center justify-center rounded-xl text-xs font-bold transition ${
                      isCur
                        ? 'ring-2 ring-apple-blue bg-apple-blue text-white'
                        : isFlag
                          ? 'bg-[#fff4e0] text-[#b86e00]'
                          : isAns
                            ? 'bg-[#e8f5e9] text-[#248a3d]'
                            : 'bg-apple-bg text-apple-gray hover:text-apple-text'
                    }`}
                  >
                    {idx + 1}
                    {isFlag && <span className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-[#ff9500]" />}
                  </button>
                );
              })}
            </div>

            <div className="mt-5 grid grid-cols-2 gap-2 border-t border-black/[0.06] pt-4 text-[11px] text-apple-gray">
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded bg-[#e8f5e9]" /> Answered
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded bg-[#fff4e0]" /> Flagged
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded bg-apple-blue" /> Current
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded bg-apple-bg" /> Unanswered
              </span>
            </div>
          </div>

          {mode === 'proctored' && (
            <div className="rounded-3xl border border-black/[0.06] bg-white p-5 text-xs shadow-sm">
              <p className="font-semibold text-apple-text">Proctor Security Audit</p>
              {violationLog.length === 0 ? (
                <p className="mt-1.5 text-[#248a3d]">Clean session — 0 integrity warnings recorded.</p>
              ) : (
                <ul className="mt-2 space-y-1 text-[#c93400]">
                  {violationLog.map((v, i) => (
                    <li key={i}>
                      {v.time}: {v.detail}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </aside>
      </div>

      {/* Fullscreen Exit Lockdown Overlay */}
      {needsFullscreenReentry && mode === 'proctored' && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md">
          <div className="max-w-md rounded-3xl bg-white p-8 text-center shadow-2xl">
            <ShieldAlert className="mx-auto h-10 w-10 text-[#c93400]" />
            <h3 className="mt-3 text-xl font-semibold text-apple-text">Fullscreen Required by Proctor</h3>
            <p className="mt-2 text-sm text-apple-gray">
              Exiting fullscreen logged an integrity warning ({violations}/{MAX_VIOLATIONS}). Return to fullscreen to continue your exam.
            </p>
            <button
              type="button"
              onClick={() => void reenterFullscreen()}
              className="btn btn-primary mt-6 w-full justify-center"
            >
              <Maximize2 className="h-4 w-4" /> Re-enter Fullscreen
            </button>
          </div>
        </div>
      )}

      {/* Submit Confirmation Modal */}
      {showSubmitConfirm && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="max-w-md rounded-3xl bg-white p-7 shadow-2xl">
            <h3 className="text-xl font-semibold text-apple-text">Submit {mode === 'proctored' ? 'Proctored Exam' : 'Quiz'}?</h3>
            <p className="mt-2 text-sm text-apple-gray">
              You answered <strong>{answeredCount}</strong> of <strong>{quiz.questions.length}</strong> questions
              {flaggedCount > 0 ? ` (${flaggedCount} flagged for review)` : ''}.
            </p>
            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setShowSubmitConfirm(false)}
                className="rounded-full bg-apple-bg px-4 py-2 text-xs font-semibold text-apple-text"
              >
                Keep Reviewing
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={() => {
                  setShowSubmitConfirm(false);
                  void finishExam();
                }}
                className="rounded-full bg-[#248a3d] px-5 py-2 text-xs font-semibold text-white"
              >
                {submitting ? 'Grading...' : 'Confirm & Submit'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
   MAIN QUIZ ROUTE CONTAINER
   ============================================================================ */
export default function Quiz() {
  const { slug } = useParams();
  const user = useAuth();
  const [attempts, setAttempts] = useState<SavedAttempt[]>([]);

  const params = new URLSearchParams(typeof window !== 'undefined' ? window.location.search : '');
  const initialMode: ExamMode = params.get('mode') === 'proctored' ? 'proctored' : 'practice';
  const activeQuiz = slug ? getQuizBySlug(slug) : undefined;

  useSeo({
    title: activeQuiz
      ? `${activeQuiz.examTitle} — Practice & Proctored Exam`
      : `Certification Quizzes & Proctored Exams — ${topicQuizzes.length} Topics`,
    description: activeQuiz
      ? `Take the ${activeQuiz.examTitle} in Practice Mode or Proctored Lockdown Exam mode.`
      : `Test mastery across all ${topicQuizzes.length} Tech Journal tracks with interactive quizzes and Snowflake-style proctored exams.`,
    path: activeQuiz ? `/quiz/${activeQuiz.slug}` : '/quiz',
  });

  useEffect(() => {
    if (!user) {
      setAttempts([]);
      openAuthModal('signin');
      return;
    }
    let cancelled = false;
    fetch('/api/quiz', { credentials: 'include' })
      .then((r) => (r.ok ? r.json() : { attempts: [] }))
      .then((json: { attempts?: SavedAttempt[] }) => {
        if (!cancelled && Array.isArray(json.attempts)) setAttempts(json.attempts);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [user]);

  if (!user) {
    return (
      <div className="mx-auto max-w-xl py-16 sm:py-24">
        <div className="rounded-3xl border border-black/[0.06] bg-white p-8 text-center shadow-sm sm:p-10">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-apple-bg text-apple-blue">
            <Lock className="h-7 w-7" />
          </div>
          <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#e8f1fd] px-3 py-1 text-[11px] font-semibold text-apple-blue">
            Certification Quizzes &amp; Proctored Exams
          </span>
          <h1 className="mt-4 text-3xl font-semibold tracking-tight text-apple-text">
            Sign in to access Quizzes
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-apple-gray">
            Create a free Tech Journal account or sign in to take topic quizzes, launch Proctored Exams (COF-C03 &amp;
            all tracks), verify your integrity status, and save your exam history.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <button type="button" onClick={() => openAuthModal('signin')} className="btn btn-primary">
              <UserCheck className="h-4 w-4" /> Sign In to Continue
            </button>
            <button type="button" onClick={() => openAuthModal('signup')} className="btn btn-ghost">
              Create Free Account
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (slug && !activeQuiz) {
    return (
      <div className="mx-auto max-w-xl py-24 text-center">
        <h1 className="text-3xl font-semibold">Quiz not found</h1>
        <p className="mt-2 text-sm text-apple-gray">Choose an exam from our 33 topic certifications.</p>
        <Link to="/quiz" className="btn btn-primary mt-6">
          Browse All Quizzes
        </Link>
      </div>
    );
  }

  return activeQuiz ? (
    <ExamRunner
      key={`${activeQuiz.slug}-${initialMode}`}
      quiz={activeQuiz}
      initialMode={initialMode}
      onSavedAttempt={(a) => setAttempts((prev) => [a, ...prev])}
    />
  ) : (
    <QuizCatalog attempts={attempts} />
  );
}
