import { NextResponse, type NextRequest } from "next/server";
import { getAuthenticatedSession } from "@/lib/auth/session";
import { getTransactionByOrderId } from "@/lib/payment/transaction-store";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ orderId: string }> }
) {
  const session = await getAuthenticatedSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { orderId } = await context.params;
  const tx = await getTransactionByOrderId(orderId, session.userId);
  if (!tx) {
    return NextResponse.json({ error: "Transaksi tidak ditemukan." }, { status: 404 });
  }

  return NextResponse.json({
    orderId: tx.merchantOrderId,
    status: tx.status,
    planPurchased: tx.planPurchased,
    amount: tx.amount,
    paidAt: tx.paidAt,
  });
}
