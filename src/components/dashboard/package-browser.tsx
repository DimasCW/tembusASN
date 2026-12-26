"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Clock,
  Crown,
  LayoutGrid,
  List,
  Lock,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import { hasFreeExplanationAccess } from "@/lib/config";
import type { DashboardPackageItem } from "@/lib/dashboard/get-dashboard-context";

interface PackageBrowserProps {
  packages: DashboardPackageItem[];
  isPremium: boolean;
  initialYear?: number | "all";
  initialAccess?: "all" | "free" | "soal_gratis" | "vip" | "locked";
  defaultView?: "grid" | "list";
  pageSize?: number;
}

export function PackageBrowser({
  packages,
  isPremium,
  initialYear = "all",
  initialAccess = "all",
  defaultView = "list",
  pageSize = 10,
}: PackageBrowserProps) {
  const [query, setQuery] = useState("");
  const [selectedYear, setSelectedYear] = useState<number | "all">(initialYear);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [accessFilter, setAccessFilter] = useState<"all" | "free" | "soal_gratis" | "vip">(
    initialAccess === "locked" ? "vip" : initialAccess
  );
  const [viewMode, setViewMode] = useState<"grid" | "list">(defaultView);
  const [page, setPage] = useState(1);

  const years = useMemo(
    () =>
      Array.from(new Set(packages.map((p) => p.edition_year))).sort((a, b) => b - a),
    [packages]
  );

  const categories = useMemo(
    () => Array.from(new Set(packages.map((p) => p.category))).sort(),
    [packages]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return packages.filter((pkg) => {
      if (selectedYear !== "all" && pkg.edition_year !== selectedYear) return false;
      if (selectedCategory !== "all" && pkg.category !== selectedCategory) return false;
      if (accessFilter === "free" && !hasFreeExplanationAccess(pkg.slug)) return false;
      if (accessFilter === "soal_gratis" && (!pkg.is_free || hasFreeExplanationAccess(pkg.slug))) {
        return false;
      }
      if (accessFilter === "vip" && pkg.is_free) return false;
      if (q) {
        const haystack = `${pkg.title} ${pkg.description} ${pkg.category} ${pkg.edition_year}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [packages, query, selectedYear, selectedCategory, accessFilter]);

  const vipCount = useMemo(() => packages.filter((p) => !p.is_free).length, [packages]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const visiblePackages = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  function resetPage() {
    setPage(1);
  }

  return (
    <div className="space-y-5">
      {/* Filter & Search Toolbar */}
      <div className="rounded-2xl border border-white/[0.08] bg-[#121215] p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#686876]" />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                resetPage();
              }}
              placeholder="Cari judul paket, kategori (HOTS, Akbar, Reguler), atau tahun CPNS..."
              className="w-full rounded-xl border border-white/[0.09] bg-[#0B0B0E] py-2.5 pr-4 pl-10 text-sm text-white placeholder-[#5C5C6A] outline-none transition-colors focus:border-[#00D2FF]/50"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Category Select */}
            <div className="relative inline-flex items-center">
              <SlidersHorizontal className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-[#7A7A88]" />
              <select
                aria-label="Filter kategori paket"
                value={selectedCategory}
                onChange={(e) => {
                  setSelectedCategory(e.target.value);
                  resetPage();
                }}
                className="rounded-xl border border-white/[0.09] bg-[#0B0B0E] py-2.5 pr-7 pl-8 text-xs font-medium text-[#D4D4E0] outline-none focus:border-[#00D2FF]/50"
              >
                <option value="all">Semua Kategori</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {/* Access Filter */}
            <div className="inline-flex flex-wrap rounded-xl border border-white/[0.08] bg-[#0B0B0E] p-1 text-xs">
              {[
                { id: "all", label: "Semua" },
                { id: "free", label: "+ Pembahasan Gratis" },
                { id: "soal_gratis", label: "Soal Gratis" },
                ...(vipCount > 0 ? [{ id: "vip", label: `Eksklusif VIP (${vipCount})` }] : []),
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setAccessFilter(opt.id as "all" | "free" | "soal_gratis" | "vip");
                    resetPage();
                  }}
                  className={`rounded-lg px-2.5 py-1.5 font-medium transition-colors ${
                    accessFilter === opt.id
                      ? opt.id === "vip"
                        ? "bg-amber-500/20 text-amber-200"
                        : "bg-white/[0.1] text-white"
                      : "text-[#8C8C9A] hover:text-white"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {/* List vs Grid Toggle */}
            <div className="inline-flex rounded-xl border border-white/[0.08] bg-[#0B0B0E] p-1">
              <button
                type="button"
                onClick={() => setViewMode("list")}
                title="Tampilan daftar ringkas"
                aria-label="Tampilan daftar ringkas"
                className={`rounded-lg p-1.5 transition-colors ${
                  viewMode === "list"
                    ? "bg-[#00D2FF]/15 text-[#7DE2FF]"
                    : "text-[#8C8C9A] hover:text-white"
                }`}
              >
                <List className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                title="Tampilan kartu grid"
                aria-label="Tampilan kartu grid"
                className={`rounded-lg p-1.5 transition-colors ${
                  viewMode === "grid"
                    ? "bg-[#00D2FF]/15 text-[#7DE2FF]"
                    : "text-[#8C8C9A] hover:text-white"
                }`}
              >
                <LayoutGrid className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Multi-Year Edition Tabs */}
        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] pt-3.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setSelectedYear("all");
                resetPage();
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                selectedYear === "all"
                  ? "border border-[#00D2FF]/35 bg-[#00D2FF]/15 text-[#7DE2FF]"
                  : "border border-white/[0.07] bg-white/[0.02] text-[#9A9AA6] hover:text-white"
              }`}
            >
              Semua Edisi ({packages.length})
            </button>
            {years.map((year) => {
              const count = packages.filter((p) => p.edition_year === year).length;
              return (
                <button
                  key={year}
                  type="button"
                  onClick={() => {
                    setSelectedYear(year);
                    resetPage();
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                    selectedYear === year
                      ? "border border-[#00D2FF]/35 bg-[#00D2FF]/15 text-[#7DE2FF]"
                      : "border border-white/[0.07] bg-white/[0.02] text-[#9A9AA6] hover:text-white"
                  }`}
                >
                  <Calendar className="h-3 w-3" />
                  CPNS {year}
                  <span className="font-mono text-[10px] opacity-75">({count})</span>
                </button>
              );
            })}
          </div>

          <span className="text-xs text-[#7A7A88]">
            Menampilkan <strong className="text-white">{filtered.length}</strong> paket
          </span>
        </div>
      </div>

      {/* Empty Result: bedakan antara database masih 0 paket vs hasil filter kosong */}
      {packages.length === 0 ? (
        <div className="rounded-2xl border border-white/[0.08] bg-[#121215] px-6 py-14 text-center">
          <p className="text-sm font-semibold text-white">
            Belum ada paket tryout yang dipublikasikan
          </p>
          <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-[#8C8C9A]">
            Paket Tryout SKD akan segera tampil di sini setelah dipublikasikan oleh pengelola
            melalui Admin Studio.
          </p>
        </div>
      ) : visiblePackages.length === 0 ? (
        <div className="rounded-2xl border border-white/[0.08] bg-[#121215] px-6 py-14 text-center">
          <p className="text-sm font-semibold text-white">Tidak ada paket yang cocok</p>
          <p className="mt-1 text-xs text-[#8C8C9A]">
            Coba ubah kata kunci pencarian atau pilih filter edisi tahun lain.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setSelectedYear("all");
              setSelectedCategory("all");
              setAccessFilter("all");
              setPage(1);
            }}
            className="mt-4 rounded-lg border border-white/[0.12] bg-white/[0.04] px-4 py-2 text-xs font-semibold text-white hover:bg-white/[0.08]"
          >
            Reset Filter
          </button>
        </div>
      ) : viewMode === "list" ? (
        /* Scalable Compact List View — Ideal for 20-100+ Packages */
        <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#121215]">
          <div className="hidden grid-cols-12 gap-4 border-b border-white/[0.08] bg-[#0E0E12] px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-[#727280] md:grid">
            <div className="col-span-5">Paket Tryout SKD</div>
            <div className="col-span-2">Edisi &amp; Kategori</div>
            <div className="col-span-3">Format &amp; Passing Grade</div>
            <div className="col-span-2 text-right">Aksi</div>
          </div>

          <div className="divide-y divide-white/[0.06]">
            {visiblePackages.map((pkg) => {
              const canAccess = pkg.is_free || isPremium;
              const freeExplain = hasFreeExplanationAccess(pkg.slug);
              return (
                <div
                  key={pkg.id}
                  className="grid grid-cols-1 items-center gap-4 px-5 py-4 transition-colors hover:bg-white/[0.025] md:grid-cols-12"
                >
                  <div className="md:col-span-5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                          freeExplain
                            ? "border-emerald-500/35 bg-emerald-500/15 text-emerald-300"
                            : pkg.is_free
                              ? "border-[#00D2FF]/30 bg-[#00D2FF]/10 text-[#7DE2FF]"
                              : "border-amber-400/35 bg-amber-500/15 text-amber-200"
                        }`}
                      >
                        {!pkg.is_free && <Crown className="h-2.5 w-2.5" />}
                        {freeExplain
                          ? "Gratis + Pembahasan"
                          : pkg.is_free
                            ? "Soal Gratis"
                            : "Eksklusif VIP"}
                      </span>
                      <h3 className="text-sm font-semibold text-white">{pkg.title}</h3>
                    </div>
                    <p className="mt-1 line-clamp-1 text-xs text-[#8E8E9E]">{pkg.description}</p>
                  </div>

                  <div className="flex items-center gap-2 md:col-span-2 md:flex-col md:items-start md:gap-1">
                    <span className="inline-flex items-center gap-1 rounded-md border border-[#00D2FF]/20 bg-[#00D2FF]/10 px-2 py-0.5 font-mono text-[11px] font-semibold text-[#7DE2FF]">
                      CPNS {pkg.edition_year}
                    </span>
                    <span className="text-xs text-[#9A9AA6]">{pkg.category}</span>
                  </div>

                  <div className="md:col-span-3">
                    <div className="flex items-center gap-1.5 text-xs text-[#D0D0DC]">
                      <Clock className="h-3.5 w-3.5 text-[#7A7A88]" />
                      <span>
                        {pkg.total_questions} Soal • {pkg.duration_minutes} Menit
                      </span>
                    </div>
                    <div className="mt-1 text-[11px] text-[#787886]">
                      PG: TWK {pkg.pg_twk} • TIU {pkg.pg_tiu} • TKP {pkg.pg_tkp}
                    </div>
                  </div>

                  <div className="flex md:col-span-2 md:justify-end">
                    {canAccess ? (
                      <Link
                        href={`/tryout/${pkg.slug}`}
                        className="btn-glow inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#00D2FF] to-[#3B82F6] px-3.5 py-2 text-xs font-semibold text-[#06090F] transition-all hover:brightness-110"
                      >
                        Mulai Tryout
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    ) : (
                      <Link
                        href="/pricing"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/35 bg-amber-500/15 px-3 py-2 text-xs font-semibold text-amber-200 transition-colors hover:bg-amber-500/25"
                      >
                        <Lock className="h-3.5 w-3.5 text-amber-300" />
                        Buka VIP
                      </Link>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* Grid View */
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {visiblePackages.map((pkg) => {
            const canAccess = pkg.is_free || isPremium;
            const freeExplain = hasFreeExplanationAccess(pkg.slug);
            return (
              <div
                key={pkg.id}
                className={`glass-card flex flex-col justify-between rounded-2xl p-5 ${
                  freeExplain && !isPremium
                    ? "border-emerald-500/30 bg-gradient-to-b from-[#111D1B] to-[#121215]"
                    : ""
                }`}
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                          freeExplain
                            ? "border-emerald-500/35 bg-emerald-500/15 text-emerald-300"
                            : pkg.is_free
                              ? "border-[#00D2FF]/30 bg-[#00D2FF]/10 text-[#7DE2FF]"
                              : "border-amber-400/35 bg-amber-500/15 text-amber-200"
                        }`}
                      >
                        {!pkg.is_free && <Crown className="h-3 w-3" />}
                        {freeExplain
                          ? "Gratis + Pembahasan"
                          : pkg.is_free
                            ? "Soal Gratis"
                            : "Eksklusif VIP"}
                      </span>
                      <span className="rounded-md border border-[#00D2FF]/20 bg-[#00D2FF]/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#7DE2FF]">
                        CPNS {pkg.edition_year}
                      </span>
                    </div>

                    <span className="text-[11px] text-[#8C8C9A]">{pkg.category}</span>
                  </div>

                  <h3 className="mt-3.5 text-base font-semibold text-white">{pkg.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#9A9AA6]">
                    {pkg.description}
                  </p>

                  <div className="mt-4 flex flex-wrap items-center gap-2 text-[11px] text-[#B4B4C2]">
                    <span className="inline-flex items-center gap-1 rounded-md border border-white/[0.07] bg-white/[0.03] px-2 py-1">
                      <Clock className="h-3 w-3 text-[#00D2FF]" />
                      {pkg.duration_minutes}m • {pkg.total_questions} Soal
                    </span>
                    <span className="rounded-md border border-white/[0.07] bg-white/[0.03] px-2 py-1">
                      PG {pkg.pg_twk}/{pkg.pg_tiu}/{pkg.pg_tkp}
                    </span>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-white/[0.07] pt-4">
                  <span className="text-[11px] text-[#7A7A88]">
                    {isPremium || freeExplain
                      ? "Termasuk kunci & pembahasan lengkap"
                      : pkg.is_free
                        ? "Soal gratis • Pembahasan Akses Penuh"
                        : "Tersedia dengan Akses Penuh"}
                  </span>

                  {canAccess ? (
                    <Link
                      href={`/tryout/${pkg.slug}`}
                      className="btn-glow inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#00D2FF] to-[#3B82F6] px-3.5 py-2 text-xs font-semibold text-[#06090F] transition-all hover:brightness-110"
                    >
                      Mulai Tryout
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  ) : (
                    <Link
                      href="/pricing"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/35 bg-amber-500/15 px-3 py-2 text-xs font-semibold text-amber-200 transition-colors hover:bg-amber-500/25"
                    >
                      <Lock className="h-3.5 w-3.5 text-amber-300" />
                      Buka VIP
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination when package count exceeds pageSize */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-[#121215] px-4 py-3 text-xs text-[#9A9AA6]">
          <span>
            Halaman <strong className="text-white">{safePage}</strong> dari{" "}
            <strong className="text-white">{totalPages}</strong>
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center gap-1 rounded-lg border border-white/[0.1] bg-white/[0.03] px-3 py-1.5 font-medium text-white disabled:opacity-40"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Sebelumnya
            </button>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex items-center gap-1 rounded-lg border border-white/[0.1] bg-white/[0.03] px-3 py-1.5 font-medium text-white disabled:opacity-40"
            >
              Berikutnya
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
