"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  AlertCircle,
  AtSign,
  CheckCircle2,
  Clock,
  Crown,
  Flame,
  Heart,
  Loader2,
  Lock,
  MessageCircle,
  RotateCcw,
  Trophy,
  XCircle,
  Zap,
} from "lucide-react";
import { siteConfig } from "@/lib/config";
import type {
  SurvivalHallOfFame,
  SurvivalMode,
  SurvivalPool,
} from "@/lib/learning/survival-store";

const FREE_SURVIVAL_DAILY_LIMIT = 2;
import type { OptionKey, PublicQuestion } from "@/lib/types/database";

interface SurvivalWorkspaceProps {
  initialHof: SurvivalHallOfFame;
  isPremium: boolean;
  userId: string;
  referralCode: string | null;
}

function getSpeedForQuestionIndex(idx: number): { sec: number; level: string } {
  if (idx < 5) return { sec: 35, level: "Lv.1 · Pemanasan" };
  if (idx < 10) return { sec: 28, level: "Lv.2 · Cepat" };
  if (idx < 15) return { sec: 22, level: "Lv.3 · Ngebut" };
  return { sec: 16, level: "🔥 SUDDEN SPEED" };
}

export function SurvivalWorkspace({
  initialHof,
  isPremium,
  userId,
  referralCode,
}: SurvivalWorkspaceProps) {
  const [hof, setHof] = useState<SurvivalHallOfFame>(initialHof);
  const [stage, setStage] = useState<"lobby" | "playing" | "gameover">("lobby");
  const [mode, setMode] = useState<SurvivalMode>("ALL");
  const [pool, setPool] = useState<SurvivalPool>("regular");
  const [hofTab, setHofTab] = useState<"daily" | "alltime">("daily");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Active Game State
  const [questions, setQuestions] = useState<PublicQuestion[]>([]);
  const [qIndex, setQIndex] = useState(0);
  const [lives, setLives] = useState(isPremium ? 3 : 2);
  const [maxLives, setMaxLives] = useState(isPremium ? 3 : 2);
  const [streak, setStreak] = useState(0);
  const [points, setPoints] = useState(0);
  const [secLeft, setSecLeft] = useState(35);
  const [checking, setChecking] = useState(false);
  const [feedback, setFeedback] = useState<{
    survived: boolean;
    perfect: boolean;
    bestKey: OptionKey;
    picked: OptionKey | null;
    quickTip: string;
  } | null>(null);

  const finishGame = useCallback(
    async (finalStreak: number, finalPoints: number, finalLives: number) => {
      setStage("gameover");
      try {
        const res = await fetch("/api/survival", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "finish",
            mode,
            pool,
            streakCount: finalStreak,
            totalPoints: finalPoints,
            livesLeft: finalLives,
          }),
        });
        const data = (await res.json()) as { hof?: SurvivalHallOfFame };
        if (res.ok && data.hof) setHof(data.hof);
      } catch {
        // ignore
      }
    },
    [mode, pool]
  );

  const handleAnswer = useCallback(
    async (picked: OptionKey | null) => {
      const currentQ = questions[qIndex];
      if (!currentQ || checking || feedback) return;
      setChecking(true);
      try {
        const res = await fetch("/api/survival", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "check",
            questionId: currentQ.id,
            selectedKey: picked,
          }),
        });
        const data = (await res.json()) as {
          survived: boolean;
          perfect: boolean;
          earnedPoints: number;
          bestKey: OptionKey;
          quickTip: string;
        };

        const nextStreak = data.survived ? streak + 1 : streak;
        const nextPoints = points + (data.earnedPoints ?? 0) + (data.perfect ? 2 : 0);
        const nextLives = data.survived ? lives : Math.max(0, lives - 1);

        setStreak(nextStreak);
        setPoints(nextPoints);
        setLives(nextLives);
        setFeedback({
          survived: data.survived,
          perfect: data.perfect,
          bestKey: data.bestKey,
          picked,
          quickTip: data.quickTip,
        });

        window.setTimeout(() => {
          if (nextLives <= 0 || qIndex >= questions.length - 1) {
            void finishGame(nextStreak, nextPoints, nextLives);
          } else {
            const nextIdx = qIndex + 1;
            setQIndex(nextIdx);
            setFeedback(null);
            setSecLeft(getSpeedForQuestionIndex(nextIdx).sec);
          }
        }, 1600);
      } catch {
        setError("Koneksi terputus saat mengecek jawaban.");
      } finally {
        setChecking(false);
      }
    },
    [questions, qIndex, checking, feedback, streak, points, lives, finishGame]
  );

  // Per-question countdown timer
  useEffect(() => {
    if (stage !== "playing" || feedback || checking) return;
    const id = window.setInterval(() => {
      setSecLeft((prev) => {
        if (prev <= 1) {
          void handleAnswer(null);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [stage, feedback, checking, handleAnswer]);

  async function startRun() {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/survival", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "start", mode, pool }),
      });
      const data = (await res.json()) as {
        questions?: PublicQuestion[];
        initialLives?: number;
        error?: string;
      };
      if (!res.ok || !data.questions) {
        setError(data.error ?? "Gagal memulai Mode Survival.");
        return;
      }
      const initLives = data.initialLives ?? (isPremium ? 3 : 2);
      setQuestions(data.questions);
      setQIndex(0);
      setLives(initLives);
      setMaxLives(initLives);
      setStreak(0);
      setPoints(0);
      setFeedback(null);
      setSecLeft(getSpeedForQuestionIndex(0).sec);
      setStage("playing");
    } catch {
      setError("Koneksi bermasalah.");
    } finally {
      setLoading(false);
    }
  }

  const baseUrl = siteConfig.url.replace(/\/+$/, "");
  const shareText = [
    `❤️ Mode Survival SKD CPNS TembusASN!`,
    `Aku bertahan ${streak} soal berturut-turut (${points} poin) sebelum kehabisan nyawa! 🔥`,
    `Berani pecahkan rekorku? Coba gratis di ${baseUrl}/dashboard/survival${
      referralCode ? `?ref=${referralCode}` : ""
    }`,
  ].join("\n");
  const threadsHref = `https://www.threads.net/intent/post?text=${encodeURIComponent(shareText)}`;
  const waHref = `https://wa.me/?text=${encodeURIComponent(shareText)}`;

  // ======================= STAGE: PLAYING =======================
  if (stage === "playing") {
    const q = questions[qIndex];
    const speed = getSpeedForQuestionIndex(qIndex);
    const pctTime = Math.round((secLeft / speed.sec) * 100);

    return (
      <div className="mx-auto max-w-2xl space-y-5">
        {/* Arcade HUD */}
        <div className="rounded-3xl border border-white/[0.08] bg-[#121215] px-5 py-4">
          <div className="flex items-center justify-between gap-3">
            {/* Hearts */}
            <div className="flex items-center gap-1.5">
              {Array.from({ length: maxLives }).map((_, i) => (
                <Heart
                  key={i}
                  className={`h-5 w-5 transition-all ${
                    i < lives
                      ? "fill-rose-500 text-rose-500 drop-shadow-[0_0_8px_rgba(244,63,94,0.6)]"
                      : "text-white/15"
                  }`}
                />
              ))}
            </div>

            {/* Speed Level & Timer */}
            <div className="text-center">
              <span className="rounded-full bg-[#0B0B0E] px-2.5 py-0.5 text-[10px] font-bold text-amber-300">
                {speed.level}
              </span>
              <div
                className={`mt-1 font-mono text-xl font-black ${
                  secLeft <= 7 ? "text-rose-400" : "text-white"
                }`}
              >
                <Clock className="mr-1 inline h-4 w-4 text-[#00D2FF]" />
                {secLeft}d
              </div>
            </div>

            {/* Streak */}
            <div className="text-right">
              <span className="text-[10px] font-bold uppercase text-[#8C8C9A]">Streak</span>
              <div className="flex items-center justify-end gap-1 font-mono text-xl font-black text-emerald-300">
                <Flame className="h-4 w-4 text-orange-400" />
                {streak}
              </div>
            </div>
          </div>

          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/[0.08]">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                secLeft <= 7 ? "bg-rose-500" : "bg-gradient-to-r from-[#00D2FF] to-emerald-400"
              }`}
              style={{ width: `${pctTime}%` }}
            />
          </div>
        </div>

        {/* Question Card */}
        {q && (
          <motion.div
            key={q.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-3xl border border-white/[0.08] bg-[#121215] p-5 sm:p-7"
          >
            <div className="flex items-center justify-between gap-2 text-[11px]">
              <span className="rounded-full bg-[#0B0B0E] px-3 py-1 font-bold text-[#7DE2FF]">
                Soal #{qIndex + 1} · {q.subtest}
              </span>
              <span className="truncate text-[#8C8C9A]">{q.topic}</span>
            </div>

            <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-[#F2F2F7] sm:text-[15px]">
              {q.question_text}
            </p>

            {q.image_url && (
              <div className="mt-3 rounded-2xl bg-[#0B0B0E] p-3 text-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={q.image_url}
                  alt="Ilustrasi soal"
                  className="mx-auto max-h-52 w-auto rounded-xl object-contain"
                />
              </div>
            )}

            <div className="mt-5 space-y-2.5">
              {q.options.map((opt) => {
                const isBest = feedback && opt.key === feedback.bestKey;
                const isWrongPick =
                  feedback && feedback.picked === opt.key && !feedback.survived;
                return (
                  <motion.button
                    key={opt.key}
                    whileTap={{ scale: 0.985 }}
                    type="button"
                    disabled={checking || Boolean(feedback)}
                    onClick={() => void handleAnswer(opt.key)}
                    className={`flex w-full items-start gap-3 rounded-2xl border p-3.5 text-left text-xs transition-all sm:text-sm ${
                      isBest
                        ? "border-emerald-400 bg-emerald-500/15 text-emerald-100"
                        : isWrongPick
                          ? "border-rose-500 bg-rose-500/15 text-rose-100"
                          : "border-white/[0.08] bg-[#0B0B0E] text-[#D4D4E0] hover:border-[#00D2FF]/50"
                    }`}
                  >
                    <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-white/[0.07] font-mono text-xs font-extrabold text-white">
                      {opt.key}
                    </span>
                    <div className="min-w-0 flex-1">
                      {opt.image_url && (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={opt.image_url}
                          alt={`Opsi ${opt.key}`}
                          className="mb-1.5 max-h-24 w-auto rounded-lg object-contain"
                        />
                      )}
                      {opt.text && <span className="leading-relaxed">{opt.text}</span>}
                    </div>
                  </motion.button>
                );
              })}
            </div>

            {feedback && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className={`mt-4 flex items-start gap-2.5 rounded-2xl px-4 py-3 text-xs ${
                  feedback.survived
                    ? "bg-emerald-500/15 text-emerald-200"
                    : "bg-rose-500/15 text-rose-200"
                }`}
              >
                {feedback.survived ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                ) : (
                  <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                )}
                <div>
                  <p className="font-bold">
                    {feedback.survived
                      ? feedback.perfect
                        ? "Tepat Sempurna! +Bonus Streak 🔥"
                        : "Selamat! (Poin 4 TKP — lanjut!)"
                      : `Nyawa -1! Kunci terbaik: ${feedback.bestKey}`}
                  </p>
                  <p className="mt-0.5 opacity-90">{feedback.quickTip}</p>
                </div>
              </motion.div>
            )}
          </motion.div>
        )}
      </div>
    );
  }

  // ======================= STAGE: GAME OVER =======================
  if (stage === "gameover") {
    return (
      <div className="mx-auto max-w-lg py-3">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="rounded-3xl border border-white/[0.08] bg-[#121215] p-7 text-center sm:p-9"
        >
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#0B0B0E] text-4xl">
            {streak >= 15 ? "👑" : streak >= 8 ? "🔥" : "❤️"}
          </div>
          <h1 className="mt-4 text-2xl font-black text-white">Game Over!</h1>
          <p className="mt-1 text-xs text-[#9A9AA6]">Rekormu tercatat di Hall of Fame Survival</p>

          <div className="mt-5 grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-[#0B0B0E] p-4">
              <p className="text-[11px] text-[#8C8C9A]">Bertahan</p>
              <p className="mt-1 font-mono text-3xl font-black text-emerald-300">{streak}</p>
              <p className="text-[10px] text-[#7E7E8C]">soal beruntun</p>
            </div>
            <div className="rounded-2xl bg-[#0B0B0E] p-4">
              <p className="text-[11px] text-[#8C8C9A]">Skor Total</p>
              <p className="mt-1 font-mono text-3xl font-black text-[#00D2FF]">{points}</p>
              <p className="text-[10px] text-[#7E7E8C]">poin survival</p>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap justify-center gap-2.5">
            <button
              type="button"
              onClick={() => setStage("lobby")}
              className="inline-flex items-center gap-2 rounded-full border-b-[3px] border-[#0284C7] bg-gradient-to-r from-[#00D2FF] to-[#3B82F6] px-6 py-2.5 text-xs font-extrabold text-[#06090F]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Main Lagi
            </button>
            <a
              href={threadsHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full bg-purple-500/20 px-4 py-2.5 text-xs font-bold text-purple-200"
            >
              <AtSign className="h-3.5 w-3.5" />
              Threads
            </a>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-4 py-2.5 text-xs font-bold text-emerald-300"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              WA
            </a>
          </div>
        </motion.div>
      </div>
    );
  }

  // ======================= STAGE: LOBBY =======================
  const activeBoard = hofTab === "daily" ? hof.dailyTop : hof.allTimeTop;

  return (
    <div className="mx-auto max-w-3xl space-y-6 pb-8">
      {/* Header Capsule */}
      <section className="rounded-3xl border border-white/[0.08] bg-[#121215] p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-500/15 text-3xl">
              ❤️
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-extrabold text-white">Mode Survival</h1>
                <span className="rounded-full bg-rose-500/15 px-2.5 py-0.5 text-[10px] font-bold text-rose-300">
                  {isPremium ? "3 Nyawa · ∞" : `2 Nyawa · ${Math.max(0, FREE_SURVIVAL_DAILY_LIMIT - hof.todayRunsUsed)}/${FREE_SURVIVAL_DAILY_LIMIT} hari ini`}
                </span>
              </div>
              <p className="mt-1 text-xs text-[#9A9AA6]">
                Jawab berturut-turut sebelum waktu habis — makin tinggi streak, timer makin ngebut!
              </p>
            </div>
          </div>

          <div className="text-right">
            <span className="text-[10px] font-bold uppercase text-[#8C8C9A]">Rekor Terbaikmu</span>
            <div className="font-mono text-2xl font-black text-emerald-300">
              🔥 {hof.personalBestStreak}
            </div>
          </div>
        </div>

        {/* Mode & Pool Selector */}
        <div className="mt-5 grid grid-cols-4 gap-2">
          {(["ALL", "TWK", "TIU", "TKP"] as SurvivalMode[]).map((m) => {
            const locked = !isPremium && m !== "ALL";
            const active = mode === m;
            return (
              <button
                key={m}
                type="button"
                onClick={() => {
                  if (locked) {
                    setError("Filter subtes khusus di Mode Survival tersedia untuk Akun Akses Penuh.");
                    return;
                  }
                  setError(null);
                  setMode(m);
                }}
                className={`rounded-2xl border py-2.5 text-xs font-extrabold transition-all ${
                  active
                    ? "border-[#00D2FF] bg-[#00D2FF]/15 text-white"
                    : "border-white/[0.07] bg-[#0B0B0E] text-[#9A9AA6] hover:text-white"
                }`}
              >
                {locked && <Lock className="mr-1 inline h-3 w-3 text-amber-300" />}
                {m === "ALL" ? "⚡ Mix" : m}
              </button>
            );
          })}
        </div>

        <div className="mt-3 flex rounded-2xl bg-[#0B0B0E] p-1">
          <button
            type="button"
            onClick={() => {
              setPool("regular");
              setError(null);
            }}
            className={`flex-1 rounded-xl py-2 text-xs font-bold ${
              pool === "regular" ? "bg-[#18181D] text-emerald-300" : "text-[#8C8C9A]"
            }`}
          >
            Pool Reguler
          </button>
          <button
            type="button"
            onClick={() => {
              if (!isPremium) {
                setError("Pool VIP 674/2026 & 3 Nyawa khusus Akun Akses Penuh.");
                return;
              }
              setPool("vip");
              setError(null);
            }}
            className={`inline-flex flex-1 items-center justify-center gap-1 rounded-xl py-2 text-xs font-bold ${
              pool === "vip" ? "bg-[#18181D] text-amber-300" : "text-[#8C8C9A]"
            }`}
          >
            {isPremium ? <Crown className="h-3.5 w-3.5" /> : <Lock className="h-3 w-3" />}
            Pool VIP 674/2026
          </button>
        </div>

        {error && (
          <div className="mt-4 flex items-center justify-between gap-2 rounded-2xl border border-rose-500/35 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-200">
            <span className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {error}
            </span>
            {!isPremium && (
              <Link href="/pricing" className="shrink-0 font-bold text-[#7DE2FF] underline">
                Upgrade
              </Link>
            )}
          </div>
        )}

        <motion.button
          whileTap={{ scale: 0.98 }}
          type="button"
          disabled={loading}
          onClick={() => void startRun()}
          className="btn-glow mt-4 inline-flex w-full items-center justify-center gap-2 rounded-2xl border-b-[4px] border-rose-700 bg-gradient-to-r from-rose-500 to-orange-500 px-6 py-4 text-sm font-black text-white transition-all hover:brightness-110 active:translate-y-[2px] disabled:opacity-60"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Zap className="h-4 w-4" />}
          Mulai Survival Sekarang!
        </motion.button>
      </section>

      {/* Hall of Fame */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-sm font-bold text-white">
            <Trophy className="h-4 w-4 text-amber-300" />
            Hall of Fame Survival
          </h2>
          <div className="inline-flex rounded-xl border border-white/[0.08] bg-[#121215] p-1">
            <button
              type="button"
              onClick={() => setHofTab("daily")}
              className={`rounded-lg px-3 py-1 text-xs font-bold ${
                hofTab === "daily" ? "bg-[#00D2FF] text-[#06090F]" : "text-[#9A9AA6]"
              }`}
            >
              Hari Ini
            </button>
            <button
              type="button"
              onClick={() => setHofTab("alltime")}
              className={`rounded-lg px-3 py-1 text-xs font-bold ${
                hofTab === "alltime" ? "bg-[#00D2FF] text-[#06090F]" : "text-[#9A9AA6]"
              }`}
            >
              Sepanjang Masa
            </button>
          </div>
        </div>

        {activeBoard.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-white/[0.1] bg-[#121215] px-6 py-9 text-center text-xs text-[#8C8C9A]">
            Belum ada rekor tercatat. Jadilah juara pertama hari ini!
          </div>
        ) : (
          <div className="space-y-2">
            {activeBoard.map((row, idx) => (
              <div
                key={row.id}
                className={`flex items-center justify-between rounded-2xl border px-4 py-3 ${
                  row.userId === userId
                    ? "border-[#00D2FF]/45 bg-[#00D2FF]/[0.07]"
                    : "border-white/[0.07] bg-[#121215]"
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="w-6 text-center font-mono text-xs font-black text-[#8C8C9A]">
                    {idx === 0 ? "🥇" : idx === 1 ? "🥈" : idx === 2 ? "🥉" : idx + 1}
                  </span>
                  <div>
                    <p className="text-xs font-bold text-white sm:text-sm">{row.displayName}</p>
                    <p className="text-[10px] text-[#8C8C9A]">
                      {row.subtestMode} · {row.totalPoints} poin
                    </p>
                  </div>
                </div>
                <span className="font-mono text-sm font-black text-emerald-300">
                  🔥 {row.streakCount}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
