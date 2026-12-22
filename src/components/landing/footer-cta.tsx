"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { BrandLogo } from "@/components/ui/brand-logo";
import { siteConfig } from "@/lib/config";

export function FinalCtaAndFooter() {
  return (
    <>
      <section className="py-16 sm:py-24">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.05 }}
            transition={{ duration: 0.5 }}
            className="relative overflow-hidden rounded-3xl border border-white/[0.1] bg-[#121215] px-6 py-14 text-center sm:px-12 sm:py-16"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_70%_at_50%_0%,rgba(0,210,255,0.18),rgba(139,92,246,0.1)_45%,transparent_80%)]"
            />
            <div className="relative mx-auto max-w-2xl">
              <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Ukur kesiapan SKD CPNS-mu{" "}
                <span className="font-serif text-[1.12em] font-normal italic text-[#00D2FF]">
                  hari ini
                </span>
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#A0A0AE] sm:text-base">
                Daftar akun gratis dalam hitungan detik, kerjakan paket simulasi CAT 110 soal
                lengkap, dan lihat langsung hasil TWK, TIU, serta TKP kamu.
              </p>
              <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Link
                  href="/login?mode=register"
                  className="btn-glow inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#00D2FF] to-[#3B82F6] px-6 py-3.5 text-sm font-semibold text-[#06090F] transition-all hover:brightness-110 sm:w-auto"
                >
                  Buat Akun &amp; Mulai Gratis
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/login"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/[0.12] bg-white/[0.04] px-6 py-3.5 text-sm font-medium text-white transition-colors hover:bg-white/[0.08] sm:w-auto"
                >
                  Sudah punya akun? Masuk
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <footer className="border-t border-white/[0.08] bg-[#09090B] py-10">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 px-4 sm:flex-row sm:px-6 lg:px-8">
          <div className="flex flex-col items-center gap-2 sm:items-start">
            <BrandLogo />
            <p className="text-xs text-[#727280]">{siteConfig.tagline}.</p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6 text-xs text-[#8C8C9A]">
            <Link href="/#fitur" className="transition-colors hover:text-white">
              Fitur
            </Link>
            <Link href="/#cara-kerja" className="transition-colors hover:text-white">
              Cara Kerja
            </Link>
            <Link href="/login" className="transition-colors hover:text-white">
              Masuk
            </Link>
            <Link href="/pricing" className="transition-colors hover:text-white">
              Akses Penuh
            </Link>
          </div>

          <p className="text-xs text-[#60606E]">
            &copy; {new Date().getFullYear()} {siteConfig.name}. All rights reserved.
          </p>
        </div>
      </footer>
    </>
  );
}
