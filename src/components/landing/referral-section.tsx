"use client";

import Link from "next/link";
import { ArrowRight, Banknote, Crown } from "lucide-react";
import { formatRupiah, siteConfig } from "@/lib/config";

const payoutChannels = ["DANA", "GoPay", "ShopeePay", "SeaBank", "BRI", "BNI"];

export function ReferralSection() {
  const { referral, plans } = siteConfig;
  const yearlyFriendPrice = plans.yearly.price - referral.yearly.discount;
  const lifetimeFriendPrice = plans.lifetime.price - referral.lifetime.discount;

  return (
    <section
      id="referral"
      className="border-t border-[#E7E4DC] bg-[#F4F2EC]/60 py-20 sm:py-24 dark:border-white/[0.08] dark:bg-[#151513]"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-wide text-[#0F766E] dark:text-[#2DD4BF]">
            Program referral · Terbuka juga untuk akun gratis
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-[-0.025em] text-[#18181B] sm:text-4xl dark:text-[#F4F3EE]">
            Ajak teman belajar bareng — dia lebih{" "}
            <span className="font-serif text-[1.12em] font-normal italic text-[#0F766E] dark:text-[#2DD4BF]">
              hemat
            </span>
            , kamu dapat tambahan jajan.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#52525B] sm:text-base dark:text-[#A8A69E]">
            Nggak harus jadi member berbayar dulu buat ikut. Cukup bagikan link unikmu di grup
            belajar atau Threads — saldo komisi bisa dicairkan tunai atau langsung ditukar jadi
            akses penuh gratis.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left: Commission Breakdown (7 cols) */}
          <div className="glass-card flex flex-col justify-between rounded-2xl p-6 sm:p-7 lg:col-span-7">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#18181B] dark:text-white">
                  Rincian potongan &amp; komisi
                </span>
                <span className="rounded-md bg-[#F3F1EA] px-2.5 py-0.5 text-[11px] font-medium text-[#52525B] dark:bg-white/[0.06] dark:text-[#A8A69E]">
                  Link berlaku {referral.cookieMaxAgeDays} hari
                </span>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-[#EAE7DF] bg-[#FAF9F5] p-5 dark:border-white/[0.08] dark:bg-[#141412]">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-[#18181B] dark:text-white">
                      Paket 1 Tahun
                    </span>
                    <span className="font-mono text-xs text-[#71717A] dark:text-[#9E9C94]">
                      normal {formatRupiah(plans.yearly.price)}
                    </span>
                  </div>

                  <div className="mt-4 space-y-2 text-xs">
                    <div className="flex items-center justify-between rounded-lg bg-white px-3 py-2.5 dark:bg-[#1C1C19]">
                      <span className="text-[#52525B] dark:text-[#A8A69E]">Teman bayar</span>
                      <span className="font-mono font-bold text-[#18181B] dark:text-white">
                        {formatRupiah(yearlyFriendPrice)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between rounded-lg border border-[#0F766E]/25 bg-[#F0FDFA] px-3 py-2.5 dark:border-[#2DD4BF]/30 dark:bg-[#0F766E]/15">
                      <span className="font-medium text-[#0F766E] dark:text-[#5EEAD4]">
                        Komisi kamu
                      </span>
                      <span className="font-mono text-sm font-bold text-[#0F766E] dark:text-[#2DD4BF]">
                        +{formatRupiah(referral.yearly.commission)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="rounded-xl border border-[#0F766E]/25 bg-[#F0FDFA]/50 p-5 dark:border-[#2DD4BF]/25 dark:bg-[#0F766E]/[0.08]">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-[#18181B] dark:text-white">
                      Paket Selamanya
                    </span>
                    <span className="font-mono text-xs text-[#71717A] dark:text-[#9E9C94]">
                      normal {formatRupiah(plans.lifetime.price)}
                    </span>
                  </div>

                  <div className="mt-4 space-y-2 text-xs">
                    <div className="flex items-center justify-between rounded-lg bg-white px-3 py-2.5 dark:bg-[#1C1C19]">
                      <span className="text-[#52525B] dark:text-[#A8A69E]">Teman bayar</span>
                      <span className="font-mono font-bold text-[#18181B] dark:text-white">
                        {formatRupiah(lifetimeFriendPrice)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between rounded-lg border border-[#0F766E]/30 bg-[#ECFDF5] px-3 py-2.5 dark:border-[#2DD4BF]/35 dark:bg-[#0F766E]/20">
                      <span className="font-medium text-[#0F766E] dark:text-[#5EEAD4]">
                        Komisi kamu
                      </span>
                      <span className="font-mono text-sm font-bold text-[#0F766E] dark:text-[#2DD4BF]">
                        +{formatRupiah(referral.lifetime.commission)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-3 border-t border-[#EAE7DF] pt-5 text-xs sm:grid-cols-3 dark:border-white/[0.08]">
              <div>
                <div className="font-semibold text-[#18181B] dark:text-white">1. Ambil link</div>
                <p className="mt-1 text-[#52525B] dark:text-[#A8A69E]">
                  Sudah otomatis muncul di menu Undang &amp; Cuan setelah login.
                </p>
              </div>
              <div>
                <div className="font-semibold text-[#18181B] dark:text-white">2. Bagikan</div>
                <p className="mt-1 text-[#52525B] dark:text-[#A8A69E]">
                  Kirim ke grup WA/Threads atau otomatis nempel pas kamu share kartu skor.
                </p>
              </div>
              <div>
                <div className="font-semibold text-[#18181B] dark:text-white">3. Saldo masuk</div>
                <p className="mt-1 text-[#52525B] dark:text-[#A8A69E]">
                  Begitu pembayaran teman terkonfirmasi, komisi langsung masuk saldo.
                </p>
              </div>
            </div>
          </div>

          {/* Right: 2 Payout Options (5 cols) */}
          <div className="glass-card flex flex-col justify-between rounded-2xl p-6 sm:p-7 lg:col-span-5">
            <div className="space-y-4">
              <div className="text-xs font-semibold text-[#52525B] dark:text-[#A8A69E]">
                Dua pilihan pakai saldo komisi
              </div>

              <div className="rounded-xl border border-[#EAE7DF] bg-[#FAF9F5] p-4 dark:border-white/[0.08] dark:bg-[#141412]">
                <div className="flex items-center gap-2 text-sm font-bold text-[#18181B] dark:text-white">
                  <Banknote className="h-4 w-4 text-[#0F766E] dark:text-[#2DD4BF]" />
                  Cairkan tunai (min. {formatRupiah(referral.minWithdrawAmount)})
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#52525B] dark:text-[#A8A69E]">
                  Langsung transfer ke e-wallet atau rekening bank tanpa potongan aneh-aneh:
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {payoutChannels.map((ch) => (
                    <span
                      key={ch}
                      className="rounded-md border border-[#E2DFD5] bg-white px-2 py-0.5 font-mono text-[10px] font-semibold text-[#3F3F46] dark:border-white/[0.1] dark:bg-[#1C1C19] dark:text-[#D4D3CC]"
                    >
                      {ch}
                    </span>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-[#EAE7DF] bg-[#FAF9F5] p-4 dark:border-white/[0.08] dark:bg-[#141412]">
                <div className="flex items-center gap-2 text-sm font-bold text-[#18181B] dark:text-white">
                  <Crown className="h-4 w-4 text-[#B45309] dark:text-amber-300" />
                  Tukar jadi Akses Penuh gratis
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#52525B] dark:text-[#A8A69E]">
                  Belum mau keluar uang sendiri? Ajak 4 teman saja ({formatRupiah(plans.yearly.price)})
                  sudah bisa tukar saldo untuk aktifkan paket 1 Tahun gratis.
                </p>
              </div>
            </div>

            <div className="mt-6 border-t border-[#EAE7DF] pt-5 dark:border-white/[0.08]">
              <Link
                href="/login?mode=register&next=%2Fdashboard%2Freferral"
                className="btn-glow inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F766E] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#115E59] dark:hover:bg-[#14B8A6] dark:hover:text-[#091311]"
              >
                Ambil Link Referral Gratis
                <ArrowRight className="h-4 w-4" />
              </Link>
              <p className="mt-2.5 text-center text-[11px] text-[#71717A] dark:text-[#8E8C84]">
                Di dashboard juga sudah ada contoh caption siap pakai untuk WA &amp; Threads.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
