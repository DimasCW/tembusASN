import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Crown,
  Mail,
  Receipt,
  ShieldCheck,
  Sparkles,
  User,
} from "lucide-react";
import { formatRupiah } from "@/lib/config";
import { getDashboardContext } from "@/lib/dashboard/get-dashboard-context";
import { listUserTransactions } from "@/lib/payment/transaction-store";
import { DevPlanSwitcher } from "@/components/profile/dev-plan-switcher";

export default async function DashboardProfilePage() {
  const ctx = await getDashboardContext("/dashboard/profile");
  const transactions = await listUserTransactions(ctx.userId);

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <p className="text-xs font-medium uppercase tracking-wider text-[#00D2FF]">
          Pengaturan Akun
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-white">Profil &amp; Akses</h1>
        <p className="mt-1 text-sm text-[#9A9AA6]">
          Informasi akun, keamanan sesi, status akses, dan riwayat pembayaran QRIS kamu.
        </p>
      </div>

      {/* Account Card */}
      <div className="rounded-2xl border border-white/[0.08] bg-[#121215] p-6">
        <h2 className="text-sm font-semibold text-white">Informasi Akun</h2>
        <div className="mt-4 space-y-3.5 text-sm">
          <div className="flex items-center justify-between border-b border-white/[0.06] pb-3.5">
            <span className="inline-flex items-center gap-2 text-xs text-[#8C8C9A]">
              <User className="h-4 w-4" />
              Nama Lengkap
            </span>
            <span className="font-medium text-white">{ctx.userName}</span>
          </div>
          <div className="flex items-center justify-between border-b border-white/[0.06] pb-3.5">
            <span className="inline-flex items-center gap-2 text-xs text-[#8C8C9A]">
              <Mail className="h-4 w-4" />
              Email
            </span>
            <span className="font-medium text-white">{ctx.userEmail}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-2 text-xs text-[#8C8C9A]">
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
              Keamanan Sesi
            </span>
            <span className="text-xs font-medium text-emerald-300">
              Single Active Session Aktif
            </span>
          </div>
        </div>
      </div>

      {/* Access Status Card */}
      <div className="rounded-2xl border border-white/[0.08] bg-[#121215] p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#7DE2FF]">
              {ctx.isPremium ? (
                <>
                  <Crown className="h-4 w-4" />
                  {ctx.planType === "lifetime"
                    ? "Akses Penuh Selamanya Aktif"
                    : "Akses Penuh 1 Tahun Aktif"}
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Status Akun: Reguler
                </>
              )}
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-[#9A9AA6]">
              {ctx.isPremium
                ? ctx.planType === "lifetime"
                  ? "Kamu memiliki akses permanen untuk seluruh paket lintas edisi CPNS beserta kunci jawaban dan pembahasan lengkap."
                  : `Aktif hingga ${
                      ctx.premiumUntil
                        ? new Date(ctx.premiumUntil).toLocaleDateString("id-ID", {
                            day: "numeric",
                            month: "long",
                            year: "numeric",
                          })
                        : "365 hari"
                    }. Kamu dapat memperpanjang atau beralih ke akses selamanya kapan saja.`
                : "Saat ini kamu dapat mengerjakan seluruh paket bertanda Gratis dan melihat skor akhir serta status Passing Grade. Untuk membuka semua edisi paket & pembahasan lengkap, kamu dapat mengaktifkan Akses Penuh kapan saja."}
            </p>
          </div>

          {ctx.planType !== "lifetime" && (
            <Link
              href="/pricing"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-[#00D2FF]/35 bg-[#00D2FF]/15 px-4 py-2.5 text-xs font-semibold text-[#7DE2FF] transition-colors hover:bg-[#00D2FF]/25"
            >
              {ctx.isPremium ? "Upgrade ke Selamanya" : "Lihat Pilihan Akses"}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>
      </div>

      {/* Invoice / Transaction History */}
      <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#121215]">
        <div className="flex items-center justify-between border-b border-white/[0.08] px-6 py-4">
          <div className="flex items-center gap-2">
            <Receipt className="h-4 w-4 text-[#00D2FF]" />
            <h2 className="text-sm font-semibold text-white">Riwayat Transaksi QRIS</h2>
          </div>
          <span className="text-xs text-[#7E7E8C]">{transactions.length} transaksi</span>
        </div>

        {transactions.length === 0 ? (
          <div className="px-6 py-10 text-center text-xs text-[#8C8C9A]">
            Belum ada riwayat transaksi pembayaran.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-white/[0.06] bg-[#0E0E12] text-[11px] uppercase tracking-wider text-[#787886]">
                <tr>
                  <th className="px-5 py-3">Invoice</th>
                  <th className="px-4 py-3">Paket</th>
                  <th className="px-4 py-3">Nominal</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {transactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-white/[0.02]">
                    <td className="px-5 py-3.5">
                      <div className="font-mono font-semibold text-white">
                        {tx.merchantOrderId}
                      </div>
                      <div className="mt-0.5 text-[11px] text-[#7A7A88]">
                        {new Date(tx.createdAt).toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-[#D4D4E0]">
                      {tx.planPurchased === "lifetime"
                        ? "Akses Selamanya"
                        : "Akses 1 Tahun"}
                    </td>
                    <td className="px-4 py-3.5 font-mono font-semibold text-white">
                      {formatRupiah(tx.amount)}
                    </td>
                    <td className="px-4 py-3.5">
                      {tx.status === "paid" ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                          <CheckCircle2 className="h-3 w-3" />
                          Lunas
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-300">
                          <Clock className="h-3 w-3" />
                          Menunggu
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <Link
                        href={`/checkout/${tx.merchantOrderId}`}
                        className="text-xs font-semibold text-[#7DE2FF] hover:underline"
                      >
                        {tx.status === "paid" ? "Lihat Bukti" : "Lanjutkan Bayar →"}
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {ctx.isDemo && <DevPlanSwitcher currentPlan={ctx.planType} />}
    </div>
  );
}
