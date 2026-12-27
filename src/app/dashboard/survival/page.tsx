import { getDashboardContext } from "@/lib/dashboard/get-dashboard-context";
import { getSurvivalHallOfFame } from "@/lib/learning/survival-store";
import { ensureUserReferralCode } from "@/lib/referral/referral-store";
import { SurvivalWorkspace } from "@/components/learning/survival-workspace";

export default async function DashboardSurvivalPage() {
  const ctx = await getDashboardContext("/dashboard/survival");
  const [initialHof, referralCode] = await Promise.all([
    getSurvivalHallOfFame(ctx.userId),
    ensureUserReferralCode({
      userId: ctx.userId,
      fullName: ctx.userName,
      email: ctx.userEmail,
    }),
  ]);

  return (
    <SurvivalWorkspace
      initialHof={initialHof}
      isPremium={ctx.isPremium || ctx.userRole === "admin"}
      userId={ctx.userId}
      referralCode={referralCode}
    />
  );
}
