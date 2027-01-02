-- ============================================================================
-- TembusASN — Pencatatan Modal & Biaya Operasional (Admin Financial Ledger)
-- ============================================================================

create table if not exists public.admin_expenses (
  id uuid primary key default gen_random_uuid(),
  expense_date date not null default current_date,
  title text not null,
  category text not null check (
    category in (
      'server_domain',
      'ads_marketing',
      'tools_ai',
      'content_design',
      'operational',
      'other'
    )
  ),
  amount integer not null check (amount > 0),
  note text,
  is_recurring boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_admin_expenses_date
  on public.admin_expenses (expense_date desc, created_at desc);

alter table public.admin_expenses enable row level security;

drop policy if exists "admin_expenses_admin_only" on public.admin_expenses;
create policy "admin_expenses_admin_only"
  on public.admin_expenses for all
  using (public.is_admin(auth.uid()))
  with check (public.is_admin(auth.uid()));
