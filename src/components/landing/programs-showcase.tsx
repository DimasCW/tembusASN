"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  BookX,
  CalendarCheck2,
  CheckCircle2,
  Clock,
  Flame,
  Headphones,
  Layers,
  MessageCircle,
  PenTool,
  Share2,
  Sparkles,
  SunMoon,
  Target,
  TrendingUp,
  Zap,
} from "lucide-react";
import { siteConfig } from "@/lib/config";

const cardVariants = {
  hidden: { opacity: 0, y: 18 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, delay: i * 0.06 },
  }),
};

const acceleratorPrograms = [
  {
    id: "drilling",
    tag: "Latihan Kilat 5–25 Soal",
    title: "Mode Drilling 18 Topik (Instan & Sprint)",
    desc: "Tidak harus langsung 100 menit. Latih khusus Figural Visual, Silogisme, Deret, UUD 1945, atau TKP dengan cek jawaban instan per soal atau mode Sprint berbatas waktu.",
    icon: Zap,
    accent: "text-[#C4B5FD] border-purple-400/35 bg-purple-500/15",
    pillAccent: "border-purple-400/30 bg-purple-500/10 text-[#C4B5FD]",
    highlights: ["Mode Instan & Sprint 55 dtk/soal", "Kertas coretan & coret opsi", "Gratis penuh di 220 soal HOTS #01"],
  },
  {
    id: "mistakes",
    tag: "Spaced Repetition",
    title: "Bank Salah Otomatis (2× Benar = Tuntas)",
    desc: "Setiap soal TWK/TIU yang salah atau TKP poin ≤ 3 otomatis dikumpulkan. Ulangi khusus soal keliru sampai benar 2× berturut-turut agar pola salah tidak terulang saat hari H.",
    icon: BookX,
    accent: "text-rose-300 border-rose-500/35 bg-rose-500/15",
    pillAccent: "border-rose-500/30 bg-rose-500/10 text-rose-300",
    highlights: ["Kumpul otomatis dari hasil tryout", "Jadwal ulang pintar H+1 / H+3 / H+7", "Filter per subtes & status tuntas"],
  },
  {
    id: "roadmap",
    tag: "Kurikulum Anti-Bingung",
    title: "Roadmap 30 Hari + Meteran Kesiapan",
    desc: "Panduan 4 fase terstruktur dari tes diagnostik awal sampai Grand Final. Pantau progres harian, streak belajar, dan Meteran Kesiapan Lulus 0–100% menuju Zona Aman.",
    icon: CalendarCheck2,
    accent: "text-amber-300 border-amber-500/35 bg-amber-500/15",
    pillAccent: "border-amber-500/30 bg-amber-500/10 text-amber-300",
    highlights: ["30 misi harian (20–100 menit/hari)", "Checklist sinkron otomatis di akun", "Terbuka penuh Hari 1–30 gratis"],
  },
  {
    id: "flashcards",
    tag: "Hafalan 5 Menit",
    title: "48 Flashcard Sakti & Cheat Sheet 1 Halaman",
    desc: "Kartu bolak-balik berisi Jembatan Ingat UUD 1945 (GR–MA, AM–DPR, 2/3–90–30), rumus cepat TIU, trik Figural XOR, dan pola Poin 5 TKP — praktis dibaca di HP sebelum tidur.",
    icon: Layers,
    accent: "text-[#7DE2FF] border-[#00D2FF]/35 bg-[#00D2FF]/15",
    pillAccent: "border-[#00D2FF]/30 bg-[#00D2FF]/10 text-[#7DE2FF]",
    highlights: ["Mode Flip Card & Cheat Sheet 1 halaman", "Tandai kartu sudah hafal & acak kartu", "Seluruh 48 kartu terbuka gratis"],
  },
  {
    id: "radar",
    tag: "Diagnosa Cerdas",
    title: "Zona Aman 3× Formasi, Radar Waktu & Resep 1-Klik",
    desc: "Lulus PG 311 saja belum cukup — cek jarak skormu ke Zona Aman perankingan (≥ 420), lihat 5 soal paling menyedot waktu (vs ideal 54 dtk), lalu klik Resep Belajar langsung ke Drilling.",
    icon: TrendingUp,
    accent: "text-emerald-300 border-emerald-500/35 bg-emerald-500/15",
    pillAccent: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
    highlights: ["Simulasi target aman ≥ 420 poin", "Radar Waktu & Radar Kompetensi 5 sumbu", "Shortcut 1-klik ke topik terlemah"],
  },
  {
    id: "daily",
    tag: "Konsistensi & Review",
    title: "Tantangan HOTS Harian, Catatan H-3 & Kartu Skor 9:16",
    desc: "Jaga ketajaman lewat 1 soal HOTS setiap hari, bookmark soal menjebak ke Catatan H-3 pribadimu, dan unduh Kartu Skor PNG 9:16 siap bagikan ke IG Story atau Status WA.",
    icon: Flame,
    accent: "text-orange-300 border-orange-500/35 bg-orange-500/15",
    pillAccent: "border-orange-500/30 bg-orange-500/10 text-orange-300",
    highlights: ["1 Soal HOTS baru setiap hari + streak", "Catatan pribadi H-3 per subtes", "Generator PNG Story 1080×1920 gratis"],
  },
];

