import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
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
  Download,
  Eye,
  Flag,
  Flame,
  History,
  Layers,
  Lightbulb,
  Loader2,
  Lock,
  Maximize2,
  Play,
  RotateCcw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sliders,
  Sparkles,
  Table2,
  Tag,
  Target,
  TrendingUp,
  UserCheck,
  XCircle,
} from 'lucide-react';
import { CERT_COMPANIES, CERTIFICATIONS, getCertBySlug, type CertConfig } from '../data/certifications';
import { openAuthModal, useAuth } from '../lib/auth';
import { useSeo } from '../lib/seo';
import { saveCloudWorkspaceSlice } from '../lib/workspaceSync';
import { recordDailyActivity } from '../lib/dailyActivity';
import { recordMistake } from '../lib/mistakeLedger';
import CertificateCardModal from '../components/CertificateCard';
import QueryProfileLab from '../components/QueryProfileLab';

export type QuestionDifficulty = 'Easy' | 'Medium' | 'Hard' | 'Very Hard';

const DIFFICULTY_LEVELS: readonly QuestionDifficulty[] = ['Easy', 'Medium', 'Hard', 'Very Hard'];

const DIFFICULTY_META: Record<
  QuestionDifficulty,
  { badgeCls: string; activePillCls: string; tagline: string }
> = {
  Easy: {
    badgeCls: 'bg-[#e8f5e9] text-[#1b7a32]',
    activePillCls: 'bg-[#248a3d] text-white',
    tagline: 'Foundations',
  },
  Medium: {
    badgeCls: 'bg-[#fff4e0] text-[#a65c00]',
    activePillCls: 'bg-[#d97706] text-white',
    tagline: 'Core Scenarios',
  },
  Hard: {
    badgeCls: 'bg-[#ffe8ed] text-[#b42318]',
    activePillCls: 'bg-[#d91b42] text-white',
    tagline: 'Exam Traps',
  },
  'Very Hard': {
    badgeCls: 'bg-[#f3e8ff] text-[#6d28d9]',
    activePillCls: 'bg-[#7c3aed] text-white',
    tagline: 'Master Boss',
  },
};

function renderFormattedLine(text: string) {
  const tokens = text.split(/(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return tokens.map((tok, i) => {
    if (tok.startsWith('`') && tok.endsWith('`') && tok.length > 2) {
      return (
        <code key={i} className="rounded bg-black/[0.06] px-1.5 py-0.5 font-mono text-[0.9em] text-[#0b57d0]">
          {tok.slice(1, -1)}
        </code>
      );
    }
    if (tok.startsWith('**') && tok.endsWith('**') && tok.length > 4) {
      return (
        <strong key={i} className="font-semibold text-apple-text">
          {tok.slice(2, -2)}
        </strong>
      );
    }
    if (tok.startsWith('*') && tok.endsWith('*') && tok.length > 2) {
      return (
        <em key={i} className="italic">
          {tok.slice(1, -1)}
        </em>
      );
    }
    return <span key={i}>{tok}</span>;
  });
}

function RichExamText({ text }: { text: string }) {
  const lines = text.split('\n');
  return (
    <>
      {lines.map((line, idx) => (
        <span key={idx}>
          {idx > 0 && <br />}
          {renderFormattedLine(line)}
        </span>
      ))}
    </>
  );
}

interface CertQuestion {
  id: string;
  domain: string;
  subDomain?: string;
  difficulty?: QuestionDifficulty;
  question: string;
  options: string[];
  correctIndices: number[];
  multiSelect: boolean;
  explanation: string;
  examTip?: string;
  tags?: string[];
  source?: string;
}

interface ViolationEntry {
  time: string;
  type: string;
  detail: string;
}

export interface LocalCertStats {
  answered: Record<string, { correct: boolean; picked: number[] }>;
  bookmarks: string[];
  setsCompleted: Record<string, { score: number; total: number; pct: number }>;
}

interface SavedAttempt {
  id: number;
  topic_slug: string;
  topic_title: string;
  mode: string;
  score: number;
  total: number;
  pct: number;
  passed: boolean;
  duration_sec: number;
  violations: number;
  integrity_status: string;
  created_at: string;
}

type HubTab = 'domains' | 'builder' | 'sets' | 'study' | 'reference' | 'history';
type SessionMode = 'practice' | 'proctored';
type ActiveStage = 'hub' | 'precheck' | 'exam' | 'report';
type BuilderFocus = 'balanced' | 'multi' | 'wrong' | 'unseen' | 'master';

const MAX_VIOLATIONS = 3;
const STUDY_PAGE_SIZE = 20;

export function loadCertStats(cert: CertConfig): LocalCertStats {
  const keys = [cert.storageKey, ...(cert.legacyStorageKeys ?? [])];
  for (const key of keys) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) continue;
      const parsed = JSON.parse(raw) as Partial<LocalCertStats>;
      return {
        answered: parsed.answered ?? {},
        bookmarks: Array.isArray(parsed.bookmarks) ? parsed.bookmarks : [],
        setsCompleted: parsed.setsCompleted ?? {},
      };
    } catch {
      // Ignore corrupt storage
    }
  }
  return { answered: {}, bookmarks: [], setsCompleted: {} };
}

