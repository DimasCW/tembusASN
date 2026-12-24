"use client";

import { useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { siteConfig } from "@/lib/config";

export function ReferralTracker() {
  const searchParams = useSearchParams();

  useEffect(() => {
    const raw = searchParams.get("ref");
    if (!raw) return;
    const cleaned = raw.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (cleaned.length < 4 || cleaned.length > 20) return;

    const maxAgeSec = siteConfig.referral.cookieMaxAgeDays * 24 * 60 * 60;
    document.cookie = `${siteConfig.referral.cookieName}=${encodeURIComponent(cleaned)}; path=/; max-age=${maxAgeSec}; SameSite=Lax`;
    try {
      window.localStorage.setItem(siteConfig.referral.cookieName, cleaned);
    } catch {
      // ignore
    }
  }, [searchParams]);

  return null;
}
