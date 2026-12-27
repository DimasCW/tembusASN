import { hasFreeExplanationAccess } from "@/lib/config";
import {
  ARENA_MODES,
  computeArenaOutcome,
  generateArenaRoomCode,
  INITIAL_ARENA_RATING,
  type ArenaMatchStatus,
  type ArenaMatchType,
  type ArenaMode,
  type ArenaPool,
} from "@/lib/arena/rank-system";
import {
  createServiceRoleClient,
  isSupabaseServerConfigured,
} from "@/lib/supabase/server";
import type { OptionKey, QuestionOption, SubtestType } from "@/lib/types/database";

export interface ArenaRatingRow {
  userId: string;
  displayName: string;
  rating: number;
  peakRating: number;
  wins: number;
  losses: number;
  draws: number;
  winStreak: number;
  bestStreak: number;
  matchesPlayed: number;
  updatedAt: string;
}

export interface ArenaOpenChallengeSummary {
  id: string;
  roomCode: string;
  mode: ArenaMode;
  questionPool: ArenaPool;
  durationSeconds: number;
  challengerName: string;
  challengerRating: number;
  createdAt: string;
}

export interface ArenaRecentMatchItem {
  id: string;
  roomCode: string;
  matchType: ArenaMatchType;
  mode: ArenaMode;
  questionPool: ArenaPool;
  status: ArenaMatchStatus;
  myScore: number;
  opponentName: string | null;
  opponentScore: number | null;
  opponentRating: number | null;
  ratingDelta: number;
  result: "win" | "loss" | "draw" | "pending";
  createdAt: string;
  finishedAt: string | null;
}

export interface ArenaLobbyData {
  migrationRequired: boolean;
  myRating: ArenaRatingRow;
  myRankPosition: number | null;
  onlineWaitingCount: number;
  activeMatch: {
    id: string;
    roomCode: string;
    status: ArenaMatchStatus;
    matchType: ArenaMatchType;
    mode: ArenaMode;
    questionPool: ArenaPool;
  } | null;
  openChallenges: ArenaOpenChallengeSummary[];
  leaderboard: ArenaRatingRow[];
  myRecentMatches: ArenaRecentMatchItem[];
}

export interface ArenaMatchQuestionView {
  id: string;
  order: number;
  subtest: SubtestType;
  topic: string;
  question_text: string;
  image_url?: string | null;
  options: QuestionOption[];
  mySelectedKey: OptionKey | null;
  myPoints?: number;
  opponentSelectedKey?: OptionKey | null;
  opponentPoints?: number;
  bestKey?: OptionKey;
  explanationLocked?: boolean;
  answer_key?: Record<OptionKey, number>;
  explanation?: string;
}

export interface ArenaMatchStateView {
  id: string;
  roomCode: string;
  matchType: ArenaMatchType;
  mode: ArenaMode;
  questionPool: ArenaPool;
  durationSeconds: number;
  status: ArenaMatchStatus;
  myRole: "player1" | "player2";
  startedAt: string | null;
  finishedAt: string | null;
  createdAt: string;
  remainingSeconds: number;
  me: {
    userId: string;
    name: string;
    ratingBefore: number;
    ratingDelta: number;
    answeredCount: number;
    score: number;
    timeSec: number | null;
    finished: boolean;
  };
  opponent: {
    userId: string;
    name: string;
    ratingBefore: number;
    ratingDelta: number;
    answeredCount: number;
    score: number | null; // null saat open_challenge aktif agar tidak bocor skor dulu
    timeSec: number | null;
    finished: boolean;
  } | null;
  outcome: "win" | "loss" | "draw" | "pending";
  questions: ArenaMatchQuestionView[];
  unlockedExplanationsCount: number;
  lockedExplanationsCount: number;
}

interface RawMatchRow {
  id: string;
  room_code: string;
  match_type: ArenaMatchType;
  mode: ArenaMode;
  question_pool: ArenaPool;
  duration_seconds: number;
  question_ids: string[];
  status: ArenaMatchStatus;
  player1_id: string;
  player1_name: string;
  player1_rating_before: number;
  player1_answers: Record<string, OptionKey>;
  player1_answered_count: number;
  player1_score: number;
  player1_time_sec: number | null;
  player1_finished_at: string | null;
  player1_rating_delta: number;
  player2_id: string | null;
  player2_name: string | null;
  player2_rating_before: number | null;
  player2_answers: Record<string, OptionKey>;
  player2_answered_count: number;
  player2_score: number;
  player2_time_sec: number | null;
  player2_finished_at: string | null;
  player2_rating_delta: number;
  winner_id: string | null;
  started_at: string | null;
  finished_at: string | null;
  created_at: string;
  updated_at: string;
}

function hasServiceRole(): boolean {
  return Boolean(
    isSupabaseServerConfigured() &&
      process.env.SUPABASE_SERVICE_ROLE_KEY &&
      !process.env.SUPABASE_SERVICE_ROLE_KEY.includes("your-supabase")
  );
}

