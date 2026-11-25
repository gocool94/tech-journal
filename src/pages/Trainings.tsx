import { motion } from 'framer-motion';
import { ChevronRight } from 'lucide-react';
import { trainings } from '../data/trainings';
import { enquiryLink } from '../data/site';
import { PageHeader, Reveal } from '../components/motion';

const statusStyle: Record<string, string> = {
  Open: 'text-[#248a3d]',
  Upcoming: 'text-[#c93400]',
  Completed: 'text-apple-gray',
};

export default function Trainings() {
  return (
    <div>
      <PageHeader eyebrow="Trainings" title="Learn live. Build for real." subtitle="Small online batches with hands-on projects and career guidance." />
      <div className="mx-auto grid max-w-5xl gap-5 px-6 pb-28 md:grid-cols-2">
        {trainings.map((t, i) => (
          <Reveal key={t.id} delay={(i % 2) * 0.1}>
            <motion.div whileHover={{ scale: 1.015 }} transition={{ type: 'spring', stiffness: 260, damping: 22 }} className="card flex h-full flex-col p-8 sm:p-10">
              <p className={`text-sm font-semibold ${statusStyle[t.status]}`}>{t.status}</p>
              <h2 className="mt-2 text-3xl font-semibold leading-tight">{t.title}</h2>
              <p className="mt-3 text-apple-gray">{t.summary}</p>

              <dl className="mt-6 grid grid-cols-3 gap-4 border-t border-apple-line pt-6 text-sm">
                <div>
                  <dt className="text-apple-gray">Level</dt>
                  <dd className="mt-1 font-semibold">{t.level}</dd>
                </div>
                <div>
                  <dt className="text-apple-gray">Duration</dt>
                  <dd className="mt-1 font-semibold">{t.duration}</dd>
                </div>
                <div>
                  <dt className="text-apple-gray">Format</dt>
                  <dd className="mt-1 font-semibold">{t.mode}</dd>
                </div>
              </dl>

              <div className="mt-6 flex flex-wrap gap-2">
                {t.topics.map((x) => (
                  <span key={x} className="rounded-full bg-white px-3 py-1 text-xs font-medium text-apple-gray">
                    {x}
                  </span>
                ))}
              </div>

              <a href={enquiryLink(`Hi, I am interested in: ${t.title}`)} target="_blank" rel="noreferrer" className="link mt-auto pt-8 text-lg">
                Enquire now <ChevronRight className="h-5 w-5" />
              </a>
            </motion.div>
          </Reveal>
        ))}
      </div>
    </div>
  );
}
