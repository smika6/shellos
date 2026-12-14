-- ShellOS Public Community Database Schema (Supabase / PostgreSQL)
-- Paste into Supabase SQL Editor to enable public accounts, shared intel, and patch-freshness voting.

create extension if not exists "pgcrypto";

-- 1. Runner Profiles (linked to auth.users — Discord OAuth or Magic Link)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  callsign text not null default 'RUNNER',
  avatar_url text,
  role text not null default 'runner' check (role in ('runner', 'curator', 'admin')),
  reputation integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Profiles are publicly readable"
  on public.profiles for select using (true);

create policy "Users can insert own profile"
  on public.profiles for insert with check (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update using (auth.uid() = id);

-- 2. Unified Community Intel Entries (builds, routes, playbooks, loot items, zone tips)
create table if not exists public.community_entries (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('build', 'route', 'playbook', 'loot_item', 'zone_tip')),
  title text not null,
  map_id text,
  patch_tag text not null default '1.3 SYMBIOSIS',
  author_id uuid references public.profiles(id) on delete set null,
  author_callsign text not null,
  payload jsonb not null,
  status text not null default 'published' check (status in ('published', 'flagged', 'archived')),
  verified_count integer not null default 1,
  outdated_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_community_entries_kind on public.community_entries(kind);
create index if not exists idx_community_entries_patch on public.community_entries(patch_tag);
create index if not exists idx_community_entries_status on public.community_entries(status);

alter table public.community_entries enable row level security;

create policy "Published & flagged entries are readable by everyone"
  on public.community_entries for select
  using (status in ('published', 'flagged'));

create policy "Authenticated runners can submit intel"
  on public.community_entries for insert
  with check (auth.uid() = author_id);

create policy "Authors or curators can update entries"
  on public.community_entries for update
  using (
    auth.uid() = author_id
    or exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.role in ('curator', 'admin')
    )
  );

-- 3. Per-User Patch Freshness Votes (prevents duplicate voting)
create table if not exists public.entry_votes (
  entry_id uuid not null references public.community_entries(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  vote_kind text not null check (vote_kind in ('verified', 'outdated')),
  created_at timestamptz not null default now(),
  primary key (entry_id, user_id)
);

alter table public.entry_votes enable row level security;

create policy "Votes are publicly readable"
  on public.entry_votes for select using (true);

create policy "Authenticated users manage own votes"
  on public.entry_votes for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 4. Automatic Vote Counter Sync Trigger
create or replace function public.sync_entry_vote_counts()
returns trigger
language plpgsql
security definer
as $$
declare
  target_id uuid;
begin
  target_id := coalesce(new.entry_id, old.entry_id);
  update public.community_entries
  set
    verified_count = (
      select count(*) from public.entry_votes
      where entry_id = target_id and vote_kind = 'verified'
    ),
    outdated_count = (
      select count(*) from public.entry_votes
      where entry_id = target_id and vote_kind = 'outdated'
    ),
    status = case
      when (
        select count(*) from public.entry_votes
        where entry_id = target_id and vote_kind = 'outdated'
      ) >= 5 then 'flagged'
      else status
    end,
    updated_at = now()
  where id = target_id;
  return null;
end;
$$;

drop trigger if exists trg_sync_entry_votes on public.entry_votes;
create trigger trg_sync_entry_votes
  after insert or update or delete on public.entry_votes
  for each row execute function public.sync_entry_vote_counts();
