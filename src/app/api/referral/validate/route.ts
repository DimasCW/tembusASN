import { NextResponse, type NextRequest } from "next/server";
import { getAuthenticatedSession } from "@/lib/auth/session";
import { siteConfig } from "@/lib/config";
import { resolveReferralCode } from "@/lib/referral/referral-store";

export async function GET(request: NextRequest) {
  const codeParam = request.nextUrl.searchParams.get("code");
  const session = await getAuthenticatedSession();

  const resolved = await resolveReferralCode(codeParam, session?.userId ?? null);
  if (!resolved.valid) {
    return NextResponse.json({ valid: false, reason: resolved.reason }, { status: 200 });
  }

  return NextResponse.json({
    valid: true,
    code: resolved.code,
    referrerName: resolved.referrerName,
    yearlyDiscount: siteConfig.referral.yearly.discount,
    lifetimeDiscount: siteConfig.referral.lifetime.discount,
  });
}
