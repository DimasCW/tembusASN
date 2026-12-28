import Link from "next/link";
import { ArrowRight, Crown, RotateCcw, Sparkles, Swords, Trophy } from "lucide-react";
import { BrandLogo } from "@/components/ui/brand-logo";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { getAuthenticatedSession } from "@/lib/auth/session";
import { getPackageBySlug, listUserAttemptsLocal } from "@/lib/exam/attempt-store";
import { createServiceRoleClient, isSupabaseServerConfigured } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

interface DuelPageProps {
  searchParams: Promise<{
    pkg?: string;
    name?: string;
    twk?: string;
    tiu?: string;
    tkp?: string;
    total?: string;
    ref?: string;
  }>;
}

interface BestUserScore {
  scoreTwk: number;
  scoreTiu: number;
  scoreTkp: number;
  totalScore: number;
  attemptId: string;
}

async function getBestScoreForPackage(
  userId: string,
  packageSlug: string
): Promise<BestUserScore | null> {
  if (isSupabaseServerConfigured() && process.env.SUPABASE_SERVICE_ROLE_KEY) {
    try {
      const supabase = createServiceRoleClient();
      const { data: pkg } = await supabase
        .from("tryout_packages")
        .select("id")
        .eq("slug", packageSlug)
        .maybeSingle();

      if (pkg?.id) {
        const { data } = await supabase
          .from("exam_attempts")
          .select("id, score_twk, score_tiu, score_tkp, total_score")
          .eq("user_id", userId)
          .eq("package_id", pkg.id)
          .eq("status", "submitted")
          .order("total_score", { ascending: false })
          .limit(1)
          .maybeSingle();

        if (data) {
          return {
            attemptId: String(data.id),
            scoreTwk: Number(data.score_twk ?? 0),
            scoreTiu: Number(data.score_tiu ?? 0),
            scoreTkp: Number(data.score_tkp ?? 0),
            totalScore: Number(data.total_score ?? 0),
          };
        }
      }
    } catch {
      // ignore
    }
    return null;
  }

  const local = await listUserAttemptsLocal(userId);
  const matching = local
    .filter((a) => a.packageSlug === packageSlug)
    .sort((a, b) => b.totalScore - a.totalScore)[0];
  if (!matching) return null;
  return {
    attemptId: matching.id,
    scoreTwk: matching.scoreTwk,
    scoreTiu: matching.scoreTiu,
    scoreTkp: matching.scoreTkp,
    totalScore: matching.totalScore,
  };
}

