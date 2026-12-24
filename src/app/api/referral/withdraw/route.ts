import { NextResponse, type NextRequest } from "next/server";
import { getAuthenticatedSession } from "@/lib/auth/session";
import { requestCashWithdrawal } from "@/lib/referral/referral-store";

export async function POST(request: NextRequest) {
  const session = await getAuthenticatedSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json().catch(() => ({}))) as {
    amount?: number;
    channel?: string;
    accountNumber?: string;
    accountName?: string;
  };

  const result = await requestCashWithdrawal({
    userId: session.userId,
    userName: session.fullName,
    userEmail: session.email,
    amount: Number(body.amount ?? 0),
    channel: String(body.channel ?? ""),
    accountNumber: String(body.accountNumber ?? ""),
    accountName: String(body.accountName ?? ""),
  });

  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }

  return NextResponse.json({ ok: true, withdrawal: result.withdrawal });
}
