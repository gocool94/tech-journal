import { useState } from 'react';
import { createPortal } from 'react-dom';
import {
  BarChart3,
  Check,
  Copy,
  Download,
  Printer,
  Trophy,
  X,
} from 'lucide-react';
import { buildWeeklyDigestMarkdown, type WeeklyDigestSummary } from '../data/learningSport';

function DigestPaperCard({ digest }: { digest: WeeklyDigestSummary }) {
  const goalPct = Math.min(100, Math.round((digest.weeklyScoreXp / Math.max(1, digest.weeklyTargetXp)) * 100));

  return (
    <div
      className="bg-white text-[#111827]"
      style={{
        fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
        width: '100%',
        padding: '0.5in 0.55in',
        boxSizing: 'border-box',
      }}
    >
      <div
        style={{
          background: 'linear-gradient(135deg, #0b0d14 0%, #172038 100%)',
          color: '#ffffff',
          borderRadius: '18px',
          padding: '24px 28px',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
          <div>
            <div style={{ fontSize: '10pt', fontWeight: 700, color: '#56ccf2', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              Tech Journal · Weekly Engineering Digest
            </div>
            <h1 style={{ margin: '6px 0 0 0', fontSize: '20pt', fontWeight: 800, color: '#ffffff' }}>
              {digest.candidateName}
            </h1>
            <p style={{ margin: '4px 0 0 0', fontSize: '10pt', color: 'rgba(255,255,255,0.75)' }}>
              {digest.weekLabel} · {digest.divisionName}
            </p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '9pt', color: 'rgba(255,255,255,0.65)', textTransform: 'uppercase' }}>Season XP</div>
            <div style={{ fontSize: '22pt', fontWeight: 800, color: '#7ee787' }}>{digest.seasonXp.toLocaleString()}</div>
            <div style={{ fontSize: '9pt', color: '#93c5fd' }}>
              Weekly Goal: {goalPct}% ({digest.weeklyScoreXp}/{digest.weeklyTargetXp})
            </div>
          </div>
        </div>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
          gap: '12px',
          marginTop: '18px',
        }}
      >
        {[
          ['Study Streak', `${digest.streakDays} Days`],
          ['Lessons Finished', `${digest.lessonsDone} Lessons`],
          ['Coding & SQL Solved', `${digest.problemsSolved} Problems`],
          ['GitHub Commits', `${digest.githubCommits7d} (7d) · ${digest.githubCommits30d} (30d)`],
          ['Mock Interviews', `${digest.mockCount} Completed`],
          [
            'Competitive Coding',
            digest.leetcodeSolved !== undefined
              ? `LC ${digest.leetcodeSolved}${digest.codeforcesRating ? ` · CF ${digest.codeforcesRating}` : ''}`
              : digest.codeforcesRating
                ? `CF ${digest.codeforcesRating}`
                : 'Tech Journal Arena',
          ],
        ].map(([label, val]) => (
          <div
            key={label}
            style={{
              border: '1px solid #e2e8f0',
              borderRadius: '12px',
              padding: '12px 14px',
              backgroundColor: '#f8fafc',
            }}
          >
            <div style={{ fontSize: '8.5pt', fontWeight: 600, color: '#64748b', textTransform: 'uppercase' }}>{label}</div>
            <div style={{ fontSize: '12pt', fontWeight: 700, color: '#0f172a', marginTop: '4px' }}>{val}</div>
          </div>
        ))}
      </div>

      <div
        style={{
          marginTop: '18px',
          border: '1px solid #bfdbfe',
          backgroundColor: '#eff6ff',
          borderRadius: '14px',
          padding: '16px 18px',
        }}
      >
        <div style={{ fontSize: '9.5pt', fontWeight: 700, color: '#1d4ed8', textTransform: 'uppercase' }}>
          Next Week Gameplan &amp; Priorities
        </div>
        <ul style={{ margin: '8px 0 0 0', paddingLeft: '18px', fontSize: '10pt', lineHeight: 1.55, color: '#1e293b' }}>
          <li>
            <strong>Skill Bar to Attack Next:</strong> {digest.weakestSkillLabel}
          </li>
          <li>
            <strong>Top Recommended Drill:</strong> {digest.topFocusAction}
          </li>
          <li>
            <strong>Interview Readiness:</strong> {digest.nextInterviewSummary}
          </li>
        </ul>
      </div>
    </div>
  );
}

