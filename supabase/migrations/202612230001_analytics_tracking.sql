-- ============================================================================
-- TembusASN — Skema Analytics Traffic Pengunjung & Riwayat Login Peserta
-- ============================================================================

-- Tambah kolom ringkasan login di tabel profiles
alter table public.profiles
  add column if not exists last_login_at timestamptz,
  add column if not exists login_count integer not null default 0;

-- ----------------------------------------------------------------------------
-- 1. PAGE VISITS (Traffic Pengunjung Website)
-- ----------------------------------------------------------------------------
create table if not exists public.page_visits (
  id uuid primary key default gen_random_uuid(),
  visitor_id text not null,
  session_id text,
  user_id uuid references public.profiles(id) on delete set null,
  pathname text not null,
  referrer text,
  utm_source text,
  utm_medium text,
  utm_campaign text,
  device_type text not null default 'desktop' check (device_type in ('mobile', 'tablet', 'desktop')),
  browser text,
  os text,
  country text,
  ip_hash text,
  created_at timestamptz not null default now()
);

create index if not exists idx_page_visits_created_at
  on public.page_visits (created_at desc);

create index if not exists idx_page_visits_pathname_created
  on public.page_visits (pathname, created_at desc);

create index if not exists idx_page_visits_visitor_created
  on public.page_visits (visitor_id, created_at desc);

-- ----------------------------------------------------------------------------
-- 2. LOGIN EVENTS (Riwayat Siapa Saja yang Sudah Login)
-- ----------------------------------------------------------------------------
create table if not exists public.login_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  email text not null,
  full_name text,
  role text not null default 'user',
  plan_type text not null default 'free',
  auth_method text not null default 'email' check (auth_method in ('google', 'email', 'demo')),
  device_type text not null default 'desktop' check (device_type in ('mobile', 'tablet', 'desktop')),
  browser text,
  os text,
  country text,
  ip_address text,
  user_agent text,
  created_at timestamptz not null default now()
);

create index if not exists idx_login_events_created_at
  on public.login_events (created_at desc);

create index if not exists idx_login_events_user_created
  on public.login_events (user_id, created_at desc);

create index if not exists idx_login_events_email
  on public.login_events (email);

-- ----------------------------------------------------------------------------
-- 3. ROW LEVEL SECURITY (Hanya Admin yang boleh membaca data analytics)
-- ----------------------------------------------------------------------------
alter table public.page_visits enable row level security;
alter table public.login_events enable row level security;

drop policy if exists "Admin dapat melihat traffic pengunjung" on public.page_visits;
create policy "Admin dapat melihat traffic pengunjung"
  on public.page_visits
  for select
  using (public.is_admin(auth.uid()));

drop policy if exists "Admin dapat melihat riwayat login" on public.login_events;
create policy "Admin dapat melihat riwayat login"
  on public.login_events
  for select
  using (public.is_admin(auth.uid()));
