// Shared server-side checks for the quote and application forms.
// Anti-spam without a third-party captcha (no extra cookie, no consent needed):
// - honeypot field "website", invisible to people,
// - minimum fill time, measured from the moment the form became interactive,
// - rate limit per IP address (in memory: fine for the single VPS container).

export const MAX_CV_BYTES = 5 * 1024 * 1024;
const MIN_FILL_MS = 3000;
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;

const hits = new Map<string, number[]>();

export function clientIp(headers: Headers): string {
  return headers.get("x-forwarded-for")?.split(",")[0].trim() || headers.get("x-real-ip") || "unknown";
}

export function rateLimited(ip: string, now = Date.now()): boolean {
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear(); // crude memory cap
  return recent.length > MAX_PER_WINDOW;
}

// True when the submission looks automated. Such requests get a fake success,
// so bots learn nothing.
export function looksLikeSpam(form: FormData, now = Date.now()): boolean {
  if (String(form.get("website") ?? "").trim()) return true;
  const started = Number(form.get("started"));
  return Number.isFinite(started) && started > 0 && now - started < MIN_FILL_MS;
}

export function field(form: FormData, name: string, max = 200): string {
  return String(form.get(name) ?? "")
    .trim()
    .slice(0, max);
}

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export type FieldErrors = Record<string, "required" | "email" | "file-type" | "file-size">;

// File type is checked from the first bytes, not from the name or the browser's claim.
export function cvKind(bytes: Uint8Array): "pdf" | "docx" | "doc" | null {
  const starts = (sig: number[]) => sig.every((b, i) => bytes[i] === b);
  if (starts([0x25, 0x50, 0x44, 0x46])) return "pdf"; // %PDF
  if (starts([0x50, 0x4b, 0x03, 0x04])) return "docx"; // ZIP container (Office Open XML)
  if (starts([0xd0, 0xcf, 0x11, 0xe0])) return "doc"; // legacy Word
  return null;
}

export const cvMime = {
  pdf: "application/pdf",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  doc: "application/msword",
} as const;

export function safeFilename(name: string, ext: string): string {
  const base = name
    .replace(/\.[^.]+$/, "")
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^\w-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return `${base || "cv"}.${ext}`;
}

export function wantsJson(request: Request): boolean {
  return (request.headers.get("accept") ?? "").includes("application/json");
}

// Fallback page for browsers without JavaScript (the form posts natively).
export function plainResult(ok: boolean, back: string): Response {
  const title = ok ? "Merci · Thank you · Gracias" : "Erreur · Error";
  const body = ok
    ? "Votre message a bien été envoyé. · Your message has been sent. · Su mensaje ha sido enviado."
    : "Le message n'a pas pu être envoyé. Vérifiez les champs obligatoires. · The message could not be sent. Please check the required fields.";
  const html = `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${title}</title>
<body style="font-family:system-ui,sans-serif;max-width:640px;margin:15vh auto;padding:0 16px;color:#1f2933">
<h1 style="color:#1c75bc">${title}</h1><p>${body}</p><p><a href="${back}" style="color:#1c75bc">← Retour · Back · Volver</a></p></body>`;
  return new Response(html, { status: ok ? 200 : 400, headers: { "Content-Type": "text/html; charset=utf-8" } });
}

// Only same-site pages may be used as the "back" link.
export function backLink(request: Request): string {
  const referer = request.headers.get("referer");
  try {
    const url = new URL(referer ?? "/");
    return url.host === request.headers.get("host") ? url.pathname : "/";
  } catch {
    return "/";
  }
}
