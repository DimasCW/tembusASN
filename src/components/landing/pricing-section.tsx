"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Check, Lock, Sparkles, ArrowRight, Loader2, AlertCircle } from "lucide-react";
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
    period: siteConfig.plans.free.periodLabel,
    description: siteConfig.plans.free.description,
    ctaLabel: "Mulai Akun Gratis",
    highlighted: false,
    features: [
      { label: "Gratis kerjakan seluruh 30 Paket Tryout (3.300 soal CPNS 2026 & 2027)", included: true },
      { label: "Bonus Kunci & Pembahasan Penuh + Drilling + Bank Salah di Paket HOTS #01 (2026 & 2027)", included: true },
      { label: "Resep Belajar 1-Klik, Radar Waktu, Zona Aman 3× Formasi & Kartu Skor 9:16", included: true },
      { label: "48 Flashcard & Cheat Sheet, Catatan H-3, & Roadmap 30 Hari penuh", included: true },
      {
        label: "Kunci jawaban, Cara Jawab Cepat & pembahasan penuh 28 Paket Lanjutan (Paket #02–#20)",
        included: false,
      },
    ],
  },
  {
    id: "yearly" as const,
    name: siteConfig.plans.yearly.name,
    price: siteConfig.plans.yearly.price,
    period: siteConfig.plans.yearly.periodLabel,
    description: siteConfig.plans.yearly.description,
    ctaLabel: "Pilih Paket 1 Tahun",
    highlighted: false,
    features: [
      { label: "Buka penuh 30 Paket Tryout 2026 & 2027 (3.300 Soal + 1.100+ Diagram)", included: true },
      { label: "Mode Drilling Instan 18 Topik + Cara Jawab Cepat & Bedah TKP 5→1", included: true },
      { label: "Bank Salah Otomatis (Spaced Repetition 2× Tuntas) & Resep Belajar 1-Klik", included: true },
      { label: "Radar Waktu Per Soal, 48 Flashcard & Cheat Sheet + Roadmap 30 Hari", included: true },
      { label: "Masa aktif penuh selama 365 hari (Transfer BRI / BNI)", included: true },
    ],
  },
  {
    id: "lifetime" as const,
    name: siteConfig.plans.lifetime.name,
    price: siteConfig.plans.lifetime.price,
    period: siteConfig.plans.lifetime.periodLabel,
    badge: siteConfig.plans.lifetime.badge,
    description: siteConfig.plans.lifetime.description,
    ctaLabel: "Ambil Akses Selamanya",
    highlighted: true,
    features: [
      { label: "Fitur 100% sama dengan paket Premium 1 Tahun (Semua Fitur Juara)", included: true },
      { label: "Buka 3.300 pembahasan, Mode Drilling, Bank Salah & Resep Belajar 1-Klik", included: true },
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
        body: JSON.stringify({ planId }),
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
            30 Paket Super HOTS edisi 2026 &amp; 2027 (3.300 soal) + Mode Drilling — gratis coba
            lengkap dengan pembahasan penuh di Paket HOTS #01 (2026 &amp; 2027). Upgrade ke{" "}
            <strong className="text-white">Rp 15.000/tahun</strong> atau{" "}
            <strong className="text-white">Rp 35.000 selamanya</strong> (fitur 100% sama) untuk
            membuka kunci jawaban, Cara Jawab Cepat &amp; pembahasan seluruh 30 paket!
          </p>
        </div>

        {error && (
          <div className="mx-auto mt-6 flex max-w-xl items-center justify-center gap-2 rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {pricingCards.map((plan, idx) => {
            const isLifetimeOwned = currentPlan === "lifetime";
            const isAlreadyYearly = currentPlan === "yearly" && plan.id === "yearly";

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

                  <div className="mt-6 flex items-baseline gap-1.5">
                    <span className="text-4xl font-extrabold tracking-tight text-white">
                      {formatRupiah(plan.price)}
                    </span>
                    <span className="text-xs font-medium text-[#8C8C9A]">{plan.period}</span>
                  </div>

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
                          Membuat Invoice QRIS...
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
      </div>
    </section>
  );
}
