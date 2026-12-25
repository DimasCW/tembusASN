import type { Metadata } from "next";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  ExternalLink,
  Info,
  Layers,
  ShieldCheck,
  Sparkles,
  Target,
} from "lucide-react";
import { Navbar } from "@/components/landing/navbar";
import { FinalCtaAndFooter } from "@/components/landing/footer-cta";
import { FormasiExplorer } from "@/components/formasi/formasi-explorer";
import { siteConfig } from "@/lib/config";
import {
  CABINET_RENAME_GUIDE,
  CPNS_CYCLE_INFO,
  CPNS_SECTOR_ALLOCATIONS,
  CPNS_TIMELINE_2026_2027,
} from "@/lib/learning/target-agency";

export const metadata: Metadata = {
  title: "Daftar 24 Instansi & 154.052 Formasi CPNS 2026–2027 + Info Pemda 2027",
  description:
    "Direktori lengkap 24 instansi pusat resmi CPNS TA 2026–2027 (154.052 formasi: Kemenhut 70.000, Kemenkes, Kemenimipas, Kemdiktisaintek, BPS, Kemendikdasmen, Kemenkeu, BGN), jadwal SKD 2–21 Feb 2027, pemekaran Kabinet Merah Putih & update Pemda 2027.",
  keywords: [
    "formasi cpns 2026 2027",
    "24 instansi cpns 2026",
    "154.052 formasi cpns",
    "jadwal skd cpns februari 2027",
    "cpns pemda 2027",
    "kepmenpanrb 674 tahun 2026",
    "formasi kemenhut kemenimipas bgn",
  ],
  alternates: {
    canonical: `${siteConfig.url}/formasi`,
  },
};

