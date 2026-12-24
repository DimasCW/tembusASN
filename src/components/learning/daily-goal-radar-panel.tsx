"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Bookmark, Flame, Layers, Radar, Zap } from "lucide-react";
import { siteConfig } from "@/lib/config";
import type { DashboardAttemptItem } from "@/lib/dashboard/get-dashboard-context";
import { loadDailyProgress, type DailyProgressState } from "@/lib/learning/notes-client";

interface DailyGoalRadarPanelProps {
  serverStreakDays: number;
  attempts: DashboardAttemptItem[];
}

interface RadarAxis {
  label: string;
  pct: number; // 0..100
  detail: string;
}

function buildRadarAxes(attempts: DashboardAttemptItem[]): {
  axes: RadarAxis[];
  weakestSubtest: "TWK" | "TIU" | "TKP";
  hasRealData: boolean;
} {
  const recent = attempts.slice(0, 5);
  if (recent.length === 0) {
    return {
      hasRealData: false,
      weakestSubtest: "TIU",
      axes: [
        { label: "TWK", pct: 45, detail: "Target 100+" },
        { label: "TIU", pct: 40, detail: "Target 125+" },
        { label: "TKP", pct: 55, detail: "Target 195+" },
        { label: "Zona Aman", pct: 45, detail: "Target 420+" },
        { label: "Konsistensi", pct: 30, detail: "Mulai Tryout #1" },
      ],
    };
  }

  const avgTwk = Math.round(recent.reduce((s, a) => s + a.score_twk, 0) / recent.length);
  const avgTiu = Math.round(recent.reduce((s, a) => s + a.score_tiu, 0) / recent.length);
  const avgTkp = Math.round(recent.reduce((s, a) => s + a.score_tkp, 0) / recent.length);
  const avgTotal = Math.round(recent.reduce((s, a) => s + a.total_score, 0) / recent.length);
  const passedCount = recent.filter((a) => a.passed_pg).length;

  const pctTwk = Math.min(100, Math.round((avgTwk / siteConfig.safeZoneTargets.TWK) * 100));
  const pctTiu = Math.min(100, Math.round((avgTiu / siteConfig.safeZoneTargets.TIU) * 100));
  const pctTkp = Math.min(100, Math.round((avgTkp / siteConfig.safeZoneTargets.TKP) * 100));
  const pctSafe = Math.min(100, Math.round((avgTotal / siteConfig.safeZoneTargets.total) * 100));
  const pctConsistency = Math.min(
    100,
    Math.round(((passedCount / recent.length) * 0.65 + Math.min(1, attempts.length / 5) * 0.35) * 100)
  );

  const ranked = [
    { sub: "TWK" as const, pct: pctTwk },
    { sub: "TIU" as const, pct: pctTiu },
    { sub: "TKP" as const, pct: pctTkp },
  ].sort((a, b) => a.pct - b.pct);

  return {
    hasRealData: true,
    weakestSubtest: ranked[0].sub,
    axes: [
      { label: "TWK", pct: pctTwk, detail: `Rata ${avgTwk}` },
      { label: "TIU", pct: pctTiu, detail: `Rata ${avgTiu}` },
      { label: "TKP", pct: pctTkp, detail: `Rata ${avgTkp}` },
      { label: "Zona Aman", pct: pctSafe, detail: `${avgTotal}/420` },
      { label: "Konsistensi", pct: pctConsistency, detail: `${attempts.length} tryout` },
    ],
  };
}

function polarToCartesian(cx: number, cy: number, r: number, index: number, total: number) {
  const angle = (Math.PI * 2 * index) / total - Math.PI / 2;
  return {
    x: cx + r * Math.cos(angle),
    y: cy + r * Math.sin(angle),
  };
}

