import { NextResponse, type NextRequest } from "next/server";
import { MayarPaymentProvider } from "@/lib/payment/mayar";
import { markTransactionPaidAndActivate } from "@/lib/payment/transaction-store";

interface MayarWebhookPayload {
  event?: string;
  data?: {
    id?: string;
    transactionId?: string;
    status?: string;
    extraData?: {
      merchantOrderId?: string;
    };
  };
}

/**
 * Webhook penerima notifikasi pembayaran otomatis dari Mayar QRIS.
 * Daftarkan endpoint ini di Dashboard Mayar: https://domainmu.com/api/webhooks/payment/mayar
 */
export async function POST(request: NextRequest) {
  const rawBody = await request.text();
  const mayar = new MayarPaymentProvider();

  const verified = await mayar.verifyWebhook(request.headers);
  if (!verified) {
    return NextResponse.json({ error: "Invalid webhook token" }, { status: 401 });
  }

  let payload: MayarWebhookPayload;
  try {
    payload = JSON.parse(rawBody) as MayarWebhookPayload;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const eventName = (payload.event ?? "").toLowerCase();
  const status = (payload.data?.status ?? "").toUpperCase();
  const isPaidEvent =
    eventName === "payment.received" || status === "SUCCESS" || status === "PAID";

  if (!isPaidEvent) {
    return NextResponse.json({ ok: true, ignored: true });
  }

  const merchantOrderId = payload.data?.extraData?.merchantOrderId;
  if (!merchantOrderId) {
    return NextResponse.json(
      { error: "merchantOrderId tidak ditemukan di extraData" },
      { status: 400 }
    );
  }

  const providerRef = payload.data?.transactionId ?? payload.data?.id ?? null;
  const result = await markTransactionPaidAndActivate(merchantOrderId, providerRef);

  return NextResponse.json({
    ok: true,
    activated: result.activated,
    merchantOrderId,
  });
}
