-- ============================================================================
-- TembusASN — Skema Awal Database & Keamanan RLS (Supabase PostgreSQL)
-- Standar CAT SKD CPNS (TWK, TIU, TKP) + Paket 10rb/Tahun & 25rb Selamanya
-- ============================================================================

create extension if not exists pgcrypto;

-- ----------------------------------------------------------------------------
-- 1. PROFILES (Terhubung 1:1 dengan auth.users)
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text,
  avatar_url text,
  role text not null default 'user' check (role in ('user', 'admin')),
  plan_type text not null default 'free' check (plan_type in ('free', 'yearly', 'lifetime')),
  premium_until timestamptz,
  active_session_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_profiles_plan_type on public.profiles (plan_type);

-- Auto-create profile saat user pertama kali daftar / login Google
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', split_part(coalesce(new.email, ''), '@', 1)),
    new.raw_user_meta_data->>'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Cegah user mengubah role / status premium sendiri lewat client anon key
create or replace function public.protect_profile_privileged_columns()
returns trigger
language plpgsql
as $$
begin
  if current_setting('request.jwt.claim.role', true) = 'authenticated' then
    if new.role is distinct from old.role
       or new.plan_type is distinct from old.plan_type
       or new.premium_until is distinct from old.premium_until then
      raise exception 'Kolom role dan langganan hanya dapat diubah oleh server.';
    end if;
  end if;
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists trg_protect_profile_privileged_columns on public.profiles;
create trigger trg_protect_profile_privileged_columns
  before update on public.profiles
  for each row execute function public.protect_profile_privileged_columns();

-- Helper cek status premium dan admin
create or replace function public.is_user_premium(uid uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = uid
      and (
        p.plan_type = 'lifetime'
        or (p.plan_type = 'yearly' and p.premium_until is not null and p.premium_until > now())
      )
  );
$$;

create or replace function public.is_admin(uid uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles p where p.id = uid and p.role = 'admin'
  );
$$;

