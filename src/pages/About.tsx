import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';
import { ChevronRight } from 'lucide-react';
import { site } from '../data/site';
import { teaching } from '../data/resume';
import { Reveal, ScrollWords, Words, ease } from '../components/motion';

export default function About() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], [60, -60]);
  const initials = site.name
    .split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('');

  return (
    <div>
      <section className="mx-auto max-w-5xl px-6 pb-16 pt-20 text-center sm:pt-28">
        <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease }} className="text-lg font-semibold text-apple-blue">
          About
        </motion.p>
        <h1 className="mt-2 text-6xl font-semibold leading-[1.02] sm:text-8xl">
          <Words text={site.name} wordClassName="gradient-text" />
        </h1>
        <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.4, ease }} className="mt-4 text-2xl text-apple-gray">
          {site.role}
        </motion.p>
      </section>

      <div ref={ref} className="mx-auto max-w-3xl px-6">
        <motion.div style={{ y }} className="mx-auto h-72 w-72 overflow-hidden rounded-[2.5rem] shadow-2xl sm:h-96 sm:w-96">
          {site.photo ? (
            <img src={site.photo} alt={site.name} className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#0071e3] via-[#7b61ff] to-[#ff375f] text-8xl font-semibold text-white">
              {initials}
            </div>
          )}
        </motion.div>
      </div>

      <section className="px-6 py-28">
        <div className="mx-auto max-w-4xl">
          <ScrollWords
            className="text-3xl font-semibold leading-tight tracking-tight sm:text-5xl sm:leading-[1.15]"
            text={`I teach technology the way I wish it had been taught to me - clearly, practically and step by step. ${teaching.summary}`}
          />
        </div>
      </section>

      <section className="bg-apple-bg px-6 py-20">
        <div className="mx-auto grid max-w-5xl gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {teaching.highlights.map((h, i) => (
            <Reveal key={h.label} delay={i * 0.08}>
              <div className="rounded-3xl bg-white p-8 text-center">
                <p className="text-5xl font-semibold">{h.value}</p>
                <p className="mt-2 text-sm text-apple-gray">{h.label}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="px-6 py-28 text-center">
        <Reveal>
          <h2 className="text-4xl font-semibold sm:text-6xl">Let’s connect.</h2>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <a href={`mailto:${site.email}`} className="btn btn-primary">
              Get in touch
            </a>
            <Link to="/resume" className="btn btn-ghost">
              View resume
            </Link>
          </div>
          <div className="mt-8 flex flex-wrap justify-center gap-6 text-lg">
            <a href={site.youtubeChannel} target="_blank" rel="noreferrer" className="link">
              YouTube <ChevronRight className="h-5 w-5" />
            </a>
            {site.linkedin && (
              <a href={site.linkedin} target="_blank" rel="noreferrer" className="link">
                LinkedIn <ChevronRight className="h-5 w-5" />
              </a>
            )}
            {site.github && (
              <a href={site.github} target="_blank" rel="noreferrer" className="link">
                GitHub <ChevronRight className="h-5 w-5" />
              </a>
            )}
          </div>
        </Reveal>
      </section>
    </div>
  );
}
