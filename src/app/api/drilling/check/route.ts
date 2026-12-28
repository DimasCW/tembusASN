import { NextResponse, type NextRequest } from "next/server";
import { getAuthenticatedSession } from "@/lib/auth/session";
import { hasFreeExplanationAccess, isPackageFreeTier } from "@/lib/config";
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
  /** True jika pembahasan & status benar/salah soal ini terbuka (Akses Penuh/Admin atau soal Paket HOTS #01 2026) */
  explanationUnlocked: boolean;
  /** True jika terbuka sebagai bonus pembahasan gratis Paket HOTS #01 (2026) */
  isFreeBonus?: boolean;
  // STRICTLY ONLY PRESENT WHEN explanationUnlocked === true (zero brute-force leak for locked packages!)
  earnedPoints?: number;
  maxPoints?: number;
  isPerfect?: boolean;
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

  const hasFullPlan = session.isPremium || session.role === "admin";
  const questionIds = [...new Set(answers.map((a) => a.questionId).filter(Boolean))];

  interface RawQuestionRow {
    id: string;
    package_id: string;
    package_slug: string;
    is_free_seed?: boolean;
    subtest: SubtestType;
    answer_key: Record<OptionKey, number>;
    explanation: string;
  }

  const questionMap = new Map<string, RawQuestionRow>();

  if (isSupabaseServerConfigured() && process.env.SUPABASE_SERVICE_ROLE_KEY) {
    const supabase = createServiceRoleClient();

    const [{ data: pkgs }, { data: rows, error }] = await Promise.all([
      supabase.from("tryout_packages").select("id, slug, is_free"),
      supabase
        .from("questions")
        .select("id, package_id, subtest, answer_key, explanation")
        .in("id", questionIds),
    ]);

    if (error) {
      return NextResponse.json(
        { error: "Gagal memeriksa jawaban drilling." },
        { status: 500 }
      );
    }

    const pkgById = new Map<string, { slug: string; is_free: boolean }>();
    for (const p of pkgs ?? []) {
      const slug = String(p.slug ?? "");
      pkgById.set(p.id as string, {
        slug,
        is_free: isPackageFreeTier(slug, Boolean(p.is_free)),
      });
    }

    for (const r of rows ?? []) {
      const pkgMeta = pkgById.get(r.package_id as string);
      if (!pkgMeta) continue;
      if (!hasFullPlan && !pkgMeta.is_free) continue;

      questionMap.set(r.id as string, {
        id: r.id as string,
        package_id: r.package_id as string,
        package_slug: pkgMeta.slug,
        subtest: r.subtest as SubtestType,
        answer_key: r.answer_key as Record<OptionKey, number>,
        explanation: String(r.explanation ?? ""),
      });
    }
  } else {
    for (const pkg of SEED_PACKAGES) {
      if (!hasFullPlan && !pkg.is_free) continue;
      for (const q of pkg.questions) {
        if (questionIds.includes(q.id)) {
          questionMap.set(q.id, {
            id: q.id,
            package_id: pkg.id,
            package_slug: pkg.slug,
            is_free_seed: pkg.is_free,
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

    const isFreeBonusPkg = hasFreeExplanationAccess(q.package_slug) || Boolean(q.is_free_seed);
    const explanationUnlocked = hasFullPlan || isFreeBonusPkg;

    if (explanationUnlocked) {
      results.push({
        questionId: q.id,
        subtest: q.subtest,
        selectedKey: ans.selectedKey,
        explanationUnlocked: true,
        isFreeBonus: !hasFullPlan && isFreeBonusPkg,
        earnedPoints,
        maxPoints,
        isPerfect,
        bestKey,
        answerKey: q.answer_key,
        explanation: q.explanation,
      });
    } else {
      // STRICT SERVER-SIDE LOCK: do NOT leak per-question key, explanation, or right/wrong status!
      results.push({
        questionId: q.id,
        subtest: q.subtest,
        selectedKey: ans.selectedKey,
        explanationUnlocked: false,
      });
    }
  }

  return NextResponse.json({
    isPremium: hasFullPlan,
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
