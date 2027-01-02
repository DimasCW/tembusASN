"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Coins,
  Filter,
  Gift,
  Search,
  Sparkles,
  TrendingUp,
  Users,
} from "lucide-react";
import { formatRupiah, siteConfig } from "@/lib/config";
import type {
  EnrichedAdminTransaction,
  RegisteredAffiliatorItem,
} from "@/lib/admin/transaction-analytics";
import {
  formatCompactRupiah,
  type DailyFinancialPoint,
} from "@/components/admin/transactions-charts";

interface AffiliatorAnalyticsProps {
  rangeLabel: string;
  paidInRange: EnrichedAdminTransaction[];
  createdInRange: EnrichedAdminTransaction[];
  allTimeCashflowTxs: EnrichedAdminTransaction[];
  registeredAffiliators: RegisteredAffiliatorItem[];
  referralStats: {
    totalCreditedCommissions: number;
    totalPendingCommissions: number;
    totalPaidCashPayout: number;
    totalPendingCashPayout: number;
    totalRedeemCount: number;
    totalRedeemValue: number;
    convertedReferralOrders: number;
    totalRegisteredAffiliators: number;
  };
  dailySeries: DailyFinancialPoint[];
  onFilterLedgerByAffiliator: (searchTerm: string) => void;
}

interface AffiliatorRankedRow {
  userId: string;
  code: string;
  fullName: string;
  email: string;
  joinedAt: string;
  paidOrders: number;
  pendingOrders: number;
  grossRevenueBrought: number;
  creditedCommission: number;
  pendingCommission: number;
  netForOwner: number;
  withdrawnCash: number;
  redeemedValue: number;
  pendingCashPayout: number;
  availableBalance: number;
}

function getInitials(name: string, email: string): string {
  const src = name.trim() || email.split("@")[0] || "AF";
  const parts = src.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return src.slice(0, 2).toUpperCase();
}

