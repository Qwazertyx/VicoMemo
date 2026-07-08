"use client";

import { useState } from "react";
import {
  motion,
  useMotionValue,
  useTransform,
  animate,
  type PanInfo,
} from "framer-motion";

export type SwipeDirection = "left" | "right";

interface SwipeableCardProps {
  front: React.ReactNode;
  back: React.ReactNode;
  frontLabel?: string;
  backLabel?: string;
  leftLabel?: string; // shown when dragging left  (e.g. "Didn't know")
  rightLabel?: string; // shown when dragging right (e.g. "Knew it")
  onSwipe: (dir: SwipeDirection) => void;
  hint?: string | null;
}

const SWIPE_THRESHOLD = 110;

/**
 * A draggable, tap-to-flip flashcard.
 * - Tap  -> flip between front and back
 * - Drag left / right past the threshold -> onSwipe("left" | "right")
 * Colored overlays fade in while dragging to preview the judgement.
 */
export function SwipeableCard({
  front,
  back,
  frontLabel = "Question",
  backLabel = "Answer",
  leftLabel = "Didn't know",
  rightLabel = "Knew it",
  onSwipe,
  hint,
}: SwipeableCardProps) {
  const [flipped, setFlipped] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const x = useMotionValue(0);

  const rotate = useTransform(x, [-200, 200], [-12, 12]);
  const rightOpacity = useTransform(x, [10, SWIPE_THRESHOLD], [0, 1]);
  const leftOpacity = useTransform(x, [-SWIPE_THRESHOLD, -10], [1, 0]);

  function handleDragEnd(_: unknown, info: PanInfo) {
    const power = info.offset.x + info.velocity.x * 0.2;
    if (power > SWIPE_THRESHOLD) {
      animate(x, 400, { duration: 0.2 });
      onSwipe("right");
    } else if (power < -SWIPE_THRESHOLD) {
      animate(x, -400, { duration: 0.2 });
      onSwipe("left");
    } else {
      animate(x, 0, { type: "spring", stiffness: 400, damping: 30 });
    }
  }

  return (
    <motion.div
      className="flip-card relative w-full cursor-grab touch-none select-none active:cursor-grabbing"
      style={{ x, rotate }}
      drag="x"
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.6}
      onDragEnd={handleDragEnd}
      onTap={() => setFlipped((f) => !f)}
      whileTap={{ scale: 0.98 }}
    >
      {/* Judgement overlays */}
      <motion.div
        style={{ opacity: rightOpacity }}
        className="pointer-events-none absolute left-4 top-4 z-20 rotate-[-8deg] rounded-lg border-2 border-good px-3 py-1 text-sm font-bold uppercase tracking-wide text-good"
      >
        {rightLabel}
      </motion.div>
      <motion.div
        style={{ opacity: leftOpacity }}
        className="pointer-events-none absolute right-4 top-4 z-20 rotate-[8deg] rounded-lg border-2 border-bad px-3 py-1 text-sm font-bold uppercase tracking-wide text-bad"
      >
        {leftLabel}
      </motion.div>

      <div className={`flip-inner relative ${flipped ? "is-flipped" : ""}`}>
        {/* Front */}
        <div className="flip-face flex min-h-[19rem] flex-col justify-between rounded-3xl border border-ink-100 bg-white p-7 shadow-card">
          <span className="text-xs font-medium uppercase tracking-wider text-ink-300">
            {frontLabel}
          </span>
          <span className="text-center text-2xl font-semibold leading-snug sm:text-3xl">
            {front}
          </span>
          <div className="flex items-center justify-between text-xs text-ink-300">
            <span>Tap to flip</span>
            {hint ? (
              <button
                type="button"
                onPointerDownCapture={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.stopPropagation();
                  setShowHint((s) => !s);
                }}
                className="rounded px-2 py-0.5 text-accent hover:bg-accent-soft"
              >
                {showHint ? hint : "Hint"}
              </button>
            ) : (
              <span />
            )}
          </div>
        </div>
        {/* Back */}
        <div className="flip-face flip-back absolute inset-0 flex min-h-[19rem] flex-col justify-between rounded-3xl border border-accent/20 bg-accent-soft p-7 shadow-card">
          <span className="text-xs font-medium uppercase tracking-wider text-accent/70">
            {backLabel}
          </span>
          <span className="text-center text-2xl font-semibold leading-snug text-ink-900 sm:text-3xl">
            {back}
          </span>
          <span className="text-xs text-accent/60">
            Swipe ← if you missed it, → if you knew it
          </span>
        </div>
      </div>
    </motion.div>
  );
}
