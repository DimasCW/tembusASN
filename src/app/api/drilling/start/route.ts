import { NextResponse, type NextRequest } from "next/server";
import { getAuthenticatedSession } from "@/lib/auth/session";
import { hasFreeExplanationAccess, siteConfig } from "@/lib/config";
import {
  matchesDrillTopic,
  type DrillMode,
  type DrillSubtestFilter,
} from "@/lib/drilling/catalog";
import { SEED_PACKAGES, stripSensitiveQuestionFields } from "@/lib/exam/seed-packages";
import { createServiceRoleClient, isSupabaseServerConfigured } from "@/lib/supabase/server";
import type { PublicQuestion, QuestionOption, SubtestType } from "@/lib/types/database";

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export async function POST(request: NextRequest) {
  const session = await getAuthenticatedSession();
  if (!session) {
    return NextResponse.json(
      { error: "Silakan login terlebih dahulu untuk mulai Mode Drilling." },
      { status: 401 }
    );
  }

  const body = (await request.json().catch(() => ({}))) as {
    subtest?: DrillSubtestFilter;
    topicId?: string;
    count?: number;
    mode?: DrillMode;
  };

  const subtest: DrillSubtestFilter =
    body.subtest === "TWK" || body.subtest === "TIU" || body.subtest === "TKP"
      ? body.subtest
      : "ALL";
  const topicId = (body.topicId ?? "ALL").trim();
  const requestedCount = Math.min(30, Math.max(5, Number(body.count) || 10));
  const mode: DrillMode = body.mode === "sprint" ? "sprint" : "instant";

  const canAccessAllPackages = session.isPremium || session.role === "admin";
  let candidateQuestions: PublicQuestion[] = [];

  if (isSupabaseServerConfigured() && process.env.SUPABASE_SERVICE_ROLE_KEY) {
    const supabase = createServiceRoleClient();

    // Fetch allowed package IDs:
    // - Premium/Admin: semua paket published
    // - Akun Gratis: khusus paket soal gratis lengkap pembahasan (HOTS #01 2026 & 2027) agar 100% soal drilling bisa dicek & dibahas langsung
    let packageIds: string[] = [];
    if (canAccessAllPackages) {
      const { data: pkgs, error: pkgErr } = await supabase
        .from("tryout_packages")
        .select("id")
        .eq("is_published", true);
      if (pkgErr) {
        return NextResponse.json(
          { error: "Gagal memuat paket soal untuk drilling." },
          { status: 500 }
        );
      }
      packageIds = (pkgs ?? []).map((p) => p.id);
    } else {
      const { data: freeExplainPkgs, error: pkgErr } = await supabase
        .from("tryout_packages")
        .select("id")
        .eq("is_published", true)
        .in("slug", [...siteConfig.freeExplanationSlugs]);
      if (pkgErr) {
        return NextResponse.json(
          { error: "Gagal memuat paket soal gratis untuk drilling." },
          { status: 500 }
        );
      }
      packageIds = (freeExplainPkgs ?? []).map((p) => p.id);

      // Fallback bila slug default belum ada di DB: gunakan paket is_free=true
      if (packageIds.length === 0) {
        const { data: fallbackPkgs } = await supabase
          .from("tryout_packages")
          .select("id")
          .eq("is_published", true)
          .eq("is_free", true);
        packageIds = (fallbackPkgs ?? []).map((p) => p.id);
      }
    }

    if (packageIds.length === 0) {
      return NextResponse.json(
        { error: "Belum ada paket soal aktif yang tersedia." },
        { status: 404 }
      );
    }

    // STRICT SECURITY: Select ONLY public question columns (NEVER answer_key / explanation!)
    // For large Premium banks (80+ packages), sample 16 random packages first for fast <150ms response
    const queryPackageIds =
      canAccessAllPackages && packageIds.length > 16
        ? shuffleArray(packageIds).slice(0, 16)
        : packageIds;

    const allRows: Array<Record<string, unknown>> = [];
    for (let offset = 0; offset < 25000; offset += 1000) {
      let qQuery = supabase
        .from("questions")
        .select("id, package_id, order_number, subtest, topic, question_text, image_url, options")
        .in("package_id", queryPackageIds);

      if (subtest !== "ALL") {
        qQuery = qQuery.eq("subtest", subtest);
      }

      const { data: chunk, error: qErr } = await qQuery.range(offset, offset + 999);
      if (qErr) {
        return NextResponse.json(
          { error: "Gagal mengambil daftar soal drilling." },
          { status: 500 }
        );
      }
      if (!chunk || chunk.length === 0) break;
      allRows.push(...(chunk as Array<Record<string, unknown>>));
      if (chunk.length < 1000) break;
    }

    candidateQuestions = allRows
      .filter((row) => matchesDrillTopic(subtest, topicId, String(row.topic ?? "")))
      .map((row) => ({
        id: row.id as string,
        package_id: row.package_id as string,
        order_number: Number(row.order_number),
        subtest: row.subtest as SubtestType,
        topic: String(row.topic ?? ""),
        question_text: String(row.question_text ?? ""),
        image_url: (row.image_url as string | null) ?? null,
        options: (row.options as QuestionOption[]) ?? [],
      }));
  } else {
    // Local seed fallback when Supabase isn't configured
    const freeExplainSeeds = SEED_PACKAGES.filter((p) => hasFreeExplanationAccess(p.slug));
    const allowedPkgs = canAccessAllPackages
      ? SEED_PACKAGES
      : freeExplainSeeds.length > 0
        ? freeExplainSeeds
        : SEED_PACKAGES.filter((p) => p.is_free);
    candidateQuestions = allowedPkgs
      .flatMap((p) => p.questions)
      .filter(
        (q) =>
          (subtest === "ALL" || q.subtest === subtest) &&
          matchesDrillTopic(subtest, topicId, q.topic)
      )
      .map(stripSensitiveQuestionFields);
  }

  if (candidateQuestions.length === 0) {
    return NextResponse.json(
      {
        error:
          "Belum ada soal yang cocok pada filter topik ini. Coba pilih topik lain atau 'Semua Topik'.",
      },
      { status: 404 }
    );
  }

  const picked = shuffleArray(candidateQuestions)
    .slice(0, requestedCount)
    .map((q, idx) => ({
      ...q,
      order_number: idx + 1,
    }));

  return NextResponse.json({
    questions: picked,
    totalMatchingPool: candidateQuestions.length,
    isPremium: canAccessAllPackages,
    mode,
    secondsTotal: mode === "sprint" ? picked.length * 55 : null,
  });
}
