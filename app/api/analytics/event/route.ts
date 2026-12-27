import { NextResponse } from "next/server";
import { createAdminSupabaseClient } from "@/lib/supabase/server";
import { hasSameOrigin, inputText, isUuid, logDataFailure, referrerOrigin, safePath } from "@/lib/public-input";

const eventTypes = new Set(["page_view", "page_exit", "whatsapp_click", "form_started", "form_submit", "cta_click"]);
const campaignFields = ["utm_source", "utm_medium", "utm_campaign"] as const;

function unavailable(error: { code?: string; status?: number } = {}) {
  logDataFailure("record_analytics", error);
  return NextResponse.json({ error: "Unable to record event" }, { status: 503 });
}

export async function POST(request: Request) {
  if (!hasSameOrigin(request)) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }

  const userAgent = inputText(request.headers.get("user-agent"), 400).toLowerCase();
  if (/bot|crawler|spider|headless|lighthouse|pagespeed|curl|wget/.test(userAgent)) {
    return new Response(null, { status: 204 });
  }

  let payload: Record<string, unknown>;
  try {
    const raw = await request.text();
    if (raw.length > 12_000) return NextResponse.json({ error: "Event too large" }, { status: 413 });
    payload = JSON.parse(raw);
    if (!payload || typeof payload !== "object" || Array.isArray(payload)) throw new Error("Invalid payload");
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const { eventType, visitorId, sessionId } = payload;
  const path = safePath(payload.path);
  if (typeof eventType !== "string" || !eventTypes.has(eventType) ||
    !isUuid(visitorId) || !isUuid(sessionId) || !path) {
    return NextResponse.json({ error: "Invalid event" }, { status: 400 });
  }

  const incoming = payload.metadata && typeof payload.metadata === "object" && !Array.isArray(payload.metadata)
    ? payload.metadata as Record<string, unknown> : {};
  const metadata: Record<string, string> = {};
  const oldQuery = new URLSearchParams(inputText(incoming.query, 1800));
  if (eventType === "page_view") {
    for (const field of campaignFields) {
      const value = inputText(incoming[field] ?? oldQuery.get(field), 80);
      if (value) metadata[field] = value;
    }
  }
  if ((eventType === "page_view" || eventType === "page_exit") && isUuid(incoming.viewId)) {
    metadata.view_id = incoming.viewId;
  }
  if (eventType === "whatsapp_click" || eventType === "cta_click") {
    const value = inputText(incoming.entryPoint, 80);
    if (value) metadata.entryPoint = value;
  }
  if (eventType === "form_started" || eventType === "form_submit") {
    const value = inputText(incoming.formType, 60);
    if (value) metadata.formType = value;
  }

  const countryHeader = inputText(request.headers.get("x-vercel-ip-country"), 4).toUpperCase();
  const country = /^[A-Z]{2}$/.test(countryHeader) ? countryHeader : null;
  const device = /ipad|tablet/.test(userAgent) ? "tablet" : /mobile/.test(userAgent) ? "mobile" : "desktop";
  const referrer = referrerOrigin(payload.referrer);
  const now = new Date().toISOString();

  const supabase = createAdminSupabaseClient();
  if (!supabase) return unavailable();
  const visitor = await supabase.from("visitor_profiles").upsert({
    visitor_id: visitorId,
    last_seen_at: now,
    ...(country ? { country } : {}),
    device_type: device,
  }, { onConflict: "visitor_id" });
  if (visitor.error) return unavailable(visitor.error);

  const session = await supabase.from("visitor_sessions").upsert({
    id: sessionId,
    visitor_id: visitorId,
    last_seen_at: now,
    ended_at: now,
    landing_path: path,
    referrer,
    country,
    device_type: device,
  }, { onConflict: "id", ignoreDuplicates: true });
  if (session.error) return unavailable(session.error);

  // Only a matching visitor may append events to this session.
  const update = await supabase.from("visitor_sessions").update({
    last_seen_at: now,
    ended_at: now,
    ...(country ? { country } : {}),
    device_type: device,
  }).eq("id", sessionId).eq("visitor_id", visitorId).select("id").maybeSingle();
  if (update.error) return unavailable(update.error);
  if (!update.data) return NextResponse.json({ error: "Invalid session" }, { status: 400 });

  const duration = Number(incoming.durationMs);
  const durationMs = eventType === "page_exit" && Number.isFinite(duration) && duration >= 0
    ? Math.round(Math.min(duration, 86_400_000)) : null;

  const event = await supabase.from("analytics_events").insert({
    visitor_id: visitorId,
    session_id: sessionId,
    event_type: eventType,
    pathname: path,
    page_title: inputText(payload.title, 250) || null,
    referrer,
    duration_ms: durationMs,
    country,
    device_type: device,
    metadata,
  });
  if (event.error) return unavailable(event.error);
  return NextResponse.json({ ok: true }, { status: 201 });
}
