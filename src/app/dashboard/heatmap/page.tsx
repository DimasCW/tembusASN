import { getDashboardContext } from "@/lib/dashboard/get-dashboard-context";
import { getUserTopicHeatmap } from "@/lib/learning/heatmap-store";
import { HeatmapWorkspace } from "@/components/learning/heatmap-workspace";

export const dynamic = "force-dynamic";

export default async function DashboardHeatmapPage() {
  const ctx = await getDashboardContext("/dashboard/heatmap");
  const isPaid = ctx.isPremium || ctx.userRole === "admin";
  const rawSummary = await getUserTopicHeatmap(ctx.userId);

  // Keamanan server-side: untuk Akun Reguler, kirim data akurasi hanya untuk 3 topik preview (1 TWK, 1 TIU, 1 TKP)
  const seenSub = new Set<string>();
  const summary = isPaid
    ? rawSummary
    : {
        ...rawSummary,
        tiles: rawSummary.tiles.map((tile) => {
          if (!seenSub.has(tile.subtest)) {
            seenSub.add(tile.subtest);
            return tile;
          }
          return {
            ...tile,
            attemptedCount: 0,
            earnedPoints: 0,
            maxPoints: 0,
            accuracyPct: null,
            status: "belum" as const,
          };
        }),
      };

  return <HeatmapWorkspace summary={summary} isPremium={isPaid} />;
}
