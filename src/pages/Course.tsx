import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import CodeMirror from '@uiw/react-codemirror';
import { javascript } from '@codemirror/lang-javascript';
import { python } from '@codemirror/lang-python';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Circle,
  Clock,
  Code2,
  ExternalLink,
  FolderGit2,
  HelpCircle,
  Lightbulb,
  Loader2,
  Lock,
  Maximize2,
  Minimize2,
  PanelLeftOpen,
  Play,
  PlayCircle,
  RotateCcw,
  Sparkles,
  Terminal,
  UserCheck,
  X,
  XCircle,
} from 'lucide-react';
import { loadPython, runJavaScript, runPython, runRust, show, type RunOutput } from '../lib/runner';
import { rust } from '../lib/rustLang';
import { buildRustStarter } from '../lib/rustHarness';
import { lessonKey, progress, streak, useProgress } from '../lib/progress';
import { recordCourseUsage } from '../lib/courseUsage';
import { openAuthModal, useAuth } from '../lib/auth';
import { useCourses } from '../lib/videosCsv';
import { useSeo } from '../lib/seo';
import VideoPlayer from '../components/VideoPlayer';
import AdSlot from '../components/AdSlot';
import { ease } from '../components/motion';
import type { DsaDayLabMeta } from '../data/tracks/dsa105/labTypes';
import { STRUCTURED_DOMAIN_SLUGS, type DomainDayLabMeta } from '../data/tracks/domainLabTypes';
import type { SpacedReviewItem } from '../components/DsaMasteryLab';
import { loadDsaCompletionDates, recordDsaCompletionDate } from '../components/DsaStreakHub';
import { getWalkthroughForLesson, hasWalkthroughForLesson } from '../data/walkthroughs';

const DsaMasteryLab = lazy(() => import('../components/DsaMasteryLab'));
const DsaStreakHub = lazy(() => import('../components/DsaStreakHub'));
const DsaTrackPathOverview = lazy(() => import('../components/DsaTrackPathOverview'));
const DomainCourseLab = lazy(() => import('../components/DomainCourseLab'));
const CourseSqlWorkbench = lazy(() => import('../components/CourseSqlWorkbench'));
const ProjectStudioCard = lazy(() => import('../components/ProjectStudioCard'));
const InteractiveWalkthrough = lazy(() => import('../components/walkthrough/InteractiveWalkthrough'));

const DSA_CHAPTER_BRIEFS: { match: string; focus: string }[] = [
  { match: 'Foundations', focus: 'Build clean Python syntax, loops, conditionals, and complexity habits before tackling interview constraints.' },
  { match: 'Arrays', focus: 'Learn contiguous memory lookups, prefix sums, two pointers, and in-place partitioning without extra passes.' },
  { match: 'Hashing', focus: 'Trade O(n) space for O(1) lookups using hash maps and sets to collapse nested O(n^2) scans.' },
  { match: 'Searching', focus: 'Exploit sorted structure and monotonic answer spaces with binary search and shrinking sliding windows.' },
  { match: 'Sorting', focus: 'Compare partition-based and divide-and-conquer sorts, custom comparators, and interval sweeps.' },
  { match: 'Linked List', focus: 'Master pointer rewiring, dummy head sentinels, and fast/slow cycle detection in O(1) auxiliary space.' },
  { match: 'Stack', focus: 'Use LIFO monotonic stacks and FIFO deques to resolve nearest-greater bounds and level-order traversal.' },
  { match: 'Recursion', focus: 'Structure base cases, state choices, and pruning cleanly for subsets, permutations, and constraint search.' },
  { match: 'Tree', focus: 'Think recursively across subtrees with DFS traversals, BFS levels, BST invariants, and LCA reasoning.' },
  { match: 'Heap', focus: 'Maintain running top-K, streaming medians, and greedy priority schedules in O(log n) per push/pop.' },
  { match: 'Graph', focus: 'Model state networks via adjacency lists, BFS shortest hops, DFS components, topological sort, and Dijkstra.' },
  { match: 'Dynamic', focus: 'Spot overlapping subproblems, define minimal DP states, and compress transitions to 1D tables.' },
];

function getDsaChapterBrief(stage?: string): string {
  if (!stage) return 'Connect the chapter pattern cleanly before watching the walkthrough and writing code.';
  const hit = DSA_CHAPTER_BRIEFS.find((c) => stage.toLowerCase().includes(c.match.toLowerCase()));
  return hit?.focus ?? 'Understand how this chapter’s core pattern shrinks time and space complexity before coding.';
}

type Lang = 'py' | 'js' | 'rs';

function extractPyParamNames(starterPy: string, testArgsCount: number): string[] {
  const m = starterPy.match(/\(([^)]*)\)/);
  if (m && m[1].trim()) {
    return m[1]
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return Array.from({ length: testArgsCount }, (_, i) => `arg${i + 1}`);
}

const levelStyle = {
  Beginner: 'bg-[#e8f5e9] text-[#248a3d]',
  Intermediate: 'bg-[#e8f1fd] text-apple-blue',
  Advanced: 'bg-[#fff3e0] text-[#c93400]',
} as const;

