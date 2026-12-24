"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  BookX,
  CheckCircle2,
  Clock,
  Lock,
  Maximize2,
  Play,
  RotateCcw,
  Sparkles,
  Trophy,
  X,
  XCircle,
} from "lucide-react";
import { formatRupiah, siteConfig } from "@/lib/config";
import type {
  MistakeBankSummary,
  MistakeMasteryEntry,
  MistakeQuestionItem,
} from "@/lib/learning/learning-store";
import type { OptionKey, SubtestType } from "@/lib/types/database";
import { RichExplanationCard } from "@/components/exam/rich-explanation-card";
import { FocusAudioToggle } from "@/components/learning/focus-audio-toggle";
import { recordDailyPracticeIncrement } from "@/lib/learning/notes-client";

interface MistakesWorkspaceProps {
  isPremium: boolean;
  bank: MistakeBankSummary;
  initialMastery: Record<string, MistakeMasteryEntry>;
}

const STORAGE_KEY = "tembusasn_mistake_mastery_v1";

function loadClientMastery(
  serverMastery: Record<string, MistakeMasteryEntry>
): Record<string, MistakeMasteryEntry> {
  if (typeof window === "undefined") return serverMastery;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return serverMastery;
    const local = JSON.parse(raw) as Record<string, MistakeMasteryEntry>;
    return { ...local, ...serverMastery };
  } catch {
    return serverMastery;
  }
}

