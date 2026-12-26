"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, CheckCircle2, Info, Minus, Sparkles } from "lucide-react";

interface ComparisonRow {
  aspect: string;
  aspectSub: string;
  tembusAsn: string;
  alFaiz: { text: string; tone: "neutral" | "partial" };
  viracun: { text: string; tone: "neutral" | "partial" };
  others: { text: string; tone: "neutral" | "partial" };
}

const comparisonRows: ComparisonRow[] = [
  {
    aspect: "Fokus & Format Latihan",
    aspectSub: "Kedalaman soal & pengalaman fokus",
    tembusAsn:
      "Simulator CAT SKD Super & Ultra HOTS murni (63 paket / 6.930 soal: 30 paket gratis + 33 Eksklusif VIP KepmenPANRB 674/2026) bebas iklan",
    alFaiz: {
      text: "Bimbel intensif (kelas + modul) disertai paket tryout HOTS",
      tone: "neutral",
    },
    viracun: {
      text: "Bimbel online (sesi Zoom/YouTube) & paket tryout SKD",
      tone: "neutral",
    },
    others: {
      text: "Ekosistem aplikasi bimbel, live class & bank soal",
      tone: "neutral",
    },
  },
  {
    aspect: "TIU Figural Visual & Zoom",
    aspectSub: "Kejelasan pola gambar di HP & laptop",
    tembusAsn:
      "378 soal Figural & Matriks 3×3 vektor organik HD (anti-pecah), pilihan jawaban gambar A–E & tombol Zoom",
    alFaiz: {
      text: "Tersedia di modul & kelas pembahasan mentor",
      tone: "partial",
    },
    viracun: {
      text: "Tersedia di simulasi & file soal bimbel",
      tone: "partial",
    },
    others: {
      text: "Tersedia di paket tryout (format gambar standar)",
      tone: "partial",
    },
  },
  {
    aspect: "Struktur Pembahasan Pemula",
    aspectSub: "Kemudahan dipahami dari nol",
    tembusAsn:
      "5 Lapis dari Nol: Konsep Dasar + 930+ Diagram Visual + Langkah 1-2-3 + Bedah Jebakan & TKP 5→1 + Video YouTube",
    alFaiz: {
      text: "Kuat di trik cepat & rekaman penjelasan tutor",
      tone: "neutral",
    },
    viracun: {
      text: "File pembahasan & sesi bedah soal kelas",
      tone: "partial",
    },
    others: {
      text: "Pembahasan teks & video (umumnya di tier berbayar)",
      tone: "partial",
    },
  },
  {
    aspect: "Program Akselerator Belajar",
    aspectSub: "Drilling, hafalan & perbaikan salah otomatis",
    tembusAsn:
      "Lengkap: Mode Drilling 18 Topik, Bank Salah (Spaced Repetition 2× Tuntas), 48 Flashcard & Cheat Sheet, Roadmap 30 Hari, Radar Waktu & Resep 1-Klik",
    alFaiz: {
      text: "Latihan soal & pembahasan mengikuti jadwal kelas bimbel",
      tone: "partial",
    },
    viracun: {
      text: "Tryout & kelas bedah soal terjadwal",
      tone: "partial",
    },
    others: {
      text: "Latihan topik & statistik dasar (fitur lanjutan di tier mahal)",
      tone: "partial",
    },
  },
  {
    aspect: "Kenyamanan UI & Alat Fokus",
    aspectSub: "Adaptasi tes asli & latihan malam",
    tembusAsn:
      "Mode Gelap ↔ Terang seluruh web, Scratchpad coretan, coret opsi, Pomodoro 25m + Audio Fokus, shortcut keyboard & auto-save anti-hilang",
    alFaiz: {
      text: "Tampilan web & ruang kelas standar",
      tone: "partial",
    },
    viracun: {
      text: "Simulasi CAT web standar 1 tema",
      tone: "partial",
    },
    others: {
      text: "Aplikasi mobile & web standar CAT",
      tone: "partial",
    },
  },
  {
    aspect: "Akses Awal & Fleksibilitas",
    aspectSub: "Uji coba gratis & pemakaian jangka panjang",
    tembusAsn:
      "30 Paket Reguler (3.300 Soal) GRATIS dikerjakan + pembahasan penuh di HOTS #01; plus 33 Paket Eksklusif VIP Ultra HOTS untuk pelanggan",
    alFaiz: {
      text: "Umumnya bundel kelas/program per periode seleksi",
      tone: "partial",
    },
    viracun: {
      text: "Umumnya paket bimbel per batch/musim tes",
      tone: "partial",
    },
    others: {
      text: "Paket berjenjang (Gratis terbatas / Premium / Platinum)",
      tone: "partial",
    },
  },
];

