import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy & Data Policy — VicoMemo",
  description:
    "What data VicoMemo collects, how it is used, where it is stored, and your rights.",
};

const UPDATED = "8 July 2026";

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-2xl px-5 py-12">
      <h1 className="text-3xl font-bold tracking-tight">Privacy &amp; Data Policy</h1>
      <p className="mt-2 text-sm text-ink-400">Last updated: {UPDATED}</p>

      <p className="mt-6 text-ink-600">
        VicoMemo is a flashcard learning app. This page explains, in plain
        language, exactly what data we handle and why. We try to collect as
        little as possible.
      </p>

      <Section title="What we collect">
        <ul className="ml-5 list-disc space-y-2">
          <li>
            <strong>Your account:</strong> the email address and password you
            sign up with. Passwords are never stored in plain text — they are
            hashed and managed by our authentication provider (Supabase Auth).
          </li>
          <li>
            <strong>Your content:</strong> the decks and cards you create,
            including whether you mark a deck public or private.
          </li>
          <li>
            <strong>Your learning activity:</strong> which cards you review and
            whether you marked each as &ldquo;knew it&rdquo; or &ldquo;didn&apos;t
            know&rdquo;. This is what powers your progress, streaks and the spaced-repetition schedule.
          </li>
        </ul>
      </Section>

      <Section title="What we do NOT collect">
        <ul className="ml-5 list-disc space-y-2">
          <li>No advertising or third-party tracking cookies.</li>
          <li>No selling or sharing of your personal data with advertisers.</li>
          <li>
            No sensitive personal data — please don&apos;t put sensitive
            information into your cards.
          </li>
        </ul>
      </Section>

      <Section title="How your data is used">
        <p>
          Your data is used <strong>only</strong> to make the app work for you:
          to log you in, to store and show your decks, and to calculate your
          progress and decide which cards are due for review. Public decks you
          create are visible to other users; private decks are visible only to
          you.
        </p>
      </Section>

      <Section title="Where it is stored">
        <p>
          Data is stored in a PostgreSQL database hosted by{" "}
          <a
            href="https://supabase.com/privacy"
            className="text-accent hover:underline"
            target="_blank"
            rel="noreferrer"
          >
            Supabase
          </a>
          , and the app is served via{" "}
          <a
            href="https://vercel.com/legal/privacy-policy"
            className="text-accent hover:underline"
            target="_blank"
            rel="noreferrer"
          >
            Vercel
          </a>
          . Access to your private data is enforced at the database level by
          row-level security, so one user cannot read another user&apos;s private
          decks or activity.
        </p>
      </Section>

      <Section title="Your rights">
        <ul className="ml-5 list-disc space-y-2">
          <li>
            <strong>Access &amp; export:</strong> you can view all your decks and
            progress inside the app at any time.
          </li>
          <li>
            <strong>Deletion:</strong> you can delete any deck, and deleting your
            account removes your decks, cards and activity. To request account
            deletion, contact us at the address below.
          </li>
          <li>
            <strong>Correction:</strong> you can edit your decks and cards
            whenever you like.
          </li>
        </ul>
        <p className="mt-3">
          If you are in the EU/EEA or UK, you have rights under the GDPR
          (including access, rectification, erasure and portability). We act as
          the data controller for the information described above.
        </p>
      </Section>

      <Section title="Children">
        <p>
          VicoMemo is not directed at children under 13, and we do not knowingly
          collect their data.
        </p>
      </Section>

      <Section title="Changes">
        <p>
          If this policy changes, we&apos;ll update the date at the top of this
          page.
        </p>
      </Section>

      <Section title="Contact">
        <p>
          Questions about your data, or want your account and data deleted?
          Contact us at{" "}
          <a
            href="mailto:qwazertyx84@gmail.com"
            className="font-medium text-accent hover:underline"
          >
            qwazertyx84@gmail.com
          </a>
          .
        </p>
      </Section>
    </div>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mt-8">
      <h2 className="text-lg font-semibold">{title}</h2>
      <div className="mt-2 space-y-2 text-ink-600">{children}</div>
    </section>
  );
}
