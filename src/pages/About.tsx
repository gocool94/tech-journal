import { motion } from 'framer-motion';
import {
  Award,
  Building2,
  ExternalLink,
  GraduationCap,
  Languages,
  Linkedin,
  MapPin,
  Quote,
  Youtube,
} from 'lucide-react';
import { site } from '../data/site';
import {
  awards,
  companies,
  credentials,
  education,
  languages,
  recommendations,
  summary,
  topicsTaught,
} from '../data/about';
import { useSeo } from '../lib/seo';
import { Reveal, ScrollWords, Words, ease } from '../components/motion';

export default function About() {
  useSeo({
    title: 'About Gokul K — Data Engineer & Tech Educator',
    description: 'Learn about Gokul K (kipi.ai, formerly Amazon), certifications, awards, and the Tech Journal learning mission.',
    path: '/about',
    jsonLd: {
      '@type': 'Person',
      name: 'Gokul K',
      url: 'https://techjournal.in/about',
      sameAs: ['https://www.linkedin.com/in/gokul-k/', 'https://www.youtube.com/@TechJournalTamil'],
    },
  });
  return (
    <div className="w-full">
      {/* Hero */}
      <section className="w-full pb-10 pt-10 text-center sm:pt-14">
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease }}
          className="text-lg font-semibold text-apple-blue"
        >
          About the Instructor
        </motion.p>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, ease }}
          className="mx-auto mt-6 h-40 w-40 overflow-hidden rounded-full shadow-xl ring-4 ring-white"
        >
          <img src={site.photo} alt={site.name} className="h-full w-full object-cover object-top" />
        </motion.div>

        <h1 className="mt-6 text-6xl font-semibold leading-[1.02] sm:text-8xl">
          <Words text={site.name} wordClassName="gradient-text" />
        </h1>
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4, ease }}
          className="mt-4 text-2xl text-apple-gray"
        >
          {site.role}
        </motion.p>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.6 }}
          className="mt-2 inline-flex items-center gap-1.5 text-sm text-apple-gray"
        >
          <MapPin className="h-4 w-4" /> {site.location}
        </motion.p>

        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <a href={site.linkedin} target="_blank" rel="noreferrer" className="btn btn-primary">
            <Linkedin className="h-4 w-4" /> View LinkedIn Profile
          </a>
          <a href={site.youtubeChannel} target="_blank" rel="noreferrer" className="btn btn-ghost">
            <Youtube className="h-4 w-4" /> YouTube Channel
          </a>
        </div>
      </section>

      {/* Story */}
      <section className="py-12">
        <div className="w-full">
          <ScrollWords
            className="text-3xl font-semibold leading-tight tracking-tight sm:text-5xl sm:leading-[1.15]"
            text={summary}
          />
        </div>
      </section>

      {/* Companies with Official Logos */}
      <section className="rounded-3xl bg-apple-bg px-6 py-14 sm:px-10">
        <Reveal>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-apple-blue">
            <Building2 className="h-4 w-4" /> Experience &amp; Companies
          </span>
          <h2 className="mt-1 text-3xl font-semibold sm:text-4xl">Companies I&apos;ve worked with</h2>
        </Reveal>
        <div className="mt-8 grid w-full gap-5 md:grid-cols-2">
          {companies.map((c, i) => (
            <Reveal key={c.name} delay={i * 0.08}>
              <a
                href={c.url}
                target="_blank"
                rel="noreferrer"
                className="group flex h-full flex-col rounded-3xl bg-white p-7 shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg sm:p-8"
              >
                <div className="flex h-20 items-center justify-between gap-4 rounded-2xl bg-apple-bg/60 px-5 py-3">
                  <img
                    src={c.logo}
                    alt={`${c.name} logo`}
                    className="max-h-12 w-auto max-w-[200px] object-contain"
                  />
                  <ExternalLink className="h-4 w-4 shrink-0 text-apple-gray transition group-hover:text-apple-blue" />
                </div>
                <div className="mt-5 flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-2xl font-semibold">{c.name}</h3>
                  {c.period && (
                    <span className="rounded-full bg-apple-bg px-3 py-0.5 text-xs font-medium text-apple-gray">
                      {c.period}
                    </span>
                  )}
                </div>
                {c.role && <p className="mt-1 text-sm font-medium text-apple-blue">{c.role}</p>}
                <p className="mt-3 text-sm leading-relaxed text-apple-gray">{c.blurb}</p>
              </a>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Certifications & Badges */}
      <section className="py-14">
        <Reveal>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-apple-blue">
            <Award className="h-4 w-4" /> Licenses &amp; Certifications
          </span>
          <h2 className="mt-1 text-3xl font-semibold sm:text-4xl">Always learning</h2>
        </Reveal>
        <div className="mt-8 grid w-full gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {credentials.map((c, i) => (
            <Reveal key={`${c.issuer}-${c.title}`} delay={i * 0.05}>
              <div className="flex h-full flex-col justify-between rounded-3xl bg-apple-bg p-6">
                <div>
                  <div className="flex h-11 items-center">
                    {c.logo && (
                      <img
                        src={c.logo}
                        alt={`${c.issuer} logo`}
                        className="h-8 w-auto max-w-[110px] object-contain"
                      />
                    )}
                  </div>
                  <h3 className="mt-4 font-semibold leading-snug">{c.title}</h3>
                </div>
                <p className="mt-3 text-xs font-medium text-apple-gray">
                  {c.issuer} · {c.year}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Education, Languages & Recognition */}
      <section className="grid w-full gap-5 pb-14 lg:grid-cols-12">
        <Reveal className="rounded-3xl bg-apple-bg p-7 lg:col-span-5">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-apple-blue">
            <GraduationCap className="h-4 w-4" /> Education
          </span>
          <h3 className="mt-2 text-xl font-semibold leading-snug">{education.school}</h3>
          <p className="mt-1 text-sm text-apple-gray">{education.period}</p>

          <div className="mt-7 border-t border-apple-line pt-5">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-apple-blue">
              <Languages className="h-4 w-4" /> Languages
            </span>
            <div className="mt-3 flex flex-wrap gap-2">
              {languages.map((lang) => (
                <span key={lang.name} className="rounded-full bg-white px-3.5 py-1.5 text-xs font-medium shadow-sm">
                  <strong className="font-semibold text-apple-text">{lang.name}</strong>{' '}
                  <span className="text-apple-gray">· {lang.level}</span>
                </span>
              ))}
            </div>
          </div>
        </Reveal>

        <Reveal delay={0.08} className="rounded-3xl bg-apple-bg p-7 lg:col-span-7">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-apple-blue">
            <Award className="h-4 w-4" /> Honors &amp; Awards
          </span>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {awards.map((a) => (
              <div key={a.title} className="rounded-2xl bg-white p-4 shadow-sm">
                <p className="text-xs font-semibold text-apple-blue">{a.year}</p>
                <h3 className="mt-1 font-semibold">{a.title}</h3>
                <p className="mt-0.5 text-xs text-apple-gray">{a.issuer}</p>
                {a.note && <p className="mt-2 text-xs leading-relaxed text-apple-gray">{a.note}</p>}
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      {/* Recommendations */}
      <section className="pb-14">
        <Reveal>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-apple-blue">
            <Quote className="h-4 w-4" /> LinkedIn Recommendations
          </span>
          <h2 className="mt-1 text-3xl font-semibold sm:text-4xl">What learners say</h2>
        </Reveal>
        <div className="mt-6 grid gap-5 md:grid-cols-2">
          {recommendations.map((rec, i) => (
            <Reveal key={rec.author} delay={i * 0.08}>
              <blockquote className="flex h-full flex-col justify-between rounded-3xl bg-apple-bg p-7">
                <p className="text-base leading-relaxed text-apple-text">&ldquo;{rec.quote}&rdquo;</p>
                <footer className="mt-5 text-sm font-semibold text-apple-blue">— {rec.author}</footer>
              </blockquote>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Topics */}
      <section className="rounded-3xl bg-apple-bg px-6 py-12 text-center">
        <Reveal>
          <h2 className="text-2xl font-semibold sm:text-3xl">What I teach on Tech Journal</h2>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            {topicsTaught.map((t) => (
              <span key={t} className="rounded-full bg-white px-4 py-1.5 text-sm font-medium shadow-sm">
                {t}
              </span>
            ))}
          </div>
        </Reveal>
      </section>

      <section className="px-6 py-20 text-center">
        <Reveal>
          <h2 className="text-4xl font-semibold sm:text-6xl">Let&apos;s connect.</h2>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <a href={site.linkedin} target="_blank" rel="noreferrer" className="btn btn-primary">
              <Linkedin className="h-4 w-4" /> LinkedIn
            </a>
            <a href={site.youtubeChannel} target="_blank" rel="noreferrer" className="btn btn-ghost">
              <Youtube className="h-4 w-4" /> YouTube
            </a>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
