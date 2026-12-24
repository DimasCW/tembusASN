import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import type { FullQuestion, OptionKey, SubtestType } from "@/lib/types/database";
import { hasFreeExplanationAccess } from "@/lib/config";
import { getQuestionsForPackageId } from "@/lib/exam/attempt-store";
import { calculateSkdScore } from "@/lib/exam/scoring";
import {
  createServiceRoleClient,
  isSupabaseServerConfigured,
} from "@/lib/supabase/server";

export interface MistakeMasteryEntry {
  streak: number; // 0 = baru, 1 = benar 1x (review H+3), 2+ = tuntas!
  nextReviewAt: string;
  lastPracticedAt: string;
}

export interface UserLearningState {
  mistakeMastery: Record<string, MistakeMasteryEntry>;
  flashcardKnown: string[];
  roadmapCompleted: number[];
  streakDays: number;
  lastActiveDate: string | null;
}

export interface MistakeQuestionItem {
  questionId: string;
  packageSlug: string;
  packageTitle: string;
  editionYear: number;
  orderNumber: number;
  subtest: SubtestType;
  topic: string;
  questionText: string;
  imageUrl: string | null;
  options: FullQuestion["options"];
  lastSelectedKey: OptionKey | null;
  lastEarnedPoints: number;
  lastAttemptAt: string;
  wrongCount: number;
  answerKey: FullQuestion["answer_key"];
  explanation: string;
  masteryStreak: number;
  nextReviewAt: string | null;
}

export interface MistakeBankSummary {
  totalMistakes: number;
  lockedMistakesCount: number;
  masteredCount: number;
  dueForReviewCount: number;
  bySubtest: Record<SubtestType, number>;
  /** Preview ringan untuk user gratis (tanpa kunci/pembahasan) */
  previewTopics: Array<{
    subtest: SubtestType;
    topic: string;
    packageTitle: string;
    lastEarnedPoints: number;
  }>;
  /** Soal lengkap: seluruh paket untuk Premium/Admin, dan Paket Pembuka HOTS #01 gratis untuk Akun Reguler */
  items: MistakeQuestionItem[] | null;
}

const DEFAULT_STATE: UserLearningState = {
  mistakeMastery: {},
  flashcardKnown: [],
  roadmapCompleted: [],
  streakDays: 0,
  lastActiveDate: null,
};

const LOCAL_DATA_DIR = path.join(process.cwd(), ".local-data");
const LOCAL_LEARNING_FILE = path.join(LOCAL_DATA_DIR, "learning-state.json");

function hasServiceRole(): boolean {
  return Boolean(
    isSupabaseServerConfigured() &&
      process.env.SUPABASE_SERVICE_ROLE_KEY &&
      !process.env.SUPABASE_SERVICE_ROLE_KEY.includes("your-supabase")
  );
}