export function ComparisonSection() {
  return (
    <section id="perbandingan" className="relative border-t border-white/[0.06] py-20 sm:py-28">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-12 -z-10 flex justify-center"
      >
        <div className="h-[340px] w-[760px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(0,210,255,0.11)_0%,rgba(139,92,246,0.09)_45%,transparent_75%)] blur-3xl" />
      </div>

      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#00D2FF]/30 bg-[#00D2FF]/10 px-3 py-1 text-xs font-medium text-[#7DE2FF]">
            <Sparkles className="h-3 w-3" />
            Perbandingan Objektif
          </span>
          <h2 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Bagaimana posisi TembusASN dibanding{" "}
            <span className="font-serif text-[1.12em] font-normal italic text-[#00D2FF]">
              platform lain?
            </span>
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#9A9AA6] sm:text-base">
            Setiap platform belajar punya kekuatan masing-masing. Berikut 6 perbandingan nyata agar
            kamu bisa memilih ruang latihan yang paling sesuai dengan gaya belajarmu.
          </p>
        </div>

        {/* Mobile Scroll Hint */}
        <p className="mt-8 text-right text-[11px] text-[#7E7E8E] lg:hidden">
          Geser tabel ke samping untuk melihat semua perbandingan →
        </p>

        {/* Comparison Table Container */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.05 }}
          transition={{ duration: 0.45 }}
          className="mt-3 overflow-x-auto rounded-2xl border border-white/[0.09] bg-[#111217] shadow-[0_24px_70px_-26px_rgba(0,0,0,0.9)] lg:mt-10"
        >
          <table className="w-full min-w-[780px] border-collapse text-left">
            <thead>
              <tr className="border-b border-white/[0.08]">
                <th className="w-[20%] bg-[#0D0E13] px-5 py-4 text-xs font-semibold uppercase tracking-wider text-[#8C8C9A]">
                  Aspek Penilaian
                </th>
                <th className="w-[26%] border-x border-[#00D2FF]/30 bg-gradient-to-b from-[#00D2FF]/15 to-[#00D2FF]/[0.04] px-5 py-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-white">TembusASN</span>
                    <span className="rounded-full border border-[#00D2FF]/40 bg-[#00D2FF]/15 px-2 py-0.5 text-[10px] font-bold text-[#7DE2FF]">
                      Fokus CAT HOTS
                    </span>
                  </div>
                </th>
                <th className="w-[18%] bg-[#0D0E13] px-4 py-4 text-xs font-bold text-[#D4D4E0]">
                  Privat Al Faiz
                </th>
                <th className="w-[18%] bg-[#0D0E13] px-4 py-4 text-xs font-bold text-[#D4D4E0]">
                  Viracun
                </th>
                <th className="w-[18%] bg-[#0D0E13] px-4 py-4 text-xs font-bold text-[#D4D4E0]">
                  AyoCPNS &amp; JadiASN
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06] text-xs leading-relaxed">
              {comparisonRows.map((row) => (
                <tr key={row.aspect} className="transition-colors hover:bg-white/[0.015]">
                  <td className="px-5 py-4 align-top">
                    <div className="font-semibold text-white">{row.aspect}</div>
                    <div className="mt-0.5 text-[11px] text-[#7E7E8E]">{row.aspectSub}</div>
                  </td>

                  {/* Highlighted TembusASN Column */}
                  <td className="border-x border-[#00D2FF]/20 bg-[#00D2FF]/[0.035] px-5 py-4 align-top text-[#EAF6FF]">
                    <div className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                      <span className="font-medium">{row.tembusAsn}</span>
                    </div>
                  </td>

                  {/* Privat Al Faiz */}
                  <td className="px-4 py-4 align-top text-[#A4A4B4]">
                    <div className="flex items-start gap-2">
                      <Minus className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#5C5C6E]" />
                      <span>{row.alFaiz.text}</span>
                    </div>
                  </td>

                  {/* Viracun */}
                  <td className="px-4 py-4 align-top text-[#A4A4B4]">
                    <div className="flex items-start gap-2">
                      <Minus className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#5C5C6E]" />
                      <span>{row.viracun.text}</span>
                    </div>
                  </td>

                  {/* AyoCPNS & JadiASN */}
                  <td className="px-4 py-4 align-top text-[#A4A4B4]">
                    <div className="flex items-start gap-2">
                      <Minus className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#5C5C6E]" />
                      <span>{row.others.text}</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </motion.div>

        {/* Honest & Respectful Positioning Note (Wins BOTH non-bimbel AND existing bimbel students!) */}
        <div className="mt-6 flex flex-col justify-between gap-4 rounded-2xl border border-white/[0.08] bg-[#121216] p-5 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3 text-xs leading-relaxed text-[#A8A8B8]">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#00D2FF]" />
            <p>
              <strong className="text-white">Catatan transparan:</strong> Privat Al Faiz, Viracun,
              AyoCPNS, dan JadiASN sangat baik jika kamu mencari ekosistem kelas bimbel live
              bersama tutor. <strong className="text-[#7DE2FF]">TembusASN</strong> hadir sebagai
              simulator CAT Super HOTS paling ringkas, tajam, dan nyaman — ideal untuk{" "}
              <span className="text-white">latihan mandiri</span> maupun{" "}
              <span className="text-white">pelengkap uji nyali</span> dari bimbel yang sudah kamu
              ikuti.{" "}
              <span className="text-[#727282]">
                (Informasi berdasarkan data publik masing-masing platform.)
              </span>
            </p>
          </div>
          <Link
            href="/login?mode=register"
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-[#00D2FF]/40 bg-[#00D2FF]/12 px-4 py-2.5 text-xs font-semibold text-[#7DE2FF] transition-all hover:bg-[#00D2FF]/20 hover:text-white"
          >
            Buktikan Sendiri (Gratis)
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
