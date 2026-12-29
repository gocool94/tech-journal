import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import {
  Award,
  BookOpen,
  Briefcase,
  Calendar,
  CheckCircle2,
  ChevronDown,
  Code2,
  Compass,
  FileText,
  Flame,
  FolderGit2,
  GraduationCap,
  Home as HomeIcon,
  LayoutGrid,
  Lock,
  Menu,
  Mic,
  Radar,
  Search,
  Sparkles,
  Target,
  User,
  Users,
  X,
  Youtube,
} from 'lucide-react';
import { site } from '../data/site';
import { lessonCount } from '../data/learning';
import { problems } from '../data/problems';
import { streak, useProgress } from '../lib/progress';
import { useCourses } from '../lib/videosCsv';
import { openAuthModal, useAuth } from '../lib/auth';
import CommandPalette, { openSearch } from './CommandPalette';
import AuthModal from './AuthModal';
import { ease } from './motion';

const primaryNav = [
  { to: '/', label: 'Home', end: true, icon: HomeIcon },
  { to: '/learn', label: 'Courses', end: true, icon: GraduationCap },
  { to: '/interview-prep', label: 'FAANG', icon: Briefcase },
  { to: '/practice', label: 'Practise', icon: Code2 },
  { to: '/certifications', label: 'Certifications', icon: Award },
  { to: '/projects', label: 'Projects', icon: FolderGit2 },
  { to: '/trainings', label: 'Trainings', icon: Users },
];

const studioMenuItems = [
  {
    to: '/calendar',
    label: 'Study Calendar',
    desc: 'Google-style tasks, meets & daily score',
    icon: Calendar,
    tint: 'bg-[#ecfdf5] text-[#059669]',
  },
  {
    to: '/roadmap',
    label: 'Career Roadmaps',
    desc: 'Structured role & 105-day learning paths',
    icon: Target,
    tint: 'bg-[#e8f1fd] text-apple-blue',
  },
  {
    to: '/my-learning?tab=resume',
    label: 'ATS Resume Studio',
    desc: '6 templates, XYZ coach & vector PDFs',
    icon: FileText,
    tint: 'bg-[#fff3e0] text-[#d97706]',
  },
  {
    to: '/my-learning?tab=interview',
    label: 'AI Mock Interviewer',
    desc: 'Live follow-ups, STAR & 60s pitch',
    icon: Mic,
    tint: 'bg-[#f3e8ff] text-[#7c3aed]',
  },
  {
    to: '/my-learning?tab=mastery',
    label: 'Skill Radar & Mistakes',
    desc: '7-axis benchmarks & 1d→3d→7d queue',
    icon: Radar,
    tint: 'bg-[#eef2ff] text-[#4f46e5]',
  },
  {
    to: '/quiz',
    label: 'Topic Quizzes',
    desc: 'Rapid conceptual speed drills',
    icon: Sparkles,
    tint: 'bg-[#e0f2fe] text-[#0284c7]',
  },
  {
    to: '/blogs',
    label: 'Engineering Blogs',
    desc: 'Deep dives & architectural writeups',
    icon: BookOpen,
    tint: 'bg-slate-100 text-slate-700',
  },
  {
    to: '/portfolio',
    label: 'Verified Portfolio',
    desc: 'Public certificate & project showcase',
    icon: Award,
    tint: 'bg-rose-50 text-rose-600',
  },
];

const mobileQuickDock = [
  { to: '/', label: 'Home', end: true, icon: HomeIcon },
  { to: '/learn', label: 'Courses', end: true, icon: GraduationCap },
  { to: '/interview-prep', label: 'FAANG', icon: Briefcase },
  { to: '/projects', label: 'Projects', icon: FolderGit2 },
];

