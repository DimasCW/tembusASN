import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { siteConfig, type PlanType } from "@/lib/config";
import type { PaidPlanId } from "@/lib/payment";
import {
  createServiceRoleClient,
  isSupabaseServerConfigured,
} from "@/lib/supabase/server";

export interface ReferralCommissionRow {
  id: string;
  merchantOrderId: string;
  referrerUserId: string;
  buyerUserId: string;
  buyerEmail: string;
  planPurchased: PaidPlanId;
  discountAmount: number;
  commissionAmount: number;
  status: "pending" | "credited" | "cancelled";
  createdAt: string;
  creditedAt: string | null;
}

export interface ReferralWithdrawalRow {
  id: string;
  userId: string;
  userEmail: string;
  userName: string;
  amount: number;
  payoutType: "cash" | "redeem_yearly" | "redeem_lifetime";
  payoutChannel: string;
  accountNumber: string;
  accountName: string;
  status: "pending" | "paid" | "rejected";
  adminNote: string | null;
  createdAt: string;
  processedAt: string | null;
}

export interface UserReferralDashboardData {
  code: string;
  referralUrl: string;
  totalCredited: number;
  totalPendingCommission: number;
  totalUsedBalance: number;
  availableBalance: number;
  successfulReferralsCount: number;
  pendingReferralsCount: number;
  commissions: Array<Omit<ReferralCommissionRow, "buyerEmail"> & { buyerEmailMasked: string }>;
  withdrawals: ReferralWithdrawalRow[];
}

interface LocalReferralDb {
  codes: Record<string, { userId: string; code: string; fullName: string; email: string }>;
  commissions: ReferralCommissionRow[];
  withdrawals: ReferralWithdrawalRow[];
}

const LOCAL_DATA_DIR = path.join(process.cwd(), ".local-data");
const LOCAL_REF_FILE = path.join(LOCAL_DATA_DIR, "referrals.json");

function hasServiceRole(): boolean {
  return Boolean(
    isSupabaseServerConfigured() &&
      process.env.SUPABASE_SERVICE_ROLE_KEY &&
      !process.env.SUPABASE_SERVICE_ROLE_KEY.includes("your-supabase")
  );
}

async function readLocalDb(): Promise<LocalReferralDb> {
  try {
    const raw = await readFile(LOCAL_REF_FILE, "utf8");
    const parsed = JSON.parse(raw) as LocalReferralDb;
    return {
      codes: parsed.codes ?? {},
      commissions: Array.isArray(parsed.commissions) ? parsed.commissions : [],
      withdrawals: Array.isArray(parsed.withdrawals) ? parsed.withdrawals : [],
    };
  } catch {
    return { codes: {}, commissions: [], withdrawals: [] };
  }
}

async function writeLocalDb(db: LocalReferralDb): Promise<void> {
  await mkdir(LOCAL_DATA_DIR, { recursive: true });
  await writeFile(LOCAL_REF_FILE, JSON.stringify(db, null, 2), "utf8");
}

export function sanitizeReferralCode(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const cleaned = raw.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (cleaned.length < 4 || cleaned.length > 20) return null;
  return cleaned;
}

export function getReferralBenefitForPlan(planId: PaidPlanId): {
  discount: number;
  commission: number;
} {
  return planId === "lifetime"
    ? {
        discount: siteConfig.referral.lifetime.discount,
        commission: siteConfig.referral.lifetime.commission,
      }
    : {
        discount: siteConfig.referral.yearly.discount,
        commission: siteConfig.referral.yearly.commission,
      };
}

