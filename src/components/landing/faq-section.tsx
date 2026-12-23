"use client";

import { useState } from "react";
import { ChevronDown, HelpCircle } from "lucide-react";

const faqs = [
  {
    q: "Apakah benar semua 10 paket soal dan Mode Drilling gratis dikerjakan?",
    a: "Benar! Seluruh 10 Paket SKD Super HOTS (1.100 soal: TWK, TIU termasuk 60 Figural bergambar, dan TKP) plus Mode Drilling 18 topik dapat kamu kerjakan 100% gratis cukup dengan login Google atau email — bahkan Paket Super HOTS #01 (2026) sudah termasuk kunci jawaban & pembahasan lengkap secara gratis!",
  },
  {
    q: "Kenapa paket gratis tetap harus login akun terlebih dahulu?",
    a: "Agar seluruh jawabanmu aman tersimpan otomatis jika sinyal terputus atau halaman tertutup, hasil evaluasi Passing Grade TWK/TIU/TKP tercatat rapi di Riwayat Ujian, dan skormu bisa langsung masuk ke Papan Peringkat Nasional.",
  },
  {
    q: "Saya baru mulai belajar CPNS dari nol, apakah soal Super HOTS tidak terlalu susah?",
    a: "Justru itu tujuannya: lebih baik terkejut sekarang saat latihan daripada kaget di ruang ujian asli. Begitu kamu mempelajari pembahasannya, setiap soal sudah dilengkapi Konsep Dasar bahasa pemula, langkah bertahap 1-2-3, diagram visual, bedah jebakan, serta video referensi YouTube agar mudah diikuti dari nol.",
  },
  {
    q: "Apakah soal Figural dan tampilan ujiannya nyaman dibuka dari HP?",
    a: "Sangat nyaman. Seluruh 60 soal TIU Figural dirancang dengan gambar vektor tajam yang responsif di layar HP maupun laptop, lengkap dengan pilihan jawaban bergambar A–E, tombol Perbesar (zoom), serta pilihan Mode Gelap dan Mode Terang CAT BKN.",
  },
  {
    q: "Apakah akun ini bisa dipakai lagi untuk seleksi CPNS periode berikutnya?",
    a: "Ya. Dashboard TembusASN dibangun dengan sistem multi-edisi CPNS sehingga akun, riwayat progres, dan bank soal yang terus diperbarui tetap tersimpan rapi dalam satu tempat.",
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
