export type PaidPlanId = "yearly" | "lifetime";

export interface CreateInvoiceInput {
  merchantOrderId: string;
  planId: PaidPlanId;
  amount: number;
  customerName: string;
  customerEmail: string;
  redirectUrl: string;
}

export interface CreateInvoiceResult {
  provider: "mock" | "mayar";
  providerRef: string;
  paymentUrl: string;
  qrString?: string;
  expiresAt: string;
}

export interface PaymentProvider {
  readonly name: "mock" | "mayar";
  createInvoice(input: CreateInvoiceInput): Promise<CreateInvoiceResult>;
  verifyWebhook(headers: Headers, rawBody: string): Promise<boolean>;
}