export default function FormasiPage() {
  const phtcSectors = CPNS_SECTOR_ALLOCATIONS.filter(
    (s) => s.pillar === "PHTC & Prioritas Presiden"
  );
  const otherSectors = CPNS_SECTOR_ALLOCATIONS.filter(
    (s) => s.pillar === "Sektor Prioritas Lainnya"
  );

  return (
    <div className="min-h-screen bg-[#0A0A0C]">
      <Navbar />

      <main className="mx-auto max-w-6xl space-y-12 px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        {/* Hero Overview */}
        <section className="relative overflow-hidden rounded-3xl border border-white/[0.1] bg-[#111218] px-6 py-10 sm:px-10 sm:py-12">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_65%_70%_at_50%_0%,rgba(0,210,255,0.18),rgba(139,92,246,0.12)_45%,transparent_80%)]"
          />

          <div className="relative">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/35 bg-emerald-500/12 px-3 py-1 text-xs font-semibold text-emerald-300">
                <Sparkles className="h-3.5 w-3.5" />
                Diperbarui Sesuai KepmenPANRB 674/2026 &amp; Surat BKN 9002/2026
              </span>
              <span className="rounded-full border border-[#00D2FF]/30 bg-[#00D2FF]/10 px-3 py-1 font-mono text-xs font-semibold text-[#7DE2FF]">
                SKD CAT: {CPNS_CYCLE_INFO.skdWindow}
              </span>
            </div>

            <h1 className="mt-4 max-w-4xl text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
              Direktori Resmi{" "}
              <span className="font-serif text-[1.12em] font-normal italic text-[#00D2FF]">
                24 Instansi &amp; 154.052 Formasi
              </span>{" "}
              CPNS 2026–2027
            </h1>

            <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[#A4A4B4] sm:text-base">
              Cek kuota resmi seluruh <strong className="text-white">15 Kementerian</strong> &amp;{" "}
              <strong className="text-white">9 Lembaga Negara</strong> pembuka CPNS TA 2026–2027
              (termasuk nomenklatur baru Kabinet Merah Putih), peta pemekaran eks Kemenkumham &amp;
              Kemendikbudristek, jadwal SKD Februari 2027, hingga info terbaru rencana pengadaan ASN
              Pemda 2027.
            </p>

            {/* 4 Key KPI Boxes */}
            <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-2xl border border-white/[0.08] bg-[#0B0C11]/90 p-4">
                <div className="font-mono text-2xl font-extrabold text-white">154.052</div>
                <div className="mt-1 text-[11px] text-[#8E8E9E]">
                  Total Formasi Nasional (Instansi Pusat)
                </div>
              </div>
              <div className="rounded-2xl border border-white/[0.08] bg-[#0B0C11]/90 p-4">
                <div className="font-mono text-2xl font-extrabold text-[#7DE2FF]">24 Instansi</div>
                <div className="mt-1 text-[11px] text-[#8E8E9E]">
                  15 Kementerian + 9 Lembaga Negara
                </div>
              </div>
              <div className="rounded-2xl border border-white/[0.08] bg-[#0B0C11]/90 p-4">
                <div className="font-mono text-2xl font-extrabold text-emerald-300">2–21 Feb</div>
                <div className="mt-1 text-[11px] text-[#8E8E9E]">
                  Pelaksanaan SKD CAT BKN Tahun 2027
                </div>
              </div>
              <div className="rounded-2xl border border-white/[0.08] bg-[#0B0C11]/90 p-4">
                <div className="font-mono text-2xl font-extrabold text-purple-300">65 / 80 / 166</div>
                <div className="mt-1 text-[11px] text-[#8E8E9E]">
                  Passing Grade Umum (KepmenPANRB 674/2026)
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/login?mode=register"
                className="btn-glow inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#00D2FF] to-[#3B82F6] px-5 py-2.5 text-xs font-bold text-[#06090F] sm:text-sm"
              >
                <Target className="h-4 w-4" />
                Mulai Simulasi CAT 30 Paket Gratis
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href={CPNS_CYCLE_INFO.sscasnUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-white/[0.12] bg-white/[0.04] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:border-[#00D2FF]/45 hover:text-[#7DE2FF] sm:text-sm"
              >
                Portal Resmi SSCASN BKN
                <ExternalLink className="h-4 w-4" />
              </a>
            </div>
          </div>
        </section>

        {/* Interactive 24 Agency + 2027 Explorer */}
        <FormasiExplorer />

        {/* Cabinet Rename Conversion Guide */}
        <section className="rounded-3xl border border-purple-500/25 bg-[#121218] p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-purple-400/35 bg-purple-500/12 px-3 py-0.5 text-[11px] font-semibold text-purple-200">
              <Layers className="h-3.5 w-3.5" />
              Panduan Anti-Salah Cari di SSCASN
            </span>
          </div>
          <h2 className="mt-3 text-xl font-bold text-white sm:text-2xl">
            Peta Pemekaran Kementerian Kabinet Merah Putih (Perpres 139/2024)
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-[#9A9AA8] sm:text-sm">
            Banyak pelamar masih mengetik <strong className="text-white">Kemenkumham</strong> atau{" "}
            <strong className="text-white">Kemendikbudristek</strong> dan mengira formasinya tidak
            ada. Padahal kementerian tersebut sudah resmi dimekarkan dengan nomenklatur baru:
          </p>

          <div className="mt-5 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-white/[0.08] bg-[#0D0E13] text-[11px] uppercase tracking-wider text-[#7E7E8E]">
                <tr>
                  <th className="px-4 py-3">Nama Lama</th>
                  <th className="px-4 py-3">Nomenklatur Baru Resmi</th>
                  <th className="px-4 py-3">Status Formasi CPNS 2026–2027</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {CABINET_RENAME_GUIDE.map((row) => (
                  <tr key={row.oldName} className="hover:bg-white/[0.02]">
                    <td className="px-4 py-3.5 font-semibold text-rose-300/90 line-through decoration-rose-400/60">
                      {row.oldName}
                    </td>
                    <td className="px-4 py-3.5 font-medium text-white">{row.newNames}</td>
                    <td className="px-4 py-3.5 text-emerald-300">{row.status2026_2027}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Official 2-Pillar Sector Breakdown (118.208 + 35.844 = 154.052) */}
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded-3xl border border-white/[0.08] bg-[#121216] p-6">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-bold text-white sm:text-lg">
                Pilar 1: PHTC &amp; Prioritas Presiden
              </h2>
              <span className="rounded-full border border-[#00D2FF]/35 bg-[#00D2FF]/12 px-2.5 py-0.5 font-mono text-xs font-bold text-[#7DE2FF]">
                118.208 formasi
              </span>
            </div>
            <div className="mt-4 space-y-2.5">
              {phtcSectors.map((row) => (
                <div
                  key={row.sector}
                  className="flex items-start justify-between gap-3 rounded-xl border border-white/[0.06] bg-[#0B0C10] px-3.5 py-2.5"
                >
                  <div>
                    <div className="text-xs font-semibold text-white">{row.sector}</div>
                    <div className="mt-0.5 text-[11px] text-[#8A8A9A]">{row.agencies}</div>
                  </div>
                  <span className="shrink-0 font-mono text-xs font-bold text-emerald-300">
                    {row.quota.toLocaleString("id-ID")}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-white/[0.08] bg-[#121216] p-6">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-bold text-white sm:text-lg">
                Pilar 2: Sektor Prioritas Lainnya
              </h2>
              <span className="rounded-full border border-purple-400/35 bg-purple-500/12 px-2.5 py-0.5 font-mono text-xs font-bold text-purple-200">
                35.844 formasi
              </span>
            </div>
            <div className="mt-4 space-y-2.5">
              {otherSectors.map((row) => (
                <div
                  key={row.sector}
                  className="flex items-start justify-between gap-3 rounded-xl border border-white/[0.06] bg-[#0B0C10] px-3.5 py-2.5"
                >
                  <div>
                    <div className="text-xs font-semibold text-white">{row.sector}</div>
                    <div className="mt-0.5 text-[11px] text-[#8A8A9A]">{row.agencies}</div>
                  </div>
                  <span className="shrink-0 font-mono text-xs font-bold text-[#7DE2FF]">
                    {row.quota.toLocaleString("id-ID")}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Official Schedule & Wave 2027 Pemda Info */}
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Timeline */}
          <div className="rounded-3xl border border-white/[0.08] bg-[#121216] p-6 lg:col-span-7">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#7DE2FF]">
              <CalendarClock className="h-4 w-4" />
              {CPNS_CYCLE_INFO.regulationSchedule}
            </div>
            <h2 className="mt-2 text-xl font-bold text-white">
              Jadwal Resmi Seleksi CPNS 2026–2027
            </h2>

            <ol className="mt-5 space-y-2.5">
              {CPNS_TIMELINE_2026_2027.map((step, i) => (
                <li
                  key={step.stage}
                  className={`flex flex-col justify-between gap-1 rounded-xl border px-4 py-3 sm:flex-row sm:items-center ${
                    step.highlight
                      ? "border-[#00D2FF]/45 bg-[#00D2FF]/10"
                      : "border-white/[0.06] bg-[#0B0C10]"
                  }`}
                >
                  <div className="flex items-center gap-2.5 text-xs font-semibold text-white">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-white/[0.07] font-mono text-[10px] text-[#9A9AA8]">
                      {i + 1}
                    </span>
                    {step.stage}
                  </div>
                  <span
                    className={`font-mono text-xs font-bold ${
                      step.highlight ? "text-[#7DE2FF]" : "text-[#B8B8C8]"
                    }`}
                  >
                    {step.date}
                  </span>
                </li>
              ))}
            </ol>
          </div>

          {/* Wave 2027 Pemda + KepmenPANRB 674/2026 Changes */}
          <div className="space-y-6 lg:col-span-5">
            <div className="rounded-3xl border border-amber-500/30 bg-amber-500/[0.06] p-6">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-300">
                <AlertCircle className="h-4 w-4" />
                Bagaimana dengan Formasi Pemda 2027?
              </div>
              <p className="mt-2.5 text-xs leading-relaxed text-[#E4DFD3] sm:text-[13px]">
                {CPNS_CYCLE_INFO.wave2027Note}
              </p>
              <ul className="mt-3.5 space-y-1.5 text-xs text-[#D6D2C8]">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-300" />
                  <span>
                    Fokus kebijakan ASN 2027: penataan Guru Non-ASN/PPPK (cut-off Dapodik Des 2024),
                    Tenaga Kesehatan/Medis &amp; PPPK paruh waktu.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-300" />
                  <span>
                    Belum ada pembukaan pendaftaran resmi Pemda 2027 di SSCASN — waspadai link
                    hoaks di luar <strong className="text-white">sscasn.bkn.go.id</strong>.
                  </span>
                </li>
              </ul>
            </div>

            <div className="rounded-3xl border border-[#00D2FF]/25 bg-[#12151E] p-6">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#7DE2FF]">
                <ShieldCheck className="h-4 w-4" />
                Update Kisi-Kisi KepmenPANRB 674/2026
              </div>
              <ul className="mt-3 space-y-2 text-xs leading-relaxed text-[#C8D0DC]">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  <span>
                    <strong className="text-white">TIU Terbaru:</strong> Analogi Kata &amp;
                    Ketidaksamaan Gambar digantikan oleh{" "}
                    <strong className="text-[#7DE2FF]">Penalaran Induktif</strong> &amp;{" "}
                    <strong className="text-[#7DE2FF]">Penalaran Matriks</strong>; Perbandingan
                    Kuantitatif diperluas menjadi 2–3 data.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  <span>
                    <strong className="text-white">TKP Terbaru:</strong> Penekanan khusus pada{" "}
                    <strong className="text-[#7DE2FF]">Adaptasi Perkembangan TIK</strong> (SPBE/INA
                    Digital, etika AI, mitigasi phishing/deepfake &amp; perlindungan data pribadi).
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  <span>
                    <strong className="text-white">Passing Grade Tetap:</strong> Umum TWK 65, TIU
                    80, TKP 166 (100 mnt; netra 130 mnt). Cumlaude/Diaspora ≥ 311 (TIU ≥ 85),
                    Disabilitas/Papua ≥ 286 (TIU ≥ 60).
                  </span>
                </li>
              </ul>
              <Link
                href="/belajar/kisi-kisi-passing-grade-skd-cpns-2027"
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#7DE2FF] hover:underline"
              >
                Baca Panduan Lengkap KepmenPANRB 674/2026
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </section>

        {/* Transparency Disclaimer */}
        <section className="flex items-start gap-3 rounded-2xl border border-white/[0.08] bg-[#111216] p-4 text-xs leading-relaxed text-[#8E8E9E]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#00D2FF]" />
          <p>
            <strong className="text-[#D4D4E0]">Catatan Transparansi Data:</strong> Angka kuota dan
            jadwal di halaman ini merujuk pada penetapan KemenPANRB (KepmenPANRB No. 674/2026),
            Surat Kepala BKN No. 9002/B-KS.04.01/SD/K/2026, serta rekapitulasi portal SSCASN.
            Kualifikasi jurusan spesifik, syarat IPK, batas usia jabatan khusus, dan penempatan
            final sepenuhnya mengikuti dokumen PDF pengumuman resmi masing-masing instansi di{" "}
            <a
              href={CPNS_CYCLE_INFO.sscasnUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#7DE2FF] underline"
            >
              sscasn.bkn.go.id
            </a>
            .
          </p>
        </section>
      </main>

      <FinalCtaAndFooter />
    </div>
  );
}
