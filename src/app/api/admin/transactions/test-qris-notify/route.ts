import { NextResponse, type NextRequest } from "next/server";
import { getAuthenticatedSession } from "@/lib/auth/session";
import { parsePaymentNotification } from "@/lib/payment/notification-parser";
import { matchAndActivateByNotificationAmount } from "@/lib/payment/transaction-store";

/**
 * Endpoint khusus Admin untuk menguji parsing & pencocokan notifikasi GoPay Merchant / MacroDroid
 * langsung dari halaman /admin/transactions.
 */
export async function POST(request: NextRequest) {
  const session = await getAuthenticatedSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Khusus admin." }, { status: 403 });
  }

  const body = (await request.json().catch(() => ({}))) as {
    title?: string;
    text?: string;
    app?: string;
    dryRun?: boolean;
  };

  const parsed = parsePaymentNotification({
    title: body.title ?? "",
    text: body.text ?? "",
    app: body.app ?? "gopay_merchant",
  });

  if (!parsed.ok || parsed.amount === null) {
    return NextResponse.json({
      ok: false,
      parsed,
      reason: parsed.reason ?? "Nominal Rupiah tidak terbaca dari teks notifikasi.",
    });
  }

  try {
    const result = await matchAndActivateByNotificationAmount({
      amount: parsed.amount,
      source: parsed.source,
      dryRun: body.dryRun !== false,
    });

    return NextResponse.json({
      ok: true,
      parsed,
      result,
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        parsed,
        reason: err instanceof Error ? err.message : "Gagal memeriksa invoice.",
      },
      { status: 500 }
    );
  }
}
