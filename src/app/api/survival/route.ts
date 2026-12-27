import { NextResponse } from "next/server";
import { getAuthenticatedSession } from "@/lib/auth/session";
import {
  FREE_SURVIVAL_DAILY_LIMIT,
  getSurvivalHallOfFame,
  gradeSurvivalAnswer,
  recordSurvivalRun,
  sampleSurvivalQuestions,
  type SurvivalMode,
  type SurvivalPool,
} from "@/lib/learning/survival-store";
import type { OptionKey } from "@/lib/types/database";

export async function GET() {
  const session = await getAuthenticatedSession();
  if (!session) {
    return NextResponse.json({ error: "Silakan login terlebih dahulu." }, { status: 401 });
  }
  const hof = await getSurvivalHallOfFame(session.userId);
  return NextResponse.json(hof);
}

export async function POST(request: Request) {
  const session = await getAuthenticatedSession();
  if (!session) {
    return NextResponse.json({ error: "Silakan login terlebih dahulu." }, { status: 401 });
  }

  const isPremiumOrAdmin = session.isPremium || session.role === "admin";
  const body = (await request.json().catch(() => ({}))) as {
    action?: "start" | "check" | "finish";
    mode?: string;
    pool?: string;
    questionId?: string;
    selectedKey?: OptionKey | null;
    streakCount?: number;
    totalPoints?: number;
    livesLeft?: number;
  };

  if (body.action === "start") {
    const rawMode = (body.mode ?? "ALL").toUpperCase();
    const mode: SurvivalMode =
      rawMode === "TWK" || rawMode === "TIU" || rawMode === "TKP" ? rawMode : "ALL";
    const pool: SurvivalPool = body.pool === "vip" ? "vip" : "regular";

    if (!isPremiumOrAdmin && (pool === "vip" || mode !== "ALL")) {
      return NextResponse.json(
        {
          error:
            "Mode Fokus Subtes & Pool VIP 674/2026 khusus Akun Akses Penuh. Akun Gratis bebas main Mode Campuran (Reguler) 2×/hari!",
        },
        { status: 403 }
      );
    }

    if (!isPremiumOrAdmin) {
      const hof = await getSurvivalHallOfFame(session.userId);
      if (!hof.migrationRequired && hof.todayRunsUsed >= FREE_SURVIVAL_DAILY_LIMIT) {
        return NextResponse.json(
          {
            quotaReached: true,
            error: `Kuota gratis ${FREE_SURVIVAL_DAILY_LIMIT}× Mode Survival hari ini sudah terpakai. Upgrade Premium untuk 3 Nyawa & main TANPA BATAS!`,
          },
          { status: 403 }
        );
      }
    }

    const questions = await sampleSurvivalQuestions(mode, pool, 40);
    if (questions.length === 0) {
      return NextResponse.json(
        { error: "Bank soal belum tersedia untuk mode ini." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      mode,
      pool,
      initialLives: isPremiumOrAdmin ? 3 : 2,
      questions,
    });
  }

  if (body.action === "check") {
    if (!body.questionId) {
      return NextResponse.json({ error: "questionId wajib diisi." }, { status: 400 });
    }
    const res = await gradeSurvivalAnswer({
      questionId: body.questionId,
      selectedKey: body.selectedKey ?? null,
    });
    return NextResponse.json(res);
  }

  if (body.action === "finish") {
    const rawMode = (body.mode ?? "ALL").toUpperCase();
    const mode: SurvivalMode =
      rawMode === "TWK" || rawMode === "TIU" || rawMode === "TKP" ? rawMode : "ALL";
    const pool: SurvivalPool = body.pool === "vip" ? "vip" : "regular";

    await recordSurvivalRun({
      userId: session.userId,
      displayName: session.fullName,
      mode,
      pool,
      streakCount: Number(body.streakCount ?? 0),
      totalPoints: Number(body.totalPoints ?? 0),
      livesLeft: Number(body.livesLeft ?? 0),
    });

    const hof = await getSurvivalHallOfFame(session.userId);
    return NextResponse.json({ ok: true, hof });
  }

  return NextResponse.json({ error: "Aksi tidak valid." }, { status: 400 });
}
