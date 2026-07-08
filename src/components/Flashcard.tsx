"use client";

import { useState } from "react";

interface FlashcardProps {
  front: React.ReactNode;
  back: React.ReactNode;
  frontLabel?: string;
  backLabel?: string;
  className?: string;
}

/**
 * A self-contained tap-to-flip card. Click / tap or press Enter to reveal
 * the back. Presentational only — no scoring logic.
 */
export function Flashcard({
  front,
  back,
  frontLabel = "Question",
  backLabel = "Answer",
  className = "",
}: FlashcardProps) {
  const [flipped, setFlipped] = useState(false);

  return (
    <button
      type="button"
      onClick={() => setFlipped((f) => !f)}
      aria-pressed={flipped}
      className={`flip-card block w-full text-left ${className}`}
    >
      <div className={`flip-inner relative ${flipped ? "is-flipped" : ""}`}>
        {/* Front */}
        <div className="flip-face flex min-h-[16rem] flex-col justify-between rounded-3xl border border-ink-100 bg-white p-7 shadow-card">
          <span className="text-xs font-medium uppercase tracking-wider text-ink-300">
            {frontLabel}
          </span>
          <span className="text-2xl font-semibold leading-snug sm:text-3xl">
            {front}
          </span>
          <span className="text-xs text-ink-300">Tap to flip</span>
        </div>
        {/* Back */}
        <div className="flip-face flip-back absolute inset-0 flex min-h-[16rem] flex-col justify-between rounded-3xl border border-accent/20 bg-accent-soft p-7 shadow-card">
          <span className="text-xs font-medium uppercase tracking-wider text-accent/70">
            {backLabel}
          </span>
          <span className="text-2xl font-semibold leading-snug text-ink-900 sm:text-3xl">
            {back}
          </span>
          <span className="text-xs text-accent/60">Tap to flip back</span>
        </div>
      </div>
    </button>
  );
}
