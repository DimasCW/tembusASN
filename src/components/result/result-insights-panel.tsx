import Link from "next/link";
import {
  ArrowRight,
  Clock,
  Flame,
  Lock,
  MessageCircle,
  Sparkles,
  Target,
  TrendingUp,
  Zap,
} from "lucide-react";
import { formatRupiah, siteConfig } from "@/lib/config";
import type { SubtestType } from "@/lib/types/database";

export interface WeakTopicRecipe {
  subtest: SubtestType;
  topicLabel: string;
  drillTopicId: string;
  accuracyPct: number;
  lostPoints: number;
  questionCount: number;
}

export interface SlowQuestionItem {
  orderNumber: number;
  subtest: SubtestType;
  topic: string;
  seconds: number;
  earnedPoints: number;
}

interface ResultInsightsPanelProps {
  isPremium: boolean;
  totalScore: number;
  passedPg: boolean;
  scoreTwk: number;
  scoreTiu: number;
  scoreTkp: number;
  weakRecipes: WeakTopicRecipe[];
  slowQuestions: SlowQuestionItem[];
  avgSecondsPerQuestion: number | null;
  overBudgetCount: number;
  mistakesAddedCount: number;
}

function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  if (m === 0) return `${s} dtk`;
  return `${m} mnt ${s} dtk`;
}

