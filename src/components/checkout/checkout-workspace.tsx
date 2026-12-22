"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Copy,
  Check,
  ExternalLink,
  Loader2,
  QrCode,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { formatRupiah } from "@/lib/config";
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
}

/** Menghasilkan matriks pola QR deterministik bersih untuk visual simulasi QRIS lokal */
function buildMockQrMatrix(seed: string): boolean[][] {
  const size = 21;
  const grid: boolean[][] = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => false)
  );

  const drawFinder = (r0: number, c0: number) => {
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < 7; c++) {
        const isBorder = r === 0 || r === 6 || c === 0 || c === 6;
        const isCenter = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        grid[r0 + r][c0 + c] = isBorder || isCenter;
      }
    }
  };

  drawFinder(0, 0);
  drawFinder(0, size - 7);
  drawFinder(size - 7, 0);

  let hash = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const inFinder =
        (r < 8 && c < 8) || (r < 8 && c >= size - 8) || (r >= size - 8 && c < 8);
      if (inFinder) continue;
      hash ^= (r * 31 + c * 17) & 0xff;
      hash = Math.imul(hash, 16777619);
      grid[r][c] = (hash & 1) === 1;
    }
  }

  return grid;
}

export function CheckoutWorkspace({
  orderId,
  provider,
  planPurchased,
  amount,
  initialStatus,
  paymentUrl,
  qrString,
  expiresAt,
  userEmail,
}: CheckoutWorkspaceProps) {
  const router = useRouter();
  const [status, setStatus] = useState(initialStatus);
  const [copied, setCopied] = useState(false);
  const [simulating, setSimulating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [secondsLeft, setSecondsLeft] = useState<number>(() =>
    Math.max(0, Math.floor((new Date(expiresAt).getTime() - Date.now()) / 1000))
  );

  const qrMatrix = useMemo(
    () => buildMockQrMatrix(qrString ?? orderId),
    [qrString, orderId]
  );

  // Countdown batas bayar
  useEffect(() => {
    if (status !== "pending") return;
    const id = window.setInterval(() => {
      setSecondsLeft(
        Math.max(0, Math.floor((new Date(expiresAt).getTime() - Date.now()) / 1000))
      );
    }, 1000);
    return () => window.clearInterval(id);
  }, [expiresAt, status]);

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

  async function handleCopyOrder() {
    try {
      await navigator.clipboard.writeText(orderId);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  }

  async function handleSimulatePay() {
    setSimulating(true);
    setError(null);
    try {
      const res = await fetch(
        `/api/checkout/${encodeURIComponent(orderId)}/simulate-pay`,
        { method: "POST" }
      );
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setError(data.error ?? "Gagal memproses simulasi pembayaran.");
        setSimulating(false);
        return;
      }
      setStatus("paid");
      setSimulating(false);
      router.refresh();
    } catch {
      setError("Koneksi gagal. Silakan coba lagi.");
      setSimulating(false);
    }
  }

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const secs = String(secondsLeft % 60).padStart(2, "0");
  const planTitle =
    planPurchased === "lifetime" ? "Akses Penuh Selamanya" : "Akses Penuh 1 Tahun";

  if (status === "paid") {
    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-emerald-500/35 bg-[#121215] p-7 text-center shadow-[0_0_70px_-20px_rgba(16,185,129,0.45)] sm:p-10">
        <div className="mx-auto inline-flex h-16 w-16 items-center justify-center rounded-2xl border border-emerald-500/40 bg-emerald-500/15 text-emerald-400">
          <CheckCircle2 className="h-8 w-8" />
        </div>

        <span className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300">
          Pembayaran QRIS Terverifikasi
        </span>

        <h1 className="mt-3 text-2xl font-bold text-white sm:text-3xl">
          {planTitle} Sudah Aktif!
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[#9A9AA6]">
          Invoice <span className="font-mono text-white">{orderId}</span> sebesar{" "}
          <strong className="text-white">{formatRupiah(amount)}</strong> telah lunas. Seluruh
          paket Tryout SKD lintas edisi CPNS beserta kunci jawaban dan pembahasan lengkap kini
          terbuka untuk akun <strong className="text-white">{userEmail}</strong>.
        </p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link
            href="/dashboard/packages"
            className="btn-glow inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#00D2FF] to-[#3B82F6] px-6 py-3 text-sm font-semibold text-[#06090F] transition-all hover:brightness-110"
          >
            Buka Semua Paket Tryout
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/dashboard/history"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/[0.12] bg-white/[0.04] px-5 py-3 text-sm font-medium text-white hover:bg-white/[0.08]"
          >
            Buka Pembahasan Riwayat
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto grid max-w-4xl grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left: QRIS Scan Panel */}
      <div className="rounded-2xl border border-white/[0.1] bg-[#121215] p-6 sm:p-7 lg:col-span-7">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] pb-4">
          <div className="flex items-center gap-2">
            <QrCode className="h-5 w-5 text-[#00D2FF]" />
            <h1 className="text-base font-bold text-white">Pembayaran QRIS Instan</h1>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 font-mono text-xs font-semibold text-amber-300">
            <Clock className="h-3.5 w-3.5" />
            {mins}:{secs}
          </span>
        </div>

        <div className="mt-6 flex flex-col items-center">
          {provider === "mock" ? (
            <>
              <div className="rounded-2xl bg-white p-4 shadow-[0_20px_50px_-15px_rgba(0,210,255,0.25)]">
                <div className="mb-2 flex items-center justify-between border-b border-slate-200 pb-1.5 text-[10px] font-extrabold tracking-wider text-slate-800">
                  <span>QRIS</span>
                  <span className="text-sky-600">{formatRupiah(amount)}</span>
                </div>
                <svg
                  viewBox="0 0 21 21"
                  className="h-48 w-48 sm:h-52 sm:w-52"
                  shapeRendering="crispEdges"
                  aria-label="Kode QRIS Simulasi"
                >
                  <rect width="21" height="21" fill="#ffffff" />
                  {qrMatrix.map((row, rIdx) =>
                    row.map((filled, cIdx) =>
                      filled ? (
                        <rect
                          key={`${rIdx}-${cIdx}`}
                          x={cIdx}
                          y={rIdx}
                          width="1"
                          height="1"
                          fill="#0A0A0C"
                        />
                      ) : null
                    )
                  )}
                </svg>
              </div>

              <p className="mt-4 text-center text-xs text-[#9A9AA6]">
                Scan menggunakan GoPay, OVO, DANA, ShopeePay, BCA Mobile, Livin&apos;, BRImo,
                atau m-banking lainnya.
              </p>

              {/* Tombol Simulasi Khusus Mode Dev Lokal */}
              <div className="mt-5 w-full rounded-xl border border-amber-500/30 bg-amber-500/[0.07] p-4 text-center">
                <p className="text-[11px] font-medium text-amber-200">
                  Mode Simulasi QRIS aktif (<code>PAYMENT_PROVIDER=mock</code>). Klik tombol
                  di bawah untuk menguji aktivasi otomatis:
                </p>
                <button
                  type="button"
                  disabled={simulating}
                  onClick={() => void handleSimulatePay()}
                  className="btn-glow mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#00D2FF] to-[#3B82F6] px-4 py-2.5 text-xs font-semibold text-[#06090F] transition-all hover:brightness-110 disabled:opacity-60"
                >
                  {simulating ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Memverifikasi Pembayaran...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" />
                      Simulasikan Scan &amp; Bayar QRIS Sukses
                    </>
                  )}
                </button>
                {error && <p className="mt-2 text-xs text-rose-300">{error}</p>}
              </div>
            </>
          ) : (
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
          )}
        </div>

        {/* Live Polling Indicator */}
        <div className="mt-6 flex items-center justify-center gap-2 rounded-xl border border-white/[0.06] bg-[#0B0B0E] px-4 py-2.5 text-xs text-[#9A9AA6]">
          <span className="h-2 w-2 animate-pulse rounded-full bg-[#00D2FF]" />
          <span>Menunggu konfirmasi otomatis (cek status tiap 3 detik)...</span>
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
                onClick={() => void handleCopyOrder()}
                className="inline-flex items-center gap-1.5 font-mono font-semibold text-white hover:text-[#7DE2FF]"
              >
                {orderId}
                {copied ? (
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
              Yang langsung terbuka otomatis:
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