export default function Layout() {
  const [open, setOpen] = useState(false);
  const [studioOpen, setStudioOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const p = useProgress();
  const user = useAuth();
  const { scrollYProgress } = useScroll();
  const bar = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });
  const studioRef = useRef<HTMLDivElement>(null);

  const { topics: learnTopics } = useCourses();
  const days = streak(p.days);
  const totalLessons = learnTopics.reduce((n, t) => n + lessonCount(t), 0);
  const firstName = user?.name?.trim().split(/\s+/)[0];
  const learningLabel = firstName ? `${firstName} Learning` : 'My Learning';

  const scrollToHomeSection = (sectionId: string) => {
    setOpen(false);
    if (pathname !== '/') {
      navigate('/');
      window.setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 150);
    } else {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  useEffect(() => {
    setOpen(false);
    setStudioOpen(false);
    window.scrollTo(0, 0);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!studioOpen) return;
    const onDocClick = (e: MouseEvent) => {
      if (studioRef.current && !studioRef.current.contains(e.target as Node)) {
        setStudioOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setStudioOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      window.removeEventListener('keydown', onKey);
    };
  }, [studioOpen]);

  return (
    <div className="futuristic-grid relative flex min-h-screen w-full flex-col overflow-x-clip">
      <CommandPalette />
      <AuthModal />

      {/* Sleek Floating Top Header Bar */}
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
          scrolled || open
            ? 'border-b border-slate-200/80 bg-white/95 shadow-[0_8px_30px_rgba(15,23,42,0.06)] backdrop-blur-2xl backdrop-saturate-150'
            : 'border-b border-black/[0.04] bg-white/90 backdrop-blur-xl'
        }`}
      >
        {/* Top Scroll Progress Indicator */}
        <motion.div
          style={{ scaleX: bar }}
          className="absolute inset-x-0 top-0 h-[2.5px] origin-left bg-gradient-to-r from-apple-blue via-[#6366f1] to-[#ec4899]"
        />

        <div className="flex h-16 w-full items-center justify-between gap-2 px-3.5 sm:gap-3 sm:px-6 lg:px-10">
          {/* Brand Logo */}
          <Link to="/" className="group flex min-w-0 shrink-0 items-center whitespace-nowrap" aria-label={site.brand}>
            <img
              src="/techjournal-logo.png"
              alt={site.brand}
              className="h-8 w-auto object-contain transition-transform duration-300 group-hover:scale-[1.03] sm:h-9"
            />
          </Link>

          {/* Ordered Primary Header Bar when Signed In vs Clean Pre-Login Homepage Nav */}
          {user ? (
            <div className="hidden items-center gap-2 lg:flex" ref={studioRef}>
              <nav
                aria-label="Primary Workspace Navigation"
                className="flex items-center rounded-full border border-slate-200/90 bg-slate-100/75 p-1 shadow-inner"
              >
                {primaryNav.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    className="relative shrink-0 whitespace-nowrap rounded-full px-2.5 py-1.5 text-xs font-medium transition-colors xl:px-3"
                  >
                    {({ isActive }) => (
                      <>
                        {isActive && (
                          <motion.span
                            layoutId="top-navbar-pill"
                            className="absolute inset-0 rounded-full bg-white shadow-sm ring-1 ring-black/[0.04]"
                            transition={{ type: 'spring', stiffness: 440, damping: 34 }}
                          />
                        )}
                        <span
                          className={`relative z-10 whitespace-nowrap transition-colors ${
                            isActive ? 'font-semibold text-apple-text' : 'text-apple-gray hover:text-apple-text'
                          }`}
                        >
                          {item.label}
                        </span>
                      </>
                    )}
                  </NavLink>
                ))}
              </nav>

              {/* Separate Highlighted $Firstname Learning Button */}
              <NavLink
                to="/my-learning"
                className={({ isActive }) =>
                  `inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-gradient-to-r from-[#0071e3] via-[#6366f1] to-[#7c3aed] px-3.5 text-xs font-bold text-white shadow-md shadow-apple-blue/25 transition hover:-translate-y-0.5 hover:brightness-110 active:scale-95 ${
                    isActive ? 'ring-2 ring-apple-blue/40 ring-offset-2' : 'ring-1 ring-white/25'
                  }`
                }
              >
                <span className="h-2 w-2 animate-pulse rounded-full bg-[#30d158]" />
                <Compass className="h-3.5 w-3.5 shrink-0" />
                <span>{learningLabel}</span>
              </NavLink>

              {/* Studio Apps Launcher Button */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setStudioOpen((v) => !v)}
                  aria-expanded={studioOpen}
                  className={`inline-flex h-9 items-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition ${
                    studioOpen
                      ? 'border-apple-blue/40 bg-[#eff6ff] text-apple-blue shadow-xs'
                      : 'border-slate-200/90 bg-white text-apple-text shadow-xs hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <LayoutGrid className="h-3.5 w-3.5 text-apple-blue" />
                  <span className="hidden xl:inline">More Tools</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 text-apple-gray transition-transform duration-200 ${
                      studioOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                <AnimatePresence>
                  {studioOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.97 }}
                      transition={{ duration: 0.2, ease }}
                      className="absolute right-0 top-12 z-50 w-[440px] rounded-3xl border border-slate-200 bg-white p-3 shadow-2xl shadow-slate-900/15"
                    >
                      <div className="flex items-center justify-between px-2 pb-2 text-[11px] font-bold uppercase tracking-wider text-apple-gray">
                        <span>Engineering Studio Apps</span>
                        <span className="rounded-full bg-[#e8f5e9] px-2 py-0.5 text-[10px] text-[#248a3d]">
                          Unlocked
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-1.5">
                        {studioMenuItems.map((item) => {
                          const Icon = item.icon;
                          return (
                            <Link
                              key={item.to}
                              to={item.to}
                              onClick={() => setStudioOpen(false)}
                              className="group flex items-start gap-2.5 rounded-2xl p-2.5 transition hover:bg-slate-50"
                            >
                              <div
                                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105 ${item.tint}`}
                              >
                                <Icon className="h-4 w-4" />
                              </div>
                              <div className="min-w-0">
                                <p className="truncate text-xs font-semibold text-apple-text group-hover:text-apple-blue">
                                  {item.label}
                                </p>
                                <p className="mt-0.5 line-clamp-1 text-[10.5px] text-apple-gray">{item.desc}</p>
                              </div>
                            </Link>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          ) : (
            <nav className="hidden items-center gap-1 rounded-full border border-slate-200/90 bg-slate-100/80 p-1 shadow-inner lg:flex">
              <button
                type="button"
                onClick={() => navigate('/')}
                className="rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-apple-text shadow-sm"
              >
                Home
              </button>
              <button
                type="button"
                onClick={() => scrollToHomeSection('app-tour')}
                className="rounded-full px-3 py-1.5 text-xs font-medium text-apple-gray transition hover:text-apple-text"
              >
                Live Demo
              </button>
              <button
                type="button"
                onClick={() => scrollToHomeSection('platform-suite')}
                className="rounded-full px-3 py-1.5 text-xs font-medium text-apple-gray transition hover:text-apple-text"
              >
                All Features
              </button>
              <button
                type="button"
                onClick={() => scrollToHomeSection('features')}
                className="rounded-full px-3 py-1.5 text-xs font-medium text-apple-gray transition hover:text-apple-text"
              >
                Workflow
              </button>
              <button
                type="button"
                onClick={() => scrollToHomeSection('tracks')}
                className="rounded-full px-3 py-1.5 text-xs font-medium text-apple-gray transition hover:text-apple-text"
              >
                Courses &amp; Projects
              </button>
              <button
                type="button"
                onClick={() => openAuthModal('signin', '/my-learning')}
                className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#0071e3] via-[#6366f1] to-[#7c3aed] px-3.5 py-1.5 text-xs font-bold text-white shadow-sm transition hover:brightness-110"
              >
                <Lock className="h-3 w-3" /> Enter Workspace
              </button>
            </nav>
          )}

          {/* Right Utilities: Search, Progress Pill, YouTube, Profile/Sync */}
          <div className="flex shrink-0 items-center gap-2 whitespace-nowrap sm:gap-2.5">
            <button
              type="button"
              onClick={() => (user ? openSearch() : openAuthModal('signin', '/my-learning'))}
              className="flex h-9 w-9 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full border border-slate-200/90 bg-white text-xs text-apple-gray shadow-xs transition hover:border-apple-blue/40 hover:text-apple-text xl:w-40 xl:justify-between xl:px-3 2xl:w-48"
              aria-label="Search topics, projects, DSA days, and certifications"
              title={user ? 'Search courses, problems, FAANG, certs (⌘K)' : 'Sign in to search the full app'}
            >
              <span className="flex items-center gap-2 truncate">
                <Search className="h-3.5 w-3.5 shrink-0 text-apple-blue" />
                <span className="hidden truncate xl:inline">
                  {user ? 'Search anything...' : 'Sign in to search...'}
                </span>
              </span>
              <kbd className="hidden rounded-md bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-apple-gray xl:inline">
                ⌘K
              </kbd>
            </button>

            {user && (
              <Link
                to="/my-learning"
                className="hidden h-9 shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-slate-200/80 bg-white px-3 text-xs font-medium shadow-xs transition hover:border-apple-blue/40 hover:bg-slate-50 sm:flex"
                title="Streak & solved progress"
              >
                <span className="flex items-center gap-1 font-semibold text-apple-text">
                  <Flame className={`h-3.5 w-3.5 shrink-0 ${days > 0 ? 'text-[#ff9500]' : 'text-apple-gray'}`} />
                  {days}d
                </span>
                <span className="h-3 w-[1px] bg-slate-200" />
                <span className="flex items-center gap-1 text-apple-gray">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-apple-blue" />
                  <strong className="font-semibold text-apple-text">{p.solved.length}</strong>
                </span>
              </Link>
            )}

            <a
              href={site.youtubeSubscribe}
              target="_blank"
              rel="noreferrer"
              className="hidden h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-apple-text px-3.5 text-xs font-semibold text-white shadow-xs transition hover:bg-apple-blue active:scale-95 2xl:inline-flex"
            >
              <Youtube className="h-3.5 w-3.5 shrink-0" />
              Subscribe
            </a>

            {/* Student Sign In / Profile Pill */}
            <button
              type="button"
              onClick={() => openAuthModal('signin')}
              className={`inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 text-xs font-semibold transition active:scale-95 sm:gap-2 sm:px-4 ${
                user
                  ? 'border border-slate-200/90 bg-white text-apple-text shadow-xs hover:bg-slate-50'
                  : 'bg-apple-blue text-white shadow-sm shadow-apple-blue/20 hover:bg-apple-bluehover'
              }`}
              title={user ? 'Manage student account' : 'Sign in to sync your progress across devices'}
            >
              {user ? (
                <>
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-apple-blue to-[#7b61ff] text-[10px] font-bold text-white">
                    {user.name.charAt(0).toUpperCase()}
                  </span>
                  <span className="max-w-[84px] truncate">{user.name.split(' ')[0]}</span>
                </>
              ) : (
                <>
                  <User className="h-3.5 w-3.5 shrink-0" />
                  <span>Sign In</span>
                </>
              )}
            </button>

            {/* Mobile & Tablet Menu Button */}
            <button
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-200/90 bg-white text-apple-text shadow-xs lg:hidden"
              onClick={() => setOpen(!open)}
              aria-label="Toggle Menu"
            >
              {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Clean Categorized Mobile / Tablet Drawer */}
        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.28, ease }}
              className="max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-slate-200 bg-white shadow-xl lg:hidden"
            >
              <div className="mx-auto max-w-5xl space-y-5 px-4 py-5 sm:px-6">
                {user ? (
                  <>
                    <NavLink
                      to="/my-learning"
                      className="flex items-center justify-between rounded-2xl bg-gradient-to-r from-[#0071e3] via-[#6366f1] to-[#7c3aed] px-4 py-3 text-sm font-bold text-white shadow-md"
                    >
                      <span className="flex items-center gap-2">
                        <span className="h-2 w-2 animate-pulse rounded-full bg-[#30d158]" />
                        <Compass className="h-4 w-4" />
                        {learningLabel}
                      </span>
                      <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[11px]">Open Hub →</span>
                    </NavLink>

                    <div>
                      <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-apple-gray">
                        Core Workspaces
                      </p>
                      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                        {primaryNav.map((item) => {
                          const Icon = item.icon;
                          return (
                            <NavLink
                              key={item.to}
                              to={item.to}
                              end={item.end}
                              className={({ isActive }) =>
                                `flex min-h-[44px] items-center gap-2 rounded-2xl px-3.5 py-2.5 text-xs font-semibold transition sm:text-sm ${
                                  isActive
                                    ? 'bg-apple-text text-white shadow-sm'
                                    : 'bg-slate-100/80 text-apple-text hover:bg-slate-200/70'
                                }`
                              }
                            >
                              <Icon className="h-4 w-4 shrink-0" />
                              <span>{item.label}</span>
                            </NavLink>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-apple-gray">
                        Studio Tools
                      </p>
                      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                        {studioMenuItems.map((item) => {
                          const Icon = item.icon;
                          return (
                            <Link
                              key={item.to}
                              to={item.to}
                              className="flex items-center gap-2.5 rounded-2xl border border-slate-200/80 bg-white px-3 py-2.5 text-xs font-semibold text-apple-text transition hover:border-apple-blue/40"
                            >
                              <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${item.tint}`}>
                                <Icon className="h-3.5 w-3.5" />
                              </span>
                              <span className="truncate">{item.label}</span>
                            </Link>
                          );
                        })}
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => scrollToHomeSection('app-tour')}
                      className="flex min-h-[44px] items-center rounded-2xl bg-slate-100 px-4 py-2.5 text-sm font-semibold text-apple-text"
                    >
                      Live Demo
                    </button>
                    <button
                      type="button"
                      onClick={() => scrollToHomeSection('platform-suite')}
                      className="flex min-h-[44px] items-center rounded-2xl bg-slate-100 px-4 py-2.5 text-sm font-semibold text-apple-text"
                    >
                      All Features
                    </button>
                    <button
                      type="button"
                      onClick={() => scrollToHomeSection('tracks')}
                      className="flex min-h-[44px] items-center rounded-2xl bg-slate-100 px-4 py-2.5 text-sm font-semibold text-apple-text"
                    >
                      Courses &amp; Projects
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setOpen(false);
                        openAuthModal('signin', '/my-learning');
                      }}
                      className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-2xl bg-gradient-to-r from-[#0071e3] to-[#7c3aed] px-4 py-2.5 text-sm font-bold text-white"
                    >
                      <Lock className="h-3.5 w-3.5" /> Sign In to App
                    </button>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/80 pt-3">
                  <div className="flex items-center gap-4 text-xs text-apple-gray">
                    <span className="flex items-center gap-1 font-semibold text-apple-text">
                      <Flame className="h-4 w-4 text-[#ff9500]" /> {days} day streak
                    </span>
                    <span>
                      {p.lessons.length}/{totalLessons} lessons · {p.solved.length}/{problems.length} problems
                    </span>
                  </div>
                  <a
                    href={site.youtubeSubscribe}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-primary !px-4 !py-2 text-xs"
                  >
                    <Youtube className="h-4 w-4" /> Subscribe on YouTube
                  </a>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Main Content Container */}
      <motion.main
        key={pathname}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.36, ease }}
        className={`relative z-10 w-full flex-1 ${
          pathname.startsWith('/practice/') ||
          pathname.startsWith('/my-learning') ||
          pathname.startsWith('/calendar') ||
          pathname.startsWith('/projects')
            ? 'px-3 pt-20 pb-24 sm:px-5 lg:px-6 lg:pb-12'
            : 'px-4 pt-20 pb-24 sm:px-8 lg:px-12 lg:pb-16'
        }`}
      >
        <Outlet />
      </motion.main>

      {/* Mobile & Tablet Floating Bottom Dock (fills gap below lg: 1024px) */}
      {user && (
        <nav
          aria-label="Mobile Quick Navigation"
          className="no-print fixed inset-x-3 bottom-3 z-40 grid grid-cols-5 items-center rounded-2xl border border-slate-200 bg-white p-1.5 shadow-[0_12px_36px_rgba(15,23,42,0.16)] lg:hidden"
        >
          {mobileQuickDock.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[10px] font-semibold transition ${
                    isActive ? 'bg-apple-blue/10 text-apple-blue' : 'text-apple-gray'
                  }`
                }
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
          <NavLink
            to="/my-learning"
            className={({ isActive }) =>
              `flex flex-col items-center justify-center gap-0.5 rounded-xl bg-gradient-to-r from-[#0071e3] to-[#7c3aed] py-1.5 text-[10px] font-bold text-white shadow-xs transition ${
                isActive ? 'ring-2 ring-apple-blue/40' : ''
              }`
            }
          >
            <Compass className="h-4 w-4" />
            <span className="max-w-full truncate px-1">{firstName || 'Learning'}</span>
          </NavLink>
        </nav>
      )}

      {/* Clean Studio Footer */}
      <footer className="w-full border-t border-slate-200/80 bg-white/80 text-xs text-apple-gray backdrop-blur-sm">
        <div className="w-full px-4 py-10 pb-24 sm:px-8 lg:px-12 lg:pb-10">
          <div className="flex flex-col justify-between gap-6 border-b border-slate-200/80 pb-8 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <img
                src="/techjournal-logo.png"
                alt={site.brand}
                className="h-9 w-auto shrink-0 object-contain"
              />
              <p className="hidden text-xs text-apple-gray sm:block">
                Courses, 20,000 buildable projects, study calendar, 5-lang IDE, and ATS career studio.
              </p>
            </div>

            <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium">
              {user ? (
                <>
                  {primaryNav.map((item) => (
                    <Link key={item.to} to={item.to} className="transition hover:text-apple-text">
                      {item.label}
                    </Link>
                  ))}
                  <Link to="/my-learning" className="font-semibold text-apple-blue transition hover:underline">
                    {learningLabel}
                  </Link>
                  <Link to="/calendar" className="transition hover:text-apple-text">
                    Calendar
                  </Link>
                  <Link to="/roadmap" className="transition hover:text-apple-text">
                    Roadmaps
                  </Link>
                </>
              ) : (
                <>
                  <Link to="/" className="transition hover:text-apple-text">
                    Home
                  </Link>
                  <button
                    type="button"
                    onClick={() => openAuthModal('signin', '/my-learning')}
                    className="font-semibold text-apple-blue transition hover:underline"
                  >
                    Sign In to Application
                  </button>
                </>
              )}
              <a
                href={site.youtubeChannel}
                target="_blank"
                rel="noreferrer"
                className="transition hover:text-apple-text"
              >
                YouTube
              </a>
              <Link to="/privacy" className="transition hover:text-apple-text">
                Privacy Policy
              </Link>
              <Link to="/terms" className="transition hover:text-apple-text">
                Terms of Use
              </Link>
              {user?.email?.trim().toLowerCase() === 'techjournal4u@gmail.com' && (
                <Link to="/admin" className="transition hover:text-apple-text">
                  Instructor
                </Link>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-6">
            <p>Copyright © {new Date().getFullYear()} {site.brand}. All rights reserved.</p>
            <p className="flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-apple-blue" />
              Open, distraction-free engineering mastery for every student.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
