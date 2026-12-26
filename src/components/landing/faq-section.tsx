"use client";

import { useState } from "react";
import { ChevronDown, HelpCircle } from "lucide-react";

const faqs = [
  {
    q: "Apa saja yang bisa dicoba gratis di TembusASN?",
    a: "Kamu bisa langsung mengerjakan 30 Paket Tryout Reguler (3.300 soal CPNS 2026 & 2027) secara gratis serta memakai seluruh program belajar: Mode Drilling 18 Topik, Bank Salah Otomatis (Spaced Repetition), 48 Flashcard & Cheat Sheet, Catatan H-3, Roadmap 30 Hari, Tantangan HOTS Harian, Radar Waktu, Resep 1-Klik, Kartu Skor 9:16, hingga Pusat Belajar tanpa login — plus BONUS Kunci Jawaban & Pembahasan Penuh di Paket HOTS #01 (2026 & 2027)! Selain itu, pelanggan Premium juga mendapat akses penuh 33 Paket Eksklusif VIP Ultra HOTS KepmenPANRB 674/2026 (total 63 paket / 6.930 soal).",
  },
  {
    q: "Apa bedanya Mode Drilling, Bank Salah, Flashcard, dan Roadmap 30 Hari?",
    a: "Keempatnya dirancang saling terhubung: Roadmap 30 Hari memandu jadwal harianmu dari Hari 1–30; Mode Drilling melatih topik lemah secara kilat (5–25 soal); Bank Salah otomatis mengumpulkan soal yang keliru sampai kamu berhasil menjawab benar 2× berturut-turut (Tuntas); sedangkan 48 Flashcard Sakti merangkum jembatan ingat & rumus cepat yang bisa dihafalkan dalam 5 menit.",
  },
  {
    q: "Kenapa paket gratis tetap harus login akun terlebih dahulu?",
    a: "Agar seluruh jawabanmu aman tersimpan otomatis jika sinyal terputus atau halaman tertutup, Bank Salah & progres Roadmap 30 Hari tercatat rapi, dan skormu bisa langsung masuk ke Papan Peringkat Nasional. Daftar lewat Email juga langsung instan aktif tanpa perlu menunggu email verifikasi.",
  },
  {
    q: "Saya baru mulai belajar CPNS dari nol, apakah soal Super HOTS tidak terlalu susah?",
    a: "Justru itu tujuannya: lebih baik terkejut sekarang saat latihan daripada kaget di ruang ujian asli. Begitu kamu mempelajari pembahasannya, setiap soal sudah dilengkapi Konsep Dasar bahasa pemula, Cara Jawab Cepat, langkah bertahap 1-2-3, diagram visual, bedah jebakan, serta video referensi YouTube agar mudah diikuti dari nol.",
  },
  {
    q: "Apakah soal Figural dan tampilan ujiannya nyaman dibuka dari HP?",
    a: "Sangat nyaman. Seluruh 378 soal TIU Figural & Matriks 3×3 dirancang dengan gambar vektor tajam yang responsif di layar HP maupun laptop, lengkap dengan pilihan jawaban bergambar A–E, tombol Perbesar (zoom), Scratchpad coretan digital, coret opsi, serta pilihan Mode Gelap dan Mode Terang di seluruh website.",
  },
  {
    q: "Bagaimana cara kerja Program Referral & Bagi Hasil TembusASN?",
    a: "Setiap akun (termasuk akun Gratis) langsung mendapat link & kode referral unik di dashboard. Teman yang upgrade lewat linkmu otomatis dapat diskon Rp 2.000 (1 Tahun jadi Rp 13.000) atau Rp 3.000 (Selamanya jadi Rp 32.000), sementara kamu menerima komisi Rp 4.000 atau Rp 10.000 per teman. Saldo komisi bisa dicairkan tunai ke DANA/GoPay/ShopeePay/SeaBank/BRI/BNI (min. Rp 25.000) atau ditukar langsung menjadi Akses Premium Gratis!",
  },
  {
    q: "Apakah akun ini bisa dipakai lagi untuk seleksi CPNS periode berikutnya?",
    a: "Ya. Dashboard TembusASN dibangun dengan sistem multi-edisi CPNS (2026, 2027+) sehingga akun, riwayat progres, Catatan H-3, dan bank soal yang terus diperbarui tetap tersimpan rapi dalam satu tempat.",
  },
];

export function FaqSection() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <section id="faq" className="border-t border-white/[0.06] py-20 sm:py-24">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.1] bg-white/[0.04] px-3 py-1 text-xs font-medium text-[#C8C8D4]">
            <HelpCircle className="h-3.5 w-3.5 text-[#00D2FF]" />
            Pertanyaan yang Sering Ditanyakan
          </span>
          <h2 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Masih ragu sebelum{" "}
            <span className="font-serif text-[1.12em] font-normal italic text-[#00D2FF]">
              mencoba?
            </span>
          </h2>
          <p className="mt-3 text-sm text-[#9A9AA6]">
            Jawaban transparan untuk hal-hal yang paling sering ditanyakan pejuang ASN.
          </p>
        </div>

        <div className="mt-10 space-y-3">
          {faqs.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div
                key={item.q}
                className={`overflow-hidden rounded-2xl border transition-colors ${
                  isOpen
                    ? "border-[#00D2FF]/35 bg-[#12151E]"
                    : "border-white/[0.08] bg-[#121215] hover:border-white/[0.14]"
                }`}
              >
                <button
                  type="button"
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                  aria-expanded={isOpen}
                >
                  <span className="text-sm font-semibold text-white sm:text-[15px]">
                    {item.q}
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[#8E8E9E] transition-transform duration-200 ${
                      isOpen ? "rotate-180 text-[#00D2FF]" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="border-t border-white/[0.06] px-5 py-4 text-xs leading-relaxed text-[#B8B8C8] sm:text-sm">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
