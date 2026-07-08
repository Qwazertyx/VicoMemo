export interface ParsedCard {
  front: string;
  back: string;
}

/** Upper bounds. MAX_FIELD matches the cards.front/back DB check constraint. */
export const MAX_IMPORT_CARDS = 2000;
const MAX_FIELD = 5000;

/**
 * Parse plain text into flashcards — one card per line.
 *
 * The front and back of each card are separated by the first delimiter found on
 * the line, in priority order: a TAB, then " | ", then "|", then a comma. Tab
 * is the most reliable (and what Anki/Quizlet exports use), so it's preferred.
 * Blank lines and lines starting with "#" (treated as comments) are skipped.
 */
export function parseCardsFromText(text: string): ParsedCard[] {
  const cards: ParsedCard[] = [];

  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;

    const sep = line.includes("\t")
      ? "\t"
      : line.includes(" | ")
        ? " | "
        : line.includes("|")
          ? "|"
          : line.includes(",")
            ? ","
            : null;
    if (!sep) continue;

    const at = line.indexOf(sep);
    const front = line.slice(0, at).trim().slice(0, MAX_FIELD);
    const back = line.slice(at + sep.length).trim().slice(0, MAX_FIELD);
    if (!front || !back) continue;

    cards.push({ front, back });
    if (cards.length >= MAX_IMPORT_CARDS) break;
  }

  return cards;
}

/** Split an array into chunks of at most `size` (used to batch large inserts). */
export function chunk<T>(arr: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
}
