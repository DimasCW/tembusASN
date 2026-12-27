import { getDashboardContext } from "@/lib/dashboard/get-dashboard-context";
import { buildUserPsychometricReport } from "@/lib/learning/psychometric-engine";
import { ensureUserReferralCode } from "@/lib/referral/referral-store";
import { PredictorWrappedWorkspace } from "@/components/learning/predictor-wrapped-workspace";

export default async function DashboardPrediktorPage() {
  const ctx = await getDashboardContext("/dashboard/prediktor");
  const [report, referralCode] = await Promise.all([
    buildUserPsychometricReport(ctx.userId),
    ensureUserReferralCode({
      userId: ctx.userId,
      fullName: ctx.userName,
      email: ctx.userEmail,
    }),
  ]);

  return (
    <PredictorWrappedWorkspace
      report={report}
      userName={ctx.userName}
      isLoggedIn={true}
      isPremium={ctx.isPremium || ctx.userRole === "admin"}
      referralCode={referralCode}
    />
  );
}
