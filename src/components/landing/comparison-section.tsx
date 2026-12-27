"use client";

import Link from "next/link";
import { ArrowRight, Check, Info, Minus } from "lucide-react";

interface ComparisonRow {
  aspect: string;
  aspectSub: string;
  tembusAsn: string;
  alFaiz: string;
  viracun: string;
  others: string;
}

const comparisonRows: ComparisonRow[] = [
  {
    aspect: "Fokus utama",
    aspectSub: "Pengalaman latihan harian",
    tembusAsn:
      "Ruang latihan CAT mandiri yang tenang & bebas iklan (63 paket: 30 gratis + 33 VIP sesuai KepmenPANRB 674/2026)",
    alFaiz: "Bimbel intensif (kelas live + modul) plus paket tryout",
    viracun: "Bimbel online (sesi Zoom/YouTube) & paket tryout SKD",
    others: "Aplikasi bimbel besar dengan live class & bank soal",
  },
  {
    aspect: "Soal figural bergambar",
    aspectSub: "Kenyamanan baca di HP",
    tembusAsn:
      "378 soal figural & matriks 3×3 gambar tajam (anti pecah), opsi A–E bergambar, bisa di-zoom",
    alFaiz: "Tersedia di modul & rekaman pembahasan tutor",
    viracun: "Tersedia di simulasi & dokumen soal kelas",
    others: "Tersedia di paket tryout dengan gambar standar",
  },
  {
    aspect: "Gaya pembahasan",
    aspectSub: "Ramah untuk yang mulai dari nol",
    tembusAsn:
      "Konsep singkat, 930+ diagram visual, urutan langkah, alasan kenapa opsi lain menjebak, & tautan YouTube",
    alFaiz: "Kuat di trik cepat dan gaya mengajar mentor",
    viracun: "File pembahasan & sesi bedah soal di kelas",
    others: "Pembahasan teks & video (umumnya di paket berbayar)",
  },
  {
    aspect: "Alat bantu latihan singkat",
    aspectSub: "Biar tetap konsisten tiap hari",
    tembusAsn:
      "Arena By-1 lawan orang asli, Mode Survival, Drilling 18 topik, Bank Salah otomatis, 48 Flashcard Audio & Roadmap 30H",
    alFaiz: "Latihan soal mengikuti jadwal kelas bimbel",
    viracun: "Tryout & sesi bedah soal terjadwal",
    others: "Latihan topik & statistik dasar",
  },
  {
    aspect: "Mulai gratis & biaya",
    aspectSub: "Tanpa tekanan beli di awal",
    tembusAsn:
      "30 paket reguler (3.300 soal) langsung gratis dikerjakan + pembahasan penuh di Paket #01. Upgrade mulai Rp 15rb/tahun",
    alFaiz: "Umumnya sistem bundel kelas per musim seleksi",
    viracun: "Umumnya paket bimbel per batch/periode",
    others: "Paket berjenjang (Gratis terbatas / Premium / Platinum)",
  },
];

