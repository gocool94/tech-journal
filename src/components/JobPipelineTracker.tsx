import { useEffect, useMemo, useState } from 'react';
import {
  Briefcase,
  Calculator,
  Calendar,
  ExternalLink,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { loadResumesWorkspace } from '../data/resumeBuilder';
import {
  JOB_STAGES,
  computeOfferBreakdown,
  loadJobPipelineState,
  saveJobPipelineState,
  type JobApplicationItem,
  type JobPipelineState,
  type JobStage,
  type OfferDetails,
} from '../data/jobPipeline';

function formatMoney(currency: 'USD' | 'INR', n: number): string {
  if (currency === 'INR') {
    const lakhs = n / 100_000;
    return lakhs >= 1 ? `₹${lakhs.toFixed(1)}L` : `₹${n.toLocaleString('en-IN')}`;
  }
  return `$${n.toLocaleString('en-US')}`;
}

export default function JobPipelineTracker({ userId }: { userId?: string | null }) {
  const [pipeline, setPipeline] = useState<JobPipelineState>(() => loadJobPipelineState(userId));
  const [viewTab, setViewTab] = useState<'crm' | 'offers'>('crm');
  const [targetLevel, setTargetLevel] = useState<'L3' | 'L4' | 'L5'>('L4');
  const [stageFilter, setStageFilter] = useState<'ALL' | JobStage>('ALL');
  const [showAdd, setShowAdd] = useState(false);

  // Add application draft
  const [company, setCompany] = useState('');
  const [role, setRole] = useState('');
  const [location, setLocation] = useState('Remote / Hybrid');
  const [stage, setStage] = useState<JobStage>('Applied');
  const [resumeVersion, setResumeVersion] = useState('');
  const [jdMatch, setJdMatch] = useState('85');
  const [jobUrl, setJobUrl] = useState('');
  const [notes, setNotes] = useState('');

  // Standalone Offer Total-Comp Comparator Calculator
  const [offerA, setOfferA] = useState<OfferDetails>({
    currency: 'USD',
    baseAnnual: 155000,
    bonusAnnual: 20000,
    totalEquity4Yr: 160000,
    signOnYear1: 25000,
  });
  const [offerB, setOfferB] = useState<OfferDetails>({
    currency: 'USD',
    baseAnnual: 168000,
    bonusAnnual: 15000,
    totalEquity4Yr: 90000,
    signOnYear1: 10000,
  });

  useEffect(() => {
    const refresh = () => setPipeline(loadJobPipelineState(userId));
    window.addEventListener('tj:workspace-synced', refresh);
    return () => window.removeEventListener('tj:workspace-synced', refresh);
  }, [userId]);

  const resumeVersions = useMemo(
    () => loadResumesWorkspace(userId).resumes.map((r) => r.versionName),
    [userId],
  );

  const commit = (next: JobPipelineState) => {
    setPipeline(next);
    saveJobPipelineState(next, userId);
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!company.trim() || !role.trim()) return;
    const item: JobApplicationItem = {
      id: `job-${Date.now().toString(36)}`,
      company: company.trim(),
      role: role.trim(),
      location: location.trim() || 'Remote',
      stage,
      resumeVersion: resumeVersion || resumeVersions[0] || 'Default Resume',
      jdMatchPct: Math.min(100, Math.max(0, Number(jdMatch) || 80)),
      jobUrl: jobUrl.trim() || undefined,
      notes: notes.trim() || undefined,
      updatedAt: new Date().toISOString(),
    };
    commit({ items: [item, ...pipeline.items] });
    setCompany('');
    setRole('');
    setNotes('');
    setJobUrl('');
    setShowAdd(false);
  };

  const visibleItems =
    stageFilter === 'ALL' ? pipeline.items : pipeline.items.filter((i) => i.stage === stageFilter);

  const calcA = computeOfferBreakdown(offerA);
  const calcB = computeOfferBreakdown(offerB);

  return (
    <div className="space-y-5">
      {/* Sub-tab Switcher (Keeps Job CRM & Offers Uncluttered) */}
      <div className="flex flex-wrap items-center gap-2 rounded-3xl border border-black/[0.07] bg-white p-2.5 shadow-xs">
        <button
          type="button"
          onClick={() => setViewTab('crm')}
          className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2 text-xs font-semibold transition sm:text-sm ${
            viewTab === 'crm' ? 'bg-apple-text text-white shadow-xs' : 'text-apple-gray hover:text-apple-text'
          }`}
        >
          <Briefcase className="h-4 w-4" /> Applications CRM ({pipeline.items.length})
        </button>
        <button
          type="button"
          onClick={() => setViewTab('offers')}
          className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2 text-xs font-semibold transition sm:text-sm ${
            viewTab === 'offers' ? 'bg-apple-text text-white shadow-xs' : 'text-apple-gray hover:text-apple-text'
          }`}
        >
          <Calculator className="h-4 w-4" /> Offers &amp; Comp Negotiation
        </button>
      </div>

      {/* Header + Stage Counts */}
      {viewTab === 'crm' && (
      <section className="rounded-[2rem] border border-black/[0.08] bg-white p-6 shadow-sm sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-black/[0.06] pb-5">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#e8f1fd] text-apple-blue">
              <Briefcase className="h-5 w-5" />
            </div>
            <div>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#e8f5e9] px-2.5 py-0.5 text-[10.5px] font-bold uppercase tracking-wider text-[#248a3d]">
                <Sparkles className="h-3 w-3" /> Teal-Style Job CRM · Cloud Synced
              </span>
              <h2 className="mt-1 text-2xl font-semibold text-apple-text">
                Application Pipeline &amp; Resume Version Tracker
              </h2>
              <p className="mt-0.5 text-xs text-apple-gray">
                Track every role applied, exact Resume Version submitted, JD match %, and interview progression.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowAdd((v) => !v)}
            className="btn btn-primary !py-2.5 text-xs"
          >
            <Plus className="h-4 w-4" />
            {showAdd ? 'Close Form' : 'Add Application'}
          </button>
        </div>

        {/* Stage Pills */}
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setStageFilter('ALL')}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
              stageFilter === 'ALL' ? 'bg-apple-text text-white' : 'bg-apple-bg text-apple-gray hover:text-apple-text'
            }`}
          >
            All ({pipeline.items.length})
          </button>
          {JOB_STAGES.map((st) => {
            const count = pipeline.items.filter((i) => i.stage === st).length;
            return (
              <button
                key={st}
                type="button"
                onClick={() => setStageFilter(st)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  stageFilter === st
                    ? 'bg-apple-blue text-white'
                    : 'bg-apple-bg text-apple-gray hover:text-apple-text'
                }`}
              >
                {st} ({count})
              </button>
            );
          })}
        </div>

        {showAdd && (
          <form onSubmit={handleAdd} className="mt-5 grid gap-3 rounded-3xl border border-apple-blue/25 bg-[#f0f7ff]/60 p-5 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="text-[11px] font-semibold text-apple-gray">Company *</label>
              <input
                type="text"
                required
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="e.g. Stripe / Amazon"
                className="mt-1 w-full rounded-xl border border-black/10 bg-white px-3 py-2 text-xs outline-none focus:border-apple-blue"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-apple-gray">Role Title *</label>
              <input
                type="text"
                required
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="e.g. Backend SWE II"
                className="mt-1 w-full rounded-xl border border-black/10 bg-white px-3 py-2 text-xs outline-none focus:border-apple-blue"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-apple-gray">Stage</label>
              <select
                value={stage}
                onChange={(e) => setStage(e.target.value as JobStage)}
                className="mt-1 w-full rounded-xl border border-black/10 bg-white px-3 py-2 text-xs outline-none focus:border-apple-blue"
              >
                {JOB_STAGES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-[11px] font-semibold text-apple-gray">Resume Version Used</label>
              <select
                value={resumeVersion || resumeVersions[0] || ''}
                onChange={(e) => setResumeVersion(e.target.value)}
                className="mt-1 w-full rounded-xl border border-black/10 bg-white px-3 py-2 text-xs outline-none focus:border-apple-blue"
              >
                {resumeVersions.map((rv) => (
                  <option key={rv} value={rv}>
                    {rv}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-[11px] font-semibold text-apple-gray">JD Match %</label>
              <input
                type="number"
                min={0}
                max={100}
                value={jdMatch}
                onChange={(e) => setJdMatch(e.target.value)}
                className="mt-1 w-full rounded-xl border border-black/10 bg-white px-3 py-2 text-xs outline-none focus:border-apple-blue"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-apple-gray">Location</label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="mt-1 w-full rounded-xl border border-black/10 bg-white px-3 py-2 text-xs outline-none focus:border-apple-blue"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="text-[11px] font-semibold text-apple-gray">Recruiter / Prep Notes</label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Referral details, recruiter feedback, or OA deadline..."
                className="mt-1 w-full rounded-xl border border-black/10 bg-white px-3 py-2 text-xs outline-none focus:border-apple-blue"
              />
            </div>
            <div className="flex items-end">
              <button type="submit" className="btn btn-primary w-full !py-2 text-xs">
                Save to Pipeline
              </button>
            </div>
          </form>
        )}

        {/* Application Rows Grid */}
        <div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {visibleItems.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between gap-3 rounded-2xl border border-black/[0.08] bg-apple-bg/35 p-4"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-base font-bold text-apple-text">{item.company}</span>
                      {typeof item.jdMatchPct === 'number' && (
                        <span className="rounded-full bg-[#e8f5e9] px-2 py-0.5 font-mono text-[10px] font-bold text-[#248a3d]">
                          {item.jdMatchPct}% JD
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-semibold text-apple-blue">{item.role}</p>
                    <p className="text-[11px] text-apple-gray">{item.location}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => commit({ items: pipeline.items.filter((x) => x.id !== item.id) })}
                    className="rounded p-1 text-apple-gray hover:text-[#d70015]"
                    title="Delete application"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-1.5 text-[10.5px]">
                  <span className="rounded-full bg-white px-2.5 py-0.5 font-medium text-apple-text shadow-2xs">
                    Resume: {item.resumeVersion}
                  </span>
                  {item.nextRoundDate && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#fff4e0] px-2 py-0.5 font-semibold text-[#b45309]">
                      <Calendar className="h-3 w-3" /> {item.nextRoundDate}
                    </span>
                  )}
                </div>

                {item.notes && <p className="mt-2 text-[11px] leading-snug text-apple-gray">{item.notes}</p>}
              </div>

              <div className="flex items-center justify-between gap-2 border-t border-black/[0.06] pt-2.5">
                <select
                  value={item.stage}
                  onChange={(e) =>
                    commit({
                      items: pipeline.items.map((x) =>
                        x.id === item.id
                          ? { ...x, stage: e.target.value as JobStage, updatedAt: new Date().toISOString() }
                          : x,
                      ),
                    })
                  }
                  className="rounded-xl border border-black/10 bg-white px-2.5 py-1 text-xs font-semibold text-apple-text outline-none focus:border-apple-blue"
                >
                  {JOB_STAGES.map((st) => (
                    <option key={st} value={st}>
                      Stage: {st}
                    </option>
                  ))}
                </select>
                {item.jobUrl && (
                  <a
                    href={item.jobUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-apple-blue hover:underline"
                  >
                    Posting <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>
      )}

      {/* Total Comp & Equity Offer Comparator + Negotiation Readiness */}
      {viewTab === 'offers' && (
      <section className="rounded-[2rem] border border-black/[0.08] bg-white p-6 shadow-sm sm:p-7">
        <div className="flex items-center gap-2.5 border-b border-black/[0.06] pb-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#f3e8ff] text-[#6d28d9]">
            <Calculator className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-apple-text">
              Total Compensation &amp; Offer Comparator (4-Year RSU Breakdown)
            </h3>
            <p className="text-xs text-apple-gray">
              Compare Year-1 TC vs Recurring Annual TC cleanly when evaluating multiple job offers.
            </p>
          </div>
        </div>

        <div className="mt-5 grid gap-5 lg:grid-cols-2">
          {([
            ['Offer A (e.g. Big Tech)', offerA, setOfferA, calcA],
            ['Offer B (e.g. High-Growth Startup)', offerB, setOfferB, calcB],
          ] as const).map(([title, offer, setOffer, calc]) => (
            <div key={title} className="space-y-3 rounded-2xl border border-black/[0.07] bg-apple-bg/35 p-5">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-apple-text">{title}</h4>
                <select
                  value={offer.currency}
                  onChange={(e) => setOffer({ ...offer, currency: e.target.value as 'USD' | 'INR' })}
                  className="rounded-lg border border-black/10 bg-white px-2.5 py-1 text-xs font-semibold"
                >
                  <option value="USD">USD ($)</option>
                  <option value="INR">INR (₹)</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div>
                  <label className="text-[11px] font-semibold text-apple-gray">Annual Base Salary</label>
                  <input
                    type="number"
                    value={offer.baseAnnual}
                    onChange={(e) => setOffer({ ...offer, baseAnnual: Number(e.target.value) })}
                    className="mt-1 w-full rounded-xl border border-black/10 bg-white px-3 py-1.5 font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-apple-gray">Annual Target Bonus</label>
                  <input
                    type="number"
                    value={offer.bonusAnnual}
                    onChange={(e) => setOffer({ ...offer, bonusAnnual: Number(e.target.value) })}
                    className="mt-1 w-full rounded-xl border border-black/10 bg-white px-3 py-1.5 font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-apple-gray">4-Year Equity Grant</label>
                  <input
                    type="number"
                    value={offer.totalEquity4Yr}
                    onChange={(e) => setOffer({ ...offer, totalEquity4Yr: Number(e.target.value) })}
                    className="mt-1 w-full rounded-xl border border-black/10 bg-white px-3 py-1.5 font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-apple-gray">Year-1 Sign-On Bonus</label>
                  <input
                    type="number"
                    value={offer.signOnYear1}
                    onChange={(e) => setOffer({ ...offer, signOnYear1: Number(e.target.value) })}
                    className="mt-1 w-full rounded-xl border border-black/10 bg-white px-3 py-1.5 font-mono text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 rounded-2xl bg-[#0e111b] p-3.5 text-white">
                <div>
                  <p className="text-[10px] text-white/60">Year-1 TC</p>
                  <p className="font-mono text-sm font-bold text-[#7ee787]">
                    {formatMoney(offer.currency, calc.year1Total)}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] text-white/60">Annual Recurring</p>
                  <p className="font-mono text-sm font-bold text-[#56ccf2]">
                    {formatMoney(offer.currency, calc.recurringAnnual)}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] text-white/60">Equity / Yr</p>
                  <p className="font-mono text-sm font-bold text-white">
                    {formatMoney(offer.currency, calc.annualEquity)}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Role Leveling & Negotiation Counter-Offer Guidance */}
        <div className="mt-6 rounded-2xl border border-black/[0.07] bg-apple-bg/45 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-bold text-apple-text">
                Goal-Based Leveling &amp; Counter-Offer Benchmark
              </p>
              <p className="text-[11px] text-apple-gray">
                Select target engineering level to inspect market TC bands &amp; recommended counter-ask (+12% base/equity headroom).
              </p>
            </div>
            <div className="flex gap-1.5">
              {([
                ['L3', 'L3 / New Grad ($165k–$215k)'],
                ['L4', 'L4 / Mid SWE ($235k–$310k)'],
                ['L5', 'L5 / Senior ($340k–$460k)'],
              ] as const).map(([lvl, label]) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setTargetLevel(lvl)}
                  className={`rounded-full px-3 py-1 text-[11px] font-bold transition ${
                    targetLevel === lvl ? 'bg-apple-blue text-white' : 'bg-white text-apple-gray hover:text-apple-text'
                  }`}
                >
                  {label.split(' ')[0]}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl bg-white p-3 text-xs">
              <p className="text-[10px] font-bold uppercase text-apple-gray">Market Target Band</p>
              <p className="mt-1 font-bold text-apple-text">
                {targetLevel === 'L3'
                  ? '$165k – $215k TC (USD) / ₹22L–₹38L (IN)'
                  : targetLevel === 'L4'
                    ? '$235k – $310k TC (USD) / ₹42L–₹68L (IN)'
                    : '$340k – $460k+ TC (USD) / ₹75L–₹1.2Cr (IN)'}
              </p>
            </div>
            <div className="rounded-xl bg-white p-3 text-xs">
              <p className="text-[10px] font-bold uppercase text-apple-gray">Suggested Counter-Offer (Offer A +12%)</p>
              <p className="mt-1 font-mono font-bold text-[#248a3d]">
                {formatMoney(offerA.currency, Math.round(calcA.year1Total * 1.12))} Year-1
              </p>
            </div>
            <div className="rounded-xl bg-white p-3 text-xs">
              <p className="text-[10px] font-bold uppercase text-apple-gray">Offer Delta (A vs B Recurring)</p>
              <p className="mt-1 font-mono font-bold text-apple-blue">
                {calcA.recurringAnnual >= calcB.recurringAnnual ? 'Offer A +' : 'Offer B +'}
                {formatMoney(offerA.currency, Math.abs(calcA.recurringAnnual - calcB.recurringAnnual))}/yr
              </p>
            </div>
          </div>
        </div>
      </section>
      )}
    </div>
  );
}
