import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { BrandLogo } from "@/components/ui/brand-logo";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { getAuthenticatedSession } from "@/lib/auth/session";
import { getTransactionByOrderId } from "@/lib/payment/transaction-store";
import { ensureUserReferralCode } from "@/lib/referral/referral-store";
import { CheckoutWorkspace } from "@/components/checkout/checkout-workspace";

interface CheckoutPageProps {
  params: Promise<{ orderId: string }>;
}

export default async function CheckoutPage({ params }: CheckoutPageProps) {
  const { orderId } = await params;

  const session = await getAuthenticatedSession();
  if (!session) {
    redirect(`/login?next=${encodeURIComponent(`/checkout/${orderId}`)}`);
  }

  const [tx, myRefCode] = await Promise.all([
    getTransactionByOrderId(orderId, session.userId),
    ensureUserReferralCode({
      userId: session.userId,
      fullName: session.fullName,
      email: session.email,
    }),
  ]);
  if (!tx) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-[#0A0A0C]">
      <header className="border-b border-white/[0.08] bg-[#0A0A0C]/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
          <BrandLogo href="/dashboard" />
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#9A9AA6] hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Kembali ke Dashboard
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <CheckoutWorkspace
          orderId={tx.merchantOrderId}
          provider={tx.provider}
          planPurchased={tx.planPurchased}
          amount={tx.amount}
          initialStatus={tx.status}
          paymentUrl={tx.paymentUrl}
          qrString={tx.qrString}
          expiresAt={tx.expiresAt}
          userEmail={session.email}
          referralCode={myRefCode}
        />
      </main>
    </div>
  );
}
