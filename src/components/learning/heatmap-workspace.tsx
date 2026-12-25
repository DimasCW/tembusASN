"use client";

import Link from "next/link";
import { ArrowRight, Grid3x3, Lock, Sparkles, Zap } from "lucide-react";
import { formatRupiah, siteConfig } from "@/lib/config";
import type { TopicHeatmapTile, UserHeatmapSummary } from "@/lib/learning/heatmap-store";
import type { SubtestType } from "@/lib/types/database";

interface HeatmapWorkspaceProps {
  summary: UserHeatmapSummary;
  isPremium: boolean;
}

const SUBTEST_META: Record<SubtestType, { title: string; subtitle: string; badge: string }> = {
  TWK: {
    title: "Tes Wawasan Kebangsaan (TWK)",
    subtitle: "Pancasila, UUD 1945, Integritas, Nasionalisme, Bela Negara & Bahasa Indonesia",
    badge: "border-sky-500/35 bg-sky-500/15 text-sky-300",
  },
  TIU: {
    title: "Tes Intelegensia Umum (TIU)",
    subtitle: "Silogisme, Analitis, Deret, Numerik, Perbandingan & Figural Visual",
    badge: "border-purple-500/35 bg-purple-500/15 text-purple-300",
  },
  TKP: {
    title: "Tes Karakteristik Pribadi (TKP)",
    subtitle: "Pelayanan Publik, Jejaring Kerja, Sosial Budaya, TIK, Profesionalisme & Anti-Radikalisme",
    badge: "border-emerald-500/35 bg-emerald-500/15 text-emerald-300",
  },
};

function tileColors(status: TopicHeatmapTile["status"]) {
  switch (status) {
    case "aman":
      return {
        card: "border-emerald-500/40 bg-emerald-500/[0.09] hover:border-emerald-400/70",
        pill: "bg-emerald-500/20 text-emerald-300",
        bar: "bg-emerald-400",
        label: "Aman",
      };
    case "rawan":
      return {
        card: "border-amber-500/40 bg-amber-500/[0.09] hover:border-amber-400/70",
        pill: "bg-amber-500/20 text-amber-200",
        bar: "bg-amber-400",
        label: "Rawan",
      };
    case "kritis":
      return {
        card: "border-rose-500/45 bg-rose-500/[0.1] hover:border-rose-400/75",
        pill: "bg-rose-500/20 text-rose-200",
        bar: "bg-rose-400",
        label: "Kritis",
      };
    default:
      return {
        card: "border-white/[0.08] bg-[#121216] hover:border-[#00D2FF]/45",
        pill: "bg-white/[0.08] text-[#9A9AA8]",
        bar: "bg-white/20",
        label: "Belum Diuji",
      };
  }
}

