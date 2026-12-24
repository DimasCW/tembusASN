"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck2,
  CheckCircle2,
  Circle,
  Clock,
  Flame,
  Lock,
  Sparkles,
  Target,
  Trophy,
} from "lucide-react";
import { formatRupiah, siteConfig } from "@/lib/config";
import { ROADMAP_30_DAYS, ROADMAP_PHASES } from "@/lib/learning/roadmap-data";

interface RoadmapWorkspaceProps {
  isPremium: boolean;
  initialCompletedDays: number[];
  streakDays: number;
  completedTryoutsCount: number;
  bestScore: number | null;
}

const STORAGE_KEY = "tembusasn_roadmap_days_v1";

function loadClientDays(serverDays: number[]): number[] {
  if (typeof window === "undefined") return serverDays;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return serverDays;
    const parsed = JSON.parse(raw) as number[];
    return Array.from(new Set([...parsed, ...serverDays]));
  } catch {
    return serverDays;
  }
}

export function RoadmapWorkspace({
  isPremium,
  initialCompletedDays,
  streakDays,
  completedTryoutsCount,
  bestScore,
}: RoadmapWorkspaceProps) {
  const [completedDays, setCompletedDays] = useState<number[]>(() =>
    loadClientDays(initialCompletedDays)
  );
  const [activePhase, setActivePhase] = useState<1 | 2 | 3 | 4>(1);

  const completedSet = useMemo(() => new Set(completedDays), [completedDays]);
  const completedCount = completedSet.size;
  const roadmapPct = Math.round((completedCount / 30) * 100);

  // Meteran Kesiapan Lulus (0-100%): 40% dari progres roadmap + 40% dari kedekatan ke Zona Aman 420 + 20% dari jumlah tryout
  const readinessScore = useMemo(() => {
    const roadPart = Math.min(40, Math.round((completedCount / 30) * 40));
    const scorePart =
      bestScore !== null
        ? Math.min(40, Math.round((bestScore / siteConfig.safeZoneTargets.total) * 40))
        : 0;
    const tryoutPart = Math.min(20, completedTryoutsCount * 4);
    return Math.min(100, roadPart + scorePart + tryoutPart);
  }, [completedCount, bestScore, completedTryoutsCount]);

  function toggleDay(day: number) {
    if (!isPremium && day > 3) return;
    const next = completedSet.has(day)
      ? completedDays.filter((d) => d !== day)
      : [...completedDays, day].sort((a, b) => a - b);
    setCompletedDays(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
    fetch("/api/learning/state", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ roadmapCompleted: next }),
    }).catch(() => {});
  }

  const phaseDays = ROADMAP_30_DAYS.filter((d) => d.phase === activePhase);
  const currentPhaseMeta = ROADMAP_PHASES.find((p) => p.phase === activePhase)!;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-[#00D2FF]">
            Kurikulum Terstruktur • Anti Bingung Mulai Dari Mana
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Roadmap 30 Hari Tembus NIP
          </h1>
          <p className="mt-1 text-sm text-[#9A9AA6]">
            Ikuti 1 misi per hari (20–100 menit) dari tes diagnostik sampai Grand Final agar
            skormu stabil di <strong className="text-emerald-300">Zona Aman 420+</strong>.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 self-start rounded-xl border border-amber-400/35 bg-amber-500/12 px-3.5 py-2 text-xs font-bold text-amber-200 sm:self-auto">
          <Flame className="h-4 w-4 text-amber-400" />
          Streak Belajar: {Math.max(streakDays, completedCount > 0 ? 1 : 0)} Hari
        </div>
      </div>

      {/* 3 Readiness & Progress Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-[#00D2FF]/30 bg-gradient-to-b from-[#111B27] to-[#121215] p-5">
          <div className="flex items-center justify-between text-xs text-[#7DE2FF]">
            <span className="font-semibold">Meteran Kesiapan Lulus</span>
            <Target className="h-4 w-4" />
          </div>
          <div className="mt-2.5 flex items-baseline gap-2">
            <span className="font-mono text-3xl font-extrabold text-white">
              {readinessScore}%
            </span>
            <span className="text-xs text-[#8C8C9A]">menuju Zona Aman 420+</span>
          </div>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/[0.08]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#00D2FF] to-emerald-400 transition-all"
              style={{ width: `${Math.max(4, readinessScore)}%` }}
            />
          </div>
        </div>

        <div className="rounded-2xl border border-white/[0.08] bg-[#121215] p-5">
          <div className="flex items-center justify-between text-xs text-[#8C8C9A]">
            <span>Progres Kurikulum 30 Hari</span>
            <CalendarCheck2 className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="mt-2.5 flex items-baseline gap-2">
            <span className="font-mono text-3xl font-extrabold text-white">
              {completedCount}
              <span className="text-base text-[#787886]">/30</span>
            </span>
            <span className="text-xs text-emerald-300">({roadmapPct}% selesai)</span>
          </div>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/[0.08]">
            <div
              className="h-full rounded-full bg-emerald-400 transition-all"
              style={{ width: `${roadmapPct}%` }}
            />
          </div>
        </div>

        <div className="rounded-2xl border border-white/[0.08] bg-[#121215] p-5">
          <div className="flex items-center justify-between text-xs text-[#8C8C9A]">
            <span>Skor Terbaik vs Target Aman</span>
            <Trophy className="h-4 w-4 text-amber-300" />
          </div>
          <div className="mt-2.5 flex items-baseline gap-2">
            <span className="font-mono text-3xl font-extrabold text-white">
              {bestScore !== null ? bestScore : "—"}
            </span>
            <span className="text-xs text-[#8C8C9A]">
              / Target {siteConfig.safeZoneTargets.total}
            </span>
          </div>
          <p className="mt-2 text-[11px] text-[#787886]">
            {completedTryoutsCount} tryout selesai tercatat di riwayatmu.
          </p>
        </div>
      </div>

      {/* Preview Notice for Free Users */}
      {!isPremium && (
        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-purple-500/35 bg-gradient-to-r from-purple-500/[0.12] via-[#121215] to-[#121215] p-4 sm:flex-row sm:items-center">
          <div className="text-xs leading-relaxed text-[#D4D0E8]">
            <strong className="text-white">Preview Roadmap 30 Hari:</strong> Hari 1–3 terbuka
            gratis agar kamu merasakan alurnya. Aktifkan Akses Penuh (mulai{" "}
            {formatRupiah(siteConfig.plans.yearly.price)}/tahun) untuk membuka seluruh Hari 4–30 +
            30 Paket Tryout + Bank Salah + Flashcard!
          </div>
          <Link
            href="/pricing"
            className="btn-glow inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#00D2FF] to-[#3B82F6] px-4 py-2 text-xs font-bold text-[#06090F]"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Buka Hari 4–30
          </Link>
        </div>
      )}

      {/* 4 Phase Tabs */}
      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        {ROADMAP_PHASES.map((ph) => {
          const daysInPhase = ROADMAP_30_DAYS.filter((d) => d.phase === ph.phase);
          const doneInPhase = daysInPhase.filter((d) => completedSet.has(d.day)).length;
          const active = activePhase === ph.phase;
          return (
            <button
              key={ph.phase}
              type="button"
              onClick={() => setActivePhase(ph.phase)}
              className={`rounded-2xl border p-3.5 text-left transition-all ${
                active
                  ? "border-[#00D2FF]/50 bg-[#141A24]"
                  : "border-white/[0.08] bg-[#121215] hover:border-white/[0.16]"
              }`}
            >
              <div className="flex items-center justify-between text-[11px]">
                <span className={`font-bold ${ph.accent}`}>{ph.label}</span>
                <span className="font-mono text-[#8C8C9A]">
                  {doneInPhase}/{daysInPhase.length}
                </span>
              </div>
              <div className="mt-1 line-clamp-1 text-xs font-semibold text-white">
                {ph.title}
              </div>
            </button>
          );
        })}
      </div>

      {/* Phase Detail List */}
      <div className="space-y-3">
        <div className="rounded-xl border border-white/[0.06] bg-[#0E0E12] px-4 py-3 text-xs text-[#9A9AA6]">
          <strong className="text-white">{currentPhaseMeta.label} — {currentPhaseMeta.title}:</strong>{" "}
          {currentPhaseMeta.desc}
        </div>

        {phaseDays.map((item) => {
          const locked = !isPremium && item.day > 3;
          const done = completedSet.has(item.day);

          return (
            <div
              key={item.day}
              className={`rounded-2xl border p-5 transition-all ${
                done
                  ? "border-emerald-500/35 bg-emerald-500/[0.05]"
                  : locked
                    ? "border-white/[0.07] bg-[#121215]/70"
                    : "border-white/[0.09] bg-[#121215]"
              }`}
            >
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                <div className="flex items-start gap-3.5">
                  <button
                    type="button"
                    disabled={locked}
                    onClick={() => toggleDay(item.day)}
                    aria-label={`Tandai Hari ${item.day} selesai`}
                    className="mt-0.5 shrink-0 text-[#8C8C9A] transition-colors hover:text-emerald-300 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {locked ? (
                      <Lock className="h-5 w-5 text-[#A78BFA]" />
                    ) : done ? (
                      <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                    ) : (
                      <Circle className="h-5 w-5" />
                    )}
                  </button>

                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md border border-[#00D2FF]/30 bg-[#00D2FF]/10 px-2 py-0.5 font-mono text-[11px] font-bold text-[#7DE2FF]">
                        HARI {String(item.day).padStart(2, "0")}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] text-[#8C8C9A]">
                        <Clock className="h-3 w-3" />±{item.targetMinutes} menit
                      </span>
                      {done && (
                        <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                          Selesai ✓
                        </span>
                      )}
                    </div>

                    <h3 className="mt-2 text-sm font-bold text-white sm:text-base">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-xs text-[#9A9AA6]">{item.objective}</p>

                    <ul className="mt-3 space-y-1 text-xs text-[#B8B8C6]">
                      {item.tasks.map((t, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#00D2FF]/70" />
                          <span>{t}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="shrink-0 sm:pl-4">
                  {locked ? (
                    <Link
                      href="/pricing"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-purple-400/35 bg-purple-500/15 px-3.5 py-2 text-xs font-semibold text-purple-200 hover:bg-purple-500/25"
                    >
                      <Lock className="h-3.5 w-3.5" />
                      Buka Akses
                    </Link>
                  ) : (
                    <Link
                      href={item.action.href}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#00D2FF]/40 bg-[#00D2FF]/12 px-4 py-2 text-xs font-bold text-[#7DE2FF] transition-colors hover:bg-[#00D2FF]/20 hover:text-white"
                    >
                      {item.action.label}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
