"use client";

import { useMemo, useRef, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import jsQR from "jsqr";
import {
  ArrowDownToLine,
  BarChart3,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  Copy,
  FlaskConical,
  Gauge,
  Layers,
  Loader2,
  Plus,
  QrCode,
  RefreshCw,
  Scale,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
  Upload,
  Users,
  Wallet,
  XCircle,
  Zap,
} from "lucide-react";
import { formatRupiah, siteConfig } from "@/lib/config";
import { inspectQrisPayload } from "@/lib/payment/qris-dynamic";
import { EXPENSE_CATEGORIES } from "@/lib/admin/expenses-types";
import type {
  AdminTransactionAnalyticsPayload,
  AnalyticsRangeKey,
  EnrichedAdminTransaction,
} from "@/lib/admin/transaction-analytics";
import { ExpensesStudio } from "@/components/admin/expenses-studio";
import { AffiliatorAnalytics } from "@/components/admin/affiliator-analytics";
import {
  CashflowWaterfallChart,
  CheckoutHeatmap,
  ConversionFunnelChart,
  DeltaBadge,
  formatCompactRupiah,
  MiniSparkline,
  RadialGauge,
  RevenueTrendChart,
  SegmentedDonutChart,
  type DailyFinancialPoint,
  type DonutSlice,
  type HeatmapCell,
  type TrendChartMode,
} from "@/components/admin/transactions-charts";

interface TransactionsManagerProps {
  initialAnalytics: AdminTransactionAnalyticsPayload;
  qrisConfig: {
    configured: boolean;
    merchantName: string | null;
    merchantCity: string | null;
    webhookSecretConfigured: boolean;
    webhookUrl: string;
  };
}

const MACRODROID_JSON_TEMPLATE = `{"app":"gopay_merchant","title":"[not_title]","text":"[notification]"}`;
const TARGET_STORAGE_KEY = "tembusasn_admin_monthly_target_v1";
const TARGET_EVENT = "tembusasn-target-change";
const DEFAULT_MONTHLY_TARGET = 1_000_000;
const WIB_MS = 7 * 60 * 60 * 1000;

function readMonthlyTarget(): number {
  if (typeof window === "undefined") return DEFAULT_MONTHLY_TARGET;
  try {
    const raw = window.localStorage.getItem(TARGET_STORAGE_KEY);
    const parsed = Number(raw);
    if (Number.isFinite(parsed) && parsed >= 50_000) return parsed;
  } catch {
    // ignore
  }
  return DEFAULT_MONTHLY_TARGET;
}

function writeMonthlyTarget(val: number) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(TARGET_STORAGE_KEY, String(val));
    window.dispatchEvent(new CustomEvent(TARGET_EVENT));
  } catch {
    // ignore
  }
}

