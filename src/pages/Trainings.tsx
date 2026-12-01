import { motion } from 'framer-motion';
import { ChevronRight } from 'lucide-react';
import { trainings } from '../data/trainings';
import { enquiryLink } from '../data/site';
import { PageHeader, Reveal } from '../components/motion';

const statusStyle: Record<string, string> = {
  Open: 'bg-[#e6f7f5] text-[#008c7a]',
  Upcoming: 'bg-[#fff4e0] text-[#b86e00]',
  Completed: 'bg-white text-apple-gray',
};

export default function Trainings() {
  return (
    <div className="w-full pb-20">
      <PageHeader
        eyebrow="Trainings"
        title="Learn live. Build for real."
        subtitle="Small online batches with hands-on projects and career guidance."
      />
      <div className="grid w-full gap-6 md:grid-cols-2 lg:grid-cols-3">
        {trainings.map((t, i) => (
          <Reveal key={t.id} delay={(i % 2) * 0.1}>
            <motion.div
              whileHover={{ y: -3 }}
              transition={{ type: 'spring', stiffness: 280, damping: 24 }}
              className="flex h-full flex-col rounded-3xl border border-black/[0.06] bg-apple-bg p-8 shadow-sm transition-shadow hover:bg-white hover:shadow-lg sm:p-9"
            >
              <div>
                <span className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${statusStyle[t.status]}`}>
                  {t.status}
                </span>
              </div>
              <h2 className="mt-3 text-2xl font-semibold leading-tight sm:text-3xl">{t.title}</h2>
              <p className="mt-3 text-sm leading-relaxed text-apple-gray">{t.summary}</p>

              <dl className="mt-6 grid grid-cols-3 gap-4 border-t border-black/[0.06] pt-6 text-sm">
                <div>
                  <dt className="text-xs text-apple-gray">Level</dt>
                  <dd className="mt-1 font-semibold">{t.level}</dd>
                </div>
                <div>
                  <dt className="text-xs text-apple-gray">Duration</dt>
                  <dd className="mt-1 font-semibold">{t.duration}</dd>
                </div>
                <div>
                  <dt className="text-xs text-apple-gray">Format</dt>
                  <dd className="mt-1 font-semibold">{t.mode}</dd>
                </div>
              </dl>

              <div className="mt-6 flex flex-wrap gap-2">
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
                <a
                  href={enquiryLink(`Hi, I am interested in: ${t.title}`)}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-primary w-full justify-between !py-2.5 text-sm"
                >
                  <span>Enquire now</span>
                  <ChevronRight className="h-4 w-4" />
                </a>
              </div>
            </motion.div>
          </Reveal>
        ))}
      </div>
    </div>
  );
}
