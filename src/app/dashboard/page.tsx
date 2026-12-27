import Link from "next/link";
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  BookX,
  Calculator,
  CalendarCheck2,
  CalendarRange,
  CheckCircle2,
  Clock,
  Crown,
  Gauge,
  Grid3x3,
  Layers,
  MessageCircle,
  ShieldCheck,
  Swords,
  Trophy,
  Zap,
} from "lucide-react";
import { getDashboardContext } from "@/lib/dashboard/get-dashboard-context";
import { hasFreeExplanationAccess, formatRupiah, siteConfig } from "@/lib/config";
import { getUserLearningState } from "@/lib/learning/learning-store";
import { getLatestPendingTransaction } from "@/lib/payment/transaction-store";
import { PackageBrowser } from "@/components/dashboard/package-browser";
import { DailyGoalRadarPanel } from "@/components/learning/daily-goal-radar-panel";
import { DailyChallengeCard } from "@/components/learning/daily-challenge-card";
import { TargetAgencyCard } from "@/components/learning/target-agency-card";

export default async function DashboardOverviewPage() {
  const ctx = await getDashboardContext("/dashboard");
  const [learningState, activePendingTx] = await Promise.all([
    getUserLearningState(ctx.userId),
    !ctx.isPremium && ctx.userRole !== "admin"
      ? getLatestPendingTransaction(ctx.userId, 7)
      : Promise.resolve(null),
  ]);
  const freePackages = ctx.packages.filter((p) => p.is_free);
  const featuredPackage =
    ctx.packages.find((p) => hasFreeExplanationAccess(p.slug)) ?? freePackages[0] ?? null;
  const editionCount = new Set(ctx.packages.map((p) => p.edition_year)).size;
  const totalBankQuestions = ctx.packages.reduce((s, p) => s + (p.total_questions || 110), 0);

  return (
    <div className="space-y-8">
      {/* Warm Natural Greeting Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold text-[#0F766E] dark:text-[#2DD4BF]">
            Ruang belajar
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-[-0.02em] text-[#18181B] sm:text-3xl dark:text-[#F4F3EE]">
            Halo, {ctx.userName}. Mau latihan apa hari ini?
          </h1>
          <p className="mt-1 text-sm text-[#52525B] dark:text-[#A8A69E]">
            Pelan-pelan tapi rutin jauh lebih enak daripada ngebut mendekati tes.
          </p>
        </div>

        <Link
          href="/dashboard/packages"
          className="inline-flex items-center gap-1.5 self-start rounded-xl border border-[#DDD9CE] bg-white px-4 py-2.5 text-xs font-semibold text-[#18181B] transition-colors hover:bg-[#F3F1EA] sm:self-auto dark:border-white/[0.12] dark:bg-[#191917] dark:text-[#F4F3EE] dark:hover:bg-white/[0.06]"
        >
          Lihat semua {ctx.packages.length} paket
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Recovery Banner untuk Invoice Pending */}
      {activePendingTx && (
        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-[#F3D399] bg-[#FFFBEB] p-4 sm:flex-row sm:items-center sm:px-5 dark:border-amber-500/35 dark:bg-amber-500/10">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#FEF3C7] text-[#B45309] dark:bg-amber-500/20 dark:text-amber-300">
              <Crown className="h-4 w-4" />
            </span>
            <div>
              <p className="text-xs font-bold text-[#92400E] dark:text-amber-200">
                Ada tagihan akses penuh yang masih menunggu konfirmasi
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-[#78350F] dark:text-[#D8D0BE]">
                Invoice{" "}
                <span className="font-mono font-semibold">
                  {activePendingTx.merchantOrderId}
                </span>{" "}
                (
                {activePendingTx.planPurchased === "lifetime"
                  ? "Akses Selamanya"
                  : "Akses 1 Tahun"}{" "}
                · <strong>{formatRupiah(activePendingTx.amount)}</strong>) tinggal dikonfirmasi
                biar seluruh 63 paket langsung terbuka.
              </p>
            </div>
          </div>
          <Link
            href={`/checkout/${activePendingTx.merchantOrderId}`}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#B45309] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#92400E]"
          >
            Lanjutkan pembayaran
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}

      {/* Dual Quick-Start Cards: Tes Kilat 10 Menit + Arena By-1 */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="glass-card flex flex-col justify-between rounded-2xl p-5 sm:p-6">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-md bg-[#F0FDFA] px-2.5 py-0.5 text-[11px] font-semibold text-[#0F766E] dark:bg-[#0F766E]/20 dark:text-[#2DD4BF]">
                <Gauge className="h-3 w-3" />
                {ctx.completedCount === 0 ? "Cocok untuk pemanasan · 10 menit" : "Tes Kilat 10 menit"}
              </span>
              <span className="rounded-md bg-[#F3F1EA] px-2 py-0.5 text-[10px] font-medium text-[#52525B] dark:bg-white/[0.06] dark:text-[#A8A69E]">
                15 soal · 674/2026
              </span>
            </div>
            <h2 className="mt-3 text-base font-bold text-[#18181B] dark:text-[#F4F3EE]">
              {ctx.completedCount === 0
                ? "Cek dulu kira-kira skormu sekarang di angka berapa"
                : "Tes Diagnostik Kilat (15 soal)"}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#52525B] dark:text-[#A8A69E]">
              Isinya 5 TWK, 5 TIU terbaru, dan 5 TKP. Selesai dalam 10 menit dan langsung kelihatan
              bagian mana yang paling perlu dibenahi.
            </p>
          </div>
          <div className="mt-4">
            <Link
              href="/dashboard/diagnostik"
              className="btn-glow inline-flex items-center justify-center gap-2 rounded-xl bg-[#0F766E] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#115E59]"
            >
              <Zap className="h-3.5 w-3.5" />
              Mulai Tes 10 Menit
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        <div className="glass-card flex flex-col justify-between rounded-2xl p-5 sm:p-6">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-md bg-[#FEF3C7] px-2.5 py-0.5 text-[11px] font-semibold text-[#B45309] dark:bg-amber-500/15 dark:text-amber-300">
                <Swords className="h-3 w-3" />
                Arena By-1 Ranked
              </span>
              <span className="rounded-md bg-[#ECFDF5] px-2 py-0.5 text-[10px] font-semibold text-[#0F766E] dark:bg-[#0F766E]/20 dark:text-[#2DD4BF]">
                Gratis tanpa batas
              </span>
            </div>
            <h2 className="mt-3 text-base font-bold text-[#18181B] dark:text-[#F4F3EE]">
              Duel 1-vs-1 lawan orang asli
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#52525B] dark:text-[#A8A69E]">
              Lagi bosan ngerjain soal sendirian? Adu cepat 10 soal (SKD Campuran, TWK, TIU, atau
              TKP) lawan peserta lain atau bikin room bareng teman.
            </p>
          </div>
          <div className="mt-4">
            <Link
              href="/dashboard/arena"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#18181B] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#27272A] dark:bg-white dark:text-[#18181B] dark:hover:bg-[#E4E4E7]"
            >
              <Swords className="h-3.5 w-3.5" />
              Buka Arena By-1
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* 4 Compact Stat Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          {
            label: "Total paket soal",
            value: `${ctx.packages.length} Paket`,
            sub: `${editionCount} edisi tahun CPNS`,
            icon: BookOpen,
          },
          {
            label: "Tryout selesai",
            value: `${ctx.completedCount}x`,
            sub: "Riwayat tersimpan rapi",
            icon: CheckCircle2,
          },
          {
            label: "Skor terbaikmu",
            value: ctx.bestScore !== null ? `${ctx.bestScore}` : "—",
            sub: "Dari maksimal 550",
            icon: Trophy,
          },
          {
            label: "Status akun",
            value: ctx.isPremium ? "Akses Penuh" : "Akun Gratis",
            sub: ctx.isPremium
              ? `Semua ${totalBankQuestions.toLocaleString("id-ID")} soal & pembahasan`
              : `${freePackages.length} paket gratis · bahas gratis #01`,
            icon: ctx.isPremium ? ShieldCheck : CalendarRange,
          },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="rounded-2xl border border-[#E7E4DC] bg-white p-4 sm:p-5 dark:border-white/[0.08] dark:bg-[#191917]"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#71717A] dark:text-[#9E9C94]">
                  {stat.label}
                </span>
                <Icon className="h-4 w-4 text-[#0F766E] dark:text-[#2DD4BF]" />
              </div>
              <div className="mt-3 text-xl font-bold text-[#18181B] sm:text-2xl dark:text-[#F4F3EE]">
                {stat.value}
              </div>
              <div className="mt-1 text-[11px] text-[#71717A] dark:text-[#8E8C84]">{stat.sub}</div>
            </div>
          );
        })}
      </div>

      {/* Target Instansi Impian */}
      <TargetAgencyCard currentScore={ctx.bestScore} scoreLabel="Skor Terbaikmu" />

      {/* Target Harian + Streak + Radar */}
      <DailyGoalRadarPanel
        serverStreakDays={learningState.streakDays}
        attempts={ctx.attempts}
      />

      {/* Tantangan 1 Soal Hari Ini */}
      <DailyChallengeCard participantName={ctx.userName} />

      {/* Rekomendasi Mulai Cepat */}
      {featuredPackage && (
        <section>
          <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold text-[#18181B] dark:text-[#F4F3EE]">
              Mulai cepat dari sini
            </h2>
            <span className="text-xs text-[#0F766E] dark:text-[#2DD4BF]">
              {ctx.packages.length} paket ({totalBankQuestions.toLocaleString("id-ID")} soal) ·
              Paket #01 gratis beserta pembahasan
            </span>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {[featuredPackage].map((pkg) => (
              <div
                key={pkg.id}
                className="glass-card flex flex-col justify-between rounded-2xl p-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-md bg-[#ECFDF5] px-2.5 py-0.5 text-[11px] font-semibold text-[#0F766E] dark:bg-[#0F766E]/20 dark:text-[#2DD4BF]">
                      Gratis + Pembahasan Penuh
                    </span>
                    <span className="rounded-md bg-[#F3F1EA] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#52525B] dark:bg-white/[0.06] dark:text-[#A8A69E]">
                      CPNS {pkg.edition_year}
                    </span>
                  </div>
                  <h3 className="mt-3 text-base font-semibold text-[#18181B] dark:text-white">
                    {pkg.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#52525B] dark:text-[#A8A69E]">
                    {pkg.description}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-[#EAE7DF] pt-4 dark:border-white/[0.08]">
                  <span className="inline-flex items-center gap-1.5 text-xs text-[#52525B] dark:text-[#A8A69E]">
                    <Clock className="h-3.5 w-3.5 text-[#0F766E] dark:text-[#2DD4BF]" />
                    {pkg.duration_minutes} menit · {pkg.total_questions} soal
                  </span>
                  <Link
                    href={`/tryout/${pkg.slug}`}
                    className="btn-glow inline-flex items-center gap-1.5 rounded-lg bg-[#0F766E] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#115E59]"
                  >
                    Mulai Tryout
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            ))}

            {/* Quick Launch Card: Mode Drilling */}
            <div className="glass-card flex flex-col justify-between rounded-2xl p-5">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 rounded-md bg-[#F3F1EA] px-2.5 py-0.5 text-[11px] font-semibold text-[#3F3F46] dark:bg-white/[0.08] dark:text-[#D4D3CC]">
                    <Zap className="h-3 w-3 text-[#0F766E] dark:text-[#2DD4BF]" />
                    Mode Drilling
                  </span>
                  <span className="rounded-md bg-[#FEF3C7] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#B45309] dark:bg-amber-500/15 dark:text-amber-300">
                    5–25 soal kilat
                  </span>
                </div>
                <h3 className="mt-3 text-base font-semibold text-[#18181B] dark:text-white">
                  Latihan khusus per subtes &amp; topik
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#52525B] dark:text-[#A8A69E]">
                  Fokus ke satu materi saja dulu — misalnya Figural, Silogisme, Deret, UUD 1945,
                  atau TKP — langsung keluar koreksi per soal.
                </p>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-[#EAE7DF] pt-4 dark:border-white/[0.08]">
                <span className="inline-flex items-center gap-1.5 text-xs text-[#52525B] dark:text-[#A8A69E]">
                  <Zap className="h-3.5 w-3.5 text-[#0F766E] dark:text-[#2DD4BF]" />
                  Cek jawaban instan
                </span>
                <Link
                  href="/dashboard/drilling"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#DDD9CE] bg-[#FAF9F5] px-4 py-2 text-xs font-semibold text-[#18181B] transition-colors hover:bg-[#F3F1EA] dark:border-white/[0.12] dark:bg-white/[0.05] dark:text-white dark:hover:bg-white/[0.1]"
                >
                  Mulai Drilling
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Alat Bantu Belajar */}
      <section>
        <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-[#18181B] dark:text-[#F4F3EE]">
              Alat bantu belajar
            </h2>
            <p className="text-xs text-[#52525B] dark:text-[#A8A69E]">
              {ctx.isPremium
                ? "Semua alat belajar dan 63 paket soal (termasuk 33 paket VIP) sudah aktif penuh di akunmu."
                : "Sebagian besar alat belajar bisa langsung dipakai gratis. Kalau mau buka semua 63 paket dan pembahasan lengkapnya, mulai Rp 15rb/tahun."}
            </p>
          </div>
          <a
            href={siteConfig.community.whatsappGroupUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#CCFBF1] bg-[#F0FDFA] px-3 py-1.5 text-xs font-semibold text-[#0F766E] transition-colors hover:bg-[#CCFBF1]/60 dark:border-[#2DD4BF]/25 dark:bg-[#0F766E]/15 dark:text-[#5EEAD4]"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            {siteConfig.community.channelName}
          </a>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              href: "/dashboard/tiu-gym",
              title: "Gym Hitung TIU",
              desc: "Latihan pecahan, deret, dan perbandingan angka buat pemanasan otak 1 menit sebelum tryout.",
              badge: ctx.isPremium ? "Tanpa batas" : "10/hari",
              isFreeFriendly: false,
              icon: Calculator,
              cta: "Buka Gym TIU",
            },
            {
              href: "/dashboard/heatmap",
              title: "Peta Kisi-Kisi BKN",
              desc: "Lihat 18 topik resmi BKN yang masih merah, lalu klik untuk langsung drilling bagian itu.",
              badge: ctx.isPremium ? "18 topik" : "3 gratis",
              isFreeFriendly: false,
              icon: Grid3x3,
              cta: "Lihat peta materi",
            },
            {
              href: "/dashboard/mistakes",
              title: "Bank Salah Otomatis",
              desc: "Semua soal yang keliru ngumpul di sini supaya diulang sampai benar 2 kali berturut-turut.",
              badge: ctx.isPremium ? "Aktif" : "Paket #01",
              isFreeFriendly: true,
              icon: BookX,
              cta: "Buka Bank Salah",
            },
            {
              href: "/dashboard/flashcards",
              title: "48 Flashcard + Audio",
              desc: "Ringkasan rumus TIU, pasal TWK, dan pola TKP yang bisa dibaca atau didengarkan sambil jalan.",
              badge: "48 kartu",
              isFreeFriendly: true,
              icon: Layers,
              cta: "Buka Flashcard",
            },
            {
              href: "/dashboard/notes",
              title: "Catatan H-3",
              desc: "Simpan soal yang sering menjebak dan tulis catatan singkat versimu sendiri buat dibaca menjelang tes.",
              badge: "Gratis",
              isFreeFriendly: true,
              icon: Bookmark,
              cta: "Buka catatan",
            },
            {
              href: "/dashboard/roadmap",
              title: "Roadmap 30 Hari",
              desc: "Jadwal belajar harian yang simpel biar nggak bingung hari ini harus mulai dari materi apa.",
              badge: "30 hari",
              isFreeFriendly: true,
              icon: CalendarCheck2,
              cta: "Lihat roadmap",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="glass-card group flex flex-col justify-between rounded-2xl p-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F0FDFA] text-[#0F766E] dark:bg-[#0F766E]/20 dark:text-[#2DD4BF]">
                      <Icon className="h-4 w-4" />
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-mono text-[10px] font-semibold ${
                        ctx.isPremium || item.isFreeFriendly
                          ? "bg-[#F3F1EA] text-[#52525B] dark:bg-white/[0.06] dark:text-[#A8A69E]"
                          : "bg-[#FEF3C7] text-[#B45309] dark:bg-amber-500/15 dark:text-amber-300"
                      }`}
                    >
                      {!ctx.isPremium && !item.isFreeFriendly && <Crown className="h-2.5 w-2.5" />}
                      {item.badge}
                    </span>
                  </div>
                  <h3 className="mt-3.5 text-sm font-bold text-[#18181B] dark:text-white">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#52525B] dark:text-[#A8A69E]">
                    {item.desc}
                  </p>
                </div>
                <div className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#0F766E] dark:text-[#2DD4BF]">
                  {item.cta}
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Katalog Paket */}
      <section>
        <div className="mb-3.5">
          <h2 className="text-base font-bold text-[#18181B] dark:text-[#F4F3EE]">
            Semua paket soal lintas edisi
          </h2>
          <p className="text-xs text-[#52525B] dark:text-[#A8A69E]">
            Pakai filter tahun, kategori, atau kotak pencarian untuk langsung pilih paket latihan.
          </p>
        </div>

        <PackageBrowser
          packages={ctx.packages}
          isPremium={ctx.isPremium}
          defaultView="list"
          pageSize={8}
        />
      </section>
    </div>
  );
}
