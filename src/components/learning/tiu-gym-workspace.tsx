"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Calculator,
  CheckCircle2,
  Clock,
  Flame,
  Lock,
  PenTool,
  Play,
  RotateCcw,
  Sparkles,
  Trophy,
  XCircle,
  Zap,
} from "lucide-react";
import { ScratchpadModal } from "@/components/exam/scratchpad-modal";
import { FocusAudioToggle } from "@/components/learning/focus-audio-toggle";
import { formatRupiah, siteConfig } from "@/lib/config";
import { getTodayWibKey, recordDailyPracticeIncrement } from "@/lib/learning/notes-client";
import {
  generateTiuQuestion,
  type GeneratedTiuQuestion,
  type TiuGymCategory,
} from "@/lib/learning/tiu-generator";
import type { OptionKey } from "@/lib/types/database";

const CATEGORIES: Array<{ id: TiuGymCategory; label: string }> = [
  { id: "ALL", label: "Semua Acak" },
  { id: "pecahan", label: "Pecahan & %" },
  { id: "deret", label: "Deret Angka" },
  { id: "perbandingan", label: "Perbandingan" },
  { id: "kecepatan", label: "Kecepatan" },
  { id: "aljabar", label: "Aljabar Kilat" },
];

const FREE_DAILY_GYM_LIMIT = 10;
const FREE_DAILY_WARMUP_LIMIT = 1;
const GYM_QUOTA_KEY = "tembusasn_tiu_gym_quota_v1";

interface GymDailyQuota {
  dateWib: string;
  gymUsed: number;
  warmupUsed: number;
}

function loadGymQuota(): GymDailyQuota {
  const today = getTodayWibKey();
  const empty: GymDailyQuota = { dateWib: today, gymUsed: 0, warmupUsed: 0 };
  if (typeof window === "undefined") return empty;
  try {
    const raw = window.localStorage.getItem(GYM_QUOTA_KEY);
    if (!raw) return empty;
    const parsed = JSON.parse(raw) as GymDailyQuota;
    return parsed.dateWib === today ? parsed : empty;
  } catch {
    return empty;
  }
}

