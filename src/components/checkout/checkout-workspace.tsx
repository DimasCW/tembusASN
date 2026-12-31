"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  AtSign,
  Building2,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  ExternalLink,
  Gift,
  MessageCircle,
  QrCode,
  ShieldCheck,
  Zap,
} from "lucide-react";
import { formatRupiah, siteConfig } from "@/lib/config";
import type { PaidPlanId } from "@/lib/payment";

interface CheckoutWorkspaceProps {
  orderId: string;
  provider: "mock" | "mayar";
  planPurchased: PaidPlanId;
  amount: number;
  initialStatus: "pending" | "paid" | "expired" | "failed";
  paymentUrl: string;
  qrString: string | null;
  qrImageDataUrl: string | null;
  qrisMerchantName: string | null;
  expiresAt: string;
  userEmail: string;
  referralCode?: string | null;
}

const SUPPORTED_QRIS_APPS = [
  "GoPay",
  "DANA",
  "OVO",
  "ShopeePay",
  "BCA Mobile",
  "BRImo",
  "BNI Mobile",
  "Livin'",
  "SeaBank",
];

export function CheckoutWorkspace({
  orderId,
  provider,
  planPurchased,
  amount,
  initialStatus,
  paymentUrl,
  qrImageDataUrl,
  qrisMerchantName,
  expiresAt,
  userEmail,
  referralCode,
}: CheckoutWorkspaceProps) {
  const router = useRouter();
  const hasDynamicQris = Boolean(qrImageDataUrl) && provider !== "mayar";
  const [status, setStatus] = useState(initialStatus);
  const [activeTab, setActiveTab] = useState<"qris" | "bank">(hasDynamicQris ? "qris" : "bank");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [secondsLeft, setSecondsLeft] = useState<number>(() =>
    Math.max(0, Math.floor((new Date(expiresAt).getTime() - Date.now()) / 1000))
  );

  // Countdown batas bayar untuk Mayar / QRIS Dinamis
  useEffect(() => {
    if (status !== "pending" || (!hasDynamicQris && provider !== "mayar")) return;
    const id = window.setInterval(() => {
      setSecondsLeft(
        Math.max(0, Math.floor((new Date(expiresAt).getTime() - Date.now()) / 1000))
      );
    }, 1000);
    return () => window.clearInterval(id);
  }, [expiresAt, hasDynamicQris, provider, status]);

  // Auto-polling status pembayaran tiap 3 detik saat pending
  useEffect(() => {
    if (status !== "pending") return;
    const poll = window.setInterval(async () => {
      try {
        const res = await fetch(`/api/checkout/${encodeURIComponent(orderId)}/status`, {
          cache: "no-store",
        });
        if (!res.ok) return;
        const data = (await res.json()) as { status?: typeof status };
        if (data.status && data.status !== "pending") {
          setStatus(data.status);
          router.refresh();
        }
      } catch {
        // abaikan gangguan jaringan sementara
      }
    }, 3000);

    return () => window.clearInterval(poll);
  }, [orderId, router, status]);

  async function handleCopy(key: string, value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev));
      }, 1800);
    } catch {
      // ignore
    }
  }

  const hours = Math.floor(secondsLeft / 3600);
  const mins = String(Math.floor((secondsLeft % 3600) / 60)).padStart(2, "0");
  const secs = String(secondsLeft % 60).padStart(2, "0");
  const countdownLabel = hours > 0 ? `${hours}j ${mins}m ${secs}d` : `${mins}:${secs}`;

  const planTitle =
    planPurchased === "lifetime" ? "Akses Selamanya" : "Akses 1 Tahun";
  const officialPrice =
    planPurchased === "lifetime"
      ? siteConfig.plans.lifetime.price
      : siteConfig.plans.yearly.price;

  // Pisahkan kode unik 3 digit (jika ada) dari diskon referral
  const uniqueCode = hasDynamicQris ? amount % 1000 : 0;
  const netBaseAmount = amount - uniqueCode;
  const referralDiscount = Math.max(0, officialPrice - netBaseAmount);

  const waMessage = [
    `Halo Admin ${siteConfig.name}, saya sudah melakukan pembayaran:`,
    `• No. Invoice: ${orderId}`,
    `• Email Akun: ${userEmail}`,
    `• Paket: ${planTitle} (${formatRupiah(amount)})`,
    `• Metode: ${hasDynamicQris && activeTab === "qris" ? "QRIS GoPay Merchant" : "Transfer BRI / BNI a.n. DIMAS CHANDRA WINATA"}`,
    ``,
    `Berikut saya lampirkan bukti pembayarannya. Mohon bantu cek ya, terima kasih!`,
  ].join("\n");

  const waHref = `https://wa.me/${siteConfig.manualPayment.whatsappNumber}?text=${encodeURIComponent(waMessage)}`;

  const refUrl = referralCode
    ? `${siteConfig.url.replace(/\/+$/, "")}/?ref=${encodeURIComponent(referralCode)}`
    : null;
  const refShareText =
    referralCode && refUrl
      ? `Aku baru aktifkan Akses Penuh di TembusASN (63 paket / 6.930 soal SKD CPNS termasuk 33 paket VIP sesuai KepmenPANRB 674/2026 + pembahasan lengkap dari nol).\n\nKalau mau latihan gratis dulu atau upgrade lebih hemat, daftar lewat link & kodeku ya:\n${refUrl}\nKode Referral: ${referralCode}`
      : "";
  const refWaHref = refShareText
    ? `https://wa.me/?text=${encodeURIComponent(refShareText)}`
    : "#";
  const refThreadsHref = refShareText
    ? `https://www.threads.net/intent/post?text=${encodeURIComponent(refShareText)}`
    : "#";

  if (status === "paid") {
    return (
      <div className="mx-auto max-w-2xl space-y-5">
        <div className="rounded-2xl border border-emerald-200 bg-white p-7 text-center shadow-xs sm:p-10 dark:border-emerald-500/35 dark:bg-[#131822]">
          <div className="mx-auto inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-[#F0FDF4] text-[#15803D] dark:bg-emerald-500/15 dark:text-emerald-400">
            <CheckCircle2 className="h-8 w-8" />
          </div>

          <span className="mt-5 inline-flex items-center gap-1.5 rounded-md bg-[#F0FDF4] px-3 py-1 text-xs font-semibold text-[#15803D] dark:bg-emerald-500/15 dark:text-emerald-300">
            Pembayaran Terverifikasi
          </span>

          <h1 className="mt-3 text-2xl font-bold text-slate-950 sm:text-3xl dark:text-white">
            {planTitle} sudah aktif!
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Invoice <span className="font-mono font-semibold text-slate-900 dark:text-white">{orderId}</span>{" "}
            sebesar <strong className="text-slate-950 dark:text-white">{formatRupiah(amount)}</strong>{" "}
            sudah lunas. Seluruh 63 paket tryout (termasuk 33 paket VIP 674/2026), pembahasan
            lengkap, Mode Drilling, dan Bank Salah kini terbuka penuh untuk{" "}
            <strong className="text-slate-950 dark:text-white">{userEmail}</strong>.
          </p>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Link
              href="/dashboard/packages"
              className="btn-glow inline-flex items-center justify-center gap-2 rounded-xl bg-[#1D4ED8] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#1E40AF]"
            >
              Buka 63 Paket Tryout
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/dashboard/roadmap"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-5 py-3 text-sm font-medium text-slate-900 hover:bg-slate-100 dark:border-white/[0.12] dark:bg-white/[0.04] dark:text-white dark:hover:bg-white/[0.08]"
            >
              Mulai Roadmap 30 Hari
            </Link>
          </div>

          <div className="mt-5 border-t border-slate-200 pt-5 dark:border-white/[0.08]">
            <a
              href={siteConfig.community.whatsappGroupUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] px-5 py-2.5 text-xs font-semibold text-[#1D4ED8] transition-colors hover:bg-[#DBEAFE] dark:border-[#3B82F6]/30 dark:bg-[#1D4ED8]/15 dark:text-[#93C5FD]"
            >
              <MessageCircle className="h-4 w-4" />
              Gabung {siteConfig.community.channelName}
            </a>
          </div>
        </div>

        {/* Post-Upgrade Referral Box */}
        {referralCode && refUrl && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-7 dark:border-white/[0.1] dark:bg-[#131822]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-md bg-[#EFF6FF] px-2.5 py-1 text-xs font-semibold text-[#1D4ED8] dark:bg-[#1D4ED8]/20 dark:text-[#93C5FD]">
                <Gift className="h-3.5 w-3.5" />
                Mau balik modal?
              </span>
              <Link
                href="/dashboard/referral"
                className="text-xs font-semibold text-[#1D4ED8] hover:underline dark:text-[#60A5FA]"
              >
                Buka Dashboard Komisi →
              </Link>
            </div>

            <h2 className="mt-3 text-lg font-bold text-slate-950 dark:text-white">
              Ajak teman belajar bareng — dia hemat, kamu dapat komisi.
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              Setiap teman yang upgrade lewat linkmu mendapat potongan{" "}
              {formatRupiah(siteConfig.referral.yearly.discount)}–
              {formatRupiah(siteConfig.referral.lifetime.discount)}, dan kamu langsung menerima{" "}
              <strong className="text-slate-950 dark:text-white">
                komisi {formatRupiah(siteConfig.referral.yearly.commission)}–
                {formatRupiah(siteConfig.referral.lifetime.commission)} per teman
              </strong>{" "}
              yang bisa dicairkan ke DANA/GoPay/ShopeePay/BRI/BNI (min.{" "}
              {formatRupiah(siteConfig.referral.minWithdrawAmount)}).
            </p>

            <div className="mt-4 flex flex-col gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3.5 sm:flex-row sm:items-center sm:justify-between dark:border-white/[0.08] dark:bg-[#10141D]">
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                  Link Referral Pribadimu
                </p>
                <p className="mt-0.5 truncate font-mono text-xs font-bold text-[#1D4ED8] dark:text-[#60A5FA]">
                  {refUrl}
                </p>
              </div>
              <button
                type="button"
                onClick={() => void handleCopy("ref-link", refUrl)}
                className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-[#1D4ED8] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1E40AF]"
              >
                {copiedKey === "ref-link" ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    Tersalin
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Salin Link
                  </>
                )}
              </button>
            </div>

            <div className="mt-4 flex flex-wrap gap-2.5">
              <a
                href={refWaHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#15803D] px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-800"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                Bagikan ke Grup WA
              </a>
              <a
                href={refThreadsHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-slate-900 hover:bg-slate-100 dark:border-white/[0.12] dark:bg-white/[0.05] dark:text-white"
              >
                <AtSign className="h-3.5 w-3.5" />
                Bagikan ke Threads
              </a>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="mx-auto grid max-w-4xl grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left: Payment Panel */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-7 lg:col-span-7 dark:border-white/[0.1] dark:bg-[#131822]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-4 dark:border-white/[0.08]">
          <div className="flex items-center gap-2">
            {hasDynamicQris && activeTab === "qris" ? (
              <QrCode className="h-5 w-5 text-[#1D4ED8] dark:text-[#60A5FA]" />
            ) : (
              <Building2 className="h-5 w-5 text-[#1D4ED8] dark:text-[#60A5FA]" />
            )}
            <h1 className="text-base font-bold text-slate-950 dark:text-white">
              {provider === "mayar"
                ? "Pembayaran QRIS Instan"
                : hasDynamicQris
                  ? "Pembayaran QRIS Otomatis"
                  : "Pembayaran Transfer Bank"}
            </h1>
          </div>

          {hasDynamicQris || provider === "mayar" ? (
            <span className="inline-flex items-center gap-1.5 rounded-md border border-amber-200 bg-[#FEFCE8] px-2.5 py-1 font-mono text-xs font-semibold text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300">
              <Clock className="h-3.5 w-3.5" />
              {countdownLabel}
            </span>
          ) : (
            <span className="inline-flex items-center rounded-md bg-[#EFF6FF] px-2.5 py-1 text-xs font-semibold text-[#1D4ED8] dark:bg-[#1D4ED8]/20 dark:text-[#93C5FD]">
              BRI &amp; BNI
            </span>
          )}
        </div>

        {/* Method Switcher (when Dynamic QRIS is active) */}
        {hasDynamicQris && (
          <div className="mt-4 grid grid-cols-2 gap-1.5 rounded-xl border border-slate-200 bg-slate-50 p-1 text-xs dark:border-white/[0.08] dark:bg-[#10141D]">
            <button
              type="button"
              onClick={() => setActiveTab("qris")}
              className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-2 font-semibold transition-colors ${
                activeTab === "qris"
                  ? "bg-[#1D4ED8] text-white"
                  : "text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white"
              }`}
            >
              <QrCode className="h-3.5 w-3.5" />
              QRIS Otomatis
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("bank")}
              className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-2 font-semibold transition-colors ${
                activeTab === "bank"
                  ? "bg-[#1D4ED8] text-white"
                  : "text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white"
              }`}
            >
              <Building2 className="h-3.5 w-3.5" />
              Transfer BRI / BNI
            </button>
          </div>
        )}

        <div className="mt-5">
          {provider === "mayar" ? (
            <div className="w-full rounded-2xl border border-slate-200 bg-slate-50 p-6 text-center dark:border-white/[0.08] dark:bg-[#10141D]">
              <p className="text-sm font-semibold text-slate-950 dark:text-white">
                Invoice QRIS Mayar siap dibayar
              </p>
              <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400">
                Klik tombol di bawah untuk membuka halaman QRIS resmi Mayar. Setelah selesai scan,
                halaman ini otomatis mendeteksi pembayaranmu.
              </p>
              <a
                href={paymentUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-glow mt-5 inline-flex items-center justify-center gap-2 rounded-xl bg-[#1D4ED8] px-6 py-3 text-sm font-semibold text-white hover:bg-[#1E40AF]"
              >
                Bayar via QRIS Mayar
                <ExternalLink className="h-4 w-4" />
              </a>
            </div>
          ) : hasDynamicQris && activeTab === "qris" && qrImageDataUrl ? (
            <div className="space-y-4">
              {/* Auto-Confirm Highlight Note */}
              <div className="flex items-start gap-2.5 rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] px-4 py-3 text-xs leading-relaxed text-[#1E3A8A] dark:border-[#3B82F6]/30 dark:bg-[#1D4ED8]/15 dark:text-[#BFDBFE]">
                <Zap className="mt-0.5 h-4 w-4 shrink-0 text-[#1D4ED8] dark:text-[#60A5FA]" />
                <span>
                  <strong>Nominal sudah otomatis terkunci di QRIS.</strong> Tinggal scan atau simpan
                  gambar di bawah — akunmu langsung aktif otomatis dalam{" "}
                  <strong>3–10 detik</strong> setelah bayar tanpa perlu kirim bukti.
                </span>
              </div>

              {/* Scannable QRIS Card (Always crisp pure white card so every scanner reads cleanly even in dark mode) */}
              <div className="flex flex-col items-center rounded-2xl border border-slate-200 bg-white p-5 text-center text-slate-950 shadow-xs">
                <div className="flex w-full items-center justify-between border-b border-slate-200 pb-3">
                  <div className="text-left">
                    <span className="inline-block rounded bg-[#0F172A] px-2 py-0.5 font-mono text-[10px] font-bold tracking-wider text-white">
                      QRIS
                    </span>
                    <p className="mt-1 text-xs font-bold text-slate-900">
                      {qrisMerchantName ?? "TembusASN"}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] font-medium text-slate-500">Total persis</p>
                    <p className="font-mono text-lg font-extrabold text-[#1D4ED8]">
                      {formatRupiah(amount)}
                    </p>
                  </div>
                </div>

                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={qrImageDataUrl}
                  alt={`QRIS Pembayaran ${orderId} sebesar ${formatRupiah(amount)}`}
                  width={260}
                  height={260}
                  className="mt-4 h-[240px] w-[240px] rounded-xl border border-slate-200 p-2 sm:h-[260px] sm:w-[260px]"
                />

                <p className="mt-2.5 text-[11px] font-medium text-slate-500">
                  Bisa dibayar pakai semua aplikasi QRIS:
                </p>
                <div className="mt-1.5 flex flex-wrap justify-center gap-1">
                  {SUPPORTED_QRIS_APPS.map((app) => (
                    <span
                      key={app}
                      className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600"
                    >
                      {app}
                    </span>
                  ))}
                </div>

                <div className="mt-4 flex w-full flex-col gap-2 sm:flex-row">
                  <a
                    href={qrImageDataUrl}
                    download={`QRIS-TembusASN-${orderId}.png`}
                    className="btn-glow inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#1D4ED8] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#1E40AF]"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Simpan Gambar QRIS
                  </a>
                  <button
                    type="button"
                    onClick={() => void handleCopy("amount", String(amount))}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-slate-800 hover:bg-slate-100"
                  >
                    {copiedKey === "amount" ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#15803D]" />
                        Nominal Tersalin
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5 text-slate-500" />
                        Salin {formatRupiah(amount)}
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Subtle Backup WA link if admin phone happens to be offline */}
              <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-center text-[11px] text-slate-600 dark:border-white/[0.08] dark:bg-[#10141D] dark:text-slate-400">
                Sudah bayar QRIS tapi lebih dari 1 menit belum aktif otomatis?{" "}
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[#1D4ED8] hover:underline dark:text-[#60A5FA]"
                >
                  Konfirmasi via WhatsApp Admin →
                </a>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Total Nominal Transfer */}
              <div className="flex items-center justify-between rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] px-4 py-3.5 dark:border-[#3B82F6]/30 dark:bg-[#1D4ED8]/15">
                <div>
                  <p className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
                    Total Nominal Transfer {uniqueCode > 0 ? "(wajib persis sampai 3 digit akhir)" : ""}
                  </p>
                  <p className="mt-0.5 font-mono text-2xl font-extrabold text-[#1D4ED8] dark:text-[#93C5FD]">
                    {formatRupiah(amount)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void handleCopy("amount", String(amount))}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-900 transition-colors hover:bg-slate-50 dark:border-white/[0.12] dark:bg-white/[0.06] dark:text-white"
                >
                  {copiedKey === "amount" ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#15803D]" />
                      Tersalin
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5 text-slate-500" />
                      Salin Nominal
                    </>
                  )}
                </button>
              </div>

              {/* Daftar Rekening Bank (BRI & BNI) */}
              <div className="space-y-3">
                <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
                  Transfer ke salah satu rekening resmi berikut:
                </p>

                {siteConfig.manualPayment.bankAccounts.map((acc) => {
                  const key = `bank-${acc.bank}`;
                  const isCopied = copiedKey === key;
                  return (
                    <div
                      key={acc.bank}
                      className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:flex-row sm:items-center dark:border-white/[0.08] dark:bg-[#10141D]"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="inline-flex rounded-md bg-[#EFF6FF] px-2 py-0.5 text-[11px] font-bold tracking-wider text-[#1D4ED8] dark:bg-[#1D4ED8]/25 dark:text-[#93C5FD]">
                            {acc.bank}
                          </span>
                          <span className="text-[11px] text-slate-500 dark:text-slate-400">
                            a.n. {acc.accountHolder}
                          </span>
                        </div>
                        <p className="mt-1.5 font-mono text-lg font-bold tracking-wide text-slate-950 dark:text-white">
                          {acc.accountNumber}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => void handleCopy(key, acc.accountNumber)}
                        className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-900 transition-colors hover:bg-slate-100 dark:border-white/[0.12] dark:bg-white/[0.05] dark:text-white"
                      >
                        {isCopied ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-[#15803D]" />
                            Rekening Tersalin
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5 text-slate-500" />
                            Salin No. Rek
                          </>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* Langkah Konfirmasi WhatsApp */}
              <div className="rounded-xl border border-emerald-200 bg-[#F0FDF4] p-4 dark:border-emerald-500/25 dark:bg-emerald-500/[0.07]">
                <p className="text-xs font-semibold text-[#15803D] dark:text-emerald-300">
                  Langkah konfirmasi transfer bank:
                </p>
                <ol className="mt-2 list-decimal space-y-1 pl-4 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                  <li>
                    Transfer{" "}
                    <strong className="text-slate-950 dark:text-white">{formatRupiah(amount)}</strong>{" "}
                    ke rekening <strong className="text-slate-950 dark:text-white">BRI</strong> atau{" "}
                    <strong className="text-slate-950 dark:text-white">BNI</strong> di atas.
                  </li>
                  <li>
                    Klik tombol{" "}
                    <strong className="text-slate-950 dark:text-white">
                      Konfirmasi via WhatsApp
                    </strong>{" "}
                    di bawah lalu kirim bukti transfermu.
                  </li>
                  <li>
                    Begitu diverifikasi, halaman ini otomatis berubah menjadi aktif.
                  </li>
                </ol>

                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#15803D] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-emerald-800"
                >
                  <MessageCircle className="h-4 w-4" />
                  Konfirmasi Pembayaran via WhatsApp
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>

                <p className="mt-2.5 text-center text-[11px] text-slate-600 dark:text-slate-400">
                  WhatsApp Admin:{" "}
                  <span className="font-mono font-semibold text-slate-950 dark:text-white">
                    {siteConfig.manualPayment.whatsappDisplay}
                  </span>
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Live Polling Indicator */}
        <div className="mt-5 flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs text-slate-600 dark:border-white/[0.08] dark:bg-[#10141D] dark:text-slate-400">
          <span className="h-2 w-2 animate-pulse rounded-full bg-[#1D4ED8] dark:bg-[#60A5FA]" />
          <span>
            {hasDynamicQris
              ? "Mendeteksi pembayaran QRIS secara otomatis setiap 3 detik..."
              : "Menunggu konfirmasi (status diperbarui otomatis)..."}
          </span>
        </div>
      </div>

      {/* Right: Order Summary */}
      <aside className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-5 dark:border-white/[0.1] dark:bg-[#131822]">
        <div>
          <h2 className="text-sm font-bold text-slate-950 dark:text-white">Ringkasan Pesanan</h2>
          <div className="mt-4 space-y-3.5 text-xs">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-white/[0.08]">
              <span className="text-slate-500 dark:text-slate-400">Nomor Invoice</span>
              <button
                type="button"
                onClick={() => void handleCopy("orderId", orderId)}
                className="inline-flex items-center gap-1.5 font-mono font-semibold text-slate-950 hover:text-[#1D4ED8] dark:text-white dark:hover:text-[#60A5FA]"
              >
                {orderId}
                {copiedKey === "orderId" ? (
                  <Check className="h-3.5 w-3.5 text-[#15803D]" />
                ) : (
                  <Copy className="h-3.5 w-3.5 text-slate-400" />
                )}
              </button>
            </div>
            <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-white/[0.08]">
              <span className="text-slate-500 dark:text-slate-400">Paket Dipilih</span>
              <span className="font-semibold text-slate-950 dark:text-white">{planTitle}</span>
            </div>
            <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-white/[0.08]">
              <span className="text-slate-500 dark:text-slate-400">Masa Aktif</span>
              <span className="font-semibold text-[#1D4ED8] dark:text-[#60A5FA]">
                {planPurchased === "lifetime" ? "Selamanya (Permanen)" : "365 Hari"}
              </span>
            </div>
            <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-white/[0.08]">
              <span className="text-slate-500 dark:text-slate-400">Akun Tujuan</span>
              <span className="max-w-[180px] truncate font-medium text-slate-950 dark:text-white">
                {userEmail}
              </span>
            </div>

            {referralDiscount > 0 && (
              <>
                <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-white/[0.08]">
                  <span className="text-slate-500 dark:text-slate-400">Harga Normal</span>
                  <span className="font-mono text-slate-400 line-through">
                    {formatRupiah(officialPrice)}
                  </span>
                </div>
                <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-white/[0.08]">
                  <span className="font-medium text-[#15803D] dark:text-emerald-300">
                    Potongan Referral
                  </span>
                  <span className="font-mono font-semibold text-[#15803D] dark:text-emerald-300">
                    -{formatRupiah(referralDiscount)}
                  </span>
                </div>
              </>
            )}

            {uniqueCode > 0 && (
              <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-white/[0.08]">
                <span className="text-slate-500 dark:text-slate-400">
                  Kode Unik (Verifikasi Otomatis)
                </span>
                <span className="font-mono font-semibold text-slate-900 dark:text-slate-200">
                  +{formatRupiah(uniqueCode)}
                </span>
              </div>
            )}

            <div className="flex items-center justify-between pt-1">
              <span className="text-sm font-semibold text-slate-950 dark:text-white">
                Total Bayar
              </span>
              <span className="font-mono text-xl font-extrabold text-[#1D4ED8] dark:text-[#60A5FA]">
                {formatRupiah(amount)}
              </span>
            </div>
          </div>

          <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4 text-[11px] leading-relaxed text-slate-600 dark:border-white/[0.08] dark:bg-[#10141D] dark:text-slate-400">
            <div className="flex items-center gap-1.5 font-semibold text-slate-950 dark:text-white">
              <ShieldCheck className="h-4 w-4 text-[#1D4ED8] dark:text-[#60A5FA]" />
              Yang langsung terbuka setelah lunas:
            </div>
            <ul className="mt-2 list-disc space-y-1 pl-4">
              <li>Seluruh 63 paket tryout (termasuk 33 paket VIP KepmenPANRB 674/2026)</li>
              <li>Kunci jawaban &amp; pembahasan lengkap dengan diagram</li>
              <li>Rincian bobot poin 1–5 setiap opsi TKP</li>
              <li>Mode Drilling 18 topik, Gym TIU tanpa batas &amp; Bank Salah penuh</li>
            </ul>
          </div>
        </div>

        <Link
          href="/pricing"
          className="mt-6 block text-center text-xs font-medium text-slate-500 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white"
        >
          ← Ubah pilihan paket
        </Link>
      </aside>
    </div>
  );
}