export default function WeeklyDigestModal({
  open,
  onClose,
  digest,
}: {
  open: boolean;
  onClose: () => void;
  digest: WeeklyDigestSummary;
}) {
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const handlePrintDigest = () => {
    const prevTitle = document.title;
    const styleId = 'tj-resume-print-page';
    let styleEl = document.getElementById(styleId) as HTMLStyleElement | null;
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = styleId;
      document.head.appendChild(styleEl);
    }
    styleEl.textContent = '@page { size: letter portrait; margin: 0; }';
    document.body.classList.add('tj-printing-resume');
    document.title = `${digest.candidateName.replace(/\s+/g, '_')}_Weekly_Digest`;
    const cleanup = () => {
      document.body.classList.remove('tj-printing-resume');
      document.title = prevTitle;
      window.removeEventListener('afterprint', cleanup);
    };
    window.addEventListener('afterprint', cleanup);
    window.setTimeout(() => {
      window.print();
      window.setTimeout(cleanup, 1200);
    }, 60);
  };

  const handleDownloadMd = () => {
    const md = buildWeeklyDigestMarkdown(digest);
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `TechJournal_Weekly_Digest_${new Date().toISOString().slice(0, 10)}.md`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleCopyShareText = async () => {
    const text = [
      `Weekly Tech Journal Engineering Recap (${digest.weekLabel})`,
      `• Division: ${digest.divisionName} (${digest.seasonXp.toLocaleString()} XP)`,
      `• Streak: ${digest.streakDays}d | Lessons: ${digest.lessonsDone} | Problems: ${digest.problemsSolved}`,
      `• GitHub Commits: ${digest.githubCommits7d} this week (${digest.githubCommits30d} in 30d)`,
      `• Next Focus: ${digest.topFocusAction}`,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-black/55 p-4 backdrop-blur-md"
      onClick={onClose}
    >
      {typeof document !== 'undefined' &&
        createPortal(
          <div className="tj-print-portal">
            <DigestPaperCard digest={digest} />
          </div>,
          document.body,
        )}

      <div
        onClick={(e) => e.stopPropagation()}
        className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-[2rem] border border-black/10 bg-white shadow-2xl"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/[0.06] px-6 py-4">
          <div className="flex items-center gap-2">
            <Trophy className="h-5 w-5 text-apple-blue" />
            <span className="text-sm font-semibold text-apple-text">Weekly PDF &amp; Shareable Progress Digest</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void handleCopyShareText()}
              className="inline-flex items-center gap-1.5 rounded-full bg-apple-bg px-3.5 py-1.5 text-xs font-semibold text-apple-text hover:bg-[#e5e5ea]"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-[#248a3d]" /> : <Copy className="h-3.5 w-3.5 text-apple-blue" />}
              {copied ? 'Copied Recap' : 'Copy Recap'}
            </button>
            <button
              type="button"
              onClick={handleDownloadMd}
              className="inline-flex items-center gap-1.5 rounded-full bg-apple-bg px-3.5 py-1.5 text-xs font-semibold text-apple-text hover:bg-[#e5e5ea]"
            >
              <Download className="h-3.5 w-3.5 text-[#008c7a]" /> .md
            </button>
            <button
              type="button"
              onClick={handlePrintDigest}
              className="btn btn-primary !py-1.5 text-xs"
            >
              <Printer className="h-3.5 w-3.5" /> Save PDF Digest
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close weekly digest"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-apple-bg text-apple-text hover:bg-[#e5e5ea]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="bg-[#f1f5f9] p-4 sm:p-6">
          <div className="overflow-hidden rounded-2xl border border-black/[0.07] bg-white shadow-md">
            <DigestPaperCard digest={digest} />
          </div>
          <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-apple-gray">
            <BarChart3 className="h-3.5 w-3.5 text-apple-blue" />
            Click <strong>Save PDF Digest</strong> and select <strong>Save as PDF</strong> for a clean 1-page printable scorecard.
          </p>
        </div>
      </div>
    </div>
  );
}
