"use client";

import { CheckCircle2, XCircle } from "lucide-react";
import { parseExplanation } from "@/lib/exam/explanation-parser";
import type { OptionKey, QuestionOption, SubtestType } from "@/lib/types/database";

interface AnswerComparisonBoxProps {
  subtest: SubtestType;
  options: QuestionOption[];
  selectedKey: OptionKey | null;
  bestKey: OptionKey;
  answerKey: Record<OptionKey, number>;
  explanation: string;
}

export function AnswerComparisonBox({
  subtest,
  options,
  selectedKey,
  bestKey,
  answerKey,
  explanation,
}: AnswerComparisonBoxProps) {
  if (!selectedKey || selectedKey === bestKey) return null;

  const pickedOpt = options.find((o) => o.key === selectedKey);
  const bestOpt = options.find((o) => o.key === bestKey);
  const pickedPts = Number(answerKey[selectedKey] ?? 0);
  const bestPts = Number(answerKey[bestKey] ?? 5);

  const parsed = parseExplanation(explanation);
  const matchingTrap =
    parsed.traps.find((t) => new RegExp(`\\b${selectedKey}\\b`).test(t)) ??
    parsed.traps[0] ??
    (subtest === "TKP"
      ? `Opsi ${selectedKey} baru meraih ${pickedPts} poin karena masih kurang proaktif/solutif dibanding opsi poin ${bestPts}.`
      : `Opsi ${selectedKey} merupakan pengecoh yang tidak memenuhi syarat inti pertanyaan.`);

  const whyBest =
    parsed.quickMethod ??
    parsed.concept ??
    `Opsi ${bestKey} paling tepat dan meraih poin maksimal (+${bestPts} poin).`;

  return (
    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
      <div className="rounded-xl border border-rose-500/35 bg-rose-500/[0.07] p-4">
        <div className="flex items-center justify-between gap-2 text-xs font-bold text-rose-300">
          <span className="inline-flex items-center gap-1.5">
            <XCircle className="h-4 w-4 shrink-0" />
            Kenapa Pilihanmu ({selectedKey}) Belum Maksimal
          </span>
          <span className="rounded bg-rose-500/20 px-2 py-0.5 font-mono text-[10px]">
            +{pickedPts} pt
          </span>
        </div>
        {pickedOpt?.text && (
          <p className="mt-2 line-clamp-2 text-xs font-semibold text-white/90">
            “{pickedOpt.text}”
          </p>
        )}
        <p className="mt-1.5 text-xs leading-relaxed text-rose-100/85">{matchingTrap}</p>
      </div>

      <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/[0.07] p-4">
        <div className="flex items-center justify-between gap-2 text-xs font-bold text-emerald-300">
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            Kenapa Kunci ({bestKey}) Paling Tepat
          </span>
          <span className="rounded bg-emerald-500/20 px-2 py-0.5 font-mono text-[10px]">
            +{bestPts} pt
          </span>
        </div>
        {bestOpt?.text && (
          <p className="mt-2 line-clamp-2 text-xs font-semibold text-white/95">
            “{bestOpt.text}”
          </p>
        )}
        <p className="mt-1.5 text-xs leading-relaxed text-emerald-100/90">{whyBest}</p>
      </div>
    </div>
  );
}