function getTodayWib(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function computeNextStreak(
  prevStreak: number,
  lastActiveDate: string | null
): { streakDays: number; lastActiveDate: string } {
  const today = getTodayWib();
  if (!lastActiveDate) return { streakDays: 1, lastActiveDate: today };
  if (lastActiveDate === today) {
    return { streakDays: Math.max(1, prevStreak), lastActiveDate: today };
  }
  const prevMs = Date.parse(`${lastActiveDate}T00:00:00+07:00`);
  const todayMs = Date.parse(`${today}T00:00:00+07:00`);
  const diffDays = Math.round((todayMs - prevMs) / (24 * 60 * 60 * 1000));
  if (diffDays === 1) {
    return { streakDays: prevStreak + 1, lastActiveDate: today };
  }
  return { streakDays: 1, lastActiveDate: today };
}

async function readLocalLearningMap(): Promise<Record<string, UserLearningState>> {
  try {
    const raw = await readFile(LOCAL_LEARNING_FILE, "utf8");
    const parsed = JSON.parse(raw) as Record<string, UserLearningState>;
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

async function writeLocalLearningMap(
  map: Record<string, UserLearningState>
): Promise<void> {
  await mkdir(LOCAL_DATA_DIR, { recursive: true });
  await writeFile(LOCAL_LEARNING_FILE, JSON.stringify(map, null, 2), "utf8");
}

export async function getUserLearningState(
  userId: string
): Promise<UserLearningState> {
  if (hasServiceRole()) {
    try {
      const supabase = createServiceRoleClient();
      const { data, error } = await supabase
        .from("user_learning_state")
        .select("*")
        .eq("user_id", userId)
        .maybeSingle();

      if (!error && data) {
        return {
          mistakeMastery:
            (data.mistake_mastery as Record<string, MistakeMasteryEntry>) ?? {},
          flashcardKnown: Array.isArray(data.flashcard_known)
            ? (data.flashcard_known as string[])
            : [],
          roadmapCompleted: Array.isArray(data.roadmap_completed)
            ? (data.roadmap_completed as number[])
            : [],
          streakDays: Number(data.streak_days ?? 0),
          lastActiveDate: (data.last_active_date as string | null) ?? null,
        };
      }
    } catch {
      // Tabel belum dimigrasi — aman pakai default
    }
    return { ...DEFAULT_STATE };
  }

  const map = await readLocalLearningMap();
  return map[userId] ?? { ...DEFAULT_STATE };
}

export async function updateUserLearningState(
  userId: string,
  patch: Partial<{
    mistakeMastery: Record<string, MistakeMasteryEntry>;
    flashcardKnown: string[];
    roadmapCompleted: number[];
  }>
): Promise<UserLearningState> {
  const current = await getUserLearningState(userId);
  const streak = computeNextStreak(current.streakDays, current.lastActiveDate);

  const next: UserLearningState = {
    mistakeMastery: patch.mistakeMastery ?? current.mistakeMastery,
    flashcardKnown: patch.flashcardKnown ?? current.flashcardKnown,
    roadmapCompleted: patch.roadmapCompleted ?? current.roadmapCompleted,
    streakDays: streak.streakDays,
    lastActiveDate: streak.lastActiveDate,
  };

  if (hasServiceRole()) {
    try {
      const supabase = createServiceRoleClient();
      await supabase.from("user_learning_state").upsert(
        {
          user_id: userId,
          mistake_mastery: next.mistakeMastery,
          flashcard_known: next.flashcardKnown,
          roadmap_completed: next.roadmapCompleted,
          streak_days: next.streakDays,
          last_active_date: next.lastActiveDate,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "user_id" }
      );
    } catch {
      // Abaikan jika tabel belum dimigrasi; client tetap sinkron di localStorage
    }
    return next;
  }

  try {
    const map = await readLocalLearningMap();
    map[userId] = next;
    await writeLocalLearningMap(map);
  } catch {
    // Abaikan error tulis lokal
  }
  return next;
}

/**
 * Mengumpulkan seluruh soal salah (TWK/TIU = 0 poin, atau TKP <= 3 poin)
 * dari riwayat ujian peserta yang sudah disubmit.
 */
export async function getUserMistakeBank(params: {
  userId: string;
  includeFullQuestions: boolean;
}): Promise<MistakeBankSummary> {
  const state = await getUserLearningState(params.userId);

  interface AttemptRowLite {
    packageId: string;
    packageSlug: string;
    packageTitle: string;
    editionYear: number;
    pgTwk: number;
    pgTiu: number;
    pgTkp: number;
    submittedAt: string;
    draftAnswers: Record<string, { selectedKey: OptionKey | null }>;
  }

  const submittedAttempts: AttemptRowLite[] = [];

  if (hasServiceRole()) {
    const supabase = createServiceRoleClient();
    const { data } = await supabase
      .from("exam_attempts")
      .select(
        "package_id, submitted_at, started_at, draft_answers, total_score, tryout_packages(slug, title, edition_year, pg_twk, pg_tiu, pg_tkp)"
      )
      .eq("user_id", params.userId)
      .eq("status", "submitted")
      .gt("total_score", 0)
      .order("submitted_at", { ascending: false })
      .limit(20);

    for (const row of data ?? []) {
      const pkgRel = Array.isArray(row.tryout_packages)
        ? row.tryout_packages[0]
        : row.tryout_packages;
      if (!pkgRel?.slug) continue;
      submittedAttempts.push({
        packageId: row.package_id,
        packageSlug: pkgRel.slug,
        packageTitle: pkgRel.title ?? pkgRel.slug,
        editionYear: pkgRel.edition_year ?? 2026,
        pgTwk: pkgRel.pg_twk ?? 65,
        pgTiu: pkgRel.pg_tiu ?? 80,
        pgTkp: pkgRel.pg_tkp ?? 166,
        submittedAt: row.submitted_at ?? row.started_at,
        draftAnswers:
          (row.draft_answers as Record<string, { selectedKey: OptionKey | null }>) ?? {},
      });
    }
  } else {
    try {
      const raw = await readFile(path.join(LOCAL_DATA_DIR, "attempts.json"), "utf8");
      const parsed = JSON.parse(raw) as Array<{
        userId: string;
        status: string;
        totalScore: number;
        packageId: string;
        packageSlug: string;
        packageTitle: string;
        editionYear?: number;
        pgTwk: number;
        pgTiu: number;
        pgTkp: number;
        submittedAt: string | null;
        startedAt: string;
        draftAnswers: Record<string, { selectedKey: OptionKey | null }>;
      }>;
      for (const a of parsed) {
        if (a.userId !== params.userId || a.status !== "submitted" || a.totalScore <= 0) {
          continue;
        }
        submittedAttempts.push({
          packageId: a.packageId,
          packageSlug: a.packageSlug,
          packageTitle: a.packageTitle,
          editionYear: a.editionYear ?? 2026,
          pgTwk: a.pgTwk,
          pgTiu: a.pgTiu,
          pgTkp: a.pgTkp,
          submittedAt: a.submittedAt ?? a.startedAt,
          draftAnswers: a.draftAnswers ?? {},
        });
      }
    } catch {
      // Belum ada riwayat lokal
    }
  }

  // Ambil bank soal per unique packageId (parallel fetch, cached/fast)
  const uniquePkgIds = Array.from(new Set(submittedAttempts.map((a) => a.packageId)));
  const questionsByPkg = new Map<string, FullQuestion[]>();
  await Promise.all(
    uniquePkgIds.map(async (pkgId) => {
      const qs = await getQuestionsForPackageId(pkgId);
      questionsByPkg.set(pkgId, qs);
    })
  );

  // Deduplikasi per questionId (simpan percobaan terbaru & hitung berapa kali salah)
  const mistakeMap = new Map<string, MistakeQuestionItem>();

  for (const att of submittedAttempts) {
    const qs = questionsByPkg.get(att.packageId) ?? [];
    if (qs.length === 0) continue;

    const flatAnswers: Record<string, OptionKey | null> = {};
    for (const [qId, entry] of Object.entries(att.draftAnswers)) {
      flatAnswers[qId] = entry?.selectedKey ?? null;
    }

    const breakdown = calculateSkdScore(qs, flatAnswers, {
      pg_twk: att.pgTwk,
      pg_tiu: att.pgTiu,
      pg_tkp: att.pgTkp,
    });

    for (const q of qs) {
      const selected = flatAnswers[q.id] ?? null;
      // Hanya masukkan soal yang benar-benar dijawab atau terlewat dan hasilnya tidak optimal
      // (TWK/TIU: poin 0; TKP: poin <= 3)
      const pts = breakdown.perQuestionPoints[q.id] ?? 0;
      const isMistake = q.subtest === "TKP" ? pts <= 3 : pts < 5;
      if (!isMistake) continue;
      // Abaikan soal tidak dijawab sama sekali bila seluruh subtest kosong agar tidak banjir 100 soal
      if (selected === null && Object.keys(flatAnswers).length < 10) continue;

      const existing = mistakeMap.get(q.id);
      const mastery = state.mistakeMastery[q.id];
      if (!existing) {
        mistakeMap.set(q.id, {
          questionId: q.id,
          packageSlug: att.packageSlug,
          packageTitle: att.packageTitle,
          editionYear: att.editionYear,
          orderNumber: q.order_number,
          subtest: q.subtest,
          topic: q.topic,
          questionText: q.question_text,
          imageUrl: q.image_url ?? null,
          options: q.options,
          lastSelectedKey: selected,
          lastEarnedPoints: pts,
          lastAttemptAt: att.submittedAt,
          wrongCount: 1,
          answerKey: q.answer_key,
          explanation: q.explanation,
          masteryStreak: mastery?.streak ?? 0,
          nextReviewAt: mastery?.nextReviewAt ?? null,
        });
      } else {
        existing.wrongCount += 1;
      }
    }
  }

  const allMistakes = Array.from(mistakeMap.values()).sort((a, b) => {
    // Prioritaskan yang belum tuntas (streak < 2), lalu yang paling sering salah, lalu terbaru
    const aDone = a.masteryStreak >= 2 ? 1 : 0;
    const bDone = b.masteryStreak >= 2 ? 1 : 0;
    if (aDone !== bDone) return aDone - bDone;
    if (b.wrongCount !== a.wrongCount) return b.wrongCount - a.wrongCount;
    return b.lastAttemptAt.localeCompare(a.lastAttemptAt);
  });

  const unlockedItems = params.includeFullQuestions
    ? allMistakes
    : allMistakes.filter((m) => hasFreeExplanationAccess(m.packageSlug));
  const lockedMistakes = params.includeFullQuestions
    ? []
    : allMistakes.filter((m) => !hasFreeExplanationAccess(m.packageSlug));

  const bySubtest: Record<SubtestType, number> = { TWK: 0, TIU: 0, TKP: 0 };
  let masteredCount = 0;
  let dueForReviewCount = 0;
  const nowIso = new Date().toISOString();

  // Hitung statistik & filter subtes murni dari soal yang dapat diakses user
  // (Akun gratis: khusus soal gratis HOTS #01; Premium/Admin: seluruh paket)
  for (const m of unlockedItems) {
    bySubtest[m.subtest]++;
    if (m.masteryStreak >= 2) {
      masteredCount++;
    } else if (!m.nextReviewAt || m.nextReviewAt <= nowIso) {
      dueForReviewCount++;
    }
  }

  return {
    totalMistakes: unlockedItems.length,
    lockedMistakesCount: lockedMistakes.length,
    masteredCount,
    dueForReviewCount,
    bySubtest,
    previewTopics: (lockedMistakes.length > 0 ? lockedMistakes : unlockedItems)
      .slice(0, 6)
      .map((m) => ({
        subtest: m.subtest,
        topic: m.topic,
        packageTitle: m.packageTitle,
        lastEarnedPoints: m.lastEarnedPoints,
      })),
    items: unlockedItems,
  };
}
