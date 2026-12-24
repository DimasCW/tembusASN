import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import type { FullQuestion, OptionKey } from "@/lib/types/database";
import { calculateSkdScore, type ScoreBreakdown } from "@/lib/exam/scoring";
import type { SeedPackageDefinition } from "@/lib/exam/seed-packages";
import {
  getManagedPackageById,
  getManagedPackageBySlug,
} from "@/lib/admin/package-store";
import {
  createServiceRoleClient,
  isSupabaseServerConfigured,
} from "@/lib/supabase/server";

export type DraftAnswerEntry = {
  selectedKey: OptionKey | null;
  isFlagged: boolean;
  /** Akumulasi waktu (detik) yang dihabiskan peserta pada soal ini (untuk Radar Waktu) */
  timeSpentSec?: number;
};

export type DraftAnswersMap = Record<string, DraftAnswerEntry>;

export interface StoredAttempt {
  id: string;
  userId: string;
  userName: string;
  packageId: string;
  packageSlug: string;
  packageTitle: string;
  editionYear: number;
  durationMinutes: number;
  pgTwk: number;
  pgTiu: number;
  pgTkp: number;
  status: "in_progress" | "submitted" | "expired";
  startedAt: string;
  expiresAt: string;
  submittedAt: string | null;
  scoreTwk: number;
  scoreTiu: number;
  scoreTkp: number;
  totalScore: number;
  passedPg: boolean;
  draftAnswers: DraftAnswersMap;
}

export interface LeaderboardEntry {
  rank: number;
  userId: string;
  participantName: string;
  scoreTwk: number;
  scoreTiu: number;
  scoreTkp: number;
  totalScore: number;
  passedPg: boolean;
  submittedAt: string;
  attemptsCount?: number;
  packageSlug?: string;
  packageTitle?: string;
  editionYear?: number;
}

export type LeaderboardMode = "best" | "first";
export type LeaderboardScope = "package" | "global";

export interface LeaderboardSnapshot {
  scope: LeaderboardScope;
  mode: LeaderboardMode;
  selectedSlug: string | null;
  selectedYear: number | "all";
  packageTitle: string;
  packageEdition: number | null;
  thresholds: {
    pgTwk: number;
    pgTiu: number;
    pgTkp: number;
  };
  packageParticipantCounts: Record<string, number>;
  mostActiveSlug: string | null;
  entries: LeaderboardEntry[];
  stats: {
    totalParticipants: number;
    passedPgCount: number;
    passRate: number;
    highestScore: number;
    averageScore: number;
    excludedZeroCount: number;
  };
}

const LOCAL_DATA_DIR = path.join(process.cwd(), ".local-data");
const LOCAL_ATTEMPTS_FILE = path.join(LOCAL_DATA_DIR, "attempts.json");

