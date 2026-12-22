import { NextResponse, type NextRequest } from "next/server";
import { getAuthenticatedSession } from "@/lib/auth/session";
import {
  submitAttemptAndScore,
  type DraftAnswersMap,
} from "@/lib/exam/attempt-store";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ attemptId: string }> }
) {
  const session = await getAuthenticatedSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { attemptId } = await context.params;
  const body = (await request.json().catch(() => ({}))) as {
    answers?: DraftAnswersMap;
  };

  const result = await submitAttemptAndScore({
    attemptId,
    userId: session.userId,
    incomingAnswers: body.answers,
  });

  if (!result) {
    return NextResponse.json({ error: "Sesi ujian tidak ditemukan." }, { status: 404 });
  }

  return NextResponse.json({
    attemptId: result.attempt.id,
    scoreTwk: result.attempt.scoreTwk,
    scoreTiu: result.attempt.scoreTiu,
    scoreTkp: result.attempt.scoreTkp,
    totalScore: result.attempt.totalScore,
    passedPg: result.attempt.passedPg,
    resultUrl: `/result/${result.attempt.id}`,
  });
}
