"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { SwipeableCard, type SwipeDirection } from "./SwipeableCard";
import { schedule, isDue } from "@/lib/srs";
import type { Card, CardProgress } from "@/lib/types";

interface Props {
  deckId: string;
  deckTitle: string;
  cards: Card[];
  /** Total cards in the full deck; if greater than `cards.length` a study
   * limit is active and we surface that in the UI. */
  deckCardCount?: number;
  initialProgress: Record<string, CardProgress>;
  isAuthed: boolean;
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function TrainingSession({
  deckId,
  deckTitle,
  cards,
  deckCardCount,
  initialProgress,
  isAuthed,
}: Props) {
  const supabase = createClient();
  const isLimited = (deckCardCount ?? cards.length) > cards.length;
  const userIdRef = useRef<string | null>(null);
  const progressRef = useRef<Record<string, CardProgress>>({
    ...initialProgress,
  });

  const [queue, setQueue] = useState<Card[]>([]);
  const [pos, setPos] = useState(0);
  const [knew, setKnew] = useState(0);
  const [missed, setMissed] = useState(0);
  const [phase, setPhase] = useState<"loading" | "caughtUp" | "active" | "done">(
    "loading"
  );

  // Build the initial queue of due cards on mount.
  useEffect(() => {
    if (isAuthed) {
      supabase.auth.getUser().then(({ data }) => {
        userIdRef.current = data.user?.id ?? null;
      });
    }
    startSession(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function buildDueQueue(): Card[] {
    return shuffle(cards.filter((c) => isDue(progressRef.current[c.id] ?? null)));
  }

  function startSession(practiceAll: boolean) {
    const next = practiceAll ? shuffle(cards) : buildDueQueue();
    setKnew(0);
    setMissed(0);
    setPos(0);
    if (next.length === 0) {
      setPhase("caughtUp");
    } else {
      setQueue(next);
      setPhase("active");
    }
  }

  async function persist(card: Card, didKnow: boolean) {
    const userId = userIdRef.current;
    if (!userId) return;
    const prev = progressRef.current[card.id] ?? null;
    const upd = schedule(prev, didKnow);
    const row: CardProgress = {
      user_id: userId,
      card_id: card.id,
      deck_id: deckId,
      repetitions: upd.repetitions,
      ease_factor: upd.ease_factor,
      interval_days: upd.interval_days,
      due_date: upd.due_date,
      last_result: upd.last_result,
      updated_at: new Date().toISOString(),
    };
    progressRef.current[card.id] = row;

    await Promise.all([
      supabase
        .from("card_progress")
        .upsert(row, { onConflict: "user_id,card_id" }),
      supabase.from("reviews").insert({
        user_id: userId,
        card_id: card.id,
        deck_id: deckId,
        knew: didKnow,
      }),
    ]);
  }

  function onSwipe(dir: SwipeDirection) {
    const card = queue[pos];
    if (!card) return;
    const didKnow = dir === "right";

    if (didKnow) setKnew((k) => k + 1);
    else setMissed((m) => m + 1);

    if (isAuthed) {
      // Fire-and-forget; UI advances immediately.
      persist(card, didKnow).catch(() => {});
    }

    // Missed cards come back later in the same session.
    const nextQueue = didKnow ? queue : [...queue, card];
    const nextPos = pos + 1;
    if (nextPos >= nextQueue.length) {
      setPhase("done");
    } else {
      setQueue(nextQueue);
      setPos(nextPos);
    }
  }

  const total = queue.length;
  const currentCard = queue[pos];
  const progressPct = useMemo(
    () => (total === 0 ? 0 : Math.round((pos / total) * 100)),
    [pos, total]
  );

  // Keyboard shortcuts: ← rate "didn't know", → rate "knew it".
  useEffect(() => {
    if (phase !== "active") return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "ArrowLeft") onSwipe("left");
      else if (e.key === "ArrowRight") onSwipe("right");
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, pos, queue]);

  // ---- Render states ----
  if (phase === "loading") {
    return <CenteredNote>Preparing your session…</CenteredNote>;
  }

  if (phase === "caughtUp") {
    return (
      <div className="mx-auto max-w-md px-5 py-16 text-center">
        <div className="text-4xl">🎉</div>
        <h1 className="mt-3 text-2xl font-semibold">You&apos;re all caught up!</h1>
        <p className="mt-2 text-ink-500">
          {isLimited ? (
            <>
              None of the first{" "}
              <span className="font-medium">{cards.length}</span> cards in{" "}
              <span className="font-medium">{deckTitle}</span> are due right now.
            </>
          ) : (
            <>
              No cards in <span className="font-medium">{deckTitle}</span> are due
              for review right now. Come back later, or practice the whole deck
              anyway.
            </>
          )}
        </p>
        {isLimited && (
          <p className="mt-3 text-sm text-ink-400">
            Learned these? Raise your study limit on the deck page to add more.
          </p>
        )}
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => startSession(true)}
            className="rounded-xl bg-ink-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-ink-800"
          >
            {isLimited ? "Practice these again" : "Practice all cards"}
          </button>
          <Link
            href={`/decks/${deckId}`}
            className="rounded-xl border border-ink-200 px-5 py-2.5 text-sm font-medium text-ink-700 hover:bg-ink-100"
          >
            Back to deck
          </Link>
        </div>
      </div>
    );
  }

  if (phase === "done") {
    const reviewed = knew + missed;
    const accuracy = reviewed === 0 ? 0 : Math.round((knew / reviewed) * 100);
    return (
      <div className="mx-auto max-w-md px-5 py-16 text-center">
        <div className="text-4xl">✅</div>
        <h1 className="mt-3 text-2xl font-semibold">Session complete</h1>
        <div className="mx-auto mt-6 grid max-w-xs grid-cols-3 gap-3">
          <Stat label="Knew" value={knew} tone="good" />
          <Stat label="Missed" value={missed} tone="bad" />
          <Stat label="Accuracy" value={`${accuracy}%`} />
        </div>
        {!isAuthed && (
          <p className="mt-6 rounded-xl bg-accent-soft p-4 text-sm text-ink-700">
            <Link href="/signup" className="font-medium text-accent hover:underline">
              Sign up
            </Link>{" "}
            to save this progress and use spaced repetition across sessions.
          </p>
        )}
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => startSession(false)}
            className="rounded-xl bg-ink-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-ink-800"
          >
            Train again
          </button>
          <Link
            href={`/decks/${deckId}`}
            className="rounded-xl border border-ink-200 px-5 py-2.5 text-sm font-medium text-ink-700 hover:bg-ink-100"
          >
            Back to deck
          </Link>
          {isAuthed && (
            <Link
              href="/dashboard"
              className="rounded-xl border border-ink-200 px-5 py-2.5 text-sm font-medium text-ink-700 hover:bg-ink-100"
            >
              See progress
            </Link>
          )}
        </div>
      </div>
    );
  }

  // active
  return (
    <div className="mx-auto max-w-md px-5 py-8">
      {/* Header / progress */}
      <div className="flex items-center justify-between text-sm text-ink-500">
        <Link href={`/decks/${deckId}`} className="hover:text-ink-900">
          ✕ Exit
        </Link>
        <div className="flex items-center gap-2">
          {isLimited && (
            <span className="rounded-full bg-accent/10 px-2 py-0.5 text-xs font-medium text-accent">
              First {cards.length} of {deckCardCount}
            </span>
          )}
          <span>
            {pos + 1} / {total}
          </span>
        </div>
      </div>
      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-ink-100">
        <div
          className="h-full rounded-full bg-ink-900 transition-all"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      <div className="mt-6">
        {currentCard && (
          <SwipeableCard
            key={`${currentCard.id}-${pos}`}
            front={currentCard.front}
            back={currentCard.back}
            hint={currentCard.hint}
            frontLabel={deckTitle}
            onSwipe={onSwipe}
          />
        )}
      </div>

      {/* Manual buttons as an alternative to swiping */}
      <div className="mt-6 flex items-center justify-center gap-3">
        <button
          onClick={() => onSwipe("left")}
          className="flex h-12 w-32 items-center justify-center gap-2 rounded-xl border border-bad/30 text-sm font-medium text-bad hover:bg-bad/10"
        >
          ← Didn&apos;t know
        </button>
        <button
          onClick={() => onSwipe("right")}
          className="flex h-12 w-32 items-center justify-center gap-2 rounded-xl border border-good/30 text-sm font-medium text-good hover:bg-good/10"
        >
          Knew it →
        </button>
      </div>

      <div className="mt-6 flex justify-center gap-6 text-sm text-ink-400">
        <span>
          <span className="font-semibold text-good">{knew}</span> knew
        </span>
        <span>
          <span className="font-semibold text-bad">{missed}</span> missed
        </span>
      </div>
    </div>
  );
}

function Stat({
  label,
  value,
  tone,
}: {
  label: string;
  value: React.ReactNode;
  tone?: "good" | "bad";
}) {
  const color =
    tone === "good" ? "text-good" : tone === "bad" ? "text-bad" : "text-ink-900";
  return (
    <div className="rounded-2xl border border-ink-100 bg-white p-4">
      <div className={`text-2xl font-bold ${color}`}>{value}</div>
      <div className="mt-1 text-xs uppercase tracking-wide text-ink-400">
        {label}
      </div>
    </div>
  );
}

function CenteredNote({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-md px-5 py-24 text-center text-ink-500">
      {children}
    </div>
  );
}
