"use client";

import Link from "next/link";
import { ArrowRight, MessageCircle } from "lucide-react";
import { BrandLogo } from "@/components/ui/brand-logo";
import { siteConfig } from "@/lib/config";

export function FinalCtaAndFooter() {
  return (
    <>
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 px-6 py-12 sm:px-12 sm:py-14 dark:border-white/[0.09] dark:bg-[#131822]">
            <div className="max-w-2xl">
              <h2 className="text-2xl font-bold tracking-[-0.025em] text-[#0F172A] sm:text-3xl dark:text-white">
                Nggak usah nunggu pengumuman resmi baru mulai latihan.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-400">
                Mulai saja dulu dari 10 menit hari ini atau kerjakan Paket #01 yang sudah gratis
                beserta pembahasannya. Pelan-pelan tapi rutin jauh lebih aman daripada kebut
                semalam.
              </p>
              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <Link
                  href="/login?mode=register"
                  className="btn-glow inline-flex items-center justify-center gap-2 rounded-xl bg-[#1D4ED8] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#1E40AF] dark:bg-[#2563EB] dark:hover:bg-[#3B82F6]"
                >
                  Buat Akun Gratis Sekarang
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <a
                  href={siteConfig.community.whatsappGroupUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-medium text-slate-900 transition-colors hover:border-slate-300 hover:bg-slate-50 dark:border-white/[0.12] dark:bg-white/[0.04] dark:text-slate-100 dark:hover:bg-white/[0.08]"
                >
                  <MessageCircle className="h-4 w-4 text-[#1D4ED8] dark:text-[#60A5FA]" />
                  Gabung Grup WA Pejuang CPNS
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-200 bg-white py-10 dark:border-white/[0.08] dark:bg-[#0C0F14]">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div className="flex flex-col gap-1.5">
            <BrandLogo />
            <p className="text-xs text-slate-500 dark:text-slate-400">{siteConfig.tagline}.</p>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-600 dark:text-slate-400">
            <Link href="/#simulasi" className="hover:text-slate-950 dark:hover:text-white">
              Coba Soal
            </Link>
            <Link href="/formasi" className="hover:text-slate-950 dark:hover:text-white">
              Info Formasi
            </Link>
            <Link href="/prediktor" className="hover:text-slate-950 dark:hover:text-white">
              Prediktor SKB
            </Link>
            <Link href="/#pembahasan" className="hover:text-slate-950 dark:hover:text-white">
              Pembahasan
            </Link>
            <Link href="/#perbandingan" className="hover:text-slate-950 dark:hover:text-white">
              Perbandingan
            </Link>
            <Link href="/#referral" className="hover:text-slate-950 dark:hover:text-white">
              Referral
            </Link>
            <Link href="/belajar" className="hover:text-slate-950 dark:hover:text-white">
              Panduan
            </Link>
            <Link href="/pricing" className="hover:text-slate-950 dark:hover:text-white">
              Akses Penuh
            </Link>
            <Link href="/login" className="hover:text-slate-950 dark:hover:text-white">
              Masuk
            </Link>
          </div>

          <p className="text-xs text-slate-500 dark:text-slate-500">
            &copy; {new Date().getFullYear()} {siteConfig.name}
          </p>
        </div>
      </footer>
    </>
  );
}
