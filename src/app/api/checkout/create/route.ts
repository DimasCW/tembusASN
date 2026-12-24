import { NextResponse, type NextRequest } from "next/server";
import { getAuthenticatedSession } from "@/lib/auth/session";
import { siteConfig } from "@/lib/config";
import { createCheckoutTransaction } from "@/lib/payment/transaction-store";
import type { PaidPlanId } from "@/lib/payment";
import {
  getReferralBenefitForPlan,
  recordPendingReferralCommission,
  resolveReferralCode,
} from "@/lib/referral/referral-store";

export async function POST(request: NextRequest) {
  const session = await getAuthenticatedSession();
  if (!session) {
    return NextResponse.json(
      { error: "Silakan login terlebih dahulu untuk melanjutkan." },
      { status: 401 }
    );
  }

  const body = (await request.json().catch(() => ({}))) as {
    planId?: string;
    referralCode?: string;
  };
  if (body.planId !== "yearly" && body.planId !== "lifetime") {
    return NextResponse.json(
      { error: "Pilihan paket tidak valid." },
      { status: 400 }
    );
  }

  if (session.planType === "lifetime") {
    return NextResponse.json(
      { error: "Akun kamu sudah memiliki Akses Penuh Selamanya." },
      { status: 400 }
    );
  }

  try {
    const planId = body.planId as PaidPlanId;
    const rawRef =
      body.referralCode ??
      request.cookies.get(siteConfig.referral.cookieName)?.value ??
      null;
    const refResolved = rawRef
      ? await resolveReferralCode(rawRef, session.userId)
      : { valid: false as const, reason: "" };
    const benefit = refResolved.valid
      ? getReferralBenefitForPlan(planId)
      : { discount: 0, commission: 0 };

    const origin = new URL(request.url).origin;
    const tx = await createCheckoutTransaction({
      userId: session.userId,
      userEmail: session.email,
      userName: session.fullName,
      currentPlan: session.planType,
      planId,
      origin,
      discountAmount: benefit.discount,
    });

    if (refResolved.valid && benefit.commission > 0) {
      await recordPendingReferralCommission({
        merchantOrderId: tx.merchantOrderId,
        referrerUserId: refResolved.referrerUserId,
        buyerUserId: session.userId,
        buyerEmail: session.email,
        planPurchased: planId,
        discountAmount: benefit.discount,
        commissionAmount: benefit.commission,
      });
    }

    return NextResponse.json({
      orderId: tx.merchantOrderId,
      provider: tx.provider,
      checkoutUrl: `/checkout/${tx.merchantOrderId}`,
      paymentUrl: tx.paymentUrl,
      referralApplied: refResolved.valid ? refResolved.code : null,
      discountAmount: benefit.discount,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Gagal membuat invoice pembayaran.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
