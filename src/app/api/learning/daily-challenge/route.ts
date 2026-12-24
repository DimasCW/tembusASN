import { NextResponse, type NextRequest } from "next/server";
import { getAuthenticatedSession } from "@/lib/auth/session";
import { hasFreeExplanationAccess, siteConfig } from "@/lib/config";
import { SEED_PACKAGES, stripSensitiveQuestionFields } from "@/lib/exam/seed-packages";
import { updateUserLearningState } from "@/lib/learning/learning-store";
import { createServiceRoleClient, isSupabaseServerConfigured } from "@/lib/supabase/server";
import type { FullQuestion, OptionKey, QuestionOption, SubtestType } from "@/lib/types/database";

function getTodayWib(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function hashDateToIndex(dateStr: string, mod: number): number {
  let hash = 2166136261;
  for (let i = 0; i < dateStr.length; i++) {
    hash ^= dateStr.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash) % Math.max(1, mod);
}

function getChallengeNumber(dateStr: string): number {
  const epoch = Date.parse("2026-01-01T00:00:00+07:00");
  const cur = Date.parse(`${dateStr}T00:00:00+07:00`);
  return Math.max(1, Math.floor((cur - epoch) / 86_400_000) + 1);
}

async function loadFreePoolQuestions(): Promise<
  Array<FullQuestion & { packageTitle: string; packageSlug: string }>
> {
  if (isSupabaseServerConfigured() && process.env.SUPABASE_SERVICE_ROLE_KEY) {
    const supabase = createServiceRoleClient();
    const { data: pkgs } = await supabase
      .from("tryout_packages")
      .select("id, slug, title")
      .in("slug", [...siteConfig.freeExplanationSlugs])
      .eq("is_published", true);

    if (pkgs && pkgs.length > 0) {
      const pkgMap = new Map(pkgs.map((p) => [p.id as string, p]));
      const { data: rows } = await supabase
        .from("questions")
        .select(
          "id, package_id, order_number, subtest, topic, question_text, image_url, options, answer_key, explanation"
        )
        .in(
          "package_id",
          pkgs.map((p) => p.id)
        )
        .order("order_number", { ascending: true });

      if (rows && rows.length > 0) {
        return rows.map((row) => {
          const pkg = pkgMap.get(row.package_id as string);
          return {
            id: row.id as string,
            package_id: row.package_id as string,
            order_number: Number(row.order_number),
            subtest: row.subtest as SubtestType,
            topic: String(row.topic ?? ""),
            question_text: String(row.question_text ?? ""),
            image_url: (row.image_url as string | null) ?? null,
            options: (row.options as QuestionOption[]) ?? [],
            answer_key: (row.answer_key as Record<OptionKey, number>) ?? {
              A: 0,
              B: 0,
              C: 0,
              D: 0,
              E: 0,
            },
            explanation: String(row.explanation ?? ""),
            packageTitle: String(pkg?.title ?? "Tryout SKD Super HOTS #01"),
            packageSlug: String(pkg?.slug ?? "tryout-skd-super-hots-2026-paket-01"),
          };
        });
      }
    }
  }

  const seedFree = SEED_PACKAGES.filter((p) => hasFreeExplanationAccess(p.slug));
  const pool = seedFree.length > 0 ? seedFree : SEED_PACKAGES.slice(0, 1);
  return pool.flatMap((p) =>
    p.questions.map((q) => ({
      ...q,
      packageTitle: p.title,
      packageSlug: p.slug,
    }))
  );
}

export async function GET() {
  const session = await getAuthenticatedSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const pool = await loadFreePoolQuestions();
  if (pool.length === 0) {
    return NextResponse.json({ error: "Belum ada soal harian tersedia." }, { status: 404 });
  }

  const dateWib = getTodayWib();
  const idx = hashDateToIndex(dateWib, pool.length);
  const picked = pool[idx];

  return NextResponse.json({
    dateWib,
    challengeNumber: getChallengeNumber(dateWib),
    packageTitle: picked.packageTitle,
    question: stripSensitiveQuestionFields(picked),
  });
}

export async function POST(request: NextRequest) {
  const session = await getAuthenticatedSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json().catch(() => ({}))) as {
    questionId?: string;
    selectedKey?: OptionKey;
  };

  if (!body.questionId || !body.selectedKey) {
    return NextResponse.json(
      { error: "questionId dan selectedKey wajib diisi." },
      { status: 400 }
    );
  }

  const pool = await loadFreePoolQuestions();
  const target = pool.find((q) => q.id === body.questionId);
  if (!target) {
    return NextResponse.json({ error: "Soal tantangan tidak ditemukan." }, { status: 404 });
  }

  const entries = Object.entries(target.answer_key) as Array<[OptionKey, number]>;
  const maxPoints = Math.max(...entries.map(([, v]) => Number(v)));
  const bestKey = (entries.find(([, v]) => Number(v) === maxPoints)?.[0] ?? "A") as OptionKey;
  const earnedPoints = Number(target.answer_key[body.selectedKey] ?? 0);
  const isPerfect = earnedPoints === maxPoints;

  // Update learning streak di server
  const updatedState = await updateUserLearningState(session.userId, {});

  return NextResponse.json({
    questionId: target.id,
    selectedKey: body.selectedKey,
    earnedPoints,
    maxPoints,
    isPerfect,
    bestKey,
    answerKey: target.answer_key,
    explanation: target.explanation,
    streakDays: updatedState.streakDays,
  });
}
