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
      {/* Compact Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-[#00D2FF]">
            Ringkasan Belajar
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Halo, {ctx.userName}
          </h1>
          <p className="mt-1 text-sm text-[#9A9AA6]">
            Kelola seluruh latihan SKD CPNS lintas periode dari satu ruang kerja yang rapi.
          </p>
        </div>

        <Link
          href="/dashboard/packages"
          className="inline-flex items-center gap-1.5 self-start rounded-xl border border-white/[0.1] bg-white/[0.04] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:border-[#00D2FF]/40 hover:bg-[#00D2FF]/10 hover:text-[#7DE2FF] sm:self-auto"
        >
          Jelajahi Semua Katalog
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Recovery Banner untuk Invoice Pending agar user yang batal checkout bisa langsung lanjut 1-klik */}
      {activePendingTx && (
        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-amber-400/40 bg-gradient-to-r from-amber-500/[0.12] via-[#151412] to-[#121215] p-4 sm:flex-row sm:items-center sm:px-5">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-amber-400/40 bg-amber-500/15 text-amber-300">
              <Crown className="h-4 w-4" />
            </span>
            <div>
              <p className="text-xs font-bold text-amber-200">
                Aktivasi Akses Penuhmu Tinggal 1 Langkah Lagi!
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-[#D8D0BE]">
                Invoice{" "}
                <span className="font-mono font-semibold text-white">
                  {activePendingTx.merchantOrderId}
                </span>{" "}
                ({activePendingTx.planPurchased === "lifetime" ? "Premium Selamanya" : "Premium 1 Tahun"} •{" "}
                <strong className="text-white">{formatRupiah(activePendingTx.amount)}</strong>) sedang
                menunggu konfirmasi agar 63 paket (termasuk 33 Paket VIP) langsung terbuka.
              </p>
            </div>
          </div>
          <Link
            href={`/checkout/${activePendingTx.merchantOrderId}`}
            className="btn-glow inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-400 to-orange-400 px-4 py-2.5 text-xs font-bold text-[#140E05] hover:brightness-110"
          >
            Lanjutkan Pembayaran
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}

      {/* Dual Quick-Start Cards: Mini Diagnostik 10m + Arena By-1 SKD Ranked */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div
          className={`relative flex flex-col justify-between overflow-hidden rounded-2xl border p-5 sm:p-6 ${
            ctx.completedCount === 0
              ? "border-[#00D2FF]/45 bg-gradient-to-br from-[#0E1A2B] via-[#121420] to-[#171226] shadow-[0_0_45px_-18px_rgba(0,210,255,0.45)]"
              : "border-white/[0.09] bg-[#121216]"
          }`}
        >
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#00D2FF]/40 bg-[#00D2FF]/15 px-2.5 py-0.5 text-[11px] font-bold text-[#7DE2FF]">
                <Gauge className="h-3 w-3" />
                {ctx.completedCount === 0 ? "Mulai Ringan • 10 Menit" : "Tes Kilat 10 Menit"}
              </span>
              <span className="rounded-full border border-white/[0.1] bg-white/[0.05] px-2 py-0.5 text-[10px] font-semibold text-[#C8C8D4]">
                15 Soal 674/2026
              </span>
            </div>
            <h2 className="mt-2.5 text-base font-bold text-white">
              {ctx.completedCount === 0
                ? "Cek Estimasi Skor SKD-mu dalam 10 Menit!"
                : "Tes Diagnostik Kilat 15 Soal 674/2026"}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#A4A8B8]">
              5 TWK + 5 TIU terbaru (Induktif &amp; 3 Data) + 5 TKP AI. Langsung keluar proyeksi
              skor /550 dan subtes terlemahmu.
            </p>
          </div>
          <div className="mt-4">
            <Link
              href="/dashboard/diagnostik"
              className="btn-glow inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#00D2FF] to-[#3B82F6] px-4 py-2.5 text-xs font-bold text-[#06090F] transition-all hover:brightness-110"
            >
              <Zap className="h-3.5 w-3.5" />
              Mulai Tes 10 Menit
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* Arena By-1 SKD Ranked Card — Playful & Minimalist */}
        <div className="relative flex flex-col justify-between overflow-hidden rounded-3xl border border-white/[0.08] bg-[#121215] p-5 transition-colors hover:border-purple-400/40 sm:p-6">
          <div>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-purple-500/15 text-xl">
                  ⚔️
                </span>
                <div>
                  <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-purple-300">
                    ARENA BY-1 RANKED
                  </span>
                  <h2 className="text-base font-extrabold text-white">
                    Duel 1-vs-1 Lawan Orang Asli
                  </h2>
                </div>
              </div>
              <span className="rounded-full bg-emerald-500/15 px-2.5 py-1 text-[10px] font-bold text-emerald-300">
                Gratis ∞
              </span>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-[#9A9AA6]">
              Adu 10 soal cepat (SKD Mix / TWK / TIU / TKP), buat Room Teman, &amp; kejar Rank{" "}
              <strong className="text-white">🦅 Garuda ASN</strong>.
            </p>
          </div>
          <div className="mt-4">
            <Link
              href="/dashboard/arena"
              className="inline-flex items-center justify-center gap-2 rounded-full border-b-[3px] border-purple-700 bg-gradient-to-r from-purple-500 to-indigo-500 px-5 py-2.5 text-xs font-extrabold text-white transition-all hover:brightness-110 active:translate-y-[1px]"
            >
              <Swords className="h-3.5 w-3.5" />
              Main By-1 Sekarang
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* 4 Compact Stat Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          {
            label: "Total Paket SKD",
            value: `${ctx.packages.length} Paket`,
            sub: `${editionCount} edisi tahun CPNS`,
            icon: BookOpen,
            accent: "text-[#00D2FF]",
          },
          {
            label: "Tryout Selesai",
            value: `${ctx.completedCount}x`,
            sub: "Riwayat tersimpan rapi",
            icon: CheckCircle2,
            accent: "text-emerald-400",
          },
          {
            label: "Skor SKD Terbaik",
            value: ctx.bestScore !== null ? `${ctx.bestScore}` : "—",
            sub: "Maksimal 550 poin",
            icon: Trophy,
            accent: "text-amber-300",
          },
          {
            label: "Status Akses",
            value: ctx.isPremium ? "Akses Penuh" : "Reguler",
            sub: ctx.isPremium
              ? `Semua edisi & ${totalBankQuestions.toLocaleString("id-ID")} pembahasan`
              : `${freePackages.length} paket gratis • bahas gratis di HOTS #01`,
            icon: ctx.isPremium ? ShieldCheck : CalendarRange,
            accent: ctx.isPremium ? "text-emerald-400" : "text-[#A78BFA]",
          },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="rounded-2xl border border-white/[0.08] bg-[#121215] p-4 sm:p-5"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#8C8C9A]">{stat.label}</span>
                <Icon className={`h-4 w-4 ${stat.accent}`} />
              </div>
              <div className="mt-3 text-xl font-bold text-white sm:text-2xl">{stat.value}</div>
              <div className="mt-1 text-[11px] text-[#727280]">{stat.sub}</div>
            </div>
          );
        })}
      </div>

      {/* Target Instansi Impian (Personal Goal Tracker) */}
      <TargetAgencyCard currentScore={ctx.bestScore} scoreLabel="Skor Terbaikmu" />

      {/* Target Harian 10 Soal + Streak Belajar + SVG Radar Kompetensi 5 Sumbu */}
      <DailyGoalRadarPanel
        serverStreakDays={learningState.streakDays}
        attempts={ctx.attempts}
      />

      {/* Tantangan 1 Soal HOTS Hari Ini (Gratis + Pembahasan + Story Share 9:16) */}
      <DailyChallengeCard participantName={ctx.userName} />

      {/* Highlight: Mulai Cepat Paket HOTS #01 (Gratis + Pembahasan) + Mode Drilling */}
      {featuredPackage && (
        <section>
          <div className="mb-3.5 flex items-center justify-between">
            <h2 className="text-base font-bold text-white">Rekomendasi Mulai Sekarang</h2>
            <span className="text-xs text-emerald-300">
              {ctx.packages.length} Paket ({totalBankQuestions.toLocaleString("id-ID")} Soal) • HOTS #01 + Pembahasan Gratis
            </span>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {[featuredPackage].map((pkg) => (
              <div
                key={pkg.id}
                className="glass-card flex flex-col justify-between rounded-2xl border-emerald-500/30 bg-gradient-to-b from-[#111D1B] to-[#121215] p-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full border border-emerald-500/35 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                      Gratis + Pembahasan Penuh
                    </span>
                    <span className="rounded-md border border-[#00D2FF]/25 bg-[#00D2FF]/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#7DE2FF]">
                      CPNS {pkg.edition_year}
                    </span>
                  </div>
                  <h3 className="mt-3 text-base font-semibold text-white">{pkg.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#9A9AA6]">
                    {pkg.description}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-white/[0.07] pt-4">
                  <span className="inline-flex items-center gap-1.5 text-xs text-[#9A9AA6]">
                    <Clock className="h-3.5 w-3.5 text-[#00D2FF]" />
                    {pkg.duration_minutes} Menit • {pkg.total_questions} Soal
                  </span>
                  <Link
                    href={`/tryout/${pkg.slug}`}
                    className="btn-glow inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#00D2FF] to-[#3B82F6] px-4 py-2 text-xs font-semibold text-[#06090F] transition-all hover:brightness-110"
                  >
                    Mulai Tryout
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            ))}

            {/* Quick Launch Card: Mode Drilling Per Topik */}
            <div className="glass-card flex flex-col justify-between rounded-2xl border-purple-500/25 bg-gradient-to-b from-[#171324] to-[#121215] p-5">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full border border-purple-400/35 bg-purple-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-purple-200">
                    <Zap className="h-3 w-3" />
                    Fitur Baru • Drilling
                  </span>
                  <span className="rounded-md border border-amber-400/25 bg-amber-500/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-amber-200">
                    5–25 Soal Kilat
                  </span>
                </div>
                <h3 className="mt-3 text-base font-semibold text-white">
                  Mode Drilling Per Subtes &amp; Topik
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#9A9AA6]">
                  Latih khusus Figural Visual, Silogisme, Deret, UUD 1945, atau TKP secara kilat
                  — lengkap dengan cek jawaban instan dan cara jawab cepat yang mudah diingat.
                </p>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-white/[0.07] pt-4">
                <span className="inline-flex items-center gap-1.5 text-xs text-[#9A9AA6]">
                  <Zap className="h-3.5 w-3.5 text-purple-300" />
                  Instan Per Soal &amp; Sprint
                </span>
                <Link
                  href="/dashboard/drilling"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-purple-400/40 bg-purple-500/20 px-4 py-2 text-xs font-semibold text-purple-100 transition-all hover:bg-purple-500/30 hover:text-white"
                >
                  Mulai Drilling
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Fitur Juara Tembus NIP Strip */}
      <section>
        <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-white">
              Akselerator Belajar Tembus NIP
            </h2>
            <p className="text-xs text-[#8C8C9A]">
              {ctx.isPremium
                ? "Seluruh fitur & 63 paket soal (termasuk 33 Paket Eksklusif VIP Ultra HOTS) aktif penuh untuk mengejar Zona Aman ≥ 420."
                : "Semua fitur belajar terbuka gratis untuk 30 Paket Reguler (pembahasan penuh di HOTS #01). Upgrade mulai Rp 15rb untuk membuka 63 paket penuh termasuk 33 Paket Eksklusif VIP Ultra HOTS."}
            </p>
          </div>
          <a
            href={siteConfig.community.whatsappGroupUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-200 transition-colors hover:bg-emerald-500/20"
          >
            <MessageCircle className="h-3.5 w-3.5 text-emerald-400" />
            {siteConfig.community.channelName}
          </a>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              href: "/dashboard/tiu-gym",
              title: "Gym Hitung Cepat TIU & Warm-Up",
              desc: "Soal pecahan, deret & perbandingan angka baru tanpa batas + pemanasan otak 60 detik sebelum ujian.",
              badge: ctx.isPremium ? "Tanpa Batas ∞" : "10/hari • PRO",
              isFreeFriendly: false,
              icon: Calculator,
              accent: "text-[#00D2FF]",
              border: "border-[#00D2FF]/25 hover:border-[#00D2FF]/50",
              cta: "Buka Gym TIU",
            },
            {
              href: "/dashboard/heatmap",
              title: "Peta Kisi-Kisi BKN (Heatmap)",
              desc: "Lihat 18 topik resmi BKN dengan warna Hijau/Kuning/Merah, lalu klik kotak merah untuk langsung Drilling.",
              badge: ctx.isPremium ? "18 Topik" : "3 Gratis • PRO",
              isFreeFriendly: false,
              icon: Grid3x3,
              accent: "text-purple-300",
              border: "border-purple-500/25 hover:border-purple-400/50",
              cta: "Lihat Peta Materi",
            },
            {
              href: "/dashboard/mistakes",
              title: "Bank Salah Otomatis",
              desc: "Kumpulkan semua soal keliru & tuntaskan dengan Spaced Repetition 2× benar berturut-turut.",
              badge: ctx.isPremium ? "Aktif" : "HOTS #01 Gratis",
              isFreeFriendly: true,
              icon: BookX,
              accent: "text-rose-300",
              border: "border-rose-500/25 hover:border-rose-400/45",
              cta: "Buka Bank Salah",
            },
            {
              href: "/dashboard/flashcards",
              title: "48 Flashcard & Cheat Sheet",
              desc: "Kartu bolak-balik Jembatan Ingat TWK, Rumus Cepat TIU, & Pola Poin 5 TKP siap hafal 5 menit.",
              badge: "48 Kartu",
              isFreeFriendly: true,
              icon: Layers,
              accent: "text-[#7DE2FF]",
              border: "border-[#00D2FF]/25 hover:border-[#00D2FF]/50",
              cta: "Buka Flashcard",
            },
            {
              href: "/dashboard/notes",
              title: "Catatan & Bookmark H-3",
              desc: "Tandai soal menjebak & tulis catatan singkat versimu sendiri agar praktis dibaca H-3 ujian.",
              badge: "Gratis",
              isFreeFriendly: true,
              icon: Bookmark,
              accent: "text-emerald-300",
              border: "border-emerald-500/25 hover:border-emerald-400/45",
              cta: "Buka Catatan H-3",
            },
            {
              href: "/dashboard/roadmap",
              title: "Roadmap 30 Hari + Streak",
              desc: "Misi harian terstruktur dari Hari 1–30 dengan Meteran Kesiapan 0–100% agar anti bingung mulai.",
              badge: "30 Misi",
              isFreeFriendly: true,
              icon: CalendarCheck2,
              accent: "text-amber-300",
              border: "border-amber-500/25 hover:border-amber-400/45",
              cta: "Lihat Roadmap",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`group flex flex-col justify-between rounded-2xl border bg-[#121216] p-5 transition-all hover:-translate-y-0.5 ${item.border}`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/[0.05]">
                      <Icon className={`h-4 w-4 ${item.accent}`} />
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold ${
                        ctx.isPremium || item.isFreeFriendly
                          ? "border border-emerald-500/30 bg-emerald-500/12 text-emerald-300"
                          : "border border-amber-400/30 bg-amber-500/12 text-amber-200"
                      }`}
                    >
                      {!ctx.isPremium && !item.isFreeFriendly && <Crown className="h-2.5 w-2.5" />}
                      {item.badge}
                    </span>
                  </div>
                  <h3 className="mt-3.5 text-sm font-bold text-white">{item.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#9A9AA6]">{item.desc}</p>
                </div>
                <div className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#7DE2FF]">
                  {item.cta}
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Scalable Multi-Edition Catalog Table/Browser */}
      <section>
        <div className="mb-3.5 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-white">Semua Paket Lintas Edisi CPNS</h2>
            <p className="text-xs text-[#8C8C9A]">
              Gunakan filter tahun edisi, kategori, atau pencarian untuk menemukan paket soal
              dengan cepat.
            </p>
          </div>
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
