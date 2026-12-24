"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Award,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Crown,
  Flame,
  Globe2,
  Layers,
  Medal,
  Search,
  Sparkles,
  Trophy,
  Users,
  XCircle,
} from "lucide-react";
import type {
  LeaderboardMode,
  LeaderboardScope,
  LeaderboardSnapshot,
} from "@/lib/exam/attempt-store";
import type { DashboardPackageItem } from "@/lib/dashboard/get-dashboard-context";

interface LeaderboardWorkspaceProps {
  snapshot: LeaderboardSnapshot;
  packages: DashboardPackageItem[];
  currentUserId: string;
}

const PAGE_SIZE = 25;

function shortPackageLabel(title: string): string {
  const beforeDash = title.split("—")[0]?.trim();
  return beforeDash || title;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

function formatWibDate(iso: string): string {
  try {
    return new Date(iso).toLocaleString("id-ID", {
      timeZone: "Asia/Jakarta",
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "-";
  }
}

export function LeaderboardWorkspace({
  snapshot,
  packages,
  currentUserId,
}: LeaderboardWorkspaceProps) {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [pgFilter, setPgFilter] = useState<"all" | "passed" | "failed">("all");
  const [page, setPage] = useState(1);

  const years = useMemo(
    () =>
      Array.from(new Set(packages.map((p) => p.edition_year))).sort((a, b) => b - a),
    [packages]
  );

  // Filter daftar dropdown paket berdasarkan tahun edisi yang sedang dilihat
  const [dropdownYear, setDropdownYear] = useState<number | "all">(
    snapshot.selectedYear
  );

  const filteredPackagesForSelect = useMemo(() => {
    const list =
      dropdownYear === "all"
        ? packages
        : packages.filter((p) => p.edition_year === dropdownYear);
    return list;
  }, [packages, dropdownYear]);

  // Paket-paket yang sudah memiliki peserta valid (> 0) untuk tombol pintas cepat
  const activePackagesWithParticipants = useMemo(() => {
    return packages
      .filter((p) => (snapshot.packageParticipantCounts[p.slug] ?? 0) > 0)
      .sort((a, b) => {
        const diff =
          (snapshot.packageParticipantCounts[b.slug] ?? 0) -
          (snapshot.packageParticipantCounts[a.slug] ?? 0);
        if (diff !== 0) return diff;
        if (b.edition_year !== a.edition_year) return b.edition_year - a.edition_year;
        return a.slug.localeCompare(b.slug);
      });
  }, [packages, snapshot.packageParticipantCounts]);

  function navigateTo(next: {
    scope?: LeaderboardScope;
    pkg?: string | null;
    year?: number | "all";
    mode?: LeaderboardMode;
  }) {
    const targetScope = next.scope ?? snapshot.scope;
    const targetMode = next.mode ?? snapshot.mode;
    const sp = new URLSearchParams();
    sp.set("scope", targetScope);
    sp.set("mode", targetMode);

    if (targetScope === "package") {
      const slug = next.pkg !== undefined ? next.pkg : snapshot.selectedSlug;
      if (slug) sp.set("pkg", slug);
    } else {
      const yr = next.year !== undefined ? next.year : snapshot.selectedYear;
      if (yr !== "all") sp.set("year", String(yr));
    }

    router.push(`/dashboard/leaderboard?${sp.toString()}`);
  }

  const myEntry = useMemo(
    () => snapshot.entries.find((e) => e.userId === currentUserId) ?? null,
    [snapshot.entries, currentUserId]
  );

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return snapshot.entries.filter((row) => {
      if (pgFilter === "passed" && !row.passedPg) return false;
      if (pgFilter === "failed" && row.passedPg) return false;
      if (q) {
        const hay = `${row.participantName} ${row.packageTitle ?? ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [snapshot.entries, searchQuery, pgFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredEntries.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const visibleEntries = filteredEntries.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const topThree = snapshot.entries.slice(0, 3);
  const { pgTwk, pgTiu, pgTkp } = snapshot.thresholds;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-[#00D2FF]">
            Pemeringkatan Nasional • CPNS 2026 &amp; 2027
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Papan Peringkat
          </h1>
          <p className="mt-1 text-sm text-[#9A9AA6]">
            Diurutkan berdasarkan prioritas resmi BKN (Status Passing Grade → Total Skor → TKP →
            TIU → TWK → Waktu Submit).
          </p>
        </div>

        {/* Mode Toggle: Skor Terbaik vs Percobaan 1 (BKN) */}
        <div className="inline-flex self-start rounded-xl border border-white/[0.1] bg-[#121215] p-1 text-xs lg:self-auto">
          <button
            type="button"
            onClick={() => navigateTo({ mode: "best" })}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-semibold transition-colors ${
              snapshot.mode === "best"
                ? "bg-[#00D2FF] text-[#06090F]"
                : "text-[#9A9AA6] hover:text-white"
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            Skor Terbaik
          </button>
          <button
            type="button"
            onClick={() => navigateTo({ mode: "first" })}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-semibold transition-colors ${
              snapshot.mode === "first"
                ? "bg-[#00D2FF] text-[#06090F]"
                : "text-[#9A9AA6] hover:text-white"
            }`}
          >
            <Award className="h-3.5 w-3.5" />
            Percobaan 1 (BKN)
          </button>
        </div>
      </div>

      {/* Scope & Package Selector Panel (Scalable for all 30+ packages!) */}
      <div className="rounded-2xl border border-white/[0.08] bg-[#121215] p-4 sm:p-5 space-y-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {/* Scope Tabs: Per Paket vs Global */}
          <div className="inline-flex rounded-xl border border-white/[0.08] bg-[#0B0B0E] p-1 text-xs">
            <button
              type="button"
              onClick={() =>
                navigateTo({
                  scope: "package",
                  pkg: snapshot.selectedSlug ?? snapshot.mostActiveSlug,
                })
              }
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 font-semibold transition-colors ${
                snapshot.scope === "package"
                  ? "bg-white/[0.1] text-white"
                  : "text-[#9A9AA6] hover:text-white"
              }`}
            >
              <Layers className="h-3.5 w-3.5 text-[#00D2FF]" />
              Per Paket Tryout
            </button>
            <button
              type="button"
              onClick={() => navigateTo({ scope: "global", year: "all" })}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 font-semibold transition-colors ${
                snapshot.scope === "global"
                  ? "bg-white/[0.1] text-white"
                  : "text-[#9A9AA6] hover:text-white"
              }`}
            >
              <Globe2 className="h-3.5 w-3.5 text-[#A78BFA]" />
              Peringkat Global (Semua Paket)
            </button>
          </div>

          {/* Edition Filter Pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 inline-flex items-center gap-1 text-[11px] font-medium text-[#7A7A88]">
              <Calendar className="h-3.5 w-3.5" />
              Edisi:
            </span>
            <button
              type="button"
              onClick={() => {
                setDropdownYear("all");
                if (snapshot.scope === "global") {
                  navigateTo({ scope: "global", year: "all" });
                }
              }}
              className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors ${
                (snapshot.scope === "global" ? snapshot.selectedYear : dropdownYear) === "all"
                  ? "border-[#00D2FF]/45 bg-[#00D2FF]/15 text-[#7DE2FF]"
                  : "border-white/[0.08] bg-[#0B0B0E] text-[#9A9AA6] hover:text-white"
              }`}
            >
              Semua ({packages.length})
            </button>
            {years.map((yr) => {
              const yrCount = packages.filter((p) => p.edition_year === yr).length;
              const isSelected =
                (snapshot.scope === "global" ? snapshot.selectedYear : dropdownYear) === yr;
              return (
                <button
                  key={yr}
                  type="button"
                  onClick={() => {
                    setDropdownYear(yr);
                    if (snapshot.scope === "global") {
                      navigateTo({ scope: "global", year: yr });
                    } else {
                      // Jika paket terpilih saat ini bukan tahun yr, otomatis pilih paket paling aktif di tahun yr
                      const currentPkg = packages.find(
                        (p) => p.slug === snapshot.selectedSlug
                      );
                      if (!currentPkg || currentPkg.edition_year !== yr) {
                        const yrPkgs = packages.filter((p) => p.edition_year === yr);
                        const bestInYear =
                          [...yrPkgs].sort(
                            (a, b) =>
                              (snapshot.packageParticipantCounts[b.slug] ?? 0) -
                              (snapshot.packageParticipantCounts[a.slug] ?? 0)
                          )[0] ?? yrPkgs[0];
                        if (bestInYear) {
                          navigateTo({ scope: "package", pkg: bestInYear.slug });
                        }
                      }
                    }
                  }}
                  className={`rounded-lg border px-2.5 py-1 font-mono text-xs font-semibold transition-colors ${
                    isSelected
                      ? "border-[#00D2FF]/45 bg-[#00D2FF]/15 text-[#7DE2FF]"
                      : "border-white/[0.08] bg-[#0B0B0E] text-[#9A9AA6] hover:text-white"
                  }`}
                >
                  CPNS {yr} ({yrCount})
                </button>
              );
            })}
          </div>
        </div>

        {/* Full Package Dropdown when scope === "package" */}
        {snapshot.scope === "package" && (
          <div className="space-y-3 border-t border-white/[0.06] pt-3.5">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <label
                htmlFor="leaderboard-package-select"
                className="shrink-0 text-xs font-medium text-[#9A9AA6]"
              >
                Pilih Paket Tryout:
              </label>
              <select
                id="leaderboard-package-select"
                value={snapshot.selectedSlug ?? ""}
                onChange={(e) => {
                  const slug = e.target.value;
                  if (slug) {
                    setPage(1);
                    navigateTo({ scope: "package", pkg: slug });
                  }
                }}
                className="w-full flex-1 rounded-xl border border-white/[0.12] bg-[#0B0B0E] px-3.5 py-2.5 text-xs font-semibold text-white outline-none transition-colors focus:border-[#00D2FF]/60"
              >
                {filteredPackagesForSelect.map((pkg) => {
                  const cnt = snapshot.packageParticipantCounts[pkg.slug] ?? 0;
                  return (
                    <option key={pkg.id} value={pkg.slug} className="bg-[#121215] text-white">
                      [CPNS {pkg.edition_year}] {pkg.title} —{" "}
                      {cnt > 0 ? `${cnt} peserta` : "belum ada peserta"}
                    </option>
                  );
                })}
              </select>
            </div>

            {/* Quick Pills for packages that already have ranked participants */}
            {activePackagesWithParticipants.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-300/90">
                  <Flame className="h-3.5 w-3.5" />
                  Paket Ramai:
                </span>
                {activePackagesWithParticipants.slice(0, 8).map((pkg) => {
                  const active = pkg.slug === snapshot.selectedSlug;
                  const cnt = snapshot.packageParticipantCounts[pkg.slug] ?? 0;
                  return (
                    <button
                      key={pkg.id}
                      type="button"
                      onClick={() => {
                        setDropdownYear(pkg.edition_year);
                        setPage(1);
                        navigateTo({ scope: "package", pkg: pkg.slug });
                      }}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                        active
                          ? "border-[#00D2FF]/45 bg-[#00D2FF]/15 text-[#7DE2FF]"
                          : "border-white/[0.08] bg-[#0B0B0E] text-[#B4B4C2] hover:border-white/[0.18] hover:text-white"
                      }`}
                    >
                      <span>
                        {pkg.edition_year} • {shortPackageLabel(pkg.title)}
                      </span>
                      <span
                        className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] ${
                          active
                            ? "bg-[#00D2FF]/25 text-white"
                            : "bg-white/[0.07] text-[#9A9AA6]"
                        }`}
                      >
                        {cnt}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* 4 Summary Stat Cards */}
      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        <div className="rounded-2xl border border-white/[0.08] bg-[#121215] p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#8C8C9A]">Total Peserta</span>
            <Users className="h-4 w-4 text-[#00D2FF]" />
          </div>
          <div className="mt-2.5 font-mono text-2xl font-bold text-white">
            {snapshot.stats.totalParticipants}
          </div>
          <div className="mt-1 text-[11px] text-[#787886]">
            Rata-rata skor: <span className="font-mono text-[#C8C8D4]">{snapshot.stats.averageScore}</span>
          </div>
        </div>

        <div className="rounded-2xl border border-white/[0.08] bg-[#121215] p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#8C8C9A]">Lulus Passing Grade</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="mt-2.5 font-mono text-2xl font-bold text-emerald-300">
            {snapshot.stats.passedPgCount}
          </div>
          <div className="mt-1 text-[11px] text-[#787886]">
            Tingkat kelulusan: <span className="font-mono text-[#C8C8D4]">{snapshot.stats.passRate}%</span>
          </div>
        </div>

        <div className="rounded-2xl border border-white/[0.08] bg-[#121215] p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#8C8C9A]">Skor Tertinggi</span>
            <Trophy className="h-4 w-4 text-amber-300" />
          </div>
          <div className="mt-2.5 font-mono text-2xl font-bold text-amber-300">
            {snapshot.stats.highestScore > 0 ? snapshot.stats.highestScore : "—"}
          </div>
          <div className="mt-1 truncate text-[11px] text-[#787886]">
            {snapshot.entries[0] ? snapshot.entries[0].participantName : "Belum ada pemuncak"}
          </div>
        </div>

        <div className="rounded-2xl border border-[#00D2FF]/25 bg-gradient-to-b from-[#111A24] to-[#121215] p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#7DE2FF]">Peringkat Kamu</span>
            <Medal className="h-4 w-4 text-[#00D2FF]" />
          </div>
          {myEntry ? (
            <>
              <div className="mt-2.5 flex items-baseline gap-1.5">
                <span className="font-mono text-2xl font-bold text-white">#{myEntry.rank}</span>
                <span className="text-xs text-[#8C8C9A]">
                  dari {snapshot.stats.totalParticipants}
                </span>
              </div>
              <div className="mt-1 text-[11px] text-[#9A9AA6]">
                Skor kamu:{" "}
                <strong className="font-mono text-[#7DE2FF]">{myEntry.totalScore}</strong> •{" "}
                {myEntry.passedPg ? (
                  <span className="text-emerald-300">Lulus PG</span>
                ) : (
                  <span className="text-rose-300">Belum PG</span>
                )}
              </div>
            </>
          ) : (
            <>
              <div className="mt-2.5 text-lg font-bold text-white">Belum Masuk</div>
              {snapshot.selectedSlug ? (
                <Link
                  href={`/tryout/${snapshot.selectedSlug}`}
                  className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-semibold text-[#7DE2FF] hover:text-white"
                >
                  Kerjakan paket ini sekarang
                  <ArrowRight className="h-3 w-3" />
                </Link>
              ) : (
                <Link
                  href="/dashboard/packages"
                  className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-semibold text-[#7DE2FF] hover:text-white"
                >
                  Pilih paket untuk mulai
                  <ArrowRight className="h-3 w-3" />
                </Link>
              )}
            </>
          )}
        </div>
      </div>

      {/* Top 3 Podium Cards */}
      {topThree.length > 0 && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {topThree.map((entry, idx) => {
            const isMe = entry.userId === currentUserId;
            const styles =
              idx === 0
                ? {
                    border: "border-amber-400/40 bg-gradient-to-b from-amber-500/[0.11] to-[#121215]",
                    badge: "bg-amber-400/20 text-amber-300 border-amber-400/35",
                    label: "Peringkat #1",
                  }
                : idx === 1
                  ? {
                      border: "border-slate-300/30 bg-gradient-to-b from-slate-300/[0.08] to-[#121215]",
                      badge: "bg-white/[0.12] text-white border-white/20",
                      label: "Peringkat #2",
                    }
                  : {
                      border: "border-orange-400/30 bg-gradient-to-b from-orange-500/[0.08] to-[#121215]",
                      badge: "bg-orange-400/20 text-orange-300 border-orange-400/30",
                      label: "Peringkat #3",
                    };

            return (
              <div
                key={`podium-${entry.userId}-${entry.rank}`}
                className={`rounded-2xl border p-5 ${styles.border} ${
                  isMe ? "ring-1 ring-[#00D2FF]/60" : ""
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${styles.badge}`}
                  >
                    {idx === 0 ? <Crown className="h-3 w-3" /> : <Medal className="h-3 w-3" />}
                    {styles.label}
                  </span>
                  {entry.passedPg ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                      <CheckCircle2 className="h-3 w-3" />
                      Lulus PG
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/15 px-2 py-0.5 text-[10px] font-semibold text-rose-300">
                      <XCircle className="h-3 w-3" />
                      Belum PG
                    </span>
                  )}
                </div>

                <div className="mt-4 flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/[0.12] bg-white/[0.06] font-mono text-xs font-bold text-white">
                    {getInitials(entry.participantName)}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <p className="truncate text-sm font-bold text-white">
                        {entry.participantName}
                      </p>
                      {isMe && (
                        <span className="shrink-0 rounded-full bg-[#00D2FF]/20 px-1.5 py-0.5 text-[10px] font-semibold text-[#7DE2FF]">
                          Kamu
                        </span>
                      )}
                    </div>
                    {snapshot.scope === "global" && entry.packageTitle && (
                      <p className="truncate text-[11px] text-[#8C8C9A]">
                        CPNS {entry.editionYear} • {shortPackageLabel(entry.packageTitle)}
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-4 gap-1.5 rounded-xl border border-white/[0.07] bg-[#0B0B0E] p-2.5 text-center">
                  <div>
                    <div className="text-[10px] text-[#787886]">TWK</div>
                    <div
                      className={`mt-0.5 font-mono text-xs font-bold ${
                        entry.scoreTwk >= pgTwk ? "text-emerald-300" : "text-rose-300"
                      }`}
                    >
                      {entry.scoreTwk}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-[#787886]">TIU</div>
                    <div
                      className={`mt-0.5 font-mono text-xs font-bold ${
                        entry.scoreTiu >= pgTiu ? "text-emerald-300" : "text-rose-300"
                      }`}
                    >
                      {entry.scoreTiu}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-[#787886]">TKP</div>
                    <div
                      className={`mt-0.5 font-mono text-xs font-bold ${
                        entry.scoreTkp >= pgTkp ? "text-emerald-300" : "text-rose-300"
                      }`}
                    >
                      {entry.scoreTkp}
                    </div>
                  </div>
                  <div className="border-l border-white/[0.08]">
                    <div className="text-[10px] text-[#7DE2FF]">Total</div>
                    <div className="mt-0.5 font-mono text-sm font-extrabold text-white">
                      {entry.totalScore}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Main Ranking Table Card */}
      <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#121215]">
        {/* Table Toolbar */}
        <div className="flex flex-col justify-between gap-3 border-b border-white/[0.08] p-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2 min-w-0">
            <Trophy className="h-4 w-4 shrink-0 text-amber-300" />
            <h2 className="truncate text-sm font-bold text-white">
              {snapshot.packageTitle}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#6E6E7C]" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setPage(1);
                }}
                placeholder="Cari nama peserta..."
                className="w-44 rounded-lg border border-white/[0.1] bg-[#0B0B0E] py-1.5 pr-3 pl-8 text-xs text-white placeholder-[#666674] outline-none focus:border-[#00D2FF]/50 sm:w-52"
              />
            </div>

            <select
              aria-label="Filter status Passing Grade"
              value={pgFilter}
              onChange={(e) => {
                setPgFilter(e.target.value as "all" | "passed" | "failed");
                setPage(1);
              }}
              className="rounded-lg border border-white/[0.1] bg-[#0B0B0E] px-2.5 py-1.5 text-xs text-[#D4D4E0] outline-none focus:border-[#00D2FF]/50"
            >
              <option value="all">Semua Status</option>
              <option value="passed">Lulus PG Saja</option>
              <option value="failed">Belum PG</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[740px] text-left text-xs">
            <thead className="border-b border-white/[0.08] bg-[#0E0E12] text-[11px] uppercase tracking-wider text-[#787886]">
              <tr>
                <th className="px-5 py-3.5">Peringkat</th>
                <th className="px-4 py-3.5">Peserta</th>
                {snapshot.scope === "global" && <th className="px-4 py-3.5">Paket</th>}
                <th className="px-3 py-3.5 text-center">
                  TWK <span className="font-normal text-[#5E5E6E]">(≥{pgTwk})</span>
                </th>
                <th className="px-3 py-3.5 text-center">
                  TIU <span className="font-normal text-[#5E5E6E]">(≥{pgTiu})</span>
                </th>
                <th className="px-3 py-3.5 text-center">
                  TKP <span className="font-normal text-[#5E5E6E]">(≥{pgTkp})</span>
                </th>
                <th className="px-4 py-3.5 text-center">Total</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-right">Submit (WIB)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {visibleEntries.length === 0 ? (
                <tr>
                  <td
                    colSpan={snapshot.scope === "global" ? 9 : 8}
                    className="px-6 py-12 text-center"
                  >
                    <p className="text-sm font-semibold text-white">
                      {snapshot.entries.length === 0
                        ? "Belum ada peserta yang menyelesaikan paket ini"
                        : "Tidak ada peserta yang cocok dengan pencarian"}
                    </p>
                    <p className="mt-1 text-xs text-[#8C8C9A]">
                      {snapshot.entries.length === 0
                        ? "Jadilah yang pertama mencetak skor di paket ini dan puncaki papan peringkat!"
                        : "Coba ubah kata kunci atau filter status Passing Grade."}
                    </p>
                    {snapshot.entries.length === 0 && snapshot.selectedSlug && (
                      <Link
                        href={`/tryout/${snapshot.selectedSlug}`}
                        className="btn-glow mt-4 inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#00D2FF] to-[#3B82F6] px-4 py-2 text-xs font-semibold text-[#06090F]"
                      >
                        Mulai Kerjakan Paket Ini
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    )}
                  </td>
                </tr>
              ) : (
                visibleEntries.map((row) => {
                  const isMe = row.userId === currentUserId;
                  return (
                    <tr
                      key={`${row.userId}-${row.rank}`}
                      className={
                        isMe
                          ? "bg-[#00D2FF]/[0.08] hover:bg-[#00D2FF]/[0.12]"
                          : "hover:bg-white/[0.02]"
                      }
                    >
                      <td className="px-5 py-3.5">
                        <span
                          className={`inline-flex h-7 w-7 items-center justify-center rounded-lg font-mono text-xs font-bold ${
                            row.rank === 1
                              ? "bg-amber-400/20 text-amber-300"
                              : row.rank === 2
                                ? "bg-white/[0.12] text-white"
                                : row.rank === 3
                                  ? "bg-orange-400/20 text-orange-300"
                                  : "bg-white/[0.04] text-[#9A9AA6]"
                          }`}
                        >
                          #{row.rank}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.04] font-mono text-[10px] font-bold text-[#D4D4E0]">
                            {getInitials(row.participantName)}
                          </span>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 font-semibold text-white">
                              <span className="truncate">{row.participantName}</span>
                              {isMe && (
                                <span className="shrink-0 rounded-full bg-[#00D2FF]/20 px-2 py-0.5 text-[10px] font-semibold text-[#7DE2FF]">
                                  Kamu
                                </span>
                              )}
                            </div>
                            {row.attemptsCount && row.attemptsCount > 1 && (
                              <div className="text-[10px] text-[#787886]">
                                {row.attemptsCount}x percobaan
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                      {snapshot.scope === "global" && (
                        <td className="px-4 py-3.5">
                          <span className="inline-flex items-center gap-1 rounded-md border border-white/[0.08] bg-white/[0.03] px-2 py-0.5 text-[11px] text-[#C8C8D4]">
                            <span className="font-mono text-[#7DE2FF]">{row.editionYear}</span>
                            <span className="max-w-[160px] truncate">
                              {row.packageTitle ? shortPackageLabel(row.packageTitle) : "-"}
                            </span>
                          </span>
                        </td>
                      )}
                      <td className="px-3 py-3.5 text-center font-mono font-semibold">
                        <span
                          className={
                            row.scoreTwk >= pgTwk ? "text-emerald-300" : "text-rose-300/90"
                          }
                        >
                          {row.scoreTwk}
                        </span>
                      </td>
                      <td className="px-3 py-3.5 text-center font-mono font-semibold">
                        <span
                          className={
                            row.scoreTiu >= pgTiu ? "text-emerald-300" : "text-rose-300/90"
                          }
                        >
                          {row.scoreTiu}
                        </span>
                      </td>
                      <td className="px-3 py-3.5 text-center font-mono font-semibold">
                        <span
                          className={
                            row.scoreTkp >= pgTkp ? "text-emerald-300" : "text-rose-300/90"
                          }
                        >
                          {row.scoreTkp}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-center font-mono text-sm font-extrabold text-[#7DE2FF]">
                        {row.totalScore}
                      </td>
                      <td className="px-4 py-3.5">
                        {row.passedPg ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                            <CheckCircle2 className="h-3 w-3" />
                            Lulus PG
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-rose-300">
                            <XCircle className="h-3 w-3" />
                            Belum PG
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-right whitespace-nowrap text-[11px] text-[#8C8C9A]">
                        {formatWibDate(row.submittedAt)}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Footer + Pagination */}
        <div className="flex flex-col justify-between gap-2 border-t border-white/[0.06] bg-[#0E0E12] px-5 py-3 text-[11px] text-[#7E7E8C] sm:flex-row sm:items-center">
          <span className="inline-flex items-center gap-1.5">
            <Award className="h-3.5 w-3.5 shrink-0 text-[#00D2FF]" />
            <span>
              Hijau = memenuhi Passing Grade subtes, merah = belum memenuhi PG.
              {snapshot.stats.excludedZeroCount > 0 && (
                <>
                  {" "}
                  ({snapshot.stats.excludedZeroCount} submit kosong 0 poin tidak ditampilkan.)
                </>
              )}
            </span>
          </span>

          {totalPages > 1 && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 rounded-lg border border-white/[0.1] px-2.5 py-1 text-white disabled:opacity-40"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Prev
              </button>
              <span className="font-mono text-white">
                {safePage} / {totalPages}
              </span>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="inline-flex items-center gap-1 rounded-lg border border-white/[0.1] px-2.5 py-1 text-white disabled:opacity-40"
              >
                Next
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
