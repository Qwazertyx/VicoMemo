"use client";

import { useState } from "react";
import Link from "next/link";
import { SwipeableCard } from "./SwipeableCard";

const INTRO_CARDS: { front: React.ReactNode; back: React.ReactNode }[] = [
  {
    front: "👋 Welcome to VicoMemo",
    back: "The app that helps you actually remember what you learn. Swipe through these cards to see how it works — this whole page is a real deck.",
  },
  {
    front: "What is VicoMemo?",
    back: "Flashcards for anything: languages, world geography, science, first aid — or your own custom decks.",
  },
  {
    front: "You just flipped a card 🎉",
    back: "Tap any card to flip it and reveal the answer. That's the core move.",
  },
  {
    front: "Now rate yourself",
    back: "Swipe right → if you knew it. Swipe left ← if you didn't. (On-screen buttons work too.)",
  },
  {
    front: "Why swipe?",
    back: "Cards you miss come back soon; cards you know return later. This is spaced repetition — a proven way to move facts into long-term memory.",
  },
  {
    front: "Make it your own",
    back: "Build private or public decks in the editor, with as many cards as you like.",
  },
  {
    front: "Or explore the library",
    back: "Ready-made public decks: 6 languages, every world capital, flags, science, first aid, and a deck on how to learn better.",
  },
  {
    front: "Track your progress",
    back: "Sign in to save your decks and see accuracy, day streaks and mastered cards on your dashboard.",
  },
  {
    front: "Your data, briefly",
    back: "We only store your account, your decks, and your review results — to power your progress. Full privacy policy is linked at the bottom of the page.",
  },
  {
    front: "Ready to learn something?",
    back: "Swipe one more time to jump into the decks →",
  },
];

export function IntroDeck() {
  const [index, setIndex] = useState(0);
  const [done, setDone] = useState(false);

  function next() {
    if (index >= INTRO_CARDS.length - 1) setDone(true);
    else setIndex((i) => i + 1);
  }

  if (done) {
    return (
      <div className="flex min-h-[20rem] w-full flex-col items-center justify-center gap-4 rounded-3xl border border-ink-100 bg-white p-8 text-center shadow-card">
        <p className="text-2xl font-semibold">That&apos;s how it works. 🎉</p>
        <p className="max-w-xs text-sm text-ink-500">
          Every deck trains exactly like this. Pick one and start.
        </p>
        <div className="mt-2 flex flex-wrap justify-center gap-2">
          <Link
            href="/decks"
            className="rounded-xl bg-ink-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-ink-800"
          >
            Explore decks
          </Link>
          <button
            onClick={() => {
              setDone(false);
              setIndex(0);
            }}
            className="rounded-xl border border-ink-200 px-5 py-2.5 text-sm font-medium text-ink-700 hover:bg-ink-100"
          >
            Replay
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      <SwipeableCard
        key={index}
        front={INTRO_CARDS[index].front}
        back={INTRO_CARDS[index].back}
        frontLabel={`Card ${index + 1} / ${INTRO_CARDS.length}`}
        backLabel="Got it"
        leftLabel="Skip"
        rightLabel="Next"
        onSwipe={next}
      />
      <div className="mt-5 flex items-center justify-center gap-1.5">
        {INTRO_CARDS.map((_, i) => (
          <span
            key={i}
            className={`h-1.5 rounded-full transition-all ${
              i === index ? "w-5 bg-ink-900" : "w-1.5 bg-ink-200"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
