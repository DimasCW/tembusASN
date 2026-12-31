import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { siteConfig, type PlanType } from "@/lib/config";
import { getPaymentProvider, type PaidPlanId } from "@/lib/payment";
import {
  buildDynamicQrisPayload,
  inspectQrisPayload,
  isEmvQrisString,
} from "@/lib/payment/qris-dynamic";
import { creditReferralCommissionForOrder } from "@/lib/referral/referral-store";
import {
  createServiceRoleClient,
  isSupabaseServerConfigured,
} from "@/lib/supabase/server";

export interface StoredTransaction {
  id: string;
  userId: string;
  userEmail: string;
  merchantOrderId: string;
  provider: "mock" | "mayar";
  providerRef: string | null;
  planPurchased: PaidPlanId;
  amount: number;
  status: "pending" | "paid" | "expired" | "failed";
  paymentUrl: string;
  qrString: string | null;
  expiresAt: string;
  paidAt: string | null;
  createdAt: string;
}

const LOCAL_DATA_DIR = path.join(process.cwd(), ".local-data");
const LOCAL_TX_FILE = path.join(LOCAL_DATA_DIR, "transactions.json");
const PENDING_WINDOW_MS = 24 * 60 * 60 * 1000;

function hasServiceRole(): boolean {
  return Boolean(
    isSupabaseServerConfigured() &&
      process.env.SUPABASE_SERVICE_ROLE_KEY &&
      !process.env.SUPABASE_SERVICE_ROLE_KEY.includes("your-supabase")
  );
}

export function getConfiguredStaticQris(): {
  configured: boolean;
  payload: string | null;
  merchantName: string | null;
  merchantCity: string | null;
} {
  const raw = (process.env.QRIS_STATIC_PAYLOAD ?? "").trim();
  if (!raw) {
    return { configured: false, payload: null, merchantName: null, merchantCity: null };
  }
  const info = inspectQrisPayload(raw);
  if (!info.valid) {
    return { configured: false, payload: null, merchantName: null, merchantCity: null };
  }
  return {
    configured: true,
    payload: info.normalizedPayload,
    merchantName: info.merchantName,
    merchantCity: info.merchantCity,
  };
}

