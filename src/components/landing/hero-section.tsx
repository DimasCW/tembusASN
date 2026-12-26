"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Flag,
  PlayCircle,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

type SampleTabId = "TIU" | "FIGURAL" | "TWK" | "TKP";

interface SampleOption {
  key: "A" | "B" | "C" | "D" | "E";
  text: string;
  figuralVariant?: { deg: number; filled: boolean; pearlDeg: number };
}

interface SampleTab {
  id: SampleTabId;
  label: string;
  number: number;
  topic: string;
  question: string;
  options: SampleOption[];
  correctKey: "A" | "B" | "C" | "D" | "E";
  rightFeedback: string;
  trapFeedback: string;
}

const sampleTabs: SampleTab[] = [
  {
    id: "TIU",
    label: "TIU Logika",
    number: 36,
    topic: "Silogisme 3 Premis • Super HOTS",
    question:
      "(1) Jika instansi meraih predikat WBK, maka layanan digital aktif DAN pengawasan internal berjalan.\n(2) Jika pengawasan internal tidak berjalan ATAU kepuasan publik rendah, maka instansi tidak layak dapat insentif.\n(3) Instansi Alpha layak dapat insentif, tetapi layanan digitalnya belum aktif. Kesimpulan pasti benar adalah...",
    options: [
      {
        key: "A",
        text: "Alpha belum WBK, pengawasan internal aktif, dan kepuasan publiknya tidak rendah.",
      },
      {
        key: "B",
        text: "Alpha belum WBK, pengawasan internal aktif, dan kepuasan publiknya pasti tinggi.",
      },
      {
        key: "C",
        text: "Alpha tetap berpeluang WBK karena sudah menerima insentif kinerja nasional.",
      },
      {
        key: "D",
        text: "Status WBK Alpha tidak dapat disimpulkan karena syarat pengawasan sudah terpenuhi.",
      },
      {
        key: "E",
        text: "Alpha gagal WBK sekaligus pengawasan internalnya tidak berjalan aktif.",
      },
    ],
    correctKey: "A",
    rightFeedback:
      "Tajam! Kamu berhasil lolos dari jebakan opsi B — lawan kata 'rendah' adalah 'tidak rendah' (bisa sedang), bukan otomatis 'tinggi'.",
    trapFeedback:
      "Hati-hati, ini jebakan klasik SKD! Banyak peserta terkecoh menyamakan 'tidak rendah' menjadi 'tinggi' atau lupa aturan kontraposisi. Di TembusASN, langkahnya dibedah dari nol.",
  },
  {
    id: "FIGURAL",
    label: "Figural Visual",
    number: 61,
    topic: "Figural • Rotasi Bertingkat + Orbit",
    question:
      "Kelopak biru berputar searah jarum jam dengan sudut makin besar (+45°, +90°, lalu +135°), isi kelopak bergantian penuh-kosong, sedangkan mutiara ungu berputar BERLAWANAN jarum jam (-90°). Pola ke-4 (?) adalah...",
    options: [
      { key: "A", text: "Gambar A", figuralVariant: { deg: 225, filled: false, pearlDeg: 90 } },
      { key: "B", text: "Gambar B", figuralVariant: { deg: 270, filled: false, pearlDeg: 90 } },
      { key: "C", text: "Gambar C", figuralVariant: { deg: 270, filled: true, pearlDeg: 90 } },
      { key: "D", text: "Gambar D", figuralVariant: { deg: 270, filled: false, pearlDeg: 270 } },
      { key: "E", text: "Gambar E", figuralVariant: { deg: 180, filled: false, pearlDeg: 90 } },
    ],
    correctKey: "B",
    rightFeedback:
      "Keren! Mata visualmu jeli — kelopak +135° menuju 270° (kiri), isi jadi kosong, dan mutiara mundur -90° ke kanan (90°).",
    trapFeedback:
      "Terkecoh 1 variabel! Soal Figural TembusASN sengaja menguji 3 perubahan sekaligus — dan pembahasannya menampilkan diagram panah langkah demi langkah biar pemula langsung paham.",
  },
  {
    id: "TWK",
    label: "TWK Penalaran",
    number: 1,
    topic: "Pilar Negara • Pasal 7B UUD 1945",
    question:
      "DPR menyepakati pendapat Wakil Presiden melakukan perbuatan tercela (hadir 70%, setuju 2/3), lalu dalam 82 hari MK memutus pendapat DPR terbukti menurut hukum. Sebagian fraksi mendesak MPR langsung memberhentikan tanpa voting karena putusan MK final. Penilaian konstitusional yang tepat adalah...",
    options: [
      {
        key: "A",
        text: "MPR wajib langsung mengesahkan pemberhentian tanpa voting karena putusan MK bersifat final dan mengikat.",
      },
      {
        key: "B",
        text: "Proses DPR dan MK sah, namun MPR tetap wajib bersidang maks. 30 hari dengan kuorum hadir 3/4 dan persetujuan minimal 2/3.",
      },
      {
        key: "C",
        text: "Proses DPR cacat karena MK seharusnya meminta izin Presiden terlebih dahulu sebelum memutus.",
      },
      {
        key: "D",
        text: "MPR berwenang membatalkan amar pembuktian hukum MK apabila tidak ada kerugian negara.",
      },
      {
        key: "E",
        text: "DPR wajib mengulang pemungutan suara hingga mencapai 3/4 dari seluruh jumlah anggota.",
      },
    ],
    correctKey: "B",
    rightFeedback:
      "Tepat sekali! Amar MK membuktikan secara hukum, tetapi keputusan pemberhentian akhir tetap melalui sidang & kuorum politik MPR (Pasal 7B).",
    trapFeedback:
      "Jebakan kata 'final dan mengikat'! Banyak peserta mengira putusan MK otomatis memberhentikan tanpa sidang MPR. Pembahasan kami meluruskan logika pasalnya pelan-pelan.",
  },
  {
    id: "TKP",
    label: "TKP 5 vs 4",
    number: 66,
    topic: "Pelayanan Publik • Dilema Antrean",
    question:
      "Di tengah antrean loket kependudukan yang padat dan warga mulai memprotes penyerobotan, seorang ibu menggendong balita demam tinggi memohon didahulukan. Instansi sebenarnya punya aturan jalur prioritas namun belum terpajang jelas di papan luar. Sikap terbaik Anda adalah...",
    options: [
      {
        key: "A",
        text: "Meminta maaf ke antrean belakang lalu segera mendahulukan berkas ibu tersebut di loket reguler agar cepat selesai.",
      },
      {
        key: "B",
        text: "Mengumumkan ketentuan jalur prioritas secara transparan, memverifikasi singkat kondisi daruratnya, lalu melayaninya di jalur prioritas tanpa menggeser antrean reguler.",
      },
      {
        key: "C",
        text: "Meminta satpam menanyakan apakah warga lain rela memberikan gilirannya secara sukarela.",
      },
      {
        key: "D",
        text: "Mewajibkan ibu tersebut tetap mengambil nomor antrean reguler demi konsistensi aturan.",
      },
      {
        key: "E",
        text: "Menyarankan ibu tersebut ke klinik dahulu lalu kembali sore hari menggunakan surat kuasa.",
      },
    ],
    correctKey: "B",
    rightFeedback:
      "Skor 5/5! Opsi B menyatukan empati, transparansi publik, dan kepatuhan SOP tanpa memicu gesekan antrean reguler (Opsi A adalah jebakan Skor 4!).",
    trapFeedback:
      "Inilah jebakan khas TKP Poin 4 vs 5! Opsi A memang terasa cepat & empatik, tetapi mendahulukan di jalur reguler tanpa transparansi berisiko memicu konflik warga. Opsi B meraih Poin 5.",
  },
];

