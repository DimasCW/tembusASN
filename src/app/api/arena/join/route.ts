import { NextResponse } from "next/server";
import { getAuthenticatedSession } from "@/lib/auth/session";
import { joinArenaMatch } from "@/lib/arena/arena-store";

export async function POST(request: Request) {
  const session = await getAuthenticatedSession();
  if (!session) {
    return NextResponse.json({ error: "Silakan login terlebih dahulu." }, { status: 401 });
  }

  const body = (await request.json().catch(() => ({}))) as {
    roomCode?: string;
    matchId?: string;
  };

  try {
    const result = await joinArenaMatch({
      userId: session.userId,
      displayName: session.fullName,
      isPremiumOrAdmin: session.isPremium || session.role === "admin",
      roomCode: body.roomCode,
      matchId: body.matchId,
    });
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal bergabung ke pertandingan." },
      { status: 400 }
    );
  }
}
