import { getDashboardContext } from "@/lib/dashboard/get-dashboard-context";
import { DrillingWorkspace } from "@/components/drilling/drilling-workspace";
import type { DrillSubtestFilter } from "@/lib/drilling/catalog";

interface DrillingPageProps {
  searchParams: Promise<{ subtest?: string; topic?: string; count?: string }>;
}

export default async function DashboardDrillingPage({ searchParams }: DrillingPageProps) {
  const params = await searchParams;
  const ctx = await getDashboardContext("/dashboard/drilling");
  const totalBankQuestions = ctx.packages.reduce(
    (sum, p) => sum + (p.total_questions || 110),
    0
  );

  const rawSub = (params.subtest ?? "").toUpperCase();
  const initialSubtest: DrillSubtestFilter =
    rawSub === "ALL" || rawSub === "TWK" || rawSub === "TIU" || rawSub === "TKP"
      ? (rawSub as DrillSubtestFilter)
      : "TIU";
  const initialTopic = params.topic?.trim() || "ALL";
  const parsedCount = Number(params.count);
  const initialCount =
    parsedCount === 5 || parsedCount === 10 || parsedCount === 15 || parsedCount === 20 || parsedCount === 25
      ? parsedCount
      : 10;

  return (
    <DrillingWorkspace
      isPremium={ctx.isPremium || ctx.userRole === "admin"}
      totalBankQuestions={totalBankQuestions || 6930}
      initialSubtest={initialSubtest}
      initialTopic={initialTopic}
      initialCount={initialCount}
    />
  );
}
