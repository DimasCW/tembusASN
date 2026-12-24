import { getDashboardContext } from "@/lib/dashboard/get-dashboard-context";
import { getUserLearningState, getUserMistakeBank } from "@/lib/learning/learning-store";
import { MistakesWorkspace } from "@/components/learning/mistakes-workspace";

export const dynamic = "force-dynamic";

export default async function DashboardMistakesPage() {
  const ctx = await getDashboardContext("/dashboard/mistakes");
  const isPaid = ctx.isPremium || ctx.userRole === "admin";

  const [bank, learningState] = await Promise.all([
    getUserMistakeBank({
      userId: ctx.userId,
      includeFullQuestions: isPaid,
    }),
    getUserLearningState(ctx.userId),
  ]);

  return (
    <MistakesWorkspace
      isPremium={isPaid}
      bank={bank}
      initialMastery={learningState.mistakeMastery}
    />
  );
}
