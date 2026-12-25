import { getDashboardContext } from "@/lib/dashboard/get-dashboard-context";
import { getUserTopicHeatmap } from "@/lib/learning/heatmap-store";
import { HeatmapWorkspace } from "@/components/learning/heatmap-workspace";

export const dynamic = "force-dynamic";

export default async function DashboardHeatmapPage() {
  const ctx = await getDashboardContext("/dashboard/heatmap");
  const summary = await getUserTopicHeatmap(ctx.userId);
  return <HeatmapWorkspace summary={summary} />;
}
