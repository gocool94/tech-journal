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
  HelpCircle,
  Lightbulb,
  Loader2,
  Lock,
  Play,
  PlayCircle,
  RotateCcw,
  Terminal,
  UserCheck,
  XCircle,
} from 'lucide-react';
import { loadPython, runJavaScript, runPython, show, type RunOutput } from '../lib/runner';
import { lessonKey, progress, streak, useProgress } from '../lib/progress';
import { openAuthModal, useAuth } from '../lib/auth';
import { useCourses } from '../lib/videosCsv';
import { useSeo } from '../lib/seo';
import VideoPlayer from '../components/VideoPlayer';
import AdSlot from '../components/AdSlot';
import { ease } from '../components/motion';
import type { DsaDayLabMeta } from '../data/tracks/dsa105/labTypes';
import type { SpacedReviewItem } from '../components/DsaMasteryLab';
import { loadDsaCompletionDates, recordDsaCompletionDate } from '../components/DsaStreakHub';

const DsaMasteryLab = lazy(() => import('../components/DsaMasteryLab'));
const DsaStreakHub = lazy(() => import('../components/DsaStreakHub'));

type Lang = 'py' | 'js';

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

  const [lang, setLang] = useState<Lang>(() => (localStorage.getItem('tj:lang') as Lang) || 'py');
  const [code, setCode] = useState('');
  const [output, setOutput] = useState<RunOutput | null>(null);
  const [running, setRunning] = useState(false);
  const [showSolution, setShowSolution] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [dsaLabMeta, setDsaLabMeta] = useState<DsaDayLabMeta | null>(null);
  const practiceRef = useRef<HTMLDivElement | null>(null);

  const isDsaTrack = topic.slug === 'python-dsa-105';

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
    progress.recordWatch({
      courseSlug: topic.slug,
      courseTitle: topic.title,
      lessonId: lesson.id,
      lessonNumber: lesson.number,
      lessonTitle: lesson.title,
      videoUrl: lesson.videoUrl || lesson.videoId,
    });
  }, [topic.slug, topic.title, lesson.id, lesson.number, lesson.title, lesson.videoUrl, lesson.videoId]);

  useEffect(() => {
    setCode(localStorage.getItem(draftKey) ?? lesson.practice.starter[lang]);
    setOutput(null);
    setShowSolution(false);
    setQuizAnswers({});
  }, [draftKey, lesson.id, lang]); // eslint-disable-line react-hooks/exhaustive-deps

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

  const extensions = useMemo(() => [lang === 'js' ? javascript() : python()], [lang]);

  const runPractice = async () => {
    setRunning(true);
    setOutput(null);
    const fn = lesson.practice.fn[lang];
    const out =
      lang === 'js'
        ? await runJavaScript(code, fn, lesson.practice.tests)
        : await runPython(code, fn, lesson.practice.tests);
    setOutput(out);
    setRunning(false);
    if (!out.fatal && out.results.length > 0 && out.results.every((r) => r.pass)) {
      progress.markLessonDone(currentKey);
      if (isDsaTrack) recordDsaCompletionDate(lesson.id);
    }
  };

  const resetCode = () => {
    localStorage.removeItem(draftKey);
    setCode(lesson.practice.starter[lang]);
    setOutput(null);
  };

  const fillSolution = () => {
    setShowSolution(true);
    setCode(lesson.practice.solution[lang]);
  };

  const completedCount = topic.lessons.filter((l) => p.lessons.includes(lessonKey(topic.slug, l.id))).length;
  const pct = Math.round((completedCount / topic.lessons.length) * 100);
  const passed = output?.results.filter((r) => r.pass).length ?? 0;
  const total = output?.results.length ?? 0;
  const allPassed = Boolean(output && !output.fatal && total > 0 && passed === total);

  return (
    <div className="py-6 sm:py-8">
      {/* Top Course Breadcrumb & Progress Header */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-apple-bg px-5 py-4 sm:px-7">
        <div className="flex flex-wrap items-center gap-3">
          <Link
            to="/learn"
            className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-apple-text shadow-sm transition hover:text-apple-blue"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            All Courses
          </Link>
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
              SQL Arena · 300 DuckDB Problems <ArrowRight className="h-3.5 w-3.5" />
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

      {/* Stage Tabs (Basic -> Intermediate -> OOP -> Advanced -> Daily Problems) */}
      {stages.length > 0 && (
        <div className="mb-6 overflow-x-auto rounded-3xl border border-apple-line/70 bg-white p-2 shadow-sm">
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

      {/* 105-Day DSA Streak, Heatmap & Shareable Milestone Card */}
      {isDsaTrack && (
        <div className="mb-6">
          <Suspense fallback={null}>
            <DsaStreakHub
              lessons={topic.lessons}
              currentLesson={lesson}
              completedIds={completedDsaIds}
              streakDays={streak(p.days)}
              onSelectLesson={(id) => navigate(`/learn/${topic.slug}/${id}`)}
            />
          </Suspense>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[310px_1fr]">
        {/* Left Syllabus Rail: Lesson 1, Lesson 2, Lesson 3... */}
        <aside className="space-y-4">
          <div className="card p-3.5">
            <div className="flex items-center justify-between px-3 py-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-apple-gray">
                {selectedStage === 'ALL' ? 'Course Syllabus' : selectedStage}
              </p>
              <span className="text-[11px] font-semibold text-apple-blue">
                {visibleLessons.length} lessons
              </span>
            </div>
            <div className="mt-1 max-h-[620px] space-y-1.5 overflow-y-auto pr-1">
              {visibleLessons.map((item) => {
                const active = item.id === lesson.id;
                const itemKey = lessonKey(topic.slug, item.id);
                const done = p.lessons.includes(itemKey);
                const seen = !done && p.history.some((h) => h.key === itemKey);
                return (
                  <button
                    key={item.id}
                    onClick={() => navigate(`/learn/${topic.slug}/${item.id}`)}
                    className="relative flex w-full items-start gap-3 rounded-2xl p-3 text-left transition"
                  >
                    {active && (
                      <motion.span
                        layoutId="lesson-active-pill"
                        className="absolute inset-0 rounded-2xl bg-white shadow-sm"
                        transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      />
                    )}
                    <span className="relative mt-0.5 shrink-0">
                      {done ? (
                        <CheckCircle2 className="h-5 w-5 text-[#248a3d]" />
                      ) : (
                        <span
                          className={`flex h-5 w-5 items-center justify-center rounded-full text-xs font-bold ${
                            active
                              ? 'bg-apple-blue text-white'
                              : seen
                                ? 'bg-apple-blue/15 text-apple-blue'
                                : 'bg-white text-apple-gray'
                          }`}
                        >
                          {item.number}
                        </span>
                      )}
                    </span>
                    <span className="relative flex-1">
                      <span className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-apple-blue">
                        <span>
                          Lesson {item.number} · {item.duration}
                        </span>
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

          {/* Topic Exam / Snowflake SnowPro Training Link */}
          <div className="rounded-3xl bg-[#141417] p-4 text-white">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#2997ff]">
              Certification Prep
            </p>
            <p className="mt-1 text-sm font-semibold">Ready to test your knowledge?</p>
            <div className="mt-3 flex flex-col gap-2">
              <Link
                to={`/quiz/${topic.slug}?mode=proctored`}
                className="inline-flex items-center justify-between rounded-2xl bg-apple-blue px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-apple-bluehover"
              >
                <span>Take {topic.title} Proctored Quiz</span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0" />
              </Link>
              {topic.slug === 'snowflake' && (
                <Link
                  to="/snowflake-exam"
                  className="inline-flex items-center justify-between rounded-2xl bg-white/10 px-3.5 py-2 text-xs font-semibold text-[#56ccf2] transition hover:bg-white/20"
                >
                  <span>SnowPro Core Exam Training</span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                </Link>
              )}
            </div>
          </div>

          {/* Switch to another course quickly */}
          <div className="rounded-3xl border border-apple-line/70 bg-white p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-apple-gray">Other Courses</p>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {learnTopics.map((t) => (
                <Link
                  key={t.slug}
                  to={`/learn/${t.slug}`}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                    t.slug === topic.slug
                      ? 'bg-apple-text text-white'
                      : 'bg-apple-bg text-apple-gray hover:text-apple-text'
                  }`}
                >
                  {t.title}
                </Link>
              ))}
            </div>
          </div>
        </aside>

        {/* Main Lesson Content: Watch + Notes + Practice IDE */}
        <AnimatePresence mode="wait">
          <motion.div
            key={lesson.id}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.35, ease }}
            className="space-y-6"
          >
            {/* Lesson Header Card */}
            <div className="rounded-3xl border border-apple-line/80 bg-white p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="rounded-full bg-apple-blue/10 px-3.5 py-1 text-xs font-semibold text-apple-blue">
                    Lesson {lesson.number} of {topic.lessons.length}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-apple-gray">
                    <Clock className="h-3.5 w-3.5" /> {lesson.duration}
                  </span>
                </div>

                <button
                  onClick={() => {
                    progress.toggleLesson(currentKey);
                    if (isDsaTrack && !isLessonDone) recordDsaCompletionDate(lesson.id);
                  }}
                  className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                    isLessonDone
                      ? 'bg-[#e8f5e9] text-[#248a3d]'
                      : 'bg-apple-bg text-apple-text hover:bg-[#ececf0]'
                  }`}
                >
                  {isLessonDone ? <CheckCircle2 className="h-4 w-4" /> : <Circle className="h-4 w-4" />}
                  {isLessonDone ? 'Lesson Completed' : 'Mark Lesson Complete'}
                </button>
              </div>

              <h1 className="mt-3 text-2xl font-semibold sm:text-3xl">
                Lesson {lesson.number}: {lesson.title}
              </h1>
              <p className="mt-2 text-base leading-relaxed text-apple-gray">{lesson.summary}</p>
            </div>

            {/* STEP 1: Embedded In-Page Video Player & Concept Walkthrough */}
            <div className="overflow-hidden rounded-3xl border border-apple-line/80 bg-white">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-apple-line/70 bg-apple-bg px-6 py-3.5">
                <div className="flex items-center gap-2 text-sm font-semibold">
                  <PlayCircle className="h-4 w-4 text-apple-blue" />
                  <span>Step 1 · Watch Lesson Video</span>
                </div>
                <span className="text-xs font-medium text-apple-gray">
                  Lesson {lesson.number} · {lesson.duration}
                </span>
              </div>

              <div className="space-y-6 p-6 sm:p-8">
                {/* Embedded Video Player (Never navigates away from the site!) */}
                <VideoPlayer
                  url={lesson.videoUrl || lesson.videoId || topic.playlistId}
                  title={`Lesson ${lesson.number}: ${lesson.title}`}
                />

                {/* Code Blueprint & Key Takeaways Grid */}
                <div className="grid gap-5 lg:grid-cols-12">
                  {/* Key Takeaways */}
                  <div className="rounded-2xl bg-apple-bg p-5 lg:col-span-6">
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

                  {/* Lesson Code Blueprint */}
                  <div className="rounded-2xl bg-[#141417] p-5 text-white lg:col-span-6">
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

            {/* Interactive DSA Intuition, Visualizer, Bug Hunt, Parsons, TLE & Trade-off Lab */}
            {isDsaTrack && dsaLabMeta && (
              <Suspense fallback={null}>
                <DsaMasteryLab
                  meta={dsaLabMeta}
                  lesson={lesson}
                  spacedReview={spacedReview}
                  onJumpToStep2={() => practiceRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                />
              </Suspense>
            )}

            {/* Non-intrusive AdSense slot between Step 1 (Video) and Step 2 (Practice IDE) */}
            <AdSlot format="horizontal" />

            {/* STEP 2: Hands-on Practice IDE right inside the lesson */}
            <div ref={practiceRef} className="overflow-hidden rounded-3xl border border-apple-line/80 bg-white">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-apple-line/70 bg-apple-bg px-6 py-3.5">
                <div className="flex items-center gap-2 text-sm font-semibold">
                  <Code2 className="h-4 w-4 text-apple-blue" />
                  <span>
                    Step 2 · Hands-On Practice for Lesson {lesson.number}: {lesson.practice.title}
                  </span>
                </div>
                <span className="text-xs text-apple-gray">
                  Pass all test cases to automatically complete Lesson {lesson.number}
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
              <div className="grid gap-6 p-6 sm:p-8 xl:grid-cols-12">
                {/* Problem instructions */}
                <div className="space-y-4 xl:col-span-5">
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
                        {lesson.practice.fn[lang]}
                      </code>{' '}
                      and click <strong>Run &amp; Check</strong>.
                    </p>
                    <button
                      type="button"
                      onClick={fillSolution}
                      className="mt-2.5 inline-flex items-center gap-1.5 font-semibold text-apple-blue hover:underline"
                    >
                      <Lightbulb className="h-3.5 w-3.5" />
                      {showSolution ? 'Solution loaded in editor' : 'Stuck? Load reference solution'}
                    </button>
                  </div>
                </div>

                {/* Embedded CodeMirror Editor + Test Runner */}
                <div className="flex flex-col gap-4 xl:col-span-7">
                  <div className="overflow-hidden rounded-2xl border border-apple-line">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-apple-line bg-apple-bg px-3.5 py-2">
                      <div className="flex rounded-full bg-white p-0.5">
                        {(['py', 'js'] as Lang[]).map((l) => (
                          <button
                            key={l}
                            onClick={() => setLang(l)}
                            className={`rounded-full px-3.5 py-1 text-xs font-semibold transition ${
                              lang === l ? 'bg-apple-text text-white' : 'text-apple-gray hover:text-apple-text'
                            }`}
                          >
                            {l === 'py' ? 'Python' : 'JavaScript'}
                          </button>
                        ))}
                      </div>

                      <div className="flex items-center gap-2">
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

                    <CodeMirror
                      value={code}
                      height="220px"
                      theme="light"
                      extensions={extensions}
                      onChange={onChange}
                      basicSetup={{ tabSize: 4 }}
                    />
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

            {/* STEP 3: Inline Concept & Complexity Quick Check */}
            {lesson.miniQuiz && lesson.miniQuiz.length > 0 && (
              <div className="overflow-hidden rounded-3xl border border-apple-line/80 bg-white">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-apple-line/70 bg-apple-bg px-6 py-3.5">
                  <div className="flex items-center gap-2 text-sm font-semibold">
                    <HelpCircle className="h-4 w-4 text-apple-blue" />
                    <span>Step 3 · Quick Concept &amp; Complexity Quiz</span>
                  </div>
                  <span className="text-xs font-semibold text-apple-gray">
                    {lesson.miniQuiz.filter((q) => quizAnswers[q.id] === q.correctIndex).length} /{' '}
                    {lesson.miniQuiz.length} correct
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
                                onClick={() =>
                                  setQuizAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                                }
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
