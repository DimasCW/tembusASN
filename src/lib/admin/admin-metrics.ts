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

export interface AdminTransactionItem extends StoredTransaction {
  userRole: "user" | "admin";
  userFullName: string | null;
  excludedFromCashflow: boolean;
}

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

/**
 * Akun internal/admin/tes yang dikecualikan dari perhitungan omzet/cashflow.
 * Selain daftar ini, seluruh akun dengan role = 'admin' juga otomatis dikecualikan.
 */
const DEFAULT_CASHFLOW_EXCLUDED_EMAILS = new Set([
  "cdimas292@gmail.com",
  "dimasgusion@gmail.com",
  "dianameliam0204@gmail.com",
  "jasminesdwiyanti@gmail.com",
]);

const CASHFLOW_EXCLUDED_EMAIL_RE = /^cdimas/i;
const CASHFLOW_EXCLUDED_NAME_RE =
  /\b(dimas\s+chandrawinata|dian\s+(melati|ameliam?)|jasmine(\s+suci)?)\b/i;

function getExcludedCashflowEmails(): Set<string> {
  const set = new Set(DEFAULT_CASHFLOW_EXCLUDED_EMAILS);
  const fromEnv = (process.env.CASHFLOW_EXCLUDED_EMAILS ?? "").trim();
  if (fromEnv) {
    for (const part of fromEnv.split(",")) {
      const clean = part.trim().toLowerCase();
      if (clean) set.add(clean);
    }
  }
  return set;
}

export function isExcludedFromCashflow(input: {
  userRole?: string | null;
  userEmail?: string | null;
  userFullName?: string | null;
}): boolean {
  if (input.userRole === "admin") return true;
  const email = (input.userEmail ?? "").trim().toLowerCase();
  if (
    email &&
    (getExcludedCashflowEmails().has(email) ||
      CASHFLOW_EXCLUDED_EMAIL_RE.test(email))
  ) {
    return true;
  }
  const fullName = (input.userFullName ?? "").trim();
  if (fullName && CASHFLOW_EXCLUDED_NAME_RE.test(fullName)) return true;
  return false;
}

function hasServiceRole(): boolean {
  return Boolean(
    isSupabaseServerConfigured() &&
      process.env.SUPABASE_SERVICE_ROLE_KEY &&
      !process.env.SUPABASE_SERVICE_ROLE_KEY.includes("your-supabase")
  );
}

export async function listAllAdminTransactions(): Promise<AdminTransactionItem[]> {
  if (hasServiceRole()) {
    const supabase = createServiceRoleClient();
    const allRows: Array<Record<string, unknown>> = [];

    // Paginasi per 1.000 baris agar transaksi > 1.000 tetap terbaca 100% akurat
    for (let offset = 0; offset < 5000; offset += 1000) {
      const { data, error } = await supabase
        .from("transactions")
        .select("*, profiles(email, full_name, role)")
        .order("created_at", { ascending: false })
        .range(offset, offset + 999);

      if (error || !data || data.length === 0) break;
      allRows.push(...(data as Array<Record<string, unknown>>));
      if (data.length < 1000) break;
    }

    if (allRows.length > 0) {
      return allRows.map((row) => {
        const rawProfiles = row.profiles as
          | { email?: string; full_name?: string | null; role?: string }
          | Array<{ email?: string; full_name?: string | null; role?: string }>
          | null
          | undefined;
        const profileRel = Array.isArray(rawProfiles) ? rawProfiles[0] : rawProfiles;
        const userId = String(row.user_id ?? "");
        const userEmail = profileRel?.email ?? userId;
        const userFullName =
          typeof profileRel?.full_name === "string" ? profileRel.full_name : null;
        const userRole: "user" | "admin" =
          profileRel?.role === "admin" ? "admin" : "user";
        const createdAt = String(row.created_at ?? new Date().toISOString());

        return {
          id: String(row.id),
          userId,
          userEmail,
          userFullName,
          userRole,
          excludedFromCashflow: isExcludedFromCashflow({
            userRole,
            userEmail,
            userFullName,
          }),
          merchantOrderId: String(row.merchant_order_id),
          provider: (row.provider === "mayar" ? "mayar" : "mock") as "mock" | "mayar",
          providerRef: (row.provider_ref as string | null) ?? null,
          planPurchased: (row.plan_purchased === "lifetime"
            ? "lifetime"
            : "yearly") as "yearly" | "lifetime",
          amount: Number(row.amount ?? 0),
          status: (row.status as StoredTransaction["status"]) ?? "pending",
          paymentUrl:
            (row.payment_url as string | null) ??
            `/checkout/${String(row.merchant_order_id)}`,
          qrString: (row.qr_string as string | null) ?? null,
          expiresAt: new Date(
            new Date(createdAt).getTime() + 24 * 60 * 60 * 1000
          ).toISOString(),
          paidAt: (row.paid_at as string | null) ?? null,
          createdAt,
        };
      });
    }
    return [];
  }

  try {
    const raw = await readFile(
      path.join(process.cwd(), ".local-data", "transactions.json"),
      "utf8"
    );
    const parsed = JSON.parse(raw) as StoredTransaction[];
    if (!Array.isArray(parsed)) return [];
    return parsed.map((tx) => ({
      ...tx,
      userRole: "user" as const,
      userFullName: null,
      excludedFromCashflow: isExcludedFromCashflow({ userEmail: tx.userEmail }),
    }));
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

  // Kecualikan akun admin & akun internal/dikecualikan dari perhitungan omzet/cashflow
  const cashflowTxs = transactions.filter((t) => !t.excludedFromCashflow);
  const paidTxs = cashflowTxs.filter((t) => t.status === "paid");
  const pendingTxs = cashflowTxs.filter((t) => t.status === "pending");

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
