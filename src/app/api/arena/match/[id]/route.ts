import { NextResponse } from "next/server";
import { getAuthenticatedSession } from "@/lib/auth/session";
import { getArenaMatchState } from "@/lib/arena/arena-store";

interface MatchRouteProps {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, { params }: MatchRouteProps) {
  const session = await getAuthenticatedSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const state = await getArenaMatchState({
    matchId: id,
    userId: session.userId,
    isPremiumOrAdmin: session.isPremium || session.role === "admin",
  });

  if (!state) {
    return NextResponse.json(
      { error: "Pertandingan tidak ditemukan atau kamu bukan pesertanya." },
      { status: 404 }
    );
  }

  return NextResponse.json(state);
}
