const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isUuid = (value: unknown): value is string => typeof value === "string" && uuidPattern.test(value);

export const inputText = (value: unknown, length: number) => typeof value === "string" ? value.trim().slice(0, length) : "";

export function referrerOrigin(value: unknown) {
  if (typeof value !== "string" || value.length > 5000) return null;
  try {
    const url = new URL(value);
    if (url.protocol === "https:" || url.protocol === "http:") return url.origin.slice(0, 500);
  } catch {}
  return null;
}

export function safePath(value: unknown) {
  const path = inputText(value, 250);
  return /^\/(?!\/)[^?#\\]*$/.test(path) ? path : null;
}

export function logDataFailure(operation: string, error: { code?: string; status?: number }) {
  console.error("website_data_failure", { operation, code: error.code ?? error.status ?? "unavailable" });
}

// Next can reconstruct request.url from its listener address. For browser POSTs,
// accept the actual HTTP Host on the request as well, with the same scheme.
export function hasSameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  const target = new URL(request.url);
  if (origin === target.origin) return true;
  const host = request.headers.get("host");
  if (!host) return false;
  try {
    return origin === new URL(target.protocol + "//" + host).origin;
  } catch {
    return false;
  }
}
