"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, HelpCircle, RotateCcw, Sparkles, XCircle } from "lucide-react";
import type { BelajarQuizQuestion } from "@/lib/belajar/articles";
import type { OptionKey } from "@/lib/types/database";

const KEYS: OptionKey[] = ["A", "B", "C", "D", "E"];

export function InteractiveMiniQuiz({
  questions,
  drillHref,
  drillLabel,
}: {
  questions: BelajarQuizQuestion[];
  drillHref: string;
  drillLabel: string;
}) {
  const [answers, setAnswers] = useState<Record<string, OptionKey>>({});

  const answeredCount = Object.keys(answers).length;
  const correctCount = questions.filter((q) => answers[q.id] === q.correctKey).length;
  const allAnswered = answeredCount === questions.length;

  return (
    <section className="rounded-3xl border border-[#00D2FF]/25 bg-gradient-to-b from-[#11151F] to-[#101014] p-5 sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#00D2FF]/35 bg-[#00D2FF]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#7DE2FF]">
            <HelpCircle className="h-3.5 w-3.5" />
            Mini Latihan Interaktif (Gratis Tanpa Login)
          </span>
          <h2 className="mt-2 text-lg font-bold text-white sm:text-xl">
            Uji Pemahamanmu Sekarang ({questions.length} Soal)
          </h2>
        </div>

        {answeredCount > 0 && (
          <div className="flex items-center gap-2">
            <span className="rounded-full border border-white/[0.1] bg-white/[0.04] px-3 py-1 font-mono text-xs font-semibold text-white">
              Skor: {correctCount}/{questions.length}
            </span>
            <button
              type="button"
              onClick={() => setAnswers({})}
              className="inline-flex items-center gap-1 rounded-lg border border-white/[0.1] bg-white/[0.04] px-2.5 py-1 text-xs font-medium text-[#C8C8D4] hover:bg-white/[0.08] hover:text-white"
            >
              <RotateCcw className="h-3 w-3" />
              Ulangi
            </button>
          </div>
        )}
      </div>

      <div className="mt-5 space-y-6">
        {questions.map((q, idx) => {
          const picked = answers[q.id];
          const isAnswered = Boolean(picked);
          const isCorrect = picked === q.correctKey;

          return (
            <div
              key={q.id}
              className="rounded-2xl border border-white/[0.08] bg-[#0B0D12] p-4 sm:p-5"
            >
              <p className="text-xs font-semibold uppercase tracking-wider text-[#7DE2FF]">
                Soal {idx + 1} dari {questions.length}
              </p>
              <p className="mt-2 whitespace-pre-line text-sm font-medium leading-relaxed text-white">
                {q.question}
              </p>

              <div className="mt-4 space-y-2">
                {KEYS.map((k) => {
                  const chosen = picked === k;
                  const rightOption = k === q.correctKey;

                  let style =
                    "border-white/[0.08] bg-white/[0.02] text-[#D4D4E0] hover:border-[#00D2FF]/40 hover:bg-white/[0.05]";
                  if (isAnswered) {
                    if (rightOption) {
                      style =
                        "border-emerald-500/50 bg-emerald-500/15 text-emerald-100";
                    } else if (chosen && !rightOption) {
                      style = "border-rose-500/50 bg-rose-500/15 text-rose-100";
                    } else {
                      style = "border-white/[0.05] bg-white/[0.01] text-[#6E6E7C]";
                    }
                  }

                  return (
                    <button
                      key={k}
                      type="button"
                      disabled={isAnswered}
                      onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: k }))}
                      className={`flex w-full items-start gap-3 rounded-xl border px-3.5 py-2.5 text-left text-xs leading-relaxed transition-all sm:text-sm ${style}`}
                    >
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-current/25 font-mono text-[11px] font-bold">
                        {k}
                      </span>
                      <span className="flex-1">{q.options[k]}</span>
                      {isAnswered && rightOption && (
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                      )}
                      {isAnswered && chosen && !rightOption && (
                        <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                      )}
                    </button>
                  );
                })}
              </div>

              {isAnswered && (
                <div
                  className={`mt-4 rounded-xl border p-3.5 text-xs leading-relaxed ${
                    isCorrect
                      ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-100"
                      : "border-amber-500/35 bg-amber-500/10 text-amber-100"
                  }`}
                >
                  <p className="font-bold">
                    {isCorrect
                      ? `Tepat! Jawaban benar adalah ${q.correctKey}.`
                      : `Belum tepat. Kunci jawaban adalah ${q.correctKey}.`}
                  </p>
                  <p className="mt-1 text-white/85">{q.explanation}</p>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-6 flex flex-col items-center justify-between gap-4 rounded-2xl border border-white/[0.08] bg-white/[0.03] p-4 sm:flex-row">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-bold text-white">
            <Sparkles className="h-3.5 w-3.5 text-[#00D2FF]" />
            {allAnswered
              ? `Skormu ${correctCount}/${questions.length}! Siap uji kecepatan di Simulasi CAT penuh?`
              : "Mau latihan puluhan soal HOTS lengkap dengan timer & pembahasan instan?"}
          </p>
          <p className="mt-1 text-[11px] text-[#9A9AA6]">
            Daftar gratis di TembusASN dan langsung coba Paket Super HOTS #01 + Mode Drilling.
          </p>
        </div>
        <Link
          href={drillHref}
          className="btn-glow inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#00D2FF] to-[#3B82F6] px-4 py-2.5 text-xs font-bold text-[#06090F]"
        >
          {drillLabel}
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </section>
  );
}
