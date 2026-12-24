import Link from "next/link";
import {
  Activity,
  ArrowRight,
  BookOpen,
  CalendarRange,
  CheckCircle2,
  ClipboardCheck,
  Database,
  Eye,
  FolderPlus,
  Gift,
  Receipt,
  Users,
  Wallet,
} from "lucide-react";
import { formatRupiah } from "@/lib/config";
import { getAdminOverviewStats } from "@/lib/admin/admin-metrics";

export default async function AdminOverviewPage() {
  const stats = await getAdminOverviewStats();

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-[#A78BFA]">
            Panel Pengelola
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Admin Studio
          </h1>
          <p className="mt-1 text-sm text-[#9A9AA6]">
            Kelola bank soal SKD lintas periode CPNS, publikasikan cache bundle R2, dan pantau
            transaksi QRIS.
          </p>
        </div>

        <Link
          href="/admin/packages"
          className="btn-glow inline-flex items-center gap-2 self-start rounded-xl bg-gradient-to-r from-[#00D2FF] to-[#3B82F6] px-4 py-2.5 text-xs font-semibold text-[#06090F] sm:self-auto"
        >
          <FolderPlus className="h-4 w-4" />
          Kelola &amp; Tambah Paket
        </Link>
      </div>

      {/* KPI Metrics */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
        {[
          {
            label: "Kunjungan Hari Ini",
            value: `${stats.todayPageviews}`,
            sub: `${stats.todayUniqueVisitors} pengunjung unik hari ini`,
            icon: Eye,
            accent: "text-[#00D2FF]",
          },
          {
            label: "Peserta Sudah Login",
            value: `${stats.uniqueLoggedInUsers}`,
            sub: `${stats.todayLoginEvents} aktivitas login hari ini`,
            icon: Users,
            accent: "text-[#A78BFA]",
          },
          {
            label: "Omzet QRIS Lunas",
            value: formatRupiah(stats.totalRevenue),
            sub: `${stats.paidTransactionsCount} lunas • ${stats.pendingTransactionsCount} menunggu`,
            icon: Wallet,
            accent: "text-emerald-400",
          },
          {
            label: "Paket Tryout",
            value: `${stats.totalPackages}`,
            sub: `${stats.publishedPackages} dipublikasikan`,
            icon: BookOpen,
            accent: "text-[#00D2FF]",
          },
          {
            label: "Total Bank Soal",
            value: `${stats.totalQuestions}`,
            sub: `Lintas ${stats.editions.length} edisi CPNS`,
            icon: Database,
            accent: "text-[#A78BFA]",
          },
          {
            label: "Tryout Diselesaikan",
            value: `${stats.totalAttempts}x`,
            sub: "Total submit peserta",
            icon: ClipboardCheck,
            accent: "text-amber-300",
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-2xl border border-white/[0.08] bg-[#121215] p-5"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#8C8C9A]">{card.label}</span>
                <Icon className={`h-4 w-4 ${card.accent}`} />
              </div>
              <div className="mt-3 text-2xl font-bold text-white">{card.value}</div>
              <div className="mt-1 text-[11px] text-[#787886]">{card.sub}</div>
            </div>
          );
        })}
      </div>

      {/* Quick Action Cards */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
        <Link
          href="/admin/analytics"
          className="glass-card group flex flex-col justify-between rounded-2xl p-6"
        >
          <div>
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#8B5CF6]/30 bg-[#8B5CF6]/10 text-[#C4B5FD]">
              <Activity className="h-5 w-5" />
            </div>
            <h2 className="mt-4 text-base font-bold text-white">
              Traffic Pengunjung &amp; Data Login
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[#9A9AA6]">
              Pantau jumlah kunjungan harian, halaman paling ramai, sumber traffic, serta daftar
              lengkap peserta yang sudah login beserta perangkat dan riwayatnya.
            </p>
          </div>
          <div className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#C4B5FD] transition-transform group-hover:translate-x-0.5">
            Buka Analytics Traffic
            <ArrowRight className="h-3.5 w-3.5" />
          </div>
        </Link>

        <Link
          href="/admin/packages"
          className="glass-card group flex flex-col justify-between rounded-2xl p-6"
        >
          <div>
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#00D2FF]/30 bg-[#00D2FF]/10 text-[#00D2FF]">
              <FolderPlus className="h-5 w-5" />
            </div>
            <h2 className="mt-4 text-base font-bold text-white">
              Paket Tryout &amp; Import Soal Massal
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[#9A9AA6]">
              Buat paket untuk periode CPNS 2026, 2027, atau tahun berikutnya, import ratusan
              soal sekaligus lewat CSV/JSON, unggah gambar TIU Figural ke Cloudflare R2, dan
              publikasikan cache bundle anti-lag.
            </p>
          </div>
          <div className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#7DE2FF] group-hover:translate-x-0.5 transition-transform">
            Buka Manajemen Paket
            <ArrowRight className="h-3.5 w-3.5" />
          </div>
        </Link>

        <Link
          href="/admin/transactions"
          className="glass-card group flex flex-col justify-between rounded-2xl p-6"
        >
          <div>
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-400">
              <Receipt className="h-5 w-5" />
            </div>
            <h2 className="mt-4 text-base font-bold text-white">
              Monitoring Transaksi QRIS &amp; Aktivasi Darurat
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[#9A9AA6]">
              Pantau seluruh transaksi paket 1 Tahun (Rp 15rb) dan Selamanya (Rp 35rb), cek
              status webhook Mayar, serta lakukan aktivasi manual darurat jika peserta butuh
              bantuan.
            </p>
          </div>
          <div className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300 group-hover:translate-x-0.5 transition-transform">
            Lihat Daftar Transaksi
            <ArrowRight className="h-3.5 w-3.5" />
          </div>
        </Link>

        <Link
          href="/admin/referrals"
          className="glass-card group flex flex-col justify-between rounded-2xl p-6"
        >
          <div>
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-amber-500/30 bg-amber-500/10 text-amber-300">
              <Gift className="h-5 w-5" />
            </div>
            <h2 className="mt-4 text-base font-bold text-white">
              Referral &amp; Pencairan Komisi
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[#9A9AA6]">
              Proses pengajuan pencairan saldo referral peserta (minimal Rp 25rb) ke DANA/Bank dan
              pantau penukaran saldo menjadi paket Premium.
            </p>
          </div>
          <div className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-amber-300 group-hover:translate-x-0.5 transition-transform">
            Kelola Pencairan
            <ArrowRight className="h-3.5 w-3.5" />
          </div>
        </Link>
      </div>

      {/* Active Editions Strip */}
      <div className="rounded-2xl border border-white/[0.08] bg-[#121215] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-white">
            <CalendarRange className="h-4 w-4 text-[#00D2FF]" />
            Edisi CPNS Terdaftar di Sistem
          </div>
          <div className="flex flex-wrap gap-2">
            {stats.editions.map((yr) => (
              <span
                key={yr}
                className="inline-flex items-center gap-1 rounded-lg border border-white/[0.09] bg-white/[0.04] px-3 py-1 font-mono text-xs font-semibold text-[#D4D4E0]"
              >
                <CheckCircle2 className="h-3 w-3 text-emerald-400" />
                CPNS {yr}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