function subscribeMonthlyTarget(cb: () => void) {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(TARGET_EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(TARGET_EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

function toWibParts(iso: string): {
  dateKey: string;
  monthKey: string;
  dayIndex: number; // 0 = Sen .. 6 = Min
  hour: number;
} {
  const ms = new Date(iso).getTime();
  if (!Number.isFinite(ms)) {
    return { dateKey: "1970-01-01", monthKey: "1970-01", dayIndex: 0, hour: 0 };
  }
  const d = new Date(ms + WIB_MS);
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  const utcDay = d.getUTCDay(); // 0 = Sun, 1 = Mon .. 6 = Sat
  const dayIndex = utcDay === 0 ? 6 : utcDay - 1;
  return {
    dateKey: `${y}-${m}-${day}`,
    monthKey: `${y}-${m}`,
    dayIndex,
    hour: d.getUTCHours(),
  };
}

function dateKeyFromEpoch(ms: number): string {
  const d = new Date(ms + WIB_MS);
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function formatShortWibLabel(dateKey: string): string {
  const [y, m, d] = dateKey.split("-").map(Number);
  const dt = new Date(Date.UTC(y || 2027, (m || 1) - 1, d || 1, 12, 0, 0));
  return dt.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    timeZone: "Asia/Jakarta",
  });
}

function formatDurationShort(seconds: number | null): string {
  if (seconds === null || !Number.isFinite(seconds)) return "—";
  if (seconds < 60) return `${Math.max(1, Math.round(seconds))} dtk`;
  const mins = Math.round(seconds / 60);
  if (mins < 60) return `${mins} mnt`;
  const hrs = Math.floor(mins / 60);
  const rem = mins % 60;
  return rem > 0 ? `${hrs}j ${rem}m` : `${hrs} jam`;
}

function formatRelativeFromAnchor(iso: string, anchorMs: number): string {
  const diffSec = Math.max(0, Math.round((anchorMs - new Date(iso).getTime()) / 1000));
  if (diffSec < 60) return "Baru saja";
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `${mins} mnt lalu`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} jam lalu`;
  const days = Math.floor(hrs / 24);
  return `${days} hari lalu`;
}

function getInitials(name: string | null, email: string): string {
  const src = (name && name.trim()) || email.split("@")[0] || "P";
  const parts = src.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return src.slice(0, 2).toUpperCase();
}

const RANGE_OPTIONS: Array<{ key: AnalyticsRangeKey; label: string; days: number | null }> = [
  { key: "7d", label: "7H", days: 7 },
  { key: "14d", label: "14H", days: 14 },
  { key: "30d", label: "30H", days: 30 },
  { key: "90d", label: "90H", days: 90 },
  { key: "all", label: "Semua", days: null },
];

export function TransactionsManager({
  initialAnalytics,
  qrisConfig,
}: TransactionsManagerProps) {
  const router = useRouter();
  const ledgerRef = useRef<HTMLDivElement | null>(null);
  const setupRef = useRef<HTMLDivElement | null>(null);
  const expensesRef = useRef<HTMLDivElement | null>(null);

  const [analytics, setAnalytics] = useState<AdminTransactionAnalyticsPayload>(initialAnalytics);
  const [refreshing, setRefreshing] = useState(false);

  // Visual Analytics Controls
  const [range, setRange] = useState<AnalyticsRangeKey>("30d");
  const [trendMode, setTrendMode] = useState<TrendChartMode>("area");
  const [donutTab, setDonutTab] = useState<"plan" | "channel" | "source" | "modal">("plan");

  // Monthly Target Goal (hydration-safe via useSyncExternalStore)
  const monthlyTarget = useSyncExternalStore(
    subscribeMonthlyTarget,
    readMonthlyTarget,
    () => DEFAULT_MONTHLY_TARGET
  );
  const [editingTarget, setEditingTarget] = useState(false);
  const [targetDraft, setTargetDraft] = useState("");

  // Ledger Filters (default false agar transaksi internal / cdimas tidak muncul di daftar)
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "paid" | "pending" | "other">("all");
  const [planFilter, setPlanFilter] = useState<"all" | "yearly" | "lifetime">("all");
  const [sourceFilter, setSourceFilter] = useState<"all" | "affiliate" | "organic">("all");
  const [showInternalInLedger, setShowInternalInLedger] = useState(false);

  // Manual Activation & Setup Tools
  const [busyOrder, setBusyOrder] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [setupOpen, setSetupOpen] = useState(
    !qrisConfig.configured || !qrisConfig.webhookSecretConfigured
  );
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Client-side QRIS Image Decoder state
  const [decodedQris, setDecodedQris] = useState<{
    payload: string;
    merchantName: string | null;
    merchantCity: string | null;
    valid: boolean;
    reason?: string;
  } | null>(null);
  const [decodingImage, setDecodingImage] = useState(false);

  // MacroDroid Notification Tester state
  const [sampleTitle, setSampleTitle] = useState("Pembayaran QRIS diterima");
  const [sampleText, setSampleText] = useState(
    "Kamu menerima pembayaran QRIS sebesar Rp35.237"
  );
  const [testingNotify, setTestingNotify] = useState(false);
  const [testOutput, setTestOutput] = useState<string | null>(null);

  const anchorMs = useMemo(
    () => new Date(analytics.generatedAt).getTime(),
    [analytics.generatedAt]
  );

  /* ==========================================================================
   * COMPUTED VISUAL ANALYTICS (Pure, WIB-aligned, Cashflow-Clean)
   * ======================================================================== */
  const metrics = useMemo(() => {
    const allTxs = analytics.transactions;
    const cashflowTxs = allTxs.filter((t) => !t.excludedFromCashflow);
    const excludedTxs = allTxs.filter((t) => t.excludedFromCashflow);

    const todayKey = dateKeyFromEpoch(anchorMs);
    const currentMonthKey = todayKey.slice(0, 7);

    // Determine active date keys & previous equivalent window
    const rangeCfg = RANGE_OPTIONS.find((r) => r.key === range) ?? RANGE_OPTIONS[2];
    let windowDays = rangeCfg.days;

    if (windowDays === null) {
      const oldestMs = cashflowTxs.reduce(
        (min, t) => Math.min(min, new Date(t.createdAt).getTime()),
        anchorMs
      );
      const diffDays = Math.max(
        14,
        Math.min(180, Math.ceil((anchorMs - oldestMs) / (24 * 60 * 60 * 1000)) + 1)
      );
      windowDays = diffDays;
    }

    const dateKeys: string[] = [];
    for (let i = windowDays - 1; i >= 0; i--) {
      dateKeys.push(dateKeyFromEpoch(anchorMs - i * 24 * 60 * 60 * 1000));
    }
    const startDateKey = dateKeys[0] ?? todayKey;

    const prevEndMs = anchorMs - windowDays * 24 * 60 * 60 * 1000;
    const prevStartKey = dateKeyFromEpoch(
      prevEndMs - (windowDays - 1) * 24 * 60 * 60 * 1000
    );
    const prevEndKey = dateKeyFromEpoch(prevEndMs);

    const inRange = (iso: string): boolean => {
      if (range === "all") return true;
      const dk = toWibParts(iso).dateKey;
      return dk >= startDateKey && dk <= todayKey;
    };

    const inPrevRange = (iso: string): boolean => {
      if (range === "all") return false;
      const dk = toWibParts(iso).dateKey;
      return dk >= prevStartKey && dk <= prevEndKey;
    };

    // Active range cashflow transactions (created in range for funnel/orders, paidAt/createdAt for revenue)
    const createdInRange = cashflowTxs.filter((t) => inRange(t.createdAt));
    const paidInRange = cashflowTxs.filter(
      (t) => t.status === "paid" && inRange(t.paidAt ?? t.createdAt)
    );
    const pendingInRange = createdInRange.filter((t) => t.status === "pending");
    const expiredInRange = createdInRange.filter(
      (t) => t.status === "expired" || t.status === "failed"
    );

    // Previous period for delta badges
    const paidInPrev = cashflowTxs.filter(
      (t) => t.status === "paid" && inPrevRange(t.paidAt ?? t.createdAt)
    );
    const prevGross = paidInPrev.reduce((s, t) => s + t.amount, 0);
    const prevComm = paidInPrev.reduce(
      (s, t) => s + (t.referralCommissionStatus === "credited" ? t.referralCommissionAmount : 0),
      0
    );
    const prevNet = Math.max(0, prevGross - prevComm);

    // Core totals in selected range
    const grossRevenue = paidInRange.reduce((s, t) => s + t.amount, 0);
    const rangeCommissions = paidInRange.reduce(
      (s, t) => s + (t.referralCommissionStatus === "credited" ? t.referralCommissionAmount : 0),
      0
    );
    const netCashflow = Math.max(0, grossRevenue - rangeCommissions);
    const netMarginPct =
      grossRevenue > 0 ? Math.round((netCashflow / grossRevenue) * 1000) / 10 : 100;

    // All-time clean totals & current month revenue (for Monthly Target)
    const allTimePaid = cashflowTxs.filter((t) => t.status === "paid");
    const allTimeGross = allTimePaid.reduce((s, t) => s + t.amount, 0);
    const allTimePending = cashflowTxs.filter((t) => t.status === "pending");
    const allTimePendingPotential = allTimePending.reduce((s, t) => s + t.amount, 0);

    const currentMonthGross = allTimePaid
      .filter((t) => toWibParts(t.paidAt ?? t.createdAt).monthKey === currentMonthKey)
      .reduce((s, t) => s + t.amount, 0);

    // Conversion & AOV
    const totalRangeInvoices = createdInRange.length;
    const paidFromCreated = createdInRange.filter((t) => t.status === "paid").length;
    const checkoutConversionPct =
      totalRangeInvoices > 0
        ? Math.round((paidFromCreated / totalRangeInvoices) * 1000) / 10
        : 0;
    const aov = paidInRange.length > 0 ? Math.round(grossRevenue / paidInRange.length) : 0;

    // Daily Signups map
    const signupByDate = new Map<string, number>();
    for (const ds of analytics.dailySignups) {
      signupByDate.set(ds.date, ds.newRealUsers);
    }

    // Build daily time series
    const dailyMap = new Map<string, DailyFinancialPoint>();
    for (const dk of dateKeys) {
      dailyMap.set(dk, {
        date: dk,
        label: formatShortWibLabel(dk),
        grossRevenue: 0,
        affiliateRevenue: 0,
        organicRevenue: 0,
        affiliatePaidCount: 0,
        commissionExpense: 0,
        expenseAmount: 0,
        netCashflow: 0,
        cumulativeGross: 0,
        cumulativeNet: 0,
        paidCount: 0,
        yearlyPaidCount: 0,
        lifetimePaidCount: 0,
        pendingCount: 0,
        expiredCount: 0,
        pendingAmount: 0,
        newUsers: signupByDate.get(dk) ?? 0,
      });
    }

    // Aggregate expenses (all-time & in selected range)
    const allExpenses = analytics.expenses ?? [];
    const allTimeTotalExpenses = allExpenses.reduce((s, e) => s + e.amount, 0);
    const rangeExpenses = allExpenses.filter((e) => {
      if (range === "all") return true;
      return e.date >= startDateKey && e.date <= todayKey;
    });
    const rangeTotalExpenses = rangeExpenses.reduce((s, e) => s + e.amount, 0);

    for (const exp of rangeExpenses) {
      const bucket = dailyMap.get(exp.date);
      if (bucket) {
        bucket.expenseAmount += exp.amount;
      }
    }

    const allTimeAfterComm =
      allTimeGross - analytics.referralStats.totalCreditedCommissions;
    const allTimeBottomLineProfit = allTimeAfterComm - allTimeTotalExpenses;
    const bepProgressPct =
      allTimeTotalExpenses > 0
        ? Math.min(
            100,
            Math.round((Math.max(0, allTimeAfterComm) / allTimeTotalExpenses) * 1000) / 10
          )
        : allTimeGross > 0
          ? 100
          : 0;
    const roiPct =
      allTimeTotalExpenses > 0
        ? Math.round((allTimeBottomLineProfit / allTimeTotalExpenses) * 1000) / 10
        : null;

    const expenseSlices: DonutSlice[] = EXPENSE_CATEGORIES.map((cat) => {
      const items = allExpenses.filter((e) => e.category === cat.id);
      return {
        id: cat.id,
        label: cat.shortLabel,
        value: items.reduce((s, e) => s + e.amount, 0),
        count: items.length,
        color: cat.color,
      };
    }).filter((s) => s.value > 0);

    for (const tx of paidInRange) {
      const dk = toWibParts(tx.paidAt ?? tx.createdAt).dateKey;
      const bucket = dailyMap.get(dk);
      if (!bucket) continue;
      bucket.grossRevenue += tx.amount;
      if (tx.hasReferral) {
        bucket.affiliateRevenue += tx.amount;
        bucket.affiliatePaidCount++;
      } else {
        bucket.organicRevenue += tx.amount;
      }
      const comm =
        tx.referralCommissionStatus === "credited" ? tx.referralCommissionAmount : 0;
      bucket.commissionExpense += comm;
      bucket.netCashflow = Math.max(0, bucket.grossRevenue - bucket.commissionExpense);
      bucket.paidCount++;
      if (tx.planPurchased === "lifetime") bucket.lifetimePaidCount++;
      else bucket.yearlyPaidCount++;
    }

    for (const tx of createdInRange) {
      if (tx.status === "paid") continue;
      const dk = toWibParts(tx.createdAt).dateKey;
      const bucket = dailyMap.get(dk);
      if (!bucket) continue;
      if (tx.status === "pending") {
        bucket.pendingCount++;
        bucket.pendingAmount += tx.amount;
      } else {
        bucket.expiredCount++;
      }
    }

    const dailySeries: DailyFinancialPoint[] = [];
    let cumGross = 0;
    let cumNet = 0;
    let peakDay: DailyFinancialPoint | null = null;

    for (const dk of dateKeys) {
      const pt = dailyMap.get(dk)!;
      cumGross += pt.grossRevenue;
      cumNet += pt.netCashflow;
      pt.cumulativeGross = cumGross;
      pt.cumulativeNet = cumNet;
      if (!peakDay || pt.grossRevenue > peakDay.grossRevenue) {
        peakDay = pt;
      }
      dailySeries.push(pt);
    }

    const avgDailyGross =
      dailySeries.length > 0 ? Math.round(grossRevenue / dailySeries.length) : 0;
    const projected30d = avgDailyGross * 30;

    // Donut Breakdowns (in selected range)
    const yearlyPaid = paidInRange.filter((t) => t.planPurchased === "yearly");
    const lifetimePaid = paidInRange.filter((t) => t.planPurchased === "lifetime");

    const planSlices: DonutSlice[] = [
      {
        id: "lifetime",
        label: "Akses Selamanya",
        value: lifetimePaid.reduce((s, t) => s + t.amount, 0),
        count: lifetimePaid.length,
        color: "#1D4ED8",
      },
      {
        id: "yearly",
        label: "Akses 1 Tahun",
        value: yearlyPaid.reduce((s, t) => s + t.amount, 0),
        count: yearlyPaid.length,
        color: "#059669",
      },
    ];

    const qrisPaid = paidInRange.filter((t) => t.channel === "qris_auto");
    const bankPaid = paidInRange.filter((t) => t.channel === "manual_bank");
    const mayarPaid = paidInRange.filter((t) => t.channel === "mayar");

    const channelSlices: DonutSlice[] = [
      {
        id: "qris_auto",
        label: "QRIS Auto GoPay",
        value: qrisPaid.reduce((s, t) => s + t.amount, 0),
        count: qrisPaid.length,
        color: "#1D4ED8",
      },
      {
        id: "manual_bank",
        label: "Transfer / Manual",
        value: bankPaid.reduce((s, t) => s + t.amount, 0),
        count: bankPaid.length,
        color: "#059669",
      },
      ...(mayarPaid.length > 0
        ? [
            {
              id: "mayar",
              label: "Mayar Gateway",
              value: mayarPaid.reduce((s, t) => s + t.amount, 0),
              count: mayarPaid.length,
              color: "#D97706",
            },
          ]
        : []),
    ];

    const refPaid = paidInRange.filter((t) => t.hasReferral);
    const organicPaid = paidInRange.filter((t) => !t.hasReferral);

    const sourceSlices: DonutSlice[] = [
      {
        id: "organic",
        label: "Organik / Langsung",
        value: organicPaid.reduce((s, t) => s + t.amount, 0),
        count: organicPaid.length,
        color: "#1D4ED8",
      },
      {
        id: "referral",
        label: "Jalur Referral",
        value: refPaid.reduce((s, t) => s + t.amount, 0),
        count: refPaid.length,
        color: "#D97706",
      },
    ];

    // Time-to-Pay Speed Metrics
    const settlementDurations = paidInRange
      .map((t) => t.settlementSeconds)
      .filter((s): s is number => s !== null && s >= 0 && s <= 7 * 24 * 3600)
      .sort((a, b) => a - b);

    const avgSettlementSec =
      settlementDurations.length > 0
        ? Math.round(
            settlementDurations.reduce((a, b) => a + b, 0) / settlementDurations.length
          )
        : null;
    const fastestSettlementSec =
      settlementDurations.length > 0 ? settlementDurations[0] : null;
    const autoConfirmedCount = paidInRange.filter((t) => t.autoConfirmed).length;

    // 7x8 Day-by-Hour WIB Heatmap (uses cashflow transactions in range)
    const heatMapObj = new Map<string, HeatmapCell>();
    for (let d = 0; d < 7; d++) {
      for (let s = 0; s < 8; s++) {
        heatMapObj.set(`${d}-${s}`, {
          dayIndex: d,
          slotIndex: s,
          totalOrders: 0,
          paidOrders: 0,
          revenue: 0,
        });
      }
    }
    for (const tx of createdInRange) {
      const parts = toWibParts(tx.createdAt);
      const slotIndex = Math.min(7, Math.floor(parts.hour / 3));
      const cell = heatMapObj.get(`${parts.dayIndex}-${slotIndex}`);
      if (!cell) continue;
      cell.totalOrders++;
      if (tx.status === "paid") {
        cell.paidOrders++;
        cell.revenue += tx.amount;
      }
    }
    const heatmapCells = Array.from(heatMapObj.values());

    // Funnel Stages for Active Range
    const visitorsCount = analytics.visitorsByRange[range] ?? 0;
    const signupsCount = analytics.signupsByRange[range] ?? 0;
    const uniqueCheckoutUsers = new Set(createdInRange.map((t) => t.userId)).size;
    const uniquePaidUsers = new Set(paidInRange.map((t) => t.userId)).size;

    const funnelStages = [
      {
        id: "visitors",
        label: "Pengunjung Unik Website",
        count: visitorsCount,
        color: "#334155",
        hint: "Traffic masuk",
      },
      {
        id: "signups",
        label: "Peserta Daftar / Masuk",
        count: signupsCount,
        color: "#2563EB",
        hint: "Akun baru real",
      },
      {
        id: "checkout",
        label: "Buat Invoice Checkout",
        count: Math.max(uniqueCheckoutUsers, createdInRange.length),
        color: "#0284C7",
        hint: `${createdInRange.length} invoice dibuat`,
      },
      {
        id: "paid",
        label: "Transaksi Berhasil Lunas",
        count: paidInRange.length,
        color: "#059669",
        hint: `${uniquePaidUsers} peserta upgrade`,
      },
    ];

    const recentPaidTxs = allTimePaid.slice(0, 5);

    const paidUsersTotal =
      analytics.userStats.yearlyUsers + analytics.userStats.lifetimeUsers;
    const paidPenetrationPct =
      analytics.userStats.totalRealUsers > 0
        ? Math.round(
            (paidUsersTotal / analytics.userStats.totalRealUsers) * 1000
          ) / 10
        : 0;

    return {
      todayKey,
      cashflowTxs,
      paidInRange,
      createdInRange,
      excludedCount: excludedTxs.length,
      grossRevenue,
      prevGross,
      rangeCommissions,
      netCashflow,
      prevNet,
      netMarginPct,
      allTimeGross,
      allTimeTotalExpenses,
      rangeTotalExpenses,
      allTimeBottomLineProfit,
      bepProgressPct,
      roiPct,
      allTimePaidCount: allTimePaid.length,
      allTimePendingCount: allTimePending.length,
      allTimePendingPotential,
      currentMonthGross,
      paidInRangeCount: paidInRange.length,
      pendingInRangeCount: pendingInRange.length,
      expiredInRangeCount: expiredInRange.length,
      totalRangeInvoices,
      checkoutConversionPct,
      aov,
      yearlyPaidCount: yearlyPaid.length,
      lifetimePaidCount: lifetimePaid.length,
      dailySeries,
      peakDay,
      avgDailyGross,
      projected30d,
      planSlices,
      channelSlices,
      sourceSlices,
      expenseSlices,
      avgSettlementSec,
      fastestSettlementSec,
      autoConfirmedCount,
      heatmapCells,
      funnelStages,
      recentPaidTxs,
      paidPenetrationPct,
    };
  }, [analytics, range, anchorMs]);

  /* ==========================================================================
   * FILTERED LEDGER TABLE
   * ======================================================================== */
  const filteredLedger = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return analytics.transactions.filter((tx) => {
      if (!showInternalInLedger && tx.excludedFromCashflow) return false;
      if (planFilter !== "all" && tx.planPurchased !== planFilter) return false;
      if (sourceFilter === "affiliate" && !tx.hasReferral) return false;
      if (sourceFilter === "organic" && tx.hasReferral) return false;
      if (statusFilter === "paid" && tx.status !== "paid") return false;
      if (statusFilter === "pending" && tx.status !== "pending") return false;
      if (
        statusFilter === "other" &&
        tx.status !== "expired" &&
        tx.status !== "failed"
      ) {
        return false;
      }
      if (!q) return true;
      return (
        tx.merchantOrderId.toLowerCase().includes(q) ||
        tx.userEmail.toLowerCase().includes(q) ||
        (tx.userFullName ?? "").toLowerCase().includes(q) ||
        (tx.providerRef ?? "").toLowerCase().includes(q) ||
        (tx.referrerCode ?? "").toLowerCase().includes(q) ||
        (tx.referrerName ?? "").toLowerCase().includes(q)
      );
    });
  }, [
    analytics.transactions,
    searchQuery,
    statusFilter,
    planFilter,
    sourceFilter,
    showInternalInLedger,
  ]);

  /* ==========================================================================
   * ACTIONS (Refresh, Export CSV, Manual Activate, QRIS Decode, MacroDroid Test)
   * ======================================================================== */
  async function handleRefreshAnalytics() {
    setRefreshing(true);
    try {
      const res = await fetch("/api/admin/transactions/analytics", {
        cache: "no-store",
      });
      if (res.ok) {
        const fresh = (await res.json()) as AdminTransactionAnalyticsPayload;
        setAnalytics(fresh);
      }
    } finally {
      setRefreshing(false);
    }
  }

  function handleExportCsv() {
    const headers = [
      "Invoice",
      "Tanggal Dibuat (WIB)",
      "Tanggal Lunas (WIB)",
      "Nama Peserta",
      "Email",
      "Cashflow",
      "Paket",
      "Nominal (Rp)",
      "Sumber",
      "Affiliator",
      "Komisi Referral (Rp)",
      "Channel",
      "Status",
      "Referensi",
    ];
    const rows = filteredLedger.map((tx) => [
      tx.merchantOrderId,
      new Date(tx.createdAt).toLocaleString("id-ID", { timeZone: "Asia/Jakarta" }),
      tx.paidAt
        ? new Date(tx.paidAt).toLocaleString("id-ID", { timeZone: "Asia/Jakarta" })
        : "-",
      tx.userFullName ?? "-",
      tx.userEmail,
      tx.excludedFromCashflow ? "Non-Cashflow (Internal)" : "Cashflow Bersih",
      tx.planPurchased === "lifetime" ? "Selamanya" : "1 Tahun",
      String(tx.amount),
      tx.hasReferral ? "Affiliator" : "Organik",
      tx.hasReferral
        ? `${tx.referrerName ?? "Affiliator"}${tx.referrerCode ? ` (${tx.referrerCode})` : ""}`
        : "-",
      String(tx.referralCommissionStatus === "credited" ? tx.referralCommissionAmount : 0),
      tx.channel === "qris_auto"
        ? "QRIS Otomatis"
        : tx.channel === "mayar"
          ? "Mayar"
          : "Transfer Manual",
      tx.status,
      tx.providerRef ?? "-",
    ]);

    const csv =
      "\uFEFF" +
      [headers, ...rows]
        .map((cols) =>
          cols.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")
        )
        .join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `tembusasn-transaksi-analitik-${dateKeyFromEpoch(anchorMs)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleCopy(key: string, value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 1800);
    } catch {
      // ignore
    }
  }

  async function handleManualActivate(orderId: string) {
    setBusyOrder(orderId);
    setNotice(null);
    try {
      const res = await fetch(
        `/api/admin/transactions/${encodeURIComponent(orderId)}/activate`,
        { method: "POST" }
      );
      if (res.ok) {
        const nowIso = new Date().toISOString();
        setAnalytics((prev) => ({
          ...prev,
          generatedAt: nowIso,
          transactions: prev.transactions.map((tx): EnrichedAdminTransaction =>
            tx.merchantOrderId === orderId
              ? {
                  ...tx,
                  status: "paid",
                  paidAt: nowIso,
                  providerRef: `ADMIN-MANUAL-${Date.now()}`,
                  referralCommissionStatus: tx.hasReferral
                    ? "credited"
                    : tx.referralCommissionStatus,
                }
              : tx
          ),
        }));
        setNotice(`Transaksi ${orderId} berhasil diaktifkan dan langsung masuk analitik.`);
        router.refresh();
      }
    } finally {
      setBusyOrder(null);
    }
  }

  async function handleDecodeQrisImage(file: File | null) {
    if (!file) return;
    setDecodingImage(true);
    setDecodedQris(null);

    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result ?? ""));
        reader.onerror = () => reject(new Error("Gagal membaca file gambar."));
        reader.readAsDataURL(file);
      });

      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = () => reject(new Error("Format gambar tidak dikenali."));
        el.src = dataUrl;
      });

      const scales = [1, 0.75, 0.5];
      let decodedText: string | null = null;

      for (const scale of scales) {
        const w = Math.max(200, Math.round(img.width * scale));
        const h = Math.max(200, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) continue;
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        const imageData = ctx.getImageData(0, 0, w, h);
        const qr = jsQR(imageData.data, w, h, { inversionAttempts: "dontInvert" });
        if (qr?.data) {
          decodedText = qr.data.trim();
          break;
        }
      }

      if (!decodedText) {
        setDecodedQris({
          payload: "",
          merchantName: null,
          merchantCity: null,
          valid: false,
          reason:
            "QR Code tidak terbaca. Coba crop agak dekat ke kotak QRIS GoPay Merchant lalu upload ulang.",
        });
        return;
      }

      const info = inspectQrisPayload(decodedText);
      setDecodedQris({
        payload: info.normalizedPayload,
        merchantName: info.merchantName,
        merchantCity: info.merchantCity,
        valid: info.valid,
        reason: info.reason,
      });
    } catch (err) {
      setDecodedQris({
        payload: "",
        merchantName: null,
        merchantCity: null,
        valid: false,
        reason: err instanceof Error ? err.message : "Gagal memproses gambar QRIS.",
      });
    } finally {
      setDecodingImage(false);
    }
  }

  async function handleTestNotification(dryRun: boolean) {
    setTestingNotify(true);
    setTestOutput(null);
    try {
      const res = await fetch("/api/admin/transactions/test-qris-notify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: sampleTitle,
          text: sampleText,
          app: "gopay_merchant",
          dryRun,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        reason?: string;
        parsed?: { amount?: number | null; reason?: string };
        result?: {
          matched?: boolean;
          activated?: boolean;
          merchantOrderId?: string;
          amount?: number;
          reason?: string;
        };
      };

      if (!data.ok) {
        setTestOutput(
          `Tidak cocok: ${data.reason ?? data.parsed?.reason ?? "Gagal membaca nominal."}`
        );
        return;
      }

      const r = data.result;
      if (r?.matched) {
        setTestOutput(
          r.activated
            ? `BERHASIL AKTIF! Nominal ${formatRupiah(r.amount ?? 0)} cocok & langsung mengaktifkan invoice ${r.merchantOrderId}.`
            : `COCOK (Dry-Run): Nominal ${formatRupiah(r.amount ?? 0)} cocok dengan invoice pending ${r.merchantOrderId}.`
        );
        if (r.activated && r.merchantOrderId) {
          await handleRefreshAnalytics();
          router.refresh();
        }
      } else {
        setTestOutput(
          `Nominal terbaca (${formatRupiah(data.parsed?.amount ?? 0)}), tetapi: ${r?.reason ?? "belum ada invoice pending dengan nominal persis tersebut."}`
        );
      }
    } catch {
      setTestOutput("Gagal menghubungi endpoint test.");
    } finally {
      setTestingNotify(false);
    }
  }

  function jumpToPendingQueue() {
    setStatusFilter("pending");
    ledgerRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function jumpToQrisSetup() {
    setSetupOpen(true);
    setTimeout(() => {
      setupRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 60);
  }

  function jumpToExpensesStudio() {
    expensesRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  const activeDonutSlices =
    donutTab === "plan"
      ? metrics.planSlices
      : donutTab === "channel"
        ? metrics.channelSlices
        : donutTab === "source"
          ? metrics.sourceSlices
          : metrics.expenseSlices;

  const targetProgressPct =
    monthlyTarget > 0
      ? Math.min(100, Math.round((metrics.currentMonthGross / monthlyTarget) * 1000) / 10)
      : 0;
  const remainingTarget = Math.max(0, monthlyTarget - metrics.currentMonthGross);
  const neededLifetime = Math.ceil(remainingTarget / siteConfig.plans.lifetime.price);
  const neededYearly = Math.ceil(remainingTarget / siteConfig.plans.yearly.price);

  const grossSparkline = useMemo(
    () => metrics.dailySeries.map((d) => d.grossRevenue),
    [metrics.dailySeries]
  );
  const netSparkline = useMemo(
    () => metrics.dailySeries.map((d) => d.netCashflow),
    [metrics.dailySeries]
  );

  const qrisReady = qrisConfig.configured && qrisConfig.webhookSecretConfigured;

  return (
    <div className="space-y-6 pb-8">
      {/* ====================================================================
       * 1. EDITORIAL COMMAND HEADER + TIMEFRAME & LIVE CONTROLS
       * ================================================================== */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-white/[0.08] dark:bg-[#131822]">
        <div className="flex flex-col justify-between gap-4 xl:flex-row xl:items-center">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#1D4ED8] dark:bg-blue-500/15 dark:text-[#60A5FA]">
                <BarChart3 className="h-3 w-3" />
                Analitik Keuangan &amp; Cashflow
              </span>
              <button
                type="button"
                onClick={jumpToQrisSetup}
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition-colors ${
                  qrisReady
                    ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-500/15 dark:text-emerald-300"
                    : "bg-amber-50 text-amber-700 hover:bg-amber-100 dark:bg-amber-500/15 dark:text-amber-300"
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    qrisReady ? "bg-emerald-500" : "bg-amber-500"
                  }`}
                />
                {qrisReady
                  ? `QRIS Auto Aktif${qrisConfig.merchantName ? ` · ${qrisConfig.merchantName}` : ""}`
                  : "QRIS Auto Perlu Setup"}
              </button>
              <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-medium text-slate-600 dark:border-white/[0.08] dark:bg-white/[0.03] dark:text-slate-300">
                <ShieldCheck className="h-3 w-3 text-[#1D4ED8] dark:text-[#60A5FA]" />
                Cashflow Bersih · Kecuali Admin (cdimas), Dian &amp; Jasmine
              </span>
            </div>

            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
              Pusat Analitik Transaksi
            </h1>
            <p className="text-xs text-slate-600 dark:text-slate-400 sm:text-sm">
              Pantau pertumbuhan omzet, modal &amp; biaya operasional, laba/rugi BEP, funnel konversi,
              hingga jam ramai pembelian secara visual.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Timeframe Segmented Control */}
            <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100/80 p-1 text-xs dark:border-white/[0.08] dark:bg-[#0C1018]">
              {RANGE_OPTIONS.map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setRange(opt.key)}
                  className={`rounded-lg px-2.5 py-1.5 font-semibold transition-all ${
                    range === opt.key
                      ? "bg-[#1D4ED8] text-[#FFFFFF] shadow-xs"
                      : "text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={jumpToExpensesStudio}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#1D4ED8] px-3 py-2 text-xs font-bold text-[#FFFFFF] shadow-xs transition-colors hover:bg-[#1E40AF]"
            >
              <Plus className="h-3.5 w-3.5" />
              Catat Modal
            </button>

            <button
              type="button"
              onClick={() => void handleRefreshAnalytics()}
              disabled={refreshing}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 disabled:opacity-50 dark:border-white/[0.1] dark:bg-white/[0.04] dark:text-slate-200 dark:hover:bg-white/[0.08]"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${
                  refreshing ? "animate-spin text-[#1D4ED8] dark:text-[#60A5FA]" : ""
                }`}
              />
              Segarkan
            </button>

            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-semibold text-[#1D4ED8] transition-colors hover:bg-blue-100 dark:border-blue-500/30 dark:bg-blue-500/15 dark:text-[#60A5FA] dark:hover:bg-blue-500/25"
            >
              <ArrowDownToLine className="h-3.5 w-3.5" />
              Export CSV
            </button>
          </div>
        </div>
      </div>

      {/* ====================================================================
       * 2. EXECUTIVE VISUAL KPI STRIP (5 Cards with Sparklines & Radial Gauge)
       * ================================================================== */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {/* KPI 1: Omzet Kotor */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-white/[0.08] dark:bg-[#131822]">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Omzet Kotor ({range === "all" ? "Total" : range.toUpperCase()})
            </span>
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 text-[#1D4ED8] dark:bg-blue-500/15 dark:text-[#60A5FA]">
              <Wallet className="h-3.5 w-3.5" />
            </span>
          </div>

          <div className="mt-3 flex items-end justify-between gap-2">
            <div className="min-w-0">
              <div className="font-mono text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                {formatCompactRupiah(metrics.grossRevenue)}
              </div>
              <div className="mt-0.5 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                {formatRupiah(metrics.grossRevenue)}
              </div>
            </div>
            <MiniSparkline
              values={grossSparkline}
              color="#1D4ED8"
              gradientId="kpiGrossSpark"
            />
          </div>

          <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-[11px] dark:border-white/[0.06]">
            {range !== "all" ? (
              <DeltaBadge current={metrics.grossRevenue} previous={metrics.prevGross} />
            ) : (
              <span className="font-medium text-slate-500 dark:text-slate-400">
                {metrics.allTimePaidCount} transaksi lunas
              </span>
            )}
            <span className="font-mono text-[10px] text-slate-400 dark:text-slate-500">
              All: {formatCompactRupiah(metrics.allTimeGross)}
            </span>
          </div>
        </div>

        {/* KPI 2: Total Modal & Biaya */}
        <button
          type="button"
          onClick={jumpToExpensesStudio}
          className="group flex flex-col justify-between rounded-2xl border border-rose-200/80 bg-white p-4 text-left shadow-xs transition-all hover:border-rose-400 dark:border-rose-500/20 dark:bg-[#131822] dark:hover:border-rose-400/45"
        >
          <div className="flex w-full items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-rose-700 dark:text-rose-400">
              Total Modal &amp; Biaya
            </span>
            <Scale className="h-4 w-4 text-rose-600 dark:text-rose-400" />
          </div>

          <div className="mt-3">
            <div className="font-mono text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              {formatCompactRupiah(metrics.allTimeTotalExpenses)}
            </div>
            <div className="mt-0.5 font-mono text-[11px] text-slate-500 dark:text-slate-400">
              {formatRupiah(metrics.allTimeTotalExpenses)} · {(analytics.expenses ?? []).length} item
            </div>
          </div>

          <div className="mt-3 flex w-full items-center justify-between border-t border-slate-100 pt-2.5 text-[11px] dark:border-white/[0.06]">
            <span className="font-semibold text-rose-700 group-hover:underline dark:text-rose-300">
              + Catat / kelola modal
            </span>
            <span className="font-mono text-[10px] text-amber-700 dark:text-amber-400">
              Ref -{formatCompactRupiah(analytics.referralStats.totalCreditedCommissions)}
            </span>
          </div>
        </button>

        {/* KPI 3: Laba / Rugi Bersih (Bottom Line Net Profit & BEP) */}
        <div
          className={`flex flex-col justify-between rounded-2xl border bg-white p-4 shadow-xs dark:bg-[#131822] ${
            metrics.allTimeBottomLineProfit >= 0
              ? "border-emerald-200/90 dark:border-emerald-500/25"
              : "border-rose-200/90 dark:border-rose-500/25"
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span
              className={`text-[11px] font-semibold uppercase tracking-wider ${
                metrics.allTimeBottomLineProfit >= 0
                  ? "text-emerald-700 dark:text-emerald-400"
                  : "text-rose-700 dark:text-rose-400"
              }`}
            >
              {metrics.allTimeBottomLineProfit >= 0 ? "Laba Bersih" : "Belum BEP"}
            </span>
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono text-[10px] font-bold ${
                metrics.allTimeBottomLineProfit >= 0
                  ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300"
                  : "bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300"
              }`}
            >
              <TrendingUp className="h-3 w-3" />
              {metrics.allTimeTotalExpenses > 0
                ? metrics.allTimeBottomLineProfit >= 0
                  ? `ROI +${metrics.roiPct ?? 0}%`
                  : `BEP ${metrics.bepProgressPct}%`
                : `Margin ${metrics.netMarginPct}%`}
            </span>
          </div>

          <div className="mt-3 flex items-end justify-between gap-2">
            <div className="min-w-0">
              <div
                className={`font-mono text-2xl font-extrabold tracking-tight ${
                  metrics.allTimeBottomLineProfit >= 0
                    ? "text-emerald-700 dark:text-emerald-400"
                    : "text-rose-700 dark:text-rose-400"
                }`}
              >
                {metrics.allTimeBottomLineProfit > 0 ? "+" : ""}
                {formatCompactRupiah(metrics.allTimeBottomLineProfit)}
              </div>
              <div className="mt-0.5 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                {metrics.allTimeBottomLineProfit > 0 ? "+" : ""}
                {formatRupiah(metrics.allTimeBottomLineProfit)}
              </div>
            </div>
            <MiniSparkline
              values={netSparkline}
              color={metrics.allTimeBottomLineProfit >= 0 ? "#059669" : "#E11D48"}
              gradientId="kpiNetSpark"
            />
          </div>

          <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-[11px] dark:border-white/[0.06]">
            <span className="text-slate-500 dark:text-slate-400">
              Omzet − Komisi − Modal
            </span>
            <span className="font-mono text-[10px] font-semibold text-slate-700 dark:text-slate-300">
              AOV {formatCompactRupiah(metrics.aov)}
            </span>
          </div>
        </div>

        {/* KPI 4: Konversi Checkout (Radial Gauge) */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-white/[0.08] dark:bg-[#131822]">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Konversi Checkout
            </span>
            <Gauge className="h-4 w-4 text-[#1D4ED8] dark:text-[#60A5FA]" />
          </div>

          <div className="mt-2 flex items-center justify-between gap-3">
            <div>
              <div className="font-mono text-2xl font-extrabold text-slate-900 dark:text-white">
                {metrics.checkoutConversionPct}%
              </div>
              <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                <b className="text-slate-800 dark:text-slate-200">
                  {metrics.paidInRangeCount}
                </b>{" "}
                lunas dari{" "}
                <b className="text-slate-800 dark:text-slate-200">
                  {metrics.totalRangeInvoices}
                </b>{" "}
                invoice
              </p>
            </div>
            <RadialGauge
              percent={metrics.checkoutConversionPct}
              size={58}
              strokeWidth={6}
              color={metrics.checkoutConversionPct >= 40 ? "#059669" : "#1D4ED8"}
              label={`${Math.round(metrics.checkoutConversionPct)}%`}
            />
          </div>

          <div className="mt-2.5 flex items-center justify-between border-t border-slate-100 pt-2 text-[11px] text-slate-500 dark:border-white/[0.06] dark:text-slate-400">
            <span>{metrics.lifetimePaidCount} Slm · {metrics.yearlyPaidCount} 1Th</span>
            <span>{metrics.autoConfirmedCount} QRIS Auto</span>
          </div>
        </div>

        {/* KPI 5: Antrean Pending */}
        <button
          type="button"
          onClick={jumpToPendingQueue}
          className="group flex flex-col justify-between rounded-2xl border border-amber-200/90 bg-white p-4 text-left shadow-xs transition-all hover:border-amber-400 dark:border-amber-500/25 dark:bg-[#131822] dark:hover:border-amber-400/50"
        >
          <div className="flex w-full items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-400">
              Antrean Pending
            </span>
            <Clock className="h-4 w-4 text-amber-600 dark:text-amber-400" />
          </div>

          <div className="mt-3">
            <div className="flex items-baseline gap-2">
              <span className="font-mono text-2xl font-extrabold text-slate-900 dark:text-white">
                {metrics.allTimePendingCount}
              </span>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                invoice aktif
              </span>
            </div>
            <div className="mt-1 font-mono text-xs font-bold text-amber-700 dark:text-amber-300">
              Potensi +{formatRupiah(metrics.allTimePendingPotential)}
            </div>
          </div>

          <div className="mt-3 flex w-full items-center justify-between border-t border-slate-100 pt-2.5 text-[11px] font-semibold text-amber-700 group-hover:underline dark:border-white/[0.06] dark:text-amber-300">
            <span>Lihat &amp; verifikasi antrean</span>
            <span>→</span>
          </div>
        </button>
      </div>

      {/* ====================================================================
       * 3. HERO VISUAL ROW (8 cols Revenue Trend + 4 cols Segmented Donut)
       * ================================================================== */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Main Multi-Mode Revenue Chart */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-white/[0.08] dark:bg-[#131822] lg:col-span-8">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                {trendMode === "area"
                  ? "Grafik Arus Kas & Omzet Harian"
                  : trendMode === "cumulative"
                    ? "Kurva Akumulasi Pertumbuhan Omzet"
                    : trendMode === "affiliate"
                      ? "Pemasukan Affiliator vs Organik Harian"
                      : "Volume Transaksi & Komposisi Paket Harian"}
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Zona waktu WIB (Asia/Jakarta) · Arahkan kursor ke grafik untuk rincian tanggal.
              </p>
            </div>

            <div className="inline-flex self-start rounded-xl border border-slate-200 bg-slate-100/80 p-1 text-[11px] dark:border-white/[0.08] dark:bg-[#0C1018]">
              {(
                [
                  { id: "area", label: "Harian" },
                  { id: "cumulative", label: "Kumulatif" },
                  { id: "affiliate", label: "Affiliator" },
                  { id: "volume", label: "Volume" },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setTrendMode(m.id)}
                  className={`rounded-lg px-2.5 py-1 font-semibold transition-colors ${
                    trendMode === m.id
                      ? "bg-white text-slate-900 shadow-xs dark:bg-[#1E293B] dark:text-white"
                      : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {/* Legend Strip */}
          <div className="mt-3 flex flex-wrap items-center gap-4 text-[11px] text-slate-600 dark:text-slate-400">
            {trendMode === "area" || trendMode === "cumulative" ? (
              <>
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#1D4ED8]" />
                  Omzet Kotor
                </span>
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <span className="h-0.5 w-4 border-t-2 border-dashed border-emerald-600" />
                  Cashflow Bersih (Pasca Komisi)
                </span>
              </>
            ) : trendMode === "affiliate" ? (
              <>
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <span className="h-2.5 w-2.5 rounded-sm bg-amber-500" />
                  Pemasukan dari Affiliator
                </span>
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <span className="h-2.5 w-2.5 rounded-sm bg-[#1D4ED8]" />
                  Pemasukan Organik / Langsung
                </span>
              </>
            ) : (
              <>
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <span className="h-2.5 w-2.5 rounded-sm bg-[#1D4ED8]" />
                  Lunas Selamanya
                </span>
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <span className="h-2.5 w-2.5 rounded-sm bg-emerald-600" />
                  Lunas 1 Tahun
                </span>
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <span className="h-2.5 w-2.5 rounded-sm bg-amber-400" />
                  Pending / Batal
                </span>
              </>
            )}
          </div>

          <div className="mt-3">
            <RevenueTrendChart
              series={metrics.dailySeries}
              mode={trendMode}
              bepTargetAmount={metrics.allTimeTotalExpenses}
            />
          </div>

          {/* Bottom Visual Highlights */}
          <div className="mt-4 grid grid-cols-1 gap-3 border-t border-slate-100 pt-4 sm:grid-cols-3 dark:border-white/[0.06]">
            <div className="rounded-xl bg-slate-50 px-3.5 py-2.5 dark:bg-white/[0.03]">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Hari Terbaik (Peak Day)
              </div>
              <div className="mt-1 font-mono text-sm font-extrabold text-slate-900 dark:text-white">
                {metrics.peakDay && metrics.peakDay.grossRevenue > 0
                  ? `${metrics.peakDay.label} · ${formatCompactRupiah(metrics.peakDay.grossRevenue)}`
                  : "Belum ada transaksi"}
              </div>
            </div>

            <div className="rounded-xl bg-slate-50 px-3.5 py-2.5 dark:bg-white/[0.03]">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Rata-Rata Omzet / Hari
              </div>
              <div className="mt-1 font-mono text-sm font-extrabold text-[#1D4ED8] dark:text-[#60A5FA]">
                {formatRupiah(metrics.avgDailyGross)}
              </div>
            </div>

            <div className="rounded-xl bg-slate-50 px-3.5 py-2.5 dark:bg-white/[0.03]">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Run-Rate Proyeksi 30 Hari
              </div>
              <div className="mt-1 font-mono text-sm font-extrabold text-emerald-700 dark:text-emerald-400">
                {formatRupiah(metrics.projected30d)}
              </div>
            </div>
          </div>
        </div>

        {/* Interactive Donut Mix Card */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-white/[0.08] dark:bg-[#131822] lg:col-span-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Komposisi Pendapatan
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Pecah omzet lunas berdasarkan dimensi
              </p>
            </div>
          </div>

          <div className="mt-3 grid grid-cols-4 gap-1 rounded-xl border border-slate-200 bg-slate-100/80 p-1 text-[11px] dark:border-white/[0.08] dark:bg-[#0C1018]">
            {(
              [
                { id: "plan", label: "Paket" },
                { id: "channel", label: "Metode" },
                { id: "source", label: "Sumber" },
                { id: "modal", label: "Modal" },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setDonutTab(t.id)}
                className={`rounded-lg py-1.5 font-semibold transition-colors ${
                  donutTab === t.id
                    ? "bg-white text-slate-900 shadow-xs dark:bg-[#1E293B] dark:text-white"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="mt-4 flex-1">
            <SegmentedDonutChart
              slices={activeDonutSlices}
              centerCaption={
                donutTab === "plan"
                  ? "Total Paket"
                  : donutTab === "channel"
                    ? "Total Metode"
                    : donutTab === "source"
                      ? "Total Sumber"
                      : "Total Modal"
              }
            />
          </div>
        </div>
      </div>

      {/* ====================================================================
       * 4. DEEP VISUAL INTELLIGENCE ROW (Waterfall + Funnel + Payment Health)
       * ================================================================== */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Card A: Cashflow Waterfall Bridge */}
        <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-white/[0.08] dark:bg-[#131822] lg:col-span-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Jembatan Arus Kas (All-Time)
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Aliran omzet kotor menuju profit bersih
              </p>
            </div>
            <Layers className="h-4 w-4 text-[#1D4ED8] dark:text-[#60A5FA]" />
          </div>

          <div className="mt-4 flex-1">
            <CashflowWaterfallChart
              grossRevenue={metrics.allTimeGross}
              creditedCommissions={analytics.referralStats.totalCreditedCommissions}
              totalExpenses={metrics.allTimeTotalExpenses}
              paidCashPayout={analytics.referralStats.totalPaidCashPayout}
              pendingCashPayout={analytics.referralStats.totalPendingCashPayout}
              redeemValue={analytics.referralStats.totalRedeemValue}
            />
          </div>
        </div>

        {/* Card B: End-to-End Conversion Funnel */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-white/[0.08] dark:bg-[#131822] lg:col-span-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Funnel Konversi ({range === "all" ? "90H/Total" : range.toUpperCase()})
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Perjalanan pengunjung sampai upgrade Premium
              </p>
            </div>
            <Sparkles className="h-4 w-4 text-[#1D4ED8] dark:text-[#60A5FA]" />
          </div>

          <div className="mt-4 flex-1">
            <ConversionFunnelChart stages={metrics.funnelStages} />
          </div>

          <div className="mt-4 flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50 px-3 py-2 text-[11px] dark:border-white/[0.07] dark:bg-white/[0.02]">
            <span className="text-slate-600 dark:text-slate-400">
              Konversi Daftar → Bayar
            </span>
            <span className="font-mono font-bold text-emerald-700 dark:text-emerald-400">
              {analytics.signupsByRange[range] > 0
                ? `${(
                    (metrics.paidInRangeCount / analytics.signupsByRange[range]) *
                    100
                  ).toFixed(1)}%`
                : "—"}
            </span>
          </div>
        </div>

        {/* Card C: Payment Speed, Invoice Status & Real User Penetration */}
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-white/[0.08] dark:bg-[#131822] lg:col-span-4">
          <div>
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Kesehatan Pembayaran &amp; Peserta
              </h3>
              <Zap className="h-4 w-4 text-amber-500" />
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Kecepatan aktivasi &amp; penetrasi akun berbayar
            </p>
          </div>

          {/* 1. Status Breakdown Bar */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-700 dark:text-slate-200">
                Status Invoice ({metrics.totalRangeInvoices})
              </span>
              <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                {metrics.paidInRangeCount} Lunas · {metrics.pendingInRangeCount} Pending ·{" "}
                {metrics.expiredInRangeCount} Batal
              </span>
            </div>
            <div className="flex h-3 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-white/[0.06]">
              {metrics.totalRangeInvoices > 0 && (
                <>
                  <div
                    className="h-full bg-emerald-500 transition-all"
                    style={{
                      width: `${(metrics.paidInRangeCount / metrics.totalRangeInvoices) * 100}%`,
                    }}
                  />
                  <div
                    className="h-full bg-amber-400 transition-all"
                    style={{
                      width: `${(metrics.pendingInRangeCount / metrics.totalRangeInvoices) * 100}%`,
                    }}
                  />
                  <div
                    className="h-full bg-slate-300 transition-all dark:bg-slate-600"
                    style={{
                      width: `${(metrics.expiredInRangeCount / metrics.totalRangeInvoices) * 100}%`,
                    }}
                  />
                </>
              )}
            </div>
          </div>

          {/* 2. Speed Cards */}
          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-xl border border-slate-200/80 bg-slate-50 p-3 dark:border-white/[0.07] dark:bg-white/[0.02]">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Rata-Rata Lunas
              </div>
              <div className="mt-1 font-mono text-lg font-extrabold text-slate-900 dark:text-white">
                {formatDurationShort(metrics.avgSettlementSec)}
              </div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400">
                Sejak buat invoice
              </div>
            </div>

            <div className="rounded-xl border border-slate-200/80 bg-slate-50 p-3 dark:border-white/[0.07] dark:bg-white/[0.02]">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Tercepat Tercatat
              </div>
              <div className="mt-1 font-mono text-lg font-extrabold text-emerald-700 dark:text-emerald-400">
                {formatDurationShort(metrics.fastestSettlementSec)}
              </div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400">
                Waktu bayar kilat
              </div>
            </div>
          </div>

          {/* 3. Real User Penetration Visual Bar */}
          <div className="space-y-2 rounded-xl border border-slate-200/80 bg-slate-50 p-3 dark:border-white/[0.07] dark:bg-white/[0.02]">
            <div className="flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800 dark:text-slate-100">
                <Users className="h-3.5 w-3.5 text-[#1D4ED8] dark:text-[#60A5FA]" />
                Akun Real ({analytics.userStats.totalRealUsers.toLocaleString("id-ID")})
              </span>
              <span className="rounded-full bg-blue-100 px-2 py-0.5 font-mono text-[10px] font-bold text-[#1D4ED8] dark:bg-blue-500/20 dark:text-[#60A5FA]">
                Paid {metrics.paidPenetrationPct}%
              </span>
            </div>

            <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/[0.08]">
              {analytics.userStats.totalRealUsers > 0 && (
                <>
                  <div
                    className="h-full bg-[#1D4ED8]"
                    style={{
                      width: `${(analytics.userStats.lifetimeUsers / analytics.userStats.totalRealUsers) * 100}%`,
                    }}
                  />
                  <div
                    className="h-full bg-emerald-500"
                    style={{
                      width: `${(analytics.userStats.yearlyUsers / analytics.userStats.totalRealUsers) * 100}%`,
                    }}
                  />
                </>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] text-slate-600 dark:text-slate-400">
              <span>Gratis: <b>{analytics.userStats.freeUsers}</b></span>
              <span className="text-emerald-700 dark:text-emerald-400">
                1 Tahun: <b>{analytics.userStats.yearlyUsers}</b>
              </span>
              <span className="text-[#1D4ED8] dark:text-[#60A5FA]">
                Selamanya: <b>{analytics.userStats.lifetimeUsers}</b>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ====================================================================
       * 4B. MODAL, BIAYA OPERASIONAL & BREAK-EVEN POINT (BEP) STUDIO
       * ================================================================== */}
      <div ref={expensesRef}>
        <ExpensesStudio
          expenses={analytics.expenses ?? []}
          allTimeGrossRevenue={metrics.allTimeGross}
          allTimeCreditedCommissions={analytics.referralStats.totalCreditedCommissions}
          todayWibDate={metrics.todayKey}
          onExpensesChange={(nextExpenses) =>
            setAnalytics((prev) => ({ ...prev, expenses: nextExpenses }))
          }
        />
      </div>

      {/* ====================================================================
       * 4C. ANALITIK PEMASUKAN & PERFORMA AFFILIATOR
       * ================================================================== */}
      <AffiliatorAnalytics
        rangeLabel={range === "all" ? "Semua Waktu" : range.toUpperCase()}
        paidInRange={metrics.paidInRange}
        createdInRange={metrics.createdInRange}
        allTimeCashflowTxs={metrics.cashflowTxs}
        registeredAffiliators={analytics.registeredAffiliators ?? []}
        referralStats={analytics.referralStats}
        dailySeries={metrics.dailySeries}
        onFilterLedgerByAffiliator={(code) => {
          setSourceFilter("affiliate");
          setSearchQuery(code);
          ledgerRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
        }}
      />

      {/* ====================================================================
       * 5. BEHAVIORAL HEATMAP + MONTHLY GOAL & LIVE PAID FEED (7 + 5 cols)
       * ================================================================== */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left 7 cols: Day x Hour Heatmap */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-white/[0.08] dark:bg-[#131822] lg:col-span-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Peta Panas Waktu Beli Peserta (Hari × Jam WIB)
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Gunakan pola jam ramai ini untuk menjadwalkan posting promosi Threads &amp; IG Story.
              </p>
            </div>
          </div>

          <CheckoutHeatmap cells={metrics.heatmapCells} />
        </div>

        {/* Right 5 cols: Interactive Monthly Goal + Recent Paid Feed */}
        <div className="flex flex-col gap-5 lg:col-span-5">
          {/* Interactive Monthly Revenue Goal Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-white/[0.08] dark:bg-[#131822]">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#FEF08A] text-slate-900 dark:bg-blue-500/20 dark:text-[#60A5FA]">
                  <Target className="h-3.5 w-3.5" />
                </span>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    Target Omzet Bulan Ini
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Realisasi bulan berjalan (WIB)
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setTargetDraft(String(monthlyTarget));
                  setEditingTarget((v) => !v);
                }}
                className="rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 dark:border-white/[0.1] dark:text-slate-300 dark:hover:bg-white/[0.06]"
              >
                {editingTarget ? "Tutup" : "Ubah Target"}
              </button>
            </div>

            {editingTarget && (
              <div className="mt-3 space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-white/[0.08] dark:bg-[#0C1018]">
                <div className="flex flex-wrap gap-1.5">
                  {[500_000, 1_000_000, 2_500_000, 5_000_000].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => {
                        writeMonthlyTarget(preset);
                        setTargetDraft(String(preset));
                        setEditingTarget(false);
                      }}
                      className={`rounded-lg px-2 py-1 font-mono text-[11px] font-semibold ${
                        monthlyTarget === preset
                          ? "bg-[#1D4ED8] text-[#FFFFFF]"
                          : "border border-slate-200 bg-white text-slate-700 dark:border-white/[0.1] dark:bg-white/[0.04] dark:text-slate-200"
                      }`}
                    >
                      {formatCompactRupiah(preset)}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min={50000}
                    step={50000}
                    value={targetDraft}
                    onChange={(e) => setTargetDraft(e.target.value)}
                    placeholder="Nominal target (Rp)"
                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-mono text-xs text-slate-900 outline-none focus:border-[#1D4ED8] dark:border-white/[0.1] dark:bg-[#131822] dark:text-white"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const val = Math.max(50_000, Math.round(Number(targetDraft) || 0));
                      writeMonthlyTarget(val);
                      setEditingTarget(false);
                    }}
                    className="shrink-0 rounded-lg bg-[#1D4ED8] px-3 py-1.5 text-xs font-semibold text-[#FFFFFF] hover:bg-[#1E40AF]"
                  >
                    Simpan
                  </button>
                </div>
              </div>
            )}

            <div className="mt-4 flex items-center gap-4">
              <RadialGauge
                percent={targetProgressPct}
                size={74}
                strokeWidth={7}
                color={targetProgressPct >= 100 ? "#059669" : "#1D4ED8"}
                label={`${Math.round(targetProgressPct)}%`}
                sublabel="capai"
              />
              <div className="min-w-0 flex-1">
                <div className="font-mono text-lg font-extrabold text-slate-900 dark:text-white">
                  {formatRupiah(metrics.currentMonthGross)}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  dari target{" "}
                  <span className="font-mono font-semibold text-slate-700 dark:text-slate-200">
                    {formatRupiah(monthlyTarget)}
                  </span>
                </div>
                <p className="mt-1.5 text-[11px] text-slate-600 dark:text-slate-300">
                  {remainingTarget === 0 ? (
                    <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                      Target bulan ini sudah tercapai!
                    </span>
                  ) : (
                    <>
                      Butuh <b>{neededLifetime}</b> paket Selamanya atau{" "}
                      <b>{neededYearly}</b> paket 1 Tahun lagi.
                    </>
                  )}
                </p>
              </div>
            </div>
          </div>

          {/* Live Feed: Recent Real Paid Buyers */}
          <div className="flex-1 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-white/[0.08] dark:bg-[#131822]">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Pembeli Lunas Terbaru
              </h3>
              <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                5 transaksi terakhir
              </span>
            </div>

            {metrics.recentPaidTxs.length === 0 ? (
              <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
                Belum ada transaksi lunas dari peserta real.
              </p>
            ) : (
              <div className="mt-3 divide-y divide-slate-100 dark:divide-white/[0.06]">
                {metrics.recentPaidTxs.map((tx) => (
                  <div
                    key={tx.id}
                    className="flex items-center justify-between gap-3 py-2.5 first:pt-1 last:pb-0"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-50 font-mono text-[11px] font-bold text-[#1D4ED8] dark:bg-blue-500/15 dark:text-[#60A5FA]">
                        {getInitials(tx.userFullName, tx.userEmail)}
                      </span>
                      <div className="min-w-0">
                        <div className="truncate text-xs font-semibold text-slate-900 dark:text-white">
                          {tx.userFullName || tx.userEmail}
                        </div>
                        <div className="flex items-center gap-1.5 text-[10px] text-slate-500 dark:text-slate-400">
                          <span>
                            {tx.planPurchased === "lifetime" ? "Selamanya" : "1 Tahun"}
                          </span>
                          <span>·</span>
                          <span>
                            {tx.channel === "qris_auto" ? "QRIS Auto" : "Manual"}
                          </span>
                          <span>·</span>
                          <span>
                            {formatRelativeFromAnchor(tx.paidAt ?? tx.createdAt, anchorMs)}
                          </span>
                        </div>
                      </div>
                    </div>
                    <span className="shrink-0 font-mono text-xs font-extrabold text-emerald-700 dark:text-emerald-400">
                      +{formatRupiah(tx.amount)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ====================================================================
       * 6. COLLAPSIBLE GOPAY MERCHANT QRIS + MACRODROID TOOLBOX
       * ================================================================== */}
      <div
        ref={setupRef}
        className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-white/[0.08] dark:bg-[#131822]"
      >
        <button
          type="button"
          onClick={() => setSetupOpen((v) => !v)}
          className="flex w-full flex-wrap items-center justify-between gap-3 px-5 py-4 text-left transition-colors hover:bg-slate-50 dark:hover:bg-white/[0.02]"
        >
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#1D4ED8] dark:bg-blue-500/15 dark:text-[#60A5FA]">
              <QrCode className="h-4 w-4" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-bold text-slate-900 dark:text-white">
                  Otomatisasi QRIS GoPay Merchant + MacroDroid
                </span>
                <span
                  className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${
                    qrisReady
                      ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300"
                      : "bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300"
                  }`}
                >
                  {qrisReady
                    ? `Aktif${qrisConfig.merchantName ? ` · ${qrisConfig.merchantName}` : ""}`
                    : "Perlu Setup Env Vercel"}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Ekstrak string QRIS dari gambar GoPay Merchant, salin Webhook MacroDroid, dan uji
                simulasi notifikasi.
              </p>
            </div>
          </div>
          <ChevronDown
            className={`h-4 w-4 text-slate-500 transition-transform dark:text-slate-400 ${
              setupOpen ? "rotate-180" : ""
            }`}
          />
        </button>

        {setupOpen && (
          <div className="space-y-4 border-t border-slate-200 p-5 text-xs dark:border-white/[0.08]">
            {/* Status Env Badges */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-white/[0.08] dark:bg-[#0C1018]">
                <p className="font-mono text-[11px] font-bold text-slate-900 dark:text-white">
                  QRIS_STATIC_PAYLOAD
                </p>
                <p className="mt-1 text-[11px] text-slate-600 dark:text-slate-400">
                  {qrisConfig.configured
                    ? `Terpasang (${qrisConfig.merchantName ?? "Valid"}${qrisConfig.merchantCity ? `, ${qrisConfig.merchantCity}` : ""})`
                    : "Belum terpasang di Vercel Environment Variables."}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-white/[0.08] dark:bg-[#0C1018]">
                <p className="font-mono text-[11px] font-bold text-slate-900 dark:text-white">
                  PAYMENT_NOTIFY_SECRET
                </p>
                <p className="mt-1 text-[11px] text-slate-600 dark:text-slate-400">
                  {qrisConfig.webhookSecretConfigured
                    ? "Terpasang dan siap menerima webhook MacroDroid."
                    : "Belum terpasang — buat password acak bebas lalu simpan di Vercel & MacroDroid."}
                </p>
              </div>
            </div>

            {/* Tool 1: Upload Gambar QRIS */}
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-white/[0.08] dark:bg-[#0C1018]">
              <p className="font-semibold text-slate-900 dark:text-white">
                1. Ekstrak String QRIS dari Gambar GoPay Merchant (Lokal di Browser)
              </p>
              <p className="mt-1 text-[11px] text-slate-600 dark:text-slate-400">
                Upload gambar/screenshot QRIS dari aplikasi GoPay Merchant untuk mendapatkan teks{" "}
                <span className="font-mono">000201...</span> untuk{" "}
                <span className="font-mono">QRIS_STATIC_PAYLOAD</span> di Vercel.
              </p>

              <label className="mt-3 inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 font-semibold text-slate-800 hover:bg-slate-100 dark:border-white/[0.12] dark:bg-white/[0.05] dark:text-white dark:hover:bg-white/[0.1]">
                {decodingImage ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Upload className="h-3.5 w-3.5" />
                )}
                <span>Pilih Gambar QRIS GoPay Merchant</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => void handleDecodeQrisImage(e.target.files?.[0] ?? null)}
                />
              </label>

              {decodedQris && (
                <div
                  className={`mt-3 rounded-xl border p-3.5 ${
                    decodedQris.valid
                      ? "border-emerald-300 bg-emerald-50 dark:border-emerald-500/35 dark:bg-emerald-500/10"
                      : "border-rose-300 bg-rose-50 dark:border-rose-500/35 dark:bg-rose-500/10"
                  }`}
                >
                  {decodedQris.valid ? (
                    <>
                      <p className="font-semibold text-emerald-800 dark:text-emerald-300">
                        QRIS Valid! Merchant: {decodedQris.merchantName ?? "-"}{" "}
                        {decodedQris.merchantCity ? `(${decodedQris.merchantCity})` : ""}
                      </p>
                      <div className="mt-2 flex items-center gap-2">
                        <code className="block flex-1 overflow-x-auto rounded-lg border border-slate-200 bg-white px-2.5 py-2 font-mono text-[10px] text-slate-900 dark:border-white/[0.08] dark:bg-[#131822] dark:text-white">
                          {decodedQris.payload}
                        </code>
                        <button
                          type="button"
                          onClick={() => void handleCopy("qris-payload", decodedQris.payload)}
                          className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-emerald-600 px-3 py-2 text-[11px] font-semibold text-[#FFFFFF]"
                        >
                          {copiedKey === "qris-payload" ? (
                            <>
                              <Check className="h-3.5 w-3.5" />
                              Tersalin
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" />
                              Salin String
                            </>
                          )}
                        </button>
                      </div>
                    </>
                  ) : (
                    <p className="text-rose-700 dark:text-rose-200">{decodedQris.reason}</p>
                  )}
                </div>
              )}
            </div>

            {/* Tool 2: Copy Webhook URL & MacroDroid JSON */}
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-white/[0.08] dark:bg-[#0C1018]">
              <p className="font-semibold text-slate-900 dark:text-white">
                2. Konfigurasi HTTP Request di MacroDroid
              </p>
              <div className="mt-3 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 dark:border-white/[0.07] dark:bg-[#131822]">
                  <div className="min-w-0">
                    <span className="text-[10px] uppercase text-slate-500 dark:text-slate-400">
                      Webhook URL (POST)
                    </span>
                    <p className="truncate font-mono text-[11px] text-slate-900 dark:text-white">
                      {qrisConfig.webhookUrl}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleCopy("webhook-url", qrisConfig.webhookUrl)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1 text-[11px] font-semibold text-slate-800 hover:bg-slate-50 dark:border-white/[0.12] dark:text-white dark:hover:bg-white/[0.06]"
                  >
                    {copiedKey === "webhook-url" ? "Tersalin" : "Salin URL"}
                  </button>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 dark:border-white/[0.07] dark:bg-[#131822]">
                  <div className="min-w-0">
                    <span className="text-[10px] uppercase text-slate-500 dark:text-slate-400">
                      Body JSON (Content-Type: application/json · Header: x-notify-secret)
                    </span>
                    <p className="truncate font-mono text-[11px] text-slate-900 dark:text-white">
                      {MACRODROID_JSON_TEMPLATE}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleCopy("macro-json", MACRODROID_JSON_TEMPLATE)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1 text-[11px] font-semibold text-slate-800 hover:bg-slate-50 dark:border-white/[0.12] dark:text-white dark:hover:bg-white/[0.06]"
                  >
                    {copiedKey === "macro-json" ? "Tersalin" : "Salin JSON"}
                  </button>
                </div>
              </div>
            </div>

            {/* Tool 3: Simulasi Notifikasi */}
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-white/[0.08] dark:bg-[#0C1018]">
              <p className="flex items-center gap-1.5 font-semibold text-slate-900 dark:text-white">
                <FlaskConical className="h-3.5 w-3.5 text-[#1D4ED8] dark:text-[#60A5FA]" />
                3. Tes Parsing &amp; Pencocokan Notifikasi GoPay Merchant
              </p>
              <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <input
                  type="text"
                  value={sampleTitle}
                  onChange={(e) => setSampleTitle(e.target.value)}
                  placeholder="Judul notifikasi"
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-[#1D4ED8] focus:outline-none dark:border-white/[0.1] dark:bg-[#131822] dark:text-white"
                />
                <input
                  type="text"
                  value={sampleText}
                  onChange={(e) => setSampleText(e.target.value)}
                  placeholder="Isi teks notifikasi GoPay Merchant"
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-[#1D4ED8] focus:outline-none dark:border-white/[0.1] dark:bg-[#131822] dark:text-white"
                />
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={testingNotify}
                  onClick={() => void handleTestNotification(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100 disabled:opacity-50 dark:border-white/[0.14] dark:bg-white/[0.06] dark:text-white dark:hover:bg-white/[0.12]"
                >
                  {testingNotify && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  Cek Kecocokan (Simulasi)
                </button>
                <button
                  type="button"
                  disabled={testingNotify}
                  onClick={() => void handleTestNotification(false)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-[#FFFFFF] hover:bg-emerald-700 disabled:opacity-50"
                >
                  Uji &amp; Aktifkan Invoice Cocok
                </button>
              </div>
              {testOutput && (
                <p className="mt-2.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-[11px] text-slate-700 dark:border-white/[0.08] dark:bg-[#131822] dark:text-slate-200">
                  {testOutput}
                </p>
              )}
            </div>
          </div>
        )}
      </div>

      {notice && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800 dark:border-emerald-500/35 dark:bg-emerald-500/10 dark:text-emerald-200">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
          <span>{notice}</span>
        </div>
      )}

      {/* ====================================================================
       * 7. SEARCHABLE & FILTERABLE TRANSACTION LEDGER
       * ================================================================== */}
      <div
        ref={ledgerRef}
        className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-white/[0.08] dark:bg-[#131822]"
      >
        <div className="flex flex-col justify-between gap-3 border-b border-slate-200 p-4 dark:border-white/[0.08] lg:flex-row lg:items-center">
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              Buku Besar Transaksi ({filteredLedger.length})
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Riwayat lengkap invoice masuk, status verifikasi, dan tombol aktivasi manual.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Search input */}
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari invoice / email..."
                className="w-48 rounded-lg border border-slate-200 bg-slate-50 py-1.5 pr-3 pl-8 text-xs text-slate-900 outline-none focus:border-[#1D4ED8] focus:bg-white dark:border-white/[0.1] dark:bg-[#0C1018] dark:text-white"
              />
            </div>

            {/* Status filter pills */}
            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100/80 p-0.5 text-[11px] dark:border-white/[0.08] dark:bg-[#0C1018]">
              {(
                [
                  { id: "all", label: "Semua" },
                  { id: "paid", label: "Lunas" },
                  {
                    id: "pending",
                    label:
                      metrics.allTimePendingCount > 0
                        ? `Pending (${metrics.allTimePendingCount})`
                        : "Pending",
                  },
                  { id: "other", label: "Batal" },
                ] as const
              ).map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setStatusFilter(st.id)}
                  className={`rounded-md px-2.5 py-1 font-semibold transition-colors ${
                    statusFilter === st.id
                      ? "bg-white text-slate-900 shadow-xs dark:bg-[#1E293B] dark:text-white"
                      : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>

            {/* Plan filter */}
            <select
              value={planFilter}
              onChange={(e) =>
                setPlanFilter(e.target.value as "all" | "yearly" | "lifetime")
              }
              aria-label="Filter paket"
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 outline-none focus:border-[#1D4ED8] dark:border-white/[0.1] dark:bg-[#0C1018] dark:text-slate-200"
            >
              <option value="all">Semua Paket</option>
              <option value="yearly">1 Tahun</option>
              <option value="lifetime">Selamanya</option>
            </select>

            {/* Source filter (Affiliator vs Organik) */}
            <select
              value={sourceFilter}
              onChange={(e) =>
                setSourceFilter(e.target.value as "all" | "affiliate" | "organic")
              }
              aria-label="Filter sumber penjualan"
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 outline-none focus:border-[#1D4ED8] dark:border-white/[0.1] dark:bg-[#0C1018] dark:text-slate-200"
            >
              <option value="all">Semua Sumber</option>
              <option value="affiliate">Dari Affiliator</option>
              <option value="organic">Organik</option>
            </select>

            {/* Toggle Internal rows visibility in table */}
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[11px] font-medium text-slate-600 select-none dark:border-white/[0.08] dark:bg-[#0C1018] dark:text-slate-300">
              <input
                type="checkbox"
                checked={showInternalInLedger}
                onChange={(e) => setShowInternalInLedger(e.target.checked)}
                className="accent-[#1D4ED8]"
              />
              <span>Log Internal</span>
            </label>
          </div>
        </div>

        {filteredLedger.length === 0 ? (
          <div className="px-6 py-14 text-center text-xs text-slate-500 dark:text-slate-400">
            Tidak ada transaksi yang sesuai filter saat ini.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500 dark:border-white/[0.08] dark:bg-[#0E131D] dark:text-slate-400">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">Invoice &amp; Waktu</th>
                  <th className="px-4 py-3.5 font-semibold">Peserta</th>
                  <th className="px-4 py-3.5 font-semibold">Paket &amp; Channel</th>
                  <th className="px-4 py-3.5 font-semibold">Nominal</th>
                  <th className="px-4 py-3.5 font-semibold">Status</th>
                  <th className="px-5 py-3.5 text-right font-semibold">Aksi Admin</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/[0.06]">
                {filteredLedger.map((tx) => (
                  <tr
                    key={tx.id}
                    className="transition-colors hover:bg-slate-50/80 dark:hover:bg-white/[0.02]"
                  >
                    <td className="px-5 py-3.5">
                      <div className="font-mono font-bold text-slate-900 dark:text-white">
                        {tx.merchantOrderId}
                      </div>
                      <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                        {new Date(tx.createdAt).toLocaleString("id-ID", {
                          dateStyle: "medium",
                          timeStyle: "short",
                          timeZone: "Asia/Jakarta",
                        })}{" "}
                        WIB
                      </div>
                    </td>

                    <td className="px-4 py-3.5">
                      <div className="font-semibold text-slate-900 dark:text-slate-100">
                        {tx.userFullName || tx.userEmail}
                      </div>
                      {tx.userFullName && (
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          {tx.userEmail}
                        </div>
                      )}
                      {tx.excludedFromCashflow && (
                        <span className="mt-1 inline-flex rounded-md border border-slate-200 bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 dark:border-white/[0.1] dark:bg-white/[0.06] dark:text-slate-300">
                          Non-Cashflow ({tx.userRole === "admin" ? "Admin" : "Internal"})
                        </span>
                      )}
                    </td>

                    <td className="px-4 py-3.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            tx.planPurchased === "lifetime"
                              ? "bg-blue-50 text-[#1D4ED8] dark:bg-blue-500/15 dark:text-[#60A5FA]"
                              : "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300"
                          }`}
                        >
                          {tx.planPurchased === "lifetime" ? "Selamanya" : "1 Tahun"}
                        </span>
                        <span className="rounded-md border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-mono text-[10px] text-slate-600 dark:border-white/[0.08] dark:bg-white/[0.04] dark:text-slate-300">
                          {tx.channel === "qris_auto"
                            ? "QRIS AUTO"
                            : tx.channel === "mayar"
                              ? "MAYAR"
                              : "MANUAL"}
                        </span>
                      </div>
                      {tx.hasReferral && (
                        <div className="mt-1 flex flex-wrap items-center gap-1 text-[10px] font-medium text-amber-700 dark:text-amber-300">
                          <span className="rounded bg-amber-50 px-1.5 py-0.5 font-mono font-bold text-amber-800 dark:bg-amber-500/15 dark:text-amber-300">
                            Aff: {tx.referrerName || tx.referrerCode || "Referral"}
                            {tx.referrerCode ? ` (${tx.referrerCode})` : ""}
                          </span>
                          <span>· Komisi {formatRupiah(tx.referralCommissionAmount)}</span>
                        </div>
                      )}
                    </td>

                    <td className="px-4 py-3.5">
                      <div className="font-mono font-bold text-slate-900 dark:text-white">
                        {formatRupiah(tx.amount)}
                      </div>
                      {tx.uniqueCode !== null && (
                        <div className="font-mono text-[10px] text-slate-500 dark:text-slate-400">
                          Kode unik +{tx.uniqueCode}
                        </div>
                      )}
                    </td>

                    <td className="px-4 py-3.5">
                      {tx.status === "paid" ? (
                        <div>
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                            <CheckCircle2 className="h-3 w-3" />
                            Lunas
                          </span>
                          {tx.settlementSeconds !== null && (
                            <div className="mt-0.5 text-[10px] text-slate-500 dark:text-slate-400">
                              Lunas dlm {formatDurationShort(tx.settlementSeconds)}
                            </div>
                          )}
                        </div>
                      ) : tx.status === "pending" ? (
                        <div>
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
                            <Clock className="h-3 w-3" />
                            Pending
                          </span>
                          <div className="mt-0.5 text-[10px] text-slate-500 dark:text-slate-400">
                            {formatRelativeFromAnchor(tx.createdAt, anchorMs)}
                          </div>
                        </div>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 dark:bg-white/[0.06] dark:text-slate-400">
                          <XCircle className="h-3 w-3" />
                          {tx.status === "expired" ? "Kedaluwarsa" : "Gagal"}
                        </span>
                      )}
                    </td>

                    <td className="px-5 py-3.5 text-right">
                      {tx.status === "pending" ? (
                        <button
                          type="button"
                          disabled={busyOrder === tx.merchantOrderId}
                          onClick={() => void handleManualActivate(tx.merchantOrderId)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800 transition-colors hover:bg-amber-100 disabled:opacity-50 dark:border-amber-500/35 dark:bg-amber-500/15 dark:text-amber-200 dark:hover:bg-amber-500/25"
                        >
                          {busyOrder === tx.merchantOrderId ? (
                            <Loader2 className="h-3 w-3 animate-spin" />
                          ) : (
                            <ShieldAlert className="h-3 w-3" />
                          )}
                          Aktivasi Manual
                        </button>
                      ) : tx.status === "paid" ? (
                        <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                          {tx.autoConfirmed ? "Otomatis QRIS" : "Terverifikasi"}
                        </span>
                      ) : (
                        <span className="text-[11px] text-slate-400 dark:text-slate-500">
                          Ditutup
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
