import { Suspense, lazy, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import {
  ArrowRight,
  Award,
  Briefcase,
  CheckCircle2,
  Code2,
  Compass,
  FileText,
  Flame,
  GraduationCap,
  Layers,
  Lock,
  Play,
  PlayCircle,
  Rocket,
  ShieldCheck,
  Sparkles,
  UserPlus,
  Youtube,
} from 'lucide-react';
import { site } from '../data/site';
import { lessonCount } from '../data/learning';
import { CATEGORIES, problems, pythonProblems, sqlProblems } from '../data/problems';
import { lessonKey, streak, useProgress } from '../lib/progress';
import { sortTopicsByUsage, useCourseUsage } from '../lib/courseUsage';
import { useCourses } from '../lib/videosCsv';
import { openAuthModal, useAuth } from '../lib/auth';
import { useSeo } from '../lib/seo';
import { Marquee, Reveal, ScrollWords, Tilt3DCard, Words, ease } from '../components/motion';
import CompanyLogo from '../components/CompanyLogo';
import ChallengeLogoBadge from '../components/ChallengeLogoBadge';
import { CompanyTileGlow, CourseTileScene } from '../components/TileVisualBanner';
import { COMPANY_BLUEPRINTS } from '../data/companyPrep';
import HomeInteractiveShowcase from '../components/HomeInteractiveShowcase';

const ThreeHeroShowcase = lazy(() => import('../components/ThreeHeroShowcase'));

const levelStyle = {
  Beginner: 'bg-[#e8f5e9] text-[#248a3d]',
  Intermediate: 'bg-[#e8f1fd] text-apple-blue',
  Advanced: 'bg-[#fff3e0] text-[#c93400]',
} as const;

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Plan & Learn Core Tracks',
    subtitle: '2027 Career Planner + 48+ Guided Courses',
    detail:
      'Set your 2027 role target, build a custom course roadmap, and watch structured video lessons from basics to production architectures.',
    badge: 'Courses & Roadmaps',
    route: '/learn',
    icon: GraduationCap,
    color: '#0071e3',
  },
  {
    step: '02',
    title: 'Write Code & SQL In-Browser',
    subtitle: '1,430+ Problems · Py · JS · Rust · DuckDB SQL',
    detail:
      'Zero local installs. Run code & window SQL queries in your browser, measure Big-O time/space complexity, and diff past submissions.',
    badge: 'Coding & SQL IDE',
    route: '/practice',
    icon: Code2,
    color: '#008c7a',
  },
  {
    step: '03',
    title: 'Train Company Loops & HLD',
    subtitle: 'Google · Amazon · Meta · Snowflake + 90m OA',
    detail:
      'Simulate real capacity & throughput traffic in the HLD sandbox, drill 90-minute multi-problem OAs, and pass proctored vendor mock exams.',
    badge: 'Company Prep & OA',
    route: '/interview-prep',
    icon: Briefcase,
    color: '#7c3aed',
  },
  {
    step: '04',
    title: 'Export ATS PDF Resume & Portfolio',
    subtitle: '6 Templates · Google XYZ Coach · Verified IDs',
    detail:
      'Auto-import solved problems & certification scores straight into 6 recruiter-ready templates, score your JD keyword match, and download crisp vector PDFs.',
    badge: 'Resume Studio (PDF)',
    route: '/my-learning?tab=resume',
    icon: FileText,
    color: '#d97706',
  },
] as const;

