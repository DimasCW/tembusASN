import { NextResponse } from "next/server";
import { getAuthenticatedSession } from "@/lib/auth/session";
import { startOrJoinLiveMatchmaking } from "@/lib/arena/arena-store";
import { sanitizeArenaMode, sanitizeArenaPool } from "@/lib/arena/rank-system";

export async function POST(request: Request) {
  const session = await getAuthenticatedSession();
  if (!session) {
    return NextResponse.json({ error: "Silakan login terlebih dahulu." }, { status: 401 });
  }

  const body = (await request.json().catch(() => ({}))) as {
    mode?: string;
    pool?: string;
  };

  const mode = sanitizeArenaMode(body.mode);
  const pool = sanitizeArenaPool(body.pool);
  const isPremiumOrAdmin = session.isPremium || session.role === "admin";

  if (pool === "vip" && !isPremiumOrAdmin) {
    return NextResponse.json(
      {
        error:
          "Pool Soal Eksklusif VIP (674/2026) khusus untuk Akun Akses Penuh. Kamu tetap bisa main gratis tanpa batas di Pool Reguler!",
      },
      { status: 403 }
    );
  }

  try {
    const result = await startOrJoinLiveMatchmaking({
      userId: session.userId,
      displayName: session.fullName,
      mode,
      pool,
    });
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal memulai pencarian lawan." },
      { status: 400 }
    );
  }
}
