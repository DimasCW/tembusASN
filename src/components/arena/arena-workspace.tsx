"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  AtSign,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  Copy,
  Crown,
  Flame,
  Info,
  Loader2,
  Lock,
  Maximize2,
  MessageCircle,
  RefreshCw,
  Swords,
  Trophy,
  Users,
  X,
  Zap,
} from "lucide-react";
import { formatRupiah, siteConfig } from "@/lib/config";
import type {
  ArenaLobbyData,
  ArenaMatchStateView,
} from "@/lib/arena/arena-store";
import {
  ARENA_MODES,
  ARENA_TIERS,
  getRankTier,
  getTierProgressPercent,
  type ArenaMode,
  type ArenaPool,
} from "@/lib/arena/rank-system";
import { getCurrentArenaSeason } from "@/lib/arena/season-config";
import type { OptionKey } from "@/lib/types/database";
import { RichExplanationCard } from "@/components/exam/rich-explanation-card";

interface ArenaWorkspaceProps {
  initialLobby: ArenaLobbyData;
  isPremium: boolean;
  userId: string;
  userName: string;
  referralCode: string | null;
  initialJoinCode?: string | null;
  initialMatchId?: string | null;
}

const MODE_META: Record<
  ArenaMode,
  { emoji: string; accentBorder: string; accentBg: string }
> = {
  ALL: {
    emoji: "⚡",
    accentBorder: "border-[#00D2FF]/60",
    accentBg: "bg-[#00D2FF]/12",
  },
  TWK: {
    emoji: "🏛️",
    accentBorder: "border-sky-400/60",
    accentBg: "bg-sky-500/12",
  },
  TIU: {
    emoji: "🧠",
    accentBorder: "border-purple-400/60",
    accentBg: "bg-purple-500/12",
  },
  TKP: {
    emoji: "🤝",
    accentBorder: "border-emerald-400/60",
    accentBg: "bg-emerald-500/12",
  },
};

