import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Circle, Code2, ExternalLink, Play } from 'lucide-react';
import { learnTopics } from '../data/learning';
import { site } from '../data/site';
import { lessonKey, progress, useProgress } from '../lib/progress';
import { ease } from '../components/motion';

const levelStyle = {
  Beginner: 'bg-[#e8f5e9] text-[#248a3d]',
  Intermediate: 'bg-[#e8f1fd] text-apple-blue',
  Advanced: 'bg-[#fff3e0] text-[#c93400]',
} as const;

const embed = (src: string) => (
  <iframe
    className="aspect-video w-full rounded-2xl bg-black shadow-sm"
    src={src}
    title="YouTube video player"
    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
    allowFullScreen
  />
);

export default function Learn() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const p = useProgress();
  const topicIndex = Math.max(0, learnTopics.findIndex((t) => t.slug === slug));
  const topic = learnTopics[topicIndex] ?? learnTopics[0];
  const videos = topic.videos ?? [];
  const [videoId, setVideoId] = useState<string | null>(null);

  useEffect(() => {
    const first = videos[0]?.id ?? null;
    setVideoId(first);
    progress.setLast(topic.slug, first ?? undefined);
  }, [topic.slug]); // eslint-disable-line react-hooks/exhaustive-deps

  const searchUrl = `${site.youtubeChannel}/search?query=${encodeURIComponent(topic.title)}`;
  const hasContent = Boolean(topic.playlistId) || videos.length > 0;
  const playlistDone = p.lessons.includes(lessonKey(topic.slug));

  return (
    <div className="py-8 sm:py-10">
      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-wider text-apple-blue">Learning Tracks</p>
        <h1 className="mt-1 text-3xl font-semibold sm:text-4xl">Structured Courses & Playlists</h1>
        <p className="mt-1 text-sm text-apple-gray">
          Follow the modules in order or jump to any technology. Mark lessons complete as you study.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[270px_1fr]">
        {/* Left curriculum rail */}
        <aside className="card h-fit p-3">
          <p className="px-3 py-2 text-xs font-semibold uppercase tracking-wider text-apple-gray">
            Curriculum ({learnTopics.length})
          </p>
          <div className="space-y-1">
            {learnTopics.map((t, i) => {
              const active = t.slug === topic.slug;
              const isDone = p.lessons.some((k) => k.startsWith(`${t.slug}:`));
              return (
                <button
                  key={t.slug}
                  onClick={() => navigate(`/learn/${t.slug}`)}
                  className="relative flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left text-sm"
                >
                  {active && (
                    <motion.span
                      layoutId="course-rail-pill"
                      className="absolute inset-0 rounded-2xl bg-white shadow-sm"
                      transition={{ type: 'spring', stiffness: 400, damping: 34 }}
                    />
                  )}
                  <span className="relative flex flex-1 items-center gap-3">
                    {isDone ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[#248a3d]" />
                    ) : (
                      <span
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                          active ? 'bg-apple-blue text-white' : 'bg-white text-apple-gray'
                        }`}
                      >
                        {i + 1}
                      </span>
                    )}
                    <span className={`flex-1 font-medium ${active ? 'text-apple-text' : 'text-apple-gray'}`}>
                      {t.title}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Main Topic Workspace */}
        <AnimatePresence mode="wait">
          <motion.div
            key={topic.slug}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.35, ease }}
            className="space-y-6"
          >
            {/* Topic header card */}
            <div className="rounded-3xl border border-apple-line/70 bg-white p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="rounded-full bg-apple-bg px-3 py-1 text-xs font-semibold">
                    Module {topicIndex + 1} of {learnTopics.length}
                  </span>
                  <span className={`rounded-full px-3 py-1 text-xs font-semibold ${levelStyle[topic.level]}`}>
                    {topic.level}
                  </span>
                </div>
                <button
                  onClick={() => progress.toggleLesson(lessonKey(topic.slug, videoId ?? undefined))}
                  className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                    playlistDone
                      ? 'bg-[#e8f5e9] text-[#248a3d]'
                      : 'bg-apple-bg text-apple-text hover:bg-[#ececf0]'
                  }`}
                >
                  {playlistDone ? <CheckCircle2 className="h-4 w-4" /> : <Circle className="h-4 w-4" />}
                  {playlistDone ? 'Completed' : 'Mark module complete'}
                </button>
              </div>

              <h2 className="mt-4 text-3xl font-semibold sm:text-4xl">{topic.title}</h2>
              <p className="mt-2 max-w-2xl text-base text-apple-gray">{topic.blurb}</p>

              {/* Learning outcomes */}
              <div className="mt-6 rounded-2xl bg-apple-bg p-4 sm:p-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-apple-gray">What you will learn</p>
                <ul className="mt-3 grid gap-2.5 sm:grid-cols-3">
                  {topic.outcomes.map((o) => (
                    <li key={o} className="flex items-start gap-2 text-xs sm:text-sm">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-apple-blue" />
                      <span>{o}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Videos / Playlist Player */}
            {videos.length > 0 && (
              <div className="grid gap-5 xl:grid-cols-3">
                <div className="xl:col-span-2">
                  {videoId && embed(`https://www.youtube-nocookie.com/embed/${videoId}?rel=0`)}
                </div>
                <div className="card p-4">
                  <p className="mb-3 px-2 text-xs font-semibold uppercase tracking-wider text-apple-gray">
                    Lessons ({videos.length})
                  </p>
                  <ul className="max-h-[380px] space-y-1.5 overflow-y-auto pr-1">
                    {videos.map((v, i) => {
                      const k = lessonKey(topic.slug, v.id);
                      const done = p.lessons.includes(k);
                      const active = v.id === videoId;
                      return (
                        <li key={v.id} className="flex items-center gap-2">
                          <button
                            onClick={() => progress.toggleLesson(k)}
                            title={done ? 'Mark incomplete' : 'Mark complete'}
                            className="p-1 text-apple-gray hover:text-[#248a3d]"
                          >
                            {done ? <CheckCircle2 className="h-4 w-4 text-[#248a3d]" /> : <Circle className="h-4 w-4" />}
                          </button>
                          <button
                            onClick={() => {
                              setVideoId(v.id);
                              progress.setLast(topic.slug, v.id);
                            }}
                            className={`flex flex-1 items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm transition ${
                              active ? 'bg-apple-text text-white' : 'bg-white hover:bg-[#ececf0]'
                            }`}
                          >
                            <Play className="h-3.5 w-3.5 shrink-0" />
                            <span className="flex-1 font-medium">
                              {i + 1}. {v.title}
                            </span>
                            {v.duration && <span className="text-xs opacity-60">{v.duration}</span>}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>
            )}

            {topic.playlistId && (
              <div className="card p-5 sm:p-6">
                {videos.length > 0 && <h3 className="mb-4 text-lg font-semibold">Full YouTube Playlist</h3>}
                {embed(`https://www.youtube-nocookie.com/embed/videoseries?list=${topic.playlistId}`)}
              </div>
            )}

            {!hasContent && (
              <div className="card p-8 sm:p-10">
                <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-apple-blue">YouTube Lessons</span>
                    <h3 className="mt-1 text-2xl font-semibold">Watch {topic.title} lessons on YouTube</h3>
                    <p className="mt-1 max-w-xl text-sm text-apple-gray">
                      Open the matching videos on the Tech Journal YouTube channel, or embed a playlist ID in{' '}
                      <code>src/data/learning.ts</code> to play them directly inside this workspace.
                    </p>
                  </div>
                  <a href={searchUrl} target="_blank" rel="noreferrer" className="btn btn-primary shrink-0">
                    Watch “{topic.title}” <ExternalLink className="h-4 w-4" />
                  </a>
                </div>
              </div>
            )}

            {/* Next step bar */}
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-apple-bg px-6 py-4">
              <Link to="/practice" className="inline-flex items-center gap-2 text-sm font-medium text-apple-blue hover:underline">
                <Code2 className="h-4 w-4" /> Practice coding problems
              </Link>
              {topicIndex < learnTopics.length - 1 && (
                <button
                  onClick={() => navigate(`/learn/${learnTopics[topicIndex + 1].slug}`)}
                  className="text-sm font-semibold text-apple-text hover:text-apple-blue"
                >
                  Next module: {learnTopics[topicIndex + 1].title} →
                </button>
              )}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
