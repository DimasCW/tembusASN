import { listAllAdminTransactions } from "@/lib/admin/admin-metrics";
import { TransactionsManager } from "@/components/admin/transactions-manager";

export default async function AdminTransactionsPage() {
  const transactions = await listAllAdminTransactions();
  return <TransactionsManager initialTransactions={transactions} />;
}
