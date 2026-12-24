import { NextResponse, type NextRequest } from "next/server";
import { getAuthenticatedSession } from "@/lib/auth/session";
import { getPackageBySlug, startOrResumeAttempt } from "@/lib/exam/attempt-store";

export async function POST(request: NextRequest) {
  const session = await getAuthenticatedSession();
  if (!session) {
    return NextResponse.json(
      { error: "Silakan login terlebih dahulu untuk mengerjakan simulasi." },
      { status: 401 }
    );
  }

  const body = (await request.json().catch(() => ({}))) as { slug?: string };
  if (!body.slug) {
    return NextResponse.json({ error: "Slug paket tidak valid." }, { status: 400 });
  }

  const pkg = await getPackageBySlug(body.slug);
  if (!pkg) {
    return NextResponse.json({ error: "Paket tryout tidak ditemukan." }, { status: 404 });
  }

  if (!pkg.is_free && !session.isPremium && session.role !== "admin") {
    return NextResponse.json(
      { error: "Paket ini memerlukan Akses Penuh.", upgradeUrl: "/pricing" },
      { status: 403 }
    );
  }

  const attempt = await startOrResumeAttempt({
    userId: session.userId,
    userName: session.fullName,
    pkg,
  });

  return NextResponse.json({
    attemptId: attempt.id,
    redirectUrl: `/exam/${attempt.id}`,
  });
}
