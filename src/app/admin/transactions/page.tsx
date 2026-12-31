import { listAllAdminTransactions } from "@/lib/admin/admin-metrics";
import { siteConfig } from "@/lib/config";
import { getConfiguredStaticQris } from "@/lib/payment/transaction-store";
import { TransactionsManager } from "@/components/admin/transactions-manager";

export default async function AdminTransactionsPage() {
  const transactions = await listAllAdminTransactions();
  const qrisStatus = getConfiguredStaticQris();
  const webhookSecretConfigured = Boolean(process.env.PAYMENT_NOTIFY_SECRET?.trim());
  const webhookUrl = `${siteConfig.url.replace(/\/+$/, "")}/api/webhooks/payment/qris-notify`;

  return (
    <TransactionsManager
      initialTransactions={transactions}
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
