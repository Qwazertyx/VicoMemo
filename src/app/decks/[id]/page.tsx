import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Flashcard } from "@/components/Flashcard";
import type { Card, Deck } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function DeckDetailPage({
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
  const isOwner = user?.id === deck.owner_id;

  return (
    <div className="mx-auto max-w-4xl px-5 py-10">
      <Link href="/decks" className="text-sm text-ink-400 hover:text-ink-700">
        ← All decks
      </Link>

      <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-xl">
          <h1 className="text-3xl font-bold tracking-tight">{deck.title}</h1>
          {deck.description && (
            <p className="mt-2 text-ink-500">{deck.description}</p>
          )}
          <p className="mt-3 text-sm text-ink-400">
            {cards.length} card{cards.length === 1 ? "" : "s"}
            {deck.is_system && " · Starter deck"}
            {isOwner && (deck.is_public ? " · Public" : " · Private")}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {cards.length > 0 && (
            <Link
              href={`/decks/${deck.id}/train`}
              className="rounded-xl bg-ink-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-ink-800"
            >
              Train this deck
            </Link>
          )}
          {isOwner && (
            <Link
              href={`/decks/${deck.id}/edit`}
              className="rounded-xl border border-ink-200 px-5 py-2.5 text-sm font-medium text-ink-700 hover:bg-ink-100"
            >
              Edit
            </Link>
          )}
        </div>
      </div>

      {cards.length === 0 ? (
        <p className="mt-10 rounded-2xl border border-dashed border-ink-200 p-6 text-sm text-ink-500">
          This deck has no cards yet.
          {isOwner && (
            <>
              {" "}
              <Link
                href={`/decks/${deck.id}/edit`}
                className="font-medium text-accent hover:underline"
              >
                Add some cards →
              </Link>
            </>
          )}
        </p>
      ) : (
        <>
          {/* Preview: flip the first card */}
          <div className="mt-8">
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-ink-400">
              Preview
            </h2>
            <div className="mx-auto max-w-sm">
              <Flashcard front={cards[0].front} back={cards[0].back} />
            </div>
          </div>

          {/* Full list */}
          <div className="mt-10">
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-ink-400">
              All cards
            </h2>
            <ul className="divide-y divide-ink-100 overflow-hidden rounded-2xl border border-ink-100 bg-white">
              {cards.map((c) => (
                <li
                  key={c.id}
                  className="flex flex-col gap-1 p-4 sm:flex-row sm:items-center sm:gap-4"
                >
                  <span className="font-medium sm:w-1/2">{c.front}</span>
                  <span className="text-ink-500 sm:w-1/2">{c.back}</span>
                </li>
              ))}
            </ul>
          </div>
        </>
      )}
    </div>
  );
}
