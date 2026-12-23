import { readFile } from "node:fs/promises";
import path from "node:path";
import type { StoredAttempt } from "@/lib/exam/attempt-store";
import type { StoredTransaction } from "@/lib/payment/transaction-store";
import { listAllManagedPackages } from "@/lib/admin/package-store";
import { getAdminAnalyticsSummary } from "@/lib/analytics/tracking-store";
import {
  createServiceRoleClient,
  isSupabaseServerConfigured,
} from "@/lib/supabase/server";

export interface AdminOverviewStats {
  totalPackages: number;
  publishedPackages: number;
  totalQuestions: number;
  totalAttempts: number;
  paidTransactionsCount: number;
  pendingTransactionsCount: number;
  totalRevenue: number;
  editions: number[];
  todayPageviews: number;
  todayUniqueVisitors: number;
  uniqueLoggedInUsers: number;
  todayLoginEvents: number;
}

function hasServiceRole(): boolean {
  return Boolean(
    isSupabaseServerConfigured() &&
      process.env.SUPABASE_SERVICE_ROLE_KEY &&
      !process.env.SUPABASE_SERVICE_ROLE_KEY.includes("your-supabase")
  );
}

export async function listAllAdminTransactions(): Promise<StoredTransaction[]> {
  if (hasServiceRole()) {
    const supabase = createServiceRoleClient();
    const { data } = await supabase
      .from("transactions")
      .select("*, profiles(email)")
      .order("created_at", { ascending: false })
      .limit(100);

    if (data) {
      return data.map((row) => {
        const profileRel = Array.isArray(row.profiles)
          ? row.profiles[0]
          : row.profiles;
        return {
          id: row.id,
          userId: row.user_id,
          userEmail: profileRel?.email ?? row.user_id,
          merchantOrderId: row.merchant_order_id,
          provider: row.provider,
          providerRef: row.provider_ref,
          planPurchased: row.plan_purchased,
          amount: row.amount,
          status: row.status,
          paymentUrl: row.payment_url ?? `/checkout/${row.merchant_order_id}`,
          qrString: row.qr_string,
          expiresAt: new Date(
            new Date(row.created_at).getTime() + 60 * 60 * 1000
          ).toISOString(),
          paidAt: row.paid_at,
          createdAt: row.created_at,
        };
      });
    }
  }

  try {
    const raw = await readFile(
      path.join(process.cwd(), ".local-data", "transactions.json"),
      "utf8"
    );
    const parsed = JSON.parse(raw) as StoredTransaction[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function getAdminOverviewStats(): Promise<AdminOverviewStats> {
  const [packages, transactions, analytics] = await Promise.all([
    listAllManagedPackages(),
    listAllAdminTransactions(),
    getAdminAnalyticsSummary(7),
  ]);

  let totalAttempts = 0;
  if (hasServiceRole()) {
    const supabase = createServiceRoleClient();
    const { count } = await supabase
      .from("exam_attempts")
      .select("id", { count: "exact", head: true })
      .eq("status", "submitted");
    totalAttempts = count ?? 0;
  } else {
    try {
      const raw = await readFile(
        path.join(process.cwd(), ".local-data", "attempts.json"),
        "utf8"
      );
      const parsed = JSON.parse(raw) as StoredAttempt[];
      totalAttempts = Array.isArray(parsed)
        ? parsed.filter((a) => a.status === "submitted").length
        : 0;
    } catch {
      totalAttempts = 0;
    }
  }

  const paidTxs = transactions.filter((t) => t.status === "paid");
  const pendingTxs = transactions.filter((t) => t.status === "pending");

  return {
    totalPackages: packages.length,
    publishedPackages: packages.filter((p) => p.is_published).length,
    totalQuestions: packages.reduce((sum, p) => sum + p.questions.length, 0),
    totalAttempts,
    paidTransactionsCount: paidTxs.length,
    pendingTransactionsCount: pendingTxs.length,
    totalRevenue: paidTxs.reduce((sum, t) => sum + t.amount, 0),
    editions: Array.from(new Set(packages.map((p) => p.edition_year))).sort(
      (a, b) => b - a
    ),
    todayPageviews: analytics.todayPageviews,
    todayUniqueVisitors: analytics.todayUniqueVisitors,
    uniqueLoggedInUsers: analytics.uniqueLoggedInUsers,
    todayLoginEvents: analytics.todayLoginEvents,
  };
}
