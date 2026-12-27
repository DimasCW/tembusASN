import { getDashboardContext } from "@/lib/dashboard/get-dashboard-context";
import { getAkbarEventData } from "@/lib/learning/akbar-store";
import { ensureUserReferralCode } from "@/lib/referral/referral-store";
import { AkbarWorkspace } from "@/components/learning/akbar-workspace";

export default async function DashboardAkbarPage() {
  const ctx = await getDashboardContext("/dashboard/akbar");
  const [initialEvent, referralCode] = await Promise.all([
    getAkbarEventData(ctx.userId),
    ensureUserReferralCode({
      userId: ctx.userId,
      fullName: ctx.userName,
      email: ctx.userEmail,
    }),
  ]);

  return (
    <AkbarWorkspace
      initialEvent={initialEvent}
      userId={ctx.userId}
      userName={ctx.userName}
      isPremium={ctx.isPremium || ctx.userRole === "admin"}
      referralCode={referralCode}
    />
  );
}
