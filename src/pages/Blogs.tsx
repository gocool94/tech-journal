import { Link } from 'react-router-dom';
import { BookOpen, ChevronRight } from 'lucide-react';
import { posts } from '../lib/blogs';
import { useSeo } from '../lib/seo';
import { PageHeader, Reveal } from '../components/motion';

export default function Blogs() {
  useSeo({
    title: 'Engineering Blogs & Guides — Python, SQL, PySpark & Roadmaps',
    description: '15 practical guides, cheat sheets, and interview patterns on Data Engineering, Python, SQL, Airflow, and Cloud.',
    path: '/blogs',
  });
  return (
    <div className="w-full pb-20">
      <PageHeader eyebrow="Blogs" title="Notes worth reading." subtitle="Roadmaps, cheat sheets and interview tips." />
      {posts.length === 0 && <p className="text-center text-apple-gray">No posts yet.</p>}
      <div className="grid gap-5 md:grid-cols-2">
        {posts.map((p, i) => (
          <Reveal key={p.slug} delay={i * 0.05} y={24}>
            <Link
              to={`/blogs/${p.slug}`}
              className="group flex h-full flex-col justify-between rounded-3xl border border-black/[0.06] bg-apple-bg/80 p-7 shadow-sm transition hover:-translate-y-0.5 hover:bg-white hover:shadow-lg sm:p-8"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-apple-gray">
                  <span className="inline-flex items-center gap-1.5 font-medium text-apple-blue">
                    <BookOpen className="h-3.5 w-3.5" /> {p.date} · {p.readingMinutes} min read
                  </span>
                  {p.tags.map((t) => (
                    <span key={t} className="rounded-full bg-white px-3 py-0.5 font-medium text-apple-text shadow-sm">
                      {t}
                    </span>
                  ))}
                </div>
                <h2 className="mt-3 text-2xl font-semibold leading-snug text-apple-text group-hover:text-apple-blue sm:text-3xl">
                  {p.title}
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-apple-gray">{p.excerpt}</p>
              </div>
              <span className="mt-6 inline-flex items-center gap-1 text-sm font-semibold text-apple-blue">
                Read article <ChevronRight className="h-4 w-4 transition group-hover:translate-x-1" />
              </span>
            </Link>
          </Reveal>
        ))}
      </div>
    </div>
  );
}
