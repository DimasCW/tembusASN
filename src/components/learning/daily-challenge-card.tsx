"use client";

import { useEffect, useState } from "react";
import {
  CheckCircle2,
  Download,
  Flame,
  Loader2,
  Maximize2,
  MessageCircle,
  Sparkles,
  X,
  XCircle,
} from "lucide-react";
import { RichExplanationCard } from "@/components/exam/rich-explanation-card";
import { recordDailyPracticeIncrement } from "@/lib/learning/notes-client";
import type { OptionKey, PublicQuestion } from "@/lib/types/database";

interface DailyChallengePayload {
  dateWib: string;
  challengeNumber: number;
  packageTitle: string;
  question: PublicQuestion;
}

interface DailyChallengeResult {
  questionId: string;
  selectedKey: OptionKey;
  earnedPoints: number;
  maxPoints: number;
  isPerfect: boolean;
  bestKey: OptionKey;
  answerKey: Record<OptionKey, number>;
  explanation: string;
  streakDays: number;
}

interface DailyChallengeCardProps {
  participantName: string;
}

const STORAGE_PREFIX = "tembusasn_daily_challenge_v1_";

function drawDailyChallengeStory(params: {
  participantName: string;
  dateWib: string;
  challengeNumber: number;
  subtest: string;
  topic: string;
  isPerfect: boolean;
  earnedPoints: number;
  maxPoints: number;
}): HTMLCanvasElement {
  const W = 1080;
  const H = 1920;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;

  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, "#090B12");
  bg.addColorStop(0.5, "#101426");
  bg.addColorStop(1, "#170F29");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  const glow = ctx.createRadialGradient(W / 2, 520, 40, W / 2, 520, 620);
  glow.addColorStop(
    0,
    params.isPerfect ? "rgba(52, 211, 153, 0.28)" : "rgba(0, 210, 255, 0.25)"
  );
  glow.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  ctx.textAlign = "center";
  ctx.fillStyle = "#7DE2FF";
  ctx.font = "800 30px ui-monospace, monospace";
  ctx.fillText(`TANTANGAN HOTS HARIAN #${params.challengeNumber} • ${params.dateWib}`, W / 2, 240);

  ctx.fillStyle = "#FFFFFF";
  ctx.font = "900 72px system-ui, -apple-system, sans-serif";
  ctx.fillText("TembusASN", W / 2, 340);

  // Main Badge Box
  ctx.fillStyle = "rgba(18, 20, 30, 0.92)";
  ctx.strokeStyle = params.isPerfect ? "rgba(52,211,153,0.55)" : "rgba(0,210,255,0.45)";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(100, 460, W - 200, 920, 44);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = params.isPerfect ? "#6EE7B7" : "#FCD34D";
  ctx.font = "800 40px system-ui, sans-serif";
  ctx.fillText(
    params.isPerfect ? "TAKLUKKAN SOAL HOTS HARI INI!" : "BERANI UJI LOGIKA HOTS HARI INI!",
    W / 2,
    585
  );

  ctx.fillStyle = "#FFFFFF";
  ctx.font = "900 180px ui-monospace, monospace";
  ctx.fillText(`+${params.earnedPoints}/${params.maxPoints}`, W / 2, 820);

  ctx.fillStyle = "#94A3B8";
  ctx.font = "700 32px system-ui, sans-serif";
  ctx.fillText(`${params.subtest} • ${params.topic.slice(0, 36)}`, W / 2, 920);

  ctx.fillStyle = "#E2E8F0";
  ctx.font = "700 42px system-ui, sans-serif";
  ctx.fillText(params.participantName.slice(0, 26), W / 2, 1080);

  ctx.fillStyle = "#CBD5E1";
  ctx.font = "600 30px system-ui, sans-serif";
  ctx.fillText('"1 soal HOTS tiap hari = 365 langkah lebih dekat ke NIP."', W / 2, 1230);

  ctx.fillStyle = "#7DE2FF";
  ctx.font = "800 46px ui-monospace, monospace";
  ctx.fillText("tembusasn.my.id", W / 2, 1620);

  ctx.fillStyle = "#94A3B8";
  ctx.font = "600 26px system-ui, sans-serif";
  ctx.fillText("Gratis Simulasi CAT SKD + Pembahasan Cara Jawab Cepat", W / 2, 1680);

  return canvas;
}

