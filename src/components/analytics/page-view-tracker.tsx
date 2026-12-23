"use client";

import { useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";

const SESSION_KEY = "tembusasn_tab_sid";

function getTabSessionId(): string {
  try {
    let sid = window.sessionStorage.getItem(SESSION_KEY);
    if (!sid) {
      sid =
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
      window.sessionStorage.setItem(SESSION_KEY, sid);
    }
    return sid;
  } catch {
    return "session-fallback";
  }
}

export function PageViewTracker() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const lastTrackedRef = useRef<{ key: string; at: number } | null>(null);

  useEffect(() => {
    if (!pathname || pathname.startsWith("/admin") || pathname.startsWith("/api")) {
      return;
    }

    const utmSource = searchParams.get("utm_source");
    const utmMedium = searchParams.get("utm_medium");
    const utmCampaign = searchParams.get("utm_campaign");
    const trackKey = `${pathname}?${utmSource ?? ""}`;
    const now = Date.now();

    // Hindari double-count akibat React StrictMode atau re-render cepat
    if (
      lastTrackedRef.current &&
      lastTrackedRef.current.key === trackKey &&
      now - lastTrackedRef.current.at < 2000
    ) {
      return;
    }
    lastTrackedRef.current = { key: trackKey, at: now };

    let externalReferrer: string | null = null;
    try {
      if (document.referrer) {
        const refUrl = new URL(document.referrer);
        if (refUrl.origin !== window.location.origin) {
          externalReferrer = document.referrer;
        }
      }
    } catch {
      externalReferrer = null;
    }

    const payload = JSON.stringify({
      pathname,
      referrer: externalReferrer,
      sessionId: getTabSessionId(),
      utmSource,
      utmMedium,
      utmCampaign,
    });

    fetch("/api/analytics/visit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: payload,
      keepalive: true,
    }).catch(() => {
      // Abaikan error jaringan agar tidak mengganggu UX
    });
  }, [pathname, searchParams]);

  return null;
}
