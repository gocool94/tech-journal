import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import { Code2, FileText, Flame, GraduationCap, LayoutDashboard, Menu, Newspaper, Search, User, Users, X, Youtube } from 'lucide-react';
import { site } from '../data/site';
import { learnTopics, lessonCount } from '../data/learning';
import { problems } from '../data/problems';
import { streak, useProgress } from '../lib/progress';
import CommandPalette, { openSearch } from './CommandPalette';
import { ease } from './motion';

const nav = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/learn', label: 'Learn', icon: GraduationCap },
  { to: '/practice', label: 'Practice', icon: Code2 },
  { to: '/blogs', label: 'Blogs', icon: Newspaper },
  { to: '/trainings', label: 'Trainings', icon: Users },
  { to: '/resume', label: 'Resume', icon: FileText },
  { to: '/about', label: 'About', icon: User },
];

function Bar({ label, value, total }: { label: string; value: number; total: number }) {
  const pct = total > 0 ? Math.min(100, (value / total) * 100) : 0;
  return (
    <div>
      <div className="flex justify-between text-xs">
        <span className="text-apple-gray">{label}</span>
        <span className="font-medium">
          {value}/{total}
        </span>
      </div>
      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white">
        <motion.div className="h-full rounded-full bg-apple-blue" initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.8, ease }} />
      </div>
    </div>
  );
}

function Sidebar({ onNavigate, pillId }: { onNavigate?: () => void; pillId: string }) {
  const p = useProgress();
  const totalLessons = learnTopics.reduce((n, t) => n + lessonCount(t), 0);

  return (
    <div className="flex h-full flex-col px-4 py-5">
      <Link to="/" onClick={onNavigate} className="flex items-center gap-2.5 px-3 pb-6">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-apple-text text-sm font-bold text-white">TJ</span>
        <span className="text-[17px] font-semibold tracking-tight">{site.brand}</span>
      </Link>

      <nav className="flex flex-col gap-1">
        {nav.map((n) => (
          <NavLink key={n.to} to={n.to} end={n.end} onClick={onNavigate} className="relative rounded-xl px-3 py-2.5 text-[15px] font-medium">
            {({ isActive }) => (
              <>
                {isActive && <motion.span layoutId={pillId} className="absolute inset-0 rounded-xl bg-apple-bg" transition={{ type: 'spring', stiffness: 400, damping: 34 }} />}
                <span className={`relative flex items-center gap-3 transition-colors ${isActive ? 'text-apple-blue' : 'text-apple-gray hover:text-apple-text'}`}>
                  <n.icon className="h-[18px] w-[18px]" />
                  {n.label}
                </span>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto space-y-4">
        <div className="rounded-2xl bg-apple-bg p-4">
          <p className="mb-3 text-sm font-semibold">Your progress</p>
          <div className="space-y-3">
            <Bar label="Lessons" value={p.lessons.length} total={totalLessons} />
            <Bar label="Problems" value={p.solved.length} total={problems.length} />
          </div>
        </div>
        <a href={site.youtubeSubscribe} target="_blank" rel="noreferrer" className="btn btn-primary w-full !py-2.5 text-sm">
          <Youtube className="h-4 w-4" /> Subscribe
        </a>
      </div>
    </div>
  );
}

export default function Layout() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const p = useProgress();
  const { scrollYProgress } = useScroll();
  const bar = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });
  const days = streak(p.days);

  useEffect(() => {
    setOpen(false);
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="min-h-screen bg-white">
      <CommandPalette />

      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-apple-line bg-white lg:block">
        <Sidebar pillId="nav-desktop" />
      </aside>

      {/* Mobile drawer */}
      <AnimatePresence>
        {open && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 bg-black/30 backdrop-blur-sm lg:hidden" onClick={() => setOpen(false)} />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.4, ease }}
              className="fixed inset-y-0 left-0 z-50 w-72 bg-white shadow-2xl lg:hidden"
            >
              <button onClick={() => setOpen(false)} className="absolute right-3 top-4 p-2" aria-label="Close menu">
                <X className="h-5 w-5" />
              </button>
              <Sidebar pillId="nav-mobile" onNavigate={() => setOpen(false)} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <div className="lg:pl-64">
        {/* Top bar */}
        <header className="sticky top-0 z-30 border-b border-apple-line bg-white/80 backdrop-blur-xl">
          <motion.div style={{ scaleX: bar }} className="absolute inset-x-0 top-0 h-[2px] origin-left bg-apple-blue" />
          <div className="flex h-16 items-center gap-3 px-4 sm:px-8">
            <button className="rounded-lg p-2 lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu">
              <Menu className="h-5 w-5" />
            </button>
            <button onClick={openSearch} className="flex h-10 flex-1 items-center gap-3 rounded-full bg-apple-bg px-4 text-left text-sm text-apple-gray transition hover:bg-[#ececf0] sm:max-w-md">
              <Search className="h-4 w-4" />
              <span className="flex-1">Search courses, problems, blogs</span>
              <kbd className="hidden rounded-md bg-white px-1.5 py-0.5 text-[11px] sm:block">Ctrl K</kbd>
            </button>
            <div className="ml-auto flex items-center gap-2 rounded-full bg-apple-bg px-3.5 py-2 text-sm font-medium" title="Day streak">
              <Flame className={`h-4 w-4 ${days > 0 ? 'text-[#ff9500]' : 'text-apple-gray'}`} />
              {days} day{days === 1 ? '' : 's'}
            </div>
          </div>
        </header>

        <motion.main key={pathname} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease }} className="mx-auto w-full max-w-6xl px-4 pb-16 sm:px-8">
          <Outlet />
        </motion.main>

        <footer className="border-t border-apple-line px-4 py-6 text-xs text-apple-gray sm:px-8">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
            <p>
              © {new Date().getFullYear()} {site.brand}
            </p>
            <div className="flex gap-5">
              <a href={site.youtubeChannel} target="_blank" rel="noreferrer" className="hover:text-apple-text">
                YouTube
              </a>
              {site.linkedin && (
                <a href={site.linkedin} target="_blank" rel="noreferrer" className="hover:text-apple-text">
                  LinkedIn
                </a>
              )}
              {site.github && (
                <a href={site.github} target="_blank" rel="noreferrer" className="hover:text-apple-text">
                  GitHub
                </a>
              )}
              <a href={`mailto:${site.email}`} className="hover:text-apple-text">
                Contact
              </a>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
