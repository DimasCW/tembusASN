import { NextResponse, type NextRequest } from "next/server";
import { getAuthenticatedSession } from "@/lib/auth/session";
import {
  getUserLearningState,
  updateUserLearningState,
  type MistakeMasteryEntry,
} from "@/lib/learning/learning-store";

export async function GET() {
  const session = await getAuthenticatedSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const state = await getUserLearningState(session.userId);
  return NextResponse.json(state);
}

export async function PATCH(request: NextRequest) {
  const session = await getAuthenticatedSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json().catch(() => ({}))) as {
    mistakeMastery?: Record<string, MistakeMasteryEntry>;
    flashcardKnown?: string[];
    roadmapCompleted?: number[];
  };

  const patch: Parameters<typeof updateUserLearningState>[1] = {};
  if (body.mistakeMastery && typeof body.mistakeMastery === "object") {
    patch.mistakeMastery = body.mistakeMastery;
  }
  if (Array.isArray(body.flashcardKnown)) {
    patch.flashcardKnown = body.flashcardKnown.filter((x) => typeof x === "string").slice(0, 200);
  }
  if (Array.isArray(body.roadmapCompleted)) {
    patch.roadmapCompleted = body.roadmapCompleted
      .map((n) => Number(n))
      .filter((n) => Number.isInteger(n) && n >= 1 && n <= 30);
  }

  const updated = await updateUserLearningState(session.userId, patch);
  return NextResponse.json(updated);
}
