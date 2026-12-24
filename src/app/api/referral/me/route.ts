import { NextResponse } from "next/server";
import { getAuthenticatedSession } from "@/lib/auth/session";
import { getUserReferralDashboard } from "@/lib/referral/referral-store";

export async function GET() {
  const session = await getAuthenticatedSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const data = await getUserReferralDashboard({
    userId: session.userId,
    fullName: session.fullName,
    email: session.email,
  });

  return NextResponse.json(data);
}
