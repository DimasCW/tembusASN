# TembusASN — Platform Tryout CAT SKD CPNS Multi-Edisi

Platform simulasi CAT SKD CPNS (TWK, TIU, TKP) bergaya Linear.app Deep Dark Mode, dirancang untuk biaya server sangat rendah, mendukung ribuan peserta serentak, dan siap digunakan lintas periode CPNS (2025, 2026, 2027+).

## Arsitektur
- **Web App & API:** Next.js App Router + TypeScript + Tailwind CSS + Framer Motion (deploy ke Cloudflare Workers via `@opennextjs/cloudflare`)
- **Database & Auth:** Supabase PostgreSQL + Google/Email Auth + Single Active Session + Row Level Security (anti-bocor kunci jawaban & pembahasan)
- **Media & Cache Soal:** Cloudflare R2 (gambar soal TIU Figural & bundle JSON paket soal tanpa kunci)
- **Pembayaran QRIS:** Payment Adapter (`mock` simulasi lokal & `mayar` produksi)

## Menjalankan Lokal
1. Instal dependensi:
   ```bash
   npm install
   ```
2. Jalankan development server:
   ```bash
   npm run dev
   ```
   *(Tanpa `.env.local`, seluruh alur Login, Sidebar Multi-Edisi, Mesin CAT, Paywall 100%, Simulasi QRIS, dan Admin Studio tetap bisa diuji penuh menggunakan sesi & penyimpanan lokal di `.local-data/`.)*

## Checklist Deploy Produksi (Supabase + Mayar + Cloudflare Workers)
1. **Supabase Database & Auth:**
   - Jalankan migrasi SQL secara berurutan melalui SQL Editor Supabase:
     1. `supabase/migrations/202612220001_initial_schema.sql`
     2. `supabase/migrations/202612220002_package_editions.sql`
   - Aktifkan **Google OAuth** di *Authentication → Providers*, lalu tambahkan Redirect URL: `https://domainmu.com/auth/callback`.
   - Jadikan akunmu sebagai Admin melalui SQL Editor:
     ```sql
     update public.profiles set role = 'admin' where email = 'emailkamu@gmail.com';
     ```
2. **Cloudflare R2:**
   - Buat bucket R2 (sesuaikan `bucket_name` di `wrangler.jsonc`), aktifkan public custom domain/URL, lalu isi `R2_PUBLIC_BASE_URL`.
3. **Mayar QRIS:**
   - Isi `PAYMENT_PROVIDER=mayar`, `MAYAR_API_KEY`, dan `MAYAR_WEBHOOK_SECRET`.
   - Daftarkan URL Webhook di Dashboard Mayar: `https://domainmu.com/api/webhooks/payment/mayar`.
4. **Build & Deploy ke Cloudflare Workers:**
   ```bash
   npm run cf:build
   npm run cf:deploy
   ```
