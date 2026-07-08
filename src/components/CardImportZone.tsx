"use client";

import { useRef, useState } from "react";
import { parseCardsFromText, type ParsedCard } from "@/lib/import";

/**
 * A drag-and-drop / click-to-browse / paste zone that turns a plain-text file
 * into flashcards. Reused by the "create deck" page and the deck editor.
 *
 * - Pass `onParsed` to be notified whenever cards are parsed (the parent owns
 *   what to do with them — e.g. create a deck on submit).
 * - Pass `onImport` to render an action button that hands the parsed cards to
 *   the parent (e.g. append them to an existing deck), clearing on success.
 */
export function CardImportZone({
  onParsed,
  onImport,
  importLabel = "Add cards",
  busy = false,
}: {
  onParsed?: (cards: ParsedCard[], fileName?: string) => void;
  onImport?: (cards: ParsedCard[]) => Promise<void> | void;
  importLabel?: string;
  busy?: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [cards, setCards] = useState<ParsedCard[]>([]);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [importing, setImporting] = useState(false);
  const [showPaste, setShowPaste] = useState(false);
  const [pasteText, setPasteText] = useState("");

  function accept(parsed: ParsedCard[], fileName?: string) {
    if (parsed.length === 0) {
      setCards([]);
      setError(
        "No cards found. Put one card per line as: front <tab or comma> back"
      );
      return;
    }
    setError(null);
    setCards(parsed);
    onParsed?.(parsed, fileName);
  }

  async function readFile(file: File) {
    const okName = /\.(txt|csv|tsv)$/i.test(file.name);
    if (!okName && file.type !== "text/plain") {
      setError("Please choose a .txt, .csv or .tsv file.");
      return;
    }
    try {
      const text = await file.text();
      accept(parseCardsFromText(text), file.name.replace(/\.[^.]+$/, ""));
    } catch {
      setError("Could not read that file.");
    }
  }

  function onDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) void readFile(file);
  }

  function parsePasted() {
    accept(parseCardsFromText(pasteText));
  }

  function clear() {
    setCards([]);
    setError(null);
    setPasteText("");
    onParsed?.([]);
  }

  async function runImport() {
    if (!onImport || cards.length === 0) return;
    setImporting(true);
    try {
      await onImport(cards);
      clear();
      setShowPaste(false);
    } finally {
      setImporting(false);
    }
  }

  const disabled = busy || importing;

  return (
    <div>
      <div
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") inputRef.current?.click();
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-8 text-center transition-colors ${
          dragging
            ? "border-accent bg-accent/5"
            : "border-ink-200 hover:border-ink-300 hover:bg-ink-50"
        }`}
      >
        <span className="text-2xl">📄</span>
        <p className="mt-2 text-sm font-medium text-ink-700">
          Drop a .txt file here, or click to browse
        </p>
        <p className="mt-1 text-xs text-ink-400">
          One card per line — front and back separated by a tab or comma
        </p>
        <input
          ref={inputRef}
          type="file"
          accept=".txt,.csv,.tsv,text/plain"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void readFile(file);
            e.target.value = ""; // allow re-selecting the same file
          }}
        />
      </div>

      <button
        type="button"
        onClick={() => setShowPaste((v) => !v)}
        className="mt-2 text-xs font-medium text-ink-500 hover:text-ink-800"
      >
        {showPaste ? "Hide paste box" : "…or paste text instead"}
      </button>

      {showPaste && (
        <div className="mt-2">
          <textarea
            value={pasteText}
            onChange={(e) => setPasteText(e.target.value)}
            rows={5}
            placeholder={"Hello\tHola\nGoodbye\tAdiós"}
            className="w-full rounded-xl border border-ink-200 px-3 py-2.5 font-mono text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
          />
          <button
            type="button"
            onClick={parsePasted}
            disabled={!pasteText.trim()}
            className="mt-2 rounded-lg border border-ink-300 px-3 py-1.5 text-sm font-medium text-ink-800 hover:bg-ink-100 disabled:opacity-60"
          >
            Parse pasted text
          </button>
        </div>
      )}

      {error && (
        <p className="mt-3 rounded-lg bg-bad/10 px-3 py-2 text-sm text-bad">
          {error}
        </p>
      )}

      {cards.length > 0 && (
        <div className="mt-3 rounded-xl border border-ink-100 bg-white p-3">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-good">
              Found {cards.length} card{cards.length === 1 ? "" : "s"}
            </p>
            <button
              type="button"
              onClick={clear}
              disabled={disabled}
              className="text-xs text-ink-400 hover:text-ink-700 disabled:opacity-60"
            >
              Clear
            </button>
          </div>
          <ul className="mt-2 space-y-1">
            {cards.slice(0, 5).map((c, i) => (
              <li key={i} className="truncate text-xs text-ink-500">
                <span className="text-ink-700">{c.front}</span>
                <span className="mx-1 text-ink-300">→</span>
                {c.back}
              </li>
            ))}
          </ul>
          {cards.length > 5 && (
            <p className="mt-1 text-xs text-ink-400">
              …and {cards.length - 5} more
            </p>
          )}

          {onImport && (
            <button
              type="button"
              onClick={runImport}
              disabled={disabled}
              className="mt-3 rounded-xl bg-ink-900 px-4 py-2 text-sm font-medium text-white hover:bg-ink-800 disabled:opacity-60"
            >
              {importing ? "Adding…" : `${importLabel} (${cards.length})`}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