export default function Course() {
  const { slug, lessonId } = useParams();
  const navigate = useNavigate();
  const user = useAuth();
  const p = useProgress();
  const { topics: learnTopics } = useCourses();

  const topic = learnTopics.find((t) => t.slug === slug) ?? learnTopics[0];
  const lessonIndex = Math.max(
    0,
    lessonId ? topic.lessons.findIndex((l) => l.id === lessonId) : 0,
  );
  const lesson = topic.lessons[lessonIndex] ?? topic.lessons[0];
  useSeo({
    title: `${lesson.title} — ${topic.title}`,
    description: lesson.summary,
    path: `/learn/${topic.slug}/${lesson.id}`,
    jsonLd: {
      '@type': 'Course',
      name: topic.title,
      description: topic.blurb,
      provider: { '@type': 'Organization', name: 'Tech Journal', url: 'https://techjournal.in' },
    },
  });
  const nextLesson = topic.lessons[lessonIndex + 1];
  const prevLesson = topic.lessons[lessonIndex - 1];

  const [lang, setLang] = useState<Lang>(
    () => (localStorage.getItem('tj:lang') as Lang) || (slug === 'rust' ? 'rs' : 'py'),
  );
  const [code, setCode] = useState('');
  const [output, setOutput] = useState<RunOutput | null>(null);
  const [running, setRunning] = useState(false);
  const [showSolution, setShowSolution] = useState(false);
  const [ideExpanded, setIdeExpanded] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [dsaLabMeta, setDsaLabMeta] = useState<DsaDayLabMeta | null>(null);
  const [domainLabMeta, setDomainLabMeta] = useState<DomainDayLabMeta | null>(null);
  const [syllabusOpen, setSyllabusOpen] = useState(false);
  const labRef = useRef<HTMLDivElement | null>(null);
  const practiceRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLDivElement | null>(null);
  const quizRef = useRef<HTMLDivElement | null>(null);
  const lastUsageVisitRef = useRef<string>('');

  const isDsaTrack = topic.slug === 'python-dsa-105';
  const isStructuredDomain = STRUCTURED_DOMAIN_SLUGS.has(topic.slug);
  const projectLessons = useMemo(() => topic.lessons.filter((l) => Boolean(l.project)), [topic.lessons]);
  const walkthrough = useMemo(() => getWalkthroughForLesson(topic.slug, lesson.id), [topic.slug, lesson.id]);

  useEffect(() => {
    const visitKey = `${topic.slug}:${lesson.id}`;
    if (lastUsageVisitRef.current === visitKey) return;
    lastUsageVisitRef.current = visitKey;
    recordCourseUsage(topic.slug, 1);
  }, [topic.slug, lesson.id]);

  useEffect(() => {
    if (!isDsaTrack) {
      setDsaLabMeta(null);
      return;
    }
    let cancelled = false;
    import('../data/tracks/dsa105/labData')
      .then((mod) => {
        if (!cancelled) {
          setDsaLabMeta(mod.getDsaLabMeta(lesson.number) ?? null);
        }
      })
      .catch(() => {
        if (!cancelled) setDsaLabMeta(null);
      });
    return () => {
      cancelled = true;
    };
  }, [isDsaTrack, lesson.number]);

  useEffect(() => {
    if (!isStructuredDomain) {
      setDomainLabMeta(null);
      return;
    }
    let cancelled = false;
    import('../data/tracks/labs/domainLabData')
      .then((mod) => {
        if (!cancelled) {
          setDomainLabMeta(mod.getDomainLabMeta(topic.slug, lesson.number) ?? null);
        }
      })
      .catch(() => {
        if (!cancelled) setDomainLabMeta(null);
      });
    return () => {
      cancelled = true;
    };
  }, [isStructuredDomain, topic.slug, lesson.number]);

  const completedDsaIds = useMemo(() => {
    const s = new Set<string>();
    if (!isDsaTrack) return s;
    const prefix = `${topic.slug}:`;
    for (const k of p.lessons) {
      if (k.startsWith(prefix)) s.add(k.slice(prefix.length));
    }
    return s;
  }, [isDsaTrack, p.lessons, topic.slug]);

  const spacedReview = useMemo<SpacedReviewItem | null>(() => {
    if (!isDsaTrack || completedDsaIds.size === 0) return null;
    const dateMap = loadDsaCompletionDates();
    const todayMs = Date.now();
    const priorDone = topic.lessons.filter(
      (l) => l.id !== lesson.id && completedDsaIds.has(l.id) && l.miniQuiz && l.miniQuiz.length > 0,
    );
    if (priorDone.length === 0) return null;

    let bestCandidate = priorDone[0];
    let bestInterval = 'Past Lesson';
    let bestPriority = 0;

    for (const cand of priorDone) {
      const doneDate = dateMap[cand.id] || p.history.find((h) => h.lessonId === cand.id)?.firstWatchedAt?.slice(0, 10);
      const ageDays = doneDate ? Math.floor((todayMs - new Date(doneDate).getTime()) / 86_400_000) : 0;
      let priority = 1;
      let label = 'Review Recall';
      if (ageDays >= 21) {
        priority = 4;
        label = '+21d Long-Term';
      } else if (ageDays >= 7) {
        priority = 3;
        label = '+7d Recall';
      } else if (ageDays >= 3) {
        priority = 2;
        label = '+3d Recall';
      }
      if (priority > bestPriority) {
        bestPriority = priority;
        bestCandidate = cand;
        bestInterval = label;
      }
    }

    const q = bestCandidate.miniQuiz![0];
    return {
      dayNumber: bestCandidate.number,
      lessonTitle: bestCandidate.title,
      intervalLabel: bestInterval,
      question: q.question,
      options: q.options,
      correctIndex: q.correctIndex,
      explanation: q.explanation,
      lessonId: bestCandidate.id,
    };
  }, [isDsaTrack, completedDsaIds, topic.lessons, lesson.id, p.history]);

  const stages = useMemo(
    () => Array.from(new Set(topic.lessons.map((l) => l.stage).filter((s): s is string => Boolean(s)))),
    [topic.lessons],
  );
  const [selectedStage, setSelectedStage] = useState<string>('ALL');

  useEffect(() => {
    setSyllabusOpen(false);
    if (lesson.stage) {
      setSelectedStage(lesson.stage);
    } else {
      setSelectedStage('ALL');
    }
  }, [topic.slug, lesson.id, lesson.stage]);

  const visibleLessons = useMemo(
    () =>
      selectedStage === 'ALL' || stages.length === 0
        ? topic.lessons
        : topic.lessons.filter((l) => l.stage === selectedStage),
    [topic.lessons, selectedStage, stages.length],
  );

  const currentKey = lessonKey(topic.slug, lesson.id);
  const isLessonDone = p.lessons.includes(currentKey);
  const draftKey = `tj:lesson-code:${lesson.id}:${lang}`;

  useEffect(() => {
    if (!user) return;
    progress.recordWatch({
      courseSlug: topic.slug,
      courseTitle: topic.title,
      lessonId: lesson.id,
      lessonNumber: lesson.number,
      lessonTitle: lesson.title,
      videoUrl: lesson.videoUrl || lesson.videoId,
    });
  }, [user, topic.slug, topic.title, lesson.id, lesson.number, lesson.title, lesson.videoUrl, lesson.videoId]);

  const practiceParamNames = useMemo(
    () => extractPyParamNames(lesson.practice.starter.py, lesson.practice.tests[0]?.input.length ?? 0),
    [lesson.practice.starter.py, lesson.practice.tests],
  );
  const practiceFnName = useMemo(() => {
    if (lang === 'rs') return lesson.practice.fn.rs ?? lesson.practice.fn.py;
    return lesson.practice.fn[lang];
  }, [lang, lesson.practice.fn]);
  const practiceStarter = useMemo(() => {
    if (lang === 'rs') {
      return (
        lesson.practice.starter.rs ??
        buildRustStarter(lesson.practice.fn.rs ?? lesson.practice.fn.py, practiceParamNames, lesson.practice.tests)
      );
    }
    return lesson.practice.starter[lang];
  }, [lang, lesson.practice, practiceParamNames]);

  useEffect(() => {
    setCode(localStorage.getItem(draftKey) ?? practiceStarter);
    setOutput(null);
    setShowSolution(false);
    setQuizAnswers({});
  }, [draftKey, lesson.id, lang, practiceStarter]);

  useEffect(() => {
    localStorage.setItem('tj:lang', lang);
    if (lang === 'py') loadPython().catch(() => undefined);
  }, [lang]);

  const onChange = useCallback(
    (v: string) => {
      setCode(v);
      localStorage.setItem(draftKey, v);
    },
    [draftKey],
  );

  const extensions = useMemo(
    () => [lang === 'js' ? javascript() : lang === 'rs' ? rust() : python()],
    [lang],
  );

  const runPractice = async () => {
    setRunning(true);
    setOutput(null);
    const out =
      lang === 'js'
        ? await runJavaScript(code, practiceFnName, lesson.practice.tests)
        : lang === 'rs'
          ? await runRust(code, practiceFnName, practiceParamNames, lesson.practice.tests)
          : await runPython(code, practiceFnName, lesson.practice.tests);
    setOutput(out);
    setRunning(false);
    if (!out.fatal && out.results.length > 0 && out.results.every((r) => r.pass)) {
      progress.markLessonDone(currentKey);
      recordCourseUsage(topic.slug, 2);
      if (isDsaTrack) recordDsaCompletionDate(lesson.id);
    }
  };

  const resetCode = () => {
    localStorage.removeItem(draftKey);
    setCode(practiceStarter);
    setOutput(null);
  };

  const hasSolutionForLang = lang !== 'rs' || Boolean(lesson.practice.solution.rs);
  const fillSolution = () => {
    if (lang === 'rs') {
      if (!lesson.practice.solution.rs) return;
      setShowSolution(true);
      setCode(lesson.practice.solution.rs);
      return;
    }
    setShowSolution(true);
    setCode(lesson.practice.solution[lang]);
  };

  const completedCount = topic.lessons.filter((l) => p.lessons.includes(lessonKey(topic.slug, l.id))).length;
  const pct = Math.round((completedCount / topic.lessons.length) * 100);
  const passed = output?.results.filter((r) => r.pass).length ?? 0;
  const total = output?.results.length ?? 0;
  const allPassed = Boolean(output && !output.fatal && total > 0 && passed === total);

  const videoSection = (
    <div ref={videoRef} className="overflow-hidden rounded-3xl border border-apple-line/80 bg-white">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-apple-line/70 bg-apple-bg px-6 py-3.5">
        <div className="flex items-center gap-2 text-sm font-semibold">
          <PlayCircle className="h-4 w-4 text-apple-blue" />
          <span>
            {isDsaTrack || isStructuredDomain
              ? 'Path Step 2 · Watch Walkthrough & Reference Blueprint'
              : 'Step 1 · Watch Lesson Video'}
          </span>
        </div>
        <span className="text-xs font-medium text-apple-gray">
          Lesson {lesson.number} · {lesson.duration}
        </span>
      </div>

      <div className="space-y-6 p-6 sm:p-8">
        <VideoPlayer
          url={lesson.videoUrl || lesson.videoId || topic.playlistId}
          title={`Lesson ${lesson.number}: ${lesson.title}`}
        />

        <div className="grid gap-5 p-4 sm:gap-6 sm:p-8 lg:grid-cols-12">
          <div className="min-w-0 rounded-2xl bg-apple-bg p-4 sm:p-5 lg:col-span-6">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-apple-gray">
              <BookOpen className="h-4 w-4 text-apple-blue" />
              Key Takeaways · Lesson {lesson.number}
            </div>
            <ul className="mt-3 space-y-2.5">
              {lesson.keyPoints.map((pt) => (
                <li key={pt} className="flex items-start gap-2.5 text-sm text-apple-text">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-apple-blue" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="min-w-0 rounded-2xl bg-[#141417] p-4 text-white sm:p-5 lg:col-span-6">
            <div className="flex items-center justify-between border-b border-white/10 pb-2.5 text-xs text-white/60">
              <span className="inline-flex items-center gap-1.5 font-mono font-semibold text-[#2997ff]">
                <Terminal className="h-3.5 w-3.5" />
                {lesson.codeSnippet.label}
              </span>
              <span>Code Blueprint</span>
            </div>
            <pre className="mt-3 overflow-x-auto font-mono text-xs leading-6 text-white/90">
              {lesson.codeSnippet.code}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="py-6 sm:py-8">
      {/* Top Course Breadcrumb, Distraction-Free Syllabus Toggle & Progress Header */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-apple-bg px-5 py-4 sm:px-7">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setSyllabusOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-full bg-apple-text px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-apple-blue"
          >
            <PanelLeftOpen className="h-3.5 w-3.5" />
            Syllabus ({lesson.number}/{topic.lessons.length})
          </button>
          <span className="text-sm font-semibold text-apple-text">{topic.title}</span>
          <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${levelStyle[topic.level]}`}>
            {topic.level}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {topic.slug === 'sql' && (
            <Link
              to="/practice?track=sql"
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-[#008c7a] px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#007364]"
            >
              SQL Practice Arena <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          )}
          <span className="text-xs font-semibold text-apple-gray">
            {completedCount} of {topic.lessons.length} lessons completed ({pct}%)
          </span>
          <div className="h-2 w-28 overflow-hidden rounded-full bg-white">
            <div className="h-full rounded-full bg-apple-blue transition-all duration-500" style={{ width: `${pct}%` }} />
          </div>
        </div>
      </div>

      {/* Sign-In Notice for Tracking & Interactive Participation */}
      {!user && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-apple-blue/25 bg-[#f0f7ff] px-5 py-3.5 text-xs">
          <div className="flex items-center gap-2.5 text-apple-text">
            <Lock className="h-4 w-4 shrink-0 text-apple-blue" />
            <span>
              <strong>Viewing Lesson Preview:</strong> You can inspect the visual diagrams, notes, prompts &amp; code
              blueprint. <strong>Sign in free</strong> to participate interactively, run tests, and track completion.
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => openAuthModal('signin')} className="btn btn-primary !py-1.5 text-xs">
              <UserCheck className="h-3.5 w-3.5" /> Sign In
            </button>
          </div>
        </div>
      )}

      {/* Stage Tabs */}
      {stages.length > 0 && (
        <div className="no-scrollbar mb-5 overflow-x-auto rounded-3xl border border-apple-line/70 bg-white p-2 shadow-sm">
          <div className="flex w-max items-center gap-1.5">
            <button
              onClick={() => setSelectedStage('ALL')}
              className={`rounded-2xl px-4 py-2 text-xs font-semibold transition ${
                selectedStage === 'ALL'
                  ? 'bg-apple-text text-white shadow-sm'
                  : 'text-apple-gray hover:bg-apple-bg hover:text-apple-text'
              }`}
            >
              All Lessons ({topic.lessons.length})
            </button>
            {stages.map((st) => {
              const stageLessons = topic.lessons.filter((l) => l.stage === st);
              const stageDone = stageLessons.filter((l) =>
                p.lessons.includes(lessonKey(topic.slug, l.id)),
              ).length;
              const isCurrent = selectedStage === st;
              return (
                <button
                  key={st}
                  onClick={() => {
                    setSelectedStage(st);
                    if (stageLessons[0]) {
                      navigate(`/learn/${topic.slug}/${stageLessons[0].id}`);
                    }
                  }}
                  className={`flex items-center gap-2 rounded-2xl px-4 py-2 text-xs font-semibold transition ${
                    isCurrent
                      ? 'bg-apple-blue text-white shadow-sm'
                      : 'bg-apple-bg/70 text-apple-text hover:bg-apple-bg'
                  }`}
                >
                  <span>{st}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] ${
                      isCurrent ? 'bg-white/20 text-white' : 'bg-white text-apple-gray'
                    }`}
                  >
                    {stageDone}/{stageLessons.length}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Build Projects Strip for project-enabled courses (e.g. AI Engineering) */}
      {projectLessons.length > 0 && (
        <div className="mb-5 rounded-3xl border border-[#c4b5fd]/60 bg-gradient-to-r from-[#f8f5ff] via-white to-[#f0f7ff] p-4 shadow-sm sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5b21b6]">
              <FolderGit2 className="h-4 w-4" />
              Course Projects Enabled ({projectLessons.length} Build Projects · Basic → Advanced Capstone)
            </span>
            <span className="text-[11px] font-medium text-apple-gray">
              Jump directly to any hands-on build milestone
            </span>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {projectLessons.map((pl) => {
              const pr = pl.project!;
              const isCurrent = pl.id === lesson.id;
              const done = p.lessons.includes(lessonKey(topic.slug, pl.id));
              return (
                <button
                  key={pl.id}
                  type="button"
                  onClick={() => navigate(`/learn/${topic.slug}/${pl.id}`)}
                  className={`inline-flex items-center gap-2 rounded-2xl border px-3 py-1.5 text-xs font-semibold transition ${
                    isCurrent
                      ? 'border-[#5b21b6] bg-[#5b21b6] text-white shadow-sm'
                      : done
                        ? 'border-[#248a3d]/30 bg-[#e8f5e9] text-[#248a3d] hover:opacity-90'
                        : 'border-black/[0.08] bg-white text-apple-text hover:border-[#5b21b6]/50'
                  }`}
                >
                  <span>
                    P{pr.projectNumber} · {pr.tier.replace(' Project', '')}
                  </span>
                  <span className="opacity-75">(L{pl.number})</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Track-Level 105-Day Streak Heatmap & Visual Learning Path Overview */}
      {isDsaTrack && (
        <div className="mb-6 space-y-4">
          <Suspense fallback={null}>
            <DsaStreakHub
              lessons={topic.lessons}
              currentLesson={lesson}
              completedIds={completedDsaIds}
              streakDays={streak(p.days)}
              onSelectLesson={(id) => navigate(`/learn/${topic.slug}/${id}`)}
            />
            <DsaTrackPathOverview
              stages={stages}
              lessons={topic.lessons}
              currentStage={lesson.stage}
              completedIds={completedDsaIds}
              onSelectStage={(st, firstId) => {
                setSelectedStage(st);
                navigate(`/learn/${topic.slug}/${firstId}`);
              }}
            />
          </Suspense>
        </div>
      )}

      {/* Collapsible Distraction-Free Syllabus Drawer (Hidden by default, auto-hides on select) */}
      <AnimatePresence>
        {syllabusOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[90] flex bg-black/40 backdrop-blur-xs"
            onClick={() => setSyllabusOpen(false)}
          >
            <motion.aside
              initial={{ x: -340 }}
              animate={{ x: 0 }}
              exit={{ x: -340 }}
              transition={{ duration: 0.22, ease }}
              onClick={(e) => e.stopPropagation()}
              className="flex h-full w-80 max-w-[90vw] flex-col justify-between overflow-y-auto bg-white p-4 shadow-2xl"
            >
              <div>
                <div className="flex items-center justify-between border-b border-black/[0.06] pb-3">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-apple-blue">
                      {selectedStage === 'ALL' ? 'Course Syllabus' : selectedStage}
                    </p>
                    <p className="text-[11px] font-medium text-apple-gray">
                      {visibleLessons.length} lessons · select a lesson to focus
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSyllabusOpen(false)}
                    aria-label="Close syllabus"
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-apple-bg text-apple-text hover:bg-[#e5e5ea]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-3 space-y-1.5">
                  {visibleLessons.map((item) => {
                    const active = item.id === lesson.id;
                    const itemKey = lessonKey(topic.slug, item.id);
                    const done = p.lessons.includes(itemKey);
                    const seen = !done && p.history.some((h) => h.key === itemKey);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          navigate(`/learn/${topic.slug}/${item.id}`);
                          setSyllabusOpen(false);
                        }}
                        className={`relative flex w-full items-start gap-3 rounded-2xl p-3 text-left transition ${
                          active ? 'bg-[#f0f7ff]' : 'hover:bg-apple-bg/60'
                        }`}
                      >
                        <span className="mt-0.5 shrink-0">
                          {done ? (
                            <CheckCircle2 className="h-5 w-5 text-[#248a3d]" />
                          ) : (
                            <span
                              className={`flex h-5 w-5 items-center justify-center rounded-full text-xs font-bold ${
                                active
                                  ? 'bg-apple-blue text-white'
                                  : seen
                                    ? 'bg-apple-blue/15 text-apple-blue'
                                    : 'bg-apple-bg text-apple-gray'
                              }`}
                            >
                              {item.number}
                            </span>
                          )}
                        </span>
                        <span className="flex-1">
                          <span className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-apple-blue">
                            <span>
                              {isDsaTrack ? 'Day' : 'Lesson'} {item.number} · {item.duration}
                            </span>
                            {item.project && (
                              <span className="rounded-full bg-[#ede9fe] px-1.5 py-0.5 text-[9px] font-bold text-[#5b21b6]">
                                PROJECT {item.project.projectNumber}
                              </span>
                            )}
                            {hasWalkthroughForLesson(topic.slug, item.id) && (
                              <span className="rounded-full bg-[#fff1ee] px-1.5 py-0.5 text-[9px] font-bold text-[#c2410c]">
                                INTERACTIVE
                              </span>
                            )}
                            {seen && (
                              <span className="rounded-full bg-apple-blue/10 px-1.5 py-0.5 text-[9px] font-bold text-apple-blue">
                                SEEN
                              </span>
                            )}
                          </span>
                          <span
                            className={`mt-0.5 block text-sm font-medium leading-snug ${
                              active ? 'text-apple-text' : 'text-apple-gray'
                            }`}
                          >
                            {item.title}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-4 space-y-2 border-t border-black/[0.06] pt-4">
                <Link
                  to={`/quiz/${topic.slug}?mode=proctored`}
                  onClick={() => setSyllabusOpen(false)}
                  className="flex items-center justify-between rounded-2xl bg-[#141417] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-apple-blue"
                >
                  <span>Take {topic.title} Quiz</span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                </Link>
                <Link
                  to="/learn"
                  onClick={() => setSyllabusOpen(false)}
                  className="flex items-center justify-center rounded-2xl bg-apple-bg px-4 py-2 text-xs font-semibold text-apple-gray hover:text-apple-text"
                >
                  Back to Course Catalog
                </Link>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Full-Width Distraction-Free Guided Learning Path Canvas */}
      <div className="mx-auto max-w-7xl">
        <AnimatePresence mode="wait">
          <motion.div
            key={lesson.id}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.35, ease }}
            className="space-y-6"
          >
            {/* Step 1 · Chapter & Problem / Topic Intro Card */}
            <div className="rounded-3xl border border-apple-line/80 bg-white p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setSyllabusOpen(true)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-apple-blue/10 px-3.5 py-1 text-xs font-semibold text-apple-blue hover:bg-apple-blue/15"
                  >
                    {isDsaTrack ? 'Day' : 'Lesson'} {lesson.number} of {topic.lessons.length}
                  </button>
                  {lesson.stage && (
                    <span className="rounded-full bg-apple-bg px-3 py-1 text-xs font-semibold text-apple-text">
                      {lesson.stage}
                    </span>
                  )}
                  {lesson.project && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#ede9fe] px-3 py-1 text-xs font-semibold text-[#5b21b6]">
                      <FolderGit2 className="h-3.5 w-3.5" /> Project {lesson.project.projectNumber} · {lesson.project.tier}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-apple-gray">
                    <Clock className="h-3.5 w-3.5" /> {lesson.duration}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    if (!user) {
                      openAuthModal('signin');
                      return;
                    }
                    progress.toggleLesson(currentKey);
                    if (!isLessonDone) recordCourseUsage(topic.slug, 2);
                    if (isDsaTrack && !isLessonDone) recordDsaCompletionDate(lesson.id);
                  }}
                  className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                    isLessonDone
                      ? 'bg-[#e8f5e9] text-[#248a3d]'
                      : 'bg-apple-bg text-apple-text hover:bg-[#ececf0]'
                  }`}
                >
                  {isLessonDone ? <CheckCircle2 className="h-4 w-4" /> : <Circle className="h-4 w-4" />}
                  {isLessonDone ? 'Lesson Completed' : 'Mark Complete'}
                </button>
              </div>

              <h1 className="mt-3 text-2xl font-semibold sm:text-3xl">
                {isDsaTrack ? `Day ${lesson.number}` : `Lesson ${lesson.number}`}: {lesson.title}
              </h1>

              {/* Chapter Context + Problem / Topic Intro Box */}
              {(isDsaTrack || isStructuredDomain) && (
                <div className="mt-4 grid gap-3 rounded-2xl border border-apple-blue/20 bg-gradient-to-r from-[#f6f9ff] to-[#f8fafc] p-4 sm:p-5 lg:grid-cols-12">
                  <div className="lg:col-span-6">
                    <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-apple-blue">
                      <Sparkles className="h-3.5 w-3.5" /> Path Step 1 · Chapter Focus
                    </p>
                    <p className="mt-1.5 text-sm leading-relaxed text-apple-text">
                      {isDsaTrack
                        ? getDsaChapterBrief(lesson.stage)
                        : lesson.chapterIntro || domainLabMeta?.chapterIntro || topic.blurb}
                    </p>
                  </div>
                  <div className="border-t border-apple-blue/15 pt-3 lg:col-span-6 lg:border-l lg:border-t-0 lg:pl-5 lg:pt-0">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-apple-gray">
                      {isDsaTrack ? 'Today’s Problem Intro' : 'What You Will Master'}
                    </p>
                    <p className="mt-1.5 text-sm leading-relaxed text-apple-text">{lesson.summary}</p>
                    {isDsaTrack && dsaLabMeta?.patternDetector?.invariant && (
                      <p className="mt-1.5 text-xs font-medium text-apple-blue">
                        Core invariant: {dsaLabMeta.patternDetector.invariant}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {!isDsaTrack && !isStructuredDomain && (
                <p className="mt-2 max-w-4xl text-base leading-relaxed text-apple-gray">{lesson.summary}</p>
              )}

              {/* Guided Learning Path Strip */}
              {(isDsaTrack || isStructuredDomain) && (
                <div className="mt-5 grid grid-cols-2 gap-2 border-t border-black/[0.05] pt-4 sm:grid-cols-4">
                  {[
                    { num: '2', label: 'Video & Blueprint', ref: videoRef },
                    {
                      num: '3',
                      label: isDsaTrack ? 'Visual & Debug Lab' : 'Architecture & Bug Lab',
                      ref: labRef,
                    },
                    {
                      num: '4',
                      label: lesson.sqlPractice ? 'SQL Workbench' : 'Practice Workbench',
                      ref: practiceRef,
                    },
                    { num: '5', label: isDsaTrack ? 'Quiz & Homework' : 'Concept Check', ref: quizRef },
                  ].map((stop) => (
                    <button
                      key={stop.num}
                      type="button"
                      onClick={() => stop.ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                      className="flex items-center gap-2 rounded-2xl bg-apple-bg/70 px-3 py-2 text-left text-xs font-semibold text-apple-text transition hover:bg-[#e8f1fd] hover:text-apple-blue"
                    >
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-apple-blue text-[10px] font-bold text-white">
                        {stop.num}
                      </span>
                      <span className="truncate">{stop.label}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Interactive Step-by-Step Visual Walkthrough (Isometric Architecture / Algorithm Scene) */}
            {walkthrough && (
              <Suspense fallback={null}>
                <InteractiveWalkthrough
                  walkthrough={walkthrough}
                  onComplete={() => {
                    if (user) recordCourseUsage(topic.slug, 1);
                  }}
                  onJumpToPractice={() => practiceRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                />
              </Suspense>
            )}

            {/* Step 2 · Video Walkthrough & Blueprint (Always leads right after Chapter/Problem Intro) */}
            {videoSection}

            {/* Step 3 · Interactive Visual & Intuition Lab (DSA or Domain Architecture) */}
            {isDsaTrack && dsaLabMeta && (
              <div ref={labRef}>
                <Suspense fallback={null}>
                  <DsaMasteryLab
                    meta={dsaLabMeta}
                    lesson={lesson}
                    spacedReview={spacedReview}
                    canParticipate={Boolean(user)}
                    onRequireAuth={() => openAuthModal('signin')}
                    onJumpToStep2={() => practiceRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                  />
                </Suspense>
              </div>
            )}

            {!isDsaTrack && isStructuredDomain && domainLabMeta && (
              <div ref={labRef}>
                <Suspense fallback={null}>
                  <DomainCourseLab
                    slug={topic.slug}
                    meta={domainLabMeta}
                    lesson={lesson}
                    canParticipate={Boolean(user)}
                    onRequireAuth={() => openAuthModal('signin')}
                    onJumpToPractice={() => practiceRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                  />
                </Suspense>
              </div>
            )}

            {/* Integrated Hands-On Build Project Studio (when this lesson includes a real-world project) */}
            {lesson.project && (
              <Suspense fallback={null}>
                <ProjectStudioCard
                  lessonId={lesson.id}
                  project={lesson.project}
                  canParticipate={Boolean(user)}
                  onRequireAuth={() => openAuthModal('signin')}
                  onJumpToPractice={() => practiceRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                />
              </Suspense>
            )}

            {/* Non-intrusive AdSense slot */}
            <AdSlot format="horizontal" />

            {/* Step 4 · Expansive Practice Workbench (Pure DuckDB SQL OR Spacious Python/JS IDE) */}
            <div ref={practiceRef}>
              {lesson.sqlPractice ? (
                <Suspense fallback={null}>
                  <CourseSqlWorkbench
                    lessonId={lesson.id}
                    lessonNumber={lesson.number}
                    sqlPractice={lesson.sqlPractice}
                    stepLabel={isStructuredDomain || isDsaTrack ? 'Path Step 4' : 'Step 2'}
                    canParticipate={Boolean(user)}
                    onRequireAuth={() => openAuthModal('signin')}
                    onAllPassed={() => {
                      progress.markLessonDone(currentKey);
                      recordCourseUsage(topic.slug, 2);
                    }}
                    nextLessonNumber={nextLesson?.number}
                    onGoNext={
                      nextLesson ? () => navigate(`/learn/${topic.slug}/${nextLesson.id}`) : undefined
                    }
                  />
                </Suspense>
              ) : (
            <div className="overflow-hidden rounded-3xl border border-apple-line/80 bg-white">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-apple-line/70 bg-apple-bg px-6 py-4">
                <div className="flex items-center gap-2 text-sm font-semibold">
                  <Code2 className="h-4 w-4 text-apple-blue" />
                  <span>
                    {isDsaTrack || isStructuredDomain ? 'Path Step 4' : 'Step 2'} · Hands-On Practice:{' '}
                    {lesson.practice.title}
                  </span>
                </div>
                <span className="text-xs text-apple-gray">
                  Pass all test cases to complete Lesson {lesson.number} · Ctrl/Cmd+Enter runs tests
                </span>
              </div>

              {!user ? (
                <div className="p-8 text-center sm:p-10">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-apple-bg text-apple-blue">
                    <Lock className="h-6 w-6" />
                  </div>
                  <h3 className="mt-4 text-xl font-semibold text-apple-text">
                    Sign in to unlock Practice: {lesson.practice.title}
                  </h3>
                  <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-apple-gray">
                    You can watch all video lessons and read notes without an account. Sign in free to write code in the
                    in-browser IDE, run test cases, and mark Lesson {lesson.number} complete.
                  </p>
                  <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => openAuthModal('signin')}
                      className="btn btn-primary !py-2.5 text-xs sm:text-sm"
                    >
                      <UserCheck className="h-4 w-4" /> Sign In to Practice
                    </button>
                    <button
                      type="button"
                      onClick={() => openAuthModal('signup')}
                      className="btn btn-ghost !py-2.5 text-xs sm:text-sm"
                    >
                      Create Free Account
                    </button>
                  </div>
                </div>
              ) : (
              <div className="grid gap-6 p-4 sm:p-8 xl:grid-cols-12">
                {/* Problem instructions */}
                <div className="min-w-0 space-y-4 xl:col-span-4">
                  <h3 className="text-xl font-semibold">{lesson.practice.title}</h3>
                  <p className="text-sm leading-relaxed text-apple-text">
                    {lesson.practice.prompt.split('`').map((part, i) =>
                      i % 2 ? (
                        <code
                          key={i}
                          className="rounded bg-apple-bg px-1.5 py-0.5 font-mono text-xs text-apple-blue"
                        >
                          {part}
                        </code>
                      ) : (
                        <span key={i}>{part}</span>
                      ),
                    )}
                  </p>

                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-apple-gray">Example</p>
                    <pre className="mt-1.5 overflow-x-auto rounded-2xl bg-apple-bg p-3.5 font-mono text-xs">
                      {lesson.practice.example}
                    </pre>
                  </div>

                  <div className="rounded-2xl bg-apple-bg p-4 text-xs text-apple-gray">
                    <p>
                      Write your solution in function{' '}
                      <code className="font-mono font-semibold text-apple-blue">
                        {practiceFnName}
                      </code>{' '}
                      and click <strong>Run &amp; Check</strong>.
                    </p>
                    {hasSolutionForLang ? (
                      <button
                        type="button"
                        onClick={fillSolution}
                        className="mt-2.5 inline-flex items-center gap-1.5 font-semibold text-apple-blue hover:underline"
                      >
                        <Lightbulb className="h-3.5 w-3.5" />
                        {showSolution ? 'Solution loaded in editor' : 'Stuck? Load reference solution'}
                      </button>
                    ) : (
                      <p className="mt-2 text-[11px] text-apple-gray">
                        Tip: Rust runs live via rustc (`std` + `serde_json`). Switch to Python/JS if you want a prewritten reference solution.
                      </p>
                    )}
                  </div>
                </div>

                {/* Embedded CodeMirror Editor + Test Runner */}
                <div className="flex min-w-0 flex-col gap-4 xl:col-span-8">
                  <div className="overflow-hidden rounded-2xl border border-apple-line shadow-sm">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-apple-line bg-apple-bg px-4 py-2.5">
                      <div className="flex rounded-full bg-white p-0.5">
                        {(['py', 'js', 'rs'] as Lang[]).map((l) => (
                          <button
                            key={l}
                            onClick={() => setLang(l)}
                            className={`rounded-full px-3.5 py-1 text-xs font-semibold transition ${
                              lang === l ? 'bg-apple-text text-white' : 'text-apple-gray hover:text-apple-text'
                            }`}
                          >
                            {l === 'py' ? 'Python' : l === 'js' ? 'JavaScript' : 'Rust'}
                          </button>
                        ))}
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setIdeExpanded((e) => !e)}
                          className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium text-apple-gray hover:bg-white hover:text-apple-text"
                          title={ideExpanded ? 'Standard editor height' : 'Expand editor height'}
                        >
                          {ideExpanded ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
                          <span className="hidden sm:inline">{ideExpanded ? 'Compact' : 'Expand'}</span>
                        </button>
                        <button
                          onClick={resetCode}
                          className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium text-apple-gray hover:bg-white hover:text-apple-text"
                        >
                          <RotateCcw className="h-3.5 w-3.5" /> Reset
                        </button>
                        <button
                          onClick={runPractice}
                          disabled={running}
                          className="inline-flex items-center gap-1.5 rounded-full bg-apple-blue px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-apple-bluehover disabled:opacity-60"
                        >
                          {running ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Play className="h-3.5 w-3.5" />
                          )}
                          {running ? 'Running...' : 'Run & Check'}
                        </button>
                      </div>
                    </div>

                    <div
                      onKeyDown={(e) => {
                        if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
                          e.preventDefault();
                          void runPractice();
                        }
                      }}
                    >
                      <CodeMirror
                        value={code}
                        height={ideExpanded ? '540px' : '400px'}
                        theme="light"
                        extensions={extensions}
                        onChange={onChange}
                        basicSetup={{ tabSize: 4 }}
                      />
                    </div>
                  </div>

                  {/* Test Output */}
                  <div className="rounded-2xl bg-apple-bg p-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold uppercase tracking-wider text-apple-gray">
                        Verification Results
                      </span>
                      {output && !output.fatal && (
                        <span
                          className={`text-xs font-semibold ${
                            allPassed ? 'text-[#248a3d]' : 'text-[#c93400]'
                          }`}
                        >
                          {passed} / {total} passed
                        </span>
                      )}
                    </div>

                    {running && lang === 'py' && (
                      <p className="mt-2 text-xs text-apple-gray">
                        Loading in-browser Python runtime (first run takes a few seconds)...
                      </p>
                    )}

                    {!output && !running && (
                      <p className="mt-2 text-xs text-apple-gray">
                        Run your code to verify against {lesson.practice.tests.length} automated test cases.
                      </p>
                    )}

                    {output?.fatal && (
                      <pre className="mt-2 whitespace-pre-wrap rounded-xl bg-white p-3 font-mono text-xs text-[#d70015]">
                        {output.fatal}
                      </pre>
                    )}

                    {output && !output.fatal && (
                      <div className="mt-3 space-y-2">
                        {allPassed && (
                          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#e8f5e9] px-4 py-3 text-xs font-semibold text-[#248a3d]">
                            <span className="flex items-center gap-2">
                              <CheckCircle2 className="h-4 w-4" />
                              Lesson {lesson.number} practice verified and marked complete!
                            </span>
                            {nextLesson && (
                              <button
                                onClick={() => navigate(`/learn/${topic.slug}/${nextLesson.id}`)}
                                className="inline-flex items-center gap-1 rounded-full bg-[#248a3d] px-3.5 py-1.5 text-white transition hover:opacity-90"
                              >
                                Continue to Lesson {nextLesson.number} <ArrowRight className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>
                        )}

                        <div className="grid gap-2 sm:grid-cols-3">
                          {output.results.map((r) => (
                            <div key={r.index} className="rounded-xl bg-white p-3 text-xs">
                              <div className="flex items-center gap-1.5 font-semibold">
                                {r.pass ? (
                                  <CheckCircle2 className="h-3.5 w-3.5 text-[#248a3d]" />
                                ) : (
                                  <XCircle className="h-3.5 w-3.5 text-[#d70015]" />
                                )}
                                Test {r.index + 1}
                              </div>
                              <div className="mt-1.5 space-y-0.5 font-mono text-[11px] text-apple-gray">
                                <div className="truncate">in: {r.input.map(show).join(', ')}</div>
                                <div className="truncate">exp: {show(r.expected)}</div>
                                {r.error ? (
                                  <div className="truncate text-[#d70015]">err: {r.error}</div>
                                ) : (
                                  <div className={`truncate ${r.pass ? '' : 'text-[#d70015]'}`}>
                                    got: {show(r.got)}
                                  </div>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
              )}
            </div>
              )}
            </div>

            {/* Step 5 · Inline Concept & Complexity Quick Check + Homework */}
            <div ref={quizRef} className="space-y-6">
              {lesson.miniQuiz && lesson.miniQuiz.length > 0 && (
              <div className="overflow-hidden rounded-3xl border border-apple-line/80 bg-white">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-apple-line/70 bg-apple-bg px-6 py-3.5">
                  <div className="flex items-center gap-2 text-sm font-semibold">
                    <HelpCircle className="h-4 w-4 text-apple-blue" />
                    <span>
                      {isDsaTrack || isStructuredDomain ? 'Path Step 5' : 'Step 3'} · Quick Concept &amp; Complexity Quiz
                    </span>
                  </div>
                  <span className="text-xs font-semibold text-apple-gray">
                    {!user
                      ? 'Sign in to answer & track'
                      : `${lesson.miniQuiz.filter((q) => quizAnswers[q.id] === q.correctIndex).length} / ${lesson.miniQuiz.length} correct`}
                  </span>
                </div>

                <div className="grid gap-5 p-6 sm:p-8 lg:grid-cols-2">
                  {lesson.miniQuiz.map((q, qIdx) => {
                    const chosen = quizAnswers[q.id];
                    const answered = chosen !== undefined;
                    const isCorrect = chosen === q.correctIndex;
                    return (
                      <div key={q.id} className="rounded-2xl border border-apple-line/70 bg-apple-bg/50 p-5">
                        <p className="text-xs font-semibold uppercase tracking-wider text-apple-blue">
                          Question {qIdx + 1}
                        </p>
                        <p className="mt-1.5 text-sm font-semibold text-apple-text">{q.question}</p>
                        <div className="mt-3 space-y-2">
                          {q.options.map((opt, optIdx) => {
                            const selected = chosen === optIdx;
                            const rightOpt = optIdx === q.correctIndex;
                            let btnCls =
                              'border-apple-line/80 bg-white text-apple-text hover:border-apple-blue/60';
                            if (answered) {
                              if (rightOpt) {
                                btnCls = 'border-[#248a3d] bg-[#e8f5e9] text-[#248a3d] font-semibold';
                              } else if (selected) {
                                btnCls = 'border-[#d70015] bg-[#fdecea] text-[#d70015]';
                              } else {
                                btnCls = 'border-apple-line/50 bg-white/60 text-apple-gray';
                              }
                            }
                            return (
                              <button
                                key={optIdx}
                                type="button"
                                onClick={() => {
                                  if (!user) {
                                    openAuthModal('signin');
                                    return;
                                  }
                                  setQuizAnswers((prev) => ({ ...prev, [q.id]: optIdx }));
                                }}
                                className={`flex w-full items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left text-xs transition ${btnCls}`}
                              >
                                <span>{opt}</span>
                                {answered && rightOpt && (
                                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#248a3d]" />
                                )}
                                {answered && selected && !rightOpt && (
                                  <XCircle className="h-4 w-4 shrink-0 text-[#d70015]" />
                                )}
                              </button>
                            );
                          })}
                        </div>
                        {answered && (
                          <p
                            className={`mt-3 rounded-xl px-3 py-2 text-xs leading-relaxed ${
                              isCorrect
                                ? 'bg-[#e8f5e9] text-[#248a3d]'
                                : 'bg-white text-apple-gray'
                            }`}
                          >
                            <strong>{isCorrect ? 'Correct: ' : 'Explanation: '}</strong>
                            {q.explanation}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* STEP 4: Daily Homework & Phase Checkpoint */}
            {(lesson.homework || lesson.phaseQuiz) && (
              <div className="grid gap-4 md:grid-cols-2">
                {lesson.homework && (
                  <div className="flex flex-col justify-between rounded-3xl border border-apple-line/80 bg-white p-6">
                    <div>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-apple-bg px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-apple-blue">
                        <Code2 className="h-3.5 w-3.5" /> Step 4 · {lesson.homework.platform} Homework
                      </span>
                      <h3 className="mt-3 text-lg font-semibold text-apple-text">
                        {lesson.homework.title}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-apple-gray">
                        Apply today’s pattern on {lesson.homework.platform} to lock in muscle memory under real judge constraints.
                      </p>
                    </div>
                    <a
                      href={lesson.homework.url}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-4 inline-flex w-fit items-center gap-2 rounded-full bg-apple-text px-4 py-2 text-xs font-semibold text-white transition hover:bg-apple-blue"
                    >
                      Solve on {lesson.homework.platform} <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                )}

                {lesson.phaseQuiz && (
                  <div className="flex flex-col justify-between rounded-3xl bg-[#141417] p-6 text-white">
                    <div>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#2997ff]">
                        <Award className="h-3.5 w-3.5" /> Phase Milestone Unlocked
                      </span>
                      <h3 className="mt-3 text-lg font-semibold">{lesson.phaseQuiz.label}</h3>
                      <p className="mt-1 text-xs leading-relaxed text-white/70">
                        Test your mastery of this phase with a timed checkpoint exam before advancing.
                      </p>
                    </div>
                    <Link
                      to={`/quiz/${lesson.phaseQuiz.slug}`}
                      className="mt-4 inline-flex w-fit items-center gap-2 rounded-full bg-apple-blue px-4 py-2 text-xs font-semibold text-white transition hover:bg-apple-bluehover"
                    >
                      Launch Phase Quiz <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                )}
              </div>
            )}
            </div>

            {/* Bottom Lesson Navigation Bar: Previous Lesson <-> Next Lesson */}
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-apple-bg px-6 py-4">
              {prevLesson ? (
                <button
                  onClick={() => navigate(`/learn/${topic.slug}/${prevLesson.id}`)}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-apple-text hover:text-apple-blue"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Lesson {prevLesson.number}: {prevLesson.title}
                </button>
              ) : (
                <Link to="/learn" className="text-sm font-medium text-apple-gray hover:text-apple-text">
                  ← Back to all courses
                </Link>
              )}

              {nextLesson ? (
                <button
                  onClick={() => navigate(`/learn/${topic.slug}/${nextLesson.id}`)}
                  className="btn btn-primary !py-2.5 text-sm"
                >
                  Next: Lesson {nextLesson.number} <ArrowRight className="h-4 w-4" />
                </button>
              ) : (
                <Link to="/practice" className="btn btn-primary !py-2.5 text-sm">
                  Course finished! Open full Practice Arena <ArrowRight className="h-4 w-4" />
                </Link>
              )}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
