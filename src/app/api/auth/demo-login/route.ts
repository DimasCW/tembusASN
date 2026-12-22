import { NextResponse, type NextRequest } from "next/server";
import { isSupabaseServerConfigured } from "@/lib/supabase/server";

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
  };

  const email = (body.email ?? "peserta@tembusasn.id").trim().toLowerCase();
  const fullName =
    (body.fullName ?? "").trim() ||
    email
      .split("@")[0]
      .replace(/[._-]+/g, " ")
      .replace(/\b\w/g, (c) => c.toUpperCase());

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
