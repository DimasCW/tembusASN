import { getDashboardContext } from "@/lib/dashboard/get-dashboard-context";
import {
  getLeaderboardSnapshot,
  type LeaderboardMode,
  type LeaderboardScope,
} from "@/lib/exam/attempt-store";
import { LeaderboardWorkspace } from "@/components/dashboard/leaderboard-workspace";

export const dynamic = "force-dynamic";

interface LeaderboardPageProps {
  searchParams: Promise<{
    scope?: string;
    pkg?: string;
    year?: string;
    mode?: string;
  }>;
}

export default async function DashboardLeaderboardPage({
  searchParams,
}: LeaderboardPageProps) {
  const params = await searchParams;
  const ctx = await getDashboardContext("/dashboard/leaderboard");

  const scope: LeaderboardScope = params.scope === "global" ? "global" : "package";
  const mode: LeaderboardMode = params.mode === "first" ? "first" : "best";
  const parsedYear = params.year ? Number.parseInt(params.year, 10) : NaN;
  const year: number | "all" = Number.isFinite(parsedYear) ? parsedYear : "all";

  const snapshot = await getLeaderboardSnapshot({
    scope,
    packageSlug: params.pkg ?? null,
    year,
    mode,
    availablePackages: ctx.packages.map((p) => ({
      slug: p.slug,
      title: p.title,
      edition_year: p.edition_year,
      pg_twk: p.pg_twk,
      pg_tiu: p.pg_tiu,
      pg_tkp: p.pg_tkp,
    })),
  });

  return (
    <LeaderboardWorkspace
      key={`${snapshot.scope}-${snapshot.selectedSlug ?? "all"}-${snapshot.selectedYear}-${snapshot.mode}`}
      snapshot={snapshot}
      packages={ctx.packages}
      currentUserId={ctx.userId}
    />
  );
}
