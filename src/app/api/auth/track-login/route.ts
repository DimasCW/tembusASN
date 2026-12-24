import { NextResponse, type NextRequest } from "next/server";
import { ACTIVE_SESSION_COOKIE, getAuthenticatedSession } from "@/lib/auth/session";
import { recordLoginEvent, type AuthMethod } from "@/lib/analytics/tracking-store";
import { createServiceRoleClient, isSupabaseServerConfigured } from "@/lib/supabase/server";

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

  const response = NextResponse.json({ ok: true });

  // Rotasi Single Active Session juga untuk login/daftar via email
  if (!session.isDemo && isSupabaseServerConfigured() && process.env.SUPABASE_SERVICE_ROLE_KEY) {
    try {
      const sessionToken = crypto.randomUUID();
      const supabase = createServiceRoleClient();
      await supabase
        .from("profiles")
        .update({ active_session_id: sessionToken })
        .eq("id", session.userId);

      response.cookies.set(ACTIVE_SESSION_COOKIE, sessionToken, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 60 * 60 * 24 * 30,
      });
    } catch {
      // Jangan gagalkan login jika rotasi sesi sementara gagal
    }
  }

  return response;
}
