import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  FileCode2,
  GitPullRequest,
  Play,
  Sparkles,
  Terminal,
  XCircle,
} from 'lucide-react';
import { PR_REVIEW_LABS } from '../data/prReviewLabs';

export default function MultiFilePrLab() {
  const [labId, setLabId] = useState<string>(PR_REVIEW_LABS[0].id);
  const activeLab = PR_REVIEW_LABS.find((l) => l.id === labId) ?? PR_REVIEW_LABS[0];

  const [filePath, setFilePath] = useState<string>(activeLab.files[0]?.path ?? '');
  const [rootPick, setRootPick] = useState<Record<string, number>>({});
  const [patchPick, setPatchPick] = useState<Record<string, number>>({});
  const [tested, setTested] = useState<Record<string, boolean>>({});

  const selectLab = (id: string) => {
    const found = PR_REVIEW_LABS.find((x) => x.id === id) ?? PR_REVIEW_LABS[0];
    setLabId(id);
    setFilePath(found.files[0]?.path ?? '');
  };

  const currentFile =
    activeLab.files.find((f) => f.path === filePath) ?? activeLab.files[0];
  const rPick = rootPick[activeLab.id];
  const pPick = patchPick[activeLab.id];
  const hasRunTests = Boolean(tested[activeLab.id]);

  const rootCorrect = rPick !== undefined && activeLab.rootCauseOptions[rPick]?.correct;
  const patchCorrect = pPick !== undefined && activeLab.patchOptions[pPick]?.correct;
  const allPassed = Boolean(hasRunTests && rootCorrect && patchCorrect);

  return (
    <div className="space-y-6 rounded-3xl border border-black/[0.08] bg-white p-5 shadow-sm sm:p-7">
      {/* Top Header + Lab Selector */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-black/[0.06] pb-5">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f3e8ff] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#6d28d9]">
            <GitPullRequest className="h-3.5 w-3.5" /> Multi-File Bug Hunt &amp; PR Review Labs
          </span>
          <h2 className="mt-2 text-2xl font-semibold text-apple-text">
            Debug Multi-File Production Incidents Under Review
          </h2>
          <p className="mt-1 text-xs text-apple-gray">
            Inspect failing test logs, switch across virtual repository files, pinpoint the exact root cause, and approve the safe PR diff.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {PR_REVIEW_LABS.map((lab, idx) => (
            <button
              key={lab.id}
              type="button"
              onClick={() => selectLab(lab.id)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                activeLab.id === lab.id
                  ? 'bg-apple-text text-white'
                  : 'bg-apple-bg text-apple-gray hover:text-apple-text'
              }`}
            >
              PR #{idx + 1}: {lab.title.split(' ').slice(0, 2).join(' ')}
            </button>
          ))}
        </div>
      </div>

      {/* PR Summary + Failing Log */}
      <div className="grid gap-4 lg:grid-cols-12">
        <div className="rounded-2xl border border-black/[0.06] bg-apple-bg/40 p-4 text-xs lg:col-span-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-white px-2.5 py-0.5 font-bold text-apple-blue shadow-2xs">
              {activeLab.companyTag}
            </span>
            <span className="rounded-full bg-[#fff3e0] px-2.5 py-0.5 font-bold text-[#c93400]">
              {activeLab.difficulty}
            </span>
            <span className="font-semibold text-apple-gray">{activeLab.domain}</span>
          </div>
          <h3 className="mt-2 text-base font-bold text-apple-text">{activeLab.title}</h3>
          <p className="mt-1 leading-relaxed text-apple-gray">{activeLab.prSummary}</p>
        </div>

        <div className="rounded-2xl border border-[#fca5a5] bg-[#141417] p-4 text-xs text-white lg:col-span-6">
          <div className="flex items-center gap-1.5 font-mono text-[11px] font-bold text-[#ff8fa3]">
            <Terminal className="h-3.5 w-3.5" /> Failing CI / Production Output
          </div>
          <pre className="mt-2 whitespace-pre-wrap font-mono text-[11.5px] leading-relaxed text-[#fecaca]">
            {activeLab.failingTestOutput}
          </pre>
        </div>
      </div>

      {/* Interactive Virtual Repo File Explorer + Code Viewer */}
      <div className="overflow-hidden rounded-2xl border border-black/[0.1] bg-[#0e111b]">
        <div className="flex flex-wrap items-center gap-1 border-b border-white/10 bg-[#161b2a] px-3 py-2">
          {activeLab.files.map((f) => {
            const active = currentFile?.path === f.path;
            return (
              <button
                key={f.path}
                type="button"
                onClick={() => setFilePath(f.path)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 font-mono text-xs font-semibold transition ${
                  active ? 'bg-apple-blue text-white' : 'text-white/70 hover:bg-white/10 hover:text-white'
                }`}
              >
                <FileCode2 className="h-3.5 w-3.5" />
                {f.path}
              </button>
            );
          })}
        </div>
        {currentFile && (
          <pre className="max-h-72 overflow-auto p-4 font-mono text-xs leading-6 text-[#e2e8f0]">
            {currentFile.content}
          </pre>
        )}
      </div>

      {/* Step 1 Root Cause + Step 2 PR Fix Patch */}
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="space-y-3 rounded-2xl border border-black/[0.07] bg-apple-bg/30 p-4">
          <p className="text-xs font-bold uppercase tracking-wider text-apple-blue">
            Step 1: Pinpoint Root Cause Line
          </p>
          <p className="text-xs font-semibold text-apple-text">{activeLab.rootCauseQuestion}</p>
          <div className="space-y-2">
            {activeLab.rootCauseOptions.map((opt, idx) => {
              const picked = rPick === idx;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setRootPick((prev) => ({ ...prev, [activeLab.id]: idx }))}
                  className={`w-full rounded-xl border p-3 text-left text-xs transition ${
                    picked
                      ? 'border-apple-blue bg-[#f0f7ff] ring-2 ring-apple-blue/20'
                      : 'border-black/[0.07] bg-white hover:bg-apple-bg/50'
                  }`}
                >
                  <p className="font-mono text-[11px] font-bold text-apple-blue">{opt.fileAndLine}</p>
                  <p className="mt-1 leading-relaxed text-apple-text">{opt.explanation}</p>
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-3 rounded-2xl border border-black/[0.07] bg-apple-bg/30 p-4">
          <p className="text-xs font-bold uppercase tracking-wider text-[#6d28d9]">
            Step 2: Approve Production Fix Diff
          </p>
          <p className="text-xs font-semibold text-apple-text">{activeLab.patchQuestion}</p>
          <div className="space-y-2">
            {activeLab.patchOptions.map((opt, idx) => {
              const picked = pPick === idx;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setPatchPick((prev) => ({ ...prev, [activeLab.id]: idx }))}
                  className={`w-full rounded-xl border p-3 text-left text-xs transition ${
                    picked
                      ? 'border-[#6d28d9] bg-[#faf5ff] ring-2 ring-[#6d28d9]/20'
                      : 'border-black/[0.07] bg-white hover:bg-apple-bg/50'
                  }`}
                >
                  <p className="font-semibold text-apple-text">{opt.label}</p>
                  <pre className="mt-2 overflow-x-auto rounded-lg bg-[#0e111b] p-2.5 font-mono text-[10.5px] text-[#7ee787]">
                    {opt.diffPreview}
                  </pre>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Run Verification Suite */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-black/[0.06] pt-4">
        <div className="text-xs text-apple-gray">
          {rPick !== undefined && pPick !== undefined
            ? 'Both audit steps selected — run CI suite to verify PR fix.'
            : 'Select a Root Cause and Fix Diff above, then run tests.'}
        </div>
        <button
          type="button"
          disabled={rPick === undefined || pPick === undefined}
          onClick={() => setTested((prev) => ({ ...prev, [activeLab.id]: true }))}
          className="btn btn-primary !py-2.5 text-xs disabled:opacity-50"
        >
          <Play className="h-3.5 w-3.5" /> Run CI Verification Suite
        </button>
      </div>

      {hasRunTests && (
        <div
          className={`rounded-2xl border p-4 text-xs ${
            allPassed
              ? 'border-[#86efac] bg-[#f0fdf4] text-[#14532d]'
              : 'border-[#fca5a5] bg-[#fef2f2] text-[#991b1b]'
          }`}
        >
          <div className="flex items-center gap-2 font-bold">
            {allPassed ? (
              <>
                <CheckCircle2 className="h-4 w-4 text-[#248a3d]" />
                PR Approved · CI Tests Passed!
              </>
            ) : (
              <>
                {!rootCorrect ? <XCircle className="h-4 w-4" /> : <AlertTriangle className="h-4 w-4" />}
                {!rootCorrect
                  ? 'Root cause mismatch — re-read the failing test output & race condition line.'
                  : 'PR patch still fails concurrency/performance invariants — choose the atomic or batched fix.'}
              </>
            )}
          </div>
          {allPassed && (
            <p className="mt-1.5 flex items-start gap-1.5 leading-relaxed">
              <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#248a3d]" />
              <span>
                <strong>Staff Takeaway:</strong> {activeLab.takeaway}
              </span>
            </p>
          )}
        </div>
      )}
    </div>
  );
}
