"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Crown,
  Gauge,
  Loader2,
  Lock,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Target,
  Zap,
} from "lucide-react";
import { formatRupiah, siteConfig } from "@/lib/config";
import type {
  DiagnosticGradeResult,
  DiagnosticQuestionPublic,
} from "@/lib/learning/diagnostic-bank";
import type { OptionKey } from "@/lib/types/database";
import { RichExplanationCard } from "@/components/exam/rich-explanation-card";

interface DiagnosticWorkspaceProps {
  questions: DiagnosticQuestionPublic[];
  isPremium: boolean;
  userName: string;
}

const DURATION_SECONDS = 10 * 60; // 10 menit
const STORAGE_KEY = "tembusasn_diagnostic_result_v1";

export function DiagnosticWorkspace({
  questions,
  isPremium,
  userName,
}: DiagnosticWorkspaceProps) {
  const router = useRouter();
  const [stage, setStage] = useState<"intro" | "exam" | "result">("intro");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, OptionKey | null>>({});
  const [secondsLeft, setSecondsLeft] = useState(DURATION_SECONDS);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<DiagnosticGradeResult | null>(null);
  const [checkoutLoading, setCheckoutLoading] = useState<"yearly" | "lifetime" | null>(null);

  const handleSubmit = useCallback(async () => {
    if (submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/diagnostic/grade", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers }),
      });
      const data = (await res.json()) as DiagnosticGradeResult & { error?: string };
      if (!res.ok) {
        setError(data.error ?? "Gagal menilai hasil diagnostik.");
        setSubmitting(false);
        return;
      }
      setResult(data);
      setStage("result");
      try {
        window.localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({
            projectedTotal: data.projectedScores.total,
            weakestSubtest: data.weakestSubtest,
            passedPg: data.passedPgProjection,
            completedAt: new Date().toISOString(),
          })
        );
      } catch {
        // ignore storage errors
      }
    } catch {
      setError("Koneksi bermasalah saat menghitung hasil. Coba lagi.");
    } finally {
      setSubmitting(false);
    }
  }, [answers, submitting]);

  // Countdown timer saat stage === "exam"
  useEffect(() => {
    if (stage !== "exam") return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          void handleSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [stage, handleSubmit]);

  async function handleQuickUpgrade(planId: "yearly" | "lifetime") {
    setCheckoutLoading(planId);
    try {
      let storedRef: string | undefined;
      try {
        const raw = window.localStorage.getItem(siteConfig.referral.cookieName);
        if (raw && raw.trim().length >= 4) storedRef = raw.trim().toUpperCase();
      } catch {
        // ignore
      }
      const res = await fetch("/api/checkout/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planId, referralCode: storedRef }),
      });
      const data = (await res.json()) as { checkoutUrl?: string };
      if (res.ok && data.checkoutUrl) {
        router.push(data.checkoutUrl);
        return;
      }
      router.push("/pricing");
    } catch {
      router.push("/pricing");
    } finally {
      setCheckoutLoading(null);
    }
  }

  function startFresh() {
    setAnswers({});
    setCurrentIndex(0);
    setSecondsLeft(DURATION_SECONDS);
    setResult(null);
    setError(null);
    setStage("exam");
  }

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const secs = String(secondsLeft % 60).padStart(2, "0");
  const answeredCount = Object.values(answers).filter(Boolean).length;
  const currentQuestion = questions[currentIndex];

  // ======================= STAGE 1: INTRO =======================
  if (stage === "intro") {
    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="relative overflow-hidden rounded-3xl border border-[#00D2FF]/30 bg-gradient-to-b from-[#101826] via-[#121218] to-[#111115] p-6 sm:p-9">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-[#00D2FF]/15 blur-3xl"
          />

          <div className="relative">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#00D2FF]/40 bg-[#00D2FF]/15 px-3 py-1 text-xs font-bold text-[#7DE2FF]">
                <Gauge className="h-3.5 w-3.5" />
                Tes Diagnostik Kilat • 10 Menit
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/35 bg-emerald-500/12 px-2.5 py-1 text-[11px] font-semibold text-emerald-300">
                100% Gratis &amp; Selaras KepmenPANRB 674/2026
              </span>
            </div>

            <h1 className="mt-4 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Cek Estimasi Skor SKD-mu dalam{" "}
              <span className="bg-gradient-to-r from-[#00D2FF] to-[#A78BFA] bg-clip-text text-transparent">
                10 Menit Saja
              </span>
            </h1>

            <p className="mt-3 text-sm leading-relaxed text-[#A4A4B4]">
              Halo <strong className="text-white">{userName}</strong>! Belum sempat duduk 100 menit
              untuk 110 soal penuh? Kerjakan dulu{" "}
              <strong className="text-white">15 soal inti</strong> (5 TWK + 5 TIU terbaru termasuk{" "}
              <span className="text-[#7DE2FF]">Penalaran Induktif &amp; 3 Data P-Q-R</span> + 5 TKP
              Adaptasi TIK/AI) untuk langsung tahu estimasi skor SKD /550 dan subtes mana yang
              paling perlu diperbaiki.
            </p>

            <div className="mt-6 grid grid-cols-3 gap-3">
              {[
                { label: "TWK", value: "5 Soal", sub: "UUD, Pancasila, EYD V", color: "text-[#7DE2FF]" },
                { label: "TIU 674/2026", value: "5 Soal", sub: "Induktif, 3-Data, Deret", color: "text-[#C4B5FD]" },
                { label: "TKP Skala 1–5", value: "5 Soal", sub: "TIK/AI, Layanan, Anti-Rad", color: "text-emerald-300" },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl border border-white/[0.08] bg-[#0B0C11] p-3.5 text-center"
                >
                  <div className={`text-[11px] font-bold uppercase ${item.color}`}>{item.label}</div>
                  <div className="mt-1 font-mono text-lg font-extrabold text-white">{item.value}</div>
                  <div className="mt-0.5 text-[10px] text-[#848494]">{item.sub}</div>
                </div>
              ))}
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={startFresh}
                className="btn-glow inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#00D2FF] to-[#3B82F6] px-6 py-3.5 text-sm font-bold text-[#06090F] transition-all hover:brightness-110"
              >
                <Zap className="h-4 w-4" />
                Mulai Tes Diagnostik 10 Menit
                <ArrowRight className="h-4 w-4" />
              </button>
              <Link
                href="/dashboard/packages"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/[0.12] bg-white/[0.04] px-5 py-3.5 text-xs font-semibold text-[#D4D4E0] hover:bg-white/[0.08] hover:text-white"
              >
                Atau Langsung Tryout Penuh 110 Soal
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ======================= STAGE 2: EXAM =======================
  if (stage === "exam" && currentQuestion) {
    const selected = answers[currentQuestion.id] ?? null;
    const isLowTime = secondsLeft <= 120;

    return (
      <div className="mx-auto max-w-3xl space-y-5">
        {/* Sticky Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/[0.1] bg-[#121216] px-4 py-3 sm:px-5">
          <div className="flex items-center gap-2.5">
            <span className="rounded-lg border border-[#00D2FF]/35 bg-[#00D2FF]/12 px-2.5 py-1 font-mono text-xs font-bold text-[#7DE2FF]">
              {currentQuestion.subtest}
            </span>
            <div>
              <p className="text-xs font-semibold text-white">
                Soal {currentIndex + 1} / {questions.length}
              </p>
              <p className="text-[11px] text-[#8C8C9A]">{currentQuestion.topic}</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <span
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 font-mono text-xs font-bold ${
                isLowTime
                  ? "border-rose-500/45 bg-rose-500/15 text-rose-300"
                  : "border-white/[0.1] bg-[#0B0C11] text-white"
              }`}
            >
              <Clock className="h-3.5 w-3.5 text-[#00D2FF]" />
              {mins}:{secs}
            </span>
            <button
              type="button"
              disabled={submitting}
              onClick={() => void handleSubmit()}
              className="rounded-xl bg-emerald-500 px-3.5 py-1.5 text-xs font-bold text-[#05180E] transition-colors hover:bg-emerald-400 disabled:opacity-60"
            >
              {submitting ? "Menilai..." : `Selesai (${answeredCount}/${questions.length})`}
            </button>
          </div>
        </div>

        {/* 15-number compact pill strip */}
        <div className="flex flex-wrap gap-1.5">
          {questions.map((q, idx) => {
            const isActive = idx === currentIndex;
            const isAnswered = Boolean(answers[q.id]);
            return (
              <button
                key={q.id}
                type="button"
                onClick={() => setCurrentIndex(idx)}
                className={`h-8 w-8 rounded-lg font-mono text-xs font-bold transition-all ${
                  isActive
                    ? "border border-[#00D2FF] bg-[#00D2FF] text-[#06090F]"
                    : isAnswered
                      ? "border border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                      : "border border-white/[0.1] bg-[#121216] text-[#8C8C9A] hover:border-white/[0.25] hover:text-white"
                }`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>

        {error && (
          <div className="rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
            {error}
          </div>
        )}

        {/* Question Card */}
        <div className="rounded-2xl border border-white/[0.09] bg-[#121216] p-5 sm:p-7">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8C8C9A]">
              Nomor {currentQuestion.order} • {currentQuestion.topic}
            </span>
            {currentQuestion.badge674 && (
              <span className="rounded-full border border-purple-400/40 bg-purple-500/15 px-2 py-0.5 text-[10px] font-bold text-purple-200">
                ★ {currentQuestion.badge674}
              </span>
            )}
          </div>

          <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[#F0F0F5] sm:text-[15px]">
            {currentQuestion.question_text}
          </p>

          <div className="mt-5 space-y-2.5">
            {currentQuestion.options.map((opt) => {
              const isPicked = selected === opt.key;
              return (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() =>
                    setAnswers((prev) => ({
                      ...prev,
                      [currentQuestion.id]: opt.key,
                    }))
                  }
                  className={`flex w-full items-start gap-3 rounded-xl border px-4 py-3.5 text-left text-xs transition-all sm:text-sm ${
                    isPicked
                      ? "border-[#00D2FF] bg-[#00D2FF]/12 text-white shadow-[0_0_24px_-10px_rgba(0,210,255,0.6)]"
                      : "border-white/[0.08] bg-[#0B0C11] text-[#D4D4E0] hover:border-white/[0.2] hover:bg-white/[0.03]"
                  }`}
                >
                  <span
                    className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-bold ${
                      isPicked
                        ? "bg-[#00D2FF] text-[#06090F]"
                        : "border border-white/[0.12] bg-white/[0.04] text-[#9A9AA6]"
                    }`}
                  >
                    {opt.key}
                  </span>
                  <span className="leading-relaxed">{opt.text}</span>
                </button>
              );
            })}
          </div>

          {/* Navigation Controls */}
          <div className="mt-6 flex items-center justify-between border-t border-white/[0.08] pt-4">
            <button
              type="button"
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.1] bg-white/[0.04] px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/[0.08] disabled:opacity-40"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Sebelumnya
            </button>

            {currentIndex < questions.length - 1 ? (
              <button
                type="button"
                onClick={() => setCurrentIndex((i) => Math.min(questions.length - 1, i + 1))}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#00D2FF] to-[#3B82F6] px-5 py-2.5 text-xs font-bold text-[#06090F] hover:brightness-110"
              >
                Soal Berikutnya
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            ) : (
              <button
                type="button"
                disabled={submitting}
                onClick={() => void handleSubmit()}
                className="btn-glow inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-5 py-2.5 text-xs font-bold text-[#05180E] hover:bg-emerald-400 disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Menghitung Estimasi Skor...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Lihat Hasil &amp; Pembahasan
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ======================= STAGE 3: RESULT (AHA MOMENT ENGINE) =======================
  if (!result) return null;

  const isSafeZone =
    result.passedPgProjection && result.projectedScores.total >= siteConfig.safeZoneTargets.total;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Main Score Projection Hero */}
      <div className="relative overflow-hidden rounded-3xl border border-[#00D2FF]/30 bg-gradient-to-b from-[#111928] via-[#121218] to-[#111115] p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${
                isSafeZone
                  ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                  : result.passedPgProjection
                    ? "border-[#00D2FF]/40 bg-[#00D2FF]/15 text-[#7DE2FF]"
                    : "border-amber-500/40 bg-amber-500/15 text-amber-300"
              }`}
            >
              <Target className="h-3.5 w-3.5" />
              {isSafeZone
                ? "Proyeksi Zona Aman 3× Formasi (≥ 420)!"
                : result.passedPgProjection
                  ? `Proyeksi Lulus PG — Butuh +${result.gapToSafeZone} Poin ke Zona Aman 420`
                  : "Proyeksi Belum Tembus Passing Grade — Ayo Perbaiki Sekarang!"}
            </span>
            <h1 className="mt-3 text-2xl font-bold text-white sm:text-3xl">
              Estimasi Skor SKD-mu:{" "}
              <span className="font-mono text-[#00D2FF]">{result.projectedScores.total}</span>{" "}
              <span className="text-base font-normal text-[#8C8C9A]">/ 550</span>
            </h1>
            <p className="mt-2 text-xs leading-relaxed text-[#A4A4B4] sm:text-sm">
              Subtes yang paling perlu dikejar pertama kali adalah{" "}
              <strong className="text-white">{result.weakestSubtest}</strong>. Skor ini diproyeksikan
              dari 15 soal standar baru KepmenPANRB 674/2026 ke skala resmi 110 soal BKN.
            </p>
          </div>

          <button
            type="button"
            onClick={startFresh}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 self-start rounded-xl border border-white/[0.12] bg-white/[0.04] px-4 py-2.5 text-xs font-semibold text-[#D4D4E0] hover:bg-white/[0.08] hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Ulangi Tes Kilat
          </button>
        </div>

        {/* 3 Subtest Projected Bars */}
        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {[
            {
              sub: "TWK" as const,
              raw: result.rawScores.twk,
              proj: result.projectedScores.twk,
              pg: 65,
              max: 150,
              accent: "bg-[#00D2FF]",
            },
            {
              sub: "TIU" as const,
              raw: result.rawScores.tiu,
              proj: result.projectedScores.tiu,
              pg: 80,
              max: 175,
              accent: "bg-[#A78BFA]",
            },
            {
              sub: "TKP" as const,
              raw: result.rawScores.tkp,
              proj: result.projectedScores.tkp,
              pg: 166,
              max: 225,
              accent: "bg-emerald-400",
            },
          ].map((s) => {
            const ok = s.proj >= s.pg;
            const pct = Math.min(100, Math.round((s.proj / s.max) * 100));
            return (
              <div
                key={s.sub}
                className={`rounded-2xl border p-4 ${
                  s.sub === result.weakestSubtest
                    ? "border-amber-500/40 bg-amber-500/[0.06]"
                    : "border-white/[0.08] bg-[#0B0C11]"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white">{s.sub}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      ok
                        ? "bg-emerald-500/15 text-emerald-300"
                        : "bg-rose-500/15 text-rose-300"
                    }`}
                  >
                    {ok ? `Lulus PG (${s.pg})` : `Kurang ${s.pg - s.proj}`}
                  </span>
                </div>
                <div className="mt-2 flex items-baseline gap-1.5">
                  <span className="font-mono text-2xl font-extrabold text-white">{s.proj}</span>
                  <span className="text-[11px] text-[#787886]">
                    / {s.max} (skor mini {s.raw}/25)
                  </span>
                </div>
                <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-white/[0.08]">
                  <div className={`h-full rounded-full ${s.accent}`} style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>

        {/* Immediate Action Bar */}
        <div className="mt-6 flex flex-wrap gap-3 border-t border-white/[0.08] pt-5">
          <Link
            href={`/dashboard/drilling?subtest=${result.weakestSubtest}&count=10`}
            className="btn-glow inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#00D2FF] to-[#3B82F6] px-5 py-3 text-xs font-bold text-[#06090F] hover:brightness-110"
          >
            <Zap className="h-4 w-4" />
            Drilling 10 Soal {result.weakestSubtest} Sekarang (Gratis)
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <Link
            href="/tryout/tryout-skd-super-hots-2027-paket-01"
            className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/35 bg-emerald-500/12 px-5 py-3 text-xs font-bold text-emerald-200 hover:bg-emerald-500/20"
          >
            Lanjut Tryout Penuh HOTS #01 (Gratis + Pembahasan)
          </Link>
        </div>
      </div>

      {/* Review & 5-Layer Explanations */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-white">
              Bedah Jawaban &amp; Pembahasan 5 Lapis ({result.unlockedCount}/{result.totalQuestions}{" "}
              Terbuka)
            </h2>
            <p className="text-xs text-[#8C8C9A]">
              {isPremium
                ? "Seluruh 15 pembahasan soal diagnostik terbuka penuh untuk akun Premium."
                : "6 soal kunci (termasuk Penalaran Induktif, 3 Data P-Q-R & TKP AI 674/2026) terbuka gratis agar kamu merasakan langsung kualitas pembahasan kami."}
            </p>
          </div>
        </div>

        {result.review.map((item) => {
          const bestKey = item.answer_key
            ? ((["A", "B", "C", "D", "E"] as OptionKey[]).find(
                (k) => Number(item.answer_key?.[k]) === 5
              ) ?? "A")
            : "A";

          if (item.locked) {
            return (
              <div
                key={item.id}
                className="flex flex-col justify-between gap-3 rounded-2xl border border-amber-500/25 bg-[#121216] p-4 sm:flex-row sm:items-center sm:p-5"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-white/[0.06] px-2 py-0.5 font-mono text-[10px] font-bold text-[#9A9AA6]">
                      #{item.order} • {item.subtest}
                    </span>
                    <span className="text-xs font-semibold text-white">{item.topic}</span>
                    <span
                      className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-bold ${
                        item.earnedPoints === 5
                          ? "bg-emerald-500/15 text-emerald-300"
                          : "bg-rose-500/15 text-rose-300"
                      }`}
                    >
                      Skormu: +{item.earnedPoints}
                    </span>
                  </div>
                  <p className="mt-1.5 line-clamp-1 text-xs text-[#8C8C9A]">
                    {item.question_text}
                  </p>
                </div>
                <Link
                  href="/pricing"
                  className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-xl border border-amber-400/40 bg-amber-500/15 px-3.5 py-2 text-xs font-bold text-amber-200 hover:bg-amber-500/25 sm:self-center"
                >
                  <Lock className="h-3.5 w-3.5" />
                  Buka Pembahasan &amp; 33 Paket VIP
                </Link>
              </div>
            );
          }

          return (
            <div
              key={item.id}
              className="space-y-4 rounded-2xl border border-white/[0.09] bg-[#121216] p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md border border-[#00D2FF]/35 bg-[#00D2FF]/12 px-2 py-0.5 font-mono text-[11px] font-bold text-[#7DE2FF]">
                    #{item.order} • {item.subtest}
                  </span>
                  <span className="text-xs font-semibold text-white">{item.topic}</span>
                  {item.badge674 && (
                    <span className="rounded-full border border-purple-400/35 bg-purple-500/15 px-2 py-0.5 text-[10px] font-bold text-purple-200">
                      ★ {item.badge674}
                    </span>
                  )}
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 font-mono text-xs font-bold ${
                    item.earnedPoints === 5
                      ? "bg-emerald-500/15 text-emerald-300"
                      : "bg-amber-500/15 text-amber-300"
                  }`}
                >
                  Jawabanmu: {item.selectedKey ?? "Kosong"} (+{item.earnedPoints} poin)
                </span>
              </div>

              <p className="whitespace-pre-line text-sm leading-relaxed text-[#E4E4EE]">
                {item.question_text}
              </p>

              <div className="grid grid-cols-1 gap-2">
                {item.options.map((opt) => {
                  const pts = item.answer_key ? Number(item.answer_key[opt.key] ?? 0) : 0;
                  const isBest = opt.key === bestKey;
                  const isUserPick = opt.key === item.selectedKey;
                  return (
                    <div
                      key={opt.key}
                      className={`flex items-start justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-xs ${
                        isBest
                          ? "border-emerald-500/45 bg-emerald-500/10 text-emerald-100"
                          : isUserPick
                            ? "border-rose-500/40 bg-rose-500/10 text-rose-100"
                            : "border-white/[0.06] bg-[#0B0C11] text-[#A4A4B4]"
                      }`}
                    >
                      <span>
                        <strong className="mr-1.5 font-mono">{opt.key}.</strong>
                        {opt.text}
                      </span>
                      <span className="shrink-0 font-mono text-[11px] font-bold">
                        {item.subtest === "TKP" ? `${pts} pt` : isBest ? "✓ Benar" : ""}
                      </span>
                    </div>
                  );
                })}
              </div>

              {item.answer_key && item.explanation && (
                <RichExplanationCard
                  subtest={item.subtest}
                  orderNumber={item.order}
                  bestKey={bestKey}
                  answerKey={item.answer_key}
                  explanation={item.explanation}
                />
              )}
            </div>
          );
        })}
      </div>

      {/* Gentle High-Value Conversion Card for Free Users */}
      {!isPremium && (
        <div className="rounded-3xl border border-[#00D2FF]/35 bg-gradient-to-br from-[#101828] via-[#121219] to-[#171226] p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-xl">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-500/15 px-3 py-1 text-xs font-bold text-amber-200">
                <Crown className="h-3.5 w-3.5" />
                Siap Latihan 33 Paket Eksklusif VIP KepmenPANRB 674/2026?
              </span>
              <h3 className="mt-3 text-xl font-bold text-white">
                Buka Seluruh 63 Paket (6.930 Soal) + 930+ Diagram Visual
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#A4A4B4] sm:text-sm">
                Suka dengan kualitas soal &amp; pembahasan 5 lapis di atas? Aktifkan Akses Penuh
                sekarang — cukup{" "}
                <strong className="text-white">
                  {formatRupiah(siteConfig.plans.yearly.price)}/tahun
                </strong>{" "}
                (Rp 41/hari) atau{" "}
                <strong className="text-[#7DE2FF]">
                  {formatRupiah(siteConfig.plans.lifetime.price)} sekali bayar selamanya
                </strong>
                .
              </p>
              <div className="mt-3 flex flex-wrap gap-3 text-[11px] text-[#9A9AA6]">
                <span className="inline-flex items-center gap-1">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                  33 Paket Eksklusif VIP (Penalaran Induktif, 3-Data, Matriks 3×3)
                </span>
                <span className="inline-flex items-center gap-1">
                  <Sparkles className="h-3.5 w-3.5 text-[#00D2FF]" />
                  Bisa masukkan kode referral teman/kreator saat upgrade
                </span>
              </div>
            </div>

            <div className="flex shrink-0 flex-col gap-2.5 sm:flex-row lg:flex-col">
              <button
                type="button"
                disabled={checkoutLoading !== null}
                onClick={() => void handleQuickUpgrade("lifetime")}
                className="btn-glow inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#00D2FF] to-[#3B82F6] px-5 py-3 text-xs font-bold text-[#06090F] hover:brightness-110 disabled:opacity-60"
              >
                {checkoutLoading === "lifetime" ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Crown className="h-3.5 w-3.5" />
                )}
                Ambil Selamanya ({formatRupiah(siteConfig.plans.lifetime.price)})
              </button>
              <button
                type="button"
                disabled={checkoutLoading !== null}
                onClick={() => void handleQuickUpgrade("yearly")}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/[0.15] bg-white/[0.05] px-5 py-3 text-xs font-semibold text-white hover:bg-white/[0.1] disabled:opacity-60"
              >
                {checkoutLoading === "yearly" ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : null}
                Pilih 1 Tahun ({formatRupiah(siteConfig.plans.yearly.price)})
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
