"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";

const realStats = [
  { value: "6.930", label: "Soal SKD lintas edisi (3 paket gratis + 60 paket Premium)" },
  { value: "378", label: "Soal figural bergambar A–E yang bisa di-zoom di HP" },
  { value: "930+", label: "Diagram ilustrasi bantu paham di pembahasan" },
  { value: "24", label: "Data kuota instansi pusat CPNS 2026–2027" },
];

const targetInstitutions = [
  "Kemenhut (70.000)",
  "Kemenkes (12.612)",
  "Kemenimipas (10.629)",
  "Kemdiktisaintek (10.456)",
  "BPS (7.285)",
  "Mahkamah Agung (4.430)",
  "Kemendikdasmen (3.187)",
  "Kemenkeu (1.915)",
  "Kejaksaan RI (1.660)",
  "Badan Gizi Nasional (1.618)",
  "Kemenkum & KemenHAM",
  "BPKP · BPK · Pemda 2027",
];

export function InstitutionStrip() {
  return (
    <section className="border-y border-slate-200 bg-slate-50 py-10 dark:border-white/[0.08] dark:bg-[#10141D]">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-6 pb-8 sm:grid-cols-4 sm:gap-8">
          {realStats.map((stat) => (
            <div key={stat.label} className="border-l-2 border-[#1D4ED8] pl-4 dark:border-[#3B82F6]">
              <div className="font-mono text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl dark:text-white">
                {stat.value}
              </div>
              <p className="mt-1 text-xs leading-snug text-slate-600 dark:text-slate-400">
                {stat.label}
              </p>
            </div>
          ))}
        </div>

        <div className="border-t border-slate-200 pt-6 dark:border-white/[0.08]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
              Sudah disiapkan untuk target instansi pusat CPNS 2026–2027 &amp; persiapan Pemda:
            </p>
            <Link
              href="/formasi"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#1D4ED8] hover:underline dark:text-[#60A5FA]"
            >
              Lihat detail 24 instansi &amp; kuota
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {targetInstitutions.map((name) => (
              <Link
                key={name}
                href="/formasi"
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-[#1D4ED8]/40 hover:text-[#1D4ED8] dark:border-white/[0.08] dark:bg-[#161C27] dark:text-slate-300 dark:hover:border-[#60A5FA]/40 dark:hover:text-[#60A5FA]"
              >
                {name}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
