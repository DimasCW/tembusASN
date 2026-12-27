import { AGENCY_PRESETS, findAgencyPresetById } from "@/lib/learning/target-agency";
import { createServiceRoleClient, isSupabaseServerConfigured } from "@/lib/supabase/server";

export interface AkbarLeaderboardEntry {
  userId: string;
  displayName: string;
  agencyId: string | null;
  agencyName: string | null;
  scoreTwk: number;
  scoreTiu: number;
  scoreTkp: number;
  totalScore: number;
  passedPg: boolean;
  submittedAt: string;
  attemptId: string;
}

export interface AkbarEventData {
  editionNumber: number;
  title: string;
  endsAtIso: string;
  daysLeft: number;
  packageId: string | null;
  packageSlug: string;
  packageTitle: string;
  myAgencyId: string;
  myEntry: AkbarLeaderboardEntry | null;
  nationalRank: number | null;
  agencyRank: number | null;
  agencyTotalParticipants: number;
  entries: AkbarLeaderboardEntry[];
  migrationRequired: boolean;
}

function hasServiceRole(): boolean {
  return Boolean(
    isSupabaseServerConfigured() &&
      process.env.SUPABASE_SERVICE_ROLE_KEY &&
      !process.env.SUPABASE_SERVICE_ROLE_KEY.includes("your-supabase")
  );
}

function getCurrentWeeklyCycle(now = new Date()): {
  editionNumber: number;
  endsAtIso: string;
  daysLeft: number;
} {
  // Referensi Pekan #1: 22 Desember 2026
  const epochMs = new Date("2026-12-21T17:00:00.000Z").getTime(); // 22 Des 2026 00:00 WIB
  const weekMs = 7 * 24 * 60 * 60 * 1000;
  const elapsed = Math.max(0, now.getTime() - epochMs);
  const weekIdx = Math.floor(elapsed / weekMs);
  const endMs = epochMs + (weekIdx + 1) * weekMs - 1000;
  const daysLeft = Math.max(1, Math.ceil((endMs - now.getTime()) / (24 * 60 * 60 * 1000)));
  return {
    editionNumber: weekIdx + 1,
    endsAtIso: new Date(endMs).toISOString(),
    daysLeft,
  };
}

const FEATURED_AKBAR_SLUGS = [
  "tryout-skd-super-hots-2027-paket-01",
  "tryout-skd-super-hots-2026-paket-01",
  "tryout-skd-super-hots-2027-paket-10",
  "tryout-skd-super-hots-2026-paket-10",
];

