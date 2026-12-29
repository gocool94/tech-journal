import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckCircle2,
  ChevronRight,
  Clock,
  Quote,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import { trainings, type Training } from '../data/trainings';
import { recommendations } from '../data/about';
import { useAuth } from '../lib/auth';
import { useSeo } from '../lib/seo';
import { PageHeader, Reveal, ease } from '../components/motion';

const statusStyle: Record<string, string> = {
  Open: 'bg-[#e6f7f5] text-[#008c7a]',
  Upcoming: 'bg-[#fff4e0] text-[#b86e00]',
  Completed: 'bg-white text-apple-gray',
};

export default function Trainings() {
  useSeo({
    title: 'Live Cohorts & Trainings — Data Engineering, SQL & Python',
    description: 'Join weekend online bootcamps led by Gokul K with real projects, doubt-clearing, and mock interviews.',
    path: '/trainings',
  });
  const user = useAuth();
  const [selected, setSelected] = useState<Training | null>(null);
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [whatsapp, setWhatsapp] = useState('');
  const [experience, setExperience] = useState('Working Professional (0–3 yrs)');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [doneMessage, setDoneMessage] = useState<string | null>(null);

  const openModal = (t: Training) => {
    setSelected(t);
    setName((prev) => prev || user?.name || '');
    setEmail((prev) => prev || user?.email || '');
    setError(null);
    setDoneMessage(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          whatsapp,
          trainingId: selected.id,
          trainingTitle: selected.title,
          experience,
          notes,
        }),
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string; message?: string };
      if (!res.ok) {
        setError(json.error || 'Could not submit application.');
      } else {
        setDoneMessage(
          json.message || `Added to ${selected.title} waitlist! We will send the syllabus to ${email}.`,
        );
        setNotes('');
      }
    } catch {
      setError('Network error while submitting. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full space-y-16 pb-20">
      <PageHeader
        eyebrow="Live Cohorts & Trainings"
        title="Learn live. Build for real."
        subtitle="Small weekend batches led by Gokul K — with production projects, doubt-clearing sessions, and mock interviews."
      />

      {/* Cohort Cards */}
      <div className="grid w-full gap-6 md:grid-cols-2 lg:grid-cols-3">
        {trainings.map((t, i) => (
          <Reveal key={t.id} delay={(i % 2) * 0.08}>
            <motion.div
              whileHover={{ y: -3 }}
              transition={{ type: 'spring', stiffness: 280, damping: 24 }}
              className="flex h-full flex-col rounded-3xl border border-black/[0.06] bg-apple-bg p-8 shadow-sm transition-shadow hover:bg-white hover:shadow-lg sm:p-9"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${statusStyle[t.status]}`}>
                  {t.status}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-apple-gray">
                  <Clock className="h-3.5 w-3.5" /> {t.nextBatch}
                </span>
              </div>

              <h2 className="mt-4 text-2xl font-semibold leading-tight sm:text-3xl">{t.title}</h2>
              <p className="mt-3 text-sm leading-relaxed text-apple-gray">{t.summary}</p>

              <dl className="mt-6 grid grid-cols-3 gap-4 border-t border-black/[0.06] pt-5 text-sm">
                <div>
                  <dt className="text-xs text-apple-gray">Level</dt>
                  <dd className="mt-1 text-xs font-semibold sm:text-sm">{t.level}</dd>
                </div>
                <div>
                  <dt className="text-xs text-apple-gray">Duration</dt>
                  <dd className="mt-1 text-xs font-semibold sm:text-sm">{t.duration}</dd>
                </div>
                <div>
                  <dt className="text-xs text-apple-gray">Format</dt>
                  <dd className="mt-1 text-xs font-semibold sm:text-sm">{t.mode}</dd>
                </div>
              </dl>

              {/* Key Outcomes */}
              <ul className="mt-5 space-y-2 border-t border-black/[0.06] pt-5">
                {t.outcomes.map((o) => (
                  <li key={o} className="flex items-start gap-2 text-xs leading-relaxed text-apple-text">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#008c7a]" />
                    <span>{o}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-5 flex flex-wrap gap-1.5">
                {t.topics.map((x) => (
                  <span
                    key={x}
                    className="rounded-full border border-black/[0.05] bg-white px-3 py-1 text-xs font-medium text-apple-gray"
                  >
                    {x}
                  </span>
                ))}
              </div>

              <div className="mt-auto pt-7">
                <button
                  type="button"
                  onClick={() => openModal(t)}
                  className="btn btn-primary w-full justify-between !py-2.5 text-sm"
                >
                  <span>Join Waitlist &amp; Get Syllabus</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </motion.div>
          </Reveal>
        ))}
      </div>

      {/* Learner Testimonials from LinkedIn */}
      <section className="rounded-3xl bg-apple-bg p-7 sm:p-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-apple-blue">
              <Users className="h-4 w-4" /> Student Feedback
            </span>
            <h2 className="mt-1 text-2xl font-semibold sm:text-3xl">What past bootcamp learners say</h2>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-apple-text shadow-sm">
            <ShieldCheck className="h-3.5 w-3.5 text-apple-blue" /> Verified on LinkedIn
          </span>
        </div>

        <div className="mt-6 grid gap-5 md:grid-cols-2">
          {recommendations.map((rec) => (
            <blockquote key={rec.author} className="flex flex-col justify-between rounded-2xl bg-white p-6 shadow-sm">
              <p className="text-sm leading-relaxed text-apple-text">
                <Quote className="mb-2 h-4 w-4 text-apple-blue" />
                &ldquo;{rec.quote}&rdquo;
              </p>
              <footer className="mt-4 text-xs font-semibold text-apple-blue">— {rec.author}</footer>
            </blockquote>
          ))}
        </div>
      </section>

      {/* Waitlist Application Modal */}
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelected(null)}
            className="fixed inset-0 z-[90] flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.25, ease }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg overflow-hidden rounded-3xl bg-white shadow-2xl"
            >
              <div className="flex items-start justify-between gap-4 bg-[#141417] p-6 text-white">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#2997ff]">
                    Live Cohort Waitlist
                  </span>
                  <h3 className="mt-1 text-xl font-semibold">{selected.title}</h3>
                  <p className="mt-1 text-xs text-white/70">
                    {selected.duration} · {selected.mode}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {doneMessage ? (
                <div className="space-y-4 p-7 text-center">
                  <CheckCircle2 className="mx-auto h-12 w-12 text-[#2cbb5d]" />
                  <h4 className="text-lg font-semibold text-apple-text">Application Saved!</h4>
                  <p className="text-sm text-apple-gray">{doneMessage}</p>
                  <button
                    type="button"
                    onClick={() => setSelected(null)}
                    className="btn btn-primary w-full"
                  >
                    Done
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4 p-6 sm:p-7">
                  <div>
                    <label className="block text-xs font-semibold text-apple-text">Full Name *</label>
                    <input
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your full name"
                      className="mt-1.5 w-full rounded-2xl border border-black/[0.1] bg-apple-bg/50 px-4 py-2.5 text-sm outline-none focus:border-apple-blue focus:bg-white"
                    />
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-semibold text-apple-text">Email Address *</label>
                      <input
                        required
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="mt-1.5 w-full rounded-2xl border border-black/[0.1] bg-apple-bg/50 px-4 py-2.5 text-sm outline-none focus:border-apple-blue focus:bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-apple-text">WhatsApp / Phone</label>
                      <input
                        value={whatsapp}
                        onChange={(e) => setWhatsapp(e.target.value)}
                        placeholder="+91 ..."
                        className="mt-1.5 w-full rounded-2xl border border-black/[0.1] bg-apple-bg/50 px-4 py-2.5 text-sm outline-none focus:border-apple-blue focus:bg-white"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-apple-text">Current Background</label>
                    <select
                      value={experience}
                      onChange={(e) => setExperience(e.target.value)}
                      className="mt-1.5 w-full rounded-2xl border border-black/[0.1] bg-apple-bg/50 px-4 py-2.5 text-sm outline-none focus:border-apple-blue focus:bg-white"
                    >
                      <option>Student / Final-Year Fresher</option>
                      <option>Career Switcher (Non-IT / QA / Support)</option>
                      <option>Working Professional (0–3 yrs)</option>
                      <option>Experienced Engineer (3+ yrs)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-apple-text">Questions or Goals (Optional)</label>
                    <textarea
                      rows={2}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="What topics or career goals do you want help with?"
                      className="mt-1.5 w-full rounded-2xl border border-black/[0.1] bg-apple-bg/50 px-4 py-2.5 text-sm outline-none focus:border-apple-blue focus:bg-white"
                    />
                  </div>

                  {error && (
                    <p className="rounded-xl bg-[#fff2f2] px-3 py-2 text-xs font-medium text-[#d70015]">{error}</p>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn btn-primary w-full disabled:opacity-60"
                  >
                    {submitting ? 'Submitting...' : 'Reserve Seat & Request Syllabus'}
                  </button>
                </form>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
