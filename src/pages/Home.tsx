import { Suspense, lazy, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';

const ThreeHeroShowcase = lazy(() => import('../components/ThreeHeroShowcase'));
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Code2,
  Compass,
  Flame,
  GraduationCap,
  Layers,
  Play,
  PlayCircle,
  Sparkles,
  Terminal,
  Youtube,
} from 'lucide-react';
import { site } from '../data/site';
import { lessonCount } from '../data/learning';
import { CATEGORIES, problems, pythonProblems, sqlProblems } from '../data/problems';
import { posts } from '../lib/blogs';
import { lessonKey, streak, useProgress } from '../lib/progress';
import { recordCourseUsage, sortTopicsByUsage, useCourseUsage } from '../lib/courseUsage';
import { useCourses } from '../lib/videosCsv';
import { useSeo } from '../lib/seo';
import { Marquee, Reveal, ScrollWords, Tilt3DCard, Words, ease } from '../components/motion';
import CompanyLogo from '../components/CompanyLogo';
import ChallengeLogoBadge from '../components/ChallengeLogoBadge';
import { CompanyTileGlow, CourseTileScene } from '../components/TileVisualBanner';
import { COMPANY_BLUEPRINTS } from '../data/companyPrep';

const levelStyle = {
  Beginner: 'bg-[#e8f5e9] text-[#248a3d]',
  Intermediate: 'bg-[#e8f1fd] text-apple-blue',
  Advanced: 'bg-[#fff3e0] text-[#c93400]',
} as const;

const codeLines = [
  { t: '-- Lesson 3: Window Functions in SQL', c: 'text-white/40' },
  { t: 'WITH ranked_orders AS (', c: 'text-[#ff375f]' },
  { t: '  SELECT customer_id, order_date, amount,', c: 'text-white/90' },
  { t: '         DENSE_RANK() OVER (', c: 'text-[#2997ff]' },
  { t: '           PARTITION BY customer_id ORDER BY amount DESC', c: 'text-[#7b61ff]' },
  { t: '         ) AS rnk', c: 'text-[#2997ff]' },
  { t: '  FROM silver_orders', c: 'text-white/90' },
  { t: ')', c: 'text-[#ff375f]' },
  { t: 'SELECT * FROM ranked_orders WHERE rnk = 1;', c: 'text-[#30d158]' },
];

