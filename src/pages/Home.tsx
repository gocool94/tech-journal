import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Code2,
  Compass,
  Flame,
  GraduationCap,
  Play,
  Sparkles,
} from 'lucide-react';
import { site } from '../data/site';
import { learnTopics, lessonCount } from '../data/learning';
import { problems } from '../data/problems';
import { posts } from '../lib/blogs';
import { streak, useProgress } from '../lib/progress';
import { Reveal, Words, ease } from '../components/motion';

const levelStyle = {
  Beginner: 'bg-[#e8f5e9] text-[#248a3d]',
  Intermediate: 'bg-[#e8f1fd] text-apple-blue',
  Advanced: 'bg-[#fff3e0] text-[#c93400]',
} as const;

export default function Home() {
  const p = useProgress();
  const days = streak(p.days);
  const totalLessons = learnTopics.reduce((n, t) => n + lessonCount(t), 0);
  const lastTopic = learnTopics.find((t) => t.slug === p.last?.topic) ?? learnTopics[0];
  const nextProblem = problems.find((pr) => !p.solved.includes(pr.id)) ?? problems[0];

  return (
    <div className="space-y-12 py-8 sm:py-10">
      {/* Welcome / Student Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-apple-bg p-7 sm:p-10">
        <div className="pointer-events-none absolute -right-16 -top-16 h-72 w-72 rounded-full bg-apple-blue/10 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 right-1/4 h-56 w-56 rounded-full bg-[#7b61ff]/10 blur-3xl" />

        <div className="relative grid items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease }}
              className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-apple-blue shadow-sm"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Student Learning Hub
            </motion.div>

            <h1 className="mt-4 text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl">
              <Words text="Learn technology step by step." delay={0.05} />
            </h1>
            <p className="mt-3 max-w-xl text-base text-apple-gray sm:text-lg">
              Follow a structured learning path from Linux, Python and SQL to Data Engineering, PySpark, Cloud and coding practice—all in one workspace.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link to={`/learn/${lastTopic.slug}`} className="btn btn-primary">
                <Play className="h-4 w-4" />
                {p.last ? `Continue ${lastTopic.title}` : `Start with ${lastTopic.title}`}
              </Link>
              <Link to={`/practice/${nextProblem.id}`} className="btn bg-white text-apple-text shadow-sm hover:bg-[#ececf0]">
                <Code2 className="h-4 w-4 text-apple-blue" />
                Practice: {nextProblem.title}
              </Link>
            </div>
          </div>

          {/* Student Stats Grid */}
          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:col-span-5 lg:grid-cols-2">
            <div className="rounded-2xl bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between text-apple-gray">
                <span className="text-xs font-medium">Streak</span>
                <Flame className={`h-4 w-4 ${days > 0 ? 'text-[#ff9500]' : 'text-apple-gray'}`} />
              </div>
              <p className="mt-2 text-3xl font-semibold">{days}d</p>
              <p className="mt-1 text-xs text-apple-gray">Active learning</p>
            </div>

            <div className="rounded-2xl bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between text-apple-gray">
                <span className="text-xs font-medium">Problems</span>
                <Code2 className="h-4 w-4 text-apple-blue" />
              </div>
              <p className="mt-2 text-3xl font-semibold">
                {p.solved.length}
                <span className="text-lg font-normal text-apple-gray">/{problems.length}</span>
              </p>
              <p className="mt-1 text-xs text-apple-gray">Solved in IDE</p>
            </div>

            <div className="col-span-2 rounded-2xl bg-white p-5 shadow-sm sm:col-span-1 lg:col-span-2">
              <div className="flex items-center justify-between text-apple-gray">
                <span className="text-xs font-medium">Learning Modules</span>
                <GraduationCap className="h-4 w-4 text-[#248a3d]" />
              </div>
              <div className="mt-2 flex items-baseline justify-between">
                <p className="text-2xl font-semibold">{learnTopics.length} tracks</p>
                <span className="text-xs text-apple-gray">
                  {p.lessons.length}/{totalLessons || learnTopics.length} completed
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Structured Learning Roadmap */}
      <section>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-apple-blue">Step-by-step Roadmap</p>
            <h2 className="mt-1 text-2xl font-semibold sm:text-3xl">Recommended Learning Path</h2>
            <p className="mt-1 text-sm text-apple-gray">
              Ordered from foundational skills to advanced data engineering and interview preparation.
            </p>
          </div>
          <Link to="/learn" className="link text-sm font-medium">
            Open learning workspace <ChevronRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {learnTopics.map((topic, i) => {
            const count = lessonCount(topic);
            const done = p.lessons.filter((k) => k.startsWith(`${topic.slug}:`)).length;
            return (
              <Reveal key={topic.slug} delay={(i % 3) * 0.06} y={20}>
                <motion.div whileHover={{ y: -4 }} transition={{ type: 'spring', stiffness: 300, damping: 24 }} className="h-full">
                  <Link
                    to={`/learn/${topic.slug}`}
                    className="group flex h-full flex-col justify-between rounded-3xl border border-apple-line/70 bg-white p-6 transition hover:border-apple-blue/40 hover:shadow-md"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-apple-bg text-xs font-semibold text-apple-text">
                          {i + 1}
                        </span>
                        <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${levelStyle[topic.level]}`}>
                          {topic.level}
                        </span>
                      </div>

                      <h3 className="mt-4 text-xl font-semibold group-hover:text-apple-blue">{topic.title}</h3>
                      <p className="mt-1.5 text-sm text-apple-gray">{topic.blurb}</p>

                      <ul className="mt-4 space-y-1.5 border-t border-apple-line/60 pt-3 text-xs text-apple-gray">
                        {topic.outcomes.slice(0, 2).map((o) => (
                          <li key={o} className="flex items-start gap-2">
                            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-apple-blue" />
                            <span>{o}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-5 flex items-center justify-between pt-2 text-xs font-medium text-apple-blue">
                      <span>{count > 0 ? `${done}/${count} lessons` : 'View topic & videos'}</span>
                      <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                    </div>
                  </Link>
                </motion.div>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* Two-Column Student Section: Daily Coding Practice + Latest Study Notes */}
      <section className="grid gap-6 lg:grid-cols-12">
        {/* Practice Problems */}
        <div className="card p-6 sm:p-8 lg:col-span-7">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-apple-blue">Hands-on Coding</p>
              <h2 className="mt-1 text-2xl font-semibold">Practice Problems</h2>
            </div>
            <Link to="/practice" className="link text-sm font-medium">
              All {problems.length} problems <ChevronRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-5 space-y-2.5">
            {problems.slice(0, 4).map((pr, idx) => {
              const isSolved = p.solved.includes(pr.id);
              return (
                <Link
                  key={pr.id}
                  to={`/practice/${pr.id}`}
                  className="flex items-center justify-between gap-4 rounded-2xl bg-white px-4 py-3.5 transition hover:shadow-sm"
                >
                  <div className="flex items-center gap-3">
                    {isSolved ? (
                      <CheckCircle2 className="h-5 w-5 shrink-0 text-[#248a3d]" />
                    ) : (
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-apple-bg text-xs font-medium text-apple-gray">
                        {idx + 1}
                      </span>
                    )}
                    <div>
                      <p className="text-sm font-semibold">{pr.title}</p>
                      <p className="text-xs text-apple-gray">{pr.topic}</p>
                    </div>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                      pr.difficulty === 'Easy' ? 'bg-[#e8f5e9] text-[#248a3d]' : 'bg-[#fff3e0] text-[#c93400]'
                    }`}
                  >
                    {pr.difficulty}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Study Notes / Blogs & Quick Links */}
        <div className="flex flex-col justify-between gap-6 lg:col-span-5">
          <div className="card p-6 sm:p-8">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-apple-blue">Study Notes</p>
                <h2 className="mt-1 text-2xl font-semibold">Latest Guides</h2>
              </div>
              <Link to="/blogs" className="link text-sm font-medium">
                All notes <ChevronRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-5 space-y-3">
              {posts.slice(0, 2).map((post) => (
                <Link
                  key={post.slug}
                  to={`/blogs/${post.slug}`}
                  className="block rounded-2xl bg-white p-4 transition hover:shadow-sm"
                >
                  <div className="flex items-center gap-2 text-xs text-apple-gray">
                    <BookOpen className="h-3.5 w-3.5 text-apple-blue" />
                    <span>{post.date}</span>
                  </div>
                  <h3 className="mt-1 font-semibold">{post.title}</h3>
                  <p className="mt-1 line-clamp-2 text-xs text-apple-gray">{post.excerpt}</p>
                </Link>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-apple-line/70 bg-white p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-semibold">Live Trainings & Mentorship</p>
                <p className="mt-1 text-xs text-apple-gray">
                  Join weekend cohorts or view instructor experience & resume.
                </p>
              </div>
              <Compass className="h-5 w-5 shrink-0 text-apple-blue" />
            </div>
            <div className="mt-4 flex flex-wrap gap-3 text-sm">
              <Link to="/trainings" className="link font-medium">
                Explore trainings <ChevronRight className="h-4 w-4" />
              </Link>
              <Link to="/resume" className="link font-medium">
                Instructor resume <ChevronRight className="h-4 w-4" />
              </Link>
              <a href={site.youtubeChannel} target="_blank" rel="noreferrer" className="link font-medium">
                YouTube channel <ChevronRight className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
