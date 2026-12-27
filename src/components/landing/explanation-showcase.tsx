"use client";

import { useState } from "react";
import { AlertTriangle, BookOpen, Lightbulb, ListChecks, Play } from "lucide-react";

const showcaseSamples = [
  {
    id: "figural",
    label: "TIU Figural",
    badge: "Kunci: D (+5 poin)",
    topic: "Matriks 9 Kotak · Pola XOR",
    concept:
      "Intinya simpel: aturan XOR berarti gambar yang posisinya sama saling menghapus, sedangkan yang cuma muncul sekali tetap bertahan. Bayangkan kamu menumpuk Kolom 1 di atas Kolom 2 — yang dobel hilang, sisanya jadi jawaban.",
    steps: [
      "Tumpukkan 3 kelopak Kolom 1 dengan 3 kelopak Kolom 2 pada Baris 3.",
      "Kelopak yang posisinya sama di kedua kotak (posisi 2 dan 4) saling menghapus.",
      "Kelopak yang tersisa tinggal posisi 1 dan 3, persis seperti Gambar D.",
    ],
    traps: [
      "Opsi A menjebak karena menggabungkan semua kelopak tanpa menghapus yang bertumpuk.",
      "Opsi B malah cuma menyisakan kelopak yang sama (kebalikannya).",
    ],
    tip: "Trik cepat: cek 1 bentuk yang sama di Baris 1. Kalau di Kolom 3 hilang, hampir pasti soalnya pakai pola XOR.",
    videoTitle: "TIU CPNS — Trik Cepat Figural Matriks 9 Kotak",
    videoChannel: "Privat Al Faiz",
    diagramKind: "xor" as const,
  },
  {
    id: "silogisme",
    label: "TIU Silogisme",
    badge: "Kunci: A (+5 poin)",
    topic: "Silogisme 3 Premis · Kontraposisi",
    concept:
      "Aturan paling aman di silogisme: jangan menebak di luar kalimat soal. Kalau diketahui 'Jika A maka B', maka kebalikan yang pasti benar adalah 'Jika bukan B maka bukan A'.",
    steps: [
      "Balik Premis 2: karena Alpha layak insentif, berarti pengawasan aktif DAN kepuasan publiknya tidak rendah.",
      "Cek Premis 1: syarat WBK harus layanan digital aktif DAN pengawasan berjalan.",
      "Karena layanan digital Alpha belum aktif, maka Alpha pasti belum WBK.",
    ],
    traps: [
      "Opsi B paling sering bikin keliru: lawan kata 'rendah' itu 'tidak rendah' (bisa sedang), bukan otomatis 'tinggi'.",
      "Opsi C lupa kata penghubung 'DAN' — gagal satu syarat saja artinya tidak terpenuhi.",
    ],
    tip: "Kalau ketemu dua opsi mirip yang cuma beda kata 'tidak rendah' vs 'tinggi', biasanya yang pakai 'tidak rendah' itu yang tepat secara logika.",
    videoTitle: "SOAL SILOGISME CPNS — Cara Cepat Sesuai Tes Asli",
    videoChannel: "VIRACUN",
    diagramKind: "logic" as const,
  },
  {
    id: "tkp",
    label: "TKP Poin 5 vs 4",
    badge: "Urutan nilai: B(5) · A(4) · C(3) · D(2) · E(1)",
    topic: "Pelayanan Publik · Dilema Antrean",
    concept:
      "Di TKP, opsi poin 4 dan poin 5 biasanya sama-sama kelihatan baik. Bedanya, opsi poin 5 menggabungkan empati cepat sekaligus tetap rapi secara SOP dan transparan biar tidak memicu konflik baru.",
    steps: [
      "Opsi B (Poin 5) menyampaikan aturan jalur prioritas secara terbuka, cek singkat kondisi daruratnya, lalu melayani di jalur khusus tanpa menggeser antrean warga lain.",
    ],
    traps: [
      "Opsi A (Poin 4) kelihatan ramah dan gercep, tapi mendahulukan di loket reguler tanpa penjelasan aturan berisiko bikin warga lain protes.",
      "Opsi C (Poin 3) melempar keputusan ke warga; Opsi D (Poin 2) terlalu kaku tanpa solusi.",
    ],
    tip: "Kalau bingung memilih antara dua jawaban yang sama-sama sopan, pilih yang paling beres secara prosedur sekaligus adil untuk semua orang.",
    videoTitle: "Bedah TKP CPNS — Pelayanan Publik Biar Dapat Poin 5",
    videoChannel: "Fandi AP",
    diagramKind: "tkp" as const,
  },
];

