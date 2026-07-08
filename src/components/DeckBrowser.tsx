"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { DeckCard } from "./DeckCard";
import { CATEGORY_OPTIONS, type Category, type DeckWithCount } from "@/lib/types";

interface Props {
  myDecks: DeckWithCount[];
  communityDecks: DeckWithCount[];
  isAuthed: boolean;
}

type Filter = Category | "all";

export function DeckBrowser({ myDecks, communityDecks, isAuthed }: Props) {
  const [filter, setFilter] = useState<Filter>("all");

  // Only show category tabs that actually have decks.
  const presentCategories = useMemo(() => {
    const all = [...myDecks, ...communityDecks];
    return CATEGORY_OPTIONS.filter((c) =>
      all.some((d) => d.category === c.value)
    );
  }, [myDecks, communityDecks]);

  const apply = (decks: DeckWithCount[]) =>
    filter === "all" ? decks : decks.filter((d) => d.category === filter);

  const filteredMine = apply(myDecks);
  const filteredCommunity = apply(communityDecks);

  return (
    <>
      {/* Category tabs */}
      <div className="no-scrollbar mt-8 flex gap-2 overflow-x-auto pb-1">
        <Tab active={filter === "all"} onClick={() => setFilter("all")}>
          All
        </Tab>
        {presentCategories.map((c) => (
          <Tab
            key={c.value}
            active={filter === c.value}
            onClick={() => setFilter(c.value)}
          >
            {c.label}
          </Tab>
        ))}
      </div>

      {isAuthed && (
        <section className="mt-8">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-ink-400">
            Your decks
          </h2>
          {filteredMine.length === 0 ? (
            <p className="mt-4 rounded-2xl border border-dashed border-ink-200 p-6 text-sm text-ink-500">
              {myDecks.length === 0 ? (
                <>
                  You haven&apos;t created any decks yet.{" "}
                  <Link
                    href="/decks/new"
                    className="font-medium text-accent hover:underline"
                  >
                    Create your first deck →
                  </Link>
                </>
              ) : (
                "No decks of yours in this category."
              )}
            </p>
          ) : (
            <Grid decks={filteredMine} ownBadge />
          )}
        </section>
      )}

      <section className="mt-10">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-ink-400">
          Community &amp; starter decks
        </h2>
        {filteredCommunity.length === 0 ? (
          <p className="mt-4 text-sm text-ink-500">
            No decks in this category yet.
          </p>
        ) : (
          <Grid decks={filteredCommunity} />
        )}
      </section>
    </>
  );
}

function Grid({
  decks,
  ownBadge = false,
}: {
  decks: DeckWithCount[];
  ownBadge?: boolean;
}) {
  return (
    <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {decks.map((d) => (
        <DeckCard
          key={d.id}
          id={d.id}
          title={d.title}
          description={d.description}
          category={d.category}
          cardCount={d.card_count}
          badge={
            ownBadge
              ? d.is_public
                ? "Public"
                : "Private"
              : d.is_system
                ? "Starter"
                : undefined
          }
        />
      ))}
    </div>
  );
}

function Tab({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`whitespace-nowrap rounded-full px-4 py-1.5 text-sm font-medium transition ${
        active
          ? "bg-ink-900 text-white"
          : "border border-ink-200 text-ink-600 hover:bg-ink-100"
      }`}
    >
      {children}
    </button>
  );
}
