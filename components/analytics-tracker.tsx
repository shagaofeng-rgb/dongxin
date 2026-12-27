"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { getAnalyticsIdentity, trackEvent } from "@/lib/analytics";

const campaignFields = ["utm_source", "utm_medium", "utm_campaign"] as const;

export function AnalyticsTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (pathname === "/login" || pathname.startsWith("/admin") || pathname.startsWith("/auth/")) return;

    const url = new URL(window.location.href);
    const campaign = Object.fromEntries(campaignFields.flatMap(key => {
      const value = url.searchParams.get(key)?.trim().slice(0, 80);
      return value ? [[key, value]] : [];
    }));

    let identity: ReturnType<typeof getAnalyticsIdentity> = null;
    let viewId: string | null = null;
    let visibleSince: number | null = null;

    function show() {
      const nextIdentity = getAnalyticsIdentity();
      if (!nextIdentity) return;
      if (!viewId || identity?.sessionId !== nextIdentity.sessionId) {
        identity = nextIdentity;
        viewId = crypto.randomUUID();
        trackEvent("page_view", { ...campaign, viewId }, { path: pathname, title: document.title, identity });
      }
      if (visibleSince === null) visibleSince = performance.now();
    }

    function hide() {
      if (!viewId || !identity || visibleSince === null) return;
      const durationMs = Math.round(Math.max(0, performance.now() - visibleSince));
      visibleSince = null;
      if (durationMs > 0) trackEvent("page_exit", { viewId, durationMs }, { path: pathname, title: document.title, identity });
    }

    function onVisibilityChange() {
      if (document.visibilityState === "visible") show();
      else hide();
    }

    function onPageShow(event: PageTransitionEvent) {
      if (event.persisted) {
        viewId = null;
        onVisibilityChange();
      }
    }

    onVisibilityChange();
    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("pagehide", hide);
    window.addEventListener("pageshow", onPageShow);

    return () => {
      hide();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("pagehide", hide);
      window.removeEventListener("pageshow", onPageShow);
    };
  }, [pathname]);

  return null;
}
