import { NextResponse, type NextRequest } from "next/server";
import { getAuthenticatedSession } from "@/lib/auth/session";
import { createCheckoutTransaction } from "@/lib/payment/transaction-store";
import type { PaidPlanId } from "@/lib/payment";

export async function POST(request: NextRequest) {
  const session = await getAuthenticatedSession();
  if (!session) {
    return NextResponse.json(
      { error: "Silakan login terlebih dahulu untuk melanjutkan." },
      { status: 401 }
    );
  }

  const body = (await request.json().catch(() => ({}))) as { planId?: string };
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
    const origin = new URL(request.url).origin;
    const tx = await createCheckoutTransaction({
      userId: session.userId,
      userEmail: session.email,
      userName: session.fullName,
      currentPlan: session.planType,
      planId: body.planId as PaidPlanId,
      origin,
    });

    return NextResponse.json({
      orderId: tx.merchantOrderId,
      provider: tx.provider,
      checkoutUrl: `/checkout/${tx.merchantOrderId}`,
      paymentUrl: tx.paymentUrl,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Gagal membuat invoice pembayaran.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
