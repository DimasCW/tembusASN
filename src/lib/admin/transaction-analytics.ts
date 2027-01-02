import {
  isExcludedFromCashflow,
  listAllAdminTransactions,
  type AdminTransactionItem,
} from "@/lib/admin/admin-metrics";
import {
  listAdminExpenses,
  type AdminExpenseItem,
} from "@/lib/admin/expenses-store";
import {
  createServiceRoleClient,
  isSupabaseServerConfigured,
} from "@/lib/supabase/server";

export type PaymentChannel = "qris_auto" | "manual_bank" | "mayar";
export type AnalyticsRangeKey = "7d" | "14d" | "30d" | "90d" | "all";

export interface EnrichedAdminTransaction extends AdminTransactionItem {
  channel: PaymentChannel;
  autoConfirmed: boolean;
  uniqueCode: number | null;
  settlementSeconds: number | null;
  hasReferral: boolean;
  referralCommissionAmount: number;
  referralCommissionStatus: "pending" | "credited" | "cancelled" | null;
}

export interface DailySignupPoint {
  date: string; // YYYY-MM-DD (WIB)
  newRealUsers: number;
}

export interface AdminTransactionAnalyticsPayload {
  generatedAt: string;
  transactions: EnrichedAdminTransaction[];
  userStats: {
    totalRealUsers: number;
    freeUsers: number;
    yearlyUsers: number;
    lifetimeUsers: number;
    excludedAccountsCount: number;
  };
  referralStats: {
    totalCreditedCommissions: number;
    totalPendingCommissions: number;
    totalPaidCashPayout: number;
    totalPendingCashPayout: number;
    totalRedeemCount: number;
    totalRedeemValue: number;
    convertedReferralOrders: number;
  };
  visitorsByRange: Record<AnalyticsRangeKey, number>;
  signupsByRange: Record<AnalyticsRangeKey, number>;
  dailySignups: DailySignupPoint[];
  expenses: AdminExpenseItem[];
}

const WIB_MS = 7 * 60 * 60 * 1000;

