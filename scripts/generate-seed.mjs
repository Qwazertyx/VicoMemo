// Generates supabase/seed.sql from the data files in scripts/data/.
// Run with:  npm run seed:gen   (or: node scripts/generate-seed.mjs)
//
// Keeping the content in plain data files + this generator means growing a deck
// (e.g. a language toward 500 words) is just editing an array and re-running.

import { writeFileSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

import { languageDecks } from "./data/languages.mjs";
import { countries, flagEmoji } from "./data/countries.mjs";
import { learning, firstAid, science } from "./data/knowledge.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = join(__dirname, "..", "supabase", "seed.sql");
const IMPORT_DIR = join(__dirname, "..", "import-decks");

/**
 * Parse a drop-in deck text file (from import-decks/) into [front, back] pairs.
 * One card per line; front/back split on the first tab, " | ", "|", or comma;
 * blank lines and "#" comments ignored. Mirrors the app's importer.
 */
function parseTxtCards(fileName) {
  const text = readFileSync(join(IMPORT_DIR, fileName), "utf8");
  const cards = [];
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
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
    const front = line.slice(0, at).trim();
    const back = line.slice(at + sep.length).trim();
    if (front && back) cards.push([front, back]);
  }
  return cards;
}

/** Escape a string for a single-quoted SQL literal. */
const q = (s) => `'${String(s).replace(/'/g, "''")}'`;

/**
 * Build one deck's SQL.
 * @param {{id:string,title:string,description:string,category:string,cards:[string,string][]}} deck
 */
function deckSql(deck) {
  const lines = [];
  lines.push(
    `insert into public.decks (id, owner_id, title, description, category, is_public, is_system)`
  );
  lines.push(
    `values (${q(deck.id)}, null, ${q(deck.title)}, ${q(deck.description)}, ${q(
      deck.category
    )}, true, true);`
  );
  lines.push("");
  lines.push(
    `insert into public.cards (deck_id, front, back, position) values`
  );
  const values = deck.cards.map(
    ([front, back], i) => `  (${q(deck.id)}, ${q(front)}, ${q(back)}, ${i + 1})`
  );
  lines.push(values.join(",\n") + ";");
  lines.push("");
  return lines.join("\n");
}

// ---- Assemble all decks ----
const decks = [];

// Languages
for (const d of languageDecks) decks.push({ ...d, category: "language" });

// Geography: capitals + flags
decks.push({
  id: "b0000002-0000-4000-8000-000000000001",
  title: "World Capitals (All Countries)",
  description:
    "The capital city of every country in the world. A complete, satisfying geography challenge.",
  category: "geography",
  cards: countries.map((c) => [`Capital of ${c.name}?`, c.capital]),
});

decks.push({
  id: "b0000002-0000-4000-8000-000000000002",
  title: "Flags of the World",
  description:
    "Recognise the flag of every country. Flags are shown as emoji generated from official ISO codes.",
  category: "geography",
  cards: countries.map((c) => [`Which country? ${flagEmoji(c.code)}`, c.name]),
});

// Knowledge
decks.push({
  id: "c0000003-0000-4000-8000-000000000001",
  title: "How to Learn (Study Science)",
  description:
    "Evidence-based techniques that actually improve memory — spaced repetition, active recall, sleep and more. Sources cited on each card.",
  category: "learning",
  cards: learning,
});

decks.push({
  id: "c0000003-0000-4000-8000-000000000002",
  title: "First Aid & Everyday Survival",
  description:
    "Genuinely useful, potentially life-saving knowledge: emergency numbers, CPR basics, and how to react when things go wrong.",
  category: "health",
  cards: firstAid,
});

decks.push({
  id: "c0000003-0000-4000-8000-000000000003",
  title: "Science Essentials",
  description:
    "Core facts across biology, chemistry, physics and astronomy — the things every curious person should know.",
  category: "science",
  cards: science,
});

