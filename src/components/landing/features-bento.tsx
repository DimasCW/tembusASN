"use client";

import { motion } from "framer-motion";
import {
  BookOpenCheck,
  Gauge,
  Laptop,
  Trophy,
  CheckCircle2,
  Sparkles,
  Timer,
  TrendingUp,
} from "lucide-react";

const cardVariants = {
  hidden: { opacity: 0, y: 18 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, delay: i * 0.08 },
  }),
};

export function FeaturesBento() {
  return (
    <section id="fitur" className="py-24 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <span className="inline-flex items-center rounded-full border border-[#00D2FF]/25 bg-[#00D2FF]/10 px-3 py-1 text-xs font-medium text-[#7DE2FF]">
            Dirancang Khusus Pejuang ASN
          </span>
          <h2 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Fokus berlatih hingga melampaui{" "}
            <span className="font-serif text-[1.12em] font-normal italic text-[#00D2FF]">
              Passing Grade
            </span>
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#9A9AA6] sm:text-base">
            Dibangun agar ringan di HP maupun laptop, menyerupai alur ujian CAT BKN asli, dan
            membantumu melihat bagian materi mana yang paling perlu diasah.
          </p>
        </div>

        {/* Asymmetric 3-Column Bento Grid */}
        <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-3">
          {/* Card 1: Wide (2 cols) — Simulasi CAT BKN */}
          <motion.div
            custom={0}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.05 }}
            variants={cardVariants}
            className="glass-card group relative overflow-hidden rounded-2xl p-6 sm:p-7 md:col-span-2"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 -right-24 h-60 w-60 rounded-full bg-[#00D2FF]/10 blur-3xl transition-opacity duration-300 group-hover:opacity-100"
            />
            <div>
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.1] bg-white/[0.04] text-[#00D2FF]">
                <Laptop className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-lg font-semibold text-white">
                Simulasi CAT Realistis 110 Soal • 100 Menit
              </h3>
              <p className="mt-2 max-w-lg text-sm leading-relaxed text-[#9A9AA6]">
                Satu paket lengkap berstandar BKN (30 TWK, 35 TIU, 45 TKP) dengan timer sinkron
                server, tanda ragu-ragu, simpan otomatis di perangkat agar anti-lag, serta opsi
                mode gelap dan terang.
              </p>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-3 rounded-xl border border-white/[0.07] bg-[#0B0B0E] p-4 sm:grid-cols-3">
              <div className="rounded-lg border border-white/[0.06] bg-[#131318] p-3">
                <div className="flex items-center justify-between text-[11px] text-[#8E8E9E]">
                  <span>Timer Server</span>
                  <Timer className="h-3.5 w-3.5 text-[#00D2FF]" />
                </div>
                <div className="mt-2 font-mono text-xl font-bold text-white">01:40:00</div>
                <div className="mt-1 text-[11px] text-emerald-400">Auto-save aktif</div>
              </div>
              <div className="rounded-lg border border-white/[0.06] bg-[#131318] p-3 sm:col-span-2">
                <div className="flex items-center justify-between text-[11px] text-[#8E8E9E]">
                  <span>Komposisi 1 Paket SKD</span>
                  <span className="text-white">110 Soal</span>
                </div>
                <div className="mt-2.5 grid grid-cols-3 gap-2 text-center text-xs">
                  <div className="rounded-md border border-[#00D2FF]/25 bg-[#00D2FF]/10 py-1.5">
                    <div className="font-bold text-[#7DE2FF]">30</div>
                    <div className="text-[10px] text-[#9A9AA6]">TWK</div>
                  </div>
                  <div className="rounded-md border border-[#8B5CF6]/25 bg-[#8B5CF6]/10 py-1.5">
                    <div className="font-bold text-[#C4B5FD]">35</div>
                    <div className="text-[10px] text-[#9A9AA6]">TIU</div>
                  </div>
                  <div className="rounded-md border border-emerald-500/25 bg-emerald-500/10 py-1.5">
                    <div className="font-bold text-emerald-300">45</div>
                    <div className="text-[10px] text-[#9A9AA6]">TKP</div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Card 2: 1 col — Passing Grade Otomatis */}
          <motion.div
            custom={1}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.05 }}
            variants={cardVariants}
            className="glass-card group relative overflow-hidden rounded-2xl p-6 sm:p-7"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-20 -right-16 h-48 w-48 rounded-full bg-emerald-500/10 blur-3xl"
            />
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.1] bg-white/[0.04] text-emerald-400">
              <Gauge className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-lg font-semibold text-white">Cek Passing Grade Instan</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#9A9AA6]">
              Begitu klik selesai, skor TWK, TIU, TKP dan status kelulusan ambang batas BKN
              langsung ditampilkan secara instan.
            </p>

            <div className="mt-6 space-y-2.5 rounded-xl border border-white/[0.07] bg-[#0B0B0E] p-3.5 text-xs">
              {[
                { name: "TWK", pg: 65, val: 110, width: "74%" },
                { name: "TIU", pg: 80, val: 135, width: "78%" },
                { name: "TKP", pg: 166, val: 194, width: "86%" },
              ].map((item) => (
                <div key={item.name}>
                  <div className="mb-1 flex items-center justify-between">
                    <span className="text-[#9A9AA6]">
                      {item.name} <span className="text-[10px] text-[#666674]">min {item.pg}</span>
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold text-emerald-300">
                      <CheckCircle2 className="h-3 w-3" />
                      {item.val}
                    </span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.07]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#00D2FF] to-emerald-400"
                      style={{ width: item.width }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Card 3: 1 col — Pembahasan & Skala TKP 1-5 (tanpa hard-sell lock badge) */}
          <motion.div
            custom={2}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.05 }}
            variants={cardVariants}
            className="glass-card group relative overflow-hidden rounded-2xl p-6 sm:p-7"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-20 -left-16 h-48 w-48 rounded-full bg-[#8B5CF6]/15 blur-3xl"
            />
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.1] bg-white/[0.04] text-[#A78BFA]">
              <BookOpenCheck className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-lg font-semibold text-white">
              Evaluasi &amp; Pembahasan Terstruktur
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#9A9AA6]">
              Dilengkapi pola pikir tiap soal TWK, langkah cepat TIU hitungan/silogisme, hingga
              pemetaan bobot poin 1–5 seluruh opsi TKP.
            </p>

            <div className="mt-6 rounded-xl border border-white/[0.07] bg-[#0B0B0E] p-3.5">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-medium text-[#C4B5FD]">Pemetaan Poin TKP</span>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#00D2FF]/15 px-2 py-0.5 text-[10px] font-semibold text-[#7DE2FF]">
                  <Sparkles className="h-2.5 w-2.5" />
                  Skala 1–5
                </span>
              </div>
              <div className="mt-3 grid grid-cols-5 gap-1.5 text-center text-[11px]">
                {[
                  { k: "A", p: 3 },
                  { k: "B", p: 2 },
                  { k: "C", p: 5, best: true },
                  { k: "D", p: 4 },
                  { k: "E", p: 1 },
                ].map((opt) => (
                  <div
                    key={opt.k}
                    className={`rounded-lg border py-1.5 ${
                      opt.best
                        ? "border-[#00D2FF]/50 bg-[#00D2FF]/15 text-[#7DE2FF]"
                        : "border-white/[0.07] bg-white/[0.02] text-[#8E8E9E]"
                    }`}
                  >
                    <div className="font-bold">{opt.k}</div>
                    <div className="text-[10px]">{opt.p} pt</div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Card 4: Wide (2 cols) — Analisis Topik & Ranking Nasional */}
          <motion.div
            custom={3}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.05 }}
            variants={cardVariants}
            className="glass-card group relative overflow-hidden rounded-2xl p-6 sm:p-7 md:col-span-2"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 right-10 h-56 w-72 rounded-full bg-[#8B5CF6]/12 blur-3xl"
            />
            <div className="flex flex-col justify-between gap-6 sm:flex-row">
              <div className="max-w-sm">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.1] bg-white/[0.04] text-amber-300">
                  <Trophy className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-white">
                  Analisis Kelemahan Topik &amp; Ranking Nasional
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#9A9AA6]">
                  Pantau progresmu dari waktu ke waktu, temukan sub-materi terlemah (Silogisme,
                  Figural, Pilar Negara), dan bandingkan peringkatmu dengan peserta lain.
                </p>
                <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-[#00D2FF]">
                  <TrendingUp className="h-3.5 w-3.5" />
                  Urutan prioritas skor resmi: TKP → TIU → TWK
                </div>
              </div>

              <div className="w-full max-w-xs shrink-0 rounded-xl border border-white/[0.08] bg-[#0B0B0E] p-3.5">
                <div className="mb-2.5 flex items-center justify-between text-[11px] font-medium text-[#8C8C9A]">
                  <span>Peringkat Paket SKD #01</span>
                  <span>Skor Total</span>
                </div>
                <div className="space-y-2 text-xs">
                  {[
                    { rank: "#1", name: "Nadia Pratama", score: 468, badge: "text-amber-300" },
                    { rank: "#2", name: "Rizky Mahendra", score: 459, badge: "text-[#D4D4DE]" },
                    { rank: "#3", name: "Aulia Rahma", score: 451, badge: "text-orange-300" },
                    { rank: "#12", name: "Kamu (Simulasi)", score: 447, highlight: true },
                  ].map((row) => (
                    <div
                      key={row.rank}
                      className={`flex items-center justify-between rounded-lg px-2.5 py-2 ${
                        row.highlight
                          ? "border border-[#00D2FF]/35 bg-[#00D2FF]/10 text-white"
                          : "bg-white/[0.025] text-[#C8C8D4]"
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <span className={`font-mono font-bold ${row.badge ?? "text-[#00D2FF]"}`}>
                          {row.rank}
                        </span>
                        <span className="truncate font-medium">{row.name}</span>
                      </div>
                      <span className="font-mono font-semibold text-white">{row.score}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
