import type {
  CreateInvoiceInput,
  CreateInvoiceResult,
  PaymentProvider,
} from "./types";

/**
 * Adapter simulasi QRIS untuk development lokal sebelum akun Mayar aktif.
 */
export class MockPaymentProvider implements PaymentProvider {
  readonly name = "mock" as const;

  async createInvoice(input: CreateInvoiceInput): Promise<CreateInvoiceResult> {
    const expiresAt = new Date(Date.now() + 30 * 60 * 1000).toISOString();
    return {
      provider: "mock",
      providerRef: `MOCK-${input.merchantOrderId}`,
      paymentUrl: `/checkout/${input.merchantOrderId}`,
      qrString: `SIMULASI-QRIS-TEMBUSASN|${input.merchantOrderId}|IDR${input.amount}`,
      expiresAt,
    };
  }

  async verifyWebhook(): Promise<boolean> {
    return process.env.NODE_ENV !== "production";
  }
}
