import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  Code2,
  Download,
  Hash,
  Plus,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { loadLearningCalendar } from '../data/learningCalendar';
import { useMistakeLedger } from '../lib/mistakeLedger';
import {
  addVaultNote,
  aggregateKnowledgeVault,
  deleteVaultNote,
  exportKnowledgeVaultMarkdown,
  useVaultNotes,
  type UnifiedVaultNote,
} from '../lib/knowledgeVault';

export default function KnowledgeVaultHub({ userId }: { userId?: string | null }) {
  const vaultNotes = useVaultNotes(userId);
  const mistakes = useMistakeLedger(userId);
  const calState = useMemo(() => loadLearningCalendar(userId), [userId]);

  const allNotes = useMemo(
    () => aggregateKnowledgeVault({ vaultNotes, calState, mistakes }),
    [vaultNotes, calState, mistakes],
  );

  const [query, setQuery] = useState('');
  const [sourceFilter, setSourceFilter] = useState<'all' | UnifiedVaultNote['source']>('all');
  const [activeTag, setActiveTag] = useState<string>('ALL');

  const [addOpen, setAddOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [tagsRaw, setTagsRaw] = useState('dsa, cheat-sheet');
  const [body, setBody] = useState('');
  const [codeSnippet, setCodeSnippet] = useState('');

  const topTags = useMemo(() => {
    const counts = new Map<string, number>();
    for (const n of allNotes) {
      for (const t of n.tags) counts.set(t, (counts.get(t) ?? 0) + 1);
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([t]) => t);
  }, [allNotes]);

  const visibleNotes = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allNotes.filter((n) => {
      if (sourceFilter !== 'all' && n.source !== sourceFilter) return false;
      if (activeTag !== 'ALL' && !n.tags.includes(activeTag)) return false;
      if (q) {
        const hay = `${n.title} ${n.body} ${n.tags.join(' ')} ${n.codeSnippet || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [allNotes, query, sourceFilter, activeTag]);

  const handleSaveNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() && !body.trim()) return;
    addVaultNote(
      {
        title: title.trim() || 'Concept Cheat Sheet',
        tags: tagsRaw.split(','),
        body,
        codeSnippet,
      },
      userId,
    );
    setTitle('');
    setBody('');
    setCodeSnippet('');
    setAddOpen(false);
  };

  const handleExportMd = () => {
    const md = exportKnowledgeVaultMarkdown(allNotes);
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `TechJournal-Knowledge-Vault-${new Date().toISOString().slice(0, 10)}.md`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="space-y-5 rounded-3xl border border-black/[0.07] bg-white p-5 shadow-xs sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-black/[0.06] pb-4">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#e8f1fd] text-apple-blue">
            <BookOpen className="h-5 w-5" />
          </span>
          <div>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#e8f5e9] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#248a3d]">
              <Sparkles className="h-3 w-3" /> Second Brain · Obsidian / Notion Ready
            </span>
            <h2 className="mt-1 text-xl font-bold text-apple-text">
              Unified Concept Vault &amp; Cheat Sheets ({allNotes.length})
            </h2>
            <p className="text-xs text-apple-gray">
              Automatically unifies your Calendar daily takeaways, Company prep notes, Mistake prevention rules, and custom snippets.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setAddOpen((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-full bg-apple-blue px-4 py-2 text-xs font-bold text-white hover:bg-apple-bluehover"
          >
            <Plus className="h-3.5 w-3.5" /> New Cheat Sheet
          </button>
          <button
            type="button"
            onClick={handleExportMd}
            disabled={allNotes.length === 0}
            className="inline-flex items-center gap-1.5 rounded-full border border-black/[0.08] bg-white px-4 py-2 text-xs font-semibold text-apple-text hover:bg-apple-bg disabled:opacity-40"
          >
            <Download className="h-3.5 w-3.5 text-apple-blue" /> Export Vault (.md)
          </button>
        </div>
      </div>

      {addOpen && (
        <form onSubmit={handleSaveNote} className="space-y-3 rounded-2xl border border-black/[0.08] bg-apple-bg/45 p-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Title (e.g., Dijkstra vs Bellman-Ford Template)"
              className="rounded-xl border border-black/[0.08] bg-white px-3 py-2 text-xs font-semibold outline-none focus:border-apple-blue"
            />
            <input
              type="text"
              value={tagsRaw}
              onChange={(e) => setTagsRaw(e.target.value)}
              placeholder="Tags (comma separated: graphs, shortest-path)"
              className="rounded-xl border border-black/[0.08] bg-white px-3 py-2 text-xs outline-none focus:border-apple-blue"
            />
          </div>
          <textarea
            rows={3}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Key intuition, invariants, tradeoffs..."
            className="w-full rounded-xl border border-black/[0.08] bg-white px-3 py-2 text-xs outline-none focus:border-apple-blue"
          />
          <textarea
            rows={3}
            value={codeSnippet}
            onChange={(e) => setCodeSnippet(e.target.value)}
            placeholder="Optional code snippet or SQL template..."
            className="w-full rounded-xl border border-black/[0.08] bg-white px-3 py-2 font-mono text-xs outline-none focus:border-apple-blue"
          />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setAddOpen(false)} className="px-3 py-1.5 text-xs font-semibold text-apple-gray">
              Cancel
            </button>
            <button type="submit" className="rounded-xl bg-apple-blue px-4 py-1.5 text-xs font-bold text-white">
              Save to Vault
            </button>
          </div>
        </form>
      )}

      {/* Search + Source & Tag Filter */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-apple-gray" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search notes, #tags, code templates..."
            className="w-full rounded-xl border border-black/[0.08] bg-apple-bg/45 py-2 pl-8 pr-3 text-xs outline-none focus:border-apple-blue focus:bg-white"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {([
            ['all', 'All Sources'],
            ['vault', 'Cheat Sheets'],
            ['calendar', 'Daily Logs'],
            ['mistake', 'Mistake Rules'],
            ['company', 'Company Prep'],
          ] as const).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setSourceFilter(id)}
              className={`rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                sourceFilter === id ? 'bg-apple-text text-white' : 'bg-apple-bg text-apple-gray hover:text-apple-text'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {topTags.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setActiveTag('ALL')}
            className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
              activeTag === 'ALL' ? 'bg-apple-blue text-white' : 'bg-apple-bg text-apple-gray'
            }`}
          >
            All Tags
          </button>
          {topTags.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => setActiveTag(activeTag === tag ? 'ALL' : tag)}
              className={`inline-flex items-center gap-0.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                activeTag === tag ? 'bg-apple-blue text-white' : 'bg-apple-bg text-apple-gray hover:text-apple-text'
              }`}
            >
              <Hash className="h-2.5 w-2.5" /> {tag}
            </button>
          ))}
        </div>
      )}

      {/* Notes Grid */}
      {visibleNotes.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-black/15 bg-apple-bg/35 p-8 text-center text-xs text-apple-gray">
          No notes yet matching filters. Save Daily Key Takeaways on the Calendar, log mistakes, or click <strong>+ New Cheat Sheet</strong> above!
        </div>
      ) : (
        <div className="grid gap-3.5 md:grid-cols-2">
          {visibleNotes.map((note) => (
            <article key={note.id} className="flex flex-col justify-between rounded-2xl border border-black/[0.07] bg-apple-bg/35 p-4">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold text-apple-blue ring-1 ring-black/[0.06]">
                    {note.sourceLabel}
                  </span>
                  <div className="flex items-center gap-2">
                    {note.route && (
                      <Link to={note.route} className="text-[11px] font-semibold text-apple-blue hover:underline">
                        Source →
                      </Link>
                    )}
                    {note.source === 'vault' && (
                      <button
                        type="button"
                        onClick={() => deleteVaultNote(note.id, userId)}
                        className="text-apple-gray hover:text-[#d91b42]"
                        aria-label="Delete note"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
                <h4 className="mt-2 text-sm font-bold text-apple-text">{note.title}</h4>
                <p className="mt-1 whitespace-pre-wrap text-xs leading-relaxed text-apple-text/85">
                  {note.body}
                </p>
                {note.codeSnippet && (
                  <pre className="mt-2.5 overflow-x-auto rounded-xl bg-[#0f172a] p-3 font-mono text-[11px] text-[#e2e8f0]">
                    <span className="mb-1 inline-flex items-center gap-1 text-[10px] text-[#56ccf2]">
                      <Code2 className="h-3 w-3" /> Snippet
                    </span>
                    {'\n'}
                    {note.codeSnippet}
                  </pre>
                )}
              </div>

              <div className="mt-3 flex flex-wrap gap-1 border-t border-black/[0.05] pt-2">
                {note.tags.map((t) => (
                  <span key={t} className="rounded bg-white px-1.5 py-0.5 text-[10px] font-semibold text-apple-gray">
                    #{t}
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
