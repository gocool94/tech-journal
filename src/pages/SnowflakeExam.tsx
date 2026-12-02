import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Award,
  Bookmark,
  BookOpen,
  Camera,
  CameraOff,
  CheckCircle2,
  Clock,
  Eye,
  Flag,
  Layers,
  Loader2,
  Lock,
  Maximize2,
  Play,
  RotateCcw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Target,
  UserCheck,
  XCircle,
} from 'lucide-react';
import { openAuthModal, useAuth } from '../lib/auth';
import { useSeo } from '../lib/seo';

interface SnowQuestion {
  id: string;
  domain: string;
  question: string;
  options: string[];
  correctIndices: number[];
  multiSelect: boolean;
  explanation: string;
}

interface ViolationEntry {
  time: string;
  type: string;
  detail: string;
}

interface LocalSnowStats {
  answered: Record<string, { correct: boolean; picked: number[] }>;
  bookmarks: string[];
  setsCompleted: Record<string, { score: number; total: number; pct: number }>;
}

type HubTab = 'sets' | 'domains' | 'study';
type SessionMode = 'practice' | 'proctored';
type ActiveStage = 'hub' | 'precheck' | 'exam' | 'report';

const STORAGE_KEY = 'tj:snowpro:v1';
const MAX_VIOLATIONS = 3;
const STUDY_PAGE_SIZE = 20;

const COF_C03_BLUEPRINT = [
  { name: 'Architecture & AI Data Cloud', weight: 31, label: 'Domain 1 · 31%' },
  { name: 'Account Management & Governance', weight: 20, label: 'Domain 2 · 20%' },
  { name: 'Data Loading & Connectivity', weight: 18, label: 'Domain 3 · 18%' },
  { name: 'Performance, Querying & Transformations', weight: 21, label: 'Domain 4 · 21%' },
  { name: 'Data Collaboration', weight: 10, label: 'Domain 5 · 10%' },
] as const;

const SNOW_DOMAINS = COF_C03_BLUEPRINT.map((d) => d.name);

function buildWeightedExam(bank: SnowQuestion[], total = 100): SnowQuestion[] {
  const chosen: SnowQuestion[] = [];
  const usedIds = new Set<string>();
  for (const dom of COF_C03_BLUEPRINT) {
    const quota = Math.max(1, Math.round((dom.weight / 100) * total));
    const pool = shuffleSlice(
      bank.filter((q) => q.domain === dom.name),
      quota,
    );
    for (const q of pool) {
      if (chosen.length < total && !usedIds.has(q.id)) {
        chosen.push(q);
        usedIds.add(q.id);
      }
    }
  }
  if (chosen.length < total) {
    for (const q of shuffleSlice(bank, bank.length)) {
      if (!usedIds.has(q.id)) {
        chosen.push(q);
        usedIds.add(q.id);
        if (chosen.length >= total) break;
      }
    }
  }
  return shuffleSlice(chosen, Math.min(total, chosen.length));
}

function loadStats(): LocalSnowStats {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { answered: {}, bookmarks: [], setsCompleted: {} };
    const parsed = JSON.parse(raw) as Partial<LocalSnowStats>;
    return {
      answered: parsed.answered ?? {},
      bookmarks: Array.isArray(parsed.bookmarks) ? parsed.bookmarks : [],
      setsCompleted: parsed.setsCompleted ?? {},
    };
  } catch {
    return { answered: {}, bookmarks: [], setsCompleted: {} };
  }
}

function saveStats(stats: LocalSnowStats) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stats));
  } catch {
    // Ignore quota errors
  }
}

function sameAnswerSet(a: number[], b: number[]): boolean {
  if (a.length !== b.length) return false;
  const sa = [...a].sort((x, y) => x - y);
  const sb = [...b].sort((x, y) => x - y);
  return sa.every((v, i) => v === sb[i]);
}

function shuffleSlice<T>(items: T[], count: number): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr.slice(0, count);
}

