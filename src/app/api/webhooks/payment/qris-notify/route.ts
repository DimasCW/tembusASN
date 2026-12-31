import { timingSafeEqual } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { parsePaymentNotification } from "@/lib/payment/notification-parser";
import {
  getConfiguredStaticQris,
  matchAndActivateByNotificationAmount,
} from "@/lib/payment/transaction-store";

function secretsMatch(provided: string | null | undefined, expected: string): boolean {
  if (!provided) return false;
  const a = Buffer.from(provided.trim(), "utf8");
  const b = Buffer.from(expected.trim(), "utf8");
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

async function parseIncomingBody(request: NextRequest): Promise<{
  title?: string;
  text?: string;
  app?: string;
  amount?: string | number;
  secret?: string;
}> {
  const contentType = (request.headers.get("content-type") ?? "").toLowerCase();
  const raw = await request.text();
  if (!raw.trim()) return {};

  if (contentType.includes("application/json")) {
    try {
      const json = JSON.parse(raw) as Record<string, unknown>;
      return {
        title: typeof json.title === "string" ? json.title : undefined,
        text:
          typeof json.text === "string"
            ? json.text
            : typeof json.message === "string"
              ? json.message
              : typeof json.body === "string"
                ? json.body
                : undefined,
        app:
          typeof json.app === "string"
            ? json.app
            : typeof json.source === "string"
              ? json.source
              : undefined,
        amount:
          typeof json.amount === "number" || typeof json.amount === "string"
            ? json.amount
            : undefined,
        secret: typeof json.secret === "string" ? json.secret : undefined,
      };
    } catch {
      return { text: raw };
    }
  }

  if (contentType.includes("application/x-www-form-urlencoded")) {
    const params = new URLSearchParams(raw);
    return {
      title: params.get("title") ?? undefined,
      text: params.get("text") ?? params.get("message") ?? params.get("body") ?? undefined,
      app: params.get("app") ?? params.get("source") ?? undefined,
      amount: params.get("amount") ?? undefined,
      secret: params.get("secret") ?? undefined,
    };
  }

  // Plain text fallback (MacroDroid HTTP POST body sederhana)
  return { text: raw };
}

/**
 * Cek cepat apakah endpoint webhook GoPay Merchant / MacroDroid aktif.
 */
export async function GET() {
  const qris = getConfiguredStaticQris();
  return NextResponse.json({
    ok: true,
    endpoint: "/api/webhooks/payment/qris-notify",
    secretConfigured: Boolean(process.env.PAYMENT_NOTIFY_SECRET?.trim()),
    qrisConfigured: qris.configured,
    merchantName: qris.merchantName,
  });
}

/**
 * Webhook penerima notifikasi otomatis dari MacroDroid (HP Admin)
 * saat GoPay Merchant / BRImo / BNI menerima pembayaran QRIS masuk.
 *
 * Contoh HTTP POST dari MacroDroid:
 *   URL: https://tembusasn.my.id/api/webhooks/payment/qris-notify
 *   Header: x-notify-secret: <PAYMENT_NOTIFY_SECRET>
 *   Body (JSON): {"app":"gopay_merchant","title":"[not_title]","text":"[notification]"}
 */
export async function POST(request: NextRequest) {
  const expectedSecret = (process.env.PAYMENT_NOTIFY_SECRET ?? "").trim();
  if (!expectedSecret) {
    return NextResponse.json(
      { error: "PAYMENT_NOTIFY_SECRET belum diatur di environment server." },
      { status: 503 }
    );
  }

  const body = await parseIncomingBody(request);
  const authHeader = request.headers.get("authorization") ?? "";
  const bearerToken = authHeader.toLowerCase().startsWith("bearer ")
    ? authHeader.slice(7).trim()
    : null;
  const headerSecret = request.headers.get("x-notify-secret");
  const querySecret = request.nextUrl.searchParams.get("secret");

  const providedSecret = headerSecret ?? bearerToken ?? body.secret ?? querySecret;
  if (!secretsMatch(providedSecret, expectedSecret)) {
    return NextResponse.json({ error: "Secret webhook tidak valid." }, { status: 401 });
  }

  const parsed = parsePaymentNotification({
    title: body.title,
    text: body.text,
    app: body.app,
    amount: body.amount,
  });

  if (!parsed.ok || parsed.amount === null) {
    return NextResponse.json({
      ok: true,
      ignored: true,
      isOutgoing: parsed.isIgnoredOutgoing,
      reason: parsed.reason ?? "Notifikasi tidak berisi nominal pembayaran masuk.",
    });
  }

  try {
    const match = await matchAndActivateByNotificationAmount({
      amount: parsed.amount,
      source: parsed.source,
    });

    return NextResponse.json({
      ok: true,
      parsedAmount: parsed.amount,
      matched: match.matched,
      activated: match.activated,
      ambiguous: match.ambiguous ?? false,
      merchantOrderId: match.merchantOrderId ?? null,
      planPurchased: match.planPurchased ?? null,
      reason: match.reason ?? null,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Terjadi kesalahan saat mencocokkan pembayaran.",
      },
      { status: 500 }
    );
  }
}
