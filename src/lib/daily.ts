import type { DeckWithCount } from "./types";

/** Cap for a "short" deck — one you could realistically get through in a day. */
const SHORT_DECK_MAX = 60;

/**
 * Deterministically pick a "deck of the day" from the given decks. The choice
 * is stable for a whole day (so it doesn't flip on every page load) and rolls
 * over automatically at UTC midnight — no stored state needed. Short decks are
 * preferred so the suggestion feels achievable in one sitting.
 */
export function deckOfTheDay(
  decks: DeckWithCount[],
  dateKey: string = new Date().toISOString().slice(0, 10)
): DeckWithCount | null {
  const withCards = decks.filter((d) => d.card_count > 0);
  const short = withCards.filter((d) => d.card_count <= SHORT_DECK_MAX);
  // Prefer short decks; fall back to any deck with cards.
  const pool = (short.length > 0 ? short : withCards)
    .slice()
    .sort((a, b) => a.id.localeCompare(b.id)); // stable, order-independent

  if (pool.length === 0) return null;
  return pool[hashString(dateKey) % pool.length];
}

/** Small deterministic string hash (djb2-ish), stable across runs. */
function hashString(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = (Math.imul(h, 31) + s.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}