const mockGridStatuses: Array<"answered" | "flagged" | "active" | "empty"> = [
  "answered", "answered", "answered", "answered", "answered", "answered",
  "flagged", "answered", "answered", "answered", "answered", "answered",
  "answered", "answered", "answered", "flagged", "answered", "answered",
  "answered", "answered", "answered", "answered", "answered", "active",
  "empty", "empty", "empty", "empty", "empty", "empty",
];

function MiniOrganicPetal({
  deg,
  filled,
  pearlDeg,
  size = 56,
}: {
  deg: number;
  filled: boolean;
  pearlDeg: number;
  size?: number;
}) {
  const rad = ((pearlDeg - 90) * Math.PI) / 180;
  const px = (Math.cos(rad) * 26).toFixed(1);
  const py = (Math.sin(rad) * 26).toFixed(1);

  return (
    <svg
      viewBox="-36 -36 72 72"
      width={size}
      height={size}
      className="mx-auto block"
      aria-hidden="true"
    >
      <circle
        cx="0"
        cy="0"
        r="26"
        fill="none"
        stroke="#334155"
        strokeWidth="1.4"
        strokeDasharray="3 3"
      />
      <g transform={`rotate(${deg})`}>
        <path
          d="M 0,-21 C 11,-10 13,4 0,15 C -13,4 -11,-10 0,-21 Z"
          fill={filled ? "#38BDF8" : "rgba(56,189,248,0.12)"}
          stroke="#38BDF8"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <circle cx="0" cy="-14" r="2" fill="#F8FAFC" />
      </g>
      <circle cx={px} cy={py} r="4.8" fill="#C084FC" stroke="#F8FAFC" strokeWidth="1.2" />
    </svg>
  );
}

