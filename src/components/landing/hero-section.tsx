"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Flag,
  PlayCircle,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

const sampleTabs = [
  {
    id: "TIU",
    number: 42,
    topic: "Silogisme & Penalaran Logis",
    question:
      "Semua peserta yang lulus Passing Grade SKD berhak mengikuti tahap SKB. Sebagian pendaftar formasi Analis Kebijakan tidak lulus Passing Grade TIU. Kesimpulan yang paling tepat adalah...",
    options: [
      { key: "A", text: "Semua pendaftar Analis Kebijakan tidak mengikuti tahap SKB." },
      { key: "B", text: "Sebagian pendaftar formasi Analis Kebijakan tidak berhak mengikuti SKB." },
      { key: "C", text: "Semua peserta SKB berasal dari formasi Analis Kebijakan." },
      { key: "D", text: "Sebagian pendaftar yang lulus TIU tidak lulus TKP." },
      { key: "E", text: "Tidak ada pendaftar Analis Kebijakan yang lulus SKD." },
    ],
    defaultSelected: "B",
  },
  {
    id: "TWK",
    number: 14,
    topic: "Pilar Negara • UUD 1945",
    question:
      "Perubahan sistem ketatanegaraan Indonesia pasca amandemen UUD 1945 menegaskan kedudukan MPR tidak lagi sebagai lembaga tertinggi negara. Konsekuensi langsung dari prinsip checks and balances tersebut adalah...",
    options: [
      { key: "A", text: "Presiden dipilih langsung oleh rakyat dan tidak bertanggung jawab kepada MPR." },
      { key: "B", text: "Mahkamah Agung berwenang memberhentikan Presiden secara sepihak." },
      { key: "C", text: "DPR dapat membubarkan kabinet kapan saja melalui mosi tidak percaya." },
      { key: "D", text: "DPD memiliki wewenang penuh mengesahkan APBN tanpa persetujuan DPR." },
      { key: "E", text: "GBHN tetap ditetapkan MPR sebagai pedoman wajib Presiden." },
    ],
    defaultSelected: "A",
  },
  {
    id: "TKP",
    number: 88,
    topic: "Pelayanan Publik • Skala 1–5",
    question:
      "Saat antrean loket pelayanan sedang padat, seorang warga lanjut usia tampak kebingungan mengisi formulir digital yang diwajibkan instansi Anda. Sikap yang paling tepat Anda lakukan adalah...",
    options: [
      { key: "A", text: "Meminta warga tersebut membaca panduan yang sudah ditempel di dinding." },
      { key: "B", text: "Menyuruh warga tersebut pulang dan meminta bantuan keluarganya." },
      { key: "C", text: "Membantu mengarahkan pengisian formulir dengan ramah tanpa mengganggu ketertiban antrean." },
      { key: "D", text: "Menunggu seluruh antrean selesai baru membantu warga tersebut di akhir jam kerja." },
      { key: "E", text: "Menerima berkas tanpa formulir agar cepat selesai walau melanggar SOP." },
    ],
    defaultSelected: "C",
  },
] as const;

const mockGridStatuses: Array<"answered" | "flagged" | "active" | "empty"> = [
  "answered", "answered", "answered", "answered", "answered", "answered", "flagged", "answered", "answered", "answered",
  "answered", "answered", "answered", "answered", "answered", "flagged", "answered", "answered", "answered", "answered",
  "answered", "answered", "answered", "active", "empty", "empty", "empty", "empty", "empty", "empty",
];

