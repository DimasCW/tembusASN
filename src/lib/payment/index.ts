import { MayarPaymentProvider } from "./mayar";
import { MockPaymentProvider } from "./mock";
import type { PaymentProvider } from "./types";

export function getPaymentProvider(): PaymentProvider {
  const mode = (process.env.PAYMENT_PROVIDER ?? "mock").toLowerCase();
  if (mode === "mayar") {
    return new MayarPaymentProvider();
  }
  return new MockPaymentProvider();
}

export * from "./types";
