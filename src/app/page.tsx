import Link from "next/link";
import { IntroDeck } from "@/components/IntroDeck";

const FEATURES = [
  {
    title: "Build your deck",
    body: "Create cards for anything you want to learn and organise them into decks.",
  },
  {
    title: "Explore & share",
    body: "Browse public decks from the community, or make your own public.",
  },
  {
    title: "Train with swipes",
    body: "Tap to flip, swipe to rate. Spaced repetition surfaces what you're about to forget.",
  },
  {
    title: "See your progress",
    body: "Track accuracy, streaks and mastered cards on your personal dashboard.",
  },
];

export default function Home() {
  return (
    <div className="mx-auto max-w-5xl px-5">
      {/* Hero */}
      <section className="grid items-center gap-10 py-12 sm:py-16 md:grid-cols-2">
        <div>
          <span className="inline-block rounded-full bg-accent-soft px-3 py-1 text-xs font-medium text-accent">
            Learn anything, remember it for good
          </span>
          <h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">
            Flashcards that make it stick.
          </h1>
          <p className="mt-4 max-w-md text-lg text-ink-500">
            MemoDeck helps you memorise languages, geography, science — anything —
            with a swipe-to-learn deck and spaced repetition. Try the intro deck
            on the right. It explains itself.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/decks"
              className="rounded-xl bg-ink-900 px-5 py-3 text-sm font-medium text-white hover:bg-ink-800"
            >
              Explore decks
            </Link>
            <Link
              href="/signup"
              className="rounded-xl border border-ink-200 px-5 py-3 text-sm font-medium text-ink-700 hover:bg-ink-100"
            >
              Create free account
            </Link>
          </div>
        </div>

        <div className="mx-auto w-full max-w-sm">
          <IntroDeck />
        </div>
      </section>

      {/* Features */}
      <section className="border-t border-ink-100 py-12">
        <h2 className="text-center text-sm font-semibold uppercase tracking-wider text-ink-400">
          How it works
        </h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f, i) => (
            <div
              key={f.title}
              className="rounded-2xl border border-ink-100 bg-white p-5"
            >
              <div className="grid h-8 w-8 place-items-center rounded-lg bg-ink-900 text-sm font-semibold text-white">
                {i + 1}
              </div>
              <h3 className="mt-3 font-semibold">{f.title}</h3>
              <p className="mt-1 text-sm text-ink-500">{f.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mb-16 rounded-3xl bg-ink-900 px-6 py-12 text-center text-white">
        <h2 className="text-2xl font-semibold sm:text-3xl">
          Start with a ready-made deck
        </h2>
        <p className="mx-auto mt-2 max-w-md text-ink-200">
          Japanese, Polish, world capitals, first aid, science essentials — all
          ready to train right now.
        </p>
        <Link
          href="/decks"
          className="mt-6 inline-block rounded-xl bg-white px-5 py-3 text-sm font-medium text-ink-900 hover:bg-ink-100"
        >
          Browse the library
        </Link>
      </section>
    </div>
  );
}
