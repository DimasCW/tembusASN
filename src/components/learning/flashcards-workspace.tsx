"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Layers,
  Lock,
  RotateCw,
  Shuffle,
  Sparkles,
  Zap,
} from "lucide-react";
import { formatRupiah, siteConfig } from "@/lib/config";
import { FocusAudioToggle } from "@/components/learning/focus-audio-toggle";
import { FLASHCARDS_BANK, type FlashcardItem } from "@/lib/learning/flashcards-data";
import { recordDailyPracticeIncrement } from "@/lib/learning/notes-client";
import type { SubtestType } from "@/lib/types/database";

interface FlashcardsWorkspaceProps {
  isPremium: boolean;
  initialKnownIds: string[];
}

const STORAGE_KEY = "tembusasn_flashcards_known_v1";

function loadClientKnown(serverIds: string[]): string[] {
  if (typeof window === "undefined") return serverIds;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return serverIds;
    const parsed = JSON.parse(raw) as string[];
    return Array.from(new Set([...parsed, ...serverIds]));
  } catch {
    return serverIds;
  }
}

export function FlashcardsWorkspace({
  isPremium,
  initialKnownIds,
}: FlashcardsWorkspaceProps) {
  const [knownIds, setKnownIds] = useState<string[]>(() =>
    loadClientKnown(initialKnownIds)
  );
  const [subtestFilter, setSubtestFilter] = useState<"ALL" | SubtestType>("ALL");
  const [viewMode, setViewMode] = useState<"flip" | "cheatsheet">("flip");
  const [onlyUnlearned, setOnlyUnlearned] = useState(false);
  const [shuffledOrder, setShuffledOrder] = useState<string[] | null>(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const visibleDeck = useMemo(() => {
    let base: FlashcardItem[] = FLASHCARDS_BANK.filter((card) => {
      if (subtestFilter !== "ALL" && card.subtest !== subtestFilter) return false;
      if (onlyUnlearned && knownIds.includes(card.id)) return false;
      return true;
    });

    if (shuffledOrder) {
      const idxMap = new Map(shuffledOrder.map((id, idx) => [id, idx]));
      base = [...base].sort(
        (a, b) => (idxMap.get(a.id) ?? 999) - (idxMap.get(b.id) ?? 999)
      );
    }
    return base;
  }, [subtestFilter, onlyUnlearned, knownIds, shuffledOrder]);

  const safeIdx = Math.min(currentIdx, Math.max(0, visibleDeck.length - 1));
  const activeCard = visibleDeck[safeIdx] ?? null;
  const isCardUnlocked = Boolean(activeCard && (isPremium || activeCard.freePreview));
  const knownCount = knownIds.filter((id) =>
    FLASHCARDS_BANK.some((c) => c.id === id)
  ).length;
  const masteryPct = Math.round((knownCount / FLASHCARDS_BANK.length) * 100);

  function persistKnown(nextIds: string[]) {
    setKnownIds(nextIds);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextIds));
    } catch {
      // ignore
    }
    fetch("/api/learning/state", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ flashcardKnown: nextIds }),
    }).catch(() => {});
  }

  function markCard(known: boolean) {
    if (!activeCard || !isCardUnlocked) return;
    const next = known
      ? Array.from(new Set([...knownIds, activeCard.id]))
      : knownIds.filter((id) => id !== activeCard.id);
    persistKnown(next);
    if (known) {
      recordDailyPracticeIncrement(1);
    }
    setFlipped(false);
    if (safeIdx < visibleDeck.length - 1) {
      setCurrentIdx(safeIdx + 1);
    }
  }

  function handleShuffle5Min() {
    const ids = [...FLASHCARDS_BANK].map((c) => c.id);
    for (let i = ids.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [ids[i], ids[j]] = [ids[j], ids[i]];
    }
    setShuffledOrder(ids);
    setCurrentIdx(0);
    setFlipped(false);
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-[#00D2FF]">
            Hafalan 5 Menit • 48 Jurus Sakti SKD
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Flashcard Jembatan Ingat &amp; Cheat Sheet
          </h1>
          <p className="mt-1 text-sm text-[#9A9AA6]">
            Kumpulan rumus cepat paling sering keluar di TWK, TIU (termasuk Figural), dan TKP —
            dirancang untuk dipelajari cepat di HP sebelum tidur.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
          <FocusAudioToggle compact />
          <div className="inline-flex rounded-xl border border-white/[0.1] bg-[#121215] p-1 text-xs">
            <button
              type="button"
              onClick={() => setViewMode("flip")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-semibold transition-colors ${
                viewMode === "flip"
                  ? "bg-[#00D2FF] text-[#06090F]"
                  : "text-[#9A9AA6] hover:text-white"
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              Mode Flashcard
            </button>
            <button
              type="button"
              onClick={() => setViewMode("cheatsheet")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-semibold transition-colors ${
                viewMode === "cheatsheet"
                  ? "bg-[#00D2FF] text-[#06090F]"
                  : "text-[#9A9AA6] hover:text-white"
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" />
              Cheat Sheet 1 Halaman
            </button>
          </div>
        </div>
      </div>

      {/* Progress & Filter Bar */}
      <div className="rounded-2xl border border-white/[0.08] bg-[#121215] p-4 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {(["ALL", "TWK", "TIU", "TKP"] as const).map((sub) => {
              const cnt =
                sub === "ALL"
                  ? FLASHCARDS_BANK.length
                  : FLASHCARDS_BANK.filter((c) => c.subtest === sub).length;
              return (
                <button
                  key={sub}
                  type="button"
                  onClick={() => {
                    setSubtestFilter(sub);
                    setCurrentIdx(0);
                    setFlipped(false);
                  }}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    subtestFilter === sub
                      ? "border-[#00D2FF]/45 bg-[#00D2FF]/15 text-[#7DE2FF]"
                      : "border-white/[0.08] bg-[#0B0B0E] text-[#9A9AA6] hover:text-white"
                  }`}
                >
                  {sub === "ALL" ? `Semua (${cnt})` : `${sub} (${cnt})`}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-[#A4A4B4]">
              <input
                type="checkbox"
                checked={onlyUnlearned}
                onChange={(e) => {
                  setOnlyUnlearned(e.target.checked);
                  setCurrentIdx(0);
                  setFlipped(false);
                }}
                className="accent-[#00D2FF]"
              />
              Hanya yang belum hafal
            </label>
            <button
              type="button"
              onClick={handleShuffle5Min}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.1] bg-[#0B0B0E] px-3 py-1.5 text-xs font-semibold text-[#D4D4E0] hover:border-[#00D2FF]/40 hover:text-white"
            >
              <Shuffle className="h-3.5 w-3.5 text-[#00D2FF]" />
              Acak Kartu
            </button>
          </div>
        </div>

        <div className="flex items-center gap-3 text-xs">
          <span className="shrink-0 font-medium text-[#9A9AA6]">
            Penguasaan: <strong className="font-mono text-white">{knownCount}/{FLASHCARDS_BANK.length}</strong> ({masteryPct}%)
          </span>
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/[0.07]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#00D2FF] to-emerald-400 transition-all"
              style={{ width: `${masteryPct}%` }}
            />
          </div>
          {!isPremium && (
            <span className="shrink-0 rounded-full border border-amber-400/35 bg-amber-500/15 px-2.5 py-0.5 text-[10px] font-bold text-amber-200">
              Preview: 5/48 Kartu Gratis
            </span>
          )}
        </div>
      </div>

      {/* MODE 1: INTERACTIVE FLIP CARD */}
      {viewMode === "flip" ? (
        activeCard ? (
          <div className="mx-auto max-w-2xl space-y-4">
            <div className="flex items-center justify-between text-xs text-[#8C8C9A]">
              <span>
                Kartu <strong className="font-mono text-white">{safeIdx + 1}</strong> dari{" "}
                {visibleDeck.length}
              </span>
              {knownIds.includes(activeCard.id) && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                  <CheckCircle2 className="h-3 w-3" />
                  Sudah Hafal
                </span>
              )}
            </div>

            {isCardUnlocked ? (
              <div
                onClick={() => setFlipped((f) => !f)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === " " || e.key === "Enter") {
                    e.preventDefault();
                    setFlipped((f) => !f);
                  }
                }}
                className={`group min-h-[290px] cursor-pointer rounded-3xl border p-6 transition-all sm:p-8 ${
                  flipped
                    ? "border-emerald-500/40 bg-gradient-to-b from-[#0E1E1B] to-[#121215]"
                    : "border-[#00D2FF]/35 bg-gradient-to-b from-[#121926] to-[#121215] hover:border-[#00D2FF]/60"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.12] bg-white/[0.05] px-3 py-1 text-[11px] font-bold text-[#7DE2FF]">
                    {activeCard.subtest} • {activeCard.topic}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#8C8C9A]">
                    <RotateCw className="h-3.5 w-3.5" />
                    {flipped ? "Sisi Jawaban" : "Klik untuk balik"}
                  </span>
                </div>

                {!flipped ? (
                  <div className="mt-8 space-y-3 text-center">
                    <h2 className="text-xl font-bold text-white sm:text-2xl">
                      {activeCard.frontTitle}
                    </h2>
                    <p className="mx-auto max-w-lg text-sm leading-relaxed text-[#B4B4C4]">
                      {activeCard.frontPrompt}
                    </p>
                    <p className="pt-6 text-xs font-semibold text-[#7DE2FF]">
                      Tap kartu untuk melihat Jembatan Ingat 3 Detik →
                    </p>
                  </div>
                ) : (
                  <div className="mt-6 space-y-4">
                    <div className="rounded-xl border border-amber-400/35 bg-amber-500/10 px-4 py-3">
                      <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-200">
                        <Zap className="h-3.5 w-3.5" />
                        Jembatan Ingat
                      </div>
                      <div className="mt-1 text-base font-extrabold text-white sm:text-lg">
                        {activeCard.formulaTitle}
                      </div>
                    </div>

                    <p className="text-sm leading-relaxed text-[#E8E8F0]">
                      {activeCard.backAnswer}
                    </p>

                    <div className="rounded-xl border border-white/[0.07] bg-[#0B0B0E] px-4 py-3 text-xs leading-relaxed text-[#9A9AA6]">
                      <strong className="text-emerald-300">Tips Hari H:</strong>{" "}
                      {activeCard.exampleTip}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="min-h-[290px] rounded-3xl border border-purple-500/35 bg-[#121215] p-8 text-center">
                <span className="inline-flex rounded-full border border-white/[0.1] bg-white/[0.04] px-3 py-1 text-[11px] font-semibold text-[#C4B5FD]">
                  {activeCard.subtest} • {activeCard.topic}
                </span>
                <div className="mx-auto mt-5 flex h-12 w-12 items-center justify-center rounded-2xl border border-purple-400/40 bg-purple-500/15 text-purple-200">
                  <Lock className="h-5 w-5" />
                </div>
                <h2 className="mt-4 text-lg font-bold text-white">{activeCard.frontTitle}</h2>
                <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-[#9A9AA6]">
                  Kartu ini termasuk dalam 43 Flashcard Jembatan Ingat eksklusif Akses Penuh.
                  Upgrade mulai {formatRupiah(siteConfig.plans.yearly.price)}/tahun untuk membuka
                  seluruh 48 Flashcard + Cheat Sheet 1 Halaman!
                </p>
                <Link
                  href="/pricing"
                  className="btn-glow mt-5 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#00D2FF] to-[#3B82F6] px-5 py-2.5 text-xs font-bold text-[#06090F]"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Buka Semua 48 Flashcard
                </Link>
              </div>
            )}

            {/* Controls */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                disabled={safeIdx <= 0}
                onClick={() => {
                  setCurrentIdx((i) => Math.max(0, i - 1));
                  setFlipped(false);
                }}
                className="inline-flex items-center gap-1 rounded-xl border border-white/[0.1] bg-[#121215] px-3.5 py-2.5 text-xs font-semibold text-white disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
                Sebelumnya
              </button>

              {isCardUnlocked && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => markCard(false)}
                    className="rounded-xl border border-amber-500/35 bg-amber-500/12 px-4 py-2.5 text-xs font-bold text-amber-200 hover:bg-amber-500/20"
                  >
                    Ulangi Lagi
                  </button>
                  <button
                    type="button"
                    onClick={() => markCard(true)}
                    className="rounded-xl border border-emerald-500/40 bg-emerald-500/20 px-4 py-2.5 text-xs font-bold text-emerald-200 hover:bg-emerald-500/30"
                  >
                    Sudah Hafal ✓
                  </button>
                </div>
              )}

              <button
                type="button"
                disabled={safeIdx >= visibleDeck.length - 1}
                onClick={() => {
                  setCurrentIdx((i) => Math.min(visibleDeck.length - 1, i + 1));
                  setFlipped(false);
                }}
                className="inline-flex items-center gap-1 rounded-xl border border-white/[0.1] bg-[#121215] px-3.5 py-2.5 text-xs font-semibold text-white disabled:opacity-40"
              >
                Berikutnya
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-emerald-500/30 bg-[#121215] p-10 text-center">
            <p className="text-base font-bold text-emerald-300">
              Semua kartu di filter ini sudah kamu hafal!
            </p>
            <button
              type="button"
              onClick={() => setOnlyUnlearned(false)}
              className="mt-4 rounded-xl border border-white/[0.12] bg-white/[0.05] px-4 py-2 text-xs font-semibold text-white"
            >
              Tampilkan Semua Kartu Lagi
            </button>
          </div>
        )
      ) : (
        /* MODE 2: CHEAT SHEET 1 HALAMAN */
        <div className="space-y-4">
          {!isPremium && (
            <div className="flex flex-col justify-between gap-3 rounded-2xl border border-[#00D2FF]/35 bg-[#121822] p-4 sm:flex-row sm:items-center">
              <div className="text-xs text-[#C8D8E8]">
                <strong className="text-white">Mode Preview Cheat Sheet:</strong> 5 rumus cepat
                terbuka gratis. Aktifkan Akses Penuh untuk membuka seluruh 48 rumus sakti!
              </div>
              <Link
                href="/pricing"
                className="btn-glow inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#00D2FF] to-[#3B82F6] px-4 py-2 text-xs font-bold text-[#06090F]"
              >
                Buka 48 Rumus
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          )}

          <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
            {visibleDeck.map((card) => {
              const unlocked = isPremium || card.freePreview;
              return (
                <div
                  key={card.id}
                  className="rounded-2xl border border-white/[0.08] bg-[#121215] p-4"
                >
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="rounded bg-[#00D2FF]/15 px-1.5 py-0.5 font-mono font-bold text-[#7DE2FF]">
                      {card.subtest}
                    </span>
                    <span className="truncate text-[#8C8C9A]">{card.topic}</span>
                  </div>
                  <h3 className="mt-2 text-sm font-bold text-white">{card.frontTitle}</h3>

                  {unlocked ? (
                    <>
                      <div className="mt-2 rounded-lg border border-amber-400/25 bg-amber-500/[0.08] px-3 py-1.5 text-xs font-bold text-amber-200">
                        {card.formulaTitle}
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-[#A8A8B6]">
                        {card.backAnswer}
                      </p>
                    </>
                  ) : (
                    <div className="mt-3 flex items-center justify-between rounded-lg border border-white/[0.07] bg-[#0B0B0E] px-3 py-2 text-[11px] text-[#787886]">
                      <span className="inline-flex items-center gap-1.5">
                        <Lock className="h-3 w-3 text-[#A78BFA]" />
                        Khusus Akses Penuh
                      </span>
                      <Link href="/pricing" className="font-semibold text-[#7DE2FF] hover:underline">
                        Buka →
                      </Link>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
