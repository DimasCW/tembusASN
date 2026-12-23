"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, BarChart3, ClipboardCheck, UserCheck } from "lucide-react";

const steps = [
  {
    step: "01",
    title: "Masuk 1 Klik via Google atau Email",
    description:
      "Cukup 10 detik tanpa kartu kredit. Akunmu otomatis menyimpan seluruh jawaban, riwayat nilai, dan perkembangan skor lintas edisi CPNS.",
    icon: UserCheck,
    accent: "text-[#00D2FF] border-[#00D2FF]/25 bg-[#00D2FF]/10",
  },
  {
    step: "02",
    title: "Uji Nyali di Paket #01 (110 Soal Gratis)",
    description:
      "Rasakan langsung simulasi 100 menit berstandar BKN (30 TWK, 35 TIU termasuk 6 Figural opsi gambar, 45 TKP) dari HP maupun laptop.",
    icon: ClipboardCheck,
    accent: "text-[#C4B5FD] border-[#8B5CF6]/25 bg-[#8B5CF6]/10",
  },
  {
    step: "03",
    title: "Lihat Skor, Passing Grade & Ranking",
    description:
      "Begitu selesai, ketahui langsung status kelulusan ambang batas TWK, TIU, TKP, posisimu di papan peringkat nasional, dan sub-materi yang wajib diperkuat.",
    icon: BarChart3,
    accent: "text-emerald-300 border-emerald-500/25 bg-emerald-500/10",
  },
];

export function HowItWorksSection() {
  return (
    <section id="cara-kerja" className="relative border-t border-white/[0.06] py-20 sm:py-24">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-12 -z-10 flex justify-center"
      >
        <div className="h-[300px] w-[680px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(0,210,255,0.1)_0%,rgba(139,92,246,0.08)_45%,transparent_72%)] blur-3xl" />
      </div>

      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center rounded-full border border-[#8B5CF6]/30 bg-[#8B5CF6]/10 px-3 py-1 text-xs font-medium text-[#C4B5FD]">
            Mulai Tanpa Ribet
          </span>
          <h2 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Dari masuk akun sampai tahu skor aslimu dalam{" "}
            <span className="font-serif text-[1.12em] font-normal italic text-[#00D2FF]">
              3 langkah
            </span>
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#9A9AA6] sm:text-base">
            Tidak perlu instal aplikasi berat. Langsung buka dari browser HP atau laptop, lalu
            uji kesiapanmu hari ini juga.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-3">
          {steps.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.05 }}
                transition={{ duration: 0.45, delay: idx * 0.08 }}
                className="glass-card relative flex flex-col justify-between rounded-2xl p-6 sm:p-7"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span
                      className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border ${item.accent}`}
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="font-mono text-xs font-bold tracking-widest text-[#525260]">
                      STEP {item.step}
                    </span>
                  </div>

                  <h3 className="mt-5 text-base font-semibold text-white">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#9A9AA6]">
                    {item.description}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>

        <div className="mt-10 text-center">
          <Link
            href="/login?mode=register"
            className="inline-flex items-center gap-2 rounded-xl border border-white/[0.12] bg-white/[0.04] px-5 py-3 text-sm font-semibold text-white transition-all hover:border-[#00D2FF]/45 hover:bg-[#00D2FF]/10 hover:text-[#7DE2FF]"
          >
            Masuk &amp; Mulai Paket #01 Gratis
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
