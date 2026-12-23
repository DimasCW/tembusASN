import { NextResponse, type NextRequest } from "next/server";
import { getAuthenticatedSession } from "@/lib/auth/session";
import { SEED_PACKAGES } from "@/lib/exam/seed-packages";
import { createServiceRoleClient, isSupabaseServerConfigured } from "@/lib/supabase/server";
import type { OptionKey, SubtestType } from "@/lib/types/database";

interface SubmittedAnswer {
  questionId: string;
  selectedKey: OptionKey | null;
}

export interface DrillCheckedItem {
  questionId: string;
  subtest: SubtestType;
  selectedKey: OptionKey | null;
  earnedPoints: number;
  maxPoints: number;
  isPerfect: boolean;
  // STRICTLY ONLY PRESENT WHEN isPremium === true!
  bestKey?: OptionKey;
  answerKey?: Record<OptionKey, number>;
  explanation?: string;
}

export async function POST(request: NextRequest) {
  const session = await getAuthenticatedSession();
  if (!session) {
    return NextResponse.json({ error: "Silakan login terlebih dahulu." }, { status: 401 });
  }

  const body = (await request.json().catch(() => ({}))) as {
    answers?: SubmittedAnswer[];
  };
  const answers = Array.isArray(body.answers) ? body.answers.slice(0, 50) : [];
  if (answers.length === 0) {
    return NextResponse.json({ error: "Tidak ada jawaban yang dikirim." }, { status: 400 });
  }

  const canRevealExplanations = session.isPremium || session.role === "admin";
  const questionIds = [...new Set(answers.map((a) => a.questionId).filter(Boolean))];

  interface RawQuestionRow {
    id: string;
    package_id: string;
    subtest: SubtestType;
    answer_key: Record<OptionKey, number>;
    explanation: string;
  }

  const questionMap = new Map<string, RawQuestionRow>();

  if (isSupabaseServerConfigured() && process.env.SUPABASE_SERVICE_ROLE_KEY) {
    const supabase = createServiceRoleClient();

    // Enforce free-user scope on package_id as well
    let allowedFreePkgIds: Set<string> | null = null;
    if (!canRevealExplanations) {
      const { data: freePkgs } = await supabase
        .from("tryout_packages")
        .select("id")
        .eq("is_free", true);
      allowedFreePkgIds = new Set((freePkgs ?? []).map((p) => p.id as string));
    }

    const { data: rows, error } = await supabase
      .from("questions")
      .select("id, package_id, subtest, answer_key, explanation")
      .in("id", questionIds);

    if (error) {
      return NextResponse.json(
        { error: "Gagal memeriksa jawaban drilling." },
        { status: 500 }
      );
    }

    for (const r of rows ?? []) {
      if (allowedFreePkgIds && !allowedFreePkgIds.has(r.package_id as string)) {
        continue;
      }
      questionMap.set(r.id as string, {
        id: r.id as string,
        package_id: r.package_id as string,
        subtest: r.subtest as SubtestType,
        answer_key: r.answer_key as Record<OptionKey, number>,
        explanation: String(r.explanation ?? ""),
      });
    }
  } else {
    for (const pkg of SEED_PACKAGES) {
      if (!canRevealExplanations && !pkg.is_free) continue;
      for (const q of pkg.questions) {
        if (questionIds.includes(q.id)) {
          questionMap.set(q.id, {
            id: q.id,
            package_id: pkg.id,
            subtest: q.subtest,
            answer_key: q.answer_key,
            explanation: q.explanation,
          });
        }
      }
    }
  }

  const results: DrillCheckedItem[] = [];
  let totalEarned = 0;
  let totalMax = 0;
  let perfectCount = 0;

  for (const ans of answers) {
    const q = questionMap.get(ans.questionId);
    if (!q) continue;

    const maxPoints = Math.max(...Object.values(q.answer_key));
    const bestKey = (Object.entries(q.answer_key).find(
      ([, pts]) => pts === maxPoints
    )?.[0] ?? "A") as OptionKey;
    const earnedPoints = ans.selectedKey ? Number(q.answer_key[ans.selectedKey] ?? 0) : 0;
    const isPerfect = earnedPoints === maxPoints;

    totalEarned += earnedPoints;
    totalMax += maxPoints;
    if (isPerfect) perfectCount++;

    const item: DrillCheckedItem = {
      questionId: q.id,
      subtest: q.subtest,
      selectedKey: ans.selectedKey,
      earnedPoints,
      maxPoints,
      isPerfect,
    };

    // 100% SERVER-SIDE PAYWALL: ONLY attach answerKey, bestKey & explanation for Premium/Admin!
    if (canRevealExplanations) {
      item.bestKey = bestKey;
      item.answerKey = q.answer_key;
      item.explanation = q.explanation;
    }

    results.push(item);
  }

  return NextResponse.json({
    isPremium: canRevealExplanations,
    results,
    summary: {
      totalQuestions: results.length,
      perfectCount,
      totalEarned,
      totalMax,
      accuracyPct: totalMax > 0 ? Math.round((totalEarned / totalMax) * 100) : 0,
    },
  });
}
