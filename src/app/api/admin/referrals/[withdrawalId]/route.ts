import { NextResponse, type NextRequest } from "next/server";
import { getAuthenticatedSession } from "@/lib/auth/session";
import { processAdminWithdrawal } from "@/lib/referral/referral-store";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ withdrawalId: string }> }
) {
  const session = await getAuthenticatedSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Akses khusus Admin." }, { status: 403 });
  }

  const { withdrawalId } = await context.params;
  const body = (await request.json().catch(() => ({}))) as {
    action?: string;
    adminNote?: string;
  };

  if (body.action !== "paid" && body.action !== "rejected") {
    return NextResponse.json({ error: "Aksi tidak valid." }, { status: 400 });
  }

  const ok = await processAdminWithdrawal({
    withdrawalId,
    action: body.action,
    adminNote: body.adminNote,
  });

  if (!ok) {
    return NextResponse.json(
      { error: "Pengajuan tidak ditemukan atau sudah diproses." },
      { status: 400 }
    );
  }

  return NextResponse.json({ ok: true, withdrawalId, status: body.action });
}
