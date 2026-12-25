"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Clock, Loader2, ShieldAlert } from "lucide-react";
import { formatRupiah } from "@/lib/config";
import type { StoredTransaction } from "@/lib/payment/transaction-store";

interface TransactionsManagerProps {
  initialTransactions: StoredTransaction[];
}

export function TransactionsManager({
  initialTransactions,
}: TransactionsManagerProps) {
  const router = useRouter();
  const [transactions, setTransactions] = useState(initialTransactions);
  const [busyOrder, setBusyOrder] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const paidRevenue = transactions
    .filter((t) => t.status === "paid")
    .reduce((sum, t) => sum + t.amount, 0);

  async function handleManualActivate(orderId: string) {
    setBusyOrder(orderId);
    setNotice(null);
    try {
      const res = await fetch(
        `/api/admin/transactions/${encodeURIComponent(orderId)}/activate`,
        { method: "POST" }
      );
      if (res.ok) {
        setTransactions((prev) =>
          prev.map((tx) =>
            tx.merchantOrderId === orderId
              ? { ...tx, status: "paid", paidAt: new Date().toISOString() }
              : tx
          )
        );
        setNotice(`Transaksi ${orderId} berhasil diaktifkan secara manual.`);
        router.refresh();
      }
    } finally {
      setBusyOrder(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-[#A78BFA]">
            Keuangan &amp; Aktivasi
          </p>
          <h1 className="mt-1 text-2xl font-bold text-white">Transaksi Pembayaran Masuk</h1>
          <p className="mt-1 text-sm text-[#9A9AA6]">
            Pantau pembayaran paket 1 Tahun (Rp 15.000) &amp; Selamanya (Rp 35.000) via transfer
            bank BRI/BNI beserta tombol aktivasi manual.
          </p>
        </div>

        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-right">
          <div className="text-[10px] uppercase tracking-wider text-emerald-200/80">
            Total Lunas
          </div>
          <div className="font-mono text-lg font-extrabold text-emerald-300">
            {formatRupiah(paidRevenue)}
          </div>
        </div>
      </div>

      {notice && (
        <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-200">
          {notice}
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#121215]">
        {transactions.length === 0 ? (
          <div className="px-6 py-14 text-center text-xs text-[#8C8C9A]">
            Belum ada transaksi pembayaran yang tercatat.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-white/[0.08] bg-[#0E0E12] text-[11px] uppercase tracking-wider text-[#787886]">
                <tr>
                  <th className="px-5 py-3.5">Invoice</th>
                  <th className="px-4 py-3.5">Peserta</th>
                  <th className="px-4 py-3.5">Paket</th>
                  <th className="px-4 py-3.5">Nominal</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Aksi Admin</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {transactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-white/[0.02]">
                    <td className="px-5 py-4">
                      <div className="font-mono font-semibold text-white">
                        {tx.merchantOrderId}
                      </div>
                      <div className="mt-0.5 text-[11px] text-[#7A7A88]">
                        {tx.provider.toUpperCase()} •{" "}
                        {new Date(tx.createdAt).toLocaleString("id-ID", {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}
                      </div>
                    </td>
                    <td className="px-4 py-4 text-[#D4D4E0]">{tx.userEmail || tx.userId}</td>
                    <td className="px-4 py-4 text-white">
                      {tx.planPurchased === "lifetime" ? "Selamanya" : "1 Tahun"}
                    </td>
                    <td className="px-4 py-4 font-mono font-semibold text-white">
                      {formatRupiah(tx.amount)}
                    </td>
                    <td className="px-4 py-4">
                      {tx.status === "paid" ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                          <CheckCircle2 className="h-3 w-3" />
                          Lunas
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-300">
                          <Clock className="h-3 w-3" />
                          Pending
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-4 text-right">
                      {tx.status === "pending" ? (
                        <button
                          type="button"
                          disabled={busyOrder === tx.merchantOrderId}
                          onClick={() => void handleManualActivate(tx.merchantOrderId)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/35 bg-amber-500/15 px-3 py-1.5 text-xs font-semibold text-amber-200 hover:bg-amber-500/25 disabled:opacity-50"
                        >
                          {busyOrder === tx.merchantOrderId ? (
                            <Loader2 className="h-3 w-3 animate-spin" />
                          ) : (
                            <ShieldAlert className="h-3 w-3" />
                          )}
                          Aktivasi Manual
                        </button>
                      ) : (
                        <span className="text-[11px] text-[#6E6E7C]">Terverifikasi</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
