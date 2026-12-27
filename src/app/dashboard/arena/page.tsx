import { getDashboardContext } from "@/lib/dashboard/get-dashboard-context";
import { getArenaLobbyData } from "@/lib/arena/arena-store";
import { ensureUserReferralCode } from "@/lib/referral/referral-store";
import { ArenaWorkspace } from "@/components/arena/arena-workspace";

interface DashboardArenaPageProps {
  searchParams: Promise<{ join?: string; match?: string }>;
}

export default async function DashboardArenaPage({ searchParams }: DashboardArenaPageProps) {
  const params = await searchParams;
  const ctx = await getDashboardContext("/dashboard/arena");

  const [initialLobby, referralCode] = await Promise.all([
    getArenaLobbyData(ctx.userId, ctx.userName),
    ensureUserReferralCode({
      userId: ctx.userId,
      fullName: ctx.userName,
      email: ctx.userEmail,
    }),
  ]);

  return (
    <ArenaWorkspace
      initialLobby={initialLobby}
      isPremium={ctx.isPremium || ctx.userRole === "admin"}
      userId={ctx.userId}
      userName={ctx.userName}
      referralCode={referralCode}
      initialJoinCode={params.join ?? null}
      initialMatchId={params.match ?? null}
    />
  );
}
