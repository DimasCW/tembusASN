import type {
  CreateInvoiceInput,
  CreateInvoiceResult,
  PaymentProvider,
} from "./types";

/**
 * Adapter Payment Gateway Mayar (QRIS Individu / Perorangan).
 * Aktifkan dengan mengisi PAYMENT_PROVIDER=mayar dan MAYAR_API_KEY di .env.
 */
export class MayarPaymentProvider implements PaymentProvider {
  readonly name = "mayar" as const;

  private get apiKey(): string {
    const key = process.env.MAYAR_API_KEY;
    if (!key) {
      throw new Error("MAYAR_API_KEY belum dikonfigurasi di environment.");
    }
    return key;
  }

  private get baseUrl(): string {
    return process.env.MAYAR_API_BASE_URL ?? "https://api.mayar.id/hl/v1";
  }

  async createInvoice(input: CreateInvoiceInput): Promise<CreateInvoiceResult> {
    const expiredAt = new Date(Date.now() + 60 * 60 * 1000).toISOString();

    const response = await fetch(`${this.baseUrl}/payment/create`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name: input.customerName || "Peserta TembusASN",
        email: input.customerEmail,
        amount: input.amount,
        description:
          input.planId === "lifetime"
            ? "TembusASN Premium Selamanya"
            : "TembusASN Premium 1 Tahun",
        redirectUrl: input.redirectUrl,
        expiredAt,
        extraData: {
          merchantOrderId: input.merchantOrderId,
          planId: input.planId,
        },
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Gagal membuat transaksi Mayar: ${errorText}`);
    }

    const payload = (await response.json()) as {
      data?: { id?: string; transactionId?: string; link?: string };
    };

    const providerRef =
      payload.data?.id ?? payload.data?.transactionId ?? input.merchantOrderId;
    const paymentUrl = payload.data?.link ?? input.redirectUrl;

    return {
      provider: "mayar",
      providerRef,
      paymentUrl,
      expiresAt: expiredAt,
    };
  }

  async verifyWebhook(headers: Headers): Promise<boolean> {
    const expectedSecret = process.env.MAYAR_WEBHOOK_SECRET;
    if (!expectedSecret) return false;
    const incomingToken =
      headers.get("x-callback-token") ?? headers.get("x-mayar-token") ?? "";
    return incomingToken === expectedSecret;
  }
}
