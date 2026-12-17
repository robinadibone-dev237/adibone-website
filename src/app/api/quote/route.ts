import { NextResponse } from "next/server";
import { entityFromHost } from "@/lib/entity";
import { EMAIL_RE, backLink, clientIp, field, looksLikeSpam, plainResult, rateLimited, wantsJson, type FieldErrors } from "@/lib/forms";
import { isDemoMail, recipientsFor, sendMail } from "@/lib/mail";
import { serviceLines } from "@/lib/navigation";

// Quote request (spec §5 Contact): name, company, country, service, indicative budget, message.
export async function POST(request: Request) {
  const json = wantsJson(request);
  const reply = (status: number, body: Record<string, unknown>) =>
    json ? NextResponse.json(body, { status }) : plainResult(status < 300, backLink(request));

  if (rateLimited(clientIp(request.headers))) return reply(429, { ok: false, error: "rate-limit" });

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
    company: field(form, "company", 160),
    phone: field(form, "phone", 40),
    country: field(form, "country", 80),
    service: field(form, "service", 80),
    budget: field(form, "budget", 60),
    message: field(form, "message", 5000),
    consent: field(form, "consent", 10),
    page: field(form, "page", 300),
  };

  const errors: FieldErrors = {};
  if (!data.name) errors.name = "required";
  if (!data.email) errors.email = "required";
  else if (!EMAIL_RE.test(data.email)) errors.email = "email";
  if (!data.message) errors.message = "required";
  if (!data.consent) errors.consent = "required";
  if (Object.keys(errors).length) return reply(400, { ok: false, error: "validation", errors });

  const entity = entityFromHost(request.headers.get("host"));
  const serviceTitle = serviceLines.find((s) => [s.en, s.fr, s.es].some((l) => l.slug === data.service))?.fr.title ?? data.service;
  const { to, cc } = recipientsFor(entity);

  try {
    await sendMail({
      to,
      cc,
      replyTo: data.email,
      subject: `[Devis ${entity === "africa" ? "Africa" : "France"}] ${serviceTitle || "Demande"} · ${data.company || data.name}`,
      text: [
        `Nom : ${data.name}`,
        `Email : ${data.email}`,
        `Société : ${data.company || "-"}`,
        `Téléphone : ${data.phone || "-"}`,
        `Pays : ${data.country || "-"}`,
        `Service : ${serviceTitle || "-"}`,
        `Budget indicatif : ${data.budget || "-"}`,
        `Page d'origine : ${data.page || "-"}`,
        "",
        data.message,
        "",
        "--",
        "Envoyé depuis le formulaire de devis du site. Consentement au traitement des données : oui.",
      ].join("\n"),
    });
  } catch (error) {
    console.error("[quote] send failed", error);
    return reply(502, { ok: false, error: "send" });
  }
  return reply(200, { ok: true, demo: isDemoMail });
}
