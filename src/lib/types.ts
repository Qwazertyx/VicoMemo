export type Category =
  | "language"
  | "geography"
  | "health"
  | "science"
  | "other";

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
