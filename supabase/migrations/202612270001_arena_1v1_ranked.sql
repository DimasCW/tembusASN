-- ============================================================================
-- TembusASN — Arena By-1 SKD Ranked (1v1 PvP Orang Asli + ELO Rank Points)
-- ============================================================================

create table if not exists public.arena_ratings (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  display_name text not null,
  rating integer not null default 1000,
  peak_rating integer not null default 1000,
  wins integer not null default 0,
  losses integer not null default 0,
  draws integer not null default 0,
  win_streak integer not null default 0,
  best_streak integer not null default 0,
  matches_played integer not null default 0,
  updated_at timestamptz not null default now()
);

create index if not exists idx_arena_ratings_rank
  on public.arena_ratings (rating desc, wins desc, updated_at asc);

create table if not exists public.arena_matches (
  id uuid primary key default gen_random_uuid(),
  room_code text not null unique,
  match_type text not null check (match_type in ('ranked_live', 'private_room', 'open_challenge')),
  mode text not null check (mode in ('ALL', 'TWK', 'TIU', 'TKP')),
  question_pool text not null default 'regular' check (question_pool in ('regular', 'vip')),
  duration_seconds integer not null default 360,
  question_ids jsonb not null default '[]'::jsonb,
  status text not null check (status in ('waiting', 'open', 'active', 'finished', 'cancelled')),

  player1_id uuid not null references public.profiles(id) on delete cascade,
  player1_name text not null,
  player1_rating_before integer not null default 1000,
  player1_answers jsonb not null default '{}'::jsonb,
  player1_answered_count integer not null default 0,
  player1_score integer not null default 0,
  player1_time_sec integer,
  player1_finished_at timestamptz,
  player1_rating_delta integer not null default 0,

  player2_id uuid references public.profiles(id) on delete set null,
  player2_name text,
  player2_rating_before integer,
  player2_answers jsonb not null default '{}'::jsonb,
  player2_answered_count integer not null default 0,
  player2_score integer not null default 0,
  player2_time_sec integer,
  player2_finished_at timestamptz,
  player2_rating_delta integer not null default 0,

  winner_id uuid,
  started_at timestamptz,
  finished_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_arena_matches_lobby
  on public.arena_matches (status, match_type, mode, question_pool, created_at desc);

create index if not exists idx_arena_matches_p1
  on public.arena_matches (player1_id, created_at desc);

create index if not exists idx_arena_matches_p2
  on public.arena_matches (player2_id, created_at desc);

create index if not exists idx_arena_matches_room
  on public.arena_matches (room_code);

alter table public.arena_ratings enable row level security;
alter table public.arena_matches enable row level security;

drop policy if exists "Publik baca klasemen arena" on public.arena_ratings;
create policy "Publik baca klasemen arena"
  on public.arena_ratings for select
  using (true);

drop policy if exists "Peserta baca match arena sendiri" on public.arena_matches;
create policy "Peserta baca match arena sendiri"
  on public.arena_matches for select
  using (auth.uid() = player1_id or auth.uid() = player2_id or status = 'open');
