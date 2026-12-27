import { NextResponse } from "next/server";
import { getAuthenticatedSession } from "@/lib/auth/session";
import { getAkbarEventData, saveAkbarRegistration } from "@/lib/learning/akbar-store";

export async function POST(request: Request) {
  const session = await getAuthenticatedSession();
  if (!session) {
    return NextResponse.json({ error: "Silakan login terlebih dahulu." }, { status: 401 });
  }

  const body = (await request.json().catch(() => ({}))) as { agencyId?: string };
  if (!body.agencyId) {
    return NextResponse.json({ error: "Instansi wajib dipilih." }, { status: 400 });
  }

  const saved = await saveAkbarRegistration({
    userId: session.userId,
    displayName: session.fullName,
    agencyId: body.agencyId,
  });

  const refreshed = await getAkbarEventData(session.userId);
  return NextResponse.json({
    ok: saved.ok,
    agencyName: saved.agencyName,
    migrationRequired: saved.migrationRequired,
    event: refreshed,
  });
}
