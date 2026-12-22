import { NextResponse, type NextRequest } from "next/server";
import { DEMO_PLAN_COOKIE, getAuthenticatedSession } from "@/lib/auth/session";
import { isSupabaseServerConfigured } from "@/lib/supabase/server";

/**
 * Helper khusus development lokal (non-produksi & tanpa Supabase)
 * agar pengembang bisa menguji langsung perbedaan Akun Reguler (pembahasan 100% terkunci)
 * vs Akun Akses Penuh (pembahasan 100% terbuka) dalam 1 klik.
 */
export async function POST(request: NextRequest) {
  if (process.env.NODE_ENV === "production" || isSupabaseServerConfigured()) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const session = await getAuthenticatedSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json().catch(() => ({}))) as { plan?: string };
  const plan =
    body.plan === "yearly" || body.plan === "lifetime" ? body.plan : "free";

  const response = NextResponse.json({ ok: true, plan });
  if (plan === "free") {
    response.cookies.delete(DEMO_PLAN_COOKIE);
  } else {
    response.cookies.set(DEMO_PLAN_COOKIE, plan, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
  }

  return response;
}
