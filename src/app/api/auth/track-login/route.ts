import { NextResponse, type NextRequest } from "next/server";
import { getAuthenticatedSession } from "@/lib/auth/session";
import { recordLoginEvent, type AuthMethod } from "@/lib/analytics/tracking-store";

export async function POST(request: NextRequest) {
  const session = await getAuthenticatedSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json().catch(() => ({}))) as {
    method?: string;
  };
  const authMethod: AuthMethod =
    body.method === "google"
      ? "google"
      : body.method === "demo"
        ? "demo"
        : "email";

  await recordLoginEvent({
    userId: session.userId,
    email: session.email,
    fullName: session.fullName,
    role: session.role,
    planType: session.planType,
    authMethod,
    headers: request.headers,
  });

  return NextResponse.json({ ok: true });
}
