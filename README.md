# VicoMemo 🧠

A flashcard web app for memorising anything — languages, geography, science, first
aid — with **tap-to-flip cards**, **swipe-to-rate training**, **spaced repetition**,
and a **personal progress dashboard**. The homepage itself is an interactive deck
that explains how the app works.

Built with **Next.js 14 (App Router)** + **TypeScript** + **Tailwind CSS** +
**Supabase** (Postgres + Auth). Designed to deploy on **Vercel**.

---

## Features

- **Interactive homepage** — a real, swipeable intro deck teaches the app.
- **Email + password auth** (Supabase Auth).
- **Build your own decks** — create, edit inline, add/remove cards, make public or private.
- **Explore public decks** — 5 ready-made starter decks included.
- **Training mode** — tap a card to flip, swipe **right** if you knew it, **left** if you didn't
  (buttons provided too). Missed cards come back within the session.
- **Spaced repetition** — a lightweight SM-2 scheduler stretches intervals for cards you know
  and resets the ones you miss.
- **Progress dashboard** — total reviews, accuracy, day streak, cards mastered, a 14-day
  activity chart, and a per-deck breakdown.

### Starter decks (11 public decks, ~1,400 cards)
Languages (English prompt → target language; romanization for JP/KO):
1. **Spanish Essentials** · 2. **French Essentials** · 3. **Japanese Essentials** ·
   4. **Korean Essentials** · 5. **Polish Essentials** — ~140–175 high-frequency words each
6. **English Vocabulary Builder** — ~110 useful words with definitions

Geography:
7. **World Capitals (All Countries)** — the capital of all 197 countries
8. **Flags of the World** — every country's flag (emoji generated from ISO codes)

Knowledge:
9. **How to Learn (Study Science)** — evidence-based learning techniques, sources
   cited on each card and in [`docs/learning-science-sources.md`](docs/learning-science-sources.md)
10. **First Aid & Everyday Survival** — 28 potentially life-saving cards
11. **Science Essentials** — 30 core biology/chemistry/physics/astronomy facts

> Deck content lives in plain data files under `scripts/data/`. Edit those and run
> `npm run seed:gen` to regenerate `supabase/seed.sql` — e.g. to grow any language
> deck toward 500 words, just add rows to its file.

---

## Getting started

### 1. Create a Supabase project
1. Go to [supabase.com](https://supabase.com) → **New project** (the free tier is fine).
2. Once created, open **Project Settings → API** and copy:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **anon public** key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`

### 2. Set up the database
In the Supabase dashboard, open **SQL Editor → New query** and run, in order:
1. Paste the contents of [`supabase/schema.sql`](supabase/schema.sql) → **Run**.
2. Paste the contents of [`supabase/seed.sql`](supabase/seed.sql) → **Run**.

`schema.sql` creates all tables, row-level-security policies, and a trigger that
auto-creates a profile on signup. `seed.sql` loads the 5 public starter decks.
Both are safe to re-run.

### 3. Configure auth (recommended for quick testing)
By default Supabase requires email confirmation. For the smoothest experience:
- **Authentication → Providers → Email**: make sure it's enabled.
- **Authentication → Sign In / Providers** (or **Settings**): toggle **"Confirm email"
  OFF** if you want new signups to be logged in immediately. If you leave it on, users
  must click the email link before their first login (the app handles both cases).

### 4. Run locally
```bash
npm install
cp .env.local.example .env.local   # then edit .env.local with your real values
npm run dev
```
Open <http://localhost:3000>.

> A `.env.local` with placeholder values is already present so the project builds
> out of the box — **replace the placeholders with your real Supabase values** to
> enable auth and data.

---

## Deploying to Vercel

1. Push this project to a GitHub repository.
2. In [Vercel](https://vercel.com), **Add New → Project** and import the repo.
3. Under **Environment Variables**, add:
   | Name | Value |
   | --- | --- |
   | `NEXT_PUBLIC_SUPABASE_URL` | your Supabase project URL |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | your Supabase anon key |
4. Click **Deploy**. Vercel auto-detects Next.js — no extra config needed.
5. In Supabase **Authentication → URL Configuration**, add your Vercel domain
   (e.g. `https://your-app.vercel.app`) to the **Site URL / Redirect URLs**.

---

## Project structure

```
src/
├─ app/
│  ├─ page.tsx                 # Homepage with the interactive intro deck
│  ├─ login / signup           # Auth pages
│  ├─ decks/                   # Explore, detail, create, edit, train
│  │  ├─ page.tsx              #   browse public + your decks
│  │  ├─ new/page.tsx          #   create a deck
│  │  └─ [id]/
│  │     ├─ page.tsx           #   deck detail + preview + card list
│  │     ├─ edit/page.tsx      #   deck editor (owner only)
│  │     └─ train/page.tsx     #   training session
│  └─ dashboard/page.tsx       # Progress & stats
├─ components/                 # Navbar, Flashcard, SwipeableCard, IntroDeck,
│                              # DeckCard, DeckEditor, TrainingSession, AuthForm
├─ lib/
│  ├─ supabase/                # browser + server + middleware clients
│  ├─ srs.ts                   # spaced-repetition scheduler (SM-2 lite)
│  ├─ data.ts                  # deck query helpers
│  └─ types.ts                 # shared TypeScript types
└─ middleware.ts               # session refresh + protected-route guard
supabase/
├─ schema.sql                  # tables, RLS policies, triggers
└─ seed.sql                    # the 5 public starter decks
```

## How spaced repetition works
Each swipe is recorded. For signed-in users the app keeps per-card scheduling state
(`card_progress`): a correct recall increases the interval (1 → 3 → interval × ease
days) and nudges the ease factor up; a miss resets the interval so the card returns
today, and lowers the ease. A card is considered **mastered** once its interval
reaches 21 days. See `src/lib/srs.ts`.

## Security
All data access is protected by Supabase **Row Level Security**: users can only read
their own private decks (plus any public deck), and can only modify decks/cards they
own and progress/review rows that belong to them. The app uses only the public anon
key on the client — there is no service-role key in the frontend.