export function HeroSection() {
  const [activeTabIdx, setActiveTabIdx] = useState(0);
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>({
    TIU: "B",
    TWK: "A",
    TKP: "C",
  });

  const current = sampleTabs[activeTabIdx];
  const selectedKey = selectedOptions[current.id] ?? current.defaultSelected;

  return (
    <section className="relative overflow-hidden pt-16 pb-20 sm:pt-24 sm:pb-28">
      {/* Ambient Radial Glow (#00D2FF + Soft Purple #8B5CF6) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-40 -z-10 flex justify-center overflow-hidden"
      >
        <div className="h-[520px] w-[880px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(0,210,255,0.22)_0%,rgba(139,92,246,0.16)_42%,rgba(10,10,12,0)_74%)] blur-3xl" />
      </div>
      <div
        aria-hidden="true"
        className="bg-grid-subtle pointer-events-none absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_70%_55%_at_50%_20%,#000_40%,transparent_100%)]"
      />

      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Centered Value-First Copy (Zero Hard-Selling) */}
        <div className="mx-auto max-w-3xl text-center">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/[0.1] bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-[#D0D0DC] backdrop-blur-md"
          >
            <span className="flex h-2 w-2 rounded-full bg-[#00D2FF] shadow-[0_0_10px_#00D2FF]" />
            <span>Simulasi CAT SKD CPNS Gratis • 110 Soal TWK, TIU, TKP Standar BKN</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.06 }}
            className="text-4xl font-bold tracking-tight text-white sm:text-6xl sm:leading-[1.08]"
          >
            Latihan CAT CPNS yang terasa{" "}
            <span className="bg-gradient-to-r from-[#00D2FF] via-[#7DE2FF] to-[#A78BFA] bg-clip-text font-serif text-[1.12em] font-normal italic text-transparent">
              nyata
            </span>{" "}
            &amp;{" "}
            <span className="bg-gradient-to-r from-[#A78BFA] via-[#D8B4FE] to-[#00D2FF] bg-clip-text font-serif text-[1.12em] font-normal italic text-transparent">
              terukur
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.12 }}
            className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-[#9A9AA6] sm:text-lg"
          >
            Ukur kesiapan SKD-mu lewat simulasi penuh 100 menit berstandar BKN dengan timer
            real-time, hitung otomatis Passing Grade TWK, TIU, dan TKP, serta riwayat skor
            tersimpan rapi di akunmu.
          </motion.p>

          {/* Dual CTA — Masuk gratis dulu, tanpa menonjolkan harga */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.18 }}
            className="mt-9 flex flex-col items-center justify-center gap-3.5 sm:flex-row"
          >
            <Link
              href="/login?mode=register"
              className="btn-glow inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#00D2FF] to-[#3B82F6] px-6 py-3.5 text-sm font-semibold text-[#06090F] transition-all hover:brightness-110 sm:w-auto"
            >
              Mulai Simulasi Gratis
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="#simulasi"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/[0.12] bg-white/[0.03] px-6 py-3.5 text-sm font-medium text-[#E4E4EC] backdrop-blur-md transition-colors hover:border-white/[0.22] hover:bg-white/[0.06] sm:w-auto"
            >
              <PlayCircle className="h-4 w-4 text-[#00D2FF]" />
              Coba Preview Tampilan CAT
            </Link>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.28 }}
            className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-[#7E7E8C]"
          >
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
              Gratis buat akun dalam 10 detik
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-[#00D2FF]" />
              Komposisi resmi 30 TWK • 35 TIU • 45 TKP
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-[#A78BFA]" />
              Nyaman dikerjakan di HP &amp; Laptop
            </span>
          </motion.div>
        </div>

        {/* Floating Interactive CAT UI Mockup Preview */}
        <motion.div
          id="simulasi"
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.22 }}
          className="relative mx-auto mt-14 max-w-5xl"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-x-6 -inset-y-4 -z-10 rounded-3xl bg-gradient-to-b from-[#00D2FF]/20 via-[#8B5CF6]/12 to-transparent opacity-80 blur-2xl"
          />

          <div className="overflow-hidden rounded-2xl border border-white/[0.11] bg-[#121215]/95 shadow-[0_30px_90px_-20px_rgba(0,0,0,0.85)] backdrop-blur-xl">
            {/* Mockup Top Window Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] bg-[#0E0E11] px-4 py-3 sm:px-6">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                  <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                  <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                </div>
                <span className="text-xs font-medium text-[#8C8C9A]">
                  Simulasi CAT SKD — Paket Tryout Nasional #01
                </span>
              </div>

              <div className="flex items-center gap-2">
                <div className="flex items-center rounded-lg border border-white/[0.08] bg-white/[0.03] p-0.5 text-xs">
                  {sampleTabs.map((tab, idx) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTabIdx(idx)}
                      className={`rounded-md px-2.5 py-1 font-semibold transition-all ${
                        activeTabIdx === idx
                          ? "bg-[#00D2FF]/15 text-[#00D2FF] shadow-[inset_0_0_0_1px_rgba(0,210,255,0.3)]"
                          : "text-[#8C8C9A] hover:text-white"
                      }`}
                    >
                      {tab.id}
                    </button>
                  ))}
                </div>

                <div className="inline-flex items-center gap-1.5 rounded-lg border border-[#00D2FF]/25 bg-[#00D2FF]/10 px-2.5 py-1 font-mono text-xs font-semibold text-[#7DE2FF]">
                  <Clock className="h-3.5 w-3.5" />
                  01:38:42
                </div>
              </div>
            </div>

            {/* Mockup Body */}
            <div className="grid grid-cols-1 divide-y divide-white/[0.08] lg:grid-cols-12 lg:divide-x lg:divide-y-0">
              {/* Left: Question Area */}
              <div className="p-5 sm:p-7 lg:col-span-8">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="rounded-md border border-[#00D2FF]/30 bg-[#00D2FF]/10 px-2.5 py-0.5 text-xs font-semibold text-[#00D2FF]">
                      Soal No. {current.number}
                    </span>
                    <span className="rounded-md border border-white/[0.08] bg-white/[0.03] px-2.5 py-0.5 text-xs text-[#9A9AA6]">
                      {current.topic}
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs text-amber-300/80">
                    <Flag className="h-3 w-3" />
                    Tandai Ragu-ragu
                  </span>
                </div>

                <p className="text-sm leading-relaxed text-[#E9E9F0] sm:text-[15px]">
                  {current.question}
                </p>

                <div className="mt-5 space-y-2.5">
                  {current.options.map((opt) => {
                    const isSelected = selectedKey === opt.key;
                    return (
                      <button
                        key={opt.key}
                        type="button"
                        onClick={() =>
                          setSelectedOptions((prev) => ({
                            ...prev,
                            [current.id]: opt.key,
                          }))
                        }
                        className={`flex w-full items-start gap-3 rounded-xl border px-3.5 py-2.5 text-left text-xs transition-all sm:text-sm ${
                          isSelected
                            ? "border-[#00D2FF]/50 bg-[#00D2FF]/[0.09] text-white shadow-[0_0_24px_-10px_rgba(0,210,255,0.6)]"
                            : "border-white/[0.07] bg-white/[0.02] text-[#B0B0BC] hover:border-white/[0.15] hover:bg-white/[0.04]"
                        }`}
                      >
                        <span
                          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-xs font-bold ${
                            isSelected
                              ? "bg-[#00D2FF] text-[#06090F]"
                              : "border border-white/15 bg-white/[0.04] text-[#9A9AA6]"
                          }`}
                        >
                          {opt.key}
                        </span>
                        <span className="leading-snug">{opt.text}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Right: Navigation Grid & Live Score Preview */}
              <div className="flex flex-col justify-between bg-[#0F0F13] p-5 sm:p-6 lg:col-span-4">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#8C8C9A]">
                      Navigasi Soal (1–110)
                    </span>
                    <span className="text-xs font-medium text-emerald-400">84/110 Terjawab</span>
                  </div>

                  <div className="mt-3 grid grid-cols-6 gap-1.5">
                    {mockGridStatuses.map((status, idx) => {
                      const num = idx + 19;
                      const style =
                        status === "active"
                          ? "border-[#00D2FF] bg-[#00D2FF]/20 text-[#00D2FF] ring-1 ring-[#00D2FF]/50"
                          : status === "answered"
                            ? "border-emerald-500/30 bg-emerald-500/15 text-emerald-300"
                            : status === "flagged"
                              ? "border-amber-500/35 bg-amber-500/15 text-amber-300"
                              : "border-white/[0.08] bg-white/[0.02] text-[#6F6F7D]";
                      return (
                        <div
                          key={num}
                          className={`flex h-7 items-center justify-center rounded-md border text-[11px] font-semibold ${style}`}
                        >
                          {num}
                        </div>
                      );
                    })}
                  </div>

                  {/* Passing Grade Summary Card */}
                  <div className="mt-5 rounded-xl border border-white/[0.08] bg-[#141418] p-3.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-[#A8A8B6]">Evaluasi Passing Grade</span>
                      <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                        LULUS PG
                      </span>
                    </div>
                    <div className="mt-3 space-y-2 text-[11px]">
                      {[
                        { label: "TWK", score: 115, pg: 65, pct: "77%", bar: "from-[#00D2FF] to-sky-400" },
                        { label: "TIU", score: 140, pg: 80, pct: "80%", bar: "from-[#8B5CF6] to-fuchsia-400" },
                        { label: "TKP", score: 192, pg: 166, pct: "85%", bar: "from-emerald-400 to-teal-300" },
                      ].map((row) => (
                        <div key={row.label}>
                          <div className="mb-1 flex justify-between text-[#B4B4C2]">
                            <span>{row.label} (PG {row.pg})</span>
                            <span className="font-semibold text-white">{row.score}</span>
                          </div>
                          <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
                            <div
                              className={`h-full rounded-full bg-gradient-to-r ${row.bar}`}
                              style={{ width: row.pct }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between rounded-lg border border-white/[0.07] bg-white/[0.02] px-3 py-2 text-[11px] text-[#8E8E9E]">
                  <span className="inline-flex items-center gap-1.5">
                    <Sparkles className="h-3.5 w-3.5 text-[#00D2FF]" />
                    Simpan jawaban otomatis
                  </span>
                  <span className="font-semibold text-white">447 / 550</span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
