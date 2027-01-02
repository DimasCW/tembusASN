"use client";

import { useMemo, useState } from "react";
import { ArrowDownRight, ArrowUpRight, Flame, Sparkles } from "lucide-react";
import { formatRupiah } from "@/lib/config";

export function formatCompactRupiah(amount: number): string {
  const abs = Math.abs(amount);
  const sign = amount < 0 ? "-" : "";
  if (abs >= 1_000_000_000) {
    return `${sign}Rp ${(abs / 1_000_000_000).toFixed(1).replace(".", ",")}M`;
  }
  if (abs >= 1_000_000) {
    const val = abs / 1_000_000;
    return `${sign}Rp ${val % 1 === 0 ? val.toFixed(0) : val.toFixed(1).replace(".", ",")}jt`;
  }
  if (abs >= 1_000) {
    const val = Math.round(abs / 1_000);
    return `${sign}Rp ${val.toLocaleString("id-ID")}rb`;
  }
  return `${sign}Rp ${abs.toLocaleString("id-ID")}`;
}

/* ============================================================================
 * 1. MINI SPARKLINE (KPI Card Momentum Visual)
 * ========================================================================== */
interface MiniSparklineProps {
  values: number[];
  color?: string;
  gradientId: string;
}

export function MiniSparkline({
  values,
  color = "#1D4ED8",
  gradientId,
}: MiniSparklineProps) {
  const { linePath, areaPath, lastPoint } = useMemo(() => {
    const w = 128;
    const h = 36;
    const padX = 3;
    const padY = 4;
    const pts = values.length > 1 ? values : [0, values[0] ?? 0];
    const max = Math.max(...pts, 1);
    const min = Math.min(...pts, 0);
    const span = Math.max(max - min, 1);

    const coords = pts.map((v, i) => {
      const x = padX + (i / (pts.length - 1)) * (w - padX * 2);
      const y = h - padY - ((v - min) / span) * (h - padY * 2);
      return { x, y };
    });

    let d = `M ${coords[0].x.toFixed(1)} ${coords[0].y.toFixed(1)}`;
    for (let i = 1; i < coords.length; i++) {
      const prev = coords[i - 1];
      const curr = coords[i];
      const cpx = ((prev.x + curr.x) / 2).toFixed(1);
      d += ` C ${cpx} ${prev.y.toFixed(1)}, ${cpx} ${curr.y.toFixed(1)}, ${curr.x.toFixed(1)} ${curr.y.toFixed(1)}`;
    }

    const last = coords[coords.length - 1];
    const area = `${d} L ${last.x.toFixed(1)} ${h} L ${coords[0].x.toFixed(1)} ${h} Z`;
    return { linePath: d, areaPath: area, lastPoint: last };
  }, [values]);

  return (
    <svg
      viewBox="0 0 128 36"
      className="h-9 w-28 shrink-0 overflow-visible"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.28" />
          <stop offset="100%" stopColor={color} stopOpacity="0.0" />
        </linearGradient>
      </defs>
      <path d={areaPath} fill={`url(#${gradientId})`} />
      <path
        d={linePath}
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx={lastPoint.x} cy={lastPoint.y} r="2.8" fill={color} />
    </svg>
  );
}

/* ============================================================================
 * 2. RADIAL GAUGE RING (Conversion Rate / Monthly Target Progress)
 * ========================================================================== */
interface RadialGaugeProps {
  percent: number;
  size?: number;
  strokeWidth?: number;
  color?: string;
  label?: string;
  sublabel?: string;
}

export function RadialGauge({
  percent,
  size = 64,
  strokeWidth = 6,
  color = "#1D4ED8",
  label,
  sublabel,
}: RadialGaugeProps) {
  const clamped = Math.max(0, Math.min(100, percent));
  const r = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * r;
  const dashOffset = circumference - (clamped / 100) * circumference;

  return (
    <div
      className="relative inline-flex shrink-0 items-center justify-center"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={strokeWidth}
          className="stroke-slate-200 dark:stroke-white/[0.08]"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          className="transition-all duration-500"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center leading-none">
        <span className="font-mono text-xs font-extrabold text-slate-900 dark:text-slate-50">
          {label ?? `${Math.round(clamped)}%`}
        </span>
        {sublabel && (
          <span className="mt-0.5 text-[9px] font-medium text-slate-500 dark:text-slate-400">
            {sublabel}
          </span>
        )}
      </div>
    </div>
  );
}

/* ============================================================================
 * 3. MULTI-MODE REVENUE & CASHFLOW HERO CHART (Area / Cumulative / Stacked Bar)
 * ========================================================================== */
export interface DailyFinancialPoint {
  date: string;
  label: string;
  grossRevenue: number;
  affiliateRevenue: number;
  organicRevenue: number;
  affiliatePaidCount: number;
  commissionExpense: number;
  expenseAmount: number;
  netCashflow: number;
  cumulativeGross: number;
  cumulativeNet: number;
  paidCount: number;
  yearlyPaidCount: number;
  lifetimePaidCount: number;
  pendingCount: number;
  expiredCount: number;
  pendingAmount: number;
  newUsers: number;
}

export type TrendChartMode = "area" | "cumulative" | "volume" | "affiliate";

interface RevenueTrendChartProps {
  series: DailyFinancialPoint[];
  mode: TrendChartMode;
  bepTargetAmount?: number;
}

