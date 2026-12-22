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

export function InstitutionStrip() {
  return (
    <section className="border-y border-white/[0.06] bg-[#0C0C0F]/60 py-10">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <p className="text-center text-[11px] font-semibold uppercase tracking-[0.2em] text-[#6E6E7C]">
          Dirancang untuk persiapan SKD CPNS di berbagai instansi pusat &amp; daerah
        </p>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.45 }}
          className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6"
        >
          {targetInstitutions.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.name}
                className="flex items-center justify-center gap-2 rounded-xl border border-white/[0.04] bg-white/[0.015] px-3 py-3 text-[#7C7C8B] opacity-75 transition-all hover:border-white/[0.1] hover:text-[#D2D2DC] hover:opacity-100"
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate text-xs font-medium">{item.name}</span>
              </div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
