import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { CornerDownLeft, Search } from 'lucide-react';
import { problems } from '../data/problems';
import { posts } from '../lib/blogs';
import { useAuth } from '../lib/auth';
import { useCourses } from '../lib/videosCsv';
import { CERTIFICATIONS } from '../data/certifications';
import roadmapsData from '../data/roadmaps.json';
import { ease } from './motion';

interface Item {
  title: string;
  group: string;
  to: string;
}

const pages: Item[] = [
  { title: 'Dashboard', group: 'Page', to: '/' },
  { title: 'My Learning & Watch History', group: 'Page', to: '/my-learning' },
  { title: 'Learn', group: 'Page', to: '/learn' },
  { title: 'Practice', group: 'Page', to: '/practice' },
  { title: 'Certifications Hub (Snowflake, Databricks, AWS, Microsoft, dbt, Kubernetes)', group: 'Page', to: '/certifications' },
  { title: 'Blogs', group: 'Page', to: '/blogs' },
  { title: 'Trainings', group: 'Page', to: '/trainings' },
  { title: 'About', group: 'Page', to: '/about' },
];

export const openSearch = () => window.dispatchEvent(new Event('tj:search'));

export default function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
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
      setIdx(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [open]);

  const all = useMemo<Item[]>(
    () => [
      ...CERTIFICATIONS.map((c) => ({
        title: `${c.company}: ${c.title} (${c.examCode})`,
        group: 'Certification',
        to: `/certifications/${c.slug}`,
      })),
      ...roadmapsData.map((r) => ({
        title: `${r.title} Roadmap (${r.category})`,
        group: 'Roadmap',
        to: `/roadmap/${r.id}`,
      })),
      ...learnTopics.map((t) => ({ title: t.title, group: 'Course', to: `/learn/${t.slug}` })),
      ...learnTopics.flatMap((t) =>
        t.lessons.map((l) => ({
          title: `${t.title} · Lesson ${l.number}: ${l.title}`,
          group: 'Lesson',
          to: `/learn/${t.slug}/${l.id}`,
        })),
      ),
      ...problems.map((p) => ({ title: `#${p.number} ${p.title} (${p.category})`, group: 'Problem', to: `/practice/${p.id}` })),
      ...posts.map((p) => ({ title: p.title, group: 'Blog', to: `/blogs/${p.slug}` })),
      ...pages.filter((p) => (user ? true : p.to !== '/my-learning')),
    ],
    [learnTopics, user],
  );

  const results = useMemo(() => {
    const s = q.trim().toLowerCase();
    return (s ? all.filter((i) => i.title.toLowerCase().includes(s) || i.group.toLowerCase().includes(s)) : all).slice(0, 10);
  }, [q, all]);

  const go = (item?: Item) => {
    if (!item) return;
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
          className="fixed inset-0 z-[100] flex items-start justify-center bg-black/30 px-4 pt-[15vh] backdrop-blur-sm"
          onClick={() => setOpen(false)}
        >
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.25, ease }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl overflow-hidden rounded-3xl bg-white shadow-2xl"
          >
            <div className="flex items-center gap-3 border-b border-apple-line px-5 py-4">
              <Search className="h-5 w-5 text-apple-gray" />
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
                    setIdx((i) => Math.min(i + 1, results.length - 1));
                  } else if (e.key === 'ArrowUp') {
                    e.preventDefault();
                    setIdx((i) => Math.max(i - 1, 0));
                  } else if (e.key === 'Enter') go(results[idx]);
                }}
                placeholder="Search courses, problems, blogs..."
                className="flex-1 bg-transparent text-lg outline-none placeholder:text-apple-gray"
              />
              <kbd className="rounded-md bg-apple-bg px-2 py-1 text-xs text-apple-gray">Esc</kbd>
            </div>
            <ul className="max-h-80 overflow-y-auto p-2">
              {results.length === 0 && <li className="px-4 py-8 text-center text-apple-gray">No results found.</li>}
              {results.map((r, i) => (
                <li key={r.to + r.group}>
                  <button
                    onMouseEnter={() => setIdx(i)}
                    onClick={() => go(r)}
                    className={`flex w-full items-center justify-between rounded-2xl px-4 py-3 text-left transition-colors ${i === idx ? 'bg-apple-bg' : ''}`}
                  >
                    <span className="font-medium">{r.title}</span>
                    <span className="flex items-center gap-2 text-xs text-apple-gray">
                      {r.group}
                      {i === idx && <CornerDownLeft className="h-3.5 w-3.5" />}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
