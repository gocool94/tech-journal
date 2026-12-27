import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import {
  CheckCircle2,
  Flame,
  Lock,
  Menu,
  Search,
  Sparkles,
  User,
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

const nav = [
  { to: '/', label: 'Home', end: true },
  { to: '/roadmap', label: 'Roadmap' },
  { to: '/interview-prep', label: 'Company Prep' },
  { to: '/learn', label: 'Courses', end: true },
  { to: '/my-learning', label: 'My Learning' },
  { to: '/calendar', label: 'Calendar' },
  { to: '/projects', label: 'Projects' },
  { to: '/practice', label: 'Practice' },
  { to: '/quiz', label: 'Quiz' },
  { to: '/certifications', label: 'Certifications' },
  { to: '/blogs', label: 'Blogs' },
  { to: '/trainings', label: 'Trainings' },
];

export default function Layout() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const p = useProgress();
  const user = useAuth();
  const { scrollYProgress } = useScroll();
  const bar = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });

  const { topics: learnTopics } = useCourses();
  const days = streak(p.days);
  const totalLessons = learnTopics.reduce((n, t) => n + lessonCount(t), 0);
  const visibleNav = nav;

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
    window.scrollTo(0, 0);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div className="futuristic-grid relative flex min-h-screen w-full flex-col overflow-x-clip bg-gradient-to-b from-white/85 via-slate-50/75 to-white/90">
      <CommandPalette />
      <AuthModal />

      {/* Sleek Floating Top Header Bar */}
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
          scrolled || open
            ? 'border-b border-black/[0.07] bg-white/80 shadow-[0_8px_30px_rgb(0,0,0,0.04)] backdrop-blur-2xl backdrop-saturate-150'
            : 'border-b border-transparent bg-white/60 backdrop-blur-xl'
        }`}
      >
        {/* Top Scroll Progress Indicator */}
        <motion.div
          style={{ scaleX: bar }}
          className="absolute inset-x-0 top-0 h-[2.5px] origin-left bg-gradient-to-r from-apple-blue via-[#7b61ff] to-[#ff375f]"
        />

        <div className="flex h-16 w-full items-center justify-between gap-2 px-3.5 sm:gap-3 sm:px-6 lg:px-10">
          {/* Brand Logo */}
          <Link to="/" className="group flex min-w-0 shrink-0 items-center whitespace-nowrap" aria-label={site.brand}>
            <img
              src="/techjournal-logo.png"
              alt={site.brand}
              className="h-8 w-auto object-contain transition-transform duration-300 group-hover:scale-[1.03] sm:h-10"
            />
          </Link>

          {/* Center Pill Navigation (Desktop) */}
          {user ? (
            <nav className="hidden shrink-0 items-center rounded-full border border-black/[0.06] bg-apple-bg/80 p-1 shadow-inner xl:flex">
              {visibleNav.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className="relative shrink-0 whitespace-nowrap rounded-full px-2.5 py-1.5 text-xs font-medium transition-colors 2xl:px-3.5"
                >
                  {({ isActive }) => (
                    <>
                      {isActive && (
                        <motion.span
                          layoutId="top-navbar-pill"
                          className="absolute inset-0 rounded-full bg-white shadow-sm"
                          transition={{ type: 'spring', stiffness: 420, damping: 34 }}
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
          ) : (
            <nav className="hidden shrink-0 items-center gap-1 rounded-full border border-black/[0.06] bg-apple-bg/80 p-1 shadow-inner md:flex">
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
                className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold text-apple-blue transition hover:bg-white"
              >
                <Lock className="h-3 w-3" /> Enter App
              </button>
            </nav>
          )}

          {/* Right Utilities: Search, Student Progress Pill, YouTube Subscribe, Sign In */}
          <div className="flex shrink-0 items-center gap-2 whitespace-nowrap sm:gap-2.5">
            <button
              type="button"
              onClick={() => (user ? openSearch() : openAuthModal('signin', '/my-learning'))}
              className="flex h-9 w-9 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full border border-black/[0.08] bg-apple-bg/90 text-xs text-apple-gray shadow-inner transition hover:border-apple-blue/40 hover:bg-white hover:text-apple-text md:w-44 md:justify-between md:px-3.5 2xl:w-56"
              aria-label="Search topics, DSA days, and certifications"
              title={user ? 'Search topics, DSA days, and certifications (Ctrl+K)' : 'Sign in to search the full app'}
            >
              <span className="flex items-center gap-2 truncate">
                <Search className="h-3.5 w-3.5 shrink-0 text-apple-blue" />
                <span className="hidden truncate md:inline">
                  {user ? 'Search DSA, certs, notes...' : 'Sign in to search...'}
                </span>
              </span>
              <kbd className="hidden rounded-md bg-white px-1.5 py-0.5 font-mono text-[10px] font-semibold text-apple-gray shadow-sm md:inline">
                ⌘K
              </kbd>
            </button>

            {/* Live Student Progress & Watch History Pill (Signed-in only) */}
            {user && (
              <Link
                to="/my-learning"
                className="hidden h-9 shrink-0 items-center gap-2.5 whitespace-nowrap rounded-full border border-black/[0.06] bg-apple-bg/90 px-3 text-xs font-medium transition hover:bg-[#ececf0] sm:flex"
                title="View your watched videos & course history"
              >
                <span className="flex items-center gap-1 font-semibold text-apple-text">
                  <Flame className={`h-3.5 w-3.5 shrink-0 ${days > 0 ? 'text-[#ff9500]' : 'text-apple-gray'}`} />
                  {days}d
                </span>
                <span className="h-3 w-[1px] bg-apple-line" />
                <span className="flex items-center gap-1 text-apple-gray">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-apple-blue" />
                  <strong className="font-semibold text-apple-text">{p.history.length}</strong> seen
                </span>
              </Link>
            )}

            <a
              href={site.youtubeSubscribe}
              target="_blank"
              rel="noreferrer"
              className="hidden h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-apple-text px-3.5 text-xs font-semibold text-white shadow-sm transition hover:bg-apple-blue active:scale-95 2xl:inline-flex"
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
                  ? 'border border-black/[0.08] bg-white text-apple-text shadow-sm hover:bg-apple-bg'
                  : 'bg-apple-blue text-white shadow-sm hover:bg-apple-bluehover'
              }`}
            >
              {user ? (
                <>
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-apple-blue to-[#7b61ff] text-[10px] font-bold text-white">
                    {user.name.charAt(0).toUpperCase()}
                  </span>
                  <span className="max-w-[90px] truncate">{user.name.split(' ')[0]}</span>
                </>
              ) : (
                <>
                  <User className="h-3.5 w-3.5 shrink-0" />
                  <span>Sign In</span>
                </>
              )}
            </button>

            {/* Mobile & Tablet Hamburger Button */}
            <button
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-apple-bg text-apple-text xl:hidden"
              onClick={() => setOpen(!open)}
              aria-label="Toggle Menu"
            >
              {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3, ease }}
              className="max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-black/5 bg-white/95 backdrop-blur-2xl xl:hidden"
            >
              <div className="mx-auto max-w-7xl space-y-3 px-4 py-4 sm:px-6 sm:py-5">
                {user ? (
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {visibleNav.map((item) => (
                      <NavLink
                        key={item.to}
                        to={item.to}
                        end={item.end}
                        className={({ isActive }) =>
                          `flex min-h-[44px] items-center rounded-2xl px-4 py-2.5 text-sm font-semibold transition ${
                            isActive
                              ? 'bg-apple-text text-white'
                              : 'bg-apple-bg text-apple-text hover:bg-[#ececf0]'
                          }`
                        }
                      >
                        {item.label}
                      </NavLink>
                    ))}
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => scrollToHomeSection('app-tour')}
                      className="flex min-h-[44px] items-center rounded-2xl bg-apple-bg px-4 py-2.5 text-sm font-semibold text-apple-text"
                    >
                      Interactive Demo
                    </button>
                    <button
                      type="button"
                      onClick={() => scrollToHomeSection('features')}
                      className="flex min-h-[44px] items-center rounded-2xl bg-apple-bg px-4 py-2.5 text-sm font-semibold text-apple-text"
                    >
                      How It Works
                    </button>
                    <button
                      type="button"
                      onClick={() => scrollToHomeSection('tracks')}
                      className="flex min-h-[44px] items-center rounded-2xl bg-apple-bg px-4 py-2.5 text-sm font-semibold text-apple-text"
                    >
                      Tracks Preview
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setOpen(false);
                        openAuthModal('signin', '/my-learning');
                      }}
                      className="flex min-h-[44px] items-center gap-1.5 rounded-2xl bg-apple-blue px-4 py-2.5 text-sm font-semibold text-white"
                    >
                      <Lock className="h-3.5 w-3.5" /> Sign In to App
                    </button>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 pt-3">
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

      {/* Main Content Container (100% Full Page Width) */}
      <motion.main
        key={pathname}
        initial={{ opacity: 0, y: 14, scale: 0.995 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.45, ease }}
        className={`relative z-10 w-full flex-1 ${
          pathname.startsWith('/practice/') || pathname.startsWith('/my-learning') || pathname.startsWith('/calendar') || pathname.startsWith('/projects')
            ? 'bg-[#f4f5f7]/85 px-3 pt-20 pb-8 backdrop-blur-sm sm:px-5 lg:px-6'
            : 'px-4 pt-20 pb-16 sm:px-8 lg:px-12'
        }`}
      >
        <Outlet />
      </motion.main>

      {/* Clean Apple-Style Footer (100% Full Page Width) */}
      <footer className="w-full border-t border-black/[0.06] bg-apple-bg/70 text-xs text-apple-gray">
        <div className="w-full px-4 py-10 sm:px-8 lg:px-12">
          <div className="flex flex-col justify-between gap-6 border-b border-apple-line/70 pb-8 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <img
                src="/techjournal-logo.png"
                alt={site.brand}
                className="h-10 w-auto shrink-0 object-contain"
              />
              <p className="hidden text-xs text-apple-gray sm:block">
                Structured video courses, notes, and in-browser coding practice.
              </p>
            </div>

            <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs font-medium">
              {user ? (
                visibleNav.map((item) => (
                  <Link key={item.to} to={item.to} className="transition hover:text-apple-text">
                    {item.label}
                  </Link>
                ))
              ) : (
                <>
                  <Link to="/" className="transition hover:text-apple-text">
                    Home
                  </Link>
                  <button
                    type="button"
                    onClick={() => openAuthModal('signin', '/my-learning')}
                    className="transition hover:text-apple-text"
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
              Built for focused, distraction-free learning.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
