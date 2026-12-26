"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, CheckCircle2, MessageCircle } from "lucide-react";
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
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_70%_at_50%_0%,rgba(0,210,255,0.2),rgba(139,92,246,0.12)_45%,transparent_80%)]"
            />
            <div className="relative mx-auto max-w-2xl">
              <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Jangan tunggu hari H untuk tahu seberapa{" "}
                <span className="font-serif text-[1.12em] font-normal italic text-[#00D2FF]">
                  siap
                </span>{" "}
                kamu sebenarnya
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#A4A4B4] sm:text-base">
                Kerjakan 30 Paket SKD Super HOTS Gratis (3.300 soal) + akses Mode Drilling, Bank
                Salah Otomatis, 48 Flashcard Sakti, Roadmap 30 Hari, Radar Waktu &amp; pembahasan
                penuh gratis di Paket HOTS #01 — plus 33 Paket Eksklusif VIP Ultra HOTS bagi akun
                berlangganan.
              </p>
              <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Link
                  href="/login?mode=register"
                  className="btn-glow inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#00D2FF] to-[#3B82F6] px-6 py-3.5 text-sm font-semibold text-[#06090F] transition-all hover:brightness-110 sm:w-auto"
                >
                  Mulai Semua Program Gratis
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <a
                  href={siteConfig.community.whatsappGroupUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-500/35 bg-emerald-500/12 px-6 py-3.5 text-sm font-semibold text-emerald-300 transition-colors hover:bg-emerald-500/20 sm:w-auto"
                >
                  <MessageCircle className="h-4 w-4" />
                  Gabung Grup WA Pejuang
                </a>
              </div>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[11px] text-[#848494]">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                  63 Paket (30 Gratis + 33 Eksklusif VIP)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#00D2FF]" />
                  Drilling · Bank Salah · 48 Flashcard · Roadmap 30H
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#A78BFA]" />
                  Daftar instan Google / Email (tanpa verifikasi)
                </span>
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
            <Link href="/#simulasi" className="transition-colors hover:text-white">
              Simulasi CAT
            </Link>
            <Link href="/formasi" className="text-[#7DE2FF] transition-colors hover:text-white">
              Formasi 2026–2027
            </Link>
            <Link href="/#program" className="transition-colors hover:text-white">
              Program Belajar
            </Link>
            <Link href="/#referral" className="text-emerald-300 transition-colors hover:text-emerald-200">
              Referral Komisi
            </Link>
            <Link href="/#fitur" className="transition-colors hover:text-white">
              Keunggulan
            </Link>
            <Link href="/#pembahasan" className="transition-colors hover:text-white">
              Pembahasan
            </Link>
            <Link href="/#perbandingan" className="transition-colors hover:text-white">
              Perbandingan
            </Link>
            <Link href="/belajar" className="transition-colors hover:text-white">
              Panduan Belajar
            </Link>
            <Link href="/#faq" className="transition-colors hover:text-white">
              FAQ
            </Link>
            <a
              href={siteConfig.community.whatsappGroupUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-emerald-300 transition-colors hover:text-emerald-200"
            >
              Komunitas WA
            </a>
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
