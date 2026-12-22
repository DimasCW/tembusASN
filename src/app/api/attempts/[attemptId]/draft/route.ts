import { NextResponse, type NextRequest } from "next/server";
import { getAuthenticatedSession } from "@/lib/auth/session";
import { saveAttemptDraft, type DraftAnswersMap } from "@/lib/exam/attempt-store";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ attemptId: string }> }
) {
  const session = await getAuthenticatedSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { attemptId } = await context.params;
  const body = (await request.json().catch(() => ({}))) as {
    draftAnswers?: DraftAnswersMap;
  };

  if (!body.draftAnswers || typeof body.draftAnswers !== "object") {
    return NextResponse.json({ error: "Format draft jawaban tidak valid." }, { status: 400 });
  }

  const saved = await saveAttemptDraft(attemptId, session.userId, body.draftAnswers);
  if (!saved) {
    return NextResponse.json(
      { error: "Sesi ujian tidak ditemukan atau sudah selesai." },
      { status: 404 }
    );
  }

  return NextResponse.json({ ok: true, savedAt: new Date().toISOString() });
}
