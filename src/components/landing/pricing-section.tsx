"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Check,
  Crown,
  Gift,
  Lock,
  ShieldCheck,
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
      { label: "Gratis kerjakan 30 paket tryout reguler (3.300 soal edisi 2026 & 2027)", included: true },
      { label: "Kunci & pembahasan penuh gratis di Paket #01 (2026 & 2027)", included: true },
      { label: "Tes Kilat 10 menit, Arena By-1, Mode Survival & Prediktor SKB", included: true },
      { label: "48 Flashcard Audio, Catatan H-3, dan Roadmap 30 Hari", included: true },
      {
        label: "33 paket VIP (KepmenPANRB 674/2026) & pembahasan lengkap semua 63 paket",
        included: false,
      },
    ],
  },
  {
    id: "yearly" as const,
    name: siteConfig.plans.yearly.name,
    price: siteConfig.plans.yearly.price,
    originalPrice: 49_000 as number | null,
    dailyNote: "Sekitar Rp 41 per hari selama setahun" as string | null,
    decoyNote: null as string | null,
    saveBadge: "Hemat 69%" as string | null,
    period: siteConfig.plans.yearly.periodLabel,
    description: siteConfig.plans.yearly.description,
    ctaLabel: "Pilih Paket 1 Tahun",
    highlighted: false,
    features: [
      { label: "Buka semua 63 paket (30 reguler + 33 paket VIP sesuai KepmenPANRB 674/2026)", included: true },
      { label: "Pembahasan lengkap dari nol + 930+ diagram visual & bedah poin TKP 5→1", included: true },
      { label: "Mode Drilling 18 topik, Bank Salah otomatis & Peta Kisi-Kisi penuh", included: true },
      { label: "Gym Hitung TIU tanpa batas, 48 Flashcard Audio & Roadmap 30 Hari", included: true },
      { label: "Aktif 365 hari penuh (Transfer BRI / BNI)", included: true },
    ],
  },
  {
    id: "lifetime" as const,
    name: siteConfig.plans.lifetime.name,
    price: siteConfig.plans.lifetime.price,
    originalPrice: 99_000 as number | null,
    dailyNote: "Bayar sekali saja, nggak perlu perpanjang lagi" as string | null,
    decoyNote:
      "Cuma tambah Rp 20.000 dari paket 1 tahun, aktif terus sampai periode CPNS 2027, 2028, dan tambahan soal baru." as string | null,
    saveBadge: "Paling banyak dipilih" as string | null,
    period: siteConfig.plans.lifetime.periodLabel,
    badge: siteConfig.plans.lifetime.badge,
    description: siteConfig.plans.lifetime.description,
    ctaLabel: "Ambil Akses Selamanya",
    highlighted: true,
    features: [
      { label: "Isinya 100% sama dengan paket 1 Tahun (semua 63 paket / 6.930 soal)", included: true },
      { label: "Termasuk 33 paket VIP terbaru + pembahasan lengkap semua paket", included: true },
      { label: "Drilling 18 topik, Bank Salah otomatis, Gym TIU & Peta Kisi-Kisi", included: true },
      { label: "Otomatis dapat tambahan paket tryout & pembaruan fitur ke depan", included: true },
      { label: "Aktif selamanya — cukup sekali bayar (Transfer BRI / BNI)", included: true },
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
        if (!silent) setRefFeedback(data.reason ?? "Kode referral tidak ditemukan.");
      }
    } catch {
      if (!silent) setRefFeedback("Gagal memeriksa kode referral. Coba lagi sebentar.");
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
    <section id="harga" className="py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold tracking-wide text-[#0F766E] dark:text-[#2DD4BF]">
            Pilihan akses
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-[-0.025em] text-[#18181B] sm:text-4xl dark:text-[#F4F3EE]">
            Bisa mulai gratis dulu, upgrade kapan pun kamu{" "}
            <span className="font-serif text-[1.12em] font-normal italic text-[#0F766E] dark:text-[#2DD4BF]">
              butuh
            </span>
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#52525B] sm:text-base dark:text-[#A8A69E]">
            30 paket reguler (3.300 soal) bebas dikerjakan gratis dan pembahasan Paket #01 sudah
            terbuka. Paket <strong className="text-[#18181B] dark:text-white">Rp 15.000/tahun</strong>{" "}
            dan <strong className="text-[#18181B] dark:text-white">Rp 35.000 selamanya</strong>{" "}
            isinya 100% sama — cuma beda di masa aktifnya.
          </p>
        </div>

        {error && (
          <div className="mx-auto mt-6 flex max-w-xl items-center justify-center gap-2 rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-xs text-rose-800 dark:border-rose-500/35 dark:bg-rose-500/10 dark:text-rose-200">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Calm Info Strip: 33 Paket VIP */}
        <div className="mx-auto mt-8 max-w-4xl rounded-2xl border border-[#E7E4DC] bg-[#F4F2EC] p-4 sm:p-5 dark:border-white/[0.09] dark:bg-[#191917]">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-2.5">
              <Crown className="mt-0.5 h-4 w-4 shrink-0 text-[#B45309] dark:text-amber-300" />
              <p className="text-xs leading-relaxed text-[#3F3F46] dark:text-[#D4D3CC]">
                <strong className="text-[#18181B] dark:text-white">
                  Sudah termasuk 33 paket VIP terbaru
                </strong>{" "}
                sesuai kisi-kisi KepmenPANRB No. 674/2026: Penalaran Induktif, Perbandingan 3 Data
                (P-Q-R), Figural Matriks 3×3 gambar A–E, dan TKP adaptasi AI — total 63 paket (6.930
                soal tanpa duplikat).
              </p>
            </div>
            <span className="shrink-0 self-start rounded-md bg-white px-2.5 py-1 text-[11px] font-semibold text-[#0F766E] ring-1 ring-[#E2DFD5] sm:self-center dark:bg-[#0F766E]/20 dark:text-[#2DD4BF] dark:ring-0">
              0 soal duplikat
            </span>
          </div>
        </div>

        {/* Referral Code Bar */}
        <div className="mx-auto mt-4 max-w-xl rounded-2xl border border-[#E7E4DC] bg-white p-4 dark:border-white/[0.09] dark:bg-[#191917]">
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#3F3F46] sm:shrink-0 dark:text-[#D4D3CC]">
              <Gift className="h-4 w-4 text-[#0F766E] dark:text-[#2DD4BF]" />
              <span>Punya kode teman?</span>
            </div>
            <div className="flex flex-1 items-center gap-2">
              <input
                type="text"
                value={refInput}
                onChange={(e) => setRefInput(e.target.value.toUpperCase())}
                placeholder="Misal: DIMAS7F2A (potongan Rp 2rb–3rb)"
                className="w-full rounded-xl border border-[#DDD9CE] bg-[#FAF9F5] px-3 py-2 font-mono text-xs uppercase text-[#18181B] placeholder:font-sans placeholder:normal-case placeholder:text-[#A1A1AA] focus:border-[#0F766E] focus:outline-none dark:border-white/[0.12] dark:bg-[#131311] dark:text-white dark:focus:border-[#2DD4BF]"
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
                  className="inline-flex shrink-0 items-center rounded-xl border border-[#DDD9CE] bg-[#FAF9F5] px-3 py-2 text-xs font-semibold text-[#52525B] hover:text-[#18181B] dark:border-white/[0.12] dark:bg-white/[0.05] dark:text-[#D4D3CC]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  disabled={checkingRef || !refInput.trim()}
                  onClick={() => void validateReferral(refInput, false)}
                  className="inline-flex shrink-0 items-center rounded-xl bg-[#0F766E] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#115E59] disabled:opacity-45"
                >
                  {checkingRef ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Pakai"}
                </button>
              )}
            </div>
          </div>
          {appliedRef && (
            <p className="mt-2.5 flex items-center gap-1.5 text-xs font-semibold text-[#0F766E] dark:text-[#2DD4BF]">
              <Check className="h-3.5 w-3.5" />
              Kode <span className="font-mono">{appliedRef.code}</span> aktif — potongan{" "}
              {formatRupiah(appliedRef.yearlyDiscount)} (1 Tahun) atau{" "}
              {formatRupiah(appliedRef.lifetimeDiscount)} (Selamanya) langsung diterapkan.
            </p>
          )}
          {refFeedback && (
            <p className="mt-2 text-xs text-rose-700 dark:text-rose-300">{refFeedback}</p>
          )}
        </div>

        {/* 3 Clean Pricing Cards */}
        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {pricingCards.map((plan) => {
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
              <div
                key={plan.id}
                className={`relative flex flex-col justify-between rounded-2xl p-6 sm:p-7 ${
                  plan.highlighted
                    ? "border-2 border-[#0F766E] bg-white shadow-[0_14px_34px_-24px_rgba(15,118,110,0.3)] dark:border-[#2DD4BF] dark:bg-[#1A1A18] dark:shadow-none"
                    : "border border-[#E4E0D5] bg-white dark:border-white/[0.09] dark:bg-[#191917]"
                }`}
              >
                {plan.badge && (
                  <div className="absolute -top-3 right-6 rounded-md bg-[#0F766E] px-2.5 py-0.5 text-[11px] font-semibold text-white dark:bg-[#2DD4BF] dark:text-[#091311]">
                    {plan.badge}
                  </div>
                )}

                <div>
                  <h2 className="text-base font-bold text-[#18181B] dark:text-white">
                    {plan.name}
                  </h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#52525B] dark:text-[#A8A69E]">
                    {plan.description}
                  </p>

                  <div className="mt-6 flex flex-wrap items-baseline gap-2">
                    {discount > 0 ? (
                      <span className="text-base font-semibold text-[#A1A1AA] line-through">
                        {formatRupiah(plan.price)}
                      </span>
                    ) : plan.originalPrice ? (
                      <span className="text-base font-semibold text-[#A1A1AA] line-through">
                        {formatRupiah(plan.originalPrice)}
                      </span>
                    ) : null}
                    <span className="text-4xl font-extrabold tracking-tight text-[#18181B] dark:text-white">
                      {formatRupiah(finalPrice)}
                    </span>
                    <span className="text-xs font-medium text-[#71717A] dark:text-[#9E9C94]">
                      {plan.period}
                    </span>
                  </div>

                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    {plan.saveBadge && (
                      <span
                        className={`inline-flex items-center rounded-md px-2 py-0.5 text-[10px] font-semibold ${
                          plan.highlighted
                            ? "bg-[#ECFDF5] text-[#0F766E] dark:bg-[#0F766E]/25 dark:text-[#5EEAD4]"
                            : "bg-[#F3F1EA] text-[#52525B] dark:bg-white/[0.08] dark:text-[#D4D3CC]"
                        }`}
                      >
                        {plan.saveBadge}
                      </span>
                    )}
                    {discount > 0 && (
                      <span className="inline-flex items-center rounded-md bg-[#ECFDF5] px-2 py-0.5 text-[10px] font-semibold text-[#0F766E] dark:bg-[#0F766E]/25 dark:text-[#5EEAD4]">
                        + Potongan {formatRupiah(discount)}
                      </span>
                    )}
                  </div>

                  {plan.dailyNote && (
                    <p className="mt-2 text-[11px] font-medium text-[#71717A] dark:text-[#9E9C94]">
                      {plan.dailyNote}
                    </p>
                  )}

                  {plan.decoyNote && (
                    <p className="mt-3 rounded-xl border border-[#CCFBF1] bg-[#F0FDFA] px-3 py-2 text-[11px] leading-snug font-medium text-[#115E59] dark:border-[#2DD4BF]/25 dark:bg-[#0F766E]/15 dark:text-[#CCFBF1]">
                      {plan.decoyNote}
                    </p>
                  )}

                  <div className="my-6 h-px bg-[#EAE7DF] dark:bg-white/[0.08]" />

                  <ul className="space-y-3 text-sm">
                    {plan.features.map((feat) => (
                      <li
                        key={feat.label}
                        className={`flex items-start gap-2.5 ${
                          feat.included
                            ? "text-[#3F3F46] dark:text-[#D4D3CC]"
                            : "text-[#A1A1AA] dark:text-[#6B6A64]"
                        }`}
                      >
                        {feat.included ? (
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E] dark:text-[#2DD4BF]" />
                        ) : (
                          <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#A1A1AA] dark:text-[#6B6A64]" />
                        )}
                        <span className="text-xs leading-snug sm:text-[13px]">{feat.label}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-8">
                  {plan.id === "free" ? (
                    <Link
                      href={isLoggedIn ? "/dashboard" : "/login?mode=register"}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#DDD9CE] bg-[#FAF9F5] px-4 py-3 text-sm font-semibold text-[#18181B] transition-colors hover:bg-[#F3F1EA] dark:border-white/[0.12] dark:bg-white/[0.04] dark:text-white dark:hover:bg-white/[0.08]"
                    >
                      {isLoggedIn ? "Ke ruang belajar" : plan.ctaLabel}
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  ) : isLifetimeOwned ? (
                    <button
                      type="button"
                      disabled
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#CCFBF1] bg-[#F0FDFA] px-4 py-3 text-sm font-semibold text-[#0F766E] dark:border-[#2DD4BF]/30 dark:bg-[#0F766E]/20 dark:text-[#5EEAD4]"
                    >
                      <Check className="h-4 w-4" />
                      Akses Selamanya sudah aktif
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={loadingPlan !== null}
                      onClick={() => void handleCheckout(plan.id)}
                      className={`inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition-colors disabled:opacity-60 ${
                        plan.highlighted
                          ? "btn-glow bg-[#0F766E] text-white hover:bg-[#115E59]"
                          : "border border-[#DDD9CE] bg-[#FAF9F5] text-[#18181B] hover:bg-[#F3F1EA] dark:border-white/[0.12] dark:bg-white/[0.05] dark:text-white dark:hover:bg-white/[0.1]"
                      }`}
                    >
                      {loadingPlan === plan.id ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Membuat invoice...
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
              </div>
            );
          })}
        </div>

        {/* Calm Reassurance Footer */}
        <div className="mx-auto mt-8 flex max-w-4xl flex-wrap items-center justify-center gap-x-6 gap-y-2 rounded-2xl border border-[#E7E4DC] bg-[#F4F2EC]/70 px-5 py-3.5 text-xs text-[#52525B] dark:border-white/[0.08] dark:bg-[#151513] dark:text-[#A8A69E]">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4 text-[#0F766E] dark:text-[#2DD4BF]" />
            Aktif cepat setelah konfirmasi WhatsApp Admin
          </span>
          <span>·</span>
          <span>Tidak ada tagihan otomatis bulanan</span>
          <span>·</span>
          <span>Bisa balik modal lewat program referral (Rp 4rb–10rb/teman)</span>
        </div>
      </div>
    </section>
  );
}
