import { Link, useParams } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import { ChevronLeft } from 'lucide-react';
import { posts } from '../lib/blogs';
import AdSlot from '../components/AdSlot';
import { useSeo } from '../lib/seo';
import { Reveal } from '../components/motion';

export default function BlogPostPage() {
  const { slug } = useParams();
  const post = posts.find((p) => p.slug === slug);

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

  if (!post) {
    return (
      <div className="mx-auto max-w-xl px-6 py-32 text-center">
        <h1 className="text-4xl font-semibold">Post not found.</h1>
        <Link to="/blogs" className="btn btn-primary mt-8">
          All posts
        </Link>
      </div>
    );
  }

  return (
    <article className="w-full pb-20 pt-10">
      <Link to="/blogs" className="link">
        <ChevronLeft className="h-4 w-4" /> All posts
      </Link>
      <h1 className="mt-6 text-4xl font-semibold leading-tight sm:text-6xl">{post.title}</h1>
      <p className="mt-4 text-apple-gray">
        {post.date} · {post.readingMinutes} min read
        {post.tags.length > 0 && ' · ' + post.tags.join(', ')}
      </p>
      <Reveal delay={0.1} className="prose prose-lg mt-10 max-w-none prose-headings:tracking-tight prose-a:text-apple-link prose-code:before:content-none prose-code:after:content-none prose-code:rounded prose-code:bg-apple-bg prose-code:px-1.5 prose-code:py-0.5 prose-pre:bg-apple-bg prose-pre:text-apple-text prose-blockquote:border-apple-blue">
        <ReactMarkdown>{post.body}</ReactMarkdown>
      </Reveal>
      <AdSlot className="mt-12" />
    </article>
  );
}
