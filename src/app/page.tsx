import Link from "next/link";
import { IntroDeck } from "@/components/IntroDeck";

export default function Home() {
  return (
    <div className="mx-auto flex min-h-[calc(100vh-8rem)] max-w-md flex-col items-center justify-center px-5 py-10">
      <div className="mb-6 text-center">
        <h1 className="text-2xl font-semibold tracking-tight">VicoMemo</h1>
        <p className="mt-1 text-sm text-ink-500">
          Swipe through the deck to learn what this is.
        </p>
      </div>

      <div className="w-full">
        <IntroDeck />
      </div>

      <Link
        href="/decks"
        className="mt-8 text-sm font-medium text-accent hover:underline"
      >
        Skip intro → explore decks
      </Link>
    </div>
  );
}
