import { useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import type { ReactNode } from 'react';
import { professional, teaching, type Role } from '../data/resume';
import { site } from '../data/site';
import { PageHeader, Reveal, ease } from '../components/motion';

function Timeline({ roles }: { roles: Role[] }) {
  return (
    <div className="space-y-8">
      {roles.map((r) => (
        <Reveal key={r.title + r.org} y={24}>
          <div className="grid gap-2 sm:grid-cols-[180px_1fr] sm:gap-8">
            <p className="text-sm text-apple-gray">{r.period}</p>
            <div>
              <h3 className="text-xl font-semibold">{r.title}</h3>
              <p className="text-apple-gray">
                {r.org}
                {r.location ? ` · ${r.location}` : ''}
              </p>
              <ul className="mt-3 list-disc space-y-1.5 pl-5 text-[15px]">
                {r.points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </div>
          </div>
        </Reveal>
      ))}
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-t border-apple-line py-10">
      <div className="grid gap-4 sm:grid-cols-[180px_1fr] sm:gap-8">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-apple-gray">{title}</h2>
        <div>{children}</div>
      </div>
    </section>
  );
}

const tabs = [
  { id: 'professional', label: 'Professional' },
  { id: 'teaching', label: 'Teaching' },
] as const;

export default function Resume() {
  const [params, setParams] = useSearchParams();
  const tab = params.get('tab') === 'teaching' ? 'teaching' : 'professional';

  return (
    <div>
      <PageHeader eyebrow="Resume" title={site.name} subtitle={`${site.role} · ${site.location}`} />

      <div className="no-print flex flex-col items-center gap-4 pb-6">
        <div className="relative flex rounded-full bg-apple-bg p-1">
          {tabs.map((t) => (
            <button key={t.id} onClick={() => setParams({ tab: t.id })} className="relative rounded-full px-6 py-2 text-sm font-medium">
              {tab === t.id && (
                <motion.span layoutId="resume-pill" className="absolute inset-0 rounded-full bg-white shadow" transition={{ type: 'spring', stiffness: 400, damping: 34 }} />
              )}
              <span className={`relative ${tab === t.id ? 'text-apple-text' : 'text-apple-gray'}`}>{t.label}</span>
            </button>
          ))}
        </div>
        <button onClick={() => window.print()} className="link text-sm">
          Print or save as PDF
        </button>
      </div>

      <div className="mx-auto max-w-4xl px-6 pb-28">
        <AnimatePresence mode="wait">
          <motion.div key={tab} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.4, ease }}>
            {tab === 'professional' ? (
              <>
                <Section title="Summary">
                  <p className="text-lg">{professional.summary}</p>
                </Section>
                <Section title="Experience">
                  <Timeline roles={professional.experience} />
                </Section>
                <Section title="Skills">
                  <div className="grid gap-6 sm:grid-cols-2">
                    {professional.skills.map((g) => (
                      <div key={g.group}>
                        <p className="font-semibold">{g.group}</p>
                        <div className="mt-2 flex flex-wrap gap-2">
                          {g.items.map((i) => (
                            <span key={i} className="rounded-full bg-apple-bg px-3 py-1 text-sm">
                              {i}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </Section>
                <Section title="Education">
                  {professional.education.map((e) => (
                    <div key={e.title} className="flex flex-wrap justify-between gap-2">
                      <div>
                        <p className="font-semibold">{e.title}</p>
                        <p className="text-apple-gray">{e.org}</p>
                      </div>
                      <span className="text-sm text-apple-gray">{e.period}</span>
                    </div>
                  ))}
                </Section>
                <Section title="Certifications">
                  <ul className="list-disc space-y-1.5 pl-5">
                    {professional.certifications.map((c) => (
                      <li key={c}>{c}</li>
                    ))}
                  </ul>
                </Section>
              </>
            ) : (
              <>
                <Section title="Summary">
                  <p className="text-lg">{teaching.summary}</p>
                </Section>
                <Section title="Impact">
                  <div className="grid gap-4 sm:grid-cols-4">
                    {teaching.highlights.map((h) => (
                      <div key={h.label} className="rounded-2xl bg-apple-bg p-5">
                        <p className="text-3xl font-semibold">{h.value}</p>
                        <p className="mt-1 text-sm text-apple-gray">{h.label}</p>
                      </div>
                    ))}
                  </div>
                </Section>
                <Section title="Experience">
                  <Timeline roles={teaching.experience} />
                </Section>
                <Section title="Topics taught">
                  <div className="flex flex-wrap gap-2">
                    {teaching.topicsTaught.map((t) => (
                      <span key={t} className="rounded-full bg-apple-bg px-4 py-1.5 text-sm">
                        {t}
                      </span>
                    ))}
                  </div>
                </Section>
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
