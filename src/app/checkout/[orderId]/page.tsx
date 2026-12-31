import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import QRCode from "qrcode";
import { ArrowLeft } from "lucide-react";
import { BrandLogo } from "@/components/ui/brand-logo";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { getAuthenticatedSession } from "@/lib/auth/session";
import { getTransactionByOrderId } from "@/lib/payment/transaction-store";
import { inspectQrisPayload, isEmvQrisString } from "@/lib/payment/qris-dynamic";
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

  let qrImageDataUrl: string | null = null;
  let qrisMerchantName: string | null = null;

  if (tx.qrString && isEmvQrisString(tx.qrString)) {
    const info = inspectQrisPayload(tx.qrString);
    qrisMerchantName = info.merchantName;
    try {
      qrImageDataUrl = await QRCode.toDataURL(tx.qrString, {
        errorCorrectionLevel: "M",
        margin: 2,
        width: 360,
        color: {
          dark: "#0F172A",
          light: "#FFFFFF",
        },
      });
    } catch {
      qrImageDataUrl = null;
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 text-[#0F172A] dark:bg-[#0C0F14] dark:text-[#F8FAFC]">
      <header className="border-b border-slate-200 bg-white/92 backdrop-blur-md dark:border-white/[0.08] dark:bg-[#0C0F14]/92">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
          <BrandLogo href="/dashboard" />
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Kembali ke Dashboard
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
        <CheckoutWorkspace
          orderId={tx.merchantOrderId}
          provider={tx.provider}
          planPurchased={tx.planPurchased}
          amount={tx.amount}
          initialStatus={tx.status}
          paymentUrl={tx.paymentUrl}
          qrString={tx.qrString}
          qrImageDataUrl={qrImageDataUrl}
          qrisMerchantName={qrisMerchantName}
          expiresAt={tx.expiresAt}
          userEmail={session.email}
          referralCode={myRefCode}
        />
      </main>
    </div>
  );
}
