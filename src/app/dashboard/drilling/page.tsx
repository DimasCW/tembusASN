import { getDashboardContext } from "@/lib/dashboard/get-dashboard-context";
import { DrillingWorkspace } from "@/components/drilling/drilling-workspace";

export default async function DashboardDrillingPage() {
  const ctx = await getDashboardContext("/dashboard/drilling");
  const totalBankQuestions = ctx.packages.reduce(
    (sum, p) => sum + (p.total_questions || 110),
    0
  );

  return (
    <DrillingWorkspace
      isPremium={ctx.isPremium || ctx.userRole === "admin"}
      totalBankQuestions={totalBankQuestions || 3300}
    />
  );
}
