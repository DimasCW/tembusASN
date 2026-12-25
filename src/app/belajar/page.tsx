import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Clock,
  MessageCircle,
  Sparkles,
  Target,
} from "lucide-react";
import { Navbar } from "@/components/landing/navbar";
import { FinalCtaAndFooter } from "@/components/landing/footer-cta";
import { BELAJAR_ARTICLES } from "@/lib/belajar/articles";
import { siteConfig } from "@/lib/config";

export const metadata: Metadata = {
  title: "Panduan & Trik SKD CPNS 2027 Gratis (TWK, TIU, TKP)",
  description:
    "Kumpulan materi inti, rumus cepat TIU, jembatan ingat TWK Pancasila, pola poin 5 TKP BerAKHLAK, serta passing grade CPNS 2027 lengkap dengan latihan interaktif gratis.",
  keywords: [
    "materi cpns 2027 gratis",
    "trik tiu cpns",
    "kisi-kisi skd cpns 2027",
    "soal latihan twk tiu tkp",
    "panduan lulus cpns",
  ],
  alternates: {
    canonical: `${siteConfig.url}/belajar`,
  },
};

const CATEGORY_STYLE: Record<string, string> = {
  Strategi: "border-[#00D2FF]/35 bg-[#00D2FF]/12 text-[#7DE2FF]",
  TWK: "border-rose-400/35 bg-rose-500/12 text-rose-200",
  TIU: "border-purple-400/35 bg-purple-500/12 text-purple-200",
  TKP: "border-emerald-400/35 bg-emerald-500/12 text-emerald-200",
};

export default function BelajarHubPage() {
  return (
    <div className="min-h-screen bg-[#0A0A0C]">
      <Navbar />

      <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        {/* Hero */}
        <section className="relative overflow-hidden rounded-3xl border border-white/[0.1] bg-[#111217] px-6 py-10 sm:px-10 sm:py-12">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_65%_70%_at_50%_0%,rgba(0,210,255,0.18),rgba(139,92,246,0.1)_45%,transparent_80%)]"
          />
          <div className="relative max-w-3xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#00D2FF]/35 bg-[#00D2FF]/10 px-3 py-1 text-xs font-semibold text-[#7DE2FF]">
              <BookOpen className="h-3.5 w-3.5" />
              Pusat Belajar Gratis • Bisa Dibaca Tanpa Login
            </span>
            <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              Panduan &amp; Jurus Cepat{" "}
              <span className="font-serif text-[1.12em] font-normal italic text-[#00D2FF]">
                SKD CPNS 2027
              </span>
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#A4A4B4] sm:text-base">
              Pelajari pola soal HOTS BKN yang paling sering keluar di TWK, TIU, dan TKP — lengkap
              dengan <strong className="text-white">Jembatan Ingat</strong> dan{" "}
              <strong className="text-white">Mini Latihan Interaktif</strong> yang bisa langsung
              kamu kerjakan di sini secara gratis.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/login?mode=register"
                className="btn-glow inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#00D2FF] to-[#3B82F6] px-5 py-2.5 text-xs font-bold text-[#06090F] sm:text-sm"
              >
                <Target className="h-4 w-4" />
                Coba Simulasi CAT Gratis (Paket #01)
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/formasi"
                className="inline-flex items-center gap-2 rounded-xl border border-[#00D2FF]/35 bg-[#00D2FF]/10 px-5 py-2.5 text-xs font-semibold text-[#7DE2FF] transition-colors hover:bg-[#00D2FF]/20 sm:text-sm"
              >
                Cek 24 Instansi &amp; 154.052 Formasi
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href={siteConfig.community.whatsappGroupUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/35 bg-emerald-500/12 px-5 py-2.5 text-xs font-semibold text-emerald-200 transition-colors hover:bg-emerald-500/20 sm:text-sm"
              >
                <MessageCircle className="h-4 w-4" />
                Gabung {siteConfig.community.channelName}
              </a>
            </div>
          </div>
        </section>

        {/* Article Grid */}
        <section className="mt-10">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-white sm:text-xl">
                Materi Paling Dicari Pejuang CPNS ({BELAJAR_ARTICLES.length} Panduan)
              </h2>
              <p className="mt-1 text-xs text-[#8C8C9A]">
                Setiap panduan berisi rumus cepat + 3 soal latihan HOTS ber-pembahasan langsung.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {BELAJAR_ARTICLES.map((article) => (
              <Link
                key={article.slug}
                href={`/belajar/${article.slug}`}
                className="group glass-card flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#121216] p-5 transition-all hover:-translate-y-0.5 hover:border-[#00D2FF]/40"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[10.5px] font-bold ${
                        CATEGORY_STYLE[article.category] ??
                        "border-white/15 bg-white/5 text-white"
                      }`}
                    >
                      {article.category}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] text-[#7E7E8E]">
                      <Clock className="h-3 w-3" />
                      {article.readMinutes} mnt baca
                    </span>
                  </div>

                  <h3 className="mt-3.5 text-base font-bold leading-snug text-white transition-colors group-hover:text-[#7DE2FF]">
                    {article.shortTitle}
                  </h3>

                  <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-[#9A9AA6]">
                    {article.description}
                  </p>

                  <div className="mt-4 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-[#00D2FF]">
                      {article.quickFormula.label}
                    </p>
                    <p className="mt-1 font-mono text-[11px] font-semibold text-[#E4E4EC]">
                      {article.quickFormula.formula}
                    </p>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-white/[0.07] pt-3.5 text-xs font-semibold text-[#7DE2FF]">
                  <span>Baca + {article.quiz.length} Soal Interaktif</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Community Banner */}
        <section className="mt-12 rounded-3xl border border-emerald-500/30 bg-gradient-to-r from-emerald-500/12 via-[#12161A] to-[#00D2FF]/10 p-6 sm:p-8">
          <div className="flex flex-col items-start justify-between gap-5 md:flex-row md:items-center">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-500/15 px-3 py-0.5 text-[11px] font-semibold text-emerald-200">
                <Sparkles className="h-3.5 w-3.5" />
                Belajar Bareng Lebih Konsisten
              </span>
              <h2 className="mt-2.5 text-xl font-bold text-white sm:text-2xl">
                Gabung {siteConfig.community.channelName}
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-[#B0B8C2] sm:text-sm">
                Dapatkan update kisi-kisi terbaru CPNS 2027, pembahasan soal HOTS harian, serta info
                pembukaan formasi langsung di WhatsApp kamu.
              </p>
            </div>
            <a
              href={siteConfig.community.whatsappGroupUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-xs font-bold text-[#05180E] transition-all hover:brightness-110 sm:text-sm"
            >
              <MessageCircle className="h-4 w-4" />
              Masuk Grup WhatsApp Gratis
            </a>
          </div>
        </section>
      </main>

      <FinalCtaAndFooter />
    </div>
  );
}
