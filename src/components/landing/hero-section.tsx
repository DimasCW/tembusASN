"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Flag,
  PlayCircle,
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
    topic: "Silogisme 3 Premis",
    question:
      "(1) Jika instansi meraih predikat WBK, maka layanan digital aktif DAN pengawasan internal berjalan.\n(2) Jika pengawasan internal tidak berjalan ATAU kepuasan publik rendah, maka instansi tidak layak dapat insentif.\n(3) Instansi Alpha layak dapat insentif, tetapi layanan digitalnya belum aktif. Kesimpulan yang pasti benar adalah...",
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
      "Pas banget. Kamu nggak ketipu opsi B: lawan kata 'rendah' itu 'tidak rendah' (bisa saja sedang), belum tentu 'tinggi'.",
    trapFeedback:
      "Sering banget ketipu di sini. Banyak yang langsung nyamain 'tidak rendah' jadi 'tinggi', padahal di logika silogisme keduanya beda. Di pembahasan, alurnya diurai pelan dari awal.",
  },
  {
    id: "FIGURAL",
    label: "TIU Figural",
    number: 61,
    topic: "Rotasi Bertingkat + Orbit",
    question:
      "Kelopak biru berputar searah jarum jam dengan sudut makin besar (+45°, +90°, lalu +135°), isinya bergantian penuh dan kosong, sedangkan titik jingga berputar berlawanan jarum jam (-90°). Pola ke-4 (?) adalah...",
    options: [
      { key: "A", text: "Gambar A", figuralVariant: { deg: 225, filled: false, pearlDeg: 90 } },
      { key: "B", text: "Gambar B", figuralVariant: { deg: 270, filled: false, pearlDeg: 90 } },
      { key: "C", text: "Gambar C", figuralVariant: { deg: 270, filled: true, pearlDeg: 90 } },
      { key: "D", text: "Gambar D", figuralVariant: { deg: 270, filled: false, pearlDeg: 270 } },
      { key: "E", text: "Gambar E", figuralVariant: { deg: 180, filled: false, pearlDeg: 90 } },
    ],
    correctKey: "B",
    rightFeedback:
      "Jeli banget. Kelopaknya maju +135° ke kiri (270°), isinya kosong, dan titik jingganya mundur -90° ke kanan.",
    trapFeedback:
      "Kelewat satu perubahan kecil saja langsung geser opsi. Di ruang pembahasan, tiap langkah putarannya digambarkan pakai panah biar enak diikutin.",
  },
  {
    id: "TWK",
    label: "TWK Penalaran",
    number: 1,
    topic: "Pasal 7B UUD 1945",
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
      "Betul. Putusan MK memang membuktikan secara hukum, tapi keputusan akhir pemberhentian tetap lewat sidang dan kuorum MPR di Pasal 7B.",
    trapFeedback:
      "Kata 'final dan mengikat' memang sering bikin ragu. Padahal menurut Pasal 7B UUD 1945, MPR tetap wajib bersidang dengan syarat kuorum 3/4 hadir dan 2/3 setuju.",
  },
  {
    id: "TKP",
    label: "TKP 5 vs 4",
    number: 66,
    topic: "Pelayanan Publik",
    question:
      "Di tengah antrean loket kependudukan yang padat dan warga mulai protes soal penyerobotan, seorang ibu menggendong balita demam tinggi memohon didahulukan. Instansi sebenarnya punya aturan jalur prioritas tapi belum terpajang jelas di papan luar. Sikap terbaik kamu adalah...",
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
      "Dapat poin 5. Opsi B menjaga empati sekaligus tetap rapi secara SOP dan transparan ke warga lain. Opsi A itu jebakan poin 4.",
    trapFeedback:
      "Ini contoh klasik beda poin 4 dan poin 5 di TKP. Opsi A kelihatan ramah dan cepat, tapi memotong antrean reguler bisa memicu ribut baru. Opsi B lebih aman sekaligus solutif.",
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
        stroke="#94A3B8"
        strokeWidth="1.3"
        strokeDasharray="3 3"
      />
      <g transform={`rotate(${deg})`}>
        <path
          d="M 0,-21 C 11,-10 13,4 0,15 C -13,4 -11,-10 0,-21 Z"
          fill={filled ? "#1D4ED8" : "rgba(29,78,216,0.12)"}
          stroke="#1D4ED8"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <circle cx="0" cy="-14" r="2" fill="#FFFFFF" />
      </g>
      <circle cx={px} cy={py} r="4.8" fill="#D97706" stroke="#FFFFFF" strokeWidth="1.2" />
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
    <section className="relative pt-12 pb-16 sm:pt-16 sm:pb-24">
      {/* Subtle Swiss Notebook Grid on Upper Hero Only */}
      <div
        aria-hidden="true"
        className="bg-grid-subtle pointer-events-none absolute inset-x-0 top-0 -z-10 h-[440px] [mask-image:linear-gradient(to_bottom,#000_55%,transparent_100%)]"
      />

      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Swiss Editorial Header */}
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#1D4ED8] dark:text-[#60A5FA]">
            <span>01 / SIMULASI CAT SKD</span>
            <span className="text-slate-300 dark:text-slate-700">—</span>
            <span className="text-slate-600 dark:text-slate-400">
              CPNS 2026 &amp; 2027 · KepmenPANRB 674/2026
            </span>
          </div>

          <h1 className="mt-4 text-4xl font-bold tracking-[-0.03em] text-[#0F172A] sm:text-5xl sm:leading-[1.1] lg:text-[56px] dark:text-[#F8FAFC]">
            Belajar SKD CPNS nggak harus ribet atau mahal, yang penting{" "}
            <mark className="note-highlight font-serif text-[1.1em] font-normal italic">
              terukur
            </mark>{" "}
            setiap hari.
          </h1>

          <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-[17px] dark:text-slate-400">
            Banyak pejuang CPNS sebenarnya sudah belajar lama, tapi tetap keteteran pas lihat waktu
            100 menit jalan di layar CAT. Di sini kamu bisa langsung latihan di{" "}
            <span className="font-semibold text-slate-900 dark:text-white">
              30 paket soal gratis (3.300 soal)
            </span>{" "}
            dengan tampilan bersih seperti ujian asli, plus pembahasan yang enak dibaca dari nol.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link
              href="/login?mode=register"
              className="btn-glow inline-flex items-center justify-center gap-2 rounded-xl bg-[#1D4ED8] px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#1E40AF] dark:bg-[#2563EB] dark:hover:bg-[#3B82F6]"
            >
              Mulai Latihan Gratis
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="#simulasi"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3.5 text-sm font-medium text-slate-900 transition-colors hover:border-slate-300 hover:bg-slate-50 dark:border-white/[0.12] dark:bg-white/[0.04] dark:text-slate-100 dark:hover:bg-white/[0.08]"
            >
              <PlayCircle className="h-4 w-4 text-[#1D4ED8] dark:text-[#60A5FA]" />
              Coba 1 soal dulu di bawah
            </Link>
          </div>

          <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
            Daftar cukup pakai Google atau Email. Langsung dapat 30 paket tryout reguler, Arena
            By-1, Bank Salah, dan pembahasan penuh gratis di Paket #01.
          </p>
        </div>

        {/* Interactive Exam Sheet Preview */}
        <div id="simulasi" className="mt-12">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-400">
            <span>
              Biar nggak cuma lihat tulisan, coba langsung klik salah satu jawaban di bawah:
            </span>
            <span className="font-mono text-[11px] text-slate-500 dark:text-slate-500">
              CONTOH RUANG CAT · PAKET #01
            </span>
          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_14px_40px_-24px_rgba(15,23,42,0.16)] dark:border-white/[0.1] dark:bg-[#131822] dark:shadow-none">
            {/* Top Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-4 py-3 sm:px-6 dark:border-white/[0.08] dark:bg-[#10141D]">
              <div className="flex flex-wrap items-center gap-1.5">
                {sampleTabs.map((tab, idx) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTabIdx(idx)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                      activeTabIdx === idx
                        ? "bg-white text-[#1D4ED8] shadow-xs ring-1 ring-slate-200 dark:bg-[#1C2433] dark:text-[#60A5FA] dark:ring-white/[0.1]"
                        : "text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-mono text-xs font-semibold text-slate-900 dark:border-white/[0.1] dark:bg-[#181F2C] dark:text-slate-100">
                <Clock className="h-3.5 w-3.5 text-[#1D4ED8] dark:text-[#60A5FA]" />
                01:38:42
              </div>
            </div>

            {/* Body */}
            <div className="grid grid-cols-1 divide-y divide-slate-200 lg:grid-cols-12 lg:divide-x lg:divide-y-0 dark:divide-white/[0.08]">
              {/* Question Column */}
              <div className="p-5 sm:p-7 lg:col-span-8">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-[#EFF6FF] px-2.5 py-0.5 font-mono text-xs font-semibold text-[#1D4ED8] dark:bg-[#1D4ED8]/25 dark:text-[#93C5FD]">
                      No. {current.number}
                    </span>
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      {current.topic}
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-700 dark:text-amber-300">
                    <Flag className="h-3 w-3" />
                    Tandai ragu-ragu
                  </span>
                </div>

                {current.id === "FIGURAL" && (
                  <div className="mb-4 grid grid-cols-4 gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-white/[0.08] dark:bg-[#0E131B]">
                    {[
                      { label: "Pola 1", deg: 0, filled: true, pearlDeg: 0 },
                      { label: "Pola 2", deg: 45, filled: false, pearlDeg: 270 },
                      { label: "Pola 3", deg: 135, filled: true, pearlDeg: 180 },
                    ].map((step) => (
                      <div
                        key={step.label}
                        className="rounded-lg border border-slate-200 bg-white py-2 text-center dark:border-white/[0.07] dark:bg-[#161C27]"
                      >
                        <div className="mb-1 text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                          {step.label}
                        </div>
                        <MiniOrganicPetal
                          deg={step.deg}
                          filled={step.filled}
                          pearlDeg={step.pearlDeg}
                          size={48}
                        />
                      </div>
                    ))}
                    <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-[#1D4ED8]/50 bg-[#EFF6FF] py-2 dark:border-[#60A5FA]/40 dark:bg-[#1D4ED8]/15">
                      <div className="text-[10px] font-semibold text-[#1D4ED8] dark:text-[#93C5FD]">
                        Pola 4
                      </div>
                      <div className="mt-1 font-mono text-2xl font-bold text-[#1D4ED8] dark:text-[#60A5FA]">
                        ?
                      </div>
                    </div>
                  </div>
                )}

                <p className="whitespace-pre-line text-sm leading-relaxed text-slate-900 sm:text-[15px] dark:text-slate-100">
                  {current.question}
                </p>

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
                          className={`flex flex-col items-center rounded-xl border p-2 transition-colors ${
                            isSelected
                              ? opt.key === current.correctKey
                                ? "border-[#15803D] bg-[#F0FDF4] ring-1 ring-[#15803D]/25 dark:border-emerald-400 dark:bg-emerald-500/15"
                                : "border-[#D97706] bg-[#FFFBEB] ring-1 ring-[#D97706]/25 dark:border-amber-400 dark:bg-amber-500/15"
                              : "border-slate-200 bg-slate-50 hover:border-slate-300 dark:border-white/[0.08] dark:bg-[#10141D] dark:hover:border-white/[0.2]"
                          }`}
                        >
                          <span className="mb-1 font-mono text-[11px] font-bold text-slate-700 dark:text-slate-300">
                            {opt.key}
                          </span>
                          {opt.figuralVariant && (
                            <MiniOrganicPetal
                              deg={opt.figuralVariant.deg}
                              filled={opt.figuralVariant.filled}
                              pearlDeg={opt.figuralVariant.pearlDeg}
                              size={44}
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="mt-5 space-y-2">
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
                          className={`flex w-full items-start gap-3 rounded-xl border px-3.5 py-2.5 text-left text-xs transition-colors sm:text-sm ${
                            isSelected
                              ? opt.key === current.correctKey
                                ? "border-[#15803D] bg-[#F0FDF4] text-slate-950 dark:border-emerald-400 dark:bg-emerald-500/15 dark:text-white"
                                : "border-[#D97706] bg-[#FFFBEB] text-slate-950 dark:border-amber-400 dark:bg-amber-500/15 dark:text-white"
                              : "border-slate-200 bg-slate-50/70 text-slate-700 hover:border-slate-300 hover:bg-slate-100/70 dark:border-white/[0.08] dark:bg-white/[0.02] dark:text-slate-300 dark:hover:border-white/[0.16] dark:hover:bg-white/[0.05]"
                          }`}
                        >
                          <span
                            className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-xs font-bold ${
                              isSelected
                                ? opt.key === current.correctKey
                                  ? "bg-[#15803D] text-white"
                                  : "bg-[#D97706] text-white"
                                : "border border-slate-300 bg-white text-slate-600 dark:border-white/[0.14] dark:bg-white/[0.05] dark:text-slate-300"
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

                {selectedKey ? (
                  <div
                    className={`mt-4 flex flex-col justify-between gap-3 rounded-xl border p-3.5 sm:flex-row sm:items-center ${
                      isRight
                        ? "border-emerald-200 bg-[#F0FDF4] text-emerald-950 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-100"
                        : "border-amber-200 bg-[#FFFBEB] text-amber-950 dark:border-amber-400/30 dark:bg-amber-500/10 dark:text-amber-100"
                    }`}
                  >
                    <div className="flex items-start gap-2.5 text-xs leading-relaxed">
                      {isRight ? (
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#15803D] dark:text-emerald-400" />
                      ) : (
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#D97706] dark:text-amber-400" />
                      )}
                      <span>{isRight ? current.rightFeedback : current.trapFeedback}</span>
                    </div>
                    <Link
                      href="/login?mode=register"
                      className="inline-flex shrink-0 items-center gap-1 self-start rounded-lg bg-[#1D4ED8] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-[#1E40AF] sm:self-center"
                    >
                      Coba 110 soal gratis
                      <ArrowRight className="h-3 w-3" />
                    </Link>
                  </div>
                ) : (
                  <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
                    Klik salah satu pilihan di atas untuk langsung melihat koreksinya.
                  </p>
                )}
              </div>

              {/* Right Navigation Preview */}
              <div className="flex flex-col justify-between bg-slate-50 p-5 sm:p-6 lg:col-span-4 dark:bg-[#10141D]">
                <div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-600 dark:text-slate-400">
                      Nomor Soal (1–110)
                    </span>
                    <span className="font-semibold text-[#1D4ED8] dark:text-[#60A5FA]">
                      84 terjawab
                    </span>
                  </div>

                  <div className="mt-3 grid grid-cols-6 gap-1.5">
                    {mockGridStatuses.map((status, idx) => {
                      const num = idx + 19;
                      const style =
                        status === "active"
                          ? "border-[#1D4ED8] bg-[#1D4ED8] text-white"
                          : status === "answered"
                            ? "border-[#BFDBFE] bg-[#EFF6FF] text-[#1D4ED8] dark:border-[#2563EB]/40 dark:bg-[#1D4ED8]/25 dark:text-[#93C5FD]"
                            : status === "flagged"
                              ? "border-amber-300 bg-[#FEF3C7] text-amber-800 dark:border-amber-500/40 dark:bg-amber-500/15 dark:text-amber-300"
                              : "border-slate-200 bg-white text-slate-500 dark:border-white/[0.08] dark:bg-[#181F2C] dark:text-slate-500";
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

                  {/* Passing Grade Snapshot */}
                  <div className="mt-5 rounded-xl border border-slate-200 bg-white p-3.5 dark:border-white/[0.08] dark:bg-[#161C27]">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-600 dark:text-slate-400">
                        Ringkasan Skor
                      </span>
                      <span className="rounded-md bg-[#F0FDF4] px-2 py-0.5 text-[10px] font-semibold text-[#15803D] dark:bg-emerald-500/15 dark:text-emerald-300">
                        Lulus PG
                      </span>
                    </div>
                    <div className="mt-3 space-y-2.5 text-[11px]">
                      {[
                        { label: "TWK", score: 115, pg: 65, pct: "77%" },
                        { label: "TIU", score: 140, pg: 80, pct: "80%" },
                        { label: "TKP", score: 192, pg: 166, pct: "85%" },
                      ].map((row) => (
                        <div key={row.label}>
                          <div className="mb-1 flex justify-between text-slate-600 dark:text-slate-400">
                            <span>
                              {row.label} (PG {row.pg})
                            </span>
                            <span className="font-mono font-semibold text-slate-900 dark:text-white">
                              {row.score}
                            </span>
                          </div>
                          <div className="h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-white/[0.08]">
                            <div
                              className="h-full rounded-full bg-[#1D4ED8] dark:bg-[#3B82F6]"
                              style={{ width: row.pct }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-2 text-[11px] text-slate-600 dark:border-white/[0.08] dark:bg-[#161C27] dark:text-slate-400">
                  <span>Jawaban otomatis tersimpan</span>
                  <span className="font-mono font-semibold text-slate-900 dark:text-white">
                    447 / 550
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
