import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { CornerDownLeft, Search, X } from 'lucide-react';
import { problems } from '../data/problems';
import { posts } from '../lib/blogs';
import { openAuthModal, useAuth } from '../lib/auth';
import { useCourses } from '../lib/videosCsv';
import { recordCourseUsage } from '../lib/courseUsage';
import { CERTIFICATIONS } from '../data/certifications';
import { COMPANY_BLUEPRINTS } from '../data/companyPrep';
import roadmapsData from '../data/roadmaps.json';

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
  { title: 'Home Dashboard', group: 'Page', to: '/' },
  { title: 'Study Calendar & Personalized Productivity Score', group: 'Page', to: '/calendar' },
  { title: '20,000 Unique Mapped Project Ideas', group: 'Page', to: '/projects' },
  { title: 'My Learning Workspace (Resume, AI Mock, Radar & Vault)', group: 'Page', to: '/my-learning' },
  { title: 'ATS PDF Resume Studio', group: 'Page', to: '/my-learning?tab=resume' },
  { title: 'Mistake Ledger & 7-Axis Skill Radar', group: 'Page', to: '/my-learning?tab=mastery' },
  { title: 'Live AI Mock Interviewer & 60s Pitch', group: 'Page', to: '/my-learning?tab=interview' },
  { title: 'Company & Role Interview Prep (Google, Amazon, Meta, Stripe, Uber, AI Labs)', group: 'Page', to: '/interview-prep' },
  { title: 'Courses & 13 Build-Only Project Tracks', group: 'Page', to: '/learn' },
  { title: '5-Language Coding & DuckDB SQL Arena', group: 'Page', to: '/practice' },
  { title: 'Certifications Hub (Snowflake, Databricks, AWS, Microsoft, dbt, Kubernetes)', group: 'Page', to: '/certifications' },
  { title: 'Topic Quizzes', group: 'Page', to: '/quiz' },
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
  const location = useLocation();
  const user = useAuth();
  const { topics: learnTopics } = useCourses();

  const closePalette = useCallback(() => {
    inputRef.current?.blur();
    setOpen(false);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (!user) {
          openAuthModal('signin', '/my-learning');
          return;
        }
        setOpen((o) => !o);
      } else if (e.key === 'Escape') {
        closePalette();
      }
    };
    const onOpen = () => {
      if (!user) {
        openAuthModal('signin', '/my-learning');
        return;
      }
      setOpen(true);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('tj:search', onOpen);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('tj:search', onOpen);
    };
  }, [closePalette, user]);

  // Always close search bar immediately upon any navigation / URL change
  useEffect(() => {
    closePalette();
  }, [location.pathname, location.search, closePalette]);

  useEffect(() => {
    if (open) {
      setQ('');
      setGroupFilter('All');
      setIdx(0);
      const id = window.setTimeout(() => inputRef.current?.focus(), 20);
      return () => window.clearTimeout(id);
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
      ...pages,
    ],
    [learnTopics],
  );

  const results = useMemo(() => {
    if (!open) return [];
    const s = q.trim().toLowerCase();
    return all
      .filter((i) => {
        if (groupFilter !== 'All' && i.group !== groupFilter) return false;
        if (!s) return true;
        return i.title.toLowerCase().includes(s) || i.group.toLowerCase().includes(s);
      })
      .slice(0, 12);
  }, [open, q, all, groupFilter]);

  const go = (item?: Item) => {
    closePalette();
    if (!item) return;
    if (item.to.startsWith('/learn/')) {
      const slug = item.to.split('/')[2];
      if (slug) recordCourseUsage(slug, 1);
    }
    navigate(item.to);
  };

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Site search"
      className="fixed inset-0 z-[100] flex items-start justify-center bg-black/40 px-3 pt-[10vh] backdrop-blur-sm sm:px-4 sm:pt-[12vh]"
      onClick={closePalette}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl overflow-hidden rounded-3xl border border-black/[0.08] bg-white shadow-2xl"
      >
        {/* Custom Search Input Bar with Clear & Explicit Close */}
        <div className="flex items-center gap-2.5 border-b border-black/[0.06] bg-apple-bg/40 px-4 py-3 sm:gap-3 sm:px-5 sm:py-3.5">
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
                e.preventDefault();
                go(results[idx]);
              } else if (e.key === 'Escape') {
                e.preventDefault();
                closePalette();
              }
            }}
            placeholder="Search courses, coding challenges, roadmaps, certifications..."
            className="min-w-0 flex-1 bg-transparent text-base font-medium text-apple-text outline-none placeholder:text-apple-gray"
          />
          {q.length > 0 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setQ('');
                setIdx(0);
                inputRef.current?.focus();
              }}
              className="shrink-0 rounded-full bg-apple-bg px-2.5 py-1 text-[11px] font-semibold text-apple-gray hover:text-apple-text"
            >
              Clear
            </button>
          )}
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              closePalette();
            }}
            aria-label="Close search"
            className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full bg-apple-bg text-apple-text transition hover:bg-[#e5e5ea]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Category Scope Filter Pills */}
        <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto border-b border-black/[0.05] px-4 py-2.5 sm:flex-wrap sm:px-5">
          {GROUP_FILTERS.map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => {
                setGroupFilter(g);
                setIdx(0);
              }}
              className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                groupFilter === g
                  ? 'bg-apple-text text-white'
                  : 'bg-apple-bg/70 text-apple-gray hover:text-apple-text'
              }`}
            >
              {g === 'All' ? 'All Content' : `${g}s`}
            </button>
          ))}
        </div>

        <ul className="max-h-[55vh] overflow-y-auto p-2.5 sm:max-h-80">
          {results.length === 0 && (
            <li className="px-4 py-10 text-center text-sm text-apple-gray">
              No matches found for &ldquo;{q}&rdquo;. Try another keyword or filter.
            </li>
          )}
          {results.map((r, i) => (
            <li key={`${i}-${r.to}-${r.group}`}>
              <button
                type="button"
                onMouseEnter={() => setIdx(i)}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  go(r);
                }}
                className={`flex w-full items-center justify-between gap-3 rounded-2xl px-4 py-2.5 text-left transition-colors ${
                  i === idx ? 'bg-apple-bg' : 'hover:bg-apple-bg/50'
                }`}
              >
                <span className="min-w-0 truncate text-sm font-medium text-apple-text">{r.title}</span>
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
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              closePalette();
            }}
            className="cursor-pointer font-semibold text-apple-text hover:text-apple-blue"
          >
            Close (Esc)
          </button>
        </div>
      </div>
    </div>
  );
}