export function AffiliatorAnalytics({
  rangeLabel,
  paidInRange,
  createdInRange,
  allTimeCashflowTxs,
  registeredAffiliators,
  referralStats,
  dailySeries,
  onFilterLedgerByAffiliator,
}: AffiliatorAnalyticsProps) {
  const [boardTab, setBoardTab] = useState<"active" | "directory">("active");
  const [query, setQuery] = useState("");
  const [hoveredDay, setHoveredDay] = useState<string | null>(null);

  const computed = useMemo(() => {
    const totalGrossInRange = paidInRange.reduce((s, t) => s + t.amount, 0);
    const affPaidInRange = paidInRange.filter((t) => t.hasReferral);
    const organicPaidInRange = paidInRange.filter((t) => !t.hasReferral);
    const affPendingInRange = createdInRange.filter(
      (t) => t.hasReferral && t.status === "pending"
    );

    const affGross = affPaidInRange.reduce((s, t) => s + t.amount, 0);
    const organicGross = organicPaidInRange.reduce((s, t) => s + t.amount, 0);
    const affCommission = affPaidInRange.reduce(
      (s, t) =>
        s +
        (t.referralCommissionStatus === "credited"
          ? t.referralCommissionAmount
          : 0),
      0
    );
    const affPendingPotentialGross = affPendingInRange.reduce(
      (s, t) => s + t.amount,
      0
    );
    const affPendingCommission = affPendingInRange.reduce(
      (s, t) => s + t.referralCommissionAmount,
      0
    );
    const affNetForOwner = Math.max(0, affGross - affCommission);

    const affSharePct =
      totalGrossInRange > 0
        ? Math.round((affGross / totalGrossInRange) * 1000) / 10
        : 0;
    const organicSharePct =
      totalGrossInRange > 0
        ? Math.round((organicGross / totalGrossInRange) * 1000) / 10
        : 0;
    const commissionRatioPct =
      affGross > 0 ? Math.round((affCommission / affGross) * 1000) / 10 : 0;
    const ownerKeepPct =
      affGross > 0 ? Math.round((affNetForOwner / affGross) * 1000) / 10 : 0;

    // Build affiliator leaderboard (all-time balances + active range sales)
    const map = new Map<string, AffiliatorRankedRow>();

    for (const reg of registeredAffiliators) {
      map.set(reg.userId, {
        userId: reg.userId,
        code: reg.code,
        fullName: reg.fullName,
        email: reg.email,
        joinedAt: reg.joinedAt,
        paidOrders: 0,
        pendingOrders: 0,
        grossRevenueBrought: 0,
        creditedCommission: 0,
        pendingCommission: 0,
        netForOwner: 0,
        withdrawnCash: reg.withdrawnCash,
        redeemedValue: reg.redeemedValue,
        pendingCashPayout: reg.pendingCashPayout,
        availableBalance: 0,
      });
    }

    // All-time credited commission per affiliator for accurate wallet balance
    const allTimeCreditedByUser = new Map<string, number>();
    for (const tx of allTimeCashflowTxs) {
      if (!tx.hasReferral || !tx.referrerUserId) continue;
      if (tx.status === "paid" && tx.referralCommissionStatus === "credited") {
        allTimeCreditedByUser.set(
          tx.referrerUserId,
          (allTimeCreditedByUser.get(tx.referrerUserId) ?? 0) +
            tx.referralCommissionAmount
        );
      }
      if (!map.has(tx.referrerUserId)) {
        map.set(tx.referrerUserId, {
          userId: tx.referrerUserId,
          code: tx.referrerCode ?? "REF",
          fullName: tx.referrerName ?? "Affiliator",
          email: tx.referrerEmail ?? "",
          joinedAt: tx.createdAt,
          paidOrders: 0,
          pendingOrders: 0,
          grossRevenueBrought: 0,
          creditedCommission: 0,
          pendingCommission: 0,
          netForOwner: 0,
          withdrawnCash: 0,
          redeemedValue: 0,
          pendingCashPayout: 0,
          availableBalance: 0,
        });
      }
    }

    for (const tx of affPaidInRange) {
      if (!tx.referrerUserId) continue;
      const row = map.get(tx.referrerUserId);
      if (!row) continue;
      row.paidOrders++;
      row.grossRevenueBrought += tx.amount;
      const comm =
        tx.referralCommissionStatus === "credited"
          ? tx.referralCommissionAmount
          : 0;
      row.creditedCommission += comm;
      row.netForOwner = Math.max(0, row.grossRevenueBrought - row.creditedCommission);
    }

    for (const tx of affPendingInRange) {
      if (!tx.referrerUserId) continue;
      const row = map.get(tx.referrerUserId);
      if (!row) continue;
      row.pendingOrders++;
      row.pendingCommission += tx.referralCommissionAmount;
    }

    const rankedAll = Array.from(map.values()).map((row) => {
      const totalAllTimeCredited = allTimeCreditedByUser.get(row.userId) ?? 0;
      const used = row.withdrawnCash + row.redeemedValue + row.pendingCashPayout;
      return {
        ...row,
        availableBalance: Math.max(0, totalAllTimeCredited - used),
      };
    });

    rankedAll.sort((a, b) => {
      if (b.grossRevenueBrought !== a.grossRevenueBrought) {
        return b.grossRevenueBrought - a.grossRevenueBrought;
      }
      if (b.paidOrders !== a.paidOrders) return b.paidOrders - a.paidOrders;
      if (b.pendingOrders !== a.pendingOrders) return b.pendingOrders - a.pendingOrders;
      return b.joinedAt.localeCompare(a.joinedAt);
    });

    const activePerformers = rankedAll.filter(
      (r) => r.paidOrders > 0 || r.pendingOrders > 0
    );
    const maxAffRevenue = Math.max(
      ...activePerformers.map((r) => r.grossRevenueBrought),
      1
    );

    const maxDailyAff = Math.max(
      ...dailySeries.map((d) => d.affiliateRevenue),
      1
    );

    const unwithdrawnPool = Math.max(
      0,
      referralStats.totalCreditedCommissions -
        referralStats.totalPaidCashPayout -
        referralStats.totalRedeemValue -
        referralStats.totalPendingCashPayout
    );

    return {
      totalGrossInRange,
      affGross,
      organicGross,
      affPaidCount: affPaidInRange.length,
      organicPaidCount: organicPaidInRange.length,
      affPendingCount: affPendingInRange.length,
      affPendingPotentialGross,
      affPendingCommission,
      affCommission,
      affNetForOwner,
      affSharePct,
      organicSharePct,
      commissionRatioPct,
      ownerKeepPct,
      rankedAll,
      activePerformers,
      activeSellersCount: activePerformers.filter((r) => r.paidOrders > 0).length,
      maxAffRevenue,
      maxDailyAff,
      unwithdrawnPool,
    };
  }, [
    paidInRange,
    createdInRange,
    allTimeCashflowTxs,
    registeredAffiliators,
    referralStats,
    dailySeries,
  ]);

  const displayedRows = useMemo(() => {
    const base =
      boardTab === "active" && computed.activePerformers.length > 0
        ? computed.activePerformers
        : computed.rankedAll;
    const q = query.trim().toLowerCase();
    if (!q) return base.slice(0, 30);
    return base
      .filter(
        (r) =>
          r.fullName.toLowerCase().includes(q) ||
          r.email.toLowerCase().includes(q) ||
          r.code.toLowerCase().includes(q)
      )
      .slice(0, 30);
  }, [boardTab, computed.activePerformers, computed.rankedAll, query]);

  const lifetimeOwnerKeep =
    siteConfig.plans.lifetime.price - siteConfig.referral.lifetime.commission;
  const lifetimeOwnerPct = Math.round(
    (lifetimeOwnerKeep / siteConfig.plans.lifetime.price) * 100
  );
  const yearlyOwnerKeep =
    siteConfig.plans.yearly.price - siteConfig.referral.yearly.commission;
  const yearlyOwnerPct = Math.round(
    (yearlyOwnerKeep / siteConfig.plans.yearly.price) * 100
  );

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-white/[0.08] dark:bg-[#131822]">
      {/* Section Header */}
      <div className="flex flex-col justify-between gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center dark:border-white/[0.08]">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400">
            <Award className="h-5 w-5" />
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Analitik Pemasukan dari Affiliator ({rangeLabel})
              </h2>
              <span className="rounded-full bg-amber-50 px-2.5 py-0.5 font-mono text-[10px] font-bold text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
                {computed.affSharePct}% Kontribusi Omzet
              </span>
            </div>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Pantau total omzet yang dibawa affiliator, beban komisi, pemasukan bersih ke kasmu,
              dan peringkat affiliator teraktif.
            </p>
          </div>
        </div>

        <Link
          href="/admin/referrals"
          className="inline-flex items-center gap-1.5 self-start rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-[#1D4ED8] hover:text-[#1D4ED8] dark:border-white/[0.1] dark:bg-white/[0.04] dark:text-slate-200 dark:hover:text-[#60A5FA] sm:self-auto"
        >
          <Gift className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
          Kelola Pencairan Komisi
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Visual Proportional Comparison Bar: Affiliator vs Organik */}
      <div className="mt-4 rounded-xl border border-slate-200/80 bg-slate-50/80 p-3.5 dark:border-white/[0.07] dark:bg-[#0D121B]">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
            <span className="font-bold text-slate-900 dark:text-white">
              Pemasukan Affiliator: {formatRupiah(computed.affGross)}
            </span>
            <span className="font-mono text-[11px] text-amber-700 dark:text-amber-400">
              ({computed.affSharePct}% · {computed.affPaidCount} trx)
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="font-mono text-[11px] text-[#1D4ED8] dark:text-[#60A5FA]">
              ({computed.organicSharePct}% · {computed.organicPaidCount} trx)
            </span>
            <span className="font-bold text-slate-900 dark:text-white">
              Organik: {formatRupiah(computed.organicGross)}
            </span>
            <span className="h-2.5 w-2.5 rounded-full bg-[#1D4ED8]" />
          </div>
        </div>

        <div className="mt-2.5 flex h-3.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/[0.08]">
          {computed.totalGrossInRange > 0 ? (
            <>
              {computed.affGross > 0 && (
                <div
                  className="h-full bg-amber-500 transition-all duration-500"
                  style={{ width: `${Math.max(4, computed.affSharePct)}%` }}
                  title={`Affiliator: ${formatRupiah(computed.affGross)}`}
                />
              )}
              {computed.organicGross > 0 && (
                <div
                  className="h-full bg-[#1D4ED8] transition-all duration-500"
                  style={{ width: `${Math.max(4, computed.organicSharePct)}%` }}
                  title={`Organik: ${formatRupiah(computed.organicGross)}`}
                />
              )}
            </>
          ) : null}
        </div>
      </div>

      {/* 4 Visual Affiliator KPI Strip */}
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-amber-200/80 bg-amber-50/40 p-3.5 dark:border-amber-500/20 dark:bg-amber-500/[0.06]">
          <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-amber-800 dark:text-amber-300">
            <span>Omzet dari Affiliator</span>
            <Sparkles className="h-3.5 w-3.5" />
          </div>
          <div className="mt-2 font-mono text-xl font-extrabold text-slate-900 dark:text-white">
            {formatRupiah(computed.affGross)}
          </div>
          <div className="mt-1 text-[11px] text-slate-600 dark:text-slate-400">
            <b>{computed.affPaidCount}</b> lunas ·{" "}
            <b>{computed.affPendingCount}</b> pending (
            {formatCompactRupiah(computed.affPendingPotentialGross)})
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-white/[0.08] dark:bg-[#0D121B]">
          <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
            <span>Komisi Hak Affiliator</span>
            <Coins className="h-3.5 w-3.5 text-rose-500" />
          </div>
          <div className="mt-2 font-mono text-xl font-extrabold text-rose-700 dark:text-rose-400">
            -{formatRupiah(computed.affCommission)}
          </div>
          <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            Rasio {computed.commissionRatioPct}% · Pending{" "}
            {formatCompactRupiah(computed.affPendingCommission)}
          </div>
        </div>

        <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/40 p-3.5 dark:border-emerald-500/20 dark:bg-emerald-500/[0.06]">
          <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
            <span>Net Masuk Kas Owner</span>
            <TrendingUp className="h-3.5 w-3.5" />
          </div>
          <div className="mt-2 font-mono text-xl font-extrabold text-emerald-700 dark:text-emerald-400">
            +{formatRupiah(computed.affNetForOwner)}
          </div>
          <div className="mt-1 text-[11px] text-slate-600 dark:text-slate-400">
            {computed.affGross > 0
              ? `Kamu pegang ${computed.ownerKeepPct}% bersih dari jalur affiliator`
              : "Omzet Affiliator dikurangi komisi"}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-white/[0.08] dark:bg-[#0D121B]">
          <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
            <span>Jaringan Affiliator</span>
            <Users className="h-3.5 w-3.5 text-[#1D4ED8] dark:text-[#60A5FA]" />
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="font-mono text-xl font-extrabold text-slate-900 dark:text-white">
              {referralStats.totalRegisteredAffiliators}
            </span>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              punya kode aktif
            </span>
          </div>
          <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            <b>{computed.activeSellersCount}</b> sudah closing di periode ini
          </div>
        </div>
      </div>

      {/* 2-Column Visual Deep Dive: Margin & Daily Mini-Bars (5 cols) + Ranked Leaderboard (7 cols) */}
      <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left 5 cols: Daily Affiliate Mini Bar + Profit Split Visual + Payout Health */}
        <div className="space-y-4 lg:col-span-5">
          {/* Mini Daily Affiliate Bar Chart */}
          <div className="rounded-2xl border border-slate-200/90 bg-slate-50/80 p-4 dark:border-white/[0.08] dark:bg-[#0D121B]">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xs font-bold text-slate-900 dark:text-white">
                  Tren Harian Omzet Affiliator
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {hoveredDay
                    ? (() => {
                        const pt = dailySeries.find((d) => d.date === hoveredDay);
                        return pt
                          ? `${pt.label}: ${formatRupiah(pt.affiliateRevenue)} (${pt.affiliatePaidCount} trx)`
                          : "";
                      })()
                    : "Arahkan ke batang untuk rincian harian"}
                </p>
              </div>
              <span className="font-mono text-xs font-bold text-amber-700 dark:text-amber-400">
                {formatCompactRupiah(computed.affGross)}
              </span>
            </div>

            <div className="mt-3 flex h-24 items-end gap-1 rounded-xl border border-slate-200/70 bg-white p-2.5 dark:border-white/[0.06] dark:bg-[#131822]">
              {dailySeries.map((pt) => {
                const hPct =
                  pt.affiliateRevenue > 0
                    ? Math.max(12, Math.round((pt.affiliateRevenue / computed.maxDailyAff) * 100))
                    : 4;
                const isHov = hoveredDay === pt.date;
                return (
                  <div
                    key={pt.date}
                    onMouseEnter={() => setHoveredDay(pt.date)}
                    onMouseLeave={() => setHoveredDay(null)}
                    className="flex h-full flex-1 cursor-pointer items-end"
                    title={`${pt.label}: ${formatRupiah(pt.affiliateRevenue)}`}
                  >
                    <div
                      className={`w-full rounded-t transition-all ${
                        pt.affiliateRevenue > 0
                          ? isHov
                            ? "bg-amber-600"
                            : "bg-amber-500"
                          : isHov
                            ? "bg-slate-300 dark:bg-white/20"
                            : "bg-slate-100 dark:bg-white/[0.05]"
                      }`}
                      style={{ height: `${hPct}%` }}
                    />
                  </div>
                );
              })}
            </div>
          </div>

          {/* Bagi Hasil Per Paket Visual Reference */}
          <div className="rounded-2xl border border-slate-200/90 bg-slate-50/80 p-4 dark:border-white/[0.08] dark:bg-[#0D121B]">
            <h3 className="text-xs font-bold text-slate-900 dark:text-white">
              Skema Bagi Hasil per Penjualan Affiliator
            </h3>
            <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
              Rasio pemasukan bersih kamu vs hak komisi affiliator
            </p>

            <div className="mt-3 space-y-3 text-[11px]">
              {/* Lifetime Split */}
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    Selamanya ({formatRupiah(siteConfig.plans.lifetime.price)})
                  </span>
                  <span className="font-mono text-slate-600 dark:text-slate-300">
                    Kas <b className="text-emerald-700 dark:text-emerald-400">{formatCompactRupiah(lifetimeOwnerKeep)}</b> · Aff{" "}
                    <b className="text-amber-700 dark:text-amber-400">{formatCompactRupiah(siteConfig.referral.lifetime.commission)}</b>
                  </span>
                </div>
                <div className="mt-1 flex h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/[0.08]">
                  <div
                    className="h-full bg-emerald-500"
                    style={{ width: `${lifetimeOwnerPct}%` }}
                  />
                  <div
                    className="h-full bg-amber-500"
                    style={{ width: `${100 - lifetimeOwnerPct}%` }}
                  />
                </div>
              </div>

              {/* Yearly Split */}
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    1 Tahun ({formatRupiah(siteConfig.plans.yearly.price)})
                  </span>
                  <span className="font-mono text-slate-600 dark:text-slate-300">
                    Kas <b className="text-emerald-700 dark:text-emerald-400">{formatCompactRupiah(yearlyOwnerKeep)}</b> · Aff{" "}
                    <b className="text-amber-700 dark:text-amber-400">{formatCompactRupiah(siteConfig.referral.yearly.commission)}</b>
                  </span>
                </div>
                <div className="mt-1 flex h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/[0.08]">
                  <div
                    className="h-full bg-emerald-500"
                    style={{ width: `${yearlyOwnerPct}%` }}
                  />
                  <div
                    className="h-full bg-amber-500"
                    style={{ width: `${100 - yearlyOwnerPct}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Payout Status Strip */}
            <div className="mt-4 space-y-1.5 border-t border-slate-200 pt-3 text-[11px] dark:border-white/[0.08]">
              <div className="flex items-center justify-between">
                <span className="text-slate-600 dark:text-slate-400">
                  Total Komisi Cair Tunai (All-Time)
                </span>
                <span className="font-mono font-bold text-slate-900 dark:text-white">
                  {formatRupiah(referralStats.totalPaidCashPayout)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-600 dark:text-slate-400">
                  Ditukar Jadi Paket Premium
                </span>
                <span className="font-mono font-semibold text-[#1D4ED8] dark:text-[#60A5FA]">
                  {referralStats.totalRedeemCount}x ({formatRupiah(referralStats.totalRedeemValue)})
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-600 dark:text-slate-400">
                  Saldo Mengendap di Dompet Affiliator
                </span>
                <span className="font-mono font-semibold text-amber-700 dark:text-amber-400">
                  {formatRupiah(computed.unwithdrawnPool)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right 7 cols: Ranked Affiliator Leaderboard & Registered Directory */}
        <div className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-white/[0.08] dark:bg-[#0D121B] lg:col-span-7">
          <div className="flex flex-col justify-between gap-2.5 border-b border-slate-100 px-4 py-3 sm:flex-row sm:items-center dark:border-white/[0.08]">
            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100/80 p-0.5 text-[11px] dark:border-white/[0.08] dark:bg-[#131822]">
              <button
                type="button"
                onClick={() => setBoardTab("active")}
                className={`rounded-md px-2.5 py-1 font-semibold transition-colors ${
                  boardTab === "active"
                    ? "bg-white text-slate-900 shadow-xs dark:bg-[#1E293B] dark:text-white"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                }`}
              >
                Top Penjualan ({computed.activePerformers.length})
              </button>
              <button
                type="button"
                onClick={() => setBoardTab("directory")}
                className={`rounded-md px-2.5 py-1 font-semibold transition-colors ${
                  boardTab === "directory"
                    ? "bg-white text-slate-900 shadow-xs dark:bg-[#1E293B] dark:text-white"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                }`}
              >
                Semua Affiliator ({computed.rankedAll.length})
              </button>
            </div>

            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari nama / kode ref..."
                className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pr-3 pl-8 text-xs text-slate-900 outline-none focus:border-[#1D4ED8] focus:bg-white sm:w-48 dark:border-white/[0.1] dark:bg-[#131822] dark:text-white"
              />
            </div>
          </div>

          {boardTab === "active" && computed.activePerformers.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center px-6 py-10 text-center">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400">
                <CheckCircle2 className="h-5 w-5" />
              </div>
              <p className="mt-3 text-sm font-bold text-slate-900 dark:text-white">
                {referralStats.totalRegisteredAffiliators} Affiliator Sudah Punya Kode Aktif
              </p>
              <p className="mt-1 max-w-md text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                Belum ada transaksi dari link affiliator pada rentang <b>{rangeLabel}</b>. Begitu
                ada pembeli yang checkout lewat link{" "}
                <span className="font-mono text-slate-700 dark:text-slate-200">
                  ?ref=KODE
                </span>
                , pemasukan kotor, komisi, dan net untuk kasmu langsung muncul otomatis di sini.
              </p>
              <button
                type="button"
                onClick={() => setBoardTab("directory")}
                className="mt-3 rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-1.5 text-xs font-semibold text-[#1D4ED8] hover:bg-blue-100 dark:border-blue-500/30 dark:bg-blue-500/15 dark:text-[#60A5FA]"
              >
                Lihat Daftar {referralStats.totalRegisteredAffiliators} Affiliator Terdaftar →
              </button>
            </div>
          ) : (
            <div className="max-h-[390px] divide-y divide-slate-100 overflow-y-auto dark:divide-white/[0.06]">
              {displayedRows.map((row, idx) => {
                const barPct =
                  row.grossRevenueBrought > 0
                    ? Math.max(8, Math.round((row.grossRevenueBrought / computed.maxAffRevenue) * 100))
                    : 0;
                return (
                  <div
                    key={row.userId}
                    className="space-y-2 px-4 py-3 transition-colors hover:bg-slate-50 dark:hover:bg-white/[0.02]"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full font-mono text-[11px] font-extrabold ${
                            idx === 0 && row.grossRevenueBrought > 0
                              ? "bg-[#FEF08A] text-slate-900"
                              : "bg-slate-100 text-slate-600 dark:bg-white/[0.08] dark:text-slate-300"
                          }`}
                        >
                          {row.grossRevenueBrought > 0
                            ? `#${idx + 1}`
                            : getInitials(row.fullName, row.email)}
                        </span>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="truncate text-xs font-bold text-slate-900 dark:text-white">
                              {row.fullName}
                            </span>
                            <span className="rounded-md border border-amber-200 bg-amber-50 px-1.5 py-0.5 font-mono text-[10px] font-bold text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300">
                              {row.code}
                            </span>
                          </div>
                          <div className="truncate text-[10px] text-slate-500 dark:text-slate-400">
                            {row.email}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 text-right">
                        <div>
                          <div className="font-mono text-xs font-extrabold text-slate-900 dark:text-white">
                            {formatRupiah(row.grossRevenueBrought)}
                          </div>
                          <div className="font-mono text-[10px] text-slate-500 dark:text-slate-400">
                            {row.paidOrders} lunas
                            {row.pendingOrders > 0 ? ` · ${row.pendingOrders} pending` : ""}
                          </div>
                        </div>

                        {(row.paidOrders > 0 || row.pendingOrders > 0) && (
                          <button
                            type="button"
                            onClick={() => onFilterLedgerByAffiliator(row.code)}
                            title="Lihat transaksi affiliator ini di tabel"
                            className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:border-[#1D4ED8] hover:text-[#1D4ED8] dark:border-white/[0.1] dark:text-slate-400 dark:hover:text-[#60A5FA]"
                          >
                            <Filter className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    {row.grossRevenueBrought > 0 && (
                      <div className="space-y-1">
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-white/[0.06]">
                          <div
                            className="h-full rounded-full bg-amber-500 transition-all duration-500"
                            style={{ width: `${barPct}%` }}
                          />
                        </div>
                        <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px]">
                          <span className="text-rose-600 dark:text-rose-400">
                            Komisi: -{formatRupiah(row.creditedCommission)}
                          </span>
                          <span className="font-bold text-emerald-700 dark:text-emerald-400">
                            Net Masuk Kas: +{formatRupiah(row.netForOwner)}
                          </span>
                          <span className="text-slate-500 dark:text-slate-400">
                            Saldo Dompet: {formatCompactRupiah(row.availableBalance)}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
