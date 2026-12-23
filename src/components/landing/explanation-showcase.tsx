"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  ImageIcon,
  Lightbulb,
  ListChecks,
  Play,
  PlayCircle,
  Sparkles,
  Zap,
} from "lucide-react";

const showcaseSamples = [
  {
    id: "figural",
    label: "TIU Figural + Diagram",
    badge: "Kunci: D (+5 Poin)",
    topic: "Figural • Matriks 9 Kotak Superposisi XOR",
    concept:
      "Untuk pemula: hukum XOR artinya 'yang sama saling menghapus, yang muncul sekali tetap bertahan'. Bayangkan kamu menumpuk Kolom 1 di atas Kolom 2 — kelopak yang bertumpuk langsung hilang, sisanya jadi jawaban!",
    steps: [
      "Tumpukkan 3 kelopak Kolom 1 dengan 3 kelopak Kolom 2 pada Baris 3.",
      "Kelopak yang posisinya SAMA di kedua kotak (tanda ✕ merah di diagram) saling meniadakan.",
      "Kelopak yang hanya muncul di salah satu kotak (warna hijau) bertahan membentuk Gambar D.",
    ],
    traps: [
      "Opsi A menjebak karena menggabungkan semua kelopak tanpa menghapus yang bertumpuk (jebakan OR).",
      "Opsi B keliru karena justru hanya menyisakan kelopak yang sama (irisan/AND).",
    ],
    tip: "Trik Cepat: Cukup cek 1 kelopak yang sama di Baris 1—kalau di Kolom 3 hilang, 100% itu pola XOR!",
    videoTitle: "TIU CPNS — Trik Cepat Figural Matriks 9 Kotak",
    videoChannel: "Privat Al Faiz",
    diagramKind: "xor" as const,
  },
  {
    id: "silogisme",
    label: "TIU Silogisme",
    badge: "Kunci: A (+5 Poin)",
    topic: "Silogisme 3 Premis • Kontraposisi & De Morgan",
    concept:
      "Untuk pemula: kita dilarang menebak di luar teks soal! Simbol (→) artinya 'maka', (∧) artinya 'DAN', (∨) artinya 'ATAU', dan (¬) artinya 'TIDAK'. Aturan sakti: jika A → B, maka TIDAK B → TIDAK A.",
    steps: [
      "Premis 2 dibalik (kontraposisi): Layak insentif → Pengawasan aktif DAN Kepuasan tidak rendah.",
      "Karena Instansi Alpha layak insentif, kedua syarat di kanan otomatis PASTI benar.",
      "Premis 1 butuh layanan digital aktif untuk WBK. Karena Alpha belum digital, maka Alpha PASTI belum WBK.",
    ],
    traps: [
      "Opsi B adalah jebakan paling banyak memakan korban: lawan kata 'rendah' adalah 'tidak rendah' (bisa sedang), bukan otomatis 'tinggi'!",
      "Opsi C mengabaikan kata 'DAN' pada syarat WBK — gagal satu syarat berarti gugur.",
    ],
    tip: "Trik Cepat: Begitu lihat kata 'tidak rendah' vs 'tinggi' di opsi A dan B, langsung curigai salah satunya adalah jebakan negasi!",
    videoTitle: "SOAL SILOGISME CPNS HOTS — Trik Cepat Sesuai Real Test",
    videoChannel: "VIRACUN",
    diagramKind: "logic" as const,
  },
  {
    id: "tkp",
    label: "TKP Poin 5 vs 4",
    badge: "Skala: B:5 · A:4 · C:3 · D:2 · E:1",
    topic: "Pelayanan Publik • Dilema Jalur Prioritas",
    concept:
      "Untuk pemula: di TKP, Poin 4 dan Poin 5 sama-sama terlihat baik! Bedanya, Poin 5 selalu menyatukan EMPATI cepat sekaligus KEPATUHAN SOP & komunikasi transparan agar tidak menimbulkan masalah baru.",
    steps: [
      "Opsi B (Poin 5) mengumumkan aturan jalur prioritas secara terbuka, memverifikasi darurat singkat, dan melayani di jalur khusus tanpa menggeser antrean warga lain.",
    ],
    traps: [
      "Opsi A (Poin 4 — jebakan terdekat!) terlihat empatik dan cepat, tapi memotong antrean reguler tanpa transparansi aturan resmi berisiko memicu keributan warga.",
      "Opsi C (Poin 3) melempar tanggung jawab negara ke persetujuan warga; Opsi D (Poin 2) kaku mengabaikan SOP prioritas.",
    ],
    tip: "Trik Cepat TKP: Jika ragu antara dua opsi baik, pilih yang paling rapi secara prosedur DAN paling menjaga keadilan semua pihak!",
    videoTitle: "Serial TKP CPNS — Pelayanan Publik (Cara Raih Poin 5)",
    videoChannel: "Fandi AP",
    diagramKind: "tkp" as const,
  },
];

