import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { CornerDownLeft, Search, X } from 'lucide-react';
import { problems } from '../data/problems';
import { posts } from '../lib/blogs';
import { useAuth } from '../lib/auth';
import { useCourses } from '../lib/videosCsv';
import { recordCourseUsage } from '../lib/courseUsage';
import { CERTIFICATIONS } from '../data/certifications';
import { COMPANY_BLUEPRINTS } from '../data/companyPrep';
import roadmapsData from '../data/roadmaps.json';
import { ease } from './motion';

interface Item {
  title: string;
  group: 'Company Prep' | 'Certification' | 'Course' | 'Lesson' | 'Problem' | 'Roadmap' | 'Blog' | 'Page';
  to: string;
}

const GROUP_FILTERS = ['All', 'Company Prep', 'Certification', 'Course', 'Lesson', 'Problem', 'Roadmap', 'Blog'] as const;
type GroupFilter = (typeof GROUP_FILTERS)[number];

const GROUP_BADGE: Record<Item['group'], string> = {
  'Company Prep': 'bg-[#fef3c7] text-[#b45309]',
  Certification: 'bg-[#e1f4fd] text-[#0074a6]',
  Course: 'bg-[#e8f5e9] text-[#248a3d]',
  Lesson: 'bg-[#f0f7ff] text-apple-blue',
  Problem: 'bg-[#fff3e0] text-[#b86e00]',
  Roadmap: 'bg-[#f3e8ff] text-[#7b61ff]',
  Blog: 'bg-apple-bg text-apple-text',
  Page: 'bg-apple-bg text-apple-gray',
};

const pages: Item[] = [
  { title: 'Dashboard', group: 'Page', to: '/' },
  { title: 'Company & Role Interview Prep (Google, Amazon, Meta, Stripe, Uber, AI Labs)', group: 'Page', to: '/interview-prep' },
  { title: 'My Learning & Watch History', group: 'Page', to: '/my-learning' },
  { title: 'Courses', group: 'Page', to: '/learn' },
  { title: 'Practice Coding Arena', group: 'Page', to: '/practice' },
  { title: 'Certifications Hub (Snowflake, Databricks, AWS, Microsoft, dbt, Kubernetes)', group: 'Page', to: '/certifications' },
  { title: 'Blogs', group: 'Page', to: '/blogs' },
  { title: 'Trainings', group: 'Page', to: '/trainings' },
];

export const openSearch = () => window.dispatchEvent(new Event('tj:search'));

