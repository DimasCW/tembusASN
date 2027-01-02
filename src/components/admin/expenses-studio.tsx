"use client";

import { useMemo, useState } from "react";
import {
  Calculator,
  CheckCircle2,
  Edit3,
  Loader2,
  Plus,
  Receipt,
  Repeat,
  Scale,
  Trash2,
  X,
} from "lucide-react";
import { formatRupiah, siteConfig } from "@/lib/config";
import {
  EXPENSE_CATEGORIES,
  type AdminExpenseItem,
  type ExpenseCategory,
} from "@/lib/admin/expenses-types";
import {
  formatCompactRupiah,
  RadialGauge,
} from "@/components/admin/transactions-charts";

interface ExpensesStudioProps {
  expenses: AdminExpenseItem[];
  allTimeGrossRevenue: number;
  allTimeCreditedCommissions: number;
  todayWibDate: string;
  onExpensesChange: (nextExpenses: AdminExpenseItem[]) => void;
}

const QUICK_PRESETS: Array<{
  label: string;
  title: string;
  category: ExpenseCategory;
  isRecurring: boolean;
}> = [
  {
    label: "Domain .my.id",
    title: "Perpanjangan Domain tembusasn.my.id",
    category: "server_domain",
    isRecurring: false,
  },
  {
    label: "Server / Hosting",
    title: "Biaya Server / Vercel / Supabase",
    category: "server_domain",
    isRecurring: true,
  },
  {
    label: "Iklan / Ads",
    title: "Budget Iklan Promosi (Meta / TikTok / Threads)",
    category: "ads_marketing",
    isRecurring: false,
  },
  {
    label: "AI & Tools",
    title: "Langganan AI / Software Tools",
    category: "tools_ai",
    isRecurring: true,
  },
  {
    label: "Konten & Desain",
    title: "Biaya Produksi Konten / Desain",
    category: "content_design",
    isRecurring: false,
  },
  {
    label: "Operasional QRIS",
    title: "Kuota / Operasional HP MacroDroid",
    category: "operational",
    isRecurring: true,
  },
];

const CATEGORY_MAP = new Map(EXPENSE_CATEGORIES.map((c) => [c.id, c]));

