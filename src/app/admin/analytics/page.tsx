import { getAdminAnalyticsSummary } from "@/lib/analytics/tracking-store";
import { AnalyticsDashboard } from "@/components/admin/analytics-dashboard";

export const dynamic = "force-dynamic";

export default async function AdminAnalyticsPage() {
  const initialData = await getAdminAnalyticsSummary(14);
  return <AnalyticsDashboard initialData={initialData} />;
}
