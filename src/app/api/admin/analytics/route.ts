import { NextResponse, type NextRequest } from "next/server";
import { getAuthenticatedSession } from "@/lib/auth/session";
import { getAdminAnalyticsSummary } from "@/lib/analytics/tracking-store";

export async function GET(request: NextRequest) {
  const session = await getAuthenticatedSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (session.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const rawDays = Number(request.nextUrl.searchParams.get("days") ?? "14");
  const rangeDays = rawDays === 7 || rawDays === 30 ? rawDays : 14;
  const summary = await getAdminAnalyticsSummary(rangeDays);

  return NextResponse.json(summary);
}