function buildSmoothPath(coords: Array<{ x: number; y: number }>): string {
  if (coords.length === 0) return "";
  if (coords.length === 1) {
    return `M ${coords[0].x.toFixed(1)} ${coords[0].y.toFixed(1)}`;
  }
  let d = `M ${coords[0].x.toFixed(1)} ${coords[0].y.toFixed(1)}`;
  for (let i = 1; i < coords.length; i++) {
    const prev = coords[i - 1];
    const curr = coords[i];
    const midX = ((prev.x + curr.x) / 2).toFixed(1);
    d += ` C ${midX} ${prev.y.toFixed(1)}, ${midX} ${curr.y.toFixed(1)}, ${curr.x.toFixed(1)} ${curr.y.toFixed(1)}`;
  }
  return d;
}

function computeNiceMax(rawMax: number, isCurrency: boolean): number {
  if (rawMax <= 0) return isCurrency ? 100_000 : 4;
  if (!isCurrency) {
    return Math.max(4, Math.ceil(rawMax / 4) * 4);
  }
  const mag = Math.pow(10, Math.floor(Math.log10(rawMax)));
  const normalized = rawMax / mag;
  const nice =
    normalized <= 1.2
      ? 1.2
      : normalized <= 1.6
        ? 1.6
        : normalized <= 2
          ? 2
          : normalized <= 2.5
            ? 2.5
            : normalized <= 4
              ? 4
              : normalized <= 5
                ? 5
                : normalized <= 8
                  ? 8
                  : 10;
  return Math.ceil(nice * mag);
}