export default function Home() {
  useSeo({
    title: 'Tech Journal — Courses, Roadmaps, Hands-On Practice & Exam Prep',
    description:
      'Guided technology courses, clear career roadmaps, interactive in-browser coding and SQL practice, certification prep, and engineering guides.',
    path: '/',
    jsonLd: {
      '@type': 'WebSite',
      name: 'Tech Journal',
      url: 'https://techjournal.in',
      publisher: { '@type': 'Person', name: 'Gokul K', url: 'https://www.linkedin.com/in/gokul-k/' },
    },
  });
  const p = useProgress();
  const { topics: learnTopics } = useCourses();
  const courseUsage = useCourseUsage();
  const days = streak(p.days);
  const totalLessons = learnTopics.reduce((n, t) => n + lessonCount(t), 0);
  const lastTopic = learnTopics.find((t) => t.slug === p.last?.topic) ?? learnTopics[0];
  const nextProblem = problems.find((pr) => !p.solved.includes(pr.id)) ?? problems[0];
  const daySeed = Math.floor(Date.now() / 86_400_000);
  const dailyCode = pythonProblems[daySeed % pythonProblems.length] ?? problems[0];
  const dailySql = sqlProblems[daySeed % sqlProblems.length] ?? sqlProblems[0];

  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] });
  const heroY = useTransform(scrollYProgress, [0, 1], [0, -50]);
  const heroScale = useTransform(scrollYProgress, [0, 1], [1, 0.96]);

  return (
    <div className="space-y-20 py-6 sm:space-y-28 sm:py-10">
      {/* HERO SECTION */}
      <section ref={heroRef} className="relative">
        {/* Ambient Apple-style colour aura */}
        <div className="pointer-events-none absolute inset-x-0 -top-10 -z-10 overflow-hidden">
          <div className="mx-auto flex max-w-5xl justify-center">
            <div className="h-80 w-80 animate-blob rounded-full bg-apple-blue/15 blur-3xl" />
            <div className="h-80 w-80 animate-blob rounded-full bg-[#7b61ff]/15 blur-3xl [animation-delay:-5s]" />
            <div className="h-80 w-80 animate-blob rounded-full bg-[#ff375f]/10 blur-3xl [animation-delay:-10s]" />
          </div>
        </div>

        {/* Hero Copy */}
        <div className="relative mx-auto max-w-4xl pt-6 text-center sm:pt-12">
          <div className="pointer-events-none absolute -top-6 right-[-8%] -z-10 hidden h-72 w-72 opacity-85 lg:block">
            <Suspense fallback={null}>
              <ThreeHeroShowcase variant="hero" />
            </Suspense>
          </div>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease }}
            className="inline-flex items-center gap-2 rounded-full border border-apple-blue/20 bg-white/90 px-4 py-1.5 text-xs font-semibold text-apple-text shadow-md shadow-apple-blue/10 backdrop-blur"
          >
            <span className="flex h-2 w-2 animate-pulse rounded-full bg-apple-blue" />
            <span>Guided Courses · Career Roadmaps · Live Practice · Certification Prep</span>
          </motion.div>

          <h1 className="mt-5 text-[2.15rem] font-semibold leading-[1.08] tracking-tight sm:mt-6 sm:text-6xl lg:text-[4.85rem] lg:leading-[1.05]">
            <Words text="Learn Modern Tech." delay={0.05} />
            <br />
            <Words text="Build & practice in one place." wordClassName="gradient-text" delay={0.35} />
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.65, ease }}
            className="mx-auto mt-5 max-w-3xl text-base leading-relaxed text-apple-gray sm:mt-6 sm:text-xl"
          >
            {site.subTagline} Follow structured paths from basics to production, solve coding and SQL problems right in
            your browser, and test your readiness with realistic mock exams.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.8, ease }}
            className="mt-8 flex flex-wrap items-center justify-center gap-3.5"
          >
            <Link to="/learn" className="btn btn-primary shadow-lg shadow-apple-blue/20">
              <Play className="h-4 w-4" />
              Explore Courses
            </Link>
            <Link
              to={`/practice/${nextProblem.id}`}
              className="btn border border-black/10 bg-white text-apple-text shadow-sm hover:bg-apple-bg"
            >
              <Code2 className="h-4 w-4 text-apple-blue" />
              Open Coding IDE
            </Link>
            <Link
              to="/certifications"
              className="btn border border-black/10 bg-white text-apple-text shadow-sm hover:bg-apple-bg"
            >
              <GraduationCap className="h-4 w-4 text-[#248a3d]" />
              Certification Prep
            </Link>
            <a
              href={site.youtubeChannel}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-semibold text-apple-link hover:underline"
            >
              <Youtube className="h-4 w-4" /> @TechJournalTamil
            </a>
          </motion.div>
        </div>

        {/* Floating Interactive Studio Showcase Window */}
        <motion.div
          style={{ y: heroY, scale: heroScale }}
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.9, ease }}
          className="mt-14"
        >
          <div className="holo-dark-panel overflow-hidden rounded-3xl border border-white/15 p-1.5 sm:rounded-[2.25rem] sm:p-3">
            <div className="relative rounded-[1.25rem] border border-white/10 bg-[#141722]/90 p-4 text-white backdrop-blur-xl sm:rounded-[1.75rem] sm:p-8">
              <div className="pointer-events-none absolute -right-12 bottom-4 hidden h-64 w-64 opacity-40 lg:block">
                <Suspense fallback={null}>
                  <ThreeHeroShowcase variant="learn" />
                </Suspense>
              </div>
              {/* Window Top Bar */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full bg-[#ff5f57]" />
                  <span className="h-3 w-3 rounded-full bg-[#febc2e]" />
                  <span className="h-3 w-3 rounded-full bg-[#28c840]" />
                  <span className="ml-2 max-w-[180px] truncate rounded-full bg-white/10 px-2.5 py-1 font-mono text-[11px] text-white/80 sm:ml-3 sm:max-w-none sm:px-3 sm:text-xs">
                    tech-journal://learn/{lastTopic.slug}/lesson-1
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-3 text-xs">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 font-medium text-white/90">
                    <Flame className="h-3.5 w-3.5 text-[#ff9500]" />
                    {days} day streak
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 font-medium text-white/90">
                    <GraduationCap className="h-3.5 w-3.5 text-[#2997ff]" />
                    {p.lessons.length}/{totalLessons} lessons
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 font-medium text-white/90">
                    <Code2 className="h-3.5 w-3.5 text-[#30d158]" />
                    {p.solved.length}/{problems.length} problems solved
                  </span>
                </div>
              </div>

              {/* Inside the Studio Showcase */}
              <div className="mt-6 grid items-center gap-8 lg:grid-cols-12">
                {/* Left: Live Lesson Blueprint & Code */}
                <div className="space-y-4 lg:col-span-7">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#2997ff]">
                      <Terminal className="h-4 w-4" />
                      Watch + Code in Every Lesson
                    </span>
                    <span className="rounded-full bg-[#30d158]/20 px-2.5 py-0.5 text-[11px] font-semibold text-[#30d158]">
                      Interactive Checkpoint
                    </span>
                  </div>

                  <pre className="overflow-x-auto rounded-2xl border border-white/10 bg-black/50 p-5 font-mono text-xs leading-6 sm:text-sm">
                    {codeLines.map((l, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, x: -12 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 1.2 + i * 0.12, duration: 0.45, ease }}
                        className={l.c}
                      >
                        {l.t}
                      </motion.div>
                    ))}
                  </pre>
                </div>

                {/* Right: Core Platform Pillars */}
                <div className="space-y-3 lg:col-span-5">
                  {[
                    {
                      step: 'COURSES & ROADMAPS',
                      title: 'Guided Paths & Career Roadmaps',
                      desc: 'Follow structured engineering paths across programming, data, AI, and cloud.',
                      to: '/roadmap',
                    },
                    {
                      step: 'PRACTICE ARENA',
                      title: 'Interactive Coding & SQL IDE',
                      desc: 'Write code and SQL queries right in your browser against automated test suites.',
                      to: '/practice',
                    },
                    {
                      step: 'CERTIFICATION PREP',
                      title: 'Certifications & Practice Exams',
                      desc: 'Train on real-world scenarios and test readiness with timed mock exams.',
                      to: '/certifications',
                    },
                  ].map((item) => (
                    <Link
                      key={item.step}
                      to={item.to}
                      className="group flex items-start justify-between gap-4 rounded-2xl border border-white/10 bg-white/[0.04] p-4 transition hover:border-white/25 hover:bg-white/[0.08]"
                    >
                      <div>
                        <span className="text-[10px] font-bold tracking-widest text-[#2997ff]">
                          {item.step}
                        </span>
                        <h3 className="mt-0.5 text-sm font-semibold text-white">{item.title}</h3>
                        <p className="mt-1 text-xs text-white/60">{item.desc}</p>
                      </div>
                      <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-white/40 transition group-hover:translate-x-1 group-hover:text-white" />
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* APPLE-STYLE SCROLL REVEAL STATEMENT */}
      <section className="w-full py-6">
        <ScrollWords
          className="text-3xl font-semibold leading-tight tracking-tight sm:text-5xl sm:leading-[1.15]"
          text="Guided courses, clear career roadmaps, live coding and SQL practice, practical engineering guides, and certification mock exams—thoughtfully unified in one learning platform."
        />
      </section>

      {/* TECHNOLOGY MARQUEE */}
      <section className="-mx-4 sm:-mx-8 lg:-mx-12">
        <Marquee
          items={[
            'Data Engineering',
            'SQL Masterclass',
            'Python',
            'Apache Spark',
            'Airflow',
            'AWS · Azure · GCP',
            'Linux & Shell',
            'System Design',
            'Generative AI',
            'Interview Prep',
          ]}
        />
      </section>

      {/* STRUCTURED COURSES & LESSON SERIES */}
      <section>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-apple-blue">
              Guided Curriculum · 5 Engineering Domains
            </p>
            <h2 className="mt-1 text-3xl font-semibold sm:text-5xl">
              {learnTopics.length} Tracks. Lesson by Lesson.
            </h2>
            <p className="mt-2 max-w-2xl text-base text-apple-gray">
              Start with our flagship Data, AI, Cloud, and Backend tracks below — or browse all {learnTopics.length} complete Basic-to-Advanced tracks in the catalog.
            </p>
          </div>
          <Link to="/learn" className="btn btn-dark !px-5 !py-2.5 text-sm">
            Explore All {learnTopics.length} Tracks <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {(Object.keys(courseUsage).length > 0
            ? sortTopicsByUsage(learnTopics, courseUsage).slice(0, 7)
            : ['python', 'sql', 'ai-engineering', 'data-engineering', 'pyspark', 'rust', 'cloud']
                .map((slug) => learnTopics.find((t) => t.slug === slug))
                .filter((t): t is (typeof learnTopics)[number] => Boolean(t))
                .slice(0, 7)
          ).map((topic, i) => {
            const count = lessonCount(topic);
            const done = topic.lessons.filter((l) => p.lessons.includes(lessonKey(topic.slug, l.id))).length;
            const pct = count > 0 ? Math.round((done / count) * 100) : 0;

            return (
              <Reveal key={topic.slug} delay={(i % 4) * 0.05} y={24}>
                <Tilt3DCard className="h-full rounded-3xl">
                  <div className="holo-card group flex h-full flex-col justify-between rounded-3xl border border-black/[0.07] bg-white/95 p-6 shadow-sm sm:p-7">
                  <div>
                    <CourseTileScene
                      slug={topic.slug}
                      rightSlot={
                        <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${levelStyle[topic.level]}`}>
                          {topic.level}
                        </span>
                      }
                    />

                    <Link
                      to={`/learn/${topic.slug}`}
                      onClick={() => recordCourseUsage(topic.slug, 1)}
                      className="mt-4 block"
                    >
                      <h3 className="line-clamp-1 text-xl font-semibold tracking-tight transition-colors group-hover:text-apple-blue">
                        {topic.title}
                      </h3>
                      <p className="mt-1.5 line-clamp-2 min-h-[2.5rem] text-sm text-apple-gray">{topic.blurb}</p>
                    </Link>

                    {/* Preview of Lesson 1, Lesson 2 */}
                    <div className="mt-5 space-y-1.5 border-t border-apple-line/60 pt-4">
                      {topic.lessons.slice(0, 2).map((l) => {
                        const lDone = p.lessons.includes(lessonKey(topic.slug, l.id));
                        return (
                          <Link
                            key={l.id}
                            to={`/learn/${topic.slug}/${l.id}`}
                            className="flex items-center gap-2 rounded-xl bg-apple-bg/70 px-3 py-2 text-xs transition hover:bg-apple-bg"
                          >
                            {lDone ? (
                              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#248a3d]" />
                            ) : (
                              <PlayCircle className="h-3.5 w-3.5 shrink-0 text-apple-blue" />
                            )}
                            <span className="truncate font-medium text-apple-text">
                              Lesson {l.number}: {l.title}
                            </span>
                          </Link>
                        );
                      })}
                      {topic.lessons.length > 2 && (
                        <p className="truncate pl-2 text-[11px] font-medium text-apple-gray">
                          + {topic.lessons.length - 2} more lessons with hands-on practice
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="mt-6 pt-2">
                    <div className="mb-3 flex items-center justify-between text-xs">
                      <span className="text-apple-gray">
                        {done}/{count} lessons
                      </span>
                      <span className="font-semibold text-apple-text">{pct}%</span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-apple-bg">
                      <div
                        className="h-full rounded-full bg-apple-blue transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <Link
                      to={`/learn/${topic.slug}`}
                      className="mt-4 inline-flex w-full items-center justify-between rounded-2xl bg-apple-bg px-4 py-2.5 text-xs font-semibold text-apple-text transition group-hover:bg-apple-blue group-hover:text-white"
                    >
                      <span>{done > 0 ? 'Continue Course' : 'Start Lesson 1'}</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
                </Tilt3DCard>
              </Reveal>
            );
          })}

          {/* 8th Uniform Continue Path Card */}
          <Reveal delay={0.35} y={24}>
            <div className="flex h-full flex-col justify-between rounded-3xl bg-[#141417] p-6 text-white shadow-lg sm:p-7">
              <div>
                <span className="inline-flex rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold text-[#2997ff]">
                  Continue Path
                </span>
                <h3 className="mt-4 text-2xl font-semibold tracking-tight">
                  +{Math.max(0, learnTopics.length - 7)} More Tracks
                </h3>
                <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-white/70">
                  Expand into dbt, Snowflake, Databricks, Kafka, Airflow, DuckDB, Polars, RAG, AI Agents, Docker, Kubernetes &amp; System Design.
                </p>
              </div>
              <Link
                to="/learn"
                className="mt-6 inline-flex w-full items-center justify-between rounded-2xl bg-apple-blue px-4 py-3 text-xs font-semibold text-white transition hover:bg-apple-bluehover"
              >
                <span>Expand All {learnTopics.length} Courses</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* COMPANY-SPECIFIC END-TO-END PREP STRIP */}
      <section className="rounded-3xl border border-black/[0.06] bg-apple-bg/50 p-6 sm:p-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-apple-blue">
              Target Company Roadmaps &amp; Pay Scales
            </p>
            <h2 className="mt-1 text-2xl font-semibold sm:text-3xl">
              Prepare End-to-End for Top Tech Loops
            </h2>
          </div>
          <Link to="/interview-prep" className="btn btn-dark !px-4 !py-2 text-xs">
            Open Company Hub <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-9">
          {COMPANY_BLUEPRINTS.map((c) => (
            <Link
              key={c.id}
              to={`/interview-prep/${c.id}`}
              className="group relative flex flex-col items-center justify-center gap-2 overflow-hidden rounded-2xl border border-black/[0.06] bg-white p-3.5 text-center shadow-xs transition hover:-translate-y-1 hover:border-apple-blue/50 hover:shadow-md"
            >
              <CompanyTileGlow companyId={c.id} />
              <div className="relative z-10">
                <CompanyLogo companyId={c.id} className="h-10 w-10" animated />
              </div>
              <div className="relative z-10 min-w-0">
                <p className="truncate text-xs font-semibold text-apple-text group-hover:text-apple-blue">
                  {c.name}
                </p>
                <p className="truncate text-[10px] text-apple-gray">{c.roles.length} role path(s)</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* DAILY CODING + SQL CHALLENGE SPOTLIGHT */}
      <section className="rounded-3xl border border-apple-blue/20 bg-gradient-to-r from-[#f0f7ff] via-white to-[#ecfdf5] p-6 shadow-xs sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-apple-blue shadow-2xs">
              <Flame className="h-3.5 w-3.5 text-[#ff9500]" /> Today&apos;s Dual Challenge (Coding + SQL)
            </span>
            <h2 className="mt-2 text-2xl font-semibold text-apple-text">Keep Your {days}-Day Streak Alive</h2>
          </div>
          <Link to="/portfolio" className="btn btn-dark !px-4 !py-2 text-xs">
            View Verified Portfolio <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {[
            { item: dailyCode, badge: 'Daily Coding (Py / JS / Rust)', accent: 'text-apple-blue bg-[#e8f1fd]' },
            { item: dailySql, badge: 'Daily Analytical SQL (DuckDB)', accent: 'text-[#008c7a] bg-[#e6f7f5]' },
          ].map(({ item, badge, accent }) => {
            if (!item) return null;
            const done = p.solved.includes(item.id);
            return (
              <Link
                key={item.id}
                to={`/practice/${item.id}`}
                className="group flex items-center justify-between gap-4 rounded-2xl border border-black/[0.06] bg-white p-5 shadow-xs transition hover:-translate-y-0.5 hover:border-apple-blue/40 hover:shadow-md"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-bold ${accent}`}>{badge}</span>
                    <span className="text-[11px] font-semibold text-apple-gray">{item.difficulty}</span>
                    {done && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#e8f5e9] px-2 py-0.5 text-[10px] font-bold text-[#248a3d]">
                        <CheckCircle2 className="h-3 w-3" /> Solved Today
                      </span>
                    )}
                  </div>
                  <p className="mt-2 truncate text-base font-semibold text-apple-text group-hover:text-apple-blue">
                    #{item.number} {item.title}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-apple-gray">{item.category}</p>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-apple-gray transition group-hover:translate-x-1 group-hover:text-apple-blue" />
              </Link>
            );
          })}
        </div>
      </section>

      {/* BENTO SPLIT: CODING PRACTICE ARENA + BLOG NOTES & TRAININGS */}
      <section className="grid gap-6 lg:grid-cols-12">
        {/* Practice Arena Bento */}
        <Reveal className="card flex flex-col justify-between p-7 sm:p-9 lg:col-span-7">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-apple-blue">
                  <Code2 className="h-4 w-4" /> In-Browser Coding IDE
                </span>
                <h2 className="mt-1 text-3xl font-semibold">Practice Arena</h2>
              </div>
              <Link to="/practice" className="btn btn-primary !px-4 !py-2 text-xs">
                Open IDE <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <p className="mt-2 text-sm text-apple-gray">
              Solve {problems.length}+ categorized Python, JavaScript, Rust &amp; SQL challenges with instant test verification.
            </p>

            <div className="mt-4 flex flex-wrap gap-1.5">
              <Link
                to="/practice?track=sql"
                className="rounded-full bg-[#e6f7f5] px-3 py-1 text-xs font-bold text-[#008c7a] shadow-sm transition hover:bg-[#008c7a] hover:text-white"
              >
                SQL Practice Arena ({sqlProblems.length})
              </Link>
              {CATEGORIES.slice(0, 5).map((cat) => (
                <Link
                  key={cat}
                  to={`/practice?category=${encodeURIComponent(cat)}`}
                  className="rounded-full bg-white px-3 py-1 text-xs font-medium text-apple-text shadow-sm transition hover:text-apple-blue"
                >
                  {cat}
                </Link>
              ))}
              <Link
                to="/practice"
                className="rounded-full bg-apple-blue/10 px-3 py-1 text-xs font-semibold text-apple-blue transition hover:bg-apple-blue hover:text-white"
              >
                All {CATEGORIES.length} categories →
              </Link>
            </div>

            <div className="mt-5 space-y-2.5">
              {problems.slice(0, 5).map((pr) => {
                const isSolved = p.solved.includes(pr.id);
                const badgeKind =
                  pr.kind === 'sql'
                    ? 'sql'
                    : pr.companies && pr.companies.length > 0
                      ? 'company'
                      : pr.category === 'Data Engineering'
                        ? 'de'
                        : 'code';
                return (
                  <Link
                    key={pr.id}
                    to={`/practice/${pr.id}`}
                    className="group flex items-center justify-between gap-4 rounded-2xl bg-white px-4 py-3.5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                  >
                    <div className="flex min-w-0 items-center gap-3.5">
                      <ChallengeLogoBadge kind={badgeKind} size="sm" />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          {isSolved && <CheckCircle2 className="h-4 w-4 shrink-0 text-[#248a3d]" />}
                          <p className="truncate text-sm font-semibold group-hover:text-apple-blue">{pr.title}</p>
                        </div>
                        <p className="truncate text-xs text-apple-gray">
                          {pr.category} · {pr.pattern ?? pr.topic}
                        </p>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      {pr.companies?.[0] && (
                        <CompanyLogo companyId={pr.companies[0]} className="h-5 w-5" animated />
                      )}
                      <span
                        className={`rounded-full px-3 py-0.5 text-xs font-semibold ${
                          pr.difficulty === 'Easy'
                            ? 'bg-[#e8f5e9] text-[#248a3d]'
                            : pr.difficulty === 'Medium'
                              ? 'bg-[#fff3e0] text-[#c93400]'
                              : 'bg-[#fdecea] text-[#d70015]'
                        }`}
                      >
                        {pr.difficulty}
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </Reveal>

        {/* Right Stack: Study Guides + Live Trainings */}
        <div className="flex flex-col gap-6 lg:col-span-5">
          <Reveal delay={0.08} className="card p-7 sm:p-8">
            <div className="flex items-center justify-between">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-apple-blue">
                  <Layers className="h-4 w-4" /> Written Guides
                </span>
                <h2 className="mt-1 text-2xl font-semibold">Latest Blogs</h2>
              </div>
              <Link to="/blogs" className="link text-sm font-medium">
                All posts <ChevronRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-5 space-y-3">
              {posts.slice(0, 2).map((post) => (
                <Link
                  key={post.slug}
                  to={`/blogs/${post.slug}`}
                  className="group block rounded-2xl bg-white p-4 shadow-sm transition hover:shadow-md"
                >
                  <div className="flex items-center gap-2 text-xs text-apple-gray">
                    <BookOpen className="h-3.5 w-3.5 text-apple-blue" />
                    <span>{post.date}</span>
                  </div>
                  <h3 className="mt-1.5 font-semibold group-hover:text-apple-blue">{post.title}</h3>
                  <p className="mt-1 line-clamp-2 text-xs text-apple-gray">{post.excerpt}</p>
                </Link>
              ))}
            </div>
          </Reveal>

          <Reveal delay={0.14} className="rounded-3xl bg-apple-text p-7 text-white sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#2997ff]">
                  <Sparkles className="h-3.5 w-3.5" /> Live Cohorts & Profile
                </span>
                <h3 className="mt-1.5 text-2xl font-semibold">Trainings & Instructor</h3>
                <p className="mt-2 text-sm text-white/70">
                  Join weekend live bootcamps and learn more about your instructor, Gokul K.
                </p>
              </div>
              <Compass className="h-6 w-6 shrink-0 text-[#2997ff]" />
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/trainings"
                className="rounded-full bg-white px-4 py-2 text-xs font-semibold text-apple-text transition hover:bg-white/90"
              >
                Explore Trainings
              </Link>
              <Link
                to="/about"
                className="rounded-full border border-white/25 px-4 py-2 text-xs font-semibold text-white transition hover:bg-white/10"
              >
                About Instructor
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