const bonusUtilities = [
  { icon: PenTool, label: "Scratchpad Coretan Digital" },
  { icon: Clock, label: "Pomodoro 25 Menit" },
  { icon: Headphones, label: "Audio Fokus (Hujan & Brown Noise)" },
  { icon: SunMoon, label: "Mode Gelap & Terang Seluruh Web" },
  { icon: Bookmark, label: "Coret / Eliminasi Opsi Jawaban" },
  { icon: Share2, label: "Kartu Skor PNG Siap Share" },
];

export function ProgramsShowcase() {
  return (
    <section id="program" className="relative border-t border-white/[0.06] py-20 sm:py-28">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-16 -z-10 flex justify-center"
      >
        <div className="h-[380px] w-[820px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(139,92,246,0.13)_0%,rgba(0,210,255,0.09)_45%,transparent_75%)] blur-3xl" />
      </div>

      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
              <Sparkles className="h-3.5 w-3.5" />
              Ekosistem Program Belajar Lengkap • Bisa Dicoba Gratis
            </span>
            <h2 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Bukan cuma tryout — lengkap dengan{" "}
              <span className="font-serif text-[1.12em] font-normal italic text-[#00D2FF]">
                program akselerator
              </span>{" "}
              tembus NIP
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#9A9AA6] sm:text-base">
              Seluruh program belajar di bawah ini{" "}
              <strong className="text-white">terbuka gratis</strong> untuk akun baru (dengan soal
              gratis Paket HOTS #01 2026 &amp; 2027), sehingga kamu bisa merasakan metode belajar
              lengkap dari hari pertama.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/belajar"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.12] bg-white/[0.04] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:border-[#00D2FF]/45 hover:bg-[#00D2FF]/10 hover:text-[#7DE2FF]"
            >
              <BookOpen className="h-3.5 w-3.5 text-[#00D2FF]" />
              Pusat Belajar Tanpa Login
            </Link>
            <a
              href={siteConfig.community.whatsappGroupUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/35 bg-emerald-500/12 px-4 py-2.5 text-xs font-semibold text-emerald-300 transition-colors hover:bg-emerald-500/20"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              Gabung Grup WA Pejuang
            </a>
          </div>
        </div>

        {/* 6 Accelerator Program Cards */}
        <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {acceleratorPrograms.map((prog, idx) => {
            const Icon = prog.icon;
            return (
              <motion.div
                key={prog.id}
                custom={idx}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.05 }}
                variants={cardVariants}
                className="glass-card flex flex-col justify-between rounded-2xl p-6"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border ${prog.accent}`}
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${prog.pillAccent}`}
                    >
                      {prog.tag}
                    </span>
                  </div>

                  <h3 className="mt-4 text-base font-bold leading-snug text-white">
                    {prog.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#9A9AA6] sm:text-[13px]">
                    {prog.desc}
                  </p>
                </div>

                <ul className="mt-5 space-y-1.5 border-t border-white/[0.07] pt-4 text-xs text-[#C8C8D4]">
                  {prog.highlights.map((item) => (
                    <li key={item} className="flex items-center gap-2">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            );
          })}
        </div>

        {/* Focus Tools & Community Bar */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.08 }}
          transition={{ duration: 0.45 }}
          className="mt-8 rounded-2xl border border-white/[0.09] bg-[#121216] p-5 sm:p-6"
        >
          <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#7DE2FF]">
                <Target className="h-3.5 w-3.5" />
                Dilengkapi Perangkat Fokus Ujian &amp; Belajar Malam
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {bonusUtilities.map((util) => {
                  const Icon = util.icon;
                  return (
                    <span
                      key={util.label}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-[#D4D4E0]"
                    >
                      <Icon className="h-3.5 w-3.5 text-[#00D2FF]" />
                      {util.label}
                    </span>
                  );
                })}
              </div>
            </div>

            <Link
              href="/login?mode=register"
              className="btn-glow inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#00D2FF] to-[#3B82F6] px-5 py-3 text-xs font-bold text-[#06090F] transition-all hover:brightness-110 sm:text-sm"
            >
              Coba Semua Program Gratis
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
