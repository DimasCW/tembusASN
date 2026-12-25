"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  ExternalLink,
  GraduationCap,
  Landmark,
  RefreshCw,
  Search,
  ShieldCheck,
  Target,
} from "lucide-react";
import {
  AGENCY_PRESETS,
  CPNS_CYCLE_INFO,
  loadTargetAgency,
  saveTargetAgency,
  type EducationLevel,
} from "@/lib/learning/target-agency";

type CategoryFilter = "semua_aktif" | "kementerian" | "lembaga" | "persiapan_2027" | "semua";
type EduFilter = "ALL" | EducationLevel;

function subscribeTargetAgency(onStoreChange: () => void) {
  window.addEventListener("tembusasn-target-agency-updated", onStoreChange);
  window.addEventListener("storage", onStoreChange);
  return () => {
    window.removeEventListener("tembusasn-target-agency-updated", onStoreChange);
    window.removeEventListener("storage", onStoreChange);
  };
}

export function FormasiExplorer() {
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>("semua_aktif");
  const [eduFilter, setEduFilter] = useState<EduFilter>("ALL");
  const savedPresetId = useSyncExternalStore(
    subscribeTargetAgency,
    () => loadTargetAgency().presetId,
    () => null
  );
  const [justSavedId, setJustSavedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return AGENCY_PRESETS.filter((item) => {
      if (categoryFilter === "semua_aktif" && item.status !== "aktif_2026_2027") return false;
      if (categoryFilter === "kementerian" && item.category !== "kementerian") return false;
      if (categoryFilter === "lembaga" && item.category !== "lembaga") return false;
      if (categoryFilter === "persiapan_2027" && item.category !== "persiapan_2027") return false;
      if (eduFilter !== "ALL" && !item.educationLevels.includes(eduFilter)) return false;

      if (!q) return true;
      const haystack = [
        item.name,
        item.shortName,
        item.sector,
        item.note,
        item.replacesOldName ?? "",
        ...item.educationLevels,
        ...item.keyPositions,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [categoryFilter, eduFilter, query]);

  function handleSetTarget(id: string, name: string, targetScore: number) {
    saveTargetAgency({ presetId: id, name, targetScore });
    setJustSavedId(id);
    setTimeout(() => {
      setJustSavedId((curr) => (curr === id ? null : curr));
    }, 2500);
  }

  return (
    <section id="direktori-instansi" className="space-y-5">
      {/* Search & Filters */}
      <div className="rounded-2xl border border-white/[0.08] bg-[#121216] p-4 sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#787888]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari instansi (Kemenhut, Kemenimipas, BGN...), nama lama (Kemenkumham/Kemendikbud), atau jabatan (Polhut, Guru, Auditor, Jaksa)..."
              className="w-full rounded-xl border border-white/[0.1] bg-[#0B0C11] py-2.5 pl-10 pr-4 text-xs text-white placeholder:text-[#6C6C7C] focus:border-[#00D2FF]/60 focus:outline-none sm:text-sm"
            />
          </div>

          <a
            href={CPNS_CYCLE_INFO.sscasnUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-[#00D2FF]/35 bg-[#00D2FF]/10 px-4 py-2.5 text-xs font-semibold text-[#7DE2FF] transition-colors hover:bg-[#00D2FF]/20"
          >
            Cek Formasi Live SSCASN
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>

        <div className="mt-4 flex flex-col gap-3 border-t border-white/[0.06] pt-4 sm:flex-row sm:items-center sm:justify-between">
          {/* Category Pills */}
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: "semua_aktif", label: "24 Instansi Aktif 2026–2027" },
                { id: "kementerian", label: "15 Kementerian" },
                { id: "lembaga", label: "9 Lembaga / Badan" },
                { id: "persiapan_2027", label: "Pemda & Persiapan 2027" },
                { id: "semua", label: "Semua (27)" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCategoryFilter(tab.id)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-all ${
                  categoryFilter === tab.id
                    ? "border-[#00D2FF]/50 bg-[#00D2FF]/15 text-[#7DE2FF]"
                    : "border-white/[0.08] bg-white/[0.02] text-[#9A9AA8] hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Education Level Pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 inline-flex items-center gap-1 text-[11px] font-medium text-[#7E7E8E]">
              <GraduationCap className="h-3.5 w-3.5" />
              Jenjang:
            </span>
            {(["ALL", "SMA/SMK", "D-III", "D-IV/S-1", "S-2/Profesi"] as const).map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setEduFilter(lvl)}
                className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-all ${
                  eduFilter === lvl
                    ? "border-purple-400/50 bg-purple-500/15 text-purple-200"
                    : "border-white/[0.08] bg-white/[0.02] text-[#9A9AA8] hover:text-white"
                }`}
              >
                {lvl === "ALL" ? "Semua" : lvl}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Result Counter */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#8E8E9E]">
        <span>
          Menampilkan <strong className="text-white">{filtered.length}</strong> instansi sesuai
          filter
        </span>
        {(query || categoryFilter !== "semua_aktif" || eduFilter !== "ALL") && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setCategoryFilter("semua_aktif");
              setEduFilter("ALL");
            }}
            className="inline-flex items-center gap-1 text-[#7DE2FF] hover:underline"
          >
            <RefreshCw className="h-3 w-3" />
            Reset filter
          </button>
        )}
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {filtered.map((item) => {
          const isSelected = savedPresetId === item.id;
          const isJustSaved = justSavedId === item.id;
          const Icon =
            item.category === "kementerian"
              ? Landmark
              : item.category === "lembaga"
                ? ShieldCheck
                : Building2;

          return (
            <article
              key={item.id}
              className={`flex flex-col justify-between rounded-2xl border p-5 transition-all ${
                isSelected
                  ? "border-[#00D2FF]/50 bg-[#111924]"
                  : "border-white/[0.08] bg-[#121216] hover:border-white/[0.16]"
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span
                      className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border ${
                        item.status === "aktif_2026_2027"
                          ? "border-[#00D2FF]/30 bg-[#00D2FF]/10 text-[#7DE2FF]"
                          : "border-amber-400/30 bg-amber-500/10 text-amber-300"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="rounded-md border border-white/[0.08] bg-white/[0.03] px-2 py-0.5 text-[10.5px] font-medium text-[#A4A4B4]">
                      {item.sector}
                    </span>
                  </div>

                  <span
                    className={`shrink-0 rounded-full px-2.5 py-0.5 font-mono text-[11px] font-bold ${
                      item.status === "aktif_2026_2027"
                        ? "border border-emerald-500/35 bg-emerald-500/12 text-emerald-300"
                        : "border border-amber-500/35 bg-amber-500/12 text-amber-300"
                    }`}
                  >
                    {item.quotaLabel}
                  </span>
                </div>

                <h3 className="mt-3 text-base font-bold leading-snug text-white">{item.name}</h3>

                {item.replacesOldName && (
                  <p className="mt-1 text-[11px] font-medium text-purple-300/90">
                    Nomenklatur baru • Pemekaran dari {item.replacesOldName}
                  </p>
                )}

                <p className="mt-2 text-xs leading-relaxed text-[#9A9AA8]">{item.note}</p>

                {/* Education Badges */}
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {item.educationLevels.map((lvl) => (
                    <span
                      key={lvl}
                      className="rounded-md border border-white/[0.08] bg-white/[0.03] px-2 py-0.5 text-[10.5px] font-semibold text-[#D4D4E0]"
                    >
                      {lvl}
                    </span>
                  ))}
                  <span className="rounded-md border border-[#00D2FF]/25 bg-[#00D2FF]/10 px-2 py-0.5 font-mono text-[10.5px] font-bold text-[#7DE2FF]">
                    Target Aman SKD: {item.targetScore}+
                  </span>
                </div>

                {/* Key Positions */}
                <div className="mt-3.5 rounded-xl border border-white/[0.06] bg-[#0B0C10] p-3">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-[#7A7A8B]">
                    Formasi &amp; Jabatan Utama
                  </div>
                  <ul className="mt-1.5 space-y-1 text-xs text-[#C8C8D4]">
                    {item.keyPositions.map((pos) => (
                      <li key={pos} className="flex items-start gap-1.5">
                        <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#00D2FF]" />
                        <span>{pos}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Action Bar */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.07] pt-3.5">
                <button
                  type="button"
                  onClick={() => handleSetTarget(item.id, item.name, item.targetScore)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-all ${
                    isSelected
                      ? "border border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                      : "border border-white/[0.12] bg-white/[0.04] text-white hover:border-[#00D2FF]/45 hover:text-[#7DE2FF]"
                  }`}
                >
                  {isSelected ? (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {isJustSaved ? "Tersimpan ke Dashboard!" : "Target Aktifmu"}
                    </>
                  ) : (
                    <>
                      <Target className="h-3.5 w-3.5 text-[#00D2FF]" />
                      Set Jadi Targetku
                    </>
                  )}
                </button>

                <Link
                  href="/dashboard/packages"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#7DE2FF] hover:underline"
                >
                  Latihan CAT Gratis
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </article>
          );
        })}

        {filtered.length === 0 && (
          <div className="col-span-full rounded-2xl border border-dashed border-white/[0.12] bg-[#121216] px-6 py-12 text-center">
            <p className="text-sm font-semibold text-white">
              Tidak ada instansi yang cocok dengan kata kunci tersebut.
            </p>
            <p className="mt-1 text-xs text-[#8E8E9E]">
              Coba kata kunci lain seperti Kemenhut, Kemenimipas, Polhut, Guru, Auditor, atau klik
              &ldquo;Semua (27)&rdquo;.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
