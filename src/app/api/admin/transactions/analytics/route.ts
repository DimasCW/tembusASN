import { NextResponse } from "next/server";
import { getAuthenticatedSession } from "@/lib/auth/session";
import { getAdminTransactionAnalytics } from "@/lib/admin/transaction-analytics";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getAuthenticatedSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Akses khusus Admin." }, { status: 403 });
  }

  const payload = await getAdminTransactionAnalytics();
  return NextResponse.json(payload, {
    headers: { "Cache-Control": "no-store" },
  });
}
