export type Category =
  | "language"
  | "geography"
  | "science"
  | "history"
  | "philosophy"
  | "psychology"
  | "arts"
  | "technology"
  | "math"
  | "health"
  | "learning"
  | "trivia"
  | "other";

export const CATEGORY_OPTIONS: { value: Category; label: string }[] = [
  { value: "language", label: "Language" },
  { value: "geography", label: "Geography" },
  { value: "science", label: "Science" },
  { value: "history", label: "History" },
  { value: "philosophy", label: "Philosophy" },
  { value: "psychology", label: "Psychology" },
  { value: "arts", label: "Arts & Culture" },
  { value: "technology", label: "Technology" },
  { value: "math", label: "Math" },
  { value: "health", label: "Health" },
  { value: "learning", label: "Learning" },
  { value: "trivia", label: "Trivia" },
  { value: "other", label: "Other" },
];

export interface Deck {
  id: string;
  owner_id: string | null;
  title: string;
  description: string | null;
  category: Category;
  is_public: boolean;
  is_system: boolean;
  created_at: string;
}

export interface Card {
  id: string;
  deck_id: string;
  front: string;
  back: string;
  hint: string | null;
  position: number;
  created_at: string;
}

export interface CardProgress {
  user_id: string;
  card_id: string;
  deck_id: string;
  repetitions: number;
  ease_factor: number;
  interval_days: number;
  due_date: string; // ISO date
  last_result: boolean | null;
  updated_at: string;
}

export interface ReviewRow {
  id: string;
  user_id: string;
  card_id: string;
  deck_id: string;
  knew: boolean;
  reviewed_at: string;
}

export interface DeckWithCount extends Deck {
  card_count: number;
}
