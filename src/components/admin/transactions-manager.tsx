"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import jsQR from "jsqr";
import {
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  Copy,
  FlaskConical,
  Loader2,
  QrCode,
  ShieldAlert,
  Upload,
} from "lucide-react";
import { formatRupiah, siteConfig } from "@/lib/config";
import { inspectQrisPayload } from "@/lib/payment/qris-dynamic";
import type { AdminTransactionItem } from "@/lib/admin/admin-metrics";

interface TransactionsManagerProps {
  initialTransactions: AdminTransactionItem[];
  qrisConfig: {
    configured: boolean;
    merchantName: string | null;
    merchantCity: string | null;
    webhookSecretConfigured: boolean;
    webhookUrl: string;
  };
}

const MACRODROID_JSON_TEMPLATE = `{"app":"gopay_merchant","title":"[not_title]","text":"[notification]"}`;

export function TransactionsManager({
  initialTransactions,
  qrisConfig,
}: TransactionsManagerProps) {
  const router = useRouter();
  const [transactions, setTransactions] = useState(initialTransactions);
  const [busyOrder, setBusyOrder] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [setupOpen, setSetupOpen] = useState(!qrisConfig.configured || !qrisConfig.webhookSecretConfigured);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Client-side QRIS Image Decoder state
  const [decodedQris, setDecodedQris] = useState<{
    payload: string;
    merchantName: string | null;
    merchantCity: string | null;
    valid: boolean;
    reason?: string;
  } | null>(null);
  const [decodingImage, setDecodingImage] = useState(false);

  // MacroDroid Notification Tester state
  const [sampleTitle, setSampleTitle] = useState("Pembayaran QRIS diterima");
  const [sampleText, setSampleText] = useState(
    "Kamu menerima pembayaran QRIS sebesar Rp35.237"
  );
  const [testingNotify, setTestingNotify] = useState(false);
  const [testOutput, setTestOutput] = useState<string | null>(null);

  const paidRevenue = transactions
    .filter((t) => t.status === "paid" && !t.excludedFromCashflow)
    .reduce((sum, t) => sum + t.amount, 0);

  async function handleCopy(key: string, value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 1800);
    } catch {
      // ignore
    }
  }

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

  async function handleDecodeQrisImage(file: File | null) {
    if (!file) return;
    setDecodingImage(true);
    setDecodedQris(null);

    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result ?? ""));
        reader.onerror = () => reject(new Error("Gagal membaca file gambar."));
        reader.readAsDataURL(file);
      });

      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = () => reject(new Error("Format gambar tidak dikenali."));
        el.src = dataUrl;
      });

      // Coba decode pada ukuran asli maupun versi diperkecil agar tangguh untuk screenshot HP resolusi tinggi
      const scales = [1, 0.75, 0.5];
      let decodedText: string | null = null;

      for (const scale of scales) {
        const w = Math.max(200, Math.round(img.width * scale));
        const h = Math.max(200, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) continue;
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        const imageData = ctx.getImageData(0, 0, w, h);
        const qr = jsQR(imageData.data, w, h, { inversionAttempts: "dontInvert" });
        if (qr?.data) {
          decodedText = qr.data.trim();
          break;
        }
      }

      if (!decodedText) {
        setDecodedQris({
          payload: "",
          merchantName: null,
          merchantCity: null,
          valid: false,
          reason:
            "QR Code tidak terbaca. Coba crop agak dekat ke kotak QRIS GoPay Merchant lalu upload ulang.",
        });
        return;
      }

      const info = inspectQrisPayload(decodedText);
      setDecodedQris({
        payload: info.normalizedPayload,
        merchantName: info.merchantName,
        merchantCity: info.merchantCity,
        valid: info.valid,
        reason: info.reason,
      });
    } catch (err) {
      setDecodedQris({
        payload: "",
        merchantName: null,
        merchantCity: null,
        valid: false,
        reason: err instanceof Error ? err.message : "Gagal memproses gambar QRIS.",
      });
    } finally {
      setDecodingImage(false);
    }
  }

  async function handleTestNotification(dryRun: boolean) {
    setTestingNotify(true);
    setTestOutput(null);
    try {
      const res = await fetch("/api/admin/transactions/test-qris-notify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: sampleTitle,
          text: sampleText,
          app: "gopay_merchant",
          dryRun,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        reason?: string;
        parsed?: { amount?: number | null; reason?: string };
        result?: {
          matched?: boolean;
          activated?: boolean;
          merchantOrderId?: string;
          amount?: number;
          reason?: string;
        };
      };

      if (!data.ok) {
        setTestOutput(`Tidak cocok: ${data.reason ?? data.parsed?.reason ?? "Gagal membaca nominal."}`);
        return;
      }

      const r = data.result;
      if (r?.matched) {
        setTestOutput(
          r.activated
            ? `BERHASIL AKTIF! Nominal ${formatRupiah(r.amount ?? 0)} cocok & langsung mengaktifkan invoice ${r.merchantOrderId}.`
            : `COCOK (Dry-Run): Nominal ${formatRupiah(r.amount ?? 0)} cocok dengan invoice pending ${r.merchantOrderId}.`
        );
        if (r.activated && r.merchantOrderId) {
          setTransactions((prev) =>
            prev.map((tx) =>
              tx.merchantOrderId === r.merchantOrderId
                ? { ...tx, status: "paid", paidAt: new Date().toISOString() }
                : tx
            )
          );
          router.refresh();
        }
      } else {
        setTestOutput(
          `Nominal terbaca (${formatRupiah(data.parsed?.amount ?? 0)}), tetapi: ${r?.reason ?? "belum ada invoice pending dengan nominal persis tersebut."}`
        );
      }
    } catch {
      setTestOutput("Gagal menghubungi endpoint test.");
    } finally {
      setTestingNotify(false);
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
            Pantau pembayaran paket 1 Tahun ({formatRupiah(siteConfig.plans.yearly.price)}) &amp;
            Selamanya ({formatRupiah(siteConfig.plans.lifetime.price)}) via QRIS Otomatis GoPay
            Merchant atau transfer bank BRI/BNI.
          </p>
        </div>

        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-right">
          <div className="text-[10px] uppercase tracking-wider text-emerald-200/80">
            Total Lunas (Bersih)
          </div>
          <div className="font-mono text-lg font-extrabold text-emerald-300">
            {formatRupiah(paidRevenue)}
          </div>
          <div className="text-[10px] text-[#8C8C9A]">
            Kecuali Admin, Dian &amp; Jasmine
          </div>
        </div>
      </div>

      {/* GoPay Merchant QRIS + MacroDroid Setup & Tester Card */}
      <div className="overflow-hidden rounded-2xl border border-white/[0.09] bg-[#121215]">
        <button
          type="button"
          onClick={() => setSetupOpen((v) => !v)}
          className="flex w-full flex-wrap items-center justify-between gap-3 px-5 py-4 text-left hover:bg-white/[0.02]"
        >
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#00D2FF]/15 text-[#7DE2FF]">
              <QrCode className="h-4 w-4" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-bold text-white">
                  QRIS Otomatis GoPay Merchant + MacroDroid
                </span>
                <span
                  className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${
                    qrisConfig.configured && qrisConfig.webhookSecretConfigured
                      ? "bg-emerald-500/15 text-emerald-300"
                      : "bg-amber-500/15 text-amber-300"
                  }`}
                >
                  {qrisConfig.configured && qrisConfig.webhookSecretConfigured
                    ? `Aktif${qrisConfig.merchantName ? ` · ${qrisConfig.merchantName}` : ""}`
                    : "Perlu Setup Env Vercel"}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-[#8C8C9A]">
                Ekstrak string QRIS dari gambar GoPay Merchant, salin Webhook MacroDroid, dan uji
                otomatisasi.
              </p>
            </div>
          </div>
          <ChevronDown
            className={`h-4 w-4 text-[#8C8C9A] transition-transform ${
              setupOpen ? "rotate-180" : ""
            }`}
          />
        </button>

        {setupOpen && (
          <div className="space-y-5 border-t border-white/[0.08] p-5 text-xs">
            {/* Status Env Badges */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-white/[0.08] bg-[#0B0B0E] p-3.5">
                <p className="font-mono text-[11px] font-bold text-white">QRIS_STATIC_PAYLOAD</p>
                <p className="mt-1 text-[11px] text-[#9A9AA6]">
                  {qrisConfig.configured
                    ? `Terpasang (${qrisConfig.merchantName ?? "Valid"}${qrisConfig.merchantCity ? `, ${qrisConfig.merchantCity}` : ""})`
                    : "Belum terpasang di Vercel Environment Variables."}
                </p>
              </div>
              <div className="rounded-xl border border-white/[0.08] bg-[#0B0B0E] p-3.5">
                <p className="font-mono text-[11px] font-bold text-white">PAYMENT_NOTIFY_SECRET</p>
                <p className="mt-1 text-[11px] text-[#9A9AA6]">
                  {qrisConfig.webhookSecretConfigured
                    ? "Terpasang dan siap menerima webhook MacroDroid."
                    : "Belum terpasang — buat password acak bebas lalu simpan di Vercel & MacroDroid."}
                </p>
              </div>
            </div>

            {/* Tool 1: Upload Gambar QRIS GoPay Merchant -> Extract String */}
            <div className="rounded-xl border border-white/[0.08] bg-[#0B0B0E] p-4">
              <p className="font-semibold text-white">
                1. Ekstrak String QRIS dari Gambar GoPay Merchant (Lokal di Browser)
              </p>
              <p className="mt-1 text-[11px] text-[#9A9AA6]">
                Upload gambar/screenshot QRIS dari aplikasi GoPay Merchant untuk mendapatkan teks{" "}
                <span className="font-mono">000201...</span> buat ditempel ke{" "}
                <span className="font-mono">QRIS_STATIC_PAYLOAD</span> di Vercel.
              </p>

              <label className="mt-3 inline-flex cursor-pointer items-center gap-2 rounded-xl border border-white/[0.12] bg-white/[0.05] px-4 py-2 font-semibold text-white hover:bg-white/[0.1]">
                {decodingImage ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Upload className="h-3.5 w-3.5" />
                )}
                <span>Pilih Gambar QRIS GoPay Merchant</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => void handleDecodeQrisImage(e.target.files?.[0] ?? null)}
                />
              </label>

              {decodedQris && (
                <div
                  className={`mt-3 rounded-xl border p-3.5 ${
                    decodedQris.valid
                      ? "border-emerald-500/35 bg-emerald-500/10"
                      : "border-rose-500/35 bg-rose-500/10"
                  }`}
                >
                  {decodedQris.valid ? (
                    <>
                      <p className="font-semibold text-emerald-300">
                        QRIS Valid! Merchant: {decodedQris.merchantName ?? "-"}{" "}
                        {decodedQris.merchantCity ? `(${decodedQris.merchantCity})` : ""}
                      </p>
                      <div className="mt-2 flex items-center gap-2">
                        <code className="block flex-1 overflow-x-auto rounded-lg bg-[#121215] px-2.5 py-2 font-mono text-[10px] text-white">
                          {decodedQris.payload}
                        </code>
                        <button
                          type="button"
                          onClick={() => void handleCopy("qris-payload", decodedQris.payload)}
                          className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-emerald-600 px-3 py-2 text-[11px] font-semibold text-white"
                        >
                          {copiedKey === "qris-payload" ? (
                            <>
                              <Check className="h-3.5 w-3.5" />
                              Tersalin
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" />
                              Salin String
                            </>
                          )}
                        </button>
                      </div>
                    </>
                  ) : (
                    <p className="text-rose-200">{decodedQris.reason}</p>
                  )}
                </div>
              )}
            </div>

            {/* Tool 2: Copy Webhook URL & MacroDroid JSON */}
            <div className="rounded-xl border border-white/[0.08] bg-[#0B0B0E] p-4">
              <p className="font-semibold text-white">2. Konfigurasi HTTP Request di MacroDroid</p>
              <div className="mt-3 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/[0.07] bg-[#121215] px-3 py-2">
                  <div className="min-w-0">
                    <span className="text-[10px] uppercase text-[#8C8C9A]">Webhook URL (POST)</span>
                    <p className="truncate font-mono text-[11px] text-white">
                      {qrisConfig.webhookUrl}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleCopy("webhook-url", qrisConfig.webhookUrl)}
                    className="inline-flex items-center gap-1 rounded-lg border border-white/[0.12] px-2.5 py-1 text-[11px] font-semibold text-white"
                  >
                    {copiedKey === "webhook-url" ? "Tersalin" : "Salin URL"}
                  </button>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/[0.07] bg-[#121215] px-3 py-2">
                  <div className="min-w-0">
                    <span className="text-[10px] uppercase text-[#8C8C9A]">
                      Body JSON (Content-Type: application/json · Header: x-notify-secret)
                    </span>
                    <p className="truncate font-mono text-[11px] text-white">
                      {MACRODROID_JSON_TEMPLATE}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleCopy("macro-json", MACRODROID_JSON_TEMPLATE)}
                    className="inline-flex items-center gap-1 rounded-lg border border-white/[0.12] px-2.5 py-1 text-[11px] font-semibold text-white"
                  >
                    {copiedKey === "macro-json" ? "Tersalin" : "Salin JSON"}
                  </button>
                </div>
              </div>
            </div>

            {/* Tool 3: Simulasi Notifikasi */}
            <div className="rounded-xl border border-white/[0.08] bg-[#0B0B0E] p-4">
              <p className="flex items-center gap-1.5 font-semibold text-white">
                <FlaskConical className="h-3.5 w-3.5 text-[#7DE2FF]" />
                3. Tes Parsing &amp; Pencocokan Notifikasi GoPay Merchant
              </p>
              <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <input
                  type="text"
                  value={sampleTitle}
                  onChange={(e) => setSampleTitle(e.target.value)}
                  placeholder="Judul notifikasi"
                  className="rounded-lg border border-white/[0.1] bg-[#121215] px-3 py-2 text-xs text-white focus:outline-none"
                />
                <input
                  type="text"
                  value={sampleText}
                  onChange={(e) => setSampleText(e.target.value)}
                  placeholder="Isi teks notifikasi GoPay Merchant"
                  className="rounded-lg border border-white/[0.1] bg-[#121215] px-3 py-2 text-xs text-white focus:outline-none"
                />
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={testingNotify}
                  onClick={() => void handleTestNotification(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.14] bg-white/[0.06] px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/[0.12] disabled:opacity-50"
                >
                  {testingNotify && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  Cek Kecocokan (Simulasi)
                </button>
                <button
                  type="button"
                  disabled={testingNotify}
                  onClick={() => void handleTestNotification(false)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                >
                  Uji &amp; Aktifkan Invoice Cocok
                </button>
              </div>
              {testOutput && (
                <p className="mt-2.5 rounded-lg border border-white/[0.08] bg-[#121215] px-3 py-2 text-[11px] text-[#D4D4E0]">
                  {testOutput}
                </p>
              )}
            </div>
          </div>
        )}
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
                {transactions.map((tx) => {
                  const isQrisAuto = Boolean(tx.qrString?.startsWith("000201"));
                  return (
                    <tr key={tx.id} className="hover:bg-white/[0.02]">
                      <td className="px-5 py-4">
                        <div className="font-mono font-semibold text-white">
                          {tx.merchantOrderId}
                        </div>
                        <div className="mt-0.5 text-[11px] text-[#7A7A88]">
                          {isQrisAuto ? "QRIS AUTO" : tx.provider.toUpperCase()} •{" "}
                          {new Date(tx.createdAt).toLocaleString("id-ID", {
                            dateStyle: "medium",
                            timeStyle: "short",
                          })}
                        </div>
                      </td>
                      <td className="px-4 py-4 text-[#D4D4E0]">
                        <div>{tx.userEmail || tx.userId}</div>
                        {tx.excludedFromCashflow && (
                          <span className="mt-1 inline-flex rounded-md border border-white/[0.1] bg-white/[0.05] px-1.5 py-0.5 text-[10px] font-medium text-[#9A9AA6]">
                            Non-Cashflow ({tx.userRole === "admin" ? "Admin" : "Internal"})
                          </span>
                        )}
                      </td>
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
                          <span className="text-[11px] text-[#6E6E7C]">
                            {tx.providerRef?.startsWith("GOPAY") ? "Otomatis QRIS" : "Terverifikasi"}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
