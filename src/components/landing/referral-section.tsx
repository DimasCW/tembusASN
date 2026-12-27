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
      className="border-t border-slate-200 bg-slate-50 py-20 sm:py-24 dark:border-white/[0.08] dark:bg-[#10141D]"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#1D4ED8] dark:text-[#60A5FA]">
            05 / PROGRAM REFERRAL · TERBUKA UNTUK AKUN GRATIS
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-[-0.025em] text-[#0F172A] sm:text-4xl dark:text-white">
            Ajak teman belajar bareng — dia lebih{" "}
            <mark className="note-highlight font-serif text-[1.1em] font-normal italic">
              hemat
            </mark>
            , kamu dapat tambahan jajan.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-400">
            Nggak harus jadi member berbayar dulu buat ikut. Cukup bagikan link unikmu di grup
            belajar atau Threads — saldo komisi bisa dicairkan tunai atau langsung ditukar jadi
            akses penuh gratis.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="glass-card flex flex-col justify-between rounded-2xl p-6 sm:p-7 lg:col-span-7">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-950 dark:text-white">
                  Rincian potongan &amp; komisi
                </span>
                <span className="rounded-md bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-white/[0.06] dark:text-slate-400">
                  Link berlaku {referral.cookieMaxAgeDays} hari
                </span>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 dark:border-white/[0.08] dark:bg-[#10141D]">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-slate-950 dark:text-white">
                      Paket 1 Tahun
                    </span>
                    <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                      normal {formatRupiah(plans.yearly.price)}
                    </span>
                  </div>

                  <div className="mt-4 space-y-2 text-xs">
                    <div className="flex items-center justify-between rounded-lg bg-white px-3 py-2.5 dark:bg-[#161C27]">
                      <span className="text-slate-600 dark:text-slate-400">Teman bayar</span>
                      <span className="font-mono font-bold text-slate-950 dark:text-white">
                        {formatRupiah(yearlyFriendPrice)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between rounded-lg border border-[#BFDBFE] bg-[#EFF6FF] px-3 py-2.5 dark:border-[#3B82F6]/30 dark:bg-[#1D4ED8]/20">
                      <span className="font-medium text-[#1D4ED8] dark:text-[#93C5FD]">
                        Komisi kamu
                      </span>
                      <span className="font-mono text-sm font-bold text-[#1D4ED8] dark:text-[#60A5FA]">
                        +{formatRupiah(referral.yearly.commission)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="rounded-xl border border-[#BFDBFE] bg-[#EFF6FF]/55 p-5 dark:border-[#3B82F6]/25 dark:bg-[#1D4ED8]/[0.09]">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-slate-950 dark:text-white">
                      Paket Selamanya
                    </span>
                    <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                      normal {formatRupiah(plans.lifetime.price)}
                    </span>
                  </div>

                  <div className="mt-4 space-y-2 text-xs">
                    <div className="flex items-center justify-between rounded-lg bg-white px-3 py-2.5 dark:bg-[#161C27]">
                      <span className="text-slate-600 dark:text-slate-400">Teman bayar</span>
                      <span className="font-mono font-bold text-slate-950 dark:text-white">
                        {formatRupiah(lifetimeFriendPrice)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between rounded-lg border border-[#93C5FD] bg-[#DBEAFE]/70 px-3 py-2.5 dark:border-[#3B82F6]/40 dark:bg-[#1D4ED8]/25">
                      <span className="font-medium text-[#1D4ED8] dark:text-[#93C5FD]">
                        Komisi kamu
                      </span>
                      <span className="font-mono text-sm font-bold text-[#1D4ED8] dark:text-[#60A5FA]">
                        +{formatRupiah(referral.lifetime.commission)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-3 border-t border-slate-200 pt-5 text-xs sm:grid-cols-3 dark:border-white/[0.08]">
              <div>
                <div className="font-semibold text-slate-950 dark:text-white">1. Ambil link</div>
                <p className="mt-1 text-slate-600 dark:text-slate-400">
                  Sudah otomatis muncul di menu Undang &amp; Cuan setelah login.
                </p>
              </div>
              <div>
                <div className="font-semibold text-slate-950 dark:text-white">2. Bagikan</div>
                <p className="mt-1 text-slate-600 dark:text-slate-400">
                  Kirim ke grup WA/Threads atau otomatis nempel pas kamu share kartu skor.
                </p>
              </div>
              <div>
                <div className="font-semibold text-slate-950 dark:text-white">3. Saldo masuk</div>
                <p className="mt-1 text-slate-600 dark:text-slate-400">
                  Begitu pembayaran teman terkonfirmasi, komisi langsung masuk saldo.
                </p>
              </div>
            </div>
          </div>

          <div className="glass-card flex flex-col justify-between rounded-2xl p-6 sm:p-7 lg:col-span-5">
            <div className="space-y-4">
              <div className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                Dua pilihan pakai saldo komisi
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-white/[0.08] dark:bg-[#10141D]">
                <div className="flex items-center gap-2 text-sm font-bold text-slate-950 dark:text-white">
                  <Banknote className="h-4 w-4 text-[#1D4ED8] dark:text-[#60A5FA]" />
                  Cairkan tunai (min. {formatRupiah(referral.minWithdrawAmount)})
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  Langsung transfer ke e-wallet atau rekening bank tanpa potongan aneh-aneh:
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {payoutChannels.map((ch) => (
                    <span
                      key={ch}
                      className="rounded-md border border-slate-200 bg-white px-2 py-0.5 font-mono text-[10px] font-semibold text-slate-700 dark:border-white/[0.1] dark:bg-[#161C27] dark:text-slate-300"
                    >
                      {ch}
                    </span>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-white/[0.08] dark:bg-[#10141D]">
                <div className="flex items-center gap-2 text-sm font-bold text-slate-950 dark:text-white">
                  <Crown className="h-4 w-4 text-amber-600 dark:text-amber-300" />
                  Tukar jadi Akses Penuh gratis
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  Belum mau keluar uang sendiri? Ajak 4 teman saja ({formatRupiah(plans.yearly.price)})
                  sudah bisa tukar saldo untuk aktifkan paket 1 Tahun gratis.
                </p>
              </div>
            </div>

            <div className="mt-6 border-t border-slate-200 pt-5 dark:border-white/[0.08]">
              <Link
                href="/login?mode=register&next=%2Fdashboard%2Freferral"
                className="btn-glow inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#1D4ED8] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#1E40AF] dark:bg-[#2563EB] dark:hover:bg-[#3B82F6]"
              >
                Ambil Link Referral Gratis
                <ArrowRight className="h-4 w-4" />
              </Link>
              <p className="mt-2.5 text-center text-[11px] text-slate-500 dark:text-slate-400">
                Di dashboard juga sudah ada contoh caption siap pakai untuk WA &amp; Threads.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
