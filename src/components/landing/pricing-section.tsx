"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Check,
  Crown,
  Gift,
  Lock,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  Loader2,
  AlertCircle,
  X,
} from "lucide-react";
import { formatRupiah, siteConfig, type PlanType } from "@/lib/config";

interface PricingSectionProps {
  isLoggedIn?: boolean;
  currentPlan?: PlanType;
}

const pricingCards = [
  {
    id: "free" as const,
    name: siteConfig.plans.free.name,
    price: siteConfig.plans.free.price,
    originalPrice: null as number | null,
    dailyNote: null as string | null,
    decoyNote: null as string | null,
    saveBadge: null as string | null,
    period: siteConfig.plans.free.periodLabel,
    description: siteConfig.plans.free.description,
    ctaLabel: "Mulai Akun Gratis",
    highlighted: false,
    features: [
      { label: "Gratis kerjakan 30 Paket Tryout Reguler (3.300 soal CPNS 2026 & 2027)", included: true },
      { label: "Bonus Kunci & Pembahasan Penuh + Drilling + Bank Salah di Paket HOTS #01 (2026 & 2027)", included: true },
      { label: "Tes Diagnostik Kilat 10 Menit, Radar Waktu, Zona Aman & Kartu Skor 9:16", included: true },
      { label: "48 Flashcard & Cheat Sheet, Catatan H-3, & Roadmap 30 Hari penuh", included: true },
      {
        label: "33 Paket Eksklusif VIP Ultra HOTS (674/2026) & pembahasan penuh seluruh 63 Paket (6.930 Soal)",
        included: false,
      },
    ],
  },
  {
    id: "yearly" as const,
    name: siteConfig.plans.yearly.name,
    price: siteConfig.plans.yearly.price,
    originalPrice: 49_000 as number | null,
    dailyNote: "Cuma Rp 41 / hari selama 1 tahun" as string | null,
    decoyNote: null as string | null,
    saveBadge: "Hemat 69%" as string | null,
    period: siteConfig.plans.yearly.periodLabel,
    description: siteConfig.plans.yearly.description,
    ctaLabel: "Pilih Paket 1 Tahun",
    highlighted: false,
    features: [
      { label: "Buka penuh 63 Paket Tryout (6.930 Soal: 30 Reguler + 33 Eksklusif VIP 674/2026)", included: true },
      { label: "Mode Drilling Instan 18 Topik + 930+ Diagram Visual, Cara Cepat & Bedah TKP 5→1", included: true },
      { label: "Bank Salah Otomatis (Spaced Repetition 2× Tuntas) & Resep Belajar 1-Klik", included: true },
      { label: "Radar Waktu Per Soal, 48 Flashcard & Cheat Sheet + Roadmap 30 Hari", included: true },
      { label: "Masa aktif penuh selama 365 hari (Transfer BRI / BNI)", included: true },
    ],
  },
  {
    id: "lifetime" as const,
    name: siteConfig.plans.lifetime.name,
    price: siteConfig.plans.lifetime.price,
    originalPrice: 99_000 as number | null,
    dailyNote: "Bayar sekali, bebas perpanjangan selamanya" as string | null,
    decoyNote:
      "Cuma tambah Rp 20.000 dari paket 1 tahun → aktif permanen lintas CPNS 2027, 2028 & semua update paket VIP!" as string | null,
    saveBadge: "Paling Banyak Dipilih · Hemat 65%" as string | null,
    period: siteConfig.plans.lifetime.periodLabel,
    badge: siteConfig.plans.lifetime.badge,
    description: siteConfig.plans.lifetime.description,
    ctaLabel: "Ambil Akses Selamanya",
    highlighted: true,
    features: [
      { label: "Fitur 100% sama dengan paket Premium 1 Tahun (Semua Fitur Juara)", included: true },
      { label: "Buka 6.930 soal & pembahasan (termasuk 33 Paket Eksklusif VIP), Drilling & Bank Salah", included: true },
      { label: "Radar Waktu Per Soal, 48 Flashcard Cheat Sheet & Roadmap 30 Hari", included: true },
      { label: "Gratis seluruh update paket Tryout SKD & fitur belajar masa depan", included: true },
      { label: "Aktif selamanya — cukup bayar sekali (Transfer BRI / BNI)", included: true },
    ],
  },
];