export default async function DuelArenaPage({ searchParams }: DuelPageProps) {
  const sp = await searchParams;
  const slug = sp.pkg || "tryout-skd-super-hots-2026-paket-01";
  const challengerName = (sp.name || "Pejuang CPNS").slice(0, 32);
  const cTwk = Math.min(150, Math.max(0, Number(sp.twk) || 95));
  const cTiu = Math.min(175, Math.max(0, Number(sp.tiu) || 120));
  const cTkp = Math.min(225, Math.max(0, Number(sp.tkp) || 190));
  const cTotal = Math.min(550, Math.max(0, Number(sp.total) || cTwk + cTiu + cTkp));

  const [pkg, session] = await Promise.all([
    getPackageBySlug(slug),
    getAuthenticatedSession(),
  ]);

  const myBest =
    session && pkg ? await getBestScoreForPackage(session.userId, pkg.slug) : null;

  const pkgTitle = pkg?.title ?? "Tryout SKD Super HOTS #01";
  const targetSlug = pkg?.slug ?? "tryout-skd-super-hots-2026-paket-01";
  const startHref = session
    ? `/tryout/${targetSlug}`
    : `/login?next=${encodeURIComponent(`/tryout/${targetSlug}`)}`;

  const iWon = Boolean(myBest && myBest.totalScore > cTotal);
  const isDraw = Boolean(myBest && myBest.totalScore === cTotal);

  return (
    <div className="min-h-screen bg-[#0A0A0C]">
      <header className="border-b border-white/[0.08] bg-[#0A0A0C]/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-4 sm:px-6">
          <BrandLogo href={session ? "/dashboard" : "/"} />
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <Link
              href={session ? "/dashboard" : "/login"}
              className="rounded-lg border border-white/[0.1] bg-white/[0.04] px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/[0.08]"
            >
              {session ? "Ke Dashboard" : "Masuk / Daftar"}
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl space-y-6 px-4 py-10 sm:px-6">
        <section className="relative overflow-hidden rounded-3xl border border-purple-500/35 bg-gradient-to-b from-[#171327] to-[#121216] p-6 text-center sm:p-9">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 left-1/2 h-56 w-[480px] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(139,92,246,0.28),rgba(0,210,255,0.16)_55%,transparent_80%)] blur-3xl"
          />

          <span className="relative inline-flex items-center gap-1.5 rounded-full border border-purple-400/40 bg-purple-500/15 px-3.5 py-1 text-xs font-bold text-purple-200">
            <Swords className="h-3.5 w-3.5" />
            ARENA DUEL SKD CPNS 1-vs-1
          </span>

          <h1 className="relative mt-4 text-2xl font-extrabold text-white sm:text-3xl">
            {myBest
              ? iWon
                ? `Kamu Menang atas ${challengerName}! 🏆`
                : isDraw
                  ? `Skor Seri Lawan ${challengerName}!`
                  : `${challengerName} Masih Unggul +${cTotal - myBest.totalScore} Poin!`
              : `${challengerName} Menantang Kamu Adu Skor SKD!`}
          </h1>

          <p className="relative mx-auto mt-2 max-w-xl text-xs leading-relaxed text-[#B4B4C8] sm:text-sm">
            Paket Tantangan: <strong className="text-white">{pkgTitle}</strong> • 110 Soal (TWK,
            TIU Figural A–E, TKP) • Gratis dikerjakan!
          </p>

          {/* Head-to-Head Cards */}
          <div className="relative mt-8 grid grid-cols-1 gap-4 md:grid-cols-2">
            {/* Challenger */}
            <div
              className={`rounded-2xl border p-5 text-left ${
                myBest && !iWon && !isDraw
                  ? "border-amber-400/55 bg-amber-500/[0.08]"
                  : "border-white/[0.1] bg-[#0B0C14]"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-purple-300">
                  Penantang
                </span>
                {myBest && !iWon && !isDraw && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold text-amber-200">
                    <Crown className="h-3 w-3" />
                    Unggul
                  </span>
                )}
              </div>
              <div className="mt-1 text-lg font-bold text-white">{challengerName}</div>
              <div className="mt-3 font-mono text-4xl font-extrabold text-[#7DE2FF]">
                {cTotal}
                <span className="text-sm font-medium text-[#7A7A8C]">/550</span>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-2 text-center font-mono text-xs">
                <div className="rounded-lg bg-white/[0.04] p-2">
                  <div className="text-[10px] text-[#8C8C9A]">TWK</div>
                  <div className="font-bold text-white">{cTwk}</div>
                </div>
                <div className="rounded-lg bg-white/[0.04] p-2">
                  <div className="text-[10px] text-[#8C8C9A]">TIU</div>
                  <div className="font-bold text-white">{cTiu}</div>
                </div>
                <div className="rounded-lg bg-white/[0.04] p-2">
                  <div className="text-[10px] text-[#8C8C9A]">TKP</div>
                  <div className="font-bold text-white">{cTkp}</div>
                </div>
              </div>
            </div>

            {/* Visitor / You */}
            <div
              className={`rounded-2xl border p-5 text-left ${
                iWon
                  ? "border-emerald-400/55 bg-emerald-500/[0.09]"
                  : "border-[#00D2FF]/35 bg-[#0B101B]"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-[#7DE2FF]">
                  Skor Terbaikmu
                </span>
                {iWon && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                    <Trophy className="h-3 w-3" />
                    Pemenang!
                  </span>
                )}
              </div>
              <div className="mt-1 text-lg font-bold text-white">
                {session ? session.fullName : "Kamu (Belum Login)"}
              </div>
              {myBest ? (
                <>
                  <div className="mt-3 font-mono text-4xl font-extrabold text-emerald-300">
                    {myBest.totalScore}
                    <span className="text-sm font-medium text-[#7A7A8C]">/550</span>
                  </div>
                  <div className="mt-4 grid grid-cols-3 gap-2 text-center font-mono text-xs">
                    {[
                      { lbl: "TWK", mine: myBest.scoreTwk, opp: cTwk },
                      { lbl: "TIU", mine: myBest.scoreTiu, opp: cTiu },
                      { lbl: "TKP", mine: myBest.scoreTkp, opp: cTkp },
                    ].map((s) => {
                      const diff = s.mine - s.opp;
                      return (
                        <div key={s.lbl} className="rounded-lg bg-white/[0.04] p-2">
                          <div className="text-[10px] text-[#8C8C9A]">{s.lbl}</div>
                          <div className="font-bold text-white">{s.mine}</div>
                          <div
                            className={`text-[10px] ${
                              diff > 0
                                ? "text-emerald-300"
                                : diff < 0
                                  ? "text-rose-300"
                                  : "text-[#8C8C9A]"
                            }`}
                          >
                            {diff > 0 ? `+${diff}` : diff}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </>
              ) : (
                <div className="mt-4 rounded-xl border border-dashed border-white/[0.14] bg-white/[0.02] p-5 text-center text-xs text-[#9A9AA8]">
                  Kamu belum mengerjakan paket ini. Klik tombol di bawah untuk menerima tantangan
                  dan melihat hasil Head-to-Head!
                </div>
              )}
            </div>
          </div>

          {/* CTA Actions */}
          <div className="relative mt-7 flex flex-wrap justify-center gap-3">
            <Link
              href={startHref}
              className="btn-glow inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#00D2FF] to-[#3B82F6] px-6 py-3.5 text-sm font-bold text-[#06090F]"
            >
              {myBest ? (
                <>
                  <RotateCcw className="h-4 w-4" />
                  Tanding Ulang (Rematch)
                </>
              ) : (
                <>
                  <Swords className="h-4 w-4" />
                  Terima Tantangan &amp; Mulai Tryout Gratis
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </Link>
            {myBest && (
              <Link
                href={`/result/${myBest.attemptId}`}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.14] bg-white/[0.05] px-5 py-3.5 text-sm font-semibold text-white hover:bg-white/[0.1]"
              >
                Lihat Pembahasanku
              </Link>
            )}
            <Link
              href={session ? "/dashboard/arena" : `/login?next=${encodeURIComponent("/dashboard/arena")}`}
              className="inline-flex items-center gap-1.5 rounded-xl border border-purple-400/45 bg-purple-500/20 px-5 py-3.5 text-sm font-bold text-purple-100 hover:bg-purple-500/30"
            >
              <Swords className="h-4 w-4" />
              Adu Live By-1 Ranked (10 Soal)
            </Link>
          </div>

          {sp.ref && (
            <p className="relative mt-5 inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-[11px] font-semibold text-emerald-300">
              <Sparkles className="h-3.5 w-3.5" />
              Bonus kode referral <span className="font-mono">{sp.ref}</span> aktif otomatis (diskon
              Rp 5.000–Rp 10.000 jika upgrade nanti!)
            </p>
          )}
        </section>
      </main>
    </div>
  );
}
