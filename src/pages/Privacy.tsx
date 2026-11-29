import { site } from '../data/site';
import { PageHeader, Reveal } from '../components/motion';

export default function Privacy() {
  return (
    <div className="pb-24">
      <PageHeader
        eyebrow="Legal"
        title="Privacy Policy"
        subtitle={`How ${site.brand} handles browser data, cookies, and third-party advertising.`}
      />

      <Reveal className="mx-auto max-w-3xl space-y-6 rounded-3xl border border-black/[0.07] bg-white p-7 text-sm leading-relaxed text-apple-text shadow-sm sm:p-10">
        <p className="text-xs text-apple-gray">Last updated: November 2026</p>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold">1. Overview</h2>
          <p className="text-apple-gray">
            Welcome to <strong>{site.brand}</strong> (<code>techjournal.in</code>). We respect your privacy and are committed to providing a free, high-quality learning platform for technology students and professionals.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold">2. Local Browser Storage (Learning Progress)</h2>
          <p className="text-apple-gray">
            Your course completion checkmarks, roadmap progress, and practice code drafts are stored locally in your own browser using <code>localStorage</code>. We do not require account registration to use our courses, roadmaps, or in-browser practice IDE.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold">3. Google AdSense &amp; Cookies</h2>
          <p className="text-apple-gray">
            To keep {site.brand} completely free for students, we may display advertisements served by <strong>Google AdSense</strong> and other third-party ad partners:
          </p>
          <ul className="list-disc space-y-1.5 pl-5 text-apple-gray">
            <li>
              Third-party vendors, including Google, use cookies (such as the DoubleClick DART cookie) to serve ads based on a user’s prior visits to this website or other websites on the internet.
            </li>
            <li>
              Google’s use of advertising cookies enables it and its partners to serve ads to users based on their visit to our site and/or other sites on the Internet.
            </li>
            <li>
              Users may opt out of personalized advertising by visiting{' '}
              <a
                href="https://www.google.com/settings/ads"
                target="_blank"
                rel="noreferrer"
                className="text-apple-link hover:underline"
              >
                Google Ads Settings
              </a>{' '}
              or{' '}
              <a
                href="https://www.aboutads.info/choices/"
                target="_blank"
                rel="noreferrer"
                className="text-apple-link hover:underline"
              >
                www.aboutads.info
              </a>
              .
            </li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold">4. Embedded YouTube Videos</h2>
          <p className="text-apple-gray">
            Our course pages embed official tutorial videos from our YouTube channel using YouTube’s privacy-enhanced mode (<code>youtube-nocookie.com</code>). Playing an embedded video is subject to Google and YouTube’s privacy policies.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold">5. Contact Us</h2>
          <p className="text-apple-gray">
            If you have any questions about this Privacy Policy, you can contact us at{' '}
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
