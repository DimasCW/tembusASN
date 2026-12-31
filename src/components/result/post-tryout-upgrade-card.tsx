"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Check,
  Clock,
  Crown,
  Gift,
  Loader2,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { formatRupiah, siteConfig } from "@/lib/config";

interface PostTryoutUpgradeCardProps {
  totalScore: number;
  passedPg: boolean;
  submittedAtIso: string | null;
  isFreeExplanationPkg: boolean;
}

const OFFER_WINDOW_MS = 24 * 60 * 60 * 1000;

export function PostTryoutUpgradeCard({
  totalScore,
  passedPg,
  submittedAtIso,
  isFreeExplanationPkg,
}: PostTryoutUpgradeCardProps) {
  const router = useRouter();
  const [loadingPlan, setLoadingPlan] = useState<"yearly" | "lifetime" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [remainingMs, setRemainingMs] = useState<number>(() => {
    const base = submittedAtIso ? new Date(submittedAtIso).getTime() : Date.now();
    const safeBase = Number.isFinite(base) ? base : Date.now();
    return Math.max(0, safeBase + OFFER_WINDOW_MS - Date.now());
  });

  useEffect(() => {
    if (!submittedAtIso) return;
    const endAt = new Date(submittedAtIso).getTime() + OFFER_WINDOW_MS;
    if (!Number.isFinite(endAt)) return;

    const tick = () => {
      setRemainingMs(Math.max(0, endAt - Date.now()));
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [submittedAtIso]);

  const gapToSafeZone = Math.max(0, siteConfig.safeZoneTargets.total - totalScore);
  const isWithinWindow = remainingMs > 0;
  const hrs = String(Math.floor(remainingMs / 3_600_000)).padStart(2, "0");
  const mins = String(Math.floor((remainingMs % 3_600_000) / 60_000)).padStart(2, "0");
  const secs = String(Math.floor((remainingMs % 60_000) / 1_000)).padStart(2, "0");

  async function handleCheckout(planId: "yearly" | "lifetime") {
    setLoadingPlan(planId);
    setError(null);
    try {
      let storedRef: string | undefined;
      try {
        const raw = window.localStorage.getItem(siteConfig.referral.cookieName);
        if (raw && raw.trim().length >= 4) {
          storedRef = raw.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
        }
      } catch {
        // ignore
      }

      const res = await fetch("/api/checkout/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planId,
          referralCode: storedRef || undefined,
        }),
      });
      const data = (await res.json()) as { checkoutUrl?: string; error?: string };
      if (!res.ok || !data.checkoutUrl) {
        setError(data.error ?? "Gagal membuat invoice. Coba buka halaman harga.");
        setLoadingPlan(null);
        return;
      }
      router.push(data.checkoutUrl);
    } catch {
      setError("Koneksi bermasalah. Silakan coba lagi.");
      setLoadingPlan(null);
    }
  }

  return (
    <section className="relative overflow-hidden rounded-3xl border border-[#00D2FF]/35 bg-gradient-to-br from-[#0F1729] via-[#12121A] to-[#191129] p-6 shadow-[0_0_60px_-25px_rgba(0,210,255,0.45)] sm:p-8">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-20 h-64 w-64 rounded-full bg-[#00D2FF]/15 blur-3xl"
      />

      <div className="relative">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-500/15 px-3 py-1 text-xs font-bold text-amber-200">
              <Crown className="h-3.5 w-3.5" />
              Langkah Selanjutnya Menuju Zona Aman 420+
            </span>
            {isWithinWindow && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#00D2FF]/35 bg-[#00D2FF]/12 px-3 py-1 font-mono text-[11px] font-bold text-[#7DE2FF]">
                <Clock className="h-3 w-3" />
                Momen Evaluasi 24 Jam: {hrs}:{mins}:{secs}
              </span>
            )}
          </div>
          <Link
            href="/pricing"
            className="text-xs font-semibold text-[#7DE2FF] hover:text-white"
          >
            Lihat detail lengkap paket →
          </Link>
        </div>

        <h2 className="mt-4 text-xl font-bold tracking-tight text-white sm:text-2xl">
          {gapToSafeZone > 0 ? (
            <>
              Skormu <span className="font-mono text-[#00D2FF]">{totalScore}</span> — butuh{" "}
              <span className="text-amber-300">+{gapToSafeZone} poin</span> lagi untuk tembus Zona
              Aman 420!
            </>
          ) : passedPg ? (
            <>
              Mantap, skormu sudah tembus Zona Aman! Uji mentalmu di{" "}
              <span className="text-[#7DE2FF]">33 Paket Eksklusif VIP Ultra HOTS</span>
            </>
          ) : (
            <>
              Total skor sudah tinggi, tapi masih ada subtes di bawah PG — tuntaskan lewat{" "}
              <span className="text-[#7DE2FF]">Drilling &amp; 33 Paket VIP 674/2026</span>
            </>
          )}
        </h2>

        <p className="mt-2 max-w-2xl text-xs leading-relaxed text-[#A8B0C2] sm:text-sm">
          {isFreeExplanationPkg
            ? "Kamu baru saja melihat sendiri kualitas pembahasan 5 lapis di Paket HOTS #01. Jangan berhenti di 1 paket saja — buka penuh 63 Paket (6.930 Soal) termasuk 33 Paket Eksklusif VIP terbaru KepmenPANRB 674/2026 (Penalaran Induktif, 3 Data P-Q-R, Matriks 3×3 & TKP AI/UU PDP)."
            : "Aktifkan Akses Penuh sekarang untuk langsung membuka kunci jawaban, Cara Jawab Cepat, 930+ Diagram Visual, serta 33 Paket Eksklusif VIP terbaru KepmenPANRB 674/2026."}
        </p>

        {error && (
          <div className="mt-4 rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-200">
            {error}
          </div>
        )}

        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
          {/* Option A: Lifetime (Highlighted Decoy Winner) */}
          <div className="relative flex flex-col justify-between rounded-2xl border border-[#00D2FF]/50 bg-[#0D1320]/90 p-5 shadow-[0_0_36px_-14px_rgba(0,210,255,0.4)]">
            <span className="absolute -top-3 right-4 inline-flex items-center gap-1 rounded-full border border-[#00D2FF]/45 bg-[#08101C] px-2.5 py-0.5 text-[10px] font-bold text-[#7DE2FF]">
              <Sparkles className="h-3 w-3" />
              Paling Hemat • Sekali Bayar
            </span>

            <div>
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-white">Premium Selamanya (SKD)</h3>
                <span className="rounded-md bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                  Hemat 54%
                </span>
              </div>
              <div className="mt-2.5 flex items-baseline gap-2">
                <span className="text-xs font-semibold text-[#7A7A8C] line-through">
                  Rp 149.000
                </span>
                <span className="font-mono text-2xl font-extrabold text-white">
                  {formatRupiah(siteConfig.plans.lifetime.price)}
                </span>
                <span className="text-[11px] text-[#8C8C9A]">sekali bayar</span>
              </div>
              <p className="mt-2 rounded-lg border border-[#00D2FF]/20 bg-[#00D2FF]/[0.06] px-2.5 py-1.5 text-[11px] text-[#BDEEFF]">
                Lebih hemat dari 2× perpanjangan → aktif permanen untuk seluruh paket SKD CPNS
                lintas periode 2027, 2028 &amp; update kisi-kisi SKD!
              </p>
              <ul className="mt-3 space-y-1.5 text-xs text-[#D4D8E4]">
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 shrink-0 text-[#00D2FF]" />
                  Full 63 Paket (6.930 Soal) + 33 Paket VIP 674/2026
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 shrink-0 text-[#00D2FF]" />
                  Drilling 18 Topik, Bank Salah &amp; Gym TIU Tanpa Batas
                </li>
              </ul>
            </div>

            <button
              type="button"
              disabled={loadingPlan !== null}
              onClick={() => void handleCheckout("lifetime")}
              className="btn-glow mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#00D2FF] to-[#3B82F6] px-4 py-3 text-xs font-bold text-[#06090F] hover:brightness-110 disabled:opacity-60"
            >
              {loadingPlan === "lifetime" ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Menyiapkan Invoice...
                </>
              ) : (
                <>
                  Ambil Akses Selamanya
                  <ArrowRight className="h-3.5 w-3.5" />
                </>
              )}
            </button>
          </div>

          {/* Option B: Yearly */}
          <div className="flex flex-col justify-between rounded-2xl border border-white/[0.1] bg-[#0B0C11]/90 p-5">
            <div>
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-white">Premium 1 Tahun</h3>
                <span className="rounded-md bg-white/[0.06] px-2 py-0.5 text-[10px] font-semibold text-[#B4B4C2]">
                  Rp 96 / hari
                </span>
              </div>
              <div className="mt-2.5 flex items-baseline gap-2">
                <span className="text-xs font-semibold text-[#7A7A8C] line-through">
                  Rp 49.000
                </span>
                <span className="font-mono text-2xl font-extrabold text-white">
                  {formatRupiah(siteConfig.plans.yearly.price)}
                </span>
                <span className="text-[11px] text-[#8C8C9A]">/ 365 hari</span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[#9A9AA6]">
                Fitur 100% sama dengan paket Selamanya: membuka penuh 63 paket, 33 Paket Eksklusif
                VIP 674/2026, pembahasan 5 lapis &amp; Drilling Instan selama 1 tahun.
              </p>
              <ul className="mt-3 space-y-1.5 text-xs text-[#C8C8D4]">
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  Cocok untuk target langsung lulus CPNS 2026–2027
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  Bisa upgrade ke Selamanya kapan pun
                </li>
              </ul>
            </div>

            <button
              type="button"
              disabled={loadingPlan !== null}
              onClick={() => void handleCheckout("yearly")}
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/[0.15] bg-white/[0.05] px-4 py-3 text-xs font-bold text-white hover:border-[#00D2FF]/50 hover:bg-white/[0.1] disabled:opacity-60"
            >
              {loadingPlan === "yearly" ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Menyiapkan Invoice...
                </>
              ) : (
                <>
                  Pilih Akses 1 Tahun
                  <ArrowRight className="h-3.5 w-3.5" />
                </>
              )}
            </button>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.07] pt-3.5 text-[11px] text-[#9A9AA6]">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
            Aktif cepat setelah konfirmasi · Akses langsung terbuka penuh
          </span>
          <Link
            href="/pricing"
            className="inline-flex items-center gap-1 text-[#7DE2FF] hover:underline"
          >
            <Gift className="h-3 w-3" />
            Punya kode referral teman/kreator? Masukkan di halaman harga
          </Link>
        </div>
      </div>
    </section>
  );
}