export function ComparisonSection() {
  return (
    <section id="perbandingan" className="border-t border-[#E7E4DC] py-20 sm:py-24 dark:border-white/[0.08]">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-wide text-[#0F766E] dark:text-[#2DD4BF]">
            Perbandingan jujur
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-[-0.025em] text-[#18181B] sm:text-4xl dark:text-[#F4F3EE]">
            Biar nggak salah pilih, ini beda TembusASN dengan platform lain.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#52525B] sm:text-base dark:text-[#A8A69E]">
            Tiap tempat belajar punya keunggulan masing-masing. Kamu bahkan bisa pakai TembusASN
            sebagai tempat latihan tambahan di samping bimbel yang sudah kamu ikuti.
          </p>
        </div>

        <p className="mt-6 text-right text-[11px] text-[#71717A] lg:hidden dark:text-[#9E9C94]">
          Geser tabel ke samping untuk lihat semua kolom →
        </p>

        <div className="mt-3 overflow-x-auto rounded-2xl border border-[#E2DFD5] bg-white lg:mt-10 dark:border-white/[0.1] dark:bg-[#191917]">
          <table className="w-full min-w-[780px] border-collapse text-left">
            <thead>
              <tr className="border-b border-[#E7E4DC] dark:border-white/[0.08]">
                <th className="w-[20%] bg-[#F7F5EF] px-5 py-4 text-xs font-semibold text-[#52525B] dark:bg-[#141412] dark:text-[#A8A69E]">
                  Aspek
                </th>
                <th className="w-[29%] border-x border-[#0F766E]/20 bg-[#F0FDFA] px-5 py-4 text-sm font-bold text-[#0F766E] dark:border-[#2DD4BF]/20 dark:bg-[#0F766E]/15 dark:text-[#5EEAD4]">
                  TembusASN
                </th>
                <th className="w-[17%] bg-[#F7F5EF] px-4 py-4 text-xs font-semibold text-[#3F3F46] dark:bg-[#141412] dark:text-[#D4D3CC]">
                  Privat Al Faiz
                </th>
                <th className="w-[17%] bg-[#F7F5EF] px-4 py-4 text-xs font-semibold text-[#3F3F46] dark:bg-[#141412] dark:text-[#D4D3CC]">
                  Viracun
                </th>
                <th className="w-[17%] bg-[#F7F5EF] px-4 py-4 text-xs font-semibold text-[#3F3F46] dark:bg-[#141412] dark:text-[#D4D3CC]">
                  AyoCPNS &amp; JadiASN
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAE7DF] text-xs leading-relaxed dark:divide-white/[0.07]">
              {comparisonRows.map((row) => (
                <tr key={row.aspect}>
                  <td className="px-5 py-4 align-top">
                    <div className="font-semibold text-[#18181B] dark:text-white">{row.aspect}</div>
                    <div className="mt-0.5 text-[11px] text-[#71717A] dark:text-[#9E9C94]">
                      {row.aspectSub}
                    </div>
                  </td>

                  <td className="border-x border-[#0F766E]/15 bg-[#F0FDFA]/55 px-5 py-4 align-top text-[#18181B] dark:border-[#2DD4BF]/15 dark:bg-[#0F766E]/[0.08] dark:text-[#F4F3EE]">
                    <div className="flex items-start gap-2">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E] dark:text-[#2DD4BF]" />
                      <span className="font-medium">{row.tembusAsn}</span>
                    </div>
                  </td>

                  <td className="px-4 py-4 align-top text-[#52525B] dark:text-[#A8A69E]">
                    <div className="flex items-start gap-2">
                      <Minus className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#A1A1AA]" />
                      <span>{row.alFaiz}</span>
                    </div>
                  </td>

                  <td className="px-4 py-4 align-top text-[#52525B] dark:text-[#A8A69E]">
                    <div className="flex items-start gap-2">
                      <Minus className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#A1A1AA]" />
                      <span>{row.viracun}</span>
                    </div>
                  </td>

                  <td className="px-4 py-4 align-top text-[#52525B] dark:text-[#A8A69E]">
                    <div className="flex items-start gap-2">
                      <Minus className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#A1A1AA]" />
                      <span>{row.others}</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-6 flex flex-col justify-between gap-4 rounded-2xl border border-[#E7E4DC] bg-[#F4F2EC]/70 p-5 sm:flex-row sm:items-center dark:border-white/[0.08] dark:bg-[#151513]">
          <div className="flex items-start gap-3 text-xs leading-relaxed text-[#52525B] dark:text-[#A8A69E]">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E] dark:text-[#2DD4BF]" />
            <p>
              <strong className="text-[#18181B] dark:text-white">Catatan singkat:</strong> kalau
              kamu butuh kelas live bareng mentor setiap minggu, Privat Al Faiz, Viracun, AyoCPNS,
              atau JadiASN itu pilihan bagus. TembusASN cocok buat kamu yang ingin latihan mandiri
              lebih intens, rapi, dan ramah kantong.
            </p>
          </div>
          <Link
            href="/login?mode=register"
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-[#0F766E]/30 bg-white px-4 py-2.5 text-xs font-semibold text-[#0F766E] transition-colors hover:bg-[#F0FDFA] dark:border-[#2DD4BF]/35 dark:bg-[#1B1B19] dark:text-[#2DD4BF] dark:hover:bg-[#0F766E]/20"
          >
            Coba sendiri dulu gratis
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
