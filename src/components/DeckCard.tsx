import Link from "next/link";
import type { Category } from "@/lib/types";

const CATEGORY_STYLE: Record<Category, { label: string; className: string }> = {
  language: { label: "Language", className: "bg-indigo-50 text-indigo-600" },
  geography: { label: "Geography", className: "bg-emerald-50 text-emerald-600" },
  science: { label: "Science", className: "bg-sky-50 text-sky-600" },
  history: { label: "History", className: "bg-orange-50 text-orange-600" },
  philosophy: { label: "Philosophy", className: "bg-violet-50 text-violet-600" },
  psychology: { label: "Psychology", className: "bg-fuchsia-50 text-fuchsia-600" },
  arts: { label: "Arts & Culture", className: "bg-pink-50 text-pink-600" },
  technology: { label: "Technology", className: "bg-cyan-50 text-cyan-600" },
  math: { label: "Math", className: "bg-teal-50 text-teal-600" },
  health: { label: "Health", className: "bg-rose-50 text-rose-600" },
  learning: { label: "Learning", className: "bg-amber-50 text-amber-600" },
  trivia: { label: "Trivia", className: "bg-lime-50 text-lime-600" },
  other: { label: "Other", className: "bg-ink-100 text-ink-600" },
};

interface DeckCardProps {
  id: string;
  title: string;
  description: string | null;
  category: Category;
  cardCount: number;
  badge?: string;
}

export function DeckCard({
  id,
  title,
  description,
  category,
  cardCount,
  badge,
}: DeckCardProps) {
  const cat = CATEGORY_STYLE[category] ?? CATEGORY_STYLE.other;
  return (
    <Link
      href={`/decks/${id}`}
      className="group flex flex-col rounded-2xl border border-ink-100 bg-white p-5 transition hover:border-ink-300 hover:shadow-card"
    >
      <div className="flex items-center gap-2">
        <span
          className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${cat.className}`}
        >
          {cat.label}
        </span>
        {badge && (
          <span className="rounded-full bg-ink-900 px-2.5 py-0.5 text-xs font-medium text-white">
            {badge}
          </span>
        )}
      </div>
      <h3 className="mt-3 font-semibold leading-snug group-hover:text-accent">
        {title}
      </h3>
      {description && (
        <p className="mt-1 line-clamp-2 text-sm text-ink-500">{description}</p>
      )}
      <span className="mt-4 text-xs text-ink-400">
        {cardCount} card{cardCount === 1 ? "" : "s"}
      </span>
    </Link>
  );
}
