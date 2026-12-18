import { NextResponse } from "next/server";
import { entityFromHost } from "@/lib/entity";
import {
  EMAIL_RE,
  MAX_CV_BYTES,
  backLink,
  clientIp,
  cvKind,
  cvMime,
  field,
  looksLikeSpam,
  plainResult,
  rateLimited,
  safeFilename,
  wantsJson,
  type FieldErrors,
} from "@/lib/forms";
import { isDemoMail, recipientsFor, sendMail } from "@/lib/mail";

// Job application with CV (spec §5 Careers). The CV is attached to the email and never
// stored on the server (GDPR: data minimisation, see the privacy policy).
export async function POST(request: Request) {
  const json = wantsJson(request);
  const reply = (status: number, body: Record<string, unknown>) =>
    json ? NextResponse.json(body, { status }) : plainResult(status < 300, backLink(request));

  if (rateLimited(clientIp(request.headers))) return reply(429, { ok: false, error: "rate-limit" });

  // Reject oversized bodies before parsing them (CV limit + room for the text fields).
  const length = Number(request.headers.get("content-length") ?? 0);
  if (length > MAX_CV_BYTES + 64 * 1024) return reply(413, { ok: false, error: "validation", errors: { cv: "file-size" } });

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return reply(400, { ok: false, error: "invalid" });
  }
  if (looksLikeSpam(form)) return reply(200, { ok: true });

  const data = {
    name: field(form, "name", 120),
    email: field(form, "email", 160),
    phone: field(form, "phone", 40),
    linkedin: field(form, "linkedin", 300),
    job: field(form, "job", 200),
    message: field(form, "message", 5000),
    consent: field(form, "consent", 10),
  };

  const errors: FieldErrors = {};
  if (!data.name) errors.name = "required";
  if (!data.email) errors.email = "required";
  else if (!EMAIL_RE.test(data.email)) errors.email = "email";
  if (!data.consent) errors.consent = "required";

  const cv = form.get("cv");
  let attachment: { filename: string; content: Buffer; contentType: string } | undefined;
  if (!(cv instanceof File) || cv.size === 0) {
    errors.cv = "required";
  } else if (cv.size > MAX_CV_BYTES) {
    errors.cv = "file-size";
  } else {
    const content = Buffer.from(await cv.arrayBuffer());
    const kind = cvKind(content.subarray(0, 8));
    if (!kind) errors.cv = "file-type";
    else attachment = { filename: safeFilename(cv.name, kind), content, contentType: cvMime[kind] };
  }
  if (Object.keys(errors).length) return reply(400, { ok: false, error: "validation", errors });

  const entity = entityFromHost(request.headers.get("host"));
  const { to } = recipientsFor(entity);
  const recipient = (entity === "africa" ? process.env.JOBS_TO_AFRICA : process.env.JOBS_TO_FRANCE) || to;

  try {
    await sendMail({
      to: recipient,
      replyTo: data.email,
      subject: `[Candidature ${entity === "africa" ? "Africa" : "France"}] ${data.job || "Candidature spontanée"} · ${data.name}`,
      text: [
        `Poste : ${data.job || "Candidature spontanée"}`,
        `Nom : ${data.name}`,
        `Email : ${data.email}`,
        `Téléphone : ${data.phone || "-"}`,
        `LinkedIn : ${data.linkedin || "-"}`,
        "",
        data.message || "(pas de message)",
        "",
        "--",
        "CV en pièce jointe. À supprimer de la boîte mail au plus tard 2 ans après le dernier contact (politique de confidentialité).",
      ].join("\n"),
      attachments: attachment ? [attachment] : undefined,
    });
  } catch (error) {
    console.error("[apply] send failed", error);
    return reply(502, { ok: false, error: "send" });
  }
  return reply(200, { ok: true, demo: isDemoMail });
}
