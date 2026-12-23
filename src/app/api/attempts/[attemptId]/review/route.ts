import { NextResponse, type NextRequest } from "next/server";
import { getAuthenticatedSession } from "@/lib/auth/session";
import { hasFreeExplanationAccess } from "@/lib/config";
import { getAttemptById, getQuestionsForPackageId } from "@/lib/exam/attempt-store";
import { calculateSkdScore } from "@/lib/exam/scoring";
import type { OptionKey } from "@/lib/types/database";

/**
 * Endpoint Review Pembahasan dengan Server-Side Paywall 100%:
 * - Akun Gratis: TIDAK pernah menerima answer_key, earned_points, maupun explanation.
 * - Akun Premium: Menerima kunci jawaban, bobot poin 1-5, dan pembahasan lengkap.
 */
export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ attemptId: string }> }
) {
  const session = await getAuthenticatedSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { attemptId } = await context.params;
  const attempt = await getAttemptById(attemptId, session.userId);
  if (!attempt || attempt.status !== "submitted") {
    return NextResponse.json({ error: "Hasil ujian tidak ditemukan." }, { status: 404 });
  }

  const questions = await getQuestionsForPackageId(attempt.packageId);
  const flatAnswers: Record<string, OptionKey | null> = {};
  for (const [qId, entry] of Object.entries(attempt.draftAnswers)) {
    flatAnswers[qId] = entry?.selectedKey ?? null;
  }

  const breakdown = calculateSkdScore(questions, flatAnswers, {
    pg_twk: attempt.pgTwk,
    pg_tiu: attempt.pgTiu,
    pg_tkp: attempt.pgTkp,
  });

  // PAYWALL 100% DI SERVER: Akun gratis hanya terbuka pembahasannya di Paket HOTS #01 (2026)
  const canViewExplanations =
    session.isPremium ||
    session.role === "admin" ||
    hasFreeExplanationAccess(attempt.packageSlug);

  if (!canViewExplanations) {
    return NextResponse.json({
      isPremium: false,
      summary: {
        attemptId: attempt.id,
        packageTitle: attempt.packageTitle,
        scoreTwk: attempt.scoreTwk,
        scoreTiu: attempt.scoreTiu,
        scoreTkp: attempt.scoreTkp,
        totalScore: attempt.totalScore,
        passedPg: attempt.passedPg,
      },
      topicStats: breakdown.topicStats,
      reviewQuestions: null,
    });
  }

  return NextResponse.json({
    isPremium: true,
    summary: {
      attemptId: attempt.id,
      packageTitle: attempt.packageTitle,
      scoreTwk: attempt.scoreTwk,
      scoreTiu: attempt.scoreTiu,
      scoreTkp: attempt.scoreTkp,
      totalScore: attempt.totalScore,
      passedPg: attempt.passedPg,
    },
    topicStats: breakdown.topicStats,
    reviewQuestions: questions.map((q) => ({
      id: q.id,
      order_number: q.order_number,
      subtest: q.subtest,
      topic: q.topic,
      question_text: q.question_text,
      image_url: q.image_url ?? null,
      options: q.options,
      selectedKey: flatAnswers[q.id] ?? null,
      earnedPoints: breakdown.perQuestionPoints[q.id] ?? 0,
      answerKey: q.answer_key,
      explanation: q.explanation,
    })),
  });
}
