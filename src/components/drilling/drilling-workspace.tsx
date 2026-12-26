"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  EyeOff,
  Flame,
  Lightbulb,
  Loader2,
  Lock,
  Maximize2,
  Moon,
  PenTool,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Target,
  Trophy,
  X,
  XCircle,
  Zap,
} from "lucide-react";
import { RichExplanationCard } from "@/components/exam/rich-explanation-card";
import { AnswerComparisonBox } from "@/components/exam/answer-comparison-box";
import { ScratchpadModal } from "@/components/exam/scratchpad-modal";
import { FocusAudioToggle } from "@/components/learning/focus-audio-toggle";
import { applyAppTheme, readStoredTheme } from "@/components/ui/theme-toggle";
import type { DrillCheckedItem } from "@/app/api/drilling/check/route";
import {
  DRILL_TOPICS_BY_SUBTEST,
  type DrillMode,
  type DrillSubtestFilter,
} from "@/lib/drilling/catalog";
import { formatRupiah, siteConfig } from "@/lib/config";
import {
  loadSavedNotes,
  recordDailyPracticeIncrement,
  removeSavedNote,
  upsertSavedNote,
  type SavedNoteItem,
} from "@/lib/learning/notes-client";
import type { OptionKey, PublicQuestion } from "@/lib/types/database";

interface DrillingWorkspaceProps {
  isPremium: boolean;
  totalBankQuestions: number;
  initialSubtest?: DrillSubtestFilter;
  initialTopic?: string;
  initialCount?: number;
}

type DrillStage = "setup" | "active" | "summary";

function formatTimer(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(m).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
}

