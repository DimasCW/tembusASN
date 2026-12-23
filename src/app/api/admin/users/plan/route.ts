import { readFile, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { NextResponse, type NextRequest } from "next/server";
import { DEMO_PLAN_COOKIE, getAuthenticatedSession } from "@/lib/auth/session";
import type { PlanType } from "@/lib/config";
import type { StoredLoginEvent } from "@/lib/analytics/tracking-store";
import {
  createServiceRoleClient,
  isSupabaseServerConfigured,
} from "@/lib/supabase/server";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function hasServiceRole(): boolean {
  return Boolean(
    isSupabaseServerConfigured() &&
      process.env.SUPABASE_SERVICE_ROLE_KEY &&
      !process.env.SUPABASE_SERVICE_ROLE_KEY.includes("your-supabase")
  );
}

export async function PATCH(request: NextRequest) {
  const session = await getAuthenticatedSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (session.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = (await request.json().catch(() => ({}))) as {
    userId?: string;
    email?: string;
    fullName?: string;
    planType?: string;
  };

  const planType = body.planType;
  if (planType !== "free" && planType !== "yearly" && planType !== "lifetime") {
    return NextResponse.json(
      { error: "Tipe paket tidak valid. Pilih free, yearly, atau lifetime." },
      { status: 400 }
    );
  }

  const email = (body.email ?? "").trim().toLowerCase();
  const userId = (body.userId ?? "").trim();
  if (!email && !userId) {
    return NextResponse.json(
      { error: "userId atau email peserta wajib diisi." },
      { status: 400 }
    );
  }

  const premiumUntil =
    planType === "yearly"
      ? new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString()
      : null;

  if (hasServiceRole()) {
    const supabase = createServiceRoleClient();
    const isUuid = UUID_REGEX.test(userId);

    // Cari profil yang sudah ada berdasarkan id atau email
    let existingProfileId: string | null = null;
    if (isUuid) {
      const { data } = await supabase
        .from("profiles")
        .select("id")
        .eq("id", userId)
        .maybeSingle();
      existingProfileId = data?.id ?? null;
    }

    if (!existingProfileId && email) {
      const { data } = await supabase
        .from("profiles")
        .select("id")
        .ilike("email", email)
        .maybeSingle();
      existingProfileId = data?.id ?? null;
    }

    if (existingProfileId) {
      const { error } = await supabase
        .from("profiles")
        .update({
          plan_type: planType,
          premium_until: premiumUntil,
        })
        .eq("id", existingProfileId);

      if (error) {
        return NextResponse.json(
          { error: `Gagal memperbarui paket: ${error.message}` },
          { status: 500 }
        );
      }
    } else if (isUuid && email) {
      const { error } = await supabase.from("profiles").insert({
        id: userId,
        email,
        full_name: (body.fullName ?? "").trim() || email.split("@")[0] || "Peserta",
        role: "user",
        plan_type: planType,
        premium_until: premiumUntil,
      });

      if (error) {
        return NextResponse.json(
          { error: `Gagal membuat profil & paket: ${error.message}` },
          { status: 500 }
        );
      }
    } else {
      return NextResponse.json(
        { error: "Akun peserta tidak ditemukan di database." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      ok: true,
      email,
      planType: planType as PlanType,
      premiumUntil,
    });
  }

  // Mode lokal tanpa Supabase: perbarui data di .local-data/login-events.json
  const localDir = path.join(process.cwd(), ".local-data");
  const loginsFile = path.join(localDir, "login-events.json");
  try {
    const raw = await readFile(loginsFile, "utf8");
    const parsed = JSON.parse(raw) as StoredLoginEvent[];
    if (Array.isArray(parsed)) {
      const updated = parsed.map((ev) =>
        ev.email.toLowerCase() === email || ev.userId === userId
          ? { ...ev, planType: planType as PlanType }
          : ev
      );
      await mkdir(localDir, { recursive: true });
      await writeFile(loginsFile, JSON.stringify(updated, null, 2), "utf8");
    }
  } catch {
    // Abaikan jika file lokal belum ada
  }

  const response = NextResponse.json({
    ok: true,
    email,
    planType: planType as PlanType,
    premiumUntil,
  });

  if (session.isDemo && session.email.toLowerCase() === email) {
    response.cookies.set(DEMO_PLAN_COOKIE, planType, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
  }

  return response;
}