export function ExplanationShowcase() {
  const [activeIdx, setActiveIdx] = useState(0);
  const sample = showcaseSamples[activeIdx];

  return (
    <section id="pembahasan" className="relative border-t border-white/[0.06] py-20 sm:py-28">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-10 -z-10 flex justify-center"
      >
        <div className="h-[360px] w-[760px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(0,210,255,0.12)_0%,rgba(139,92,246,0.1)_45%,transparent_72%)] blur-3xl" />
      </div>

      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
            <Sparkles className="h-3 w-3" />
            Standar Pembahasan TembusASN
          </span>
          <h2 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Soalnya tingkat dewa — pembahasannya{" "}
            <span className="font-serif text-[1.12em] font-normal italic text-[#00D2FF]">
              ramah pemula
            </span>
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#9A9AA6] sm:text-base">
            Tidak masalah kalau kamu baru belajar dari nol. Lihat bagaimana setiap soal dibedah
            secara terstruktur agar mudah dipahami sekali baca:
          </p>

          {/* Interactive Sample Switcher */}
          <div className="mt-7 inline-flex flex-wrap justify-center gap-1 rounded-xl border border-white/[0.09] bg-[#121216] p-1 text-xs">
            {showcaseSamples.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveIdx(idx)}
                className={`rounded-lg px-3.5 py-2 font-semibold transition-all ${
                  activeIdx === idx
                    ? "bg-[#00D2FF]/15 text-[#7DE2FF] shadow-[inset_0_0_0_1px_rgba(0,210,255,0.3)]"
                    : "text-[#8E8E9E] hover:text-white"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Authentic Live-Style Pembahasan Preview Card */}
        <motion.div
          key={sample.id}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="mt-8 overflow-hidden rounded-2xl border border-[#00D2FF]/25 bg-gradient-to-b from-[#0E1420] to-[#0A0D14] shadow-[0_24px_70px_-24px_rgba(0,0,0,0.85)]"
        >
          {/* Header */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] bg-[#00D2FF]/[0.05] px-5 py-3.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#00D2FF]/15 text-[#7DE2FF]">
                <Sparkles className="h-3.5 w-3.5" />
              </span>
              <span className="text-xs font-bold text-[#BAE6FD]">
                Contoh Tampilan Pembahasan • {sample.topic}
              </span>
            </div>
            <span className="rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[11px] font-bold text-emerald-300">
              {sample.badge}
            </span>
          </div>

          <div className="space-y-4 p-5 sm:p-6">
            {/* 1. Konsep dari Nol */}
            <div className="rounded-xl border border-[#00D2FF]/20 bg-[#00D2FF]/[0.05] p-4">
              <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[#7DE2FF]">
                <Lightbulb className="h-3.5 w-3.5" />
                1. Pahami dari Nol (Konsep Dasar)
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[#DCE7F5] sm:text-sm">
                {sample.concept}
              </p>
            </div>

            {/* 2. Mini Visual Diagram Preview */}
            <div className="rounded-xl border border-emerald-500/20 bg-[#080C14] p-4">
              <div className="mb-2.5 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                <ImageIcon className="h-3.5 w-3.5" />
                2. Ilustrasi Visual Pembahasan
              </div>

              {sample.diagramKind === "xor" && (
                <div className="grid grid-cols-1 items-center gap-3 text-center sm:grid-cols-7">
                  <div className="rounded-lg border border-white/[0.07] bg-[#0F172A] p-3 sm:col-span-2">
                    <div className="text-[10px] font-semibold text-[#94A3B8]">KOLOM 1</div>
                    <div className="mt-1 font-mono text-xs font-bold text-[#38BDF8]">
                      Kelopak: 1, 2, 4
                    </div>
                  </div>
                  <div className="font-mono text-lg font-bold text-[#00D2FF]">⊕</div>
                  <div className="rounded-lg border border-white/[0.07] bg-[#0F172A] p-3 sm:col-span-2">
                    <div className="text-[10px] font-semibold text-[#94A3B8]">KOLOM 2</div>
                    <div className="mt-1 font-mono text-xs font-bold text-[#C084FC]">
                      Kelopak: 2, 3, 4
                    </div>
                  </div>
                  <div className="font-mono text-lg font-bold text-emerald-400">=</div>
                  <div className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 p-3">
                    <div className="text-[10px] font-bold text-emerald-300">HASIL (D)</div>
                    <div className="mt-1 font-mono text-xs font-bold text-white">1 &amp; 3</div>
                    <div className="text-[9.5px] text-rose-300">✕ 2 &amp; 4 hapus</div>
                  </div>
                </div>
              )}

              {sample.diagramKind === "logic" && (
                <div className="grid grid-cols-1 items-center gap-3 text-center sm:grid-cols-5">
                  <div className="rounded-lg border border-[#38BDF8]/30 bg-[#0F172A] p-3 sm:col-span-2">
                    <div className="text-[10px] font-bold text-[#7DD3FC]">PREMIS ASLI</div>
                    <div className="mt-1 text-xs font-bold text-white">
                      Jika WBK → Digital ∧ Pengawasan
                    </div>
                  </div>
                  <div className="font-mono text-xl font-bold text-emerald-400">≡</div>
                  <div className="rounded-lg border border-emerald-500/35 bg-emerald-500/10 p-3 sm:col-span-2">
                    <div className="text-[10px] font-bold text-emerald-300">
                      KONTRAPOSISI (PASTI SETARA!)
                    </div>
                    <div className="mt-1 text-xs font-bold text-white">
                      Belum Digital → PASTI Belum WBK
                    </div>
                  </div>
                </div>
              )}

              {sample.diagramKind === "tkp" && (
                <div className="grid grid-cols-5 gap-2 text-center">
                  {[
                    { k: "B", pt: 5, note: "SOP + Empati", tone: "border-emerald-500/50 bg-emerald-500/15 text-emerald-200" },
                    { k: "A", pt: 4, note: "Jebakan 4", tone: "border-sky-500/35 bg-sky-500/10 text-sky-200" },
                    { k: "C", pt: 3, note: "Ragu-ragu", tone: "border-white/10 bg-white/[0.03] text-[#A4A4B4]" },
                    { k: "D", pt: 2, note: "Kaku", tone: "border-white/10 bg-white/[0.02] text-[#8A8A9A]" },
                    { k: "E", pt: 1, note: "Pasif", tone: "border-white/10 bg-white/[0.02] text-[#707080]" },
                  ].map((item) => (
                    <div key={item.k} className={`rounded-lg border p-2 ${item.tone}`}>
                      <div className="font-mono text-xs font-bold">
                        {item.k} ({item.pt} pt)
                      </div>
                      <div className="mt-0.5 text-[10px] opacity-85">{item.note}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* 3 & 4. Steps + Traps Side-by-Side on Desktop */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-white/[0.08] bg-white/[0.02] p-4">
                <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                  <ListChecks className="h-3.5 w-3.5" />
                  3. Langkah Penyelesaian Bertahap
                </div>
                <ol className="mt-2.5 space-y-2">
                  {sample.steps.map((st, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2.5 text-xs leading-relaxed text-[#E4E7F2]"
                    >
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-emerald-500/35 bg-emerald-500/15 font-mono text-[10px] font-bold text-emerald-300">
                        {i + 1}
                      </span>
                      <span>{st}</span>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="rounded-xl border border-amber-500/20 bg-amber-500/[0.04] p-4">
                <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-amber-300">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  4. Kenapa Opsi Lain Menjebak?
                </div>
                <ul className="mt-2.5 space-y-2">
                  {sample.traps.map((tr, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2 text-xs leading-relaxed text-[#E5DFD2]"
                    >
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400" />
                      <span>{tr}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* 5. Tip + YouTube Reference Bar */}
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <div className="flex items-start gap-2.5 rounded-xl border border-purple-500/25 bg-purple-500/[0.07] p-3.5 text-xs leading-relaxed text-[#E7DDFC]">
                <Zap className="mt-0.5 h-4 w-4 shrink-0 text-purple-300" />
                <span>{sample.tip}</span>
              </div>

              <div className="flex items-center gap-3 rounded-xl border border-white/[0.09] bg-[#111520] p-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-rose-600/90 text-white">
                  <Play className="ml-0.5 h-4 w-4 fill-current" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-rose-300">
                    <PlayCircle className="h-3 w-3" />
                    Video Referensi YouTube
                  </div>
                  <p className="truncate text-xs font-semibold text-white">{sample.videoTitle}</p>
                  <p className="text-[11px] text-[#8E9EB5]">Channel: {sample.videoChannel}</p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