function saveGymQuota(next: GymDailyQuota) {
  try {
    window.localStorage.setItem(GYM_QUOTA_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
}

interface TiuGymWorkspaceProps {
  isPremium: boolean;
}

export function TiuGymWorkspace({ isPremium }: TiuGymWorkspaceProps) {
  const [mode, setMode] = useState<"infinite" | "warmup60">("infinite");
  const [quota, setQuota] = useState<GymDailyQuota>(() => loadGymQuota());
  const [category, setCategory] = useState<TiuGymCategory>("ALL");
  const [question, setQuestion] = useState<GeneratedTiuQuestion>(() =>
    generateTiuQuestion("ALL")
  );
  const [picked, setPicked] = useState<OptionKey | null>(null);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [solvedCount, setSolvedCount] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [scratchpadOpen, setScratchpadOpen] = useState(false);

  // Warm-Up 60 Detik Blitz state
  const [blitzState, setBlitzState] = useState<"idle" | "running" | "done">("idle");
  const [blitzLeft, setBlitzLeft] = useState(60);
  const [blitzCorrect, setBlitzCorrect] = useState(0);
  const [blitzTotal, setBlitzTotal] = useState(0);
  const [blitzFeedback, setBlitzFeedback] = useState<"ok" | "wrong" | null>(null);
  const blitzTimerRef = useRef<number | null>(null);

  // Per-question stopwatch for Infinite mode
  useEffect(() => {
    if (mode !== "infinite" || picked !== null) return;
    const id = window.setInterval(() => {
      setElapsedSec((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [mode, picked, question.id]);

  // 60-second Warm-Up countdown
  useEffect(() => {
    if (mode !== "warmup60" || blitzState !== "running") return;
    blitzTimerRef.current = window.setInterval(() => {
      setBlitzLeft((prev) => {
        if (prev <= 1) {
          if (blitzTimerRef.current) window.clearInterval(blitzTimerRef.current);
          setBlitzState("done");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => {
      if (blitzTimerRef.current) window.clearInterval(blitzTimerRef.current);
    };
  }, [mode, blitzState]);

  const loadNextInfinite = useCallback(
    (nextCat: TiuGymCategory = category) => {
      setQuestion(generateTiuQuestion(nextCat));
      setPicked(null);
      setElapsedSec(0);
    },
    [category]
  );

  const gymQuotaReached = !isPremium && quota.gymUsed >= FREE_DAILY_GYM_LIMIT;
  const warmupQuotaReached = !isPremium && quota.warmupUsed >= FREE_DAILY_WARMUP_LIMIT;

  function handleSelectInfinite(key: OptionKey) {
    if (picked !== null || gymQuotaReached) return;
    setPicked(key);
    setSolvedCount((c) => c + 1);
    if (!isPremium) {
      const nextQ: GymDailyQuota = {
        dateWib: getTodayWibKey(),
        gymUsed: quota.gymUsed + 1,
        warmupUsed: quota.warmupUsed,
      };
      setQuota(nextQ);
      saveGymQuota(nextQ);
    }
    recordDailyPracticeIncrement(1);
    window.dispatchEvent(new Event("tembusasn-daily-progress-updated"));
    if (key === question.correctKey) {
      setCorrectCount((c) => c + 1);
      setStreak((s) => {
        const next = s + 1;
        setBestStreak((b) => Math.max(b, next));
        return next;
      });
    } else {
      setStreak(0);
    }
  }

  function startWarmup60() {
    if (warmupQuotaReached) return;
    if (!isPremium) {
      const nextQ: GymDailyQuota = {
        dateWib: getTodayWibKey(),
        gymUsed: quota.gymUsed,
        warmupUsed: quota.warmupUsed + 1,
      };
      setQuota(nextQ);
      saveGymQuota(nextQ);
    }
    setBlitzLeft(60);
    setBlitzCorrect(0);
    setBlitzTotal(0);
    setBlitzFeedback(null);
    setQuestion(generateTiuQuestion("ALL"));
    setBlitzState("running");
  }

  function handleSelectBlitz(key: OptionKey) {
    if (blitzState !== "running") return;
    const isOk = key === question.correctKey;
    setBlitzTotal((t) => t + 1);
    if (isOk) setBlitzCorrect((c) => c + 1);
    setBlitzFeedback(isOk ? "ok" : "wrong");
    recordDailyPracticeIncrement(1);
    window.dispatchEvent(new Event("tembusasn-daily-progress-updated"));
    setQuestion(generateTiuQuestion("ALL"));
  }

  // Keyboard shortcuts for Infinite mode
  useEffect(() => {
    if (mode !== "infinite" || scratchpadOpen) return;
    const onKey = (e: KeyboardEvent) => {
      const upper = e.key.toUpperCase();
      if (["A", "B", "C", "D", "E"].includes(upper) && picked === null) {
        handleSelectInfinite(upper as OptionKey);
      } else if (e.key === "Enter" && picked !== null) {
        loadNextInfinite();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const paceTone =
    elapsedSec <= 20
      ? "border-emerald-500/40 bg-emerald-500/12 text-emerald-300"
      : elapsedSec <= 35
        ? "border-amber-500/40 bg-amber-500/12 text-amber-300"
        : "border-rose-500/40 bg-rose-500/12 text-rose-300";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#00D2FF]">
            <Calculator className="h-3.5 w-3.5" />
            Latihan Refleks TIU • Angka Baru Tanpa Batas
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Gym Hitung Cepat &amp; Warm-Up 60 Detik
          </h1>
          <p className="mt-1 text-sm text-[#9A9AA6]">
            Setiap soal dibuat otomatis dengan angka baru supaya kamu melatih refleks hitung cepat
            (target &lt; 20 detik), bukan hafalan jawaban.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <FocusAudioToggle compact />
          <div className="inline-flex rounded-xl border border-white/[0.1] bg-[#121215] p-1 text-xs">
            <button
              type="button"
              onClick={() => setMode("infinite")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-semibold transition-colors ${
                mode === "infinite"
                  ? "bg-[#00D2FF] text-[#06090F]"
                  : "text-[#9A9AA6] hover:text-white"
              }`}
            >
              <Calculator className="h-3.5 w-3.5" />
              Gym Tanpa Batas
            </button>
            <button
              type="button"
              onClick={() => setMode("warmup60")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-semibold transition-colors ${
                mode === "warmup60"
                  ? "bg-amber-400 text-[#181003]"
                  : "text-[#9A9AA6] hover:text-white"
              }`}
            >
              <Zap className="h-3.5 w-3.5" />
              Warm-Up 60 Detik
            </button>
          </div>
        </div>
      </div>

      {/* ================================================================= */}
      {/* MODE 1: INFINITE TIU NUMERIK & DERET GYM                          */}
      {/* ================================================================= */}
      {mode === "infinite" ? (
        <div className="space-y-5">
          {/* Category pills + Stats */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/[0.08] bg-[#121215] p-4">
            <div className="flex flex-wrap gap-1.5">
              {CATEGORIES.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    setCategory(c.id);
                    loadNextInfinite(c.id);
                  }}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    category === c.id
                      ? "border-[#00D2FF]/50 bg-[#00D2FF]/15 text-[#7DE2FF]"
                      : "border-white/[0.08] bg-[#0B0B0E] text-[#9A9AA6] hover:text-white"
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1 rounded-lg border border-amber-400/35 bg-amber-500/12 px-2.5 py-1 font-mono font-bold text-amber-200">
                <Flame className="h-3.5 w-3.5 text-amber-400" />
                Streak {streak} (Best {bestStreak})
              </span>
              <span className="rounded-lg border border-white/[0.09] bg-[#0B0B0E] px-2.5 py-1 font-mono text-[#D4D4E0]">
                Benar {correctCount}/{solvedCount}
              </span>
              {!isPremium && (
                <span className="rounded-lg border border-amber-400/35 bg-amber-500/12 px-2.5 py-1 font-mono text-[11px] font-bold text-amber-200">
                  Kuota Gratis: {Math.max(0, FREE_DAILY_GYM_LIMIT - quota.gymUsed)}/{FREE_DAILY_GYM_LIMIT} hari ini
                </span>
              )}
            </div>
          </div>

          {/* Question Card OR Free Quota Paywall */}
          {gymQuotaReached && picked === null ? (
            <div className="rounded-3xl border border-[#00D2FF]/35 bg-[#121216] p-7 text-center sm:p-10">
              <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-[#00D2FF]/40 bg-[#00D2FF]/15 text-[#7DE2FF]">
                <Lock className="h-5 w-5" />
              </div>
              <h2 className="mt-4 text-xl font-bold text-white">
                Kuota Gratis 10 Soal Gym TIU Hari Ini Sudah Terpakai!
              </h2>
              <p className="mx-auto mt-2 max-w-lg text-xs leading-relaxed text-[#9A9AA8] sm:text-sm">
                Aktifkan Akses Penuh mulai{" "}
                <strong className="text-white">{formatRupiah(siteConfig.plans.yearly.price)}/tahun</strong>{" "}
                untuk latihan hitung cepat &amp; deret <strong>TANPA BATAS</strong> setiap hari,
                plus buka 6.930 soal &amp; pembahasan (63 paket termasuk 33 Eksklusif VIP), 18 Peta Kisi-Kisi BKN, 48 Flashcard &amp; Roadmap 30
                Hari!
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Link
                  href="/pricing"
                  className="btn-glow inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#00D2FF] to-[#3B82F6] px-6 py-3 text-xs font-bold text-[#06090F]"
                >
                  Buka Gym TIU Tanpa Batas
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          ) : (
          <div className="rounded-2xl border border-white/[0.09] bg-[#121216] p-5 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] pb-4">
              <span className="rounded-lg bg-purple-500/15 px-2.5 py-1 text-xs font-bold text-purple-200">
                {question.categoryLabel}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setScratchpadOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.1] bg-white/[0.04] px-2.5 py-1.5 text-xs font-medium text-[#D4D4E2] hover:border-[#00D2FF]/50 hover:text-[#7DE2FF]"
                >
                  <PenTool className="h-3.5 w-3.5 text-[#00D2FF]" />
                  Buram
                </button>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-mono text-xs font-bold ${paceTone}`}
                >
                  <Clock className="h-3.5 w-3.5" />
                  {elapsedSec} dtk {elapsedSec <= 20 ? "⚡" : ""}
                </span>
              </div>
            </div>

            <p className="mt-6 text-base leading-relaxed font-bold text-white sm:text-xl">
              {question.prompt}
            </p>

            <div className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {question.options.map((opt) => {
                const isBest = picked !== null && opt.key === question.correctKey;
                const isWrong = picked === opt.key && opt.key !== question.correctKey;
                let cls =
                  "border-white/[0.09] bg-[#0B0D14] text-[#D8D8E4] hover:border-[#00D2FF]/50 hover:text-white";
                if (isBest) {
                  cls = "border-emerald-500 bg-emerald-500/15 text-white ring-1 ring-emerald-500/40";
                } else if (isWrong) {
                  cls = "border-rose-500 bg-rose-500/15 text-rose-100";
                }
                return (
                  <button
                    key={opt.key}
                    type="button"
                    disabled={picked !== null}
                    onClick={() => handleSelectInfinite(opt.key)}
                    className={`flex items-center gap-3 rounded-xl border px-4 py-3.5 text-left text-sm font-semibold transition-all ${cls}`}
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-current/25 font-mono text-xs font-bold">
                      {opt.key}
                    </span>
                    <span className="font-mono text-sm">{opt.text}</span>
                  </button>
                );
              })}
            </div>

            {picked !== null && (
              <div className="mt-6 space-y-4">
                <div
                  className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border px-4 py-3 text-xs font-semibold sm:text-sm ${
                    picked === question.correctKey
                      ? "border-emerald-500/40 bg-emerald-500/12 text-emerald-300"
                      : "border-rose-500/40 bg-rose-500/12 text-rose-200"
                  }`}
                >
                  <span className="inline-flex items-center gap-2">
                    {picked === question.correctKey ? (
                      <CheckCircle2 className="h-4 w-4" />
                    ) : (
                      <XCircle className="h-4 w-4" />
                    )}
                    {picked === question.correctKey
                      ? `Tepat dalam ${elapsedSec} detik! ${elapsedSec <= 20 ? "Refleks super cepat!" : "Yuk percepat di bawah 20 detik!"}`
                      : `Belum tepat — jawaban benar adalah ${question.correctKey}.`}
                  </span>

                  <button
                    type="button"
                    onClick={() => loadNextInfinite()}
                    className="btn-glow inline-flex items-center gap-1.5 rounded-lg bg-[#00D2FF] px-4 py-1.5 text-xs font-bold text-[#06090F]"
                  >
                    Soal Acak Berikutnya (Enter)
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="rounded-xl border border-amber-400/35 bg-amber-500/[0.08] p-4 text-xs sm:text-sm">
                  <div className="flex items-center gap-1.5 font-bold text-amber-200">
                    <Sparkles className="h-4 w-4 text-amber-300" />
                    Trik Hitung Cepat 3 Detik
                  </div>
                  <p className="mt-1.5 leading-relaxed text-amber-50/95">{question.trick}</p>
                </div>
              </div>
            )}
          </div>
          )}
        </div>
      ) : (
        /* ================================================================= */
        /* MODE 2: PEMANASAN OTAK 60 DETIK (BRAIN WARM-UP BLITZ)             */
        /* ================================================================= */
        <div className="rounded-3xl border border-amber-400/30 bg-gradient-to-b from-[#1A1610] to-[#121216] p-6 sm:p-8">
          {blitzState === "idle" && (
            <div className="mx-auto max-w-xl text-center">
              <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl border border-amber-400/40 bg-amber-500/15 text-amber-300">
                <Zap className="h-7 w-7" />
              </div>
              <h2 className="mt-4 text-2xl font-bold text-white">
                Pemanasan Otak 60 Detik (Brain Warm-Up)
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-[#C4C4D2] sm:text-sm">
                Jawab sebanyak mungkin soal hitung cepat &amp; deret dalam 60 detik sebelum kamu
                mulai Tryout CAT — ampuh menghilangkan rasa kaget dan lambat di 15 menit pertama
                ujian!
              </p>
              {warmupQuotaReached ? (
                <div className="mt-6 space-y-3">
                  <p className="text-xs font-semibold text-amber-200">
                    Kuota gratis 1× Warm-Up 60 Detik hari ini sudah terpakai.
                  </p>
                  <Link
                    href="/pricing"
                    className="btn-glow inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#00D2FF] to-[#3B82F6] px-6 py-3 text-xs font-bold text-[#06090F]"
                  >
                    <Lock className="h-3.5 w-3.5" />
                    Aktifkan Akses Penuh untuk Warm-Up Tanpa Batas
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={startWarmup60}
                  className="btn-glow mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-[#00D2FF] px-6 py-3 text-sm font-bold text-[#06090F]"
                >
                  <Play className="h-4 w-4" />
                  Mulai Pemanasan 60 Detik!
                </button>
              )}
            </div>
          )}

          {blitzState === "running" && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="rounded-xl border border-amber-400/45 bg-amber-500/15 px-3.5 py-2 font-mono text-lg font-extrabold text-amber-200">
                  ⏱ 00:{String(blitzLeft).padStart(2, "0")}
                </span>
                <div className="flex items-center gap-2 text-xs font-bold">
                  {blitzFeedback && (
                    <span
                      className={`rounded-lg px-2.5 py-1 ${
                        blitzFeedback === "ok"
                          ? "bg-emerald-500/20 text-emerald-300"
                          : "bg-rose-500/20 text-rose-300"
                      }`}
                    >
                      {blitzFeedback === "ok" ? "Benar! +1" : "Salah!"}
                    </span>
                  )}
                  <span className="rounded-xl border border-emerald-500/35 bg-emerald-500/12 px-3 py-1.5 font-mono text-emerald-300">
                    Skor: {blitzCorrect} / {blitzTotal}
                  </span>
                </div>
              </div>

              <div className="rounded-2xl border border-white/[0.1] bg-[#0B0D14] p-5">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#7DE2FF]">
                  {question.categoryLabel}
                </span>
                <p className="mt-2 text-lg font-bold text-white sm:text-xl">{question.prompt}</p>
                <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {question.options.map((opt) => (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => handleSelectBlitz(opt.key)}
                      className="flex items-center gap-3 rounded-xl border border-white/[0.1] bg-[#131622] px-4 py-3 text-left text-sm font-semibold text-white transition-all hover:border-[#00D2FF] hover:bg-[#00D2FF]/15"
                    >
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded bg-white/10 font-mono text-xs font-bold">
                        {opt.key}
                      </span>
                      <span className="font-mono">{opt.text}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {blitzState === "done" && (
            <div className="mx-auto max-w-xl text-center">
              <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl border border-emerald-500/40 bg-emerald-500/15 text-emerald-300">
                <Trophy className="h-7 w-7" />
              </div>
              <h2 className="mt-4 text-2xl font-bold text-white">
                Pemanasan Selesai — Otak Sudah Panas!
              </h2>
              <div className="mt-5 grid grid-cols-3 gap-3">
                <div className="rounded-2xl border border-white/[0.08] bg-[#0B0D14] p-3.5">
                  <div className="text-[11px] text-[#8C8C9A]">Benar</div>
                  <div className="mt-1 font-mono text-2xl font-extrabold text-emerald-300">
                    {blitzCorrect}
                  </div>
                </div>
                <div className="rounded-2xl border border-white/[0.08] bg-[#0B0D14] p-3.5">
                  <div className="text-[11px] text-[#8C8C9A]">Akurasi</div>
                  <div className="mt-1 font-mono text-2xl font-extrabold text-[#7DE2FF]">
                    {blitzTotal > 0 ? Math.round((blitzCorrect / blitzTotal) * 100) : 0}%
                  </div>
                </div>
                <div className="rounded-2xl border border-white/[0.08] bg-[#0B0D14] p-3.5">
                  <div className="text-[11px] text-[#8C8C9A]">Tempo</div>
                  <div className="mt-1 font-mono text-2xl font-extrabold text-amber-300">
                    {blitzTotal > 0 ? `${Math.round(60 / blitzTotal)} dtk` : "—"}
                  </div>
                </div>
              </div>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                {warmupQuotaReached ? (
                  <Link
                    href="/pricing"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400/40 bg-amber-500/15 px-4 py-2.5 text-xs font-bold text-amber-200 hover:bg-amber-500/25"
                  >
                    <Lock className="h-3.5 w-3.5" />
                    Upgrade untuk Ulangi Tanpa Batas
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={startWarmup60}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.14] bg-white/[0.05] px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/[0.1]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Ulangi 60 Detik
                  </button>
                )}
                <Link
                  href="/dashboard/packages"
                  className="btn-glow inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#00D2FF] to-[#3B82F6] px-5 py-2.5 text-xs font-bold text-[#06090F]"
                >
                  Langsung Gas Tryout CAT
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          )}
        </div>
      )}

      <ScratchpadModal
        open={scratchpadOpen}
        onClose={() => setScratchpadOpen(false)}
        questionLabel={`Kertas Buram Gym TIU — ${question.categoryLabel}`}
      />
    </div>
  );
}
