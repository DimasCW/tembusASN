import { NextResponse, type NextRequest } from "next/server";
import type { PlanType } from "@/lib/config";
import { recordLoginEvent } from "@/lib/analytics/tracking-store";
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

  // Catat event login untuk dashboard analytics admin
  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, email, role, plan_type")
    .eq("id", data.user.id)
    .maybeSingle();

  const provider = data.user.app_metadata?.provider;
  await recordLoginEvent({
    userId: data.user.id,
    email: profile?.email ?? data.user.email ?? "peserta@tembusasn.id",
    fullName:
      profile?.full_name ??
      (data.user.user_metadata?.full_name as string | undefined) ??
      data.user.email?.split("@")[0],
    role: profile?.role === "admin" ? "admin" : "user",
    planType: (profile?.plan_type as PlanType) ?? "free",
    authMethod: provider === "google" ? "google" : "email",
    headers: request.headers,
  });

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
