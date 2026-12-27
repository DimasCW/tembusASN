export type ArenaMode = "ALL" | "TWK" | "TIU" | "TKP";
export type ArenaPool = "regular" | "vip";
export type ArenaMatchType = "ranked_live" | "private_room" | "open_challenge";
export type ArenaMatchStatus = "waiting" | "open" | "active" | "finished" | "cancelled";

export interface ArenaModeConfig {
  id: ArenaMode;
  label: string;
  shortLabel: string;
  description: string;
  questionCount: number;
  durationSeconds: number;
  composition: { TWK: number; TIU: number; TKP: number };
}

export const ARENA_MODES: Record<ArenaMode, ArenaModeConfig> = {
  ALL: {
    id: "ALL",
    label: "SKD Campuran (10 Soal)",
    shortLabel: "SKD Mix",
    description: "3 TWK + 4 TIU + 3 TKP • Paket tempur lengkap berstandar BKN",
    questionCount: 10,
    durationSeconds: 6 * 60,
    composition: { TWK: 3, TIU: 4, TKP: 3 },
  },
  TWK: {
    id: "TWK",
    label: "Adu TWK (10 Soal)",
    shortLabel: "TWK",
    description: "UUD 1945, Pancasila Praksis, Integritas, Bela Negara & EYD V",
    questionCount: 10,
    durationSeconds: 5 * 60,
    composition: { TWK: 10, TIU: 0, TKP: 0 },
  },
  TIU: {
    id: "TIU",
    label: "Adu TIU & Figural (10 Soal)",
    shortLabel: "TIU",
    description: "Induktif, Silogisme, Analitis, Deret, 3-Data & Figural Visual",
    questionCount: 10,
    durationSeconds: 7 * 60,
    composition: { TWK: 0, TIU: 10, TKP: 0 },
  },
  TKP: {
    id: "TKP",
    label: "Adu TKP Poin 5 vs 4 (10 Soal)",
    shortLabel: "TKP",
    description: "Pelayanan Publik, Jejaring, TIK/AI & Anti-Radikalisme skala 1–5",
    questionCount: 10,
    durationSeconds: 6 * 60,
    composition: { TWK: 0, TIU: 0, TKP: 10 },
  },
};

export interface ArenaRankTier {
  id: "bronze" | "silver" | "gold" | "platinum" | "diamond" | "garuda";
  name: string;
  minRating: number;
  nextRating: number | null;
  icon: string;
  badgeClass: string;
  textClass: string;
  barClass: string;
}

export const ARENA_TIERS: ArenaRankTier[] = [
  {
    id: "bronze",
    name: "Perunggu",
    minRating: 0,
    nextRating: 950,
    icon: "🥉",
    badgeClass: "border-orange-500/40 bg-orange-500/15 text-orange-200",
    textClass: "text-orange-300",
    barClass: "bg-orange-400",
  },
  {
    id: "silver",
    name: "Perak",
    minRating: 950,
    nextRating: 1150,
    icon: "🥈",
    badgeClass: "border-slate-300/40 bg-slate-400/15 text-slate-200",
    textClass: "text-slate-200",
    barClass: "bg-slate-300",
  },
  {
    id: "gold",
    name: "Emas",
    minRating: 1150,
    nextRating: 1350,
    icon: "🥇",
    badgeClass: "border-amber-400/45 bg-amber-500/15 text-amber-200",
    textClass: "text-amber-300",
    barClass: "bg-amber-400",
  },
  {
    id: "platinum",
    name: "Platinum",
    minRating: 1350,
    nextRating: 1600,
    icon: "💠",
    badgeClass: "border-[#00D2FF]/45 bg-[#00D2FF]/15 text-[#7DE2FF]",
    textClass: "text-[#7DE2FF]",
    barClass: "bg-[#00D2FF]",
  },
  {
    id: "diamond",
    name: "Berlian",
    minRating: 1600,
    nextRating: 1900,
    icon: "💎",
    badgeClass: "border-purple-400/45 bg-purple-500/15 text-purple-200",
    textClass: "text-purple-300",
    barClass: "bg-purple-400",
  },
  {
    id: "garuda",
    name: "Garuda ASN",
    minRating: 1900,
    nextRating: null,
    icon: "🦅",
    badgeClass: "border-emerald-400/50 bg-emerald-500/15 text-emerald-200",
    textClass: "text-emerald-300",
    barClass: "bg-gradient-to-r from-emerald-400 to-[#00D2FF]",
  },
];

