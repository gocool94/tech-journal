import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { posts } from '../lib/blogs';
import { PageHeader, Reveal } from '../components/motion';

export default function Blogs() {
  return (
    <div>
      <PageHeader eyebrow="Blogs" title="Notes worth reading." subtitle="Roadmaps, cheat sheets and interview tips." />
      <div className="mx-auto max-w-4xl px-6 pb-28">
        {posts.length === 0 && <p className="text-center text-apple-gray">No posts yet.</p>}
        <div className="divide-y divide-apple-line border-y border-apple-line">
          {posts.map((p, i) => (
            <Reveal key={p.slug} delay={i * 0.05} y={24}>
              <Link to={`/blogs/${p.slug}`} className="group flex items-center justify-between gap-6 py-8 transition-all hover:px-3">
                <div>
                  <div className="flex flex-wrap items-center gap-3 text-sm text-apple-gray">
                    <span>{p.date}</span>
                    {p.tags.map((t) => (
                      <span key={t} className="rounded-full bg-apple-bg px-3 py-0.5 text-xs">
                        {t}
                      </span>
                    ))}
                  </div>
                  <h2 className="mt-2 text-2xl font-semibold sm:text-3xl">{p.title}</h2>
                  <p className="mt-2 text-apple-gray">{p.excerpt}</p>
                </div>
                <ChevronRight className="h-6 w-6 shrink-0 text-apple-gray transition group-hover:translate-x-1 group-hover:text-apple-text" />
              </Link>
            </Reveal>
          ))}
        </div>
        <p className="mt-10 text-center text-xs text-apple-gray">
          Site owner: add a <code>.md</code> file to <code>src/content/blogs</code> to publish a post.
        </p>
      </div>
    </div>
  );
}
