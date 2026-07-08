import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { DeckEditor } from "@/components/DeckEditor";
import type { Card, Deck } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function EditDeckPage({
  params,
}: {
  params: { id: string };
}) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect(`/login?redirect=/decks/${params.id}/edit`);

  const { data: deck } = await supabase
    .from("decks")
    .select("*")
    .eq("id", params.id)
    .maybeSingle<Deck>();

  if (!deck) notFound();
  if (deck.owner_id !== user.id) {
    // Not the owner — bounce to the read-only detail page.
    redirect(`/decks/${deck.id}`);
  }

  const { data: cardData } = await supabase
    .from("cards")
    .select("*")
    .eq("deck_id", deck.id)
    .order("position", { ascending: true });

  return (
    <DeckEditor deck={deck} initialCards={(cardData ?? []) as Card[]} />
  );
}
