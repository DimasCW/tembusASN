-- ============================================================================
-- TembusASN — Sistem Referral, Komisi & Penarikan / Tukar Saldo Premium
-- ============================================================================

create table if not exists public.referral_codes (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  code text not null unique,
  created_at timestamptz not null default now()
);

create index if not exists idx_referral_codes_code on public.referral_codes (code);

create table if not exists public.referral_commissions (
  id uuid primary key default gen_random_uuid(),
  merchant_order_id text not null unique,
  referrer_user_id uuid not null references public.profiles(id) on delete cascade,
  buyer_user_id uuid not null references public.profiles(id) on delete cascade,
  buyer_email text not null,
  plan_purchased text not null check (plan_purchased in ('yearly', 'lifetime')),
  discount_amount integer not null default 0,
  commission_amount integer not null default 0,
  status text not null default 'pending' check (status in ('pending', 'credited', 'cancelled')),
  created_at timestamptz not null default now(),
  credited_at timestamptz
);

create index if not exists idx_referral_commissions_referrer
  on public.referral_commissions (referrer_user_id, created_at desc);

create table if not exists public.referral_withdrawals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  user_email text not null,
  user_name text not null,
  amount integer not null check (amount > 0),
  payout_type text not null default 'cash' check (payout_type in ('cash', 'redeem_yearly', 'redeem_lifetime')),
  payout_channel text not null,
  account_number text not null,
  account_name text not null,
  status text not null default 'pending' check (status in ('pending', 'paid', 'rejected')),
  admin_note text,
  created_at timestamptz not null default now(),
  processed_at timestamptz
);

create index if not exists idx_referral_withdrawals_user
  on public.referral_withdrawals (user_id, created_at desc);

create index if not exists idx_referral_withdrawals_status
  on public.referral_withdrawals (status, created_at desc);

alter table public.referral_codes enable row level security;
alter table public.referral_commissions enable row level security;
alter table public.referral_withdrawals enable row level security;

drop policy if exists "User baca kode referral sendiri" on public.referral_codes;
create policy "User baca kode referral sendiri"
  on public.referral_codes for select
  using (auth.uid() = user_id);

drop policy if exists "User baca komisi referral sendiri" on public.referral_commissions;
create policy "User baca komisi referral sendiri"
  on public.referral_commissions for select
  using (auth.uid() = referrer_user_id);

drop policy if exists "User baca penarikan referral sendiri" on public.referral_withdrawals;
create policy "User baca penarikan referral sendiri"
  on public.referral_withdrawals for select
  using (auth.uid() = user_id);
