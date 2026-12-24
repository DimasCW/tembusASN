"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Banknote,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Gift,
  Loader2,
  Users,
  XCircle,
} from "lucide-react";
import { formatRupiah } from "@/lib/config";
import type { ReferralWithdrawalRow } from "@/lib/referral/referral-store";

interface AdminReferralsManagerProps {
  initialWithdrawals: ReferralWithdrawalRow[];
  totalPendingPayout: number;
  totalPaidPayout: number;
  totalCreditedCommissions: number;
  totalConvertedReferrals: number;
}

export function AdminReferralsManager({
  initialWithdrawals,
  totalPendingPayout,
  totalPaidPayout,
  totalCreditedCommissions,
  totalConvertedReferrals,
}: AdminReferralsManagerProps) {
  const router = useRouter();
  const [rows, setRows] = useState<ReferralWithdrawalRow[]>(initialWithdrawals);
  const [filter, setFilter] = useState<"pending" | "all">("pending");
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const visibleRows = useMemo(() => {
    if (filter === "pending") return rows.filter((r) => r.status === "pending");
    return rows;
  }, [rows, filter]);

  const pendingCount = rows.filter((r) => r.status === "pending").length;

  async function handleAction(id: string, action: "paid" | "rejected") {
    setProcessingId(id);
    try {
      const res = await fetch(`/api/admin/referrals/${encodeURIComponent(id)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          adminNote:
            action === "paid"
              ? "Sudah ditransfer Admin"
              : "Ditolak Admin — saldo dikembalikan",
        }),
      });
      if (res.ok) {
        setRows((prev) =>
          prev.map((r) =>
            r.id === id
              ? {
                  ...r,
                  status: action,
                  processedAt: new Date().toISOString(),
                }
              : r
          )
        );
        router.refresh();
      }
    } finally {
      setProcessingId(null);
    }
  }

  async function copyAccount(id: string, val: string) {
    try {
      await navigator.clipboard.writeText(val);
      setCopiedId(id);
      setTimeout(() => setCopiedId((p) => (p === id ? null : p)), 1500);
    } catch {
      // ignore
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-medium uppercase tracking-wider text-emerald-300">
          Afiliasi &amp; Pencairan Komisi
        </p>
        <h1 className="mt-1 text-2xl font-bold text-white">Manajemen Referral &amp; Pencairan</h1>
        <p className="mt-1 text-sm text-[#9A9AA6]">
          Proses pengajuan pencairan tunai referral (minimal Rp 25.000) dan pantau penukaran saldo
          menjadi paket Premium.
        </p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          {
            label: "Antrean Cair Tunai",
            value: formatRupiah(totalPendingPayout),
            sub: `${pendingCount} pengajuan menunggu`,
            icon: Clock,
            accent: "text-amber-300",
          },
          {
            label: "Total Sudah Cair / Tukar",
            value: formatRupiah(totalPaidPayout),
            sub: "Tunai + tukar paket",
            icon: Banknote,
            accent: "text-emerald-300",
          },
          {
            label: "Total Komisi Terkredit",
            value: formatRupiah(totalCreditedCommissions),
            sub: "Dari invoice lunas",
            icon: Gift,
            accent: "text-[#00D2FF]",
          },
          {
            label: "Transaksi Referral Lunas",
            value: `${totalConvertedReferrals}x`,
            sub: "Konversi link referral",
            icon: Users,
            accent: "text-[#A78BFA]",
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-2xl border border-white/[0.08] bg-[#121215] p-4"
            >
              <div className="flex items-center justify-between text-xs text-[#8C8C9A]">
                <span>{card.label}</span>
                <Icon className={`h-4 w-4 ${card.accent}`} />
              </div>
              <div className={`mt-2.5 font-mono text-xl font-bold ${card.accent}`}>
                {card.value}
              </div>
              <div className="mt-1 text-[11px] text-[#787886]">{card.sub}</div>
            </div>
          );
        })}
      </div>

      {/* Filter Bar */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setFilter("pending")}
          className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
            filter === "pending"
              ? "border-amber-400/50 bg-amber-500/15 text-amber-200"
              : "border-white/[0.08] bg-[#121215] text-[#9A9AA6] hover:text-white"
          }`}
        >
          Menunggu Transfer ({pendingCount})
        </button>
        <button
          type="button"
          onClick={() => setFilter("all")}
          className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
            filter === "all"
              ? "border-[#00D2FF]/50 bg-[#00D2FF]/15 text-[#7DE2FF]"
              : "border-white/[0.08] bg-[#121215] text-[#9A9AA6] hover:text-white"
          }`}
        >
          Semua Riwayat ({rows.length})
        </button>
      </div>

      {/* List */}
      {visibleRows.length === 0 ? (
        <div className="rounded-2xl border border-white/[0.08] bg-[#121215] p-10 text-center text-sm text-[#9A9AA6]">
          Tidak ada pengajuan pencairan pada filter ini.
        </div>
      ) : (
        <div className="space-y-3">
          {visibleRows.map((row) => (
            <div
              key={row.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-white/[0.08] bg-[#121215] p-4 sm:flex-row sm:items-center"
            >
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-bold text-white">{row.userName}</span>
                  <span className="text-xs text-[#8C8C9A]">({row.userEmail})</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      row.status === "paid"
                        ? "bg-emerald-500/15 text-emerald-300"
                        : row.status === "pending"
                          ? "bg-amber-500/15 text-amber-300"
                          : "bg-rose-500/15 text-rose-300"
                    }`}
                  >
                    {row.status === "paid"
                      ? "Selesai"
                      : row.status === "pending"
                        ? "Menunggu Transfer"
                        : "Ditolak"}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs text-[#C8C8D4]">
                  <span className="font-mono text-sm font-extrabold text-[#7DE2FF]">
                    {formatRupiah(row.amount)}
                  </span>
                  <span>•</span>
                  <span className="font-semibold text-white">{row.payoutChannel}</span>
                  <button
                    type="button"
                    onClick={() => void copyAccount(row.id, row.accountNumber)}
                    className="inline-flex items-center gap-1 rounded bg-white/[0.06] px-2 py-0.5 font-mono text-[11px] text-white hover:bg-white/[0.12]"
                  >
                    {row.accountNumber}
                    {copiedId === row.id ? (
                      <Check className="h-3 w-3 text-emerald-400" />
                    ) : (
                      <Copy className="h-3 w-3 text-[#9A9AA6]" />
                    )}
                  </button>
                  <span className="text-[#9A9AA6]">a.n. {row.accountName}</span>
                </div>

                <p className="text-[11px] text-[#787886]">
                  Diajukan {new Date(row.createdAt).toLocaleString("id-ID")}
                </p>
              </div>

              {row.status === "pending" && (
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    disabled={processingId === row.id}
                    onClick={() => void handleAction(row.id, "paid")}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-bold text-[#05180E] hover:bg-emerald-400 disabled:opacity-50"
                  >
                    {processingId === row.id ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <CheckCircle2 className="h-3.5 w-3.5" />
                    )}
                    Tandai Ditransfer
                  </button>
                  <button
                    type="button"
                    disabled={processingId === row.id}
                    onClick={() => void handleAction(row.id, "rejected")}
                    className="inline-flex items-center gap-1 rounded-xl border border-rose-500/35 bg-rose-500/12 px-3 py-2 text-xs font-semibold text-rose-300 hover:bg-rose-500/20 disabled:opacity-50"
                  >
                    <XCircle className="h-3.5 w-3.5" />
                    Tolak
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
