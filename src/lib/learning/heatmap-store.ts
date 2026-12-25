import { readFile } from "node:fs/promises";
import path from "node:path";
import { DRILL_TOPICS_BY_SUBTEST, matchesDrillTopic } from "@/lib/drilling/catalog";
import { getQuestionsForPackageId } from "@/lib/exam/attempt-store";
import { calculateSkdScore } from "@/lib/exam/scoring";
import { createServiceRoleClient, isSupabaseServerConfigured } from "@/lib/supabase/server";
import type { FullQuestion, OptionKey, SubtestType } from "@/lib/types/database";

export type HeatmapStatus = "aman" | "rawan" | "kritis" | "belum";

export interface TopicHeatmapTile {
  subtest: SubtestType;
  topicId: string;
  label: string;
  description: string;
  attemptedCount: number;
  earnedPoints: number;
  maxPoints: number;
  accuracyPct: number | null;
  status: HeatmapStatus;
}

export interface UserHeatmapSummary {
  tiles: TopicHeatmapTile[];
  totalAttemptsAnalyzed: number;
  amanCount: number;
  rawanCount: number;
  kritisCount: number;
  belumCount: number;
  overallPct: number | null;
}

function hasServiceRole(): boolean {
  return Boolean(
    isSupabaseServerConfigured() &&
      process.env.SUPABASE_SERVICE_ROLE_KEY &&
      !process.env.SUPABASE_SERVICE_ROLE_KEY.includes("your-supabase")
  );
}

export async function getUserTopicHeatmap(userId: string): Promise<UserHeatmapSummary> {
  interface AttemptLite {
    packageId: string;
    pgTwk: number;
    pgTiu: number;
    pgTkp: number;
    draftAnswers: Record<string, { selectedKey: OptionKey | null }>;
  }

  const attempts: AttemptLite[] = [];

  if (hasServiceRole()) {
    try {
      const supabase = createServiceRoleClient();
      const { data } = await supabase
        .from("exam_attempts")
        .select("package_id, draft_answers, tryout_packages(pg_twk, pg_tiu, pg_tkp)")
        .eq("user_id", userId)
        .eq("status", "submitted")
        .order("submitted_at", { ascending: false })
        .limit(25);

      for (const row of data ?? []) {
        const rel = Array.isArray(row.tryout_packages)
          ? row.tryout_packages[0]
          : row.tryout_packages;
        attempts.push({
          packageId: String(row.package_id),
          pgTwk: Number(rel?.pg_twk ?? 65),
          pgTiu: Number(rel?.pg_tiu ?? 80),
          pgTkp: Number(rel?.pg_tkp ?? 166),
          draftAnswers:
            (row.draft_answers as Record<string, { selectedKey: OptionKey | null }>) ?? {},
        });
      }
    } catch {
      // ignore
    }
  } else {
    try {
      const raw = await readFile(
        path.join(process.cwd(), ".local-data", "attempts.json"),
        "utf8"
      );
      const parsed = JSON.parse(raw) as Array<{
        userId: string;
        status: string;
        packageId: string;
        pgTwk: number;
        pgTiu: number;
        pgTkp: number;
        draftAnswers: Record<string, { selectedKey: OptionKey | null }>;
      }>;
      for (const a of parsed) {
        if (a.userId !== userId || a.status !== "submitted") continue;
        attempts.push({
          packageId: a.packageId,
          pgTwk: a.pgTwk,
          pgTiu: a.pgTiu,
          pgTkp: a.pgTkp,
          draftAnswers: a.draftAnswers ?? {},
        });
      }
    } catch {
      // no local attempts
    }
  }

  // Initialize buckets for every official topic in DRILL_TOPICS_BY_SUBTEST
  const buckets = new Map<
    string,
    {
      subtest: SubtestType;
      topicId: string;
      label: string;
      description: string;
      attemptedCount: number;
      earnedPoints: number;
      maxPoints: number;
    }
  >();

  for (const sub of ["TWK", "TIU", "TKP"] as const) {
    const opts = (DRILL_TOPICS_BY_SUBTEST[sub] ?? []).filter((o) => o.id !== "ALL");
    for (const opt of opts) {
      buckets.set(`${sub}:${opt.id}`, {
        subtest: sub,
        topicId: opt.id,
        label: opt.label,
        description: opt.description,
        attemptedCount: 0,
        earnedPoints: 0,
        maxPoints: 0,
      });
    }
  }

  // Fetch questions per unique package
  const uniquePkgIds = Array.from(new Set(attempts.map((a) => a.packageId)));
  const qMap = new Map<string, FullQuestion[]>();
  await Promise.all(
    uniquePkgIds.map(async (pkgId) => {
      const qs = await getQuestionsForPackageId(pkgId);
      qMap.set(pkgId, qs);
    })
  );

  for (const att of attempts) {
    const qs = qMap.get(att.packageId) ?? [];
    if (qs.length === 0) continue;
    const flat: Record<string, OptionKey | null> = {};
    for (const [qId, entry] of Object.entries(att.draftAnswers)) {
      flat[qId] = entry?.selectedKey ?? null;
    }
    const breakdown = calculateSkdScore(qs, flat, {
      pg_twk: att.pgTwk,
      pg_tiu: att.pgTiu,
      pg_tkp: att.pgTkp,
    });

    for (const q of qs) {
      const candidates = (DRILL_TOPICS_BY_SUBTEST[q.subtest] ?? []).filter((o) => o.id !== "ALL");
      const matched = candidates.find((opt) => matchesDrillTopic(q.subtest, opt.id, q.topic));
      if (!matched) continue;
      const bucket = buckets.get(`${q.subtest}:${matched.id}`);
      if (!bucket) continue;
      bucket.attemptedCount += 1;
      bucket.earnedPoints += breakdown.perQuestionPoints[q.id] ?? 0;
      bucket.maxPoints += 5;
    }
  }

  let amanCount = 0;
  let rawanCount = 0;
  let kritisCount = 0;
  let belumCount = 0;
  let grandEarned = 0;
  let grandMax = 0;

  const tiles: TopicHeatmapTile[] = Array.from(buckets.values()).map((b) => {
    if (b.attemptedCount === 0 || b.maxPoints === 0) {
      belumCount++;
      return { ...b, accuracyPct: null, status: "belum" };
    }
    grandEarned += b.earnedPoints;
    grandMax += b.maxPoints;
    const pct = Math.round((b.earnedPoints / b.maxPoints) * 100);
    let status: HeatmapStatus = "kritis";
    if (pct >= 80) {
      status = "aman";
      amanCount++;
    } else if (pct >= 60) {
      status = "rawan";
      rawanCount++;
    } else {
      kritisCount++;
    }
    return { ...b, accuracyPct: pct, status };
  });

  return {
    tiles,
    totalAttemptsAnalyzed: attempts.length,
    amanCount,
    rawanCount,
    kritisCount,
    belumCount,
    overallPct: grandMax > 0 ? Math.round((grandEarned / grandMax) * 100) : null,
  };
}
