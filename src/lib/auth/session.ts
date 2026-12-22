import { cache } from "react";
import { cookies } from "next/headers";
import { isPremiumActive, siteConfig, type PlanType } from "@/lib/config";
import {
  createServerSupabaseClient,
  isSupabaseServerConfigured,
} from "@/lib/supabase/server";

export const DEMO_USER_COOKIE = "tembusasn_demo_user";
export const DEMO_PLAN_COOKIE = "tembusasn_demo_plan";
export const ACTIVE_SESSION_COOKIE = "tembusasn_session_id";

export interface AuthenticatedSession {
  userId: string;
  email: string;
  fullName: string;
  role: "user" | "admin";
  planType: PlanType;
  premiumUntil: string | null;
  isPremium: boolean;
  isDemo: boolean;
}

/**
 * Dibungkus React.cache() agar pemanggilan berulang dari layout.tsx & page.tsx
 * dalam 1 request hanya menjalankan query auth + profile SATU KALI saja.
 */
export const getAuthenticatedSession = cache(
  async (): Promise<AuthenticatedSession | null> => {
    if (isSupabaseServerConfigured()) {
      const supabase = await createServerSupabaseClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) return null;

      const { data: profile } = await supabase
        .from("profiles")
        .select("full_name, email, role, plan_type, premium_until")
        .eq("id", user.id)
        .single();

      const email = profile?.email ?? user.email ?? "peserta@tembusasn.id";
      const fullName =
        profile?.full_name ?? email.split("@")[0] ?? `Peserta ${siteConfig.name}`;
      const planType = (profile?.plan_type as PlanType) ?? "free";
      const premiumUntil = profile?.premium_until ?? null;

      return {
        userId: user.id,
        email,
        fullName,
        role: profile?.role === "admin" ? "admin" : "user",
        planType,
        premiumUntil,
        isPremium: isPremiumActive(planType, premiumUntil),
        isDemo: false,
      };
    }

    const cookieStore = await cookies();
    const rawDemo = cookieStore.get(DEMO_USER_COOKIE)?.value;
    if (!rawDemo) return null;

    let email = "peserta@tembusasn.id";
    let fullName = `Peserta ${siteConfig.name}`;

    try {
      const parsed = JSON.parse(decodeURIComponent(rawDemo)) as {
        email?: string;
        fullName?: string;
      };
      email = parsed.email || email;
      fullName = parsed.fullName || email.split("@")[0] || fullName;
    } catch {
      // fallback default
    }

    const rawPlan = cookieStore.get(DEMO_PLAN_COOKIE)?.value;
    const planType: PlanType =
      rawPlan === "yearly" || rawPlan === "lifetime" ? rawPlan : "free";
    const premiumUntil =
      planType === "yearly"
        ? new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString()
        : null;

    return {
      userId: `demo-${email.replace(/[^a-z0-9]/gi, "_")}`,
      email,
      fullName,
      role: "admin",
      planType,
      premiumUntil,
      isPremium: isPremiumActive(planType, premiumUntil),
      isDemo: true,
    };
  }
);
