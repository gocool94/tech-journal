import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Clock, Search, Sparkles, Tag } from 'lucide-react';
import { posts } from '../lib/blogs';
import { useSeo } from '../lib/seo';
import { Reveal } from '../components/motion';

const tagAccent: Record<string, string> = {
  SQL: 'from-[#0071e3] to-[#2997ff]',
  Python: 'from-[#248a3d] to-[#30d158]',
  'Data Engineering': 'from-[#5e5ce6] to-[#bf5af2]',
  PySpark: 'from-[#ff9500] to-[#ff3b30]',
  Interview: 'from-[#ff2d55] to-[#ff6482]',
  Roadmap: 'from-[#008c7a] to-[#00c7be]',
};

function getGradient(tags: string[]): string {
  for (const t of tags) {
    if (tagAccent[t]) return tagAccent[t];
  }
  return 'from-apple-blue to-[#7b61ff]';
}

export default function Blogs() {
  useSeo({
    title: 'Engineering Journal & Field Guides — Python, SQL, PySpark & System Design',
    description:
      'In-depth technical essays, architecture teardowns, SQL interview patterns, and practical data engineering roadmaps.',
    path: '/blogs',
  });

  const [selectedTag, setSelectedTag] = useState<string>('All');
  const [query, setQuery] = useState('');

  const topTags = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of posts) {
      for (const t of p.tags) {
        counts.set(t, (counts.get(t) ?? 0) + 1);
      }
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([tag]) => tag);
  }, []);

  const filteredPosts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((p) => {
      if (selectedTag !== 'All' && !p.tags.includes(selectedTag)) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.excerpt.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [selectedTag, query]);

  const showFeatured = selectedTag === 'All' && !query.trim() && filteredPosts.length > 0;
  const featured = showFeatured ? filteredPosts[0] : null;
  const gridPosts = showFeatured ? filteredPosts.slice(1) : filteredPosts;

  return (
    <div className="w-full space-y-10 py-8 pb-20">
      {/* Editorial Publication Header */}
      <section className="relative overflow-hidden rounded-[2rem] border border-black/[0.06] bg-[#f8f9fb] p-7 sm:p-11">
        <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-apple-blue/10 blur-3xl" />
        <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-apple-blue shadow-sm">
              <Sparkles className="h-3.5 w-3.5" /> Tech Journal Engineering Publication · {posts.length} Issues
            </span>
            <h1 className="mt-4 text-4xl font-semibold tracking-tight text-apple-text sm:text-5xl">
              Field notes for builders &amp; data engineers.
            </h1>
            <p className="mt-3 text-base leading-relaxed text-apple-gray">
              Architecture deep-dives, production SQL &amp; PySpark patterns, debugging postmortems, and honest interview preparation guides.
            </p>
          </div>

          <div className="relative w-full lg:w-80">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-apple-gray" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search articles, topics, keywords..."
              className="w-full rounded-full border border-black/[0.08] bg-white py-2.5 pl-10 pr-4 text-sm text-apple-text shadow-sm outline-none transition focus:border-apple-blue"
            />
          </div>
        </div>

        {/* Category / Tag Filter Strip */}
        <div className="relative mt-7 flex flex-wrap items-center gap-2 border-t border-black/[0.06] pt-5">
          <span className="mr-1 inline-flex items-center gap-1 text-xs font-semibold text-apple-gray">
            <Tag className="h-3.5 w-3.5" /> Topics:
          </span>
          <button
            type="button"
            onClick={() => setSelectedTag('All')}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
              selectedTag === 'All'
                ? 'bg-apple-text text-white shadow-sm'
                : 'bg-white text-apple-gray hover:text-apple-text'
            }`}
          >
            All Articles ({posts.length})
          </button>
          {topTags.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => setSelectedTag(tag)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                selectedTag === tag
                  ? 'bg-apple-blue text-white shadow-sm'
                  : 'bg-white text-apple-gray hover:text-apple-text'
              }`}
            >
              {tag}
            </button>
          ))}
        </div>
      </section>

      {/* Featured Lead Story */}
      {featured && (
        <Reveal y={20}>
          <Link
            to={`/blogs/${featured.slug}`}
            className="group grid overflow-hidden rounded-[2rem] border border-black/[0.07] bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl lg:grid-cols-12"
          >
            <div
              className={`relative flex flex-col justify-between bg-gradient-to-br ${getGradient(
                featured.tags,
              )} p-8 text-white sm:p-10 lg:col-span-5`}
            >
              <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-white/85">
                <span className="rounded-full bg-white/20 px-3 py-1 backdrop-blur-sm">Featured Essay</span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" /> {featured.readingMinutes} min read
                </span>
              </div>
              <div className="my-8">
                <p className="font-mono text-xs uppercase tracking-widest text-white/70">Tech Journal · Issue</p>
                <p className="mt-2 text-2xl font-semibold leading-snug sm:text-3xl">{featured.title}</p>
              </div>
              <div className="flex items-center gap-3 text-xs text-white/90">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/25 font-bold">
                  GK
                </span>
                <div>
                  <p className="font-semibold">Gokul K</p>
                  <p className="text-white/75">{featured.date}</p>
                </div>
              </div>
            </div>

            <div className="flex flex-col justify-between p-8 sm:p-10 lg:col-span-7">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  {featured.tags.map((t) => (
                    <span
                      key={t}
                      className="rounded-full bg-apple-bg px-3 py-1 text-xs font-semibold text-apple-text"
                    >
                      {t}
                    </span>
                  ))}
                </div>
                <h2 className="mt-4 text-2xl font-semibold leading-snug tracking-tight text-apple-text transition-colors group-hover:text-apple-blue sm:text-3xl">
                  {featured.title}
                </h2>
                <p className="mt-3 text-base leading-relaxed text-apple-gray">{featured.excerpt}</p>
              </div>

              <div className="mt-8 flex items-center justify-between border-t border-black/[0.06] pt-5">
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-apple-gray">
                  <BookOpen className="h-4 w-4 text-apple-blue" /> Full Engineering Breakdown
                </span>
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-apple-blue">
                  Read Essay <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </span>
              </div>
            </div>
          </Link>
        </Reveal>
      )}

      {/* Article Cards Grid */}
      {gridPosts.length === 0 && !featured ? (
        <div className="rounded-3xl border border-dashed border-apple-line bg-white p-14 text-center">
          <p className="text-base font-semibold text-apple-text">No articles match that filter.</p>
          <button
            type="button"
            onClick={() => {
              setSelectedTag('All');
              setQuery('');
            }}
            className="btn btn-primary mt-4 text-xs"
          >
            Show All Articles
          </button>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {gridPosts.map((p, i) => (
            <Reveal key={p.slug} delay={(i % 3) * 0.04} y={18}>
              <Link
                to={`/blogs/${p.slug}`}
                className="group flex h-full flex-col justify-between overflow-hidden rounded-3xl border border-black/[0.07] bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-apple-blue/35 hover:shadow-xl"
              >
                <div>
                  <div className={`h-2 w-full bg-gradient-to-r ${getGradient(p.tags)}`} />
                  <div className="p-6 sm:p-7">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-apple-gray">
                      <span className="rounded-full bg-apple-bg px-2.5 py-0.5 font-semibold text-apple-text">
                        {p.tags[0] || 'Engineering'}
                      </span>
                      <span className="inline-flex items-center gap-1 font-medium">
                        <Clock className="h-3.5 w-3.5 text-apple-blue" /> {p.readingMinutes} min read
                      </span>
                    </div>

                    <h2 className="mt-4 line-clamp-2 text-xl font-semibold leading-snug tracking-tight text-apple-text transition-colors group-hover:text-apple-blue">
                      {p.title}
                    </h2>
                    <p className="mt-2.5 line-clamp-3 min-h-[3.75rem] text-sm leading-relaxed text-apple-gray">
                      {p.excerpt}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-black/[0.05] px-6 py-4 sm:px-7">
                  <div className="flex items-center gap-2 text-xs text-apple-gray">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-apple-bg text-[10px] font-bold text-apple-text">
                      GK
                    </span>
                    <span>{p.date}</span>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-apple-blue">
                    Read <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      )}
    </div>
  );
}
