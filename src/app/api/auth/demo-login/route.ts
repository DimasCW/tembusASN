import { NextResponse, type NextRequest } from "next/server";
import { isSupabaseServerConfigured } from "@/lib/supabase/server";
import { recordLoginEvent, type AuthMethod } from "@/lib/analytics/tracking-store";

/**
 * Endpoint login simulasi khusus development lokal saat Supabase belum dikonfigurasi.
 * Tetap memaksa alur login sebelum user bisa mengakses /dashboard atau paket gratis.
 */
export async function POST(request: NextRequest) {
  if (process.env.NODE_ENV === "production" || isSupabaseServerConfigured()) {
    return NextResponse.json(
      { error: "Endpoint demo hanya tersedia pada mode lokal tanpa Supabase." },
      { status: 403 }
    );
  }

  const body = (await request.json().catch(() => ({}))) as {
    email?: string;
    fullName?: string;
    method?: string;
  };

  const email = (body.email ?? "peserta@tembusasn.id").trim().toLowerCase();
  const fullName =
    (body.fullName ?? "").trim() ||
    email
      .split("@")[0]
      .replace(/[._-]+/g, " ")
      .replace(/\b\w/g, (c) => c.toUpperCase());

  const authMethod: AuthMethod =
    body.method === "google"
      ? "google"
      : body.method === "email"
        ? "email"
        : "demo";

  await recordLoginEvent({
    userId: `demo-${email.replace(/[^a-z0-9]/gi, "_")}`,
    email,
    fullName,
    role: "admin",
    planType: "free",
    authMethod,
    headers: request.headers,
  });

  const payload = JSON.stringify({ email, fullName });

  const response = NextResponse.json({ ok: true, email, fullName });
  response.cookies.set("tembusasn_demo_user", encodeURIComponent(payload), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });

  return response;
}