async function readLocalAttempts(): Promise<StoredAttempt[]> {
  try {
    const content = await readFile(LOCAL_ATTEMPTS_FILE, "utf8");
    const parsed = JSON.parse(content) as StoredAttempt[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function writeLocalAttempts(attempts: StoredAttempt[]): Promise<void> {
  await mkdir(LOCAL_DATA_DIR, { recursive: true });
  await writeFile(LOCAL_ATTEMPTS_FILE, JSON.stringify(attempts, null, 2), "utf8");
}

function hasServiceRoleConfigured(): boolean {
  return Boolean(
    isSupabaseServerConfigured() &&
      process.env.SUPABASE_SERVICE_ROLE_KEY &&
      !process.env.SUPABASE_SERVICE_ROLE_KEY.includes("your-supabase")
  );
}

export async function getPackageBySlug(slug: string): Promise<SeedPackageDefinition | null> {
  const pkg = await getManagedPackageBySlug(slug);
  if (!pkg || !pkg.is_published) return null;
  return pkg;
}

export async function getQuestionsForPackageId(packageId: string): Promise<FullQuestion[]> {
  const pkg = await getManagedPackageById(packageId);
  return pkg?.questions ?? [];
}

export async function startOrResumeAttempt(params: {
  userId: string;
  userName: string;
  pkg: SeedPackageDefinition;
}): Promise<StoredAttempt> {
  const { userId, userName, pkg } = params;
  const now = new Date();
  const expiresAt = new Date(now.getTime() + pkg.duration_minutes * 60 * 1000);

  if (hasServiceRoleConfigured()) {
    const supabase = createServiceRoleClient();

    // Cek apakah masih ada sesi in_progress yang belum kedaluwarsa untuk paket ini
    const { data: existing } = await supabase
      .from("exam_attempts")
      .select("*")
      .eq("user_id", userId)
      .eq("package_id", pkg.id)
      .eq("status", "in_progress")
      .gt("expires_at", now.toISOString())
      .order("started_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (existing) {
      return {
        id: existing.id,
        userId: existing.user_id,
        userName,
        packageId: pkg.id,
        packageSlug: pkg.slug,
        packageTitle: pkg.title,
        editionYear: pkg.edition_year,
        durationMinutes: pkg.duration_minutes,
        pgTwk: pkg.pg_twk,
        pgTiu: pkg.pg_tiu,
        pgTkp: pkg.pg_tkp,
        status: existing.status,
        startedAt: existing.started_at,
        expiresAt: existing.expires_at,
        submittedAt: existing.submitted_at,
        scoreTwk: existing.score_twk,
        scoreTiu: existing.score_tiu,
        scoreTkp: existing.score_tkp,
        totalScore: existing.total_score,
        passedPg: existing.passed_pg,
        draftAnswers: (existing.draft_answers as DraftAnswersMap) ?? {},
      };
    }

    const { data: created, error } = await supabase
      .from("exam_attempts")
      .insert({
        user_id: userId,
        package_id: pkg.id,
        status: "in_progress",
        started_at: now.toISOString(),
        expires_at: expiresAt.toISOString(),
        draft_answers: {},
      })
      .select("*")
      .single();

    if (error || !created) {
      throw new Error(error?.message ?? "Gagal membuat sesi ujian.");
    }

    return {
      id: created.id,
      userId: created.user_id,
      userName,
      packageId: pkg.id,
      packageSlug: pkg.slug,
      packageTitle: pkg.title,
      editionYear: pkg.edition_year,
      durationMinutes: pkg.duration_minutes,
      pgTwk: pkg.pg_twk,
      pgTiu: pkg.pg_tiu,
      pgTkp: pkg.pg_tkp,
      status: "in_progress",
      startedAt: created.started_at,
      expiresAt: created.expires_at,
      submittedAt: null,
      scoreTwk: 0,
      scoreTiu: 0,
      scoreTkp: 0,
      totalScore: 0,
      passedPg: false,
      draftAnswers: {},
    };
  }

  // Local dev mode store
  const attempts = await readLocalAttempts();
  const activeExisting = attempts.find(
    (a) =>
      a.userId === userId &&
      a.packageId === pkg.id &&
      a.status === "in_progress" &&
      new Date(a.expiresAt).getTime() > now.getTime()
  );

  if (activeExisting) {
    return activeExisting;
  }

  const newAttempt: StoredAttempt = {
    id: crypto.randomUUID(),
    userId,
    userName,
    packageId: pkg.id,
    packageSlug: pkg.slug,
    packageTitle: pkg.title,
    editionYear: pkg.edition_year,
    durationMinutes: pkg.duration_minutes,
    pgTwk: pkg.pg_twk,
    pgTiu: pkg.pg_tiu,
    pgTkp: pkg.pg_tkp,
    status: "in_progress",
    startedAt: now.toISOString(),
    expiresAt: expiresAt.toISOString(),
    submittedAt: null,
    scoreTwk: 0,
    scoreTiu: 0,
    scoreTkp: 0,
    totalScore: 0,
    passedPg: false,
    draftAnswers: {},
  };

  attempts.unshift(newAttempt);
  await writeLocalAttempts(attempts);
  return newAttempt;
}

export async function getAttemptById(
  attemptId: string,
  userId: string
): Promise<StoredAttempt | null> {
  if (hasServiceRoleConfigured()) {
    const supabase = createServiceRoleClient();
    const { data } = await supabase
      .from("exam_attempts")
      .select("*, tryout_packages(*)")
      .eq("id", attemptId)
      .eq("user_id", userId)
      .maybeSingle();

    if (!data) return null;
    const pkgRel = Array.isArray(data.tryout_packages)
      ? data.tryout_packages[0]
      : data.tryout_packages;

    return {
      id: data.id,
      userId: data.user_id,
      userName: "Peserta",
      packageId: data.package_id,
      packageSlug: pkgRel?.slug ?? "",
      packageTitle: pkgRel?.title ?? "Paket Tryout SKD",
      editionYear: pkgRel?.edition_year ?? 2026,
      durationMinutes: pkgRel?.duration_minutes ?? 100,
      pgTwk: pkgRel?.pg_twk ?? 65,
      pgTiu: pkgRel?.pg_tiu ?? 80,
      pgTkp: pkgRel?.pg_tkp ?? 166,
      status: data.status,
      startedAt: data.started_at,
      expiresAt: data.expires_at,
      submittedAt: data.submitted_at,
      scoreTwk: data.score_twk,
      scoreTiu: data.score_tiu,
      scoreTkp: data.score_tkp,
      totalScore: data.total_score,
      passedPg: data.passed_pg,
      draftAnswers: (data.draft_answers as DraftAnswersMap) ?? {},
    };
  }

  const attempts = await readLocalAttempts();
  return attempts.find((a) => a.id === attemptId && a.userId === userId) ?? null;
}

export async function saveAttemptDraft(
  attemptId: string,
  userId: string,
  draftAnswers: DraftAnswersMap
): Promise<boolean> {
  if (hasServiceRoleConfigured()) {
    const supabase = createServiceRoleClient();
    const { error } = await supabase
      .from("exam_attempts")
      .update({ draft_answers: draftAnswers })
      .eq("id", attemptId)
      .eq("user_id", userId)
      .eq("status", "in_progress");
    return !error;
  }

  const attempts = await readLocalAttempts();
  const idx = attempts.findIndex(
    (a) => a.id === attemptId && a.userId === userId && a.status === "in_progress"
  );
  if (idx === -1) return false;

  attempts[idx] = {
    ...attempts[idx],
    draftAnswers,
  };
  await writeLocalAttempts(attempts);
  return true;
}

export async function submitAttemptAndScore(params: {
  attemptId: string;
  userId: string;
  incomingAnswers?: DraftAnswersMap;
}): Promise<{ attempt: StoredAttempt; breakdown: ScoreBreakdown } | null> {
  const existing = await getAttemptById(params.attemptId, params.userId);
  if (!existing) return null;

  const questions = await getQuestionsForPackageId(existing.packageId);
  if (questions.length === 0) return null;

  // Jika sudah pernah disubmit, hitung ulang breakdown dari jawaban tersimpan (idempoten)
  if (existing.status === "submitted") {
    const flatAnswers: Record<string, OptionKey | null> = {};
    for (const [qId, entry] of Object.entries(existing.draftAnswers)) {
      flatAnswers[qId] = entry?.selectedKey ?? null;
    }
    const breakdown = calculateSkdScore(questions, flatAnswers, {
      pg_twk: existing.pgTwk,
      pg_tiu: existing.pgTiu,
      pg_tkp: existing.pgTkp,
    });
    return { attempt: existing, breakdown };
  }

  // Validasi batas waktu server (+ 60 detik toleransi jaringan)
  const now = Date.now();
  const expiresWithGrace = new Date(existing.expiresAt).getTime() + 60_000;
  const finalDraft: DraftAnswersMap =
    now <= expiresWithGrace && params.incomingAnswers
      ? params.incomingAnswers
      : existing.draftAnswers;

  const flatAnswers: Record<string, OptionKey | null> = {};
  for (const [qId, entry] of Object.entries(finalDraft)) {
    flatAnswers[qId] = entry?.selectedKey ?? null;
  }

  const breakdown = calculateSkdScore(questions, flatAnswers, {
    pg_twk: existing.pgTwk,
    pg_tiu: existing.pgTiu,
    pg_tkp: existing.pgTkp,
  });

  const submittedAt = new Date().toISOString();

  if (hasServiceRoleConfigured()) {
    const supabase = createServiceRoleClient();
    await supabase
      .from("exam_attempts")
      .update({
        status: "submitted",
        submitted_at: submittedAt,
        score_twk: breakdown.scoreTwk,
        score_tiu: breakdown.scoreTiu,
        score_tkp: breakdown.scoreTkp,
        total_score: breakdown.totalScore,
        passed_pg: breakdown.passedPg,
        draft_answers: finalDraft,
      })
      .eq("id", existing.id)
      .eq("user_id", params.userId);

    const answerRows = questions.map((q) => ({
      attempt_id: existing.id,
      question_id: q.id,
      selected_key: finalDraft[q.id]?.selectedKey ?? null,
      earned_points: breakdown.perQuestionPoints[q.id] ?? 0,
      is_flagged: Boolean(finalDraft[q.id]?.isFlagged),
    }));

    await supabase
      .from("attempt_answers")
      .upsert(answerRows, { onConflict: "attempt_id,question_id" });
  } else {
    const attempts = await readLocalAttempts();
    const idx = attempts.findIndex((a) => a.id === existing.id && a.userId === params.userId);
    if (idx !== -1) {
      attempts[idx] = {
        ...existing,
        status: "submitted",
        submittedAt,
        scoreTwk: breakdown.scoreTwk,
        scoreTiu: breakdown.scoreTiu,
        scoreTkp: breakdown.scoreTkp,
        totalScore: breakdown.totalScore,
        passedPg: breakdown.passedPg,
        draftAnswers: finalDraft,
      };
      await writeLocalAttempts(attempts);
    }
  }

  return {
    attempt: {
      ...existing,
      status: "submitted",
      submittedAt,
      scoreTwk: breakdown.scoreTwk,
      scoreTiu: breakdown.scoreTiu,
      scoreTkp: breakdown.scoreTkp,
      totalScore: breakdown.totalScore,
      passedPg: breakdown.passedPg,
      draftAnswers: finalDraft,
    },
    breakdown,
  };
}

export async function listUserAttemptsLocal(userId: string): Promise<StoredAttempt[]> {
  const attempts = await readLocalAttempts();
  return attempts
    .filter((a) => a.userId === userId && a.status === "submitted")
    .sort(
      (a, b) =>
        new Date(b.submittedAt ?? b.startedAt).getTime() -
        new Date(a.submittedAt ?? a.startedAt).getTime()
    );
}

interface RawSubmittedAttemptRow {
  userId: string;
  participantName: string;
  packageSlug: string;
  packageTitle: string;
  editionYear: number;
  pgTwk: number;
  pgTiu: number;
  pgTkp: number;
  scoreTwk: number;
  scoreTiu: number;
  scoreTkp: number;
  totalScore: number;
  passedPg: boolean;
  submittedAt: string;
}

function compareBknRank(
  a: {
    passedPg: boolean;
    totalScore: number;
    scoreTkp: number;
    scoreTiu: number;
    scoreTwk: number;
    submittedAt: string;
  },
  b: {
    passedPg: boolean;
    totalScore: number;
    scoreTkp: number;
    scoreTiu: number;
    scoreTwk: number;
    submittedAt: string;
  }
): number {
  if (a.passedPg !== b.passedPg) return a.passedPg ? -1 : 1;
  if (b.totalScore !== a.totalScore) return b.totalScore - a.totalScore;
  if (b.scoreTkp !== a.scoreTkp) return b.scoreTkp - a.scoreTkp;
  if (b.scoreTiu !== a.scoreTiu) return b.scoreTiu - a.scoreTiu;
  if (b.scoreTwk !== a.scoreTwk) return b.scoreTwk - a.scoreTwk;
  return new Date(a.submittedAt).getTime() - new Date(b.submittedAt).getTime();
}

async function fetchAllSubmittedAttemptRows(): Promise<RawSubmittedAttemptRow[]> {
  if (hasServiceRoleConfigured()) {
    const supabase = createServiceRoleClient();
    const allRows: RawSubmittedAttemptRow[] = [];

    for (let offset = 0; offset < 5000; offset += 1000) {
      const { data, error } = await supabase
        .from("exam_attempts")
        .select(
          "user_id, score_twk, score_tiu, score_tkp, total_score, passed_pg, submitted_at, started_at, tryout_packages(slug, title, edition_year, pg_twk, pg_tiu, pg_tkp), profiles(full_name, email)"
        )
        .eq("status", "submitted")
        .order("submitted_at", { ascending: true })
        .range(offset, offset + 999);

      if (error || !data || data.length === 0) break;

      for (const row of data) {
        const pkgRel = Array.isArray(row.tryout_packages)
          ? row.tryout_packages[0]
          : row.tryout_packages;
        const profRel = Array.isArray(row.profiles)
          ? row.profiles[0]
          : row.profiles;
        if (!pkgRel?.slug) continue;

        const fallbackName =
          profRel?.email?.split("@")[0]?.replace(/[._-]+/g, " ") || "Peserta TembusASN";

        allRows.push({
          userId: row.user_id,
          participantName: (profRel?.full_name ?? "").trim() || fallbackName,
          packageSlug: pkgRel.slug,
          packageTitle: pkgRel.title ?? pkgRel.slug,
          editionYear: pkgRel.edition_year ?? 2026,
          pgTwk: pkgRel.pg_twk ?? 65,
          pgTiu: pkgRel.pg_tiu ?? 80,
          pgTkp: pkgRel.pg_tkp ?? 166,
          scoreTwk: Number(row.score_twk ?? 0),
          scoreTiu: Number(row.score_tiu ?? 0),
          scoreTkp: Number(row.score_tkp ?? 0),
          totalScore: Number(row.total_score ?? 0),
          passedPg: Boolean(row.passed_pg),
          submittedAt: row.submitted_at ?? row.started_at,
        });
      }

      if (data.length < 1000) break;
    }

    return allRows;
  }

  // Fallback mode lokal
  const localAttempts = (await readLocalAttempts()).filter(
    (a) => a.status === "submitted"
  );
  return localAttempts.map((a) => ({
    userId: a.userId,
    participantName: a.userName || "Peserta TembusASN",
    packageSlug: a.packageSlug,
    packageTitle: a.packageTitle,
    editionYear: a.editionYear ?? 2026,
    pgTwk: a.pgTwk,
    pgTiu: a.pgTiu,
    pgTkp: a.pgTkp,
    scoreTwk: a.scoreTwk,
    scoreTiu: a.scoreTiu,
    scoreTkp: a.scoreTkp,
    totalScore: a.totalScore,
    passedPg: a.passedPg,
    submittedAt: a.submittedAt ?? a.startedAt,
  }));
}

export async function getLeaderboardSnapshot(params: {
  scope?: LeaderboardScope;
  packageSlug?: string | null;
  year?: number | "all";
  mode?: LeaderboardMode;
  availablePackages: Array<{
    slug: string;
    title: string;
    edition_year: number;
    pg_twk: number;
    pg_tiu: number;
    pg_tkp: number;
  }>;
}): Promise<LeaderboardSnapshot> {
  const mode: LeaderboardMode = params.mode === "first" ? "first" : "best";
  const selectedYear: number | "all" = params.year ?? "all";
  const allRows = await fetchAllSubmittedAttemptRows();

  // Hitung peserta unik valid (skor > 0) di tiap paket
  const perPkgUsers = new Map<string, Set<string>>();
  for (const row of allRows) {
    if (row.totalScore <= 0) continue;
    let set = perPkgUsers.get(row.packageSlug);
    if (!set) {
      set = new Set<string>();
      perPkgUsers.set(row.packageSlug, set);
    }
    set.add(row.userId);
  }

  const packageParticipantCounts: Record<string, number> = {};
  for (const pkg of params.availablePackages) {
    packageParticipantCounts[pkg.slug] = perPkgUsers.get(pkg.slug)?.size ?? 0;
  }

  // Paket paling aktif (paling banyak peserta valid) sebagai smart default
  let mostActiveSlug: string | null = null;
  let maxParticipants = -1;
  for (const pkg of params.availablePackages) {
    const cnt = packageParticipantCounts[pkg.slug] ?? 0;
    if (cnt > maxParticipants) {
      maxParticipants = cnt;
      mostActiveSlug = pkg.slug;
    }
  }
  if (maxParticipants <= 0) {
    mostActiveSlug = params.availablePackages[0]?.slug ?? null;
  }

  const scope: LeaderboardScope = params.scope === "global" ? "global" : "package";
  const requestedSlug = params.packageSlug?.trim() || null;
  const resolvedSlug =
    scope === "global"
      ? null
      : requestedSlug && params.availablePackages.some((p) => p.slug === requestedSlug)
        ? requestedSlug
        : mostActiveSlug;

  const selectedPkgMeta = resolvedSlug
    ? params.availablePackages.find((p) => p.slug === resolvedSlug) ?? null
    : null;

  // Filter rows sesuai scope & tahun
  const scopedRows = allRows.filter((row) => {
    if (scope === "package") {
      return row.packageSlug === resolvedSlug;
    }
    if (selectedYear !== "all") {
      return row.editionYear === selectedYear;
    }
    return true;
  });

  // Pisahkan submit kosong (skor 0 = tidak menjawab soal sama sekali)
  const validRows = scopedRows.filter((r) => r.totalScore > 0);
  const validUserIds = new Set(validRows.map((r) => r.userId));
  const zeroOnlyUserIds = new Set(
    scopedRows
      .filter((r) => r.totalScore <= 0 && !validUserIds.has(r.userId))
      .map((r) => r.userId)
  );

  // Agregasi 1 baris per user sesuai mode ("best" vs "first")
  const byUser = new Map<
    string,
    { chosen: RawSubmittedAttemptRow; attemptsCount: number }
  >();

  for (const row of validRows) {
    const existing = byUser.get(row.userId);
    if (!existing) {
      byUser.set(row.userId, { chosen: row, attemptsCount: 1 });
      continue;
    }
    existing.attemptsCount += 1;
    if (mode === "best") {
      if (compareBknRank(row, existing.chosen) < 0) {
        existing.chosen = row;
      }
    } else {
      // Percobaan pertama valid (paling awal submittedAt)
      if (
        new Date(row.submittedAt).getTime() <
        new Date(existing.chosen.submittedAt).getTime()
      ) {
        existing.chosen = row;
      }
    }
  }

  const ranked = Array.from(byUser.values())
    .sort((a, b) => compareBknRank(a.chosen, b.chosen))
    .map((item, idx): LeaderboardEntry => ({
      rank: idx + 1,
      userId: item.chosen.userId,
      participantName: item.chosen.participantName,
      scoreTwk: item.chosen.scoreTwk,
      scoreTiu: item.chosen.scoreTiu,
      scoreTkp: item.chosen.scoreTkp,
      totalScore: item.chosen.totalScore,
      passedPg: item.chosen.passedPg,
      submittedAt: item.chosen.submittedAt,
      attemptsCount: item.attemptsCount,
      packageSlug: item.chosen.packageSlug,
      packageTitle: item.chosen.packageTitle,
      editionYear: item.chosen.editionYear,
    }));

  const totalParticipants = ranked.length;
  const passedPgCount = ranked.filter((r) => r.passedPg).length;
  const passRate =
    totalParticipants > 0
      ? Math.round((passedPgCount / totalParticipants) * 100)
      : 0;
  const highestScore = totalParticipants > 0 ? ranked[0].totalScore : 0;
  const averageScore =
    totalParticipants > 0
      ? Math.round(
          ranked.reduce((sum, r) => sum + r.totalScore, 0) / totalParticipants
        )
      : 0;

  return {
    scope,
    mode,
    selectedSlug: resolvedSlug,
    selectedYear:
      scope === "package"
        ? selectedPkgMeta?.edition_year ?? "all"
        : selectedYear,
    packageTitle:
      scope === "global"
        ? selectedYear === "all"
          ? "Peringkat Nasional — Semua Paket (2026 & 2027)"
          : `Peringkat Nasional — Edisi CPNS ${selectedYear}`
        : selectedPkgMeta?.title ?? "Belum ada paket terpilih",
    packageEdition:
      scope === "package"
        ? selectedPkgMeta?.edition_year ?? null
        : selectedYear === "all"
          ? null
          : selectedYear,
    thresholds: {
      pgTwk: selectedPkgMeta?.pg_twk ?? 65,
      pgTiu: selectedPkgMeta?.pg_tiu ?? 80,
      pgTkp: selectedPkgMeta?.pg_tkp ?? 166,
    },
    packageParticipantCounts,
    mostActiveSlug,
    entries: ranked,
    stats: {
      totalParticipants,
      passedPgCount,
      passRate,
      highestScore,
      averageScore,
      excludedZeroCount: zeroOnlyUserIds.size,
    },
  };
}

export async function getLeaderboardForPackage(packageSlug: string): Promise<{
  packageTitle: string;
  entries: LeaderboardEntry[];
}> {
  const pkg = await getPackageBySlug(packageSlug);
  const snapshot = await getLeaderboardSnapshot({
    scope: "package",
    packageSlug,
    mode: "best",
    availablePackages: pkg
      ? [
          {
            slug: pkg.slug,
            title: pkg.title,
            edition_year: pkg.edition_year,
            pg_twk: pkg.pg_twk,
            pg_tiu: pkg.pg_tiu,
            pg_tkp: pkg.pg_tkp,
          },
        ]
      : [],
  });

  return {
    packageTitle: snapshot.packageTitle,
    entries: snapshot.entries,
  };
}
