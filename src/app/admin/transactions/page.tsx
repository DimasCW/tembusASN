import { getAdminTransactionAnalytics } from "@/lib/admin/transaction-analytics";
import { siteConfig } from "@/lib/config";
import { getConfiguredStaticQris } from "@/lib/payment/transaction-store";
import { TransactionsManager } from "@/components/admin/transactions-manager";

export const dynamic = "force-dynamic";

export default async function AdminTransactionsPage() {
  const analytics = await getAdminTransactionAnalytics();
  const qrisStatus = getConfiguredStaticQris();
  const webhookSecretConfigured = Boolean(process.env.PAYMENT_NOTIFY_SECRET?.trim());
  const webhookUrl = `${siteConfig.url.replace(/\/+$/, "")}/api/webhooks/payment/qris-notify`;

  return (
    <TransactionsManager
      initialAnalytics={analytics}
      qrisConfig={{
        configured: qrisStatus.configured,
        merchantName: qrisStatus.merchantName,
        merchantCity: qrisStatus.merchantCity,
        webhookSecretConfigured,
        webhookUrl,
      }}
    />
  );
}