export function DailyChallengeCard({ participantName }: DailyChallengeCardProps) {
  const [payload, setPayload] = useState<DailyChallengePayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedKey, setSelectedKey] = useState<OptionKey | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<DailyChallengeResult | null>(null);
  const [expanded, setExpanded] = useState(false);
  const [zoomImg, setZoomImg] = useState<{ src: string; alt: string } | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/learning/daily-challenge")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: DailyChallengePayload | null) => {
        if (!active || !data) return;
        setPayload(data);
        try {
          const cached = window.localStorage.getItem(`${STORAGE_PREFIX}${data.dateWib}`);
          if (cached) {
            const parsed = JSON.parse(cached) as DailyChallengeResult;
            if (parsed.questionId === data.question.id) {
              setSelectedKey(parsed.selectedKey);
              setResult(parsed);
            }
          }
        } catch {
          // ignore
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleSubmit() {
    if (!payload || !selectedKey || submitting || result) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/learning/daily-challenge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          questionId: payload.question.id,
          selectedKey,
        }),
      });
      if (!res.ok) return;
      const data = (await res.json()) as DailyChallengeResult;
      setResult(data);
      setExpanded(true);
      recordDailyPracticeIncrement(1);
      window.dispatchEvent(new Event("tembusasn-daily-progress-updated"));
      try {
        window.localStorage.setItem(
          `${STORAGE_PREFIX}${payload.dateWib}`,
          JSON.stringify(data)
        );
      } catch {
        // ignore
      }
    } finally {
      setSubmitting(false);
    }
  }

  function handleDownloadStory() {
    if (!payload || !result) return;
    const canvas = drawDailyChallengeStory({
      participantName,
      dateWib: payload.dateWib,
      challengeNumber: payload.challengeNumber,
      subtest: payload.question.subtest,
      topic: payload.question.topic,
      isPerfect: result.isPerfect,
      earnedPoints: result.earnedPoints,
      maxPoints: result.maxPoints,
    });
    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = `tantangan-hots-${payload.dateWib}.png`;
    a.click();
  }

  if (loading) {
    return (
      <section className="rounded-2xl border border-white/[0.08] bg-[#121216] p-5">
        <div className="flex items-center gap-2 text-xs text-[#8C8C9A]">
          <Loader2 className="h-4 w-4 animate-spin text-[#00D2FF]" />
          Memuat Tantangan 1 Soal HOTS Hari Ini...
        </div>
      </section>
    );
  }

  if (!payload) return null;

  const q = payload.question;
  const hasOptionImages = q.options.some((o) => Boolean(o.image_url));
  const waShareUrl = result
    ? `https://wa.me/?text=${encodeURIComponent(
        `Baru saja menaklukkan Tantangan HOTS Harian #${payload.challengeNumber} (${q.subtest} - ${q.topic}) di TembusASN! Skor +${result.earnedPoints}/${result.maxPoints}. Yuk uji logika CPNS gratis di https://tembusasn.my.id`
      )}`
    : "#";

  return (
    <section className="relative overflow-hidden rounded-2xl border border-[#00D2FF]/30 bg-gradient-to-b from-[#111827]/90 to-[#121216] p-5 sm:p-6">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 right-0 h-44 w-72 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(0,210,255,0.18),rgba(139,92,246,0.12)_55%,transparent_80%)] blur-3xl"
      />

      <div className="relative flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/35 bg-amber-500/15 px-3 py-1 text-[11px] font-bold text-amber-200">
            <Flame className="h-3.5 w-3.5 text-amber-400" />
            Tantangan 1 Soal HOTS Hari Ini #{payload.challengeNumber}
          </span>
          <span className="rounded-lg bg-[#00D2FF]/15 px-2 py-0.5 font-mono text-[11px] font-bold text-[#7DE2FF]">
            {q.subtest}
          </span>
          <span className="text-xs text-[#9A9AA8]">{q.topic}</span>
        </div>

        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-bold text-emerald-300">
          <Sparkles className="h-3 w-3" />
          Gratis + Pembahasan Lengkap
        </span>
      </div>

      {/* Question Prompt */}
      <div className="relative mt-4">
        {q.image_url && (
          <div className="relative mb-4 rounded-xl border border-white/[0.09] bg-[#090C14] p-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={q.image_url}
              alt="Ilustrasi Tantangan HOTS Hari Ini"
              onClick={() =>
                setZoomImg({ src: q.image_url!, alt: `Tantangan HOTS #${payload.challengeNumber}` })
              }
              className="mx-auto max-h-56 w-full cursor-zoom-in rounded-lg object-contain"
            />
            <button
              type="button"
              onClick={() =>
                setZoomImg({ src: q.image_url!, alt: `Tantangan HOTS #${payload.challengeNumber}` })
              }
              className="absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-lg bg-black/70 px-2 py-1 text-[10px] font-semibold text-white"
            >
              <Maximize2 className="h-3 w-3" />
              Perbesar
            </button>
          </div>
        )}

        <p className="whitespace-pre-line text-sm leading-relaxed font-medium text-[#F2F2F8]">
          {q.question_text}
        </p>

        {/* Options */}
        {hasOptionImages ? (
          <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-5">
            {q.options.map((opt) => {
              const isSelected = selectedKey === opt.key;
              const isBest = result ? result.bestKey === opt.key : false;
              const isWrong = Boolean(result && isSelected && !result.isPerfect);
              return (
                <button
                  key={opt.key}
                  type="button"
                  disabled={Boolean(result)}
                  onClick={() => setSelectedKey(opt.key)}
                  className={`flex flex-col rounded-xl border p-2 text-left transition-all ${
                    isBest
                      ? "border-emerald-500 bg-emerald-500/15"
                      : isWrong
                        ? "border-rose-500 bg-rose-500/15"
                        : isSelected
                          ? "border-[#00D2FF] bg-[#00D2FF]/15"
                          : "border-white/[0.09] bg-[#0B0D14] hover:border-white/[0.22]"
                  }`}
                >
                  <span className="mb-1.5 font-mono text-xs font-bold text-white">{opt.key}</span>
                  {opt.image_url && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={opt.image_url}
                      alt={`Opsi ${opt.key}`}
                      className="aspect-square w-full rounded bg-[#090C14] object-contain"
                    />
                  )}
                </button>
              );
            })}
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {q.options.map((opt) => {
              const isSelected = selectedKey === opt.key;
              const isBest = result ? result.bestKey === opt.key : false;
              const isWrong = Boolean(result && isSelected && !result.isPerfect);
              return (
                <button
                  key={opt.key}
                  type="button"
                  disabled={Boolean(result)}
                  onClick={() => setSelectedKey(opt.key)}
                  className={`flex items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-left text-xs leading-relaxed transition-all ${
                    isBest
                      ? "border-emerald-500/60 bg-emerald-500/12 text-white"
                      : isWrong
                        ? "border-rose-500/60 bg-rose-500/12 text-rose-100"
                        : isSelected
                          ? "border-[#00D2FF]/65 bg-[#00D2FF]/12 text-white"
                          : "border-white/[0.08] bg-[#0B0D14] text-[#C8C8D4] hover:border-white/[0.2]"
                  }`}
                >
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border border-current/25 font-mono text-[11px] font-bold">
                    {opt.key}
                  </span>
                  <span className="flex-1">{opt.text}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Action / Result Footer */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.07] pt-4">
          {!result ? (
            <>
              <span className="text-[11px] text-[#8E8E9E]">
                Jawab 1 soal ini untuk menyalakan Streak Belajarmu hari ini!
              </span>
              <button
                type="button"
                disabled={!selectedKey || submitting}
                onClick={() => void handleSubmit()}
                className="btn-glow inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#00D2FF] to-[#3B82F6] px-4 py-2 text-xs font-bold text-[#06090F] disabled:opacity-45"
              >
                {submitting ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <CheckCircle2 className="h-3.5 w-3.5" />
                )}
                Kunci Jawaban &amp; Lihat Cara Cepat
              </button>
            </>
          ) : (
            <div className="flex w-full flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <div
                  className={`inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-semibold ${
                    result.isPerfect
                      ? "border-emerald-500/40 bg-emerald-500/12 text-emerald-300"
                      : "border-amber-500/40 bg-amber-500/12 text-amber-200"
                  }`}
                >
                  {result.isPerfect ? (
                    <CheckCircle2 className="h-4 w-4" />
                  ) : (
                    <XCircle className="h-4 w-4" />
                  )}
                  {result.isPerfect
                    ? `Tepat! +${result.earnedPoints}/${result.maxPoints} poin — Streak hari ini menyala!`
                    : `Skor +${result.earnedPoints}/${result.maxPoints} (Kunci: ${result.bestKey}) — Pelajari cara cepatnya di bawah!`}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleDownloadStory}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#00D2FF]/40 bg-[#00D2FF]/12 px-3 py-1.5 text-[11px] font-bold text-[#7DE2FF] hover:bg-[#00D2FF]/20"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Story 9:16
                  </button>
                  <a
                    href={waShareUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/35 bg-emerald-500/12 px-3 py-1.5 text-[11px] font-semibold text-emerald-300 hover:bg-emerald-500/20"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    Share WA
                  </a>
                  <button
                    type="button"
                    onClick={() => setExpanded((v) => !v)}
                    className="rounded-lg border border-white/[0.12] bg-white/[0.04] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-white/[0.08]"
                  >
                    {expanded ? "Sembunyikan Pembahasan" : "Lihat Pembahasan"}
                  </button>
                </div>
              </div>

              {expanded && (
                <RichExplanationCard
                  subtest={q.subtest}
                  orderNumber={q.order_number}
                  bestKey={result.bestKey}
                  answerKey={result.answerKey}
                  explanation={result.explanation}
                  onZoomImage={setZoomImg}
                />
              )}
            </div>
          )}
        </div>
      </div>

      {zoomImg && (
        <div
          onClick={() => setZoomImg(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-3xl rounded-2xl border border-white/[0.14] bg-[#0B0E17] p-4"
          >
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-semibold text-white">{zoomImg.alt}</span>
              <button
                type="button"
                onClick={() => setZoomImg(null)}
                className="rounded-lg bg-white/10 p-1 text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={zoomImg.src}
              alt={zoomImg.alt}
              className="mx-auto max-h-[76vh] w-full rounded-xl object-contain"
            />
          </div>
        </div>
      )}
    </section>
  );
}
