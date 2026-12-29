import { useState } from 'react';
import { KeyRound, Lightbulb, Loader2, MessageSquare, Send } from 'lucide-react';

interface ChatTurn {
  role: 'user' | 'assistant';
  content: string;
  provider?: string;
}

export default function SocraticHintPanel({
  mode = 'coding',
  promptTitle,
  userDraft,
}: {
  mode?: 'coding' | 'mock-interview' | 'system-design';
  promptTitle: string;
  userDraft: string;
}) {
  const [turns, setTurns] = useState<ChatTurn[]>([
    {
      role: 'assistant',
      content: `Ask me for a Socratic nudge on "${promptTitle}" — I’ll guide you toward the optimal invariant or trade-off without spoiling the code.`,
      provider: 'mentor',
    },
  ]);
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [showKeyInput, setShowKeyInput] = useState(false);
  const [customKey, setCustomKey] = useState(
    () => (typeof window !== 'undefined' ? sessionStorage.getItem('tj:byok-ai-key') || '' : ''),
  );

  const askMentor = async (customPrompt?: string) => {
    const text = (customPrompt ?? question).trim() || 'Inspect my current draft and ask me the next guiding question.';
    if (loading) return;
    const nextTurns: ChatTurn[] = [...turns, { role: 'user', content: text }];
    setTurns(nextTurns);
    setQuestion('');
    setLoading(true);

    try {
      const res = await fetch('/api/learning/ai-mentor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          mode,
          promptTitle,
          userDraft,
          studentQuestion: text,
          history: nextTurns.slice(-6).map((t) => ({ role: t.role, content: t.content })),
          apiKey: customKey.trim() || undefined,
        }),
      });
      const ct = res.headers.get('content-type') || '';
      if (res.ok && ct.includes('application/json')) {
        const json = (await res.json()) as { reply?: string; provider?: string };
        if (json.reply) {
          setTurns((prev) => [...prev, { role: 'assistant', content: json.reply!, provider: json.provider }]);
          setLoading(false);
          return;
        }
      }
    } catch {
      // fallback cleanly below
    }

    // Local heuristic fallback when running offline / plain Vite dev
    const lower = `${userDraft}\n${text}`.toLowerCase();
    let localReply = `Walk through a small 3-element test case on "${promptTitle}": what repeated work can you eliminate using a HashMap, Set, or Two Pointers?`;
    if (userDraft.trim().length < 25) {
      localReply = `Start with brute force first: how would you check every pair or window on "${promptTitle}", and which inner lookup is redundant?`;
    } else if (!lower.includes('if not') && !lower.includes('length') && !lower.includes('len(')) {
      localReply = 'What happens in your code if the input array/table is empty or contains duplicate keys? Check boundary guards first.';
    }
    setTurns((prev) => [...prev, { role: 'assistant', content: localReply, provider: 'socratic-local' }]);
    setLoading(false);
  };

  return (
    <div className="space-y-3 rounded-2xl border border-apple-blue/25 bg-[#f0f7ff]/65 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/[0.06] pb-2.5">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-apple-blue">
          <MessageSquare className="h-4 w-4" /> Socratic AI Coach (Anti-Spoiler)
        </span>
        <button
          type="button"
          onClick={() => setShowKeyInput((v) => !v)}
          className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[10.5px] font-semibold text-apple-gray shadow-2xs hover:text-apple-text"
        >
          <KeyRound className="h-3 w-3" /> {customKey ? 'LLM Key Linked' : 'Optional BYOK Key'}
        </button>
      </div>

      {showKeyInput && (
        <div className="rounded-xl bg-white p-2.5 text-[11px]">
          <p className="text-apple-gray">
            Optional: Paste an OpenAI (<code className="font-mono">sk-...</code>) or Gemini (<code className="font-mono">AIza...</code>) key stored only for this browser tab session. Leave empty to use built-in coaching.
          </p>
          <input
            type="password"
            value={customKey}
            onChange={(e) => {
              setCustomKey(e.target.value);
              sessionStorage.setItem('tj:byok-ai-key', e.target.value);
            }}
            placeholder="sk-... or AIza..."
            className="mt-1.5 w-full rounded-lg border border-black/10 px-2.5 py-1 text-xs outline-none focus:border-apple-blue"
          />
        </div>
      )}

      <div className="flex flex-wrap gap-1.5">
        {[
          'Inspect my current draft',
          'How do I optimize time complexity?',
          'Which edge case might break?',
        ].map((quick) => (
          <button
            key={quick}
            type="button"
            onClick={() => void askMentor(quick)}
            className="rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold text-apple-blue shadow-2xs hover:bg-[#e8f1fd]"
          >
            <Lightbulb className="mr-1 inline h-2.5 w-2.5" />
            {quick}
          </button>
        ))}
      </div>

      <div className="max-h-52 space-y-2 overflow-y-auto pr-1 text-xs">
        {turns.map((t, i) => (
          <div
            key={i}
            className={`rounded-2xl px-3.5 py-2.5 leading-relaxed ${
              t.role === 'assistant'
                ? 'bg-white text-apple-text shadow-2xs'
                : 'ml-6 bg-apple-blue text-white'
            }`}
          >
            {t.content}
          </div>
        ))}
        {loading && (
          <div className="inline-flex items-center gap-1.5 rounded-2xl bg-white px-3 py-2 text-xs text-apple-gray">
            <Loader2 className="h-3.5 w-3.5 animate-spin text-apple-blue" /> Thinking Socratic nudge...
          </div>
        )}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void askMentor();
        }}
        className="flex gap-2"
      >
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask where you're stuck..."
          className="min-w-0 flex-1 rounded-xl border border-black/10 bg-white px-3 py-2 text-xs outline-none focus:border-apple-blue"
        />
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center gap-1 rounded-xl bg-apple-blue px-3.5 py-2 text-xs font-semibold text-white hover:bg-apple-bluehover disabled:opacity-50"
        >
          <Send className="h-3.5 w-3.5" /> Ask
        </button>
      </form>
    </div>
  );
}
