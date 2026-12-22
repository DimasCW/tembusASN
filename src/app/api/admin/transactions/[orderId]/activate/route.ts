import { NextResponse, type NextRequest } from "next/server";
import { getAuthenticatedSession } from "@/lib/auth/session";
import { markTransactionPaidAndActivate } from "@/lib/payment/transaction-store";

/**
 * Aktivasi manual darurat oleh Admin jika terjadi kendala webhook pembayaran peserta.
 */
export async function POST(
  _request: NextRequest,
  context: { params: Promise<{ orderId: string }> }
) {
  const session = await getAuthenticatedSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Akses khusus Admin." }, { status: 403 });
  }

  const { orderId } = await context.params;
  const result = await markTransactionPaidAndActivate(
    orderId,
    `ADMIN-MANUAL-${Date.now()}`
  );

  if (!result.activated) {
    return NextResponse.json(
      { error: "Transaksi tidak ditemukan atau sudah tidak pending." },
      { status: 400 }
    );
  }

  return NextResponse.json({
    ok: true,
    orderId,
    planPurchased: result.planPurchased,
  });
}
