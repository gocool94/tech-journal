import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import { motion, useScroll, useSpring } from 'framer-motion';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Check,
  ChevronLeft,
  Clock,
  GraduationCap,
  List,
  Share2,
} from 'lucide-react';
import { posts } from '../lib/blogs';
import AdSlot from '../components/AdSlot';
import { useSeo } from '../lib/seo';
import { Reveal } from '../components/motion';

function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');
}

function extractText(node: React.ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(extractText).join('');
  if (node && typeof node === 'object' && 'props' in node) {
    return extractText((node as { props?: { children?: React.ReactNode } }).props?.children);
  }
  return '';
}

export default function BlogPostPage() {
  const { slug } = useParams();
  const post = posts.find((p) => p.slug === slug);
  const [copied, setCopied] = useState(false);

  const { scrollYProgress } = useScroll();
  const readBar = useSpring(scrollYProgress, { stiffness: 140, damping: 24 });

  useSeo({
    title: post ? post.title : 'Article Not Found',
    description: post ? post.excerpt : 'Technical guides on Data Engineering, Python, and SQL.',
    path: post ? `/blogs/${post.slug}` : '/blogs',
    type: 'article',
    jsonLd: post
      ? {
          '@type': 'Article',
          headline: post.title,
          datePublished: post.date,
          author: { '@type': 'Person', name: 'Gokul K' },
          description: post.excerpt,
        }
      : undefined,
  });

  const headings = useMemo(() => {
    if (!post) return [];
    const lines = post.body.split('\n');
    const items: Array<{ level: 2 | 3; text: string; id: string }> = [];
    for (const line of lines) {
      const m2 = line.match(/^##\s+(.+)/);
      const m3 = line.match(/^###\s+(.+)/);
      if (m2) {
        const text = m2[1].replace(/[`*_]/g, '').trim();
        items.push({ level: 2, text, id: slugifyHeading(text) });
      } else if (m3) {
        const text = m3[1].replace(/[`*_]/g, '').trim();
        items.push({ level: 3, text, id: slugifyHeading(text) });
      }
    }
    return items;
  }, [post]);

  const relatedPosts = useMemo(() => {
    if (!post) return [];
    return posts
      .filter((p) => p.slug !== post.slug)
      .sort((a, b) => {
        const overlapA = a.tags.filter((t) => post.tags.includes(t)).length;
        const overlapB = b.tags.filter((t) => post.tags.includes(t)).length;
        return overlapB - overlapA;
      })
      .slice(0, 3);
  }, [post]);

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked
    }
  };

  if (!post) {
    return (
      <div className="mx-auto max-w-xl px-6 py-32 text-center">
        <h1 className="text-4xl font-semibold">Post not found.</h1>
        <Link to="/blogs" className="btn btn-primary mt-8">
          Back to All Blogs
        </Link>
      </div>
    );
  }

  return (
    <div className="w-full pb-20 pt-6">
      {/* Live Reading Progress Bar */}
      <motion.div
        style={{ scaleX: readBar }}
        className="fixed inset-x-0 top-16 z-40 h-[3px] origin-left bg-gradient-to-r from-apple-blue via-[#7b61ff] to-[#30d158]"
      />

      {/* Editorial Article Header Banner */}
      <header className="relative overflow-hidden rounded-[2rem] border border-black/[0.06] bg-[#f8f9fb] p-7 sm:p-12">
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-apple-blue/10 blur-3xl" />

        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <Link
            to="/blogs"
            className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-apple-text shadow-sm transition hover:text-apple-blue"
          >
            <ChevronLeft className="h-3.5 w-3.5" /> All Engineering Articles
          </Link>

          <button
            type="button"
            onClick={() => void handleShare()}
            className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-apple-text shadow-sm transition hover:bg-apple-bg"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#248a3d]" /> Link Copied
              </>
            ) : (
              <>
                <Share2 className="h-3.5 w-3.5 text-apple-blue" /> Share Article
              </>
            )}
          </button>
        </div>

        <div className="relative mt-6 flex flex-wrap items-center gap-2">
          {post.tags.map((t) => (
            <span
              key={t}
              className="rounded-full bg-[#e8f1fd] px-3 py-1 text-xs font-semibold text-apple-blue"
            >
              {t}
            </span>
          ))}
        </div>

        <h1 className="relative mt-4 max-w-4xl text-3xl font-semibold leading-[1.12] tracking-tight text-apple-text sm:text-5xl">
          {post.title}
        </h1>

        {post.excerpt && (
          <p className="relative mt-4 max-w-3xl text-base leading-relaxed text-apple-gray sm:text-lg">
            {post.excerpt}
          </p>
        )}

        {/* Author Byline Card */}
        <div className="relative mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-black/[0.06] pt-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-apple-blue to-[#7b61ff] text-sm font-bold text-white shadow-sm">
              GK
            </div>
            <div>
              <p className="text-sm font-semibold text-apple-text">Gokul K</p>
              <p className="text-xs text-apple-gray">Founder, Tech Journal · Data &amp; AI Architect</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-apple-gray">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-apple-blue" /> {post.date}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-apple-text shadow-sm">
              <Clock className="h-3.5 w-3.5 text-apple-blue" /> {post.readingMinutes} min read
            </span>
          </div>
        </div>
      </header>

      {/* Main 2-Column Reading Layout + Sticky TOC */}
      <div className="mt-8 grid gap-8 lg:mt-10 lg:grid-cols-12 lg:gap-10">
        <Reveal delay={0.05} className="min-w-0 lg:col-span-8">
          <article className="rounded-3xl border border-black/[0.06] bg-white p-5 shadow-sm sm:rounded-[2rem] sm:p-11">
            <div className="prose prose-base max-w-none sm:prose-lg prose-headings:scroll-mt-24 prose-headings:font-semibold prose-headings:tracking-tight prose-headings:text-apple-text prose-p:leading-relaxed prose-p:text-[#2c2c2e] prose-a:font-medium prose-a:text-apple-blue prose-a:no-underline hover:prose-a:underline prose-strong:text-apple-text prose-code:break-words prose-code:rounded-md prose-code:bg-apple-bg prose-code:px-1.5 prose-code:py-0.5 prose-code:font-mono prose-code:text-[13px] sm:prose-code:text-[14px] prose-code:text-[#0066cc] prose-code:before:content-none prose-code:after:content-none prose-pre:overflow-x-auto prose-pre:rounded-2xl prose-pre:border prose-pre:border-black/[0.08] prose-pre:bg-[#16181d] prose-pre:text-[#f5f5f7] prose-blockquote:rounded-r-2xl prose-blockquote:border-l-4 prose-blockquote:border-apple-blue prose-blockquote:bg-[#f5f9ff] prose-blockquote:px-4 prose-blockquote:py-3 prose-blockquote:not-italic prose-li:text-[#2c2c2e] sm:prose-blockquote:px-5">
              <ReactMarkdown
                components={{
                  h2: ({ children, ...props }) => {
                    const id = slugifyHeading(extractText(children));
                    return (
                      <h2 id={id} {...props}>
                        {children}
                      </h2>
                    );
                  },
                  h3: ({ children, ...props }) => {
                    const id = slugifyHeading(extractText(children));
                    return (
                      <h3 id={id} {...props}>
                        {children}
                      </h3>
                    );
                  },
                }}
              >
                {post.body}
              </ReactMarkdown>
            </div>
          </article>
        </Reveal>

        {/* Sticky Sidebar: TOC + Track CTA */}
        <aside className="min-w-0 space-y-6 lg:col-span-4">
          <div className="sticky top-24 space-y-6">
            {headings.length > 0 && (
              <div className="rounded-3xl border border-black/[0.06] bg-white p-6 shadow-sm">
                <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-apple-blue">
                  <List className="h-4 w-4" /> On This Page
                </p>
                <nav className="mt-4 space-y-2 border-l border-apple-line pl-3.5">
                  {headings.map((h) => (
                    <a
                      key={h.id}
                      href={`#${h.id}`}
                      className={`block text-xs leading-snug transition hover:text-apple-blue ${
                        h.level === 3 ? 'pl-3 text-apple-gray' : 'font-semibold text-apple-text'
                      }`}
                    >
                      {h.text}
                    </a>
                  ))}
                </nav>
              </div>
            )}

            <div className="rounded-3xl bg-[#141417] p-6 text-white shadow-lg">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold text-[#2997ff]">
                <GraduationCap className="h-3.5 w-3.5" /> Interactive Next Step
              </span>
              <h3 className="mt-3 text-lg font-semibold">Practice what you just read</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-white/70">
                Follow structured Basic-to-Advanced courses, test yourself with proctored certification quizzes, or solve Python &amp; DuckDB SQL problems.
              </p>
              <div className="mt-5 flex flex-col gap-2">
                <Link
                  to="/learn"
                  className="inline-flex items-center justify-between rounded-2xl bg-apple-blue px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-apple-bluehover"
                >
                  <span>Explore 33 Course Tracks</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  to="/quiz"
                  className="inline-flex items-center justify-between rounded-2xl bg-white/10 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-white/20"
                >
                  <span>Take a Proctored Topic Exam</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* Continue Reading Section */}
      {relatedPosts.length > 0 && (
        <section className="mt-14 border-t border-black/[0.06] pt-10">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-2xl font-semibold text-apple-text">Continue Reading</h2>
            <Link to="/blogs" className="text-xs font-semibold text-apple-blue hover:underline">
              Browse all {posts.length} articles →
            </Link>
          </div>
          <div className="mt-5 grid gap-5 md:grid-cols-3">
            {relatedPosts.map((rp) => (
              <Link
                key={rp.slug}
                to={`/blogs/${rp.slug}`}
                className="group flex flex-col justify-between rounded-3xl border border-black/[0.06] bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-apple-blue/35 hover:shadow-md"
              >
                <div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-apple-blue">
                    <BookOpen className="h-3.5 w-3.5" /> {rp.tags[0] || 'Guide'} · {rp.readingMinutes} min
                  </span>
                  <h3 className="mt-2.5 line-clamp-2 text-lg font-semibold text-apple-text group-hover:text-apple-blue">
                    {rp.title}
                  </h3>
                  <p className="mt-2 line-clamp-2 text-xs text-apple-gray">{rp.excerpt}</p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-apple-blue">
                  Read article <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <AdSlot className="mt-12" />
    </div>
  );
}