export function RevenueTrendChart({
  series,
  mode,
  bepTargetAmount = 0,
}: RevenueTrendChartProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const W = 760;
  const H = 264;
  const padL = 62;
  const padR = 18;
  const padT = 18;
  const padB = 34;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const isCurrency = mode !== "volume";

  const chartData = useMemo(() => {
    const n = series.length;
    if (n === 0) {
      return {
        yMax: 100_000,
        ticks: [0, 25_000, 50_000, 75_000, 100_000],
        grossCoords: [],
        netCoords: [],
        grossLine: "",
        grossArea: "",
        netLine: "",
        slotW: plotW,
        barW: 16,
      };
    }

    let rawMax = 0;
    for (const p of series) {
      if (mode === "area") {
        rawMax = Math.max(rawMax, p.grossRevenue, p.netCashflow, p.expenseAmount);
      } else if (mode === "cumulative") {
        rawMax = Math.max(rawMax, p.cumulativeGross, p.cumulativeNet);
      } else if (mode === "affiliate") {
        rawMax = Math.max(rawMax, p.affiliateRevenue + p.organicRevenue, p.grossRevenue);
      } else {
        rawMax = Math.max(
          rawMax,
          p.yearlyPaidCount + p.lifetimePaidCount + p.pendingCount + p.expiredCount
        );
      }
    }
    if (mode === "cumulative" && bepTargetAmount > 0) {
      rawMax = Math.max(rawMax, bepTargetAmount);
    }

    const yMax = computeNiceMax(rawMax, isCurrency);
    const ticks = [0, 0.25, 0.5, 0.75, 1].map((f) => Math.round(yMax * f));

    const slotW = plotW / Math.max(n, 1);
    const barW = Math.max(4, Math.min(26, slotW * 0.58));

    const xAt = (i: number) =>
      n === 1 ? padL + plotW / 2 : padL + (i + 0.5) * slotW;
    const yAt = (val: number) =>
      padT + plotH - (Math.max(0, val) / yMax) * plotH;

    const grossCoords = series.map((p, i) => ({
      x: xAt(i),
      y: yAt(mode === "cumulative" ? p.cumulativeGross : p.grossRevenue),
    }));
    const netCoords = series.map((p, i) => ({
      x: xAt(i),
      y: yAt(mode === "cumulative" ? p.cumulativeNet : p.netCashflow),
    }));

    const grossLine = buildSmoothPath(grossCoords);
    const netLine = buildSmoothPath(netCoords);
    const baselineY = padT + plotH;
    const grossArea =
      grossCoords.length > 0
        ? `${grossLine} L ${grossCoords[grossCoords.length - 1].x.toFixed(1)} ${baselineY} L ${grossCoords[0].x.toFixed(1)} ${baselineY} Z`
        : "";

    return {
      yMax,
      ticks,
      grossCoords,
      netCoords,
      grossLine,
      grossArea,
      netLine,
      slotW,
      barW,
    };
  }, [series, mode, isCurrency, plotW, plotH, bepTargetAmount]);

  const activePoint =
    hoveredIdx !== null && series[hoveredIdx] ? series[hoveredIdx] : null;
  const activeX =
    hoveredIdx !== null && chartData.grossCoords[hoveredIdx]
      ? chartData.grossCoords[hoveredIdx].x
      : null;

  const labelStep =
    series.length <= 10
      ? 1
      : series.length <= 20
        ? 2
        : series.length <= 45
          ? 5
          : Math.ceil(series.length / 8);

  if (series.length === 0) {
    return (
      <div className="flex h-[264px] items-center justify-center rounded-xl border border-dashed border-slate-200 text-xs text-slate-500 dark:border-white/[0.08] dark:text-slate-400">
        Belum ada data transaksi pada rentang waktu ini.
      </div>
    );
  }

  const tooltipOnRight = activeX !== null && activeX < W * 0.62;

  return (
    <div className="relative select-none">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="h-auto w-full overflow-visible"
        onMouseLeave={() => setHoveredIdx(null)}
      >
        <defs>
          <linearGradient id="revGrossGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1D4ED8" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#1D4ED8" stopOpacity="0.01" />
          </linearGradient>
          <linearGradient id="revCumGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#059669" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#059669" stopOpacity="0.01" />
          </linearGradient>
        </defs>

        {/* Horizontal Gridlines & Y-Axis Labels */}
        {chartData.ticks.map((tickVal, idx) => {
          const y = padT + plotH - (tickVal / chartData.yMax) * plotH;
          return (
            <g key={idx}>
              <line
                x1={padL}
                x2={W - padR}
                y1={y}
                y2={y}
                strokeDasharray={idx === 0 ? undefined : "3 4"}
                className={
                  idx === 0
                    ? "stroke-slate-300 dark:stroke-white/[0.12]"
                    : "stroke-slate-200/90 dark:stroke-white/[0.06]"
                }
                strokeWidth="1"
              />
              <text
                x={padL - 8}
                y={y + 3.5}
                textAnchor="end"
                className="fill-slate-500 font-mono text-[10px] dark:fill-slate-400"
              >
                {isCurrency
                  ? tickVal === 0
                    ? "Rp 0"
                    : formatCompactRupiah(tickVal).replace("Rp ", "")
                  : `${tickVal}`}
              </text>
            </g>
          );
        })}

        {/* Hover vertical crosshair */}
        {activeX !== null && (
          <line
            x1={activeX}
            x2={activeX}
            y1={padT}
            y2={padT + plotH}
            stroke="#1D4ED8"
            strokeOpacity="0.35"
            strokeDasharray="3 3"
            strokeWidth="1.25"
          />
        )}

        {/* MODE 1 & 2: AREA + LINE */}
        {(mode === "area" || mode === "cumulative") && (
          <>
            {/* Subtle volume bars underneath daily mode */}
            {mode === "area" &&
              series.map((p, i) => {
                const cx = chartData.grossCoords[i]?.x ?? 0;
                const barH = (p.grossRevenue / chartData.yMax) * plotH;
                const isHov = hoveredIdx === i;
                return (
                  <rect
                    key={p.date}
                    x={cx - chartData.barW / 2}
                    y={padT + plotH - barH}
                    width={chartData.barW}
                    height={Math.max(0, barH)}
                    rx={Math.min(4, chartData.barW / 2)}
                    fill={isHov ? "#1D4ED8" : "#3B82F6"}
                    fillOpacity={isHov ? 0.24 : 0.1}
                    className="transition-all duration-150"
                  />
                );
              })}

            <path
              d={chartData.grossArea}
              fill={mode === "cumulative" ? "url(#revCumGrad)" : "url(#revGrossGrad)"}
            />

            {/* Gross Revenue Line */}
            <path
              d={chartData.grossLine}
              fill="none"
              stroke="#1D4ED8"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Net Cashflow Line */}
            <path
              d={chartData.netLine}
              fill="none"
              stroke="#059669"
              strokeWidth="2"
              strokeDasharray="5 3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Garis BEP (Total Modal) pada Mode Kumulatif */}
            {mode === "cumulative" && bepTargetAmount > 0 && (
              <g>
                {(() => {
                  const bepY =
                    padT + plotH - (bepTargetAmount / chartData.yMax) * plotH;
                  return (
                    <>
                      <line
                        x1={padL}
                        x2={W - padR}
                        y1={bepY}
                        y2={bepY}
                        stroke="#E11D48"
                        strokeWidth="1.5"
                        strokeDasharray="6 4"
                        strokeOpacity="0.85"
                      />
                      <rect
                        x={W - padR - 142}
                        y={Math.max(padT + 2, bepY - 18)}
                        width="140"
                        height="16"
                        rx="4"
                        fill="#E11D48"
                      />
                      <text
                        x={W - padR - 72}
                        y={Math.max(padT + 13, bepY - 7)}
                        textAnchor="middle"
                        fill="#FFFFFF"
                        className="font-mono text-[9px] font-bold"
                      >
                        Garis BEP · {formatCompactRupiah(bepTargetAmount)}
                      </text>
                    </>
                  );
                })()}
              </g>
            )}

            {/* Data Points (always show non-zero dots when <= 31 days or on hover) */}
            {series.map((p, i) => {
              const g = chartData.grossCoords[i];
              const nPt = chartData.netCoords[i];
              if (!g || !nPt) return null;
              const isHov = hoveredIdx === i;
              const showDot =
                isHov || (series.length <= 31 && p.grossRevenue > 0);
              if (!showDot) return null;
              return (
                <g key={p.date}>
                  <circle
                    cx={g.x}
                    cy={g.y}
                    r={isHov ? 5 : 3}
                    fill="#1D4ED8"
                    stroke="#FFFFFF"
                    strokeWidth={isHov ? 2 : 1.5}
                  />
                  {(isHov || p.commissionExpense > 0) && (
                    <circle
                      cx={nPt.x}
                      cy={nPt.y}
                      r={isHov ? 4.2 : 2.5}
                      fill="#059669"
                      stroke="#FFFFFF"
                      strokeWidth="1.5"
                    />
                  )}
                </g>
              );
            })}
          </>
        )}

        {/* MODE 3: STACKED VOLUME BARS */}
        {mode === "volume" &&
          series.map((p, i) => {
            const cx = padL + (i + 0.5) * chartData.slotW;
            const bw = chartData.barW;
            const baseY = padT + plotH;
            const unitH = plotH / chartData.yMax;
            const hLifetime = p.lifetimePaidCount * unitH;
            const hYearly = p.yearlyPaidCount * unitH;
            const hPending = (p.pendingCount + p.expiredCount) * unitH;
            const isHov = hoveredIdx === i;

            return (
              <g key={p.date} opacity={hoveredIdx === null || isHov ? 1 : 0.45}>
                {/* Bottom: Selamanya (Cobalt) */}
                {hLifetime > 0 && (
                  <rect
                    x={cx - bw / 2}
                    y={baseY - hLifetime}
                    width={bw}
                    height={hLifetime}
                    rx={2}
                    fill="#1D4ED8"
                  />
                )}
                {/* Middle: 1 Tahun (Emerald) */}
                {hYearly > 0 && (
                  <rect
                    x={cx - bw / 2}
                    y={baseY - hLifetime - hYearly}
                    width={bw}
                    height={hYearly}
                    rx={2}
                    fill="#059669"
                  />
                )}
                {/* Top: Pending/Expired (Amber) */}
                {hPending > 0 && (
                  <rect
                    x={cx - bw / 2}
                    y={baseY - hLifetime - hYearly - hPending}
                    width={bw}
                    height={hPending}
                    rx={2}
                    fill="#F59E0B"
                    fillOpacity="0.65"
                  />
                )}
              </g>
            );
          })}

        {/* MODE 4: AFFILIATOR vs ORGANIK STACKED BARS */}
        {mode === "affiliate" &&
          series.map((p, i) => {
            const cx = padL + (i + 0.5) * chartData.slotW;
            const bw = chartData.barW;
            const baseY = padT + plotH;
            const hAff = (p.affiliateRevenue / chartData.yMax) * plotH;
            const hOrg = (p.organicRevenue / chartData.yMax) * plotH;
            const isHov = hoveredIdx === i;

            return (
              <g key={p.date} opacity={hoveredIdx === null || isHov ? 1 : 0.45}>
                {/* Bottom: Pemasukan Affiliator (Amber) */}
                {hAff > 0 && (
                  <rect
                    x={cx - bw / 2}
                    y={baseY - hAff}
                    width={bw}
                    height={hAff}
                    rx={2}
                    fill="#D97706"
                  />
                )}
                {/* Top: Pemasukan Organik (Cobalt) */}
                {hOrg > 0 && (
                  <rect
                    x={cx - bw / 2}
                    y={baseY - hAff - hOrg}
                    width={bw}
                    height={hOrg}
                    rx={2}
                    fill="#1D4ED8"
                  />
                )}
              </g>
            );
          })}

        {/* X-Axis Labels */}
        {series.map((p, i) => {
          const isEdge = i === 0 || i === series.length - 1;
          if (!isEdge && i % labelStep !== 0) return null;
          const x = padL + (i + 0.5) * chartData.slotW;
          return (
            <text
              key={p.date}
              x={x}
              y={H - 8}
              textAnchor="middle"
              className={`font-mono text-[10px] ${
                hoveredIdx === i
                  ? "fill-[#1D4ED8] font-bold dark:fill-[#60A5FA]"
                  : "fill-slate-500 dark:fill-slate-400"
              }`}
            >
              {p.label}
            </text>
          );
        })}

        {/* Invisible full-height hover capture zones */}
        {series.map((p, i) => (
          <rect
            key={`hit-${p.date}`}
            x={padL + i * chartData.slotW}
            y={padT}
            width={chartData.slotW}
            height={plotH}
            fill="transparent"
            className="cursor-crosshair"
            onMouseEnter={() => setHoveredIdx(i)}
          />
        ))}
      </svg>

      {/* Floating Inspector Tooltip */}
      {activePoint && activeX !== null && (
        <div
          className="pointer-events-none absolute top-2 z-20 w-56 rounded-xl border border-slate-200 bg-white/95 p-3 text-xs shadow-lg backdrop-blur-sm dark:border-white/[0.12] dark:bg-[#0F141F]/95"
          style={{
            left: tooltipOnRight
              ? `min(calc(${(activeX / W) * 100}% + 14px), calc(100% - 232px))`
              : `max(calc(${(activeX / W) * 100}% - 238px), 8px)`,
          }}
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-1.5 dark:border-white/[0.08]">
            <span className="font-bold text-slate-900 dark:text-white">
              {activePoint.label}
            </span>
            <span className="font-mono text-[10px] text-slate-500 dark:text-slate-400">
              {activePoint.date}
            </span>
          </div>

          <div className="mt-2 space-y-1.5">
            {mode === "cumulative" ? (
              <>
                <div className="flex items-center justify-between">
                  <span className="text-slate-600 dark:text-slate-300">Akumulasi Kotor</span>
                  <span className="font-mono font-bold text-[#1D4ED8] dark:text-[#60A5FA]">
                    {formatRupiah(activePoint.cumulativeGross)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-600 dark:text-slate-300">Akumulasi Bersih</span>
                  <span className="font-mono font-bold text-emerald-700 dark:text-emerald-400">
                    {formatRupiah(activePoint.cumulativeNet)}
                  </span>
                </div>
                <div className="flex items-center justify-between border-t border-slate-100 pt-1 text-[11px] dark:border-white/[0.06]">
                  <span className="text-slate-500 dark:text-slate-400">Masuk hari ini</span>
                  <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                    +{formatRupiah(activePoint.grossRevenue)}
                  </span>
                </div>
              </>
            ) : mode === "affiliate" ? (
              <>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                    <span className="h-2 w-2 rounded-full bg-amber-500" />
                    Dari Affiliator
                  </span>
                  <span className="font-mono font-bold text-amber-700 dark:text-amber-400">
                    {formatRupiah(activePoint.affiliateRevenue)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                    <span className="h-2 w-2 rounded-full bg-[#1D4ED8]" />
                    Organik / Langsung
                  </span>
                  <span className="font-mono font-bold text-[#1D4ED8] dark:text-[#60A5FA]">
                    {formatRupiah(activePoint.organicRevenue)}
                  </span>
                </div>
                {activePoint.commissionExpense > 0 && (
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-slate-500 dark:text-slate-400">Komisi Affiliator</span>
                    <span className="font-mono font-medium text-rose-600 dark:text-rose-400">
                      -{formatRupiah(activePoint.commissionExpense)}
                    </span>
                  </div>
                )}
                <div className="flex items-center justify-between border-t border-slate-100 pt-1 text-[11px] dark:border-white/[0.06]">
                  <span className="text-slate-500 dark:text-slate-400">Order Affiliator</span>
                  <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                    {activePoint.affiliatePaidCount} dari {activePoint.paidCount} trx
                  </span>
                </div>
              </>
            ) : (
              <>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                    <span className="h-2 w-2 rounded-full bg-[#1D4ED8]" />
                    Omzet Kotor
                  </span>
                  <span className="font-mono font-bold text-slate-900 dark:text-white">
                    {formatRupiah(activePoint.grossRevenue)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                    <span className="h-2 w-2 rounded-full bg-emerald-600" />
                    Cashflow Bersih
                  </span>
                  <span className="font-mono font-bold text-emerald-700 dark:text-emerald-400">
                    {formatRupiah(activePoint.netCashflow)}
                  </span>
                </div>
                {activePoint.commissionExpense > 0 && (
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-slate-500 dark:text-slate-400">Komisi Referral</span>
                    <span className="font-mono font-medium text-amber-600 dark:text-amber-400">
                      -{formatRupiah(activePoint.commissionExpense)}
                    </span>
                  </div>
                )}
                {activePoint.expenseAmount > 0 && (
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-slate-500 dark:text-slate-400">Modal / Biaya</span>
                    <span className="font-mono font-medium text-rose-600 dark:text-rose-400">
                      -{formatRupiah(activePoint.expenseAmount)}
                    </span>
                  </div>
                )}
                <div className="mt-1 grid grid-cols-3 gap-1 border-t border-slate-100 pt-1.5 text-center text-[10px] dark:border-white/[0.06]">
                  <div className="rounded bg-blue-50 px-1 py-0.5 text-[#1D4ED8] dark:bg-blue-500/15 dark:text-blue-300">
                    <b>{activePoint.lifetimePaidCount}</b> Slm
                  </div>
                  <div className="rounded bg-emerald-50 px-1 py-0.5 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                    <b>{activePoint.yearlyPaidCount}</b> 1Th
                  </div>
                  <div className="rounded bg-amber-50 px-1 py-0.5 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
                    <b>{activePoint.pendingCount}</b> Pnd
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
 * 4. INTERACTIVE SEGMENTED DONUT CHART (Plan / Channel / Source Mix)
 * ========================================================================== */
export interface DonutSlice {
  id: string;
  label: string;
  value: number;
  count: number;
  color: string;
  sublabel?: string;
}

interface SegmentedDonutChartProps {
  slices: DonutSlice[];
  centerCaption: string;
  valueFormat?: "currency" | "count";
}

export function SegmentedDonutChart({
  slices,
  centerCaption,
  valueFormat = "currency",
}: SegmentedDonutChartProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const totalValue = slices.reduce((s, item) => s + Math.max(0, item.value), 0);
  const totalCount = slices.reduce((s, item) => s + item.count, 0);

  const size = 184;
  const cx = size / 2;
  const cy = size / 2;
  const radius = 68;
  const stroke = 20;
  const circumference = 2 * Math.PI * radius;

  const segments = useMemo(() => {
    const nonZero = slices.filter((s) => s.value > 0);
    if (totalValue <= 0 || nonZero.length === 0) return [];
    const gap = nonZero.length > 1 ? 4 : 0;
    let offsetAcc = 0;

    return nonZero.map((s) => {
      const pct = s.value / totalValue;
      const len = Math.max(2, pct * circumference - gap);
      const dashOffset = -offsetAcc;
      offsetAcc += pct * circumference;
      return {
        ...s,
        pct: Math.round(pct * 1000) / 10,
        dashArray: `${len} ${circumference - len}`,
        dashOffset,
      };
    });
  }, [slices, totalValue, circumference]);

  const activeSlice = hoveredId
    ? slices.find((s) => s.id === hoveredId) ?? null
    : null;
  const activePct =
    activeSlice && totalValue > 0
      ? Math.round((activeSlice.value / totalValue) * 1000) / 10
      : 100;

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative flex items-center justify-center">
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
          <circle
            cx={cx}
            cy={cy}
            r={radius}
            fill="none"
            strokeWidth={stroke}
            className="stroke-slate-100 dark:stroke-white/[0.06]"
          />
          {segments.map((seg) => {
            const isHovered = hoveredId === seg.id;
            const dimmed = hoveredId !== null && !isHovered;
            return (
              <circle
                key={seg.id}
                cx={cx}
                cy={cy}
                r={radius}
                fill="none"
                stroke={seg.color}
                strokeWidth={isHovered ? stroke + 4 : stroke}
                strokeDasharray={seg.dashArray}
                strokeDashoffset={seg.dashOffset}
                strokeLinecap="butt"
                opacity={dimmed ? 0.35 : 1}
                className="cursor-pointer transition-all duration-200"
                onMouseEnter={() => setHoveredId(seg.id)}
                onMouseLeave={() => setHoveredId(null)}
              />
            );
          })}
        </svg>

        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-5 text-center">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {activeSlice ? activeSlice.label : centerCaption}
          </span>
          <span className="mt-1 font-mono text-base font-extrabold text-slate-900 dark:text-white">
            {valueFormat === "currency"
              ? formatCompactRupiah(activeSlice ? activeSlice.value : totalValue)
              : `${(activeSlice ? activeSlice.value : totalValue).toLocaleString("id-ID")}`}
          </span>
          <span className="mt-0.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
            {activeSlice
              ? `${activePct}% · ${activeSlice.count} trx`
              : `${totalCount} transaksi`}
          </span>
        </div>
      </div>

      {/* Interactive Legend List */}
      <div className="w-full space-y-2.5">
        {slices.map((s) => {
          const pct = totalValue > 0 ? Math.round((s.value / totalValue) * 1000) / 10 : 0;
          const isHovered = hoveredId === s.id;
          return (
            <div
              key={s.id}
              onMouseEnter={() => setHoveredId(s.id)}
              onMouseLeave={() => setHoveredId(null)}
              className={`rounded-xl border px-3 py-2 transition-colors ${
                isHovered
                  ? "border-slate-300 bg-slate-50 dark:border-white/[0.16] dark:bg-white/[0.05]"
                  : "border-slate-100 bg-slate-50/50 dark:border-white/[0.05] dark:bg-white/[0.02]"
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <div className="flex min-w-0 items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: s.color }}
                  />
                  <span className="truncate font-semibold text-slate-800 dark:text-slate-100">
                    {s.label}
                  </span>
                </div>
                <span className="shrink-0 font-mono font-bold text-slate-900 dark:text-white">
                  {valueFormat === "currency" ? formatRupiah(s.value) : `${s.value} trx`}
                </span>
              </div>
              <div className="mt-1.5 flex items-center gap-2">
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-200 dark:bg-white/[0.08]">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${s.value > 0 ? Math.max(4, pct) : 0}%`,
                      backgroundColor: s.color,
                    }}
                  />
                </div>
                <span className="w-16 shrink-0 text-right font-mono text-[10px] text-slate-500 dark:text-slate-400">
                  {pct}% ({s.count})
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ============================================================================
 * 5. CASHFLOW WATERFALL BRIDGE (Gross -> Referral -> Modal/Biaya -> Laba/Rugi)
 * ========================================================================== */
interface CashflowWaterfallProps {
  grossRevenue: number;
  creditedCommissions: number;
  totalExpenses: number;
  paidCashPayout: number;
  pendingCashPayout: number;
  redeemValue: number;
}

export function CashflowWaterfallChart({
  grossRevenue,
  creditedCommissions,
  totalExpenses,
  paidCashPayout,
  pendingCashPayout,
  redeemValue,
}: CashflowWaterfallProps) {
  const afterCommission = grossRevenue - creditedCommissions;
  const bottomLineProfit = afterCommission - totalExpenses;
  const isProfitable = bottomLineProfit >= 0;

  const commPct =
    grossRevenue > 0
      ? Math.round((creditedCommissions / grossRevenue) * 1000) / 10
      : 0;
  const expPct =
    grossRevenue > 0
      ? Math.round((totalExpenses / grossRevenue) * 1000) / 10
      : totalExpenses > 0
        ? 100
        : 0;
  const profitMarginPct =
    grossRevenue > 0
      ? Math.round((bottomLineProfit / grossRevenue) * 1000) / 10
      : 0;

  const cashInHand = grossRevenue - paidCashPayout - totalExpenses;
  const unwithdrawnLiability = Math.max(
    0,
    creditedCommissions - paidCashPayout - redeemValue
  );

  const maxBase = Math.max(
    grossRevenue,
    totalExpenses,
    Math.abs(bottomLineProfit),
    1
  );

  const bars = [
    {
      label: "Omzet",
      amount: grossRevenue,
      heightPct: grossRevenue > 0 ? Math.max(8, (grossRevenue / maxBase) * 100) : 4,
      color: "#1D4ED8",
      badge: "Masuk",
      sign: "+",
    },
    {
      label: "Komisi",
      amount: creditedCommissions,
      heightPct:
        creditedCommissions > 0
          ? Math.max(8, (creditedCommissions / maxBase) * 100)
          : 3,
      color: "#D97706",
      badge: `-${commPct}%`,
      sign: "-",
    },
    {
      label: "Modal",
      amount: totalExpenses,
      heightPct:
        totalExpenses > 0 ? Math.max(8, (totalExpenses / maxBase) * 100) : 3,
      color: "#E11D48",
      badge: grossRevenue > 0 ? `-${expPct}%` : "Keluar",
      sign: "-",
    },
    {
      label: isProfitable ? "Laba" : "Rugi/BEP",
      amount: bottomLineProfit,
      heightPct:
        Math.abs(bottomLineProfit) > 0
          ? Math.max(8, (Math.abs(bottomLineProfit) / maxBase) * 100)
          : 4,
      color: isProfitable ? "#059669" : "#BE123C",
      badge: isProfitable
        ? grossRevenue > 0
          ? `+${profitMarginPct}%`
          : "Profit"
        : "Minus",
      sign: isProfitable ? "+" : "-",
    },
  ];

  return (
    <div className="flex h-full flex-col justify-between space-y-4">
      {/* 4-Pillar Vertical Bar Comparison */}
      <div className="grid grid-cols-4 gap-2 pt-2">
        {bars.map((b) => (
          <div key={b.label} className="flex flex-col items-center">
            <span
              className={`font-mono text-[10px] font-bold ${
                b.label === "Rugi/BEP"
                  ? "text-rose-700 dark:text-rose-400"
                  : b.label === "Laba"
                    ? "text-emerald-700 dark:text-emerald-400"
                    : "text-slate-900 dark:text-white"
              }`}
            >
              {b.sign === "-" && b.amount !== 0
                ? `-${formatCompactRupiah(Math.abs(b.amount))}`
                : formatCompactRupiah(Math.abs(b.amount))}
            </span>
            <span className="mt-0.5 font-mono text-[9px] text-slate-500 dark:text-slate-400">
              {b.badge}
            </span>

            <div className="relative mt-2 h-32 w-full max-w-[58px] rounded-lg bg-slate-100/80 dark:bg-white/[0.04]">
              <div
                className="absolute inset-x-1.5 bottom-0 rounded-t-md transition-all duration-500"
                style={{
                  height: `${Math.min(100, b.heightPct)}%`,
                  backgroundColor: b.color,
                }}
              />
            </div>

            <span className="mt-2 text-center text-[11px] font-semibold text-slate-700 dark:text-slate-300">
              {b.label}
            </span>
          </div>
        ))}
      </div>

      {/* Clear Accounting Summary Strip */}
      <div className="space-y-1.5 rounded-xl border border-slate-200/80 bg-slate-50 p-3 text-[11px] dark:border-white/[0.07] dark:bg-white/[0.02]">
        <div className="flex items-center justify-between">
          <span className="text-slate-600 dark:text-slate-400">
            Laba / Rugi Bersih (All-Time)
          </span>
          <span
            className={`font-mono font-extrabold ${
              isProfitable
                ? "text-emerald-700 dark:text-emerald-400"
                : "text-rose-700 dark:text-rose-400"
            }`}
          >
            {bottomLineProfit > 0 ? "+" : ""}
            {formatRupiah(bottomLineProfit)}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-slate-600 dark:text-slate-400">
            Saldo Kas Riil (Gross − WD − Modal)
          </span>
          <span className="font-mono font-bold text-slate-900 dark:text-white">
            {formatRupiah(cashInHand)}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-slate-600 dark:text-slate-400">
            Liabilitas Komisi Belum Ditarik
          </span>
          <span className="font-mono font-semibold text-amber-700 dark:text-amber-400">
            {formatRupiah(unwithdrawnLiability)}
          </span>
        </div>
        {pendingCashPayout > 0 && (
          <div className="flex items-center justify-between text-rose-700 dark:text-rose-400">
            <span>Antrean Pengajuan WD Tunai</span>
            <span className="font-mono font-bold">{formatRupiah(pendingCashPayout)}</span>
          </div>
        )}
      </div>
    </div>
  );
}

/* ============================================================================
 * 6. VISUAL CONVERSION FUNNEL (Visitors -> Signups -> Checkouts -> Paid)
 * ========================================================================== */
export interface FunnelStage {
  id: string;
  label: string;
  count: number;
  color: string;
  hint: string;
}

export function ConversionFunnelChart({ stages }: { stages: FunnelStage[] }) {
  const maxVal = Math.max(...stages.map((s) => s.count), 1);

  return (
    <div className="space-y-3">
      {stages.map((stage, idx) => {
        const prev = idx > 0 ? stages[idx - 1] : null;
        const stepRate =
          prev && prev.count > 0
            ? Math.min(100, Math.round((stage.count / prev.count) * 1000) / 10)
            : null;
        // Hybrid visual scale so early-stage small conversions stay cleanly visible
        const linearPct = (stage.count / maxVal) * 100;
        const visualPct =
          stage.count === 0
            ? 4
            : Math.max(14, Math.min(100, Math.pow(linearPct / 100, 0.55) * 100));

        return (
          <div key={stage.id} className="space-y-1">
            {stepRate !== null && (
              <div className="flex items-center justify-end pr-1">
                <span className="inline-flex items-center gap-0.5 rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-[10px] font-semibold text-slate-600 dark:border-white/[0.1] dark:bg-white/[0.04] dark:text-slate-300">
                  ↓ Konversi tahap ini: {stepRate}%
                </span>
              </div>
            )}

            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-800 dark:text-slate-100">
                {stage.label}
              </span>
              <span className="font-mono font-bold text-slate-900 dark:text-white">
                {stage.count.toLocaleString("id-ID")}
              </span>
            </div>

            <div className="relative h-7 w-full overflow-hidden rounded-lg bg-slate-100 dark:bg-white/[0.05]">
              <div
                className="flex h-full items-center justify-between rounded-lg px-2.5 transition-all duration-500"
                style={{
                  width: `${visualPct}%`,
                  backgroundColor: stage.color,
                }}
              >
                <span className="truncate text-[10px] font-semibold text-[#FFFFFF]">
                  {stage.hint}
                </span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ============================================================================
 * 7. DAY x HOUR WIB CHECKOUT HEATMAP (7 Days x 8 Time Blocks)
 * ========================================================================== */
export interface HeatmapCell {
  dayIndex: number; // 0 = Sen .. 6 = Min
  slotIndex: number; // 0 = 00-03 .. 7 = 21-24
  totalOrders: number;
  paidOrders: number;
  revenue: number;
}

const DAY_LABELS = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];
const SLOT_LABELS = [
  "00–03",
  "03–06",
  "06–09",
  "09–12",
  "12–15",
  "15–18",
  "18–21",
  "21–24",
];

export function CheckoutHeatmap({ cells }: { cells: HeatmapCell[] }) {
  const [hovered, setHovered] = useState<HeatmapCell | null>(null);

  const { maxCount, peakCell, gridMap } = useMemo(() => {
    let max = 0;
    let peak: HeatmapCell | null = null;
    const map = new Map<string, HeatmapCell>();
    for (const c of cells) {
      map.set(`${c.dayIndex}-${c.slotIndex}`, c);
      const score = c.paidOrders * 2 + c.totalOrders;
      if (c.totalOrders > max) max = c.totalOrders;
      if (
        c.totalOrders > 0 &&
        (!peak || score > peak.paidOrders * 2 + peak.totalOrders)
      ) {
        peak = c;
      }
    }
    return { maxCount: Math.max(max, 1), peakCell: peak, gridMap: map };
  }, [cells]);

  function intensityClass(cell: HeatmapCell): string {
    if (cell.totalOrders === 0) {
      return "bg-slate-100 hover:ring-slate-300 dark:bg-white/[0.04] dark:hover:ring-white/25";
    }
    const ratio = cell.totalOrders / maxCount;
    if (cell.paidOrders > 0 && ratio >= 0.75) {
      return "bg-[#1D4ED8] text-[#FFFFFF] hover:ring-blue-300 dark:bg-[#2563EB]";
    }
    if (cell.paidOrders > 0 && ratio >= 0.4) {
      return "bg-blue-500 text-[#FFFFFF] hover:ring-blue-300";
    }
    if (cell.paidOrders > 0) {
      return "bg-blue-300 text-slate-900 hover:ring-blue-400 dark:bg-blue-500/55 dark:text-white";
    }
    return "bg-amber-200 text-amber-900 hover:ring-amber-400 dark:bg-amber-500/35 dark:text-amber-200";
  }

  return (
    <div className="space-y-3">
      {/* Peak Insight & Hover Readout Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-slate-50 px-3 py-2 text-xs dark:border-white/[0.07] dark:bg-white/[0.02]">
        {hovered ? (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="font-bold text-slate-900 dark:text-white">
              {DAY_LABELS[hovered.dayIndex]}, {SLOT_LABELS[hovered.slotIndex]} WIB
            </span>
            <span className="font-mono text-slate-600 dark:text-slate-300">
              {hovered.totalOrders} checkout ·{" "}
              <b className="text-emerald-700 dark:text-emerald-400">
                {hovered.paidOrders} lunas
              </b>
            </span>
            {hovered.revenue > 0 && (
              <span className="font-mono font-bold text-[#1D4ED8] dark:text-[#60A5FA]">
                {formatRupiah(hovered.revenue)}
              </span>
            )}
          </div>
        ) : peakCell ? (
          <div className="flex items-center gap-2">
            <Flame className="h-3.5 w-3.5 shrink-0 text-[#1D4ED8] dark:text-[#60A5FA]" />
            <span className="text-slate-700 dark:text-slate-300">
              Jam paling aktif:{" "}
              <strong className="text-slate-900 dark:text-white">
                {DAY_LABELS[peakCell.dayIndex]} {SLOT_LABELS[peakCell.slotIndex]} WIB
              </strong>{" "}
              ({peakCell.totalOrders} checkout, {peakCell.paidOrders} lunas)
            </span>
          </div>
        ) : (
          <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
            <Sparkles className="h-3.5 w-3.5 shrink-0" />
            <span>Arahkan kursor ke kotak jam untuk melihat pola belanja peserta.</span>
          </div>
        )}

        <div className="flex items-center gap-1.5 text-[10px] text-slate-500 dark:text-slate-400">
          <span>Sepi</span>
          <span className="h-2.5 w-2.5 rounded-sm bg-slate-200 dark:bg-white/[0.08]" />
          <span className="h-2.5 w-2.5 rounded-sm bg-amber-200 dark:bg-amber-500/40" />
          <span className="h-2.5 w-2.5 rounded-sm bg-blue-300 dark:bg-blue-500/55" />
          <span className="h-2.5 w-2.5 rounded-sm bg-[#1D4ED8]" />
          <span>Ramai Lunas</span>
        </div>
      </div>

      {/* Heatmap Matrix */}
      <div className="overflow-x-auto">
        <div className="min-w-[420px]">
          <div className="grid grid-cols-[40px_repeat(8,minmax(0,1fr))] gap-1.5 text-center">
            <div />
            {SLOT_LABELS.map((slot) => (
              <div
                key={slot}
                className="font-mono text-[10px] font-medium text-slate-500 dark:text-slate-400"
              >
                {slot}
              </div>
            ))}
          </div>

          <div className="mt-1.5 space-y-1.5">
            {DAY_LABELS.map((day, dIdx) => (
              <div
                key={day}
                className="grid grid-cols-[40px_repeat(8,minmax(0,1fr))] items-center gap-1.5"
              >
                <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                  {day}
                </span>
                {SLOT_LABELS.map((slot, sIdx) => {
                  const cell = gridMap.get(`${dIdx}-${sIdx}`) ?? {
                    dayIndex: dIdx,
                    slotIndex: sIdx,
                    totalOrders: 0,
                    paidOrders: 0,
                    revenue: 0,
                  };
                  return (
                    <button
                      key={`${dIdx}-${sIdx}`}
                      type="button"
                      onMouseEnter={() => setHovered(cell)}
                      onMouseLeave={() => setHovered(null)}
                      onFocus={() => setHovered(cell)}
                      className={`flex h-7 items-center justify-center rounded-md font-mono text-[10px] font-bold transition-all hover:ring-2 ${intensityClass(cell)}`}
                      title={`${day} ${slot} WIB: ${cell.totalOrders} checkout, ${cell.paidOrders} lunas`}
                    >
                      {cell.totalOrders > 0 ? cell.totalOrders : ""}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 8. DELTA TREND BADGE
 * ========================================================================== */
export function DeltaBadge({
  current,
  previous,
  suffix = "vs periode lalu",
}: {
  current: number;
  previous: number;
  suffix?: string;
}) {
  if (previous <= 0 && current <= 0) {
    return (
      <span className="text-[11px] text-slate-500 dark:text-slate-400">
        Stabil · {suffix}
      </span>
    );
  }
  if (previous <= 0 && current > 0) {
    return (
      <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
        <ArrowUpRight className="h-3 w-3" />
        Baru tumbuh
      </span>
    );
  }
  const pct = Math.round(((current - previous) / previous) * 100);
  const up = pct >= 0;
  return (
    <span
      className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 font-mono text-[10px] font-bold ${
        up
          ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300"
          : "bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300"
      }`}
    >
      {up ? (
        <ArrowUpRight className="h-3 w-3" />
      ) : (
        <ArrowDownRight className="h-3 w-3" />
      )}
      {up ? `+${pct}%` : `${pct}%`}
    </span>
  );
}