export function DailyGoalRadarPanel({
  serverStreakDays,
  attempts,
}: DailyGoalRadarPanelProps) {
  const [daily, setDaily] = useState<DailyProgressState>(() =>
    loadDailyProgress(serverStreakDays)
  );

  useEffect(() => {
    const sync = () => setDaily(loadDailyProgress(serverStreakDays));
    window.addEventListener("tembusasn-daily-progress-updated", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("tembusasn-daily-progress-updated", sync);
      window.removeEventListener("storage", sync);
    };
  }, [serverStreakDays]);

  const goalPct = Math.min(100, Math.round((daily.solvedToday / daily.dailyGoal) * 100));
  const goalMet = daily.solvedToday >= daily.dailyGoal;
  const ringRadius = 38;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - goalPct / 100);

  const radar = buildRadarAxes(attempts);
  const cx = 130;
  const cy = 118;
  const maxR = 76;

  const dataPoints = radar.axes
    .map((axis, idx) => {
      const r = Math.max(12, (axis.pct / 100) * maxR);
      const p = polarToCartesian(cx, cy, r, idx, radar.axes.length);
      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    })
    .join(" ");

  return (
    <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
      {/* Left: Target Harian 10 Soal + Api Streak Belajar */}
      <div className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#121216] p-5 lg:col-span-5">
        <div>
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                Kebiasaan Harian Anti-Burnout
              </p>
              <h2 className="mt-0.5 text-base font-bold text-white">
                Target Ringan 10 Soal / Hari
              </h2>
            </div>

            <div className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400/35 bg-amber-500/12 px-3 py-1.5">
              <Flame className="h-4 w-4 text-amber-400" />
              <div className="text-left leading-none">
                <div className="font-mono text-sm font-extrabold text-white">
                  {Math.max(daily.streakDays, serverStreakDays)} Hari
                </div>
                <div className="text-[9px] font-semibold uppercase tracking-wider text-amber-200/80">
                  Streak
                </div>
              </div>
            </div>
          </div>

          <div className="mt-5 flex items-center gap-5">
            <div className="relative flex h-24 w-24 shrink-0 items-center justify-center">
              <svg className="h-24 w-24 -rotate-90" viewBox="0 0 96 96">
                <circle
                  cx="48"
                  cy="48"
                  r={ringRadius}
                  fill="none"
                  stroke="rgba(255,255,255,0.08)"
                  strokeWidth="8"
                />
                <circle
                  cx="48"
                  cy="48"
                  r={ringRadius}
                  fill="none"
                  stroke={goalMet ? "#34D399" : "#00D2FF"}
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringOffset}
                  className="transition-all duration-500"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-mono text-lg font-extrabold text-white">
                  {daily.solvedToday}/{daily.dailyGoal}
                </span>
                <span className="text-[10px] text-[#8C8C9A]">Soal</span>
              </div>
            </div>

            <div className="space-y-1.5 text-xs">
              <p className="font-semibold text-white">
                {goalMet
                  ? "Target harian tercapai! Konsistensi juara!"
                  : `Tinggal ${Math.max(0, daily.dailyGoal - daily.solvedToday)} soal lagi untuk kunci target hari ini.`}
              </p>
              <p className="leading-relaxed text-[#9A9AA6]">
                Setiap soal Drilling, Tantangan Harian, Bank Salah, Flashcard, dan Tryout otomatis
                menambah progres harianmu.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-3 gap-2 border-t border-white/[0.07] pt-4 text-[11px]">
          <Link
            href="/dashboard/drilling"
            className="flex items-center justify-center gap-1 rounded-xl border border-purple-400/30 bg-purple-500/12 px-2.5 py-2 font-semibold text-purple-200 transition-colors hover:bg-purple-500/20"
          >
            <Zap className="h-3.5 w-3.5" />
            Drilling
          </Link>
          <Link
            href="/dashboard/flashcards"
            className="flex items-center justify-center gap-1 rounded-xl border border-[#00D2FF]/30 bg-[#00D2FF]/12 px-2.5 py-2 font-semibold text-[#7DE2FF] transition-colors hover:bg-[#00D2FF]/20"
          >
            <Layers className="h-3.5 w-3.5" />
            Flashcard
          </Link>
          <Link
            href="/dashboard/notes"
            className="flex items-center justify-center gap-1 rounded-xl border border-amber-400/30 bg-amber-500/12 px-2.5 py-2 font-semibold text-amber-200 transition-colors hover:bg-amber-500/20"
          >
            <Bookmark className="h-3.5 w-3.5" />
            Catatan H-3
          </Link>
        </div>
      </div>

      {/* Right: SVG Radar Kompetensi 5 Sumbu */}
      <div className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#121216] p-5 lg:col-span-7">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#00D2FF]">
              <Radar className="h-3.5 w-3.5" />
              Radar Kompetensi 5 Sumbu (Lintas Semua Edisi)
            </p>
            <h2 className="mt-0.5 text-base font-bold text-white">
              Peta Kekuatan Menuju Zona Aman ≥ 420
            </h2>
          </div>
          <Link
            href={`/dashboard/drilling?subtest=${radar.weakestSubtest}&count=10`}
            className="inline-flex items-center gap-1 rounded-xl border border-[#00D2FF]/35 bg-[#00D2FF]/12 px-3 py-1.5 text-[11px] font-bold text-[#7DE2FF] hover:bg-[#00D2FF]/20"
          >
            Perkuat {radar.weakestSubtest}
            <ArrowRight className="h-3 w-3" />
          </Link>
        </div>

        <div className="mt-3 grid grid-cols-1 items-center gap-4 sm:grid-cols-12">
          <div className="flex justify-center sm:col-span-6">
            <svg viewBox="0 0 260 236" className="h-52 w-full max-w-[260px]">
              {/* Concentric pentagons */}
              {[0.33, 0.66, 1].map((scale) => {
                const pts = radar.axes
                  .map((_, idx) => {
                    const p = polarToCartesian(cx, cy, maxR * scale, idx, radar.axes.length);
                    return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
                  })
                  .join(" ");
                return (
                  <polygon
                    key={scale}
                    points={pts}
                    fill="none"
                    stroke="rgba(255,255,255,0.1)"
                    strokeWidth="1"
                  />
                );
              })}

              {/* Axis spokes */}
              {radar.axes.map((_, idx) => {
                const p = polarToCartesian(cx, cy, maxR, idx, radar.axes.length);
                return (
                  <line
                    key={idx}
                    x1={cx}
                    y1={cy}
                    x2={p.x}
                    y2={p.y}
                    stroke="rgba(255,255,255,0.09)"
                    strokeWidth="1"
                  />
                );
              })}

              {/* Data polygon */}
              <polygon
                points={dataPoints}
                fill="rgba(0, 210, 255, 0.22)"
                stroke="#00D2FF"
                strokeWidth="2.2"
              />

              {/* Vertices + Labels */}
              {radar.axes.map((axis, idx) => {
                const dot = polarToCartesian(
                  cx,
                  cy,
                  Math.max(12, (axis.pct / 100) * maxR),
                  idx,
                  radar.axes.length
                );
                const lbl = polarToCartesian(cx, cy, maxR + 22, idx, radar.axes.length);
                return (
                  <g key={axis.label}>
                    <circle cx={dot.x} cy={dot.y} r="3.8" fill="#7DE2FF" />
                    <text
                      x={lbl.x}
                      y={lbl.y}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      fill="#E2E8F0"
                      fontSize="10.5"
                      fontWeight="700"
                    >
                      {axis.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="space-y-2 sm:col-span-6">
            {!radar.hasRealData && (
              <p className="rounded-lg border border-white/[0.08] bg-[#0B0D14] px-3 py-2 text-[11px] text-[#9A9AA8]">
                Kerjakan minimal 1 paket Tryout SKD agar Radar Kompetensi menampilkan peta skor
                aslimu secara otomatis.
              </p>
            )}
            {radar.axes.map((axis) => {
              const safe = axis.pct >= 85;
              return (
                <div
                  key={axis.label}
                  className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-[#0B0D14] px-3 py-2 text-xs"
                >
                  <span className="font-semibold text-white">{axis.label}</span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] text-[#9A9AA8]">{axis.detail}</span>
                    <span
                      className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-bold ${
                        safe
                          ? "bg-emerald-500/15 text-emerald-300"
                          : axis.pct >= 65
                            ? "bg-[#00D2FF]/15 text-[#7DE2FF]"
                            : "bg-amber-500/15 text-amber-300"
                      }`}
                    >
                      {axis.pct}%
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
