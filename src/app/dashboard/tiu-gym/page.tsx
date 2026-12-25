import { getDashboardContext } from "@/lib/dashboard/get-dashboard-context";
import { TiuGymWorkspace } from "@/components/learning/tiu-gym-workspace";

export const dynamic = "force-dynamic";

export default async function DashboardTiuGymPage() {
  await getDashboardContext("/dashboard/tiu-gym");
  return <TiuGymWorkspace />;
}