-- ----------------------------------------------------------------------------
-- 2. TRYOUT PACKAGES (Paket Tryout SKD Lengkap: TWK + TIU + TKP)
-- ----------------------------------------------------------------------------
create table if not exists public.tryout_packages (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  description text,
  is_free boolean not null default false,
  is_published boolean not null default false,
  duration_minutes integer not null default 100 check (duration_minutes > 0),
  total_questions integer not null default 110 check (total_questions > 0),
  pg_twk integer not null default 65,
  pg_tiu integer not null default 80,
  pg_tkp integer not null default 166,
  r2_bundle_url text,
  bundle_version integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_tryout_packages_published on public.tryout_packages (is_published, is_free);

-- ----------------------------------------------------------------------------
-- 3. QUESTIONS (Bank Soal — Kunci Jawaban & Pembahasan Terproteksi Server-Only)
-- ----------------------------------------------------------------------------
create table if not exists public.questions (
  id uuid primary key default gen_random_uuid(),
  package_id uuid not null references public.tryout_packages(id) on delete cascade,
  order_number integer not null check (order_number > 0),
  subtest text not null check (subtest in ('TWK', 'TIU', 'TKP')),
  topic text not null,
  question_text text not null,
  image_url text,
  options jsonb not null,      -- Format: [{"key":"A","text":"...","image_url":null}, ...]
  answer_key jsonb not null,   -- PRIVATE! Format: {"A":0,"B":5,"C":0,"D":0,"E":0} atau TKP 1..5
  explanation text not null,   -- PRIVATE! Pembahasan lengkap
  created_at timestamptz not null default now(),
  unique (package_id, order_number)
);

create index if not exists idx_questions_package_order on public.questions (package_id, order_number);

-- ----------------------------------------------------------------------------
-- 4. EXAM ATTEMPTS (Sesi Pengerjaan Ujian Peserta)
-- ----------------------------------------------------------------------------
create table if not exists public.exam_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  package_id uuid not null references public.tryout_packages(id) on delete cascade,
  status text not null default 'in_progress' check (status in ('in_progress', 'submitted', 'expired')),
  started_at timestamptz not null default now(),
  expires_at timestamptz not null,
  submitted_at timestamptz,
  score_twk integer not null default 0,
  score_tiu integer not null default 0,
  score_tkp integer not null default 0,
  total_score integer not null default 0,
  passed_pg boolean not null default false,
  draft_answers jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_exam_attempts_user_pkg on public.exam_attempts (user_id, package_id, created_at desc);
create index if not exists idx_exam_attempts_leaderboard on public.exam_attempts (package_id, status, passed_pg desc, total_score desc);

-- ----------------------------------------------------------------------------
-- 5. ATTEMPT ANSWERS (Detail Jawaban & Poin per Soal — Server-Only Read)
-- ----------------------------------------------------------------------------
create table if not exists public.attempt_answers (
  id uuid primary key default gen_random_uuid(),
  attempt_id uuid not null references public.exam_attempts(id) on delete cascade,
  question_id uuid not null references public.questions(id) on delete cascade,
  selected_key text check (selected_key in ('A', 'B', 'C', 'D', 'E')),
  earned_points integer not null default 0,
  is_flagged boolean not null default false,
  unique (attempt_id, question_id)
);

create index if not exists idx_attempt_answers_attempt on public.attempt_answers (attempt_id);

-- ----------------------------------------------------------------------------
-- 6. TRANSACTIONS (Pembayaran QRIS Mayar & Mode Simulasi)
-- ----------------------------------------------------------------------------
create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  merchant_order_id text not null unique,
  provider text not null check (provider in ('mock', 'mayar')),
  provider_ref text,
  plan_purchased text not null check (plan_purchased in ('yearly', 'lifetime')),
  amount integer not null check (amount > 0),
  status text not null default 'pending' check (status in ('pending', 'paid', 'expired', 'failed')),
  payment_url text,
  qr_string text,
  paid_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_transactions_user on public.transactions (user_id, created_at desc);

-- Fungsi atomik & idempoten untuk aktivasi Premium dari Webhook pembayaran
create or replace function public.activate_premium_from_transaction(
  p_merchant_order_id text,
  p_provider_ref text default null
)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_tx public.transactions%rowtype;
  v_profile public.profiles%rowtype;
begin
  select * into v_tx
  from public.transactions
  where merchant_order_id = p_merchant_order_id
  for update;

  if not found then
    return false;
  end if;

  -- Idempotency: jika sudah paid, jangan perpanjang dua kali
  if v_tx.status = 'paid' then
    return true;
  end if;

  if v_tx.status <> 'pending' then
    return false;
  end if;

  update public.transactions
  set
    status = 'paid',
    provider_ref = coalesce(p_provider_ref, provider_ref),
    paid_at = now()
  where id = v_tx.id;

  select * into v_profile
  from public.profiles
  where id = v_tx.user_id
  for update;

  if v_tx.plan_purchased = 'lifetime' then
    update public.profiles
    set
      plan_type = 'lifetime',
      premium_until = null,
      updated_at = now()
    where id = v_tx.user_id;
  elsif v_tx.plan_purchased = 'yearly' and v_profile.plan_type <> 'lifetime' then
    update public.profiles
    set
      plan_type = 'yearly',
      premium_until = greatest(coalesce(v_profile.premium_until, now()), now()) + interval '365 days',
      updated_at = now()
    where id = v_tx.user_id;
  end if;

  return true;
end;
$$;

-- ----------------------------------------------------------------------------
-- 7. LEADERBOARD VIEW (Percobaan Pertama per User per Paket, Tie-Breaker BKN)
-- ----------------------------------------------------------------------------
create or replace view public.package_leaderboard as
with first_attempts as (
  select distinct on (ea.package_id, ea.user_id)
    ea.package_id,
    ea.user_id,
    ea.score_twk,
    ea.score_tiu,
    ea.score_tkp,
    ea.total_score,
    ea.passed_pg,
    ea.submitted_at
  from public.exam_attempts ea
  where ea.status = 'submitted'
  order by ea.package_id, ea.user_id, ea.submitted_at asc
)
select
  fa.package_id,
  fa.user_id,
  coalesce(p.full_name, 'Peserta TembusASN') as participant_name,
  fa.score_twk,
  fa.score_tiu,
  fa.score_tkp,
  fa.total_score,
  fa.passed_pg,
  fa.submitted_at,
  row_number() over (
    partition by fa.package_id
    order by
      fa.passed_pg desc,
      fa.total_score desc,
      fa.score_tkp desc,
      fa.score_tiu desc,
      fa.score_twk desc,
      fa.submitted_at asc
  ) as rank_position
from first_attempts fa
join public.profiles p on p.id = fa.user_id;

-- ----------------------------------------------------------------------------
-- 8. ROW LEVEL SECURITY (RLS) — Anti-Bocor Kunci Jawaban & Pembahasan
-- ----------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.tryout_packages enable row level security;
alter table public.questions enable row level security;
alter table public.exam_attempts enable row level security;
alter table public.attempt_answers enable row level security;
alter table public.transactions enable row level security;

-- PROFILES: user hanya baca/edit profil sendiri (kolom sensitif diproteksi trigger)
create policy "profiles_select_own"
  on public.profiles for select
  using (auth.uid() = id or public.is_admin(auth.uid()));

create policy "profiles_update_own"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- TRYOUT PACKAGES: paket published boleh dibaca publik, admin punya akses penuh
create policy "packages_select_published"
  on public.tryout_packages for select
  using (is_published = true or public.is_admin(auth.uid()));

create policy "packages_admin_all"
  on public.tryout_packages for all
  using (public.is_admin(auth.uid()))
  with check (public.is_admin(auth.uid()));

-- QUESTIONS: TIDAK ADA akses SELECT untuk user biasa lewat anon_key!
-- Soal ujian dibaca dari bundle publik R2 (tanpa kunci),
-- dan pembahasan hanya diakses Server Route (service_role) setelah cek Premium.
create policy "questions_admin_only"
  on public.questions for all
  using (public.is_admin(auth.uid()))
  with check (public.is_admin(auth.uid()));

-- EXAM ATTEMPTS: user hanya dapat membaca riwayat miliknya sendiri
create policy "attempts_select_own"
  on public.exam_attempts for select
  using (auth.uid() = user_id or public.is_admin(auth.uid()));

-- ATTEMPT ANSWERS: dikunci ke admin & service_role agar akun gratis
-- tidak dapat mengintip earned_points per soal lewat DevTools/anon_key!
create policy "attempt_answers_admin_only"
  on public.attempt_answers for all
  using (public.is_admin(auth.uid()))
  with check (public.is_admin(auth.uid()));

-- TRANSACTIONS: user hanya dapat membaca riwayat transaksinya sendiri
create policy "transactions_select_own"
  on public.transactions for select
  using (auth.uid() = user_id or public.is_admin(auth.uid()));
