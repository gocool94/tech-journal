import { Suspense, lazy, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  BookOpen,
  Briefcase,
  Calendar,
  CheckCircle2,
  Code2,
  Compass,
  FileText,
  Flame,
  FolderGit2,
  GraduationCap,
  Layers,
  Lock,
  Mic,
  Play,
  PlayCircle,
  Radar,
  Rocket,
  ShieldCheck,
  Target,
  Trophy,
  UserPlus,
  Youtube,
} from 'lucide-react';
import { site } from '../data/site';
import { lessonCount } from '../data/learning';
import { CATEGORIES, problems, pythonProblems, sqlProblems } from '../data/problems';
import { PROJECT_CATEGORY_MAPPINGS } from '../data/projectCategoryMap';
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

type FeaturePillar = 'all' | 'os' | 'build' | 'practice' | 'career';

const PILLAR_TABS: Array<{ id: FeaturePillar; label: string }> = [
  { id: 'all', label: 'All 16 Modules' },
  { id: 'os', label: 'Calendar, Score & 2027 OS' },
  { id: 'build', label: '13 Project Courses & 20K Ideas' },
  { id: 'practice', label: '5-Lang IDE, Radar & Mistakes' },
  { id: 'career', label: 'Company Loops, Resume & Offers' },
];

const FEATURED_PROJECT_SLUGS = [
  'backend-python-projects',
  'ai-projects',
  'fastapi-projects',
  'snowflake-de-projects',
  'rust-go-systems-projects',
];

