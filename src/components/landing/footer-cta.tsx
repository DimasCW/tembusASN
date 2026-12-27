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
          <div className="rounded-2xl border border-[#DFDCD2] bg-[#F3F1EA] px-6 py-12 sm:px-12 sm:py-14 dark:border-white/[0.09] dark:bg-[#191917]">
            <div className="max-w-2xl">
              <h2 className="text-2xl font-bold tracking-[-0.025em] text-[#18181B] sm:text-3xl dark:text-[#F4F3EE]">
                Nggak usah nunggu pengumuman resmi baru mulai latihan.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#52525B] sm:text-base dark:text-[#A8A69E]">
                Mulai saja dulu dari 10 menit hari ini atau kerjakan Paket #01 yang sudah gratis
                beserta pembahasannya. Pelan-pelan tapi rutin jauh lebih aman daripada kebut
                semalam.
              </p>
              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <Link
                  href="/login?mode=register"
                  className="btn-glow inline-flex items-center justify-center gap-2 rounded-xl bg-[#0F766E] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#115E59] dark:hover:bg-[#14B8A6] dark:hover:text-[#091311]"
                >
                  Buat Akun Gratis Sekarang
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <a
                  href={siteConfig.community.whatsappGroupUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#D8D4C8] bg-white px-6 py-3 text-sm font-medium text-[#18181B] transition-colors hover:bg-[#FAF9F5] dark:border-white/[0.12] dark:bg-white/[0.04] dark:text-[#F4F3EE] dark:hover:bg-white/[0.08]"
                >
                  <MessageCircle className="h-4 w-4 text-[#0F766E] dark:text-[#2DD4BF]" />
                  Gabung Grup WA Pejuang CPNS
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-[#E7E4DC] bg-[#FAF9F5] py-10 dark:border-white/[0.08] dark:bg-[#111110]">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div className="flex flex-col gap-1.5">
            <BrandLogo />
            <p className="text-xs text-[#71717A] dark:text-[#8E8C84]">{siteConfig.tagline}.</p>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#52525B] dark:text-[#A8A69E]">
            <Link href="/#simulasi" className="hover:text-[#18181B] dark:hover:text-white">
              Coba Soal
            </Link>
            <Link href="/formasi" className="hover:text-[#18181B] dark:hover:text-white">
              Info Formasi
            </Link>
            <Link href="/prediktor" className="hover:text-[#18181B] dark:hover:text-white">
              Prediktor SKB
            </Link>
            <Link href="/#pembahasan" className="hover:text-[#18181B] dark:hover:text-white">
              Pembahasan
            </Link>
            <Link href="/#perbandingan" className="hover:text-[#18181B] dark:hover:text-white">
              Perbandingan
            </Link>
            <Link href="/#referral" className="hover:text-[#18181B] dark:hover:text-white">
              Referral
            </Link>
            <Link href="/belajar" className="hover:text-[#18181B] dark:hover:text-white">
              Panduan
            </Link>
            <Link href="/pricing" className="hover:text-[#18181B] dark:hover:text-white">
              Akses Penuh
            </Link>
            <Link href="/login" className="hover:text-[#18181B] dark:hover:text-white">
              Masuk
            </Link>
          </div>

          <p className="text-xs text-[#71717A] dark:text-[#78766E]">
            &copy; {new Date().getFullYear()} {siteConfig.name}
          </p>
        </div>
      </footer>
    </>
  );
}
