import Link from "next/link";
import { ArrowRight, CheckCircle2, ClipboardList, XCircle } from "lucide-react";
import { getDashboardContext } from "@/lib/dashboard/get-dashboard-context";

export default async function DashboardHistoryPage() {
  const ctx = await getDashboardContext("/dashboard/history");

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-medium uppercase tracking-wider text-[#00D2FF]">
          Evaluasi Progres
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-white">Riwayat Ujian</h1>
        <p className="mt-1 text-sm text-[#9A9AA6]">
          Pantau perkembangan skor TWK, TIU, TKP dan kelulusan Passing Grade dari setiap simulasi
          yang pernah kamu selesaikan.
        </p>
      </div>

      {ctx.attempts.length === 0 ? (
        <div className="rounded-2xl border border-white/[0.08] bg-[#121215] px-6 py-16 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-white/[0.1] bg-white/[0.04] text-[#00D2FF]">
            <ClipboardList className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-base font-semibold text-white">
            Belum ada riwayat simulasi tersimpan
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-[#9A9AA6]">
            Mulai kerjakan paket Tryout SKD gratis terlebih dahulu untuk melihat grafik skor dan
            status kelulusan Passing Grade kamu di sini.
          </p>
          <Link
            href="/dashboard/packages?access=free"
            className="btn-glow mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#00D2FF] to-[#3B82F6] px-5 py-2.5 text-xs font-semibold text-[#06090F]"
          >
            Pilih Paket Gratis
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#121215]">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-white/[0.08] bg-[#0E0E12] text-[11px] uppercase tracking-wider text-[#787886]">
                <tr>
                  <th className="px-5 py-3.5">Paket Tryout</th>
                  <th className="px-4 py-3.5 text-center">TWK</th>
                  <th className="px-4 py-3.5 text-center">TIU</th>
                  <th className="px-4 py-3.5 text-center">TKP</th>
                  <th className="px-4 py-3.5 text-center">Total</th>
                  <th className="px-4 py-3.5">Status PG</th>
                  <th className="px-5 py-3.5 text-right">Detail</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {ctx.attempts.map((attempt) => (
                  <tr key={attempt.id} className="hover:bg-white/[0.02]">
                    <td className="px-5 py-4">
                      <div className="font-semibold text-white">{attempt.package_title}</div>
                      <div className="mt-0.5 text-[11px] text-[#7E7E8C]">
                        CPNS {attempt.edition_year} •{" "}
                        {new Date(attempt.submitted_at).toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </div>
                    </td>
                    <td className="px-4 py-4 text-center font-mono text-[#D4D4E0]">
                      {attempt.score_twk}
                    </td>
                    <td className="px-4 py-4 text-center font-mono text-[#D4D4E0]">
                      {attempt.score_tiu}
                    </td>
                    <td className="px-4 py-4 text-center font-mono text-[#D4D4E0]">
                      {attempt.score_tkp}
                    </td>
                    <td className="px-4 py-4 text-center font-mono font-bold text-white">
                      {attempt.total_score}
                    </td>
                    <td className="px-4 py-4">
                      {attempt.passed_pg ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                          <CheckCircle2 className="h-3 w-3" />
                          Lulus PG
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-rose-300">
                          <XCircle className="h-3 w-3" />
                          Belum PG
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <Link
                        href={`/result/${attempt.id}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-white/[0.1] bg-white/[0.04] px-3 py-1.5 text-xs font-semibold text-[#7DE2FF] transition-colors hover:border-[#00D2FF]/40 hover:bg-[#00D2FF]/15"
                      >
                        Lihat Hasil
                        <ArrowRight className="h-3 w-3" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