export function PricingSection({
  isLoggedIn = false,
  currentPlan = "free",
}: PricingSectionProps) {
  const router = useRouter();
  const [loadingPlan, setLoadingPlan] = useState<"yearly" | "lifetime" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [refInput, setRefInput] = useState("");
  const [checkingRef, setCheckingRef] = useState(false);
  const [refFeedback, setRefFeedback] = useState<string | null>(null);
  const [appliedRef, setAppliedRef] = useState<{
    code: string;
    referrerName: string;
    yearlyDiscount: number;
    lifetimeDiscount: number;
  } | null>(null);

  async function validateReferral(codeToCheck: string, silent = false) {
    const cleaned = codeToCheck.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (!cleaned) {
      setAppliedRef(null);
      if (!silent) setRefFeedback(null);
      return;
    }
    setCheckingRef(true);
    if (!silent) setRefFeedback(null);
    try {
      const res = await fetch(`/api/referral/validate?code=${encodeURIComponent(cleaned)}`);
      const data = (await res.json()) as {
        valid?: boolean;
        code?: string;
        referrerName?: string;
        yearlyDiscount?: number;
        lifetimeDiscount?: number;
        reason?: string;
      };
      if (data.valid && data.code) {
        setAppliedRef({
          code: data.code,
          referrerName: data.referrerName ?? "Pejuang TembusASN",
          yearlyDiscount: data.yearlyDiscount ?? siteConfig.referral.yearly.discount,
          lifetimeDiscount: data.lifetimeDiscount ?? siteConfig.referral.lifetime.discount,
        });
        setRefInput(data.code);
        setRefFeedback(null);
      } else {
        setAppliedRef(null);
        if (!silent) setRefFeedback(data.reason ?? "Kode referral tidak valid.");
      }
    } catch {
      if (!silent) setRefFeedback("Gagal memeriksa kode referral.");
    } finally {
      setCheckingRef(false);
    }
  }

  useEffect(() => {
    let active = true;
    let stored: string | null = null;
    try {
      stored = window.localStorage.getItem(siteConfig.referral.cookieName);
    } catch {
      // ignore
    }
    if (!stored) return;
    const cleaned = stored.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (!cleaned) return;

    fetch(`/api/referral/validate?code=${encodeURIComponent(cleaned)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          data: {
            valid?: boolean;
            code?: string;
            referrerName?: string;
            yearlyDiscount?: number;
            lifetimeDiscount?: number;
          } | null
        ) => {
          if (!active || !data?.valid || !data.code) return;
          setRefInput(data.code);
          setAppliedRef({
            code: data.code,
            referrerName: data.referrerName ?? "Pejuang TembusASN",
            yearlyDiscount: data.yearlyDiscount ?? siteConfig.referral.yearly.discount,
            lifetimeDiscount: data.lifetimeDiscount ?? siteConfig.referral.lifetime.discount,
          });
        }
      )
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  async function handleCheckout(planId: "yearly" | "lifetime") {
    if (!isLoggedIn) {
      router.push(`/login?plan=${planId}`);
      return;
    }

    setLoadingPlan(planId);
    setError(null);

    try {
      const res = await fetch("/api/checkout/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planId,
          referralCode: appliedRef?.code ?? undefined,
        }),
      });
      const data = (await res.json()) as {
        checkoutUrl?: string;
        error?: string;
      };

      if (!res.ok) {
        if (res.status === 401) {
          router.push(`/login?plan=${planId}`);
          return;
        }
        setError(data.error ?? "Gagal membuat invoice pembayaran.");
        setLoadingPlan(null);
        return;
      }

      if (data.checkoutUrl) {
        router.push(data.checkoutUrl);
      }
    } catch {
      setError("Koneksi bermasalah. Silakan coba lagi.");
      setLoadingPlan(null);
    }
  }

  return (
    <section id="harga" className="relative py-20 sm:py-24">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-12 -z-10 flex justify-center"
      >
        <div className="h-[340px] w-[720px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(139,92,246,0.14)_0%,rgba(0,210,255,0.08)_45%,transparent_72%)] blur-3xl" />
      </div>

      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center rounded-full border border-[#8B5CF6]/30 bg-[#8B5CF6]/10 px-3 py-1 text-xs font-medium text-[#C4B5FD]">
            Pilihan Akses Penuh
          </span>
          <h2 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Satu kualitas Premium, pilih durasi sesuai{" "}
            <span className="font-serif text-[1.12em] font-normal italic text-[#00D2FF]">
              targetmu
            </span>
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#9A9AA6] sm:text-base">
            30 Paket Reguler (3.300 soal) gratis dikerjakan dengan pembahasan penuh di Paket HOTS
            #01 (2026 &amp; 2027). Upgrade ke{" "}
            <strong className="text-white">Rp 15.000/tahun</strong> atau{" "}
            <strong className="text-white">Rp 35.000 selamanya</strong> (fitur 100% sama) untuk
            membuka penuh <strong className="text-white">63 paket (6.930 soal)</strong> termasuk{" "}
            <strong className="text-[#7DE2FF]">33 Paket Eksklusif VIP Ultra HOTS KepmenPANRB 674/2026</strong>!
          </p>
        </div>

        {error && (
          <div className="mx-auto mt-6 flex max-w-xl items-center justify-center gap-2 rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Value Stack Highlight: 33 Paket Eksklusif VIP KepmenPANRB 674/2026 */}
        <div className="mx-auto mt-8 max-w-4xl rounded-2xl border border-amber-400/25 bg-gradient-to-r from-amber-500/[0.08] via-[#121218] to-[#00D2FF]/[0.07] p-4 sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-2.5">
              <Crown className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
              <p className="text-xs leading-relaxed text-[#E2E4EE]">
                <strong className="text-amber-200">Baru! 33 Paket Eksklusif VIP Ultra HOTS</strong>{" "}
                sudah 100% mengikuti kisi-kisi terbaru{" "}
                <strong className="text-white">KepmenPANRB No. 674/2026</strong>: Penalaran
                Induktif, Perbandingan 3 Data (P-Q-R), Figural Matriks 3×3 SVG A–E, &amp; TKP
                Adaptasi AI/SPBE/UU PDP — total <strong className="text-[#7DE2FF]">63 Paket (6.930 Soal)</strong>!
              </p>
            </div>
            <span className="shrink-0 self-start rounded-full border border-emerald-500/35 bg-emerald-500/12 px-3 py-1 text-[11px] font-bold text-emerald-300 sm:self-center">
              0 Soal Duplikat
            </span>
          </div>
        </div>

        {/* Referral Code Discount Bar */}
        <div className="mx-auto mt-5 max-w-xl rounded-2xl border border-white/[0.09] bg-[#121216] p-4">
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#D4D4E2] sm:shrink-0">
              <Gift className="h-4 w-4 text-[#00D2FF]" />
              <span>Kode Referral Teman:</span>
            </div>
            <div className="flex flex-1 items-center gap-2">
              <input
                type="text"
                value={refInput}
                onChange={(e) => setRefInput(e.target.value.toUpperCase())}
                placeholder="Misal: DIMAS7F2A (Diskon Rp 2rb–3rb)"
                className="w-full rounded-xl border border-white/[0.1] bg-[#0A0B10] px-3 py-2 font-mono text-xs uppercase text-white placeholder:font-sans placeholder:normal-case placeholder:text-[#666676] focus:border-[#00D2FF]/60 focus:outline-none"
              />
              {appliedRef ? (
                <button
                  type="button"
                  onClick={() => {
                    setAppliedRef(null);
                    setRefInput("");
                    setRefFeedback(null);
                  }}
                  title="Hapus kode referral"
                  className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-white/[0.12] bg-white/[0.05] px-3 py-2 text-xs font-semibold text-[#C8C8D4] hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  disabled={checkingRef || !refInput.trim()}
                  onClick={() => void validateReferral(refInput, false)}
                  className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-[#00D2FF]/40 bg-[#00D2FF]/15 px-3.5 py-2 text-xs font-bold text-[#7DE2FF] hover:bg-[#00D2FF]/25 disabled:opacity-45"
                >
                  {checkingRef ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Pakai"}
                </button>
              )}
            </div>
          </div>
          {appliedRef && (
            <p className="mt-2.5 flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
              <Check className="h-3.5 w-3.5" />
              Kode <span className="font-mono">{appliedRef.code}</span> aktif! Diskon{" "}
              {formatRupiah(appliedRef.yearlyDiscount)} (1 Tahun) atau{" "}
              {formatRupiah(appliedRef.lifetimeDiscount)} (Selamanya) otomatis diterapkan.
            </p>
          )}
          {refFeedback && <p className="mt-2 text-xs text-rose-300">{refFeedback}</p>}
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {pricingCards.map((plan, idx) => {
            const isLifetimeOwned = currentPlan === "lifetime";
            const isAlreadyYearly = currentPlan === "yearly" && plan.id === "yearly";
            const discount =
              appliedRef && plan.id === "yearly"
                ? appliedRef.yearlyDiscount
                : appliedRef && plan.id === "lifetime"
                  ? appliedRef.lifetimeDiscount
                  : 0;
            const finalPrice = Math.max(0, plan.price - discount);

            return (
              <motion.div
                key={plan.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.05 }}
                transition={{ duration: 0.45, delay: idx * 0.08 }}
                className={`relative flex flex-col justify-between rounded-2xl p-6 sm:p-7 ${
                  plan.highlighted
                    ? "border border-[#00D2FF]/45 bg-gradient-to-b from-[#151821] via-[#121218] to-[#111116] shadow-[0_0_50px_-15px_rgba(0,210,255,0.35)]"
                    : "glass-card"
                }`}
              >
                {plan.badge && (
                  <div className="absolute -top-3.5 right-6 inline-flex items-center gap-1 rounded-full border border-[#00D2FF]/40 bg-[#0A0F16] px-3 py-1 text-[11px] font-semibold text-[#7DE2FF] shadow-[0_0_20px_rgba(0,210,255,0.35)]">
                    <Sparkles className="h-3 w-3" />
                    {plan.badge}
                  </div>
                )}

                <div>
                  <h3 className="text-base font-semibold text-white">{plan.name}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#9A9AA6]">
                    {plan.description}
                  </p>

                  <div className="mt-6 flex flex-wrap items-baseline gap-2">
                    {discount > 0 ? (
                      <span className="text-base font-semibold text-[#7A7A8C] line-through">
                        {formatRupiah(plan.price)}
                      </span>
                    ) : plan.originalPrice ? (
                      <span className="text-base font-semibold text-[#7A7A8C] line-through">
                        {formatRupiah(plan.originalPrice)}
                      </span>
                    ) : null}
                    <span className="text-4xl font-extrabold tracking-tight text-white">
                      {formatRupiah(finalPrice)}
                    </span>
                    <span className="text-xs font-medium text-[#8C8C9A]">{plan.period}</span>
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    {plan.saveBadge && (
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                          plan.highlighted
                            ? "border border-[#00D2FF]/40 bg-[#00D2FF]/15 text-[#7DE2FF]"
                            : "border border-white/[0.12] bg-white/[0.06] text-[#D4D4E0]"
                        }`}
                      >
                        {plan.saveBadge}
                      </span>
                    )}
                    {discount > 0 && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/35 bg-emerald-500/12 px-2.5 py-0.5 text-[10px] font-bold text-emerald-300">
                        + Hemat {formatRupiah(discount)} (Referral)
                      </span>
                    )}
                  </div>
                  {plan.dailyNote && (
                    <p className="mt-2 text-[11px] font-medium text-[#9A9AA6]">{plan.dailyNote}</p>
                  )}
                  {plan.decoyNote && (
                    <p className="mt-2.5 rounded-xl border border-[#00D2FF]/25 bg-[#00D2FF]/[0.07] px-3 py-2 text-[11px] leading-snug font-medium text-[#BDEEFF]">
                      {plan.decoyNote}
                    </p>
                  )}

                  <div className="my-6 h-px bg-white/[0.08]" />

                  <ul className="space-y-3 text-sm">
                    {plan.features.map((feat) => (
                      <li
                        key={feat.label}
                        className={`flex items-start gap-2.5 ${
                          feat.included ? "text-[#D8D8E4]" : "text-[#636370]"
                        }`}
                      >
                        {feat.included ? (
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#00D2FF]" />
                        ) : (
                          <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#555562]" />
                        )}
                        <span className="leading-snug">{feat.label}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-8">
                  {plan.id === "free" ? (
                    <Link
                      href={isLoggedIn ? "/dashboard" : "/login?mode=register"}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/[0.12] bg-white/[0.04] px-4 py-3 text-sm font-semibold text-white transition-all hover:border-white/[0.22] hover:bg-white/[0.08]"
                    >
                      {isLoggedIn ? "Ke Dashboard Latihan" : plan.ctaLabel}
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  ) : isLifetimeOwned ? (
                    <button
                      type="button"
                      disabled
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-500/35 bg-emerald-500/15 px-4 py-3 text-sm font-semibold text-emerald-300 opacity-90"
                    >
                      <Check className="h-4 w-4" />
                      Akses Selamanya Sudah Aktif
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={loadingPlan !== null}
                      onClick={() => void handleCheckout(plan.id)}
                      className={`inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition-all disabled:opacity-60 ${
                        plan.highlighted
                          ? "btn-glow bg-gradient-to-r from-[#00D2FF] to-[#3B82F6] text-[#06090F] hover:brightness-110"
                          : "border border-white/[0.12] bg-white/[0.04] text-white hover:border-white/[0.22] hover:bg-white/[0.08]"
                      }`}
                    >
                      {loadingPlan === plan.id ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Membuat Invoice...
                        </>
                      ) : (
                        <>
                          {isAlreadyYearly ? "Perpanjang +1 Tahun" : plan.ctaLabel}
                          <ArrowRight className="h-4 w-4" />
                        </>
                      )}
                    </button>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Trust & Anti-Ragu Strip */}
        <div className="mx-auto mt-8 flex max-w-4xl flex-wrap items-center justify-center gap-x-6 gap-y-2 rounded-2xl border border-white/[0.07] bg-white/[0.02] px-5 py-3.5 text-xs text-[#9A9AA6]">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            Aktif cepat setelah konfirmasi WhatsApp Admin
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Sparkles className="h-4 w-4 text-[#00D2FF]" />
            Harga transparan — tanpa biaya langganan tersembunyi
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Gift className="h-4 w-4 text-purple-300" />
            Bisa balik modal lewat Program Referral (komisi Rp 4rb–10rb/teman)
          </span>
        </div>
      </div>
    </section>
  );
}
