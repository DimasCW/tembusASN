import { NextResponse, type NextRequest } from "next/server";
import {
  createServerSupabaseClient,
  isSupabaseServerConfigured,
} from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const rawNext = searchParams.get("next") ?? "/dashboard";
  const nextPath = rawNext.startsWith("/") && !rawNext.startsWith("//")
    ? rawNext
    : "/dashboard";

  if (!isSupabaseServerConfigured() || !code) {
    return NextResponse.redirect(`${origin}/login?error=oauth_failed`);
  }

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase.auth.exchangeCodeForSession(code);

  if (error || !data.user) {
    return NextResponse.redirect(`${origin}/login?error=oauth_failed`);
  }

  // Rotasi Single Active Session (login baru otomatis mengeluarkan sesi perangkat lama)
  const sessionToken = crypto.randomUUID();
  await supabase
    .from("profiles")
    .update({ active_session_id: sessionToken })
    .eq("id", data.user.id);

  const response = NextResponse.redirect(`${origin}${nextPath}`);
  response.cookies.set("tembusasn_session_id", sessionToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });

  return response;
}
