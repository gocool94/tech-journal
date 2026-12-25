import { Suspense, lazy, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';

const ThreeHeroShowcase = lazy(() => import('../components/ThreeHeroShowcase'));
import {
  ArrowRight,
  Award,
  Building2,
  CheckCircle2,
  Clock,
  Lock,
  Search,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import {
  CERT_COMPANIES,
  CERTIFICATIONS,
  type CertCompanyId,
  type CertLevel,
} from '../data/certifications';
import { openAuthModal, useAuth } from '../lib/auth';
import { useSeo } from '../lib/seo';
import { loadCertStats } from './CertExam';

const LEVELS: readonly ('All' | CertLevel)[] = [
  'All',
  'Foundational',
  'Associate / Core',
  'Specialty',
  'Advanced',
];

export default function CertificationsHub() {
  useSeo({
    title: 'Certifications Hub — Snowflake, Databricks, Microsoft, AWS, dbt & Kubernetes',
    description:
      'Company-wise certification prep hub featuring all 9 Snowflake SnowPro tracks plus Databricks, Microsoft Fabric, AWS, dbt Labs, Terraform, and Kubernetes CKAD proctored simulators.',
    path: '/certifications',
  });

  const user = useAuth();
  const [selectedCompany, setSelectedCompany] = useState<'all' | CertCompanyId>('all');
  const [selectedLevel, setSelectedLevel] = useState<'All' | CertLevel>('All');
  const [query, setQuery] = useState('');

  const certProgressMap = useMemo(() => {
    const map: Record<string, { answered: number; bestPct: number; modulesDone: number }> = {};
    for (const c of CERTIFICATIONS) {
      const st = loadCertStats(c);
      const answered = Object.keys(st.answered).length;
      const pcts = Object.values(st.setsCompleted).map((s) => s.pct);
      const bestPct = pcts.length > 0 ? Math.max(...pcts) : 0;
      map[c.slug] = { answered, bestPct, modulesDone: Object.keys(st.setsCompleted).length };
    }
    return map;
  }, []);

  const overallMetrics = useMemo(() => {
    let started = 0;
    let practiced = 0;
    let passed = 0;
    for (const c of CERTIFICATIONS) {
      const p = certProgressMap[c.slug];
      if (!p) continue;
      if (p.answered > 0 || p.modulesDone > 0) started += 1;
      practiced += p.answered;
      if (p.bestPct >= c.passPct) passed += 1;
    }
    return { started, practiced, passed };
  }, [certProgressMap]);

  const filteredCerts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CERTIFICATIONS.filter((c) => {
      if (selectedCompany !== 'all' && c.companyId !== selectedCompany) return false;
      if (selectedLevel !== 'All' && c.level !== selectedLevel) return false;
      if (!q) return true;
      return (
        c.title.toLowerCase().includes(q) ||
        c.examCode.toLowerCase().includes(q) ||
        c.company.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        c.domains.some((d) => d.name.toLowerCase().includes(q))
      );
    });
  }, [selectedCompany, selectedLevel, query]);

  const groupedCompanies = useMemo(() => {
    return CERT_COMPANIES.map((company) => ({
      company,
      certs: filteredCerts.filter((c) => c.companyId === company.id),
    })).filter((g) => g.certs.length > 0);
  }, [filteredCerts]);

  return (
    <div className="space-y-10 py-8 pb-20">
      {/* Hub Hero */}
      <section className="holo-dark-panel relative overflow-hidden rounded-3xl p-5 text-white shadow-xl sm:rounded-[2rem] sm:p-11">
        <div className="pointer-events-none absolute -right-10 -top-8 hidden h-72 w-72 opacity-70 lg:block">
          <Suspense fallback={null}>
            <ThreeHeroShowcase variant="cert" />
          </Suspense>
        </div>

        <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-[#56ccf2]">
              <Award className="h-3.5 w-3.5" /> Company-Wise Certification Prep Center
            </div>
            <h1 className="mt-4 text-3xl font-semibold leading-[1.08] tracking-tight sm:text-5xl">
              Master Industry Certifications by Vendor.
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-white/80 sm:text-base">
              Full blueprint domain drills, subtopic micro-sprints, custom exam builders, quick-reference cheat sheets,
              and proctored mock simulators across <strong>Snowflake</strong> (all 9 Associate, Core, Advanced &amp;
              Specialty exams), <strong>Databricks</strong>, <strong>Microsoft Fabric</strong>, <strong>AWS</strong>,{' '}
              <strong>dbt Labs</strong>, <strong>Terraform</strong>, and <strong>Kubernetes</strong>.
            </p>

            {!user && (
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => openAuthModal('signin')}
                  className="inline-flex items-center gap-2 rounded-full bg-[#29b5e8] px-6 py-3 text-sm font-bold text-[#06182c] transition hover:opacity-90"
                >
                  <UserCheck className="h-4 w-4" /> Sign In to Unlock All Simulators
                </button>
                <span className="inline-flex items-center gap-1.5 text-xs text-white/75">
                  <Lock className="h-3.5 w-3.5" /> Free account required to save proctored attempts &amp; scores
                </span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-3 gap-3 sm:shrink-0">
            <div className="rounded-2xl bg-white/[0.08] p-4 text-center">
              <p className="text-2xl font-bold">{CERTIFICATIONS.length}</p>
              <p className="text-[11px] text-white/75">Certifications</p>
            </div>
            <div className="rounded-2xl bg-white/[0.08] p-4 text-center">
              <p className="text-2xl font-bold text-[#56ccf2]">
                {user ? overallMetrics.practiced : CERT_COMPANIES.length}
              </p>
              <p className="text-[11px] text-white/75">{user ? 'Practiced' : 'Vendors'}</p>
            </div>
            <div className="rounded-2xl bg-white/[0.08] p-4 text-center">
              <p className="text-2xl font-bold text-[#30d158]">{user ? overallMetrics.started : 'Proctored'}</p>
              <p className="text-[11px] text-white/75">{user ? 'Tracks Active' : 'Mock Exams'}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Company + Level Filter Controls */}
      <section className="space-y-4 rounded-3xl border border-black/[0.06] bg-white p-5 shadow-sm">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedCompany('all')}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                selectedCompany === 'all'
                  ? 'bg-apple-text text-white'
                  : 'bg-apple-bg text-apple-gray hover:text-apple-text'
              }`}
            >
              All Vendors ({CERTIFICATIONS.length})
            </button>
            {CERT_COMPANIES.map((comp) => {
              const cnt = CERTIFICATIONS.filter((c) => c.companyId === comp.id).length;
              return (
                <button
                  key={comp.id}
                  type="button"
                  onClick={() => setSelectedCompany(comp.id)}
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                    selectedCompany === comp.id
                      ? 'bg-apple-blue text-white'
                      : 'bg-apple-bg text-apple-gray hover:text-apple-text'
                  }`}
                >
                  {comp.name} ({cnt})
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-apple-gray" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search COF-C03, DP-600, Terraform..."
              className="w-full rounded-full border border-black/[0.08] bg-apple-bg/60 py-1.5 pl-8 pr-4 text-xs outline-none focus:border-apple-blue focus:bg-white"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 border-t border-black/[0.05] pt-3">
          <span className="mr-1 text-[11px] font-semibold uppercase tracking-wider text-apple-gray">Level:</span>
          {LEVELS.map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => setSelectedLevel(lvl)}
              className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                selectedLevel === lvl ? 'bg-apple-text text-white' : 'bg-apple-bg/70 text-apple-gray hover:text-apple-text'
              }`}
            >
              {lvl}
            </button>
          ))}
        </div>
      </section>

      {/* Company-Wise Sections */}
      {groupedCompanies.length === 0 ? (
        <div className="rounded-3xl border border-black/[0.06] bg-white p-12 text-center shadow-sm">
          <p className="text-sm font-semibold text-apple-text">No certifications match that filter.</p>
          <button
            type="button"
            onClick={() => {
              setSelectedCompany('all');
              setSelectedLevel('All');
              setQuery('');
            }}
            className="btn btn-primary mt-4 text-xs"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="space-y-10">
          {groupedCompanies.map(({ company, certs }) => (
            <section key={company.id} className="space-y-4">
              <div className="flex flex-col justify-between gap-3 rounded-3xl border border-black/[0.06] bg-white p-6 shadow-sm sm:flex-row sm:items-center">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className="inline-flex items-center gap-1.5 rounded-full bg-apple-bg px-3 py-1 text-[11px] font-bold uppercase tracking-wider"
                      style={{ color: company.badgeColor }}
                    >
                      <Building2 className="h-3.5 w-3.5" /> {company.name}
                    </span>
                    <span className="text-xs font-semibold text-apple-gray">
                      {certs.length} {certs.length === 1 ? 'Certification' : 'Certifications'}
                    </span>
                  </div>
                  <h2 className="mt-2 text-2xl font-semibold text-apple-text">{company.name} Certification Track</h2>
                  <p className="mt-1 text-xs text-apple-gray sm:text-sm">{company.tagline}</p>
                </div>

                <div className="rounded-2xl bg-apple-bg/75 px-4 py-3 text-xs font-medium text-apple-text sm:max-w-xs">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-apple-blue">
                    <Sparkles className="h-3.5 w-3.5" /> Progression Guide
                  </span>
                  <p className="mt-1 text-[11px] leading-relaxed text-apple-gray">{company.pathwayHint}</p>
                </div>
              </div>

              <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {certs.map((cert) => {
                  const prog = certProgressMap[cert.slug];
                  const hasProgress = Boolean(user && prog && (prog.answered > 0 || prog.modulesDone > 0));
                  return (
                    <div
                      key={cert.slug}
                      className="flex flex-col justify-between rounded-3xl border border-black/[0.06] bg-white p-6 shadow-sm transition hover:border-apple-blue/35 hover:shadow-md"
                    >
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                          <span
                            className="rounded-full bg-apple-bg px-2.5 py-0.5 font-mono font-bold"
                            style={{ color: company.badgeColor }}
                          >
                            {cert.examCode}
                          </span>
                          <span className="rounded-full bg-[#f2f4f8] px-2.5 py-0.5 font-semibold text-apple-text">
                            {cert.level}
                          </span>
                        </div>

                        <h3 className="mt-3 text-lg font-semibold leading-snug text-apple-text">{cert.title}</h3>
                        {cert.prerequisite && (
                          <p className="mt-1 text-[11px] font-medium text-[#b86e00]">{cert.prerequisite}</p>
                        )}
                        <p className="mt-2 text-xs leading-relaxed text-apple-gray">{cert.description}</p>

                        <div className="mt-4 flex flex-wrap gap-1.5">
                          {cert.domains.map((dom) => (
                            <span
                              key={dom.name}
                              className="rounded-full bg-apple-bg/70 px-2.5 py-0.5 text-[10px] font-medium text-apple-text"
                            >
                              {dom.name.split('&')[0].trim()} · {dom.weight}%
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="mt-5 space-y-3 border-t border-black/[0.05] pt-4">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-apple-gray">
                          <span className="inline-flex items-center gap-1">
                            <ShieldCheck className="h-3.5 w-3.5 text-apple-blue" /> {cert.mockQuestionCount}-Q Exam
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5" /> {cert.mockDurationMinutes} min
                          </span>
                          <span className="font-semibold text-apple-text">
                            Pass: {cert.passScaledTarget}/{cert.scaledMax}
                          </span>
                        </div>

                        {hasProgress && prog && (
                          <div className="flex items-center justify-between rounded-xl bg-[#f0f7ff] px-3 py-1.5 text-[11px] font-semibold text-apple-blue">
                            <span>{prog.answered} practiced</span>
                            {prog.bestPct > 0 && (
                              <span className="inline-flex items-center gap-1 text-[#248a3d]">
                                <CheckCircle2 className="h-3 w-3" /> Best: {prog.bestPct}%
                              </span>
                            )}
                          </div>
                        )}

                        <Link
                          to={`/certifications/${cert.slug}`}
                          className="btn btn-primary w-full justify-center !py-2.5 text-xs"
                        >
                          Open Exam Training <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
