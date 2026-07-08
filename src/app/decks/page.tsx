import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getPublicDecks, getUserDecks } from "@/lib/data";
import { DeckCard } from "@/components/DeckCard";

export const dynamic = "force-dynamic";

export default async function DecksPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const publicDecks = await getPublicDecks(supabase);
  const myDecks = user ? await getUserDecks(supabase, user.id) : [];

  // Public decks that aren't the user's own (avoid showing them twice).
  const communityDecks = publicDecks.filter((d) => d.owner_id !== user?.id);

  return (
    <div className="mx-auto max-w-5xl px-5 py-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Explore decks</h1>
          <p className="mt-1 text-sm text-ink-500">
            Train a ready-made deck or build your own.
          </p>
        </div>
        <Link
          href="/decks/new"
          className="rounded-xl bg-ink-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-ink-800"
        >
          + New deck
        </Link>
      </div>

      {user && (
        <section className="mt-10">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-ink-400">
            Your decks
          </h2>
          {myDecks.length === 0 ? (
            <p className="mt-4 rounded-2xl border border-dashed border-ink-200 p-6 text-sm text-ink-500">
              You haven&apos;t created any decks yet.{" "}
              <Link href="/decks/new" className="font-medium text-accent hover:underline">
                Create your first deck →
              </Link>
            </p>
          ) : (
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {myDecks.map((d) => (
                <DeckCard
                  key={d.id}
                  id={d.id}
                  title={d.title}
                  description={d.description}
                  category={d.category}
                  cardCount={d.card_count}
                  badge={d.is_public ? "Public" : "Private"}
                />
              ))}
            </div>
          )}
        </section>
      )}

      <section className="mt-10">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-ink-400">
          Community & starter decks
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {communityDecks.map((d) => (
            <DeckCard
              key={d.id}
              id={d.id}
              title={d.title}
              description={d.description}
              category={d.category}
              cardCount={d.card_count}
              badge={d.is_system ? "Starter" : undefined}
            />
          ))}
        </div>
      </section>

      {!user && (
        <p className="mt-10 rounded-2xl bg-accent-soft p-5 text-sm text-ink-700">
          <Link href="/signup" className="font-medium text-accent hover:underline">
            Sign up
          </Link>{" "}
          to build your own decks and track your progress.
        </p>
      )}
    </div>
  );
}
