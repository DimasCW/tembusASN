"use client";

import { motion } from "framer-motion";
import { Building2, Landmark, Scale, GraduationCap, Shield, Briefcase } from "lucide-react";

const targetInstitutions = [
  { name: "Kementerian Keuangan", icon: Landmark },
  { name: "Kemenkumham", icon: Scale },
  { name: "Kejaksaan RI", icon: Shield },
  { name: "Kemendikbudristek", icon: GraduationCap },
  { name: "Kementerian Pusat", icon: Briefcase },
  { name: "Pemerintah Daerah", icon: Building2 },
];

const realStats = [
  { value: "3.300", label: "Soal Super HOTS (30 Paket: 2026 & 2027)" },
  { value: "180", label: "TIU Figural Opsi Gambar A–E" },
  { value: "547", label: "Diagram Visual Pembahasan" },
  { value: "100%", label: "Dilengkapi Video YouTube" },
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
          <p className="text-center text-[11px] font-semibold uppercase tracking-[0.2em] text-[#6E6E7C]">
            Selaras standar CAT BKN untuk formasi instansi pusat &amp; daerah
          </p>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.45 }}
            className="mt-5 flex flex-wrap items-center justify-center gap-2.5"
          >
            {targetInstitutions.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.name}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/[0.05] bg-white/[0.015] px-4 py-2.5 text-[#7C7C8B] opacity-80 transition-all hover:border-white/[0.12] hover:text-[#D2D2DC] hover:opacity-100"
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span className="whitespace-nowrap text-xs font-medium">{item.name}</span>
                </div>
              );
            })}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
