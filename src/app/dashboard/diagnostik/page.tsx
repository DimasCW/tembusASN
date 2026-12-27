import { getDashboardContext } from "@/lib/dashboard/get-dashboard-context";
import { getPublicDiagnosticQuestions } from "@/lib/learning/diagnostic-bank";
import { DiagnosticWorkspace } from "@/components/learning/diagnostic-workspace";

export default async function DashboardDiagnostikPage() {
  const ctx = await getDashboardContext("/dashboard/diagnostik");
  const questions = getPublicDiagnosticQuestions();

  return (
    <DiagnosticWorkspace
      questions={questions}
      isPremium={ctx.isPremium || ctx.userRole === "admin"}
      userName={ctx.userName}
    />
  );
}
