"use client";

import { motion } from "framer-motion";
import { AlertTriangle, CheckCircle2, Compass, Layers, Sparkles } from "lucide-react";

const shifts = [
  {
    icon: AlertTriangle,
    tag: "Jebakan #01",
    painTitle: "Terlena latihan di soal mudah & hafalan lama",
    painDesc:
      "Skor latihan sering tinggi, tapi begitu ketemu soal penalaran pasal, silogisme 3 premis, dan figural pola ganda di hari H langsung panik & habis waktu.",
    solutionLabel: "Pendekatan TembusASN",
    solutionText:
      "Ditempa sejak awal dengan 63 paket SKD Super & Ultra HOTS 2026–2027 (6.930 soal: 30 gratis dikerjakan + 33 Eksklusif VIP KepmenPANRB 674/2026) + 378 Figural visual opsi gambar A–E agar mental & logika terbiasa menghadapi level tersulit.",
  },
  {
    icon: Compass,
    tag: "Jebakan #02",
    painTitle: "Skor TKP mentok di poin 4 karena semua terasa 'baik'",
    painDesc:
      "Selisih 1 poin di 30 soal TKP berarti kehilangan 30 poin total — sering kali jadi satu-satunya alasan gagal masuk perankingan 3× formasi.",
    solutionLabel: "Pendekatan TembusASN",
    solutionText:
      "Setiap soal TKP dirancang dengan jarak Poin 5 vs Poin 4 yang tipis, lalu dibedah alasannya secara transparan dari skala 5 hingga 1 sesuai pola pikir ASN BerAKHLAK.",
  },
  {
    icon: Layers,
    tag: "Jebakan #03",
    painTitle: "Pembahasan singkat, kaku, dan bikin pemula makin bingung",
    painDesc:
      "Banyak platform hanya menulis kunci huruf atau rumus jadi tanpa menjelaskan alur berpikirnya — peserta yang mulai dari nol tetap mengulang salah yang sama.",
    solutionLabel: "Pendekatan TembusASN",
    solutionText:
      "Setiap pembahasan disusun bertahap dari nol: Konsep Dasar bahasa sederhana, Langkah 1-2-3, Diagram Visual, Bedah Jebakan, hingga Video YouTube terverifikasi.",
  },
];

export function PainShiftSection() {
  return (
    <section className="relative py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-medium text-amber-300">
            <Sparkles className="h-3 w-3" />
            Realita di Ruang Ujian CAT BKN
          </span>
          <h2 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Kenapa peserta yang rajin belajar tetap bisa{" "}
            <span className="font-serif text-[1.12em] font-normal italic text-amber-300">
              gugur tipis
            </span>{" "}
            di SKD?
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#9A9AA6] sm:text-base">
            Masalahnya jarang pada kurangnya niat — melainkan cara berlatih yang tidak melatih
            ketahanan logika saat berhadapan dengan soal pengecoh.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-3">
          {shifts.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.tag}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.08 }}
                transition={{ duration: 0.45, delay: idx * 0.08 }}
                className="glass-card flex flex-col justify-between rounded-2xl p-6"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-amber-500/25 bg-amber-500/10 text-amber-300">
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#6E6E7E]">
                      {item.tag}
                    </span>
                  </div>

                  <h3 className="mt-4 text-base font-semibold leading-snug text-white">
                    {item.painTitle}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#9A9AA8] sm:text-sm">
                    {item.painDesc}
                  </p>
                </div>

                <div className="mt-5 rounded-xl border border-emerald-500/20 bg-emerald-500/[0.06] p-3.5">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                    {item.solutionLabel}
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#D8E8E2]">
                    {item.solutionText}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
