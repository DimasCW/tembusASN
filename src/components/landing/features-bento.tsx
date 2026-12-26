"use client";

import { motion } from "framer-motion";
import {
  BookOpenCheck,
  CheckCircle2,
  Eye,
  Keyboard,
  Laptop,
  PlayCircle,
  Sparkles,
  Timer,
  TrendingUp,
  Trophy,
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
    <section id="fitur" className="border-t border-white/[0.06] py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <span className="inline-flex items-center rounded-full border border-[#00D2FF]/25 bg-[#00D2FF]/10 px-3 py-1 text-xs font-medium text-[#7DE2FF]">
            Dibangun untuk Ketajaman Logika
          </span>
          <h2 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Satu ruang latihan yang melatih mental hingga{" "}
            <span className="font-serif text-[1.12em] font-normal italic text-[#00D2FF]">
              melampaui Passing Grade
            </span>
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#9A9AA6] sm:text-base">
            Bukan sekadar kumpulan teks soal lama — setiap detail dirancang supaya ringan di HP
            maupun laptop, tajam secara materi, dan super nyaman dipelajari ulang.
          </p>
        </div>

        {/* Asymmetric 3-Column Bento Grid */}
        <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-3">
          {/* Card 1: Wide (2 cols) — 10 Paket Super HOTS & Figural Visual Opsi Gambar A-E */}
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
              className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-[#00D2FF]/12 blur-3xl transition-opacity duration-300 group-hover:opacity-100"
            />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.1] bg-white/[0.04] text-[#00D2FF]">
                <Eye className="h-5 w-5" />
              </div>
              <span className="rounded-full border border-[#00D2FF]/30 bg-[#00D2FF]/10 px-2.5 py-1 text-[11px] font-semibold text-[#7DE2FF]">
                378 Soal Figural Bergambar A–E
              </span>
            </div>

            <h3 className="mt-4 text-lg font-semibold text-white">
              Bank Soal Super HOTS + Figural Visual Modern (Bukan Gambar Kaku)
            </h3>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#9A9AA6]">
              Terdiri dari 63 paket penuh lintas edisi 2026 &amp; 2027 —{" "}
              <strong className="text-[#E2E2EE]">30 paket gratis dikerjakan + 33 paket Eksklusif VIP Ultra HOTS KepmenPANRB 674/2026</strong>{" "}
              (6.930 soal) termasuk{" "}
              <strong className="text-[#E2E2EE]">378 soal TIU Figural beropsi gambar A–E</strong>{" "}
              dengan motif organik luwes — Penalaran Matriks 3×3, rotasi bertingkat, analitis gambar,
              hingga serial kompleks lengkap dengan fitur zoom.
            </p>

            <div className="mt-6 grid grid-cols-1 gap-3 rounded-xl border border-white/[0.07] bg-[#0B0D14] p-4 sm:grid-cols-3">
              <div className="rounded-lg border border-white/[0.06] bg-[#121622] p-3">
                <div className="text-[11px] font-semibold text-[#7DE2FF]">TWK Penalaran</div>
                <div className="mt-1 font-mono text-lg font-bold text-white">1.890 Soal</div>
                <p className="mt-1 text-[11px] leading-snug text-[#8E9EB5]">
                  Studi kasus UUD 1945, Putusan MK, integritas &amp; EYD V.
                </p>
              </div>
              <div className="rounded-lg border border-purple-500/25 bg-purple-500/[0.06] p-3">
                <div className="text-[11px] font-semibold text-[#C4B5FD]">TIU &amp; Figural</div>
                <div className="mt-1 font-mono text-lg font-bold text-white">2.205 Soal</div>
                <p className="mt-1 text-[11px] leading-snug text-[#B4A7D6]">
                  Induktif, Silogisme 3–5 premis, 3-Data P-Q-R, analitis &amp; 378 Figural visual.
                </p>
              </div>
              <div className="rounded-lg border border-emerald-500/25 bg-emerald-500/[0.06] p-3">
                <div className="text-[11px] font-semibold text-emerald-300">TKP Skala 1–5</div>
                <div className="mt-1 font-mono text-lg font-bold text-white">2.835 Soal</div>
                <p className="mt-1 text-[11px] leading-snug text-[#A7D3C2]">
                  Dilema layanan, jejaring kerja, TIK (SPBE/AI/UU PDP) &amp; anti-radikalisme.
                </p>
              </div>
            </div>
          </motion.div>

          {/* Card 2: 1 col — Pembahasan Ramah Pemula + Diagram + Video */}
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
              className="pointer-events-none absolute -top-20 -left-16 h-48 w-48 rounded-full bg-[#8B5CF6]/15 blur-3xl"
            />
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.1] bg-white/[0.04] text-[#A78BFA]">
              <BookOpenCheck className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-lg font-semibold text-white">
              Pembahasan Ramah Pemula dari Nol
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#9A9AA6]">
              Soalnya tingkat dewa, tapi pembahasannya dirancang agar orang yang baru belajar dari
              nol pun langsung paham alurnya.
            </p>

            <div className="mt-5 space-y-2 rounded-xl border border-white/[0.07] bg-[#0B0D14] p-3.5 text-xs">
              {[
                { label: "Konsep Dasar & Cara Jawab Cepat", tone: "text-[#7DE2FF]" },
                { label: "547+ Diagram Visual Langkah", tone: "text-emerald-300" },
                { label: "Bedah Jebakan & Poin 5 vs 4", tone: "text-amber-300" },
                { label: "Video YouTube + Catatan H-3", tone: "text-rose-300", icon: PlayCircle },
              ].map((row) => (
                <div
                  key={row.label}
                  className="flex items-center gap-2 rounded-lg border border-white/[0.05] bg-white/[0.02] px-2.5 py-2"
                >
                  <CheckCircle2 className={`h-3.5 w-3.5 shrink-0 ${row.tone}`} />
                  <span className="font-medium text-[#DCE0EC]">{row.label}</span>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Card 3: 1 col — Simulasi CAT BKN Autentik */}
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
              className="pointer-events-none absolute -bottom-20 -right-16 h-48 w-48 rounded-full bg-emerald-500/10 blur-3xl"
            />
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.1] bg-white/[0.04] text-emerald-400">
              <Laptop className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-lg font-semibold text-white">
              Nuansa CAT BKN • Anti-Lag
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#9A9AA6]">
              Timer sinkron server 100 menit, kertas coretan digital (Scratchpad), coret opsi,
              auto-save anti-hilang, shortcut keyboard, serta Mode Gelap ↔ Terang di seluruh web.
            </p>

            <div className="mt-5 space-y-2.5 rounded-xl border border-white/[0.07] bg-[#0B0D14] p-3.5 text-xs">
              <div className="flex items-center justify-between rounded-lg border border-white/[0.06] bg-[#121622] px-3 py-2.5">
                <span className="inline-flex items-center gap-1.5 text-[#9A9AA8]">
                  <Timer className="h-3.5 w-3.5 text-[#00D2FF]" />
                  Timer Server
                </span>
                <span className="font-mono font-bold text-white">01:40:00</span>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-white/[0.06] bg-[#121622] px-3 py-2.5">
                <span className="inline-flex items-center gap-1.5 text-[#9A9AA8]">
                  <Keyboard className="h-3.5 w-3.5 text-[#C4B5FD]" />
                  Pintasan Cepat
                </span>
                <span className="font-mono text-[11px] font-semibold text-[#C4B5FD]">
                  A–E · ←/→ · R
                </span>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-emerald-500/20 bg-emerald-500/[0.06] px-3 py-2">
                <span className="inline-flex items-center gap-1.5 text-emerald-300">
                  <Sparkles className="h-3.5 w-3.5" />
                  Tampilan Ujian
                </span>
                <span className="font-semibold text-white">Dark &amp; Light BKN</span>
              </div>
            </div>
          </motion.div>

          {/* Card 4: Wide (2 cols) — Evaluasi Passing Grade & Ranking Nasional */}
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
                  Cek Passing Grade Instan &amp; Ranking Nasional Tie-Breaker BKN
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#9A9AA6]">
                  Begitu klik selesai, langsung tahu status PG TWK (65), TIU (80), TKP (166),
                  simulasi Zona Aman 3× Formasi (420+), Radar Waktu per soal, Resep Belajar 1-Klik,
                  Kartu Skor 9:16 siap share, &amp; posisimu di papan peringkat nasional.
                </p>
                <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-[#00D2FF]">
                  <TrendingUp className="h-3.5 w-3.5" />
                  Urutan prioritas skor sama: TKP → TIU → TWK
                </div>
              </div>

              <div className="w-full max-w-xs shrink-0 rounded-xl border border-white/[0.08] bg-[#0B0D14] p-3.5">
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
