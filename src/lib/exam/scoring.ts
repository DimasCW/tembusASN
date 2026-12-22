import type { FullQuestion, OptionKey, SubtestType } from "@/lib/types/database";

export interface PassingGrades {
  pg_twk: number;
  pg_tiu: number;
  pg_tkp: number;
}

export interface ScoreBreakdown {
  scoreTwk: number;
  scoreTiu: number;
  scoreTkp: number;
  totalScore: number;
  passedTwk: boolean;
  passedTiu: boolean;
  passedTkp: boolean;
  passedPg: boolean;
  perQuestionPoints: Record<string, number>;
  topicStats: Array<{
    subtest: SubtestType;
    topic: string;
    earned: number;
    maxPossible: number;
    questionCount: number;
  }>;
}

/**
 * Menghitung skor resmi CAT SKD CPNS (TWK, TIU, TKP) secara seragam
 * berdasarkan answer_key per opsi (TWK/TIU: 0 atau 5; TKP: 1..5).
 */
export function calculateSkdScore(
  questions: Pick<FullQuestion, "id" | "subtest" | "topic" | "answer_key">[],
  answers: Record<string, OptionKey | null | undefined>,
  passingGrades: PassingGrades
): ScoreBreakdown {
  let scoreTwk = 0;
  let scoreTiu = 0;
  let scoreTkp = 0;

  const perQuestionPoints: Record<string, number> = {};
  const topicMap = new Map<
    string,
    { subtest: SubtestType; topic: string; earned: number; maxPossible: number; questionCount: number }
  >();

  for (const q of questions) {
    const selected = answers[q.id];
    const points = selected ? (q.answer_key[selected] ?? 0) : 0;
    perQuestionPoints[q.id] = points;

    if (q.subtest === "TWK") scoreTwk += points;
    else if (q.subtest === "TIU") scoreTiu += points;
    else if (q.subtest === "TKP") scoreTkp += points;

    const topicKey = `${q.subtest}::${q.topic}`;
    const existing = topicMap.get(topicKey) ?? {
      subtest: q.subtest,
      topic: q.topic,
      earned: 0,
      maxPossible: 0,
      questionCount: 0,
    };

    const maxPointForQuestion = Math.max(0, ...Object.values(q.answer_key));
    existing.earned += points;
    existing.maxPossible += maxPointForQuestion;
    existing.questionCount += 1;
    topicMap.set(topicKey, existing);
  }

  const passedTwk = scoreTwk >= passingGrades.pg_twk;
  const passedTiu = scoreTiu >= passingGrades.pg_tiu;
  const passedTkp = scoreTkp >= passingGrades.pg_tkp;

  return {
    scoreTwk,
    scoreTiu,
    scoreTkp,
    totalScore: scoreTwk + scoreTiu + scoreTkp,
    passedTwk,
    passedTiu,
    passedTkp,
    passedPg: passedTwk && passedTiu && passedTkp,
    perQuestionPoints,
    topicStats: Array.from(topicMap.values()),
  };
}