function isMissingRelationError(err: { code?: string; message?: string } | null | undefined): boolean {
  if (!err) return false;
  return (
    err.code === "42P01" ||
    err.code === "PGRST205" ||
    /arena_(ratings|matches)/i.test(err.message ?? "") &&
      /(does not exist|not find the table|schema cache)/i.test(err.message ?? "")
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

function mapRatingRow(row: Record<string, unknown>): ArenaRatingRow {
  return {
    userId: String(row.user_id),
    displayName: String(row.display_name ?? "Pejuang ASN"),
    rating: Number(row.rating ?? INITIAL_ARENA_RATING),
    peakRating: Number(row.peak_rating ?? INITIAL_ARENA_RATING),
    wins: Number(row.wins ?? 0),
    losses: Number(row.losses ?? 0),
    draws: Number(row.draws ?? 0),
    winStreak: Number(row.win_streak ?? 0),
    bestStreak: Number(row.best_streak ?? 0),
    matchesPlayed: Number(row.matches_played ?? 0),
    updatedAt: String(row.updated_at ?? new Date().toISOString()),
  };
}

function defaultRating(userId: string, displayName: string): ArenaRatingRow {
  return {
    userId,
    displayName,
    rating: INITIAL_ARENA_RATING,
    peakRating: INITIAL_ARENA_RATING,
    wins: 0,
    losses: 0,
    draws: 0,
    winStreak: 0,
    bestStreak: 0,
    matchesPlayed: 0,
    updatedAt: new Date().toISOString(),
  };
}

export async function ensureArenaRating(
  userId: string,
  displayName: string
): Promise<{ rating: ArenaRatingRow; migrationRequired: boolean }> {
  if (!hasServiceRole()) {
    return { rating: defaultRating(userId, displayName), migrationRequired: true };
  }
  const supabase = createServiceRoleClient();
  const safeName = (displayName || "Pejuang ASN").trim().slice(0, 40) || "Pejuang ASN";

  const { data: existing, error: readErr } = await supabase
    .from("arena_ratings")
    .select("*")
    .eq("user_id", userId)
    .maybeSingle();

  if (readErr) {
    if (isMissingRelationError(readErr)) {
      return { rating: defaultRating(userId, safeName), migrationRequired: true };
    }
    throw new Error(readErr.message);
  }

  if (existing) {
    if (existing.display_name !== safeName) {
      await supabase
        .from("arena_ratings")
        .update({ display_name: safeName })
        .eq("user_id", userId);
    }
    return { rating: mapRatingRow({ ...existing, display_name: safeName }), migrationRequired: false };
  }

  const { data: inserted, error: insErr } = await supabase
    .from("arena_ratings")
    .upsert(
      {
        user_id: userId,
        display_name: safeName,
        rating: INITIAL_ARENA_RATING,
        peak_rating: INITIAL_ARENA_RATING,
      },
      { onConflict: "user_id" }
    )
    .select("*")
    .single();

  if (insErr || !inserted) {
    if (isMissingRelationError(insErr)) {
      return { rating: defaultRating(userId, safeName), migrationRequired: true };
    }
    return { rating: defaultRating(userId, safeName), migrationRequired: false };
  }

  return { rating: mapRatingRow(inserted), migrationRequired: false };
}

const LIVE_HEARTBEAT_WINDOW_MS = 90 * 1000;

/**
 * Reconcile atomik untuk antrean ranked_live:
 * - Refresh heartbeat (updated_at) agar pemain yang menunggu > 2 menit tetap terdeteksi online.
 * - Jika ada pemain lain yang juga sedang waiting (termasuk karena klik Start bersamaan di milidetik yang sama),
 *   gabungkan kedua pemain ke 1 pertandingan secara atomik tanpa deadlock!
 */
async function reconcileWaitingLiveMatch(
  myMatch: Pick<
    RawMatchRow,
    | "id"
    | "room_code"
    | "match_type"
    | "mode"
    | "question_pool"
    | "status"
    | "player1_id"
    | "player1_name"
    | "player1_rating_before"
    | "created_at"
  >
): Promise<{ matchId: string; roomCode: string; paired: boolean }> {
  if (myMatch.status !== "waiting" || myMatch.match_type !== "ranked_live") {
    return { matchId: myMatch.id, roomCode: myMatch.room_code, paired: false };
  }

  const supabase = createServiceRoleClient();
  const nowMs = Date.now();
  const nowIso = new Date(nowMs).toISOString();
  const heartbeatCutoffIso = new Date(nowMs - LIVE_HEARTBEAT_WINDOW_MS).toISOString();

  // 1. Refresh heartbeat updated_at pada room waiting kita (hanya jika masih waiting & kosong)
  await supabase
    .from("arena_matches")
    .update({ updated_at: nowIso })
    .eq("id", myMatch.id)
    .eq("status", "waiting")
    .is("player2_id", null);

  // 2. Cari antrean waiting lain yang masih aktif heartbeat-nya di mode & pool yang sama
  const { data: others } = await supabase
    .from("arena_matches")
    .select("id, room_code, player1_rating_before, created_at")
    .eq("status", "waiting")
    .eq("match_type", "ranked_live")
    .eq("mode", myMatch.mode)
    .eq("question_pool", myMatch.question_pool)
    .neq("player1_id", myMatch.player1_id)
    .is("player2_id", null)
    .gte("updated_at", heartbeatCutoffIso)
    .order("created_at", { ascending: true })
    .order("id", { ascending: true })
    .limit(10);

  if (!others || others.length === 0) {
    return { matchId: myMatch.id, roomCode: myMatch.room_code, paired: false };
  }

  const myCreatedMs = new Date(myMatch.created_at).getTime();
  const waitedSec = (nowMs - myCreatedMs) / 1000;

  // Tie-breaker deterministik: room yang lebih baru mengalah & gabung ke room yang lebih lama
  // agar dua pemain tidak saling klaim di saat yang sama. Jika sudah > 3 dtk, boleh klaim siapa saja.
  const eligible = others.filter((cand) => {
    if (waitedSec >= 3) return true;
    const candMs = new Date(String(cand.created_at)).getTime();
    if (candMs !== myCreatedMs) return candMs < myCreatedMs;
    return String(cand.id) < myMatch.id;
  });

  if (eligible.length === 0) {
    return { matchId: myMatch.id, roomCode: myMatch.room_code, paired: false };
  }

  // Urutkan berdasarkan selisih rating terdekat (tetap terima beda rating berapa pun!)
  const sorted = [...eligible].sort(
    (a, b) =>
      Math.abs(Number(a.player1_rating_before) - myMatch.player1_rating_before) -
      Math.abs(Number(b.player1_rating_before) - myMatch.player1_rating_before)
  );

  // 3. Kunci atomik: batalkan room waiting kita dulu sebelum klaim lawan agar tidak bisa double-match
  const { data: cancelledSelf } = await supabase
    .from("arena_matches")
    .update({ status: "cancelled", updated_at: nowIso })
    .eq("id", myMatch.id)
    .eq("status", "waiting")
    .is("player2_id", null)
    .select("id")
    .maybeSingle();

  if (!cancelledSelf) {
    // Seseorang baru saja masuk ke room kita! Kita sudah matched di myMatch.id.
    return { matchId: myMatch.id, roomCode: myMatch.room_code, paired: true };
  }

  for (const cand of sorted) {
    const { data: claimed } = await supabase
      .from("arena_matches")
      .update({
        player2_id: myMatch.player1_id,
        player2_name: myMatch.player1_name,
        player2_rating_before: myMatch.player1_rating_before,
        status: "active",
        started_at: nowIso,
        updated_at: nowIso,
      })
      .eq("id", cand.id)
      .eq("status", "waiting")
      .is("player2_id", null)
      .select("id, room_code")
      .maybeSingle();

    if (claimed) {
      return {
        matchId: String(claimed.id),
        roomCode: String(claimed.room_code),
        paired: true,
      };
    }
  }

  // Semua kandidat kebetulan terambil/batal di milidetik itu → hidupkan kembali room waiting kita
  await supabase
    .from("arena_matches")
    .update({ status: "waiting", updated_at: new Date().toISOString() })
    .eq("id", myMatch.id)
    .eq("status", "cancelled")
    .is("player2_id", null);

  return { matchId: myMatch.id, roomCode: myMatch.room_code, paired: false };
}

export async function getArenaLobbyData(
  userId: string,
  displayName: string
): Promise<ArenaLobbyData> {
  const { rating: myRating, migrationRequired } = await ensureArenaRating(userId, displayName);
  if (migrationRequired || !hasServiceRole()) {
    return {
      migrationRequired: true,
      myRating,
      myRankPosition: null,
      onlineWaitingCount: 0,
      activeMatch: null,
      openChallenges: [],
      leaderboard: [],
      myRecentMatches: [],
    };
  }

  const supabase = createServiceRoleClient();
  const liveCutoffIso = new Date(Date.now() - LIVE_HEARTBEAT_WINDOW_MS).toISOString();
  const activeCutoffIso = new Date(Date.now() - 15 * 60 * 1000).toISOString();

  const [
    lbRes,
    higherCountRes,
    openRes,
    waitingRes,
    myMatchesRes,
  ] = await Promise.all([
    supabase
      .from("arena_ratings")
      .select("*")
      .gt("matches_played", 0)
      .order("rating", { ascending: false })
      .order("wins", { ascending: false })
      .limit(25),
    supabase
      .from("arena_ratings")
      .select("user_id", { count: "exact", head: true })
      .gt("rating", myRating.rating),
    supabase
      .from("arena_matches")
      .select("id, room_code, mode, question_pool, duration_seconds, player1_name, player1_rating_before, created_at")
      .eq("status", "open")
      .neq("player1_id", userId)
      .not("player1_finished_at", "is", null)
      .is("player2_id", null)
      .order("created_at", { ascending: false })
      .limit(15),
    supabase
      .from("arena_matches")
      .select("id", { count: "exact", head: true })
      .eq("status", "waiting")
      .eq("match_type", "ranked_live")
      .gte("updated_at", liveCutoffIso),
    supabase
      .from("arena_matches")
      .select("*")
      .or(`player1_id.eq.${userId},player2_id.eq.${userId}`)
      .in("status", ["waiting", "open", "active", "finished"])
      .order("created_at", { ascending: false })
      .limit(15),
  ]);

  if (isMissingRelationError(openRes.error) || isMissingRelationError(myMatchesRes.error)) {
    return {
      migrationRequired: true,
      myRating,
      myRankPosition: null,
      onlineWaitingCount: 0,
      activeMatch: null,
      openChallenges: [],
      leaderboard: [],
      myRecentMatches: [],
    };
  }

  const myRows = (myMatchesRes.data ?? []) as RawMatchRow[];

  // Auto-settle any expired active matches owned by this user so lobby stays clean
  for (const m of myRows) {
    if (m.status === "active" && m.started_at) {
      const expireMs = new Date(m.started_at).getTime() + (m.duration_seconds + 25) * 1000;
      if (Date.now() > expireMs) {
        await trySettleMatch(m.id);
        m.status = "finished";
      }
    }
  }

  // Resume active/waiting match if fresh
  const resumable =
    myRows.find((m) => {
      if (m.status === "active") {
        const refTime = m.started_at ?? m.created_at;
        const isMyTurnUnfinished =
          m.player1_id === userId ? !m.player1_finished_at : !m.player2_finished_at;
        return (
          new Date(refTime).getTime() >= new Date(activeCutoffIso).getTime() &&
          (isMyTurnUnfinished || m.match_type !== "open_challenge")
        );
      }
      if (m.status === "waiting") {
        return new Date(m.updated_at).getTime() >= new Date(liveCutoffIso).getTime();
      }
      if (m.status === "open" && m.player1_id === userId && !m.player1_finished_at) {
        return new Date(m.created_at).getTime() >= new Date(activeCutoffIso).getTime();
      }
      return false;
    }) ?? null;

  const openChallenges: ArenaOpenChallengeSummary[] = (openRes.data ?? []).map((row) => ({
    id: String(row.id),
    roomCode: String(row.room_code),
    mode: row.mode as ArenaMode,
    questionPool: row.question_pool as ArenaPool,
    durationSeconds: Number(row.duration_seconds ?? 360),
    challengerName: String(row.player1_name ?? "Pejuang ASN"),
    challengerRating: Number(row.player1_rating_before ?? INITIAL_ARENA_RATING),
    createdAt: String(row.created_at),
  }));

  const myRecentMatches: ArenaRecentMatchItem[] = myRows
    .filter((m) => m.status === "finished" || (m.status === "open" && Boolean(m.player1_finished_at)))
    .slice(0, 10)
    .map((m) => {
      const isP1 = m.player1_id === userId;
      const myScore = isP1 ? m.player1_score : m.player2_score;
      const oppName = isP1 ? m.player2_name : m.player1_name;
      const oppScore =
        m.status === "finished" ? (isP1 ? m.player2_score : m.player1_score) : null;
      const oppRating = isP1 ? m.player2_rating_before : m.player1_rating_before;
      const ratingDelta = isP1 ? m.player1_rating_delta : m.player2_rating_delta;
      let result: "win" | "loss" | "draw" | "pending" = "pending";
      if (m.status === "finished") {
        if (!m.winner_id) result = "draw";
        else result = m.winner_id === userId ? "win" : "loss";
      }
      return {
        id: m.id,
        roomCode: m.room_code,
        matchType: m.match_type,
        mode: m.mode,
        questionPool: m.question_pool,
        status: m.status,
        myScore,
        opponentName: oppName,
        opponentScore: oppScore,
        opponentRating: oppRating,
        ratingDelta,
        result,
        createdAt: m.created_at,
        finishedAt: m.finished_at,
      };
    });

  return {
    migrationRequired: false,
    myRating,
    myRankPosition: myRating.matchesPlayed > 0 ? (higherCountRes.count ?? 0) + 1 : null,
    onlineWaitingCount: waitingRes.count ?? 0,
    activeMatch: resumable
      ? {
          id: resumable.id,
          roomCode: resumable.room_code,
          status: resumable.status,
          matchType: resumable.match_type,
          mode: resumable.mode,
          questionPool: resumable.question_pool,
        }
      : null,
    openChallenges,
    leaderboard: (lbRes.data ?? []).map((r) => mapRatingRow(r as Record<string, unknown>)),
    myRecentMatches,
  };
}

async function sampleArenaQuestionIds(mode: ArenaMode, pool: ArenaPool): Promise<string[]> {
  const supabase = createServiceRoleClient();
  const cfg = ARENA_MODES[mode];

  const { data: pkgs, error: pkgErr } = await supabase
    .from("tryout_packages")
    .select("id")
    .eq("is_published", true)
    .eq("is_free", pool === "regular");

  if (pkgErr || !pkgs || pkgs.length === 0) {
    throw new Error(
      pool === "vip"
        ? "Belum ada paket VIP aktif yang tersedia."
        : "Belum ada paket soal reguler yang tersedia."
    );
  }

  const pickedPkgIds = shuffle(pkgs.map((p) => String(p.id))).slice(0, 8);
  let qQuery = supabase
    .from("questions")
    .select("id, subtest")
    .in("package_id", pickedPkgIds)
    .limit(1000);

  if (mode !== "ALL") {
    qQuery = qQuery.eq("subtest", mode);
  }

  const { data: rows, error: qErr } = await qQuery;
  if (qErr || !rows || rows.length === 0) {
    throw new Error("Gagal mengambil bank soal untuk pertandingan By-1.");
  }

  const bySub: Record<SubtestType, string[]> = { TWK: [], TIU: [], TKP: [] };
  for (const r of rows) {
    const sub = r.subtest as SubtestType;
    if (bySub[sub]) bySub[sub].push(String(r.id));
  }

  const selected: string[] = [
    ...shuffle(bySub.TWK).slice(0, cfg.composition.TWK),
    ...shuffle(bySub.TIU).slice(0, cfg.composition.TIU),
    ...shuffle(bySub.TKP).slice(0, cfg.composition.TKP),
  ];

  // Fallback fill jika kurang dari target count
  if (selected.length < cfg.questionCount) {
    const used = new Set(selected);
    const extras = shuffle(rows.map((r) => String(r.id))).filter((id) => !used.has(id));
    selected.push(...extras.slice(0, cfg.questionCount - selected.length));
  }

  if (selected.length === 0) {
    throw new Error("Soal tidak mencukupi untuk memulai Arena By-1.");
  }

  return selected.slice(0, cfg.questionCount);
}

export async function startOrJoinLiveMatchmaking(params: {
  userId: string;
  displayName: string;
  mode: ArenaMode;
  pool: ArenaPool;
}): Promise<{ matchId: string; roomCode: string; matchedImmediately: boolean }> {
  const { rating: myRating, migrationRequired } = await ensureArenaRating(
    params.userId,
    params.displayName
  );
  if (migrationRequired) {
    throw new Error("Tabel Arena By-1 belum dimigrasi di Supabase.");
  }

  const supabase = createServiceRoleClient();
  const liveCutoffIso = new Date(Date.now() - LIVE_HEARTBEAT_WINDOW_MS).toISOString();

  // Batalkan antrean lama milik user sendiri agar tidak bentrok
  await supabase
    .from("arena_matches")
    .update({ status: "cancelled", updated_at: new Date().toISOString() })
    .eq("player1_id", params.userId)
    .eq("status", "waiting")
    .eq("match_type", "ranked_live")
    .is("player2_id", null);

  // Cari lawan orang asli yang sedang antre (heartbeat aktif <= 90 detik terakhir)
  const { data: candidates } = await supabase
    .from("arena_matches")
    .select("id, room_code, player1_rating_before")
    .eq("status", "waiting")
    .eq("match_type", "ranked_live")
    .eq("mode", params.mode)
    .eq("question_pool", params.pool)
    .neq("player1_id", params.userId)
    .is("player2_id", null)
    .gte("updated_at", liveCutoffIso)
    .order("created_at", { ascending: true })
    .limit(10);

  if (candidates && candidates.length > 0) {
    // Urutkan berdasarkan rating terdekat agar pertandingan imbang
    const sorted = [...candidates].sort(
      (a, b) =>
        Math.abs(Number(a.player1_rating_before) - myRating.rating) -
        Math.abs(Number(b.player1_rating_before) - myRating.rating)
    );

    const nowIso = new Date().toISOString();
    for (const cand of sorted) {
      const { data: claimed } = await supabase
        .from("arena_matches")
        .update({
          player2_id: params.userId,
          player2_name: myRating.displayName,
          player2_rating_before: myRating.rating,
          status: "active",
          started_at: nowIso,
          updated_at: nowIso,
        })
        .eq("id", cand.id)
        .eq("status", "waiting")
        .is("player2_id", null)
        .select("id, room_code")
        .maybeSingle();

      if (claimed) {
        return {
          matchId: String(claimed.id),
          roomCode: String(claimed.room_code),
          matchedImmediately: true,
        };
      }
    }
  }

  // Belum ada lawan online detik ini → buat room antrean live baru
  const questionIds = await sampleArenaQuestionIds(params.mode, params.pool);
  const cfg = ARENA_MODES[params.mode];
  const roomCode = generateArenaRoomCode();

  const { data: created, error: createErr } = await supabase
    .from("arena_matches")
    .insert({
      room_code: roomCode,
      match_type: "ranked_live",
      mode: params.mode,
      question_pool: params.pool,
      duration_seconds: cfg.durationSeconds,
      question_ids: questionIds,
      status: "waiting",
      player1_id: params.userId,
      player1_name: myRating.displayName,
      player1_rating_before: myRating.rating,
    })
    .select("id, room_code, created_at")
    .single();

  if (createErr || !created) {
    throw new Error(createErr?.message ?? "Gagal masuk antrean Arena By-1.");
  }

  // Reconcile langsung pasca-insert untuk mencegah deadlock jika 2 pemain klik Start bersamaan!
  const reconciled = await reconcileWaitingLiveMatch({
    id: String(created.id),
    room_code: String(created.room_code),
    match_type: "ranked_live",
    mode: params.mode,
    question_pool: params.pool,
    status: "waiting",
    player1_id: params.userId,
    player1_name: myRating.displayName,
    player1_rating_before: myRating.rating,
    created_at: String(created.created_at),
  });

  return {
    matchId: reconciled.matchId,
    roomCode: reconciled.roomCode,
    matchedImmediately: reconciled.paired,
  };
}

export async function createPrivateRoom(params: {
  userId: string;
  displayName: string;
  mode: ArenaMode;
  pool: ArenaPool;
}): Promise<{ matchId: string; roomCode: string }> {
  const { rating: myRating, migrationRequired } = await ensureArenaRating(
    params.userId,
    params.displayName
  );
  if (migrationRequired) {
    throw new Error("Tabel Arena By-1 belum dimigrasi di Supabase.");
  }

  const supabase = createServiceRoleClient();
  const questionIds = await sampleArenaQuestionIds(params.mode, params.pool);
  const cfg = ARENA_MODES[params.mode];

  // Coba hingga 3x jika kode kebetulan tabrakan
  for (let attempt = 0; attempt < 3; attempt++) {
    const roomCode = generateArenaRoomCode();
    const { data, error } = await supabase
      .from("arena_matches")
      .insert({
        room_code: roomCode,
        match_type: "private_room",
        mode: params.mode,
        question_pool: params.pool,
        duration_seconds: cfg.durationSeconds,
        question_ids: questionIds,
        status: "waiting",
        player1_id: params.userId,
        player1_name: myRating.displayName,
        player1_rating_before: myRating.rating,
      })
      .select("id, room_code")
      .single();

    if (!error && data) {
      return { matchId: String(data.id), roomCode: String(data.room_code) };
    }
  }

  throw new Error("Gagal membuat Room By-1. Silakan coba lagi.");
}

export async function joinArenaMatch(params: {
  userId: string;
  displayName: string;
  isPremiumOrAdmin: boolean;
  roomCode?: string;
  matchId?: string;
}): Promise<{ matchId: string; roomCode: string }> {
  const { rating: myRating, migrationRequired } = await ensureArenaRating(
    params.userId,
    params.displayName
  );
  if (migrationRequired) {
    throw new Error("Tabel Arena By-1 belum dimigrasi di Supabase.");
  }

  const supabase = createServiceRoleClient();
  let query = supabase.from("arena_matches").select("*");

  if (params.matchId) {
    query = query.eq("id", params.matchId);
  } else if (params.roomCode) {
    const cleanCode = params.roomCode.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (cleanCode.length < 4) throw new Error("Kode room tidak valid.");
    query = query.eq("room_code", cleanCode);
  } else {
    throw new Error("Masukkan kode room atau pilih tantangan yang valid.");
  }

  const { data: match, error } = await query.maybeSingle();
  if (error || !match) {
    throw new Error("Room atau tantangan tidak ditemukan.");
  }

  const m = match as RawMatchRow;

  // Jika user sendiri sudah menjadi peserta, langsung kembalikan matchId
  if (m.player1_id === params.userId || m.player2_id === params.userId) {
    return { matchId: m.id, roomCode: m.room_code };
  }

  if (m.question_pool === "vip" && !params.isPremiumOrAdmin) {
    throw new Error(
      "Room ini memakai Pool Soal Eksklusif VIP (KepmenPANRB 674/2026). Aktifkan Akses Penuh untuk bergabung!"
    );
  }

  if (m.status !== "waiting" && m.status !== "open") {
    throw new Error("Pertandingan ini sudah dimulai oleh pemain lain atau sudah berakhir.");
  }
  if (m.status === "open" && !m.player1_finished_at) {
    throw new Error("Penantang masih sedang menyelesaikan putarannya. Tunggu sebentar ya!");
  }

  const nowIso = new Date().toISOString();
  const { data: claimed, error: updErr } = await supabase
    .from("arena_matches")
    .update({
      player2_id: params.userId,
      player2_name: myRating.displayName,
      player2_rating_before: myRating.rating,
      status: "active",
      started_at: nowIso,
      updated_at: nowIso,
    })
    .eq("id", m.id)
    .in("status", ["waiting", "open"])
    .is("player2_id", null)
    .select("id, room_code")
    .maybeSingle();

  if (updErr || !claimed) {
    throw new Error("Tantangan baru saja diambil pemain lain. Silakan pilih lawan lain!");
  }

  return { matchId: String(claimed.id), roomCode: String(claimed.room_code) };
}

export async function convertWaitingToOpenChallenge(
  matchId: string,
  userId: string
): Promise<boolean> {
  const supabase = createServiceRoleClient();
  const nowIso = new Date().toISOString();
  const { data } = await supabase
    .from("arena_matches")
    .update({
      match_type: "open_challenge",
      status: "open",
      started_at: nowIso,
      updated_at: nowIso,
    })
    .eq("id", matchId)
    .eq("player1_id", userId)
    .eq("status", "waiting")
    .is("player2_id", null)
    .select("id")
    .maybeSingle();

  return Boolean(data);
}

export async function cancelWaitingMatch(matchId: string, userId: string): Promise<boolean> {
  const supabase = createServiceRoleClient();
  const { data } = await supabase
    .from("arena_matches")
    .update({ status: "cancelled", updated_at: new Date().toISOString() })
    .eq("id", matchId)
    .eq("player1_id", userId)
    .eq("status", "waiting")
    .is("player2_id", null)
    .select("id")
    .maybeSingle();
  return Boolean(data);
}

async function gradeAnswersAgainstDb(
  questionIds: string[],
  answers: Record<string, OptionKey>
): Promise<{ score: number; answeredCount: number }> {
  const supabase = createServiceRoleClient();
  const { data: rows } = await supabase
    .from("questions")
    .select("id, answer_key")
    .in("id", questionIds);

  const keyMap = new Map<string, Record<OptionKey, number>>();
  for (const r of rows ?? []) {
    keyMap.set(String(r.id), (r.answer_key ?? {}) as Record<OptionKey, number>);
  }

  let score = 0;
  let answeredCount = 0;
  for (const qId of questionIds) {
    const picked = answers[qId];
    if (picked && ["A", "B", "C", "D", "E"].includes(picked)) {
      answeredCount++;
      const ak = keyMap.get(qId);
      score += Number(ak?.[picked] ?? 0);
    }
  }
  return { score, answeredCount };
}

export async function recordArenaAnswer(params: {
  matchId: string;
  userId: string;
  questionId: string;
  selectedKey: OptionKey;
}): Promise<{ answeredCount: number; score: number }> {
  const supabase = createServiceRoleClient();
  const { data: raw } = await supabase
    .from("arena_matches")
    .select("*")
    .eq("id", params.matchId)
    .maybeSingle();

  if (!raw) throw new Error("Pertandingan tidak ditemukan.");
  const m = raw as RawMatchRow;

  const isP1 = m.player1_id === params.userId;
  const isP2 = m.player2_id === params.userId;
  if (!isP1 && !isP2) throw new Error("Kamu bukan peserta pertandingan ini.");

  if (m.status !== "active" && !(m.status === "open" && isP1)) {
    throw new Error("Pertandingan sudah ditutup.");
  }
  if ((isP1 && m.player1_finished_at) || (isP2 && m.player2_finished_at)) {
    throw new Error("Kamu sudah mengakhiri pertandingan ini.");
  }
  if (!m.question_ids.includes(params.questionId)) {
    throw new Error("Soal tidak termasuk dalam pertandingan ini.");
  }

  const prevAnswers = (isP1 ? m.player1_answers : m.player2_answers) ?? {};
  const nextAnswers: Record<string, OptionKey> = {
    ...prevAnswers,
    [params.questionId]: params.selectedKey,
  };

  const graded = await gradeAnswersAgainstDb(m.question_ids, nextAnswers);

  const patch = isP1
    ? {
        player1_answers: nextAnswers,
        player1_answered_count: graded.answeredCount,
        player1_score: graded.score,
        updated_at: new Date().toISOString(),
      }
    : {
        player2_answers: nextAnswers,
        player2_answered_count: graded.answeredCount,
        player2_score: graded.score,
        updated_at: new Date().toISOString(),
      };

  await supabase.from("arena_matches").update(patch).eq("id", m.id);
  return graded;
}

export async function submitArenaFinish(params: {
  matchId: string;
  userId: string;
  finalAnswers?: Record<string, OptionKey>;
}): Promise<void> {
  const supabase = createServiceRoleClient();
  const { data: raw } = await supabase
    .from("arena_matches")
    .select("*")
    .eq("id", params.matchId)
    .maybeSingle();

  if (!raw) throw new Error("Pertandingan tidak ditemukan.");
  const m = raw as RawMatchRow;

  const isP1 = m.player1_id === params.userId;
  const isP2 = m.player2_id === params.userId;
  if (!isP1 && !isP2) throw new Error("Kamu bukan peserta pertandingan ini.");

  if ((isP1 && m.player1_finished_at) || (isP2 && m.player2_finished_at)) {
    await trySettleMatch(m.id);
    return;
  }

  const prevAnswers = (isP1 ? m.player1_answers : m.player2_answers) ?? {};
  const merged: Record<string, OptionKey> = { ...prevAnswers };
  if (params.finalAnswers) {
    for (const [qId, key] of Object.entries(params.finalAnswers)) {
      if (m.question_ids.includes(qId) && ["A", "B", "C", "D", "E"].includes(key)) {
        merged[qId] = key;
      }
    }
  }

  const graded = await gradeAnswersAgainstDb(m.question_ids, merged);
  const now = Date.now();
  const startedMs = m.started_at ? new Date(m.started_at).getTime() : new Date(m.created_at).getTime();
  const elapsedSec = Math.max(
    1,
    Math.min(m.duration_seconds, Math.round((now - startedMs) / 1000))
  );
  const nowIso = new Date(now).toISOString();

  const patch = isP1
    ? {
        player1_answers: merged,
        player1_answered_count: graded.answeredCount,
        player1_score: graded.score,
        player1_time_sec: elapsedSec,
        player1_finished_at: nowIso,
        updated_at: nowIso,
      }
    : {
        player2_answers: merged,
        player2_answered_count: graded.answeredCount,
        player2_score: graded.score,
        player2_time_sec: elapsedSec,
        player2_finished_at: nowIso,
        updated_at: nowIso,
      };

  await supabase.from("arena_matches").update(patch).eq("id", m.id);
  await trySettleMatch(m.id);
}

/**
 * Menyelesaikan pertandingan & menghitung ELO secara atomik (dijamin hanya 1x jalan!).
 */
export async function trySettleMatch(matchId: string): Promise<boolean> {
  const supabase = createServiceRoleClient();
  const { data: raw } = await supabase
    .from("arena_matches")
    .select("*")
    .eq("id", matchId)
    .maybeSingle();

  if (!raw) return false;
  const m = raw as RawMatchRow;
  if (m.status !== "active" || !m.player2_id) return false;

  const bothFinished = Boolean(m.player1_finished_at && m.player2_finished_at);
  const deadlineMs = m.started_at
    ? new Date(m.started_at).getTime() + (m.duration_seconds + 20) * 1000
    : Date.now() + 60_000;
  const expired = Date.now() >= deadlineMs;

  if (!bothFinished && !expired) return false;

  const [r1Res, r2Res] = await Promise.all([
    ensureArenaRating(m.player1_id, m.player1_name),
    ensureArenaRating(m.player2_id, m.player2_name ?? "Pejuang ASN"),
  ]);

  const p1Time = m.player1_time_sec ?? m.duration_seconds;
  const p2Time = m.player2_time_sec ?? m.duration_seconds;

  const calc = computeArenaOutcome({
    p1Score: m.player1_score,
    p1TimeSec: p1Time,
    p1Rating: r1Res.rating.rating,
    p1CurrentStreak: r1Res.rating.winStreak,
    p2Score: m.player2_score,
    p2TimeSec: p2Time,
    p2Rating: r2Res.rating.rating,
    p2CurrentStreak: r2Res.rating.winStreak,
  });

  const winnerId =
    calc.outcome === "p1_win"
      ? m.player1_id
      : calc.outcome === "p2_win"
        ? m.player2_id
        : null;

  const nowIso = new Date().toISOString();

  // Atomic settlement guard: hanya update jika status MASIH 'active'
  const { data: settled } = await supabase
    .from("arena_matches")
    .update({
      status: "finished",
      winner_id: winnerId,
      player1_time_sec: p1Time,
      player2_time_sec: p2Time,
      player1_rating_delta: calc.p1Delta,
      player2_rating_delta: calc.p2Delta,
      finished_at: nowIso,
      updated_at: nowIso,
    })
    .eq("id", m.id)
    .eq("status", "active")
    .select("id")
    .maybeSingle();

  if (!settled) return false;

  // Update rating & stat kedua pemain secara paralel
  await Promise.all([
    supabase
      .from("arena_ratings")
      .update({
        rating: calc.p1NewRating,
        peak_rating: Math.max(r1Res.rating.peakRating, calc.p1NewRating),
        wins: r1Res.rating.wins + (calc.outcome === "p1_win" ? 1 : 0),
        losses: r1Res.rating.losses + (calc.outcome === "p2_win" ? 1 : 0),
        draws: r1Res.rating.draws + (calc.outcome === "draw" ? 1 : 0),
        win_streak: calc.p1NewStreak,
        best_streak: Math.max(r1Res.rating.bestStreak, calc.p1NewStreak),
        matches_played: r1Res.rating.matchesPlayed + 1,
        updated_at: nowIso,
      })
      .eq("user_id", m.player1_id),
    supabase
      .from("arena_ratings")
      .update({
        rating: calc.p2NewRating,
        peak_rating: Math.max(r2Res.rating.peakRating, calc.p2NewRating),
        wins: r2Res.rating.wins + (calc.outcome === "p2_win" ? 1 : 0),
        losses: r2Res.rating.losses + (calc.outcome === "p1_win" ? 1 : 0),
        draws: r2Res.rating.draws + (calc.outcome === "draw" ? 1 : 0),
        win_streak: calc.p2NewStreak,
        best_streak: Math.max(r2Res.rating.bestStreak, calc.p2NewStreak),
        matches_played: r2Res.rating.matchesPlayed + 1,
        updated_at: nowIso,
      })
      .eq("user_id", m.player2_id),
  ]);

  return true;
}

export async function getArenaMatchState(params: {
  matchId: string;
  userId: string;
  isPremiumOrAdmin: boolean;
}): Promise<ArenaMatchStateView | null> {
  if (!hasServiceRole()) return null;

  // Cek auto-settle jika waktu sudah habis
  await trySettleMatch(params.matchId);

  const supabase = createServiceRoleClient();
  const { data: rawInitial } = await supabase
    .from("arena_matches")
    .select("*")
    .eq("id", params.matchId)
    .maybeSingle();

  if (!rawInitial) return null;
  let m = rawInitial as RawMatchRow;

  const isP1Initial = m.player1_id === params.userId;
  const isP2Initial = m.player2_id === params.userId;
  if (!isP1Initial && !isP2Initial) return null;

  // Saat masih waiting di ranked_live: kirim heartbeat + cek apakah ada lawan lain yang juga waiting
  if (m.status === "waiting" && m.match_type === "ranked_live" && isP1Initial) {
    const reconciled = await reconcileWaitingLiveMatch(m);
    if (reconciled.paired) {
      const { data: pairedRaw } = await supabase
        .from("arena_matches")
        .select("*")
        .eq("id", reconciled.matchId)
        .maybeSingle();
      if (pairedRaw) {
        m = pairedRaw as RawMatchRow;
      }
    }
  } else if (m.status === "cancelled" && m.match_type === "ranked_live" && isP1Initial) {
    // Jika polling terlambat datang sesaat setelah room ini dilebur ke match aktif, arahkan ke match aktifnya
    const recentIso = new Date(Date.now() - 60 * 1000).toISOString();
    const { data: mergedActive } = await supabase
      .from("arena_matches")
      .select("*")
      .eq("player2_id", params.userId)
      .eq("match_type", "ranked_live")
      .eq("status", "active")
      .gte("started_at", recentIso)
      .order("started_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (mergedActive) {
      m = mergedActive as RawMatchRow;
    }
  }

  const isP1 = m.player1_id === params.userId;
  const isP2 = m.player2_id === params.userId;
  if (!isP1 && !isP2) return null;

  const myRole: "player1" | "player2" = isP1 ? "player1" : "player2";
  const myAnswers = (isP1 ? m.player1_answers : m.player2_answers) ?? {};
  const oppAnswers = (isP1 ? m.player2_answers : m.player1_answers) ?? {};
  const myFinished = Boolean(isP1 ? m.player1_finished_at : m.player2_finished_at);
  const oppFinished = Boolean(isP1 ? m.player2_finished_at : m.player1_finished_at);

  const canRevealReview =
    m.status === "finished" || (m.status === "open" && isP1 && myFinished);

  const qRowsRes = canRevealReview
    ? await supabase
        .from("questions")
        .select(
          "id, package_id, subtest, topic, question_text, image_url, options, answer_key, explanation"
        )
        .in("id", m.question_ids)
    : await supabase
        .from("questions")
        .select("id, package_id, subtest, topic, question_text, image_url, options")
        .in("id", m.question_ids);
  const qRows = (qRowsRes.data ?? []) as unknown as Array<Record<string, unknown>>;

  const pkgIds = Array.from(new Set(qRows.map((r) => String(r.package_id))));
  const pkgSlugMap = new Map<string, string>();
  if (canRevealReview && pkgIds.length > 0) {
    const { data: pkgs } = await supabase
      .from("tryout_packages")
      .select("id, slug")
      .in("id", pkgIds);
    for (const p of pkgs ?? []) {
      pkgSlugMap.set(String(p.id), String(p.slug));
    }
  }

  const qMap = new Map<string, Record<string, unknown>>();
  for (const r of qRows) {
    qMap.set(String(r.id), r);
  }

  let unlockedExplanationsCount = 0;
  let lockedExplanationsCount = 0;

  const questions: ArenaMatchQuestionView[] = m.question_ids
    .map((qId, idx) => {
      const r = qMap.get(qId);
      if (!r) return null;
      const picked = (myAnswers[qId] as OptionKey | undefined) ?? null;

      const base: ArenaMatchQuestionView = {
        id: qId,
        order: idx + 1,
        subtest: r.subtest as SubtestType,
        topic: String(r.topic ?? ""),
        question_text: String(r.question_text ?? ""),
        image_url: (r.image_url as string | null) ?? null,
        options: (r.options as QuestionOption[]) ?? [],
        mySelectedKey: picked,
      };

      if (canRevealReview) {
        const ak = (r.answer_key ?? {}) as Record<OptionKey, number>;
        const myPts = picked ? Number(ak[picked] ?? 0) : 0;
        const bestKey =
          (["A", "B", "C", "D", "E"] as OptionKey[]).find((k) => Number(ak[k]) === 5) ?? "A";
        const pkgSlug = pkgSlugMap.get(String(r.package_id)) ?? "";
        const unlocked = params.isPremiumOrAdmin || hasFreeExplanationAccess(pkgSlug);

        if (unlocked) unlockedExplanationsCount++;
        else lockedExplanationsCount++;

        base.myPoints = myPts;
        base.bestKey = bestKey;
        base.explanationLocked = !unlocked;

        if (m.status === "finished") {
          const oppPick = (oppAnswers[qId] as OptionKey | undefined) ?? null;
          base.opponentSelectedKey = oppPick;
          base.opponentPoints = oppPick ? Number(ak[oppPick] ?? 0) : 0;
        }

        if (unlocked) {
          base.answer_key = ak;
          base.explanation = String(r.explanation ?? "");
        }
      }

      return base;
    })
    .filter((x): x is ArenaMatchQuestionView => Boolean(x));

  const startedMs = m.started_at ? new Date(m.started_at).getTime() : null;
  const remainingSeconds =
    startedMs && (m.status === "active" || (m.status === "open" && !myFinished))
      ? Math.max(0, Math.floor((startedMs + m.duration_seconds * 1000 - Date.now()) / 1000))
      : m.duration_seconds;

  let outcome: "win" | "loss" | "draw" | "pending" = "pending";
  if (m.status === "finished") {
    if (!m.winner_id) outcome = "draw";
    else outcome = m.winner_id === params.userId ? "win" : "loss";
  }

  // Untuk open_challenge yang sedang berlangsung oleh P2, sembunyikan skor P1 sampai selesai biar menegangkan!
  const hideOpponentScore =
    m.match_type === "open_challenge" && m.status === "active" && !myFinished;

  const opponent = isP1
    ? m.player2_id
      ? {
          userId: m.player2_id,
          name: m.player2_name ?? "Pejuang ASN",
          ratingBefore: m.player2_rating_before ?? INITIAL_ARENA_RATING,
          ratingDelta: m.player2_rating_delta,
          answeredCount: m.player2_answered_count,
          score: hideOpponentScore ? null : m.player2_score,
          timeSec: m.player2_time_sec,
          finished: oppFinished,
        }
      : null
    : {
        userId: m.player1_id,
        name: m.player1_name,
        ratingBefore: m.player1_rating_before,
        ratingDelta: m.player1_rating_delta,
        answeredCount: m.player1_answered_count,
        score: hideOpponentScore ? null : m.player1_score,
        timeSec: m.player1_time_sec,
        finished: oppFinished,
      };

  return {
    id: m.id,
    roomCode: m.room_code,
    matchType: m.match_type,
    mode: m.mode,
    questionPool: m.question_pool,
    durationSeconds: m.duration_seconds,
    status: m.status,
    myRole,
    startedAt: m.started_at,
    finishedAt: m.finished_at,
    createdAt: m.created_at,
    remainingSeconds,
    me: {
      userId: params.userId,
      name: isP1 ? m.player1_name : (m.player2_name ?? "Kamu"),
      ratingBefore: isP1
        ? m.player1_rating_before
        : (m.player2_rating_before ?? INITIAL_ARENA_RATING),
      ratingDelta: isP1 ? m.player1_rating_delta : m.player2_rating_delta,
      answeredCount: isP1 ? m.player1_answered_count : m.player2_answered_count,
      score: isP1 ? m.player1_score : m.player2_score,
      timeSec: isP1 ? m.player1_time_sec : m.player2_time_sec,
      finished: myFinished,
    },
    opponent,
    outcome,
    questions,
    unlockedExplanationsCount,
    lockedExplanationsCount,
  };
}