export default function Home() {
  useSeo({
    title: 'Tech Journal — Courses, Roadmaps, Hands-On Practice & Exam Prep',
    description:
      'Guided technology courses, clear career roadmaps, interactive in-browser coding and SQL practice, ATS resume builder, and certification mock exams.',
    path: '/',
    jsonLd: {
      '@type': 'WebSite',
      name: 'Tech Journal',
      url: 'https://techjournal.in',
      publisher: { '@type': 'Person', name: 'Gokul K', url: 'https://www.linkedin.com/in/gokul-k/' },
    },
  });

  const user = useAuth();
  const navigate = useNavigate();
  const p = useProgress();
  const { topics: learnTopics } = useCourses();
  const courseUsage = useCourseUsage();
  const days = streak(p.days);
  const totalLessons = learnTopics.reduce((n, t) => n + lessonCount(t), 0);
  const nextProblem = problems.find((pr) => !p.solved.includes(pr.id)) ?? problems[0];

  const [activeWorkflowIdx, setActiveWorkflowIdx] = useState(0);

  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] });
  const heroY = useTransform(scrollYProgress, [0, 1], [0, -36]);
  const heroScale = useTransform(scrollYProgress, [0, 1], [1, 0.975]);

  const enterAppTarget = (targetRoute: string) => {
    if (user) {
      navigate(targetRoute);
    } else {
      openAuthModal('signin', targetRoute);
    }
  };

  const activeWorkflow = WORKFLOW_STEPS[activeWorkflowIdx] ?? WORKFLOW_STEPS[0];

  return (
    <div className="space-y-20 py-4 sm:space-y-28 sm:py-8">
      {/* =================================================================
          1. HERO SECTION + INTERACTIVE ENTRY GATE
      ================================================================= */}
      <section ref={heroRef} className="relative">
        <div className="pointer-events-none absolute inset-x-0 -top-10 -z-10 overflow-hidden">
          <div className="mx-auto flex max-w-5xl justify-center">
            <div className="h-80 w-80 animate-blob rounded-full bg-apple-blue/15 blur-3xl" />
            <div className="h-80 w-80 animate-blob rounded-full bg-[#7b61ff]/15 blur-3xl [animation-delay:-5s]" />
            <div className="h-80 w-80 animate-blob rounded-full bg-[#ff375f]/10 blur-3xl [animation-delay:-10s]" />
          </div>
        </div>

        <div className="relative mx-auto max-w-5xl pt-4 text-center sm:pt-10">
          <div className="pointer-events-none absolute -top-6 right-[-6%] -z-10 hidden h-72 w-72 opacity-85 lg:block">
            <Suspense fallback={null}>
              <ThreeHeroShowcase variant="hero" />
            </Suspense>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease }}
            className="inline-flex items-center gap-2 rounded-full border border-apple-blue/20 bg-white/95 px-4 py-1.5 text-xs font-semibold text-apple-text shadow-md shadow-apple-blue/10 backdrop-blur"
          >
            <span className="flex h-2 w-2 animate-pulse rounded-full bg-[#30d158]" />
            <span>
              {user
                ? `Signed in as ${user.name} · All Application Studios Unlocked`
                : 'Interactive Engineering Studio · Sign In Free to Launch Workspace'}
            </span>
          </motion.div>

          <h1 className="mt-5 text-[2.2rem] font-semibold leading-[1.08] tracking-tight sm:mt-6 sm:text-6xl lg:text-[4.65rem] lg:leading-[1.04]">
            <Words text="Learn, Practice & Get Hired." delay={0.05} />
            <br />
            <Words text="Watch the entire app work live." wordClassName="gradient-text" delay={0.35} />
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.55, ease }}
            className="mx-auto mt-5 max-w-3xl text-base leading-relaxed text-apple-gray sm:text-xl"
          >
            One unified engineering platform: guided video courses, in-browser Python/JS/Rust &amp; DuckDB SQL IDE, interactive System Design sandboxes, timed company OAs, certification mock exams, and an ATS PDF Resume Studio.
          </motion.p>

          {/* Animated Stat Pills */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.65, ease }}
            className="mx-auto mt-6 flex max-w-3xl flex-wrap items-center justify-center gap-2 text-xs font-semibold"
          >
            {[
              { label: `${problems.length.toLocaleString()}+ Coding & SQL Problems`, dot: 'bg-[#30d158]' },
              { label: `${learnTopics.length}+ Structured Courses (${totalLessons}+ Lessons)`, dot: 'bg-apple-blue' },
              { label: '9 Target Company Prep Loops', dot: 'bg-[#7c3aed]' },
              { label: 'Free Vector PDF Resume Builder', dot: 'bg-[#ff9500]' },
            ].map((pill) => (
              <span
                key={pill.label}
                className="inline-flex items-center gap-2 rounded-full border border-black/[0.08] bg-white/90 px-3.5 py-1.5 text-apple-text shadow-2xs"
              >
                <span className={`h-2 w-2 rounded-full ${pill.dot}`} />
                {pill.label}
              </span>
            ))}
          </motion.div>

          {/* Primary Sign-In Gate CTAs vs Direct Workspace Launch */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.75, ease }}
            className="mt-8 flex flex-wrap items-center justify-center gap-3.5"
          >
            {user ? (
              <>
                <button
                  type="button"
                  onClick={() => navigate('/my-learning')}
                  className="btn btn-primary shadow-lg shadow-apple-blue/25"
                >
                  <Rocket className="h-4 w-4" />
                  Enter Workspace
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/my-learning?tab=resume')}
                  className="btn border border-black/10 bg-white text-apple-text shadow-sm hover:bg-apple-bg"
                >
                  <FileText className="h-4 w-4 text-[#248a3d]" />
                  Resume Studio (PDF)
                </button>
                <button
                  type="button"
                  onClick={() => navigate(`/practice/${nextProblem.id}`)}
                  className="btn border border-black/10 bg-white text-apple-text shadow-sm hover:bg-apple-bg"
                >
                  <Code2 className="h-4 w-4 text-apple-blue" />
                  Open Coding IDE
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => openAuthModal('signin', '/my-learning')}
                  className="btn btn-primary shadow-lg shadow-apple-blue/25"
                >
                  <Play className="h-4 w-4" />
                  Sign In to Launch App
                </button>
                <button
                  type="button"
                  onClick={() => openAuthModal('signup', '/my-learning')}
                  className="btn btn-dark shadow-sm"
                >
                  <UserPlus className="h-4 w-4" />
                  Create Free Account
                </button>
                <a
                  href="#app-tour"
                  className="btn border border-black/10 bg-white text-apple-text shadow-sm hover:bg-apple-bg"
                >
                  <Sparkles className="h-4 w-4 text-apple-blue" />
                  Try Interactive Tour
                </a>
              </>
            )}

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

        {/* Interactive Multi-Mode App Showcase Theater */}
        <motion.div
          style={{ y: heroY, scale: heroScale }}
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.8, ease }}
          className="mt-12 sm:mt-14"
        >
          <HomeInteractiveShowcase
            isSignedIn={Boolean(user)}
            onEnterFeature={enterAppTarget}
          />
        </motion.div>
      </section>

      {/* =================================================================
          2. INTERACTIVE 4-STAGE APPLICATION WORKFLOW EXPLORER
      ================================================================= */}
      <section id="features" className="scroll-mt-24 space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e8f1fd] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-apple-blue">
              <Compass className="h-3.5 w-3.5" /> How Tech Journal Works End-to-End
            </span>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-5xl">
              From First Lesson to Final Offer.
            </h2>
          </div>
          <span className="text-xs font-medium text-apple-gray">
            Click any stage below to inspect &amp; launch
          </span>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Interactive Stepper List */}
          <div className="space-y-3 lg:col-span-5">
            {WORKFLOW_STEPS.map((st, idx) => {
              const active = activeWorkflowIdx === idx;
              const Icon = st.icon;
              return (
                <button
                  key={st.step}
                  type="button"
                  onClick={() => setActiveWorkflowIdx(idx)}
                  className={`flex w-full items-start gap-4 rounded-3xl border p-5 text-left transition ${
                    active
                      ? 'border-apple-blue bg-[#f0f7ff] shadow-md shadow-apple-blue/10'
                      : 'border-black/[0.07] bg-white hover:bg-apple-bg/50'
                  }`}
                >
                  <div
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-white shadow-sm"
                    style={{ backgroundColor: active ? st.color : '#6e6e73' }}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[11px] font-bold text-apple-blue">STEP {st.step}</span>
                      <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold text-apple-gray shadow-2xs">
                        {st.badge}
                      </span>
                    </div>
                    <h3 className="mt-1 text-base font-semibold text-apple-text">{st.title}</h3>
                    <p className="mt-0.5 text-xs text-apple-gray">{st.subtitle}</p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Animated Active Stage Detail Card */}
          <div className="lg:col-span-7">
            <motion.div
              key={activeWorkflow.step}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, ease }}
              className="holo-dark-panel flex h-full flex-col justify-between rounded-[2rem] border border-white/10 p-7 text-white sm:p-10"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-[#56ccf2]">
                    <Sparkles className="h-3.5 w-3.5" /> Stage {activeWorkflow.step} · {activeWorkflow.badge}
                  </span>
                  {!user && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#30d158]/20 px-3 py-1 text-[11px] font-bold text-[#7ee787]">
                      <Lock className="h-3 w-3" /> Unlocks immediately after Sign In
                    </span>
                  )}
                </div>

                <h3 className="mt-5 text-2xl font-semibold sm:text-4xl">{activeWorkflow.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-white/80 sm:text-base">{activeWorkflow.detail}</p>

                {/* Animated Progress Pipeline Preview */}
                <div className="mt-7 grid gap-3 sm:grid-cols-3">
                  {[
                    { k: 'Free Access', v: '100% Free Forever' },
                    { k: 'Cloud Sync', v: 'Neon Postgres Saved' },
                    { k: 'Runtime', v: 'Browser Instant Execution' },
                  ].map((stat) => (
                    <div key={stat.k} className="rounded-2xl border border-white/10 bg-white/[0.06] p-3.5">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-white/55">{stat.k}</p>
                      <p className="mt-1 text-xs font-semibold text-[#7ee787]">{stat.v}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
                <div className="flex gap-1.5">
                  {WORKFLOW_STEPS.map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setActiveWorkflowIdx(idx)}
                      aria-label={`Stage ${idx + 1}`}
                      className={`h-2 rounded-full transition-all ${
                        activeWorkflowIdx === idx ? 'w-7 bg-[#56ccf2]' : 'w-2 bg-white/25'
                      }`}
                    />
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => enterAppTarget(activeWorkflow.route)}
                  className="btn btn-primary !py-2.5 text-xs sm:text-sm"
                >
                  {!user && <Lock className="h-3.5 w-3.5" />}
                  {user ? `Open ${activeWorkflow.badge}` : `Sign In to Open ${activeWorkflow.badge}`}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* APPLE-STYLE SCROLL STATEMENT */}
      <section className="w-full py-2">
        <ScrollWords
          className="text-3xl font-semibold leading-tight tracking-tight sm:text-5xl sm:leading-[1.15]"
          text="Guided courses, clear career roadmaps, live coding and SQL practice, ATS resume design, and certification mock exams—one cohesive platform unlocked the moment you sign in."
        />
      </section>

      {/* TECHNOLOGY MARQUEE */}
      <section className="-mx-4 sm:-mx-8 lg:-mx-12">
        <Marquee
          items={[
            'Python & Rust',
            'DuckDB Analytical SQL',
            'Snowflake COF-C03',
            'System Design Sandbox',
            'ATS PDF Resume Studio',
            'Timed 90m Company OA',
            'SM-2 Flashcards',
            'Apache Spark & Airflow',
            'Google · Meta · Amazon Prep',
            'Verified Portfolio',
          ]}
        />
      </section>

      {/* =================================================================
          3. PREVIEW TRACKS & ANIMATED COURSE TILES (SIGN-IN GATED)
      ================================================================= */}
      <section id="tracks" className="scroll-mt-24">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-apple-blue">
              Structured Curriculum Preview · {learnTopics.length} Complete Tracks
            </p>
            <h2 className="mt-1 text-3xl font-semibold sm:text-5xl">
              Explore Courses Inside the App.
            </h2>
            <p className="mt-2 max-w-2xl text-base text-apple-gray">
              Every lesson combines clear video explanations with hands-on exercises. {user ? 'Click any track to jump right in.' : 'Sign in free once to unlock all courses and track your completion.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => enterAppTarget('/learn')}
            className="btn btn-dark !px-5 !py-2.5 text-sm"
          >
            {!user && <Lock className="h-3.5 w-3.5" />}
            {user ? `Explore All ${learnTopics.length} Tracks` : `Sign In for All ${learnTopics.length} Tracks`}
            <ArrowRight className="h-4 w-4" />
          </button>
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

                      <button
                        type="button"
                        onClick={() => enterAppTarget(`/learn/${topic.slug}`)}
                        className="mt-4 block w-full text-left"
                      >
                        <h3 className="line-clamp-1 text-xl font-semibold tracking-tight transition-colors group-hover:text-apple-blue">
                          {topic.title}
                        </h3>
                        <p className="mt-1.5 line-clamp-2 min-h-[2.5rem] text-sm text-apple-gray">{topic.blurb}</p>
                      </button>

                      <div className="mt-5 space-y-1.5 border-t border-apple-line/60 pt-4">
                        {topic.lessons.slice(0, 2).map((l) => {
                          const lDone = p.lessons.includes(lessonKey(topic.slug, l.id));
                          return (
                            <button
                              key={l.id}
                              type="button"
                              onClick={() => enterAppTarget(`/learn/${topic.slug}/${l.id}`)}
                              className="flex w-full items-center gap-2 rounded-xl bg-apple-bg/70 px-3 py-2 text-left text-xs transition hover:bg-apple-bg"
                            >
                              {lDone ? (
                                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#248a3d]" />
                              ) : (
                                <PlayCircle className="h-3.5 w-3.5 shrink-0 text-apple-blue" />
                              )}
                              <span className="truncate font-medium text-apple-text">
                                Lesson {l.number}: {l.title}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="mt-6 pt-2">
                      <div className="mb-3 flex items-center justify-between text-xs">
                        <span className="text-apple-gray">
                          {user ? `${done}/${count} lessons` : `${count} interactive lessons`}
                        </span>
                        {user && <span className="font-semibold text-apple-text">{pct}%</span>}
                      </div>
                      <div className="h-1.5 overflow-hidden rounded-full bg-apple-bg">
                        <div
                          className="h-full rounded-full bg-apple-blue transition-all duration-500"
                          style={{ width: `${user ? pct : 18}%` }}
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => enterAppTarget(`/learn/${topic.slug}`)}
                        className="mt-4 inline-flex w-full items-center justify-between rounded-2xl bg-apple-bg px-4 py-2.5 text-xs font-semibold text-apple-text transition group-hover:bg-apple-blue group-hover:text-white"
                      >
                        <span className="inline-flex items-center gap-1.5">
                          {!user && <Lock className="h-3.5 w-3.5" />}
                          {user ? (done > 0 ? 'Continue Course' : 'Start Lesson 1') : 'Sign In to Start'}
                        </span>
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </Tilt3DCard>
              </Reveal>
            );
          })}

          {/* 8th Continue Path Card */}
          <Reveal delay={0.35} y={24}>
            <div className="flex h-full flex-col justify-between rounded-3xl bg-[#141417] p-6 text-white shadow-lg sm:p-7">
              <div>
                <span className="inline-flex rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold text-[#2997ff]">
                  Full Library Inside
                </span>
                <h3 className="mt-4 text-2xl font-semibold tracking-tight">
                  +{Math.max(0, learnTopics.length - 7)} More Tracks
                </h3>
                <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-white/70">
                  Snowflake, Databricks, Kafka, Airflow, DuckDB, Polars, RAG, AI Agents, Docker, Kubernetes &amp; System Design.
                </p>
              </div>
              <button
                type="button"
                onClick={() => enterAppTarget('/learn')}
                className="mt-6 inline-flex w-full items-center justify-between rounded-2xl bg-apple-blue px-4 py-3 text-xs font-semibold text-white transition hover:bg-apple-bluehover"
              >
                <span className="inline-flex items-center gap-1.5">
                  {!user && <Lock className="h-3.5 w-3.5" />}
                  {user ? `Expand All ${learnTopics.length} Courses` : 'Sign In & Unlock All'}
                </span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </Reveal>
        </div>
      </section>

      {/* =================================================================
          4. COMPANY PREP LOGOS + SAMPLE PRACTICE CHALLENGES PREVIEW
      ================================================================= */}
      <section className="rounded-3xl border border-black/[0.06] bg-apple-bg/50 p-6 sm:p-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-apple-blue">
              Target Company Roadmaps &amp; Timed 90m OAs
            </p>
            <h2 className="mt-1 text-2xl font-semibold sm:text-3xl">
              End-to-End Loops Ready Inside
            </h2>
          </div>
          <button
            type="button"
            onClick={() => enterAppTarget('/interview-prep')}
            className="btn btn-dark !px-4 !py-2 text-xs"
          >
            {!user && <Lock className="h-3.5 w-3.5" />}
            Open Company Prep <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-9">
          {COMPANY_BLUEPRINTS.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => enterAppTarget(`/interview-prep/${c.id}`)}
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
            </button>
          ))}
        </div>
      </section>

      {/* PRACTICE & RESUME SPOTLIGHT BENTO */}
      <section className="grid gap-6 lg:grid-cols-12">
        <Reveal className="card flex flex-col justify-between p-7 sm:p-9 lg:col-span-7">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-apple-blue">
                  <Code2 className="h-4 w-4" /> In-Browser Coding &amp; SQL Arena
                </span>
                <h2 className="mt-1 text-3xl font-semibold">Practice Preview</h2>
              </div>
              <button
                type="button"
                onClick={() => enterAppTarget('/practice')}
                className="btn btn-primary !px-4 !py-2 text-xs"
              >
                {!user && <Lock className="h-3.5 w-3.5" />}
                Open IDE <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
            <p className="mt-2 text-sm text-apple-gray">
              Solve {problems.length}+ Python, JavaScript, Rust &amp; DuckDB SQL challenges ({pythonProblems.length + sqlProblems.length} core + company interview banks).
            </p>

            <div className="mt-4 flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => enterAppTarget('/practice?track=sql')}
                className="rounded-full bg-[#e6f7f5] px-3 py-1 text-xs font-bold text-[#008c7a] shadow-sm transition hover:bg-[#008c7a] hover:text-white"
              >
                SQL Arena ({sqlProblems.length})
              </button>
              {CATEGORIES.slice(0, 4).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => enterAppTarget(`/practice?category=${encodeURIComponent(cat)}`)}
                  className="rounded-full bg-white px-3 py-1 text-xs font-medium text-apple-text shadow-sm transition hover:text-apple-blue"
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="mt-5 space-y-2.5">
              {problems.slice(0, 4).map((pr) => {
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
                  <button
                    key={pr.id}
                    type="button"
                    onClick={() => enterAppTarget(`/practice/${pr.id}`)}
                    className="group flex w-full items-center justify-between gap-4 rounded-2xl bg-white px-4 py-3 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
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
                      {!user && <Lock className="h-3.5 w-3.5 text-apple-gray" />}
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
                  </button>
                );
              })}
            </div>
          </div>
        </Reveal>

        {/* Right Stack: Resume Studio Spotlight + Certifications */}
        <div className="flex flex-col gap-6 lg:col-span-5">
          <Reveal delay={0.08} className="rounded-3xl border border-apple-blue/25 bg-gradient-to-br from-[#eef6ff] via-white to-[#f4f0ff] p-7 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-apple-blue px-3 py-1 text-[10.5px] font-bold uppercase tracking-wider text-white">
                <FileText className="h-3.5 w-3.5" /> Free PDF Resume Studio
              </span>
              <span className="rounded-full bg-[#e8f5e9] px-2.5 py-0.5 text-[10.5px] font-bold text-[#248a3d]">
                6 Pro Templates
              </span>
            </div>
            <h3 className="mt-4 text-2xl font-semibold text-apple-text">
              Build an ATS-Ready Resume in Minutes
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-apple-gray sm:text-sm">
              Combine Jake’s LaTeX classic, FlowCV aesthetics, and Teal JD keyword matching — and export clean vector PDFs synced straight with your Tech Journal skills.
            </p>
            <button
              type="button"
              onClick={() => enterAppTarget('/my-learning?tab=resume')}
              className="btn btn-primary mt-5 w-full justify-between !py-2.5 text-xs"
            >
              <span className="inline-flex items-center gap-1.5">
                {!user && <Lock className="h-3.5 w-3.5" />}
                {user ? 'Open Resume Studio (PDF)' : 'Sign In & Build Resume (PDF)'}
              </span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </Reveal>

          <Reveal delay={0.14} className="rounded-3xl bg-apple-text p-7 text-white sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#2997ff]">
                  <Award className="h-3.5 w-3.5" /> Certifications &amp; Mock Exams
                </span>
                <h3 className="mt-1.5 text-2xl font-semibold">SnowPro COF-C03 &amp; More</h3>
                <p className="mt-2 text-sm text-white/70">
                  Domain-weighted exam banks, instant analytics, printable certificates, and verified portfolios.
                </p>
              </div>
              <Flame className="h-6 w-6 shrink-0 text-[#ff9500]" />
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => enterAppTarget('/certifications')}
                className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-semibold text-apple-text transition hover:bg-white/90"
              >
                {!user && <Lock className="h-3 w-3" />}
                Explore Exams
              </button>
              <button
                type="button"
                onClick={() => enterAppTarget('/portfolio')}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/25 px-4 py-2 text-xs font-semibold text-white transition hover:bg-white/10"
              >
                {!user && <Lock className="h-3 w-3" />}
                Verified Portfolio
              </button>
            </div>
          </Reveal>
        </div>
      </section>

      {/* =================================================================
          5. FINAL LAUNCH GATE / CTA BANNER
      ================================================================= */}
      <section className="holo-dark-panel overflow-hidden rounded-[2.25rem] border border-white/10 p-8 text-white sm:p-12">
        <div className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#30d158]/20 px-3 py-1 text-xs font-bold text-[#7ee787]">
              <ShieldCheck className="h-3.5 w-3.5" />
              {user ? `Ready to continue (${days}d streak)` : '100% Free Student Account · Takes 15 Seconds'}
            </span>
            <h2 className="mt-4 text-3xl font-semibold tracking-tight sm:text-5xl">
              {user ? 'Your workspace is waiting.' : 'Sign in once. Unlock the full engineering platform.'}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-white/75 sm:text-base">
              {user
                ? 'Jump into My Learning, resume your active course, practice coding/SQL, or export your ATS PDF resume.'
                : 'Other application pages — Courses, Practice IDE, Company Prep, Certifications, Roadmaps, and Resume Studio — unlock immediately after signing in.'}
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            {user ? (
              <button
                type="button"
                onClick={() => navigate('/my-learning')}
                className="btn btn-primary !px-6 !py-3.5 text-sm shadow-lg shadow-apple-blue/30"
              >
                Go to My Learning <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => openAuthModal('signup', '/my-learning')}
                  className="btn btn-primary !px-6 !py-3.5 text-sm shadow-lg shadow-apple-blue/30"
                >
                  <UserPlus className="h-4 w-4" />
                  Create Account &amp; Enter App
                </button>
                <button
                  type="button"
                  onClick={() => openAuthModal('signin', '/my-learning')}
                  className="btn border border-white/25 bg-white/10 !px-6 !py-3.5 text-sm text-white hover:bg-white/20"
                >
                  Sign In
                </button>
              </>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