export function ExplanationShowcase() {
  const [activeIdx, setActiveIdx] = useState(0);
  const sample = showcaseSamples[activeIdx];

  return (
    <section
      id="pembahasan"
      className="border-t border-slate-200 bg-slate-50 py-20 sm:py-24 dark:border-white/[0.08] dark:bg-[#10141D]"
    >
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div className="max-w-xl">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#1D4ED8] dark:text-[#60A5FA]">
              03 / CONTOH PEMBAHASAN
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-[-0.025em] text-[#0F172A] sm:text-4xl dark:text-white">
              Soalnya memang menantang, tapi pembahasannya ditulis biar{" "}
              <mark className="note-highlight font-serif text-[1.1em] font-normal italic">
                enak diikuti
              </mark>{" "}
              dari nol.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Nggak sekadar kasih huruf kunci jawaban. Setiap soal diurai pelan supaya kamu tahu
              kenapa satu opsi benar dan kenapa opsi lain menipu.
            </p>
          </div>

          <div className="inline-flex shrink-0 flex-wrap gap-1 rounded-xl border border-slate-200 bg-white p-1 text-xs dark:border-white/[0.1] dark:bg-[#161C27]">
            {showcaseSamples.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveIdx(idx)}
                className={`rounded-lg px-3 py-2 font-semibold transition-colors ${
                  activeIdx === idx
                    ? "bg-[#1D4ED8] text-white"
                    : "text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Crisp Study Notebook Card */}
        <div className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_12px_32px_-24px_rgba(15,23,42,0.14)] dark:border-white/[0.1] dark:bg-[#131822] dark:shadow-none">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-5 py-3.5 dark:border-white/[0.08] dark:bg-[#10141D]">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-slate-100">
              <BookOpen className="h-4 w-4 text-[#1D4ED8] dark:text-[#60A5FA]" />
              <span>{sample.topic}</span>
            </div>
            <span className="rounded-md bg-[#F0FDF4] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#15803D] dark:bg-emerald-500/15 dark:text-emerald-300">
              {sample.badge}
            </span>
          </div>

          <div className="space-y-4 p-5 sm:p-6">
            <div className="rounded-xl border border-[#BFDBFE] bg-[#EFF6FF]/70 p-4 dark:border-[#3B82F6]/25 dark:bg-[#1D4ED8]/10">
              <div className="flex items-center gap-2 text-xs font-bold text-[#1D4ED8] dark:text-[#93C5FD]">
                <Lightbulb className="h-3.5 w-3.5" />
                Pahami intinya dulu
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-800 sm:text-sm dark:text-slate-200">
                {sample.concept}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-white/[0.08] dark:bg-[#10141D]">
              <div className="mb-3 font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                ILUSTRASI RINGKAS
              </div>

              {sample.diagramKind === "xor" && (
                <div className="grid grid-cols-1 items-center gap-3 text-center sm:grid-cols-7">
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 sm:col-span-2 dark:border-white/[0.08] dark:bg-[#161C27]">
                    <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                      KOLOM 1
                    </div>
                    <div className="mt-1 font-mono text-xs font-bold text-slate-900 dark:text-white">
                      Kelopak: 1, 2, 4
                    </div>
                  </div>
                  <div className="font-mono text-lg font-bold text-[#1D4ED8] dark:text-[#60A5FA]">
                    ⊕
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 sm:col-span-2 dark:border-white/[0.08] dark:bg-[#161C27]">
                    <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                      KOLOM 2
                    </div>
                    <div className="mt-1 font-mono text-xs font-bold text-slate-900 dark:text-white">
                      Kelopak: 2, 3, 4
                    </div>
                  </div>
                  <div className="font-mono text-lg font-bold text-slate-400">=</div>
                  <div className="rounded-lg border border-[#BFDBFE] bg-[#EFF6FF] p-3 dark:border-[#3B82F6]/35 dark:bg-[#1D4ED8]/20">
                    <div className="text-[10px] font-bold text-[#1D4ED8] dark:text-[#93C5FD]">
                      HASIL (D)
                    </div>
                    <div className="mt-1 font-mono text-xs font-bold text-slate-950 dark:text-white">
                      1 &amp; 3
                    </div>
                    <div className="text-[10px] text-[#BE123C] dark:text-rose-300">
                      2 &amp; 4 hapus
                    </div>
                  </div>
                </div>
              )}

              {sample.diagramKind === "logic" && (
                <div className="grid grid-cols-1 items-center gap-3 text-center sm:grid-cols-5">
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 sm:col-span-2 dark:border-white/[0.08] dark:bg-[#161C27]">
                    <div className="text-[10px] font-bold text-slate-500 dark:text-slate-400">
                      KALIMAT ASLI
                    </div>
                    <div className="mt-1 text-xs font-bold text-slate-900 dark:text-white">
                      Jika WBK → Digital &amp; Pengawasan
                    </div>
                  </div>
                  <div className="font-mono text-xl font-bold text-[#1D4ED8] dark:text-[#60A5FA]">
                    ≡
                  </div>
                  <div className="rounded-lg border border-[#BFDBFE] bg-[#EFF6FF] p-3 sm:col-span-2 dark:border-[#3B82F6]/35 dark:bg-[#1D4ED8]/20">
                    <div className="text-[10px] font-bold text-[#1D4ED8] dark:text-[#93C5FD]">
                      KESIMPULAN SETARA
                    </div>
                    <div className="mt-1 text-xs font-bold text-slate-950 dark:text-white">
                      Belum Digital → Pasti Belum WBK
                    </div>
                  </div>
                </div>
              )}

              {sample.diagramKind === "tkp" && (
                <div className="grid grid-cols-5 gap-2 text-center">
                  {[
                    {
                      k: "B",
                      pt: 5,
                      note: "SOP + Empati",
                      tone: "border-emerald-300 bg-[#F0FDF4] text-[#15803D] dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-300",
                    },
                    {
                      k: "A",
                      pt: 4,
                      note: "Jebakan 4",
                      tone: "border-[#BFDBFE] bg-[#EFF6FF] text-[#1D4ED8] dark:border-[#3B82F6]/35 dark:bg-[#1D4ED8]/20 dark:text-[#93C5FD]",
                    },
                    {
                      k: "C",
                      pt: 3,
                      note: "Ragu-ragu",
                      tone: "border-slate-200 bg-slate-50 text-slate-600 dark:border-white/[0.08] dark:bg-[#161C27] dark:text-slate-400",
                    },
                    {
                      k: "D",
                      pt: 2,
                      note: "Kaku",
                      tone: "border-slate-200 bg-slate-50 text-slate-500 dark:border-white/[0.08] dark:bg-[#161C27] dark:text-slate-500",
                    },
                    {
                      k: "E",
                      pt: 1,
                      note: "Pasif",
                      tone: "border-slate-200 bg-slate-50 text-slate-500 dark:border-white/[0.08] dark:bg-[#161C27] dark:text-slate-500",
                    },
                  ].map((item) => (
                    <div key={item.k} className={`rounded-lg border p-2 ${item.tone}`}>
                      <div className="font-mono text-xs font-bold">
                        {item.k} ({item.pt})
                      </div>
                      <div className="mt-0.5 text-[10px] opacity-85">{item.note}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4 dark:border-white/[0.08] dark:bg-[#10141D]">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-white">
                  <ListChecks className="h-3.5 w-3.5 text-[#1D4ED8] dark:text-[#60A5FA]" />
                  Urutan ngerjainnya
                </div>
                <ol className="mt-2.5 space-y-2">
                  {sample.steps.map((st, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300"
                    >
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#EFF6FF] font-mono text-[10px] font-bold text-[#1D4ED8] dark:bg-[#1D4ED8]/25 dark:text-[#93C5FD]">
                        {i + 1}
                      </span>
                      <span>{st}</span>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="rounded-xl border border-amber-200 bg-[#FFFDF2] p-4 dark:border-amber-500/20 dark:bg-amber-500/[0.05]">
                <div className="flex items-center gap-2 text-xs font-bold text-amber-800 dark:text-amber-300">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  Bagian yang sering bikin ketipu
                </div>
                <ul className="mt-2.5 space-y-2">
                  {sample.traps.map((tr, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2 text-xs leading-relaxed text-slate-700 dark:text-slate-300"
                    >
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
                      <span>{tr}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <div className="rounded-xl border border-[#FDE047]/60 bg-[#FEFCE8] p-3.5 text-xs leading-relaxed text-slate-800 dark:border-white/[0.08] dark:bg-[#10141D] dark:text-slate-300">
                <strong className="text-slate-950 dark:text-white">Catatan stabilo: </strong>
                {sample.tip}
              </div>

              <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-white/[0.08] dark:bg-[#10141D]">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#BE123C] text-white">
                  <Play className="ml-0.5 h-3.5 w-3.5 fill-current" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Video tambahan di YouTube
                  </div>
                  <p className="truncate text-xs font-semibold text-slate-900 dark:text-white">
                    {sample.videoTitle}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Channel: {sample.videoChannel}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
