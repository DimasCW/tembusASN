"use client";

import { motion } from "framer-motion";
import { Star } from "lucide-react";

const testimonials = [
  {
    name: "Fajar Ramadhan",
    role: "Peserta Simulasi • Target Kemenkeu",
    initials: "FR",
    gradient: "from-[#00D2FF] to-blue-600",
    quote:
      "Baru kali ini ketemu tryout yang soal TIU dan Figural-nya beneran bikin mikir keras tapi pembahasannya dijelaskan dari nol pakai gambar langkah-langkah. Jadi nggak cuma tahu kunci, tapi beneran ngerti polanya.",
  },
  {
    name: "Siti Nurhaliza",
    role: "Fresh Graduate • Target Kemenimipas & Pemda 2027",
    initials: "SN",
    gradient: "from-[#8B5CF6] to-fuchsia-600",
    quote:
      "Dulu skor TKP saya selalu mentok karena bingung bedain poin 4 sama 5. Di sini setiap opsi dibedah alasannya pelan-pelan dan langsung ketahuan jebakannya di mana.",
  },
  {
    name: "Dimas Pratama",
    role: "Pejuang SKD • Latihan Malam via HP",
    initials: "DP",
    gradient: "from-emerald-400 to-teal-600",
    quote:
      "Mode gelapnya adem banget buat latihan sepulang kerja, tapi kalau mau adaptasi suasana tes asli tinggal klik Mode Terang CAT BKN. Ringan banget dan jawaban aman tersimpan otomatis.",
  },
];

export function TestimonialsSection() {
  return (
    <section id="testimoni" className="border-t border-white/[0.06] py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center rounded-full border border-white/[0.1] bg-white/[0.04] px-3 py-1 text-xs font-medium text-[#C8C8D4]">
            Suara Pejuang ASN
          </span>
          <h2 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Nyaman dipakai latihan rutin,{" "}
            <span className="font-serif text-[1.12em] font-normal italic text-[#A78BFA]">
              tajam
            </span>{" "}
            saat membedah kelemahan
          </h2>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-3">
          {testimonials.map((item, idx) => (
            <motion.figure
              key={item.name}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.05 }}
              transition={{ duration: 0.45, delay: idx * 0.08 }}
              className="glass-card flex flex-col justify-between rounded-2xl p-6"
            >
              <div>
                <div className="flex items-center gap-1 text-amber-400">
                  {Array.from({ length: 5 }).map((_, starIdx) => (
                    <Star key={starIdx} className="h-3.5 w-3.5 fill-current" />
                  ))}
                </div>
                <blockquote className="mt-4 text-sm leading-relaxed text-[#D8D8E4]">
                  &ldquo;{item.quote}&rdquo;
                </blockquote>
              </div>

              <figcaption className="mt-6 flex items-center gap-3 border-t border-white/[0.06] pt-4">
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${item.gradient} text-xs font-bold text-white`}
                >
                  {item.initials}
                </div>
                <div>
                  <div className="text-sm font-semibold text-white">{item.name}</div>
                  <div className="text-xs text-[#8C8C9A]">{item.role}</div>
                </div>
              </figcaption>
            </motion.figure>
          ))}
        </div>
      </div>
    </section>
  );
}
