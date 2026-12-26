import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Award,
  Check,
  CheckCircle2,
  Code2,
  Copy,
  Flame,
  GraduationCap,
  Printer,
  ShieldCheck,
  Target,
} from 'lucide-react';
import { useAuth } from '../lib/auth';
import { lessonKey, streak, useProgress } from '../lib/progress';
import { useCourses } from '../lib/videosCsv';
import { problems, pythonProblems, sqlProblems } from '../data/problems';
import { CERTIFICATIONS } from '../data/certifications';
import { loadCertStats } from './CertExam';
import { buildCurated2027Plan, loadPlannerProfile } from '../data/planner2027';
import { buildVerificationCode } from '../components/CertificateCard';
import { useSeo } from '../lib/seo';

export default function Portfolio() {
  useSeo({
    title: 'Verified Engineering Portfolio — Tech Journal',
    description: 'Shareable candidate learning portfolio covering completed tracks, coding/SQL problem mastery, and certification prep.',
    path: '/portfolio',
  });

  const user = useAuth();
  const p = useProgress();
  const { topics } = useCourses();
  const [copied, setCopied] = useState(false);

  const days = streak(p.days);
  const solvedSet = useMemo(() => new Set(p.solved), [p.solved]);
  const pySolved = useMemo(() => pythonProblems.filter((x) => solvedSet.has(x.id)).length, [solvedSet]);
  const sqlSolved = useMemo(() => sqlProblems.filter((x) => solvedSet.has(x.id)).length, [solvedSet]);

  const completedCourses = useMemo(
    () =>
      topics
        .map((t) => {
          const done = t.lessons.filter((l) => p.lessons.includes(lessonKey(t.slug, l.id))).length;
          return { topic: t, done, total: t.lessons.length, pct: t.lessons.length ? Math.round((done / t.lessons.length) * 100) : 0 };
        })
        .filter((x) => x.done > 0)
        .sort((a, b) => b.pct - a.pct),
    [topics, p.lessons],
  );

  const passedCerts = useMemo(() => {
    const out: Array<{ title: string; code: string; bestPct: number; answered: number }> = [];
    for (const c of CERTIFICATIONS) {
      const st = loadCertStats(c);
      const pcts = Object.values(st.setsCompleted).map((s) => s.pct);
      const bestPct = pcts.length ? Math.max(...pcts) : 0;
      const answered = Object.keys(st.answered).length;
      if (bestPct > 0 || answered > 0) {
        out.push({ title: c.shortTitle, code: c.examCode, bestPct, answered });
      }
    }
    return out;
  }, []);

  const planner = useMemo(() => loadPlannerProfile(user?.id), [user?.id]);
  const plan = useMemo(() => (planner ? buildCurated2027Plan(planner, topics) : null), [planner, topics]);

  const displayName = user?.name || 'Tech Journal Learner';
  const verificationId = buildVerificationCode(`${displayName}|${p.lessons.length}|${p.solved.length}|${days}`);

  const copyPortfolioUrl = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-8 py-8 pb-20">
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <Link to="/my-learning" className="inline-flex items-center gap-1.5 text-xs font-semibold text-apple-blue hover:underline">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to My Learning
        </Link>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => void copyPortfolioUrl()}
            className="inline-flex items-center gap-1.5 rounded-full bg-apple-bg px-4 py-2 text-xs font-semibold text-apple-text hover:bg-[#e5e5ea]"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-[#248a3d]" /> : <Copy className="h-3.5 w-3.5 text-apple-blue" />}
            {copied ? 'Link Copied' : 'Share Link'}
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="btn btn-primary !py-2 text-xs"
          >
            <Printer className="h-3.5 w-3.5" /> Print / Save PDF Portfolio
          </button>
        </div>
      </div>

      {/* Header Card */}
      <section className="holo-dark-panel overflow-hidden rounded-[2rem] border border-white/10 p-8 text-white sm:p-10">
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-[#7ee787]">
              <ShieldCheck className="h-3.5 w-3.5" /> Verified Engineering Transcript · {verificationId}
            </span>
            <h1 className="mt-4 text-3xl font-semibold sm:text-5xl">{displayName}</h1>
            <p className="mt-2 text-sm text-white/75">
              {plan ? plan.headline : user?.goal || 'Software & Data Engineering Candidate'}
            </p>
          </div>
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="rounded-2xl bg-white/[0.08] px-4 py-3">
              <Flame className="mx-auto h-4 w-4 text-[#ff9500]" />
              <p className="mt-1 text-xl font-bold">{days}d</p>
              <p className="text-[10px] text-white/65">Streak</p>
            </div>
            <div className="rounded-2xl bg-white/[0.08] px-4 py-3">
              <GraduationCap className="mx-auto h-4 w-4 text-[#56ccf2]" />
              <p className="mt-1 text-xl font-bold">{p.lessons.length}</p>
              <p className="text-[10px] text-white/65">Lessons</p>
            </div>
            <div className="rounded-2xl bg-white/[0.08] px-4 py-3">
              <Code2 className="mx-auto h-4 w-4 text-[#30d158]" />
              <p className="mt-1 text-xl font-bold">{p.solved.length}</p>
              <p className="text-[10px] text-white/65">Solved</p>
            </div>
          </div>
        </div>
      </section>

      {/* Coding & SQL Proof */}
      <section className="grid gap-5 md:grid-cols-2">
        <div className="rounded-3xl border border-black/[0.07] bg-white p-6 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wider text-apple-blue">Problem-Solving Mastery</p>
          <div className="mt-4 space-y-3 text-xs">
            <div className="flex items-center justify-between rounded-2xl bg-apple-bg/60 px-4 py-3">
              <span className="font-semibold text-apple-text">Algorithms (Python / JS / Rust)</span>
              <span className="font-mono font-bold text-apple-blue">{pySolved} / {pythonProblems.length}</span>
            </div>
            <div className="flex items-center justify-between rounded-2xl bg-apple-bg/60 px-4 py-3">
              <span className="font-semibold text-apple-text">Analytical SQL (DuckDB)</span>
              <span className="font-mono font-bold text-[#008c7a]">{sqlSolved} / {sqlProblems.length}</span>
            </div>
            <div className="flex items-center justify-between rounded-2xl bg-apple-bg/60 px-4 py-3">
              <span className="font-semibold text-apple-text">Total Verified Solutions</span>
              <span className="font-mono font-bold text-apple-text">{p.solved.length} / {problems.length}</span>
            </div>
          </div>
        </div>

        <div className="rounded-3xl border border-black/[0.07] bg-white p-6 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wider text-[#6d28d9]">Certification Practice &amp; Credentials</p>
          {passedCerts.length === 0 ? (
            <div className="mt-4 rounded-2xl bg-apple-bg/50 p-5 text-center text-xs text-apple-gray">
              <Award className="mx-auto mb-2 h-6 w-6 text-apple-gray" />
              Complete any vendor mock exam in Certifications to showcase your verified score here.
            </div>
          ) : (
            <div className="mt-4 space-y-2.5 text-xs">
              {passedCerts.map((c) => (
                <div key={c.code} className="flex items-center justify-between rounded-2xl bg-apple-bg/60 px-4 py-3">
                  <div>
                    <p className="font-semibold text-apple-text">{c.title}</p>
                    <p className="text-[11px] text-apple-gray">{c.code} · {c.answered} scenarios practiced</p>
                  </div>
                  <span className="rounded-full bg-[#e8f5e9] px-3 py-1 font-mono font-bold text-[#248a3d]">
                    Best: {c.bestPct}%
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Active & Completed Coursework */}
      <section className="rounded-3xl border border-black/[0.07] bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <p className="text-xs font-bold uppercase tracking-wider text-apple-blue">Coursework Transcript</p>
          {plan && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#e8f1fd] px-3 py-1 text-[11px] font-semibold text-apple-blue">
              <Target className="h-3 w-3" /> {plan.subheadline}
            </span>
          )}
        </div>
        {completedCourses.length === 0 ? (
          <p className="mt-4 text-xs text-apple-gray">No completed lessons recorded yet.</p>
        ) : (
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {completedCourses.map((c) => (
              <div key={c.topic.slug} className="flex items-center justify-between rounded-2xl bg-apple-bg/50 px-4 py-3 text-xs">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#248a3d]" />
                  <span className="font-semibold text-apple-text">{c.topic.title}</span>
                </div>
                <span className="font-mono font-bold text-apple-blue">{c.done}/{c.total} ({c.pct}%)</span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