function formatClock(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

function nowClock(): string {
  return new Date().toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

export default function SnowflakeExam() {
  useSeo({
    title: 'Snowflake SnowPro Core (COF-C03) Exam Training — Domain Drills & Proctored Simulator',
    description:
      'Complete Snowflake SnowPro Core (COF-C03) certification trainer aligned with the 5-domain blueprint: AI Data Cloud, Cortex, Iceberg, Dynamic Tables, Governance, Collaboration & Proctored Mock Exams.',
    path: '/snowflake-exam',
  });

  const user = useAuth();
  const [bank, setBank] = useState<SnowQuestion[]>([]);
  const [loadingBank, setLoadingBank] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [stats, setStats] = useState<LocalSnowStats>(() => loadStats());

  // Hub UI state
  const [hubTab, setHubTab] = useState<HubTab>('domains');
  const [showAllSets, setShowAllSets] = useState(false);
  const [studyDomain, setStudyDomain] = useState<string>('All');
  const [studyFilter, setStudyFilter] = useState<'all' | 'unseen' | 'wrong' | 'bookmarked' | 'multi'>('all');
  const [studyQuery, setStudyQuery] = useState('');
  const [studyPage, setStudyPage] = useState(1);
  const [studyPicks, setStudyPicks] = useState<Record<string, number[]>>({});
  const [studyRevealed, setStudyRevealed] = useState<Record<string, boolean>>({});

  // Active Quiz / Proctored Exam session state
  const [stage, setStage] = useState<ActiveStage>('hub');
  const [sessionId, setSessionId] = useState('snowpro-set-1');
  const [sessionTitle, setSessionTitle] = useState('SnowPro Core Mock Exam');
  const [sessionMode, setSessionMode] = useState<SessionMode>('proctored');
  const [sessionQuestions, setSessionQuestions] = useState<SnowQuestion[]>([]);
  const [sessionDurationSec, setSessionDurationSec] = useState(6900);
  const [passingPct, setPassingPct] = useState(75);

  const [agreed, setAgreed] = useState(false);
  const [webcamEnabled, setWebcamEnabled] = useState(false);
  const [webcamError, setWebcamError] = useState<string | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const previewVideoRef = useRef<HTMLVideoElement | null>(null);
  const pipVideoRef = useRef<HTMLVideoElement | null>(null);

  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number[]>>({});
  const [flagged, setFlagged] = useState<Record<string, boolean>>({});
  const [practiceChecked, setPracticeChecked] = useState<Record<string, boolean>>({});
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [startedAt, setStartedAt] = useState(0);
  const [violations, setViolations] = useState(0);
  const [violationLog, setViolationLog] = useState<ViolationEntry[]>([]);
  const [proctorBanner, setProctorBanner] = useState<string | null>(null);
  const [needsFullscreen, setNeedsFullscreen] = useState(false);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [examResult, setExamResult] = useState<{
    score: number;
    total: number;
    pct: number;
    passed: boolean;
    elapsedSec: number;
    integrity: 'practice' | 'verified_clean' | 'warnings' | 'flagged';
  } | null>(null);

  useEffect(() => {
    if (!user) {
      setBank([]);
      setLoadingBank(false);
      openAuthModal('signin');
      return;
    }
    let cancelled = false;
    setLoadingBank(true);
    fetch('/data/snowflake-exam.json')
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<SnowQuestion[]>;
      })
      .then((data) => {
        if (!cancelled) {
          setBank(data);
          setLoadingBank(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setLoadError('Unable to load the Snowflake question bank. Please refresh.');
          setLoadingBank(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [user]);

  const persistStats = useCallback((updater: (prev: LocalSnowStats) => LocalSnowStats) => {
    setStats((prev) => {
      const next = updater(prev);
      saveStats(next);
      return next;
    });
  }, []);

  const toggleBookmark = (qId: string) => {
    persistStats((prev) => {
      const exists = prev.bookmarks.includes(qId);
      return {
        ...prev,
        bookmarks: exists ? prev.bookmarks.filter((id) => id !== qId) : [...prev.bookmarks, qId],
      };
    });
  };

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      for (const t of streamRef.current.getTracks()) t.stop();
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

  useEffect(() => {
    if (!webcamEnabled || !streamRef.current) return;
    if (stage === 'precheck' && previewVideoRef.current) {
      previewVideoRef.current.srcObject = streamRef.current;
    }
    if (stage === 'exam' && pipVideoRef.current) {
      pipVideoRef.current.srcObject = streamRef.current;
    }
  }, [webcamEnabled, stage]);

  const enableWebcam = async () => {
    setWebcamError(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setWebcamError('Camera unavailable. You can proceed with Browser Lockdown only.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      streamRef.current = stream;
      setWebcamEnabled(true);
      if (previewVideoRef.current) previewVideoRef.current.srcObject = stream;
    } catch {
      setWebcamError('Camera permission denied. Continuing with Software Lockdown only.');
    }
  };

  // Launch helpers for Sets (50 questions), Domain Drills (20 questions), or 100-Q Proctored Mock
  const prepareSession = (opts: {
    id: string;
    title: string;
    questions: SnowQuestion[];
    mode: SessionMode;
    durationMinutes: number;
    passPct: number;
  }) => {
    if (opts.questions.length === 0) return;
    setSessionId(opts.id);
    setSessionTitle(opts.title);
    setSessionQuestions(opts.questions);
    setSessionMode(opts.mode);
    setSessionDurationSec(opts.durationMinutes * 60);
    setPassingPct(opts.passPct);
    setAgreed(false);
    setAnswers({});
    setFlagged({});
    setPracticeChecked({});
    setViolations(0);
    setViolationLog([]);
    setProctorBanner(null);
    setNeedsFullscreen(false);
    setExamResult(null);

    if (opts.mode === 'proctored') {
      setStage('precheck');
    } else {
      setCurrentIdx(0);
      setSecondsLeft(opts.durationMinutes * 60);
      setStartedAt(Date.now());
      setStage('exam');
    }
    window.scrollTo(0, 0);
  };

  const launchProctoredNow = async () => {
    setCurrentIdx(0);
    setSecondsLeft(sessionDurationSec);
    setStartedAt(Date.now());
    try {
      await document.documentElement.requestFullscreen();
    } catch {
      // Fallback to viewport lockdown
    }
    setStage('exam');
  };

  const finishExam = useCallback(
    async (override?: { vCount: number; vLog: ViolationEntry[] }) => {
      if (submitting || stage !== 'exam') return;
      setSubmitting(true);

      const vCount = override?.vCount ?? violations;
      const elapsedSec = Math.max(1, Math.round((Date.now() - startedAt) / 1000));
      let score = 0;
      const answeredUpdates: Record<string, { correct: boolean; picked: number[] }> = {};

      for (const q of sessionQuestions) {
        const picked = answers[q.id] ?? [];
        const ok = sameAnswerSet(picked, q.correctIndices);
        if (ok) score += 1;
        if (picked.length > 0) {
          answeredUpdates[q.id] = { correct: ok, picked };
        }
      }

      const total = sessionQuestions.length;
      const pct = total > 0 ? Math.round((score / total) * 100) : 0;
      const passed = pct >= passingPct && (sessionMode === 'practice' || vCount < MAX_VIOLATIONS);
      const integrity: 'practice' | 'verified_clean' | 'warnings' | 'flagged' =
        sessionMode === 'practice'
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

      persistStats((prev) => ({
        ...prev,
        answered: { ...prev.answered, ...answeredUpdates },
        setsCompleted: {
          ...prev.setsCompleted,
          [sessionId]: {
            score: Math.max(score, prev.setsCompleted[sessionId]?.score ?? 0),
            total,
            pct: Math.max(pct, prev.setsCompleted[sessionId]?.pct ?? 0),
          },
        },
      }));

      if (user) {
        try {
          await fetch('/api/quiz', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({
              topicSlug: sessionId,
              topicTitle: sessionTitle,
              mode: sessionMode,
              score,
              total,
              pct,
              passed,
              durationSec: elapsedSec,
              violations: vCount,
              violationLog: override?.vLog ?? violationLog,
              webcamEnabled,
              integrityStatus: integrity,
            }),
          });
        } catch {
          // Non-blocking save
        }
      }

      setExamResult({ score, total, pct, passed, elapsedSec, integrity });
      setStage('report');
      setSubmitting(false);
    },
    [
      answers,
      passingPct,
      persistStats,
      sessionId,
      sessionMode,
      sessionQuestions,
      sessionTitle,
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
      if (stage !== 'exam' || sessionMode !== 'proctored') return;
      const entry: ViolationEntry = { time: nowClock(), type, detail };
      setViolationLog((prevLog) => {
        const nextLog = [...prevLog, entry];
        setViolations((prev) => {
          const next = prev + 1;
          setProctorBanner(`Proctor Warning (${next}/${MAX_VIOLATIONS}): ${detail}`);
          if (next >= MAX_VIOLATIONS) {
            void finishExam({ vCount: next, vLog: nextLog });
          }
          return next;
        });
        return nextLog;
      });
    },
    [finishExam, sessionMode, stage],
  );

  useEffect(() => {
    if (stage !== 'exam') return;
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

  useEffect(() => {
    if (stage !== 'exam' || sessionMode !== 'proctored') return;
    const onVis = () => {
      if (document.hidden) recordViolation('tab_switch', 'Candidate switched away from exam tab.');
    };
    const onBlur = () => recordViolation('window_blur', 'Exam window lost focus.');
    const onFs = () => {
      if (!document.fullscreenElement) {
        setNeedsFullscreen(true);
        recordViolation('fullscreen_exit', 'Candidate exited required fullscreen.');
      } else {
        setNeedsFullscreen(false);
      }
    };
    const onCtx = (e: MouseEvent) => {
      e.preventDefault();
      setProctorBanner('Right-click is locked during Proctored Exam mode.');
    };
    const onClip = (e: ClipboardEvent) => {
      e.preventDefault();
      recordViolation('clipboard', 'Copy/cut attempted during proctored exam.');
    };
    const onKey = (e: KeyboardEvent) => {
      const blocked =
        e.key === 'F12' ||
        ((e.ctrlKey || e.metaKey) && e.shiftKey && ['I', 'J', 'C', 'i', 'j', 'c'].includes(e.key)) ||
        ((e.ctrlKey || e.metaKey) && ['u', 'U', 'c', 'C', 'v', 'V'].includes(e.key));
      if (blocked) {
        e.preventDefault();
        recordViolation('shortcut', `Restricted shortcut (${e.key}) pressed.`);
      }
    };
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('blur', onBlur);
    document.addEventListener('fullscreenchange', onFs);
    document.addEventListener('contextmenu', onCtx);
    document.addEventListener('copy', onClip);
    document.addEventListener('cut', onClip);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('blur', onBlur);
      document.removeEventListener('fullscreenchange', onFs);
      document.removeEventListener('contextmenu', onCtx);
      document.removeEventListener('copy', onClip);
      document.removeEventListener('cut', onClip);
      window.removeEventListener('keydown', onKey);
    };
  }, [stage, sessionMode, recordViolation]);

  // Derived analytics & domain stats from local bank + user stats
  const domainBreakdown = useMemo(() => {
    return COF_C03_BLUEPRINT.map((dom) => {
      const qs = bank.filter((q) => q.domain === dom.name);
      const attempted = qs.filter((q) => Boolean(stats.answered[q.id])).length;
      const correct = qs.filter((q) => stats.answered[q.id]?.correct).length;
      const accuracy = attempted > 0 ? Math.round((correct / attempted) * 100) : 0;
      return { domain: dom.name, label: dom.label, weight: dom.weight, total: qs.length, attempted, correct, accuracy };
    });
  }, [bank, stats.answered]);

  const trainingSets = useMemo(() => {
    const sets: Array<{ id: string; title: string; questions: SnowQuestion[] }> = [];
    for (let i = 0; i < bank.length; i += 50) {
      const slice = bank.slice(i, i + 50);
      const setNum = Math.floor(i / 50) + 1;
      sets.push({
        id: `snowflake-set-${setNum}`,
        title: `Practice Module ${setNum}`,
        questions: slice,
      });
    }
    return sets;
  }, [bank]);

  const filteredStudy = useMemo(() => {
    const q = studyQuery.trim().toLowerCase();
    return bank.filter((item) => {
      if (studyDomain !== 'All' && item.domain !== studyDomain) return false;
      if (studyFilter === 'unseen' && stats.answered[item.id]) return false;
      if (studyFilter === 'wrong' && (!stats.answered[item.id] || stats.answered[item.id].correct)) return false;
      if (studyFilter === 'bookmarked' && !stats.bookmarks.includes(item.id)) return false;
      if (studyFilter === 'multi' && !item.multiSelect) return false;
      if (!q) return true;
      return (
        item.question.toLowerCase().includes(q) ||
        item.explanation.toLowerCase().includes(q) ||
        item.domain.toLowerCase().includes(q)
      );
    });
  }, [bank, studyDomain, studyFilter, studyQuery, stats.answered, stats.bookmarks]);

  const totalStudyPages = Math.max(1, Math.ceil(filteredStudy.length / STUDY_PAGE_SIZE));
  const pagedStudy = useMemo(() => {
    const start = (studyPage - 1) * STUDY_PAGE_SIZE;
    return filteredStudy.slice(start, start + STUDY_PAGE_SIZE);
  }, [filteredStudy, studyPage]);

  const answeredTotal = Object.keys(stats.answered).length;
  const correctTotal = Object.values(stats.answered).filter((a) => a.correct).length;
  const overallAccuracy = answeredTotal > 0 ? Math.round((correctTotal / answeredTotal) * 100) : 0;

  if (!user) {
    return (
      <div className="mx-auto max-w-xl py-16 sm:py-24">
        <div className="rounded-3xl border border-black/[0.06] bg-white p-8 text-center shadow-sm sm:p-10">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-apple-bg text-apple-blue">
            <Lock className="h-7 w-7" />
          </div>
          <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#e8f1fd] px-3 py-1 text-[11px] font-semibold text-apple-blue">
            SnowPro Core (COF-C03) Certification Center
          </span>
          <h1 className="mt-4 text-3xl font-semibold tracking-tight text-apple-text">
            Sign in to access Snowflake Exam Training
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-apple-gray">
            Create a free Tech Journal account or sign in to train across all 5 COF-C03 domains, bookmark tough
            scenarios, and launch proctored mock exams.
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

  if (loadingBank) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 text-sm text-apple-gray">
        <Loader2 className="h-7 w-7 animate-spin text-apple-blue" />
        <p>Loading Snowflake SnowPro Core exam modules &amp; explanations...</p>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="mx-auto max-w-md py-24 text-center">
        <p className="text-sm font-medium text-[#d70015]">{loadError}</p>
        <button type="button" onClick={() => window.location.reload()} className="btn btn-primary mt-4">
          Retry
        </button>
      </div>
    );
  }

  // PRE-CHECK SCREEN (Proctored SnowPro Exam Verification)
  if (stage === 'precheck') {
    if (!user) {
      return (
        <div className="mx-auto max-w-xl py-16">
          <div className="rounded-3xl border border-black/[0.06] bg-white p-9 text-center shadow-sm">
            <Lock className="mx-auto h-10 w-10 text-apple-blue" />
            <h1 className="mt-4 text-2xl font-semibold">Sign in to launch Proctored SnowPro Exam</h1>
            <p className="mt-2 text-sm text-apple-gray">
              Proctored sessions bind integrity logs and official pass credentials to your student profile.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button type="button" onClick={() => openAuthModal('signin')} className="btn btn-primary">
                <UserCheck className="h-4 w-4" /> Sign In
              </button>
              <button type="button" onClick={() => setStage('hub')} className="btn btn-ghost">
                Back to Hub
              </button>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="mx-auto max-w-4xl py-8 pb-20">
        <button
          type="button"
          onClick={() => {
            stopCamera();
            setStage('hub');
          }}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-apple-blue hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Snowflake Training Hub
        </button>

        <div className="mt-5 overflow-hidden rounded-[2rem] border border-black/[0.06] bg-white shadow-sm">
          <div className="bg-[#141417] p-7 text-white sm:p-9">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold text-[#2997ff]">
              <ShieldCheck className="h-3.5 w-3.5" /> Official Snowflake SnowPro Core Simulator
            </span>
            <h1 className="mt-3 text-2xl font-semibold sm:text-3xl">{sessionTitle}</h1>
            <p className="mt-1.5 text-xs text-white/70 sm:text-sm">
              {sessionQuestions.length} Questions · {Math.round(sessionDurationSec / 60)} Minutes · Passing Score {passingPct}% ({passingPct * 10}/1000 Scaled)
            </p>
          </div>

          <div className="grid gap-6 p-7 sm:grid-cols-12 sm:p-9">
            <div className="space-y-4 sm:col-span-7">
              <h2 className="text-lg font-semibold">Exam Integrity &amp; Lockdown Rules</h2>
              <div className="space-y-2.5 text-xs text-apple-gray sm:text-sm">
                <div className="flex items-start gap-2.5 rounded-2xl bg-apple-bg/70 p-3.5">
                  <Maximize2 className="mt-0.5 h-4 w-4 shrink-0 text-apple-blue" />
                  <span>
                    <strong>Fullscreen Enforcement:</strong> Exam runs in forced fullscreen; exiting logs a violation.
                  </span>
                </div>
                <div className="flex items-start gap-2.5 rounded-2xl bg-apple-bg/70 p-3.5">
                  <Eye className="mt-0.5 h-4 w-4 shrink-0 text-apple-blue" />
                  <span>
                    <strong>Zero Tab Switching:</strong> Leaving the browser window or copying text increments your violation counter.
                  </span>
                </div>
                <div className="flex items-start gap-2.5 rounded-2xl bg-apple-bg/70 p-3.5">
                  <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#c93400]" />
                  <span>
                    <strong>3-Strike Auto-Submit:</strong> Reaching 3 integrity warnings immediately ends &amp; flags the session.
                  </span>
                </div>
              </div>

              <label className="flex cursor-pointer items-center gap-2.5 rounded-2xl border border-black/[0.08] p-3.5 text-xs font-medium text-apple-text">
                <input
                  type="checkbox"
                  checked={agreed}
                  onChange={(e) => setAgreed(e.target.checked)}
                  className="h-4 w-4 accent-apple-blue"
                />
                I agree to complete this SnowPro exam under strict proctoring conditions.
              </label>

              <button
                type="button"
                disabled={!agreed}
                onClick={() => void launchProctoredNow()}
                className="btn btn-primary !py-3 text-sm disabled:cursor-not-allowed disabled:opacity-50"
              >
                Launch Proctored SnowPro Exam <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            <div className="rounded-3xl bg-apple-bg p-5 sm:col-span-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-apple-gray">Camera Proctor</span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                    webcamEnabled ? 'bg-[#e8f5e9] text-[#248a3d]' : 'bg-white text-apple-gray'
                  }`}
                >
                  {webcamEnabled ? 'ACTIVE' : 'OPTIONAL'}
                </span>
              </div>
              <div className="mt-3 flex aspect-video items-center justify-center overflow-hidden rounded-2xl bg-[#141417] text-white/60">
                {webcamEnabled ? (
                  <video ref={previewVideoRef} autoPlay muted playsInline className="h-full w-full object-cover" />
                ) : (
                  <div className="p-4 text-center">
                    <CameraOff className="mx-auto h-7 w-7 text-white/40" />
                    <p className="mt-2 text-[11px]">Optional live webcam proctor preview.</p>
                  </div>
                )}
              </div>
              {webcamError && <p className="mt-2 text-[11px] text-[#c93400]">{webcamError}</p>}
              <button
                type="button"
                onClick={webcamEnabled ? stopCamera : () => void enableWebcam()}
                className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-white py-2 text-xs font-semibold text-apple-blue shadow-sm hover:bg-[#ececf0]"
              >
                <Camera className="h-3.5 w-3.5" /> {webcamEnabled ? 'Disable Camera' : 'Enable Webcam Feed'}
              </button>
              <p className="mt-2 text-[11px] text-apple-gray">
                Candidate: <strong>{user.name}</strong> ({user.email})
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // REPORT SCREEN (SnowPro Scaled Scorecard + Domain Breakdown + Explanations)
  if (stage === 'report' && examResult) {
    const scaled = examResult.pct * 10;
    const perDomain = SNOW_DOMAINS.map((dom) => {
      const subset = sessionQuestions.filter((q) => q.domain === dom);
      if (subset.length === 0) return null;
      const right = subset.filter((q) => sameAnswerSet(answers[q.id] ?? [], q.correctIndices)).length;
      return { domain: dom, right, total: subset.length, pct: Math.round((right / subset.length) * 100) };
    }).filter((x): x is NonNullable<typeof x> => Boolean(x));

    return (
      <div className="mx-auto max-w-5xl space-y-8 py-8 pb-20">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setStage('hub')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-apple-blue hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Snowflake Training Hub
          </button>
          <button
            type="button"
            onClick={() =>
              prepareSession({
                id: sessionId,
                title: sessionTitle,
                questions: sessionQuestions,
                mode: sessionMode,
                durationMinutes: Math.round(sessionDurationSec / 60),
                passPct: passingPct,
              })
            }
            className="inline-flex items-center gap-1.5 rounded-full bg-apple-bg px-4 py-2 text-xs font-semibold text-apple-text hover:bg-[#e5e5ea]"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Retake This Set
          </button>
        </div>

        <section
          className={`rounded-[2rem] border p-7 sm:p-10 ${
            examResult.passed
              ? 'border-[#248a3d]/30 bg-gradient-to-br from-[#f0fbf3] to-white'
              : 'border-[#c93400]/25 bg-gradient-to-br from-[#fff5f2] to-white'
          }`}
        >
          <div className="flex flex-wrap items-start justify-between gap-6">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`rounded-full px-3 py-1 text-xs font-bold ${
                    examResult.passed ? 'bg-[#248a3d] text-white' : 'bg-[#c93400] text-white'
                  }`}
                >
                  {examResult.passed ? 'PASSED SNOWPRO EXAM' : 'NEEDS MORE PRACTICE'}
                </span>
                <span className="rounded-full bg-apple-bg px-3 py-1 text-xs font-semibold text-apple-text">
                  {examResult.integrity === 'verified_clean'
                    ? 'Verified Clean Proctor'
                    : examResult.integrity === 'warnings'
                      ? 'Warnings Recorded'
                      : examResult.integrity === 'flagged'
                        ? 'Flagged by Proctor'
                        : 'Practice Training'}
                </span>
              </div>
              <h1 className="mt-4 text-2xl font-semibold sm:text-4xl">{sessionTitle}</h1>
              <p className="mt-2 text-sm text-apple-gray">
                Duration: {formatClock(examResult.elapsedSec)} · Violations: {violations}/{MAX_VIOLATIONS}
              </p>
            </div>

            <div className="rounded-3xl bg-white p-6 text-center shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-wider text-apple-gray">SnowPro Scaled Score</p>
              <p className={`mt-1 text-4xl font-bold ${examResult.passed ? 'text-[#248a3d]' : 'text-[#c93400]'}`}>
                {scaled} <span className="text-lg font-medium text-apple-gray">/ 1000</span>
              </p>
              <p className="mt-1 text-xs font-semibold text-apple-text">
                {examResult.score} / {examResult.total} correct ({examResult.pct}%)
              </p>
            </div>
          </div>

          {perDomain.length > 0 && (
            <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {perDomain.map((d) => (
                <div key={d.domain} className="rounded-2xl bg-white p-3.5 text-xs shadow-sm">
                  <p className="truncate font-semibold text-apple-text">{d.domain}</p>
                  <div className="mt-1.5 flex items-center justify-between text-apple-gray">
                    <span>
                      {d.right}/{d.total} correct
                    </span>
                    <span className={`font-bold ${d.pct >= 75 ? 'text-[#248a3d]' : 'text-[#c93400]'}`}>{d.pct}%</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold">Question Review &amp; Official Snowflake Explanations</h2>
          {sessionQuestions.map((q, idx) => {
            const picked = answers[q.id] ?? [];
            const isCorrect = sameAnswerSet(picked, q.correctIndices);
            return (
              <div key={q.id} className="rounded-3xl border border-black/[0.06] bg-white p-6 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-apple-gray">
                    <span>Question {idx + 1}</span>
                    <span className="rounded-full bg-apple-bg px-2.5 py-0.5 font-semibold text-apple-text">
                      {q.domain}
                    </span>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-3 py-0.5 text-xs font-semibold ${
                      isCorrect ? 'bg-[#e8f5e9] text-[#248a3d]' : 'bg-[#ffe8ed] text-[#d91b42]'
                    }`}
                  >
                    {isCorrect ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
                    {isCorrect ? 'Correct' : 'Incorrect'}
                  </span>
                </div>
                <p className="mt-2 font-semibold text-apple-text">{q.question}</p>
                <div className="mt-4 grid gap-2 sm:grid-cols-2">
                  {q.options.map((opt, optIdx) => {
                    const isRight = q.correctIndices.includes(optIdx);
                    const wasPicked = picked.includes(optIdx);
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
                <p className="mt-3 whitespace-pre-line rounded-2xl bg-[#f5f9ff] px-4 py-3 text-xs leading-relaxed text-apple-text">
                  <strong className="text-apple-blue">Explanation:</strong> {q.explanation}
                </p>
              </div>
            );
          })}
        </section>
      </div>
    );
  }

  // EXAM RUNNER VIEW (Supports single-select & multi-select + Proctored Fullscreen Shell)
  if (stage === 'exam' && sessionQuestions.length > 0) {
    const q = sessionQuestions[currentIdx];
    const picked = answers[q.id] ?? [];
    const answeredCount = sessionQuestions.filter((item) => (answers[item.id]?.length ?? 0) > 0).length;
    const isChecked = sessionMode === 'practice' && Boolean(practiceChecked[q.id]);

    const toggleOption = (optIdx: number) => {
      setAnswers((prev) => {
        const cur = prev[q.id] ?? [];
        if (q.multiSelect) {
          const next = cur.includes(optIdx) ? cur.filter((x) => x !== optIdx) : [...cur, optIdx];
          return { ...prev, [q.id]: next };
        }
        return { ...prev, [q.id]: [optIdx] };
      });
    };

    return (
      <div
        className={
          sessionMode === 'proctored'
            ? 'fixed inset-0 z-[100] flex flex-col overflow-y-auto bg-[#f4f5f7] select-none'
            : 'mx-auto max-w-6xl py-6 pb-20'
        }
      >
        <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 border-b border-black/[0.08] bg-[#141417] px-5 py-3.5 text-white">
          <div className="flex flex-wrap items-center gap-3">
            {sessionMode === 'proctored' ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ff375f] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
                <span className="h-2 w-2 animate-pulse rounded-full bg-white" /> PROCTORED SNOWPRO
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-apple-blue px-3 py-1 text-[11px] font-bold uppercase text-white">
                TRAINING SET
              </span>
            )}
            <span className="text-sm font-semibold">{sessionTitle}</span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1.5 font-mono text-xs font-bold">
              <Clock className="h-3.5 w-3.5" /> {formatClock(secondsLeft)}
            </div>
            {sessionMode === 'proctored' && (
              <div
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${
                  violations > 0 ? 'bg-[#fff3e0] text-[#b86e00]' : 'bg-white/10 text-[#30d158]'
                }`}
              >
                <AlertTriangle className="h-3.5 w-3.5" /> {violations}/{MAX_VIOLATIONS}
              </div>
            )}
            {sessionMode === 'proctored' && webcamEnabled && (
              <div className="h-9 w-16 overflow-hidden rounded-lg border border-white/25 bg-black">
                <video ref={pipVideoRef} autoPlay muted playsInline className="h-full w-full object-cover" />
              </div>
            )}
            <button
              type="button"
              onClick={() => setShowSubmitModal(true)}
              className="rounded-full bg-[#30d158] px-4 py-1.5 text-xs font-bold text-[#0b2e13]"
            >
              Finish &amp; Grade
            </button>
          </div>
        </header>

        {proctorBanner && (
          <div className="bg-[#fff3e0] px-5 py-2 text-center text-xs font-semibold text-[#9a5500]">{proctorBanner}</div>
        )}

        <div className="mx-auto grid w-full max-w-6xl flex-1 gap-6 p-5 sm:p-8 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-8">
            <div className="rounded-3xl border border-black/[0.06] bg-white p-6 shadow-sm sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-bold text-apple-blue">
                    Question {currentIdx + 1} of {sessionQuestions.length}
                  </span>
                  <span className="rounded-full bg-apple-bg px-2.5 py-0.5 font-semibold text-apple-text">
                    {q.domain}
                  </span>
                  {q.multiSelect && (
                    <span className="rounded-full bg-[#f3e8ff] px-2.5 py-0.5 font-semibold text-[#7b61ff]">
                      Select {q.correctIndices.length} Answers
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => toggleBookmark(q.id)}
                    className={`rounded-full p-2 text-xs transition ${
                      stats.bookmarks.includes(q.id) ? 'bg-[#e8f1fd] text-apple-blue' : 'bg-apple-bg text-apple-gray'
                    }`}
                    title="Bookmark for revision"
                  >
                    <Bookmark className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setFlagged((p) => ({ ...p, [q.id]: !p[q.id] }))}
                    className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${
                      flagged[q.id] ? 'bg-[#fff4e0] text-[#b86e00]' : 'bg-apple-bg text-apple-gray'
                    }`}
                  >
                    <Flag className="h-3.5 w-3.5" /> {flagged[q.id] ? 'Flagged' : 'Flag'}
                  </button>
                </div>
              </div>

              <h2 className="mt-4 text-lg font-semibold leading-snug text-apple-text sm:text-xl">{q.question}</h2>

              <div className="mt-6 space-y-2.5">
                {q.options.map((opt, optIdx) => {
                  const isPicked = picked.includes(optIdx);
                  const isRight = isChecked && q.correctIndices.includes(optIdx);
                  const isWrongPick = isChecked && isPicked && !isRight;
                  return (
                    <button
                      key={optIdx}
                      type="button"
                      onClick={() => toggleOption(optIdx)}
                      className={`flex w-full items-start gap-3 rounded-2xl border p-4 text-left text-sm transition ${
                        isRight
                          ? 'border-[#248a3d] bg-[#e8f5e9]/70 font-semibold text-[#175c28]'
                          : isWrongPick
                            ? 'border-[#d91b42] bg-[#ffe8ed] text-[#a61231]'
                            : isPicked
                              ? 'border-apple-blue bg-[#f0f7ff] font-medium text-apple-text'
                              : 'border-black/[0.08] bg-white text-apple-text hover:bg-apple-bg/60'
                      }`}
                    >
                      <span
                        className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center ${
                          q.multiSelect ? 'rounded-md' : 'rounded-full'
                        } text-xs font-bold ${isPicked ? 'bg-apple-blue text-white' : 'bg-apple-bg text-apple-gray'}`}
                      >
                        {String.fromCharCode(65 + optIdx)}
                      </span>
                      <span className="leading-relaxed">{opt}</span>
                    </button>
                  );
                })}
              </div>

              {sessionMode === 'practice' && picked.length > 0 && (
                <div className="mt-4">
                  {!isChecked ? (
                    <button
                      type="button"
                      onClick={() => setPracticeChecked((p) => ({ ...p, [q.id]: true }))}
                      className="rounded-full bg-apple-text px-4 py-2 text-xs font-semibold text-white hover:bg-apple-blue"
                    >
                      Check Answer &amp; Explanation
                    </button>
                  ) : (
                    <div className="whitespace-pre-line rounded-2xl bg-[#f5f9ff] p-4 text-xs leading-relaxed text-apple-text">
                      <strong className="text-apple-blue">Official Explanation:</strong> {q.explanation}
                    </div>
                  )}
                </div>
              )}

              <div className="mt-7 flex items-center justify-between border-t border-black/[0.06] pt-5">
                <button
                  type="button"
                  disabled={currentIdx === 0}
                  onClick={() => setCurrentIdx((c) => Math.max(0, c - 1))}
                  className="inline-flex items-center gap-1.5 rounded-full bg-apple-bg px-4 py-2 text-xs font-semibold disabled:opacity-40"
                >
                  <ArrowLeft className="h-3.5 w-3.5" /> Previous
                </button>
                {currentIdx < sessionQuestions.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => setCurrentIdx((c) => Math.min(sessionQuestions.length - 1, c + 1))}
                    className="btn btn-primary !px-5 !py-2 text-xs"
                  >
                    Next <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowSubmitModal(true)}
                    className="rounded-full bg-[#248a3d] px-5 py-2 text-xs font-semibold text-white"
                  >
                    Review &amp; Submit
                  </button>
                )}
              </div>
            </div>
          </div>

          <aside className="space-y-5 lg:col-span-4">
            <div className="rounded-3xl border border-black/[0.06] bg-white p-6 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-wider text-apple-gray">
                Navigator ({answeredCount}/{sessionQuestions.length})
              </p>
              <div className="mt-3 grid max-h-[340px] grid-cols-5 gap-1.5 overflow-y-auto pr-1">
                {sessionQuestions.map((item, idx) => {
                  const isCur = idx === currentIdx;
                  const isAns = (answers[item.id]?.length ?? 0) > 0;
                  const isFlag = Boolean(flagged[item.id]);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setCurrentIdx(idx)}
                      className={`h-9 rounded-lg text-[11px] font-bold transition ${
                        isCur
                          ? 'bg-apple-blue text-white'
                          : isFlag
                            ? 'bg-[#fff4e0] text-[#b86e00]'
                            : isAns
                              ? 'bg-[#e8f5e9] text-[#248a3d]'
                              : 'bg-apple-bg text-apple-gray'
                      }`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>
            </div>
          </aside>
        </div>

        {needsFullscreen && sessionMode === 'proctored' && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md">
            <div className="max-w-md rounded-3xl bg-white p-8 text-center shadow-2xl">
              <ShieldAlert className="mx-auto h-10 w-10 text-[#c93400]" />
              <h3 className="mt-3 text-xl font-semibold">Fullscreen Required</h3>
              <p className="mt-2 text-sm text-apple-gray">
                Return to fullscreen to continue your proctored SnowPro session.
              </p>
              <button
                type="button"
                onClick={async () => {
                  try {
                    await document.documentElement.requestFullscreen();
                  } finally {
                    setNeedsFullscreen(false);
                  }
                }}
                className="btn btn-primary mt-6 w-full justify-center"
              >
                Re-enter Fullscreen
              </button>
            </div>
          </div>
        )}

        {showSubmitModal && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
            <div className="max-w-md rounded-3xl bg-white p-7 shadow-2xl">
              <h3 className="text-xl font-semibold">Submit {sessionTitle}?</h3>
              <p className="mt-2 text-sm text-apple-gray">
                Answered {answeredCount} of {sessionQuestions.length} questions.
              </p>
              <div className="mt-6 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowSubmitModal(false)}
                  className="rounded-full bg-apple-bg px-4 py-2 text-xs font-semibold"
                >
                  Continue
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => {
                    setShowSubmitModal(false);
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

  // MAIN TRAINING HUB VIEW (/snowflake-exam)
  return (
    <div className="space-y-10 py-8 pb-20">
      {/* SnowPro Hero & Mastery KPIs */}
      <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#0f172a] via-[#141b2d] to-[#0b3a66] p-7 text-white shadow-xl sm:p-11">
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#29b5e8]/25 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <Link to="/quiz" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#56ccf2] hover:underline">
              <ArrowLeft className="h-3.5 w-3.5" /> All 33 Topic Quizzes
            </Link>
            <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-[#56ccf2]">
              <Sparkles className="h-3.5 w-3.5" /> Official COF-C03 Syllabus · 5 Weighted Domains
            </div>
            <h1 className="mt-3 text-3xl font-semibold leading-[1.08] tracking-tight sm:text-5xl">
              Snowflake SnowPro Core (COF-C03) Training.
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-white/80 sm:text-base">
              Built for the new 5-domain <strong>COF-C03</strong> exam: Snowflake AI Data Cloud &amp; Cortex (31%),
              Performance, Querying &amp; Dynamic Tables (21%), Governance &amp; Horizon (20%), Loading &amp; Streaming
              (18%), and Collaboration (10%).
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() =>
                  prepareSession({
                    id: 'snowflake-snowpro-100',
                    title: 'SnowPro Core (COF-C03) Proctored Mock Exam',
                    questions: buildWeightedExam(bank, 100),
                    mode: 'proctored',
                    durationMinutes: 115,
                    passPct: 75,
                  })
                }
                className="inline-flex items-center gap-2 rounded-full bg-[#29b5e8] px-6 py-3 text-sm font-bold text-[#06182c] transition hover:opacity-90"
              >
                <ShieldCheck className="h-4 w-4" /> Start COF-C03 Proctored Mock Exam
              </button>
              <button
                type="button"
                onClick={() =>
                  prepareSession({
                    id: 'snowflake-mini-30',
                    title: 'COF-C03 Quick Proctored Sprint',
                    questions: buildWeightedExam(bank, 30),
                    mode: 'proctored',
                    durationMinutes: 35,
                    passPct: 75,
                  })
                }
                className="inline-flex items-center gap-2 rounded-full bg-white/10 px-5 py-3 text-sm font-semibold text-white hover:bg-white/20"
              >
                <Target className="h-4 w-4" /> Quick Proctored Sprint
              </button>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 sm:shrink-0">
            <div className="rounded-2xl bg-white/[0.08] p-4 text-center">
              <p className="text-2xl font-bold">{Object.keys(stats.setsCompleted).length}</p>
              <p className="text-[11px] text-white/75">Modules Done</p>
            </div>
            <div className="rounded-2xl bg-white/[0.08] p-4 text-center">
              <p className="text-2xl font-bold text-[#56ccf2]">{answeredTotal}</p>
              <p className="text-[11px] text-white/75">Practiced</p>
            </div>
            <div className="rounded-2xl bg-white/[0.08] p-4 text-center">
              <p className="text-2xl font-bold text-[#30d158]">{overallAccuracy}%</p>
              <p className="text-[11px] text-white/75">Accuracy</p>
            </div>
          </div>
        </div>
      </section>

      {/* Mode Switch Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex rounded-full bg-apple-bg p-1">
          {([
            ['domains', 'COF-C03 Domain Drills'],
            ['sets', 'Practice Sets'],
            ['study', 'Topic Explorer'],
          ] as const).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setHubTab(key)}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition sm:px-5 ${
                hubTab === key ? 'bg-white text-apple-text shadow-sm' : 'text-apple-gray hover:text-apple-text'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {stats.bookmarks.length > 0 && (
          <button
            type="button"
            onClick={() =>
              prepareSession({
                id: 'snowflake-bookmarks',
                title: 'Bookmarked SnowPro Review',
                questions: bank.filter((q) => stats.bookmarks.includes(q.id)),
                mode: 'practice',
                durationMinutes: 45,
                passPct: 75,
              })
            }
            className="inline-flex items-center gap-1.5 rounded-full bg-[#e8f1fd] px-4 py-2 text-xs font-semibold text-apple-blue"
          >
            <Bookmark className="h-3.5 w-3.5" /> Review Saved Bookmarks
          </button>
        )}
      </div>

      {/* Practice Sets (capped cleanly at 9 initial sets without exposing bank totals) */}
      {hubTab === 'sets' && (
        <div className="space-y-6">
          <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {(showAllSets ? trainingSets : trainingSets.slice(0, 9)).map((s) => {
              const done = stats.setsCompleted[s.id];
              return (
                <div
                  key={s.id}
                  className="flex flex-col justify-between rounded-3xl border border-black/[0.06] bg-white p-6 shadow-sm transition hover:border-apple-blue/35 hover:shadow-md"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="inline-flex items-center gap-1 rounded-full bg-apple-bg px-2.5 py-0.5 font-semibold text-apple-text">
                        <Layers className="h-3 w-3 text-apple-blue" /> COF-C03 Study Set
                      </span>
                      {done && (
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-semibold ${
                            done.pct >= 75 ? 'bg-[#e8f5e9] text-[#248a3d]' : 'bg-[#fff3e0] text-[#b86e00]'
                          }`}
                        >
                          <Award className="h-3 w-3" /> Best: {done.pct}%
                        </span>
                      )}
                    </div>
                    <h2 className="mt-3 text-lg font-semibold text-apple-text">{s.title}</h2>
                    <p className="mt-1 text-xs text-apple-gray">
                      60 min timed or untimed practice · Includes multi-select &amp; full explanations.
                    </p>
                  </div>

                  <div className="mt-5 grid grid-cols-2 gap-2 border-t border-black/[0.05] pt-4">
                    <button
                      type="button"
                      onClick={() =>
                        prepareSession({
                          id: s.id,
                          title: s.title,
                          questions: s.questions,
                          mode: 'practice',
                          durationMinutes: 60,
                          passPct: 75,
                        })
                      }
                      className="inline-flex items-center justify-center gap-1.5 rounded-2xl bg-apple-bg px-3 py-2 text-xs font-semibold text-apple-text hover:bg-[#e5e5ea]"
                    >
                      <Play className="h-3.5 w-3.5 text-apple-blue" /> Practice
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        prepareSession({
                          id: s.id,
                          title: `${s.title} (Proctored)`,
                          questions: s.questions,
                          mode: 'proctored',
                          durationMinutes: 60,
                          passPct: 75,
                        })
                      }
                      className="inline-flex items-center justify-center gap-1.5 rounded-2xl bg-apple-text px-3 py-2 text-xs font-semibold text-white hover:bg-apple-blue"
                    >
                      <ShieldCheck className="h-3.5 w-3.5" /> Proctored
                    </button>
                  </div>
                </div>
              );
            })}
          </section>

          {!showAllSets && trainingSets.length > 9 && (
            <div className="flex justify-center">
              <button
                type="button"
                onClick={() => setShowAllSets(true)}
                className="btn btn-ghost !bg-apple-bg !px-6 !py-2.5 text-xs font-semibold"
              >
                Load More Practice Sets <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* COF-C03 Domain Mastery Drills (with Featured AI Data Cloud Spotlight Card) */}
      {hubTab === 'domains' && (
        <section className="grid gap-5 md:grid-cols-2">
          <div className="flex flex-col justify-between rounded-3xl border border-[#29b5e8]/30 bg-gradient-to-br from-[#0f172a] to-[#0b3a66] p-6 text-white shadow-md md:col-span-2">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div className="max-w-2xl">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#56ccf2]">
                  <Sparkles className="h-3.5 w-3.5" /> COF-C03 AI Data Cloud Spotlight
                </span>
                <h2 className="mt-2.5 text-2xl font-semibold">
                  Snowflake AI Data Cloud: Cortex AI, Iceberg, Notebooks &amp; Gen 2 Compute
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-white/80 sm:text-sm">
                  Focused certification drill covering Snowflake Cortex LLM functions, Cortex Search &amp; Analyst,
                  Document AI, Model Registry, Snowpark Container Services, Apache Iceberg tables, Streamlit, and
                  Gen 2 virtual warehouses.
                </p>
              </div>
              <div className="flex flex-wrap gap-2 sm:shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    const aiQs = bank.filter((q) =>
                      /(cortex|ai data cloud|notebook|streamlit|document ai|model registry|feature store|gen ?2|iceberg|spcs|container services|hybrid table)/i.test(
                        q.question + ' ' + q.explanation,
                      ),
                    );
                    prepareSession({
                      id: 'snowflake-ai-data-cloud-drill',
                      title: 'Snowflake AI Data Cloud — COF-C03 Spotlight Drill',
                      questions: shuffleSlice(aiQs.length >= 20 ? aiQs : bank.filter((q) => q.domain === 'Architecture & AI Data Cloud'), 25),
                      mode: 'practice',
                      durationMinutes: 30,
                      passPct: 75,
                    });
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#29b5e8] px-5 py-2.5 text-xs font-bold text-[#06182c] transition hover:opacity-90"
                >
                  <Play className="h-3.5 w-3.5" /> AI Data Cloud Practice Drill
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const aiQs = bank.filter((q) =>
                      /(cortex|ai data cloud|notebook|streamlit|document ai|model registry|feature store|gen ?2|iceberg|spcs|container services|hybrid table)/i.test(
                        q.question + ' ' + q.explanation,
                      ),
                    );
                    prepareSession({
                      id: 'snowflake-ai-data-cloud-proctored',
                      title: 'Snowflake AI Data Cloud — Proctored Exam',
                      questions: shuffleSlice(aiQs.length >= 20 ? aiQs : bank.filter((q) => q.domain === 'Architecture & AI Data Cloud'), 30),
                      mode: 'proctored',
                      durationMinutes: 35,
                      passPct: 75,
                    });
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-white/25"
                >
                  <ShieldCheck className="h-3.5 w-3.5" /> Proctored AI Drill
                </button>
              </div>
            </div>
          </div>

          {domainBreakdown.map((d) => (
            <div
              key={d.domain}
              className="flex flex-col justify-between rounded-3xl border border-black/[0.06] bg-white p-6 shadow-sm"
            >
              <div>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold uppercase tracking-wider text-apple-blue">{d.label}</span>
                  <span className="font-semibold text-apple-gray">
                    {d.attempted > 0 ? `${d.accuracy}% mastery` : 'Ready to drill'}
                  </span>
                </div>
                <h2 className="mt-2 text-xl font-semibold text-apple-text">{d.domain}</h2>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-apple-bg">
                  <div
                    className="h-full rounded-full bg-apple-blue transition-all"
                    style={{ width: `${d.total > 0 ? Math.round((d.attempted / d.total) * 100) : 0}%` }}
                  />
                </div>
              </div>

              <div className="mt-5 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const domQs = bank.filter((q) => q.domain === d.domain);
                    prepareSession({
                      id: `snowflake-dom-${d.domain.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
                      title: `${d.domain} — 20-Q Sprint`,
                      questions: shuffleSlice(domQs, 20),
                      mode: 'practice',
                      durationMinutes: 25,
                      passPct: 75,
                    });
                  }}
                  className="btn btn-primary !py-2 text-xs"
                >
                  20-Q Practice Drill
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const domQs = bank.filter((q) => q.domain === d.domain);
                    prepareSession({
                      id: `snowflake-dom-proctored-${d.domain.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
                      title: `${d.domain} — Proctored Exam`,
                      questions: shuffleSlice(domQs, 25),
                      mode: 'proctored',
                      durationMinutes: 30,
                      passPct: 75,
                    });
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full bg-apple-bg px-4 py-2 text-xs font-semibold text-apple-text hover:bg-[#e5e5ea]"
                >
                  <ShieldCheck className="h-3.5 w-3.5 text-apple-blue" /> 25-Q Proctored Drill
                </button>
              </div>
            </div>
          ))}
        </section>
      )}

      {/* TAB 3: Full 1,343-Question Study Explorer */}
      {hubTab === 'study' && (
        <section className="space-y-5">
          <div className="flex flex-col gap-3 rounded-3xl border border-black/[0.06] bg-white p-4 shadow-sm sm:p-5">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setStudyDomain('All');
                  setStudyPage(1);
                }}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                  studyDomain === 'All' ? 'bg-apple-text text-white' : 'bg-apple-bg text-apple-gray'
                }`}
              >
                All Domains
              </button>
              {SNOW_DOMAINS.map((dom) => (
                <button
                  key={dom}
                  type="button"
                  onClick={() => {
                    setStudyDomain(dom);
                    setStudyPage(1);
                  }}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                    studyDomain === dom ? 'bg-apple-blue text-white' : 'bg-apple-bg text-apple-gray'
                  }`}
                >
                  {dom}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-black/[0.05] pt-3">
              <div className="flex flex-wrap gap-1.5">
                {([
                  ['all', 'All'],
                  ['unseen', 'Unseen'],
                  ['wrong', 'Needs Review'],
                  ['bookmarked', 'Bookmarked'],
                  ['multi', 'Multi-Select'],
                ] as const).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      setStudyFilter(key);
                      setStudyPage(1);
                    }}
                    className={`rounded-full px-3 py-1 text-xs font-medium ${
                      studyFilter === key ? 'bg-apple-text text-white' : 'bg-apple-bg/70 text-apple-gray'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="relative w-full sm:w-72">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-apple-gray" />
                <input
                  type="search"
                  value={studyQuery}
                  onChange={(e) => {
                    setStudyQuery(e.target.value);
                    setStudyPage(1);
                  }}
                  placeholder="Search Snowpipe, cloning, masking..."
                  className="w-full rounded-full border border-black/[0.08] bg-apple-bg/60 py-1.5 pl-8 pr-4 text-xs outline-none focus:border-apple-blue focus:bg-white"
                />
              </div>
            </div>
          </div>

          <p className="text-xs font-medium text-apple-gray">
            Explore COF-C03 scenarios by domain or keyword and reveal official explanations inline.
          </p>

          <div className="space-y-4">
            {pagedStudy.map((q) => {
              const picks = studyPicks[q.id] ?? [];
              const revealed = Boolean(studyRevealed[q.id]);
              const isBookmarked = stats.bookmarks.includes(q.id);

              return (
                <div key={q.id} className="rounded-3xl border border-black/[0.06] bg-white p-6 shadow-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="rounded-full bg-apple-bg px-2.5 py-0.5 font-semibold text-apple-text">
                        {q.domain}
                      </span>
                      {q.multiSelect && (
                        <span className="rounded-full bg-[#f3e8ff] px-2.5 py-0.5 font-semibold text-[#7b61ff]">
                          Multi-Select ({q.correctIndices.length})
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleBookmark(q.id)}
                      className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${
                        isBookmarked ? 'bg-[#e8f1fd] text-apple-blue' : 'bg-apple-bg text-apple-gray'
                      }`}
                    >
                      <Bookmark className="h-3.5 w-3.5" /> {isBookmarked ? 'Saved' : 'Save'}
                    </button>
                  </div>

                  <p className="mt-3 text-base font-semibold text-apple-text">{q.question}</p>

                  <div className="mt-4 grid gap-2 sm:grid-cols-2">
                    {q.options.map((opt, optIdx) => {
                      const picked = picks.includes(optIdx);
                      const isRight = revealed && q.correctIndices.includes(optIdx);
                      const wrongPick = revealed && picked && !isRight;
                      return (
                        <button
                          key={optIdx}
                          type="button"
                          onClick={() =>
                            setStudyPicks((prev) => {
                              const cur = prev[q.id] ?? [];
                              if (q.multiSelect) {
                                return {
                                  ...prev,
                                  [q.id]: cur.includes(optIdx) ? cur.filter((x) => x !== optIdx) : [...cur, optIdx],
                                };
                              }
                              return { ...prev, [q.id]: [optIdx] };
                            })
                          }
                          className={`flex items-start gap-2.5 rounded-2xl border px-3.5 py-2.5 text-left text-xs transition ${
                            isRight
                              ? 'border-[#248a3d] bg-[#e8f5e9]/70 font-semibold text-[#175c28]'
                              : wrongPick
                                ? 'border-[#d91b42] bg-[#ffe8ed] text-[#a61231]'
                                : picked
                                  ? 'border-apple-blue bg-[#f0f7ff] font-medium'
                                  : 'border-black/[0.06] bg-apple-bg/40 hover:bg-apple-bg'
                          }`}
                        >
                          <span
                            className={`flex h-5 w-5 shrink-0 items-center justify-center ${
                              q.multiSelect ? 'rounded' : 'rounded-full'
                            } text-[10px] font-bold ${
                              picked ? 'bg-apple-blue text-white' : 'bg-white text-apple-gray shadow-sm'
                            }`}
                          >
                            {String.fromCharCode(65 + optIdx)}
                          </span>
                          <span>{opt}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setStudyRevealed((p) => ({ ...p, [q.id]: true }));
                        if (picks.length > 0) {
                          const ok = sameAnswerSet(picks, q.correctIndices);
                          persistStats((prev) => ({
                            ...prev,
                            answered: { ...prev.answered, [q.id]: { correct: ok, picked: picks } },
                          }));
                        }
                      }}
                      className="inline-flex items-center gap-1.5 rounded-full bg-apple-text px-4 py-1.5 text-xs font-semibold text-white hover:bg-apple-blue"
                    >
                      <BookOpen className="h-3.5 w-3.5" /> {revealed ? 'Answer Revealed' : 'Reveal Answer & Explanation'}
                    </button>
                  </div>

                  {revealed && (
                    <div className="mt-3 whitespace-pre-line rounded-2xl bg-[#f5f9ff] px-4 py-3 text-xs leading-relaxed text-apple-text">
                      <strong className="text-apple-blue">
                        Answer: {q.correctIndices.map((i) => String.fromCharCode(65 + i)).join(', ')}
                      </strong>
                      {' — '}
                      {q.explanation}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {totalStudyPages > 1 && (
            <div className="flex items-center justify-center gap-3 pt-4">
              <button
                type="button"
                disabled={studyPage <= 1}
                onClick={() => setStudyPage((p) => Math.max(1, p - 1))}
                className="rounded-full bg-apple-bg px-4 py-2 text-xs font-semibold disabled:opacity-40"
              >
                Previous Page
              </button>
              <span className="text-xs font-semibold text-apple-gray">Page {studyPage}</span>
              <button
                type="button"
                disabled={studyPage >= totalStudyPages}
                onClick={() => setStudyPage((p) => Math.min(totalStudyPages, p + 1))}
                className="rounded-full bg-apple-bg px-4 py-2 text-xs font-semibold disabled:opacity-40"
              >
                Next Page
              </button>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
