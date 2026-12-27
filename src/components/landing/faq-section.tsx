"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

const faqs = [
  {
    q: "Beneran bisa mulai gratis? Apa saja yang langsung kebuka?",
    a: "Bisa banget. Setelah daftar, kamu langsung bisa kerjakan 30 paket tryout reguler (3.300 soal edisi 2026 & 2027), main Arena By-1, coba Mode Survival, Mode Drilling, Bank Salah, 48 Flashcard Audio, dan Roadmap 30 Hari. Plus kunci dan pembahasan lengkap gratis di Paket #01 (2026 & 2027). Kalau suatu saat butuh pembahasan semua paket dan 33 paket VIP terbaru (KepmenPANRB 674/2026), baru kamu pertimbangkan upgrade.",
  },
  {
    q: "Kenapa yang gratis tetap perlu bikin akun dulu?",
    a: "Supaya jawabanmu otomatis kesimpan kalau sinyal tiba-tiba putus atau browser ketutup, soal yang salah bisa masuk Bank Salah, dan riwayat nilaimu rapi dari waktu ke waktu. Daftar lewat Email juga langsung aktif tanpa nunggu link verifikasi.",
  },
  {
    q: "Aku baru mulai belajar CPNS dari nol, kira-kira bakal kewalahan nggak?",
    a: "Tenang, wajar banget kalau di tryout pertama nilainya belum tinggi. Justru enak kelihatan dari sekarang bagian mana yang lemah. Pembahasannya ditulis pakai bahasa sehari-hari dari konsep dasar, ada diagram gambar, dan ada tautan video YouTube kalau kamu mau belajar pelan-pelan.",
  },
  {
    q: "Enak nggak dibuka dari HP, terutama pas ngerjain soal figural?",
    a: "Nyaman. Semua 378 soal figural dan matriks 3×3 pakai gambar vektor tajam jadi nggak buram di layar kecil, ada tombol perbesar gambar, kertas coretan digital, dan pilihan tema terang atau gelap.",
  },
  {
    q: "Bedanya paket Rp 15.000/tahun sama Rp 35.000 selamanya apa?",
    a: "Isinya 100% sama persis (terbuka semua 63 paket / 6.930 soal dan seluruh pembahasan). Bedanya cuma di masa aktif: Rp 15.000 untuk 1 tahun, sedangkan Rp 35.000 bayar sekali saja dan aktif terus sampai seleksi CPNS periode berikutnya.",
  },
  {
    q: "Program referralnya harus jadi akun berbayar dulu nggak?",
    a: "Nggak perlu. Akun gratis pun langsung dapat kode dan link referral sendiri di dashboard. Teman yang daftar pakai linkmu dapat potongan Rp 2.000–Rp 3.000, kamu dapat komisi Rp 4.000–Rp 10.000 yang bisa dicairkan (min. Rp 25.000) atau ditukar jadi akses penuh gratis.",
  },
];

export function FaqSection() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <section
      id="faq"
      className="border-t border-[#E7E4DC] bg-[#F4F2EC]/60 py-20 sm:py-24 dark:border-white/[0.08] dark:bg-[#151513]"
    >
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <div>
          <p className="text-xs font-semibold tracking-wide text-[#0F766E] dark:text-[#2DD4BF]">
            Pertanyaan yang sering masuk
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-[-0.025em] text-[#18181B] sm:text-4xl dark:text-[#F4F3EE]">
            Masih ada yang bikin ragu sebelum coba?
          </h2>
        </div>

        <div className="mt-8 divide-y divide-[#E4E0D5] overflow-hidden rounded-2xl border border-[#E2DFD5] bg-white dark:divide-white/[0.08] dark:border-white/[0.1] dark:bg-[#191917]">
          {faqs.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div key={item.q}>
                <button
                  type="button"
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-[#FAF9F5] dark:hover:bg-white/[0.02]"
                  aria-expanded={isOpen}
                >
                  <span className="text-sm font-semibold text-[#18181B] sm:text-[15px] dark:text-[#F4F3EE]">
                    {item.q}
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[#71717A] transition-transform duration-200 dark:text-[#9E9C94] ${
                      isOpen ? "rotate-180 text-[#0F766E] dark:text-[#2DD4BF]" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 text-xs leading-relaxed text-[#52525B] sm:text-sm dark:text-[#A8A69E]">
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
