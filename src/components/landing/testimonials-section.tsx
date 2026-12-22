"use client";

import { motion } from "framer-motion";
import { Star } from "lucide-react";

const testimonials = [
  {
    name: "Fajar Ramadhan",
    role: "Pejuang SKD • Skor Simulasi 456",
    initials: "FR",
    gradient: "from-[#00D2FF] to-blue-600",
    quote:
      "Tampilannya bersih banget dan nyaman di mata saat latihan malam. Alur 110 soal dan timernya terasa realistis seperti simulasi CAT asli.",
  },
  {
    name: "Siti Nurhaliza",
    role: "Fresh Graduate • Target Pemda",
    initials: "SN",
    gradient: "from-[#8B5CF6] to-fuchsia-600",
    quote:
      "Evaluasi Passing Grade per subtes langsung kelihatan setelah submit. Jadi gampang tahu harus fokus perbaiki soal Silogisme TIU atau manajemen waktu TKP.",
  },
  {
    name: "Dimas Pratama",
    role: "Tenaga Honorer • Latihan via HP",
    initials: "DP",
    gradient: "from-emerald-400 to-teal-600",
    quote:
      "Ringan banget dibuka lewat HP, navigasi nomor soal responsif dan jawaban tidak hilang meskipun sempat pindah tab atau ganti jaringan.",
  },
];

export function TestimonialsSection() {
  return (
    <section id="testimoni" className="border-t border-white/[0.06] py-24 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center rounded-full border border-white/[0.1] bg-white/[0.04] px-3 py-1 text-xs font-medium text-[#C8C8D4]">
            Cerita Pejuang ASN
          </span>
          <h2 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Fokus latihan tanpa terganggu tampilan{" "}
            <span className="font-serif text-[1.12em] font-normal italic text-[#A78BFA]">
              berantakan
            </span>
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
                <blockquote className="mt-4 text-sm leading-relaxed text-[#D4D4E0]">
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
