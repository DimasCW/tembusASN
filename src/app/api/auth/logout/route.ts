import { NextResponse, type NextRequest } from "next/server";
import {
  createServerSupabaseClient,
  isSupabaseServerConfigured,
} from "@/lib/supabase/server";
import {
  ACTIVE_SESSION_COOKIE,
  DEMO_PLAN_COOKIE,
  DEMO_USER_COOKIE,
} from "@/lib/auth/session";

export async function POST(request: NextRequest) {
  if (isSupabaseServerConfigured()) {
    const supabase = await createServerSupabaseClient();
    await supabase.auth.signOut();
  }

  const origin = new URL(request.url).origin;
  const response = NextResponse.redirect(`${origin}/`, { status: 303 });
  response.cookies.delete(ACTIVE_SESSION_COOKIE);
  response.cookies.delete(DEMO_USER_COOKIE);
  response.cookies.delete(DEMO_PLAN_COOKIE);
  return response;
}
