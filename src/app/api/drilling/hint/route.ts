import { NextResponse, type NextRequest } from "next/server";
import { getAuthenticatedSession } from "@/lib/auth/session";
import { hasFreeExplanationAccess } from "@/lib/config";
import { parseExplanation } from "@/lib/exam/explanation-parser";
import { SEED_PACKAGES } from "@/lib/exam/seed-packages";
import { createServiceRoleClient, isSupabaseServerConfigured } from "@/lib/supabase/server";
import type { OptionKey, SubtestType } from "@/lib/types/database";

function sanitizeNoSpoiler(text: string): string {
  return text
    .replace(/\b(opsi|pilihan|jawaban)\s+[A-E]\b/gi, "$1 yang tepat")
    .replace(/\(([A-E])\)/g, "(...)");
}

export async function POST(request: NextRequest) {
  const session = await getAuthenticatedSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json().catch(() => ({}))) as {
    questionId?: string;
    step?: number;
  };
  const step = Number(body.step);
  if (!body.questionId || ![1, 2, 3].includes(step)) {
    return NextResponse.json({ error: "Parameter clue tidak valid." }, { status: 400 });
  }

  let pkgSlug = "";
  let subtest: SubtestType = "TIU";
  let topic = "";
  let answerKey: Record<OptionKey, number> | null = null;
  let explanation = "";

  if (isSupabaseServerConfigured() && process.env.SUPABASE_SERVICE_ROLE_KEY) {
    const supabase = createServiceRoleClient();
    const { data } = await supabase
      .from("questions")
      .select("id, subtest, topic, answer_key, explanation, tryout_packages(slug)")
      .eq("id", body.questionId)
      .maybeSingle();

    if (data) {
      const rel = Array.isArray(data.tryout_packages)
        ? data.tryout_packages[0]
        : data.tryout_packages;
      pkgSlug = String(rel?.slug ?? "");
      subtest = data.subtest as SubtestType;
      topic = String(data.topic ?? "");
      answerKey = (data.answer_key as Record<OptionKey, number>) ?? null;
      explanation = String(data.explanation ?? "");
    }
  } else {
    for (const pkg of SEED_PACKAGES) {
      const q = pkg.questions.find((item) => item.id === body.questionId);
      if (q) {
        pkgSlug = pkg.slug;
        subtest = q.subtest;
        topic = q.topic;
        answerKey = q.answer_key;
        explanation = q.explanation;
        break;
      }
    }
  }

  if (!answerKey) {
    return NextResponse.json({ error: "Soal tidak ditemukan." }, { status: 404 });
  }

  const unlocked =
    session.isPremium || session.role === "admin" || hasFreeExplanationAccess(pkgSlug);

  if (!unlocked) {
    return NextResponse.json({
      unlocked: false,
      step,
      message:
        "Fitur Petunjuk Bertahap (Clue 1–3 & 50:50) gratis di soal Paket HOTS #01, dan terbuka di semua 6.930 soal (63 paket termasuk 33 Eksklusif VIP) untuk Akun Akses Penuh.",
    });
  }

  const parsed = parseExplanation(explanation);

  if (step === 1) {
    const rawConcept =
      parsed.concept ??
      `Fokuskan analisismu pada konsep inti ${subtest} topik ${topic} dan cermati kata kunci di kalimat terakhir soal.`;
    return NextResponse.json({
      unlocked: true,
      step: 1,
      clueText: sanitizeNoSpoiler(rawConcept).slice(0, 240),
    });
  }

  if (step === 2) {
    const sorted = (Object.entries(answerKey) as Array<[OptionKey, number]>).sort(
      (a, b) => Number(a[1]) - Number(b[1])
    );
    const eliminatedKeys = sorted.slice(0, 2).map(([k]) => k);
    return NextResponse.json({
      unlocked: true,
      step: 2,
      eliminatedKeys,
      clueText: `Bantuan 50:50 aktif — opsi ${eliminatedKeys.join(" & ")} otomatis dicoret karena paling lemah/salah!`,
    });
  }

  const rawFormula =
    parsed.quickMethod ??
    parsed.tip ??
    `Gunakan eliminasi cepat berdasarkan syarat utama pada soal ${subtest} (${topic}).`;
  return NextResponse.json({
    unlocked: true,
    step: 3,
    clueText: sanitizeNoSpoiler(rawFormula).slice(0, 260),
  });
}
