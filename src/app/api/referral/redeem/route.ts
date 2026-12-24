import { NextResponse, type NextRequest } from "next/server";
import { getAuthenticatedSession } from "@/lib/auth/session";
import type { PaidPlanId } from "@/lib/payment";
import { redeemBalanceForPlan } from "@/lib/referral/referral-store";

export async function POST(request: NextRequest) {
  const session = await getAuthenticatedSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json().catch(() => ({}))) as { targetPlan?: string };
  if (body.targetPlan !== "yearly" && body.targetPlan !== "lifetime") {
    return NextResponse.json({ error: "Pilihan paket tidak valid." }, { status: 400 });
  }

  const result = await redeemBalanceForPlan({
    userId: session.userId,
    userName: session.fullName,
    userEmail: session.email,
    currentPlan: session.planType,
    targetPlan: body.targetPlan as PaidPlanId,
  });

  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }

  return NextResponse.json({ ok: true, planType: result.planType });
}
