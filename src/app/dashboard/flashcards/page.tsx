import { getDashboardContext } from "@/lib/dashboard/get-dashboard-context";
import { getUserLearningState } from "@/lib/learning/learning-store";
import { FlashcardsWorkspace } from "@/components/learning/flashcards-workspace";

export const dynamic = "force-dynamic";

export default async function DashboardFlashcardsPage() {
  const ctx = await getDashboardContext("/dashboard/flashcards");
  const isPaid = ctx.isPremium || ctx.userRole === "admin";
  const learningState = await getUserLearningState(ctx.userId);

  return (
    <FlashcardsWorkspace
      isPremium={isPaid}
      initialKnownIds={learningState.flashcardKnown}
    />
  );
}
