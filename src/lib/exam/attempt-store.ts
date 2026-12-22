import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import type { FullQuestion, OptionKey } from "@/lib/types/database";
import { calculateSkdScore, type ScoreBreakdown } from "@/lib/exam/scoring";
import {
  findSeedPackageBySlug,
  SEED_PACKAGES,
  type SeedPackageDefinition,
} from "@/lib/exam/seed-packages";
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

export async function getLeaderboardForPackage(packageSlug: string): Promise<{
  packageTitle: string;
  entries: LeaderboardEntry[];
}> {
  const seedPkg = findSeedPackageBySlug(packageSlug) ?? SEED_PACKAGES[0];

  if (hasServiceRoleConfigured()) {
    const supabase = createServiceRoleClient();
    const { data: pkg } = await supabase
      .from("tryout_packages")
      .select("id, title")
      .eq("slug", packageSlug)
      .maybeSingle();

    if (pkg) {
      const { data: rows } = await supabase
        .from("package_leaderboard")
        .select("*")
        .eq("package_id", pkg.id)
        .order("rank_position", { ascending: true })
        .limit(50);

      return {
        packageTitle: pkg.title,
        entries: (rows ?? []).map((r) => ({
          rank: Number(r.rank_position),
          userId: r.user_id,
          participantName: r.participant_name,
          scoreTwk: r.score_twk,
          scoreTiu: r.score_tiu,
          scoreTkp: r.score_tkp,
          totalScore: r.total_score,
          passedPg: r.passed_pg,
          submittedAt: r.submitted_at,
        })),
      };
    }

    return {
      packageTitle: "Belum ada paket terpilih",
      entries: [],
    };
  }

  // Gabungkan percobaan pertama user lokal + baseline peserta contoh agar papan peringkat langsung hidup
  const localAttempts = (await readLocalAttempts()).filter(
    (a) => a.packageSlug === seedPkg.slug && a.status === "submitted"
  );

  const firstByUser = new Map<string, StoredAttempt>();
  for (const a of [...localAttempts].sort(
    (x, y) =>
      new Date(x.submittedAt ?? x.startedAt).getTime() -
      new Date(y.submittedAt ?? y.startedAt).getTime()
  )) {
    if (!firstByUser.has(a.userId)) {
      firstByUser.set(a.userId, a);
    }
  }

  const baselineMax = seedPkg.total_questions <= 20;
  const baselineEntries: Omit<LeaderboardEntry, "rank">[] = baselineMax
    ? [
        {
          userId: "sample-1",
          participantName: "Nadia Pratama",
          scoreTwk: 30,
          scoreTiu: 30,
          scoreTkp: 28,
          totalScore: 88,
          passedPg: true,
          submittedAt: "2026-12-20T09:15:00.000Z",
        },
        {
          userId: "sample-2",
          participantName: "Rizky Mahendra",
          scoreTwk: 25,
          scoreTiu: 30,
          scoreTkp: 27,
          totalScore: 82,
          passedPg: true,
          submittedAt: "2026-12-20T10:30:00.000Z",
        },
        {
          userId: "sample-3",
          participantName: "Aulia Rahma",
          scoreTwk: 25,
          scoreTiu: 25,
          scoreTkp: 26,
          totalScore: 76,
          passedPg: true,
          submittedAt: "2026-12-21T08:05:00.000Z",
        },
      ]
    : [
        {
          userId: "sample-1",
          participantName: "Nadia Pratama",
          scoreTwk: 120,
          scoreTiu: 150,
          scoreTkp: 198,
          totalScore: 468,
          passedPg: true,
          submittedAt: "2026-12-20T09:15:00.000Z",
        },
        {
          userId: "sample-2",
          participantName: "Rizky Mahendra",
          scoreTwk: 115,
          scoreTiu: 145,
          scoreTkp: 199,
          totalScore: 459,
          passedPg: true,
          submittedAt: "2026-12-20T10:30:00.000Z",
        },
        {
          userId: "sample-3",
          participantName: "Aulia Rahma",
          scoreTwk: 110,
          scoreTiu: 145,
          scoreTkp: 196,
          totalScore: 451,
          passedPg: true,
          submittedAt: "2026-12-21T08:05:00.000Z",
        },
      ];

  const combined: Omit<LeaderboardEntry, "rank">[] = [
    ...baselineEntries,
    ...Array.from(firstByUser.values()).map((a) => ({
      userId: a.userId,
      participantName: a.userName,
      scoreTwk: a.scoreTwk,
      scoreTiu: a.scoreTiu,
      scoreTkp: a.scoreTkp,
      totalScore: a.totalScore,
      passedPg: a.passedPg,
      submittedAt: a.submittedAt ?? a.startedAt,
    })),
  ];

  // Tie-breaker resmi BKN: Status PG -> Total -> TKP -> TIU -> TWK -> Waktu Submit
  combined.sort((a, b) => {
    if (a.passedPg !== b.passedPg) return a.passedPg ? -1 : 1;
    if (b.totalScore !== a.totalScore) return b.totalScore - a.totalScore;
    if (b.scoreTkp !== a.scoreTkp) return b.scoreTkp - a.scoreTkp;
    if (b.scoreTiu !== a.scoreTiu) return b.scoreTiu - a.scoreTiu;
    if (b.scoreTwk !== a.scoreTwk) return b.scoreTwk - a.scoreTwk;
    return new Date(a.submittedAt).getTime() - new Date(b.submittedAt).getTime();
  });

  return {
    packageTitle: seedPkg.title,
    entries: combined.map((entry, idx) => ({
      ...entry,
      rank: idx + 1,
    })),
  };
}
