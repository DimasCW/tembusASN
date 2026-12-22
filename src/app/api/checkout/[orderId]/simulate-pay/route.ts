import { NextResponse, type NextRequest } from "next/server";
import { DEMO_PLAN_COOKIE, getAuthenticatedSession } from "@/lib/auth/session";
import {
  getTransactionByOrderId,
  markTransactionPaidAndActivate,
} from "@/lib/payment/transaction-store";

/**
 * Endpoint simulasi pembayaran QRIS sukses khusus mode lokal (PAYMENT_PROVIDER=mock).
 * Memungkinkan pengujian alur Checkout -> QRIS -> Aktif Otomatis -> Pembahasan Terbuka.
 */
export async function POST(
  _request: NextRequest,
  context: { params: Promise<{ orderId: string }> }
) {
  const providerMode = (process.env.PAYMENT_PROVIDER ?? "mock").toLowerCase();
  if (process.env.NODE_ENV === "production" || providerMode !== "mock") {
    return NextResponse.json(
      { error: "Simulasi bayar hanya aktif pada mode development mock." },
      { status: 403 }
    );
  }

  const session = await getAuthenticatedSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { orderId } = await context.params;
  const tx = await getTransactionByOrderId(orderId, session.userId);
  if (!tx) {
    return NextResponse.json({ error: "Transaksi tidak ditemukan." }, { status: 404 });
  }

  const result = await markTransactionPaidAndActivate(
    tx.merchantOrderId,
    `MOCK-PAID-${Date.now()}`
  );

  if (!result.activated || !result.planPurchased) {
    return NextResponse.json(
      { error: "Transaksi tidak dapat diaktifkan." },
      { status: 400 }
    );
  }

  const response = NextResponse.json({
    ok: true,
    status: "paid",
    planPurchased: result.planPurchased,
  });

  // Pada mode dev lokal tanpa Supabase, perbarui cookie status langganan agar langsung aktif
  if (session.isDemo) {
    const nextPlan =
      session.planType === "lifetime" ? "lifetime" : result.planPurchased;
    response.cookies.set(DEMO_PLAN_COOKIE, nextPlan, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
  }

  return response;
}
