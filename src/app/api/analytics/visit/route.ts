import { NextResponse, type NextRequest } from "next/server";
import { getAuthenticatedSession } from "@/lib/auth/session";
import { recordPageVisit } from "@/lib/analytics/tracking-store";

const VISITOR_COOKIE = "tembusasn_vid";

export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => ({}))) as {
    pathname?: string;
    referrer?: string | null;
    sessionId?: string | null;
    utmSource?: string | null;
    utmMedium?: string | null;
    utmCampaign?: string | null;
  };

  const pathname = typeof body.pathname === "string" ? body.pathname : "/";
  if (!pathname.startsWith("/") || pathname.startsWith("/admin") || pathname.startsWith("/api")) {
    return NextResponse.json({ ok: true, skipped: true });
  }

  const existingVisitorId = request.cookies.get(VISITOR_COOKIE)?.value;
  const visitorId = existingVisitorId || crypto.randomUUID();
  const session = await getAuthenticatedSession().catch(() => null);

  await recordPageVisit({
    visitorId,
    sessionId: typeof body.sessionId === "string" ? body.sessionId.slice(0, 64) : null,
    userId: session?.userId ?? null,
    pathname,
    referrer: typeof body.referrer === "string" ? body.referrer : null,
    utmSource: typeof body.utmSource === "string" ? body.utmSource : null,
    utmMedium: typeof body.utmMedium === "string" ? body.utmMedium : null,
    utmCampaign: typeof body.utmCampaign === "string" ? body.utmCampaign : null,
    headers: request.headers,
  });

  const response = NextResponse.json({ ok: true });
  if (!existingVisitorId) {
    response.cookies.set(VISITOR_COOKIE, visitorId, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
    });
  }
  return response;
}
