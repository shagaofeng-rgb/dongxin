import { NextResponse } from "next/server";
import { createAdminSupabaseClient } from "@/lib/supabase/server";
import { hasSameOrigin, inputText, isUuid, logDataFailure, referrerOrigin, safePath } from "@/lib/public-input";

function unavailable(error: { code?: string; status?: number } = {}) {
  logDataFailure("save_inquiry", error);
  return NextResponse.json({ error: "Unable to confirm your submission." }, { status: 503 });
}

export async function POST(request: Request) {
  if (!hasSameOrigin(request)) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }

  let body: Record<string, unknown>;
  try {
    const raw = await request.text();
    if (raw.length > 32_000) return NextResponse.json({ error: "Submission is too large." }, { status: 413 });
    body = JSON.parse(raw);
    if (!body || typeof body !== "object" || Array.isArray(body)) throw new Error("Invalid submission");
  } catch {
    return NextResponse.json({ error: "Invalid form submission." }, { status: 400 });
  }

  const fields = body.fields && typeof body.fields === "object" && !Array.isArray(body.fields)
    ? body.fields as Record<string, unknown> : {};
  if (Object.keys(fields).length > 80 ||
    Object.entries(fields).some(([key, field]) => key.length > 100 || typeof field !== "string" || field.length > 4_000)) {
    return NextResponse.json({ error: "Invalid form fields." }, { status: 400 });
  }

  const email = inputText(body.email || fields["email-address"], 254).toLowerCase();
  if (!/^\S+@\S+\.\S+$/.test(email)) {
    return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  }

  const supabase = createAdminSupabaseClient();
  if (!supabase) return unavailable();
  const visitorId = isUuid(body.visitorId) ? body.visitorId : null;
  const sessionId = visitorId && isUuid(body.sessionId) ? body.sessionId : null;

  if (visitorId) {
    const visitor = await supabase.from("visitor_profiles").upsert({ visitor_id: visitorId }, { onConflict: "visitor_id", ignoreDuplicates: true });
    if (visitor.error) return unavailable(visitor.error);
  }
  if (sessionId) {
    const session = await supabase.from("visitor_sessions").upsert({
      id: sessionId,
      visitor_id: visitorId,
      landing_path: safePath(body.path) ?? "/",
      referrer: referrerOrigin(body.referrer),
    }, { onConflict: "id", ignoreDuplicates: true });
    if (session.error) return unavailable(session.error);
  }

  const inquiry = {
    visitor_id: visitorId,
    session_id: sessionId,
    form_type: inputText(body.formType, 60) || "contact",
    name: inputText(body.name || fields["first-name"], 160) || null,
    email,
    company: inputText(body.company || fields.company || fields["company-name"], 160) || null,
    country: inputText(body.country || fields.country, 100) || null,
    payload: fields,
    status: "new",
  };
  const table = supabase.from("inquiries");
  const result = isUuid(body.submissionId)
    ? await table.upsert({ id: body.submissionId, ...inquiry }, { onConflict: "id", ignoreDuplicates: true })
    : await table.insert(inquiry);
  if (result.error) return unavailable(result.error);
  return NextResponse.json({ ok: true }, { status: 201 });
}
