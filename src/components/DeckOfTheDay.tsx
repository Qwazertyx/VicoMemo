import Link from "next/link";
import type { DeckWithCount } from "@/lib/types";

/**
 * Highlighted "deck of the day" banner. The parent decides which deck this is
 * (a deterministic per-day pick), so this is purely presentational.
 */
export function DeckOfTheDay({ deck }: { deck: DeckWithCount }) {
  return (
    <section className="mt-8 rounded-2xl border border-accent/30 bg-accent-soft p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-xl">
          <span className="text-xs font-semibold uppercase tracking-wider text-accent">
            ✨ Deck of the day
          </span>
          <h2 className="mt-2 text-xl font-semibold tracking-tight text-ink-900">
            {deck.title}
          </h2>
          {deck.description && (
            <p className="mt-1 line-clamp-2 text-sm text-ink-600">
              {deck.description}
            </p>
          )}
          <p className="mt-2 text-xs text-ink-400">
            {deck.card_count} card{deck.card_count === 1 ? "" : "s"} · a fresh
            pick every day
          </p>
        </div>
        <Link
          href={`/decks/${deck.id}`}
          className="rounded-xl bg-ink-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-ink-800"
        >
          Learn this today →
        </Link>
      </div>
    </section>
  );
}
