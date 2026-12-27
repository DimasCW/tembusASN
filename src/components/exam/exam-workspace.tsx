"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  AlignJustify,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  CloudCheck,
  EyeOff,
  Flag,
  Grid2x2,
  Loader2,
  Maximize,
  Maximize2,
  Minimize,
  Moon,
  PenTool,
  Send,
  Sun,
  Trash2,
  X,
} from "lucide-react";
import { ScratchpadModal } from "@/components/exam/scratchpad-modal";
import { applyAppTheme, readStoredTheme } from "@/components/ui/theme-toggle";
import type { DraftAnswersMap } from "@/lib/exam/attempt-store";
import { recordDailyPracticeIncrement } from "@/lib/learning/notes-client";
import type { OptionKey, PublicQuestion, SubtestType } from "@/lib/types/database";

interface ExamWorkspaceProps {
  attemptId: string;
  packageTitle: string;
  expiresAt: string;
  questions: PublicQuestion[];
  initialDraft: DraftAnswersMap;
  participantName: string;
}

function formatCountdown(secondsLeft: number): string {
  const safe = Math.max(0, Math.floor(secondsLeft));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  return [hrs, mins, secs].map((n) => String(n).padStart(2, "0")).join(":");
}

export function ExamWorkspace({
  attemptId,
  packageTitle,
  expiresAt,
  questions,
  initialDraft,
  participantName,
}: ExamWorkspaceProps) {
  const router = useRouter();
  const storageKey = `tembusasn_draft_${attemptId}`;

  // Load merged answers from initialDraft + localStorage (zero data loss on refresh)
  const [answers, setAnswers] = useState<DraftAnswersMap>(() => {
    if (typeof window === "undefined") return initialDraft;
    try {
      const saved = window.localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved) as DraftAnswersMap;
        return { ...initialDraft, ...parsed };
      }
    } catch {
      // ignore corrupted localStorage
    }
    return initialDraft;
  });

  const [currentIndex, setCurrentIndex] = useState(0);
  const [subtestFilter, setSubtestFilter] = useState<"ALL" | SubtestType>("ALL");
  const [subtestOrder, setSubtestOrder] = useState<"default" | "tkp_first" | "tiu_first">(() => {
    if (typeof window === "undefined") return "default";
    const saved = window.localStorage.getItem("tembusasn_exam_subtest_order");
    return saved === "tkp_first" || saved === "tiu_first" ? saved : "default";
  });

  const orderedQuestions = useMemo(() => {
    if (subtestOrder === "default") return questions;
    const rank: Record<SubtestType, number> =
      subtestOrder === "tkp_first"
        ? { TKP: 0, TWK: 1, TIU: 2 }
        : { TIU: 0, TWK: 1, TKP: 2 };
    return [...questions].sort((a, b) => {
      if (rank[a.subtest] !== rank[b.subtest]) return rank[a.subtest] - rank[b.subtest];
      return a.order_number - b.order_number;
    });
  }, [questions, subtestOrder]);

  function changeSubtestOrder(nextOrder: "default" | "tkp_first" | "tiu_first") {
    setSubtestOrder(nextOrder);
    setCurrentIndex(0);
    try {
      window.localStorage.setItem("tembusasn_exam_subtest_order", nextOrder);
    } catch {
      // ignore
    }
  }
  const [theme, setTheme] = useState<"dark" | "light">(() => {
    if (typeof window === "undefined") return "light";
    const saved = window.localStorage.getItem("tembusasn_exam_theme_v2");
    if (saved === "light" || saved === "dark") return saved;
    return readStoredTheme();
  });
  const [fontSize, setFontSize] = useState<"sm" | "base" | "lg">("base");
  const [comfortableSpacing, setComfortableSpacing] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [scratchpadOpen, setScratchpadOpen] = useState(false);
  const [struckOptions, setStruckOptions] = useState<Record<string, OptionKey[]>>({});
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [zoomImage, setZoomImage] = useState<{ src: string; alt: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [syncStatus, setSyncStatus] = useState<"local" | "syncing" | "synced">("local");
  const [secondsLeft, setSecondsLeft] = useState<number>(() =>
    Math.max(0, Math.floor((new Date(expiresAt).getTime() - Date.now()) / 1000))
  );

  const answersRef = useRef<DraftAnswersMap>(answers);
  const dirtyRef = useRef(false);
  const autoSubmittedRef = useRef(false);
  const questionEnteredAtRef = useRef<number>(0);
  const activeQuestionIdRef = useRef<string>(questions[0]?.id ?? "");

  /** Catat durasi detik yang dihabiskan pada soal aktif (untuk Radar Waktu Per Soal) */
  const flushActiveQuestionTime = useCallback((): DraftAnswersMap => {
    const qId = activeQuestionIdRef.current;
    const now = Date.now();
    const enteredAt = questionEnteredAtRef.current;
    questionEnteredAtRef.current = now;
    if (!qId || enteredAt <= 0) return answersRef.current;
    const deltaSec = Math.min(600, Math.max(0, Math.round((now - enteredAt) / 1000)));
    if (deltaSec <= 0) return answersRef.current;

    const prevEntry = answersRef.current[qId] ?? { selectedKey: null, isFlagged: false };
    const updated: DraftAnswersMap = {
      ...answersRef.current,
      [qId]: {
        ...prevEntry,
        timeSpentSec: (prevEntry.timeSpentSec ?? 0) + deltaSec,
      },
    };
    answersRef.current = updated;
    dirtyRef.current = true;
    return updated;
  }, []);

  useEffect(() => {
    const nextQId = orderedQuestions[currentIndex]?.id ?? "";
    if (activeQuestionIdRef.current && activeQuestionIdRef.current !== nextQId) {
      const updated = flushActiveQuestionTime();
      setAnswers(updated);
    }
    activeQuestionIdRef.current = nextQId;
    questionEnteredAtRef.current = Date.now();
  }, [currentIndex, orderedQuestions, flushActiveQuestionTime]);

  useEffect(() => {
    answersRef.current = answers;
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(answers));
    } catch {
      // ignore storage quota error
    }
  }, [answers, storageKey]);

  const isLight = theme === "light";

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  function toggleFullscreen() {
    if (typeof document === "undefined") return;
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }

  function toggleTheme() {
    setTheme((prev) => {
      const next = prev === "dark" ? "light" : "dark";
      applyAppTheme(next);
      return next;
    });
  }

  // Periodic background draft sync (hemat query untuk 1.000+ peserta serentak)
  const syncDraftToServer = useCallback(async () => {
    if (!dirtyRef.current || submitting) return;
    dirtyRef.current = false;
    setSyncStatus("syncing");
    try {
      const res = await fetch(`/api/attempts/${attemptId}/draft`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ draftAnswers: answersRef.current }),
      });
      if (res.ok) {
        setSyncStatus("synced");
      }
    } catch {
      dirtyRef.current = true;
      setSyncStatus("local");
    }
  }, [attemptId, submitting]);

  useEffect(() => {
    // Jitter acak 35-55 detik agar 1.000 peserta tidak hit server di detik yang persis sama
    const intervalMs = 35_000 + Math.floor(Math.random() * 20_000);
    const id = window.setInterval(() => {
      void syncDraftToServer();
    }, intervalMs);

    const handleVisibility = () => {
      if (document.visibilityState === "hidden") {
        void syncDraftToServer();
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [syncDraftToServer]);

  const handleSubmitExam = useCallback(async () => {
    if (submitting) return;
    setSubmitting(true);
    const finalAnswers = flushActiveQuestionTime();
    try {
      const res = await fetch(`/api/attempts/${attemptId}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers: finalAnswers }),
      });
      const data = (await res.json()) as { resultUrl?: string };
      recordDailyPracticeIncrement(10);
      try {
        window.localStorage.removeItem(storageKey);
      } catch {
        // ignore
      }
      router.replace(data.resultUrl ?? `/result/${attemptId}`);
    } catch {
      setSubmitting(false);
    }
  }, [attemptId, flushActiveQuestionTime, router, storageKey, submitting]);

  // Live countdown timer from server expiresAt + auto-submit at 00:00:00
  useEffect(() => {
    const tick = () => {
      const remaining = Math.max(
        0,
        Math.floor((new Date(expiresAt).getTime() - Date.now()) / 1000)
      );
      setSecondsLeft(remaining);
      if (remaining === 0 && !autoSubmittedRef.current) {
        autoSubmittedRef.current = true;
        void handleSubmitExam();
      }
    };

    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [expiresAt, handleSubmitExam]);

  const currentQuestion = orderedQuestions[currentIndex] ?? orderedQuestions[0];
  const currentEntry = answers[currentQuestion.id] ?? {
    selectedKey: null,
    isFlagged: false,
  };

  const selectOption = useCallback(
    (key: OptionKey) => {
      dirtyRef.current = true;
      setSyncStatus("local");
      setStruckOptions((prev) => {
        const list = prev[currentQuestion.id];
        if (!list || !list.includes(key)) return prev;
        return { ...prev, [currentQuestion.id]: list.filter((k) => k !== key) };
      });
      setAnswers((prev) => ({
        ...prev,
        [currentQuestion.id]: {
          selectedKey: key,
          isFlagged: prev[currentQuestion.id]?.isFlagged ?? false,
          timeSpentSec: prev[currentQuestion.id]?.timeSpentSec,
        },
      }));
    },
    [currentQuestion.id]
  );

  const toggleStrike = useCallback(
    (key: OptionKey) => {
      setStruckOptions((prev) => {
        const cur = prev[currentQuestion.id] ?? [];
        const exists = cur.includes(key);
        return {
          ...prev,
          [currentQuestion.id]: exists ? cur.filter((k) => k !== key) : [...cur, key],
        };
      });
    },
    [currentQuestion.id]
  );

  const clearOption = useCallback(() => {
    dirtyRef.current = true;
    setSyncStatus("local");
    setAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: {
        selectedKey: null,
        isFlagged: prev[currentQuestion.id]?.isFlagged ?? false,
        timeSpentSec: prev[currentQuestion.id]?.timeSpentSec,
      },
    }));
  }, [currentQuestion.id]);

  const toggleFlag = useCallback(() => {
    dirtyRef.current = true;
    setSyncStatus("local");
    setAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: {
        selectedKey: prev[currentQuestion.id]?.selectedKey ?? null,
        isFlagged: !(prev[currentQuestion.id]?.isFlagged ?? false),
        timeSpentSec: prev[currentQuestion.id]?.timeSpentSec,
      },
    }));
  }, [currentQuestion.id]);

  // Keyboard shortcuts (A-E, ArrowLeft/Right, R)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && zoomImage) {
        setZoomImage(null);
        return;
      }
      if (confirmOpen || mobileNavOpen || submitting || zoomImage || scratchpadOpen) return;
      const target = e.target as HTMLElement | null;
      if (target && ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)) return;

      const upper = e.key.toUpperCase();
      if (["A", "B", "C", "D", "E"].includes(upper)) {
        selectOption(upper as OptionKey);
      } else if (e.key === "ArrowRight") {
        setCurrentIndex((idx) => Math.min(questions.length - 1, idx + 1));
      } else if (e.key === "ArrowLeft") {
        setCurrentIndex((idx) => Math.max(0, idx - 1));
      } else if (upper === "R") {
        toggleFlag();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [confirmOpen, mobileNavOpen, submitting, zoomImage, scratchpadOpen, questions.length, selectOption, toggleFlag]);

  const stats = useMemo(() => {
    let answered = 0;
    let flagged = 0;
    for (const q of questions) {
      const entry = answers[q.id];
      if (entry?.selectedKey) answered += 1;
      if (entry?.isFlagged) flagged += 1;
    }
    return {
      answered,
      flagged,
      unanswered: questions.length - answered,
    };
  }, [questions, answers]);

  const filteredNavQuestions = useMemo(() => {
    return orderedQuestions
      .map((q, index) => ({ q, index }))
      .filter(({ q }) => subtestFilter === "ALL" || q.subtest === subtestFilter);
  }, [orderedQuestions, subtestFilter]);

  const timerTone =
    secondsLeft <= 120
      ? "border-rose-500/50 bg-rose-500/15 text-rose-400 animate-pulse"
      : secondsLeft <= 300
        ? "border-amber-500/50 bg-amber-500/15 text-amber-400"
        : isLight
          ? "border-sky-300 bg-sky-50 text-sky-800"
          : "border-[#00D2FF]/30 bg-[#00D2FF]/10 text-[#7DE2FF]";

  const leadingClass = comfortableSpacing ? "leading-loose tracking-[0.01em]" : "leading-relaxed";
  const textSizeClass =
    fontSize === "lg"
      ? `text-base sm:text-lg ${leadingClass}`
      : fontSize === "sm"
        ? `text-xs sm:text-sm ${leadingClass}`
        : `text-sm sm:text-[15px] ${leadingClass}`;

  const surfaceClass = isLight
    ? "bg-white border-slate-200 text-slate-900"
    : "bg-[#121215] border-white/[0.08] text-[#F4F4F6]";

  const mutedTextClass = isLight ? "text-slate-500" : "text-[#8E8E9E]";

  function renderNavPanel(onSelectQuestion?: () => void) {
    return (
      <div className="flex h-full flex-col justify-between">
        <div>
          <div className="flex items-center justify-between">
            <span className={`text-xs font-semibold uppercase tracking-wider ${mutedTextClass}`}>
              Navigasi Soal
            </span>
            <span className="text-xs font-semibold text-emerald-500">
              {stats.answered}/{questions.length} Terjawab
            </span>
          </div>

          {/* Progress Bar */}
          <div
            className={`mt-2.5 h-1.5 overflow-hidden rounded-full ${
              isLight ? "bg-slate-200" : "bg-white/[0.07]"
            }`}
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#00D2FF] to-emerald-400 transition-all duration-300"
              style={{ width: `${(stats.answered / questions.length) * 100}%` }}
            />
          </div>

          {/* Preset Urutan Pengerjaan Subtes */}
          <div className="mt-3.5">
            <span className={`block text-[10px] font-semibold uppercase tracking-wider ${mutedTextClass}`}>
              Urutan Pengerjaan
            </span>
            <div className="mt-1.5 grid grid-cols-3 gap-1 text-[10.5px] font-semibold">
              {(
                [
                  { id: "default", label: "TWK→TIU→TKP" },
                  { id: "tkp_first", label: "TKP Dulu" },
                  { id: "tiu_first", label: "TIU Dulu" },
                ] as const
              ).map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => changeSubtestOrder(preset.id)}
                  className={`rounded-lg border px-1.5 py-1.5 transition-colors ${
                    subtestOrder === preset.id
                      ? isLight
                        ? "border-sky-500 bg-sky-50 text-sky-800"
                        : "border-[#00D2FF]/50 bg-[#00D2FF]/15 text-[#7DE2FF]"
                      : isLight
                        ? "border-slate-200 bg-slate-50 text-slate-600"
                        : "border-white/[0.08] bg-[#0B0B0E] text-[#8C8C9A] hover:text-white"
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* Subtest Quick Filter */}
          <div
            className={`mt-4 grid grid-cols-4 gap-1 rounded-xl border p-1 text-[11px] font-semibold ${
              isLight
                ? "border-slate-200 bg-slate-100"
                : "border-white/[0.08] bg-[#0B0B0E]"
            }`}
          >
            {(["ALL", "TWK", "TIU", "TKP"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setSubtestFilter(tab)}
                className={`rounded-lg py-1.5 transition-colors ${
                  subtestFilter === tab
                    ? isLight
                      ? "bg-white text-slate-900 shadow-sm"
                      : "bg-[#00D2FF]/15 text-[#7DE2FF]"
                    : isLight
                      ? "text-slate-500 hover:text-slate-900"
                      : "text-[#8C8C9A] hover:text-white"
                }`}
              >
                {tab === "ALL" ? "Semua" : tab}
              </button>
            ))}
          </div>

          {/* Number Grid */}
          <div className="mt-4 grid max-h-[340px] grid-cols-5 gap-1.5 overflow-y-auto pr-0.5 sm:grid-cols-6">
            {filteredNavQuestions.map(({ q, index }) => {
              const entry = answers[q.id];
              const isActive = index === currentIndex;
              const isFlagged = Boolean(entry?.isFlagged);
              const isAnswered = Boolean(entry?.selectedKey);

              let cellStyle = isLight
                ? "border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300"
                : "border-white/[0.08] bg-white/[0.02] text-[#7E7E8E] hover:border-white/[0.18]";

              if (isFlagged) {
                cellStyle = isLight
                  ? "border-amber-400 bg-amber-100 text-amber-800"
                  : "border-amber-500/45 bg-amber-500/15 text-amber-300";
              } else if (isAnswered) {
                cellStyle = isLight
                  ? "border-emerald-400 bg-emerald-100 text-emerald-800"
                  : "border-emerald-500/35 bg-emerald-500/15 text-emerald-300";
              }

              if (isActive) {
                cellStyle += isLight
                  ? " ring-2 ring-sky-500 border-sky-500"
                  : " ring-2 ring-[#00D2FF] border-[#00D2FF]";
              }

              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => {
                    setCurrentIndex(index);
                    onSelectQuestion?.();
                  }}
                  className={`flex h-9 items-center justify-center rounded-lg border font-mono text-xs font-bold transition-all ${cellStyle}`}
                >
                  {q.order_number}
                </button>
              );
            })}
          </div>
        </div>

        {/* Legend & Summary */}
        <div
          className={`mt-5 space-y-2 border-t pt-4 text-[11px] ${
            isLight ? "border-slate-200 text-slate-600" : "border-white/[0.08] text-[#8E8E9E]"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-emerald-400" />
              Terjawab
            </span>
            <strong className={isLight ? "text-slate-900" : "text-white"}>{stats.answered}</strong>
          </div>
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-amber-400" />
              Ragu-ragu
            </span>
            <strong className={isLight ? "text-slate-900" : "text-white"}>{stats.flagged}</strong>
          </div>
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5">
              <span
                className={`h-2.5 w-2.5 rounded-sm ${
                  isLight ? "bg-slate-300" : "bg-white/20"
                }`}
              />
              Belum dijawab
            </span>
            <strong className={isLight ? "text-slate-900" : "text-white"}>
              {stats.unanswered}
            </strong>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`min-h-screen transition-colors duration-200 ${
        isLight ? "bg-[#F4F6FA] text-slate-900" : "bg-[#0A0A0C] text-[#F4F4F6]"
      }`}
    >
      {/* Sticky CAT Exam Top Header */}
      <header
        className={`sticky top-0 z-30 border-b backdrop-blur-md ${
          isLight
            ? "border-slate-200 bg-white/90"
            : "border-white/[0.08] bg-[#0D0D11]/90"
        }`}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="min-w-0">
            <p className="truncate text-sm font-bold">{packageTitle}</p>
            <p className={`truncate text-[11px] ${mutedTextClass}`}>
              Peserta: {participantName}
            </p>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5">
            {/* Server Countdown Timer */}
            <div
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 font-mono text-xs font-bold sm:text-sm ${timerTone}`}
            >
              <Clock className="h-3.5 w-3.5" />
              <span>{formatCountdown(secondsLeft)}</span>
            </div>

            {/* Font Size Control */}
            <div
              className={`hidden items-center rounded-xl border p-0.5 text-xs sm:inline-flex ${
                isLight ? "border-slate-200 bg-slate-100" : "border-white/[0.08] bg-white/[0.03]"
              }`}
            >
              <button
                type="button"
                onClick={() =>
                  setFontSize((s) => (s === "lg" ? "base" : s === "base" ? "sm" : "sm"))
                }
                title="Perkecil teks"
                className="rounded-lg px-2 py-1 font-semibold hover:bg-black/5"
              >
                A-
              </button>
              <button
                type="button"
                onClick={() =>
                  setFontSize((s) => (s === "sm" ? "base" : s === "base" ? "lg" : "lg"))
                }
                title="Perbesar teks"
                className="rounded-lg px-2 py-1 font-semibold hover:bg-black/5"
              >
                A+
              </button>
            </div>

            {/* Kertas Buram Digital (Scratchpad) */}
            <button
              type="button"
              onClick={() => setScratchpadOpen(true)}
              title="Buka Kertas Buram Digital (coret-coret hitung cepat)"
              className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-2 text-xs font-medium transition-colors ${
                isLight
                  ? "border-slate-200 bg-slate-100 text-slate-700 hover:bg-slate-200"
                  : "border-white/[0.1] bg-white/[0.04] text-[#D0D0DC] hover:border-[#00D2FF]/45 hover:text-[#7DE2FF]"
              }`}
            >
              <PenTool className="h-3.5 w-3.5 text-[#00D2FF]" />
              <span className="hidden xl:inline">Buram</span>
            </button>

            {/* Comfortable Line Spacing Toggle */}
            <button
              type="button"
              onClick={() => setComfortableSpacing((v) => !v)}
              title={comfortableSpacing ? "Spasi Baris Normal" : "Spasi Baris Lega (Anti-Lelah)"}
              className={`hidden items-center gap-1 rounded-xl border px-2.5 py-2 text-xs font-medium transition-colors md:inline-flex ${
                comfortableSpacing
                  ? "border-[#00D2FF]/50 bg-[#00D2FF]/15 text-[#7DE2FF]"
                  : isLight
                    ? "border-slate-200 bg-slate-100 text-slate-700 hover:bg-slate-200"
                    : "border-white/[0.1] bg-white/[0.04] text-[#D0D0DC] hover:bg-white/[0.08]"
              }`}
            >
              <AlignJustify className="h-3.5 w-3.5" />
            </button>

            {/* Fullscreen Focus Mode Toggle */}
            <button
              type="button"
              onClick={toggleFullscreen}
              title={isFullscreen ? "Keluar Mode Layar Penuh" : "Mode Fokus Layar Penuh"}
              className={`hidden items-center gap-1 rounded-xl border px-2.5 py-2 text-xs font-medium transition-colors sm:inline-flex ${
                isFullscreen
                  ? "border-emerald-500/45 bg-emerald-500/15 text-emerald-300"
                  : isLight
                    ? "border-slate-200 bg-slate-100 text-slate-700 hover:bg-slate-200"
                    : "border-white/[0.1] bg-white/[0.04] text-[#D0D0DC] hover:bg-white/[0.08]"
              }`}
            >
              {isFullscreen ? <Minimize className="h-3.5 w-3.5" /> : <Maximize className="h-3.5 w-3.5" />}
            </button>

            {/* Dark / Light CAT BKN Mode Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              title={isLight ? "Ganti ke Mode Gelap" : "Ganti ke Mode Terang CAT BKN"}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-2 text-xs font-medium transition-colors ${
                isLight
                  ? "border-slate-200 bg-slate-100 text-slate-700 hover:bg-slate-200"
                  : "border-white/[0.1] bg-white/[0.04] text-[#D0D0DC] hover:bg-white/[0.08]"
              }`}
            >
              {isLight ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5 text-amber-300" />}
              <span className="hidden md:inline">
                {isLight ? "Mode Gelap" : "CAT Terang"}
              </span>
            </button>

            {/* Mobile Nav Grid Button */}
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-2 text-xs font-semibold lg:hidden ${
                isLight
                  ? "border-slate-200 bg-slate-100 text-slate-800"
                  : "border-white/[0.1] bg-white/[0.04] text-white"
              }`}
            >
              <Grid2x2 className="h-4 w-4" />
              <span>
                {currentIndex + 1}/{questions.length}
              </span>
            </button>

            {/* Finish Exam Button */}
            <button
              type="button"
              onClick={() => setConfirmOpen(true)}
              className="btn-glow inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#00D2FF] to-[#3B82F6] px-3.5 py-2 text-xs font-semibold text-[#06090F] transition-all hover:brightness-110 sm:px-4"
            >
              <Send className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Selesai Ujian</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main CAT Split Layout */}
      <main className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-6 sm:px-6 lg:grid-cols-12">
        {/* Left: Question Panel */}
        <section className={`rounded-2xl border p-5 sm:p-7 lg:col-span-8 ${surfaceClass}`}>
          {/* Question Meta Header */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-current/10 pb-4">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`rounded-lg px-2.5 py-1 font-mono text-xs font-bold ${
                  isLight
                    ? "bg-sky-100 text-sky-800"
                    : "border border-[#00D2FF]/35 bg-[#00D2FF]/15 text-[#7DE2FF]"
                }`}
              >
                Soal No. {currentQuestion.order_number} / {questions.length}
              </span>
              <span
                className={`rounded-lg px-2.5 py-1 text-xs font-bold ${
                  currentQuestion.subtest === "TWK"
                    ? isLight
                      ? "bg-blue-100 text-blue-800"
                      : "bg-blue-500/15 text-blue-300"
                    : currentQuestion.subtest === "TIU"
                      ? isLight
                        ? "bg-purple-100 text-purple-800"
                        : "bg-purple-500/15 text-purple-300"
                      : isLight
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-emerald-500/15 text-emerald-300"
                }`}
              >
                {currentQuestion.subtest}
              </span>
              <span className={`text-xs ${mutedTextClass}`}>{currentQuestion.topic}</span>
            </div>

            <span className={`inline-flex items-center gap-1.5 text-[11px] ${mutedTextClass}`}>
              <CloudCheck className="h-3.5 w-3.5 text-emerald-500" />
              {syncStatus === "syncing"
                ? "Menyinkronkan..."
                : syncStatus === "synced"
                  ? "Tersimpan di server"
                  : "Tersimpan otomatis"}
            </span>
          </div>

          {/* Optional Question Image / Figural Diagram */}
          {currentQuestion.image_url && (
            <div
              className={`group relative mt-5 overflow-hidden rounded-2xl border p-3 sm:p-4 ${
                isLight ? "border-slate-200 bg-slate-100/80" : "border-white/[0.09] bg-[#090C14]"
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={currentQuestion.image_url}
                alt={`Ilustrasi Soal Nomor ${currentQuestion.order_number}`}
                onClick={() =>
                  setZoomImage({
                    src: currentQuestion.image_url!,
                    alt: `Ilustrasi Soal Nomor ${currentQuestion.order_number}`,
                  })
                }
                className="mx-auto max-h-72 w-full cursor-zoom-in rounded-xl object-contain"
              />
              <button
                type="button"
                onClick={() =>
                  setZoomImage({
                    src: currentQuestion.image_url!,
                    alt: `Ilustrasi Soal Nomor ${currentQuestion.order_number}`,
                  })
                }
                title="Perbesar gambar soal"
                className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-lg border border-white/15 bg-black/65 px-2 py-1 text-[10px] font-semibold text-white opacity-80 backdrop-blur-sm transition-opacity hover:opacity-100"
              >
                <Maximize2 className="h-3 w-3" />
                Perbesar
              </button>
            </div>
          )}

          {/* Question Stem */}
          <p className={`mt-5 whitespace-pre-line font-medium ${textSizeClass}`}>
            {currentQuestion.question_text}
          </p>

          {/* Answer Options A-E (Visual Image Grid for Figural OR Clean Text List) */}
          <div className="mt-5 flex items-center justify-between text-[11px] opacity-70">
            <span>Pilih satu jawaban terbaik</span>
            <span className="inline-flex items-center gap-1">
              <EyeOff className="h-3 w-3" />
              Klik ikon coret / klik kanan untuk eliminasi pengecoh
            </span>
          </div>
          {currentQuestion.options.some((o) => Boolean(o.image_url)) ? (
            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              {currentQuestion.options.map((opt) => {
                const isSelected = currentEntry.selectedKey === opt.key;
                const isStruck = (struckOptions[currentQuestion.id] ?? []).includes(opt.key);
                return (
                  <div
                    key={opt.key}
                    role="button"
                    tabIndex={0}
                    onClick={() => selectOption(opt.key)}
                    onContextMenu={(e) => {
                      e.preventDefault();
                      toggleStrike(opt.key);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        selectOption(opt.key);
                      }
                    }}
                    className={`group relative flex cursor-pointer flex-col rounded-2xl border p-2.5 text-left transition-all ${
                      isStruck && !isSelected ? "opacity-40 grayscale" : ""
                    } ${
                      isSelected
                        ? isLight
                          ? "border-sky-500 bg-sky-50 ring-2 ring-sky-500/35 shadow-sm"
                          : "border-[#00D2FF] bg-[#00D2FF]/12 ring-2 ring-[#00D2FF]/35 shadow-[0_0_26px_-10px_rgba(0,210,255,0.65)]"
                        : isLight
                          ? "border-slate-200 bg-white hover:border-sky-300 hover:bg-slate-50"
                          : "border-white/[0.09] bg-white/[0.02] hover:border-white/[0.24] hover:bg-white/[0.05]"
                    }`}
                  >
                    <div className="mb-2 flex items-center justify-between">
                      <span
                        className={`flex h-7 w-7 items-center justify-center rounded-lg font-mono text-xs font-bold ${
                          isSelected
                            ? isLight
                              ? "bg-sky-600 text-white"
                              : "bg-[#00D2FF] text-[#06090F]"
                            : isLight
                              ? "border border-slate-300 bg-slate-100 text-slate-700"
                              : "border border-white/15 bg-white/[0.06] text-[#B8B8C8]"
                        }`}
                      >
                        {opt.key}
                      </span>
                      <div className="flex items-center gap-0.5">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleStrike(opt.key);
                          }}
                          title={isStruck ? "Batalkan coret opsi" : "Coret opsi pengecoh"}
                          className={`rounded-md p-1 transition-colors ${
                            isStruck
                              ? "bg-rose-500/20 text-rose-300"
                              : isLight
                                ? "text-slate-400 hover:bg-slate-200 hover:text-slate-800"
                                : "text-[#7A7A8C] hover:bg-white/10 hover:text-white"
                          }`}
                        >
                          <EyeOff className="h-3.5 w-3.5" />
                        </button>
                        {opt.image_url && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setZoomImage({
                                src: opt.image_url!,
                                alt: `Pilihan ${opt.key} - Soal Nomor ${currentQuestion.order_number}`,
                              });
                            }}
                            title={`Perbesar Gambar ${opt.key}`}
                            className={`rounded-md p-1 transition-colors ${
                              isLight
                                ? "text-slate-400 hover:bg-slate-200 hover:text-slate-800"
                                : "text-[#7A7A8C] hover:bg-white/10 hover:text-white"
                            }`}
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
                          className="aspect-square w-full rounded-lg object-contain transition-transform duration-200 group-hover:scale-[1.03]"
                        />
                      </div>
                    )}
                    <span
                      className={`mt-2 text-center text-[11px] font-semibold ${
                        isStruck && !isSelected ? "line-through" : ""
                      } ${
                        isSelected
                          ? isLight
                            ? "text-sky-700"
                            : "text-[#7DE2FF]"
                          : mutedTextClass
                      }`}
                    >
                      {opt.text}
                    </span>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="mt-3 space-y-2.5">
              {currentQuestion.options.map((opt) => {
                const isSelected = currentEntry.selectedKey === opt.key;
                const isStruck = (struckOptions[currentQuestion.id] ?? []).includes(opt.key);
                return (
                  <div
                    key={opt.key}
                    onContextMenu={(e) => {
                      e.preventDefault();
                      toggleStrike(opt.key);
                    }}
                    className={`flex items-stretch gap-1.5 rounded-xl border transition-all ${
                      isStruck && !isSelected ? "opacity-50" : ""
                    } ${
                      isSelected
                        ? isLight
                          ? "border-sky-500 bg-sky-50 text-slate-950 shadow-sm"
                          : "border-[#00D2FF]/60 bg-[#00D2FF]/10 text-white shadow-[0_0_24px_-10px_rgba(0,210,255,0.55)]"
                        : isLight
                          ? "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
                          : "border-white/[0.08] bg-white/[0.02] text-[#C8C8D4] hover:border-white/[0.18] hover:bg-white/[0.04]"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => selectOption(opt.key)}
                      className={`flex flex-1 items-start gap-3.5 px-4 py-3.5 text-left ${textSizeClass}`}
                    >
                      <span
                        className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-xs font-bold ${
                          isSelected
                            ? isLight
                              ? "bg-sky-600 text-white"
                              : "bg-[#00D2FF] text-[#06090F]"
                            : isLight
                              ? "border border-slate-300 bg-slate-100 text-slate-700"
                              : "border border-white/15 bg-white/[0.05] text-[#9A9AA6]"
                        }`}
                      >
                        {opt.key}
                      </span>
                      <span className={`flex-1 ${isStruck && !isSelected ? "line-through" : ""}`}>
                        {opt.text}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleStrike(opt.key)}
                      title={isStruck ? "Batalkan coret opsi" : "Coret opsi pengecoh"}
                      aria-label={`Coret opsi ${opt.key}`}
                      className={`flex shrink-0 items-center justify-center rounded-r-xl px-3 transition-colors ${
                        isStruck
                          ? "bg-rose-500/15 text-rose-400"
                          : isLight
                            ? "text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                            : "text-[#6E6E7E] hover:bg-white/[0.05] hover:text-white"
                      }`}
                    >
                      <EyeOff className="h-3.5 w-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {/* Bottom Controls */}
          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-current/10 pt-5">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={currentIndex === 0}
                onClick={() => setCurrentIndex((idx) => Math.max(0, idx - 1))}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition-colors disabled:opacity-40 ${
                  isLight
                    ? "border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
                    : "border-white/[0.1] bg-white/[0.04] text-white hover:bg-white/[0.08]"
                }`}
              >
                <ChevronLeft className="h-4 w-4" />
                Sebelumnya
              </button>

              <button
                type="button"
                onClick={toggleFlag}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition-colors ${
                  currentEntry.isFlagged
                    ? "border-amber-500/60 bg-amber-500/20 text-amber-400"
                    : isLight
                      ? "border-slate-300 bg-white text-slate-700 hover:bg-amber-50"
                      : "border-white/[0.1] bg-white/[0.04] text-[#C8C8D4] hover:border-amber-500/40 hover:text-amber-300"
                }`}
              >
                <Flag className="h-3.5 w-3.5" />
                {currentEntry.isFlagged ? "Ditandai Ragu-ragu" : "Ragu-ragu"}
              </button>

              {currentEntry.selectedKey && (
                <button
                  type="button"
                  onClick={clearOption}
                  className={`inline-flex items-center gap-1 rounded-xl border px-3 py-2.5 text-xs font-medium ${
                    isLight
                      ? "border-slate-200 text-slate-500 hover:text-rose-600"
                      : "border-white/[0.08] text-[#8C8C9A] hover:text-rose-300"
                  }`}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Hapus
                </button>
              )}
            </div>

            {currentIndex < questions.length - 1 ? (
              <button
                type="button"
                onClick={() =>
                  setCurrentIndex((idx) => Math.min(questions.length - 1, idx + 1))
                }
                className="btn-glow inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#00D2FF] to-[#3B82F6] px-5 py-2.5 text-xs font-semibold text-[#06090F] transition-all hover:brightness-110"
              >
                Simpan &amp; Lanjutkan
                <ChevronRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmOpen(true)}
                className="btn-glow inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-400 to-[#00D2FF] px-5 py-2.5 text-xs font-semibold text-[#06090F] transition-all hover:brightness-110"
              >
                <CheckCircle2 className="h-4 w-4" />
                Selesai &amp; Kumpulkan
              </button>
            )}
          </div>
        </section>

        {/* Right: Desktop Navigation Panel */}
        <aside className={`hidden rounded-2xl border p-5 lg:col-span-4 lg:block ${surfaceClass}`}>
          {renderNavPanel()}
        </aside>
      </main>

      {/* Mobile Navigation Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            onClick={() => setMobileNavOpen(false)}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
          />
          <div
            className={`fixed inset-y-0 right-0 z-50 w-80 max-w-[90vw] border-l p-5 shadow-2xl ${surfaceClass}`}
          >
            <div className="mb-4 flex items-center justify-between">
              <span className="text-sm font-bold">Daftar Nomor Soal</span>
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                className="rounded-lg p-1.5 hover:bg-black/10"
                aria-label="Tutup navigasi soal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {renderNavPanel(() => setMobileNavOpen(false))}
          </div>
        </div>
      )}

      {/* Image Lightbox Modal */}
      {zoomImage && (
        <div
          onClick={() => setZoomImage(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-3xl rounded-2xl border border-white/[0.14] bg-[#0B0E17] p-4 shadow-2xl"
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
              className="mx-auto max-h-[75vh] w-full rounded-xl object-contain"
            />
          </div>
        </div>
      )}

      {/* Submit Confirmation Modal */}
      {confirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => !submitting && setConfirmOpen(false)}
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
          />
          <div className="relative z-10 w-full max-w-md rounded-2xl border border-white/[0.12] bg-[#141419] p-6 text-white shadow-2xl">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-300">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-white">Kumpulkan Jawaban Sekarang?</h2>
                <p className="mt-1 text-xs leading-relaxed text-[#9A9AA6]">
                  Setelah dikumpulkan, jawaban tidak dapat diubah lagi dan skor TWK, TIU, TKP
                  beserta status Passing Grade akan langsung dihitung.
                </p>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-3 gap-2 rounded-xl border border-white/[0.08] bg-[#0B0B0E] p-3 text-center text-xs">
              <div>
                <div className="font-mono text-lg font-bold text-emerald-400">
                  {stats.answered}
                </div>
                <div className="text-[11px] text-[#8E8E9E]">Terjawab</div>
              </div>
              <div>
                <div className="font-mono text-lg font-bold text-amber-300">
                  {stats.flagged}
                </div>
                <div className="text-[11px] text-[#8E8E9E]">Ragu-ragu</div>
              </div>
              <div>
                <div className="font-mono text-lg font-bold text-[#C8C8D4]">
                  {stats.unanswered}
                </div>
                <div className="text-[11px] text-[#8E8E9E]">Kosong</div>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                type="button"
                disabled={submitting}
                onClick={() => setConfirmOpen(false)}
                className="rounded-xl border border-white/[0.12] bg-white/[0.04] px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/[0.08] disabled:opacity-50"
              >
                Periksa Lagi
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={() => void handleSubmitExam()}
                className="btn-glow inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#00D2FF] to-[#3B82F6] px-5 py-2.5 text-xs font-semibold text-[#06090F] disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Menghitung Skor...
                  </>
                ) : (
                  "Ya, Kumpulkan"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Kertas Buram Digital (Scratchpad Canvas Modal) */}
      <ScratchpadModal
        open={scratchpadOpen}
        onClose={() => setScratchpadOpen(false)}
        questionLabel={`Kertas Buram — Soal No. ${currentQuestion.order_number} (${currentQuestion.subtest})`}
      />
    </div>
  );
}