function formatClock(sec: number): string {
  const safe = Math.max(0, Math.floor(sec));
  const m = String(Math.floor(safe / 60)).padStart(2, "0");
  const s = String(safe % 60).padStart(2, "0");
  return `${m}:${s}`;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "AS";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export function ArenaWorkspace({
  initialLobby,
  isPremium,
  userId,
  referralCode,
  initialJoinCode,
  initialMatchId,
}: ArenaWorkspaceProps) {
  const [lobby, setLobby] = useState<ArenaLobbyData>(initialLobby);
  const [selectedMode, setSelectedMode] = useState<ArenaMode>("ALL");
  const [selectedPool, setSelectedPool] = useState<ArenaPool>("regular");
  const [lobbyTab, setLobbyTab] = useState<"open" | "leaderboard" | "history">("open");
  const [showTiers, setShowTiers] = useState(false);
  const [joinCodeInput, setJoinCodeInput] = useState(initialJoinCode ?? "");
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Active Match State
  const [match, setMatch] = useState<ArenaMatchStateView | null>(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [localAnswers, setLocalAnswers] = useState<Record<string, OptionKey>>({});
  const [displaySeconds, setDisplaySeconds] = useState(360);
  const [waitElapsedSec, setWaitElapsedSec] = useState(0);
  const [zoomImage, setZoomImage] = useState<{ src: string; alt: string } | null>(null);
  const [expandedReviewId, setExpandedReviewId] = useState<string | null>(null);
  const autoSubmittedRef = useRef(false);
  const autoJoinAttemptedRef = useRef(false);
  const activeMatchIdRef = useRef<string | null>(null);

  useEffect(() => {
    activeMatchIdRef.current = match?.id ?? null;
  }, [match]);

  const refreshLobby = useCallback(async () => {
    try {
      const res = await fetch("/api/arena/lobby", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as ArenaLobbyData;
      setLobby(data);
    } catch {
      // ignore transient errors
    }
  }, []);

  const loadMatch = useCallback(async (matchId: string, resetIdx = false) => {
    try {
      const res = await fetch(`/api/arena/match/${encodeURIComponent(matchId)}`, {
        cache: "no-store",
      });
      if (!res.ok) {
        const d = (await res.json().catch(() => ({}))) as { error?: string };
        setError(d.error ?? "Gagal memuat data pertandingan.");
        return;
      }
      const state = (await res.json()) as ArenaMatchStateView;
      // Abaikan respon polling basi jika user sudah berpindah ke pertandingan lain
      if (!resetIdx && activeMatchIdRef.current && activeMatchIdRef.current !== matchId && state.id !== activeMatchIdRef.current) {
        return;
      }
      const switchedRoom = state.id !== matchId;
      activeMatchIdRef.current = state.id;
      setMatch(state);
      setDisplaySeconds(state.remainingSeconds);
      if (resetIdx || switchedRoom) {
        setCurrentIdx(0);
        setWaitElapsedSec(0);
        setExpandedReviewId(null);
        autoSubmittedRef.current = false;
        const initAns: Record<string, OptionKey> = {};
        for (const q of state.questions) {
          if (q.mySelectedKey) initAns[q.id] = q.mySelectedKey;
        }
        setLocalAnswers(initAns);
      }
    } catch {
      // ignore
    }
  }, []);

  // Auto-open initialMatchId or auto-join initialJoinCode from invite link
  useEffect(() => {
    if (autoJoinAttemptedRef.current || lobby.migrationRequired) return;
    if (!initialMatchId && (!initialJoinCode || initialJoinCode.trim().length < 4)) return;

    autoJoinAttemptedRef.current = true;
    const timer = window.setTimeout(async () => {
      if (initialMatchId) {
        await loadMatch(initialMatchId, true);
        return;
      }
      if (initialJoinCode && initialJoinCode.trim().length >= 4) {
        const code = initialJoinCode.trim().toUpperCase();
        setBusyAction("join");
        try {
          const res = await fetch("/api/arena/join", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ roomCode: code }),
          });
          const data = (await res.json()) as { matchId?: string; error?: string };
          if (res.ok && data.matchId) {
            await loadMatch(data.matchId, true);
          } else {
            setError(data.error ?? "Gagal bergabung ke room.");
          }
        } catch {
          setError("Koneksi bermasalah saat masuk room.");
        } finally {
          setBusyAction(null);
        }
      }
    }, 0);

    return () => window.clearTimeout(timer);
  }, [initialJoinCode, initialMatchId, loadMatch, lobby.migrationRequired]);

  // Lobby background refresh
  useEffect(() => {
    if (match || lobby.migrationRequired) return;
    const id = window.setInterval(() => {
      void refreshLobby();
    }, 12_000);
    return () => window.clearInterval(id);
  }, [match, lobby.migrationRequired, refreshLobby]);

  // Live polling during match
  useEffect(() => {
    if (!match) return;
    const needsPoll =
      match.status === "waiting" ||
      match.status === "active" ||
      (match.status === "open" && match.me.finished);
    if (!needsPoll) return;

    const intervalMs = match.status === "waiting" ? 1500 : 2500;
    const id = window.setInterval(() => {
      void loadMatch(match.id, false);
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [match, loadMatch]);

  // Wait elapsed counter
  useEffect(() => {
    if (!match || match.status !== "waiting") return;
    const id = window.setInterval(() => {
      setWaitElapsedSec((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [match]);

  const handleSubmitMatch = useCallback(async () => {
    if (!match || busyAction === "submit") return;
    setBusyAction("submit");
    setError(null);
    try {
      const res = await fetch(`/api/arena/match/${encodeURIComponent(match.id)}/action`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "submit",
          finalAnswers: localAnswers,
        }),
      });
      const data = (await res.json()) as { state?: ArenaMatchStateView; error?: string };
      if (!res.ok) {
        setError(data.error ?? "Gagal mengirim jawaban.");
      } else if (data.state) {
        setMatch(data.state);
        void refreshLobby();
      }
    } catch {
      setError("Koneksi bermasalah saat mengirim jawaban.");
    } finally {
      setBusyAction(null);
    }
  }, [match, busyAction, localAnswers, refreshLobby]);

  const isActivelyPlaying = Boolean(
    match &&
      !match.me.finished &&
      (match.status === "active" || (match.status === "open" && match.myRole === "player1"))
  );

  useEffect(() => {
    if (!isActivelyPlaying) return;
    const id = window.setInterval(() => {
      setDisplaySeconds((prev) => {
        if (prev <= 1) {
          if (!autoSubmittedRef.current) {
            autoSubmittedRef.current = true;
            void handleSubmitMatch();
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [isActivelyPlaying, handleSubmitMatch]);

  async function handleCopy(key: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 1800);
    } catch {
      // ignore
    }
  }

  async function handleStartMatchmaking() {
    setError(null);
    setBusyAction("matchmake");
    try {
      const res = await fetch("/api/arena/matchmake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: selectedMode, pool: selectedPool }),
      });
      const data = (await res.json()) as { matchId?: string; error?: string };
      if (!res.ok || !data.matchId) {
        setError(data.error ?? "Gagal mencari lawan.");
        return;
      }
      await loadMatch(data.matchId, true);
    } catch {
      setError("Koneksi bermasalah saat mencari lawan.");
    } finally {
      setBusyAction(null);
    }
  }

  async function handleCreatePrivateRoom() {
    setError(null);
    setBusyAction("room");
    try {
      const res = await fetch("/api/arena/room", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: selectedMode, pool: selectedPool }),
      });
      const data = (await res.json()) as { matchId?: string; error?: string };
      if (!res.ok || !data.matchId) {
        setError(data.error ?? "Gagal membuat Room By-1.");
        return;
      }
      await loadMatch(data.matchId, true);
    } catch {
      setError("Koneksi bermasalah saat membuat room.");
    } finally {
      setBusyAction(null);
    }
  }

  async function handleJoinRoom(payload: { roomCode?: string; matchId?: string }) {
    setError(null);
    setBusyAction(payload.matchId ? `accept-${payload.matchId}` : "join");
    try {
      const res = await fetch("/api/arena/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { matchId?: string; error?: string };
      if (!res.ok || !data.matchId) {
        setError(data.error ?? "Gagal bergabung ke pertandingan.");
        return;
      }
      await loadMatch(data.matchId, true);
    } catch {
      setError("Koneksi bermasalah saat bergabung.");
    } finally {
      setBusyAction(null);
    }
  }

  async function handleConvertToOpen() {
    if (!match) return;
    setBusyAction("convert_open");
    setError(null);
    try {
      const res = await fetch(`/api/arena/match/${encodeURIComponent(match.id)}/action`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "convert_open" }),
      });
      const data = (await res.json()) as { state?: ArenaMatchStateView; error?: string };
      if (res.ok && data.state) {
        setMatch(data.state);
        setDisplaySeconds(data.state.remainingSeconds);
      } else {
        setError(data.error ?? "Gagal membuka Tantangan Terbuka.");
      }
    } catch {
      setError("Koneksi bermasalah.");
    } finally {
      setBusyAction(null);
    }
  }

  async function handleCancelWaiting() {
    if (!match) return;
    setBusyAction("cancel");
    try {
      await fetch(`/api/arena/match/${encodeURIComponent(match.id)}/action`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "cancel" }),
      });
    } catch {
      // ignore
    } finally {
      setMatch(null);
      setBusyAction(null);
      void refreshLobby();
    }
  }

  function handleSelectOption(questionId: string, selectedKey: OptionKey) {
    if (!match || !isActivelyPlaying) return;
    setLocalAnswers((prev) => ({ ...prev, [questionId]: selectedKey }));
    fetch(`/api/arena/match/${encodeURIComponent(match.id)}/action`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "answer", questionId, selectedKey }),
    }).catch(() => {});
  }

  function exitToLobby() {
    setMatch(null);
    setError(null);
    void refreshLobby();
  }

  const baseUrl = siteConfig.url.replace(/\/+$/, "");
  const buildInviteLink = (roomCode: string) =>
    `${baseUrl}/dashboard/arena?join=${encodeURIComponent(roomCode)}${
      referralCode ? `&ref=${encodeURIComponent(referralCode)}` : ""
    }`;

  // ======================= MIGRATION REQUIRED GUARD =======================
  if (lobby.migrationRequired) {
    return (
      <div className="mx-auto max-w-lg rounded-3xl border border-white/[0.08] bg-[#121215] p-8 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-500/15 text-2xl">
          ⚔️
        </div>
        <h1 className="mt-4 text-lg font-bold text-white">Arena By-1 Hampir Siap!</h1>
        <p className="mt-2 text-xs leading-relaxed text-[#9A9AA6]">
          Jalankan file migrasi{" "}
          <code className="rounded bg-white/[0.08] px-1.5 py-0.5 text-amber-200">
            202612270001_arena_1v1_ranked.sql
          </code>{" "}
          di Supabase SQL Editor, lalu muat ulang halaman ini.
        </p>
      </div>
    );
  }

  // ======================= VIEW B: PLAYFUL WAITING RADAR =======================
  if (match && match.status === "waiting") {
    const inviteLink = buildInviteLink(match.roomCode);
    const inviteText = [
      `⚔️ Ayo By-1 SKD CPNS (${ARENA_MODES[match.mode].shortLabel}) lawan aku di TembusASN!`,
      `Kode Room: ${match.roomCode}`,
      inviteLink,
    ].join("\n");

    const waInviteHref = `https://wa.me/?text=${encodeURIComponent(inviteText)}`;
    const threadsInviteHref = `https://www.threads.net/intent/post?text=${encodeURIComponent(inviteText)}`;

    return (
      <div className="mx-auto max-w-lg py-2">
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          className="rounded-3xl border border-white/[0.08] bg-[#121215] p-7 text-center sm:p-9"
        >
          {/* Animated Concentric Radar */}
          <div className="relative mx-auto flex h-24 w-24 items-center justify-center">
            <motion.span
              animate={{ scale: [1, 1.75], opacity: [0.45, 0] }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeOut" }}
              className="absolute inset-0 rounded-full border-2 border-[#00D2FF]"
            />
            <motion.span
              animate={{ scale: [1, 1.45], opacity: [0.35, 0] }}
              transition={{ duration: 2, delay: 0.65, repeat: Infinity, ease: "easeOut" }}
              className="absolute inset-0 rounded-full border-2 border-purple-400"
            />
            <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#00D2FF]/20 to-purple-500/20 text-3xl shadow-inner">
              {MODE_META[match.mode].emoji}
            </div>
          </div>

          <h1 className="mt-5 text-xl font-extrabold text-white">
            {match.matchType === "private_room"
              ? "Menunggu Teman Gabung..."
              : "Mencari Lawan Asli..."}
          </h1>
          <p className="mt-1 text-xs text-[#9A9AA6]">
            {ARENA_MODES[match.mode].label} ·{" "}
            <span className="font-mono text-[#7DE2FF]">{waitElapsedSec} dtk</span>
          </p>

          {/* Minimalist Copyable Code Pill */}
          <div className="mt-6 rounded-2xl bg-[#0B0B0E] p-4">
            <p className="text-[11px] font-medium text-[#8C8C9A]">Kode Room</p>
            <div className="mt-1.5 flex items-center justify-center gap-2.5">
              <span className="font-mono text-2xl font-black tracking-[0.22em] text-white">
                {match.roomCode}
              </span>
              <button
                type="button"
                onClick={() => void handleCopy("room-code", match.roomCode)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-white/[0.06] text-[#D4D4E0] transition-colors hover:bg-white/[0.12] hover:text-white"
                title="Salin kode"
              >
                {copiedKey === "room-code" ? (
                  <Check className="h-4 w-4 text-emerald-400" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
              </button>
            </div>

            <div className="mt-4 flex flex-wrap justify-center gap-2">
              <a
                href={waInviteHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500 px-4 py-2 text-xs font-bold text-[#05180E] transition-transform hover:scale-[1.02]"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                Undang WA
              </a>
              <a
                href={threadsInviteHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-purple-500/20 px-4 py-2 text-xs font-bold text-purple-200 transition-transform hover:scale-[1.02]"
              >
                <AtSign className="h-3.5 w-3.5" />
                Threads
              </a>
              <button
                type="button"
                onClick={() => void handleCopy("invite-link", inviteLink)}
                className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.06] px-4 py-2 text-xs font-semibold text-[#D4D4E0] hover:bg-white/[0.12]"
              >
                {copiedKey === "invite-link" ? "Tersalin ✓" : "Salin Link"}
              </button>
            </div>
          </div>

          {/* Clean 1-Tap Escape Hatch */}
          <div className="mt-5">
            <motion.button
              whileTap={{ scale: 0.98 }}
              type="button"
              disabled={busyAction !== null}
              onClick={() => void handleConvertToOpen()}
              className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border-b-[3px] border-[#0284C7] bg-gradient-to-r from-[#00D2FF] to-[#3B82F6] px-5 py-3 text-xs font-extrabold text-[#06090F] transition-all hover:brightness-110 active:translate-y-[2px] disabled:opacity-60"
            >
              {busyAction === "convert_open" ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Zap className="h-4 w-4" />
              )}
              Main Duluan &amp; Pasang di Papan Tantangan
            </motion.button>
            <p className="mt-2 text-[11px] text-[#7E7E8C]">
              Skormu langsung tayang agar ditantang pejuang asli berikutnya.
            </p>
          </div>

          <button
            type="button"
            disabled={busyAction !== null}
            onClick={() => void handleCancelWaiting()}
            className="mt-5 text-xs font-medium text-[#8C8C9A] transition-colors hover:text-rose-300"
          >
            Batalkan
          </button>
        </motion.div>
      </div>
    );
  }

  // ======================= VIEW C: MINIMALIST PLAYFUL LIVE BATTLE =======================
  if (match && isActivelyPlaying) {
    const q = match.questions[currentIdx];
    const totalQ = match.questions.length;
    const myAnswered = Object.keys(localAnswers).length;
    const myTier = getRankTier(match.me.ratingBefore);
    const oppTier = match.opponent ? getRankTier(match.opponent.ratingBefore) : null;
    const isLowTime = displaySeconds <= 60;

    return (
      <div className="mx-auto max-w-3xl space-y-5">
        {/* Sleek Floating VS Duel Bar */}
        <div className="rounded-3xl border border-white/[0.08] bg-[#121215] px-4 py-3.5 sm:px-6">
          <div className="grid grid-cols-11 items-center gap-2 sm:gap-4">
            {/* ME */}
            <div className="col-span-4 flex items-center gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#00D2FF] to-[#3B82F6] text-xs font-black text-[#06090F]">
                {getInitials(match.me.name)}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-1">
                  <span className="truncate text-xs font-bold text-white">{match.me.name}</span>
                  <span className="font-mono text-[10px] font-bold text-[#7DE2FF]">
                    {myAnswered}/{totalQ}
                  </span>
                </div>
                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-white/[0.08]">
                  <motion.div
                    className="h-full rounded-full bg-gradient-to-r from-[#00D2FF] to-[#3B82F6]"
                    animate={{ width: `${Math.round((myAnswered / Math.max(1, totalQ)) * 100)}%` }}
                    transition={{ type: "spring", stiffness: 200, damping: 24 }}
                  />
                </div>
                <p className="mt-0.5 text-[10px] text-[#8C8C9A]">
                  {myTier.icon} {match.me.ratingBefore} RP
                </p>
              </div>
            </div>

            {/* CENTER TIMER PILL */}
            <div className="col-span-3 flex flex-col items-center">
              <div
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1 font-mono text-xs font-black sm:text-sm ${
                  isLowTime
                    ? "bg-rose-500/20 text-rose-300"
                    : "bg-[#0B0B0E] text-white"
                }`}
              >
                <Clock className="h-3.5 w-3.5 text-[#00D2FF]" />
                {formatClock(displaySeconds)}
              </div>
              <span className="mt-1 text-[10px] font-bold text-[#8C8C9A]">
                {MODE_META[match.mode].emoji} {ARENA_MODES[match.mode].shortLabel}
              </span>
            </div>

            {/* OPPONENT */}
            <div className="col-span-4 flex flex-row-reverse items-center gap-2.5 text-right">
              {match.opponent ? (
                <>
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-purple-400 to-rose-400 text-xs font-black text-white">
                    {getInitials(match.opponent.name)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-row-reverse items-center justify-between gap-1">
                      <span className="truncate text-xs font-bold text-white">
                        {match.opponent.name}
                      </span>
                      <span className="font-mono text-[10px] font-bold text-purple-300">
                        {match.opponent.finished ? "✓" : `${match.opponent.answeredCount}/${totalQ}`}
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-white/[0.08]">
                      <motion.div
                        className="ml-auto h-full rounded-full bg-gradient-to-l from-purple-400 to-rose-400"
                        animate={{
                          width: `${Math.round(
                            (match.opponent.answeredCount / Math.max(1, totalQ)) * 100
                          )}%`,
                        }}
                        transition={{ type: "spring", stiffness: 200, damping: 24 }}
                      />
                    </div>
                    <p className="mt-0.5 text-[10px] text-[#8C8C9A]">
                      {oppTier?.icon} {match.opponent.ratingBefore} RP
                    </p>
                  </div>
                </>
              ) : (
                <div className="min-w-0 flex-1">
                  <span className="inline-flex rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-bold text-emerald-300">
                    Tantangan Terbuka
                  </span>
                  <p className="mt-1 text-[10px] text-[#8C8C9A]">Cetak skor terbaik!</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Minimalist Stepper Row */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <div className="flex flex-wrap gap-1.5">
            {match.questions.map((item, idx) => {
              const active = idx === currentIdx;
              const answered = Boolean(localAnswers[item.id]);
              return (
                <motion.button
                  key={item.id}
                  whileTap={{ scale: 0.9 }}
                  type="button"
                  onClick={() => setCurrentIdx(idx)}
                  className={`h-8 w-8 rounded-full font-mono text-xs font-bold transition-all ${
                    active
                      ? "bg-[#00D2FF] text-[#06090F] shadow-[0_0_16px_rgba(0,210,255,0.45)]"
                      : answered
                        ? "bg-emerald-500/20 text-emerald-300"
                        : "bg-[#121215] text-[#8C8C9A] hover:text-white"
                  }`}
                >
                  {idx + 1}
                </motion.button>
              );
            })}
          </div>

          <motion.button
            whileTap={{ scale: 0.96 }}
            type="button"
            disabled={busyAction === "submit"}
            onClick={() => void handleSubmitMatch()}
            className="rounded-full bg-emerald-500 px-4 py-1.5 text-xs font-extrabold text-[#05180E] transition-all hover:bg-emerald-400 disabled:opacity-60"
          >
            {busyAction === "submit" ? "Menilai..." : `Selesai (${myAnswered}/${totalQ})`}
          </motion.button>
        </div>

        {error && (
          <div className="rounded-2xl border border-rose-500/35 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-200">
            {error}
          </div>
        )}

        {/* Airy Question Card */}
        {q && (
          <AnimatePresence mode="wait">
            <motion.div
              key={q.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
              className="rounded-3xl border border-white/[0.08] bg-[#121215] p-5 sm:p-7"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0B0B0E] px-3 py-1 text-[11px] font-bold text-[#7DE2FF]">
                  #{q.order} · {q.subtest}
                </span>
                <span className="truncate text-[11px] text-[#8C8C9A]">{q.topic}</span>
              </div>

              <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-[#F2F2F7] sm:text-[15px]">
                {q.question_text}
              </p>

              {q.image_url && (
                <div className="mt-4 overflow-hidden rounded-2xl bg-[#0B0B0E] p-3">
                  <div className="relative mx-auto max-w-lg">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={q.image_url}
                      alt={`Ilustrasi soal ${q.order}`}
                      className="mx-auto max-h-64 w-auto rounded-xl object-contain"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setZoomImage({ src: q.image_url!, alt: `Ilustrasi soal ${q.order}` })
                      }
                      className="absolute right-2 bottom-2 inline-flex items-center gap-1 rounded-full bg-black/75 px-3 py-1 text-[11px] font-semibold text-white"
                    >
                      <Maximize2 className="h-3 w-3" />
                      Perbesar
                    </button>
                  </div>
                </div>
              )}

              <div
                className={`mt-5 grid gap-2.5 ${
                  q.options.some((o) => o.image_url)
                    ? "grid-cols-2 sm:grid-cols-3"
                    : "grid-cols-1"
                }`}
              >
                {q.options.map((opt) => {
                  const picked = localAnswers[q.id] === opt.key;
                  return (
                    <motion.button
                      key={opt.key}
                      whileTap={{ scale: 0.985 }}
                      type="button"
                      onClick={() => handleSelectOption(q.id, opt.key)}
                      className={`flex items-start gap-3 rounded-2xl border p-3.5 text-left text-xs transition-all sm:text-sm ${
                        picked
                          ? "border-[#00D2FF] bg-[#00D2FF]/12 text-white shadow-[0_0_24px_-10px_rgba(0,210,255,0.55)]"
                          : "border-white/[0.07] bg-[#0B0B0E] text-[#D4D4E0] hover:border-white/[0.18]"
                      }`}
                    >
                      <span
                        className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-xl font-mono text-xs font-extrabold ${
                          picked
                            ? "bg-[#00D2FF] text-[#06090F]"
                            : "bg-white/[0.06] text-[#9A9AA6]"
                        }`}
                      >
                        {opt.key}
                      </span>
                      <div className="min-w-0 flex-1">
                        {opt.image_url && (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img
                            src={opt.image_url}
                            alt={`Opsi ${opt.key}`}
                            className="mb-1.5 max-h-28 w-auto rounded-lg object-contain"
                          />
                        )}
                        {opt.text && <span className="leading-relaxed">{opt.text}</span>}
                      </div>
                    </motion.button>
                  );
                })}
              </div>

              <div className="mt-6 flex items-center justify-between pt-2">
                <button
                  type="button"
                  disabled={currentIdx === 0}
                  onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#0B0B0E] px-4 py-2.5 text-xs font-semibold text-[#D4D4E0] hover:text-white disabled:opacity-35"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Kembali
                </button>

                {currentIdx < totalQ - 1 ? (
                  <motion.button
                    whileTap={{ scale: 0.96 }}
                    type="button"
                    onClick={() => setCurrentIdx((i) => Math.min(totalQ - 1, i + 1))}
                    className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#00D2FF] to-[#3B82F6] px-5 py-2.5 text-xs font-extrabold text-[#06090F]"
                  >
                    Lanjut
                    <ArrowRight className="h-3.5 w-3.5" />
                  </motion.button>
                ) : (
                  <motion.button
                    whileTap={{ scale: 0.96 }}
                    type="button"
                    disabled={busyAction === "submit"}
                    onClick={() => void handleSubmitMatch()}
                    className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500 px-5 py-2.5 text-xs font-extrabold text-[#05180E] disabled:opacity-60"
                  >
                    {busyAction === "submit" ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <CheckCircle2 className="h-3.5 w-3.5" />
                    )}
                    Kirim Jawaban
                  </motion.button>
                )}
              </div>
            </motion.div>
          </AnimatePresence>
        )}

        {zoomImage && (
          <div
            onClick={() => setZoomImage(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
          >
            <div className="relative max-h-[90vh] max-w-4xl rounded-3xl border border-white/15 bg-[#121215] p-4">
              <button
                type="button"
                onClick={() => setZoomImage(null)}
                className="absolute -top-3 -right-3 flex h-8 w-8 items-center justify-center rounded-full bg-white text-black"
              >
                <X className="h-4 w-4" />
              </button>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={zoomImage.src}
                alt={zoomImage.alt}
                className="max-h-[82vh] w-auto rounded-2xl object-contain"
              />
            </div>
          </div>
        )}
      </div>
    );
  }

  // ======================= VIEW D: WAITING OPPONENT FINISH =======================
  if (match && match.status === "active" && match.me.finished) {
    return (
      <div className="mx-auto max-w-md py-4">
        <div className="rounded-3xl border border-white/[0.08] bg-[#121215] p-8 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/15 text-2xl">
            ⚡
          </div>
          <h1 className="mt-4 text-lg font-extrabold text-white">
            Selesai dalam {formatClock(match.me.timeSec ?? 0)}!
          </h1>
          <p className="mt-1.5 text-xs text-[#9A9AA6]">
            Skormu <strong className="font-mono text-[#00D2FF]">{match.me.score}/50</strong> ·
            Menunggu <strong className="text-white">{match.opponent?.name ?? "Lawan"}</strong> (
            {match.opponent?.answeredCount ?? 0}/{match.questions.length})
          </p>
          <div className="mt-5 h-2 overflow-hidden rounded-full bg-white/[0.08]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-purple-400 to-[#00D2FF] transition-all duration-500"
              style={{
                width: `${Math.round(
                  ((match.opponent?.answeredCount ?? 0) / Math.max(1, match.questions.length)) * 100
                )}%`,
              }}
            />
          </div>
          <p className="mt-2 font-mono text-[11px] text-[#7E7E8C]">
            Sisa waktu: {formatClock(match.remainingSeconds)}
          </p>
        </div>
      </div>
    );
  }

  // ======================= VIEW E: PLAYFUL CELEBRATORY RESULT =======================
  if (match && (match.status === "finished" || (match.status === "open" && match.me.finished))) {
    const isFinished = match.status === "finished";
    const myNewRating = match.me.ratingBefore + match.me.ratingDelta;
    const myTier = getRankTier(myNewRating);
    const oppTier = match.opponent
      ? getRankTier(match.opponent.ratingBefore + match.opponent.ratingDelta)
      : null;

    const challengeLink = buildInviteLink(match.roomCode);
    const shareResultText = isFinished
      ? [
          `⚔️ Arena By-1 SKD Ranked — TembusASN`,
          match.outcome === "win"
            ? `🏆 Menang atas ${match.opponent?.name}! (${match.me.score} vs ${match.opponent?.score}) · +${match.me.ratingDelta} RP`
            : match.outcome === "draw"
              ? `🤝 Seri lawan ${match.opponent?.name} (${match.me.score} vs ${match.opponent?.score})`
              : `🔥 Duel sengit lawan ${match.opponent?.name} (${match.me.score} vs ${match.opponent?.score})`,
          `Tier: ${myTier.icon} ${myTier.name} (${myNewRating} RP)`,
          `Berani By-1 lawan aku? ${baseUrl}/dashboard/arena${referralCode ? `?ref=${referralCode}` : ""}`,
        ].join("\n")
      : `⚔️ Tantang skorku di Arena By-1 SKD (${ARENA_MODES[match.mode].shortLabel})! Masuk langsung: ${challengeLink}`;

    const waResultHref = `https://wa.me/?text=${encodeURIComponent(shareResultText)}`;
    const threadsResultHref = `https://www.threads.net/intent/post?text=${encodeURIComponent(shareResultText)}`;

    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <motion.section
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          className="rounded-3xl border border-white/[0.08] bg-[#121215] p-6 text-center sm:p-8"
        >
          <motion.div
            initial={{ scale: 0.6, rotate: -10 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 16 }}
            className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#0B0B0E] text-3xl shadow-inner"
          >
            {!isFinished ? "⚔️" : match.outcome === "win" ? "🏆" : match.outcome === "draw" ? "🤝" : "🔥"}
          </motion.div>

          <h1 className="mt-4 text-2xl font-black tracking-tight text-white sm:text-3xl">
            {!isFinished
              ? "Tantangan Terbuka Tayang!"
              : match.outcome === "win"
                ? "Kamu Menang!"
                : match.outcome === "draw"
                  ? "Skor Seri!"
                  : "Kalah Tipis — Rematch Yuk!"}
          </h1>

          {isFinished ? (
            <div className="mt-2.5 flex items-center justify-center gap-2">
              <span
                className={`rounded-full px-3 py-1 font-mono text-xs font-extrabold ${
                  match.me.ratingDelta > 0
                    ? "bg-emerald-500/20 text-emerald-300"
                    : match.me.ratingDelta < 0
                      ? "bg-rose-500/20 text-rose-300"
                      : "bg-white/10 text-white"
                }`}
              >
                {match.me.ratingDelta >= 0 ? `+${match.me.ratingDelta}` : match.me.ratingDelta} RP
              </span>
              <span className={`rounded-full border px-3 py-1 text-xs font-bold ${myTier.badgeClass}`}>
                {myTier.icon} {myTier.name} · {myNewRating} RP
              </span>
            </div>
          ) : (
            <p className="mt-1.5 text-xs text-[#9A9AA6]">
              Skormu {match.me.score}/50 sudah tayang. Bagikan ke teman biar makin cepat diadu!
            </p>
          )}

          {/* Clean Compact VS Scoreboard */}
          <div className="mt-6 grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-[#0B0B0E] p-4 text-left">
              <span className="text-[10px] font-bold uppercase text-[#7DE2FF]">Kamu</span>
              <p className="mt-0.5 truncate text-sm font-bold text-white">{match.me.name}</p>
              <div className="mt-2 flex items-baseline justify-between">
                <span className="font-mono text-3xl font-black text-white">
                  {match.me.score}
                  <span className="text-xs font-medium text-[#7A7A8C]">/50</span>
                </span>
                <span className="font-mono text-[11px] text-[#8C8C9A]">
                  {formatClock(match.me.timeSec ?? 0)}
                </span>
              </div>
            </div>

            <div className="rounded-2xl bg-[#0B0B0E] p-4 text-left">
              {match.opponent ? (
                <>
                  <span className="text-[10px] font-bold uppercase text-purple-300">Lawan</span>
                  <p className="mt-0.5 truncate text-sm font-bold text-white">
                    {match.opponent.name}
                  </p>
                  <div className="mt-2 flex items-baseline justify-between">
                    <span className="font-mono text-3xl font-black text-purple-200">
                      {match.opponent.score ?? "—"}
                      <span className="text-xs font-medium text-[#7A7A8C]">/50</span>
                    </span>
                    <span className="font-mono text-[11px] text-[#8C8C9A]">
                      {oppTier?.icon} {formatClock(match.opponent.timeSec ?? 0)}
                    </span>
                  </div>
                </>
              ) : (
                <div className="flex h-full flex-col justify-between">
                  <div>
                    <span className="text-[10px] font-bold uppercase text-amber-300">Menunggu</span>
                    <p className="mt-0.5 font-mono text-base font-black text-white">
                      {match.roomCode}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleCopy("open-link", challengeLink)}
                    className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-[#7DE2FF]"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    {copiedKey === "open-link" ? "Tersalin ✓" : "Salin Link"}
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Playful Action Row */}
          <div className="mt-6 flex flex-wrap justify-center gap-2.5">
            <motion.button
              whileTap={{ scale: 0.97 }}
              type="button"
              onClick={exitToLobby}
              className="inline-flex items-center gap-2 rounded-full border-b-[3px] border-[#0284C7] bg-gradient-to-r from-[#00D2FF] to-[#3B82F6] px-6 py-2.5 text-xs font-extrabold text-[#06090F]"
            >
              <Swords className="h-3.5 w-3.5" />
              Main Lagi
            </motion.button>
            <a
              href={threadsResultHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full bg-purple-500/20 px-4 py-2.5 text-xs font-bold text-purple-200 hover:bg-purple-500/30"
            >
              <AtSign className="h-3.5 w-3.5" />
              Threads
            </a>
            <a
              href={waResultHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-4 py-2.5 text-xs font-bold text-emerald-300 hover:bg-emerald-500/30"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              WhatsApp
            </a>
          </div>
        </motion.section>

        {/* Minimalist Locked CTA */}
        {!isPremium && match.lockedExplanationsCount > 0 && (
          <div className="flex flex-col justify-between gap-3 rounded-2xl border border-amber-400/30 bg-[#121215] p-4 sm:flex-row sm:items-center sm:px-5">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-300">
                <Crown className="h-4 w-4" />
              </span>
              <div className="text-xs">
                <p className="font-bold text-white">
                  Buka {match.lockedExplanationsCount} Pembahasan 5 Lapis &amp; Pool VIP 674/2026
                </p>
                <p className="text-[#9A9AA6]">
                  Mulai {formatRupiah(siteConfig.plans.yearly.price)}/tahun atau{" "}
                  {formatRupiah(siteConfig.plans.lifetime.price)} selamanya.
                </p>
              </div>
            </div>
            <Link
              href="/pricing"
              className="inline-flex shrink-0 items-center justify-center gap-1 rounded-full bg-[#00D2FF] px-4 py-2 text-xs font-extrabold text-[#06090F]"
            >
              Buka VIP
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        )}

        {/* Collapsible Minimalist Per-Question Breakdown */}
        <section className="space-y-2.5">
          <h2 className="px-1 text-sm font-bold text-white">Rincian 10 Soal</h2>
          {match.questions.map((item) => {
            const myPts = item.myPoints ?? 0;
            const oppPts = item.opponentPoints;
            const isOpen = expandedReviewId === item.id;
            return (
              <div
                key={item.id}
                className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#121215]"
              >
                <button
                  type="button"
                  onClick={() => setExpandedReviewId(isOpen ? null : item.id)}
                  className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors hover:bg-white/[0.02]"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full font-mono text-xs font-bold ${
                        myPts === 5
                          ? "bg-emerald-500/20 text-emerald-300"
                          : "bg-rose-500/20 text-rose-300"
                      }`}
                    >
                      {item.order}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-white">
                        {item.subtest} · {item.topic}
                      </p>
                      <p className="truncate text-[11px] text-[#8C8C9A]">{item.question_text}</p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2 font-mono text-[11px]">
                    <span className={myPts === 5 ? "font-bold text-emerald-300" : "font-bold text-rose-300"}>
                      +{myPts}
                    </span>
                    {isFinished && oppPts !== undefined && (
                      <span className="text-[#8C8C9A]">vs +{oppPts}</span>
                    )}
                    <ChevronDown
                      className={`h-4 w-4 text-[#8C8C9A] transition-transform ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </div>
                </button>

                {isOpen && (
                  <div className="space-y-3 border-t border-white/[0.07] px-4 py-4">
                    <p className="whitespace-pre-line text-xs leading-relaxed text-[#E4E4EE]">
                      {item.question_text}
                    </p>
                    {item.explanationLocked ? (
                      <div className="flex items-center justify-between gap-2 rounded-xl bg-[#0B0B0E] px-3.5 py-2.5 text-xs text-[#9A9AA6]">
                        <span className="inline-flex items-center gap-1.5">
                          <Lock className="h-3.5 w-3.5 text-amber-300" />
                          Pembahasan khusus Akses Penuh
                        </span>
                        <Link href="/pricing" className="font-bold text-[#7DE2FF]">
                          Buka →
                        </Link>
                      </div>
                    ) : (
                      item.answer_key &&
                      item.explanation && (
                        <RichExplanationCard
                          subtest={item.subtest}
                          orderNumber={item.order}
                          bestKey={item.bestKey ?? "A"}
                          answerKey={item.answer_key}
                          explanation={item.explanation}
                          onZoomImage={(p) => setZoomImage(p)}
                        />
                      )
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </section>
      </div>
    );
  }

  // ======================= VIEW A: PLAYFUL MINIMALIST LOBBY =======================
  const myTier = getRankTier(lobby.myRating.rating);
  const tierPct = getTierProgressPercent(lobby.myRating.rating);
  const winRate =
    lobby.myRating.matchesPlayed > 0
      ? Math.round((lobby.myRating.wins / lobby.myRating.matchesPlayed) * 100)
      : 0;
  const season = getCurrentArenaSeason();

  return (
    <div className="mx-auto max-w-3xl space-y-6 pb-8">
      {/* Season Banner Minimalis + Hadiah Top 3 */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-400/25 bg-gradient-to-r from-amber-500/[0.08] via-[#121215] to-purple-500/[0.08] px-4 py-2.5 text-xs">
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-amber-500/20 px-2 py-0.5 font-mono text-[10px] font-extrabold text-amber-200">
            🏆 S{season.seasonNumber}
          </span>
          <span className="font-bold text-white">{season.title}</span>
          <span className="hidden text-[#9A9AA6] sm:inline">
            · Top 3 berhadiah Akses VIP Gratis!
          </span>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-[#0B0B0E] px-2.5 py-0.5 font-mono text-[11px] font-bold text-amber-200">
          <Clock className="h-3 w-3" />
          {season.daysLeft} hari lagi
        </span>
      </div>

      {/* 1. Minimalist Playful Rank Capsule Header */}
      <section className="rounded-3xl border border-white/[0.08] bg-[#121215] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <motion.div
              whileHover={{ rotate: [0, -8, 8, 0] }}
              transition={{ duration: 0.4 }}
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#0B0B0E] text-3xl shadow-inner"
            >
              {myTier.icon}
            </motion.div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-lg font-extrabold tracking-tight text-white sm:text-xl">
                  Arena By-1
                </h1>
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-[10px] font-extrabold ${myTier.badgeClass}`}
                >
                  {myTier.name}
                </span>
                {lobby.myRankPosition && (
                  <span className="font-mono text-[11px] font-bold text-[#8C8C9A]">
                    #{lobby.myRankPosition}
                  </span>
                )}
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-2.5 text-xs text-[#9A9AA6]">
                <span>
                  <strong className="text-emerald-300">{lobby.myRating.wins}M</strong> ·{" "}
                  <strong className="text-rose-300">{lobby.myRating.losses}K</strong> ({winRate}%)
                </span>
                {lobby.myRating.winStreak >= 2 && (
                  <span className="inline-flex items-center gap-0.5 font-bold text-orange-300">
                    <Flame className="h-3.5 w-3.5" />×{lobby.myRating.winStreak}
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => setShowTiers((v) => !v)}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-[#7DE2FF] hover:underline"
                >
                  <Info className="h-3 w-3" />
                  6 Tier
                </button>
              </div>
            </div>
          </div>

          <div className="text-right">
            <div className="flex items-baseline justify-end gap-1">
              <span className="font-mono text-3xl font-black tracking-tight text-white">
                {lobby.myRating.rating}
              </span>
              <span className="font-mono text-xs font-bold text-[#00D2FF]">RP</span>
            </div>
            <p className="text-[11px] text-[#8C8C9A]">
              {myTier.nextRating
                ? `+${myTier.nextRating - lobby.myRating.rating} RP naik tier`
                : "Puncak Garuda ASN"}
            </p>
          </div>
        </div>

        {/* Sleek Thin XP Progress Bar */}
        <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/[0.07]">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${tierPct}%` }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className={`h-full rounded-full ${myTier.barClass}`}
          />
        </div>

        {/* Optional Collapsible 6-Tier Ladder (hidden by default for minimal cleanliness!) */}
        <AnimatePresence>
          {showTiers && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="mt-4 flex flex-wrap gap-1.5 border-t border-white/[0.07] pt-3.5">
                {ARENA_TIERS.map((t) => (
                  <span
                    key={t.id}
                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${t.badgeClass}`}
                  >
                    {t.icon} {t.name} ({t.minRating}+)
                  </span>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {/* Resume Active Match Pill */}
      {lobby.activeMatch && (
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-400/40 bg-emerald-500/10 px-4 py-3">
          <span className="text-xs font-semibold text-emerald-200">
            ⚡ Ada duel aktif di room{" "}
            <strong className="font-mono text-white">{lobby.activeMatch.roomCode}</strong>
          </span>
          <button
            type="button"
            onClick={() => void loadMatch(lobby.activeMatch!.id, true)}
            className="shrink-0 rounded-full bg-emerald-500 px-4 py-1.5 text-xs font-extrabold text-[#05180E]"
          >
            Lanjutkan →
          </button>
        </div>
      )}

      {error && (
        <div className="flex items-center justify-between gap-2 rounded-2xl border border-rose-500/35 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
          <span className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            {error}
          </span>
          <button type="button" onClick={() => setError(null)}>
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* 2. Clean Playful Game Launchpad */}
      <section className="rounded-3xl border border-white/[0.08] bg-[#121215] p-5 sm:p-6">
        {/* Mode Chips */}
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {(Object.values(ARENA_MODES) as Array<(typeof ARENA_MODES)[ArenaMode]>).map((m) => {
            const active = selectedMode === m.id;
            const meta = MODE_META[m.id];
            return (
              <motion.button
                key={m.id}
                whileTap={{ scale: 0.96 }}
                type="button"
                onClick={() => setSelectedMode(m.id)}
                className={`flex flex-col items-center rounded-2xl border px-3 py-3.5 text-center transition-all ${
                  active
                    ? `${meta.accentBorder} ${meta.accentBg} text-white`
                    : "border-white/[0.06] bg-[#0B0B0E] text-[#A4A4B4] hover:border-white/[0.15] hover:text-white"
                }`}
              >
                <span className="text-xl">{meta.emoji}</span>
                <span className="mt-1.5 text-xs font-extrabold">{m.shortLabel}</span>
                <span className="mt-0.5 font-mono text-[10px] text-[#8C8C9A]">
                  10 soal · {Math.round(m.durationSeconds / 60)}m
                </span>
              </motion.button>
            );
          })}
        </div>

        {/* Clean Segmented Pool Toggle */}
        <div className="mt-4 flex rounded-2xl bg-[#0B0B0E] p-1">
          <button
            type="button"
            onClick={() => {
              setSelectedPool("regular");
              setError(null);
            }}
            className={`flex-1 rounded-xl py-2 text-xs font-bold transition-all ${
              selectedPool === "regular"
                ? "bg-[#18181D] text-emerald-300 shadow-sm"
                : "text-[#8C8C9A] hover:text-white"
            }`}
          >
            Reguler · Gratis ∞
          </button>
          <button
            type="button"
            onClick={() => {
              if (!isPremium) {
                setError(
                  "Pool VIP 674/2026 khusus Akun Akses Penuh — kamu tetap bisa main gratis tanpa batas di Pool Reguler!"
                );
                return;
              }
              setSelectedPool("vip");
              setError(null);
            }}
            className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold transition-all ${
              selectedPool === "vip"
                ? "bg-[#18181D] text-amber-300 shadow-sm"
                : "text-[#8C8C9A] hover:text-amber-200"
            }`}
          >
            {isPremium ? <Crown className="h-3.5 w-3.5" /> : <Lock className="h-3 w-3" />}
            VIP 674/2026
          </button>
        </div>

        {/* Main Tactile Play Button */}
        <motion.button
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.98 }}
          type="button"
          disabled={busyAction !== null}
          onClick={() => void handleStartMatchmaking()}
          className="btn-glow mt-4 inline-flex w-full items-center justify-center gap-2.5 rounded-2xl border-b-[4px] border-[#0284C7] bg-gradient-to-r from-[#00D2FF] to-[#3B82F6] px-6 py-4 text-sm font-black text-[#06090F] transition-all hover:brightness-110 active:translate-y-[2px] disabled:opacity-60"
        >
          {busyAction === "matchmake" ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Swords className="h-4 w-4" />
          )}
          <span>Cari Lawan Online</span>
          {lobby.onlineWaitingCount > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full bg-black/20 px-2 py-0.5 text-[10px] font-extrabold">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-300" />
              {lobby.onlineWaitingCount} antre
            </span>
          )}
        </motion.button>

        {/* Secondary Compact Row: Create Room + Join Code */}
        <div className="mt-3 flex flex-col gap-2.5 sm:flex-row">
          <motion.button
            whileTap={{ scale: 0.97 }}
            type="button"
            disabled={busyAction !== null}
            onClick={() => void handleCreatePrivateRoom()}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl border border-white/[0.08] bg-[#0B0B0E] px-4 py-3 text-xs font-bold text-white transition-colors hover:border-purple-400/45 hover:text-purple-200 disabled:opacity-60"
          >
            {busyAction === "room" ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Users className="h-3.5 w-3.5 text-purple-300" />
            )}
            Buat Room Teman
          </motion.button>

          <div className="flex flex-1 items-center rounded-2xl border border-white/[0.08] bg-[#0B0B0E] p-1 pl-3.5 focus-within:border-[#00D2FF]/55">
            <input
              type="text"
              maxLength={8}
              value={joinCodeInput}
              onChange={(e) => setJoinCodeInput(e.target.value.toUpperCase())}
              placeholder="Kode room..."
              className="w-full bg-transparent font-mono text-xs uppercase text-white placeholder:font-sans placeholder:normal-case placeholder:text-[#666676] focus:outline-none"
            />
            <button
              type="button"
              disabled={busyAction !== null || joinCodeInput.trim().length < 4}
              onClick={() => void handleJoinRoom({ roomCode: joinCodeInput })}
              className="shrink-0 rounded-xl bg-white/[0.08] px-3.5 py-2 text-xs font-bold text-[#7DE2FF] transition-colors hover:bg-[#00D2FF] hover:text-[#06090F] disabled:opacity-35"
            >
              {busyAction === "join" ? "..." : "Masuk"}
            </button>
          </div>
        </div>
      </section>

      {/* 3. Minimalist 3-Tab Arena Feed */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="inline-flex rounded-2xl border border-white/[0.07] bg-[#121215] p-1">
            {[
              { id: "open" as const, label: "Tantangan", count: lobby.openChallenges.length },
              { id: "leaderboard" as const, label: "Klasemen", count: lobby.leaderboard.length },
              { id: "history" as const, label: "Riwayat", count: lobby.myRecentMatches.length },
            ].map((tab) => {
              const active = lobbyTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setLobbyTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-all ${
                    active
                      ? "bg-[#00D2FF] text-[#06090F]"
                      : "text-[#9A9AA6] hover:text-white"
                  }`}
                >
                  {tab.label}
                  <span
                    className={`font-mono text-[10px] ${
                      active ? "opacity-75" : "text-[#6E6E7C]"
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => void refreshLobby()}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.08] bg-[#121215] text-[#9A9AA6] transition-colors hover:text-white"
            title="Segarkan"
          >
            <RefreshCw className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* TAB: OPEN CHALLENGES */}
        {lobbyTab === "open" && (
          <div className="space-y-2.5">
            {lobby.openChallenges.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-white/[0.1] bg-[#121215]/70 px-6 py-10 text-center">
                <div className="text-2xl">⚔️</div>
                <p className="mt-2 text-sm font-bold text-white">Belum ada tantangan terbuka</p>
                <p className="mt-1 text-xs text-[#8C8C9A]">
                  Tekan <strong>Cari Lawan Online</strong> atau <strong>Buat Room Teman</strong>{" "}
                  untuk mulai duel pertama!
                </p>
              </div>
            ) : (
              lobby.openChallenges.map((ch) => {
                const tier = getRankTier(ch.challengerRating);
                const isVipLocked = ch.questionPool === "vip" && !isPremium;
                return (
                  <div
                    key={ch.id}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-white/[0.08] bg-[#121215] px-4 py-3.5 transition-colors hover:border-white/[0.16]"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-purple-500/30 to-[#00D2FF]/30 text-xs font-black text-white">
                        {getInitials(ch.challengerName)}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="truncate text-sm font-bold text-white">
                            {ch.challengerName}
                          </span>
                          <span className="text-xs">{tier.icon}</span>
                          <span className="font-mono text-[11px] font-bold text-[#9A9AA6]">
                            {ch.challengerRating}
                          </span>
                        </div>
                        <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-[#8C8C9A]">
                          <span>
                            {MODE_META[ch.mode].emoji} {ARENA_MODES[ch.mode].shortLabel}
                          </span>
                          {ch.questionPool === "vip" && (
                            <span className="rounded-full bg-amber-500/15 px-1.5 py-0.2 text-[10px] font-bold text-amber-300">
                              VIP
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {isVipLocked ? (
                      <Link
                        href="/pricing"
                        className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-500/15 px-3.5 py-2 text-xs font-bold text-amber-200"
                      >
                        <Lock className="h-3 w-3" />
                        VIP
                      </Link>
                    ) : (
                      <motion.button
                        whileTap={{ scale: 0.94 }}
                        type="button"
                        disabled={busyAction !== null}
                        onClick={() => void handleJoinRoom({ matchId: ch.id })}
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#00D2FF] px-4 py-2 text-xs font-extrabold text-[#06090F] transition-all hover:brightness-110 disabled:opacity-60"
                      >
                        {busyAction === `accept-${ch.id}` ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          "Lawan ⚔️"
                        )}
                      </motion.button>
                    )}
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* TAB: LEADERBOARD */}
        {lobbyTab === "leaderboard" && (
          <div className="space-y-3">
            {/* Hadiah Top 3 Season */}
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              {season.prizes.map((p) => (
                <div
                  key={p.rank}
                  className="flex items-center gap-2.5 rounded-2xl border border-amber-400/20 bg-[#121215] px-3.5 py-2.5"
                >
                  <span className="text-xl">{p.medal}</span>
                  <div className="min-w-0">
                    <p className="text-[10px] font-extrabold uppercase text-amber-200">
                      Juara #{p.rank} · {p.badge}
                    </p>
                    <p className="truncate text-[11px] font-semibold text-white">{p.reward}</p>
                  </div>
                </div>
              ))}
            </div>

            {lobby.leaderboard.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-white/[0.1] bg-[#121215]/70 px-6 py-10 text-center">
                <div className="text-2xl">🏆</div>
                <p className="mt-2 text-sm font-bold text-white">Klasemen masih kosong</p>
                <p className="mt-1 text-xs text-[#8C8C9A]">
                  Menangkan 1 duel untuk jadi peringkat #1 pertama!
                </p>
              </div>
            ) : (
              lobby.leaderboard.map((row, idx) => {
                const tier = getRankTier(row.rating);
                const isMe = row.userId === userId;
                return (
                  <div
                    key={row.userId}
                    className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 ${
                      isMe
                        ? "border-[#00D2FF]/45 bg-[#00D2FF]/[0.07]"
                        : "border-white/[0.07] bg-[#121215]"
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="w-6 text-center font-mono text-xs font-black text-[#8C8C9A]">
                        {idx === 0 ? "🥇" : idx === 1 ? "🥈" : idx === 2 ? "🥉" : idx + 1}
                      </span>
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0B0B0E] text-xs font-black text-white">
                        {getInitials(row.displayName)}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="truncate text-xs font-bold text-white sm:text-sm">
                            {row.displayName}
                          </span>
                          {row.winStreak >= 3 && (
                            <span className="text-[10px] font-bold text-orange-300">
                              🔥{row.winStreak}
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-[#8C8C9A]">
                          {tier.icon} {tier.name} · {row.wins}M {row.losses}K
                        </p>
                      </div>
                    </div>
                    <div className="shrink-0 font-mono text-sm font-black text-white">
                      {row.rating} <span className="text-[10px] font-bold text-[#00D2FF]">RP</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* TAB: HISTORY */}
        {lobbyTab === "history" && (
          <div className="space-y-2">
            {lobby.myRecentMatches.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-white/[0.1] bg-[#121215]/70 px-6 py-10 text-center">
                <div className="text-2xl">🎯</div>
                <p className="mt-2 text-sm font-bold text-white">Belum ada riwayat duel</p>
                <p className="mt-1 text-xs text-[#8C8C9A]">
                  Ayo main 1 match cepat — cuma 5–7 menit!
                </p>
              </div>
            ) : (
              lobby.myRecentMatches.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => void loadMatch(item.id, true)}
                  className="flex w-full items-center justify-between gap-3 rounded-2xl border border-white/[0.07] bg-[#121215] px-4 py-3.5 text-left transition-colors hover:border-white/[0.18]"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                        item.result === "win"
                          ? "bg-emerald-400"
                          : item.result === "loss"
                            ? "bg-rose-400"
                            : item.result === "draw"
                              ? "bg-[#00D2FF]"
                              : "bg-amber-400"
                      }`}
                    />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-white sm:text-sm">
                        {item.opponentName
                          ? `vs ${item.opponentName}`
                          : `Tantangan Terbuka (${item.roomCode})`}
                      </p>
                      <p className="text-[11px] text-[#8C8C9A]">
                        {MODE_META[item.mode].emoji} {ARENA_MODES[item.mode].shortLabel} ·{" "}
                        {item.opponentName
                          ? `${item.myScore} – ${item.opponentScore ?? "?"}`
                          : `Skor ${item.myScore}/50`}
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    {item.result !== "pending" ? (
                      <span
                        className={`font-mono text-xs font-extrabold ${
                          item.ratingDelta > 0
                            ? "text-emerald-300"
                            : item.ratingDelta < 0
                              ? "text-rose-300"
                              : "text-[#9A9AA6]"
                        }`}
                      >
                        {item.ratingDelta >= 0 ? `+${item.ratingDelta}` : item.ratingDelta} RP
                      </span>
                    ) : (
                      <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold text-amber-200">
                        Menunggu
                      </span>
                    )}
                    <ArrowRight className="h-3.5 w-3.5 text-[#787886]" />
                  </div>
                </button>
              ))
            )}
          </div>
        )}
      </section>

      {/* Tiny Minimal Footer Note */}
      <p className="text-center text-[11px] text-[#727280]">
        <Trophy className="mr-1 inline h-3 w-3 text-[#00D2FF]" />
        100% lawan pejuang asli · Skor seri ditentukan waktu tercepat.
      </p>
    </div>
  );
}