function buildDeterministicCode(userId: string, fullName: string): string {
  const letters = fullName
    .toUpperCase()
    .replace(/[^A-Z]/g, "")
    .slice(0, 5);
  const prefix = letters.length >= 3 ? letters : "ASN";
  let hash = 2166136261;
  for (let i = 0; i < userId.length; i++) {
    hash ^= userId.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const suffix = Math.abs(hash).toString(36).toUpperCase().slice(0, 4).padEnd(4, "7");
  return `${prefix}${suffix}`;
}

export function maskEmail(email: string): string {
  const [name, domain] = email.split("@");
  if (!name || !domain) return "***";
  const visible = name.slice(0, Math.min(2, name.length));
  return `${visible}***@${domain}`;
}

export async function ensureUserReferralCode(params: {
  userId: string;
  fullName: string;
  email: string;
}): Promise<string> {
  const deterministic = buildDeterministicCode(params.userId, params.fullName);

  if (hasServiceRole()) {
    try {
      const supabase = createServiceRoleClient();
      const { data: existing } = await supabase
        .from("referral_codes")
        .select("code")
        .eq("user_id", params.userId)
        .maybeSingle();

      if (existing?.code) {
        return String(existing.code);
      }

      const { data: inserted, error } = await supabase
        .from("referral_codes")
        .insert({ user_id: params.userId, code: deterministic })
        .select("code")
        .maybeSingle();

      if (!error && inserted?.code) {
        return String(inserted.code);
      }

      // Handle rare code collision by adding 2 random chars
      if (error?.code === "23505") {
        const alt = `${deterministic}${crypto.randomUUID().slice(0, 2).toUpperCase()}`;
        const { data: retry } = await supabase
          .from("referral_codes")
          .insert({ user_id: params.userId, code: alt })
          .select("code")
          .maybeSingle();
        if (retry?.code) return String(retry.code);
      }
    } catch {
      // Tabel belum dimigrasi — tetap kembalikan kode deterministik dengan aman
    }
    return deterministic;
  }

  const db = await readLocalDb();
  if (db.codes[params.userId]?.code) {
    return db.codes[params.userId].code;
  }
  db.codes[params.userId] = {
    userId: params.userId,
    code: deterministic,
    fullName: params.fullName,
    email: params.email,
  };
  await writeLocalDb(db);
  return deterministic;
}

export async function resolveReferralCode(
  rawCode: string | null | undefined,
  buyerUserId?: string | null
): Promise<
  | { valid: true; code: string; referrerUserId: string; referrerName: string }
  | { valid: false; reason: string }
> {
  const code = sanitizeReferralCode(rawCode);
  if (!code) {
    return { valid: false, reason: "Format kode referral tidak valid." };
  }

  if (hasServiceRole()) {
    try {
      const supabase = createServiceRoleClient();
      const { data, error } = await supabase
        .from("referral_codes")
        .select("user_id, code, profiles(full_name)")
        .eq("code", code)
        .maybeSingle();

      if (error || !data) {
        return { valid: false, reason: "Kode referral tidak ditemukan." };
      }

      if (buyerUserId && data.user_id === buyerUserId) {
        return { valid: false, reason: "Tidak bisa menggunakan kode referral milikmu sendiri." };
      }

      const profileRel = Array.isArray(data.profiles) ? data.profiles[0] : data.profiles;
      return {
        valid: true,
        code: String(data.code),
        referrerUserId: String(data.user_id),
        referrerName: String(profileRel?.full_name ?? "Pejuang TembusASN"),
      };
    } catch {
      return { valid: false, reason: "Kode referral tidak tersedia saat ini." };
    }
  }

  const db = await readLocalDb();
  const found = Object.values(db.codes).find((c) => c.code === code);
  if (!found) {
    return { valid: false, reason: "Kode referral tidak ditemukan." };
  }
  if (buyerUserId && found.userId === buyerUserId) {
    return { valid: false, reason: "Tidak bisa menggunakan kode referral milikmu sendiri." };
  }
  return {
    valid: true,
    code: found.code,
    referrerUserId: found.userId,
    referrerName: found.fullName,
  };
}

export async function recordPendingReferralCommission(params: {
  merchantOrderId: string;
  referrerUserId: string;
  buyerUserId: string;
  buyerEmail: string;
  planPurchased: PaidPlanId;
  discountAmount: number;
  commissionAmount: number;
}): Promise<void> {
  if (params.referrerUserId === params.buyerUserId) return;

  if (hasServiceRole()) {
    try {
      const supabase = createServiceRoleClient();
      await supabase.from("referral_commissions").upsert(
        {
          merchant_order_id: params.merchantOrderId,
          referrer_user_id: params.referrerUserId,
          buyer_user_id: params.buyerUserId,
          buyer_email: params.buyerEmail,
          plan_purchased: params.planPurchased,
          discount_amount: params.discountAmount,
          commission_amount: params.commissionAmount,
          status: "pending",
        },
        { onConflict: "merchant_order_id" }
      );
    } catch {
      // Abaikan jika tabel belum dimigrasi agar checkout tetap berjalan lancar
    }
    return;
  }

  const db = await readLocalDb();
  if (db.commissions.some((c) => c.merchantOrderId === params.merchantOrderId)) return;
  db.commissions.unshift({
    id: crypto.randomUUID(),
    merchantOrderId: params.merchantOrderId,
    referrerUserId: params.referrerUserId,
    buyerUserId: params.buyerUserId,
    buyerEmail: params.buyerEmail,
    planPurchased: params.planPurchased,
    discountAmount: params.discountAmount,
    commissionAmount: params.commissionAmount,
    status: "pending",
    createdAt: new Date().toISOString(),
    creditedAt: null,
  });
  await writeLocalDb(db);
}

/**
 * Mencairkan komisi referral secara otomatis & idempoten saat invoice berubah LUNAS.
 */
export async function creditReferralCommissionForOrder(
  merchantOrderId: string
): Promise<boolean> {
  const nowIso = new Date().toISOString();

  if (hasServiceRole()) {
    try {
      const supabase = createServiceRoleClient();
      const { data, error } = await supabase
        .from("referral_commissions")
        .update({ status: "credited", credited_at: nowIso })
        .eq("merchant_order_id", merchantOrderId)
        .eq("status", "pending")
        .select("id");
      return !error && Boolean(data && data.length > 0);
    } catch {
      return false;
    }
  }

  const db = await readLocalDb();
  const target = db.commissions.find(
    (c) => c.merchantOrderId === merchantOrderId && c.status === "pending"
  );
  if (!target) return false;
  target.status = "credited";
  target.creditedAt = nowIso;
  await writeLocalDb(db);
  return true;
}

export async function getUserReferralDashboard(params: {
  userId: string;
  fullName: string;
  email: string;
}): Promise<UserReferralDashboardData> {
  const code = await ensureUserReferralCode(params);
  const baseUrl = siteConfig.url.replace(/\/+$/, "");
  const referralUrl = `${baseUrl}/?ref=${code}`;

  let commissions: ReferralCommissionRow[] = [];
  let withdrawals: ReferralWithdrawalRow[] = [];

  if (hasServiceRole()) {
    try {
      const supabase = createServiceRoleClient();
      const [{ data: commRows }, { data: wdRows }] = await Promise.all([
        supabase
          .from("referral_commissions")
          .select("*")
          .eq("referrer_user_id", params.userId)
          .order("created_at", { ascending: false })
          .limit(50),
        supabase
          .from("referral_withdrawals")
          .select("*")
          .eq("user_id", params.userId)
          .order("created_at", { ascending: false })
          .limit(30),
      ]);

      commissions = (commRows ?? []).map((r) => ({
        id: String(r.id),
        merchantOrderId: String(r.merchant_order_id),
        referrerUserId: String(r.referrer_user_id),
        buyerUserId: String(r.buyer_user_id),
        buyerEmail: String(r.buyer_email ?? ""),
        planPurchased: r.plan_purchased as PaidPlanId,
        discountAmount: Number(r.discount_amount ?? 0),
        commissionAmount: Number(r.commission_amount ?? 0),
        status: r.status as ReferralCommissionRow["status"],
        createdAt: String(r.created_at),
        creditedAt: r.credited_at ? String(r.credited_at) : null,
      }));

      withdrawals = (wdRows ?? []).map((r) => ({
        id: String(r.id),
        userId: String(r.user_id),
        userEmail: String(r.user_email ?? ""),
        userName: String(r.user_name ?? ""),
        amount: Number(r.amount ?? 0),
        payoutType: r.payout_type as ReferralWithdrawalRow["payoutType"],
        payoutChannel: String(r.payout_channel ?? ""),
        accountNumber: String(r.account_number ?? ""),
        accountName: String(r.account_name ?? ""),
        status: r.status as ReferralWithdrawalRow["status"],
        adminNote: r.admin_note ? String(r.admin_note) : null,
        createdAt: String(r.created_at),
        processedAt: r.processed_at ? String(r.processed_at) : null,
      }));
    } catch {
      // Tabel belum dimigrasi — kembalikan angka 0 dengan aman
    }
  } else {
    const db = await readLocalDb();
    commissions = db.commissions.filter((c) => c.referrerUserId === params.userId);
    withdrawals = db.withdrawals.filter((w) => w.userId === params.userId);
  }

  const credited = commissions.filter((c) => c.status === "credited");
  const pending = commissions.filter((c) => c.status === "pending");

  const totalCredited = credited.reduce((s, c) => s + c.commissionAmount, 0);
  const totalPendingCommission = pending.reduce((s, c) => s + c.commissionAmount, 0);
  const totalUsedBalance = withdrawals
    .filter((w) => w.status === "pending" || w.status === "paid")
    .reduce((s, w) => s + w.amount, 0);
  const availableBalance = Math.max(0, totalCredited - totalUsedBalance);

  return {
    code,
    referralUrl,
    totalCredited,
    totalPendingCommission,
    totalUsedBalance,
    availableBalance,
    successfulReferralsCount: credited.length,
    pendingReferralsCount: pending.length,
    commissions: commissions.map((c) => ({
      id: c.id,
      merchantOrderId: c.merchantOrderId,
      referrerUserId: c.referrerUserId,
      buyerUserId: c.buyerUserId,
      buyerEmailMasked: maskEmail(c.buyerEmail),
      planPurchased: c.planPurchased,
      discountAmount: c.discountAmount,
      commissionAmount: c.commissionAmount,
      status: c.status,
      createdAt: c.createdAt,
      creditedAt: c.creditedAt,
    })),
    withdrawals,
  };
}

export async function requestCashWithdrawal(params: {
  userId: string;
  userName: string;
  userEmail: string;
  amount: number;
  channel: string;
  accountNumber: string;
  accountName: string;
}): Promise<{ ok: true; withdrawal: ReferralWithdrawalRow } | { ok: false; error: string }> {
  const cleanAmount = Math.floor(Number(params.amount));
  if (!Number.isFinite(cleanAmount) || cleanAmount < siteConfig.referral.minWithdrawAmount) {
    return {
      ok: false,
      error: `Minimal penarikan tunai adalah Rp ${siteConfig.referral.minWithdrawAmount.toLocaleString("id-ID")}.`,
    };
  }
  if (!params.channel.trim() || !params.accountNumber.trim() || !params.accountName.trim()) {
    return { ok: false, error: "Lengkapi metode pencairan, nomor rekening/e-wallet, dan nama pemilik." };
  }

  const dash = await getUserReferralDashboard({
    userId: params.userId,
    fullName: params.userName,
    email: params.userEmail,
  });

  if (cleanAmount > dash.availableBalance) {
    return {
      ok: false,
      error: `Saldo tersedia kamu Rp ${dash.availableBalance.toLocaleString("id-ID")} belum mencukupi.`,
    };
  }

  const nowIso = new Date().toISOString();

  if (hasServiceRole()) {
    const supabase = createServiceRoleClient();
    const { data, error } = await supabase
      .from("referral_withdrawals")
      .insert({
        user_id: params.userId,
        user_email: params.userEmail,
        user_name: params.userName,
        amount: cleanAmount,
        payout_type: "cash",
        payout_channel: params.channel.trim(),
        account_number: params.accountNumber.trim(),
        account_name: params.accountName.trim(),
        status: "pending",
      })
      .select("*")
      .single();

    if (error || !data) {
      return {
        ok: false,
        error: "Gagal menyimpan pengajuan penarikan. Pastikan migrasi database referral sudah aktif.",
      };
    }

    return {
      ok: true,
      withdrawal: {
        id: String(data.id),
        userId: String(data.user_id),
        userEmail: String(data.user_email),
        userName: String(data.user_name),
        amount: Number(data.amount),
        payoutType: "cash",
        payoutChannel: String(data.payout_channel),
        accountNumber: String(data.account_number),
        accountName: String(data.account_name),
        status: "pending",
        adminNote: null,
        createdAt: String(data.created_at),
        processedAt: null,
      },
    };
  }

  const db = await readLocalDb();
  const row: ReferralWithdrawalRow = {
    id: crypto.randomUUID(),
    userId: params.userId,
    userEmail: params.userEmail,
    userName: params.userName,
    amount: cleanAmount,
    payoutType: "cash",
    payoutChannel: params.channel.trim(),
    accountNumber: params.accountNumber.trim(),
    accountName: params.accountName.trim(),
    status: "pending",
    adminNote: null,
    createdAt: nowIso,
    processedAt: null,
  };
  db.withdrawals.unshift(row);
  await writeLocalDb(db);
  return { ok: true, withdrawal: row };
}

export async function redeemBalanceForPlan(params: {
  userId: string;
  userName: string;
  userEmail: string;
  currentPlan: PlanType;
  targetPlan: PaidPlanId;
}): Promise<{ ok: true; planType: PaidPlanId } | { ok: false; error: string }> {
  if (params.currentPlan === "lifetime") {
    return { ok: false, error: "Akun kamu sudah memiliki Akses Selamanya." };
  }

  const cost =
    params.targetPlan === "lifetime"
      ? siteConfig.plans.lifetime.price
      : siteConfig.plans.yearly.price;

  const dash = await getUserReferralDashboard({
    userId: params.userId,
    fullName: params.userName,
    email: params.userEmail,
  });

  if (dash.availableBalance < cost) {
    return {
      ok: false,
      error: `Saldo tersedia Rp ${dash.availableBalance.toLocaleString("id-ID")} belum cukup untuk tukar paket Rp ${cost.toLocaleString("id-ID")}.`,
    };
  }

  const nowIso = new Date().toISOString();
  const payoutType = params.targetPlan === "lifetime" ? "redeem_lifetime" : "redeem_yearly";
  const planLabel = params.targetPlan === "lifetime" ? "Akses Selamanya" : "Akses 1 Tahun";

  if (hasServiceRole()) {
    const supabase = createServiceRoleClient();
    const { error: wdErr } = await supabase.from("referral_withdrawals").insert({
      user_id: params.userId,
      user_email: params.userEmail,
      user_name: params.userName,
      amount: cost,
      payout_type: payoutType,
      payout_channel: "Tukar Saldo Referral",
      account_number: params.userEmail,
      account_name: params.userName,
      status: "paid",
      admin_note: `Otomatis aktifkan ${planLabel}`,
      processed_at: nowIso,
    });

    if (wdErr) {
      return { ok: false, error: "Gagal memproses penukaran saldo." };
    }

    const premiumUntil =
      params.targetPlan === "lifetime"
        ? null
        : new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString();

    const { error: profErr } = await supabase
      .from("profiles")
      .update({
        plan_type: params.targetPlan,
        premium_until: premiumUntil,
        updated_at: nowIso,
      })
      .eq("id", params.userId);

    if (profErr) {
      return { ok: false, error: "Saldo tercatat, tetapi gagal memperbarui status paket." };
    }

    return { ok: true, planType: params.targetPlan };
  }

  const db = await readLocalDb();
  db.withdrawals.unshift({
    id: crypto.randomUUID(),
    userId: params.userId,
    userEmail: params.userEmail,
    userName: params.userName,
    amount: cost,
    payoutType,
    payoutChannel: "Tukar Saldo Referral",
    accountNumber: params.userEmail,
    accountName: params.userName,
    status: "paid",
    adminNote: `Otomatis aktifkan ${planLabel}`,
    createdAt: nowIso,
    processedAt: nowIso,
  });
  await writeLocalDb(db);
  return { ok: true, planType: params.targetPlan };
}

export async function listAdminReferralOverview(): Promise<{
  withdrawals: ReferralWithdrawalRow[];
  totalPendingPayout: number;
  totalPaidPayout: number;
  totalCreditedCommissions: number;
  totalConvertedReferrals: number;
}> {
  let withdrawals: ReferralWithdrawalRow[] = [];
  let totalCreditedCommissions = 0;
  let totalConvertedReferrals = 0;

  if (hasServiceRole()) {
    try {
      const supabase = createServiceRoleClient();
      const [{ data: wdRows }, { data: commRows }] = await Promise.all([
        supabase
          .from("referral_withdrawals")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(100),
        supabase
          .from("referral_commissions")
          .select("commission_amount, status")
          .eq("status", "credited"),
      ]);

      withdrawals = (wdRows ?? []).map((r) => ({
        id: String(r.id),
        userId: String(r.user_id),
        userEmail: String(r.user_email ?? ""),
        userName: String(r.user_name ?? ""),
        amount: Number(r.amount ?? 0),
        payoutType: r.payout_type as ReferralWithdrawalRow["payoutType"],
        payoutChannel: String(r.payout_channel ?? ""),
        accountNumber: String(r.account_number ?? ""),
        accountName: String(r.account_name ?? ""),
        status: r.status as ReferralWithdrawalRow["status"],
        adminNote: r.admin_note ? String(r.admin_note) : null,
        createdAt: String(r.created_at),
        processedAt: r.processed_at ? String(r.processed_at) : null,
      }));

      totalConvertedReferrals = (commRows ?? []).length;
      totalCreditedCommissions = (commRows ?? []).reduce(
        (s, c) => s + Number(c.commission_amount ?? 0),
        0
      );
    } catch {
      // Tabel belum dimigrasi
    }
  } else {
    const db = await readLocalDb();
    withdrawals = db.withdrawals;
    const credited = db.commissions.filter((c) => c.status === "credited");
    totalConvertedReferrals = credited.length;
    totalCreditedCommissions = credited.reduce((s, c) => s + c.commissionAmount, 0);
  }

  const totalPendingPayout = withdrawals
    .filter((w) => w.status === "pending" && w.payoutType === "cash")
    .reduce((s, w) => s + w.amount, 0);
  const totalPaidPayout = withdrawals
    .filter((w) => w.status === "paid")
    .reduce((s, w) => s + w.amount, 0);

  return {
    withdrawals,
    totalPendingPayout,
    totalPaidPayout,
    totalCreditedCommissions,
    totalConvertedReferrals,
  };
}

export async function processAdminWithdrawal(params: {
  withdrawalId: string;
  action: "paid" | "rejected";
  adminNote?: string;
}): Promise<boolean> {
  const nowIso = new Date().toISOString();

  if (hasServiceRole()) {
    try {
      const supabase = createServiceRoleClient();
      const { data, error } = await supabase
        .from("referral_withdrawals")
        .update({
          status: params.action,
          admin_note: params.adminNote?.trim() || null,
          processed_at: nowIso,
        })
        .eq("id", params.withdrawalId)
        .eq("status", "pending")
        .select("id");
      return !error && Boolean(data && data.length > 0);
    } catch {
      return false;
    }
  }

  const db = await readLocalDb();
  const target = db.withdrawals.find(
    (w) => w.id === params.withdrawalId && w.status === "pending"
  );
  if (!target) return false;
  target.status = params.action;
  target.adminNote = params.adminNote?.trim() || null;
  target.processedAt = nowIso;
  await writeLocalDb(db);
  return true;
}
