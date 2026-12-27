import { useEffect, useState } from 'react';
import { Brain, CheckCircle2, Eye, RotateCw, Sparkles } from 'lucide-react';
import { getDueFlashcards, reviewSrsCard, type SrsCard } from '../data/flashcards';

export default function FlashcardDeck({ userId }: { userId?: string | null }) {
  const [deckData, setDeckData] = useState(() => getDueFlashcards(userId));
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);

  useEffect(() => {
    const refresh = () => setDeckData(getDueFlashcards(userId));
    refresh();
    window.addEventListener('tj:workspace-synced', refresh);
    window.addEventListener('tj:srs-updated', refresh);
    return () => {
      window.removeEventListener('tj:workspace-synced', refresh);
      window.removeEventListener('tj:srs-updated', refresh);
    };
  }, [userId]);

  const activeList: SrsCard[] = deckData.dueCards.length > 0 ? deckData.dueCards : deckData.allCards;
  const current = activeList[idx % activeList.length];

  const handleGrade = (rating: 1 | 2 | 3 | 4) => {
    if (!current) return;
    reviewSrsCard(current.id, rating, userId);
    setDeckData(getDueFlashcards(userId));
    setFlipped(false);
    setIdx((prev) => prev + 1);
  };

  if (!current) return null;

  return (
    <section className="rounded-[2rem] border border-black/[0.06] bg-white p-6 shadow-sm sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/[0.06] pb-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#f3e8ff] text-[#6d28d9]">
            <Brain className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-apple-text">Spaced-Repetition Daily Recall (SM-2)</h2>
            <p className="text-xs text-apple-gray">
              Lock in DSA, SQL, System Design &amp; SnowPro traps in 2 minutes a day.
            </p>
          </div>
        </div>
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
            deckData.dueCards.length > 0 ? 'bg-[#fff4e0] text-[#b45309]' : 'bg-[#e8f5e9] text-[#248a3d]'
          }`}
        >
          {deckData.dueCards.length > 0 ? (
            <>
              <Sparkles className="h-3.5 w-3.5" /> {deckData.dueCards.length} cards due today
            </>
          ) : (
            <>
              <CheckCircle2 className="h-3.5 w-3.5" /> All due cards caught up · Free practice
            </>
          )}
        </span>
      </div>

      <div className="mt-5 rounded-3xl border border-black/[0.07] bg-apple-bg/45 p-6">
        <div className="flex items-center justify-between text-xs">
          <span className="rounded-full bg-white px-3 py-1 font-semibold text-apple-blue shadow-2xs">
            {current.deck}
          </span>
          <span className="font-mono text-apple-gray">
            Card {(idx % activeList.length) + 1} / {activeList.length}
          </span>
        </div>

        <h3 className="mt-4 text-lg font-semibold leading-snug text-apple-text sm:text-xl">{current.front}</h3>

        {!flipped ? (
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setFlipped(true)}
              className="btn btn-primary !py-2.5 text-xs"
            >
              <Eye className="h-3.5 w-3.5" /> Reveal Answer
            </button>
            {current.hint && <span className="text-xs text-apple-gray">Hint: {current.hint}</span>}
          </div>
        ) : (
          <div className="mt-5 space-y-4">
            <div className="rounded-2xl border border-[#86efac] bg-[#f0fdf4] p-4 text-sm leading-relaxed text-[#14532d]">
              {current.back}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="mr-1 text-xs font-semibold text-apple-gray">How well did you recall?</span>
              {([
                [1, 'Again (1d)', 'bg-[#ffe8ed] text-[#d91b42] hover:bg-[#ffd4de]'],
                [2, 'Hard', 'bg-[#fff4e0] text-[#b45309] hover:bg-[#fde8c4]'],
                [3, 'Good', 'bg-[#e8f1fd] text-apple-blue hover:bg-[#d4e5fb]'],
                [4, 'Easy', 'bg-[#e8f5e9] text-[#248a3d] hover:bg-[#d4eed6]'],
              ] as const).map(([rating, label, cls]) => (
                <button
                  key={rating}
                  type="button"
                  onClick={() => handleGrade(rating)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${cls}`}
                >
                  {label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  setFlipped(false);
                  setIdx((i) => i + 1);
                }}
                className="ml-auto inline-flex items-center gap-1 text-xs font-medium text-apple-gray hover:text-apple-text"
              >
                <RotateCw className="h-3.5 w-3.5" /> Skip
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
