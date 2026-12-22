-- ============================================================================
-- TembusASN — Dukungan Multi-Edisi Tahun CPNS & Kategori Paket Tryout
-- Memudahkan pengelompokan ratusan paket lintas periode (CPNS 2025, 2026, 2027+)
-- ============================================================================

alter table public.tryout_packages
  add column if not exists edition_year integer not null default 2026,
  add column if not exists category text not null default 'SKD Reguler';

create index if not exists idx_tryout_packages_edition_cat
  on public.tryout_packages (is_published, edition_year desc, category, is_free desc);
