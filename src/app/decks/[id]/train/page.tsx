import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { TrainingSession } from "@/components/TrainingSession";
import type { Card, CardProgress, Deck } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function TrainPage({
  params,
}: {
  params: { id: string };
}) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: deck } = await supabase
    .from("decks")
    .select("*")
    .eq("id", params.id)
    .maybeSingle<Deck>();

  if (!deck) notFound();

  const { data: cardData } = await supabase
    .from("cards")
    .select("*")
    .eq("deck_id", deck.id)
    .order("position", { ascending: true });

  const cards = (cardData ?? []) as Card[];
  if (cards.length === 0) notFound();

  // Load the user's existing progress for this deck (if signed in).
  let progress: Record<string, CardProgress> = {};
  if (user) {
    const { data: progressData } = await supabase
      .from("card_progress")
      .select("*")
      .eq("user_id", user.id)
      .eq("deck_id", deck.id);
    for (const p of (progressData ?? []) as CardProgress[]) {
      progress[p.card_id] = p;
    }
  }

  return (
    <TrainingSession
      deckId={deck.id}
      deckTitle={deck.title}
      cards={cards}
      initialProgress={progress}
      isAuthed={!!user}
    />
  );
}
