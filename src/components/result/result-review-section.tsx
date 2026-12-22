"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpenCheck,
  CheckCircle2,
  Lock,
  Sparkles,
  XCircle,
} from "lucide-react";
import { formatRupiah, siteConfig } from "@/lib/config";
import type { OptionKey, QuestionOption, SubtestType } from "@/lib/types/database";

export interface ReviewQuestionItem {
  id: string;
  order_number: number;
  subtest: SubtestType;
  topic: string;
  question_text: string;
  image_url?: string | null;
  options: QuestionOption[];
  selectedKey: OptionKey | null;
  earnedPoints: number;
  answerKey: Record<OptionKey, number>;
  explanation: string;
}

interface ResultReviewSectionProps {
  totalQuestions: number;
  reviewQuestions: ReviewQuestionItem[] | null;
}

export function ResultReviewSection({
  totalQuestions,
  reviewQuestions,
}: ResultReviewSectionProps) {
  const [filter, setFilter] = useState<"ALL" | SubtestType | "IMPROVE">("ALL");

  const filteredQuestions = useMemo(() => {
    if (!reviewQuestions) return [];
    return reviewQuestions.filter((q) => {
      if (filter === "ALL") return true;
      if (filter === "IMPROVE") {
        const maxPoints = Math.max(...Object.values(q.answerKey));
        return q.earnedPoints < maxPoints;
      }
      return q.subtest === filter;
    });
  }, [reviewQuestions, filter]);

  // AKUN GRATIS: Kunci 100% — Tidak ada data soal/kunci/pembahasan di client
  if (!reviewQuestions) {
    return (
      <section className="relative overflow-hidden rounded-2xl border border-white/[0.1] bg-[#121215] p-6 sm:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 h-56 w-[520px] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(0,210,255,0.18),rgba(139,92,246,0.12)_50%,transparent_75%)] blur-3xl"
        />

        <div className="relative mx-auto max-w-2xl text-center">
          <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-[#00D2FF]/35 bg-[#00D2FF]/15 text-[#7DE2FF]">
            <Lock className="h-5 w-5" />
          </div>

          <h2 className="mt-4 text-xl font-bold text-white sm:text-2xl">
            Buka Kunci Jawaban &amp; Pembahasan Lengkap ({totalQuestions} Soal)
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#9A9AA6]">
            Ingin tahu soal mana saja yang keliru, trik hitung cepat TIU, serta pemetaan bobot
            poin 1–5 setiap opsi TKP? Aktifkan Akses Penuh untuk membuka pembahasan paket ini
            sekaligus seluruh paket lintas edisi CPNS.
          </p>

          {/* Pilihan durasi ringkas — Momen Konversi Alami pasca-ujian */}
          <div className="mt-6 grid grid-cols-1 gap-3 text-left sm:grid-cols-2">
            <Link
              href="/pricing"
              className="group rounded-xl border border-white/[0.1] bg-[#0B0B0E] p-4 transition-all hover:border-white/[0.22]"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#C8C8D4]">Akses 1 Tahun</span>
                <ArrowRight className="h-3.5 w-3.5 text-[#7E7E8C] transition-transform group-hover:translate-x-0.5 group-hover:text-white" />
              </div>
              <div className="mt-2 flex items-baseline gap-1">
                <span className="text-2xl font-extrabold text-white">
                  {formatRupiah(siteConfig.plans.yearly.price)}
                </span>
                <span className="text-xs text-[#8C8C9A]">/ tahun</span>
              </div>
              <p className="mt-1 text-[11px] text-[#7E7E8C]">
                Semua paket &amp; pembahasan aktif 365 hari via QRIS.
              </p>
            </Link>

            <Link
              href="/pricing"
              className="group relative rounded-xl border border-[#00D2FF]/45 bg-gradient-to-b from-[#131B26] to-[#0E1016] p-4 shadow-[0_0_30px_-12px_rgba(0,210,255,0.45)] transition-all hover:border-[#00D2FF]/70"
            >
              <span className="absolute -top-2.5 right-3 inline-flex items-center gap-1 rounded-full border border-[#00D2FF]/40 bg-[#0A0F16] px-2.5 py-0.5 text-[10px] font-semibold text-[#7DE2FF]">
                <Sparkles className="h-2.5 w-2.5" />
                Paling Hemat
              </span>
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#7DE2FF]">Akses Selamanya</span>
                <ArrowRight className="h-3.5 w-3.5 text-[#7DE2FF] transition-transform group-hover:translate-x-0.5" />
              </div>
              <div className="mt-2 flex items-baseline gap-1">
                <span className="text-2xl font-extrabold text-white">
                  {formatRupiah(siteConfig.plans.lifetime.price)}
                </span>
                <span className="text-xs text-[#8C8C9A]">sekali bayar</span>
              </div>
              <p className="mt-1 text-[11px] text-[#9A9AA6]">
                Fitur 100% sama, aktif permanen lintas periode CPNS.
              </p>
            </Link>
          </div>
        </div>

        {/* Dekoratif skeleton (tanpa data soal/kunci nyata) */}
        <div
          aria-hidden="true"
          className="pointer-events-none mt-8 space-y-3 rounded-xl border border-white/[0.06] bg-[#0B0B0E]/80 p-5 opacity-45 blur-[2px] select-none"
        >
          <div className="flex items-center gap-2">
            <div className="h-5 w-20 rounded bg-white/10" />
            <div className="h-5 w-32 rounded bg-[#00D2FF]/15" />
          </div>
          <div className="h-3.5 w-full rounded bg-white/10" />
          <div className="h-3.5 w-4/5 rounded bg-white/10" />
          <div className="mt-4 grid grid-cols-5 gap-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-8 rounded-lg bg-white/[0.07]" />
            ))}
          </div>
        </div>
      </section>
    );
  }

  // AKUN PREMIUM: Kunci Jawaban & Pembahasan Terbuka 100%
  return (
    <section className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-bold text-white">
            <BookOpenCheck className="h-5 w-5 text-[#00D2FF]" />
            Kunci Jawaban &amp; Pembahasan Lengkap
          </h2>
          <p className="mt-0.5 text-xs text-[#8C8C9A]">
            Tinjau jawabanmu beserta alasan logis TWK, rumus cepat TIU, dan bobot poin 1–5 TKP.
          </p>
        </div>

        <div className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-white/[0.08] bg-[#121215] p-1 text-xs">
          {[
            { id: "ALL", label: "Semua" },
            { id: "IMPROVE", label: "Perlu Diperbaiki" },
            { id: "TWK", label: "TWK" },
            { id: "TIU", label: "TIU" },
            { id: "TKP", label: "TKP" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id as "ALL" | SubtestType | "IMPROVE")}
              className={`rounded-lg px-3 py-1.5 font-semibold transition-colors ${
                filter === tab.id
                  ? "bg-[#00D2FF]/15 text-[#7DE2FF]"
                  : "text-[#8C8C9A] hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {filteredQuestions.length === 0 ? (
        <div className="rounded-2xl border border-white/[0.08] bg-[#121215] p-8 text-center text-sm text-[#9A9AA6]">
          Tidak ada soal pada filter ini — semua soal pada kategori tersebut sudah mendapat poin
          maksimal!
        </div>
      ) : (
        <div className="space-y-4">
          {filteredQuestions.map((q) => {
            const maxPts = Math.max(...Object.values(q.answerKey));
            const bestKey = (Object.entries(q.answerKey).find(
              ([, pts]) => pts === maxPts
            )?.[0] ?? "A") as OptionKey;
            const isPerfect = q.earnedPoints === maxPts;

            return (
              <article
                key={q.id}
                className="rounded-2xl border border-white/[0.08] bg-[#121215] p-5 sm:p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] pb-3.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md border border-[#00D2FF]/30 bg-[#00D2FF]/10 px-2.5 py-0.5 font-mono text-xs font-bold text-[#7DE2FF]">
                      No. {q.order_number}
                    </span>
                    <span className="rounded-md bg-white/[0.06] px-2 py-0.5 text-xs font-semibold text-white">
                      {q.subtest}
                    </span>
                    <span className="text-xs text-[#8C8C9A]">{q.topic}</span>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      isPerfect
                        ? "bg-emerald-500/15 text-emerald-300"
                        : q.earnedPoints > 0
                          ? "bg-amber-500/15 text-amber-300"
                          : "bg-rose-500/15 text-rose-300"
                    }`}
                  >
                    {isPerfect ? (
                      <CheckCircle2 className="h-3.5 w-3.5" />
                    ) : (
                      <XCircle className="h-3.5 w-3.5" />
                    )}
                    +{q.earnedPoints} / {maxPts} Poin
                  </span>
                </div>

                {q.image_url && (
                  <div className="mt-4 overflow-hidden rounded-xl border border-white/[0.08] bg-[#0A0A0D] p-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={q.image_url}
                      alt={`Ilustrasi Soal ${q.order_number}`}
                      className="mx-auto max-h-56 w-auto rounded-lg object-contain"
                    />
                  </div>
                )}

                <p className="mt-4 text-sm leading-relaxed text-[#EFEFF5]">{q.question_text}</p>

                <div className="mt-4 space-y-2">
                  {q.options.map((opt) => {
                    const pts = q.answerKey[opt.key] ?? 0;
                    const isBest = opt.key === bestKey;
                    const isUserPick = opt.key === q.selectedKey;

                    let rowClass = "border-white/[0.07] bg-white/[0.02] text-[#A8A8B6]";
                    if (isBest) {
                      rowClass = "border-emerald-500/45 bg-emerald-500/10 text-white";
                    } else if (isUserPick) {
                      rowClass =
                        q.subtest === "TKP"
                          ? "border-amber-500/45 bg-amber-500/10 text-amber-100"
                          : "border-rose-500/45 bg-rose-500/10 text-rose-100";
                    }

                    return (
                      <div
                        key={opt.key}
                        className={`flex flex-wrap items-start justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-xs sm:text-sm ${rowClass}`}
                      >
                        <div className="flex items-start gap-2.5">
                          <span className="mt-0.5 font-mono font-bold">{opt.key}.</span>
                          <span className="leading-snug">{opt.text}</span>
                        </div>
                        <div className="flex shrink-0 items-center gap-1.5 text-[11px]">
                          {isUserPick && (
                            <span className="rounded bg-white/10 px-1.5 py-0.5 font-semibold text-white">
                              Jawabanmu
                            </span>
                          )}
                          {isBest && (
                            <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 font-semibold text-emerald-300">
                              Kunci ({pts} pt)
                            </span>
                          )}
                          {!isBest && q.subtest === "TKP" && (
                            <span className="rounded bg-white/[0.06] px-1.5 py-0.5 font-mono text-[#9A9AA6]">
                              {pts} pt
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Explanation Box */}
                <div className="mt-4 rounded-xl border border-[#00D2FF]/20 bg-[#0B0F15] p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#7DE2FF]">
                    Pembahasan
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#D2D2E0] sm:text-sm">
                    {q.explanation}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
