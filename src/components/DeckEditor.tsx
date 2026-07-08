"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { CATEGORY_OPTIONS, type Card, type Category, type Deck } from "@/lib/types";
import { CardImportZone } from "@/components/CardImportZone";
import { chunk, type ParsedCard } from "@/lib/import";

const CATEGORIES = CATEGORY_OPTIONS;

export function DeckEditor({
  deck,
  initialCards,
}: {
  deck: Deck;
  initialCards: Card[];
}) {
  const supabase = createClient();
  const router = useRouter();

  // Deck metadata
  const [title, setTitle] = useState(deck.title);
  const [description, setDescription] = useState(deck.description ?? "");
  const [category, setCategory] = useState<Category>(deck.category);
  const [isPublic, setIsPublic] = useState(deck.is_public);
  const [savingMeta, setSavingMeta] = useState(false);
  const [metaSaved, setMetaSaved] = useState(false);

  // Cards
  const [cards, setCards] = useState<Card[]>(initialCards);
  const [front, setFront] = useState("");
  const [back, setBack] = useState("");
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function saveMeta(e: React.FormEvent) {
    e.preventDefault();
    setSavingMeta(true);
    setMetaSaved(false);
    setError(null);
    const { error } = await supabase
      .from("decks")
      .update({
        title: title.trim(),
        description: description.trim() || null,
        category,
        is_public: isPublic,
      })
      .eq("id", deck.id);
    setSavingMeta(false);
    if (error) {
      setError(error.message);
    } else {
      setMetaSaved(true);
      router.refresh();
    }
  }

  async function addCard(e: React.FormEvent) {
    e.preventDefault();
    if (!front.trim() || !back.trim()) return;
    setAdding(true);
    setError(null);
    const nextPosition =
      cards.reduce((max, c) => Math.max(max, c.position), 0) + 1;
    const { data, error } = await supabase
      .from("cards")
      .insert({
        deck_id: deck.id,
        front: front.trim(),
        back: back.trim(),
        position: nextPosition,
      })
      .select("*")
      .single();
    setAdding(false);
    if (error) {
      setError(error.message);
      return;
    }
    setCards((prev) => [...prev, data as Card]);
    setFront("");
    setBack("");
  }

  async function importCards(parsed: ParsedCard[]) {
    setError(null);
    const startPosition =
      cards.reduce((max, c) => Math.max(max, c.position), 0) + 1;
    const rows = parsed.map((c, i) => ({
      deck_id: deck.id,
      front: c.front,
      back: c.back,
      position: startPosition + i,
    }));

    for (const batch of chunk(rows, 500)) {
      const { data, error } = await supabase
        .from("cards")
        .insert(batch)
        .select("*");
      if (error) {
        setError(error.message);
        throw error; // keep the parsed cards in the import box so they can retry
      }
      setCards((prev) => [...prev, ...((data ?? []) as Card[])]);
    }
    router.refresh();
  }

  async function updateCard(id: string, patch: Partial<Card>) {
    setCards((prev) =>
      prev.map((c) => (c.id === id ? { ...c, ...patch } : c))
    );
    await supabase.from("cards").update(patch).eq("id", id);
  }

  async function deleteCard(id: string) {
    setCards((prev) => prev.filter((c) => c.id !== id));
    await supabase.from("cards").delete().eq("id", id);
  }

  async function deleteDeck() {
    if (
      !confirm(
        "Delete this whole deck and all its cards? This cannot be undone."
      )
    )
      return;
    const { error } = await supabase.from("decks").delete().eq("id", deck.id);
    if (error) {
      setError(error.message);
      return;
    }
    router.push("/decks");
    router.refresh();
  }

  return (
    <div className="mx-auto max-w-3xl px-5 py-10">
      <div className="flex items-center justify-between">
        <Link
          href={`/decks/${deck.id}`}
          className="text-sm text-ink-400 hover:text-ink-700"
        >
          ← Back to deck
        </Link>
        {cards.length > 0 && (
          <Link
            href={`/decks/${deck.id}/train`}
            className="rounded-lg bg-ink-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-ink-800"
          >
            Train
          </Link>
        )}
      </div>

      <h1 className="mt-4 text-2xl font-semibold tracking-tight">Edit deck</h1>

      {/* Deck metadata */}
      <form
        onSubmit={saveMeta}
        className="mt-6 space-y-4 rounded-2xl border border-ink-100 bg-white p-5"
      >
        <div>
          <label className="mb-1 block text-sm font-medium text-ink-700">
            Title
          </label>
          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded-xl border border-ink-200 px-3 py-2.5 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-ink-700">
            Description
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={2}
            className="w-full rounded-xl border border-ink-200 px-3 py-2.5 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
          />
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as Category)}
            className="rounded-xl border border-ink-200 px-3 py-2.5 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
          >
            {CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={isPublic}
              onChange={(e) => setIsPublic(e.target.checked)}
              className="h-4 w-4 rounded border-ink-300 text-accent focus:ring-accent"
            />
            Public
          </label>
          <button
            type="submit"
            disabled={savingMeta}
            className="ml-auto rounded-xl bg-ink-900 px-4 py-2 text-sm font-medium text-white hover:bg-ink-800 disabled:opacity-60"
          >
            {savingMeta ? "Saving…" : "Save details"}
          </button>
        </div>
        {metaSaved && <p className="text-sm text-good">Saved ✓</p>}
      </form>

      {/* Add card */}
      <form
        onSubmit={addCard}
        className="mt-8 rounded-2xl border border-ink-100 bg-white p-5"
      >
        <h2 className="text-sm font-semibold uppercase tracking-wider text-ink-400">
          Add a card
        </h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <input
            value={front}
            onChange={(e) => setFront(e.target.value)}
            maxLength={5000}
            placeholder="Front (question / prompt)"
            className="rounded-xl border border-ink-200 px-3 py-2.5 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
          />
          <input
            value={back}
            onChange={(e) => setBack(e.target.value)}
            maxLength={5000}
            placeholder="Back (answer)"
            className="rounded-xl border border-ink-200 px-3 py-2.5 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
          />
        </div>
        <button
          type="submit"
          disabled={adding || !front.trim() || !back.trim()}
          className="mt-3 rounded-xl border border-ink-300 px-4 py-2 text-sm font-medium text-ink-800 hover:bg-ink-100 disabled:opacity-60"
        >
          {adding ? "Adding…" : "+ Add card"}
        </button>
      </form>

      {/* Bulk import */}
      <div className="mt-4 rounded-2xl border border-ink-100 bg-white p-5">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-ink-400">
          Import cards from a file
        </h2>
        <p className="mt-1 mb-3 text-sm text-ink-500">
          Drop a .txt file to add lots of cards at once. They&rsquo;re appended
          to the end of this deck.
        </p>
        <CardImportZone onImport={importCards} importLabel="Add to deck" />
      </div>

      {error && (
        <p className="mt-4 rounded-lg bg-bad/10 px-3 py-2 text-sm text-bad">
          {error}
        </p>
      )}

      {/* Card list */}
      <div className="mt-8">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-ink-400">
          {cards.length} card{cards.length === 1 ? "" : "s"}
        </h2>
        <ul className="space-y-2">
          {cards.map((c) => (
            <li
              key={c.id}
              className="flex flex-col gap-2 rounded-xl border border-ink-100 bg-white p-3 sm:flex-row sm:items-center"
            >
              <input
                value={c.front}
                onChange={(e) =>
                  setCards((prev) =>
                    prev.map((x) =>
                      x.id === c.id ? { ...x, front: e.target.value } : x
                    )
                  )
                }
                onBlur={(e) => updateCard(c.id, { front: e.target.value })}
                className="flex-1 rounded-lg border border-transparent px-2 py-1.5 text-sm hover:border-ink-200 focus:border-accent focus:outline-none"
              />
              <span className="hidden text-ink-300 sm:inline">→</span>
              <input
                value={c.back}
                onChange={(e) =>
                  setCards((prev) =>
                    prev.map((x) =>
                      x.id === c.id ? { ...x, back: e.target.value } : x
                    )
                  )
                }
                onBlur={(e) => updateCard(c.id, { back: e.target.value })}
                className="flex-1 rounded-lg border border-transparent px-2 py-1.5 text-sm text-ink-600 hover:border-ink-200 focus:border-accent focus:outline-none"
              />
              <button
                onClick={() => deleteCard(c.id)}
                aria-label="Delete card"
                className="rounded-lg px-2 py-1 text-sm text-ink-400 hover:bg-bad/10 hover:text-bad"
              >
                ✕
              </button>
            </li>
          ))}
        </ul>
        {cards.length === 0 && (
          <p className="rounded-xl border border-dashed border-ink-200 p-6 text-center text-sm text-ink-500">
            No cards yet — add your first one above.
          </p>
        )}
      </div>

      {/* Danger zone */}
      <div className="mt-12 border-t border-ink-100 pt-6">
        <button
          onClick={deleteDeck}
          className="text-sm font-medium text-bad hover:underline"
        >
          Delete this deck
        </button>
      </div>
    </div>
  );
}
