import { useEffect, useState } from 'react';
import { Award, CheckCircle2, Lock, Share2, Sparkles, Users } from 'lucide-react';
import { useAuth } from '../lib/auth';
import type { Problem } from '../data/problems';

interface PeerSolutionRow {
  id: string;
  authorAlias: string;
  lang: string;
  runtimeMs: number | null;
  timeComplexity: string;
  spaceComplexity: string;
  code: string;
  note: string;
}

export default function PeerSolutionsPanel({
  problem,
  isSolved,
  currentCode,
  currentLang,
  isSql,
  lastRuntimeMs,
}: {
  problem: Problem;
  isSolved: boolean;
  currentCode: string;
  currentLang: string;
  isSql: boolean;
  lastRuntimeMs?: number;
}) {
  const user = useAuth();
  const [peerRows, setPeerRows] = useState<PeerSolutionRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [shareNote, setShareNote] = useState('');
  const [sharedOk, setSharedOk] = useState(false);
  const [sharing, setSharing] = useState(false);

  useEffect(() => {
    if (!isSolved) return;
    let cancelled = false;
    setLoading(true);
    fetch(`/api/learning/progress?include=peer_solutions&problemId=${encodeURIComponent(problem.id)}`, {
      credentials: 'include',
    })
      .then(async (res) => {
        if (!res.ok) return;
        const ct = res.headers.get('content-type') || '';
        if (!ct.includes('application/json')) return;
        const json = (await res.json()) as { solutions?: PeerSolutionRow[] };
        if (!cancelled && Array.isArray(json.solutions)) {
          setPeerRows(json.solutions);
        }
      })
      .catch(() => undefined)
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [isSolved, problem.id, sharedOk]);

  if (!isSolved) {
    return (
      <div className="rounded-2xl border border-dashed border-black/15 bg-[#f8f9fa] p-6 text-center">
        <Lock className="mx-auto h-7 w-7 text-apple-gray" />
        <h3 className="mt-2 text-sm font-semibold text-apple-text">
          Peer Solutions Locked Until Solved
        </h3>
        <p className="mx-auto mt-1 max-w-xs text-xs text-apple-gray">
          Pass all test cases on <strong>{problem.title}</strong> to unlock community benchmarks &amp; clean optimal solutions from peers.
        </p>
      </div>
    );
  }

  const handleShareMine = async () => {
    if (sharing || !currentCode.trim()) return;
    setSharing(true);
    const alias = user?.name ? `${user.name.split(' ')[0]} ${user.name.split(' ')[1]?.[0] ?? ''}.`.trim() : 'TechJournal Peer';
    try {
      const res = await fetch('/api/learning/progress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          action: 'share_solution',
          problemId: problem.id,
          lang: isSql ? 'sql' : currentLang,
          runtimeMs: typeof lastRuntimeMs === 'number' ? Number(lastRuntimeMs.toFixed(2)) : null,
          timeComplexity: 'Optimal',
          spaceComplexity: 'Clean',
          code: currentCode,
          note: shareNote.trim() || `Clean ${isSql ? 'DuckDB SQL' : currentLang.toUpperCase()} approach`,
          authorAlias: alias,
        }),
      });
      if (res.ok) {
        setSharedOk(true);
        setShareNote('');
      }
    } catch {
      // ignore offline error
    }
    setSharing(false);
  };

  const baselineCode = isSql ? problem.hint || problem.starterSql : problem.solutionPy;

  return (
    <div className="space-y-4 text-xs">
      {/* Share Your Solution Box */}
      <div className="rounded-2xl border border-[#86efac] bg-[#f0fdf4] p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 font-bold text-[#166534]">
            <Share2 className="h-3.5 w-3.5" /> Share Your Accepted Solution With Peers
          </span>
          {sharedOk && (
            <span className="inline-flex items-center gap-1 font-bold text-[#248a3d]">
              <CheckCircle2 className="h-3.5 w-3.5" /> Published!
            </span>
          )}
        </div>
        <div className="mt-2 flex gap-2">
          <input
            type="text"
            value={shareNote}
            onChange={(e) => setShareNote(e.target.value)}
            placeholder="One-line takeaway (e.g. Single-pass HashMap O(N))..."
            className="min-w-0 flex-1 rounded-xl border border-black/10 bg-white px-3 py-1.5 text-xs outline-none focus:border-[#248a3d]"
          />
          <button
            type="button"
            onClick={() => void handleShareMine()}
            disabled={sharing}
            className="rounded-xl bg-[#248a3d] px-3.5 py-1.5 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-50"
          >
            {sharing ? 'Sharing...' : 'Publish'}
          </button>
        </div>
      </div>

      {/* Community Submissions */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 font-bold uppercase tracking-wider text-apple-gray">
            <Users className="h-3.5 w-3.5 text-apple-blue" /> Community Peer Solutions ({peerRows.length})
          </span>
          {loading && <span className="text-[11px] text-apple-gray">Loading...</span>}
        </div>

        {peerRows.map((row) => (
          <div key={row.id} className="rounded-2xl border border-black/[0.07] bg-white p-3.5 shadow-2xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Award className="h-3.5 w-3.5 text-apple-blue" />
                <span className="font-bold text-apple-text">{row.authorAlias}</span>
                <span className="rounded-full bg-apple-bg px-2 py-0.5 font-mono text-[10px] uppercase">
                  {row.lang}
                </span>
              </div>
              {row.runtimeMs !== null && (
                <span className="rounded-full bg-[#e8f1fd] px-2 py-0.5 font-mono text-[10px] font-bold text-apple-blue">
                  {row.runtimeMs}ms
                </span>
              )}
            </div>
            {row.note && <p className="mt-1.5 text-[11px] text-apple-gray">{row.note}</p>}
            <pre className="mt-2 max-h-48 overflow-auto rounded-xl bg-[#141417] p-3 font-mono text-[11px] text-white/90">
              {row.code}
            </pre>
          </div>
        ))}

        {baselineCode && (
          <div className="rounded-2xl border border-black/[0.07] bg-[#f8fafc] p-3.5">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 font-bold text-apple-text">
                <Sparkles className="h-3.5 w-3.5 text-[#7c3aed]" /> Staff Editorial Reference ({isSql ? 'SQL' : 'Python 3'})
              </span>
              <span className="rounded-full bg-[#e8f5e9] px-2 py-0.5 text-[10px] font-bold text-[#248a3d]">
                Verified Optimal
              </span>
            </div>
            <pre className="mt-2 max-h-56 overflow-auto rounded-xl bg-[#0e111b] p-3 font-mono text-[11px] text-[#e2e8f0]">
              {baselineCode}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}
