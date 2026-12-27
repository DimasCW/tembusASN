import { NextResponse } from "next/server";
import { getAuthenticatedSession } from "@/lib/auth/session";
import {
  cancelWaitingMatch,
  convertWaitingToOpenChallenge,
  getArenaMatchState,
  recordArenaAnswer,
  submitArenaFinish,
} from "@/lib/arena/arena-store";
import type { OptionKey } from "@/lib/types/database";

interface ActionRouteProps {
  params: Promise<{ id: string }>;
}

export async function POST(request: Request, { params }: ActionRouteProps) {
  const session = await getAuthenticatedSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const body = (await request.json().catch(() => ({}))) as {
    action?: "answer" | "submit" | "convert_open" | "cancel";
    questionId?: string;
    selectedKey?: OptionKey;
    finalAnswers?: Record<string, OptionKey>;
  };

  try {
    if (body.action === "answer") {
      if (
        !body.questionId ||
        !body.selectedKey ||
        !["A", "B", "C", "D", "E"].includes(body.selectedKey)
      ) {
        return NextResponse.json({ error: "Jawaban tidak valid." }, { status: 400 });
      }
      const graded = await recordArenaAnswer({
        matchId: id,
        userId: session.userId,
        questionId: body.questionId,
        selectedKey: body.selectedKey,
      });
      return NextResponse.json({ ok: true, ...graded });
    }

    if (body.action === "submit") {
      await submitArenaFinish({
        matchId: id,
        userId: session.userId,
        finalAnswers: body.finalAnswers,
      });
      const state = await getArenaMatchState({
        matchId: id,
        userId: session.userId,
        isPremiumOrAdmin: session.isPremium || session.role === "admin",
      });
      return NextResponse.json({ ok: true, state });
    }

    if (body.action === "convert_open") {
      const ok = await convertWaitingToOpenChallenge(id, session.userId);
      const state = await getArenaMatchState({
        matchId: id,
        userId: session.userId,
        isPremiumOrAdmin: session.isPremium || session.role === "admin",
      });
      return NextResponse.json({ ok, state });
    }

    if (body.action === "cancel") {
      const ok = await cancelWaitingMatch(id, session.userId);
      return NextResponse.json({ ok });
    }

    return NextResponse.json({ error: "Aksi tidak dikenali." }, { status: 400 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal memproses aksi Arena." },
      { status: 400 }
    );
  }
}
