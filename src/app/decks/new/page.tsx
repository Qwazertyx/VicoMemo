"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { CATEGORY_OPTIONS, type Category } from "@/lib/types";
import { CardImportZone } from "@/components/CardImportZone";
import { chunk, type ParsedCard } from "@/lib/import";

const CATEGORIES = CATEGORY_OPTIONS;

export default function NewDeckPage() {
  const supabase = createClient();
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<Category>("other");
  const [isPublic, setIsPublic] = useState(false);
  const [importedCards, setImportedCards] = useState<ParsedCard[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function onImportParsed(cards: ParsedCard[], fileName?: string) {
    setImportedCards(cards);
    // Prefill the title from the file name if the user hasn't typed one.
    if (fileName && !title.trim()) setTitle(fileName);
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        router.push("/login?redirect=/decks/new");
        return;
      }
      const { data, error } = await supabase
        .from("decks")
        .insert({
          owner_id: user.id,
          title: title.trim(),
          description: description.trim() || null,
          category,
          is_public: isPublic,
        })
        .select("id")
        .single();
      if (error) throw error;

      // Bulk-insert any imported cards, batched to keep requests reasonable.
      if (importedCards.length > 0) {
        const rows = importedCards.map((c, i) => ({
          deck_id: data.id,
          front: c.front,
          back: c.back,
          position: i + 1,
        }));
        for (const batch of chunk(rows, 500)) {
          const { error: cardsError } = await supabase
            .from("cards")
            .insert(batch);
          if (cardsError) throw cardsError;
        }
      }

      router.push(`/decks/${data.id}/edit`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create deck.");
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-lg px-5 py-10">
      <Link href="/decks" className="text-sm text-ink-400 hover:text-ink-700">
        ← All decks
      </Link>
      <h1 className="mt-4 text-2xl font-semibold tracking-tight">
        Create a deck
      </h1>

      <form onSubmit={onSubmit} className="mt-6 space-y-5">
        <div>
          <label className="mb-1 block text-sm font-medium text-ink-700">
            Title
          </label>
          <input
            required
            maxLength={200}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. French verbs, Guitar chords…"
            className="w-full rounded-xl border border-ink-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-ink-700">
            Description <span className="text-ink-400">(optional)</span>
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            maxLength={2000}
            placeholder="What is this deck about?"
            className="w-full rounded-xl border border-ink-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-ink-700">
            Category
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as Category)}
            className="w-full rounded-xl border border-ink-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
          >
            {CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
        </div>

        <label className="flex items-center gap-3 rounded-xl border border-ink-200 bg-white p-3">
          <input
            type="checkbox"
            checked={isPublic}
            onChange={(e) => setIsPublic(e.target.checked)}
            className="h-4 w-4 rounded border-ink-300 text-accent focus:ring-accent"
          />
          <span className="text-sm">
            <span className="font-medium">Make public</span>
            <span className="block text-ink-500">
              Anyone can find and train this deck.
            </span>
          </span>
        </label>

        <div>
          <label className="mb-1 block text-sm font-medium text-ink-700">
            Add cards from a file <span className="text-ink-400">(optional)</span>
          </label>
          <CardImportZone onParsed={onImportParsed} busy={loading} />
        </div>

        {error && (
          <p className="rounded-lg bg-bad/10 px-3 py-2 text-sm text-bad">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading || !title.trim()}
          className="w-full rounded-xl bg-ink-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-ink-800 disabled:opacity-60"
        >
          {loading
            ? "Creating…"
            : importedCards.length > 0
              ? `Create deck with ${importedCards.length} card${importedCards.length === 1 ? "" : "s"}`
              : "Create & add cards"}
        </button>
      </form>
    </div>
  );
}