export function DrillingWorkspace({
  isPremium,
  totalBankQuestions,
  initialSubtest = "TIU",
  initialTopic = "ALL",
  initialCount = 10,
}: DrillingWorkspaceProps) {
  const [stage, setStage] = useState<DrillStage>("setup");

  // Setup state
  const [subtest, setSubtest] = useState<DrillSubtestFilter>(initialSubtest);
  const [topicId, setTopicId] = useState<string>(initialTopic);
  const [count, setCount] = useState<number>(initialCount);
  const [mode, setMode] = useState<DrillMode>("instant");
  const [loadingStart, setLoadingStart] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Active session state
  const [questions, setQuestions] = useState<PublicQuestion[]>([]);
  const [totalPool, setTotalPool] = useState<number>(0);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedMap, setSelectedMap] = useState<Record<string, OptionKey>>({});
  const [checkedMap, setCheckedMap] = useState<Record<string, DrillCheckedItem>>({});
  const [sessionSummary, setSessionSummary] = useState<{
    totalQuestions: number;
    perfectCount: number;
    totalEarned: number;
    totalMax: number;
    accuracyPct: number;
  } | null>(null);
  const [checking, setChecking] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  const [theme, setTheme] = useState<"dark" | "light">(() => readStoredTheme());

  useEffect(() => {
    const sync = (e: Event) => {
      const detail = (e as CustomEvent<"dark" | "light">).detail;
      if (detail === "light" || detail === "dark") {
        setTheme(detail);
      }
    };
    window.addEventListener("tembusasn-theme-change", sync);
    return () => window.removeEventListener("tembusasn-theme-change", sync);
  }, []);
  const [zoomImage, setZoomImage] = useState<{ src: string; alt: string } | null>(null);
  const [scratchpadOpen, setScratchpadOpen] = useState(false);
  const [struckOptions, setStruckOptions] = useState<Record<string, OptionKey[]>>({});
  const [savedNotes, setSavedNotes] = useState<Record<string, SavedNoteItem>>(() =>
    loadSavedNotes()
  );
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState("");
  const [hintsByQ, setHintsByQ] = useState<
    Record<string, { step: number; clues: string[]; lockedMsg?: string }>
  >({});
  const [loadingHint, setLoadingHint] = useState(false);

  async function requestNextHint(questionId: string) {
    if (loadingHint) return;
    const prev = hintsByQ[questionId] ?? { step: 0, clues: [] };
    if (prev.step >= 3 || prev.lockedMsg) return;
    const nextStep = prev.step + 1;
    setLoadingHint(true);
    try {
      const res = await fetch("/api/drilling/hint", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ questionId, step: nextStep }),
      });
      const data = (await res.json()) as {
        unlocked?: boolean;
        clueText?: string;
        eliminatedKeys?: OptionKey[];
        message?: string;
      };
      if (!data.unlocked) {
        setHintsByQ((m) => ({
          ...m,
          [questionId]: { ...prev, lockedMsg: data.message ?? "Clue tersedia di HOTS #01 & Akses Penuh." },
        }));
        return;
      }
      if (data.eliminatedKeys && data.eliminatedKeys.length > 0) {
        setStruckOptions((s) => ({
          ...s,
          [questionId]: Array.from(new Set([...(s[questionId] ?? []), ...data.eliminatedKeys!])),
        }));
      }
      setHintsByQ((m) => ({
        ...m,
        [questionId]: {
          step: nextStep,
          clues: [...prev.clues, `Clue ${nextStep}/3: ${data.clueText ?? ""}`],
        },
      }));
    } finally {
      setLoadingHint(false);
    }
  }

  function toggleStrike(qId: string, key: OptionKey) {
    setStruckOptions((prev) => {
      const cur = prev[qId] ?? [];
      return {
        ...prev,
        [qId]: cur.includes(key) ? cur.filter((k) => k !== key) : [...cur, key],
      };
    });
  }

  function openNoteEditor(q: PublicQuestion) {
    const existing = savedNotes[q.id];
    setNoteDraft(existing?.note ?? "");
    setEditingNoteId(editingNoteId === q.id ? null : q.id);
  }

  function saveQuestionNote(q: PublicQuestion, bestKey: string) {
    const updated = upsertSavedNote({
      questionId: q.id,
      subtest: q.subtest,
      topic: q.topic,
      questionPreview: q.question_text.slice(0, 220),
      bestKey,
      note: noteDraft.trim() || "Tandai untuk diulang H-3 ujian",
      updatedAt: new Date().toISOString(),
    });
    setSavedNotes(updated);
    setEditingNoteId(null);
  }

  function deleteQuestionNote(qId: string) {
    setSavedNotes(removeSavedNote(qId));
    if (editingNoteId === qId) setEditingNoteId(null);
  }

  const isLight = theme === "light";
  const topicOptions = DRILL_TOPICS_BY_SUBTEST[subtest];

  function handleSubtestChange(next: DrillSubtestFilter) {
    setSubtest(next);
    setTopicId("ALL");
    setErrorMsg(null);
  }

  async function startDrilling() {
    setLoadingStart(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/drilling/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subtest, topicId, count, mode }),
      });
      const data = (await res.json()) as {
        questions?: PublicQuestion[];
        totalMatchingPool?: number;
        secondsTotal?: number | null;
        error?: string;
      };
      if (!res.ok || !data.questions || data.questions.length === 0) {
        setErrorMsg(data.error ?? "Gagal memuat soal drilling.");
        return;
      }
      setQuestions(data.questions);
      setTotalPool(data.totalMatchingPool ?? data.questions.length);
      setCurrentIdx(0);
      setSelectedMap({});
      setCheckedMap({});
      setHintsByQ({});
      setStruckOptions({});
      setSessionSummary(null);
      setSecondsLeft(data.secondsTotal ?? null);
      setStage("active");
    } catch {
      setErrorMsg("Terjadi gangguan koneksi saat memuat soal drilling.");
    } finally {
      setLoadingStart(false);
    }
  }

  const currentQuestion = questions[currentIdx];
  const currentSelected = currentQuestion ? selectedMap[currentQuestion.id] ?? null : null;
  const currentChecked = currentQuestion ? checkedMap[currentQuestion.id] ?? null : null;

  const checkSingleInstant = useCallback(async () => {
    if (!currentQuestion || !currentSelected || checking || currentChecked) return;
    setChecking(true);
    try {
      const res = await fetch("/api/drilling/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          answers: [{ questionId: currentQuestion.id, selectedKey: currentSelected }],
        }),
      });
      const data = (await res.json()) as { results?: DrillCheckedItem[] };
      const item = data.results?.[0];
      if (item) {
        setCheckedMap((prev) => ({ ...prev, [item.questionId]: item }));
        recordDailyPracticeIncrement(1);
      }
    } finally {
      setChecking(false);
    }
  }, [currentQuestion, currentSelected, checking, currentChecked]);

  const finishDrilling = useCallback(async () => {
    if (checking || questions.length === 0) return;

    // Verify all questions together so server computes accurate aggregate summary
    // without ever leaking locked per-question keys to Free users!
    setChecking(true);
    try {
      const res = await fetch("/api/drilling/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          answers: questions.map((q) => ({
            questionId: q.id,
            selectedKey: selectedMap[q.id] ?? null,
          })),
        }),
      });
      const data = (await res.json()) as {
        results?: DrillCheckedItem[];
        summary?: {
          totalQuestions: number;
          perfectCount: number;
          totalEarned: number;
          totalMax: number;
          accuracyPct: number;
        };
      };
      if (data.results) {
        const next: Record<string, DrillCheckedItem> = {};
        for (const item of data.results) {
          next[item.questionId] = item;
        }
        setCheckedMap(next);
      }
      if (data.summary) {
        setSessionSummary(data.summary);
      }
      if (mode === "sprint") {
        const answeredCount = Object.values(selectedMap).filter(Boolean).length;
        recordDailyPracticeIncrement(Math.max(1, answeredCount));
      }
    } finally {
      setChecking(false);
    }
    setStage("summary");
  }, [checking, mode, questions, selectedMap]);

  // Sprint countdown timer (triggers auto-finish inside interval callback)
  const hasSprintTimer = secondsLeft !== null;
  useEffect(() => {
    if (stage !== "active" || mode !== "sprint" || !hasSprintTimer) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev === null) return null;
        if (prev <= 1) {
          window.clearInterval(id);
          void finishDrilling();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [stage, mode, hasSprintTimer, finishDrilling]);

  // Keyboard shortcuts (A-E, ArrowLeft/Right, Enter to check/next)
  useEffect(() => {
    if (stage !== "active" || !currentQuestion) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && zoomImage) {
        setZoomImage(null);
        return;
      }
      if (zoomImage || scratchpadOpen) return;
      const target = e.target as HTMLElement | null;
      if (target && ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)) return;

      const upper = e.key.toUpperCase();
      if (["A", "B", "C", "D", "E"].includes(upper) && !currentChecked) {
        setSelectedMap((prev) => ({
          ...prev,
          [currentQuestion.id]: upper as OptionKey,
        }));
      } else if (e.key === "ArrowRight" && currentIdx < questions.length - 1) {
        setCurrentIdx((i) => i + 1);
      } else if (e.key === "ArrowLeft" && currentIdx > 0) {
        setCurrentIdx((i) => i - 1);
      } else if (e.key === "Enter" && mode === "instant") {
        if (currentSelected && !currentChecked) {
          void checkSingleInstant();
        } else if (currentChecked && currentIdx < questions.length - 1) {
          setCurrentIdx((i) => i + 1);
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    stage,
    currentQuestion,
    currentChecked,
    currentSelected,
    currentIdx,
    questions.length,
    mode,
    zoomImage,
    scratchpadOpen,
    checkSingleInstant,
  ]);

  const liveStats = useMemo(() => {
    if (sessionSummary) {
      return {
        checkedCount: sessionSummary.totalQuestions,
        earned: sessionSummary.totalEarned,
        max: sessionSummary.totalMax,
        perfect: sessionSummary.perfectCount,
        accuracy: sessionSummary.accuracyPct,
      };
    }
    const unlockedItems = Object.values(checkedMap).filter((x) => x.explanationUnlocked);
    const earned = unlockedItems.reduce((s, x) => s + (x.earnedPoints ?? 0), 0);
    const max = unlockedItems.reduce((s, x) => s + (x.maxPoints ?? 0), 0);
    const perfect = unlockedItems.filter((x) => x.isPerfect).length;
    return {
      checkedCount: unlockedItems.length,
      earned,
      max,
      perfect,
      accuracy: max > 0 ? Math.round((earned / max) * 100) : 0,
    };
  }, [checkedMap, sessionSummary]);

  // =========================================================================
  // STAGE 1: SETUP SCREEN
  // =========================================================================
  if (stage === "setup") {
    return (
      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#00D2FF]">
              <Zap className="h-3.5 w-3.5" />
              Latihan Fokus Per Topik
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Mode Drilling Super HOTS
            </h1>
            <p className="mt-1 text-sm text-[#9A9AA6]">
              Asah kelemahanmu secara spesifik — pilih subtes, topik, dan jumlah soal kilat tanpa
              harus menunggu waktu luang 100 menit.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
            <FocusAudioToggle compact />
            <div
              className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-medium ${
                isPremium
                  ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                  : "border-[#00D2FF]/30 bg-[#00D2FF]/10 text-[#7DE2FF]"
              }`}
            >
              <Sparkles className="h-3.5 w-3.5 shrink-0" />
              {isPremium
                ? `Akses Penuh • Bank ${totalBankQuestions.toLocaleString("id-ID")} Soal + Pembahasan Instan`
                : `Semua ${totalBankQuestions.toLocaleString("id-ID")} Soal Gratis • Pembahasan Gratis di HOTS #01`}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left: Configuration Controls */}
          <div className="space-y-6 rounded-2xl border border-white/[0.08] bg-[#121215] p-5 sm:p-6 lg:col-span-8">
            {/* Step 1: Pilih Subtes */}
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-[#8C8C9A]">
                1. Pilih Subtes Target
              </label>
              <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {(
                  [
                    {
                      id: "TIU",
                      name: "TIU",
                      sub: "Logika, Numerik & Figural",
                      accent: "border-purple-500/50 bg-purple-500/15 text-purple-200",
                    },
                    {
                      id: "TWK",
                      name: "TWK",
                      sub: "UUD, Pancasila & EYD V",
                      accent: "border-sky-500/50 bg-sky-500/15 text-sky-200",
                    },
                    {
                      id: "TKP",
                      name: "TKP",
                      sub: "Skala 1–5 BerAKHLAK",
                      accent: "border-emerald-500/50 bg-emerald-500/15 text-emerald-200",
                    },
                    {
                      id: "ALL",
                      name: "Campuran",
                      sub: "Acak TWK + TIU + TKP",
                      accent: "border-[#00D2FF]/50 bg-[#00D2FF]/15 text-[#7DE2FF]",
                    },
                  ] as const
                ).map((item) => {
                  const active = subtest === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSubtestChange(item.id)}
                      className={`rounded-xl border p-3.5 text-left transition-all ${
                        active
                          ? `${item.accent} ring-1 ring-white/20`
                          : "border-white/[0.08] bg-[#0B0B0E] text-[#A4A4B4] hover:border-white/[0.18] hover:text-white"
                      }`}
                    >
                      <div className="text-sm font-bold text-white">{item.name}</div>
                      <div className="mt-1 text-[11px] opacity-80">{item.sub}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 2: Pilih Fokus Topik */}
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-[#8C8C9A]">
                2. Pilih Fokus Materi / Topik
              </label>
              <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {topicOptions.map((opt) => {
                  const active = topicId === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setTopicId(opt.id)}
                      className={`flex flex-col rounded-xl border p-3.5 text-left transition-all ${
                        active
                          ? "border-[#00D2FF]/60 bg-[#00D2FF]/10 text-white shadow-[0_0_24px_-12px_rgba(0,210,255,0.65)]"
                          : "border-white/[0.08] bg-[#0B0B0E] text-[#B4B4C2] hover:border-white/[0.18]"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-white sm:text-sm">
                          {opt.label}
                        </span>
                        {opt.highlight && (
                          <span className="rounded-full border border-purple-400/40 bg-purple-500/15 px-2 py-0.5 text-[10px] font-bold text-purple-200">
                            Visual A–E
                          </span>
                        )}
                      </div>
                      <span className="mt-1 text-[11px] leading-snug text-[#8E8E9E]">
                        {opt.description}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 3 & 4: Jumlah Soal & Gaya Latihan */}
            <div className="grid grid-cols-1 gap-5 border-t border-white/[0.07] pt-5 sm:grid-cols-2">
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-[#8C8C9A]">
                  3. Jumlah Soal
                </label>
                <div className="mt-2.5 grid grid-cols-4 gap-2">
                  {[5, 10, 15, 25].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setCount(n)}
                      className={`rounded-xl border py-2.5 font-mono text-sm font-bold transition-all ${
                        count === n
                          ? "border-[#00D2FF]/60 bg-[#00D2FF]/15 text-[#7DE2FF]"
                          : "border-white/[0.08] bg-[#0B0B0E] text-[#9A9AA8] hover:border-white/[0.18] hover:text-white"
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-[#8C8C9A]">
                  4. Gaya Drilling
                </label>
                <div className="mt-2.5 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setMode("instant")}
                    className={`rounded-xl border px-3 py-2.5 text-left transition-all ${
                      mode === "instant"
                        ? "border-emerald-500/50 bg-emerald-500/12 text-white"
                        : "border-white/[0.08] bg-[#0B0B0E] text-[#9A9AA8] hover:border-white/[0.18]"
                    }`}
                  >
                    <div className="text-xs font-bold">Instan Per Soal</div>
                    <div className="mt-0.5 text-[10px] opacity-80">Langsung cek &amp; bahas</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode("sprint")}
                    className={`rounded-xl border px-3 py-2.5 text-left transition-all ${
                      mode === "sprint"
                        ? "border-amber-500/50 bg-amber-500/12 text-white"
                        : "border-white/[0.08] bg-[#0B0B0E] text-[#9A9AA8] hover:border-white/[0.18]"
                    }`}
                  >
                    <div className="text-xs font-bold">Sprint Berwaktu</div>
                    <div className="mt-0.5 text-[10px] opacity-80">55 dtk/soal · kejar tempo</div>
                  </button>
                </div>
              </div>
            </div>

            {errorMsg && (
              <div className="rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
                {errorMsg}
              </div>
            )}

            <button
              type="button"
              disabled={loadingStart}
              onClick={() => void startDrilling()}
              className="btn-glow inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#00D2FF] to-[#3B82F6] px-6 py-3.5 text-sm font-bold text-[#06090F] transition-all hover:brightness-110 disabled:opacity-60"
            >
              {loadingStart ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Menyiapkan Soal Acak Super HOTS...
                </>
              ) : (
                <>
                  <Flame className="h-4 w-4" />
                  Mulai Drilling Sekarang ({count} Soal)
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </div>

          {/* Right: Guidance & Benefits Card */}
          <aside className="space-y-4 lg:col-span-4">
            <div className="rounded-2xl border border-white/[0.08] bg-[#121215] p-5">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#7DE2FF]">
                <Target className="h-4 w-4" />
                Kenapa Drilling Efektif?
              </div>
              <ul className="mt-3.5 space-y-3 text-xs leading-relaxed text-[#B4B4C2]">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  <span>
                    <strong className="text-white">Fokus di titik terlemah:</strong> misal khusus
                    drilling <span className="text-white">Figural Visual</span> atau{" "}
                    <span className="text-white">Silogisme 3 Premis</span> 10 menit tiap malam.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#00D2FF]" />
                  <span>
                    <strong className="text-white">Cara Jawab Cepat &amp; Mudah Diingat:</strong>{" "}
                    setiap pembahasan dilengkapi rumus kilat &amp; jembatan ingat agar menempel
                    di kepala saat hari H.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#A78BFA]" />
                  <span>
                    <strong className="text-white">Soal diacak otomatis:</strong> setiap sesi
                    baru menarik kombinasi soal berbeda supaya kamu melatih logika, bukan hafalan.
                  </span>
                </li>
              </ul>
            </div>

            {!isPremium && (
              <div className="rounded-2xl border border-[#00D2FF]/30 bg-gradient-to-b from-[#111926] to-[#111216] p-5">
                <div className="flex items-center gap-2 text-xs font-bold text-[#7DE2FF]">
                  <Sparkles className="h-4 w-4" />
                  Bank Soal {totalBankQuestions.toLocaleString("id-ID")} Soal Super HOTS!
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[#9A9AA8]">
                  Akun Gratis dapat memakai seluruh fitur Drilling (Instan &amp; Sprint lengkap
                  kunci + pembahasan) menggunakan{" "}
                  <strong className="text-emerald-300">220 soal gratis Paket HOTS #01 (2026 &amp; 2027)</strong>.
                  Aktifkan Akses Penuh mulai{" "}
                  <strong className="text-white">{formatRupiah(siteConfig.plans.yearly.price)}</strong>{" "}
                  untuk melatih seluruh{" "}
                  <strong className="text-white">{totalBankQuestions.toLocaleString("id-ID")} soal</strong>{" "}
                  (63 paket termasuk 33 Paket Eksklusif VIP) beserta kunci &amp; cara jawab cepat!
                </p>
                <Link
                  href="/pricing"
                  className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#7DE2FF] hover:text-white"
                >
                  Buka Semua Pembahasan
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            )}
          </aside>
        </div>
      </div>
    );
  }

  // =========================================================================
  // STAGE 3: SUMMARY SCREEN
  // =========================================================================
  if (stage === "summary") {
    return (
      <div className="space-y-6">
        <div className="relative overflow-hidden rounded-3xl border border-white/[0.1] bg-[#121216] p-6 sm:p-8">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 right-0 h-56 w-80 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(0,210,255,0.2),rgba(139,92,246,0.12)_55%,transparent_80%)] blur-3xl"
          />
          <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/35 bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300">
                <Trophy className="h-3.5 w-3.5" />
                Sesi Drilling Selesai
              </span>
              <h1 className="mt-3 text-2xl font-bold text-white sm:text-3xl">
                Akurasi Drilling: {liveStats.accuracy}%
              </h1>
              <p className="mt-1 text-sm text-[#9A9AA8]">
                Skor diperoleh{" "}
                <strong className="text-white">
                  {liveStats.earned} / {liveStats.max} poin
                </strong>{" "}
                • Jawaban poin maksimal:{" "}
                <strong className="text-emerald-300">
                  {liveStats.perfect} dari {questions.length} soal
                </strong>
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => void startDrilling()}
                disabled={loadingStart}
                className="btn-glow inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#00D2FF] to-[#3B82F6] px-5 py-2.5 text-xs font-bold text-[#06090F]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Drilling Lagi (Acak Baru)
              </button>
              <button
                type="button"
                onClick={() => setStage("setup")}
                className="inline-flex items-center gap-2 rounded-xl border border-white/[0.12] bg-white/[0.04] px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/[0.08]"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                Ganti Topik
              </button>
            </div>
          </div>
        </div>

        {/* Summary Breakdown: Unlocked Questions (All for Premium, HOTS #01 Bonus for Free) + Lock Card */}
        {(() => {
          const unlockedQs = questions.filter((q) => {
            const r = checkedMap[q.id];
            return Boolean(r?.explanationUnlocked && r.answerKey && r.bestKey && r.explanation);
          });
          const lockedCount = questions.length - unlockedQs.length;

          return (
            <div className="space-y-5">
              {lockedCount > 0 && (
                <div className="rounded-2xl border border-[#00D2FF]/30 bg-[#121216] p-6 text-center sm:p-8">
                  <div className="mx-auto inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-[#00D2FF]/35 bg-[#00D2FF]/15 text-[#7DE2FF]">
                    <Lock className="h-5 w-5" />
                  </div>
                  <h2 className="mt-4 text-lg font-bold text-white">
                    {lockedCount} Soal dari Paket Lanjutan Menunggu Pembahasannya Dibuka
                  </h2>
                  <p className="mx-auto mt-2 max-w-xl text-xs leading-relaxed text-[#9A9AA8] sm:text-sm">
                    Skor akurasi totalmu sudah terhitung ({liveStats.accuracy}%). Pembahasan gratis
                    terbuka penuh untuk soal dari{" "}
                    <strong className="text-emerald-300">Paket HOTS #01 (2026 &amp; 2027)</strong>;
                    aktifkan Akses Penuh untuk membuka kunci jawaban, Cara Jawab Cepat, Diagram
                    Visual &amp; Video YouTube di seluruh{" "}
                    {totalBankQuestions.toLocaleString("id-ID")} soal!
                  </p>
                  <div className="mt-5 flex justify-center">
                    <Link
                      href="/pricing"
                      className="btn-glow inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#00D2FF] to-[#3B82F6] px-5 py-2.5 text-xs font-bold text-[#06090F]"
                    >
                      Buka Semua Pembahasan (Mulai {formatRupiah(siteConfig.plans.yearly.price)})
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              )}

              {unlockedQs.length > 0 && (
                <div className="space-y-5">
                  <h2 className="text-base font-bold text-white">
                    {isPremium
                      ? `Bedah Hasil & Cara Jawab Cepat (${unlockedQs.length} Soal)`
                      : `Bonus Pembahasan Gratis Paket HOTS #01 (${unlockedQs.length} Soal)`}
                  </h2>
                  {unlockedQs.map((q) => {
                    const res = checkedMap[q.id];
                    if (!res || !res.answerKey || !res.bestKey || !res.explanation) return null;
                    return (
                      <article
                        key={q.id}
                        className="rounded-2xl border border-white/[0.08] bg-[#121216] p-5 sm:p-6"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] pb-3">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded-md bg-[#00D2FF]/15 px-2 py-0.5 font-mono text-xs font-bold text-[#7DE2FF]">
                              #{q.order_number}
                            </span>
                            <span className="rounded-md bg-white/[0.07] px-2 py-0.5 text-xs font-semibold text-white">
                              {q.subtest}
                            </span>
                            <span className="text-xs text-[#9A9AA8]">{q.topic}</span>
                            {res.isFreeBonus && (
                              <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                                Bonus HOTS #01
                              </span>
                            )}
                          </div>
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                              res.isPerfect
                                ? "bg-emerald-500/15 text-emerald-300"
                                : (res.earnedPoints ?? 0) > 0
                                  ? "bg-amber-500/15 text-amber-300"
                                  : "bg-rose-500/15 text-rose-300"
                            }`}
                          >
                            {res.isPerfect ? (
                              <CheckCircle2 className="h-3.5 w-3.5" />
                            ) : (
                              <XCircle className="h-3.5 w-3.5" />
                            )}
                            +{res.earnedPoints ?? 0} / {res.maxPoints ?? 5} Poin
                          </span>
                        </div>

                        {q.image_url && (
                          <div className="mt-4 rounded-xl border border-white/[0.08] bg-[#090C14] p-3">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={q.image_url}
                              alt={`Soal Drilling #${q.order_number}`}
                              onClick={() =>
                                setZoomImage({
                                  src: q.image_url!,
                                  alt: `Ilustrasi Soal #${q.order_number}`,
                                })
                              }
                              className="mx-auto max-h-56 w-full cursor-zoom-in rounded-lg object-contain"
                            />
                          </div>
                        )}

                        <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-[#EFEFF6]">
                          {q.question_text}
                        </p>

                        {q.options.some((o) => Boolean(o.image_url)) ? (
                          <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-5">
                            {q.options.map((opt) => {
                              const isBest = opt.key === res.bestKey;
                              const isPick = opt.key === res.selectedKey;
                              return (
                                <div
                                  key={opt.key}
                                  className={`rounded-xl border p-2 ${
                                    isBest
                                      ? "border-emerald-500/60 bg-emerald-500/10"
                                      : isPick
                                        ? "border-rose-500/60 bg-rose-500/10"
                                        : "border-white/[0.08] bg-[#0B0E16]"
                                  }`}
                                >
                                  <div className="mb-1 flex items-center justify-between text-[10px] font-bold">
                                    <span className="text-white">{opt.key}</span>
                                    {isBest && <span className="text-emerald-300">Kunci</span>}
                                    {isPick && !isBest && <span className="text-rose-300">Pilihanmu</span>}
                                  </div>
                                  {opt.image_url && (
                                    // eslint-disable-next-line @next/next/no-img-element
                                    <img
                                      src={opt.image_url}
                                      alt={`Opsi ${opt.key}`}
                                      onClick={() =>
                                        setZoomImage({
                                          src: opt.image_url!,
                                          alt: `Opsi ${opt.key} — Soal #${q.order_number}`,
                                        })
                                      }
                                      className="aspect-square w-full cursor-zoom-in rounded object-contain"
                                    />
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        ) : (
                          <div className="mt-4 space-y-1.5 text-xs sm:text-sm">
                            {q.options.map((opt) => {
                              const pts = res.answerKey?.[opt.key] ?? 0;
                              const isBest = opt.key === res.bestKey;
                              const isPick = opt.key === res.selectedKey;
                              return (
                                <div
                                  key={opt.key}
                                  className={`flex items-start justify-between gap-2 rounded-xl border px-3 py-2 ${
                                    isBest
                                      ? "border-emerald-500/50 bg-emerald-500/10 text-white"
                                      : isPick
                                        ? "border-rose-500/45 bg-rose-500/10 text-rose-100"
                                        : "border-white/[0.07] bg-white/[0.015] text-[#A4A4B4]"
                                  }`}
                                >
                                  <span>
                                    <strong className="mr-2 font-mono">{opt.key}.</strong>
                                    {opt.text}
                                  </span>
                                  <span className="shrink-0 font-mono text-[11px]">
                                    {isBest ? `Kunci (${pts}pt)` : q.subtest === "TKP" ? `${pts}pt` : ""}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        )}

                        <div className="mt-5 space-y-4">
                          <AnswerComparisonBox
                            subtest={q.subtest}
                            options={q.options}
                            selectedKey={res.selectedKey}
                            bestKey={res.bestKey}
                            answerKey={res.answerKey}
                            explanation={res.explanation}
                          />

                          <RichExplanationCard
                            subtest={q.subtest}
                            orderNumber={q.order_number}
                            bestKey={res.bestKey}
                            answerKey={res.answerKey}
                            explanation={res.explanation}
                            onZoomImage={setZoomImage}
                          />
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })()}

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
      </div>
    );
  }

  // =========================================================================
  // STAGE 2: ACTIVE DRILLING SESSION
  // =========================================================================
  if (!currentQuestion) return null;

  const hasOptionImages = currentQuestion.options.some((o) => Boolean(o.image_url));
  const surfaceClass = isLight
    ? "border-slate-200 bg-white text-slate-900"
    : "border-white/[0.08] bg-[#121216] text-[#F2F2F8]";

  return (
    <div className="space-y-5">
      {/* Top Bar */}
      <div
        className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 py-3.5 sm:px-5 ${surfaceClass}`}
      >
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="rounded-lg bg-[#00D2FF]/15 px-2.5 py-1 font-mono text-xs font-bold text-[#00D2FF]">
            Drilling {currentIdx + 1} / {questions.length}
          </span>
          <span className="rounded-lg bg-purple-500/15 px-2.5 py-1 text-xs font-bold text-purple-300">
            {currentQuestion.subtest}
          </span>
          <span className={`text-xs ${isLight ? "text-slate-500" : "text-[#9A9AA8]"}`}>
            {currentQuestion.topic}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {mode === "instant" && liveStats.checkedCount > 0 && (
            <span className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 font-mono text-xs font-semibold text-emerald-400">
              Akurasi {liveStats.accuracy}% ({liveStats.perfect}/{liveStats.checkedCount})
            </span>
          )}
          {mode === "sprint" && secondsLeft !== null && (
            <span
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 font-mono text-xs font-bold ${
                secondsLeft <= 30
                  ? "border-rose-500/50 bg-rose-500/15 text-rose-400 animate-pulse"
                  : "border-[#00D2FF]/35 bg-[#00D2FF]/10 text-[#7DE2FF]"
              }`}
            >
              <Clock className="h-3.5 w-3.5" />
              {formatTimer(secondsLeft)}
            </span>
          )}
          <FocusAudioToggle compact />
          <button
            type="button"
            onClick={() => setScratchpadOpen(true)}
            title="Buka Kertas Buram Digital"
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium ${
              isLight
                ? "border-slate-200 bg-slate-100 text-slate-700"
                : "border-white/[0.1] bg-white/[0.04] text-[#D0D0DC] hover:border-[#00D2FF]/45 hover:text-[#7DE2FF]"
            }`}
          >
            <PenTool className="h-3.5 w-3.5 text-[#00D2FF]" />
            <span className="hidden sm:inline">Buram</span>
          </button>
          <button
            type="button"
            onClick={() =>
              setTheme((t) => {
                const next = t === "dark" ? "light" : "dark";
                applyAppTheme(next);
                return next;
              })
            }
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium ${
              isLight
                ? "border-slate-200 bg-slate-100 text-slate-700"
                : "border-white/[0.1] bg-white/[0.04] text-[#D0D0DC]"
            }`}
          >
            {isLight ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5 text-amber-300" />}
            <span className="hidden sm:inline">{isLight ? "Gelap" : "CAT Terang"}</span>
          </button>
          <button
            type="button"
            onClick={() => setStage("setup")}
            className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium ${
              isLight
                ? "border-slate-200 text-slate-600 hover:bg-slate-100"
                : "border-white/[0.1] text-[#A4A4B4] hover:text-white"
            }`}
          >
            Keluar
          </button>
        </div>
      </div>

      {/* Progress Dots */}
      <div className="flex flex-wrap gap-1.5">
        {questions.map((q, idx) => {
          const chk = checkedMap[q.id];
          const picked = Boolean(selectedMap[q.id]);
          let cls = "border-white/[0.08] bg-[#121215] text-[#7E7E8E]";
          if (chk) {
            if (!chk.explanationUnlocked) {
              cls = "border-[#00D2FF]/45 bg-[#00D2FF]/15 text-[#7DE2FF]";
            } else {
              cls = chk.isPerfect
                ? "border-emerald-500/50 bg-emerald-500/15 text-emerald-300"
                : (chk.earnedPoints ?? 0) > 0
                  ? "border-amber-500/50 bg-amber-500/15 text-amber-300"
                  : "border-rose-500/50 bg-rose-500/15 text-rose-300";
            }
          } else if (picked) {
            cls = "border-[#00D2FF]/45 bg-[#00D2FF]/15 text-[#7DE2FF]";
          }
          if (idx === currentIdx) {
            cls += " ring-2 ring-[#00D2FF]";
          }
          return (
            <button
              key={q.id}
              type="button"
              onClick={() => setCurrentIdx(idx)}
              className={`flex h-8 w-8 items-center justify-center rounded-lg border font-mono text-xs font-bold transition-all ${cls}`}
            >
              {idx + 1}
            </button>
          );
        })}
      </div>

      {/* Main Question Card */}
      <div className={`rounded-2xl border p-5 sm:p-7 ${surfaceClass}`}>
        <div className="mb-3 flex items-center justify-between text-[11px] opacity-70">
          <span>Bank soal cocok: {totalPool} soal</span>
          <span>Pintasan: A–E pilih · Enter cek/lanjut</span>
        </div>

        {/* Prompt Image (Figural) */}
        {currentQuestion.image_url && (
          <div
            className={`group relative mb-5 overflow-hidden rounded-2xl border p-3 ${
              isLight ? "border-slate-200 bg-slate-100" : "border-white/[0.09] bg-[#090C14]"
            }`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={currentQuestion.image_url}
              alt={`Ilustrasi Soal Drilling #${currentQuestion.order_number}`}
              onClick={() =>
                setZoomImage({
                  src: currentQuestion.image_url!,
                  alt: `Ilustrasi Soal #${currentQuestion.order_number}`,
                })
              }
              className="mx-auto max-h-72 w-full cursor-zoom-in rounded-xl object-contain"
            />
            <button
              type="button"
              onClick={() =>
                setZoomImage({
                  src: currentQuestion.image_url!,
                  alt: `Ilustrasi Soal #${currentQuestion.order_number}`,
                })
              }
              className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-lg border border-white/15 bg-black/65 px-2 py-1 text-[10px] font-semibold text-white"
            >
              <Maximize2 className="h-3 w-3" />
              Perbesar
            </button>
          </div>
        )}

        <p className="whitespace-pre-line text-sm leading-relaxed font-medium sm:text-[15.5px]">
          {currentQuestion.question_text}
        </p>

        {/* Options A-E (Visual Image Grid OR Text) */}
        {hasOptionImages ? (
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {currentQuestion.options.map((opt) => {
              const isSelected = currentSelected === opt.key;
              const isStruck = !currentChecked && (struckOptions[currentQuestion.id] ?? []).includes(opt.key);
              const isBest = currentChecked?.explanationUnlocked ? currentChecked.bestKey === opt.key : false;
              const isWrongPick =
                Boolean(currentChecked?.explanationUnlocked) && isSelected && !currentChecked?.isPerfect;

              let cardCls = isLight
                ? "border-slate-200 bg-white hover:border-sky-300"
                : "border-white/[0.09] bg-white/[0.02] hover:border-white/[0.24]";
              if (isBest) {
                cardCls = "border-emerald-500 bg-emerald-500/12 ring-2 ring-emerald-500/35";
              } else if (isWrongPick) {
                cardCls = "border-rose-500 bg-rose-500/12 ring-2 ring-rose-500/35";
              } else if (isSelected) {
                cardCls = isLight
                  ? "border-sky-500 bg-sky-50 ring-2 ring-sky-500/30"
                  : "border-[#00D2FF] bg-[#00D2FF]/12 ring-2 ring-[#00D2FF]/35";
              }

              return (
                <div
                  key={opt.key}
                  role="button"
                  tabIndex={0}
                  onClick={() => {
                    if (currentChecked) return;
                    setSelectedMap((prev) => ({ ...prev, [currentQuestion.id]: opt.key }));
                  }}
                  onContextMenu={(e) => {
                    if (currentChecked) return;
                    e.preventDefault();
                    toggleStrike(currentQuestion.id, opt.key);
                  }}
                  onKeyDown={(e) => {
                    if ((e.key === "Enter" || e.key === " ") && !currentChecked) {
                      e.preventDefault();
                      setSelectedMap((prev) => ({ ...prev, [currentQuestion.id]: opt.key }));
                    }
                  }}
                  className={`flex cursor-pointer flex-col rounded-2xl border p-2.5 transition-all ${
                    isStruck && !isSelected ? "opacity-40 grayscale" : ""
                  } ${cardCls}`}
                >
                  <div className="mb-2 flex items-center justify-between">
                    <span className="flex h-6 w-6 items-center justify-center rounded-md bg-white/10 font-mono text-xs font-bold">
                      {opt.key}
                    </span>
                    <div className="flex items-center gap-0.5">
                      {!currentChecked && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleStrike(currentQuestion.id, opt.key);
                          }}
                          title="Coret opsi pengecoh"
                          className={`rounded p-1 ${isStruck ? "bg-rose-500/20 text-rose-300" : "opacity-60 hover:opacity-100"}`}
                        >
                          <EyeOff className="h-3.5 w-3.5" />
                        </button>
                      )}
                      {opt.image_url && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setZoomImage({
                              src: opt.image_url!,
                              alt: `Pilihan ${opt.key} — Soal #${currentQuestion.order_number}`,
                            });
                          }}
                          className="rounded p-1 opacity-70 hover:opacity-100"
                        >
                          <Maximize2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                  {opt.image_url && (
                    <div className="overflow-hidden rounded-xl bg-[#090D16] p-1">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={opt.image_url}
                        alt={`Pilihan ${opt.key}`}
                        className="aspect-square w-full rounded-lg object-contain"
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="mt-6 space-y-2.5">
            {currentQuestion.options.map((opt) => {
              const isSelected = currentSelected === opt.key;
              const isStruck = !currentChecked && (struckOptions[currentQuestion.id] ?? []).includes(opt.key);
              const isBest = currentChecked?.explanationUnlocked ? currentChecked.bestKey === opt.key : false;
              const isWrongPick =
                Boolean(currentChecked?.explanationUnlocked) && isSelected && !currentChecked?.isPerfect;
              const pts = currentChecked?.explanationUnlocked
                ? currentChecked.answerKey?.[opt.key]
                : undefined;

              let rowCls = isLight
                ? "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                : "border-white/[0.08] bg-white/[0.02] text-[#C8C8D4] hover:border-white/[0.18]";
              if (isBest) {
                rowCls = "border-emerald-500/60 bg-emerald-500/12 text-white";
              } else if (isWrongPick) {
                rowCls =
                  currentQuestion.subtest === "TKP"
                    ? "border-amber-500/55 bg-amber-500/12 text-amber-100"
                    : "border-rose-500/55 bg-rose-500/12 text-rose-100";
              } else if (isSelected) {
                rowCls = isLight
                  ? "border-sky-500 bg-sky-50 text-slate-950"
                  : "border-[#00D2FF]/60 bg-[#00D2FF]/12 text-white";
              }

              return (
                <div
                  key={opt.key}
                  onContextMenu={(e) => {
                    if (currentChecked) return;
                    e.preventDefault();
                    toggleStrike(currentQuestion.id, opt.key);
                  }}
                  className={`flex items-stretch rounded-xl border transition-all ${
                    isStruck && !isSelected ? "opacity-45" : ""
                  } ${rowCls}`}
                >
                  <button
                    type="button"
                    disabled={Boolean(currentChecked)}
                    onClick={() =>
                      setSelectedMap((prev) => ({ ...prev, [currentQuestion.id]: opt.key }))
                    }
                    className="flex flex-1 items-start justify-between gap-3 px-4 py-3 text-left text-xs leading-relaxed sm:text-sm"
                  >
                    <div className="flex items-start gap-3">
                      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-current/20 font-mono text-xs font-bold">
                        {opt.key}
                      </span>
                      <span className={isStruck && !isSelected ? "line-through" : ""}>
                        {opt.text}
                      </span>
                    </div>
                    {pts !== undefined && (
                      <span className="shrink-0 rounded bg-white/10 px-1.5 py-0.5 font-mono text-[11px] font-bold">
                        {isBest ? `Kunci (${pts}pt)` : currentQuestion.subtest === "TKP" ? `${pts}pt` : ""}
                      </span>
                    )}
                  </button>
                  {!currentChecked && (
                    <button
                      type="button"
                      onClick={() => toggleStrike(currentQuestion.id, opt.key)}
                      title="Coret opsi pengecoh"
                      className={`flex shrink-0 items-center justify-center rounded-r-xl px-2.5 transition-colors ${
                        isStruck ? "bg-rose-500/15 text-rose-400" : "opacity-55 hover:opacity-100"
                      }`}
                    >
                      <EyeOff className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* 3-Step Hint Display Box (before answer is checked) */}
        {mode === "instant" && !currentChecked && hintsByQ[currentQuestion.id] && (
          <div className="mt-4 space-y-2 rounded-xl border border-amber-400/35 bg-amber-500/[0.08] p-3.5 text-xs">
            <div className="flex items-center gap-1.5 font-bold text-amber-200">
              <Lightbulb className="h-3.5 w-3.5 text-amber-300" />
              Petunjuk Bertahap ({hintsByQ[currentQuestion.id].step}/3)
            </div>
            {hintsByQ[currentQuestion.id].lockedMsg ? (
              <p className="text-[#D4D4E0]">{hintsByQ[currentQuestion.id].lockedMsg}</p>
            ) : (
              hintsByQ[currentQuestion.id].clues.map((c, idx) => (
                <p key={idx} className="leading-relaxed text-amber-100/95">
                  {c}
                </p>
              ))
            )}
          </div>
        )}

        {/* Instant Mode Result & RichExplanationCard */}
        {mode === "instant" && currentChecked && (
          <div className="mt-6 space-y-4">
            {currentChecked.explanationUnlocked &&
            currentChecked.explanation &&
            currentChecked.bestKey &&
            currentChecked.answerKey ? (
              <>
                <div
                  className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border px-4 py-3 text-xs font-semibold sm:text-sm ${
                    currentChecked.isPerfect
                      ? "border-emerald-500/40 bg-emerald-500/12 text-emerald-300"
                      : (currentChecked.earnedPoints ?? 0) > 0
                        ? "border-amber-500/40 bg-amber-500/12 text-amber-200"
                        : "border-rose-500/40 bg-rose-500/12 text-rose-200"
                  }`}
                >
                  <span className="inline-flex items-center gap-2">
                    {currentChecked.isPerfect ? (
                      <CheckCircle2 className="h-4 w-4" />
                    ) : (
                      <XCircle className="h-4 w-4" />
                    )}
                    {currentChecked.isPerfect
                      ? "Mantap! Pilihanmu meraih poin maksimal!"
                      : currentQuestion.subtest === "TKP"
                        ? `Pilihanmu meraih +${currentChecked.earnedPoints ?? 0} poin (bisa ditingkatkan ke 5 poin!).`
                        : "Belum tepat — pelajari cara jawab cepatnya agar tidak terkecoh lagi!"}
                    {currentChecked.isFreeBonus && (
                      <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-200">
                        Bonus Gratis HOTS #01
                      </span>
                    )}
                  </span>
                  <span className="font-mono">
                    +{currentChecked.earnedPoints ?? 0} / {currentChecked.maxPoints ?? 5} Poin
                  </span>
                </div>

                <AnswerComparisonBox
                  subtest={currentQuestion.subtest}
                  options={currentQuestion.options}
                  selectedKey={currentChecked.selectedKey}
                  bestKey={currentChecked.bestKey}
                  answerKey={currentChecked.answerKey}
                  explanation={currentChecked.explanation}
                />

                <RichExplanationCard
                  subtest={currentQuestion.subtest}
                  orderNumber={currentQuestion.order_number}
                  bestKey={currentChecked.bestKey}
                  answerKey={currentChecked.answerKey}
                  explanation={currentChecked.explanation}
                  onZoomImage={setZoomImage}
                />

                {/* Bookmark & Catatan Pribadi H-3 */}
                <div className="rounded-xl border border-white/[0.08] bg-[#0B0D14] p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => openNoteEditor(currentQuestion)}
                      className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                        savedNotes[currentQuestion.id]
                          ? "text-amber-300"
                          : "text-[#9A9AA6] hover:text-white"
                      }`}
                    >
                      {savedNotes[currentQuestion.id] ? (
                        <BookmarkCheck className="h-4 w-4 text-amber-300" />
                      ) : (
                        <Bookmark className="h-4 w-4" />
                      )}
                      {savedNotes[currentQuestion.id]
                        ? "Tersimpan di Catatan H-3 (Edit)"
                        : "Simpan Soal & Tulis Catatan H-3"}
                    </button>
                    {savedNotes[currentQuestion.id] && (
                      <button
                        type="button"
                        onClick={() => deleteQuestionNote(currentQuestion.id)}
                        className="text-[11px] text-rose-300 hover:underline"
                      >
                        Hapus Bookmark
                      </button>
                    )}
                  </div>
                  {savedNotes[currentQuestion.id] && editingNoteId !== currentQuestion.id && (
                    <p className="mt-2 text-xs text-amber-100/90">
                      “{savedNotes[currentQuestion.id].note}”
                    </p>
                  )}
                  {editingNoteId === currentQuestion.id && (
                    <div className="mt-2.5 flex flex-col gap-2 sm:flex-row">
                      <input
                        type="text"
                        value={noteDraft}
                        onChange={(e) => setNoteDraft(e.target.value)}
                        placeholder="Tulis pengingat singkat (misal: ingat balik tanda jika dikali minus)..."
                        className="flex-1 rounded-lg border border-white/[0.12] bg-[#12141E] px-3 py-2 text-xs text-white placeholder:text-[#6E6E80] focus:border-[#00D2FF]/60 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => saveQuestionNote(currentQuestion, currentChecked.bestKey!)}
                        className="rounded-lg bg-[#00D2FF] px-3.5 py-2 text-xs font-bold text-[#06090F]"
                      >
                        Simpan
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="flex flex-col justify-between gap-3 rounded-xl border border-[#00D2FF]/25 bg-[#0B101A] p-4 sm:flex-row sm:items-center">
                <div className="flex items-start gap-2.5 text-xs leading-relaxed text-[#B4C2D8]">
                  <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#00D2FF]" />
                  <span>
                    <strong className="text-white">
                      Jawaban dicatat untuk skor akurasi akhir!
                    </strong>{" "}
                    Soal ini berasal dari Paket Lanjutan (pembahasan gratis tersedia di Paket HOTS
                    #01 edisi 2026 &amp; 2027). Aktifkan Akses Penuh untuk langsung melihat kunci,
                    Cara Jawab Cepat, Diagram Visual &amp; Video YouTube di seluruh{" "}
                    {totalBankQuestions.toLocaleString("id-ID")} soal.
                  </span>
                </div>
                <Link
                  href="/pricing"
                  className="inline-flex shrink-0 items-center gap-1 self-start rounded-lg bg-[#00D2FF]/15 px-3 py-1.5 text-[11px] font-bold text-[#7DE2FF] hover:bg-[#00D2FF]/25 sm:self-center"
                >
                  Buka Pembahasan
                  <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            )}
          </div>
        )}

        {/* Navigation / Action Controls */}
        <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-current/10 pt-5">
          <button
            type="button"
            disabled={currentIdx === 0}
            onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2.5 text-xs font-semibold disabled:opacity-40 ${
              isLight
                ? "border-slate-300 bg-white text-slate-700"
                : "border-white/[0.1] bg-white/[0.04] text-white"
            }`}
          >
            <ChevronLeft className="h-4 w-4" />
            Sebelumnya
          </button>

          <div className="flex flex-wrap items-center gap-2.5">
            {mode === "instant" && !currentChecked && (
              <>
                <button
                  type="button"
                  disabled={
                    loadingHint ||
                    (hintsByQ[currentQuestion.id]?.step ?? 0) >= 3 ||
                    Boolean(hintsByQ[currentQuestion.id]?.lockedMsg)
                  }
                  onClick={() => void requestNextHint(currentQuestion.id)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400/40 bg-amber-500/12 px-3.5 py-2.5 text-xs font-bold text-amber-200 hover:bg-amber-500/20 disabled:opacity-40"
                >
                  {loadingHint ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Lightbulb className="h-3.5 w-3.5" />
                  )}
                  {(hintsByQ[currentQuestion.id]?.step ?? 0) === 0
                    ? "Clue 1/3"
                    : (hintsByQ[currentQuestion.id]?.step ?? 0) === 1
                      ? "50:50 (2/3)"
                      : (hintsByQ[currentQuestion.id]?.step ?? 0) === 2
                        ? "Rumus (3/3)"
                        : "Clue Habis"}
                </button>
                <button
                  type="button"
                  disabled={!currentSelected || checking}
                  onClick={() => void checkSingleInstant()}
                  className="btn-glow inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-400 to-[#00D2FF] px-5 py-2.5 text-xs font-bold text-[#06090F] disabled:opacity-40"
                >
                  {checking ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <CheckCircle2 className="h-4 w-4" />
                  )}
                  Periksa Jawaban
                </button>
              </>
            )}

            {currentIdx < questions.length - 1 ? (
              <button
                type="button"
                onClick={() => setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))}
                className="btn-glow inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#00D2FF] to-[#3B82F6] px-5 py-2.5 text-xs font-bold text-[#06090F]"
              >
                Soal Berikutnya
                <ChevronRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                disabled={checking}
                onClick={() => void finishDrilling()}
                className="btn-glow inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-400 to-[#00D2FF] px-5 py-2.5 text-xs font-bold text-[#06090F]"
              >
                {checking ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Trophy className="h-4 w-4" />
                )}
                Selesai &amp; Lihat Rekap
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Lightbox Modal */}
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
      <ScratchpadModal
        open={scratchpadOpen}
        onClose={() => setScratchpadOpen(false)}
        questionLabel={`Kertas Buram Drilling — Soal #${currentIdx + 1} (${currentQuestion.subtest})`}
      />
    </div>
  );
}