function saveCertStats(key: string, stats: LocalCertStats) {
  try {
    localStorage.setItem(key, JSON.stringify(stats));
  } catch {
    // Ignore storage quota errors
  }
  try {
    const certDump: Record<string, unknown> = {};
    for (const c of CERTIFICATIONS) {
      const raw = localStorage.getItem(c.storageKey);
      if (raw) certDump[c.storageKey] = JSON.parse(raw);
    }
    saveCloudWorkspaceSlice('certStats', certDump);
  } catch {
    // Non-blocking sync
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

function buildWeightedExam(bank: CertQuestion[], cert: CertConfig, total: number): CertQuestion[] {
  const target = Math.min(total, bank.length);
  const chosen: CertQuestion[] = [];
  const usedIds = new Set<string>();
  for (const dom of cert.domains) {
    const quota = Math.max(1, Math.round((dom.weight / 100) * target));
    const pool = shuffleSlice(
      bank.filter((q) => q.domain === dom.name),
      quota,
    );
    for (const q of pool) {
      if (chosen.length < target && !usedIds.has(q.id)) {
        chosen.push(q);
        usedIds.add(q.id);
      }
    }
  }
  if (chosen.length < target) {
    for (const q of shuffleSlice(bank, bank.length)) {
      if (!usedIds.has(q.id)) {
        chosen.push(q);
        usedIds.add(q.id);
        if (chosen.length >= target) break;
      }
    }
  }
  return shuffleSlice(chosen, target);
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

function toScaled(pct: number, cert: CertConfig): number {
  return Math.round((pct / 100) * cert.scaledMax);
}

export function CertExam({ forcedSlug }: { forcedSlug?: string }) {
  const params = useParams<{ slug: string }>();
  const resolvedSlug = forcedSlug ?? params.slug ?? 'snowflake-core-cof-c03';
  const cert = useMemo(() => getCertBySlug(resolvedSlug) ?? CERTIFICATIONS[0], [resolvedSlug]);
  const certExists = useMemo(() => Boolean(getCertBySlug(resolvedSlug)), [resolvedSlug]);
  const companyMeta = useMemo(
    () => CERT_COMPANIES.find((c) => c.id === cert.companyId) ?? CERT_COMPANIES[0],
    [cert.companyId],
  );
  const domainNames = useMemo(() => cert.domains.map((d) => d.name), [cert]);

  useSeo({
    title: `${cert.company} ${cert.title} (${cert.examCode}) Training — Tech Journal`,
    description: cert.description,
    path: forcedSlug ? '/snowflake-exam' : `/certifications/${cert.slug}`,
  });

  const user = useAuth();
  const [bank, setBank] = useState<CertQuestion[]>([]);
  const [loadingBank, setLoadingBank] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [stats, setStats] = useState<LocalCertStats>(() => loadCertStats(cert));

  // Hub UI state
  const [hubTab, setHubTab] = useState<HubTab>('domains');
  const [showAllSets, setShowAllSets] = useState(false);
  const [studyDomain, setStudyDomain] = useState<string>('All');
  const [studyDifficulty, setStudyDifficulty] = useState<'All' | QuestionDifficulty>('All');
  const [studySubDomain, setStudySubDomain] = useState<string>('All');
  const [studySourceFilter, setStudySourceFilter] = useState<'all' | 'master'>('all');
  const [studyFilter, setStudyFilter] = useState<'all' | 'unseen' | 'wrong' | 'bookmarked' | 'multi'>('all');
  const [studyQuery, setStudyQuery] = useState('');
  const [studyPage, setStudyPage] = useState(1);
  const [studyPicks, setStudyPicks] = useState<Record<string, number[]>>({});
  const [studyRevealed, setStudyRevealed] = useState<Record<string, boolean>>({});
  const [pastAttempts, setPastAttempts] = useState<SavedAttempt[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  // Custom Exam Builder state
  const [builderDomains, setBuilderDomains] = useState<string[]>(() => domainNames);
  const [builderDifficulties, setBuilderDifficulties] = useState<QuestionDifficulty[]>([...DIFFICULTY_LEVELS]);
  const [builderCount, setBuilderCount] = useState<15 | 25 | 50 | 100>(25);
  const [builderMode, setBuilderMode] = useState<SessionMode>('practice');
  const [builderFocus, setBuilderFocus] = useState<BuilderFocus>('balanced');

  // Active Quiz / Proctored Exam session state
  const [stage, setStage] = useState<ActiveStage>('hub');
  const [sessionId, setSessionId] = useState(`${cert.historySlugPrefix}-set-1`);
  const [sessionTitle, setSessionTitle] = useState(`${cert.shortTitle} Mock Exam`);
  const [sessionMode, setSessionMode] = useState<SessionMode>('proctored');
  const [sessionQuestions, setSessionQuestions] = useState<CertQuestion[]>([]);
  const [sessionDurationSec, setSessionDurationSec] = useState(cert.mockDurationMinutes * 60);
  const [passingPct, setPassingPct] = useState(cert.passPct);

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
  const [showCertModal, setShowCertModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [examResult, setExamResult] = useState<{
    score: number;
    total: number;
    pct: number;
    passed: boolean;
    elapsedSec: number;
    integrity: 'practice' | 'verified_clean' | 'warnings' | 'flagged';
  } | null>(null);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      for (const t of streamRef.current.getTracks()) t.stop();
      streamRef.current = null;
    }
    setWebcamEnabled(false);
  }, []);

  // Reset per-certification state whenever switching between certifications
  useEffect(() => {
    stopCamera();
    setStage('hub');
    setHubTab('domains');
    setShowAllSets(false);
    setStudyDomain('All');
    setStudyDifficulty('All');
    setStudySubDomain('All');
    setStudySourceFilter('all');
    setStudyFilter('all');
    setStudyQuery('');
    setStudyPage(1);
    setStudyPicks({});
    setStudyRevealed({});
    setBuilderDomains(cert.domains.map((d) => d.name));
    setBuilderDifficulties([...DIFFICULTY_LEVELS]);
    setStats(loadCertStats(cert));
    setExamResult(null);
    setLoadError(null);
  }, [cert, stopCamera]);

  const loadHistory = useCallback(async () => {
    if (!user) return;
    setLoadingHistory(true);
    try {
      const res = await fetch('/api/quiz', { credentials: 'include' });
      if (!res.ok) return;
      const data = (await res.json()) as { attempts?: SavedAttempt[] };
      const filtered = (data.attempts ?? []).filter((a) =>
        cert.slug === 'snowflake-core-cof-c03'
          ? a.topic_slug?.startsWith('snowflake') || a.topic_slug?.startsWith(cert.historySlugPrefix)
          : a.topic_slug?.startsWith(cert.historySlugPrefix),
      );
      setPastAttempts(filtered);
    } catch {
      // Ignore history fetch errors silently
    } finally {
      setLoadingHistory(false);
    }
  }, [user, cert.slug, cert.historySlugPrefix]);

  useEffect(() => {
    if (!certExists) return;
    let cancelled = false;
    setLoadingBank(true);
    fetch(cert.dataUrl)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<CertQuestion[]>;
      })
      .then((data) => {
        if (!cancelled) {
          setBank(data);
          setLoadingBank(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setLoadError(`Unable to load the ${cert.examCode} preparation bank. Please refresh.`);
          setLoadingBank(false);
        }
      });
    if (user) {
      void loadHistory();
    } else {
      setPastAttempts([]);
    }
    return () => {
      cancelled = true;
    };
  }, [user, cert.dataUrl, cert.examCode, certExists, loadHistory]);

  const persistStats = useCallback(
    (updater: (prev: LocalCertStats) => LocalCertStats) => {
      setStats((prev) => {
        const next = updater(prev);
        saveCertStats(cert.storageKey, next);
        return next;
      });
    },
    [cert.storageKey],
  );

  const toggleBookmark = (qId: string) => {
    persistStats((prev) => {
      const exists = prev.bookmarks.includes(qId);
      return {
        ...prev,
        bookmarks: exists ? prev.bookmarks.filter((id) => id !== qId) : [...prev.bookmarks, qId],
      };
    });
  };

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

  const prepareSession = (opts: {
    id: string;
    title: string;
    questions: CertQuestion[];
    mode: SessionMode;
    durationMinutes: number;
    passPct: number;
  }) => {
    if (opts.questions.length === 0) return;
    if (opts.mode === 'proctored' && !user) {
      openAuthModal('signin');
      return;
    }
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

      let loggedCertMistakes = 0;
      for (const q of sessionQuestions) {
        const picked = answers[q.id] ?? [];
        const ok = sameAnswerSet(picked, q.correctIndices);
        if (ok) score += 1;
        if (picked.length > 0) {
          answeredUpdates[q.id] = { correct: ok, picked };
          if (!ok && loggedCertMistakes < 5) {
            loggedCertMistakes += 1;
            recordMistake(
              {
                source: 'cert',
                title: `${cert.examCode}: ${q.question.slice(0, 72)}${q.question.length > 72 ? '...' : ''}`,
                category: q.domain,
                symptom: `Missed question in ${q.domain}`,
                rootCauseTag: 'Conceptual Gap',
                preventionRule: q.explanation?.slice(0, 220) || 'Review certification domain documentation.',
                route: `/certifications/${cert.slug}`,
              },
              user?.id,
            );
          }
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
          void loadHistory();
        } catch {
          // Non-blocking save
        }
      }

      recordDailyActivity(
        {
          kind: 'cert-exam',
          title: `${cert.examCode}: ${sessionTitle}`,
          subtitle: `${sessionMode === 'proctored' ? 'Proctored Exam' : 'Practice Exam'} · ${passed ? 'Passed' : 'Completed'}`,
          meta: `${pct}% (${score}/${total})`,
          route: `/certifications/${cert.slug}`,
        },
        user?.id,
      );

      setExamResult({ score, total, pct, passed, elapsedSec, integrity });
      setStage('report');
      setSubmitting(false);
    },
    [
      answers,
      loadHistory,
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

  // Keyboard shortcuts during active exam (1-4 pick option, Left/Right navigate, F flag)
  useEffect(() => {
    if (stage !== 'exam' || showSubmitModal || needsFullscreen || sessionQuestions.length === 0) return;
    const onShortcut = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      const cur = sessionQuestions[currentIdx];
      if (!cur) return;

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        setCurrentIdx((c) => Math.min(sessionQuestions.length - 1, c + 1));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setCurrentIdx((c) => Math.max(0, c - 1));
      } else if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        setFlagged((p) => ({ ...p, [cur.id]: !p[cur.id] }));
      } else if (/^[1-9]$/.test(e.key)) {
        const idx = Number(e.key) - 1;
        if (idx < cur.options.length) {
          e.preventDefault();
          setAnswers((prev) => {
            const picked = prev[cur.id] ?? [];
            if (cur.multiSelect) {
              return {
                ...prev,
                [cur.id]: picked.includes(idx) ? picked.filter((x) => x !== idx) : [...picked, idx],
              };
            }
            return { ...prev, [cur.id]: [idx] };
          });
        }
      }
    };
    window.addEventListener('keydown', onShortcut);
    return () => window.removeEventListener('keydown', onShortcut);
  }, [stage, showSubmitModal, needsFullscreen, sessionQuestions, currentIdx]);

  const domainBreakdown = useMemo(() => {
    return cert.domains.map((dom) => {
      const qs = bank.filter((q) => q.domain === dom.name);
      const attempted = qs.filter((q) => Boolean(stats.answered[q.id])).length;
      const correct = qs.filter((q) => stats.answered[q.id]?.correct).length;
      const accuracy = attempted > 0 ? Math.round((correct / attempted) * 100) : 0;
      return {
        domain: dom.name,
        label: dom.label,
        weight: dom.weight,
        summary: dom.summary,
        subtopics: dom.subtopics,
        total: qs.length,
        attempted,
        correct,
        accuracy,
      };
    });
  }, [bank, cert.domains, stats.answered]);

  const estimatedReadiness = useMemo(() => {
    const attemptedDomains = domainBreakdown.filter((d) => d.attempted > 0);
    if (attemptedDomains.length === 0) return 0;
    const totalWeight = attemptedDomains.reduce((sum, d) => sum + d.weight, 0);
    const weightedPct = attemptedDomains.reduce((sum, d) => sum + d.accuracy * d.weight, 0) / totalWeight;
    return Math.round((weightedPct / 100) * cert.scaledMax);
  }, [domainBreakdown, cert.scaledMax]);

  const weakestDomain = useMemo(() => {
    const attempted = domainBreakdown.filter((d) => d.attempted > 0);
    if (attempted.length === 0) return null;
    return [...attempted].sort((a, b) => a.accuracy - b.accuracy)[0];
  }, [domainBreakdown]);

  const adaptivePool = useMemo(() => {
    const targetCount = Math.min(20, bank.length);
    const missed = bank.filter((q) => stats.answered[q.id] && !stats.answered[q.id].correct);
    const seenIds = new Set(missed.map((q) => q.id));
    if (missed.length >= targetCount) return shuffleSlice(missed, targetCount);
    const weakDomQs = weakestDomain
      ? bank.filter((q) => q.domain === weakestDomain.domain && !seenIds.has(q.id))
      : [];
    const combined = [...missed, ...shuffleSlice(weakDomQs, targetCount - missed.length)];
    if (combined.length >= targetCount) return shuffleSlice(combined, targetCount);
    const fallback = bank.filter((q) => !seenIds.has(q.id) && !combined.some((c) => c.id === q.id));
    return shuffleSlice([...combined, ...fallback], targetCount);
  }, [bank, stats.answered, weakestDomain]);

  const hasDifficulty = useMemo(() => bank.some((q) => Boolean(q.difficulty)), [bank]);
  const hasMasterBank = useMemo(() => bank.some((q) => q.id.startsWith('sp-mb-')), [bank]);

  const difficultyCounts = useMemo(() => {
    const counts: Record<QuestionDifficulty, number> = {
      Easy: 0,
      Medium: 0,
      Hard: 0,
      'Very Hard': 0,
    };
    for (const q of bank) {
      if (q.difficulty) counts[q.difficulty] += 1;
    }
    return counts;
  }, [bank]);

  const availableSubDomains = useMemo(() => {
    const subs = new Set<string>();
    for (const q of bank) {
      if (!q.subDomain) continue;
      if (studyDomain !== 'All' && q.domain !== studyDomain) continue;
      subs.add(q.subDomain);
    }
    return Array.from(subs).sort();
  }, [bank, studyDomain]);

  const builderPool = useMemo(() => {
    const activeDoms = new Set(builderDomains);
    const activeDiffs = new Set(builderDifficulties);
    return bank.filter((q) => {
      if (!activeDoms.has(q.domain)) return false;
      if (hasDifficulty && q.difficulty && !activeDiffs.has(q.difficulty)) return false;
      if (builderFocus === 'multi') return q.multiSelect;
      if (builderFocus === 'wrong') return Boolean(stats.answered[q.id] && !stats.answered[q.id].correct);
      if (builderFocus === 'unseen') return !stats.answered[q.id];
      if (builderFocus === 'master') return q.id.startsWith('sp-mb-');
      return true;
    });
  }, [bank, builderDomains, builderDifficulties, builderFocus, hasDifficulty, stats.answered]);

  const trainingSets = useMemo(() => {
    const sliceSize = bank.length > 250 ? 50 : 25;
    const sets: Array<{ id: string; title: string; questions: CertQuestion[] }> = [];
    for (let i = 0; i < bank.length; i += sliceSize) {
      const slice = bank.slice(i, i + sliceSize);
      const setNum = Math.floor(i / sliceSize) + 1;
      sets.push({
        id: `${cert.historySlugPrefix}-set-${setNum}`,
        title: `Practice Module ${setNum}`,
        questions: slice,
      });
    }
    return sets;
  }, [bank, cert.historySlugPrefix]);

  const studyDifficultyCounts = useMemo(() => {
    const counts: Record<'All' | QuestionDifficulty, number> = {
      All: 0,
      Easy: 0,
      Medium: 0,
      Hard: 0,
      'Very Hard': 0,
    };
    for (const item of bank) {
      if (studyDomain !== 'All' && item.domain !== studyDomain) continue;
      if (studySourceFilter === 'master' && !item.id.startsWith('sp-mb-')) continue;
      if (studySubDomain !== 'All' && item.subDomain !== studySubDomain) continue;
      counts.All += 1;
      if (item.difficulty) counts[item.difficulty] += 1;
    }
    return counts;
  }, [bank, studyDomain, studySourceFilter, studySubDomain]);

  const filteredStudy = useMemo(() => {
    const q = studyQuery.trim().toLowerCase();
    return bank.filter((item) => {
      if (studyDomain !== 'All' && item.domain !== studyDomain) return false;
      if (studyDifficulty !== 'All' && item.difficulty !== studyDifficulty) return false;
      if (studySubDomain !== 'All' && item.subDomain !== studySubDomain) return false;
      if (studySourceFilter === 'master' && !item.id.startsWith('sp-mb-')) return false;
      if (studyFilter === 'unseen' && stats.answered[item.id]) return false;
      if (studyFilter === 'wrong' && (!stats.answered[item.id] || stats.answered[item.id].correct)) return false;
      if (studyFilter === 'bookmarked' && !stats.bookmarks.includes(item.id)) return false;
      if (studyFilter === 'multi' && !item.multiSelect) return false;
      if (!q) return true;
      return (
        item.question.toLowerCase().includes(q) ||
        item.explanation.toLowerCase().includes(q) ||
        item.domain.toLowerCase().includes(q) ||
        (item.subDomain?.toLowerCase().includes(q) ?? false) ||
        (item.examTip?.toLowerCase().includes(q) ?? false) ||
        (item.tags?.some((t) => t.toLowerCase().includes(q)) ?? false)
      );
    });
  }, [
    bank,
    studyDomain,
    studyDifficulty,
    studySubDomain,
    studySourceFilter,
    studyFilter,
    studyQuery,
    stats.answered,
    stats.bookmarks,
  ]);

  const totalStudyPages = Math.max(1, Math.ceil(filteredStudy.length / STUDY_PAGE_SIZE));
  const pagedStudy = useMemo(() => {
    const start = (studyPage - 1) * STUDY_PAGE_SIZE;
    return filteredStudy.slice(start, start + STUDY_PAGE_SIZE);
  }, [filteredStudy, studyPage]);

  const answeredTotal = Object.keys(stats.answered).length;
  const correctTotal = Object.values(stats.answered).filter((a) => a.correct).length;
  const overallAccuracy = answeredTotal > 0 ? Math.round((correctTotal / answeredTotal) * 100) : 0;

  if (!certExists) {
    return (
      <div className="mx-auto max-w-xl py-20 text-center">
        <h1 className="text-3xl font-semibold text-apple-text">Certification not found</h1>
        <p className="mt-2 text-sm text-apple-gray">Choose any vendor certification track from the hub.</p>
        <Link to="/certifications" className="btn btn-primary mt-6">
          Browse Certifications Hub <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  if (loadingBank) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 text-sm text-apple-gray">
        <Loader2 className="h-7 w-7 animate-spin text-apple-blue" />
        <p>Loading {cert.title} ({cert.examCode}) domains &amp; explanations...</p>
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

  // PRE-CHECK SCREEN (Proctored Exam Verification)
  if (stage === 'precheck') {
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
          <ArrowLeft className="h-3.5 w-3.5" /> Back to {cert.shortTitle} Hub
        </button>

        <div className="mt-5 overflow-hidden rounded-[2rem] border border-black/[0.06] bg-white shadow-sm">
          <div className="bg-[#141417] p-7 text-white sm:p-9">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold text-[#2997ff]">
              <ShieldCheck className="h-3.5 w-3.5" /> {cert.company} · {cert.examCode} Exam Simulator
            </span>
            <h1 className="mt-3 text-2xl font-semibold sm:text-3xl">{sessionTitle}</h1>
            <p className="mt-1.5 text-xs text-white/70 sm:text-sm">
              {sessionQuestions.length} Questions · {Math.round(sessionDurationSec / 60)} Minutes · Passing Score{' '}
              {passingPct}% ({toScaled(passingPct, cert)}/{cert.scaledMax})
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
                I agree to complete this {cert.examCode} exam under strict proctoring conditions.
              </label>

              <button
                type="button"
                disabled={!agreed}
                onClick={() => void launchProctoredNow()}
                className="btn btn-primary !py-3 text-sm disabled:cursor-not-allowed disabled:opacity-50"
              >
                Launch Proctored {cert.examCode} Exam <ArrowRight className="h-4 w-4" />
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
              {user && (
                <p className="mt-2 text-[11px] text-apple-gray">
                  Candidate: <strong>{user.name}</strong> ({user.email})
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // REPORT SCREEN (Scaled Scorecard + Domain Breakdown + Explanations)
  if (stage === 'report' && examResult) {
    const scaled = toScaled(examResult.pct, cert);
    const perDomain = domainNames
      .map((dom) => {
        const subset = sessionQuestions.filter((q) => q.domain === dom);
        if (subset.length === 0) return null;
        const right = subset.filter((q) => sameAnswerSet(answers[q.id] ?? [], q.correctIndices)).length;
        return { domain: dom, right, total: subset.length, pct: Math.round((right / subset.length) * 100) };
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x));

    return (
      <div className="mx-auto max-w-5xl space-y-8 py-8 pb-20">
        <CertificateCardModal
          open={showCertModal}
          onClose={() => setShowCertModal(false)}
          candidateName={user?.name || 'Tech Journal Candidate'}
          title={`${cert.company} ${cert.title}`}
          subtitle={`${cert.examCode} · ${sessionTitle}`}
          scoreText={`${scaled}/${cert.scaledMax} (${examResult.pct}%)`}
          integrityLabel={
            examResult.integrity === 'verified_clean'
              ? 'Proctored Clean'
              : sessionMode === 'proctored'
                ? 'Proctored Pass'
                : 'Practice Mastery'
          }
          issuedDate={new Date().toISOString().slice(0, 10)}
        />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setStage('hub')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-apple-blue hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to {cert.shortTitle} Hub
          </button>
          <div className="flex flex-wrap items-center gap-2">
            {examResult.passed && (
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
                  {examResult.passed ? `PASSED ${cert.examCode}` : 'NEEDS MORE PRACTICE'}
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
              <p className="text-xs font-semibold uppercase tracking-wider text-apple-gray">
                {cert.examCode} Score
              </p>
              <p className={`mt-1 text-4xl font-bold ${examResult.passed ? 'text-[#248a3d]' : 'text-[#c93400]'}`}>
                {scaled}{' '}
                <span className="text-lg font-medium text-apple-gray">/ {cert.scaledMax}</span>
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
                    <span className={`font-bold ${d.pct >= passingPct ? 'text-[#248a3d]' : 'text-[#c93400]'}`}>
                      {d.pct}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {hasDifficulty && (
            <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {DIFFICULTY_LEVELS.map((lvl) => {
                const subset = sessionQuestions.filter((q) => q.difficulty === lvl);
                if (subset.length === 0) return null;
                const right = subset.filter((q) => sameAnswerSet(answers[q.id] ?? [], q.correctIndices)).length;
                const pct = Math.round((right / subset.length) * 100);
                return (
                  <div key={lvl} className="rounded-2xl bg-white/90 p-3 text-xs shadow-sm">
                    <div className="flex items-center justify-between">
                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${DIFFICULTY_META[lvl].badgeCls}`}>
                        {lvl}
                      </span>
                      <span className={`font-bold ${pct >= passingPct ? 'text-[#248a3d]' : 'text-[#c93400]'}`}>
                        {pct}%
                      </span>
                    </div>
                    <p className="mt-1.5 text-[11px] text-apple-gray">
                      {right} / {subset.length} correct
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold">Question Review &amp; Detailed Explanations</h2>
          {sessionQuestions.map((q, idx) => {
            const picked = answers[q.id] ?? [];
            const isCorrect = sameAnswerSet(picked, q.correctIndices);
            return (
              <div key={q.id} className="rounded-3xl border border-black/[0.06] bg-white p-6 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-apple-gray">
                    <span>Question {idx + 1}</span>
                    <span className="rounded-full bg-apple-bg px-2.5 py-0.5 font-semibold text-apple-text">
                      {q.domain}
                    </span>
                    {q.difficulty && (
                      <span className={`rounded-full px-2.5 py-0.5 font-semibold ${DIFFICULTY_META[q.difficulty].badgeCls}`}>
                        {q.difficulty}
                      </span>
                    )}
                    {q.subDomain && (
                      <span className="rounded-full bg-[#f0f7ff] px-2.5 py-0.5 font-medium text-apple-blue">
                        {q.subDomain}
                      </span>
                    )}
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
                <p className="mt-2 font-semibold text-apple-text">
                  <RichExamText text={q.question} />
                </p>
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
                        <strong>{String.fromCharCode(65 + optIdx)}.</strong> <RichExamText text={opt} />
                      </div>
                    );
                  })}
                </div>
                <div className="mt-3 space-y-2">
                  <p className="rounded-2xl bg-[#f5f9ff] px-4 py-3 text-xs leading-relaxed text-apple-text">
                    <strong className="text-apple-blue">Explanation:</strong> <RichExamText text={q.explanation} />
                  </p>
                  {q.examTip && (
                    <p className="flex items-start gap-2 rounded-2xl bg-[#fff8eb] px-4 py-2.5 text-xs leading-relaxed text-[#7c4a03]">
                      <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#d97706]" />
                      <span>
                        <strong>Exam Tip:</strong> <RichExamText text={q.examTip} />
                      </span>
                    </p>
                  )}
                </div>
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
        <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-2.5 border-b border-black/[0.08] bg-[#141417] px-3.5 py-2.5 text-white sm:gap-3 sm:px-5 sm:py-3.5">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            {sessionMode === 'proctored' ? (
              <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#ff375f] px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-wider text-white sm:px-3 sm:text-[11px]">
                <span className="h-2 w-2 animate-pulse rounded-full bg-white" /> PROCTORED {cert.examCode}
              </span>
            ) : (
              <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-apple-blue px-2.5 py-1 text-[10.5px] font-bold uppercase text-white sm:px-3 sm:text-[11px]">
                {cert.examCode} TRAINING
              </span>
            )}
            <span className="hidden truncate text-sm font-semibold sm:inline">{sessionTitle}</span>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 font-mono text-xs font-bold sm:px-3.5 sm:py-1.5">
              <Clock className="h-3.5 w-3.5" /> {formatClock(secondsLeft)}
            </div>
            {sessionMode === 'proctored' && (
              <div
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold sm:px-3 sm:py-1.5 ${
                  violations > 0 ? 'bg-[#fff3e0] text-[#b86e00]' : 'bg-white/10 text-[#30d158]'
                }`}
              >
                <AlertTriangle className="h-3.5 w-3.5" /> {violations}/{MAX_VIOLATIONS}
              </div>
            )}
            {sessionMode === 'proctored' && webcamEnabled && (
              <div className="hidden h-9 w-16 overflow-hidden rounded-lg border border-white/25 bg-black sm:block">
                <video ref={pipVideoRef} autoPlay muted playsInline className="h-full w-full object-cover" />
              </div>
            )}
            <button
              type="button"
              onClick={() => setShowSubmitModal(true)}
              className="rounded-full bg-[#30d158] px-3.5 py-1.5 text-xs font-bold text-[#0b2e13] sm:px-4"
            >
              Finish &amp; Grade
            </button>
          </div>
        </header>

        {proctorBanner && (
          <div className="bg-[#fff3e0] px-5 py-2 text-center text-xs font-semibold text-[#9a5500]">{proctorBanner}</div>
        )}

        <div className="mx-auto grid w-full max-w-6xl flex-1 gap-4 p-3.5 sm:gap-6 sm:p-8 lg:grid-cols-12">
          <div className="min-w-0 space-y-4 sm:space-y-5 lg:col-span-8">
            <div className="rounded-3xl border border-black/[0.06] bg-white p-4 shadow-sm sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-bold text-apple-blue">
                    Question {currentIdx + 1} of {sessionQuestions.length}
                  </span>
                  <span className="rounded-full bg-apple-bg px-2.5 py-0.5 font-semibold text-apple-text">
                    {q.domain}
                  </span>
                  {q.difficulty && (
                    <span className={`rounded-full px-2.5 py-0.5 font-semibold ${DIFFICULTY_META[q.difficulty].badgeCls}`}>
                      {q.difficulty}
                    </span>
                  )}
                  {q.subDomain && (
                    <span className="hidden rounded-full bg-[#f0f7ff] px-2.5 py-0.5 font-medium text-apple-blue sm:inline-block">
                      {q.subDomain}
                    </span>
                  )}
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

              <h2 className="mt-4 break-words text-base font-semibold leading-snug text-apple-text sm:text-xl">
                <RichExamText text={q.question} />
              </h2>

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
                      <span className="leading-relaxed">
                        <RichExamText text={opt} />
                      </span>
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
                    <div className="space-y-2">
                      <div className="rounded-2xl bg-[#f5f9ff] p-4 text-xs leading-relaxed text-apple-text">
                        <strong className="text-apple-blue">Explanation:</strong> <RichExamText text={q.explanation} />
                      </div>
                      {q.examTip && (
                        <div className="flex items-start gap-2 rounded-2xl bg-[#fff8eb] px-4 py-3 text-xs leading-relaxed text-[#7c4a03]">
                          <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#d97706]" />
                          <span>
                            <strong>Exam Tip:</strong> <RichExamText text={q.examTip} />
                          </span>
                        </div>
                      )}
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
                <span className="hidden text-[11px] font-medium text-apple-gray sm:inline">
                  Shortcuts: <kbd className="rounded bg-apple-bg px-1.5 py-0.5 font-mono">1–4</kbd> select ·{' '}
                  <kbd className="rounded bg-apple-bg px-1.5 py-0.5 font-mono">←/→</kbd> navigate ·{' '}
                  <kbd className="rounded bg-apple-bg px-1.5 py-0.5 font-mono">F</kbd> flag
                </span>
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

          <aside className="min-w-0 space-y-5 lg:col-span-4">
            <div className="rounded-3xl border border-black/[0.06] bg-white p-4 shadow-sm sm:p-6">
              <p className="text-xs font-semibold uppercase tracking-wider text-apple-gray">
                Navigator ({answeredCount}/{sessionQuestions.length})
              </p>
              <div className="mt-3 grid max-h-[280px] grid-cols-6 gap-1.5 overflow-y-auto pr-1 sm:max-h-[340px] sm:grid-cols-8 lg:grid-cols-5">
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
                Return to fullscreen to continue your proctored {cert.examCode} session.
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

  // MAIN TRAINING HUB VIEW
  return (
    <div className="space-y-10 py-8 pb-20">
      {!user && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-apple-blue/25 bg-[#f0f7ff] px-5 py-3.5 text-xs">
          <div className="flex items-center gap-2.5 text-apple-text">
            <Lock className="h-4 w-4 shrink-0 text-apple-blue" />
            <span>
              <strong>Practice &amp; Study Open:</strong> Explore all {bank.length.toLocaleString()} {cert.examCode}{' '}
              questions, difficulty filters &amp; cheat sheets freely. <strong>Sign in free</strong> for Proctored Exam credentials.
            </span>
          </div>
          <button type="button" onClick={() => openAuthModal('signin')} className="btn btn-primary !py-1.5 text-xs">
            <UserCheck className="h-3.5 w-3.5" /> Sign In
          </button>
        </div>
      )}
      {/* Hero & Readiness KPIs */}
      <section
        className={`relative overflow-hidden rounded-3xl bg-gradient-to-br ${companyMeta.accentGradient} p-5 text-white shadow-xl sm:rounded-[2rem] sm:p-11`}
      >
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#29b5e8]/25 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-3 text-xs font-semibold">
              <Link to="/certifications" className="inline-flex items-center gap-1.5 text-[#56ccf2] hover:underline">
                <ArrowLeft className="h-3.5 w-3.5" /> Certifications Hub ({cert.company})
              </Link>
              <span className="text-white/30">|</span>
              <Link to="/quiz" className="text-white/75 hover:text-white hover:underline">
                Skill Quizzes
              </Link>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-[#56ccf2]">
                <Sparkles className="h-3.5 w-3.5" /> {cert.company} · {cert.examCode}
              </span>
              <span className="rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-white/85">
                {cert.level}
              </span>
              <span className="rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-white/90">
                {bank.length.toLocaleString()} Questions
              </span>
              {hasMasterBank && (
                <span className="rounded-full bg-[#30d158]/20 px-3 py-1.5 text-xs font-semibold text-[#7ee787]">
                  Includes 2,000 Master Bank Scenarios
                </span>
              )}
              {cert.prerequisite && (
                <span className="rounded-full bg-[#fff3e0]/15 px-3 py-1.5 text-xs font-medium text-[#ffd180]">
                  {cert.prerequisite}
                </span>
              )}
            </div>
            <h1 className="mt-3 text-3xl font-semibold leading-[1.08] tracking-tight sm:text-5xl">
              {cert.title}.
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-white/80 sm:text-base">{cert.description}</p>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() =>
                  prepareSession({
                    id: `${cert.historySlugPrefix}-mock`,
                    title: `${cert.shortTitle} Proctored Mock Exam`,
                    questions: buildWeightedExam(bank, cert, cert.mockQuestionCount),
                    mode: 'proctored',
                    durationMinutes: cert.mockDurationMinutes,
                    passPct: cert.passPct,
                  })
                }
                className="inline-flex items-center gap-2 rounded-full bg-[#29b5e8] px-6 py-3 text-sm font-bold text-[#06182c] transition hover:opacity-90"
              >
                <ShieldCheck className="h-4 w-4" /> Start {cert.examCode} Proctored Mock ({cert.mockQuestionCount}-Q)
              </button>
              <button
                type="button"
                onClick={() =>
                  prepareSession({
                    id: `${cert.historySlugPrefix}-sprint-30`,
                    title: `${cert.examCode} Quick Proctored Sprint`,
                    questions: buildWeightedExam(bank, cert, 30),
                    mode: 'proctored',
                    durationMinutes: 35,
                    passPct: cert.passPct,
                  })
                }
                className="inline-flex items-center gap-2 rounded-full bg-white/10 px-5 py-3 text-sm font-semibold text-white hover:bg-white/20"
              >
                <Target className="h-4 w-4" /> Quick Proctored Sprint
              </button>
              <button
                type="button"
                onClick={() =>
                  prepareSession({
                    id: `${cert.historySlugPrefix}-adaptive`,
                    title: weakestDomain
                      ? `Adaptive Weak-Spot Drill (${weakestDomain.domain})`
                      : `${cert.examCode} Adaptive Weak-Spot Drill`,
                    questions: adaptivePool,
                    mode: 'practice',
                    durationMinutes: 25,
                    passPct: cert.passPct,
                  })
                }
                className="inline-flex items-center gap-2 rounded-full bg-white/10 px-5 py-3 text-sm font-semibold text-[#56ccf2] hover:bg-white/20"
              >
                <TrendingUp className="h-4 w-4" /> Adaptive Weak-Spot Drill
              </button>
            </div>

            {hasDifficulty && (
              <div className="mt-5 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-white/65">
                  <Flame className="h-3.5 w-3.5 text-[#56ccf2]" /> Solve by Difficulty:
                </span>
                {DIFFICULTY_LEVELS.map((lvl) => {
                  const pool = bank.filter((q) => q.difficulty === lvl);
                  if (pool.length === 0) return null;
                  return (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() =>
                        prepareSession({
                          id: `${cert.historySlugPrefix}-diff-${lvl.toLowerCase().replace(/\s+/g, '-')}`,
                          title: `${cert.examCode} · ${lvl} Practice Drill (25-Q)`,
                          questions: shuffleSlice(pool, Math.min(25, pool.length)),
                          mode: 'practice',
                          durationMinutes: 30,
                          passPct: cert.passPct,
                        })
                      }
                      className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-white/20"
                    >
                      <span>{lvl}</span>
                      <span className="font-mono text-[11px] text-[#56ccf2]">{pool.length.toLocaleString()}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="space-y-3 sm:shrink-0 lg:w-72">
            <div className="rounded-2xl bg-white/[0.08] p-4">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-white/80">Est. {cert.examCode} Readiness</span>
                <span className="font-mono font-bold text-[#56ccf2]">
                  {answeredTotal > 0 ? `${estimatedReadiness} / ${cert.scaledMax}` : 'Unrated'}
                </span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/15">
                <div
                  className={`h-full rounded-full transition-all ${
                    estimatedReadiness >= cert.passScaledTarget ? 'bg-[#30d158]' : 'bg-[#29b5e8]'
                  }`}
                  style={{ width: `${Math.min(100, Math.round((estimatedReadiness / cert.scaledMax) * 100))}%` }}
                />
              </div>
              <p className="mt-1.5 text-[11px] text-white/65">
                Passing target: {cert.passScaledTarget} / {cert.scaledMax}
                {weakestDomain ? ` · Focus: ${weakestDomain.domain}` : ''}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div className="rounded-2xl bg-white/[0.08] p-3 text-center">
                <p className="text-xl font-bold">{Object.keys(stats.setsCompleted).length}</p>
                <p className="text-[11px] text-white/75">Modules</p>
              </div>
              <div className="rounded-2xl bg-white/[0.08] p-3 text-center">
                <p className="text-xl font-bold text-[#56ccf2]">{answeredTotal}</p>
                <p className="text-[11px] text-white/75">Practiced</p>
              </div>
              <div className="rounded-2xl bg-white/[0.08] p-3 text-center">
                <p className="text-xl font-bold text-[#30d158]">{overallAccuracy}%</p>
                <p className="text-[11px] text-white/75">Accuracy</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Mode Switch Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4">
        <div className="no-scrollbar flex w-full gap-1 overflow-x-auto rounded-2xl bg-apple-bg p-1 sm:w-auto sm:flex-wrap sm:rounded-full">
          {([
            ['domains', `${cert.examCode} Domains`],
            ['builder', 'Custom Builder'],
            ['sets', 'Practice Sets'],
            ['study', 'Topic Explorer'],
            ['reference', 'Cheat Sheet'],
            ['history', 'Attempt History'],
          ] as const).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setHubTab(key)}
              className={`shrink-0 whitespace-nowrap rounded-full px-3.5 py-2 text-xs font-semibold transition sm:px-4 ${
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
                id: `${cert.historySlugPrefix}-bookmarks`,
                title: `${cert.examCode} Saved Bookmarks Review`,
                questions: bank.filter((q) => stats.bookmarks.includes(q.id)),
                mode: 'practice',
                durationMinutes: 45,
                passPct: cert.passPct,
              })
            }
            className="inline-flex items-center gap-1.5 rounded-full bg-[#e8f1fd] px-4 py-2 text-xs font-semibold text-apple-blue"
          >
            <Bookmark className="h-3.5 w-3.5" /> Review Saved Bookmarks
          </button>
        )}
      </div>

      {/* Unified Certification Syllabus Domains */}
      {hubTab === 'domains' && (
        <section className="space-y-5">
          <div className="rounded-3xl border border-black/[0.06] bg-white p-6 shadow-sm">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-apple-blue">
                  Official {cert.examCode} Exam Blueprint
                </p>
                <h2 className="mt-1 text-xl font-semibold text-apple-text">
                  All {cert.domains.length} {cert.shortTitle} Syllabus Domains
                </h2>
                <p className="mt-1 text-xs text-apple-gray">
                  Drill an entire domain or select any syllabus subtopic below for a focused 15-question micro-drill.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {cert.domains.map((dom) => (
                  <span
                    key={dom.name}
                    className="rounded-full bg-apple-bg px-3 py-1 text-[11px] font-semibold text-apple-text"
                  >
                    {dom.name.split('&')[0].trim()} · {dom.weight}%
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            {domainBreakdown.map((d) => (
              <div
                key={d.domain}
                className="flex flex-col justify-between rounded-3xl border border-black/[0.06] bg-white p-6 shadow-sm"
              >
                <div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold uppercase tracking-wider text-apple-blue">{d.label}</span>
                    <span
                      className={`font-semibold ${
                        d.attempted > 0
                          ? d.accuracy >= cert.passPct
                            ? 'text-[#248a3d]'
                            : 'text-[#b86e00]'
                          : 'text-apple-gray'
                      }`}
                    >
                      {d.attempted > 0 ? `${d.accuracy}% mastery` : 'Ready to drill'}
                    </span>
                  </div>
                  <h3 className="mt-2 text-xl font-semibold text-apple-text">{d.domain}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-apple-gray">{d.summary}</p>

                  <div className="mt-3 h-2 overflow-hidden rounded-full bg-apple-bg">
                    <div
                      className="h-full rounded-full bg-apple-blue transition-all"
                      style={{ width: `${d.total > 0 ? Math.round((d.attempted / d.total) * 100) : 0}%` }}
                    />
                  </div>

                  {hasDifficulty && (
                    <div className="mt-3 flex flex-wrap items-center gap-1.5">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-apple-gray">
                        By Difficulty:
                      </span>
                      {DIFFICULTY_LEVELS.map((lvl) => {
                        const pool = bank.filter((q) => q.domain === d.domain && q.difficulty === lvl);
                        if (pool.length === 0) return null;
                        return (
                          <button
                            key={lvl}
                            type="button"
                            onClick={() =>
                              prepareSession({
                                id: `${cert.historySlugPrefix}-dom-${d.domain.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${lvl.toLowerCase().replace(/\s+/g, '-')}`,
                                title: `${d.domain} · ${lvl} (15-Q)`,
                                questions: shuffleSlice(pool, Math.min(15, pool.length)),
                                mode: 'practice',
                                durationMinutes: 20,
                                passPct: cert.passPct,
                              })
                            }
                            className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold transition hover:opacity-85 ${DIFFICULTY_META[lvl].badgeCls}`}
                            title={`Launch 15 ${lvl} questions from ${d.domain}`}
                          >
                            {lvl}: {pool.length}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  <div className="mt-4">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-apple-gray">
                      Syllabus Subtopic Drills (15-Q)
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {d.subtopics.map((sub) => (
                        <button
                          key={sub.label}
                          type="button"
                          onClick={() => {
                            const domQs = bank.filter((q) => q.domain === d.domain);
                            const matched = domQs.filter((q) => sub.pattern.test(q.question + ' ' + q.explanation));
                            const fill =
                              matched.length >= 15
                                ? shuffleSlice(matched, 15)
                                : [
                                    ...matched,
                                    ...shuffleSlice(
                                      domQs.filter((q) => !matched.some((m) => m.id === q.id)),
                                      15 - matched.length,
                                    ),
                                  ];
                            prepareSession({
                              id: `${cert.historySlugPrefix}-sub-${sub.label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
                              title: `${d.domain}: ${sub.label}`,
                              questions: shuffleSlice(fill, Math.min(15, fill.length)),
                              mode: 'practice',
                              durationMinutes: 20,
                              passPct: cert.passPct,
                            });
                          }}
                          className="rounded-full border border-black/[0.08] bg-apple-bg/70 px-3 py-1 text-[11px] font-medium text-apple-text transition hover:border-apple-blue/40 hover:bg-[#e8f1fd] hover:text-apple-blue"
                        >
                          {sub.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap gap-2 border-t border-black/[0.05] pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      const domQs = bank.filter((q) => q.domain === d.domain);
                      prepareSession({
                        id: `${cert.historySlugPrefix}-dom-${d.domain.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
                        title: `${d.domain} — 20-Q Sprint`,
                        questions: shuffleSlice(domQs, Math.min(20, domQs.length)),
                        mode: 'practice',
                        durationMinutes: 25,
                        passPct: cert.passPct,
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
                        id: `${cert.historySlugPrefix}-dom-proc-${d.domain.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
                        title: `${d.domain} — Proctored Drill`,
                        questions: shuffleSlice(domQs, Math.min(25, domQs.length)),
                        mode: 'proctored',
                        durationMinutes: 30,
                        passPct: cert.passPct,
                      });
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full bg-apple-bg px-4 py-2 text-xs font-semibold text-apple-text hover:bg-[#e5e5ea]"
                  >
                    <ShieldCheck className="h-3.5 w-3.5 text-apple-blue" /> 25-Q Proctored Drill
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Practice Sets */}
      {hubTab === 'sets' && (
        <div className="space-y-6">
          {hasDifficulty && (
            <section className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-lg font-semibold text-apple-text">
                    Curated {cert.examCode} Difficulty Decks
                  </h2>
                  <p className="text-xs text-apple-gray">
                    Solve progressively from foundational recall up to Very Hard exam-trap scenarios.
                  </p>
                </div>
                {hasMasterBank && (
                  <button
                    type="button"
                    onClick={() => {
                      const mbPool = bank.filter((q) => q.id.startsWith('sp-mb-'));
                      prepareSession({
                        id: `${cert.historySlugPrefix}-master-bank-50`,
                        title: `${cert.examCode} Master Bank Scenario Exam (50-Q)`,
                        questions: buildWeightedExam(mbPool, cert, 50),
                        mode: 'proctored',
                        durationMinutes: 60,
                        passPct: cert.passPct,
                      });
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full bg-apple-text px-4 py-2 text-xs font-semibold text-white hover:bg-apple-blue"
                  >
                    <ShieldCheck className="h-3.5 w-3.5 text-[#56ccf2]" /> 50-Q Master Bank Proctored
                  </button>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {DIFFICULTY_LEVELS.map((lvl) => {
                  const pool = bank.filter((q) => q.difficulty === lvl);
                  if (pool.length === 0) return null;
                  const meta = DIFFICULTY_META[lvl];
                  const drillCount = Math.min(30, pool.length);
                  return (
                    <div
                      key={lvl}
                      className="flex flex-col justify-between rounded-3xl border border-black/[0.06] bg-white p-5 shadow-sm"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${meta.badgeCls}`}>
                            {lvl}
                          </span>
                          <span className="font-mono text-xs font-semibold text-apple-gray">
                            {pool.length.toLocaleString()} Qs
                          </span>
                        </div>
                        <h3 className="mt-2.5 text-base font-semibold text-apple-text">
                          {lvl} · {meta.tagline}
                        </h3>
                        <p className="mt-1 text-xs text-apple-gray">
                          Weighted {drillCount}-Q sprint drawn from {pool.length.toLocaleString()} {lvl.toLowerCase()} items.
                        </p>
                      </div>
                      <div className="mt-4 grid grid-cols-2 gap-2 border-t border-black/[0.05] pt-3">
                        <button
                          type="button"
                          onClick={() =>
                            prepareSession({
                              id: `${cert.historySlugPrefix}-deck-${lvl.toLowerCase().replace(/\s+/g, '-')}-prac`,
                              title: `${cert.examCode} ${lvl} Drill (${drillCount}-Q)`,
                              questions: buildWeightedExam(pool, cert, drillCount),
                              mode: 'practice',
                              durationMinutes: Math.max(25, drillCount),
                              passPct: cert.passPct,
                            })
                          }
                          className="inline-flex items-center justify-center gap-1 rounded-xl bg-apple-bg px-2.5 py-2 text-xs font-semibold text-apple-text hover:bg-[#e5e5ea]"
                        >
                          <Play className="h-3 w-3 text-apple-blue" /> Practice
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            prepareSession({
                              id: `${cert.historySlugPrefix}-deck-${lvl.toLowerCase().replace(/\s+/g, '-')}-proc`,
                              title: `${cert.examCode} ${lvl} Exam (${drillCount}-Q)`,
                              questions: buildWeightedExam(pool, cert, drillCount),
                              mode: 'proctored',
                              durationMinutes: Math.max(25, drillCount),
                              passPct: cert.passPct,
                            })
                          }
                          className="inline-flex items-center justify-center gap-1 rounded-xl bg-apple-text px-2.5 py-2 text-xs font-semibold text-white hover:bg-apple-blue"
                        >
                          <ShieldCheck className="h-3 w-3" /> Proctored
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {(showAllSets ? trainingSets : trainingSets.slice(0, 9)).map((s) => {
              const done = stats.setsCompleted[s.id];
              const isMasterSlice = s.questions.some((q) => q.id.startsWith('sp-mb-'));
              return (
                <div
                  key={s.id}
                  className="flex flex-col justify-between rounded-3xl border border-black/[0.06] bg-white p-6 shadow-sm transition hover:border-apple-blue/35 hover:shadow-md"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="inline-flex items-center gap-1 rounded-full bg-apple-bg px-2.5 py-0.5 font-semibold text-apple-text">
                        <Layers className="h-3 w-3 text-apple-blue" /> {isMasterSlice ? 'Master Bank' : `${cert.examCode} Study Set`}
                      </span>
                      {done && (
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-semibold ${
                            done.pct >= cert.passPct ? 'bg-[#e8f5e9] text-[#248a3d]' : 'bg-[#fff3e0] text-[#b86e00]'
                          }`}
                        >
                          <Award className="h-3 w-3" /> Best: {done.pct}%
                        </span>
                      )}
                    </div>
                    <h2 className="mt-3 text-lg font-semibold text-apple-text">{s.title}</h2>
                    <p className="mt-1 text-xs text-apple-gray">
                      {s.questions.length} scenario &amp; concept checks · Instant review or proctored timer.
                    </p>
                  </div>

                  <div className="mt-5 grid grid-cols-2 gap-2 border-t border-black/[0.05] pt-4">
                    <button
                      type="button"
                      onClick={() =>
                        prepareSession({
                          id: s.id,
                          title: `${cert.examCode} — ${s.title}`,
                          questions: s.questions,
                          mode: 'practice',
                          durationMinutes: Math.max(30, s.questions.length),
                          passPct: cert.passPct,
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
                          title: `${cert.examCode} — ${s.title} (Proctored)`,
                          questions: s.questions,
                          mode: 'proctored',
                          durationMinutes: Math.max(30, s.questions.length),
                          passPct: cert.passPct,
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

      {/* Study Explorer */}
      {hubTab === 'study' && (
        <section className="space-y-5">
          <div className="flex flex-col gap-3 rounded-3xl border border-black/[0.06] bg-white p-4 shadow-sm sm:p-5">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setStudyDomain('All');
                  setStudySubDomain('All');
                  setStudyPage(1);
                }}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                  studyDomain === 'All' ? 'bg-apple-text text-white' : 'bg-apple-bg text-apple-gray'
                }`}
              >
                All Domains
              </button>
              {domainNames.map((dom) => (
                <button
                  key={dom}
                  type="button"
                  onClick={() => {
                    setStudyDomain(dom);
                    setStudySubDomain('All');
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

            {hasDifficulty && (
              <div className="flex flex-wrap items-center gap-1.5 border-t border-black/[0.05] pt-3">
                <span className="mr-1 text-[11px] font-bold uppercase tracking-wider text-apple-gray">
                  Difficulty:
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setStudyDifficulty('All');
                    setStudyPage(1);
                  }}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                    studyDifficulty === 'All' ? 'bg-apple-text text-white' : 'bg-apple-bg/70 text-apple-gray'
                  }`}
                >
                  All ({studyDifficultyCounts.All.toLocaleString()})
                </button>
                {DIFFICULTY_LEVELS.map((lvl) => {
                  const cnt = studyDifficultyCounts[lvl];
                  if (cnt === 0) return null;
                  const active = studyDifficulty === lvl;
                  return (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => {
                        setStudyDifficulty(lvl);
                        setStudyPage(1);
                      }}
                      className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                        active ? DIFFICULTY_META[lvl].activePillCls : DIFFICULTY_META[lvl].badgeCls
                      }`}
                    >
                      {lvl} ({cnt.toLocaleString()})
                    </button>
                  );
                })}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-black/[0.05] pt-3">
              <div className="flex flex-wrap items-center gap-1.5">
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

                {hasMasterBank && (
                  <button
                    type="button"
                    onClick={() => {
                      setStudySourceFilter((s) => (s === 'master' ? 'all' : 'master'));
                      setStudyPage(1);
                    }}
                    className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                      studySourceFilter === 'master'
                        ? 'bg-[#1d1b18] text-[#56ccf2]'
                        : 'bg-[#e8f1fd] text-apple-blue hover:bg-[#d8e8fc]'
                    }`}
                  >
                    Master Bank Only (2,000)
                  </button>
                )}
              </div>

              <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
                {availableSubDomains.length > 0 && (
                  <select
                    value={studySubDomain}
                    onChange={(e) => {
                      setStudySubDomain(e.target.value);
                      setStudyPage(1);
                    }}
                    aria-label="Filter by sub-domain"
                    className="max-w-[230px] truncate rounded-full border border-black/[0.08] bg-apple-bg/60 px-3 py-1.5 text-xs font-medium text-apple-text outline-none focus:border-apple-blue focus:bg-white"
                  >
                    <option value="All">All Sub-domains</option>
                    {availableSubDomains.map((sd) => (
                      <option key={sd} value={sd}>
                        {sd}
                      </option>
                    ))}
                  </select>
                )}

                <div className="relative w-full sm:w-64">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-apple-gray" />
                  <input
                    type="search"
                    value={studyQuery}
                    onChange={(e) => {
                      setStudyQuery(e.target.value);
                      setStudyPage(1);
                    }}
                    placeholder={`Search ${cert.examCode} scenarios or #tags...`}
                    className="w-full rounded-full border border-black/[0.08] bg-apple-bg/60 py-1.5 pl-8 pr-4 text-xs outline-none focus:border-apple-blue focus:bg-white"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-apple-gray">
            <span>
              Showing <strong className="text-apple-text">{filteredStudy.length.toLocaleString()}</strong> matching{' '}
              {cert.examCode} scenarios
              {studyDifficulty !== 'All' ? ` (${studyDifficulty})` : ''}.
            </span>
            {filteredStudy.length > 0 && (
              <button
                type="button"
                onClick={() =>
                  prepareSession({
                    id: `${cert.historySlugPrefix}-filtered-${studyDifficulty.toLowerCase().replace(/\s+/g, '-')}`,
                    title: `Filtered ${cert.examCode} Drill (${studyDifficulty === 'All' ? 'Mixed' : studyDifficulty})`,
                    questions: shuffleSlice(filteredStudy, Math.min(25, filteredStudy.length)),
                    mode: 'practice',
                    durationMinutes: 30,
                    passPct: cert.passPct,
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-full bg-apple-blue px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-apple-bluehover"
              >
                <Play className="h-3 w-3" /> Quiz {Math.min(25, filteredStudy.length)} from Filtered Pool
              </button>
            )}
          </div>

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
                      {q.difficulty && (
                        <span className={`rounded-full px-2.5 py-0.5 font-bold ${DIFFICULTY_META[q.difficulty].badgeCls}`}>
                          {q.difficulty}
                        </span>
                      )}
                      {q.subDomain && (
                        <span className="rounded-full bg-[#f0f7ff] px-2.5 py-0.5 font-medium text-apple-blue">
                          {q.subDomain}
                        </span>
                      )}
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

                  <p className="mt-3 break-words text-sm font-semibold leading-relaxed text-apple-text sm:text-base">
                    <RichExamText text={q.question} />
                  </p>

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
                          <span>
                            <RichExamText text={opt} />
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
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

                    {q.tags && q.tags.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1">
                        <Tag className="h-3 w-3 text-apple-gray" />
                        {q.tags.map((t) => (
                          <button
                            key={t}
                            type="button"
                            onClick={() => {
                              setStudyQuery(t);
                              setStudyPage(1);
                            }}
                            className="rounded-full bg-apple-bg px-2 py-0.5 font-mono text-[10px] text-apple-gray hover:text-apple-blue"
                          >
                            #{t}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {revealed && (
                    <div className="mt-3 space-y-2">
                      <div className="rounded-2xl bg-[#f5f9ff] px-4 py-3 text-xs leading-relaxed text-apple-text">
                        <strong className="text-apple-blue">
                          Answer: {q.correctIndices.map((i) => String.fromCharCode(65 + i)).join(', ')}
                        </strong>
                        {' — '}
                        <RichExamText text={q.explanation} />
                      </div>
                      {q.examTip && (
                        <div className="flex items-start gap-2 rounded-2xl bg-[#fff8eb] px-4 py-2.5 text-xs leading-relaxed text-[#7c4a03]">
                          <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#d97706]" />
                          <span>
                            <strong>Exam Tip:</strong> <RichExamText text={q.examTip} />
                          </span>
                        </div>
                      )}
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

      {/* Custom Exam Builder */}
      {hubTab === 'builder' && (
        <section className="rounded-3xl border border-black/[0.06] bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-black/[0.05] pb-5">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e8f1fd] px-3 py-1 text-[11px] font-bold text-apple-blue">
                <Sliders className="h-3.5 w-3.5" /> Custom {cert.examCode} Session Generator
              </span>
              <h2 className="mt-2.5 text-2xl font-semibold text-apple-text">Build Your Custom Exam</h2>
              <p className="mt-1 text-xs text-apple-gray">
                Select any mix of {cert.examCode} domains, question count, focus filter, and practice vs proctored mode.
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setBuilderDomains([...domainNames])}
                className="rounded-full bg-apple-bg px-3.5 py-1.5 text-xs font-semibold text-apple-text hover:bg-[#e5e5ea]"
              >
                Select All Domains
              </button>
              <button
                type="button"
                onClick={() => setBuilderDomains([])}
                className="rounded-full bg-apple-bg px-3.5 py-1.5 text-xs font-semibold text-apple-gray hover:text-apple-text"
              >
                Clear
              </button>
            </div>
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-7">
              <p className="text-xs font-bold uppercase tracking-wider text-apple-gray">1. Included Domains</p>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {cert.domains.map((dom) => {
                  const active = builderDomains.includes(dom.name);
                  return (
                    <button
                      key={dom.name}
                      type="button"
                      onClick={() =>
                        setBuilderDomains((prev) =>
                          prev.includes(dom.name) ? prev.filter((x) => x !== dom.name) : [...prev, dom.name],
                        )
                      }
                      className={`flex items-start justify-between gap-2 rounded-2xl border p-4 text-left transition ${
                        active ? 'border-apple-blue bg-[#f0f7ff]' : 'border-black/[0.08] bg-white hover:bg-apple-bg/60'
                      }`}
                    >
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-wider text-apple-blue">{dom.label}</p>
                        <p className="mt-1 text-xs font-semibold text-apple-text">{dom.name}</p>
                      </div>
                      <CheckCircle2
                        className={`mt-0.5 h-4 w-4 shrink-0 ${active ? 'text-apple-blue' : 'text-black/15'}`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-5 lg:col-span-5">
              {hasDifficulty && (
                <div>
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-bold uppercase tracking-wider text-apple-gray">
                      2. Difficulty Tiers
                    </p>
                    <button
                      type="button"
                      onClick={() => setBuilderDifficulties([...DIFFICULTY_LEVELS])}
                      className="text-[11px] font-semibold text-apple-blue hover:underline"
                    >
                      All Tiers
                    </button>
                  </div>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    {DIFFICULTY_LEVELS.map((lvl) => {
                      const active = builderDifficulties.includes(lvl);
                      const count = difficultyCounts[lvl];
                      if (count === 0) return null;
                      return (
                        <button
                          key={lvl}
                          type="button"
                          onClick={() =>
                            setBuilderDifficulties((prev) =>
                              prev.includes(lvl) ? prev.filter((x) => x !== lvl) : [...prev, lvl],
                            )
                          }
                          className={`flex items-center justify-between rounded-2xl border px-3 py-2 text-xs font-semibold transition ${
                            active
                              ? `${DIFFICULTY_META[lvl].activePillCls} border-transparent`
                              : 'border-black/[0.08] bg-white text-apple-gray hover:bg-apple-bg/60'
                          }`}
                        >
                          <span>{lvl}</span>
                          <span className="font-mono text-[11px] opacity-85">{count.toLocaleString()}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-apple-gray">
                  {hasDifficulty ? '3. Question Count' : '2. Question Count'}
                </p>
                <div className="mt-2 grid grid-cols-4 gap-2">
                  {([15, 25, 50, 100] as const).map((cnt) => (
                    <button
                      key={cnt}
                      type="button"
                      onClick={() => setBuilderCount(cnt)}
                      className={`rounded-2xl py-2.5 text-xs font-bold transition ${
                        builderCount === cnt
                          ? 'bg-apple-text text-white'
                          : 'bg-apple-bg text-apple-text hover:bg-[#e5e5ea]'
                      }`}
                    >
                      {cnt} Qs
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-apple-gray">
                  {hasDifficulty ? '4. Question Focus' : '3. Question Focus'}
                </p>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {([
                    ['balanced', 'Balanced Mix'],
                    ['multi', 'Multi-Select Only'],
                    ['wrong', 'Needs Review (Missed)'],
                    ['unseen', 'Unseen Questions'],
                    ...(hasMasterBank ? ([['master', 'Master Bank (2,000)']] as const) : []),
                  ] as const).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setBuilderFocus(key)}
                      className={`rounded-2xl px-3 py-2 text-left text-xs font-semibold transition ${
                        builderFocus === key
                          ? 'bg-apple-blue text-white'
                          : 'bg-apple-bg text-apple-text hover:bg-[#e5e5ea]'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-apple-gray">
                  {hasDifficulty ? '5. Exam Mode' : '4. Exam Mode'}
                </p>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setBuilderMode('practice')}
                    className={`inline-flex items-center justify-center gap-1.5 rounded-2xl py-2.5 text-xs font-semibold transition ${
                      builderMode === 'practice' ? 'bg-apple-text text-white' : 'bg-apple-bg text-apple-text'
                    }`}
                  >
                    <Play className="h-3.5 w-3.5" /> Practice (Instant Check)
                  </button>
                  <button
                    type="button"
                    onClick={() => setBuilderMode('proctored')}
                    className={`inline-flex items-center justify-center gap-1.5 rounded-2xl py-2.5 text-xs font-semibold transition ${
                      builderMode === 'proctored' ? 'bg-apple-text text-white' : 'bg-apple-bg text-apple-text'
                    }`}
                  >
                    <ShieldCheck className="h-3.5 w-3.5" /> Proctored Simulation
                  </button>
                </div>
              </div>

              <div className="rounded-2xl bg-apple-bg/70 p-4">
                {builderDomains.length === 0 ? (
                  <p className="text-xs font-medium text-[#b86e00]">Select at least one domain to begin.</p>
                ) : hasDifficulty && builderDifficulties.length === 0 ? (
                  <p className="text-xs font-medium text-[#b86e00]">Select at least one difficulty tier.</p>
                ) : builderPool.length === 0 ? (
                  <p className="text-xs font-medium text-[#b86e00]">
                    No questions match this focus filter yet. Switch focus to Balanced Mix or Unseen Questions.
                  </p>
                ) : (
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold text-apple-text">
                        Ready: up to {Math.min(builderCount, builderPool.length)} questions ({builderPool.length.toLocaleString()} in pool)
                      </p>
                      <p className="text-[11px] text-apple-gray">
                        {Math.max(15, Math.round(Math.min(builderCount, builderPool.length) * 1.15))} min timer · Pass{' '}
                        {cert.passScaledTarget}/{cert.scaledMax}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const actualCount = Math.min(builderCount, builderPool.length);
                        prepareSession({
                          id: `${cert.historySlugPrefix}-custom-${builderFocus}-${builderMode}`,
                          title: `Custom ${cert.examCode} ${builderMode === 'proctored' ? 'Exam' : 'Practice'} (${actualCount}-Q)`,
                          questions: shuffleSlice(builderPool, actualCount),
                          mode: builderMode,
                          durationMinutes: Math.max(15, Math.round(actualCount * 1.15)),
                          passPct: cert.passPct,
                        });
                      }}
                      className="btn btn-primary !py-2.5 text-xs"
                    >
                      Launch Custom Exam <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Exam Cheat Sheet */}
      {hubTab === 'reference' && (
        <section className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-black/[0.06] bg-white p-6 shadow-sm">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-apple-blue">
                <Table2 className="h-4 w-4" /> {cert.examCode} Quick Reference &amp; Exam Cheat Sheet
              </div>
              <h2 className="mt-1.5 text-2xl font-semibold text-apple-text">
                High-Yield {cert.shortTitle} Facts &amp; Matrices
              </h2>
              <p className="mt-1 text-xs text-apple-gray">
                Fast pre-exam lookup tables curated for {cert.title}.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                const lines = [`# ${cert.company} ${cert.title} (${cert.examCode}) Cheat Sheet\n`];
                for (const s of cert.cheatSheets) {
                  lines.push(`## ${s.title} (${s.domain})\n`);
                  lines.push(`| ${s.columns.join(' | ')} |`);
                  lines.push(`| ${s.columns.map(() => '---').join(' | ')} |`);
                  for (const row of s.rows) {
                    lines.push(`| ${row.join(' | ')} |`);
                  }
                  lines.push('');
                }
                const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `${cert.slug}-cheatsheet.md`;
                a.click();
                URL.revokeObjectURL(url);
              }}
              className="btn btn-primary !py-2.5 text-xs"
            >
              <Download className="h-3.5 w-3.5" /> Export Cheat Sheet (.md)
            </button>
          </div>

          <QueryProfileLab examCode={cert.examCode} />

          <div className="space-y-5">
            {cert.cheatSheets.map((sheet) => (
              <div
                key={sheet.title}
                className="overflow-hidden rounded-3xl border border-black/[0.06] bg-white shadow-sm"
              >
                <div className="border-b border-black/[0.05] px-6 py-4">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-apple-blue">{sheet.domain}</span>
                  <h3 className="mt-0.5 text-lg font-semibold text-apple-text">{sheet.title}</h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[640px] border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-black/[0.05] bg-apple-bg/60 text-apple-gray">
                        {sheet.columns.map((col) => (
                          <th key={col} className="px-5 py-3 font-semibold">
                            {col}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-black/[0.05]">
                      {sheet.rows.map((row, idx) => (
                        <tr key={idx} className="hover:bg-apple-bg/30">
                          {row.map((cell, cIdx) => (
                            <td
                              key={cIdx}
                              className={`px-5 py-3 leading-relaxed ${
                                cIdx === 0 ? 'font-semibold text-apple-text' : 'text-apple-gray'
                              }`}
                            >
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Past Attempt History */}
      {hubTab === 'history' && (
        <section className="rounded-3xl border border-black/[0.06] bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/[0.05] pb-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-apple-blue">
                <History className="h-4 w-4" /> Certification Transcript
              </div>
              <h2 className="mt-1 text-2xl font-semibold text-apple-text">Past {cert.examCode} Attempts</h2>
            </div>
            <button
              type="button"
              onClick={() => void loadHistory()}
              className="inline-flex items-center gap-1.5 rounded-full bg-apple-bg px-4 py-2 text-xs font-semibold text-apple-text hover:bg-[#e5e5ea]"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Refresh
            </button>
          </div>

          {loadingHistory ? (
            <div className="flex items-center justify-center gap-2 py-12 text-xs text-apple-gray">
              <Loader2 className="h-4 w-4 animate-spin text-apple-blue" /> Loading exam attempts...
            </div>
          ) : pastAttempts.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-sm font-medium text-apple-text">No {cert.examCode} attempts recorded yet.</p>
              <p className="mt-1 text-xs text-apple-gray">
                Complete any Practice Drill, Custom Exam, or Proctored Mock Exam to log your scores here.
              </p>
            </div>
          ) : (
            <div className="mt-5 divide-y divide-black/[0.05]">
              {pastAttempts.map((a) => (
                <div key={a.id} className="flex flex-wrap items-center justify-between gap-4 py-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          a.passed ? 'bg-[#e8f5e9] text-[#248a3d]' : 'bg-[#fff3e0] text-[#b86e00]'
                        }`}
                      >
                        {a.passed ? 'PASSED' : 'REVIEW'}
                      </span>
                      <span className="rounded-full bg-apple-bg px-2.5 py-0.5 text-[11px] font-semibold capitalize text-apple-gray">
                        {a.mode}
                      </span>
                      <span className="text-[11px] text-apple-gray">
                        {new Date(a.created_at).toLocaleDateString(undefined, {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm font-semibold text-apple-text">{a.topic_title}</p>
                  </div>

                  <div className="flex items-center gap-5 text-right">
                    <div>
                      <p className="text-lg font-bold text-apple-text">
                        {toScaled(a.pct, cert)} / {cert.scaledMax}
                      </p>
                      <p className="text-[11px] text-apple-gray">
                        {a.score}/{a.total} correct ({a.pct}%) · {formatClock(a.duration_sec)}
                      </p>
                    </div>
                    {a.mode === 'proctored' && (
                      <span
                        className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                          a.integrity_status === 'verified_clean'
                            ? 'bg-[#e8f5e9] text-[#248a3d]'
                            : 'bg-[#fff3e0] text-[#b86e00]'
                        }`}
                      >
                        {a.integrity_status === 'verified_clean' ? 'Clean Proctor' : `${a.violations} Warnings`}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}

export default function CertExamRoute() {
  return <CertExam />;
}