function toWibDateKey(iso: string): string {
  const ms = new Date(iso).getTime();
  if (!Number.isFinite(ms)) return "1970-01-01";
  const d = new Date(ms + WIB_MS);
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function hasServiceRole(): boolean {
  return Boolean(
    isSupabaseServerConfigured() &&
      process.env.SUPABASE_SERVICE_ROLE_KEY &&
      !process.env.SUPABASE_SERVICE_ROLE_KEY.includes("your-supabase")
  );
}

function detectChannel(tx: AdminTransactionItem): {
  channel: PaymentChannel;
  autoConfirmed: boolean;
  uniqueCode: number | null;
} {
  if (tx.provider === "mayar") {
    return {
      channel: "mayar",
      autoConfirmed: tx.status === "paid",
      uniqueCode: null,
    };
  }
  const isQris = Boolean(
    tx.qrString?.startsWith("000201") ||
      tx.providerRef?.startsWith("QRIS-AUTO") ||
      tx.providerRef?.startsWith("GOPAY")
  );
  if (isQris) {
    const mod = tx.amount % 1000;
    return {
      channel: "qris_auto",
      autoConfirmed: Boolean(tx.providerRef?.startsWith("GOPAY")),
      uniqueCode: mod > 0 ? mod : null,
    };
  }
  return {
    channel: "manual_bank",
    autoConfirmed: false,
    uniqueCode: null,
  };
}

export async function getAdminTransactionAnalytics(): Promise<AdminTransactionAnalyticsPayload> {
  const now = new Date();
  const nowIso = now.toISOString();
  const todayWibKey = toWibDateKey(nowIso);

  const rangeStartKey = (days: number): string => {
    const d = new Date(now.getTime() - (days - 1) * 24 * 60 * 60 * 1000);
    return toWibDateKey(d.toISOString());
  };

  const start7d = rangeStartKey(7);
  const start14d = rangeStartKey(14);
  const start30d = rangeStartKey(30);
  const start90d = rangeStartKey(90);

  const [transactions, expenses] = await Promise.all([
    listAllAdminTransactions(),
    listAdminExpenses(),
  ]);

  // Default containers
  let totalRealUsers = 0;
  let freeUsers = 0;
  let yearlyUsers = 0;
  let lifetimeUsers = 0;
  let excludedAccountsCount = 0;

  const dailySignupMap = new Map<string, number>();
  const signupsByRange: Record<AnalyticsRangeKey, number> = {
    "7d": 0,
    "14d": 0,
    "30d": 0,
    "90d": 0,
    all: 0,
  };

  const visitorSets: Record<AnalyticsRangeKey, Set<string>> = {
    "7d": new Set(),
    "14d": new Set(),
    "30d": new Set(),
    "90d": new Set(),
    all: new Set(),
  };

  const commissionByOrder = new Map<
    string,
    { amount: number; status: "pending" | "credited" | "cancelled" }
  >();

  let totalPaidCashPayout = 0;
  let totalPendingCashPayout = 0;
  let totalRedeemCount = 0;
  let totalRedeemValue = 0;

  if (hasServiceRole()) {
    const supabase = createServiceRoleClient();

    const fetchProfiles = async () => {
      const rows: Array<{
        id: string;
        email: string;
        full_name: string | null;
        role: string;
        plan_type: string;
        created_at: string;
      }> = [];
      for (let offset = 0; offset < 10_000; offset += 1000) {
        const { data, error } = await supabase
          .from("profiles")
          .select("id, email, full_name, role, plan_type, created_at")
          .order("created_at", { ascending: false })
          .range(offset, offset + 999);
        if (error || !data || data.length === 0) break;
        rows.push(
          ...(data as Array<{
            id: string;
            email: string;
            full_name: string | null;
            role: string;
            plan_type: string;
            created_at: string;
          }>)
        );
        if (data.length < 1000) break;
      }
      return rows;
    };

    const fetchCommissions = async () => {
      try {
        const rows: Array<{
          merchant_order_id: string;
          commission_amount: number;
          status: string;
        }> = [];
        for (let offset = 0; offset < 5000; offset += 1000) {
          const { data, error } = await supabase
            .from("referral_commissions")
            .select("merchant_order_id, commission_amount, status")
            .range(offset, offset + 999);
          if (error || !data || data.length === 0) break;
          rows.push(
            ...(data as Array<{
              merchant_order_id: string;
              commission_amount: number;
              status: string;
            }>)
          );
          if (data.length < 1000) break;
        }
        return rows;
      } catch {
        return [];
      }
    };

    const fetchWithdrawals = async () => {
      try {
        const { data, error } = await supabase
          .from("referral_withdrawals")
          .select("amount, payout_type, status")
          .limit(1000);
        if (error || !data) return [];
        return data as Array<{
          amount: number;
          payout_type: string;
          status: string;
        }>;
      } catch {
        return [];
      }
    };

    const fetchVisitors = async () => {
      try {
        const cutoffIso = `${start90d}T00:00:00+07:00`;
        const rows: Array<{ visitor_id: string; created_at: string }> = [];
        for (let offset = 0; offset < 25_000; offset += 1000) {
          const { data, error } = await supabase
            .from("page_visits")
            .select("visitor_id, created_at")
            .gte("created_at", cutoffIso)
            .order("created_at", { ascending: false })
            .range(offset, offset + 999);
          if (error || !data || data.length === 0) break;
          rows.push(
            ...(data as Array<{ visitor_id: string; created_at: string }>)
          );
          if (data.length < 1000) break;
        }
        return rows;
      } catch {
        return [];
      }
    };

    const [profiles, commissions, withdrawals, visits] = await Promise.all([
      fetchProfiles(),
      fetchCommissions(),
      fetchWithdrawals(),
      fetchVisitors(),
    ]);

    for (const p of profiles) {
      const excluded = isExcludedFromCashflow({
        userRole: p.role,
        userEmail: p.email,
        userFullName: p.full_name,
      });
      if (excluded) {
        excludedAccountsCount++;
        continue;
      }
      totalRealUsers++;
      if (p.plan_type === "lifetime") lifetimeUsers++;
      else if (p.plan_type === "yearly") yearlyUsers++;
      else freeUsers++;

      const dk = toWibDateKey(p.created_at);
      dailySignupMap.set(dk, (dailySignupMap.get(dk) ?? 0) + 1);
      signupsByRange.all++;
      if (dk >= start90d && dk <= todayWibKey) signupsByRange["90d"]++;
      if (dk >= start30d && dk <= todayWibKey) signupsByRange["30d"]++;
      if (dk >= start14d && dk <= todayWibKey) signupsByRange["14d"]++;
      if (dk >= start7d && dk <= todayWibKey) signupsByRange["7d"]++;
    }

    for (const c of commissions) {
      const st =
        c.status === "credited" || c.status === "cancelled"
          ? c.status
          : "pending";
      commissionByOrder.set(String(c.merchant_order_id), {
        amount: Number(c.commission_amount ?? 0),
        status: st,
      });
    }

    for (const w of withdrawals) {
      const amt = Number(w.amount ?? 0);
      if (w.payout_type === "cash") {
        if (w.status === "paid") totalPaidCashPayout += amt;
        else if (w.status === "pending") totalPendingCashPayout += amt;
      } else if (w.status === "paid") {
        totalRedeemCount++;
        totalRedeemValue += amt;
      }
    }

    for (const v of visits) {
      const vid = String(v.visitor_id ?? "");
      if (!vid) continue;
      const dk = toWibDateKey(v.created_at);
      visitorSets.all.add(vid);
      if (dk >= start90d) visitorSets["90d"].add(vid);
      if (dk >= start30d) visitorSets["30d"].add(vid);
      if (dk >= start14d) visitorSets["14d"].add(vid);
      if (dk >= start7d) visitorSets["7d"].add(vid);
    }
  }

  let totalCreditedCommissions = 0;
  let totalPendingCommissions = 0;
  let convertedReferralOrders = 0;

  const enrichedTransactions: EnrichedAdminTransaction[] = transactions.map((tx) => {
    const { channel, autoConfirmed, uniqueCode } = detectChannel(tx);
    const comm = commissionByOrder.get(tx.merchantOrderId);

    let settlementSeconds: number | null = null;
    if (tx.status === "paid" && tx.paidAt) {
      const diff = Math.round(
        (new Date(tx.paidAt).getTime() - new Date(tx.createdAt).getTime()) / 1000
      );
      if (Number.isFinite(diff) && diff >= 0) {
        settlementSeconds = diff;
      }
    }

    if (comm && !tx.excludedFromCashflow) {
      if (comm.status === "credited") {
        totalCreditedCommissions += comm.amount;
        convertedReferralOrders++;
      } else if (comm.status === "pending" && tx.status === "pending") {
        totalPendingCommissions += comm.amount;
      }
    }

    return {
      ...tx,
      channel,
      autoConfirmed,
      uniqueCode,
      settlementSeconds,
      hasReferral: Boolean(comm),
      referralCommissionAmount: comm?.amount ?? 0,
      referralCommissionStatus: comm?.status ?? null,
    };
  });

  const dailySignups: DailySignupPoint[] = Array.from(dailySignupMap.entries())
    .map(([date, newRealUsers]) => ({ date, newRealUsers }))
    .sort((a, b) => a.date.localeCompare(b.date));

  return {
    generatedAt: nowIso,
    transactions: enrichedTransactions,
    userStats: {
      totalRealUsers,
      freeUsers,
      yearlyUsers,
      lifetimeUsers,
      excludedAccountsCount,
    },
    referralStats: {
      totalCreditedCommissions,
      totalPendingCommissions,
      totalPaidCashPayout,
      totalPendingCashPayout,
      totalRedeemCount,
      totalRedeemValue,
      convertedReferralOrders,
    },
    visitorsByRange: {
      "7d": visitorSets["7d"].size,
      "14d": visitorSets["14d"].size,
      "30d": visitorSets["30d"].size,
      "90d": visitorSets["90d"].size,
      all: visitorSets.all.size,
    },
    signupsByRange,
    dailySignups,
    expenses,
  };
}
