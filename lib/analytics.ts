"use client";

export type AnalyticsEventType = "page_view" | "page_exit" | "whatsapp_click" | "form_started" | "form_submit" | "cta_click";

const visitorKey = "dxrv_visitor_id";
const sessionKey = "dxrv_session_id";
const activityKey = "dxrv_session_activity";
const sessionTimeoutMs = 30 * 60 * 1000;

export function getAnalyticsIdentity() {
  if (typeof window === "undefined") return null;
  try {
    const now = Date.now();
    const visitorId = localStorage.getItem(visitorKey) || crypto.randomUUID();
    localStorage.setItem(visitorKey, visitorId);
    const lastActivity = Number(sessionStorage.getItem(activityKey));
    let sessionId = sessionStorage.getItem(sessionKey);
    if (!sessionId || !lastActivity || now - lastActivity >= sessionTimeoutMs) {
      sessionId = crypto.randomUUID();
      sessionStorage.setItem(sessionKey, sessionId);
    }
    sessionStorage.setItem(activityKey, String(now));
    return { visitorId, sessionId };
  } catch {
    return null;
  }
}

type EventContext = {
  path: string;
  title: string;
  identity?: ReturnType<typeof getAnalyticsIdentity>;
};

export function trackEvent(eventType: AnalyticsEventType, metadata: Record<string, unknown> = {}, context?: EventContext) {
  const identity = context?.identity === undefined ? getAnalyticsIdentity() : context.identity;
  if (!identity) return;
  const payload = JSON.stringify({
    ...identity,
    eventType,
    path: context?.path ?? window.location.pathname,
    title: context?.title ?? document.title,
    referrer: document.referrer || undefined,
    metadata,
  });

  try {
    if (navigator.sendBeacon("/api/analytics/event", new Blob([payload], { type: "application/json" }))) return;
  } catch {
    // Continue through the fetch path when the beacon cannot be queued.
  }

  void fetch("/api/analytics/event", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: payload,
    keepalive: true,
  }).catch(() => {});
}

export async function submitInquiry(formType: string, fields: Record<string, FormDataEntryValue>, submissionId?: string) {
  const identity = getAnalyticsIdentity();
  const response = await fetch("/api/inquiries", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      submissionId,
      formType,
      fields,
      ...identity,
      path: window.location.pathname,
      referrer: document.referrer,
      email: fields["email-address"],
      name: fields["first-name"],
      company: fields.company || fields["company-name"],
      country: fields.country,
    }),
  }).catch(() => new Response(null, { status: 503 }));
  if (response.ok) trackEvent("form_submit", { formType });
  return response;
}
