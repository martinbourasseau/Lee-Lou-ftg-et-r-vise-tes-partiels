-- Shared data for Lee-Lou & Martin. Run once in the Supabase SQL editor.
create table if not exists public.items (
  id uuid primary key,
  owner text not null check (owner in ('leelou', 'martin')),
  day date not null,
  kind text not null check (kind in ('cours', 'annale', 'todo')),
  title text not null check (char_length(title) <= 200),
  minutes int check (minutes between 0 and 1440),
  time text,
  done boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists items_day_idx on public.items (day);

create table if not exists public.messages (
  id uuid primary key,
  sender text not null check (sender in ('leelou', 'martin')),
  kind text not null check (kind in ('message', 'cafe', 'sos', 'coeur')),
  body text not null default '' check (char_length(body) <= 500),
  created_at timestamptz not null default now()
);
create index if not exists messages_created_idx on public.messages (created_at desc);

alter table public.items enable row level security;
alter table public.messages enable row level security;

-- Private two-person site with no login: the anon key may read and write these two tables only.
create policy "anon items" on public.items for all to anon using (true) with check (true);
create policy "anon messages read" on public.messages for select to anon using (true);
create policy "anon messages insert" on public.messages for insert to anon with check (true);

alter publication supabase_realtime add table public.items, public.messages;
