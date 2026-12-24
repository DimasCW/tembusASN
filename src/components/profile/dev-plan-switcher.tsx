"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { FlaskConical, Loader2 } from "lucide-react";
import type { PlanType } from "@/lib/config";

interface DevPlanSwitcherProps {
  currentPlan: PlanType;
}

export function DevPlanSwitcher({ currentPlan }: DevPlanSwitcherProps) {
  const router = useRouter();
  const [loadingPlan, setLoadingPlan] = useState<PlanType | null>(null);

  async function switchPlan(plan: PlanType) {
    setLoadingPlan(plan);
    await fetch("/api/dev/switch-plan", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ plan }),
    });
    setLoadingPlan(null);
    router.refresh();
  }

  return (
    <div className="rounded-2xl border border-amber-500/25 bg-amber-500/[0.06] p-5">
      <div className="flex items-center gap-2 text-xs font-semibold text-amber-200">
        <FlaskConical className="h-4 w-4" />
        Simulator Status Akun (Khusus Mode Dev Lokal)
      </div>
      <p className="mt-1 text-xs leading-relaxed text-amber-100/75">
        Gunakan tombol di bawah untuk menguji langsung perbedaan tampilan{" "}
        <strong>Akun Reguler</strong> (pembahasan 100% terkunci di server) vs{" "}
        <strong>Akses Penuh</strong> (semua paket &amp; pembahasan terbuka).
      </p>

      <div className="mt-4 flex flex-wrap gap-2">
        {(
          [
            { id: "free", label: "Reguler (Gratis)" },
            { id: "yearly", label: "Akses 1 Tahun (15rb)" },
            { id: "lifetime", label: "Akses Selamanya (35rb)" },
          ] as const
        ).map((item) => {
          const active = currentPlan === item.id;
          return (
            <button
              key={item.id}
              type="button"
              disabled={loadingPlan !== null}
              onClick={() => void switchPlan(item.id)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all ${
                active
                  ? "border-[#00D2FF]/50 bg-[#00D2FF]/15 text-[#7DE2FF]"
                  : "border-white/[0.1] bg-[#0B0B0E] text-[#C8C8D4] hover:border-white/[0.2] hover:text-white"
              }`}
            >
              {loadingPlan === item.id && <Loader2 className="h-3 w-3 animate-spin" />}
              {item.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