export function HeroSection() {
  const [activeTabIdx, setActiveTabIdx] = useState(0);
  const [selectedOptions, setSelectedOptions] = useState<Partial<Record<SampleTabId, string>>>({});

  const current = sampleTabs[activeTabIdx];
  const selectedKey = selectedOptions[current.id] ?? null;
  const isRight = selectedKey === current.correctKey;

  return (
    <section className="relative overflow-hidden pt-14 pb-20 sm:pt-20 sm:pb-28">
      {/* Ambient Radial Glow (#00D2FF + Soft Purple #8B5CF6) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-40 -z-10 flex justify-center overflow-hidden"
      >
        <div className="h-[540px] w-[920px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(0,210,255,0.22)_0%,rgba(139,92,246,0.16)_42%,rgba(10,10,12,0)_74%)] blur-3xl" />
      </div>
      <div
        aria-hidden="true"
        className="bg-grid-subtle pointer-events-none absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_70%_55%_at_50%_20%,#000_40%,transparent_100%)]"
      />

      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Centered Psychological Value-First Copy (Zero Hard-Selling) */}
        <div className="mx-auto max-w-3xl text-center">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/[0.11] bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-[#D6D6E4] backdrop-blur-md"
          >
            <span className="flex h-2 w-2 rounded-full bg-[#00D2FF] shadow-[0_0_10px_#00D2FF]" />
            <span>
              63 Paket SKD Super HOTS (30 Gratis + 33 Eksklusif VIP 674/2026) · Drilling · Bank Salah · 48 Flashcard — Gratis Dicoba!
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.06 }}
            className="text-4xl font-bold tracking-tight text-white sm:text-6xl sm:leading-[1.08]"
          >
            Latihan di soal yang lebih{" "}
            <span className="bg-gradient-to-r from-[#00D2FF] via-[#7DE2FF] to-[#A78BFA] bg-clip-text font-serif text-[1.12em] font-normal italic text-transparent">
              kejam
            </span>{" "}
            dari ujian aslinya — biar hari H terasa{" "}
            <span className="bg-gradient-to-r from-[#A78BFA] via-[#D8B4FE] to-[#00D2FF] bg-clip-text font-serif text-[1.12em] font-normal italic text-transparent">
              tenang
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.12 }}
            className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-[#A0A0B0] sm:text-lg"
          >
            Banyak peserta pintar gugur bukan karena kurang belajar, melainkan{" "}
            <span className="text-[#E4E4EE]">kaget menghadapi soal jebakan di bawah tekanan 100 menit</span>.
            Uji kesiapan SKD-mu lewat simulasi CAT 110 soal level Super HOTS, lengkap dengan
            Figural visual bergambar dan pembahasan ramah pemula dari nol.
          </motion.p>

          {/* Dual CTA — Zero-Risk Micro-Commitment */}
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
              Mulai Tryout &amp; Drilling Gratis
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="#simulasi"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/[0.12] bg-white/[0.03] px-6 py-3.5 text-sm font-medium text-[#E4E4EC] backdrop-blur-md transition-colors hover:border-white/[0.22] hover:bg-white/[0.06] sm:w-auto"
            >
              <PlayCircle className="h-4 w-4 text-[#00D2FF]" />
              Coba 1 Soal Jebakan di Bawah
            </Link>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.26 }}
            className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-[#848494]"
          >
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
              Daftar instan Google / Email · 30 Paket Gratis Dikerjakan
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-[#00D2FF]" />
              Drilling · Bank Salah · 48 Flashcard · Roadmap 30 Hari
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-[#A78BFA]" />
              Mode Gelap &amp; Mode Terang Seluruh Web
            </span>
          </motion.div>
        </div>

        {/* Floating Interactive CAT UI Mockup — Live Curiosity & Instant Feedback Loop */}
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

          <div className="mb-3 flex items-center justify-center gap-2 text-xs text-[#9A9AA8]">
            <Sparkles className="h-3.5 w-3.5 text-[#00D2FF]" />
            <span>
              <strong className="text-white">Coba klik jawaban langsung di bawah</strong> — uji
              apakah kamu bisa lolos dari jebakan soal Super HOTS kami:
            </span>
          </div>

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
                  Simulasi CAT SKD — Paket Super HOTS #01 (Gratis)
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="flex flex-wrap items-center rounded-lg border border-white/[0.08] bg-white/[0.03] p-0.5 text-[11px] sm:text-xs">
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
                      {tab.label}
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
              {/* Left: Interactive Question Area */}
              <div className="p-5 sm:p-7 lg:col-span-8">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md border border-[#00D2FF]/30 bg-[#00D2FF]/10 px-2.5 py-0.5 font-mono text-xs font-semibold text-[#00D2FF]">
                      Soal No. {current.number}
                    </span>
                    <span className="rounded-md border border-white/[0.08] bg-white/[0.03] px-2.5 py-0.5 text-xs text-[#9A9AA6]">
                      {current.topic}
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs text-amber-300/80">
                    <Flag className="h-3 w-3" />
                    Ragu-ragu
                  </span>
                </div>

                {/* Mini Figural Prompt Preview when on FIGURAL tab */}
                {current.id === "FIGURAL" && (
                  <div className="mb-4 grid grid-cols-4 gap-2 rounded-xl border border-white/[0.08] bg-[#0B0F1A] p-3">
                    {[
                      { label: "Pola 1", deg: 0, filled: true, pearlDeg: 0 },
                      { label: "Pola 2", deg: 45, filled: false, pearlDeg: 270 },
                      { label: "Pola 3", deg: 135, filled: true, pearlDeg: 180 },
                    ].map((step) => (
                      <div
                        key={step.label}
                        className="rounded-lg border border-white/[0.07] bg-[#111827] py-2 text-center"
                      >
                        <div className="mb-1 text-[10px] font-semibold text-[#8E9EB5]">
                          {step.label}
                        </div>
                        <MiniOrganicPetal
                          deg={step.deg}
                          filled={step.filled}
                          pearlDeg={step.pearlDeg}
                          size={50}
                        />
                      </div>
                    ))}
                    <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-[#00D2FF]/50 bg-[#00D2FF]/[0.06] py-2">
                      <div className="text-[10px] font-semibold text-[#7DE2FF]">Pola 4</div>
                      <div className="mt-1 font-mono text-2xl font-bold text-[#00D2FF]">?</div>
                    </div>
                  </div>
                )}

                <p className="whitespace-pre-line text-sm leading-relaxed text-[#ECECF4] sm:text-[15px]">
                  {current.question}
                </p>

                {/* Options: Visual A-E Grid for Figural OR Clean List for Text */}
                {current.id === "FIGURAL" ? (
                  <div className="mt-5 grid grid-cols-5 gap-2">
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
                          className={`flex flex-col items-center rounded-xl border p-2 transition-all ${
                            isSelected
                              ? opt.key === current.correctKey
                                ? "border-emerald-400/70 bg-emerald-500/15 ring-1 ring-emerald-400/40"
                                : "border-amber-400/70 bg-amber-500/15 ring-1 ring-amber-400/40"
                              : "border-white/[0.08] bg-[#0B0F1A] hover:border-white/[0.2]"
                          }`}
                        >
                          <span className="mb-1 font-mono text-[11px] font-bold text-[#C8D4E6]">
                            {opt.key}
                          </span>
                          {opt.figuralVariant && (
                            <MiniOrganicPetal
                              deg={opt.figuralVariant.deg}
                              filled={opt.figuralVariant.filled}
                              pearlDeg={opt.figuralVariant.pearlDeg}
                              size={46}
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                ) : (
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
                              ? opt.key === current.correctKey
                                ? "border-emerald-400/60 bg-emerald-500/10 text-white"
                                : "border-amber-400/60 bg-amber-500/10 text-white"
                              : "border-white/[0.07] bg-white/[0.02] text-[#B8B8C6] hover:border-white/[0.16] hover:bg-white/[0.04]"
                          }`}
                        >
                          <span
                            className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-xs font-bold ${
                              isSelected
                                ? opt.key === current.correctKey
                                  ? "bg-emerald-400 text-[#051811]"
                                  : "bg-amber-400 text-[#1D1203]"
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
                )}

                {/* Instant Psychological Feedback Teaser (Triggers Curiosity + AHA! Moment) */}
                {selectedKey ? (
                  <div
                    className={`mt-4 flex flex-col justify-between gap-3 rounded-xl border p-3.5 sm:flex-row sm:items-center ${
                      isRight
                        ? "border-emerald-500/35 bg-emerald-500/[0.08] text-emerald-100"
                        : "border-amber-500/35 bg-amber-500/[0.08] text-amber-100"
                    }`}
                  >
                    <div className="flex items-start gap-2.5 text-xs leading-relaxed">
                      {isRight ? (
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                      ) : (
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                      )}
                      <span>{isRight ? current.rightFeedback : current.trapFeedback}</span>
                    </div>
                    <Link
                      href="/login?mode=register"
                      className="inline-flex shrink-0 items-center gap-1 self-start rounded-lg bg-white/10 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-white/20 sm:self-center"
                    >
                      Coba 110 Soal Gratis
                      <ArrowRight className="h-3 w-3" />
                    </Link>
                  </div>
                ) : (
                  <p className="mt-4 text-center text-[11px] text-[#7A7A8B]">
                    Pilih salah satu opsi di atas untuk menguji ketelitianmu secara instan.
                  </p>
                )}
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
                    Auto-save anti-hilang
                  </span>
                  <span className="font-mono font-semibold text-white">447 / 550</span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
