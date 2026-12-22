import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const PROTECTED_PREFIXES = [
  "/dashboard",
  "/tryout",
  "/exam",
  "/result",
  "/checkout",
  "/admin",
];

function isProtectedRoute(pathname: string): boolean {
  return PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  const supabaseConfigured = Boolean(
    supabaseUrl &&
      supabaseKey &&
      !supabaseUrl.includes("your-project-id") &&
      !supabaseKey.includes("your-supabase-anon-key")
  );

  // Mode lokal sebelum Supabase terhubung: tetap wajib login via demo session cookie
  if (!supabaseConfigured) {
    const hasDemoSession = Boolean(request.cookies.get("tembusasn_demo_user")?.value);

    if (!hasDemoSession && isProtectedRoute(pathname)) {
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = "/login";
      loginUrl.searchParams.set("next", pathname);
      return NextResponse.redirect(loginUrl);
    }

    if (hasDemoSession && pathname === "/login") {
      const dashUrl = request.nextUrl.clone();
      dashUrl.pathname = "/dashboard";
      dashUrl.search = "";
      return NextResponse.redirect(dashUrl);
    }

    return NextResponse.next({ request });
  }

  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(supabaseUrl!, supabaseKey!, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value)
        );
        supabaseResponse = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options)
        );
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const protectedPath = isProtectedRoute(pathname);

  if (!user && protectedPath) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (user && pathname === "/login") {
    const dashUrl = request.nextUrl.clone();
    dashUrl.pathname = "/dashboard";
    dashUrl.search = "";
    return NextResponse.redirect(dashUrl);
  }

  // Enforcing Single Active Session (anti-patungan akun) pada rute terproteksi
  // Lewati pengecekan DB tambahan saat Next.js hanya melakukan background link prefetch
  const isPrefetch =
    request.headers.get("next-router-prefetch") === "1" ||
    request.headers.get("purpose") === "prefetch";

  if (user && protectedPath && !isPrefetch) {
    const localSessionId = request.cookies.get("tembusasn_session_id")?.value;
    if (localSessionId) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("active_session_id")
        .eq("id", user.id)
        .single();

      if (
        profile?.active_session_id &&
        profile.active_session_id !== localSessionId
      ) {
        await supabase.auth.signOut();
        const kickedUrl = request.nextUrl.clone();
        kickedUrl.pathname = "/login";
        kickedUrl.searchParams.set("reason", "session_replaced");
        const response = NextResponse.redirect(kickedUrl);
        response.cookies.delete("tembusasn_session_id");
        return response;
      }
    }
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
