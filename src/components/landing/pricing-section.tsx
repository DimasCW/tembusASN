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
      { label: "Gratis kerjakan 3 paket tryout pembuka (330 soal edisi 2026 & 2027)", included: true },
      { label: "Kunci & pembahasan penuh gratis di Paket #01 (2026 & 2027)", included: true },
      { label: "Tes Kilat 10 menit, Arena By-1, Mode Survival & Prediktor SKB", included: true },
      { label: "48 Flashcard Audio, Catatan H-3, dan Roadmap 30 Hari", included: true },
      {
        label: "60 paket Premium (termasuk 33 paket VIP KepmenPANRB 674/2026) & pembahasan semua 63 paket",
        included: false,
      },
    ],
  },
  {
    id: "yearly" as const,
    name: siteConfig.plans.yearly.name,
    price: siteConfig.plans.yearly.price,
    originalPrice: 49_000 as number | null,
    dailyNote: "Sekitar Rp 96 per hari selama setahun" as string | null,
    decoyNote: null as string | null,
    saveBadge: "Hemat 29%" as string | null,
    period: siteConfig.plans.yearly.periodLabel,
    description: siteConfig.plans.yearly.description,
    ctaLabel: "Pilih Paket 1 Tahun",
    highlighted: false,
    features: [
      { label: "Buka semua 63 paket (3 paket gratis + 60 paket Premium sesuai KepmenPANRB 674/2026)", included: true },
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
    originalPrice: 149_000 as number | null,
    dailyNote: "Bayar sekali saja, nggak perlu perpanjang lagi" as string | null,
    decoyNote:
      "Lebih hemat dari 2× perpanjangan — aktif selamanya untuk seluruh paket SKD CPNS lintas periode 2027, 2028 & update kisi-kisi SKD." as string | null,
    saveBadge: "Hemat 54% · Paling banyak dipilih" as string | null,
    period: siteConfig.plans.lifetime.periodLabel,
    badge: siteConfig.plans.lifetime.badge,
    description: siteConfig.plans.lifetime.description,
    ctaLabel: "Ambil Akses Selamanya",
    highlighted: true,
    features: [
      { label: "Isinya 100% sama dengan paket 1 Tahun (semua 63 paket / 6.930 soal SKD)", included: true },
      { label: "Termasuk 60 paket Premium & 33 paket VIP terbaru + pembahasan lengkap semua paket", included: true },
      { label: "Drilling 18 topik, Bank Salah otomatis, Gym TIU & Peta Kisi-Kisi", included: true },
      { label: "Otomatis dapat tambahan paket tryout SKD CPNS & update kisi-kisi SKD ke depan", included: true },
      { label: "Aktif selamanya khusus SKD CPNS — cukup sekali bayar (Transfer BRI / BNI)", included: true },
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
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#1D4ED8] dark:text-[#60A5FA]">
            PILIHAN AKSES
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-[-0.025em] text-[#0F172A] sm:text-4xl dark:text-white">
            Bisa mulai gratis dulu, upgrade kapan pun kamu{" "}
            <mark className="note-highlight font-serif text-[1.1em] font-normal italic">
              butuh
            </mark>
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-400">
            3 paket tryout pembuka (330 soal) bebas dikerjakan gratis dan pembahasan Paket #01 sudah
            terbuka. Paket <strong className="text-slate-950 dark:text-white">Rp 35.000/tahun</strong>{" "}
            dan <strong className="text-slate-950 dark:text-white">Rp 69.000 selamanya</strong>{" "}
            isinya 100% sama — cuma beda di masa aktifnya.
          </p>
        </div>

        {error && (
          <div className="mx-auto mt-6 flex max-w-xl items-center justify-center gap-2 rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-xs text-rose-800 dark:border-rose-500/35 dark:bg-rose-500/10 dark:text-rose-200">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="mx-auto mt-8 max-w-4xl rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-5 dark:border-white/[0.09] dark:bg-[#131822]">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-2.5">
              <Crown className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-300" />
              <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                <strong className="text-slate-950 dark:text-white">
                  Sudah termasuk 33 paket VIP terbaru
                </strong>{" "}
                sesuai kisi-kisi KepmenPANRB No. 674/2026: Penalaran Induktif, Perbandingan 3 Data
                (P-Q-R), Figural Matriks 3×3 gambar A–E, dan TKP adaptasi AI — total 63 paket (6.930
                soal tanpa duplikat).
              </p>
            </div>
            <span className="shrink-0 self-start rounded-md bg-white px-2.5 py-1 text-[11px] font-semibold text-[#1D4ED8] ring-1 ring-slate-200 sm:self-center dark:bg-[#1D4ED8]/25 dark:text-[#93C5FD] dark:ring-0">
              0 soal duplikat
            </span>
          </div>
        </div>

        {/* Referral Code Bar */}
        <div className="mx-auto mt-4 max-w-xl rounded-2xl border border-slate-200 bg-white p-4 dark:border-white/[0.09] dark:bg-[#131822]">
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 sm:shrink-0 dark:text-slate-300">
              <Gift className="h-4 w-4 text-[#1D4ED8] dark:text-[#60A5FA]" />
              <span>Punya kode teman?</span>
            </div>
            <div className="flex flex-1 items-center gap-2">
              <input
                type="text"
                value={refInput}
                onChange={(e) => setRefInput(e.target.value.toUpperCase())}
                placeholder="Misal: DIMAS7F2A (kode referral teman/kreator)"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs uppercase text-slate-950 placeholder:font-sans placeholder:normal-case placeholder:text-slate-400 focus:border-[#1D4ED8] focus:outline-none dark:border-white/[0.12] dark:bg-[#0E131B] dark:text-white dark:focus:border-[#60A5FA]"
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
                  className="inline-flex shrink-0 items-center rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-600 hover:text-slate-950 dark:border-white/[0.12] dark:bg-white/[0.05] dark:text-slate-300"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  disabled={checkingRef || !refInput.trim()}
                  onClick={() => void validateReferral(refInput, false)}
                  className="inline-flex shrink-0 items-center rounded-xl bg-[#1D4ED8] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1E40AF] disabled:opacity-45"
                >
                  {checkingRef ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Pakai"}
                </button>
              )}
            </div>
          </div>
          {appliedRef && (
            <p className="mt-2.5 flex items-center gap-1.5 text-xs font-semibold text-[#15803D] dark:text-emerald-300">
              <Check className="h-3.5 w-3.5" />
              {appliedRef.yearlyDiscount > 0 || appliedRef.lifetimeDiscount > 0 ? (
                <>
                  Kode <span className="font-mono">{appliedRef.code}</span> aktif — potongan{" "}
                  {formatRupiah(appliedRef.yearlyDiscount)} (1 Tahun) atau{" "}
                  {formatRupiah(appliedRef.lifetimeDiscount)} (Selamanya) langsung diterapkan.
                </>
              ) : (
                <>
                  Kode <span className="font-mono">{appliedRef.code}</span> aktif — upgrade kamu
                  akan otomatis mencatat komisi untuk {appliedRef.referrerName}.
                </>
              )}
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
                    ? "border-2 border-[#1D4ED8] bg-white shadow-[0_14px_34px_-24px_rgba(29,78,216,0.3)] dark:border-[#3B82F6] dark:bg-[#161C27] dark:shadow-none"
                    : "border border-slate-200 bg-white dark:border-white/[0.09] dark:bg-[#131822]"
                }`}
              >
                {plan.badge && (
                  <div className="absolute -top-3 right-6 rounded-md bg-[#1D4ED8] px-2.5 py-0.5 text-[11px] font-semibold text-white dark:bg-[#3B82F6]">
                    {plan.badge}
                  </div>
                )}

                <div>
                  <h2 className="text-base font-bold text-slate-950 dark:text-white">
                    {plan.name}
                  </h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {plan.description}
                  </p>

                  <div className="mt-6 flex flex-wrap items-baseline gap-2">
                    {discount > 0 ? (
                      <span className="text-base font-semibold text-slate-400 line-through">
                        {formatRupiah(plan.price)}
                      </span>
                    ) : plan.originalPrice ? (
                      <span className="text-base font-semibold text-slate-400 line-through">
                        {formatRupiah(plan.originalPrice)}
                      </span>
                    ) : null}
                    <span className="text-4xl font-extrabold tracking-tight text-slate-950 dark:text-white">
                      {formatRupiah(finalPrice)}
                    </span>
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      {plan.period}
                    </span>
                  </div>

                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    {plan.saveBadge && (
                      <span
                        className={`inline-flex items-center rounded-md px-2 py-0.5 text-[10px] font-semibold ${
                          plan.highlighted
                            ? "bg-[#FEF08A] text-slate-900 dark:bg-[#1D4ED8]/30 dark:text-[#93C5FD]"
                            : "bg-slate-100 text-slate-600 dark:bg-white/[0.08] dark:text-slate-300"
                        }`}
                      >
                        {plan.saveBadge}
                      </span>
                    )}
                    {discount > 0 && (
                      <span className="inline-flex items-center rounded-md bg-[#F0FDF4] px-2 py-0.5 text-[10px] font-semibold text-[#15803D] dark:bg-emerald-500/20 dark:text-emerald-300">
                        + Potongan {formatRupiah(discount)}
                      </span>
                    )}
                  </div>

                  {plan.dailyNote && (
                    <p className="mt-2 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      {plan.dailyNote}
                    </p>
                  )}

                  {plan.decoyNote && (
                    <p className="mt-3 rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] px-3 py-2 text-[11px] leading-snug font-medium text-[#1E40AF] dark:border-[#3B82F6]/25 dark:bg-[#1D4ED8]/15 dark:text-[#BFDBFE]">
                      {plan.decoyNote}
                    </p>
                  )}

                  <div className="my-6 h-px bg-slate-200 dark:bg-white/[0.08]" />

                  <ul className="space-y-3 text-sm">
                    {plan.features.map((feat) => (
                      <li
                        key={feat.label}
                        className={`flex items-start gap-2.5 ${
                          feat.included
                            ? "text-slate-700 dark:text-slate-300"
                            : "text-slate-400 dark:text-slate-600"
                        }`}
                      >
                        {feat.included ? (
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#1D4ED8] dark:text-[#60A5FA]" />
                        ) : (
                          <Lock className="mt-0.5 h-4 w-4 shrink-0 text-slate-400 dark:text-slate-600" />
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
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-900 transition-colors hover:bg-slate-100 dark:border-white/[0.12] dark:bg-white/[0.04] dark:text-white dark:hover:bg-white/[0.08]"
                    >
                      {isLoggedIn ? "Ke ruang belajar" : plan.ctaLabel}
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  ) : isLifetimeOwned ? (
                    <button
                      type="button"
                      disabled
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] px-4 py-3 text-sm font-semibold text-[#1D4ED8] dark:border-[#3B82F6]/30 dark:bg-[#1D4ED8]/20 dark:text-[#93C5FD]"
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
                          ? "btn-glow bg-[#1D4ED8] text-white hover:bg-[#1E40AF]"
                          : "border border-slate-200 bg-slate-50 text-slate-900 hover:bg-slate-100 dark:border-white/[0.12] dark:bg-white/[0.05] dark:text-white dark:hover:bg-white/[0.1]"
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

        <div className="mx-auto mt-8 flex max-w-4xl flex-wrap items-center justify-center gap-x-6 gap-y-2 rounded-2xl border border-slate-200 bg-slate-50 px-5 py-3.5 text-xs text-slate-600 dark:border-white/[0.08] dark:bg-[#10141D] dark:text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4 text-[#1D4ED8] dark:text-[#60A5FA]" />
            Aktif cepat setelah konfirmasi WhatsApp Admin
          </span>
          <span>·</span>
          <span>Tidak ada tagihan otomatis bulanan</span>
          <span>·</span>
          <span>Bisa balik modal lewat program referral (Rp 15rb–25rb/teman)</span>
        </div>
      </div>
    </section>
  );
}
