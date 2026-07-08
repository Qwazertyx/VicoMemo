import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { MASTERED_INTERVAL_DAYS, isoDate } from "@/lib/srs";
import type { CardProgress, ReviewRow } from "@/lib/types";

export const dynamic = "force-dynamic";

interface DeckStat {
  deckId: string;
  title: string;
  reviews: number;
  knew: number;
  mastered: number;
  tracked: number;
}

export default async function DashboardPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login?redirect=/dashboard");

  const [{ data: reviewData }, { data: progressData }] = await Promise.all([
    supabase
      .from("reviews")
      .select("card_id, deck_id, knew, reviewed_at")
      .eq("user_id", user.id)
      .order("reviewed_at", { ascending: false }),
    supabase
      .from("card_progress")
      .select("card_id, deck_id, interval_days, due_date")
      .eq("user_id", user.id),
  ]);

  const reviews = (reviewData ?? []) as Pick<
    ReviewRow,
    "card_id" | "deck_id" | "knew" | "reviewed_at"
  >[];
  const progress = (progressData ?? []) as Pick<
    CardProgress,
    "card_id" | "deck_id" | "interval_days" | "due_date"
  >[];

  const totalReviews = reviews.length;
  const knewCount = reviews.filter((r) => r.knew).length;
  const accuracy =
    totalReviews === 0 ? 0 : Math.round((knewCount / totalReviews) * 100);
  const mastered = progress.filter(
    (p) => p.interval_days >= MASTERED_INTERVAL_DAYS
  ).length;
  const today = isoDate();
  const dueToday = progress.filter((p) => p.due_date <= today).length;

  // ---- Streak (consecutive days up to today with >=1 review) ----
  const reviewDays = new Set(
    reviews.map((r) => r.reviewed_at.slice(0, 10)) // yyyy-mm-dd (UTC)
  );
  let streak = 0;
  {
    const d = new Date();
    // If nothing today, allow the streak to count from yesterday.
    if (!reviewDays.has(isoDate(d))) d.setDate(d.getDate() - 1);
    while (reviewDays.has(isoDate(d))) {
      streak++;
      d.setDate(d.getDate() - 1);
    }
  }

  // ---- Last 14 days activity ----
  const days: { date: string; label: string; count: number }[] = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = isoDate(d);
    days.push({
      date: key,
      label: d.toLocaleDateString(undefined, { weekday: "short" }).slice(0, 1),
      count: reviews.filter((r) => r.reviewed_at.slice(0, 10) === key).length,
    });
  }
  const maxDay = Math.max(1, ...days.map((d) => d.count));

  // ---- Per-deck breakdown ----
  const deckIds = Array.from(
    new Set([...reviews.map((r) => r.deck_id), ...progress.map((p) => p.deck_id)])
  );
  const deckTitles: Record<string, string> = {};
  if (deckIds.length > 0) {
    const { data: deckRows } = await supabase
      .from("decks")
      .select("id, title")
      .in("id", deckIds);
    for (const d of deckRows ?? []) deckTitles[d.id] = d.title;
  }
  const deckStats: DeckStat[] = deckIds
    .map((id) => {
      const dReviews = reviews.filter((r) => r.deck_id === id);
      const dProgress = progress.filter((p) => p.deck_id === id);
      return {
        deckId: id,
        title: deckTitles[id] ?? "Deleted deck",
        reviews: dReviews.length,
        knew: dReviews.filter((r) => r.knew).length,
        mastered: dProgress.filter(
          (p) => p.interval_days >= MASTERED_INTERVAL_DAYS
        ).length,
        tracked: dProgress.length,
      };
    })
    .sort((a, b) => b.reviews - a.reviews);

  return (
    <div className="mx-auto max-w-4xl px-5 py-10">
      <h1 className="text-2xl font-semibold tracking-tight">Your progress</h1>
      <p className="mt-1 text-sm text-ink-500">
        Everything you&apos;ve trained, and what&apos;s due next.
      </p>

      {totalReviews === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-ink-200 p-8 text-center">
          <p className="text-ink-500">
            You haven&apos;t trained any cards yet.
          </p>
          <Link
            href="/decks"
            className="mt-4 inline-block rounded-xl bg-ink-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-ink-800"
          >
            Start training
          </Link>
        </div>
      ) : (
        <>
          {/* Headline stats */}
          <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <BigStat label="Total reviews" value={totalReviews} />
            <BigStat label="Accuracy" value={`${accuracy}%`} />
            <BigStat label="Day streak" value={`${streak}🔥`} />
            <BigStat label="Cards mastered" value={mastered} />
          </div>

          {/* Activity chart */}
          <section className="mt-8 rounded-2xl border border-ink-100 bg-white p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-ink-400">
                Last 14 days
              </h2>
              <span className="text-sm text-ink-500">
                {dueToday} due today
              </span>
            </div>
            <div className="mt-5 flex h-32 items-end justify-between gap-1.5">
              {days.map((d) => (
                <div
                  key={d.date}
                  className="flex flex-1 flex-col items-center gap-1"
                >
                  <div
                    className="w-full rounded-t bg-accent/80"
                    style={{
                      height: `${Math.max(4, (d.count / maxDay) * 100)}%`,
                    }}
                    title={`${d.count} reviews on ${d.date}`}
                  />
                  <span className="text-[10px] text-ink-300">{d.label}</span>
                </div>
              ))}
            </div>
          </section>

          {/* Per-deck breakdown */}
          <section className="mt-8">
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-ink-400">
              By deck
            </h2>
            <ul className="space-y-2">
              {deckStats.map((d) => {
                const acc =
                  d.reviews === 0
                    ? 0
                    : Math.round((d.knew / d.reviews) * 100);
                return (
                  <li
                    key={d.deckId}
                    className="rounded-2xl border border-ink-100 bg-white p-4"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <Link
                        href={`/decks/${d.deckId}`}
                        className="font-medium hover:text-accent"
                      >
                        {d.title}
                      </Link>
                      <Link
                        href={`/decks/${d.deckId}/train`}
                        className="rounded-lg border border-ink-200 px-3 py-1 text-xs font-medium text-ink-700 hover:bg-ink-100"
                      >
                        Train
                      </Link>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-sm text-ink-500">
                      <span>{d.reviews} reviews</span>
                      <span>{acc}% accuracy</span>
                      <span>
                        {d.mastered}/{d.tracked} mastered
                      </span>
                    </div>
                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-ink-100">
                      <div
                        className="h-full rounded-full bg-good"
                        style={{ width: `${acc}%` }}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        </>
      )}
    </div>
  );
}

function BigStat({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-ink-100 bg-white p-5">
      <div className="text-2xl font-bold">{value}</div>
      <div className="mt-1 text-xs uppercase tracking-wide text-ink-400">
        {label}
      </div>
    </div>
  );
}