// General-knowledge decks — cards live in the import-decks/*.txt files so the
// same content powers both the drag-and-drop importer and these starter decks.
const generalDecks = [
  {
    id: "d0000004-0000-4000-8000-000000000001",
    file: "Cognitive Biases.txt",
    title: "Cognitive Biases",
    category: "psychology",
    description:
      "The mental shortcuts and glitches that quietly skew how we think and decide.",
  },
  {
    id: "d0000004-0000-4000-8000-000000000002",
    file: "Logical Fallacies.txt",
    title: "Logical Fallacies",
    category: "philosophy",
    description:
      "Spot the flaws in an argument — including your own — with these common reasoning errors.",
  },
  {
    id: "d0000004-0000-4000-8000-000000000003",
    file: "Thought Experiments.txt",
    title: "Thought Experiments",
    category: "philosophy",
    description:
      "Famous mind-benders that probe reality, identity, ethics and knowledge.",
  },
  {
    id: "d0000004-0000-4000-8000-000000000004",
    file: "Psychology Effects.txt",
    title: "Psychology Effects",
    category: "psychology",
    description:
      "Named quirks of the human mind, from the Zeigarnik effect to the bystander effect.",
  },
  {
    id: "d0000004-0000-4000-8000-000000000005",
    file: "Word Origins.txt",
    title: "Word Origins",
    category: "language",
    description: "The surprising hidden histories behind everyday words.",
  },
  {
    id: "d0000004-0000-4000-8000-000000000006",
    file: "Idioms and Their Origins.txt",
    title: "Idioms & Their Origins",
    category: "language",
    description: "Where common English sayings actually come from.",
  },
  {
    id: "d0000004-0000-4000-8000-000000000007",
    file: "Mind-Blowing Facts.txt",
    title: "Mind-Blowing Facts",
    category: "trivia",
    description:
      "Astonishing true facts that sound made up — a quick hit of wonder.",
  },
  {
    id: "d0000004-0000-4000-8000-000000000008",
    file: "Space and Astronomy.txt",
    title: "Space & Astronomy",
    category: "science",
    description:
      "Planets, stars, black holes and the big ideas of the cosmos.",
  },
  {
    id: "d0000004-0000-4000-8000-000000000009",
    file: "Everyday Science.txt",
    title: "Everyday Science",
    category: "science",
    description:
      "The science behind daily life — the 'why does that happen?' questions.",
  },
  {
    id: "d0000004-0000-4000-8000-000000000010",
    file: "The Human Body.txt",
    title: "The Human Body",
    category: "science",
    description: "Surprising facts about the machine you live in.",
  },
  {
    id: "d0000004-0000-4000-8000-000000000011",
    file: "Great Ideas from Great Thinkers.txt",
    title: "Great Ideas from Great Thinkers",
    category: "history",
    description: "One big idea each from history's most influential minds.",
  },
  {
    id: "d0000004-0000-4000-8000-000000000012",
    file: "Stoic Wisdom.txt",
    title: "Stoic Wisdom",
    category: "philosophy",
    description:
      "Practical philosophy from the Stoics for a calmer, more deliberate life.",
  },
];

for (const d of generalDecks) {
  decks.push({
    id: d.id,
    title: d.title,
    description: d.description,
    category: d.category,
    cards: parseTxtCards(d.file),
  });
}

// ---- Emit SQL ----
const header = `-- =============================================================
-- VicoMemo seed data — public "system" decks.
-- AUTO-GENERATED by scripts/generate-seed.mjs — do not edit by hand.
-- Edit the data files in scripts/data/ and re-run \`npm run seed:gen\`.
-- Run AFTER schema.sql, in the Supabase SQL editor. Safe to re-run.
-- =============================================================

delete from public.decks where is_system = true;

`;

const body = decks.map(deckSql).join("\n");

writeFileSync(OUT, header + body, "utf8");

const totalCards = decks.reduce((n, d) => n + d.cards.length, 0);
console.log(
  `Wrote ${OUT}\n  ${decks.length} decks, ${totalCards} cards total.`
);
for (const d of decks) console.log(`  - ${d.title}: ${d.cards.length}`);