export function ResultInsightsPanel({
  isPremium,
  totalScore,
  passedPg,
  scoreTwk,
  scoreTiu,
  scoreTkp,
  weakRecipes,
  slowQuestions,
  avgSecondsPerQuestion,
  overBudgetCount,
  mistakesAddedCount,
}: ResultInsightsPanelProps) {
  const safeTarget = siteConfig.safeZoneTargets.total;
  const safePct = Math.min(100, Math.round((totalScore / 550) * 100));
  const pgMarkerPct = Math.round((311 / 550) * 100);
  const safeMarkerPct = Math.round((safeTarget / 550) * 100);
  const gapToSafe = Math.max(0, safeTarget - totalScore);
  const inSafeZone = passedPg && totalScore >= safeTarget;

  return (
    <div className="space-y-6">
      {/* 1. Indikator Zona Aman Perankingan 3x Formasi (Terlihat untuk semua!) */}
      <section className="rounded-2xl border border-white/[0.08] bg-[#121215] p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#00D2FF]">
              <Target className="h-4 w-4" />
              Simulasi Zona Aman Perankingan 3× Formasi
            </div>
            <p className="mt-1 text-xs leading-relaxed text-[#9A9AA6]">
              Di seleksi CPNS asli, lulus Passing Grade (311) baru syarat minimal — untuk lolos
              perankingan SKB (3× formasi), target aman nasional berada di{" "}
              <strong className="text-white">≥ {safeTarget} poin</strong> (TWK ≥100, TIU ≥125,
              TKP ≥195).
            </p>
          </div>
          <span
            className={`shrink-0 self-start rounded-full border px-3 py-1 text-xs font-bold sm:self-center ${
              inSafeZone
                ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                : passedPg
                  ? "border-amber-400/40 bg-amber-500/15 text-amber-200"
                  : "border-rose-500/40 bg-rose-500/15 text-rose-300"
            }`}
          >
            {inSafeZone
              ? "Masuk Zona Aman 3× Formasi!"
              : passedPg
                ? `Kurang ${gapToSafe} poin ke Zona Aman (${safeTarget})`
                : `Kejar PG dulu + ${gapToSafe} poin ke Zona Aman`}
          </span>
        </div>

        {/* Visual Meter: 0 -> PG (311) -> Zona Aman (420) -> Max (550) */}
        <div className="mt-5">
          <div className="relative h-3 overflow-hidden rounded-full bg-white/[0.07]">
            <div
              className={`h-full rounded-full transition-all ${
                inSafeZone
                  ? "bg-gradient-to-r from-[#00D2FF] to-emerald-400"
                  : passedPg
                    ? "bg-gradient-to-r from-[#00D2FF] to-amber-400"
                    : "bg-gradient-to-r from-rose-500 to-amber-400"
              }`}
              style={{ width: `${Math.max(2, safePct)}%` }}
            />
            <div
              title="Passing Grade Minimal (311)"
              className="absolute inset-y-0 w-0.5 bg-white/60"
              style={{ left: `${pgMarkerPct}%` }}
            />
            <div
              title={`Zona Aman Perankingan (${safeTarget})`}
              className="absolute inset-y-0 w-0.5 bg-emerald-400"
              style={{ left: `${safeMarkerPct}%` }}
            />
          </div>
          <div className="mt-2 flex items-center justify-between text-[10px] font-mono text-[#787886]">
            <span>0</span>
            <span>PG Min: 311</span>
            <span className="text-emerald-300 font-semibold">Zona Aman: {safeTarget}</span>
            <span>550</span>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2.5 text-center text-[11px]">
            {[
              { code: "TWK", score: scoreTwk, target: siteConfig.safeZoneTargets.TWK },
              { code: "TIU", score: scoreTiu, target: siteConfig.safeZoneTargets.TIU },
              { code: "TKP", score: scoreTkp, target: siteConfig.safeZoneTargets.TKP },
            ].map((item) => {
              const diff = item.score - item.target;
              return (
                <div
                  key={item.code}
                  className="rounded-xl border border-white/[0.06] bg-[#0B0B0E] px-3 py-2"
                >
                  <div className="text-[#8C8C9A]">
                    Target Aman {item.code}:{" "}
                    <strong className="font-mono text-white">{item.target}</strong>
                  </div>
                  <div
                    className={`mt-0.5 font-mono font-bold ${
                      diff >= 0 ? "text-emerald-300" : "text-amber-300"
                    }`}
                  >
                    {diff >= 0 ? `+${diff} di atas target` : `${diff} dari target aman`}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 2. Resep Belajar 1-Klik + Radar Waktu Per Soal (Eksklusif Paket Berbayar, Teaser untuk Gratis) */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Resep Belajar 1-Klik */}
        <section className="relative overflow-hidden rounded-2xl border border-purple-500/25 bg-[#121215] p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-sm font-bold text-white sm:text-base">
              <TrendingUp className="h-4 w-4 text-[#A78BFA]" />
              Resep Belajar 1-Klik (Diagnosa Kelemahan)
            </h2>
            <span className="rounded-full border border-[#A78BFA]/35 bg-[#A78BFA]/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#D8B4FE]">
              Akses Penuh
            </span>
          </div>

          {isPremium ? (
            <div className="mt-4 space-y-3">
              {weakRecipes.length === 0 ? (
                <p className="rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-4 text-xs text-emerald-200">
                  Luar biasa! Seluruh topikmu sudah kuat di atas 80%. Lanjutkan simulasi pada
                  paket berikutnya atau jaga ketajaman di Flashcard Sakti!
                </p>
              ) : (
                weakRecipes.map((rec) => (
                  <div
                    key={`${rec.subtest}-${rec.drillTopicId}`}
                    className="flex flex-col justify-between gap-3 rounded-xl border border-white/[0.08] bg-[#0B0B0E] p-3.5 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="rounded bg-[#00D2FF]/15 px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#7DE2FF]">
                          {rec.subtest}
                        </span>
                        <span className="truncate text-xs font-bold text-white">
                          {rec.topicLabel}
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] text-[#9A9AA6]">
                        Akurasi{" "}
                        <strong className="text-rose-300">{rec.accuracyPct}%</strong> • Potensi
                        tambahan{" "}
                        <strong className="text-emerald-300">+{rec.lostPoints} poin</strong> jika
                        dituntaskan!
                      </p>
                    </div>
                    <Link
                      href={`/dashboard/drilling?subtest=${rec.subtest}&topic=${encodeURIComponent(rec.drillTopicId)}&count=15`}
                      className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg border border-purple-400/40 bg-purple-500/20 px-3 py-2 text-[11px] font-bold text-purple-100 transition-colors hover:bg-purple-500/30 hover:text-white"
                    >
                      <Zap className="h-3.5 w-3.5" />
                      Drilling 15 Soal
                    </Link>
                  </div>
                ))
              )}

              {mistakesAddedCount > 0 && (
                <div className="flex items-center justify-between gap-3 rounded-xl border border-[#00D2FF]/25 bg-[#00D2FF]/[0.06] px-3.5 py-3 text-xs">
                  <span className="text-[#C8D8E8]">
                    <strong className="text-white">{mistakesAddedCount} soal salah</strong> dari
                    sesi ini otomatis masuk ke <strong>Bank Salahku</strong>.
                  </span>
                  <Link
                    href="/dashboard/mistakes"
                    className="inline-flex shrink-0 items-center gap-1 font-bold text-[#7DE2FF] hover:text-white"
                  >
                    Bedah Sekarang
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              )}
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              <p className="text-xs leading-relaxed text-[#9A9AA6]">
                Sistem mendeteksi{" "}
                <strong className="text-white">
                  {weakRecipes.length} topik prioritas terlemah
                </strong>{" "}
                dan{" "}
                <strong className="text-rose-300">{mistakesAddedCount} soal salah</strong> yang
                bisa langsung mendongkrak skormu ke Zona Aman {safeTarget}+.
              </p>
              <div className="space-y-2 opacity-60 blur-[1.5px] select-none pointer-events-none">
                {(weakRecipes.length > 0 ? weakRecipes.slice(0, 2) : [
                  { subtest: "TIU", topicLabel: "Silogisme & Figural Visual", accuracyPct: 40, lostPoints: 35, drillTopicId: "silogisme", questionCount: 10 },
                  { subtest: "TWK", topicLabel: "Pilar Negara & UUD 1945", accuracyPct: 50, lostPoints: 20, drillTopicId: "pilar", questionCount: 8 },
                ]).map((r, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-[#0B0B0E] p-3 text-xs"
                  >
                    <span className="text-white">{r.subtest} • {r.topicLabel}</span>
                    <span className="font-mono text-emerald-300">+{r.lostPoints} poin</span>
                  </div>
                ))}
              </div>
              <Link
                href="/pricing"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-purple-400/40 bg-purple-500/15 px-4 py-2.5 text-xs font-bold text-purple-100 transition-colors hover:bg-purple-500/25"
              >
                <Lock className="h-3.5 w-3.5" />
                Buka Resep Belajar 1-Klik &amp; Bank Salah (Mulai {formatRupiah(siteConfig.plans.yearly.price)})
              </Link>
            </div>
          )}
        </section>

        {/* Radar Waktu Per Soal */}
        <section className="relative overflow-hidden rounded-2xl border border-amber-500/25 bg-[#121215] p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-sm font-bold text-white sm:text-base">
              <Clock className="h-4 w-4 text-amber-300" />
              Radar Waktu Per Soal (Batas Ideal 54 dtk)
            </h2>
            <span className="rounded-full border border-amber-400/35 bg-amber-500/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-200">
              Akses Penuh
            </span>
          </div>

          {isPremium ? (
            <div className="mt-4 space-y-3">
              {slowQuestions.length === 0 ? (
                <div className="rounded-xl border border-white/[0.07] bg-[#0B0B0E] p-4 text-xs leading-relaxed text-[#9A9AA6]">
                  Data durasi per soal otomatis terekam pada percobaan tryout terbaru. Mulai
                  kerjakan tryout berikutnya untuk melihat{" "}
                  <strong className="text-white">5 Soal Penyedot Waktumu</strong> dibanding batas
                  ideal 54 detik/soal!
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="rounded-xl border border-white/[0.07] bg-[#0B0B0E] p-3">
                      <div className="text-[11px] text-[#8C8C9A]">Rata-Rata / Soal</div>
                      <div
                        className={`mt-0.5 font-mono text-lg font-bold ${
                          (avgSecondsPerQuestion ?? 0) <= 54
                            ? "text-emerald-300"
                            : "text-amber-300"
                        }`}
                      >
                        {avgSecondsPerQuestion ?? 0} detik
                      </div>
                    </div>
                    <div className="rounded-xl border border-white/[0.07] bg-[#0B0B0E] p-3">
                      <div className="text-[11px] text-[#8C8C9A]">Soal Lambat (&gt; 75 dtk)</div>
                      <div
                        className={`mt-0.5 font-mono text-lg font-bold ${
                          overBudgetCount === 0 ? "text-emerald-300" : "text-rose-300"
                        }`}
                      >
                        {overBudgetCount} soal
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8C8C9A]">
                      5 Soal Penyedot Waktumu:
                    </p>
                    {slowQuestions.map((sq) => {
                      const isOver = sq.seconds > 75;
                      return (
                        <div
                          key={sq.orderNumber}
                          className="flex items-center justify-between gap-2 rounded-lg border border-white/[0.06] bg-[#0B0B0E] px-3 py-2 text-xs"
                        >
                          <div className="min-w-0 truncate text-[#D4D4E0]">
                            <span className="mr-1.5 font-mono font-bold text-[#7DE2FF]">
                              #{sq.orderNumber}
                            </span>
                            <span className="mr-1.5 text-[10px] font-semibold text-[#8C8C9A]">
                              [{sq.subtest}]
                            </span>
                            {sq.topic}
                          </div>
                          <div className="flex shrink-0 items-center gap-2 font-mono">
                            <span
                              className={`font-bold ${isOver ? "text-rose-300" : "text-amber-300"}`}
                            >
                              {formatDuration(sq.seconds)}
                            </span>
                            <span
                              className={`rounded px-1.5 py-0.5 text-[10px] ${
                                sq.earnedPoints >= 4
                                  ? "bg-emerald-500/15 text-emerald-300"
                                  : "bg-rose-500/15 text-rose-300"
                              }`}
                            >
                              +{sq.earnedPoints}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              <p className="text-xs leading-relaxed text-[#9A9AA6]">
                Banyak peserta pintar gugur karena kehabisan waktu di 100 menit CAT BKN. Aktifkan
                Akses Penuh untuk melihat <strong className="text-white">Radar Waktu Per Soal</strong>{" "}
                dan daftar soal yang paling menguras waktumu.
              </p>
              <div className="space-y-2 opacity-60 blur-[1.5px] select-none pointer-events-none">
                <div className="flex items-center justify-between rounded-lg border border-white/[0.08] bg-[#0B0B0E] px-3 py-2 text-xs">
                  <span className="text-white">#42 [TIU] Penalaran Analitis</span>
                  <span className="font-mono text-rose-300">2 mnt 48 dtk</span>
                </div>
                <div className="flex items-center justify-between rounded-lg border border-white/[0.08] bg-[#0B0B0E] px-3 py-2 text-xs">
                  <span className="text-white">#58 [TIU] Figural Matriks XOR</span>
                  <span className="font-mono text-amber-300">1 mnt 52 dtk</span>
                </div>
              </div>
              <Link
                href="/pricing"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-amber-400/40 bg-amber-500/15 px-4 py-2.5 text-xs font-bold text-amber-100 transition-colors hover:bg-amber-500/25"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Aktifkan Radar Waktu &amp; Fitur Juara ({formatRupiah(siteConfig.plans.yearly.price)}/thn)
              </Link>
            </div>
          )}
        </section>
      </div>

      {/* 3. Banner Komunitas WhatsApp Pejuang TembusASN */}
      <section className="flex flex-col justify-between gap-4 rounded-2xl border border-emerald-500/25 bg-gradient-to-r from-emerald-500/[0.09] via-[#121215] to-[#121215] p-5 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-500/35 bg-emerald-500/15 text-emerald-300">
            <Flame className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">
              Gabung {siteConfig.community.channelName}
            </h3>
            <p className="mt-0.5 text-xs leading-relaxed text-[#9A9AA6]">
              Dapatkan 1 soal HOTS + polling pembahasan setiap pagi jam 07.00, tips lolos SKD
              2027, dan update bank soal baru bersama ribuan pejuang NIP lainnya.
            </p>
          </div>
        </div>
        <a
          href={siteConfig.community.whatsappGroupUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-bold text-[#05180E] transition-colors hover:bg-emerald-400"
        >
          <MessageCircle className="h-4 w-4" />
          Gabung Grup WA Gratis
        </a>
      </section>
    </div>
  );
}