export const INITIAL_ARENA_RATING = 1000;
export const MIN_ARENA_RATING = 600;

export function getRankTier(rating: number): ArenaRankTier {
  let current = ARENA_TIERS[0];
  for (const t of ARENA_TIERS) {
    if (rating >= t.minRating) current = t;
  }
  return current;
}

export function getTierProgressPercent(rating: number): number {
  const tier = getRankTier(rating);
  if (tier.nextRating === null) return 100;
  const span = Math.max(1, tier.nextRating - tier.minRating);
  return Math.max(0, Math.min(100, Math.round(((rating - tier.minRating) / span) * 100)));
}

/**
 * Menghitung perubahan Rank Point (ELO) yang adil + bonus Win Streak (3+ beruntun).
 * Tie-breaker: skor tertinggi menang; jika seri, waktu tercepat menang.
 */
export function computeArenaOutcome(params: {
  p1Score: number;
  p1TimeSec: number;
  p1Rating: number;
  p1CurrentStreak: number;
  p2Score: number;
  p2TimeSec: number;
  p2Rating: number;
  p2CurrentStreak: number;
}): {
  outcome: "p1_win" | "p2_win" | "draw";
  p1Delta: number;
  p2Delta: number;
  p1NewRating: number;
  p2NewRating: number;
  p1NewStreak: number;
  p2NewStreak: number;
} {
  let outcome: "p1_win" | "p2_win" | "draw" = "draw";
  if (params.p1Score > params.p2Score) outcome = "p1_win";
  else if (params.p2Score > params.p1Score) outcome = "p2_win";
  else if (params.p1TimeSec < params.p2TimeSec) outcome = "p1_win";
  else if (params.p2TimeSec < params.p1TimeSec) outcome = "p2_win";

  const K = 32;
  const exp1 = 1 / (1 + Math.pow(10, (params.p2Rating - params.p1Rating) / 400));
  const exp2 = 1 - exp1;

  const s1 = outcome === "p1_win" ? 1 : outcome === "draw" ? 0.5 : 0;
  const s2 = outcome === "p2_win" ? 1 : outcome === "draw" ? 0.5 : 0;

  let rawD1 = Math.round(K * (s1 - exp1));
  let rawD2 = Math.round(K * (s2 - exp2));

  if (outcome === "p1_win") {
    rawD1 = Math.max(8, rawD1);
    rawD2 = Math.min(-6, rawD2);
  } else if (outcome === "p2_win") {
    rawD2 = Math.max(8, rawD2);
    rawD1 = Math.min(-6, rawD1);
  }

  const p1NewStreak = outcome === "p1_win" ? params.p1CurrentStreak + 1 : 0;
  const p2NewStreak = outcome === "p2_win" ? params.p2CurrentStreak + 1 : 0;

  // Bonus Win Streak (+4 RP jika 3 kemenangan beruntun atau lebih)
  if (outcome === "p1_win" && p1NewStreak >= 3) rawD1 += 4;
  if (outcome === "p2_win" && p2NewStreak >= 3) rawD2 += 4;

  const p1NewRating = Math.max(MIN_ARENA_RATING, params.p1Rating + rawD1);
  const p2NewRating = Math.max(MIN_ARENA_RATING, params.p2Rating + rawD2);

  return {
    outcome,
    p1Delta: p1NewRating - params.p1Rating,
    p2Delta: p2NewRating - params.p2Rating,
    p1NewRating,
    p2NewRating,
    p1NewStreak,
    p2NewStreak,
  };
}

const ROOM_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function generateArenaRoomCode(): string {
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += ROOM_ALPHABET[Math.floor(Math.random() * ROOM_ALPHABET.length)];
  }
  return code;
}

export function sanitizeArenaMode(raw: string | null | undefined): ArenaMode {
  const up = (raw ?? "").toUpperCase();
  if (up === "TWK" || up === "TIU" || up === "TKP" || up === "ALL") return up;
  return "ALL";
}

export function sanitizeArenaPool(raw: string | null | undefined): ArenaPool {
  return raw === "vip" ? "vip" : "regular";
}
