import nodemailer from "nodemailer";
import type { Entity } from "./entity";

// Outgoing mail through SMTP (proposal: Zoho Mail, smtp.zoho.eu:465).
// Without SMTP settings, messages are printed to the server log in development
// and refused in production, so a misconfigured server never loses a request silently.
const host = process.env.SMTP_HOST;
const port = Number(process.env.SMTP_PORT ?? 465);

export const isMailConfigured = Boolean(host && process.env.SMTP_USER && process.env.SMTP_PASS);

const transport = isMailConfigured
  ? nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    })
  : null;

// Requests go to the entity whose site the visitor is on; MAIL_CC_ALL copies both inboxes
// (decision "envoi aux deux entités", note de cadrage §6).
export function recipientsFor(entity: Entity): { to: string; cc?: string } {
  const france = process.env.MAIL_TO_FRANCE || "contact@adibone-ts.com";
  const africa = process.env.MAIL_TO_AFRICA || france;
  const to = entity === "africa" ? africa : france;
  const other = entity === "africa" ? france : africa;
  const cc = process.env.MAIL_CC_ALL === "true" && other !== to ? other : undefined;
  return { to, cc };
}

export type Mail = {
  to: string;
  cc?: string;
  replyTo?: string;
  subject: string;
  text: string;
  attachments?: { filename: string; content: Buffer; contentType?: string }[];
};

// Demo mode for the staging site only (FORMS_DEMO=1 and no SMTP): forms answer "sent" and the
// message is only logged, so the CEO can try the full journey before Zoho is set up.
// Never set FORMS_DEMO on the production server: real requests would be lost. Nothing on the page
// says it is a demo: the success message is the same as in production.
const isDemoMail = !isMailConfigured && process.env.FORMS_DEMO === "1";

export async function sendMail(mail: Mail): Promise<void> {
  if (!transport) {
    if (isDemoMail) {
      console.info("[mail:demo] not sent:", mail.subject);
      return;
    }
    if (process.env.NODE_ENV === "production") throw new Error("SMTP is not configured");
    console.info(
      "[mail:dev]",
      JSON.stringify({ ...mail, attachments: mail.attachments?.map((a) => `${a.filename} (${a.content.length} B)`) }, null, 2),
    );
    return;
  }
  await transport.sendMail({
    from: process.env.MAIL_FROM || process.env.SMTP_USER,
    ...mail,
  });
}
