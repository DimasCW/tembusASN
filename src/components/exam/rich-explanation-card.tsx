"use client";

import {
  AlertTriangle,
  ExternalLink,
  ImageIcon,
  Lightbulb,
  ListChecks,
  Maximize2,
  Play,
  PlayCircle,
  Rocket,
  Sparkles,
  Zap,
} from "lucide-react";
import { parseExplanation } from "@/lib/exam/explanation-parser";
import type { OptionKey, SubtestType } from "@/lib/types/database";

interface RichExplanationCardProps {
  subtest: SubtestType;
  orderNumber: number;
  bestKey: OptionKey;
  answerKey: Record<OptionKey, number>;
  explanation: string;
  onZoomImage?: (payload: { src: string; alt: string }) => void;
}

export function RichExplanationCard({
  subtest,
  orderNumber,
  bestKey,
  answerKey,
  explanation,
  onZoomImage,
}: RichExplanationCardProps) {
  const parsed = parseExplanation(explanation);

  return (
    <div className="overflow-hidden rounded-2xl border border-[#00D2FF]/22 bg-gradient-to-b from-[#0D131E] to-[#0A0D14]">
      {/* Panel Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] bg-[#00D2FF]/[0.05] px-4 py-3 sm:px-5">
        <div className="flex items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#00D2FF]/15 text-[#7DE2FF]">
            <Sparkles className="h-3.5 w-3.5" />
          </span>
          <span className="text-xs font-bold tracking-wide text-[#BAE6FD]">
            Pembahasan Rapi &amp; Cara Jawab Cepat
          </span>
        </div>

        {subtest === "TKP" ? (
          <div className="flex flex-wrap items-center gap-1 font-mono text-[10.5px]">
            {(["A", "B", "C", "D", "E"] as OptionKey[])
              .sort((a, b) => (answerKey[b] ?? 0) - (answerKey[a] ?? 0))
              .map((k) => {
                const p = answerKey[k] ?? 0;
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
          {/* 1. CARA JAWAB CEPAT & MUDAH DIINGAT (HIGH-CONTRAST SPOTLIGHT) */}
          {parsed.quickMethod && (
            <div className="relative overflow-hidden rounded-xl border border-amber-400/35 bg-gradient-to-r from-amber-500/[0.11] via-purple-500/[0.08] to-[#00D2FF]/[0.07] p-3.5 sm:p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-wider text-amber-300">
                  <Rocket className="h-3.5 w-3.5 shrink-0" />
                  Cara Jawab Cepat &amp; Mudah Diingat
                </div>
                <span className="rounded-full border border-amber-400/35 bg-amber-400/15 px-2 py-0.5 text-[10px] font-bold text-amber-200">
                  Jembatan Ingat
                </span>
              </div>
              <p className="mt-2 text-xs leading-relaxed font-medium text-[#FFF8E8] sm:text-[13.5px]">
                {parsed.quickMethod}
              </p>
            </div>
          )}

          {/* 2. KONSEP DASAR UNTUK PEMULA */}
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

          {/* 3. ILUSTRASI / DIAGRAM PEMBAHASAN (JIKA ADA) */}
          {parsed.media.imageUrl && (
            <div className="rounded-xl border border-emerald-500/25 bg-[#080C14] p-3 sm:p-4">
              <div className="mb-2.5 flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                  <ImageIcon className="h-3.5 w-3.5" />
                  Ilustrasi Visual Pembahasan
                </span>
                {onZoomImage && (
                  <button
                    type="button"
                    onClick={() =>
                      onZoomImage({
                        src: parsed.media.imageUrl!,
                        alt:
                          parsed.media.imageCaption ||
                          `Diagram Pembahasan Soal #${orderNumber}`,
                      })
                    }
                    className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-[10.5px] font-semibold text-[#C8D4E6] hover:bg-white/10 hover:text-white"
                  >
                    <Maximize2 className="h-3 w-3" />
                    Perbesar
                  </button>
                )}
              </div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={parsed.media.imageUrl}
                alt={parsed.media.imageCaption || `Ilustrasi Pembahasan Soal #${orderNumber}`}
                onClick={() =>
                  onZoomImage?.({
                    src: parsed.media.imageUrl!,
                    alt:
                      parsed.media.imageCaption || `Diagram Pembahasan Soal #${orderNumber}`,
                  })
                }
                className={`mx-auto max-h-64 w-full rounded-lg object-contain ${
                  onZoomImage ? "cursor-zoom-in" : ""
                }`}
              />
              {parsed.media.imageCaption && (
                <p className="mt-2 text-center text-[11px] text-[#8E9EB5]">
                  {parsed.media.imageCaption}
                </p>
              )}
            </div>
          )}

          {/* 4. LANGKAH PENYELESAIAN BERTAHAP */}
          {parsed.steps.length > 0 && (
            <div className="rounded-xl border border-white/[0.08] bg-white/[0.02] p-3.5 sm:p-4">
              <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                <ListChecks className="h-3.5 w-3.5 shrink-0" />
                {subtest === "TKP"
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

          {/* 5. WASPADA JEBAKAN / BEDAH OPSI LAIN */}
          {parsed.traps.length > 0 && (
            <div className="rounded-xl border border-amber-500/20 bg-amber-500/[0.04] p-3.5 sm:p-4">
              <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-amber-300">
                <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                {subtest === "TKP"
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

          {/* 6. PENGINGAT HARI H */}
          {parsed.tip && (
            <div className="flex items-start gap-2.5 rounded-xl border border-purple-500/25 bg-purple-500/[0.07] px-3.5 py-3 text-xs leading-relaxed text-[#E7DDFC] sm:text-[13px]">
              <Zap className="mt-0.5 h-4 w-4 shrink-0 text-purple-300" />
              <span>{parsed.tip}</span>
            </div>
          )}

          {/* 7. REFERENSI VIDEO YOUTUBE TERVERIFIKASI */}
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
                  Channel: {parsed.media.videoChannel ?? "YouTube Edukasi CPNS"} • Klik untuk
                  menonton di tab baru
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
  );
}
