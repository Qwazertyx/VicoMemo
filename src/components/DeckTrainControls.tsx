"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const PRESETS = [10, 20, 50];

/**
 * "Train" call-to-action plus a per-deck study limit. The limit restricts a
 * training session to the first N cards of the deck (by position) — so you can
 * learn, say, 10 new words a day and bump the number up over time. The choice
 * is remembered per deck in localStorage and passed to the session via ?limit.
 */
export function DeckTrainControls({
  deckId,
  cardCount,
}: {
  deckId: string;
  cardCount: number;
}) {
  const router = useRouter();
  const storageKey = `vicomemo:cardLimit:${deckId}`;

  // null = study the whole deck.
  const [limit, setLimit] = useState<number | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const raw = localStorage.getItem(storageKey);
    const n = raw ? parseInt(raw, 10) : NaN;
    setLimit(Number.isFinite(n) && n > 0 ? Math.min(n, cardCount) : null);
    setLoaded(true);
  }, [storageKey, cardCount]);

  function update(next: number | null) {
    const clamped =
      next && next > 0 ? Math.min(Math.round(next), cardCount) : null;
    setLimit(clamped);
    if (clamped) localStorage.setItem(storageKey, String(clamped));
    else localStorage.removeItem(storageKey);
  }

  function startTraining() {
    router.push(
      limit ? `/decks/${deckId}/train?limit=${limit}` : `/decks/${deckId}/train`
    );
  }

  const effective = limit ?? cardCount;
  const presets = PRESETS.filter((p) => p < cardCount);

  return (
    <div className="mt-6 rounded-2xl border border-ink-100 bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wider text-ink-400">
            Study limit
          </h2>
          <p className="mt-1 text-sm text-ink-500">
            Train just the first cards of the deck — perfect for learning a few
            new ones each day.
          </p>
        </div>
        <button
          onClick={startTraining}
          className="rounded-xl bg-ink-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-ink-800"
        >
          {limit
            ? `Train first ${effective} card${effective === 1 ? "" : "s"}`
            : "Train this deck"}
        </button>
      </div>

      {/* Only meaningful when the deck is bigger than the smallest preset. */}
      {cardCount > 1 && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {presets.map((p) => (
            <button
              key={p}
              onClick={() => update(p)}
              className={`rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors ${
                limit === p
                  ? "border-accent bg-accent/10 text-accent"
                  : "border-ink-200 text-ink-700 hover:bg-ink-100"
              }`}
            >
              First {p}
            </button>
          ))}
          <button
            onClick={() => update(null)}
            className={`rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors ${
              limit === null
                ? "border-accent bg-accent/10 text-accent"
                : "border-ink-200 text-ink-700 hover:bg-ink-100"
            }`}
          >
            All {cardCount}
          </button>

          <span className="mx-1 h-5 w-px bg-ink-200" aria-hidden />

          <div className="flex items-center gap-2">
            <input
              type="number"
              min={1}
              max={cardCount}
              value={loaded && limit !== null ? limit : ""}
              placeholder="All"
              onChange={(e) =>
                update(e.target.value ? Number(e.target.value) : null)
              }
              className="w-20 rounded-lg border border-ink-200 px-2.5 py-1.5 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
              aria-label="Number of cards to study"
            />
            <button
              onClick={() => update((limit ?? 0) + 10)}
              disabled={limit !== null && limit >= cardCount}
              className="rounded-lg border border-ink-200 px-3 py-1.5 text-sm font-medium text-ink-700 hover:bg-ink-100 disabled:opacity-50"
            >
              +10
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