export function HeatmapWorkspace({ summary, isPremium }: HeatmapWorkspaceProps) {
  const weakestTile =
    [...summary.tiles]
      .filter((t) => t.accuracyPct !== null)
      .sort((a, b) => (a.accuracyPct ?? 100) - (b.accuracyPct ?? 100))[0] ?? null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#00D2FF]">
            <Grid3x3 className="h-3.5 w-3.5" />
            Peta Kisi-Kisi BKN • Lintas Semua Edisi
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Heatmap Penguasaan Materi SKD
          </h1>
          <p className="mt-1 text-sm text-[#9A9AA6]">
            Lihat sekilas materi mana yang sudah hijau (aman) dan mana yang masih merah (kritis).
            Klik kotak mana pun untuk langsung Drilling 10 soal topik tersebut!
          </p>
        </div>

        {weakestTile && isPremium && (
          <Link
            href={`/dashboard/drilling?subtest=${weakestTile.subtest}&topic=${encodeURIComponent(
              weakestTile.topicId
            )}&count=10`}
            className="btn-glow inline-flex items-center gap-1.5 self-start rounded-xl bg-gradient-to-r from-rose-500 to-amber-500 px-4 py-2.5 text-xs font-bold text-[#0A080C] sm:self-auto"
          >
            <Zap className="h-3.5 w-3.5" />
            Perbaiki Terlemah: {weakestTile.label}
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        )}
      </div>

      {!isPremium && (
        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-[#00D2FF]/35 bg-gradient-to-r from-[#111927] to-[#161326] p-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-2.5 text-xs">
            <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#00D2FF]" />
            <p className="leading-relaxed text-[#D4E2F2]">
              <strong className="text-white">Mode Preview Peta Kisi-Kisi:</strong> 3 topik contoh
              (1 TWK, 1 TIU, 1 TKP) terbuka gratis. Aktifkan Akses Penuh mulai{" "}
              <strong className="text-white">{formatRupiah(siteConfig.plans.yearly.price)}/tahun</strong>{" "}
              untuk membuka peta akurasi lengkap seluruh 18 topik resmi BKN!
            </p>
          </div>
          <Link
            href="/pricing"
            className="btn-glow inline-flex shrink-0 items-center gap-1.5 self-start rounded-xl bg-gradient-to-r from-[#00D2FF] to-[#3B82F6] px-4 py-2 text-xs font-bold text-[#06090F] sm:self-center"
          >
            Buka 18 Topik
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}

      {/* Summary KPI Strip */}
      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        <div className="rounded-2xl border border-emerald-500/30 bg-[#121215] p-4">
          <div className="text-xs text-[#8C8C9A]">🟢 Aman (≥ 80%)</div>
          <div className="mt-2 font-mono text-2xl font-bold text-emerald-300">
            {summary.amanCount} Topik
          </div>
          <div className="mt-0.5 text-[11px] text-[#787886]">Siap tempur hari H</div>
        </div>
        <div className="rounded-2xl border border-amber-500/30 bg-[#121215] p-4">
          <div className="text-xs text-[#8C8C9A]">🟡 Rawan (60–79%)</div>
          <div className="mt-2 font-mono text-2xl font-bold text-amber-300">
            {summary.rawanCount} Topik
          </div>
          <div className="mt-0.5 text-[11px] text-[#787886]">Perlu 1–2 sesi drilling</div>
        </div>
        <div className="rounded-2xl border border-rose-500/30 bg-[#121215] p-4">
          <div className="text-xs text-[#8C8C9A]">🔴 Kritis (&lt; 60%)</div>
          <div className="mt-2 font-mono text-2xl font-bold text-rose-300">
            {summary.kritisCount} Topik
          </div>
          <div className="mt-0.5 text-[11px] text-[#787886]">Prioritas perbaikan utama</div>
        </div>
        <div className="rounded-2xl border border-white/[0.08] bg-[#121215] p-4">
          <div className="text-xs text-[#8C8C9A]">⚪ Belum Diuji</div>
          <div className="mt-2 font-mono text-2xl font-bold text-[#C8C8D4]">
            {summary.belumCount} Topik
          </div>
          <div className="mt-0.5 text-[11px] text-[#787886]">
            Dari {summary.totalAttemptsAnalyzed} riwayat tryout
          </div>
        </div>
      </div>

      {summary.totalAttemptsAnalyzed === 0 && (
        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-[#00D2FF]/30 bg-[#0F1724] p-5 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3 text-xs">
            <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#00D2FF]" />
            <p className="leading-relaxed text-[#D4E2F2]">
              <strong className="text-white">Heatmap masih kosong!</strong> Kerjakan minimal 1
              paket Tryout SKD (misal Paket Pembuka HOTS #01 Gratis) agar seluruh peta kisi-kisi
              otomatis terisi warna akurasimu — atau klik kotak mana saja di bawah untuk langsung
              latihan Drilling.
            </p>
          </div>
          <Link
            href="/dashboard/packages"
            className="btn-glow inline-flex shrink-0 items-center gap-1.5 self-start rounded-xl bg-gradient-to-r from-[#00D2FF] to-[#3B82F6] px-4 py-2 text-xs font-bold text-[#06090F] sm:self-center"
          >
            Mulai Tryout #01
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}

      {/* 3 Subtest Sections */}
      {(["TWK", "TIU", "TKP"] as const).map((sub) => {
        const meta = SUBTEST_META[sub];
        const subTiles = summary.tiles.filter((t) => t.subtest === sub);
        return (
          <section key={sub} className="space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <span className={`rounded-md border px-2 py-0.5 font-mono text-[11px] font-bold ${meta.badge}`}>
                    {sub}
                  </span>
                  <h2 className="text-base font-bold text-white">{meta.title}</h2>
                </div>
                <p className="mt-0.5 text-xs text-[#8C8C9A]">{meta.subtitle}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {subTiles.map((tile, tileIdx) => {
                const unlocked = isPremium || tileIdx === 0;
                const c = tileColors(tile.status);
                if (!unlocked) {
                  return (
                    <Link
                      key={`${tile.subtest}-${tile.topicId}`}
                      href="/pricing"
                      className="group flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#121216] p-4 transition-all hover:border-[#00D2FF]/40"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-bold text-white">{tile.label}</span>
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-200">
                            <Lock className="h-2.5 w-2.5" />
                            PRO
                          </span>
                        </div>
                        <p className="mt-1 text-[11px] leading-relaxed text-[#8C8C9A]">
                          {tile.description}
                        </p>
                      </div>
                      <div className="mt-3.5 flex items-center justify-between border-t border-white/[0.06] pt-2.5 text-[11px]">
                        <span className="text-[#787886]">Akurasi &amp; status terkunci</span>
                        <span className="font-semibold text-[#7DE2FF] group-hover:underline">
                          Buka PRO →
                        </span>
                      </div>
                    </Link>
                  );
                }
                return (
                  <Link
                    key={`${tile.subtest}-${tile.topicId}`}
                    href={`/dashboard/drilling?subtest=${tile.subtest}&topic=${encodeURIComponent(
                      tile.topicId
                    )}&count=10`}
                    className={`group flex flex-col justify-between rounded-2xl border p-4 transition-all hover:-translate-y-0.5 ${c.card}`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold text-white">{tile.label}</span>
                        <span className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-bold ${c.pill}`}>
                          {tile.accuracyPct !== null ? `${tile.accuracyPct}%` : c.label}
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] leading-relaxed text-[#9A9AA8]">
                        {tile.description}
                      </p>
                    </div>

                    <div className="mt-3.5">
                      <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.08]">
                        <div
                          className={`h-full rounded-full ${c.bar}`}
                          style={{ width: `${tile.accuracyPct ?? 0}%` }}
                        />
                      </div>
                      <div className="mt-2 flex items-center justify-between text-[11px]">
                        <span className="text-[#8C8C9A]">
                          {tile.attemptedCount > 0
                            ? `${tile.attemptedCount} soal diuji • ${c.label}`
                            : "Klik untuk uji perdana"}
                        </span>
                        <span className="inline-flex items-center gap-1 font-semibold text-[#7DE2FF] group-hover:underline">
                          Drilling
                          <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
