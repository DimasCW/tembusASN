"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  AtSign,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Crown,
  Flame,
  Loader2,
  Lock,
  Maximize2,
  MessageCircle,
  Radio,
  RefreshCw,
  ShieldCheck,
  Sparkles,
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

function formatClock(sec: number): string {
  const safe = Math.max(0, Math.floor(sec));
  const m = String(Math.floor(safe / 60)).padStart(2, "0");
  const s = String(safe % 60).padStart(2, "0");
  return `${m}:${s}`;
}

function formatTimeAgo(iso: string): string {
  const diffSec = Math.max(1, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (diffSec < 60) return "baru saja";
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)} menit lalu`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)} jam lalu`;
  return `${Math.floor(diffSec / 86400)} hari lalu`;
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
  const autoSubmittedRef = useRef(false);
  const autoJoinAttemptedRef = useRef(false);

  const refreshLobby = useCallback(async () => {
    try {
      const res = await fetch("/api/arena/lobby", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as ArenaLobbyData;
      setLobby(data);
    } catch {
      // ignore transient network errors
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
      setMatch(state);
      setDisplaySeconds(state.remainingSeconds);
      if (resetIdx) {
        setCurrentIdx(0);
        setWaitElapsedSec(0);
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

  // Lobby background refresh every 12 seconds when in lobby
  useEffect(() => {
    if (match || lobby.migrationRequired) return;
    const id = window.setInterval(() => {
      void refreshLobby();
    }, 12_000);
    return () => window.clearInterval(id);
  }, [match, lobby.migrationRequired, refreshLobby]);

  // Real-time polling during waiting / active battle / waiting for opponent finish
  useEffect(() => {
    if (!match) return;
    const needsPoll =
      match.status === "waiting" ||
      match.status === "active" ||
      (match.status === "open" && match.me.finished);
    if (!needsPoll) return;

    const intervalMs = match.status === "waiting" ? 2000 : 2500;
    const id = window.setInterval(() => {
      void loadMatch(match.id, false);
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [match, loadMatch]);

  // Wait elapsed counter while in waiting radar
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

  // Local smooth countdown while player is actively answering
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
        setError(data.error ?? "Gagal mengubah ke Tantangan Terbuka.");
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
    // Sync secara asinkron ke server agar progress bar lawan bergerak live!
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
      <div className="mx-auto max-w-2xl rounded-3xl border border-amber-500/35 bg-[#121216] p-7 text-center">
        <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-amber-400/40 bg-amber-500/15 text-amber-300">
          <Swords className="h-6 w-6" />
        </span>
        <h1 className="mt-4 text-xl font-bold text-white">
          Arena By-1 Ranked Hampir Siap!
        </h1>
        <p className="mt-2 text-xs leading-relaxed text-[#A4A8B8] sm:text-sm">
          Tabel database Arena (`arena_ratings` &amp; `arena_matches`) belum dijalankan di Supabase.
          Admin cukup jalankan file SQL{" "}
          <code className="rounded bg-white/[0.08] px-1.5 py-0.5 text-amber-200">
            supabase/migrations/202612270001_arena_1v1_ranked.sql
          </code>{" "}
          di Supabase SQL Editor, lalu muat ulang halaman ini.
        </p>
      </div>
    );
  }

  // ======================= VIEW B: WAITING RADAR =======================
  if (match && match.status === "waiting") {
    const inviteLink = buildInviteLink(match.roomCode);
    const inviteText = [
      `⚔️ *AYO BY-1 SKD CPNS RANKED LIVE!*`,
      `Aku tantang kamu adu cepat & tepat ${ARENA_MODES[match.mode].label} di TembusASN!`,
      `• Kode Room: *${match.roomCode}*`,
      `• Link langsung masuk arena: ${inviteLink}`,
      referralCode ? `(Bonus kode diskon Rp 2rb–3rb: ${referralCode})` : "",
    ]
      .filter(Boolean)
      .join("\n");

    const waInviteHref = `https://wa.me/?text=${encodeURIComponent(inviteText)}`;
    const threadsInviteHref = `https://www.threads.net/intent/post?text=${encodeURIComponent(inviteText)}`;
    const myTier = getRankTier(match.me.ratingBefore);

    return (
      <div className="mx-auto max-w-2xl space-y-5">
        <div className="relative overflow-hidden rounded-3xl border border-[#00D2FF]/35 bg-gradient-to-b from-[#0E182B] via-[#121219] to-[#111116] p-6 text-center sm:p-9">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-[#00D2FF]/45 bg-[#00D2FF]/15 text-[#7DE2FF] shadow-[0_0_40px_rgba(0,210,255,0.35)]">
            <Radio className="h-8 w-8 animate-pulse" />
          </div>

          <span className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-purple-400/35 bg-purple-500/15 px-3 py-1 text-xs font-bold text-purple-200">
            {match.matchType === "private_room"
              ? "Room By-1 Teman • Menunggu Lawan Gabung"
              : `Mencari Lawan Orang Asli Online... (${waitElapsedSec} dtk)`}
          </span>

          <h1 className="mt-3 text-2xl font-bold text-white">
            {ARENA_MODES[match.mode].label}
          </h1>
          <p className="mt-1 text-xs text-[#A4A8B8]">
            {myTier.icon} {match.me.name} ({match.me.ratingBefore} RP) •{" "}
            {match.questionPool === "vip" ? "Pool Eksklusif VIP 674/2026" : "Pool Reguler (Gratis)"}
          </p>

          {/* Kode Room Besar */}
          <div className="mx-auto mt-6 max-w-md rounded-2xl border border-white/[0.1] bg-[#0A0B10] p-4">
            <p className="text-[11px] font-medium uppercase tracking-wider text-[#8C8C9A]">
              Kode Room By-1 (Bisa langsung diundang ke teman!)
            </p>
            <div className="mt-2 flex items-center justify-center gap-3">
              <span className="font-mono text-3xl font-black tracking-[0.22em] text-[#00D2FF]">
                {match.roomCode}
              </span>
              <button
                type="button"
                onClick={() => void handleCopy("room-code", match.roomCode)}
                className="inline-flex items-center gap-1 rounded-xl border border-white/[0.12] bg-white/[0.05] px-3 py-2 text-xs font-semibold text-white hover:bg-white/[0.1]"
              >
                {copiedKey === "room-code" ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                    Tersalin
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Salin
                  </>
                )}
              </button>
            </div>

            <div className="mt-4 flex flex-wrap justify-center gap-2">
              <a
                href={waInviteHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-bold text-[#05180E] hover:bg-emerald-400"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                Undang via WA
              </a>
              <a
                href={threadsInviteHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-purple-400/35 bg-purple-500/15 px-3.5 py-2 text-xs font-bold text-purple-200 hover:bg-purple-500/25"
              >
                <AtSign className="h-3.5 w-3.5" />
                Tantang di Threads
              </a>
              <button
                type="button"
                onClick={() => void handleCopy("invite-link", inviteLink)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.12] bg-white/[0.04] px-3.5 py-2 text-xs font-semibold text-[#D4D4E0] hover:text-white"
              >
                {copiedKey === "invite-link" ? "Link Tersalin!" : "Salin Link"}
              </button>
            </div>
          </div>

          {/* Smart Hybrid Escape Hatch: Main Duluan & Buka di Papan Tantangan Terbuka */}
          <div className="mt-6 rounded-2xl border border-emerald-500/25 bg-emerald-500/[0.07] p-4 text-left">
            <p className="text-xs font-bold text-emerald-200">
              Tidak mau menunggu di jam sepi? Tetap bisa lawan orang asli!
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[#B8CEC5]">
              Klik tombol di bawah untuk langsung mengerjakan 10 soal sekarang. Skormu akan tayang
              di <strong>Papan Tantangan Terbuka</strong> agar lawan orang asli berikutnya langsung
              adu skor &amp; menghitung Rank Point ELO kalian berdua!
            </p>
            <button
              type="button"
              disabled={busyAction !== null}
              onClick={() => void handleConvertToOpen()}
              className="btn-glow mt-3 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#00D2FF] to-[#3B82F6] px-4 py-2.5 text-xs font-bold text-[#06090F] hover:brightness-110 disabled:opacity-60"
            >
              {busyAction === "convert_open" ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Zap className="h-3.5 w-3.5" />
              )}
              Main Sekarang &amp; Buka Tantangan Terbuka
            </button>
          </div>

          <div className="mt-5">
            <button
              type="button"
              disabled={busyAction !== null}
              onClick={() => void handleCancelWaiting()}
              className="text-xs font-medium text-[#8C8C9A] hover:text-rose-300"
            >
              Batalkan &amp; Kembali ke Lobby
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ======================= VIEW C: LIVE 1V1 BATTLE =======================
  if (match && isActivelyPlaying) {
    const q = match.questions[currentIdx];
    const totalQ = match.questions.length;
    const myAnswered = Object.keys(localAnswers).length;
    const myTier = getRankTier(match.me.ratingBefore);
    const oppTier = match.opponent ? getRankTier(match.opponent.ratingBefore) : null;
    const isLowTime = displaySeconds <= 60;

    return (
      <div className="mx-auto max-w-4xl space-y-5">
        {/* Live VS HUD Scoreboard */}
        <div className="rounded-2xl border border-[#00D2FF]/30 bg-gradient-to-r from-[#0E1626] via-[#121218] to-[#1A1228] p-4 sm:p-5">
          <div className="grid grid-cols-11 items-center gap-2 sm:gap-4">
            {/* ME */}
            <div className="col-span-4">
              <div className="flex items-center gap-1.5">
                <span className="truncate text-xs font-bold text-white sm:text-sm">
                  {match.me.name}
                </span>
                <span className="hidden rounded-full border border-[#00D2FF]/35 bg-[#00D2FF]/15 px-1.5 py-0.5 text-[9px] font-bold text-[#7DE2FF] sm:inline">
                  KAMU
                </span>
              </div>
              <p className="text-[10px] text-[#9A9AA6]">
                {myTier.icon} {match.me.ratingBefore} RP
              </p>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/[0.08]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#00D2FF] to-[#3B82F6] transition-all duration-300"
                  style={{ width: `${Math.round((myAnswered / Math.max(1, totalQ)) * 100)}%` }}
                />
              </div>
              <p className="mt-1 font-mono text-[10px] text-[#7DE2FF]">
                {myAnswered}/{totalQ} dijawab
              </p>
            </div>

            {/* CENTER TIMER */}
            <div className="col-span-3 text-center">
              <div
                className={`inline-flex items-center justify-center gap-1 rounded-xl border px-2.5 py-1.5 font-mono text-sm font-black sm:text-base ${
                  isLowTime
                    ? "border-rose-500/55 bg-rose-500/15 text-rose-300"
                    : "border-white/[0.12] bg-[#090A0F] text-white"
                }`}
              >
                <Clock className="h-3.5 w-3.5 text-[#00D2FF]" />
                {formatClock(displaySeconds)}
              </div>
              <p className="mt-1 text-[10px] font-bold uppercase tracking-wider text-purple-300">
                ⚔️ {ARENA_MODES[match.mode].shortLabel}
              </p>
            </div>

            {/* OPPONENT */}
            <div className="col-span-4 text-right">
              {match.opponent ? (
                <>
                  <div className="flex items-center justify-end gap-1.5">
                    <span className="truncate text-xs font-bold text-white sm:text-sm">
                      {match.opponent.name}
                    </span>
                  </div>
                  <p className="text-[10px] text-[#9A9AA6]">
                    {oppTier?.icon} {match.opponent.ratingBefore} RP
                  </p>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/[0.08]">
                    <div
                      className="ml-auto h-full rounded-full bg-gradient-to-l from-purple-400 to-rose-400 transition-all duration-500"
                      style={{
                        width: `${Math.round(
                          (match.opponent.answeredCount / Math.max(1, totalQ)) * 100
                        )}%`,
                      }}
                    />
                  </div>
                  <p className="mt-1 font-mono text-[10px] text-purple-200">
                    {match.opponent.finished
                      ? match.opponent.score !== null
                        ? `Selesai • ${match.opponent.score}/50`
                        : "Lawan sudah selesai (10/10)!"
                      : `${match.opponent.answeredCount}/${totalQ} dijawab`}
                  </p>
                </>
              ) : (
                <div className="text-right">
                  <p className="text-xs font-bold text-emerald-300">Tantangan Terbuka</p>
                  <p className="mt-0.5 text-[10px] text-[#9A9AA6]">
                    Cetak skor terbaikmu untuk ditantang pejuang asli lain!
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 10-Number Quick Navigator + Finish Button */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {match.questions.map((item, idx) => {
              const active = idx === currentIdx;
              const answered = Boolean(localAnswers[item.id]);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setCurrentIdx(idx)}
                  className={`h-8 w-8 rounded-lg font-mono text-xs font-bold transition-all ${
                    active
                      ? "border border-[#00D2FF] bg-[#00D2FF] text-[#06090F]"
                      : answered
                        ? "border border-emerald-500/45 bg-emerald-500/15 text-emerald-300"
                        : "border border-white/[0.1] bg-[#121216] text-[#8C8C9A] hover:text-white"
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            disabled={busyAction === "submit"}
            onClick={() => void handleSubmitMatch()}
            className="rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-[#05180E] hover:bg-emerald-400 disabled:opacity-60"
          >
            {busyAction === "submit" ? "Menghitung..." : `Kirim & Selesai (${myAnswered}/${totalQ})`}
          </button>
        </div>

        {error && (
          <div className="rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-200">
            {error}
          </div>
        )}

        {/* Active Question Card */}
        {q && (
          <div className="rounded-2xl border border-white/[0.09] bg-[#121216] p-5 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="rounded-md border border-[#00D2FF]/35 bg-[#00D2FF]/12 px-2 py-0.5 font-mono text-[11px] font-bold text-[#7DE2FF]">
                  #{q.order} • {q.subtest}
                </span>
                <span className="text-xs font-medium text-[#9A9AA6]">{q.topic}</span>
              </div>
              <span className="font-mono text-[11px] text-[#787886]">
                Room {match.roomCode}
              </span>
            </div>

            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[#F2F2F7] sm:text-[15px]">
              {q.question_text}
            </p>

            {/* Support Figural / Diagram Image on Question */}
            {q.image_url && (
              <div className="mt-4 overflow-hidden rounded-xl border border-white/[0.1] bg-[#0B0C11] p-3">
                <div className="relative mx-auto max-w-lg">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={q.image_url}
                    alt={`Ilustrasi soal ${q.order}`}
                    className="mx-auto max-h-64 w-auto rounded-lg object-contain"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setZoomImage({ src: q.image_url!, alt: `Ilustrasi soal ${q.order}` })
                    }
                    className="absolute right-2 bottom-2 inline-flex items-center gap-1 rounded-lg border border-white/20 bg-black/70 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-black"
                  >
                    <Maximize2 className="h-3 w-3" />
                    Perbesar
                  </button>
                </div>
              </div>
            )}

            {/* Options A–E (supports visual Figural option images!) */}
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
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => handleSelectOption(q.id, opt.key)}
                    className={`flex items-start gap-3 rounded-xl border p-3.5 text-left text-xs transition-all sm:text-sm ${
                      picked
                        ? "border-[#00D2FF] bg-[#00D2FF]/12 text-white shadow-[0_0_24px_-10px_rgba(0,210,255,0.6)]"
                        : "border-white/[0.08] bg-[#0B0C11] text-[#D4D4E0] hover:border-white/[0.22] hover:bg-white/[0.03]"
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-bold ${
                        picked
                          ? "bg-[#00D2FF] text-[#06090F]"
                          : "border border-white/[0.12] bg-white/[0.04] text-[#9A9AA6]"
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
                          className="mb-1.5 max-h-28 w-auto rounded-md bg-white/[0.03] object-contain"
                        />
                      )}
                      {opt.text && <span className="leading-relaxed">{opt.text}</span>}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="mt-6 flex items-center justify-between border-t border-white/[0.08] pt-4">
              <button
                type="button"
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.1] bg-white/[0.04] px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/[0.08] disabled:opacity-40"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Sebelumnya
              </button>

              {currentIdx < totalQ - 1 ? (
                <button
                  type="button"
                  onClick={() => setCurrentIdx((i) => Math.min(totalQ - 1, i + 1))}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#00D2FF] to-[#3B82F6] px-5 py-2.5 text-xs font-bold text-[#06090F] hover:brightness-110"
                >
                  Soal Berikutnya
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  disabled={busyAction === "submit"}
                  onClick={() => void handleSubmitMatch()}
                  className="btn-glow inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-5 py-2.5 text-xs font-bold text-[#05180E] hover:bg-emerald-400 disabled:opacity-60"
                >
                  {busyAction === "submit" ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  )}
                  Kirim &amp; Lihat Hasil Duel
                </button>
              )}
            </div>
          </div>
        )}

        {/* Image Zoom Modal */}
        {zoomImage && (
          <div
            onClick={() => setZoomImage(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
          >
            <div className="relative max-h-[90vh] max-w-4xl rounded-2xl border border-white/15 bg-[#121216] p-4">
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
                className="max-h-[82vh] w-auto rounded-xl object-contain"
              />
            </div>
          </div>
        )}
      </div>
    );
  }

  // ======================= VIEW D: WAITING FOR LIVE OPPONENT TO FINISH =======================
  if (match && match.status === "active" && match.me.finished) {
    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-[#00D2FF]/35 bg-[#121218] p-7 text-center sm:p-10">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-emerald-500/40 bg-emerald-500/15 text-emerald-300">
          <CheckCircle2 className="h-7 w-7" />
        </div>
        <h1 className="mt-4 text-xl font-bold text-white">
          Kamu Selesai Lebih Cepat ({formatClock(match.me.timeSec ?? 0)})!
        </h1>
        <p className="mt-2 text-xs leading-relaxed text-[#A4A8B8] sm:text-sm">
          Skor sementaramu:{" "}
          <strong className="font-mono text-[#00D2FF]">{match.me.score}/50</strong>. Sedang
          menunggu <strong className="text-white">{match.opponent?.name ?? "Lawan"}</strong>{" "}
          menyelesaikan soal ({match.opponent?.answeredCount ?? 0}/{match.questions.length} dijawab)...
        </p>
        <div className="mx-auto mt-5 max-w-xs">
          <div className="h-2.5 overflow-hidden rounded-full bg-white/[0.08]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-purple-400 to-[#00D2FF] transition-all duration-500"
              style={{
                width: `${Math.round(
                  ((match.opponent?.answeredCount ?? 0) / Math.max(1, match.questions.length)) * 100
                )}%`,
              }}
            />
          </div>
          <p className="mt-2 font-mono text-xs text-[#8C8C9A]">
            Sisa waktu pertandingan: {formatClock(match.remainingSeconds)}
          </p>
        </div>
      </div>
    );
  }

  // ======================= VIEW E: RESULT & HEAD-TO-HEAD REVIEW =======================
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
          `⚔️ Hasil Arena By-1 SKD CPNS Ranked di TembusASN:`,
          match.outcome === "win"
            ? `🏆 MENANG atas ${match.opponent?.name}! (${match.me.score} vs ${match.opponent?.score}) · +${match.me.ratingDelta} RP`
            : match.outcome === "draw"
              ? `🤝 SERI lawan ${match.opponent?.name}! (${match.me.score} vs ${match.opponent?.score})`
              : `🔥 Duel sengit lawan ${match.opponent?.name} (${match.me.score} vs ${match.opponent?.score}) — siap balas!`,
          `Rank sekarang: ${myTier.icon} ${myTier.name} (${myNewRating} RP)`,
          ``,
          `Berani By-1 SKD CPNS lawan orang asli? Gratis tanpa batas di ${baseUrl}/dashboard/arena${
            referralCode ? `?ref=${referralCode}` : ""
          }`,
        ].join("\n")
      : [
          `⚔️ Aku baru pasang Tantangan By-1 SKD CPNS (${ARENA_MODES[match.mode].label}) di TembusASN!`,
          `Berani kalahkan skorku dan rebut Rank Point ELO? Masuk langsung pakai link ini:`,
          challengeLink,
        ].join("\n");

    const waResultHref = `https://wa.me/?text=${encodeURIComponent(shareResultText)}`;
    const threadsResultHref = `https://www.threads.net/intent/post?text=${encodeURIComponent(shareResultText)}`;

    return (
      <div className="mx-auto max-w-4xl space-y-6">
        {/* Dramatic Match Result Header */}
        <section
          className={`relative overflow-hidden rounded-3xl border p-6 text-center sm:p-8 ${
            !isFinished
              ? "border-[#00D2FF]/40 bg-gradient-to-b from-[#0E1A2B] to-[#121216]"
              : match.outcome === "win"
                ? "border-emerald-400/50 bg-gradient-to-b from-[#0D211A] via-[#121418] to-[#111115]"
                : match.outcome === "loss"
                  ? "border-rose-500/40 bg-gradient-to-b from-[#221118] via-[#131216] to-[#111115]"
                  : "border-[#00D2FF]/40 bg-gradient-to-b from-[#111928] to-[#121216]"
          }`}
        >
          <div className="flex flex-wrap items-center justify-center gap-2">
            <span className="rounded-full border border-white/[0.12] bg-white/[0.05] px-3 py-1 text-[11px] font-bold text-[#D4D4E0]">
              {ARENA_MODES[match.mode].label} •{" "}
              {match.questionPool === "vip" ? "Pool VIP 674/2026" : "Pool Reguler"}
            </span>
            {isFinished && (
              <span
                className={`rounded-full px-3 py-1 font-mono text-xs font-extrabold ${
                  match.me.ratingDelta > 0
                    ? "border border-emerald-400/45 bg-emerald-500/20 text-emerald-300"
                    : match.me.ratingDelta < 0
                      ? "border border-rose-400/45 bg-rose-500/20 text-rose-300"
                      : "border border-white/15 bg-white/10 text-white"
                }`}
              >
                {match.me.ratingDelta >= 0 ? `+${match.me.ratingDelta}` : match.me.ratingDelta} RP
              </span>
            )}
          </div>

          <h1 className="mt-4 text-2xl font-black tracking-tight text-white sm:text-4xl">
            {!isFinished
              ? "Tantangan Terbukamu Sudah Tayang! ⚔️"
              : match.outcome === "win"
                ? "KEMENANGAN! 🏆"
                : match.outcome === "draw"
                  ? "PERTANDINGAN SERI! 🤝"
                  : "KALAH TIPIS — SIAP BALAS! 🔥"}
          </h1>

          <p className="mx-auto mt-2 max-w-xl text-xs leading-relaxed text-[#A8B0C2] sm:text-sm">
            {!isFinished
              ? `Skormu (${match.me.score}/50 dalam ${formatClock(match.me.timeSec ?? 0)}) sudah masuk Papan Tantangan Terbuka. Begitu ada pejuang asli menerima tantanganmu, Rank Point ELO kalian berdua otomatis dihitung!`
              : `Rank terbarumu: ${myTier.icon} ${myTier.name} (${myNewRating} RP)`}
          </p>

          {/* Head-to-Head Scoreboard */}
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-[#00D2FF]/35 bg-[#0B0E16] p-5 text-left">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase text-[#7DE2FF]">Kamu</span>
                <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${myTier.badgeClass}`}>
                  {myTier.icon} {myNewRating} RP
                </span>
              </div>
              <div className="mt-1 text-base font-bold text-white">{match.me.name}</div>
              <div className="mt-3 flex items-baseline justify-between">
                <span className="font-mono text-4xl font-black text-white">
                  {match.me.score}
                  <span className="text-sm font-medium text-[#7A7A8C]">/50</span>
                </span>
                <span className="font-mono text-xs text-[#9A9AA6]">
                  ⏱ {formatClock(match.me.timeSec ?? 0)}
                </span>
              </div>
            </div>

            <div className="rounded-2xl border border-white/[0.1] bg-[#0B0C11] p-5 text-left">
              {match.opponent ? (
                <>
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase text-purple-300">Lawan</span>
                    {oppTier && (
                      <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${oppTier.badgeClass}`}>
                        {oppTier.icon}{" "}
                        {match.opponent.ratingBefore + match.opponent.ratingDelta} RP
                      </span>
                    )}
                  </div>
                  <div className="mt-1 text-base font-bold text-white">{match.opponent.name}</div>
                  <div className="mt-3 flex items-baseline justify-between">
                    <span className="font-mono text-4xl font-black text-purple-200">
                      {match.opponent.score ?? "—"}
                      <span className="text-sm font-medium text-[#7A7A8C]">/50</span>
                    </span>
                    <span className="font-mono text-xs text-[#9A9AA6]">
                      ⏱ {formatClock(match.opponent.timeSec ?? 0)}
                    </span>
                  </div>
                </>
              ) : (
                <div className="flex h-full flex-col justify-between">
                  <div>
                    <span className="text-[11px] font-bold uppercase text-amber-300">
                      Menunggu Penantang Orang Asli
                    </span>
                    <p className="mt-1.5 text-xs text-[#A4A8B8]">
                      Kode Room: <strong className="font-mono text-white">{match.roomCode}</strong>
                      . Bagikan langsung ke temanmu agar duel cepat selesai!
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleCopy("open-link", challengeLink)}
                    className="mt-3 inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#00D2FF]/40 bg-[#00D2FF]/15 px-3 py-2 text-xs font-bold text-[#7DE2FF]"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    {copiedKey === "open-link" ? "Link Tantangan Tersalin!" : "Salin Link Tantangan"}
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Action Row */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={exitToLobby}
              className="btn-glow inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#00D2FF] to-[#3B82F6] px-5 py-3 text-xs font-bold text-[#06090F] hover:brightness-110"
            >
              <Swords className="h-4 w-4" />
              Cari Lawan Baru / Lobby Arena
            </button>
            <a
              href={threadsResultHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-purple-400/35 bg-purple-500/15 px-4 py-3 text-xs font-bold text-purple-200 hover:bg-purple-500/25"
            >
              <AtSign className="h-3.5 w-3.5" />
              Share ke Threads
            </a>
            <a
              href={waResultHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/35 bg-emerald-500/15 px-4 py-3 text-xs font-bold text-emerald-300 hover:bg-emerald-500/25"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              Share ke WA
            </a>
          </div>
        </section>

        {/* Locked Explanations Upgrade Banner for Free Accounts */}
        {!isPremium && match.lockedExplanationsCount > 0 && (
          <div className="flex flex-col justify-between gap-4 rounded-2xl border border-amber-400/35 bg-gradient-to-r from-amber-500/[0.1] via-[#131218] to-[#0E1624] p-5 sm:flex-row sm:items-center">
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-200">
                <Crown className="h-4 w-4" />
                Buka Pembahasan 5 Lapis ({match.lockedExplanationsCount} Soal Terkunci) &amp; Pool
                Arena VIP 674/2026
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#B8BCCB]">
                Arena By-1 tetap 100% gratis dimainkan tanpa batas! Upgrade mulai{" "}
                <strong className="text-white">
                  {formatRupiah(siteConfig.plans.yearly.price)}/tahun
                </strong>{" "}
                atau{" "}
                <strong className="text-[#7DE2FF]">
                  {formatRupiah(siteConfig.plans.lifetime.price)} selamanya
                </strong>{" "}
                untuk membedah seluruh pembahasan pasca-duel dan bertarung di 33 Paket VIP terbaru.
              </p>
            </div>
            <Link
              href="/pricing"
              className="btn-glow inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#00D2FF] to-[#3B82F6] px-4 py-2.5 text-xs font-bold text-[#06090F]"
            >
              Buka Semua Pembahasan
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        )}

        {/* Per-Question Head-to-Head Breakdown */}
        <section className="space-y-4">
          <h2 className="text-base font-bold text-white">
            Rincian Adu Skor Per Soal ({match.questions.length} Soal)
          </h2>

          {match.questions.map((item) => {
            const myPts = item.myPoints ?? 0;
            const oppPts = item.opponentPoints;
            return (
              <div
                key={item.id}
                className="space-y-3 rounded-2xl border border-white/[0.08] bg-[#121216] p-4 sm:p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="rounded-md border border-[#00D2FF]/35 bg-[#00D2FF]/12 px-2 py-0.5 font-mono text-[11px] font-bold text-[#7DE2FF]">
                      #{item.order} • {item.subtest}
                    </span>
                    <span className="text-xs font-semibold text-white">{item.topic}</span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-bold ${
                        myPts === 5
                          ? "bg-emerald-500/15 text-emerald-300"
                          : "bg-rose-500/15 text-rose-300"
                      }`}
                    >
                      Kamu: {item.mySelectedKey ?? "—"} (+{myPts})
                    </span>
                    {isFinished && oppPts !== undefined && (
                      <span className="rounded-full bg-purple-500/15 px-2.5 py-0.5 font-bold text-purple-200">
                        Lawan: {item.opponentSelectedKey ?? "—"} (+{oppPts})
                      </span>
                    )}
                  </div>
                </div>

                <p className="whitespace-pre-line text-xs leading-relaxed text-[#E2E4EE] sm:text-sm">
                  {item.question_text}
                </p>

                {item.explanationLocked ? (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/[0.07] bg-[#0B0C11] px-3.5 py-2.5 text-xs text-[#9A9AA6]">
                    <span className="inline-flex items-center gap-1.5">
                      <Lock className="h-3.5 w-3.5 text-amber-300" />
                      Pembahasan 5 lapis &amp; Cara Cepat khusus Akun Akses Penuh.
                    </span>
                    <Link
                      href="/pricing"
                      className="font-bold text-[#7DE2FF] hover:text-white"
                    >
                      Buka Pembahasan →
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
            );
          })}
        </section>
      </div>
    );
  }

  // ======================= VIEW A: ARENA LOBBY =======================
  const myTier = getRankTier(lobby.myRating.rating);
  const tierPct = getTierProgressPercent(lobby.myRating.rating);
  const winRate =
    lobby.myRating.matchesPlayed > 0
      ? Math.round((lobby.myRating.wins / lobby.myRating.matchesPlayed) * 100)
      : 0;

  return (
    <div className="space-y-6">
      {/* Top Hero: Player Rank Badge + Global Position */}
      <section className="relative overflow-hidden rounded-3xl border border-[#00D2FF]/30 bg-gradient-to-br from-[#0F172B] via-[#121219] to-[#1A112A] p-6 sm:p-7">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -right-20 h-60 w-60 rounded-full bg-[#00D2FF]/15 blur-3xl"
        />

        <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-purple-400/40 bg-purple-500/15 px-3 py-1 text-xs font-bold text-purple-200">
                <Swords className="h-3.5 w-3.5" />
                ARENA BY-1 SKD RANKED • 100% LAWAN ORANG ASLI
              </span>
              {lobby.onlineWaitingCount > 0 && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-2.5 py-1 text-[11px] font-bold text-emerald-300">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
                  {lobby.onlineWaitingCount} Pejuang Sedang Antre Live!
                </span>
              )}
            </div>

            <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              Adu Cepat &amp; Tepat 1-vs-1, Rebut Rank{" "}
              <span className="bg-gradient-to-r from-[#00D2FF] to-emerald-300 bg-clip-text text-transparent">
                Garuda ASN
              </span>
            </h1>
            <p className="mt-1.5 max-w-xl text-xs leading-relaxed text-[#A4A8B8] sm:text-sm">
              Main gratis tanpa batas! Tantang pejuang CPNS asli secara live, buat Room Kode 1-vs-1
              bareng teman WA/Threads, atau terima Tantangan Terbuka untuk mendaki 6 Tier Rank ELO.
            </p>
          </div>

          {/* Player Rank Card */}
          <div className="w-full rounded-2xl border border-white/[0.12] bg-[#0A0C12]/90 p-4 sm:p-5 lg:w-[360px] lg:shrink-0">
            <div className="flex items-center justify-between gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-extrabold ${myTier.badgeClass}`}
              >
                <span>{myTier.icon}</span>
                Tier {myTier.name}
              </span>
              <span className="font-mono text-xs font-bold text-[#9A9AA6]">
                {lobby.myRankPosition ? `Peringkat #${lobby.myRankPosition}` : "Belum Ranked"}
              </span>
            </div>

            <div className="mt-3 flex items-baseline justify-between">
              <div>
                <span className="font-mono text-3xl font-black text-white">
                  {lobby.myRating.rating}
                </span>
                <span className="ml-1 text-xs font-bold text-[#00D2FF]">RP</span>
              </div>
              {lobby.myRating.winStreak >= 2 && (
                <span className="inline-flex items-center gap-1 rounded-full bg-orange-500/15 px-2.5 py-0.5 text-[11px] font-bold text-orange-300">
                  <Flame className="h-3.5 w-3.5" />
                  Streak ×{lobby.myRating.winStreak}
                </span>
              )}
            </div>

            <div className="mt-2.5">
              <div className="flex justify-between text-[10px] text-[#8C8C9A]">
                <span>Progres Tier</span>
                <span>
                  {myTier.nextRating
                    ? `${myTier.nextRating - lobby.myRating.rating} RP lagi naik tier`
                    : "Tier Tertinggi Tercapai!"}
                </span>
              </div>
              <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/[0.08]">
                <div
                  className={`h-full rounded-full ${myTier.barClass}`}
                  style={{ width: `${tierPct}%` }}
                />
              </div>
            </div>

            <div className="mt-3 grid grid-cols-3 gap-2 border-t border-white/[0.07] pt-3 text-center font-mono text-xs">
              <div>
                <div className="text-[10px] text-[#8C8C9A]">Menang</div>
                <div className="font-bold text-emerald-300">{lobby.myRating.wins}</div>
              </div>
              <div>
                <div className="text-[10px] text-[#8C8C9A]">Kalah</div>
                <div className="font-bold text-rose-300">{lobby.myRating.losses}</div>
              </div>
              <div>
                <div className="text-[10px] text-[#8C8C9A]">Win Rate</div>
                <div className="font-bold text-white">{winRate}%</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Resume Active Match Banner */}
      {lobby.activeMatch && (
        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-emerald-400/40 bg-emerald-500/[0.09] p-4 sm:flex-row sm:items-center">
          <div className="text-xs text-emerald-100">
            <strong>Kamu masih punya pertandingan aktif!</strong> Room{" "}
            <span className="font-mono font-bold text-white">{lobby.activeMatch.roomCode}</span> (
            {ARENA_MODES[lobby.activeMatch.mode].label}).
          </div>
          <button
            type="button"
            onClick={() => void loadMatch(lobby.activeMatch!.id, true)}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-[#05180E] hover:bg-emerald-400"
          >
            Lanjutkan Duel Sekarang
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Match Launchpad */}
      <section className="rounded-2xl border border-white/[0.09] bg-[#121216] p-5 sm:p-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left: Mode & Pool Selection */}
          <div className="space-y-4 lg:col-span-7">
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-[#9A9AA6]">
                1. Pilih Mode Pertandingan
              </label>
              <div className="mt-2.5 grid grid-cols-2 gap-2.5">
                {(Object.values(ARENA_MODES) as Array<(typeof ARENA_MODES)[ArenaMode]>).map((m) => {
                  const active = selectedMode === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setSelectedMode(m.id)}
                      className={`rounded-xl border p-3 text-left transition-all ${
                        active
                          ? "border-[#00D2FF] bg-[#00D2FF]/12 text-white"
                          : "border-white/[0.08] bg-[#0B0C11] text-[#C8C8D4] hover:border-white/[0.2]"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs font-bold">{m.shortLabel}</span>
                        <span className="font-mono text-[10px] text-[#7DE2FF]">
                          {Math.round(m.durationSeconds / 60)}m • 10 soal
                        </span>
                      </div>
                      <p className="mt-1 line-clamp-1 text-[10px] text-[#8C8C9A]">
                        {m.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-[#9A9AA6]">
                2. Pilih Pool Bank Soal
              </label>
              <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setSelectedPool("regular")}
                  className={`rounded-xl border p-3 text-left transition-all ${
                    selectedPool === "regular"
                      ? "border-emerald-400/60 bg-emerald-500/12 text-white"
                      : "border-white/[0.08] bg-[#0B0C11] text-[#C8C8D4]"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold">Pool Reguler (3.300 Soal)</span>
                    <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                      Gratis ∞
                    </span>
                  </div>
                  <p className="mt-1 text-[10px] text-[#8C8C9A]">
                    Bebas main tanpa batas untuk semua akun.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (!isPremium) {
                      setError(
                        "Pool Eksklusif VIP (3.630 soal 674/2026) khusus Akun Akses Penuh. Kamu tetap bisa main gratis tanpa batas di Pool Reguler!"
                      );
                      return;
                    }
                    setError(null);
                    setSelectedPool("vip");
                  }}
                  className={`rounded-xl border p-3 text-left transition-all ${
                    selectedPool === "vip"
                      ? "border-amber-400/60 bg-amber-500/12 text-white"
                      : "border-white/[0.08] bg-[#0B0C11] text-[#C8C8D4]"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-200">
                      {isPremium ? <Crown className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
                      Pool VIP 674/2026
                    </span>
                    <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold text-amber-200">
                      {isPremium ? "Aktif" : "VIP"}
                    </span>
                  </div>
                  <p className="mt-1 text-[10px] text-[#8C8C9A]">
                    33 Paket Ultra HOTS: Induktif, 3-Data P-Q-R, Matriks 3×3 &amp; TKP AI.
                  </p>
                </button>
              </div>
            </div>
          </div>

          {/* Right: Play Buttons & Join Code */}
          <div className="flex flex-col justify-between gap-4 rounded-2xl border border-white/[0.08] bg-[#0B0C11] p-4 sm:p-5 lg:col-span-5">
            <div className="space-y-3">
              <button
                type="button"
                disabled={busyAction !== null}
                onClick={() => void handleStartMatchmaking()}
                className="btn-glow inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#00D2FF] to-[#3B82F6] px-5 py-3.5 text-sm font-extrabold text-[#06090F] transition-all hover:brightness-110 disabled:opacity-60"
              >
                {busyAction === "matchmake" ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Swords className="h-4 w-4" />
                )}
                Cari Lawan Online (Ranked)
              </button>

              <button
                type="button"
                disabled={busyAction !== null}
                onClick={() => void handleCreatePrivateRoom()}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-purple-400/40 bg-purple-500/15 px-5 py-3 text-xs font-bold text-purple-100 hover:bg-purple-500/25 disabled:opacity-60"
              >
                {busyAction === "room" ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Users className="h-3.5 w-3.5" />
                )}
                Buat Room Kode By-1 (Ajak Teman)
              </button>
            </div>

            <div className="border-t border-white/[0.08] pt-4">
              <p className="text-[11px] font-semibold text-[#9A9AA6]">
                Punya Kode Room dari Teman?
              </p>
              <div className="mt-2 flex gap-2">
                <input
                  type="text"
                  maxLength={8}
                  value={joinCodeInput}
                  onChange={(e) => setJoinCodeInput(e.target.value.toUpperCase())}
                  placeholder="Misal: A7K9M2"
                  className="w-full rounded-xl border border-white/[0.1] bg-[#121216] px-3 py-2 font-mono text-xs uppercase text-white placeholder:font-sans placeholder:normal-case placeholder:text-[#666676] focus:border-[#00D2FF]/60 focus:outline-none"
                />
                <button
                  type="button"
                  disabled={busyAction !== null || joinCodeInput.trim().length < 4}
                  onClick={() => void handleJoinRoom({ roomCode: joinCodeInput })}
                  className="shrink-0 rounded-xl border border-[#00D2FF]/45 bg-[#00D2FF]/15 px-4 py-2 text-xs font-bold text-[#7DE2FF] hover:bg-[#00D2FF]/25 disabled:opacity-45"
                >
                  {busyAction === "join" ? "..." : "Gabung"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Tier Ladder Mini Legend */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/[0.07] bg-[#121216]/70 px-4 py-3 text-[11px] text-[#9A9AA6]">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-semibold text-white">6 Tier Rank:</span>
          {ARENA_TIERS.map((t) => (
            <span
              key={t.id}
              className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold ${t.badgeClass}`}
            >
              {t.icon} {t.name} ({t.minRating}+)
            </span>
          ))}
        </div>
        <button
          type="button"
          onClick={() => void refreshLobby()}
          className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#7DE2FF] hover:text-white"
        >
          <RefreshCw className="h-3 w-3" />
          Segarkan
        </button>
      </div>

      {/* 3-Tab Arena Hub */}
      <section className="rounded-2xl border border-white/[0.09] bg-[#121216] p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-2 border-b border-white/[0.08] pb-4">
          {[
            {
              id: "open" as const,
              label: `Papan Tantangan Terbuka (${lobby.openChallenges.length})`,
              icon: Swords,
            },
            {
              id: "leaderboard" as const,
              label: `Klasemen Rank (${lobby.leaderboard.length})`,
              icon: Trophy,
            },
            {
              id: "history" as const,
              label: `Riwayat Duelku (${lobby.myRecentMatches.length})`,
              icon: Clock,
            },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = lobbyTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setLobbyTab(tab.id)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-all ${
                  active
                    ? "border border-[#00D2FF]/45 bg-[#00D2FF]/15 text-[#7DE2FF]"
                    : "border border-white/[0.08] bg-[#0B0C11] text-[#9A9AA6] hover:text-white"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* TAB 1: OPEN CHALLENGES */}
        {lobbyTab === "open" && (
          <div className="mt-4 space-y-3">
            {lobby.openChallenges.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-white/[0.12] bg-[#0B0C11] p-7 text-center">
                <p className="text-sm font-bold text-white">
                  Belum ada Tantangan Terbuka dari pejuang lain saat ini
                </p>
                <p className="mt-1 text-xs text-[#9A9AA6]">
                  Klik <strong>Cari Lawan Online</strong> (lalu pilih <em>Main Sekarang &amp; Buka
                  Tantangan Terbuka</em>) atau buat <strong>Room Kode By-1</strong> buat ajak teman!
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {lobby.openChallenges.map((ch) => {
                  const tier = getRankTier(ch.challengerRating);
                  const isVipLocked = ch.questionPool === "vip" && !isPremium;
                  return (
                    <div
                      key={ch.id}
                      className="flex flex-col justify-between gap-3 rounded-2xl border border-white/[0.08] bg-[#0B0C11] p-4 sm:flex-row sm:items-center"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold ${tier.badgeClass}`}
                          >
                            {tier.icon} {ch.challengerRating} RP
                          </span>
                          <span className="rounded-md bg-white/[0.06] px-2 py-0.5 font-mono text-[10px] font-bold text-[#7DE2FF]">
                            {ARENA_MODES[ch.mode].shortLabel}
                          </span>
                          {ch.questionPool === "vip" && (
                            <span className="rounded-md bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold text-amber-200">
                              VIP 674/2026
                            </span>
                          )}
                        </div>
                        <p className="mt-2 truncate text-sm font-bold text-white">
                          {ch.challengerName}
                        </p>
                        <p className="mt-0.5 text-[11px] text-[#8C8C9A]">
                          10 soal ({Math.round(ch.durationSeconds / 60)} menit) •{" "}
                          {formatTimeAgo(ch.createdAt)}
                        </p>
                      </div>

                      {isVipLocked ? (
                        <Link
                          href="/pricing"
                          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-amber-400/40 bg-amber-500/15 px-3.5 py-2 text-xs font-bold text-amber-200"
                        >
                          <Lock className="h-3.5 w-3.5" />
                          Buka VIP
                        </Link>
                      ) : (
                        <button
                          type="button"
                          disabled={busyAction !== null}
                          onClick={() => void handleJoinRoom({ matchId: ch.id })}
                          className="btn-glow inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#00D2FF] to-[#3B82F6] px-4 py-2.5 text-xs font-bold text-[#06090F] hover:brightness-110 disabled:opacity-60"
                        >
                          {busyAction === `accept-${ch.id}` ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Swords className="h-3.5 w-3.5" />
                          )}
                          Lawan!
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: LEADERBOARD */}
        {lobbyTab === "leaderboard" && (
          <div className="mt-4">
            {lobby.leaderboard.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-white/[0.12] bg-[#0B0C11] p-7 text-center text-xs text-[#9A9AA6]">
                Belum ada pertandingan selesai. Jadilah peringkat #1 pertama di Arena By-1 Ranked!
              </div>
            ) : (
              <div className="space-y-2">
                {lobby.leaderboard.map((row, idx) => {
                  const tier = getRankTier(row.rating);
                  const isMe = row.userId === userId;
                  return (
                    <div
                      key={row.userId}
                      className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 ${
                        isMe
                          ? "border-[#00D2FF]/45 bg-[#00D2FF]/[0.08]"
                          : "border-white/[0.07] bg-[#0B0C11]"
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="w-7 text-center font-mono text-xs font-black text-[#9A9AA6]">
                          {idx === 0 ? "🥇" : idx === 1 ? "🥈" : idx === 2 ? "🥉" : `#${idx + 1}`}
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="truncate text-xs font-bold text-white sm:text-sm">
                              {row.displayName}
                            </span>
                            {isMe && (
                              <span className="rounded bg-[#00D2FF]/20 px-1.5 py-0.5 text-[9px] font-bold text-[#7DE2FF]">
                                KAMU
                              </span>
                            )}
                            {row.winStreak >= 3 && (
                              <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-orange-300">
                                <Flame className="h-3 w-3" />×{row.winStreak}
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-[#8C8C9A]">
                            {tier.icon} {tier.name} • {row.wins}M / {row.losses}K / {row.draws}S
                          </p>
                        </div>
                      </div>

                      <div className="shrink-0 text-right font-mono">
                        <span className="text-base font-black text-white">{row.rating}</span>
                        <span className="ml-1 text-[10px] font-bold text-[#00D2FF]">RP</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: MY RECENT MATCHES */}
        {lobbyTab === "history" && (
          <div className="mt-4 space-y-2.5">
            {lobby.myRecentMatches.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-white/[0.12] bg-[#0B0C11] p-7 text-center text-xs text-[#9A9AA6]">
                Kamu belum memiliki riwayat duel. Ayo mulai pertandingan Ranked pertamamu!
              </div>
            ) : (
              lobby.myRecentMatches.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-white/[0.08] bg-[#0B0C11] p-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase ${
                          item.result === "win"
                            ? "bg-emerald-500/20 text-emerald-300"
                            : item.result === "loss"
                              ? "bg-rose-500/20 text-rose-300"
                              : item.result === "draw"
                                ? "bg-[#00D2FF]/20 text-[#7DE2FF]"
                                : "bg-amber-500/20 text-amber-200"
                        }`}
                      >
                        {item.result === "win"
                          ? `Menang (+${item.ratingDelta} RP)`
                          : item.result === "loss"
                            ? `Kalah (${item.ratingDelta} RP)`
                            : item.result === "draw"
                              ? "Seri"
                              : "Menunggu Penantang"}
                      </span>
                      <span className="font-mono text-[11px] text-[#9A9AA6]">
                        {ARENA_MODES[item.mode].shortLabel} • Room {item.roomCode}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs font-semibold text-white">
                      {item.opponentName
                        ? `Kamu (${item.myScore}) vs ${item.opponentName} (${item.opponentScore ?? "—"})`
                        : `Skor Tantanganmu: ${item.myScore}/50 • Tayang di Papan Terbuka`}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => void loadMatch(item.id, true)}
                    className="inline-flex shrink-0 items-center justify-center gap-1 rounded-xl border border-white/[0.12] bg-white/[0.04] px-3.5 py-2 text-xs font-semibold text-white hover:border-[#00D2FF]/45 hover:text-[#7DE2FF]"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    Lihat Rincian
                  </button>
                </div>
              ))
            )}
          </div>
        )}
      </section>

      {/* Anti-Cheat & Info Footer */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/[0.06] bg-white/[0.02] px-4 py-3 text-[11px] text-[#8C8C9A]">
        <span className="inline-flex items-center gap-1.5">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
          Penilaian 100% dihitung server &amp; 100% lawan pejuang asli (tanpa bot palsu).
        </span>
        <span>Skor seri ditentukan oleh waktu pengerjaan tercepat.</span>
      </div>
    </div>
  );
}
