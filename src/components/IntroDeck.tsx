"use client";

import { useState } from "react";
import Link from "next/link";
import { SwipeableCard } from "./SwipeableCard";

const INTRO_CARDS: { front: React.ReactNode; back: React.ReactNode }[] = [
  {
    front: "What is MemoDeck?",
    back: "A place to memorise anything — languages, geography, science — with flashcards you actually remember.",
  },
  {
    front: "How does a card work?",
    back: "Tap the card to flip it and reveal the answer. Go on — this whole intro is a real deck.",
  },
  {
    front: "Knew the answer?",
    back: "Swipe right → for cards you got right. Swipe left ← for the ones you missed.",
  },
  {
    front: "Why swipe?",
    back: "MemoDeck uses spaced repetition: cards you miss come back soon, cards you know return later. Efficient memory.",
  },
  {
    front: "Make it yours",
    back: "Build your own decks, or explore public decks from the community. Sign up to save progress & see your stats.",
  },
  {
    front: "Ready?",
    back: "Swipe one more time to jump into the decks →",
  },
];

export function IntroDeck() {
  const [index, setIndex] = useState(0);
  const [done, setDone] = useState(false);

  function next() {
    if (index >= INTRO_CARDS.length - 1) {
      setDone(true);
    } else {
      setIndex((i) => i + 1);
    }
  }

  if (done) {
    return (
      <div className="flex min-h-[19rem] flex-col items-center justify-center gap-4 rounded-3xl border border-ink-100 bg-white p-7 text-center shadow-card">
        <p className="text-2xl font-semibold">You&apos;ve got it. 🎉</p>
        <p className="max-w-xs text-sm text-ink-500">
          That&apos;s exactly how training works. Now pick a real deck and start
          learning.
        </p>
        <div className="mt-2 flex flex-wrap justify-center gap-2">
          <Link
            href="/decks"
            className="rounded-xl bg-ink-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-ink-800"
          >
            Explore decks
          </Link>
          <button
            onClick={() => {
              setDone(false);
              setIndex(0);
            }}
            className="rounded-xl border border-ink-200 px-4 py-2.5 text-sm font-medium text-ink-700 hover:bg-ink-100"
          >
            Replay intro
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* key forces a fresh card (resets flip state) on each advance */}
      <SwipeableCard
        key={index}
        front={INTRO_CARDS[index].front}
        back={INTRO_CARDS[index].back}
        frontLabel={`Intro card ${index + 1} / ${INTRO_CARDS.length}`}
        backLabel="Got it"
        leftLabel="Skip"
        rightLabel="Next"
        onSwipe={next}
      />
      <div className="mt-4 flex items-center justify-center gap-1.5">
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