export default function Home() {
  useSeo({
    title: 'Tech Journal — Courses, 20K Projects, Calendar, IDE, Company Prep & ATS Resume',
    description:
      'Complete engineering mastery workspace: structured video courses, 13 project tracks, 20,000 project ideas, Google-style study calendar with daily productivity score, 5-language coding & SQL IDE, mistake ledger, skill radar, AI mock interviews, and ATS PDF resume builder.',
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

  const projectCourses = useMemo(
    () => learnTopics.filter((t) => t.slug.endsWith('-projects')),
    [learnTopics],
  );
  const featuredProjectCourses = useMemo(
    () =>
      FEATURED_PROJECT_SLUGS.map((slug) => learnTopics.find((t) => t.slug === slug)).filter(
        (t): t is (typeof learnTopics)[number] => Boolean(t),
      ),
    [learnTopics],
  );

  const [activeWorkflowIdx, setActiveWorkflowIdx] = useState(0);
  const [activePillar, setActivePillar] = useState<FeaturePillar>('all');

  const workflowSteps = useMemo(
    () => [
      {
        step: '01',
        title: 'Plan 2027 Role & Google-Style Calendar',
        subtitle: 'Auto-Plan Week · Video Meets · Daily Productivity Score (0–100)',
        detail:
          'Pick your 2027 target role, schedule deep focus blocks, tasks, and Jitsi video meetings in Month/Week/Day views, track "What I Did Today", and protect streaks with Freeze Shields.',
        badge: 'Calendar & 2027 Planner',
        route: '/calendar',
        icon: Calendar,
        color: '#0071e3',
      },
      {
        step: '02',
        title: `Learn ${learnTopics.length}+ Courses & Build ${projectCourses.length} Project Tracks`,
        subtitle: '20,000 Unique Project Ideas · 20 Categories · Backend Python All-Stacks',
        detail:
          'Master Python, Rust, Java, SQL, Snowflake, and AI Engineering through video courses and build-only tracks (Django, FastAPI, Celery, GraphQL, gRPC, RAG) plus 20,000 mapped build ideas.',
        badge: 'Courses & 20K Projects',
        route: '/projects',
        icon: FolderGit2,
        color: '#059669',
      },
      {
        step: '03',
        title: 'Code in 5-Lang IDE with 5s Staged Analysis',
        subtitle: `${problems.length.toLocaleString()}+ Problems · Python · JS · Rust · Java · DuckDB SQL`,
        detail:
          'Zero local setup. Solve Blind 75, NeetCode 150, Striver A2Z & company banks, toggle sequential 5s runtime -> time -> space reveal, diff submissions, and log edge cases.',
        badge: 'Coding & SQL IDE',
        route: '/practice',
        icon: Code2,
        color: '#008c7a',
      },
      {
        step: '04',
        title: 'Convert Mistakes into Permanent Mastery',
        subtitle: 'Mistake Ledger (1d→3d→7d) · 7-Axis Skill Radar · Obsidian .md Vault',
        detail:
          'Benchmark 7 engineering axes against L4 SWE or Staff Data roles, review weak patterns on spaced-repetition cadence, turn mistakes into SM-2 flashcards, and export .md study notes.',
        badge: 'Radar, Mistakes & Vault',
        route: '/my-learning?tab=mastery',
        icon: Radar,
        color: '#6366f1',
      },
      {
        step: '05',
        title: 'Train Company Loops, HLD, AI Rounds & Mock AI',
        subtitle: '9 Target Companies · 90m OAs · AI Interviewer · 60s Elevator Pitch',
        detail:
          'Simulate real capacity & throughput traffic in the HLD sandbox, drill Google AI Engineering & System Design rounds, complete 90-minute OAs, and rehearse with STAR & live AI mocks.',
        badge: 'Company Prep & Mock AI',
        route: '/interview-prep',
        icon: Briefcase,
        color: '#7c3aed',
      },
      {
        step: '06',
        title: 'Export ATS PDF Resume, Track Jobs & Compare Offers',
        subtitle: '6 Templates · XYZ Coach · Proof Projects · 4-Yr Equity Comparator',
        detail:
          'Build vector ATS resumes scored against job descriptions, push finished projects as Proof bullets, track applications in Kanban CRM, and benchmark leveling + RSU counter-offers.',
        badge: 'Resume Studio & Offers',
        route: '/my-learning?tab=resume',
        icon: FileText,
        color: '#d97706',
      },
    ],
    [learnTopics.length, projectCourses.length],
  );

  const platformModules: Array<{
    id: string;
    pillar: Exclude<FeaturePillar, 'all'>;
    tag: string;
    title: string;
    metric: string;
    desc: string;
    route: string;
    icon: typeof Calendar;
    accent: string;
  }> = [
    {
      id: 'calendar',
      pillar: 'os',
      tag: 'Google-Style Scheduler',
      title: 'Study Calendar & Auto-Plan Week',
      metric: 'Month · Week · Day · Insights',
      desc: 'Tasks, Jitsi meeting links, focus blocks, recurrence, reminders, and automatic gap filling.',
      route: '/calendar',
      icon: Calendar,
      accent: 'text-apple-blue bg-[#e8f1fd]',
    },
    {
      id: 'score',
      pillar: 'os',
      tag: 'Daily Telemetry',
      title: 'What I Did Today & Productivity Score',
      metric: '0–100 Score · Grade S–D',
      desc: 'Combines focus minutes, solved problems, calendar adherence, and streak momentum every day.',
      route: '/calendar',
      icon: Target,
      accent: 'text-[#248a3d] bg-[#e8f5e9]',
    },
    {
      id: 'planner2027',
      pillar: 'os',
      tag: 'Role Personalizer',
      title: '2027 Career Planner & Chronotype Engine',
      metric: 'Peak Focus Hours + Shields',
      desc: 'Adapts courses, roadmaps, and weekly study sprints to your ambition, experience level, and Streak Freeze Shields.',
      route: '/my-learning',
      icon: Compass,
      accent: 'text-[#7c3aed] bg-[#f3e8ff]',
    },
    {
      id: 'sport',
      pillar: 'os',
      tag: 'Accountability & Co-Work',
      title: 'Learning Sport Arena & GitHub Pulse',
      metric: 'XP Leagues · Co-Work Timer',
      desc: 'Sync GitHub, LeetCode & Codeforces activity, climb weekly XP tiers, and run live co-work Pomodoro sprints.',
      route: '/my-learning?tab=arena',
      icon: Trophy,
      accent: 'text-[#d97706] bg-[#fff3e0]',
    },
    {
      id: 'projects-20k',
      pillar: 'build',
      tag: `${PROJECT_CATEGORY_MAPPINGS.length} Categories · Manager Briefs`,
      title: '20,000 Interactive Projects + GitHub Share',
      metric: 'Manager PRD · Sandbox · Repo Export',
      desc: 'Explore inside Courses, read built-in Knowledge Content & What To Expect specs, verify code live, and share solved GitHub repos.',
      route: '/projects',
      icon: FolderGit2,
      accent: 'text-[#059669] bg-[#ecfdf5]',
    },
    {
      id: 'backend-python',
      pillar: 'build',
      tag: 'Flagship Build Course',
      title: 'Backend Python: All Frameworks Track',
      metric: '8 Modules · Zero to SaaS',
      desc: 'Flask, FastAPI, Django DRF, Celery/Redis, Strawberry GraphQL, WebSockets, gRPC & OpenTelemetry.',
      route: '/learn/backend-python-projects',
      icon: Layers,
      accent: 'text-apple-blue bg-[#e8f1fd]',
    },
    {
      id: 'project-courses',
      pillar: 'build',
      tag: `${projectCourses.length} Build-Only Courses`,
      title: 'Specialized Framework Project Courses',
      metric: 'Python · AI · SQL · Rust · Java',
      desc: 'Dedicated project tracks for FastAPI, AI/RAG Agents, React/TS, Snowflake DE, Rust/Go Systems, Cloud & Spring Boot.',
      route: '/learn',
      icon: GraduationCap,
      accent: 'text-[#7c3aed] bg-[#f3e8ff]',
    },
    {
      id: 'core-courses',
      pillar: 'build',
      tag: `${learnTopics.length}+ Total Tracks`,
      title: 'Interactive Video & Hands-On Courses',
      metric: `${totalLessons}+ Guided Lessons`,
      desc: 'Interactive algorithm visualizers, napkin-math calculators, Rust course modules, and structured roadmaps.',
      route: '/learn',
      icon: PlayCircle,
      accent: 'text-[#0284c7] bg-[#e0f2fe]',
    },
    {
      id: 'ide-5lang',
      pillar: 'practice',
      tag: 'In-Browser WASM',
      title: '5-Language Coding & DuckDB SQL IDE',
      metric: `${problems.length.toLocaleString()}+ Challenges`,
      desc: 'Write Python, JavaScript, Rust, Java & DuckDB SQL in-browser with Blind 75, NeetCode 150, Striver A2Z & Love Babbar 450.',
      route: '/practice',
      icon: Code2,
      accent: 'text-[#008c7a] bg-[#e6f7f5]',
    },
    {
      id: 'staged-5s',
      pillar: 'practice',
      tag: 'Step-by-Step Analysis',
      title: '5-Second Sequential Complexity Reveal',
      metric: 'Tests → Time O(?) → Space O(?)',
      desc: 'Deliberately paces test execution and complexity diagnostics one by one so you internalize bottlenecks before moving on.',
      route: '/practice',
      icon: Flame,
      accent: 'text-[#c93400] bg-[#fff3e0]',
    },
    {
      id: 'radar-mistakes',
      pillar: 'practice',
      tag: 'Diagnostic Loop',
      title: '7-Axis Skill Radar & Mistake Ledger',
      metric: '1d → 3d → 7d Remediation',
      desc: 'Compare your 7 skill axes against target engineering levels and convert every mistake into SM-2 spaced repetition flashcards.',
      route: '/my-learning?tab=mastery',
      icon: Radar,
      accent: 'text-[#4f46e5] bg-[#eef2ff]',
    },
    {
      id: 'vault',
      pillar: 'practice',
      tag: 'Personal Wiki',
      title: 'Obsidian-Ready Knowledge Vault',
      metric: 'Markdown .md Export',
      desc: 'Store architecture patterns, saved SQL/code snippets, and post-mortems in a searchable personal vault exportable to Obsidian.',
      route: '/my-learning?tab=library',
      icon: BookOpen,
      accent: 'text-[#0f766e] bg-[#f0fdfa]',
    },
    {
      id: 'company-prep',
      pillar: 'career',
      tag: 'FAANG & 9 Loops',
      title: 'FAANG Roadmaps, HLD, LLD & 90m OAs',
      metric: 'Google + AI Rounds Included',
      desc: 'Unified interview prep players for Google, Amazon, Meta & Snowflake with AI engineering rounds, QPS sandboxes, and machine coding.',
      route: '/interview-prep',
      icon: Briefcase,
      accent: 'text-[#7c3aed] bg-[#f3e8ff]',
    },
    {
      id: 'mock-ai',
      pillar: 'career',
      tag: 'Dedicated Confidence Tab',
      title: 'AI Mock Interviewer, STAR & 60s Pitch',
      metric: 'Live Follow-Ups & Rubric',
      desc: 'Dedicated Interview Prep tab inside My Learning with timed behavioral coaching, STAR builders, and readiness tracking.',
      route: '/my-learning?tab=interview',
      icon: Mic,
      accent: 'text-apple-blue bg-[#e8f1fd]',
    },
    {
      id: 'resume-studio',
      pillar: 'career',
      tag: '6 ATS Templates',
      title: 'ATS Vector PDF Resume & Proof Projects',
      metric: 'Google XYZ + JD Matcher',
      desc: 'Build multi-template PDF resumes synced with Tech Journal Proof Projects, keyword gap scoring, and instant XYZ bullet upgrades.',
      route: '/my-learning?tab=resume',
      icon: FileText,
      accent: 'text-[#d97706] bg-[#fff3e0]',
    },
    {
      id: 'jobs-certs',
      pillar: 'career',
      tag: 'Offers & Credentials',
      title: 'Job CRM, Equity Comparator & Proctored Exams',
      metric: '4-Yr RSU + SnowPro COF-C03',
      desc: 'Track applications in Kanban, compare 4-year equity & counter-offers, and pass domain-weighted SnowPro & cloud exams.',
      route: '/my-learning?tab=jobs',
      icon: Award,
      accent: 'text-[#248a3d] bg-[#e8f5e9]',
    },
  ];

  const visibleModules = useMemo(
    () =>
      activePillar === 'all'
        ? platformModules
        : platformModules.filter((m) => m.pillar === activePillar),
    [activePillar, platformModules],
  );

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

  const firstName = user?.name?.trim().split(/\s+/)[0];
  const learningLabel = firstName ? `${firstName} Learning` : 'My Learning';

  const activeWorkflow = workflowSteps[activeWorkflowIdx] ?? workflowSteps[0];

  return (
    <div className="space-y-20 py-4 sm:space-y-28 sm:py-8">
      {/* =================================================================
          1. HERO SECTION + INTERACTIVE 8-STATION THEATER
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
                ? `${learningLabel} Active · ${user.name} (${days}d streak)`
                : 'Your Engineering Learning Partner · Sign In Free to Unlock Every Workspace'}
            </span>
          </motion.div>

          <h1 className="mt-5 text-[2.2rem] font-semibold leading-[1.12] tracking-tight sm:mt-6 sm:text-6xl lg:text-[4.55rem] lg:leading-[1.08]">
            <Words text="Plan, Build, Practice & Get" delay={0.05} />{' '}
            <motion.span
              initial={{ opacity: 0, scale: 0.85, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 260, damping: 18, delay: 0.42 }}
              className="relative inline-flex items-center align-baseline"
            >
              <motion.span
                aria-hidden="true"
                animate={{ opacity: [0.55, 0.95, 0.55], scale: [0.97, 1.05, 0.97] }}
                transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute -inset-x-2.5 -inset-y-1 rounded-2xl bg-gradient-to-r from-[#0071e3]/30 via-[#7c3aed]/30 to-[#10b981]/30 blur-md"
              />
              <motion.span
                animate={{ backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'] }}
                transition={{ duration: 4.5, repeat: Infinity, ease: 'linear' }}
                style={{ backgroundSize: '220% 220%' }}
                className="relative inline-flex items-center gap-1.5 rounded-2xl bg-gradient-to-r from-[#0071e3] via-[#6366f1] to-[#10b981] px-4 py-0.5 text-white shadow-lg shadow-apple-blue/25 ring-1 ring-white/30"
              >
                <span>Hired.</span>
                <motion.span
                  animate={{ rotate: [0, 14, -10, 0], scale: [1, 1.2, 1] }}
                  transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                  className="inline-flex"
                >
                  <ArrowUpRight className="h-5 w-5 text-[#fde047] sm:h-8 sm:w-8" />
                </motion.span>
              </motion.span>
            </motion.span>
            <br />
            <Words text="Your complete engineering learning partner." wordClassName="gradient-text" delay={0.45} />
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.55, ease }}
            className="mx-auto mt-5 max-w-3xl text-base leading-relaxed text-apple-gray sm:text-xl"
          >
            From beginner lessons to FAANG offers: {learnTopics.length}+ courses &amp; 13 project tracks, 20,000 interactive manager-assigned projects with built-in knowledge &amp; GitHub sharing, Google-style study calendar, 5-language IDE, skill radar, and ATS PDF resume studio.
          </motion.p>

          {/* Animated Live Telemetry Stat Pills */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.65, ease }}
            className="mx-auto mt-6 flex max-w-4xl flex-wrap items-center justify-center gap-2 text-xs font-semibold"
          >
            {[
              { label: `${problems.length.toLocaleString()}+ Coding & SQL Problems (Py · JS · Rust · Java · SQL)`, dot: 'bg-[#30d158]' },
              { label: `${learnTopics.length}+ Courses (${projectCourses.length} Build-Only Project Tracks)`, dot: 'bg-apple-blue' },
              { label: `20,000 Unique Project Ideas (${PROJECT_CATEGORY_MAPPINGS.length} Categories)`, dot: 'bg-[#059669]' },
              { label: 'Google Calendar · Daily Score · Skill Radar · ATS PDF', dot: 'bg-[#7c3aed]' },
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

          {/* Primary Sign-In Gate CTAs vs Signed-In Direct Launch */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.75, ease }}
            className="mt-8 flex flex-wrap items-center justify-center gap-3"
          >
            {user ? (
              <>
                <button
                  type="button"
                  onClick={() => navigate('/my-learning')}
                  className="btn btn-primary shadow-lg shadow-apple-blue/25"
                >
                  <Rocket className="h-4 w-4" />
                  Open {learningLabel}
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/learn')}
                  className="btn border border-slate-200 bg-white text-apple-text shadow-xs hover:bg-slate-50"
                >
                  <GraduationCap className="h-4 w-4 text-apple-blue" />
                  Browse {learnTopics.length} Courses
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/projects')}
                  className="btn border border-slate-200 bg-white text-apple-text shadow-xs hover:bg-slate-50"
                >
                  <FolderGit2 className="h-4 w-4 text-[#059669]" />
                  20K Projects
                </button>
                <button
                  type="button"
                  onClick={() => navigate(`/practice/${nextProblem.id}`)}
                  className="btn border border-slate-200 bg-white text-apple-text shadow-xs hover:bg-slate-50"
                >
                  <Code2 className="h-4 w-4 text-[#008c7a]" />
                  5-Lang IDE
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
                  className="btn btn-dark shadow-xs"
                >
                  <UserPlus className="h-4 w-4" />
                  Create Free Account
                </button>
                <a
                  href="#app-tour"
                  className="btn border border-slate-200 bg-white text-apple-text shadow-xs hover:bg-slate-50"
                >
                  <Play className="h-4 w-4 text-apple-blue" />
                  Explore Live Tour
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

        {/* Interactive 8-Station Pre-Sign-In App Showcase */}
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
          2. COMPLETE PLATFORM SUITE (FILTERABLE 16-MODULE DIRECTORY)
      ================================================================= */}
      <section id="platform-suite" className="scroll-mt-24 space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e8f1fd] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-apple-blue">
              <Layers className="h-3.5 w-3.5" /> Everything Included · Zero Add-Ons
            </span>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-5xl">
              Explore Every Workspace Before Signing In.
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-apple-gray sm:text-base">
              Filter by pillar to inspect all 16 integrated studios — from your daily Google-style calendar and 20,000 buildable projects to Mistake Ledger remediation and equity offer modeling.
            </p>
          </div>
          <button
            type="button"
            onClick={() => enterAppTarget('/my-learning')}
            className="btn btn-dark !px-5 !py-2.5 text-xs sm:text-sm"
          >
            {!user && <Lock className="h-3.5 w-3.5" />}
            {user ? `Open ${learningLabel}` : 'Sign In & Unlock All 16'}
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        {/* Clean Filter Pills */}
        <div className="flex flex-wrap gap-2">
          {PILLAR_TABS.map((tab) => {
            const active = activePillar === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActivePillar(tab.id)}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                  active
                    ? 'bg-apple-text text-white shadow-sm'
                    : 'border border-black/[0.08] bg-white text-apple-gray hover:text-apple-text'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {visibleModules.map((mod, idx) => {
            const Icon = mod.icon;
            return (
              <Reveal key={mod.id} delay={(idx % 4) * 0.04} y={16}>
                <button
                  type="button"
                  onClick={() => enterAppTarget(mod.route)}
                  className="group flex h-full w-full flex-col justify-between rounded-3xl border border-black/[0.07] bg-white p-5 text-left shadow-xs transition hover:-translate-y-1 hover:border-apple-blue/40 hover:shadow-md"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div className={`flex h-10 w-10 items-center justify-center rounded-2xl ${mod.accent}`}>
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="rounded-full bg-apple-bg px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-apple-gray">
                        {mod.tag}
                      </span>
                    </div>
                    <h3 className="mt-4 text-base font-semibold text-apple-text group-hover:text-apple-blue">
                      {mod.title}
                    </h3>
                    <p className="mt-1 font-mono text-[11px] font-semibold text-apple-blue">{mod.metric}</p>
                    <p className="mt-2 text-xs leading-relaxed text-apple-gray">{mod.desc}</p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-black/[0.06] pt-3 text-xs font-semibold text-apple-text">
                    <span className="inline-flex items-center gap-1.5 group-hover:text-apple-blue">
                      {!user && <Lock className="h-3 w-3 text-apple-gray" />}
                      {user ? 'Launch Module' : 'Sign In to Open'}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 text-apple-gray transition group-hover:translate-x-0.5 group-hover:text-apple-blue" />
                  </div>
                </button>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* =================================================================
          3. INTERACTIVE 6-STAGE END-TO-END WORKFLOW EXPLORER
      ================================================================= */}
      <section id="features" className="scroll-mt-24 space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e8f1fd] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-apple-blue">
              <Compass className="h-3.5 w-3.5" /> How Tech Journal Works End-to-End
            </span>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-5xl">
              From First Calendar Block to Final Offer.
            </h2>
          </div>
          <span className="text-xs font-medium text-apple-gray">
            Click any stage below to inspect &amp; launch
          </span>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Interactive Stepper List */}
          <div className="space-y-2.5 lg:col-span-5">
            {workflowSteps.map((st, idx) => {
              const active = activeWorkflowIdx === idx;
              const Icon = st.icon;
              return (
                <button
                  key={st.step}
                  type="button"
                  onClick={() => setActiveWorkflowIdx(idx)}
                  className={`flex w-full items-start gap-3.5 rounded-2xl border p-4 text-left transition ${
                    active
                      ? 'border-apple-blue bg-[#f0f7ff] shadow-md shadow-apple-blue/10'
                      : 'border-black/[0.07] bg-white hover:bg-apple-bg/50'
                  }`}
                >
                  <div
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white shadow-sm"
                    style={{ backgroundColor: active ? st.color : '#6e6e73' }}
                  >
                    <Icon className="h-4.5 w-4.5" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[10.5px] font-bold text-apple-blue">STEP {st.step}</span>
                      <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-apple-gray shadow-2xs">
                        {st.badge}
                      </span>
                    </div>
                    <h3 className="mt-0.5 text-sm font-semibold text-apple-text">{st.title}</h3>
                    <p className="mt-0.5 truncate text-[11px] text-apple-gray">{st.subtitle}</p>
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
                    <Compass className="h-3.5 w-3.5" /> Stage {activeWorkflow.step} · {activeWorkflow.badge}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#30d158]/20 px-3 py-1 text-[11px] font-bold text-[#7ee787]">
                    Instant Browser Access
                  </span>
                </div>

                <h3 className="mt-5 text-2xl font-semibold sm:text-4xl">{activeWorkflow.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-white/80 sm:text-base">{activeWorkflow.detail}</p>

                <div className="mt-7 grid gap-3 sm:grid-cols-3">
                  {[
                    { k: 'Free Access', v: '100% Free Forever' },
                    { k: 'Cloud Sync', v: 'Neon Postgres Saved' },
                    { k: 'Execution', v: 'In-Browser Zero Setup' },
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
                  {workflowSteps.map((_, idx) => (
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
                  Open {activeWorkflow.badge}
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
          text="20,000 buildable projects, 13 hands-on project courses, Google-style calendar analytics, 5-language coding IDE with 5s complexity reveal, mistake remediation, AI mock interviews, and ATS resume design—all ready for every student right now."
        />
      </section>

      {/* TECHNOLOGY MARQUEE */}
      <section className="-mx-4 sm:-mx-8 lg:-mx-12">
        <Marquee
          items={[
            'Python · JS · Rust · Java',
            'DuckDB Analytical SQL',
            '20,000 Mapped Projects',
            '13 Build-Only Project Courses',
            'Google-Style Study Calendar',
            '0–100 Productivity Score',
            '7-Axis Skill Radar & Vault',
            'Snowflake COF-C03 Bank',
            'System Design & AI Rounds',
            'ATS PDF & Offer Comparator',
          ]}
        />
      </section>

      {/* =================================================================
          4. CURRICULUM + 13 BUILD-ONLY PROJECT COURSES & 20K PROJECTS
      ================================================================= */}
      <section id="tracks" className="scroll-mt-24 space-y-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-apple-blue">
              Structured Curriculum &amp; Project Courses · {learnTopics.length} Complete Tracks
            </p>
            <h2 className="mt-1 text-3xl font-semibold sm:text-5xl">
              Explore Courses &amp; Project Tracks Inside.
            </h2>
            <p className="mt-2 max-w-2xl text-base text-apple-gray">
              Learn core languages and cloud stacks, then ship real architecture across {projectCourses.length} dedicated project courses and 20,000 category-mapped ideas.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => enterAppTarget('/projects')}
              className="btn border border-slate-200 bg-white !px-4 !py-2.5 text-xs text-apple-text shadow-xs hover:bg-slate-50 sm:text-sm"
            >
              20,000 Project Ideas
            </button>
            <button
              type="button"
              onClick={() => enterAppTarget('/learn')}
              className="btn btn-dark !px-5 !py-2.5 text-xs sm:text-sm"
            >
              Explore All {learnTopics.length} Tracks
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* 7+1 Core Course Tiles */}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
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
                          {done > 0 ? `${done}/${count} lessons` : `${count} interactive lessons`}
                        </span>
                        {done > 0 && <span className="font-semibold text-apple-text">{pct}%</span>}
                      </div>
                      <div className="h-1.5 overflow-hidden rounded-full bg-apple-bg">
                        <div
                          className="h-full rounded-full bg-apple-blue transition-all duration-500"
                          style={{ width: `${done > 0 ? pct : 18}%` }}
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => enterAppTarget(`/learn/${topic.slug}`)}
                        className="mt-4 inline-flex w-full items-center justify-between rounded-2xl bg-apple-bg px-4 py-2.5 text-xs font-semibold text-apple-text transition group-hover:bg-apple-blue group-hover:text-white"
                      >
                        <span className="inline-flex items-center gap-1.5">
                          {done > 0 ? 'Continue Course' : 'Start Lesson 1'}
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
                  Including {projectCourses.length} Build-Only Project Courses (Backend Python All-Stacks, FastAPI, AI/RAG, Snowflake DE, Rust &amp; Spring Boot), Kafka, Airflow &amp; DuckDB.
                </p>
              </div>
              <button
                type="button"
                onClick={() => enterAppTarget('/learn')}
                className="mt-6 inline-flex w-full items-center justify-between rounded-2xl bg-apple-blue px-4 py-3 text-xs font-semibold text-white transition hover:bg-apple-bluehover"
              >
                <span className="inline-flex items-center gap-1.5">
                  Explore All {learnTopics.length} Courses
                </span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </Reveal>
        </div>

        {/* Dedicated Build-Only Project Courses + 20,000 Category-Mapped Ideas Banner */}
        <div className="rounded-3xl border border-black/[0.07] bg-gradient-to-br from-[#ecfdf5] via-white to-[#eef6ff] p-6 shadow-xs sm:p-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#059669]/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#059669]">
                <FolderGit2 className="h-3.5 w-3.5" /> {projectCourses.length} Project Courses · 20,000 Mapped Project Ideas
              </span>
              <h3 className="mt-2 text-2xl font-semibold text-apple-text sm:text-3xl">
                Ship Real Production Systems — Not Just Toy Snippets
              </h3>
            </div>
            <button
              type="button"
              onClick={() => enterAppTarget('/projects')}
              className="btn btn-primary !px-4 !py-2 text-xs"
            >
              Open 20,000 Project Bank <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {featuredProjectCourses.map((pc) => (
              <button
                key={pc.slug}
                type="button"
                onClick={() => enterAppTarget(`/learn/${pc.slug}`)}
                className="group flex flex-col justify-between rounded-2xl border border-black/[0.07] bg-white p-4 text-left shadow-2xs transition hover:-translate-y-0.5 hover:border-[#059669]/50 hover:shadow-md"
              >
                <div>
                  <span className="inline-block rounded-full bg-[#ecfdf5] px-2.5 py-0.5 text-[10px] font-bold text-[#059669]">
                    {lessonCount(pc)} Build Modules
                  </span>
                  <h4 className="mt-2 line-clamp-2 text-sm font-semibold text-apple-text group-hover:text-apple-blue">
                    {pc.title}
                  </h4>
                  <p className="mt-1 line-clamp-2 text-[11px] text-apple-gray">{pc.blurb}</p>
                </div>
                <span className="mt-3 inline-flex items-center gap-1 text-[11px] font-semibold text-apple-blue">
                  Start Building →
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* =================================================================
          5. COMPANY PREP LOGOS (WITH GOOGLE AI ROUNDS + HLD/LLD/OA)
      ================================================================= */}
      <section className="rounded-3xl border border-black/[0.06] bg-apple-bg/50 p-6 sm:p-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-apple-blue">
              Target Company Roadmaps, Google AI Rounds &amp; Timed 90m OAs
            </p>
            <h2 className="mt-1 text-2xl font-semibold sm:text-3xl">
              End-to-End Loops Ready Inside
            </h2>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => enterAppTarget('/my-learning?tab=interview')}
              className="btn border border-slate-200 bg-white !px-4 !py-2 text-xs text-apple-text"
            >
              AI Mock Interviewer
            </button>
            <button
              type="button"
              onClick={() => enterAppTarget('/interview-prep')}
              className="btn btn-dark !px-4 !py-2 text-xs"
            >
              Open Company Prep <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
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

      {/* =================================================================
          6. PRACTICE IDE + CALENDAR/SCORE + RESUME/OFFERS + CERTS BENTO
      ================================================================= */}
      <section className="grid gap-6 lg:grid-cols-12">
        <Reveal className="card flex flex-col justify-between p-7 sm:p-9 lg:col-span-7">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-apple-blue">
                  <Code2 className="h-4 w-4" /> 5-Language Coding &amp; SQL Arena
                </span>
                <h2 className="mt-1 text-3xl font-semibold">Practice &amp; Study Sheets</h2>
              </div>
              <button
                type="button"
                onClick={() => enterAppTarget('/practice')}
                className="btn btn-primary !px-4 !py-2 text-xs"
              >
                Open IDE <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
            <p className="mt-2 text-sm text-apple-gray">
              Solve {problems.length.toLocaleString()}+ Python, JavaScript, Rust, Java &amp; DuckDB SQL challenges ({pythonProblems.length + sqlProblems.length} core + Blind 75, NeetCode 150, Striver A2Z &amp; company banks) with sequential 5-second runtime &amp; complexity analysis.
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

        {/* Right Stack: Calendar & Score + Resume Studio + Certifications */}
        <div className="flex flex-col gap-5 lg:col-span-5">
          <Reveal delay={0.05} className="rounded-3xl border border-[#059669]/25 bg-gradient-to-br from-[#ecfdf5] via-white to-[#e8f1fd] p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#059669] px-3 py-1 text-[10.5px] font-bold uppercase tracking-wider text-white">
                <Calendar className="h-3.5 w-3.5" /> Study Calendar &amp; Score
              </span>
              <span className="rounded-full bg-white px-2.5 py-0.5 text-[10.5px] font-bold text-apple-blue shadow-2xs">
                Auto-Plan Week
              </span>
            </div>
            <h3 className="mt-3 text-xl font-semibold text-apple-text">
              Schedule Tasks, Video Meets &amp; Track Today’s Score
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-apple-gray">
              Google-style Month/Week/Day calendar with What I Did Today feed, Peak-Focus analytics, and Streak Freeze Shields.
            </p>
            <button
              type="button"
              onClick={() => enterAppTarget('/calendar')}
              className="btn btn-dark mt-4 w-full justify-between !py-2.5 text-xs"
            >
              <span>Open Study Calendar</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </Reveal>

          <Reveal delay={0.1} className="rounded-3xl border border-apple-blue/25 bg-gradient-to-br from-[#eef6ff] via-white to-[#f4f0ff] p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-apple-blue px-3 py-1 text-[10.5px] font-bold uppercase tracking-wider text-white">
                <FileText className="h-3.5 w-3.5" /> Resume Studio &amp; Offers
              </span>
              <span className="rounded-full bg-[#e8f5e9] px-2.5 py-0.5 text-[10.5px] font-bold text-[#248a3d]">
                6 Pro Templates
              </span>
            </div>
            <h3 className="mt-3 text-xl font-semibold text-apple-text">
              ATS Vector PDFs, Kanban Job CRM &amp; 4-Yr Equity Comparator
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-apple-gray">
              Import Proof Projects directly, score bullets with Google XYZ coaching, track interviews, and benchmark competing offers.
            </p>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => enterAppTarget('/my-learning?tab=resume')}
                className="btn btn-primary justify-between !px-3.5 !py-2.5 text-xs"
              >
                <span>Resume PDF</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => enterAppTarget('/my-learning?tab=jobs')}
                className="btn border border-slate-200 bg-white justify-between !px-3.5 !py-2.5 text-xs text-apple-text"
              >
                <span>Offers &amp; CRM</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </Reveal>

          <Reveal delay={0.14} className="rounded-3xl bg-apple-text p-6 text-white sm:p-7">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#2997ff]">
                  <Award className="h-3.5 w-3.5" /> Certifications, Arena &amp; Vault
                </span>
                <h3 className="mt-1.5 text-xl font-semibold">SnowPro COF-C03, Leagues &amp; Verified Portfolio</h3>
                <p className="mt-1.5 text-xs text-white/70">
                  Domain-weighted exam banks, 7-axis skill radar, Mistake Ledger, and public verified portfolios.
                </p>
              </div>
              <Flame className="h-6 w-6 shrink-0 text-[#ff9500]" />
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => enterAppTarget('/certifications')}
                className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-apple-text transition hover:bg-white/90"
              >
                Mock Exams
              </button>
              <button
                type="button"
                onClick={() => enterAppTarget('/my-learning?tab=arena')}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/25 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-white/10"
              >
                Sport Arena
              </button>
              <button
                type="button"
                onClick={() => enterAppTarget('/portfolio')}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/25 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-white/10"
              >
                Portfolio
              </button>
            </div>
          </Reveal>
        </div>
      </section>

      {/* =================================================================
          7. FINAL LAUNCH GATE / CTA BANNER
      ================================================================= */}
      <section className="holo-dark-panel overflow-hidden rounded-[2.25rem] border border-white/10 p-8 text-white sm:p-12">
        <div className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#30d158]/20 px-3 py-1 text-xs font-bold text-[#7ee787]">
              <ShieldCheck className="h-3.5 w-3.5" />
              {user ? `Workspace Synced (${days}d streak)` : '100% Free Student Account · Login Required to Enter App'}
            </span>
            <h2 className="mt-4 text-3xl font-semibold tracking-tight sm:text-5xl">
              {user ? `${learningLabel} is ready.` : 'Sign in once. Unlock every workspace.'}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-white/75 sm:text-base">
              {user
                ? 'Jump straight into Courses, FAANG loops, Practise IDE, Certifications, 20,000 Projects, Study Calendar, and ATS PDF Resume Studio.'
                : 'Your complete engineering learning partner: every course, 20,000 manager-brief projects, 5-language IDE, Google-style study calendar, skill radar, FAANG prep, certifications, and ATS PDF resume studio unlock right after signing in.'}
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            {user ? (
              <button
                type="button"
                onClick={() => navigate('/my-learning')}
                className="btn btn-primary !px-6 !py-3.5 text-sm shadow-lg shadow-apple-blue/30"
              >
                Go to {learningLabel} <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => openAuthModal('signin', '/my-learning')}
                  className="btn btn-primary !px-6 !py-3.5 text-sm shadow-lg shadow-apple-blue/30"
                >
                  <Lock className="h-4 w-4" />
                  Sign In to Enter App
                </button>
                <button
                  type="button"
                  onClick={() => openAuthModal('signup', '/my-learning')}
                  className="btn border border-white/25 bg-white/10 !px-6 !py-3.5 text-sm text-white hover:bg-white/20"
                >
                  <UserPlus className="h-4 w-4" />
                  Create Free Account
                </button>
              </>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
