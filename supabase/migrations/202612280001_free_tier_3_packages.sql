-- Batasi paket tryout gratis hanya ke 3 paket pembuka (330 soal).
-- 60 paket lainnya dikunci untuk pelanggan Akses Penuh (1 Tahun / Selamanya).
-- Catatan: status langganan user lama di tabel profiles dan riwayat transaksi tidak berubah.

UPDATE public.tryout_packages
SET is_free = CASE
  WHEN slug IN (
    'tryout-skd-super-hots-2027-paket-01',
    'tryout-skd-super-hots-2027-paket-02',
    'tryout-skd-super-hots-2026-paket-01'
  ) THEN true
  ELSE false
END;
