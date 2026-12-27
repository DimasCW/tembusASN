import { createServiceRoleClient, isSupabaseServerConfigured } from "@/lib/supabase/server";
import type { OptionKey, PublicQuestion, QuestionOption, SubtestType } from "@/lib/types/database";

export type SurvivalMode = "ALL" | "TWK" | "TIU" | "TKP";
export type SurvivalPool = "regular" | "vip";

export interface SurvivalLeaderRow {
  id: string;
  userId: string;
  displayName: string;
  subtestMode: SurvivalMode;
  questionPool: SurvivalPool;
  streakCount: number;
  totalPoints: number;
  playedDate: string;
}

export interface SurvivalHallOfFame {
  migrationRequired: boolean;
  todayRunsUsed: number;
  personalBestStreak: number;
  dailyTop: SurvivalLeaderRow[];
  allTimeTop: SurvivalLeaderRow[];
}

export const FREE_SURVIVAL_DAILY_LIMIT = 2;

function hasServiceRole(): boolean {
  return Boolean(
    isSupabaseServerConfigured() &&
      process.env.SUPABASE_SERVICE_ROLE_KEY &&
      !process.env.SUPABASE_SERVICE_ROLE_KEY.includes("your-supabase")
  );
}

function isMissingTableError(err: { code?: string; message?: string } | null | undefined): boolean {
  if (!err) return false;
  return (
    err.code === "42P01" ||
    err.code === "PGRST205" ||
    (/survival_scores/i.test(err.message ?? "") &&
      /(does not exist|not find the table|schema cache)/i.test(err.message ?? ""))
  );
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function todayIsoDateWib(): string {
  // WIB = UTC+7
  const wib = new Date(Date.now() + 7 * 60 * 60 * 1000);
  return wib.toISOString().slice(0, 10);
}

function mapLeaderRow(r: Record<string, unknown>): SurvivalLeaderRow {
  return {
    id: String(r.id),
    userId: String(r.user_id),
    displayName: String(r.display_name ?? "Pejuang ASN"),
    subtestMode: (r.subtest_mode as SurvivalMode) ?? "ALL",
    questionPool: (r.question_pool as SurvivalPool) ?? "regular",
    streakCount: Number(r.streak_count ?? 0),
    totalPoints: Number(r.total_points ?? 0),
    playedDate: String(r.played_date ?? ""),
  };
}

export async function getSurvivalHallOfFame(userId: string): Promise<SurvivalHallOfFame> {
  if (!hasServiceRole()) {
    return {
      migrationRequired: true,
      todayRunsUsed: 0,
      personalBestStreak: 0,
      dailyTop: [],
      allTimeTop: [],
    };
  }

  const supabase = createServiceRoleClient();
  const today = todayIsoDateWib();

  const [dailyRes, allRes, myTodayRes, myBestRes] = await Promise.all([
    supabase
      .from("survival_scores")
      .select("*")
      .eq("played_date", today)
      .order("streak_count", { ascending: false })
      .order("total_points", { ascending: false })
      .limit(15),
    supabase
      .from("survival_scores")
      .select("*")
      .order("streak_count", { ascending: false })
      .order("total_points", { ascending: false })
      .limit(15),
    supabase
      .from("survival_scores")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId)
      .eq("played_date", today),
    supabase
      .from("survival_scores")
      .select("streak_count")
      .eq("user_id", userId)
      .order("streak_count", { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);

  if (isMissingTableError(dailyRes.error) || isMissingTableError(allRes.error)) {
    return {
      migrationRequired: true,
      todayRunsUsed: 0,
      personalBestStreak: 0,
      dailyTop: [],
      allTimeTop: [],
    };
  }

  return {
    migrationRequired: false,
    todayRunsUsed: myTodayRes.count ?? 0,
    personalBestStreak: Number(myBestRes.data?.streak_count ?? 0),
    dailyTop: (dailyRes.data ?? []).map((r) => mapLeaderRow(r as Record<string, unknown>)),
    allTimeTop: (allRes.data ?? []).map((r) => mapLeaderRow(r as Record<string, unknown>)),
  };
}

export async function sampleSurvivalQuestions(
  mode: SurvivalMode,
  pool: SurvivalPool,
  count = 40
): Promise<PublicQuestion[]> {
  if (!hasServiceRole()) return [];
  const supabase = createServiceRoleClient();

  const { data: pkgs } = await supabase
    .from("tryout_packages")
    .select("id")
    .eq("is_published", true)
    .eq("is_free", pool === "regular");

  if (!pkgs || pkgs.length === 0) return [];
  const pickedPkgIds = shuffle(pkgs.map((p) => String(p.id))).slice(0, 10);

  let qQuery = supabase
    .from("questions")
    .select("id, order_number, subtest, topic, question_text, image_url, options")
    .in("package_id", pickedPkgIds)
    .limit(1000);

  if (mode !== "ALL") {
    qQuery = qQuery.eq("subtest", mode);
  }

  const { data: rows } = await qQuery;
  if (!rows || rows.length === 0) return [];

  return shuffle(rows)
    .slice(0, count)
    .map((r, idx) => ({
      id: String(r.id),
      order_number: idx + 1,
      subtest: r.subtest as SubtestType,
      topic: String(r.topic ?? ""),
      question_text: String(r.question_text ?? ""),
      image_url: (r.image_url as string | null) ?? null,
      options: (r.options as QuestionOption[]) ?? [],
    }));
}

export async function gradeSurvivalAnswer(params: {
  questionId: string;
  selectedKey: OptionKey | null;
}): Promise<{
  survived: boolean;
  perfect: boolean;
  earnedPoints: number;
  bestKey: OptionKey;
  subtest: SubtestType;
  quickTip: string;
}> {
  const supabase = createServiceRoleClient();
  const { data: q } = await supabase
    .from("questions")
    .select("subtest, answer_key, explanation")
    .eq("id", params.questionId)
    .maybeSingle();

  if (!q) {
    return {
      survived: false,
      perfect: false,
      earnedPoints: 0,
      bestKey: "A",
      subtest: "TWK",
      quickTip: "Soal tidak ditemukan.",
    };
  }

  const subtest = q.subtest as SubtestType;
  const ak = (q.answer_key ?? {}) as Record<OptionKey, number>;
  const bestKey =
    (["A", "B", "C", "D", "E"] as OptionKey[]).find((k) => Number(ak[k]) === 5) ?? "A";
  const earnedPoints =
    params.selectedKey && ["A", "B", "C", "D", "E"].includes(params.selectedKey)
      ? Number(ak[params.selectedKey] ?? 0)
      : 0;

  const survived = subtest === "TKP" ? earnedPoints >= 4 : earnedPoints === 5;
  const perfect = earnedPoints === 5;

  // Ambil 1 baris ringkas [CEPAT] atau [KONSEP] sebagai umpan balik kilat
  const exp = String(q.explanation ?? "");
  const cepatMatch = exp.match(/\[CEPAT\]\s*([^\n]+)/i);
  const konsepMatch = exp.match(/\[KONSEP\]\s*([^\n]+)/i);
  const quickTip = (cepatMatch?.[1] ?? konsepMatch?.[1] ?? `Kunci tertinggi adalah opsi ${bestKey}.`)
    .trim()
    .slice(0, 180);

  return { survived, perfect, earnedPoints, bestKey, subtest, quickTip };
}

export async function recordSurvivalRun(params: {
  userId: string;
  displayName: string;
  mode: SurvivalMode;
  pool: SurvivalPool;
  streakCount: number;
  totalPoints: number;
  livesLeft: number;
}): Promise<{ saved: boolean; migrationRequired: boolean }> {
  if (!hasServiceRole()) return { saved: false, migrationRequired: true };
  const supabase = createServiceRoleClient();
  const today = todayIsoDateWib();

  const { error } = await supabase.from("survival_scores").insert({
    user_id: params.userId,
    display_name: (params.displayName || "Pejuang ASN").slice(0, 40),
    subtest_mode: params.mode,
    question_pool: params.pool,
    streak_count: Math.max(0, Math.min(200, Math.floor(params.streakCount))),
    total_points: Math.max(0, Math.min(2000, Math.floor(params.totalPoints))),
    lives_left: Math.max(0, Math.min(3, Math.floor(params.livesLeft))),
    played_date: today,
  });

  if (error) {
    if (isMissingTableError(error)) {
      return { saved: false, migrationRequired: true };
    }
    return { saved: false, migrationRequired: false };
  }
  return { saved: true, migrationRequired: false };
}
