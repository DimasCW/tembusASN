import { getDashboardContext } from "@/lib/dashboard/get-dashboard-context";
import { getUserLearningState } from "@/lib/learning/learning-store";
import { RoadmapWorkspace } from "@/components/learning/roadmap-workspace";

export const dynamic = "force-dynamic";

export default async function DashboardRoadmapPage() {
  const ctx = await getDashboardContext("/dashboard/roadmap");
  const isPaid = ctx.isPremium || ctx.userRole === "admin";
  const learningState = await getUserLearningState(ctx.userId);

  return (
    <RoadmapWorkspace
      isPremium={isPaid}
      initialCompletedDays={learningState.roadmapCompleted}
      streakDays={learningState.streakDays}
      completedTryoutsCount={ctx.completedCount}
      bestScore={ctx.bestScore}
    />
  );
}
