import type { CardProgress } from "./types";

/**
 * A lightweight SM-2 style spaced-repetition scheduler.
 *
 * The training UI only exposes a binary judgement:
 *   - swipe right  => "knew"    (a good recall)
 *   - swipe left   => "didn't know" (a lapse)
 *
 * We translate that into interval / ease updates. Cards you know keep
 * stretching further into the future; cards you miss reset to be seen again
 * in the same session / next day.
 */

export const DEFAULT_EASE = 2.5;
export const MIN_EASE = 1.3;

/** A card is considered "mastered" once it survives to a long interval. */
export const MASTERED_INTERVAL_DAYS = 21;

export interface SrsUpdate {
  repetitions: number;
  ease_factor: number;
  interval_days: number;
  due_date: string; // ISO date (yyyy-mm-dd)
  last_result: boolean;
}

function addDays(base: Date, days: number): Date {
  const d = new Date(base);
  d.setDate(d.getDate() + days);
  return d;
}

/** ISO date (yyyy-mm-dd) in UTC, for a due-date comparison that ignores time. */
export function isoDate(date: Date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

/**
 * Compute the next scheduling state for a card given the current progress
 * (or `null` for a brand-new card) and whether the user knew it.
 */
export function schedule(
  current: Pick<
    CardProgress,
    "repetitions" | "ease_factor" | "interval_days"
  > | null,
  knew: boolean,
  now: Date = new Date()
): SrsUpdate {
  const prevReps = current?.repetitions ?? 0;
  const prevEase = current?.ease_factor ?? DEFAULT_EASE;
  const prevInterval = current?.interval_days ?? 0;

  if (!knew) {
    // Lapse: reset the streak, nudge ease down, show again today.
    const ease = Math.max(MIN_EASE, prevEase - 0.2);
    return {
      repetitions: 0,
      ease_factor: Number(ease.toFixed(2)),
      interval_days: 0,
      due_date: isoDate(now),
      last_result: false,
    };
  }

  const repetitions = prevReps + 1;
  let interval: number;
  if (repetitions === 1) {
    interval = 1;
  } else if (repetitions === 2) {
    interval = 3;
  } else {
    interval = Math.round(Math.max(1, prevInterval) * prevEase);
  }

  // Reward correct recalls with a small ease bump (capped).
  const ease = Math.min(2.7, prevEase + 0.1);

  return {
    repetitions,
    ease_factor: Number(ease.toFixed(2)),
    interval_days: interval,
    due_date: isoDate(addDays(now, interval)),
    last_result: true,
  };
}

/** Is this progress row due for review today (or overdue)? */
export function isDue(progress: Pick<CardProgress, "due_date"> | null): boolean {
  if (!progress) return true; // new cards are always due
  return progress.due_date <= isoDate();
}
