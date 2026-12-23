"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  BookOpenCheck,
  CheckCircle2,
  ExternalLink,
  ImageIcon,
  Lightbulb,
  ListChecks,
  Lock,
  Maximize2,
  Play,
  Sparkles,
  X,
  XCircle,
  PlayCircle,
  Zap,
} from "lucide-react";
import { formatRupiah, siteConfig } from "@/lib/config";
import { parseExplanation } from "@/lib/exam/explanation-parser";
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
  const [zoomImage, setZoomImage] = useState<{ src: string; alt: string } | null>(null);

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
            Ingin melihat pembahasan super rapi dari nol lengkap dengan diagram visual,
            bedah jebakan opsi, pemetaan bobot poin 1–5 TKP, dan video tutorial YouTube per materi?
            Aktifkan Akses Penuh untuk membuka pembahasan paket ini sekaligus seluruh paket lintas
            edisi CPNS.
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

  // AKUN PREMIUM: Kunci Jawaban & Pembahasan Super Rapi Terbuka 100%
  return (
    <section className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-bold text-white">
            <BookOpenCheck className="h-5 w-5 text-[#00D2FF]" />
            Kunci Jawaban &amp; Pembahasan Lengkap
          </h2>
          <p className="mt-0.5 text-xs text-[#8C8C9A]">
            Disusun bertahap dan mudah dipahami dari nol — lengkap dengan diagram visual,
            bedah jebakan, dan referensi video YouTube.
          </p>
        </div>

        <div className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-white/[0.08] bg-[#121215] p-1 text-xs">
          {[
            { id: "ALL", label: `Semua (${reviewQuestions.length})` },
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
        <div className="space-y-6">
          {filteredQuestions.map((q) => {
            const maxPts = Math.max(...Object.values(q.answerKey));
            const bestKey = (Object.entries(q.answerKey).find(
              ([, pts]) => pts === maxPts
            )?.[0] ?? "A") as OptionKey;
            const isPerfect = q.earnedPoints === maxPts;
            const hasOptionImages = q.options.some((o) => Boolean(o.image_url));
            const parsed = parseExplanation(q.explanation);

            const subtestBadge =
              q.subtest === "TWK"
                ? "border-blue-500/30 bg-blue-500/15 text-blue-300"
                : q.subtest === "TIU"
                  ? "border-purple-500/30 bg-purple-500/15 text-purple-300"
                  : "border-emerald-500/30 bg-emerald-500/15 text-emerald-300";

            return (
              <article
                key={q.id}
                className="overflow-hidden rounded-2xl border border-white/[0.09] bg-[#121216] shadow-[0_12px_36px_-22px_rgba(0,0,0,0.85)]"
              >
                {/* Question Header Bar */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] bg-white/[0.015] px-5 py-3.5 sm:px-6">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-lg border border-[#00D2FF]/35 bg-[#00D2FF]/12 px-2.5 py-0.5 font-mono text-xs font-bold text-[#7DE2FF]">
                      Soal #{q.order_number}
                    </span>
                    <span className={`rounded-lg border px-2 py-0.5 text-xs font-bold ${subtestBadge}`}>
                      {q.subtest}
                    </span>
                    <span className="text-xs font-medium text-[#9A9AA8]">{q.topic}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-emerald-300">
                      Kunci: {bestKey}
                    </span>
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
                </div>

                <div className="p-5 sm:p-6">
                  {/* Optional Prompt Image */}
                  {q.image_url && (
                    <div className="group relative mb-4 overflow-hidden rounded-xl border border-white/[0.09] bg-[#090C14] p-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={q.image_url}
                        alt={`Ilustrasi Soal ${q.order_number}`}
                        onClick={() =>
                          setZoomImage({
                            src: q.image_url!,
                            alt: `Ilustrasi Soal #${q.order_number}`,
                          })
                        }
                        className="mx-auto max-h-64 w-full cursor-zoom-in rounded-lg object-contain"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setZoomImage({
                            src: q.image_url!,
                            alt: `Ilustrasi Soal #${q.order_number}`,
                          })
                        }
                        className="absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-lg border border-white/15 bg-black/65 px-2 py-1 text-[10px] font-semibold text-white opacity-80 backdrop-blur-sm hover:opacity-100"
                      >
                        <Maximize2 className="h-3 w-3" />
                        Perbesar
                      </button>
                    </div>
                  )}

                  {/* Question Text */}
                  <p className="whitespace-pre-line text-sm leading-relaxed font-medium text-[#F2F2F8] sm:text-[15px]">
                    {q.question_text}
                  </p>

                  {/* Options A-E (Visual Image Grid OR Text List) */}
                  {hasOptionImages ? (
                    <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                      {q.options.map((opt) => {
                        const pts = q.answerKey[opt.key] ?? 0;
                        const isBest = opt.key === bestKey;
                        const isUserPick = opt.key === q.selectedKey;

                        let cardClass = "border-white/[0.08] bg-white/[0.02]";
                        if (isBest) {
                          cardClass =
                            "border-emerald-500/60 bg-emerald-500/10 ring-1 ring-emerald-500/35";
                        } else if (isUserPick) {
                          cardClass = "border-rose-500/60 bg-rose-500/10 ring-1 ring-rose-500/35";
                        }

                        return (
                          <div
                            key={opt.key}
                            className={`flex flex-col rounded-xl border p-2.5 ${cardClass}`}
                          >
                            <div className="mb-2 flex items-center justify-between gap-1">
                              <span
                                className={`flex h-6 w-6 items-center justify-center rounded-md font-mono text-xs font-bold ${
                                  isBest
                                    ? "bg-emerald-400 text-[#051811]"
                                    : isUserPick
                                      ? "bg-rose-400 text-[#1F070C]"
                                      : "bg-white/[0.08] text-[#B4B4C4]"
                                }`}
                              >
                                {opt.key}
                              </span>
                              <div className="flex flex-wrap justify-end gap-1 text-[10px]">
                                {isBest && (
                                  <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 font-bold text-emerald-300">
                                    Kunci ({pts}pt)
                                  </span>
                                )}
                                {isUserPick && !isBest && (
                                  <span className="rounded bg-rose-500/20 px-1.5 py-0.5 font-bold text-rose-200">
                                    Pilihanmu
                                  </span>
                                )}
                                {isUserPick && isBest && (
                                  <span className="rounded bg-white/15 px-1.5 py-0.5 font-semibold text-white">
                                    Benar
                                  </span>
                                )}
                              </div>
                            </div>
                            {opt.image_url && (
                              <button
                                type="button"
                                onClick={() =>
                                  setZoomImage({
                                    src: opt.image_url!,
                                    alt: `Opsi ${opt.key} — Soal #${q.order_number}`,
                                  })
                                }
                                className="overflow-hidden rounded-lg bg-[#090D16] p-1"
                              >
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src={opt.image_url}
                                  alt={`Opsi ${opt.key}`}
                                  className="aspect-square w-full cursor-zoom-in rounded object-contain"
                                />
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="mt-5 space-y-2">
                      {q.options.map((opt) => {
                        const pts = q.answerKey[opt.key] ?? 0;
                        const isBest = opt.key === bestKey;
                        const isUserPick = opt.key === q.selectedKey;

                        let rowClass = "border-white/[0.07] bg-white/[0.015] text-[#A8A8B6]";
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
                              <span
                                className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded font-mono text-[11px] font-bold ${
                                  isBest
                                    ? "bg-emerald-400 text-[#051811]"
                                    : isUserPick
                                      ? q.subtest === "TKP"
                                        ? "bg-amber-400 text-[#1C1204]"
                                        : "bg-rose-400 text-[#1F070C]"
                                      : "bg-white/[0.07] text-[#9A9AA8]"
                                }`}
                              >
                                {opt.key}
                              </span>
                              <span className="leading-relaxed">{opt.text}</span>
                            </div>
                            <div className="flex shrink-0 items-center gap-1.5 text-[11px]">
                              {isUserPick && (
                                <span className="rounded bg-white/12 px-1.5 py-0.5 font-semibold text-white">
                                  Jawabanmu
                                </span>
                              )}
                              {isBest && (
                                <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 font-semibold text-emerald-300">
                                  Kunci ({pts} pt)
                                </span>
                              )}
                              {!isBest && q.subtest === "TKP" && (
                                <span className="rounded bg-white/[0.06] px-1.5 py-0.5 font-mono text-[#A4A4B4]">
                                  {pts} pt
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* ======================================================== */}
                  {/* ULTRA-NEAT BEGINNER-FRIENDLY PEMBAHASAN PANEL            */}
                  {/* ======================================================== */}
                  <div className="mt-6 overflow-hidden rounded-2xl border border-[#00D2FF]/22 bg-gradient-to-b from-[#0D131E] to-[#0A0D14]">
                    {/* Panel Top Bar */}
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] bg-[#00D2FF]/[0.05] px-4 py-3 sm:px-5">
                      <div className="flex items-center gap-2">
                        <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#00D2FF]/15 text-[#7DE2FF]">
                          <Sparkles className="h-3.5 w-3.5" />
                        </span>
                        <span className="text-xs font-bold tracking-wide text-[#BAE6FD]">
                          Pembahasan Rapi &amp; Mudah Dipahami
                        </span>
                      </div>

                      {q.subtest === "TKP" ? (
                        <div className="flex flex-wrap items-center gap-1 font-mono text-[10.5px]">
                          {(["A", "B", "C", "D", "E"] as OptionKey[])
                            .sort((a, b) => (q.answerKey[b] ?? 0) - (q.answerKey[a] ?? 0))
                            .map((k) => {
                              const p = q.answerKey[k] ?? 0;
                              return (
                                <span
                                  key={k}
                                  className={`rounded-md px-1.5 py-0.5 font-bold ${
                                    p === 5
                                      ? "bg-emerald-500/20 text-emerald-300"
                                      : p === 4
                                        ? "bg-sky-500/15 text-sky-300"
                                        : "bg-white/[0.06] text-[#9A9AA8]"
                                  }`}
                                >
                                  {k}:{p}
                                </span>
                              );
                            })}
                        </div>
                      ) : (
                        <span className="text-[11px] font-medium text-[#8FA3BF]">
                          Jawaban Tepat: <strong className="text-emerald-300">Opsi {bestKey}</strong>
                        </span>
                      )}
                    </div>

                    {!parsed.isStructured ? (
                      <div className="p-4 sm:p-5">
                        <p className="whitespace-pre-line text-xs leading-relaxed text-[#D8DCE8] sm:text-sm">
                          {parsed.plainText}
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-4 p-4 sm:p-5">
                        {/* 1. KONSEP DASAR UNTUK PEMULA */}
                        {parsed.concept && (
                          <div className="rounded-xl border border-[#00D2FF]/20 bg-[#00D2FF]/[0.05] p-3.5 sm:p-4">
                            <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[#7DE2FF]">
                              <Lightbulb className="h-3.5 w-3.5 shrink-0" />
                              Pahami dari Nol (Konsep Dasar)
                            </div>
                            <p className="mt-2 text-xs leading-relaxed text-[#DCE7F5] sm:text-[13.5px]">
                              {parsed.concept}
                            </p>
                          </div>
                        )}

                        {/* 2. ILUSTRASI / DIAGRAM PEMBAHASAN (JIKA ADA) */}
                        {parsed.media.imageUrl && (
                          <div className="rounded-xl border border-emerald-500/25 bg-[#080C14] p-3 sm:p-4">
                            <div className="mb-2.5 flex items-center justify-between gap-2">
                              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                                <ImageIcon className="h-3.5 w-3.5" />
                                Ilustrasi Visual Pembahasan
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  setZoomImage({
                                    src: parsed.media.imageUrl!,
                                    alt:
                                      parsed.media.imageCaption ||
                                      `Diagram Pembahasan Soal #${q.order_number}`,
                                  })
                                }
                                className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-[10.5px] font-semibold text-[#C8D4E6] hover:bg-white/10 hover:text-white"
                              >
                                <Maximize2 className="h-3 w-3" />
                                Perbesar
                              </button>
                            </div>
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={parsed.media.imageUrl}
                              alt={
                                parsed.media.imageCaption ||
                                `Ilustrasi Pembahasan Soal #${q.order_number}`
                              }
                              onClick={() =>
                                setZoomImage({
                                  src: parsed.media.imageUrl!,
                                  alt:
                                    parsed.media.imageCaption ||
                                    `Diagram Pembahasan Soal #${q.order_number}`,
                                })
                              }
                              className="mx-auto max-h-64 w-full cursor-zoom-in rounded-lg object-contain"
                            />
                            {parsed.media.imageCaption && (
                              <p className="mt-2 text-center text-[11px] text-[#8E9EB5]">
                                {parsed.media.imageCaption}
                              </p>
                            )}
                          </div>
                        )}

                        {/* 3. LANGKAH PENYELESAIAN BERTAHAP */}
                        {parsed.steps.length > 0 && (
                          <div className="rounded-xl border border-white/[0.08] bg-white/[0.02] p-3.5 sm:p-4">
                            <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                              <ListChecks className="h-3.5 w-3.5 shrink-0" />
                              {q.subtest === "TKP"
                                ? `Mengapa Opsi ${bestKey} Meraih Poin 5 (Tertinggi)`
                                : "Langkah Penyelesaian Bertahap"}
                            </div>
                            <ol className="mt-3 space-y-2.5">
                              {parsed.steps.map((step, idx) => (
                                <li
                                  key={idx}
                                  className="flex items-start gap-3 text-xs leading-relaxed text-[#E4E7F2] sm:text-[13.5px]"
                                >
                                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-emerald-500/35 bg-emerald-500/15 font-mono text-[10.5px] font-bold text-emerald-300">
                                    {idx + 1}
                                  </span>
                                  <span className="flex-1">{step}</span>
                                </li>
                              ))}
                            </ol>
                          </div>
                        )}

                        {/* 4. WASPADA JEBAKAN / BEDAH OPSI LAIN */}
                        {parsed.traps.length > 0 && (
                          <div className="rounded-xl border border-amber-500/20 bg-amber-500/[0.04] p-3.5 sm:p-4">
                            <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-amber-300">
                              <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                              {q.subtest === "TKP"
                                ? "Perbandingan Poin 4 → 1 (Waspada Opsi Pengecoh)"
                                : "Kenapa Opsi Lain Menjebak?"}
                            </div>
                            <ul className="mt-2.5 space-y-2">
                              {parsed.traps.map((trap, idx) => (
                                <li
                                  key={idx}
                                  className="flex items-start gap-2.5 text-xs leading-relaxed text-[#E5DFD2] sm:text-[13px]"
                                >
                                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400" />
                                  <span className="flex-1">{trap}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {/* 5. TRIK CEPAT UJIAN */}
                        {parsed.tip && (
                          <div className="flex items-start gap-2.5 rounded-xl border border-purple-500/25 bg-purple-500/[0.07] px-3.5 py-3 text-xs leading-relaxed text-[#E7DDFC] sm:text-[13px]">
                            <Zap className="mt-0.5 h-4 w-4 shrink-0 text-purple-300" />
                            <span>{parsed.tip}</span>
                          </div>
                        )}

                        {/* 6. REFERENSI VIDEO YOUTUBE TERVERIFIKASI */}
                        {parsed.media.videoUrl && (
                          <a
                            href={parsed.media.videoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group flex flex-col gap-3 rounded-xl border border-white/[0.09] bg-[#111520] p-3 transition-all hover:border-rose-500/45 hover:bg-[#151A28] sm:flex-row sm:items-center"
                          >
                            {parsed.media.youtubeId ? (
                              <div className="relative h-24 w-full shrink-0 overflow-hidden rounded-lg bg-black sm:h-[76px] sm:w-36">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src={`https://i.ytimg.com/vi/${parsed.media.youtubeId}/mqdefault.jpg`}
                                  alt={parsed.media.videoTitle ?? "Video Referensi YouTube"}
                                  loading="lazy"
                                  className="h-full w-full object-cover opacity-85 transition-transform duration-300 group-hover:scale-105 group-hover:opacity-100"
                                />
                                <div className="absolute inset-0 flex items-center justify-center bg-black/25">
                                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-rose-600/90 text-white shadow-lg transition-transform group-hover:scale-110">
                                    <Play className="ml-0.5 h-4 w-4 fill-current" />
                                  </span>
                                </div>
                              </div>
                            ) : (
                              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-rose-500/15 text-rose-400">
                                <PlayCircle className="h-6 w-6" />
                              </div>
                            )}

                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-wider text-rose-300">
                                <PlayCircle className="h-3.5 w-3.5" />
                                Video Referensi Materi (YouTube)
                              </div>
                              <p className="mt-1 line-clamp-2 text-xs font-semibold text-white group-hover:text-[#7DE2FF] sm:text-sm">
                                {parsed.media.videoTitle ?? "Tonton Pembahasan Video Terkait"}
                              </p>
                              <p className="mt-0.5 text-[11px] text-[#8E9EB5]">
                                Channel: {parsed.media.videoChannel ?? "YouTube Edukasi CPNS"} •
                                Klik untuk menonton di tab baru
                              </p>
                            </div>

                            <span className="inline-flex shrink-0 items-center gap-1 self-start rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1.5 text-[11px] font-semibold text-[#D6DDF0] group-hover:border-[#00D2FF]/40 group-hover:text-[#7DE2FF] sm:self-center">
                              Tonton
                              <ExternalLink className="h-3 w-3" />
                            </span>
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Full-Resolution Zoom Lightbox Modal */}
      {zoomImage && (
        <div
          onClick={() => setZoomImage(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-4xl rounded-2xl border border-white/[0.14] bg-[#0B0E17] p-4 shadow-2xl"
          >
            <div className="mb-3 flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#D4D4E2]">{zoomImage.alt}</span>
              <button
                type="button"
                onClick={() => setZoomImage(null)}
                className="rounded-lg border border-white/10 bg-white/5 p-1.5 text-white hover:bg-white/15"
                aria-label="Tutup tampilan perbesar"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={zoomImage.src}
              alt={zoomImage.alt}
              className="mx-auto max-h-[78vh] w-full rounded-xl object-contain"
            />
          </div>
        </div>
      )}
    </section>
  );
}
