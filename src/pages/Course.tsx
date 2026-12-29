import { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Circle,
  Clock,
  PanelLeftOpen,
  PlayCircle,
  UserCheck,
  X,
} from 'lucide-react';
import { lessonKey, progress, streak, useProgress } from '../lib/progress';
import { recordCourseUsage } from '../lib/courseUsage';
import { openAuthModal, useAuth } from '../lib/auth';
import { useCourses } from '../lib/videosCsv';
import { useSeo } from '../lib/seo';
import { resolveCourseFallbackVideo } from '../data/curatedVideos';
import { findCategoryForCourseSlug } from '../data/projectCategoryMap';
import VideoPlayer from '../components/VideoPlayer';
import { ease } from '../components/motion';
import DsaStreakHub, { recordDsaCompletionDate } from '../components/DsaStreakHub';

const DsaTrackPathOverview = lazy(() => import('../components/DsaTrackPathOverview'));
const DsaTopicProblemsStudio = lazy(() => import('../components/DsaTopicProblemsStudio'));
const ProjectStudioCard = lazy(() => import('../components/ProjectStudioCard'));
const ThreeHeroShowcase = lazy(() => import('../components/ThreeHeroShowcase'));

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
  const isDsaTrack = topic.slug === 'python-dsa-105';
  const unitLabel = isDsaTrack ? 'Day' : 'Lesson';
  const [syllabusOpen, setSyllabusOpen] = useState(false);

  useEffect(() => {
    recordCourseUsage(topic.slug, 1);
  }, [topic.slug, lesson.id]);

  useEffect(() => {
    setSyllabusOpen(false);
  }, [topic.slug, lesson.id]);

  const completedTopicIds = useMemo(() => {
    const s = new Set<string>();
    const prefix = `${topic.slug}:`;
    for (const k of p.lessons) {
      if (k.startsWith(prefix)) s.add(k.slice(prefix.length));
    }
    return s;
  }, [p.lessons, topic.slug]);

  const stages = useMemo(
    () => Array.from(new Set(topic.lessons.map((l) => l.stage).filter((s): s is string => Boolean(s)))),
    [topic.lessons],
  );

  const solvedProblemsSet = useMemo(() => new Set(p.solved), [p.solved]);
  const resolvedVideoUrl =
    lesson.videoUrl ||
    lesson.videoId ||
    resolveCourseFallbackVideo(topic.slug, lesson.id, lesson.title) ||
    topic.playlistId;

  const currentKey = lessonKey(topic.slug, lesson.id);
  const isLessonDone = p.lessons.includes(currentKey);

  useEffect(() => {
    if (!user) return;
    progress.recordWatch({
      courseSlug: topic.slug,
      courseTitle: topic.title,
      lessonId: lesson.id,
      lessonNumber: lesson.number,
      lessonTitle: lesson.title,
      videoUrl: resolvedVideoUrl,
    });
  }, [user, topic.slug, topic.title, lesson.id, lesson.number, lesson.title, resolvedVideoUrl]);

  const completedCount = topic.lessons.filter((l) => p.lessons.includes(lessonKey(topic.slug, l.id))).length;
  const pct = Math.round((completedCount / topic.lessons.length) * 100);
  const mappedCategory = useMemo(() => findCategoryForCourseSlug(topic.slug), [topic.slug]);

  return (
    <div className="py-6 sm:py-8">
      {/* Top Course Breadcrumb, Distraction-Free Syllabus Toggle & Progress Header */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-slate-200/80 bg-white/95 px-5 py-4 shadow-xs backdrop-blur sm:px-7">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setSyllabusOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-full bg-apple-text px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-apple-blue"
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
          <span className="text-xs font-semibold text-apple-gray">
            {completedCount} of {topic.lessons.length} completed ({pct}%)
          </span>
          <div className="h-2 w-28 overflow-hidden rounded-full bg-slate-100">
            <motion.div
              className="h-full rounded-full bg-apple-blue"
              initial={{ width: 0 }}
              animate={{ width: `${pct}%` }}
              transition={{ duration: 0.45, ease }}
            />
          </div>
        </div>
      </div>

      {/* Optional Sync Banner when browsing as guest */}
      {!user && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white/90 px-4 py-2.5 text-xs shadow-2xs">
          <div className="flex items-center gap-2 text-apple-gray">
            <UserCheck className="h-4 w-4 shrink-0 text-apple-blue" />
            <span>
              <strong className="text-apple-text">Instant Open Access:</strong> Progress saves automatically in your browser. Sign in free anytime to sync across devices.
            </span>
          </div>
          <button type="button" onClick={() => openAuthModal('signin')} className="btn btn-primary !px-3.5 !py-1 text-xs">
            Sign In
          </button>
        </div>
      )}

      {/* Streak & Visual Learning Track (Kept across courses) */}
      <div className="mb-6 space-y-4">
        <Suspense fallback={null}>
          <DsaStreakHub
            lessons={topic.lessons}
            currentLesson={lesson}
            completedIds={completedTopicIds}
            streakDays={streak(p.days)}
            onSelectLesson={(id) => navigate(`/learn/${topic.slug}/${id}`)}
            courseTitle={topic.title}
            unitLabel={unitLabel}
          />
          {stages.length > 0 && (
            <DsaTrackPathOverview
              stages={stages}
              lessons={topic.lessons}
              currentStage={lesson.stage}
              completedIds={completedTopicIds}
              onSelectStage={(_st, firstId) => navigate(`/learn/${topic.slug}/${firstId}`)}
              unitLabel={isDsaTrack ? 'Days' : 'Lessons'}
              subtitle={`See how all ${stages.length} phases in ${topic.title} progress visually from basics to advanced.`}
            />
          )}
        </Suspense>
      </div>

      {/* Collapsible Distraction-Free Syllabus Drawer */}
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
                    <p className="text-xs font-bold uppercase tracking-wider text-apple-blue">Course Syllabus</p>
                    <p className="text-[11px] font-medium text-apple-gray">
                      {topic.lessons.length} topics · select one to focus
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
                  {topic.lessons.map((item) => {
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
                              {unitLabel} {item.number} · {item.duration}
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

      {/* Focused Learning Canvas: Topic Video + Basic-to-Hard Topic Problems */}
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
            {/* Compact Futuristic Topic Header */}
            <div className="holo-dark-panel overflow-hidden rounded-3xl border border-white/10 p-6 text-white sm:p-8">
              <div className="pointer-events-none absolute -right-10 -top-10 hidden h-56 w-56 opacity-70 lg:block">
                <Suspense fallback={null}>
                  <ThreeHeroShowcase variant={topic.slug === 'sql' ? 'practice' : 'learn'} />
                </Suspense>
              </div>
              <div className="relative flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setSyllabusOpen(true)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3.5 py-1 text-xs font-semibold text-[#56ccf2] backdrop-blur hover:bg-white/20"
                  >
                    {unitLabel} {lesson.number} of {topic.lessons.length}
                  </button>
                  {lesson.stage && (
                    <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-white/90">
                      {lesson.stage}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-white/70">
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
                      ? 'bg-[#30d158]/20 text-[#4ade80] ring-1 ring-[#30d158]/40'
                      : 'bg-white/15 text-white hover:bg-white/25'
                  }`}
                >
                  {isLessonDone ? <CheckCircle2 className="h-4 w-4" /> : <Circle className="h-4 w-4" />}
                  {isLessonDone ? 'Completed' : 'Mark Complete'}
                </button>
              </div>

              <h1 className="relative mt-3 text-2xl font-semibold text-white sm:text-3xl">
                {unitLabel} {lesson.number}: {lesson.title}
              </h1>
              <p className="relative mt-2 max-w-3xl text-sm leading-relaxed text-white/75 sm:text-base">{lesson.summary}</p>
              {mappedCategory && (
                <div className="relative mt-4 flex flex-wrap items-center gap-2">
                  <Link
                    to={`/projects?cat=${mappedCategory.slug}`}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-bold text-[#56ccf2] backdrop-blur transition hover:bg-white/25"
                  >
                    Explore 1,000 Mapped {mappedCategory.name} Projects →
                  </Link>
                </div>
              )}
            </div>

            {/* Matched Topic YouTube Video */}
            <div className="overflow-hidden rounded-3xl border border-apple-line/80 bg-white">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-apple-line/70 bg-apple-bg px-6 py-3.5">
                <div className="flex items-center gap-2 text-sm font-semibold">
                  <PlayCircle className="h-4 w-4 text-apple-blue" />
                  <span>Topic Video · {lesson.title}</span>
                </div>
                <span className="text-xs font-medium text-apple-gray">
                  {unitLabel} {lesson.number} · {lesson.duration}
                </span>
              </div>

              <div className="p-5 sm:p-8">
                <VideoPlayer
                  url={resolvedVideoUrl}
                  title={`${unitLabel} ${lesson.number}: ${lesson.title}`}
                />
              </div>
            </div>

            {/* Interactive Multi-File Project Blueprint Studio (for Project Courses & Capstone tracks) */}
            {lesson.project && (
              <Suspense fallback={null}>
                <ProjectStudioCard
                  lessonId={`${topic.slug}:${lesson.id}`}
                  project={lesson.project}
                  canParticipate={Boolean(user)}
                  onRequireAuth={() => openAuthModal('signin')}
                  onJumpToPractice={() => {
                    document.getElementById('topic-problems-studio')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                />
              </Suspense>
            )}

            {/* 6+ Topic-Matched Problems (Basic/Easy -> Medium -> Hard) + Live In-Page IDE */}
            <div id="topic-problems-studio">
              <Suspense fallback={null}>
                <DsaTopicProblemsStudio
                  topicSlug={topic.slug}
                  lesson={lesson}
                  solvedIds={solvedProblemsSet}
                  isLessonDone={isLessonDone}
                  onMarkLessonDone={() => {
                    progress.markLessonDone(currentKey);
                    recordCourseUsage(topic.slug, 2);
                    if (isDsaTrack) recordDsaCompletionDate(lesson.id);
                  }}
                  nextLesson={nextLesson}
                  onGoNextLesson={
                    nextLesson ? () => navigate(`/learn/${topic.slug}/${nextLesson.id}`) : undefined
                  }
                  canParticipate={Boolean(user)}
                  onRequireAuth={() => openAuthModal('signin')}
                />
              </Suspense>
            </div>

            {/* Bottom Lesson Navigation Bar */}
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-apple-bg px-6 py-4">
              {prevLesson ? (
                <button
                  onClick={() => navigate(`/learn/${topic.slug}/${prevLesson.id}`)}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-apple-text hover:text-apple-blue"
                >
                  <ArrowLeft className="h-4 w-4" />
                  {unitLabel} {prevLesson.number}: {prevLesson.title}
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
                  Next: {unitLabel} {nextLesson.number} <ArrowRight className="h-4 w-4" />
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
