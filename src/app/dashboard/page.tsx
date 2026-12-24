import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CalendarRange,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Trophy,
  Zap,
} from "lucide-react";
import { getDashboardContext } from "@/lib/dashboard/get-dashboard-context";
import { hasFreeExplanationAccess } from "@/lib/config";
import { PackageBrowser } from "@/components/dashboard/package-browser";

export default async function DashboardOverviewPage() {
  const ctx = await getDashboardContext("/dashboard");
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
