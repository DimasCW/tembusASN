-- ============================================================================
-- TembusASN — Paket Inovasi: Mode Survival (Hall of Fame) & Tryout Akbar Instansi
-- ============================================================================

create table if not exists public.survival_scores (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  display_name text not null,
  subtest_mode text not null default 'ALL' check (subtest_mode in ('ALL', 'TWK', 'TIU', 'TKP')),
  question_pool text not null default 'regular' check (question_pool in ('regular', 'vip')),
  streak_count integer not null default 0,
  total_points integer not null default 0,
  lives_left integer not null default 0,
  played_date date not null default current_date,
  created_at timestamptz not null default now()
);

create index if not exists idx_survival_scores_daily
  on public.survival_scores (played_date desc, streak_count desc, total_points desc);

create index if not exists idx_survival_scores_alltime
  on public.survival_scores (streak_count desc, total_points desc, created_at asc);

create index if not exists idx_survival_scores_user_date
  on public.survival_scores (user_id, played_date desc);

create table if not exists public.akbar_registrations (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  display_name text not null,
  agency_id text not null,
  agency_name text not null,
  updated_at timestamptz not null default now()
);

create index if not exists idx_akbar_registrations_agency
  on public.akbar_registrations (agency_id);

alter table public.survival_scores enable row level security;
alter table public.akbar_registrations enable row level security;

drop policy if exists "Publik baca hall of fame survival" on public.survival_scores;
create policy "Publik baca hall of fame survival"
  on public.survival_scores for select
  using (true);

drop policy if exists "Publik baca registrasi instansi akbar" on public.akbar_registrations;
create policy "Publik baca registrasi instansi akbar"
  on public.akbar_registrations for select
  using (true);