export default function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [groupFilter, setGroupFilter] = useState<GroupFilter>('All');
  const [idx, setIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const user = useAuth();
  const { topics: learnTopics } = useCourses();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((o) => !o);
      }
      if (e.key === 'Escape') setOpen(false);
    };
    const onOpen = () => setOpen(true);
    window.addEventListener('keydown', onKey);
    window.addEventListener('tj:search', onOpen);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('tj:search', onOpen);
    };
  }, []);

  useEffect(() => {
    if (open) {
      setQ('');
      setGroupFilter('All');
      setIdx(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [open]);

  const all = useMemo<Item[]>(
    () => [
      ...COMPANY_BLUEPRINTS.flatMap((c) => [
        {
          title: `${c.name} Interview Roadmap (${c.shortTag})`,
          group: 'Company Prep' as const,
          to: `/interview-prep/${c.id}`,
        },
        ...c.roles.map((r) => ({
          title: `${c.name} · ${r.roleTitle} (DSA + HLD + LLD + Problems)`,
          group: 'Company Prep' as const,
          to: `/interview-prep/${c.id}?role=${r.roleKey}`,
        })),
      ]),
      ...CERTIFICATIONS.map((c) => ({
        title: `${c.company}: ${c.title} (${c.examCode})`,
        group: 'Certification' as const,
        to: `/certifications/${c.slug}`,
      })),
      ...roadmapsData.map((r) => ({
        title: `${r.title} Roadmap (${r.category})`,
        group: 'Roadmap' as const,
        to: `/roadmap/${r.id}`,
      })),
      ...learnTopics.map((t) => ({ title: t.title, group: 'Course' as const, to: `/learn/${t.slug}` })),
      ...learnTopics.flatMap((t) =>
        t.lessons.map((l) => ({
          title: `${t.title} · Lesson ${l.number}: ${l.title}`,
          group: 'Lesson' as const,
          to: `/learn/${t.slug}/${l.id}`,
        })),
      ),
      ...problems.map((p) => ({
        title: `#${p.number} ${p.title} (${p.category})`,
        group: 'Problem' as const,
        to: `/practice/${p.id}`,
      })),
      ...posts.map((p) => ({ title: p.title, group: 'Blog' as const, to: `/blogs/${p.slug}` })),
      ...pages.filter((p) => (user ? true : p.to !== '/my-learning')),
    ],
    [learnTopics, user],
  );

  const results = useMemo(() => {
    const s = q.trim().toLowerCase();
    return all
      .filter((i) => {
        if (groupFilter !== 'All' && i.group !== groupFilter) return false;
        if (!s) return true;
        return i.title.toLowerCase().includes(s) || i.group.toLowerCase().includes(s);
      })
      .slice(0, 12);
  }, [q, all, groupFilter]);

  const go = (item?: Item) => {
    if (!item) return;
    if (item.to.startsWith('/learn/')) {
      const slug = item.to.split('/')[2];
      if (slug) recordCourseUsage(slug, 1);
    }
    navigate(item.to);
    setOpen(false);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-start justify-center bg-black/40 px-4 pt-[12vh] backdrop-blur-sm"
          onClick={() => setOpen(false)}
        >
          <motion.div
            initial={{ opacity: 0, y: -18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.22, ease }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl overflow-hidden rounded-3xl border border-black/[0.08] bg-white shadow-2xl"
          >
            {/* Custom Search Input Bar with Clear & Explicit Close */}
            <div className="flex items-center gap-3 border-b border-black/[0.06] bg-apple-bg/40 px-5 py-3.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-apple-blue/10 text-apple-blue">
                <Search className="h-4 w-4" />
              </div>
              <input
                ref={inputRef}
                value={q}
                onChange={(e) => {
                  setQ(e.target.value);
                  setIdx(0);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowDown') {
                    e.preventDefault();
                    setIdx((i) => Math.min(i + 1, Math.max(0, results.length - 1)));
                  } else if (e.key === 'ArrowUp') {
                    e.preventDefault();
                    setIdx((i) => Math.max(i - 1, 0));
                  } else if (e.key === 'Enter') {
                    go(results[idx]);
                  }
                }}
                placeholder="Search courses, coding challenges, roadmaps, certifications..."
                className="flex-1 bg-transparent text-base font-medium text-apple-text outline-none placeholder:text-apple-gray"
              />
              {q.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setQ('');
                    setIdx(0);
                    inputRef.current?.focus();
                  }}
                  className="rounded-full bg-apple-bg px-2.5 py-1 text-[11px] font-semibold text-apple-gray hover:text-apple-text"
                >
                  Clear
                </button>
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close search"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-apple-bg text-apple-text transition hover:bg-[#e5e5ea]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Category Scope Filter Pills */}
            <div className="flex flex-wrap items-center gap-1.5 border-b border-black/[0.05] px-5 py-2.5">
              {GROUP_FILTERS.map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => {
                    setGroupFilter(g);
                    setIdx(0);
                  }}
                  className={`rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                    groupFilter === g
                      ? 'bg-apple-text text-white'
                      : 'bg-apple-bg/70 text-apple-gray hover:text-apple-text'
                  }`}
                >
                  {g === 'All' ? 'All Content' : `${g}s`}
                </button>
              ))}
            </div>

            <ul className="max-h-80 overflow-y-auto p-2.5">
              {results.length === 0 && (
                <li className="px-4 py-10 text-center text-sm text-apple-gray">
                  No matches found for &ldquo;{q}&rdquo;. Try another keyword or filter.
                </li>
              )}
              {results.map((r, i) => (
                <li key={r.to + r.group}>
                  <button
                    type="button"
                    onMouseEnter={() => setIdx(i)}
                    onClick={() => go(r)}
                    className={`flex w-full items-center justify-between gap-3 rounded-2xl px-4 py-2.5 text-left transition-colors ${
                      i === idx ? 'bg-apple-bg' : 'hover:bg-apple-bg/50'
                    }`}
                  >
                    <span className="truncate text-sm font-medium text-apple-text">{r.title}</span>
                    <span className="flex shrink-0 items-center gap-2">
                      <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${GROUP_BADGE[r.group]}`}>
                        {r.group}
                      </span>
                      {i === idx && <CornerDownLeft className="h-3.5 w-3.5 text-apple-blue" />}
                    </span>
                  </button>
                </li>
              ))}
            </ul>

            <div className="flex items-center justify-between border-t border-black/[0.05] bg-apple-bg/40 px-5 py-2.5 text-[11px] text-apple-gray">
              <span>Navigate with ↑↓ · Open with Enter</span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="font-semibold text-apple-text hover:text-apple-blue"
              >
                Close (Esc)
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
