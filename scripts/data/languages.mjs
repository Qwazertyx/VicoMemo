import { cards as japanese } from "./lang/japanese.mjs";
import { cards as polish } from "./lang/polish.mjs";
import { cards as korean } from "./lang/korean.mjs";
import { cards as spanish } from "./lang/spanish.mjs";
import { cards as english } from "./lang/english.mjs";
import { cards as french } from "./lang/french.mjs";

// Each language is a public "system" deck. Fronts are English prompts; backs are
// the target language (with romanization for Japanese & Korean). Add more rows to
// the per-language files to grow any deck toward 500+ words.
export const languageDecks = [
  {
    id: "a0000001-0000-4000-8000-000000000001",
    title: "Spanish Essentials",
    description:
      "The most useful everyday Spanish — greetings, numbers, food, travel, verbs and more. English prompt → Spanish.",
    cards: spanish,
  },
  {
    id: "a0000001-0000-4000-8000-000000000002",
    title: "French Essentials",
    description:
      "Core everyday French to get around France — greetings, numbers, food, travel and common verbs. English prompt → French.",
    cards: french,
  },
  {
    id: "a0000001-0000-4000-8000-000000000003",
    title: "Japanese Essentials",
    description:
      "Practical Japanese for a first trip — greetings, numbers and survival vocabulary. English → kana with romaji.",
    cards: japanese,
  },
  {
    id: "a0000001-0000-4000-8000-000000000004",
    title: "Korean Essentials",
    description:
      "Everyday Korean for travel and basics — greetings, numbers, food and getting around. English → Hangul with romanization.",
    cards: korean,
  },
  {
    id: "a0000001-0000-4000-8000-000000000005",
    title: "Polish Essentials",
    description:
      "Core Polish to get around Poland — greetings, numbers, food, travel and common verbs. English prompt → Polish.",
    cards: polish,
  },
  {
    id: "a0000001-0000-4000-8000-000000000006",
    title: "English Vocabulary Builder",
    description:
      "Useful everyday and intermediate English words with clear definitions — great for learners growing their vocabulary.",
    cards: english,
  },
];
