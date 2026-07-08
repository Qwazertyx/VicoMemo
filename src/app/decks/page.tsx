import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getPublicDecks, getUserDecks } from "@/lib/data";
import { deckOfTheDay } from "@/lib/daily";
import { DeckBrowser } from "@/components/DeckBrowser";
import { DeckOfTheDay } from "@/components/DeckOfTheDay";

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

  // A short, achievable deck to spotlight today (changes daily). Draws from the
  // starter/community catalog plus the user's own decks so anything you've made
  // (or imported) can show up too.
  const featurePool = [
    ...publicDecks,
    ...myDecks.filter((d) => !publicDecks.some((p) => p.id === d.id)),
  ];
  const featured = deckOfTheDay(featurePool);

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

      {featured && <DeckOfTheDay deck={featured} />}

      <DeckBrowser
        myDecks={myDecks}
        communityDecks={communityDecks}
        isAuthed={!!user}
      />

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
