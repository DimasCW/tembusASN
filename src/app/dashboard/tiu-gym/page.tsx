import { getDashboardContext } from "@/lib/dashboard/get-dashboard-context";
import { TiuGymWorkspace } from "@/components/learning/tiu-gym-workspace";

export const dynamic = "force-dynamic";

export default async function DashboardTiuGymPage() {
  const ctx = await getDashboardContext("/dashboard/tiu-gym");
  const isPaid = ctx.isPremium || ctx.userRole === "admin";
  return <TiuGymWorkspace isPremium={isPaid} />;
}
