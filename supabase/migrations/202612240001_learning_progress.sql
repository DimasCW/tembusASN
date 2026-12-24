-- ============================================================================
-- TembusASN — Progres Belajar Premium (Bank Salah, Flashcard, Roadmap 30 Hari)
-- ============================================================================

create table if not exists public.user_learning_state (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  mistake_mastery jsonb not null default '{}'::jsonb,
  flashcard_known jsonb not null default '[]'::jsonb,
  roadmap_completed jsonb not null default '[]'::jsonb,
  streak_days integer not null default 0,
  last_active_date text,
  updated_at timestamptz not null default now()
);

alter table public.user_learning_state enable row level security;

drop policy if exists "User dapat kelola progres belajarnya sendiri" on public.user_learning_state;
create policy "User dapat kelola progres belajarnya sendiri"
  on public.user_learning_state
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
