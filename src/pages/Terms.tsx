import { site } from '../data/site';
import { PageHeader, Reveal } from '../components/motion';

export default function Terms() {
  return (
    <div className="pb-24">
      <PageHeader
        eyebrow="Legal"
        title="Terms of Use"
        subtitle={`Terms governing the use of ${site.brand} courses, roadmaps, and coding tools.`}
      />

      <Reveal className="mx-auto max-w-3xl space-y-6 rounded-3xl border border-black/[0.07] bg-white p-7 text-sm leading-relaxed text-apple-text shadow-sm sm:p-10">
        <p className="text-xs text-apple-gray">Last updated: November 2026</p>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold">1. Educational Use</h2>
          <p className="text-apple-gray">
            All video lessons, technology roadmaps, blog guides, and coding exercises on <strong>{site.brand}</strong> (<code>techjournal.in</code>) are provided free of charge for personal and educational use.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold">2. In-Browser Practice IDE</h2>
          <p className="text-apple-gray">
            Code written in the Practice Arena and in-lesson checkpoints executes directly inside your web browser sandbox. You are responsible for the code you write and execute in your browser session.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold">3. Intellectual Property</h2>
          <p className="text-apple-gray">
            Course curricula, roadmaps, written study guides, and video tutorials are the property of {site.brand} and its creator. You may share links to any page on <code>techjournal.in</code>, but you may not republish or sell our content as your own.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold">4. Disclaimer</h2>
          <p className="text-apple-gray">
            The materials on {site.brand} are provided &ldquo;as is&rdquo; without warranties of any kind. While we strive to keep every technical roadmap and code example accurate and up to date, technology evolves rapidly and you should test code before using it in production systems.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold">5. Contact</h2>
          <p className="text-apple-gray">
            Questions about these Terms can be sent to{' '}
            <a href={`mailto:${site.email}`} className="text-apple-link hover:underline">
              {site.email}
            </a>
            .
          </p>
        </section>
      </Reveal>
    </div>
  );
}
