import type { SupabaseClient } from "@supabase/supabase-js";
import type { DeckWithCount } from "./types";

const DECK_SELECT =
  "id, owner_id, title, description, category, is_public, is_system, created_at, cards(count)";

// Supabase returns the nested count as `cards: [{ count: n }]`.
type RawDeck = Omit<DeckWithCount, "card_count"> & {
  cards: { count: number }[] | null;
};

function withCount(rows: RawDeck[] | null): DeckWithCount[] {
  return (rows ?? []).map(({ cards, ...deck }) => ({
    ...deck,
    card_count: cards?.[0]?.count ?? 0,
  }));
}

/** All public decks (system decks first), with card counts. */
export async function getPublicDecks(
  supabase: SupabaseClient
): Promise<DeckWithCount[]> {
  const { data } = await supabase
    .from("decks")
    .select(DECK_SELECT)
    .eq("is_public", true)
    .order("is_system", { ascending: false })
    .order("created_at", { ascending: true });
  return withCount(data as RawDeck[] | null);
}

/** Decks owned by a specific user, with card counts. */
export async function getUserDecks(
  supabase: SupabaseClient,
  userId: string
): Promise<DeckWithCount[]> {
  const { data } = await supabase
    .from("decks")
    .select(DECK_SELECT)
    .eq("owner_id", userId)
    .order("created_at", { ascending: false });
  return withCount(data as RawDeck[] | null);
}
