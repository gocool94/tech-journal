import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  Code2,
  Compass,
  FileSpreadsheet,
  Layers,
  PlayCircle,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { lessonCount } from '../data/learning';
import { lessonKey, useProgress } from '../lib/progress';
import { useCourses } from '../lib/videosCsv';
import { openCsvManager } from '../components/CsvManagerModal';
import { Reveal, Words, ease } from '../components/motion';

const levelStyle = {
  Beginner: 'bg-[#e8f5e9] text-[#248a3d]',
  Intermediate: 'bg-[#e8f1fd] text-apple-blue',
  Advanced: 'bg-[#fff3e0] text-[#c93400]',
} as const;

const flowSteps = [
  {
    icon: Compass,
    title: '1. No Random Video Rabbit Holes',
    text: 'On YouTube, sidebar recommendations pull you into unrelated topics. Here, every course follows a strict Lesson 1 -> Lesson 2 sequence.',
  },
  {
    icon: Layers,
    title: '2. Video + Notes + Code Blueprint',
    text: 'Each lesson pairs the video with structured key takeaways and a reference code blueprint so you never lose the learning thread.',
  },
  {
    icon: Code2,
    title: '3. Immediate Practice in Every Lesson',
    text: 'Watching passively creates a false sense of mastery. Every single lesson includes an embedded coding checkpoint before you move to the next.',
  },
];

export default function Learn() {
  const p = useProgress();
  const { topics: learnTopics, csvRowCount } = useCourses();

  return (
    <div className="space-y-12 py-8 sm:py-10">
      {/* Header */}
      <section className="relative overflow-hidden rounded-3xl bg-apple-bg p-7 sm:p-10">
        <div className="pointer-events-none absolute -right-16 -top-16 h-72 w-72 rounded-full bg-apple-blue/10 blur-3xl" />
        <div className="relative max-w-3xl">
          <motion.span
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease }}
            className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-apple-blue shadow-sm"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Structured Learning Tracks
          </motion.span>
          <h1 className="mt-4 text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl">
            <Words text="Stop watching random videos. Learn in flow." />
          </h1>
          <p className="mt-3 text-base text-apple-gray sm:text-lg">
            Click any technology below to open its dedicated course webpage—every lesson video is loaded from{' '}
            <code className="rounded bg-white px-1.5 py-0.5 font-mono text-xs text-apple-blue">public/videos.csv</code>{' '}
            and plays embedded directly inside the lesson page alongside notes and a built-in coding practice IDE.
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button onClick={openCsvManager} className="btn btn-primary !px-4 !py-2 text-xs">
              <FileSpreadsheet className="h-4 w-4" />
              Upload / Edit Videos CSV ({csvRowCount} videos loaded)
            </button>
          </div>
        </div>

        {/* Why this solves the random-video problem */}
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {flowSteps.map((s, i) => (
            <Reveal key={s.title} delay={i * 0.08} y={16}>
              <div className="h-full rounded-2xl bg-white p-5 shadow-sm">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-apple-bg text-apple-blue">
                  <s.icon className="h-5 w-5" />
                </div>
                <h2 className="mt-3 text-base font-semibold">{s.title}</h2>
                <p className="mt-1.5 text-xs leading-relaxed text-apple-gray sm:text-sm">{s.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Course Cards Grid */}
      <section>
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-apple-blue">All Technologies</p>
            <h2 className="mt-1 text-2xl font-semibold sm:text-3xl">Choose a Course Track</h2>
          </div>
          <p className="flex items-center gap-1.5 text-xs font-medium text-apple-gray">
            <ShieldCheck className="h-4 w-4 text-[#248a3d]" />
            Progress is saved automatically in your browser
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {learnTopics.map((topic, idx) => {
            const total = lessonCount(topic);
            const completed = topic.lessons.filter((l) => p.lessons.includes(lessonKey(topic.slug, l.id))).length;
            const pct = total > 0 ? Math.round((completed / total) * 100) : 0;

            return (
              <Reveal key={topic.slug} delay={(idx % 2) * 0.07} y={20}>
                <motion.div
                  whileHover={{ y: -4 }}
                  transition={{ type: 'spring', stiffness: 280, damping: 24 }}
                  className="flex h-full flex-col justify-between rounded-3xl border border-apple-line/80 bg-white p-6 shadow-sm transition hover:border-apple-blue/40 hover:shadow-md sm:p-7"
                >
                  <div>
                    {/* Top row */}
                    <div className="flex items-center justify-between gap-3">
                      <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-apple-gray">
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-apple-bg text-apple-text">
                          {idx + 1}
                        </span>
                        {total} Structured Lessons
                      </span>
                      <span className={`rounded-full px-3 py-0.5 text-xs font-semibold ${levelStyle[topic.level]}`}>
                        {topic.level}
                      </span>
                    </div>

                    {/* Title & description */}
                    <Link to={`/learn/${topic.slug}`} className="group mt-3 block">
                      <h3 className="text-2xl font-semibold transition-colors group-hover:text-apple-blue">
                        {topic.title}
                      </h3>
                      <p className="mt-1.5 text-sm text-apple-gray">{topic.blurb}</p>
                    </Link>

                    {/* Progress bar */}
                    <div className="mt-4">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-apple-gray">Course progress</span>
                        <span className="font-semibold">
                          {completed} / {total} lessons ({pct}%)
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-apple-bg">
                        <div
                          className="h-full rounded-full bg-apple-blue transition-all duration-500"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>

                    {/* Direct lesson links preview (Lesson 1, Lesson 2...) */}
                    <div className="mt-5 space-y-2 border-t border-apple-line/60 pt-4">
                      <p className="text-xs font-semibold uppercase tracking-wider text-apple-gray">
                        Course Syllabus (Watch + Practice)
                      </p>
                      <ul className="space-y-1.5">
                        {topic.lessons.map((lesson) => {
                          const isDone = p.lessons.includes(lessonKey(topic.slug, lesson.id));
                          return (
                            <li key={lesson.id}>
                              <Link
                                to={`/learn/${topic.slug}/${lesson.id}`}
                                className="flex items-center justify-between gap-3 rounded-xl bg-apple-bg/70 px-3.5 py-2.5 text-xs transition hover:bg-apple-bg"
                              >
                                <span className="flex items-center gap-2.5 font-medium text-apple-text">
                                  {isDone ? (
                                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#248a3d]" />
                                  ) : (
                                    <PlayCircle className="h-4 w-4 shrink-0 text-apple-blue" />
                                  )}
                                  <span>
                                    <strong className="font-semibold">Lesson {lesson.number}:</strong> {lesson.title}
                                  </span>
                                </span>
                                <span className="shrink-0 text-[11px] text-apple-gray">{lesson.duration}</span>
                              </Link>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  </div>

                  {/* Action button */}
                  <div className="mt-6 pt-2">
                    <Link to={`/learn/${topic.slug}`} className="btn btn-primary w-full justify-between !px-5 !py-3 text-sm">
                      <span>{completed > 0 ? `Continue ${topic.title}` : `Start ${topic.title} (Lesson 1)`}</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </motion.div>
              </Reveal>
            );
          })}
        </div>
      </section>
    </div>
  );
}