export async function getAkbarEventData(userId: string): Promise<AkbarEventData> {
  const cycle = getCurrentWeeklyCycle();
  const preferredSlug =
    FEATURED_AKBAR_SLUGS[(cycle.editionNumber - 1) % FEATURED_AKBAR_SLUGS.length];

  if (!hasServiceRole()) {
    return {
      editionNumber: cycle.editionNumber,
      title: `Tryout Akbar Nasional Pekan #${cycle.editionNumber}`,
      endsAtIso: cycle.endsAtIso,
      daysLeft: cycle.daysLeft,
      packageId: null,
      packageSlug: preferredSlug,
      packageTitle: "Tryout SKD Super HOTS Akbar",
      myAgencyId: AGENCY_PRESETS[0].id,
      myEntry: null,
      nationalRank: null,
      agencyRank: null,
      agencyTotalParticipants: 0,
      entries: [],
      migrationRequired: false,
    };
  }

  const supabase = createServiceRoleClient();
  let { data: pkg } = await supabase
    .from("tryout_packages")
    .select("id, slug, title")
    .eq("slug", preferredSlug)
    .eq("is_published", true)
    .maybeSingle();

  if (!pkg) {
    const fallback = await supabase
      .from("tryout_packages")
      .select("id, slug, title")
      .eq("is_published", true)
      .eq("is_free", true)
      .order("created_at", { ascending: true })
      .limit(1)
      .maybeSingle();
    pkg = fallback.data;
  }

  const pkgId = pkg?.id ? String(pkg.id) : null;
  const pkgSlug = pkg?.slug ? String(pkg.slug) : preferredSlug;
  const pkgTitle = pkg?.title ? String(pkg.title) : "Tryout SKD Super HOTS Akbar";

  const [attemptsRes, regRes] = await Promise.all([
    pkgId
      ? supabase
          .from("exam_attempts")
          .select(
            "id, user_id, score_twk, score_tiu, score_tkp, total_score, passed_pg, submitted_at"
          )
          .eq("package_id", pkgId)
          .eq("status", "submitted")
          .order("total_score", { ascending: false })
          .limit(500)
      : Promise.resolve({ data: [] }),
    supabase.from("akbar_registrations").select("user_id, display_name, agency_id, agency_name"),
  ]);

  const migrationRequired = Boolean(
    regRes.error &&
      (regRes.error.code === "42P01" ||
        regRes.error.code === "PGRST205" ||
        /akbar_registrations/i.test(regRes.error.message ?? ""))
  );

  const regMap = new Map<string, { agencyId: string; agencyName: string; displayName: string }>();
  for (const r of regRes.data ?? []) {
    regMap.set(String(r.user_id), {
      agencyId: String(r.agency_id),
      agencyName: String(r.agency_name),
      displayName: String(r.display_name),
    });
  }

  // Ambil skor terbaik per user (tie-breaker resmi BKN: Total -> TKP -> TIU -> TWK)
  const bestByUser = new Map<string, Record<string, unknown>>();
  for (const row of attemptsRes.data ?? []) {
    const uid = String(row.user_id);
    const prev = bestByUser.get(uid);
    if (
      !prev ||
      Number(row.total_score) > Number(prev.total_score) ||
      (Number(row.total_score) === Number(prev.total_score) &&
        Number(row.score_tkp) > Number(prev.score_tkp))
    ) {
      bestByUser.set(uid, row as unknown as Record<string, unknown>);
    }
  }

  const userIds = Array.from(bestByUser.keys());
  const profileMap = new Map<string, string>();
  if (userIds.length > 0) {
    const { data: profs } = await supabase
      .from("profiles")
      .select("id, full_name, email")
      .in("id", userIds.slice(0, 200));
    for (const p of profs ?? []) {
      const fallbackName = String(p.email ?? "Pejuang").split("@")[0];
      profileMap.set(String(p.id), String(p.full_name || fallbackName));
    }
  }

  const entries: AkbarLeaderboardEntry[] = Array.from(bestByUser.entries())
    .map(([uid, row]) => {
      const reg = regMap.get(uid);
      return {
        userId: uid,
        displayName: reg?.displayName || profileMap.get(uid) || "Pejuang ASN",
        agencyId: reg?.agencyId ?? null,
        agencyName: reg?.agencyName ?? null,
        scoreTwk: Number(row.score_twk ?? 0),
        scoreTiu: Number(row.score_tiu ?? 0),
        scoreTkp: Number(row.score_tkp ?? 0),
        totalScore: Number(row.total_score ?? 0),
        passedPg: Boolean(row.passed_pg),
        submittedAt: String(row.submitted_at ?? ""),
        attemptId: String(row.id),
      };
    })
    .sort((a, b) => {
      if (a.passedPg !== b.passedPg) return a.passedPg ? -1 : 1;
      if (b.totalScore !== a.totalScore) return b.totalScore - a.totalScore;
      if (b.scoreTkp !== a.scoreTkp) return b.scoreTkp - a.scoreTkp;
      if (b.scoreTiu !== a.scoreTiu) return b.scoreTiu - a.scoreTiu;
      return b.scoreTwk - a.scoreTwk;
    });

  const myReg = regMap.get(userId);
  const myAgencyId = myReg?.agencyId ?? AGENCY_PRESETS[0].id;
  const myIdx = entries.findIndex((e) => e.userId === userId);
  const myEntry = myIdx >= 0 ? entries[myIdx] : null;
  const nationalRank = myIdx >= 0 ? myIdx + 1 : null;

  const agencyPeers = entries.filter((e) => e.agencyId === myAgencyId);
  const myAgencyIdx = agencyPeers.findIndex((e) => e.userId === userId);

  return {
    editionNumber: cycle.editionNumber,
    title: `Tryout Akbar Nasional Pekan #${cycle.editionNumber}`,
    endsAtIso: cycle.endsAtIso,
    daysLeft: cycle.daysLeft,
    packageId: pkgId,
    packageSlug: pkgSlug,
    packageTitle: pkgTitle,
    myAgencyId,
    myEntry,
    nationalRank,
    agencyRank: myAgencyIdx >= 0 ? myAgencyIdx + 1 : null,
    agencyTotalParticipants: agencyPeers.length,
    entries: entries.slice(0, 100),
    migrationRequired,
  };
}

export async function saveAkbarRegistration(params: {
  userId: string;
  displayName: string;
  agencyId: string;
}): Promise<{ ok: boolean; agencyName: string; migrationRequired: boolean }> {
  const preset = findAgencyPresetById(params.agencyId) ?? AGENCY_PRESETS[0];
  if (!hasServiceRole()) {
    return { ok: true, agencyName: preset.name, migrationRequired: true };
  }

  const supabase = createServiceRoleClient();
  const { error } = await supabase.from("akbar_registrations").upsert(
    {
      user_id: params.userId,
      display_name: (params.displayName || "Pejuang ASN").slice(0, 40),
      agency_id: preset.id,
      agency_name: preset.shortName,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "user_id" }
  );

  if (error) {
    const missing =
      error.code === "42P01" ||
      error.code === "PGRST205" ||
      /akbar_registrations/i.test(error.message ?? "");
    return { ok: false, agencyName: preset.shortName, migrationRequired: missing };
  }

  return { ok: true, agencyName: preset.shortName, migrationRequired: false };
}