export function MistakesWorkspace({
  isPremium,
  bank,
  initialMastery,
}: MistakesWorkspaceProps) {
  const [mastery, setMastery] = useState<Record<string, MistakeMasteryEntry>>(() =>
    loadClientMastery(initialMastery)
  );
  const [subtestFilter, setSubtestFilter] = useState<"ALL" | SubtestType>("ALL");
  const [statusFilter, setStatusFilter] = useState<"pending" | "mastered" | "all">("pending");
  const [practiceQueue, setPracticeQueue] = useState<MistakeQuestionItem[] | null>(null);
  const [practiceIdx, setPracticeIdx] = useState(0);
  const [selectedKey, setSelectedKey] = useState<OptionKey | null>(null);
  const [checked, setChecked] = useState(false);
  const [zoomImg, setZoomImg] = useState<{ src: string; alt: string } | null>(null);

  const items = useMemo(() => {
    const list = bank.items ?? [];
    return list.map((item) => {
      const m = mastery[item.questionId];
      return {
        ...item,
        masteryStreak: m?.streak ?? item.masteryStreak,
        nextReviewAt: m?.nextReviewAt ?? item.nextReviewAt,
      };
    });
  }, [bank.items, mastery]);

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      if (subtestFilter !== "ALL" && item.subtest !== subtestFilter) return false;
      if (statusFilter === "pending" && item.masteryStreak >= 2) return false;
      if (statusFilter === "mastered" && item.masteryStreak < 2) return false;
      return true;
    });
  }, [items, subtestFilter, statusFilter]);

  const masteredTotal = useMemo(
    () => items.filter((i) => i.masteryStreak >= 2).length,
    [items]
  );
  const pendingTotal = Math.max(0, items.length - masteredTotal);

  async function saveMastery(next: Record<string, MistakeMasteryEntry>) {
    setMastery(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
    fetch("/api/learning/state", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mistakeMastery: next }),
    }).catch(() => {});
  }

  function startPracticeSession(pool: MistakeQuestionItem[]) {
    if (pool.length === 0) return;
    setPracticeQueue(pool.slice(0, 15));
    setPracticeIdx(0);
    setSelectedKey(null);
    setChecked(false);
  }

  function handleCheckPracticeAnswer() {
    if (!practiceQueue || !selectedKey) return;
    const q = practiceQueue[practiceIdx];
    const pts = Number(q.answerKey[selectedKey] ?? 0);
    const isSuccess = q.subtest === "TKP" ? pts >= 4 : pts === 5;
    const prevStreak = mastery[q.questionId]?.streak ?? q.masteryStreak ?? 0;
    const nextStreak = isSuccess ? prevStreak + 1 : 0;

    // Jadwal pengulangan pintar: benar 1x -> H+3, benar 2x -> Tuntas (H+7), salah -> H+1
    const daysAhead = nextStreak >= 2 ? 7 : nextStreak === 1 ? 3 : 1;
    const nextReviewAt = new Date(
      Date.now() + daysAhead * 24 * 60 * 60 * 1000
    ).toISOString();

    const nextMap: Record<string, MistakeMasteryEntry> = {
      ...mastery,
      [q.questionId]: {
        streak: nextStreak,
        nextReviewAt,
        lastPracticedAt: new Date().toISOString(),
      },
    };
    void saveMastery(nextMap);
    recordDailyPracticeIncrement(1);
    setChecked(true);
  }

  // ===================== PAYWALL ONLY IF FREE HAS NO HOTS #01 MISTAKES YET BUT HAS LOCKED ONES =====================
  if (!isPremium && items.length === 0 && bank.lockedMistakesCount > 0) {
    return (
      <div className="space-y-6">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-purple-400/35 bg-purple-500/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-purple-200">
            <Sparkles className="h-3 w-3" />
            Fitur Eksklusif Akses Penuh
          </span>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Bank Salah Otomatis &amp; Pengulangan Pintar
          </h1>
          <p className="mt-1 text-sm text-[#9A9AA6]">
            Setiap soal yang salah dijawab (atau TKP ≤ 3) otomatis tersimpan di sini agar kamu
            tidak mengulang kesalahan pola yang sama saat hari H ujian.
          </p>
        </div>

        {/* Stat Preview */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[
            { label: "Soal Salah Terdeteksi", value: `${bank.totalMistakes}`, accent: "text-rose-300" },
            { label: "Salah TWK", value: `${bank.bySubtest.TWK}`, accent: "text-[#00D2FF]" },
            { label: "Salah TIU", value: `${bank.bySubtest.TIU}`, accent: "text-[#A78BFA]" },
            { label: "TKP Poin ≤ 3", value: `${bank.bySubtest.TKP}`, accent: "text-amber-300" },
          ].map((s) => (
            <div key={s.label} className="rounded-2xl border border-white/[0.08] bg-[#121215] p-4">
              <div className="text-xs text-[#8C8C9A]">{s.label}</div>
              <div className={`mt-2 font-mono text-2xl font-bold ${s.accent}`}>{s.value}</div>
            </div>
          ))}
        </div>

        {/* Locked Preview Box */}
        <div className="relative overflow-hidden rounded-3xl border border-[#00D2FF]/35 bg-[#121215] p-6 sm:p-8">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 left-1/2 h-56 w-[520px] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(0,210,255,0.16),rgba(139,92,246,0.12)_50%,transparent_75%)] blur-3xl"
          />

          {bank.previewTopics.length > 0 && (
            <div className="mb-6 space-y-2 opacity-65">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#9A9AA6]">
                Contoh topik salah yang sudah terekam dari riwayat tryoutmu:
              </p>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {bank.previewTopics.slice(0, 4).map((p, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-[#0B0B0E] px-3.5 py-2.5 text-xs"
                  >
                    <span className="truncate text-white">
                      <span className="mr-1.5 font-mono text-[10px] text-[#7DE2FF]">
                        {p.subtest}
                      </span>
                      {p.topic}
                    </span>
                    <span className="shrink-0 font-mono text-[11px] text-rose-300">
                      Poin {p.lastEarnedPoints}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="relative mx-auto max-w-xl text-center">
            <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-[#00D2FF]/35 bg-[#00D2FF]/15 text-[#7DE2FF]">
              <Lock className="h-5 w-5" />
            </div>
            <h2 className="mt-4 text-xl font-bold text-white">
              Putus Rantai Salah Berulang — Buka Bank Salah Otomatis
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-[#9A9AA6] sm:text-sm">
              Dengan Akses Penuh (mulai{" "}
              <strong className="text-white">{formatRupiah(siteConfig.plans.yearly.price)}/tahun</strong>{" "}
              atau{" "}
              <strong className="text-[#7DE2FF]">
                {formatRupiah(siteConfig.plans.lifetime.price)} selamanya
              </strong>
              ), kamu bisa melatih ulang seluruh soal salahmu dengan sistem{" "}
              <strong className="text-white">Mastery 2× Benar = Tuntas</strong>, lengkap dengan
              Cara Jawab Cepat, Diagram Visual, Flashcard Sakti, Radar Waktu &amp; Roadmap 30 Hari!
            </p>
            <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
              <Link
                href="/pricing"
                className="btn-glow inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#00D2FF] to-[#3B82F6] px-6 py-3 text-xs font-bold text-[#06090F]"
              >
                Aktifkan Akses Penuh Sekarang
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/dashboard/packages"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/[0.12] bg-white/[0.04] px-5 py-3 text-xs font-semibold text-white hover:bg-white/[0.08]"
              >
                Kembali ke Katalog Tryout
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ===================== ACTIVE PRACTICE MODE (SPACED REPETITION) =====================
  if (practiceQueue && practiceQueue.length > 0) {
    const q = practiceQueue[practiceIdx];
    const bestKey =
      (Object.entries(q.answerKey).sort((a, b) => Number(b[1]) - Number(a[1]))[0]?.[0] as OptionKey) ??
      "A";
    const earnedNow = selectedKey ? Number(q.answerKey[selectedKey] ?? 0) : 0;
    const isNowGood = q.subtest === "TKP" ? earnedNow >= 4 : earnedNow === 5;
    const curStreak = mastery[q.questionId]?.streak ?? q.masteryStreak;

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#00D2FF]">
              Latihan Ulang Bank Salah • Soal {practiceIdx + 1} / {practiceQueue.length}
            </p>
            <h1 className="mt-0.5 text-lg font-bold text-white">
              {q.subtest} • {q.topic}
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <FocusAudioToggle compact />
            <button
              type="button"
              onClick={() => setPracticeQueue(null)}
              className="rounded-xl border border-white/[0.1] bg-white/[0.04] px-3.5 py-2 text-xs font-semibold text-[#D4D4E0] hover:text-white"
            >
              Keluar ke Daftar Bank Salah
            </button>
          </div>
        </div>

        <div className="rounded-2xl border border-white/[0.09] bg-[#121215] p-5 sm:p-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="rounded-full border border-rose-500/30 bg-rose-500/12 px-2.5 py-0.5 font-semibold text-rose-200">
              Skor sebelumnya: {q.lastEarnedPoints} poin (Salah {q.wrongCount}×)
            </span>
            <span className="rounded-full border border-[#00D2FF]/30 bg-[#00D2FF]/10 px-2.5 py-0.5 font-mono font-semibold text-[#7DE2FF]">
              Mastery Streak: {Math.min(2, curStreak)} / 2
            </span>
          </div>

          {q.imageUrl && (
            <div className="mb-5">
              <div className="relative inline-block overflow-hidden rounded-xl border border-white/[0.1] bg-[#0B0D14] p-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={q.imageUrl}
                  alt={`Gambar soal ${q.topic}`}
                  className="max-h-64 w-auto rounded-lg"
                />
                <button
                  type="button"
                  onClick={() => setZoomImg({ src: q.imageUrl!, alt: q.topic })}
                  className="absolute right-3 bottom-3 inline-flex items-center gap-1 rounded-lg bg-black/75 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-black"
                >
                  <Maximize2 className="h-3 w-3" />
                  Perbesar
                </button>
              </div>
            </div>
          )}

          <p className="whitespace-pre-line text-sm leading-relaxed text-[#ECECF2] sm:text-base">
            {q.questionText}
          </p>

          <div className="mt-6 grid grid-cols-1 gap-2.5">
            {q.options.map((opt) => {
              const isSelected = selectedKey === opt.key;
              const pts = Number(q.answerKey[opt.key] ?? 0);
              let style =
                "border-white/[0.09] bg-[#0B0B0E] text-[#D8D8E4] hover:border-[#00D2FF]/45";
              if (checked) {
                if (pts === 5) {
                  style = "border-emerald-500/50 bg-emerald-500/12 text-emerald-100";
                } else if (isSelected && pts < 4) {
                  style = "border-rose-500/50 bg-rose-500/12 text-rose-100";
                } else {
                  style = "border-white/[0.06] bg-[#0B0B0E]/70 text-[#8C8C9A]";
                }
              } else if (isSelected) {
                style = "border-[#00D2FF] bg-[#00D2FF]/15 text-white";
              }

              return (
                <button
                  key={opt.key}
                  type="button"
                  disabled={checked}
                  onClick={() => setSelectedKey(opt.key)}
                  className={`flex items-start gap-3 rounded-xl border p-3.5 text-left text-xs transition-all sm:text-sm ${style}`}
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-current/30 font-mono text-xs font-bold">
                    {opt.key}
                  </span>
                  <div className="min-w-0 flex-1">
                    {opt.image_url ? (
                      <div className="flex items-center gap-3">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={opt.image_url}
                          alt={`Opsi ${opt.key}`}
                          className="h-24 w-24 rounded-lg border border-white/[0.1] bg-[#0B101B]"
                        />
                        <span>{opt.text}</span>
                      </div>
                    ) : (
                      <span>{opt.text}</span>
                    )}
                  </div>
                  {checked && (
                    <span className="shrink-0 font-mono text-[11px] font-bold">
                      {pts} poin
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] pt-5">
            {!checked ? (
              <button
                type="button"
                disabled={!selectedKey}
                onClick={handleCheckPracticeAnswer}
                className="btn-glow inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#00D2FF] to-[#3B82F6] px-5 py-2.5 text-xs font-bold text-[#06090F] disabled:opacity-40"
              >
                <CheckCircle2 className="h-4 w-4" />
                Cek Jawaban &amp; Update Mastery
              </button>
            ) : (
              <div className="flex w-full flex-col gap-4">
                <div
                  className={`flex items-center justify-between gap-3 rounded-xl border p-3.5 text-xs ${
                    isNowGood
                      ? "border-emerald-500/40 bg-emerald-500/12 text-emerald-200"
                      : "border-rose-500/40 bg-rose-500/12 text-rose-200"
                  }`}
                >
                  <div className="flex items-center gap-2 font-semibold">
                    {isNowGood ? (
                      <>
                        <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                        Mantap! (+{earnedNow} poin) —{" "}
                        {curStreak >= 2
                          ? "Soal ini TUNTAS 2× berturut-turut!"
                          : "Benar 1×! Dijadwalkan review H+3 untuk dikunci tuntas."}
                      </>
                    ) : (
                      <>
                        <XCircle className="h-4 w-4 text-rose-400" />
                        Masih keliru (+{earnedNow} poin). Pelajari polanya di bawah — dijadwalkan
                        ulang besok (H+1).
                      </>
                    )}
                  </div>

                  {practiceIdx < practiceQueue.length - 1 ? (
                    <button
                      type="button"
                      onClick={() => {
                        setPracticeIdx((i) => i + 1);
                        setSelectedKey(null);
                        setChecked(false);
                      }}
                      className="btn-glow shrink-0 rounded-lg bg-[#00D2FF] px-3.5 py-1.5 text-xs font-bold text-[#06090F]"
                    >
                      Soal Berikutnya →
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setPracticeQueue(null)}
                      className="shrink-0 rounded-lg bg-emerald-500 px-3.5 py-1.5 text-xs font-bold text-[#05180E]"
                    >
                      Selesai Sesi ✓
                    </button>
                  )}
                </div>

                <RichExplanationCard
                  subtest={q.subtest}
                  orderNumber={q.orderNumber}
                  bestKey={bestKey}
                  answerKey={q.answerKey}
                  explanation={q.explanation}
                  onZoomImage={(payload) => setZoomImg(payload)}
                />
              </div>
            )}
          </div>
        </div>

        {zoomImg && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
            onClick={() => setZoomImg(null)}
          >
            <div className="relative max-w-3xl" onClick={(e) => e.stopPropagation()}>
              <button
                type="button"
                onClick={() => setZoomImg(null)}
                className="absolute -top-3 -right-3 flex h-8 w-8 items-center justify-center rounded-full bg-white text-black"
              >
                <X className="h-4 w-4" />
              </button>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={zoomImg.src} alt={zoomImg.alt} className="max-h-[85vh] rounded-xl" />
            </div>
          </div>
        )}
      </div>
    );
  }

  // ===================== MAIN BANK SALAH DASHBOARD (PREMIUM) =====================
  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-[#00D2FF]">
            Spaced Repetition • Anti-Salah Berulang
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Bank Salah Otomatis
          </h1>
          <p className="mt-1 text-sm text-[#9A9AA6]">
            Seluruh soal yang salah (TWK/TIU = 0 poin, TKP ≤ 3 poin) terkumpul otomatis. Jawab
            benar <strong className="text-white">2× berturut-turut</strong> agar statusnya berubah{" "}
            <span className="text-emerald-300">Tuntas</span>.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
          <FocusAudioToggle compact />
          {pendingTotal > 0 && (
            <button
              type="button"
              onClick={() =>
                startPracticeSession(
                  filteredItems.length > 0
                    ? filteredItems
                    : items.filter((i) => i.masteryStreak < 2)
                )
              }
              className="btn-glow inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#00D2FF] to-[#3B82F6] px-5 py-2.5 text-xs font-bold text-[#06090F]"
            >
              <Play className="h-3.5 w-3.5" />
              Latih Ulang ({Math.min(15, filteredItems.length || pendingTotal)} Soal)
            </button>
          )}
        </div>
      </div>

      {/* Free Bonus / Locked Remaining Banner for Free Users */}
      {!isPremium && (
        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-emerald-500/30 bg-gradient-to-r from-emerald-500/[0.09] via-[#111520] to-[#00D2FF]/[0.07] p-4 sm:flex-row sm:items-center">
          <div className="space-y-1 text-xs">
            <p className="font-bold text-emerald-300">
              Gratis di Paket Pembuka HOTS #01 • Sistem Mastery 2× Benar = Tuntas
            </p>
            <p className="text-[#C8D4E0]">
              {bank.lockedMistakesCount > 0
                ? `Kamu bisa melatih ${items.length} soal salah dari Paket HOTS #01 secara gratis. Masih ada ${bank.lockedMistakesCount} soal salah dari Paket #02+ yang siap dibuka lewat Akses Penuh.`
                : "Kerjakan Paket HOTS #01 (Gratis + Pembahasan) untuk mencoba fitur Bank Salah & Spaced Repetition secara penuh tanpa biaya."}
            </p>
          </div>
          <Link
            href="/pricing"
            className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-xl border border-[#00D2FF]/45 bg-[#00D2FF]/15 px-3.5 py-2 text-xs font-bold text-[#7DE2FF] hover:bg-[#00D2FF]/25 sm:self-center"
          >
            Buka Semua Paket
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}

      {/* 4 Summary Cards */}
      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        <div className="rounded-2xl border border-white/[0.08] bg-[#121215] p-4">
          <div className="flex items-center justify-between text-xs text-[#8C8C9A]">
            <span>Perlu Diulang</span>
            <AlertTriangle className="h-4 w-4 text-rose-400" />
          </div>
          <div className="mt-2 font-mono text-2xl font-bold text-rose-300">{pendingTotal}</div>
          <div className="mt-0.5 text-[11px] text-[#787886]">Belum tuntas 2× benar</div>
        </div>
        <div className="rounded-2xl border border-white/[0.08] bg-[#121215] p-4">
          <div className="flex items-center justify-between text-xs text-[#8C8C9A]">
            <span>Sudah Tuntas</span>
            <Trophy className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="mt-2 font-mono text-2xl font-bold text-emerald-300">
            {masteredTotal}
          </div>
          <div className="mt-0.5 text-[11px] text-[#787886]">Mastery streak ≥ 2×</div>
        </div>
        <div className="rounded-2xl border border-white/[0.08] bg-[#121215] p-4">
          <div className="flex items-center justify-between text-xs text-[#8C8C9A]">
            <span>TWK / TIU Salah</span>
            <BookX className="h-4 w-4 text-[#00D2FF]" />
          </div>
          <div className="mt-2 font-mono text-2xl font-bold text-white">
            {bank.bySubtest.TWK} / {bank.bySubtest.TIU}
          </div>
          <div className="mt-0.5 text-[11px] text-[#787886]">Prioritas naikkan cepat</div>
        </div>
        <div className="rounded-2xl border border-white/[0.08] bg-[#121215] p-4">
          <div className="flex items-center justify-between text-xs text-[#8C8C9A]">
            <span>TKP Poin ≤ 3</span>
            <Clock className="h-4 w-4 text-amber-300" />
          </div>
          <div className="mt-2 font-mono text-2xl font-bold text-amber-300">
            {bank.bySubtest.TKP}
          </div>
          <div className="mt-0.5 text-[11px] text-[#787886]">Pola jebakan BerAKHLAK</div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/[0.08] bg-[#121215] p-4">
        <div className="flex flex-wrap gap-1.5">
          {(["ALL", "TWK", "TIU", "TKP"] as const).map((sub) => (
            <button
              key={sub}
              type="button"
              onClick={() => setSubtestFilter(sub)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                subtestFilter === sub
                  ? "border-[#00D2FF]/45 bg-[#00D2FF]/15 text-[#7DE2FF]"
                  : "border-white/[0.08] bg-[#0B0B0E] text-[#9A9AA6] hover:text-white"
              }`}
            >
              {sub === "ALL" ? `Semua (${items.length})` : `${sub} (${bank.bySubtest[sub]})`}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5 text-xs">
          {[
            { id: "pending" as const, label: `Perlu Diulang (${pendingTotal})` },
            { id: "mastered" as const, label: `Tuntas (${masteredTotal})` },
            { id: "all" as const, label: "Semua" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`rounded-lg px-2.5 py-1.5 font-medium transition-colors ${
                statusFilter === tab.id
                  ? "bg-white/[0.1] text-white"
                  : "text-[#8C8C9A] hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Question List */}
      {filteredItems.length === 0 ? (
        <div className="rounded-2xl border border-white/[0.08] bg-[#121215] p-10 text-center">
          <p className="text-sm font-semibold text-white">
            {items.length === 0
              ? "Belum ada soal salah yang tercatat"
              : "Tidak ada soal di filter ini — mantap!"}
          </p>
          <p className="mt-1 text-xs text-[#8C8C9A]">
            {items.length === 0
              ? "Kerjakan minimal 1 paket Tryout SKD agar sistem otomatis mengumpulkan soal salahmu di sini."
              : "Coba ubah filter subtes/status atau kerjakan paket tryout baru untuk menguji kemampuanmu."}
          </p>
          <Link
            href="/dashboard/packages"
            className="btn-glow mt-4 inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#00D2FF] to-[#3B82F6] px-4 py-2 text-xs font-bold text-[#06090F]"
          >
            Buka Katalog Tryout
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredItems.slice(0, 40).map((item) => {
            const isDone = item.masteryStreak >= 2;
            return (
              <div
                key={item.questionId}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-white/[0.08] bg-[#121215] p-4 sm:flex-row sm:items-center"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-[11px]">
                    <span className="rounded bg-[#00D2FF]/15 px-1.5 py-0.5 font-mono font-bold text-[#7DE2FF]">
                      {item.subtest}
                    </span>
                    <span className="font-semibold text-white">{item.topic}</span>
                    <span className="text-[#787886]">
                      • CPNS {item.editionYear} (#{item.orderNumber})
                    </span>
                    {isDone ? (
                      <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 font-semibold text-emerald-300">
                        Tuntas ✓
                      </span>
                    ) : (
                      <span className="rounded-full bg-rose-500/15 px-2 py-0.5 font-semibold text-rose-300">
                        Streak {item.masteryStreak}/2
                      </span>
                    )}
                  </div>
                  <p className="line-clamp-2 text-xs leading-relaxed text-[#A4A4B4]">
                    {item.questionText}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => startPracticeSession([item])}
                  className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-[#00D2FF]/35 bg-[#00D2FF]/10 px-3.5 py-2 text-xs font-semibold text-[#7DE2FF] transition-colors hover:bg-[#00D2FF]/20"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Latih Soal Ini
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
