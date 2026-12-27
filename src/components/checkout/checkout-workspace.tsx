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
  ExternalLink,
  Gift,
  MessageCircle,
  ShieldCheck,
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
  expiresAt: string;
  userEmail: string;
  referralCode?: string | null;
}

export function CheckoutWorkspace({
  orderId,
  provider,
  planPurchased,
  amount,
  initialStatus,
  paymentUrl,
  expiresAt,
  userEmail,
  referralCode,
}: CheckoutWorkspaceProps) {
  const router = useRouter();
  const [status, setStatus] = useState(initialStatus);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [secondsLeft, setSecondsLeft] = useState<number>(() =>
    Math.max(0, Math.floor((new Date(expiresAt).getTime() - Date.now()) / 1000))
  );

  // Countdown batas bayar (hanya untuk mode Mayar)
  useEffect(() => {
    if (status !== "pending" || provider !== "mayar") return;
    const id = window.setInterval(() => {
      setSecondsLeft(
        Math.max(0, Math.floor((new Date(expiresAt).getTime() - Date.now()) / 1000))
      );
    }, 1000);
    return () => window.clearInterval(id);
  }, [expiresAt, provider, status]);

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

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const secs = String(secondsLeft % 60).padStart(2, "0");
  const planTitle =
    planPurchased === "lifetime" ? "Akses Penuh Selamanya" : "Akses Penuh 1 Tahun";
  const officialPrice =
    planPurchased === "lifetime"
      ? siteConfig.plans.lifetime.price
      : siteConfig.plans.yearly.price;
  const referralDiscount = Math.max(0, officialPrice - amount);

  const waMessage = [
    `Halo Admin ${siteConfig.name}, saya sudah transfer pembayaran:`,
    `• No. Invoice: ${orderId}`,
    `• Email Akun: ${userEmail}`,
    `• Paket: ${planTitle} (${formatRupiah(amount)})`,
    `• Tujuan Transfer: BRI / BNI a.n. DIMAS CHANDRA WINATA`,
    ``,
    `Berikut saya lampirkan bukti transfernya. Mohon bantu diaktifkan ya, terima kasih!`,
  ].join("\n");

  const waHref = `https://wa.me/${siteConfig.manualPayment.whatsappNumber}?text=${encodeURIComponent(waMessage)}`;

  const refUrl = referralCode
    ? `${siteConfig.url.replace(/\/+$/, "")}/?ref=${encodeURIComponent(referralCode)}`
    : null;
  const refShareText = referralCode && refUrl
    ? `Aku baru aktifkan Akses Penuh di TembusASN (63 paket / 6.930 soal SKD CPNS termasuk 33 Paket Eksklusif VIP kisi-kisi baru KepmenPANRB 674/2026 + pembahasan 5 lapis!).\n\nKalau mau ikut latihan gratis dulu atau upgrade lebih hemat Rp 2rb–3rb, pakai link & kodeku ya:\n${refUrl}\nKode Diskon: ${referralCode}`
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
        <div className="rounded-3xl border border-emerald-500/35 bg-[#121215] p-7 text-center shadow-[0_0_70px_-20px_rgba(16,185,129,0.45)] sm:p-10">
          <div className="mx-auto inline-flex h-16 w-16 items-center justify-center rounded-2xl border border-emerald-500/40 bg-emerald-500/15 text-emerald-400">
            <CheckCircle2 className="h-8 w-8" />
          </div>

          <span className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300">
            Pembayaran Terverifikasi
          </span>

          <h1 className="mt-3 text-2xl font-bold text-white sm:text-3xl">
            {planTitle} Sudah Aktif!
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#9A9AA6]">
            Invoice <span className="font-mono text-white">{orderId}</span> sebesar{" "}
            <strong className="text-white">{formatRupiah(amount)}</strong> telah lunas. Seluruh 63
            paket Tryout SKD (6.930 soal, termasuk 33 Paket Eksklusif VIP Ultra HOTS), Bank Salah
            Otomatis, 48 Flashcard Sakti, Radar Waktu, dan Roadmap 30 Hari kini terbuka penuh untuk
            akun <strong className="text-white">{userEmail}</strong>.
          </p>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Link
              href="/dashboard/packages"
              className="btn-glow inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#00D2FF] to-[#3B82F6] px-6 py-3 text-sm font-semibold text-[#06090F] transition-all hover:brightness-110"
            >
              Buka 63 Paket Tryout &amp; VIP
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/dashboard/roadmap"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/[0.12] bg-white/[0.04] px-5 py-3 text-sm font-medium text-white hover:bg-white/[0.08]"
            >
              Mulai Roadmap 30 Hari
            </Link>
          </div>

          <div className="mt-5 border-t border-white/[0.08] pt-5">
            <a
              href={siteConfig.community.whatsappGroupUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-500/35 bg-emerald-500/12 px-5 py-2.5 text-xs font-semibold text-emerald-200 transition-colors hover:bg-emerald-500/20"
            >
              <MessageCircle className="h-4 w-4 text-emerald-400" />
              Gabung {siteConfig.community.channelName}
            </a>
          </div>
        </div>

        {/* Post-Upgrade Viral Trigger: Balik Modal Yuk! */}
        {referralCode && refUrl && (
          <div className="rounded-3xl border border-[#00D2FF]/30 bg-gradient-to-br from-[#0F1828] via-[#121218] to-[#171226] p-6 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#00D2FF]/40 bg-[#00D2FF]/15 px-3 py-1 text-xs font-bold text-[#7DE2FF]">
                <Gift className="h-3.5 w-3.5" />
                Mau Balik Modal + Cuan?
              </span>
              <Link
                href="/dashboard/referral"
                className="text-xs font-semibold text-[#7DE2FF] hover:text-white"
              >
                Buka Dashboard Komisi →
              </Link>
            </div>

            <h2 className="mt-3 text-lg font-bold text-white">
              Ajak 4 Teman Belajarmu → Langsung Balik Modal!
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[#A4A8B8]">
              Teman yang daftar lewat linkmu otomatis dapat{" "}
              <strong className="text-emerald-300">diskon Rp 2.000–Rp 3.000</strong>, sementara
              kamu menerima <strong className="text-white">komisi Rp 4.000–Rp 10.000/teman</strong>{" "}
              yang bisa dicairkan tunai ke DANA/GoPay/ShopeePay/BRI/BNI (min. Rp 25.000).
            </p>

            <div className="mt-4 flex flex-col gap-2.5 rounded-2xl border border-white/[0.1] bg-[#0B0C11] p-3.5 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <p className="text-[10px] uppercase tracking-wider text-[#848494]">
                  Link &amp; Kode Referral Pribadimu
                </p>
                <p className="mt-0.5 truncate font-mono text-xs font-bold text-[#7DE2FF]">
                  {refUrl}
                </p>
              </div>
              <button
                type="button"
                onClick={() => void handleCopy("ref-link", refUrl)}
                className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-[#00D2FF]/40 bg-[#00D2FF]/15 px-3.5 py-2 text-xs font-bold text-[#7DE2FF] hover:bg-[#00D2FF]/25"
              >
                {copiedKey === "ref-link" ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                    Link Tersalin!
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
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-bold text-[#05180E] hover:bg-emerald-400"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                Bagikan ke Grup WA Pejuang
              </a>
              <a
                href={refThreadsHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-purple-400/35 bg-purple-500/15 px-4 py-2.5 text-xs font-bold text-purple-200 hover:bg-purple-500/25"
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
      {/* Left: Bank Transfer / Payment Panel */}
      <div className="rounded-2xl border border-white/[0.1] bg-[#121215] p-6 sm:p-7 lg:col-span-7">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] pb-4">
          <div className="flex items-center gap-2">
            <Building2 className="h-5 w-5 text-[#00D2FF]" />
            <h1 className="text-base font-bold text-white">
              {provider === "mayar" ? "Pembayaran QRIS Instan" : "Pembayaran Transfer Bank"}
            </h1>
          </div>
          {provider === "mayar" ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 font-mono text-xs font-semibold text-amber-300">
              <Clock className="h-3.5 w-3.5" />
              {mins}:{secs}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#00D2FF]/30 bg-[#00D2FF]/10 px-2.5 py-1 text-xs font-semibold text-[#7DE2FF]">
              BRI &amp; BNI
            </span>
          )}
        </div>

        <div className="mt-5">
          {provider === "mayar" ? (
            <div className="w-full rounded-2xl border border-white/[0.08] bg-[#0B0B0E] p-6 text-center">
              <p className="text-sm font-medium text-white">
                Invoice QRIS Mayar siap dibayar
              </p>
              <p className="mt-1.5 text-xs text-[#9A9AA6]">
                Klik tombol di bawah untuk membuka halaman QRIS resmi Mayar. Setelah selesai
                scan, halaman ini otomatis mendeteksi pembayaranmu.
              </p>
              <a
                href={paymentUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-glow mt-5 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#00D2FF] to-[#3B82F6] px-6 py-3 text-sm font-semibold text-[#06090F]"
              >
                Bayar via QRIS Mayar
                <ExternalLink className="h-4 w-4" />
              </a>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Total Nominal Transfer */}
              <div className="flex items-center justify-between rounded-xl border border-[#00D2FF]/25 bg-[#00D2FF]/[0.06] px-4 py-3.5">
                <div>
                  <p className="text-[11px] font-medium text-[#9A9AA6]">
                    Total Nominal Transfer
                  </p>
                  <p className="mt-0.5 font-mono text-2xl font-extrabold text-[#00D2FF]">
                    {formatRupiah(amount)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void handleCopy("amount", String(amount))}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.12] bg-white/[0.05] px-3 py-1.5 text-xs font-medium text-white transition-colors hover:border-[#00D2FF]/50 hover:bg-white/[0.1]"
                >
                  {copiedKey === "amount" ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                      Tersalin
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5 text-[#9A9AA6]" />
                      Salin Nominal
                    </>
                  )}
                </button>
              </div>

              {/* Daftar Rekening Bank (BRI & BNI) */}
              <div className="space-y-3">
                <p className="text-xs font-medium text-[#B4B4C2]">
                  Transfer ke salah satu rekening resmi berikut:
                </p>

                {siteConfig.manualPayment.bankAccounts.map((acc) => {
                  const key = `bank-${acc.bank}`;
                  const isCopied = copiedKey === key;
                  return (
                    <div
                      key={acc.bank}
                      className="flex flex-col justify-between gap-3 rounded-xl border border-white/[0.09] bg-[#0B0B0E] p-4 sm:flex-row sm:items-center"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="inline-flex rounded-md border border-[#00D2FF]/35 bg-[#00D2FF]/12 px-2 py-0.5 text-[11px] font-bold tracking-wider text-[#7DE2FF]">
                            {acc.bank}
                          </span>
                          <span className="text-[11px] text-[#8C8C9A]">
                            a.n. {acc.accountHolder}
                          </span>
                        </div>
                        <p className="mt-1.5 font-mono text-lg font-bold tracking-wide text-white">
                          {acc.accountNumber}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => void handleCopy(key, acc.accountNumber)}
                        className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg border border-white/[0.12] bg-white/[0.05] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:border-[#00D2FF]/50 hover:bg-white/[0.1]"
                      >
                        {isCopied ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-400" />
                            Rekening Tersalin
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5 text-[#9A9AA6]" />
                            Salin No. Rek
                          </>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* Langkah Konfirmasi WhatsApp */}
              <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/[0.06] p-4">
                <p className="text-xs font-semibold text-emerald-200">
                  Langkah Aktivasi Cepat:
                </p>
                <ol className="mt-2 list-decimal space-y-1 pl-4 text-xs leading-relaxed text-[#B4B4C2]">
                  <li>
                    Transfer <strong className="text-white">{formatRupiah(amount)}</strong> ke
                    rekening <strong className="text-white">BRI</strong> atau{" "}
                    <strong className="text-white">BNI</strong> di atas.
                  </li>
                  <li>
                    Klik tombol <strong className="text-white">Konfirmasi via WhatsApp</strong>{" "}
                    di bawah dan kirimkan bukti transfermu.
                  </li>
                  <li>
                    Admin langsung mengaktifkan paketmu — halaman ini otomatis terbuka begitu
                    terverifikasi.
                  </li>
                </ol>

                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-bold text-[#05180E] shadow-[0_8px_30px_-6px_rgba(16,185,129,0.55)] transition-all hover:bg-emerald-400"
                >
                  <MessageCircle className="h-4 w-4" />
                  Konfirmasi Pembayaran via WhatsApp
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>

                <p className="mt-2.5 text-center text-[11px] text-[#9A9AA6]">
                  WhatsApp Admin:{" "}
                  <span className="font-mono font-semibold text-white">
                    {siteConfig.manualPayment.whatsappDisplay}
                  </span>
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Live Polling Indicator */}
        <div className="mt-5 flex items-center justify-center gap-2 rounded-xl border border-white/[0.06] bg-[#0B0B0E] px-4 py-2.5 text-xs text-[#9A9AA6]">
          <span className="h-2 w-2 animate-pulse rounded-full bg-[#00D2FF]" />
          <span>Menunggu konfirmasi admin (status diperbarui otomatis)...</span>
        </div>
      </div>

      {/* Right: Order Summary */}
      <aside className="flex flex-col justify-between rounded-2xl border border-white/[0.1] bg-[#121215] p-6 lg:col-span-5">
        <div>
          <h2 className="text-sm font-bold text-white">Ringkasan Pesanan</h2>
          <div className="mt-4 space-y-3.5 text-xs">
            <div className="flex items-center justify-between border-b border-white/[0.06] pb-3">
              <span className="text-[#8C8C9A]">Nomor Invoice</span>
              <button
                type="button"
                onClick={() => void handleCopy("orderId", orderId)}
                className="inline-flex items-center gap-1.5 font-mono font-semibold text-white hover:text-[#7DE2FF]"
              >
                {orderId}
                {copiedKey === "orderId" ? (
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                ) : (
                  <Copy className="h-3.5 w-3.5 text-[#7A7A88]" />
                )}
              </button>
            </div>
            <div className="flex items-center justify-between border-b border-white/[0.06] pb-3">
              <span className="text-[#8C8C9A]">Paket Dipilih</span>
              <span className="font-semibold text-white">{planTitle}</span>
            </div>
            <div className="flex items-center justify-between border-b border-white/[0.06] pb-3">
              <span className="text-[#8C8C9A]">Masa Aktif</span>
              <span className="font-medium text-[#7DE2FF]">
                {planPurchased === "lifetime" ? "Selamanya (Permanen)" : "365 Hari"}
              </span>
            </div>
            <div className="flex items-center justify-between border-b border-white/[0.06] pb-3">
              <span className="text-[#8C8C9A]">Akun Tujuan</span>
              <span className="max-w-[180px] truncate font-medium text-white">{userEmail}</span>
            </div>
            {referralDiscount > 0 && (
              <>
                <div className="flex items-center justify-between border-b border-white/[0.06] pb-3">
                  <span className="text-[#8C8C9A]">Harga Normal</span>
                  <span className="font-mono text-[#8C8C9A] line-through">
                    {formatRupiah(officialPrice)}
                  </span>
                </div>
                <div className="flex items-center justify-between border-b border-white/[0.06] pb-3">
                  <span className="text-emerald-300">Diskon Kode Referral</span>
                  <span className="font-mono font-semibold text-emerald-300">
                    -{formatRupiah(referralDiscount)}
                  </span>
                </div>
              </>
            )}
            <div className="flex items-center justify-between pt-1">
              <span className="text-sm font-semibold text-white">Total Bayar</span>
              <span className="font-mono text-xl font-extrabold text-[#00D2FF]">
                {formatRupiah(amount)}
              </span>
            </div>
          </div>

          <div className="mt-6 rounded-xl border border-white/[0.07] bg-[#0B0B0E] p-4 text-[11px] leading-relaxed text-[#9A9AA6]">
            <div className="flex items-center gap-1.5 font-semibold text-white">
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
              Yang langsung terbuka setelah aktif:
            </div>
            <ul className="mt-2 list-disc space-y-1 pl-4">
              <li>Seluruh paket Tryout SKD lintas edisi (2025, 2026, 2027+)</li>
              <li>Kunci jawaban &amp; pembahasan lengkap semua soal</li>
              <li>Rincian bobot poin 1–5 setiap opsi TKP</li>
              <li>Pembahasan untuk riwayat tryout yang sudah kamu kerjakan</li>
            </ul>
          </div>
        </div>

        <Link
          href="/pricing"
          className="mt-6 block text-center text-xs font-medium text-[#8C8C9A] hover:text-white"
        >
          ← Ubah pilihan paket
        </Link>
      </aside>
    </div>
  );
}