export function ExpensesStudio({
  expenses,
  allTimeGrossRevenue,
  allTimeCreditedCommissions,
  todayWibDate,
  onExpensesChange,
}: ExpensesStudioProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<ExpenseCategory>("ads_marketing");
  const [amountInput, setAmountInput] = useState("");
  const [date, setDate] = useState(todayWibDate);
  const [note, setNote] = useState("");
  const [isRecurring, setIsRecurring] = useState(false);

  const [categoryFilter, setCategoryFilter] = useState<"all" | ExpenseCategory>("all");
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const summary = useMemo(() => {
    const totalExpenses = expenses.reduce((s, e) => s + e.amount, 0);
    const recurringMonthly = expenses
      .filter((e) => e.isRecurring)
      .reduce((s, e) => s + e.amount, 0);
    const oneTimeCapital = totalExpenses - recurringMonthly;

    const revenueAfterComm = allTimeGrossRevenue - allTimeCreditedCommissions;
    const netProfit = revenueAfterComm - totalExpenses;
    const isProfitable = netProfit >= 0;

    const bepProgressPct =
      totalExpenses > 0
        ? Math.min(100, Math.round((Math.max(0, revenueAfterComm) / totalExpenses) * 1000) / 10)
        : allTimeGrossRevenue > 0
          ? 100
          : 0;

    const roiPct =
      totalExpenses > 0
        ? Math.round((netProfit / totalExpenses) * 1000) / 10
        : null;

    const shortfall = Math.max(0, totalExpenses - Math.max(0, revenueAfterComm));
    const needLifetime = Math.ceil(shortfall / siteConfig.plans.lifetime.price);
    const needYearly = Math.ceil(shortfall / siteConfig.plans.yearly.price);

    const byCategory = EXPENSE_CATEGORIES.map((cat) => {
      const items = expenses.filter((e) => e.category === cat.id);
      const total = items.reduce((s, e) => s + e.amount, 0);
      const pct =
        totalExpenses > 0 ? Math.round((total / totalExpenses) * 1000) / 10 : 0;
      return {
        ...cat,
        count: items.length,
        total,
        pct,
      };
    }).sort((a, b) => b.total - a.total);

    return {
      totalExpenses,
      recurringMonthly,
      oneTimeCapital,
      revenueAfterComm,
      netProfit,
      isProfitable,
      bepProgressPct,
      roiPct,
      shortfall,
      needLifetime,
      needYearly,
      byCategory,
    };
  }, [expenses, allTimeGrossRevenue, allTimeCreditedCommissions]);

  const filteredExpenses = useMemo(() => {
    if (categoryFilter === "all") return expenses;
    return expenses.filter((e) => e.category === categoryFilter);
  }, [expenses, categoryFilter]);

  function resetForm() {
    setEditingId(null);
    setTitle("");
    setCategory("ads_marketing");
    setAmountInput("");
    setDate(todayWibDate);
    setNote("");
    setIsRecurring(false);
  }

  function startEdit(item: AdminExpenseItem) {
    setEditingId(item.id);
    setTitle(item.title);
    setCategory(item.category);
    setAmountInput(String(item.amount));
    setDate(item.date);
    setNote(item.note ?? "");
    setIsRecurring(item.isRecurring);
    setFeedback(null);
  }

  function applyPreset(preset: (typeof QUICK_PRESETS)[number]) {
    setEditingId(null);
    setTitle(preset.title);
    setCategory(preset.category);
    setIsRecurring(preset.isRecurring);
    setFeedback(null);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);

    const parsedAmount = Number(amountInput.replace(/[^\d]/g, ""));
    if (!title.trim()) {
      setFeedback({ type: "error", text: "Isi dulu nama modal / pengeluaran." });
      return;
    }
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setFeedback({ type: "error", text: "Nominal harus angka lebih dari Rp 0." });
      return;
    }

    setSaving(true);
    try {
      const endpoint = editingId
        ? `/api/admin/expenses/${encodeURIComponent(editingId)}`
        : "/api/admin/expenses";
      const method = editingId ? "PATCH" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          date,
          title: title.trim(),
          category,
          amount: parsedAmount,
          note: note.trim() || null,
          isRecurring,
        }),
      });

      const json = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        expense?: AdminExpenseItem;
        error?: string;
      };

      if (!res.ok || !json.expense) {
        setFeedback({
          type: "error",
          text: json.error ?? "Gagal menyimpan data modal.",
        });
        return;
      }

      const saved = json.expense;
      const nextList = editingId
        ? expenses.map((item) => (item.id === saved.id ? saved : item))
        : [saved, ...expenses];

      nextList.sort((a, b) => {
        const byDate = b.date.localeCompare(a.date);
        return byDate !== 0 ? byDate : b.createdAt.localeCompare(a.createdAt);
      });

      onExpensesChange(nextList);
      setFeedback({
        type: "success",
        text: editingId
          ? `Perubahan "${saved.title}" (${formatRupiah(saved.amount)}) tersimpan.`
          : `Modal "${saved.title}" (${formatRupiah(saved.amount)}) berhasil dicatat ke cloud.`,
      });
      resetForm();
    } catch {
      setFeedback({
        type: "error",
        text: "Koneksi terputus saat menyimpan data modal.",
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    setDeletingId(id);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/expenses/${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        setFeedback({ type: "error", text: "Gagal menghapus catatan modal." });
        return;
      }
      onExpensesChange(expenses.filter((item) => item.id !== id));
      if (editingId === id) resetForm();
      setConfirmDeleteId(null);
      setFeedback({ type: "success", text: "Catatan modal berhasil dihapus." });
    } catch {
      setFeedback({ type: "error", text: "Gagal menghubungi server." });
    } finally {
      setDeletingId(null);
    }
  }

  const previewAmount = Number(amountInput.replace(/[^\d]/g, "")) || 0;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-white/[0.08] dark:bg-[#131822]">
      {/* Section Header */}
      <div className="flex flex-col justify-between gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center dark:border-white/[0.08]">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400">
            <Scale className="h-5 w-5" />
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Modal, Biaya Operasional &amp; Break-Even Point (BEP)
              </h2>
              <span
                className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold ${
                  summary.totalExpenses === 0
                    ? "bg-slate-100 text-slate-600 dark:bg-white/[0.07] dark:text-slate-300"
                    : summary.isProfitable
                      ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300"
                      : "bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300"
                }`}
              >
                {summary.totalExpenses === 0
                  ? "Belum Ada Modal Tercatat"
                  : summary.isProfitable
                    ? `SUDAH PROFIT · ROI ${summary.roiPct !== null && summary.roiPct >= 0 ? `+${summary.roiPct}%` : `${summary.roiPct}%`}`
                    : `BALIK MODAL ${summary.bepProgressPct}%`}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Catat seluruh modal (domain, server, iklan, AI/tools, dll.) — tersimpan aman di
              cloud &amp; otomatis menghitung laba/rugi bersih secara transparan.
            </p>
          </div>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* ==================================================================
         * LEFT 5 COLS: VISUAL BEP GAUGE + CLEAR ACCOUNTING FORMULA + MIX BAR
         * ================================================================ */}
        <div className="space-y-4 lg:col-span-5">
          {/* Visual BEP Progress Card */}
          <div className="rounded-2xl border border-slate-200/90 bg-slate-50/80 p-4 dark:border-white/[0.08] dark:bg-[#0D121B]">
            <div className="flex items-center gap-4">
              <RadialGauge
                percent={summary.bepProgressPct}
                size={84}
                strokeWidth={8}
                color={
                  summary.totalExpenses === 0
                    ? "#94A3B8"
                    : summary.isProfitable
                      ? "#059669"
                      : "#1D4ED8"
                }
                label={`${Math.round(summary.bepProgressPct)}%`}
                sublabel="BEP"
              />
              <div className="min-w-0 flex-1">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Status Laba / Rugi Bersih
                </div>
                <div
                  className={`mt-1 font-mono text-2xl font-extrabold tracking-tight ${
                    summary.isProfitable
                      ? "text-emerald-700 dark:text-emerald-400"
                      : "text-rose-700 dark:text-rose-400"
                  }`}
                >
                  {summary.netProfit > 0 ? "+" : ""}
                  {formatRupiah(summary.netProfit)}
                </div>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-600 dark:text-slate-300">
                  {summary.totalExpenses === 0 ? (
                    "Masukkan modal awal/iklan di form kanan untuk melihat titik balik modal (BEP)."
                  ) : summary.isProfitable ? (
                    <>
                      Modal <b>{formatRupiah(summary.totalExpenses)}</b> sudah kembali{" "}
                      <b className="text-emerald-700 dark:text-emerald-400">100%</b>. Semua
                      penjualan berikutnya murni profit!
                    </>
                  ) : (
                    <>
                      Kurang <b>{formatRupiah(summary.shortfall)}</b> lagi untuk BEP (setara{" "}
                      <b>{summary.needLifetime}</b> paket Selamanya atau{" "}
                      <b>{summary.needYearly}</b> paket 1 Tahun).
                    </>
                  )}
                </p>
              </div>
            </div>

            {/* Crystal-Clear Accounting Formula Box */}
            <div className="mt-4 space-y-1.5 rounded-xl border border-slate-200 bg-white p-3.5 text-xs dark:border-white/[0.08] dark:bg-[#131822]">
              <div className="mb-2 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <Calculator className="h-3.5 w-3.5 text-[#1D4ED8] dark:text-[#60A5FA]" />
                Rincian Hitungan Bersih (All-Time)
              </div>

              <div className="flex items-center justify-between">
                <span className="text-slate-600 dark:text-slate-300">
                  (+) Omzet Lunas Peserta Real
                </span>
                <span className="font-mono font-bold text-[#1D4ED8] dark:text-[#60A5FA]">
                  +{formatRupiah(allTimeGrossRevenue)}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-slate-600 dark:text-slate-300">
                  (−) Komisi Referral Tercairkan
                </span>
                <span className="font-mono font-semibold text-amber-700 dark:text-amber-400">
                  -{formatRupiah(allTimeCreditedCommissions)}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-slate-600 dark:text-slate-300">
                  (−) Total Modal &amp; Biaya ({expenses.length} item)
                </span>
                <span className="font-mono font-semibold text-rose-700 dark:text-rose-400">
                  -{formatRupiah(summary.totalExpenses)}
                </span>
              </div>

              <div className="my-1.5 border-t border-dashed border-slate-200 dark:border-white/[0.12]" />

              <div className="flex items-center justify-between text-sm">
                <span className="font-bold text-slate-900 dark:text-white">
                  (=) {summary.isProfitable ? "Laba Bersih (Profit)" : "Sisa Menuju BEP"}
                </span>
                <span
                  className={`font-mono font-extrabold ${
                    summary.isProfitable
                      ? "text-emerald-700 dark:text-emerald-400"
                      : "text-rose-700 dark:text-rose-400"
                  }`}
                >
                  {summary.netProfit > 0 ? "+" : ""}
                  {formatRupiah(summary.netProfit)}
                </span>
              </div>
            </div>
          </div>

          {/* Visual Category Breakdown */}
          <div className="rounded-2xl border border-slate-200/90 bg-slate-50/80 p-4 dark:border-white/[0.08] dark:bg-[#0D121B]">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                Porsi Modal per Kategori
              </h3>
              <span className="font-mono text-xs font-bold text-slate-900 dark:text-white">
                {formatRupiah(summary.totalExpenses)}
              </span>
            </div>

            {/* Proportional Stacked Bar */}
            <div className="mt-3 flex h-3 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/[0.08]">
              {summary.totalExpenses > 0 &&
                summary.byCategory
                  .filter((c) => c.total > 0)
                  .map((c) => (
                    <div
                      key={c.id}
                      style={{
                        width: `${Math.max(3, c.pct)}%`,
                        backgroundColor: c.color,
                      }}
                      title={`${c.shortLabel}: ${formatRupiah(c.total)} (${c.pct}%)`}
                      className="h-full transition-all duration-300"
                    />
                  ))}
            </div>

            <div className="mt-3 space-y-2">
              {summary.byCategory.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between gap-2 text-xs"
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: c.color }}
                    />
                    <span className="truncate font-medium text-slate-700 dark:text-slate-300">
                      {c.shortLabel}
                    </span>
                    {c.count > 0 && (
                      <span className="font-mono text-[10px] text-slate-400">
                        ({c.count})
                      </span>
                    )}
                  </div>
                  <div className="flex shrink-0 items-center gap-2 font-mono">
                    <span className="font-bold text-slate-900 dark:text-white">
                      {formatCompactRupiah(c.total)}
                    </span>
                    <span className="w-11 text-right text-[10px] text-slate-500 dark:text-slate-400">
                      {c.pct}%
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {summary.recurringMonthly > 0 && (
              <div className="mt-3 flex items-center justify-between rounded-lg border border-blue-200/80 bg-blue-50/70 px-3 py-2 text-[11px] text-[#1D4ED8] dark:border-blue-500/25 dark:bg-blue-500/10 dark:text-[#60A5FA]">
                <span className="inline-flex items-center gap-1.5 font-semibold">
                  <Repeat className="h-3.5 w-3.5" />
                  Beban Rutin Bulanan
                </span>
                <span className="font-mono font-bold">
                  {formatRupiah(summary.recurringMonthly)}/bln
                </span>
              </div>
            )}
          </div>
        </div>

        {/* ==================================================================
         * RIGHT 7 COLS: FAST INPUT FORM + CLOUD EXPENSE LEDGER
         * ================================================================ */}
        <div className="flex flex-col gap-4 lg:col-span-7">
          {/* Quick Input Form */}
          <form
            onSubmit={(e) => void handleSubmit(e)}
            className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-white/[0.08] dark:bg-[#0D121B]"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-bold text-slate-900 dark:text-white">
                {editingId ? "Edit Catatan Modal / Pengeluaran" : "+ Catat Modal / Pengeluaran Baru"}
              </div>
              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                  Batal Edit
                </button>
              )}
            </div>

            {/* 1-Click Preset Chips */}
            {!editingId && (
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {QUICK_PRESETS.map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => applyPreset(p)}
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 transition-colors hover:border-[#1D4ED8] hover:text-[#1D4ED8] dark:border-white/[0.09] dark:bg-[#131822] dark:text-slate-300 dark:hover:border-[#60A5FA] dark:hover:text-[#60A5FA]"
                  >
                    + {p.label}
                  </button>
                ))}
              </div>
            )}

            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                  Keperluan / Nama Pengeluaran
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Contoh: Beli Domain tembusasn.my.id / Iklan TikTok Batch 1"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 outline-none focus:border-[#1D4ED8] dark:border-white/[0.1] dark:bg-[#131822] dark:text-white"
                />
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                  Kategori
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as ExpenseCategory)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 outline-none focus:border-[#1D4ED8] dark:border-white/[0.1] dark:bg-[#131822] dark:text-white"
                >
                  {EXPENSE_CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 flex items-center justify-between text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                  <span>Nominal (Rp)</span>
                  {previewAmount > 0 && (
                    <span className="font-mono font-bold text-[#1D4ED8] dark:text-[#60A5FA]">
                      {formatRupiah(previewAmount)}
                    </span>
                  )}
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  required
                  value={amountInput}
                  onChange={(e) => setAmountInput(e.target.value.replace(/[^\d]/g, ""))}
                  placeholder="Contoh: 150000"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 font-mono text-xs text-slate-900 outline-none focus:border-[#1D4ED8] dark:border-white/[0.1] dark:bg-[#131822] dark:text-white"
                />
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                  Tanggal Pengeluaran
                </label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 font-mono text-xs text-slate-900 outline-none focus:border-[#1D4ED8] dark:border-white/[0.1] dark:bg-[#131822] dark:text-white"
                />
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                  Catatan Tambahan (Opsional)
                </label>
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Misal: Periode Jan 2027, via BCA"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 outline-none focus:border-[#1D4ED8] dark:border-white/[0.1] dark:bg-[#131822] dark:text-white"
                />
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700 select-none dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={isRecurring}
                  onChange={(e) => setIsRecurring(e.target.checked)}
                  className="h-3.5 w-3.5 accent-[#1D4ED8]"
                />
                <span>Biaya rutin bulanan (server/langganan)</span>
              </label>

              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#1D4ED8] px-4 py-2 text-xs font-bold text-[#FFFFFF] shadow-xs transition-colors hover:bg-[#1E40AF] disabled:opacity-50"
              >
                {saving ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Plus className="h-3.5 w-3.5" />
                )}
                {editingId ? "Simpan Perubahan" : "Simpan Modal / Biaya"}
              </button>
            </div>

            {feedback && (
              <div
                className={`mt-3 flex items-center gap-2 rounded-xl border px-3 py-2 text-xs ${
                  feedback.type === "success"
                    ? "border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-500/35 dark:bg-emerald-500/10 dark:text-emerald-200"
                    : "border-rose-300 bg-rose-50 text-rose-800 dark:border-rose-500/35 dark:bg-rose-500/10 dark:text-rose-200"
                }`}
              >
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                <span>{feedback.text}</span>
              </div>
            )}
          </form>

          {/* Saved Expenses List */}
          <div className="flex-1 overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-white/[0.08] dark:bg-[#0D121B]">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-4 py-3 dark:border-white/[0.08]">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-white">
                <Receipt className="h-3.5 w-3.5 text-rose-600 dark:text-rose-400" />
                Daftar Modal &amp; Pengeluaran ({filteredExpenses.length})
              </div>

              <div className="flex flex-wrap gap-1">
                <button
                  type="button"
                  onClick={() => setCategoryFilter("all")}
                  className={`rounded-md px-2 py-0.5 text-[10px] font-semibold transition-colors ${
                    categoryFilter === "all"
                      ? "bg-slate-900 text-[#FFFFFF] dark:bg-white dark:text-slate-900"
                      : "text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-white/[0.06]"
                  }`}
                >
                  Semua
                </button>
                {EXPENSE_CATEGORIES.filter((c) =>
                  expenses.some((e) => e.category === c.id)
                ).map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setCategoryFilter(c.id)}
                    className={`rounded-md px-2 py-0.5 text-[10px] font-semibold transition-colors ${
                      categoryFilter === c.id
                        ? "bg-[#1D4ED8] text-[#FFFFFF]"
                        : "text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-white/[0.06]"
                    }`}
                  >
                    {c.shortLabel}
                  </button>
                ))}
              </div>
            </div>

            {filteredExpenses.length === 0 ? (
              <div className="px-5 py-10 text-center text-xs text-slate-500 dark:text-slate-400">
                Belum ada modal / biaya yang dicatat. Mulai isi form di atas (misal: Domain,
                Server, Iklan TikTok/Threads) untuk melihat hitungan profit &amp; BEP otomatis.
              </div>
            ) : (
              <div className="max-h-[340px] divide-y divide-slate-100 overflow-y-auto dark:divide-white/[0.06]">
                {filteredExpenses.map((item) => {
                  const catInfo = CATEGORY_MAP.get(item.category);
                  const isConfirming = confirmDeleteId === item.id;
                  return (
                    <div
                      key={item.id}
                      className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-slate-50 dark:hover:bg-white/[0.02]"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className="h-2 w-2 shrink-0 rounded-full"
                            style={{ backgroundColor: catInfo?.color ?? "#64748B" }}
                          />
                          <span className="truncate text-xs font-bold text-slate-900 dark:text-white">
                            {item.title}
                          </span>
                          <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 dark:bg-white/[0.07] dark:text-slate-300">
                            {catInfo?.shortLabel ?? item.category}
                          </span>
                          {item.isRecurring && (
                            <span className="inline-flex items-center gap-0.5 rounded-md bg-blue-50 px-1.5 py-0.5 text-[10px] font-semibold text-[#1D4ED8] dark:bg-blue-500/15 dark:text-[#60A5FA]">
                              <Repeat className="h-2.5 w-2.5" />
                              Rutin
                            </span>
                          )}
                        </div>
                        <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                          <span className="font-mono">{item.date}</span>
                          {item.note && (
                            <>
                              <span>·</span>
                              <span className="truncate">{item.note}</span>
                            </>
                          )}
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        <span className="font-mono text-xs font-extrabold text-rose-700 dark:text-rose-400">
                          -{formatRupiah(item.amount)}
                        </span>

                        {isConfirming ? (
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              disabled={deletingId === item.id}
                              onClick={() => void handleDelete(item.id)}
                              className="rounded-md bg-rose-600 px-2 py-1 text-[10px] font-bold text-[#FFFFFF] hover:bg-rose-700 disabled:opacity-50"
                            >
                              {deletingId === item.id ? "..." : "Ya, Hapus"}
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="rounded-md border border-slate-200 px-2 py-1 text-[10px] font-semibold text-slate-600 dark:border-white/[0.1] dark:text-slate-300"
                            >
                              Batal
                            </button>
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => startEdit(item)}
                              title="Edit catatan"
                              className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition-colors hover:border-[#1D4ED8] hover:text-[#1D4ED8] dark:border-white/[0.08] dark:text-slate-400 dark:hover:text-[#60A5FA]"
                            >
                              <Edit3 className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(item.id)}
                              title="Hapus catatan"
                              className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition-colors hover:border-rose-400 hover:text-rose-600 dark:border-white/[0.08] dark:text-slate-400 dark:hover:text-rose-400"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {filteredExpenses.length > 0 && (
              <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-4 py-2.5 text-xs dark:border-white/[0.08] dark:bg-[#131822]">
                <span className="font-semibold text-slate-600 dark:text-slate-300">
                  Total ditampilkan
                </span>
                <span className="font-mono font-extrabold text-rose-700 dark:text-rose-400">
                  -{formatRupiah(filteredExpenses.reduce((s, e) => s + e.amount, 0))}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
