"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Banknote,
  CheckCircle2,
  Crown,
  Gift,
  Share2,
  Sparkles,
  Users,
  Wallet,
} from "lucide-react";
import { formatRupiah, siteConfig } from "@/lib/config";

const payoutChannels = ["DANA", "GoPay", "ShopeePay", "SeaBank", "BRI", "BNI"];

export function ReferralSection() {
  const { referral, plans } = siteConfig;
  const yearlyFriendPrice = plans.yearly.price - referral.yearly.discount;
  const lifetimeFriendPrice = plans.lifetime.price - referral.lifetime.discount;

  return (
    <section id="referral" className="relative border-t border-white/[0.06] py-20 sm:py-28">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-16 -z-10 flex justify-center"
      >
        <div className="h-[360px] w-[780px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(16,185,129,0.14)_0%,rgba(0,210,255,0.09)_48%,transparent_75%)] blur-3xl" />
      </div>

      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
            <Gift className="h-3.5 w-3.5" />
            Program Referral &amp; Bagi Hasil • Terbuka untuk Akun Gratis
          </span>
          <h2 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Ajak teman belajar bareng — teman dapat{" "}
            <span className="font-serif text-[1.12em] font-normal italic text-emerald-300">
              diskon
            </span>
            , kamu dapat{" "}
            <span className="font-serif text-[1.12em] font-normal italic text-[#00D2FF]">
              komisi tunai
            </span>
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#9A9AA6] sm:text-base">
            Tidak perlu jadi member berbayar untuk ikut. Bagikan link unikmu — saldo komisi bisa{" "}
            <strong className="text-white">dicairkan ke e-wallet/bank</strong> atau{" "}
            <strong className="text-white">ditukar langsung menjadi Akses Premium Gratis</strong>.
          </p>
        </div>

        {/* Main 2-Column Showcase */}
        <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left: Double-Sided Commission & Discount Cards (7 cols) */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.05 }}
            transition={{ duration: 0.45 }}
            className="glass-card flex flex-col justify-between rounded-2xl p-6 sm:p-7 lg:col-span-7"
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-300">
                  <Sparkles className="h-3.5 w-3.5" />
                  Skema Untung Dua Arah (Double-Sided)
                </span>
                <span className="rounded-full border border-white/[0.1] bg-white/[0.04] px-2.5 py-0.5 text-[11px] font-medium text-[#C8C8D4]">
                  Cookie aktif {referral.cookieMaxAgeDays} hari
                </span>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {/* Yearly Referral Tier */}
                <div className="rounded-2xl border border-white/[0.09] bg-[#0B0B0E] p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white">Paket 1 Tahun</span>
                    <span className="rounded-full bg-[#00D2FF]/15 px-2 py-0.5 font-mono text-[10px] font-bold text-[#7DE2FF]">
                      {formatRupiah(plans.yearly.price)}
                    </span>
                  </div>

                  <div className="mt-4 space-y-2.5 text-xs">
                    <div className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-white/[0.03] px-3 py-2.5">
                      <span className="text-[#9A9AA6]">Teman bayar</span>
                      <span className="font-mono font-bold text-white">
                        {formatRupiah(yearlyFriendPrice)}{" "}
                        <span className="text-[10px] font-semibold text-emerald-300">
                          (-{formatRupiah(referral.yearly.discount)})
                        </span>
                      </span>
                    </div>
                    <div className="flex items-center justify-between rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2.5">
                      <span className="font-medium text-emerald-200">Komisi kamu</span>
                      <span className="font-mono text-sm font-extrabold text-emerald-300">
                        +{formatRupiah(referral.yearly.commission)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Lifetime Referral Tier */}
                <div className="rounded-2xl border border-[#00D2FF]/35 bg-gradient-to-b from-[#111926] to-[#0B0B0E] p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white">Paket Selamanya</span>
                    <span className="rounded-full bg-amber-500/15 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-300">
                      Komisi Terbesar
                    </span>
                  </div>

                  <div className="mt-4 space-y-2.5 text-xs">
                    <div className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-white/[0.03] px-3 py-2.5">
                      <span className="text-[#9A9AA6]">Teman bayar</span>
                      <span className="font-mono font-bold text-white">
                        {formatRupiah(lifetimeFriendPrice)}{" "}
                        <span className="text-[10px] font-semibold text-emerald-300">
                          (-{formatRupiah(referral.lifetime.discount)})
                        </span>
                      </span>
                    </div>
                    <div className="flex items-center justify-between rounded-xl border border-emerald-500/35 bg-emerald-500/15 px-3 py-2.5">
                      <span className="font-medium text-emerald-200">Komisi kamu</span>
                      <span className="font-mono text-sm font-extrabold text-emerald-300">
                        +{formatRupiah(referral.lifetime.commission)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* 3-Step Mini Flow */}
            <div className="mt-6 grid grid-cols-1 gap-3 border-t border-white/[0.08] pt-5 text-xs sm:grid-cols-3">
              {[
                {
                  icon: Users,
                  title: "1. Ambil Link Unik",
                  desc: "Otomatis tersedia di menu Referral setelah masuk akun.",
                },
                {
                  icon: Share2,
                  title: "2. Bagikan ke Teman",
                  desc: "Share ke Grup WA/Threads atau otomatis nempel di Kartu Skor.",
                },
                {
                  icon: Wallet,
                  title: "3. Cairkan / Tukar",
                  desc: "Saldo masuk otomatis begitu upgrade teman terverifikasi.",
                },
              ].map((step) => {
                const Icon = step.icon;
                return (
                  <div
                    key={step.title}
                    className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3"
                  >
                    <div className="flex items-center gap-1.5 font-semibold text-white">
                      <Icon className="h-3.5 w-3.5 text-[#00D2FF]" />
                      {step.title}
                    </div>
                    <p className="mt-1 text-[11px] leading-relaxed text-[#9A9AA6]">{step.desc}</p>
                  </div>
                );
              })}
            </div>
          </motion.div>

          {/* Right: 2 Flexible Payout Options (5 cols) */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.05 }}
            transition={{ duration: 0.45, delay: 0.08 }}
            className="glass-card flex flex-col justify-between rounded-2xl p-6 sm:p-7 lg:col-span-5"
          >
            <div className="space-y-4">
              <div className="text-xs font-bold uppercase tracking-wider text-[#7DE2FF]">
                2 Cara Pakai Saldo Komisimu
              </div>

              {/* Option 1: Cash Withdraw */}
              <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/[0.05] p-4">
                <div className="flex items-center gap-2 text-sm font-bold text-white">
                  <Banknote className="h-4 w-4 text-emerald-400" />
                  Cairkan Tunai (Min. {formatRupiah(referral.minWithdrawAmount)})
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#9A9AA6]">
                  Tarik saldo komisi langsung ke e-wallet atau rekening bank tanpa potongan tersembunyi:
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {payoutChannels.map((ch) => (
                    <span
                      key={ch}
                      className="rounded-md border border-white/[0.09] bg-white/[0.04] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#D4D4E0]"
                    >
                      {ch}
                    </span>
                  ))}
                </div>
              </div>

              {/* Option 2: Redeem to Premium */}
              <div className="rounded-2xl border border-purple-500/30 bg-purple-500/[0.06] p-4">
                <div className="flex items-center gap-2 text-sm font-bold text-white">
                  <Crown className="h-4 w-4 text-[#A78BFA]" />
                  Tukar Saldo → Premium Gratis!
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#9A9AA6]">
                  Ingin buka 63 paket (6.930 soal &amp; 33 Paket Eksklusif VIP) tanpa keluar uang pribadi? Cukup kumpulkan saldo dari{" "}
                  <strong className="text-white">4 teman</strong> ({formatRupiah(plans.yearly.price)})
                  untuk aktifkan <strong className="text-emerald-300">Premium 1 Tahun Gratis</strong>{" "}
                  atau {formatRupiah(plans.lifetime.price)} untuk{" "}
                  <strong className="text-[#7DE2FF]">Selamanya Gratis</strong>.
                </p>
              </div>
            </div>

            <div className="mt-6 space-y-3 border-t border-white/[0.08] pt-5">
              <Link
                href="/login?mode=register&next=%2Fdashboard%2Freferral"
                className="btn-glow inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#00D2FF] to-[#3B82F6] px-5 py-3 text-sm font-bold text-[#06090F] transition-all hover:brightness-110"
              >
                Ambil Link Referral Gratis
                <ArrowRight className="h-4 w-4" />
              </Link>
              <p className="flex items-center justify-center gap-1.5 text-center text-[11px] text-[#848494]">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                Tersedia template copy-paste WA, IG Story &amp; TikTok di dashboard
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
