"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

const faqs = [
  {
    q: "Beneran bisa mulai gratis? Apa saja yang langsung kebuka?",
    a: "Bisa banget. Setelah daftar, kamu langsung bisa kerjakan 3 paket tryout pembuka (330 soal edisi 2026 & 2027), main Arena By-1, coba Mode Survival, Mode Drilling, Bank Salah, 48 Flashcard Audio, dan Roadmap 30 Hari. Plus kunci dan pembahasan lengkap gratis di Paket #01 (2026 & 2027). Kalau butuh akses ke 60 paket lainnya dan pembahasan lengkap semua paket, baru kamu pertimbangkan upgrade.",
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
    q: "Bedanya paket Rp 35.000/tahun sama Rp 69.000 selamanya apa?",
    a: "Isinya 100% sama persis (terbuka semua 63 paket / 6.930 soal SKD dan seluruh pembahasan). Bedanya cuma di masa aktif: Rp 35.000 untuk 1 tahun, sedangkan Rp 69.000 bayar sekali saja dan aktif terus selamanya untuk seluruh paket & update SKD CPNS lintas periode.",
  },
  {
    q: "Program referralnya harus jadi akun berbayar dulu nggak?",
    a: "Nggak perlu. Akun gratis pun langsung dapat kode dan link referral sendiri di dashboard. Setiap teman yang upgrade lewat linkmu, kamu langsung dapat komisi Rp 15.000 (1 Tahun) atau Rp 25.000 (Selamanya) yang bisa dicairkan (min. Rp 50.000) atau ditukar jadi akses penuh gratis.",
  },
];

export function FaqSection() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <section
      id="faq"
      className="border-t border-slate-200 bg-slate-50 py-20 sm:py-24 dark:border-white/[0.08] dark:bg-[#10141D]"
    >
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <div>
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#1D4ED8] dark:text-[#60A5FA]">
            07 / PERTANYAAN UMUM
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-[-0.025em] text-[#0F172A] sm:text-4xl dark:text-white">
            Masih ada yang bikin ragu sebelum coba?
          </h2>
        </div>

        <div className="mt-8 divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white dark:divide-white/[0.08] dark:border-white/[0.1] dark:bg-[#131822]">
          {faqs.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div key={item.q}>
                <button
                  type="button"
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-slate-50 dark:hover:bg-white/[0.02]"
                  aria-expanded={isOpen}
                >
                  <span className="text-sm font-semibold text-slate-950 sm:text-[15px] dark:text-slate-100">
                    {item.q}
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-slate-500 transition-transform duration-200 dark:text-slate-400 ${
                      isOpen ? "rotate-180 text-[#1D4ED8] dark:text-[#60A5FA]" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 text-xs leading-relaxed text-slate-600 sm:text-sm dark:text-slate-400">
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
