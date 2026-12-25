"use client";

import { useEffect, useState } from "react";
import { Building2, Check, CheckCircle2, Edit3, Target } from "lucide-react";
import {
  AGENCY_PRESETS,
  DEFAULT_TARGET_AGENCY,
  loadTargetAgency,
  saveTargetAgency,
  type SavedTargetAgency,
} from "@/lib/learning/target-agency";

interface TargetAgencyCardProps {
  currentScore: number | null;
  scoreLabel?: string;
}

export function TargetAgencyCard({
  currentScore,
  scoreLabel = "Skor Terbaikmu",
}: TargetAgencyCardProps) {
  const [target, setTarget] = useState<SavedTargetAgency>(DEFAULT_TARGET_AGENCY);
  const [editing, setEditing] = useState(false);
  const [customName, setCustomName] = useState("");
  const [customScore, setCustomScore] = useState("420");

  useEffect(() => {
    const sync = () => {
      const loaded = loadTargetAgency();
      setTarget(loaded);
      setCustomName(loaded.name);
      setCustomScore(String(loaded.targetScore));
    };
    sync();
    window.addEventListener("tembusasn-target-agency-updated", sync);
    return () => window.removeEventListener("tembusasn-target-agency-updated", sync);
  }, []);

  function selectPreset(presetId: string, name: string, targetScore: number) {
    const next: SavedTargetAgency = { presetId, name, targetScore };
    setTarget(next);
    setCustomName(name);
    setCustomScore(String(targetScore));
    saveTargetAgency(next);
    setEditing(false);
  }

  function saveCustom() {
    const score = Math.min(550, Math.max(311, Number(customScore) || 420));
    const name = customName.trim() || "Instansi Impianku";
    const next: SavedTargetAgency = { presetId: "custom", name, targetScore: score };
    setTarget(next);
    saveTargetAgency(next);
    setEditing(false);
  }

  const gap = currentScore !== null ? target.targetScore - currentScore : null;
  const reached = gap !== null && gap <= 0;
  const pct =
    currentScore !== null
      ? Math.min(100, Math.round((currentScore / target.targetScore) * 100))
      : 0;
  const neededQuestions = gap && gap > 0 ? Math.ceil(gap / 5) : 0;

  return (
    <section className="rounded-2xl border border-[#00D2FF]/25 bg-gradient-to-r from-[#111827] via-[#121218] to-[#171326] p-5">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#00D2FF]/35 bg-[#00D2FF]/12 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#7DE2FF]">
              <Building2 className="h-3 w-3" />
              Target Instansi Impian
            </span>
            <span className="font-mono text-xs font-bold text-white">{target.name}</span>
          </div>

          <div className="flex flex-wrap items-baseline gap-3">
            <div className="text-xs text-[#9A9AA8]">
              {scoreLabel}:{" "}
              <strong className="font-mono text-base text-white">
                {currentScore !== null ? currentScore : "—"}
              </strong>{" "}
              / <strong className="font-mono text-[#7DE2FF]">{target.targetScore}</strong>
            </div>

            {currentScore !== null ? (
              reached ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-bold text-emerald-300">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Melampaui Target! (+{Math.abs(gap ?? 0)} poin)
                </span>
              ) : (
                <span className="text-xs font-semibold text-amber-200">
                  Kurang <strong className="font-mono text-amber-300">+{gap} poin</strong> lagi —
                  cukup tingkatkan ~{neededQuestions} soal TWK/TIU!
                </span>
              )
            ) : (
              <span className="text-xs text-[#9A9AA8]">
                Kerjakan 1 tryout dulu untuk melihat jarak skormu ke {target.name}.
              </span>
            )}
          </div>

          <div className="h-2 max-w-xl overflow-hidden rounded-full bg-white/[0.08]">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                reached
                  ? "bg-gradient-to-r from-emerald-400 to-[#00D2FF]"
                  : "bg-gradient-to-r from-[#00D2FF] to-[#8B5CF6]"
              }`}
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>

        <button
          type="button"
          onClick={() => setEditing((v) => !v)}
          className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-xl border border-white/[0.12] bg-white/[0.04] px-3.5 py-2 text-xs font-semibold text-white hover:border-[#00D2FF]/45 hover:text-[#7DE2FF] sm:self-center"
        >
          <Edit3 className="h-3.5 w-3.5" />
          {editing ? "Tutup" : "Ubah Instansi"}
        </button>
      </div>

      {editing && (
        <div className="mt-4 space-y-3 border-t border-white/[0.08] pt-4">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {AGENCY_PRESETS.map((p) => {
              const active = target.presetId === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => selectPreset(p.id, p.name, p.targetScore)}
                  className={`rounded-xl border p-3 text-left transition-all ${
                    active
                      ? "border-[#00D2FF]/60 bg-[#00D2FF]/15 text-white"
                      : "border-white/[0.08] bg-[#0B0C12] text-[#C8C8D4] hover:border-white/[0.2]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs font-bold">
                    <span className="truncate">{p.name}</span>
                    <span className="shrink-0 font-mono text-[#7DE2FF]">{p.targetScore}+</span>
                  </div>
                  <p className="mt-1 text-[10.5px] text-[#8C8C9A]">{p.note}</p>
                </button>
              );
            })}
          </div>

          <div className="flex flex-col gap-2 rounded-xl border border-white/[0.08] bg-[#0B0C12] p-3 sm:flex-row sm:items-center">
            <Target className="hidden h-4 w-4 shrink-0 text-[#00D2FF] sm:block" />
            <input
              type="text"
              value={customName}
              onChange={(e) => setCustomName(e.target.value)}
              placeholder="Atau ketik nama instansi incaranmu..."
              className="flex-1 rounded-lg border border-white/[0.1] bg-[#12141E] px-3 py-2 text-xs text-white focus:border-[#00D2FF]/60 focus:outline-none"
            />
            <input
              type="number"
              min={311}
              max={550}
              value={customScore}
              onChange={(e) => setCustomScore(e.target.value)}
              className="w-full rounded-lg border border-white/[0.1] bg-[#12141E] px-3 py-2 font-mono text-xs font-bold text-white sm:w-24"
            />
            <button
              type="button"
              onClick={saveCustom}
              className="inline-flex items-center justify-center gap-1 rounded-lg bg-[#00D2FF] px-3.5 py-2 text-xs font-bold text-[#06090F]"
            >
              <Check className="h-3.5 w-3.5" />
              Simpan
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
