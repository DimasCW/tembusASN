import Link from "next/link";
import { Award, CheckCircle2, Trophy, XCircle } from "lucide-react";
import { getDashboardContext } from "@/lib/dashboard/get-dashboard-context";
import { getLeaderboardForPackage } from "@/lib/exam/attempt-store";

interface LeaderboardPageProps {
  searchParams: Promise<{ pkg?: string }>;
}

export default async function DashboardLeaderboardPage({
  searchParams,
}: LeaderboardPageProps) {
  const params = await searchParams;
  const ctx = await getDashboardContext("/dashboard/leaderboard");
  const selectedSlug = params.pkg ?? ctx.packages[0]?.slug ?? "tryout-skd-cpns-2026-paket-01";
  const leaderboard = await getLeaderboardForPackage(selectedSlug);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-[#00D2FF]">
            Pemeringkatan Nasional
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-white">Papan Peringkat</h1>
          <p className="mt-1 text-sm text-[#9A9AA6]">
            Menggunakan skor percobaan pertama tiap peserta dengan urutan prioritas resmi BKN
            (Status PG → Total Skor → TKP → TIU → TWK).
          </p>
        </div>

        <div className="inline-flex items-center gap-2 rounded-xl border border-white/[0.09] bg-[#121215] px-3.5 py-2 text-xs text-[#D0D0DC]">
          <Trophy className="h-3.5 w-3.5 text-amber-300" />
          <span className="max-w-[260px] truncate">{leaderboard.packageTitle}</span>
        </div>
      </div>

      {/* Package Selector Pills */}
      <div className="flex flex-wrap gap-2">
        {ctx.packages.slice(0, 4).map((pkg) => {
          const active = pkg.slug === selectedSlug;
          return (
            <Link
              key={pkg.id}
              href={`/dashboard/leaderboard?pkg=${encodeURIComponent(pkg.slug)}`}
              className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                active
                  ? "border-[#00D2FF]/40 bg-[#00D2FF]/15 text-[#7DE2FF]"
                  : "border-white/[0.08] bg-[#121215] text-[#9A9AA6] hover:text-white"
              }`}
            >
              CPNS {pkg.edition_year} • {pkg.title.split("—")[0]?.trim() || pkg.title}
            </Link>
          );
        })}
      </div>

      <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#121215]">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-white/[0.08] bg-[#0E0E12] text-[11px] uppercase tracking-wider text-[#787886]">
              <tr>
                <th className="px-5 py-3.5">Peringkat</th>
                <th className="px-4 py-3.5">Peserta</th>
                <th className="px-4 py-3.5 text-center">TWK</th>
                <th className="px-4 py-3.5 text-center">TIU</th>
                <th className="px-4 py-3.5 text-center">TKP</th>
                <th className="px-4 py-3.5 text-center">Total</th>
                <th className="px-4 py-3.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {leaderboard.entries.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-xs text-[#8C8C9A]">
                    Belum ada peserta yang menyelesaikan paket ini. Jadilah yang pertama masuk
                    papan peringkat!
                  </td>
                </tr>
              ) : (
                leaderboard.entries.map((row) => {
                const isMe = row.userId === ctx.userId;
                return (
                  <tr
                    key={`${row.userId}-${row.rank}`}
                    className={
                      isMe
                        ? "bg-[#00D2FF]/[0.08] hover:bg-[#00D2FF]/[0.11]"
                        : "hover:bg-white/[0.02]"
                    }
                  >
                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex h-7 w-7 items-center justify-center rounded-lg font-mono text-xs font-bold ${
                          row.rank === 1
                            ? "bg-amber-400/20 text-amber-300"
                            : row.rank === 2
                              ? "bg-white/[0.1] text-white"
                              : row.rank === 3
                                ? "bg-orange-400/20 text-orange-300"
                                : "bg-white/[0.04] text-[#9A9AA6]"
                        }`}
                      >
                        #{row.rank}
                      </span>
                    </td>
                    <td className="px-4 py-4 font-semibold text-white">
                      <span>{row.participantName}</span>
                      {isMe && (
                        <span className="ml-2 rounded-full bg-[#00D2FF]/20 px-2 py-0.5 text-[10px] font-semibold text-[#7DE2FF]">
                          Kamu
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-4 text-center font-mono text-[#C8C8D4]">
                      {row.scoreTwk}
                    </td>
                    <td className="px-4 py-4 text-center font-mono text-[#C8C8D4]">
                      {row.scoreTiu}
                    </td>
                    <td className="px-4 py-4 text-center font-mono text-[#C8C8D4]">
                      {row.scoreTkp}
                    </td>
                    <td className="px-4 py-4 text-center font-mono font-bold text-[#7DE2FF]">
                      {row.totalScore}
                    </td>
                    <td className="px-4 py-4">
                      {row.passedPg ? (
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
                  </tr>
                );
              })
              )}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between border-t border-white/[0.06] bg-[#0E0E12] px-5 py-3 text-[11px] text-[#7E7E8C]">
          <span className="inline-flex items-center gap-1.5">
            <Award className="h-3.5 w-3.5 text-[#00D2FF]" />
            Peringkat otomatis diperbarui setiap kali peserta menyelesaikan percobaan pertama.
          </span>
        </div>
      </div>
    </div>
  );
}
