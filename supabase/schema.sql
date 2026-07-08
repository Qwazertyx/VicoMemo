-- =============================================================
-- VicoMemo database schema
-- Run this in the Supabase SQL editor (Dashboard -> SQL -> New query)
-- BEFORE running seed.sql.
-- =============================================================

-- ---------- Extensions ----------
create extension if not exists "pgcrypto";

-- ---------- Enums ----------
do $$
begin
  if not exists (select 1 from pg_type where typname = 'deck_category') then
    create type deck_category as enum
      ('language', 'geography', 'science', 'history', 'philosophy',
       'psychology', 'arts', 'technology', 'math', 'health', 'learning',
       'trivia', 'other');
  end if;
end $$;

-- If the type already exists from an earlier run, make sure newer values exist.
alter type deck_category add value if not exists 'learning';
alter type deck_category add value if not exists 'history';
alter type deck_category add value if not exists 'philosophy';
alter type deck_category add value if not exists 'psychology';
alter type deck_category add value if not exists 'arts';
alter type deck_category add value if not exists 'technology';
alter type deck_category add value if not exists 'math';
alter type deck_category add value if not exists 'trivia';

-- ---------- profiles ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text,
  created_at timestamptz not null default now()
);

-- ---------- decks ----------
create table if not exists public.decks (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references auth.users (id) on delete cascade,
  title text not null,
  description text,
  category deck_category not null default 'other',
  is_public boolean not null default false,
  is_system boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists decks_owner_idx on public.decks (owner_id);
create index if not exists decks_public_idx on public.decks (is_public);

-- ---------- cards ----------
create table if not exists public.cards (
  id uuid primary key default gen_random_uuid(),
  deck_id uuid not null references public.decks (id) on delete cascade,
  front text not null,
  back text not null,
  hint text,
  position integer not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists cards_deck_idx on public.cards (deck_id);

-- ---------- card_progress (spaced-repetition state, per user) ----------
create table if not exists public.card_progress (
  user_id uuid not null references auth.users (id) on delete cascade,
  card_id uuid not null references public.cards (id) on delete cascade,
  deck_id uuid not null references public.decks (id) on delete cascade,
  repetitions integer not null default 0,
  ease_factor real not null default 2.5,
  interval_days integer not null default 0,
  due_date date not null default current_date,
  last_result boolean,
  updated_at timestamptz not null default now(),
  primary key (user_id, card_id)
);
create index if not exists card_progress_due_idx on public.card_progress (user_id, deck_id, due_date);

-- ---------- reviews (append-only history, powers stats) ----------
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  card_id uuid not null references public.cards (id) on delete cascade,
  deck_id uuid not null references public.decks (id) on delete cascade,
  knew boolean not null,
  reviewed_at timestamptz not null default now()
);
create index if not exists reviews_user_idx on public.reviews (user_id, reviewed_at);

-- ---------- saved_decks (a user's library of decks they follow) ----------
create table if not exists public.saved_decks (
  user_id uuid not null references auth.users (id) on delete cascade,
  deck_id uuid not null references public.decks (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, deck_id)
);

-- ---------- Length limits (defense-in-depth against oversized input) ----------
-- Added idempotently so this works whether or not the tables already existed.
do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'decks_title_len') then
    alter table public.decks add constraint decks_title_len
      check (char_length(title) between 1 and 200);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'decks_desc_len') then
    alter table public.decks add constraint decks_desc_len
      check (description is null or char_length(description) <= 2000);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'cards_front_len') then
    alter table public.cards add constraint cards_front_len
      check (char_length(front) between 1 and 5000);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'cards_back_len') then
    alter table public.cards add constraint cards_back_len
      check (char_length(back) between 1 and 5000);
  end if;
end $$;

-- =============================================================
-- Auto-create a profile row when a new auth user signs up.
-- =============================================================
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, username)
  values (new.id, split_part(new.email, '@', 1))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- =============================================================
-- Row Level Security
-- =============================================================
alter table public.profiles      enable row level security;
alter table public.decks         enable row level security;
alter table public.cards         enable row level security;
alter table public.card_progress enable row level security;
alter table public.reviews       enable row level security;
alter table public.saved_decks   enable row level security;

-- ---- profiles ----
drop policy if exists "profiles readable by all" on public.profiles;
create policy "profiles readable by all"
  on public.profiles for select using (true);

drop policy if exists "profiles updatable by owner" on public.profiles;
create policy "profiles updatable by owner"
  on public.profiles for update using (auth.uid() = id);

-- ---- decks ----
drop policy if exists "decks: read public or own" on public.decks;
create policy "decks: read public or own"
  on public.decks for select
  using (is_public or owner_id = auth.uid());

drop policy if exists "decks: insert own" on public.decks;
create policy "decks: insert own"
  on public.decks for insert
  with check (owner_id = auth.uid());

drop policy if exists "decks: update own" on public.decks;
create policy "decks: update own"
  on public.decks for update
  using (owner_id = auth.uid());

drop policy if exists "decks: delete own" on public.decks;
create policy "decks: delete own"
  on public.decks for delete
  using (owner_id = auth.uid());

-- ---- cards ----
drop policy if exists "cards: read if deck visible" on public.cards;
create policy "cards: read if deck visible"
  on public.cards for select
  using (
    exists (
      select 1 from public.decks d
      where d.id = cards.deck_id
        and (d.is_public or d.owner_id = auth.uid())
    )
  );

drop policy if exists "cards: mutate if deck owned" on public.cards;
create policy "cards: mutate if deck owned"
  on public.cards for all
  using (
    exists (
      select 1 from public.decks d
      where d.id = cards.deck_id and d.owner_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.decks d
      where d.id = cards.deck_id and d.owner_id = auth.uid()
    )
  );

-- ---- card_progress ----
drop policy if exists "progress: own rows" on public.card_progress;
create policy "progress: own rows"
  on public.card_progress for all
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- ---- reviews ----
drop policy if exists "reviews: own rows" on public.reviews;
create policy "reviews: own rows"
  on public.reviews for all
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- ---- saved_decks ----
drop policy if exists "saved: own rows" on public.saved_decks;
create policy "saved: own rows"
  on public.saved_decks for all
  using (user_id = auth.uid())
  with check (user_id = auth.uid());