async function readLocalTransactions(): Promise<StoredTransaction[]> {
  try {
    const raw = await readFile(LOCAL_TX_FILE, "utf8");
    const parsed = JSON.parse(raw) as StoredTransaction[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function writeLocalTransactions(txs: StoredTransaction[]): Promise<void> {
  await mkdir(LOCAL_DATA_DIR, { recursive: true });
  await writeFile(LOCAL_TX_FILE, JSON.stringify(txs, null, 2), "utf8");
}

function generateMerchantOrderId(): string {
  const now = new Date();
  const ymd = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("");
  const rand = crypto.randomUUID().replace(/-/g, "").slice(0, 6).toUpperCase();
  return `TMB-${ymd}-${rand}`;
}

export function getOfficialPlanAmount(planId: PaidPlanId): number {
  return planId === "lifetime"
    ? siteConfig.plans.lifetime.price
    : siteConfig.plans.yearly.price;
}

/**
 * Mengalokasikan nominal unik (+101 s.d. +999) yang belum dipakai oleh
 * transaksi pending lain dalam 24 jam terakhir agar pencocokan notifikasi
 * GoPay Merchant 100% akurat tanpa tabrakan.
 */
async function allocateUniquePayableAmount(basePayableAmount: number): Promise<number> {
  const cutoffIso = new Date(Date.now() - PENDING_WINDOW_MS).toISOString();
  const usedAmounts = new Set<number>();

  if (hasServiceRole()) {
    const supabase = createServiceRoleClient();
    const { data } = await supabase
      .from("transactions")
      .select("amount")
      .eq("status", "pending")
      .gte("created_at", cutoffIso)
      .gte("amount", basePayableAmount + 1)
      .lte("amount", basePayableAmount + 999);

    for (const row of data ?? []) {
      usedAmounts.add(Number(row.amount));
    }
  } else {
    const localList = await readLocalTransactions();
    for (const tx of localList) {
      if (tx.status === "pending" && tx.createdAt >= cutoffIso) {
        usedAmounts.add(tx.amount);
      }
    }
  }

  // Coba acak 101..999 dulu agar terlihat natural & tidak mudah ditebak
  for (let attempt = 0; attempt < 60; attempt++) {
    const code = 101 + Math.floor(Math.random() * 899);
    const candidate = basePayableAmount + code;
    if (!usedAmounts.has(candidate)) {
      return candidate;
    }
  }

  // Fallback scan berurutan 1..999 jika sangat ramai
  for (let code = 1; code <= 999; code++) {
    const candidate = basePayableAmount + code;
    if (!usedAmounts.has(candidate)) {
      return candidate;
    }
  }

  throw new Error("Antrean pembayaran sedang sangat penuh. Coba lagi 1 menit.");
}

export async function createCheckoutTransaction(params: {
  userId: string;
  userEmail: string;
  userName: string;
  currentPlan: PlanType;
  planId: PaidPlanId;
  origin: string;
  discountAmount?: number;
}): Promise<StoredTransaction> {
  if (params.currentPlan === "lifetime") {
    throw new Error("Akun kamu sudah memiliki Akses Penuh Selamanya.");
  }

  const baseAmount = getOfficialPlanAmount(params.planId);
  const safeDiscount = Math.max(
    0,
    Math.min(baseAmount - 1000, Math.floor(params.discountAmount ?? 0))
  );
  const basePayableAmount = baseAmount - safeDiscount;

  const provider = getPaymentProvider();
  const qrisConfig = provider.name === "mock" ? getConfiguredStaticQris() : null;
  const useQrisAuto = Boolean(qrisConfig?.configured && qrisConfig.payload);

  const reuseCutoffIso = new Date(Date.now() - PENDING_WINDOW_MS).toISOString();

  // Cegah invoice Pending ganda: pakai ulang invoice pending (< 24 jam) untuk paket & nominal dasar sama
  if (hasServiceRole()) {
    const supabase = createServiceRoleClient();
    const minMatchAmount = useQrisAuto ? basePayableAmount + 1 : basePayableAmount;
    const maxMatchAmount = useQrisAuto ? basePayableAmount + 999 : basePayableAmount;

    const { data: existingPending } = await supabase
      .from("transactions")
      .select("*")
      .eq("user_id", params.userId)
      .eq("plan_purchased", params.planId)
      .gte("amount", minMatchAmount)
      .lte("amount", maxMatchAmount)
      .eq("status", "pending")
      .gte("created_at", reuseCutoffIso)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    const pendingMatchesMode =
      existingPending &&
      (!useQrisAuto || isEmvQrisString(existingPending.qr_string));

    if (existingPending && pendingMatchesMode) {
      return {
        id: existingPending.id,
        userId: existingPending.user_id,
        userEmail: params.userEmail,
        merchantOrderId: existingPending.merchant_order_id,
        provider: existingPending.provider,
        providerRef: existingPending.provider_ref,
        planPurchased: existingPending.plan_purchased,
        amount: existingPending.amount,
        status: existingPending.status,
        paymentUrl:
          existingPending.payment_url ?? `/checkout/${existingPending.merchant_order_id}`,
        qrString: existingPending.qr_string,
        expiresAt: new Date(
          new Date(existingPending.created_at).getTime() + PENDING_WINDOW_MS
        ).toISOString(),
        paidAt: existingPending.paid_at,
        createdAt: existingPending.created_at,
      };
    }
  } else {
    const existingList = await readLocalTransactions();
    const existingPending = existingList.find(
      (t) =>
        t.userId === params.userId &&
        t.planPurchased === params.planId &&
        t.status === "pending" &&
        t.createdAt >= reuseCutoffIso &&
        (useQrisAuto
          ? t.amount > basePayableAmount &&
            t.amount <= basePayableAmount + 999 &&
            isEmvQrisString(t.qrString)
          : t.amount === basePayableAmount)
    );
    if (existingPending) {
      return existingPending;
    }
  }

  const merchantOrderId = generateMerchantOrderId();
  const amount = useQrisAuto
    ? await allocateUniquePayableAmount(basePayableAmount)
    : basePayableAmount;

  let invoiceProvider: "mock" | "mayar" = provider.name;
  let invoiceProviderRef = `QRIS-AUTO-${merchantOrderId}`;
  let invoicePaymentUrl = `/checkout/${merchantOrderId}`;
  let invoiceQrString: string | null = null;
  let invoiceExpiresAt = new Date(Date.now() + PENDING_WINDOW_MS).toISOString();

  if (useQrisAuto && qrisConfig?.payload) {
    invoiceQrString = buildDynamicQrisPayload(qrisConfig.payload, amount);
  } else {
    const invoice = await provider.createInvoice({
      merchantOrderId,
      planId: params.planId,
      amount,
      customerName: params.userName,
      customerEmail: params.userEmail,
      redirectUrl: `${params.origin}/checkout/${merchantOrderId}`,
    });
    invoiceProvider = invoice.provider;
    invoiceProviderRef = invoice.providerRef;
    invoicePaymentUrl = invoice.paymentUrl;
    invoiceQrString = invoice.qrString ?? null;
    invoiceExpiresAt = invoice.expiresAt;
  }

  const nowIso = new Date().toISOString();

  if (hasServiceRole()) {
    const supabase = createServiceRoleClient();
    const { data, error } = await supabase
      .from("transactions")
      .insert({
        user_id: params.userId,
        merchant_order_id: merchantOrderId,
        provider: invoiceProvider,
        provider_ref: invoiceProviderRef,
        plan_purchased: params.planId,
        amount,
        status: "pending",
        payment_url: invoicePaymentUrl,
        qr_string: invoiceQrString,
      })
      .select("*")
      .single();

    if (error || !data) {
      throw new Error(error?.message ?? "Gagal menyimpan transaksi pembayaran.");
    }

    return {
      id: data.id,
      userId: data.user_id,
      userEmail: params.userEmail,
      merchantOrderId: data.merchant_order_id,
      provider: data.provider,
      providerRef: data.provider_ref,
      planPurchased: data.plan_purchased,
      amount: data.amount,
      status: data.status,
      paymentUrl: data.payment_url ?? `/checkout/${merchantOrderId}`,
      qrString: data.qr_string,
      expiresAt: invoiceExpiresAt,
      paidAt: data.paid_at,
      createdAt: data.created_at,
    };
  }

  const tx: StoredTransaction = {
    id: crypto.randomUUID(),
    userId: params.userId,
    userEmail: params.userEmail,
    merchantOrderId,
    provider: invoiceProvider,
    providerRef: invoiceProviderRef,
    planPurchased: params.planId,
    amount,
    status: "pending",
    paymentUrl: invoicePaymentUrl,
    qrString: invoiceQrString,
    expiresAt: invoiceExpiresAt,
    paidAt: null,
    createdAt: nowIso,
  };

  const list = await readLocalTransactions();
  list.unshift(tx);
  await writeLocalTransactions(list);
  return tx;
}

export async function getTransactionByOrderId(
  merchantOrderId: string,
  userId: string
): Promise<StoredTransaction | null> {
  if (hasServiceRole()) {
    const supabase = createServiceRoleClient();
    const { data } = await supabase
      .from("transactions")
      .select("*")
      .eq("merchant_order_id", merchantOrderId)
      .eq("user_id", userId)
      .maybeSingle();

    if (!data) return null;
    return {
      id: data.id,
      userId: data.user_id,
      userEmail: "",
      merchantOrderId: data.merchant_order_id,
      provider: data.provider,
      providerRef: data.provider_ref,
      planPurchased: data.plan_purchased,
      amount: data.amount,
      status: data.status,
      paymentUrl: data.payment_url ?? `/checkout/${data.merchant_order_id}`,
      qrString: data.qr_string,
      expiresAt: new Date(
        new Date(data.created_at).getTime() + PENDING_WINDOW_MS
      ).toISOString(),
      paidAt: data.paid_at,
      createdAt: data.created_at,
    };
  }

  const list = await readLocalTransactions();
  return (
    list.find((t) => t.merchantOrderId === merchantOrderId && t.userId === userId) ??
    null
  );
}

export async function listUserTransactions(userId: string): Promise<StoredTransaction[]> {
  if (hasServiceRole()) {
    const supabase = createServiceRoleClient();
    const { data } = await supabase
      .from("transactions")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(20);

    if (!data) return [];
    return data.map((row) => ({
      id: row.id,
      userId: row.user_id,
      userEmail: "",
      merchantOrderId: row.merchant_order_id,
      provider: row.provider,
      providerRef: row.provider_ref,
      planPurchased: row.plan_purchased,
      amount: row.amount,
      status: row.status,
      paymentUrl: row.payment_url ?? `/checkout/${row.merchant_order_id}`,
      qrString: row.qr_string,
      expiresAt: new Date(
        new Date(row.created_at).getTime() + PENDING_WINDOW_MS
      ).toISOString(),
      paidAt: row.paid_at,
      createdAt: row.created_at,
    }));
  }

  const list = await readLocalTransactions();
  return list.filter((t) => t.userId === userId);
}

export async function getLatestPendingTransaction(
  userId: string,
  maxAgeDays = 7
): Promise<StoredTransaction | null> {
  const list = await listUserTransactions(userId);
  const cutoffMs = Date.now() - maxAgeDays * 24 * 60 * 60 * 1000;
  return (
    list.find(
      (tx) => tx.status === "pending" && new Date(tx.createdAt).getTime() >= cutoffMs
    ) ?? null
  );
}

export async function markTransactionPaidAndActivate(
  merchantOrderId: string,
  providerRef?: string | null
): Promise<{ activated: boolean; planPurchased?: PaidPlanId }> {
  if (hasServiceRole()) {
    const supabase = createServiceRoleClient();
    const { data: tx } = await supabase
      .from("transactions")
      .select("user_id, plan_purchased")
      .eq("merchant_order_id", merchantOrderId)
      .maybeSingle();

    if (!tx) return { activated: false };

    const { data: rpcOk, error } = await supabase.rpc(
      "activate_premium_from_transaction",
      {
        p_merchant_order_id: merchantOrderId,
        p_provider_ref: providerRef ?? null,
      }
    );

    if (error || !rpcOk) return { activated: false };

    // Tutup otomatis semua invoice Pending lama milik user yang sama agar tidak dobel di Admin
    await supabase
      .from("transactions")
      .update({ status: "expired" })
      .eq("user_id", tx.user_id)
      .eq("status", "pending")
      .neq("merchant_order_id", merchantOrderId);

    await creditReferralCommissionForOrder(merchantOrderId);
    return {
      activated: true,
      planPurchased: tx.plan_purchased as PaidPlanId,
    };
  }

  const list = await readLocalTransactions();
  const idx = list.findIndex((t) => t.merchantOrderId === merchantOrderId);
  if (idx === -1) return { activated: false };

  const current = list[idx];
  if (current.status === "paid") {
    return { activated: true, planPurchased: current.planPurchased };
  }
  if (current.status !== "pending") {
    return { activated: false };
  }

  list[idx] = {
    ...current,
    status: "paid",
    providerRef: providerRef ?? current.providerRef,
    paidAt: new Date().toISOString(),
  };
  for (let i = 0; i < list.length; i++) {
    if (
      i !== idx &&
      list[i].userId === current.userId &&
      list[i].status === "pending"
    ) {
      list[i] = { ...list[i], status: "expired" };
    }
  }
  await writeLocalTransactions(list);
  await creditReferralCommissionForOrder(merchantOrderId);

  return { activated: true, planPurchased: current.planPurchased };
}

export interface AutoMatchResult {
  matched: boolean;
  activated: boolean;
  ambiguous?: boolean;
  merchantOrderId?: string;
  planPurchased?: PaidPlanId;
  amount: number;
  reason?: string;
}

/**
 * Mencocokkan nominal persis dari notifikasi GoPay Merchant / MacroDroid
 * ke invoice Pending aktif (< 24 jam) lalu mengaktifkan Premium otomatis.
 */
export async function matchAndActivateByNotificationAmount(params: {
  amount: number;
  source?: string;
  dryRun?: boolean;
}): Promise<AutoMatchResult> {
  const exactAmount = Math.round(params.amount);
  const cutoffIso = new Date(Date.now() - PENDING_WINDOW_MS).toISOString();
  const safeSource = (params.source ?? "GOPAY_MERCHANT")
    .toUpperCase()
    .replace(/[^A-Z0-9_-]/g, "")
    .slice(0, 24) || "GOPAY_MERCHANT";

  let matchingOrders: Array<{ merchantOrderId: string; planPurchased: PaidPlanId }> = [];

  if (hasServiceRole()) {
    const supabase = createServiceRoleClient();
    const { data, error } = await supabase
      .from("transactions")
      .select("merchant_order_id, plan_purchased")
      .eq("status", "pending")
      .eq("amount", exactAmount)
      .gte("created_at", cutoffIso)
      .order("created_at", { ascending: false })
      .limit(5);

    if (error) {
      throw new Error(error.message);
    }

    matchingOrders = (data ?? []).map((row) => ({
      merchantOrderId: String(row.merchant_order_id),
      planPurchased: row.plan_purchased as PaidPlanId,
    }));
  } else {
    const list = await readLocalTransactions();
    matchingOrders = list
      .filter(
        (t) => t.status === "pending" && t.amount === exactAmount && t.createdAt >= cutoffIso
      )
      .map((t) => ({
        merchantOrderId: t.merchantOrderId,
        planPurchased: t.planPurchased,
      }));
  }

  if (matchingOrders.length === 0) {
    return {
      matched: false,
      activated: false,
      amount: exactAmount,
      reason: `Tidak ditemukan invoice pending (< 24 jam) dengan nominal persis Rp ${exactAmount.toLocaleString("id-ID")}.`,
    };
  }

  if (matchingOrders.length > 1) {
    return {
      matched: false,
      activated: false,
      ambiguous: true,
      amount: exactAmount,
      reason: `Ditemukan ${matchingOrders.length} invoice pending dengan nominal sama persis. Aktivasi otomatis ditahan demi keamanan — silakan konfirmasi manual di Admin.`,
    };
  }

  const target = matchingOrders[0];
  if (params.dryRun) {
    return {
      matched: true,
      activated: false,
      merchantOrderId: target.merchantOrderId,
      planPurchased: target.planPurchased,
      amount: exactAmount,
      reason: `Cocok 100% dengan invoice ${target.merchantOrderId} (mode simulasi / dry-run).`,
    };
  }

  const providerRef = `${safeSource}-${Date.now()}`;
  const res = await markTransactionPaidAndActivate(target.merchantOrderId, providerRef);

  return {
    matched: true,
    activated: res.activated,
    merchantOrderId: target.merchantOrderId,
    planPurchased: res.planPurchased ?? target.planPurchased,
    amount: exactAmount,
  };
}
