import type { Metadata } from "next";
import Link from "next/link";
import { Inter } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/Navbar";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: "VicoMemo — Learn anything with flashcards",
  description:
    "Build flashcard decks, explore decks from the community, and train your memory with spaced repetition. Languages, geography, first aid, science, and more.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="min-h-full flex flex-col">
        <Navbar />
        <main className="flex-1">{children}</main>
        <footer className="border-t border-ink-100 py-6 text-center text-sm text-ink-400">
          <p>VicoMemo — train your memory, one card at a time.</p>
          <p className="mt-1">
            <Link href="/privacy" className="hover:text-ink-700 hover:underline">
              Privacy &amp; data policy
            </Link>
          </p>
        </footer>
      </body>
    </html>
  );
}
