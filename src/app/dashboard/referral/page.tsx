import { getDashboardContext } from "@/lib/dashboard/get-dashboard-context";
import { getUserReferralDashboard } from "@/lib/referral/referral-store";
import { ReferralWorkspace } from "@/components/referral/referral-workspace";

export const dynamic = "force-dynamic";

export default async function DashboardReferralPage() {
  const ctx = await getDashboardContext("/dashboard/referral");
  const referralData = await getUserReferralDashboard({
    userId: ctx.userId,
    fullName: ctx.userName,
    email: ctx.userEmail,
  });

  return <ReferralWorkspace initialData={referralData} currentPlan={ctx.planType} />;
}
