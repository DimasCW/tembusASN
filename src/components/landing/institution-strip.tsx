"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BarChart3,
  Briefcase,
  Building2,
  GraduationCap,
  HeartPulse,
  Landmark,
  Scale,
  Shield,
  Trees,
  Utensils,
} from "lucide-react";

const targetInstitutions = [
  { name: "Kemenhut (70.000)", icon: Trees },
  { name: "Kemenkes (12.612)", icon: HeartPulse },
  { name: "Kemenimipas (10.629)", icon: Shield },
  { name: "Kemdiktisaintek (10.456)", icon: GraduationCap },
  { name: "BPS (7.285)", icon: BarChart3 },
  { name: "Mahkamah Agung (4.430)", icon: Scale },
  { name: "Kemendikdasmen (3.187)", icon: GraduationCap },
  { name: "Kemenkeu (1.915)", icon: Landmark },
  { name: "Kejaksaan RI (1.660)", icon: Shield },
  { name: "Badan Gizi Nasional (1.618)", icon: Utensils },
  { name: "Kemenkum & KemenHAM", icon: Briefcase },
  { name: "BPKP • BPK • Persiapan Pemda 2027", icon: Building2 },
];

const realStats = [
  { value: "6.930", label: "Soal Super & Ultra HOTS (63 Paket: 30 Gratis + 33 VIP)" },
  { value: "378", label: "TIU Figural & Matriks 3×3 Opsi Gambar A–E" },
  { value: "930+", label: "Diagram Visual Pembahasan" },
  { value: "154.052", label: "Formasi CPNS 2026–2027 (24 Instansi)" },
];

export function InstitutionStrip() {
  return (
    <section className="border-y border-white/[0.06] bg-[#0C0C0F]/70 py-10">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Concrete Product Proof Strip (Authority via Real Numbers) */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.45 }}
          className="grid grid-cols-2 gap-3 pb-8 sm:grid-cols-4 sm:gap-4"
        >
          {realStats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl border border-white/[0.06] bg-white/[0.015] px-4 py-3.5 text-center"
            >
              <div className="font-mono text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                {stat.value}
              </div>
              <div className="mt-1 text-[11px] font-medium text-[#8C8C9A] sm:text-xs">
                {stat.label}
              </div>
            </div>
          ))}
        </motion.div>

        <div className="border-t border-white/[0.05] pt-7">
          <div className="flex flex-col items-center justify-center gap-2 text-center sm:flex-row sm:gap-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#787886]">
              Selaras KepmenPANRB 674/2026 untuk 24 Instansi Pusat CPNS 2026–2027 &amp; Persiapan
              Pemda 2027
            </p>
            <Link
              href="/formasi"
              className="inline-flex items-center gap-1 rounded-full border border-[#00D2FF]/35 bg-[#00D2FF]/10 px-3 py-1 text-[11px] font-semibold text-[#7DE2FF] transition-colors hover:bg-[#00D2FF]/20"
            >
              Cek 24 Instansi &amp; Kuota
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.45 }}
            className="mt-5 flex flex-wrap items-center justify-center gap-2"
          >
            {targetInstitutions.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.name}
                  href="/formasi"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/[0.05] bg-white/[0.015] px-3.5 py-2 text-[#888898] opacity-90 transition-all hover:border-[#00D2FF]/30 hover:text-[#E4E4F0] hover:opacity-100"
                >
                  <Icon className="h-3.5 w-3.5 shrink-0 text-[#00D2FF]/70" />
                  <span className="whitespace-nowrap text-xs font-medium">{item.name}</span>
                </Link>
              );
            })}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
